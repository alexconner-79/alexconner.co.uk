'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { Ghost } from '@/components/Ghost';
import { projects } from '@/content/lab';
import { LEVEL, makeLevel } from '@/lib/level';
import { Cover } from './art';
import styles from './CodeLab.module.css';

const cards = projects.slice(0, 3);
const skills = projects.slice(3);
const MAX_RADIUS = 210;
/** Nothing here needs dragging (WCAG 2.5.7). A press that doesn't move steps through these instead. */
const CUT_STOPS = [100, 50, 0];
const RADIUS_STOPS = [0, 20, 60, 120, MAX_RADIUS];
const moved = (event: PointerEvent, from: number) => Math.abs(event.clientX - from) > 4;
const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));

/** The page and its code, one on top of the other, with a line to drag between them. Numbers in the code change the page. */
export function CodeLab({ setCut }: { setCut: (cut: number) => void }) {
  // This only ever appears after a click, so it's safe to ask the browser for the starting radius.
  const [radius, setRadius] = useState(() => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--r-media')));
  const [haunted, setHaunted] = useState(false);
  const [level] = useState(makeLevel);
  /** How much of the page is showing, for screen readers. The line itself moves without a re-render. */
  const [shown, setShown] = useState(100);
  const stage = useRef<HTMLDivElement>(null);
  const cut = useRef(100);
  const sliding = useRef(0);
  const press = useRef<{ x: number; dragging: boolean } | null>(null);

  function move(to: number) {
    cut.current = clamp(to, 100);
    setCut(cut.current);
    setShown(Math.round(cut.current));
  }
  const slide = useRef(move);

  // The line slides in to halfway, to show there's something behind the page.
  useEffect(() => {
    const go = slide.current;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      go(50);
      return;
    }
    go(100);
    const wait = setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.max(0, Math.min(1, (now - start) / 650));
        go(100 - 50 * (1 - (1 - t) ** 4));
        if (t < 1) sliding.current = requestAnimationFrame(tick);
      };
      sliding.current = requestAnimationFrame(tick);
    }, 420);
    const resize = () => go(cut.current);
    addEventListener('resize', resize);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(sliding.current);
      removeEventListener('resize', resize);
    };
  }, []);

  function drag(event: PointerEvent<HTMLElement>) {
    if (!press.current) return;
    press.current.dragging ||= moved(event, press.current.x);
    if (!press.current.dragging) return;
    const box = stage.current!.getBoundingClientRect();
    move(((event.clientX - box.left) / box.width) * 100);
  }

  function nudge(event: KeyboardEvent) {
    const by = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, Home: -100, End: 100 }[event.key];
    if (!by) return;
    event.preventDefault();
    cancelAnimationFrame(sliding.current);
    move(cut.current + by);
  }

  /** Keyboard focus can land on something the other side is covering. This moves the line out of its way. */
  function uncover(event: FocusEvent<HTMLElement>) {
    if (!event.target.matches(':focus-visible') || event.target.role === 'slider') return;
    const box = stage.current!.getBoundingClientRect();
    const target = event.target.getBoundingClientRect();
    const line = box.left + (box.width * cut.current) / 100;
    const inCode = event.target.closest(`.${styles.code}`);
    const to = inCode ? Math.min(line, target.left - 40) : Math.max(line, target.right + 40);
    if (to === line) return;
    cancelAnimationFrame(sliding.current);
    move(((to - box.left) / box.width) * 100);
  }

  const setting = { radius, setRadius, haunted, setHaunted };

  return (
    <div ref={stage} className={styles.stage} style={{ '--radius': `${radius}px` } as CSSProperties} data-haunted={haunted || undefined} onFocus={uncover}>
      <div className={styles.side}>
        <ul className={styles.cards}>
          {cards.map((project) => (
            <li key={project.id}>
              <Link href={project.href} className={styles.card}>
                {project.id !== 'claudio' && <div className={styles.ghost}><Ghost width={66} /></div>}
                <div className={styles.cover}>
                  {project.id === 'claudio' ? (
                    <svg viewBox={`0 0 ${LEVEL.width} ${LEVEL.height}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden="true">
                      {level.map(([x, y, width, height, fill], i) => <rect key={i} {...{ x, y, width, height, fill }} />)}
                    </svg>
                  ) : <Cover project={project} sizes="(min-width: 768px) 580px, 100vw" />}
                </div>
                <div className={styles.about}>
                  <h2 className="heading-2" data-fly>{project.title}</h2> <span>{project.summary}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <h2 className={`heading-1 ${styles.heading}`}>Skills to pay the bills</h2>
        <ul className={styles.skills}>
          {skills.map(({ id, title, summary, href, action }) => (
            <li key={id}>
              <Link href={href} className={styles.skill}>
                <h3 className="heading-2" data-fly>{title}</h3> <span>{summary}</span> <span className={styles.action}>{action}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.code} role="group" aria-label="The code for this page">
        <div className={styles.side}>
          <div className={styles.cards}>
            {cards.map(({ id, title, summary, href }) => (
              <div key={id}>
                <div className={styles.frame}>
                  <svg viewBox="0 0 1240 870" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L1240 870M1240 0L0 870" stroke="#444" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
                  <pre>
                    {'<'}<b>WorkCard</b>{`\n  ${href.startsWith('/') ? 'href' : 'repo'}="${href.startsWith('/') ? href : href.split('/').pop()}"\n  radius={`}
                    <Radius {...setting} />{'}\n  haunted={'}
                    <button type="button" aria-label={`Haunted: ${haunted}`} onClick={() => setHaunted(!haunted)}>{String(haunted)}</button>{'}\n/>'}
                  </pre>
                </div>
                <pre className={styles.about}>{`title="${title}"\nsummary="${summary}"`}</pre>
              </div>
            ))}
          </div>
          <pre className={styles.heading}>{'<'}<b>h2</b>{'>Skills to pay the bills</'}<b>h2</b>{'>'}</pre>
          <div className={styles.skills}>
            {skills.map(({ id, title, href }) => (
              <pre key={id} className={styles.skill}>{'<'}<b>ListRow</b>{`\n  title="${title}"\n  repo="${href.split('/').pop()}"\n/>`}</pre>
            ))}
            <p className={`${styles.skill} ${styles.next}`}>{'// Space for the next one'}</p>
          </div>
        </div>
      </div>

      <div className={styles.rail}>
        <button
          type="button"
          role="slider"
          className={styles.handle}
          aria-label="Page and code"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={shown}
          aria-valuetext={`${100 - shown}% of the page showing code`}
          onPointerDown={(event) => { cancelAnimationFrame(sliding.current); event.currentTarget.setPointerCapture(event.pointerId); press.current = { x: event.clientX, dragging: false }; }}
          onPointerMove={drag}
          onPointerUp={() => {
            if (press.current && !press.current.dragging) move(CUT_STOPS.find((stop) => stop < cut.current - 1) ?? CUT_STOPS[0]);
            press.current = null;
          }}
          onPointerCancel={() => { press.current = null; }}
          onKeyDown={nudge}
        >
          <svg width="28" height="16" viewBox="0 0 28 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M8 1L1 8l7 7M20 1l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  );
}

/** A number in the code. Drag it sideways, press it to step up, or use the arrow keys. */
function Radius({ radius, setRadius }: { radius: number; setRadius: (radius: number) => void }) {
  const from = useRef<{ x: number; radius: number; dragging: boolean } | null>(null);
  return (
    <span
      role="spinbutton"
      tabIndex={0}
      aria-label="Corner radius"
      aria-valuenow={radius}
      aria-valuemin={0}
      aria-valuemax={MAX_RADIUS}
      onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); from.current = { x: event.clientX, radius, dragging: false }; }}
      onPointerMove={(event) => {
        const start = from.current;
        if (!start) return;
        start.dragging ||= moved(event, start.x);
        if (start.dragging) setRadius(Math.round(clamp(start.radius + event.clientX - start.x, MAX_RADIUS)));
      }}
      onPointerUp={() => {
        if (from.current && !from.current.dragging) setRadius(RADIUS_STOPS.find((stop) => stop > radius) ?? RADIUS_STOPS[0]);
        from.current = null;
      }}
      onPointerCancel={() => { from.current = null; }}
      onKeyDown={(event) => {
        const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
        if (!by) return;
        event.preventDefault();
        setRadius(clamp(radius + by, MAX_RADIUS));
      }}
    >
      {radius}
    </span>
  );
}
