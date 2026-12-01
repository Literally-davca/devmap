---
name: devmap-install
description: Install DevMap from GitHub, update DevMap skills/engine to a newer GitHub release, and losslessly migrate existing project .devmap/ files (with automatic backup and zero data loss). Use when installing, updating DevMap, or upgrading an existing project's .devmap/ format.
---

# DevMap Install, Update & Project Migration

Manage DevMap installation from GitHub, release updates, and lossless `.devmap/` project upgrades.

## Windows Rule
Never invoke `npm` from PowerShell if script execution policy blocks `.ps1`. Use `node` and `git` directly (zero npm dependencies are required).

## Mode A: Fresh Install (DevMap Not Installed Yet)
1. Check prerequisites: `node -v` (>=20) and `git --version`.
2. Default repository is `Literally-davca/devmap` (or use the user's `--repo <owner>/<repo>` override).
3. Clone and install:
   ```bash
   git clone https://github.com/Literally-davca/devmap.git ~/.devmap/src
   node ~/.devmap/src/install.mjs --repo Literally-davca/devmap
   ```
   (Add `--mcp` if the user wants the MCP server JSON snippet for Claude Desktop / ChatGPT MCP.)
4. Verify with `node ~/.devmap/src/engine/cli.mjs version`.

## Mode B: Update DevMap Engine, Skills & Plugins
1. Check current vs. latest GitHub release without modifying files:
   `devmap update --check` (or `node "<devmap-home>/engine/cli.mjs" update --check --repo Literally-davca/devmap`).
2. Report `currentVersion`, `latestVersion`, and release notes to the user.
3. If an update is available and approved, run:
   `devmap update` (fetches tags, checks out latest release, refreshes all 8 skills across installed targets, `rules/AGENTS.md` in the Antigravity plugin, and CLI shims).
   - **Safety:** Never pass `--force` over a dirty working tree without explicit user approval.

## Mode C: Upgrade / Migrate Existing Project `.devmap/` Files (Lossless)
When DevMap updates its schema/formatting or a project already has `.devmap/` from an older version:
1. Preview what will change without modifying anything:
   `devmap migrate --dry-run`
2. Apply safely:
   `devmap migrate` (or run `devmap update --migrate` directly inside the project).
   - **Guaranteed lossless:** preserves every existing `.md` file, markdown body, `done_note`, `polish_note`, `rejected_reason`, `options`, and custom YAML keys.
   - **Automatic backup:** copies original versions of any modified file into `.devmap/.backups/<timestamp>/` (with `.gitignore`) before writing.
   - Upgrades `project.yaml` (`profile` → `exposure`, adds `schema_version`, `source_visibility`, `license`, `devmap_lang`), normalizes `.md` frontmatter formatting, refreshes `open.cmd`/`open.command`, and runs `devmap sync`.

## Post-Install Verification
- Run `devmap version` (or `~/.devmap/bin/devmap.cmd version` on Windows).
- Always finish by showing the user a concise summary with:
  1. The installed/updated **DevMap version** (`devmap version`),
  2. All **available skills** and their levels/modes (`devmap-map`: `quick` | `standard` | `external`; `devmap-feature`: `small` | `feature` | `big`; `devmap-concept`: `exposure` + `source`; `devmap-plan`: `blocker` | `warning` + 4 collision types; `devmap-install`: `install` | `update` | `migrate`; plus `devmap`, `devmap-fix`, `devmap-design`),
  3. In Antigravity, updated skills/plugin load automatically on the next turn; manage via `[devmap](customization://devmap)`.
