import { Drawing, Poster } from './Story';
import styles from './Story.module.css';

// Every colour is taken from Freemarket's own artwork.
const navy = '#00246c';
const lilac = '#bda5ff';
const teal = '#12cfcf';

const checks = [
  'Every PR was scanned by CodeQL',
  'Every Claude skill, mine included, was scanned for prompt injection and data exfiltration',
  'Claude worked to engineering’s own rules',
  'Every commit named the model that helped write it and was tied to a ticket',
];

export function Controls() {
  return (
    <Drawing background={navy} inline title="The design repo had the same controls as the rest of engineering">
      <ul className={styles.cards}>
        {checks.map((text) => (
          <li key={text}>
            <svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill={teal} /><path d="M8 14.5l4 4 8-9" fill="none" stroke={navy} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </Drawing>
  );
}

/** The canvas tools changed; the repo ran the whole way through. */
export function CanvasTools() {
  return (
    <Drawing background={navy} inline>
      <svg className={`${styles.svg} ${styles.svgWide}`} viewBox="0 0 1072 522" role="img" aria-label="The canvas moved from Figma to Claude Design to Claude artefacts, with ideas going out to it and back. The design itself always happened in the repo.">
      <text x="0" y="30" fontSize="32" fontWeight="600" fill="#fff" textAnchor="start">The canvas changed over the project</text>
      <rect x="0.0" y="66" width="341.3333333333333" height="104" rx="52" fill="#bda5ff" />
      <text x="170.66666666666666" y="129" fontSize="32" fontWeight="600" fill="#00246c" textAnchor="middle">Figma</text>
      <path d="M122.88 300V192" stroke="#7f9be0" strokeWidth="3" fill="none" />
      <path d="M113.88 198L122.88 186L131.88 198" fill="none" stroke="#7f9be0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M218.45333333333332 186V294" stroke="#7f9be0" strokeWidth="3" fill="none" />
      <path d="M209.45333333333332 288L218.45333333333332 300L227.45333333333332 288" fill="none" stroke="#7f9be0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="365.3333333333333" y="66" width="341.3333333333333" height="104" rx="52" fill="#c632bf" />
      <text x="536.0" y="129" fontSize="32" fontWeight="600" fill="#fff" textAnchor="middle">Claude Design</text>
      <path d="M488.2133333333333 300V192" stroke="#7f9be0" strokeWidth="3" fill="none" />
      <path d="M479.2133333333333 198L488.2133333333333 186L497.2133333333333 198" fill="none" stroke="#7f9be0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M583.7866666666666 186V294" stroke="#7f9be0" strokeWidth="3" fill="none" />
      <path d="M574.7866666666666 288L583.7866666666666 300L592.7866666666666 288" fill="none" stroke="#7f9be0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="730.6666666666666" y="66" width="341.3333333333333" height="104" rx="52" fill="#12cfcf" />
      <text x="901.3333333333333" y="129" fontSize="32" fontWeight="600" fill="#00246c" textAnchor="middle">Claude artefacts</text>
      <path d="M853.5466666666666 300V192" stroke="#7f9be0" strokeWidth="3" fill="none" />
      <path d="M844.5466666666666 198L853.5466666666666 186L862.5466666666666 198" fill="none" stroke="#7f9be0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M949.1199999999999 186V294" stroke="#7f9be0" strokeWidth="3" fill="none" />
      <path d="M940.1199999999999 288L949.1199999999999 300L958.1199999999999 288" fill="none" stroke="#7f9be0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="0" y="316" width="1072" height="136" rx="68" fill="#fff" />
      <text x="536.0" y="400" fontSize="46" fontWeight="600" fill="#00246c" textAnchor="middle">The repo</text>
      <text x="0" y="512" fontSize="32" fontWeight="600" fill="#fff" textAnchor="start">The design itself always happened here</text>
      
    </svg>
      <svg className={`${styles.svg} ${styles.svgPhone}`} viewBox="0 0 314 380" role="img" aria-label="The canvas moved from Figma to Claude Design to Claude artefacts. The design always happened in the repo.">
      <text x="0" y="22" fontSize="20" fontWeight="600" fill="#fff" textAnchor="start">The canvas changed</text>
      <rect x="0" y="44" width="274" height="54" rx="27" fill="#bda5ff" />
      <text x="24" y="78" fontSize="19" fontWeight="600" fill="#00246c" textAnchor="start">Figma</text>
      <rect x="20" y="110" width="274" height="54" rx="27" fill="#c632bf" />
      <text x="44" y="144" fontSize="19" fontWeight="600" fill="#fff" textAnchor="start">Claude Design</text>
      <rect x="40" y="176" width="274" height="54" rx="27" fill="#12cfcf" />
      <text x="64" y="210" fontSize="19" fontWeight="600" fill="#00246c" textAnchor="start">Claude artefacts</text>
      <text x="0" y="290" fontSize="20" fontWeight="600" fill="#fff" textAnchor="start">The design happened here</text>
      <rect x="0" y="308" width="314" height="70" rx="35" fill="#fff" />
      <text x="26" y="351" fontSize="22" fontWeight="600" fill="#00246c" textAnchor="start">The repo</text>
      
    </svg>
    </Drawing>
  );
}

const contents = [
  { name: 'The preview link', color: teal, icon: <path d="M17 17h22v22H17zM17 25h22" stroke={navy} strokeWidth="3" strokeLinejoin="round" /> },
  { name: 'The Storybook catalogue', color: lilac, icon: <path d="M16 16h10v10H16zM16 30h10v10H16zM30 16h10v10H30zM30 30h10v10H30z" fill={navy} stroke={navy} strokeLinejoin="round" /> },
  { name: 'The journeys doc', color: '#c632bf', icon: <path d="M14 35h10V21h8v14h10" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> },
];

export function InEveryPR() {
  return (
    <Drawing background={navy} inline title="What engineers got in every design PR">
      <ul className={`${styles.cards} ${styles.three}`}>
        {contents.map(({ name, color, icon }) => (
          <li key={name}>
            <svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><circle cx="28" cy="28" r="28" fill={color} />{icon}</svg>
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </Drawing>
  );
}

export function Craft() {
  return <Poster inline background="#b52bb0" color="#fff" text="I stay in control of the craft." more="Every design decision is still mine." art={
    <svg viewBox="0 0 1200 680" preserveAspectRatio="xMaxYMin slice" fill="none" aria-hidden="true">
      <path d="M700 70L980 190" stroke="#d679d2" strokeWidth="2" />
      <path d="M1150 60L980 190" stroke="#d679d2" strokeWidth="2" />
      <path d="M1150 60L700 70" stroke="#d679d2" strokeWidth="2" />
      <path d="M620 250L980 190" stroke="#d679d2" strokeWidth="2" />
      <path d="M620 250L700 70" stroke="#d679d2" strokeWidth="2" />
      <path d="M1180 420L980 190" stroke="#d679d2" strokeWidth="2" />
      <path d="M1180 420L1150 60" stroke="#d679d2" strokeWidth="2" />
      <path d="M420 80L700 70" stroke="#d679d2" strokeWidth="2" />
      <path d="M420 80L620 250" stroke="#d679d2" strokeWidth="2" />
      <circle cx="980" cy="190" r="130" fill="#bda5ff" />
      <circle cx="700" cy="70" r="22" fill="#fff" />
      <circle cx="1150" cy="60" r="30" fill="#00246c" />
      <circle cx="620" cy="250" r="12" fill="#12cfcf" />
      <circle cx="1180" cy="420" r="24" fill="#bda5ff" />
      <circle cx="420" cy="80" r="14" fill="#fff" />
      
    </svg>
  } />;
}

export function WholeTeam() {
  return <Poster inline background={teal} color={navy} text="The whole product team worked this way" more="The three designers, the BAs and the FE engineers." art={
    <svg viewBox="0 0 1200 680" preserveAspectRatio="xMaxYMin slice" fill="none" aria-hidden="true">
      <path d="M780 80L1060 130" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M900 280L1060 130" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M900 280L780 80" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M600 150L1060 130" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M600 150L780 80" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M600 150L900 280" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M1160 370L1060 130" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M1160 370L780 80" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M1160 370L900 280" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M440 60L780 80" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M440 60L900 280" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M440 60L600 150" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M700 300L1060 130" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M700 300L780 80" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M700 300L900 280" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M700 300L600 150" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M700 300L1160 370" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M700 300L440 60" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M250 120L600 150" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M250 120L440 60" stroke="#0aa9ad" strokeWidth="2" />
      <path d="M250 120L700 300" stroke="#0aa9ad" strokeWidth="2" />
      <circle cx="1060" cy="130" r="96" fill="#00246c" />
      <circle cx="780" cy="80" r="30" fill="#fff" />
      <circle cx="900" cy="280" r="46" fill="#b52bb0" />
      <circle cx="600" cy="150" r="18" fill="#bda5ff" />
      <circle cx="1160" cy="370" r="22" fill="#00246c" />
      <circle cx="440" cy="60" r="26" fill="#fff" />
      <circle cx="700" cy="300" r="12" fill="#b52bb0" />
      <circle cx="250" cy="120" r="14" fill="#bda5ff" />
      
    </svg>
  } />;
}
