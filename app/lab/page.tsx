import { Lab } from '@/components/lab/Lab';
import { SiteFooter } from '@/components/SiteFooter';
import { share } from '@/lib/share';

export const metadata = share('share/lab.jpg', 'Lab by Alex Conner: covers from four projects', { title: 'Lab', description: 'Tools and Claude skills designed and built by Alex Conner.' });

export default function LabPage() {
  return <Lab footer={<SiteFooter />} />;
}
