import type { Metadata } from 'next';
import { Lab } from '@/components/lab/Lab';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = { title: 'Lab', description: 'Tools and Claude skills designed and built by Alex Conner.' };

export default function LabPage() {
  return <Lab footer={<SiteFooter />} />;
}
