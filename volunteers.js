/* Tuppens Volunteers. A selfie with a foil box over the head, and the gallery where the pictures hang.
   Everything that recognises anything happens on the visitor's own phone (the vision/ folder: MediaPipe, Apache 2.0, fetched only when the camera is opened).
   What leaves the phone, and only when "Hand it in" is pressed: the finished picture, and a country if one was chosen.

   How a face is kept out of the picture. Each of these is enough on its own:
   1. The box is drawn into the picture. There is no picture without it underneath.
   2. The head is never drawn at all: everything from the top of the picture to below the chin is cut away before the box goes on (cut).
   3. The room is replaced by a painted one (paper, or the rooms in media/dress.mjs), and people further away from a found head than an arm's length are left out.
   4. No head found means no picture. What is left is searched again, in close-up too. A face that turns up gets a box of its own, and if that does not help the picture is thrown away (safe).
   5. Nothing is shown to others until somebody in the band has looked at it (desk.html).

   Nobody hands anything in without ticking the gallery rules (rules). Everybody can report a picture or a volunteer, which shows up at the desk, and hide a volunteer on their own phone ('sp-vol-hid').

   The props are drawn on top of the finished picture, box and all. They can hide more, never less.

   SPVolunteers.mount(el, {sv, base, api, door, sign})   the card with the button and the gallery. base is the way to the top folder ('' or '../'). door and sign: see the door below
   SPVolunteers.api                          the database: send, mine, remove, list, report, and for the desk: waiting, hang, bin, reports, settle, isDesk
   The database rules are in NOTES.md. */
(function () {
  const W = 720, H = 900, MW = 256, MH = 320, UP = 480, PAGE = 12, V = '?v=2', MANY = 8;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const snd = (n, x) => { try { window.SPSound && SPSound.play(n, x); } catch (e) {} };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const T = {
    en: {
      kick: 'The gallery', h: 'Tuppens Volunteers', p: 'Have your picture taken for the Institute. You will be given a foil box. Nobody will know that it was you, and you will look better.',
      go: 'Get your box', priv: 'Your face never leaves your phone. The box goes on before the picture is taken, and the room behind you is removed. Clothes and tattoos still show.',
      load: 'The gallery is being hung.', err: 'The gallery could not be reached. The pictures are still on the wall, somewhere.', more: 'More volunteers', none: 'The wall is empty. Somebody has to be first.',
      staff: 'Staff', se: 'Sweden', vol: n => `Volunteer ${n}`, alt: (n, c) => `Volunteer ${n}${c ? ', ' + c : ''}, with a foil box on the head`,
      wait: 'Waiting for approval', waitP: 'Tuppen is looking at your picture. First with one eye, then with the other. It goes on the wall once it is approved.', waitQ: 'He has turned down a sunset.', hmm: 'Hmm.', hung: n => `Your picture is on the wall. You are Volunteer ${n}.`, del: 'Take my picture away', delSure: 'Take it away for good?', gone: 'Your picture is gone. The nail is still there.', delErr: 'That did not work. Your picture is still there. Try again in a moment.',
      title: 'Portrait department', close: 'Close', prep: 'The Institute is unfolding the foil.', prepS: 'The first time takes a little longer.', loadErr: 'The foil did not arrive. Check the connection and try again.', again: 'Try again',
      noCam: 'The camera did not answer. You may have said no to it, or this browser may not allow it.', file: 'Take the picture with the phone instead', wake: 'One moment.',
      find: 'Show the Institute your head.', near: 'A little further back, please.', ok: 'Good. Hold still, or do not.', many: n => `${n} heads. ${n} boxes. This is a good day.`,
      rooms: 'Background', room: { paper: 'Paper', sunset: 'Sunset', stage: 'The stage', bottom: 'The bottom of the sea' }, props: 'Props', prop: { comb: 'Comb', beak: 'Beak', shades: 'Sunglasses', cap: 'Shower cap', guitar: 'Guitar', keys: 'Keys', sax: 'Saxophone', mic: 'Microphone', fika: 'Coffee and a bun', duck: 'Duck', piano: 'Falling piano', badge: 'Badge', sign: 'Sign', tuppen: 'Another Tuppen' }, wear: 'Take what you need. Drag to move it, pull the corner to size and turn it.', full: 'That is enough things. Put one back first.', off: 'Put it back', size: 'Size and turn', next: 'It is finished', change: 'Change it', snap: 'Take the picture', noHead: 'No head was found, so no picture was taken. Face the camera and try again.', leak: 'The box did not fit properly, so the picture was thrown away. Try again, a little closer to the light.',
      done: 'This is a head.', country: 'Country', noSay: 'I would rather not say', yes: 'Everyone in the picture is 18 or over and is happy for it to be shown on the band\'s website and in the app.', send: 'Hand it in', redo: 'Take another', save: 'Save it', sending: 'It is on its way.', sendErr: 'It did not arrive. Your picture is still here, so try again in a moment.', tick: 'Please tick both boxes first. The small ones.',
      saved: 'Hold a finger on the picture to save it.', back: 'Back to the gallery',
      rulesH: 'The gallery rules', agree: 'I have read the gallery rules and I will follow them.', read: 'Read the rules', rules: ['Only people who are 18 or over and have said yes.', 'Nothing naked, sexual, hateful, violent or cruel, and nobody is made fun of. The box is for everyone.', 'No names, addresses, phone numbers or advertising.', 'Somebody in the band looks at every picture before it is hung. What breaks the rules is not hung, or is taken down.', 'You can take your own picture down whenever you like, and report or hide the others.'],
      opt: 'Report or hide', optOf: n => `Report or hide Volunteer ${n}`, hide: 'Hide this volunteer', hideP: 'You will not see them again on this phone. They are not told.', rep: 'Report', repP: 'What is wrong?', why: { rule: 'The picture breaks the gallery rules', no: 'Somebody in it has not said yes', young: 'Somebody in it may be under 18', person: 'This volunteer keeps misbehaving' },
      repGo: 'Send the report', repPick: 'Choose what is wrong first.', repOk: 'Thank you. The band will look at it. You will not see this volunteer again.', repErr: 'The report did not arrive. Try again in a moment.', hid: n => n === 1 ? 'You have hidden one volunteer.' : `You have hidden ${n} volunteers.`, unhide: 'Show them again'
    },
    sv: {
      kick: 'Galleriet', h: 'Tuppens volontärer', p: 'Låt Institutet ta din bild. Du får en folielåda. Ingen får veta att det var du, och du blir snyggare.',
      go: 'Hämta din låda', priv: 'Ditt ansikte lämnar aldrig mobilen. Lådan sätts på innan bilden tas, och rummet bakom dig tas bort. Kläder och tatueringar syns fortfarande.',
      load: 'Galleriet hängs just nu.', err: 'Det gick inte att nå galleriet. Bilderna hänger kvar, någonstans.', more: 'Fler volontärer', none: 'Väggen är tom. Någon måste vara först.',
      staff: 'Personal', se: 'Sverige', vol: n => `Volontär ${n}`, alt: (n, c) => `Volontär ${n}${c ? ', ' + c : ''}, med en folielåda på huvudet`,
      wait: 'Väntar på godkännande', waitP: 'Tuppen tittar på din bild. Först med ena ögat, sedan med det andra. Den hängs upp när den är godkänd.', waitQ: 'Han har underkänt en solnedgång.', hmm: 'Hmm.', hung: n => `Din bild hänger på väggen. Du är Volontär ${n}.`, del: 'Ta bort min bild', delSure: 'Ta bort den för gott?', gone: 'Din bild är borta. Spiken sitter kvar.', delErr: 'Det gick inte. Din bild är kvar. Försök igen om en stund.',
      title: 'Porträttavdelningen', close: 'Stäng', prep: 'Institutet vecklar ut folien.', prepS: 'Första gången tar det lite längre tid.', loadErr: 'Folien kom inte fram. Kontrollera uppkopplingen och försök igen.', again: 'Försök igen',
      noCam: 'Kameran svarade inte. Du kanske sa nej till den, eller så tillåter webbläsaren den inte.', file: 'Ta bilden med mobilen i stället', wake: 'Ett ögonblick.',
      find: 'Visa Institutet ditt huvud.', near: 'Lite längre bak, tack.', ok: 'Bra. Stå still, eller låt bli.', many: n => `${n} huvuden. ${n} lådor. Det är en bra dag.`,
      rooms: 'Bakgrund', room: { paper: 'Papper', sunset: 'Solnedgång', stage: 'Scenen', bottom: 'Havets botten' }, props: 'Rekvisita', prop: { comb: 'Kam', beak: 'Näbb', shades: 'Solglasögon', cap: 'Duschmössa', guitar: 'Gitarr', keys: 'Klaviatur', sax: 'Saxofon', mic: 'Mikrofon', fika: 'Kaffe och bulle', duck: 'Anka', piano: 'Fallande flygel', badge: 'Märke', sign: 'Skylt', tuppen: 'En Tuppen till' }, wear: 'Ta det du behöver. Dra för att flytta, dra i hörnet för storlek och lutning.', full: 'Det räcker med saker. Lägg tillbaka en först.', off: 'Lägg tillbaka', size: 'Storlek och lutning', next: 'Den är färdig', change: 'Ändra den', snap: 'Ta bilden', noHead: 'Inget huvud hittades, så ingen bild togs. Titta mot kameran och försök igen.', leak: 'Lådan satt inte som den skulle, så bilden slängdes. Försök igen, lite närmare ljuset.',
      done: 'Detta är ett huvud.', country: 'Land', noSay: 'Det vill jag inte säga', yes: 'Alla på bilden har fyllt 18 år och vill gärna att den visas på bandets webbplats och i appen.', send: 'Lämna in den', redo: 'Ta en ny', save: 'Spara den', sending: 'Den är på väg.', sendErr: 'Den kom inte fram. Bilden är kvar här, så försök igen om en stund.', tick: 'Kryssa i båda rutorna först. De små.',
      saved: 'Håll fingret på bilden för att spara den.', back: 'Tillbaka till galleriet',
      rulesH: 'Galleriets regler', agree: 'Jag har läst galleriets regler och följer dem.', read: 'Läs reglerna', rules: ['Bara personer som har fyllt 18 år och har sagt ja.', 'Inget naket, sexuellt, hatiskt, våldsamt eller elakt, och ingen görs till åtlöje. Lådan är för alla.', 'Inga namn, adresser, telefonnummer eller reklam.', 'Någon i bandet tittar på varje bild innan den hängs upp. Det som bryter mot reglerna hängs inte upp, eller tas ner.', 'Du kan ta ner din egen bild när du vill, och anmäla eller dölja de andra.'],
      opt: 'Anmäl eller dölj', optOf: n => `Anmäl eller dölj Volontär ${n}`, hide: 'Dölj den här volontären', hideP: 'Du ser inte volontären igen på den här mobilen. Ingen får veta det.', rep: 'Anmäl', repP: 'Vad är fel?', why: { rule: 'Bilden bryter mot galleriets regler', no: 'Någon på bilden har inte sagt ja', young: 'Någon på bilden kan vara under 18', person: 'Volontären missköter sig gång på gång' },
      repGo: 'Skicka anmälan', repPick: 'Välj först vad som är fel.', repOk: 'Tack. Bandet tittar på det. Du ser inte den här volontären igen.', repErr: 'Anmälan kom inte fram. Försök igen om en stund.', hid: n => n === 1 ? 'Du har dolt en volontär.' : `Du har dolt ${n} volontärer.`, unhide: 'Visa dem igen'
    }
  };
  const LANDS = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
  const land = (c, sv) => { if (!LANDS.includes(c)) return ''; try { return new Intl.DisplayNames([sv ? 'sv' : 'en'], { type: 'region' }).of(c) || c; } catch (e) { return c; } };

  // ---- The database: one picture for each visitor. It waits in volunteers_new until somebody at the desk moves it to volunteers.
  const api = (() => {
    const ROOT = 'projects/silver-penis-tuppen/databases/(default)/documents', DB = 'https://firestore.googleapis.com/v1/' + ROOT;
    const NEW = 'volunteers_new', WALL = 'volunteers', REP = 'volunteer_reports', WHO = 'volunteer_reporters';
    async function ask(path, body, method) {
      const a = await SPScores.signIn(), c = window.AbortController ? new AbortController() : null, id = c && setTimeout(() => c.abort(), 25000);
      try { return await fetch(DB + path, { method: method || (body ? 'POST' : 'GET'), signal: c ? c.signal : undefined, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.id }, body: body ? JSON.stringify(body) : undefined }); } finally { clearTimeout(id); }
    }
    const good = async r => { if (!r.ok) throw new Error('db ' + r.status); return r.json(); };
    const read = d => { const f = d.fields || {}, s = k => (f[k] && f[k].stringValue) || '', id = d.name.split('/').pop(); return { id, n: SPScores.number(id), img: s('img'), c: s('c'), at: (f.at && f.at.timestampValue) || '' }; };
    const put = (col, id, img, c) => ({ update: { name: `${ROOT}/${col}/${id}`, fields: { img: { stringValue: img }, c: { stringValue: c } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] });
    const drop = (col, id) => ({ delete: `${ROOT}/${col}/${id}` });
    const commit = w => ask(':commit', { writes: w }).then(good);
    async function list(col, after, dir, n) {
      const q = { from: [{ collectionId: col }], orderBy: [{ field: { fieldPath: 'at' }, direction: dir }], limit: n }; if (after) q.startAt = { values: [{ timestampValue: after }], before: false };
      return (await good(await ask(':runQuery', { structuredQuery: q }))).filter(x => x.document).map(x => read(x.document));
    }
    const now = [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], ring = { update: { name: ROOT + '/signals/volunteers', fields: {} }, updateTransforms: now };
    const has = async (col, id) => { const r = await ask(`/${col}/${id}?mask.fieldPaths=c`); if (r.status === 404 || r.status === 403) return false; await good(r); return true; };
    return {
      // The bell: the time of the newest picture and nothing else, in a place anybody may read, so that the band can be told. A bell that does not ring never stops a picture.
      send: async (img, c) => { const a = await SPScores.signIn(), w = put(NEW, a.uid, img, c); try { await commit([w, ring]); } catch (e) { if (e.message !== 'db 403') throw e; await commit([w]); } },
      mine: async () => { const a = await SPScores.signIn(), [w, h] = await Promise.all([has(NEW, a.uid), has(WALL, a.uid)]); return w ? 'wait' : h ? 'hung' : ''; },
      remove: async () => { const a = await SPScores.signIn(); await commit([drop(NEW, a.uid), drop(WALL, a.uid)]); },
      list: after => list(WALL, after, 'DESCENDING', PAGE),
      // One report from each visitor about each volunteer. It rings the same bell, and only the desk can read it.
      report: async (id, why) => { const a = await SPScores.signIn(), str = v => ({ stringValue: v }); await commit([{ update: { name: `${ROOT}/${REP}/${id}_${a.uid}`, fields: { t: str(id), why: str(why) } }, updateTransforms: now }, { update: { name: `${ROOT}/${WHO}/${a.uid}`, fields: { t: str(id) } }, updateTransforms: now }, ring]); },
      number: () => SPScores.volunteer(),
      known: () => { try { return !!localStorage.getItem('sp-pet-auth'); } catch (e) { return false; } },
      isDesk: async () => { const a = await SPScores.signIn(); return (await ask('/admins/' + a.uid)).ok; },
      waiting: after => list(NEW, after, 'ASCENDING', PAGE),
      hang: x => commit([put(WALL, x.id, x.img, x.c), drop(NEW, x.id)]),
      bin: (x, wall) => commit([drop(wall ? WALL : NEW, x.id)]),
      // The reported volunteers, each with the reasons, the reports themselves (ids) and the picture, or no picture when it is already down.
      reports: async () => {
        const rows = (await good(await ask(':runQuery', { structuredQuery: { from: [{ collectionId: REP }], orderBy: [{ field: { fieldPath: 'at' }, direction: 'ASCENDING' }], limit: 60 } }))).filter(x => x.document).map(x => x.document), by = new Map();
        rows.forEach(d => { const f = d.fields || {}, id = f.t && f.t.stringValue; if (!id) return; if (!by.has(id)) by.set(id, { id, n: SPScores.number(id), img: '', c: '', why: [], ids: [] }); const e = by.get(id); e.why.push((f.why && f.why.stringValue) || ''); e.ids.push(d.name.split('/').pop()); });
        return Promise.all([...by.values()].map(async e => { const q = await ask(`/${WALL}/${encodeURIComponent(e.id)}`); if (q.status !== 404) { const p = read(await good(q)); e.img = p.img; e.c = p.c; } return e; }));
      },
      // Dealt with: the picture comes down or stays, and the reports about it go.
      settle: (x, down) => commit([...(down ? [drop(WALL, x.id)] : []), ...x.ids.map(i => drop(REP, i))])
    };
  })();
  // A picture from the database is only ever used as a picture.
  const pic = s => /^[A-Za-z0-9+/]+=*$/.test(s) ? 'data:image/jpeg;base64,' + s : '';

  // ---- The eyes: find heads, and tell people from rooms
  let eyesP = null;
  function eyes(base) {
    if (eyesP) return eyesP;
    const at = new URL(base + 'vision/', document.baseURI).href;
    eyesP = (async () => {
      const m = await import(at + 'vision.mjs' + V), fs = { wasmLoaderPath: at + 'vision_wasm_internal.js' + V, wasmBinaryPath: at + 'vision_wasm_internal.wasm' + V };
      const face = await m.FaceDetector.createFromOptions(fs, { baseOptions: { modelAssetPath: at + 'face.tflite' + V, delegate: 'CPU' }, runningMode: 'IMAGE', minDetectionConfidence: .35 });
      const body = await m.ImageSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: at + 'person.tflite' + V, delegate: 'CPU' }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false });
      return { face, body };
    })();
    eyesP.catch(() => { eyesP = null; });
    return eyesP;
  }
  // Heads in a canvas, in its own pixels: the middle of the face, its width, how much it leans, and low: how far below the middle nothing of the head is left, counted in faces.
  const LOW = .64;   // the chin is at .5
  function heads(E, c, least) {
    return E.face.detect(c).detections.filter(d => d.categories[0].score >= least).map(d => {
      const b = d.boundingBox, k = d.keypoints, w = Math.max(b.width, b.height), X = b.originX + b.width / 2, Y = b.originY + b.height / 2, h = { x: X, y: Y, w, roll: 0, low: LOW, s: d.categories[0].score };
      if (k.length < 6) return h;
      const lean = Math.atan2((k[1].y - k[0].y) * c.height, (k[1].x - k[0].x) * c.width); if (Math.abs(lean) < 1.2) h.roll = clamp(lean, -.75, .75);
      // seen along the head itself: how far down the mouth is (an open one pushes the chin down), and where the ears are (a turned head has its back to one side)
      const u = Math.cos(h.roll), v = Math.sin(h.roll), on = (q, a, z) => ((q.x * c.width - X) * a + (q.y * c.height - Y) * z) / w;
      const eye = (on(k[0], -v, u) + on(k[1], -v, u)) / 2, mouth = on(k[3], -v, u), side = clamp((on(k[4], u, v) + on(k[5], u, v)) / 2 * .8, -.3, .3) * w;
      h.low = clamp(mouth + (mouth - eye) * .95, LOW, .9); h.x += side * u; h.y += side * v;
      return h;
    });
  }
  // The box is close to a cube and sits on the head. FRONT is its front in the drawing (parts of the picture: left, top, width, height).
  // The front ends UNDER below the cut and reaches OVER above the middle of the face. The drawing is made by foil_box.py, which lives with the band's film files.
  const FRONT = [.196, .152, .783, .81], OVER = .92, UNDER = .07;
  const front = h => h.w * (h.low + UNDER + OVER) * (h.extra ? 1.2 : 1);

  const PAPERS = [['#f0dfbd', '#d8402c', '#c23524', '#a6cbb6'], ['#a9d6c5', '#ff4fa3', '#e63a8d', '#f0dfbd'], ['#f3c334', '#2457c5', '#1d48a8', '#d8402c'], ['#ef9ac0', '#f6d24a', '#e9bd26', '#2457c5']];
  const papers = {};
  function paper(i) {
    if (papers[i]) return papers[i];
    const [bg, sun, ray, floor] = PAPERS[i], c = canvas(W, H), x = c.getContext('2d'), R = W * .47, cx = W / 2, cy = H * .42;
    x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = floor; x.fillRect(0, H * .80, W, H * .2);
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); x.fillStyle = sun; x.fillRect(0, 0, W, H); x.fillStyle = ray;
    for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R + 4, a, a + Math.PI / 18); x.fill(); }
    x.restore();
    for (let k = 0; k < 5200; k++) { x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.055)' : 'rgba(40,20,10,.05)'; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 9, 1.4); }
    return papers[i] = c;
  }

  // The background: one of the papers, or a painted room. Painted once, kept, and copied after that.
  const rooms = {};
  function room(st, art) {
    if (!st.room || !art.wear) return paper(st.paper);
    if (!rooms[st.room]) { const c = canvas(W, H), x = c.getContext('2d'); art.wear.ROOMS.find(r => r[0] === st.room)[1](x, W, H, art); for (let k = 0; k < 4200; k++) { x.fillStyle = k % 2 ? 'rgba(255,255,255,.045)' : 'rgba(30,10,30,.045)'; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 9, 1.4); } rooms[st.room] = c; }
    return rooms[st.room];
  }
  // A prop as a picture with a white scissor edge, like the person. E is the edge.
  const things = {}, EDGE = 12;
  async function thing(p, sv, art) {
    const id = p.id + (sv ? 's' : 'e'); if (things[id]) return things[id];
    const a = canvas(p.w + EDGE * 2, p.h + EDGE * 2), x = a.getContext('2d'); x.translate(EDGE, EDGE);
    if (p.svg) x.drawImage(await load('data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}">${p.svg}</svg>`)), 0, 0, p.w, p.h);
    if (p.ink) { try { await Promise.all([document.fonts.load('italic 900 40px Montserrat'), document.fonts.load('700 40px Jost')]); } catch (e) {} p.ink(x, sv, art); }
    const w = canvas(a.width, a.height), g = w.getContext('2d'); g.drawImage(a, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w.width, w.height);
    const c = canvas(a.width, a.height), o = c.getContext('2d'); for (let i = 0; i < 12; i++) o.drawImage(w, Math.cos(i * Math.PI / 6) * 7, Math.sin(i * Math.PI / 6) * 7); o.drawImage(a, 0, 0);
    return things[id] = c;
  }

  const mSmall = canvas(MW, MH), mCut = canvas(MW, MH), layer = canvas(W, H), edge = canvas(W, H);
  // The person, black and white, cut out of the room with scissors, without a head.
  function person(E, src, hs) {
    const s = mSmall.getContext('2d', { willReadFrequently: true }); s.drawImage(src, 0, 0, MW, MH);
    const r = E.body.segment(mSmall), m = r.confidenceMasks[0], a = m.getAsFloat32Array(), mw = m.width, mh = m.height;
    const g = mCut.getContext('2d', { willReadFrequently: true }), d = g.createImageData(MW, MH), k = MW / W;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      let v = a[(y * mh / MH | 0) * mw + (x * mw / MW | 0)], near = false;
      if (v > .3) for (const h of hs) { const dx = Math.abs(x - h.x * k), f = h.w * k; if (dx < f * 2.7) near = true; }
      const i = (y * MW + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = near ? clamp((v - .4) / .25, 0, 1) * 255 : 0;
    }
    if (r.close) r.close();
    g.putImageData(d, 0, 0); cut(g, hs, k);
    const e = edge.getContext('2d'); e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, W, H); e.imageSmoothingQuality = 'high'; e.drawImage(mCut, 0, 0, W, H);
    const l = layer.getContext('2d'); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, W, H); l.drawImage(src, 0, 0, W, H);
    l.globalCompositeOperation = 'saturation'; l.fillStyle = '#808080'; l.fillRect(0, 0, W, H);
    l.globalCompositeOperation = 'soft-light'; l.fillStyle = '#b9b9b9'; l.fillRect(0, 0, W, H);
    l.globalCompositeOperation = 'destination-in'; l.drawImage(edge, 0, 0);
    // once more in full size: the edge of the small one is soft, and here nothing soft will do
    cut(l, hs, 1); cut(e, hs, 1);
  }
  // Everything from below the chin and upwards, as the head leans and a good deal wider than it, is emptied. When it leans a lot, straight up from the chin as well.
  // For a face found afterwards (extra), only the place where its box goes.
  function cut(g, hs, k) {
    hs.forEach(h => {
      const r = h.w * (h.extra ? .92 : 1.62), low = h.w * h.low, top = h.extra ? h.w * 1.1 : 3000;
      g.save(); g.scale(k, k); g.translate(h.x, h.y); g.save(); g.rotate(h.roll); g.clearRect(-r, -top, r * 2, top + low); g.restore();
      if (!h.extra && Math.abs(h.roll) > .55) g.clearRect(-r, -3000, r * 2, 3000 + h.w * .5);
      g.restore();
    });
  }
  function drawBox(x, h, turned, art) {
    const n = front(h), w = n / FRONT[2], t = n / FRONT[3];
    x.save(); x.translate(h.x, h.y); x.rotate(h.roll); if (turned) x.scale(-1, 1);
    x.drawImage(art.box, -(FRONT[0] + FRONT[2] / 2) * w, h.w * (h.low + UNDER) * (h.extra ? 1.1 : 1) - (FRONT[1] + FRONT[3]) * t, w, t); x.restore();
  }
  // What lies on top: the props, and the number, which is always read.
  function onTop(x, st, props) {
    (props || []).forEach(p => { const w = p.w, h = w * p.pic.height / p.pic.width; x.save(); x.translate(p.x, p.y); x.rotate(p.turn); x.drawImage(p.pic, -w / 2, -h / 2, w, h); x.restore(); });
    x.font = '700 31px Jost,system-ui,sans-serif'; const w = x.measureText(st.name).width + 36, lx = st.side ? 22 : W - w - 22; x.fillStyle = '#1b1722'; x.fillRect(lx, H - 74, w, 50); x.fillStyle = '#f6ecd6'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(st.name, lx + 18, H - 47);
  }
  // Put the picture together. st: {room, paper, side, name}. props: [{pic, x, y, w, turn}], w is the width on the picture
  function compose(out, hs, st, art, props) {
    const x = out.getContext('2d'), k = out.width / W; x.setTransform(k, 0, 0, k, 0, 0); x.imageSmoothingQuality = 'high';
    x.drawImage(room(st, art), 0, 0);
    if (hs.length) {
      const sh = shade('#2a1420'), wh = shade('#fffaf0');
      x.globalAlpha = .28; x.drawImage(sh, 12, 13); x.globalAlpha = 1;
      for (let i = 0; i < 12; i++) x.drawImage(wh, Math.cos(i * Math.PI / 6) * 5, Math.sin(i * Math.PI / 6) * 5);
      x.drawImage(layer, 0, 0);
      hs.slice().sort((a, b) => a.w - b.w).forEach((h, i) => drawBox(x, h, i % 2, art));
    }
    {
      const r = 168, rx = st.side ? W - r - 14 : 14, ry = H - r - 48; x.drawImage(st.side ? art.roL : art.roR, rx, ry, r, r);
    }
    onTop(x, st, props);
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
  const shades = {};
  function shade(col) { const c = shades[col] || (shades[col] = canvas(W, H)), g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.drawImage(edge, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, W, H); return c; }
  // Is there still a face anywhere: somebody at the back, or on a T-shirt? Looks at the cut-out person on plain grey, whole and in nine parts from close up.
  function facesLeft(E) {
    const full = canvas(W, H), f = full.getContext('2d'), t = canvas(360, 450), g = t.getContext('2d'), found = []; f.fillStyle = '#9a9a9a'; f.fillRect(0, 0, W, H); f.drawImage(layer, 0, 0);
    const look = (sx, sy, sw, sh) => {
      g.drawImage(full, sx, sy, sw, sh, 0, 0, 360, 450); const k = sw / 360;
      heads(E, t, .64).forEach(h => { const n = { x: sx + h.x * k, y: sy + h.y * k, w: h.w * k, roll: h.roll, low: h.low, s: h.s, extra: true }; if (!found.some(q => Math.hypot(q.x - n.x, q.y - n.y) < Math.max(q.w, n.w) * .7)) found.push(n); });
    };
    look(0, 0, W, H); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) look(c * W / 4, r * H / 4, W / 2, H / 2);
    return found;
  }
  // The person without a face anywhere. Faces that turn up afterwards get a box of their own. Gives back all the heads, or null when it cannot be trusted.
  function safe(E, src, hs) {
    for (let n = 0; n < 3; n++) { person(E, src, hs); const more = facesLeft(E); if (!more.length) return hs; hs = hs.concat(more); }
    return null;
  }

  let artP = null;
  const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const getArt = base => artP || (artP = Promise.all([import(new URL(base + 'media/dress.mjs' + V, document.baseURI).href), ...['media/foil-box.webp' + V, 'app/img/rooster.png', 'app/img/rooster-l.png'].map(u => load(base + u))]).then(a => ({ wear: a[0], box: a[1], roR: a[2], roL: a[3] })).catch(e => { artP = null; throw e; }));

  // ---- The page
  // The camera beside the heading, drawn like the radio, and the small one inside the button.
  const CAM = '<svg viewBox="0 0 120 92" aria-hidden="true"><path d="M40 20 47 7h26l7 13z" fill="#d9dbe8" stroke="#1a0626" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="12" width="17" height="10" rx="3" fill="#ff2d9c" stroke="#1a0626" stroke-width="3"/><rect x="4" y="19" width="112" height="69" rx="12" fill="#b9bdce"/><path d="M4 40V31a12 12 0 0 1 12-12h88a12 12 0 0 1 12 12v9z" fill="#eef0f7"/><rect x="4" y="19" width="112" height="69" rx="12" fill="none" stroke="#1a0626" stroke-width="3"/><circle cx="60" cy="54" r="27" fill="#1a0626"/><circle cx="60" cy="54" r="20" fill="none" stroke="#8d8fa6" stroke-width="3"/><circle cx="60" cy="54" r="14.5" fill="#22e1ff"/><circle cx="60" cy="54" r="7.5" fill="#0d0424"/><circle cx="54" cy="47.5" r="4" fill="#fff"/><rect x="92" y="27" width="16" height="11" rx="3" fill="#ffd23f" stroke="#1a0626" stroke-width="2.5"/></svg>';
  const CAMB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M9.2 4 7.6 6.2H4.4A2.4 2.4 0 0 0 2 8.6v9A2.4 2.4 0 0 0 4.4 20h15.2a2.4 2.4 0 0 0 2.4-2.4v-9a2.4 2.4 0 0 0-2.4-2.4h-3.2L14.8 4zM12 8.3a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4zm0 2.1a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z"/></svg>';
  const CSS = `
.spv-hd{display:flex;align-items:center;gap:14px;margin-bottom:10px}.spv-hd>svg{flex:none;width:92px;height:auto}.spv-hd>div{min-width:0}.spv-hd h2,.spv-hd h3{margin:0}
.spv-b svg{flex:none;width:25px;height:25px;margin-right:9px}
.spv-shutdoor{height:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;overflow:hidden!important}
.spv{color:#f3eefe;font-family:Jost,system-ui,sans-serif}
.spv p{margin:0 0 .8em}.spv .spv-f{font-size:14px;color:#c9bfe6}
.spv h2,.spv h3{margin:0 0 .4em}
.spv-b{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 22px;border-radius:999px;font:italic 800 16px Montserrat,sans-serif;border:2px solid #ff2d9c;cursor:pointer;background:linear-gradient(180deg,#dc1482,#c40f6c);color:#fff;box-shadow:0 4px 0 #8a0f52}
.spv-b.g{background:#0d0424;border-color:#22e1ff;box-shadow:none;color:#f3eefe}
.spv-b:disabled{opacity:.5;cursor:default}
.spv-wall{list-style:none;margin:16px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:14px}
.spv-wall li{background:#fff8ea;color:#1d1530;padding:7px 7px 9px;border-radius:3px;box-shadow:0 5px 14px #0008;transform:rotate(var(--r))}
.spv-wall img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:#d8402c}
.spv-wall b{display:block;font:italic 900 14px/1.2 Montserrat,sans-serif;margin-top:8px}.spv-wall span{font-size:14px;line-height:1.3;color:#5a4f6e}

.spv-wall .spv-op{display:block;width:100%;min-height:44px;margin:4px 0 -6px;padding:8px 0;border:0;background:none;color:#7a1150;font:14px/1.2 Jost,sans-serif;text-align:left;text-decoration:underline;cursor:pointer}
.spv-q{width:min(430px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;padding:18px;border:2px solid #ff2d9c;border-radius:16px;background:#170838;color:#f3eefe;font:16px/1.4 Jost,system-ui,sans-serif}.spv-q::backdrop{background:#0d0424cc}
.spv-q *{box-sizing:border-box}.spv-q h2{margin:0;font:italic 900 21px/1.15 Montserrat,sans-serif}.spv-q h3{margin:18px 0 6px;font:italic 900 17px/1.2 Montserrat,sans-serif}.spv-q p{margin:0 0 10px}.spv-q .top{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.spv-q label{display:grid;grid-template-columns:26px minmax(0,1fr);gap:10px;align-items:center;min-height:44px;padding:5px 0;cursor:pointer}.spv-q input{width:22px;height:22px;margin:0;accent-color:#ff2d9c}.spv-q .spv-b{width:100%;margin-top:8px}.spv-q :focus-visible{outline:3px solid #ffd23f;outline-offset:3px}
.spv-ru{margin:0;padding:0 0 0 20px;font-size:15px;line-height:1.4}.spv-ru li{margin:0 0 6px}
.spv .spv-st{margin:16px 0 0;font-size:15px}.spv-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}
.spv-lnk{background:none;border:0;padding:10px 0;min-height:44px;color:#22e1ff;text-decoration:underline;font:15px Jost,sans-serif;cursor:pointer}
.spv-d{position:fixed;inset:0;z-index:60;background:#0d0424;color:#f3eefe;font:17px/1.45 Jost,system-ui,sans-serif;display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain;padding-bottom:env(safe-area-inset-bottom,0px)}
.spv-d *{box-sizing:border-box}.spv-d [hidden]{display:none!important}
.spv-top{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px;border-bottom:2px solid #ff2d9c;flex:none}
.spv-top img{width:34px;height:34px}.spv-top h2{margin:0;font:italic 900 18px Montserrat,sans-serif}
.spv-x{margin-left:auto;width:44px;height:44px;border-radius:50%;border:1px solid #3a2470;background:#22104a;color:#fff;font-size:22px;cursor:pointer}
.spv-in{flex:1;display:flex;flex-direction:column;align-items:center;gap:12px;padding:12px 14px 18px;width:100%;max-width:560px;margin:0 auto}
.spv-pic{position:relative;flex:none;width:min(100%,calc((100dvh - var(--b,344px))*.8));min-width:200px;aspect-ratio:4/5;border:5px solid #fff8ea;border-radius:4px;background:#d8402c;overflow:hidden}
.spv-pic canvas,.spv-pic img{display:block;width:100%;height:100%}
.spv-n{position:absolute;inset:0;display:grid;place-items:center;font:italic 900 130px Montserrat,sans-serif;color:#fff;-webkit-text-stroke:14px #0d0424;paint-order:stroke;pointer-events:none}
.spv-fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.spv-fl.on{animation:spvfl .7s ease-out}@keyframes spvfl{from{opacity:.9}to{opacity:0}}
.spv-m{margin:0;text-align:center;font-weight:500;min-height:1.5em;text-wrap:balance}
.spv-ctl{display:flex;justify-content:center;width:100%}
.spv-shut{width:76px;height:76px;border-radius:16px;border:4px solid #fff;cursor:pointer;background:linear-gradient(135deg,#8d8fa6,#f4f5fb 26%,#b7b9c9 46%,#fff 58%,#9a9cb3 80%,#e8e9f2);box-shadow:0 0 0 4px #ff2d9c}
.spv-shut:disabled{opacity:.4;cursor:default}
.spv-tray{display:flex;gap:8px;width:100%;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;padding:3px;flex:none}.spv-tray::-webkit-scrollbar{display:none}
.spv-tray.rm{justify-content:center}
.spv-tray button{flex:none;width:58px;height:58px;padding:0;border-radius:12px;border:2px solid #6a4fb0;background:#22104a;cursor:pointer;overflow:hidden;display:grid;place-items:center}
.spv-tray button canvas{display:block;max-width:100%;max-height:100%}.spv-tray:not(.rm) button{flex:0 0 min(62px,calc((100% - 40px)/5.45))}.spv-tray.rm button{width:64px}.spv-tray.rm button canvas{width:64px;height:58px}
.spv-tray button[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 2px #ff2d9c}
.spv-pic.wear{touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
.spv-sel{position:absolute;border:2px dashed #fff;border-radius:6px;outline:2px dashed #0d0424;outline-offset:-4px;touch-action:none;transform-origin:50% 50%}
.spv-pic .o,.spv-pic .z{position:absolute;margin:-23px 0 0 -23px;width:46px;height:46px;border-radius:50%;border:3px solid #fff;background:#ff2d9c;color:#fff;font:700 24px/1 Jost,sans-serif;padding:0;cursor:pointer;touch-action:none;display:grid;place-items:center}
.spv-pic .o{background:#0d0424}
.spv-pic .z svg{width:24px;height:24px}
.spv-w2{display:flex;gap:10px;width:100%}.spv-w2 .spv-b{flex:1 1 0;padding:10px 12px}
.spv-wait{display:flex;align-items:center;gap:16px;text-align:left}.spv-wait p{margin:0 0 .4em}.spv-wait b{display:block;font:italic 900 19px/1.15 Montserrat,sans-serif;margin:0 0 6px}
.spv-wait.c{flex-direction:column;text-align:center;gap:10px}.spv-wait.c b{font-size:27px}
.spv-hmm{position:relative;flex:none;width:118px;height:112px}.c>.spv-hmm{width:190px;height:180px}
.spv-hmm img{position:absolute;left:0;bottom:0;width:72%;height:auto;transform-origin:45% 95%;animation:spvhmm 6s ease-in-out infinite}
.spv-hmm span{position:absolute;right:0;top:0;width:52%;padding:7% 0;text-align:center;background:#f4e6c8;color:#1b1722;border:3px solid #1b1722;border-radius:5px;font:italic 900 15px/1.1 Montserrat,sans-serif;transform:rotate(4deg);z-index:1}.c>.spv-hmm span{font-size:25px}
.spv-hmm i{position:absolute;right:24%;top:12%;bottom:2%;width:7px;background:#b97a3c;border:2px solid #1b1722;border-radius:3px;transform:rotate(4deg)}
@keyframes spvhmm{0%,30%,100%{transform:none}38%,62%{transform:rotate(-7deg)}70%,92%{transform:rotate(4deg)}}
.spv-form{width:100%;display:grid;gap:12px}
.spv-form select{width:100%;min-height:48px;margin-top:4px;padding:8px 12px;border-radius:12px;border:1px solid #6a4fb0;background:#170838;color:#f3eefe;font:16px Jost,sans-serif}
.spv-form .ck{display:grid;grid-template-columns:28px minmax(0,1fr);gap:10px;align-items:start;font-size:16px;line-height:1.35;cursor:pointer}.spv-form .ck input{width:26px;height:26px;margin:0;accent-color:#ff2d9c}
.spv-form .spv-row{margin:0}.spv-form .spv-b{flex:1 1 auto}
.spv-big{font:italic 900 30px/1.1 Montserrat,sans-serif;margin:0 0 10px;text-align:center}
.spv-d :focus-visible,.spv :focus-visible{outline:3px solid #ffd23f;outline-offset:3px}
.spv-load{margin:auto;text-align:center;max-width:32ch}.spv-load i{display:block;width:86px;height:92px;margin:0 auto 18px;background:center/contain no-repeat;animation:spvwob 1.3s ease-in-out infinite alternate}
@keyframes spvwob{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@media(prefers-reduced-motion:reduce){.spv-load i,.spv-fl.on,.spv-hmm img{animation:none}}`;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; };

  // The gallery rules, as a list.
  const rules = t => { const u = el('ol', 'spv-ru'); t.rules.forEach(x => u.append(el('li', '', x))); return u; };
  // Those this visitor does not want to see. Kept on the phone, never sent anywhere.
  const HID = 'sp-vol-hid', hidden = v => { try { if (v) localStorage.setItem(HID, JSON.stringify(v)); const a = JSON.parse(localStorage.getItem(HID)); return Array.isArray(a) ? a : []; } catch (e) { return v || []; } };
  function sheet(t, title, back) {
    const d = el('dialog', 'spv-q'), top = el('div', 'top'), h = el('h2', '', title), x = btn('spv-x', '×', () => d.close()); h.id = 'spv-qh'; d.setAttribute('aria-labelledby', 'spv-qh'); x.setAttribute('aria-label', t.close); top.append(h, x); d.append(top);
    d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { d.remove(); if (back && back.isConnected) back.focus(); }); document.body.append(d); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); return d;
  }
  // Report or hide somebody on the wall. gone() is called when they should no longer be seen.
  function complain(t, db, x, back, gone) {
    const d = sheet(t, t.vol(x.n), back), form = el('form'), msg = el('p', 'spv-m'), send = btn('spv-b', t.repGo), hush = () => { const a = hidden(); if (!a.includes(x.id)) hidden(a.concat(x.id)); gone(); }; msg.setAttribute('role', 'status'); send.type = 'submit';
    form.append(el('h3', '', t.rep), el('p', '', t.repP)); Object.keys(t.why).forEach(k => { const l = el('label'), i = el('input'); i.type = 'radio'; i.name = 'why'; i.value = k; l.append(i, el('span', '', t.why[k])); form.append(l); }); form.append(send, msg);
    form.addEventListener('submit', async e => {
      e.preventDefault(); const c = form.querySelector('input:checked'); if (!c) { msg.textContent = t.repPick; return; }
      send.disabled = true; msg.textContent = t.sending; try { await db.report(x.id, c.value); } catch (z) { send.disabled = false; msg.textContent = t.repErr; return; }
      hush(); const p = el('p', '', t.repOk), b = btn('spv-b g', t.close, () => d.close()); p.setAttribute('role', 'status'); d.replaceChildren(d.firstChild, p, b); b.focus();
    });
    d.append(form, el('h3', '', t.hide), el('p', 'spv-f', t.hideP), btn('spv-b g', t.hide, () => { hush(); d.close(); }));
  }

  // Tuppen, who never says anything, with a sign.
  function notice(t, base, big) {
    const w = el('div', 'spv-wait' + (big ? ' c' : '')), a = el('div', 'spv-hmm'), im = el('img'), b = el('div'); im.src = base + 'app/img/rooster.png'; im.alt = ''; a.append(el('i'), im, el('span', '', t.hmm)); a.setAttribute('aria-hidden', 'true');
    b.append(el('b', '', t.wait), el('p', '', t.waitP), el('p', 'spv-f', t.waitQ)); w.append(a, b); w.text = b; return w;
  }

  function mount(host, opt) {
    if (!host) return;
    opt = opt || {}; const sv = !!opt.sv, t = T[sv ? 'sv' : 'en'], base = opt.base || '', db = opt.api || api;
    if (!document.getElementById('spv-css')) { const s = el('style'); s.id = 'spv-css'; s.textContent = CSS; document.head.appendChild(s); }
    host.classList.add('spv'); host.textContent = '';
    const st = el('div', 'spv-st'), wall = el('ul', 'spv-wall'), foot = el('div', 'spv-row'), row = el('div', 'spv-row'), go = btn('spv-b', t.go), head = el('div', 'spv-hd'), name = el('div');
    st.setAttribute('aria-live', 'polite'); row.appendChild(go); go.insertAdjacentHTML('afterbegin', CAMB);
    head.innerHTML = CAM; name.append(el('p', opt.kick || 'kick', t.kick), el(opt.h || 'h3', '', t.h)); head.append(name);
    host.append(head, el('p', '', t.p), row, st, wall, foot, Object.assign(el('p', 'spv-f', t.priv), { style: 'margin:14px 0 0' }));
    let last = '', begun = false;
    const card = (src, name, where, alt, i) => { const li = el('li'), im = el('img'); li.style.setProperty('--r', [-1.3, .9, -.5, 1.4][i % 4] + 'deg'); im.alt = alt; im.loading = 'lazy'; im.src = src; li.append(im, el('b', '', name)); if (where) li.append(el('span', '', where)); return li; };
    const staff = () => [['rikko', 'Rikko Smjorden'], ['sinret', 'Sinret Fjorddenson']].map(([f, n], i) => { const li = card(`${base}app/img/${f}.jpg`, n, `${t.staff}, ${t.se}`, n, i + 1); li.dataset.staff = '1'; return li; });
    const again = el('div'), count = () => { const n = hidden().length; again.textContent = ''; if (n) again.append(el('span', 'spv-f', t.hid(n) + ' '), btn('spv-lnk', t.unhide, () => { hidden([]); count(); fill(); })); };
    const law = btn('spv-lnk', t.rulesH, () => sheet(t, t.rulesH, law).append(rules(t)));
    foot.after(again, law);
    async function fill(more) {
      foot.textContent = ''; if (!more) { last = ''; wall.replaceChildren(...staff()); }
      const w = el('p', 'spv-f', t.load); foot.append(w);
      try {
        const a = await db.list(last); foot.textContent = ''; const before = wall.querySelector('[data-staff]');
        const not = hidden(); count();
        a.forEach((x, i) => { const s = pic(x.img); if (!s || not.includes(x.id)) return; const li = card(s, t.vol(x.n), land(x.c, sv), t.alt(x.n, land(x.c, sv)), i), b = btn('spv-op', t.opt, () => complain(t, db, x, b, () => { li.remove(); count(); })); b.setAttribute('aria-label', t.optOf(x.n)); li.append(b); wall.insertBefore(li, before); });
        if (a.length) last = a[a.length - 1].at; else if (!more) foot.append(el('p', 'spv-f', t.none));
        if (a.length >= PAGE) foot.append(btn('spv-b g', t.more, () => fill(true)));
      } catch (e) { foot.textContent = ''; foot.append(el('p', 'spv-f', t.err)); if (more) foot.append(btn('spv-b g', t.again, () => fill(true))); }
    }
    async function mine() {
      st.textContent = ''; if (!db.known()) return;
      try {
        const s = await db.mine(); if (!s) return; const n = s === 'wait' ? notice(t, base) : null; if (n) st.append(n); else { st.textContent = t.hung(await db.number()); st.append(' '); }
        let sure = false; const b = btn('spv-lnk', t.del, async () => {
          if (!sure) { sure = true; b.textContent = t.delSure; return; }
          b.disabled = true; try { await db.remove(); st.textContent = t.gone; fill(); } catch (e) { b.disabled = false; sure = false; b.textContent = t.del; if (!b.nextSibling) b.after(el('span', '', ' ' + t.delErr)); }
        }); (n ? n.text : st).append(b);
      } catch (e) {}
    }
    // Nothing is fetched until somebody has scrolled here.
    // The door (opt.door, the element around the card): folded away until the database has answered once, so that nobody meets a gallery that cannot take pictures.
    // It opens by itself on the first visit after the rules in NOTES.md are in place.
    const door = opt.door, shutDoor = v => { if (!door) return; door.classList.toggle('spv-shutdoor', v); door.inert = v; if (opt.sign) opt.sign.hidden = v; };
    shutDoor(true);
    const begin = async () => { if (begun) return; begun = true; if (door) { try { await db.list(''); } catch (e) { return; } shutDoor(false); } fill(); mine(); };
    if (window.IntersectionObserver) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); begin(); } }, { rootMargin: '120px' }); io.observe(host); } else begin();
    go.addEventListener('click', () => camera({ t, sv, base, db, back: go, sent: () => { begin(); mine(); } }));
    return { open: () => go.click(), refresh: () => { fill(); mine(); } };
  }

  // ---- The portrait department
  function camera(o) {
    if (document.querySelector('.spv-d')) return;
    const { t, sv, base, db } = o, d = el('div', 'spv-d'), top = el('div', 'spv-top'), body = el('div', 'spv-in'), bird = el('img'), h = el('h2', '', t.title); h.id = 'spv-t';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'spv-t'); d.dataset.nosnd = '1'; bird.src = base + 'app/img/rooster.png'; bird.alt = '';
    const x = btn('spv-x', '×', shut); x.setAttribute('aria-label', t.close); top.append(bird, h, x); d.append(top, body); document.body.appendChild(d);
    const medals = v => { try { SPLoyal.hold(v); } catch (e) {} }, hold = document.documentElement.style.overflow; medals(1); document.documentElement.style.overflow = 'hidden'; x.focus();
    const S = { room: '', paper: 0, side: 0, hs: [], props: [], name: t.vol('').trim().toUpperCase() }; let open = true, stream = null, video = null, raf = 0, E = null, art = null, run = 0;
    const src = canvas(W, H), out = canvas(W, H), view = canvas(480, 600);
    function stop() { run++; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(k => k.stop()); stream = null; if (video) { video.srcObject = null; video = null; } }
    function shut() { if (!open) return; open = false; stop(); medals(0); [src, out, view, layer, edge, mSmall, mCut, ...Object.values(shades)].forEach(c => c.getContext('2d').clearRect(0, 0, c.width, c.height)); d.remove(); document.documentElement.style.overflow = hold; removeEventListener('keydown', key, true); document.removeEventListener('visibilitychange', away); o.back.focus(); }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return shut(); } if (e.key !== 'Tab') return;
      const f = [...d.querySelectorAll('button:not(:disabled),select,input,[tabindex="0"]')].filter(n => n.offsetParent !== null || n === document.activeElement), a = f[0], z = f[f.length - 1];
      if (!d.contains(document.activeElement)) { e.preventDefault(); a.focus(); } else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    // The camera is never on when nobody is looking.
    let paused = false; function away() { if (document.hidden && stream) { stop(); paused = true; } else if (!document.hidden && paused && open) { paused = false; live(); } }
    addEventListener('keydown', key, true); document.addEventListener('visibilitychange', away);

    const picker = again => { const i = el('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('capture', 'user'); i.hidden = true; const b = btn('spv-b' + (again ? ' g' : ''), t.file, () => i.click()); i.addEventListener('change', () => { if (i.files[0]) fromFile(i.files[0]); }); const s = el('span'); s.append(b, i); return s; };
    function note(text, ...more) { body.replaceChildren(); const w = el('div', 'spv-load'); w.append(el('p', '', text), ...more); body.append(w); return w; }
    function waiting(a, b) { const w = note(a); if (b) w.append(el('p', 'spv-f', b)); const i = el('i'); i.style.backgroundImage = `url("${new URL(base + 'media/foil-box.webp' + V, document.baseURI).href}")`; w.prepend(i); w.setAttribute('role', 'status'); }

    async function start() {
      waiting(t.prep, t.prepS);
      // The camera is asked for at once, while the press of the button still counts.
      const cam = ask(); cam.catch(() => {});
      db.number().then(n => { S.name = t.vol(n).toUpperCase(); }, () => {});
      try { [E, art] = await Promise.all([eyes(base), getArt(base)]); } catch (e) { cam.then(s => s.getTracks().forEach(k => k.stop()), () => {}); if (open) note(t.loadErr, btn('spv-b', t.again, start)); return; }
      try { const s = await cam; if (!open) return s.getTracks().forEach(k => k.stop()); live(s); } catch (e) { if (open) refused(); }
    }
    function refused(why) { stop(); const r = el('div', 'spv-row'); r.style.justifyContent = 'center'; r.append(picker(), btn('spv-b g', t.again, () => live())); note(why || t.noCam, r); }
    const ask = () => navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } } }) : Promise.reject(new Error('none'));

    // Fill the 4:5 frame from the middle of whatever comes in. The camera is mirrored, as people expect.
    function grab(from, fw, fh, mirror) { const g = src.getContext('2d', { willReadFrequently: true }), k = Math.max(W / fw, H / fh), w = fw * k, hh = fh * k; g.save(); if (mirror) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(from, (W - w) / 2, (H - hh) / 2, w, hh); g.restore(); }

    async function live(given) {
      stop(); const me = run;
      if (!given) { waiting(t.wake); try { given = await ask(); } catch (e) { if (open && me === run) refused(); return; } if (!open || me !== run) return given.getTracks().forEach(k => k.stop()); }
      stream = given; const v = video = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.srcObject = stream;
      stream.getVideoTracks()[0].addEventListener('ended', () => { if (open && me === run) refused(); });
      try { await v.play(); } catch (e) { if (open && me === run) refused(); return; }
      if (!open || me !== run) return;
      const frame = el('div', 'spv-pic'), msg = el('p', 'spv-m', t.find), num = el('div', 'spv-n'), ctl = el('div', 'spv-ctl'), shot = btn('spv-shut', null, count);
      num.hidden = true; num.setAttribute('aria-live', 'assertive'); msg.setAttribute('aria-live', 'polite'); view.setAttribute('role', 'img'); view.setAttribute('aria-label', t.done);
      shot.setAttribute('aria-label', t.snap); shot.disabled = true;
      frame.append(view, num); ctl.append(shot); body.replaceChildren(frame, msg, backs(), ctl);
      let seen = [], lost = 0, counting = false, sticky = 0; const say = s => { if (msg.textContent !== s) msg.textContent = s; };
      const tick = () => {
        if (me !== run) return; raf = requestAnimationFrame(tick);
        if (v.readyState < 2 || !v.videoWidth) return;
        grab(v, v.videoWidth, v.videoHeight, true);
        let now; try { now = heads(E, src, .5); } catch (e) { return; }
        // A little steadier than the eyes themselves, so that the box does not tremble.
        if (now.length) { now.forEach(n => { const p = seen.find(q => Math.hypot(q.x - n.x, q.y - n.y) < n.w * .6); if (p) { const f = .55; ['x', 'y', 'w', 'roll', 'low'].forEach(k => { n[k] = p[k] + (n[k] - p[k]) * f; }); } }); seen = now; lost = 0; } else if (++lost > 5) seen = [];
        if (seen.length) person(E, src, seen);
        compose(view, seen, S, art);
        const close = seen.some(q => q.w > W * .40); shot.disabled = counting || !seen.length;
        if (!counting && Date.now() > sticky) say(!seen.length ? t.find : close ? t.near : seen.length > 1 ? t.many(seen.length) : t.ok);
      };
      tick();
      function count() {
        if (counting || !seen.length) return; counting = true; shot.disabled = true; let n = 3; num.hidden = false;
        const step = () => {
          if (me !== run) return;
          if (n) { num.textContent = n--; snd('tap'); return setTimeout(step, 800); }
          num.hidden = true; counting = false;
          if (v.readyState >= 2 && v.videoWidth) grab(v, v.videoWidth, v.videoHeight, true);
          const bad = shoot(); if (bad) { snd('err'); sticky = Date.now() + 4500; say(bad); } else { stop(); snd('pop'); dress(false, true); }
        }; step();
      }
    }
    // The backgrounds, to choose from. The paper has four colours: press it again for the next one.
    function backs(then) {
      const row = el('div', 'spv-tray rm'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', t.rooms);
      const small = (c, st) => { const x = c.getContext('2d'); x.drawImage(room(st, art), 0, 60, W, W * 58 / 64, 0, 0, 128, 116); };
      ['', ...art.wear.ROOMS.map(r => r[0])].forEach(id => {
        const c = canvas(128, 116), b = btn('', null, () => { if (!id && !S.room) S.paper = (S.paper + 1) % PAPERS.length; S.room = id; if (!id) small(c, S); row.querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', String(z === b))); snd('tap'); if (then) then(); });
        small(c, { room: id, paper: S.paper }); b.append(c); b.setAttribute('aria-label', t.room[id || 'paper']); b.setAttribute('aria-pressed', String(S.room === id)); row.append(b);
      }); return row;
    }
    // The wardrobe, after the picture is taken. The cut-out person is still here, so the room can be changed, and the props lie on top until the picture is finished.
    function dress(file, flash) {
      const frame = el('div', 'spv-pic wear'), msg = el('p', 'spv-m', t.wear), tray = el('div', 'spv-tray'), pick = el('div', 'spv-sel'), off = btn('o', '×', () => drop()), big = btn('z'), show = canvas(W, H), under = canvas(W, H), row = el('div', 'spv-w2');
      frame.style.setProperty('--b', '392px'); msg.setAttribute('aria-live', 'polite'); show.setAttribute('role', 'img'); show.setAttribute('aria-label', t.done); tray.setAttribute('role', 'group'); tray.setAttribute('aria-label', t.props);
      off.setAttribute('aria-label', t.off); big.setAttribute('aria-label', t.size); big.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M12 5h7v7M12 19H5v-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; pick.tabIndex = 0; pick.setAttribute('role', 'group'); pick.hidden = off.hidden = big.hidden = true;
      frame.append(show, pick, off, big); if (flash && !calm()) { const f = el('div', 'spv-fl on'); frame.append(f); }
      let cur = null, due = 0; const tall = p => p.w * p.pic.height / p.pic.width;
      const base2 = () => { compose(under, S.hs, S, art); draw(); };
      function draw() { if (due) return; due = requestAnimationFrame(() => { due = 0; if (!open) return; const x = show.getContext('2d'); x.drawImage(under, 0, 0); if (S.props.length) onTop(x, S, S.props); mark(); }); }
      function mark() { pick.hidden = off.hidden = big.hidden = !cur; if (!cur) return; const s = pick.style, h = tall(cur); s.width = cur.w / W * 100 + '%'; s.height = h / H * 100 + '%'; s.left = (cur.x - cur.w / 2) / W * 100 + '%'; s.top = (cur.y - h / 2) / H * 100 + '%'; s.transform = `rotate(${cur.turn}rad)`; pick.setAttribute('aria-label', t.prop[cur.id]);
        // The two buttons sit on the corners, but never outside the picture, however large the thing is.
        const c = Math.cos(cur.turn), n = Math.sin(cur.turn), a = Math.max(cur.w / 2, 40), b = Math.max(h / 2, 40), e0 = 27 * W / (show.clientWidth || W); [[off, -1], [big, 1]].forEach(([e, k]) => { e.style.left = clamp(cur.x + k * (a * c - b * n), e0, W - e0) / W * 100 + '%'; e.style.top = clamp(cur.y + k * (a * n + b * c), e0, H - e0) / H * 100 + '%'; }); }
      function drop() { if (!cur) return; S.props.splice(S.props.indexOf(cur), 1); cur = null; snd('tap'); msg.textContent = t.wear; draw(); }
      const keep = p => { const m = Math.max(p.w, tall(p)); if (m > 1500) p.w *= 1500 / m; if (m < 70) p.w *= 70 / m; p.x = clamp(p.x, 10, W - 10); p.y = clamp(p.y, 10, H - 10); };
      // Where a prop lands: on the box, or beside it. With more heads than one, the next head gets the next one.
      async function add(p) {
        if (S.props.length >= MANY) { msg.textContent = t.full; snd('err'); return; }
        const c = await thing(p, sv, art); if (!open) return;
        const all = S.hs.filter(h => !h.extra), n = S.props.filter(q => q.id === p.id).length, h = all[n % all.length] || S.hs[0], fh = front(h), w = clamp(h.w * p.size * (p.at === 'top' || p.at === 'face' ? .84 : 1), 100, 620), u = -Math.sin(h.roll), v = Math.cos(h.roll), q = { id: p.id, pic: c, w, turn: p.turn || 0 }, ph = w * c.height / c.width, n0 = h.w * (h.low + UNDER);
        const up = k => { q.x = h.x + u * (n0 - k); q.y = h.y + v * (n0 - k); q.turn += h.roll; }, low = h.y + n0;
        if (p.at === 'top') up(fh + ph * .36); else if (p.at === 'face') up(p.id === 'beak' ? fh * .36 : fh * .62); else { q.x = p.at === 'left' ? h.x - h.w * 1.3 : p.at === 'right' ? h.x + h.w * 1.3 : h.x; q.y = p.at === 'low' ? low + h.w * .95 : low + h.w * .5; q.x = clamp(q.x, w * .4, W - w * .4); }
        if (n >= all.length) { q.x += 40; q.y += 40; }
        if (p.at === 'low') q.y = Math.min(q.y, H - ph * .5 - 30); const tp = ph * .45; q.y = clamp(q.y, Math.min(tp, H / 2), H - 40); keep(q); S.props.push(q); cur = q; snd('pop'); msg.textContent = t.wear; draw();
      }
      art.wear.PROPS.forEach(p => { const b = btn('', null, () => add(p)); b.setAttribute('aria-label', t.prop[p.id]); b.title = t.prop[p.id]; tray.append(b); thing(p, sv, art).then(c => { const k = Math.min(100 / c.width, 100 / c.height), m = canvas(c.width * k, c.height * k), x = m.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, m.width, m.height); m.style.width = m.width / 2 + 'px'; b.append(m); }, () => b.remove()); });
      // One finger moves, the corner sizes and turns, two fingers do both.
      const at = e => { const r = show.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }, held = new Map(); let way = '', from = null;
      const hit = q => { for (let i = S.props.length - 1; i >= 0; i--) { const p = S.props[i], dx = q.x - p.x, dy = q.y - p.y, c = Math.cos(-p.turn), s = Math.sin(-p.turn); if (Math.abs(dx * c - dy * s) < Math.max(p.w / 2, 44) && Math.abs(dx * s + dy * c) < Math.max(tall(p) / 2, 44)) return p; } return null; };
      const two = () => { const [a, b] = [...held.values()]; return { d: Math.hypot(b.x - a.x, b.y - a.y), a: Math.atan2(b.y - a.y, b.x - a.x), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
      const grip = () => { from = { x: cur.x, y: cur.y, w: cur.w, turn: cur.turn, two: held.size > 1 ? two() : null, one: [...held.values()][0] }; };
      frame.addEventListener('pointerdown', e => {
        if (e.target === off || held.size > 1) return; const q = at(e);
        if (big.contains(e.target)) way = 'size'; else if (held.size && cur) way = 'both'; else { const p = hit(q); way = p ? 'move' : ''; if (p !== cur) { cur = p; if (p) { S.props.splice(S.props.indexOf(p), 1); S.props.push(p); } draw(); } if (!p) return; }
        held.set(e.pointerId, q); try { frame.setPointerCapture(e.pointerId); } catch (x) {} if (cur) grip(); if (way !== 'size') pick.focus({ preventScroll: true }); e.preventDefault();
      });
      frame.addEventListener('pointermove', e => {
        if (!held.has(e.pointerId) || !cur) return; const q = at(e); held.set(e.pointerId, q);
        if (way === 'size') { const a = from.one, d0 = Math.hypot(a.x - from.x, a.y - from.y), d = Math.hypot(q.x - from.x, q.y - from.y); cur.w = from.w * d / Math.max(20, d0); cur.turn = from.turn + Math.atan2(q.y - from.y, q.x - from.x) - Math.atan2(a.y - from.y, a.x - from.x); }
        else if (held.size > 1 && from.two) { const n = two(), o2 = from.two; cur.w = from.w * n.d / Math.max(20, o2.d); cur.turn = from.turn + n.a - o2.a; cur.x = from.x + n.x - o2.x; cur.y = from.y + n.y - o2.y; }
        else { cur.x = from.x + q.x - from.one.x; cur.y = from.y + q.y - from.one.y; }
        keep(cur); draw();
      });
      const let_ = e => { if (!held.delete(e.pointerId)) return; if (held.size && cur) { way = 'move'; grip(); } }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => frame.addEventListener(n, let_));
      pick.addEventListener('keydown', e => { if (!cur) return; const k = { ArrowLeft: ['x', -12], ArrowRight: ['x', 12], ArrowUp: ['y', -12], ArrowDown: ['y', 12] }[e.key]; if (k) cur[k[0]] += k[1]; else if (e.key === '+' || e.key === '=') cur.w *= 1.08; else if (e.key === '-') cur.w /= 1.08; else if (e.key === ',') cur.turn -= .09; else if (e.key === '.') cur.turn += .09; else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); drop(); return; } else return; e.preventDefault(); keep(cur); draw(); });
      row.append(btn('spv-b g', t.redo, () => { S.props = []; if (file) refused(t.find); else live(); }), btn('spv-b', t.next, () => { cancelAnimationFrame(due); compose(out, S.hs, S, art, S.props); snd('stamp'); result(file); }));
      base2(); body.replaceChildren(frame, msg, backs(base2), tray, row); d.scrollTop = 0;
    }
    // One still picture out of src. Gives back what went wrong, or nothing when it is finished in out.
    function shoot() {
      try {
        let hs = heads(E, src, .35); if (!hs.some(q => q.s >= .5)) return t.noHead;
        S.side = Math.random() < .5 ? 0 : 1; hs = safe(E, src, hs); if (!hs) return t.leak;
        S.hs = hs; S.props = []; compose(out, hs, S, art); return '';
      } catch (e) { return t.noHead; } finally { src.getContext('2d').clearRect(0, 0, W, H); }
    }
    async function fromFile(f) {
      waiting(t.wake); const u = URL.createObjectURL(f);
      try { const i = await load(u); if (!open) return; grab(i, i.naturalWidth, i.naturalHeight, false); const bad = shoot(); if (bad) { snd('err'); return refused(bad); } snd('pop'); dress(true, true); } catch (e) { if (open) refused(t.noHead); } finally { URL.revokeObjectURL(u); }
    }
    function result(file) {
      const frame = el('div', 'spv-pic'), im = el('img'), form = el('div', 'spv-form'), msg = el('p', 'spv-m');
      im.alt = t.done; im.src = out.toDataURL('image/jpeg', .9); frame.append(im); msg.setAttribute('aria-live', 'polite');
      const lab = el('label', '', t.country), sel = el('select'); sel.id = 'spv-c'; sel.append(new Option(t.noSay, '')); LANDS.map(c => [land(c, sv), c]).sort((a, b) => a[0].localeCompare(b[0], sv ? 'sv' : 'en')).forEach(([n, c]) => sel.append(new Option(n, c))); lab.append(sel);
      const ck = el('label', 'ck'), box = el('input'); box.type = 'checkbox'; box.id = 'spv-ok'; ck.append(box, el('span', '', t.yes));
      const ck2 = el('label', 'ck'), box2 = el('input'), law = el('details'), sum = el('summary', 'spv-lnk', t.read); box2.type = 'checkbox'; box2.id = 'spv-ru'; ck2.append(box2, el('span', '', t.agree)); law.append(sum, rules(t));
      const send = btn('spv-b', t.send, async () => {
        const miss = [box, box2].find(b => !b.checked); if (miss) { msg.textContent = t.tick; miss.focus(); return; }
        send.disabled = again.disabled = true; msg.textContent = t.sending;
        const c = canvas(UP, UP * H / W), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(out, 0, 0, c.width, c.height);
        try { let q = .8, s; do { s = c.toDataURL('image/jpeg', q).split(',')[1]; q -= .12; } while (s.length > 170000 && q > .3); await db.send(s, sel.value); } catch (e) { send.disabled = again.disabled = false; msg.textContent = t.sendErr; return; }
        snd('stamp'); if (o.sent) o.sent(); if (!open) return;
        const w = notice(t, base, true); w.setAttribute('role', 'status'); w.style.margin = 'auto'; w.append(btn('spv-b', t.back, shut)); body.replaceChildren(w); d.scrollTop = 0;
      });
      const again = btn('spv-b g', t.change, () => dress(file));
      const save = btn('spv-b g', t.save, () => out.toBlob(async b => {
        const f = new File([b], 'volunteer.jpg', { type: 'image/jpeg' });
        try { if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
        const a = el('a'); a.href = URL.createObjectURL(b); a.download = 'volunteer.jpg'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); msg.textContent = matchMedia('(pointer: coarse)').matches ? t.saved : '';
      }, 'image/jpeg', .92));
      const r = el('div', 'spv-row'); r.append(send, again, save); form.append(lab, ck, ck2, law, r); frame.style.setProperty('--b', '270px'); body.replaceChildren(frame, el('p', 'spv-big', t.done), form, msg); d.scrollTop = 0;
    }
    start();
  }

  window.SPVolunteers = { mount, api, pic, land, _lands: LANDS, _core: { eyes, getArt, heads, person, compose, facesLeft, safe, canvas, layer, W, H } };
})();
