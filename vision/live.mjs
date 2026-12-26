/* Tuppens Volunteers: the moving picture. Drawn by the phone's graphics chip, so that the page itself has next to nothing to do.
   Every picture from the camera is kept for a moment (SHELF of them) while the heads in it are found beside the page. It is shown when the finder has looked at that very picture, or at one before
   and one after it: then the box and the cut-out are where they really were in between. On a phone that needs longer for a look that would make a slow mirror, so there the head is followed on for
   a moment (never more than AHEAD) the way it was already going. The box is much wider than that can ever be wrong.
   screen(view)            the drawing: take, mask, show, end. view is a canvas nobody has drawn on
   play(o)                 the clockwork: gives {stop, hold}. See below */
import { W, H, MW, MH } from './cut.mjs?v=1';
const SHELF = 10, MOST = 8, GOOD = 45, AHEAD = 60, LATE = 220;      // in thousandths of a second. GOOD: a mirror this late is not noticed. LATE: later than this it never gets, rather a few pictures fewer
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const FLAT = 'attribute vec2 p;varying vec2 v;uniform vec4 m;uniform vec2 at;void main(){v=p;vec2 q=vec2(m.x*p.x+m.z*p.y,m.y*p.x+m.w*p.y)+at;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}';
// From the camera to the shelf: the middle of the picture, mirrored or not, in grey.
const TAKE = 'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec4 c;void main(){vec3 k=texture2D(t,c.xy+v*c.zw).rgb;gl_FragColor=vec4(vec3(dot(k,vec3(.3008,.5898,.1094))),1);}';
// The room, the shadow, the paper edge and the person, in one go. a and b are the looks before and after, s is how far it is from one to the other.
const PERSON = `precision highp float;varying vec2 v;uniform sampler2D room,cam,a,b;uniform vec2 sa,sb,tone;uniform vec3 fit;uniform float s;uniform vec4 h[${MOST}],l[${MOST}];uniform int n;
const vec2 S=vec2(${W}.,${H}.);
float hole(vec2 q){float k=1.;for(int i=0;i<${MOST};i++){if(i>=n)break;vec2 d=q-h[i].xy;float x=dot(d,l[i].xy),y=d.y*l[i].x-d.x*l[i].y;k*=1.-clamp(min(h[i].z-abs(x),min(h[i].w-y,h[i].z*2.031+y))+.5,0.,1.);}return k;}
vec2 at(vec2 q){float f=1.-.5*smoothstep(0.,h[0].z*2.,q.y-h[0].y);return mix(texture2D(a,(q+sa*f)/S).ra,texture2D(b,(q+sb*f)/S).ra,s);}
bool inside(vec2 q){return q.x>=0.&&q.y>=0.&&q.x<=S.x&&q.y<=S.y;}
void main(){vec3 c=texture2D(room,v).rgb;
 if(n>0){vec2 q=(v*S-vec2(fit.x,S.y*(1.-fit.z)))/fit.z,o=q-vec2(12,13);
  if(inside(o))c=mix(c,vec3(.1647,.0784,.1255),.28*smoothstep(.175,.5,at(o).y)*hole(o));
  if(inside(q)){vec2 m=at(q);float k=hole(q);c=mix(c,vec3(1.,.9804,.9412),smoothstep(.175,.5,m.y)*k);
   float g=clamp((texture2D(cam,q/S).r-tone.x)*tone.y,0.,1.);g=(14.+236.*pow(g,.84))/255.;c=mix(c,vec3(g),smoothstep(.3,.7,m.x)*k);}}
 gl_FragColor=vec4(c,1);}`;
const STICK = 'precision highp float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}';

export function screen(view) {
  const how = { alpha: false, antialias: false, depth: false, stencil: false }, g = view.getContext('webgl2', how) || view.getContext('webgl', how); if (!g) throw new Error('no webgl for the picture');
  // Without a graphics chip the processor has to pretend to be one. Then the picture is made half the size, so that it still moves.
  const who = g.getExtension('WEBGL_debug_renderer_info'); if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(who ? g.getParameter(who.UNMASKED_RENDERER_WEBGL) : '')) { view.width /= 2; view.height /= 2; }
  const make = (vs, fs) => {
    const p = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(([k, src]) => { const x = g.createShader(k); g.shaderSource(x, src); g.compileShader(x); g.attachShader(p, x); }); g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('webgl: ' + (g.getProgramInfoLog(p) || 'would not link')); const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const k = g.getActiveUniform(p, i).name; u[k.replace('[0]', '')] = g.getUniformLocation(p, k); } return { p, u };
  };
  const take = make(FLAT, TAKE), person = make(FLAT, PERSON), stick = make(FLAT, STICK);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const sheet = (w, h) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v)); if (w) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); return t; };
  const raw = sheet(), desk = g.createFramebuffer(), shelf = Array.from({ length: SHELF }, () => ({ t: -1, tex: sheet(view.width, view.height) })), held = {}, spare = [];
  const none = sheet(); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE_ALPHA, 1, 1, 0, g.LUMINANCE_ALPHA, g.UNSIGNED_BYTE, new Uint8Array(2));
  const use = (q, m, at) => { g.useProgram(q.p); g.uniform4f(q.u.m, ...(m || [1, 0, 0, 1])); g.uniform2f(q.u.at, ...(at || [0, 0])); }, put = (i, u, t) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(u, i); }, draw = () => g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  // A drawing (the room, the box, what lies on top), put on the chip once and again only when it has changed. fine: made in several sizes, so that it is as sharp when it is small.
  const still = (name, src, key, fine) => { const o = held[name] || (held[name] = { t: sheet(), key: null }); if (o.key === key) return o.t; o.key = key; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, o.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (fine && g.texStorage2D) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); } return o.t; };
  const stickOn = (t, m, at) => { use(stick, m, at); put(0, stick.u.t, t); draw(); };
  return {
    shelf,
    take(o, video, vw, vh, mirror, t) {
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, raw); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, video);
      const k = Math.max(W / vw, H / vh), w = W / k / vw, h = H / k / vh; g.bindFramebuffer(g.FRAMEBUFFER, desk); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, o.tex, 0); g.viewport(0, 0, view.width, view.height); g.disable(g.BLEND);
      use(take, [1, 0, 0, -1], [0, 1]); put(0, take.u.t, raw); g.uniform4f(take.u.c, (mirror ? 1 + w : 1 - w) / 2, (1 - h) / 2, mirror ? -w : w, h); draw(); g.bindFramebuffer(g.FRAMEBUFFER, null); o.t = t;
    },
    mask(m) { if (!m) return none; const t = spare.pop() || sheet(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE_ALPHA, MW, MH, 0, g.LUMINANCE_ALPHA, g.UNSIGNED_BYTE, m); return t; },
    back(t) { if (t !== none) spare.push(t); },
    // p: {cam, a, b, s, sa, sb, hs, fit, lo, hi}, boxes: [[how it is turned (4), where]], d: {room, box, top} as [drawing, key]
    show(p, boxes, d) {
      const room = still('room', ...d.room), box = still('box', ...d.box, true), top = still('top', ...d.top);
      g.viewport(0, 0, view.width, view.height); g.disable(g.BLEND); use(person); const u = person.u, hs = p.hs.slice(0, MOST);
      put(0, u.room, room); put(1, u.cam, p.cam); put(2, u.a, p.a); put(3, u.b, p.b); g.uniform1f(u.s, p.s); g.uniform2f(u.sa, ...p.sa); g.uniform2f(u.sb, ...p.sb); g.uniform3f(u.fit, p.fit.x, 0, p.fit.z); g.uniform2f(u.tone, p.lo / 255, 255 / (p.hi - p.lo)); g.uniform1i(u.n, hs.length);
      if (hs.length) { const h = new Float32Array(MOST * 4), l = new Float32Array(MOST * 4); hs.forEach((q, i) => { h.set([q.x, q.y, q.w * .96, q.w * q.low], i * 4); l.set([Math.cos(q.roll), Math.sin(q.roll)], i * 4); }); g.uniform4fv(u.h, h); g.uniform4fv(u.l, l); }
      draw(); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); boxes.forEach(([m, at]) => stickOn(box, m, at)); stickOn(top);
    },
    lost: () => g.isContextLost(),
    // Nothing of anybody is left, and the chip gets its memory back.
    end() { const x = g.getExtension('WEBGL_lose_context'); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); if (x) x.loseContext(); }
  };
}

/* o: {scr, video, mirror, mind, boxes, draws, tell, fail, meter}
     mind.photo(video)       gives a promise of a small picture of what the camera sees now, mind.look(photo, t, mirror) one of what cut.mjs found in it
     boxes(heads)            where the boxes go, in parts of the picture
     draws()                 {room, box, top}, each [drawing, key]
     tell(heads)             after every look: the heads as the camera saw them
     fail()                  the finder has given up, or the chip has
     meter(numbers)          only on a try-out page: one call for each picture shown */
export function play(o) {
  const { scr, video: v, mind } = o, looks = []; let on = true, held = false, raf = 0, was = -1, busy = false, wait = null, shown = null, need = 60, D = 40, X = 0, bad = 0, dirty = true, key = '', inn = 0;
  const free = () => { const s = scr.shelf, old = s.filter(q => q !== shown && !q.pin && (q.t < 0 || (shown && q.t < shown.t))); return old.sort((a, b) => a.t - b.t)[0]; };
  const drop = w => { if (w) { w.slot.pin = false; w.photo.then(p => p.close && p.close(), () => {}); } };
  function arrive(t) {                                      // a new picture from the camera
    if (!on || held || v.readyState < 2 || !v.videoWidth) return; const slot = free(); if (!slot) return; inn++;
    scr.take(slot, v, v.videoWidth, v.videoHeight, o.mirror, t); const w = { slot, t, photo: mind.photo(v) }; slot.pin = true; if (busy) { drop(wait); wait = w; } else send(w);
  }
  async function send(w) {
    busy = true; let r = null; try { r = await mind.look(await w.photo, w.t, o.mirror); bad = 0; } catch (e) { if (on && ++bad > 12) { o.fail(e); return; } } w.slot.pin = false; busy = false; if (!on) return drop(wait);
    if (r && !held) {
      // How long a picture has to wait to be sure of a look at it or after it: found by measuring, a little less when it goes well.
      const from = looks.length ? looks[looks.length - 1].t : r.t - 1, oldest = scr.shelf.filter(q => q.t > from && q.t <= r.t).reduce((a, q) => Math.min(a, q.t), r.t), n = performance.now() - oldest; need += (n - need) * (n > need ? .5 : .06); X = clamp(need - GOOD, 0, AHEAD); D = clamp(need - X, 0, LATE);
      looks.push(Object.assign(r, { tex: scr.mask(r.mask), mask: null })); while (looks.length > 2 && shown && looks[1].t <= shown.t) scr.back(looks.shift().tex); while (looks.length > 6) scr.back(looks.shift().tex); o.tell(r.hs);
    }
    if (wait) { const w2 = wait; wait = null; send(w2); }
  }
  // Between two looks. Heads that are in both move from one to the other; one that is in only one of them is boxed all the way.
  function between(slot) {
    let i = looks.findIndex(l => l.t >= slot.t); if (i < 0) i = looks.length - 1; const B = looks[i], A = i && B.t > slot.t ? looks[i - 1] : B, s = A === B ? 0 : clamp((slot.t - A.t) / (B.t - A.t), 0, 1), mix = (a, b) => a + (b - a) * s, on = slot.t > B.t && i > 0 ? looks[i - 1] : null, go = on ? clamp((slot.t - B.t) / (B.t - on.t), 0, 2) * .85 : 0, left = A === B ? [] : A.hs.slice(), pairs = [];
    const hs = on ? B.hs.map(b => { const a = on.hs.find(q => Math.hypot(q.x - b.x, q.y - b.y) < b.w * .6); if (!a) return b; const m = Object.assign({}, b), far = b.w * .2; ['x', 'y'].forEach(q => { m[q] += clamp((b[q] - a[q]) * go, -far, far); }); m.roll += clamp((b.roll - a.roll) * go, -.15, .15); pairs.push([b, m, b]); return m; }) : B.hs.map(b => { const k = left.findIndex(a => Math.hypot(a.x - b.x, a.y - b.y) < b.w * 1.2); if (k < 0) return b; const a = left.splice(k, 1)[0], m = {}; ['x', 'y', 'w', 'roll', 'low'].forEach(q => { m[q] = mix(a[q], b[q]); }); pairs.push([a, m, b]); return m; }).concat(left).sort((p, q) => q.w - p.w);
    const one = hs.length === 1 && pairs[0], off = (p, q) => one ? [p.x - q.x, p.y - q.y] : [0, 0];      // somebody alone in the picture: the cut-out goes with the head
    return { cam: slot.tex, a: A.tex, b: B.tex, s, sa: one ? off(one[0], one[1]) : [0, 0], sb: one ? off(one[2], one[1]) : [0, 0], hs, fit: A.hs.length && B.hs.length ? { z: mix(A.fit.z, B.fit.z), x: mix(A.fit.x, B.fit.x) } : (B.hs.length ? B : A).fit, lo: mix(A.lo, B.lo), hi: mix(A.hi, B.hi) };
  }
  function tick(now) {
    if (!on) return; raf = requestAnimationFrame(tick); if (scr.lost()) return o.fail(new Error('webgl was lost'));
    if (!v.requestVideoFrameCallback && v.currentTime !== was) { was = v.currentTime; arrive(now); }
    if (held || !looks.length) return; const last = looks[looks.length - 1].t, till = Math.min(performance.now() - D + 3, last + X); let pick = null; scr.shelf.forEach(q => { if (q.t >= 0 && q.t <= till && (!shown || q.t > shown.t) && (!pick || q.t > pick.t)) pick = q; });
    const d = o.draws(), k = d.room[1] + '|' + d.top[1]; if (k !== key) { key = k; dirty = true; } if (!pick && !(dirty && shown)) return; const slot = pick || shown; if (pick) { shown = pick; } dirty = false;
    const p = between(slot), at = p.hs.map(h => Object.assign({}, h, { x: p.fit.x + h.x * p.fit.z, y: H - (H - h.y) * p.fit.z, w: h.w * p.fit.z })); scr.show(p, o.boxes(at), d);
    if (o.meter && pick) o.meter({ x: at[0] ? at[0].x / W : null, late: performance.now() - slot.t, took: looks[looks.length - 1].took, came: inn, beside: mind.beside });
  }
  const next = now => { if (!on) return; v.requestVideoFrameCallback(next); arrive(now); };
  if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(next); raf = requestAnimationFrame(tick);
  return { hold: h => { held = h; }, stop() { on = false; cancelAnimationFrame(raf); drop(wait); wait = null; looks.forEach(l => scr.back(l.tex)); scr.shelf.forEach(q => { q.t = -1; q.pin = false; }); } };
}
