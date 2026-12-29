import type { Metadata } from 'next';
import Page, { metadata as page } from '@/content/lab/super-claudio-brothers.mdx';

/** The picture for shared links is opengraph-image.jpg, in this folder. It's my own artwork, so it can live in the repo. */
export const metadata: Metadata = {
  ...page,
  openGraph: { type: 'website', siteName: 'Alex Conner', locale: 'en_GB', title: page.title as string, description: page.description as string },
  twitter: { card: 'summary_large_image' },
};
export default Page;
