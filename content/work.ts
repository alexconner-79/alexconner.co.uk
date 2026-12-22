import type { MediaName } from '@/lib/media';

export type Project = {
  title: string;
  summary: string;
  href: string;
  image: MediaName;
  alt: string;
  /** The picture already has its own background, so it fills the card. */
  full?: boolean;
};

/**
 * Every case study, in the order they appear on the Work page.
 * Titles and tag lines are the live site's homepage cards. Freemarket has no card there, so its line is the one under its title on its own page.
 */
export const projects: Project[] = [
  { title: 'Freemarket', summary: 'Designing in the repo with AI, for a regulated payments platform.', href: '/work/freemarket', image: 'home/freemarket-cover.webp', alt: '', full: true },
  { title: 'Forever Giving NFT Marketplace', summary: 'Product Design / Design-in-code / Regulated onboarding', href: '/work/forever-giving', image: 'home/forever-giving-cover.webp', alt: '', full: true },
  { title: 'Go Discover SaaS AI Platform', summary: 'Generative AI / AI Interaction / Prototype / Design System', href: '/work/go-discover', image: 'home/go-discover-cover.webp', alt: '', full: true },
  { title: 'Aviva Score App', summary: 'UX Design / UI Design / Design System', href: '/work/aviva-score', image: 'home/aviva-score-cover.webp', alt: '', full: true },
  { title: 'Xertilox Mobile App', summary: 'UX Design / UI Design / Design System', href: '/work/xertilox-mobile-app', image: 'home/xertilox-cover.webp', alt: '', full: true },
  { title: 'Super Cashback App', summary: 'Fintech / Mobile / MVP in 4 months / Design System', href: '/work/super-cashback-app', image: 'home/super-cashback-cover.webp', alt: '', full: true },
  { title: 'Super Merchant Portal', summary: 'Fintech / B2B / KYB / Open Banking', href: '/work/super-merchant-portal', image: 'home/super-merchant-portal-cover.webp', alt: '', full: true },
  { title: 'Homebook', summary: 'Research-led / Practitioner Co-design / Mobile / Prototype', href: '/work/homebook', image: 'home/homebook-cover.webp', alt: '', full: true },
];
