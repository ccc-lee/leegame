#!/bin/sh
# Plays the built games in a real window: `sh tests/ui.sh [NAME...]`. tests/ui/NAME.js runs in the page of
# examples/NAME.lee (leegui's LEEGUI_TEST_JS) and reports one line, which must be the one in its first line.
cd "$(dirname "$0")/.."
fail=0
for js in ${*:-tests/ui/*.js}; do
  name=$(basename "$js" .js); js=tests/ui/$name.js
  lee build -o "build/$name" "examples/$name.lee" || exit 1
  expected=$(sed -n '1s|^// ||p' "$js")
  LEEGUI_TEST_JS="$(cat "$js")" "./build/$name" > "build/$name.out" 2>&1 & game=$!
  ( sleep 180; kill $game ) >/dev/null 2>&1 & dog=$!
  wait $game; kill $dog 2>/dev/null
  actual=$(sed -n 's/^test: //p' "build/$name.out")
  if [ "$actual" = "$expected" ]; then echo "$name: ok"
  else echo "$name: FAILED"; echo "  expected: $expected"; echo "  actual:   $actual"; cat "build/$name.out"; fail=1; fi
done
exit $fail
