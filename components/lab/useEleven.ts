'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Band } from '@/lib/eleven/band';
import { modes, played, upNext } from '@/lib/eleven/modes';
import type { ElevenProps } from './Eleven';

/** Nothing for 11 is in the page's own download. This fetches the next one when someone reaches for the dial. */
async function fetchNext() {
  const [{ Eleven }, { Band }] = await Promise.all([import('./Eleven'), import('@/lib/eleven/band')]);
  for (let i = upNext(), tries = 0; tries < modes.length; i = (i + 1) % modes.length, tries++) {
    const run = await modes[i].load();
    if (run) return { Eleven, Band, run, index: i, mode: modes[i].id };
  }
  throw new Error('No mode for 11 works here');
}

type Loud = Pick<ElevenProps, 'mode' | 'run' | 'band' | 'dial'> & { Eleven: Awaited<ReturnType<typeof fetchNext>>['Eleven'] };

export function useEleven() {
  const [loud, setLoud] = useState<Loud | null>(null);
  const coming = useRef<ReturnType<typeof fetchNext> | null>(null);
  const band = useRef<Band | null>(null);
  const here = useRef(true);

  const prepare = useCallback(() => {
    if (coming.current) return;
    coming.current = fetchNext();
    // If it doesn't arrive, try again next time.
    coming.current.catch(() => { coming.current = null; });
  }, []);

  const turnUp = useCallback(async () => {
    prepare();
    const { Eleven, Band, run, index, mode } = await coming.current!;
    if (!here.current) return;
    coming.current = null;
    band.current ??= new Band();
    band.current.wake(120);
    played(index);
    const { left, top } = document.querySelector('main [data-dial]')!.getBoundingClientRect();
    setLoud({ Eleven, run, mode, band: band.current, dial: { left, top } });
  }, [prepare]);

  const gone = useCallback(() => setLoud(null), []);

  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      band.current?.close();
      band.current = null;
    };
  }, []);

  return { loud, prepare, turnUp, gone };
}
