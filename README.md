# leegame

English | [繁體中文](README.tw.md)

A 2D and 3D game engine for [Lee](https://github.com/ccc-lee/lee), on [leegui](https://github.com/ccc-lee/leegui)'s window.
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

A 3D game is the same with a `Scene` instead of a list of shapes. [three.js](https://threejs.org) draws it, but the game
does not see that:

```lean
import Game
open Game

structure Cube where
  angle : Float := 0.0
  speed : Float := 0.02

def cube : Game3D Cube where
  title := "Cube"
  init _ := {}
  update input c :=
    let speed := if input.pressed "Space" then -c.speed else c.speed
    { angle := c.angle + speed, speed := speed }
  draw c :=
    { camera := { pos := ⟨0.0, 3.0, 6.0⟩, target := ⟨0.0, 0.8, 0.0⟩ }
      solids := [
        { shape := .box 5.0 0.2 5.0, pos := ⟨0.0, -0.1, 0.0⟩, color := .rgb 150 110 80 },
        { shape := .box 1.5 1.5 1.5, pos := ⟨0.0, 0.75, 0.0⟩, turn := .aroundY c.angle, color := .rgb 255 120 80 }]
      over := [.text 400.0 560.0 18.0 .center .white "Space: the other way"] }

def main : IO Unit := cube.run
```

## Build and run (macOS)

Needs Rust, the Xcode Command Line Tools and `lee` (`cargo install lee`). The two repositories sit side by side:

```sh
git clone https://github.com/ccc-lee/leegui
git clone https://github.com/ccc-lee/leegame
cd leegame
sh build.sh          # leegui's native library, then the examples into build/
./build/Blocks       # falling blocks, 2D
./build/TwistCube    # a cube with turning layers, 3D
./build/Lantern      # the first 2D game
./build/PaperBoat    # the first 3D game
```

After the first `sh build.sh`, `lee run examples/TwistCube.lee` works too, for each of them. Nothing is loaded from the network: three.js is in
[three/](three) and becomes a part of the program.

| Example | |
|---|---|
| `Lantern` | 提燈: carry a lantern through the night, catch fireflies, dodge the rain. Mouse, arrow keys or WASD |
| `Blocks` | 落下方塊: turn and drop falling pieces, fill rows to clear them. Left and right move, up turns clockwise and Z the other way, down falls faster, space drops, P pauses, Enter starts again. Ten rows make it faster; clearing `n` rows at once gives `n² × 100 × speed` points, and a dropped piece one for each row it falls |
| `Bounce` | the first program above |
| `Bench` | moving shapes, `LEEGAME_BENCH=2000 ./build/Bench` |
| `PaperBoat` | 紙船, in 3D: row a paper boat over a pond at night to the floating lanterns before the candle burns down. Up, left and right, or W, A and D |
| `TwistCube` | 轉轉方塊, in 3D: a cube of 3 × 3 × 3. Drag a sticker to turn its layer, or press F, B, L, R, U, D (Shift: the other way). Drag beside the cube, or use the arrow keys, to turn the whole cube. Space scrambles it, Enter turns it back to whole step by step |
| `Cube` | the second program above |
| `Bench3D` | moving solids, `LEEGAME_BENCH=2000 ./build/Bench3D` |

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

### 3D

x goes to the right, y up and z towards you. Angles are in radians.

| | |
|---|---|
| `Game3D σ` | as `Game σ`, but `draw : σ → Scene` |
| `Scene` | `camera`, `sky` (a colour), `fog` (the distance at which things are lost in it), `lights`, `shadows` (how far around the camera's target there are any), `solids`, `over : List Draw` (flat, on top: points, words). All have defaults |
| `Camera` | `pos`, `target`, `view` (degrees from top to bottom); `c.ray width height x y` is the way through a point of the picture, such as the mouse, and `c.seen width height p` where a point of the scene is in the picture |
| `Solid` | `shape`, `pos`, `turn`, `color` (with `c.fade 0.5` one sees through it), `rough`, `metal`, `glow` |
| `Shape3` | `.box w h d`, `.ball r`, `.oval w h d`, `.cylinder r h`, `.cone r h`, `.pyramid w h d`, `.ring r tube`, `.floor w d` |
| `Light` | `.ambient c power`, `.sun dir c power` (the first one throws shadows), `.lamp pos c power reach` (the 16 nearest to the camera's target are drawn) |
| `Vec3` | `⟨1.0, 2.0, 3.0⟩`, `+`, `-`, `scale`, `dot`, `cross`, `length`, `distance`, `unit`, `mix` |
| `Turn` | `.none`, `.aroundX a`, `.aroundY a`, `.aroundZ a`, `.around axis a`; `a * b` turns by `b` first; `t.apply v` |
| `Backend3D` | what shows the scenes; `Game.three` is three.js in leegui's window. `g.runOn backend seed` |

Solids with the same kind of shape, `rough` and `metal` are drawn in one go, whatever their size and colour.

## Tests

```sh
lee test             # the loop, input and picture encoding, without a window
sh tests/ui.sh       # plays Blocks, TwistCube, Lantern, PaperBoat, Bounce and Cube in a real window
sh tests/fps.sh      # frames per second with 100 to 5000 moving shapes; keep the window in front
sh tests/fps.sh 3d   # the same with solids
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

`sh tests/fps.sh 3d` on the same kind of machine and day. Every solid moves and turns, under a sun with shadows. "Drawing"
is until the GPU has the picture ready.

| moving solids | pictures per second | Lee, half (ms) | Lee, 99% (ms) | drawing, half (ms) |
|---|---|---|---|---|
| 100 | 60.0 | 3 | 6 | 4 |
| 500 | 60.0 | 5 | 9 | 5 |
| 1000 | 58.7 | 8 | 14 | 6 |
| 2000 | 34.9 | 16 | 29 | 9 |
| 5000 | 14.0 | 49 | 76 | 17 |

With 2000 it is mostly the text that Lee writes and the page reads, not three.js.

## Documentation

[doc/roadmap.md](doc/roadmap.md) (Traditional Chinese): how the parts fit together, what a frame does, the versions to
come (sprites, 3D models, sound, tile maps).

## License

[MIT](LICENSE). `three/three.c` holds [three.js](https://github.com/mrdoob/three.js) 0.188.0, also MIT:
[three/LICENSE](three/LICENSE). `sh three/build.sh` makes it from the npm package.
