import type { Metadata } from 'next';
import { media, type MediaName } from './media';

type Page = Pick<Metadata, 'title' | 'description'>;

/** A page's title and description, plus the picture people see when they share its link. `npm run share` makes the pictures. */
export function share(name: MediaName, alt: string, page: Page): Metadata {
  const { src: url, width, height } = media(name);
  const title = typeof page.title === 'string' ? page.title : undefined;
  return {
    ...page,
    openGraph: { type: 'website', siteName: 'Alex Conner', locale: 'en_GB', title, description: page.description ?? undefined, images: [{ url, width, height, alt }] },
    twitter: { card: 'summary_large_image' },
  };
}

/** For pages without a picture of their own. */
export const shareHome = (page: Page) => share('share/home.jpg', 'Alex Conner, Principal Product Designer, beside covers from nine projects', page);
