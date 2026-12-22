import { highlight } from 'sugar-high';
import type { ReactElement } from 'react';
import styles from './Code.module.css';

/** A code sample. It scrolls sideways when it's wider than the page, so it can be reached with the keyboard. */
export function Code({ children }: { children?: ReactElement<{ children?: string }> }) {
  const code = String(children?.props.children ?? '').trimEnd();
  // Named after its first line, so two samples on one page don't sound the same.
  const label = `Code sample: ${code.split('\n')[0].replace(/[^\w ]+/g, ' ').trim()}`;
  return (
    <pre data-media className={styles.code} tabIndex={0} role="region" aria-label={label}>
      <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
    </pre>
  );
}
