'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { media, type MediaName } from '@/lib/media';
import styles from './Video.module.css';

type Props = {
  name: MediaName;
  poster: MediaName;
  label: string;
  /** What happens in the recording, for people who can't see it. */
  description: string;
  radius?: string;
  /** Long recordings: the visitor starts them, with the browser's own controls. */
  controls?: boolean;
};

/** Short recordings play silently while on screen, with a pause button. Never on their own with reduced motion on. */
export function Video({ name, poster, label, description, radius = 'var(--r-video)', controls }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const choice = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const id = useId();
  const { src, width, height } = media(name);

  useEffect(() => {
    const el = video.current;
    if (!el || controls) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const update = () => {
      if (visible && (choice.current ?? !still.matches)) el.play().catch(() => {});
      else el.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(el);
    still.addEventListener('change', update);
    return () => {
      observer.disconnect();
      still.removeEventListener('change', update);
    };
  }, [controls]);

  function toggle() {
    const el = video.current;
    if (!el) return;
    choice.current = el.paused;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }

  return (
    <div className={styles.video} style={{ borderRadius: radius }}>
      <video
        ref={video}
        src={src}
        poster={media(poster).src}
        style={{ aspectRatio: `${width} / ${height}` }}
        aria-label={label}
        aria-describedby={id}
        preload="none"
        controls={controls}
        muted={!controls}
        loop
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {!controls && (
        <button className={styles.button} type="button" aria-label={`${playing ? 'Pause' : 'Play'} video: ${label}`} onClick={toggle}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={playing ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M4 1.5v13l10-6.5z'} />
          </svg>
        </button>
      )}
      <p id={id} className="sr-only">{description}</p>
    </div>
  );
}
