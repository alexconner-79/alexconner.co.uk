import Link from 'next/link';
import styles from './ListRow.module.css';

type Props = { title: string; summary: string; href: string; action: string };

/** A row on the same two columns as the cards: name on the left, description and action on the right. */
export function ListRow({ title, summary, href, action }: Props) {
  return (
    <li data-reveal>
      <Link href={href} className={styles.row}>
        <span className="heading-2">{title}</span>{' '}
        <span className={styles.detail}>
          <span>{summary}</span> <span className={styles.action}>{action}</span>
        </span>
      </Link>
    </li>
  );
}
