# Assets inventory

Counts as of the collection step.

## 1. Motion graphics found in the owner's repos (reused code, copied with origin notes)

Copied under `assets/reused/`. The original repos were read only and were not changed.

| Source repo | Items | Notes |
|---|---|---|
| motion-graphics-premium | 100 canvas tiles | arabic 10, captions 15, counters 10, kinetic text 25, lower thirds 15, speaker badges 10, title reveals 15 (`library.js`, `library.css`) |
| motion-graphics-showcase | 95 tile definitions | shapes, particles, backgrounds and more (`library-tiles-a..d.js`, `library-helpers.js`, `library.js`) |
| map-motion-studio | 1 studio file | map animation code (`studio.js`) |
| neel-sagar-maps | 4 pages (part 1 copied) | animated invented-landmass map effects (`maps-part-1.html`) |
| neel-sagar-cinematic-maps | 3 pages | cinematic map tile effects (not copied yet) |
| arabia-video | 3 clips + D3 map film | ISS clips and Natural Earth map player (`reused/arabia-video/`) |

Total owner-repo motion items found: about 195 (100 + 95), plus map pages.

## 2. NASA clips

- 18 NASA medium MP4s (1280x720, about 35 minutes in total), listed in `assets/nasa-manifest/clips.json`. Not stored in this repo (about 594 MB); `assets/nasa-manifest/fetch.sh` downloads them.
- 3 ISS clips from Wikimedia Commons (720x480 WebM, public domain NASA), stored in `assets/reused/arabia-video/`.
- Total NASA clips collected: 21.
- Desert-specific NASA video was thin: no usable NASA clips found for Namib, Atacama, Thar, Gobi, Kalahari, Siwa, Simpson or Rub al Khali. These gaps will be covered with new motion graphics (see below), and the gaps are listed in NOTES.md.

## 3. Fonts and data

- Noto Sans Devanagari (weights 400 and 700, Devanagari and Latin subsets) and the OFL licence, from @fontsource.
- world-atlas countries-110m, countries-50m and land-110m (topojson), with the licence.
- d3 v7 and topojson-client v3 (minified), with licences.

## 4. New motion graphics to create (not found in the repos)

- Dune wave lines that move (barchan and star dune shapes drawn in motion)
- Sand grain drift particles
- Rotating globe with a map zoom to each place
- Numbered yellow title cards with a wipe
- Word-by-word Devanagari caption box
- Speaker badges (Rihan, Zoya)
- Counters for numbers in the script
- Hook and recap panels, quiz cards, end card with a subscribe prompt

## 5. Not used

- Stills from arabia-video (static images are not allowed in the video).
- Wikimedia Commons Sahara dust clips in the search files: licence not yet checked, so not used.
