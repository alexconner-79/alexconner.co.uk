import type { CSSProperties } from 'react';
import { Drawing } from './Story';
import styles from './Story.module.css';

// Every colour is taken from Aviva Score's own artwork.
const navy = '#191d65';
const yellow = '#fed600';
const ink = { '--card-ink': navy } as CSSProperties;

export function OneDashboard() {
  return (
    <Drawing background={navy} inline>
      <svg className={`${styles.svg} ${styles.svgWide}`} viewBox="0 0 1072 362" role="img" aria-label="Ten second-level items in the proof of concept became one global dashboard with three tabs: Money, Health and Home">
      <text x="0" y="30" fontSize="32" fontWeight="600" fill="#fff" textAnchor="start">Ten second-level items</text>
      <text x="580" y="30" fontSize="32" fontWeight="600" fill="#fff" textAnchor="start">One dashboard, three tabs</text>
      <rect x="0" y="66" width="196" height="46" rx="23" fill="#434a9c" />
      <rect x="212" y="66" width="196" height="46" rx="23" fill="#434a9c" />
      <rect x="0" y="128" width="196" height="46" rx="23" fill="#434a9c" />
      <rect x="212" y="128" width="196" height="46" rx="23" fill="#434a9c" />
      <rect x="0" y="190" width="196" height="46" rx="23" fill="#434a9c" />
      <rect x="212" y="190" width="196" height="46" rx="23" fill="#434a9c" />
      <rect x="0" y="252" width="196" height="46" rx="23" fill="#434a9c" />
      <rect x="212" y="252" width="196" height="46" rx="23" fill="#434a9c" />
      <rect x="0" y="314" width="196" height="46" rx="23" fill="#434a9c" />
      <rect x="212" y="314" width="196" height="46" rx="23" fill="#434a9c" />
      <path d="M448 213H530M508 191L532 213L508 235" stroke="#fed600" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="580" y="66" width="492" height="294" rx="18" fill="#fff" />
      <text x="826.0" y="189.48" fontSize="42" fontWeight="600" fill="#191d65" textAnchor="middle">Global dashboard</text>
      <path d="M580 265.92H1072" stroke="#d5d6ea" strokeWidth="2" />
      <text x="662.0" y="323.88000000000005" fontSize="31.08" fontWeight="600" fill="#191d65" textAnchor="middle">Money</text>
      <text x="826.0" y="323.88000000000005" fontSize="31.08" fontWeight="500" fill="#191d65" textAnchor="middle">Health</text>
      <text x="990.0" y="323.88000000000005" fontSize="31.08" fontWeight="500" fill="#191d65" textAnchor="middle">Home</text>
      <path d="M598 356H744.0" stroke="#fed600" strokeWidth="8" />
      
    </svg>
      <svg className={`${styles.svg} ${styles.svgPhone}`} viewBox="0 0 314 498" role="img" aria-label="Ten second-level items in the proof of concept became one global dashboard with three tabs: Money, Health and Home">
      <text x="0" y="20" fontSize="19" fontWeight="600" fill="#fff" textAnchor="start">Ten second-level items</text>
      <rect x="0" y="40" width="153" height="28" rx="14" fill="#434a9c" />
      <rect x="161" y="40" width="153" height="28" rx="14" fill="#434a9c" />
      <rect x="0" y="78" width="153" height="28" rx="14" fill="#434a9c" />
      <rect x="161" y="78" width="153" height="28" rx="14" fill="#434a9c" />
      <rect x="0" y="116" width="153" height="28" rx="14" fill="#434a9c" />
      <rect x="161" y="116" width="153" height="28" rx="14" fill="#434a9c" />
      <rect x="0" y="154" width="153" height="28" rx="14" fill="#434a9c" />
      <rect x="161" y="154" width="153" height="28" rx="14" fill="#434a9c" />
      <rect x="0" y="192" width="153" height="28" rx="14" fill="#434a9c" />
      <rect x="161" y="192" width="153" height="28" rx="14" fill="#434a9c" />
      <path d="M157 246V282M147 272L157 284L167 272" stroke="#fed600" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x="0" y="328" fontSize="19" fontWeight="600" fill="#fff" textAnchor="start">One dashboard, three tabs</text>
      <rect x="0" y="346" width="314" height="150" rx="18" fill="#fff" />
      <text x="157.0" y="409.0" fontSize="25" fontWeight="600" fill="#191d65" textAnchor="middle">Global dashboard</text>
      <path d="M0 448.0H314" stroke="#d5d6ea" strokeWidth="2" />
      <text x="52.333333333333336" y="478.5" fontSize="18.5" fontWeight="600" fill="#191d65" textAnchor="middle">Money</text>
      <text x="157.0" y="478.5" fontSize="18.5" fontWeight="500" fill="#191d65" textAnchor="middle">Health</text>
      <text x="261.6666666666667" y="478.5" fontSize="18.5" fontWeight="500" fill="#191d65" textAnchor="middle">Home</text>
      <path d="M18 492H104.66666666666667" stroke="#fed600" strokeWidth="8" />
      
    </svg>
    </Drawing>
  );
}

const sections = ['You', 'Your financial health', 'Household costs', 'Home payments', 'Dependants', 'Life cover', 'Income protection'];

function Arrow() {
  return <svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M3 14h21M15 5l9 9-9 9" stroke={yellow} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function QuestionSet() {
  return (
    <Drawing background={navy} title="The money question set">
      <div className={styles.steps} style={{ color: navy }}>
        <div className={styles.step}><b>3</b><span>triage questions</span></div>
        <Arrow />
        <div className={styles.step}>
          <div className={styles.count}><b>7</b><span>sections</span></div>
          <ul>{sections.map((name) => <li key={name}>{name}</li>)}</ul>
        </div>
        <Arrow />
        <div className={`${styles.step} ${styles.last}`} style={{ background: yellow }}><span>The money goals that matter most to you</span></div>
      </div>
    </Drawing>
  );
}

const pots = [
  { name: 'An emergency pot', icon: <svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="#37b0bb" /><path d="M28 14v28M14 28h28" stroke="#191d65" strokeWidth="6" strokeLinecap="round" /></svg> },
  { name: 'A pot for a specific target', icon: <svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="#fed600" /><circle cx="28" cy="28" r="15" stroke="#191d65" strokeWidth="5" /><circle cx="28" cy="28" r="5" fill="#191d65" /></svg> },
  { name: 'A long-term pot', icon: <svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><circle cx="28" cy="28" r="28" fill="#bfc1ea" /><path d="M17 38v-6M28 38V25M39 38V17" stroke="#191d65" strokeWidth="7" strokeLinecap="round" /></svg> },
];

export function SavingsPots() {
  return (
    <Drawing background={navy} inline title="Savings Pots has three types">
      <ul className={`${styles.cards} ${styles.three}`} style={ink}>
        {pots.map(({ name, icon }) => <li key={name}>{icon}<span>{name}</span></li>)}
      </ul>
    </Drawing>
  );
}
