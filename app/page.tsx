import Link from 'next/link';
import { ListRow } from '@/components/ListRow';
import { SiteFooter } from '@/components/SiteFooter';
import { WorkCard } from '@/components/WorkCard';
import { lab, online, work } from '@/content/home';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className={styles.home}>
      <main id="main" tabIndex={-1}>
        <section className={`${styles.section} ${styles.intro}`}>
          <p className="intro">Hi, I’m Alex Conner</p>
          <h1 className="display-1">
            Principal Product Designer <br />
            building <em>AI-native</em> products <br />
            in&nbsp;code.
          </h1>
        </section>

        <section id="work" className={styles.section}>
          <h2 className="heading-1">Selected work</h2>
          <div className={styles.cards}>
            {work.map((project, i) => <WorkCard key={i} {...project} />)}
          </div>
        </section>

        <section id="lab" className={`${styles.section} ${styles.list}`}>
          <h2 className="heading-1">Latest from the Lab</h2>
          <ul>{lab.map((item) => <ListRow key={item.title} thumb {...item} />)}</ul>
        </section>

        <section className={`${styles.section} ${styles.about}`}>
          <h2 className="heading-1">About</h2>
          <p className="intro">
            I’ve been designing digital products for over 20 years, mainly in banking, payments and insurance. I design in
            the production codebase, alongside engineers, and I build my own tools.
          </p>
          <Link href="/about" className="link">More about me</Link>
        </section>

        <section className={`${styles.section} ${styles.list}`}>
          <h2 className="heading-1">Find me online</h2>
          <ul>{online.map((item) => <ListRow key={item.title} {...item} />)}</ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
