#!/bin/sh
# Builds the installable web version into the given folder.
set -e
out=${1:?"usage: build-web.sh <folder>"}
cd "$(dirname "$0")/.."
npx expo export --platform web --clear --output-dir "$out"
node scripts/pwa.mjs "$out"
touch "$out/.nojekyll"
