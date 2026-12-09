/* Burger Catcher: catch the good stuff, dodge the donuts. */
(function () {
  var A = window.PCArt;
  var cab = document.getElementById('game');
  if (!A || !cab) return;
  var canvas = cab.querySelector('canvas');
  var ctx = canvas.getContext('2d');
  var $ = function (s) { return cab.querySelector(s); };
  var ui = {
    score: $('#g-score'), time: $('#g-time'), combo: $('#g-combo'), best: $('#g-best'),
    start: $('#g-start'), pause: $('#g-pause'), over: $('#g-over'),
    final: $('#g-final'), title: $('#g-title'), msg: $('#g-msg'), stats: $('#g-stats'), newBest: $('#g-newbest'),
    sound: $('#g-sound'), pauseBtn: $('#g-pausebtn'), hud: $('.hud')
  };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };

  var DURATION = 45;
  var TYPES = {
    burger: { img: A.toImage(A.burger(false)), pts: 10, good: true, col: '#FFC233', label: '+10' },
    double: { img: A.toImage(A.burger(true)), pts: 25, good: true, col: '#FFD662', label: '+25 GO DOUBLE!', glow: true, scale: 1.25 },
    corn:   { img: A.toImage(A.corn()), pts: 5, good: true, col: '#FFE17A', label: '+5', scale: 1.05 },
    drink:  { img: A.toImage(A.soda()), pts: 5, good: true, col: '#FFF3DE', label: '+5', scale: 1.05 },
    shake:  { img: A.toImage(A.shake()), pts: 0, good: true, col: '#FFD662', label: 'FLEX MODE!', power: true, scale: 1.1 },
    donut:  { img: A.toImage(A.donut()), pts: -15, good: false, col: '#F27AA6', label: '-15 SUGAR CRASH' }
  };
  var FLEX = {
    happy: A.toImage(A.mascot({ face: 'happy', pose: 'up', only: true })),
    wow: A.toImage(A.mascot({ face: 'wow', pose: 'up', only: true })),
    dizzy: A.toImage(A.mascot({ face: 'dizzy', pose: 'up', only: true })),
    love: A.toImage(A.mascot({ face: 'love', pose: 'up', only: true }))
  };

  var W = 0, H = 0, dpr = 1, bg = null;
  var g = null; // the running game
  var state = 'idle';
  var keys = { left: false, right: false };
  var best = parseInt(store.get('pc-best') || '0', 10) || 0;
  var lastTs = 0, raf = 0;
  ui.best.textContent = best;

  /* ---------- sizing ---------- */
  function resize() {
    var r = canvas.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    bg = document.createElement('canvas');
    bg.width = canvas.width; bg.height = canvas.height;
    var b = bg.getContext('2d');
    b.scale(dpr, dpr);
    var grad = b.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#7A0A0C'); grad.addColorStop(1, '#3A0203');
    b.fillStyle = grad; b.fillRect(0, 0, W, H);
    b.strokeStyle = 'rgba(255,243,222,.05)'; b.lineWidth = 1;
    for (var x = 0; x < W; x += 32) { b.beginPath(); b.moveTo(x + .5, 0); b.lineTo(x + .5, H); b.stroke(); }
    for (var y = 0; y < H; y += 32) { b.beginPath(); b.moveTo(0, y + .5); b.lineTo(W, y + .5); b.stroke(); }
    b.save();
    b.fillStyle = 'rgba(0,0,0,.18)';
    b.font = Math.round(Math.min(W / 4.2, H / 2.2)) + 'px Anton, Impact, sans-serif';
    b.textAlign = 'center'; b.textBaseline = 'middle';
    b.fillText('CATCH', W / 2, H * 0.42);
    b.restore();
    var s = 12;
    for (var cx = 0; cx < W; cx += s) {
      for (var row = 0; row < 2; row++) {
        b.fillStyle = ((cx / s + row) % 2) ? '#211F1B' : '#5F5538';
        b.fillRect(cx, H - s * (2 - row), s, s);
      }
    }
    if (g) clampPlayer();
    if (state !== 'playing') draw();
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);

  /* ---------- sizes derived from the canvas ---------- */
  function dims() {
    var ph = Math.max(74, Math.min(H * 0.24, 128));
    var pw = ph * 200 / 248;
    return { ph: ph, pw: pw, bw: pw * (g && g.flexT > 0 ? 1.55 : 1.02), bh: ph * 0.26, r: Math.max(17, Math.min(W * 0.034, 30)), floor: 24 };
  }
  function clampPlayer() {
    var d = dims();
    g.px = Math.max(d.bw / 2, Math.min(W - d.bw / 2, g.px));
    g.tx = Math.max(d.bw / 2, Math.min(W - d.bw / 2, g.tx));
  }

  /* ---------- sound (off until the visitor turns it on) ---------- */
  var audio = null, soundOn = false;
  function beep(f, len, type, vol, slide) {
    if (!soundOn || !audio) return;
    try {
      var o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
      o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
      v.gain.setValueAtTime(vol || 0.05, t); v.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(v); v.connect(audio.destination); o.start(t); o.stop(t + len);
    } catch (e) { /* audio refused */ }
  }
  ui.sound.addEventListener('click', function () {
    soundOn = !soundOn;
    if (soundOn && !audio) {
      try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { soundOn = false; }
    }
    if (audio && audio.state === 'suspended') audio.resume().catch(function () {});
    ui.sound.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    ui.sound.querySelector('span').textContent = soundOn ? 'Sound on' : 'Sound off';
    beep(660, 0.08, 'square', 0.04);
  });

  /* ---------- game flow ---------- */
  function show(el, on) { el.hidden = !on; }
  function start() {
    g = { score: 0, time: DURATION, combo: 0, mult: 1, items: [], fx: [], pops: [], spawnIn: 0.5,
      px: W / 2, tx: W / 2, face: 'happy', faceT: 0, flexT: 0, shakeT: 0, caught: { burger: 0, double: 0, corn: 0, drink: 0, shake: 0, donut: 0 }, missed: 0, shownTime: -1, shownScore: -1, shownMult: 0 };
    state = 'playing';
    show(ui.start, false); show(ui.over, false); show(ui.pause, false);
    cab.classList.add('is-playing');
    ui.pauseBtn.disabled = false;
    hud();
    lastTs = 0;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    canvas.focus({ preventScroll: true });
    beep(440, 0.1, 'square', 0.04, 880);
    window.dispatchEvent(new CustomEvent('pc:gamestart'));
  }
  function pause(on) {
    if (on && state === 'playing') {
      state = 'paused'; show(ui.pause, true); cancelAnimationFrame(raf);
      ui.pauseBtn.querySelector('span').textContent = 'Resume';
      cab.classList.remove('is-playing');
      window.dispatchEvent(new CustomEvent('pc:gamepause'));
      var rb = ui.pause.querySelector('button'); if (rb) rb.focus({ preventScroll: true });
    } else if (!on && state === 'paused') {
      state = 'playing'; show(ui.pause, false); lastTs = 0;
      ui.pauseBtn.querySelector('span').textContent = 'Pause';
      cab.classList.add('is-playing');
      raf = requestAnimationFrame(loop);
      canvas.focus({ preventScroll: true });
      window.dispatchEvent(new CustomEvent('pc:gamestart'));
    }
  }
  function verdict(s, donuts) {
    if (donuts >= 5 && s < 300) return ['Sugar crash', 'The donuts were a trap, champ. Protein, not sprinkles.'];
    if (s < 60) return ['Warm-up set', 'Even Flex needs a few reps to get going. Run it back.'];
    if (s < 150) return ['Solid single', 'Good form. Now try going double.'];
    if (s < 300) return ['Signature move', 'That’s a CO. Signature performance. Crisp edges, no drops.'];
    if (s < 500) return ['Protein certified', 'The kitchen wants your autograph.'];
    return ['Absolute unit', 'You’ve unlocked permanent bragging rights. Flex is speechless.'];
  }
  function end() {
    state = 'over';
    cancelAnimationFrame(raf);
    cab.classList.remove('is-playing');
    ui.pauseBtn.disabled = true;
    var s = g.score, c = g.caught, v = verdict(s, c.donut);
    var isBest = s > best;
    if (isBest) { best = s; store.set('pc-best', String(s)); ui.best.textContent = best; }
    ui.title.textContent = v[0];
    ui.msg.textContent = v[1];
    ui.stats.textContent = (c.burger + c.double) + ' burgers, ' + (c.corn + c.drink) + ' sides, ' + c.shake + ' shakes and ' + c.donut + (c.donut === 1 ? ' donut' : ' donuts') + ' caught. Best: ' + best + '.';
    ui.newBest.hidden = !isBest || s === 0;
    show(ui.over, true);
    countUp(ui.final, s);
    beep(523, 0.12, 'square', 0.05); setTimeout(function () { beep(659, 0.12, 'square', 0.05); }, 120); setTimeout(function () { beep(784, 0.2, 'square', 0.05); }, 240);
    var again = ui.over.querySelector('[data-g="again"]'); if (again) again.focus({ preventScroll: true });
    window.dispatchEvent(new CustomEvent('pc:gameover', { detail: { score: s } }));
    if (s >= 300) window.dispatchEvent(new CustomEvent('pc:discover', { detail: { id: 'score' } }));
    draw();
  }
  function countUp(el, to) {
    var t0 = performance.now(), d = 900;
    (function step(t) {
      var k = Math.min(1, (t - t0) / d);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  function hud() {
    var t = Math.ceil(g.time);
    if (t !== g.shownTime) { ui.time.textContent = t; g.shownTime = t; ui.time.parentNode.classList.toggle('is-low', t <= 5); if (t <= 5 && t > 0) beep(880, 0.05, 'square', 0.03); }
    if (g.score !== g.shownScore) { ui.score.textContent = g.score; g.shownScore = g.score; }
    var m = g.mult * (g.flexT > 0 ? 2 : 1);
    if (m !== g.shownMult) { ui.combo.textContent = 'x' + m; ui.combo.classList.toggle('is-hot', m > 1); g.shownMult = m; }
  }

  /* ---------- spawning ---------- */
  function pick(t) {
    var w = { burger: 46, corn: 16, drink: 16, double: 6, shake: g.flexT > 0 ? 0 : 3, donut: 12 + 22 * t };
    var sum = 0, k; for (k in w) sum += w[k];
    var r = Math.random() * sum;
    for (k in w) { r -= w[k]; if (r <= 0) return k; }
    return 'burger';
  }
  function spawn(t) {
    var d = dims(), type = pick(t), T = TYPES[type];
    var r = d.r * (T.scale || 1);
    g.items.push({
      type: type, x: r + 8 + Math.random() * (W - 2 * r - 16), y: -r * 1.4, r: r,
      vy: H * (0.30 + 0.62 * t) * (0.85 + Math.random() * 0.35), rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 3, wob: Math.random() * 6.28
    });
  }

  /* ---------- the loop ---------- */
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    draw();
  }

  function update(dt) {
    var d = dims();
    g.time -= dt;
    if (g.time <= 0) { g.time = 0; hud(); end(); return; }
    var t = 1 - g.time / DURATION;

    g.spawnIn -= dt;
    if (g.spawnIn <= 0) {
      spawn(t);
      if (t > 0.55 && Math.random() < t * 0.35) spawn(t);
      g.spawnIn = Math.max(0.34, 0.9 - 0.56 * t) * (0.8 + Math.random() * 0.4);
    }

    var speed = W * 1.25;
    if (keys.left || keys.right) { g.px += (keys.right ? 1 : -1) * speed * dt; g.tx = g.px; }
    else g.px += (g.tx - g.px) * Math.min(1, dt * 16);
    clampPlayer();

    if (g.flexT > 0) g.flexT -= dt;
    if (g.faceT > 0) { g.faceT -= dt; if (g.faceT <= 0) g.face = g.flexT > 0 ? 'love' : 'happy'; }
    if (g.shakeT > 0) g.shakeT -= dt;

    var baseY = H - d.floor + 4;
    var basketTop = baseY - d.ph * 0.66 - d.bh;
    for (var i = g.items.length - 1; i >= 0; i--) {
      var it = g.items[i], T = TYPES[it.type];
      var prevY = it.y;
      it.vy += H * 0.12 * dt;
      it.y += it.vy * dt; it.rot += it.vr * dt; it.wob += dt * 3;
      if (prevY + it.r * 0.5 < basketTop + 6 && it.y + it.r * 0.5 >= basketTop - 2 && Math.abs(it.x - g.px) < d.bw / 2 + it.r * 0.35) {
        catchIt(it, T, basketTop);
        g.items.splice(i, 1);
        continue;
      }
      if (it.y - it.r > H) {
        if (T.good && !T.power) { g.combo = 0; g.mult = 1; g.missed++; }
        g.items.splice(i, 1);
      }
    }
    for (i = g.fx.length - 1; i >= 0; i--) {
      var p = g.fx[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt;
      if (p.life <= 0) g.fx.splice(i, 1);
    }
    for (i = g.pops.length - 1; i >= 0; i--) {
      var q = g.pops[i]; q.life -= dt; q.y -= 46 * dt;
      if (q.life <= 0) g.pops.splice(i, 1);
    }
    hud();
  }

  function catchIt(it, T, y) {
    g.caught[it.type]++;
    if (!T.good) {
      g.score = Math.max(0, g.score + T.pts);
      g.combo = 0; g.mult = 1; g.face = 'dizzy'; g.faceT = 0.9; g.shakeT = 0.32;
      pop(T.label, it.x, y, '#F27AA6');
      beep(140, 0.25, 'sawtooth', 0.06, 70);
      burst(it.x, y, T.col, 10);
      return;
    }
    if (T.power) {
      g.flexT = 6; g.face = 'love'; g.faceT = 6;
      pop(T.label, it.x, y, '#FFD662');
      beep(523, 0.08, 'square', 0.05, 1046); setTimeout(function () { beep(784, 0.12, 'square', 0.05, 1568); }, 90);
      burst(it.x, y, T.col, 16);
      return;
    }
    g.combo++;
    g.mult = Math.min(4, 1 + Math.floor(g.combo / 5));
    var pts = T.pts * g.mult * (g.flexT > 0 ? 2 : 1);
    g.score += pts;
    if (it.type === 'double') { g.face = 'wow'; g.faceT = 0.7; }
    pop(it.type === 'double' ? '+' + pts + ' GO DOUBLE!' : '+' + pts, it.x, y, '#FFF3DE');
    beep(it.type === 'double' ? 784 : 520 + g.mult * 60, 0.07, 'square', 0.04, it.type === 'double' ? 1568 : null);
    burst(it.x, y, T.col, it.type === 'double' ? 14 : 7);
  }
  function pop(text, x, y, col) { g.pops.push({ text: text, x: Math.max(60, Math.min(W - 60, x)), y: y - 10, life: 0.9, col: col }); }
  function burst(x, y, col, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, s = 80 + Math.random() * 220;
      g.fx.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 160, life: 0.5 + Math.random() * 0.3, col: col, r: 2 + Math.random() * 3 });
    }
  }

  /* ---------- drawing ---------- */
  function ready(img) { return img.complete && img.naturalWidth > 0; }
  function draw() {
    if (!W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (bg) ctx.drawImage(bg, 0, 0, W, H);
    var d = dims();
    var sx = 0, sy = 0;
    if (g && g.shakeT > 0) { sx = (Math.random() - 0.5) * 10; sy = (Math.random() - 0.5) * 8; }
    ctx.save();
    ctx.translate(sx, sy);

    if (g) {
      for (var i = 0; i < g.items.length; i++) {
        var it = g.items[i], T = TYPES[it.type];
        ctx.save();
        ctx.translate(it.x + Math.sin(it.wob) * 3, it.y);
        ctx.rotate(Math.sin(it.rot) * 0.35);
        if (T.glow) {
          ctx.fillStyle = 'rgba(255,214,98,.28)';
          ctx.beginPath(); ctx.arc(0, 0, it.r * 1.25, 0, 6.29); ctx.fill();
        }
        var s = it.r * 2;
        if (ready(T.img)) {
          var ar = T.img.naturalWidth / T.img.naturalHeight || 1;
          var w = ar >= 1 ? s : s * ar, h = ar >= 1 ? s / ar : s;
          ctx.drawImage(T.img, -w / 2, -h / 2, w, h);
        } else { ctx.fillStyle = T.col; ctx.beginPath(); ctx.arc(0, 0, it.r, 0, 6.29); ctx.fill(); }
        ctx.restore();
      }
    }

    // Flex with the basket
    var px = g ? g.px : W / 2;
    var baseY = H - d.floor + 4;
    var img = FLEX[g ? g.face : 'happy'] || FLEX.happy;
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.beginPath(); ctx.ellipse(px, baseY - 2, d.pw * 0.36, 5, 0, 0, 6.29); ctx.fill();
    if (ready(img)) ctx.drawImage(img, px - d.pw / 2, baseY - d.ph, d.pw, d.ph);
    drawBasket(px, baseY - d.ph * 0.66, d.bw, d.bh, g && g.flexT > 0);

    if (g) {
      for (i = 0; i < g.fx.length; i++) {
        var p = g.fx[i];
        ctx.globalAlpha = Math.max(0, p.life * 1.6);
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (i = 0; i < g.pops.length; i++) {
        var q = g.pops[i];
        ctx.globalAlpha = Math.min(1, q.life * 2);
        ctx.font = (q.text.length > 4 ? 22 : 28) + 'px Anton, Impact, sans-serif';
        ctx.lineWidth = 5; ctx.strokeStyle = '#2A1410'; ctx.strokeText(q.text, q.x, q.y);
        ctx.fillStyle = q.col; ctx.fillText(q.text, q.x, q.y);
      }
      ctx.globalAlpha = 1;
      if (g.flexT > 0) {
        ctx.fillStyle = 'rgba(255,214,98,' + (0.08 + Math.sin(performance.now() / 120) * 0.04) + ')';
        ctx.fillRect(-sx, -sy, W, H);
      }
    }
    ctx.restore();
  }

  function drawBasket(cx, bottom, w, h, hot) {
    var top = bottom - h, inset = w * 0.12;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, top); ctx.lineTo(cx + w / 2, top);
    ctx.lineTo(cx + w / 2 - inset, bottom); ctx.lineTo(cx - w / 2 + inset, bottom); ctx.closePath();
    ctx.fillStyle = '#FFF3DE'; ctx.fill();
    ctx.clip();
    var s = h / 2.5;
    ctx.fillStyle = '#D0271C';
    for (var y = top, row = 0; y < bottom; y += s, row++) {
      for (var x = cx - w / 2 + (row % 2) * s; x < cx + w / 2; x += s * 2) ctx.fillRect(x, y, s, s);
    }
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = hot ? '#FFD662' : '#2A1410';
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, top); ctx.lineTo(cx + w / 2, top);
    ctx.lineTo(cx + w / 2 - inset, bottom); ctx.lineTo(cx - w / 2 + inset, bottom); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = hot ? '#FFD662' : '#2A1410';
    ctx.fillRect(cx - w / 2 - 3, top - 4, w + 6, 6);
  }

  /* ---------- input ---------- */
  function toCanvasX(e) { var r = canvas.getBoundingClientRect(); return e.clientX - r.left; }
  canvas.addEventListener('pointerdown', function (e) {
    if (state !== 'playing') return;
    g.tx = toCanvasX(e);
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
  });
  canvas.addEventListener('pointermove', function (e) {
    if (state !== 'playing') return;
    if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) g.tx = toCanvasX(e);
  });

  function keyHandler(down) {
    return function (e) {
      if (state !== 'playing' && !(down && state === 'paused' && (e.key === 'Escape' || e.key === 'p' || e.key === 'P'))) return;
      var k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { keys.left = down; e.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { keys.right = down; e.preventDefault(); }
      else if (down && (k === 'Escape' || k === 'p' || k === 'P')) { e.preventDefault(); pause(state === 'playing'); }
      else if (down && (k === ' ' || k === 'ArrowUp' || k === 'ArrowDown')) e.preventDefault();
    };
  }
  window.addEventListener('keydown', keyHandler(true));
  window.addEventListener('keyup', keyHandler(false));

  cab.querySelectorAll('[data-hold]').forEach(function (b) {
    var dir = b.getAttribute('data-hold');
    function set(v) { return function (e) { if (e) e.preventDefault(); keys[dir] = v; }; }
    b.addEventListener('pointerdown', set(true));
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, set(false)); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  cab.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g]');
    if (!b) return;
    var a = b.getAttribute('data-g');
    if (a === 'start' || a === 'again') start();
    else if (a === 'resume') pause(false);
  });
  ui.pauseBtn.addEventListener('click', function () { pause(state === 'playing'); });

  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(true); });
  if (window.IntersectionObserver) {
    var gameIO = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (!x.isIntersecting) pause(true); });
    }, { threshold: 0.35 });
    gameIO.observe(canvas);
  }

  ui.pauseBtn.disabled = true;
  resize();
  /* redraw once the sprites decode so the idle screen shows Flex */
  FLEX.happy.addEventListener('load', function () { if (state !== 'playing') draw(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
})();
