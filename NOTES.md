# Notes for whoever changes this site next

Claude Code reads `CLAUDE.md` first: the short version, with the steps for a safe change and what never to touch. This file has the details. The characters are in `LORE.md`.

Website: `index.html`. App: `app/index.html`. The app is called Tuppen, the band and the website Silver Penis. Its address and everything saved under it stay as they are, or people lose their rooster. They share the scripts in the top folder. Everything is plain HTML, CSS and JavaScript: no build step.

Before a push to `main` (it is live a few minutes later):

1. `git pull` first. News, new films and fixes arrive here from several places.
2. Changed a shared script? Raise its `?v=` number in `index.html`, `app/index.html` and `app/sw.js`, and raise `V` in `app/sw.js`. In each page the number stands twice, once at the top (preload) and once at the end. Changed only `app/index.html`? Raise `V`.
3. Run `for t in tests/*-test.js; do node $t; done`. All of them must pass. `words-test.js` finds a version number or a Swedish line that was forgotten.

Where things are added:

- A film: `films` in `index.html`. With `f:` it has a song file in `media/` too, and then the song also goes into `tracks` in `app/index.html` and to the station: see "Radio Tuppen" below. A song without a film gets into the website's Listen list by a line in `songs` there.
- A quiz question: at the end of both `pool` and `poolSV` in `app/index.html`, in the same order.
- News: `news.json`, newest first, both languages.
- A new kind of record on the visitor's device: a rule in `guard.js` and a line in `tests/guard-test.js`.

- A talk between Rikko and Sinret: at the end of `talks` in `app/band.js`, in both languages, the same people in the same order. Take turns with who begins, and let the box and Tuppen have the last word about equally often. `band-test.js` counts.
- A page in one of the four files, or a line under a new song: `files` and `notes` in `app/band.js`.
- A piece of daily advice: at the end of `ADVICE` in `almanac.js`. How many there are must not be a number that 7 goes into, or some of them never come up.
- Something in Low-Flying Rooster: see "Low-Flying Rooster" below.
- Something for Tuppen to wear: `LIST` in `fly.js`, with how it is earned. It then shows in Visit Tuppen and in the air by itself. An outfit changes how he looks and nothing else.
- Catch the boxes is retired. Its places (`STOPS` in `app/games.js`), points and speed stay as they are.
- New lore: first in `LORE.md`, then on the pages. The mysteries are never solved. (A comment in `app/band.js` still says the record is with the film files. It has moved here.)
- A small scene for one of Tuppen's care buttons: "Small scenes" in `pet.js`. Its pictures are in `PIC`, its sounds in `sound.js`, and it goes with one line in both languages. Four and a half seconds is the longest one. The next button must always be able to sweep it away, and with less motion the things only stand there.
- The sunflower under the calendar page (`almanac.js`, "The sunflower"): one seed for every page torn off, which is `n` in `sp-alm`, so it keeps nothing of its own. Days away are torn off together and give their seeds too. It never wilts, starts again or asks where anybody has been: keep it so. `GOLD` is the golden angle, `ROWS` the 135 degrees where the seeds stand in eight rows. With less motion it changes without moving. `sunflower-test.js` checks the angle, the rows and the bells.
- The missing key in Band practice (`app/band.js`) rings two bells when the sound is on, from midnight in Melbourne on Friday 1 January 2027 (`RING`). The second is 1.618 times higher, between two keys. It is not the missing note, and nobody says what is (mystery 4).
- The speaker button (`sound.js`): off means quiet, so it stops the radio and the songs too (`SPRadio.sound`), and they carry on when it is pressed again. A small shake of the phone goes through `SPSound.buzz`, so that it stops with the sound.

House rules:

- Every new part of a page is started with `part('name', () => ..., element)`, so that one failure does not take the rest with it.
- Move things with `transform` and `opacity` only. Animating `left`, `top`, `box-shadow` or `background-position` keeps a phone busy even when it is off the screen.
- Something that failed says so and has a button to try again, right there. The second try waits for 0.7 seconds, or it looks like a button that does nothing.
- Nobody is asked to keep a streak going, and nothing hurries anybody. The round can wait.
- `#hello` at the top of the app's Home says what the app is, on a visitor's first three days (`sp.hello`), and to nobody who had three days in a row before it came.
- Which box? counts when somebody leaves in the middle: the run they had is kept, sent and marked, like a flight.
- The app is updated as a whole version or not at all (`whole` in `app/sw.js`). That is why the numbers in step 2 matter: they are how it knows what belongs together.
- Nothing is fetched from anybody else when the page opens, apart from the visitor counter and film pictures.
- No program from anybody else runs on these pages, because this is also where the camera is. The browser is told so at the top of each page (`Content-Security-Policy`), so a script from another address does nothing at all, without any warning on the page. The visitor counter is a few lines of our own in `guard.js` (`SPCount`), and the numbers still go to GoatCounter. Films from YouTube are frames, and they are fine.
- The same line stops browsers from looking ahead for scripts, so each script at the end of a page is also named at the top (`<link rel="preload" ... as="script">`), and all of them are fetched at once. When a script is added or its number is raised, change both lines: `words-test.js` compares them. Without them the app opens two seconds later on a slow phone.
- The app's Home is kept short, about eight phone screens. The band asked for that in December 2026. It is for what is new every day (the almanac, the talk, the round), for Tuppen, and for the ways into the rest. Things to read live in the other parts: the four files and the translator under Quiz ("Permitted aids"), the house rules under News. If something new goes on Home, something else moves. On a phone the gallery there is one row that is swiped sideways, so that Home does not grow with every volunteer.
- There is one small hidden rooster in each part of the app, because the text says so ("Look in every section"). If a card with a rooster is moved, the rooster stays.
- Nothing should jump while a page opens: each part of the app's Home has its height reserved until it arrives (`#pet:empty` and so on in `app/index.html`). A new part there needs a line too.
- Pictures that are seen first are WebP (`media/logo.webp`, `rooster.webp`, `rooster-l.webp`, `duo.webp`, `duo-s.webp`). The PNG and JPG files of the same names are the originals, and are still used for icons and link previews. If one is redrawn, make both.
- Whatever opens on top of the page (a game, a dialog, the camera, another tab in the app) goes through `SPBack.open` in `guard.js`, so that the phone's Back button closes it instead of leaving. When it is closed in any other way, call what `SPBack.open` gave back.
- Never reset scores, streaks or medals.

## Files for radio stations

`press/` holds a 320 kbit/s MP3 and a cover of Big Ass Beats (heavenly remaster). Radio stations have been given the addresses, so the files stay where they are, under the same names. Nothing on the site or in the app links to them, on purpose.

## Low-Flying Rooster

One tap is one flap. It took over from Catch the boxes. `flight.js` is the whole game, about 80 KB on the way to a phone. `fly.js` is small and on both pages: the wardrobe, and the door (`SPFly.open`), which fetches `flight.js` when somebody presses, not before. The app keeps both offline.

- **Undo.** `OLD = true` in `fly.js` brings Catch the boxes back: its card, buttons, links, medals and quiz questions. Then raise the number of `fly.js` and `V`. The app's shortcut keeps its new name until the manifest is changed as well. The last version before the change is commit c679a13 (sp-app-v76). Nothing saved in either game is touched, whichever way it goes.
- **Numbers.** Changed `flight.js`? Raise its number in two places: `FILE` in `fly.js`, and the list in `app/sw.js`. Since `fly.js` is changed by that, raise its number too, everywhere as usual. `fly-test.js` checks.
- **Inside `flight.js`**, in this order: the flying (`SPFlightCore`: `P` is his weight and the gaps, `ROUTE` where each place begins and how its gates move), the sounds, the places, the drawing (`SPFlight`), the folder (`SPFlightBook`: postcards, errands, the Air Department, medals), the cards (`SPFlightShow`). A new line for a landing goes last in `lines` of its place, in both languages.
- **Saved** under `sp-fly`: `best`, `seen` and `book`. What he wears is kept in `sp-pet`, with him. Days in a row are `fly` in `sp-loyal`, and the ten medals begin with `f-`.
- **What drives him** is `flyFlap`: thirteen soft puffs, made once, never the same twice in a row, quieter when they come quickly. Keep them quiet: they are heard more than anything else in the game. The green cloud is `gas()`, its shapes are `GAS`. White dust at a landing is something else (`puff`).
- **The Air Department** is `ORDERS`, `WEATHER` and `TRAILS`, saved in `book.air`. Three orders are open at a time, in the order they stand, and every third gives new weather. A new order goes last, and then the medal `f-air` and the texts that say thirty need a look. Never change the first word of an order: that is how it is remembered.
- **What notices him** is `aff` in each place: where it is on the wall, how close in height he must be (`r`, or `high`), a sound and a line. The place draws it itself when `A.aff` is not below 0. It lasts 3.2 seconds, once in a flight and place.
- **Going home in the middle of a flight** (`leave`) counts as landing: the best, the scoreboard and the streak get it. Orders and errands about stopping at an exact gate do not.
- **Fair.** Nothing of the above changes how he flies or what a gate is worth. Only ordinary flights from Stockholm count for the best and the scoreboard. Practice begins at a place he has reached. Today's flight is the same for everybody and has its own best.
- **Retired medals.** The three from Catch the boxes are shown only to those who have them (`CATCH` in `loyalty.js`). The all-rounder takes either game.
- **Counted**, with the visitor counter: `/fly/flight` for a flight and `/fly/place/...` for a place reached. Nothing about who.
- **Radio.** If the station is on, the notes at the gates are left out.
- **A shop.** `SHOP` in `fly.js` is empty. While it is, no shop, lock or price shows anywhere.
- **For filming:** `app/?go=film&n=45` flies by itself from gate 45, tall picture, no buttons, the same flight every time. A tap ends it. It is not linked from anywhere.
- **The scoreboard** is `lb_fly` and `lb_fly_se`, and needs these rules in the database, next to the ones for the other boards (Firebase console, project silver-penis-tuppen, Firestore Database, Rules). Without them a score waits on the phone and is sent later:

```
match /lb_fly/{uid} {
  allow read: if request.auth != null;
  allow create, update: if flown(uid);
}
match /lb_fly_se/{uid} {
  allow read: if request.auth != null;
  allow create, update: if flown(uid);
}
function flown(uid) {
  return request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['s']) && request.resource.data.s is int
    && request.resource.data.s >= 1 && request.resource.data.s <= 5000
    && (resource == null || request.resource.data.s >= resource.data.s);
}
```

## Tuppens Volunteers (selfies in a foil box)

`volunteers.js` is the camera and the gallery, `desk.html` is where the band looks at new pictures, `vision/` is the part that finds heads (MediaPipe tasks-vision 0.10.21 and two of its models, Apache 2.0, with the input description added to the models) and what we do with them: `cut.mjs` (the heads and the scissors), `look.js` (runs `cut.mjs` beside the page, in a worker) and `live.mjs` (draws the moving picture with the graphics chip). `vision/` is 10 MB and is fetched only when somebody opens the camera. Never fetch it with the page.

- On the screen the front camera is a mirror, as people expect. The finished picture is not, so that what is written on a shirt can be read.
- A browser that cannot do it (no WebGL) is told so at once, before anything is fetched and before the camera is asked for.
- The box is `media/foil-box.webp`, close to a cube, with no tuft of foil on top: the band does not want one there. It is made by `foil_box.py`, which is kept with the band's film files. If the picture is changed, `FRONT` in `volunteers.js` must say where its front is.
- The backgrounds and the props are drawn in `media/dress.mjs`, fetched when the camera is opened. A new prop also needs its name in both languages in `volunteers.js`. Props lie on top of the finished picture and never replace the box. `V` in `volunteers.js` is the version number of that file, the boxes and the large files in `vision/`. `N` is the one for `cut.mjs`, `look.js` and `live.mjs`: raise it there and in the first lines of `live.mjs`.
- Nothing slow may run in the page while the camera moves. The finders work in the worker, one small picture at a time, and every picture from the camera is shown with a box and a cut-out found for that moment (`play` in `live.mjs`). Before December 2026 everything ran in turn in the page, and it was rough on a phone. Where a worker cannot do it (an older iPhone), the finders run in the page as before.
- To see how fast it is on a phone: give `mount` a `meter` on a try-out page. It is called once for each picture shown. The live pages give none.
- The top of `volunteers.js` lists the five ways a face is kept out. None of them may be removed to make something look better.
- The moving picture and the finished one use the same scissors, in two sizes (`LIVE` and `FINE`, 1080 by 1350). The finished one is always found anew in full size (`shoot`). Before anything in `heads`, `bodies`, `person`, `empty`, `facesLeft` or `fit` in `cut.mjs` is changed, have twenty or thirty test photos at hand (one person, several, half a person at the edge, somebody from the side, a dark room, a leaning head) and look at every result, up close.
- The three large files in `vision/` stay on the visitor's phone in a drawer of their own (`sp-foil`), so a new version of the app does not fetch them again. When they are changed, raise `V` in `volunteers.js`. The first pictures on the wall are kept for ten minutes (`sp-wall`).
- The box in the games, `app/img/foil.webp`, is the same box with calmer creases, so that it can be seen when it is small. Make it again if the box changes. `app/img/rooster-xl.webp` is the sharp Tuppen, for where he is large.
- A picture waits in `volunteers_new` until it is hung from the desk. Nothing may go straight to the wall.
- One picture per visitor. A new one waits while the old one hangs, and replaces it when it is hung.

The database needs these rules, inside `match /databases/{database}/documents { ... }`, next to the ones that are there (Firebase console, project silver-penis-tuppen, Firestore Database, Rules):

```
function desk() { return request.auth != null && exists(/databases/$(database)/documents/admins/$(request.auth.uid)); }
match /admins/{uid} { allow get: if request.auth != null && request.auth.uid == uid; }
match /volunteers_new/{uid} {
  allow read: if desk() || (request.auth != null && request.auth.uid == uid);
  allow create, update: if request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['img', 'c', 'at']) && request.resource.data.keys().hasAll(['img', 'c', 'at'])
    && request.resource.data.img is string && request.resource.data.img.size() > 1000 && request.resource.data.img.size() < 200000
    && request.resource.data.c is string && request.resource.data.c.size() <= 2
    && request.resource.data.at == request.time;
  allow delete: if desk() || (request.auth != null && request.auth.uid == uid);
}
match /volunteers/{uid} {
  allow read: if request.auth != null;
  allow create, update: if desk();
  allow delete: if desk() || (request.auth != null && request.auth.uid == uid);
}
match /signals/volunteers {
  allow get: if true;
  allow create, update: if request.auth != null
    && request.resource.data.keys().hasOnly(['at']) && request.resource.data.at == request.time
    && (getAfter(/databases/$(database)/documents/volunteers_new/$(request.auth.uid)).data.at == request.time
      || getAfter(/databases/$(database)/documents/volunteer_reporters/$(request.auth.uid)).data.at == request.time);
}
match /volunteer_reports/{id} {
  allow read, delete: if desk();
  allow create, update: if request.auth != null && id == request.resource.data.t + '_' + request.auth.uid
    && request.resource.data.keys().hasOnly(['t', 'why', 'at']) && request.resource.data.at == request.time
    && request.resource.data.why in ['rule', 'no', 'young', 'person']
    && exists(/databases/$(database)/documents/volunteers/$(request.resource.data.t));
}
match /volunteer_reporters/{uid} {
  allow create, update: if request.auth != null && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['t', 'at']) && request.resource.data.at == request.time
    && getAfter(/databases/$(database)/documents/volunteer_reports/$(request.resource.data.t + '_' + uid)).data.at == request.time;
}
```

The rules above are the ones in the database since 26 December 2026, when the ones for reports were added. The gallery has been open since the day before. (`door` in `volunteers.js` can fold the card away until the database answers; nothing uses it now.)

What became of your picture: a picture that is turned down or taken down is deleted, so the database has nothing to say about it. The phone remembers what it saw last (`sp-vol-in`: waiting or hung, and whose), and when it is gone the card says so in one kind line until the visitor presses Noted. It is said only when it is known: the same visitor as then, looked at twice, and never when the database could not be reached. The card stands far down the page, so an answer that has not been seen puts a dot on Your box in the app and a button at the top of the website (`opt.news`, and `answer()` goes to it). For that the page looks once when it opens, only on a phone that has handed in a picture. `n: 1` in `sp-vol-in` means hung but not seen yet, `o: 1` means that the visitor has seen that it is gone.

Report and hide: every picture on the wall except the staff's has "Report or hide". A report goes to `volunteer_reports` (one for each visitor and volunteer, readable only at the desk), shows at the top of `desk.html` with "Take it down" and "Leave it up", and rings the same bell as a new picture, so the email about a waiting photo can also mean a report. Hiding is kept on the visitor's own phone (`sp-vol-hid`). The gallery rules are the list `rules` in `volunteers.js`, in both languages, and must be ticked before anything is handed in. Google Play asks for all of this.

`signals/volunteers` is the bell: only the time of the newest picture or report handed in. Anybody can read it, and it can only be rung by handing in a picture, or a report, in the same breath. A scheduled check reads it to tell the band that somebody is waiting at the desk.

`.github/workflows/volunteer-photo.yml` is set to read it every five minutes and comments on one locked issue, "Tuppen is guarding the volunteer photos", and GitHub emails the owner. GitHub runs free timers late: the first real email took about half an hour, so do not promise anybody five minutes. The email says "photo" for a report too. The issue remembers the last time in a hidden line, so do not delete it or change its title. To stop the emails: Actions, Volunteer photo, the three dots, Disable workflow.

Somebody gets a key to the desk when a document is added by hand in the collection `admins`, with the code shown on `desk.html` as its document ID.

## Radio Tuppen

`radio.js` is a station run off the clock. There is no stream and no server: every phone works out the same running order from the time (`find`), and fetches the songs from `media/` itself. That is why everybody hears the same second, why it costs nothing, and why it cannot go off the air. Its own address is `radio/` (Swedish preview: `sv/radio/`).

- The order is made in rounds: every song once, and one word each about Rikko, Sinret, the box and Tuppen, dealt again each time.
- A new song: a line at the end of `ALL` with the time it joins (an hour or more from now, so that everybody has the new version by then), where it begins and ends in `CUE`, how loud it is in `LUFS`, and the `.mp3` (160 kbit/s; Mind Slop, which is 34 minutes long, has 128) and `.jpg` in `media/`. It is the first thing heard after the song that is on the air at that time. **Never change or remove a line that is there**, or everybody's order jumps. A song that is to leave gets a fifth value, the time it goes. `tests/radio-test.js` stops anything else.
- A new word: five about each now, twelve seconds each, in `media/air/`. Always one more about all four at once. They are made by `mix.py`, kept with the band's film files. No name of the band is said in them, so that the Google version can use them. A new word changes the order from the day it is live, for those who have the new version.
- **The show** (from the time in `SHOW`): after every song there is one main thing (a word about one of the four, an advertisement, news, a caller, the Institute, or a bulletin), and then one more advertisement, the station's name sung, or a word about the song that comes. The voices are in `media/air/`, 96 kbit/s, and what they say in both languages in `media/air/words.json`. All of a kind are equally long (`LONG`), because every round must be. Every one of a kind is heard before any is heard again: the advertisements last about five hours.
- A new advertisement or the like: the next number of its kind, the same length as the others, its lines in `words.json` (raise `WV`), and the number in `TALK`. That changes the order for those who have the new version, so do it seldom and many at a time. The words before a song are `l-<song>-1` and `-2`, and the song's name in `LINKED`. A song without them gets the station's name instead. They are made by `script.py`, `tts.py`, `beds.py` and `comp.py`, kept with the band's film files: computer voices, and music made from numbers.
- **The podcast** (from the time in `CAST`): *Mystery or Myth?*, eight parts of exactly fifteen minutes, `media/air/e1.mp3` to `e8.mp3` (80 kbit/s). A part comes after every third song and now and then after the fifth, in the order of the story. `stops()` works out the threes and fives for any number of songs, so new songs need nothing done here. What is said, with the time of each line and in both languages, is in `e1.json` to `e8.json` (raise `WV` if they change); the card shows it as subtitles. The picture is `media/mystery.jpg`.
- From `CAST` there is also a segue between all songs: one voice leaves something behind (`o-<song>-1` and `-2`, 6.5 seconds, held over the song's last chord) and another takes it along into the next (`l-<song>-N`, 7.5 seconds, the next song's first chord backwards). Any leaving line fits any arriving line, so keep it so. Between them there may be an advertisement or the like, or one of the notices `m01` to `m12` (14 seconds), which carry the podcast's story on. A song that is left without lines of its own gets `o-any-N`, and one that is entered without gets the station's name. Lines for a new song: make the files, put the words in `words.json`, and add the song to `LINKED2`.
- The podcast says the band's whole name in every part. The Google and itch.io versions must leave `e1` to `e8` out.
- Read "The podcast" in `LORE.md` before writing anything for it. The scripts, the voices and the code that made them are kept with the band's film files.
- The show is made up. No real shops, brands, people or emergency sounds, and nothing about health.
- What has been heard is kept on the visitor's phone (`sp-air`), so each song is fetched once, and the station works without the internet when all of it has been heard. If a song's file is changed under the same name, raise `AV` in `radio.js`.
- A phone with the wrong time is put right by the time our own host gives with every answer (`setClock`).
- In the list of songs only the round play button starts a song. The line under it never does. It moves the song that is picked, by a tap or drawn sideways, and a finger that scrolls past it moves nothing (`finger` in `radio.js`). The browser's own slider is left to the keys and the screen reader: it takes every touch, also from a page being scrolled.
- A song picked in the list plays from the start. Afterwards, or on LIVE, the station comes back.
- "Listen on TuneIn" under the station card, on the website, in the app and at `radio/`, is one line, `TUNEIN` in `radio.js`. If TuneIn takes the station down, make it `''` and the link is gone from all three. The page at TuneIn has the band's whole name, so the Google and itch.io versions must have `''` too. A press on it turns our own radio off. It is a text link on purpose: no logo of theirs.
- GitHub asks for no more than 100 GB a month from a site. The whole station is about 397 MB (46 songs with covers 279 MB, the podcast 72 MB, the segues 18 MB and the other voices 28 MB, and a round is about seven hours and 40 minutes), once for each listener, so about 250 new listeners a month who hear all of it. An hour of listening is 40 to 70 MB however many songs there are. If it grows much more, think again.
- `stand-tall` was handed in twice, the other time as "The Penis": the same recording in a thinner mix. It is on the air once. `life-play-along` is silent for seven seconds in the middle. That is how the tape is. `tonal-dump` was handed in again as "@BOBBYO1967": an older, shorter mix, not used. `downward-dog` came as a file named only 1560496121559: the title is in its own tags. `boring-song` is very quiet for its first ten seconds, so on the air it begins nine seconds in. `aural-sax` is silent for two seconds just before its last sound. `big-beats` left the air on 30 December 2026 at 06:15 UTC and `big-beats-heavenly`, the band's own remaster, took its place at the same time, under the name "Big Ass Beats (heavenly remaster)". Its segues are copies of the old song's. The old file stays, because the order before that time still asks for it.
- An id in `ALL` has letters and hyphens only: the program that makes the segues reads no digits.

## New Year

`nyar.js` is the New Year look on the website and in the app, every year from 30 December to 6 January by the visitor's own clock. Nobody has to switch it on or off. **In 2027 it ended when 1 January did**, because the band asked for it (1 January 2027). That year alone is the exception: it is in `LAST` in `nyar.js` and in the line in the head of each page. From 30 December 2027 it is back with its usual dates. Christmas (snow and lights on the website) now runs from 1 to 29 December and does not come back in January, whenever the New Year look ends.

- The line in the head of each page puts `ny` on `<html>`, and `ny-new` from midnight. The colours hang on those two classes, in each page's own styles. The same dates are in `on()` in `nyar.js`, so change both. `nyar-test.js` checks that they agree, and that the line is the same in both pages.
- `#ny` is the jetty with the clock. Each `data-ny="..."` is a Swedish tradition: `walk`, `tin`, `vows`, `sofa`, and on the website `bells`. Outside the eight days they are empty and take no room, so leave them where they are.
- On the app's Home the jetty makes the page longer than it should be. It may, for eight days.
- The traditions are real. What was looked up, and what is ours, is in "The turn of the year" in `LORE.md`. A new one: the words in both languages in `T`, a picture in `SC`, and a place in the pages.
- The fireworks are square on purpose, and every thirteenth is round. They are still pictures moved with `transform` and `opacity`. They swell and fade and never flash, for the sake of people who are sensitive to it: keep it so. With less motion they stand still.
- At midnight the count lies over the page, and a finger goes straight through it. It stays away from a game, the camera, a quiz, a film, the round and anybody who is writing (`busy`). In the app it shows on Home only; the other tabs get a line of text. The bells are silent while the radio plays.
- A page left open from before the eight days, or from before they ended, is opened again when somebody comes back to it (`turn`), because phones keep the app open for days. Not in the middle of anything, not over the radio and not without a signal.
- To see another day, change the clock of the page and not the code: a try-out page puts its own `Date` in the head, before everything else.

## The premiere of Mind Slop

The card on the website and on the app's Home, the line on the radio's own page and the news item were taken down on 1 January 2027, because the band asked for it. To see how they were made, or to use them for another premiere: `slop.js` in commit 795588a. The song stays on the radio and in the lists.

- On the radio the film had eight notices, on 31 December 2026 only, `m91` to `m98` in `media/air/`. `PREMIERE` in `radio.js` puts each of them in the place of one ordinary bit that comes once between `EVE` and `TILL`, and is exactly as long. So the order stays as it is, to the second, and the stream needs no new build. The stream itself plays the ordinary bits.
- This is the way to put any short notice on the air for a day. `radio-test.js` checks that nothing moves.

## Test pilots for Google Play

`testers.js` is the card that asks people to join the closed test, on the app's Home and on the website. It stays away until both addresses in `JOIN` are filled in, and nobody is asked before the band has said yes to it. The top of the file says how the Google group must be set.

## Rikko, Sinret, the box and Tuppen

`app/band.js` is shared by the website and the app. It lives in `app/` because the Google version takes that folder whole. The pictures in `app/img/band/` are loose parts (three bodies and one head each) made by `sprites.py`, kept with the band's film files. The four get equal room. Tuppen is the accidental star: he turns up, he is never announced. He and the box never speak.
