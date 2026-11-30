---
name: devmap-install
description: Install DevMap from GitHub on a new machine or check and apply updates for all DevMap skills, rules, CLI, and plugins based on released GitHub versions. Use when installing DevMap, setting up skills across agents, or checking/updating DevMap to a newer release.
---

# DevMap Install & Update

Install DevMap from GitHub or update installed skills, rules, plugin, and engine to the latest released version.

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

## Mode B: Check & Update Existing Install
1. Check current vs. latest GitHub release without modifying files:
   `devmap update --check` (or `node "<devmap-home>/engine/cli.mjs" update --check --repo <owner>/<repo>`).
2. Report `currentVersion`, `latestVersion`, and release notes to the user.
3. If an update is available and approved, run:
   `devmap update` (this fetches tags, checks out the latest release, and re-runs `install.mjs` to refresh all 6 skills, `rules/AGENTS.md`, Antigravity plugin, and CLI shims).
4. **Safety:** Never pass `--force` over a dirty working tree without explicit user approval—warn the user about uncommitted changes first.

## Post-Install Verification
- Run `devmap version` (or `~/.devmap/bin/devmap.cmd version` on Windows).
- In Antigravity, changes to skills/plugin load automatically on the next turn; the user can manage it via `[devmap](customization://devmap)`.
