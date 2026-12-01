---
name: devmap
description: Core token-saving workflow for projects with .devmap/. Read project state via CLI queries, locate exact file:startLine-endLine ranges without scanning the whole codebase, implement approved work, and run zero-LLM sync/check. Use whenever .devmap/ exists or the user asks about project map, status, UI, or next task.
---

# DevMap Core

Know **what** to do and **where** to edit while burning minimal tokens.

## Strict Token-Diet Rules
1. **Never read `.devmap/code-graph.json` or `.devmap/graph.json` directly.** Always query via `devmap` CLI (or `devmap_*` MCP tools; `open` and `hook` are CLI-only).
2. **Start every session with `devmap status`** (~200–400 tokens). Read `NEEDS_AGENT_RECHECK`, `OPEN_BLOCKERS`, `BLOCKED`, `IN_PROGRESS`, `APPROVED_NEXT`, `FUNCTIONAL_OK`, and `OPEN_FIXES`. Write `.devmap/*.md` text in the project's `devmap_lang` (default `en`).
3. **Never grep or read full files first.** Run `devmap context <id>`, `devmap find <query>`, or `devmap blueprint` to get exact `file:StartLine-EndLine` spans, then read only those line ranges.
4. **Respect hard locks.** Never code a node linked to an open `blocker` collision. If a collision is `custom_proposal`, re-check it against `devmap impact` before proceeding.

## Coding Loop
1. Run `devmap status`.
2. Pick the highest-priority `APPROVED_NEXT` / `IN_PROGRESS` node (or handle `NEEDS_AGENT_RECHECK` first).
3. Move the picked node to active work: `devmap set-status <id> in_progress`.
4. Run `devmap context <id>`. If `zone` is `public` or `devmap impact` alerts on a `public <-> internal` boundary, read `references/security-public.md`.
5. Read only the reported `StartLine-EndLine` ranges.
6. Implement + run project tests.
7. **Mandatory before replying:** move the node to `review` with implemented symbol refs and where the user can verify it in the app/service (repeat `--verify` if there are multiple places):
   `devmap set-status <id> review --implemented "src/file.ts#fn" --verify "Settings -> Profile -> Save button"`
   (Never leave finished work in `approved`/`in_progress`, and never set `done` without explicit user confirmation.)
8. Finish with `devmap sync && devmap check`.

## Interactive Mind Map UI
- Launch with `devmap open` (or tell the user to double-click `.devmap/open.cmd` / `.devmap/open.command`).
- User decisions in the UI write straight to `.devmap/*.md` and are picked up by your next `devmap status`.
- Optional auto-sync on commits/merges: `devmap hook install`; safe trash delete: `devmap delete <id>`.

## Related Skills (Load Only When Needed)
- New project / exposure & license / concept: `devmap-concept`
- Map or remap existing / external codebase: `devmap-map`
- Collaborative feature design / shape an idea (`small` | `feature` | `big`): `devmap-feature`
- Technical collisions / solution options / blocker locks: `devmap-plan`
- Bugs / regressions / `fixes/` branch: `devmap-fix`
- Design direction / `functional_ok` UI polish: `devmap-design`
- Install / update DevMap from GitHub: `devmap-install`
