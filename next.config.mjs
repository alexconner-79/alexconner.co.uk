import createMDX from '@next/mdx';

const base = process.env.NEXT_PUBLIC_MEDIA_BASE;

/** @type {import('next').NextConfig} */
const config = {
  pageExtensions: ['ts', 'tsx', 'mdx'],
  images: { remotePatterns: base ? [new URL(`${base}/**`)] : [] },
  // The Framer site keeps every case study at the root. Old links must keep working.
  redirects: async () => [
    { source: '/freemarket', destination: '/work/freemarket', permanent: true },
    { source: '/xtal', destination: '/lab/xtal', permanent: true },
  ],
};

export default createMDX()(config);
