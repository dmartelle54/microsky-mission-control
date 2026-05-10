'use client';

import { useEffect, useState } from 'react';
import { api, type SkillInfo, type ToolsetInfo } from '@/lib/api';
import { Search, Package, Wrench, Check, X } from 'lucide-react';

function ToggleChip({ enabled }: { enabled: boolean }) {
  return enabled
    ? <span className="badge badge-success">on</span>
    : <span className="badge badge-muted">off</span>;
}

function SkillRow({ skill, onToggle }: { skill: SkillInfo; onToggle: (name: string, enabled: boolean) => void }) {
  const [working, setWorking] = useState(false);

  async function toggle() {
    setWorking(true);
    try {
      await onToggle(skill.name, !skill.enabled);
    } finally {
      setWorking(false);
    }
  }

  return (
    <div
      className="flex items-center gap-4 py-3 border-b last:border-b-0 hover:bg-white/5 transition-colors px-5"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-[0.75rem] opacity-90">{skill.name}</span>
          {skill.category && (
            <span className="badge badge-muted">{skill.category}</span>
          )}
        </div>
        {skill.description && (
          <p className="text-[0.65rem] opacity-50 truncate">{skill.description}</p>
        )}
      </div>
      <button
        onClick={toggle}
        disabled={working}
        className="shrink-0 p-1.5 rounded hover:bg-white/10 opacity-60 hover:opacity-90 transition-all disabled:opacity-20"
        title={skill.enabled ? 'Disable skill' : 'Enable skill'}
      >
        <ToggleChip enabled={skill.enabled} />
      </button>
    </div>
  );
}

export default function SkillsPage() {
  const [skills, setSkills] = useState<SkillInfo[]>([]);
  const [toolsets, setToolsets] = useState<ToolsetInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'skills' | 'toolsets'>('skills');

  async function load() {
    try {
      const [s, t] = await Promise.all([api.getSkills(), api.getToolsets()]);
      setSkills(s);
      setToolsets(t);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function toggleSkill(name: string, enabled: boolean) {
    await api.toggleSkill(name, enabled);
    await load();
  }

  const filteredSkills = skills.filter(s => {
    if (!search) return true;
    const q = search.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.category?.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q);
  });

  const filteredToolsets = toolsets.filter(t => {
    if (!search) return true;
    const q = search.toLowerCase();
    return t.name.toLowerCase().includes(q) || t.label?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      {/* Tabs + search */}
      <div className="flex items-center gap-4">
        <div className="flex gap-1 border rounded p-0.5" style={{ borderColor: 'var(--border)', background: 'var(--bg-surface)' }}>
          {(['skills', 'toolsets'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-3 py-1 rounded text-[0.65rem] tracking-[0.12em] uppercase transition-colors"
              style={{
                background: tab === t ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: tab === t ? 'var(--midground)' : 'rgba(255,255,255,0.4)',
              }}
            >
              {t === 'skills' ? <Package className="w-3 h-3 inline mr-1.5" /> : <Wrench className="w-3 h-3 inline mr-1.5" />}
              {t}
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 opacity-30" />
          <input
            type="text"
            placeholder="Filter…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-[0.72rem] rounded border bg-transparent outline-none placeholder:opacity-30 focus:border-white/30"
            style={{ borderColor: 'var(--border)', color: 'var(--midground)' }}
          />
        </div>
      </div>

      {loading && <p className="text-[0.72rem] opacity-40">Loading…</p>}
      {error && <p className="text-[0.72rem] text-red-400">{error}</p>}

      {/* Skills list */}
      {tab === 'skills' && (
        <div className="rounded border overflow-hidden" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between px-5 py-2.5 border-b opacity-40 text-[0.6rem] tracking-[0.15em] uppercase" style={{ borderColor: 'var(--border)' }}>
            <span>Skill</span>
            <span>{filteredSkills.length} skills</span>
          </div>
          {filteredSkills.length === 0 ? (
            <p className="text-center py-8 text-[0.72rem] opacity-40">No skills found</p>
          ) : (
            filteredSkills.map(s => <SkillRow key={s.name} skill={s} onToggle={toggleSkill} />)
          )}
        </div>
      )}

      {/* Toolsets list */}
      {tab === 'toolsets' && (
        <div className="rounded border overflow-hidden" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between px-5 py-2.5 border-b opacity-40 text-[0.6rem] tracking-[0.15em] uppercase" style={{ borderColor: 'var(--border)' }}>
            <span>Toolset</span>
            <span>{filteredToolsets.length} toolsets</span>
          </div>
          {filteredToolsets.length === 0 ? (
            <p className="text-center py-8 text-[0.72rem] opacity-40">No toolsets found</p>
          ) : (
            filteredToolsets.map(t => (
              <div
                key={t.name}
                className="flex items-start gap-4 py-3 px-5 border-b last:border-b-0 hover:bg-white/5 transition-colors"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[0.75rem] opacity-90">{t.label ?? t.name}</span>
                    <span className="text-[0.62rem] opacity-40">({t.name})</span>
                    {t.enabled
                      ? <span className="badge badge-success">enabled</span>
                      : <span className="badge badge-muted">disabled</span>}
                    {!t.configured && <span className="badge badge-warning">unconfigured</span>}
                  </div>
                  {t.description && (
                    <p className="text-[0.65rem] opacity-50 truncate">{t.description}</p>
                  )}
                  {t.tools.length > 0 && (
                    <p className="text-[0.6rem] opacity-30 mt-0.5 truncate">
                      {t.tools.slice(0, 5).join(', ')}{t.tools.length > 5 ? ` +${t.tools.length - 5} more` : ''}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
