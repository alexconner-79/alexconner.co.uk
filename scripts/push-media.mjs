// Uploads everything in public/media to Vercel Blob, keeping the same names.
// Needs a public Blob store connected to the project. Run `vercel env pull` first.
import { put } from '@vercel/blob';
import { readFile } from 'node:fs/promises';

const names = Object.keys(JSON.parse(await readFile('content/media.json', 'utf8')));
let base;
for (const name of names) {
  const { url } = await put(name, await readFile(`public/media/${name}`), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  base = url.slice(0, -name.length - 1);
  console.log(`Uploaded ${name}`);
}
console.log(`\nDone. Set NEXT_PUBLIC_MEDIA_BASE to ${base}`);
