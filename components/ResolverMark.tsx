'use client';

import { useEffect, useRef } from 'react';
import styles from './ResolverMark.module.css';

const rings = [
  { r: 90, turn: -85.54, dash: '97.52 2.48' },
  { r: 62, turn: -83.53, dash: '96.41 3.59' },
  { r: 34, turn: -78.2, dash: '93.45 6.55' },
];

/** Resolver's cover: the rings turn into line, then switch to tangerine. Plays once when it comes into view, and again on hover. */
export function ResolverMark() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current!;
    const card = el.closest('a');

    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.play ??= 'once';
      seen.disconnect();
    }, { threshold: 0.5 });
    seen.observe(el);

    function replay(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !el.dataset.play) return;
      if (el.getAnimations({ subtree: true }).some((a) => a.playState === 'running')) return;
      el.dataset.play = 'again';
      for (const animation of el.getAnimations({ subtree: true })) {
        animation.currentTime = 0;
        animation.play();
      }
    }
    card?.addEventListener('pointerenter', replay);
    return () => {
      seen.disconnect();
      card?.removeEventListener('pointerenter', replay);
    };
  }, []);

  return (
    <svg ref={svg} className={styles.mark} viewBox="0 0 1240 870" aria-hidden="true">
      <defs>
        <radialGradient id="resolver-glow" cx="50%" cy="50%" r="70%">
          <stop offset="0" stopColor="#0F3F45" />
          <stop offset="1" stopColor="#07211F" />
        </radialGradient>
      </defs>
      <rect width="1240" height="870" fill="url(#resolver-glow)" />
      <g fill="none" stroke="#F1EEE6" strokeWidth="1.5">
        {Array.from({ length: 31 }, (_, i) => (
          <circle key={i} cx="620" cy="435" r={270 + 18 * i} strokeOpacity={(0.054 - 0.0011 * i).toFixed(3)} />
        ))}
      </g>
      <svg x="390" y="205" width="460" height="460" viewBox="0 0 220 220">
        {rings.map(({ r, turn, dash }) => (
          <g key={r} transform={`rotate(${turn} 110 110)`}>
            <circle className={styles.ring} cx="110" cy="110" r={r} fill="none" strokeWidth="18" pathLength="100" strokeDasharray={dash} />
          </g>
        ))}
        <circle className={styles.pulse} cx="110" cy="110" r="13" fill="none" stroke="#F26A1B" strokeWidth="4" />
        <circle className={styles.dot} cx="110" cy="110" r="11" fill="#F1EEE6" />
      </svg>
    </svg>
  );
}
