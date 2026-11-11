// Rex Rush — original pixel art drawn in code (c) 2026, MIT (see LICENSE).
// Builds a sprite sheet with the same layout runner.js expects. Characters are
// drawn at 2x (HDPI) resolution with shading, then turned into crisp pixel art
// (hard edges, reduced palette, dark outline). The LDPI sheet is a 1/2 copy.
(function () {
  'use strict';
  var C = {
    grass: '#70e000', grassDark: '#2b9348', dirt: '#bc6c25', dirtDark: '#8a4b16',
    pebble: '#ffd6a5', moon: '#fff3b0', star: '#ffd23f', white: '#ffffff',
    digit: '#ffd23f', digitOut: '#2b2d42'
  };
  // Character palettes.
  var K = {
    mid: '#2fa343', dark: '#17672a', light: '#86d65c', belly: '#c9ec8a', bellyDark: '#7fbf4c',
    mouth: '#9e2a3a', mouthDark: '#5e1424', white: '#fff3a0', line: '#0c2a14',
    claw: '#ff8c1a', eye: '#ffffff', pupil: '#0c2a14',
    cg: '#3f8f5a', cl: '#7fc77a', cd: '#25603f', spine: '#e9f5db', flower: '#ff6b8b', flower2: '#ffd23f',
    pb: '#8a5a44', pd: '#5a3526', pm: '#c98f6b', beak: '#e8b04a',
    cloud: '#ffffff', cloudShade: '#c9dff0', cloudLine: '#9cc3e0'
  };
  var LDPI = {
    CACTUS_LARGE: { x: 332, y: 2 }, CACTUS_SMALL: { x: 228, y: 2 },
    CLOUD: { x: 86, y: 2 }, HORIZON: { x: 2, y: 54 }, MOON: { x: 484, y: 2 },
    PTERODACTYL: { x: 134, y: 2 }, RESTART: { x: 2, y: 2 },
    TEXT_SPRITE: { x: 655, y: 2 }, TREX: { x: 848, y: 2 }, STAR: { x: 645, y: 2 }
  };
  var W = 2404, H = 80, ctx;

  // ---------- helpers for the detailed sprites ----------
  function P(g, c, p) {
    g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath(); g.fill();
  }
  function E(g, c, x, y, rx, ry, rot) {
    g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); g.fill();
  }
  function atop(g, on) { g.globalCompositeOperation = on ? 'source-atop' : 'source-over'; }
  // Checkerboard of single (2x) pixels, for 16-bit style shading transitions.
  function dither(g, c, x, y, w, h) {
    g.fillStyle = c;
    for (var j = 0; j < h * 2; j++) for (var i = j % 2; i < w * 2; i += 2) g.fillRect(x + i / 2, y + j / 2, 0.5, 0.5);
  }
  // Hard alpha, 16 levels per channel and a 1px outline.
  function crisp(c, line) {
    var g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data;
    var solid = new Uint8Array(w * h), i, x, y;
    for (i = 0; i < w * h; i++) {
      solid[i] = d[i * 4 + 3] > 127 ? 1 : 0;
      d[i * 4 + 3] = solid[i] * 255;
      for (x = 0; x < 3; x++) d[i * 4 + x] = Math.round(d[i * 4 + x] / 17) * 17;
    }
    var L = [parseInt(line.substr(1, 2), 16), parseInt(line.substr(3, 2), 16), parseInt(line.substr(5, 2), 16)];
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x;
      if (!solid[i] && ((x > 0 && solid[i - 1]) || (x < w - 1 && solid[i + 1]) || (y > 0 && solid[i - w]) || (y < h - 1 && solid[i + w]))) {
        d[i * 4] = L[0]; d[i * 4 + 1] = L[1]; d[i * 4 + 2] = L[2]; d[i * 4 + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
  }
  // Draws one sprite of w x h (1x units) at 2x and blits it on the sheet.
  function put(x, y, w, h, draw, line) {
    var c = document.createElement('canvas');
    c.width = w * 2; c.height = h * 2;
    var g = c.getContext('2d');
    g.scale(2, 2); draw(g); crisp(c, line || K.line);
    ctx.drawImage(c, x * 2, y * 2);
  }

  // ---------- T-rex: hand-tuned 1x pixel art ----------
  // Silhouettes are row spans ("y:x0-x1"); shading and outline are derived
  // from them, then face, teeth and claws are painted on top.
  var RP = { O: '#0b3d16', D: '#1f7a2e', G: '#30a33f', L: '#5fcd4b', H: '#9be86b', W: '#ffffff',
    K: '#141414', M: '#6b1020', R: '#d0384f', Y: '#ffe066', C: '#ff8a1c' };
  function sp(s) { return s.split(' ').map(function (t) { var a = t.split(/[:-]/); return [+a[0], +a[1], +a[2]]; }); }
  var REX_BODY = sp('0:27-37 1:25-39 2:24-40 3:23-41 4:23-42 5:23-43 6:23-43 7:23-43 8:23-43 9:23-42 ' +
    '10:23-41 11:22-40 12:21-39 13:18-38 14:13-35 15:10-34 16:8-33 17:5-32 18:3-31 19:1-31 20:0-31 ' +
    '21:0-31 22:0-30 23:1-30 24:3-30 25:6-30 26:9-29 27:11-29 28:12-28 29:12-28 30:13-27 31:13-27 32:14-26 33:14-26');
  var REX_ARM = sp('17:30-32 18:30-34 19:31-35 20:33-36 21:34-37 22:35-37');
  var DUCK_BODY = sp('20:43-53 21:41-55 22:40-56 23:24-57 24:16-58 25:10-58 26:6-58 27:3-58 28:1-57 29:0-55 ' +
    '30:0-52 31:1-50 32:3-49 33:6-48 34:10-47 35:13-46 36:15-45 37:16-44');
  var DUCK_ARM = sp('31:44-46 32:45-47 33:46-48');

  // Leg spans: a = left x, top = first thigh row, lift = rows the foot is raised.
  var THIGH = [[3, 9], [1, 11], [0, 12], [0, 12], [0, 12], [0, 12], [0, 12], [1, 11], [1, 11], [2, 10], [3, 9]];
  function legSp(a, top, lift) {
    var out = [], y, e = 45 - lift;
    THIGH.forEach(function (t, i) { if (top + i < e - 3) out.push([top + i, a + t[0], a + t[1]]); });
    for (y = top + THIGH.length; y <= e - 4; y++) out.push([y, a + 3, a + 7]);
    out.push([e - 3, a + 4, a + 9], [e - 2, a + 4, a + 11], [e - 1, a + 3, a + 12], [e, a + 3, a + 12]);
    return out;
  }

  // Brow, eye frame, nostril, open mouth with teeth. m = [mouthX, jawRow, throatX].
  function face(eyeX, eyeY, nose, m) {
    var o = [], x, y, mx = m[0], my = m[1];
    [[0, -1], [1, -1], [2, -1], [3, -1], [0, 0], [0, 1], [3, 0], [3, 1], [1, 2], [2, 2]].forEach(function (p) {
      o.push([eyeX - 1 + p[0], eyeY + p[1], 'O']);
    });
    o.push([nose[0], nose[1], 'O']);
    for (x = mx - 1; x <= mx + 10; x++) o.push([x, my, 'O']);
    for (x = mx; x <= mx + 8; x++) o.push([x, my + 1, (x - mx) % 2 ? 'M' : 'Y'], [x, my + 2, x > mx + 1 && x < mx + 7 ? 'R' : 'M']);
    for (x = mx; x <= mx + 7; x++) o.push([x, my + 3, x > mx && x < mx + 6 ? 'R' : 'M']);
    for (x = mx; x <= mx + 6; x++) o.push([x, my + 4, (x - mx) % 2 ? 'Y' : 'M']);
    for (y = my + 1; y <= my + 4; y++) o.push([mx - 1, y, 'O']);
    return o;
  }
  var REX_FACE = face(28, 4, [41, 6], [32, 8]).concat([[14, 17, 'D'], [19, 16, 'D'], [10, 20, 'D'], [16, 20, 'D']]);
  var DUCK_FACE = face(46, 23, [56, 24], [49, 27]).concat([[20, 26, 'D'], [27, 25, 'D'], [13, 28, 'D']]);

  function rexParts(pose, duck) {
    var nA = duck ? 14 : 12, fA = duck ? 24 : 19, top = duck ? 31 : 25, lift = duck ? 2 : 4;
    var nl = pose === 1 ? lift : 0, fl = pose === 2 ? lift : 0, o = [];
    [[nA, nl], [fA, fl]].forEach(function (l) {
      var e = 45 - l[1];
      o.push([l[0] + 10, e, 'C'], [l[0] + 12, e, 'C'], [l[0] + 12, e - 1, 'C']);
    });
    var arm = duck ? [[48, 32], [48, 33]] : [[35, 22], [37, 22], [37, 21]];
    arm.forEach(function (p) { o.push([p[0], p[1], 'C']); });
    return {
      parts: [
        { g: 0, t: 'far', s: legSp(fA, top, fl) },
        { g: 1, t: 'body', s: duck ? DUCK_BODY : REX_BODY },
        { g: 1.5, t: 'leg', s: legSp(nA, top, nl) },
        { g: 2, t: 'arm', s: duck ? DUCK_ARM : REX_ARM }
      ],
      over: o.concat(duck ? DUCK_FACE : REX_FACE),
      eye: duck ? [46, 23] : [28, 4]
    };
  }

  // Paints one rex frame on the 2x sheet (each art pixel = 2x2).
  function pixelRex(ox, oy, w, rp, dead) {
    var h = 47, cell = [], x, y;
    function paint(px, py, c) { ctx.fillStyle = RP[c]; ctx.fillRect((ox + px) * 2, (oy + py) * 2, 2, 2); }
    for (y = 0; y < h; y++) cell.push(new Array(w).fill(null));
    rp.parts.forEach(function (p) { p.s.forEach(function (r) { for (x = r[1]; x <= r[2]; x++) cell[r[0]][x] = p; }); });
    function at(px, py) { return py < 0 || py >= h || px < 0 || px >= w ? null : cell[py][px]; }
    function run(px, py, g, dy) { var n = 0, q; while ((q = at(px, py + dy * (n + 1))) && q.g === g) n++; return n; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var p = cell[y][x];
      if (!p) continue;
      var up = run(x, y, p.g, -1), dn = run(x, y, p.g, 1), c;
      var edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var q = at(x + d[0], y + d[1]); return !q || q.g < p.g; });
      if (edge) c = 'O';
      else if (p.t === 'far') c = up < 2 ? 'G' : 'D';
      else if (p.t !== 'body') c = up < 2 ? 'L' : dn < 2 ? 'D' : 'G';
      else c = up < 2 ? 'H' : up < 4 ? 'L' : dn < 3 ? 'D' : 'G';
      paint(x, y, c);
    }
    rp.over.forEach(function (o) { paint(o[0], o[1], o[2]); });
    var e = rp.eye;
    if (dead) { paint(e[0], e[1], 'K'); paint(e[0] + 1, e[1] + 1, 'K'); paint(e[0] + 1, e[1], 'W'); paint(e[0], e[1] + 1, 'W'); }
    else { paint(e[0], e[1], 'W'); paint(e[0], e[1] + 1, 'W'); paint(e[0] + 1, e[1], 'K'); paint(e[0] + 1, e[1] + 1, 'K'); }
  }

  // ---------- obstacles and scenery ----------
  function cactus(g, w, h) {
    var t = w * 0.36, cx = w / 2, a = w * 0.2;
    function RR(x, y, ww, hh) { g.fillStyle = K.cg; g.beginPath(); g.roundRect(x, y, ww, hh, Math.min(ww, hh) / 2); g.fill(); }
    RR(0.8, h * 0.26, a, h * 0.32); RR(0.8, h * 0.52, cx, a);
    RR(w - 0.8 - a, h * 0.38, a, h * 0.3); RR(cx, h * 0.62, cx - 0.8, a);
    RR(cx - t / 2, 2, t, h + 6);
    atop(g, true);
    g.fillStyle = K.cl; g.fillRect(cx - t / 2 + 0.6, 0, t * 0.24, h); g.fillRect(1.2, 0, a * 0.35, h);
    g.fillRect(w - 0.8 - a + 0.4, 0, a * 0.35, h);
    g.fillStyle = K.cd; g.fillRect(cx + t * 0.16, 0, t * 0.34, h); g.fillRect(0.8 + a * 0.7, 0, a * 0.3, h * 0.5);
    g.fillRect(w - 0.8 - a * 0.3, 0, a * 0.3, h);
    g.fillRect(0, h * 0.52 + a * 0.65, cx - t / 2, a * 0.35); g.fillRect(cx + t / 2, h * 0.62 + a * 0.65, cx, a * 0.35);
    dither(g, K.cd, cx - t * 0.05, 4, t * 0.22, h);
    g.fillStyle = K.spine;
    for (var y = 5; y < h - 1; y += 3.5) {
      g.fillRect(cx - t / 2 + 1.6, y, 0.5, 0.5); g.fillRect(cx + 0.3, y + 1.5, 0.5, 0.5);
      if (y > h * 0.3 && y < h * 0.55) g.fillRect(1.6, y, 0.5, 0.5);
      if (y > h * 0.42 && y < h * 0.66) g.fillRect(w - 2.2, y, 0.5, 0.5);
    }
    atop(g, false);
    E(g, K.flower, cx, 2.2, 2, 1.6); E(g, K.flower2, cx, 2.2, 0.8, 0.7);
  }

  function ptero(g, up) {
    if (up) { P(g, K.pd, [16, 18, 21.5, 1.5, 27, 4.5, 35, 18]); P(g, K.pm, [19, 16.5, 22.5, 4.5, 25.5, 6.5, 31, 16.5]); }
    P(g, K.pb, [34, 17.5, 44.5, 19.5, 34, 22]);
    P(g, K.pb, [15, 17, 8, 9.5, 12, 8.5, 15.5, 10, 20.5, 16]);
    E(g, K.pb, 25, 19.5, 11, 4.4, 0.05);
    P(g, K.pd, [11, 9.5, 19.5, 5, 14.5, 12]);
    E(g, K.pb, 10.5, 11.8, 4.4, 3.1, 0.4);
    P(g, K.beak, [1, 16, 7.5, 10.6, 10, 14.2]);
    if (!up) { P(g, K.pd, [16, 21.5, 21, 38.5, 27, 34.5, 35, 21.5]); P(g, K.pm, [19, 23, 22, 35, 25.5, 32.5, 31, 23]); }
    atop(g, true);
    E(g, K.pm, 25, 22.2, 9, 1.8);
    P(g, K.pd, [16, 17.4, 36, 16.6, 36, 17.6, 16, 18.4]);
    dither(g, K.pd, up ? 19 : 19, up ? 9 : 26, 10, 3);
    atop(g, false);
    E(g, K.eye, 10, 11.3, 1, 0.9); E(g, K.pupil, 9.8, 11.3, 0.45, 0.6);
  }

  function cloud(g) {
    E(g, K.cloud, 12, 9, 8.5, 4.5); E(g, K.cloud, 22, 6.5, 9, 5.8); E(g, K.cloud, 33, 9, 9.5, 4.5);
    g.fillStyle = K.cloud; g.fillRect(8, 9, 30, 4);
    atop(g, true);
    E(g, K.cloudShade, 23, 13.5, 21, 2.6); dither(g, K.cloudShade, 6, 10, 34, 1.5);
    atop(g, false);
  }

  // ---------- simple rect art (moon, stars, score digits, ground) ----------
  function r(x, y, w, h, c) { ctx.fillStyle = C[c] || c; ctx.fillRect(x, y, w, h); }
  function at(ox, oy) { return function (x, y, w, h, c) { r(ox + x, oy + y, w, h, c); }; }

  function circle(cx, cy, rad, color, cut) {
    ctx.globalCompositeOperation = cut ? 'destination-out' : 'source-over';
    ctx.fillStyle = C[color] || color;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }

  function moon(ox, oy) {
    var cuts = { 0: -5, 20: -9, 40: -13, 100: 13, 120: 9, 140: 5 };
    Object.keys(cuts).forEach(function (k) {
      var cx = ox + +k + 10, cy = oy + 20;
      circle(cx, cy, 9, 'moon'); circle(cx + cuts[k], cy, 9, '#000', true);
    });
    circle(ox + 80, oy + 20, 17, 'moon');
    r(ox + 72, oy + 12, 4, 4, 'pebble'); r(ox + 84, oy + 24, 6, 5, 'pebble'); r(ox + 76, oy + 28, 3, 3, 'pebble');
  }

  function stars(ox, oy) {
    for (var i = 0; i < 3; i++) {
      var X = at(ox, oy + i * 9);
      X(4, 0, 1, 9, 'star'); X(0, 4, 9, 1, 'star'); X(3, 3, 3, 3, i === 1 ? 'white' : 'star');
    }
  }

  // 3x5 font: digits 0-9, then H and I (positions 10 and 11 in the strip).
  var FONT = ['111101101101111', '010110010010111', '111001111100111', '111001111001111',
    '101101111001001', '111100111001111', '111100111101111', '111001001001001',
    '111101111101111', '111101111001111', '101101111101101', '111010010010111'];
  function digits(ox, oy) {
    FONT.forEach(function (g, n) {
      [['digitOut', 1, 4], ['digit', 2, 2]].forEach(function (pass) {
        for (var i = 0; i < 15; i++) {
          if (g[i] === '1') r(ox + n * 10 + (i % 3) * 2 + pass[1], oy + ((i / 3) | 0) * 2 + pass[1] - 1, pass[2], pass[2], pass[0]);
        }
      });
    });
  }

  function ground(ox, oy, seg, seed) {
    var X = at(ox, oy), s = seed;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    X(0, 9, seg, 3, 'grassDark'); X(0, 9, seg, 1, 'grass'); X(0, 12, seg, 11, 'dirt');
    for (var x = 0; x < seg; x += 1.5) {
      var v = rnd();
      if (v < 0.22) X(x, 7.5 + (v * 20 | 0) % 2 * 0.5, 0.5, 1.5, 'grass');
      if (v > 0.95) { X(x, 6, 0.5, 3, 'grassDark'); X(x + 0.5, 5, 0.5, 4, 'grass'); X(x + 1, 6.5, 0.5, 2.5, 'grassDark'); }
      if (v > 0.6 && v < 0.66) X(x, 13 + ((v * 900) | 0) % 9, 1.5, 0.5, 'pebble');
      if (v > 0.45 && v < 0.5) X(x, 13.5 + ((v * 700) | 0) % 8, 2, 1, 'dirtDark');
      if (v > 0.3 && v < 0.36) X(x, 12 + ((v * 500) | 0) % 2 * 0.5, 1, 0.5, 'dirtDark');
    }
  }

  function build() {
    var c2 = document.createElement('canvas');
    c2.width = W * 2; c2.height = H * 2; ctx = c2.getContext('2d');
    ctx.save(); ctx.scale(2, 2);
    moon(LDPI.MOON.x, 2);
    stars(LDPI.STAR.x, 2);
    digits(LDPI.TEXT_SPRITE.x, 2);
    ground(LDPI.HORIZON.x, LDPI.HORIZON.y, 1200, 7);
    ground(LDPI.HORIZON.x + 1200, LDPI.HORIZON.y, 1200, 99);
    ctx.restore();

    var T = LDPI.TREX, n, k, off;
    [[0, 0], [44, 0], [88, 1], [132, 2], [176, 0], [220, 0, true]].forEach(function (f) {
      pixelRex(T.x + f[0], T.y, 44, rexParts(f[1], false), f[2]);
    });
    pixelRex(T.x + 264, T.y, 59, rexParts(1, true), false);
    pixelRex(T.x + 323, T.y, 59, rexParts(2, true), false);
    [[LDPI.CACTUS_SMALL.x, 17, 35], [LDPI.CACTUS_LARGE.x, 25, 50]].forEach(function (t) {
      for (off = 0, n = 1; n <= 3; n++) {
        for (k = 0; k < n; k++) put(t[0] + off + k * t[1], 2, t[1], t[2], function (g) { cactus(g, t[1], t[2]); }, '#123524');
        off += n * t[1];
      }
    });
    put(LDPI.PTERODACTYL.x, 2, 46, 40, function (g) { ptero(g, true); }, '#2b160e');
    put(LDPI.PTERODACTYL.x + 46, 2, 46, 40, function (g) { ptero(g, false); }, '#2b160e');
    put(LDPI.CLOUD.x, 2, 46, 14, cloud, K.cloudLine);

    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x1 = c.getContext('2d');
    x1.imageSmoothingEnabled = false;
    x1.drawImage(c2, 0, 0, W, H);
    return { ldpi: c, hdpi: c2 };
  }

  // Applies the sheet to the <img> tags and sprite layout used by runner.js.
  function install(Runner) {
    var sheets = build();
    var hd = {};
    Object.keys(LDPI).forEach(function (k) { hd[k] = { x: LDPI[k].x * 2, y: LDPI[k].y * 2 }; });
    Runner.spriteDefinition.LDPI = LDPI;
    Runner.spriteDefinition.HDPI = hd;
    document.getElementById('offline-resources-1x').src = sheets.ldpi.toDataURL();
    document.getElementById('offline-resources-2x').src = sheets.hdpi.toDataURL();
    return sheets;
  }

  window.RexSprites = { install: install, TREX: LDPI.TREX };
})();
