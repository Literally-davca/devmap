---
name: devmap-fix
description: Handle bugs, regressions, and repairs in .devmap/fixes/ as a dedicated root branch with cross-links to affected code symbols and features. Auto-archives done fixes to keep the map clean.
---

# DevMap Fix Branch Workflow

Track every repair as an atomic node in `.devmap/fixes/<id>.md` linked directly to the affected code and feature.

## 1. Locate & Assess Impact (Minimal Tokens)
1. Run `devmap find <bug-area>` and `devmap history <bug-area>` (check if a past fix already touched this area).
2. Run `devmap impact <symbol-or-file>` to see 1–2 hop callers, affected features, and security zones.
3. Read only the reported `StartLine-EndLine` spans.

## 2. Register the Fix Node
`devmap add fix <fix-id> --title "..." --summary "<1-line root cause/fix>" --zone <public|auth|internal> --links <feat-or-mod-id> --refs <file#symbol>`
- Cross-links (`--links` + `--refs`) automatically connect the `Opravy/Fixes` branch to the affected feature and code function.
- If the fix introduces a breaking contract or security change, create a `collision` node (`devmap-plan`) and lock until approved.

## 3. Implement, Verify & Archive
1. Mark active when starting: `devmap set-status <fix-id> in_progress`.
2. Implement the minimal fix and run tests.
3. **Mandatory before replying:** mark ready for user confirmation with implemented refs and where to verify the fix (repeat `--verify` for multiple places):
   `devmap set-status <fix-id> review --implemented "src/file.ts#fn" --verify "<URL / screen / command to verify>"`
   (Never leave finished fixes in `approved`/`in_progress`, and never set `done` yourself unless the user confirmed it.)
4. Run `devmap sync && devmap check`.
5. Once the user sets `done` (with optional `done_note`), the fix auto-archives (`archived: true`), hiding from the active map while remaining searchable via `devmap history`.
