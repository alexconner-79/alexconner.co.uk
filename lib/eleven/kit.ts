import { ghost } from '@/components/Ghost';
import { projects, type LabProject, type ProjectId } from '@/content/lab';
import type { Band } from './band';

export type Spot = { x: number; y: number };

/** What each mode is given to work with. */
export type Setup = {
  stage: HTMLElement;
  band: Band;
  /** The middle of the page's dial. */
  dial: Spot;
  /** Called when the background goes from light to dark or back, so the controls stay readable. */
  onDark: (dark: boolean) => void;
  /** Tells the page what to show beside the stage: the world you're in, or the pedals that are on. */
  onChange: (state: { world?: LabProject; pedals?: boolean[] }) => void;
};

export type Running = {
  /** Winds down and resolves once the page is showing again. `turn` is where the dial is going, in degrees. */
  stop: (turn: number) => Promise<void>;
  /** Lets go of everything straight away. */
  destroy: () => void;
  next?: () => void;
  stomp?: (pedal: number) => void;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (v: number) => { const u = clamp(v); return u * u * (3 - 2 * u); };
export const DIAL_RADIUS = 59;
export const TURN = Math.PI / 180;

type Part = { d: string; fill?: string; stroke?: string; width?: number };
type Look = { colour: string; bright: string; art: Part[] };

const looks: Record<ProjectId, Look> = {
  xtal: { colour: '#e08a00', bright: '#ffbe5c', art: [{ d: 'M20 2L36 14L30 36H10L4 14Z', fill: '#e08a00' }, { d: 'M20 2L36 14L20 21L4 14Z', fill: '#ffbe5c' }, { d: 'M20 21L36 14L30 36H20Z', fill: '#a85a00' }] },
  resolver: { colour: '#0f6b52', bright: '#2fc79a', art: [{ d: 'M20 3A17 17 0 1 1 20 37H5A2 2 0 0 1 3 35V20A17 17 0 0 1 20 3Z', fill: '#0f6b52' }, { d: 'M20 12a8 8 0 1 1 0 16a8 8 0 1 1 0-16Z', stroke: '#fff', width: 4 }] },
  ill: { colour: '#d63a22', bright: '#ff6a50', art: [{ d: 'M6 5H34A4 4 0 0 1 38 9V25A4 4 0 0 1 34 29H20L10 38V29H6A4 4 0 0 1 2 25V9A4 4 0 0 1 6 5Z', fill: '#d63a22' }, { d: 'M11 17h.01M20 17h.01M29 17h.01', stroke: '#fff', width: 5 }] },
  check: { colour: '#2347d9', bright: '#6f8cff', art: [{ d: 'M5 21L16 32L35 9', stroke: '#2347d9', width: 10 }] },
  plains: { colour: '#222222', bright: '#ffffff', art: [{ d: 'M0 14H40V26H0Z', fill: '#222' }] },
  claudio: { colour: '#6b3fd4', bright: '#a585ff', art: [{ d: 'M5 0h30v5h5v25h-5v10H25v-5H15v5H5V30H0V5h5z', fill: '#6b3fd4' }, { d: 'M20 10h5v10h-5zM30 10h5v10h-5z', fill: '#fff' }] },
};

/** The six projects, in running order for 11. */
export const cast = (Object.keys(looks) as ProjectId[]).map((id) => ({ ...looks[id], project: projects.find((p) => p.id === id)! }));

const paths = new Map<string, Path2D>();
function path(d: string) {
  let found = paths.get(d);
  if (!found) paths.set(d, (found = new Path2D(d)));
  return found;
}

type Pen = CanvasRenderingContext2D;

/** Draws a project's shape around 0,0. `ink` replaces black on dark backgrounds. */
export function drawShape(pen: Pen, index: number, size: number, ink = '#222') {
  pen.save();
  pen.scale(size / 40, size / 40);
  pen.translate(-20, -20);
  pen.lineCap = pen.lineJoin = 'round';
  for (const { d, fill, stroke, width } of cast[index].art) {
    if (fill) {
      pen.fillStyle = fill === '#222' ? ink : fill;
      pen.fill(path(d));
    }
    if (stroke) {
      pen.strokeStyle = stroke;
      pen.lineWidth = width!;
      pen.stroke(path(d));
    }
  }
  pen.restore();
}

export const ghostBody = () => path(ghost.body);
/** The middle of each eye, on the logo's own 25 wide grid. */
export const EYES = [8.779, 19.713];
export const EYE_Y = 11.706;

/** Draws the logo ghost around 0,0, looking towards x,y (each -1 to 1). */
export function drawGhost(pen: Pen, width: number, x: number, y: number, ink: string, eye = '#fff') {
  pen.save();
  pen.scale(width / 25, width / 25);
  pen.translate(-12.5, -14.2);
  pen.fillStyle = ink;
  pen.fill(ghostBody());
  for (const at of EYES) {
    pen.fillStyle = eye;
    pen.beginPath();
    pen.arc(at, EYE_Y, 3.5, 0, 7);
    pen.fill();
    pen.fillStyle = '#0a0a0c';
    pen.beginPath();
    pen.arc(at + x * 1.7, EYE_Y + y * 1.7, 1.45, 0, 7);
    pen.fill();
  }
  pen.restore();
}

/** DM Sans has a generated name, so canvases have to ask the page for it. */
export const pageFont = () => getComputedStyle(document.body).fontFamily;

export function addCanvas(stage: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  stage.append(canvas);
  return canvas;
}

/**
 * Runs `draw` every frame with the seconds since the last one. `strain` climbs towards 1 when frames
 * come in late and falls towards -1 when there's room to spare, so each mode can ease off.
 */
export function loop(draw: (dt: number, now: number, strain: number) => void) {
  let last = performance.now();
  let strain = 0;
  let frame = requestAnimationFrame(function tick(now) {
    frame = requestAnimationFrame(tick);
    const gap = Math.max(0, now - last);
    last = now;
    if (gap < 250) strain += ((gap > 24 ? 1 : gap < 14 ? -1 : 0) - strain) * 0.04;
    draw(Math.min(0.05, gap / 1000), now, strain);
  });
  return () => cancelAnimationFrame(frame);
}
