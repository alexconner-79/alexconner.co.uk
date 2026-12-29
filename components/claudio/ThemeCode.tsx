'use client';

import { Code } from '@/components/Code';
import styles from './Claudio.module.css';
import { useTheme } from './theme';

/** The whole theme for whichever game is picked at the top of the page. */
export function ThemeCode() {
  const theme = useTheme();
  return (
    <div data-media className={styles.source}>
      <Code><code>{theme.source}</code></Code>
    </div>
  );
}
