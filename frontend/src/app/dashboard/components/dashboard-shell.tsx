'use client';

import { useEffect, useState } from 'react';
import type { CurrentUser } from '../../lib/auth';
import Header from './header';
import Sidebar from './sidebar';

export default function DashboardShell({
  user,
  children,
}: {
  user: CurrentUser;
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  return (
    <div className="dashboard-shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="dashboard-main">
        <Header name={user.name} username={user.username} onMenu={() => setMenuOpen(true)} />
        <div className="dashboard-content">{children}</div>
      </main>
    </div>
  );
}

