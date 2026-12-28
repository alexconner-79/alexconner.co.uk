import { isValidElement, type CSSProperties, type ReactNode } from 'react';
import type { MediaName } from '@/lib/media';
import { BackLink } from './BackLink';
import { HeroTransition } from './HeroTransition';
import styles from './Article.module.css';
import { Picture } from './Picture';
import { SiteFooter } from './SiteFooter';

type ArticleProps = {
  title: string;
  summary?: string;
  /** A second line under the summary. */
  intro?: string;
  /** A button under the title, such as a prototype or demo. Opens in a new tab, so people keep their place in the story. */
  action?: { label: string; href: string };
  hero: { name: MediaName; alt: string } | ReactNode;
  facts?: { label: string; value: string }[];
  /** Lab pages leave more room under the title. */
  lab?: boolean;
  children: ReactNode;
};

const isPicture = (hero: ArticleProps['hero']): hero is { name: MediaName; alt: string } =>
  !isValidElement(hero) && typeof hero === 'object' && hero !== null && 'alt' in hero;

/** Case studies and Lab experiments: title, lead image, facts, then the story. */
export function Article({ title, summary, intro, action, hero, facts, lab, children }: ArticleProps) {
  return (
    <div className={styles.page}>
      <main id="main" className={styles.main} tabIndex={-1}>
        <section className={styles.hero} style={facts ? undefined : { border: 0, padding: 0 }}>
          <BackLink />
          <div className={`${styles.title} ${lab ? styles.wideTitle : ''}`}>
            <h1 className="display-2">{title}</h1>
            {summary && <p className="body-bold">{summary}</p>}
            {intro && <p style={{ margin: 0 }}>{intro}</p>}
            {action && <a className={styles.action} href={action.href} target="_blank" rel="noopener">{action.label}<span className="sr-only"> (opens in a new tab)</span></a>}
          </div>
          <HeroTransition>{isPicture(hero) ? <Picture {...hero} priority radius="var(--r-media)" /> : hero}</HeroTransition>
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
        <BackLink end lab={lab} />
      </main>
      <SiteFooter />
    </div>
  );
}

type SectionProps = { variant?: 'compact' | 'lab' | 'overview' | 'about' | 'story' | 'lab-story'; children: ReactNode };

export function Section({ variant, children }: SectionProps) {
  const extra = variant === 'lab-story' ? `${styles.story} ${styles.labStory}` : variant === 'overview' ? `${styles.lab} ${styles.overview}` : variant ? styles[variant] : '';
  return <section className={`${styles.section} ${extra}`}>{children}</section>;
}

/** Wraps an image or video inside a section. Default width is the text column. A number sets the widest it can be. */
export function Media({ size, width, children }: { size?: 'large' | 'diagram'; width?: number; children: ReactNode }) {
  return <div data-media data-reveal data-size={size} style={width ? { maxWidth: width } : undefined}>{children}</div>;
}

/** Panel around a screen recording. */
export function Frame({ width, tone, children }: { width?: number; tone?: 'forever-giving'; children: ReactNode }) {
  return (
    <div className={styles.frame} data-tone={tone} data-reveal style={width ? ({ '--frame-width': `${width}px` } as CSSProperties) : undefined}>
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

/** Large centred heading for a part of a section. */
export function Subtitle({ as: Tag, left, children }: { as: 'h2' | 'h3' | 'h4'; left?: boolean; children: ReactNode }) {
  return <Tag className="heading-2-black" data-look="subtitle" data-left={left || undefined}>{children}</Tag>;
}

/** Small heading, for when the level isn't h3. Headings never skip a level, whatever they look like. */
export function Heading({ as: Tag, center, children }: { as: 'h2' | 'h3' | 'h4'; center?: boolean; children: ReactNode }) {
  return <Tag className="heading-3" data-look="heading" data-center={center || undefined}>{children}</Tag>;
}

/** Short findings or goals, each in its own rounded box. */
export function Pills({ children }: { children: ReactNode }) {
  return <div className={styles.pills}>{children}</div>;
}

/** Tinted background behind a group of large images. */
export function Panel({ tone, children }: { tone?: 'light' | 'cool' | 'grey'; children: ReactNode }) {
  return <section className={`${styles.section} ${styles.story} ${styles.panel}`} data-tone={tone}>{children}</section>;
}

type Shot = { name: MediaName; alt: string };

/** Text beside a picture, in a tinted panel. */
export function Split({ image, children }: { image: Shot; children: ReactNode }) {
  return (
    <section className={styles.split}>
      <div className={`${styles.section} ${styles.story}`}>{children}</div>
      <Picture {...image} sizes="(min-width: 1024px) 580px, 100vw" radius="var(--r-inset)" />
    </section>
  );
}

/** A wireframe beside the design it became. */
export function Compare({ before, after }: { before: Shot; after: Shot }) {
  return (
    <div data-media className={styles.compare}>
      <figure><Picture {...before} sizes="280px" /><figcaption className="heading-3">Wireframe</figcaption></figure>
      <figure><Picture {...after} sizes="280px" /><figcaption className="heading-3">Revised design</figcaption></figure>
    </div>
  );
}
