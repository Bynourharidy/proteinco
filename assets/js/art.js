/* Protein & Co illustration kit: every drawn shape on the site comes from here.
   Each function returns an SVG string so the same art serves the page, the mascot and the game. */
(function () {
  var n = 0;
  function uid(p) { n += 1; return p + n; }
  var INK = '#2A1410';

  function svg(vb, body, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + (cls ? ' class="' + cls + '"' : '') +
      ' aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  function bunGrad(id, a, b) {
    return '<defs><radialGradient id="' + id + '" cx="38%" cy="30%" r="80%">' +
      '<stop offset="0" stop-color="' + (a || '#F7A752') + '"/><stop offset=".55" stop-color="#E0812F"/>' +
      '<stop offset="1" stop-color="' + (b || '#B4541A') + '"/></radialGradient></defs>';
  }

  var A = {};

  A.pickle = function () {
    var seeds = '';
    for (var i = 0; i < 8; i++) {
      var t = i / 8 * Math.PI * 2, x = 50 + Math.cos(t) * 17, y = 50 + Math.sin(t) * 17;
      seeds += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="3.2" ry="5" fill="#E8E7A4" transform="rotate(' + (t * 57.3 + 90).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
    }
    return svg('0 0 100 100',
      '<circle cx="53" cy="55" r="40" fill="#1d2208" opacity=".35"/>' +
      '<circle cx="50" cy="50" r="40" fill="#56661A"/><circle cx="50" cy="50" r="34" fill="#9BAB3B"/>' +
      '<circle cx="50" cy="50" r="23" fill="#B6C456" opacity=".75"/>' + seeds +
      '<path d="M21 36 A33 33 0 0 1 48 17" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>');
  };

  A.cheese = function () {
    var d = 'M14 18 H86 Q90 18 90 22 V68 Q90 72 86 72 H68 Q64 72 64 77 V86 Q64 93 57 93 Q50 93 50 86 V78 Q50 72 44 72 H14 Q10 72 10 68 V22 Q10 18 14 18Z';
    return svg('0 0 100 100',
      '<path d="' + d + '" fill="#D98E00" transform="translate(3 4)"/><path d="' + d + '" fill="#FFC233"/>' +
      '<path d="M16 23 H84" stroke="#FFE38A" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="30" cy="44" r="5" fill="#F2AE12"/><circle cx="66" cy="38" r="3.5" fill="#F2AE12"/><circle cx="72" cy="58" r="4" fill="#F2AE12"/>');
  };

  A.lettuce = function () {
    var d = 'M10 60 C8 40 26 22 44 26 C52 12 74 12 82 28 C96 32 96 52 88 60 C92 74 78 86 64 80 C54 92 32 90 28 78 C14 80 6 70 10 60Z';
    return svg('0 0 100 100',
      '<path d="' + d + '" fill="#4E7F1C" transform="translate(3 4)"/><path d="' + d + '" fill="#7DB33A"/>' +
      '<path d="M22 64 C34 50 50 40 70 34" fill="none" stroke="#B6DD74" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M22 66 C40 56 58 46 80 32 M40 56 C40 46 44 38 50 32 M56 47 C62 54 66 62 66 72 M34 60 C30 68 30 74 32 80" fill="none" stroke="#4E7F1C" stroke-width="2.5" stroke-linecap="round"/>');
  };

  A.drop = function (c) {
    return svg('0 0 100 100',
      '<path d="M50 8 C62 30 80 46 80 64 A30 30 0 0 1 20 64 C20 46 38 30 50 8Z" fill="' + (c || '#F3A04A') + '"/>' +
      '<path d="M50 8 C62 30 80 46 80 64 A30 30 0 0 1 50 94 A30 30 0 0 0 70 64 C70 48 58 32 50 8Z" fill="#000" opacity=".12"/>' +
      '<ellipse cx="38" cy="62" rx="6" ry="11" fill="#fff" opacity=".55" transform="rotate(18 38 62)"/>');
  };

  A.corn = function () {
    var id = uid('cc'), k = '';
    for (var y = 14; y < 118; y += 8.5) {
      for (var x = 14; x < 66; x += 9) {
        k += '<rect x="' + (x + ((y / 8.5) % 2 ? 4 : 0)).toFixed(1) + '" y="' + y.toFixed(1) + '" width="8" height="7.5" rx="3.5" fill="#FFE17A" stroke="#E8A400" stroke-width="1.4"/>';
      }
    }
    var cob = 'M40 6 C58 6 64 30 64 70 C64 100 56 118 40 118 C24 118 16 100 16 70 C16 30 22 6 40 6Z';
    return svg('0 0 80 140',
      '<defs><clipPath id="' + id + '"><path d="' + cob + '"/></clipPath></defs>' +
      '<path d="' + cob + '" fill="#F5B800"/><g clip-path="url(#' + id + ')">' + k +
      '<path d="M52 10 C64 30 64 90 54 116 L70 116 L70 6Z" fill="#C98A00" opacity=".35"/></g>' +
      '<path d="M40 136 C18 122 6 96 10 66 C22 90 30 106 42 118Z" fill="#5E8F22"/>' +
      '<path d="M40 136 C62 122 74 96 70 66 C58 90 50 106 38 118Z" fill="#7DB33A"/>' +
      '<path d="M20 86 C24 100 30 110 38 120" stroke="#9CCB52" stroke-width="2.5" fill="none" stroke-linecap="round"/>');
  };

  A.soda = function () {
    return svg('0 0 80 124',
      '<g transform="rotate(12 47 20)"><rect x="43" y="0" width="7" height="36" rx="3.5" fill="#FFF3DE"/>' +
      '<path d="M43 6 h7 M43 14 h7 M43 22 h7 M43 30 h7" stroke="#D0271C" stroke-width="3"/></g>' +
      '<path d="M14 40 H66 L60 116 Q59 121 54 121 H26 Q21 121 20 116Z" fill="#FFF3DE"/>' +
      '<path d="M50 40 H66 L60 116 Q59 121 54 121 H48Z" fill="#EAD7B6"/>' +
      '<path d="M16 64 H64 L62 90 H18Z" fill="#D0271C"/><path d="M50 64 H64 L62 90 H48Z" fill="#A81C13"/>' +
      '<path d="M40 70 l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z" fill="#FFD662"/>' +
      '<rect x="8" y="30" width="64" height="12" rx="6" fill="#D0271C"/><path d="M14 30 Q40 18 66 30Z" fill="#E8483A"/>' +
      '<path d="M22 46 L26 112" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>');
  };

  A.donut = function () {
    var sp = '', cols = ['#FFD662', '#FFF3DE', '#7FD3F0', '#8BD16A'];
    for (var i = 0; i < 14; i++) {
      var t = i * 2.39, r = 22 + (i % 3) * 5, x = 50 + Math.cos(t) * r, y = 48 + Math.sin(t) * r;
      sp += '<rect x="' + (x - 4).toFixed(1) + '" y="' + (y - 1.5).toFixed(1) + '" width="8" height="3" rx="1.5" fill="' + cols[i % 4] + '" transform="rotate(' + (i * 47) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
    }
    return svg('0 0 100 100',
      '<path fill-rule="evenodd" d="M50 10a42 42 0 1 0 .1 0Z M50 39a12 12 0 1 0 .1 0Z" fill="#C9853F" transform="translate(0 3)"/>' +
      '<path fill-rule="evenodd" d="M50 8a42 42 0 1 0 .1 0Z M50 37a12 12 0 1 0 .1 0Z" fill="#E2A35C"/>' +
      '<path fill-rule="evenodd" d="M50 14 C66 12 84 24 86 42 C90 52 82 58 84 66 C80 80 64 88 50 86 C36 90 20 80 16 66 C10 56 18 50 14 42 C18 24 34 14 50 14Z M50 34a15 15 0 1 0 .1 0Z" fill="#F27AA6"/>' +
      '<path d="M26 32 C32 24 40 20 50 19" stroke="#fff" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>' + sp);
  };

  A.shake = function () {
    return svg('0 0 80 124',
      '<rect x="31" y="0" width="16" height="12" rx="3" fill="#8F160F"/>' +
      '<rect x="16" y="8" width="48" height="20" rx="7" fill="#D0271C"/>' +
      '<path d="M14 28 H66 L61 116 Q60 121 55 121 H25 Q20 121 19 116Z" fill="#3A302C"/>' +
      '<path d="M50 28 H66 L61 116 Q60 121 55 121 H48Z" fill="#241D1A"/>' +
      '<rect x="20" y="50" width="40" height="38" rx="7" fill="#FFD662"/>' +
      '<g transform="translate(24 55) scale(.32)">' + A.bicepPath(INK) + '</g>' +
      '<path d="M22 34 L25 108" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".35"/>');
  };

  A.orange = function () {
    var seg = '';
    for (var i = 0; i < 8; i++) {
      var t = i / 8 * Math.PI * 2;
      seg += '<line x1="50" y1="50" x2="' + (50 + Math.cos(t) * 34).toFixed(1) + '" y2="' + (50 + Math.sin(t) * 34).toFixed(1) + '" stroke="#FFE8C2" stroke-width="3"/>';
    }
    return svg('0 0 100 100',
      '<circle cx="53" cy="54" r="42" fill="#7a2a00" opacity=".25"/>' +
      '<circle cx="50" cy="50" r="42" fill="#FF8A1F"/><circle cx="50" cy="50" r="37" fill="#FFE8C2"/>' +
      '<circle cx="50" cy="50" r="34" fill="#FFB341"/>' + seg + '<circle cx="50" cy="50" r="5" fill="#FFE8C2"/>' +
      '<path d="M22 32 A34 34 0 0 1 44 14" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>');
  };

  A.paprika = function () {
    return svg('0 0 100 100',
      '<path d="M34 30 C18 52 22 82 44 92 C56 97 66 90 68 78 C74 56 70 38 62 28 C54 20 40 22 34 30Z" fill="#8F160F" transform="translate(3 3)"/>' +
      '<path d="M34 30 C18 52 22 82 44 92 C56 97 66 90 68 78 C74 56 70 38 62 28 C54 20 40 22 34 30Z" fill="#D0271C"/>' +
      '<path d="M38 38 C30 54 32 72 42 82" stroke="#FF7A5C" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M36 28 C44 20 56 20 62 28 C56 32 44 32 36 28Z" fill="#4E7F1C"/>' +
      '<path d="M49 24 C49 14 55 8 64 8" stroke="#5E8F22" stroke-width="6" fill="none" stroke-linecap="round"/>');
  };

  A.patty = function () {
    var t = '', i;
    for (i = 0; i < 26; i++) {
      var x = 14 + (i * 37) % 72, y = 38 + (i * 13) % 18;
      t += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (2 + i % 3) + '" ry="1.6" fill="' + (i % 2 ? '#7B4428' : '#3A1A0E') + '"/>';
    }
    return svg('0 0 100 80',
      '<ellipse cx="50" cy="52" rx="44" ry="16" fill="#2E140A"/>' +
      '<ellipse cx="50" cy="44" rx="44" ry="17" fill="#5E2E1A"/>' + t +
      '<path d="M16 38 C28 30 50 28 70 31" stroke="#9A5A36" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>');
  };

  A.bun = function () {
    var id = uid('bg');
    return svg('0 0 100 70', bunGrad(id) +
      '<path d="M8 58 C8 26 28 8 50 8 C72 8 92 26 92 58 Q92 64 86 64 H14 Q8 64 8 58Z" fill="#9E4714" transform="translate(2 3)"/>' +
      '<path d="M8 58 C8 26 28 8 50 8 C72 8 92 26 92 58 Q92 64 86 64 H14 Q8 64 8 58Z" fill="url(#' + id + ')"/>' +
      '<ellipse cx="34" cy="24" rx="13" ry="6" fill="#FFE3B0" opacity=".6" transform="rotate(-24 34 24)"/>');
  };

  A.burger = function (dbl) {
    var id = uid('bb'), off = dbl ? 14 : 0, h = 90 + off;
    function layer(y) {
      return '<rect x="8" y="' + y + '" width="84" height="14" rx="7" fill="#5A2C1A"/>' +
        '<path d="M10 ' + (y - 2) + ' H90 L88 ' + (y + 4) + ' H70 L66 ' + (y + 12) + ' Q64 ' + (y + 15) + ' 62 ' + (y + 12) + ' L58 ' + (y + 4) + ' H32 L28 ' + (y + 10) + ' Q26 ' + (y + 13) + ' 24 ' + (y + 10) + ' L22 ' + (y + 4) + ' H12Z" fill="#FFC233"/>';
    }
    var body = bunGrad(id) +
      '<ellipse cx="50" cy="' + (h - 2) + '" rx="38" ry="4" fill="#000" opacity=".25"/>' +
      '<path d="M14 ' + (70 + off) + ' H86 Q90 ' + (70 + off) + ' 90 ' + (74 + off) + ' Q90 ' + (86 + off) + ' 74 ' + (86 + off) + ' H26 Q10 ' + (86 + off) + ' 10 ' + (74 + off) + ' Q10 ' + (70 + off) + ' 14 ' + (70 + off) + 'Z" fill="#D98236"/>' +
      layer(58 + off) + (dbl ? layer(58) : '') +
      '<path d="M8 54 Q16 48 24 54 Q32 48 40 54 Q48 48 56 54 Q64 48 72 54 Q80 48 92 54 L92 58 H8Z" fill="#7DB33A"/>' +
      '<ellipse cx="34" cy="54" rx="10" ry="3" fill="#7A8B2E"/><ellipse cx="66" cy="54" rx="10" ry="3" fill="#7A8B2E"/>' +
      '<path d="M10 50 C10 22 30 8 50 8 C70 8 90 22 90 50 Q90 55 85 55 H15 Q10 55 10 50Z" fill="url(#' + id + ')"/>' +
      '<ellipse cx="34" cy="22" rx="11" ry="5" fill="#FFE3B0" opacity=".6" transform="rotate(-22 34 22)"/>';
    return svg('0 0 100 ' + h, body);
  };

  A.bicepPath = function (fill) {
    return '<path fill="' + fill + '" d="M20 74 C10 62 10 42 18 28 C22 20 28 13 35 10 C42 8 48 12 46 19 C44 26 37 30 35 38 C41 32 52 27 63 29 C78 31 90 42 91 55 C93 67 82 76 67 74 L24 77Z"/>' +
      '<path d="M48 44 C56 40 66 41 72 46" stroke="#000" stroke-opacity=".2" stroke-width="4" fill="none" stroke-linecap="round"/>';
  };
  A.bicep = function (fill) { return svg('0 0 100 84', A.bicepPath(fill || '#FFB50A')); };

  /* The little burger that stands in for the O in the wordmark */
  A.logoBurger = function () {
    return svg('0 0 64 64',
      '<path d="M8 30 C8 14 20 6 32 6 C44 6 56 14 56 30Z" fill="#F0943A"/>' +
      '<ellipse cx="22" cy="15" rx="7" ry="3" fill="#FFE3B0" opacity=".7" transform="rotate(-25 22 15)"/>' +
      '<rect x="6" y="30" width="52" height="5" rx="2.5" fill="#7DB33A"/>' +
      '<path d="M6 35 H58 L56 40 H44 L41 45 L38 40 H20 L17 44 L14 40 H8Z" fill="#FFC233"/>' +
      '<rect x="6" y="39" width="52" height="8" rx="4" fill="#5A2C1A"/>' +
      '<path d="M8 47 H56 Q56 58 46 58 H18 Q8 58 8 47Z" fill="#D98236"/>');
  };

  A.arrow = function (flip) {
    return svg('0 0 170 100',
      '<g fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"' + (flip ? ' transform="translate(170 0) scale(-1 1)"' : '') + '>' +
      '<path class="draw" pathLength="1" d="M12 88 C22 48 60 18 146 26"/><path class="draw" pathLength="1" d="M128 10 L148 26 L128 42"/></g>');
  };

  A.burst = function (pts, r1, r2, fill) {
    var p = [], i, a;
    for (i = 0; i < pts * 2; i++) {
      a = i / (pts * 2) * Math.PI * 2 - Math.PI / 2;
      var r = i % 2 ? r2 : r1;
      p.push((50 + Math.cos(a) * r).toFixed(2) + ',' + (50 + Math.sin(a) * r).toFixed(2));
    }
    return '<polygon points="' + p.join(' ') + '" fill="' + fill + '"/>';
  };

  /* ---------- Flex, the mascot ---------- */
  var FACES = {
    happy:
      '<g class="f-brows"><path d="M69 95 Q80 88 91 94" /><path d="M109 94 Q120 88 131 95"/></g>' +
      '<ellipse cx="80" cy="113" rx="12" ry="14" class="f-eye"/><ellipse cx="120" cy="113" rx="12" ry="14" class="f-eye"/>' +
      '<g class="f-look"><circle cx="81" cy="115" r="6.2" fill="' + INK + '"/><circle cx="121" cy="115" r="6.2" fill="' + INK + '"/><circle cx="83.5" cy="112" r="2.2" fill="#fff"/><circle cx="123.5" cy="112" r="2.2" fill="#fff"/></g>' +
      '<path d="M84 130 Q100 151 116 130Z" fill="' + INK + '"/><path d="M93 141 Q100 135 107 141 Q104 146 100 146 Q96 146 93 141Z" fill="#E8566B"/>',
    wow:
      '<g class="f-brows"><path d="M67 86 Q80 79 93 86"/><path d="M107 86 Q120 79 133 86"/></g>' +
      '<ellipse cx="80" cy="112" rx="14" ry="17" class="f-eye"/><ellipse cx="120" cy="112" rx="14" ry="17" class="f-eye"/>' +
      '<g class="f-look"><circle cx="80" cy="113" r="5" fill="' + INK + '"/><circle cx="120" cy="113" r="5" fill="' + INK + '"/><circle cx="82" cy="110" r="1.8" fill="#fff"/><circle cx="122" cy="110" r="1.8" fill="#fff"/></g>' +
      '<ellipse cx="100" cy="140" rx="7" ry="9" fill="' + INK + '"/>',
    wink:
      '<g class="f-brows"><path d="M69 95 Q80 88 91 94"/><path d="M109 98 Q120 94 131 99"/></g>' +
      '<ellipse cx="80" cy="113" rx="12" ry="14" class="f-eye"/>' +
      '<g class="f-look"><circle cx="81" cy="115" r="6.2" fill="' + INK + '"/><circle cx="83.5" cy="112" r="2.2" fill="#fff"/></g>' +
      '<path d="M108 115 Q120 105 132 115" class="f-line"/>' +
      '<path d="M86 133 Q102 145 117 129" class="f-line"/>',
    love:
      '<path d="M80 124 C66 114 66 102 74 101 C78 100 80 104 80 106 C80 104 82 100 86 101 C94 102 94 114 80 124Z" fill="#D0271C" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M120 124 C106 114 106 102 114 101 C118 100 120 104 120 106 C120 104 122 100 126 101 C134 102 134 114 120 124Z" fill="#D0271C" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M84 130 Q100 151 116 130Z" fill="' + INK + '"/><path d="M93 141 Q100 135 107 141 Q104 146 100 146 Q96 146 93 141Z" fill="#E8566B"/>',
    dizzy:
      '<path d="M72 105 L88 121 M88 105 L72 121 M112 105 L128 121 M128 105 L112 121" class="f-line"/>' +
      '<path d="M85 138 Q91 131 97 138 Q103 145 109 138 Q113 133 116 136" class="f-line"/>',
    sad:
      '<g class="f-brows"><path d="M69 96 Q80 94 90 87"/><path d="M110 87 Q120 94 131 96"/></g>' +
      '<ellipse cx="80" cy="114" rx="12" ry="14" class="f-eye"/><ellipse cx="120" cy="114" rx="12" ry="14" class="f-eye"/>' +
      '<g class="f-look"><circle cx="80" cy="119" r="6" fill="' + INK + '"/><circle cx="120" cy="119" r="6" fill="' + INK + '"/></g>' +
      '<path d="M88 141 Q100 131 112 141" class="f-line"/>',
    sleep:
      '<path d="M69 114 Q80 121 91 114 M109 114 Q120 121 131 114" class="f-line"/>' +
      '<ellipse cx="100" cy="138" rx="4.5" ry="3.5" fill="' + INK + '"/>' +
      '<text x="148" y="66" font-family="Anton, Impact, sans-serif" font-size="22" fill="#FFF3DE">z</text><text x="162" y="48" font-family="Anton, Impact, sans-serif" font-size="15" fill="#FFF3DE">z</text>',
    cheeky:
      '<g class="f-brows"><path d="M69 93 Q80 87 91 93"/><path d="M109 96 Q120 92 131 96"/></g>' +
      '<ellipse cx="80" cy="113" rx="12" ry="14" class="f-eye"/><ellipse cx="120" cy="113" rx="12" ry="14" class="f-eye"/>' +
      '<g class="f-look"><circle cx="85" cy="114" r="6.2" fill="' + INK + '"/><circle cx="125" cy="114" r="6.2" fill="' + INK + '"/></g>' +
      '<path d="M85 131 Q100 140 115 131" class="f-line"/><path d="M95 135 Q95 150 102 150 Q109 150 109 135Z" fill="#E8566B" stroke="' + INK + '" stroke-width="2.5"/>'
  };

  /* opts: { face: 'happy', pose: 'idle'|'up', only: true (just one face, for canvas sprites) } */
  A.mascot = function (opts) {
    opts = opts || {};
    var face = opts.face || 'happy', g1 = uid('fb'), g2 = uid('fl'), up = opts.pose === 'up';
    function arm(cls, d, gx, gy) {
      return '<g' + (cls ? ' class="' + cls + '"' : '') + '><path d="' + d + '" stroke="#FFF3DE" stroke-width="12" fill="none" stroke-linecap="round"/>' +
        '<path d="' + d + '" stroke="' + INK + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<circle cx="' + gx + '" cy="' + gy + '" r="9" fill="#FFF3DE" stroke="' + INK + '" stroke-width="3"/></g>';
    }
    var faces = '';
    if (opts.only) faces = FACES[face];
    else for (var k in FACES) faces += '<g data-f="' + k + '">' + FACES[k] + '</g>';
    var style = '<style>.f-eye{fill:#fff;stroke:' + INK + ';stroke-width:3}.f-line,.f-brows path{fill:none;stroke:' + INK + ';stroke-width:4;stroke-linecap:round;stroke-linejoin:round}</style>';
    var tex = '';
    for (var i = 0; i < 18; i++) tex += '<circle cx="' + (40 + (i * 29) % 122) + '" cy="' + (166 + (i * 7) % 14) + '" r="' + (1.6 + i % 3 * .6) + '" fill="' + (i % 2 ? '#7B4428' : '#3A1A0E') + '"/>';
    var body =
      style +
      '<defs><radialGradient id="' + g1 + '" cx="36%" cy="26%" r="85%"><stop offset="0" stop-color="#FAB466"/><stop offset=".5" stop-color="#E8862F"/><stop offset="1" stop-color="#B4541A"/></radialGradient>' +
      '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9913E"/><stop offset="1" stop-color="#B85A1C"/></linearGradient></defs>' +
      '<ellipse class="f-shadow" cx="100" cy="240" rx="52" ry="7" fill="#000" opacity=".3"/>' +
      '<g class="f-body">' +
      '<g class="f-leg f-leg-l"><path d="M85 204 L83 226" stroke="#FFF3DE" stroke-width="12" stroke-linecap="round"/><path d="M85 204 L83 226" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M70 236 Q70 225 82 225 H87 Q95 225 95 233 V236Z" fill="#D0271C" stroke="#FFF3DE" stroke-width="2"/><rect x="69" y="234" width="28" height="5" rx="2.5" fill="#FFF3DE"/></g>' +
      '<g class="f-leg f-leg-r"><path d="M115 204 L117 226" stroke="#FFF3DE" stroke-width="12" stroke-linecap="round"/><path d="M115 204 L117 226" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M105 236 V233 Q105 225 113 225 H118 Q130 225 130 236Z" fill="#D0271C" stroke="#FFF3DE" stroke-width="2"/><rect x="103" y="234" width="28" height="5" rx="2.5" fill="#FFF3DE"/></g>' +
      (up ? '' : arm('f-arm f-arm-l', 'M44 158 C28 166 23 182 26 196', 26, 200) + arm('f-arm f-arm-r', 'M156 158 C172 166 177 182 174 196', 174, 200)) +
      (opts.only && !up ? '' : '<g class="f-arms-up">' + arm('', 'M44 160 C22 156 10 124 18 90', 18, 86) + arm('', 'M156 160 C178 156 190 124 182 90', 182, 86) + '</g>') +
      (opts.only ? '' : arm('f-arm-wave', 'M156 160 C178 156 190 124 182 90', 182, 86)) +
      '<path d="M38 184 H162 Q168 184 168 190 V196 Q168 210 150 210 H50 Q32 210 32 196 V190 Q32 184 38 184Z" fill="url(#' + g2 + ')"/>' +
      '<path d="M40 204 Q100 214 160 204" stroke="#8E3F10" stroke-width="3" fill="none" opacity=".5"/>' +
      '<path d="M36 160 Q30 160 30 168 V176 Q30 186 40 186 H160 Q170 186 170 176 V168 Q170 160 164 160Z" fill="#5A2C1A"/>' + tex +
      '<path d="M30 152 H170 L168 161 H151 L147 173 Q143 180 139 173 L135 161 H97 L93 178 Q89 185 85 178 L81 161 H47 L43 169 Q39 175 36 168 L33 161Z" fill="#FFC233"/>' +
      '<ellipse cx="70" cy="153" rx="16" ry="5" fill="#7A8B2E"/><ellipse cx="130" cy="153" rx="16" ry="5" fill="#7A8B2E"/>' +
      '<path d="M28 142 C28 86 60 50 100 50 C140 50 172 86 172 142 C172 148 166 154 160 154 H40 C34 154 28 148 28 142Z" fill="url(#' + g1 + ')"/>' +
      '<path d="M34 100 C42 80 66 70 100 70 C134 70 158 80 166 100 L165 112 C152 92 130 84 100 84 C70 84 48 92 35 112Z" fill="#D0271C"/>' +
      '<path d="M37 104 C48 86 70 78 100 78 C130 78 152 86 163 104" stroke="#FFF3DE" stroke-width="3" fill="none"/>' +
      '<ellipse cx="72" cy="62" rx="16" ry="6" fill="#FFE3B0" opacity=".7" transform="rotate(-18 72 62)"/>' +
      '<ellipse cx="64" cy="131" rx="7" ry="4" fill="#FF7A5C" opacity=".6"/><ellipse cx="136" cy="131" rx="7" ry="4" fill="#FF7A5C" opacity=".6"/>' +
      '<g class="f-face">' + faces + '</g>' +
      '</g>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 248" class="flex-svg' + (up ? ' pose-up' : '') + '" data-face="' + face + '" aria-hidden="true" focusable="false">' + body + '</svg>';
  };

  A.toImage = function (s) {
    var img = new Image();
    img.decoding = 'async';
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    return img;
  };

  window.PCArt = A;
})();
