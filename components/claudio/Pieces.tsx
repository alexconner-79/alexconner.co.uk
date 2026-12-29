import styles from './Claudio.module.css';

type Bit = [x: number, y: number, width: number, height: number, colour: string];
const [ground, block, trim, coin, foe] = ['#3b3570', '#6fd6c8', '#ff7a59', '#ffd166', '#b79cff'];

const floor = (from = 0, to = 12): Bit[] => [[from, 6, to - from, 2, ground], [from, 6, to - from, 0.28, trim]];
const steps = (x: number, n: number): Bit[] => Array.from({ length: n }, (_, i) => [x + i, 5 - i, 1.02, i + 1, block]);
const token = (x: number, y: number): Bit => [x + 0.3, y + 0.15, 0.4, 0.7, coin];
const gremlin = (x: number): Bit[] => [[x + 0.15, 4.95, 0.8, 0.2, foe], [x, 5.15, 1.1, 0.65, foe], [x + 0.1, 5.8, 0.25, 0.2, foe], [x + 0.75, 5.8, 0.25, 0.2, foe], [x + 0.25, 5.25, 0.18, 0.25, '#222'], [x + 0.67, 5.25, 0.18, 0.25, '#222']];

const pieces: { code: string; says: string; bits: Bit[] }[] = [
  { code: 'up 4', says: 'Four steps up, then a drop', bits: [...floor(), ...steps(3, 4), token(6, 0.8)] },
  { code: 'gap 3', says: 'A pit, three blocks wide', bits: [...floor(0, 4.5), ...floor(7.5), token(5.5, 2)] },
  { code: 'flat 7 +a', says: 'Seven blocks of ground, with a hallucination on it', bits: [...floor(), ...gremlin(5.5)] },
  { code: 'blocks 3', says: 'Three blocks to hit from below. Some hide power-ups', bits: [...floor(), [4.5, 1.5, 1, 1, coin], [5.5, 1.5, 1, 1, trim], [6.5, 1.5, 1, 1, coin]] },
  { code: 'ledges 2', says: 'Two platforms over a pit', bits: [...floor(0, 1), ...floor(11), [2.5, 4, 3, 0.45, block], token(3.5, 2.5), [7, 3, 3, 0.45, block], token(8, 1.5)] },
  { code: 'hill 3', says: 'Three steps up, then three down', bits: [...floor(), ...steps(2.5, 3), [5.5, 3, 1, 3, block], [6.5, 4, 1, 2, block], [7.5, 5, 1, 1, block]] },
];

/** Six of the pieces a level is made from, drawn, with the words that make them. */
export function Pieces() {
  return (
    <ul data-media className={styles.pieces}>
      {pieces.map(({ code, says, bits }) => (
        <li key={code}>
          <svg viewBox="0 0 12 8" aria-hidden="true">{bits.map(([x, y, width, height, fill], i) => <rect key={i} {...{ x, y, width, height, fill }} />)}</svg>
          <code>{code}</code>
          <span>{says}</span>
        </li>
      ))}
    </ul>
  );
}
