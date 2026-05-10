// Hermes API client — all endpoints match the Hermes dashboard REST API
// Set NEXT_PUBLIC_HERMES_URL in .env.local to point at your Hermes instance
// Default: http://localhost:7860

const BASE = (process.env.NEXT_PUBLIC_HERMES_URL ?? 'http://localhost:7860').replace(/\/$/, '');

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json();
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface StatusResponse {
  version: string;
  release_date?: string;
  gateway_running: boolean;
  gateway_state?: string;
  active_sessions: number;
  config_path?: string;
  gateway_platforms?: Record<string, { state: string }>;
}

export interface SessionInfo {
  id: string;
  title?: string;
  preview?: string;
  source?: string;
  model?: string;
  is_active: boolean;
  message_count: number;
  input_tokens: number;
  output_tokens: number;
  created_at?: string | number;
  last_active?: string | number;
}

export interface SessionsResponse {
  sessions: SessionInfo[];
  total: number;
  offset: number;
  limit: number;
}

export interface ToolCall {
  id: string;
  function: { name: string; arguments: string };
  type: 'function';
}

export interface SessionMessage {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content?: string;
  tool_name?: string;
  tool_calls?: ToolCall[];
  created_at?: string | number;
}

export interface SessionMessagesResponse {
  messages: SessionMessage[];
  session: SessionInfo;
}

export interface DailyStats {
  day: string;
  sessions: number;
  api_calls: number;
  input_tokens: number;
  output_tokens: number;
  estimated_cost: number;
}

export interface AnalyticsTotals {
  total_sessions: number;
  total_api_calls: number;
  total_input: number;
  total_output: number;
  total_estimated_cost: number;
  total_actual_cost: number;
}

export interface ModelStats {
  model: string;
  provider: string;
  sessions: number;
  api_calls: number;
  input_tokens: number;
  output_tokens: number;
  estimated_cost: number;
  last_used_at?: string;
}

export interface SkillStats {
  skill: string;
  total_count: number;
  percentage: number;
  sessions_used_in: number;
}

export interface AnalyticsResponse {
  daily: DailyStats[];
  totals: AnalyticsTotals;
  by_model: ModelStats[];
  skills?: {
    top_skills: SkillStats[];
    summary: {
      total_skill_loads: number;
      distinct_skills_used: number;
    };
  };
}

export interface ModelsAnalyticsResponse {
  models: ModelStats[];
  totals: {
    distinct_models: number;
    total_sessions: number;
    total_api_calls: number;
    total_estimated_cost: number;
    total_actual_cost: number;
  };
}

export interface CronJob {
  id: string;
  name?: string;
  prompt: string;
  schedule?: {
    expr?: string;
    display?: string;
  };
  schedule_display?: string;
  enabled: boolean;
  state: string;
  deliver?: string;
  last_run_at?: string;
  next_run_at?: string;
  last_error?: string;
}

export interface LogsResponse {
  lines: string[];
  file: string;
  total_lines: number;
}

export interface SkillInfo {
  name: string;
  category?: string;
  description?: string;
  enabled: boolean;
  path?: string;
}

export interface ToolsetInfo {
  name: string;
  label?: string;
  description?: string;
  enabled: boolean;
  configured: boolean;
  tools: string[];
}

export interface ProfileInfo {
  name: string;
  description?: string;
  model?: string;
  is_active?: boolean;
  skills?: string[];
  channels?: string[];
}

export interface ConfigData {
  data?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface EnvKey {
  name: string;
  description?: string;
  is_set: boolean;
  value?: string;
}

// ---------------------------------------------------------------------------
// API methods
// ---------------------------------------------------------------------------

export const api = {
  // Status / health
  getStatus: () => request<StatusResponse>('/api/status'),

  // Sessions
  getSessions: (limit = 20, offset = 0) =>
    request<SessionsResponse>(`/api/sessions?limit=${limit}&offset=${offset}`),

  getSessionMessages: (id: string) =>
    request<SessionMessagesResponse>(`/api/sessions/${id}/messages`),

  deleteSession: (id: string) =>
    request<{ ok: boolean }>(`/api/sessions/${id}`, { method: 'DELETE' }),

  // Analytics
  getAnalytics: (days = 30) =>
    request<AnalyticsResponse>(`/api/analytics?days=${days}`),

  getModelsAnalytics: (days = 30) =>
    request<ModelsAnalyticsResponse>(`/api/analytics/models?days=${days}`),

  // Logs
  getLogs: (opts: { level?: string; lines?: number; search?: string } = {}) => {
    const p = new URLSearchParams();
    if (opts.level && opts.level !== 'ALL') p.set('level', opts.level);
    if (opts.lines) p.set('lines', String(opts.lines));
    if (opts.search) p.set('search', opts.search);
    return request<LogsResponse>(`/api/logs?${p}`);
  },

  // Cron
  getCronJobs: () => request<CronJob[]>('/api/cron'),

  pauseCronJob: (id: string) =>
    request<{ ok: boolean }>(`/api/cron/${id}/pause`, { method: 'POST' }),

  resumeCronJob: (id: string) =>
    request<{ ok: boolean }>(`/api/cron/${id}/resume`, { method: 'POST' }),

  triggerCronJob: (id: string) =>
    request<{ ok: boolean }>(`/api/cron/${id}/trigger`, { method: 'POST' }),

  deleteCronJob: (id: string) =>
    request<{ ok: boolean }>(`/api/cron/${id}`, { method: 'DELETE' }),

  // Skills
  getSkills: () => request<SkillInfo[]>('/api/skills'),

  toggleSkill: (name: string, enabled: boolean) =>
    request<{ ok: boolean }>(`/api/skills/${encodeURIComponent(name)}`, {
      method: 'PATCH',
      body: JSON.stringify({ enabled }),
    }),

  // Toolsets
  getToolsets: () => request<ToolsetInfo[]>('/api/toolsets'),

  // Profiles
  getProfiles: () => request<ProfileInfo[]>('/api/profiles'),

  // Config
  getConfig: () => request<ConfigData>('/api/config'),
  updateConfig: (data: Record<string, unknown>) =>
    request<{ ok: boolean }>('/api/config', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Env keys
  getEnvKeys: () => request<EnvKey[]>('/api/env'),

  setEnvKey: (name: string, value: string) =>
    request<{ ok: boolean }>(`/api/env/${encodeURIComponent(name)}`, {
      method: 'PUT',
      body: JSON.stringify({ value }),
    }),

  deleteEnvKey: (name: string) =>
    request<{ ok: boolean }>(`/api/env/${encodeURIComponent(name)}`, {
      method: 'DELETE',
    }),
};
