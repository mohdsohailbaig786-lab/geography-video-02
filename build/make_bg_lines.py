"""Builds the background video from scenes.json 'line_visuals': one visual per spoken line or line group.
NASA visuals are trimmed from public-domain NASA clips (each file used once); motion-graphic visuals come from
mg_templates.py. Visuals are concatenated in order into one video of exactly TOTAL_FR frames. No audio.
Usage: python3 make_bg_lines.py <scenes.json> <visuals work dir> <out bg.mp4> [workers]"""
import concurrent.futures as cf
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from mg_templates import render_mg  # noqa: E402

SCN, WORK, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
WORKERS = int(sys.argv[4]) if len(sys.argv) > 4 else 3
CLIPS = '/workspace/agent/work/geo-collect/nasa'
ARAB = os.path.join(HERE, '..', 'assets', 'reused', 'arabia-video')
VF = ('scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1,fps=30,'
      'eq=brightness=-0.06:saturation=0.85')
TOTAL_FR = 18569

spec = json.load(open(SCN, encoding='utf-8'))
vis = spec['line_visuals']
assert sum(v['frames'] for v in vis) == TOTAL_FR, 'frame total does not match the audio length'
os.makedirs(WORK, exist_ok=True)


def job(v):
    out = os.path.join(WORK, f"v{v['n']:03d}.mp4")
    if v['src'] == 'mg':
        render_mg(v['template'], v['seed'], v['palette'], v['frames'], out)
    else:
        name = v['file']
        src = os.path.join(ARAB, name) if name.endswith('.webm') else os.path.join(CLIPS, name)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(v['in_s']), '-i', src,
                        '-frames:v', str(v['frames']), '-vf', VF, '-an', '-c:v', 'libx264',
                        '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', out], check=True)
    return out


with cf.ProcessPoolExecutor(max_workers=WORKERS) as ex:
    parts = list(ex.map(job, vis))

lst = os.path.join(WORK, 'list.txt')
with open(lst, 'w') as fh:
    fh.write(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', OUT],
               check=True)
got = subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0',
                      '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', OUT],
                     capture_output=True, text=True, check=True).stdout.strip()
print('background written', OUT, 'frames', got)
if int(got) != TOTAL_FR:
    raise SystemExit('frame count mismatch: ' + got)
