# Hermes Mission Control

A Next.js 15 dashboard that clones the Hermes Agent web UI. Built for MicroSky Managed Services.

## Features

- **Dashboard** — Gateway status, active sessions, platform health at a glance
- **Sessions** — Browse all sessions with inline message viewer
- **Analytics** — Daily cost trends, token usage, model breakdown, skills usage
- **Models** — Per-model usage stats and cost over configurable periods
- **Logs** — Live log viewer with level filter, line count, and auto-scroll
- **Cron Jobs** — View/pause/resume/trigger/delete scheduled jobs
- **Skills** — Browse and toggle skills and toolsets
- **Profiles** — View configured agent profiles
- **Config** — Edit Hermes config.yaml via JSON editor
- **API Keys** — Manage environment keys (show/hide, add, delete)

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure your Hermes URL
cp .env.local.example .env.local
# Edit .env.local: set NEXT_PUBLIC_HERMES_URL=http://your-hermes:7860

# 3. Run dev server
npm run dev

# 4. Open http://localhost:3000
```

## Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

Or deploy via Docker — the repo is wired to push to GitHub Actions → GHCR → Dokploy.

## Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Lucide React icons
- JetBrains Mono font

## Configuration

Set `NEXT_PUBLIC_HERMES_URL` to point at your running Hermes Agent instance.
All API calls are made client-side to this URL.

If CORS is an issue, use the server-side proxy rewrite in `next.config.js` by setting
`HERMES_INTERNAL_URL` (server-side) and pointing the client to `/hermes/` prefix.
