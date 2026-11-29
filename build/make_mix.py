"""Extra sound effects (ticks on counters and list items, chimes on quiz answers, swooshes on map zooms)
and the final audio mix: speech (level change only, -16 LUFS) + music bed ducked under speech + SFX, limited.
Usage: python3 make_mix.py <scenes.json> <speech.wav> <bed.wav> <out.wav> <duration seconds>"""
import json, subprocess, sys
import numpy as np
SCN, SPEECH, BED, OUT, DUR = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], float(sys.argv[5])
SR = 44100
N = int(DUR * SR)
spec = json.load(open(SCN))
ticks, chimes, swooshes = [], [], []
for s in spec["scenes"]:
    if s.get("map"):
        swooshes.append(s["start"] + 0.1)
    for c in s.get("counters", []):
        ticks.append(c["at"])
    if s.get("fat_bar"):
        ticks.append(s["fat_bar"]["at"])
    for d in s.get("dune_types", []):
        ticks.append(d["at"])
    for c in s.get("causes", []):
        ticks.append(c["at"])
    for it in s.get("items", []):
        if "q_at" in it:
            ticks.append(it["q_at"]); chimes.append(it["a_at"])
        else:
            ticks.append(it["at"])
sfx = np.zeros((N, 2))
rng = np.random.default_rng(11)
def add(at, sig):
    a = int(at * SR)
    if a >= N:
        return
    b = min(N, a + len(sig))
    sfx[a:b] += sig[:b - a, None]
def tick(amp=0.10):
    n = int(0.08 * SR); tt = np.arange(n) / SR
    return amp * np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 90)
def chime(amp=0.09):
    n = int(0.9 * SR); tt = np.arange(n) / SR
    return amp * (np.sin(2 * np.pi * 1046.5 * tt) + 0.6 * np.sin(2 * np.pi * 1568 * tt)) * np.exp(-tt * 5)
def swoosh(amp=0.16):
    n = int(0.9 * SR); noise = rng.standard_normal(n)
    k = np.convolve(noise, np.ones(48) / 48, mode="same")
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    return amp * k * env / (np.max(np.abs(k)) + 1e-9)
for t in ticks: add(t, tick())
for t in chimes: add(t, chime())
for t in swooshes: add(t, swoosh())
raw = OUT + ".sfx.raw"
sfx.astype(np.float32).tofile(raw)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", raw, "-f", "wav", OUT + ".sfx.wav"], check=True)
print("sfx events:", len(ticks), "ticks,", len(chimes), "chimes,", len(swooshes), "swooshes")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SPEECH, "-i", BED, "-i", OUT + ".sfx.wav",
    "-filter_complex", "[0:a]apad,asplit=2[s1][s2];[1:a][s1]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[bd];[s2][bd][2:a]amix=inputs=3:normalize=0,alimiter=limit=0.95[a]",
    "-map", "[a]", "-t", str(DUR), "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", OUT], check=True)
print("final audio mix written", OUT)
