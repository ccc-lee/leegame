// flies true, mouse true, throws true, foes true, drawn true, erases true, paused true, heard true, over true, again true
// The game in its window: keys, the mouse, foes, the eraser, a pause, the end and a new start.
const old = leeCall;
let last = '', count = 0;
leeCall = async (cmd, arg) => { const said = await old(cmd, arg); if (cmd === 'frame') { last = said; count++; } return said; };
const until = async (f, seconds) => { for (let i = 0; i < seconds * 50 && !f(); i++) await leeguiSleep(20); return f(); };
const frames = async n => { const goal = count + n; await until(() => count >= goal, 30); };
const press = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, cancelable: true }));
const key = async code => { press('keydown', code); press('keyup', code); await frames(4); };
const heard = new Set(), real = play;
play = (s, delay) => { heard.add(s.wave); real(s, delay); };
// The red dot in the middle of the plane; the stars have eight corners; the erasers at the top are 11 by 18.
const plane = () => { const m = /circle\n(-?\d+)\n(-?\d+)\n400\n/.exec(last); return m && [m[1] / 100, m[2] / 100]; };
const stars = () => [...last.matchAll(/polygon\n8\n/g)].length;
const erasers = () => [...last.matchAll(/round\n(-?\d+)\n1300\n1100\n1800\n/g)].length;
await until(plane, 10);
const [x0] = plane();
press('keydown', 'ArrowLeft');
const flies = await until(() => plane()?.[0] < x0 - 60, 5);
press('keyup', 'ArrowLeft');
const box = document.getElementById('game').getBoundingClientRect();
const move = (x, y) => dispatchEvent(new MouseEvent('mousemove', { clientX: box.left + x / 540 * box.width, clientY: box.top + y / 680 * box.height }));
move(400, 400);
const mouse = await until(() => plane() && Math.hypot(plane()[0] - 400, plane()[1] - 400) < 2, 5);
const throws = stars() > 1;
// The first cranes come after a second and a half: polygons of four corners in their red.
const foes = await until(() => last.includes(String((222 * 65536 + 94 * 256 + 96) * 256 + 255)), 10);
const drawn = new Set(pen.getImageData(0, 0, canvas.width, canvas.height).data).size > 100;
const before = erasers();
await key('Space');
const erases = before === 2 && erasers() === 1;
await key('KeyP');
const still = String(plane()); await frames(20);
const paused = last.includes('暫停') && String(plane()) === still;
await key('KeyP');
move(120, 90);
const over = await until(() => last.includes('飛機皺掉了'), 100);
await key('Enter');
leeguiTestDone(`flies ${flies}, mouse ${mouse}, throws ${throws}, foes ${foes}, drawn ${drawn}, erases ${erases}, paused ${paused}, ` +
  `heard ${heard.has('noise') && heard.has('triangle')}, over ${over}, again ${!last.includes('飛機皺掉了') && erasers() === 2}`);
