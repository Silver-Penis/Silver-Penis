// Radio Tuppen as one endless MP3. The running order is radio.js itself; the sound is the station's own files at one volume and one quality.
// One broadcaster (Air) reads each sound once and sends the same bytes to everybody. A listener's own connection only hands them on.
// /listen.mp3 the stream. /listen.m3u the same for players that want a list. /now what is on the air.
import { DurableObject } from 'cloudflare:workers';
import R from './order.js';
import FRAMES from './frames.json';
const F = 384, MS = 24, PART = 12500;                    // one frame: 384 bytes, 24 ms. PART: frames in one file, five minutes
const AHEAD = 30e3, TICK = 1e3, READY = 90e3, SLOW = 90e3 * 16;   // how far in front of the clock everybody is given sound; how often; how much is kept ready; how far behind a listener may fall
const CORS = { 'access-control-allow-origin': '*' };
const HEAD = { ...CORS, 'content-type': 'audio/mpeg', 'cache-control': 'no-store', 'icy-name': 'Radio Tuppen', 'icy-genre': 'Electronic', 'icy-br': '128', 'icy-url': 'https://silver-penis.github.io/Silver-Penis/radio/', 'x-content-type-options': 'nosniff' };
const fr = ms => Math.floor(ms / MS), start = ms => Math.round(ms / MS);   // frames are counted from the clock's own zero

export class Air extends DurableObject {
  parts = []; ears = new Set(); head = 0; timer = 0; loading = null;      // parts: {from,to,bytes} in frames, in order, no gaps
  now() { return Date.now() + (this.skew || 0); }
  load() { return this.loading ||= this.fill().finally(() => { this.loading = null; }); }
  async fill() {                                         // read on until READY is in hand, and drop what has been sent
    const n = fr(this.now()); this.parts = this.parts.filter(p => p.to > n - 100);
    if (this.parts.length && this.parts[0].from > n) this.parts = [];
    for (;;) {
      const end = this.parts.length ? this.parts.at(-1).to : n; if (end >= fr(this.now() + READY)) break;
      let it = R.find(end * MS); if (start(it.end) <= end) it = R.find(it.end); else if (start(it.start) > end) it = R.find(it.start - 1);
      const a = start(it.start), z = Math.min(start(it.end), a + FRAMES[it.id]), k = (end - a) / PART | 0, r = await this.env.ASSETS.fetch(`https://a/w/${it.id}.${k}`);
      if (!r.ok) throw Error(`${it.id}.${k} ${r.status}`);
      const from = a + k * PART, to = Math.min(z, from + PART); if (to <= end) throw Error('no way on from ' + it.id);
      this.parts.push({ from, to, bytes: new Uint8Array(await r.arrayBuffer()) });
    }
    await this.ctx.storage.setAlarm(Date.now() + Math.max(5e3, this.parts.at(-1).to * MS - this.now() - AHEAD - 30e3));   // well before it runs out
  }
  async alarm() { if (this.ears.size) await this.load(); else this.rest(); }
  *cut(a, b) { for (const p of this.parts) { const x = Math.max(a, p.from), y = Math.min(b, p.to); if (x < y) yield p.bytes.subarray((x - p.from) * F, (y - p.from) * F); } }
  give(ear, bytes) {
    if (ear.gone) return; ear.owed += bytes.length; if (ear.owed > SLOW) return this.drop(ear, 'too slow');
    ear.w.write(bytes).then(() => { ear.owed -= bytes.length; }, () => this.drop(ear));
  }
  drop(ear, why) { if (ear.gone) return; ear.gone = true; this.ears.delete(ear); ear.w.abort(why).catch(() => {}); if (!this.ears.size) this.rest(); }
  rest() { clearInterval(this.timer); this.timer = 0; this.parts = []; this.head = 0; this.ctx.storage.deleteAlarm(); }
  tick() {
    const to = Math.min(fr(this.now() + AHEAD), this.parts.at(-1)?.to || 0); if (to <= this.head) { if (this.ears.size) this.load().catch(() => {}); return; }
    for (const b of this.cut(this.head, to)) for (const e of this.ears) this.give(e, b);
    this.head = to;
  }
  async fetch(req) {
    const u = new URL(req.url); if (u.pathname === '/count') return Response.json({ listening: this.ears.size, ready: this.parts.length });
    if (this.env.TEST && !this.ears.size) this.skew = u.searchParams.has('t') ? +u.searchParams.get('t') - Date.now() : 0;
    await this.load();
    const { readable, writable } = new IdentityTransformStream(), ear = { w: writable.getWriter(), owed: 0, gone: false };
    ear.w.closed.catch(() => this.drop(ear));
    if (!this.timer) { this.head = fr(this.now() + AHEAD); this.timer = setInterval(() => this.tick(), TICK); }
    for (const b of this.cut(fr(this.now()), this.head)) this.give(ear, b);   // from this very moment up to where everybody else is
    this.ears.add(ear);
    return new Response(readable, { headers: HEAD });
  }
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname;
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405 });
    if (p === '/now') { const n = Date.now(), it = R.find(n), nx = R.find(it.end); return Response.json({ id: it.id, title: it.kind === 'song' ? R.title(it.id) : 'Radio Tuppen', at: n - it.start, left: it.end - n, next: nx.id }, { headers: { ...CORS, 'cache-control': 'no-store' } }); }
    if (p === '/listen.m3u') return new Response(`#EXTM3U\n#EXTINF:-1,Radio Tuppen\n${u.origin}/listen.mp3\n`, { headers: { 'content-type': 'audio/x-mpegurl' } });
    if (p !== '/listen.mp3' && !(env.TEST && p === '/count')) return new Response('Not on the air', { status: 404 });
    if (req.method === 'HEAD') return new Response(null, { headers: HEAD });
    return env.AIR.getByName('on the air').fetch(req);
  }
};
