# AGENTS.md

## Verify First
- Primary verification is `ruff check . && ruff format --check . && python -m pytest tests/ -v`.
- Run a focused test with `python -m pytest tests/test_miner.py -k project_mining -v` or the matching file in `tests/`.

## Repo Shape
- `mempalace/` is the product code. CLI entrypoints are `mempalace` via `mempalace.cli:main` and `python -m mempalace`.
- `mempalace/mcp_server.py` is the stdio MCP server. `mempalace/mcp_http_server.py` exposes the same handler over HTTP at `/mcp`.
- `tests/` covers `config`, `normalize`, `miner`, and `convo_miner`.
- `benchmarks/` are reproduction scripts, not part of normal CI.
- `hooks/` contains shell hooks for Claude/Codex autosave workflows, not core package logic.

## Setup And Tooling
- Dev install from docs is `pip install -e ".[dev]"`.
- CI does not use extras: it installs `-r requirements.txt` plus `pytest`, and installs `ruff` separately.
- Ruff is the enforced formatter/linter through pre-commit. Config lives in `pyproject.toml`: line length `100`, lint selects `E/F/W`, and `E501` is ignored.

## Runtime Quirks
- Palace storage defaults to `~/.mempalace/palace`. Override with `--palace`, `MEMPALACE_PALACE_PATH`, or `MEMPAL_PALACE_PATH`.
- The main Chroma collection name is `mempalace_drawers`.
- Project mining requires `mempalace.yaml` in the target directory; `mempalace init <dir>` generates config and may also write `entities.json`. Legacy `mempal.yaml` still loads.
- `mempalace mine --mode convos` uses exchange-pair chunking by default; `--extract general` switches to the general extractor.
- Re-mining skips files already present by `source_file`, so use a fresh temp palace path when you need a clean ingest test.

## Change Constraints
- Keep dependencies minimal. `CONTRIBUTING.md` explicitly says not to add new deps without discussion.
- Preserve the project's core behavior when editing ingest/retrieval paths: verbatim storage first, local-first operation, and zero API requirement by default.
