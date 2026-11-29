"""Music bed (generated), whoosh and hit sound effects, and the final audio mix.
Speech is not cut or re-timed; it only gets a loudness level change (loudnorm to -16 LUFS).
Usage: python3 make_audio.py <source mp3> <scenes.json> <out.wav> <duration seconds>"""
import json, subprocess, sys
import numpy as np
SRC, SCN, OUT, DUR = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
SR = 44100
spec = json.load(open(SCN))
boundaries = [s["start"] for s in spec["scenes"][1:]]
numbered = [s["start"] for s in spec["scenes"] if s.get("number")]
N = int(DUR * SR)
t = np.arange(N) / SR
def tone(f, amp):
    return amp * (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.004 * t))
chords = [[146.8, 174.6, 220.0], [116.5, 146.8, 174.6], [87.3, 110.0, 130.8], [130.8, 164.8, 196.0]]
bed = np.zeros(N)
step = 8.0
for i in range(int(DUR / step) + 1):
    c = chords[i % len(chords)]
    a, b = int(i * step * SR), min(N, int((i + 1) * step * SR))
    if a >= N: break
    seg = np.zeros(b - a)
    tt = np.arange(b - a) / SR
    env = np.minimum(1, tt / 1.5) * np.minimum(1, (step - tt) / 1.5 + 0.0)
    env = np.clip(env, 0, 1)
    for f in c:
        seg += 0.25 * np.sin(2 * np.pi * f * tt) + 0.12 * np.sin(2 * np.pi * f * 1.003 * tt)
    seg += 0.35 * np.sin(2 * np.pi * c[0] / 2 * tt)
    bed[a:b] += seg * env
lfo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.05 * t)
bed *= lfo
rng = np.random.default_rng(7)
def whoosh(at, dur=0.6):
    a = int(at * SR); n = int(dur * SR)
    if a + n > N: return
    noise = rng.standard_normal(n)
    k = np.convolve(noise, np.ones(64) / 64, mode="same")
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    bed[a:a + n] += 0.35 * k * env / (np.max(np.abs(k)) + 1e-9)
def hit(at):
    a = int(at * SR); n = int(0.6 * SR)
    if a + n > N: return
    tt = np.arange(n) / SR
    bed[a:a + n] += 0.5 * np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 9)
for b in boundaries: whoosh(b - 0.3)
for b in numbered: hit(b)
fade = int(3 * SR)
bed[-fade:] *= np.linspace(1, 0, fade)
rms = np.sqrt(np.mean(bed ** 2))
target = 10 ** (-22 / 20)
bed *= target / (rms + 1e-9)
st = np.stack([bed, bed * 0.98], 1).astype(np.float32)
bed_path = OUT + ".bed.raw"
st.tofile(bed_path)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", bed_path, "-f", "wav", OUT + ".bed.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-af", f"loudnorm=I=-16:TP=-1.5:LRA=11,apad=whole_len={N}", "-ar", str(SR), "-ac", "2", "-t", str(DUR), OUT + ".speech.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT + ".bed.wav", "-i", OUT + ".speech.wav",
    "-filter_complex", "[1:a]asplit=2[s1][s2];[0:a][s1]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[bd];[s2][bd]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]",
    "-map", "[a]", "-t", str(DUR), "-ar", str(SR), "-ac", "2", OUT], check=True)
print("audio mix written", OUT)
