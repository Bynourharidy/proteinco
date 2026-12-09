/* Protein & Co: page behaviour. */
(function () {
  'use strict';
  var M = window.PC_MENU, BR = window.PC_BRAND, A = window.PCArt;
  if (!M || !A) return;

  /* ================= utilities ================= */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = !!(window.gsap && window.ScrollTrigger);
  var ANIM = G && !RM;
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  function emit(n, d) { window.dispatchEvent(new CustomEvent(n, { detail: d || {} })); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function num(n) { return Number(n).toLocaleString('en-US'); }
  function sizeName(it) { return it.kind === 'burger' ? (it.size === 'double' ? 'Double' : 'Single') : ''; }
  function imgTag(key, sizes, alt, lazy) {
    return '<img src="assets/img/' + key + '-sm.webp" srcset="assets/img/' + key + '-sm.webp 480w, assets/img/' + key + '.webp 960w" sizes="' + sizes +
      '" width="480" height="370" ' + (lazy === false ? '' : 'loading="lazy" ') + 'decoding="async" alt="' + esc(alt) + '">';
  }
  var ART = {
    pickle: function () { return A.pickle(); }, cheese: function () { return A.cheese(); }, lettuce: function () { return A.lettuce(); },
    corn: function () { return A.corn(); }, soda: function () { return A.soda(); }, orange: function () { return A.orange(); },
    paprika: function () { return A.paprika(); }, patty: function () { return A.patty(); }, bun: function () { return A.bun(); },
    burger: function () { return A.burger(false); }, burgerDouble: function () { return A.burger(true); }, donut: function () { return A.donut(); },
    shake: function () { return A.shake(); }, logoBurger: function () { return A.logoBurger(); }, bicep: function () { return A.bicep(); },
    arrow: function () { return A.arrow(); }
  };
  function art(name, c) { return name === 'drop' ? A.drop(c) : (ART[name] ? ART[name]() : ''); }
  $$('[data-art]').forEach(function (el) { el.innerHTML = art(el.getAttribute('data-art')); });
  var yearEl = $('#year'); if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* broken images get a drawn burger instead of a broken icon */
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && !t.dataset.failed) {
      t.dataset.failed = '1';
      var span = document.createElement('span');
      span.className = 'img-fallback';
      span.setAttribute('role', 'img');
      span.setAttribute('aria-label', t.alt || 'Burger');
      span.innerHTML = A.burger(false);
      span.style.cssText = 'display:grid;place-items:center;width:100%;height:100%';
      t.replaceWith(span);
    }
  }, true);

  /* ================= smooth scroll ================= */
  var lenis = null;
  var nav = $('#nav');
  if (G) window.gsap.registerPlugin(window.ScrollTrigger);
  if (!RM && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
    if (G) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      var lraf = function (t) { lenis.raf(t); requestAnimationFrame(lraf); };
      requestAnimationFrame(lraf);
    }
  }
  var locks = 0;
  function lockScroll(on) {
    locks = Math.max(0, locks + (on ? 1 : -1));
    var locked = locks > 0;
    if (lenis) { if (locked) lenis.stop(); else lenis.start(); }
    document.documentElement.style.overflow = locked ? 'hidden' : '';
  }
  function scrollToEl(el, instant) {
    var off = el.id === 'home' ? 0 : -(nav.offsetHeight - 2);
    if (el.id === 'home') { if (lenis) lenis.scrollTo(0, { immediate: !!instant, duration: 1.4 }); else window.scrollTo({ top: 0, behavior: instant || RM ? 'auto' : 'smooth' }); return; }
    // a number, not the element: Lenis would subtract scroll-padding-top on top of our own offset
    var y = Math.max(0, el.getBoundingClientRect().top + window.scrollY + off);
    if (lenis) lenis.scrollTo(y, { immediate: !!instant, duration: 1.4 });
    else window.scrollTo({ top: y, behavior: instant || RM ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    closeMnav(true);
    if (!$('#modal').hidden) closeModal();
    scrollToEl(el);
    var h = el.querySelector('h1, h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  });

  /* ================= nav ================= */
  var NAVMAP = { anatomy: 'story', specialties: 'menu', order: '' };
  var current = 'home';
  function setSection(id) {
    if (!id || id === current) return;
    current = id;
    emit('pc:section', { id: id });
    var n = id in NAVMAP ? NAVMAP[id] : id;
    $$('.nav-links a').forEach(function (a) {
      if (a.dataset.nav === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var secIO = new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) setSection(x.target.dataset.section); });
  }, { rootMargin: '-48% 0px -48% 0px' });
  $$('[data-section]').forEach(function (s) { secIO.observe(s); });
  function onScrollNav() { nav.classList.toggle('is-scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  var tog = $('#nav-toggle'), mnav = $('#mnav');
  function openMnav() {
    mnav.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { mnav.classList.add('is-open'); }); });
    tog.setAttribute('aria-expanded', 'true');
    tog.querySelector('.sr-only').textContent = 'Close menu';
    lockScroll(true);
    emit('pc:menu-open', { open: true });
    setTimeout(function () { var f = mnav.querySelector('a'); if (f) f.focus({ preventScroll: true }); }, 80);
  }
  function closeMnav(silent) {
    if (mnav.hidden || !mnav.classList.contains('is-open')) return;
    mnav.classList.remove('is-open');
    tog.setAttribute('aria-expanded', 'false');
    tog.querySelector('.sr-only').textContent = 'Open menu';
    lockScroll(false);
    emit('pc:menu-open', { open: false });
    setTimeout(function () { if (!mnav.classList.contains('is-open')) mnav.hidden = true; }, RM ? 0 : 620);
    if (!silent) tog.focus({ preventScroll: true });
  }
  tog.addEventListener('click', function () { if (mnav.classList.contains('is-open')) closeMnav(); else openMnav(); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1080) closeMnav(true); });

  /* ================= cart ================= */
  var cart = (function () {
    var raw = store.get('pc-cart', {}), lines = {};
    if (raw && typeof raw === 'object') Object.keys(raw).forEach(function (k) {
      var q = parseInt(raw[k], 10);
      if (M.items[k] && q > 0) lines[k] = Math.min(q, 20);
    });
    return lines;
  })();
  function cartCount() { var n = 0; for (var k in cart) n += cart[k]; return n; }
  function cartTotal() { var t = 0; for (var k in cart) t += cart[k] * M.items[k].price; return t; }
  function setQty(id, q) {
    q = clamp(q | 0, 0, 20);
    if (q) cart[id] = q; else delete cart[id];
    store.set('pc-cart', cart);
    renderCart();
  }
  function addItem(id, q, quiet) {
    var it = M.items[id]; if (!it) return;
    var before = cart[id] || 0;
    setQty(id, before + (q || 1));
    var badge = $('#cart-count');
    badge.classList.remove('is-bump'); void badge.offsetWidth; badge.classList.add('is-bump');
    if (!quiet) {
      var label = it.name + (it.kind === 'burger' ? ' (' + sizeName(it) + ')' : '');
      toast((before + (q || 1) >= 20 && before + (q || 1) > 20 ? 'Max 20 per item. ' : '') + 'Added ' + label, { href: '#order', text: 'View order' });
      emit('pc:add', { id: id });
    }
  }

  /* ================= toasts ================= */
  var toasts = $('#toasts');
  function toast(msg, action) {
    var t = document.createElement('div');
    t.className = 'toast';
    var p = document.createElement('span'); p.textContent = msg; t.appendChild(p);
    if (action) {
      var a = document.createElement('a'); a.href = action.href; a.textContent = action.text; t.appendChild(a);
    }
    toasts.appendChild(t);
    while (toasts.children.length > 3) toasts.removeChild(toasts.firstChild);
    setTimeout(function () { t.classList.add('is-out'); setTimeout(function () { t.remove(); }, 320); }, 3400);
  }

  /* ================= hero ================= */
  var hero = $('#home'), stage = $('#hero-stage'), heroBurger = $('#hero-burger'), hbTilt = $('.hb-tilt', heroBurger);
  $('#hb-burst').innerHTML = A.burst(18, 50, 40, 'rgba(255,214,98,.13)') + A.burst(12, 34, 27, 'rgba(208,39,28,.35)');
  // x/y in % of the hero. n = phones, p = portrait tablets, l = small landscape; 0 = leave it out there.
  var FL = [
    { a: 'pickle', x: 9, y: 16, s: 74, d: .6, r: -20 },
    { a: 'cheese', x: 85, y: 10, s: 92, d: .9, r: 14, n: 0, p: [91, 19], l: [94, 17] },
    { a: 'lettuce', x: 6, y: 58, s: 116, d: .4, r: 10, desk: 1 },
    { a: 'drop', x: 79, y: 66, s: 52, d: 1.2, r: 0, c: '#F3A04A' },
    { a: 'corn', x: 95, y: 34, s: 72, d: .5, r: 24, desk: 1 },
    { a: 'soda', x: 3, y: 40, s: 66, d: .7, r: -12, desk: 1 },
    { a: 'orange', x: 64, y: 6, s: 58, d: 1, r: 0, desk: 1, l: [69, 12] },
    { a: 'paprika', x: 30, y: 7, s: 60, d: .8, r: 30, n: [30, 9], p: [30, 10] },
    { a: 'pickle', x: 47, y: 82, s: 50, d: 1.3, r: 40, desk: 1 },
    { a: 'burger', x: 93, y: 52, s: 86, d: .5, r: -8 },
    { a: 'patty', x: 40, y: 91, s: 84, d: .9, r: 6, desk: 1 },
    { a: 'drop', x: 21, y: 31, s: 40, d: 1.4, r: 0, c: '#F2A08C', desk: 1 }
  ];
  var floaterBox = $('#floaters');
  var narrow = window.innerWidth < 700 || window.innerHeight < 500, portraitTab = !narrow && window.innerWidth < 1100 && window.innerHeight > window.innerWidth;
  var flMode = narrow ? 'n' : portraitTab ? 'p' : window.innerWidth < 1100 ? 'l' : '';
  var floaters = FL.filter(function (f) { return !((narrow || portraitTab) && f.desk) && !(flMode && f[flMode] === 0); }).map(function (f, i) {
    var el = document.createElement('div');
    var s = narrow ? Math.round(f.s * 0.62) : portraitTab ? Math.round(f.s * 0.85) : f.s;
    var at = (flMode && f[flMode]) || [f.x, f.y];
    el.className = 'fl';
    el.style.cssText = 'left:' + at[0] + '%;top:' + at[1] + '%;--s:' + s + 'px';
    el.innerHTML = '<div class="fl-i">' + art(f.a, f.c) + '</div>';
    floaterBox.appendChild(el);
    return { el: el, inner: el.firstChild, d: f.d, r: f.r, ph: i * 1.7, sp: 0.5 + (i % 4) * 0.18, ox: 0, oy: 0, cx: 0, cy: 0 };
  });
  function cacheFloaters() {
    var sr = stage.getBoundingClientRect(), top = sr.top + window.scrollY;
    floaters.forEach(function (f) {
      f.cx = sr.left + f.el.offsetLeft;
      f.cy = top + f.el.offsetTop;
    });
  }
  var pops = 0;
  floaterBox.addEventListener('click', function (e) {
    var el = e.target.closest('.fl');
    if (!el || el.classList.contains('is-popped')) return;
    el.classList.remove('is-back');
    el.classList.add('is-popped');
    pops += 1;
    emit('pc:pop', { n: pops });
    if (pops === 6) emit('pc:discover', { id: 'pop' });
    setTimeout(function () { el.classList.remove('is-popped'); el.classList.add('is-back'); }, 2600);
  });

  var heroVisible = true, heroRaf = 0, tmx = 0, tmy = 0, mx = 0, my = 0, ppx = -999, ppy = -999;
  hero.addEventListener('pointermove', function (e) {
    tmx = e.clientX / window.innerWidth * 2 - 1; tmy = e.clientY / window.innerHeight * 2 - 1;
    ppx = e.clientX; ppy = e.clientY + window.scrollY;
  }, { passive: true });
  hero.addEventListener('pointerleave', function () { tmx = tmy = 0; ppx = ppy = -999; });
  function heroLoop(t) {
    heroRaf = 0;
    if (!heroVisible || RM) return;
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    var sy = window.scrollY, s = t / 1000;
    for (var i = 0; i < floaters.length; i++) {
      var f = floaters[i];
      var fx = Math.sin(s * f.sp + f.ph) * 9 * f.d + mx * 34 * f.d;
      var fy = Math.cos(s * f.sp * 0.8 + f.ph) * 13 * f.d + my * 22 * f.d - sy * f.d * 0.28;
      var dx = f.cx + fx + f.ox - ppx, dy = f.cy + fy + f.oy - ppy, dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var push = dist < 170 ? (170 - dist) / 170 * 70 : 0;
      f.ox += (dx / dist * push - f.ox) * 0.12; f.oy += (dy / dist * push - f.oy) * 0.12;
      var rot = f.r + Math.sin(s * f.sp * 0.7 + f.ph) * 12 + f.ox * 0.3;
      f.inner.style.transform = 'translate3d(' + (fx + f.ox).toFixed(1) + 'px,' + (fy + f.oy).toFixed(1) + 'px,0) rotate(' + rot.toFixed(1) + 'deg)';
    }
    if (FINE) { hbTilt.style.setProperty('--rx', (-my * 7).toFixed(2) + 'deg'); hbTilt.style.setProperty('--ry', (mx * 10).toFixed(2) + 'deg'); }
    heroRaf = requestAnimationFrame(heroLoop);
  }
  function startHeroLoop() { if (!heroRaf && heroVisible && !RM) heroRaf = requestAnimationFrame(heroLoop); }
  new IntersectionObserver(function (en) {
    heroVisible = en[0].isIntersecting;
    if (heroVisible) { cacheFloaters(); startHeroLoop(); }
  }).observe(hero);
  window.addEventListener('resize', cacheFloaters);

  /* things flying across the stage, behind the big letters */
  var FLY = ['burger', 'pickle', 'cheese', 'orange', 'paprika', 'corn', 'soda', 'lettuce', 'burgerDouble'];
  var flyTimer = 0;
  function flyby() {
    clearTimeout(flyTimer);
    if (heroVisible && !document.hidden && stage.animate) {
      var el = document.createElement('div');
      var size = Math.round(rand(narrow ? 34 : 44, narrow ? 60 : 96));
      el.className = 'flyby';
      el.style.width = el.style.height = size + 'px';
      el.innerHTML = art(FLY[(Math.random() * FLY.length) | 0]);
      stage.appendChild(el);
      var W = stage.clientWidth, H = stage.clientHeight, ltr = Math.random() < 0.5;
      var y0 = rand(0.08, 0.7) * H, y1 = clamp(y0 + rand(-0.3, 0.3) * H, 0, H * 0.8), peak = Math.min(y0, y1) - rand(40, 150);
      var spin = rand(220, 520) * (ltr ? 1 : -1);
      var anim = el.animate([
        { transform: 'translate(' + (ltr ? -size - 20 : W + 20) + 'px,' + y0 + 'px) rotate(0deg)' },
        { transform: 'translate(' + (W / 2 - size / 2) + 'px,' + peak + 'px) rotate(' + spin / 2 + 'deg)' },
        { transform: 'translate(' + (ltr ? W + 20 : -size - 20) + 'px,' + y1 + 'px) rotate(' + spin + 'deg)' }
      ], { duration: rand(3800, 6400), easing: 'linear' });
      anim.onfinish = function () { el.remove(); };
    }
    flyTimer = setTimeout(flyby, rand(2600, 5200));
  }

  /* smash! the opening moment */
  var introTL = null;
  if (ANIM) {
    var gs = window.gsap;
    introTL = gs.timeline({ paused: true, onComplete: heroReady });
    introTL
      .from(heroBurger, { yPercent: -230, rotate: -14, duration: 0.55, ease: 'power3.in' })
      .add('impact')
      .fromTo($('img', hbTilt), { scaleY: 0.76, scaleX: 1.16, transformOrigin: '50% 100%' }, { scaleY: 1, scaleX: 1, duration: 0.95, ease: 'elastic.out(1, .38)' }, 'impact')
      .call(function () { hero.classList.add('is-smashed'); }, null, 'impact')
      .from('.hb-burst', { scale: 0.2, duration: 0.6, ease: 'back.out(2)' }, 'impact')
      .from('.hw > span', { y: function () { return rand(-70, -24); }, rotate: function () { return rand(-14, 14); }, duration: 0.8, ease: 'elastic.out(1, .45)', stagger: { each: 0.035, from: 'center' } }, 'impact')
      .from('.fl', {
        x: function (i, el) { return stage.clientWidth / 2 - el.offsetLeft; },
        y: function (i, el) { return stage.clientHeight * 0.62 - el.offsetTop; },
        scale: 0, duration: 1.1, ease: 'expo.out', stagger: 0.03
      }, 'impact')
      .from('.hero-co', { scale: 0, rotate: -50, duration: 0.6, ease: 'back.out(2.6)' }, 'impact+=.15')
      .from('.note', { opacity: 0, y: 12, duration: 0.4, stagger: 0.12 }, 'impact+=.45')
      .from('.hero-foot > *', { y: 34, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08 }, 'impact+=.2')
      .from('.hero-badge', { scale: 0, rotate: -120, duration: 0.8, ease: 'back.out(1.8)' }, 'impact+=.3')
      .from('.scroll-cue', { opacity: 0, y: 12, duration: 0.4 }, 'impact+=.6');
  }
  var heroIsReady = false;
  function heroReady() {
    if (heroIsReady) return;
    heroIsReady = true;
    hero.classList.add('is-smashed');
    emit('pc:hero-ready');
    emit('pc:section', { id: current });
    if (!RM) setTimeout(flyby, 1400);
  }
  heroBurger.addEventListener('click', function () {
    if (!ANIM || !heroIsReady) return;
    window.gsap.fromTo($('img', hbTilt), { scaleY: 0.8, scaleX: 1.12, transformOrigin: '50% 100%' }, { scaleY: 1, scaleX: 1, duration: 0.9, ease: 'elastic.out(1, .35)' });
    if (window.PCFlex) window.PCFlex.say('Easy! That’s the Signature.', { face: 'wow', act: 'jump', priority: 1 });
  });

  /* ================= tapes ================= */
  var tapes = $$('.tape-track').map(function (tr, i) {
    var words = tr.getAttribute('data-tape').split('|');
    var icon = i === 0 ? A.burger(false) : A.bicep('#FFD662');
    var set = words.map(function (w) { return '<span class="tape-item">' + esc(w) + '<i>' + icon + '</i></span>'; }).join('');
    tr.innerHTML = '<span class="tape-set" style="display:flex">' + set + '</span>';
    var one = tr.firstChild;
    var reps = Math.max(2, Math.ceil((window.innerWidth * 1.3) / Math.max(1, one.offsetWidth)) + 1);
    var html = '';
    for (var r = 0; r < reps; r++) html += '<span class="tape-set" style="display:flex">' + set + '</span>';
    tr.innerHTML = html;
    return { el: tr, w: 0, x: 0, dir: i === 0 ? 1 : -1 };
  });
  var tapeVis = false, tapeRaf = 0, tapeLast = 0, vel = 0, lastSY = window.scrollY;
  function measureTapes() { tapes.forEach(function (t) { t.w = t.el.firstChild ? t.el.firstChild.offsetWidth : 0; }); }
  measureTapes();
  window.addEventListener('resize', measureTapes);
  function tapeLoop(ts) {
    tapeRaf = 0;
    if (!tapeVis || RM) return;
    var dt = tapeLast ? Math.min(0.05, (ts - tapeLast) / 1000) : 0.016;
    tapeLast = ts;
    var sy = window.scrollY, dv = (sy - lastSY) / Math.max(dt, 0.001);
    lastSY = sy;
    vel += (clamp(dv, -4000, 4000) - vel) * 0.1;
    var speed = 70 + Math.abs(vel) * 0.22, sign = vel < -40 ? -1 : 1;
    tapes.forEach(function (t) {
      if (!t.w) return;
      t.x += t.dir * sign * speed * dt;
      t.x = ((t.x % t.w) + t.w) % t.w;
      t.el.style.transform = 'translate3d(' + (-t.x).toFixed(1) + 'px,0,0)';
    });
    tapeRaf = requestAnimationFrame(tapeLoop);
  }
  new IntersectionObserver(function (en) {
    tapeVis = en[0].isIntersecting;
    if (tapeVis && !tapeRaf && !RM) { tapeLast = 0; lastSY = window.scrollY; tapeRaf = requestAnimationFrame(tapeLoop); }
  }).observe($('.tapes'));

  /* ================= story ================= */
  var ink = $('#story-ink');
  (function splitWords(node) {
    $$('*', node).concat([node]).forEach(function () {});
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), texts = [], tn;
    while ((tn = walker.nextNode())) texts.push(tn);
    texts.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
  })(ink);

  /* draggable stickers */
  var stickerMoved = false;
  $$('.sticker').forEach(function (sk) {
    var sx = 0, sy = 0, ox = 0, oy = 0, dragging = false, id = null;
    function apply() { sk.style.translate = ox.toFixed(0) + 'px ' + oy.toFixed(0) + 'px'; }
    function bound() {
      var lim = Math.min(window.innerWidth * 0.42, 520);
      ox = clamp(ox, -lim, lim); oy = clamp(oy, -420, 220);
    }
    sk.addEventListener('pointerdown', function (e) {
      dragging = true; id = e.pointerId; sx = e.clientX - ox; sy = e.clientY - oy;
      sk.classList.add('is-drag');
      try { sk.setPointerCapture(id); } catch (err) { /* not capturable */ }
    });
    sk.addEventListener('pointermove', function (e) {
      if (!dragging || e.pointerId !== id) return;
      ox = e.clientX - sx; oy = e.clientY - sy; bound(); apply();
      if (!stickerMoved && Math.abs(ox) + Math.abs(oy) > 24) { stickerMoved = true; emit('pc:discover', { id: 'sticker' }); }
    });
    function up() { dragging = false; sk.classList.remove('is-drag'); }
    sk.addEventListener('pointerup', up); sk.addEventListener('pointercancel', up);
    sk.addEventListener('keydown', function (e) {
      var k = e.key, step = e.shiftKey ? 40 : 14;
      if (k === 'ArrowLeft') ox -= step; else if (k === 'ArrowRight') ox += step;
      else if (k === 'ArrowUp') oy -= step; else if (k === 'ArrowDown') oy += step; else return;
      e.preventDefault(); bound(); apply();
      if (!stickerMoved) { stickerMoved = true; emit('pc:discover', { id: 'sticker' }); }
    });
  });

  /* ================= anatomy ================= */
  var LAYERS = {
    bunTop: { h: 150, ov: 0.78, lbl: 'Soft brioche bun' },
    sauce: { h: 40, ov: 0.42, lbl: 'Sauce' },
    pickles: { h: 34, ov: 0.5, lbl: 'Pickles' },
    lettuce: { h: 42, ov: 0.5, lbl: 'Lettuce' },
    cheese: { h: 58, ov: 0.42, lbl: 'Light cheese' },
    patty: { h: 60, ov: 0.82, lbl: '95/5 beef, smashed thin <b>100 g</b>' },
    cheese2: { h: 58, ov: 0.42, lbl: 'More light cheese' },
    patty2: { h: 60, ov: 0.82, lbl: 'Patty number two <b>100 g</b>' },
    bunBot: { h: 78, ov: 1, lbl: 'Brioche base' }
  };
  function layerSVG(id, sauceCol) {
    var tex = '', i;
    switch (id) {
      case 'bunTop':
        return '<svg viewBox="0 0 400 150"><defs><radialGradient id="abt" cx="36%" cy="28%" r="80%"><stop offset="0" stop-color="#FAB466"/><stop offset=".5" stop-color="#E8862F"/><stop offset="1" stop-color="#A84A14"/></radialGradient></defs>' +
          '<path d="M14 138 C14 60 96 8 200 8 C304 8 386 60 386 138 Q386 148 374 148 H26 Q14 148 14 138Z" fill="#8E3F10" transform="translate(0 4)"/>' +
          '<path d="M14 138 C14 60 96 8 200 8 C304 8 386 60 386 138 Q386 148 374 148 H26 Q14 148 14 138Z" fill="url(#abt)"/>' +
          '<ellipse cx="128" cy="46" rx="58" ry="18" fill="#FFE3B0" opacity=".55" transform="rotate(-14 128 46)"/>' +
          '<ellipse cx="250" cy="34" rx="16" ry="6" fill="#FFE3B0" opacity=".4"/></svg>';
      case 'sauce':
        return '<svg viewBox="0 0 400 40"><path class="sauce-fill" fill="' + sauceCol + '" d="M20 6 H380 Q392 6 388 16 Q380 26 360 22 Q350 38 336 26 Q300 30 280 22 Q268 40 252 24 Q220 30 196 22 Q184 38 168 24 Q130 30 110 22 Q98 36 84 24 Q50 28 30 20 Q8 14 20 6Z"/>' +
          '<path d="M40 10 H200" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/></svg>';
      case 'pickles':
        return '<svg viewBox="0 0 400 34"><g fill="#56661A"><ellipse cx="90" cy="18" rx="62" ry="13"/><ellipse cx="208" cy="16" rx="62" ry="13"/><ellipse cx="318" cy="18" rx="62" ry="13"/></g>' +
          '<g fill="#9BAB3B"><ellipse cx="90" cy="15" rx="54" ry="9"/><ellipse cx="208" cy="13" rx="54" ry="9"/><ellipse cx="318" cy="15" rx="54" ry="9"/></g>' +
          '<g fill="#E8E7A4"><circle cx="72" cy="15" r="2.5"/><circle cx="104" cy="15" r="2.5"/><circle cx="190" cy="13" r="2.5"/><circle cx="224" cy="13" r="2.5"/><circle cx="300" cy="15" r="2.5"/><circle cx="334" cy="15" r="2.5"/></g></svg>';
      case 'lettuce':
        return '<svg viewBox="0 0 400 42"><path fill="#4E7F1C" d="M6 18 Q26 2 46 16 Q66 0 90 14 Q110 -2 134 14 Q156 0 178 14 Q200 -2 222 14 Q246 0 268 14 Q290 -2 312 14 Q336 0 356 14 Q378 2 394 18 Q396 34 380 32 Q360 42 340 32 Q320 42 300 32 Q280 42 258 32 Q236 42 214 32 Q192 42 170 32 Q148 42 126 32 Q104 42 82 32 Q60 42 40 32 Q18 40 6 18Z"/>' +
          '<path fill="#7DB33A" d="M14 18 Q32 6 50 18 Q70 6 92 18 Q112 6 134 18 Q156 6 178 18 Q200 6 222 18 Q246 6 268 18 Q290 6 312 18 Q336 6 356 18 Q376 8 388 20 Q370 30 350 26 Q330 34 308 26 Q286 34 264 26 Q242 34 220 26 Q198 34 176 26 Q154 34 132 26 Q110 34 88 26 Q66 34 46 26 Q26 30 14 18Z"/></svg>';
      case 'cheese': case 'cheese2':
        return '<svg viewBox="0 0 400 58"><path fill="#D98E00" d="M8 6 H392 L388 22 H346 L336 46 Q330 56 324 46 L314 22 H232 L222 52 Q215 62 208 52 L198 22 H108 L98 40 Q92 48 86 40 L76 22 H14Z" transform="translate(0 3)"/>' +
          '<path fill="#FFC233" d="M8 6 H392 L388 22 H346 L336 46 Q330 56 324 46 L314 22 H232 L222 52 Q215 62 208 52 L198 22 H108 L98 40 Q92 48 86 40 L76 22 H14Z"/>' +
          '<path d="M20 11 H200" stroke="#FFE38A" stroke-width="4" stroke-linecap="round"/></svg>';
      case 'patty': case 'patty2':
        for (i = 0; i < 40; i++) tex += '<ellipse cx="' + (20 + (i * 53) % 360) + '" cy="' + (16 + (i * 17) % 30) + '" rx="' + (3 + i % 4) + '" ry="2" fill="' + (i % 2 ? '#7B4428' : '#2E140A') + '"/>';
        return '<svg viewBox="0 0 400 60"><rect x="6" y="6" width="388" height="52" rx="24" fill="#2E140A"/><rect x="6" y="2" width="388" height="48" rx="22" fill="#5A2C1A"/>' + tex +
          '<path d="M30 10 Q200 2 370 10" stroke="#9A5A36" stroke-width="3" fill="none" opacity=".6"/></svg>';
      case 'bunBot':
        return '<svg viewBox="0 0 400 78"><defs><linearGradient id="abb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9913E"/><stop offset="1" stop-color="#A84A14"/></linearGradient></defs>' +
          '<path fill="url(#abb)" d="M22 4 H378 Q392 4 392 18 V34 Q392 74 340 74 H60 Q8 74 8 34 V18 Q8 4 22 4Z"/>' +
          '<path d="M30 14 H370" stroke="#F7B068" stroke-width="5" stroke-linecap="round" opacity=".6"/></svg>';
    }
    return '';
  }
  var anat = { size: 'single', sauce: 'signature', p: ANIM ? 0 : 1, els: {} };
  var stackEl = $('#anat-stack');
  $('#anat-every').textContent = M.everyBurger + ' ' + M.sizes;
  $('#menu-every').innerHTML = esc(M.everyBurger) + '<br>' + esc(M.sizes);
  $('#anat-sauce').innerHTML = Object.keys(M.burgers).map(function (k, i) {
    return '<button type="button" aria-pressed="' + (i === 0) + '" data-sauce="' + k + '">' + esc(M.burgers[k].tag) + '</button>';
  }).join('');
  function anatOrder() {
    return anat.size === 'double' ? ['bunTop', 'sauce', 'pickles', 'lettuce', 'cheese', 'patty', 'cheese2', 'patty2', 'bunBot'] : ['bunTop', 'sauce', 'pickles', 'lettuce', 'cheese', 'patty', 'bunBot'];
  }
  function buildStack(animateNew) {
    var order = anatOrder(), b = M.burgers[anat.sauce];
    Object.keys(anat.els).forEach(function (k) { if (order.indexOf(k) < 0) { anat.els[k].remove(); delete anat.els[k]; } });
    order.forEach(function (id, i) {
      var el = anat.els[id];
      if (!el) {
        el = document.createElement('div');
        el.className = 'layer' + (animateNew ? ' is-new' : '');
        el.innerHTML = layerSVG(id, b.sauceColor) + '<span class="layer-lbl"></span>';
        anat.els[id] = el;
        stackEl.appendChild(el);
      }
      el.style.zIndex = String(20 - i);
      var lbl = el.querySelector('.layer-lbl');
      lbl.className = 'layer-lbl is-r'; // one side, like a spec sheet: never runs into the copy column
      lbl.innerHTML = id === 'sauce' ? esc(b.tag) + ' sauce' : LAYERS[id].lbl;
    });
    var sf = stackEl.querySelector('.sauce-fill'); if (sf) sf.setAttribute('fill', b.sauceColor);
    $('#sauce-note').textContent = b.tag + ': ' + b.sauce + '.';
    layoutStack(anat.p);
  }
  var DOUBLE = ['bunTop', 'sauce', 'pickles', 'lettuce', 'cheese', 'patty', 'cheese2', 'patty2', 'bunBot'];
  function fullGap() { return window.innerWidth <= 600 ? 26 : 30; }
  function layersH(order, k) { // stack height with no gaps
    return order.reduce(function (sum, id, i) { return sum + LAYERS[id].h * k * (i === order.length - 1 ? 1 : LAYERS[id].ov); }, 0);
  }
  // Unpinned layouts (< 900px) get a box tall enough for a fully exploded double, fixed up front so toggling never shifts the page.
  function sizeStack() {
    stackEl.style.height = '';
    if (window.innerWidth >= 900) return;
    var need = layersH(DOUBLE, stackEl.clientWidth / 400) + (DOUBLE.length - 1) * fullGap() + 6;
    if (need > stackEl.clientHeight) stackEl.style.height = Math.ceil(need) + 'px';
  }
  function layoutStack(p) {
    anat.p = p;
    var order = anatOrder(), k = stackEl.clientWidth / 400, y = 0, tops = [];
    // gaps shrink if a double would not fit the (pinned) box
    var gap = Math.min(fullGap(), Math.max(6, (stackEl.clientHeight - layersH(order, k)) / (order.length - 1))) * p;
    order.forEach(function (id, i) {
      tops.push(y);
      y += LAYERS[id].h * k * (i === order.length - 1 ? 1 : LAYERS[id].ov) + (i === order.length - 1 ? 0 : gap);
    });
    var off = Math.max(0, (stackEl.clientHeight - y) / 2);
    order.forEach(function (id, i) {
      var el = anat.els[id]; if (!el) return;
      el.style.transform = 'translate3d(0,' + (off + tops[i]).toFixed(1) + 'px,0)';
      el.style.setProperty('--lbl', clamp(p * 1.6 - 0.5, 0, 1).toFixed(2));
    });
  }
  sizeStack();
  buildStack(false);
  window.addEventListener('resize', function () { sizeStack(); buildStack(false); });
  $('#anat-size').addEventListener('click', function (e) {
    var bt = e.target.closest('[data-size]'); if (!bt) return;
    var s = bt.dataset.size; if (s === anat.size) return;
    anat.size = s;
    $$('#anat-size button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === bt)); });
    if (anat.p < 0.6) anat.p = 1;
    buildStack(!RM);
    emit('pc:size', { size: s });
  });
  $('#anat-sauce').addEventListener('click', function (e) {
    var bt = e.target.closest('[data-sauce]'); if (!bt) return;
    anat.sauce = bt.dataset.sauce;
    $$('#anat-sauce button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === bt)); });
    buildStack(false);
    var sl = anat.els.sauce;
    if (sl && !RM && sl.animate) sl.animate([{ filter: 'brightness(1.6)' }, { filter: 'none' }], { duration: 500 });
  });

  /* ================= menu ================= */
  var tabsEl = $('#menu-tabs'), panel = $('#menu-panel'), activeCat = 'singles', busy = false;
  tabsEl.innerHTML = M.categories.map(function (c, i) {
    return '<button type="button" class="tab" role="tab" id="tab-' + c.id + '" data-cat="' + c.id + '" aria-selected="' + (i === 0) + '" aria-controls="menu-panel" tabindex="' + (i === 0 ? 0 : -1) + '">' + esc(c.name) + '</button>';
  }).join('');
  function cardHTML(id) {
    var it = M.items[id];
    if (it.kind === 'burger') {
      var sz = sizeName(it);
      return '<article class="mcard" data-id="' + id + '">' +
        '<div class="mcard-img">' + imgTag(it.img, '(min-width: 1100px) 340px, (min-width: 700px) 42vw, 80vw', it.name + ', ' + sz.toLowerCase() + ' burger') + '</div>' +
        (it.size === 'double' ? '<span class="mcard-x2" aria-hidden="true">x2</span>' : '') +
        '<button type="button" class="mcard-open" data-open="' + id + '" aria-label="See details for ' + esc(it.name) + ', ' + sz + '"></button>' +
        '<div class="mcard-top"><h3 class="mcard-name">' + esc(it.name) + '</h3><span class="mcard-dots" aria-hidden="true"></span><span class="mcard-price">' + it.price + '</span></div>' +
        '<p class="mcard-desc">' + esc(it.desc) + '</p>' +
        '<div class="macros"><span>' + it.kcal + ' kcal</span><span>' + it.protein + ' g protein</span></div>' +
        '<div><div class="meter-l" aria-hidden="true"><span>Protein</span><span>' + it.protein + ' of ' + M.maxProtein + ' g</span></div>' +
        '<div class="meter" role="img" aria-label="' + it.protein + ' grams of protein, out of ' + M.maxProtein + ' for the most on the menu"><i style="--p:' + (it.protein / M.maxProtein).toFixed(3) + '"></i></div></div>' +
        '<div class="mcard-actions"><button type="button" class="btn btn-red" data-add="' + id + '">Add to order</button><button type="button" class="btn btn-ghost" data-open="' + id + '">Details</button></div>' +
        '</article>';
    }
    return '<article class="mcard mcard-side" data-id="' + id + '">' +
      '<div class="mcard-img is-art">' + art(it.art) + '</div>' +
      '<button type="button" class="mcard-open" data-open="' + id + '" aria-label="See details for ' + esc(it.name) + '"></button>' +
      '<div class="mcard-top"><h3 class="mcard-name">' + esc(it.name) + '</h3><span class="mcard-dots" aria-hidden="true"></span><span class="mcard-price">' + it.price + '</span></div>' +
      '<div class="mcard-actions"><button type="button" class="btn btn-red" data-add="' + id + '">Add to order</button><button type="button" class="btn btn-ghost" data-open="' + id + '">Details</button></div>' +
      '</article>';
  }
  function renderCat(id) {
    var cat = M.categories.filter(function (c) { return c.id === id; })[0];
    panel.innerHTML = cat.items.map(cardHTML).join('');
    panel.classList.toggle('is-double', id === 'double');
    panel.classList.toggle('is-sides', id === 'sides');
    panel.setAttribute('aria-labelledby', 'tab-' + id);
  }
  function showCat(id) {
    if (busy || id === activeCat) return;
    activeCat = id;
    $$('.tab', tabsEl).forEach(function (t) {
      var on = t.dataset.cat === id;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
    });
    var old = $$('.mcard', panel);
    var gs = window.gsap;
    if (ANIM && old.length) {
      busy = true;
      gs.to(old, {
        y: 40, opacity: 0, rotate: function (i) { return i % 2 ? 5 : -5; }, duration: 0.24, stagger: 0.04, ease: 'power2.in',
        onComplete: function () {
          renderCat(id);
          var fresh = $$('.mcard', panel);
          gs.from(fresh, { y: 90, opacity: 0, rotateX: -28, transformPerspective: 900, duration: 0.75, ease: 'back.out(1.5)', stagger: 0.08, clearProps: 'transform,opacity', onComplete: function () { busy = false; } });
          var meters = $$('.meter i', panel);
          if (meters.length) gs.from(meters, { scaleX: 0, duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.25 });
          gs.from($$('.mcard-img', panel), { y: -50, rotate: -10, duration: 0.9, ease: 'elastic.out(1, .6)', stagger: 0.08, clearProps: 'transform' });
          if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        }
      });
    } else {
      renderCat(id);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    }
  }
  renderCat(activeCat);
  tabsEl.addEventListener('click', function (e) { var t = e.target.closest('.tab'); if (t) showCat(t.dataset.cat); });
  tabsEl.addEventListener('keydown', function (e) {
    var tabs = $$('.tab', tabsEl), i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
    if (n === null) return;
    e.preventDefault();
    n = (n + tabs.length) % tabs.length;
    tabs[n].focus(); showCat(tabs[n].dataset.cat);
  });
  if (FINE) {
    panel.addEventListener('pointermove', function (e) {
      var c = e.target.closest('.mcard'); if (!c || RM) return;
      var r = c.getBoundingClientRect();
      var ry = ((e.clientX - r.left) / r.width - 0.5) * 10, rx = -((e.clientY - r.top) / r.height - 0.5) * 8;
      var ang = Math.sqrt(rx * rx + ry * ry) || 0.001;
      c.style.setProperty('--tilt', (rx / ang).toFixed(3) + ' ' + (ry / ang).toFixed(3) + ' 0 ' + ang.toFixed(2) + 'deg');
    });
    panel.addEventListener('pointerout', function (e) {
      var c = e.target.closest('.mcard');
      if (c && !c.contains(e.relatedTarget)) c.style.removeProperty('--tilt');
    });
  }

  /* add / open buttons anywhere on the page */
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) { addItem(add.getAttribute('data-add'), 1); flyToCart(add); return; }
    var open = e.target.closest('[data-open]');
    if (open) openModal(open.getAttribute('data-open'), open);
  });
  function flyToCart(from) {
    if (RM || !from.getBoundingClientRect) return;
    var a = from.getBoundingClientRect(), b = $('#cart-count').getBoundingClientRect();
    if (!b.width) return;
    var el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:0;top:0;width:44px;height:40px;z-index:120;pointer-events:none';
    el.innerHTML = A.burger(false);
    document.body.appendChild(el);
    var x0 = a.left + a.width / 2 - 22, y0 = a.top - 10, x1 = b.left + b.width / 2 - 22, y1 = b.top + b.height / 2 - 20;
    var anim = el.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.6) rotate(0deg)', opacity: 1 },
      { transform: 'translate(' + ((x0 + x1) / 2) + 'px,' + (Math.min(y0, y1) - 120) + 'px) scale(1.2) rotate(180deg)', opacity: 1, offset: 0.5 },
      { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.3) rotate(360deg)', opacity: 0.4 }
    ], { duration: 750, easing: 'cubic-bezier(.5,0,.5,1)' });
    anim.onfinish = function () { el.remove(); };
  }

  /* ================= product details ================= */
  var modal = $('#modal'), mCard = $('.modal-card', modal), mFig = $('#m-fig'), mBody = $('#m-body');
  var md = null, lastFocus = null;
  function toneOf(key) { return key === 'signature' ? 't-oxblood' : key === 'cocktail' ? 't-ketchup' : 't-mustard'; }
  function openModal(id, opener) {
    var it = M.items[id]; if (!it) return;
    lastFocus = opener || document.activeElement;
    md = { id: id, qty: 1, corn: false, drink: false };
    renderModal(true);
    modal.hidden = false;
    lockScroll(true);
    emit('pc:modal', { open: true });
    setTimeout(function () { mCard.focus({ preventScroll: true }); }, 30);
  }
  function closeModal() {
    if (modal.hidden || modal.classList.contains('is-closing')) return;
    modal.classList.add('is-closing');
    setTimeout(function () {
      modal.hidden = true; modal.classList.remove('is-closing');
      lockScroll(false);
      emit('pc:modal', { open: false });
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }, RM ? 0 : 240);
  }
  function modalTotal() {
    var it = M.items[md.id];
    return it.price * md.qty + (md.corn ? M.items.corn.price : 0) + (md.drink ? M.items.drink.price : 0);
  }
  function renderModal(first) {
    var it = M.items[md.id];
    if (it.kind === 'burger') {
      var b = M.burgers[it.burger], single = M.items[it.burger + '-single'], dbl = M.items[it.burger + '-double'];
      if (first) {
        mFig.className = 'm-fig ' + toneOf(it.burger);
        mFig.innerHTML =
          '<span class="m-orbit" style="left:8%;top:14%">' + A.drop(b.sauceColor) + '</span>' +
          '<span class="m-orbit" style="right:9%;bottom:12%;animation-delay:-2s">' + A.pickle() + '</span>' +
          '<span class="m-orbit" style="left:12%;bottom:16%;animation-delay:-4s;width:66px;height:66px">' + A.cheese() + '</span>' +
          '<span class="m-orbit" style="right:16%;top:10%;animation-delay:-3s;width:44px;height:44px">' + (it.burger === 'cocktail' ? A.orange() : it.burger === 'tasty' ? A.paprika() : A.lettuce()) + '</span>' +
          '<img src="assets/img/' + it.img + '.webp" width="960" height="760" decoding="async" alt="' + esc(it.name) + ' burger">' +
          '<span class="m-x2" aria-hidden="true">x2</span>';
      }
      $('.m-x2', mFig).hidden = it.size !== 'double';
      mBody.innerHTML =
        '<p class="m-kicker">' + (it.size === 'double' ? 'Go Double' : 'The Singles') + '</p>' +
        '<h3 id="m-title">' + esc(it.name) + '</h3>' +
        '<p class="m-desc">' + esc(it.desc) + '</p>' +
        '<div class="seg" role="group" aria-label="Size">' +
        '<button type="button" data-msize="' + single.id + '" aria-pressed="' + (it.size === 'single') + '">Single <small>' + single.price + '</small></button>' +
        '<button type="button" data-msize="' + dbl.id + '" aria-pressed="' + (it.size === 'double') + '">Double <small>' + dbl.price + '</small></button></div>' +
        '<div class="nf" aria-label="Nutrition facts"><h4>Nutrition facts</h4>' +
        '<div class="r"><span>Serving</span><span>1 burger</span></div>' +
        '<div class="r big"><b>Calories</b><b>' + it.kcal + '</b></div>' +
        '<div class="r"><b>Protein</b><b>' + it.protein + ' g</b></div>' +
        '<div class="r"><span>Patties</span><span>' + (it.size === 'double' ? '2 x 100 g' : '1 x 100 g') + '</span></div>' +
        '<div class="r"><span>Beef</span><span>95/5 lean, smashed thin</span></div>' +
        '<div class="r"><span>Sauce</span><span>' + esc(b.sauce.charAt(0).toUpperCase() + b.sauce.slice(1)) + '</span></div></div>' +
        extrasHTML() + buyHTML();
    } else {
      if (first) {
        mFig.className = 'm-fig t-side';
        mFig.innerHTML = '<span class="m-orbit" style="left:12%;top:16%">' + A.burger(false) + '</span><span class="m-orbit" style="right:12%;bottom:14%;animation-delay:-3s">' + (it.id === 'corn' ? A.soda() : A.corn()) + '</span>' + art(it.art);
      }
      mBody.innerHTML =
        '<p class="m-kicker">Sides &amp; Drinks</p>' +
        '<h3 id="m-title">' + esc(it.name) + '</h3>' +
        '<p class="m-desc">' + (it.id === 'corn' ? 'From our Sides &amp; Drinks menu. Add it to any burger.' : 'From our Sides &amp; Drinks menu. Pair it with any burger.') + '</p>' +
        buyHTML();
    }
  }
  function extrasHTML() {
    return '<fieldset class="m-extras"><legend>Add a side</legend>' +
      ['corn', 'drink'].map(function (k) {
        var s = M.items[k];
        return '<label class="xtra"><input type="checkbox" data-extra="' + k + '"' + (md[k] ? ' checked' : '') + '><span class="xi" aria-hidden="true">' + art(s.art) + '</span><span class="xn">' + esc(s.name) + '</span><span class="xp">+' + s.price + '</span></label>';
      }).join('') + '</fieldset>';
  }
  function buyHTML() {
    return '<div class="m-buy"><div class="stepper" role="group" aria-label="Quantity">' +
      '<button type="button" data-mq="-1" aria-label="One fewer"' + (md.qty <= 1 ? ' disabled' : '') + '>&minus;</button>' +
      '<output aria-live="polite">' + md.qty + '</output>' +
      '<button type="button" class="plus" data-mq="1" aria-label="One more"' + (md.qty >= 20 ? ' disabled' : '') + '>+</button></div>' +
      '<button type="button" class="btn btn-red btn-lg" data-madd>Add to order &middot; ' + num(modalTotal()) + '</button></div>';
  }
  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { closeModal(); return; }
    var sz = e.target.closest('[data-msize]');
    if (sz) { md.id = sz.getAttribute('data-msize'); renderModal(false); var f = mBody.querySelector('[data-msize="' + md.id + '"]'); if (f) f.focus(); emit('pc:size', { size: M.items[md.id].size }); return; }
    var q = e.target.closest('[data-mq]');
    if (q) { md.qty = clamp(md.qty + parseInt(q.getAttribute('data-mq'), 10), 1, 20); updateBuy(); return; }
    var add = e.target.closest('[data-madd]');
    if (add) {
      addItem(md.id, md.qty);
      if (md.corn) addItem('corn', 1, true);
      if (md.drink) addItem('drink', 1, true);
      closeModal();
    }
  });
  modal.addEventListener('change', function (e) {
    var x = e.target.closest('[data-extra]');
    if (x) { md[x.getAttribute('data-extra')] = x.checked; updateBuy(); }
  });
  function updateBuy() {
    var buy = $('.m-buy', mBody); if (!buy) return;
    var focusKey = document.activeElement && document.activeElement.getAttribute('data-mq');
    buy.outerHTML = buyHTML();
    if (focusKey) { var f = mBody.querySelector('[data-mq="' + focusKey + '"]'); if (f && !f.disabled) f.focus(); else { var o = mBody.querySelector('[data-mq]:not([disabled])'); if (o) o.focus(); } }
  }

  /* keyboard: Escape closes overlays, Tab stays inside them */
  document.addEventListener('keydown', function (e) {
    var box = !modal.hidden ? mCard : (!mnav.hidden && mnav.classList.contains('is-open') ? mnav : null);
    if (!box) return;
    if (e.key === 'Escape') { e.preventDefault(); if (box === mCard) closeModal(); else closeMnav(); return; }
    if (e.key !== 'Tab') return;
    var f = $$('a[href], button:not([disabled]), input, textarea, [tabindex="0"]', box).filter(function (el) { return el.offsetParent !== null; });
    if (box === mnav) f.unshift(tog);
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === mCard)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ================= specialties ================= */
  var specTrack = $('#spec-track'), spec = $('#specialties');
  var GHOST = { signature: 'Signature', cocktail: 'Cocktail', tasty: 'Tasty' };
  specTrack.insertAdjacentHTML('beforeend', ['signature', 'cocktail', 'tasty'].map(function (key, i) {
    var b = M.burgers[key], s = M.items[key + '-single'], d = M.items[key + '-double'], flip = i % 2 === 1;
    return '<article class="sp sp-burger ' + toneOf(key) + (flip ? ' is-flip' : '') + '" aria-label="' + esc(b.name) + '">' +
      '<div class="sp-ghost" aria-hidden="true">' + GHOST[key] + '</div>' +
      '<div class="sp-copy">' +
      '<p class="sp-tag"><span>' + esc(b.tag) + '</span><span class="arw" aria-hidden="true">' + A.arrow() + '</span></p>' +
      '<h3 class="sp-name">' + esc(b.name) + '</h3>' +
      '<p class="sp-desc">' + esc(b.desc) + '</p>' +
      '<div class="sp-stats">' +
      '<div class="sp-stat"><span>Single, ' + s.price + '</span><b>' + s.protein + ' g</b><em>protein, ' + s.kcal + ' kcal</em></div>' +
      '<div class="sp-stat"><span>Double, ' + d.price + '</span><b>' + d.protein + ' g</b><em>protein, ' + d.kcal + ' kcal</em></div></div>' +
      '<div class="sp-buy"><button type="button" class="btn btn-red" data-add="' + s.id + '">Add single &middot; ' + s.price + '</button>' +
      '<button type="button" class="btn btn-cream" data-add="' + d.id + '">Add double &middot; ' + d.price + '</button></div>' +
      '</div>' +
      '<div class="sp-img">' + imgTag(b.img, '(min-width: 900px) 50vw, 80vw', b.name + ' burger').replace('-sm.webp" srcset', '.webp" srcset') + '</div>' +
      '</article>';
  }).join(''));
  function specStep(dir) {
    var w = specTrack.firstElementChild.offsetWidth;
    specTrack.scrollBy({ left: dir * w, behavior: RM ? 'auto' : 'smooth' });
  }
  $('#spec-prev').addEventListener('click', function () { specStep(-1); });
  $('#spec-next').addEventListener('click', function () { specStep(1); });
  specTrack.addEventListener('keydown', function (e) {
    if (spec.classList.contains('is-pinned')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); specStep(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); specStep(-1); }
  });
  specTrack.tabIndex = 0;
  specTrack.setAttribute('aria-label', 'The big three burgers. Use the arrow keys to move between them.');

  /* ================= fun zone ================= */
  var cab = $('#game');
  new IntersectionObserver(function (en, obs) {
    if (en[0].isIntersecting) { cab.classList.add('is-on'); obs.disconnect(); }
  }, { threshold: 0.4 }).observe(cab);
  $$('[data-flex]').forEach(function (bt) {
    bt.addEventListener('click', function () {
      var a = bt.getAttribute('data-flex');
      if ($('#flex-tab').hidden === false) { toast('Flex is hiding. Use “Bring Flex back” in the corner.'); return; }
      var lines = { wave: ['Hiii!', 'wink'], jump: ['Boing!', 'wow'], flex: ['Check out these guns.', 'cheeky'], dance: ['Burger shuffle!', 'love'] };
      if (window.PCFlex) window.PCFlex.say(lines[a][0], { face: lines[a][1], act: a, priority: 2, dur: 2200 });
    });
  });

  /* quiz */
  var QUIZ = [
    { q: 'Pick a vibe', a: [['Classic. No surprises.', 'signature'], ['Tangy and a little extra.', 'cocktail'], ['Creamy with a kick.', 'tasty']] },
    { q: 'Your training style', a: [['Same routine, every day.', 'signature'], ['Whatever sounds fun today.', 'cocktail'], ['Heavy days, long rests.', 'tasty']] },
    { q: 'Crunch or cream?', a: [['Pickles, always.', 'signature'], ['Crunchy lettuce.', 'cocktail'], ['All the creamy sauce.', 'tasty']] }
  ];
  var quiz = $('#quiz'), qi = 0, qs = {};
  function renderQuiz() {
    if (qi < QUIZ.length) {
      var Q = QUIZ[qi];
      quiz.innerHTML = '<div class="q-anim"><p class="q-k">Which CO. are you? Question ' + (qi + 1) + ' of ' + QUIZ.length + '</p><h3 class="q-q">' + esc(Q.q) + '</h3>' +
        '<div class="q-opts">' + Q.a.map(function (o) { return '<button type="button" class="q-opt" data-q="' + o[1] + '">' + esc(o[0]) + '</button>'; }).join('') + '</div></div>' +
        '<div class="q-dots" aria-hidden="true">' + QUIZ.map(function (x, i) { return '<i class="' + (i <= qi ? 'on' : '') + '"></i>'; }).join('') + '</div>';
      return;
    }
    var best = Object.keys(qs).sort(function (a, b) { return qs[b] - qs[a]; })[0] || 'signature';
    var b = M.burgers[best], s = M.items[best + '-single'], d = M.items[best + '-double'];
    quiz.innerHTML = '<div class="q-res q-anim"><p class="q-k">You are the</p><h3 class="q-q">' + esc(b.tag) + '</h3>' +
      imgTag(b.img, '300px', b.name + ' burger') +
      '<p>' + esc(b.desc) + '</p>' +
      '<div class="row"><button type="button" class="btn btn-cream" data-add="' + s.id + '">Add single &middot; ' + s.price + '</button>' +
      '<button type="button" class="btn btn-ghost" data-add="' + d.id + '">Double &middot; ' + d.price + '</button>' +
      '<button type="button" class="btn btn-ghost" data-quiz-reset>Retake</button></div></div>';
    emit('pc:quiz', { tag: b.tag });
  }
  quiz.addEventListener('click', function (e) {
    var o = e.target.closest('[data-q]');
    if (o) { qs[o.dataset.q] = (qs[o.dataset.q] || 0) + 1 + (qi === 0 ? 0.1 : 0); qi++; renderQuiz(); var nb = quiz.querySelector('button'); if (nb) nb.focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-quiz-reset]')) { qi = 0; qs = {}; renderQuiz(); var fb = quiz.querySelector('button'); if (fb) fb.focus({ preventScroll: true }); }
  });
  renderQuiz();

  /* secrets */
  var SECRETS = [
    { id: 'rain', name: 'Burger rain', hint: 'The logo likes attention. Click it a few times in a row.' },
    { id: 'pop', name: 'Topping popper', hint: 'Some of the floating toppings up top can be popped.' },
    { id: 'sticker', name: 'Sticker artist', hint: 'The stickers in Our Story aren’t glued down.' },
    { id: 'tickle', name: 'Ticklish', hint: 'Flex can only take so many pokes.' },
    { id: 'score', name: 'Protein certified', hint: 'Score 300 or more in Burger Catcher.' }
  ];
  var found = store.get('pc-secrets', []);
  if (!Array.isArray(found)) found = [];
  found = found.filter(function (id) { return SECRETS.some(function (s) { return s.id === id; }); });
  function renderSecrets() {
    $('#sec-count').textContent = found.length + ' of ' + SECRETS.length;
    $('#sec-list').innerHTML = SECRETS.map(function (s) {
      var f = found.indexOf(s.id) >= 0;
      return '<li class="' + (f ? 'is-found' : '') + '"><i aria-hidden="true">' + (f ? '&#10003;' : '?') + '</i><span>' + (f ? '<b>' + esc(s.name) + '</b>' : '') + esc(f ? 'Found it.' : s.hint) + '</span></li>';
    }).join('');
  }
  renderSecrets();
  window.addEventListener('pc:discover', function (e) {
    var id = e.detail.id, s = SECRETS.filter(function (x) { return x.id === id; })[0];
    if (!s || found.indexOf(id) >= 0) return;
    found.push(id);
    store.set('pc-secrets', found);
    renderSecrets();
    toast('Secret found: ' + s.name + ' (' + found.length + ' of ' + SECRETS.length + ')', { href: '#fun-zone', text: 'See all' });
    emit('pc:discovered', { id: id, found: found.length, total: SECRETS.length });
    if (found.length === SECRETS.length) burgerRain(60);
  });

  /* burger rain */
  var rainEl = $('#rain');
  function burgerRain(n) {
    emit('pc:rain');
    if (RM) return;
    var html = '';
    for (var i = 0; i < (n || 40); i++) {
      html += '<i style="left:' + rand(-4, 98).toFixed(1) + '%;--s:' + rand(30, 84).toFixed(0) + 'px;--d:' + rand(1.8, 3.4).toFixed(2) + 's;--dl:' + rand(0, 1.4).toFixed(2) + 's;--r:' + rand(-540, 540).toFixed(0) + 'deg">' + (i % 5 === 0 ? A.burger(true) : i % 7 === 0 ? A.pickle() : A.burger(false)) + '</i>';
    }
    rainEl.innerHTML = html;
    clearTimeout(burgerRain.t);
    burgerRain.t = setTimeout(function () { rainEl.innerHTML = ''; }, 5200);
  }
  var logoClicks = [];
  $('#logo').addEventListener('click', function () {
    var now = Date.now();
    logoClicks = logoClicks.filter(function (t) { return now - t < 2500; });
    logoClicks.push(now);
    if (logoClicks.length >= 5) { logoClicks = []; burgerRain(44); emit('pc:discover', { id: 'rain' }); }
  });

  /* ================= order ================= */
  var pick = $('#pick');
  pick.innerHTML = M.categories.map(function (c) {
    return '<div class="pick-group"><h3 class="pill-h">' + esc(c.name) + '</h3>' + c.items.map(function (id) {
      var it = M.items[id];
      var thumb = it.kind === 'burger' ? '<img src="assets/img/' + it.img + '-sm.webp" width="480" height="370" loading="lazy" decoding="async" alt="">' : art(it.art);
      var meta = it.kind === 'burger' ? sizeName(it) + ', ' + it.kcal + ' kcal, ' + it.protein + ' g protein. <b>' + it.price + '</b>' : '<b>' + it.price + '</b>';
      return '<div class="prow" data-row="' + id + '"><span class="prow-img" aria-hidden="true">' + thumb + '</span>' +
        '<div><p class="prow-name">' + esc(it.name) + '</p><p class="prow-meta">' + meta + '</p></div>' +
        '<div class="stepper" role="group" aria-label="Quantity of ' + esc(it.name) + (it.kind === 'burger' ? ' ' + sizeName(it) : '') + '">' +
        '<button type="button" data-dec="' + id + '" aria-label="Remove one">&minus;</button><output>0</output>' +
        '<button type="button" class="plus" data-inc="' + id + '" aria-label="Add one">+</button></div></div>';
    }).join('') + '</div>';
  }).join('');
  pick.addEventListener('click', function (e) {
    var inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
    if (inc) { var id = inc.getAttribute('data-inc'); var was = cart[id] || 0; addItem(id, 1, true); if (!was) emit('pc:add', { id: id }); }
    else if (dec) setQty(dec.getAttribute('data-dec'), (cart[dec.getAttribute('data-dec')] || 0) - 1);
  });

  var tLines = $('#t-lines'), tEmpty = $('#t-empty'), tTotal = $('#t-total'), tMacros = $('#t-macros'), tNext = $('#t-next1');
  function lineLabel(id) { var it = M.items[id]; return it.name + (it.kind === 'burger' ? ' (' + sizeName(it) + ')' : ''); }
  function renderCart() {
    var n = cartCount(), badge = $('#cart-count');
    badge.textContent = n;
    badge.setAttribute('aria-label', n + (n === 1 ? ' item' : ' items') + ' in your order');
    $$('.prow', pick).forEach(function (r) {
      var id = r.getAttribute('data-row'), q = cart[id] || 0;
      r.querySelector('output').textContent = q;
      r.classList.toggle('has-qty', q > 0);
      r.querySelector('[data-dec]').disabled = q === 0;
      r.querySelector('[data-inc]').disabled = q >= 20;
    });
    var ids = Object.keys(cart);
    var order = [];
    M.categories.forEach(function (c) { c.items.forEach(function (id) { if (cart[id]) order.push(id); }); });
    tLines.innerHTML = order.map(function (id) {
      var it = M.items[id];
      return '<li><span class="q">' + cart[id] + 'x</span><span>' + esc(it.name) + (it.kind === 'burger' ? '<small>' + sizeName(it) + '</small>' : '') + '</span>' +
        '<span class="p">' + num(cart[id] * it.price) + '</span><button type="button" class="x" data-remove="' + id + '" aria-label="Remove ' + esc(lineLabel(id)) + '">&times;</button></li>';
    }).join('');
    tEmpty.hidden = ids.length > 0;
    tTotal.textContent = num(cartTotal());
    tNext.disabled = ids.length === 0;
    var prot = 0, kcal = 0, sides = false;
    ids.forEach(function (id) { var it = M.items[id]; if (it.kind === 'burger') { prot += it.protein * cart[id]; kcal += it.kcal * cart[id]; } else sides = true; });
    tMacros.hidden = prot === 0;
    tMacros.innerHTML = '<div><span>Protein' + (sides ? ' (burgers)' : '') + '</span><b>' + num(prot) + ' g</b></div><div><span>Calories' + (sides ? ' (burgers)' : '') + '</span><b>' + num(kcal) + '</b></div>';
    if (step > 1 && ids.length === 0) goStep(1);
    if (step === 3) $('#t-msg').value = orderMessage();
  }
  tLines.addEventListener('click', function (e) { var x = e.target.closest('[data-remove]'); if (x) setQty(x.getAttribute('data-remove'), 0); });

  var step = 1;
  function goStep(n) {
    step = n;
    $$('.t-step').forEach(function (s) { s.hidden = String(s.dataset.step) !== String(n); });
    $$('#steps li').forEach(function (li, i) { li.classList.toggle('is-on', i === n - 1); li.classList.toggle('is-done', i < n - 1); });
    if (n === 2) setTimeout(function () { $('#t-name').focus({ preventScroll: true }); }, 30);
    if (n === 3) { $('#t-msg').value = orderMessage(); resetCopy(); setTimeout(function () { $('#t-copy').focus({ preventScroll: true }); }, 30); }
  }
  function orderMessage() {
    var out = ['Hi Protein & Co! I’d like to order:'];
    M.categories.forEach(function (c) { c.items.forEach(function (id) { if (cart[id]) out.push('- ' + cart[id] + ' x ' + lineLabel(id) + ' = ' + num(cart[id] * M.items[id].price)); }); });
    out.push('Total: ' + num(cartTotal()));
    var name = $('#t-name').value.trim(), notes = $('#t-notes').value.trim();
    if (name) out.push('Name: ' + name);
    if (notes) out.push('Notes: ' + notes);
    return out.join('\n');
  }
  tNext.addEventListener('click', function () { if (cartCount()) goStep(2); });
  $('#t-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var nm = $('#t-name'), err = $('#t-name-err');
    if (!nm.value.trim()) { err.hidden = false; nm.setAttribute('aria-invalid', 'true'); nm.setAttribute('aria-describedby', 't-name-err'); nm.focus(); return; }
    err.hidden = true; nm.removeAttribute('aria-invalid');
    goStep(3);
  });
  $('#t-name').addEventListener('input', function () { if (this.value.trim()) { $('#t-name-err').hidden = true; this.removeAttribute('aria-invalid'); } });
  $$('[data-step-go]').forEach(function (b) { b.addEventListener('click', function () { goStep(parseInt(b.getAttribute('data-step-go'), 10)); }); });
  var copyBtn = $('#t-copy');
  function resetCopy() { copyBtn.textContent = 'Copy order'; }
  copyBtn.addEventListener('click', function () {
    var msg = orderMessage(), ta = $('#t-msg');
    ta.value = msg;
    function ok() { copyBtn.textContent = 'Copied. Now open the DM'; toast('Order copied. Paste it in our Instagram DM.'); emit('pc:copied'); }
    function fallback() {
      ta.focus(); ta.select();
      var done = false;
      try { done = document.execCommand('copy'); } catch (e) { done = false; }
      if (done) ok(); else { copyBtn.textContent = 'Select the text above and copy it'; toast('Copying was blocked. The text is selected, so copy it with your keyboard or long-press.'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(ok, fallback);
    else fallback();
  });
  $('#t-reset').addEventListener('click', function () {
    Object.keys(cart).forEach(function (k) { delete cart[k]; });
    store.set('pc-cart', cart);
    $('#t-form').reset();
    renderCart(); goStep(1);
    toast('New order started.');
  });
  $('#t-dm').href = BR.dmUrl;
  renderCart();

  /* receipt prints when it scrolls into view */
  var ticket = $('#ticket');
  if (!RM) {
    ticket.classList.add('is-printing');
    new IntersectionObserver(function (en, obs) {
      if (en[0].isIntersecting) { ticket.classList.remove('is-printing'); obs.disconnect(); }
    }, { threshold: 0.15 }).observe(ticket);
  }

  /* ================= contact ================= */
  (function renderContact() {
    var lc = $('#loc-card');
    var pin = '<svg class="loc-pin" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4C20 4 11 13 11 25c0 16 21 35 21 35s21-19 21-35C53 13 44 4 32 4z" fill="#D0271C"/><circle cx="32" cy="25" r="10" fill="#FFF3DE"/><path d="M26 25a6 6 0 0 1 12 0z" fill="#E0812F"/><rect x="25" y="25" width="14" height="3" fill="#5A2C1A"/></svg>';
    var rows = [];
    if (BR.address) rows.push(['Address', esc(BR.address) + (BR.mapUrl ? '<br><a href="' + esc(BR.mapUrl) + '" target="_blank" rel="noopener">Open in maps</a>' : '')]);
    if (BR.hours) rows.push(['Opening hours', esc(BR.hours)]);
    if (BR.phone) rows.push(['Phone', '<a href="tel:' + esc(BR.phone.replace(/[^+\d]/g, '')) + '">' + esc(BR.phone) + '</a>']);
    if (BR.email) rows.push(['Email', '<a href="mailto:' + esc(BR.email) + '">' + esc(BR.email) + '</a>']);
    if (rows.length) {
      lc.innerHTML = pin + '<h3>Find us</h3><dl>' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>';
    } else {
      lc.innerHTML = pin + '<div><h3>Location &amp; hours</h3><p>DM us on Instagram for our location and opening hours.</p></div>' +
        '<a class="btn btn-cream" href="' + esc(BR.dmUrl) + '" target="_blank" rel="noopener">Message @' + esc(BR.instagram) + '</a>';
    }
  })();

  /* ================= footer ================= */
  var fw = $('#foot-word');
  fw.innerHTML = 'PROTEIN&CO'.split('').map(function (ch, i) {
    return '<span class="' + (ch === '&' ? 'amp' : i > 7 ? 'co' : '') + '">' + esc(ch) + '</span>';
  }).join('');
  var fLetters = $$('span', fw), fCenters = [];
  if (FINE && !RM) {
    fw.addEventListener('pointerenter', function () { fCenters = fLetters.map(function (s) { var r = s.getBoundingClientRect(); return r.left + r.width / 2; }); });
    fw.addEventListener('pointermove', function (e) {
      fLetters.forEach(function (s, i) { var d = Math.abs(e.clientX - fCenters[i]); s.style.setProperty('--lift', Math.max(0, 1 - d / 220) * 46); });
    });
    fw.addEventListener('pointerleave', function () { fLetters.forEach(function (s) { s.style.setProperty('--lift', 0); }); });
  }
  $('#to-top').addEventListener('click', function () {
    scrollToEl($('#home'));
    if (window.PCFlex) window.PCFlex.say('Wheee! Back to the top.', { face: 'wow', act: 'jump', priority: 2 });
    var h = $('#hero-title'); h.setAttribute('tabindex', '-1'); setTimeout(function () { h.focus({ preventScroll: true }); }, 50);
  });
  $$('[data-order-hover]').forEach(function (el) { el.addEventListener('pointerenter', function () { emit('pc:hover-order'); }); });

  /* ================= scroll choreography (GSAP) ================= */
  function scrollFX() {
    if (!ANIM) return;
    var gs = window.gsap, ST = window.ScrollTrigger;
    var mm = gs.matchMedia();

    /* hero: letters part, burger rises */
    gs.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hw > span', { x: function (i) { return (i - 3) * window.innerWidth * 0.06; }, ease: 'none' }, 0)
      .to(heroBurger, { y: -70, scale: 1.12, ease: 'none' }, 0)
      .to('.hero-foot', { y: -50, autoAlpha: 0, ease: 'none' }, 0)
      .to('.hero-badge', { y: -90, rotate: 90, ease: 'none' }, 0);

    /* story */
    gs.from('.story-title > span', { scale: 2.4, opacity: 0, rotate: function () { return rand(-18, 18); }, duration: 0.6, ease: 'back.out(2)', stagger: 0.12, scrollTrigger: { trigger: '.story-title', start: 'top 80%' } });
    gs.fromTo($$('.w', ink), { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: ink, start: 'top 82%', end: 'bottom 52%', scrub: 0.6 } });
    gs.to('.story-ghost span', { xPercent: -28, ease: 'none', scrollTrigger: { trigger: '#story', start: 'top bottom', end: 'bottom top', scrub: true } });
    gs.from('.sticker', { y: 140, rotate: function (i) { return i % 2 ? 50 : -50; }, opacity: 0, duration: 0.9, ease: 'back.out(1.7)', stagger: 0.12, scrollTrigger: { trigger: '#stickers', start: 'top 88%' } });

    /* anatomy: pinned on wide screens, scrubbed in place on small ones */
    mm.add('(min-width: 900px)', function () {
      ST.create({ trigger: '#anatomy', start: 'top top', end: '+=110%', pin: '#anat-pin', scrub: 0.5, onUpdate: function (s) { layoutStack(clamp(s.progress * 1.5, 0, 1)); } });
    });
    mm.add('(max-width: 899px)', function () {
      ST.create({ trigger: '#anat-fig', start: 'top 80%', end: 'center 45%', scrub: 0.5, onUpdate: function (s) { layoutStack(s.progress); } });
    });
    gs.from('.anat-copy > *', { y: 40, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '#anatomy', start: 'top 70%' } });

    /* menu */
    gs.from('.mt span', { yPercent: -130, rotate: function () { return rand(-25, 25); }, opacity: 0, duration: 1.1, ease: 'bounce.out', stagger: 0.1, scrollTrigger: { trigger: '.menu-title', start: 'top 85%' } });
    gs.from('.every', { scale: 0.8, rotate: -6, opacity: 0, duration: 0.7, ease: 'back.out(2)', scrollTrigger: { trigger: '.every', start: 'top 88%' } });
    gs.from($$('.mcard', panel), { y: 90, opacity: 0, duration: 0.8, ease: 'back.out(1.4)', stagger: 0.1, clearProps: 'transform,opacity', scrollTrigger: { trigger: panel, start: 'top 85%' } });

    /* specialties: sideways ride on wide screens */
    mm.add('(min-width: 900px)', function () {
      spec.classList.add('is-pinned');
      var dist = function () { return specTrack.scrollWidth - window.innerWidth; };
      var ride = gs.to(specTrack, { x: function () { return -dist(); }, ease: 'none', scrollTrigger: { trigger: spec, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
      $$('.sp-burger', specTrack).forEach(function (p) {
        gs.fromTo($('.sp-img', p), { rotate: -14, scale: 0.82 }, { rotate: 8, scale: 1.04, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: ride, start: 'left right', end: 'right left', scrub: true } });
        gs.fromTo($('.sp-ghost', p), { xPercent: 25 }, { xPercent: -35, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: ride, start: 'left right', end: 'right left', scrub: true } });
        gs.fromTo($$('.draw', p), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: p, containerAnimation: ride, start: 'left 55%' } });
        gs.from($$('.sp-copy > *', p), { y: 40, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: p, containerAnimation: ride, start: 'left 60%' } });
      });
      return function () { spec.classList.remove('is-pinned'); };
    });
    mm.add('(max-width: 899px)', function () {
      gs.from('.sp-intro > :not(.sp-intro-t)', { y: 40, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: spec, start: 'top 75%' } });
    });
    gs.from('.sp-intro-t', { yPercent: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: spec, start: 'top 70%' } });

    /* fun zone, order, contact, footer */
    gs.from('.fun-head h2', { scale: 0.6, rotate: -8, opacity: 0, duration: 0.8, ease: 'back.out(2)', scrollTrigger: { trigger: '.fun-head', start: 'top 85%' } });
    gs.from('.fun-side > *', { y: 50, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: '.fun-grid', start: 'top 80%' } });
    gs.from('.order-head h2', { yPercent: 60, opacity: 0, duration: 0.8, ease: 'power4.out', scrollTrigger: { trigger: '.order-head', start: 'top 85%' } });
    gs.from('.pick-group', { x: -50, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: '#pick', start: 'top 85%' } });
    gs.from('.contact-grid > *', { y: 60, opacity: 0, rotate: function (i) { return i === 1 ? -4 : 0; }, duration: 0.8, ease: 'back.out(1.4)', stagger: 0.1, scrollTrigger: { trigger: '.contact', start: 'top 75%' } });
    gs.from(fLetters, { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.04, scrollTrigger: { trigger: fw, start: 'top 95%' } });

    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }

  /* ================= start-up ================= */
  var loader = $('#loader'), loaderN = $('#loader-n');
  function begin() {
    scrollFX();
    var target = location.hash && document.getElementById(location.hash.slice(1));
    if (introTL && !target) { introTL.play(); }
    else { if (introTL) introTL.progress(1); heroReady(); }
    if (target && target !== hero) setTimeout(function () { scrollToEl(target, true); }, 60);
  }
  if (RM) {
    loader.classList.add('is-done');
    document.body.classList.remove('is-loading');
    begin();
  } else {
    lockScroll(true);
    var heroImg = $('img', hbTilt), t0 = performance.now(), ready = false, shown = 0;
    var imgReady = new Promise(function (res) { if (heroImg.complete) res(); else { heroImg.addEventListener('load', res); heroImg.addEventListener('error', res); } });
    var fontReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.all([imgReady, fontReady]).then(function () { ready = true; });
    (function tick() {
      var el = performance.now() - t0;
      var goal = ready ? 100 : Math.min(90, el / 18);
      shown += (goal - shown) * (ready ? 0.22 : 0.08);
      if (ready && shown > 99.4) shown = 100;
      loaderN.textContent = Math.round(shown);
      if ((shown >= 100 && el > 950) || el > 4500) {
        loader.classList.add('is-done');
        document.body.classList.remove('is-loading');
        lockScroll(false);
        setTimeout(begin, 280);
        return;
      }
      requestAnimationFrame(tick);
    })();
  }
})();
