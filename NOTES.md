# Notes: facts to check and items not done

## Facts to verify before the final video (flagged in the script)
1. UN 2024 dry-land figure (script around 101 to 102 s): the wording in the transcript is unclear. The number is not shown on screen until checked against the UN report.
2. Thar Desert "about two-thirds in India" (around 496 to 512 s): doubtful. Check against a source before keeping the figure.
3. Kalahari "half dry" (around 114 to 122 s recap): doubtful. Check before keeping.
4. "Average about 38 degrees in many deserts" (around 67 s): vague. Needs a source with the definition of average.
5. Vostok -89 degrees C in 1983 (around 24 s): widely reported Antarctic record, to confirm against WMO or NSIDC.
6. Siwa about 200 springs (around 45 to 53 s): widely cited, to confirm.
7. Namib dunes over 300 m (around 0 s): widely cited, to confirm.
8. Atacama about 1 lakh sq km and average rainfall about 15 mm (around 4 to 6 s): approximate, to confirm.
9. Antarctica about 14 million sq km (around 22 s): consistent with common figures.
10. Camel hump stores fat, not water (around 55 to 61 s): well established.

## Audio
- Transcript gaps: 146.5 to 176.7 s (no speech in transcript, 30 s), and empty segments at 298.1 to 312 s and 448.4 to 461.7 s. Listen to these parts before the final edit.

## Not done yet (to be reported at the end)
- NASA clips for Namib, Atacama, Thar, Gobi, Kalahari, Siwa, Simpson and Rub al Khali were not found. New motion graphics are used instead.
- Word-level caption timing is not in the transcript. Word timing will be an estimate inside each segment.

## Checked on 2026-11-29 (web search, standard sources)
- Vostok -89.2 C on 21 July 1983: WMO lists this as the lowest recorded temperature. Shown on screen as "-89" (rounded). Source: https://wmo.int/asu-map?map=Temp_020
- Siwa about 200 springs: Britannica and Wikipedia say about 200; other outlets say 226 to 230. Shown as "about 200". Sources: https://www.britannica.com/place/Siwa-Oasis , https://egyptiangeographic.com/en/news/show/312
- Atacama about 1 lakh sq km (core desert about 105,000 sq km; wider definitions up to 140,000) and about 15 mm average rainfall (Guinness gives 10 to 15 mm; some places under 1 mm). Shown as "about". Sources: https://en.wikipedia.org/wiki/Atacama_Desert , https://www.guinnessworldrecords.com/world-records/577412-driest-desert
- Antarctica about 14 million sq km: Guinness and Britannica (ice sheet basis, 13.96 million); other sources 14.2 million. Shown as "about 1,40,00,000 sq km" (14 million; an earlier draft wrongly said 14 crore). Sources: https://www.guinnessworldrecords.com/world-records/largest-desert-cold- , https://britannica.com/topic/worlds-largest-deserts-2225895
- Namib dunes over 300 m: Wikipedia says several dunes in the Sossusvlei area exceed 300 m; NASA Earth Observatory gives Big Daddy 325 m. Spoken in the audio only. Source: https://earthobservatory.nasa.gov/images/149130/namib-sand-sea
- REMOVED from screen: "38 degrees average in many deserts" (no source checked). The audio still says it. Re-add only after a source with a definition of "average" is found.
- Still not checked: the UN dry-land figure (not on screen), Thar two-thirds in India (not on screen), Kalahari half dry (not on screen), camel hump fat (well established, not on screen as a number).

## Final build (2026-11-29)
- Full video: 1920x1080, 30 fps, 618.97 s, mixed audio at about -15.7 LUFS (peak -3.1 dBFS). No black gaps or frozen frames found by the checks run.
- Speaker names (Rihan and Zoya) are estimated from voice pitch, not confirmed. Check the badges on the video.
- Caption word timing is an estimate inside each transcript segment.
- Hook map is a flat map of Africa, not the intended spinning globe. Not fixed.
- The hook's NASA clip had a burnt-in name credit, hidden with a dark band. Other clips were not checked for burnt-in text.
- Desert clips for Namib, Atacama, Thar, Gobi, Kalahari, Siwa, Simpson and Rub al Khali were not found in NASA search. Motion graphics are used instead.
- Facts still unchecked: UN dry-land figure, Thar two-thirds in India, Kalahari half dry, camel hump fat as a number.
- End card uses the [CHANNEL NAME] placeholder; replace before publishing.

## Re-cut: line-by-line visuals (2026-11-29)
Repeats before and after:
- Before: the old scene list (16 scenes, one clip each) had no clip used twice in the list, but each clip was held for a whole scene (30 to 60 s). Repeats inside the old render were not measured at line level, because the old line-level plan was not kept.
- After: 139 caption lines, each with its own visual (18,569 frames at 30 fps). 19 NASA clips, each used once (0 repeated NASA clips, max 1 use). 120 generated motion-graphic visuals, each with its own seed, so no two are the same.

Clip plan (line by line):
- Each caption line gets one visual, picked by its topic from the line text (desert 35 lines, quiz 25, ice 18, rain 15, map 14, sea 7, drought 5, dust 4, plant 2, animal 2, temperature 2, no topic 9).
- NASA footage is used only where a clip fits the topic, at most once.
- Everything else is a generated motion graphic (charts, maps, quiz cards, drops, dust) with a unique seed.
- Build scripts: build/line_plan.py (plan), build/make_bg_lines.py (per-line clips), build/mg_templates.py (motion graphics). The plan is stored in scenes.json under line_visuals.

Known limits:
- Topic matching uses keywords, so some visuals are loose matches. Quiz cards are generic graphics.
- Some transcript lines repeat in the script; those lines get their own visual each time.
- The background was re-encoded once after a copy-join gave two wrong clips (around 52 to 59 s). Chunks were re-rendered after that fix. Checks: all 21 chunks decode cleanly, frame count 18,569, no black frames found.
