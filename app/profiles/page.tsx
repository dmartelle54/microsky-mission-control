'use client';

import { useEffect, useState } from 'react';
import { api, type ProfileInfo } from '@/lib/api';
import { User, Settings } from 'lucide-react';

export default function ProfilesPage() {
  const [profiles, setProfiles] = useState<ProfileInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getProfiles()
      .then(setProfiles)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      {loading && <p className="text-[0.72rem] opacity-40">Loading…</p>}
      {error && <p className="text-[0.72rem] text-red-400">{error}</p>}

      {!loading && profiles.length === 0 && !error && (
        <div className="text-center py-12 opacity-40">
          <User className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="text-[0.78rem]">No profiles found</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {profiles.map(p => (
          <div
            key={p.name}
            className="rounded border p-5"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <p className="text-[0.78rem] font-semibold opacity-90 mb-0.5">{p.name}</p>
                {p.description && (
                  <p className="text-[0.65rem] opacity-50">{p.description}</p>
                )}
              </div>
              {p.is_active && (
                <span className="badge badge-success shrink-0">active</span>
              )}
            </div>

            {/* Model */}
            {p.model && (
              <div className="text-[0.65rem] opacity-50 mb-2 truncate">
                <span className="opacity-60 mr-1">model:</span>
                {p.model.split('/').pop() ?? p.model}
              </div>
            )}

            {/* Skills count */}
            {p.skills && p.skills.length > 0 && (
              <div className="text-[0.62rem] opacity-40">
                {p.skills.length} skill{p.skills.length !== 1 ? 's' : ''}
                <span className="ml-1 opacity-60">
                  {p.skills.slice(0, 3).join(', ')}{p.skills.length > 3 ? ` …` : ''}
                </span>
              </div>
            )}

            {/* Gateway channels */}
            {p.channels && p.channels.length > 0 && (
              <div className="mt-2 text-[0.62rem] opacity-40">
                {p.channels.length} channel{p.channels.length !== 1 ? 's' : ''}:
                <span className="ml-1 opacity-60">{p.channels.slice(0, 3).join(', ')}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
