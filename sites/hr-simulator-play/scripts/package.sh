#!/usr/bin/env bash
# Usage: bash scripts/package.sh /absolute/path/to/deploy.tar
set -euo pipefail
cd "$(dirname "$0")/.."
archive="${1:?Supply an absolute path for the output tar}"
[[ "$archive" = /* && ! -e "$archive" ]] || { echo 'Use a new absolute archive path.' >&2; exit 1; }
node scripts/build.mjs
# Sites reads the manifest and D1 migration directory at the archive root.
# Worker and asset paths are relative to the project root, including dist/.
tar --format=ustar -cf "$archive" .openai/hosting.json drizzle/*.sql drizzle/meta/*.json dist/server/index.js dist/client/index.html dist/client/cards/*.jpg
