import { isValidElement, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import type { MediaName } from '@/lib/media';
import { BackLink } from '../BackLink';
import { HeroTransition } from '../HeroTransition';
import { Picture } from '../Picture';
import { SiteFooter } from '../SiteFooter';
import styles from './Story.module.css';

type CaseStudyProps = {
  title: string;
  summary: string;
  /** A second line under the summary. */
  intro?: string;
  /** A button under the title, such as a prototype. Opens in a new tab, so people keep their place in the story. */
  action?: { label: string; href: string };
  hero: { name: MediaName; alt: string } | ReactElement;
  facts: { label: string; value: string }[];
  children: ReactNode;
};

/** A case study: title, lead image and facts, then the story in chapters. */
export function CaseStudy({ title, summary, intro, action, hero, facts, children }: CaseStudyProps) {
  return (
    <div className={styles.page}>
      <main id="main" tabIndex={-1}>
        <BackLink />
        <header className={styles.top}>
          <h1>{title}</h1>
          <p>{summary}</p>
          {intro && <p>{intro}</p>}
          {action && <a className={styles.action} href={action.href} target="_blank" rel="noopener">{action.label}<span className="sr-only"> (opens in a new tab)</span></a>}
        </header>
        <HeroTransition>{isValidElement(hero) ? hero : <Picture {...(hero as { name: MediaName; alt: string })} priority radius="var(--r-media)" />}</HeroTransition>
        <dl className={styles.facts}>
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {children}
        <div className={styles.back}><BackLink end /></div>
      </main>
      <SiteFooter />
    </div>
  );
}

type ChapterProps = {
  title: string;
  /** A picture that opens the chapter, above its heading. Without one, a line marks the start. */
  opener?: ReactNode;
  children: ReactNode;
};

/** One heading on the left, with everything else on three columns: Text takes the right two, Wide takes all three. */
export function Chapter({ title, opener, children }: ChapterProps) {
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <section className={styles.chapter} aria-labelledby={id} data-line={!opener || undefined}>
      {opener && <Wide>{opener}</Wide>}
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  );
}

export function Text({ children }: { children: ReactNode }) {
  return <div className={styles.text}>{children}</div>;
}

/** An opening paragraph, a size up from the rest. */
export function Lead({ children }: { children: ReactNode }) {
  return <div className={styles.lead}>{children}</div>;
}

type ShownProps = {
  /** Describes a dense image in full, for people who can't see it. */
  about?: string;
  children: ReactNode;
};

function Shown({ about, className, children }: ShownProps & { className: string }) {
  if (!about) return <div className={className} data-reveal>{children}</div>;
  return (
    <figure className={className} data-reveal>
      {children}
      <figcaption className="sr-only">{about}</figcaption>
    </figure>
  );
}

/** An image or recording at full width, one to a row. */
export function Wide(props: ShownProps) {
  return <Shown {...props} className={styles.wide} />;
}

/** An image or recording inside Text, at the width of the words. */
export function Inset(props: ShownProps) {
  return <Shown {...props} className={`${styles.wide} ${styles.inset}`} />;
}

/** Results, across the page. Long ones, such as 500,000+, are set smaller so three still fit in a row. */
export function Numbers({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className={styles.numbers} data-long={items.some(({ value }) => value.length > 5) || undefined}>
      {items.map(({ value, label }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Names on the left, what each one is on the right. */
export function Rows({ items }: { items: { name: string; text: string }[] }) {
  return (
    <dl className={styles.rows}>
      {items.map(({ name, text }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

type PosterProps = {
  /** The project's own colours. */
  background: string;
  color: string;
  /** The project's own pattern. It stays clear of the words. */
  art: ReactNode;
  text: string;
  more?: string;
  /** Sits in the text column instead of across the page. */
  inline?: boolean;
};

/** A point big enough to earn the space. Says what worked, never what didn't. */
export function Poster({ background, color, art, text, more, inline }: PosterProps) {
  return (
    <div className={`${styles.poster} ${inline ? styles.inline : ''}`} style={{ background, color } as CSSProperties}>
      {art}
      <p className={styles.say}>{text}</p>
      {more && <p className={styles.more}>{more}</p>}
    </div>
  );
}

/** A drawing on the project's dark colour. `inline` sits in the text column. */
export function Drawing({ background, inline, title, children }: { background: string; inline?: boolean; title?: string; children: ReactNode }) {
  return (
    <div className={`${styles.drawing} ${inline ? styles.inline : ''}`} style={{ background }}>
      {title && <h3>{title}</h3>}
      {children}
    </div>
  );
}

/** Padding around an image. Give it the image's own background colour, or it looks like a box inside a box. */
export function Sheet({ color, children }: { color?: string; children: ReactNode }) {
  return <div className={styles.sheet} style={{ background: color }}>{children}</div>;
}

/** Short points as white cards inside a Drawing. */
export function Cards({ items, one }: { items: { title?: string; text?: string }[]; one?: boolean }) {
  return (
    <ul className={`${styles.points} ${one ? styles.one : ''}`}>
      {items.map(({ title, text }) => (
        <li key={title ?? text}>
          {title && <strong>{title}</strong>}
          {text && <span>{text}</span>}
        </li>
      ))}
    </ul>
  );
}

/** A sequence inside a Drawing, read left to right. The last step stands out. */
export function Flow({ items, accent, ink }: { items: { title: string; text?: string }[]; accent: string; ink: string }) {
  return (
    <ol className={styles.flow} style={{ '--n': items.length, '--accent': accent, '--accent-ink': ink } as CSSProperties}>
      {items.map(({ title, text }) => (
        <li key={title}>
          <strong>{title}</strong>
          {text && <span>{text}</span>}
        </li>
      ))}
    </ol>
  );
}

/** Names inside a Drawing. */
export function Chips({ items }: { items: string[] }) {
  return <ul className={styles.chips}>{items.map((name) => <li key={name}>{name}</li>)}</ul>;
}

type Shot = { name: MediaName; alt: string };

/** A wireframe beside the design it became. */
export function BeforeAfter({ before, after }: { before: Shot; after: Shot }) {
  return (
    <div className={styles.pair}>
      <figure><Picture {...before} sizes="280px" radius="var(--r-inset)" /><figcaption>Wireframe</figcaption></figure>
      <figure><Picture {...after} sizes="280px" radius="var(--r-inset)" /><figcaption>Revised design</figcaption></figure>
    </div>
  );
}
