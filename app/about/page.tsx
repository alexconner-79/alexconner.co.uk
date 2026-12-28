import { About } from '@/components/about/About';
import { SiteFooter } from '@/components/SiteFooter';
import { shareHome } from '@/lib/share';

export const metadata = shareHome({
  title: 'About',
  description: 'Product designer and design engineer with 20+ years of experience across fintech, enterprise SaaS and e-commerce.',
});

export default function AboutPage() {
  return <About footer={<SiteFooter />} />;
}
