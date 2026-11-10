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

  // ---------- T-rex ----------
  function leg(g, x, up, c) {
    E(g, c, x + 2.5, up ? 30 : 31, 4.5, 6.5, 0.2);
    if (up) {
      P(g, c, [x + 1, 34, x + 5, 35, x + 9, 38.5, x + 12.5, 39, x + 12.5, 41, x + 7, 41.5, x + 2, 38]);
      P(g, K.claw, [x + 11, 39.2, x + 13.2, 40.2, x + 11, 41]);
    } else {
      P(g, c, [x + 0.5, 34, x + 5, 34, x + 4.5, 41.5, x + 9, 43.8, x + 9.5, 45.5, x, 45.5, x + 1, 42]);
      P(g, K.claw, [x + 7.5, 44, x + 10.2, 45.5, x + 7.5, 45.5]);
    }
  }
  function eyeAt(g, x, y, dead) {
    if (dead) {
      g.strokeStyle = K.line; g.lineWidth = 0.6; g.beginPath();
      g.moveTo(x - 1.2, y - 1.2); g.lineTo(x + 1.2, y + 1.2); g.moveTo(x + 1.2, y - 1.2); g.lineTo(x - 1.2, y + 1.2); g.stroke();
    } else { E(g, K.eye, x, y, 1.4, 1.1); E(g, K.pupil, x + 0.3, y, 0.6, 0.85); }
  }
  function stripes(g, x0, x1, y, lean) {
    for (var x = x0; x < x1; x += 3.2) P(g, K.dark, [x, y, x + 1.3, y, x + 1.3 + lean, y + 5.5, x + lean, y + 5]);
  }
  // 44x47. pose: 0 standing, 1 / 2 running. dead: crashed face.
  function rex(g, pose, dead) {
    leg(g, 21, pose === 2, K.dark);                                         // far leg
    P(g, K.mid, [0.5, 17, 6, 15.5, 14, 15, 18, 17, 18, 27, 10, 24, 4, 20.5]); // tail
    E(g, K.mid, 19, 24, 10.5, 8.5, -0.35);                                  // body
    P(g, K.mid, [22, 18, 26, 7, 34, 8, 31, 25]);                            // neck
    P(g, K.mid, [25, 3.5, 29, 1.2, 38, 1.2, 42, 4, 42.5, 8, 36, 9.5, 27, 9.5]); // skull
    if (dead) P(g, K.mid, [27, 9, 42, 8, 41.5, 11, 32, 12.5]);              // jaw shut
    else P(g, K.mid, [27, 9.5, 31, 13.6, 40, 15, 41.2, 13.4, 33, 11.6]);    // jaw open
    leg(g, 14, pose === 1, K.mid);                                          // near leg
    P(g, K.dark, [29, 21, 34, 23.5, 33.2, 26.2, 32, 24.5, 28.5, 23.5]);     // arm
    atop(g, true);
    E(g, K.belly, 22, 30.5, 9, 4.5, -0.5);
    P(g, K.belly, [28, 12.5, 31.5, 14, 30.5, 24, 26, 25]);
    P(g, K.bellyDark, [31, 13.8, 40, 15.2, 40, 14.3, 32, 12.8]);
    dither(g, K.bellyDark, 13, 31.5, 16, 2);
    P(g, K.light, [1, 17.6, 14, 15.4, 21.5, 15.6, 26, 7.6, 28, 7.6, 24, 17, 14, 17, 4, 19]);
    P(g, K.light, [26, 3.2, 29.5, 1.4, 38, 1.4, 40, 2.6, 30, 3.2]);
    stripes(g, 4, 23, 15.2, 1);
    dither(g, K.dark, 8, 21, 14, 1.5);
    atop(g, false);
    if (!dead) {
      P(g, K.mouthDark, [28, 9.5, 36, 9.5, 42.3, 8.2, 41, 13.2, 33, 11.6]);
      P(g, K.mouth, [30, 10.4, 37, 10.2, 40.5, 12.6, 33.5, 11.4]);
      for (var i = 0; i < 5; i++) P(g, K.white, [30.5 + i * 2.3, 9.4, 32 + i * 2.3, 9.4, 31.2 + i * 2.3, 11]);
      for (i = 0; i < 3; i++) P(g, K.white, [34.5 + i * 2.2, 12.4 + i * 0.3, 35.2 + i * 2.2, 11, 36 + i * 2.2, 12.7 + i * 0.3]);
    }
    P(g, K.dark, [29.5, 3.5, 34.8, 3, 34.8, 3.9, 29.5, 4.3]);               // brow
    eyeAt(g, 32.2, 5.3, dead);
    E(g, K.dark, 40.2, 3.6, 0.5, 0.45);                                     // nostril
  }
  // 59x47 ducking rex (low, stretched forward).
  function rexDuck(g, pose) {
    leg(g, 25, pose === 2, K.dark);
    P(g, K.mid, [0.5, 26, 8, 23.5, 16, 23, 16, 33, 7, 30]);
    E(g, K.mid, 24, 29, 13, 7.5, 0);
    P(g, K.mid, [32, 22.5, 42, 21, 42, 31, 33, 34]);
    P(g, K.mid, [40, 21, 49, 19.8, 56, 21.5, 57.8, 25.5, 51, 27.2, 40, 28]);
    P(g, K.mid, [41, 27.5, 46, 30.6, 55.5, 31.4, 56.5, 29.8, 48, 28.6]);
    leg(g, 17, pose === 1, K.mid);
    P(g, K.dark, [36, 30, 41, 32.5, 40.2, 35, 39, 33.4, 35.5, 32.4]);
    atop(g, true);
    E(g, K.belly, 26, 34, 12, 3.6, 0);
    P(g, K.belly, [38, 29, 46, 30.8, 42, 34, 34, 35]);
    dither(g, K.bellyDark, 14, 34.5, 22, 1.5);
    P(g, K.light, [1, 25.6, 14, 22.6, 34, 21.9, 48, 20, 53, 20.8, 34, 23.6, 14, 24.6]);
    stripes(g, 5, 33, 22.4, 0.8);
    dither(g, K.dark, 10, 28, 20, 1.5);
    atop(g, false);
    P(g, K.mouthDark, [42, 27.4, 51, 27, 57.5, 25.8, 56.4, 29.8, 48, 28.6]);
    for (var i = 0; i < 4; i++) P(g, K.white, [45 + i * 2.6, 27.2, 46.4 + i * 2.6, 27.1, 45.8 + i * 2.6, 28.6]);
    P(g, K.dark, [44.5, 22.2, 50, 21.6, 50, 22.5, 44.5, 23]);
    eyeAt(g, 47.4, 23.9, false);
    E(g, K.dark, 55.3, 22.8, 0.5, 0.45);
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
      put(T.x + f[0], T.y, 44, 47, function (g) { rex(g, f[1], f[2]); });
    });
    put(T.x + 264, T.y, 59, 47, function (g) { rexDuck(g, 1); });
    put(T.x + 323, T.y, 59, 47, function (g) { rexDuck(g, 2); });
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
