#!/usr/bin/env bash

set -euo pipefail

ROOT="${1:-/home/howie/Documents/Github}"
PYTHON_BIN="${PYTHON_BIN:-/home/howie/Documents/Github/mempalace/.venv/bin/python}"
MEMPALACE_BIN="${MEMPALACE_BIN:-/home/howie/Documents/Github/mempalace/.venv/bin/mempalace}"
PALACE_PATH="${MEMPALACE_PALACE_PATH:-/home/howie/.mempalace/palace-repo-wings}"
AGENT_NAME="${AGENT_NAME:-opencode-repo-wings}"

export MEMPALACE_PALACE_PATH="$PALACE_PATH"

"$PYTHON_BIN" - <<'PY' "$ROOT" "$MEMPALACE_BIN" "$AGENT_NAME"
import subprocess
import sys
from pathlib import Path

root = Path(sys.argv[1]).expanduser().resolve()
mempalace_bin = sys.argv[2]
agent_name = sys.argv[3]

repos = [
    child
    for child in sorted(root.iterdir(), key=lambda p: p.name.lower())
    if child.is_dir() and (child / ".git").exists()
]

print(f"Mining {len(repos)} repos from {root}")
for repo in repos:
    print(f"=== {repo.name} ===", flush=True)
    subprocess.run(
        [mempalace_bin, "mine", str(repo), "--agent", agent_name],
        check=True,
    )
PY
