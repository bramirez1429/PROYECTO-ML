'use client';

import { Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { navigationItems } from '../../config/navigation';
import { commonText } from '../../config/common';
import UserAvatar from './user-avatar';

type HeaderProps = { name: string | null; username: string | null; onMenu: () => void };

export default function Header({ name, username, onMenu }: HeaderProps) {
  const pathname = usePathname();
  const title =
    navigationItems.find((item) => item.href === pathname)?.label ??
    navigationItems
      .filter((item) => item.href !== '/dashboard')
      .find((item) => pathname.startsWith(item.href))?.label ??
    'Inicio';
  return (
    <header className="dashboard-header">
      <button className="menu-button" aria-label="Abrir navegación" onClick={onMenu}>
        <Menu size={22} />
      </button>
      <h1>{title}</h1>
      <div className="user-summary">
        <span>{name || username || commonText.unknownUser}</span>
        <UserAvatar name={name} username={username} />
      </div>
    </header>
  );
}
