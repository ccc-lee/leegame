// walks true, pushes true, undone true, drawn true, lit true, heard true, next true, again true
// The first garden in its window: keys, the picture, the sounds and the way to the next garden.
const old = leeCall;
let last = '', count = 0;
leeCall = async (cmd, arg) => { const said = await old(cmd, arg); if (cmd === 'frame') { last = said; count++; } return said; };
const until = async (f, seconds) => { for (let i = 0; i < seconds * 20 && !f(); i++) await leeguiSleep(50); return f(); };
const key = async code => {
  for (const type of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(type, { code, cancelable: true }));
  const goal = count + 20; await until(() => count >= goal, 30);
};
const heard = new Set(), real = play;
play = (s, delay) => { heard.add(s.wave); real(s, delay); };
const garden = n => last.includes(`第 ${n} 座花園`), pushed = n => last.includes(`推了 ${n} 次`);
await until(() => garden(1), 10);
const first = last;
await key('ArrowDown');
const walks = last !== first && pushed(0);
await key('ArrowUp'); await key('ArrowRight');
const pushes = pushed(1);
await key('KeyZ');
const undone = pushed(0);
const dot = (x, y) => [...pen.getImageData(x / 800 * canvas.width, y / 600 * canvas.height, 1, 1).data.slice(0, 3)];
const dark = dot(570, 210), drawn = new Set(pen.getImageData(0, 0, canvas.width, canvas.height).data).size > 80;
await key('KeyD'); await key('ArrowRight');
const done = await until(() => last.includes('花園亮了'), 10), light = dot(570, 210);
const lit = done && pushed(2) && light[0] > dark[0] + 20;
await key('Space');
const next = garden(2) && pushed(0);
await key('KeyB'); await key('KeyR');
leeguiTestDone(`walks ${walks}, pushes ${pushes}, undone ${undone}, drawn ${drawn}, lit ${lit}, ` +
  `heard ${heard.has('sine') && heard.has('noise')}, next ${next}, again ${garden(1) && pushed(0) && last.includes('你的最佳 2 次')}`);
