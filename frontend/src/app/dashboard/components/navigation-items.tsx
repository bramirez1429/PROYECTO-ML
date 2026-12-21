'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { navigationItems } from '../../config/navigation';

type NavigationItemsProps = { onNavigate?: () => void };

export default function NavigationItems({ onNavigate }: NavigationItemsProps) {
  const pathname = usePathname();
  return (
    <nav className="sidebar-nav" aria-label="Navegación del panel">
      {navigationItems.map(({ href, label, icon: Icon }) => {
        const active = href === '/dashboard' ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            className={`nav-item${active ? ' active' : ''}`}
            href={href}
            key={href}
            onClick={onNavigate}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
