import type { MetadataRoute } from 'next';

/** Lets search engines read everything. The preview address is kept out of results in next.config.mjs. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: 'https://www.alexconner.co.uk/sitemap.xml' };
}
