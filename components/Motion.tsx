'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Marks the first page someone lands on, so the homepage headline only rises on arrival. Runs before the page paints. */
export const landingScript = `document.documentElement.classList.add('landing')`;

/** Clears the arrival mark once someone moves to another page. */
export function Motion() {
  const pathname = usePathname();
  const first = useRef(pathname);

  useEffect(() => {
    if (pathname !== first.current) document.documentElement.classList.remove('landing');
  }, [pathname]);

  return null;
}
