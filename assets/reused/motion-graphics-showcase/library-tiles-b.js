/* Motion Library tiles: Islamic geometry that draws or rotates (i, 20). No text, no figures, abstract geometry only. */
(function () {
  'use strict';
  var L = window.LK, K = L.K, A = L.A, gl = L.gl, dt = L.dt, TAU = L.TAU;
  var T = window.LT_TILES;
  function add(k, l, f) { T.push({ k: k, l: l, f: f }); }

  function perimPoly(R, n) { return 2 * n * R * Math.sin(Math.PI / n); }

  add('i', 'Chaar Kone Sitara', function (c, t) {
    c.fillStyle = A(K.EM, 0.95); L.star(c, 74, 40, 8, t * 0.3); c.fill();
    c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 1.8; L.star(c, 74, 40, 8, t * 0.3); c.stroke();
    c.fillStyle = A(K.GOLD, 0.7); L.poly(c, 26, 8, -t * 0.5); c.fill();
  });

  add('i', 'Gulab Nuqsha', function (c, t) {
    var j, p = (t * 0.45) % 1;
    c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 1.6;
    for (j = 0; j < 8; j++) {
      var a = j * TAU / 8;
      c.beginPath(); c.arc(Math.cos(a) * 36, Math.sin(a) * 36, 36, a + Math.PI, a + Math.PI + p * TAU); c.stroke();
    }
    dt(c, 0, 0, 3, K.IV, 0.9);
  });

  add('i', 'Saat Pankhuri', function (c, t) {
    var j;
    for (j = 0; j < 7; j++) {
      var a = j * TAU / 7 + t * 0.25;
      c.strokeStyle = A(j % 2 ? K.IV : K.GOLD, 0.8);
      c.lineWidth = 1.5;
      c.beginPath(); c.arc(Math.cos(a) * 36, Math.sin(a) * 36, 36, 0, TAU); c.stroke();
    }
    c.strokeStyle = A(K.GOLD, 0.9); c.beginPath(); c.arc(0, 0, 72, 0, TAU); c.stroke();
  });

  add('i', 'Aath Kona Khaka', function (c, t) {
    var R = 66, per = perimPoly(R, 8), p = (t * 0.35) % 1;
    c.strokeStyle = A(K.GOLD, 0.95); c.lineWidth = 2.5;
    c.setLineDash([p * per, per]);
    L.poly(c, R, 8, 0); c.stroke();
    c.setLineDash([]);
    L.poly(c, 40, 8, Math.PI / 8); c.strokeStyle = A(K.IV, 0.4); c.lineWidth = 1; c.stroke();
  });

  add('i', 'Jurray Hue Kone', function (c, t) {
    var j;
    for (j = 0; j < 6; j++) {
      var a = j * TAU / 6, cx = Math.cos(a) * 38, cy = Math.sin(a) * 38;
      c.save(); c.translate(cx, cy); c.rotate((j % 2 ? -1 : 1) * t * 0.5);
      c.fillStyle = A(j % 2 ? K.GOLD : K.TEAL, 0.25);
      c.strokeStyle = A(K.GOLD, 0.85); c.lineWidth = 1.2;
      L.poly(c, 36, 6, 0); c.fill(); c.stroke();
      c.restore();
    }
  });

  add('i', 'Tile ka Naqsh', function (c, t) {
    var i, j;
    for (i = -1; i <= 1; i++) {
      for (j = -1; j <= 1; j++) {
        var dir = (i + j) % 2 ? 1 : -1;
        c.save(); c.translate(i * 58, j * 58); c.rotate(dir * t * 0.4);
        c.strokeStyle = A(K.GOLD, 0.8); c.lineWidth = 1.2;
        c.strokeRect(-26, -26, 52, 52);
        L.star(c, 26, 12, 4, 0); c.stroke();
        c.restore();
      }
    }
  });

  add('i', 'Khatati Ghoomaav', function (c, t) {
    var k, N = 300;
    c.lineWidth = 1.8;
    c.strokeStyle = A(K.GOLD, 0.9);
    c.beginPath();
    for (k = 0; k <= N; k++) {
      var th = k / N * TAU * 3;
      var r = 20 + 50 * (0.5 + 0.5 * Math.sin(2 * th + t));
      var x = Math.cos(th) * r, y = Math.sin(th) * r;
      if (k) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke();
  });

  add('i', 'Mandala Dhaancha', function (c, t) {
    var j, k;
    for (j = 1; j <= 4; j++) {
      var R = 18 + j * 14, dir = j % 2 ? 1 : -1;
      c.strokeStyle = A(j % 2 ? K.GOLD : K.IV, 0.75);
      c.lineWidth = 1.4;
      for (k = 0; k < 12; k++) {
        var a = dir * t * 0.3 + k * TAU / 12;
        c.beginPath();
        c.moveTo(Math.cos(a) * (R - 5), Math.sin(a) * (R - 5));
        c.lineTo(Math.cos(a) * (R + 5), Math.sin(a) * (R + 5));
        c.stroke();
      }
    }
  });

  add('i', 'Das Pankhuri', function (c, t) {
    var j;
    for (j = 0; j < 10; j++) {
      c.save(); c.rotate(j * TAU / 10 + t * 0.2);
      c.strokeStyle = A(j % 2 ? K.GOLD : K.IV, 0.75); c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(0, -44, 14, 34 + 6 * Math.sin(t * 2 + j), 0, 0, TAU); c.stroke();
      c.restore();
    }
    dt(c, 0, 0, 4, K.GOLD, 0.9);
  });

  add('i', 'Shehad ka Chhatta', function (c, t) {
    var q, r, s = 15;
    for (q = -3; q <= 3; q++) {
      for (r = -3; r <= 3; r++) {
        var x = s * Math.sqrt(3) * (q + r / 2), y = s * 1.5 * r;
        if (Math.abs(x) > 110 || Math.abs(y) > 110) continue;
        var w = 0.5 + 0.5 * Math.sin(x * 0.05 + y * 0.05 - t * 3);
        c.save(); c.translate(x, y);
        c.fillStyle = A(K.GOLD, 0.1 + 0.6 * w); L.poly(c, s - 2, 6, Math.PI / 6); c.fill();
        c.restore();
      }
    }
  });

  add('i', 'Gumbad ka Khaka', function (c, t) {
    var R = 50, per = Math.PI * R + 100, p = (t * 0.3) % 1;
    c.save(); c.translate(0, -25);
    c.strokeStyle = A(K.GOLD, 0.95); c.lineWidth = 2.5; c.lineCap = 'round';
    c.setLineDash([p * per, per]);
    c.beginPath(); c.moveTo(-R, 50); c.lineTo(-R, 0); c.arc(0, 0, R, Math.PI, 0); c.lineTo(R, 50); c.stroke();
    c.setLineDash([]);
    c.restore();
  });

  add('i', 'Jhoolta Fanoos', function (c, t) {
    c.save(); c.translate(0, -75); c.rotate(Math.sin(t * 1.2) * 0.35);
    c.strokeStyle = A(K.GOLD, 0.8); c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30); c.stroke();
    c.translate(0, 65);
    gl(c, 0, 0, 72, K.GOLD, 0.16);
    c.fillStyle = A(K.GOLD, 0.92); L.poly(c, 34, 8, Math.PI / 8); c.fill();
    c.fillStyle = A(K.EMD, 0.85); L.poly(c, 22, 8, Math.PI / 8); c.fill();
    gl(c, 0, 0, 20, K.GOLD, 0.7);
    c.restore();
  });

  add('i', 'Hilal ki Gardish', function (c, t) {
    var off = 18 + 18 * Math.sin(t * 0.9), j;
    gl(c, 0, 0, 90, K.GOLD, 0.12);
    c.fillStyle = A(K.GOLD, 0.96); c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill();
    c.fillStyle = A(K.EMD, 1); c.beginPath(); c.arc(off, -8, 46, 0, TAU); c.fill();
    for (j = 0; j < 5; j++) {
      dt(c, Math.cos(j * 1.3 + t * 0.2) * 84, Math.sin(j * 1.3 + t * 0.2) * 84, 1.6, K.IV, 0.7);
    }
  });

  add('i', 'Qatar dar Qatar', function (c, t) {
    var j;
    c.lineWidth = 2; c.lineCap = 'round';
    for (j = 0; j < 4; j++) {
      var R = 18 + j * 16, p = 0.5 + 0.5 * Math.sin(t * 1.2 - j * 0.6);
      c.strokeStyle = A(j % 2 ? K.GOLD : K.IV, 0.35 + 0.6 * p);
      c.beginPath(); c.moveTo(-R, 40); c.lineTo(-R, 0); c.arc(0, 0, R, Math.PI, 0); c.lineTo(R, 40); c.stroke();
    }
  });

  add('i', 'Khatt ka Ubharna', function (c, t) {
    var per = 240, p = (t * 0.35) % 1;
    c.lineCap = 'round';
    c.strokeStyle = A(K.IV, 0.15); c.lineWidth = 10;
    c.beginPath(); c.moveTo(-80, 40); c.bezierCurveTo(-40, -80, 40, 90, 80, -40); c.stroke();
    c.strokeStyle = A(K.GOLD, 0.95); c.lineWidth = 3.5;
    c.setLineDash([p * per, per]);
    c.beginPath(); c.moveTo(-80, 40); c.bezierCurveTo(-40, -80, 40, 90, 80, -40); c.stroke();
    c.setLineDash([]);
  });

  add('i', 'Tasbeeh ke Dane', function (c, t) {
    var i, N = 33, active = Math.floor(t * 3) % N;
    for (i = 0; i < N; i++) {
      var a = i / N * TAU - Math.PI / 2, x = Math.cos(a) * 70, y = Math.sin(a) * 70;
      if (i === active) {
        gl(c, x, y, 16, K.GOLD, 0.7);
        dt(c, x, y, 5.5, K.IV, 1);
      } else {
        dt(c, x, y, 3, K.GOLD, 0.5);
      }
    }
    dt(c, 0, 0, 2, K.GOLD, 0.6);
  });

  add('i', 'Spirograph Naqsh', function (c, t) {
    var R = 50, r = 20, d = 30, k, N = 300;
    var q = (t * 0.4) % 1, maxT = q * 4 * Math.PI;
    c.strokeStyle = A(K.GOLD, 0.9); c.lineWidth = 1.5; c.beginPath();
    for (k = 0; k <= N; k++) {
      var th = k / N * maxT;
      var x = (R - r) * Math.cos(th) + d * Math.cos((R - r) / r * th);
      var y = (R - r) * Math.sin(th) - d * Math.sin((R - r) / r * th);
      if (k) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke();
  });

  add('i', 'Aapas mein Gunthe Dayre', function (c, t) {
    var j, rot = t * 0.3;
    c.lineWidth = 1.3;
    for (j = 0; j < 6; j++) {
      var a = rot + j * TAU / 6;
      c.strokeStyle = A(j % 2 ? K.IV : K.GOLD, 0.7);
      c.beginPath(); c.arc(Math.cos(a) * 36, Math.sin(a) * 36, 36, 0, TAU); c.stroke();
    }
    c.strokeStyle = A(K.GOLD, 0.8); c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.stroke();
  });

  add('i', 'Ulte Ghoomte Jaal', function (c, t) {
    var k, dir;
    c.save();
    c.beginPath(); c.arc(0, 0, 80, 0, TAU); c.clip();
    c.lineWidth = 1;
    for (dir = -1; dir <= 1; dir += 2) {
      c.save(); c.rotate(dir * t * 0.35);
      c.strokeStyle = A(dir > 0 ? K.GOLD : K.IV, 0.55);
      c.beginPath();
      for (k = -7; k <= 7; k++) {
        c.moveTo(-100, k * 11); c.lineTo(100, k * 11);
      }
      c.stroke();
      c.restore();
    }
    c.restore();
  });

  add('i', 'Mehraab ka Khaka', function (c, t) {
    var L1 = 70, L2 = 60 * Math.PI, total = L1 + L2 + 70;
    var s = ((t * 0.35) % 1) * total, k;
    function pt(d) {
      if (d <= L1) return [-60, 80 - d];
      if (d <= L1 + L2) {
        var a = Math.PI + (d - L1) / 60;
        return [Math.cos(a) * 60, 10 + Math.sin(a) * 60];
      }
      return [60, 10 + (d - L1 - L2)];
    }
    c.save();
    c.translate(0, -15);
    c.lineWidth = 1.2;
    c.strokeStyle = A(K.GOLD, 0.3);
    c.beginPath();
    for (k = 0; k <= 120; k++) {
      var q = pt(k / 120 * total);
      if (k) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]);
    }
    c.stroke();
    c.strokeStyle = A(K.GOLD, 0.95);
    c.lineWidth = 2.2;
    c.beginPath();
    for (k = 0; k <= 120; k++) {
      var d = k / 120 * s, p = pt(d);
      if (k) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]);
    }
    c.stroke();
    var h = pt(s);
    gl(c, h[0], h[1], 14, K.GOLD, 0.6);
    dt(c, h[0], h[1], 4, K.IV, 1);
    c.restore();
  });
})();
