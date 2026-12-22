'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { Rive } from '@rive-app/canvas';
import { mediaUrl } from '@/lib/media';
import styles from './Video.module.css';

type Props = {
  /** A Rive file in media storage. */
  name: string;
  label: string;
  /** What happens in the animation, for people who can't see it. */
  description: string;
  width: number;
  height: number;
};

/** A Rive animation. Plays while on screen, with a pause button. Holds its first frame with reduced motion on. */
export function Animation({ name, label, description, width, height }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rive = useRef<Rive>(null);
  const choice = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const id = useId();

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let loading = false;
    let gone = false;

    const update = () => {
      if (!rive.current) return;
      const play = visible && (choice.current ?? !still.matches);
      if (play) rive.current.play();
      else rive.current.pause();
      setPlaying(play);
    };

    const load = async () => {
      loading = true;
      const { Alignment, Fit, Layout, Rive, RuntimeLoader } = await import('@rive-app/canvas');
      if (gone) return;
      RuntimeLoader.setWasmUrl('/rive/rive.wasm');
      // The state machine is chosen once the file has loaded, below.
      Rive.suppressDeprecationWarnings = ['default-state-machine'];
      const instance = new Rive({
        canvas: el,
        src: mediaUrl(name),
        layout: new Layout({ fit: Fit.Cover, alignment: Alignment.Center }),
        autoplay: false,
        onLoad: () => {
          if (gone) return instance.cleanup();
          // Play it by name first. Rive has nothing to resume until something has started.
          instance.play(instance.stateMachineNames[0] ?? instance.animationNames[0]);
          instance.resizeDrawingSurfaceToCanvas();
          rive.current = instance;
          update();
        },
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !loading) load();
        update();
      },
      { rootMargin: '200px 0px' },
    );
    const resize = () => rive.current?.resizeDrawingSurfaceToCanvas();
    observer.observe(el);
    addEventListener('resize', resize);
    still.addEventListener('change', update);
    return () => {
      gone = true;
      observer.disconnect();
      removeEventListener('resize', resize);
      still.removeEventListener('change', update);
      rive.current?.cleanup();
      rive.current = null;
    };
  }, [name]);

  function toggle() {
    if (!rive.current) return;
    choice.current = !playing;
    if (playing) rive.current.pause();
    else rive.current.play();
    setPlaying(!playing);
  }

  return (
    <div className={styles.video} style={{ borderRadius: 'var(--r-media)' }}>
      <canvas ref={canvas} role="img" aria-label={label} aria-describedby={id} style={{ aspectRatio: `${width} / ${height}` }} />
      <button className={styles.button} type="button" aria-label={`${playing ? 'Pause' : 'Play'} animation: ${label}`} onClick={toggle}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={playing ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M4 1.5v13l10-6.5z'} />
        </svg>
      </button>
      <p id={id} className="sr-only">{description}</p>
    </div>
  );
}
