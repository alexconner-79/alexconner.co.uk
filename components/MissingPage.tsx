'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ghost } from './Ghost';
import styles from './MissingPage.module.css';

/** The centre of each eye, and where the logo's pupil sits from it. */
const eyes = [
  { x: 8.779, y: 11.706, restX: 1.044, restY: -0.172 },
  { x: 19.713, y: 11.706, restX: 0.903, restY: -0.169 },
];
/** How far a pupil can move from the centre of its eye. */
const REACH = 1.8;

/** The 404 page. The ghost stands in for the zero, and watches the cursor. */
export function MissingPage() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current!;
    const pupils = el.querySelectorAll<SVGPathElement>('[data-pupil]');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');

    function look(event: PointerEvent) {
      if (calm.matches) return;
      const box = el.getBoundingClientRect();
      const scale = box.width / 25;
      eyes.forEach(({ x, y, restX, restY }, i) => {
        const across = (event.clientX - box.left) / scale - x;
        const down = (event.clientY - box.top) / scale - y;
        const far = Math.hypot(across, down) || 1;
        const reach = Math.min(REACH, far) / far;
        pupils[i].style.transform = `translate(${across * reach - restX}px, ${down * reach - restY}px)`;
      });
    }
    addEventListener('pointermove', look);
    addEventListener('pointerdown', look);
    return () => {
      removeEventListener('pointermove', look);
      removeEventListener('pointerdown', look);
    };
  }, []);

  return (
    <main id="main" className={styles.main} tabIndex={-1}>
      <div className={styles.number} role="img" aria-label="404">
        <span>4</span>
        <svg ref={svg} viewBox="0 0 25 28.3333" fill="currentColor">
          <path d={ghost.body + ghost.eyes.join('')} />
          {ghost.pupils.map((d) => <path key={d} data-pupil d={d} />)}
        </svg>
        <span>4</span>
      </div>
      <div>
        <h1 className="display-2">This page doesn’t exist</h1>
        <p>The address may be wrong, or the page may have moved. There’s only a ghost here.</p>
        <ul className={styles.links}>
          <li><Link href="/">Home</Link></li>
          <li><Link href="/work">Work</Link></li>
          <li><Link href="/lab">Lab</Link></li>
        </ul>
      </div>
    </main>
  );
}
