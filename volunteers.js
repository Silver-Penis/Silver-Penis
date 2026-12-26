/* Tuppens Volunteers. A selfie with a foil box over the head, and the gallery where the pictures hang.
   Everything that recognises anything happens on the visitor's own phone (the vision/ folder: MediaPipe, Apache 2.0, fetched only when the camera is opened).
   What leaves the phone, and only when "Hand it in" is pressed: the finished picture, and a country if one was chosen.

   How a face is kept out of the picture. Each of these is enough on its own:
   1. The box is drawn into the picture. There is no picture without it underneath.
   2. The head is never drawn at all: its place is left empty, dot by dot, before the box goes on (person).
   3. The room is replaced by a painted one (paper, or the rooms in media/dress.mjs), and only what hangs together with a body under a found head comes along (bodies). Somebody who is half in the picture, or stands with their side to the camera, is cut away.
   4. No head found means no picture. What is left is searched again, in close-up and mirrored at the edges too. A face that turns up gets a box of its own, and if that does not help the picture is thrown away (safe).
   5. Nothing is shown to others until somebody in the band has looked at it (desk.html).

   Nobody hands anything in without ticking the gallery rules (rules). Everybody can report a picture or a volunteer, which shows up at the desk, and hide a volunteer on their own phone ('sp-vol-hid').

   The props are drawn on top of the finished picture, box and all. They can hide more, never less.

   SPVolunteers.mount(el, {sv, base, api, door, sign})   the card with the button and the gallery. base is the way to the top folder ('' or '../'). door and sign: see the door below
   SPVolunteers.api                          the database: send, mine, remove, list, report, and for the desk: waiting, hang, bin, reports, settle, isDesk
   The database rules are in NOTES.md. */
(function () {
  // W by H is the picture in its own measure. It is worked on in two sizes: LIVE for what moves on the screen, FINE (1080 by 1350 dots) for the picture that is kept.
  const W = 720, H = 900, LIVE = 2 / 3, FINE = 1.5, MW = 256, MH = 320, UP = 480, PAGE = 12, V = '?v=2', MANY = 8;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const snd = (n, x) => { try { window.SPSound && SPSound.play(n, x); } catch (e) {} };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = () => matchMedia('(pointer: coarse)').matches;

  const T = {
    en: {
      kick: 'The gallery', h: 'Tuppens Volunteers', p: 'Have your picture taken for the Institute. You will be given a foil box. Nobody will know that it was you, and you will look better.',
      go: 'Get your box', priv: 'Your face never leaves your phone. The box goes on before the picture is taken, and the room behind you is removed. Clothes and tattoos still show.',
      load: 'The gallery is being hung.', err: 'The gallery could not be reached. The pictures are still on the wall, somewhere.', more: 'More volunteers', none: 'The wall is empty. Somebody has to be first.',
      staff: 'Staff', se: 'Sweden', vol: n => `Volunteer ${n}`, alt: (n, c) => `Volunteer ${n}${c ? ', ' + c : ''}, with a foil box on the head`,
      wait: 'Waiting for approval', waitP: 'Tuppen is looking at your picture. First with one eye, then with the other. It goes on the wall once it is approved.', waitQ: 'He has turned down a sunset.', hmm: 'Hmm.', nope: 'No.', hung: n => `Your picture is on the wall. You are Volunteer ${n}.`, del: 'Take my picture away', delSure: 'Take it away for good?', gone: 'Your picture is gone. The nail is still there.', delErr: 'That did not work. Your picture is still there. Try again in a moment.',
      title: 'Portrait department', close: 'Close', prep: 'The Institute is unfolding the foil.', prepS: 'The first time takes a little longer.', noGl: 'This browser cannot fold foil. Another one on the same phone or computer might.', loadErr: 'The foil did not arrive. Check the connection and try again.', again: 'Try again',
      noCam: 'The camera did not answer. This browser may not allow it.', camNo: 'The camera is switched off for this page. Allow it in the settings of your browser or phone, and knock again.', camNone: 'No camera was found. The Institute has looked everywhere.', camBusy: 'Another app is holding the camera. Close it, and knock again.', file: 'Take the picture with the phone instead', fileD: 'Choose a picture instead', knock: 'Knock again', wake: 'One moment.', pc: n => `${n} percent unfolded.`, flip: 'Turn the camera round',
      find: 'Show the Institute your head.', near: 'A little further back, please.', ok: 'Good. Hold still, or do not.', many: n => `${n} heads. ${n} boxes. This is a good day.`,
      rooms: 'Background', room: { paper: 'Paper', sunset: 'Sunset', stage: 'The stage', bottom: 'The bottom of the sea' }, props: 'Props', prop: { comb: 'Comb', beak: 'Beak', shades: 'Sunglasses', cap: 'Shower cap', guitar: 'Guitar', keys: 'Keys', sax: 'Saxophone', mic: 'Microphone', fika: 'Coffee and a bun', duck: 'Duck', piano: 'Falling piano', badge: 'Badge', sign: 'Sign', tuppen: 'Another Tuppen' }, wear: 'Take what you need. Drag to move it, pull the corner to size and turn it.', full: 'That is enough things. Put one back first.', off: 'Put it back', size: 'Size and turn', next: 'It is finished', change: 'Change it', snap: 'Take the picture', noHead: 'No head was found, so no picture was taken. Face the camera and try again.', leak: 'The box did not fit properly, so the picture was thrown away. Try again, a little closer to the light.',
      done: 'This is a head.', country: 'Country', noSay: 'I would rather not say', yes: 'Everyone in the picture is 18 or over and is happy for it to be shown on the band\'s website and in the app.', wallH: 'Hang it in the gallery?', wallP: 'Tuppen looks at every picture first. There is no name on it, only your volunteer number.', send: 'Hand it in', redo: 'Take another', save: 'Save it', share: 'Show somebody', both: 'Save or share', shareT: n => `I am ${n} at the State Institute for Head Boxes. Every head fits. Get your box:`, sending: 'It is on its way.', sendErr: 'It did not arrive. Your picture is still here, so try again in a moment.', tick: 'Please tick both boxes first. The small ones.',
      saved: 'Saved. It is with your other pictures, looking different.', back: 'Back to the gallery', you: 'you', mineW: 'Waiting for approval',
      rulesH: 'The gallery rules', agree: 'I have read the gallery rules and I will follow them.', read: 'Read the rules', rules: ['Only people who are 18 or over and have said yes.', 'Nothing naked, sexual, hateful, violent or cruel, and nobody is made fun of. The box is for everyone.', 'No names, addresses, phone numbers or advertising.', 'Somebody in the band looks at every picture before it is hung. What breaks the rules is not hung, or is taken down.', 'You can take your own picture down whenever you like, and report or hide the others.'],
      opt: 'Report or hide', optOf: n => `Report or hide Volunteer ${n}`, hide: 'Hide this volunteer', hideP: 'You will not see them again on this phone. They are not told.', rep: 'Report', repP: 'What is wrong?', why: { rule: 'The picture breaks the gallery rules', no: 'Somebody in it has not said yes', young: 'Somebody in it may be under 18', person: 'This volunteer keeps misbehaving' },
      repGo: 'Send the report', repPick: 'Choose what is wrong first.', repOk: 'Thank you. The band will look at it. You will not see this volunteer again.', repErr: 'The report did not arrive. Try again in a moment.', hid: n => n === 1 ? 'You have hidden one volunteer.' : `You have hidden ${n} volunteers.`, unhide: 'Show them again'
    },
    sv: {
      kick: 'Galleriet', h: 'Tuppens volontärer', p: 'Låt Institutet ta din bild. Du får en folielåda. Ingen får veta att det var du, och du blir snyggare.',
      go: 'Hämta din låda', priv: 'Ditt ansikte lämnar aldrig mobilen. Lådan sätts på innan bilden tas, och rummet bakom dig tas bort. Kläder och tatueringar syns fortfarande.',
      load: 'Galleriet hängs just nu.', err: 'Det gick inte att nå galleriet. Bilderna hänger kvar, någonstans.', more: 'Fler volontärer', none: 'Väggen är tom. Någon måste vara först.',
      staff: 'Personal', se: 'Sverige', vol: n => `Volontär ${n}`, alt: (n, c) => `Volontär ${n}${c ? ', ' + c : ''}, med en folielåda på huvudet`,
      wait: 'Väntar på godkännande', waitP: 'Tuppen tittar på din bild. Först med ena ögat, sedan med det andra. Den hängs upp när den är godkänd.', waitQ: 'Han har underkänt en solnedgång.', hmm: 'Hmm.', nope: 'Nej.', hung: n => `Din bild hänger på väggen. Du är Volontär ${n}.`, del: 'Ta bort min bild', delSure: 'Ta bort den för gott?', gone: 'Din bild är borta. Spiken sitter kvar.', delErr: 'Det gick inte. Din bild är kvar. Försök igen om en stund.',
      title: 'Porträttavdelningen', close: 'Stäng', prep: 'Institutet vecklar ut folien.', prepS: 'Första gången tar det lite längre tid.', noGl: 'Den här webbläsaren kan inte vika folie. En annan på samma mobil eller dator kanske kan.', loadErr: 'Folien kom inte fram. Kontrollera uppkopplingen och försök igen.', again: 'Försök igen',
      noCam: 'Kameran svarade inte. Webbläsaren kanske inte tillåter den.', camNo: 'Kameran är avstängd för den här sidan. Tillåt den i inställningarna för webbläsaren eller mobilen och knacka på igen.', camNone: 'Ingen kamera hittades. Institutet har letat överallt.', camBusy: 'En annan app håller i kameran. Stäng den och knacka på igen.', file: 'Ta bilden med mobilen i stället', fileD: 'Välj en bild i stället', knock: 'Knacka på igen', wake: 'Ett ögonblick.', pc: n => `${n} procent utvecklad.`, flip: 'Vänd kameran',
      find: 'Visa Institutet ditt huvud.', near: 'Lite längre bak, tack.', ok: 'Bra. Stå still, eller låt bli.', many: n => `${n} huvuden. ${n} lådor. Det är en bra dag.`,
      rooms: 'Bakgrund', room: { paper: 'Papper', sunset: 'Solnedgång', stage: 'Scenen', bottom: 'Havets botten' }, props: 'Rekvisita', prop: { comb: 'Kam', beak: 'Näbb', shades: 'Solglasögon', cap: 'Duschmössa', guitar: 'Gitarr', keys: 'Klaviatur', sax: 'Saxofon', mic: 'Mikrofon', fika: 'Kaffe och bulle', duck: 'Anka', piano: 'Fallande flygel', badge: 'Märke', sign: 'Skylt', tuppen: 'En Tuppen till' }, wear: 'Ta det du behöver. Dra för att flytta, dra i hörnet för storlek och lutning.', full: 'Det räcker med saker. Lägg tillbaka en först.', off: 'Lägg tillbaka', size: 'Storlek och lutning', next: 'Den är färdig', change: 'Ändra den', snap: 'Ta bilden', noHead: 'Inget huvud hittades, så ingen bild togs. Titta mot kameran och försök igen.', leak: 'Lådan satt inte som den skulle, så bilden slängdes. Försök igen, lite närmare ljuset.',
      done: 'Detta är ett huvud.', country: 'Land', noSay: 'Det vill jag inte säga', yes: 'Alla på bilden har fyllt 18 år och vill gärna att den visas på bandets webbplats och i appen.', wallH: 'Ska den hänga i galleriet?', wallP: 'Tuppen tittar på varje bild först. Det står inget namn på den, bara ditt volontärnummer.', send: 'Lämna in den', redo: 'Ta en ny', save: 'Spara den', share: 'Visa någon', both: 'Spara eller dela', shareT: n => `Jag är ${n} på Statens Huvudlådeinstitut. Alla huvuden passar. Hämta din låda:`, sending: 'Den är på väg.', sendErr: 'Den kom inte fram. Bilden är kvar här, så försök igen om en stund.', tick: 'Kryssa i båda rutorna först. De små.',
      saved: 'Sparad. Den ligger bland dina andra bilder och ser annorlunda ut.', back: 'Tillbaka till galleriet', you: 'du', mineW: 'Väntar på godkännande',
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
      own: async () => { const a = await SPScores.signIn(); return read(await good(await ask(`/${NEW}/${a.uid}`))); },                     // the picture that is waiting, for the one who took it
      list: (after, n) => list(WALL, after, 'DESCENDING', n || PAGE),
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
  // The large files (10 MB) come once and are then kept on the phone ('sp-foil'), so the second time is quick and works without the internet.
  async function bring(url, size, type, tell) {
    let c = null; try { c = await caches.open('sp-foil'); const h = await c.match(url); if (h) { const b = await h.blob(); if (b.size > 1000) { tell(size); return b; } } } catch (e) {}
    const r = await fetch(url); if (!r.ok) throw new Error('lost ' + r.status);
    let b; if (r.body && r.body.getReader) { const q = r.body.getReader(), parts = []; for (;;) { const { done, value } = await q.read(); if (done) break; parts.push(value); tell(value.length); } b = new Blob(parts, { type }); } else { b = await r.blob(); tell(size); }
    try { if (c) { await Promise.all((await c.keys()).filter(k => k.url.split('?')[0] === url.split('?')[0]).map(k => c.delete(k))); await c.put(url, new Response(b, { headers: { 'Content-Type': type } })); } } catch (e) {}      // no room on the phone: next time it comes again
    return b;
  }
  const FILES = { 'vision_wasm_internal.wasm': [9574032, 'application/wasm'], 'face.tflite': [229578, 'application/octet-stream'], 'person.tflite': [249046, 'application/octet-stream'] };
  let eyesP = null, told = 0, listen = null;
  function eyes(base, tell) {
    listen = tell || null; if (eyesP) return eyesP;
    const at = new URL(base + 'vision/', document.baseURI).href, all = Object.values(FILES).reduce((a, f) => a + f[0], 0); told = 0;
    eyesP = (async () => {
      const add = n => { told += n; if (listen) listen(Math.min(99, Math.round(100 * told / all))); };
      const [m, wasm, f, p] = await Promise.all([import(at + 'vision.mjs' + V), ...Object.entries(FILES).map(([n, [size, type]]) => bring(at + n + V, size, type, add))]);
      const bin = URL.createObjectURL(wasm), fs = { wasmLoaderPath: at + 'vision_wasm_internal.js' + V, wasmBinaryPath: bin }, buf = async b => new Uint8Array(await b.arrayBuffer());
      try {
        // A canvas of our own each: left to themselves they guess from the browser's name what it can do, and guess wrong now and then.
        const board = () => canvas(1, 1), face = await m.FaceDetector.createFromOptions(fs, { canvas: board(), baseOptions: { modelAssetBuffer: await buf(f), delegate: 'CPU' }, runningMode: 'IMAGE', minDetectionConfidence: .35 });
        const body = await m.ImageSegmenter.createFromOptions(fs, { canvas: board(), baseOptions: { modelAssetBuffer: await buf(p), delegate: 'CPU' }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false });
        return { face, body };
      } finally { URL.revokeObjectURL(bin); }
    })();
    eyesP.catch(() => { eyesP = null; });
    return eyesP;
  }
  // Heads in a canvas that shows the whole picture, or w by h of it: the middle of the face, its width, how much it leans, and low: how far below the middle nothing of the head is left, counted in faces.
  const LOW = .64;   // the chin is at .5
  function heads(E, c, least, cw = W, ch = H) {
    const kx = cw / c.width, ky = ch / c.height;
    return E.face.detect(c).detections.filter(d => d.categories[0].score >= least).map(d => {
      const b = d.boundingBox, k = d.keypoints, w = Math.max(b.width * kx, b.height * ky), X = (b.originX + b.width / 2) * kx, Y = (b.originY + b.height / 2) * ky, h = { x: X, y: Y, w, roll: 0, low: LOW, s: d.categories[0].score };
      if (k.length < 6) return h;
      const lean = Math.atan2((k[1].y - k[0].y) * ch, (k[1].x - k[0].x) * cw); if (Math.abs(lean) < 1.2) h.roll = clamp(lean, -.75, .75);
      // seen along the head itself: how far down the mouth is (an open one pushes the chin down), and where the ears are (a turned head has its back to one side)
      const u = Math.cos(h.roll), v = Math.sin(h.roll), on = (q, a, z) => ((q.x * cw - X) * a + (q.y * ch - Y) * z) / w;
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
  function paper(x, i) {
    const [bg, sun, ray, floor] = PAPERS[i], R = W * .47, cx = W / 2, cy = H * .42;
    x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = floor; x.fillRect(0, H * .80, W, H * .2);
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); x.fillStyle = sun; x.fillRect(0, 0, W, H); x.fillStyle = ray;
    for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R + 4, a, a + Math.PI / 18); x.fill(); }
    x.restore();
  }
  // The background: one of the papers, or a painted room. Painted once in each size, kept, and copied after that. Of the large ones only the latest is kept.
  const rooms = {}; let fine = null;
  function room(st, art, q) {
    const own = st.room && art.wear, id = own ? st.room : 'paper' + st.paper, big = q > 1; if (big ? fine && fine.id === id : rooms[id]) return big ? fine.c : rooms[id];
    const c = canvas(W * q, H * q), x = c.getContext('2d'); x.scale(q, q);
    if (own) art.wear.ROOMS.find(r => r[0] === st.room)[1](x, W, H, art); else paper(x, st.paper);
    for (let k = 0; k < 5200; k++) { x.fillStyle = k % 2 ? 'rgba(255,255,255,.05)' : 'rgba(40,20,20,.05)'; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 9, 1.4); }
    if (big) fine = { id, c }; else rooms[id] = c; return c;
  }
  // A prop as a picture with a white scissor edge, like the person. E is the edge.
  const things = {}, EDGE = 12;
  async function thing(p, sv, art, q) {
    const id = p.id + (sv ? 's' : 'e') + q; if (things[id]) return things[id];
    const a = canvas((p.w + EDGE * 2) * q, (p.h + EDGE * 2) * q), x = a.getContext('2d'); x.scale(q, q); x.translate(EDGE, EDGE);
    if (p.svg) x.drawImage(await load('data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${p.w * q}" height="${p.h * q}" viewBox="0 0 ${p.w} ${p.h}">${p.svg}</svg>`)), 0, 0, p.w, p.h);
    if (p.ink) { try { await Promise.all([document.fonts.load('italic 900 40px Montserrat'), document.fonts.load('700 40px Jost')]); } catch (e) {} p.ink(x, sv, art); }
    const w = canvas(a.width, a.height), g = w.getContext('2d'); g.drawImage(a, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w.width, w.height);
    const c = canvas(a.width, a.height), o = c.getContext('2d'); for (let i = 0; i < 12; i++) o.drawImage(w, Math.cos(i * Math.PI / 6) * 7 * q, Math.sin(i * Math.PI / 6) * 7 * q); o.drawImage(a, 0, 0);
    return things[id] = c;
  }

  // ---- The scissors. The person finder gives a small, soft picture of everybody (mSmall in, one number for each dot out).
  const mSmall = canvas(MW, MH), N = MW * MH, K = MW / W, grey = new Float32Array(N), soft = new Float32Array(N), rim = new Float32Array(N), spare = new Float32Array(N), zone = new Uint8Array(N), heap = new Int32Array(N), sum = new Int32Array((MW + 1) * (MH + 1));
  const SOLID = .45, NONE = 0, BODY = 1, HEAD = 2, BESIDE = 3, OUT = 4;
  // One workbench for each size: what the camera saw, the cut-out person, the paper edge round the person, and its shadow.
  const benches = {};
  const bench = q => benches[q] || (benches[q] = { q, w: W * q, h: H * q, src: canvas(W * q, H * q), layer: canvas(W * q, H * q), edge: canvas(W * q, H * q), dark: canvas(W * q, H * q), a: new Uint8ClampedArray(W * q * H * q), warm: false });
  const wipe = () => { Object.values(benches).forEach(b => { [b.src, b.layer, b.edge, b.dark].forEach(c => c.getContext('2d').clearRect(0, 0, c.width, c.height)); b.a.fill(0); b.warm = false; }); mSmall.getContext('2d').clearRect(0, 0, MW, MH); [grey, soft, rim, spare].forEach(f => f.fill(0)); };

  // Which dots belong in the picture. Everything is counted from the heads that were found:
  //   the head itself is never shown; a body widens from the neck, the way people do; raised arms may stay, but nothing out there that is as thick as a head;
  //   and whatever does not hang together with a neck (friends half in the picture, a chair, a poster) is left on the floor.
  // trim: [left, right], which of the photo's own sides will show in the finished picture and have to be cut with scissors.
  function bodies(E, src, hs, was, trim) {
    const g = mSmall.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, MW, MH);
    const r = E.body.segment(mSmall), m = r.confidenceMasks[0], a = m.getAsFloat32Array(), mw = m.width, mh = m.height;
    for (let y = 0, i = 0; y < MH; y++) { const row = (y * mh / MH | 0) * mw; for (let x = 0; x < MW; x++, i++) { const v = a[row + (x * mw / MW | 0)]; grey[i] = was ? grey[i] + (v - grey[i]) * .55 : v; } }
    if (r.close) r.close();
    const me = hs.map(h => { const u = Math.cos(h.roll), v = Math.sin(h.roll), w = h.w * K, x = h.x * K, y = h.y * K, low = h.low * w; return { x, y, w, u, v, low, nx: x - v * low, ny: y + u * low, up: !h.extra && Math.abs(h.roll) > .55, extra: h.extra }; });
    let far = 0;
    for (let y = 0, i = 0; y < MH; y++) for (let x = 0; x < MW; x++, i++) {
      if (grey[i] <= .2) { zone[i] = OUT; continue; }
      let head = false, beside = false, body = false;
      for (const h of me) {
        const dx = x - h.x, dy = y - h.y, along = Math.abs(dx * h.u + dy * h.v), down = dy * h.u - dx * h.v;
        if (h.extra) { if (along < h.w * .92 && down < h.low && down > h.w * -1.1) head = true; continue; }
        if (down < h.low) { if (along < h.w * .98 && down > h.w * -2) head = true; else if (along < h.w * 1.62) beside = true; }
        if (h.up && dy < h.w * .5 && Math.abs(dx) < h.w * .98) head = true;
        const bx = Math.abs(x - h.nx), by = y - h.ny; if (by > h.w * -.1 && bx < Math.min(h.w * 2.7, h.w * .74 + 1.4 * Math.max(0, by))) body = true;
      }
      zone[i] = head ? HEAD : body ? BODY : beside ? BESIDE : NONE; if (zone[i] === NONE && grey[i] > SOLID) far++;
    }
    if (far > 30) {                                         // raised arms, or somebody else? Thick is what a square of this size fits into, and the edge of the picture counts as more of the same
      const w = Math.min(...me.filter(h => !h.extra).map(h => h.w)), r1 = Math.max(3, Math.round(w * .42)), r2 = Math.round(r1 * 1.35);
      const add = f => { for (let y = 0; y < MH; y++) { let n = 0; for (let x = 0; x < MW; x++) { n += f(y * MW + x); sum[(y + 1) * (MW + 1) + x + 1] = sum[y * (MW + 1) + x + 1] + n; } } };
      const area = (x, y, q) => { const x0 = Math.max(0, x - q), y0 = Math.max(0, y - q) * (MW + 1), x1 = Math.min(MW, x + q + 1), y1 = Math.min(MH, y + q + 1) * (MW + 1); return sum[y1 + x1] - sum[y0 + x1] - sum[y1 + x0] + sum[y0 + x0]; };
      add(i => grey[i] > SOLID ? 0 : 1); for (let y = 0, i = 0; y < MH; y++) for (let x = 0; x < MW; x++, i++) spare[i] = grey[i] > SOLID && !area(x, y, r1) ? 1 : 0;
      add(i => spare[i]); for (let y = 0, i = 0; y < MH; y++) for (let x = 0; x < MW; x++, i++) if (zone[i] === NONE && area(x, y, r2)) zone[i] = BESIDE;
    }
    soft.fill(0); let n = 0;
    me.forEach(h => { if (h.extra) return; for (let y = Math.max(0, h.ny | 0); y < Math.min(MH, h.ny + h.w * 1.2); y++) for (let x = Math.max(0, (h.nx - h.w * .6) | 0); x < Math.min(MW, h.nx + h.w * .6); x++) { const i = y * MW + x; if (zone[i] === BODY && grey[i] > SOLID) { zone[i] = OUT; soft[i] = grey[i]; heap[n++] = i; } } });
    for (let k = 0; k < n; k++) {
      const i = heap[k], x = i % MW;
      for (const j of [x ? i - 1 : -1, x < MW - 1 ? i + 1 : -1, i - MW, i + MW]) { if (j < 0 || j >= N || soft[j] || zone[j] === HEAD || zone[j] === BESIDE) continue; soft[j] = grey[j]; if (grey[j] > SOLID && zone[j] !== OUT) { zone[j] = OUT; heap[n++] = j; } }
    }
    // When the cut-out is made smaller its sides show, so they are cut by hand too, not quite straight.
    if (trim) for (let y = 0; y < MH; y++) { const l = 4 + 1.8 * Math.sin(y * .047) + 1.2 * Math.sin(y * .13 + 1), q = 4 + 1.8 * Math.sin(y * .041 + 2) + 1.2 * Math.sin(y * .11); if (trim[0]) for (let x = 0; x < l; x++) soft[y * MW + x] = 0; if (trim[1]) for (let x = MW - 1; x > MW - 1 - q; x--) soft[y * MW + x] = 0; }
    smooth(soft, 1); smooth(soft, 1); rim.set(soft); smooth(rim, 2); smooth(rim, 2);
    return g;
  }
  // The mean of every dot and its neighbours, first sideways and then up and down.
  function smooth(f, r) {
    const n = 2 * r + 1;
    for (let y = 0; y < MH; y++) { const o = y * MW; let s = 0; for (let k = -r; k <= r; k++) s += f[o + clamp(k, 0, MW - 1)]; for (let x = 0; x < MW; x++) { spare[o + x] = s / n; s += f[o + Math.min(MW - 1, x + r + 1)] - f[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < MW; x++) { let s = 0; for (let k = -r; k <= r; k++) s += spare[clamp(k, 0, MH - 1) * MW + x]; for (let y = 0; y < MH; y++) { f[y * MW + x] = s / n; s += spare[Math.min(MH - 1, y + r + 1) * MW + x] - spare[Math.max(0, y - r) * MW + x]; } }
  }
  // The small soft picture, stretched to the size of a workbench, with a clean edge between lo and hi.
  function stretch(f, b, lo, hi) {
    const { w, h, a } = b, kx = MW / w, ky = MH / h, inv = 1 / (hi - lo), line = new Float32Array(MW + 1); if (!b.at) { b.at = new Int32Array(w); b.part = new Float32Array(w); for (let x = 0; x < w; x++) { const q = clamp((x + .5) * kx - .5, 0, MW - 1); b.at[x] = q | 0; b.part[x] = q - (q | 0); } }
    const { at, part } = b;
    for (let y = 0, i = 0; y < h; y++) {
      const q = clamp((y + .5) * ky - .5, 0, MH - 1), y0 = q | 0, p0 = y0 * MW, p1 = Math.min(MH - 1, y0 + 1) * MW, fy = q - y0; let any = false;
      for (let x = 0; x < MW; x++) { const v = f[p0 + x] + (f[p1 + x] - f[p0 + x]) * fy; line[x] = v; if (v > lo) any = true; } line[MW] = line[MW - 1];
      if (!any) { a.fill(0, i, i + w); i += w; continue; }
      for (let x = 0; x < w; x++, i++) { const k = at[x], v = (line[k] + (line[k + 1] - line[k]) * part[x] - lo) * inv; a[i] = v <= 0 ? 0 : v >= 1 ? 255 : v * v * (3 - 2 * v) * 255; }
    }
    return a;
  }
  // How dark and how light the person is, so that a dim kitchen gives as good a picture as a sunny window.
  const tone = { lo: 0, hi: 255 };
  function light(g, was) {
    const d = g.getImageData(0, 0, MW, MH).data, bin = new Int32Array(256); let n = 0;
    for (let i = 0; i < N; i++) if (soft[i] > .6) { bin[(d[i * 4] * 77 + d[i * 4 + 1] * 151 + d[i * 4 + 2] * 28) >> 8]++; n++; }
    if (n < 200) return; let lo = 0, hi = 255, k = 0; while (lo < 255 && (k += bin[lo]) < n * .02) lo++; k = 0; while (hi > 0 && (k += bin[hi]) < n * .02) hi--;
    lo = Math.min(lo, 70); hi = Math.max(hi, lo + 64, 96); const f = was ? .12 : 1; tone.lo += (lo - tone.lo) * f; tone.hi += (hi - tone.hi) * f;
  }
  // The person on a workbench: black and white like Volunteer 14, cut out with scissors, and with nothing at all where the head was.
  function person(E, b, hs, live, trim) {
    const { w, h, q } = b, was = live && b.warm, g = bodies(E, b.src, hs, was, trim); b.warm = true; light(g, was);
    const l = b.layer.getContext('2d'), im = b.src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h), d = im.data, a = stretch(soft, b, .38, .62), map = new Uint8Array(256), range = 1 / (tone.hi - tone.lo);
    for (let i = 0; i < 256; i++) { const v = clamp((i - tone.lo) * range, 0, 1); map[i] = 14 + 236 * Math.pow(v, .84); }
    if (q > 1) {                                            // the picture that is kept is printed, with the small dots of a newspaper
      const c = Math.PI * 2 / (4.6 * q); const cs = new Float32Array(w + h), sn = new Float32Array(w + h); for (let k = 0; k < w + h; k++) { cs[k] = Math.cos(k * c * .7071); sn[k] = Math.cos((k - h) * c * .7071); }
      for (let y = 0, i = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, i++, o += 4) { if (!a[i]) { d[o + 3] = 0; continue; } const v = map[(d[o] * 77 + d[o + 1] * 151 + d[o + 2] * 28) >> 8], s = 128 + 62 * (cs[x + y] + sn[x - y + h]), z = clamp(128 + (v - s) * 2.4, 0, 255); d[o] = d[o + 1] = d[o + 2] = v * .76 + z * .24; d[o + 3] = a[i]; }
    } else for (let i = 0, o = 0; i < a.length; i++, o += 4) { d[o] = d[o + 1] = d[o + 2] = map[(d[o] * 77 + d[o + 1] * 151 + d[o + 2] * 28) >> 8]; d[o + 3] = a[i]; }
    l.clearRect(0, 0, w, h); l.putImageData(im, 0, 0); empty(l, hs, q);
    const e = b.edge.getContext('2d'), k = b.dark.getContext('2d'), z = stretch(rim, b, .07, .2); for (let i = 0, o = 0; i < z.length; i++, o += 4) { d[o] = 255; d[o + 1] = 250; d[o + 2] = 240; d[o + 3] = z[i]; }
    e.putImageData(im, 0, 0); empty(e, hs, q); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, w, h); k.drawImage(b.edge, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#2a1420'; k.fillRect(0, 0, w, h);
  }
  // Once more, with a ruler: from below the chin and over the top of the head, as it leans. For a face found afterwards, only the place where its box goes.
  function empty(g, hs, q) {
    hs.forEach(h => { const r = h.w * (h.extra ? .92 : .96), low = h.w * h.low, top = h.w * (h.extra ? 1.1 : 1.95); g.save(); g.scale(q, q); g.translate(h.x, h.y); g.rotate(h.roll); g.clearRect(-r, -top, r * 2, top + low); g.restore(); });
  }

  // Sitting too close is no trouble: the cut-out is made smaller, standing on the bottom edge, until the whole box and some of the room can be seen.
  function fit(hs) {
    const own = hs.filter(h => !h.extra); if (!own.length) return { z: 1, x: 0 };
    const big = Math.max(...own.map(h => h.w)), l = Math.min(...own.map(h => h.x - h.w * 1.15)), r = Math.max(...own.map(h => h.x + h.w * 1.15)), top = Math.min(...own.map(h => h.y - h.w * 1.3));
    let z = clamp(Math.min(W * .315 / big, (W - 24) / (r - l), (H - 14) / (H - top)), .56, 1); if (z > .965) z = 1; const free = W * (1 - z), x = clamp(W / 2 - z * (l + r) / 2, 0, free);
    return { z, x: x < GAP && free > GAP ? 0 : free - x < GAP ? free : x };                       // never just a sliver of the room beside the cut-out: some of it, or none
  }
  const GAP = 26, sides = f => f.z > .99 ? null : [f.x > GAP / 2, W * (1 - f.z) - f.x > GAP / 2];
  const place = (hs, f) => hs.map(h => Object.assign({}, h, { x: f.x + h.x * f.z, y: H - (H - h.y) * f.z, w: h.w * f.z }));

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
  // Put the picture together. b: the workbench. st: {hs: the heads where they stand in the picture, fit, room, paper, side, name}. props: [{pic, x, y, w, turn}], w is the width on the picture
  function compose(out, b, st, art, props) {
    const x = out.getContext('2d'), k = out.width / W; x.setTransform(k, 0, 0, k, 0, 0); x.imageSmoothingQuality = 'high';
    x.drawImage(room(st, art, k > 1 ? FINE : LIVE), 0, 0, W, H);
    if (st.hs.length) {
      const f = st.fit; x.save(); x.translate(f.x, H * (1 - f.z)); x.scale(f.z, f.z);
      x.globalAlpha = .28; x.drawImage(b.dark, 12, 13, W, H); x.globalAlpha = 1; x.drawImage(b.edge, 0, 0, W, H); x.drawImage(b.layer, 0, 0, W, H); x.restore();
      st.hs.slice().sort((p, q) => p.w - q.w).forEach((h, i) => drawBox(x, h, i % 2, art));
    }
    { const r = 168, rx = st.side ? W - r - 14 : 14, ry = H - r - 48; x.drawImage(st.side ? art.roL : art.roR, rx, ry, r, r); }
    onTop(x, st, props);
    x.setTransform(1, 0, 0, 1, 0, 0);
  }

  // Is there still a face anywhere: somebody at the back, or on a T-shirt? Looks at what is left of the photo on plain grey, whole and in nine parts from close up,
  // and at both sides once more with a mirror held against the edge, because half a face does not look like a face until it has its other half.
  function facesLeft(E, b) {
    const q = b.q, full = canvas(b.w, b.h), f = full.getContext('2d'), t = canvas(360, 450), g = t.getContext('2d'), found = []; 
    f.drawImage(b.src, 0, 0); f.globalCompositeOperation = 'destination-in'; f.drawImage(b.layer, 0, 0); f.globalCompositeOperation = 'destination-over'; f.fillStyle = '#9a9a9a'; f.fillRect(0, 0, b.w, b.h);      // in its own colours: the printed one has dots, and dots can look like anything
    const add = (h, x, y) => { const n = Object.assign(h, { x, y, extra: true }); if (!found.some(k => Math.hypot(k.x - n.x, k.y - n.y) < Math.max(k.w, n.w) * .7)) found.push(n); };
    const look = (sx, sy, sw, sh) => { g.drawImage(full, sx * q, sy * q, sw * q, sh * q, 0, 0, 360, 450); heads(E, t, .64, sw, sh).forEach(h => add(h, sx + h.x, sy + h.y)); };
    look(0, 0, W, H); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) look(c * W / 4, r * H / 4, W / 2, H / 2);
    for (let side = 0; side < 2; side++) for (let r = 0; r < 3; r++) {
      const sy = r * H / 4, strip = (x, turned) => { g.save(); g.translate(x, 0); if (turned) g.scale(-1, 1); g.drawImage(full, side ? W * .75 * q : 0, sy * q, W / 4 * q, H / 2 * q, 0, 0, 180, 450); g.restore(); };
      strip(side ? 0 : 180, false); strip(side ? 360 : 180, true);
      heads(E, t, .64, W / 2, H / 2).forEach(h => { const d = Math.abs(h.x - W / 4); add(h, side ? W - d : d, sy + h.y); });
    }
    return found;
  }
  // The person without a face anywhere. Faces that turn up afterwards get a box of their own. Gives back all the heads, or null when it cannot be trusted.
  function safe(E, b, hs, trim) {
    for (let n = 0; n < 3; n++) { person(E, b, hs, false, trim); const more = facesLeft(E, b); if (!more.length) return hs; hs = hs.concat(more); }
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
.spv-see{display:block;width:100%;margin:0;padding:0;border:0;background:none;cursor:zoom-in}.spv-q.pic{width:min(520px,calc(100vw - 24px),calc((100dvh - 190px)*.8 + 40px))}.spv-large{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border:4px solid #fff8ea;border-radius:4px;background:#d8402c}.spv-q.pic .spv-f{margin:10px 0 0}
.spv-wall img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;background:#d8402c}
.spv-wall b{display:block;font:italic 900 14px/1.2 Montserrat,sans-serif;margin-top:8px}.spv-wall span{font-size:14px;line-height:1.3;color:#5a4f6e}
.spv-wall .spv-own{position:relative}.spv-own img{opacity:.55}.spv-own i{position:absolute;left:50%;top:38%;translate:-50% -50%;rotate:-9deg;padding:6px 16px;background:#f4e6c8;color:#1b1722;border:3px solid #1b1722;border-radius:5px;font:italic 900 20px/1.1 Montserrat,sans-serif}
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
.spv-side{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}
.spv-pic{position:relative;flex:none;width:min(100%,calc((100dvh - var(--b,344px))*.8));min-width:200px;aspect-ratio:4/5;border:5px solid #fff8ea;border-radius:4px;background:#d8402c;overflow:hidden}
.spv-pic canvas,.spv-pic img{display:block;width:100%;height:100%}
.spv-flip{position:absolute;right:10px;top:10px;width:48px;height:48px;padding:0;border-radius:50%;border:2px solid #fff;background:rgb(13 4 36/.72);cursor:pointer;display:grid;place-items:center}.spv-flip svg{width:26px;height:26px}
.spv-n{position:absolute;inset:0;display:grid;place-items:center;font:italic 900 130px Montserrat,sans-serif;color:#fff;-webkit-text-stroke:14px #0d0424;paint-order:stroke;pointer-events:none}
.spv-fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.spv-fl.on{animation:spvfl .7s ease-out}@keyframes spvfl{from{opacity:.9}to{opacity:0}}
.spv-m{margin:0;text-align:center;font-weight:500;min-height:1.5em;text-wrap:balance}.spv-m.s{font-size:15px;color:#c9bfe6;min-height:0}.spv-m.s:empty{display:none}
.spv-ctl{display:flex;justify-content:center;width:100%}
.spv-shut{width:76px;height:76px;border-radius:16px;border:4px solid #fff;cursor:pointer;background:linear-gradient(135deg,#8d8fa6,#f4f5fb 26%,#b7b9c9 46%,#fff 58%,#9a9cb3 80%,#e8e9f2);box-shadow:0 0 0 4px #ff2d9c}
.spv-shut:active{transform:scale(.93)}.spv-shut{transition:transform .1s}.spv-shut:disabled{opacity:.4;cursor:default}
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
.spv-form{width:100%;display:grid;gap:12px;padding:16px;border-radius:18px;background:#170838;border:1px solid #3a2470}.spv-form>b{font:italic 900 19px/1.15 Montserrat,sans-serif}.spv-form p{margin:0}.spv-form .spv-f{font-size:14.5px;color:#c9bfe6;margin-top:-6px}.spv-form .spv-m:empty{display:none}
.spv-form select{width:100%;min-height:48px;margin-top:4px;padding:8px 12px;border-radius:12px;border:1px solid #6a4fb0;background:#170838;color:#f3eefe;font:16px Jost,sans-serif}
.spv-form .ck{display:grid;grid-template-columns:28px minmax(0,1fr);gap:10px;align-items:start;font-size:16px;line-height:1.35;cursor:pointer}.spv-form .ck input{width:26px;height:26px;margin:0;accent-color:#ff2d9c}

.spv-big{font:italic 900 30px/1.1 Montserrat,sans-serif;margin:0;text-align:center}
@media(max-height:600px) and (orientation:portrait){.spv-in{gap:8px;padding-top:8px}}@media(min-width:700px) and (min-height:1000px) and (orientation:portrait){.spv-in{max-width:700px}}
/* A phone on its side, or a computer: the picture on the left and as tall as it can be, everything else beside it. */
@media(min-width:660px) and (orientation:landscape){.spv-in.two{flex-direction:row;justify-content:center;align-items:center;gap:28px;max-width:1080px}.spv-in.two .spv-pic{width:min(54vw,calc((100dvh - 96px)*.8));min-width:0}.spv-in.two .spv-side{width:min(400px,40vw);flex:none;max-height:calc(100dvh - 84px);overflow:auto;padding:4px;scrollbar-width:thin;justify-content:safe center}}
.spv-d :focus-visible,.spv :focus-visible{outline:3px solid #ffd23f;outline-offset:3px}
.spv-load{margin:auto;text-align:center;max-width:32ch}.spv-load>.spv-hmm{width:170px;height:161px;margin:0 auto 18px}.spv-load>.spv-hmm span{font-size:25px}.spv-load>i{display:block;width:86px;height:92px;margin:0 auto 18px;background:center/contain no-repeat;animation:spvwob 1.3s ease-in-out infinite alternate}
@keyframes spvwob{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@media(prefers-reduced-motion:reduce){.spv-load>i,.spv-fl.on,.spv-hmm img{animation:none}}`;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; };

  // The gallery rules, as a list.
  const rules = t => { const u = el('ol', 'spv-ru'); t.rules.forEach(x => u.append(el('li', '', x))); return u; };
  // Those this visitor does not want to see. Kept on the phone, never sent anywhere.
  const HID = 'sp-vol-hid', hidden = v => { try { if (v) localStorage.setItem(HID, JSON.stringify(v)); const a = JSON.parse(localStorage.getItem(HID)); return Array.isArray(a) ? a : []; } catch (e) { return v || []; } };
  function sheet(t, title, back) {
    const d = el('dialog', 'spv-q'), top = el('div', 'top'), h = el('h2', '', title), x = btn('spv-x', '×', () => d.close()); h.id = 'spv-qh'; d.setAttribute('aria-labelledby', 'spv-qh'); x.setAttribute('aria-label', t.close); top.append(h, x); d.append(top);
    d.addEventListener('click', e => { if (e.target === d) d.close(); }); const off = window.SPBack ? SPBack.open(() => d.close()) : () => {}; d.addEventListener('close', () => { off(); d.remove(); if (back && back.isConnected) back.focus({ preventScroll: true }); }); document.body.append(d); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); return d;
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
  function sign(base, text) { const a = el('div', 'spv-hmm'), im = el('img'); im.src = base + 'app/img/rooster.png'; im.alt = ''; a.append(el('i'), im, el('span', '', text)); a.setAttribute('aria-hidden', 'true'); return a; }
  function notice(t, base, big) {
    const w = el('div', 'spv-wait' + (big ? ' c' : '')), a = sign(base, t.hmm), b = el('div');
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
    let last = '', begun = false, me = '';
    const card = (src, name, where, alt, i) => { const li = el('li'), im = el('img'); li.style.setProperty('--r', [-1.3, .9, -.5, 1.4][i % 4] + 'deg'); im.alt = alt; im.loading = 'lazy'; im.src = src; const see = btn('spv-see', null, () => { const d = sheet(t, name, see), big = el('img', 'spv-large'); big.alt = alt; big.src = src; d.classList.add('pic'); d.append(big); if (where) d.append(el('p', 'spv-f', where)); snd('paper'); }); see.append(im); li.append(see, el('b', '', name)); if (where) li.append(el('span', '', where)); return li; };
    const staff = () => [['rikko', 'Rikko Smjorden'], ['sinret', 'Sinret Fjorddenson']].map(([f, n], i) => { const li = card(`${base}app/img/${f}.jpg`, n, `${t.staff}, ${t.se}`, n, i + 1); li.dataset.staff = '1'; return li; });
    const again = el('div'), count = () => { const n = hidden().length; again.textContent = ''; if (n) again.append(el('span', 'spv-f', t.hid(n) + ' '), btn('spv-lnk', t.unhide, () => { hidden([]); count(); fill(); })); };
    const law = btn('spv-lnk', t.rulesH, () => sheet(t, t.rulesH, law).append(rules(t)));
    foot.after(again, law);
    // The first pictures are kept for ten minutes, so that somebody who comes and goes does not fetch the same wall again and again.
    const FIRST = 8, shelf = new URL(base + 'wall.json', document.baseURI).href;
    const kept = async () => { try { const h = await (await caches.open('sp-wall')).match(shelf), j = h && await h.json(); return j && Date.now() - j.at < 6e5 && Array.isArray(j.l) ? j.l : null; } catch (e) { return null; } };
    const keep = async l => { try { const c = await caches.open('sp-wall'); if (l) await c.put(shelf, new Response(JSON.stringify({ at: Date.now(), l }), { headers: { 'Content-Type': 'application/json' } })); else await c.delete(shelf); } catch (e) {} };
    async function fill(more, fresh) {
      foot.textContent = ''; if (!more) { last = ''; wall.replaceChildren(...staff()); }
      const w = el('p', 'spv-f', t.load); foot.append(w);
      try {
        let a = more || fresh || opt.api ? null : await kept(); if (!a) { a = await db.list(last, more ? PAGE : FIRST); if (!more && !opt.api) keep(a); }
        foot.textContent = ''; const before = wall.querySelector('[data-staff]'); let first = null;
        const not = hidden(); count();
        a.forEach((x, i) => {
          const s = pic(x.img), own = x.id === me, c = land(x.c, sv); if (!s || not.includes(x.id)) return; const li = card(s, t.vol(x.n) + (own ? ` (${t.you})` : ''), c, t.alt(x.n, c), i); wall.insertBefore(li, before); first = first || li;
          if (!own) { const b = btn('spv-op', t.opt, () => complain(t, db, x, b, () => { li.remove(); count(); })); b.setAttribute('aria-label', t.optOf(x.n)); li.append(b); }
        });
        // On Home in the app the wall is a row that is swiped. It begins with the newest picture, and older ones are brought into view when they are asked for.
        if (!more) wall.scrollLeft = 0; else if (first && wall.scrollWidth > wall.clientWidth + 2) wall.scrollTo({ left: first.offsetLeft - wall.firstChild.offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        if (a.length) last = a[a.length - 1].at; else if (!more) foot.append(el('p', 'spv-f', t.none));
        if (a.length >= (more ? PAGE : FIRST)) foot.append(btn('spv-b g', t.more, () => fill(true)));
      } catch (e) { foot.textContent = ''; foot.append(el('p', 'spv-f', t.err)); if (more) foot.append(btn('spv-b g', t.again, () => fill(true))); }
    }
    async function mine() {
      st.textContent = ''; const old = wall.querySelector('.spv-own'); if (old) old.remove(); if (!db.known()) return;
      try {
        const s = await db.mine(); if (!s) return; const n = s === 'wait' ? notice(t, base) : null; if (n) st.append(n); else { st.textContent = t.hung(await db.number()); st.append(' '); try { if (window.SPLoyal) SPLoyal.award('wall'); } catch (e) {} }
        let sure = false; const b = btn('spv-lnk', t.del, async () => {
          if (!sure) { sure = true; b.textContent = t.delSure; return; }
          b.disabled = true; try { await db.remove(); st.textContent = t.gone; fill(false, true); } catch (e) { b.disabled = false; sure = false; b.textContent = t.del; if (!b.nextSibling) b.after(el('span', '', ' ' + t.delErr)); }
        }); (n ? n.text : st).append(b);
        // Your own picture stands first while it waits. Only you can see it there.
        if (n && db.own) { const x = await db.own(), q = pic(x.img); if (q && !wall.querySelector('.spv-own')) { const li = card(q, `${t.vol(x.n)} (${t.you})`, t.mineW, t.alt(x.n, land(x.c, sv)), 0); li.className = 'spv-own'; li.append(el('i', '', t.hmm)); wall.prepend(li); wall.scrollLeft = 0; } }
      } catch (e) {}
    }
    // Nothing is fetched until somebody has scrolled here.
    // The door (opt.door, the element around the card): folded away until the database has answered once, so that nobody meets a gallery that cannot take pictures.
    // It opens by itself on the first visit after the rules in NOTES.md are in place.
    const door = opt.door, shutDoor = v => { if (!door) return; door.classList.toggle('spv-shutdoor', v); door.inert = v; if (opt.sign) opt.sign.hidden = v; };
    shutDoor(true);
    const begin = async () => { if (begun) return; begun = true; if (door) { try { await db.list(''); } catch (e) { return; } shutDoor(false); } if (db.known()) try { me = (await SPScores.signIn()).uid; } catch (e) {} await fill(); mine(); };
    if (window.IntersectionObserver) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); begin(); } }, { rootMargin: '120px' }); io.observe(host); } else begin();
    const open = from => camera({ t, sv, base, db, back: from || go, sent: () => { if (begun) mine(); else begin(); } }); go.addEventListener('click', () => open());
    return { open, refresh: () => { fill(false, true).then(mine); } };
  }

  // ---- The portrait department
  function camera(o) {
    if (document.querySelector('.spv-d')) return;
    const { t, sv, base, db } = o, d = el('div', 'spv-d'), top = el('div', 'spv-top'), body = el('div', 'spv-in'), bird = el('img'), h = el('h2', '', t.title); h.id = 'spv-t';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'spv-t'); d.dataset.nosnd = '1'; bird.src = base + 'app/img/rooster.png'; bird.alt = '';
    const x = btn('spv-x', '×', shut); x.setAttribute('aria-label', t.close); top.append(bird, h, x); d.append(top, body); document.body.appendChild(d);
    const medals = v => { try { SPLoyal.hold(v); } catch (e) {} }, hold = document.documentElement.style.overflow; medals(1); document.documentElement.style.overflow = 'hidden'; x.focus();
    const S = { room: '', paper: 0, side: 0, hs: [], fit: { z: 1, x: 0 }, props: [], name: t.vol('').trim().toUpperCase(), lens: 'user' }; let open = true, stream = null, video = null, raf = 0, E = null, art = null, run = 0;
    const out = canvas(W * FINE, H * FINE), view = canvas(W * LIVE, H * LIVE), live_ = bench(LIVE), still = bench(FINE);
    function stop() { run++; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(k => k.stop()); stream = null; if (video) { video.srcObject = null; video = null; } }
    function shut() { if (!open) return; open = false; stop(); medals(0); wipe(); [out, view].forEach(c => c.getContext('2d').clearRect(0, 0, c.width, c.height)); d.remove(); document.documentElement.style.overflow = hold; removeEventListener('keydown', key, true); document.removeEventListener('visibilitychange', away); up(0); if (o.back && o.back.isConnected) o.back.focus({ preventScroll: true }); }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return shut(); } if (e.key !== 'Tab') return;
      const f = [...d.querySelectorAll('button:not(:disabled),select,input,[tabindex="0"]')].filter(n => n.offsetParent !== null || n === document.activeElement), a = f[0], z = f[f.length - 1];
      if (!d.contains(document.activeElement)) { e.preventDefault(); a.focus(); } else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    // The phone's Back button goes one step back: from the finished picture to the wardrobe, from there to the camera, and only then out.
    const steps = [], up = n => { while (steps.length > n) steps.pop()(); };
    const deeper = f => { if (!window.SPBack) return; const off = SPBack.open(() => { const i = steps.indexOf(off); if (i >= 0) steps.splice(i, 1); f(); }); steps.push(off); };
    deeper(() => shut());
    // The camera is never on when nobody is looking.
    let paused = false; function away() { if (document.hidden && stream) { stop(); paused = true; } else if (!document.hidden && paused && open) { paused = false; live(); } }
    addEventListener('keydown', key, true); document.addEventListener('visibilitychange', away);

    const picker = again => { const i = el('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('capture', 'user'); i.hidden = true; const b = btn('spv-b' + (again ? ' g' : ''), coarse() ? t.file : t.fileD, () => i.click()); i.addEventListener('change', () => { if (i.files[0]) fromFile(i.files[0]); }); const s = el('span'); s.append(b, i); return s; };
    function note(text, ...more) { body.replaceChildren(); body.classList.remove('two'); const w = el('div', 'spv-load'); w.append(el('p', '', text), ...more); body.append(w); return w; }
    // The picture, and beside it (or under it, on a phone held upright) everything you can press.
    function lay(frame, ...rest) { const side = el('div', 'spv-side'); side.append(...rest); body.classList.add('two'); body.replaceChildren(frame, side); d.scrollTop = 0; return side; }
    function waiting(a, b) { const w = note(a); if (b) w.append(b = el('p', 'spv-f', b)); const i = el('i'); i.style.backgroundImage = `url("${new URL(base + 'media/foil-box.webp' + V, document.baseURI).href}")`; w.prepend(i); w.setAttribute('role', 'status'); return b; }

    // The part that finds a person needs WebGL. A browser without it is told so at once, before 10 MB are fetched and before the camera is asked for.
    const able = () => { try { const c = canvas(1, 1), g = c.getContext('webgl2') || c.getContext('webgl'); if (!g) return false; const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch (e) { return false; } return true; };
    async function start() {
      if (!able()) { note(t.noGl, btn('spv-b', t.back, shut)).prepend(sign(base, t.nope)); return; }
      const line = waiting(t.prep, t.prepS), t0 = Date.now();
      // The camera is asked for at once, while the press of the button still counts.
      const cam = ask(); cam.catch(() => {});
      db.number().then(n => { S.name = t.vol(n).toUpperCase(); }, () => {});
      try { [E, art] = await Promise.all([eyes(base, n => { if (Date.now() - t0 > 900 && line.isConnected) line.textContent = t.pc(n); }), getArt(base)]); } catch (e) { cam.then(s => s.getTracks().forEach(k => k.stop()), () => {}); if (open) note(/webgl|gpu/i.test(String(e && e.message || e)) ? t.noGl : t.loadErr, btn('spv-b', t.again, start)).prepend(sign(base, t.nope)); return; }
      try { const s = await cam; if (!open) return s.getTracks().forEach(k => k.stop()); live(s); } catch (e) { if (open) refused(e); }
    }
    // why: a line to show, or the camera's own reason.
    const reason = e => ({ NotAllowedError: t.camNo, SecurityError: t.camNo, NotFoundError: t.camNone, OverconstrainedError: t.camNone, NotReadableError: t.camBusy, AbortError: t.camBusy })[e && e.name] || t.noCam;
    function refused(why) { stop(); up(1); const r = el('div', 'spv-row'); r.style.justifyContent = 'center'; const no = typeof why !== 'string'; r.append(picker(), btn('spv-b g', no ? t.knock : t.again, () => live())); note(no ? reason(why) : why, r).prepend(sign(base, t.nope)); }
    const ask = () => navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: S.lens, width: { ideal: 1280 }, height: { ideal: 960 } } }) : Promise.reject(new Error('none'));
    // Which way the camera looks, if it knows. Only the one that looks at you is mirrored.
    const facing = () => { try { return stream.getVideoTracks()[0].getSettings().facingMode || S.lens; } catch (e) { return S.lens; } };

    // Fill the 4:5 frame from the middle of whatever comes in. The camera is mirrored, as people expect.
    function grab(b, from, fw, fh, mirror) { const g = b.src.getContext('2d', { willReadFrequently: true }), k = Math.max(b.w / fw, b.h / fh), w = fw * k, hh = fh * k; g.save(); g.imageSmoothingQuality = b.q > 1 ? 'high' : 'low'; if (mirror) { g.translate(b.w, 0); g.scale(-1, 1); } g.drawImage(from, (b.w - w) / 2, (b.h - hh) / 2, w, hh); g.restore(); }

    async function live(given) {
      stop(); up(1); const me = run;
      if (!given) { waiting(t.wake); try { given = await ask(); } catch (e) { if (open && me === run) refused(e); return; } if (!open || me !== run) return given.getTracks().forEach(k => k.stop()); }
      stream = given; const v = video = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.srcObject = stream;
      stream.getVideoTracks()[0].addEventListener('ended', () => { if (open && me === run) refused(); });
      try { await v.play(); } catch (e) { if (open && me === run) refused(); return; }
      if (!open || me !== run) return;
      const frame = el('div', 'spv-pic'), msg = el('p', 'spv-m', t.find), num = el('div', 'spv-n'), ctl = el('div', 'spv-ctl'), shot = btn('spv-shut', null, press);
      num.hidden = true; num.setAttribute('aria-live', 'assertive'); msg.setAttribute('aria-live', 'polite'); view.setAttribute('role', 'img'); view.setAttribute('aria-label', t.done);
      shot.setAttribute('aria-label', t.snap); shot.disabled = true;
      const flash = el('div', 'spv-fl'), turn = btn('spv-flip', null, () => { S.lens = facing() === 'environment' ? 'user' : 'environment'; snd('whoosh'); live(); });
      turn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 8.5A8.6 8.6 0 0 0 4.600 8M4 15.5A8.600 8.600 0 0 0 19.400 16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M4.200 3.400V8.400H9.200M19.800 20.600V15.600H14.800" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'; turn.setAttribute('aria-label', t.flip); turn.hidden = true;
      try { navigator.mediaDevices.enumerateDevices().then(l => { if (me === run) turn.hidden = l.filter(q => q.kind === 'videoinput').length < 2; }, () => {}); } catch (e) {}
      frame.append(view, num, flash, turn); ctl.append(shot); lay(frame, msg, backs(), ctl);
      const mirrored = facing() !== 'environment'; let seen = [], lost = 0, counting = false, sticky = 0, fresh = true, was = -1, next = 0, busy = false, took = 30, slow = false, beat = 0; const say = s => { if (msg.textContent !== s) msg.textContent = s; };
      const tick = () => {
        if (me !== run) return; raf = requestAnimationFrame(tick);
        if (v.readyState < 2 || !v.videoWidth || v.currentTime === was) return; was = v.currentTime;      // a new picture from the camera, or nothing to do
        const t0 = performance.now(); grab(live_, v, v.videoWidth, v.videoHeight, mirrored);
        let now; try { now = heads(E, live_.src, .5); } catch (e) { return; }
        // A little steadier than the eyes themselves, so that the box does not tremble.
        if (now.length) { now.forEach(n => { const p = seen.find(q => Math.hypot(q.x - n.x, q.y - n.y) < n.w * .6); if (p) { const f = .55; ['x', 'y', 'w', 'roll', 'low'].forEach(k => { n[k] = p[k] + (n[k] - p[k]) * f; }); } }); seen = now; lost = 0; } else if (++lost > 5) seen = [];
        // The size of the cut-out follows calmly, so that somebody who leans forward does not make the whole room jump.
        if (seen.length) { const f = fit(seen), c = fresh ? 1 : .14; fresh = false; S.fit = { z: S.fit.z + (f.z - S.fit.z) * c, x: S.fit.x + (f.x - S.fit.x) * c }; if (!(slow && beat++ & 1)) person(E, live_, seen, true, sides(S.fit)); S.hs = place(seen, S.fit); } else { S.hs = []; fresh = true; live_.warm = false; }
        compose(view, live_, S, art); took += (performance.now() - t0 - took) * .1; slow = took > (slow ? 42 : 62);
        const close = seen.some(q => q.w > W * .56); shot.disabled = busy || (!counting && !seen.length);
        if (!counting && Date.now() > sticky) say(!seen.length ? t.find : close ? t.near : seen.length > 1 ? t.many(seen.length) : t.ok);
      };
      tick();
      // One press counts down from three, so that there is time to look natural. A second press takes the picture at once.
      function press() { if (busy) return; if (counting) { clearTimeout(next); snap(); } else if (seen.length) { counting = true; count(3); } }
      function count(n) { if (me !== run) return; if (!n) return snap(); num.hidden = false; num.textContent = n; snd('tap'); next = setTimeout(() => count(n - 1), 800); }
      function snap() {
        if (busy) return; busy = true; num.hidden = true; shot.disabled = true; if (!calm()) { flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on'); } snd('shutter'); try { if (navigator.vibrate) navigator.vibrate(35); } catch (e) {}
        if (v.readyState >= 2 && v.videoWidth) grab(still, v, v.videoWidth, v.videoHeight, false);      // on the screen it is a mirror, but not in the picture: what is written on a shirt can be read
        setTimeout(() => { if (me !== run) return; counting = busy = false; const bad = shoot(); if (bad) { snd('err'); sticky = Date.now() + 4500; say(bad); } else { stop(); snd('foil'); dress(false); } }, 60);       // the flash first, then the work
      }
    }
    // The backgrounds, to choose from. The paper has four colours: press it again for the next one.
    function backs(then) {
      const row = el('div', 'spv-tray rm'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', t.rooms);
      const small = (c, st) => { const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(room(st, art, LIVE), 0, 60 * LIVE, W * LIVE, W * LIVE * 58 / 64, 0, 0, 128, 116); };
      ['', ...art.wear.ROOMS.map(r => r[0])].forEach(id => {
        const c = canvas(128, 116), b = btn('', null, () => { if (!id && !S.room) S.paper = (S.paper + 1) % PAPERS.length; S.room = id; if (!id) small(c, S); row.querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', String(z === b))); snd('tap'); if (then) then(); });
        small(c, { room: id, paper: S.paper }); b.append(c); b.setAttribute('aria-label', t.room[id || 'paper']); b.setAttribute('aria-pressed', String(S.room === id)); row.append(b);
      }); return row;
    }
    // The wardrobe, after the picture is taken. The cut-out person is still here, so the room can be changed, and the props lie on top until the picture is finished.
    function dress(file) {
      const again = () => { S.props = []; if (file) refused(t.find); else live(); }; up(1); deeper(again);
      const frame = el('div', 'spv-pic wear'), msg = el('p', 'spv-m', t.wear), tray = el('div', 'spv-tray'), pick = el('div', 'spv-sel'), off = btn('o', '×', () => drop()), big = btn('z'), show = canvas(W * FINE, H * FINE), under = canvas(W * FINE, H * FINE), row = el('div', 'spv-w2');
      frame.style.setProperty('--b', '392px'); msg.setAttribute('aria-live', 'polite'); show.setAttribute('role', 'img'); show.setAttribute('aria-label', t.done); tray.setAttribute('role', 'group'); tray.setAttribute('aria-label', t.props);
      off.setAttribute('aria-label', t.off); big.setAttribute('aria-label', t.size); big.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M12 5h7v7M12 19H5v-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; pick.tabIndex = 0; pick.setAttribute('role', 'group'); pick.hidden = off.hidden = big.hidden = true;
      frame.append(show, pick, off, big);
      let cur = null, due = 0; const tall = p => p.w * p.pic.height / p.pic.width;
      const base2 = () => { compose(under, still, S, art); draw(); };
      function draw() { if (due) return; due = requestAnimationFrame(() => { due = 0; if (!open) return; const x = show.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(under, 0, 0); if (S.props.length) { x.setTransform(FINE, 0, 0, FINE, 0, 0); onTop(x, S, S.props); } mark(); }); }
      function mark() { pick.hidden = off.hidden = big.hidden = !cur; if (!cur) return; const s = pick.style, h = tall(cur); s.width = cur.w / W * 100 + '%'; s.height = h / H * 100 + '%'; s.left = (cur.x - cur.w / 2) / W * 100 + '%'; s.top = (cur.y - h / 2) / H * 100 + '%'; s.transform = `rotate(${cur.turn}rad)`; pick.setAttribute('aria-label', t.prop[cur.id]);
        // The two buttons sit on the corners, but never outside the picture, however large the thing is.
        const c = Math.cos(cur.turn), n = Math.sin(cur.turn), a = Math.max(cur.w / 2, 40), b = Math.max(h / 2, 40), e0 = 27 * W / (show.clientWidth || W); [[off, -1], [big, 1]].forEach(([e, k]) => { e.style.left = clamp(cur.x + k * (a * c - b * n), e0, W - e0) / W * 100 + '%'; e.style.top = clamp(cur.y + k * (a * n + b * c), e0, H - e0) / H * 100 + '%'; }); }
      function drop() { if (!cur) return; S.props.splice(S.props.indexOf(cur), 1); cur = null; snd('tap'); msg.textContent = t.wear; draw(); }
      const keep = p => { const m = Math.max(p.w, tall(p)); if (m > 1500) p.w *= 1500 / m; if (m < 70) p.w *= 70 / m; p.x = clamp(p.x, 10, W - 10); p.y = clamp(p.y, 10, H - 10); };
      // Where a prop lands: on the box, or beside it. With more heads than one, the next head gets the next one.
      async function add(p) {
        if (S.props.length >= MANY) { msg.textContent = t.full; snd('err'); return; }
        const c = await thing(p, sv, art, 1.6); if (!open) return;
        const all = S.hs.filter(h => !h.extra), n = S.props.filter(q => q.id === p.id).length, h = all[n % all.length] || S.hs[0], fh = front(h), w = clamp(h.w * p.size * (p.at === 'top' || p.at === 'face' ? .84 : 1), 100, 620), u = -Math.sin(h.roll), v = Math.cos(h.roll), q = { id: p.id, pic: c, w, turn: p.turn || 0 }, ph = w * c.height / c.width, n0 = h.w * (h.low + UNDER);
        const up = k => { q.x = h.x + u * (n0 - k); q.y = h.y + v * (n0 - k); q.turn += h.roll; }, low = h.y + n0;
        if (p.at === 'top') up(fh + ph * .36); else if (p.at === 'face') up(p.id === 'beak' ? fh * .36 : fh * .62); else { q.x = p.at === 'left' ? h.x - h.w * 1.3 : p.at === 'right' ? h.x + h.w * 1.3 : h.x; q.y = p.at === 'low' ? low + h.w * .95 : low + h.w * .5; q.x = clamp(q.x, w * .4, W - w * .4); }
        if (n >= all.length) { q.x += 40; q.y += 40; }
        if (p.at === 'low') q.y = Math.min(q.y, H - ph * .5 - 30); const tp = ph * .45; q.y = clamp(q.y, Math.min(tp, H / 2), H - 40); keep(q); S.props.push(q); cur = q; snd('pop'); msg.textContent = t.wear; draw();
      }
      art.wear.PROPS.forEach(p => { const b = btn('', null, () => add(p)); b.setAttribute('aria-label', t.prop[p.id]); b.title = t.prop[p.id]; tray.append(b); thing(p, sv, art, .5).then(c => { const k = Math.min(100 / c.width, 100 / c.height), m = canvas(c.width * k, c.height * k), x = m.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, m.width, m.height); m.style.width = m.width / 2 + 'px'; b.append(m); }, () => b.remove()); });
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
      row.append(btn('spv-b g', t.redo, again), btn('spv-b', t.next, () => { cancelAnimationFrame(due); compose(out, still, S, art, S.props); snd('stamp'); result(file); }));
      base2(); lay(frame, msg, backs(base2), tray, row);
    }
    // One still picture out of src. Gives back what went wrong, or nothing when it is finished in out.
    function shoot() {
      try {
        let hs = heads(E, still.src, .35); if (!hs.some(q => q.s >= .5)) return t.noHead;
        const f = fit(hs); hs = safe(E, still, hs, sides(f)); if (!hs) return t.leak;
        S.side = Math.random() < .5 ? 0 : 1; S.fit = f; S.hs = place(hs, f); S.props = []; return '';
      } catch (e) { return t.noHead; } finally { still.src.getContext('2d').clearRect(0, 0, still.w, still.h); }
    }
    async function fromFile(f) {
      waiting(t.wake); const u = URL.createObjectURL(f);
      try { const i = await load(u); if (!open) return; grab(still, i, i.naturalWidth, i.naturalHeight, false); const bad = shoot(); if (bad) { snd('err'); return refused(bad); } snd('foil'); dress(true); } catch (e) { if (open) refused(t.noHead); } finally { URL.revokeObjectURL(u); }
    }
    // Showing and saving. A phone has a sheet for both (on an iPhone it is the only way to the photo album); everywhere else the picture is simply saved.
    const apple = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const shares = (() => { try { return coarse() && navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] }); } catch (e) { return false; } })();
    let shot = null;
    async function show() {
      if (!shot) return; const n = S.name.charAt(0) + S.name.slice(1).toLowerCase(), f = new File([shot], file_(), { type: 'image/jpeg' }), text = `${t.shareT(n)}\n${window.SPShare ? SPShare.link('app/?go=selfie', sv) : 'https://silver-penis.github.io/Silver-Penis/app/?go=selfie'}`;
      try { await navigator.share({ files: [f], text }); } catch (e) { if (e && e.name !== 'AbortError') save(); }
    }
    const file_ = () => S.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-silver-penis.jpg';
    function save(msg) { if (!shot) return; const a = el('a'); a.href = URL.createObjectURL(shot); a.download = file_(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); if (msg) msg.textContent = t.saved; }
    const ways = msg => shares && apple ? [btn('spv-b', t.both, show)] : shares ? [btn('spv-b', t.share, show), btn('spv-b g', t.save, () => save(msg))] : [btn('spv-b g', t.save, () => save(msg))];

    function result(file) {
      up(2); deeper(() => dress(file));
      const frame = el('div', 'spv-pic'), im = el('img'), card = el('div', 'spv-form'), msg = el('p', 'spv-m'), told = el('p', 'spv-m s');
      im.alt = t.done; im.src = out.toDataURL('image/jpeg', .9); frame.append(im); [msg, told].forEach(e => e.setAttribute('aria-live', 'polite')); shot = null; out.toBlob(b => { shot = b; }, 'image/jpeg', .93);
      try { if (window.SPLoyal) SPLoyal.award('foto'); } catch (e) {}
      const lab = el('label', '', t.country), sel = el('select'); sel.id = 'spv-c'; sel.append(new Option(t.noSay, '')); LANDS.map(c => [land(c, sv), c]).sort((a, b) => a[0].localeCompare(b[0], sv ? 'sv' : 'en')).forEach(([n, c]) => sel.append(new Option(n, c))); lab.append(sel);
      const ck = el('label', 'ck'), box = el('input'); box.type = 'checkbox'; box.id = 'spv-ok'; ck.append(box, el('span', '', t.yes));
      const ck2 = el('label', 'ck'), box2 = el('input'), law = el('details'), sum = el('summary', 'spv-lnk', t.read); box2.type = 'checkbox'; box2.id = 'spv-ru'; ck2.append(box2, el('span', '', t.agree)); law.append(sum, rules(t));
      const send = btn('spv-b', t.send, async () => {
        const miss = [box, box2].find(b => !b.checked); if (miss) { msg.textContent = t.tick; miss.focus(); return; }
        send.disabled = again.disabled = true; msg.textContent = t.sending;
        const c = canvas(UP, UP * H / W), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(out, 0, 0, c.width, c.height);
        try { let q = .8, s; do { s = c.toDataURL('image/jpeg', q).split(',')[1]; q -= .12; } while (s.length > 170000 && q > .3); await db.send(s, sel.value); } catch (e) { send.disabled = again.disabled = false; msg.textContent = t.sendErr; return; }
        snd('stamp'); if (o.sent) o.sent(); if (!open) return;
        const w = notice(t, base, true), r = el('div', 'spv-row'), say = el('p', 'spv-m s'); w.setAttribute('role', 'status'); w.style.margin = 'auto'; r.style.justifyContent = 'center'; r.append(btn('spv-b', t.back, shut), ...ways(say).map(b => { b.classList.add('g'); return b; })); w.append(r, say); up(1); body.classList.remove('two'); body.replaceChildren(w); d.scrollTop = 0;
      });
      const again = btn('spv-lnk', t.change, () => dress(file)), r = el('div', 'spv-w2'); r.append(...ways(told));
      card.append(el('b', '', t.wallH), el('p', 'spv-f', t.wallP), lab, ck, ck2, law, send, msg); frame.style.setProperty('--b', '266px'); lay(frame, el('p', 'spv-big', t.done), r, told, card, again);
    }
    start();
  }

  window.SPVolunteers = { mount, api, pic, land, _lands: LANDS, _core: { eyes, getArt, heads, person, compose, facesLeft, safe, fit, place, sides, bench, canvas, FINE, LIVE, W, H } };
})();
