/* Motion Library: builds 100 tiles, starts them only on screen, one shared rAF loop for canvas and counters. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // [id, category, Roman Urdu label, mode, text]
  // modes: L letters, W words, N lines (split on |), P plain, C canvas (+ optional text), V counter, O odometer
  var T = [
    ['kin01','kin','Upar se utarta','L','Sabr'],
    ['kin02','kin','Uchhal kar girna','L','Shukr'],
    ['kin03','kin','Leher ki tarah','L','Khushi'],
    ['kin04','kin','Dhundli se roshan','L','Roshni'],
    ['kin05','kin','Pop hona','L','Safar'],
    ['kin06','kin','Flip hona','L','Mehnat'],
    ['kin07','kin','Tircha sarakna','L','Imaan'],
    ['kin08','kin','Sunehri chamak','P','Motion'],
    ['kin09','kin','Typewriter','P','Aaj ki baat'],
    ['kin10','kin','Harf simatna','L','Sukoon'],
    ['kin11','kin','Outline se bharna','P','Hadaf'],
    ['kin12','kin','Thartharahat','P','Bekarari'],
    ['kin13','kin','Ghoomte harf','L','Zindagi'],
    ['kin14','kin','Jhoolta harf','L','Dolna'],
    ['kin15','kin','Saans leti roshni','P','Dil'],
    ['kin16','kin','Rangeen saaya','P','Nikhar'],
    ['kin17','kin','Markaz se khulna','P','Pehchan'],
    ['kin18','kin','Tah hona','L','Qadam'],
    ['kin19','kin','Uchhalta harf','L','Hop'],
    ['kin20','kin','Lakeer kheenchna','P','Raasta'],
    ['kin21','kin','Behta harf','L','Dariya'],
    ['kin22','kin','Jhilmilana','L','Noor'],
    ['kin23','kin','Parda hatna','P','Parda'],
    ['kin24','kin','Phailna','P','Wusat'],
    ['kin25','kin','Bharosa','P','Bharosa'],

    ['cap01','cap','Lafz ubharna','W','Yeh video zaroor dekhein'],
    ['cap02','cap','Karaoke bharai','P','Ek ek lafz roshan hota hai'],
    ['cap03','cap','Pop box','P','Sach aur sabr'],
    ['cap04','cap','Neeche se patti','P','Aaj ka sabaq'],
    ['cap05','cap','Do line stack','N','Pehli baat|Dusri baat'],
    ['cap06','cap','Lafz pop','W','Har lafz aik aik karke aaye'],
    ['cap07','cap','Lafz neechay lakeer','W','Aik aik lafz ki lakeer'],
    ['cap08','cap','Glow caption','P','Roshan jumla'],
    ['cap09','cap','Cross fade lines','N','Pehli line|Doosri line'],
    ['cap10','cap','Upar sarakti lines','N','Pehla jumla|Doosra jumla|Teesra jumla'],
    ['cap11','cap','Bracket caption','P','Ahem baat'],
    ['cap12','cap','Speech bubble','P','Assalam o alaikum'],
    ['cap13','cap','Do rang patti','P','Do rang ka text'],
    ['cap14','cap','Emphasis lafz','W','Yeh lafz bara dikhta hai'],
    ['cap15','cap','Highlight patti','P','Sirf ek jumla'],

    ['l01','low','Naam ki patti','N','Aap ka naam|Chhota title'],
    ['l02','low','Markaz se lakeer','N','Title yahan|Subtitle'],
    ['l03','low','Box phailna','P','Title yahan'],
    ['l04','low','Lines alag hona','N','Naam|Kaam'],
    ['l05','low','Frame draw','P','Title'],
    ['l06','low','Ticker','P','Yeh ek demo ticker hai'],
    ['l07','low','Upar uthti patti','N','Naam aur kaam|Chhoti tafseel'],
    ['l08','low','Badge ghoomna','P','Naya'],
    ['l09','low','Parde band hona','P','Title card'],
    ['l10','low','Label ke neeche title','N','Series|Title yahan'],
    ['l11','low','Bar bharna','N','Naam|Tafseel'],
    ['l12','low','Card flip','P','Title card'],
    ['l13','low','Sunehra dust','C','Title'],
    ['l14','low','Side tab','N','Naam|Kaam'],
    ['l15','low','Ring title','P','Title'],

    ['tr01','tr','Bayen se wipe','P','Aage'],
    ['tr02','tr','Daayen se wipe','P','Peechhe'],
    ['tr03','tr','Gol iris','P','Iris'],
    ['tr04','tr','Tircha wipe','P','Wipe'],
    ['tr05','tr','Blinds','P','Blinds'],
    ['tr06','tr','Checker dissolve','P','Dissolve'],
    ['tr07','tr','Neeche se parda','P','Parda'],
    ['tr08','tr','Darwaza khulna','P','Darwaza'],
    ['tr09','tr','Zoom wipe','P','Zoom'],
    ['tr10','tr','Radial wipe','P','Ghoomta'],
    ['tr11','tr','Push slide','P','Push'],
    ['tr12','tr','Cube ghoomna','P','Cube'],
    ['tr13','tr','Heera reveal','P','Heera'],
    ['tr14','tr','Ellipse nikalna','P','Nikalna'],
    ['tr15','tr','Sparkle wipe','C','Sparkle'],

    ['n01','cnt','Ginti 0 se 100','V',''],
    ['n02','cnt','Ring percent','P','75%'],
    ['n03','cnt','Progress bar','P','60%'],
    ['n04','cnt','Segment bars','P','Load'],
    ['n05','cnt','SVG ring timer','P','Timer'],
    ['n06','cnt','Stopwatch','C',''],
    ['n07','cnt','Odometer','O',''],
    ['n08','cnt','Dot steps','P','Step'],
    ['n09','cnt','Gauge needle','P','Meter'],
    ['n10','cnt','Pie timer','P','Pie'],

    ['ar01','ar','Bismillah shimmer','P','بسم الله الرحمن الرحيم'],
    ['ar02','ar','Subhan Allah','P','سبحان الله'],
    ['ar03','ar','Alhamdulillah reveal','P','الحمد لله'],
    ['ar04','ar','Allahu Akbar glow','P','الله أكبر'],
    ['ar05','ar','Mashallah ring','P','ما شاء الله'],
    ['ar06','ar','Insha Allah frame','P','إن شاء الله'],
    ['ar07','ar','La ilaha illallah','C','لا إله إلا الله'],
    ['ar08','ar','Astaghfirullah','P','أستغفر الله'],
    ['ar09','ar','Subhan Allah wa bihamdihi','W','سبحان الله وبحمده'],
    ['ar10','ar','La hawla lantern','P','لا حول ولا قوة إلا بالله'],

    ['sp01','sp','Ring spinner','P',''],
    ['sp02','sp','Bounce dots','P',''],
    ['sp03','sp','Equaliser','P',''],
    ['sp04','sp','Orbit dot','P',''],
    ['sp05','sp','Crescent spin','P',''],
    ['sp06','sp','Morph square','P',''],
    ['sp07','sp','Pulse rings','P',''],
    ['sp08','sp','Sliding bar','P',''],
    ['sp09','sp','Dashed ring','P',''],
    ['sp10','sp','Particle orbit','C','']
  ];

  var CATNAME = {
    kin: 'Lafz ki harkat', cap: 'Reel caption', low: 'Naam aur title',
    tr: 'Transition aur wipe', cnt: 'Counter aur timer', ar: 'Arabic aur Islami lafz', sp: 'Loader aur spinner'
  };
  var CATORDER = ['kin', 'cap', 'low', 'tr', 'cnt', 'ar', 'sp'];
  var CATLABEL = {
    all: 'Sab', kin: 'Lafz ki harkat', cap: 'Reel caption', low: 'Naam aur title',
    tr: 'Transition', cnt: 'Counter aur timer', ar: 'Arabic lafz', sp: 'Loader'
  };

  // Number of decorative <i> children per tile (default 1).
  var IC = { tr08: 2, tr11: 2, n04: 6, n08: 6, sp02: 3, sp03: 5, sp07: 3, l05: 4, l09: 2 };

  var SVG = {
    n05: '<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="track" cx="60" cy="60" r="45"/><circle class="arc" cx="60" cy="60" r="45"/></svg>',
    ar05: '<svg viewBox="0 0 130 130" aria-hidden="true"><defs><path id="ar05ring" d="M65,65 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0"/></defs><text><textPath href="#ar05ring">ما شاء الله • ما شاء الله • </textPath></text></svg>'
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function stageInner(d) {
    var id = d[0], cat = d[1], mode = d[3], text = d[4] || '';
    var tcls = cat === 'ar' ? 't ar' : 't';
    var html = '';
    var body = '';
    if (mode === 'C') {
      html += '<canvas data-fx="' + id + '" aria-hidden="true"></canvas>';
      if (text) html += '<div class="' + tcls + '">' + esc(text) + '</div>';
    } else if (mode === 'V') {
      body = '<span class="num" data-to="100">0</span>';
    } else if (mode === 'O') {
      var col = '<span class="col"><span class="rail">' + [0,1,2,3,4,5,6,7,8,9].map(function (n) { return '<b>' + n + '</b>'; }).join('') + '</span></span>';
      body = col + col + col;
    } else if (mode === 'L') {
      body = text.split('').map(function (ch, i) {
        return '<span style="--i:' + i + '">' + (ch === ' ' ? '&nbsp;' : esc(ch)) + '</span>';
      }).join('');
    } else if (mode === 'W') {
      body = text.split(' ').map(function (w, i) {
        return '<span style="--i:' + i + '">' + esc(w) + '</span>';
      }).join(' ');
    } else if (mode === 'N') {
      body = text.split('|').map(function (w, i) {
        return '<span class="ln" style="--i:' + i + '">' + esc(w) + '</span>';
      }).join('');
    } else {
      body = esc(text);
    }
    if (mode !== 'C') {
      html += '<div class="' + tcls + '">' + body + '</div>';
    }
    if (SVG[id]) html += SVG[id];
    var n = IC[id] || 1;
    for (var k = 0; k < n; k++) html += '<i></i>';
    return html;
  }

  // ---------- Canvas drawings (one shared loop) ----------
  var TAU = Math.PI * 2;
  var DRAW = {
    l13: function (c, w, h, t) {
      c.fillStyle = '#f6dc92';
      for (var i = 0; i < 48; i++) {
        var sp = 0.2 + ((i * 13.7) % 1) * 0.5;
        var x = ((i * 47.13) % 1) * w + Math.sin(t + i) * 6;
        var y = h - ((t * sp * 60 + i * 31) % (h + 20));
        c.globalAlpha = 0.25 + ((i * 3.1) % 1) * 0.6;
        c.beginPath(); c.arc(x, y, 0.6 + ((i * 7.3) % 1) * 1.8, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    },
    tr15: function (c, w, h, t) {
      var x = ((t * 0.25) % 1) * (w + 40) - 20;
      c.fillStyle = '#1f7a55';
      c.fillRect(0, 0, Math.max(0, x), h);
      c.fillStyle = '#e2b65a';
      c.fillRect(0, 0, Math.max(0, x - 6), h);
      for (var k = 0; k < 16; k++) {
        var y = (k + 0.5) * h / 16;
        c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + k));
        c.fillStyle = '#f6dc92';
        c.beginPath(); c.arc(x + Math.sin(k * 1.7 + t * 2) * 5, y, 1.5 + (k % 3), 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    },
    n06: function (c, w, h, t) {
      var cx = w / 2, cy = h / 2 - 2, R = Math.min(w, h) * 0.36;
      c.strokeStyle = 'rgba(246,220,146,0.3)'; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
      for (var i = 0; i < 60; i++) {
        var a = i / 60 * TAU, len = i % 5 ? 4 : 9;
        c.strokeStyle = i % 5 ? 'rgba(246,220,146,0.35)' : '#e2b65a';
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2));
        c.lineTo(cx + Math.cos(a) * (R - 2 - len), cy + Math.sin(a) * (R - 2 - len));
        c.stroke();
      }
      var ang = ((t % 6) / 6) * TAU - Math.PI / 2;
      c.strokeStyle = '#f6dc92'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang) * R * 0.82, cy + Math.sin(ang) * R * 0.82); c.stroke();
      c.fillStyle = '#e2b65a'; c.beginPath(); c.arc(cx, cy, 4, 0, TAU); c.fill();
    },
    ar07: function (c, w, h, t) {
      for (var i = 0; i < 30; i++) {
        var x = ((i * 0.618 + t * 0.02 * (1 + (i % 3))) % 1) * w;
        var y = h * ((i * 0.37) % 1);
        c.globalAlpha = 0.2 + 0.6 * Math.abs(Math.sin(t * 1.3 + i));
        c.fillStyle = i % 2 ? '#f6dc92' : '#2e9a6c';
        c.beginPath(); c.arc(x, y, 1.2 + (i % 4) * 0.6, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    },
    sp10: function (c, w, h, t) {
      var cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.32;
      for (var i = 0; i < 14; i++) {
        var a = t * 2.2 - i * 0.22;
        var r = R + Math.sin(t * 2 + i) * 4;
        c.globalAlpha = (i + 1) / 14;
        c.fillStyle = '#f6dc92';
        c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.5 + (i / 14) * 4, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    }
  };

  // ---------- Shared loop ----------
  var items = [];
  var running = false;

  function sizeCanvas(cv) {
    var r = cv.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    return { w: w, h: h, dpr: dpr };
  }

  function tickAll(now) {
    var any = false;
    items = items.filter(function (it) { return it.host.isConnected; });
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it.host.classList.contains('on')) continue;
      any = true;
      it.fn(now / 1000);
    }
    if (any) requestAnimationFrame(tickAll);
    else running = false;
  }

  function kick() {
    if (!running && !reduce) {
      running = true;
      requestAnimationFrame(tickAll);
    }
  }

  // Attach canvas and counter behaviour inside root to the host (the element that carries .on).
  function attach(root, host) {
    root.querySelectorAll('canvas[data-fx]').forEach(function (cv) {
      var draw = DRAW[cv.getAttribute('data-fx')];
      if (!draw) return;
      var ctx = cv.getContext('2d');
      var fn = function (t) {
        var s = sizeCanvas(cv);
        ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
        ctx.clearRect(0, 0, s.w, s.h);
        draw(ctx, s.w, s.h, t);
      };
      if (reduce) { fn(1.5); } else { items.push({ host: host, fn: fn }); }
    });
    root.querySelectorAll('.num').forEach(function (el) {
      var to = +el.getAttribute('data-to') || 100;
      if (reduce) { el.textContent = to; return; }
      items.push({ host: host, fn: function (t) { el.textContent = Math.round(((t % 3) / 3) * to); } });
    });
  }

  // ---------- Build grid ----------
  var grid = document.getElementById('grid');
  var countEl = document.getElementById('count');
  var chipsEl = document.getElementById('chips');
  var searchEl = document.getElementById('q');
  var dlg = document.getElementById('big');
  var bigBox = document.getElementById('bigBox');
  var bigCat = document.getElementById('bigCat');
  var bigTitle = document.getElementById('bigTitle');
  var bigClose = document.getElementById('bigClose');

  var frag = document.createDocumentFragment();
  T.forEach(function (d) {
    var tile = document.createElement('article');
    tile.className = 'tile';
    tile.tabIndex = 0;
    tile.setAttribute('role', 'button');
    tile.setAttribute('aria-label', d[2]);
    tile.setAttribute('data-cat', d[1]);
    tile.setAttribute('data-label', d[2].toLowerCase());
    tile.innerHTML =
      '<div class="stage ' + d[1] + ' ' + d[0] + '" aria-hidden="true">' + stageInner(d) + '</div>' +
      '<span class="cat">' + esc(CATNAME[d[1]]) + '</span>' +
      '<h3>' + esc(d[2]) + '</h3>';
    frag.appendChild(tile);
  });
  grid.appendChild(frag);

  var tiles = Array.prototype.slice.call(grid.querySelectorAll('.tile'));
  tiles.forEach(function (tile) { attach(tile, tile); });

  // Start only on screen.
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var on = e.isIntersecting;
        e.target.classList.toggle('on', on);
        if (on) kick();
      });
    }, { rootMargin: '120px 0px' });
    tiles.forEach(function (tile) { io.observe(tile); });
  } else {
    tiles.forEach(function (tile) { tile.classList.add('on'); });
    kick();
  }

  // ---------- Filters and search ----------
  var activeCat = 'all';
  function applyFilters() {
    var q = searchEl.value.trim().toLowerCase();
    var shown = 0;
    tiles.forEach(function (tile) {
      var okCat = activeCat === 'all' || tile.getAttribute('data-cat') === activeCat;
      var okQ = !q || tile.getAttribute('data-label').indexOf(q) !== -1;
      var show = okCat && okQ;
      tile.hidden = !show;
      if (show) shown++;
    });
    countEl.textContent = shown + ' / ' + tiles.length + ' tiles dikh rahe hain';
  }

  function buildChips() {
    var counts = {};
    T.forEach(function (d) { counts[d[1]] = (counts[d[1]] || 0) + 1; });
    var keys = ['all'].concat(CATORDER);
    keys.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.setAttribute('data-f', k);
      b.setAttribute('aria-pressed', k === 'all' ? 'true' : 'false');
      b.textContent = CATLABEL[k] + ' (' + (k === 'all' ? T.length : counts[k]) + ')';
      b.addEventListener('click', function () {
        activeCat = k;
        chipsEl.querySelectorAll('.chip').forEach(function (c) {
          c.setAttribute('aria-pressed', c === b ? 'true' : 'false');
        });
        applyFilters();
      });
      chipsEl.appendChild(b);
    });
  }
  buildChips();
  searchEl.addEventListener('input', applyFilters);
  applyFilters();

  // ---------- Tap to enlarge ----------
  function openTile(tile) {
    var src = tile.querySelector('.stage');
    var wrap = document.createElement('div');
    wrap.className = 'big-wrap on';
    wrap.innerHTML = src.outerHTML;
    bigBox.innerHTML = '';
    bigBox.appendChild(wrap);
    bigCat.textContent = tile.querySelector('.cat').textContent;
    bigTitle.textContent = tile.querySelector('h3').textContent;
    if (!dlg.open) dlg.showModal();
    attach(wrap, wrap);
    kick();
  }

  grid.addEventListener('click', function (e) {
    var tile = e.target.closest('.tile');
    if (tile) openTile(tile);
  });
  grid.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var tile = e.target.closest && e.target.closest('.tile');
    if (tile) { e.preventDefault(); openTile(tile); }
  });
  bigClose.addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { bigBox.innerHTML = ''; });
})();
