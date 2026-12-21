/* Central Region 1 v19 — 16-Bit SNES Pixel-Art Graphics Engine
   Pre-renders all multi-tone Bayer-dithered isometric tiles and shaded sprite sheets offscreen once on load
   for authentic 16-bit SNES detail (Chrono Trigger / Tactics Ogre / Front Mission feel) at ~60fps on mobile. */
(function (root) {
  'use strict';

  function mk(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  }
  function R(g, col, x, y, w, h) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function poly(g, col, pts) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath(); g.fill();
  }
  function line(g, col, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, er = dx - dy;
    g.fillStyle = col;
    while (true) {
      g.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      var e2 = er * 2;
      if (e2 > -dy) { er -= dy; x0 += sx; }
      if (e2 < dx) { er += dx; y0 += sy; }
    }
  }
  function hash(x, y, s) {
    var n = Math.imul((x | 0) + (s | 0) * 17, 374761393) + Math.imul((y | 0) + (s | 0) * 31, 668265263) + 0x9e3779b9;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  }
  /* 2x2 Bayer matrix helper for classic 16-bit ordered dithering */
  var BAYER = [[0, 2], [3, 1]];
  function inIso(px, py) {
    // 32x16 diamond centered at (16, 8)
    var dx = Math.abs(px - 15.5) / 16, dy = Math.abs(py - 7.5) / 8;
    return dx + dy <= 1.001;
  }

  /* ---- 16-bit Isometric Tile Builder (32x16) ---- */
  function makeIsoTile(pal, seed, mode) {
    var o = mk(32, 16), g = o[1];
    for (var y = 0; y < 16; y++) {
      for (var x = 0; x < 32; x++) {
        if (!inIso(x, y)) continue;
        var b = BAYER[y & 1][x & 1] * 0.25;
        var n = hash(x + seed * 13, y + seed * 7, 1) * 0.65 + hash((x >> 1) + seed * 5, (y >> 1) + seed * 3, 2) * 0.35;
        // subtle north-west lighting gradient across diamond
        var lit = ((16 - x) * 0.012 + (8 - y) * 0.022);
        var v = Math.max(0, Math.min(0.999, n + lit + (b - 0.375) * 0.28));
        var idx = Math.min(pal.length - 1, Math.floor(v * pal.length));
        g.fillStyle = pal[idx];
        g.fillRect(x, y, 1, 1);
      }
    }
    if (mode === 'grass') {
      // scattered pixel moss tufts, grass blades, and tiny basalt pebbles
      for (var i = 0; i < 6; i++) {
        var gx = 6 + Math.floor(hash(i, seed, 9) * 20), gy = 4 + Math.floor(hash(i, seed, 11) * 8);
        if (!inIso(gx, gy) || !inIso(gx, gy - 1)) continue;
        g.fillStyle = i % 3 === 0 ? '#768c52' : '#2f3d23';
        g.fillRect(gx, gy, 1, 1);
        g.fillStyle = '#5e7340';
        g.fillRect(gx, gy - 1, 1, 1);
      }
      if (seed % 3 === 0) { // tiny basalt stone with highlight
        g.fillStyle = '#252a30'; g.fillRect(14, 8, 3, 2);
        g.fillStyle = '#6c7580'; g.fillRect(14, 8, 2, 1);
      } else if (seed % 3 === 2) { // muted Icelandic heather & moss cluster
        g.fillStyle = '#8b7688'; g.fillRect(18, 6, 2, 1);
        g.fillStyle = '#584a54'; g.fillRect(19, 7, 2, 1);
        g.fillStyle = '#7d9654'; g.fillRect(11, 5, 2, 1);
      } else { // mossy pebble pair
        g.fillStyle = '#2d343c'; g.fillRect(11, 9, 2, 2);
        g.fillStyle = '#7a8694'; g.fillRect(11, 9, 1, 1);
        g.fillStyle = '#7a9252'; g.fillRect(20, 8, 2, 1);
      }
    } else if (mode === 'dirt') {
      // unpaved road with wheel ruts & gravel flecks
      for (var j = 0; j < 7; j++) {
        var rx = 5 + Math.floor(hash(j, seed, 21) * 22), ry = 4 + Math.floor(hash(j, seed, 23) * 8);
        if (!inIso(rx, ry)) continue;
        g.fillStyle = j % 2 ? '#98886a' : '#4a4030';
        g.fillRect(rx, ry, 2, 1);
      }
    } else if (mode === 'hwy') {
      // powered chiral highway: dark beveled slate asphalt + expansion seams + cyan energy core
      line(g, '#7f92a8', 16, 1, 30, 8);
      line(g, '#7f92a8', 16, 1, 2, 8);
      line(g, '#161d28', 2, 8, 16, 15);
      line(g, '#161d28', 30, 8, 16, 15);
      // subtle glowing chiral center strip
      g.fillStyle = '#187c9e'; g.fillRect(13, 7, 6, 2);
      g.fillStyle = '#58e8ff'; g.fillRect(14, 7, 4, 1);
      g.fillStyle = '#d8ffff'; g.fillRect(15, 7, 2, 1);
    } else if (mode === 'water_dp' || mode === 'water_sh' || mode === 'sea') {
      var ripCol = mode === 'water_sh' ? '#bfeef8' : mode === 'sea' ? '#6ca8d4' : '#528cb8';
      var shCol = mode === 'water_sh' ? '#3a6f8c' : '#0b1e30';
      for (var w = 0; w < 3; w++) {
        var wx = 7 + ((seed * 5 + w * 7) % 15), wy = 4 + ((seed * 3 + w * 3) % 8);
        if (inIso(wx, wy) && inIso(wx + 3, wy)) {
          g.fillStyle = shCol; g.fillRect(wx, wy + 1, 4, 1);
          g.fillStyle = ripCol; g.fillRect(wx, wy, 3, 1);
        }
      }
    } else if (mode === 'rock' || mode === 'hill') {
      // sculpted basalt strata lines
      line(g, pal[0], 7, 7, 14, 10);
      line(g, pal[pal.length - 1], 8, 6, 14, 9);
      line(g, pal[0], 17, 5, 24, 8);
      line(g, pal[pal.length - 1], 17, 4, 23, 7);
    } else if (mode === 'ramp') {
      // stepped wooden/stone treads for Elder's hill ramp
      for (var st = 0; st < 4; st++) {
        var sy = 3 + st * 3;
        g.fillStyle = '#5a4428'; g.fillRect(10, sy + 1, 12, 1);
        g.fillStyle = '#d8bc86'; g.fillRect(10, sy, 12, 1);
      }
    } else if (mode === 'bt') {
      // tar-stained dark ground with subtle oil-slick violet sheen
      for (var k = 0; k < 5; k++) {
        var bx = 7 + Math.floor(hash(k, seed, 41) * 18), by = 4 + Math.floor(hash(k, seed, 43) * 8);
        if (!inIso(bx, by)) continue;
        g.fillStyle = k % 2 ? '#7c56a4' : '#140f1e';
        g.fillRect(bx, by, 2, 1);
      }
    } else if (mode === 'pad') {
      // Bridges chiral facility concrete pad with beveled cyan border
      line(g, '#58d8f0', 16, 1, 30, 8);
      line(g, '#58d8f0', 16, 1, 2, 8);
      line(g, '#1b6d88', 2, 8, 16, 15);
      line(g, '#1b6d88', 30, 8, 16, 15);
      g.fillStyle = '#9cf2ff'; g.fillRect(15, 7, 2, 2);
    } else if (mode === 'scree') {
      for (var sc = 0; sc < 8; sc++) {
        var sx = 5 + Math.floor(hash(sc, seed, 53) * 22), sy2 = 4 + Math.floor(hash(sc, seed, 59) * 8);
        if (!inIso(sx, sy2)) continue;
        g.fillStyle = sc % 3 === 0 ? '#a8a290' : sc % 3 === 1 ? '#36332c' : '#7a7466';
        g.fillRect(sx, sy2, 2, 1);
      }
    }
    return o[0];
  }

  /* ---- Detailed 16-bit Sprite Builders ---- */

  // Sam Porter Bridges: 22x32 multi-tone 16-bit sprite (4 walk frames + crouch)
  function makeSam(frame, crouch) {
    var o = mk(22, 32), g = o[1];
    var y0 = crouch ? 5 : 0;
    var bob = (!crouch && (frame === 1 || frame === 3)) ? -1 : 0;
    var lLeg = frame === 1 ? -2 : frame === 3 ? 2 : 0;
    var rLeg = -lLeg;
    var y = y0 + bob;

    // Backpack frame behind torso (charcoal + metallic highlight + cyan chiral cuff)
    R(g, '#05070b', 3, y + 8, 7, 13);
    R(g, '#283242', 4, y + 9, 5, 11);
    R(g, '#4b5a70', 4, y + 9, 2, 10);
    R(g, '#27b4e0', 4, y + 11, 1, 6); // chiral strip

    // Boots & legs (shaded dark navy/slate + knee pads)
    R(g, '#05070b', 7 + lLeg, y + 21, 5, 10 - (crouch ? 4 : 0));
    R(g, '#1f2836', 8 + lLeg, y + 21, 3, 7 - (crouch ? 3 : 0));
    R(g, '#39465c', 8 + lLeg, y + 22, 2, 3); // knee pad
    R(g, '#151920', 8 + lLeg, y + 28 - (crouch ? 4 : 0), 4, 2); // boot

    R(g, '#05070b', 11 + rLeg, y + 21, 5, 10 - (crouch ? 4 : 0));
    R(g, '#263244', 12 + rLeg, y + 21, 3, 7 - (crouch ? 3 : 0));
    R(g, '#485872', 12 + rLeg, y + 22, 2, 3);
    R(g, '#1c222c', 12 + rLeg, y + 28 - (crouch ? 4 : 0), 4, 2);

    // Torso: Bridges navy/charcoal suit with armored shoulders & cyan cufflinks
    R(g, '#05070b', 7, y + 9, 10, 13);
    R(g, '#1d2b40', 8, y + 10, 8, 11);
    R(g, '#2f4564', 8, y + 10, 4, 9); // NW lit side
    R(g, '#466185', 9, y + 10, 2, 4); // chest highlight
    // Shoulder armor pads
    R(g, '#5a6e88', 7, y + 10, 3, 3);
    R(g, '#8aa4c2', 8, y + 10, 2, 1);
    R(g, '#34465e', 14, y + 10, 3, 3);
    // BB Pod warm amber glow on chest!
    R(g, '#05070b', 10, y + 14, 4, 4);
    R(g, '#b87624', 11, y + 15, 2, 2);
    R(g, '#ffe082', 11, y + 15, 1, 1);
    // Front arm & cyan cufflink
    var armS = frame === 1 ? 1 : frame === 3 ? -1 : 0;
    R(g, '#05070b', 14, y + 13 + armS, 4, 8);
    R(g, '#2d415c', 15, y + 14 + armS, 2, 5);
    R(g, '#58e8ff', 15, y + 18 + armS, 2, 1); // cufflinks glow
    R(g, '#d6a484', 15, y + 19 + armS, 2, 1);

    // Head: shaded skin, jawline, dark brown ponytail hair
    R(g, '#05070b', 8, y + 2, 8, 8);
    R(g, '#b68466', 9, y + 4, 6, 5);
    R(g, '#e0b292', 9, y + 4, 4, 4); // lit face
    R(g, '#f0ccb0', 10, y + 4, 2, 2);
    // Hair
    R(g, '#2c2018', 8, y + 2, 8, 3);
    R(g, '#4a3628', 9, y + 2, 5, 2);
    R(g, '#1f1610', 7, y + 4, 2, 3); // back hair
    // Eyes
    R(g, '#151820', 11, y + 6, 1, 1);
    R(g, '#151820', 14, y + 6, 1, 1);

    // Odradek scanner arm extending off left shoulder
    R(g, '#05070b', 3, y + 3, 5, 5);
    R(g, '#6a7c92', 6, y + 6, 2, 3);
    R(g, '#9eb4cc', 4, y + 4, 3, 3);
    R(g, '#58f0ff', 5, y + 5, 1, 1);

    return o[0];
  }

  // Reverse Trike: 44x30 detailed 16-bit isometric motorcycle (4 dirs x 2 frames)
  function makeTrike(dir, frame) {
    var o = mk(44, 30), g = o[1];
    var flip = (dir === 1 || dir === 3);
    var up = (dir === 2 || dir === 3);
    var wBob = frame ? 1 : 0;
    g.save();
    if (flip) { g.translate(44, 0); g.scale(-1, 1); }

    // Rear heavy tire
    R(g, '#05070b', 6, 17, 11, 10);
    R(g, '#1c222c', 7, 18, 9, 8);
    R(g, '#394456', 9, 20, 5, 4);
    R(g, frame ? '#6e829c' : '#4a586e', 10, 21, 3, 2); // hub

    // Twin front wheels (signature Reverse Trike fork!)
    R(g, '#05070b', 27, 18, 11, 10);
    R(g, '#1a202a', 28, 19, 9, 8);
    R(g, '#364152', 30, 21, 5, 4);
    R(g, frame ? '#788ea8' : '#4a586e', 31, 22, 3, 2);
    // Secondary offset front tire peek
    R(g, '#05070b', 31, 15, 7, 6);
    R(g, '#222a36', 32, 16, 5, 4);

    // Armored dark-steel chassis & cowling
    poly(g, '#05070b', [[8, 18], [14, 10 + wBob], [29, 9 + wBob], [37, 15 + wBob], [33, 22], [13, 22]]);
    poly(g, '#2a3446', [[9, 18], [15, 11 + wBob], [28, 10 + wBob], [35, 15 + wBob], [32, 21], [14, 21]]);
    // Top metallic specular highlight panel
    poly(g, '#526580', [[14, 11 + wBob], [27, 10 + wBob], [32, 13 + wBob], [18, 14 + wBob]]);
    line(g, '#96aec8', 15, 11 + wBob, 27, 10 + wBob);

    // Front suspension forks
    line(g, '#05070b', 27, 11 + wBob, 32, 21);
    line(g, '#8aa0b8', 28, 11 + wBob, 33, 21);

    // Glowing cyan chiral battery cells along frame
    R(g, '#05070b', 16, 15 + wBob, 9, 4);
    R(g, '#167090', 17, 16 + wBob, 7, 2);
    R(g, '#58f0ff', 18, 16 + wBob, 5, 1);
    R(g, '#e0ffff', 19, 16 + wBob, 2, 1);

    // Seat & handlebars
    R(g, '#181c24', 12, 11 + wBob, 8, 3);
    R(g, '#6a7c92', 25, 7 + wBob, 4, 3);
    R(g, '#9eb4cc', 26, 7 + wBob, 2, 1);

    // Headlight & tail light
    if (!up) {
      R(g, '#fff6c8', 35, 13 + wBob, 3, 2);
      R(g, '#c74a3a', 8, 14 + wBob, 2, 2);
    } else {
      R(g, '#e04838', 9, 13 + wBob, 3, 2);
      R(g, '#58f0ff', 33, 12 + wBob, 2, 2);
    }

    g.restore();
    return o[0];
  }

  // Bridges Cargo Truck: 56x38 detailed 16-bit isometric armored Bridges van (4 dirs x 2 frames)
  function makeTruck(dir, frame) {
    var o = mk(56, 38), g = o[1];
    var flip = (dir === 1 || dir === 3);
    var up = (dir === 2 || dir === 3);
    var wBob = frame ? 1 : 0;
    g.save();
    if (flip) { g.translate(56, 0); g.scale(-1, 1); }

    // Rear & front heavy armored tires
    R(g, '#05070b', 10, 24, 12, 11);
    R(g, '#181e28', 11, 25, 10, 9);
    R(g, '#364152', 13, 27, 6, 5);
    R(g, frame ? '#788ea8' : '#4a586e', 14, 28, 4, 3);

    R(g, '#05070b', 34, 25, 12, 11);
    R(g, '#181e28', 35, 26, 10, 9);
    R(g, '#364152', 37, 28, 6, 5);
    R(g, frame ? '#788ea8' : '#4a586e', 38, 29, 4, 3);

    // Armored dark slate/navy Bridges van hull (boxy with chamfered nose)
    poly(g, '#05070b', [[6, 25], [6, 11 + wBob], [14, 5 + wBob], [38, 5 + wBob], [48, 12 + wBob], [50, 22 + wBob], [46, 29], [10, 29]]);
    // Main side body (navy slate)
    poly(g, '#232f42', [[7, 25], [7, 12 + wBob], [14, 6 + wBob], [37, 6 + wBob], [47, 13 + wBob], [48, 22 + wBob], [45, 28], [11, 28]]);
    // Upper roof bevel (metallic highlight)
    poly(g, '#4b6180', [[14, 6 + wBob], [37, 6 + wBob], [43, 10 + wBob], [11, 10 + wBob]]);
    line(g, '#8ba6c4', 15, 6 + wBob, 37, 6 + wBob);
    // Mid-panel bevel & cargo ribs
    R(g, '#32435c', 11, 11 + wBob, 25, 10);
    for (var rb = 0; rb < 4; rb++) {
      R(g, '#1a2332', 14 + rb * 5, 12 + wBob, 1, 9);
      R(g, '#5a7292', 15 + rb * 5, 12 + wBob, 1, 9);
    }

    // Iconic Bridges amber/yellow + cyan chiral side stripes
    R(g, '#05070b', 10, 21 + wBob, 27, 4);
    R(g, '#e0b038', 11, 22 + wBob, 16, 2);
    R(g, '#28d8f0', 28, 22 + wBob, 8, 2);
    R(g, '#c8ffff', 30, 22 + wBob, 4, 1);

    // Chamfered front cab windshield with cyan HUD glow (or rear cargo rack if facing away)
    if (!up) {
      poly(g, '#05070b', [[36, 9 + wBob], [44, 12 + wBob], [46, 18 + wBob], [37, 18 + wBob]]);
      poly(g, '#102436', [[37, 10 + wBob], [43, 13 + wBob], [45, 17 + wBob], [38, 17 + wBob]]);
      // Cyan HUD console reflection
      R(g, '#38e8ff', 39, 14 + wBob, 4, 1);
      R(g, '#b8ffff', 40, 13 + wBob, 2, 1);
      // Dual headlights
      R(g, '#fff6c8', 46, 19 + wBob, 3, 2);
      R(g, '#ffe088', 45, 22 + wBob, 3, 2);
      // Rear tail bar
      R(g, '#c74434', 7, 18 + wBob, 2, 4);
    } else {
      // Rear cargo hatch + chiral load indicator bars
      R(g, '#05070b', 8, 11 + wBob, 9, 13);
      R(g, '#182230', 9, 12 + wBob, 7, 11);
      R(g, '#e04838', 8, 19 + wBob, 2, 3);
      R(g, '#e04838', 15, 19 + wBob, 2, 3);
      R(g, '#58f0ff', 10, 13 + wBob, 5, 1);
      R(g, '#58f0ff', 10, 15 + wBob, 5, 1);
      R(g, '#ffe066', 10, 17 + wBob, 5, 1);
    }

    // Roof chiral antenna pod
    R(g, '#05070b', 22, 3 + wBob, 8, 3);
    R(g, '#6c84a0', 23, 4 + wBob, 6, 1);
    R(g, '#58f0ff', 25, 3 + wBob, 2, 1);

    g.restore();
    return o[0];
  }

  // PCC Chiral Generator: 22x30 glowing energy pylon
  function makeGen() {
    var o = mk(22, 30), g = o[1];
    R(g, '#05070b', 5, 23, 12, 6);
    R(g, '#2e3c4e', 6, 24, 10, 4);
    R(g, '#58f0ff', 7, 25, 8, 1);
    R(g, '#05070b', 7, 8, 8, 16);
    R(g, '#394b62', 8, 9, 6, 14);
    R(g, '#6c86a4', 8, 9, 2, 14);
    // Chiral induction coils
    R(g, '#05070b', 4, 11, 14, 3);
    R(g, '#28d8f0', 5, 12, 12, 1);
    R(g, '#05070b', 5, 16, 12, 3);
    R(g, '#28d8f0', 6, 17, 10, 1);
    // Top emitter crystal
    R(g, '#05070b', 8, 3, 6, 5);
    R(g, '#58f0ff', 9, 4, 4, 3);
    R(g, '#ffffff', 10, 4, 2, 1);
    return o[0];
  }

  // PCC Timefall Shelter: 34x32 iconic chiral umbrella dome
  function makeTfShelter() {
    var o = mk(34, 32), g = o[1];
    // Central support shaft & base
    R(g, '#05070b', 11, 25, 12, 5);
    R(g, '#36465c', 12, 26, 10, 3);
    R(g, '#58f0ff', 13, 27, 8, 1);
    R(g, '#05070b', 15, 12, 4, 14);
    R(g, '#6c829c', 16, 12, 2, 14);
    // Umbrella canopy (chiral translucent cyan-slate dome)
    poly(g, '#05070b', [[17, 3], [32, 11], [30, 15], [17, 17], [4, 15], [2, 11]]);
    poly(g, '#1f4e68', [[17, 4], [30, 11], [28, 14], [17, 16], [6, 14], [4, 11]]);
    poly(g, '#3890b4', [[17, 5], [26, 10], [17, 13], [8, 10]]);
    // Glowing cyan ribs
    line(g, '#7ff6ff', 17, 4, 5, 12);
    line(g, '#7ff6ff', 17, 4, 29, 12);
    line(g, '#b8ffff', 17, 4, 17, 15);
    R(g, '#ffffff', 16, 3, 2, 2);
    return o[0];
  }

  // BT Gazer (v23): 28x52 authentic Death Stranding hovering humanoid silhouette
  // Tilted dark-ink head, hunched torso with 16-bit Bayer dithering, elongated dangling arms, wispy legless lower body
  function makeBT(frame, rev) {
    var o = mk(28, 52), g = o[1];
    var sw = frame ? 1 : -1;
    var cOut = '#06040a';
    var cDark = rev ? '#143044' : '#110c1c';
    var cMid  = rev ? '#28607e' : '#231936';
    var cRim  = rev ? '#68ecff' : '#4a3868';
    var cHi   = rev ? '#d8ffff' : '#8068a8';

    // Tilted humanoid head (drooping slightly right/down like iconic DS Gazers)
    poly(g, cOut, [[11, 5], [17, 4], [19, 8], [18, 13], [12, 13], [10, 9]]);
    poly(g, cDark, [[12, 6], [16, 5], [18, 8], [17, 12], [13, 12], [11, 9]]);
    // Hollow dark eye sockets & eerie rim highlight
    R(g, cMid, 12, 6, 4, 5);
    R(g, cRim, 12, 6, 2, 2);
    if (rev) R(g, cHi, 12, 6, 1, 1);
    R(g, '#040208', 13, 9, 1, 2);
    R(g, '#040208', 16, 9, 1, 2);

    // Hunched neck & emaciated ribcage/torso
    poly(g, cOut, [[9, 14], [19, 14], [21, 20], [18, 30], [15, 36], [11, 35], [8, 28], [7, 19]]);
    poly(g, cDark, [[10, 15], [18, 15], [20, 20], [17, 29], [14, 34], [12, 34], [9, 27], [8, 19]]);
    // 16-bit 2x2 Bayer pixel dithering on torso for haunting tar/obsidian depth
    for (var py = 15; py < 33; py++) {
      for (var px = 10; px < 19; px++) {
        if (Math.abs(px - 14) + Math.abs(py - 22) * 0.45 > 5.2) continue;
        var b = BAYER[py & 1][px & 1] / 4;
        if (b < 0.35) R(g, cMid, px, py, 1, 1);
        else if (b < 0.65 && (px <= 12 || rev)) R(g, cRim, px, py, 1, 1);
      }
    }
    // Subtle gaunt rib/chest specular pixels + navel cord anchor
    R(g, cRim, 11, 16, 6, 1);
    R(g, cMid, 12, 19, 4, 1);
    R(g, cMid, 12, 22, 4, 1);
    R(g, rev ? '#c8ffff' : '#6c5690', 13, 25, 2, 2);

    // Elongated dangling left & right arms with wispy splayed fingers
    poly(g, cOut, [[8, 16], [10, 17], [8 + sw, 29], [6 + sw, 35], [4 + sw, 34], [6, 26]]);
    poly(g, cDark, [[8, 17], [9, 17], [7 + sw, 29], [5 + sw, 33], [6, 26]]);
    R(g, cRim, 8, 17, 1, 6);
    // Left hand dangling fingers
    R(g, cOut, 4 + sw, 34, 1, 4); R(g, cOut, 6 + sw, 35, 1, 4);

    poly(g, cOut, [[18, 16], [20, 16], [22 - sw, 26], [23 - sw, 34], [20 - sw, 35], [19 - sw, 28]]);
    poly(g, cDark, [[19, 17], [20, 17], [21 - sw, 27], [21 - sw, 33], [20 - sw, 28]]);
    R(g, cRim, 20, 17, 1, 5);
    // Right hand dangling fingers
    R(g, cOut, 20 - sw, 35, 1, 4); R(g, cOut, 22 - sw, 34, 1, 4);

    // Trailing wispy legless lower body (tapering tar tendrils)
    R(g, cOut, 11, 35, 6, 5);
    R(g, cDark, 12, 35, 4, 4);
    R(g, cOut, 10 + sw, 39, 2, 6);
    R(g, cOut, 13, 39, 3, 9);
    R(g, cDark, 14, 39, 1, 7);
    R(g, cOut, 16 - sw, 39, 2, 5);
    R(g, cMid, 13, 45, 1, 4);
    R(g, cOut, 14 + sw, 47, 1, 4);
    return o[0];
  }

  // MULE Scavenger: 22x34 shaded amber-yellow armored hunter with visor, antenna, and stun spear
  function makeMule(frame) {
    var o = mk(22, 34), g = o[1];
    var bob = (frame === 1 || frame === 3) ? -1 : 0;
    var lL = frame === 1 ? -2 : frame === 3 ? 2 : 0;
    var rL = -lL;
    var y = bob;

    // Scanner antenna on pack
    R(g, '#05070b', 4, y + 2, 2, 12);
    R(g, '#8c9aa8', 4, y + 3, 1, 10);
    R(g, frame % 2 ? '#ff9838' : '#ffd860', 3, y + 1, 3, 2);

    // Legs & heavy boots
    R(g, '#05070b', 7 + lL, y + 22, 4, 11);
    R(g, '#4a3d24', 8 + lL, y + 22, 2, 8);
    R(g, '#201e1c', 8 + lL, y + 29, 3, 3);
    R(g, '#05070b', 11 + rL, y + 22, 4, 11);
    R(g, '#665432', 12 + rL, y + 22, 2, 8);
    R(g, '#262420', 12 + rL, y + 29, 3, 3);

    // Armored yellow-amber tactical vest
    R(g, '#05070b', 6, y + 10, 10, 13);
    R(g, '#9a7424', 7, y + 11, 8, 11);
    R(g, '#d6a838', 7, y + 11, 5, 9); // lit side
    R(g, '#f4d268', 8, y + 11, 2, 4); // specular
    R(g, '#302820', 7, y + 16, 8, 2); // harness belt
    R(g, '#ff8c30', 10, y + 14, 2, 2); // sensor chest light

    // Helmet & dark tactical visor
    R(g, '#05070b', 7, y + 3, 8, 8);
    R(g, '#c4962e', 8, y + 4, 6, 6);
    R(g, '#ecc858', 8, y + 4, 4, 2);
    R(g, '#141820', 10, y + 6, 4, 3); // visor
    R(g, '#ff9038', 11, y + 7, 2, 1); // visor glint

    // Metallic electric stun spear
    line(g, '#05070b', 15, y + 24, 19, y + 5);
    line(g, '#96a8ba', 16, y + 23, 20, y + 5);
    R(g, '#ffe066', 19, y + 3, 2, 3);
    R(g, '#ffffff', 20, y + 3, 1, 2);

    return o[0];
  }

  // Faceted mossy 16-bit boulder (24x18)
  function makeBoulder(seed) {
    var o = mk(24, 18), g = o[1];
    poly(g, '#05070b', [[3, 14], [6, 6], [13, 3], [20, 7], [21, 14], [12, 17]]);
    poly(g, '#383f48', [[4, 13], [7, 7], [13, 4], [19, 8], [20, 13], [12, 16]]);
    poly(g, '#5a6470', [[4, 13], [7, 7], [13, 4], [15, 9], [10, 14]]); // NW lit facet
    poly(g, '#7c8896', [[7, 7], [13, 4], [14, 7], [9, 9]]); // top specular
    // Moss cap
    R(g, '#4b6136', 8, 5, 5, 2);
    R(g, '#6a8248', 9, 4, 3, 2);
    if (seed % 2) { R(g, '#262b32', 14, 11, 4, 2); }
    return o[0];
  }

  // Shaded swaying highland reed/tall-grass cluster (22x18)
  function makeReed(seed) {
    var o = mk(22, 18), g = o[1];
    var blades = [[5, 15, 3, 6], [8, 16, 7, 4], [11, 16, 12, 3], [14, 16, 16, 5], [17, 15, 19, 7], [10, 15, 9, 7], [13, 15, 15, 8]];
    blades.forEach(function (b, i) {
      var off = ((seed + i) % 2) ? 1 : 0;
      line(g, '#162012', b[0], b[1], b[2] + off, b[3]);
      line(g, i % 2 ? '#4d6134' : '#3a4c28', b[0] + 1, b[1], b[2] + off + 1, b[3]);
      R(g, '#8aa05c', b[2] + off, b[3], 2, 2);
    });
    return o[0];
  }

  // Detailed 16-bit PCC Zipline Pylon (26x48) — 2 pulse frames
  function makeZipTower(pulse) {
    var o = mk(26, 48), g = o[1];
    // Shaded concrete anchor base
    poly(g, '#05070b', [[4, 43], [13, 38], [22, 43], [13, 47]]);
    poly(g, '#3e4a5c', [[5, 43], [13, 39], [21, 43], [13, 46]]);
    poly(g, '#6a7c94', [[5, 43], [13, 39], [13, 43]]);
    // Steel truss mast with cross-bracing
    R(g, '#05070b', 10, 10, 6, 33);
    R(g, '#3a485c', 11, 11, 4, 31);
    R(g, '#7c92ac', 11, 11, 2, 31);
    for (var y = 14; y < 40; y += 5) {
      R(g, '#1c2430', 11, y, 4, 1);
      R(g, '#a8c0d8', 11, y + 1, 2, 1);
    }
    // Chiral ring projector arms
    R(g, '#05070b', 5, 11, 16, 5);
    R(g, '#4b5c72', 6, 12, 14, 3);
    R(g, '#96aec8', 7, 12, 12, 1);
    // Glowing cyan emitter crystal
    R(g, '#05070b', 8, 2, 10, 10);
    R(g, pulse ? '#28c8f0' : '#147a9e', 9, 3, 8, 8);
    R(g, pulse ? '#9cf8ff' : '#58e0ff', 10, 4, 6, 6);
    R(g, '#ffffff', 12, 5, 2, 3);
    return o[0];
  }

  // Detailed 16-bit Auto-Paver (26x36) — off / powered
  function makePaver(on) {
    var o = mk(26, 36), g = o[1];
    poly(g, '#05070b', [[3, 31], [13, 26], [23, 31], [13, 35]]);
    poly(g, '#3a4456', [[4, 31], [13, 27], [22, 31], [13, 34]]);
    R(g, '#05070b', 6, 8, 14, 24);
    R(g, '#2e3a4c', 7, 9, 12, 22);
    R(g, '#5a6e86', 7, 9, 5, 21);
    R(g, '#96aec8', 8, 9, 2, 19);
    // Glowing screen + chiral tank
    R(g, '#05070b', 9, 12, 8, 6);
    R(g, on ? '#28d8ff' : '#d69830', 10, 13, 6, 4);
    R(g, on ? '#d8ffff' : '#ffe89a', 11, 13, 3, 2);
    R(g, on ? '#58f0ff' : '#4a5666', 10, 21, 6, 7);
    if (on) R(g, '#ffffff', 12, 22, 2, 5);
    return o[0];
  }

  // Detailed 16-bit Cargo Case (Standard 20x18, Small 14x13)
  function makePkg(small) {
    var w = small ? 14 : 20, h = small ? 13 : 18;
    var o = mk(w, h), g = o[1];
    var m = small ? 2 : 3;
    R(g, '#05070b', m - 1, 3, w - m * 2 + 2, h - 5);
    R(g, '#58687a', m, 4, w - m * 2, h - 7);
    R(g, '#9cb0c6', m, 4, w - m * 2, 3); // top lit bevel
    R(g, '#d8e6f4', m + 1, 4, w - m * 2 - 2, 1);
    R(g, '#323e4e', m, h - 5, w - m * 2, 2);
    // Yellow/cyan Bridges tape & clamp
    R(g, '#e0b038', m + 2, 6, w - m * 2 - 4, 2);
    R(g, '#58e8ff', m + 1, 9, 3, 2);
    return o[0];
  }

  // Detailed 16-bit Safehouse Shelter (34x32)
  function makeShelter() {
    var o = mk(34, 32), g = o[1];
    poly(g, '#05070b', [[2, 24], [17, 16], [32, 24], [17, 31]]);
    poly(g, '#344052', [[4, 24], [17, 17], [30, 24], [17, 30]]);
    // Armored dome
    for (var yy = 0; yy <= 11; yy++) {
      var ww = Math.round(12 * Math.sqrt(1 - (yy / 11) * (yy / 11)));
      R(g, '#05070b', 17 - ww - 1, 21 - yy, ww * 2 + 2, 1);
      R(g, '#56687e', 17 - ww, 21 - yy, ww * 2, 1);
      if (ww > 3) R(g, '#9ab2cc', 17 - ww + 2, 21 - yy, Math.max(2, Math.round(ww * 0.6)), 1);
    }
    // Glowing cyan chiral entryway
    R(g, '#05070b', 13, 18, 8, 7);
    R(g, '#187c9e', 14, 19, 6, 5);
    R(g, '#58f0ff', 14, 19, 6, 2);
    R(g, '#ffffff', 16, 19, 2, 1);
    // Antenna
    R(g, '#05070b', 23, 3, 3, 14);
    R(g, '#96aec8', 24, 4, 1, 12);
    R(g, '#58f0ff', 23, 2, 3, 2);
    return o[0];
  }

  /* ---- v30: Destroyed Mall / Shopping Center ruins around Ruined Shelter ---- */
  function mallShadow(g, w, h, cy) {
    poly(g, 'rgba(5,7,11,0.42)', [[w / 2, cy - h / 2], [w - 2, cy], [w / 2, cy + h / 2], [2, cy]]);
  }
  function makeMallStorefront(seed) {
    var w = 76, h = 62, o = mk(w, h), g = o[1];
    mallShadow(g, w, 26, 50);
    // Broken concrete storefront: left face runs down-right? Use box with two faces.
    var top = 14, wallH = 30;
    // top broken slab
    poly(g, '#05070b', [[2, top + 16], [38, top - 2], [74, top + 16], [38, top + 34]]);
    poly(g, '#6a6a6c', [[4, top + 16], [38, top], [72, top + 16], [38, top + 32]]);
    // jagged collapsed roof edge
    poly(g, '#4a4a4c', [[10, top + 14], [18, top + 8], [24, top + 13], [32, top + 6], [40, top + 12], [30, top + 18], [16, top + 19]]);
    // left face
    poly(g, '#05070b', [[2, top + 16], [38, top + 34], [38, top + 34 + wallH], [2, top + 16 + wallH]]);
    poly(g, '#55565a', [[3, top + 17], [37, top + 34], [37, top + 33 + wallH], [3, top + 16 + wallH]]);
    // right face
    poly(g, '#05070b', [[38, top + 34], [74, top + 16], [74, top + 16 + wallH], [38, top + 34 + wallH]]);
    poly(g, '#3e3f43', [[39, top + 34], [73, top + 17], [73, top + 16 + wallH], [39, top + 33 + wallH]]);
    // Empty shattered window frames on left face
    for (var i = 0; i < 2; i++) {
      var bx = 8 + i * 15, by = top + 24 + i * 7;
      poly(g, '#0a0b0e', [[bx, by], [bx + 10, by + 5], [bx + 10, by + 15], [bx, by + 10]]);
      poly(g, '#1a2228', [[bx + 1, by + 1], [bx + 9, by + 5], [bx + 9, by + 14], [bx + 1, by + 10]]);
      // glass shards
      poly(g, '#7fa6ae', [[bx + 1, by + 1], [bx + 5, by + 3], [bx + 2, by + 5]]);
      poly(g, '#9cc4ca', [[bx + 9, by + 14], [bx + 6, by + 11], [bx + 8, by + 9]]);
      line(g, '#6e7680', bx, by, bx + 10, by + 5);
    }
    // Right face: big broken display window + faded sign band
    poly(g, '#0a0b0e', [[45, top + 36], [67, top + 25], [67, top + 25 + 18], [45, top + 36 + 18]]);
    poly(g, '#161c22', [[46, top + 36], [66, top + 26], [66, top + 26 + 17], [46, top + 36 + 17]]);
    poly(g, '#6f9aa2', [[47, top + 37], [53, top + 34], [49, top + 43]]);
    poly(g, '#88b2b8', [[65, top + 41], [60, top + 38], [64, top + 32]]);
    // faded pre-Stranding signage
    poly(g, seed ? '#5a3a4a' : '#3e4a5e', [[44, top + 33], [68, top + 21], [68, top + 25], [44, top + 37]]);
    for (var k = 0; k < 4; k++) R(g, seed ? '#9a7a86' : '#8a96a8', 47 + k * 5, top + 33 - Math.round(k * 2.5), 3, 2);
    // rust streaks & rebar poking from broken top
    line(g, '#6e4628', 12, top + 30, 12, top + 40);
    line(g, '#6e4628', 30, top + 38, 31, top + 46);
    line(g, '#8a5432', 34, top + 8, 33, top - 2); line(g, '#8a5432', 41, top + 10, 43, top + 1);
    // rubble at base
    poly(g, '#5a5a5c', [[4, top + 44], [10, top + 40], [16, top + 45], [9, top + 48]]);
    poly(g, '#48484a', [[60, top + 44], [68, top + 41], [72, top + 46], [64, top + 48]]);
    return o[0];
  }
  function makeMallPillar() {
    var o = mk(22, 50), g = o[1];
    mallShadow(g, 22, 10, 44);
    R(g, '#05070b', 5, 8, 12, 36);
    R(g, '#5c5d61', 6, 9, 5, 34);
    R(g, '#404145', 11, 9, 5, 34);
    // broken jagged top
    poly(g, '#05070b', [[5, 9], [7, 3], [10, 8], [13, 2], [16, 8], [17, 9]]);
    poly(g, '#6e6f73', [[6, 8], [8, 5], [10, 8], [13, 4], [15, 8]]);
    line(g, '#8a5432', 10, 4, 10, 0); line(g, '#8a5432', 13, 3, 15, 1);
    line(g, '#6e4628', 7, 20, 8, 32);
    R(g, '#2e2f32', 6, 30, 10, 1);
    return o[0];
  }
  function makeMallBeam() {
    var o = mk(48, 26), g = o[1];
    mallShadow(g, 48, 12, 19);
    // fallen rusted awning beam lying diagonally (iso)
    poly(g, '#05070b', [[3, 12], [40, 3], [45, 7], [8, 17]]);
    poly(g, '#7a4a2c', [[5, 12], [40, 4], [43, 7], [8, 15]]);
    poly(g, '#9a6440', [[6, 11], [39, 4], [40, 5], [7, 12]]);
    poly(g, '#4e2e1c', [[8, 15], [43, 7], [43, 10], [8, 18]]);
    // torn faded awning fabric
    poly(g, '#5a3040', [[12, 14], [30, 10], [33, 18], [22, 22], [15, 19]]);
    line(g, '#7a4858', 16, 15, 28, 13);
    return o[0];
  }
  function makeMallKiosk() {
    var o = mk(34, 30), g = o[1];
    mallShadow(g, 34, 12, 23);
    // overturned shopping kiosk on its side
    poly(g, '#05070b', [[3, 14], [20, 6], [31, 12], [14, 21]]);
    poly(g, '#4a5560', [[5, 14], [20, 7], [29, 12], [14, 20]]);
    poly(g, '#05070b', [[3, 14], [14, 21], [14, 27], [3, 20]]);
    poly(g, '#343c46', [[4, 15], [13, 21], [13, 26], [4, 20]]);
    poly(g, '#05070b', [[14, 21], [31, 12], [31, 18], [14, 27]]);
    poly(g, '#262c34', [[15, 21], [30, 13], [30, 18], [15, 26]]);
    // faded stripe
    line(g, '#7a6a48', 8, 14, 24, 9);
    // shattered glass panel
    poly(g, '#6f9aa2', [[17, 17], [22, 14], [20, 20]]);
    // scattered goods
    R(g, '#6a5a40', 1, 24, 3, 2); R(g, '#5a3a4a', 28, 23, 3, 2);
    return o[0];
  }
  function makeMallBench() {
    var o = mk(30, 18), g = o[1];
    mallShadow(g, 30, 10, 13);
    poly(g, '#05070b', [[3, 9], [18, 3], [27, 7], [12, 14]]);
    poly(g, '#5a4634', [[5, 9], [18, 4], [25, 7], [12, 13]]);
    line(g, '#3a2c20', 8, 9, 20, 5);
    R(g, '#2a2a2c', 8, 12, 2, 4); R(g, '#2a2a2c', 21, 8, 2, 4);
    // moss
    R(g, '#4a5a34', 14, 8, 1, 1); R(g, '#4a5a34', 17, 7, 1, 1);
    return o[0];
  }
  function makeMallSign() {
    var o = mk(40, 44), g = o[1];
    mallShadow(g, 40, 10, 39);
    R(g, '#05070b', 18, 14, 4, 26);
    R(g, '#5a4636', 19, 15, 2, 24);
    // tilted faded sign board
    poly(g, '#05070b', [[3, 6], [35, 2], [37, 16], [5, 21]]);
    poly(g, '#3a4652', [[5, 7], [34, 4], [35, 15], [6, 19]]);
    poly(g, '#2a343e', [[6, 8], [33, 5], [34, 14], [7, 18]]);
    // faded letters "M A L L"
    var cols = '#8a96a0';
    R(g, cols, 9, 10, 2, 6); R(g, cols, 13, 10, 2, 6); R(g, cols, 10, 10, 4, 1);
    R(g, cols, 17, 9, 4, 1); R(g, cols, 17, 9, 1, 6); R(g, cols, 20, 9, 1, 6); R(g, cols, 17, 12, 4, 1);
    R(g, cols, 24, 8, 1, 6); R(g, cols, 24, 13, 3, 1);
    R(g, cols, 29, 8, 1, 6); R(g, cols, 29, 13, 3, 1);
    // rust & crack
    line(g, '#6e4628', 7, 16, 12, 18); line(g, '#0a0b0e', 26, 4, 27, 10);
    return o[0];
  }
  function makeMallRubble(seed) {
    var o = mk(28, 16), g = o[1];
    poly(g, 'rgba(5,7,11,0.35)', [[14, 6], [26, 11], [14, 15], [2, 11]]);
    poly(g, '#5a5a5c', [[4, 10], [9, 5], [15, 7], [13, 12], [6, 13]]);
    poly(g, '#707174', [[6, 9], [9, 6], [13, 7], [8, 9]]);
    poly(g, '#444548', [[15, 11], [20, 7], [24, 10], [22, 13], [16, 14]]);
    if (seed) { line(g, '#8a5432', 12, 6, 19, 2); }
    R(g, '#7fa6ae', 17, 12, 1, 1); R(g, '#9cc4ca', 10, 12, 1, 1);
    return o[0];
  }
  function makeMallCar() {
    var o = mk(44, 26), g = o[1];
    mallShadow(g, 44, 14, 19);
    // burnt-out pre-Stranding car
    poly(g, '#05070b', [[3, 13], [28, 4], [41, 10], [16, 21]]);
    poly(g, '#4a3a34', [[5, 13], [28, 5], [39, 10], [16, 20]]);
    poly(g, '#05070b', [[5, 13], [16, 20], [16, 24], [5, 17]]);
    poly(g, '#2e2420', [[6, 14], [15, 20], [15, 23], [6, 17]]);
    poly(g, '#05070b', [[16, 20], [39, 10], [39, 14], [16, 24]]);
    poly(g, '#221a18', [[17, 20], [38, 11], [38, 14], [17, 23]]);
    // cabin
    poly(g, '#1a2026', [[14, 11], [26, 7], [32, 10], [20, 15]]);
    poly(g, '#6f9aa2', [[16, 11], [20, 9], [18, 13]]);
    // rust
    line(g, '#7a4a2c', 8, 14, 14, 17);
    R(g, '#0a0a0c', 8, 18, 4, 3); R(g, '#0a0a0c', 32, 16, 4, 3);
    return o[0];
  }

  /* ---- Build All Assets Once ---- */
  var tiles = {
    grass: [],
    tgrass: [],
    dirt: [],
    hwy: [],
    water_dp: [],
    water_sh: [],
    sea: [],
    rock: [],
    hill: [],
    ramp: [],
    bt: [],
    mule: [],
    pad: [],
    scree: []
  };

  for (var i = 0; i < 6; i++) tiles.grass.push(makeIsoTile(['#2d3b22', '#3a4b2b', '#495d35', '#5a7040', '#6d844d'], i, 'grass'));
  for (var i2 = 0; i2 < 4; i2++) {
    tiles.tgrass.push(makeIsoTile(['#223018', '#2e4020', '#3d522a', '#4e6636'], i2, 'grass'));
    tiles.dirt.push(makeIsoTile(['#4a4030', '#5e523e', '#75664c', '#8c7b5c'], i2, 'dirt'));
    tiles.rock.push(makeIsoTile(['#30353e', '#444b56', '#5c6470', '#788290'], i2, 'rock'));
    tiles.hill.push(makeIsoTile(['#54442e', '#6d583c', '#886e4c', '#a68960'], i2, 'hill'));
    tiles.bt.push(makeIsoTile(['#1e182a', '#2c223e', '#3e3056', '#544070'], i2, 'bt'));
    tiles.mule.push(makeIsoTile(['#5c4a26', '#745e30', '#8e743c', '#a88a48'], i2, 'dirt'));
    tiles.scree.push(makeIsoTile(['#3e3b34', '#524e44', '#686456', '#827c6c'], i2, 'scree'));
  }
  for (var i3 = 0; i3 < 2; i3++) {
    tiles.hwy.push(makeIsoTile(['#202834', '#2c3646', '#3a475c', '#4d5d75'], i3, 'hwy'));
    tiles.ramp.push(makeIsoTile(['#745e3c', '#8f754c', '#aa8e5e', '#c6a874'], i3, 'ramp'));
    tiles.pad.push(makeIsoTile(['#263446', '#34465c', '#465c76', '#5a7492'], i3, 'pad'));
  }
  for (var w = 0; w < 3; w++) {
    tiles.water_dp.push(makeIsoTile(['#0e2438', '#153450', '#1e466a', '#295b86'], w, 'water_dp'));
    tiles.water_sh.push(makeIsoTile(['#1e4c68', '#2a6282', '#397b9e', '#5298ba'], w, 'water_sh'));
    tiles.sea.push(makeIsoTile(['#0b1e32', '#122c48', '#1b3e60', '#26527c'], w, 'sea'));
  }

  var spr = {
    sam: [makeSam(0, false), makeSam(1, false), makeSam(2, false), makeSam(3, false)],
    samCrouch: makeSam(0, true),
    trike: [
      [makeTrike(0, 0), makeTrike(0, 1)],
      [makeTrike(1, 0), makeTrike(1, 1)],
      [makeTrike(2, 0), makeTrike(2, 1)],
      [makeTrike(3, 0), makeTrike(3, 1)]
    ],
    bt: [makeBT(0, false), makeBT(1, false)],
    btRev: [makeBT(0, true), makeBT(1, true)],
    mule: [makeMule(0), makeMule(1), makeMule(2), makeMule(3)],
    boulder: [makeBoulder(0), makeBoulder(1)],
    reed: [makeReed(0), makeReed(1)],
    zipTower: [makeZipTower(0), makeZipTower(1)],
    paver: [makePaver(0), makePaver(1)],
    pkg: makePkg(false),
    pkgSmall: makePkg(true),
    truck: [
      [makeTruck(0, 0), makeTruck(0, 1)],
      [makeTruck(1, 0), makeTruck(1, 1)],
      [makeTruck(2, 0), makeTruck(2, 1)],
      [makeTruck(3, 0), makeTruck(3, 1)]
    ],
    gen: makeGen(),
    tfShelter: makeTfShelter(),
    shelter: makeShelter(),
    mallStore: [makeMallStorefront(0), makeMallStorefront(1)],
    mallPillar: makeMallPillar(),
    mallBeam: makeMallBeam(),
    mallKiosk: makeMallKiosk(),
    mallBench: makeMallBench(),
    mallSign: makeMallSign(),
    mallRubble: [makeMallRubble(0), makeMallRubble(1)],
    mallCar: makeMallCar()
  };

  /* ---- Tile Renderer with Seamless 16-bit Edge Transitions ---- */
  function isWater(T, t) { return t === T.DP || t === T.SH || t === T.SEA; }
  function paintTile(g, T, t, x, y, cx, cy, tileAt, powered, inMule, W, HH) {
    if (t === T.VOID) {
      poly(g, '#05060a', [[cx, cy - 8], [cx + 16, cy], [cx, cy + 8], [cx - 16, cy]]);
      return;
    }
    if (t === T.GAP) {
      // Deep shadowed jagged ravine
      poly(g, '#05070b', [[cx, cy - 8], [cx + 16, cy], [cx, cy + 8], [cx - 16, cy]]);
      poly(g, '#141924', [[cx, cy - 5], [cx + 11, cy], [cx, cy + 5], [cx - 11, cy]]);
      poly(g, '#090c12', [[cx, cy - 3], [cx + 6, cy], [cx, cy + 3], [cx - 6, cy]]);
      line(g, '#525c6c', cx - 14, cy, cx, cy - 7);
      line(g, '#3a4250', cx, cy - 7, cx + 14, cy);
      return;
    }
    var hv = ((x * 73856093) ^ (y * 19349663)) >>> 0;
    var img;
    if (t === T.PA || t === T.BU) {
      img = powered(x, y) ? tiles.hwy[hv % 2] : tiles.dirt[hv % 4];
    } else if (t === T.DP) img = tiles.water_dp[hv % 3];
    else if (t === T.SH) img = tiles.water_sh[hv % 3];
    else if (t === T.SEA) img = tiles.sea[hv % 3];
    else if (t === T.BT) img = tiles.bt[hv % 4];
    else if (t === T.HILL) img = tiles.hill[hv % 4];
    else if (t === T.RAMP) img = tiles.ramp[hv % 2];
    else if (t === T.PAD) img = tiles.pad[hv % 2];
    else if (t === T.SC) img = tiles.scree[hv % 4];
    else if (t === T.RK || t === T.RIM || t === T.CL || t === T.MT || t === T.GATE) img = tiles.rock[hv % 4];
    else if (t === T.TG || t === T.FO) img = tiles.tgrass[hv % 4];
    else if (inMule((x + 0.5) / W, (y + 0.5) / HH)) img = tiles.mule[hv % 4];
    else img = tiles.grass[hv % 6];

    g.drawImage(img, cx - 16, cy - 8);

    // Seamless 16-bit neighbor edge transitions (baked once per chunk!)
    var nN = tileAt(x, y - 1), nS = tileAt(x, y + 1), nW = tileAt(x - 1, y), nE = tileAt(x + 1, y);
    if (isWater(T, t)) {
      // Frothy pale-blue shoreline foam where water meets land
      var foam = t === T.SH ? '#d6f8ff' : '#8fd8f0';
      if (!isWater(T, nN)) line(g, foam, cx, cy - 7, cx + 14, cy);
      if (!isWater(T, nW)) line(g, foam, cx - 14, cy, cx, cy - 7);
      if (!isWater(T, nS)) line(g, '#183c58', cx - 14, cy, cx, cy + 7);
      if (!isWater(T, nE)) line(g, '#183c58', cx, cy + 7, cx + 14, cy);
    } else if (t === T.HILL || t === T.CL || t === T.RIM) {
      // Sculpted cliff highlight on top edges & dark drop shadow on south/east rims
      if (nN !== t) line(g, '#b8a07a', cx, cy - 7, cx + 14, cy);
      if (nW !== t) line(g, '#a08c68', cx - 14, cy, cx, cy - 7);
      if (nS !== t) line(g, '#1a1814', cx - 14, cy, cx, cy + 7);
      if (nE !== t) line(g, '#1a1814', cx, cy + 7, cx + 14, cy);
    } else if (t === T.PA || t === T.BU) {
      // Subtle gravel shoulder / curb edges where road borders terrain
      var edgeCol = powered(x, y) ? '#58e8ff' : '#3a3226';
      if (nN !== T.PA && nN !== T.BU) line(g, edgeCol, cx, cy - 7, cx + 14, cy);
      if (nW !== T.PA && nW !== T.BU) line(g, edgeCol, cx - 14, cy, cx, cy - 7);
    } else if (t === T.GATE) {
      poly(g, 'rgba(214,178,71,0.38)', [[cx, cy - 7], [cx + 14, cy], [cx, cy + 7], [cx - 14, cy]]);
    }
  }

  /* ---- Shaded 16-Bit Entity Renderers ---- */
  function drawShadow(g, cx, cy, rx, ry) {
    g.fillStyle = 'rgba(5, 7, 12, 0.52)';
    g.fillRect(Math.round(cx - rx), Math.round(cy - ry + 1), Math.round(rx * 2), Math.max(2, Math.round(ry * 2 - 1)));
    g.fillStyle = 'rgba(5, 7, 12, 0.30)';
    g.fillRect(Math.round(cx - rx + 2), Math.round(cy - ry), Math.round(rx * 2 - 4), Math.max(2, Math.round(ry * 2 + 1)));
  }

  function drawSam16(g, P, sam, trike, zipRide, carryCount, btNear, now, opts) {
    opts = opts || {};
    var p = P(sam.x, sam.y);
    var zPx = Math.round((sam.z || 0) * 14);
    var shScale = Math.max(0.55, 1 - (sam.z || 0) * 0.22);
    var fr = sam.moving && !sam.mounted ? Math.floor(sam.anim) % 4 : 0;
    var bob = (sam.moving && (fr & 1) && zPx === 0) ? -1 : 0;

    if (zipRide) {
      R(g, '#05070b', p[0] - 6, p[1] - 43, 13, 6);
      R(g, '#28c8f0', p[0] - 5, p[1] - 42, 11, 4);
      R(g, '#b8ffff', p[0] - 3, p[1] - 41, 7, 2);
      R(g, '#9cf2ff', p[0], p[1] - 37, 1, 6);
      drawShadow(g, p[0], p[1] + 2, 5, 1.5);
      p = [p[0], p[1] - 15];
      bob = 0;
      zPx = 0;
    }

    if (sam.mounted && sam.veh === 'truck') {
      p = P(trike.x, trike.y);
      var tks = spr.truck[trike.dir][Math.floor(trike.anim) % 2];
      var hlx = trike.dir === 0 ? 30 : trike.dir === 1 ? -30 : trike.dir === 2 ? 20 : -20;
      var hly = trike.dir >= 2 ? -10 : 10;
      poly(g, 'rgba(160, 240, 255, 0.16)', [[p[0] + hlx * 0.45, p[1] - 4 - zPx], [p[0] + hlx * 1.45, p[1] + hly - 8], [p[0] + hlx * 1.45, p[1] + hly + 8]]);
      drawShadow(g, p[0], p[1] + 2, 22 * shScale, 4 * shScale);
      g.drawImage(tks, p[0] - 28, p[1] - 33 - zPx);
      // Rear chiral cargo load indicator lights (1..5 glowing cyan bars for 0..40 packages)
      var bars = Math.min(5, Math.ceil((carryCount || 0) / 8));
      for (var bi = 0; bi < bars; bi++) {
        R(g, bi >= 4 ? '#ffe066' : '#58f0ff', p[0] - 10 + bi * 4, p[1] - 27 - zPx, 3, 2);
      }
      return;
    }

    if (sam.mounted) {
      p = P(trike.x, trike.y);
      var ts = spr.trike[trike.dir][Math.floor(trike.anim) % 2];
      var hlx2 = trike.dir === 0 ? 22 : trike.dir === 1 ? -22 : trike.dir === 2 ? 14 : -14;
      var hly2 = trike.dir >= 2 ? -8 : 8;
      poly(g, 'rgba(140, 235, 255, 0.15)', [[p[0] + hlx2 * 0.4, p[1] - 3 - zPx], [p[0] + hlx2 * 1.4, p[1] + hly2 - 6], [p[0] + hlx2 * 1.4, p[1] + hly2 + 6]]);
      drawShadow(g, p[0], p[1] + 1, 15 * shScale, 2.5 * shScale);
      g.drawImage(ts, p[0] - 22, p[1] - 26 - zPx);
      var sxp = p[0] + (trike.dir === 0 ? -2 : trike.dir === 1 ? 2 : trike.dir === 2 ? 2 : -2);
      g.save();
      if (sam.face < 0) { g.translate(sxp, 0); g.scale(-1, 1); g.drawImage(spr.sam[0], -11, p[1] - 36 - zPx); }
      else g.drawImage(spr.sam[0], sxp - 11, p[1] - 36 - zPx);
      g.restore();
      return;
    }

    drawShadow(g, p[0], p[1] + 1, 7 * shScale, 2 * shScale);
    var py = p[1] - zPx;

    // Dynamic stacked cargo cases on Sam's back
    var stackN = Math.min(5, carryCount || 0);
    if (stackN > 0) {
      var backX = sam.face < 0 ? p[0] + 2 : p[0] - 10;
      for (var s = 0; s < stackN; s++) {
        var sy = py - 16 - s * 4 + bob + (sam.crouch ? 4 : 0);
        R(g, '#05070b', backX, sy, 8, 5);
        R(g, s % 2 ? '#687a90' : '#506074', backX + 1, sy + 1, 6, 3);
        R(g, '#b8cde2', backX + 1, sy + 1, 6, 1);
        R(g, s === stackN - 1 ? '#58e8ff' : '#e0b038', backX + 2, sy + 2, 3, 1);
      }
    }

    var sp = sam.crouch ? spr.samCrouch : spr.sam[fr];
    if (sam.face < 0) {
      g.save(); g.translate(p[0], 0); g.scale(-1, 1);
      g.drawImage(sp, -11, py - 30 + bob);
      g.restore();
    } else {
      g.drawImage(sp, p[0] - 11, py - 30 + bob);
    }

    // v26: Swappable Skeleton 16-bit leg exoskeleton struts (Cyan=Speed, Gold=Power, Emerald=All-Terrain)
    if (opts.skelOn && !sam.crouch) {
      var legY = py - 9 + bob;
      var lOff = fr === 1 ? -2 : fr === 3 ? 2 : 0;
      var rOff = -lOff;
      var skCol = opts.skelKind === 'power' ? '#ffe066' : opts.skelKind === 'terrain' ? '#48f098' : '#58f0ff';
      var skFrame = opts.skelKind === 'power' ? '#e8d498' : opts.skelKind === 'terrain' ? '#98e0b8' : '#b8d0e8';
      R(g, skFrame, p[0] - 4 + lOff, legY, 1, 7);
      R(g, skCol, p[0] - 4 + lOff, legY + 2, 2, 2); // glowing knee servo
      R(g, skFrame, p[0] + 4 + rOff, legY, 1, 7);
      R(g, skCol, p[0] + 3 + rOff, legY + 2, 2, 2);
      R(g, '#88a8c8', p[0] - 4, legY - 1, 9, 1);
    }

    // Live Odradek scanner pulse (cyan normal, urgent orange when BTs nearby)
    var ox = p[0] + (sam.face < 0 ? 6 : -6), oy = py - 25 + bob + (sam.crouch ? 5 : 0);
    if (btNear) {
      var blink = ((now * 8) | 0) % 2;
      R(g, blink ? '#ff8830' : '#ffe066', ox - 1, oy - 1, 3, 3);
      if (blink) R(g, '#ffffff', ox, oy, 1, 1);
    } else if (((now * 2) | 0) % 3 === 0) {
      R(g, '#9cf8ff', ox, oy, 2, 1);
    }

    if (sam.stun > 0) FONT.draw(g, '!', p[0] - 2, py - 40, '#c75a3a', '#05070b');
  }

  function drawTrikeParked16(g, P, trike, isNear) {
    var p = P(trike.x, trike.y);
    if (trike.kind === 'truck') {
      drawShadow(g, p[0], p[1] + 2, 22, 4);
      g.drawImage(spr.truck[trike.dir][0], p[0] - 28, p[1] - 33);
      if (isNear) FONT.draw(g, 'TRUCK', p[0] - 15, p[1] - 42, '#9cf2ff', '#05070b');
    } else {
      drawShadow(g, p[0], p[1] + 1, 15, 2.5);
      g.drawImage(spr.trike[trike.dir][0], p[0] - 22, p[1] - 26);
      if (isNear) FONT.draw(g, 'TRIKE', p[0] - 15, p[1] - 36, '#9cf2ff', '#05070b');
    }
  }

  // Helper: 16-bit dark-tar ground handprint (palm + 5 splayed pixel fingers)
  function drawTarHand(g, x, y, alpha, rev) {
    g.save();
    g.globalAlpha = alpha;
    var c = rev ? '#2888a8' : '#0b0714';
    var hi = rev ? '#7ff6ff' : '#32244a';
    R(g, c, x - 2, y, 5, 3);
    R(g, hi, x - 1, y + 1, 3, 1);
    // 5 fingers splayed outward
    R(g, c, x - 3, y - 2, 1, 2);
    R(g, c, x - 1, y - 3, 1, 3);
    R(g, c, x + 1, y - 3, 1, 3);
    R(g, c, x + 3, y - 2, 1, 2);
    R(g, c, x + 4, y + 1, 2, 1);
    g.restore();
  }

  function drawBT16(g, P, b, sam, tf, now) {
    var p = P(b.x, b.y);
    var bob = Math.round(Math.sin(now * 2.1 + b.i) * 2.5);
    var fr = Math.floor(now * 2.4 + b.i) % 2;
    var rev = b.rev > 0;
    var dist = Math.hypot(b.x - sam.x, b.y - sam.y);

    // 1. Eerie dark tar ripple ring on ground beneath BT
    var rr = 7 + (Math.floor(now * 4 + b.i) % 3);
    g.fillStyle = rev ? 'rgba(88,240,255,0.28)' : 'rgba(10,7,18,0.62)';
    g.fillRect(p[0] - rr, p[1], rr * 2, 3);
    g.fillStyle = rev ? 'rgba(180,255,255,0.45)' : 'rgba(72,48,110,0.42)';
    g.fillRect(p[0] - rr + 2, p[1] + 1, rr * 2 - 4, 1);

    // 2. Animated tar handprints on ground around nearby BTs!
    if (dist < 16 || rev) {
      var stepPh = (now * 2.2 + b.i) % 3;
      for (var hi = 0; hi < 3; hi++) {
        var age = (stepPh - hi + 3) % 3;
        var a = Math.max(0, 0.78 - age * 0.26);
        if (a <= 0.05) continue;
        var ang = Math.atan2(sam.y - b.y, sam.x - b.x) + (hi - 1) * 0.65;
        var hx = p[0] + Math.round(Math.cos(ang) * (8 + hi * 5));
        var hy = p[1] + Math.round(Math.sin(ang) * (4 + hi * 2.5));
        drawTarHand(g, hx, hy, a, rev);
      }
    }

    // 3. Animated rising umbilical cord stretching cleanly upward from BT torso into sky/mist
    var cordTop = p[1] - 88 + bob;
    var cordBot = p[1] - 28 + bob;
    for (var uy = cordBot; uy >= cordTop; uy--) {
      var progress = (cordBot - uy) / 60;
      var ux = p[0] + Math.round(Math.sin(now * 2.4 + uy * 0.16 + b.i) * (1.2 + progress * 2.2));
      var ca = Math.max(0.12, (rev ? 0.9 : 0.75) * (1 - progress * 0.72));
      g.fillStyle = rev ? 'rgba(88,240,255,' + ca.toFixed(2) + ')' : 'rgba(14,10,24,' + ca.toFixed(2) + ')';
      g.fillRect(ux - 1, uy, 2, 1);
      if (uy % 2 === 0) {
        g.fillStyle = rev ? 'rgba(200,255,255,' + ca.toFixed(2) + ')' : 'rgba(92,72,130,' + (ca * 0.75).toFixed(2) + ')';
        g.fillRect(ux, uy, 1, 1);
      }
    }

    // 4. Detailed hovering humanoid BT Gazer sprite
    g.save();
    g.globalAlpha = rev ? 0.95 : (tf > 0 ? 0.88 : 0.80);
    var im = rev ? spr.btRev[fr] : spr.bt[fr];
    if (b.face < 0) { g.translate(p[0], 0); g.scale(-1, 1); g.drawImage(im, -14, p[1] - 54 + bob); }
    else g.drawImage(im, p[0] - 14, p[1] - 54 + bob);
    g.restore();

    if (b.state === 'chase') FONT.draw(g, '!', p[0] - 2, p[1] - 62 + bob, '#ff6848', '#05070b');
  }

  function drawMule16(g, P, m, now, alerts) {
    var p = P(m.x, m.y);
    var fr = ((Math.floor(m.anim) || 0) % 4 + 4) % 4;
    var im = spr.mule[m.state === 'alert' ? 0 : fr] || spr.mule[0];
    drawShadow(g, p[0], p[1] + 1, 7, 2);
    if (m.ko) {
      g.save(); g.translate(p[0], p[1] - 3); g.rotate(m.face < 0 ? 1.57 : -1.57);
      if (m.face < 0) g.scale(-1, 1);
      g.drawImage(spr.mule[0], -11, -32); g.restore();
      var zz = Math.round(Math.sin(now * 2) * 2);
      FONT.draw(g, 'Zzz', p[0] + 8, p[1] - 22 + zz, '#9cf2ff', '#05070b');
      FONT.draw(g, 'KO', p[0] - 6, p[1] - 34 - zz, '#ffd0a0', '#05070b');
      return;
    }
    if (m.stun > 0) {
      g.save(); g.globalAlpha = 0.82; g.translate(p[0], p[1] - 4); g.rotate(m.face < 0 ? 1.2 : -1.2);
      if (m.face < 0) g.scale(-1, 1);
      g.drawImage(im, -11, -32); g.restore();
      FONT.draw(g, 'Z', p[0] + 6, p[1] - 30 + Math.round(Math.sin(now * 3) * 2), '#9cf2ff', '#05070b');
      return;
    }
    var fl = m.flash > 0 && ((now * 14) | 0) % 2;
    if (m.flash > 0) m.flash -= 0.02;
    g.save(); if (fl) g.globalAlpha = 0.55;
    var sh = m.stag > 0 ? Math.round(Math.sin(now * 30) * 2) : 0;
    if (m.face < 0) { g.translate(p[0] + sh, 0); g.scale(-1, 1); g.drawImage(im, -11, p[1] - 33); }
    else g.drawImage(im, p[0] - 11 + sh, p[1] - 33);
    g.restore();
    if (m.hits === 1) FONT.draw(g, '1/2', p[0] - 9, p[1] - 44, '#ffe070', '#05070b');
    if (m.state === 'alert' || m.state === 'chase') alerts.push([p[0], Math.max(40, p[1] - 50), now]);
    else if (m.state === 'return') FONT.draw(g, '?', p[0] - 2, p[1] - 46, '#d6b247', '#05070b');
  }

  /* ---- Detailed 16-Bit Structures & Hot Springs ---- */
  function box3(g, P, x0, y0, x1, y1, z0, h, top, lf, rt) {
    var a = P(x0, y0), b = P(x1, y0), c = P(x1, y1), d = P(x0, y1);
    function u(p, z) { return [p[0], p[1] - z]; }
    poly(g, lf, [u(d, z0), u(c, z0), u(c, z0 + h), u(d, z0 + h)]);
    poly(g, rt, [u(c, z0), u(b, z0), u(b, z0 + h), u(c, z0 + h)]);
    poly(g, top, [u(a, z0 + h), u(b, z0 + h), u(c, z0 + h), u(d, z0 + h)]);
    var k = '#05070b', A = u(a, z0 + h), B = u(b, z0 + h), C = u(c, z0 + h), D = u(d, z0 + h);
    // Top roof bright rim highlight (classic 16-bit architectural bevel!)
    line(g, '#9eb4cc', A[0], A[1] + 1, B[0], B[1] + 1);
    line(g, '#7c92ac', A[0], A[1] + 1, D[0], D[1] + 1);
    line(g, k, A[0], A[1], B[0], B[1]); line(g, k, B[0], B[1], C[0], C[1]);
    line(g, k, C[0], C[1], D[0], D[1]); line(g, k, D[0], D[1], A[0], A[1]);
    line(g, k, c[0], c[1] - z0, C[0], C[1]); line(g, k, d[0], d[1] - z0, D[0], D[1]);
    line(g, k, b[0], b[1] - z0, B[0], B[1]); line(g, k, d[0], d[1] - z0, c[0], c[1] - z0);
    line(g, k, c[0], c[1] - z0, b[0], b[1] - z0);
    return { a: A, b: B, c: C, d: D };
  }
  function dome16(g, cx, cy, rx, ry, col, hi, dark) {
    for (var yy = 0; yy <= ry; yy++) {
      var w = Math.round(rx * Math.sqrt(1 - (yy / ry) * (yy / ry)));
      R(g, '#05070b', cx - w - 1, cy - yy, w * 2 + 2, 1);
      R(g, col, cx - w, cy - yy, w * 2, 1);
      if (w > 4) R(g, dark, cx + Math.round(w * 0.25), cy - yy, Math.round(w * 0.7), 1);
      if (w > 3) R(g, hi, cx - w + 2, cy - yy, Math.max(2, Math.round(w * 0.45)), 1);
    }
    R(g, '#05070b', cx - 2, cy - ry - 1, 4, 1);
  }
  function mast16(g, x, y, h, now, col) {
    R(g, '#05070b', x - 1, y - h, 3, h);
    R(g, '#8aa0b8', x, y - h + 1, 1, h - 1);
    var lit = ((now * 2.5) | 0) % 2;
    R(g, lit ? col : '#182230', x - 1, y - h - 2, 3, 3);
    if (lit) R(g, '#ffffff', x, y - h - 1, 1, 1);
  }

  function drawLM16(g, P, L, now) {
    var h = L.r - 1, x0 = L.x - h, y0 = L.y - h, x1 = L.x + h + 1, y1 = L.y + h + 1, c = P(L.x + 0.5, L.y + 0.5);
    // Isometric ground cast shadow on SE side
    var sb = P(x1 + 0.9, y0 + 0.4), sc = P(x1 + 0.9, y1 + 0.9), sd = P(x0 + 0.4, y1 + 0.9), s0 = P(x1, y0), s1 = P(x1, y1), s2 = P(x0, y1);
    poly(g, 'rgba(5, 7, 12, 0.36)', [s0, sb, sc, sd, s2, s1]);

    if (L.kind === 'city') {
      var f = box3(g, P, x0, y0, x1, y1, 0, 15, '#465468', '#2d3748', '#1e2633');
      // Glowing cyan chiral facade strip & illuminated window slits
      line(g, '#28d0f5', f.d[0], f.d[1] + 7, f.c[0], f.c[1] + 7);
      line(g, '#58f0ff', f.c[0], f.c[1] + 7, f.b[0], f.b[1] + 7);
      for (var wi = 1; wi <= 3; wi++) {
        var wt = wi / 4;
        R(g, '#9cf8ff', Math.round(f.d[0] + (f.c[0] - f.d[0]) * wt), Math.round(f.d[1] + (f.c[1] - f.d[1]) * wt + 3), 2, 2);
      }
      var dd = P(L.x + 0.5, y1);
      poly(g, '#05070b', [[dd[0] - 7, dd[1] - 3], [dd[0] + 7, dd[1] + 3], [dd[0] + 7, dd[1] - 8], [dd[0] - 7, dd[1] - 14]]);
      poly(g, '#186884', [[dd[0] - 5, dd[1] - 3], [dd[0] + 5, dd[1] + 2], [dd[0] + 5, dd[1] - 6], [dd[0] - 5, dd[1] - 11]]);
      box3(g, P, x0 + 1, y0 + 1, x1 - 1, y1 - 1, 15, 10, '#627288', '#425064', '#2a3444');
      dome16(g, c[0], c[1] - 29, Math.min(30, h * 4), Math.min(20, h * 3), '#8ea2b8', '#d6e4f2', '#526278');
      R(g, '#58f0ff', c[0] - Math.min(30, h * 4), c[1] - 29, Math.min(60, h * 8), 2);
      // Rooftop chiral collector panels + subtle cyan terminal bay ground light spill
      R(g, '#0a1420', c[0] - 18, c[1] - 26, 8, 4); R(g, '#1e6e94', c[0] - 17, c[1] - 25, 6, 2); R(g, '#58e8ff', c[0] - 17, c[1] - 25, 2, 1);
      R(g, '#0a1420', c[0] + 10, c[1] - 26, 8, 4); R(g, '#1e6e94', c[0] + 11, c[1] - 25, 6, 2); R(g, '#58e8ff', c[0] + 11, c[1] - 25, 2, 1);
      poly(g, 'rgba(56, 235, 255, 0.14)', [[dd[0] - 11, dd[1] + 2], [dd[0] + 11, dd[1] + 8], [dd[0] + 5, dd[1] + 12], [dd[0] - 14, dd[1] + 5]]);
      mast16(g, c[0], c[1] - 49, 22, now, '#9cf2ff');
    } else if (L.kind === 'distro') {
      var f3 = box3(g, P, x0 - 0.5, y0, x1 + 0.5, y1, 0, 13, '#5e6e82', '#3f4c5e', '#283240');
      box3(g, P, x0 + 0.4, y0 + 0.4, x1 - 0.4, y1 - 1.2, 13, 6, '#8092a8', '#5c6c80', '#3d4a5c');
      // Chiral arched bay door
      var hd = P(L.x + 0.5, y1);
      for (var yy = 0; yy < 10; yy++) {
        var hw = Math.round(10 * Math.sqrt(1 - (yy / 10) * (yy / 10)));
        R(g, '#05070b', hd[0] - hw, hd[1] - 2 - yy, hw * 2, 1);
        if (hw > 2 && yy < 8) R(g, '#164c64', hd[0] - hw + 2, hd[1] - 2 - yy, (hw - 2) * 2, 1);
      }
      R(g, '#58f0ff', hd[0] - 9, hd[1] - 2, 18, 2);
      line(g, '#28d0f5', f3.a[0], f3.a[1], f3.b[0], f3.b[1]);
      line(g, '#9cf2ff', f3.d[0], f3.d[1], f3.c[0], f3.c[1]);
      mast16(g, c[0] - 10, c[1] - 19, 15, now, '#9cf2ff');
    } else {
      box3(g, P, x0 + 0.2, y0 + 0.2, x1 - 0.2, y1 - 0.2, 0, 6, '#607084', '#3f4d60', '#293342');
      var abandoned = L.id === 'ruined';
      dome16(g, c[0], c[1] - 6, h * 3, h * 2, abandoned ? '#5a5a56' : L.id === 'mama' ? '#705e86' : '#6c8056', abandoned ? '#86847c' : L.id === 'mama' ? '#a892c2' : '#a8be7a', abandoned ? '#34342f' : '#3b4634');
      if (abandoned) {
        // Cracked, mossy dome & dead antenna (no power)
        line(g, '#2a2a28', c[0] - 6, c[1] - 14, c[0] - 1, c[1] - 8); line(g, '#2a2a28', c[0] - 1, c[1] - 8, c[0] + 3, c[1] - 11);
        R(g, '#44503a', c[0] + 5, c[1] - 6, 4, 2);
        R(g, '#3a3a3c', c[0] - h * 2 - 1, c[1] - 25, 2, 18);
        line(g, '#5a5a5c', c[0] - h * 2, c[1] - 25, c[0] - h * 2 + 5, c[1] - 21);
        R(g, '#5a4636', c[0] + h * 2, c[1] - 15, 5, 3);
      } else {
        mast16(g, c[0] - h * 2, c[1] - 7, 20, now, '#ffc870');
        R(g, '#e0b848', c[0] + h * 2, c[1] - 15, 5, 3);
        R(g, '#fff0a0', c[0] + h * 2 + 1, c[1] - 14, 2, 1);
      }
      var dw = P(L.x + 0.5, y1);
      R(g, '#05070b', dw[0] - 4, dw[1] - 9, 8, 7);
      if (abandoned) {
        R(g, '#1a2226', dw[0] - 3, dw[1] - 8, 6, 5);
        R(g, '#3a5a60', dw[0] - 3, dw[1] - 8, 6, 1);
      } else {
        R(g, '#186884', dw[0] - 3, dw[1] - 8, 6, 5);
        R(g, '#58f0ff', dw[0] - 3, dw[1] - 8, 6, 1);
      }
    }
  }

  function drawHotSpring16(g, P, sp, now) {
    var q = P(sp.x, sp.y), ph = Math.floor(now * 3) % 3;
    // Layered 16-bit stone rim + warm turquoise-gold pool
    poly(g, '#05070b', [[q[0], q[1] - 11], [q[0] + 22, q[1]], [q[0], q[1] + 11], [q[0] - 22, q[1]]]);
    poly(g, '#565d66', [[q[0], q[1] - 10], [q[0] + 20, q[1]], [q[0], q[1] + 10], [q[0] - 20, q[1]]]);
    poly(g, '#7c848e', [[q[0], q[1] - 10], [q[0] - 20, q[1]], [q[0] - 14, q[1] + 2], [q[0], q[1] - 7]]);
    poly(g, '#1e6e88', [[q[0], q[1] - 7], [q[0] + 15, q[1]], [q[0], q[1] + 7], [q[0] - 15, q[1]]]);
    poly(g, '#3eb8cc', [[q[0], q[1] - 5], [q[0] + 11, q[1]], [q[0], q[1] + 5], [q[0] - 11, q[1]]]);
    poly(g, '#8cf4f8', [[q[0] - 3, q[1] - 2], [q[0] + 5, q[1]], [q[0] - 1, q[1] + 2], [q[0] - 6, q[1]]]);
    // Animated rising pixel steam wisps
    for (var s = 0; s < 5; s++) {
      var st = ((now * 1.1 + s * 0.23) % 1);
      var sx = q[0] - 8 + s * 4 + Math.round(Math.sin(now * 2.5 + s) * 2);
      var sy = q[1] - 3 - Math.round(st * 15);
      g.fillStyle = st > 0.65 ? 'rgba(210,252,255,0.35)' : 'rgba(235,255,255,0.72)';
      g.fillRect(sx, sy, st > 0.5 ? 3 : 2, 2);
    }
    if (ph === 0) R(g, '#ffffff', q[0] + 2, q[1] - 1, 3, 1);
  }

  /* ---- SNES Atmospheric Layer: BT Zone Mist & Timefall Rain Splashes ---- */
  function drawWaterShimmer(g, P, tileAt, T, x0, y0, x1, y1, now) {
    var ph = Math.floor(now * 3.5);
    g.fillStyle = 'rgba(205, 248, 255, 0.55)';
    for (var ty = y0; ty <= y1; ty += 2) {
      for (var tx = x0; tx <= x1; tx += 2) {
        var t = tileAt(tx, ty);
        if (t !== T.DP && t !== T.SH && t !== T.SEA) continue;
        if (((tx * 7 + ty * 13 + ph) % 11) !== 0) continue;
        var q = P(tx + 0.5, ty + 0.5);
        if (q[0] < -8 || q[0] > 264 || q[1] < 36 || q[1] > 192) continue;
        g.fillRect(q[0] - 3 + ((tx + ph) % 4), q[1] - 1, 3, 1);
      }
    }
  }
  function drawAtmosphere(g, P, sam, inBT, tf, now) {
    // 1. Subtle drifting translucent mist/fog wisps in BT zones
    if (inBT || tf > 0) {
      g.fillStyle = inBT ? 'rgba(130, 118, 175, 0.11)' : 'rgba(140, 175, 200, 0.08)';
      for (var f = 0; f < 4; f++) {
        var fx = ((now * (10 + f * 3) + f * 73) % 340) - 80;
        var fy = 46 + f * 36 + Math.round(Math.sin(now * 0.8 + f) * 5);
        g.fillRect(Math.round(fx), fy, 92 + (f % 2) * 32, 10);
        g.fillRect(Math.round(fx) + 12, fy - 3, 64, 3);
        g.fillRect(Math.round(fx) + 16, fy + 10, 56, 3);
      }
    }
    // 2. Timefall rain streaks + tiny pixel splash rings on the ground
    if (tf > 0 || inBT) {
      var cnt = tf > 0 ? 28 : 16;
      g.fillStyle = 'rgba(175, 222, 248, 0.45)';
      for (var r = 0; r < cnt; r++) {
        var rx = ((r * 47 + Math.floor(now * 110)) % 270) - 10;
        var ry = ((r * 31 + Math.floor(now * 260)) % 210);
        g.fillRect(rx, ry, 1, 5);
        g.fillRect(rx - 1, ry + 5, 1, 3);
      }
      // Pixel splash rings on ground
      g.fillStyle = 'rgba(190, 236, 255, 0.50)';
      for (var s = 0; s < 8; s++) {
        var phase = ((now * 4 + s * 0.37) % 1);
        if (phase > 0.45) continue;
        var sx = ((s * 67 + Math.floor(now * 4) * 29) % 236) + 10;
        var sy = ((s * 43 + Math.floor(now * 4) * 19) % 132) + 46;
        var rw = phase < 0.2 ? 2 : 4;
        g.fillRect(sx - rw, sy, rw * 2, 1);
        if (phase < 0.2) g.fillRect(sx, sy - 1, 1, 1);
      }
    }
  }


  /* ---- v23: 16-Bit SNES Private Room Interior (256x224) ---- */
  function drawPrivateRoom16(g, room, now) {
    // Deep Bridges slate backdrop
    R(g, '#070a10', 0, 0, 256, 224);

    // Back wall (armored Bridges steel panels)
    R(g, '#121a26', 8, 18, 240, 96);
    for (var px = 8; px < 248; px += 24) {
      R(g, '#0a0f18', px, 18, 1, 96);
      R(g, '#1d293b', px + 1, 19, 22, 94);
      R(g, '#283850', px + 2, 20, 20, 1);
    }
    // Iconic horizontal cyan Bridges LED trim strip along ceiling & wainscoting
    R(g, '#05070b', 8, 24, 240, 4);
    R(g, '#20a8cc', 10, 25, 236, 2);
    R(g, '#9cf8ff', 16, 25, 224, 1);
    R(g, '#0d141e', 8, 108, 240, 6);
    R(g, '#1f7c9c', 10, 110, 236, 2);

    // Floor: 16-bit tiled metallic Bridges deck
    R(g, '#161e2b', 8, 114, 240, 56);
    for (var fy = 114; fy < 170; fy += 8) {
      R(g, '#0c111a', 8, fy, 240, 1);
      for (var fx = 8 + ((fy / 8) % 2) * 16; fx < 248; fx += 32) {
        R(g, '#1e293a', fx, fy + 1, 15, 6);
      }
    }

    // 1. Back-left: Shower / Decon Pod
    R(g, '#05070b', 14, 34, 34, 78);
    R(g, '#1a2e40', 16, 36, 30, 74);
    R(g, '#2a5672', 18, 38, 26, 68);
    R(g, '#7ff6ff', 20, 40, 2, 60); // glass highlight
    R(g, '#58f0ff', 26, 37, 10, 2); // shower head glow
    FONT.draw(g, 'SHWR', 19, 101, '#9cf2ff', '#05070b');

    // 2. Left-foreground: Sam's Bridges Bunk Bed (with Sam sitting/resting!)
    R(g, '#05070b', 14, 116, 70, 34);
    R(g, '#2a3648', 16, 118, 66, 30);
    R(g, '#1d2d44', 18, 120, 58, 20); // navy blanket
    R(g, '#324c70', 18, 120, 58, 6);  // top fold
    R(g, '#d8e4f0', 19, 122, 14, 9);  // pillow
    R(g, '#96aec8', 20, 128, 12, 2);
    // Sam sitting on the bunk!
    var sBob = Math.round(Math.sin(now * 2) * 0.6);
    g.drawImage(spr.sam[0], 38, 97 + sBob);
    if (room.skelOn) {
      R(g, '#58f0ff', 44, 120 + sBob, 2, 2);
      R(g, '#58f0ff', 50, 120 + sBob, 2, 2);
    }

    // 3. Center: Table with Energy Drink cans & Chiral Canteen
    R(g, '#05070b', 94, 124, 58, 24);
    R(g, '#344256', 96, 126, 54, 14);
    R(g, '#526884', 96, 126, 54, 3);
    R(g, '#1b2330', 98, 140, 6, 8);
    R(g, '#1b2330', 142, 140, 6, 8);
    // 3 glowing energy drink cans + chiral canteen
    for (var ci = 0; ci < 3; ci++) {
      R(g, '#05070b', 102 + ci * 10, 119, 7, 9);
      R(g, '#286884', 103 + ci * 10, 120, 5, 7);
      R(g, '#ffe066', 103 + ci * 10, 122, 5, 2);
      R(g, '#9cf8ff', 104 + ci * 10, 120, 2, 1);
    }
    R(g, '#05070b', 134, 118, 10, 10);
    R(g, '#4a6078', 135, 119, 8, 8);
    R(g, '#58f0ff', 137, 121, 4, 3);

    // 4. Back-center: BB Pod on stand (glowing amber!)
    R(g, '#05070b', 106, 58, 28, 52);
    R(g, '#263244', 108, 92, 24, 16); // stand
    R(g, '#4a5e78', 110, 94, 20, 3);
    // Amber glass pod
    R(g, '#05070b', 110, 62, 20, 30);
    R(g, '#9c5c18', 112, 64, 16, 26);
    R(g, '#d89028', 113, 66, 14, 22);
    R(g, '#ffe078', 115, 68, 4, 14); // glass gleam
    // Tiny floating BB silhouette inside
    var bbY = 74 + Math.round(Math.sin(now * 2.5) * 1.5);
    R(g, '#6a3810', 118, bbY, 5, 5);
    R(g, '#884a18', 119, bbY + 5, 4, 5);
    // Floating pixel hearts when BB was soothed!
    if (room.bbHeart > 0) {
      for (var hi = 0; hi < 3; hi++) {
        var hy = 58 - Math.round((1.8 - room.bbHeart) * 14) - hi * 7;
        var hx = 112 + hi * 7 + Math.round(Math.sin(now * 6 + hi) * 2);
        R(g, '#ff6888', hx, hy, 2, 2); R(g, '#ff6888', hx + 3, hy, 2, 2);
        R(g, '#ff98b0', hx + 1, hy + 1, 3, 2); R(g, '#ff6888', hx + 2, hy + 3, 1, 1);
      }
    }
    FONT.draw(g, 'BB POD', 103, 49, '#ffe078', '#05070b');

    // 5. Back-right: Gear & Speed Skeleton Rack + Wall Terminal
    R(g, '#05070b', 148, 36, 46, 74);
    R(g, '#162030', 150, 38, 42, 70);
    // Speed Skeleton frame hanging on rack
    R(g, room.skelOn ? '#58f0ff' : '#4a5a70', 156, 46, 12, 2);
    R(g, room.skelOn ? '#b8d4ee' : '#58687c', 157, 48, 2, 22);
    R(g, room.skelOn ? '#b8d4ee' : '#58687c', 165, 48, 2, 22);
    R(g, room.skelOn ? '#58f0ff' : '#3a4a5e', 156, 57, 4, 3);
    R(g, room.skelOn ? '#58f0ff' : '#3a4a5e', 164, 57, 4, 3);
    // Wall terminal screen
    R(g, '#05070b', 173, 46, 16, 14);
    R(g, '#0d3648', 174, 47, 14, 12);
    R(g, '#58f0ff', 176, 49, 10, 2);
    R(g, '#9cf2ff', 176, 53, 7, 1);
    R(g, '#ffe066', 176, 56, 8, 1);
    FONT.draw(g, 'GEAR', 158, 99, '#9cf2ff', '#05070b');

    // 6. Far right: Armored Bulkhead Door to Surface
    R(g, '#05070b', 202, 34, 40, 78);
    R(g, '#222f42', 204, 36, 36, 74);
    R(g, '#344760', 208, 40, 28, 66);
    R(g, '#0a0f18', 221, 40, 2, 66);
    R(g, '#28d8f0', 214, 44, 16, 3);
    FONT.draw(g, 'EXIT', 210, 52, '#9cf2ff', '#05070b');

    // Header bar
    R(g, '#0b0f16', 0, 0, 256, 16);
    R(g, '#28d8f0', 0, 15, 256, 1);
    var title = (room.name || 'PRIVATE ROOM').toUpperCase();
    if (title.length > 34) title = title.slice(0, 34);
    FONT.center(g, title, 4, '#9cf2ff', '#05070b');

    // Status strip above buttons
    R(g, '#0a0f18', 8, 154, 240, 14);
    R(g, '#26384e', 8, 154, 240, 1);
    var stLine = room.gearLocked ? 'GEAR: UNLOCK AT WAYSTATION WEST' : 'SKEL:' + (room.skelOn ? 'ON' : 'OFF') + '  PCC:' + room.pccN + '  VEH:' + (room.vehKind === 'truck' ? 'TRUCK' : room.truckLocked ? 'TRUCK: LAKE KNOT' : 'TRIKE');
    FONT.draw(g, stLine, 14, 158, '#d6e8f8', '#05070b');
    if (room.msg && room.msgT > 0) {
      UI.box(g, 18, 134, 220, 18, '#0b1824');
      FONT.center(g, room.msg, 139, '#ffe89a', '#05070b');
    }
  }

  /* v32: Bayer-dithered Central Region 1 terrain tiles for the legacy chapters (Prologue / Ep1 / Ep2) */
  function paintKind(g, kind, x, y, cx, cy) {
    var hv = ((x * 73856093) ^ (y * 19349663)) >>> 0, img;
    if (kind === 'path') img = tiles.dirt[hv % 4];
    else if (kind === 'conc' || kind === 'pad') img = tiles.pad[hv % 2];
    else if (kind === 'water') img = tiles.water_sh[hv % 3];
    else if (kind === 'deep') img = tiles.water_dp[hv % 3];
    else if (kind === 'sea') img = tiles.sea[hv % 3];
    else if (kind === 'tar') img = tiles.bt[hv % 4];
    else if (kind === 'scree') img = tiles.scree[hv % 4];
    else if (kind === 'rock' || kind === 'cave') img = tiles.rock[hv % 4];
    else if (kind === 'tgrass' || kind === 'forest') img = tiles.tgrass[hv % 4];
    else img = tiles.grass[hv % 6];
    g.drawImage(img, cx - 16, cy - 8);
  }
  root.CR1GFX = {
    drawPrivateRoom: drawPrivateRoom16,
    tiles: tiles,
    spr: spr,
    paintTile: paintTile,
    paintKind: paintKind,
    drawShadow: drawShadow,
    drawSam: drawSam16,
    drawTrikeParked: drawTrikeParked16,
    drawBT: drawBT16,
    drawMule: drawMule16,
    drawLM: drawLM16,
    drawHotSpring: drawHotSpring16,
    drawWaterShimmer: drawWaterShimmer,
    drawAtmosphere: drawAtmosphere
  };
})(typeof window !== 'undefined' ? window : globalThis);
