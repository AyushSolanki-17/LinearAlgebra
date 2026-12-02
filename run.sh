#!/usr/bin/env bash
# Usage: ./run.sh [dev|build|start]   (default: dev)
set -euo pipefail
cd "$(dirname "$0")/app"

if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  npm install
fi

case "${1:-dev}" in
  dev)   exec npm run dev ;;
  build) exec npm run build ;;
  start) [ -d .next ] || npm run build; exec npm run start ;;
  *) echo "Usage: ./run.sh [dev|build|start]"; exit 1 ;;
esac
