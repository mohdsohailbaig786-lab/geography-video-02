/* Motion Library: shared drawing helpers.
   Canvas tiles draw in a 200-unit space centred on 0,0.
   Square tiles are 200 x 200 units; reel tiles (9:16) are 200 x ~356 units. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var K = {
    EM: [19, 122, 95],
    EMD: [11, 83, 64],
    EMDK: [7, 46, 36],
    GOLD: [227, 185, 90],
    GOLDB: [184, 134, 43],
    IV: [251, 247, 238],
    CREAM: [248, 241, 220],
    TEAL: [45, 170, 140],
    ROSE: [214, 120, 96]
  };

  /* deterministic hash in 0..1 */
  function hs(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  /* rgba string with clamped alpha */
  function A(rgb, a) {
    a = a < 0 ? 0 : a > 1 ? 1 : a;
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a.toFixed(3) + ')';
  }

  /* soft radial glow */
  function gl(c, x, y, r, rgb, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, A(rgb, a));
    g.addColorStop(1, A(rgb, 0));
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }

  /* filled dot */
  function dt(c, x, y, r, rgb, a) {
    c.fillStyle = A(rgb, a);
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }

  /* regular polygon path, centred */
  function poly(c, R, n, rot) {
    c.beginPath();
    for (var i = 0; i < n; i++) {
      var a = rot + i * TAU / n - Math.PI / 2;
      var x = Math.cos(a) * R, y = Math.sin(a) * R;
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.closePath();
  }

  /* star path with n points, outer radius R1, inner radius R2 */
  function star(c, R1, R2, n, rot) {
    c.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 ? R2 : R1;
      var a = rot + i * Math.PI / n - Math.PI / 2;
      var x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.closePath();
  }

  /* wobbling blob outline, t drives the morph */
  function blob(c, R, amp, t, ph) {
    c.beginPath();
    for (var i = 0; i <= 64; i++) {
      var a = i / 64 * TAU;
      var r = R + amp * Math.sin(3 * a + t + ph) + amp * 0.5 * Math.sin(5 * a - t * 1.3);
      var x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.closePath();
  }

  /* superellipse: n = 2 is a circle, large n is a square */
  function sup(c, R, n) {
    c.beginPath();
    var p = 2 / n;
    for (var i = 0; i <= 96; i++) {
      var a = i / 96 * TAU, ca = Math.cos(a), sa = Math.sin(a);
      var x = R * Math.sign(ca) * Math.pow(Math.abs(ca), p);
      var y = R * Math.sign(sa) * Math.pow(Math.abs(sa), p);
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.closePath();
  }

  /* stroke an arc from a0 to a1 (radians) */
  function arcS(c, R, a0, a1, rgb, a, lw) {
    c.strokeStyle = A(rgb, a);
    c.lineWidth = lw;
    c.beginPath();
    c.arc(0, 0, R, a0, a1);
    c.stroke();
  }

  window.LK = {
    TAU: TAU, K: K, hs: hs, A: A, gl: gl, dt: dt,
    poly: poly, star: star, blob: blob, sup: sup, arcS: arcS
  };
  window.LT_TILES = window.LT_TILES || [];
})();
