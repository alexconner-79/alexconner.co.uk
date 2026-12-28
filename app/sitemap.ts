import type { MetadataRoute } from 'next';
import { experiments } from '@/content/lab';
import { projects } from '@/content/work';

const site = 'https://www.alexconner.co.uk';

/** Every page, for search engines. New case studies and experiments are added by themselves. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/work', ...projects.map(({ href }) => href), '/lab', ...experiments.map(({ href }) => href), '/about', '/contact'];
  return pages.map((path) => ({ url: site + path }));
}
