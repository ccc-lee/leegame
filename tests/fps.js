// Two seconds to settle, then ten that count.
await leeguiSleep(2000);
const record = { gaps: [], trips: [], paints: [] };
const start = performance.now();
leegame.record = record;
await leeguiSleep(10000);
leegame.record = null;
const seconds = (performance.now() - start) / 1000;
const { gaps, trips, paints } = record;
const at = (xs, part) => { const s = [...xs].sort((a, b) => a - b); return (s[Math.floor(part * (s.length - 1))] ?? 0).toFixed(1); };
leeguiTestDone([(trips.length / seconds).toFixed(1), (gaps.length / seconds).toFixed(1), at(gaps, 0.99),
  at(trips, 0.5), at(trips, 0.99), at(paints, 0.5), at(paints, 0.99),
  document.getElementById('game').width].join(' | '));
