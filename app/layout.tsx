import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';
import PageHeader from '@/components/PageHeader';

export const metadata: Metadata = {
  title: 'Hermes Mission Control — MicroSky',
  description: 'MicroSky AI Mission Control — Hermes Agent Dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex h-dvh overflow-hidden" style={{ background: 'var(--bg-base)', color: 'var(--midground)' }}>
        <Sidebar />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <main className="flex-1 overflow-y-auto px-8 pt-8 pb-10 min-w-0">
            <PageHeader />
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
