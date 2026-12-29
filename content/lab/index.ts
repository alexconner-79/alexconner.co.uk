import { ResolverMark } from '@/components/ResolverMark';
import type { MediaName } from '@/lib/media';

const github = 'https://github.com/alexconner-79';

const cover = (image: MediaName) => ({ image, alt: '', full: true });

/** The ones with their own pages. The first two are also cards on the homepage, with their covers. */
export const experiments = [
  { title: 'Xtal', summary: 'A spec-driven design tool that lives in your repo. The output is real React code.', href: '/lab/xtal', ...cover('home/xtal-cover.webp') },
  { title: 'Resolver', summary: 'A tool for adding pinned, element-anchored comments to live React apps for review.', href: '/lab/resolver', art: ResolverMark, full: true },
  { title: 'Super Claudio Brothers', summary: 'Builds a new platform game every time you run it.', href: '/lab/super-claudio-brothers' },
];

export const skills = [
  { title: 'Ill Communication', summary: 'Writes and reviews copy that sounds human.', href: `${github}/ill-communication`, action: 'View repo' },
  { title: 'Check Your Head', summary: 'Six skills for backing up design decisions with evidence.', href: `${github}/check-your-head`, action: 'View repo' },
  { title: 'High Plains Drifter', summary: 'Lines a design up with your real Storybook components.', href: `${github}/high-plains-drifter`, action: 'View repo' },
];

const [ill, check, plains] = skills;

/** Everything on the Lab page, in order. Super Claudio Brothers is a skill, but it's more of a game, so it sits with the tools. */
export const projects = [
  { id: 'xtal', ...experiments[0], action: 'View Xtal' },
  { id: 'resolver', ...experiments[1], action: 'View Resolver' },
  { id: 'claudio', ...experiments[2], action: 'Play it' },
  { id: 'ill', ...ill },
  { id: 'check', ...check },
  { id: 'plains', ...plains },
].map(({ id, title, summary, href, action }) => ({ id: id as ProjectId, title, summary, href, action }));

export type ProjectId = 'xtal' | 'resolver' | 'claudio' | 'ill' | 'check' | 'plains';
export type LabProject = (typeof projects)[number];
