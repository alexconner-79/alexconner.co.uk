'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './ContactMessage.module.css';

const address = 'conner.alex@gmail.com';

/** Each topic changes how the sentence ends. */
const topics = {
  job: { says: 'a job', lead: 'The role is', hint: 'job title', label: 'Job title' },
  project: { says: 'a project', lead: 'We need help with', hint: 'your product', label: 'What you need help with' },
  lab: { says: 'something in the Lab', lead: 'It’s about', hint: 'Xtal or Resolver', label: 'Which Lab project' },
  other: { says: 'something else', lead: 'It’s about', hint: 'anything you like', label: 'What it’s about' },
};
type Topic = keyof typeof topics;

type FieldProps = { label: string; hint: string; value: string; onChange: (value: string) => void; autoComplete?: string };

/** A text field that is as wide as its words. The hidden copy of the text sets the width. */
function Field({ label, hint, value, onChange, autoComplete = 'off' }: FieldProps) {
  return (
    <span className={styles.field}>
      <span className={styles.size} aria-hidden="true">{value || hint}</span>
      <input type="text" size={1} aria-label={label} placeholder={hint} value={value} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
    </span>
  );
}

/** Writes the first lines of an email with the visitor, for them to copy. Nothing is sent or stored by the site. */
export function ContactMessage() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [topic, setTopic] = useState<Topic>('job');
  const [detail, setDetail] = useState('');
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const { says, lead, hint, label } = topics[topic];

  // Blanks are left out, so a half-filled sentence still reads properly.
  const clean = (text: string) => text.trim().replace(/\.+$/, '');
  const [who, from, about] = [name, company, detail].map(clean);
  const intro = who || from ? `I’m ${[who, from && `from ${from}`].filter(Boolean).join(' ')}. ` : '';
  const message = `Hi Alex,\n\n${intro}I’d like to talk about ${says}.${about ? ` ${lead} ${about}.` : ''}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied('yes');
    } catch {
      setCopied('no');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 2400);
  }

  return (
    <>
      <div className={styles.message} role="group" aria-label="Your message">
        Hi Alex, I’m <Field label="Your name" hint="your name" value={name} onChange={setName} autoComplete="name" /> from{' '}
        <span className={styles.end}><Field label="Your company" hint="your company" value={company} onChange={setCompany} autoComplete="organization" />.</span>{' '}
        I’d like to talk about{' '}
        <span className={styles.end}>
          <span className={`${styles.field} ${styles.choice}`}>
            <span className={styles.size} aria-hidden="true">{says}</span>
            <select aria-label="What you’d like to talk about" value={topic} onChange={(e) => { setTopic(e.target.value as Topic); setDetail(''); }}>
              {Object.entries(topics).map(([key, { says }]) => <option key={key} value={key}>{says}</option>)}
            </select>
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M1 1l7 7 7-7" /></svg>
          </span>.
        </span>{' '}
        {lead}{' '}
        <span className={styles.end}><Field label={label} hint={hint} value={detail} onChange={setDetail} />.</span>
      </div>

      <button className={styles.copy} type="button" onClick={copy}>
        {copied === 'yes' ? 'Copied' : copied === 'no' ? 'Couldn’t copy' : 'Copy message'}
      </button>
      <span className="sr-only" role="status">
        {copied === 'yes' ? 'Message copied' : copied === 'no' ? 'The message couldn’t be copied' : ''}
      </span>

      <p className={styles.send}>Then send it to <a href={`mailto:${address}`}>{address}</a></p>
    </>
  );
}
