// Several listeners at once against wrangler dev (TEST:1): do they all get exactly the station's own bytes, in step with the clock?
import { readFileSync, writeFileSync } from 'node:fs';
import http from 'node:http';
const R = (await import('./src/order.js')).default, FR = JSON.parse(readFileSync('src/frames.json')), F = 384, MS = 24, base = 'http://localhost:8790', T = +process.argv[2], SECS = +process.argv[3] || 100;
function want(g, n) { const out = []; let left = n, at = g; while (left > 0) { let it = R.find(at * MS); if (Math.round(it.end / MS) <= at) it = R.find(it.end); else if (Math.round(it.start / MS) > at) it = R.find(it.start - 1); const a = Math.round(it.start / MS), z = Math.min(Math.round(it.end / MS), a + FR[it.id]); let k = at - a; const m = Math.min(left, z - at, 12500 - k % 12500); const b = readFileSync(`pub/w/${it.id}.${k / 12500 | 0}`); out.push(b.subarray(k % 12500 * F, (k % 12500 + m) * F)); at += m; left -= m; } return Buffer.concat(out); }
const listen = (path, ms) => new Promise(ok => { const t0 = Date.now(), got = []; const q = http.get(base + path, r => { r.on('data', d => got.push(d)); r.on('error', () => {}); setTimeout(() => { q.destroy(); ok({ t0, b: Buffer.concat(got) }); }, ms); }); q.on('error', () => {}); });
const began = Date.now(), runs = [listen('/listen.mp3?t=' + T, SECS * 1e3)]; await new Promise(r => setTimeout(r, 1500));
for (let i = 1; i < 8; i++) { runs.push(listen('/listen.mp3', Math.max(5e3, SECS * 1e3 - i * 9e3))); await new Promise(r => setTimeout(r, 2300 + i * 700)); }
console.log('while on:', await (await fetch(base + '/count')).text());
for (const [i, p] of runs.entries()) { const { t0, b } = await p, n = b.length / F | 0, clock = Math.floor((T + t0 - began) / MS); let hit = null; const probe = b.subarray(0, 40 * F);
  for (let d = -60; d < 200 && hit === null; d++) if (want(clock + d, 40).equals(probe)) hit = d;
  const same = hit !== null && want(clock + hit, n).equals(b.subarray(0, n * F)); console.log(`listener ${i + 1}: ${(n * MS / 1e3).toFixed(1)} s of sound, starts ${hit === null ? '?' : hit * MS} ms from the clock, ${same ? 'every byte right' : 'WRONG'}`); if (!i) writeFileSync('/tmp/one.mp3', b); }
await new Promise(r => setTimeout(r, 4e3)); console.log('after:', await (await fetch(base + '/count')).text());
