'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './BackLink.module.css';

const parents = [
  { href: '/work', label: 'All work' },
  { href: '/lab', label: 'Lab' },
];

/** Links a case study or experiment to its landing page. Shows nothing on other pages, such as About. */
export function BackLink({ end, lab }: { end?: boolean; lab?: boolean }) {
  const pathname = usePathname();
  const parent = parents.find(({ href }) => pathname.startsWith(`${href}/`));
  if (!parent) return null;
  return (
    <div className={end ? styles.end : styles.top} data-lab={lab || undefined}>
      <Link className={styles.link} href={parent.href}>
        <span aria-hidden="true">←</span>
        <span className={styles.label}>{parent.label}</span>
      </Link>
    </div>
  );
}
