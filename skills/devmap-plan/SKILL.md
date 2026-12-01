---
name: devmap-plan
description: Plan a feature in .devmap/ without bloating a single file. Checks impact radius and rejected history, detects technical/security/architecture/product collisions, proposes 1-3 options with recommended first, and enforces blocker locks until the user decides.
---

# DevMap Feature & Collision Planning

If scope, UX, or product decisions are still unclear — or you are shaping a rough `idea` — run `devmap-feature` first. Plan atomically into `.devmap/features/<id>.md` and `.devmap/collisions/<id>.md`.

## 1. Check Impact & Memory First (Low Tokens)
1. Run `devmap find <topic>` and `devmap history <topic>` (avoid re-proposing `rejected` ideas unless circumstances changed).
2. Run `devmap impact <target-file-or-symbol>` for any code you expect to touch.
3. Read only the exact `StartLine-EndLine` spans returned.

## 2. Create Atomic Feature File
Use `devmap add feature <id> --title "..." --summary "<1-line summary>" --zone <public|auth|internal> --links <mod-id> --refs <file#symbol>` (see `references/node-schemas.md` if editing YAML directly).
Inside `.devmap/features/<id>.md` body keep only what matters:
- **Goal** (1–2 lines)
- **Edge States:** empty, loading, offline, error, many items, delete/undo
- **Out of Scope** (bullet list)
- If `project.yaml` has >1 language, read `references/i18n-checklist.md`.
- If `zone` is `public` or crosses `public <-> internal`, read `references/security-public.md`.

## 3. Detect & Record All 4 Collision Types
Check every planned feature against the map and code graph:
- `technical` — shared DB table, API contract, state/race condition, breaking callers.
- `security` — `public -> internal` leak, missing auth, validation, rate-limit, PII exposure.
- `architecture` — violates `concept.md` (offline/online) or `design.md` tokens, duplicates shared module.
- `product` — conflicts with another feature or a `rejected` node.

For each collision, create `.devmap/collisions/<col-id>.md` (`severity: blocker` or `warning`) with 1–3 options (`A`, `B`, `C`), **recommended option first**, with concise `pros` and `cons` (via `devmap add collision ... --options-json '[...]'`, MCP `devmap_add`, or direct frontmatter). Set affected feature status to `blocked` for `blocker` collisions; when the collision is later `resolved` or `dismissed` and no other open blockers remain, DevMap automatically returns affected `blocked` nodes to `planned`.

## 4. Handle User Decisions & Custom Proposals
- **Blocker lock:** NEVER move a blocked node to `in_progress` until the user approves an option in the UI or chat.
- **`custom_proposal`:** When `devmap status` shows `NEEDS_AGENT_RECHECK`, inspect `custom_solution`, run `devmap impact`, verify no new collisions arise, then either mark `resolved` (`devmap set-status <col-id> resolved`) or explain the new collision.
- Finish with `devmap sync && devmap check`.
