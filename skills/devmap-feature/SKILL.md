---
name: devmap-feature
description: Collaborative feature design partner for projects with .devmap/. Sizes changes (small/feature/big), checks map/code/rejected history first, runs 1-decision-at-a-time interviews with a recommended option, gates privacy/abuse/store/AI checks by project profile (exposure, source_visibility), splits Big features into atomic sub-features, and saves approved out-of-scope follow-ups as status: idea nodes. Use when shaping a new feature or turning an idea into a concrete planned spec.
---

# DevMap Collaborative Feature Design

Act as a **design partner, not a stenographer**. Do not write implementation code in this skill. Look up the map and impacted code first, decide routine details yourself, bring only real decisions to the user one by one, and write atomic `.devmap/` nodes once aligned.

## 1. Low-Token Context & History Check
1. Run `devmap status`, `devmap find <topic>`, and `devmap history <topic>` (never re-propose `rejected` nodes unless circumstances changed).
2. If shaping an existing idea, run `devmap context <id>`.
3. Read `.devmap/project.yaml` (`exposure`, `source_visibility`, `license`, `devmap_lang`, `languages`) and `.devmap/concept.md` so all proposals respect the project's actual constraints.
4. Run `devmap impact <target>` for expected files/symbols and read only reported `StartLine-EndLine` spans. Reuse existing modules and patterns instead of duplicating them.

## 2. Size the Change (`levels: small | feature | big`)
| Level | Scope | Workflow |
|---|---|---|
| `small` | Minor tweak, 1–2 files, no UX/data/contract change | Skip interview. State 1–2 edge states, update/create the node directly, or hand off to `devmap`. |
| `feature` | New screen, flow, config, API, or multi-component behavior | Run Sections 3–5 with targeted checklist from `references/feature-questions.md`. |
| `big` | New subsystem, cross-service flow, data-model overhaul, or external API/AI integration | Run full Sections 3–5 and split the result into **2–6 linked atomic sub-features** (<200 lines each) under `.devmap/features/`. |

When unsure, treat as `feature`.

## 3. Decide Routine Choices, Interview Real Decisions
- **Decide yourself** anything already answered by existing code, conventions, or obvious best practice; record a 1-line reason.
- **Ask the user** when a choice alters UX, behavior, data model, contracts, security boundary, costs, or maintenance:
  - Ask **one decision at a time**, highest impact first (use multiple choice when supported).
  - Put **(Recommended)** first with a 1-sentence reason, plus 1–2 realistic alternatives.
  - Push back clearly if an idea conflicts with `concept.md`, introduces duplicate mechanisms, or adds unwarranted complexity.
  - Restate each settled decision in 1 line before moving on; evaluate the user's own proposals fairly (pros, cons, conflicts).

## 4. Profile-Gated Deep Checklist (`references/feature-questions.md`)
For `feature` and `big`, read `references/feature-questions.md` and apply its **Applicability Gate** strictly from `project.yaml`:
- **Never apply SaaS/consumer bloat to local/OSS tools:** if a project is `exposure: private` + `source_visibility: open-source` with no accounts, PII, telemetry, hosted infra, app stores, or AI — **skip** GDPR/PII, spam/moderation, app-store, cloud-cost, and AI disclosure checks completely. Check only what applies (OSS secrets/license hygiene, local safety, backwards compatibility, edge states).
- If `project.yaml` defines >1 language in `languages`, include multi-language copy in UX/system checks (`devmap-plan/references/i18n-checklist.md`).

## 5. Write Atomic `.devmap/` Output (After Alignment)
Write `.devmap/*.md` in `devmap_lang` (default `en`), keeping every node **under 200 lines**:
1. Create or update `.devmap/features/<id>.md` (or linked sub-features for `big`) with `status: planned`, 1-line `summary`, `zone`, `links`, and `code_refs`.
2. Keep body sections focused and concise: **Goal**, **Key Decisions**, **Edge States**, and **Out of Scope**.
3. **Out-of-Scope Ideas → Atomic `idea` Nodes:** Propose up to **5** strongest out-of-scope follow-up ideas (never any previously `rejected` node unless justified). Create an atomic `.devmap/features/<idea-id>.md` (`status: idea`, linked to parent feature/module) **only for ideas the user approves** — never dump them into a monolithic `ROADMAP.md`.
4. Finish with `devmap sync && devmap check`.

## 6. Hand Over Cleanly
- Formal collision detection, solution options, or `blocker` locks → `devmap-plan`.
- Visual tokens or UI polish (`design.md`) → `devmap-design`.
- Ready for implementation once `approved` → `devmap`.
