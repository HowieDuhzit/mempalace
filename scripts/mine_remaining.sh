#!/usr/bin/env bash
set -euo pipefail

REPOS=(
  "avatar-creator"
  "Axe"
  "BagCord"
  "BrowserQuest"
  "CampKit"
  "deep-live-cam"
  "DriveBall"
  "gb-recompiled"
  "Homepage"
  "hyperfy-ref"
  "hytopia-source"
  "idirate"
  "Ikemen-GO"
  "Junkyard-Casino"
  "MedAI"
  "mempalace"
  "meshy-to-vrm"
  "narcuda"
  "OmaDev"
  "OmaProot"
  "omarchy"
  "omaterm"
  "PetEngine"
  "plasmanet-discord"
  "R2Test"
  "recordly"
  "RexToolbox"
  "RexToolbox2"
  "Saorify"
  "SchizoChatter"
  "Shadowbroker"
  "SolChess"
  "SolPC"
  "Tabl3"
  "TermuxScripts"
  "TrashyGame"
  "tui-board"
  "VibeSurfer"
  "VRMatey"
  "white"
  "Widgets"
  "writebook-sleepystudio"
  "x-algorithm"
)

PALACE_PATH="/home/howie/.mempalace/palace-repo-wings"
PYTHON_BIN="/home/howie/Documents/Github/mempalace/.venv/bin/python"
MEMPALACE_BIN="/home/howie/Documents/Github/mempalace/.venv/bin/mempalace"
AGENT_NAME="opencode-repo-wings"

export MEMPALACE_PALACE_PATH="$PALACE_PATH"

ROOT="/home/howie/Documents/Github"

echo "Mining ${#REPOS[@]} repos into $PALACE_PATH"

for repo in "${REPOS[@]}"; do
  repo_path="$ROOT/$repo"
  if [ -d "$repo_path" ]; then
    echo "=== Mining $repo ==="
    $MEMPALACE_BIN mine "$repo_path" --agent "$AGENT_NAME"
  else
    echo "Skipping $repo - not found"
  fi
done

echo "Done! Mined ${#REPOS[@]} repos"