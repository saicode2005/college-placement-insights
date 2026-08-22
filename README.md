# SVCE Placement Intelligence Hub

Sri Venkateswara College of Engineering (SVCE) — Companies Research & Placement
Analytics Portal.

## Phase 1 (current): UI only

- All data comes from a single hardcoded seed file: `src/data/seedCompanies.ts`
  (Accenture reference record) plus `src/data/skillTopics.ts` for the 10-level
  roadmaps. No database, no Cloud/Supabase, no migrations, no edge functions.
- The portal is **fully public** — there is no login, no auth context, no
  protected routes. Every route is reachable directly.
- No college logo asset anywhere; the hero is text-only.
- CTC, stipend and selection-ratio data are never displayed.

## Stack note

This project runs on TanStack Start (TanStack Router + Tailwind v4), which is
fixed for this workspace. The required route paths are implemented exactly:

| Path                     | Behaviour                              |
| ------------------------ | -------------------------------------- |
| `/`                      | Company grid (Index)                   |
| `/company`               | Redirects to `/company/intelligence`   |
| `/company/intelligence`  | 22-section company intelligence        |
| `/company/skills`        | Skill intelligence + roadmaps          |
| anything else            | NotFound (invalid URLs only)           |

Selection is persisted to `localStorage` under `selected-company` and rehydrated
from `SEED_COMPANIES` on startup, so both company pages survive a refresh.

## Environment

- `VITE_LOGO_DEV_PUBLISHABLE_KEY` (optional). Missing key → seed `logo_url` →
  initial-letter fallback.

## Phase 2 (later)

The normalizers in `src/lib/companyData.ts` (`normalizeCompanySummary`,
`normalizeCompanyProfile`, `normalizeDashboardSkills`) already accept the raw
`short_json` / `full_json` / `skill_levels` shapes, so swapping the seed for
database rows is a one-file change.
