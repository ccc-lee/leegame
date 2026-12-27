// F turns true, Shift F back true, drag true, look true, restored true, scrambled true, shown as turns true, whole again true, drawn true, words true
// The whole game in its window: keys, the mouse on a sticker, beside the cube and on the buttons. `last` is the last picture.
const old = leeCall;
let last = '', count = 0;
leeCall = async (cmd, arg) => { const said = await old(cmd, arg); if (cmd === 'frame') { last = said; count++; } return said; };
const until = async (f, seconds) => { for (let i = 0; i < seconds * 20 && !f(); i++) await leeguiSleep(50); return f(); };
// What was pressed is in the picture after a few more pictures, however slow the machine is.
const frames = async () => { const goal = count + 4; await until(() => count >= goal, 20); };
const key = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, cancelable: true }));
const press = async code => { key('keydown', code); key('keyup', code); await frames(); };
// The stickers as places and colours, and whether a layer is on its way: then its blocks are turned.
function cube() {
  const words = last.split('\n'), stickers = [];
  let model = '', color = '', turning = false;
  for (let i = 0; i < words.length && words[i] !== 'over'; i++) {
    if (words[i] === 'model') model = words[++i];
    else if (words[i] === 'color') color = words[++i];
    else if (words[i] === 'turned' || words[i] === 'at') {
      if (model === 'cylinder') stickers.push([...words.slice(i + 1, i + 4), color].join());
      if (model === 'box' && words[i] === 'turned') turning = true;
      i += words[i] === 'at' ? 3 : 7;
    }
  }
  return { turning, look: stickers.sort().join(' ') };
}
const still = () => until(() => !cube().turning, 20);
const camera = () => last.split('\n').slice(1, 4).join();
const mouse = (type, x, y) => dispatchEvent(new MouseEvent(type, { clientX: box.left + x * box.width / 800, clientY: box.top + y * box.height / 600, button: 0 }));
const drag = async (x, y, x2, y2) => {
  mouse('mousedown', x, y); await frames(); mouse('mousemove', x2, y2); await frames();
  mouse('mouseup', x2, y2); await frames(); await still();
};
await until(() => cube().look, 10);
const box = document.getElementById('game').getBoundingClientRect();
const whole = cube().look, colors = new Set(whole.split(' ').map(s => s.split(',')[3])).size;
await press('KeyF'); await frames(); await still();
const turns = cube().look !== whole && colors === 6;
key('keydown', 'ShiftLeft'); await press('KeyF'); key('keyup', 'ShiftLeft'); await frames(); await still();
const back = cube().look === whole;
await drag(400, 300, 440, 300);
const dragged = cube().look, eye = camera();
await drag(60, 60, 160, 90);
const look = camera() !== eye && cube().look === dragged;
await press('Enter'); await frames(); await still();
const restored = cube().look === whole;
mouse('mousedown', 100, 520); mouse('mouseup', 100, 520); await frames();
await until(() => last.includes('轉了 0 步') && !cube().turning, 20);
const mixed = cube().look, places = whole.split(' '), scrambled = mixed.split(' ').filter(s => !places.includes(s)).length > 20;
const drawn = new Set(Array.from({ length: 40 }, (_, i) => leegame.dot(0.3 + i / 100, 0.5).map(n => n >> 5).join())).size > 3;
mouse('mousedown', 100, 570); mouse('mouseup', 100, 570);
let seen = new Set(), moving = 0;
await until(() => { const now = cube(); if (now.turning) moving++; seen.add(now.look); return last.includes('恢復中') === false && moving > 0; }, 30);
await still();
const again = cube().look === whole;
const dots = document.getElementById('game').getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
leeguiTestDone(`F turns ${turns}, Shift F back ${back}, drag ${dragged !== whole}, look ${look}, restored ${restored}, ` +
  `scrambled ${scrambled}, shown as turns ${seen.size > 20 && moving > 20}, whole again ${again}, drawn ${drawn}, words ${dots.some(n => n > 0)}`);
