#!/usr/bin/env bash
# Ensures Docker Desktop credential helpers are on PATH (fixes
# "docker-credential-desktop: executable file not found" during image pulls).
set -euo pipefail

if [[ -d "/Applications/Docker.app/Contents/Resources/bin" ]]; then
  export PATH="/Applications/Docker.app/Contents/Resources/bin:$PATH"
fi
if [[ -d "/opt/docker-desktop/bin" ]]; then
  export PATH="/opt/docker-desktop/bin:$PATH"
fi

exec docker compose "$@"
