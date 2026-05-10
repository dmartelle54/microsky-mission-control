'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, type StatusResponse, type SessionInfo } from '@/lib/api';
import { timeAgo, fmtTokens, fmtCost } from '@/lib/utils';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  MessageSquare,
  Wrench,
  ZapOff,
  Zap,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span
      className={`inline-block w-1.5 h-1.5 rounded-full ${ok ? 'bg-green-400 animate-pulse-dot' : 'bg-red-400'}`}
    />
  );
}

function StatCard({
  label,
  value,
  sub,
  href,
}: {
  label: string;
  value: string | number;
  sub?: string;
  href?: string;
}) {
  const inner = (
    <div
      className="p-5 rounded border transition-opacity hover:opacity-90 cursor-pointer"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
    >
      <p
        className="text-[0.62rem] tracking-[0.15em] uppercase mb-3"
        style={{ color: 'rgba(255,255,255,0.4)' }}
      >
        {label}
      </p>
      <p className="text-2xl font-bold tabular-nums leading-none" style={{ color: 'var(--midground)' }}>
        {value}
      </p>
      {sub && (
        <p className="mt-2 text-[0.68rem] opacity-50 truncate">{sub}</p>
      )}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function PlatformRow({ name, state }: { name: string; state: string }) {
  const ok = state === 'running' || state === 'connected' || state === 'authenticated';
  return (
    <div className="flex items-center justify-between py-2 border-b last:border-b-0" style={{ borderColor: 'var(--border)' }}>
      <div className="flex items-center gap-2">
        <StatusDot ok={ok} />
        <span className="text-[0.78rem] tracking-wider uppercase opacity-80">{name}</span>
      </div>
      <span className={`text-[0.68rem] uppercase tracking-wider ${ok ? 'text-green-400' : 'text-red-400'}`}>
        {state}
      </span>
    </div>
  );
}

function SessionRow({ session }: { session: SessionInfo }) {
  return (
    <div
      className="flex items-center gap-4 py-2.5 border-b last:border-b-0 group hover:opacity-80 transition-opacity"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`inline-block w-1.5 h-1.5 rounded-full ${session.is_active ? 'bg-green-400 animate-pulse-dot' : 'bg-white/20'}`}
        />
        <span className="text-[0.62rem] opacity-40 tabular-nums">{session.source ?? 'cli'}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[0.78rem] truncate opacity-90">
          {session.title ?? session.preview ?? session.id}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-[0.65rem] tabular-nums opacity-40">{timeAgo(session.last_active)}</p>
        <p className="text-[0.62rem] tabular-nums opacity-30">
          {session.message_count}msg · {fmtTokens(session.input_tokens + session.output_tokens)} tok
        </p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [s, sess] = await Promise.all([
          api.getStatus(),
          api.getSessions(5, 0),
        ]);
        setStatus(s);
        setSessions(sess.sessions);
      } catch (e) {
        setError(`Could not connect to Hermes at ${process.env.NEXT_PUBLIC_HERMES_URL ?? 'http://localhost:7860'}. Set NEXT_PUBLIC_HERMES_URL to point at your instance.`);
      } finally {
        setLoading(false);
      }
    }
    load();
    const t = setInterval(load, 15_000);
    return () => clearInterval(t);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 opacity-50">
        <span className="animate-spin-slow text-sm">⊙</span>
        <span className="text-[0.78rem] tracking-wider">Connecting…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="p-5 rounded border"
        style={{ background: 'var(--bg-surface)', borderColor: 'rgba(248,113,113,0.3)' }}
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          <div>
            <p className="text-[0.78rem] font-semibold text-red-400 mb-1">Connection Error</p>
            <p className="text-[0.72rem] opacity-70">{error}</p>
            <p className="mt-3 text-[0.68rem] opacity-50">
              This is a Hermes Dashboard clone. It requires a running Hermes Agent instance to display live data.
              Set the <code className="bg-white/10 px-1 rounded">NEXT_PUBLIC_HERMES_URL</code> environment variable in your .env.local file.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const platforms = Object.entries(status?.gateway_platforms ?? {});

  return (
    <div className="space-y-8">
      {/* Top-level stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Active Sessions"
          value={status?.active_sessions ?? 0}
          sub={`${sessions.filter(s => s.is_active).length} live`}
          href="/sessions"
        />
        <StatCard
          label="Gateway"
          value={status?.gateway_running ? 'Running' : 'Stopped'}
          sub={status?.gateway_state ?? '—'}
        />
        <StatCard
          label="Version"
          value={status?.version ?? '—'}
          sub={status?.release_date ?? ''}
        />
        <StatCard
          label="Platforms"
          value={platforms.length}
          sub={`${platforms.filter(([, p]) => p.state === 'running' || p.state === 'connected').length} connected`}
        />
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sessions */}
        <div
          className="rounded border"
          style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
        >
          <div
            className="flex items-center justify-between px-5 py-3 border-b"
            style={{ borderColor: 'var(--border)' }}
          >
            <span className="text-[0.68rem] tracking-[0.15em] uppercase opacity-50">
              Recent Sessions
            </span>
            <Link
              href="/sessions"
              className="flex items-center gap-1 text-[0.65rem] tracking-[0.12em] uppercase opacity-50 hover:opacity-90 transition-opacity"
            >
              View All
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="px-5 py-1">
            {sessions.length === 0 ? (
              <p className="py-6 text-center text-[0.72rem] opacity-40">No sessions yet</p>
            ) : (
              sessions.map(s => <SessionRow key={s.id} session={s} />)
            )}
          </div>
        </div>

        {/* Platforms & Status */}
        <div
          className="rounded border"
          style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
        >
          <div
            className="flex items-center gap-2 px-5 py-3 border-b"
            style={{ borderColor: 'var(--border)' }}
          >
            <StatusDot ok={status?.gateway_running ?? false} />
            <span className="text-[0.68rem] tracking-[0.15em] uppercase opacity-50">
              Gateway Platforms
            </span>
          </div>
          <div className="px-5 py-1">
            {platforms.length === 0 ? (
              <p className="py-6 text-center text-[0.72rem] opacity-40">No platforms configured</p>
            ) : (
              platforms.map(([name, p]) => (
                <PlatformRow key={name} name={name} state={p.state} />
              ))
            )}
          </div>

          {/* Config path */}
          {status?.config_path && (
            <div className="px-5 py-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <p className="text-[0.62rem] opacity-30 truncate font-mono">
                {status.config_path}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: '/analytics', label: 'Usage Analytics' },
          { href: '/cron', label: 'Scheduled Jobs' },
          { href: '/skills', label: 'Skills & Toolsets' },
          { href: '/env', label: 'API Keys' },
        ].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center justify-between px-4 py-3 rounded border transition-opacity hover:opacity-80"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border)' }}
          >
            <span className="text-[0.72rem] tracking-[0.08em] uppercase opacity-70">{label}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-30" />
          </Link>
        ))}
      </div>
    </div>
  );
}
