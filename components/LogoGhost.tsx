'use client';

import { useEffect, useRef } from 'react';
import { boo } from '@/lib/boo';
import { haunt } from '@/lib/haunt';
import { ghost } from './Ghost';
import styles from './LogoGhost.module.css';

/**
 * The logo. He floats in when the site first loads, then watches the cursor, blinks and wanders.
 * The header stays put between pages, so he only makes one entrance.
 */
export function LogoGhost() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => (svg.current ? haunt(svg.current) : undefined), []);
  useEffect(() => (svg.current ? boo(svg.current) : undefined), []);

  return (
    <svg ref={svg} className={styles.ghost} width="25" viewBox="0 0 25 28.3333" fill="currentColor" aria-hidden="true">
      <g>
        <path d={ghost.body + ghost.eyes.join('')} />
        <path d={ghost.pupils.join('')} />
      </g>
    </svg>
  );
}
