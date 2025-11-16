#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

# For now, app-user build is represented by full backend build + Playwright project checks
npm run build
npm run test:playwright:app-user


