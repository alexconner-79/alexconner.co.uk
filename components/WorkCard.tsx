import Link from 'next/link';
import { ViewTransition, type ComponentType } from 'react';
import type { Project } from '@/content/work';
import { Picture } from './Picture';
import styles from './WorkCard.module.css';

type Props = Omit<Project, 'image' | 'alt'> & {
  image?: Project['image'];
  alt?: string;
  /** A drawn cover, in place of a picture. */
  art?: ComponentType;
  /** Shown in place of a picture. */
  names?: string[];
  heading?: 'h2' | 'h3';
  priority?: boolean;
  compact?: boolean;
  sizes?: string;
};

export function WorkCard({ title, summary, href, image, alt = '', art: Art, names, full, heading: Heading = 'h3', priority, compact, sizes = '(min-width: 768px) 580px, 100vw' }: Props) {
  return (
    <Link href={href} className={styles.card} data-compact={compact || undefined} data-reveal>
      {/* Named after the case study, so the cover grows into its hero when opened. */}
      <ViewTransition name={`cover${href.replace(/\//g, '-')}`} share="morph" default="none">
        <div className={styles.cover} data-full={full || undefined} data-names={names ? '' : undefined}>
          {image && <Picture name={image} alt={alt} className={full ? styles.full : styles.screen} priority={priority} sizes={sizes} />}
          {Art && <Art />}
          {names?.map((name) => <span key={name}>{name}</span>)}
        </div>
      </ViewTransition>
      <div className={styles.text}>
        <Heading className="heading-2">{title}</Heading>
        <p>{summary}</p>
      </div>
    </Link>
  );
}
