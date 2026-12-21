// Lists every image and video the site needs that can't be found, locally or in storage.
import { access, readFile } from 'node:fs/promises';

const names = Object.keys(JSON.parse(await readFile('content/media.json', 'utf8')));
const base = process.env.NEXT_PUBLIC_MEDIA_BASE;
const found = async (name) =>
  base
    ? (await fetch(`${base}/${name}`, { method: 'HEAD' })).ok
    : access(`public/media/${name}`).then(() => true, () => false);

const missing = (await Promise.all(names.map(async (n) => ((await found(n)) ? null : n)))).filter(Boolean);
if (missing.length) {
  console.error(`${missing.length} of ${names.length} files are missing:\n${missing.join('\n')}`);
  process.exit(1);
}
console.log(`All ${names.length} media files found.`);
