// lies true, rolls true, bead true, camera true, seen true, words true, paused true, heard true, falls true, over true, again true
// The first course in its window: rolling, a bead, what three.js draws, a pause, falls and a new start.
const old = leeCall;
let last = '', count = 0;
leeCall = async (cmd, arg) => { const said = await old(cmd, arg); if (cmd === 'frame') { last = said; count++; } return said; };
const until = async (f, seconds) => { for (let i = 0; i < seconds * 50 && !f(); i++) await leeguiSleep(20); return f(); };
const frames = async n => { const goal = count + n; await until(() => count >= goal, 60); };
const press = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, cancelable: true }));
const key = async code => { press('keydown', code); press('keyup', code); await frames(4); };
const heard = new Set(), real = play;
play = (s, delay) => { heard.add(s.wave); real(s, delay); };
// The camera, and the last ball of this size: the glass of the marble.
const camera = () => last.split('\n').slice(1, 7).map(n => n / 1000);
const marble = () => {
  const m = [...last.matchAll(/size\n900\n900\n900\nat\n(-?\d+)\n(-?\d+)\n(-?\d+)\n/g)].pop();
  return m && m.slice(1).map(n => n / 1000);
};
const beads = () => Number(/\n(\d+) \/ 14(\n|$)/.exec(last)?.[1] ?? -1);
await until(marble, 20);
await frames(90);
const lies = Math.abs(marble()[1] - 0.45) < 0.03;
const [x, y, z] = marble(), eye = camera();
press('keydown', 'ArrowUp');
const rolls = await until(() => marble()?.[2] < z - 3, 20);
const bead = await until(() => beads() >= 1, 20);
press('keyup', 'ArrowUp');
const moved = camera()[2] < eye[2] - 2;
// The board is wood, and above it is the sky.
const sky = leegame.dot(0.02, 0.35), wood = leegame.seen(marble()[0] + 1, 0, marble()[2] + 0.5);
const seen = String(sky) !== String(wood) && wood[0] > wood[2] + 30 && sky[2] > sky[0];
const words = pen.getImageData(0, 0, canvas.width, canvas.height).data.some(n => n > 0);
await key('KeyP');
const still = String(marble()); await frames(20);
const paused = last.includes('暫停') && String(marble()) === still;
await key('KeyP');
// Straight on it falls off behind the third board.
press('keydown', 'ArrowUp');
const falls = await until(() => marble()?.[1] < -6, 60);
const over = await until(() => last.includes('珠子掉光了'), 120);
press('keyup', 'ArrowUp');
await key('Enter');
leeguiTestDone(`lies ${lies}, rolls ${rolls}, bead ${bead}, camera ${moved}, seen ${seen}, words ${words}, paused ${paused}, ` +
  `heard ${heard.has('noise') && heard.has('sine')}, falls ${falls}, over ${over}, again ${!last.includes('珠子掉光了') && beads() === 0}`);
