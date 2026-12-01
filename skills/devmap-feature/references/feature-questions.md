# Feature Design Checklist (Profile-Gated)

Review every applicable section silently. Decide what existing code and project conventions already answer (with a 1-line reason); ask the user one decision at a time when UX, contracts, security, cost, or tradeoffs have no single obvious answer.

---

## Applicability Gate (Read `.devmap/project.yaml` & `.devmap/concept.md` First)

Check or skip sections based on what the project **actually is** — do not force irrelevant compliance or consumer-app ceremony onto local tools, CLIs, libraries, or internal utilities.

| Project Signal | Check | Skip |
|---|---|---|
| `exposure: private` & `source_visibility: open-source` (local/CLI/lib, no accounts/telemetry) | Open-source secret/config/license hygiene, backwards compatibility, local filesystem safety, edge states | GDPR/PII notices, spam/moderation/block/report, minors, app stores, cloud hosting costs, AI disclosure |
| `exposure: public` or `hybrid`, user accounts, or telemetry/analytics | Full Privacy/GDPR, Abuse & Rate Limits, Cost at 10x/100x, Auth boundary & IDOR | App Store rules (unless shipping mobile/extension builds) |
| `exposure: closed` internal enterprise tool (`auth`/`internal`) | RBAC/audit trail, internal data retention, compatibility, ops/monitoring | Public spam/bot abuse, app store rules, public SEO/marketing |
| Mobile / browser extension / marketplace app | Store policies (account deletion, social login parity, permissions copy, UGC report/block, IAP) | N/A |
| Uses LLM / ML API or local model (`AI`) | EU AI Act transparency/labelling (if user-facing in EU/public), data minimization to provider, token/cost caps, failure fallback | AI section when no AI/ML exists |
| Single language in `languages` (length <= 1) | Clear copy in the single language | Multi-language i18n overhead |

---

## 1. User & Purpose
- **Target user/persona:** who triggers this (end-user, admin, operator, CLI caller, automated consumer)?
- **Current pain:** what do they do today without it, and what breaks or slows them down?
- **Simplest useful version (MVP):** what is the smallest slice that delivers the core value, and what belongs in a follow-up `idea`?
- **Simpler alternative:** could a better default, existing UI control, CLI flag, or removing friction solve it without a whole new flow?
- **Core-loop alignment:** does it reinforce `concept.md`'s main loop, or pull the product off-course?
- **Behavior shift:** does it alter existing workflows/shortcuts/APIs for current users, and do they need migration notes, deprecation, or a hint?
- **Success signal:** how will you verify it works (measurable outcome, test/metric, user-visible result)?

## 2. Edge States & UX

**Screen / Output States**
- **Empty:** first run, zero results, filtered to zero — show clear next action instead of a dead screen.
- **Loading & Slow:** initial load vs. refresh; skeleton/progress/streaming vs. blocking spinner.
- **Error & Recovery:** network drop, 401/403, 429 rate limit, missing/deleted target — clear message + retry/escape path.
- **Scale ("Many"):** 0, 1, 10, 10,000+ items; long unbroken strings/paths; pagination, truncation, or virtualization.

**Offline, Network & Timing (When Applicable)**
- **Offline-first apps:** works offline, queue/sync model, deterministic conflict resolution (never silently drop edits).
- **Online-only apps:** graceful handling of short hiccups (preserve input, retry) vs. prolonged outage.
- **Concurrency & Races:** two actors editing/claiming/deleting the same resource concurrently; double-submit/idempotency.
- **Undo, Leaving & Cleanup:** can users undo an action or safely delete without leaving orphan state? What happens to shared items when a creator leaves?
- **Time & Client Skew:** time zones, DST, UTC vs. local display, and older clients/versions reading newer records.

**Device, Terminal & Accessibility**
- Narrow viewports / small screens, keyboard navigation (`Tab`/`Esc`), focus management, screen-reader labels, contrast, reduced motion, OS permissions denial recovery, and deep links/CLI exit codes.

## 3. System, Architecture & Costs
- **Shared vs. Local:** would another module, surface (CLI/web/mobile), or future feature reuse this? Build one shared helper/contract rather than copy-pasting.
- **Data Model & Migrations:** schema/frontmatter impact, index/query cost, backwards compatibility during rollout, reversible/lossless migration.
- **Release & Compatibility Order:** DB/schema → backend/engine → web/UI → mobile/clients (does old client code stay safe mid-deploy?).
- **Config, Flags & Kill-Switch:** sensible defaults, safe opt-in/flag if risky, clean rollback path.
- **Hosting & Usage Costs (Hosted / Paid APIs Only):** per-user and at 10x / 100x scale (DB rows, bandwidth, storage, push, paid API quotas, LLM tokens).
- **Maintenance & Observability:** new dependencies (justified?), secrets/env vars, background jobs/cleanups, actionable error logging/health checks.
- **i18n (Only When `languages.length > 1`):** keep all configured app languages in sync from day one (`devmap-plan/references/i18n-checklist.md`).

## 4. Privacy, Abuse & External Rules (Apply Only What Matches the Gate Above)

- **Open-Source & Repository Hygiene (All `open-source` / Public Repos):**
  - Zero hardcoded secrets, private endpoints, personal emails, or internal infrastructure assumptions.
  - Third-party dependency licenses are compatible with `license` in `.devmap/project.yaml`.
  - No "security by obscurity" — rely on real auth, validation, and cryptographic checks.

- **Privacy & Personal Data (If Collecting/Storing/Sending User Data):**
  - Minimize new PII collected; define storage location, visibility scope, retention period, and export/delete path.
  - **Indirect leaks:** do error messages ("already exists"), public counts, or metadata reveal another user's private state?
  - Default visibility should stay private until explicitly shared.

- **Abuse, Security & Minors (If `public`/`hybrid`, Multi-User, or Untrusted Input):**
  - Validate and bound all inputs (length, file size, MIME, pagination limits, path traversal).
  - Enforce server-side auth & object ownership (no IDOR / trust of client IDs); use unguessable tokens/IDs with expiry & rate limits.
  - User-generated content or invites: abuse reporting, blocking, and rate limits.
  - Minors safety (only if product allows/targets children): parental consent / restricted public contact where regulated.

- **Third-Party APIs & App Stores (If Applicable):**
  - Check API Terms of Service (allowed usage, caching limits, mandatory attribution, rate limits) and fallback when the API is unavailable/rate-limited.
  - Mobile/Marketplace rules: in-app account deletion, login parity, permission purpose strings, UGC moderation, digital-goods IAP compliance.

- **AI / ML Capabilities (If Using Models/LLMs):**
  - Disclose AI-generated content clearly when legally or UX-required; never pass unnecessary PII/secrets to model providers; enforce budget/token caps and graceful fallback on model failure/refusal.

---

## Red Flags (Push Back Immediately If Any Appear)
1. **Reinventing a shared module** instead of extending the existing module in `.devmap/modules/`.
2. **Scope creep inside one massive node** (>200 lines) instead of splitting a `big` feature into atomic sub-features + `idea` follow-ups.
3. **Silent data loss** (overwriting offline/unsaved edits, destructive migration without backup, unguarded concurrent writes).
4. **Online-only breakage in an offline-first product**, or missing error/empty states on primary flows.
5. **Untrusted public input or indirect PII leak** crossing from `public` directly into `internal` without validation/auth.
6. **Unbounded cost or missing ToS/retention rule** (forever-growing logs/storage, uncapped third-party/AI API fan-out, violating API terms).
