"""Animated motion-graphic backgrounds drawn with PIL (no copyrighted material).
Each visual is one template + palette + seed, so no two generated visuals are the same.
Usage from other scripts: render_mg(template, seed, palette, frames, out_mp4)."""
import math, random, subprocess
import numpy as np
from PIL import Image, ImageDraw

W, H, FPS = 1920, 1080, 30

PALS = [
    ((18, 30, 58), (60, 40, 90), (255, 190, 90), (255, 120, 60), (250, 230, 170)),   # dusk desert
    ((250, 200, 120), (200, 90, 40), (255, 240, 190), (120, 30, 10), (255, 255, 220)),  # hot sun
    ((8, 20, 34), (20, 60, 90), (90, 200, 255), (40, 120, 190), (200, 240, 255)),    # deep sea
    ((10, 40, 30), (30, 90, 60), (120, 230, 150), (60, 160, 100), (220, 255, 200)),  # green
    ((30, 30, 40), (70, 70, 90), (200, 200, 210), (140, 140, 160), (255, 255, 255)),  # ice
    ((40, 20, 20), (120, 40, 30), (255, 140, 60), (200, 70, 40), (255, 220, 160)),   # ember
    ((10, 10, 30), (40, 20, 70), (180, 140, 255), (90, 60, 200), (240, 230, 255)),   # night
    ((20, 50, 50), (60, 110, 100), (255, 215, 120), (200, 160, 80), (240, 255, 240)),  # teal gold
]

_base = {}


def base(pal):
    if pal not in _base:
        top, bot = PALS[pal][0], PALS[pal][1]
        a = np.linspace(0, 1, H)[:, None, None]
        c = np.array(top, float) * (1 - a) + np.array(bot, float) * a
        _base[pal] = np.repeat(c, W, axis=1).astype(np.uint8)
    return _base[pal]


def mix(c1, c2, k):
    k = min(1.0, max(0.0, k))
    return tuple(int(c1[i] * (1 - k) + c2[i] * k) for i in range(3))


def t_dunes(rnd, P):
    layers = []
    for k in range(5):
        layers.append(dict(amp=rnd.uniform(30, 110), fr=rnd.uniform(0.6, 2.2) * 2 * math.pi / W,
                           ph=rnd.uniform(0, 6.28), y=H * (0.38 + 0.13 * k),
                           sp=rnd.uniform(40, 140) * (1 if rnd.random() < 0.7 else -1),
                           col=mix(P[2], P[3], k / 4.0)))

    def f(t, d):
        for L in layers:
            pts = [(x, L['y'] - L['amp'] * math.sin(L['fr'] * (x + L['sp'] * t) + L['ph']))
                   for x in range(-20, W + 40, 20)]
            d.polygon(pts + [(W + 40, H), (-20, H)], fill=L['col'])
    return f


def t_sun(rnd, P):
    cx = W * rnd.uniform(0.3, 0.7)
    cy = H * rnd.uniform(0.3, 0.45)
    R = rnd.uniform(110, 170)
    n = rnd.randint(12, 24)
    rot = rnd.uniform(10, 40) * (1 if rnd.random() < 0.5 else -1)

    def f(t, d):
        pulse = 1 + 0.04 * math.sin(2 * math.pi * 0.5 * t)
        for i in range(n):
            a = math.radians(360 * i / n + rot * t)
            r1 = R * 1.25 * pulse
            r2 = r1 + 120 + 60 * math.sin(t * 1.3 + i)
            d.line([(cx + r1 * math.cos(a), cy + r1 * math.sin(a)),
                    (cx + r2 * math.cos(a), cy + r2 * math.sin(a))], fill=P[4], width=14)
        d.ellipse([cx - R * pulse, cy - R * pulse, cx + R * pulse, cy + R * pulse], fill=P[2])
        d.ellipse([cx - R * 0.7, cy - R * 0.7, cx + R * 0.7, cy + R * 0.7], fill=P[1])
        d.rectangle([0, H * 0.8, W, H], fill=P[3])
    return f


def t_rain(rnd, P):
    drops = [(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(500, 1100), rnd.uniform(25, 60))
             for _ in range(rnd.randint(150, 260))]

    def f(t, d):
        for x, y0, v, ln in drops:
            y = (y0 + v * t) % (H + 100) - 50
            d.line([(x, y), (x - ln * 0.25, y - ln)], fill=P[4], width=3)
        d.rectangle([0, H * 0.9, W, H], fill=P[1])
    return f


def t_waves(rnd, P):
    L = []
    for k in range(4):
        L.append(dict(y=H * (0.35 + 0.15 * k), a=rnd.uniform(20, 60),
                      f1=rnd.uniform(1.5, 3.5) * 2 * math.pi / W, f2=rnd.uniform(0.5, 1.5) * 2 * math.pi / W,
                      s=rnd.uniform(60, 160) * (1 if k % 2 == 0 else -1), c=mix(P[2], P[3], k / 3.0)))

    def f(t, d):
        for w in L:
            pts = [(x, w['y'] + w['a'] * math.sin(w['f1'] * x + w['s'] * t)
                    + 0.5 * w['a'] * math.sin(w['f2'] * x - w['s'] * 0.7 * t))
                   for x in range(-20, W + 40, 20)]
            d.polygon(pts + [(W + 40, H), (-20, H)], fill=w['c'])
    return f


def t_thermo(rnd, P):
    x0 = W * rnd.uniform(0.35, 0.65)
    tw = rnd.uniform(80, 120)
    top, bot = H * 0.12, H * 0.8
    a, b = rnd.uniform(0.15, 0.35), rnd.uniform(0.7, 0.92)
    T = rnd.uniform(4, 7)
    tube = mix(P[0], (0, 0, 0), 0.5)

    def f(t, d):
        d.rounded_rectangle([x0 - tw / 2, top, x0 + tw / 2, bot], radius=tw / 2, fill=tube)
        lvl = a + (b - a) * min(1.0, t / T)
        yf = bot - (bot - top) * lvl
        d.rectangle([x0 - tw * 0.3, yf, x0 + tw * 0.3, bot], fill=P[2])
        d.ellipse([x0 - tw * 0.9, bot - tw * 0.4, x0 + tw * 0.9, bot + tw * 1.1], fill=P[2])
        for k in range(11):
            y = bot - (bot - top) * k / 10
            d.line([(x0 + tw / 2 + 8, y), (x0 + tw / 2 + 40, y)], fill=P[4], width=4)
    return f


def t_plants(rnd, P):
    stems = [dict(x=rnd.uniform(60, W - 60), h=rnd.uniform(350, 800), g=rnd.uniform(2, 5),
                  bend=rnd.uniform(-80, 80), ph=rnd.uniform(0, 6.28))
             for _ in range(rnd.randint(7, 14))]

    def f(t, d):
        d.rectangle([0, H * 0.92, W, H], fill=P[1])
        for s in stems:
            gr = min(1.0, t / s['g'])
            e = gr * gr * (3 - 2 * gr)
            h = s['h'] * e
            n = max(2, int(h / 20))
            pts = []
            for j in range(n + 1):
                u = j / n
                pts.append((s['x'] + s['bend'] * u * u * math.sin(s['ph']), H * 0.92 - h * u))
            d.line(pts, fill=P[3], width=7, joint='curve')
            for j in range(2, n + 1, 2):
                x, y = pts[j]
                side = 1 if (j // 2) % 2 == 0 else -1
                lw = 60 * e * (1 - 0.5 * j / n)
                if lw > 4:
                    cx = x + side * lw / 2
                    d.ellipse([cx - lw / 2, y - lw / 4, cx + lw / 2, y + lw / 4], fill=P[4] if j % 4 == 0 else P[2])
    return f


def t_ripples(rnd, P):
    cs = [(rnd.uniform(0.15, 0.85) * W, rnd.uniform(0.2, 0.8) * H, rnd.uniform(90, 140), rnd.uniform(0, 300))
          for _ in range(rnd.randint(2, 4))]

    def f(t, d):
        for cx, cy, sp, ph in cs:
            for k in range(6):
                r = (t * sp + ph + k * 140) % 840
                a = max(0.0, 1 - r / 840)
                d.ellipse([cx - r, cy - r * 0.56, cx + r, cy + r * 0.56], outline=mix(P[0], P[4], a), width=8)
    return f


def t_dust(rnd, P):
    ps = [(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(20, 90), rnd.uniform(10, 50),
           rnd.uniform(0, 6.28), rnd.uniform(2, 7)) for _ in range(rnd.randint(220, 380))]

    def f(t, d):
        for x0, y0, v, amp, ph, r in ps:
            x = (x0 + v * t) % W
            y = y0 + amp * math.sin(ph + 0.8 * t)
            d.ellipse([x - r, y - r, x + r, y + r], fill=P[4] if r > 4 else P[2])
    return f


def t_snow(rnd, P):
    fl = [(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(40, 120), rnd.uniform(10, 40),
           rnd.uniform(0, 6.28), rnd.uniform(3, 9)) for _ in range(rnd.randint(140, 240))]

    def f(t, d):
        d.rectangle([0, H * 0.9, W, H], fill=P[1])
        for x0, y0, v, amp, ph, r in fl:
            y = (y0 + v * t) % (H + 40) - 20
            x = x0 + amp * math.sin(ph + t)
            d.ellipse([x - r, y - r, x + r, y + r], fill=P[4])
    return f


def t_globe(rnd, P):
    cx, cy = W * 0.5, H * 0.5
    R = rnd.uniform(340, 420)
    tilt = math.radians(rnd.uniform(-25, 25))
    lon0 = rnd.uniform(0, 360)
    spd = rnd.uniform(10, 25)
    dots = [(math.radians(rnd.uniform(-70, 70)), math.radians(rnd.uniform(0, 360))) for _ in range(260)]

    def proj(lat, lon, t):
        lo = lon + math.radians(lon0 + spd * t)
        x = math.cos(lat) * math.sin(lo)
        y = math.sin(lat)
        z = math.cos(lat) * math.cos(lo)
        y2 = y * math.cos(tilt) - z * math.sin(tilt)
        z2 = y * math.sin(tilt) + z * math.cos(tilt)
        return cx + R * x, cy - R * y2, z2

    def front(d, seg, col):
        for (x1, y1, z1), (x2, y2, z2) in zip(seg, seg[1:]):
            if z1 > 0 and z2 > 0:
                d.line([(x1, y1), (x2, y2)], fill=col, width=3)

    def f(t, d):
        d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=P[2], width=5)
        for la in range(-60, 61, 20):
            front(d, [proj(math.radians(la), math.radians(lo), t) for lo in range(0, 361, 3)], P[3])
        for lo in range(0, 360, 20):
            front(d, [proj(math.radians(la), math.radians(lo), t) for la in range(-90, 91, 3)], P[3])
        for la, lo in dots:
            X, Y, Z = proj(la, lo, t)
            if Z > 0:
                d.ellipse([X - 5, Y - 5, X + 5, Y + 5], fill=P[4])
    return f


def t_bars(rnd, P):
    n = rnd.randint(6, 12)
    hs = [rnd.uniform(0.2, 0.9) for _ in range(n)]
    g = rnd.uniform(2, 4)
    bw = W * 0.6 / n

    def f(t, d):
        base_y = H * 0.85
        d.line([(W * 0.2, base_y), (W * 0.8, base_y)], fill=P[4], width=4)
        for i, h in enumerate(hs):
            p = min(1.0, (t / g) * (0.6 + 0.8 * i / n))
            e = p * p * (3 - 2 * p)
            x0 = W * 0.2 + i * bw + bw * 0.2
            x1 = x0 + bw * 0.6
            top = base_y - h * e * H * 0.65
            d.rectangle([x0, top, x1, base_y], fill=mix(P[2], P[3], i / n))
    return f


def t_rings(rnd, P):
    cx = W * rnd.uniform(0.35, 0.65)
    cy = H * rnd.uniform(0.35, 0.6)
    sp = rnd.uniform(120, 200)
    grid = mix(P[0], P[3], 0.3)

    def f(t, d):
        for gx in range(0, W, 160):
            d.line([(gx, 0), (gx, H)], fill=grid, width=2)
        for gy in range(0, H, 160):
            d.line([(0, gy), (W, gy)], fill=grid, width=2)
        for k in range(8):
            r = (t * sp + k * 110) % 900
            a = 1 - r / 900
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=mix(P[0], P[2], a), width=6)
        d.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], fill=P[4])
    return f


def t_streams(rnd, P):
    cs = [(rnd.uniform(0, H), rnd.uniform(40, 160), rnd.uniform(0.004, 0.012),
           rnd.uniform(1, 4) * (1 if rnd.random() < 0.5 else -1), rnd.uniform(0, 6.28),
           mix(P[2], P[4], rnd.random())) for _ in range(rnd.randint(9, 16))]

    def f(t, d):
        for y0, A, k, w, ph, c in cs:
            pts = [(x, y0 + A * math.sin(k * x + w * t + ph)) for x in range(0, W + 20, 20)]
            d.line(pts, fill=c, width=4, joint='curve')
    return f


TEMPLATES = {'dunes': t_dunes, 'sun': t_sun, 'rain': t_rain, 'waves': t_waves, 'thermo': t_thermo,
             'plants': t_plants, 'ripples': t_ripples, 'dust': t_dust, 'snow': t_snow, 'globe': t_globe,
             'bars': t_bars, 'rings': t_rings, 'streams': t_streams}


def render_mg(template, seed, pal, frames, out):
    rnd = random.Random(seed)
    P = PALS[pal]
    draw_frame = TEMPLATES[template](rnd, P)
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
           '-r', str(FPS), '-i', '-', '-frames:v', str(frames), '-c:v', 'libx264', '-preset', 'veryfast',
           '-crf', '20', '-pix_fmt', 'yuv420p', '-an', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    b = base(pal)
    for i in range(frames):
        img = Image.fromarray(b.copy())
        draw_frame(i / FPS, ImageDraw.Draw(img))
        p.stdin.write(img.tobytes())
    p.stdin.close()
    if p.wait() != 0:
        raise SystemExit('ffmpeg failed for ' + out)
