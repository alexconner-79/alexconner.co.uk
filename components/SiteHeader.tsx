'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState, type KeyboardEvent } from 'react';
import { Ghost } from './Ghost';
import styles from './SiteHeader.module.css';

// Work and Lab point at the homepage previews until their landing pages are built.
// The header lines up with the content below it.
const widths: Record<string, string> = { '/': '1280px', '/contact': '1320px' };

const links = [
  { label: 'Work', href: '/#work', section: '/work' },
  { label: 'Lab', href: '/#lab', section: '/lab' },
  { label: 'About', href: '/about', section: '/about' },
  { label: 'Contact', href: '/contact', section: '/contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open) return;
    setOpen(false);
    button.current?.focus();
  }

  return (
    <header className={styles.header} style={{ maxWidth: widths[pathname] }} onKeyDown={closeOnEscape}>
      <Link className={styles.logo} href="/" aria-label="Alex Conner, home">
        <Ghost />
      </Link>
      <button
        ref={button}
        className={styles.menu}
        type="button"
        aria-label={open ? 'Close menu' : 'Menu'}
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen(!open)}
      >
        <svg width="24" height="18" viewBox="0 0 24 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d={open ? 'M4 1l16 16M20 1L4 17' : 'M1 1h22M1 9h22M1 17h22'} />
        </svg>
      </button>
      <nav id="site-nav" className={styles.nav} data-open={open || undefined} aria-label="Main">
        {links.map(({ label, href, section }) => {
          const current = pathname === section ? 'page' : pathname.startsWith(`${section}/`) ? 'true' : undefined;
          return (
            <Link key={label} href={href} aria-current={current} onClick={() => setOpen(false)}>
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
