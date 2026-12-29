import { useSyncExternalStore } from 'react';
import list from '@/content/lab/claudio-themes.json';

export const themes = list;
export type Theme = (typeof themes)[number];

// The game at the top of the page and the code further down show the same theme.
let picked = themes[0];
const listeners = new Set<() => void>();

export function pickTheme(theme: Theme) {
  picked = theme;
  listeners.forEach((tell) => tell());
}

export const useTheme = () => useSyncExternalStore(
  (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  () => picked,
  () => themes[0],
);
