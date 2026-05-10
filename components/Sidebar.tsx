'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  MessageSquare,
  BarChart3,
  Cpu,
  FileText,
  Clock,
  Package,
  Users,
  Settings,
  Key,
} from 'lucide-react';

const NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/sessions', label: 'Sessions', icon: MessageSquare },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/models', label: 'Models', icon: Cpu },
  { href: '/logs', label: 'Logs', icon: FileText },
  { href: '/cron', label: 'Cron Jobs', icon: Clock },
  { href: '/skills', label: 'Skills', icon: Package },
  { href: '/profiles', label: 'Profiles', icon: Users },
  { href: '/config', label: 'Config', icon: Settings },
  { href: '/env', label: 'API Keys', icon: Key },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <nav
      className="flex flex-col h-full shrink-0 border-r overflow-y-auto"
      style={{
        width: 'var(--sidebar-width)',
        background: 'var(--bg-surface)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Logo / branding */}
      <div
        className="px-5 py-5 border-b shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2.5">
          {/* Hermes lightning bolt */}
          <svg
            viewBox="0 0 16 20"
            className="w-4 h-5 shrink-0"
            style={{ fill: 'var(--midground)' }}
          >
            <path d="M9 0L0 11h7l-2 9 9-12H7z" />
          </svg>
          <div>
            <p
              className="text-[0.72rem] font-bold tracking-[0.15em] uppercase leading-none"
              style={{ color: 'var(--midground)' }}
            >
              Hermes
            </p>
            <p className="text-[0.55rem] tracking-[0.1em] uppercase opacity-40 mt-0.5">
              Mission Control
            </p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <div className="flex-1 px-2.5 py-4 space-y-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`sidebar-link ${active ? 'active' : ''}`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>

      {/* Footer */}
      <div
        className="px-4 py-3 border-t shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <p className="text-[0.55rem] tracking-[0.08em] uppercase opacity-25">
          MicroSky Managed Services
        </p>
      </div>
    </nav>
  );
}
