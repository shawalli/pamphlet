'use client';

import Link from 'next/link';
import { useEffect } from 'react';

import { signOutAction } from '#/app/actions/session';

type Theme = 'light' | 'dark' | 'auto';

function initials(name: string) {
  return name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
}

export function AppFrame({ children, email, name, image, alertCount = 0 }: { children: React.ReactNode; email: string; name?: string | null; image?: string | null; alertCount?: number }) {
  useEffect(() => {
    const saved = window.localStorage.getItem('pamphlet-theme') as Theme | null;
    const next = saved === 'light' || saved === 'dark' || saved === 'auto' ? saved : 'auto';
    document.documentElement.dataset.theme = next;
  }, []);
  function cycleTheme() {
    const current = document.documentElement.dataset.theme as Theme | undefined;
    const next: Theme = current === 'light' ? 'dark' : current === 'dark' ? 'auto' : 'light';
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem('pamphlet-theme', next);
  }
  const displayName = name || email;
  return <div className="app-frame">
    <header className="app-header">
      <Link className="wordmark" href="/">Pamphlet</Link>
      <nav aria-label="Primary navigation"><Link href="/">Home</Link><Link href="/app/deal-me-in">Deal Me In</Link></nav>
      <div className="header-actions">
        <Link aria-label={`Alerts${alertCount ? ` (${alertCount})` : ''}`} className="icon-button bell" href="/alerts"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2a1.65 1.65 0 1 1 0 3.3 1.65 1.65 0 0 1 0-3.3Zm0 2.9c-4 0-6.5 3.1-6.5 7.1v3.35c0 1.52-.3 2.7-.94 3.43-.48.54-.77 1.23-.77 1.97 0 .86.7 1.55 1.55 1.55h13.32c.86 0 1.55-.7 1.55-1.55 0-.74-.29-1.43-.77-1.97-.64-.73-.94-1.9-.94-3.43V12.2c0-4-2.5-7.1-6.5-7.1Z" /></svg>{alertCount > 0 && <span className="badge">{alertCount > 99 ? '99+' : alertCount}</span>}</Link>
        <details className="profile-menu"><summary aria-label="Account menu" className="avatar">{image ? <img alt="" src={image} /> : initials(displayName)}</summary><div className="menu-card">
          <p className="menu-identity"><strong>{displayName}</strong></p>
          <button aria-label="Cycle theme: Light, Dark, Auto" className="menu-theme-toggle" onClick={cycleTheme} title="Cycle theme: Light, Dark, Auto" type="button"><span aria-hidden="true" className="theme-toggle-thumb" /><svg aria-hidden="true" className="theme-icon theme-icon--light" viewBox="0 0 360 360"><g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="31.878"><circle cx="180" cy="180" r="73.8451" strokeWidth="27.075" /><path d="M180 21.46v42.31M292.1 67.9l-29.91 29.91M329.2 180h-32.97M285.5 285.5l-23.31-23.31M180 338.54v-42.31M74.5 285.5l23.31-23.31M30.8 180h32.97M67.9 67.9l29.91 29.91" /></g></svg><svg aria-hidden="true" className="theme-icon theme-icon--dark" viewBox="0 0 218 221"><path fill="currentColor" d="M120 10C63 11 17 56 17 110c0 55 43 100 97 100 42 0 78-27 96-64 3-6-4-9-8-4-15 17-42 23-69 14-33-11-53-40-53-73 0-29 15-54 40-67 8-4 7-7 0-6Z" /><path fill="currentColor" d="M132 47c-1 11-5 17-15 21 10 3 14 10 15 21 3-11 7-18 17-21-10-4-14-10-17-21ZM181 62c-2 12-8 19-23 24 15 3 21 11 23 24 3-13 9-21 24-24-15-5-21-12-24-24Z" /></svg><svg aria-hidden="true" className="theme-icon theme-icon--auto" viewBox="-19.5 7 287 278"><g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="26.6240333332"><path d="M34.63 56.63 58.48 80.48M124 19.6v33.74m89.37 3.29-23.85 23.85M242.96 146h-26.3m-8.55 84.11-18.59-18.59" /></g><path fill="currentColor" fillRule="evenodd" d="M124 76.336a69.664 69.664 0 1 0 0 139.328 69.664 69.664 0 0 0 0-139.328Zm11.939 19.825a37.9 37.9 0 1 1 0 75.799 37.9 37.9 0 0 1 0-75.799Z" /></svg></button>
          <Link href="/settings">Settings</Link>
          <form action={signOutAction}><button className="menu-logout" type="submit">Log out</button></form>
        </div></details>
      </div>
    </header>
    {children}
  </div>;
}
