'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { CodeLab } from './CodeLab';
import { Dial, type Setting } from './Dial';
import eleven from './Eleven.module.css';
import { SoundLab } from './SoundLab';
import { TypeLab } from './TypeLab';
import styles from './Lab.module.css';
import { useEleven } from './useEleven';

const views = { type: TypeLab, code: CodeLab, sound: SoundLab };
type LabId = keyof typeof views;

const line = 'Tools, skills and experiments I’ve designed and built myself.';

/** The Lab: the same six projects three ways, with a dial to switch between them. It goes up to 11. */
export function Lab({ footer }: { footer: ReactNode }) {
  const [lab, setLab] = useState<LabId>('type');
  const page = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  /** Where each project's name was before the switch. */
  const before = useRef<{ box: DOMRect; size: number }[] | null>(null);
  const knob = useRef<HTMLButtonElement>(null);
  const ask = useRef<HTMLDialogElement>(null);
  const { loud, prepare, turnUp, gone } = useEleven();
  /** Which setting 11 is on its way down to. */
  const [heading, setHeading] = useState<LabId | null>(null);
  const View = views[lab];

  function pick(next: Setting) {
    if (loud || next === lab) return;
    if (next === '11') {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) ask.current!.showModal();
      else goLoud();
      return;
    }
    show(next);
  }

  function goLoud() {
    // The code gets out of the way first.
    if (lab === 'code') setCut(100);
    void turnUp();
  }

  function show(next: LabId) {
    if (next === lab) return;
    before.current = names(room.current!).map((el) => ({ box: el.getBoundingClientRect(), size: fontSize(el) }));
    setLab(next);
  }

  // The names fly to their new places. Everything else fades in behind them.
  useLayoutEffect(() => {
    const from = before.current;
    before.current = null;
    if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    names(room.current!).forEach((el, i) => {
      if (!from[i]) return;
      const to = el.getBoundingClientRect();
      const { box, size } = from[i];
      el.animate(
        [{ transformOrigin: '0 0', transform: `translate(${box.left - to.left}px, ${box.top - to.top}px) scale(${size / fontSize(el)})` }, { transformOrigin: '0 0', transform: 'none' }],
        { duration: 720, delay: i * 35, easing: 'cubic-bezier(.3, 1.25, .45, 1)', fill: 'backwards' },
      );
    });
    fadeRest(room.current!);
  }, [lab]);

  // The code view covers the header too, which is outside this component.
  useEffect(() => {
    if (lab !== 'code') return;
    document.documentElement.dataset.lab = 'code';
    return () => {
      delete document.documentElement.dataset.lab;
      document.documentElement.style.removeProperty('--cut-x');
    };
  }, [lab]);

  /** Moves the line between the page and its code. 100 is all page. Set straight on the page, so dragging stays smooth. */
  const setCut = useCallback((cut: number) => {
    page.current!.style.setProperty('--cut', `${cut}%`);
    document.documentElement.style.setProperty('--cut-x', `${(cut / 100 - 0.5) * page.current!.clientWidth}px`);
  }, []);

  return (
    <div ref={page} className={styles.page} data-lab={lab}>
      {lab === 'code' && (
        <div className={styles.cover} aria-hidden="true">
          <div className={styles.wrap}><pre className={styles.coverText}>{'<'}<b>Lab</b>{' view="code">\n  <'}<b>p</b>{`>${line}</`}<b>p</b>{'>'}</pre></div>
        </div>
      )}
      <main id="main" tabIndex={-1}>
        <div className={`${styles.wrap} ${styles.head}`}>
          <div>
            <h1 className="display-2">Lab</h1>
            <p className={styles.intro}>{line}</p>
          </div>
          <div className={styles.dialBox} data-away={loud ? '' : undefined} onPointerEnter={prepare} onPointerDown={prepare} onFocus={prepare}>
            <Dial at={loud && !heading ? '11' : lab} onPick={pick} knobRef={knob} />
          </div>
        </div>
        <div ref={room}><View setCut={setCut} quiet={Boolean(loud)} /></div>
      </main>
      <div className={`${styles.wrap} ${styles.foot}`}>{footer}</div>
      {lab === 'code' && <div className={styles.line} aria-hidden="true" />}

      <dialog ref={ask} className={eleven.ask} aria-labelledby="ask-title">
        <h2 id="ask-title" className="heading-1">This one moves a lot</h2>
        <p>Your device is set to reduce motion. 11 is loud, fast and never sits still.</p>
        <form method="dialog">
          <button type="submit" className={eleven.main} onClick={goLoud}>Turn it up</button>
          <button type="submit">Leave it</button>
        </form>
      </dialog>
      {loud && (
        <loud.Eleven
          {...loud}
          from={lab}
          onLeave={(to) => {
            setHeading(to as LabId);
            show(to as LabId);
          }}
          onGone={() => {
            gone();
            setHeading(null);
            // The code view puts its line back where it was.
            dispatchEvent(new Event('resize'));
            requestAnimationFrame(() => knob.current?.focus({ preventScroll: true }));
          }}
        />
      )}
    </div>
  );
}

const names = (room: HTMLElement) => [...room.querySelectorAll<HTMLElement>('[data-fly]')];
const fontSize = (el: Element) => parseFloat(getComputedStyle(el).fontSize);

function fadeRest(el: Element) {
  for (const child of el.children) {
    if (child.matches('[data-fly]')) continue;
    if (child.querySelector('[data-fly]')) fadeRest(child);
    else child.animate([{ opacity: 0 }, {}], { duration: 420, delay: 380, easing: 'ease-out', fill: 'backwards' });
  }
}
