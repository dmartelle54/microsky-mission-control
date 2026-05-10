'use client';

import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { RefreshCw, ChevronDown } from 'lucide-react';

const LEVELS = ['ALL', 'DEBUG', 'INFO', 'WARNING', 'ERROR'];
const LINES_OPTIONS = [100, 200, 500, 1000];

function LogLine({ line }: { line: string }) {
  const isError = /error|exception|traceback|fatal/i.test(line);
  const isWarn = /warn(?:ing)?/i.test(line);
  const isDebug = /debug/i.test(line);
  const color = isError
    ? 'text-red-400'
    : isWarn
    ? 'text-yellow-400'
    : isDebug
    ? 'opacity-40'
    : 'opacity-75';

  return (
    <div className={`text-[0.68rem] font-mono py-0.5 whitespace-pre-wrap break-all leading-relaxed ${color}`}>
      {line}
    </div>
  );
}

export default function LogsPage() {
  const [lines, setLines] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState('ALL');
  const [numLines, setNumLines] = useState(200);
  const [autoScroll, setAutoScroll] = useState(true);
  const [filename, setFilename] = useState<string>('');
  const bottomRef = useRef<HTMLDivElement>(null);

  async function load() {
    setLoading(true);
    try {
      const r = await api.getLogs({ level, lines: numLines });
      setLines(r.lines);
      setFilename(r.file);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [level, numLines]);

  useEffect(() => {
    if (autoScroll && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [lines, autoScroll]);

  return (
    <div className="flex flex-col gap-4 h-[calc(100dvh-10rem)] min-h-0">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap shrink-0">
        {/* Level filter */}
        <div className="relative">
          <select
            value={level}
            onChange={e => setLevel(e.target.value)}
            className="appearance-none px-3 pr-7 py-1.5 rounded border text-[0.68rem] tracking-wider uppercase bg-transparent outline-none focus:border-white/30 cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--midground)' }}
          >
            {LEVELS.map(l => <option key={l} value={l} style={{ background: '#111', color: '#e8e8e8' }}>{l}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 opacity-40 pointer-events-none" />
        </div>

        {/* Lines count */}
        <div className="relative">
          <select
            value={numLines}
            onChange={e => setNumLines(Number(e.target.value))}
            className="appearance-none px-3 pr-7 py-1.5 rounded border text-[0.68rem] tracking-wider bg-transparent outline-none focus:border-white/30 cursor-pointer"
            style={{ borderColor: 'var(--border)', color: 'var(--midground)' }}
          >
            {LINES_OPTIONS.map(n => <option key={n} value={n} style={{ background: '#111', color: '#e8e8e8' }}>{n} lines</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 opacity-40 pointer-events-none" />
        </div>

        {/* Auto-scroll toggle */}
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={e => setAutoScroll(e.target.checked)}
            className="w-3 h-3"
          />
          <span className="text-[0.65rem] tracking-wider uppercase opacity-60">Auto-scroll</span>
        </label>

        {/* Refresh */}
        <button
          onClick={load}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded border text-[0.65rem] tracking-wider uppercase opacity-60 hover:opacity-90 transition-opacity"
          style={{ borderColor: 'var(--border)' }}
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>

        {filename && (
          <span className="text-[0.62rem] font-mono opacity-30 truncate">{filename}</span>
        )}
      </div>

      {/* Log view */}
      <div
        className="flex-1 min-h-0 overflow-y-auto rounded border px-4 py-3"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
      >
        {loading && lines.length === 0 ? (
          <p className="text-[0.72rem] opacity-40">Loading logs…</p>
        ) : error ? (
          <p className="text-[0.72rem] text-red-400">{error}</p>
        ) : lines.length === 0 ? (
          <p className="text-[0.72rem] opacity-40">No log lines</p>
        ) : (
          <>
            {lines.map((line, i) => <LogLine key={i} line={line} />)}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Stats */}
      <div className="text-[0.62rem] opacity-30 shrink-0 tabular-nums">
        {lines.length} lines shown
      </div>
    </div>
  );
}
