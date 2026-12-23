/** One block of a level: x, y, width, height, colour. */
export type Block = [x: number, y: number, width: number, height: number, colour: string];

export const LEVEL = { width: 1200, height: 407 };

const looks = [
  { sky: '#1b1838', ground: '#3b3570', block: '#6fd6c8', grass: '#ff7a59', coin: '#ffd166' },
  { sky: '#12382f', ground: '#1f5a4b', block: '#e9e4d4', grass: '#ff7a59', coin: '#f4b23e' },
  { sky: '#4a0f28', ground: '#8a2b50', block: '#ff9db5', grass: '#ffffff', coin: '#ffd166' },
  { sky: '#0c3a66', ground: '#1b5f9e', block: '#8fd3ff', grass: '#ffd166', coin: '#ffffff' },
];

/** Builds one of four little platform levels, picked at random, with Super Claudio standing on a tower. */
export function makeLevel(): Block[] {
  const n = Math.floor(Math.random() * looks.length);
  const { sky, ground, block, grass, coin } = looks[n];
  let seed = 11 + n * 97;
  const random = (max: number) => {
    seed = (seed * 48271) % 2147483647;
    return seed % max;
  };

  const blocks: Block[] = [[0, 0, LEVEL.width, LEVEL.height, sky]];
  for (let i = 0; i < 7; i++) {
    const x = i * 180 + random(8) * 10;
    const y = 60 + random(6) * 12;
    blocks.push([x, y, 80, 16, ground], [x + 20, y - 16, 40, 16, ground]); // clouds
  }
  blocks.push([0, 357, LEVEL.width, 50, ground], [0, 345, LEVEL.width, 12, grass]);

  const towers: Block[] = [];
  let x = 30;
  while (x < 1130) {
    const steps = 2 + random(3);
    const climbing = random(2);
    for (let i = 0; i < steps; i++) {
      const height = 30 * (climbing ? i + 1 : steps - i);
      towers.push([x, 345 - height, 30, height, block]);
      x += 30;
    }
    const y = 195 - random(3) * 15;
    if (x < 1080) {
      const ledge = 2 + random(2);
      for (let i = 0; i < ledge; i++) {
        blocks.push([x + 26 + i * 34, y, 30, 30, i % 2 ? grass : coin]);
        if (i % 2 === 0) blocks.push([x + 35 + i * 34, y - 38, 12, 20, coin]);
      }
    }
    x += 120 + random(3) * 20;
  }

  const [towerX, towerY] = towers.reduce((best, tower) => (Math.abs(tower[0] - 440) < Math.abs(best[0] - 440) ? tower : best));
  const pixel = 5;
  const pixels = (colour: string, parts: number[][]) => parts.map(([px, py, w, h]): Block => [towerX + 15 + (px - 4) * pixel, towerY + (py - 8) * pixel, w * pixel, h * pixel, colour]);
  return [
    ...blocks,
    ...towers,
    ...pixels('#f26a1b', [[1, 0, 6, 1], [0, 1, 8, 5], [1, 6, 6, 1], [1, 7, 2, 1], [5, 7, 2, 1]]),
    ...pixels('#222222', [[4, 2, 1, 2], [6, 2, 1, 2]]),
  ];
}
