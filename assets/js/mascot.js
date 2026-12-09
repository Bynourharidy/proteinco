/* Flex: the Protein & Co mascot who walks the page with you. */
(function () {
  var A = window.PCArt;
  var root = document.getElementById('flex');
  if (!A || !root) return;

  var runner = root.querySelector('.flex-runner');
  var btn = root.querySelector('.flex-btn');
  var bubble = root.querySelector('.flex-bubble');
  var bubbleText = bubble.querySelector('p');
  var hideBtn = root.querySelector('.flex-hide');
  var tab = document.getElementById('flex-tab');
  btn.insertAdjacentHTML('afterbegin', A.mascot({ face: 'happy' }));
  var svg = btn.querySelector('svg');

  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SMALL = window.matchMedia('(max-width: 899px)');
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };

  var state = {
    side: 'right', face: 'happy', faceTimer: 0, actTimer: 0, bubbleTimer: 0,
    lastSay: 0, lastPriority: 0, seen: {}, section: 'home', idleTimer: 0, sleepTimer: 0,
    asleep: false, clicks: [], quip: 0, hidden: store.get('pc-flex-hidden') === '1', away: {}
  };

  var SECTIONS = {
    home:        { side: 'right', line: "Hey, I'm Flex! Scroll down and I'll show you around.", hint: 'Psst. Some of those floating toppings are poppable.' },
    story:       { side: 'left',  line: 'Those stickers come off. Go on, drag one.', hint: 'Every patty is 95/5 lean beef. Just saying.' },
    anatomy:     { side: 'right', line: 'Single or double? Flip the switch and watch it stack.', hint: 'Try switching the sauce too.' },
    menu:        { side: 'right', line: 'Tap any burger for the full nutrition label.', hint: 'Go Double for two 100 g patties.' },
    specialties: { side: 'left',  line: 'These three are my gym buddies.', hint: 'Each one has its own sauce. Pick your favourite.' },
    'fun-zone':  { side: 'right', line: 'Think you can out-catch me? Press Start.', hint: 'Grab the protein shakes for Flex Mode. Dodge the donuts.' },
    order:       { side: 'left',  line: "Build your tray. I'll count the protein.", hint: 'Your order gets copied, then you paste it in our Instagram DM.' },
    contact:     { side: 'right', line: 'Follow @proteinco__ so you never miss a drop.', hint: 'You made it to the bottom. Respect.' }
  };

  var QUIPS = [
    ['Smashed thin. Stacked tall. Just like me.', 'wink', 'flex'],
    ['My headband is load-bearing.', 'cheeky', 'jump'],
    ['Go Double. Your biceps will thank you.', 'happy', 'flex'],
    ['56 g of protein? Stop, I’m blushing.', 'love', 'dance'],
    ['The Double has two 100 g patties. Two!', 'wow', 'jump'],
    ['I don’t skip leg day. Look at these sneakers.', 'wink', 'dance'],
    ['Ask me about my cheese. Actually don’t, I’ll melt.', 'cheeky', 'wave'],
    ['Brioche on top, brioche below. Balance.', 'happy', 'wave']
  ];

  /* ---------- faces and actions ---------- */
  function setFace(f, ms) {
    clearTimeout(state.faceTimer);
    svg.setAttribute('data-face', f);
    state.face = f;
    if (ms) state.faceTimer = setTimeout(function () { setFace(state.asleep ? 'sleep' : 'happy'); }, ms);
  }
  var ACTS = { wave: 1600, jump: 700, flex: 1500, dance: 2000, spin: 900, shake: 700 };
  function act(name) {
    if (!ACTS[name]) return;
    clearTimeout(state.actTimer);
    for (var k in ACTS) root.classList.remove('is-' + k);
    void root.offsetWidth;
    root.classList.add('is-' + name);
    state.actTimer = setTimeout(function () { root.classList.remove('is-' + name); }, ACTS[name]);
  }

  function say(text, opt) {
    opt = opt || {};
    var now = Date.now(), pr = opt.priority || 0;
    if (state.hidden || isAway() || !root.classList.contains('is-in')) return;
    if (now - state.lastSay < 2200 && pr < state.lastPriority) return;
    state.lastSay = now; state.lastPriority = pr;
    bubbleText.textContent = text;
    bubble.classList.add('is-on');
    state.bubbleAt = now; state.bubbleY = window.scrollY;
    if (opt.face) setFace(opt.face, opt.faceMs || 2600);
    if (opt.act) act(opt.act);
    clearTimeout(state.bubbleTimer);
    var dur = opt.dur || Math.max(3200, text.length * 70);
    state.bubbleTimer = setTimeout(hideBubble, SMALL.matches ? Math.min(dur, 3600) : dur);
  }
  function hideBubble() { bubble.classList.remove('is-on'); state.lastPriority = 0; }
  bubble.querySelector('.flex-bubble-x').addEventListener('click', hideBubble);

  /* ---------- position ---------- */
  function size() { return btn.getBoundingClientRect().width || 100; }
  function place(side, instant) {
    var margin = window.innerWidth < 600 ? 10 : 22;
    var x = side === 'left' ? margin : window.innerWidth - size() - margin - scrollbarGap();
    var moving = side !== state.side && !instant;
    root.dataset.side = side;
    if (moving && !RM.matches) {
      root.classList.add('is-running');
      root.classList.toggle('face-left', side === 'left');
      setTimeout(function () { root.classList.remove('is-running'); }, 1150);
    }
    runner.style.transform = 'translate3d(' + Math.round(x) + 'px,0,0)';
    state.side = side;
  }
  function scrollbarGap() { return Math.max(0, window.innerWidth - document.documentElement.clientWidth); }
  window.addEventListener('resize', function () { place(state.side, true); });

  /* ---------- eyes follow the pointer ---------- */
  var px = -1, py = -1, raf = 0;
  window.addEventListener('pointermove', function (e) {
    px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(look);
    wake();
  }, { passive: true });
  function look() {
    raf = 0;
    var r = btn.getBoundingClientRect();
    if (!r.width) return;
    var cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
    var dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1;
    var k = Math.min(1, d / 260);
    svg.style.setProperty('--lx', (dx / d * 4.2 * k).toFixed(2) + 'px');
    svg.style.setProperty('--ly', (dy / d * 3.6 * k).toFixed(2) + 'px');
    svg.style.setProperty('--lean', (Math.max(-1, Math.min(1, dx / 600)) * 5).toFixed(2) + 'deg');
  }

  /* ---------- blinking ---------- */
  (function blink() {
    setTimeout(function () {
      if (!state.asleep && state.face !== 'dizzy' && state.face !== 'love') {
        svg.classList.add('blink');
        setTimeout(function () { svg.classList.remove('blink'); }, 140);
      }
      blink();
    }, 2600 + Math.random() * 3600);
  })();

  /* ---------- idle, hints and sleep ---------- */
  function wake() {
    clearTimeout(state.idleTimer); clearTimeout(state.sleepTimer);
    if (state.asleep) {
      state.asleep = false;
      say("Oh! I'm up. I'm up.", { face: 'wow', act: 'jump', priority: 1 });
    }
    state.idleTimer = setTimeout(function () {
      var s = SECTIONS[state.section];
      if (s) say(s.hint, { face: 'wink', act: 'wave' });
    }, 15000);
    state.sleepTimer = setTimeout(function () {
      state.asleep = true; setFace('sleep'); hideBubble();
    }, 45000);
  }
  ['keydown', 'scroll', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, wake, { passive: true }); });

  /* ---------- scroll: run, get dizzy, follow sections ---------- */
  var lastY = window.scrollY, lastT = performance.now(), dizzyAt = 0, runTimer = 0;
  window.addEventListener('scroll', function () {
    var now = performance.now(), y = window.scrollY;
    var v = Math.abs(y - lastY) / Math.max(16, now - lastT);
    lastY = y; lastT = now;
    if (!RM.matches) {
      root.classList.add('is-scrolling');
      clearTimeout(runTimer);
      runTimer = setTimeout(function () { root.classList.remove('is-scrolling'); }, 180);
    }
    if (SMALL.matches && bubble.classList.contains('is-on') && Date.now() - state.bubbleAt > 1400 && Math.abs(y - state.bubbleY) > 140) hideBubble();
    if (v > 6 && Date.now() - dizzyAt > 30000) {
      dizzyAt = Date.now();
      say('Whoa, slow down! My cheese is sliding.', { face: 'dizzy', act: 'shake', priority: 1 });
    }
  }, { passive: true });

  window.addEventListener('pc:section', function (e) {
    var id = e.detail.id, s = SECTIONS[id];
    if (!s || id === state.section || !root.classList.contains('is-in')) return;
    state.section = id;
    place(s.side);
    if (!state.seen[id]) {
      state.seen[id] = 1;
      setTimeout(function () {
        if (state.section !== id) return;
        // on phones the hero CTAs sit right above Flex: wave hello instead of covering them
        if (id === 'home' && SMALL.matches) { act('wave'); setFace('happy', 2600); return; }
        say(s.line, { face: 'happy', act: id === 'home' ? 'wave' : 'jump' });
      }, 650);
    }
  });

  /* ---------- clicking Flex ---------- */
  btn.addEventListener('click', function () {
    var now = Date.now();
    state.clicks = state.clicks.filter(function (t) { return now - t < 2200; });
    state.clicks.push(now);
    if (state.clicks.length >= 5) {
      state.clicks = [];
      say('Okay okay, I’m ticklish!', { face: 'cheeky', act: 'dance', priority: 2 });
      window.dispatchEvent(new CustomEvent('pc:discover', { detail: { id: 'tickle' } }));
      return;
    }
    var q = QUIPS[state.quip % QUIPS.length];
    state.quip += 1;
    say(q[0], { face: q[1], act: q[2], priority: 1 });
  });

  /* ---------- hide and bring back ---------- */
  function setHidden(h) {
    state.hidden = h;
    store.set('pc-flex-hidden', h ? '1' : '0');
    root.classList.toggle('is-hidden', h);
    tab.hidden = !h;
    if (h) hideBubble();
  }
  hideBtn.addEventListener('click', function () {
    hideBubble();
    setFace('sad', 900);
    setTimeout(function () { setHidden(true); }, RM.matches ? 0 : 450);
    tab.focus({ preventScroll: true });
  });
  tab.addEventListener('click', function () {
    setHidden(false);
    btn.focus({ preventScroll: true });
    say("I'm back! Missed me?", { face: 'love', act: 'jump', priority: 2 });
  });

  /* ---------- step aside when something needs the space ---------- */
  function isAway() { for (var k in state.away) if (state.away[k]) return true; return false; }
  function away(key, on) {
    state.away[key] = on;
    root.classList.toggle('is-away', isAway());
    if (on) hideBubble();
  }

  /* ---------- reactions to what the visitor does ---------- */
  var addLines = ['Gains incoming!', 'Yesss. Great pick.', 'Straight onto the tray.', 'That one’s a classic.', 'Protein secured.'];
  var addN = 0;
  function on(name, fn) { window.addEventListener(name, function (e) { fn(e.detail || {}); }); }

  on('pc:add', function (d) {
    say(addLines[addN++ % addLines.length], { face: 'love', act: 'jump', priority: 1, dur: 2600 });
  });
  on('pc:modal', function (d) { away('modal', !!d.open); });
  on('pc:menu-open', function (d) { away('nav', !!d.open); });
  on('pc:gamestart', function () { away('game', true); });
  var cab = document.getElementById('game');
  if (cab && 'IntersectionObserver' in window) {
    var cabIn = false, syncCab = function () { away('cab', cabIn && SMALL.matches); };
    new IntersectionObserver(function (es) { cabIn = es[0].isIntersecting; syncCab(); }, { threshold: 0.25 }).observe(cab);
    if (SMALL.addEventListener) SMALL.addEventListener('change', syncCab);
  }
  on('pc:gamepause', function () { away('game', false); });
  on('pc:gameover', function (d) {
    away('game', false);
    var s = d.score || 0;
    setTimeout(function () {
      if (s >= 500) say('Absolute unit! I’m doing a victory dance.', { face: 'love', act: 'dance', priority: 2 });
      else if (s >= 300) say(s + ' points! Okay, you’re officially strong.', { face: 'wow', act: 'flex', priority: 2 });
      else if (s >= 120) say('Not bad! Run it back?', { face: 'happy', act: 'jump', priority: 2 });
      else say('Warm-up set. Everybody starts somewhere.', { face: 'sad', act: 'wave', priority: 2 });
    }, 500);
  });
  on('pc:quiz', function (d) { say('A ' + d.tag + '! I knew it.', { face: 'wow', act: 'flex', priority: 2 }); });
  on('pc:copied', function () { say('Copied! Now paste it in our Instagram DM.', { face: 'happy', act: 'flex', priority: 2 }); });
  on('pc:discovered', function (d) {
    var msg = d.found >= d.total ? 'All ' + d.total + ' secrets found. You’re a legend.' : 'Secret found! ' + d.found + ' of ' + d.total + '.';
    say(msg, { face: 'love', act: 'dance', priority: 3 });
  });
  on('pc:rain', function () { say('It’s raining burgers!', { face: 'wow', act: 'dance', priority: 2 }); });
  on('pc:pop', function (d) { if (d.n === 1) say('Hey! That was my pickle.', { face: 'wow', act: 'shake', priority: 1 }); });
  on('pc:size', function (d) {
    say(d.size === 'double' ? 'Double it is. Two 100 g patties.' : 'Single. One 100 g patty, still mighty.', { face: d.size === 'double' ? 'wow' : 'happy', act: d.size === 'double' ? 'flex' : 'jump', priority: 1, dur: 2600 });
  });
  on('pc:hover-order', function () {
    if (Date.now() - (state.hoverAt || 0) < 20000) return;
    state.hoverAt = Date.now();
    say('Do it. Do it.', { face: 'cheeky', act: 'jump', dur: 2000 });
  });
  on('pc:hero-ready', function () {
    root.classList.add('is-in');
    state.section = '';
  });

  /* ---------- start ---------- */
  place('right', true);
  if (state.hidden) { root.classList.add('is-hidden'); tab.hidden = false; }
  wake();
  window.PCFlex = { say: say, act: act, face: setFace };
})();
