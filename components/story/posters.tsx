import { Poster } from './Story';

/** Forever Giving: the tilted frames from its homepage art. */
export function BestJargon() {
  return (
    <Poster inline background="#d14891" color="#fff" text="The best jargon is the kind a user never meets." art={
      <svg viewBox="0 0 1200 680" fill="none" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
        <g strokeWidth="14">
          <rect x="860" y="-70" width="330" height="330" stroke="#211a5c" transform="rotate(-8 1025 95)" />
          <rect x="905" y="-25" width="240" height="240" stroke="#f3b3d2" transform="rotate(-1 1025 95)" />
          <rect x="950" y="20" width="150" height="150" fill="#211a5c" stroke="#211a5c" transform="rotate(8 1025 95)" />
        </g>
      </svg>
    } />
  );
}
