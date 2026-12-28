import { media } from '@/lib/media';

/**
 * The photos are one picture: ten across and five down, with thin white lines between them.
 * These are where each column and row starts, plus the far edge. The top and bottom rows are cut short.
 */
const columns = [75, 317, 559, 801, 1043, 1285, 1527, 1770, 2012, 2255, 2497];
const rows = [0, 235, 477, 719, 961, 1174];
const line = 3;

/** Sorted by colour, so each column of the finished grid runs from red through yellow, green and blue to grey. */
const byColour = [42, 38, 10, 13, 34, 16, 9, 18, 31, 48, 39, 14, 1, 49, 43, 40, 20, 29, 47, 23, 6, 45, 28, 2, 30, 27, 25, 36, 37, 15, 17, 35, 26, 19, 7, 11, 3, 46, 24, 5, 32, 8, 44, 0, 22, 4, 41, 21, 12, 33];

const { src, width, height } = media('about/hero.webp');
export const sheet = src;

/** The background settings that show one photo, as a square. */
function crop(index: number) {
  const [column, row] = [index % 10, Math.floor(index / 10)];
  const top = rows[row] + (row ? line : 0);
  const left = columns[column] + line;
  const [wide, tall] = [columns[column + 1] - 2 - left, rows[row + 1] - 2 - top];
  const side = Math.min(wide, tall);
  const x = left + (wide - side) / 2;
  const y = row ? top : top + tall - side;
  return {
    backgroundImage: `url("${src}")`,
    backgroundSize: `${(width / side) * 100}% ${(height / side) * 100}%`,
    backgroundPosition: `${(x / (width - side)) * 100}% ${(y / (height - side)) * 100}%`,
  };
}

/** Every photo in the order they appear, so a row of ten takes one from each colour. */
export const photos = byColour.map((_, n) => crop(byColour[(n % 10) * 5 + Math.floor(n / 10)]));
