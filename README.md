# RIYA — Ambient ED Voice Agent Dashboard

Frontend submission for the NexovAI internship assignment (v2 scope — UI/UX + frontend build, no live audio/WebSocket).

## What this is

A zero-login, session-based ER triage dashboard. RIYA (the ambient agent) "listens" to a scripted
mock conversation and auto-populates a live case sheet in real time — no real audio pipeline,
per the v2 scope. The whole thing is a single scripted timeline (`src/lib/session-script.ts`)
replayed through a small player hook, so every field reveal, transcript line, and RIYA state
change is deterministic and demo-able on loop.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 — the session starts automatically and loops every ~30s.
Use the "Replay demo session" button in the top bar to restart on demand.

## Structure

- `src/lib/session-script.ts` — the mock timeline: transcript lines, case-sheet field reveals,
  and RIYA status changes, each with a millisecond offset. This is the single source of truth
  for the "live" data — swap it for a real fetch/WebSocket later without touching the UI.
- `src/lib/use-session-player.ts` — plays the script on `setTimeout`s and exposes reactive state.
- `src/components/RiyaWidget.tsx` — the persistent agent widget (Listening / Structuring /
  Flagged / Idle), docked bottom-right, always visible.
- `src/components/TranscriptPanel.tsx` — the Ambient Listener: scrolling transcript + waveform.
- `src/components/CaseSheetPanel.tsx` — the Live Case Sheet: Vitals / Demographics / Action
  Items, each field flash-highlights in as RIYA "hears" it. Vitals are color-coded by severity.
- `src/components/SessionBar.tsx` — top bar: session identity, zero-login badge, clock, replay.

## Design notes

Deep blue-slate surfaces (never pure black) so the UI holds contrast on a hospital monitor.
Three signal colors carry real clinical meaning rather than decoration: teal for listening/normal,
violet for RIYA processing, amber/red for caution/critical — so a clinician can read the state of
the room at a glance. Case-sheet numbers use a monospace face (IBM Plex Mono) to read like
telemetry, deliberately distinct from the UI's sans labels.

## Deploy

**Frontend (Vercel):**
1. Push this repo to GitHub.
2. Import it at vercel.com → New Project → select the repo → Deploy (no env vars needed).

No backend/mock API is required for this build — all "live" data is generated client-side by
the scripted session player, so there's nothing to deploy to Render for this submission.
