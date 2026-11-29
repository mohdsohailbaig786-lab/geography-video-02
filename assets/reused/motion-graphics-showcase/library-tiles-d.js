/* Motion Library tiles: 3D-like canvas (d3, 5), reel 9:16 scenes (r, 10), sound-wave visualizers (a, 10).
   The 5 CSS 3D tiles (d3) are declared at the end with h (markup key). */
(function () {
  'use strict';
  var L = window.LK, K = L.K, A = L.A, gl = L.gl, dt = L.dt, hs = L.hs, TAU = L.TAU;
  var T = window.LT_TILES;
  function add(k, l, f) { T.push({ k: k, l: l, f: f }); }
  function addCss(l, h) { T.push({ k: 'd3', l: l, h: h }); }

  /* rotate about Y then X, then perspective project; returns [x, y, depth] */
  function P3(x, y, z, ax, ay) {
    var cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    var x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    var y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    var s = 320 / (320 + z2);
    return [x1 * s, y1 * s, z2];
  }

  /* audio stand-in: smooth pseudo-random level 0..1 for band i at time t */
  function lvl(i, t) {
    return 0.25 + 0.75 * Math.abs(Math.sin(i * 0.7 + t * 4) * Math.cos(i * 0.23 - t * 2.3));
  }

  /* ---------- 3D-like canvas (d3, 5) ---------- */
  add('d3', 'Gol ka Dhaancha', function (c, t) {
    var j, k, m, ay = t * 0.5, ax = 0.35, R = 70, p;
    c.lineWidth = 1.1; c.strokeStyle = A(K.GOLD, 0.75);
    for (j = 1; j < 6; j++) {
      var phi = j / 6 * Math.PI, rr = Math.sin(phi) * R, yy = Math.cos(phi) * R;
      c.beginPath();
      for (k = 0; k <= 40; k++) {
        var th = k / 40 * TAU;
        p = P3(Math.cos(th) * rr, yy, Math.sin(th) * rr, ax, ay);
        if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]);
      }
      c.stroke();
    }
    for (m = 0; m < 6; m++) {
      var th2 = m / 6 * Math.PI;
      c.beginPath();
      for (k = 0; k <= 40; k++) {
        var ph = k / 40 * TAU / 2;
        p = P3(Math.sin(ph) * Math.cos(th2) * R, Math.cos(ph) * R, Math.sin(ph) * Math.sin(th2) * R, ax, ay);
        if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]);
      }
      c.stroke();
    }
  });

  add('d3', 'Wireframe Dabba', function (c, t) {
    var v = [], i, j, a = t * 0.6, b = 0.5;
    for (i = 0; i < 8; i++) v.push([i & 1 ? 46 : -46, i & 2 ? 46 : -46, i & 4 ? 46 : -46]);
    var pr = v.map(function (q) { return P3(q[0], q[1], q[2], b + 0.2 * Math.sin(t), a); });
    c.lineWidth = 2; c.strokeStyle = A(K.IV, 0.9);
    for (i = 0; i < 8; i++) for (j = i + 1; j < 8; j++) {
      var d = (i ^ j);
      if (d === 1 || d === 2 || d === 4) {
        c.beginPath(); c.moveTo(pr[i][0], pr[i][1]); c.lineTo(pr[j][0], pr[j][1]); c.stroke();
      }
    }
    for (i = 0; i < 8; i++) dt(c, pr[i][0], pr[i][1], 2.5, K.GOLD, 1);
  });

  add('d3', 'Surang', function (c, t) {
    var i, N = 12;
    for (i = 0; i < N; i++) {
      var d = (t * 0.45 + i / N) % 1, rr = 6 + 125 * d * d;
      c.strokeStyle = A(i % 3 ? K.GOLD : K.IV, Math.min(1, d * 4) * (1 - d) * 1.4);
      c.lineWidth = 1 + 3 * d;
      c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.stroke();
    }
  });

  add('d3', 'Tanzeem Hira', function (c, t) {
    var V = [[70, 0, 0], [-70, 0, 0], [0, 70, 0], [0, -70, 0], [0, 0, 70], [0, 0, -70]];
    var ax = 0.4 + 0.2 * Math.sin(t * 0.7), ay = t * 0.6, sx, sy, sz, f;
    var faces = [];
    for (sx = -1; sx <= 1; sx += 2) for (sy = -1; sy <= 1; sy += 2) for (sz = -1; sz <= 1; sz += 2) {
      var a = P3(sx * 70, 0, 0, ax, ay), b = P3(0, sy * 70, 0, ax, ay), cc = P3(0, 0, sz * 70, ax, ay);
      faces.push({ p: [a, b, cc], z: (a[2] + b[2] + cc[2]) / 3, g: sx * sy * sz > 0 });
    }
    faces.sort(function (p, q) { return q.z - p.z; });
    for (f = 0; f < faces.length; f++) {
      var F = faces[f];
      c.beginPath(); c.moveTo(F.p[0][0], F.p[0][1]); c.lineTo(F.p[1][0], F.p[1][1]); c.lineTo(F.p[2][0], F.p[2][1]); c.closePath();
      c.fillStyle = A(F.g ? K.GOLD : K.TEAL, 0.25 + 0.35 * (1 - (F.z + 70) / 140));
      c.fill();
      c.strokeStyle = A(K.IV, 0.6); c.lineWidth = 1.2; c.stroke();
    }
  });

  add('d3', 'Chhalla', function (c, t) {
    var i, j, R = 55, r = 22, ax = 0.9 + 0.3 * Math.sin(t * 0.5), ay = t * 0.7;
    c.lineWidth = 1; c.strokeStyle = A(K.GOLD, 0.85);
    for (i = 0; i < 24; i++) {
      var u = i / 24 * TAU; c.beginPath();
      for (j = 0; j <= 24; j++) {
        var v = j / 24 * TAU, rv = R + r * Math.cos(v);
        var p = P3(Math.cos(u) * rv, r * Math.sin(v), Math.sin(u) * rv, ax, ay);
        if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]);
      }
      c.stroke();
    }
    for (j = 0; j < 12; j++) {
      var vv = j / 12 * TAU; c.beginPath();
      for (i = 0; i <= 36; i++) {
        var uu = i / 36 * TAU, rr = R + r * Math.cos(vv);
        var q = P3(Math.cos(uu) * rr, r * Math.sin(vv), Math.sin(uu) * rr, ax, ay);
        if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]);
      }
      c.stroke();
    }
  });

  /* ---------- Reel 9:16 scene effects (r, 10). Canvas is 200 wide x H tall (H ~ 356). ---------- */
  add('r', 'Reel Parda', function (c, t, W, H) {
    var hh = H / 2, y0 = (t * 60) % (H + 60) - hh - 30;
    var g = c.createLinearGradient(0, y0, 0, y0 + 120);
    g.addColorStop(0, A(K.EM, 0)); g.addColorStop(0.5, A(K.GOLD, 0.45)); g.addColorStop(1, A(K.EM, 0));
    c.fillStyle = g; c.fillRect(-100, y0, 200, 120);
    c.fillStyle = A(K.GOLD, 0.9); c.fillRect(-70, -hh + 60, 140, 6);
    c.fillStyle = A(K.IV, 0.5); c.fillRect(-50, -hh + 74, 100, 3);
  });

  add('r', 'Roshni ki Lakeer', function (c, t, W, H) {
    var x = Math.sin(t * 1.1) * 110;
    var g = c.createLinearGradient(x - 40, 0, x + 40, 0);
    g.addColorStop(0, A(K.GOLD, 0)); g.addColorStop(0.5, A(K.IV, 0.55)); g.addColorStop(1, A(K.GOLD, 0));
    c.fillStyle = g; c.fillRect(x - 40, -H / 2, 80, H);
  });

  add('r', 'Caption Dabba', function (c, t, W, H) {
    var hh = H / 2, k, words = 4, cyc = (t * 0.9) % 1, shown = Math.floor(cyc * (words + 1));
    c.fillStyle = A(K.EMDK, 0.92); c.beginPath(); c.roundRect ? c.roundRect(-84, hh - 120, 168, 72, 12) : c.rect(-84, hh - 120, 168, 72); c.fill();
    c.strokeStyle = A(K.GOLD, 0.95); c.lineWidth = 2; c.stroke();
    for (k = 0; k < words; k++) {
      if (k < shown) {
        c.fillStyle = A(k % 2 ? K.IV : K.GOLD, 0.95);
        c.fillRect(-70, hh - 104 + (k < 2 ? 0 : 22), 30 + k * 14, 10);
      }
    }
    dt(c, 0, hh - 58, 3, K.GOLD, 0.8 + 0.2 * Math.sin(t * 6));
  });

  add('r', 'Upar Uthte Zarre', function (c, t, W, H) {
    var i, hh = H / 2;
    for (i = 0; i < 46; i++) {
      var sp = 0.5 + hs(i + 3), y = hh - (((hs(i) * 2) + t * 0.25 * sp) % 1) * H;
      dt(c, (hs(i + 9) * 2 - 1) * 96, y, 1 + hs(i + 4) * 2, i % 3 ? K.GOLD : K.IV, 0.85);
    }
  });

  add('r', 'Parda Khulna', function (c, t, W, H) {
    var s = 0.5 + 0.5 * Math.sin(t * 1.2), half = 100 * (1 - s) + 6;
    gl(c, 0, 0, 120, K.GOLD, 0.18 * s);
    c.fillStyle = A(K.EM, 0.97);
    c.fillRect(-100, -H / 2, 100 - half + 0, H);
    c.fillRect(half, -H / 2, 100 - half, H);
    c.fillStyle = A(K.GOLD, 0.9); c.fillRect(-100 - 2 + 100 - half, -H / 2, 3, H);
  });

  add('r', 'Scroll Hoti Lakeer', function (c, t, W, H) {
    var i, hh = H / 2, off = (t * 70) % 40;
    for (i = -2; i < H / 40 + 2; i++) {
      c.fillStyle = A(i % 2 ? K.GOLD : K.TEAL, i % 2 ? 0.35 : 0.3);
      c.fillRect(-100, -hh + i * 40 + off, 200, 20);
    }
  });

  add('r', 'Dhadakta Zoom', function (c, t, W, H) {
    var i;
    for (i = 0; i < 6; i++) {
      var p = (t * 0.6 + i / 6) % 1, s = 10 + p * 200;
      c.strokeStyle = A(i % 2 ? K.GOLD : K.IV, (1 - p) * 0.9); c.lineWidth = 2;
      c.beginPath(); c.rect(-s / 2, -s * 0.45, s, s * 0.9); c.stroke();
    }
  });

  add('r', 'Wipe Transition', function (c, t, W, H) {
    var hh = H / 2, y = ((t * 0.5) % 1.3) * (H + 40) - hh - 20;
    c.fillStyle = A(K.EM, 0.95); c.fillRect(-100, -hh, 200, H);
    c.save(); c.beginPath(); c.rect(-100, -hh, 200, y + hh); c.clip();
    c.fillStyle = A(K.GOLD, 0.9); c.fillRect(-100, -hh, 200, H);
    c.restore();
    c.fillStyle = A(K.IV, 0.95); c.fillRect(-100, y - 3, 200, 3);
  });

  add('r', 'Timeline Patti', function (c, t, W, H) {
    var hh = H / 2, p = (t * 0.15) % 1, i;
    c.fillStyle = A(K.IV, 0.25); c.fillRect(-84, hh - 40, 168, 6);
    c.fillStyle = A(K.GOLD, 0.95); c.fillRect(-84, hh - 40, 168 * p, 6);
    for (i = 0; i < 9; i++) {
      c.fillStyle = A(K.TEAL, 0.5);
      c.fillRect(-84 + i * 21 + ((t * 30) % 21) - 21, hh - 90, 16, 30);
    }
    dt(c, -84 + 168 * p, hh - 37, 4, K.IV, 1);
  });

  add('r', 'Letterbox Khulna', function (c, t, W, H) {
    var hh = H / 2, bar = 70 * (0.5 + 0.5 * Math.cos(t * 1.1));
    gl(c, 0, 0, 120, K.TEAL, 0.25);
    c.fillStyle = A(K.EMDK, 1);
    c.fillRect(-100, -hh, 200, bar);
    c.fillRect(-100, hh - bar, 200, bar);
    c.fillStyle = A(K.GOLD, 0.8); c.fillRect(-60, -hh + bar, 120, 1.5); c.fillRect(-60, hh - bar, 120, 1.5);
  });

  /* ---------- Awaz ki Lehrein (a, 10) ---------- */
  add('a', 'Equalizer Bars', function (c, t) {
    var i, N = 16;
    for (i = 0; i < N; i++) {
      var h = 10 + 120 * lvl(i, t), w = 7;
      c.fillStyle = A(i > N * 0.6 ? K.GOLD : K.TEAL, 0.92);
      c.fillRect(-92 + i * 12, 70 - h, w, h);
    }
  });

  add('a', 'Gol Equalizer', function (c, t) {
    var i, N = 48;
    c.lineWidth = 3.2; c.lineCap = 'round';
    for (i = 0; i < N; i++) {
      var a = i / N * TAU, l = 6 + 30 * lvl(i, t);
      c.strokeStyle = A(i % 2 ? K.GOLD : K.IV, 0.9);
      c.beginPath(); c.moveTo(Math.cos(a) * 44, Math.sin(a) * 44); c.lineTo(Math.cos(a) * (44 + l), Math.sin(a) * (44 + l)); c.stroke();
    }
  });

  add('a', 'Awaz ki Lehar', function (c, t) {
    var k, N = 120;
    c.strokeStyle = A(K.GOLD, 0.95); c.lineWidth = 2; c.beginPath();
    for (k = 0; k <= N; k++) {
      var x = -95 + k * 190 / N, y = 40 * Math.sin(k * 0.18 + t * 5) * (0.35 + 0.65 * lvl(k, t));
      if (k) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke();
  });

  add('a', 'Aaina Lehar', function (c, t) {
    var k, N = 60;
    c.beginPath();
    for (k = 0; k <= N; k++) { var x = -95 + k * 190 / N, y = 40 * lvl(k, t) * Math.abs(Math.sin(k * 0.3 + t * 3)); if (k) c.lineTo(x, -y); else c.moveTo(x, -y); }
    for (k = N; k >= 0; k--) { x = -95 + k * 190 / N; y = 40 * lvl(k, t) * Math.abs(Math.sin(k * 0.3 + t * 3)); c.lineTo(x, y); }
    c.closePath(); c.fillStyle = A(K.TEAL, 0.55); c.fill();
    c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 1.2; c.stroke();
  });

  add('a', 'Beat ka Dayra', function (c, t) {
    var i, b = Math.pow(Math.abs(Math.sin(t * 3.14)), 6);
    for (i = 0; i < 4; i++) {
      var p = (b * 0.6 + i * 0.22) % 1;
      c.strokeStyle = A(i % 2 ? K.GOLD : K.IV, (1 - p) * 0.95); c.lineWidth = 2.4;
      c.beginPath(); c.arc(0, 0, 20 + p * 90, 0, TAU); c.stroke();
    }
    gl(c, 0, 0, 30, K.GOLD, 0.2 + 0.5 * b);
  });

  add('a', 'Lissajous Awaz', function (c, t) {
    var k, N = 300;
    c.strokeStyle = A(K.GOLD, 0.95); c.lineWidth = 1.8; c.beginPath();
    for (k = 0; k <= N; k++) {
      var u = k / N * TAU;
      var x = 80 * Math.sin(3 * u + t * 0.8) * (0.7 + 0.3 * lvl(k % 9, t)), y = 80 * Math.sin(4 * u);
      if (k) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke();
  });

  add('a', 'Nuqta Meter', function (c, t) {
    var i, j;
    for (i = 0; i < 12; i++) {
      var lv = Math.round(lvl(i, t) * 8);
      for (j = 0; j < 8; j++) {
        var on = j < lv;
        dt(c, -84 + i * 15.3, 70 - j * 15, 5, on ? (j > 5 ? K.GOLD : K.TEAL) : K.IV, on ? 0.95 : 0.1);
      }
    }
  });

  add('a', 'Pahari Spectrum', function (c, t) {
    var k, N = 40;
    c.beginPath(); c.moveTo(-95, 70);
    for (k = 0; k <= N; k++) {
      var x = -95 + k * 190 / N, y = 70 - 120 * lvl(k, t) * Math.exp(-k / 30);
      c.lineTo(x, y);
    }
    c.lineTo(95, 70); c.closePath();
    var g = c.createLinearGradient(0, -50, 0, 70);
    g.addColorStop(0, A(K.GOLD, 0.95)); g.addColorStop(1, A(K.TEAL, 0.5));
    c.fillStyle = g; c.fill();
  });

  add('a', 'Dono Taraf Meter', function (c, t) {
    var i, N = 14;
    for (i = 0; i < N; i++) {
      var y = -88 + i * 13;
      var l = 10 + 80 * lvl(i, t), r = 10 + 80 * lvl(i + 20, t + 0.5);
      c.fillStyle = A(K.TEAL, 0.9); c.fillRect(-100, y, 92 * (l / 90), 8);
      c.fillStyle = A(K.GOLD, 0.9); c.fillRect(8, y, 92 * (r / 90), 8);
    }
    c.fillStyle = A(K.IV, 0.6); c.fillRect(-1, -92, 2, 184);
  });

  add('a', 'Chalti Patti', function (c, t) {
    var k, N = 160, off = t * 60;
    c.strokeStyle = A(K.IV, 0.9); c.lineWidth = 1.6; c.beginPath();
    for (k = 0; k <= N; k++) {
      var x = -100 + k * 200 / N, y = 30 * Math.sin((k * 200 / N + off) * 0.12) * lvl(Math.floor((k * 200 / N + off) / 10), t);
      if (k) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke();
    c.fillStyle = A(K.GOLD, 0.95); c.fillRect(-1.5, -80, 3, 160);
  });

  /* ---------- CSS 3D tiles (d3, 5). Markup is built in library.js from h. ---------- */
  addCss('Ghoomta Dabba', 'cube');
  addCss('Palat-ta Card', 'flip');
  addCss('Jhuki Tiles', 'ring');
  addCss('Zameen ka Jaal', 'floor');
  addCss('Sikka Palatna', 'coin');
})();
