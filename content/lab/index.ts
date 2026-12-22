import { ResolverMark } from '@/components/ResolverMark';
import type { MediaName } from '@/lib/media';

const github = 'https://github.com/alexconner-79';

const cover = (image: MediaName) => ({ image, alt: '', full: true });

/** Shown as cards, here and on the homepage, with their covers. */
export const experiments = [
  { title: 'Xtal', summary: 'Repo-native Design Tool', href: '/lab/xtal', ...cover('home/xtal-cover.webp') },
  { title: 'Resolver', summary: 'Design Review Tool', href: '/lab/resolver', art: ResolverMark, full: true },
];

export const skills = [
  { title: 'Ill Communication', summary: 'Writes and reviews copy that sounds human', href: `${github}/ill-communication`, action: 'View repo' },
  { title: 'Check Your Head', summary: 'Six skills for backing up design decisions with evidence', href: `${github}/check-your-head`, action: 'View repo' },
  { title: 'High Plains Drifter', summary: 'Lines a design up with your real Storybook components', href: `${github}/high-plains-drifter`, action: 'View repo' },
  { title: 'Super Claudio Brothers', summary: 'Builds a new platform game every time you run it', href: `${github}/super-claudio-brothers`, action: 'View repo' },
];
