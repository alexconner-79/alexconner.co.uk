'use client';

import { useEffect, useRef } from 'react';
import styles from './SiteHeader.module.css';

/**
 * Safari on iPhone shows the page behind its own bar, above our header, and won't draw anything fixed or sticky up there.
 * Ordinary page content does show, so this strip sits just above the header and moves with the scroll to stay there.
 */
export function BarCover() {
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!CSS.supports('-webkit-touch-callout', 'none')) return;
    const move = () => { strip.current!.style.transform = `translateY(${Math.max(0, scrollY)}px)`; };
    move();
    addEventListener('scroll', move, { passive: true });
    addEventListener('resize', move);
    return () => {
      removeEventListener('scroll', move);
      removeEventListener('resize', move);
    };
  }, []);

  return <div ref={strip} className={styles.barCover} aria-hidden="true" />;
}
