'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState, type KeyboardEvent } from 'react';
import { LogoGhost } from './LogoGhost';
import styles from './SiteHeader.module.css';

const links = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/work' },
  { label: 'Lab', href: '/lab' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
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
    <>
      {/* Before the header, so the header is always on top. */}
      <div className={styles.barCover} aria-hidden="true" />
      <header className={styles.header} onKeyDown={closeOnEscape}>
        <Link className={styles.logo} href="/" aria-label="Alex Conner, home">
          <LogoGhost />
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
          {links.map(({ label, href }) => {
            const current = pathname === href ? 'page' : pathname.startsWith(`${href}/`) ? 'true' : undefined;
            return (
              <Link key={label} href={href} data-label={label} aria-current={current} onClick={() => setOpen(false)}>
                {label}
              </Link>
            );
          })}
        </nav>
        {/^\/(work|lab)\/.+/.test(pathname) && <span className={styles.progress} aria-hidden="true" />}
      </header>
    </>
  );
}
