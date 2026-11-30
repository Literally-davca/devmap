---
name: devmap-concept
description: Initialize .devmap/ for a new or existing project, set visibility profile (public/private/hybrid) and Git policy, and shape concept.md (purpose, core loop, MVP vs phases, offline/online, external APIs and costs). Use when starting a project or initializing devmap.
---

# DevMap Concept & Init

Set up `.devmap/` cleanly before planning features or writing code.

## 1. Initialize `.devmap/`
Ask only what is unclear (highest impact first, 1 question at a time):
- **Visibility profile:**
  - `public` — strict security focus (`public` default zone, auto-added to `.gitignore`).
  - `private` — internal tool/app (`internal` default zone, safe to commit `.devmap/`).
  - `hybrid` — public frontend/routes + protected internal backend (`auth` default zone, `.gitignore` default).
- **Languages (i18n):** e.g., `en` or `cs,en` (enables automatic i18n check in `devmap check` when >1 language).
- **External repos** (optional): add sibling repo paths in `.devmap/project.yaml` under `external_repos` (`alias`, `path`).

Run:
`devmap init --name "<Project>" --profile <public|private|hybrid> --langs cs,en`

## 2. Fill `.devmap/concept.md`
Keep `concept.md` concise and atomic (no feature-level bloat):
- **Purpose & Audience:** who it serves and what it replaces.
- **Core Loop:** 1-sentence repeated user action.
- **MVP vs. Later Phases:** smallest working loop vs. explicitly deferred items.
- **Architecture Mode:** `offline-first` (local storage + sync/conflict rules) vs. `online-only` (short/long outage behavior); `solo` vs. `group`.
- **External APIs, Limits & Costs:** rate limits, terms/attribution, fallback when down, cost at 10x/100x scale.

Finish with `devmap sync && devmap check`. If UI identity is needed, hand over to `devmap-design`.
