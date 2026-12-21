'use client';

import { X } from 'lucide-react';
import LogoutButton from '../logout-button';
import NavigationItems from './navigation-items';
import { commonText } from '../../config/common';

type SidebarProps = { open: boolean; onClose: () => void };

export default function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      <button
        className={`sidebar-backdrop${open ? ' visible' : ''}`}
        aria-label="Cerrar navegación"
        onClick={onClose}
        tabIndex={open ? 0 : -1}
      />
      <aside className={`sidebar${open ? ' open' : ''}`} aria-label="Navegación principal">
        <div className="sidebar-top">
          <span className="app-mark">{commonText.appName}</span>
          <button className="sidebar-close" aria-label="Cerrar navegación" onClick={onClose}>
            <X size={22} />
          </button>
        </div>
        <NavigationItems onNavigate={onClose} />
        <div className="sidebar-footer">
          <LogoutButton />
        </div>
      </aside>
    </>
  );
}
