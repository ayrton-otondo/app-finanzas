#!/bin/sh
# Builds the web version and publishes it to the gh-pages branch.
set -e
cd "$(dirname "$0")/.."
out=$(mktemp -d)
npx expo export --platform web --clear --output-dir "$out"
cp "$out/index.html" "$out/404.html" # lets GitHub Pages open inner routes
touch "$out/.nojekyll"
url=$(git remote get-url origin)
cd "$out"
git init -q -b gh-pages
git add -A
git commit -qm "Web build"
git -c http.postBuffer=52428800 push -qf "$url" gh-pages
