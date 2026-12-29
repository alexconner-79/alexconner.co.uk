import { experiments, skills } from './lab';
import { projects, type Project } from './work';

// The four case studies on the homepage, in order. Keep it an even number: the cards sit in two columns.
const featured = ['/work/freemarket', '/work/forever-giving', '/work/go-discover', '/work/aviva-score'];
export const work = featured.map((href) => projects.find((p) => p.href === href)!);

const { title, summary, href } = skills.find((skill) => skill.title === 'Check Your Head')!;
const checkYourHead: Project = { title, summary, href, image: 'home/check-your-head-cover.webp', alt: '', full: true };

/** Xtal and Resolver, then one of the skills. */
export const lab = [...experiments.slice(0, 2), checkYourHead];
