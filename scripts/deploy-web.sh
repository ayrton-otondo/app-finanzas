#!/bin/sh
# Builds the web version and publishes it to the gh-pages branch.
set -e
cd "$(dirname "$0")/.."
out=$(mktemp -d)
./scripts/build-web.sh "$out"
url=$(git remote get-url origin)
cd "$out"
git init -q -b gh-pages
git add -A
git commit -qm "Web build"
git -c http.postBuffer=52428800 push -qf "$url" gh-pages
