'use client';

import { useEffect } from 'react';
import { art } from '@/lib/ghost-art.json';

const repo = 'https://github.com/alexconner-79/alexconner.co.uk';
let shown = false;

/** Ghost in the machine: a note in the browser console for anyone who opens the developer tools. Draws nothing on the page. */
export function ConsoleGhost() {
  useEffect(() => {
    if (shown) return;
    shown = true;
    console.log(`%c${art.join('\n')}`, 'font-family: monospace; line-height: 1; color: #222');
    console.log(`You looked under the sheet. The code’s on GitHub: ${repo}`);
  }, []);
  return null;
}
