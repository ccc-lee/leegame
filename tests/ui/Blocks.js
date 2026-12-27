// left true, turns true, falls true, lands true, drawn true, paused true, to the top true, again true
// The whole game in its window: keys, a pause, the end and a new game. `last` is the last picture.
const old = leeCall;
let last = '', count = 0;
leeCall = async (cmd, arg) => { const said = await old(cmd, arg); if (cmd === 'frame') { last = said; count++; } return said; };
const until = async (f, seconds) => { for (let i = 0; i < seconds * 10 && !f(); i++) await leeguiSleep(100); return f(); };
// What was pressed is in the picture after a few more pictures, however slow the machine is.
const frames = async () => { const goal = count + 4; await until(() => count >= goal, 20); };
const key = async code => {
  for (const type of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(type, { code, cancelable: true }));
  await frames();
};
// Where the light spots of the squares in the well are: the falling piece is drawn last, so it has the last four.
const squares = () => [...last.matchAll(/circle\n(\d+)\n(\d+)\n750\n/g)].map(m => [m[1] / 100, m[2] / 100]);
const piece = () => squares().slice(-4);
const middle = i => piece().reduce((sum, s) => sum + s[i], 0) / 4;
const form = () => { const p = piece(), x = Math.min(...p.map(s => s[0])), y = Math.min(...p.map(s => s[1]));
  return p.map(s => [s[0] - x, s[1] - y].map(Math.round).join()).sort().join(' '); };
await until(() => piece().length === 4, 10);
const x = middle(0);
await key('ArrowLeft'); await key('KeyA');
const left = Math.abs(x - middle(0) - 54) < 0.1;
const four = [];
for (let i = 0; i < 4; i++) { four.push(form()); await key('ArrowUp'); }
// The first piece is not always one that looks different when it is turned; the square one does not.
const turns = form() === four[0] && (new Set(four).size > 1 || four[0] === '0,0 0,27 27,0 27,27');
const y = middle(1);
dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown', cancelable: true })); await leeguiSleep(500);
dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowDown' })); await frames();
const falls = middle(1) - y > 100;
await key('Space');
const lands = squares().length === 8 && Math.max(...squares().map(s => s[1])) > 550;
const dots = document.getElementById('game').getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
const drawn = new Set(dots).size > 50;
await key('KeyP');
const still = middle(1);
await leeguiSleep(1200);
const paused = last.includes('暫停\n') && last.includes('按 P 繼續') && middle(1) === still;
await key('KeyP');
for (let i = 0; i < 60 && !last.includes('堆到頂了'); i++) await key('Space');
const top = last.includes('堆到頂了');
await key('Enter');
const again = !last.includes('堆到頂了') && squares().length === 4;
leeguiTestDone(`left ${left}, turns ${turns}, falls ${falls}, lands ${lands}, drawn ${drawn}, paused ${paused}, to the top ${top}, again ${again}`);
