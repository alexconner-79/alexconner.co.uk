import { riff } from './band';
import { addCanvas, cast, clamp, drawGhost, drawShape, ease, EYE_Y, EYES, ghostBody, loop, pageFont, type Running, type Setup } from './kit';

/** Turned up to 11, a hundred and one times. */
const CROWD = 1111;
const DARK = '#17171a';
const names = cast.map(({ project }) => project.title.toUpperCase());
const colours = cast.map(({ bright }) => bright);
/** High Plains Drifter is white here, so it sits out of the rainbow. */
const rainbow = [0, 1, 2, 3, 5];

/** Which sixteenths each pedal plays on. */
const beats = ['1...1.1.1...1.1.', '....1.......1...', '......11......1.', '1...1...1...1...', '1..1..1.1..1..1.', '..1..1..1.1..1..'].map((row) => [...row].map(Number));

type Fan = {
  x: number; y: number; width: number;
  /** Where they stand on the grid of the crowd, for spelling out names. */
  column: number; row: number;
  late: number; keen: number;
  /** When they open and close their eyes, in seconds. */
  wake: number; sleep: number;
  awake: boolean; blink: number;
  up: number; speed: number; cue: number; push: number;
  colour: number;
};
type Row = { fans: Fan[]; pitch: number; index: number };

/**
 * You're on stage. The house lights go down, 1,111 ghosts open their eyes, and there's a pedal for each project.
 * On the way out the lights drop, they wave, close their eyes, and the page comes back up.
 */
export function run({ stage, band, dial, onDark, onChange }: Setup): Running {
  const canvas = addCanvas(stage);
  const pen = canvas.getContext('2d')!;
  const off = new AbortController();
  const font = pageFont();

  let W = 0, H = 0, D = 1, quality = 1, unit = 40;
  let rows: Row[] = [];
  let sprites = new Map<string, HTMLCanvasElement>();
  let mode: 'arriving' | 'on' | 'leaving' = 'arriving';
  let clock = 0;
  let energy = 0, bump = 0, sway = 0, lamps = 0, opened = 0;
  let gaze = { x: 0, y: 0 };
  let word: { index: number; mask: Uint8Array; width: number; height: number; left: number; top: number; speed: number } | null = null;
  let waves: { x: number; y: number; age: number; force: number }[] = [];
  let bits: { x: number; y: number; vx: number; vy: number; shape: number; size: number; angle: number; spin: number }[] = [];
  let surfers: { row: number; x: number; way: 1 | -1; colour: number }[] = [];
  let finished = () => {};
  const pedals = cast.map(() => false);
  const count = () => pedals.filter(Boolean).length;
  const everyone = () => rows.flatMap((row) => row.fans);
  const phone = () => W < 768;

  function size() {
    W = innerWidth;
    H = innerHeight;
    D = Math.min(devicePixelRatio || 1, W * H > 1.6e6 ? 1.5 : 2) * quality;
    canvas.width = W * D;
    canvas.height = H * D;
    sprites = new Map();
  }

  /** Lays the crowd out in rows, back to front, so that exactly 1,111 of them fill the screen. */
  function gather() {
    const top = H * 0.17;
    const layout = (u: number) => {
      const out: { y: number; pitch: number; count: number }[] = [];
      for (let y = top; y < H * 1.04;) {
        const pitch = u * (0.62 + 0.8 * clamp((y - top) / (H - top)));
        out.push({ y, pitch, count: Math.ceil(W / pitch) + 1 });
        y += pitch * 0.74;
      }
      return out;
    };
    const total = (all: { count: number }[]) => all.reduce((sum, { count }) => sum + count, 0);
    let small = 8, large = 90;
    for (let i = 0; i < 24; i++) {
      unit = (small + large) / 2;
      if (total(layout(unit)) > CROWD) small = unit; else large = unit;
    }
    const plan = layout(large);
    for (let i = 0, left = CROWD - total(plan); left; i++) {
      plan[i % plan.length].count += Math.sign(left);
      left -= Math.sign(left);
    }
    rows = plan.map(({ y, pitch, count }, index) => ({
      index, pitch,
      fans: Array.from({ length: count }, (_, i) => {
        const column = i - (count - 1) / 2 + (index % 2 ? 0.25 : -0.25);
        const x = W / 2 + column * pitch + (Math.random() - 0.5) * pitch * 0.16;
        const away = Math.hypot(x - W / 2, y - H * 0.5) / Math.hypot(W / 2, H / 2);
        return {
          x, y: y + (Math.random() - 0.5) * pitch * 0.12, width: pitch * (0.84 + Math.random() * 0.1), column, row: index,
          late: Math.random() * 0.09, keen: 0.6 + Math.random() * 0.7,
          wake: 1.3 + 2.2 * away ** 0.7 + Math.random() * 0.45, sleep: 1 + 0.75 * (1 - Math.min(1, away)) + Math.random() * 0.2,
          awake: false, blink: 1 + Math.random() * 6, up: 0, speed: 0, cue: 0, push: 0, colour: -1,
        };
      }),
    }));
    // One of them opens their eyes first, and closes them last.
    const middle = rows[rows.length >> 1].fans;
    Object.assign(middle[middle.length >> 1], { wake: 0.95, sleep: 2.25, blink: 9 });
  }

  /** One drawing per size and colour, so a full crowd stays quick. */
  function sprite(width: number, colour: string, shut: boolean) {
    const px = Math.ceil((width * D) / 3) * 3;
    const key = `${px}${colour}${shut}`;
    const known = sprites.get(key);
    if (known) return known;
    const art = document.createElement('canvas');
    art.width = px + 6;
    art.height = px * 1.14 + 6;
    const g = art.getContext('2d')!;
    g.translate(3, 3);
    g.scale(px / 25, px / 25);
    g.fillStyle = colour;
    g.fill(ghostBody());
    g.strokeStyle = colour === DARK ? '#38383f' : '#0007';
    g.lineWidth = 0.9;
    g.stroke(ghostBody());
    for (const x of EYES) {
      g.beginPath();
      if (shut) {
        g.strokeStyle = colour === DARK ? '#55555c' : '#0008';
        g.lineWidth = 1.1;
        g.lineCap = 'round';
        g.arc(x, 10.6, 2.9, 0.5, 2.64);
        g.stroke();
      } else {
        g.fillStyle = colour === '#ffffff' ? '#111' : '#fff';
        g.arc(x, EYE_Y, 3.6, 0, 7);
        g.fill();
      }
    }
    sprites.set(key, art);
    return art;
  }

  /** Sends a name across the crowd. Each ghost is one dot. */
  function spell(index: number) {
    const tall = Math.round(clamp(rows.length * (phone() ? 0.3 : 0.38), 9, 12));
    const type = document.createElement('canvas');
    const g = type.getContext('2d', { willReadFrequently: true })!;
    const style = `800 ${tall / 0.7}px ${font}`;
    g.font = style;
    type.width = Math.ceil(g.measureText(names[index]).width) + 2;
    type.height = tall + 2;
    g.font = style;
    g.fillText(names[index], 1, tall + 1);
    const { data } = g.getImageData(0, 0, type.width, type.height);
    const view = W / unit / 0.95;
    word = {
      index, width: type.width, height: type.height,
      mask: Uint8Array.from({ length: data.length / 4 }, (_, i) => data[i * 4 + 3]),
      left: view / 2 + 1, top: Math.round((rows.length * (phone() ? 0.72 : 0.8) - tall) / 2), speed: view / (phone() ? 2.4 : 3),
    };
  }
  function lit({ column, row }: Fan) {
    if (!word) return -1;
    const x = Math.round(column - word.left);
    const y = row - word.top;
    return x >= 0 && x < word.width && y >= 0 && y < word.height && word.mask[y * word.width + x] > 110 ? word.index : -1;
  }

  const wave = (x: number, y: number, force = 1) => { waves.push({ x, y, age: 0, force }); };
  function confetti() {
    const many = phone() ? 50 : 120;
    for (let i = 0; i < many; i++) {
      const side = i % 2 ? 1 : -1;
      bits.push({ x: side > 0 ? 0 : W, y: H * 0.7, vx: side * (200 + Math.random() * W * 0.75), vy: -300 - Math.random() * H * 0.9, shape: i % 6, size: 12 + Math.random() * 26, angle: Math.random() * 6, spin: (Math.random() - 0.5) * 12 });
    }
  }

  function stomp(index: number) {
    if (mode !== 'on') return;
    pedals[index] = !pedals[index];
    onChange({ pedals: [...pedals] });
    if (!pedals[index]) return;
    if (band.awake) band.play(cast[index].project.id, band.time, 0, 1);
    spell(index);
    wave((W * (index + 0.5)) / 6, H, 1.2);
    if (count() === 6) {
      confetti();
      band.boom();
      band.cheer();
    }
  }

  let encore: ReturnType<typeof setTimeout> | undefined;
  function begin() {
    mode = 'on';
    clock = 0;
    band.boom();
    band.cheer(2.4);
    wave(W / 2, H, 1.6);
    band.start(120, (n, time) => {
      const step = n % 16;
      const playing = count();
      pedals.forEach((on, i) => { if (on && beats[i][step]) band.play(cast[i].project.id, time, step, i === 1 ? 0.7 : 0.85); });
      if (step % (playing ? 2 : 4) === 0) band.hat(time, 0.3);
      if (playing === 6) for (const [at, note, length] of riff) if (at === n % 32) band.chord(time, note, length, 0.8);
    }, (n) => {
      const playing = count();
      if (n % 4 === 0) {
        bump = 1;
        const force = (150 + playing * 42) * (n % 8 ? 0.85 : 1);
        if (playing) for (const fan of everyone()) if (Math.random() < 0.25 + playing * 0.125) Object.assign(fan, { cue: fan.late + 0.001, push: force * fan.keen });
      }
      if (n % 16 === 0) sway++;
      if (playing === 6 && n % 32 === 0) confetti();
      if (playing > 3 && n % 16 === 8 && surfers.length < playing - 2) {
        const way = Math.random() < 0.5 ? 1 : -1;
        surfers.push({ row: Math.floor(2 + Math.random() * rows.length * 0.55), x: way > 0 ? -80 : W + 80, way, colour: Math.floor(Math.random() * 6) });
      }
    });
    onChange({ pedals: [...pedals] });
    stomp(3);
    encore = setTimeout(() => { if (count() === 1 && !pedals[4]) stomp(4); }, 6500);
  }

  /** The lights at the back of the room, one for each pedal that's on. They drop one by one on the way out. */
  function lights(now: number, strength: number, bulbs: number) {
    const y = H * 0.035, reach = H * 1.35, spread = 0.1 + energy * 0.07;
    pen.globalCompositeOperation = 'lighter';
    pedals.forEach((on, i) => {
      const glow = on ? clamp(lamps * 6 - i) : 0;
      if (!glow) return;
      const x = (W * (i + 0.5)) / 6;
      const angle = Math.PI / 2 + Math.sin(now / 1100 + i * 1.9 + sway * 0.4) * (0.3 + energy * 0.35);
      const at = (a: number) => [x + Math.cos(a) * reach, y + Math.sin(a) * reach] as const;
      const beam = pen.createLinearGradient(x, y, ...at(angle));
      beam.addColorStop(0, `${colours[i]}cc`);
      beam.addColorStop(0.6, `${colours[i]}66`);
      beam.addColorStop(1, `${colours[i]}00`);
      pen.globalAlpha = strength * (0.75 + bump * 0.25) * glow;
      pen.fillStyle = beam;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(...at(angle - spread));
      pen.lineTo(...at(angle + spread));
      pen.fill();
    });
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'source-over';
    pen.globalAlpha = bulbs;
    if (bulbs) pedals.forEach((on, i) => {
      const glow = on ? clamp(lamps * 6 - i) : 0;
      pen.fillStyle = glow > 0.5 ? '#fff' : '#26262b';
      pen.beginPath();
      pen.arc((W * (i + 0.5)) / 6, y, 8 + glow * (1 + bump * 5), 0, 7);
      pen.fill();
    });
    pen.globalAlpha = 1;
  }

  function hop(fan: Fan, dt: number) {
    for (const { x, y, age, force } of waves) {
      const distance = Math.hypot(fan.x - x, (fan.y - y) * 1.3);
      if (distance <= age * 900 + 4 && distance > (age - dt) * 900 - 6) fan.speed = 420 * force * (1 - age * 0.5) * fan.keen;
    }
    if (fan.cue && (fan.cue -= dt) <= 0) {
      fan.cue = 0;
      if (fan.up < 3) fan.speed = fan.push;
    }
    fan.speed -= 1500 * dt;
    fan.up += fan.speed * dt;
    if (fan.up < 0) fan.up = fan.speed = 0;
  }

  /** Everyone's looking at you. Drawn a row at a time, so nobody's pupils show through the ghost in front. */
  function pupils(seen: { fan: Fan; y: number; scale: number }[], ink: string) {
    pen.fillStyle = ink;
    pen.beginPath();
    for (const { fan, y, scale } of seen) {
      const dx = gaze.x - fan.x, dy = gaze.y - y, far = Math.hypot(dx, dy) + 14;
      for (const eye of EYES) {
        const x = fan.x + (eye - 12.5) * scale + (dx / far) * 1.95 * scale;
        const top = y + (dy / far) * 1.95 * scale;
        pen.moveTo(x + 1.5 * scale, top);
        pen.arc(x, top, 1.5 * scale, 0, 7);
      }
    }
    pen.fill();
  }

  function draw(dt: number, now: number) {
    clock += dt;
    const all = count() === 6;
    energy += (count() / 6 - energy) * dt * 2;
    bump *= 0.02 ** dt;
    lamps = mode === 'leaving' ? clamp(1 - clock / 0.8) : 1;

    // The house lights: the page dims away on the way in, and comes back up on the way out.
    const LEAVE = 2.35;
    const dim = mode === 'arriving' ? ease(clock / 0.9) : mode === 'leaving' ? 1 - ease((clock - LEAVE) / 0.75) : 1;
    pen.setTransform(D, 0, 0, D, 0, 0);
    pen.clearRect(0, 0, W, H);
    pen.fillStyle = '#08080a';
    pen.globalAlpha = dim;
    pen.fillRect(0, 0, W, H);
    pen.globalAlpha = 1;
    if (mode === 'arriving' && clock < 1.25) {
      // The dial is the last thing you can see.
      const glow = pen.createRadialGradient(dial.x, dial.y, 0, dial.x, dial.y, 260);
      glow.addColorStop(0, '#b8ff0033');
      glow.addColorStop(1, '#b8ff0000');
      pen.globalAlpha = dim * (1 - ease((clock - 0.75) / 0.5));
      pen.fillStyle = glow;
      pen.fillRect(0, 0, W, H);
      pen.globalAlpha = 1;
    }
    if (mode !== 'arriving') lights(now, 0.6, dim);

    if (word) {
      word.left -= word.speed * dt;
      if (word.left < -word.width - (W / unit) * 0.8) {
        word = null;
        const on = pedals.flatMap((yes, i) => (yes ? i : []));
        if (on.length && mode === 'on') spell(on[Math.floor(Math.random() * on.length)]);
      }
    }
    for (const each of waves) each.age += dt;
    waves = waves.filter(({ age }) => age < 1.6);

    let awake = 0;
    for (const { fans, pitch, index } of rows) {
      const dark: Parameters<typeof pupils>[0] = [];
      const light: typeof dark = [];
      for (const fan of fans) {
        fan.awake = mode === 'arriving' ? clock > fan.wake : mode === 'leaving' ? clock < fan.sleep : true;
        if (fan.awake) awake++;
        hop(fan, dt);
        const spelling = mode === 'arriving' ? -1 : lit(fan);
        if (spelling >= 0 && fan.colour < 0 && fan.up < 3) fan.speed = Math.max(fan.speed, 210);
        fan.colour = spelling;
        fan.blink -= dt;
        if (fan.blink < -0.13) fan.blink = 2 + Math.random() * 7;

        // On the way out each ghost shuts its eyes, then fades into the dark.
        const shown = mode === 'arriving' ? clamp((clock - fan.wake) * 9) : mode === 'leaving' ? clamp(1 - (clock - fan.sleep) * 4) : 1;
        if (!shown) continue;
        // With all six pedals on, the crowd turns into a rainbow and the names go dark.
        const colour = all && lamps > 0.5
          ? (spelling >= 0 ? DARK : colours[rainbow[Math.floor(fan.column * 0.16 + index * 0.12 + now / 900 + 500) % 5]])
          : spelling >= 0 && lamps > 0.5 ? colours[spelling] : DARK;
        const shut = !fan.awake || fan.blink < 0;
        const art = sprite(fan.width, colour, shut);
        const width = art.width / D, height = art.height / D;
        const stretch = 1 + clamp(fan.speed / 2600, -0.1, 0.12);
        const top = fan.y - fan.up * (fan.width / 40) + height * (1 - stretch);
        pen.globalAlpha = shown;
        pen.drawImage(art, fan.x - width / 2, top, width, height * stretch);
        const scale = (width - 6 / D) / 25;
        if (!shut) (colour === '#ffffff' ? light : dark).push({ fan, y: top + 3 / D + EYE_Y * scale * stretch, scale });
      }
      pen.globalAlpha = 1;
      for (const surfer of surfers) {
        if (surfer.row !== index) continue;
        surfer.x += surfer.way * dt * (mode === 'leaving' ? 900 : 210);
        pen.save();
        pen.translate(surfer.x, fans[0].y - pitch * 0.3 - Math.abs(Math.sin(now / 160 + surfer.x * 0.02)) * 12);
        pen.rotate((-Math.PI / 2) * surfer.way + Math.sin(now / 140) * 0.16);
        drawGhost(pen, pitch * 2.1, Math.sin(now / 200), Math.cos(now / 200), colours[surfer.colour]);
        pen.restore();
      }
      pupils(dark, '#0a0a0c');
      pupils(light, '#fff');
    }
    surfers = surfers.filter(({ x }) => x > -200 && x < W + 200);
    if (mode !== 'arriving') lights(now, 0.34, 0);

    for (const bit of bits) {
      bit.vy += 620 * dt;
      bit.vx *= 0.6 ** dt;
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.angle += bit.spin * dt;
      pen.save();
      pen.translate(bit.x, bit.y);
      pen.rotate(bit.angle);
      drawShape(pen, bit.shape, bit.size, '#fff');
      pen.restore();
    }
    bits = bits.filter(({ y }) => y < H + 60);

    if (mode === 'arriving') {
      if (awake > opened && opened < 8) band.blip(12 + awake * 2);
      opened = awake;
      if (clock > 4.4) begin();
    }
    if (mode === 'leaving' && dim <= 0) finished();
  }

  size();
  gather();
  gaze = { x: W / 2, y: H * 0.4 };
  band.lightsOut();
  const dusk = setTimeout(() => onDark(true), 450);
  const halt = loop((dt, now, strain) => {
    band.tick();
    // Draw a little less sharply if the machine is struggling. All 1,111 stay.
    if (strain > 0.6 && quality > 0.5) {
      quality *= 0.8;
      size();
    }
    draw(dt, now);
  });

  const listen = { signal: off.signal };
  stage.addEventListener('pointermove', (event) => {
    gaze = { x: event.clientX, y: event.clientY };
    const settled = !waves.length || waves[waves.length - 1].age > 0.25;
    if (mode === 'on' && settled && Math.hypot(event.movementX, event.movementY) > 60) wave(event.clientX, event.clientY, 0.6);
  }, listen);
  stage.addEventListener('pointerdown', (event) => {
    gaze = { x: event.clientX, y: event.clientY };
    if (mode !== 'on') return;
    wave(event.clientX, event.clientY, 1.15);
    if (band.awake) band.play('ill', band.time, Math.floor(Math.random() * 16), 0.5);
  }, listen);
  addEventListener('resize', () => {
    size();
    gather();
    word = null;
  }, listen);

  function destroy() {
    halt();
    clearTimeout(dusk);
    clearTimeout(encore);
    off.abort();
    sprites.clear();
    canvas.remove();
  }

  return {
    stomp,
    destroy,
    stop: () => new Promise((resolve) => {
      clearTimeout(dusk);
      clearTimeout(encore);
      const early = mode === 'arriving';
      band.halt();
      if (!early) {
        band.cheer(2.4);
        wave(W / 2, H, 1.3);
        surfers.forEach((surfer) => { surfer.way = surfer.x < W / 2 ? -1 : 1; });
      } else for (const fan of everyone()) {
        // Turned down before the show started: anyone awake shuts their eyes, and the lights come straight back.
        fan.sleep = clock > fan.wake ? 1.4 + Math.random() * 0.8 : 0;
      }
      setTimeout(() => band.fadeOut(0.5), early ? 0 : 1300);
      setTimeout(() => onDark(false), 2700);
      mode = 'leaving';
      clock = early ? 1.4 : 0;
      finished = () => {
        finished = () => {};
        resolve();
      };
    }),
  };
}
