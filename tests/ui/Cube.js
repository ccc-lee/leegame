// sky 135,180,220, cube true, shadow true, words true, turned back true
// The colours that three.js draws, the shadow, the words over the scene, and the space bar. `last` is the last picture.
const old = leeCall;
let last = '';
leeCall = async (cmd, arg) => { const said = await old(cmd, arg); if (cmd === 'frame') last = said; return said; };
await leeguiSleep(1500);
const sum = ([r, g, b]) => r + g + b;
const sky = leegame.dot(0.5, 0.02), [r, g, b] = leegame.seen(0, 1.5, 0);
// Behind the cube to the left the table is in the shadow, however the cube is turned; in front to the right it is not.
const shade = sum(leegame.seen(-1.25, 0, -0.6)), lit = sum(leegame.seen(1.8, 0, 1.8));
const over = [...document.getElementById('game').getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data].some(n => n > 0);
// The turn's y and w are the last words of `turned`; twice the angle's tangent.
const angle = () => { const m = /turned\n(?:\S+\n){3}\S+\n(\S+)\n\S+\n(\S+)/.exec(last); return 2 * Math.atan2(m[1], m[2]); };
const turning = async () => { const a = angle(); await leeguiSleep(300); return Math.sin(angle() - a); };
const one = await turning();
dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', cancelable: true }));
await leeguiSleep(100);
leeguiTestDone(`sky ${sky}, cube ${r > 200 && r > 1.5 * g && r > 2 * b}, shadow ${shade < 0.8 * lit}, words ${over}, turned back ${one > 0 && await turning() < 0}`);
