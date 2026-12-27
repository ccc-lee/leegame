// right true, turned true
// The ball rolls to the right, and back after the space bar. `last` is the last picture.
const old = leeCall;
let last = '';
leeCall = async (cmd, arg) => last = await old(cmd, arg);
const x = () => Number(/circle\n(-?\d+)/.exec(last)[1]);
await leeguiSleep(1000);
const a = x();
await leeguiSleep(300);
const b = x();
dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', cancelable: true }));
await leeguiSleep(100);
const c = x();
await leeguiSleep(300);
leeguiTestDone(`right ${b > a}, turned ${x() < c}`);
