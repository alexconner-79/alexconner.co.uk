import type { Metadata } from 'next';
import { SiteFooter } from '@/components/SiteFooter';
import styles from './page.module.css';

export const metadata: Metadata = { title: 'Contact', description: 'Get in touch with Alex Conner by email.' };

export default function Contact() {
  return (
    <div className={styles.page}>
      <main id="main" tabIndex={-1}>
        <h1>Let’s talk</h1>
        <p><a className="heading-2-black" href="mailto:conner.alex@gmail.com">conner.alex@gmail.com</a></p>
        <p>
          <a href="https://www.linkedin.com/in/alexconner1/">
            LinkedIn
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 9l8-8M3 1h6v6" /></svg>
          </a>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
