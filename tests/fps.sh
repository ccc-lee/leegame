#!/bin/sh
# Measures frames per second with moving shapes in a real window: `sh tests/fps.sh [3d] [COUNT...]`. With 3d they are
# solids under a sun with shadows, and after each picture the page waits until the GPU has drawn it.
# `sh tests/fps.sh game NAME...` measures games, as they are when nobody plays.
# Leave the window in front while it runs, 12 seconds for each count.
#   pictures/s  pictures that were drawn            screen/s  frames that the window offered
#   gap         between two frames of the window    Lee       from the question to the answer: steps, picture, transport
#   drawing     the page's own part, without what the system does afterwards
#   canvas      its width in the screen's pixels: 800, or 1600 on a Retina screen
cd "$(dirname "$0")/.."
bench=Bench what=shapes
if [ "$1" = 3d ]; then bench=Bench3D; shift; fi
if [ "$1" = game ]; then what=game; shift; else lee build -o "build/$bench" "examples/$bench.lee" || exit 1; fi
echo "| $what | pictures/s | screen/s | gap ms, 99% | Lee ms, half | Lee ms, 99% | drawing ms, half | drawing ms, 99% | canvas |"
echo "|---|---|---|---|---|---|---|---|---|"
for n in ${*:-100 500 1000 2000 5000}; do
  if [ $what = game ]; then bench=$n; lee build -o "build/$n" "examples/$n.lee" || exit 1; fi
  echo "| $n | $(LEEGAME_BENCH=$n LEEGUI_TEST_JS="$(cat tests/fps.js)" "./build/$bench" 2>&1 | sed -n 's/^test: //p') |"
done
