/* SNES Death Stranding — Central Region 1 Underground Cities, Distro Depots & Prepper Bunkers (v25)
   Walkable 16-bit isometric subterranean spaces for all 9 facilities, with wandering NPCs,
   SNES RPG dialogue boxes, Chiralium Exchange upgrade shop, Private Room hatch, and Surface Elevator.
   Original 16-bit pixel-art assets & dialogue. */
(function (root) {
  'use strict';
  function wsGearUnlocked(){try{var v=localStorage.getItem('ds_waystation_unlocked');if(v==='true'||v==='1')return true;}catch(e){}return false;}

  var H = root.SPR.helpers;
  var cv = H.cv, R = H.R, Px = H.Px, poly = H.poly, line = H.line;

  // Tile types for subterranean maps
  var CT = {
    VOID: 0,
    WALL: 1,
    METAL: 2,
    CONC: 3,
    HYDRO: 4,
    CARGO: 5,
    BUNKER: 6,
    ELEV: 7,
    PRIV: 8,
    SHOP: 9
  };

  function inIso(x, y) {
    return Math.abs(x - 16) / 16 + Math.abs(y - 8) / 8 <= 1.01;
  }

  function hash(a, b, s) {
    var n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul((s || 1) | 0, 1442695041);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  }

  /* ---------------- Pre-baked 16-bit Isometric Tiles ---------------- */
  function makeTile(mode, variant) {
    var o = cv(32, 16), g = o[1];
    var base, hi, lo, accent;
    if (mode === CT.METAL) {
      base = variant ? '#1c2430' : '#19212c';
      hi = '#2e3c4e'; lo = '#10161e'; accent = '#3e5066';
    } else if (mode === CT.CONC) {
      base = variant ? '#232e3e' : '#1f2938';
      hi = '#3a4c63'; lo = '#131a24'; accent = '#2e88a8';
    } else if (mode === CT.HYDRO) {
      base = '#162826'; hi = '#26443e'; lo = '#0d1918'; accent = '#3cd08a';
    } else if (mode === CT.CARGO) {
      base = '#212730'; hi = '#363f4d'; lo = '#12161c'; accent = '#d4a63a';
    } else if (mode === CT.BUNKER) {
      base = variant ? '#242329' : '#201f25';
      hi = '#3a3842'; lo = '#131217'; accent = '#a87846';
    } else if (mode === CT.ELEV) {
      base = '#103448'; hi = '#3ad8f5'; lo = '#091b26'; accent = '#a8ffff';
    } else if (mode === CT.PRIV) {
      base = '#2a241c'; hi = '#e0a24a'; lo = '#15120e'; accent = '#ffd480';
    } else if (mode === CT.SHOP) {
      base = '#282214'; hi = '#e8c448'; lo = '#16120a'; accent = '#58f0ff';
    } else {
      base = '#141a24'; hi = '#263244'; lo = '#0b0e14'; accent = '#4a5c74';
    }

    poly(g, base, [[16, 0], [32, 8], [16, 16], [0, 8]]);
    // Subtle 16-bit bevel seams
    line(g, hi, 16, 1, 30, 8);
    line(g, hi, 16, 1, 2, 8);
    line(g, lo, 2, 8, 16, 15);
    line(g, lo, 30, 8, 16, 15);

    if (mode === CT.METAL) {
      // Deck rivets & plate seam
      Px(g, hi, 15, 3); Px(g, hi, 16, 3);
      Px(g, hi, 7, 8); Px(g, hi, 24, 8);
      Px(g, lo, 15, 13); Px(g, lo, 16, 13);
      if (variant) {
        line(g, lo, 9, 5, 22, 11);
        line(g, hi, 10, 5, 23, 11);
      }
    } else if (mode === CT.CONC) {
      // Polished concourse diamond inlay with subtle cyan trace
      poly(g, '#29374a', [[16, 3], [26, 8], [16, 13], [6, 8]]);
      if (variant) {
        R(g, accent, 14, 7, 4, 2);
        R(g, '#8ceeff', 15, 7, 2, 1);
      }
    } else if (mode === CT.HYDRO) {
      // Drainage grate bars + faint emerald glow
      for (var i = 0; i < 4; i++) {
        R(g, lo, 9 + i * 4, 6 + (i % 2), 2, 3);
        Px(g, accent, 10 + i * 4, 7);
      }
    } else if (mode === CT.CARGO) {
      // Industrial hazard accents
      R(g, accent, 11, 7, 3, 2);
      R(g, lo, 14, 7, 3, 2);
      R(g, accent, 17, 7, 3, 2);
    } else if (mode === CT.BUNKER) {
      // Cozy insulated bunker panel
      poly(g, '#2c2a33', [[16, 4], [24, 8], [16, 12], [8, 8]]);
      if (variant) {
        Px(g, accent, 15, 7); Px(g, accent, 16, 8);
      }
    } else if (mode === CT.ELEV) {
      poly(g, '#185470', [[16, 2], [28, 8], [16, 14], [4, 8]]);
      poly(g, '#2ec4e8', [[16, 4], [24, 8], [16, 12], [8, 8]]);
      poly(g, '#9cf8ff', [[16, 6], [20, 8], [16, 10], [12, 8]]);
    } else if (mode === CT.PRIV) {
      poly(g, '#3d3020', [[16, 3], [26, 8], [16, 13], [6, 8]]);
      R(g, '#ffb85a', 13, 7, 6, 2);
      R(g, '#fff0c8', 15, 7, 2, 1);
    } else if (mode === CT.SHOP) {
      poly(g, '#3e3418', [[16, 3], [26, 8], [16, 13], [6, 8]]);
      poly(g, '#ffe066', [[16, 5], [21, 8], [16, 11], [11, 8]]);
      R(g, '#58f0ff', 15, 7, 2, 2);
    }
    return o[0];
  }

  function makeWall(accentHex) {
    var o = cv(32, 34), g = o[1];
    // Extruded 2.5D isometric bulkhead block (top at y=0..16, sides y=8..32)
    poly(g, '#2c394b', [[16, 0], [32, 8], [16, 16], [0, 8]]);
    poly(g, '#1b2431', [[0, 8], [16, 16], [16, 32], [0, 24]]);
    poly(g, '#111722', [[16, 16], [32, 8], [32, 24], [16, 32]]);
    // Top bevel & edges
    line(g, '#4e637e', 16, 0, 31, 8);
    line(g, '#4e637e', 16, 0, 1, 8);
    line(g, '#070a0f', 0, 24, 16, 32);
    line(g, '#070a0f', 32, 24, 16, 32);
    line(g, '#0b1018', 16, 16, 16, 32);
    // Panel detail & accent strip
    line(g, '#273446', 4, 14, 13, 19);
    line(g, '#0a0f16', 19, 19, 28, 14);
    if (accentHex) {
      R(g, accentHex, 6, 16, 4, 2);
      R(g, '#ffffff', 7, 16, 2, 1);
      R(g, accentHex, 22, 16, 4, 2);
    }
    return o[0];
  }

  /* ---------------- Pre-baked 16-bit Props ---------------- */
  function makeHydroPod() {
    var o = cv(24, 34), g = o[1];
    // Shadow
    poly(g, 'rgba(5,7,11,0.55)', [[12, 26], [22, 30], [12, 34], [2, 30]]);
    // Base pedestal
    R(g, '#05070b', 5, 22, 14, 9);
    R(g, '#253242', 6, 23, 12, 7);
    R(g, '#3e526a', 6, 23, 12, 2);
    R(g, '#38e898', 9, 26, 6, 2);
    // Glass cylinder
    R(g, '#071418', 6, 6, 12, 17);
    R(g, '#164642', 7, 7, 10, 15);
    // Lush pixel-art hydroponic foliage
    R(g, '#228b4c', 8, 13, 8, 8);
    R(g, '#38c86c', 9, 10, 6, 8);
    R(g, '#78f08c', 10, 9, 3, 4);
    R(g, '#78f08c', 13, 13, 2, 3);
    // Glass sheen
    R(g, 'rgba(180,255,250,0.45)', 7, 8, 2, 12);
    // Top grow-light cap
    R(g, '#05070b', 4, 2, 16, 5);
    R(g, '#3a4d64', 5, 3, 14, 3);
    R(g, '#66f6ff', 7, 5, 10, 2);
    return o[0];
  }

  function makeChiralPillar() {
    var o = cv(22, 42), g = o[1];
    poly(g, 'rgba(5,7,11,0.55)', [[11, 34], [20, 38], [11, 42], [2, 38]]);
    R(g, '#05070b', 5, 30, 12, 9);
    R(g, '#2b384a', 6, 31, 10, 7);
    R(g, '#4a607a', 6, 31, 10, 2);
    // Pillar column
    R(g, '#05070b', 7, 4, 8, 27);
    R(g, '#1b2838', 8, 5, 6, 25);
    // Glowing chiral core
    R(g, '#1c96b8', 9, 7, 4, 21);
    R(g, '#58f0ff', 10, 8, 2, 19);
    R(g, '#e0ffff', 10, 11, 2, 4);
    R(g, '#e0ffff', 10, 20, 2, 3);
    // Crown
    R(g, '#05070b', 5, 1, 12, 5);
    R(g, '#455a74', 6, 2, 10, 3);
    R(g, '#58f0ff', 8, 3, 6, 1);
    return o[0];
  }

  function makeBench() {
    var o = cv(28, 26), g = o[1];
    poly(g, 'rgba(5,7,11,0.5)', [[14, 18], [26, 22], [14, 26], [2, 22]]);
    // Amber lamp post on left
    R(g, '#05070b', 4, 4, 4, 17);
    R(g, '#3e4e62', 5, 5, 2, 15);
    R(g, '#05070b', 2, 1, 8, 6);
    R(g, '#ffb84d', 3, 2, 6, 4);
    R(g, '#fff2b8', 4, 3, 4, 2);
    // Bench seat & backrest
    poly(g, '#05070b', [[8, 17], [23, 12], [26, 16], [11, 22]]);
    poly(g, '#7a5436', [[9, 17], [22, 13], [24, 15], [11, 19]]);
    poly(g, '#a8784e', [[10, 16], [22, 12], [23, 13], [11, 17]]);
    return o[0];
  }

  function makeKiosk() {
    var o = cv(38, 36), g = o[1];
    poly(g, 'rgba(5,7,11,0.6)', [[19, 24], [36, 30], [19, 36], [2, 30]]);
    // Counter body
    poly(g, '#05070b', [[3, 16], [19, 10], [35, 16], [35, 28], [19, 34], [3, 28]]);
    poly(g, '#222d3e', [[4, 17], [19, 23], [19, 33], [4, 27]]);
    poly(g, '#161e2c', [[19, 23], [34, 17], [34, 27], [19, 33]]);
    poly(g, '#3d4f68', [[4, 17], [19, 11], [34, 17], [19, 23]]);
    // Gold Chiralium trim & glowing monitor
    line(g, '#ffe066', 5, 21, 18, 26);
    line(g, '#ffe066', 20, 26, 33, 21);
    R(g, '#05070b', 12, 3, 14, 12);
    R(g, '#112c38', 13, 4, 12, 10);
    R(g, '#58f0ff', 14, 5, 10, 3);
    // Gold chiral crystal icon on counter
    poly(g, '#ffe066', [[19, 7], [22, 11], [19, 15], [16, 11]]);
    Px(g, '#ffffff', 19, 9);
    return o[0];
  }

  function makePrivDoor() {
    var o = cv(34, 38), g = o[1];
    poly(g, 'rgba(5,7,11,0.55)', [[17, 30], [30, 34], [17, 38], [4, 34]]);
    // Heavy Bridges bulkhead hatch frame
    R(g, '#05070b', 5, 4, 24, 30);
    R(g, '#2d3b4e', 6, 5, 22, 28);
    R(g, '#4a5f7a', 6, 5, 22, 3);
    // Door recess
    R(g, '#111822', 9, 9, 16, 23);
    // Glowing cyan circular pressure wheel + amber warmth
    R(g, '#1a6c88', 12, 14, 10, 10);
    R(g, '#58f0ff', 13, 15, 8, 8);
    R(g, '#142030', 15, 17, 4, 4);
    R(g, '#ffb85a', 10, 7, 14, 2);
    R(g, '#ffe89a', 13, 7, 8, 1);
    return o[0];
  }

  function makeElevator() {
    var o = cv(36, 44), g = o[1];
    poly(g, 'rgba(5,7,11,0.55)', [[18, 34], [34, 39], [18, 44], [2, 39]]);
    // Tall chiral elevator frame
    R(g, '#05070b', 4, 2, 28, 36);
    R(g, '#233244', 5, 3, 26, 34);
    R(g, '#0c1c28', 8, 7, 20, 29);
    // Cyan energy rails
    R(g, '#28b8e0', 6, 5, 2, 31);
    R(g, '#28b8e0', 28, 5, 2, 31);
    R(g, '#9cf8ff', 6, 6, 1, 29);
    R(g, '#9cf8ff', 29, 6, 1, 29);
    // Glass shaft interior glow
    R(g, '#123e54', 10, 9, 16, 25);
    R(g, '#288cb0', 12, 11, 12, 21);
    // Upward chevron
    poly(g, '#b8ffff', [[18, 14], [23, 20], [20, 20], [18, 17], [16, 20], [13, 20]]);
    // Header light
    R(g, '#58f0ff', 10, 4, 16, 2);
    return o[0];
  }

  function makeCrates() {
    var o = cv(28, 28), g = o[1];
    poly(g, 'rgba(5,7,11,0.55)', [[14, 20], [26, 24], [14, 28], [2, 24]]);
    // Bottom crate
    poly(g, '#05070b', [[3, 14], [14, 9], [25, 14], [25, 22], [14, 27], [3, 22]]);
    poly(g, '#4b5a6e', [[4, 15], [14, 10], [24, 15], [14, 20]]);
    poly(g, '#323e4e', [[4, 15], [14, 20], [14, 26], [4, 21]]);
    poly(g, '#212936', [[14, 20], [24, 15], [24, 21], [14, 26]]);
    // Yellow/cyan straps
    line(g, '#e6b83c', 8, 13, 18, 18);
    line(g, '#58f0ff', 10, 12, 20, 17);
    // Smaller top crate
    poly(g, '#05070b', [[8, 6], [15, 3], [22, 6], [22, 13], [15, 16], [8, 13]]);
    poly(g, '#6a7d94', [[9, 7], [15, 4], [21, 7], [15, 10]]);
    poly(g, '#445368', [[9, 7], [15, 10], [15, 15], [9, 12]]);
    poly(g, '#2d3848', [[15, 10], [21, 7], [21, 12], [15, 15]]);
    Px(g, '#58f0ff', 15, 7);
    return o[0];
  }

  function makeWorkbench() {
    var o = cv(32, 28), g = o[1];
    poly(g, 'rgba(5,7,11,0.55)', [[16, 20], [30, 24], [16, 28], [2, 24]]);
    poly(g, '#05070b', [[3, 14], [16, 8], [29, 14], [29, 21], [16, 27], [3, 21]]);
    poly(g, '#56483e', [[4, 14], [16, 9], [28, 14], [16, 19]]);
    poly(g, '#312b28', [[4, 14], [16, 19], [16, 26], [4, 20]]);
    poly(g, '#221e1c', [[16, 19], [28, 14], [28, 20], [16, 26]]);
    // Glowing cyan blueprint & tools on top
    poly(g, '#186e8a', [[10, 14], [16, 11], [22, 14], [16, 17]]);
    line(g, '#8cf8ff', 13, 14, 19, 14);
    R(g, '#e6a83c', 7, 12, 3, 2);
    // Small monitor
    R(g, '#05070b', 19, 4, 8, 7);
    R(g, '#28b8e0', 20, 5, 6, 5);
    R(g, '#b8ffff', 21, 6, 3, 2);
    return o[0];
  }

  function makeServerRack() {
    var o = cv(24, 38), g = o[1];
    poly(g, 'rgba(5,7,11,0.55)', [[12, 30], [22, 34], [12, 38], [2, 34]]);
    R(g, '#05070b', 4, 4, 16, 30);
    R(g, '#1c2634', 5, 5, 14, 28);
    R(g, '#34465e', 5, 5, 14, 2);
    for (var row = 0; row < 5; row++) {
      var ry = 9 + row * 4;
      R(g, '#0d141e', 7, ry, 10, 3);
      R(g, row % 2 === 0 ? '#58f0ff' : '#ffb84d', 8, ry + 1, 2, 1);
      R(g, '#38e898', 12, ry + 1, 3, 1);
    }
    return o[0];
  }

  function makeHearth() {
    var o = cv(28, 30), g = o[1];
    poly(g, 'rgba(5,7,11,0.55)', [[14, 22], [26, 26], [14, 30], [2, 26]]);
    // Thermal heater & cozy lantern unit
    R(g, '#05070b', 6, 8, 16, 19);
    R(g, '#38343c', 7, 9, 14, 17);
    R(g, '#5a525e', 7, 9, 14, 2);
    // Warm amber glow core
    R(g, '#7a2c14', 9, 13, 10, 9);
    R(g, '#e86e24', 10, 14, 8, 7);
    R(g, '#ffc858', 11, 15, 6, 5);
    R(g, '#fff6c8', 12, 16, 4, 2);
    return o[0];
  }

  function makeConveyor() {
    var o = cv(32, 18), g = o[1];
    poly(g, '#05070b', [[16, 1], [31, 8], [16, 16], [1, 8]]);
    poly(g, '#2d3746', [[16, 2], [29, 8], [16, 15], [3, 8]]);
    line(g, '#e6b83c', 4, 8, 16, 14);
    line(g, '#e6b83c', 28, 8, 16, 14);
    line(g, '#58f0ff', 10, 5, 22, 11);
    return o[0];
  }

  var TILES = {};
  var WALLS = {};
  var PROPS = {};
  var BUILT = false;

  /* ---------------- v30: Abandoned Ruined Shelter props ---------------- */
  function makeToolsCrate(looted) {
    var o = cv(36, 36), g = o[1];
    poly(g, 'rgba(5,7,11,0.55)', [[18, 26], [34, 32], [18, 36], [2, 32]]);
    poly(g, '#05070b', [[4, 18], [18, 11], [32, 18], [32, 28], [18, 35], [4, 28]]);
    poly(g, looted ? '#3a3228' : '#6e5234', [[5, 18], [18, 12], [31, 18], [18, 24]]);
    poly(g, looted ? '#2c2620' : '#4e3a26', [[5, 18], [18, 24], [18, 33], [5, 27]]);
    poly(g, looted ? '#221e18' : '#3a2a1c', [[18, 24], [31, 18], [31, 27], [18, 33]]);
    line(g, '#a8854a', 5, 21, 17, 27); line(g, '#a8854a', 19, 27, 31, 21);
    if (!looted) {
      poly(g, '#05070b', [[5, 12], [18, 5], [31, 12], [18, 18]]);
      poly(g, '#7a5c3a', [[7, 12], [18, 7], [29, 12], [18, 16]]);
      R(g, '#b8c4d0', 13, 8, 2, 9); R(g, '#d8e4ee', 12, 7, 4, 2);
      R(g, '#8a5a32', 21, 9, 2, 8); R(g, '#9aa6b4', 19, 7, 6, 3);
      Px(g, '#ffe89a', 18, 14); Px(g, '#9cf8ff', 16, 16); Px(g, '#9cf8ff', 20, 15);
    } else {
      poly(g, '#14100c', [[8, 18], [18, 13], [28, 18], [18, 23]]);
      line(g, '#3a3228', 10, 18, 18, 22);
    }
    return o[0];
  }

  function makeBrokenTerminal() {
    var o = cv(32, 34), g = o[1];
    poly(g, 'rgba(5,7,11,0.55)', [[16, 24], [30, 30], [16, 34], [2, 30]]);
    poly(g, '#05070b', [[4, 14], [16, 8], [28, 14], [28, 26], [16, 32], [4, 26]]);
    poly(g, '#2a2c30', [[5, 15], [16, 20], [16, 31], [5, 25]]);
    poly(g, '#1e2024', [[16, 20], [27, 15], [27, 25], [16, 31]]);
    poly(g, '#3a3c40', [[5, 15], [16, 9], [27, 15], [16, 20]]);
    line(g, '#6e4628', 7, 18, 8, 25); line(g, '#6e4628', 24, 18, 23, 24);
    poly(g, '#05070b', [[11, 6], [20, 2], [25, 6], [16, 10]]);
    poly(g, '#12181c', [[13, 6], [20, 3], [23, 6], [16, 9]]);
    line(g, '#4a5458', 15, 8, 21, 4);
    return o[0];
  }

  function makeDustyBench() {
    var o = cv(32, 28), g = o[1];
    poly(g, 'rgba(5,7,11,0.55)', [[16, 20], [30, 24], [16, 28], [2, 24]]);
    poly(g, '#05070b', [[3, 14], [16, 8], [29, 14], [29, 21], [16, 27], [3, 21]]);
    poly(g, '#4a443c', [[4, 14], [16, 9], [28, 14], [16, 19]]);
    poly(g, '#2c2a28', [[4, 14], [16, 19], [16, 26], [4, 20]]);
    poly(g, '#201e1c', [[16, 19], [28, 14], [28, 20], [16, 26]]);
    R(g, '#6a665c', 9, 12, 5, 2); R(g, '#6a665c', 18, 14, 4, 1);
    R(g, '#7a5a36', 17, 11, 6, 1); R(g, '#8a949e', 22, 10, 3, 2);
    line(g, '#05070b', 6, 20, 9, 25);
    return o[0];
  }

  function makeBrokenCrates() {
    var o = cv(28, 24), g = o[1];
    poly(g, 'rgba(5,7,11,0.5)', [[14, 16], [26, 20], [14, 24], [2, 20]]);
    poly(g, '#05070b', [[3, 12], [13, 8], [23, 13], [22, 19], [12, 22], [3, 18]]);
    poly(g, '#4a443a', [[4, 12], [13, 9], [22, 13], [13, 17]]);
    poly(g, '#34302a', [[4, 12], [13, 17], [12, 21], [4, 17]]);
    poly(g, '#262420', [[13, 17], [22, 13], [21, 18], [12, 21]]);
    line(g, '#0c0a08', 8, 11, 16, 16);
    R(g, '#5a5246', 20, 19, 5, 1); R(g, '#5a5246', 2, 20, 4, 1);
    R(g, '#6e6a5a', 24, 17, 2, 2);
    return o[0];
  }

  function makeRubble() {
    var o = cv(30, 18), g = o[1];
    poly(g, 'rgba(5,7,11,0.45)', [[15, 9], [28, 13], [15, 17], [2, 13]]);
    poly(g, '#4a4a4c', [[5, 11], [10, 6], [16, 8], [14, 13], [7, 14]]);
    poly(g, '#626264', [[6, 10], [10, 7], [14, 8], [9, 10]]);
    poly(g, '#3a3a3c', [[15, 12], [20, 8], [25, 11], [23, 14], [17, 15]]);
    poly(g, '#565658', [[17, 11], [20, 9], [23, 11], [19, 12]]);
    line(g, '#7a4a2c', 12, 7, 18, 3); line(g, '#7a4a2c', 18, 3, 21, 5);
    Px(g, '#8a949e', 11, 12);
    return o[0];
  }

  function makeSealedHatch() {
    var o = cv(34, 20), g = o[1];
    poly(g, '#05070b', [[17, 2], [32, 10], [17, 18], [2, 10]]);
    poly(g, '#2a2a2c', [[17, 3], [30, 10], [17, 17], [4, 10]]);
    poly(g, '#3a3834', [[17, 5], [27, 10], [17, 15], [7, 10]]);
    line(g, '#1a1a1c', 10, 8, 24, 13);
    line(g, '#6e4628', 12, 12, 20, 8);
    R(g, '#5a3a22', 16, 9, 3, 2);
    return o[0];
  }

  function makeRuinTile(variant) {
    var o = cv(32, 16), g = o[1];
    var base = variant ? '#1e1e20' : '#1a1a1c';
    poly(g, base, [[16, 0], [32, 8], [16, 16], [0, 8]]);
    line(g, '#2c2c2e', 16, 1, 30, 8); line(g, '#2c2c2e', 16, 1, 2, 8);
    line(g, '#0e0e10', 2, 8, 16, 15); line(g, '#0e0e10', 30, 8, 16, 15);
    if (variant === 1) {
      line(g, '#0a0a0c', 9, 6, 15, 9); line(g, '#0a0a0c', 15, 9, 13, 12); line(g, '#0a0a0c', 15, 9, 22, 7);
      Px(g, '#3a3834', 24, 10);
    } else if (variant === 2) {
      Px(g, '#4a4640', 12, 7); Px(g, '#4a4640', 20, 9); Px(g, '#3a3632', 16, 11); Px(g, '#54504a', 22, 6);
    } else if (variant === 3) {
      line(g, '#1e3a40', 8, 8, 24, 8); Px(g, '#2a5a62', 15, 8);
    }
    return o[0];
  }

  function ensureAssets() {

    if (BUILT) return;
    BUILT = true;
    [CT.METAL, CT.CONC, CT.HYDRO, CT.CARGO, CT.BUNKER, CT.ELEV, CT.PRIV, CT.SHOP].forEach(function (t) {
      TILES[t] = [makeTile(t, 0), makeTile(t, 1)];
    });
    WALLS.cyan = makeWall('#38d8f5');
    WALLS.amber = makeWall('#e8a840');
    WALLS.green = makeWall('#40d888');
    WALLS.plain = makeWall(null);

    PROPS.hydro_pod = makeHydroPod();
    PROPS.chiral_pillar = makeChiralPillar();
    PROPS.bench = makeBench();
    PROPS.kiosk = makeKiosk();
    PROPS.priv_door = makePrivDoor();
    PROPS.elevator = makeElevator();
    PROPS.crate_stack = makeCrates();
    PROPS.workbench = makeWorkbench();
    PROPS.server_rack = makeServerRack();
    PROPS.hearth = makeHearth();
    PROPS.conveyor = makeConveyor();
    PROPS.tools_crate = makeToolsCrate(false);
    PROPS.tools_crate_empty = makeToolsCrate(true);
    PROPS.broken_terminal = makeBrokenTerminal();
    PROPS.dusty_bench = makeDustyBench();
    PROPS.broken_crates = makeBrokenCrates();
    PROPS.rubble = makeRubble();
    PROPS.sealed_hatch = makeSealedHatch();
    TILES.ruin = [makeRuinTile(0), makeRuinTile(1), makeRuinTile(2), makeRuinTile(3)];
  }

  /* ---------------- 16-bit NPC Sprites & Portraits ---------------- */
  var ROLE_PAL = {
    quartermaster: { suit: '#2a3c58', trim: '#ffe066', skin: '#e8c0a0', hair: '#382a22', cap: '#1e2c40', badge: '#ffe066' },
    porter:        { suit: '#284a68', trim: '#58f0ff', skin: '#e2b898', hair: '#2a221e', cap: '#1c344a', badge: '#58f0ff' },
    engineer:      { suit: '#5a4a2a', trim: '#ffb84d', skin: '#d8aa88', hair: '#4a3220', cap: '#e6a83c', badge: '#58f0ff' },
    hydro:         { suit: '#244e44', trim: '#58e898', skin: '#ecc6a8', hair: '#24302a', cap: '#2e6a58', badge: '#78f8a8' },
    citizen:       { suit: '#4a3c54', trim: '#c8a8e8', skin: '#e6be9e', hair: '#5a3a28', cap: null,      badge: '#ffb85a' },
    researcher:    { suit: '#c8d6e2', trim: '#58f0ff', skin: '#e8c2a6', hair: '#222834', cap: null,      badge: '#58f0ff' },
    prepper:       { suit: '#483e36', trim: '#e8a454', skin: '#dfb290', hair: '#7c7874', cap: '#3a322c', badge: '#ffb85a' }
  };

  var NPC_SPR = {};
  var NPC_PORT = {};

  function buildNpcSprite(role, frame) {
    var p = ROLE_PAL[role] || ROLE_PAL.porter;
    var o = cv(18, 28), g = o[1];
    var step = frame === 1 ? 1 : 0;
    // Boots
    R(g, '#05070b', 5, 22 - step, 3, 5);
    R(g, '#05070b', 10, 22 + step, 3, 5);
    R(g, '#222832', 6, 23 - step, 2, 3);
    R(g, '#222832', 10, 23 + step, 2, 3);
    // Legs / torso
    R(g, '#05070b', 4, 11, 10, 12);
    R(g, p.suit, 5, 12, 8, 10);
    // Shoulder trim / vest accent
    R(g, p.trim, 5, 13, 8, 2);
    R(g, p.badge, 8, 16, 2, 2);
    // Arms
    R(g, '#05070b', 2, 12 + step, 3, 7);
    R(g, p.suit, 3, 13 + step, 2, 5);
    R(g, '#05070b', 13, 12 - step, 3, 7);
    R(g, p.suit, 13, 13 - step, 2, 5);
    // Head
    R(g, '#05070b', 5, 3, 8, 9);
    R(g, p.skin, 6, 5, 6, 6);
    R(g, p.hair, 6, 4, 6, 2);
    if (p.cap) {
      R(g, '#05070b', 4, 2, 10, 4);
      R(g, p.cap, 5, 3, 8, 2);
      R(g, p.trim, 7, 3, 4, 1);
    }
    // Eyes
    Px(g, '#0b0e14', 7, 8);
    Px(g, '#0b0e14', 10, 8);
    return o[0];
  }

  function buildNpcPortrait(role) {
    var p = ROLE_PAL[role] || ROLE_PAL.porter;
    var o = cv(32, 32), g = o[1];
    R(g, '#0d1522', 0, 0, 32, 32);
    // Subtle scanline backdrop
    for (var y = 0; y < 32; y += 2) {
      R(g, 'rgba(88,240,255,0.06)', 0, y, 32, 1);
    }
    // Shoulders
    R(g, '#05070b', 4, 21, 24, 11);
    R(g, p.suit, 6, 22, 20, 10);
    R(g, p.trim, 6, 23, 20, 2);
    R(g, p.badge, 14, 26, 4, 3);
    // Neck & head
    R(g, '#05070b', 12, 18, 8, 5);
    R(g, p.skin, 13, 19, 6, 4);
    R(g, '#05070b', 8, 5, 16, 15);
    R(g, p.skin, 10, 8, 12, 11);
    R(g, p.hair, 9, 6, 14, 4);
    if (p.cap) {
      R(g, '#05070b', 7, 3, 18, 6);
      R(g, p.cap, 8, 4, 16, 4);
      R(g, p.trim, 11, 5, 10, 1);
    }
    // Eyes & expression
    R(g, '#0a0e14', 12, 12, 2, 2);
    R(g, '#0a0e14', 18, 12, 2, 2);
    Px(g, '#ffffff', 12, 12);
    Px(g, '#ffffff', 18, 12);
    R(g, '#8a5a48', 14, 16, 4, 1);
    return o[0];
  }

  function getNpcSpr(role, frame) {
    if (!NPC_SPR[role]) NPC_SPR[role] = [buildNpcSprite(role, 0), buildNpcSprite(role, 1)];
    return NPC_SPR[role][frame & 1];
  }

  function getNpcPort(role) {
    if (!NPC_PORT[role]) NPC_PORT[role] = buildNpcPortrait(role);
    return NPC_PORT[role];
  }

  /* ---------------- Chiralium Exchange Shop ---------------- */
  var SHOP_ITEMS = [
    {
      id: 'blood',
      name: 'BLOOD PACK+',
      cost: 120,
      maxLv: 3,
      desc: 'FULL BLOOD HEAL + PERMANENT +20 MAX BLOOD (UP TO 160).'
    },
    {
      id: 'pcc',
      name: 'PCC CRATE',
      cost: 100,
      maxLv: 3,
      desc: 'REFILLS PCC/LADDERS + PERMANENT +2 MAX PCC (UP TO 14).'
    },
    {
      id: 'boots',
      name: 'CHIRAL BOOTS',
      cost: 220,
      maxLv: 1,
      desc: 'FASTER ON ROUGH TERRAIN & RIVERS + 35% LESS STAMINA DRAIN.'
    },
    {
      id: 'turbo',
      name: 'TURBO CELL',
      cost: 280,
      maxLv: 1,
      desc: '+18% TOP SPEED & HIGHER JUMP ON TRIKE & BRIDGES TRUCK.'
    },
    {
      id: 'scan',
      name: 'ODRA-SCAN+',
      cost: 250,
      maxLv: 1,
      desc: '+40% SCAN RADIUS FOR BTS, CARGO & MEMORY CHIPS.'
    },
    {
      id: 'coat',
      name: 'TIMEFALL COAT',
      cost: 150,
      maxLv: 0, // repeatable consumable
      desc: '3-MIN TIMEFALL SHIELD, STAMINA BUFF & CARGO REPAIR.'
    },
    {
      id: 'gift',
      name: 'STAR GIFT',
      cost: 180,
      maxLv: 0, // repeatable donation
      desc: 'DONATE CHIRAL MATS HERE FOR +250 LIKES TOWARD 5 STARS!'
    }
  ];

  /* ---------------- Facility Definitions (All 9) ---------------- */
  function buildGrid(w, h, baseTile) {
    var g = [];
    for (var y = 0; y < h; y++) {
      var row = [];
      for (var x = 0; x < w; x++) {
        row.push((x === 0 || y === 0 || x === w - 1 || y === h - 1) ? CT.WALL : baseTile);
      }
      g.push(row);
    }
    return g;
  }

  function fillRect(grid, x0, y0, w, h, t) {
    for (var y = y0; y < y0 + h; y++) {
      for (var x = x0; x < x0 + w; x++) {
        if (grid[y] && grid[y][x] != null) grid[y][x] = t;
      }
    }
  }

  function makeCityLayout(facId) {
    var isSouth = facId === 'south_knot';
    var W = 22, H = 18;
    var grid = buildGrid(W, H, CT.METAL);
    // Central Concourse Plaza
    fillRect(grid, 5, 4, 10, 10, CT.CONC);
    // Hydroponics Bay (East wing)
    fillRect(grid, 16, 4, 5, 11, CT.HYDRO);
    // Elevator pad (North-West)
    grid[2][3] = CT.ELEV; grid[2][4] = CT.ELEV; grid[3][3] = CT.ELEV; grid[3][4] = CT.ELEV;
    // Chiralium Exchange Kiosk floor (North-East)
    fillRect(grid, 13, 2, 4, 3, CT.SHOP);
    // Private Room Hatch pad (South-West)
    fillRect(grid, 2, 13, 3, 3, CT.PRIV);

    var props = [
      { kind: 'elevator', x: 3.5, y: 1.8, solid: true, interact: 'elev', label: 'SURFACE ELEVATOR' },
      { kind: 'kiosk', x: 15.0, y: 2.6, solid: true, interact: 'shop', label: 'CHIRALIUM EXCHANGE' },
      { kind: 'priv_door', x: 2.2, y: 14.5, solid: true, interact: 'priv', label: 'PRIVATE ROOM' },
      { kind: 'chiral_pillar', x: 7.0, y: 6.0, solid: true },
      { kind: 'chiral_pillar', x: 13.0, y: 6.0, solid: true },
      { kind: 'chiral_pillar', x: 7.0, y: 12.0, solid: true },
      { kind: 'chiral_pillar', x: 13.0, y: 12.0, solid: true },
      { kind: 'bench', x: 9.8, y: 9.0, solid: true },
      { kind: 'hydro_pod', x: 18.0, y: 5.5, solid: true },
      { kind: 'hydro_pod', x: 19.5, y: 8.5, solid: true },
      { kind: 'hydro_pod', x: 18.0, y: 11.5, solid: true },
      { kind: 'hydro_pod', x: 19.5, y: 13.5, solid: true },
      { kind: 'server_rack', x: 8.5, y: 1.8, solid: true },
      { kind: 'server_rack', x: 10.5, y: 1.8, solid: true },
      { kind: 'crate_stack', x: 3.0, y: 8.0, solid: true }
    ];

    var npcs = isSouth ? [
      {
        id: 'qm_south', name: 'QUARTERMASTER VEX', role: 'quartermaster', x: 14.2, y: 4.1, homeX: 14.2, homeY: 4.1, wander: false, opensShop: true,
        lines: function (ctx) {
          return [
            'WELCOME TO SOUTH KNOT EXCHANGE, SAM. CHIRALIUM SPENDS BETTER DOWN HERE THAN IN THE RAIN.',
            'WE HAVE ' + ctx.cg + ' CG ON YOUR CUFFLINKS. CHECK THE KIOSK FOR SUIT & TRUCK UPGRADES!'
          ];
        }
      },
      {
        id: 'porter_south', name: 'LEAD PORTER TAMSIN', role: 'porter', x: 9.5, y: 11.2, homeX: 9.5, homeY: 11.2, wander: true,
        lines: function (ctx) {
          return [
            ctx.stars >= 4
              ? 'SOUTH KNOT IS AT ' + ctx.stars + ' STARS BECAUSE OF YOU, SAM. EVEN THE KIDS KNOW YOUR ROUTE!'
              : 'THE SOUTHERN BT VALLEY BY MAMA LAB IS THICK TODAY. ODRA-SCAN+ HELPS SPOT THEM EARLY.',
            'THAT 89-PYLON ZIPLINE TRAIL CUT MY DELIVERY TIME IN HALF. KEEP ON KEEPING ON!'
          ];
        }
      },
      {
        id: 'hydro_south', name: 'BOTANIST LIO', role: 'hydro', x: 16.8, y: 8.2, homeX: 16.8, homeY: 8.2, wander: true,
        lines: function () {
          return [
            'CHIRAL-FILTERED MIST KEEPS OUR GREENS ALIVE 40 METERS UNDERGROUND.',
            'NOT A SINGLE DROP OF TIMEFALL GETS DOWN HERE. SMELL THAT FRESH MOSS!'
          ];
        }
      },
      {
        id: 'eng_south', name: 'GRID WARDEN DAX', role: 'engineer', x: 10.0, y: 4.5, homeX: 10.0, homeY: 4.5, wander: false,
        lines: function (ctx) {
          return [
            'ALL 8 HIGHWAY SECTIONS ARE PAVED AND HUMMING ON THE CHIRAL GRID.',
            ctx.hasTurbo
              ? 'I SEE YOU INSTALLED A TURBO CELL! THAT BRIDGES TRUCK MUST FLY DOWN THE SOUTH HIGHWAY.'
              : 'TRY A TURBO CELL FROM THE EXCHANGE IF YOU WANT EXTRA BOOST ON THE HIGHWAY.'
          ];
        }
      },
      {
        id: 'cit_south', name: 'RESIDENT NERA', role: 'citizen', x: 8.2, y: 9.6, homeX: 8.2, homeY: 9.6, wander: false,
        lines: function () {
          return [
            'WE STAY BELOW THE CRATER WALLS SO WE NEVER HAVE TO SEE THE RAIN.',
            'THANK YOU FOR KEEPING SOUTH KNOT CONNECTED TO LAKE KNOT, PORTER.'
          ];
        }
      }
    ] : [
      {
        id: 'qm_lake', name: 'QUARTERMASTER RENN', role: 'quartermaster', x: 14.2, y: 4.1, homeX: 14.2, homeY: 4.1, wander: false, opensShop: true,
        lines: function (ctx) {
          return [
            'LAKE KNOT CHIRALIUM EXCHANGE! TURN THOSE GOLDEN CRYSTALS INTO REAL FIELD GEAR.',
            'YOU ARE HOLDING ' + ctx.cg + ' CG. NEED CHIRAL BOOTS, A TURBO CELL, OR MORE BLOOD CAPACITY?'
          ];
        }
      },
      {
        id: 'porter_lake', name: 'PORTER MAREN', role: 'porter', x: 10.5, y: 11.4, homeX: 10.5, homeY: 11.4, wander: true,
        lines: function (ctx) {
          return [
            ctx.stars >= 3
              ? 'WORD AROUND THE CONCOURSE IS LAKE KNOT HIT ' + ctx.stars + ' STARS. LEGENDARY WORK, SAM!'
              : 'FIRST TIME DOWN IN THE UNDERGROUND CONCOURSE? MUCH WARMER THAN THE DOCKS UP TOP.',
            'THE PAVED HIGHWAY SOUTH TO DISTRO IS SMOOTH AS GLASS NOW. GREAT FOR THE BRIDGES TRUCK.'
          ];
        }
      },
      {
        id: 'hydro_lake', name: 'HYDRO-TECH SOLA', role: 'hydro', x: 16.8, y: 8.0, homeX: 16.8, homeY: 8.0, wander: true,
        lines: function () {
          return [
            'THESE HYDROPONIC PODS FEED OVER TEN THOUSAND CITIZENS UNDER LAKE KNOT.',
            'EVERY CARGO RUN YOU COMPLETE BRINGS FRESH NUTRIENT PACKS FOR THE NEXT HARVEST.'
          ];
        }
      },
      {
        id: 'eng_lake', name: 'ENGINEER KAEL', role: 'engineer', x: 9.2, y: 4.4, homeX: 9.2, homeY: 4.4, wander: false,
        lines: function (ctx) {
          return [
            'CHIRAL VENTS ARE RUNNING AT 98% EFFICIENCY. AIR DOWN HERE IS CLEAN AND DRY.',
            ctx.hasBoots
              ? 'NICE CHIRAL BOOTS! THOSE WILL KEEP YOUR FOOTING SOLID ACROSS THE RIVERS.'
              : 'PICK UP CHIRAL BOOTS AT THE KIOSK IF THE ROCKY HILLS SLOW YOU DOWN.'
          ];
        }
      },
      {
        id: 'cit_lake', name: 'CITIZEN ORIN', role: 'citizen', x: 8.2, y: 9.6, homeX: 8.2, homeY: 9.6, wander: false,
        lines: function () {
          return [
            'MY BROTHER ALWAYS WONDERED WHAT THE SURFACE LOOKS LIKE BETWEEN TIMEFALL STORMS.',
            'STAY SAFE OUT THERE, SAM. YOUR PRIVATE ROOM HATCH IS RIGHT OVER IN THE SOUTH-WEST.'
          ];
        }
      }
    ];

    return {
      id: facId,
      title: isSouth ? 'SOUTH KNOT UNDERGROUND' : 'LAKE KNOT UNDERGROUND',
      kind: 'city',
      wallTheme: isSouth ? 'amber' : 'cyan',
      w: W, h: H, grid: grid, props: props, npcs: npcs,
      spawn: { x: 4.5, y: 4.0 },
      privReturn: { x: 4.2, y: 14.2 }
    };
  }

  function makeDistroLayout() {
    var W = 20, H = 16;
    var grid = buildGrid(W, H, CT.METAL);
    fillRect(grid, 4, 5, 12, 6, CT.CARGO);
    grid[2][3] = CT.ELEV; grid[2][4] = CT.ELEV; grid[3][3] = CT.ELEV; grid[3][4] = CT.ELEV;
    fillRect(grid, 13, 2, 4, 3, CT.SHOP);
    fillRect(grid, 2, 11, 3, 3, CT.PRIV);

    var props = [
      { kind: 'elevator', x: 3.5, y: 1.8, solid: true, interact: 'elev', label: 'SURFACE ELEVATOR' },
      { kind: 'kiosk', x: 15.0, y: 2.6, solid: true, interact: 'shop', label: 'CHIRALIUM QUARTERMASTER' },
      { kind: 'priv_door', x: 2.2, y: 12.5, solid: true, interact: 'priv', label: 'PRIVATE ROOM' },
      { kind: 'conveyor', x: 7.5, y: 7.5, solid: true },
      { kind: 'conveyor', x: 9.5, y: 7.5, solid: true },
      { kind: 'conveyor', x: 11.5, y: 7.5, solid: true },
      { kind: 'crate_stack', x: 6.0, y: 12.0, solid: true },
      { kind: 'crate_stack', x: 8.5, y: 12.8, solid: true },
      { kind: 'workbench', x: 15.5, y: 11.5, solid: true },
      { kind: 'chiral_pillar', x: 16.5, y: 6.5, solid: true },
      { kind: 'server_rack', x: 9.5, y: 1.8, solid: true }
    ];

    var npcs = [
      {
        id: 'qm_distro', name: 'DEPOT MASTER HAL', role: 'quartermaster', x: 14.2, y: 4.1, homeX: 14.2, homeY: 4.1, wander: false, opensShop: true,
        lines: function (ctx) {
          return [
            'LAKE KNOT DISTRO DEPOT! WE STOCK HEAVY FIELD UPGRADES FOR CENTRAL REGION PORTERS.',
            'GOT ' + ctx.cg + ' CG READY TO SPEND? STEP UP TO THE COUNTER ANYTIME.'
          ];
        }
      },
      {
        id: 'mech_distro', name: 'MECHANIC RIKO', role: 'engineer', x: 13.8, y: 11.8, homeX: 13.8, homeY: 11.8, wander: false,
        lines: function (ctx) {
          return [
            'THAT BRIDGES CARGO TRUCK CAN HAUL 50 PACKAGES AND SHRUG OFF TIMEFALL RAIN.',
            ctx.hasTurbo
              ? 'YOUR TURBO CELL IS TUNED TO PERFECTION! TRY HITTING JUMP OVER THE CREEK BEDS.'
              : 'GRAB A TURBO CELL AT THE SHOP IF YOU WANT MORE KICK ON YOUR TRIKE OR TRUCK.'
          ];
        }
      },
      {
        id: 'log_distro', name: 'LOGISTICS LEAD VERA', role: 'researcher', x: 9.5, y: 5.5, homeX: 9.5, homeY: 5.5, wander: true,
        lines: function (ctx) {
          return [
            'CONVEYOR LANES ARE MOVING FAST — YOU HAVE LOGGED ' + ctx.dlv + ' DELIVERIES SO FAR!',
            'DISTRO STANDS AT ' + ctx.stars + ' STARS. KEEP THE CENTRAL CORRIDOR FLOWING!'
          ];
        }
      },
      {
        id: 'por_distro', name: 'RELAY PORTER JIN', role: 'porter', x: 7.5, y: 10.2, homeX: 7.5, homeY: 10.2, wander: true,
        lines: function () {
          return [
            'I RODE THE ZIPLINE TRAIL ALL THE WAY FROM THE ELDER HILL TO DISTRO WITHOUT TOUCHING DIRT.',
            'MULE CAMPS ARE ACTIVE SOUTH-EAST OF HERE, SO STOCK UP ON BLOOD PACKS BEFORE HEADING OUT.'
          ];
        }
      }
    ];

    return {
      id: 'lk_distro',
      title: 'LAKE KNOT DISTRO DEPOT',
      kind: 'distro',
      wallTheme: 'amber',
      w: W, h: H, grid: grid, props: props, npcs: npcs,
      spawn: { x: 4.5, y: 4.0 },
      privReturn: { x: 4.2, y: 12.2 }
    };
  }

  var PREPPER_META = {
    engineer: {
      title: "ENGINEER'S BUNKER",
      wallTheme: 'cyan',
      accentProp: 'workbench',
      extraProp: 'server_rack',
      hostName: 'THE ENGINEER',
      hostRole: 'engineer',
      guestName: 'PORTER FAYE',
      guestRole: 'porter',
      hostLines: function (ctx) {
        return [
          'WELCOME INSIDE, SAM! YOUR SPEED SKELETON SERVOS ARE HOLDING UP NICELY.',
          ctx.hasBoots
            ? 'PAIRED WITH CHIRAL BOOTS, NOTHING IN THE CENTRAL HILLS CAN SLOW YOU DOWN.'
            : 'MY FABRICATOR TERMINAL OVER THERE CAN PRINT CHIRAL BOOTS & PCC CRATES FOR CG.'
        ];
      },
      guestLines: function (ctx) {
        return [
          'STOPPING BY TO CALIBRATE MY EXOSKELETON BEFORE HEADING UP THE ELDER RAMP.',
          'ENGINEER IS AT ' + ctx.stars + ' STARS — EVERYONE APPRECIATES YOUR HARD WORK!'
        ];
      }
    },
    elder: {
      title: "ELDER'S MOUNTAIN VAULT",
      wallTheme: 'amber',
      accentProp: 'hearth',
      extraProp: 'crate_stack',
      hostName: 'THE ELDER',
      hostRole: 'prepper',
      guestName: 'COURIER PIP',
      guestRole: 'porter',
      hostLines: function (ctx) {
        return [
          'AH, SAM! COME WARM UP BY THE THERMAL HEARTH. THAT HILL CLIMB IS NO JOKE.',
          ctx.stars >= 4
            ? 'WITH ' + ctx.stars + ' STARS BETWEEN US, THIS OLD VAULT FEELS PART OF THE WORLD AGAIN.'
            : 'I STILL REMEMBER WHEN ROADS STRETCHED COAST TO COAST. THANK YOU FOR PAVING THEM ANEW.'
        ];
      },
      guestLines: function () {
        return [
          'THE ZIPLINE RIGHT OUTSIDE THE VAULT SAVED MY KNEES TODAY!',
          'DO NOT FORGET THE CHIRALIUM FABRICATOR IF YOU NEED A TIMEFALL COAT.'
        ];
      }
    },
    craftsman: {
      title: "CRAFTSMAN'S WORKSHOP",
      wallTheme: 'amber',
      accentProp: 'workbench',
      extraProp: 'crate_stack',
      hostName: 'THE CRAFTSMAN',
      hostRole: 'prepper',
      guestName: 'APPRENTICE MOSS',
      guestRole: 'engineer',
      hostLines: function (ctx) {
        return [
          'GOOD TIMING, SAM. JUST FINISHED TEMPERING CHIRAL ALLOY FOR THE WESTERN CORRIDOR.',
          'WATCH THE MULE CAMP SOUTH OF MY BUNKER — ' + (ctx.hasOdra ? 'YOUR ODRA-SCAN+ WILL TAG THEM EARLY.' : 'UPGRADE TO ODRA-SCAN+ AT THE FABRICATOR!')
        ];
      },
      guestLines: function (ctx) {
        return [
          'WE ARE AT ' + ctx.stars + ' STARS! THE CRAFTSMAN SAYS YOUR DELIVERIES KEPT THE FORGE RUNNING.',
          'FEEL FREE TO USE THE PRIVATE ROOM HATCH IF YOU NEED TO REST.'
        ];
      }
    },
    junk: {
      title: 'JUNK SALVAGE DEN',
      wallTheme: 'amber',
      accentProp: 'workbench',
      extraProp: 'crate_stack',
      hostName: 'THE JUNK DEALER',
      hostRole: 'prepper',
      guestName: 'TINKERER KIRA',
      guestRole: 'engineer',
      hostLines: function () {
        return [
          'MIND THE SCRAP PILES! BEST PRE-STRANDING PARTS IN CENTRAL REGION RIGHT HERE.',
          'THE BT ZONE EAST OF MY BUNKER IS PACKED WITH CHIRAL CRYSTALS IF YOU NEED MORE CG.'
        ];
      },
      guestLines: function (ctx) {
        return [
          'THE JUNK DEALER TUNED THE FABRICATOR TO ACCEPT CHIRALIUM DIRECTLY FOR STAR GIFTS AND GEAR.',
          'JUNK DEN IS SITTING AT ' + ctx.stars + ' STARS. KEEP THE PARTS ROLLING IN!'
        ];
      }
    },
    mama: {
      title: "MAMA'S CHIRAL LAB",
      wallTheme: 'cyan',
      accentProp: 'server_rack',
      extraProp: 'hydro_pod',
      hostName: 'MAMA',
      hostRole: 'researcher',
      guestName: 'ANALYST COVE',
      guestRole: 'researcher',
      hostLines: function (ctx) {
        return [
          'THE CHIRAL NETWORK HARMONICS ARE SO MUCH STRONGER WITH YOU LINKING THESE FACILITIES.',
          ctx.hasOdra
            ? 'YOUR ODRA-SCAN+ ARRAY IS PICKING UP BT UMBILICAL SIGNATURES AT +40% RANGE!'
            : 'TRY THE ODRA-SCAN+ UPGRADE AT OUR TERMINAL TO EXPAND YOUR ODRADEK PULSE.'
        ];
      },
      guestLines: function (ctx) {
        return [
          'LAB CONNECTION LEVEL: ' + ctx.stars + ' STARS. WE ARE LOGGING EVERY MEMORY CHIP YOU FIND.',
          'REST UP IN THE PRIVATE ROOM BEFORE CROSSING TOWARD SOUTH KNOT.'
        ];
      }
    },
    ruined: {
      title: 'RUINED SHELTER OUTPOST',
      wallTheme: 'green',
      accentProp: 'hearth',
      extraProp: 'server_rack',
      hostName: 'THE SCOUT',
      hostRole: 'porter',
      guestName: 'STRAY PORTER ROOK',
      guestRole: 'citizen',
      hostLines: function () {
        return [
          'YOU MADE IT THROUGH THE NORTHERN BT ZONE! THIS OLD BUNKER STILL HOLDS OUT THE RAIN.',
          'WE WIRED UP A CHIRALIUM FABRICATOR AND PRIVATE ROOM HATCH FOR ANY PORTER WHO MAKES IT HERE.'
        ];
      },
      guestLines: function (ctx) {
        return [
          'OUTPOST RATING IS ' + ctx.stars + ' STARS. NEVER THOUGHT THIS RUIN WOULD FEEL LIKE HOME.',
          'STOCK UP ON BLOOD PACKS AND TIMEFALL COATS BEFORE HEADING BACK INTO THE FOG.'
        ];
      }
    }
  };

  function makePrepperLayout(facId) {
    var m = PREPPER_META[facId] || PREPPER_META.engineer;
    var W = 15, H = 13;
    var grid = buildGrid(W, H, CT.BUNKER);
    fillRect(grid, 4, 4, 7, 5, CT.CONC);
    grid[2][2] = CT.ELEV; grid[2][3] = CT.ELEV; grid[3][2] = CT.ELEV; grid[3][3] = CT.ELEV;
    fillRect(grid, 9, 2, 4, 3, CT.SHOP);
    fillRect(grid, 2, 9, 3, 2, CT.PRIV);

    var props = [
      { kind: 'elevator', x: 2.8, y: 1.8, solid: true, interact: 'elev', label: 'SURFACE ELEVATOR' },
      { kind: 'kiosk', x: 11.0, y: 2.6, solid: true, interact: 'shop', label: 'CHIRALIUM FABRICATOR' },
      { kind: 'priv_door', x: 2.2, y: 10.2, solid: true, interact: 'priv', label: 'PRIVATE ROOM' },
      { kind: m.accentProp, x: 7.2, y: 6.2, solid: true },
      { kind: m.extraProp, x: 11.8, y: 8.8, solid: true },
      { kind: 'bench', x: 8.0, y: 10.2, solid: true }
    ];

    var npcs = [
      {
        id: 'host_' + facId, name: m.hostName, role: m.hostRole, x: 6.2, y: 7.8, homeX: 6.2, homeY: 7.8, wander: false,
        lines: m.hostLines
      },
      {
        id: 'guest_' + facId, name: m.guestName, role: m.guestRole, x: 10.2, y: 7.0, homeX: 10.2, homeY: 7.0, wander: true,
        lines: m.guestLines
      }
    ];

    return {
      id: facId,
      title: m.title,
      kind: 'prepper',
      wallTheme: m.wallTheme,
      w: W, h: H, grid: grid, props: props, npcs: npcs,
      spawn: { x: 4.0, y: 3.8 },
      privReturn: { x: 4.2, y: 9.8 }
    };
  }

  /* v30: Ruined Shelter is abandoned — no NPCs, no shop, no Private Room.
     Just rubble, a dead terminal, a sealed hatch, the stairwell out, and the Craftsman's Tools crate. */
  function makeRuinedLayout() {
    var W = 15, H = 13;
    var grid = buildGrid(W, H, 'ruin');
    for (var y = 1; y < H - 1; y++) for (var x = 1; x < W - 1; x++) {
      var hv = hash(x, y, 31);
      grid[y][x] = hv > 0.78 ? 'ruin3' : hv > 0.52 ? 'ruin2' : hv > 0.26 ? 'ruin1' : 'ruin';
    }
    grid[2][2] = CT.ELEV; grid[2][3] = CT.ELEV; grid[3][2] = CT.ELEV; grid[3][3] = CT.ELEV;
    var props = [
      { kind: 'elevator', x: 2.8, y: 1.8, solid: true, interact: 'elev', label: 'STAIRWELL TO SURFACE' },
      { kind: 'broken_terminal', x: 11.0, y: 2.6, solid: true, interact: 'dead', label: 'DEAD TERMINAL (NO POWER)' },
      { kind: 'sealed_hatch', x: 2.4, y: 10.2, solid: false, interact: 'sealed', label: 'SEALED HATCH (JAMMED)' },
      { kind: 'tools_crate', x: 7.4, y: 6.2, solid: true, interact: 'tools', label: "CRAFTSMAN'S TOOLS" },
      { kind: 'dusty_bench', x: 11.6, y: 8.6, solid: true },
      { kind: 'broken_crates', x: 4.6, y: 7.6, solid: true },
      { kind: 'rubble', x: 9.6, y: 10.4, solid: true },
      { kind: 'rubble', x: 12.2, y: 5.2, solid: true },
      { kind: 'rubble', x: 5.6, y: 2.2, solid: false }
    ];
    return {
      id: 'ruined',
      title: 'ABANDONED RUINED SHELTER',
      kind: 'abandoned',
      wallTheme: 'plain',
      abandoned: true,
      w: W, h: H, grid: grid, props: props, npcs: [],
      spawn: { x: 4.0, y: 3.8 },
      privReturn: { x: 4.0, y: 3.8 }
    };
  }

  function buildFacility(facId) {
    if (facId === 'lake_knot' || facId === 'south_knot') return makeCityLayout(facId);
    if (facId === 'lk_distro') return makeDistroLayout();
    if (facId === 'ruined') return makeRuinedLayout();
    return makePrepperLayout(facId);
  }

  var FAC_IDS = ['lake_knot', 'ruined', 'engineer', 'elder', 'craftsman', 'lk_distro', 'junk', 'mama', 'south_knot'];

  /* ---------------- Runtime State ---------------- */
  var active = false;
  var cur = null;
  var player = { x: 4, y: 4, z: 0, vz: 0, face: 1, anim: 0, moving: false };
  var cam = { x: 4, y: 4 };
  var motes = [];
  var dlg = null;   // { npc, pages, page, chars }
  var shopOpen = false;
  var shopTab = 'buy'; // 'buy' | 'craft'
  var shopSel = 0;
  var shopMsg = '';
  var shopMsgT = 0;
  var nearTarget = null; // { type: 'npc'|'shop'|'priv'|'elev', label, obj, x, y }

  function initMotes(w, h) {
    motes = [];
    for (var i = 0; i < 22; i++) {
      motes.push({
        x: 1.5 + hash(i, 3, 7) * (w - 3),
        y: 1.5 + hash(i, 11, 13) * (h - 3),
        z: 0.4 + hash(i, 19, 23) * 2.0,
        sp: 0.25 + (i % 4) * 0.12,
        ph: i * 1.1
      });
    }
  }

  function enter(facId, fromPriv) {
    ensureAssets();
    cur = buildFacility(facId || 'lake_knot');
    active = true;
    var sp = fromPriv ? cur.privReturn : cur.spawn;
    player = { x: sp.x, y: sp.y, z: 0, vz: 0, face: 1, anim: 0, moving: false };
    cam = { x: player.x, y: player.y };
    dlg = null;
    shopOpen = false;
    shopTab = 'buy';
    shopSel = 0;
    shopMsg = '';
    shopMsgT = 0;
    nearTarget = null;
    // Init NPC runtime fields
    cur.npcs.forEach(function (n, idx) {
      n.face = idx % 2 ? -1 : 1;
      n.anim = 0;
      n.wait = 1.2 + idx * 0.6;
      n.tx = n.homeX;
      n.ty = n.homeY;
      n.moving = false;
    });
    initMotes(cur.w, cur.h);
    if (root.SND && root.SND.chime) root.SND.chime();
  }

  function exit() {
    active = false;
    dlg = null;
    shopOpen = false;
    nearTarget = null;
  }

  function isBlocked(x, y, rad) {
    if (!cur) return true;
    rad = rad || 0.26;
    var pts = [[x - rad, y - rad], [x + rad, y - rad], [x - rad, y + rad], [x + rad, y + rad]];
    for (var i = 0; i < pts.length; i++) {
      var tx = Math.floor(pts[i][0]), ty = Math.floor(pts[i][1]);
      if (tx < 1 || ty < 1 || tx >= cur.w - 1 || ty >= cur.h - 1) return true;
      var t = cur.grid[ty][tx];
      if (t === CT.VOID || t === CT.WALL) return true;
    }
    for (var j = 0; j < cur.props.length; j++) {
      var p = cur.props[j];
      if (!p.solid) continue;
      if (Math.hypot(x - p.x, y - p.y) < 0.72) return true;
    }
    return false;
  }

  function findNearTarget(ctx) {
    if (!cur) return null;
    var best = null, bd = 2.15;
    // Check props with interact
    for (var i = 0; i < cur.props.length; i++) {
      var p = cur.props[i];
      if (!p.interact) continue;
      var d = Math.hypot(player.x - p.x, player.y - p.y);
      if (d < bd) {
        bd = d;
        var lab = p.label;
        if (p.interact === 'tools' && toolsTaken(ctx)) lab = 'EMPTY TOOL CRATE';
        best = { type: p.interact, label: lab, obj: p, x: p.x, y: p.y };
      }
    }
    // Check NPCs
    for (var j = 0; j < cur.npcs.length; j++) {
      var n = cur.npcs[j];
      var d2 = Math.hypot(player.x - n.x, player.y - n.y);
      if (d2 < bd) {
        bd = d2;
        best = { type: 'npc', label: 'TALK: ' + n.name, obj: n, x: n.x, y: n.y };
      }
    }
    return best;
  }

  function openNpcDialogue(npc, ctx) {
    if (!npc) return;
    npc.face = player.x < npc.x ? -1 : 1;
    var qPages = (root.C1RPG && ctx && ctx.sv) ? root.C1RPG.handleNpcQuestTalk(ctx.sv, npc.id, ctx) : null;
    var pages = qPages || (typeof npc.lines === 'function' ? npc.lines(ctx) : (npc.lines || ['KEEP ON KEEPING ON, SAM!']));
    dlg = { npc: npc, pages: pages, page: 0, chars: 0 };
    if (root.SND && root.SND.sel) root.SND.sel();
  }

  function buyShopItem(idx, ctx) {
    var it = SHOP_ITEMS[idx];
    if (!it || !ctx) return false;
    if (!wsGearUnlocked()) {
      shopMsg = 'LOCKED: UNLOCK AT WAYSTATION WEST';
      shopMsgT = 2.4;
      if (root.SND && root.SND.blip) root.SND.blip(1);
      return false;
    }
    var up = ctx.getUpgrades();
    var lv = up[it.id] || 0;
    if (it.maxLv > 0 && lv >= it.maxLv) {
      // Special case: BLOOD PACK+ at max level still allows heal if blood < max
      if (it.id === 'blood' && ctx.blood < ctx.maxBlood) {
        // Allow refill purchase
      } else {
        shopMsg = 'ALREADY AT MAX LEVEL!';
        shopMsgT = 2.0;
        if (root.SND && root.SND.blip) root.SND.blip(1);
        return false;
      }
    }
    if (ctx.cg < it.cost) {
      shopMsg = 'NEED ' + it.cost + ' CG (HAVE ' + ctx.cg + ' CG)';
      shopMsgT = 2.0;
      if (root.SND && root.SND.blip) root.SND.blip(1);
      return false;
    }
    var resMsg = ctx.purchase(it.id, it.cost, cur.id);
    shopMsg = resMsg || ('PURCHASED ' + it.name + '!');
    shopMsgT = 2.6;
    if (root.SND && root.SND.chime) root.SND.chime();
    return true;
  }

  function toolsTaken(ctx) {
    var sv = ctx && ctx.sv;
    return !!(sv && ((sv.rpg && sv.rpg.toolsTaken) || sv.craftsmanTools));
  }

  function showToolDialogue(pages, role) {
    dlg = { npc: { name: "CRAFTSMAN'S TOOLS", role: role || 'ITEM' }, pages: pages, page: 0, chars: 0 };
  }

  function grabTools(ctx) {
    var SND = root.SND;
    if (toolsTaken(ctx)) {
      showToolDialogue(['EMPTY TOOL CRATE - ALREADY RETRIEVED.']);
      if (SND && SND.blip) SND.blip(1);
      return;
    }
    var sv = ctx && ctx.sv;
    var res = null;
    if (root.C1RPG && root.C1RPG.takeCraftsmanTools && sv) res = root.C1RPG.takeCraftsmanTools(sv, ctx);
    else if (sv) { sv.craftsmanTools = 1; }
    if (SND && SND.pickup) SND.pickup();
    if (SND && SND.chime) setTimeout(function () { SND.chime(); }, 180);
    var pages = ["RECOVERED THE CRAFTSMAN'S TOOLS! RETURN THEM TO THE CRAFTSMAN."];
    if (res && res.questActive === false) pages.push('THE CRAFTSMAN AT HIS BUNKER WILL WANT THESE BACK.');
    showToolDialogue(pages);
    if (ctx && ctx.save) ctx.save();
  }

  function update(dt, ctx) {
    if (!active || !cur) return;
    var IN = root.IN, UI = root.UI, SND = root.SND;
    if (shopMsgT > 0) shopMsgT = Math.max(0, shopMsgT - dt);

    // 1. Shop & Crafting UI active
    if (shopOpen) {
      var isCraft = shopTab === 'craft' && !!root.C1RPG;
      var listLen = isCraft ? root.C1RPG.CRAFT_ITEMS.length : SHOP_ITEMS.length;
      function doCraft(idx) {
        if (!root.C1RPG || !ctx || !ctx.sv) return false;
        var res = root.C1RPG.craftItem(ctx.sv, idx);
        shopMsg = res.msg; shopMsgT = 2.6;
        if (res.ok) { if (ctx.save) ctx.save(); if (SND && SND.chime) SND.chime(); }
        else if (SND && SND.blip) SND.blip(1);
        return res.ok;
      }
      if (IN.ed.skip || IN.ed.menu || IN.ed.map) {
        shopOpen = false;
        if (SND && SND.sel) SND.sel();
        return;
      }
      if (IN.ed.left || IN.ed.right) {
        shopTab = shopTab === 'buy' ? 'craft' : 'buy';
        shopSel = 0; shopMsgT = 0;
        if (SND && SND.sel) SND.sel();
      }
      if (IN.ed.up) { shopSel = (shopSel + listLen - 1) % listLen; if (SND && SND.sel) SND.sel(); }
      if (IN.ed.down) { shopSel = (shopSel + 1) % listLen; if (SND && SND.sel) SND.sel(); }
      if (IN.ed.grab || IN.ed.enter) { if (isCraft) doCraft(shopSel); else buyShopItem(shopSel, ctx); return; }
      if (IN.taps && IN.taps.length) {
        for (var ti = 0; ti < IN.taps.length; ti++) {
          var t = IN.taps[ti];
          // BUY / CRAFT header tabs
          if (UI.hit(t, 4, 2, 46, 15)) { shopTab = 'buy'; shopSel = 0; shopMsgT = 0; if (SND && SND.sel) SND.sel(); continue; }
          if (UI.hit(t, 53, 2, 54, 15)) { shopTab = 'craft'; shopSel = 0; shopMsgT = 0; if (SND && SND.sel) SND.sel(); continue; }
          // Item rows: y = 22 + i * 21, h = 19
          var handled = false;
          for (var si = 0; si < listLen; si++) {
            var ry = 22 + si * 21;
            if (UI.hit(t, 6, ry, 244, 19)) {
              if (shopSel === si) { if (isCraft) doCraft(si); else buyShopItem(si, ctx); }
              else { shopSel = si; if (SND && SND.sel) SND.sel(); }
              handled = true;
              break;
            }
          }
          if (handled) continue;
          // BUY / CRAFT button
          if (UI.hit(t, 8, 203, 146, 17)) { if (isCraft) doCraft(shopSel); else buyShopItem(shopSel, ctx); continue; }
          // CLOSE button
          if (UI.hit(t, 160, 203, 88, 17)) { shopOpen = false; if (SND && SND.sel) SND.sel(); continue; }
        }
      }
      return;
    }

    // 2. NPC Dialogue active
    if (dlg) {
      var curTxt = dlg.pages[dlg.page] || '';
      var done = dlg.chars >= curTxt.length;
      if (!done) dlg.chars = Math.min(curTxt.length, dlg.chars + dt * 52);
      var adv = !!(IN.ed.grab || IN.ed.enter || IN.ed.skip || (IN.taps && IN.taps.length > 0));
      if (adv) {
        if (!done) {
          dlg.chars = curTxt.length;
        } else if (dlg.page + 1 < dlg.pages.length) {
          dlg.page++;
          dlg.chars = 0;
          if (SND && SND.sel) SND.sel();
        } else {
          var openShopAfter = !!(dlg.npc && dlg.npc.opensShop);
          dlg = null;
          if (openShopAfter) {
            shopOpen = true;
            shopSel = 0;
          }
          if (SND && SND.sel) SND.sel();
        }
      }
      return;
    }

    // v34: Esc / Backspace / P / M leaves the underground city back to the surface (keyboard parity with the SURFACE button)
    if (IN.ed.skip || IN.ed.menu || IN.ed.map) { ctx.onExitSurface(); return; }

    // 3. Top-right SURFACE button tap check
    if (IN.taps && IN.taps.length) {
      for (var k = 0; k < IN.taps.length; k++) {
        if (UI.hit(IN.taps[k], 196, 2, 58, 15)) {
          ctx.onExitSurface();
          return;
        }
      }
    }

    // 4. Jump inside underground city!
    if (IN.ed.jump && player.z <= 0.01) {
      player.vz = ctx.skelOn ? 10.2 : 8.2;
      if (SND && SND.gthrow) SND.gthrow(); else if (SND && SND.blip) SND.blip(7);
    }
    if (player.z > 0 || player.vz > 0) {
      player.z += player.vz * dt;
      player.vz -= 26 * dt;
      if (player.z <= 0) {
        player.z = 0; player.vz = 0;
        if (SND && SND.blip) SND.blip(2);
      }
    }

    // 5. Walk movement (isometric 2:1 projection)
    var ax = IN.axis();
    var moving = !!(ax.x || ax.y);
    if (moving) {
      var wx = ax.x + ax.y, wy = ax.y - ax.x, l = Math.hypot(wx, wy) || 1;
      wx /= l; wy /= l;
      if (ax.x) player.face = ax.x > 0 ? 1 : -1;
      var sp = (ctx.jog ? 4.4 : 2.9) * (ctx.skelOn ? 1.22 : 1.0);
      var nx = player.x + wx * sp * dt, ny = player.y + wy * sp * dt;
      if (!isBlocked(nx, player.y)) player.x = nx;
      if (!isBlocked(player.x, ny)) player.y = ny;
      player.anim += dt * (ctx.jog ? 12 : 8);
    }
    player.moving = moving;

    // 6. Calm NPC wandering
    cur.npcs.forEach(function (n) {
      if (!n.wander) { n.moving = false; return; }
      if (n.wait > 0) {
        n.wait -= dt;
        n.moving = false;
        if (n.wait <= 0) {
          var ang = Math.random() * Math.PI * 2;
          var dist = 1.0 + Math.random() * 1.4;
          var cx = n.homeX + Math.cos(ang) * dist;
          var cy = n.homeY + Math.sin(ang) * dist;
          if (!isBlocked(cx, cy, 0.35)) { n.tx = cx; n.ty = cy; }
          else { n.tx = n.homeX; n.ty = n.homeY; }
        }
        return;
      }
      var dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
      if (d < 0.12) {
        n.moving = false;
        n.wait = 1.8 + Math.random() * 2.2;
      } else {
        var step = Math.min(d, dt * 1.05);
        var mx = n.x + (dx / d) * step, my = n.y + (dy / d) * step;
        if (!isBlocked(mx, my, 0.3) && Math.hypot(mx - player.x, my - player.y) > 0.75) {
          n.x = mx; n.y = my;
          n.face = (dx - dy) >= 0 ? 1 : -1;
          n.anim += dt * 5;
          n.moving = true;
        } else {
          n.moving = false;
          n.wait = 1.4;
        }
      }
    });

    // 7. Nearest interactive target
    nearTarget = findNearTarget(ctx);
    if (IN.ed.grab && nearTarget) {
      if (nearTarget.type === 'elev') {
        ctx.onExitSurface();
        return;
      } else if (nearTarget.type === 'priv') {
        ctx.onOpenPrivateRoom(cur.title + ' - ROOM');
        return;
      } else if (nearTarget.type === 'shop') {
        shopOpen = true;
        shopSel = 0;
        if (SND && SND.sel) SND.sel();
        return;
      } else if (nearTarget.type === 'npc') {
        openNpcDialogue(nearTarget.obj, ctx);
        return;
      } else if (nearTarget.type === 'tools') {
        grabTools(ctx);
        return;
      } else if (nearTarget.type === 'dead') {
        showToolDialogue(['THE TERMINAL IS DEAD. NO POWER HAS RUN THROUGH THIS SHELTER FOR YEARS.'], 'RUINED');
        if (SND && SND.blip) SND.blip(1);
        return;
      } else if (nearTarget.type === 'sealed') {
        showToolDialogue(['A SEALED HATCH, RUSTED SHUT. NOBODY HAS USED THIS ROOM IN A LONG TIME.'], 'RUINED');
        if (SND && SND.blip) SND.blip(1);
        return;
      }
    }

    // Smooth camera
    cam.x += (player.x - cam.x) * Math.min(1, dt * 7);
    cam.y += (player.y - cam.y) * Math.min(1, dt * 7);
  }

  /* ---------------- 16-bit Isometric Renderer ---------------- */
  function drawShopUI(g, ctx) {
    var UI = root.UI, FONT = root.FONT;
    var isCraft = shopTab === 'craft' && !!root.C1RPG && !!ctx.sv && !!ctx.sv.rpg;
    R(g, '#070a10', 0, 0, 256, 224);
    // Header with BUY | CRAFT tabs + CG / Mats
    R(g, '#0e1624', 0, 0, 256, 19);
    R(g, '#3a5470', 0, 19, 256, 1);
    R(g, '#05070b', 3, 1, 48, 17);
    R(g, !isCraft ? '#58f0ff' : '#2e4054', 4, 2, 46, 15);
    R(g, !isCraft ? '#103042' : '#0b121c', 5, 3, 44, 13);
    FONT.draw(g, 'BUY', 18, 6, !isCraft ? '#d8ffff' : '#7f93a8', '#05070b');
    R(g, '#05070b', 52, 1, 56, 17);
    R(g, isCraft ? '#ffe066' : '#2e4054', 53, 2, 54, 15);
    R(g, isCraft ? '#2c220c' : '#0b121c', 54, 3, 52, 13);
    FONT.draw(g, 'CRAFT', 65, 6, isCraft ? '#ffe89a' : '#7f93a8', '#05070b');
    var cgTxt = isCraft
      ? (ctx.cg + 'CG ' + ctx.sv.rpg.mats.core + 'CR ' + ctx.sv.rpg.mats.alloy + 'AL')
      : ('CG: ' + ctx.cg);
    FONT.draw(g, cgTxt, 252 - cgTxt.length * 6, 6, '#ffe89a', '#05070b');

    if (isCraft) {
      var list = root.C1RPG.CRAFT_ITEMS;
      var svR = ctx.sv.rpg;
      for (var ci = 0; ci < list.length; ci++) {
        var cIt = list[ci], cry = 22 + ci * 21, cSel = ci === shopSel;
        var owned = !!svR.owned[cIt.key];
        var eqp = svR.eq[cIt.slot] === cIt.id;
        var canC = !owned && ctx.cg >= cIt.cg && svR.mats.core >= cIt.core && svR.mats.alloy >= cIt.alloy;
        R(g, '#05070b', 5, cry - 1, 246, 20);
        R(g, cSel ? '#ffe066' : '#2a3a4e', 6, cry, 244, 18);
        R(g, cSel ? '#182838' : '#101824', 7, cry + 1, 242, 16);
        var cBadge = eqp ? ' (EQP)' : (owned ? ' (OWN)' : '');
        FONT.draw(g, (cSel ? '>' : ' ') + cIt.name + cBadge, 10, cry + 5, cSel ? '#ffffff' : (owned ? '#78d898' : '#c8d8e8'), '#05070b');
        var costStr = owned ? (eqp ? 'ACTIVE' : 'EQUIP') : (cIt.cg + 'G' + (cIt.core ? ' ' + cIt.core + 'C' : '') + (cIt.alloy ? ' ' + cIt.alloy + 'A' : ''));
        var costCol = owned ? '#58e898' : (canC ? '#ffe89a' : '#ff7868');
        FONT.draw(g, costStr, 246 - costStr.length * 6, cry + 5, costCol, '#05070b');
      }
      var sCraft = list[shopSel];
      UI.box(g, 6, 171, 244, 29, shopMsgT > 0 ? '#142a20' : '#0d1420');
      if (shopMsgT > 0) {
        FONT.center(g, shopMsg.slice(0, 39), 181, '#ffe89a', '#05070b');
      } else if (sCraft) {
        var cLines = FONT.wrap(sCraft.desc, 38).slice(0, 2);
        for (var cli = 0; cli < cLines.length; cli++) FONT.draw(g, cLines[cli], 12, 176 + cli * 10, '#a8e8ff', '#05070b');
      }
      var gearOK = wsGearUnlocked();
      if (!gearOK && shopMsgT <= 0) { FONT.center(g, 'CRAFT LOCKED - UNLOCK AT WAYSTATION WEST', 181, '#ffb45a', '#05070b'); }
      var sOwned = !!svR.owned[sCraft.key];
      var sCan = sOwned || (ctx.cg >= sCraft.cg && svR.mats.core >= sCraft.core && svR.mats.alloy >= sCraft.alloy);
      if (!gearOK) sCan = false;
      var cBtnLbl = !gearOK ? 'LOCKED' : sOwned ? 'EQUIP GEAR' : 'CRAFT & EQUIP';
      R(g, '#05070b', 7, 202, 148, 19);
      R(g, sCan ? '#ffe066' : '#3a4658', 8, 203, 146, 17);
      R(g, sCan ? '#2a2410' : '#131922', 9, 204, 144, 15);
      FONT.draw(g, cBtnLbl, 8 + Math.round((146 - cBtnLbl.length * 6) / 2), 208, sCan ? '#ffe89a' : '#6c7a8c', '#05070b');
      R(g, '#05070b', 159, 202, 90, 19);
      R(g, '#58f0ff', 160, 203, 88, 17);
      R(g, '#102430', 161, 204, 86, 15);
      FONT.draw(g, 'CLOSE', 160 + Math.round((88 - 30) / 2), 208, '#c8fff8', '#05070b');
      return;
    }

    var up = ctx.getUpgrades();
    for (var i = 0; i < SHOP_ITEMS.length; i++) {
      var it = SHOP_ITEMS[i];
      var ry = 22 + i * 21;
      var sel = i === shopSel;
      var lv = up[it.id] || 0;
      var isMax = it.maxLv > 0 && lv >= it.maxLv && !(it.id === 'blood' && ctx.blood < ctx.maxBlood);
      var canBuy = !isMax && ctx.cg >= it.cost;

      R(g, '#05070b', 5, ry - 1, 246, 20);
      R(g, sel ? '#ffe066' : '#2a3a4e', 6, ry, 244, 18);
      R(g, sel ? '#182838' : '#101824', 7, ry + 1, 242, 16);

      var badge = '';
      if (it.maxLv === 1) badge = lv >= 1 ? ' (ON)' : '';
      else if (it.maxLv > 1) badge = ' LV' + lv + '/' + it.maxLv;

      FONT.draw(g, (sel ? '>' : ' ') + it.name + badge, 10, ry + 5, sel ? '#ffffff' : (isMax ? '#78d898' : '#c8d8e8'), '#05070b');

      var priceStr = isMax ? 'MAXED' : (it.cost + ' CG');
      var priceCol = isMax ? '#58e898' : (canBuy ? '#ffe89a' : '#ff7868');
      FONT.draw(g, priceStr, 246 - priceStr.length * 6, ry + 5, priceCol, '#05070b');
    }

    // Description or confirmation banner
    var selItem = SHOP_ITEMS[shopSel];
    UI.box(g, 6, 171, 244, 29, shopMsgT > 0 ? '#142a20' : '#0d1420');
    if (shopMsgT > 0) {
      FONT.center(g, shopMsg.slice(0, 39), 181, '#ffe89a', '#05070b');
    } else if (selItem) {
      var lines = FONT.wrap(selItem.desc, 38).slice(0, 2);
      for (var li = 0; li < lines.length; li++) {
        FONT.draw(g, lines[li], 12, 176 + li * 10, '#a8e8ff', '#05070b');
      }
    }

    // Bottom buttons
    var selUp = up[selItem.id] || 0;
    var selMax = selItem.maxLv > 0 && selUp >= selItem.maxLv && !(selItem.id === 'blood' && ctx.blood < ctx.maxBlood);
    var buyOK = wsGearUnlocked();
    var buyLabel = !buyOK ? 'LOCKED' : selMax ? 'OWNED' : ('BUY (' + selItem.cost + ' CG)');
    var afford = buyOK && !selMax && ctx.cg >= selItem.cost;

    // BUY button
    R(g, '#05070b', 7, 202, 148, 19);
    R(g, afford ? '#ffe066' : '#3a4658', 8, 203, 146, 17);
    R(g, afford ? '#2a2410' : '#131922', 9, 204, 144, 15);
    FONT.draw(g, buyLabel, 8 + Math.round((146 - buyLabel.length * 6) / 2), 208, afford ? '#ffe89a' : '#6c7a8c', '#05070b');

    // CLOSE button
    R(g, '#05070b', 159, 202, 90, 19);
    R(g, '#58f0ff', 160, 203, 88, 17);
    R(g, '#102430', 161, 204, 86, 15);
    FONT.draw(g, 'CLOSE', 160 + Math.round((88 - 30) / 2), 208, '#c8fff8', '#05070b');
  }

  function drawDialogueUI(g, now) {
    var UI = root.UI, FONT = root.FONT;
    var y0 = 148, h = 72;
    UI.box(g, 4, y0, 248, h, '#0e1624');
    // Portrait frame
    UI.box(g, 9, y0 + 10, 38, 38, '#080c14');
    g.drawImage(getNpcPort(dlg.npc.role), 12, y0 + 13);
    // Speaker name
    FONT.draw(g, dlg.npc.name, 54, y0 + 7, '#ffe89a', '#05070b');
    var roleTag = dlg.npc.role.toUpperCase();
    FONT.draw(g, roleTag, 246 - roleTag.length * 6, y0 + 7, '#58f0ff', '#05070b');
    // Wrapped typewriter text
    var fullTxt = dlg.pages[dlg.page] || '';
    var lines = FONT.wrap(fullTxt, 31);
    var shown = Math.floor(dlg.chars), acc = 0;
    for (var i = 0; i < Math.min(4, lines.length); i++) {
      var ln = lines[i];
      var vis = Math.max(0, Math.min(ln.length, shown - acc));
      acc += ln.length + 1;
      if (vis > 0) FONT.draw(g, ln.slice(0, vis), 54, y0 + 20 + i * 11, '#eaf4fc', '#05070b');
    }
    if (shown >= fullTxt.length && ((now * 3) | 0) % 2 === 0) {
      FONT.draw(g, dlg.page + 1 < dlg.pages.length ? 'NEXT >' : 'OK', 214, y0 + h - 13, '#9cf2ff', '#05070b');
    }
  }

  function render(g, now, ctx) {
    if (!active || !cur) return;
    g.imageSmoothingEnabled = false;
    var FONT = root.FONT, GFX = root.CR1GFX;

    if (shopOpen) {
      drawShopUI(g, ctx);
      return;
    }

    // Deep subterranean background
    R(g, '#070a10', 0, 0, 256, 224);

    var c0 = [(cam.x - cam.y) * 16, (cam.x + cam.y) * 8];
    var ox = Math.round(128 - c0[0]), oy = Math.round(118 - c0[1]);
    function P(x, y) {
      return [Math.round((x - y) * 16 + ox), Math.round((x + y) * 8 + oy)];
    }

    // 1. Floor tiles
    for (var ty = 0; ty < cur.h; ty++) {
      for (var tx = 0; tx < cur.w; tx++) {
        var t = cur.grid[ty][tx];
        if (t === CT.VOID || t === CT.WALL) continue;
        var q = P(tx + 0.5, ty + 0.5);
        if (q[0] < -20 || q[0] > 276 || q[1] < -12 || q[1] > 240) continue;
        if (typeof t === 'string' && t.indexOf('ruin') === 0) {
          var rv = t.length > 4 ? (+t.slice(4) || 0) : 0;
          g.drawImage(TILES.ruin[rv & 3], q[0] - 16, q[1] - 8);
          // Dim flickering emergency strip lights
          if (((tx * 7 + ty * 3) % 11) === 0) {
            var fl = Math.sin(now * 17 + tx * 2.3 + ty) > 0.55 ? 0.55 : (Math.sin(now * 5 + ty) > 0 ? 0.18 : 0.05);
            g.globalAlpha = fl;
            R(g, '#9ad8c8', q[0] - 3, q[1] - 1, 6, 2);
            g.globalAlpha = 1;
          }
          continue;
        }
        var sprArr = TILES[t] || TILES[CT.METAL];
        g.drawImage(sprArr[(tx + ty) & 1], q[0] - 16, q[1] - 8);
        // Subtle animated glow on Elevator pad
        if (t === CT.ELEV) {
          var pulse = 0.14 + 0.12 * Math.sin(now * 4);
          g.globalAlpha = pulse;
          poly(g, '#a8ffff', [[q[0], q[1] - 6], [q[0] + 12, q[1]], [q[0], q[1] + 6], [q[0] - 12, q[1]]]);
          g.globalAlpha = 1;
        }
      }
    }

    // 2. Depth-sorted entities: walls, props, NPCs, Sam
    var ents = [];
    var wallAccent = WALLS[cur.wallTheme] || WALLS.cyan;

    // Back/border walls (render north & west walls; south/east low trim so camera isn't blocked)
    for (var wy = 0; wy < cur.h; wy++) {
      for (var wx = 0; wx < cur.w; wx++) {
        if (cur.grid[wy][wx] !== CT.WALL) continue;
        var isFront = (wx === cur.w - 1 || wy === cur.h - 1);
        var wp = P(wx + 0.5, wy + 0.5);
        if (wp[0] < -24 || wp[0] > 280 || wp[1] < -28 || wp[1] > 260) continue;
        (function (sx, sy, front, accented) {
          ents.push({
            k: wx + wy + (front ? 0.1 : -0.2),
            f: function () {
              if (front) {
                // Low cutaway wall trim on south/east edges for clear isometric visibility
                poly(g, '#1c2636', [[sx, sy - 4], [sx + 16, sy + 4], [sx, sy + 12], [sx - 16, sy + 4]]);
                line(g, '#3e546e', sx, sy - 4, sx + 15, sy + 4);
                line(g, '#3e546e', sx, sy - 4, sx - 15, sy + 4);
              } else {
                g.drawImage(accented ? wallAccent : WALLS.plain, sx - 16, sy - 24);
              }
            }
          });
        })(wp[0], wp[1], isFront, ((wx + wy) % 3) === 0);
      }
    }

    // Props
    cur.props.forEach(function (pr) {
      var qp = P(pr.x, pr.y);
      var pk = pr.kind;
      if (pk === 'tools_crate' && toolsTaken(ctx)) pk = 'tools_crate_empty';
      var img = PROPS[pk];
      if (!img) return;
      ents.push({
        k: pr.x + pr.y,
        f: function () {
          g.drawImage(img, Math.round(qp[0] - img.width / 2), Math.round(qp[1] - img.height + 6));
          if (pr.kind === 'tools_crate' && !toolsTaken(ctx)) {
            var gp = 0.22 + 0.16 * Math.sin(now * 4);
            g.globalAlpha = gp;
            poly(g, '#ffe066', [[qp[0], qp[1] - 5], [qp[0] + 17, qp[1] + 3], [qp[0], qp[1] + 11], [qp[0] - 17, qp[1] + 3]]);
            g.globalAlpha = gp * 0.8;
            poly(g, '#58f0ff', [[qp[0], qp[1] - 2], [qp[0] + 10, qp[1] + 3], [qp[0], qp[1] + 8], [qp[0] - 10, qp[1] + 3]]);
            g.globalAlpha = 1;
          }
          // Animated package on conveyor
          if (pr.kind === 'conveyor') {
            var off = ((now * 8) % 12) - 6;
            R(g, '#05070b', qp[0] + Math.round(off) - 3, qp[1] - 6, 7, 5);
            R(g, '#58f0ff', qp[0] + Math.round(off) - 2, qp[1] - 5, 5, 3);
          }
          // Subtle floating label above interactive stations
          if (pr.interact) {
            var tag = pr.interact === 'elev' ? 'SURFACE' : pr.interact === 'shop' ? 'CG SHOP' : pr.interact === 'tools' ? (toolsTaken(ctx) ? 'EMPTY CRATE' : "CRAFTSMAN'S TOOLS") : pr.interact === 'dead' ? 'OFFLINE' : pr.interact === 'sealed' ? 'SEALED' : 'PRIV ROOM';
            var col = pr.interact === 'shop' ? '#ffe89a' : pr.interact === 'priv' ? '#ffb85a' : (pr.interact === 'dead' || pr.interact === 'sealed') ? '#8a8478' : pr.interact === 'tools' ? '#ffe066' : '#7ff6ea';
            var ly = qp[1] - img.height - 2 + Math.round(Math.sin(now * 3) * 1);
            var lx = Math.round(qp[0] - tag.length * 3);
            lx = Math.max(2, Math.min(254 - tag.length * 6, lx));
            FONT.draw(g, tag, lx, ly, col, '#05070b');
          }
        }
      });
    });

    // NPCs
    cur.npcs.forEach(function (n) {
      var np = P(n.x, n.y);
      var fr = n.moving ? (Math.floor(n.anim) & 1) : 0;
      var spr = getNpcSpr(n.role, fr);
      ents.push({
        k: n.x + n.y,
        f: function () {
          // Drop shadow
          g.fillStyle = 'rgba(5,7,11,0.55)';
          g.fillRect(np[0] - 5, np[1], 10, 3);
          g.save();
          if (n.face < 0) {
            g.translate(np[0], 0);
            g.scale(-1, 1);
            g.drawImage(spr, -9, np[1] - 25);
          } else {
            g.drawImage(spr, np[0] - 9, np[1] - 25);
          }
          g.restore();
          // v26 RPG Quest marker ([!] avail gold, [?] ready cyan)
          var qSt = (root.C1RPG && ctx && ctx.sv) ? root.C1RPG.getNpcQuestStatus(ctx.sv, n.id) : null;
          if (qSt && (qSt.kind === 'avail' || qSt.kind === 'ready')) {
            var qy = np[1] - 37 + Math.round(Math.sin(now * 6) * 1.5);
            var qCol = qSt.kind === 'ready' ? '#58f0ff' : '#ffe066';
            R(g, '#05070b', np[0] - 6, qy - 1, 13, 11);
            R(g, qCol, np[0] - 5, qy, 11, 9);
            R(g, '#101824', np[0] - 4, qy + 1, 9, 7);
            FONT.draw(g, qSt.kind === 'ready' ? '?' : '!', np[0] - 2, qy + 1, qCol, '#05070b');
          }
          // Speech bubble indicator when nearby
          if (nearTarget && nearTarget.obj === n && !(qSt && (qSt.kind === 'avail' || qSt.kind === 'ready'))) {
            var by = np[1] - 35 + Math.round(Math.sin(now * 6));
            R(g, '#05070b', np[0] - 8, by, 16, 9);
            R(g, '#ffe89a', np[0] - 7, by + 1, 14, 7);
            R(g, '#101a28', np[0] - 6, by + 2, 12, 5);
            R(g, '#ffffff', np[0] - 4, by + 4, 2, 2);
            R(g, '#ffffff', np[0] - 1, by + 4, 2, 2);
            R(g, '#ffffff', np[0] + 2, by + 4, 2, 2);
          }
        }
      });
    });

    // Sam (uses the exact 16-bit Sam renderer!)
    ents.push({
      k: player.x + player.y + 0.01,
      f: function () {
        var samProxy = {
          x: player.x, y: player.y, z: player.z, vz: player.vz,
          face: player.face, anim: player.anim, moving: player.moving,
          mounted: false, veh: 'foot', crouch: false, silent: false
        };
        if (GFX && GFX.drawSam) {
          GFX.drawSam(g, P, samProxy, null, null, ctx.carryCount || 0, false, now, { skelOn: ctx.skelOn, skelKind: ctx.skelKind });
        }
      }
    });

    ents.sort(function (a, b) { return a.k - b.k; });
    for (var ei = 0; ei < ents.length; ei++) ents[ei].f();

    if (cur.abandoned) {
      g.globalAlpha = 0.22;
      R(g, '#020306', 0, 19, 256, 186);
      g.globalAlpha = 1;
    }

    // 3. Ambient floating chiral dust motes
    for (var mi = 0; mi < motes.length; mi++) {
      var m = motes[mi];
      var mp = P(m.x, m.y);
      var my = mp[1] - Math.round((m.z + Math.sin(now * m.sp + m.ph) * 0.35) * 14);
      if (mp[0] >= 2 && mp[0] < 254 && my >= 20 && my < 206) {
        g.fillStyle = (mi % 3 === 0) ? 'rgba(255,224,102,0.55)' : 'rgba(88,240,255,0.5)';
        g.fillRect(mp[0], my, 1, 1);
      }
    }

    // 4. Top HUD Bar (City Name + CG + SURFACE exit button)
    R(g, '#090e16', 0, 0, 256, 18);
    R(g, '#2e445c', 0, 18, 256, 1);
    FONT.draw(g, cur.title.slice(0, 30), 5, 5, '#9cf2ff', '#05070b');
    var cgHud = ctx.cg + 'CG';
    FONT.draw(g, cgHud, 192 - cgHud.length * 6, 5, '#ffe89a', '#05070b');
    // Tap-friendly SURFACE button
    R(g, '#05070b', 195, 1, 60, 16);
    R(g, '#58f0ff', 196, 2, 58, 14);
    R(g, '#102a38', 197, 3, 56, 12);
    FONT.draw(g, 'SURFACE', 204, 6, '#d8ffff', '#05070b');

    // 5. Dialogue Box OR Bottom Prompt Bar
    if (dlg) {
      drawDialogueUI(g, now);
    } else {
      R(g, '#090e16', 0, 206, 256, 18);
      R(g, '#2e445c', 0, 205, 256, 1);
      var promptTxt = nearTarget
        ? ('GRAB: ' + nearTarget.label)
        : (cur.abandoned ? 'WALK: D-PAD  GRAB: SEARCH  JUMP: HOP' : 'WALK: D-PAD  GRAB: TALK/SHOP  JUMP: HOP');
      FONT.draw(g, promptTxt.slice(0, 41), 6, 211, nearTarget ? '#ffe89a' : '#8ea8c2', '#05070b');
    }
  }

  root.C1CITY = {
    FAC_IDS: FAC_IDS,
    SHOP_ITEMS: SHOP_ITEMS,
    enter: enter,
    exit: exit,
    isActive: function () { return active; },
    update: update,
    render: render,
    openShop: function (tab) { if (active) { dlg = null; shopOpen = true; shopTab = (tab === 'craft') ? 'craft' : 'buy'; shopSel = 0; } },
    closeShop: function () { shopOpen = false; },
    buyItem: buyShopItem,
    talkTo: function (idx, ctx) {
      if (!active || !cur || !cur.npcs[idx]) return false;
      openNpcDialogue(cur.npcs[idx], ctx);
      return true;
    },
    state: function () {
      return {
        active: active,
        facId: cur ? cur.id : null,
        title: cur ? cur.title : null,
        kind: cur ? cur.kind : null,
        w: cur ? cur.w : 0,
        h: cur ? cur.h : 0,
        player: player,
        npcCount: cur ? cur.npcs.length : 0,
        propCount: cur ? cur.props.length : 0,
        shopOpen: shopOpen,
        shopTab: shopTab,
        shopSel: shopSel,
        dlgOpen: !!dlg,
        dlgSpeaker: dlg && dlg.npc ? dlg.npc.name : null,
        nearTarget: nearTarget ? { type: nearTarget.type, label: nearTarget.label } : null
      };
    }
  };
})(window);
