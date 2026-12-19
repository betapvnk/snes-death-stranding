/* Central Region 1 v18 Exploration & Progression Data (16-bit Demake)
   Pure data + helpers: 5-Star facility connections & perks, 12 Memory Chips,
   3 Chiral Hot Springs, Terminal Standard Orders, Hologram Signs, Starter Ziplines. */
(function (root) {
  'use strict';

  var STAR_THRESH = [0, 120, 300, 550, 900]; // 1..5 stars per facility

  var FAC_IDS = [
    'lake_knot', 'ruined', 'engineer', 'elder', 'craftsman',
    'lk_distro', 'junk', 'mama', 'south_knot'
  ];

  var FAC_SHORT = {
    lake_knot: 'LAKE KNOT', ruined: 'RUINED SHLTR', engineer: 'ENGINEER',
    elder: 'THE ELDER', craftsman: 'CRAFTSMAN', lk_distro: 'LK DISTRO',
    junk: 'JUNK SHOP', mama: 'MAMA LAB', south_knot: 'SOUTH KNOT'
  };

  function starsFor(likes) {
    var v = likes || 0, s = 1;
    for (var i = 1; i < STAR_THRESH.length; i++) if (v >= STAR_THRESH[i]) s = i + 1;
    return s;
  }

  function nextStarLikes(likes) {
    var v = likes || 0;
    for (var i = 1; i < STAR_THRESH.length; i++) if (v < STAR_THRESH[i]) return STAR_THRESH[i];
    return STAR_THRESH[STAR_THRESH.length - 1];
  }

  function starStr(n) {
    var s = '';
    for (var i = 0; i < 5; i++) s += i < n ? '*' : '.';
    return s;
  }

  function totalEarnedStars(facLikes) {
    var fl = facLikes || {}, sum = 0;
    for (var i = 0; i < FAC_IDS.length; i++) sum += Math.max(0, starsFor(fl[FAC_IDS[i]] || 0) - 1);
    return sum;
  }

  var PERK_DEFS = [
    {
      id: 'speed',
      name: 'SPEED SKELETON',
      desc: '+25% FOOT SPEED & LESS STAM DRAIN',
      req: '5* EARNED OR ENGINEER 3*',
      check: function (fl, tot) { return tot >= 5 || starsFor(fl.engineer) >= 3; }
    },
    {
      id: 'rack',
      name: 'CARGO RACK+',
      desc: 'CARRY CAP 12 -> 20 PACKAGES',
      req: '10* EARNED OR CRAFTSMAN 3*',
      check: function (fl, tot) { return tot >= 10 || starsFor(fl.craftsman) >= 3; }
    },
    {
      id: 'cable',
      name: 'CHIRAL CABLE+',
      desc: 'ZIPLINE LINK RANGE 500M -> 750M',
      req: '15* EARNED OR MAMA LAB 3*',
      check: function (fl, tot) { return tot >= 15 || starsFor(fl.mama) >= 3; }
    },
    {
      id: 'pcc',
      name: 'PCC PACK+',
      desc: 'LADDER & ZIP STOCK 5 -> 8',
      req: '20* EARNED OR LK DISTRO 4*',
      check: function (fl, tot) { return tot >= 20 || starsFor(fl.lk_distro) >= 4; }
    }
  ];

  function perksOf(facLikes) {
    var fl = facLikes || {}, tot = totalEarnedStars(fl), res = { total: tot };
    for (var i = 0; i < PERK_DEFS.length; i++) {
      res[PERK_DEFS[i].id] = PERK_DEFS[i].check(fl, tot);
    }
    return res;
  }

  /* 12 Hidden Memory Chips placed in scenic exploration corners (normalized nx, ny) */
  var CHIPS = [
    { id: 'c01', title: 'CRATER GLASS',       hint: 'CRATER LAKE RIM',      nx: 0.48, ny: 0.23,
      lore: 'A melted shard of pre-stranding highway fused by the voidout. It hums faintly when the chiral tide rises.' },
    { id: 'c02', title: 'PIER MANIFEST',      hint: 'LAKE KNOT SHORE',      nx: 0.84, ny: 0.29,
      lore: 'Dockside cargo logs from the first westbound ferry. Half the crew signed their names with simple star marks.' },
    { id: 'c03', title: 'ASHEN BLUEPRINT',    hint: 'RUINED SHELTER',       nx: 0.30, ny: 0.35,
      lore: 'Sketches for an early automated weather dome abandoned after the first heavy timefall squalls rolled south.' },
    { id: 'c04', title: 'SERVO CALIBRATION',  hint: 'ENGINEER RIDGE',       nx: 0.69, ny: 0.36,
      lore: 'Hand-tuned torque tables for lightweight leg frames. Marginalia reads: keep the joints dry and the stride light.' },
    { id: 'c05', title: 'HIGHLAND TEA TIN',   hint: 'ELDER SUMMIT',         nx: 0.78, ny: 0.41,
      lore: 'Pressed leaves and a weathered postcard from before the cities went underground. The view still clears the mind.' },
    { id: 'c06', title: 'FORGE STAMP',        hint: 'CRAFTSMAN CANYON',     nx: 0.21, ny: 0.48,
      lore: 'A heavy alloy punch used to mark custom bola casings. Even rust refuses to touch its chiral-plated edge.' },
    { id: 'c07', title: 'WESTERN BORDER LOG', hint: 'WEST ROAD GATE',       nx: 0.14, ny: 0.56,
      lore: 'Relay timestamps from the last convoy to cross the western flats before the MULEs claimed the open plain.' },
    { id: 'c08', title: 'HIGHWAY SURVEY',     hint: 'DISTRO OVERLOOK',      nx: 0.66, ny: 0.54,
      lore: 'Auto-paver elevation charts drafted by Bridge engineers. Every paved meter saves a porter ten minutes in the rain.' },
    { id: 'c09', title: 'SALVAGE TAPE',       hint: 'JUNK SHOP YARD',       nx: 0.72, ny: 0.65,
      lore: 'A magnetic reel full of crackly workshop radio chatter and half-remembered synth melodies from an old arcade.' },
    { id: 'c10', title: 'MULE SENSOR CORE',   hint: 'SOUTHERN MULE CAMP',   nx: 0.69, ny: 0.79,
      lore: 'A stripped perimeter ping beacon. Its cargo-hunting loop still blinks softly, searching for stray parcels.' },
    { id: 'c11', title: 'CREEK WATER SAMPLE', hint: 'MAMA LAB RIVERBANK',   nx: 0.54, ny: 0.75,
      lore: 'Chiral density readings taken beside the laboratory falls. Clear cold water runs fastest where the stones sing.' },
    { id: 'c12', title: 'SOUTH KNOT BEACON',  hint: 'SOUTH KNOT PIER',      nx: 0.50, ny: 0.90,
      lore: 'Final relay chip from the southern terminus. A short note is etched inside: every strand starts with one step.' }
  ];

  /* 3 Hidden Steaming Chiral Hot Springs */
  var SPRINGS = [
    { id: 'sp_crater', name: 'CRATER SPRING',    nx: 0.43, ny: 0.29 },
    { id: 'sp_canyon', name: 'CANYON SPRING',    nx: 0.31, ny: 0.50 },
    { id: 'sp_falls',  name: 'WATERFALL SPRING', nx: 0.57, ny: 0.76 }
  ];

  /* Starter zipline pylons along Lake Knot -> Engineer corridor (spaced ~46 tiles apart, inside 50-tile base range) */
  var STARTER_ZIPS = [
    { x: 733, y: 543, starter: 1 },
    { x: 706, y: 581, starter: 1 },
    { x: 678, y: 619, starter: 1 }
  ];

  /* Hologram Sign definitions */
  var SIGNS = [
    { id: 'speed', label: 'SPEED UP', col: '#58f0ff', sub: '+SPEED BOOST' },
    { id: 'keep',  label: 'KEEP ON',  col: '#ffe066', sub: '+STAM & LIKE' },
    { id: 'bt',    label: 'BT AHEAD', col: '#c88cff', sub: 'WARNING SIGN' }
  ];

  /* Terminal Standard Orders: 3 curated jobs per facility */
  var ORDER_DESTS = {
    lake_knot:  ['engineer',  'elder',      'lk_distro'],
    ruined:     ['craftsman', 'lake_knot',  'engineer'],
    engineer:   ['elder',     'lk_distro',  'lake_knot'],
    elder:      ['engineer',  'lk_distro',  'craftsman'],
    craftsman:  ['lk_distro', 'ruined',     'junk'],
    lk_distro:  ['junk',      'mama',       'elder'],
    junk:       ['mama',      'south_knot', 'lk_distro'],
    mama:       ['south_knot','lk_distro',  'junk'],
    south_knot: ['mama',      'junk',       'lk_distro']
  };

  var HAUL_NAMES = [
    'ALLOY CRATES', 'CHIRAL RELAYS', 'POWER CELLS', 'MEDICAL KITS', 'RESIN DRUMS'
  ];
  var FRAG_NAMES = [
    'ANTIMATTER VIALS', 'GLASS OPTICS', 'CRYSTAL SENSORS', 'COLD SERUM'
  ];
  var TIME_NAMES = [
    'HOT RATIONS', 'URGENT VACCINE', 'EXPRESS CORE', 'PRIORITY MAIL'
  ];

  function hashIdx(s, m) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h) % m;
  }

  function ordersFor(fromId, LM) {
    var dests = ORDER_DESTS[fromId] || ['lake_knot', 'lk_distro', 'south_knot'];
    var fL = LM[fromId];
    var out = [];
    var specs = [
      { kind: 'haul',    tag: 'HAUL',    to: dests[0], title: HAUL_NAMES[hashIdx(fromId + 'h', HAUL_NAMES.length)], likes: 260, bonus: 0 },
      { kind: 'fragile', tag: 'FRAGILE', to: dests[1], title: FRAG_NAMES[hashIdx(fromId + 'f', FRAG_NAMES.length)], likes: 320, bonus: 110 },
      { kind: 'timed',   tag: 'TIMED',   to: dests[2], title: TIME_NAMES[hashIdx(fromId + 't', TIME_NAMES.length)], likes: 290, bonus: 150 }
    ];
    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i], tL = LM[sp.to];
      var dist = (fL && tL) ? Math.hypot(tL.x - fL.x, tL.y - fL.y) : 300;
      var tLim = sp.kind === 'timed' ? Math.max(75, Math.min(240, Math.round(dist * 0.42 + 40))) : 0;
      out.push({
        from: fromId, to: sp.to, kind: sp.kind, tag: sp.tag, title: sp.title,
        likes: sp.likes, bonus: sp.bonus, tLim: tLim, distM: Math.round(dist * 10)
      });
    }
    return out;
  }

  var api = {
    STAR_THRESH: STAR_THRESH,
    FAC_IDS: FAC_IDS,
    FAC_SHORT: FAC_SHORT,
    PERK_DEFS: PERK_DEFS,
    CHIPS: CHIPS,
    SPRINGS: SPRINGS,
    STARTER_ZIPS: STARTER_ZIPS,
    SIGNS: SIGNS,
    starsFor: starsFor,
    nextStarLikes: nextStarLikes,
    starStr: starStr,
    totalEarnedStars: totalEarnedStars,
    perksOf: perksOf,
    ordersFor: ordersFor
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CR1X = api;
})(typeof window !== 'undefined' ? window : globalThis);
