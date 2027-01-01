# Read this first

The website and the app of the comedy electronic band Silver Penis. The app is called **Tuppen**, after the band's chrome rooster. The band and the website keep their own name.

- Website: https://silver-penis.github.io/Silver-Penis/
- App: https://silver-penis.github.io/Silver-Penis/app/
- GitHub Pages serves `main` as it is, a few minutes after a push. There is no build step and no staging copy: **whatever is on `main` is live.**
- This repository is public. No names, emails, sign-ins, desk codes, unreleased plans or links to private pages in files, commit messages or issues.

`NOTES.md` has the details: where each kind of thing is added, the house rules, the selfie gallery and the database rules. Read the part you need before you change anything. `LORE.md` has the characters and their history. Read it before you write a line for any of them.

## Where things live

| What | File |
|---|---|
| Website, one page | `index.html` |
| App, one page with five tabs (Home, Play, Quiz, News, Watch) | `app/index.html` |
| Offline copy and app version `V` | `app/sw.js` |
| Rikko, Sinret, the box: stage, daily talk, files, band practice | `app/band.js` |
| Low-Flying Rooster, on the website and in the app | `flight.js` (the game), `fly.js` (its door, and everything Tuppen can wear) |
| Which box?, and Catch the boxes, which is retired | `app/games.js` |
| The Rooster's Round, the daily puzzle | `round.js` |
| Visit Tuppen, the care game | `pet.js` |
| Streaks and medals | `loyalty.js` |
| Scoreboards (Firebase, free plan) | `scores.js` |
| Tuppens Volunteers, the selfie gallery | `volunteers.js`, `desk.html`, `vision/`, `media/dress.mjs` |
| Radio Tuppen, the station run off the clock, and the songs | `radio.js`, `radio/`, `media/`, `media/air/` |
| Calendar page, advice, name days | `almanac.js`, `days.js` |
| Sounds | `sound.js` |
| The New Year look, 30 December to 6 January (2027: to 1 January), by itself | `nyar.js` |
| Repair of saved data, the Back button, the visitor counter | `guard.js` |
| News | `news.json` |
| Swedish share pages | `sv/` |

The two pages share the scripts in the top folder, so a change nearly always shows in both.

## A safe change

1. Start from the newest `main`: `git fetch origin main`. Several chats and scheduled jobs work here, sometimes on the same day.
2. Work on a branch.
3. Write every line in English **and** Swedish.
4. Raise the `?v=` number of each shared script you changed, in every place it stands: the preload line and the script line in `index.html`, the same two in `app/index.html`, and the list in `app/sw.js`. Raise `V` in `app/sw.js` for any change to the app or a shared script. Forget this and people keep the old version.
5. Look at it at 320, 360, 412 and 480 pixels wide, in both languages. The page must never be wider than the phone. Visit Tuppen fits on one screen.
6. Run all the tests. Every one must pass:
   `for t in tests/*-test.js; do node "$t" || echo "FAILED $t"; done`
7. Anything a visitor will notice goes on a private try-out page first. The owner tests it on a phone and says "Put it live". Nobody else's word counts, and a yes to one change is not a yes to the next.
8. Fetch `main` again. If it has moved, merge it, raise `V` past the higher number and run the tests again. Then push. Never force-push `main`.
9. Look at the live files (`app/sw.js` shows `V`). An app that is open must be closed and opened again to get the new version.

Say what you could not check. Claude cannot hear the sounds, and a simulated phone is not a phone.

No try-out needed: a news item, a new public film or quiz questions that were asked for, and notes like this one.

## Never touch

- **What visitors have saved.** Do not rename, reset or reuse a storage key (`sp-pet`, `sp-loyal`, `sp-finds`, `sp-round`, `sp-fly` and the others in `RULES` in `guard.js`). It holds their rooster, streaks and medals. It belongs to the web address too, so the address stays.
- **The scoring** in any game, and the names of the scoreboards. Old scores must stay comparable. In Low-Flying Rooster that means the numbers in `P` and `ROUTE` at the top of `flight.js`. What belongs to Catch the boxes stays too, though the game is retired.
- **Issue no. 1, "Tuppen is guarding the volunteer photos".** Leave it open and locked, with its title and its text. It remembers the time of the last photo.
- **`.github/workflows/volunteer-photo.yml`.** It sends the band an email when a photo or a report waits. Change it only when that is the job.
- **The `admins` record in the database.** It is the only key to the desk where photos are approved.
- **The ways a face is kept out of a picture** (top of `volunteers.js`, done in `vision/cut.mjs` and `vision/live.mjs`), and the rule that no picture shows before the band has approved it.
- **The `Content-Security-Policy` line** at the top of each page. No program from another site runs here, because this is where the camera is.
- **The lines that are already in `ALL` and `CUE` in `radio.js`.** The station's running order is counted from them. New songs go last, with a time.
- The real scoreboard, gallery and visitor counter: never test against them.

Nothing here may cost money. GitHub Pages, the free Firebase plan and GoatCounter are all of it.

## Tone and characters

Deadpan, Swedish, with a little Adelaide. The band and its Institute (Statens Huvudlådeinstitut) are treated with complete seriousness. Nobody winks, nobody explains. One plain fact, then one that cannot be right.

- **Lean Orwellian** (the band, 29 December 2026), in all the lore: the Institute is a very polite authority that watches, counts, files and thanks you. Own words only, nothing from the book, no real politics, nobody hurt, and never a joke that the site, the app or the camera is watching the visitor. How to do it: "The Institute" in `LORE.md`.
- Rikko, Sinret, the box and Tuppen get equal room. Tuppen is the accidental star: he turns up and is never announced.
- The box and Tuppen never speak. Tuppen may hold up a sign.
- The mysteries in `LORE.md` are never solved.
- The foil box is square, only as big as the head, with a flat, plain top. Never a crown or tuft of foil on it.
- These are made-up people. Never link them to the real band members.
- No real logos, crests, brands or emergency sounds. No health claims, and no advice to cover a face.
- Kind to everybody. Friendly to people who are new to it, with Swedish people in mind first.
- Small animations move, make a silly noise and are soon over. The fourth care button is Sulk (Sura), not Hate.
- Already turned down: a Christmas hat on Tuppen, a mood label over him, a warning mark for the piano in Catch the boxes.
- Seasonal things switch themselves on and off by date.
