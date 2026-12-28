import type { Metadata } from 'next';
import { MissingPage } from '@/components/MissingPage';
import { SiteFooter } from '@/components/SiteFooter';
import styles from './not-found.module.css';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className={styles.page}>
      <MissingPage />
      <SiteFooter />
    </div>
  );
}
