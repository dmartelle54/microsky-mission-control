'use client';

import { useEffect, useState } from 'react';
import { api, type CronJob } from '@/lib/api';
import { timeAgo } from '@/lib/utils';
import { Play, Pause, Trash2, RefreshCw, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

function StateChip({ state, enabled }: { state: string; enabled: boolean }) {
  if (!enabled) return <span className="badge badge-muted">disabled</span>;
  if (state === 'running') return <span className="badge badge-success">running</span>;
  if (state === 'idle') return <span className="badge badge-info">idle</span>;
  if (state === 'error') return <span className="badge badge-danger">error</span>;
  return <span className="badge badge-muted">{state}</span>;
}

export default function CronPage() {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState<Record<string, boolean>>({});

  async function load() {
    try {
      const data = await api.getCronJobs();
      setJobs(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function doAction(id: string, action: 'pause' | 'resume' | 'trigger' | 'delete') {
    setWorking(prev => ({ ...prev, [id]: true }));
    try {
      if (action === 'pause') await api.pauseCronJob(id);
      else if (action === 'resume') await api.resumeCronJob(id);
      else if (action === 'trigger') await api.triggerCronJob(id);
      else if (action === 'delete') {
        if (!confirm('Delete this cron job?')) return;
        await api.deleteCronJob(id);
      }
      await load();
    } catch (e: any) {
      alert(`Error: ${e.message}`);
    } finally {
      setWorking(prev => ({ ...prev, [id]: false }));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-[0.62rem] opacity-40 tabular-nums">
          {jobs.length} job{jobs.length !== 1 ? 's' : ''}
        </span>
        <button
          onClick={load}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded border text-[0.65rem] tracking-wider uppercase opacity-60 hover:opacity-90 transition-opacity"
          style={{ borderColor: 'var(--border)' }}
        >
          <RefreshCw className="w-3 h-3" />
          Refresh
        </button>
      </div>

      {loading && <p className="text-[0.72rem] opacity-40">Loading…</p>}
      {error && <p className="text-[0.72rem] text-red-400">{error}</p>}

      {!loading && jobs.length === 0 && !error && (
        <div
          className="p-8 rounded border text-center"
          style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
        >
          <Clock className="w-8 h-8 mx-auto mb-3 opacity-20" />
          <p className="text-[0.78rem] opacity-40">No cron jobs configured</p>
        </div>
      )}

      <div className="space-y-3">
        {jobs.map(job => (
          <div
            key={job.id}
            className="rounded border overflow-hidden"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-5 py-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <StateChip state={job.state} enabled={job.enabled} />
                  <span className="text-[0.72rem] font-semibold opacity-90">
                    {job.name ?? job.id.slice(0, 16)}
                  </span>
                </div>
                <p className="text-[0.72rem] opacity-60 truncate">{job.prompt.slice(0, 120)}{job.prompt.length > 120 ? '…' : ''}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                {job.enabled ? (
                  <button
                    title="Pause"
                    onClick={() => doAction(job.id, 'pause')}
                    disabled={working[job.id]}
                    className="p-1.5 rounded hover:bg-white/10 opacity-60 hover:opacity-90 transition-all disabled:opacity-20"
                  >
                    <Pause className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    title="Resume"
                    onClick={() => doAction(job.id, 'resume')}
                    disabled={working[job.id]}
                    className="p-1.5 rounded hover:bg-white/10 opacity-60 hover:opacity-90 transition-all disabled:opacity-20"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  title="Trigger now"
                  onClick={() => doAction(job.id, 'trigger')}
                  disabled={working[job.id]}
                  className="p-1.5 rounded hover:bg-white/10 opacity-60 hover:opacity-90 transition-all disabled:opacity-20"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  title="Delete"
                  onClick={() => doAction(job.id, 'delete')}
                  disabled={working[job.id]}
                  className="p-1.5 rounded hover:bg-red-500/20 opacity-40 hover:opacity-80 transition-all disabled:opacity-20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Footer meta */}
            <div
              className="flex items-center gap-5 px-5 py-2.5 border-t text-[0.62rem] tabular-nums"
              style={{ borderColor: 'var(--border)', color: 'rgba(255,255,255,0.35)' }}
            >
              <span>
                <span className="opacity-60 mr-1">schedule:</span>
                {job.schedule_display ?? job.schedule?.display ?? job.schedule?.expr}
              </span>
              {job.last_run_at && (
                <span>
                  <span className="opacity-60 mr-1">last:</span>
                  {timeAgo(job.last_run_at)}
                </span>
              )}
              {job.next_run_at && (
                <span>
                  <span className="opacity-60 mr-1">next:</span>
                  {timeAgo(job.next_run_at)}
                </span>
              )}
              {job.deliver && (
                <span>
                  <span className="opacity-60 mr-1">deliver:</span>
                  {job.deliver}
                </span>
              )}
            </div>

            {/* Error banner */}
            {job.last_error && (
              <div className="px-5 py-2 bg-red-500/10 border-t flex items-start gap-2" style={{ borderColor: 'rgba(248,113,113,0.2)' }}>
                <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                <p className="text-[0.65rem] text-red-400 break-all">{job.last_error}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
