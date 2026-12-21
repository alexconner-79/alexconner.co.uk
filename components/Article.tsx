import type { CSSProperties, ReactNode } from 'react';
import type { MediaName } from '@/lib/media';
import styles from './Article.module.css';
import { Picture } from './Picture';
import { SiteFooter } from './SiteFooter';

type ArticleProps = {
  title: string;
  summary?: string;
  hero: { name: MediaName; alt: string };
  facts?: { label: string; value: string }[];
  /** Lab pages leave more room under the title. */
  lab?: boolean;
  children: ReactNode;
};

/** Case studies and Lab experiments: title, lead image, facts, then the story. */
export function Article({ title, summary, hero, facts, lab, children }: ArticleProps) {
  return (
    <div className={styles.page}>
      <main id="main" className={styles.main} tabIndex={-1}>
        <section className={styles.hero} style={facts ? undefined : { border: 0, padding: 0 }}>
          <div className={`${styles.title} ${lab ? styles.wideTitle : ''}`}>
            <h1 className="display-2">{title}</h1>
            {summary && <p className="body-bold">{summary}</p>}
          </div>
          <Picture {...hero} priority radius="var(--r-media)" />
          {facts && (
            <dl className={styles.facts} style={{ '--columns': facts.length } as CSSProperties}>
              {facts.map(({ label, value }) => (
                <div key={label}>
                  <dt className="body-bold">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

type SectionProps = { variant?: 'compact' | 'lab' | 'overview' | 'about'; children: ReactNode };

export function Section({ variant, children }: SectionProps) {
  const extra = variant === 'overview' ? `${styles.lab} ${styles.overview}` : variant ? styles[variant] : '';
  return <section className={`${styles.section} ${extra}`}>{children}</section>;
}

/** Wraps an image or video inside a section. Default width is the text column. */
export function Media({ size, children }: { size?: 'large' | 'diagram' | 'wide'; children: ReactNode }) {
  return <div data-media data-size={size} data-wide={size === 'wide' || undefined}>{children}</div>;
}

/** Grey panel around a screen recording. */
export function Frame({ width, children }: { width?: number; children: ReactNode }) {
  return (
    <div className={styles.frame} style={width ? ({ '--frame-width': `${width}px` } as CSSProperties) : undefined}>
      {children}
    </div>
  );
}

export function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className={styles.stats}>
      {items.map(({ value, label }) => (
        <div key={label}>
          <dt className="body-small">{label}</dt>
          <dd className="heading-3">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Shows the drawn diagram from tablet up, and a stacked version made of live text on phones. */
export function Diagram({ name, alt, children }: { name: MediaName; alt: string; children: ReactNode }) {
  return (
    <div data-wide>
      <div className={styles.wideOnly}><Picture name={name} alt={alt} radius="var(--r-media)" /></div>
      <div className={styles.stackedOnly}>{children}</div>
    </div>
  );
}

export function Quote({ children }: { children: ReactNode }) {
  return <p className={`heading-3 ${styles.quote}`}>{children}</p>;
}

/** Splits a short list into two columns from tablet up. */
export function Columns({ children }: { children: ReactNode }) {
  return <div className={styles.columns}>{children}</div>;
}
