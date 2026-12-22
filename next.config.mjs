import createMDX from '@next/mdx';

const old = { 'forever-giving': 'forevergiving', 'go-discover': 'godiscover' };

/** @type {import('next').NextConfig} */
const config = {
  pageExtensions: ['ts', 'tsx', 'mdx'],
  // Images are already web-ready. Compressing them again blurs small interface text, so they are served exactly as stored.
  images: { unoptimized: true },
  // The Framer site keeps every case study at the root. Old links must keep working.
  redirects: async () => [
    ...['freemarket', 'forever-giving', 'go-discover', 'aviva-score', 'xertilox-mobile-app', 'super-cashback-app', 'super-merchant-portal', 'homebook'].map((name) => ({
      source: `/${old[name] ?? name}`, destination: `/work/${name}`, permanent: true,
    })),
    ...['xtal', 'resolver'].map((name) => ({ source: `/${name}`, destination: `/lab/${name}`, permanent: true })),
  ],
  // The .vercel.app address is for previews. Only the real domain should turn up in search results.
  headers: async () => [
    { source: '/:path*', has: [{ type: 'host', value: '.*\.vercel\.app' }], headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
  ],
};

export default createMDX()(config);
