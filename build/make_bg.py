"""Builds the background video: each scene's NASA clip trimmed (and looped if short),
scaled to 1920x1080 at 30 fps, then concatenated. No audio in this file.
Usage: python3 make_bg.py <scenes.json> <clips dir> <out.mp4> [work dir]"""
import json, os, subprocess, sys
SCN, CLIPS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
WORK = sys.argv[4] if len(sys.argv) > 4 else os.path.dirname(OUT)
spec = json.load(open(SCN))
parts = []
for s in spec["scenes"]:
    dur = s["end"] - s["start"]
    if s["kind"] == "end_card":
        dur = s["end"] - s["start"]
    clip = s.get("clip")
    if not clip:
        raise SystemExit("scene without clip: " + s["id"])
    src = os.path.join(CLIPS, clip["nasa_id"] + ".mp4")
    if not os.path.exists(src):
        raise SystemExit("missing clip " + src)
    seg = os.path.join(WORK, f"bg_{s['id']}.mp4")
    vf = "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1,fps=30,eq=brightness=-0.06:saturation=0.85"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-stream_loop", "-1", "-ss", str(clip.get("in_s", 0)), "-i", src,
                    "-t", f"{dur:.3f}", "-vf", vf, "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", seg], check=True)
    parts.append(seg)
lst = os.path.join(WORK, "bg_list.txt")
open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", OUT], check=True)
print("background written", OUT)
