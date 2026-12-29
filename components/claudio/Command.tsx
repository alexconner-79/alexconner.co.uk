import code from '@/components/Code.module.css';
import styles from './Claudio.module.css';

/** Something to paste into a terminal. It wraps, so all of it shows, and has no code colours: they mistake web addresses for comments. */
export function Command({ children }: { children: string }) {
  return <pre data-media className={`${code.code} ${styles.command}`}><code>{children}</code></pre>;
}
