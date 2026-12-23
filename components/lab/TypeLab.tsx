'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { projects, type LabProject } from '@/content/lab';
import { Cover, hero } from './art';
import { plays, type Ground, type Pose } from './plays';
import styles from './TypeLab.module.css';

/** The projects as a list of big names. Each one acts out what it does, on hover, on focus, or as it passes the middle of a phone. */
export function TypeLab() {
  return (
    <ul className={styles.list}>
      {projects.map((project, i) => <Row key={project.id} project={project} opens={i === 0} />)}
    </ul>
  );
}

/** Anything that starts by itself has to finish within five seconds (WCAG 2.2.2), so the longer ones run a touch faster. */
const AUTO_LIMIT = 4.8;

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Row({ project, opens }: { project: LabProject; opens: boolean }) {
  const { id, title, summary, href, action } = project;
  const play = plays[id];
  const [pose, setPose] = useState<Pose | null>(null);
  const row = useRef<HTMLLIElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);
  const start = useRef<number | null>(null);
  /** Where the mouse is across the name, from 0 to 1. Xtal's weight follows it. */
  const pointer = useRef<number | null>(null);
  const ground = useRef<Ground | null>(null);

  const run = useCallback((byItself = false) => {
    if (start.current !== null) return;
    if (id === 'claudio') ground.current = findGround(name.current!);
    if (calm()) {
      start.current = 0;
      setPose(play.pose(play.still, { pointer: null, ground: ground.current }));
      return;
    }
    const speed = byItself ? Math.max(1, play.length / AUTO_LIMIT) : 1;
    start.current = performance.now();
    const tick = (now: number) => {
      const t = Math.max(0, ((now - start.current!) / 1000) * speed);
      if (t > play.length && pointer.current === null) {
        start.current = null;
        setPose(null);
        return;
      }
      setPose(play.pose(t, { pointer: pointer.current, ground: ground.current }));
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [id, play]);

  /** With motion off, the still pose stays only while it's pointed at. */
  function rest() {
    if (!calm()) return;
    start.current = null;
    setPose(null);
  }

  useEffect(() => {
    // The first one plays by itself, to show what the page does.
    const hello = opens && !calm() ? setTimeout(() => run(true), 900) : undefined;
    const middle = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !calm() && matchMedia('(max-width: 767.98px)').matches) run(true);
    }, { rootMargin: '-42% 0px' });
    middle.observe(row.current!);
    return () => {
      clearTimeout(hello);
      middle.disconnect();
      cancelAnimationFrame(frame.current);
      start.current = null;
    };
  }, [opens, run]);

  function follow(event: PointerEvent<HTMLElement>) {
    if (id !== 'xtal' || event.pointerType !== 'mouse' || calm()) return;
    const box = name.current!.closest('div')!.getBoundingClientRect();
    pointer.current = Math.max(0, Math.min(1, (event.clientX - box.left) / (box.width * 0.5)));
    run();
  }

  const words = pose?.words ?? title.split(' ');
  let count = 0;

  return (
    <li ref={row}>
      <Link
        href={href}
        className={styles.row}
        onPointerEnter={(event) => { if (event.pointerType === 'mouse') run(); }}
        onPointerMove={follow}
        onPointerLeave={() => { pointer.current = null; rest(); }}
        onFocus={() => run()}
        onBlur={rest}
      >
        <div className={styles.thumb}><Cover project={project} sizes="176px" /></div>
        <div className={styles.text}>
          <div className={styles.top}>
            <h2 className={styles.name} data-fly data-id={id} style={pose?.weight ? { fontWeight: pose.weight } : undefined}>
              <span className="sr-only">{title}</span>
              <span ref={name} aria-hidden="true">
                {pose?.guides !== undefined && [0, 1, 2, 3].map((i) => <span key={i} className={styles.guide} style={{ opacity: pose.guides }} />)}
                {words.map((word, w) => (
                  <span key={w} className={styles.word} data-wavy={(w === 0 && pose?.wavy) || undefined} style={w === words.length - 1 ? { transform: pose?.lastWord } : undefined}>
                    {[...word].map((letter) => {
                      const n = count++;
                      return (
                        <span key={n} className={styles.letter} data-letter={letter} data-pinned={(pose?.pin && n === 3) || undefined}>
                          <span style={{ transform: pose?.letter?.(n) }}>{letter}</span>
                          {pose?.pin && n === 3 && <span className={styles.pin} data-bubble style={{ background: pose.pin.colour, transform: `scale(${pose.pin.scale})` }}>{pose.pin.text}</span>}
                        </span>
                      );
                    })}
                    {w === 0 && pose?.caret && <span className={styles.caret} />}
                  </span>
                ))}
                {pose?.box !== undefined && <span className={styles.box} style={{ opacity: pose.box }}><i /><i /><i /><i /></span>}
                {pose?.game && (
                  <span className={styles.game}>
                    {pose.game.coins.map(({ x, y, scale, opacity }, i) => <i key={i} style={{ transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity }} />)}
                    <svg viewBox="0 0 8 8" shapeRendering="crispEdges" style={{ transform: `translate(${pose.game.x}px, ${pose.game.y}px)` }}><path d={hero.body} fill="#f26a1b" /><path d={hero.eyes} fill="#222" /></svg>
                  </span>
                )}
              </span>
            </h2>
            {pose?.note && <span className={styles.note} data-bubble data-code={pose.note.code || undefined} style={{ background: pose.note.colour, transform: `scale(${pose.note.scale})` }} aria-hidden="true">{pose.note.text}</span>}
          </div>{' '}
          <span className={styles.detail}>
            <span>{summary}</span> <span className={styles.action}>{action}</span>
          </span>
        </div>
      </Link>
    </li>
  );
}

/** How far down each letter starts, in ems. Anything not listed is a short letter. */
const heights: Record<string, number> = { S: 0.13, C: 0.13, B: 0.14, l: 0.11, d: 0.11, h: 0.11, t: 0.24, i: 0.14 };

function findGround(name: HTMLElement): Ground {
  const box = name.getBoundingClientRect();
  const em = parseFloat(getComputedStyle(name).fontSize);
  return {
    em,
    hero: matchMedia('(min-width: 768px)').matches ? 26 : 18,
    tops: [...name.querySelectorAll<HTMLElement>('[data-letter]')].map((el) => {
      const letter = el.getBoundingClientRect();
      return { x: letter.left - box.left + letter.width / 2, y: letter.top - box.top + (heights[el.dataset.letter!] ?? 0.355) * em };
    }),
  };
}
