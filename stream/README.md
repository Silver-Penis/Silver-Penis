# Radio Tuppen as one stream address

The station on the page is worked out from the clock. This folder sends the same station out as one endless MP3, in step with the page, for radio players that want an address.

- `cut.mjs` reads `../radio.js` and makes the stream's own copies of every sound: one volume, 48 kHz, 128 kbit/s. It changes nothing outside this folder.
- `src/worker.js` runs on Cloudflare Workers, free plan. One broadcaster reads each sound once and sends the same bytes to everybody. A listener's own connection only hands them on, because a connection on the free plan has 10 ms of computing and 50 files.
- `/listen.mp3` the stream. `/listen.m3u` the same as a list. `/now` what is on the air.

New songs or voices in `radio.js`: the stream has to be built again, or it falls out of step with the page.

Try it: `npm ci`, `npm run build`, `npm run try`, then `node check.mjs <time in ms> 60`. It starts eight listeners and compares every byte with the station.

The website and the app do not use this folder. Keep the band's name out of the address: Cloudflare allows no rude words in its free addresses.
