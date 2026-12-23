import { ViewTransition, type ReactNode } from 'react';
import { Picture } from '@/components/Picture';
import { ResolverMark } from '@/components/ResolverMark';
import type { LabProject, ProjectId } from '@/content/lab';

/** The edge of the dial's knob. */
export const gear = 'M95.0 50.0L98.6 56.4L93.5 61.6L95.3 68.8L89.0 72.5L88.9 79.8L81.8 81.8L79.8 88.9L72.5 89.0L68.8 95.3L61.6 93.5L56.4 98.6L50.0 95.0L43.6 98.6L38.4 93.5L31.2 95.3L27.5 89.0L20.2 88.9L18.2 81.8L11.1 79.8L11.0 72.5L4.7 68.8L6.5 61.6L1.4 56.4L5.0 50.0L1.4 43.6L6.5 38.4L4.7 31.2L11.0 27.5L11.1 20.2L18.2 18.2L20.2 11.1L27.5 11.0L31.2 4.7L38.4 6.5L43.6 1.4L50.0 5.0L56.4 1.4L61.6 6.5L68.8 4.7L72.5 11.0L79.8 11.1L81.8 18.2L88.9 20.2L89.0 27.5L95.3 31.2L93.5 38.4L98.6 43.6Z';

/** Super Claudio himself, eight pixels square. */
export const hero = { body: 'M1 0h6v1h1v5H7v2H5V7H3v1H1V6H0V1h1z', eyes: 'M4 2h1v2H4zM6 2h1v2H6z' };

/** A frozen moment from the game: x, y, width, height, colour. */
const scene: [number, number, number, number, string][] = [
  [110, 130, 260, 50, '#3b3570'],
  [170, 80, 140, 50, '#3b3570'],
  [840, 130, 260, 50, '#3b3570'],
  [900, 80, 140, 50, '#3b3570'],
  [0, 740, 1240, 130, '#3b3570'],
  [0, 710, 1240, 30, '#ff7a59'],
  [60, 610, 100, 100, '#6fd6c8'],
  [160, 510, 100, 200, '#6fd6c8'],
  [260, 410, 100, 300, '#6fd6c8'],
  [360, 310, 100, 400, '#6fd6c8'],
  [1040, 610, 100, 100, '#6fd6c8'],
  [640, 370, 100, 100, '#ffd166'],
  [750, 370, 100, 100, '#ff7a59'],
  [860, 370, 100, 100, '#ffd166'],
  [670, 265, 40, 70, '#ffd166'],
  [890, 265, 40, 70, '#ffd166'],
  [674, 518, 144, 24, '#f26a1b'],
  [650, 542, 192, 120, '#f26a1b'],
  [674, 662, 144, 24, '#f26a1b'],
  [674, 686, 48, 24, '#f26a1b'],
  [770, 686, 48, 24, '#f26a1b'],
  [746, 566, 24, 48, '#222222'],
  [794, 566, 24, 48, '#222222'],
];

function Tile({ colour, children }: { colour: string; children: ReactNode }) {
  return <svg viewBox="0 0 1240 870" style={{ width: '100%', background: colour }} aria-hidden="true">{children}</svg>;
}

const drawn: Record<Exclude<ProjectId, 'xtal' | 'resolver'>, ReactNode> = {
  claudio: <Tile colour="#1b1838"><g shapeRendering="crispEdges">{scene.map(([x, y, width, height, fill], i) => <rect key={i} {...{ x, y, width, height, fill }} />)}</g></Tile>,
  ill: <Tile colour="#d63a22"><path d="M400 210H840A60 60 0 0 1 900 270V520A60 60 0 0 1 840 580H620L470 700V580H400A60 60 0 0 1 340 520V270A60 60 0 0 1 400 210Z" fill="#fff" /></Tile>,
  check: <Tile colour="#2347d9"><path d="M380 450L560 620L870 260" fill="none" stroke="#fff" strokeWidth="120" strokeLinecap="round" strokeLinejoin="round" /></Tile>,
  plains: (
    <Tile colour="#f4b23e">
      <g fill="#222">
        <path d="M340 205H900V315H340Z" />
        <path d="M340 380H900V490H340Z" transform="rotate(-13 620 435) translate(70 0)" />
        <path d="M340 555H900V665H340Z" />
      </g>
    </Tile>
  ),
};

/** A project's cover. Xtal and Resolver have their own pages, and their covers grow into the heroes there. */
export function Cover({ project: { id, href }, sizes }: { project: LabProject; sizes: string }) {
  if (id !== 'xtal' && id !== 'resolver') return drawn[id];
  return (
    <ViewTransition name={`cover${href.replace(/\//g, '-')}`} share="morph" default="none">
      <div>{id === 'xtal' ? <Picture name="home/xtal-cover.webp" alt="" sizes={sizes} priority /> : <ResolverMark />}</div>
    </ViewTransition>
  );
}
