#!/bin/sh
# Builds leegui's native library (in ../leegui) and the examples, into build/.
set -e
cd "$(dirname "$0")"
sh ../leegui/native/build.sh
# The first `lee build` after installing lee also builds its back end, which fails in a project with
# leegui (https://github.com/ccc-lee/lee/pull/2), so an empty program outside this one goes first.
tmp=$(mktemp -d)
echo 'def main : IO Unit := pure ()' > "$tmp/first.lee"
(cd "$tmp" && lee build -o first first.lee)
rm -r "$tmp"
for f in examples/*.lee; do lee build -o "build/$(basename "$f" .lee)" "$f"; done
