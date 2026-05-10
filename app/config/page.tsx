'use client';

import { useEffect, useState } from 'react';
import { api, type ConfigData } from '@/lib/api';
import { RefreshCw, Save, AlertTriangle } from 'lucide-react';

export default function ConfigPage() {
  const [config, setConfig] = useState<ConfigData | null>(null);
  const [raw, setRaw] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await api.getConfig();
      setConfig(data);
      setRaw(JSON.stringify(data.data ?? data, null, 2));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function save() {
    setSaving(true);
    try {
      const parsed = JSON.parse(raw);
      await api.updateConfig(parsed);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: any) {
      alert(`Save failed: ${e.message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-5 h-[calc(100dvh-10rem)] min-h-0">
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-1.5 text-[0.65rem] opacity-40">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Config edits take effect on restart</span>
        </div>
        <div className="flex-1" />
        <button
          onClick={load}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded border text-[0.65rem] tracking-wider uppercase opacity-60 hover:opacity-90 transition-opacity"
          style={{ borderColor: 'var(--border)' }}
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          Reload
        </button>
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded border text-[0.65rem] tracking-wider uppercase transition-colors disabled:opacity-40"
          style={{
            borderColor: saved ? 'rgba(74,222,128,0.5)' : 'rgba(255,255,255,0.3)',
            color: saved ? 'rgb(74,222,128)' : 'var(--midground)',
            background: 'rgba(255,255,255,0.06)',
          }}
        >
          <Save className="w-3 h-3" />
          {saved ? 'Saved!' : 'Save'}
        </button>
      </div>

      {loading && <p className="text-[0.72rem] opacity-40">Loading config…</p>}
      {error && <p className="text-[0.72rem] text-red-400">{error}</p>}

      {!loading && !error && (
        <textarea
          value={raw}
          onChange={e => setRaw(e.target.value)}
          className="flex-1 w-full font-mono text-[0.72rem] p-4 rounded border resize-none outline-none focus:border-white/30 leading-relaxed"
          style={{
            background: 'var(--bg-surface)',
            borderColor: 'var(--border)',
            color: 'var(--midground)',
          }}
          spellCheck={false}
        />
      )}
    </div>
  );
}
