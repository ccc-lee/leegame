#!/bin/sh
# Measures frames per second with moving shapes in a real window: `sh tests/fps.sh [COUNT...]`.
# Leave the window in front while it runs, 12 seconds for each count.
#   pictures/s  pictures that were drawn            screen/s  frames that the window offered
#   gap         between two frames of the window    Lee       from the question to the answer: steps, picture, transport
#   drawing     the page's own part, without what the system does afterwards
#   canvas      its width in the screen's pixels: 800, or 1600 on a Retina screen
cd "$(dirname "$0")/.."
lee build -o build/Bench examples/Bench.lee || exit 1
echo "| shapes | pictures/s | screen/s | gap ms, 99% | Lee ms, half | Lee ms, 99% | drawing ms, half | drawing ms, 99% | canvas |"
echo "|---|---|---|---|---|---|---|---|---|"
for n in ${*:-100 500 1000 2000 5000}; do
  echo "| $n | $(LEEGAME_BENCH=$n LEEGUI_TEST_JS="$(cat tests/fps.js)" ./build/Bench 2>&1 | sed -n 's/^test: //p') |"
done
