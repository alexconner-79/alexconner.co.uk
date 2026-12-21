import type { MediaName } from '@/lib/media';

type Work = { title: string; summary: string; href: string; image: MediaName; alt: string };

// Go Discover fills all four places until the featured projects are chosen.
const goDiscover: Work = {
  title: 'Go Discover',
  summary: 'An AI analytics platform you question in plain English. Now sold commercially.',
  href: 'https://www.alexconner.co.uk/godiscover',
  image: 'home/go-discover.webp',
  alt: 'Go Discover welcome screen',
};
export const work: Work[] = [goDiscover, goDiscover, goDiscover, goDiscover];

export const lab = [
  { title: 'Xtal', summary: 'A design canvas that works on the real code in your repo', href: '/lab/xtal', action: 'View experiment' },
  { title: 'Resolver', summary: 'Pinned comments on live React apps', href: 'https://www.alexconner.co.uk/resolver', action: 'View experiment' },
  { title: 'Skills to pay the bills', summary: 'A selection of design-related Claude skills', href: 'https://github.com/alexconner-79?tab=repositories', action: 'View skills' },
];

export const online = [
  { title: 'LinkedIn', summary: 'Where I’ve worked', href: 'https://www.linkedin.com/in/alexconner1/', action: 'View profile' },
  { title: 'GitHub', summary: 'Code for my tools and skills', href: 'https://github.com/alexconner-79?tab=repositories', action: 'View repos' },
  // Needs the Substack address before launch.
  { title: 'Substack', summary: 'Banana Skins, cautionary tales from UX and design', href: 'https://substack.com', action: 'Read posts' },
];
