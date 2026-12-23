'use client';

import { useRef, type KeyboardEvent, type PointerEvent, type Ref } from 'react';
import { gear } from './art';
import styles from './Lab.module.css';

/** Every setting on the dial, and how far round it is in degrees. */
export const settings = [
  { id: 'type', label: 'Type', turn: -72 },
  { id: 'code', label: 'Code', turn: 0 },
  { id: 'sound', label: 'Sound', turn: 72 },
  { id: '11', label: '11', turn: 135 },
] as const;
export type Setting = (typeof settings)[number]['id'];

/** An even scale from Type to Sound, then six more marks that get longer and fatter on the way to 11. */
const marks = [
  ...Array.from({ length: 13 }, (_, i) => ({ turn: i * 12 - 72, from: i % 6 ? 68 : 66, to: i % 6 ? 72 : 76, width: i % 6 ? 1.5 : 3 })),
  ...[[82.5, 74, 2], [93, 76, 2.4], [103.5, 78.5, 2.8], [114, 81.5, 3.2], [124.5, 85, 3.7], [135, 89, 5]].map(([turn, to, width]) => ({ turn, from: 66, to, width })),
];

type Props = { at: Setting; onPick: (setting: Setting) => void; knobRef?: Ref<HTMLButtonElement> };

/** Turn it, press it to move on one, press a label, or use the arrow keys. */
export function Dial({ at, onPick, knobRef }: Props) {
  const held = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const index = settings.findIndex(({ id }) => id === at);
  const onward = settings[(index + 1) % settings.length].id;

  function grab(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    held.current = { x: event.clientX, y: event.clientY, moved: false };
  }
  function turn(event: PointerEvent<HTMLButtonElement>) {
    const from = held.current;
    if (!from) return;
    if (Math.hypot(event.clientX - from.x, event.clientY - from.y) > 5) from.moved = true;
    if (!from.moved) return;
    const box = event.currentTarget.getBoundingClientRect();
    const angle = (Math.atan2(event.clientX - box.left - box.width / 2, box.top + box.height / 2 - event.clientY) * 180) / Math.PI;
    onPick(angle < -170 || angle > 104 ? '11' : angle < -35 ? 'type' : angle > 35 ? 'sound' : 'code');
  }
  function letGo() {
    if (held.current && !held.current.moved) onPick(onward);
    held.current = null;
  }
  function press(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
    if (step) onPick(settings[Math.max(0, Math.min(settings.length - 1, index + step))].id);
    else if (event.key === 'Enter' || event.key === ' ') onPick(onward);
    else return;
    event.preventDefault();
  }

  return (
    <div className={styles.dial} role="group" aria-label="Choose how to see the Lab" data-dial>
      <div className={styles.labels}>
        <svg className={styles.ticks} viewBox="-100 -100 200 200" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
          {marks.map(({ turn, from, to, width }) => <path key={turn} d={`M0-${from}V-${to}`} strokeWidth={width} transform={`rotate(${turn})`} />)}
        </svg>
        {settings.map(({ id, label }) => (
          <button key={id} type="button" className={styles.label} data-at={id} aria-pressed={id === at} onClick={() => onPick(id)}>{label}</button>
        ))}
      </div>
      <button ref={knobRef} type="button" className={styles.knob} aria-label="Turn the dial" onPointerDown={grab} onPointerMove={turn} onPointerUp={letGo} onPointerCancel={() => { held.current = null; }} onKeyDown={press}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <g style={{ transform: `rotate(${settings[index].turn}deg)` }}>
            <path d={gear} fill="var(--ink)" stroke="var(--page)" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="50" cy="50" r="36" fill="#333" />
            <path d="M50 8V34" stroke="var(--acid)" strokeWidth="7" strokeLinecap="round" />
          </g>
        </svg>
      </button>
    </div>
  );
}
