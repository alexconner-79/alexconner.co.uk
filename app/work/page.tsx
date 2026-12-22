import type { Metadata } from 'next';
import { SiteFooter } from '@/components/SiteFooter';
import { WorkCard } from '@/components/WorkCard';
import { projects } from '@/content/work';
import styles from '../page.module.css';

export const metadata: Metadata = { title: 'Work', description: 'Case studies by Alex Conner, across payments, insurance, identity, charity and AI products.' };

export default function Work() {
  return (
    <div className={styles.home}>
      <main id="main" tabIndex={-1}>
        <section className={`${styles.section} ${styles.landing}`}>
          <h1 className="display-2">Work</h1>
          <div className={styles.cards}>
            {projects.map((project, i) => <WorkCard key={project.href} {...project} heading="h2" priority={i < 2} />)}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
