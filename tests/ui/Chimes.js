// board true, plays true, rings true, drawn true, heard true, tones true, muted true, over true, again true
// The whole game in its window: the mouse, a ball, sounds, the end and a new game. `last` is the last picture.
const old = leeCall;
let last = '', count = 0;
leeCall = async (cmd, arg) => { const said = await old(cmd, arg); if (cmd === 'frame') { last = said; count++; } return said; };
const until = async (f, seconds) => { for (let i = 0; i < seconds * 50 && !f(); i++) await leeguiSleep(20); return f(); };
const frames = async n => { const goal = count + n; await until(() => count >= goal, 20); };
const press = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, cancelable: true }));
const key = async code => { press('keydown', code); press('keyup', code); await frames(4); };
const mouse = x => {
  const box = document.getElementById('game').getBoundingClientRect();
  dispatchEvent(new MouseEvent('mousemove', { clientX: box.left + x / 800 * box.width, clientY: box.top + 300 }));
};
// The ball is the last circle of radius 8; the board is the last round shape 14 high; the chimes are 54 wide and 18 high.
const all = (word, more) => [...last.matchAll(new RegExp(word + '\n(-?\\d+)\n(-?\\d+)\n' + more, 'g'))].map(m => [m[1] / 100, m[2] / 100, m[3] / 100]);
const ball = () => all('circle', '800\n').pop();
const board = () => { const b = all('round', '(\\d+)\n1400\n').pop(); return b && b[0] + b[2] / 2; };
const chimes = () => all('round', '5400\n1800\n').length;
// The sounds that Lee asked for, whether the machine can play them or not.
const heard = [], real = play;
play = (s, delay) => { heard.push(s); real(s, delay); };
await until(ball, 10);
mouse(250); await frames(4);
const moved = Math.abs(board() - 250) < 1 && Math.abs(ball()[0] - 250) < 1;
await key('Space');
const plays = await until(() => ball()[1] < 500, 5);
// Follows the ball until some chimes are gone.
const goal = chimes() - 3;
const rings = await until(() => { const b = ball(); if (b) mouse(b[0]); return chimes() <= goal; }, 40);
const dots = document.getElementById('game').getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
const drawn = new Set(dots).size > 100;
const waves = new Set(heard.map(s => s.wave));
// Every wave is loud at first and nearly gone at the end.
const bad = [];
for (const wave of ['sine', 'triangle', 'square', 'sawtooth', 'noise']) {
  const room = new OfflineAudioContext(1, 22050, 44100);
  sound(room, room.destination, { wave, from: 600, to: 300, length: 0.4, volume: 0.5 }, 0.05);
  const data = (await room.startRendering()).getChannelData(0);
  const loud = (a, b) => data.slice(a * 44100, b * 44100).reduce((most, x) => Math.max(most, Math.abs(x)), 0);
  const parts = [loud(0, 0.04), loud(0.05, 0.1), loud(0.4, 0.45), loud(0.46, 0.5)];
  if (!(parts[0] === 0 && parts[1] > 0.02 && parts[1] < 1 && parts[2] < 0.01 && parts[3] < 0.0001)) bad.push(wave, ...parts);
}
await key('KeyM');
// The board sends the ball up, which one would hear.
const so = heard.length, along = f => until(() => { const b = ball(); if (b) mouse(b[0]); return b && f(b[1]); }, 20);
const muted = await along(y => y > 520) && await along(y => y < 480) && heard.length === so;
await key('KeyM');
const over = await until(() => { mouse(ball()?.[0] < 400 ? 700 : 100); if (last.includes('放球')) press('keydown', 'Space'), press('keyup', 'Space'); return last.includes('風停了'); }, 90);
await key('Enter');
leeguiTestDone(`board ${moved}, plays ${plays}, rings ${rings}, drawn ${drawn}, heard ${waves.has('sine') && waves.has('triangle')}, ` +
  `tones ${bad.join(' ') || true}, muted ${muted}, over ${over}, again ${!last.includes('風停了') && chimes() > goal}`);
