# leegame

[English](README.md) | 繁體中文

用 [Lee](https://github.com/ccc-lee/lee) 寫 2D 和 3D 遊戲的引擎，畫在 [leegui](https://github.com/ccc-lee/leegui) 的視窗裡。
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

3D 遊戲也一樣，只是 `draw` 給的是一個 `Scene`，不是一串圖形。畫的是 [three.js](https://threejs.org)，但遊戲程式看不到它：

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

## 建置與執行（macOS）

需要 Rust、Xcode Command Line Tools 與 `lee`（`cargo install lee`）。兩個 repository 放在同一個目錄下：

```sh
git clone https://github.com/ccc-lee/leegui
git clone https://github.com/ccc-lee/leegame
cd leegame
sh build.sh          # leegui 的原生函式庫，再把範例編到 build/
./build/Courier      # 送信（2D）
./build/Marble       # 玻璃珠（3D）
```

第一次 `sh build.sh` 之後，也可以用 `lee run examples/Courier.lee`，其他範例也一樣。執行時不用網路：three.js 放在 [three/](three)，會編進程式裡。

| 範例 | |
|---|---|
| `Courier` | 送信：跑跑跳跳穿過三個村子，把信送到郵筒。左右鍵（或 A、D）跑，空白鍵、上鍵或 W 跳，按久一點跳得高。甲蟲可以踩，刺蝟不行；有三顆心，掉下去會從旗子那裡繼續。P 暫停，Enter 從村口重來 |
| `Chimes` | 敲風鈴：用木板把球頂回去，敲完所有風鈴，共五關，每一排是一個音。用滑鼠或左右鍵（A、D），空白鍵或點一下放球，P 暫停。銅的要敲兩次，石頭的敲不破，掉下來的紙條接到有幫助 |
| `StoneLamps` | 推石燈：把石燈推到底座上，共十二座花園。用方向鍵或 WASD，Z 退一步（退幾步都行），R 重來，N 下一座，B 上一座 |
| `PaperPlane` | 紙飛機：飛過三頁筆記本，躲開墨水，打空每頁最後的墨水瓶。用方向鍵、WASD 或滑鼠，星星會自己射，空白鍵或點一下用橡皮擦，Shift 慢慢飛，P 暫停。只有紅點會被打中 |
| `Marble` | 玻璃珠（3D）：讓玻璃珠滾過空中的木板，滾進銅碗，共三條路，有浮板和轉桿。用方向鍵或 WASD，P 暫停，Enter 從起點重來 |
| `Lantern` | 提燈：提著燈走過夜晚，收集螢火蟲，躲開雨滴。用滑鼠、方向鍵或 WASD |
| `Blocks` | 落下方塊：轉動落下的方塊，排滿一行就消掉。左右鍵移動，上鍵順時針轉，Z 逆時針轉，下鍵加快，空白鍵直接落到底，P 暫停，Enter 重來。每消十行就變快，一次消 `n` 行得 `n² × 100 × 速度` 分，按空白鍵落下的每一格再得 1 分 |
| `Bounce` | 上面第一個程式 |
| `Bench` | 很多會動的圖形，`LEEGAME_BENCH=2000 ./build/Bench` |
| `PaperBoat` | 紙船（3D）：夜裡在池塘上划紙船，趁蠟燭燒完之前去收水燈。用上、左、右鍵，或 W、A、D |
| `TwistCube` | 轉轉方塊（3D）：3 × 3 × 3 的方塊。拖色片轉一層，或按 F、B、L、R、U、D（加 Shift 反轉）。拖方塊旁邊或按方向鍵，轉整個方塊。空白鍵打亂，Enter 一步一步轉回原樣 |
| `Cube` | 上面第二個程式 |
| `Bench3D` | 很多會動的立體，`LEEGAME_BENCH=2000 ./build/Bench3D` |

M 開關遊戲的聲音。有聲音的是 `Courier`、`Chimes`、`StoneLamps`、`PaperPlane` 和 `Marble`。

在自己的專案裡使用：`lee add leegame --path ../leegame`，然後 `import leegame`。

## API

| | |
|---|---|
| `Game σ` | `title`、`width` 和 `height`（800 × 600）、`init : Nat → σ`（參數是亂數種子）、`update : Input → σ → σ`（走 1/60 秒）、`draw : σ → List Draw`；要有聲音就再加 `sounds : σ → List Sound`，說走完一步後要響起什麼 |
| `g.run` | 開視窗，玩到視窗關閉 |
| `Draw` | `.clear c`、`.rect x y w h c`、`.circle x y r c`、`.line x1 y1 x2 y2 width c`、`.polygon corners c`、`.round x y w h r c`（圓角）、`.gradient x y w h top bottom`（漸層）、`.text x y size align c s`；後面的蓋住前面的 |
| `Color` | `.rgb 255 200 80`、`c.fade 0.5`、`c.mix d 0.5` |
| `Sound` | `wave`（`.sine`、`.triangle`、`.square`、`.saw`、`.noise`）、`pitch`（`key 60` 是中央 C）、`slide`（滑到哪個音高）、`length`、`volume`、`delay`。不用音檔。`mute` 的鍵（M）開關聲音 |
| `Tune` | `.read pace voice "C4 . E4+G4 ."`；`t.now step` 是那一步要響起的音。步數記在狀態裡，遊戲暫停音樂就停 |
| `View` | 大世界裡看到的一部分：`v.look width height shapes` 移動圖形並略過看不到的，`v.within` 不讓畫面超出世界，`v.place` 是滑鼠指到的地方 |
| `Tiles` | 用文字寫的格子地圖：`.read side rows`、`t.get column row`、`t.under x y w h`、`t.all p`。`t.move wall ledge body` 移動一個 `Body`，碰到牆或地就停 |
| `Input` | `held key`、`pressed key`（上一步之後按下的）、`heldAny`、`pressedAny`、`mouseX`、`mouseY` |
| 按鍵 | 鍵盤上的位置，和 `KeyboardEvent.code` 一樣：`KeyA`、`Space`、`ArrowLeft`；滑鼠鍵是 `Mouse0`、`Mouse2` |
| 碰撞 | `circlesTouch`、`rectsTouch`、`circleTouchesRect`、`clamp` |
| `Backend` | 負責顯示畫面；`Game.canvas` 是 leegui 的視窗。`g.runOn backend seed` |

視窗會縮放畫面，座標永遠是遊戲自己的。亂數用 `import Std.Random`，把產生器放在狀態裡。

### 3D

x 向右，y 向上，z 朝向你。角度用弧度。

| | |
|---|---|
| `Game3D σ` | 和 `Game σ` 一樣，但 `draw : σ → Scene` |
| `Scene` | `camera`、`sky`（天空的顏色）、`fog`（多遠會完全隱沒在天空的顏色裡）、`lights`、`shadows`（鏡頭目標周圍多遠有影子）、`solids`、`over : List Draw`（平的，疊在最上面：分數、文字）。每一項都有預設值 |
| `Camera` | `pos`、`target`、`view`（從上到下看到幾度）；`c.ray width height x y` 是穿過畫面上一點（例如滑鼠）的方向，`c.seen width height p` 是場景裡一點在畫面上的位置 |
| `Solid` | `shape`、`pos`、`turn`、`color`（用 `c.fade 0.5` 就半透明）、`rough`、`metal`、`glow`；`s.push p r` 是在 `p` 的球離開方塊、地板、球或圓柱的最短路 |
| `Shape3` | `.box w h d`、`.ball r`、`.oval w h d`、`.cylinder r h`、`.cone r h`、`.pyramid w h d`、`.ring r tube`、`.floor w d` |
| `Light` | `.ambient c power`、`.sun dir c power`（第一個太陽有影子）、`.lamp pos c power reach`（只畫離鏡頭目標最近的 16 盞） |
| `Vec3` | `⟨1.0, 2.0, 3.0⟩`、`+`、`-`、`scale`、`dot`、`cross`、`length`、`distance`、`unit`、`mix` |
| `Turn` | `.none`、`.aroundX a`、`.aroundY a`、`.aroundZ a`、`.around axis a`；`a * b` 先轉 `b`；`t.apply v`、`t.back` |
| `Backend3D` | 負責顯示場景；`Game.three` 是 leegui 視窗裡的 three.js。`g.runOn backend seed` |

同一種形狀、`rough` 和 `metal` 也相同的立體會一次畫完，大小和顏色不同也沒關係。

## 測試

```sh
lee test             # 引擎和各個遊戲的規則，不開視窗
sh tests/ui.sh       # 在真的視窗裡玩每個範例，大約十分鐘；`sh tests/ui.sh Courier` 只玩一個
sh tests/fps.sh      # 100 到 5000 個會動的圖形，每秒畫幾格；量的時候讓視窗留在最前面
sh tests/fps.sh 3d   # 換成立體再量一次
sh tests/fps.sh game Marble Courier   # 量遊戲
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

同一種機器、同一天，`sh tests/fps.sh 3d` 的結果。每個立體都在移動和旋轉，有太陽和影子。「畫圖」算到 GPU 畫完為止。

| 會動的立體 | 每秒畫幾格 | Lee，一半在此之內（ms） | Lee，99% 在此之內（ms） | 畫圖，一半在此之內（ms） |
|---|---|---|---|---|
| 100 | 60.0 | 3 | 6 | 4 |
| 500 | 60.0 | 5 | 9 | 5 |
| 1000 | 58.7 | 8 | 14 | 6 |
| 2000 | 34.9 | 16 | 29 | 9 |
| 5000 | 14.0 | 49 | 76 | 17 |

2000 個時，時間主要花在 Lee 寫出文字、網頁再讀進來，不是 three.js。

## 文件

[doc/roadmap.md](doc/roadmap.md)：各部分怎麼接起來、一格畫面怎麼走、之後的版本（精靈圖、3D 模型、音效、地圖格）。

## 授權

[MIT](LICENSE)。`three/three.c` 裡是 [three.js](https://github.com/mrdoob/three.js) 0.188.0，也是 MIT：[three/LICENSE](three/LICENSE)。
它由 `sh three/build.sh` 從 npm 套件產生。
