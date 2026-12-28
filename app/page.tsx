import Link from 'next/link';
import type { CSSProperties } from 'react';
import { SiteFooter } from '@/components/SiteFooter';
import { WorkCard } from '@/components/WorkCard';
import { lab, work } from '@/content/home';
import { media } from '@/lib/media';
import { shareHome } from '@/lib/share';
import styles from './page.module.css';

export const metadata = shareHome({
  title: 'Alex Conner, Principal Product Designer',
  description: 'Principal Product Designer building AI-native products in code.',
});

/** Google chooses preview pictures itself, and tends to take the first one on the page. This tells it which one we want. */
const forGoogle = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  url: 'https://www.alexconner.co.uk/',
  name: metadata.title,
  primaryImageOfPage: new URL(media('share/home.jpg').src, 'https://www.alexconner.co.uk').href,
};

function MoreLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className={styles.more}>
      <span>{children}</span> <span aria-hidden="true">→</span>
    </Link>
  );
}

export default function Home() {
  return (
    <div className={styles.home}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(forGoogle) }} />
      <main id="main" tabIndex={-1}>
        <section className={`${styles.section} ${styles.intro}`}>
          <p className="intro hero-greeting">Hi, I’m Alex Conner</p>
          <h1 className="display-1 hero-title">
            <span className="hero-line" style={{ '--i': 0 } as CSSProperties}><span>Principal Product Designer</span></span>{' '}
            <span className="hero-line" style={{ '--i': 1 } as CSSProperties}><span>building <em>AI-native</em> products</span></span>{' '}
            <span className="hero-line" style={{ '--i': 2 } as CSSProperties}><span>in&nbsp;code.</span></span>
          </h1>
          <div className={`hero-about ${styles.about}`}>
            <p>
              I’ve spent over 20 years designing products across fintech, enterprise SaaS and <span className={styles.whole}>e-commerce</span>. Mostly that means taking new products from concept to launch, often in regulated areas like payments and identity checks. When a tool I want doesn’t exist, I build it. Some of them are in the <Link href="/lab">Lab</Link>.
            </p>
            <MoreLink href="/about">More about me</MoreLink>
          </div>
        </section>

        <section id="work" className={`${styles.section} ${styles.work}`}>
          <div className={styles.head}>
            <h2 className="heading-1" data-reveal>Selected work</h2>
            <MoreLink href="/work">View all work</MoreLink>
          </div>
          <div className={styles.cards}>
            {work.map((project, i) => <WorkCard key={i} {...project} compact />)}
          </div>
        </section>

        <section id="lab" className={`${styles.section} ${styles.work}`}>
          <div className={styles.head}>
            <h2 className="heading-1" data-reveal>Latest from the Lab</h2>
            <MoreLink href="/lab">View all from the Lab</MoreLink>
          </div>
          <div className={`${styles.cards} ${styles.three}`}>
            {lab.map((item) => <WorkCard key={item.title} {...item} compact sizes="(min-width: 1024px) 373px, (min-width: 768px) 33vw, 100vw" />)}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
