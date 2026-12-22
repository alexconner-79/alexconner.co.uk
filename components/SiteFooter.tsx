import { online } from '@/content/online';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  return (
    <footer className={`body-small ${styles.footer}`}>
      <span>Website design and content © {new Date().getFullYear()} Alex Conner</span>
      <ul className={styles.links}>
        {online.map(({ title, href, icon }) => (
          <li key={title}>
            <a href={href}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={icon} /></svg>
              {title}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
