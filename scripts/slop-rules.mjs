// What scripts/slop-check.mjs looks for, and what it says when it finds it.

/** Drawings and project colours can be any colour they like. The rule is about the site. */
const artwork = ['components/ResolverMark', 'components/lab/', 'lib/', 'scripts/'];

const dash = String.fromCharCode(0x2014);
const serifs = /(?<!sans-)\bserif\b|\b(Georgia|Times New Roman|Garamond|Playfair|Instrument_?\s?Serif|Fraunces|Lora|Merriweather)\b/i;
const beiges = /:\s*(beige|cornsilk|linen|ivory|oldlace|antiquewhite|bisque|papayawhip|blanchedalmond|wheat)\b/i;

/** Pale, warm and a little bit yellow. */
function isBeige(hex) {
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  const [top, bottom] = [Math.max(r, g, b), Math.min(r, g, b)];
  const warm = r >= g && g > b && (g - b) / (r - b) >= 0.33;
  return warm && (top + bottom) / 2 > 204 && top - bottom >= 5 && top - bottom < 64;
}

const rules = [
  {
    says: 'Em dash. A robot was here.',
    finds: (line) => line.includes(dash) || /&mdash;|\\u2014/i.test(line),
  },
  {
    says: 'Eyebrow text above a heading. Raise your standards, not your eyebrows.',
    finds: (line, file) => /\b(eyebrow|kicker|overline)\b/i.test(line) && /\.(css|tsx)$/.test(file) || /text-transform:\s*uppercase/.test(line),
  },
  {
    says: 'That’s beige. We’ve talked about this.',
    finds: (line, file) => !artwork.some((path) => file.startsWith(path)) && (beiges.test(line) || [...line.matchAll(/#([\da-f]{6}|[\da-f]{3})\b/gi)].some(([, hex]) => isBeige(hex))),
  },
  {
    says: 'Serif detected. Looks expensive, says nothing.',
    finds: (line) => /font(-family)?\s*:|font\/google|--font/.test(line) && serifs.test(line),
  },
];

/** Every giveaway in one file, with its line number. */
export function check(file, text) {
  return text.split('\n').flatMap((line, i) => rules.filter(({ finds }) => finds(line, file)).map(({ says }) => `${file}:${i + 1}  ${says}`));
}
