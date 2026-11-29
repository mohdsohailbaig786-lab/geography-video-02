/* Motion Library tiles: shapes and morphing blobs (15), particles and backgrounds (15). */
(function () {
  'use strict';
  var L = window.LK, K = L.K, A = L.A, gl = L.gl, dt = L.dt, hs = L.hs, TAU = L.TAU;
  var T = window.LT_TILES;
  function add(k, l, f) { T.push({ k: k, l: l, f: f }); }

  /* radius of a regular n-gon with unit circumradius at angle a */
  function pr(a, n) {
    var s = TAU / n, k = ((a % s) + s) % s - s / 2;
    return Math.cos(s / 2) / Math.cos(k);
  }

  /* ---------- Shakal aur Blob (s, 15) ---------- */
  add('s', 'Narm Blob', function (c, t) {
    gl(c, 0, 0, 110, K.GOLD, 0.12);
    c.fillStyle = A(K.EM, 0.9); L.blob(c, 58, 10, t, 0); c.fill();
    c.strokeStyle = A(K.GOLD, 0.85); c.lineWidth = 1.5; L.blob(c, 68, 12, t + 0.4, 1); c.stroke();
  });

  add('s', 'Chaukor se Gol', function (c, t) {
    var n = 2 + 3 * (1 + Math.sin(t * 0.9));
    c.fillStyle = A(K.EM, 0.9); L.sup(c, 60, n); c.fill();
    c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 2; L.sup(c, 74, n); c.stroke();
  });

  add('s', 'Tikon se Chhe-kon', function (c, t) {
    var m = 0.5 + 0.5 * Math.sin(t * 0.8), i, a;
    c.beginPath();
    for (i = 0; i <= 120; i++) {
      a = i / 120 * TAU;
      var r = 62 * ((1 - m) * pr(a, 3) + m * pr(a, 6));
      var x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.closePath();
    c.fillStyle = A(K.EM, 0.85); c.fill();
    c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 2; c.stroke();
  });

  add('s', 'Dhadakta Sitara', function (c, t) {
    var p = 0.5 + 0.5 * Math.sin(t * 3);
    gl(c, 0, 0, 80, K.GOLD, 0.15 + 0.1 * p);
    L.star(c, 52 + 12 * p, 24, 5, t * 0.2);
    c.fillStyle = A(K.GOLD, 0.92); c.fill();
    L.star(c, 30, 14, 5, -t * 0.2 + 0.3); c.fillStyle = A(K.EMD, 0.85); c.fill();
  });

  add('s', 'Ghoomte Halqay', function (c, t) {
    var j, i;
    for (j = 0; j < 3; j++) {
      var cnt = 8 + j * 4, R = 28 + j * 22, dir = j % 2 ? -1 : 1;
      for (i = 0; i < cnt; i++) {
        var a = dir * t * (0.8 + j * 0.4) + i * TAU / cnt;
        dt(c, Math.cos(a) * R, Math.sin(a) * R, 4 - j * 0.7, j === 1 ? K.IV : K.GOLD, 0.9);
      }
    }
  });

  add('s', 'Pighalta Qatra', function (c, t) {
    var y = -10 + 6 * Math.sin(t * 2);
    c.save(); c.translate(0, y);
    c.fillStyle = A(K.EM, 0.95); L.blob(c, 44, 3, t, 0); c.fill();
    c.restore();
    var fall = (t * 45) % 90;
    dt(c, 0, 60 + fall * 0.4, 3.5 - fall * 0.02, K.GOLD, 0.9 - fall / 120);
  });

  add('s', 'Saans leta Dayra', function (c, t) {
    var rx = 54 + 12 * Math.sin(t * 1.4), ry = 54 + 12 * Math.cos(t * 1.4);
    var g = c.createRadialGradient(0, 0, 10, 0, 0, 70);
    g.addColorStop(0, A(K.GOLD, 0.85)); g.addColorStop(1, A(K.EM, 0.9));
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill();
    c.strokeStyle = A(K.IV, 0.7); c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(0, 0, rx + 10, ry + 10, 0, 0, TAU); c.stroke();
  });

  add('s', 'Lehrdaar Lakeer', function (c, t) {
    var i, N = 360;
    c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 2; c.beginPath();
    for (i = 0; i <= N; i++) {
      var u = i / N * TAU;
      var x = 72 * Math.sin(3 * u + t), y = 72 * Math.sin(2 * u);
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke();
    var u2 = t * 0.9, px = 72 * Math.sin(3 * u2 + t), py = 72 * Math.sin(2 * u2);
    dt(c, px, py, 5, K.IV, 1);
  });

  add('s', 'Ghoomta Chaukor', function (c, t) {
    c.fillStyle = A(K.EM, 0.9); L.poly(c, 66, 4, t * 0.7 + Math.PI / 4); c.fill();
    c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 2; L.poly(c, 66, 4, t * 0.7 + Math.PI / 4); c.stroke();
    c.fillStyle = A(K.GOLD, 0.8); L.poly(c, 32, 4, -t * 1.1); c.fill();
  });

  add('s', 'Andar Bahar Murabba', function (c, t) {
    var j;
    c.lineWidth = 2;
    for (j = 0; j < 6; j++) {
      var p = (t * 0.5 + j / 6) % 1, s = 12 + p * 150;
      c.strokeStyle = A(j % 2 ? K.GOLD : K.IV, 0.9 - p * 0.8);
      c.strokeRect(-s / 2, -s / 2, s, s);
    }
  });

  add('s', 'Muthhi Bhar Tikon', function (c, t) {
    c.save();
    L.poly(c, 66, 3, t * 0.6 - Math.PI / 2 + Math.PI / 3);
    c.fillStyle = A(K.EM, 0.9); c.fill();
    c.clip();
    var x0 = ((t * 60) % 220) - 110;
    c.fillStyle = A(K.GOLD, 0.35); c.fillRect(x0, -100, 34, 200);
    c.restore();
    c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 2; L.poly(c, 66, 3, t * 0.6 - Math.PI / 2 + Math.PI / 3); c.stroke();
  });

  add('s', 'Phailti Lehar', function (c, t) {
    var j;
    c.lineWidth = 2.2;
    for (j = 0; j < 4; j++) {
      var p = (t * 0.4 + j / 4) % 1;
      c.strokeStyle = A(j % 2 ? K.GOLD : K.IV, (1 - p) * 0.9);
      c.beginPath(); c.arc(0, 0, p * 110, 0, TAU); c.stroke();
    }
    dt(c, 0, 0, 6, K.GOLD, 0.9);
  });

  add('s', 'Adha Bhara Gol', function (c, t) {
    var f = 0.5 + 0.5 * Math.sin(t * 0.9);
    c.fillStyle = A(K.EM, 0.9); c.beginPath(); c.moveTo(0, 0);
    c.arc(0, 0, 62, -Math.PI / 2, -Math.PI / 2 + f * TAU); c.closePath(); c.fill();
    c.strokeStyle = A(K.GOLD, 0.95); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.stroke();
  });

  add('s', 'Peecha Karti Gendain', function (c, t) {
    var j;
    for (j = 0; j < 8; j++) {
      var th = t * 1.2 - j * 0.28, r = 10 - j * 0.6;
      dt(c, Math.cos(th) * 62, Math.sin(th) * 34, r, j === 0 ? K.GOLD : K.IV, 0.95 - j * 0.09);
    }
  });

  add('s', 'Chipakte Qatre', function (c, t) {
    var d = 30 + 22 * Math.sin(t * 1.3), neck = Math.max(0, 40 - d) * 0.9;
    c.fillStyle = A(K.EM, 0.95);
    c.beginPath(); c.arc(-d, 0, 30, 0, TAU); c.fill();
    c.beginPath(); c.arc(d, 0, 30, 0, TAU); c.fill();
    if (neck > 0) { c.fillRect(-d, -neck, 2 * d, neck * 2); }
    c.strokeStyle = A(K.GOLD, 0.8); c.lineWidth = 1.5;
    c.beginPath(); c.arc(-d, 0, 30, 0, TAU); c.stroke();
    c.beginPath(); c.arc(d, 0, 30, 0, TAU); c.stroke();
  });

  /* ---------- Zarrat aur Pas-manzar (p, 15) ---------- */
  add('p', 'Tairti Zarrat', function (c, t) {
    var i;
    for (i = 0; i < 40; i++) {
      var x = (hs(i) * 2 - 1) * 100, y = (hs(i + 99) * 2 - 1) * 100 + Math.sin(t + i) * 6;
      dt(c, x, y, 0.8 + hs(i + 5) * 1.8, K.IV, 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 + i)));
    }
  });

  add('p', 'Kehkashan ka Safar', function (c, t) {
    var i;
    for (i = 0; i < 60; i++) {
      var p = (t * 0.3 + hs(i)) % 1, r = p * p * 150, a = hs(i + 7) * TAU;
      dt(c, Math.cos(a) * r, Math.sin(a) * r, 0.4 + p * 2.6, p > 0.5 ? K.GOLD : K.IV, p);
    }
  });

  add('p', 'Sunehri Barish', function (c, t) {
    var i;
    for (i = 0; i < 42; i++) {
      var sp = 0.5 + hs(i + 3), y = ((hs(i) * 220 + t * 40 * sp) % 220) - 110;
      dt(c, (hs(i + 9) * 2 - 1) * 100, y, 1.2 + hs(i + 4), K.GOLD, 0.85);
    }
  });

  add('p', 'Jurte Sitare', function (c, t) {
    var i, j, P = [];
    for (i = 0; i < 18; i++) {
      P.push([Math.sin(t * 0.5 + i * 1.7) * 85 + Math.cos(i) * 10, Math.cos(t * 0.4 + i * 2.3) * 85]);
    }
    c.lineWidth = 0.8;
    for (i = 0; i < P.length; i++) {
      for (j = i + 1; j < P.length; j++) {
        var dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.sqrt(dx * dx + dy * dy);
        if (d < 55) { c.strokeStyle = A(K.GOLD, 0.6 * (1 - d / 55)); c.beginPath(); c.moveTo(P[i][0], P[i][1]); c.lineTo(P[j][0], P[j][1]); c.stroke(); }
      }
    }
    for (i = 0; i < P.length; i++) dt(c, P[i][0], P[i][1], 2, K.IV, 0.95);
  });

  add('p', 'Shafaq ki Pattiyan', function (c, t) {
    var j, x, k;
    for (j = 0; j < 5; j++) {
      var base = -70 + j * 28, col = j % 2 ? K.TEAL : K.GOLD;
      c.beginPath();
      for (k = 0; k <= 40; k++) {
        x = -100 + k * 5;
        var y = base + 8 * Math.sin(x * 0.05 + t + j);
        if (k) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.lineTo(100, 200); c.lineTo(-100, 200); c.closePath();
      c.fillStyle = A(col, 0.16); c.fill();
      c.strokeStyle = A(col, 0.55); c.lineWidth = 1.2; c.stroke();
    }
  });

  add('p', 'Dhundhli Roshniyan', function (c, t) {
    var i;
    for (i = 0; i < 12; i++) {
      var x = Math.sin(t * 0.4 + i * 2.1) * 80, y = Math.cos(t * 0.3 + i * 1.3) * 80;
      gl(c, x, y, 14 + hs(i) * 22, i % 3 ? K.IV : K.GOLD, 0.22);
    }
  });

  add('p', 'Halki Barish', function (c, t) {
    var i;
    c.lineWidth = 1.2; c.lineCap = 'round';
    for (i = 0; i < 30; i++) {
      var sp = 0.6 + hs(i + 1), y = ((hs(i) * 220 + t * 160 * sp) % 220) - 110, x = (hs(i + 2) * 2 - 1) * 100;
      c.strokeStyle = A(K.TEAL, 0.25 + 0.5 * sp / 1.6);
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y - 12); c.stroke();
    }
  });

  add('p', 'Jugnu', function (c, t) {
    var i;
    for (i = 0; i < 25; i++) {
      var x = Math.sin(t * 0.3 + i * 3.1) * 90, y = Math.cos(t * 0.25 + i * 2.2) * 90;
      var b = Math.pow(0.5 + 0.5 * Math.sin(t * 2 + i * 1.7), 3);
      gl(c, x, y, 3 + 6 * b, K.GOLD, 0.2 + 0.8 * b);
    }
  });

  add('p', 'Dhuan ki Lehar', function (c, t) {
    var i;
    for (i = 0; i < 12; i++) {
      var u = i / 12 * TAU + t * 0.5;
      gl(c, Math.cos(u) * 55, Math.sin(u * 2) * 40 + Math.sin(t * 1.5 + i) * 10, 46, K.IV, 0.2);
    }
  });

  add('p', 'Nuqta Jaal Lehar', function (c, t) {
    var i, j;
    for (i = -5; i <= 5; i++) {
      for (j = -5; j <= 5; j++) {
        var x = i * 18, y = j * 18, d = Math.sqrt(x * x + y * y);
        var r = 1 + 1.8 * (0.5 + 0.5 * Math.sin(d * 0.12 - t * 3));
        dt(c, x, y, r, K.GOLD, 0.4 + 0.5 * (r - 1) / 1.8);
      }
    }
  });

  add('p', 'Jhilmilate Zarre', function (c, t) {
    var i;
    for (i = 0; i < 25; i++) {
      var x = (hs(i) * 2 - 1) * 92, y = (hs(i + 40) * 2 - 1) * 92;
      var s = Math.pow(0.5 + 0.5 * Math.sin(t * 3 + i * 2.3), 4);
      c.save(); c.translate(x, y); c.rotate(t * 0.5 + i);
      c.fillStyle = A(K.GOLD, 0.25 + 0.75 * s);
      L.star(c, 1 + 6 * s, 0.6 + s, 4, 0); c.fill();
      c.restore();
    }
  });

  add('p', 'Phoot ta Zarra', function (c, t) {
    var i, p = (t * 0.6) % 1;
    for (i = 0; i < 24; i++) {
      var a = i / 24 * TAU + hs(i) * 0.3, r = p * (60 + hs(i + 2) * 50);
      dt(c, Math.cos(a) * r, Math.sin(a) * r, 2.6 * (1 - p) + 0.4, i % 2 ? K.GOLD : K.IV, 1 - p);
    }
  });

  add('p', 'Pani ke Dayre', function (c, t) {
    var j, C = [[-40, -30], [45, -10], [-5, 40]];
    c.lineWidth = 1.4;
    for (j = 0; j < 3; j++) {
      var q = (t * 0.35 + j / 3) % 1;
      c.strokeStyle = A(K.TEAL, (1 - q) * 0.9);
      c.beginPath(); c.arc(C[j][0], C[j][1], q * 80, 0, TAU); c.stroke();
    }
  });

  add('p', 'Rang Badalta Pas-manzar', function (c, t) {
    var m = 0.5 + 0.5 * Math.sin(t * 0.7);
    var g = c.createLinearGradient(-100, -100, 100, 100);
    g.addColorStop(0, A(K.EM, 0.9));
    g.addColorStop(0.5, A([
      Math.round(K.EMDK[0] + (K.GOLDB[0] - K.EMDK[0]) * m * 0.4),
      Math.round(K.EMDK[1] + (K.GOLDB[1] - K.EMDK[1]) * m * 0.4),
      Math.round(K.EMDK[2] + (K.GOLDB[2] - K.EMDK[2]) * m * 0.4)], 1));
    g.addColorStop(1, A(K.TEAL, 0.5));
    c.fillStyle = g; c.fillRect(-100, -100, 200, 200);
    gl(c, Math.sin(t) * 60, Math.cos(t * 0.8) * 60, 70, K.GOLD, 0.25);
  });

  add('p', 'Behti Lakeeren', function (c, t) {
    var i, k;
    c.lineWidth = 1.3;
    for (i = 0; i < 14; i++) {
      c.strokeStyle = A(i % 3 ? K.IV : K.GOLD, 0.25 + 0.4 * (i / 14));
      c.beginPath();
      for (k = 0; k <= 50; k++) {
        var x = -100 + k * 4, y = -90 + i * 13 + 10 * Math.sin(x * 0.04 + t + i * 0.5);
        if (k) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.stroke();
    }
  });
})();
