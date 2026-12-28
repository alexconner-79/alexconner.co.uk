import { expect, test } from '@playwright/test';
import { check } from '../scripts/slop-rules.mjs';

const caught: [string, string, string][] = [
  ['content/a.mdx', 'It works — mostly.', 'Em dash'],
  ['content/a.mdx', 'It works &mdash; mostly.', 'Em dash'],
  ['components/A.tsx', '<p className="eyebrow">Our work</p>', 'Eyebrow'],
  ['components/A.module.css', '.label { text-transform: uppercase; }', 'Eyebrow'],
  ['styles/tokens.css', '--page: #faf9f5;', 'beige'],
  ['app/page.module.css', '.card { background: #f5f0e6; }', 'beige'],
  ['app/page.module.css', '.card { background: ivory; }', 'beige'],
  ['styles/global.css', "font-family: 'Playfair Display', serif;", 'Serif'],
  ['app/layout.tsx', "import { Fraunces } from 'next/font/google';", 'Serif'],
];
for (const [file, line, says] of caught) {
  test(`the slop check catches: ${line}`, () => {
    expect(check(file, `fine\n${line}`)).toEqual([expect.stringMatching(new RegExp(`^${file.replaceAll('.', '\\.')}:2 .*${says}`))]);
  });
}

test('the slop check leaves honest work alone', () => {
  for (const line of ['font-family: var(--font-dm-sans), system-ui, sans-serif;', '--panel: #faf8f8;', '--amber: #e7a343;', '--acid: #b8ff00;', 'Well-designed, 2019–2024.', 'names.map((name) => name.toUpperCase())']) {
    expect(check('styles/a.css', line), line).toEqual([]);
  }
  // Artwork can be any colour.
  expect(check('components/ResolverMark.module.css', '.dot { fill: #f1eee6; }')).toEqual([]);
});
