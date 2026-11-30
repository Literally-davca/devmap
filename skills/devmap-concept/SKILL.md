---
name: devmap-concept
description: Initialize .devmap/ for a new or existing project, set DevMap language (default en), service exposure (public/hybrid/private), source visibility/license (open-source/source-available/closed), and shape concept.md. Use when starting a project or initializing devmap.
---

# DevMap Concept & Init

Set up `.devmap/` cleanly before planning features or writing code.

## 1. Initialize `.devmap/`
Ask only what is unclear (highest impact first, 1 question at a time):
- **DevMap language (`devmap_lang`):** **English (default)**, Czech (`cs`), or another language for `.devmap/*.md` notes (UI supports `EN`/`CZ` with `EN` fallback).
- **Service exposure (`exposure`):**
  - `public` — internet-facing without login (`public` default zone).
  - `hybrid` — public frontend/routes + protected internal backend (`auth` default zone).
  - `private` — internal/local tool (`internal` default zone).
- **Source visibility & license (`source_visibility`, `license`):**
  - `open-source` (e.g., `MIT`, `Apache-2.0`, `GPL-3.0`) or `source-available` → `.devmap/` is auto-added to `.gitignore`, and open-source security rules apply (no security-by-obscurity, no sensitive comments or hardcoded config).
  - `closed` (`Proprietary`) → safe to commit `.devmap/` when `exposure` is `private`.
- **App i18n languages (`languages`):** e.g., `en` or `cs,en` (enables i18n check in `devmap check` when >1 language).
- **External repos** (optional): add sibling repo paths under `external_repos` (`alias`, `path`) in `.devmap/project.yaml`.

Run:
`devmap init --name "<Project>" --exposure <public|hybrid|private> --source <open-source|source-available|closed> --license <MIT|Proprietary> --devmap-lang <en|cs> --langs <en|cs,en>`

## 2. Fill `.devmap/concept.md`
Write in `devmap_lang`. Keep `concept.md` concise and atomic:
- **Purpose & Audience:** who it serves and what it replaces.
- **Core Loop:** 1-sentence repeated user action.
- **MVP vs. Later Phases:** smallest working loop vs. explicitly deferred items.
- **Architecture Mode:** `offline-first` vs. `online-only`; `solo` vs. `group`.
- **External APIs, Limits & Costs:** rate limits, terms/attribution, fallback when down, cost at 10x/100x scale.

Finish with `devmap sync && devmap check`. For an existing codebase, hand over to `devmap-map`; for UI identity, hand over to `devmap-design`.
