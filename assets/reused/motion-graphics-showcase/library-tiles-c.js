/* Motion Library tiles: data and chart animations (d, 10), icon and logo animations (ic, 10). */
(function () {
  'use strict';
  var L = window.LK, K = L.K, A = L.A, gl = L.gl, dt = L.dt, TAU = L.TAU;
  var T = window.LT_TILES;
  function add(k, l, f) { T.push({ k: k, l: l, f: f }); }

  /* ---------- Data aur Chart (d, 10) ---------- */
  add('d', 'Bar Chart Barhta', function (c, t) {
    var j;
    c.strokeStyle = A(K.IV, 0.5); c.lineWidth = 1;
    c.beginPath(); c.moveTo(-80, 62); c.lineTo(80, 62); c.stroke();
    for (j = 0; j < 5; j++) {
      var h = 30 + 50 * (0.5 + 0.5 * Math.sin(t * 1.5 + j * 0.9)), x = -70 + j * 35;
      c.fillStyle = A(j % 2 ? K.GOLD : K.TEAL, 0.92);
      c.fillRect(x, 62 - h, 22, h);
    }
  });

  add('d', 'Lakeer Graph', function (c, t) {
    var k, N = 12, grow = (t * 0.5) % 1, last = Math.floor(grow * (N - 1));
    var pts = [];
    for (k = 0; k < N; k++) {
      pts.push([-85 + k * 15.5, 30 - 38 * Math.abs(Math.sin(k * 0.8 + t * 0.4))]);
    }
    c.strokeStyle = A(K.GOLD, 0.95); c.lineWidth = 2.5; c.lineJoin = 'round';
    c.beginPath();
    for (k = 0; k <= last; k++) { if (k) c.lineTo(pts[k][0], pts[k][1]); else c.moveTo(pts[k][0], pts[k][1]); }
    c.stroke();
    if (last < N - 1) {
      var f = grow * (N - 1) - last, a = pts[last], b = pts[last + 1];
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); c.stroke();
    }
    dt(c, pts[last][0], pts[last][1], 4, K.IV, 1);
  });

  add('d', 'Donut Bharta', function (c, t) {
    var f = (t * 0.3) % 1;
    c.lineWidth = 16; c.strokeStyle = A(K.IV, 0.15);
    c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.stroke();
    c.strokeStyle = A(K.GOLD, 0.95);
    c.beginPath(); c.arc(0, 0, 50, -Math.PI / 2, -Math.PI / 2 + f * TAU); c.stroke();
    dt(c, 0, 0, 6, K.GOLD, 0.6);
  });

  add('d', 'Pie Ghoomti', function (c, t) {
    var j, sizes = [0.3, 0.2, 0.35, 0.15], a = t * 0.3;
    for (j = 0; j < 4; j++) {
      var span = sizes[j] * TAU, off = 4 * Math.sin(t * 2 + j);
      c.save(); c.rotate(a); c.translate(Math.cos(a + j) * 0, 0);
      var mid = 0; for (var q = 0; q < j; q++) mid += sizes[q] * TAU; mid += span / 2;
      c.translate(Math.cos(mid) * off, Math.sin(mid) * off);
      c.fillStyle = A(j % 2 ? K.GOLD : K.IV, 0.55 + 0.1 * j);
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 66, mid - span / 2, mid + span / 2); c.closePath(); c.fill();
      c.restore();
    }
  });

  add('d', 'Rakba Graph', function (c, t) {
    var k, layer, N = 40;
    for (layer = 0; layer < 2; layer++) {
      c.beginPath(); c.moveTo(-100, 70);
      for (k = 0; k <= N; k++) {
        var x = -100 + k * 5, y = 10 + layer * 20 - 25 * Math.sin(x * 0.05 + t * (1 + layer * 0.4) + layer);
        c.lineTo(x, y);
      }
      c.lineTo(100, 70); c.closePath();
      c.fillStyle = A(layer ? K.GOLD : K.TEAL, layer ? 0.55 : 0.35); c.fill();
    }
  });

  add('d', 'Gauge ki Sui', function (c, t) {
    var j, v = 0.5 + 0.45 * Math.sin(t * 0.9);
    c.lineWidth = 12; c.strokeStyle = A(K.IV, 0.15); c.lineCap = 'butt';
    c.beginPath(); c.arc(0, 20, 70, Math.PI, 2 * Math.PI); c.stroke();
    c.strokeStyle = A(K.GOLD, 0.95);
    c.beginPath(); c.arc(0, 20, 70, Math.PI, Math.PI + v * Math.PI); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = A(K.IV, 0.6);
    for (j = 0; j <= 8; j++) {
      var a = Math.PI + j / 8 * Math.PI;
      c.beginPath(); c.moveTo(Math.cos(a) * 50, 20 + Math.sin(a) * 50); c.lineTo(Math.cos(a) * 58, 20 + Math.sin(a) * 58); c.stroke();
    }
    var na = Math.PI + v * Math.PI;
    c.strokeStyle = A(K.IV, 0.95); c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 20); c.lineTo(Math.cos(na) * 58, 20 + Math.sin(na) * 58); c.stroke();
    dt(c, 0, 20, 5, K.GOLD, 1);
  });

  add('d', 'Bikhri Nuqtay', function (c, t) {
    var i;
    c.strokeStyle = A(K.IV, 0.35); c.lineWidth = 1;
    c.beginPath(); c.moveTo(-85, 85); c.lineTo(-85, -85); c.lineTo(85, 85); c.stroke();
    for (i = 0; i < 30; i++) {
      var x = -75 + (i / 29) * 150 + Math.sin(i * 1.7) * 8;
      var y = 70 - (i / 29) * 110 * 0.8 - 20 * Math.abs(Math.sin(i * 2.3)) + 8 * Math.sin(t * 2 + i);
      dt(c, x, y, 2.4 + 1.6 * (0.5 + 0.5 * Math.sin(t * 3 + i)), i % 4 ? K.GOLD : K.IV, 0.9);
    }
  });

  add('d', 'Tah dar Bar', function (c, t) {
    var j, s;
    for (j = 0; j < 4; j++) {
      var x = -66 + j * 44, base = 66, cur = base;
      for (s = 0; s < 3; s++) {
        var h = 14 + 16 * (0.5 + 0.5 * Math.sin(t * 1.3 + j + s * 1.1));
        c.fillStyle = A(s === 0 ? K.GOLD : s === 1 ? K.TEAL : K.IV, 0.88);
        c.fillRect(x, cur - h, 28, h - 2);
        cur -= h;
      }
    }
  });

  add('d', 'Radar Jaal', function (c, t) {
    var r, j, n = 5;
    c.strokeStyle = A(K.IV, 0.25); c.lineWidth = 1;
    for (r = 1; r <= 4; r++) { L.poly(c, r * 18, n, -Math.PI / 2 + 0); c.stroke(); }
    c.beginPath();
    for (j = 0; j <= n; j++) {
      var a = -Math.PI / 2 + j * TAU / n, v = 0.5 + 0.45 * Math.sin(t * 1.1 + j * 1.9);
      var x = Math.cos(a) * 72 * v, y = Math.sin(a) * 72 * v;
      if (j) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.fillStyle = A(K.GOLD, 0.3); c.fill();
    c.strokeStyle = A(K.GOLD, 0.95); c.lineWidth = 2; c.stroke();
  });

  add('d', 'Kai Halqay Progress', function (c, t) {
    var j;
    for (j = 0; j < 3; j++) {
      var R = 58 - j * 16, f = (t * (0.25 + j * 0.15) + j * 0.3) % 1;
      c.lineWidth = 7; c.lineCap = 'round';
      c.strokeStyle = A(K.IV, 0.12);
      c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
      c.strokeStyle = A(j === 1 ? K.TEAL : K.GOLD, 0.95);
      c.beginPath(); c.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + f * TAU); c.stroke();
    }
  });

  /* ---------- Icon aur Logo (ic, 10) ---------- */
  add('ic', 'Kitab Khulti', function (c, t) {
    var sx = 0.15 + 0.85 * (0.5 + 0.5 * Math.sin(t * 1.1));
    c.lineWidth = 2; c.strokeStyle = A(K.GOLD, 0.95);
    c.save(); c.scale(sx, 1);
    c.fillStyle = A(K.IV, 0.95); c.fillRect(-66, -40, 62, 80); c.strokeRect(-66, -40, 62, 80);
    c.restore();
    c.save(); c.scale(sx, 1); c.scale(-1, 1);
    c.fillStyle = A(K.CREAM, 0.95); c.fillRect(-66, -40, 62, 80); c.strokeRect(-66, -40, 62, 80);
    c.restore();
    c.fillStyle = A(K.GOLD, 0.9); c.fillRect(-3, -44, 6, 88);
  });

  add('ic', 'Qalam ki Lakeer', function (c, t) {
    var per = 300, p = (t * 0.3) % 1, k, N = 120, n = 0;
    c.strokeStyle = A(K.GOLD, 0.95); c.lineWidth = 2.2; c.lineCap = 'round';
    c.beginPath();
    for (k = 0; k <= N; k++) {
      var x = -80 + k * 160 / N, y = 10 * Math.sin(k / N * TAU * 1.5);
      if (k) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.setLineDash([p * per, per]); c.stroke(); c.setLineDash([]);
    var hx = -80 + p * 160, hy = 10 * Math.sin(p * TAU * 1.5);
    c.save(); c.translate(hx, hy); c.rotate(-0.5);
    c.fillStyle = A(K.IV, 1); c.fillRect(-4, -28, 8, 30);
    c.fillStyle = A(K.GOLD, 1); c.beginPath(); c.moveTo(-4, 2); c.lineTo(4, 2); c.lineTo(0, 10); c.closePath(); c.fill();
    c.restore();
  });

  add('ic', 'Dil ki Dhadkan', function (c, t) {
    var s = 1 + 0.12 * Math.pow(Math.abs(Math.sin(t * 3)), 2);
    gl(c, 0, 0, 80, K.GOLD, 0.12);
    c.save(); c.scale(s, s);
    c.fillStyle = A(K.ROSE, 0.95); c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-70, -10, -35, -62, 0, -25);
    c.bezierCurveTo(35, -62, 70, -10, 0, 30); c.closePath(); c.fill(); c.stroke();
    c.restore();
  });

  add('ic', 'Hifazat ka Nishan', function (c, t) {
    var per = 320, p = (t * 0.35) % 1, show = Math.max(0, Math.min(1, (p - 0.55) * 4));
    function shield() {
      c.beginPath(); c.moveTo(0, -60); c.lineTo(50, -40); c.lineTo(50, 0);
      c.quadraticCurveTo(50, 45, 0, 60); c.quadraticCurveTo(-50, 45, -50, 0); c.lineTo(-50, -40); c.closePath();
    }
    c.lineWidth = 3; c.strokeStyle = A(K.GOLD, 0.95); c.lineJoin = 'round';
    c.setLineDash([p * per, per]); shield(); c.stroke(); c.setLineDash([]);
    if (show > 0) {
      c.strokeStyle = A(K.IV, show); c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-22, 0); c.lineTo(-6, 16); c.lineTo(24, -18); c.stroke();
    }
  });

  add('ic', 'Ghanti', function (c, t) {
    var sw = Math.sin(t * 5) * 0.3 * Math.exp(-((t * 0.8) % 2));
    c.save(); c.translate(0, -50); c.rotate(sw);
    c.fillStyle = A(K.GOLD, 0.95); c.beginPath();
    c.moveTo(-34, 70); c.quadraticCurveTo(-34, 0, 0, 0); c.quadraticCurveTo(34, 0, 34, 70);
    c.lineTo(42, 80); c.lineTo(-42, 80); c.closePath(); c.fill();
    dt(c, 0, 88, 7, K.GOLDB, 1);
    c.restore();
    c.fillStyle = A(K.IV, 0.8); c.fillRect(-2, -62, 4, 12);
  });

  add('ic', 'Khat', function (c, t) {
    var tip = -10 + 42 * Math.sin(t * 1.2);
    c.lineWidth = 2; c.strokeStyle = A(K.GOLD, 0.95);
    c.fillStyle = A(K.IV, 0.95); c.fillRect(-62, -38, 124, 76); c.strokeRect(-62, -38, 124, 76);
    c.beginPath(); c.moveTo(-62, 38); c.lineTo(-8, -4); c.moveTo(62, 38); c.lineTo(8, -4); c.stroke();
    c.fillStyle = A(K.CREAM, 0.98); c.beginPath(); c.moveTo(-62, -38); c.lineTo(0, tip); c.lineTo(62, -38); c.closePath();
    c.fill(); c.stroke();
  });

  add('ic', 'Ghari', function (c, t) {
    var j;
    c.lineWidth = 3; c.strokeStyle = A(K.GOLD, 0.95);
    c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.stroke();
    for (j = 0; j < 12; j++) {
      var a = j * TAU / 12;
      c.beginPath(); c.moveTo(Math.cos(a) * 54, Math.sin(a) * 54); c.lineTo(Math.cos(a) * 62, Math.sin(a) * 62); c.stroke();
    }
    c.lineCap = 'round';
    c.lineWidth = 5; c.strokeStyle = A(K.IV, 0.95);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t * 0.1 - Math.PI / 2) * 30, Math.sin(t * 0.1 - Math.PI / 2) * 30); c.stroke();
    c.lineWidth = 3; c.strokeStyle = A(K.GOLD, 0.95);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t * 0.8 - Math.PI / 2) * 48, Math.sin(t * 0.8 - Math.PI / 2) * 48); c.stroke();
    c.lineWidth = 1.2; c.strokeStyle = A(K.ROSE, 0.9);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t * 6 - Math.PI / 2) * 56, Math.sin(t * 6 - Math.PI / 2) * 56); c.stroke();
    dt(c, 0, 0, 3.5, K.GOLD, 1);
  });

  add('ic', 'Ghar Ki Chhat', function (c, t) {
    var by = -6 * Math.abs(Math.sin(t * 2)), g = 0.4 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2));
    c.save(); c.translate(0, by);
    c.fillStyle = A(K.IV, 0.95); c.fillRect(-44, -8, 88, 70);
    c.fillStyle = A(K.GOLD, 0.95); c.beginPath(); c.moveTo(-64, -6); c.lineTo(0, -66); c.lineTo(64, -6); c.closePath(); c.fill();
    c.fillStyle = A(K.EMD, 0.9); c.fillRect(-12, 24, 24, 38);
    c.fillStyle = A(K.GOLD, g); c.fillRect(-32, 0, 16, 16); c.fillRect(16, 0, 16, 16);
    c.restore();
  });

  add('ic', 'Logo Ghoomna', function (c, t) {
    var p = (t * 0.4) % 1, s = Math.min(1, p * 3), rot = (1 - s) * 2 * TAU;
    gl(c, 0, 0, 90, K.GOLD, 0.12 * s);
    c.save(); c.rotate(rot); c.scale(s, s);
    c.fillStyle = A(K.GOLD, 0.95); L.star(c, 60, 30, 6, 0); c.fill();
    c.fillStyle = A(K.EM, 0.95); L.poly(c, 18, 6, 0); c.fill();
    c.restore();
    var gx = -110 + ((t * 120) % 240);
    c.save(); c.beginPath(); c.rect(-70, -70, 140, 140); c.clip();
    c.strokeStyle = A(K.IV, 0.55); c.lineWidth = 3; c.beginPath(); c.moveTo(gx, -80); c.lineTo(gx + 20, 80); c.stroke();
    c.restore();
  });

  add('ic', 'Patta Ugta', function (c, t) {
    var s = 0.1 + 0.9 * (0.5 - 0.5 * Math.cos(t * 0.9)), sway = Math.sin(t * 1.3) * 0.12;
    c.lineWidth = 3; c.strokeStyle = A(K.GOLD, 0.9); c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 70); c.lineTo(0, 70 - 120 * s); c.stroke();
    c.save(); c.translate(0, 70 - 120 * s * 0.2); c.rotate(sway); c.scale(s, s);
    c.fillStyle = A(K.TEAL, 0.92);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-60, -30, 0, -110); c.quadraticCurveTo(60, -30, 0, 0); c.fill();
    c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 2 / Math.max(s, 0.2);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -100); c.stroke();
    c.restore();
  });
})();
