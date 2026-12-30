import { Poster } from './Story';

/** Forever Giving: the tilted frames from its homepage art. */
export function BestJargon() {
  return (
    <Poster inline background="#d14891" color="#fff" text="The best jargon is the kind a user never meets." art={
      <svg viewBox="0 0 1200 680" fill="none" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
        <g strokeWidth="14">
          <rect x="860" y="-70" width="330" height="330" stroke="#211a5c" transform="rotate(-8 1025 95)" />
          <rect x="905" y="-25" width="240" height="240" stroke="#f3b3d2" transform="rotate(-1 1025 95)" />
          <rect x="950" y="20" width="150" height="150" fill="#211a5c" stroke="#211a5c" transform="rotate(8 1025 95)" />
        </g>
      </svg>
    } />
  );
}

/** Go Discover: a question, and the answer that comes back. */
export function Shipped() {
  return (
    <Poster inline background="#004ea8" color="#fff" text="The product shipped." more="Go Discover is now sold commercially through Go Inspire." art={
      <svg viewBox="0 0 1200 680" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
        <path d="M700 56h400a44 44 0 0 1 44 44v48a44 44 0 0 1-44 44H700a44 44 0 0 1-44-44v-48a44 44 0 0 1 44-44z" fill="#fff" />
        <rect x="700" y="104" width="300" height="20" rx="10" fill="#004ea8" />
        <circle cx="1088" cy="124" r="28" fill="#ffb02e" />
        <path d="M264 232h480a44 44 0 0 1 44 44v76a44 44 0 0 1-44 44H264a44 44 0 0 1-44-44v-76a44 44 0 0 1 44-44z" fill="#79d2cc" />
        <rect x="268" y="276" width="400" height="20" rx="10" fill="#001836" />
        <rect x="268" y="324" width="250" height="20" rx="10" fill="#001836" />
      </svg>
    } />
  );
}

/** The rings behind Super's screens. */
const rings = (
  <svg viewBox="0 0 1200 680" fill="none" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
    <circle cx="1040" cy="60" r="190" stroke="#ffae00" strokeWidth="86" />
    <circle cx="700" cy="-30" r="150" stroke="#f6420c" strokeWidth="70" />
    <circle cx="1040" cy="60" r="66" fill="#1e2a2a" />
  </svg>
);

export function FourMonths() {
  return <Poster inline background="#ff8a1f" color="#1e2a2a" text="The MVP launched within 4 months." more="A super fast turnaround from the initial research." art={rings} />;
}

export function OneLine() {
  return <Poster inline background="#ff8a1f" color="#1e2a2a" text="“Just one line of code”" more="All major platforms were included in the MVP." art={rings} />;
}

/** Xertilox: the face scan, and the colours of its wallets. */
export function VerifyOnce() {
  return (
    <Poster inline background="#25f5e4" color="#000" text="Verify once, reuse anywhere." more="The app shipped publicly on both app stores." art={
      <svg viewBox="0 0 1200 680" fill="none" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
        <circle cx="620" cy="140" r="64" fill="#000" />
        <path d="M592 142l20 20 38-42" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M700 140h90M700 140c60 0 60-84 120-84M700 140c60 0 60 84 120 84" stroke="#000" strokeWidth="5" />
        <circle cx="872" cy="56" r="44" fill="#f0a93b" /><circle cx="846" cy="140" r="44" fill="#fff" /><circle cx="872" cy="224" r="44" fill="#8f8fd8" />
        <circle cx="1040" cy="140" r="96" stroke="#000" strokeWidth="8" strokeDasharray="4 20" strokeLinecap="round" />
        <circle cx="1040" cy="140" r="60" fill="#e4f05a" />
      </svg>
    } />
  );
}
