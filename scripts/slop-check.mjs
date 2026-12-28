// npm run slop: looks for the giveaways of AI-made design. It runs before every build, and one hit stops it.
import { readdirSync, readFileSync } from 'node:fs';
import { check } from './slop-rules.mjs';

const places = ['app', 'components', 'content', 'lib', 'scripts', 'styles', 'tests', 'README.md', 'next.config.mjs', 'proxy.ts'];
/** The rules and their test have to name the things they look for. */
const exempt = ['scripts/slop-rules.mjs', 'tests/slop.spec.ts'];

const files = (path) => (/\.\w+$/.test(path) ? [path] : readdirSync(path, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => `${entry.parentPath}/${entry.name}`));

const slop = places.flatMap(files)
  .filter((file) => /\.(css|tsx?|mjs|mdx?)$/.test(file) && !exempt.includes(file))
  .flatMap((file) => check(file, readFileSync(file, 'utf8')));

console.log(slop.length ? `\n${slop.join('\n')}\n` : 'No slop. A human was here.');
process.exitCode = slop.length ? 1 : 0;
