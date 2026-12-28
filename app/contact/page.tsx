import { ContactMessage } from '@/components/ContactMessage';
import { SiteFooter } from '@/components/SiteFooter';
import { shareHome } from '@/lib/share';
import styles from './page.module.css';

export const metadata = shareHome({ title: 'Contact', description: 'Get in touch with Alex Conner by email.' });

export default function Contact() {
  return (
    <div className={styles.page}>
      <main id="main" tabIndex={-1}>
        <h1 className="display-2">Contact</h1>
        <ContactMessage />
      </main>
      <SiteFooter />
    </div>
  );
}
