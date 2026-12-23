import { Bodies, Body, Composite, Engine, Events, Query, type Vector } from 'matter-js';
import { gear as gearEdge } from '@/components/lab/art';
import { riff } from './band';
import { addCanvas, cast, clamp, DIAL_RADIUS, drawGhost, drawShape, ease, loop, pageFont, TURN, type Running, type Setup } from './kit';

const HOT = ['#e08a00', '#0f9b74', '#d63a22', '#3f62f2', '#8156ea'];
const INK = '#222';
/** Covers are shrunk to this before they join in, or there'd be no room for anything else. */
const MAX_PIECE = 190;
/** How long the page shakes before it goes, in seconds. */
const RUMBLE = 2.5;
/** Which way is down, a few bars at a time: down, nowhere, up, right, left. */
const gravities: Vector[] = [{ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 0, y: -1 }, { x: 0.9, y: 0.25 }, { x: -0.9, y: 0.25 }];

type Look =
  | { kind: 'text'; text: string; font: string; x: number; y: number }
  | { kind: 'picture'; source: CanvasImageSource; ready: () => boolean; radius: number }
  | { kind: 'shape'; index: number }
  | { kind: 'ghost' };

type Piece = {
  look: Look;
  width: number; height: number;
  /** Where it belongs on the page. */
  home: Vector;
  /** Finds that place again, in case the page has moved since. */
  find?: () => Vector | null;
  /** Thrown in with the page, rather than from it. */
  extra?: boolean;
  /** How far it has to shrink to join in. */
  fit: number;
  body: Body | null;
  hitAt: number; hitColour: string;
  from: Vector; angle: number; delay: number;
};

const middle = ({ left, top, width, height }: DOMRect): Vector => ({ x: left + width / 2, y: top + height / 2 });
const piece = (look: Look, width: number, height: number, home: Vector, rest: Partial<Piece> = {}): Piece =>
  ({ look, width, height, home, fit: Math.min(1, MAX_PIECE / width), body: null, hitAt: -1e9, hitColour: INK, from: home, angle: 0, delay: 0, ...rest });

/** Takes the page to bits: big type a letter at a time, small type by the word, and every picture. */
function takeApart(): Piece[] {
  const pen = document.createElement('canvas').getContext('2d')!;
  // Bubbles only make sense while a title is playing.
  const skip = '[data-dial], [data-bubble], .sr-only, .skip-link, script, style, pre, [aria-label="The code for this page"], [role="slider"]';
  const pieces: Piece[] = [];
  const onPage = [...document.querySelectorAll('body > header, main, footer')].filter((el) => !el.closest('[data-eleven]'));

  for (const part of onPage) {
    const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const parent = node.parentElement!;
      if (!node.data.trim() || parent.closest(skip)) continue;
      const style = getComputedStyle(parent);
      const size = parseFloat(style.fontSize);
      const font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
      pen.font = font;
      for (const match of node.data.matchAll(size > 24 ? /\S/g : /\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const ink = pen.measureText(match[0]);
        const width = ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight;
        const height = ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent;
        const place = () => {
          const box = range.getBoundingClientRect();
          if (!box.width || box.bottom < 0) return null;
          // DM Sans sits a third of its size below the middle of its line.
          const baseline = box.top + box.height / 2 + size * 0.341;
          return { x: box.left - ink.actualBoundingBoxLeft + width / 2, y: baseline + (ink.actualBoundingBoxDescent - ink.actualBoundingBoxAscent) / 2 };
        };
        const home = place();
        if (home) pieces.push(piece({ kind: 'text', text: match[0], font, x: ink.actualBoundingBoxLeft - width / 2, y: ink.actualBoundingBoxAscent - height / 2 }, width, height, home, { find: place }));
      }
    }
    for (const el of part.querySelectorAll<HTMLImageElement | SVGSVGElement>('main img, main svg')) {
      const box = el.getBoundingClientRect();
      if (box.width < 40 || box.bottom < 0 || el.parentElement!.closest('svg, h2') || el.closest(skip)) continue;
      const image = el instanceof HTMLImageElement ? el : copyOf(el);
      const radius = el.closest('[data-shape]') ? 0 : 0.06;
      pieces.push(piece({ kind: 'picture', source: image, ready: () => image.complete && image.naturalWidth > 0, radius }, box.width, box.height, middle(box), { find: () => (el.isConnected ? middle(el.getBoundingClientRect()) : null) }));
    }
  }
  const logo = document.querySelector('body > header svg')?.getBoundingClientRect();
  if (logo && logo.bottom > 0) pieces.push(piece({ kind: 'ghost' }, 25, 28, middle(logo)));
  return pieces;
}

/** Turns a drawing on the page into an image, with its styles written in so it looks the same. */
function copyOf(svg: SVGSVGElement) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const originals = svg.querySelectorAll('*');
  copy.querySelectorAll('*').forEach((el, i) => {
    const { fill, stroke, strokeDasharray, strokeDashoffset, opacity } = getComputedStyle(originals[i]);
    if (el instanceof SVGGeometryElement) for (const [name, value] of Object.entries({ fill, stroke, 'stroke-dasharray': strokeDasharray, 'stroke-dashoffset': strokeDashoffset, opacity })) el.style.setProperty(name, value);
  });
  const { width, height } = svg.getBoundingClientRect();
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(width * 2));
  copy.setAttribute('height', String(height * 2));
  copy.style.transform = 'none';
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  return image;
}

/** The page shakes to bits and the dial becomes a wheel that churns what's left. Turn it down and it all flies home. */
export function run({ stage, band, dial: start, onDark }: Setup): Running {
  const canvas = addCanvas(stage);
  const pen = canvas.getContext('2d', { alpha: false })!;
  const off = new AbortController();
  const dial = { ...start };
  const font = pageFont();
  const edge = new Path2D(gearEdge);

  let W = 0, H = 0, D = 1;
  let mode: 'rumble' | 'loose' | 'home' = 'rumble';
  let clock = 0, owed = 0, labouring = 0;
  let engine: Engine | null = null;
  let walls: Body[] = [];
  let wheel: Body | null = null;
  let radius = 0, spin = 0, angle = 135 * TURN, pulse = 0;
  let scene = 0, dark = false, lastNote = 0;
  let rings: { x: number; y: number; age: number; force: number }[] = [];
  let pointer: Vector = { x: 0, y: 0 };
  let held: { angle: number } | { body: Body } | null = null;
  let wheelFrom = { x: 0, y: 0, radius: 0, angle: 0 };
  let homeTurn = 0;
  let finished = () => {};
  const pieces = takeApart();

  function size() {
    W = innerWidth;
    H = innerHeight;
    D = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * D;
    canvas.height = H * D;
  }
  function build() {
    if (!engine) return;
    if (walls.length) Composite.remove(engine.world, walls);
    const wall = (x: number, y: number, w: number, h: number) => Bodies.rectangle(x, y, w, h, { isStatic: true, restitution: 0.5 });
    walls = [wall(W / 2, -100, W * 3, 200), wall(W / 2, H + 100, W * 3, 200), wall(-100, H / 2, 200, H * 3), wall(W + 100, H / 2, 200, H * 3)];
    Composite.add(engine.world, walls);
  }
  const push = (body: Body, x: number, y: number) => Body.setVelocity(body, { x: body.velocity.x + x, y: body.velocity.y + y });
  const loose = () => pieces.flatMap(({ body }) => body ?? []);

  function burst() {
    mode = 'loose';
    clock = 0;
    band.boom();
    engine = Engine.create({ positionIterations: 4, velocityIterations: 3 });
    build();

    // Fewer extras on a phone, or if the shaking alone was hard work.
    const small = W < 768;
    const extras = labouring > 0.4 ? 8 : small ? 14 : 30;
    for (let i = 0; i < extras; i++) {
      const across = small ? 30 + Math.random() * 24 : 46 + Math.random() * 50;
      pieces.push(piece({ kind: 'shape', index: i % 6 }, across, across, dial, { extra: true }));
    }
    for (const p of pieces) {
      // Anything below the fold turns up from underneath.
      const y = p.home.y > H ? H - 20 - Math.random() * 60 : p.home.y;
      const feel = { restitution: 0.45, friction: 0.2, frictionAir: 0.012, density: 0.0012 };
      p.body = p.look.kind === 'shape'
        ? Bodies.circle(p.home.x, y, p.width * 0.46, feel)
        : Bodies.rectangle(p.home.x, y, Math.max(6, p.width * p.fit), Math.max(6, p.height * p.fit), feel);
      const dx = p.home.x - dial.x, dy = y - dial.y;
      const way = p.extra ? Math.random() * 6.3 : Math.atan2(dy, dx);
      const speed = p.extra ? 8 + Math.random() * 16 : 900 / (60 + Math.hypot(dx, dy)) + 5 + Math.random() * 5;
      Body.setVelocity(p.body, { x: Math.cos(way) * speed, y: Math.sin(way) * speed });
      Body.setAngularVelocity(p.body, (Math.random() - 0.5) * 0.3);
    }
    Composite.add(engine.world, loose());

    radius = Math.min(W, H) * (small ? 0.3 : 0.29);
    const teeth = Array.from({ length: 16 }, (_, i) => Bodies.circle(Math.cos((i * Math.PI) / 8) * radius * 0.93, Math.sin((i * Math.PI) / 8) * radius * 0.93, radius * 0.12, {}, 8));
    wheel = Body.create({ parts: [Bodies.circle(0, 0, radius * 0.93, {}, 28), ...teeth], isStatic: true, friction: 1, restitution: 0.7 });
    Body.setPosition(wheel, dial);
    Composite.add(engine.world, wheel);

    const owner = new Map(pieces.map((p) => [p.body, p]));
    Events.on(engine, 'collisionStart', ({ pairs }) => {
      for (const { bodyA, bodyB } of pairs) {
        const hit = owner.get(bodyA.parent === wheel ? bodyB : bodyB.parent === wheel ? bodyA : null);
        if (!hit) continue;
        const now = performance.now();
        hit.hitAt = now;
        hit.hitColour = HOT[Math.floor(Math.random() * HOT.length)];
        if (hit.look.kind !== 'shape' || now - lastNote < 130 || !band.awake) continue;
        lastNote = now;
        band.play(cast[hit.look.index].project.id, band.time, Math.floor(Math.random() * 16), 0.35);
      }
    });
    rings.push({ ...dial, age: 0, force: 1 });
    spin = 0.02;

    band.start(126, (n, time) => {
      const step = n % 16;
      if (step % 4 === 0) band.play('check', time, 0, 1);
      if (step % 8 === 4) band.play('resolver', time, 0, 0.8);
      if (step % 2 === 0) band.hat(time, 0.5);
      for (const [at, note, length] of riff) if (at === n % 32) band.chord(time, note, length, 0.75);
    }, (n) => {
      if (n % 4 === 0) kick(n % 8 ? 0.6 : 1);
      if (!n || n % 32) return;
      scene = (scene + 1) % gravities.length;
      const night = Math.floor(n / 64) % 2 === 1;
      if (night !== dark) onDark((dark = night));
    });
  }

  /** Whichever wall is down works like a speaker: everything lying on it jumps. */
  function kick(force: number) {
    pulse = force;
    if (!engine || !wheel) return;
    const { x: gx, y: gy } = engine.gravity;
    for (const body of loose()) {
      const { x, y } = body.position;
      const near = gy > 0.5 ? (y - H * 0.45) / (H * 0.3) : gy < -0.5 ? (H * 0.55 - y) / (H * 0.3) : gx > 0.5 ? (x - W * 0.5) / (W * 0.3) : gx < -0.5 ? (W * 0.5 - x) / (W * 0.3) : 0;
      const jump = force * clamp(near) * (6 + Math.random() * 13);
      if (jump) {
        push(body, -gx * jump + (Math.random() - 0.5) * 5, -gy * jump);
        Body.setAngularVelocity(body, body.angularVelocity + (Math.random() - 0.5) * 0.2);
      }
      shove(body, wheel.position, force * 5, radius * 3.2);
    }
  }
  function shove(body: Body, from: Vector, force: number, reach: number) {
    const dx = body.position.x - from.x, dy = body.position.y - from.y, far = Math.hypot(dx, dy) || 1;
    if (far < reach) push(body, (dx / far) * force * (1 - far / reach), (dy / far) * force * (1 - far / reach));
  }
  function blast(at: Vector) {
    rings.push({ ...at, age: 0, force: 0.8 });
    band.thud();
    for (const body of loose()) {
      shove(body, at, 26, 360);
      if (Math.hypot(body.position.x - at.x, body.position.y - at.y) < 360) Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.6);
    }
  }

  function step() {
    if (!engine || !wheel) return;
    if (held && 'angle' in held) {
      const now = Math.atan2(pointer.y - wheel.position.y, pointer.x - wheel.position.x);
      const moved = Math.atan2(Math.sin(now - held.angle), Math.cos(now - held.angle));
      held.angle = now;
      spin += (clamp(moved, -0.5, 0.5) - spin) * 0.35;
    } else spin += (0.055 - spin) * (Math.abs(spin) > 0.06 ? 0.006 : 0.05);
    angle += spin;
    const settled = ease(clock / 0.7);
    // The third argument passes the wheel's speed on to whatever it touches.
    (Body.setPosition as (body: Body, to: Vector, carry: boolean) => void)(wheel, { x: dial.x + (W / 2 - dial.x) * settled, y: dial.y + (H * 0.6 - dial.y) * settled }, true);
    (Body.setAngle as (body: Body, to: number, carry: boolean) => void)(wheel, angle, true);
    engine.gravity.x += (gravities[scene].x - engine.gravity.x) * 0.04;
    engine.gravity.y += (gravities[scene].y - engine.gravity.y) * 0.04;
    if (held && 'body' in held) Body.setVelocity(held.body, { x: (pointer.x - held.body.position.x) * 0.25, y: (pointer.y - held.body.position.y) * 0.25 });

    // The wheel makes a whirlpool. The faster it goes, the further it reaches.
    const speed = Math.abs(spin);
    const reach = radius * (2.1 + Math.min(2.4, speed * 9));
    for (const body of loose()) {
      const dx = body.position.x - wheel.position.x, dy = body.position.y - wheel.position.y, far = Math.hypot(dx, dy) || 1;
      if (far < reach) {
        const drag = (1 - far / reach) * Math.sign(spin) * Math.min(2.6, 0.35 + speed * 7);
        const pull = far > radius * 1.25 ? Math.min(0.9, speed * 2.6) : 0;
        push(body, (-dy * drag - dx * pull) / far, (dx * drag - dy * pull) / far);
      }
      const { x: vx, y: vy } = body.velocity;
      const fast = Math.hypot(vx, vy);
      if (fast > 38) Body.setVelocity(body, { x: (vx * 38) / fast, y: (vy * 38) / fast });
      const { x, y } = body.position;
      if (x < -60 || x > W + 60 || y < -60 || y > H + 60) {
        Body.setPosition(body, { x: W * Math.random(), y: 40 });
        Body.setVelocity(body, { x: 0, y: 0 });
      }
    }
    Engine.update(engine, 1000 / 60);
  }

  const place = (x: number, y: number) => pen.setTransform(D, 0, 0, D, x * D, y * D);

  function drawPiece({ look, width, height, hitAt, hitColour }: Piece, x: number, y: number, turned: number, scale = 1) {
    const ink = dark ? '#fff' : INK;
    place(x, y);
    pen.rotate(turned);
    if (scale !== 1) pen.scale(scale, scale);
    if (look.kind === 'shape') drawShape(pen, look.index, width, ink);
    else if (look.kind === 'ghost') drawGhost(pen, 25, 0.6, -0.1, ink, dark ? INK : '#fff');
    else if (look.kind === 'text') {
      pen.font = look.font;
      pen.fillStyle = performance.now() - hitAt < 1500 ? hitColour : ink;
      pen.fillText(look.text, look.x, look.y);
    } else if (look.ready()) {
      if (look.radius) {
        pen.save();
        pen.beginPath();
        pen.roundRect(-width / 2, -height / 2, width, height, width * look.radius);
        pen.clip();
      }
      pen.drawImage(look.source, -width / 2, -height / 2, width, height);
      if (look.radius) pen.restore();
    }
  }
  function drawWheel(x: number, y: number, r: number, turned: number, reading?: number) {
    place(x, y);
    pen.save();
    pen.scale(r / 49, r / 49);
    pen.rotate(turned);
    pen.translate(-50, -50);
    pen.lineCap = pen.lineJoin = 'round';
    pen.fillStyle = INK;
    pen.fill(edge);
    pen.strokeStyle = '#fff';
    pen.lineWidth = 1.5;
    pen.stroke(edge);
    pen.fillStyle = '#333';
    pen.beginPath();
    pen.arc(50, 50, 36, 0, 7);
    pen.fill();
    pen.strokeStyle = '#b8ff00';
    pen.lineWidth = reading ? 5 : 7;
    pen.beginPath();
    pen.moveTo(50, 8);
    pen.lineTo(50, reading ? 24 : 34);
    pen.stroke();
    pen.restore();
    if (!reading) return;
    pen.fillStyle = '#fff';
    pen.font = `800 ${r * 0.5}px ${font}`;
    pen.textAlign = 'center';
    pen.fillText(String(reading), 0, r * 0.18);
    pen.textAlign = 'left';
  }

  function draw(dt: number, now: number) {
    clock += dt;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.fillStyle = dark ? INK : '#fff';
    pen.fillRect(0, 0, canvas.width, canvas.height);

    if (mode === 'rumble') {
      const u = clamp(clock / RUMBLE);
      const shake = u ** 2.2 * 15;
      const wobble = (by: number) => (Math.random() - 0.5) * by;
      for (const p of pieces) {
        if (p.home.y - p.height / 2 > H + 60) continue;
        const by = shake * (1 + 260 / (90 + Math.hypot(p.home.x - dial.x, p.home.y - dial.y)));
        drawPiece(p, p.home.x + wobble(by), p.home.y + wobble(by), wobble(by) * 0.02);
      }
      drawWheel(dial.x + wobble(shake * 0.7), dial.y + wobble(shake * 0.7), DIAL_RADIUS * (1 + u * 0.5), angle + Math.sin(now * 0.07) * u * 0.12);
      if (u === 1) burst();
      return;
    }

    if (mode === 'loose' && wheel) {
      owed = Math.min(owed + dt * 1000, 34);
      for (; owed >= 16.6; owed -= 16.6) step();
      pulse *= 0.9;
      for (const ring of rings) {
        ring.age += dt / 0.7;
        if (ring.age >= 1) continue;
        place(0, 0);
        pen.strokeStyle = dark ? '#fff' : INK;
        pen.lineWidth = 26 * ring.force * (1 - ring.age);
        pen.beginPath();
        pen.arc(ring.x, ring.y, 60 + ease(Math.sqrt(ring.age)) * W * 0.7 * ring.force, 0, 7);
        pen.stroke();
      }
      rings = rings.filter(({ age }) => age < 1);
      const shrunk = ease(clock / 0.35);
      for (const p of pieces) if (p.body) drawPiece(p, p.body.position.x, p.body.position.y, p.body.angle, 1 + (p.fit - 1) * shrunk);
      const r = DIAL_RADIUS * 1.5 + (radius * 1.03 - DIAL_RADIUS * 1.5) * ease(clock / 0.5);
      drawWheel(wheel.position.x, wheel.position.y, r * (1 + pulse * 0.06), angle, 11 + Math.max(0, Math.round((Math.abs(spin) - 0.06) * 260)));
      return;
    }

    // Everything flies home, with a little overshoot.
    for (const p of pieces) {
      const u = 1 - (1 - clamp(clock * 1.35 - p.delay)) ** 3;
      const to = p.extra ? dial : p.home;
      const by = p.extra ? u : u + Math.sin(u * Math.PI) * 0.06;
      if (p.extra && u === 1) continue;
      drawPiece(p, p.from.x + (to.x - p.from.x) * by, p.from.y + (to.y - p.from.y) * by, p.angle * (1 - u), p.extra ? 1 - u : p.fit + (1 - p.fit) * u);
    }
    const u = ease(clock * 1.2);
    const mix = (a: number, b: number) => a + (b - a) * u;
    drawWheel(mix(wheelFrom.x, dial.x), mix(wheelFrom.y, dial.y), mix(wheelFrom.radius, DIAL_RADIUS), mix(wheelFrom.angle, homeTurn));
    if (clock >= 1.02) finished();
  }

  size();
  band.riser(RUMBLE);
  const halt = loop((dt, now, strain) => {
    band.tick();
    if (mode === 'rumble') labouring = strain;
    draw(dt, now);
  });

  const listen = { signal: off.signal };
  const track = (event: PointerEvent) => { pointer = { x: event.clientX, y: event.clientY }; };
  stage.addEventListener('pointermove', track, listen);
  stage.addEventListener('pointerdown', (event) => {
    track(event);
    if (mode !== 'loose' || !wheel) return;
    stage.setPointerCapture(event.pointerId);
    const { x, y } = wheel.position;
    const [under] = Query.point(loose(), pointer);
    if (Math.hypot(pointer.x - x, pointer.y - y) < radius * 1.05) held = { angle: Math.atan2(pointer.y - y, pointer.x - x) };
    else if (under) held = { body: under };
    else blast(pointer);
  }, listen);
  for (const end of ['pointerup', 'pointercancel'] as const) stage.addEventListener(end, () => { held = null; }, listen);
  addEventListener('resize', () => { size(); build(); }, listen);

  function destroy() {
    halt();
    off.abort();
    if (engine) Engine.clear(engine);
    canvas.remove();
  }

  return {
    destroy,
    stop: (turn) => new Promise((resolve) => {
      band.fadeOut();
      band.sigh();
      onDark((dark = false));
      const at = document.querySelector('main [data-dial]')?.getBoundingClientRect();
      if (at) Object.assign(dial, { x: at.left + 144, y: at.top + 114 });
      const tidy = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
      for (const p of pieces) {
        p.home = p.find?.() ?? p.home;
        p.from = p.body ? { ...p.body.position } : p.home;
        p.angle = p.body ? tidy(p.body.angle) : 0;
        p.delay = mode === 'loose' ? Math.random() * 0.35 : 0;
        p.hitAt = -1e9;
        if (!p.body) p.fit = 1;
      }
      wheelFrom = wheel ? { ...wheel.position, radius, angle: tidy(angle) } : { ...dial, radius: DIAL_RADIUS * 1.2, angle: tidy(angle) };
      homeTurn = turn * TURN;
      mode = 'home';
      clock = 0;
      held = null;
      finished = () => {
        finished = () => {};
        resolve();
      };
    }),
  };
}
