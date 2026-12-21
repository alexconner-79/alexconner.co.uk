import Link from 'next/link';
import type { MediaName } from '@/lib/media';
import { Picture } from './Picture';
import styles from './WorkCard.module.css';

export function WorkCard({ title, summary, href, image, alt }: { title: string; summary: string; href: string; image: MediaName; alt: string }) {
  return (
    <Link href={href} className={styles.card}>
      <div className={styles.cover}>
        <Picture name={image} alt={alt} className={styles.screen} sizes="(min-width: 768px) 440px, 84vw" />
      </div>
      <div className={styles.text}>
        <h3 className="heading-2">{title}</h3>
        <p>{summary}</p>
      </div>
    </Link>
  );
}
