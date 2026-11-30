When `.devmap/` exists in the workspace, activate the `devmap` skill and run `devmap status` before reading code.
Never read `.devmap/code-graph.json` or `.devmap/graph.json` directly—use `devmap` CLI queries (`status`, `context`, `find`, `impact`, `check`) and open only reported line ranges.
