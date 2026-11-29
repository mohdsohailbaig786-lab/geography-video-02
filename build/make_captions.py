"""Builds captions.json from the Groq transcript (segments) and the voice-pitch speaker groups.
Word timing is approximate: each segment's time is split across its words by character length.
Input: assets/transcript/groq-verbose.json and f0.json (speaker group per segment)."""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
segs = json.load(open(os.path.join(R, "assets/transcript/groq-verbose.json")))["segments"]
f0 = {o["id"]: o for o in json.load(open(os.path.join(R, "assets/transcript/f0.json")))}
out = []
for s in segs:
    words = s["text"].strip().split()
    if not words:
        continue
    dur = max(0.05, s["end"] - s["start"])
    total = sum(len(w) for w in words)
    t = s["start"]
    ws = []
    for w in words:
        d = dur * len(w) / total
        ws.append({"t": w, "s": round(t, 3), "e": round(t + d, 3)})
        t += d
    g = f0.get(s["id"], {}).get("g", 0)
    out.append({"id": s["id"], "start": round(s["start"], 3), "end": round(s["end"], 3), "speaker": g, "words": ws})
json.dump(out, open(os.path.join(R, "build/captions.json"), "w"), ensure_ascii=False)
print("captions", len(out))
