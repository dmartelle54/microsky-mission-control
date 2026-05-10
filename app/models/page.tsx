'use client';

import { useEffect, useState } from 'react';
import { api, type ModelsAnalyticsResponse } from '@/lib/api';
import { fmtTokens, fmtCost, timeAgo } from '@/lib/utils';

export default function ModelsPage() {
  const [data, setData] = useState<ModelsAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState(30);

  useEffect(() => {
    setLoading(true);
    api.getModelsAnalytics(period)
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <div className="space-y-6">
      {/* Period */}
      <div className="flex items-center gap-2">
        {[7, 30, 90].map(p => (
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

      {loading && <p className="text-[0.72rem] opacity-40">Loading…</p>}
      {error && <p className="text-[0.72rem] text-red-400">{error}</p>}

      {data && (
        <>
          {/* Totals */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Models', value: data.totals.distinct_models },
              { label: 'Sessions', value: data.totals.total_sessions },
              { label: 'API Calls', value: data.totals.total_api_calls },
              { label: 'Est. Cost', value: fmtCost(data.totals.total_estimated_cost) },
            ].map(({ label, value }) => (
              <div key={label} className="p-4 rounded border" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
                <p className="text-[0.6rem] tracking-[0.15em] uppercase opacity-40 mb-2">{label}</p>
                <p className="text-xl font-bold tabular-nums">{value}</p>
              </div>
            ))}
          </div>

          {/* Model table */}
          <div className="rounded border overflow-hidden" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
            <table className="w-full">
              <thead>
                <tr className="border-b text-[0.6rem] tracking-[0.12em] uppercase opacity-40" style={{ borderColor: 'var(--border)' }}>
                  <th className="text-left px-5 py-2.5 font-normal">Model</th>
                  <th className="text-right px-4 py-2.5 font-normal hidden sm:table-cell">Provider</th>
                  <th className="text-right px-4 py-2.5 font-normal">Sessions</th>
                  <th className="text-right px-4 py-2.5 font-normal hidden md:table-cell">API Calls</th>
                  <th className="text-right px-4 py-2.5 font-normal hidden lg:table-cell">Tokens</th>
                  <th className="text-right px-5 py-2.5 font-normal">Cost</th>
                  <th className="text-right px-5 py-2.5 font-normal hidden xl:table-cell">Last Used</th>
                </tr>
              </thead>
              <tbody>
                {data.models.map(m => (
                  <tr
                    key={`${m.provider}/${m.model}`}
                    className="border-b last:border-b-0 hover:bg-white/5 transition-colors"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <td className="px-5 py-3">
                      <p className="text-[0.75rem] opacity-90 truncate max-w-[220px]">
                        {m.model.split('/').pop() ?? m.model}
                      </p>
                      <p className="text-[0.6rem] opacity-40">{m.model}</p>
                    </td>
                    <td className="px-4 py-3 text-right hidden sm:table-cell">
                      <span className="text-[0.65rem] opacity-50 truncate">{m.provider}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-[0.72rem] tabular-nums opacity-70">{m.sessions}</span>
                    </td>
                    <td className="px-4 py-3 text-right hidden md:table-cell">
                      <span className="text-[0.72rem] tabular-nums opacity-70">{m.api_calls}</span>
                    </td>
                    <td className="px-4 py-3 text-right hidden lg:table-cell">
                      <span className="text-[0.65rem] tabular-nums opacity-50">
                        {fmtTokens(m.input_tokens + m.output_tokens)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="text-[0.72rem] tabular-nums opacity-80">{fmtCost(m.estimated_cost)}</span>
                    </td>
                    <td className="px-5 py-3 text-right hidden xl:table-cell">
                      <span className="text-[0.65rem] tabular-nums opacity-40">{timeAgo(m.last_used_at)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
