import type { Metadata } from 'next';
import { ContactMessage } from '@/components/ContactMessage';
import { SiteFooter } from '@/components/SiteFooter';
import styles from './page.module.css';

export const metadata: Metadata = { title: 'Contact', description: 'Get in touch with Alex Conner by email.' };

export default function Contact() {
  return (
    <div className={styles.page}>
      <main id="main" tabIndex={-1}>
        <h1>Let’s talk</h1>
        <p className={styles.intro}>Fill in what you like, then copy it into an email.</p>
        <ContactMessage />
      </main>
      <SiteFooter />
    </div>
  );
}
