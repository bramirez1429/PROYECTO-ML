import {
  BarChart3,
  Boxes,
  CircleHelp,
  LayoutDashboard,
  PackageOpen,
  type LucideIcon,
} from 'lucide-react';

export type NavigationItem = { href: string; label: string; icon: LucideIcon };

export const navigationItems: NavigationItem[] = [
  { href: '/dashboard', label: 'Inicio', icon: LayoutDashboard },
  { href: '/dashboard/products', label: 'Productos', icon: PackageOpen },
  { href: '/dashboard/orders', label: 'Pedidos', icon: Boxes },
  { href: '/dashboard/questions', label: 'Preguntas', icon: CircleHelp },
  { href: '/dashboard/metrics', label: 'Métricas', icon: BarChart3 },
];
