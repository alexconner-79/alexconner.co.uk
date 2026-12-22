import type { Metadata } from 'next';
import { ListRow } from '@/components/ListRow';
import { SiteFooter } from '@/components/SiteFooter';
import { WorkCard } from '@/components/WorkCard';
import { experiments, skills } from '@/content/lab';
import styles from '../page.module.css';

export const metadata: Metadata = { title: 'Lab', description: 'Tools and Claude skills designed and built by Alex Conner.' };

export default function Lab() {
  return (
    <div className={styles.home}>
      <main id="main" tabIndex={-1}>
        <section className={`${styles.section} ${styles.landing}`}>
          <h1 className="display-2">Lab</h1>
          <div className={styles.cards}>
            {experiments.map((item) => <WorkCard key={item.title} {...item} heading="h2" priority />)}
          </div>
        </section>
        <section className={`${styles.section} ${styles.skills}`}>
          <h2 className="heading-1">Skills to pay the bills</h2>
          <ul>{skills.map((item) => <ListRow key={item.title} {...item} />)}</ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
