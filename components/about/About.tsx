'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Ghost } from '@/components/Ghost';
import { skills, stops } from '@/content/about';
import { photos, sheet } from './photos';
import { follow } from './words';
import styles from './About.module.css';

const sentences = follow(stops.map(({ sentence }) => sentence));
const end = stops.length - 1;
/** The marks along the slider get taller as the time gets longer. Every fourth one is a stop. */
const marks = Array.from({ length: end * 4 + 1 }, (_, i) => ({ at: i / (end * 4), stop: i % 4 === 0 }));

/** How long have you got? The further the slider goes, the more there is to read. */
export function About({ footer }: { footer: ReactNode }) {
  const [stop, setStop] = useState(0);
  const sentence = useRef<HTMLParagraphElement>(null);
  /** Where each word was before the slider moved. */
  const before = useRef<Map<string, DOMRect> | null>(null);
  const missing = useMissing(sheet);
  const { time, size, photos: shown } = stops[stop];

  function move(next: number) {
    if (next === stop) return;
    before.current = new Map(words(sentence.current!).map((word) => [word.dataset.word!, word.getBoundingClientRect()]));
    setStop(next);
  }

  // Words that were already there move to their new places. New ones fade in behind them.
  useLayoutEffect(() => {
    const from = before.current;
    before.current = null;
    if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const all = words(sentence.current!);
    // Stops anything still moving, so every word is measured where it will end up.
    all.forEach((word) => word.getAnimations().forEach((animation) => animation.cancel()));
    const to = all.map((word) => word.getBoundingClientRect());
    let added = 0;
    all.forEach((word, i) => {
      const was = from.get(word.dataset.word!);
      if (was) {
        word.animate(
          [{ transform: `translate(${was.left - to[i].left}px, ${was.top - to[i].top}px) scale(${was.height / to[i].height})` }, { transform: 'none' }],
          { duration: 420, easing: 'cubic-bezier(.3, 1.1, .45, 1)' },
        );
      } else {
        word.animate(
          [{ opacity: 0, transform: 'translateY(.35em)' }, { opacity: 1, transform: 'none' }],
          { duration: 340, delay: 170 + 14 * added++, easing: 'ease-out', fill: 'backwards' },
        );
      }
    });
  }, [stop]);

  return (
    <div className={styles.page}>
      <main id="main" tabIndex={-1}>
        <h1 className="display-2">About</h1>
        <p id="how-long" className={styles.line}>How long have you got?</p>

        <div className={styles.slider} style={{ '--at': stop / end } as CSSProperties}>
          <div className={styles.marks} aria-hidden="true">
            {marks.map(({ at, stop }) => <i key={at} data-stop={stop || undefined} style={{ '--at': at } as CSSProperties} />)}
          </div>
          <input type="range" min={0} max={end} value={stop} aria-labelledby="how-long" aria-valuetext={time} onChange={(event) => move(Number(event.target.value))} />
          <div className={styles.handle} aria-hidden="true">{time}</div>
        </div>

        <p ref={sentence} className={styles.sentence} data-last={stop === end || undefined} style={{ '--phone': size.phone, '--wide': size.wide } as CSSProperties}>
          {sentences[stop].map(({ id, text }) => <span key={id} data-word={id}>{`${text} `}</span>)}
        </p>

        <div className={styles.skills} hidden={stop < end}>
          {skills.map(({ title, points }) => (
            <section key={title}>
              <h2>{title}</h2>
              <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
            </section>
          ))}
        </div>

        <div className={styles.photos} role="img" aria-label="Some of my photos: buildings, signs, toys, cars, streets and big skies">
          {photos.slice(0, shown).map((photo, i) => (
            <span key={i} data-new={i >= stops[0].photos || undefined} style={missing ? undefined : { ...photo, '--i': i % 10 } as CSSProperties}>
              {missing && <Ghost width={20} />}
            </span>
          ))}
        </div>
      </main>
      {footer}
    </div>
  );
}

const words = (sentence: HTMLElement) => [...sentence.querySelectorAll<HTMLElement>('[data-word]')];

/** Whether an image can't be found. Backgrounds don't say, so this asks for it as a picture. */
function useMissing(src: string) {
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    const image = new Image();
    image.onerror = () => setMissing(true);
    image.src = src;
    return () => { image.onerror = null; };
  }, [src]);
  return missing;
}
