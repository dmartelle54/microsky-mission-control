'use client';

import { useEffect, useState } from 'react';
import { api, type AnalyticsResponse } from '@/lib/api';
import { fmtTokens, fmtCost } from '@/lib/utils';

type Period = 7 | 30 | 90;

function StatRow({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b last:border-b-0" style={{ borderColor: 'var(--border)' }}>
      <span className="text-[0.72rem] opacity-60">{label}</span>
      <div className="text-right">
        <span className="text-[0.82rem] font-semibold tabular-nums">{value}</span>
        {sub && <span className="ml-2 text-[0.62rem] opacity-40">{sub}</span>}
      </div>
    </div>
  );
}

function MiniBar({ pct, color = 'bg-white/60' }: { pct: number; color?: string }) {
  return (
    <div className="w-24 h-1.5 rounded-full bg-white/10 overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}

// Simple SVG bar chart (no recharts needed for server components)
function SparkBars({ data, days }: { data: Array<{ day: string; estimated_cost: number; sessions: number }>; days: number }) {
  const last = data.slice(-days);
  const maxCost = Math.max(...last.map(d => d.estimated_cost), 0.001);
  const width = 320;
  const height = 80;
  const barW = Math.floor((width / last.length) * 0.7);
  const gap = width / last.length;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }}>
      {last.map((d, i) => {
        const barH = (d.estimated_cost / maxCost) * (height - 10);
        const x = i * gap + gap / 2 - barW / 2;
        return (
          <rect
            key={d.day}
            x={x}
            y={height - barH}
            width={barW}
            height={barH}
            rx={2}
            className="fill-white/30 hover:fill-white/60 transition-all cursor-pointer"
          />
        );
      })}
    </svg>
  );
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>(30);
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    api.getAnalytics(period)
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <div className="space-y-8">
      {/* Period picker */}
      <div className="flex items-center gap-2">
        {([7, 30, 90] as Period[]).map(p => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className="px-3 py-1.5 rounded text-[0.65rem] tracking-[0.12em] uppercase border transition-colors"
            style={{
              borderColor: period === p ? 'rgba(255,255,255,0.5)' : 'var(--border)',
              color: period === p ? 'var(--midground)' : 'rgba(255,255,255,0.4)',
              background: period === p ? 'rgba(255,255,255,0.08)' : 'transparent',
            }}
          >
            {p}d
          </button>
        ))}
      </div>

      {loading && <p className="text-[0.72rem] opacity-40">Loading analytics…</p>}
      {error && <p className="text-[0.72rem] text-red-400">{error}</p>}

      {data && (
        <>
          {/* Cost sparkline */}
          <div
            className="p-5 rounded border"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
          >
            <p className="text-[0.62rem] tracking-[0.15em] uppercase opacity-40 mb-4">
              Daily Estimated Cost — Last {period} Days
            </p>
            <SparkBars data={data.daily} days={period} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Totals */}
            <div className="p-5 rounded border" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
              <p className="text-[0.62rem] tracking-[0.15em] uppercase opacity-40 mb-3">Totals</p>
              <StatRow label="Sessions" value={String(data.totals.total_sessions)} />
              <StatRow label="API Calls" value={String(data.totals.total_api_calls)} />
              <StatRow label="Input Tokens" value={fmtTokens(data.totals.total_input)} />
              <StatRow label="Output Tokens" value={fmtTokens(data.totals.total_output)} />
              <StatRow label="Estimated Cost" value={fmtCost(data.totals.total_estimated_cost)} />
              <StatRow
                label="Actual Cost"
                value={fmtCost(data.totals.total_actual_cost)}
                sub={data.totals.total_actual_cost === 0 ? '(not tracked)' : undefined}
              />
            </div>

            {/* By model */}
            <div className="p-5 rounded border" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
              <p className="text-[0.62rem] tracking-[0.15em] uppercase opacity-40 mb-3">By Model</p>
              {data.by_model.length === 0 ? (
                <p className="text-[0.72rem] opacity-40 py-4">No model data</p>
              ) : (
                data.by_model.slice(0, 8).map(m => {
                  const pct = data.totals.total_estimated_cost > 0
                    ? (m.estimated_cost / data.totals.total_estimated_cost) * 100
                    : 0;
                  return (
                    <div key={m.model} className="py-2.5 border-b last:border-b-0 flex items-center gap-3" style={{ borderColor: 'var(--border)' }}>
                      <div className="flex-1 min-w-0">
                        <p className="text-[0.72rem] truncate opacity-80">{m.model.split('/').pop() ?? m.model}</p>
                        <p className="text-[0.62rem] opacity-40 tabular-nums">
                          {m.sessions} sessions · {fmtTokens(m.input_tokens + m.output_tokens)} tok
                        </p>
                      </div>
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <span className="text-[0.68rem] tabular-nums opacity-70">{fmtCost(m.estimated_cost)}</span>
                        <MiniBar pct={pct} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Skills usage */}
          {data.skills && data.skills.top_skills.length > 0 && (
            <div className="p-5 rounded border" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-[0.62rem] tracking-[0.15em] uppercase opacity-40">Top Skills</p>
                <div className="flex items-center gap-4 text-[0.62rem] opacity-40">
                  <span>{data.skills.summary.total_skill_loads} total loads</span>
                  <span>{data.skills.summary.distinct_skills_used} distinct</span>
                </div>
              </div>
              <div className="space-y-2">
                {data.skills.top_skills.slice(0, 10).map(s => (
                  <div key={s.skill} className="flex items-center gap-3">
                    <span className="text-[0.72rem] opacity-70 w-48 truncate shrink-0">{s.skill}</span>
                    <div className="flex-1">
                      <MiniBar pct={s.percentage} color="bg-blue-400/60" />
                    </div>
                    <span className="text-[0.62rem] tabular-nums opacity-40 w-10 text-right">
                      {s.total_count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
