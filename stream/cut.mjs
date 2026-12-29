// Makes the stream's own copies of the station: every sound in radio.js at one volume and one quality (48 kHz, 128 kbit/s, so a frame is always 384 bytes and 24 ms),
// in parts of five minutes at most, and the running order as a module. radio.js itself is read, never changed.
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const here = fileURLToPath(new URL('.', import.meta.url)), repo = process.env.REPO || here + '../', F = 384, MS = 24, PART = 12500;
const ffmpeg = process.env.FFMPEG || (await import('@ffmpeg-installer/ffmpeg')).default.path;
const pre = `const el=()=>({style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},getAttribute(){return null},removeAttribute(){},append(){},appendChild(){},addEventListener(){},querySelector:()=>el(),querySelectorAll:()=>[],load(){},pause(){},play(){return Promise.resolve()}});
const window={},addEventListener=()=>{},document={createElement:el,getElementById:()=>null,body:el(),head:el(),documentElement:el(),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]},localStorage={getItem:()=>null,setItem(){}},performance={now:()=>0},matchMedia=()=>({matches:false,addEventListener(){}});
`, js = readFileSync(repo + 'radio.js', 'utf8');
writeFileSync(here + 'src/order.js', pre + js + '\nexport default window.SPRadio._;\n');
const R = vm.runInThisContext('(()=>{' + pre + js + '\nreturn window.SPRadio._})()');
const even = f => Math.min(1, 10 ** ((-13.1 - (f in R.LUFS ? R.LUFS[f] : f in R.CUE || !/^([rsbt]\d|[anhpgjm]\d\d|[lo]-.+|e\d)$/.test(f) ? -10 : -14)) / 20));
const len = {}; let t = R.now(); for (let i = 0; i < 40000; i++) { const x = R.find(t); len[x.id] = Math.max(len[x.id] || 0, x.end - x.start); t = x.end; }
rmSync(here + 'pub', { recursive: true, force: true }); mkdirSync(here + 'pub/w', { recursive: true });
const frames = {}, list = Object.keys(len).sort((a, b) => len[b] - len[a]);
async function one(id) {
  const n = Math.ceil(len[id] / MS), s = len[id] / 1000, from = id in R.CUE ? R.CUE[id][0] : 0, src = repo + (id in R.CUE ? 'media/' : 'media/air/') + id + '.mp3';
  const af = `atrim=start=${from}:duration=${s},asetpts=N/SR/TB,volume=${even(id).toFixed(5)},afade=t=out:st=${Math.max(0, s - .12).toFixed(3)}:d=0.12,aresample=48000,apad`;
  let b = await new Promise((ok, no) => execFile(ffmpeg, ['-v', 'error', '-threads', '1', '-i', src, '-af', af, '-t', String(s + 1), '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '128k', '-reservoir', '0', '-compression_level', '5', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], { encoding: 'buffer', maxBuffer: 1 << 28 }, (e, out, err) => e ? no(Error(id + ' ' + err)) : ok(out)));
  if (b.length < n * F) throw Error(`${id}: ${b.length} bytes, ${n * F} wanted`);
  for (let k = 0; k < n; k++) if (b[k * F] !== 0xff || b[k * F + 1] !== 0xfb || (b[k * F + 2] & 0xfe) !== 0x94) throw Error(`${id}: frame ${k} is not what it should be`);
  for (let k = 0; k * PART < n; k++) writeFileSync(`${here}pub/w/${id}.${k}`, b.subarray(k * PART * F, Math.min(n, (k + 1) * PART) * F));
  frames[id] = n;
}
const began = Date.now(), q = list.slice(); await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, async () => { for (let id; id = q.shift();) await one(id); }));
writeFileSync(here + 'src/frames.json', JSON.stringify(frames));
console.log(`${list.length} sounds, ${(Object.values(frames).reduce((a, b) => a + b, 0) * MS / 36e5).toFixed(2)} hours, ${((Date.now() - began) / 1000).toFixed(0)} s`);
