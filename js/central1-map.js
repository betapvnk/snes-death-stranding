/* SNES Death Stranding — Central Region 1 (test asset, not wired into the game yet)
   Top-down tile grid, north = up, rendered isometrically by the engine like Episode 2 (js/ep2.js).
   Coordinates: normalized (nx, ny) in 0..1 over the source image, converted to tiles by (nx*W, ny*H).
   Terrain is generated per tile on demand (deterministic), so the full map never has to live in memory.
   Tile ids match js/ep2.js where possible; 19..23 are new for Central Region 1. */
(function (root) {
  'use strict';

  var W = 752, H = 1552;          // portrait, W/H = 0.4845 (v27: ~22% tighter than 960x1984)
  var CHUNK = 16, CW = W / CHUNK, CH = H / CHUNK;   // 47 x 97 chunks
  var WALK_SPEED = 2.6;           // tiles/s, Sam normal walk in js/ep2.js
  var JOG_SPEED = 4.3;

  // Same ids as ep2.js T
  var T = { G: 0, RK: 1, SH: 2, DP: 3, MT: 4, FO: 5, TR: 6, TG: 7, PA: 8, CO: 9, BU: 10, TA: 11, SEA: 12, CR: 13, GAP: 14, LAD: 15, SA: 16, GZ: 17, CL: 18,
            VOID: 19, RIM: 20, HILL: 21, RAMP: 22, GATE: 23, BT: 24, PAD: 25 };
  var TNAME = {}; Object.keys(T).forEach(function (k) { TNAME[T[k]] = k; });
  // solid: deep water, mountain, trees, buildings, sea, gaps, gates, cliffs, void, crater rim
  var SOLID = []; [T.DP, T.MT, T.TR, T.BU, T.SEA, T.GAP, T.GZ, T.CL, T.VOID, T.RIM, T.GATE].forEach(function (t) { SOLID[t] = 1; });
  // speed multipliers, same as ep2.js plus hill
  var SPD = []; SPD[T.SH] = 0.6; SPD[T.RK] = 0.85; SPD[T.TA] = 0.55; SPD[T.TG] = 0.85; SPD[T.FO] = 0.9; SPD[T.CR] = 0.9; SPD[T.SA] = 0.9; SPD[T.HILL] = 0.85;

  // ---------- outline (normalized), traced from the user's image ----------
  // Clockwise from the top of the crater lobe. Bottom keeps the image's two-lobed tip with the cleft between.
  var OUTLINE = [
    [0.250, 0.004], [0.300, 0.002], [0.345, 0.008], [0.400, 0.022], [0.455, 0.032], [0.500, 0.046],
    [0.530, 0.060], [0.540, 0.078], [0.552, 0.092],            // crater rim, right side
    [0.575, 0.108], [0.600, 0.128], [0.625, 0.140], [0.650, 0.134], [0.675, 0.112], [0.700, 0.092], // notch bottom, up to peninsula
    [0.735, 0.086], [0.760, 0.096], [0.800, 0.112], [0.850, 0.128], [0.900, 0.152], [0.950, 0.178], [0.990, 0.200], // peninsula down-right
    [0.996, 0.260], [0.992, 0.330], [0.990, 0.400], [0.984, 0.465], [0.962, 0.500], [0.950, 0.530],
    [0.935, 0.590], [0.925, 0.640], [0.935, 0.690], [0.950, 0.725], [0.935, 0.755], [0.905, 0.780],
    [0.880, 0.810], [0.850, 0.845], [0.833, 0.875], [0.770, 0.895], [0.722, 0.910], [0.715, 0.925],
    [0.690, 0.935], [0.630, 0.942], [0.600, 0.952], [0.560, 0.962], [0.530, 0.968],   // right lobe, outer side
    [0.497, 0.975], [0.497, 0.972], [0.470, 0.960], [0.450, 0.940], [0.437, 0.930],   // right lobe inner -> cleft
    [0.415, 0.922], [0.400, 0.928],                                                  // cleft top
    [0.392, 0.940], [0.378, 0.950], [0.374, 0.972], [0.366, 0.980],                   // left lobe inner
    [0.350, 0.985], [0.312, 0.980], [0.280, 0.972], [0.256, 0.960], [0.250, 0.950],   // left lobe tip & outer
    [0.225, 0.935], [0.193, 0.928], [0.170, 0.920], [0.133, 0.910], [0.119, 0.890],
    [0.103, 0.870], [0.085, 0.850], [0.069, 0.820], [0.053, 0.790], [0.040, 0.760],
    [0.031, 0.740], [0.027, 0.710], [0.022, 0.670], [0.016, 0.630], [0.008, 0.560],
    [0.002, 0.510], [0.000, 0.450], [0.000, 0.380], [0.000, 0.300], [0.000, 0.240],
    [0.015, 0.210], [0.040, 0.180], [0.025, 0.155], [0.020, 0.140], [0.028, 0.110],
    [0.024, 0.075], [0.040, 0.058], [0.070, 0.042], [0.106, 0.028], [0.150, 0.016], [0.200, 0.008]
  ];

  function pointInPoly(px, py, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    var t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
    var qx = ax + t * dx - px, qy = ay + t * dy - py; return Math.sqrt(qx * qx + qy * qy);
  }
  function distPolyEdge(px, py, poly) {
    var d = 1e9;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var dd = distSeg(px, py, poly[j][0], poly[j][1], poly[i][0], poly[i][1]); if (dd < d) d = dd;
    }
    return d;
  }

  // ---------- crater lake ----------
  var LAKE = { cx: 0.29, cy: 0.115, rx: 0.16, ry: 0.075, rim: 0.052 };

  // ---------- landmarks ----------
  var LANDMARKS = [
    { id: 'lake_knot',    name: 'Lake Knot City',   kind: 'city',    nx: 0.77, ny: 0.265 },
    { id: 'ruined',       name: 'Ruined Shelter',   kind: 'prepper', nx: 0.32, ny: 0.365 },
    { id: 'engineer',     name: 'Engineer',         kind: 'prepper', nx: 0.66, ny: 0.365 },
    { id: 'elder',        name: 'The Elder',        kind: 'prepper', nx: 0.76, ny: 0.425, hill: true },
    { id: 'craftsman',    name: 'Craftsman',        kind: 'prepper', nx: 0.23, ny: 0.465 },
    { id: 'lk_distro',    name: 'Lake Knot Distro', kind: 'distro',  nx: 0.64, ny: 0.525, hill: true },
    { id: 'junk',         name: 'Junk Shop',        kind: 'prepper', nx: 0.70, ny: 0.64 },
    { id: 'mama',         name: "Mama's Lab",       kind: 'prepper', nx: 0.50, ny: 0.74 },
    { id: 'south_knot',   name: 'South Knot City',  kind: 'city',    nx: 0.49, ny: 0.88 }
  ];
  LANDMARKS.forEach(function (l) { l.x = Math.round(l.nx * W); l.y = Math.round(l.ny * H); l.r = l.kind === 'prepper' ? 5 : 8; });

  // ---------- brown hill / plateau (The Elder, Lake Knot Distro) ----------
  var HILL = { x0: 0.43, x1: 0.85, y0: 0.415, y1: 0.56 };

  // ---------- BT zones (normalized rects; Ruined Shelter zone is stepped) ----------
  var BT_ZONES = [
    { id: 'bt_ruined', name: 'Ruined Shelter BT zone', rects: [[0.20, 0.225, 0.56, 0.24], [0.13, 0.24, 0.56, 0.41]] },
    { id: 'bt_junk',   name: 'Junk Shop BT zone',      rects: [[0.68, 0.595, 0.90, 0.69]] },
    { id: 'bt_mama',   name: "Mama's Lab BT zone",     rects: [[0.13, 0.645, 0.49, 0.80]] }
  ];

  // ---------- roads ----------
  var ROAD_HALF = 4; // tiles; road ~8-9 tiles wide
  var ROADS = [
    { id: 'main', name: 'Main N-S road, Lake Knot to South Knot', pts: [
      [0.76, 0.29], [0.67, 0.36], [0.61, 0.39], [0.50, 0.405], [0.38, 0.42], [0.31, 0.44], [0.29, 0.49],
      [0.37, 0.505], [0.44, 0.55], [0.48, 0.585], [0.53, 0.595], [0.59, 0.615], [0.61, 0.66], [0.59, 0.71],
      [0.53, 0.75], [0.52, 0.82], [0.50, 0.855]] },
    { id: 'elder_spur', name: 'Spur onto the brown hill toward The Elder', pts: [[0.61, 0.39], [0.65, 0.45]] },
    { id: 'elder_ramp', name: 'Ramp / path across the hill to The Elder', ramp: true, pts: [[0.65, 0.45], [0.71, 0.435], [0.76, 0.425]] },
    { id: 'distro_spur', name: 'Spur to Lake Knot Distro', pts: [[0.51, 0.59], [0.63, 0.555]] },
    { id: 'west_branch', name: 'Branch west past the Craftsman', pts: [[0.29, 0.49], [0.11, 0.485]] },
    { id: 'west_edge', name: 'West-edge road (Region 2 exit, sealed)', pts: [[0.01, 0.30], [0.11, 0.37], [0.11, 0.485], [0.09, 0.63], [0.02, 0.635]] }
  ];
  // short access paths from road to each facility door (keeps every landmark reachable on a path)
  var ACCESS = [
    { id: 'acc_lake',   pts: [[0.77, 0.265], [0.765, 0.285]] },
    { id: 'acc_ruined', pts: [[0.32, 0.365], [0.32, 0.44]] },
    { id: 'acc_eng',    pts: [[0.66, 0.365], [0.645, 0.378]] },
    { id: 'acc_craft',  pts: [[0.23, 0.465], [0.29, 0.478]] },
    { id: 'acc_junk',   pts: [[0.70, 0.64], [0.605, 0.655]] },
    { id: 'acc_mama',   pts: [[0.50, 0.74], [0.535, 0.745]] },
    { id: 'acc_south',  pts: [[0.49, 0.88], [0.50, 0.856]] },
    { id: 'acc_distro', pts: [[0.64, 0.525], [0.632, 0.556]] }
  ];
  // sealed gates where the west-edge road meets the map boundary
  var GATES = [
    { id: 'gate_nw', name: 'Region 2 exit (north-west), sealed', nx: 0.012, ny: 0.30 },
    { id: 'gate_sw', name: 'Region 2 exit (south-west), sealed', nx: 0.022, ny: 0.635 }
  ];

  function toTiles(pts) { return pts.map(function (p) { return [p[0] * W, p[1] * H]; }); }
  var ROAD_T = ROADS.map(function (r) { return { r: r, pts: toTiles(r.pts) }; });
  var ACCESS_T = ACCESS.map(function (r) { return { r: r, pts: toTiles(r.pts) }; });

  function nearLine(x, y, pts, half) {
    for (var i = 1; i < pts.length; i++) if (distSeg(x, y, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) <= half) return true;
    return false;
  }

  // ---------- noise ----------
  function h2(x, y) { var n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + 0x9e3779b9; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  function vn(x, y, s) { var gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = h2(gx, gy), b = h2(gx + 1, gy), c = h2(gx, gy + 1), d = h2(gx + 1, gy + 1); return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy; }

  function insideNorm(nx, ny) { return pointInPoly(nx, ny, OUTLINE); }
  function edgeDistTiles(nx, ny) { // approximate distance to outline in tiles (x scaled)
    return distPolyEdge(nx, ny * H / W, OUTLINE.map(function (p) { return [p[0], p[1] * H / W]; })) * W;
  }
  var EDGE_SCALED = OUTLINE.map(function (p) { return [p[0], p[1] * H / W]; });
  function edgeDist(nx, ny) { return distPolyEdge(nx, ny * H / W, EDGE_SCALED) * W; }

  function lakeR(nx, ny) { var dx = (nx - LAKE.cx) / LAKE.rx, dy = (ny - LAKE.cy) / LAKE.ry; return Math.sqrt(dx * dx + dy * dy); }

  function inBT(nx, ny) {
    for (var z = 0; z < BT_ZONES.length; z++) { var rs = BT_ZONES[z].rects;
      for (var i = 0; i < rs.length; i++) { var r = rs[i]; if (nx >= r[0] && nx <= r[2] && ny >= r[1] && ny <= r[3]) return BT_ZONES[z].id; } }
    return null;
  }
  // brown plateau traced from the image (normalized polygon)
  var HILL_POLY = [[0.655, 0.400], [0.71, 0.404], [0.755, 0.412], [0.765, 0.425], [0.79, 0.428], [0.825, 0.442],
    [0.842, 0.465], [0.840, 0.495], [0.825, 0.520], [0.795, 0.540], [0.755, 0.553], [0.715, 0.556],
    [0.690, 0.548], [0.640, 0.550], [0.615, 0.535], [0.612, 0.515], [0.640, 0.506], [0.585, 0.500], [0.530, 0.496], [0.480, 0.490],
    [0.445, 0.478], [0.436, 0.466], [0.455, 0.452], [0.490, 0.443], [0.535, 0.434], [0.560, 0.426],
    [0.600, 0.424], [0.635, 0.418]];
  function inHill(nx, ny) { return pointInPoly(nx, ny, HILL_POLY); }


  // ---------- MULE camps (yellow/amber territory zones) ----------
  // Territory is metadata + overlay; ground tiles stay walkable. Ellipse in normalized coords.
  var MULE_CAMPS = [
    { id: 'mule_se', name: 'MULE Camp 1 (South-East)', note: 'the yellow area from the user image, between Junk Shop and South Knot City',
      cx: 0.706, cy: 0.760, rx: 0.087, ry: 0.036,
      posts: [[0.706, 0.760], [0.665, 0.752], [0.745, 0.752], [0.700, 0.785]],
      patrol: [[0.655, 0.760], [0.690, 0.738], [0.745, 0.742], [0.765, 0.762], [0.730, 0.783], [0.680, 0.780]] },
    { id: 'mule_craftsman_s', name: 'MULE Camp 2 (South of Craftsman)', note: 'the pale open flat south of the Craftsman, clear of the shelter and the west-edge road',
      cx: 0.225, cy: 0.566, rx: 0.088, ry: 0.040,
      posts: [[0.225, 0.566], [0.180, 0.555], [0.270, 0.558], [0.225, 0.590]],
      patrol: [[0.160, 0.566], [0.200, 0.540], [0.255, 0.540], [0.295, 0.566], [0.255, 0.592], [0.195, 0.592]] },
    { id: 'mule_corridor', name: 'MULE Camp 3 (Engineer-Craftsman Corridor)', note: 'open ground between the Ruined Shelter BT zone (north) and the brown hill (south)',
      cx: 0.435, cy: 0.4215, rx: 0.100, ry: 0.0085,
      posts: [[0.435, 0.4215], [0.380, 0.420], [0.490, 0.422]],
      patrol: [[0.350, 0.4215], [0.400, 0.417], [0.470, 0.417], [0.520, 0.4215], [0.470, 0.426], [0.395, 0.426]] }
  ];
  MULE_CAMPS.forEach(function (c) {
    c.x = Math.round(c.cx * W); c.y = Math.round(c.cy * H);
    c.postsTiles = c.posts.map(function (p) { return [Math.round(p[0] * W), Math.round(p[1] * H)]; });
    c.patrolTiles = c.patrol.map(function (p) { return [Math.round(p[0] * W), Math.round(p[1] * H)]; });
    c.bounds = { x0: Math.round((c.cx - c.rx) * W), x1: Math.round((c.cx + c.rx) * W), y0: Math.round((c.cy - c.ry) * H), y1: Math.round((c.cy + c.ry) * H) };
  });
  function inMule(nx, ny) {
    for (var i = 0; i < MULE_CAMPS.length; i++) { var c = MULE_CAMPS[i];
      var dx = (nx - c.cx) / c.rx, dy = (ny - c.cy) / c.ry; if (dx * dx + dy * dy <= 1) return c.id; }
    return null;
  }

  // ---------- Fast travel / Fragile Jump points ----------
  // category: 'facility' (Private Room terminal at Knots / Distro) or 'safehouse' (personal safehouse).
  var warpPoints = [];
  [['lake_knot', 'Lake Knot City - Private Room'], ['lk_distro', 'Lake Knot Distro - Private Room'], ['south_knot', 'South Knot City - Private Room']].forEach(function (f) {
    var l = LANDMARKS.filter(function (q) { return q.id === f[0]; })[0];
    warpPoints.push({ id: 'warp_' + l.id, name: f[1], category: 'facility', facility: l.id, x: l.x, y: l.y + l.r + 3 });
  });
  [
    { id: 'sh_ruined',  name: 'Safehouse: Ruined Shelter Edge',  nx: 0.585, ny: 0.330, near: 'northern BT zone / Ruined Shelter east edge' },
    { id: 'sh_west',    name: 'Safehouse: Western Junction',     nx: 0.165, ny: 0.515, near: 'Craftsman / western open junction' },
    { id: 'sh_elder',   name: 'Safehouse: Elder Hill Approach',  nx: 0.600, ny: 0.372, near: 'Engineer / Elder hill approach' },
    { id: 'sh_distro_s',name: 'Safehouse: Distro South Flats',   nx: 0.555, ny: 0.640, near: 'open stretch between Lake Knot Distro and Junk Shop' },
    { id: 'sh_mama',    name: 'Safehouse: Mama\'s Lab South',    nx: 0.470, ny: 0.822, near: "Mama's Lab / southern BT zone" }
  ].forEach(function (s) {
    warpPoints.push({ id: s.id, name: s.name, category: 'safehouse', near: s.near, nx: s.nx, ny: s.ny, x: Math.round(s.nx * W), y: Math.round(s.ny * H), pad: 3 });
  });
  warpPoints.forEach(function (w) { w.nx = +((w.x + 0.5) / W).toFixed(4); w.ny = +((w.y + 0.5) / H).toFixed(4); });
  function safehouseAt(x, y) {
    for (var i = 0; i < warpPoints.length; i++) { var w = warpPoints[i];
      if (w.category === 'safehouse' && Math.abs(x - w.x) <= w.pad && Math.abs(y - w.y) <= w.pad) return w; }
    return null;
  }

  function landmarkAt(x, y) {
    for (var i = 0; i < LANDMARKS.length; i++) { var l = LANDMARKS[i]; if (Math.abs(x - l.x) <= l.r && Math.abs(y - l.y) <= l.r) return l; }
    return null;
  }

  // getTile(x, y): tile id at integer tile coords. Order: void, rim band, lake, rim, buildings, roads, gates, hill, BT ground, base terrain.
  function getTile(x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return T.VOID;
    var nx = (x + 0.5) / W, ny = (y + 0.5) / H;
    if (!insideNorm(nx, ny)) return T.VOID;
    var ed = edgeDist(nx, ny);
    var lr = lakeR(nx, ny);
    if (lr < 1.0) return T.SEA;                       // crater lake water
    var lm = landmarkAt(x, y);
    var onRoad = false, onRamp = false;
    for (var i = 0; i < ROAD_T.length; i++) { if (nearLine(x + 0.5, y + 0.5, ROAD_T[i].pts, ROAD_HALF)) { if (ROAD_T[i].r.ramp) onRamp = true; else onRoad = true; } }
    for (var a = 0; a < ACCESS_T.length; a++) if (nearLine(x + 0.5, y + 0.5, ACCESS_T[a].pts, 2)) onRoad = true;
    if (lm) {
      // building footprint; the south-facing door row is left as path
      if (y === lm.y + lm.r && Math.abs(x - lm.x) <= 1) return T.PA;
      if (ed < 3) return T.CL;
      return T.BU;
    }
    for (var g = 0; g < GATES.length; g++) { var gt = GATES[g]; if (Math.hypot(x - gt.nx * W, y - gt.ny * H) <= 14 && onRoad && edgeDist(nx, ny) <= 22) return T.GATE; }
    if (onRoad) return T.PA;
    if (ed < 3) return T.CL;                          // cliff rim just inside the cut-out
    if (lr < 1.0 + LAKE.rim / LAKE.rx) return T.RIM;  // rocky crater rim (solid)
    if (onRamp) return T.RAMP;
    if (safehouseAt(x, y)) return T.PAD;           // personal safehouse pad (walkable)
    var hill = inHill(nx, ny);
    if (hill) {
      // plateau edge is a rocky slope band, walkable but slower; interior is hill ground
      return h2(x >> 1, y >> 1) > 0.93 ? T.RK : T.HILL;
    }
    var bt = inBT(nx, ny);
    var n = vn(x, y, 28) * 0.65 + vn(x, y, 9) * 0.35;
    if (bt) return n > 0.62 ? T.RK : T.BT;
    if (n > 0.70) return T.RK;
    if (n > 0.64 && h2(x, y) > 0.55) return T.FO;
    if (n < 0.30) return T.TG;
    return T.G;
  }


  /* ================= v15: terrain obstacles (rivers, ravines, boulder fields, scree) ================= */
  T.SC = 26; TNAME[T.SC] = 'SC';
  SOLID[T.MT] = 1;
  SPD[T.SC] = 0.72; SPD[T.RK] = 0.8;
  var RIVERS = [
    { id: 'north', w: 2.3, pts: [[0.00, 0.205], [0.10, 0.215], [0.22, 0.195], [0.34, 0.212], [0.46, 0.19], [0.58, 0.20], [0.66, 0.168]] },
    { id: 'west_mid', w: 2.1, pts: [[0.00, 0.565], [0.08, 0.585], [0.16, 0.625], [0.24, 0.66], [0.31, 0.70], [0.37, 0.745]] },
    { id: 'east_mid', w: 2.0, pts: [[0.86, 0.585], [0.80, 0.625], [0.78, 0.665], [0.83, 0.705], [0.90, 0.735]] },
    { id: 'south', w: 2.4, pts: [[0.06, 0.835], [0.15, 0.85], [0.24, 0.875], [0.32, 0.90], [0.355, 0.935]] },
    { id: 'se', w: 1.9, pts: [[0.62, 0.885], [0.70, 0.865], [0.79, 0.845], [0.86, 0.82]] }
  ];
  var RAVINES = [
    { id: 'r1', pts: [[0.40, 0.255], [0.45, 0.275], [0.50, 0.27], [0.55, 0.29]] },
    { id: 'r2', pts: [[0.16, 0.30], [0.19, 0.325], [0.20, 0.36]] },
    { id: 'r3', pts: [[0.30, 0.585], [0.35, 0.60], [0.40, 0.625], [0.43, 0.66]] },
    { id: 'r4', pts: [[0.70, 0.47], [0.74, 0.49], [0.78, 0.485], [0.81, 0.50]] },
    { id: 'r5', pts: [[0.58, 0.80], [0.62, 0.815], [0.66, 0.81], [0.70, 0.825]] },
    { id: 'r6', pts: [[0.40, 0.82], [0.43, 0.85], [0.42, 0.885]] }
  ];
  function tilesOf(list) { return list.map(function (r) { var p = toTiles(r.pts), L = 0, cum = [0];
      for (var i = 1; i < p.length; i++) { L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); cum.push(L); }
      return { id: r.id, w: r.w, pts: p, cum: cum, len: L }; }); }
  var RIVER_T = tilesOf(RIVERS), RAVINE_T = tilesOf(RAVINES);
  function nearPoly(x, y, pts, cum, maxD) {
    var bd = 1e9, bs = 0;
    for (var i = 1; i < pts.length; i++) {
      var ax = pts[i - 1][0], ay = pts[i - 1][1], dx = pts[i][0] - ax, dy = pts[i][1] - ay, l2 = dx * dx + dy * dy;
      var t = l2 ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
      var d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < bd) { bd = d; bs = cum[i - 1] + Math.sqrt(l2) * t; }
    }
    return bd <= maxD ? [bd, bs] : null;
  }
  function roadish(x, y) {
    for (var i = 0; i < ROAD_T.length; i++) if (nearLine(x + 0.5, y + 0.5, ROAD_T[i].pts, ROAD_HALF + 2)) return true;
    for (var a = 0; a < ACCESS_T.length; a++) if (nearLine(x + 0.5, y + 0.5, ACCESS_T[a].pts, 4)) return true;
    return false;
  }
  function prot(x, y) {
    for (var i = 0; i < LANDMARKS.length; i++) { var l = LANDMARKS[i]; if (Math.abs(x - l.x) <= l.r + 4 && Math.abs(y - l.y) <= l.r + 5) return true; }
    for (var j = 0; j < warpPoints.length; j++) { var w = warpPoints[j]; if (w.category === 'safehouse' && Math.abs(x - w.x) <= w.pad + 3 && Math.abs(y - w.y) <= w.pad + 3) return true; }
    return roadish(x, y);
  }
  function riverAt(x, y) {
    var px = x + 0.5, py = y + 0.5;
    for (var i = 0; i < RIVER_T.length; i++) { var rv = RIVER_T[i];
      var wob = (vn(px, py, 11) - 0.5) * 1.6;
      var n = nearPoly(px, py, rv.pts, rv.cum, rv.w + 3.2); if (!n) continue;
      var d = n[0] - wob, s = n[1];
      var ford = ((s + h2(i, 5) * 70) % 64) < 7;
      if (d < rv.w) return ford ? T.SH : T.DP;
      if (d < rv.w + 1.3) return T.SH;
    }
    return -1;
  }
  function ravineAt(x, y) {
    var px = x + 0.5, py = y + 0.5;
    for (var i = 0; i < RAVINE_T.length; i++) { var rv = RAVINE_T[i];
      var n = nearPoly(px, py, rv.pts, rv.cum, 2.2); if (!n) continue;
      var d = n[0] - (vn(px + 300, py, 7) - 0.5) * 0.8;
      if (d < 1.05) return T.GAP;
    }
    return -1;
  }
  function boulderAt(x, y) {
    var f = vn(x, y, 34) * 0.7 + vn(x + 500, y + 200, 13) * 0.3;
    if (f < 0.62) return -1;
    var c = h2(x >> 1, (y >> 1) + 77);
    if (f > 0.655 && c > 0.42) return T.MT;
    if (c > 0.25) return T.SC;
    return -1;
  }
  var baseTile = getTile;
  getTile = function (x, y) {
    var b = baseTile(x, y);
    if (b === T.VOID || b === T.SEA || b === T.BU || b === T.PA || b === T.RAMP || b === T.GATE || b === T.CL || b === T.RIM || b === T.PAD) return b;
    if (prot(x, y)) return b;
    var r = riverAt(x, y); if (r >= 0) return r;
    var v = ravineAt(x, y); if (v >= 0) return v;
    var bo = boulderAt(x, y); if (bo >= 0) return bo;
    return b;
  };
  function generateChunk(cx, cy) {
    var t = new Uint8Array(CHUNK * CHUNK);
    for (var ly = 0; ly < CHUNK; ly++) for (var lx = 0; lx < CHUNK; lx++) t[ly * CHUNK + lx] = getTile(cx * CHUNK + lx, cy * CHUNK + ly);
    return t;
  }
  function isWalkable(x, y) { var t = getTile(x, y); return !SOLID[t]; }
  function speedAt(x, y) { return SPD[getTile(x, y)] || 1; }

  function polylineLength(pts) { var L = 0, p = toTiles(pts); for (var i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }

  var api = {
    W: W, H: H, CHUNK: CHUNK, CW: CW, CH: CH, T: T, TNAME: TNAME, SOLID: SOLID, SPD: SPD,
    WALK_SPEED: WALK_SPEED, JOG_SPEED: JOG_SPEED,
    OUTLINE: OUTLINE, LAKE: LAKE, LANDMARKS: LANDMARKS, HILL: HILL, HILL_POLY: HILL_POLY, BT_ZONES: BT_ZONES, ROADS: ROADS, ACCESS: ACCESS, GATES: GATES,
    MULE_CAMPS: MULE_CAMPS, RIVERS: RIVERS, RAVINES: RAVINES, prot: prot, warpPoints: warpPoints,
    ROAD_HALF: ROAD_HALF,
    getTile: getTile, generateChunk: generateChunk, isWalkable: isWalkable, speedAt: speedAt,
    insideNorm: insideNorm, inBT: inBT, inMule: inMule, inHill: inHill, polylineLength: polylineLength
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CR1 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
