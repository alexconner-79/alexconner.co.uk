const word = 'boo';

/** Lights out: type boo anywhere outside a text field and the logo glows. Returns a function that stops listening. */
export function boo(svg: SVGSVGElement) {
  let typed = '';
  function onKey(event: KeyboardEvent) {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.key.length !== 1) return;
    if ((event.target as Element).closest?.('input, select, textarea, [contenteditable]')) return;
    typed = (typed + event.key.toLowerCase()).slice(-word.length);
    if (typed === word) svg.dataset.boo = '';
  }
  addEventListener('keydown', onKey);
  return () => removeEventListener('keydown', onKey);
}
