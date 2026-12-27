# leegame

[English](README.md) | 繁體中文

用 [Lee](https://github.com/ccc-lee/lee) 寫 2D 遊戲的引擎，畫在 [leegui](https://github.com/ccc-lee/leegui) 的視窗裡。
遊戲是三個純函數，視窗、時間、輸入和繪圖都交給引擎。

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

## 建置與執行（macOS）

需要 Rust、Xcode Command Line Tools 與 `lee`（`cargo install lee`）。兩個 repository 放在同一個目錄下：

```sh
git clone https://github.com/ccc-lee/leegui
git clone https://github.com/ccc-lee/leegame
cd leegame
sh build.sh          # leegui 的原生函式庫，再把範例編到 build/
./build/Lantern      # 遊戲
```

第一次 `sh build.sh` 之後，也可以用 `lee run examples/Lantern.lee`。

| 範例 | |
|---|---|
| `Lantern` | 提燈：提著燈走過夜晚，收集螢火蟲，躲開雨滴。用滑鼠、方向鍵或 WASD |
| `Bounce` | 上面那個程式 |
| `Bench` | 很多會動的圖形，`LEEGAME_BENCH=2000 ./build/Bench` |

在自己的專案裡使用：`lee add leegame --path ../leegame`，然後 `import leegame`。

## API

| | |
|---|---|
| `Game σ` | `title`、`width` 和 `height`（800 × 600）、`init : Nat → σ`（參數是亂數種子）、`update : Input → σ → σ`（走 1/60 秒）、`draw : σ → List Draw` |
| `g.run` | 開視窗，玩到視窗關閉 |
| `Draw` | `.clear c`、`.rect x y w h c`、`.circle x y r c`、`.line x1 y1 x2 y2 width c`、`.text x y size align c s`；後面的蓋住前面的 |
| `Color` | `.rgb 255 200 80`、`c.fade 0.5` |
| `Input` | `held key`、`pressed key`（上一步之後按下的）、`heldAny`、`pressedAny`、`mouseX`、`mouseY` |
| 按鍵 | 鍵盤上的位置，和 `KeyboardEvent.code` 一樣：`KeyA`、`Space`、`ArrowLeft`；滑鼠鍵是 `Mouse0`、`Mouse2` |
| 碰撞 | `circlesTouch`、`rectsTouch`、`circleTouchesRect`、`clamp` |
| `Backend` | 負責顯示畫面；`Game.canvas` 是 leegui 的視窗。`g.runOn backend seed` |

視窗會縮放畫面，座標永遠是遊戲自己的。亂數用 `import Std.Random`，把產生器放在狀態裡。

## 測試

```sh
lee test             # 迴圈、輸入和畫面編碼，不開視窗
sh tests/ui.sh       # 在真的視窗裡玩「提燈」和 Bounce
sh tests/fps.sh      # 100 到 5000 個會動的圖形，每秒畫幾格；量的時候讓視窗留在最前面
```

## 速度

`sh tests/fps.sh` 在 GitHub 的 macOS 機器上的結果（macOS 26.7，3 核心的虛擬 Apple M1，不是真的 Mac），每種數量量十秒，2026-12-27。
視窗每秒給 60 格。「Lee」是從網頁提問到收到回答：走一步、算出畫面，加上來回傳遞。

| 會動的圖形 | 每秒畫幾格 | Lee，一半在此之內（ms） | Lee，99% 在此之內（ms） |
|---|---|---|---|
| 100 | 59.9 | 2 | 5 |
| 500 | 59.9 | 4 | 7 |
| 1000 | 60.0 | 4 | 7 |
| 2000 | 60.0 | 5 | 7 |
| 5000 | 55.8 | 11 | 16 |

## 文件

[doc/roadmap.md](doc/roadmap.md)：各部分怎麼接起來、一格畫面怎麼走、之後的版本（精靈圖、音效、地圖格）。

## 授權

[MIT](LICENSE)
