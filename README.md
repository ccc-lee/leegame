# leegame

English | [繁體中文](README.tw.md)

A 2D game engine for [Lee](https://github.com/ccc-lee/lee), on [leegui](https://github.com/ccc-lee/leegui)'s window.
A game is three pure functions; the engine takes care of the window, time, input and drawing.

```lean
import Game
open Game

structure Ball where
  x : Float
  dx : Float

def bounce : Game Ball where
  title := "Bounce"
  init _ := { x := 100.0, dx := 4.0 }
  update input b :=
    if input.pressed "Space" then { b with dx := -b.dx } else { b with x := b.x + b.dx }
  draw b := [.clear (.rgb 20 24 40), .circle b.x 300.0 20.0 (.rgb 255 200 80)]

def main : IO Unit := bounce.run
```

## Build and run (macOS)

Needs Rust, the Xcode Command Line Tools and `lee` (`cargo install lee`). The two repositories sit side by side:

```sh
git clone https://github.com/ccc-lee/leegui
git clone https://github.com/ccc-lee/leegame
cd leegame
sh build.sh          # leegui's native library, then the examples into build/
./build/Lantern      # the game
```

After the first `sh build.sh`, `lee run examples/Lantern.lee` works too.

| Example | |
|---|---|
| `Lantern` | 提燈: carry a lantern through the night, catch fireflies, dodge the rain. Mouse, arrow keys or WASD |
| `Bounce` | the program above |
| `Bench` | moving shapes, `LEEGAME_BENCH=2000 ./build/Bench` |

In a project of your own: `lee add leegame --path ../leegame`, then `import leegame`.

## API

| | |
|---|---|
| `Game σ` | `title`, `width` and `height` (800 × 600), `init : Nat → σ` (from a random seed), `update : Input → σ → σ` (one step of 1/60 s), `draw : σ → List Draw` |
| `g.run` | opens the window and plays until it is closed |
| `Draw` | `.clear c`, `.rect x y w h c`, `.circle x y r c`, `.line x1 y1 x2 y2 width c`, `.text x y size align c s`; later ones cover earlier ones |
| `Color` | `.rgb 255 200 80`, `c.fade 0.5` |
| `Input` | `held key`, `pressed key` (went down since the last step), `heldAny`, `pressedAny`, `mouseX`, `mouseY` |
| keys | places on the keyboard, as `KeyboardEvent.code`: `KeyA`, `Space`, `ArrowLeft`; mouse buttons are `Mouse0`, `Mouse2` |
| collisions | `circlesTouch`, `rectsTouch`, `circleTouchesRect`, `clamp` |
| `Backend` | what shows the pictures; `Game.canvas` is leegui's window. `g.runOn backend seed` |

The window scales the picture; coordinates are always the game's own. `import Std.Random` has random numbers: keep the
generator in the state.

## Tests

```sh
lee test             # the loop, input and picture encoding, without a window
sh tests/ui.sh       # plays Lantern and Bounce in a real window
sh tests/fps.sh      # frames per second with 100 to 5000 moving shapes; keep the window in front
```

## Speed

`sh tests/fps.sh` on GitHub's macOS machine (macOS 26.7, a virtual Apple M1 with 3 cores, not a Mac on a desk), ten
seconds each, 2026-12-27. The window offered 60 frames a second. "Lee" is from the page's question to the answer: the
step, the picture and the way there and back.

| moving shapes | pictures per second | Lee, half (ms) | Lee, 99% (ms) |
|---|---|---|---|
| 100 | 59.9 | 2 | 5 |
| 500 | 59.9 | 4 | 7 |
| 1000 | 60.0 | 4 | 7 |
| 2000 | 60.0 | 5 | 7 |
| 5000 | 55.8 | 11 | 16 |

## Documentation

[doc/roadmap.md](doc/roadmap.md) (Traditional Chinese): how the parts fit together, what a frame does, the versions to
come (sprites, sound, tile maps).

## License

[MIT](LICENSE)
