When `.devmap/` exists in the workspace, activate the `devmap` skill and run `devmap status` before reading code.
Never read `.devmap/code-graph.json` or `.devmap/graph.json` directly—use `devmap` CLI queries (`status`, `context`, `find`, `impact`, `check`) and open only reported line ranges.
When starting work on an `approved` node, immediately run `devmap set-status <id> in_progress`.
Before giving your final reply after implementing and testing a node, ALWAYS run `devmap set-status <id> review --implemented "<file#symbol>" --verify "<where to check in app/service>"` (repeat `--verify` for multiple places) followed by `devmap sync && devmap check`. Never leave finished work in `approved`/`in_progress`, and never set `done` yourself unless the user explicitly confirmed it.
