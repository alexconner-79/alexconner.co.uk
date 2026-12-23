'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { LabProject } from '@/content/lab';
import type { Band } from '@/lib/eleven/band';
import { cast, type Running, type Setup } from '@/lib/eleven/kit';
import type { modes } from '@/lib/eleven/modes';
import { Dial, settings, type Setting } from './Dial';
import styles from './Eleven.module.css';

export type ElevenProps = {
  mode: (typeof modes)[number]['id'];
  run: (setup: Setup) => Running;
  band: Band;
  /** Which lab to go back to. */
  from: Setting;
  /** The page's own dial, in the window. */
  dial: { left: number; top: number };
  /** Called as it starts to turn down, so the page can get ready behind it. */
  onLeave: (to: Setting) => void;
  onGone: () => void;
};

/** What happens at 11. It covers the page, and the page waits underneath. */
export function Eleven({ mode, run, band, from, dial, onLeave, onGone }: ElevenProps) {
  const stage = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const less = useRef<HTMLButtonElement>(null);
  const running = useRef<Running | null>(null);
  const [at, setAt] = useState<Setting>('11');
  const [dark, setDark] = useState(false);
  const [muted, setMuted] = useState(band.muted);
  const [world, setWorld] = useState<LabProject | null>(null);
  const [pedals, setPedals] = useState<boolean[] | null>(null);
  const leaving = at !== '11';

  // The page underneath can't be reached or scrolled while this is up.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const others = [...document.body.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== cover.current && !el.inert);
    const bar = innerWidth - root.clientWidth;
    others.forEach((el) => { el.inert = true; });
    Object.assign(root.style, { overflow: 'hidden', paddingRight: bar ? `${bar}px` : '' });
    return () => {
      others.forEach((el) => { el.inert = false; });
      Object.assign(root.style, { overflow: '', paddingRight: '' });
    };
  }, []);

  // Safari on iPhone shows the page behind its toolbar, where this can't reach.
  // So the page is cut off at the edge of the stage, and the gap takes the stage's colour.
  const surround = leaving ? null
    : mode === 'falls-apart' ? (dark ? '#222' : '#fff')
    : mode === 'gig' ? (dark ? '#08080a' : null)
    : world && `color-mix(in srgb, ${cast.find(({ project }) => project.id === world.id)!.colour}, #000 35%)`;
  useLayoutEffect(() => {
    if (!surround) return;
    const others = [...document.body.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== cover.current);
    const cut = () => {
      const edge = cover.current!.getBoundingClientRect();
      for (const el of others) {
        const box = el.getBoundingClientRect();
        el.style.clipPath = `inset(${Math.max(0, edge.top - box.top)}px 0 ${Math.max(0, box.bottom - edge.bottom)}px)`;
      }
    };
    cut();
    document.body.style.background = surround;
    addEventListener('resize', cut);
    return () => {
      removeEventListener('resize', cut);
      others.forEach((el) => { el.style.clipPath = ''; });
      document.body.style.background = '';
    };
  }, [surround]);

  useEffect(() => {
    band.ready();
    less.current?.focus({ preventScroll: true });
    const begin = setTimeout(() => {
      running.current = run({
        stage: stage.current!,
        band,
        dial: { x: dial.left + 144, y: dial.top + 114 },
        onDark: setDark,
        onChange: ({ world, pedals }) => {
          if (world) setWorld(world);
          if (pedals) setPedals(pedals);
        },
      });
    });
    return () => {
      clearTimeout(begin);
      running.current?.destroy();
      running.current = null;
      band.halt();
    };
    // It's set up once, from wherever the page was when the dial was turned.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function turnDown(to: Setting) {
    if (leaving || to === '11' || !running.current) return;
    setAt(to);
    onLeave(to);
    await running.current.stop(settings.find(({ id }) => id === to)!.turn);
    onGone();
  }

  // Escape gets out, and 1 to 6 work the pedals.
  const keys = useRef((_event: KeyboardEvent) => {});
  useEffect(() => {
    keys.current = (event) => {
      if (event.key === 'Escape') void turnDown(from);
      else if (!event.repeat && /^[1-6]$/.test(event.key)) running.current?.stomp?.(Number(event.key) - 1);
    };
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => keys.current(event);
    // Turning the dial with a finger doesn't count as a tap, so on a phone the sound may have to wait for the next one.
    const wake = () => { if (!band.awake) band.wake(120); };
    addEventListener('keydown', listen);
    addEventListener('pointerup', wake);
    return () => {
      removeEventListener('keydown', listen);
      removeEventListener('pointerup', wake);
    };
  }, [band]);

  return createPortal(
    <div
      ref={cover}
      className={styles.eleven}
      role="dialog"
      aria-modal="true"
      aria-label="11"
      data-eleven
      data-mode={mode}
      data-dark={dark || undefined}
      data-leaving={leaving || undefined}
      style={{ '--dial-x': `${dial.left}px`, '--dial-y': `${dial.top}px`, background: surround || undefined } as CSSProperties}
    >
      <div ref={stage} className={styles.stage} />
      {mode !== 'falls-apart' && <div className={styles.dial}><Dial at={at} onPick={turnDown} /></div>}

      {mode === 'gig' && pedals && (
        <div className={styles.pedals} role="group" aria-label="Pedals">
          {cast.map(({ project, colour }, i) => (
            <button key={project.id} type="button" className={styles.pedal} aria-pressed={pedals[i]} data-id={project.id} onClick={() => running.current?.stomp?.(i)} style={{ '--colour': colour, '--i': i } as CSSProperties}>
              <span>{project.title}</span>
              <kbd aria-hidden="true">{i + 1}</kbd>
            </button>
          ))}
        </div>
      )}

      <div className={styles.controls}>
        <button ref={less} type="button" className={styles.main} onClick={() => turnDown(from)}>Turn it down</button>
        <button type="button" onClick={() => { band.mute(!muted); setMuted(!muted); }}>{muted ? 'Sound on' : 'Sound off'}</button>
        {world && (
          <>
            <button type="button" onClick={() => running.current?.next?.()}>Next world</button>
            <Link href={world.href}>View {world.title}</Link>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
