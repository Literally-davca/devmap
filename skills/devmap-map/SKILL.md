---
name: devmap-map
description: Map or remap an existing codebase (or an external sibling repo) into .devmap/ modules, security zones, and contracts using zero-LLM blueprint queries instead of scanning every file. Use when onboarding an active project or refreshing the map after external edits.
---

# DevMap Codebase Mapper

Map an existing codebase (or remap after changes) using `devmap blueprint` so you burn minimal tokens.

## 1. Zero-LLM Blueprint First
1. Run `devmap sync && devmap blueprint` (or `devmap blueprint --repo <alias>` for an external repo).
2. Read the returned buckets, mapped/unmapped status, HTTP endpoints, SQL objects, top hubs, and bucket dependencies. **Never read all source files.**

## 2. Choose Mapping Mode
Ask if unclear; otherwise run the requested mode:
- **`quick`:** Create/update `.devmap/modules/*.md` with `zone` (`public`/`auth`/`internal`) and key `code_refs` (endpoints, tables, hubs).
- **`standard`:** `quick` + register major existing implemented features (`status: done`, `implemented_in: [...]`) + flag obvious security/technical collisions (`collisions/*.md`).
- **`external`:** Register sibling repo under `external_repos` in `.devmap/project.yaml` (`alias`, `path`), run `devmap sync && devmap blueprint --repo <alias>`, and create contract modules referencing `@alias/path#symbol`.

## 3. Approval Gate & Idempotent Remap
- **New map (>3 proposed modules):** Present the proposed module list + zones (`public`/`auth`/`internal`) to the user for confirmation before writing `.devmap/modules/*.md`. (For <=3 modules, write directly and summarize.)
- **Remap (existing modules):** Check `devmap check` for `BROKEN_CODE_REF` and `UNMAPPED` buckets from `devmap blueprint`. Preserve all user notes/body sections; update only moved/new `code_refs` and add missing modules.
- **Importing `ROADMAP.md` / `PLAN.md` / `TODO.md`:** Never trust stale headings or regex-match status words (like "done"/"hotové") inside descriptions. Cross-verify every item against actual code with `devmap blueprint` / `devmap find` before assigning `done`, `planned`, or `idea`.
- Write all `.devmap/*.md` text in `devmap_lang` from `.devmap/project.yaml` (default `en`).
- Finish with `devmap sync && devmap check`.
