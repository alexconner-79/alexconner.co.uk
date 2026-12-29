'use client';

import type { CSSProperties } from 'react';
import styles from './Claudio.module.css';
import { pickTheme, themes, useTheme } from './theme';

/** The game itself, with a few themes to try. */
export function ClaudioDemo() {
  const theme = useTheme();
  return (
    <div>
      {/* A new frame for each theme, so the back button still leaves the page. */}
      <iframe key={theme.id} className={styles.game} src={`/claudio/game.html?theme=${theme.id}`} title={`Super Claudio Brothers: ${theme.name}`} style={{ background: theme.colours.sky }} />
      <div className={styles.themes} role="group" aria-label="Pick a theme">
        {themes.map((item) => (
          <button key={item.id} type="button" aria-pressed={item.id === theme.id} onClick={() => pickTheme(item)}>
            <Swatch {...item.colours} />
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}

const Swatch = ({ sky, block, coin, ground }: (typeof themes)[number]['colours']) => (
  <svg className={styles.swatch} viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true" style={{ background: sky } as CSSProperties}>
    <path d="M1 5h2V3h2v3H1z" fill={block} /><path d="M6 2h1v2H6z" fill={coin} /><path d="M0 6h8v2H0z" fill={ground} />
  </svg>
);
