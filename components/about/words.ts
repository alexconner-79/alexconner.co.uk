export type Word = { id: string; text: string };

const bare = (word: string) => word.replace(/[.,]/g, '');

/**
 * Splits each sentence into words, and gives a word the same id in every sentence it carries over to.
 * That's how the page knows which words to move and which to fade in. Commas and full stops are ignored.
 */
export function follow(sentences: string[]): Word[][] {
  let made = 0;
  let last: Word[] = [];
  return sentences.map((sentence) => {
    const words = sentence.split(' ').map((text) => ({ id: '', text }));
    // The longest run of words both sentences share, in order.
    const best = last.concat({ id: '', text: '' }).map(() => new Array<number>(words.length + 1).fill(0));
    for (let a = 1; a <= last.length; a++) {
      for (let b = 1; b <= words.length; b++) {
        best[a][b] = bare(last[a - 1].text) === bare(words[b - 1].text) ? best[a - 1][b - 1] + 1 : Math.max(best[a - 1][b], best[a][b - 1]);
      }
    }
    for (let a = last.length, b = words.length; a && b; ) {
      if (bare(last[a - 1].text) === bare(words[b - 1].text)) words[--b].id = last[--a].id;
      else if (best[a - 1][b] >= best[a][b - 1]) a--;
      else b--;
    }
    for (const word of words) word.id ||= `w${made++}`;
    return (last = words);
  });
}
