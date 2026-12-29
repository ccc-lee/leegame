// right true, left true, mouse true, drawn true, dark true, again true
// The whole game in its window: keys, the mouse, the end of the night and a new one. `last` is the last picture.
const old = leeCall;
let last = '';
leeCall = async (cmd, arg) => { const said = await old(cmd, arg); if (cmd === 'frame') last = said; return said; };
const until = async (f, seconds) => { for (let i = 0; i < seconds * 10 && !f(); i++) await leeguiSleep(100); return f(); };
// The lantern is the only rectangle of 18 by 24.
const lantern = () => { const m = /rect\n(-?\d+)\n(-?\d+)\n1800\n2400\n/.exec(last); return m && [m[1] / 100 + 9, m[2] / 100 + 12]; };
const press = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, cancelable: true }));
await until(lantern, 10);
const [x0] = lantern();
press('keydown', 'ArrowRight'); await leeguiSleep(700); press('keyup', 'ArrowRight'); await leeguiSleep(100);
const [x1] = lantern();
await leeguiSleep(300);
const right = x1 > x0 + 60 && lantern()[0] === x1;
press('keydown', 'KeyA'); await leeguiSleep(300); dispatchEvent(new Event('blur')); await leeguiSleep(100);
const [x2] = lantern();
await leeguiSleep(300);
const left = x2 < x1 - 20 && lantern()[0] === x2;
const box = document.getElementById('game').getBoundingClientRect();
dispatchEvent(new MouseEvent('mousemove', { clientX: box.left + box.width / 4, clientY: box.top + box.height / 4 }));
const mouse = await until(() => Math.hypot(lantern()[0] - 200, lantern()[1] - 150) < 1, 5);
const dots = document.getElementById('game').getContext('2d').getImageData(0, 0, box.width, box.height).data;
const drawn = new Set(dots).size > 50;
const dark = await until(() => last.includes('燈滅了'), 100);
press('keydown', 'Space'); press('keyup', 'Space');
const again = await until(() => !last.includes('燈滅了') && last.includes('螢火蟲 0'), 3);
leeguiTestDone(`right ${right}, left ${left}, mouse ${mouse}, drawn ${drawn}, dark ${dark}, again ${again}`);
