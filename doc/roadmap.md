# leegame 規劃書

目標：用 [Lee](https://github.com/ccc-lee/lee) 寫 2D 遊戲，遊戲只說「狀態怎麼變」和「畫面長什麼樣」，視窗、時間、輸入和繪圖都交給引擎。

leegame 是獨立的專案，依賴 [leegui](https://github.com/ccc-lee/leegui)。leegui 只管視窗和網頁，leebrowser 也在用它，所以遊戲的東西都放在這裡。

## 一個遊戲長這樣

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
    if input.pressed "Space" then { b with dx := -b.dx }
    else { b with x := b.x + b.dx }
  draw b := [.clear (.rgb 20 24 40), .circle b.x 300.0 20.0 (.rgb 255 200 80)]

def main : IO Unit := bounce.run
```

遊戲是三個純函數，不碰 `IO`：

| | 型別 | 什麼時候呼叫 |
|---|---|---|
| `init` | `Nat → σ` | 開始時一次。`Nat` 是亂數種子 |
| `update` | `Input → σ → σ` | 每 1/60 秒一次，不管螢幕多快 |
| `draw` | `σ → List Draw` | 每一格畫面一次 |

這樣做有三個好處：

- 同樣的種子和同樣的按鍵一定得到同樣的結果，所以遊戲不開視窗就能測試，也能重播。
- 遊戲規則是普通的 Lee 函數，之後可以替它寫證明（座標用 `Float` 的部分不行，Lee 的 `Float` 對證明是不透明的）。
- 遊戲程式看不到 Canvas，換掉繪圖層時不用改。

## 繪圖層怎麼分開

```mermaid
flowchart LR
  G["遊戲<br>init / update / draw"] <--> L["Loop.lee<br>時間、輸入，純函數"]
  L -- "List Draw" --> B{{"Backend"}}
  B -- "FrameIn：時間、滑鼠、按鍵" --> L
  B --- C["Canvas.lee<br>leegui 視窗 + Canvas 2D"]
  B -.- N["以後：原生 GPU"]
```

`Draw` 是資料，不是動作：`.rect`、`.circle`、`.line`、`.text`。`Backend` 只有一個工作：每一格把時間和輸入交給引擎，拿回一串 `Draw` 畫出來。換成 GPU 就是多寫一個 `Backend`，遊戲、迴圈和輸入都不動。

代價是遊戲不能直接呼叫 Canvas 的特殊功能（漸層、濾鏡）。需要的功能要先加進 `Draw`，每個 `Backend` 都要會畫。

| 檔案 | 工作 |
|---|---|
| `src/Game.lee` | 入口：`import Game` 就有全部，`Game.run` |
| `src/Game/Draw.lee` | `Color`、`Draw` |
| `src/Game/Input.lee` | `Input`：按著的、剛按下的、滑鼠位置 |
| `src/Game/Loop.lee` | `Game`、固定步長的迴圈、`Backend` |
| `src/Game/Shape.lee` | 碰撞：圓和矩形有沒有碰到 |
| `src/Game/Canvas.lee` | 第一個 `Backend`：繪圖指令的編碼和視窗裡的那段 JavaScript |

## 一格畫面怎麼走

leegui 的指令都是字串，一個圖形送一次會太慢，所以一格只來回一趟：

1. 網頁在 `requestAnimationFrame` 送出 `leeCall("frame", …)`，內容是現在的時間、滑鼠位置和上一格之後的所有按鍵。
2. Lee 算出該走幾步 `update`，呼叫一次 `draw`，把全部圖形編成**一個**字串當作回答。
3. 網頁收到後一次畫完。

由網頁發起，所以速度跟著螢幕走，也不會有指令在佇列裡越積越多：上一趟還沒回來就不送下一趟，那一格算漏掉。leegui 不用改就能這樣做。

- **固定步長**：`update` 固定每秒 60 次。畫面漏了一格，下一格就多走一步，遊戲速度不變。一次最多補 5 步，免得慢的機器越補越慢。
- **按得很快也算**：在兩格之間按下又放開的鍵，下一步的 `pressed` 還是看得到。
- **按鍵用位置，不用字**：`KeyA`、`ArrowLeft`、`Space`（瀏覽器的 `KeyboardEvent.code`），這樣不受鍵盤配置和輸入法選到的字影響。滑鼠鍵是 `Mouse0`、`Mouse2`。
- **畫面大小**：遊戲用自己的座標（預設 800 × 600），視窗怎麼拉都等比例縮放，Retina 螢幕用完整的解析度畫。

## 60 FPS 怎麼量

`examples/Bench.lee` 畫會動的圓、矩形和文字，數量可以調。網頁記下每秒畫了幾格、一趟來回和畫圖各花多久。先在 GitHub Actions 的 macOS 上量。那是虛擬機，不是你的 Mac，所以數字只能當參考，同一個指令可以在自己的 Mac 上再跑一次。

第一次的結果（2026-12-27，GitHub 的虛擬 Apple M1）：2000 個會動的圖形穩定 60 FPS，5000 個是 56 FPS，那時從提問到收到回答要 11 到 16 毫秒。完整的表在 [README](../README.tw.md#速度)。這是網頁畫了幾次，不是螢幕真的換了幾次。

什麼時候才做 GPU：在真的 Mac 上，一般遊戲的數量（幾百到一千個圖形）穩定在 60 FPS，就先不做。

## 版本

- **0.1**（這一版）：遊戲迴圈、鍵盤和滑鼠、成批繪圖（矩形、圓、線、文字）、碰撞、一個小遊戲、60 FPS 的實測
- **0.2**：精靈圖（圖檔、圖集、旋轉和縮放）、鏡頭
- **0.3**：音效和音樂。`Game` 多一個有預設值的欄位，由狀態算出要播什麼，0.1 的遊戲不用改
- **0.4**：地圖格、很多物件時的碰撞、場景切換、手把
- **0.5**：原生 GPU 的 `Backend`，只有實測說需要才做
- **1.0**：API 固定下來，發布到 Lee 的套件庫

目前只有 macOS，因為 leegui 只有 macOS。

## 第一個遊戲

`examples/Lantern.lee`「提燈」：夜裡提著一盞燈，燈光會慢慢變暗。碰到螢火蟲會變亮，被雨滴打到會變暗，燈滅了就結束，看能收集幾隻。用滑鼠或方向鍵移動。它用到引擎第一版的全部：兩種輸入、亂數、碰撞、幾十個圖形和文字。
