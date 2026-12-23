import type { ProjectId } from '@/content/lab';

/** How a name looks at one moment of its animation. Anything left out is at rest. */
export type Pose = {
  weight?: number;
  /** Swaps the words on show. */
  words?: string[];
  /** Moves the letter at this place in the name. */
  letter?: (n: number) => string | undefined;
  /** Moves the last word. */
  lastWord?: string;
  /** Marks the first word as a mistake. */
  wavy?: boolean;
  caret?: boolean;
  /** How visible the selection box is. */
  box?: number;
  /** How visible the lines the letters snap to are. */
  guides?: number;
  pin?: { text: string; colour: string; scale: number };
  note?: { text: string; colour?: string; scale: number; code?: boolean };
  game?: { x: number; y: number; coins: { x: number; y: number; scale: number; opacity: number }[] };
};

/** The tops of the letters, for Super Claudio to run along. */
export type Ground = { em: number; hero: number; tops: { x: number; y: number }[] };

type Play = {
  /** Seconds, start to finish. */
  length: number;
  /** The moment to show when motion is turned off. */
  still: number;
  pose: (t: number, extra: { pointer: number | null; ground: Ground | null }) => Pose;
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** 0 to 1 between two moments, easing in and out. */
const ease = (from: number, to: number, t: number) => {
  const v = clamp((t - from) / (to - from));
  return v * v * (3 - 2 * v);
};
/** The same, but overshoots a little and settles. */
const pop = (from: number, to: number, t: number) => {
  const v = clamp((t - from) / (to - from)) - 1;
  return v <= -1 ? 0 : 1 + 2.7 * v ** 3 + 1.7 * v * v;
};

/** Each name acts out what its project does. */
export const plays: Record<ProjectId, Play> = {
  /** Selected in a design tool, with its weight changing in the code. Follows a mouse. */
  xtal: {
    length: 4.4,
    still: 1.5,
    pose(t, { pointer }) {
      const auto = t < 1.5 ? 700 - 600 * ease(0.4, 1.5, t) : t < 2.9 ? 100 + 900 * ease(1.6, 2.9, t) : 1000 - 300 * ease(3.1, 3.8, t);
      const weight = Math.round(pointer === null ? (t > 4 ? 700 : auto) : 100 + 900 * pointer);
      const box = pointer === null ? ease(0, 0.2, t) * (1 - ease(4.1, 4.4, t)) : 1;
      return { weight, box, note: { text: `<h2 weight={${weight}}>Xtal</h2>`, colour: '#2347d9', scale: box, code: true } };
    },
  },

  /** Gets a comment pinned to it, makes the change, and the comment is resolved. */
  resolver: {
    length: 5,
    still: 1.75,
    pose(t) {
      const done = t > 3;
      const leaving = 1 - ease(4.5, 4.8, t);
      const colour = done ? '#0f6b52' : '#b8480a';
      const grown = pop(2, 2.5, t) * (1 - ease(4.5, 4.9, t));
      return {
        letter: (n) => (n === 3 ? `translateY(${-0.03 * grown}em) scale(${1 + 0.3 * grown})` : `translateX(${(n < 3 ? -0.05 : 0.12) * grown}em)`),
        pin: { text: done ? '✓' : '1', colour, scale: pop(0.2, 0.5, t) * leaving },
        note: { text: done ? 'Resolved' : 'Can we make the o pop?', colour, scale: pop(0.6, 0.9, t) * leaving },
      };
    },
  },

  /** Super Claudio jumps from letter to letter, picking up coins. */
  claudio: {
    length: 6,
    still: 2.6,
    pose(t, { ground }) {
      if (!ground) return {};
      const { em, hero, tops } = ground;
      const last = tops.length - 1;
      const at = t / 0.235 - 1;
      const n = Math.floor(at);
      const f = at - n;
      const spot = (i: number) =>
        i < 0 ? { x: tops[0].x - em * 0.7, y: tops[0].y }
          : i > last ? { x: tops[last].x + em * 0.6 * (i - last), y: tops[last].y + em * 1.6 * (i - last) }
            : tops[i];
      const [a, b] = [spot(n), spot(n + 1)];
      return {
        letter: (i) => (at - i >= 0 && at - i < 1 ? `translateY(${0.05 * (1 - at + i)}em)` : undefined),
        game: at < tops.length + 2 ? {
          x: a.x + (b.x - a.x) * f - hero / 2,
          y: a.y + (b.y - a.y) * f - 0.8 * em * f * (1 - f) - hero,
          coins: [2, 6, 10, 14, 17].map((i) => {
            const taken = at - i > -0.4 ? clamp(at - i + 0.4) : null;
            return {
              x: tops[i].x,
              y: tops[i].y - em * 0.42 - (taken ?? 0) * em * 0.25,
              scale: taken === null ? Math.abs(Math.cos(t * 4 + i)) * 0.5 + 0.5 : 1.2,
              opacity: taken === null ? ease(0, 0.3, t) : 1 - taken,
            };
          }),
        } : undefined,
      };
    },
  },

  /** Tries some words no human would use, and thinks better of it. */
  ill: {
    length: 5.4,
    still: 1.45,
    pose(t) {
      const says: [word: string, from: number, to: number][] = [['Ill', 0, 0.3], ['Robust', 0.6, 1.8], ['Pivotal', 2.3, 3.5], ['Ill', 4, 9]];
      const n = says.findLastIndex(([, from], i) => i === 0 || t >= from - 0.15);
      const [word, from, to] = says[n];
      const typed = n ? Math.ceil((t - from) / 0.07) : word.length;
      const left = Math.ceil((to + 0.28 - t) / 0.04);
      return {
        words: [word.slice(0, Math.max(0, Math.min(typed, left))), 'Communication'],
        caret: t < 4.9,
        wavy: (n === 1 || n === 2) && t > from + 0.55 && t < to,
      };
    },
  },

  /** Shakes its head at one idea and nods at a better one. */
  check: {
    length: 5.6,
    still: 1.5,
    pose(t) {
      const no = Math.sin((t - 0.9) * 17) * ease(0.9, 1.1, t) * (1 - ease(1.9, 2.2, t));
      const yes = Math.sin((t - 3.4) * 15) * ease(3.4, 3.5, t) * (1 - ease(4.3, 4.6, t));
      return {
        lastWord: `translate(${no * 0.11}em, ${yes * 0.07}em) skewX(${-no * 7}deg) scaleY(${1 - yes * 0.1})`,
        note: t < 2.7
          ? { text: 'Shall we hide the cancel button?', scale: pop(0.2, 0.5, t) * (1 - ease(2.4, 2.6, t)) }
          : { text: 'Shall we check it worked?', scale: pop(2.8, 3.1, t) * (1 - ease(5.1, 5.4, t)) },
      };
    },
  },

  /** Drifts out of line, then snaps back to the guides. */
  plains: {
    length: 5.4,
    still: 2.3,
    pose(t) {
      return {
        letter(n) {
          const drift = ease(0, 2.3, t) * (1 - pop(2.7 + n * 0.035, 3.05 + n * 0.035, t));
          const z = n * 2.4 + 1;
          return `translate(${(Math.sin(z) * 0.12 + 0.05) * drift}em, ${Math.sin(z * 1.7) * 0.2 * drift}em) rotate(${Math.sin(z * 2.3) * 24 * drift}deg)`;
        },
        guides: ease(2.1, 2.6, t) * (1 - ease(4.4, 5.2, t)),
      };
    },
  },
};
