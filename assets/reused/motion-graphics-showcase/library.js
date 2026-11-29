/* Motion Library engine: builds the grid, filter, search, enlarge dialog and one shared animation loop.
   Tiles are defined in library-tiles-a.js to library-tiles-d.js (window.LT_TILES). */
(function () {
  'use strict';

  var TILES = window.LT_TILES || [];
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;

  var CATS = [
    { id: 'all', name: 'Sab' },
    { id: 's', name: 'Shakal aur Blob' },
    { id: 'p', name: 'Zarrat aur Pas-manzar' },
    { id: 'i', name: 'Islami Jyamiti' },
    { id: 'd', name: 'Data aur Chart' },
    { id: 'ic', name: 'Icon aur Logo' },
    { id: 'd3', name: '3D Asar' },
    { id: 'r', name: 'Reel 9:16' },
    { id: 'a', name: 'Awaz ki Lehrein' }
  ];
  var catName = {};
  CATS.forEach(function (c) { catName[c.id] = c.name; });

  var CSS_MARK = {
    cube: '<div class="lt-persp"><div class="lt-cube">' +
      '<span class="f1"></span><span class="f2"></span><span class="f3"></span>' +
      '<span class="f4"></span><span class="f5"></span><span class="f6"></span></div></div>',
    flip: '<div class="lt-persp"><div class="lt-flip"><span class="fr"></span><span class="bk"></span></div></div>',
    ring: '<div class="lt-persp"><div class="lt-ring">' + (function () {
      var s = '', k;
      for (k = 0; k < 12; k++) s += '<i style="--r:' + (k * 15) + 'deg"></i>';
      return s;
    })() + '</div></div>',
    floor: '<div class="lt-persp lt-floorw"><div class="lt-floor"></div></div>',
    coin: '<div class="lt-persp"><div class="lt-coin"><span class="cf"></span><span class="cb"></span></div></div>'
  };

  var grid = document.getElementById('lt-grid');
  var chips = document.getElementById('lt-chips');
  var qInput = document.getElementById('lt-q');
  var countEl = document.getElementById('lt-count');
  var emptyEl = document.getElementById('lt-empty');
  var dlg = document.getElementById('lt-dlg');
  var bigStage = document.getElementById('lt-big-stage');
  var bigName = document.getElementById('lt-big-name');
  var bigCat = document.getElementById('lt-big-cat');
  var closeBtn = document.getElementById('lt-close');

  var recs = [];
  var big = null;
  var active = 'all';
  var raf = 0;
  var lastTs = 0;

  function norm(s) { return String(s).toLowerCase().replace(/\s+/g, ' ').trim(); }

  /* size a record's canvas to its stage (CSS px) and the device pixel ratio */
  function sizeRec(rec) {
    if (!rec.cv || !rec.stage) return;
    var w = rec.stage.clientWidth, h = rec.stage.clientHeight;
    if (!w || !h) return;
    rec.w = w;
    rec.h = h;
    rec.cv.width = Math.round(w * DPR);
    rec.cv.height = Math.round(h * DPR);
  }

  /* draw one frame of a tile; the drawing space is 200 units wide, centred on 0,0 */
  function paint(rec, t) {
    var c = rec.ctx;
    if (!c || !rec.w) return;
    var s = rec.w / 200;
    var HU = rec.h / s;
    var pw = rec.cv.width, ph = rec.cv.height;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, pw, ph);
    c.setTransform(s * DPR, 0, 0, s * DPR, pw / 2, ph / 2);
    c.save();
    var g = c.createLinearGradient(0, -HU / 2, 0, HU / 2);
    g.addColorStop(0, '#0E4A3A');
    g.addColorStop(1, '#072E24');
    c.fillStyle = g;
    c.fillRect(-100, -HU / 2, 200, HU);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.setLineDash([]);
    rec.t.f(c, t, 200, HU);
    c.restore();
  }

  function paintStatic() {
    recs.forEach(function (r) { if (r.cv) paint(r, 1.3); });
    if (big) paint(big, 1.3);
  }

  /* one shared loop, capped near 30 fps, only drawing tiles that are on screen */
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    if (ts - lastTs < 33) return;
    lastTs = ts;
    var t = ts / 1000, i;
    for (i = 0; i < recs.length; i++) {
      if (recs[i].cv && recs[i].on) paint(recs[i], t);
    }
    if (big && big.on) paint(big, t);
  }

  function makeRec(tile) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'lt-tile';
    var stage = document.createElement('div');
    stage.className = 'lt-stage' + (tile.k === 'r' ? ' lt-reel' : '') + (tile.h ? ' lt-css' : '');
    var rec = { t: tile, el: el, stage: stage, cv: null, ctx: null, on: !hasIO, w: 0, h: 0 };
    if (tile.h) {
      stage.innerHTML = CSS_MARK[tile.h];
    } else {
      var cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      stage.appendChild(cv);
      rec.cv = cv;
      rec.ctx = cv.getContext('2d');
    }
    var lab = document.createElement('span');
    lab.className = 'lt-label';
    lab.textContent = tile.l;
    el.appendChild(stage);
    el.appendChild(lab);
    el.addEventListener('click', function () { openBig(rec); });
    el._rec = rec;
    return rec;
  }

  function buildChips() {
    CATS.forEach(function (cat) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lt-chip';
      b.textContent = cat.name;
      b.setAttribute('aria-pressed', cat.id === 'all' ? 'true' : 'false');
      b.addEventListener('click', function () {
        active = cat.id;
        var all = chips.querySelectorAll('.lt-chip');
        for (var i = 0; i < all.length; i++) all[i].setAttribute('aria-pressed', String(all[i] === b));
        applyFilter();
      });
      chips.appendChild(b);
    });
  }

  function applyFilter() {
    var term = norm(qInput.value), n = 0;
    recs.forEach(function (r) {
      var show = (active === 'all' || r.t.k === active) && (!term || norm(r.t.l).indexOf(term) !== -1);
      r.el.hidden = !show;
      if (show) n++;
    });
    countEl.textContent = n + ' / ' + recs.length;
    emptyEl.hidden = n !== 0;
  }

  function openBig(rec) {
    bigStage.innerHTML = '';
    bigStage.className = 'lt-stage lt-big' + (rec.t.k === 'r' ? ' lt-reel' : '') + (rec.t.h ? ' lt-css' : '');
    big = null;
    if (rec.t.h) {
      bigStage.innerHTML = rec.stage.innerHTML;
    } else {
      var cv = document.createElement('canvas');
      bigStage.appendChild(cv);
      big = { t: rec.t, stage: bigStage, cv: cv, ctx: cv.getContext('2d'), on: true, w: 0, h: 0 };
    }
    bigName.textContent = rec.t.l;
    bigCat.textContent = catName[rec.t.k];
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    if (big) {
      sizeRec(big);
      if (reduce) paint(big, 1.3);
    }
  }

  function closeBig() {
    if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
  }

  function init() {
    if (!grid || !TILES.length) return;
    recs = TILES.map(makeRec);
    recs.forEach(function (r) { grid.appendChild(r.el); });
    recs.forEach(sizeRec);
    buildChips();
    applyFilter();

    if (hasIO) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var rec = en.target._rec;
          rec.on = en.isIntersecting;
          rec.el.classList.toggle('is-off', !en.isIntersecting);
        });
      }, { rootMargin: '150px 0px' });
      recs.forEach(function (r) {
        r.el.classList.add('is-off');
        io.observe(r.el);
      });
    }

    qInput.addEventListener('input', applyFilter);
    closeBtn.addEventListener('click', closeBig);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeBig(); });
    dlg.addEventListener('close', function () { big = null; bigStage.innerHTML = ''; });

    var timer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        recs.forEach(sizeRec);
        if (big) sizeRec(big);
        if (reduce) paintStatic();
      }, 150);
    });

    if (reduce) paintStatic();
    else raf = requestAnimationFrame(frame);
  }

  init();
})();
