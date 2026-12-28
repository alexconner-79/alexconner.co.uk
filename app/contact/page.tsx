import { ContactMessage } from '@/components/ContactMessage';
import { SiteFooter } from '@/components/SiteFooter';
import { shareHome } from '@/lib/share';
import styles from './page.module.css';

export const metadata = shareHome({ title: 'Contact', description: 'Get in touch with Alex Conner by email.' });

export default function Contact() {
  return (
    <div className={styles.page}>
      <main id="main" tabIndex={-1}>
        {/* The sentence is the page's visible opening. The heading is for screen readers. */}
        <h1 className="sr-only">Contact</h1>
        <ContactMessage />
      </main>
      <SiteFooter />
    </div>
  );
}
