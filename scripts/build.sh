#!/usr/bin/env bash
# Builds the family app server. The root portal (/) and all family tree
# routes are served directly by TanStack Start + Nitro.
#
#   bash scripts/build.sh      then: node apps/app/.output/server/index.mjs
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"

(cd "$root/apps/app" && pnpm exec vite build)
