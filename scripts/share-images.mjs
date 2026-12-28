// npm run share: makes the picture people see when they share a link, one for each page, from the project covers.
// Client work appears in them, so they go to file storage with the rest of the media, never in the repo.
import { chromium } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';

const file = (path) => readFile(new URL(`../${path}`, import.meta.url));
const source = (await file('components/Ghost.tsx')).toString();
const [body, eyes, pupils] = ['body: ', 'eyes: ', 'pupils: '].map((key) => source.slice(source.indexOf(key)).split(/\],|',\n  eyes/)[0].match(/M[^']+/g).join(''));
const ghost = `<svg width="78" height="88" viewBox="0 0 25 28.3333"><path d="${body}${eyes}"/><path d="${pupils}"/></svg>`;
const font = (await file('fonts/dm-sans-latin-opsz-normal.woff2')).toString('base64');

// Resolver's cover is drawn in code, so here it is at the end of its animation.
const ring = (r, turn, dash) => `<circle cx="110" cy="110" r="${r}" transform="rotate(${turn} 110 110)" pathLength="100" stroke-dasharray="${dash}" fill="none" stroke="#F26A1B" stroke-width="18"/>`;
const resolver = `<svg viewBox="0 0 1240 870"><radialGradient id="g" r="70%"><stop stop-color="#0F3F45"/><stop offset="1" stop-color="#07211F"/></radialGradient><rect width="1240" height="870" fill="url(#g)"/>
  <g fill="none" stroke="#F1EEE6" stroke-width="1.5">${Array.from({ length: 31 }, (_, i) => `<circle cx="620" cy="435" r="${378 + 18 * i}" stroke-opacity="${0.054 - 0.0011 * i}"/>`).join('')}</g>
  <svg x="270" y="85" width="700" height="700" viewBox="0 0 220 220">${ring(90, -85.54, '97.52 2.48')}${ring(62, -83.53, '96.41 3.59')}${ring(34, -78.2, '93.45 6.55')}<circle cx="110" cy="110" r="11" fill="#F1EEE6"/></svg></svg>`;

async function cover(name) {
  if (name === 'resolver') return resolver;
  const image = `<img src="data:image/webp;base64,${(await file(`public/media/home/${name}-cover.webp`)).toString('base64')}">`;
  // Some covers have rounded corners saved into them. A slightly larger copy behind fills the gaps.
  return `<div>${image}${image}</div>`;
}

/** Homebook is left out for now: its cover shows street addresses. File name, title, title size, covers. One cover fills the space. Four or nine make a grid. */
const pictures = [
  ['home', 'Alex Conner', 66, ['freemarket', 'forever-giving', 'xtal', 'go-discover', 'check-your-head', 'aviva-score', 'high-plains-drifter', 'super-cashback', 'xertilox']],
  ['work', 'Work', 76, ['freemarket', 'forever-giving', 'aviva-score', 'super-cashback']],
  ['lab', 'Lab', 76, ['xtal', 'resolver', 'check-your-head', 'high-plains-drifter']],
  ['freemarket', 'Freemarket', 46, ['freemarket']],
  ['forever-giving', 'Forever Giving', 54, ['forever-giving']],
  ['go-discover', 'Go Discover', 54, ['go-discover']],
  ['aviva-score', 'Aviva Score', 66, ['aviva-score']],
  ['xertilox-mobile-app', 'Xertilox Mobile App', 54, ['xertilox']],
  ['super-cashback-app', 'Super Cashback App', 52, ['super-cashback']],
  ['super-merchant-portal', 'Super Merchant Portal', 52, ['super-merchant-portal']],
  ['xtal', 'Xtal', 76, ['xtal']],
  ['resolver', 'Resolver', 60, ['resolver']],
];

await mkdir(new URL('../public/media/share/', import.meta.url), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, title, size, names] of pictures) {
  const across = Math.sqrt(names.length);
  const wide = names.length === 1 ? 898 : 900 / across;
  await page.setContent(`<!doctype html><style>
    @font-face { font-family: DM; src: url(data:font/woff2;base64,${font}); font-weight: 100 1000; }
    * { box-sizing: border-box; margin: 0; }
    body { display: flex; width: 1200px; height: 630px; overflow: hidden; background: #fff; color: #222; font-family: DM; }
    .side { flex: none; display: flex; flex-direction: column; justify-content: space-between; width: ${1200 - wide * across}px; padding: 40px 16px 40px 32px; fill: #222; }
    h1 { font-size: ${size}px; line-height: 1; font-weight: 700; letter-spacing: -.035em; }
    p { margin-top: 16px; font-size: 31px; line-height: 1.15; }
    .covers { display: grid; grid-template-columns: repeat(${across}, ${wide}px); grid-auto-rows: ${630 / across}px; }
    .covers > * { position: relative; overflow: hidden; width: 100%; height: 100%; }
    img { position: absolute; width: 100%; height: 100%; }
    img:first-child { scale: 1.12; }
  </style><div class="side">${ghost}<div><h1>${title}</h1><p>${name === 'home' ? 'Principal Product Designer' : 'Alex Conner'}</p></div></div><div class="covers">${(await Promise.all(names.map(cover))).join('')}</div>`);
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((image) => image.decode())]));
  const over = await page.evaluate(() => document.querySelector('.side').scrollWidth - document.querySelector('.side').clientWidth);
  if (over > 0) console.warn(`"${title}" is too wide for its picture. Make its size smaller.`);
  await page.screenshot({ path: `public/media/share/${name}.jpg`, type: 'jpeg', quality: 90 });
  console.log(`Made share/${name}.jpg`);
}
await browser.close();
