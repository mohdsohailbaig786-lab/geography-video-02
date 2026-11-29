"""Builds the line-by-line visual plan and writes it to scenes.json as 'line_visuals'.
Each spoken transcript line (or a short group of lines) gets its own visual.
Every NASA clip is used at most once; every motion-graphic visual has its own seed.
Usage: python3 line_plan.py <segments.txt> <scenes.json> <nasa clips dir> <arabia webm dir>"""
import json, math, re, subprocess, sys

SEG, SCN, CLIPS, ARAB = sys.argv[1:5]
FPS = 30
TOTAL_FR = 18569  # 618.966667 s at 30 fps; must match the audio length
MAX_NASA_USES = 1

RULES = [
    ('quiz', r'सवाल|जवाब|क्विज|quiz|कमेंट|कॉमेंट|शेयर|सजजेशन|भेजिये|सुनने|खुदा|रिहान|जोया|शुक्रिया|एपिसोड|रीकैप|पॉडकास्ट|फेवरिट|पहला|दूसरा|तीसरा|चौथा|आखरी|आद रखिए'),
    ('ice', r'एंटार्टिका|एंटाक्टिका|अंटार्टिका|बर्फ|माइनस|ठंड|ग्लेशियर|कोल्ड|Antarc|cold'),
    ('mars', r'मार्ज|मंगल|Mars'),
    ('map', r'नक्शा|अरेबिया|एशिया|आफ्रिका|अफ्रीका|ऑस्ट्रेलिया|चिली|आंडीस|एंडीस|इजिप्ट|नामिब|गोबी|कालाहारी|रूब|थार|भारत|पाकिस्तान|अटाकामा|अठाकामा|आटकामा|अमज़ॉन|यूरप|पैसिफिक|पिसिफिक|सिवा'),
    ('desert', r'टिब|रेत|ड्यून|सैफ|स्टारडियून|टीला|रेगिस्तान|डेजर्ट'),
    ('temp', r'तापमान|गर्मी|गरम|भट्ठी|भटी|फ्रीजर|डिग्री|सूरज|धूप|गर्म'),
    ('sea', r'समुंदर|समुदर|समुद्र|समंदर|धारा|कोहरे|कोहरा'),
    ('dust', r'धूल|तूफान|हवा|हावा|हवाएं|उड़'),
    ('rain', r'बारिश|बारेश|बरसात|पानी|चश्मे|एक्विफर|मिलीमीटर|बहाव'),
    ('drought', r'सूख|बंजर|जमीन|dry|खेती|हरियाली|हर्याली'),
    ('plant', r'ओएसिस|खजूर|पौधे|पौधा|पेड़|छाया|जिन्दगी|जिंदगी|जीवन|हरी|उपते|उगते'),
    ('animal', r'ऊँट|उंट|कूबड|जानवर|जीव|गोडावन|बस्टर|छिप'),
]

PREF = {
    'ice': ['snow', 'streams', 'globe'],
    'mars': ['rings', 'globe', 'dunes'],
    'map': ['globe', 'rings', 'streams'],
    'desert': ['dunes', 'sun', 'dust'],
    'temp': ['thermo', 'sun', 'bars'],
    'dust': ['dust', 'streams', 'sun'],
    'sea': ['waves', 'streams', 'ripples'],
    'rain': ['rain', 'waves', 'ripples'],
    'drought': ['bars', 'thermo', 'dust'],
    'plant': ['plants', 'ripples', 'streams'],
    'animal': ['ripples', 'streams', 'plants'],
    'quiz': ['rings', 'globe', 'bars'],
    'none': ['globe', 'dunes', 'waves', 'rings', 'streams', 'dust', 'sun', 'plants', 'bars', 'ripples',
             'thermo', 'snow', 'rain'],
}

POOL = {
    'ice': ['GSFC_20180926_ICESat2_m12977_Antarctica.mp4', 'GSFC_20171214_ICESat2_m12809_Pre_Antarctic_Traverse.mp4',
            'GSFC_20181213_Antarctic_m13117_Snowfall.mp4', 'GSFC_20190528_ICESat2_m13206_Trav_Year2.mp4'],
    'mars': ['JPL-20220622-MARSRf-0001-Mars_Report.mp4'],
    'map': ['red-sea-orbit.webm', 'peninsula-orbit.webm', 'night-orbit.webm'],
    'desert': ['GSFC_20100909_Desert_m10641_RATS.mp4', 'GSFC_20150224_CALIPSO_m11775_Saharan_Amazon.mp4',
               'GSFC_20130523_Wadi_m11290_Saudi_Arabia.mp4'],
    'temp': ['GSFC_20160120_Temp_m12133_Graph.mp4'],
    'dust': ['GSFC_20150224_CALIPSO_m11775_Dust_Transport.mp4', 'GSFC_20150224_CALIPSO_m11775_Saharan_Dust_CloseUp.mp4',
             'GSFC_20150224_CALIPSO_m11775_Sahara_Map.mp4'],
    'sea': ['GSFC_20171113_Hurricanes_m12772_Aerosols.mp4'],
    'rain': ['GSFC_20160516_GPM_m12126_PrecipFromSpace4K.mp4'],
    'drought': ['GSFC_20150212_Drought_m11776_21st_Century_1.mp4', 'GSFC_20190701_Food_m13242_Drought.mp4'],
    'quiz': ['GSFC_20170419_EarthFleet_m12586_2017.mp4', 'jscm001441_Top_20_Earth_Images_of_2020-4kMP4.mp4'],
}


def probe(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def path_of(name):
    import os
    p = os.path.join(ARAB, name) if name.endswith('.webm') else os.path.join(CLIPS, name)
    return p


# 1. transcript pieces on the timeline (spoken lines and the silent gaps between them)
segs = []
for ln in open(SEG, encoding='utf-8'):
    m = re.match(r'\s*(\d+)\s+([\d.]+)-([\d.]+)\s*(.*)$', ln)
    if m:
        segs.append((int(m[1]), float(m[2]), float(m[3]), m[4].strip()))
TOTAL = TOTAL_FR / FPS
pieces, cur = [], 0.0
for i, s, e, t in segs:
    if s - cur > 0.2:
        pieces.append(dict(s=cur, e=s, idx=[], txt=''))
    pieces.append(dict(s=s, e=e, idx=[i], txt=t))
    cur = e
if TOTAL - cur > 0.2:
    pieces.append(dict(s=cur, e=TOTAL, idx=[], txt=''))
for k, p in enumerate(pieces):  # silent parts take the topic of their neighbours
    if not p['txt']:
        a = pieces[k - 1]['txt'] if k > 0 else ''
        b = pieces[k + 1]['txt'] if k + 1 < len(pieces) else ''
        p['txt'] = (a + ' ' + b).strip()

# 2. merge pieces shorter than 2.5 s into the next piece
merged, carry = [], None
for k, p in enumerate(pieces):
    if carry:
        p = dict(s=carry['s'], e=p['e'], idx=carry['idx'] + p['idx'], txt=(carry['txt'] + ' ' + p['txt']).strip())
        carry = None
    if p['e'] - p['s'] < 2.5 and k < len(pieces) - 1:
        carry = p
        continue
    merged.append(p)

# 3. split pieces longer than 8 s into equal visuals of at most about 6.5 s
vis = []
for p in merged:
    d = p['e'] - p['s']
    n = math.ceil(d / 6.5) if d > 8.0 else 1
    for j in range(n):
        vis.append(dict(s=p['s'] + d * j / n, e=p['s'] + d * (j + 1) / n, idx=p['idx'], txt=p['txt']))

# 4. frame boundaries (exact integers, last one = TOTAL_FR)
bounds = [round(v['s'] * FPS) for v in vis] + [TOTAL_FR]
assert bounds[0] == 0 and all(bounds[k + 1] > bounds[k] for k in range(len(vis)))

# 5. choose a topic per visual and a source
lengths = {}
for names in POOL.values():
    for nm in names:
        if nm not in lengths:
            lengths[nm] = probe(path_of(nm))

used, pointer = set(), {}
out, prev_nasa, mg_count = [], False, {}
for n, v in enumerate(vis):
    frames = bounds[n + 1] - bounds[n]
    dur = frames / FPS
    topic = 'none'
    for key, rx in RULES:
        if re.search(rx, v['txt']):
            topic = key
            break
    rec = dict(n=n, start=round(bounds[n] / FPS, 3), end=round(bounds[n + 1] / FPS, 3), frames=frames,
               topic=topic, segments=v['idx'], text=v['txt'][:160])
    chosen = None
    if topic in POOL and not prev_nasa:
        for nm in POOL[topic]:
            if nm in used or MAX_NASA_USES <= 0:
                continue
            L = lengths[nm]
            start = 0.0 if L < 30 else 10.0
            if start + dur <= L - 0.1:
                chosen = (nm, start)
                break
    if chosen:
        used.add(chosen[0])
        rec.update(src='nasa', file=chosen[0], in_s=chosen[1])
        prev_nasa = True
    else:
        prefs = PREF[topic]
        c = mg_count.get(topic, 0)
        mg_count[topic] = c + 1
        rec.update(src='mg', template=prefs[c % len(prefs)], palette=(n * 3) % 8, seed=1000 + n * 7)
        prev_nasa = False
    out.append(rec)

spec = json.load(open(SCN, encoding='utf-8'))
spec['line_visuals'] = out
with open(SCN, 'w', encoding='utf-8') as fh:
    json.dump(spec, fh, ensure_ascii=False, indent=2)
    fh.write('\n')

nasa = [r for r in out if r['src'] == 'nasa']
mgs = [r for r in out if r['src'] == 'mg']
print('visuals', len(out), 'nasa', len(nasa), 'mg', len(mgs))
print('nasa files used', sorted(set(r['file'] for r in nasa)).__len__(), 'max uses', max(
    [sum(1 for r in nasa if r['file'] == f) for f in used] or [0]))
print('mg seeds unique', len(set(r['seed'] for r in mgs)) == len(mgs))
print('total frames', sum(r['frames'] for r in out))
