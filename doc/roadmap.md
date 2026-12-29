# leegame 規劃書

目標：用 [Lee](https://github.com/ccc-lee/lee) 寫 2D 和 3D 遊戲，遊戲只說「狀態怎麼變」和「畫面長什麼樣」，視窗、時間、輸入和繪圖都交給引擎。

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

`Draw` 是資料，不是動作：矩形、圓、線、多邊形、漸層、文字。`Backend` 只有一個工作：每一格把時間和輸入交給引擎，拿回一串 `Draw` 畫出來，再播出這一格的聲音。換成 GPU 就是多寫一個 `Backend`，遊戲、迴圈和輸入都不動。

代價是遊戲不能直接呼叫 Canvas 的特殊功能（濾鏡、混色）。需要的功能要先加進 `Draw`，每個 `Backend` 都要會畫。

| 檔案 | 工作 |
|---|---|
| `src/Game.lee` | 入口：`import Game` 就有全部，`Game.run` |
| `src/Game/Draw.lee` | `Color`、`Draw` |
| `src/Game/Input.lee` | `Input`：按著的、剛按下的、滑鼠位置 |
| `src/Game/Loop.lee` | `Game`、固定步長的迴圈、`Backend` |
| `src/Game/Shape.lee` | 碰撞：圓和矩形有沒有碰到 |
| `src/Game/Sound.lee` | `Sound`、`Tune`：聲音和曲子，也是資料 |
| `src/Game/View.lee` | `View`：2D 鏡頭，看大世界的一部分 |
| `src/Game/Tiles.lee` | `Tiles`：格子地圖，和會被牆與地擋住的移動 |
| `src/Game/Canvas.lee` | 第一個 `Backend`：繪圖指令的編碼和視窗裡的那段 JavaScript |
| `src/Game/Space.lee` | 3D 的型別：`Vec3`、`Turn`、`Solid`、`Light`、`Camera`、`Scene` |
| `src/Game/Loop3D.lee` | `Game3D`、`Backend3D`，迴圈和 2D 共用 |
| `src/Game/Three.lee` | 第一個 `Backend3D`：場景的編碼和用 three.js 畫的那段 JavaScript |
| `three/` | three.js 本身，和產生它的 `build.sh` |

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

## 聲音

聲音也是資料。遊戲多一個有預設值的欄位 `sounds : σ → List Sound`，引擎每走一步就問一次「這一步之後要響起什麼」，跟著那一格的圖形一起送到網頁，由 Web Audio 發出來。舊的遊戲不用改。

- **不用音檔**：一個 `Sound` 是一種波形，加上音高、長度和音量，響了就慢慢變小。鈴聲、撞擊聲、腳步聲都這樣做得出來。
- **曲子**：`Tune` 是一串音符，用步數去問現在該彈什麼。步數記在遊戲的狀態裡，所以暫停時音樂也停，測試時不用等。
- **規則不管聲音**：範例的規則只在狀態裡記下「這一步發生了什麼」（`news`），畫面那一邊再決定它聽起來怎樣。
- **第一聲**：系統要玩家先按一個鍵或點一下，網頁才能出聲，在那之前的聲音不會補放。

## 大世界

`View` 和 `Tiles` 都是普通的函數，`Backend` 不知道它們。遊戲用世界的座標畫出東西，`View.look` 把它們移到畫面上，看不到的就不送。`Tiles.move` 讓一個矩形先橫著走、再直著走，碰到牆就停，落下時也停在可以從下面穿過去的木板上。

3D 的碰撞是 `Solid.push`：一顆球碰到方塊、地板、球或圓柱時，最短要往哪裡推才會離開。方向就是接觸面的法線，所以「玻璃珠」的滾動、反彈和斜坡都從它算出來。

## 3D

3D 遊戲是 `Game3D`，和 `Game` 只差在 `draw : σ → Scene`。`Scene` 也是資料：一台鏡頭、幾盞燈、一串立體（`Solid`），加上疊在最上面的一串 `Draw`，所以分數和文字和 2D 遊戲寫法一樣。

```mermaid
flowchart LR
  G["遊戲<br>init / update / draw"] <--> L["Loop.lee<br>和 2D 同一個迴圈"]
  L -- "Scene" --> B{{"Backend3D"}}
  B --- T["Three.lee<br>leegui 視窗 + three.js"]
  B -.- R["以後：Rust"]
```

**為什麼用 three.js。** leegui 的視窗本來就是網頁，載入就能用 GPU 畫，燈光、陰影、材質都是現成的。Rust 的繪圖套件比較底層，還要和網頁共用一個視窗。場景大到 three.js 跑不動時，再寫一個 Rust 的 `Backend3D`。遊戲程式從頭到尾沒有提到 three.js，那時不用改。

**一格還是只來回一趟。** Lee 送出鏡頭、燈光和每個立體的位置和角度，形狀、大小、材質和顏色只有和前一個不同時才送。模型和材質留在網頁端。同一種形狀和材質的立體用 `InstancedMesh` 一次畫完，所以一千個方塊對 GPU 只是一次繪圖。

**為什麼模型都是一單位大。** 網頁端的方塊寬、高、深都是 1，大小另外送。這樣大小不同的方塊也能一起畫，會變大變小的東西也不用重建模型。

**three.js 放在哪裡。** 只取用得到的部分，壓縮後 550 KB，存成一個 C 字串（`three/three.c`），由 `lee.toml` 的 `[ffi]` 編進程式。執行檔因此只有一個檔案，不用網路，放到哪裡都能跑。試過直接寫成 Lee 的字串，每次 `lee run` 會多花 4 秒，C 只要 0.1 秒。2D 的程式不會用到它。

**用 `WebGLRenderer`。** three.js 的新繪圖器 `WebGPURenderer` 還標示為實驗性，檔案也大得多。

**有意的限制。** 影子只來自第一個太陽，燈最多畫 16 盞，會發光和半透明的東西沒有影子。位置和大小送到千分之一單位，所以很小的場景要放大來做。

## 60 FPS 怎麼量

`examples/Bench.lee` 畫會動的圓、矩形和文字，數量可以調。網頁記下每秒畫了幾格、一趟來回和畫圖各花多久。先在 GitHub Actions 的 macOS 上量。那是虛擬機，不是你的 Mac，所以數字只能當參考，同一個指令可以在自己的 Mac 上再跑一次。

第一次的結果（2026-12-27，GitHub 的虛擬 Apple M1）：2000 個會動的圖形穩定 60 FPS，5000 個是 56 FPS，那時從提問到收到回答要 11 到 16 毫秒。完整的表在 [README](../README.tw.md#速度)。這是網頁畫了幾次，不是螢幕真的換了幾次。

3D 的第一次結果（同一天、同一種機器，每個立體都在動，有影子）：500 個是 60 FPS，1000 個 59，2000 個掉到 35。2000 個時 Lee 這邊要 16 毫秒，畫圖 9 毫秒，所以瓶頸是每格傳的文字。要更快，先改成只送有變的立體，或改傳二進位的數字，再來才是換掉 three.js。

什麼時候才做 GPU：在真的 Mac 上，一般遊戲的數量（幾百到一千個圖形）穩定在 60 FPS，就先不做。

## 版本

- **0.1**：遊戲迴圈、鍵盤和滑鼠、成批繪圖（矩形、圓、線、文字）、碰撞、一個小遊戲、60 FPS 的實測
- **0.2**：3D。基本形狀、材質、三種燈光、陰影、霧、鏡頭，疊在上面的 2D 圖形，一個 3D 小遊戲和實測
- **0.3**（這一版）：音效和曲子、多邊形、圓角和漸層、2D 鏡頭、地圖格、3D 裡球的碰撞，五個新的範例遊戲
- **0.4**：精靈圖（圖檔、圖集、旋轉和縮放）、音檔；3D 的貼圖和模型檔（glTF），兩邊共用讀檔的方法
- **0.5**：很多物件時的碰撞（2D 和 3D）、滑鼠指到哪個立體（`Camera.ray` 已經給出方向）、場景切換、手把
- **0.6**：原生 GPU 的 `Backend` 或 `Backend3D`，只有實測說需要才做
- **1.0**：API 固定下來，發布到 Lee 的套件庫

目前只有 macOS，因為 leegui 只有 macOS。

## 第一個遊戲

`examples/Lantern.lee`「提燈」：夜裡提著一盞燈，燈光會慢慢變暗。碰到螢火蟲會變亮，被雨滴打到會變暗，燈滅了就結束，看能收集幾隻。用滑鼠或方向鍵移動。它用到引擎第一版的全部：兩種輸入、亂數、碰撞、幾十個圖形和文字。

## 第一個 3D 遊戲

`examples/PaperBoat.lee`「紙船」：夜裡在池塘上划一艘紙船，船上的蠟燭一直在燒。划到水燈旁邊就能收下它，蠟燭會變長，撞到石頭會變短，收得越多燒得越快，看蠟燭燒完前能收幾盞。鏡頭跟在船後面。它用到 3D 的全部：會動的燈、月光的影子、半透明的水波、霧、跟著船搖的零件，和疊在上面的文字。

## 兩個益智遊戲

`examples/Blocks.lee`「落下方塊」和 `examples/TwistCube.lee`「轉轉方塊」的規則各自放在 `examples/Blocks/Rules.lee` 和 `examples/TwistCube/Rules.lee`，不碰畫面，所以 `lee test` 不開視窗就能測。

轉轉方塊的「恢復」不是解題程式。它記得從完整的樣子轉了哪些步，再倒著轉回去。同一層接連的步會合成一步，互相抵消的就不留，所以轉了又轉回來不會讓路變長。玩家的每個狀態都是轉出來的，因此一定回得去。

## 五個新範例

每個範例示範引擎的不同部分，規則都放在 `examples/<名字>/`，不碰畫面。測試不只看規則，也確定遊戲玩得完：

| 範例 | 示範什麼 | 怎麼知道玩得完 |
|---|---|---|
| `Courier` 送信 | `View`、`Tiles`、曲子、遠近不同速的背景 | 測試重播搜尋程式找到的路，三個村子都不受傷走到郵筒 |
| `Chimes` 敲風鈴 | 很多碰撞，每次碰撞一個音 | 跟著球走的玩家打完第一關 |
| `StoneLamps` 推石燈 | 關卡、退回上一步 | 測試用最少的推法解開十二座花園 |
| `PaperPlane` 紙飛機 | 很多會動的東西、多邊形、不是 4 : 3 的視窗 | 會躲的玩家打完第一頁，不動的會輸 |
| `Marble` 玻璃珠 | 3D 裡球的碰撞、會動的立體、跟著走的鏡頭 | 測試重播機器人滾過的三條路 |

`Courier`、`Marble` 和 `PaperPlane` 的規則之外另有一個小小的 `Show`：鏡頭、火花和灰塵只是給眼睛看的，不影響規則，所以分開放。`Chimes` 也一樣。
