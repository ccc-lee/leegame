// rows true, stops true, steers true, night true, lit true, words true, dark true, again true
// The whole game in its window: rowing, steering, what is drawn, the end of the candle and a new pond.
const old = leeCall;
let last = '';
leeCall = async (cmd, arg) => { const said = await old(cmd, arg); if (cmd === 'frame') last = said; return said; };
const until = async (f, seconds) => { for (let i = 0; i < seconds * 10 && !f(); i++) await leeguiSleep(100); return f(); };
const press = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, cancelable: true }));
// Where the camera is and what it looks at: x, y, z of both.
const camera = () => last.split('\n').slice(1, 7).map(n => n / 1000);
await until(() => last, 10);
const [x0, , z0] = camera();
press('keydown', 'ArrowUp'); await leeguiSleep(1000); dispatchEvent(new Event('blur')); await leeguiSleep(100);
const [x1, , z1] = camera();
await leeguiSleep(3500);
const [x2, , z2] = camera(); await leeguiSleep(300);
const [x3, , z3] = camera();
const way = () => { const [x, , z, a, , c] = camera(); return Math.atan2(x - a, z - c); };
const w0 = way();
press('keydown', 'KeyA'); await leeguiSleep(500); press('keyup', 'KeyA'); await leeguiSleep(300);
const w1 = way();
// The candle lights the water around the boat; far away it is night.
const [x, , z, a, , c] = camera(), k = 7.5 / 10, boat = [x + (a - x) * k, z + (c - z) * k];
const sum = ([r, g, b]) => r + g + b;
const bright = leegame.seen(boat[0], 0.3, boat[1]), sky = leegame.dot(0.5, 0.01);
const dots = document.getElementById('game').getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
const dark = await until(() => last.includes('蠟燭燒完了'), 90);
press('keydown', 'Space'); press('keyup', 'Space');
const again = await until(() => !last.includes('蠟燭燒完了') && last.includes('水燈 0'), 3);
leeguiTestDone(`rows ${Math.hypot(x1 - x0, z1 - z0) > 0.5}, stops ${Math.hypot(x3 - x2, z3 - z2) < 0.05}, ` +
  `steers ${Math.sin(w1 - w0) > 0.2}, night ${String(sky) === '14,20,44'}, lit ${sum(bright) > 2 * sum(sky)}, ` +
  `words ${dots.some(n => n > 0)}, dark ${dark}, again ${again}`);
