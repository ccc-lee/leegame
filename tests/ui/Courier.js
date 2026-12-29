// runs true, jumps true, letters true, scrolls true, drawn true, paused true, heard true, music true, over true, again true
// The first village in its window: running and jumping, letters, the view, sounds and music, the end and a new start.
const old = leeCall;
let last = '', count = 0;
leeCall = async (cmd, arg) => { const said = await old(cmd, arg); if (cmd === 'frame') { last = said; count++; } return said; };
const until = async (f, seconds) => { for (let i = 0; i < seconds * 50 && !f(); i++) await leeguiSleep(20); return f(); };
const frames = async n => { const goal = count + n; await until(() => count >= goal, 30); };
const press = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, cancelable: true }));
const key = async code => { press('keydown', code); press('keyup', code); await frames(4); };
let notes = 0, others = 0;
const real = play;
play = (s, delay) => { if (s.wave === 'triangle' && s.volume === 0.1) notes++; else others++; real(s, delay); };
// The courier's head is the only circle of radius 11; the letters are 28 by 19.
const head = () => { const m = /circle\n(-?\d+)\n(-?\d+)\n1100\n/.exec(last); return m && [m[1] / 100, m[2] / 100]; };
const letters = () => Number(/\n(\d+) \/ 18(\n|$)/.exec(last)?.[1] ?? -1);
await until(head, 10);
const [x0, y0] = head();
press('keydown', 'ArrowRight');
const runs = await until(() => head()?.[0] > x0 + 60, 5);
press('keydown', 'Space');
const jumps = await until(() => head()?.[1] < y0 - 70, 5);
press('keyup', 'Space');
const got = await until(() => letters() >= 1, 8);
const before = last.match(/polygon\n43\n(.*\n){6}/)[0];
await frames(30);
const scrolls = head()[0] < 420 && last.match(/polygon\n43\n(.*\n){6}/)[0] !== before;
press('keyup', 'ArrowRight');
const drawn = new Set(pen.getImageData(0, 0, canvas.width, canvas.height).data).size > 100;
await key('KeyP');
const still = head(), so = notes; await frames(40);
const paused = last.includes('暫停') && String(head()) === String(still) && notes === so;
await key('KeyP');
press('keydown', 'ArrowRight');
// Whoever jumps without looking loses three hearts.
const over = await until(() => { press(count % 40 < 30 ? 'keydown' : 'keyup', 'Space'); return last.includes('今天送不成了'); }, 100);
press('keyup', 'ArrowRight'); press('keyup', 'Space');
await key('Enter');
leeguiTestDone(`runs ${runs}, jumps ${jumps}, letters ${got}, scrolls ${scrolls}, drawn ${drawn}, paused ${paused}, ` +
  `heard ${others > 5}, music ${notes > 10}, over ${over}, again ${!last.includes('今天送不成了') && letters() === 0}`);
