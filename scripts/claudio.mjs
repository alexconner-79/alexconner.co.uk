// npm run claudio: brings the game and its themes over from the super-claudio-brothers repo, which should sit next to this one.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const repo = process.argv[2] ?? '../super-claudio-brothers';
const engine = await readFile(join(repo, 'template.html'), 'utf8');
const block = /(\/\/ THEME START\n)([\s\S]*?)(\/\/ THEME END)/;
const order = ['thin-ice', 'low-orbit', 'lava-works', 'lights-out', 'sugar-rush', 'gale-force'];
const files = (await readdir(join(repo, 'themes'))).filter((file) => file.endsWith('.js')).map((file) => file.slice(0, -3));
const sources = {
  classic: engine.match(block)[2].trim(),
  ...Object.fromEntries(await Promise.all([...order.filter((id) => files.includes(id)), ...files.filter((id) => !order.includes(id))].map(async (id) => [id, (await readFile(join(repo, 'themes', `${id}.js`), 'utf8')).trim()]))),
};

const themes = Object.entries(sources).map(([id, source]) => {
  const { name, colours } = new Function(`${source}\nreturn THEME;`)();
  return { id, name, colours, source };
});

// One file holds every theme, and the address picks one: game.html?theme=thin-ice.
const all = `const THEMES = {\n${Object.entries(sources).map(([id, source]) => `'${id}': ${source.replace(/^const THEME = /, '').replace(/;$/, '')}`).join(',\n')}\n};\nconst THEME = THEMES[new URLSearchParams(location.search).get('theme')] || THEMES.classic;\n`;
await mkdir('public/claudio', { recursive: true });
await writeFile('public/claudio/game.html', engine.replace(block, (_, start, old, end) => start + all + end));
await writeFile('content/lab/claudio-themes.json', `${JSON.stringify(themes, null, 2)}\n`);
console.log(`Brought over the game and ${themes.length} themes.`);
