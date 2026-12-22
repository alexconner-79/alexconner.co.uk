// npm run ghost: the logo, drawn in the terminal from the same art the site prints in the browser console.
import { readFileSync } from 'node:fs';

const { art } = JSON.parse(readFileSync(new URL('../lib/ghost-art.json', import.meta.url), 'utf8'));
const words = {
  5: 'Oh. You can see me.',
  7: 'I’m haunting components/LogoGhost.tsx. Rent free.',
  8: 'Run npm run dev and watch me float about.',
};

console.log('');
art.forEach((row, i) => console.log(`  ${row.padEnd(30)}${words[i] ?? ''}`));
console.log('');
