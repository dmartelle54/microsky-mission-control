'use client';

import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';

const PAGE_TITLES: Record<string, string> = {
  '/sessions': 'Sessions',
  '/analytics': 'Analytics',
  '/models': 'Models',
  '/logs': 'Logs',
  '/cron': 'Cron Jobs',
  '/skills': 'Skills',
  '/profiles': 'Profiles',
  '/config': 'Config',
  '/env': 'Environment Keys',
};

export default function PageHeader() {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? 'Dashboard';

  return (
    <div
      className="flex items-center gap-3 pb-4 mb-6 border-b shrink-0"
      style={{ borderColor: 'var(--border)' }}
    >
      <h1
        className="text-[0.9rem] font-semibold tracking-[0.12em] uppercase"
        style={{ color: 'var(--midground)' }}
      >
        {title}
      </h1>
    </div>
  );
}
