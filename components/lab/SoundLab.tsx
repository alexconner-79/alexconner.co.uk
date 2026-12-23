'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { projects, type ProjectId } from '@/content/lab';
import { Synth } from '@/lib/synth';
import { hero } from './art';
import styles from './SoundLab.module.css';

const STEPS = 16;
/** Phones show and play the first half. */
const PHONE_STEPS = 8;

/** 0 is off, 1 is a beat, 2 is a loud one. */
type Level = 0 | 1 | 2;
type Grid = Level[][];

const firstBeat: Record<ProjectId, string> = {
  xtal: '2.1.1.1.2.1.1.1.',
  resolver: '....2.......2..1',
  claudio: '.....1...1...21.',
  ill: '......2........1',
  check: '2......1..2.....',
  plains: '2..1....2..1....',
};

/** How likely each step is in a new beat. */
const odds: Record<ProjectId, number> = { xtal: 0.6, resolver: 0.1, claudio: 0.24, ill: 0.14, check: 0.16, plains: 0.24 };

function newBeat(): Grid {
  return projects.map(({ id }) => Array.from({ length: STEPS }, (_, i) => {
    // Always a kick to start and a snare on the off beat, so it holds together.
    const fixed = (id === 'resolver' && i % 8 === 4) || (id === 'check' && i === 0);
    if (!fixed && Math.random() >= odds[id] * (i % 2 ? 0.6 : 1.3)) return 0;
    return i % 4 === 0 || Math.random() < 0.2 ? 2 : 1;
  }));
}

/** Each project as a row of 16 beats, with its own shape and its own sound. `quiet` holds the beat while 11 is on. */
export function SoundLab({ quiet = false }: { quiet?: boolean }) {
  const [grid, setGrid] = useState<Grid>(() => projects.map(({ id }) => [...firstBeat[id]].map((c) => (Number(c) || 0) as Level)));
  const [bpm, setBpm] = useState(92);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(-1);
  /** The one step in each row that Tab lands on. */
  const [stops, setStops] = useState(() => projects.map(() => 0));
  const root = useRef<HTMLDivElement>(null);
  const synth = useRef<Synth>(null);
  const drag = useRef<{ row: number; from: number; to: number; was: Level[]; moved: boolean } | null>(null);
  const lastPointer = useRef(0);

  // The clock runs outside React, so it reads the latest beat from here.
  const live = useRef({ grid, bpm });
  useEffect(() => {
    live.current = { grid, bpm };
    synth.current?.setSpeed(bpm);
  }, [grid, bpm]);

  useEffect(() => () => {
    synth.current?.close();
    synth.current = null;
  }, []);

  useEffect(() => {
    if (!playing || quiet) return;
    const audio = synth.current!;
    let next = 0;
    let due = audio.time + 0.08;
    let queued: [due: number, step: number][] = [];

    // Sounds are booked a little ahead on the audio clock, so they stay in time even when the page is busy.
    const clock = setInterval(() => {
      const time = audio.time;
      if (Math.abs(due - time) > 1) {
        due = time + 0.05;
        queued = [];
      }
      while (due < time + 0.1) {
        const step = next % stepCount();
        if (audio.awake) live.current.grid.forEach((row, r) => { if (row[step]) hit(r, step, row[step], due); });
        queued.push([due, step]);
        due += (15 / live.current.bpm) * (step % 2 ? 0.87 : 1.13); // a bit of swing
        next += 1;
      }
      let current = -1;
      while (queued.length && queued[0][0] <= time) current = queued.shift()![1];
      if (current < 0) return;
      setNow(current);
      live.current.grid.forEach((row, r) => { if (row[current]) land(r, current); });
    }, 20);

    const stop = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', stop);
    return () => {
      clearInterval(clock);
      document.removeEventListener('visibilitychange', stop);
      setNow(-1);
    };
  }, [playing, quiet]);

  function wake() {
    synth.current ??= new Synth();
    synth.current.wake(bpm);
  }

  function hit(row: number, step: number, level: Level, time: number) {
    synth.current?.play(projects[row].id, time, step, level === 2 ? 1 : 0.5);
  }

  function land(row: number, step: number) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const shape = root.current?.querySelector<SVGElement>(`[data-shape="${row}-${step}"]`);
    if (shape) shapes[projects[row].id].land(shape);
  }

  const setRow = (row: number, cells: Level[]) => setGrid((g) => g.map((old, r) => (r === row ? cells : old)));
  const setStop = (row: number, step: number) => setStops((all) => all.map((old, r) => (r === row ? step : old)));

  /** Off, on, loud, and round again. */
  function tap(row: number, step: number) {
    wake();
    const level = ((grid[row][step] + 1) % 3) as Level;
    setRow(row, grid[row].map((old, i) => (i === step ? level : old)));
    setStop(row, step);
    if (!level) return;
    hit(row, step, level, synth.current!.time + 0.01);
    requestAnimationFrame(() => land(row, step));
  }

  function stepUnder(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const count = stepCount();
    return Math.max(0, Math.min(count - 1, Math.floor(((event.clientX - box.left) / box.width) * count)));
  }

  /** Dragging along a row paints beats, or rubs them out if it starts on one. */
  function paint(event: PointerEvent<HTMLElement>, row: number) {
    const held = drag.current;
    if (!held || held.row !== row) return;
    const to = stepUnder(event);
    if (to === held.to) return;
    held.to = to;
    held.moved = true;
    const [a, b] = [Math.min(held.from, to), Math.max(held.from, to)];
    setRow(row, held.was.map((old, i) => (i >= a && i <= b ? (held.was[held.from] ? 0 : 1) : old)));
  }

  function move(event: KeyboardEvent, row: number, step: number) {
    const to = { ArrowLeft: [row, step - 1], ArrowRight: [row, step + 1], ArrowUp: [row - 1, step], ArrowDown: [row + 1, step] }[event.key];
    if (!to) return;
    event.preventDefault();
    if (to[1] >= stepCount()) return;
    const cell = root.current?.querySelector<HTMLElement>(`[data-cell="${to[0]}-${to[1]}"]`);
    if (!cell) return;
    cell.focus();
    setStop(to[0], to[1]);
  }

  return (
    <div ref={root} className={styles.lab}>
      <div className={styles.controls} role="group" aria-label="Beat controls">
        <button type="button" className={styles.play} onClick={() => { wake(); setPlaying(!playing); }}>
          <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden="true"><path d={playing ? 'M0 1H14V15H0Z' : 'M0 0L14 8L0 16Z'} /></svg>
          {playing ? 'Stop' : 'Play'}
        </button>
        <button type="button" onClick={() => { wake(); setGrid(newBeat()); setPlaying(true); }}>New beat</button>
        <label>Speed <input type="range" min="60" max="140" value={bpm} onChange={(e) => setBpm(Number(e.target.value))} /></label>
      </div>

      <div className={styles.rows}>
        {now >= 0 && <div className={styles.head} aria-hidden="true"><span style={{ '--now': now } as CSSProperties} /></div>}
        {projects.map(({ id, title, summary, href }, row) => (
          <section key={id} className={styles.row} data-id={id} aria-label={title}>
            <Link href={href}>
              <h2 className={styles.name} data-fly data-on={(now >= 0 && grid[row][now] > 0) || undefined}>{title}</h2>{' '}
              {/* Not shown here, where the shapes do the talking. The Type view has these in full. */}
              <span className="sr-only">{summary}</span>
            </Link>
            <div
              className={styles.track}
              role="group"
              aria-label={`${title} beat`}
              onPointerDown={(event) => {
                if (event.button) return;
                const from = stepUnder(event);
                drag.current = { row, from, to: from, was: grid[row], moved: false };
                event.currentTarget.setPointerCapture(event.pointerId);
                wake();
              }}
              onPointerMove={(event) => paint(event, row)}
              onPointerUp={() => {
                const held = drag.current;
                drag.current = null;
                lastPointer.current = performance.now();
                if (held && !held.moved) tap(held.row, held.from);
              }}
              onPointerCancel={() => { drag.current = null; }}
            >
              {grid[row].map((level, step) => (
                <button
                  key={step}
                  type="button"
                  className={styles.cell}
                  data-cell={`${row}-${step}`}
                  data-now={step === now || undefined}
                  tabIndex={stops[row] === step ? 0 : -1}
                  aria-pressed={level > 0}
                  aria-label={`Step ${step + 1}${level === 2 ? ', loud' : ''}`}
                  // Pointers are handled by the row. This is for the keyboard and screen readers.
                  onClick={() => { if (performance.now() - lastPointer.current > 400) tap(row, step); }}
                  onKeyDown={(event) => move(event, row, step)}
                >
                  {level > 0 && (
                    <svg className={styles.shape} data-shape={`${row}-${step}`} data-loud={level === 2 || undefined} viewBox="0 0 40 40" style={id === 'plains' ? { transform: `rotate(${tilts[(step * 5 + 1) % 4]}deg)` } : undefined} aria-hidden="true">
                      {shapes[id].art}
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

const stepCount = () => (matchMedia('(min-width: 768px)').matches ? STEPS : PHONE_STEPS);

/** High Plains Drifter's bars sit crooked until they're played. */
const tilts = [-24, 12, -8, 30];

const bounce = (frames: Keyframe[], duration: number) => (el: SVGElement) => { el.animate(frames, { duration, easing: 'cubic-bezier(.2, .8, .3, 1)' }); };

/** What each project looks like, and how it lands when it's played. */
const shapes = {
  xtal: {
    art: <><path d="M20 2L36 14L30 36H10L4 14Z" fill="#e08a00" /><path d="M20 2L36 14L20 21L4 14Z" fill="#ffbe5c" /><path d="M20 21L36 14L30 36H20Z" fill="#a85a00" /></>,
    land: bounce([{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(180deg) scale(1.4)', offset: 0.45 }, { transform: 'rotate(360deg) scale(1)' }], 520),
  },
  resolver: {
    art: <><path d="M20 3A17 17 0 1 1 20 37H5A2 2 0 0 1 3 35V20A17 17 0 0 1 20 3Z" fill="#0f6b52" /><circle cx="20" cy="20" r="8" fill="none" stroke="#fff" strokeWidth="4" /></>,
    land: bounce([{ transform: 'scale(.6)' }, { transform: 'scale(1.45)', offset: 0.4 }, { transform: 'scale(1)' }], 300),
  },
  claudio: {
    art: <g transform="scale(5)"><path d={hero.body} fill="#6b3fd4" /><path d={hero.eyes} fill="#fff" /></g>,
    land: bounce([{ transform: 'translateY(0) scale(1.15, .8)' }, { transform: 'translateY(-26px) scale(.95, 1.1)', offset: 0.45, easing: 'ease-in' }, { transform: 'translateY(0) scale(1.15, .85)', offset: 0.85 }, { transform: 'none' }], 380),
  },
  ill: {
    art: <><path d="M6 5H34A4 4 0 0 1 38 9V25A4 4 0 0 1 34 29H20L10 38V29H6A4 4 0 0 1 2 25V9A4 4 0 0 1 6 5Z" fill="#d63a22" /><path d="M11 17h.01M20 17h.01M29 17h.01" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></>,
    land: bounce([{ transform: 'rotate(-22deg) scale(1.35)' }, { transform: 'rotate(16deg) scale(1.3)', offset: 0.35 }, { transform: 'rotate(-8deg) scale(1.1)', offset: 0.7 }, { transform: 'none' }], 380),
  },
  check: {
    art: <path d="M5 21L16 32L35 9" fill="none" stroke="#2347d9" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />,
    land: bounce([{ transform: 'translateY(-20px) scale(1.5)' }, { transform: 'translateY(3px) scale(1.1, .85)', offset: 0.45 }, { transform: 'none' }], 260),
  },
  plains: {
    art: <path d="M0 14H40V26H0Z" fill="#222" />,
    land: bounce([{}, { transform: 'rotate(0) scale(1.35, 1.1)', offset: 0.25 }, { transform: 'rotate(0) scale(1.35, 1.1)', offset: 0.7 }, {}], 460),
  },
} satisfies Record<ProjectId, { art: ReactNode; land: (el: SVGElement) => void }>;
