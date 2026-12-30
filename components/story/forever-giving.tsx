import styles from './forever-giving.module.css';

const principles = [
  { title: 'Rules before screens', text: 'The platform’s allowed behaviour is written down as one source of truth, before any flow is designed.' },
  { title: 'Design-in-code survives handover', text: 'The design system lives in the repo as documented React, so the team inherits a codebase, not a spec.' },
  { title: 'Design for the exceptions', text: <>The graceful fallback is the real work: the case that can’t be <span className={styles.keep}>auto-verified</span> gets a human, not a dead end.</> },
];

export function Principles() {
  return (
    <div className={`${styles.panel} ${styles.principles}`}>
      <ol className={styles.steps}>
        {principles.map(({ title, text }, i) => (
          <li key={title}><b aria-hidden="true">0{i + 1}</b><div><strong>{title}</strong>{text}</div></li>
        ))}
      </ol>
    </div>
  );
}

const always = { is: 'always', text: 'Always checked' };
const maybe = { is: 'maybe', text: 'Conditional' };
const fallback = { is: 'person', text: 'Fallback' };
const flagged = { is: 'maybe', text: 'If flagged' };

const columns = ['Charity Commission', 'Companies House', 'FCA Mutuals Register', 'Manual review'];

/** One status for each column. Keep it in step with the list and the code sample on the page. */
const groups = [
  { title: 'Standard registration paths', rows: [
    { name: 'Charitable Incorporated Organisation', id: 'Charity number', cells: [always, null, null, null] },
    { name: 'Statutory charity', id: 'Company number', cells: [null, always, null, flagged] },
  ] },
  { title: 'Dual-regulated', rows: [
    { name: 'Registered society charity', id: 'Charity number', cells: [always, null, always, null] },
    { name: 'Charitable company limited by guarantee', id: 'Charity and company number', cells: [always, always, null, null] },
  ] },
  { title: 'Conditional and exception logic', rows: [
    { name: 'Trust', id: 'Charity number or none', cells: [maybe, null, null, fallback] },
    { name: 'Unincorporated association', id: 'Charity number or none', cells: [maybe, null, null, fallback] },
    { name: 'Royal Charter charity', id: 'Either, both or neither', cells: [maybe, maybe, null, fallback] },
    { name: 'Exempt charity', id: 'Either, both or neither', cells: [maybe, maybe, null, fallback] },
  ] },
];

/** The roles are spelled out because some browsers drop them when a table is laid out as cards. */
export function DecisionMatrix() {
  return (
    <div className={styles.panel}>
      <table className={styles.matrix} role="table" aria-label="KYB Decision Matrix: how each legal entity type is verified">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">Legal entity type</th>
            {columns.map((name) => <th key={name} role="columnheader" scope="col">{name}</th>)}
          </tr>
        </thead>
        {groups.map(({ title, rows }) => (
          <tbody key={title} role="rowgroup">
            <tr role="row"><th role="rowheader" scope="rowgroup" colSpan={5} className={styles.group}><span>{title}</span></th></tr>
            {rows.map(({ name, id, cells }) => (
              <tr key={name} role="row">
                <th role="rowheader" scope="row"><span className={styles.name}>{name}</span>ID: {id}</th>
                {cells.map((cell, i) => (
                  <td key={columns[i]} role="cell" data-none={cell ? undefined : ''}>
                    {cell ? (
                      <><span className={styles.register} aria-hidden="true">{columns[i]}</span><span className={styles.status} data-is={cell.is}>{cell.text}</span></>
                    ) : <span className={styles.none}><span className="sr-only">Not used</span></span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

const line = { fill: 'none', stroke: '#fff', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function Arrow() {
  return <svg className={styles.arrow} viewBox="0 0 22 22" aria-hidden="true" {...line}><path d="M2 11h17M12 4l7 7-7 7" /></svg>;
}

/** Joins the boxes on desktop. The three rows of registers are centred at 64, 208 and 352. */
function Fan({ d }: { d: string }) {
  return <svg className={styles.fan} viewBox="0 0 48 416" aria-hidden="true" {...line}><path d={d} /></svg>;
}

export function VerificationEngine() {
  const head = (y: number) => `M35 ${y - 6}l7 6-7 6`;
  return (
    <figure className={styles.panel}>
      <figcaption>
        <p className={styles.title}>The verification engine</p>
        <p>Extracted columns give the reviewer a clean summary; the full response stays underneath for audit.</p>
      </figcaption>
      <div className={styles.engine}>
        <div className={styles.box}><strong>Verification path</strong>Decides which registers run</div>
        <Arrow />
        <Fan d={`M4 208H42M4 208C24 208 14 64 32 64H42M4 208C24 208 14 352 32 352H42${head(64)}${head(208)}${head(352)}`} />
        <ul className={styles.registers}>
          {columns.slice(0, 3).map((name) => (
            <li key={name} className={styles.box}><strong>{name}</strong><span>Government register, <span className={styles.keep}>server-side call</span></span></li>
          ))}
        </ul>
        <Arrow />
        <Fan d={[64, 208, 352].map((y) => `M6 ${y}H42${head(y)}`).join('')} />
        <div className={styles.box}><strong>Snapshot tables, one per register</strong><span>Raw payload (JSON)</span><span>Extracted columns: name, status, address, trustees</span></div>
        <Arrow />
        <Fan d={`M6 97H42${head(97)}`} />
        <div className={styles.last}>
          <div className={styles.box} data-is="cache"><strong>Short cache</strong>Avoids re-hitting the registers</div>
          <Arrow />
          <div className={styles.box} data-is="admin"><strong>FG Admin</strong>Reviewer</div>
        </div>
      </div>
    </figure>
  );
}
