import { experiments, skills } from './lab';
import { projects } from './work';

// The four case studies on the homepage, in order. Keep it an even number: the cards sit in two columns.
const featured = ['/work/freemarket', '/work/forever-giving', '/work/go-discover', '/work/aviva-score'];
export const work = featured.map((href) => projects.find((p) => p.href === href)!);

/** Xtal and Resolver, then the skills, which show their names in place of a picture. */
export const lab = [
  ...experiments,
  { title: 'Skills to pay the bills', summary: 'A selection of design-related Claude skills.', href: '/lab', names: skills.map((skill) => skill.title) },
];
