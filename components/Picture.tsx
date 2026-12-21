'use client';

import Image from 'next/image';
import { useState } from 'react';
import { media, type MediaName } from '@/lib/media';
import { Ghost } from './Ghost';
import styles from './Picture.module.css';

type Props = { name: MediaName; alt: string; sizes?: string; priority?: boolean; className?: string; radius?: string };

/** An image from storage, never cropped. Shows the ghost if the file isn't there. */
export function Picture({ name, alt, sizes = '(min-width: 1360px) 1280px, 100vw', priority, className = '', radius }: Props) {
  const [missing, setMissing] = useState(false);
  const { src, width, height } = media(name);
  const style = { aspectRatio: `${width} / ${height}`, borderRadius: radius };

  if (missing) {
    return (
      <div className={`${styles.missing} ${className}`} style={style} role="img" aria-label={alt}>
        <Ghost width={40} />
      </div>
    );
  }
  return (
    <Image
      className={`${styles.picture} ${className}`}
      style={style}
      src={src}
      width={width}
      height={height}
      sizes={sizes}
      quality={90}
      preload={priority}
      alt={alt}
      onError={() => setMissing(true)}
    />
  );
}
