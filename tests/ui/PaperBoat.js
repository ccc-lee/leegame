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
// The first pictures can take long, while the GPU's programs are made, so it waits for what should happen, not for a time.
press('keydown', 'ArrowUp');
const rows = await until(() => { const [x, , z] = camera(); return Math.hypot(x - x0, z - z0) > 0.5; }, 10);
dispatchEvent(new Event('blur')); await leeguiSleep(100);
await leeguiSleep(3500);
const [x2, , z2] = camera(); await leeguiSleep(300);
const [x3, , z3] = camera();
const way = () => { const [x, , z, a, , c] = camera(); return Math.atan2(x - a, z - c); };
const w0 = way();
press('keydown', 'KeyA');
const steers = await until(() => Math.sin(way() - w0) > 0.2, 5);
press('keyup', 'KeyA'); await leeguiSleep(300);
// The candle lights the water around the boat; far away it is night.
const [x, , z, a, , c] = camera(), k = 7.5 / 10, boat = [x + (a - x) * k, z + (c - z) * k];
const sum = ([r, g, b]) => r + g + b;
const bright = leegame.seen(boat[0], 0.3, boat[1]), sky = leegame.dot(0.5, 0.01);
const dots = document.getElementById('game').getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
const dark = await until(() => last.includes('蠟燭燒完了'), 90);
press('keydown', 'Space'); press('keyup', 'Space');
const again = await until(() => !last.includes('蠟燭燒完了') && last.includes('水燈 0'), 3);
leeguiTestDone(`rows ${rows}, stops ${Math.hypot(x3 - x2, z3 - z2) < 0.05}, ` +
  `steers ${steers}, night ${String(sky) === '14,20,44'}, lit ${sum(bright) > 2 * sum(sky)}, ` +
  `words ${dots.some(n => n > 0)}, dark ${dark}, again ${again}`);
