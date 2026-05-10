'use client';

import { useEffect, useState, useCallback } from 'react';
import { api, type SessionInfo, type SessionMessage } from '@/lib/api';
import { timeAgo, fmtTokens } from '@/lib/utils';
import {
  MessageSquare, Search, Trash2, ChevronDown, ChevronRight,
  Terminal, MessageCircle, Globe, Hash, Clock, X, Cpu
} from 'lucide-react';

const SOURCE_ICON: Record<string, typeof Terminal> = {
  cli: Terminal,
  telegram: MessageCircle,
  discord: Hash,
  whatsapp: Globe,
  cron: Clock,
};

function SourceBadge({ source }: { source: string | null }) {
  const s = source ?? 'cli';
  const Icon = SOURCE_ICON[s] ?? MessageSquare;
  return (
    <span className="flex items-center gap-1 text-[0.62rem] tracking-wider uppercase opacity-50">
      <Icon className="w-3 h-3" />
      {s}
    </span>
  );
}

function StatusDot({ active }: { active: boolean }) {
  return (
    <span
      className={`w-1.5 h-1.5 rounded-full shrink-0 ${active ? 'bg-green-400 animate-pulse-dot' : 'bg-white/20'}`}
    />
  );
}

function SessionDetailPanel({
  sessionId,
  onClose,
}: {
  sessionId: string;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<SessionMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSessionMessages(sessionId)
      .then(r => setMessages(r.messages))
      .finally(() => setLoading(false));
  }, [sessionId]);

  function renderMessage(msg: SessionMessage, idx: number) {
    if (msg.role === 'system') return null;

    const roleColor =
      msg.role === 'user'
        ? 'text-blue-400'
        : msg.role === 'assistant'
        ? 'text-green-400'
        : 'text-yellow-400';

    return (
      <div key={idx} className="py-3 border-b last:border-b-0" style={{ borderColor: 'var(--border)' }}>
        <div className={`text-[0.6rem] tracking-[0.12em] uppercase mb-1.5 ${roleColor} opacity-80`}>
          {msg.role}
          {msg.tool_name && <span className="ml-2 opacity-60">({msg.tool_name})</span>}
        </div>
        {msg.content && (
          <p className="text-[0.75rem] opacity-80 whitespace-pre-wrap break-words leading-relaxed">
            {msg.content.slice(0, 600)}
            {msg.content.length > 600 && <span className="opacity-40">…</span>}
          </p>
        )}
        {msg.tool_calls && msg.tool_calls.length > 0 && (
          <div className="mt-2 space-y-1">
            {msg.tool_calls.map(tc => (
              <div key={tc.id} className="bg-white/5 rounded px-3 py-1.5 text-[0.68rem] font-mono opacity-70">
                <span className="text-yellow-400">{tc.function.name}</span>
                <span className="opacity-50 ml-2 truncate block">
                  {tc.function.arguments.slice(0, 100)}…
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col border-l h-full"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)', minWidth: 0 }}
    >
      <div
        className="flex items-center justify-between px-4 py-3 border-b shrink-0"
        style={{ borderColor: 'var(--border)' }}
      >
        <span className="text-[0.65rem] tracking-[0.15em] uppercase opacity-50">Messages</span>
        <button onClick={onClose} className="opacity-40 hover:opacity-80 transition-opacity">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-2 min-h-0">
        {loading ? (
          <p className="text-[0.72rem] opacity-40 py-4 text-center">Loading…</p>
        ) : messages.length === 0 ? (
          <p className="text-[0.72rem] opacity-40 py-4 text-center">No messages</p>
        ) : (
          messages.map((m, i) => renderMessage(m, i))
        )}
      </div>
    </div>
  );
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const limit = 20;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.getSessions(limit, offset);
      setSessions(r.sessions);
      setTotal(r.total);
    } finally {
      setLoading(false);
    }
  }, [offset]);

  useEffect(() => { load(); }, [load]);

  const filteredSessions = sessions.filter(s => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.title?.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      s.source?.toLowerCase().includes(q) ||
      s.model?.toLowerCase().includes(q) ||
      s.preview?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex gap-0 -mx-8 -mt-6 h-[calc(100dvh-3.5rem)]" style={{ minHeight: 0 }}>
      {/* Session list */}
      <div
        className="flex flex-col border-r"
        style={{ width: selected ? '50%' : '100%', minWidth: 0, borderColor: 'var(--border)' }}
      >
        {/* Toolbar */}
        <div className="flex items-center gap-3 px-6 py-3 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 opacity-30" />
            <input
              type="text"
              placeholder="Filter sessions…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-[0.72rem] rounded border bg-transparent outline-none placeholder:opacity-30 focus:border-white/30"
              style={{ borderColor: 'var(--border)', color: 'var(--midground)' }}
            />
          </div>
          <span className="text-[0.62rem] tabular-nums opacity-40">
            {total} total
          </span>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {loading ? (
            <p className="text-center py-8 text-[0.72rem] opacity-40">Loading…</p>
          ) : filteredSessions.length === 0 ? (
            <p className="text-center py-8 text-[0.72rem] opacity-40">No sessions</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr
                  className="border-b text-[0.6rem] tracking-[0.12em] uppercase opacity-40"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <th className="text-left px-6 py-2 font-normal">Session</th>
                  <th className="text-left px-3 py-2 font-normal hidden sm:table-cell">Model</th>
                  <th className="text-right px-3 py-2 font-normal hidden md:table-cell">Tokens</th>
                  <th className="text-right px-3 py-2 font-normal hidden md:table-cell">Msgs</th>
                  <th className="text-right px-6 py-2 font-normal">Time</th>
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map(s => (
                  <tr
                    key={s.id}
                    onClick={() => setSelected(selected === s.id ? null : s.id)}
                    className="border-b cursor-pointer hover:bg-white/5 transition-colors"
                    style={{
                      borderColor: 'var(--border)',
                      background: selected === s.id ? 'rgba(255,255,255,0.04)' : undefined,
                    }}
                  >
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2.5">
                        <StatusDot active={s.is_active} />
                        <div className="min-w-0">
                          <p className="text-[0.75rem] truncate opacity-90">
                            {s.title ?? s.preview ?? s.id.slice(0, 24)}
                          </p>
                          <SourceBadge source={s.source ?? null} />
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 hidden sm:table-cell">
                      <span className="text-[0.65rem] opacity-40 truncate max-w-[140px] block">
                        {s.model?.split('/').pop() ?? '—'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right hidden md:table-cell">
                      <span className="text-[0.65rem] tabular-nums opacity-50">
                        {fmtTokens(s.input_tokens + s.output_tokens)}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right hidden md:table-cell">
                      <span className="text-[0.65rem] tabular-nums opacity-50">
                        {s.message_count}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <span className="text-[0.65rem] tabular-nums opacity-40">
                        {timeAgo(s.last_active)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {total > limit && (
          <div
            className="flex items-center justify-between px-6 py-3 border-t shrink-0 text-[0.68rem]"
            style={{ borderColor: 'var(--border)' }}
          >
            <button
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - limit))}
              className="opacity-60 hover:opacity-90 disabled:opacity-20 transition-opacity"
            >
              ← Prev
            </button>
            <span className="opacity-40">
              {offset + 1}–{Math.min(offset + limit, total)} of {total}
            </span>
            <button
              disabled={offset + limit >= total}
              onClick={() => setOffset(offset + limit)}
              className="opacity-60 hover:opacity-90 disabled:opacity-20 transition-opacity"
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="flex-1 min-w-0 overflow-hidden">
          <SessionDetailPanel sessionId={selected} onClose={() => setSelected(null)} />
        </div>
      )}
    </div>
  );
}
