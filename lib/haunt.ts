import { ghost } from '@/components/Ghost';

/** Everything worth tuning. Distances are in logo units: 1px at the logo's normal size, 25 wide. */
const tune = {
  startDelay: 300, // ms after load
  overshoot: 5, // how far past his spot he drifts
  lean: 10, // degrees, at full speed
  trail: 6, // how far the hem lags behind
  ripple: 0.7, // height of the wave along the hem
  bob: 3, // rise and fall on the way in
  look: 0.7, // how far ahead he looks while moving
  reach: 1.7, // how far a pupil can move from the centre of its eye
  near: 40, // px. Smaller means he reacts more to a distant cursor
  follow: 90, // ms. Larger means lazier eyes
  still: 3000, // ms without activity before he goes back to being a logo
  blinkGap: [3000, 7000], // ms between blinks, picked at random
  blinkTime: 170, // ms
  wanderGap: [5000, 7000], // ms between wanders, picked at random
  wander: 72, // how far x: 1 is in the wanders below
  wanderPhone: 48,
};

type Look = [across: number, down: number];
type Step = {
  /** Seconds. */
  s: number;
  /** Where to, in wanders. Stays put if left out. */
  x?: number;
  /** 'under' is out of sight below the header line. 'peek' is eyes just over it. */
  y?: 0 | 'under' | 'peek';
  /** Watches the cursor if left out. */
  look?: Look;
  blinks?: 1 | 2;
  /** Out of sight, so don't lean into the move. */
  hidden?: true;
};

const RIGHT: Look = [1, 0];
const LEFT: Look = [-1, 0];
const DOWN: Look = [0, 1];
const YOU: Look = [0, 0];

/** Played in this order, then round again. Each is kept under five seconds (WCAG 2.2.2, Pause, Stop, Hide). */
const WANDERS: Step[][] = [
  // Stroll: over, a look about, home.
  [
    { s: 0.35, look: RIGHT },
    { s: 1.3, x: 1, look: RIGHT },
    { s: 0.75 },
    { s: 0.9, blinks: 1 },
    { s: 0.3, look: LEFT },
    { s: 1.3, x: 0, look: LEFT },
  ],
  // Peekaboo: sinks through the header line, peeps over it further along, comes up at home.
  [
    { s: 0.35, look: DOWN },
    { s: 0.65, y: 'under', look: DOWN },
    { s: 0.25, x: 1.25, hidden: true },
    { s: 0.5, y: 'peek', look: YOU },
    { s: 0.45, look: LEFT },
    { s: 0.5, look: RIGHT },
    { s: 0.55, look: YOU, blinks: 1 },
    { s: 0.35, y: 'under', look: YOU },
    { s: 0.3, x: 0, hidden: true },
    { s: 0.75, y: 0, look: YOU },
    { s: 0.25, look: YOU, blinks: 1 },
  ],
  // Double take: sets off, checks behind him, goes further, dashes home.
  [
    { s: 0.25, look: RIGHT },
    { s: 0.75, x: 0.55, look: RIGHT },
    { s: 0.2, look: RIGHT },
    { s: 0.5, look: LEFT },
    { s: 0.25, look: RIGHT },
    { s: 1.05, x: 1.6, look: RIGHT },
    { s: 0.25, look: YOU },
    { s: 0.6, look: YOU, blinks: 2 },
    { s: 0.2, look: LEFT },
    { s: 0.9, x: 0, look: LEFT },
  ],
];

const PIVOT = '12.5 12';
const EYE_Y = 11.706;
/** The centre of each eye, and where the logo's pupil sits from it. */
const EYES = [
  { x: 8.779, restX: 1.044, restY: -0.172 },
  { x: 19.713, restX: 0.903, restY: -0.169 },
];
const REST_BODY = ghost.body + ghost.eyes.join('');
const REST_PUPILS = ghost.pupils.join('');

type Move = (x: number, y: number) => [number, number];
type Segment = [command: string, points: number[]];

/** Reads a path. Straight edges become curves, so his sides can bend. */
function parse(d: string): Segment[] {
  let x = 0;
  let y = 0;
  return (d.match(/[A-Z][^A-Z]*/g) ?? []).map((part): Segment => {
    const command = part[0];
    const n = (part.slice(1).match(/-?[\d.]+/g) ?? []).map(Number);
    if (command === 'Z') return ['Z', []];
    if (command === 'C') {
      [x, y] = n.slice(4);
      return ['C', n];
    }
    const [fromX, fromY] = [x, y];
    if (command === 'M' || command === 'L') [x, y] = n;
    else if (command === 'H') x = n[0];
    else if (command === 'V') y = n[0];
    else throw new Error(`The ghost uses a path command this can't read: ${command}`);
    if (command === 'M') return ['M', [x, y]];
    const dx = (x - fromX) / 3;
    const dy = (y - fromY) / 3;
    return ['C', [fromX + dx, fromY + dy, fromX + 2 * dx, fromY + 2 * dy, x, y]];
  });
}

function draw(path: Segment[], move: Move) {
  let d = '';
  for (const [command, points] of path) {
    d += command;
    for (let i = 0; i < points.length; i += 2) d += move(points[i], points[i + 1]).map((n) => n.toFixed(3)).join(' ') + ' ';
  }
  return d;
}

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const ease = (n: number) => {
  const t = clamp(n, 0, 1);
  return t * t * (3 - 2 * t);
};
/** A move from a standstill to a standstill, and its speed along the way. */
const glide = (t: number) => t * t * t * (10 - 15 * t + 6 * t * t);
const glideSpeed = (t: number) => 30 * t * t * (1 - t) * (1 - t);
/** How much of the body's movement a point feels: none at the head, all of it at the hem. */
const loose = (y: number) => Math.max(0, (y - 12) / 16.33);
/** 1 is open, 0.06 is shut. */
const lidAt = (progress: number) => (progress > 0 && progress < 1 ? 1 - 0.94 * Math.sin(Math.PI * progress) : 1);

const between = ([low, high]: number[]) => low + Math.random() * (high - low);

/** The hem swings, and the lean follows, each on its own spring. */
function springs() {
  let [hem, hemSpeed, lean, leanSpeed] = [0, 0, 0, 0];
  return {
    /** Speed is a share of his top speed, from -1 to 1. */
    advance(speed: number, seconds: number) {
      hemSpeed += (170 * (-speed * tune.trail - hem) - 8 * hemSpeed) * seconds;
      hem += hemSpeed * seconds;
      leanSpeed += (90 * (speed * tune.lean - lean) - 13 * leanSpeed) * seconds;
      lean += leanSpeed * seconds;
      return { hem, lean };
    },
  };
}

/** Works out the whole entrance up front: a spring for his position, with looser ones for the lean and the hem. */
function planEntrance(left: number) {
  const distance = left + 34;
  const arrive = clamp(0.9 + distance / 700, 1, 1.5);
  const over = Math.log(clamp(distance * 0.04, 2, tune.overshoot) / distance);
  const damping = -over / Math.hypot(Math.PI, over);
  const swing = Math.PI / arrive;
  const stiffness = swing / Math.sqrt(1 - damping * damping);
  const fade = (t: number) => distance * Math.exp(-damping * stiffness * t);
  const position = (t: number) => -fade(t) * (Math.cos(swing * t) + ((damping * stiffness) / swing) * Math.sin(swing * t));
  const speed = (t: number) => ((fade(t) * stiffness * stiffness) / swing) * Math.sin(swing * t);

  const stop = arrive * 1.2;
  const end = stop + 1.5;
  const step = 1 / 240;
  let top = 0;
  for (let t = 0; t < end; t += step) top = Math.max(top, speed(t));

  const frames: number[][] = [];
  const sway = springs();
  for (let t = 0; t <= end + step; t += step) {
    const v = speed(t) / top;
    const { hem, lean } = sway.advance(v, step);
    frames.push([position(t), hem, lean, v]);
  }
  return { frames, step, stop, end };
}

/** Brings the logo to life. Returns a function that lays him to rest. */
export function haunt(svg: SVGSVGElement) {
  const group = svg.querySelector('g')!;
  const [bodyPath, pupilPath] = svg.querySelectorAll('path');
  const body = parse(ghost.body);
  const eyes = ghost.eyes.map(parse);
  const pupils = ghost.pupils.map(parse);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  let frame = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let entering = false;
  let awake = false;
  let cursor: { x: number; y: number } | null = null;
  let lastActive = -Infinity;
  let nextBlink = 0;
  let blinkStart: number | null = null;
  let doubled = false;
  let nextWander = 0;
  let turn = 0;
  let wander: { steps: Step[]; step: number; t: number; total: number; x: number; y: number; unit: number; floor: number; begun: boolean } | null = null;
  let gaze = EYES.map(() => ({ x: 0, y: 0 }));

  /** Exactly the logo, as drawn. */
  function rest() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    entering = awake = false;
    blinkStart = null;
    wander = null;
    svg.style.clipPath = '';
    gaze = EYES.map(() => ({ x: 0, y: 0 }));
    group.removeAttribute('transform');
    bodyPath.setAttribute('d', REST_BODY);
    pupilPath.setAttribute('d', REST_PUPILS);
  }

  function drawFace(bodyShape: string, lid: number) {
    const shut: Move = (x, y) => [x, EYE_Y + (y - EYE_Y) * lid];
    bodyPath.setAttribute('d', bodyShape + eyes.map((eye) => draw(eye, shut)).join(''));
    pupilPath.setAttribute('d', pupils.map((pupil, i) => draw(pupil, (x, y) => shut(x + gaze[i].x, y + gaze[i].y))).join(''));
  }

  function enter() {
    const scale = svg.getBoundingClientRect().width / 25;
    const { frames, step, stop, end } = planEntrance(svg.getBoundingClientRect().left / scale);
    entering = true;

    const pose = (t: number) => {
      const i = Math.min(Math.floor(t / step), frames.length - 2);
      const settle = 1 - ease((t - end + 0.25) / 0.25);
      const [x, hem, lean, v] = frames[i].map((n, j) => n + (frames[i + 1][j] - n) * (t / step - i));
      const y = -tune.bob * Math.sin(t * 7.5) * ((x * x) / (x * x + 900));
      // Once he stops he looks at you, blinks, and goes back to the logo's own gaze.
      const you = ease((t - stop) / 0.16) * (1 - ease((t - stop - 0.85) / 0.22));
      gaze = EYES.map((eye) => ({ x: tune.look * ease(v * 1.6) - eye.restX * you, y: -eye.restY * you }));
      const float: Move = (px, py) => [
        px + hem * settle * loose(py) ** 1.7,
        py + (py > 22 ? tune.ripple * v * Math.sin(px * 0.55 + t * 16) : 0),
      ];
      group.setAttribute('transform', `translate(${(x * settle).toFixed(3)} ${y.toFixed(3)}) rotate(${(lean * settle).toFixed(3)} ${PIVOT})`);
      drawFace(draw(body, float), lidAt((t - stop - 0.42) / 0.17));
    };

    pose(0);
    timer = setTimeout(() => {
      let t = 0;
      let last = performance.now();
      const tick = (now: number) => {
        t += clamp((now - last) / 1000, 0, 0.05);
        last = now;
        if (t >= end) {
          rest();
          nextWander = now + between(tune.wanderGap);
          wake();
          return;
        }
        pose(t);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, tune.startDelay);
  }

  /** Where the header line is, in logo units from the top of the logo. */
  function floorBelow(box: DOMRect) {
    const header = svg.closest('header');
    return header ? ((header.getBoundingClientRect().bottom - 1 - box.top) * 25) / box.width : 0;
  }

  function setOff(floor: number) {
    const unit = innerWidth < 768 ? tune.wanderPhone : tune.wander;
    wander = { steps: WANDERS[turn], step: 0, t: 0, total: 0, x: 0, y: 0, unit, floor, begun: false };
    turn = (turn + 1) % WANDERS.length;
  }

  /** Moves the wander on, and says where he is and where he's looking. */
  function roam(seconds: number, now: number) {
    const still = { x: 0, y: 0, speedX: 0, speedY: 0, look: undefined as Look | undefined };
    if (!wander) return still;
    const w = wander;
    w.t += seconds;
    w.total += seconds;
    const target = (step: Step) => ({
      x: step.x === undefined ? w.x : step.x * w.unit,
      y: step.y === undefined ? w.y : step.y === 'under' ? w.floor + 4 : step.y === 'peek' ? w.floor - 17.5 : step.y,
    });
    while (w.step < w.steps.length && w.t >= w.steps[w.step].s) {
      Object.assign(w, target(w.steps[w.step]));
      w.t -= w.steps[w.step].s;
      w.step += 1;
      w.begun = false;
    }
    const step = w.steps[w.step];
    if (!step) {
      wander = null;
      svg.style.clipPath = '';
      nextWander = now + between(tune.wanderGap);
      return still;
    }
    if (!w.begun && step.blinks) {
      blinkStart = now;
      doubled = step.blinks === 2;
    }
    w.begun = true;

    const t = w.t / step.s;
    const to = target(step);
    const x = w.x + (to.x - w.x) * glide(t);
    let y = w.y + (to.y - w.y) * glide(t);
    const sinks = w.steps.some((other) => other.y === 'under');
    if (sinks) {
      // He can't be seen below the header line.
      const scale = svg.getBoundingClientRect().width / 25;
      svg.style.clipPath = `inset(-9999px -9999px ${(28.3333 - w.floor) * scale}px)`;
    } else {
      y -= 1.6 * Math.sin(w.total * 2.6) * Math.min(1, x / w.unit);
    }
    const pace = step.hidden ? 0 : glideSpeed(t) / step.s;
    return { x, y, speedX: (to.x - w.x) * pace, speedY: (to.y - w.y) * pace, look: step.look };
  }

  /** Runs only while someone is moving about. After that he settles and nothing is left running. */
  function wake() {
    const start = performance.now();
    if (entering || awake || calm.matches || start - lastActive > tune.still) return;
    awake = true;
    nextBlink = Math.max(nextBlink, start + 400);
    nextWander = Math.max(nextWander, start + 1200);
    const sway = springs();
    let last = start;

    const tick = (now: number) => {
      const active = now - lastActive < tune.still;
      const box = svg.getBoundingClientRect();
      if (box.bottom < 0) return rest();

      const seconds = clamp(now - last, 0, 50) / 1000;
      if (!wander && active && now >= nextWander) {
        const floor = floorBelow(box);
        // Wait if the phone menu is open: the header line is a long way down.
        if (floor > 28 && floor < 80) setOff(floor);
      }
      const { x: atX, y: atY, speedX, speedY, look } = roam(seconds, now);
      let hem = 0;
      let lean = 0;
      for (let i = 0; i < 4; i++) ({ hem, lean } = sway.advance(speedX / 200, seconds / 4));
      const swaying = Math.abs(hem) > 0.02 || Math.abs(lean) > 0.05;

      if (blinkStart === null && active && now >= nextBlink) {
        blinkStart = now;
        doubled = !doubled && Math.random() < 0.15;
      }
      let lid = 1;
      if (blinkStart !== null) {
        const progress = (now - blinkStart) / tune.blinkTime;
        lid = lidAt(progress);
        if (progress >= 1) {
          blinkStart = null;
          nextBlink = now + (doubled ? 90 : between(tune.blinkGap));
        }
      }

      const catchUp = 1 - Math.exp(-(seconds * 1000) / tune.follow);
      last = now;
      const scale = box.width / 25;
      let moving = false;
      EYES.forEach((eye, i) => {
        let [x, y] = [0, 0];
        if (look) {
          x = look[0] * 1.75 - eye.restX;
          y = look[1] * 1.6 - eye.restY;
        } else if (cursor && active) {
          const dx = cursor.x - box.left - (eye.x + atX) * scale;
          const dy = cursor.y - box.top - (EYE_Y + atY) * scale;
          const pull = tune.reach / (Math.hypot(dx, dy) + tune.near);
          x = dx * pull - eye.restX;
          y = dy * pull - eye.restY;
        }
        gaze[i].x += (x - gaze[i].x) * catchUp;
        gaze[i].y += (y - gaze[i].y) * catchUp;
        if (Math.hypot(gaze[i].x, gaze[i].y) > 0.01) moving = true;
      });

      if (!active && !moving && !wander && !swaying && blinkStart === null) return rest();
      if (wander || swaying) {
        group.setAttribute('transform', `translate(${atX.toFixed(3)} ${atY.toFixed(3)}) rotate(${lean.toFixed(3)} ${PIVOT})`);
        drawFace(draw(body, (px, py) => [px + hem * loose(py) ** 1.7, py - speedY * 0.02 * loose(py)]), lid);
      } else {
        group.removeAttribute('transform');
        drawFace(ghost.body, lid);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  const onActivity = () => {
    lastActive = performance.now();
    wake();
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') cursor = { x: event.clientX, y: event.clientY };
    onActivity();
  };
  const onLeave = () => {
    cursor = null;
  };
  const onCalm = () => {
    if (calm.matches) rest();
  };

  // Already showing means the script was slow and he turned up without it. Don't make him leave and come back.
  const late = getComputedStyle(svg).visibility === 'visible';
  svg.dataset.ready = '';
  if (!calm.matches && !late) enter();

  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('scroll', onActivity, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  calm.addEventListener('change', onCalm);

  return () => {
    rest();
    delete svg.dataset.ready;
    removeEventListener('pointermove', onMove);
    removeEventListener('scroll', onActivity);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    calm.removeEventListener('change', onCalm);
  };
}
