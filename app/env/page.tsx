'use client';

import { useEffect, useState } from 'react';
import { api, type EnvKey } from '@/lib/api';
import { Eye, EyeOff, Plus, Trash2, Save, RefreshCw } from 'lucide-react';

function KeyRow({
  envKey,
  onDelete,
  onUpdate,
}: {
  envKey: EnvKey;
  onDelete: (name: string) => void;
  onUpdate: (name: string, value: string) => void;
}) {
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(envKey.value ?? '');

  const displayVal = envKey.is_set
    ? (show ? (envKey.value ?? '••••••••') : '••••••••')
    : '';

  return (
    <div
      className="flex items-center gap-4 py-3 px-5 border-b last:border-b-0 hover:bg-white/5 transition-colors"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="flex-1 min-w-0">
        <p className="text-[0.72rem] font-mono opacity-90">{envKey.name}</p>
        {envKey.description && (
          <p className="text-[0.62rem] opacity-40 truncate">{envKey.description}</p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {editing ? (
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={val}
              onChange={e => setVal(e.target.value)}
              className="px-2 py-1 rounded border text-[0.68rem] font-mono bg-transparent outline-none focus:border-white/30 w-48"
              style={{ borderColor: 'var(--border)', color: 'var(--midground)' }}
              placeholder="Enter value…"
              autoFocus
            />
            <button
              onClick={() => { onUpdate(envKey.name, val); setEditing(false); }}
              className="p-1 rounded hover:bg-green-500/20 text-green-400 opacity-80 hover:opacity-100 transition-all"
            >
              <Save className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <span
            className="font-mono text-[0.65rem] opacity-50 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => { setEditing(true); setVal(envKey.value ?? ''); }}
          >
            {displayVal || <span className="opacity-30 italic">not set</span>}
          </span>
        )}

        {!editing && (
          <button
            onClick={() => setShow(x => !x)}
            className="p-1 opacity-30 hover:opacity-70 transition-opacity"
          >
            {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        )}

        {!editing && (
          <button
            onClick={() => onDelete(envKey.name)}
            className="p-1 opacity-30 hover:opacity-80 hover:text-red-400 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function EnvPage() {
  const [keys, setKeys] = useState<EnvKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newVal, setNewVal] = useState('');
  const [adding, setAdding] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await api.getEnvKeys();
      setKeys(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function addKey() {
    if (!newName.trim()) return;
    try {
      await api.setEnvKey(newName.trim().toUpperCase(), newVal);
      setNewName('');
      setNewVal('');
      setAdding(false);
      await load();
    } catch (e: any) {
      alert(`Error: ${e.message}`);
    }
  }

  async function deleteKey(name: string) {
    if (!confirm(`Delete ${name}?`)) return;
    try {
      await api.deleteEnvKey(name);
      await load();
    } catch (e: any) {
      alert(`Error: ${e.message}`);
    }
  }

  async function updateKey(name: string, value: string) {
    try {
      await api.setEnvKey(name, value);
      await load();
    } catch (e: any) {
      alert(`Error: ${e.message}`);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-[0.62rem] opacity-40 tabular-nums">
          {keys.filter(k => k.is_set).length} of {keys.length} keys set
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={load}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border text-[0.65rem] tracking-wider uppercase opacity-60 hover:opacity-90 transition-opacity"
            style={{ borderColor: 'var(--border)' }}
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setAdding(x => !x)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border text-[0.65rem] tracking-wider uppercase opacity-60 hover:opacity-90 transition-opacity"
            style={{ borderColor: 'var(--border)' }}
          >
            <Plus className="w-3 h-3" />
            Add Key
          </button>
        </div>
      </div>

      {adding && (
        <div
          className="flex items-center gap-3 p-4 rounded border"
          style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
        >
          <input
            type="text"
            value={newName}
            onChange={e => setNewName(e.target.value.toUpperCase())}
            placeholder="KEY_NAME"
            className="px-3 py-1.5 rounded border text-[0.72rem] font-mono bg-transparent outline-none focus:border-white/30 w-40"
            style={{ borderColor: 'var(--border)', color: 'var(--midground)' }}
          />
          <input
            type="text"
            value={newVal}
            onChange={e => setNewVal(e.target.value)}
            placeholder="value"
            className="px-3 py-1.5 rounded border text-[0.72rem] font-mono bg-transparent outline-none focus:border-white/30 flex-1"
            style={{ borderColor: 'var(--border)', color: 'var(--midground)' }}
          />
          <button
            onClick={addKey}
            className="px-4 py-1.5 rounded border text-[0.68rem] tracking-wider uppercase opacity-80 hover:opacity-100 transition-opacity"
            style={{ borderColor: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.08)' }}
          >
            Save
          </button>
          <button
            onClick={() => setAdding(false)}
            className="px-3 py-1.5 rounded text-[0.68rem] opacity-40 hover:opacity-70 transition-opacity"
          >
            Cancel
          </button>
        </div>
      )}

      {loading && <p className="text-[0.72rem] opacity-40">Loading…</p>}
      {error && <p className="text-[0.72rem] text-red-400">{error}</p>}

      <div className="rounded border overflow-hidden" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between px-5 py-2.5 border-b opacity-40 text-[0.6rem] tracking-[0.15em] uppercase" style={{ borderColor: 'var(--border)' }}>
          <span>Key</span>
          <span>Value</span>
        </div>
        {keys.length === 0 && !loading && (
          <p className="text-center py-8 text-[0.72rem] opacity-40">No environment keys</p>
        )}
        {keys.map(k => (
          <KeyRow key={k.name} envKey={k} onDelete={deleteKey} onUpdate={updateKey} />
        ))}
      </div>
    </div>
  );
}
