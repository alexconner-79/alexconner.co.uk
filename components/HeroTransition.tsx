'use client';

import { usePathname } from 'next/navigation';
import { ViewTransition, type ReactNode } from 'react';

/** The case study's hero, named after its page, so the card that links here can grow into it. */
export function HeroTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition name={`cover${pathname.replace(/\//g, '-')}`} share="morph" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
