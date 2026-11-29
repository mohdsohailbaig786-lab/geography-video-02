/* Overlay renderer for geography-video-02.
   render(t) draws every motion graphic for time t (seconds) on top of the NASA clip underneath.
   Frame capture is done by render.js, which calls init() once with scenes, captions and world data. */
(function () {
  'use strict';
  var NAVY = '#0b1f3a', YEL = '#ffc928', WHT = '#ffffff';
  var S = null, CAPS = [], WORLD = null, FEAT = null, root = null;
  var TOTAL = 618.98;

  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function ease(x) { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function rnd(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function fmtNum(v, f) {
    if (f === 'lakh') return (v / 100000).toFixed(0) + ' लाख';
    return Math.round(v).toLocaleString('en-IN');
  }
  function sceneAt(t) {
    for (var i = 0; i < S.scenes.length; i++) { var s = S.scenes[i]; if (t >= s.start && t < s.end) return s; }
    return null;
  }

  /* ---------- motion graphics ---------- */
  function duneWaves(t, alpha) {
    var out = '';
    for (var i = 0; i < 7; i++) {
      var base = 300 + i * 110, A = 26 + 6 * Math.sin(t * 0.4 + i), k = 0.0055 + i * 0.0004, w = 0.9 + i * 0.15;
      var d = 'M0 ' + base;
      for (var x = 0; x <= 1920; x += 24) {
        var y = base + A * Math.sin(k * x + w * t + i * 1.3) + 12 * Math.sin(0.02 * x - t * 0.7 + i);
        d += ' L' + x + ' ' + y.toFixed(1);
      }
      out += '<path d="' + d + '" fill="none" stroke="' + YEL + '" stroke-width="' + (i % 2 ? 2 : 3) + '" opacity="' + (alpha * (0.18 + 0.05 * i)).toFixed(3) + '"/>';
    }
    return out;
  }
  function sandDrift(t, alpha, n) {
    var out = '';
    n = n || 70;
    for (var i = 0; i < n; i++) {
      var sp = 40 + rnd(i) * 80;
      var x = ((rnd(i + 3) * 2100 - t * sp) % 2100 + 2100) % 2100 - 90;
      var y = 180 + rnd(i + 7) * 820 + 14 * Math.sin(t * 2 + i);
      out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (1 + rnd(i + 11) * 2.4).toFixed(2) + '" fill="' + WHT + '" opacity="' + (alpha * 0.35).toFixed(3) + '"/>';
    }
    return out;
  }
  function mapLayer(sc, s, t, x0, y0, w, h) {
    var m = sc.map, p0 = Math.min(1, Math.max(0, (t - sc.start) / 3.5));
    var e = ease(p0);
    var scale = 260 + (m.scale ? (m.scale * 260 - 260) : 0) * e;
    var rot = [-(m.lon || 0) * e, -(m.lat || 0) * e, 0];
    var proj = d3.geoOrthographic().translate([x0 + w / 2, y0 + h / 2]).scale(scale).clipAngle(90).rotate(rot);
    var path = d3.geoPath(proj);
    var g = path({ type: 'Sphere' });
    var body = '<path d="' + g + '" fill="#10305a" stroke="' + YEL + '" stroke-width="1.5" opacity="0.92"/>';
    body += '<path d="' + path(FEAT) + '" fill="#1e4a7c" stroke="' + WHT + '" stroke-width="0.6" opacity="0.95"/>';
    if (m.type === 'arc' && m.from && m.to) {
      var ip = d3.geoInterpolate(m.from, m.to), n = 60, pts = [];
      var k = ease(clamp((t - sc.start - 1) / 4));
      for (var i = 0; i <= n * k; i++) pts.push(ip(i / n));
      if (pts.length > 1) body += '<path d="' + path({ type: 'LineString', coordinates: pts }) + '" fill="none" stroke="' + YEL + '" stroke-width="5" stroke-linecap="round"/>';
    }
    if (m.label && e > 0.6) {
      var c = proj([m.lon || 0, m.lat || 0]);
      if (c) body += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (10 + 4 * Math.sin(t * 6)).toFixed(1) + '" fill="' + YEL + '" opacity="0.85"/>';
      body += '<text x="' + (x0 + w / 2) + '" y="' + (y0 + h - 16) + '" text-anchor="middle" font-size="40" font-weight="700" fill="' + YEL + '">' + esc(m.label) + '</text>';
    }
    return body;
  }
  function numberedCard(sc, t) {
    var p = (t - sc.start - 0.2) / 0.5;
    if (p < 0 || t > sc.start + 4.2) return '';
    var x = -700 + 780 * ease(p);
    if (t > sc.start + 3.8) x -= 900 * ease((t - sc.start - 3.8) / 0.4);
    var num = sc.number ? '<div style="position:absolute;left:0;top:0;width:150px;height:130px;background:' + NAVY + ';color:' + YEL + ';font-size:96px;font-weight:700;line-height:130px;text-align:center">' + sc.number + '</div>' : '';
    return '<div style="position:absolute;left:' + x.toFixed(1) + 'px;top:90px;width:1000px;height:130px;background:' + YEL + ';border-radius:0 14px 14px 0;overflow:hidden">' + num +
      '<div style="position:absolute;left:' + (sc.number ? 190 : 40) + 'px;top:0;height:130px;line-height:130px;font-size:58px;font-weight:700;color:' + NAVY + '">' + esc(sc.title) + '</div></div>';
  }
  function counters(sc, t) {
    var out = '';
    var cs = sc.counters || [];
    cs.forEach(function (c, i) {
      if (t < c.at) return;
      if (i + 1 < cs.length && t >= cs[i + 1].at) return;
      var p = ease((t - c.at) / 2.4), v = c.value * p;
      if (c.value < 0) v = c.value * p;
      out += '<div style="position:absolute;left:120px;top:210px;width:640px;text-align:center;background:' + NAVY + 'dd;border-left:8px solid ' + YEL + ';padding:18px 0 14px">' +
        '<div style="font-size:120px;font-weight:700;color:' + YEL + ';line-height:1.05">' + fmtNum(v, c.format) + '</div>' +
        '<div style="font-size:38px;color:' + WHT + ';margin-top:6px">' + esc(c.label) + '</div></div>';
    });
    return out;
  }
  function boxes(sc, t) {
    var out = '';
    if (sc.dune_types) sc.dune_types.forEach(function (d, i) {
      if (t < d.at) return;
      out += '<div style="position:absolute;left:' + (120 + i * 0) + 'px;top:' + (360 + i * 110) + 'px;font-size:50px;font-weight:700;color:' + WHT + ';background:' + NAVY + 'cc;padding:8px 24px;border-left:10px solid ' + YEL + ';transform:translateX(' + (-60 * (1 - ease((t - d.at) / 0.5))) + 'px);opacity:' + ease((t - d.at) / 0.5) + '">' + esc(d.text) + '</div>';
    });
    if (sc.causes) sc.causes.forEach(function (d, i) {
      if (t < d.at) return;
      out += '<div style="position:absolute;left:120px;top:' + (240 + i * 150) + 'px;width:880px;font-size:48px;color:' + WHT + ';background:' + NAVY + 'e6;padding:20px 28px;border-left:12px solid ' + YEL + ';opacity:' + ease((t - d.at) / 0.4) + ';transform:translateY(' + (20 * (1 - ease((t - d.at) / 0.4))) + 'px)">' +
        '<span style="color:' + YEL + ';font-weight:700;margin-right:18px">' + (i + 1) + '</span>' + esc(d.text) + '</div>';
    });
    if (sc.kind === 'recap' && (sc.recap_items || sc.items)) {
      var items = sc.recap_items || sc.items;
      items.forEach(function (d, i) {
        if (t < d.at) return;
        out += '<div style="position:absolute;left:120px;top:' + (200 + i * 120) + 'px;width:1180px;font-size:50px;color:' + WHT + ';background:' + NAVY + 'e6;padding:16px 28px;border-left:12px solid ' + YEL + ';opacity:' + ease((t - d.at) / 0.4) + '">' +
          '<span style="color:' + YEL + ';font-weight:700;margin-right:18px">' + (i + 1) + '</span>' + esc(d.text) + '</div>';
      });
    }
    if (sc.fat_bar && t >= sc.fat_bar.at) {
      var f = ease((t - sc.fat_bar.at) / 3);
      out += '<div style="position:absolute;left:120px;top:300px;width:1000px;height:80px;background:' + NAVY + 'e6;border:4px solid ' + YEL + '"><div style="height:100%;width:' + (f * 0.9 * 100) + '%;background:' + YEL + '"></div></div>' +
        '<div style="position:absolute;left:120px;top:400px;font-size:44px;color:' + WHT + '">' + esc(sc.fat_bar.label_fat) + ': 0 से 100 तक</div>';
    }
    return out;
  }
  function quizLayer(sc, t) {
    var out = '';
    (sc.items || []).forEach(function (q) {
      if (t < q.q_at || t > q.a_at + 4.5) return;
      var inQ = t < q.a_at;
      out += '<div style="position:absolute;left:120px;top:220px;width:1400px;background:' + (inQ ? YEL : NAVY) + 'f0;color:' + (inQ ? NAVY : WHT) + ';padding:36px 48px;border-radius:14px;font-size:58px;font-weight:700;opacity:' + ease((t - q.q_at) / 0.4) + '">' +
        (inQ ? 'सवाल: ' + esc(q.q) : 'जवाब: <span style="color:' + YEL + '">' + esc(q.a) + '</span>') + '</div>';
    });
    return out;
  }
  function endCard(sc, t) {
    var a = ease((t - sc.start) / 1.5);
    return '<div style="position:absolute;left:0;top:0;width:1920px;height:1080px;background:' + NAVY + 'cc;opacity:' + a + '"></div>' +
      '<div style="position:absolute;left:0;top:360px;width:1920px;text-align:center;font-size:110px;font-weight:700;color:' + YEL + ';opacity:' + a + '">[CHANNEL NAME]</div>' +
      '<div style="position:absolute;left:0;top:520px;width:1920px;text-align:center;font-size:52px;color:' + WHT + ';opacity:' + a + '">सब्सक्राइब करें और घंटी दबाएं</div>';
  }
  function captionLayer(t) {
    var c = null;
    for (var i = 0; i < CAPS.length; i++) if (t >= CAPS[i].start && t < CAPS[i].end) { c = CAPS[i]; break; }
    if (!c) return '';
    var active = -1;
    for (var k = 0; k < c.words.length; k++) if (t >= c.words[k].s && t < c.words[k].e) active = k;
    var words = c.words.map(function (w, k) {
      var col = k === active ? YEL : (k < active ? WHT : 'rgba(255,255,255,0.55)');
      return '<span style="color:' + col + ';margin-right:14px">' + esc(w.t) + '</span>';
    }).join('');
    var spk = S.speakers[String(c.speaker)] || { name: '' };
    var badgeBg = c.speaker === 0 ? YEL : WHT;
    return '<div style="position:absolute;left:150px;top:880px;width:1620px;height:120px;background:' + NAVY + 'e8;border-radius:12px;"></div>' +
      '<div style="position:absolute;left:170px;top:902px;width:1580px;font-size:44px;line-height:1.35;color:' + WHT + '">' + words + '</div>' +
      '<div style="position:absolute;left:150px;top:820px;background:' + badgeBg + ';color:' + NAVY + ';font-size:34px;font-weight:700;padding:6px 22px;border-radius:8px">' + esc(spk.name) + '</div>';
  }
  function transitionLayer(t) {
    for (var i = 1; i < S.scenes.length; i++) {
      var b = S.scenes[i].start, half = 0.3;
      if (t < b - half || t > b + half) continue;
      var p = (t - (b - half)) / (2 * half), kind = S.scenes[i - 1].transition_out || 'wipe_left';
      var cover = p < 0.5 ? ease(p * 2) : 1 - ease((p - 0.5) * 2);
      var c = cover * 100, clip;
      if (kind === 'wipe_right') clip = 'polygon(' + (100 - c) + '% 0,100% 0,100% 100%,' + (100 - c) + '% 100%)';
      else if (kind === 'slide_up') clip = 'polygon(0 ' + (100 - c) + '%,100% ' + (100 - c) + '%,100% 100%,0 100%)';
      else if (kind === 'diagonal_wipe') clip = 'polygon(0 0,' + (c * 2.2) + '% 0,' + (c * 1.2 - 20) + '% 100%,0 100%)';
      else if (kind === 'iris' || kind === 'circle_iris') clip = 'circle(' + (c * 0.9 + 0.5) + '% at 50% 50%)';
      else clip = 'polygon(' + c + '% 0,100% 0,100% 100%,' + c + '% 100%)';
      return '<div style="position:absolute;left:0;top:0;width:1920px;height:1080px;background:' + NAVY + ';clip-path:' + clip + '"></div>';
    }
    return '';
  }
  function progress(t) {
    return '<div style="position:absolute;left:0;top:1062px;width:' + (t / TOTAL * 1920).toFixed(1) + 'px;height:8px;background:' + YEL + '"></div>';
  }

  /* ---------- frame ---------- */
  function render(t) {
    var sc = sceneAt(t);
    var html = '';
    if (sc) {
      html += '<div style="position:absolute;left:0;top:0;width:1920px;height:1080px;background:linear-gradient(180deg,rgba(11,31,58,0.10),rgba(11,31,58,0.55));"></div>';
      var svg = '';
      if (sc.motion && sc.motion.indexOf('dune_waves') >= 0) svg += duneWaves(t, 1);
      if (sc.motion && sc.motion.indexOf('sand_drift') >= 0) svg += sandDrift(t, 1, 70);
      if (sc.clip) html += '<div style="position:absolute;left:0;top:640px;width:1920px;height:440px;background:linear-gradient(180deg,rgba(11,31,58,0),rgba(11,31,58,0.94) 30%)"></div>';
      if (sc.map) svg += '<g clip-path="url(#mc)">' + mapLayer(sc, S, t, 1190, 200, 620, 560) + '</g>';
      if (svg) html += '<svg width="1920" height="1080" viewBox="0 0 1920 1080"><defs><clipPath id="mc"><rect x="1190" y="200" width="620" height="560"/></clipPath></defs>' + svg + '</svg>';
      html += numberedCard(sc, t);
      html += counters(sc, t);
      html += boxes(sc, t);
      if (sc.kind === 'quiz') html += quizLayer(sc, t);
      if (sc.kind === 'end_card') html += endCard(sc, t);
      else if (sc.kind === 'outro') html += '<div style="position:absolute;left:0;top:440px;width:1920px;text-align:center;font-size:64px;color:' + YEL + ';opacity:' + ease((t - sc.start) / 1) + '">' + esc(sc.title) + '</div>';
      if (sc.kind !== 'end_card') html += captionLayer(t);
    }
    html += transitionLayer(t);
    html += progress(t);
    root.innerHTML = html;
  }

  window.init = function (data) {
    S = data.spec; CAPS = data.captions; WORLD = data.world;
    root = document.getElementById('root');
    var land = topojson.feature(WORLD, WORLD.objects.countries);
    FEAT = land;
    window.render = render;
    return true;
  };
})();
