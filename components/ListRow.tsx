import Link from 'next/link';
import styles from './ListRow.module.css';

type Props = { title: string; summary: string; href: string; action: string; thumb?: boolean };

export function ListRow({ title, summary, href, action, thumb }: Props) {
  return (
    <li>
      <Link href={href} className={styles.row} data-large={!thumb || undefined}>
        <span className={styles.main}>
          {thumb && <span className={styles.thumb} />}
          <span className={styles.label}>
            <span className={`heading-2 ${styles.title}`}>{title}</span> <span className={styles.note}>{summary}</span>
          </span>
        </span>
        <span className={styles.action}>{action}</span>
      </Link>
    </li>
  );
}
