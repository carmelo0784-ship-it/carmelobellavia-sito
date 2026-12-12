/* Carmelo Bellavia Events — main.js (nessuna dipendenza esterna) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PHONE = '393881511925', EMAIL = 'carmelo0784@gmail.com';
  /* FOTO (opzionali): quando carichi le immagini in assets/img/, scrivi qui il nome del file.
     Esempio: pro: 'assets/img/setup-pro.jpg'  — lascia '' per non usarle. */
  var PHOTOS = { start: '', pro: '', elite: '' };

  /* ================= NAV ================= */
  var nav = $('#nav'), burger = $('#burger'), menu = $('#menu'), progress = $('#progress'), fab = $('#fab');
  function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Apri il menu'); }
  burger.addEventListener('click', function () {
    var o = !menu.classList.contains('open');
    menu.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o);
    burger.setAttribute('aria-label', o ? 'Chiudi il menu' : 'Apri il menu');
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY, max = root.scrollHeight - innerHeight;
      nav.classList.toggle('solid', y > 24);
      progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
      var ct = $('#contatti').getBoundingClientRect().top;
      fab.classList.toggle('show', y > innerHeight * 0.7 && ct > innerHeight * 0.45);
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ================= REVEAL + COUNTERS ================= */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
      $$('[data-count]', e.target).forEach(countUp);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  $$('.rv').forEach(function (el) { io ? io.observe(el) : el.classList.add('in'); });
  function countUp(el) {
    var to = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = to + suf; return; }
    var t0 = performance.now(), d = 1400;
    (function step(t) {
      var p = Math.min(1, (t - t0) / d), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.textContent = v + suf; if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ================= MOOD (colore luci) ================= */
  var MOODS = [{ n: 'Violet', h: 268 }, { n: 'Blue', h: 212 }, { n: 'Pink', h: 322 }, { n: 'Fire', h: 8 }, { n: 'Aqua', h: 176 }];
  var moodI = 0, hue = 268, hueT = 268, hueDirty = false;
  function setMood(i) {
    moodI = (i + MOODS.length) % MOODS.length; hueT = MOODS[moodI].h;
    $$('.moodTxt').forEach(function (t) { t.textContent = 'Mood: ' + MOODS[moodI].n; });
    if (reduce) { hue = hueT; root.style.setProperty('--h', hue); }
  }
  $$('.moodBtn').forEach(function (b) { b.addEventListener('click', function () { setMood(moodI + 1); }); });
  function stepHue() {
    var d = ((hueT - hue + 540) % 360) - 180;
    if (Math.abs(d) < 0.4) { if (hue !== hueT) { hue = hueT; root.style.setProperty('--h', hue); } return; }
    hue = (hue + d * 0.08 + 360) % 360; root.style.setProperty('--h', hue.toFixed(1));
  }

  /* ================= BEAT (sintetizzato, nessun file audio) ================= */
  var Beat = (function () {
    var ac, master, an, nb, timer, step = 0, nextT = 0, on = false, data = null;
    var BPM = 124, SPS = 60 / BPM / 4, notes = [55, 55, 65.41, 49];
    function init() {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ac = new AC(); master = ac.createGain(); master.gain.value = 0.55;
      var comp = ac.createDynamicsCompressor(); an = ac.createAnalyser(); an.fftSize = 128; an.smoothingTimeConstant = 0.78;
      master.connect(comp); comp.connect(an); an.connect(ac.destination); data = new Uint8Array(an.frequencyBinCount);
      var len = ac.sampleRate, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; nb = b; return true;
    }
    function env(g, t, a, dec) { g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(0.001, t + dec); }
    function kick(t) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); env(g, t, 1, 0.38); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.4); }
    function noise(t, type, f, q, a, dec) { var s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; fl.type = type; fl.frequency.value = f; fl.Q.value = q; env(g, t, a, dec); s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dec + 0.05); }
    function bass(t, f) { var o = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(700, t); fl.frequency.exponentialRampToValueAtTime(140, t + 0.2); env(g, t, 0.3, 0.22); o.connect(fl); fl.connect(g); g.connect(master); o.start(t); o.stop(t + 0.25); }
    function sched(s, t) {
      if (s % 4 === 0) kick(t);
      if (s % 4 === 2) noise(t, 'highpass', 7500, 0.7, 0.22, 0.14);
      else if (s % 2 === 1) noise(t, 'highpass', 8500, 0.7, 0.07, 0.04);
      if (s === 4 || s === 12) noise(t, 'bandpass', 1500, 1.2, 0.4, 0.16);
      if (s % 4 === 3 || s % 8 === 2) bass(t, notes[(s >> 2) % 4]);
    }
    function tick() { while (nextT < ac.currentTime + 0.12) { sched(step % 16, nextT); nextT += SPS; step++; } }
    return {
      get on() { return on; },
      start: function () { if (!ac && !init()) return false; ac.resume(); master.gain.cancelScheduledValues(0); master.gain.setValueAtTime(0.55, ac.currentTime); step = 0; nextT = ac.currentTime + 0.06; timer = setInterval(tick, 25); on = true; return true; },
      stop: function () { if (!on) return; on = false; clearInterval(timer); master.gain.setTargetAtTime(0, ac.currentTime, 0.05); },
      freq: function () { if (!an) return null; an.getByteFrequencyData(data); return data; }
    };
  })();
  var beatBtn = $('#beatBtn'), beatTxt = $('#beatTxt'), beatIcon = $('#beatIcon');
  function setBeat(v) {
    if (v && !Beat.start()) { beatTxt.textContent = 'Audio non supportato'; return; }
    if (!v) Beat.stop();
    beatBtn.setAttribute('aria-pressed', v);
    beatTxt.textContent = v ? 'Ferma il beat' : 'Fai partire il beat';
    beatIcon.innerHTML = v ? '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>' : '<path d="M7 4.5v15l13-7.5z"/>';
  }
  beatBtn.addEventListener('click', function () { setBeat(!Beat.on); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && Beat.on) setBeat(false); });
  var pulse = 0;

  /* ================= HERO CANVAS ================= */
  var hero = $('#top'), cv = $('#heroCanvas'), cx = cv.getContext('2d');
  var W = 0, H = 0, dpr = 1, heroVis = true, stageVis = false;
  var ptr = { x: 0, y: 0, in: false }, ripples = [];
  var parts = []; for (var i = 0; i < 64; i++) parts.push({ x: Math.random(), y: Math.random(), s: Math.random() * 1.6 + 0.5, v: Math.random() * 0.00035 + 0.00008, p: Math.random() * 6 });
  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2); var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduce) drawHero(0);
  }
  addEventListener('resize', sizeCanvas); sizeCanvas();
  hero.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.in = true; });
  hero.addEventListener('pointerleave', function () { ptr.in = false; });
  hero.addEventListener('pointerdown', function (e) {
    if (e.target.closest('a,button')) return;
    var r = cv.getBoundingClientRect(); ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }); setMood(moodI + 1);
  });
  function hsla(h, l, a) { return 'hsla(' + ((h % 360 + 360) % 360).toFixed(0) + ',100%,' + l + '%,' + a.toFixed(3) + ')'; }
  function drawHero(t) {
    cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
    var n = W < 600 ? 3 : 5, len = H * 1.3, i, k;
    for (i = 0; i < n; i++) {
      var ox = W * (i + 0.5) / n, oy = -20, ang = Math.sin(t * 0.0006 * (1 + i * 0.17) + i * 1.9) * 0.5;
      if (i === 0 && ptr.in) ang = Math.atan2(ptr.x - ox, ptr.y - oy);
      var sp = 0.075 + pulse * 0.05, ex = ox + Math.sin(ang) * len, ey = oy + Math.cos(ang) * len;
      var g = cx.createLinearGradient(ox, oy, ex, ey), hh = hue + (i % 2 ? 42 : -34), a = 0.34 * (1 + pulse * 0.9);
      g.addColorStop(0, hsla(hh, 70, a)); g.addColorStop(0.6, hsla(hh, 60, a * 0.3)); g.addColorStop(1, hsla(hh, 60, 0));
      cx.fillStyle = g; cx.beginPath(); cx.moveTo(ox, oy);
      cx.lineTo(ox + Math.sin(ang - sp) * len, oy + Math.cos(ang - sp) * len);
      cx.lineTo(ox + Math.sin(ang + sp) * len, oy + Math.cos(ang + sp) * len); cx.closePath(); cx.fill();
    }
    // glow dal basso
    var rg = cx.createRadialGradient(W / 2, H, 0, W / 2, H, Math.max(W, H) * 0.7);
    rg.addColorStop(0, hsla(hue, 60, 0.28 + pulse * 0.3)); rg.addColorStop(1, hsla(hue, 60, 0)); cx.fillStyle = rg; cx.fillRect(0, 0, W, H);
    // particelle
    for (i = 0; i < parts.length; i++) {
      var p = parts[i]; if (!reduce) { p.y -= p.v * 16; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); } }
      var px = p.x * W + Math.sin(t * 0.0008 + p.p) * 14, py = p.y * H;
      if (ptr.in) { var dx = px - ptr.x, dy = py - ptr.y, d2 = dx * dx + dy * dy; if (d2 < 14400) { var f = (1 - d2 / 14400) * 30, d = Math.sqrt(d2) || 1; px += dx / d * f; py += dy / d * f; } }
      cx.fillStyle = hsla(hue + 20, 85, 0.65); cx.beginPath(); cx.arc(px, py, p.s * (1 + pulse), 0, 6.283); cx.fill();
    }
    // equalizer
    var N = W < 600 ? 26 : 56, bw = W / N, fq = Beat.on || pulse > 0.02 ? Beat.freq() : null;
    var bg = cx.createLinearGradient(0, H, 0, H * 0.74); bg.addColorStop(0, hsla(hue + 30, 68, 0.75)); bg.addColorStop(1, hsla(hue, 70, 0));
    cx.fillStyle = bg;
    for (k = 0; k < N; k++) {
      var idle = 0.02 + 0.018 * (Math.sin(t * 0.0022 + k * 0.55) + 1), v = fq ? fq[Math.min(fq.length - 1, Math.floor(k / N * 44) + 1)] / 255 : 0;
      var near = ptr.in ? Math.exp(-Math.pow((k * bw - ptr.x) / (W * 0.1), 2)) * 0.05 : 0;
      var bh = (idle + v * 0.2 + near) * H; cx.fillRect(k * bw + bw * 0.2, H - bh, bw * 0.6, bh);
    }
    // ripple
    var now = performance.now();
    ripples = ripples.filter(function (r) { return now - r.t < 1000; });
    ripples.forEach(function (r) { var q = (now - r.t) / 1000; cx.strokeStyle = hsla(hue + 20, 75, 0.7 * (1 - q)); cx.lineWidth = 2; cx.beginPath(); cx.arc(r.x, r.y, q * 220, 0, 6.283); cx.stroke(); });
    cx.globalCompositeOperation = 'source-over';
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { heroVis = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    new IntersectionObserver(function (es) { stageVis = es[0].isIntersecting; }, { threshold: 0 }).observe($('#stageWrap'));
  }

  /* ================= STAGE (setup + extra) ================= */
  var SETUPS = {
    start: { name: 'Start', sub: 'Illuminazione ambiente', luci: 'Illuminazione ambiente con 2 par led RGBW.', fx: false, short: 'START (2 par led RGBW)' },
    pro: { name: 'Pro', sub: 'Illuminazione scenografica', luci: 'Illuminazione scenografica con 2 colonne illuminate, 2 par led, 2 teste mobili.', fx: true, short: 'PRO (2 colonne, 2 par led, 2 teste mobili, macchina del fumo)' },
    elite: { name: 'Elite', sub: 'Illuminazione scenografica XL', luci: 'Illuminazione scenografica con 4 colonne illuminate, 4 par led, 4 teste mobili.', fx: true, short: 'ELITE (4 colonne, 4 par led, 4 teste mobili, macchina del fumo)' }
  };
  var state = { setup: 'pro', spark: 0, screens: 0, lowfog: false, proj: false, booth: false, touched: false };
  var stage = $('#stage');

  function tower(x, top, k, base, d) {
    return '<g class="el" data-k="' + k + '" transform="translate(' + x + ',0)">' +
      '<rect x="-11" y="' + top + '" width="22" height="' + (330 - top) + '" fill="url(#pTruss)" stroke="#c9d1e6" stroke-width="1.6"/>' +
      '<rect class="flick" x="-7" y="' + (top + 6) + '" width="14" height="' + (330 - top - 12) + '" style="fill:hsl(var(--h) 100% 66%)" opacity=".38"/>' +
      '<rect x="-17" y="325" width="34" height="6" rx="2" fill="#2a2e44"/>' +
      '<g transform="translate(0,' + (top - 8) + ')"><g class="beam" style="--base:' + base + 'deg;--d:' + d + 's"><polygon points="0,0 -46,-380 46,-380" fill="url(#gBeam)"/></g>' +
      '<rect x="-9" y="-2" width="18" height="12" rx="3" fill="#0b0b14" stroke="#4a5070"/><circle cx="0" cy="-2" r="5" style="fill:hsl(var(--h) 100% 86%)"/></g></g>';
  }
  function par(x, k) {
    return '<g class="el" data-k="' + k + '" transform="translate(' + x + ',326)"><polygon points="0,0 -24,-175 24,-175" fill="url(#gBeam)" opacity=".5"/>' +
      '<path d="M-9 0L-6 -10H6L9 0Z" fill="#0b0b14" stroke="#4a5070"/><ellipse cx="0" cy="-10" rx="5" ry="2" style="fill:hsl(var(--h) 100% 86%)"/></g>';
  }
  function screen(x, k) {
    return '<g class="el" data-k="' + k + '" transform="translate(' + x + ',54)"><rect width="100" height="58" rx="3" fill="#05060f" stroke="#6a7090" stroke-width="2"/>' +
      '<rect class="scr" x="3" y="3" width="94" height="52" fill="url(#gScreen)"/>' +
      '<text x="50" y="27" text-anchor="middle" font-family="Unbounded,Arial Black,sans-serif" font-weight="700" font-size="9" fill="#fff">LA TUA</text>' +
      '<text x="50" y="40" text-anchor="middle" font-family="Unbounded,Arial Black,sans-serif" font-weight="700" font-size="9" fill="#fff">GRAFICA</text></g>';
  }
  function sparks(x, k) {
    var s = '<g class="el" data-k="' + k + '" transform="translate(' + x + ',326)"><rect x="-4" y="-14" width="8" height="14" rx="2" fill="#9aa0b8"/>';
    for (var i = 0; i < 18; i++) {
      var dx = (Math.random() * 56 - 28).toFixed(0), dy = -(90 + Math.random() * 110).toFixed(0), d = (Math.random() * 1.3).toFixed(2);
      s += '<circle class="spark" cx="0" cy="-14" r="' + (1.2 + Math.random() * 1.1).toFixed(1) + '" fill="#ffe2a8" style="--dx:' + dx + 'px;--dy:' + dy + 'px;--d:' + d + 's"/>';
    }
    return s + '</g>';
  }
  function buildStage() {
    var back = '', front = '', i;
    back += '<g class="el" data-k="proj"><path d="M400 18L318 216H482Z" fill="url(#gBeam)" opacity=".28"/>' +
      '<rect x="388" y="6" width="24" height="12" rx="3" fill="#1a1c2c" stroke="#6a7090"/><circle cx="400" cy="12" r="3" fill="#fff"/>' +
      '<g class="pj"><rect x="318" y="124" width="164" height="92" fill="url(#gScreen)" opacity=".9"/><path d="M386 150l34 20-34 20z" fill="#fff" opacity=".9"/></g></g>';
    back += screen(230, 'scr2') + screen(470, 'scr2') + screen(160, 'scr3') + screen(350, 'scr3') + screen(540, 'scr3');
    back += tower(170, 150, 'pro', 7, 0) + tower(630, 150, 'pro', -7, -2.2);
    back += tower(120, 112, 'elite', 8, 0) + tower(680, 112, 'elite', -8, -2.7) + tower(200, 178, 'elite', 6, -1.3) + tower(600, 178, 'elite', -6, -3.9);
    back += par(300, 'start pro elite') + par(500, 'start pro elite') + par(215, 'elite') + par(585, 'elite');
    front += '<g class="el" data-k="pro elite" transform="translate(724,326)"><rect x="-20" y="-15" width="40" height="15" rx="3" fill="#d9dce8"/><rect x="-26" y="-12" width="8" height="6" rx="1" fill="#8d92a8"/>';
    for (i = 0; i < 5; i++) front += '<ellipse class="puff" cx="-26" cy="-12" rx="22" ry="14" fill="url(#gSmoke)" style="--d:' + (i * 1).toFixed(1) + 's;--dx:' + (-30 - i * 12) + 'px"/>';
    front += '</g>';
    front += sparks(345, 'spark2 spark4') + sparks(455, 'spark2 spark4') + sparks(150, 'spark4') + sparks(650, 'spark4');
    front += '<g class="el" data-k="lowfog"><ellipse class="lowfog" cx="180" cy="352" rx="260" ry="30" fill="url(#gSmoke)" style="--d:0s"/><ellipse class="lowfog" cx="520" cy="346" rx="300" ry="34" fill="url(#gSmoke)" style="--d:-5s"/><ellipse class="lowfog" cx="360" cy="372" rx="340" ry="30" fill="url(#gSmoke)" style="--d:-9s"/></g>';
    front += '<g class="el" data-k="booth" transform="translate(655,404)"><ellipse rx="96" ry="22" fill="#0b0d22" style="stroke:hsl(var(--h) 100% 70%)" stroke-width="2"/>' +
      '<ellipse rx="78" ry="16" fill="none" stroke="#fff" stroke-opacity=".5" stroke-dasharray="6 8"/>' +
      '<text y="5" text-anchor="middle" font-family="Unbounded,Arial Black,sans-serif" font-weight="900" font-size="13" fill="#fff" fill-opacity=".85">360°</text>' +
      '<g><animateMotion dur="3.6s" repeatCount="indefinite" path="M-62,0a62,12 0 1,0 124,0a62,12 0 1,0 -124,0"/><rect x="-5" y="-22" width="10" height="20" rx="4" fill="#fff"/><circle cy="-27" r="5.5" fill="#fff"/></g>' +
      '<rect x="-122" y="-40" width="12" height="24" rx="2" fill="#1a1c2c" stroke="#8d92a8"/><circle cx="-116" cy="-34" r="2.5" fill="#fff"/><path d="M-116 -16V6" stroke="#8d92a8" stroke-width="3"/></g>';
    $('#dynBack').innerHTML = back; $('#dynFront').innerHTML = front;
  }
  buildStage();
  if (reduce && stage.pauseAnimations) stage.pauseAnimations();

  function activeKeys() {
    var k = [state.setup]; if (SETUPS[state.setup].fx) k.push('fx');
    if (state.spark) { k.push('spark' + state.spark); if (state.spark === 4) k.push('spark2'); }
    if (state.screens) k.push('scr' + state.screens);
    if (state.lowfog) k.push('lowfog'); if (state.proj) k.push('proj'); if (state.booth) k.push('booth');
    return k;
  }
  function renderStage() {
    var keys = activeKeys();
    $$('.el', stage).forEach(function (el) { el.classList.toggle('on', el.dataset.k.split(' ').some(function (x) { return keys.indexOf(x) > -1; })); });
  }
  function summaryParts() {
    var ex = [];
    if (state.spark) ex.push('Sparkular (' + state.spark + ')');
    if (state.screens) ex.push('Schermi scenografici (' + state.screens + ')');
    if (state.lowfog) ex.push('Macchina fumo basso');
    if (state.proj) ex.push('Videoproiettore');
    if (state.booth) ex.push('Photobooth 360°');
    return ex;
  }
  function renderPanel() {
    var S = SETUPS[state.setup];
    $('#pName').textContent = S.name; $('#pSub').textContent = S.sub; $('#pLuci').textContent = S.luci; $('#pFxRow').hidden = !S.fx;
    $$('.tab').forEach(function (t) { var on = t.dataset.s === state.setup; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    var ul = $('#sumList'); ul.innerHTML = '';
    ['Setup ' + S.name].concat(summaryParts()).forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    $$('.addon').forEach(function (a) {
      var x = a.dataset.x, on = !!state[x]; a.classList.toggle('on', on); $('.tg', a).setAttribute('aria-pressed', on);
    });
    renderRecap(); renderPhoto();
  }
  function setSetup(s, fromUser) { state.setup = s; if (fromUser) state.touched = true; renderStage(); renderPanel(); }
  $$('.tab').forEach(function (t, i, all) {
    t.addEventListener('click', function () { setSetup(t.dataset.s, true); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      var n = all[(i + d + all.length) % all.length]; n.focus(); setSetup(n.dataset.s, true); e.preventDefault();
    });
  });
  $$('.addon').forEach(function (a) {
    var x = a.dataset.x, qtyBtns = $$('[data-q]', a);
    $('.tg', a).addEventListener('click', function () {
      state.touched = true;
      if (x === 'spark' || x === 'screens') { state[x] = state[x] ? 0 : +($('[aria-checked=true]', a) || qtyBtns[0]).dataset.q; }
      else state[x] = !state[x];
      renderStage(); renderPanel();
    });
    qtyBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        qtyBtns.forEach(function (o) { o.setAttribute('aria-checked', o === b); });
        state[x] = +b.dataset.q; state.touched = true; renderStage(); renderPanel();
      });
    });
  });
  var addBooth = $('[data-add-booth]');
  if (addBooth) addBooth.addEventListener('click', function () { state.booth = true; state.touched = true; renderStage(); renderPanel(); });

  // light show
  var showBtn = $('#showBtn'), showTimer = null;
  showBtn.addEventListener('click', function () {
    var on = showBtn.getAttribute('aria-pressed') !== 'true';
    showBtn.setAttribute('aria-pressed', on); stage.classList.toggle('fast', on);
    clearInterval(showTimer); if (on && !reduce) showTimer = setInterval(function () { setMood(moodI + 1); }, 1400);
  });
  // puntamento luci
  var aim = 0, aimT = 0;
  function aimFrom(e) { var r = stage.getBoundingClientRect(); aimT = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)); }
  stage.addEventListener('pointermove', aimFrom); stage.addEventListener('pointerdown', aimFrom);
  stage.addEventListener('pointerleave', function () { aimT = 0; });
  stage.addEventListener('click', function () { setMood(moodI + 1); });

  // foto reali opzionali (assets/img/setup-start.jpg, setup-pro.jpg, setup-elite.jpg)
  var photoOK = {}, photoImg = $('#photoImg'), photoBtn = $('#photoBtn'), stageWrap = $('#stageWrap');
  ['start', 'pro', 'elite'].forEach(function (s) {
    if (!PHOTOS[s]) return;
    var im = new Image(); im.onload = function () { photoOK[s] = im.src; photoBtn.hidden = false; renderPhoto(); }; im.src = PHOTOS[s];
  });
  function renderPhoto() {
    var src = photoOK[state.setup]; photoImg.classList.toggle('on', !!src); if (src) photoImg.src = src;
    if (!src) stageWrap.classList.remove('showphoto');
  }
  photoBtn.addEventListener('click', function () { var on = !stageWrap.classList.contains('showphoto'); stageWrap.classList.toggle('showphoto', on); photoBtn.setAttribute('aria-pressed', on); });

  // tilt ritratto
  var portrait = $('#portrait');
  if (portrait && !reduce) {
    portrait.addEventListener('pointermove', function (e) { var r = portrait.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; portrait.style.transition = 'transform .1s'; portrait.style.transform = 'perspective(900px) rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 12) + 'deg)'; });
    portrait.addEventListener('pointerleave', function () { portrait.style.transition = 'transform .5s'; portrait.style.transform = ''; });
  }

  /* ================= GALLERIA + LIGHTBOX ================= */
  (function () {
    var items = $$('.ph'), lb = $('#lb'), im = $('#lbImg'), cap = $('#lbCap'), cnt = $('#lbCount'), cur = 0, last = null, sx = null;
    if (!items.length || !lb) return;
    function show(i) {
      cur = (i + items.length) % items.length; var it = items[cur], alt = $('img', it).alt, cr = it.dataset.credit;
      im.src = it.dataset.lg; im.alt = alt;
      cap.innerHTML = ''; cap.appendChild(document.createTextNode(alt));
      if (cr) { var sm = document.createElement('small'); sm.textContent = cr; cap.appendChild(sm); }
      cnt.textContent = (cur + 1) + ' / ' + items.length;
      [1, -1].forEach(function (d) { var n = new Image(); n.src = items[(cur + d + items.length) % items.length].dataset.lg; });
    }
    function open(i) { last = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; show(i); $('.lb-x', lb).focus(); }
    function close() { lb.hidden = true; document.body.style.overflow = ''; im.removeAttribute('src'); if (last) last.focus(); }
    items.forEach(function (it, i) { it.addEventListener('click', function () { open(i); }); });
    $('.lb-x', lb).addEventListener('click', close);
    $('.lb-p', lb).addEventListener('click', function () { show(cur - 1); });
    $('.lb-n', lb).addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
      else if (e.key === 'Tab') { var f = $$('button', lb), a = document.activeElement, i = f.indexOf(a); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
    lb.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    lb.addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });
  })();

  /* ================= CAROSELLO 3D PHOTOBOOTH ================= */
  var ring = $('#ring'), car = $('#carousel'), cards = ['Video 360°', 'Slow motion', 'Effetti', 'Musica', 'Social', 'Ricordo'], R = 150, angle = 0, vel = 0.22, drag = false, lastX = 0;
  cards.forEach(function (t, i) {
    var c = document.createElement('div'); c.className = 'card3d'; c.textContent = t;
    c.style.background = 'linear-gradient(160deg,hsl(calc(var(--h) + ' + (i * 38) + ') 90% 52%),hsl(calc(var(--h) + ' + (i * 38 + 60) + ') 85% 22%))';
    ring.appendChild(c);
  });
  function layoutRing() { var w = ring.offsetWidth; R = Math.round(w * 0.5 / Math.tan(Math.PI / cards.length)) + 14; $$('.card3d', ring).forEach(function (c, i) { c.style.transform = 'rotateY(' + (i * 360 / cards.length) + 'deg) translateZ(' + R + 'px)'; }); }
  addEventListener('resize', layoutRing); layoutRing();
  car.addEventListener('pointerdown', function (e) { drag = true; lastX = e.clientX; car.setPointerCapture(e.pointerId); });
  car.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - lastX; lastX = e.clientX; angle += dx * 0.45; vel = dx * 0.12; });
  ['pointerup', 'pointercancel'].forEach(function (ev) { car.addEventListener(ev, function () { drag = false; }); });
  var carVis = true; if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { carVis = es[0].isIntersecting; }).observe(car);

  /* ================= FORM -> WhatsApp / email ================= */
  var fName = $('#fName'), fDate = $('#fDate'), fMsg = $('#fMsg'), recap = $('#recap');
  function evType() { var c = $('input[name=ev]:checked'); return c ? c.value : ''; }
  function setupLine() { return state.touched ? 'Setup ' + SETUPS[state.setup].short : 'Setup: da definire insieme'; }
  function renderRecap() {
    var ex = state.touched ? summaryParts() : [];
    recap.innerHTML = '<b>' + (state.touched ? 'Il tuo setup: ' : 'Setup: ') + '</b>' + (state.touched ? 'Setup ' + SETUPS[state.setup].name + (ex.length ? ' + ' + ex.join(', ') : '') : 'da definire insieme (puoi sceglierlo qui sopra).');
  }
  function fmtDate(v) { if (!v) return ''; var p = v.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function buildMsg() {
    var L = ['Ciao Carmelo, vorrei un preventivo per il mio evento.', ''];
    L.push('Nome: ' + fName.value.trim());
    if (evType()) L.push('Tipo di evento: ' + evType());
    if (fDate.value) L.push('Data: ' + fmtDate(fDate.value));
    L.push(setupLine());
    var ex = state.touched ? summaryParts() : []; if (ex.length) L.push('Extra: ' + ex.join(', '));
    if (fMsg.value.trim()) { L.push(''); L.push('Note: ' + fMsg.value.trim()); }
    return L.join('\n');
  }
  function valid() { var ok = fName.value.trim().length > 1; $('#errName').textContent = ok ? '' : 'Inserisci il tuo nome così so a chi rispondere.'; if (!ok) fName.focus(); return ok; }
  $('#sendWa').addEventListener('click', function () { if (valid()) window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(buildMsg()), '_blank', 'noopener'); });
  $('#sendMail').addEventListener('click', function () { if (valid()) location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Richiesta preventivo evento - ' + fName.value.trim()) + '&body=' + encodeURIComponent(buildMsg()); });
  $('#form').addEventListener('submit', function (e) { e.preventDefault(); });
  fDate.min = new Date().toISOString().slice(0, 10);

  /* ================= LOOP ================= */
  function loop(t) {
    requestAnimationFrame(loop); if (document.hidden) return;
    if (hue !== hueT) stepHue();
    var fq = Beat.on ? Beat.freq() : null;
    if (fq) { var lo = (fq[1] + fq[2] + fq[3] + fq[4]) / 1020; pulse = Math.max(Math.pow(lo, 2.2), pulse * 0.9); } else pulse *= 0.9;
    if (pulse < 0.003) pulse = 0;
    if (heroVis && !reduce) drawHero(t);
    if (stageVis) {
      aim += (aimT - aim) * 0.08; if (Math.abs(aimT - aim) > 0.002 || aim !== 0) stage.style.setProperty('--aim', aim.toFixed(3));
      stage.style.setProperty('--pulse', pulse.toFixed(3));
    }
    if (carVis && !reduce) { if (!drag) { vel += (0.22 - vel) * 0.03; angle += vel; } ring.style.transform = 'rotateX(-8deg) rotateY(' + angle + 'deg)'; }
  }
  setMood(0); renderStage(); renderPanel(); requestAnimationFrame(loop);
  /* ---------- RECENSIONI ---------- */
  (function () {
    var track = $('#revTrack'), prev = $('#revPrev'), next = $('#revNext');
    if (!track || !prev || !next) return;
    function step() { var c = track.querySelector('.rev'); return c ? c.getBoundingClientRect().width + 16 : 320; }
    function upd() {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', upd, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    window.addEventListener('resize', upd);
    upd();
  })();

})();
