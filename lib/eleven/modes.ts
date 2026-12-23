/** What 11 can do, in the order it does them. Each one is only downloaded when it's about to be needed. */
export const modes = [
  { id: 'falls-apart', load: () => import('./fallsApart').then(({ run }) => run) },
  // Skipped on anything that can't draw 3D.
  { id: 'trip', load: () => import('./trip').then(({ run, supported }) => (supported() ? run : null)) },
  { id: 'gig', load: () => import('./gig').then(({ run }) => run) },
] as const;

const KEY = 'lab-11';

/** Where the last visit got to, so nobody sees the same one twice in a row. */
export function upNext() {
  try {
    return Number(localStorage.getItem(KEY)) % modes.length || 0;
  } catch {
    return 0;
  }
}
export function played(index: number) {
  try {
    localStorage.setItem(KEY, String((index + 1) % modes.length));
  } catch {
    // Private windows can refuse. It starts from the top next time.
  }
}
