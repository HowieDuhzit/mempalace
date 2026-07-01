# MemPalace OpenCode Setup

## MCP Repair

- [completed] Reproduce the local MCP failure path across OpenCode config, systemd, and live HTTP checks
- [completed] Identify the split-brain machine config with a dead stale remote unit and a separate active local unit
- [completed] Consolidate OpenCode and systemd onto one localhost-backed MCP HTTP service using a dedicated Python 3.12 runtime
- [completed] Verify the repaired service with direct HTTP checks and `opencode mcp list`

## Visualizer Build

- [in_progress] Inspect the current HTTP MCP response shape and browser integration constraints
- [pending] Add an isolated `visualizer/` app with Vite + React + React Three Fiber
- [pending] Implement a frontend data adapter for `mempalace_status` and `mempalace_get_taxonomy`
- [pending] Build the MVP 3D scene for wings, rooms, and drawer counts
- [pending] Make the HTTP transport usable from a browser dev server
- [pending] Verify the visualizer builds successfully
- [pending] Document how to run the visualizer locally against the MemPalace HTTP server

## Visualizer Effects

- [in_progress] Add effect-control state and UI for the 3D visualizer
- [pending] Add animated room-window lighting tied to drawer density
- [pending] Add post-processing passes and scene ambiance controls without new dependencies
- [pending] Verify the visualizer still builds after the effects pass

## Visualizer Immersion Pass

- [in_progress] Add camera presets and theme switching to the visualizer state model
- [pending] Add room focus treatment and animated tunnels between wings
- [pending] Restyle the visualizer shell to feel more immersive and intuitive
- [pending] Verify the visualizer build and smoke-test the updated experience

- [completed] Review repo docs and current OpenCode config
- [completed] Install MemPalace from this repo into a dedicated virtualenv
- [completed] Configure global OpenCode MCP integration for MemPalace
- [completed] Configure OpenCode permissions for `~/Documents/Github`
- [completed] Seed MemPalace config for the GitHub workspace and verify the CLI/MCP setup
- [completed] Add remote HTTP transport for MemPalace MCP
- [completed] Switch OpenCode to the Tailscale remote MCP URL
- [completed] Run MemPalace remote MCP as a persistent user service
- [completed] Verify remote MCP connectivity and record the firewall command needed for UFW
- [completed] Add conservative scanner exclusions for generated/build artifacts
- [completed] Restart the GitHub workspace miner with the new exclusions
- [completed] Generate one `mempalace.yaml` per git repo under `~/Documents/Github`
- [completed] Switch to a fresh palace path for one-wing-per-repo indexing
- [completed] Start a new background mining pass that indexes each repo separately
- [completed] Verify the new palace and remote MCP config point to the repo-wing layout

## Review

- Diagnosed local MCP drift: OpenCode was pointed at a Tailscale URL, `mempalace-mcp-remote.service` was dead, and a separate `mempalace-mcp.service` was actually serving the socket.
- Switched OpenCode to `http://127.0.0.1:8765/mcp`, disabled the stale remote unit, and standardized the canonical service on `mempalace-mcp.service`.
- Created `/home/howie/.mempalace/mcp-venv` on Python `3.12.12`, installed the repo there editable, and pointed the service at that runtime to avoid the repeated long-lived `python 3.14` segfaults seen in `journalctl`.
- Verified the repaired MCP with `systemctl --user`, direct `initialize`, `tools/list`, and `tools/call` requests, plus `opencode mcp list` showing `mempalace` connected on localhost.

- Added an immersion pass to the visualizer with theme presets, camera presets, animated tunnels, room focus halos, and a more cinematic control-room layout.
- Fixed the Three.js post-processing runtime crash by replacing unsupported composer reset logic and guarding pass-uniform updates.
- Added an inline favicon so the visualizer no longer logs a missing `/favicon.ico` request in dev.
- Verified the immersive redesign with `npm run build` and a browser smoke test against the live dev server.
- Upgraded the visualizer with animated room-window lighting, a dedicated effects control panel, and post-processing passes for bloom, film grain, RGB shift, and vignette.
- Kept the effects stack dependency-free by using `three/examples` post-processing passes already available through the existing frontend toolchain.
- Verified the updated visualizer still builds with `npm run build` inside `visualizer/`.
- Added an isolated `visualizer/` app using Vite, React, React Three Fiber, and Drei.
- Built an MVP 3D palace layout driven by `mempalace_status` and `mempalace_get_taxonomy`.
- Added a frontend MCP adapter that calls the existing HTTP transport and normalizes taxonomy into wing and room scene data.
- Updated `mempalace/mcp_http_server.py` to answer browser `OPTIONS` preflights and emit CORS headers for allowed origins.
- Verified the frontend builds with `npm run build` inside `visualizer/`.
- Verified backend compatibility with `uv run --with ruff ruff check .`, `uv run --with ruff ruff format --check .`, `uv run --with pytest pytest tests/ -v`, and a live HTTP preflight check against `mempalace.mcp_http_server`.

- Installed MemPalace in `/home/howie/Documents/Github/mempalace/.venv`.
- Added a global OpenCode MCP server named `mempalace` pointing at `python -m mempalace.mcp_server` in that virtualenv.
- Allowed OpenCode external-directory access for `~/Documents/Github/**` in `~/.config/opencode/opencode.json`.
- Wrote `~/.mempalace/config.json` with palace storage at `/home/howie/.mempalace/palace`.
- Wrote `/home/howie/Documents/Github/mempalace.yaml` as a workspace taxonomy for the GitHub directory.
- Verified `opencode mcp list` shows `mempalace` connected.
- Verified the MemPalace CLI can read the new config and the palace now contains indexed drawers.
- A full `mempalace mine /home/howie/Documents/Github` pass is still running in the background under PID `568438`.
- Added `mempalace/mcp_http_server.py` to expose the existing MCP handler over Streamable HTTP.
- Added a user service at `~/.config/systemd/user/mempalace-mcp-remote.service` bound to `100.86.200.66:8765`.
- Switched OpenCode to remote MCP mode at `http://100.86.200.66:8765/mcp` and verified `opencode mcp list` still shows `mempalace` connected.
- Verified the remote endpoint answers an MCP `initialize` request over HTTP.
- UFW is active, but opening the firewall could not be executed from this session because `sudo` requires an interactive password.
- Updated `mempalace/mempalace/miner.py` to skip additional build/cache directories, lock/generated metadata files, and minified/source-map assets.
- Reduced the GitHub workspace scan set from `14396` candidate files to `11563`.
- Restarted the background miner; the new process is running under PID `2188235`.
- Generated `mempalace.yaml` files in all 49 git repos under `~/Documents/Github`, with each repo mapped to its own wing and auto-detected rooms.
- Added `scripts/mine_github_repos.sh` to mine all git repos one-by-one into a shared palace.
- Switched the default palace path to `/home/howie/.mempalace/palace-repo-wings` in both `~/.mempalace/config.json` and the user systemd service.
- Stopped the old workspace-wide miner and started a new repo-by-repo miner using `scripts/mine_github_repos.sh`.
- Verified the remote MCP endpoint now serves the new repo-wing palace, with `00doge` already appearing as its own wing.
