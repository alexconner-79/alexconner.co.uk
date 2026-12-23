import { addCanvas, cast, clamp, ease, loop, pageFont, type Running, type Setup, type Spot } from './kit';
import { fragment, vertex } from './worlds';

/** How long before it moves on by itself, in seconds. */
const STAY = 13;
const bassline = [0, 0, 3, 3, -2, -2, 5, 3];
const uniforms = ['R', 'M', 'HO', 'T', 'B', 'K', 'HR', 'HA', 'Z', 'FA', 'N', 'NA'] as const;

type World = { program: WebGLProgram; at: Record<(typeof uniforms)[number], WebGLUniformLocation | null>; corner: number };
/** The dial-shaped hole you fall through. */
type Hole = Spot & { from: number; radius: number; turn: number; progress: number };

export function supported() {
  const gl = document.createElement('canvas').getContext('webgl');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return Boolean(gl);
}

/** A dial-shaped hole swallows the page, and you fall through six worlds. Turn it down and the hole closes behind you. */
export function run({ stage, band, dial, onDark, onChange }: Setup): Running {
  const canvas = addCanvas(stage);
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false })!;
  const slowCompile = gl.getExtension('KHR_parallel_shader_compile');
  const off = new AbortController();
  const font = pageFont();

  let scale = 0.7;
  let current = -1, next = -1;
  let hole: Hole | null = null;
  let closing: Hole | null = null;
  const ages = cast.map(() => 0);
  let travelled = Math.random() * 40;
  let beat = 0, warp = 0, waited = 0;
  let aim = [0, 0], look = [0, 0];
  let pressed: number | null = null;
  let finished = () => {};

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  // Worlds are built one at a time, each while you're in the one before, so nothing stalls.
  const compiling = new Map<number, WebGLProgram>();
  const worlds = new Map<number, World>();
  const names = new Map<number, WebGLTexture>();
  function compile(i: number) {
    const known = compiling.get(i);
    if (known) return known;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment(cast[i].project.id)]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    compiling.set(i, program);
    return program;
  }
  function world(i: number): World {
    let found = worlds.get(i);
    if (!found) {
      const program = compile(i);
      const at = Object.fromEntries(uniforms.map((name) => [name, gl.getUniformLocation(program, name)])) as World['at'];
      worlds.set(i, (found = { program, at, corner: gl.getAttribLocation(program, 'a') }));
      names.set(i, paintName(i));
    }
    return found;
  }
  /** Whether a world can be drawn without waiting for it. */
  const ready = (i: number) => worlds.has(i) || !slowCompile || Boolean(gl.getProgramParameter(compile(i), slowCompile.COMPLETION_STATUS_KHR));

  /** The project's name as a picture, so the world can bend it. */
  function paintName(i: number) {
    const art = document.createElement('canvas');
    art.width = art.height = 1024;
    const pen = art.getContext('2d')!;
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, 1024, 1024);
    const words = cast[i].project.title.split(' ');
    pen.font = `900 100px ${font}`;
    const widest = Math.max(...words.map((word) => pen.measureText(word).width)) / 100;
    const size = Math.min(340, 640 / 0.92 / words.length, 900 / widest);
    pen.font = `900 ${size}px ${font}`;
    pen.letterSpacing = `${-size * 0.035}px`;
    pen.textAlign = 'center';
    pen.fillStyle = '#fff';
    words.forEach((word, line) => pen.fillText(word, 512, 512 + size * 0.35 + (line - (words.length - 1) / 2) * size * 0.92));
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  function size() {
    const density = Math.min(devicePixelRatio || 1, 2) * scale;
    canvas.width = innerWidth * density;
    canvas.height = innerHeight * density;
  }

  function draw(i: number, through: Hole | null) {
    const { program, at, corner } = world(i);
    const px = canvas.height / innerHeight;
    gl.useProgram(program);
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, names.get(i)!);
    gl.uniform2f(at.R, canvas.width, canvas.height);
    gl.uniform2f(at.M, look[0], look[1]);
    gl.uniform1f(at.T, travelled);
    gl.uniform1f(at.B, beat);
    gl.uniform1f(at.K, ages[i]);
    gl.uniform1f(at.Z, warp);
    gl.uniform1f(at.FA, 1);
    gl.uniform1i(at.N, 0);
    gl.uniform1f(at.NA, clamp(ages[i] * 1.6 - 0.2) * clamp((6 - ages[i]) * 1.2));
    gl.uniform2f(at.HO, through ? through.x * px : 0, through ? (innerHeight - through.y) * px : 0);
    gl.uniform1f(at.HR, through ? through.radius / innerHeight : 99);
    gl.uniform1f(at.HA, through ? through.turn : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const reach = ({ x, y }: Spot) => Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.12;
  function go(at: Spot = { x: innerWidth * (0.5 + look[0] * 0.4), y: innerHeight * (0.5 - look[1] * 0.5) }, from = 0) {
    const to = (current + 1) % cast.length;
    if (hole || closing || !ready(to)) return;
    next = to;
    ages[next] = 0;
    hole = { ...at, from, radius: from, turn: 0, progress: 0 };
    band.whoosh();
  }
  function arrive() {
    current = next;
    hole = null;
    waited = 0;
    onDark(cast[current].project.id !== 'plains');
    onChange({ world: cast[current].project });
    compile((current + 1) % cast.length);
  }

  function frame(dt: number) {
    beat *= 0.03 ** dt;
    warp += ((pressed && performance.now() - pressed > 220 ? 1 : 0) - warp) * Math.min(1, dt * 3);
    look = look.map((v, i) => v + (aim[i] - v) * Math.min(1, dt * 4));
    travelled += dt * (1 + warp * 3.2 + beat * 0.5);
    if (current >= 0) ages[current] += dt;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (closing) {
      closing.progress += dt / 0.8;
      const open = 1 - ease(closing.progress);
      closing.radius = 20 + (closing.from - 20) * open * open;
      closing.turn -= dt * 3;
      if (closing.progress >= 1) finished();
      else draw(Math.max(0, current), closing);
      return;
    }
    if (current >= 0) draw(current, null);
    if (hole) {
      hole.progress += dt / (current < 0 ? 1.5 : 1.15);
      ages[next] += dt;
      hole.radius = hole.from + reach(hole) * clamp(hole.progress) ** 2.6;
      hole.turn += dt * 2.4;
      draw(next, hole);
      if (hole.progress >= 1) arrive();
    } else if (current < 0) go(dial, 20);
    else if ((waited += dt) > STAY) go();
  }

  size();
  compile(0);
  band.start(104, (n, time) => {
    const step = n % 16;
    const bar = n >> 4;
    const where = Math.max(0, current);
    if (step % 8 === 0 || (step === 6 && bar % 2)) band.play('check', time, 0, 0.95);
    if (step % 8 === 4) band.play('resolver', time, 0, 0.55);
    if (step % 4 === 2) band.hat(time, 0.45);
    if (step % 2 === 0) band.play('plains', time, (bar % 4) * 4, 0.5);
    if ([0, 3, 6, 10, 13].includes(step)) band.bell(time, 24 + bassline[(n >> 1) % 8] + (where % 2 ? 12 : 0), 0.7);
    if (step % 8 === 7) band.play(cast[where].project.id, time, step, 0.6);
    if (n % 64 === 0) band.chord(time, 0, 1.6, 0.5);
  }, (n) => {
    if (n % 8 === 0) beat = 1;
    else if (n % 8 === 4) beat = Math.max(beat, 0.6);
  });
  const halt = loop((dt, _now, strain) => {
    band.tick();
    // Softer when the graphics chip is struggling, sharper when it isn't.
    if (strain > 0.6 && scale > 0.34) scale *= 0.85;
    else if (strain < -0.9 && scale < 0.9) scale = Math.min(0.9, scale * 1.08);
    if (Math.abs(canvas.height - innerHeight * Math.min(devicePixelRatio || 1, 2) * scale) > 2) size();
    frame(dt);
  });

  const listen = { signal: off.signal };
  const steer = (event: PointerEvent) => { aim = [((event.clientX / innerWidth) * 2 - 1) * 0.8, (1 - (event.clientY / innerHeight) * 2) * 0.5]; };
  stage.addEventListener('pointermove', steer, listen);
  stage.addEventListener('pointerdown', (event) => {
    steer(event);
    pressed = performance.now();
    stage.setPointerCapture(event.pointerId);
  }, listen);
  stage.addEventListener('pointerup', (event) => {
    if (pressed && performance.now() - pressed < 260) go({ x: event.clientX, y: event.clientY });
    pressed = null;
  }, listen);
  stage.addEventListener('pointercancel', () => { pressed = null; }, listen);

  function destroy() {
    halt();
    off.abort();
    // Hands the graphics memory straight back, rather than waiting for the browser to notice.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    canvas.remove();
  }

  return {
    destroy,
    next: () => go(),
    stop: () => new Promise((resolve) => {
      band.fadeOut();
      band.sigh();
      onDark(false);
      const from = current < 0 && hole ? hole.radius : reach(dial);
      if (current < 0) current = Math.max(0, next);
      closing = { ...dial, from, radius: from, turn: 0, progress: worlds.has(current) ? 0 : 1 };
      hole = null;
      finished = () => {
        finished = () => {};
        resolve();
      };
    }),
  };
}
