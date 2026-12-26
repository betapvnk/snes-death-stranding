/* Central Region 1 v26 - Full 16-bit SNES RPG System (window.C1RPG)
   All 5 RPG pillars:
   1. Porter Level & 5-Stat Skill Ranks (HAUL, TRAV, DOOMS, COMB, LINK)
   2. 6 Multi-step NPC Side Quests & Quest Log
   3. Swappable Equipment Loadout (Skeleton, Boots, Backpack Mod) & Crafting Bench
   4. 3 Iconic 16-bit BT Catcher Bosses (Tar Lion, Chiral Whale, Void Colossus)
   5. 6 Wandering Trail Porters & Dynamic Timefall Squall Weather */
(function (root) {
  'use strict';
  function wsUnlocked(){try{var v=localStorage.getItem("ds_waystation_unlocked");if(v==="true"||v==="1")return true;}catch(e){}return false;}

  var STAT_KEYS = ['haul', 'trav', 'dooms', 'comb', 'link'];
  var STAT_META = {
    haul:  { name: 'HAUL',  col: '#ffe066', desc: '+2 CARRY CAP / LV' },
    trav:  { name: 'TRAV',  col: '#58f0ff', desc: '+4% SPD & STAM / LV' },
    dooms: { name: 'DOOMS', col: '#c088ff', desc: 'BT SENSE & -6% DMG' },
    comb:  { name: 'COMB',  col: '#ff6e58', desc: '+10% WEP DMG / LV' },
    link:  { name: 'LINK',  col: '#68f0a8', desc: '+10% LIKES & CG / LV' }
  };

  /* ---- Equipment Definitions ---- */
  var GEAR = {
    skel: [
      { id: 'speed',   key: 'skel_speed',   name: 'SPEED SKEL',  short: 'SPEED',    col: '#58f0ff', desc: '+30% FOOT SPD & HIGH JUMP',        cost: null },
      { id: 'power',   key: 'skel_power',   name: 'POWER SKEL',  short: 'POWER',    col: '#ffe066', desc: '+12 CARRY CAP & +25% JUMP IMPACT', cost: { cg: 220, core: 0, alloy: 2 } },
      { id: 'terrain', key: 'skel_terrain', name: 'ALL-TERR SK', short: 'ALL-TERR', col: '#48f098', desc: 'NO RIVER/SCREE SLOW & STABILITY',  cost: { cg: 260, core: 1, alloy: 1 } }
    ],
    boots: [
      { id: 'standard', key: 'boots_standard', name: 'STD BOOTS',    short: 'STANDARD', col: '#aab8c8', desc: 'STANDARD BRIDGES PORTER BOOTS',    cost: null },
      { id: 'bridges',  key: 'boots_bridges',  name: 'BRIDGES BTS',  short: 'BRIDGES',  col: '#78c8f8', desc: '+15% STAMINA REGEN ON FOOT',       cost: { cg: 120, core: 0, alloy: 1 } },
      { id: 'chiral',   key: 'boots_chiral',   name: 'CHIRAL BOOTS', short: 'CHIRAL',   col: '#ffe066', desc: '+12% SPD & -35% STAMINA DRAIN',    cost: { cg: 200, core: 1, alloy: 0 } }
    ],
    pack: [
      { id: 'none',       key: 'pack_none',       name: 'NO MOD',       short: 'NONE',      col: '#7a8a9c', desc: 'STANDARD BRIDGES BACKPACK FRAME',  cost: null },
      { id: 'battery',    key: 'pack_battery',    name: 'BATTERY+',     short: 'BATTERY+',  col: '#58f0ff', desc: '+25% VEHICLE SPD & +20% STAM REG', cost: { cg: 180, core: 1, alloy: 1 } },
      { id: 'stabilizer', key: 'pack_stabilizer', name: 'STABILIZER',   short: 'STABILIZR', col: '#ffe066', desc: '+22% JUMP HANG & NO CARGO DROP',   cost: { cg: 200, core: 0, alloy: 2 } },
      { id: 'ammo',       key: 'pack_ammo',       name: 'AMMO POUCH',   short: 'AMMO+',     col: '#ff7858', desc: '+40% WEP DMG & +25% FIRE RATE',    cost: { cg: 240, core: 2, alloy: 0 } }
    ]
  };

  /* Craftable items list for Underground Chiralium Crafting Bench (7 items) */
  var CRAFT_ITEMS = [
    { slot: 'skel',  id: 'power',      key: 'skel_power',      name: 'POWER SKELETON',  cg: 220, core: 0, alloy: 2, desc: '+12 CARRY CAP & +25% JUMP IMPACT. GOLD STRUTS.' },
    { slot: 'skel',  id: 'terrain',    key: 'skel_terrain',    name: 'ALL-TERR SKEL',   cg: 260, core: 1, alloy: 1, desc: 'IGNORES RIVER/SCREE/SNOW SLOWDOWN. EMERALD STRUTS.' },
    { slot: 'boots', id: 'bridges',    key: 'boots_bridges',   name: 'BRIDGES BOOTS',   cg: 120, core: 0, alloy: 1, desc: 'REINFORCED SOLES: +15% STAMINA REGEN ON FOOT.' },
    { slot: 'boots', id: 'chiral',     key: 'boots_chiral',    name: 'CHIRAL BOOTS',    cg: 200, core: 1, alloy: 0, desc: 'GOLD-LINED: +12% FOOT SPD & -35% STAMINA DRAIN.' },
    { slot: 'pack',  id: 'battery',    key: 'pack_battery',    name: 'EXTRA BATTERY+',  cg: 180, core: 1, alloy: 1, desc: 'BACKPACK MOD: +25% VEHICLE SPD & +20% STAM REGEN.' },
    { slot: 'pack',  id: 'stabilizer', key: 'pack_stabilizer', name: 'STABILIZER PACK', cg: 200, core: 0, alloy: 2, desc: 'BACKPACK MOD: +22% JUMP HANG-TIME & ZERO DROP.' },
    { slot: 'pack',  id: 'ammo',       key: 'pack_ammo',       name: 'AMMO POUCH+',     cg: 240, core: 2, alloy: 0, desc: 'BACKPACK MOD: +40% HEMATIC/RIFLE DMG & FAST FIRE.' }
  ];

  /* ---- 6 Multi-Step NPC Side Quests ---- */
  var QUESTS = [
    {
      id: 'relic',
      title: 'LAKE KNOT RELIC',
      giverNpc: 'eng_lake',
      turnInNpc: 'eng_lake',
      fac: 'lake_knot',
      giverName: 'ENGINEER KAEL (LAKE KNOT)',
      objShort: 'GET RELIC AT RUINED BT ZONE',
      readyShort: 'RETURN RELIC TO KAEL (LK)',
      target: 1,
      marker: { nx: 0.34, ny: 0.34, label: 'RELIC' },
      rewardTxt: '+450CG, +1 CORE, +300L',
      rewards: { cg: 450, core: 1, alloy: 0, likes: 300, fac: 'lake_knot', xp: { dooms: 120, link: 90 } },
      dlgOffer: [
        'SAM! A PRE-STRANDING CHIRAL RELIC FELL INSIDE THE RUINED SHELTER BT ZONE.',
        'BRING IT BACK HERE AND I WILL PAY 450 CG PLUS A RARE CHIRAL CORE!'
      ],
      dlgActive: ['THE CHIRAL RELIC IS GLOWING GOLD INSIDE THE RUINED SHELTER BT ZONE. WATCH FOR GAZERS!'],
      dlgTurnIn: [
        'YOU ACTUALLY PULLED IT OUT OF THE TAR! THIS DATA WILL STABILIZE OUR GRID.',
        'HERE IS YOUR PAY: 450 CG, A CHIRAL CORE, AND 300 LIKES! KEEP ON KEEPING ON!'
      ],
      dlgDone: ['THAT CHIRAL RELIC YOU RECOVERED IS HUMMING AT PEAK RESONANCE, SAM!']
    },
    {
      id: 'medicine',
      title: "ELDER'S MEDICINE",
      giverNpc: 'log_distro',
      turnInNpc: 'host_elder',
      fac: 'lk_distro',
      giverName: 'VERA (LK DISTRO)',
      objShort: 'BRING MEDS TO ELDER BUNKER',
      readyShort: 'GIVE MEDS TO THE ELDER',
      target: 1,
      marker: { nx: 0.76, ny: 0.425, label: 'ELDER' },
      rewardTxt: '+350CG, ALL-TERR SKEL, +350L',
      rewards: { cg: 350, core: 0, alloy: 0, likes: 350, fac: 'elder', unlock: 'skel_terrain', equipSlot: 'skel', equipId: 'terrain', xp: { haul: 120, link: 90 } },
      dlgOffer: [
        'SAM, THE ELDER NEEDS THERMAL MEDICINE ON THE HIGHLAND RIDGE IMMEDIATELY.',
        'ENTER HIS UNDERGROUND BUNKER AND HAND IT OVER. HE WILL UNLOCK THE ALL-TERRAIN SKELETON!'
      ],
      dlgActive: ['HEAD UP THE BROWN HILL TO THE ELDER BUNKER AND TALK TO HIM INSIDE!'],
      dlgTurnIn: [
        'THERMAL MEDICINE! BLESS YOU, SAM. MY OLD BONES NEEDED THIS.',
        'TAKE MY ALL-TERRAIN SKELETON BLUEPRINT AND 350 CG. RIVERS AND SCREE CANNOT SLOW YOU NOW!'
      ],
      dlgDone: ['FEELING MUCH STRONGER THANKS TO THAT MEDICINE, SAM. HOW IS THE ALL-TERRAIN SKELETON?']
    },
    {
      id: 'craftsman_tools',
      title: "CRAFTSMAN'S TOOLS",
      giverNpc: 'host_craftsman',
      turnInNpc: 'host_craftsman',
      fac: 'craftsman',
      giverName: 'THE CRAFTSMAN',
      objShort: 'TOOLS IN RUINED SHELTER',
      readyShort: 'RETURN TOOLS TO CRAFTSMAN',
      target: 1,
      marker: { nx: 0.32, ny: 0.365, label: 'RUINED' },
      rewardTxt: '+400CG, +2 ALLOY, +300L',
      rewards: { cg: 400, core: 0, alloy: 2, likes: 300, fac: 'craftsman', xp: { haul: 90, link: 110 } },
      dlgOffer: [
        'SAM... I LOST MY CRAFTSMAN\'S TOOLS. I LEFT THEM IN THE RUINED SHELTER UP NORTH.',
        'IT IS ABANDONED NOW, BURIED IN THE DESTROYED MALL RUINS AND RINGED BY BTS. PLEASE BRING MY TOOLS BACK.'
      ],
      dlgActive: ['MY TOOLS ARE IN THE ABANDONED RUINED SHELTER, INSIDE THE DESTROYED MALL RUINS UP NORTH.'],
      dlgTurnIn: [
        'MY TOOLS! YOU FOUND THEM IN THAT ABANDONED SHELTER? THANK YOU, SAM.',
        'TAKE 400 CG, 2 MULE ALLOY AND MY THANKS. NOW I CAN CRAFT PROPERLY AGAIN!'
      ],
      dlgDone: ['WITH MY TOOLS BACK, THE WORKSHOP IS HUMMING AGAIN. KEEP ON KEEPING ON, SAM!']
    },
    {
      id: 'mule_raid',
      title: 'MULE CONVOY RAID',
      giverNpc: 'host_craftsman',
      turnInNpc: 'host_craftsman',
      fac: 'craftsman',
      giverName: 'THE CRAFTSMAN',
      objShort: 'KO 4 MULES IN CENTRAL REG',
      readyShort: 'REPORT TO THE CRAFTSMAN',
      target: 4,
      marker: { nx: 0.42, ny: 0.48, label: 'MULES' },
      rewardTxt: '+300CG, +3 ALLOY, POWER SKEL',
      rewards: { cg: 300, core: 0, alloy: 3, likes: 250, fac: 'craftsman', unlock: 'skel_power', equipSlot: 'skel', equipId: 'power', xp: { comb: 140, link: 80 } },
      dlgOffer: [
        'MULE RAIDERS HAVE BEEN SWIPING CONVOYS NEAR MY CANYON. USE YOUR STUN RIFLE OR HEMATIC BLASTS.',
        'KNOCK OUT 4 MULES AND REPORT BACK FOR 300 CG, 3 MULE ALLOY, AND MY POWER SKELETON!'
      ],
      dlgActive: ['KNOCK OUT 4 MULES WITH YOUR STUN RIFLE (WEP: KO) OR HEMATIC LAUNCHER, THEN COME BACK!'],
      dlgTurnIn: [
        'FOUR MULES DOWN! THE CANYON ROUTES ARE SAFE AGAIN.',
        'TAKE 300 CG, 3 MULE ALLOY, AND MY CUSTOM POWER SKELETON (+12 CARRY CAPACITY)!'
      ],
      dlgDone: ['THOSE MULES STILL THINK TWICE BEFORE CROSSING MY CANYON, SAM!']
    },
    {
      id: 'tar_lion',
      title: 'TAR LION BOUNTY',
      giverNpc: 'porter_south',
      turnInNpc: 'porter_south',
      fac: 'south_knot',
      giverName: 'TAMSIN (SOUTH KNOT)',
      objShort: 'HUNT TAR LION (NORTH BT)',
      readyShort: 'CLAIM BOUNTY AT SOUTH KNOT',
      target: 1,
      marker: { nx: 0.36, ny: 0.33, label: 'TAR LION' },
      rewardTxt: '+600CG, +2 CORES, +500L',
      rewards: { cg: 600, core: 2, alloy: 0, likes: 500, fac: 'south_knot', xp: { comb: 180, dooms: 120 } },
      dlgOffer: [
        'BOUNTY CONTRACT: A MASSIVE TAR LION CATCHER IS STALKING THE RUINED SHELTER BT ZONE.',
        'BRING IT DOWN WITH HEMATIC ROUNDS AND JUMP ITS TAR WAVES. PAYS 600 CG + 2 CHIRAL CORES!'
      ],
      dlgActive: ['TRACK THE TAR LION IN THE RUINED SHELTER BT ZONE (NORTHWEST). USE WEP: HEM AND JUMP ITS TAR RINGS!'],
      dlgTurnIn: [
        'THE TAR LION IS DISSOLVED?! YOU REALLY ARE A LEGENDARY PORTER, SAM!',
        'BOUNTY PAID: 600 CG, 2 CHIRAL CORES, AND 500 LIKES FROM SOUTH KNOT!'
      ],
      dlgDone: ['EVERY PORTER IN SOUTH KNOT IS STILL TALKING ABOUT HOW YOU BROUGHT DOWN THE TAR LION!']
    },
    {
      id: 'highway_supply',
      title: 'HIGHWAY SUPPLY',
      giverNpc: 'host_engineer',
      turnInNpc: 'host_engineer',
      fac: 'engineer',
      giverName: 'THE ENGINEER',
      objShort: 'TRADE WITH 2 TRAIL PORTERS',
      readyShort: 'REPORT TO THE ENGINEER',
      target: 2,
      marker: { nx: 0.61, ny: 0.39, label: 'PORTERS' },
      rewardTxt: '+250CG, STABILIZER PACK',
      rewards: { cg: 250, core: 0, alloy: 0, likes: 250, fac: 'engineer', unlock: 'pack_stabilizer', equipSlot: 'pack', equipId: 'stabilizer', xp: { trav: 130, link: 120 } },
      dlgOffer: [
        'FRIENDLY TRAIL PORTERS ARE PATROLLING THE PAVED HIGHWAYS NOW!',
        'WALK UP AND PRESS GRAB TO TRADE WITH 2 OF THEM, THEN REPORT BACK FOR MY STABILIZER PACK!'
      ],
      dlgActive: ['FIND 2 WANDERING TRAIL PORTERS ON THE PAVED HIGHWAYS AND PRESS GRAB TO TRADE!'],
      dlgTurnIn: [
        'PORTER MORALE IS THROUGH THE ROOF! NOTHING BEATS HELPING EACH OTHER ON THE ROAD.',
        'HERE IS 250 CG AND MY STABILIZER PACK FOR LONGER JUMPS AND ZERO CARGO DROPS!'
      ],
      dlgDone: ['THE HIGHWAY PORTERS KEEP SENDING LIKES YOUR WAY, SAM!']
    },
    {
      id: 'void_colossus',
      title: 'VOID COLOSSUS HUNT',
      giverNpc: 'host_mama',
      turnInNpc: 'host_mama',
      fac: 'mama',
      giverName: "MAMA (MAMA'S LAB)",
      objShort: 'DEFEAT VOID COLOSSUS (SOUTH)',
      readyShort: "RETURN TO MAMA'S LAB",
      target: 1,
      marker: { nx: 0.31, ny: 0.72, label: 'COLOSSUS' },
      rewardTxt: '+900CG, +3 CORES, AMMO+',
      rewards: { cg: 900, core: 3, alloy: 0, likes: 600, fac: 'mama', unlock: 'pack_ammo', equipSlot: 'pack', equipId: 'ammo', xp: { comb: 220, dooms: 160 } },
      dlgOffer: [
        'SAM, MY SENSORS ARE SPIKING! A TOWERING VOID COLOSSUS CATCHER EMERGED WEST OF MY LAB.',
        'DEFEAT IT AND I WILL REWARD YOU WITH 900 CG, 3 CHIRAL CORES, AND MY AMMO POUCH+ MOD!'
      ],
      dlgActive: ['THE VOID COLOSSUS ROAMS THE SOUTHERN BT ZONE WEST OF MAMA LAB. WATCH FOR ITS RADIAL TAR SLAM!'],
      dlgTurnIn: [
        'THE CHIRAL SPIKE VANISHED! THAT COLOSSUS COULD HAVE CAUSED A VOIDOUT.',
        'PLEASE TAKE 900 CG, 3 CHIRAL CORES, AND THE AMMO POUCH+ (+40% WEAPON DAMAGE)!'
      ],
      dlgDone: ['MY LAB SENSORS ARE FINALLY CALM AGAIN. THANK YOU FOR STOPPING THE VOID COLOSSUS, SAM.']
    }
  ];

  /* ---- 3 Iconic BT Catcher Boss Definitions ---- */
  var BOSS_DEFS = [
    {
      id: 'tar_lion',
      name: 'TAR LION',
      title: 'FERAL BT CATCHER',
      nx: 0.36, ny: 0.33,
      maxHp: 220,
      arenaR: 18,
      speed: 2.3,
      atkCd: 3.6,
      ringR: 4.8,
      dmg: 22,
      cg: 250, cores: 2,
      xpComb: 160, xpDooms: 100,
      col: '#ffe066', accent: '#ff5840'
    },
    {
      id: 'chiral_whale',
      name: 'CHIRAL WHALE',
      title: 'SPECTRAL BT CATCHER',
      nx: 0.77, ny: 0.64,
      maxHp: 300,
      arenaR: 19,
      speed: 1.9,
      atkCd: 4.0,
      ringR: 5.5,
      dmg: 26,
      cg: 350, cores: 2,
      xpComb: 200, xpDooms: 130,
      col: '#58f0ff', accent: '#a868ff'
    },
    {
      id: 'void_colossus',
      name: 'VOID COLOSSUS',
      title: 'APEX BT CATCHER',
      nx: 0.31, ny: 0.72,
      maxHp: 400,
      arenaR: 20,
      speed: 1.65,
      atkCd: 4.2,
      ringR: 6.2,
      dmg: 32,
      cg: 500, cores: 3,
      xpComb: 260, xpDooms: 180,
      col: '#ff6858', accent: '#ffe066'
    }
  ];

  var BOSS_RESPAWN_MS = 20 * 60 * 1000;

  /* ---- 6 Wandering Trail Porters on Paved Highways ---- */
  var PORTER_DEFS = [
    { id: 'tp1', name: 'PORTER KAI',  pts: [[0.76, 0.29], [0.67, 0.36], [0.61, 0.39]], line: 'KEEP ON KEEPING ON!' },
    { id: 'tp2', name: 'PORTER SORA', pts: [[0.61, 0.39], [0.50, 0.405], [0.38, 0.42]], line: 'CLEAR ROADS AHEAD!' },
    { id: 'tp3', name: 'PORTER MILO', pts: [[0.38, 0.42], [0.31, 0.44], [0.29, 0.49]], line: 'NICE ZIPLINES, SAM!' },
    { id: 'tp4', name: 'PORTER NINA', pts: [[0.37, 0.505], [0.44, 0.55], [0.53, 0.595]], line: 'HIGHWAY SMOOTH TODAY!' },
    { id: 'tp5', name: 'PORTER REX',  pts: [[0.53, 0.595], [0.61, 0.66], [0.59, 0.71]], line: 'STAY DRY OUT THERE!' },
    { id: 'tp6', name: 'PORTER LUNA', pts: [[0.59, 0.71], [0.53, 0.75], [0.50, 0.855]], line: 'LIKES FOR YOU, SAM!' }
  ];

  /* ---- Dynamic Timefall Weather Cycle ---- */
  var WEATHER_SEQ = [
    { id: 'clear',    label: 'CLEAR',    dur: 55, rain: 0,    col: '#7ff6ea' },
    { id: 'overcast', label: 'CLOUDS',   dur: 25, rain: 0.15, col: '#b8cadc' },
    { id: 'timefall', label: 'TIMEFALL', dur: 45, rain: 0.72, col: '#58c8ff' },
    { id: 'squall',   label: 'SQUALL!',  dur: 30, rain: 1.0,  col: '#ffe066' },
    { id: 'overcast', label: 'CLOUDS',   dur: 20, rain: 0.15, col: '#b8cadc' }
  ];

  /* ---- Runtime State ---- */
  var svRef = null;
  var bosses = [];
  var porters = [];
  var relicPos = { x: 326, y: 674 };
  var floats = []; // { x, y, text, col, t, dur, screen }
  var lvlBanner = null; // { title, sub, t }
  var weatherIdx = 0;
  var weatherT = 0;
  var activeBoss = null;
  var travAcc = 0;
  var lastSamX = 0, lastSamY = 0;
  var questSel = 0;
  var craftSel = 0;
  var sprCache = {};

  /* ---- Helpers ---- */
  function mk(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  }
  function R(g, col, x, y, w, h) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function xpForNext(lv) { return Math.round(80 + Math.max(0, lv - 1) * 45); }

  function ensureSave(sv) {
    svRef = sv;
    if (!sv.rpg) sv.rpg = {};
    var r = sv.rpg;
    if (!r.stats) r.stats = {};
    for (var i = 0; i < STAT_KEYS.length; i++) {
      var k = STAT_KEYS[i];
      if (!r.stats[k]) r.stats[k] = { lv: 1, xp: 0 };
      if (!r.stats[k].lv || r.stats[k].lv < 1) r.stats[k].lv = 1;
      if (r.stats[k].xp == null) r.stats[k].xp = 0;
    }
    if (!r.mats) r.mats = { core: 0, alloy: 0 };
    if (r.mats.core == null) r.mats.core = 0;
    if (r.mats.alloy == null) r.mats.alloy = 0;
    if (!r.owned) r.owned = {};
    r.owned.skel_speed = 1;
    r.owned.boots_standard = 1;
    r.owned.pack_none = 1;
    if (sv.cUp && sv.cUp.boots) r.owned.boots_chiral = 1;
    if (!r.eq) r.eq = { skel: 'speed', boots: (sv.cUp && sv.cUp.boots) ? 'chiral' : 'standard', pack: 'none' };
    if (!r.eq.skel) r.eq.skel = 'speed';
    if (!r.eq.boots) r.eq.boots = 'standard';
    if (!r.eq.pack) r.eq.pack = 'none';
    if (!r.quests) r.quests = {};
    for (var qi = 0; qi < QUESTS.length; qi++) {
      var qid = QUESTS[qi].id;
      if (!r.quests[qid]) r.quests[qid] = { state: 'avail', prog: 0 };
    }
    if (!r.bossCd) r.bossCd = {};
    if (r.tracked === undefined) r.tracked = null;
    syncTracked(sv);
    return r;
  }

  function syncTracked(sv) {
    var r = sv && sv.rpg;
    if (!r) return;
    if (r.tracked && r.quests[r.tracked] && (r.quests[r.tracked].state === 'active' || r.quests[r.tracked].state === 'ready')) return;
    r.tracked = null;
    for (var i = 0; i < QUESTS.length; i++) {
      var q = r.quests[QUESTS[i].id];
      if (q && (q.state === 'ready' || q.state === 'active')) { r.tracked = QUESTS[i].id; return; }
    }
  }

  function porterLevel(sv) {
    if (!sv || !sv.rpg) return 1;
    var sum = 0;
    for (var i = 0; i < STAT_KEYS.length; i++) sum += (sv.rpg.stats[STAT_KEYS[i]].lv || 1);
    return Math.min(99, 1 + Math.floor(Math.max(0, sum - 5) / 2));
  }

  function getStatLv(sv, key) {
    if (!sv || !sv.rpg || !sv.rpg.stats || !sv.rpg.stats[key]) return 1;
    return sv.rpg.stats[key].lv || 1;
  }

  function getMods(sv) {
    if (!sv || !sv.rpg) {
      return {
        carryBonus: 0, speedMult: 1, stamDrainMult: 1, stamRegenMult: 1,
        doomsScan: 0, btDmgMult: 1, wepDmgMult: 1, wepCdMult: 1,
        likesMult: 1, cgMult: 1, vehSpeedMult: 1, jumpMult: 1,
        ignoreTerrain: false, noDrop: false, skelKind: 'speed'
      };
    }
    var r = sv.rpg;
    var eq = r.eq || { skel: 'speed', boots: 'standard', pack: 'none' };
    var gearOK = wsUnlocked();
    var skelOn = gearOK && sv.skelOn !== 0;
    var hLv = getStatLv(sv, 'haul') - 1;
    var tLv = getStatLv(sv, 'trav') - 1;
    var dLv = getStatLv(sv, 'dooms') - 1;
    var cLv = getStatLv(sv, 'comb') - 1;
    var lLv = getStatLv(sv, 'link') - 1;

    var carryBonus = hLv * 2 + (skelOn && eq.skel === 'power' ? 12 : 0);
    var speedMult = (1 + tLv * 0.04) * (gearOK && eq.boots === 'chiral' ? 1.12 : 1);
    var stamDrainMult = Math.max(0.45, (1 - tLv * 0.04) * (gearOK && eq.boots === 'chiral' ? 0.65 : 1));
    var stamRegenMult = (1 + tLv * 0.04) * (gearOK && eq.boots === 'bridges' ? 1.15 : 1) * (gearOK && eq.pack === 'battery' ? 1.20 : 1);
    var doomsScan = dLv * 1.5;
    var btDmgMult = Math.max(0.40, 1 - dLv * 0.06);
    var wepDmgMult = (1 + cLv * 0.10) * (gearOK && eq.pack === 'ammo' ? 1.40 : 1);
    var wepCdMult = Math.max(0.50, (1 - cLv * 0.04) * (gearOK && eq.pack === 'ammo' ? 0.78 : 1));
    var likesMult = 1 + lLv * 0.10;
    var cgMult = 1 + lLv * 0.10;
    var vehSpeedMult = (gearOK && eq.pack === 'battery' ? 1.25 : 1);
    var jumpMult = (skelOn && eq.skel === 'power' ? 1.12 : 1) * (gearOK && eq.pack === 'stabilizer' ? 1.22 : 1);

    return {
      carryBonus: carryBonus,
      speedMult: speedMult,
      stamDrainMult: stamDrainMult,
      stamRegenMult: stamRegenMult,
      doomsScan: doomsScan,
      btDmgMult: btDmgMult,
      wepDmgMult: wepDmgMult,
      wepCdMult: wepCdMult,
      likesMult: likesMult,
      cgMult: cgMult,
      vehSpeedMult: vehSpeedMult,
      jumpMult: jumpMult,
      ignoreTerrain: skelOn && eq.skel === 'terrain',
      noDrop: gearOK && eq.pack === 'stabilizer',
      skelKind: skelOn ? eq.skel : 'off'
    };
  }

  function addFloat(x, y, text, col, dur) {
    floats.push({ x: x, y: y, text: text, col: col || '#ffe89a', t: dur || 1.3, dur: dur || 1.3 });
    if (floats.length > 24) floats.shift();
  }

  function awardXp(sv, stat, amt) {
    if (!sv || !sv.rpg || !amt || amt <= 0) return false;
    var s = sv.rpg.stats[stat];
    if (!s) return false;
    var prevPorter = porterLevel(sv);
    s.xp += Math.round(amt);
    var leveled = false;
    while (s.xp >= xpForNext(s.lv) && s.lv < 50) {
      s.xp -= xpForNext(s.lv);
      s.lv++;
      leveled = true;
    }
    if (leveled) {
      var newPorter = porterLevel(sv);
      var m = STAT_META[stat];
      lvlBanner = {
        title: newPorter > prevPorter ? ('PORTER LEVEL UP! LV ' + newPorter) : (m.name + ' RANK UP! LV ' + s.lv),
        sub: m.name + ' LV ' + s.lv + ' (' + m.desc + ')',
        t: 3.4
      };
      if (root.SND && root.SND.levelup) root.SND.levelup();
    }
    return leveled;
  }

  function findQuest(id) {
    for (var i = 0; i < QUESTS.length; i++) if (QUESTS[i].id === id) return QUESTS[i];
    return null;
  }

  function advanceQuest(sv, id, delta) {
    if (!sv || !sv.rpg) return;
    var qd = findQuest(id), qs = sv.rpg.quests[id];
    if (!qd || !qs || qs.state !== 'active') return;
    qs.prog = Math.min(qd.target, (qs.prog || 0) + (delta || 1));
    if (qs.prog >= qd.target) {
      qs.state = 'ready';
      lvlBanner = { title: 'QUEST READY!', sub: qd.title + ' - ' + qd.readyShort, t: 3.2 };
      if (root.SND && root.SND.chime) root.SND.chime();
    }
    syncTracked(sv);
  }

  function grantQuestRewards(sv, qd, ctx) {
    var rw = qd.rewards || {};
    var mods = getMods(sv);
    if (rw.cg) sv.cg = (sv.cg || 0) + Math.round(rw.cg * mods.cgMult);
    if (rw.core) sv.rpg.mats.core += rw.core;
    if (rw.alloy) sv.rpg.mats.alloy += rw.alloy;
    if (rw.likes && ctx && ctx.addLikes) ctx.addLikes(rw.fac || qd.fac, Math.round(rw.likes * mods.likesMult));
    else if (rw.likes) sv.likes14 = (sv.likes14 || 0) + Math.round(rw.likes * mods.likesMult);
    if (rw.unlock) {
      sv.rpg.owned[rw.unlock] = 1;
      if (rw.equipSlot && rw.equipId) {
        sv.rpg.eq[rw.equipSlot] = rw.equipId;
        if (rw.equipSlot === 'skel') sv.skelOn = 1;
        if (rw.equipSlot === 'boots' && rw.equipId === 'chiral') { sv.cUp = sv.cUp || {}; sv.cUp.boots = 1; }
      }
    }
    if (rw.xp) {
      for (var k in rw.xp) if (Object.prototype.hasOwnProperty.call(rw.xp, k)) awardXp(sv, k, rw.xp[k]);
    }
    sv.rpg.quests[qd.id].state = 'done';
    syncTracked(sv);
    if (root.SND && root.SND.levelup) root.SND.levelup();
    lvlBanner = { title: 'QUEST COMPLETE!', sub: qd.title + ' (' + qd.rewardTxt + ')', t: 3.6 };
  }

  /* ---- NPC Quest Hooks for Underground Cities ---- */
  function toolsEarlyReady(sv, qd, qs) {
    return qd.id === 'craftsman_tools' && qs.state === 'avail' && !!(sv.rpg && sv.rpg.toolsTaken);
  }

  function getNpcQuestStatus(sv, npcId) {
    if (!sv || !sv.rpg) return null;
    ensureSave(sv);
    var avail = null, active = null, done = null;
    // Turn-ins first (including Elder receiving medicine, and tools recovered before accepting)
    for (var i = 0; i < QUESTS.length; i++) {
      var qd = QUESTS[i], qs = sv.rpg.quests[qd.id];
      if (!qs) continue;
      if (qd.turnInNpc === npcId && (qs.state === 'ready' || (qd.id === 'medicine' && qs.state === 'active') || toolsEarlyReady(sv, qd, qs))) {
        return { kind: 'ready', quest: qd };
      }
    }
    // v30: an NPC may give several quests; prefer avail, then active, then done
    for (var j = 0; j < QUESTS.length; j++) {
      var qd2 = QUESTS[j], qs2 = sv.rpg.quests[qd2.id];
      if (!qs2 || qd2.giverNpc !== npcId) continue;
      if (qs2.state === 'avail' && !avail) avail = qd2;
      else if (qs2.state === 'active' && !active) active = qd2;
      else if (qs2.state === 'done') done = qd2;
    }
    if (avail) return { kind: 'avail', quest: avail };
    if (active) return { kind: 'active', quest: active };
    if (done) return { kind: 'done', quest: done };
    return null;
  }

  function handleNpcQuestTalk(sv, npcId, ctx) {
    var st = getNpcQuestStatus(sv, npcId);
    if (!st) return null;
    var qd = st.quest, qs = sv.rpg.quests[qd.id];
    if (st.kind === 'avail') {
      qs.state = 'active';
      qs.prog = 0;
      sv.rpg.tracked = qd.id;
      if (ctx && ctx.save) ctx.save();
      if (root.SND && root.SND.chime) root.SND.chime();
      return qd.dlgOffer;
    }
    if (st.kind === 'ready') {
      if (qd.id === 'craftsman_tools') qs.prog = 1;
      grantQuestRewards(sv, qd, ctx);
      if (ctx && ctx.save) ctx.save();
      return qd.dlgTurnIn;
    }
    if (st.kind === 'active') {
      var progTxt = qd.target > 1 ? (' (' + (qs.prog || 0) + '/' + qd.target + ')') : '';
      return [qd.dlgActive[0] + progTxt];
    }
    if (st.kind === 'done') {
      return qd.dlgDone;
    }
    return null;
  }

  /* v30: Sam grabs the Craftsman's Tools crate inside the abandoned Ruined Shelter. */
  function takeCraftsmanTools(sv, ctx) {
    if (!sv) return { already: false };
    ensureSave(sv);
    if (sv.rpg.toolsTaken) return { already: true };
    sv.rpg.toolsTaken = 1;
    var qs = sv.rpg.quests.craftsman_tools;
    var wasActive = qs.state === 'active';
    if (qs.state === 'active') {
      qs.prog = 1;
      qs.state = 'ready';
      sv.rpg.tracked = 'craftsman_tools';
      lvlBanner = { title: 'QUEST READY!', sub: "CRAFTSMAN'S TOOLS - RETURN TO THE CRAFTSMAN", t: 3.2 };
    } else if (qs.state === 'avail') {
      sv.rpg.tracked = sv.rpg.tracked || null;
    }
    syncTracked(sv);
    if (ctx && ctx.save) ctx.save();
    return { already: false, questActive: wasActive };
  }

  /* ---- 16-bit Pixel Art Sprites: Catcher Bosses & Trail Porters ---- */
  function getBossSprite(id, frame) {
    var key = 'boss_' + id + '_' + (frame & 1);
    if (sprCache[key]) return sprCache[key];
    var o, g, bob = frame & 1;
    if (id === 'tar_lion') {
      o = mk(44, 34); g = o[1];
      // Obsidian tar lion body
      R(g, '#05070b', 6, 12 + bob, 28, 14);
      R(g, '#141822', 8, 13 + bob, 24, 12);
      R(g, '#202636', 10, 14 + bob, 18, 6);
      // Legs (quadruped)
      var l1 = bob ? 1 : -1;
      R(g, '#05070b', 8 + l1, 24, 5, 9); R(g, '#181e2c', 9 + l1, 25, 3, 7);
      R(g, '#05070b', 16 - l1, 24, 5, 9); R(g, '#181e2c', 17 - l1, 25, 3, 7);
      R(g, '#05070b', 25 + l1, 24, 5, 9); R(g, '#181e2c', 26 + l1, 25, 3, 7);
      R(g, '#05070b', 31 - l1, 23, 4, 9); R(g, '#181e2c', 32 - l1, 24, 2, 7);
      // Tar tail tendrils
      R(g, '#05070b', 2, 8 + bob, 6, 4); R(g, '#262e42', 3, 9 + bob, 4, 2);
      R(g, '#05070b', 0, 5 + bob, 4, 4);
      // Golden chiral lion mask & mane
      R(g, '#05070b', 27, 6 + bob, 14, 15);
      R(g, '#b07818', 28, 7 + bob, 12, 13);
      R(g, '#ffe066', 30, 8 + bob, 9, 10);
      R(g, '#fff6c4', 32, 9 + bob, 5, 3);
      // Glowing crimson eyes & jaw
      R(g, '#05070b', 31, 12 + bob, 7, 2);
      R(g, '#ff3848', 32, 12 + bob, 2, 2);
      R(g, '#ff3848', 36, 12 + bob, 2, 2);
      R(g, '#ff9838', 33, 15 + bob, 4, 2);
    } else if (id === 'chiral_whale') {
      o = mk(52, 34); g = o[1];
      // Hovering spectral whale silhouette
      R(g, '#05070b', 8, 8 + bob, 36, 16);
      R(g, '#182236', 10, 9 + bob, 32, 14);
      R(g, '#283858', 12, 10 + bob, 26, 7);
      // Tail flukes
      R(g, '#05070b', 1, 5 + bob, 10, 6); R(g, '#243452', 2, 6 + bob, 8, 4);
      R(g, '#05070b', 2, 18 + bob, 9, 5); R(g, '#243452', 3, 19 + bob, 7, 3);
      // Glowing chiral cyan ribs & eye
      for (var ri = 0; ri < 5; ri++) {
        R(g, '#58f0ff', 16 + ri * 5, 11 + bob, 2, 8);
        R(g, '#a868ff', 16 + ri * 5, 19 + bob, 2, 3);
      }
      R(g, '#ffe066', 39, 13 + bob, 3, 3);
      R(g, '#ffffff', 40, 14 + bob, 1, 1);
      // Hanging umbilical tendrils
      for (var ti = 0; ti < 4; ti++) {
        R(g, '#684898', 14 + ti * 7, 24 + bob, 1, 7 + ((ti + bob) & 1) * 2);
      }
    } else {
      // void_colossus: towering humanoid giant Catcher
      o = mk(42, 48); g = o[1];
      // Golden chiral crown
      R(g, '#05070b', 13, 1 + bob, 16, 7);
      R(g, '#ffe066', 15, 2 + bob, 3, 5);
      R(g, '#ffe066', 20, 1 + bob, 3, 6);
      R(g, '#ffe066', 25, 2 + bob, 3, 5);
      // Head & glowing crimson visor
      R(g, '#05070b', 14, 7 + bob, 14, 9);
      R(g, '#181c28', 15, 8 + bob, 12, 7);
      R(g, '#ff3848', 17, 10 + bob, 8, 3);
      R(g, '#ffe066', 19, 11 + bob, 4, 1);
      // Massive tar torso & shoulders
      R(g, '#05070b', 6, 16 + bob, 30, 18);
      R(g, '#141824', 8, 17 + bob, 26, 16);
      R(g, '#22283c', 10, 18 + bob, 22, 7);
      // Pulsing chiral chest core
      R(g, '#ff5840', 18, 21 + bob, 6, 6);
      R(g, '#ffe066', 19, 22 + bob, 4, 4);
      R(g, '#ffffff', 20, 23 + bob, 2, 2);
      // Arms & legs
      R(g, '#05070b', 2, 18 + bob, 6, 18); R(g, '#1a2030', 3, 19 + bob, 4, 16);
      R(g, '#05070b', 34, 18 + bob, 6, 18); R(g, '#1a2030', 35, 19 + bob, 4, 16);
      R(g, '#05070b', 11, 34, 7, 13); R(g, '#181e2c', 12, 34, 5, 12);
      R(g, '#05070b', 24, 34, 7, 13); R(g, '#181e2c', 25, 34, 5, 12);
    }
    sprCache[key] = o[0];
    return o[0];
  }

  function getTrailPorterSprite(frame) {
    var key = 'tporter_' + (frame & 1);
    if (sprCache[key]) return sprCache[key];
    var o = mk(20, 30), g = o[1], step = frame & 1;
    // Stacked cargo cases on back (gold & cyan Bridges cases)
    R(g, '#05070b', 1, 7, 7, 11);
    R(g, '#d8a838', 2, 8, 5, 4);
    R(g, '#3898c8', 2, 13, 5, 4);
    // White/cyan Bridges Porter hood & suit
    R(g, '#05070b', 7, 2, 8, 8);
    R(g, '#d8e6f2', 8, 3, 6, 6);
    R(g, '#284058', 11, 5, 3, 2); // visor
    R(g, '#05070b', 6, 10, 9, 10);
    R(g, '#e4f0f8', 7, 11, 7, 8);
    R(g, '#58f0ff', 8, 12, 5, 2); // cyan chest strap
    // Animated legs
    R(g, '#05070b', 7 + (step ? -1 : 1), 20, 3, 8);
    R(g, '#465a70', 8 + (step ? -1 : 1), 20, 2, 7);
    R(g, '#05070b', 11 + (step ? 1 : -1), 20, 3, 8);
    R(g, '#465a70', 12 + (step ? 1 : -1), 20, 2, 7);
    sprCache[key] = o[0];
    return o[0];
  }

  /* ---- World Entity Initialization ---- */
  function snapWalkable(M, x, y) {
    x = Math.max(4, Math.min(M.W - 5, Math.round(x)));
    y = Math.max(4, Math.min(M.H - 5, Math.round(y)));
    if (M.isWalkable && M.isWalkable(x, y)) return [x, y];
    for (var r = 1; r <= 14; r++) {
      for (var a = 0; a < 16; a++) {
        var tx = Math.round(x + Math.cos(a / 16 * 6.283) * r);
        var ty = Math.round(y + Math.sin(a / 16 * 6.283) * r);
        if (tx >= 4 && ty >= 4 && tx < M.W - 4 && ty < M.H - 4 && M.isWalkable && M.isWalkable(tx, ty)) return [tx, ty];
      }
    }
    return [x, y];
  }
  function initWorld(sv, M) {
    ensureSave(sv);
    var W = M.W, H = M.H;
    var rp = snapWalkable(M, 0.34 * W, 0.34 * H);
    relicPos = { x: rp[0], y: rp[1] };
    bosses = BOSS_DEFS.map(function (d) {
      var cd = sv.rpg.bossCd[d.id] || 0;
      var alive = Date.now() >= cd;
      var bp = snapWalkable(M, d.nx * W, d.ny * H);
      return {
        def: d, id: d.id, name: d.name,
        homeX: bp[0], homeY: bp[1],
        x: bp[0], y: bp[1],
        hp: d.maxHp, maxHp: d.maxHp,
        alive: alive, diss: 0, flash: 0, anim: 0,
        state: 'idle', atkT: 2.0, windup: 0, ringX: 0, ringY: 0, ringR: 0
      };
    });
    porters = PORTER_DEFS.map(function (d) {
      var pts = d.pts.map(function (p) { return [Math.round(p[0] * W), Math.round(p[1] * H)]; });
      return {
        id: d.id, name: d.name, line: d.line, pts: pts,
        x: pts[0][0], y: pts[0][1], pi: 1, dir: 1, face: 1, anim: 0,
        waving: false, tradeCd: 0
      };
    });
    floats = [];
    lvlBanner = null;
    activeBoss = null;
    travAcc = 0;
  }

  /* ---- Weather ---- */
  function getWeather() {
    var w = WEATHER_SEQ[weatherIdx % WEATHER_SEQ.length];
    return { id: w.id, label: w.label, rain: w.rain, col: w.col };
  }

  function setWeather(id) {
    for (var i = 0; i < WEATHER_SEQ.length; i++) {
      if (WEATHER_SEQ[i].id === id) { weatherIdx = i; weatherT = 0; return true; }
    }
    return false;
  }

  /* ---- Overworld Update ---- */
  function update(dt, ctx) {
    var sv = ctx.sv, sam = ctx.sam;
    if (!sv || !sv.rpg) return { handled: false, inBoss: false };
    var handled = false;

    // 1. Dynamic weather cycle
    var wDef = WEATHER_SEQ[weatherIdx % WEATHER_SEQ.length];
    weatherT += dt;
    if (weatherT >= wDef.dur) {
      weatherT = 0;
      weatherIdx = (weatherIdx + 1) % WEATHER_SEQ.length;
    }

    // 2. Traversal XP from movement
    if (lastSamX || lastSamY) {
      var moved = Math.hypot(sam.x - lastSamX, sam.y - lastSamY);
      if (moved > 0.01 && moved < 10) {
        travAcc += moved;
        if (travAcc >= 18) {
          travAcc -= 18;
          awardXp(sv, 'trav', 12);
        }
      }
    }
    lastSamX = sam.x; lastSamY = sam.y;

    // 3. Timers (floats + level-up banner)
    for (var fi = floats.length - 1; fi >= 0; fi--) {
      floats[fi].t -= dt;
      if (floats[fi].t <= 0) floats.splice(fi, 1);
    }
    if (lvlBanner) {
      lvlBanner.t -= dt;
      if (lvlBanner.t <= 0) lvlBanner = null;
    }

    // 4. Relic pickup for 'relic' side quest
    var rq = sv.rpg.quests.relic;
    if (rq && rq.state === 'active') {
      var rd = Math.hypot(sam.x - relicPos.x, sam.y - relicPos.y);
      if (ctx.grab && rd < 3.4) {
        advanceQuest(sv, 'relic', 1);
        addFloat(relicPos.x, relicPos.y, '+CHIRAL RELIC!', '#ffe066', 1.8);
        if (ctx.say) ctx.say('SAM', 'Recovered the Chiral Relic! Return it to Engineer Kael in Lake Knot City.', 3.0);
        if (ctx.save) ctx.save();
        handled = true;
      }
    }

    // 5. Wandering Trail Porters
    for (var pi = 0; pi < porters.length; pi++) {
      var p = porters[pi];
      if (p.tradeCd > 0) p.tradeCd = Math.max(0, p.tradeCd - dt);
      var dp = Math.hypot(sam.x - p.x, sam.y - p.y);
      p.waving = dp < 6.8;
      if (dp < 4.5) {
        p.face = sam.x < p.x ? -1 : 1;
      } else {
        var tgt = p.pts[p.pi];
        var vx = tgt[0] - p.x, vy = tgt[1] - p.y, vl = Math.hypot(vx, vy);
        if (vl < 0.8) {
          p.pi += p.dir;
          if (p.pi >= p.pts.length) { p.pi = p.pts.length - 2; p.dir = -1; }
          else if (p.pi < 0) { p.pi = 1; p.dir = 1; }
        } else {
          p.x += (vx / vl) * 1.45 * dt;
          p.y += (vy / vl) * 1.45 * dt;
          p.face = (vx - vy) >= 0 ? 1 : -1;
          p.anim += dt * 4.5;
        }
      }
      if (!handled && ctx.grab && dp < 3.4) {
        handled = true;
        if (p.tradeCd <= 0) {
          p.tradeCd = 300;
          var mods = getMods(sv);
          var cgGain = Math.round(30 * mods.cgMult);
          sv.cg = (sv.cg || 0) + cgGain;
          var roll = (pi + Math.floor(Date.now() / 1000)) % 3;
          var giftTxt = '';
          if (roll === 0) {
            var mp = ctx.maxPcc ? ctx.maxPcc() : 8;
            sv.pccN = Math.min(mp, (sv.pccN || 0) + 1);
            giftTxt = '+1 PCC';
          } else if (roll === 1) {
            sam.blood = Math.min(ctx.maxBlood ? ctx.maxBlood() : 100, sam.blood + 20);
            giftTxt = '+20 BLOOD';
          } else {
            sv.likes14 = (sv.likes14 || 0) + Math.round(30 * mods.likesMult);
            giftTxt = '+30 LIKES';
          }
          awardXp(sv, 'link', 45);
          advanceQuest(sv, 'highway_supply', 1);
          addFloat(p.x, p.y, '+' + cgGain + 'CG ' + giftTxt, '#68f0a8', 1.8);
          if (root.SND && root.SND.chime) root.SND.chime();
          if (ctx.say) ctx.say(p.name, 'Trade complete! Gave you ' + cgGain + ' CG and ' + giftTxt + '. Keep on keeping on!', 2.6);
          if (ctx.save) ctx.save();
        } else {
          addFloat(p.x, p.y, 'KEEP ON KEEPING ON!', '#9cf2ff', 1.4);
          if (root.SND && root.SND.blip) root.SND.blip(6);
        }
      }
    }

    // 6. BT Catcher Bosses
    activeBoss = null;
    var nowMs = Date.now();
    for (var bi = 0; bi < bosses.length; bi++) {
      var b = bosses[bi];
      if (!b.alive) {
        if (b.diss > 0) b.diss = Math.max(0, b.diss - dt);
        if (nowMs >= (sv.rpg.bossCd[b.id] || 0)) {
          b.alive = true; b.hp = b.maxHp; b.x = b.homeX; b.y = b.homeY; b.state = 'idle'; b.windup = 0;
        }
        continue;
      }
      if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
      b.anim += dt * 3.2;
      var bd = Math.hypot(sam.x - b.x, sam.y - b.y);
      if (bd <= b.def.arenaR) {
        activeBoss = b;
        // Move toward Sam outside melee ring
        if (b.windup <= 0) {
          if (bd > 3.2) {
            var bvx = (sam.x - b.x) / bd, bvy = (sam.y - b.y) / bd;
            b.x += bvx * b.def.speed * dt;
            b.y += bvy * b.def.speed * dt;
          }
          b.atkT -= dt;
          if (b.atkT <= 0 && bd < b.def.ringR + 5) {
            b.windup = 1.15;
            b.ringX = sam.x; b.ringY = sam.y;
            b.ringR = b.def.ringR;
            b.atkT = b.def.atkCd;
            if (root.SND && root.SND.blip) root.SND.blip(3);
          }
        } else {
          b.windup -= dt;
          if (b.windup <= 0) {
            // Tar wave erupts!
            var hitD = Math.hypot(sam.x - b.ringX, sam.y - b.ringY);
            if (hitD <= b.ringR) {
              if ((sam.z || 0) >= 0.22) {
                addFloat(sam.x, sam.y, 'JUMP DODGE!', '#58f0ff', 1.3);
                awardXp(sv, 'trav', 15);
                if (root.SND && root.SND.blip) root.SND.blip(8);
              } else {
                var dm = Math.max(6, Math.round(b.def.dmg * getMods(sv).btDmgMult));
                if (ctx.damage) ctx.damage(dm);
                addFloat(sam.x, sam.y, '-' + dm + ' TAR!', '#ff5858', 1.3);
                if (root.SND && root.SND.boom) root.SND.boom();
              }
            }
          }
        }
      } else {
        // Gently drift back toward home
        var hd = Math.hypot(b.homeX - b.x, b.homeY - b.y);
        if (hd > 1) {
          b.x += (b.homeX - b.x) / hd * 1.2 * dt;
          b.y += (b.homeY - b.y) / hd * 1.2 * dt;
        }
        b.windup = 0;
      }
    }

    return { handled: handled, inBoss: !!activeBoss };
  }

  /* ---- Combat Hooks ---- */
  function getBossTargets(ox, oy, range) {
    var out = [];
    for (var i = 0; i < bosses.length; i++) {
      var b = bosses[i];
      if (!b.alive) continue;
      if (Math.hypot(b.x - ox, b.y - oy) <= range + 4) out.push({ x: b.x, y: b.y, k: 'C', o: b });
    }
    return out;
  }

  function onHematicBlast(x, y, blastR, ctx) {
    var sv = ctx.sv;
    if (!sv || !sv.rpg) return;
    var mods = getMods(sv);
    for (var i = 0; i < bosses.length; i++) {
      var b = bosses[i];
      if (!b.alive) continue;
      if (Math.hypot(b.x - x, b.y - y) <= blastR + 2.4) {
        var dmg = Math.round(28 * mods.wepDmgMult);
        b.hp = Math.max(0, b.hp - dmg);
        b.flash = 0.25;
        addFloat(b.x, b.y, '-' + dmg + '!', '#ffe066', 1.2);
        awardXp(sv, 'comb', 14);
        if (b.hp <= 0) {
          b.alive = false;
          b.diss = 1.4;
          b.windup = 0;
          sv.rpg.bossCd[b.id] = Date.now() + BOSS_RESPAWN_MS;
          var cgDrop = Math.round(b.def.cg * mods.cgMult);
          sv.cg = (sv.cg || 0) + cgDrop;
          sv.rpg.mats.core += b.def.cores;
          awardXp(sv, 'comb', b.def.xpComb);
          awardXp(sv, 'dooms', b.def.xpDooms);
          if (b.id === 'tar_lion') advanceQuest(sv, 'tar_lion', 1);
          if (b.id === 'void_colossus') advanceQuest(sv, 'void_colossus', 1);
          // Clear nearby normal BTs
          if (ctx.bts) {
            for (var k = 0; k < ctx.bts.length; k++) {
              var bt = ctx.bts[k];
              if (!bt.gone && Math.hypot(bt.x - b.x, bt.y - b.y) < 22) { bt.gone = 1; bt.diss = 0.8; }
            }
          }
          addFloat(b.x, b.y, '+' + cgDrop + 'CG +' + b.def.cores + ' CORE!', '#ffe066', 2.4);
          lvlBanner = { title: b.name + ' DEFEATED!', sub: '+' + cgDrop + ' CG & +' + b.def.cores + ' CHIRAL CORES', t: 3.6 };
          if (root.SND && root.SND.levelup) root.SND.levelup();
          if (ctx.save) ctx.save();
        }
      }
    }
  }

  function onBtKill(sv, x, y) {
    if (!sv || !sv.rpg) return;
    awardXp(sv, 'comb', 25);
    awardXp(sv, 'dooms', 22);
    if (Math.random() < 0.45) {
      sv.rpg.mats.core += 1;
      addFloat(x, y, '+1 CHIRAL CORE', '#c088ff', 1.6);
    }
  }

  function onMuleKo(sv, x, y) {
    if (!sv || !sv.rpg) return;
    awardXp(sv, 'comb', 28);
    sv.rpg.mats.alloy += 1;
    addFloat(x, y, '+1 MULE ALLOY', '#ffe066', 1.6);
    advanceQuest(sv, 'mule_raid', 1);
  }

  function onDelivery(sv, pkgCount, likes) {
    if (!sv || !sv.rpg) return;
    awardXp(sv, 'haul', 35 * Math.max(1, pkgCount || 1));
    awardXp(sv, 'link', Math.max(20, Math.round((likes || 100) * 0.25)));
  }

  function onScan(sv, btCount) {
    if (!sv || !sv.rpg) return;
    if (btCount > 0) awardXp(sv, 'dooms', Math.min(25, btCount * 6));
  }

  function onBuild(sv) {
    if (!sv || !sv.rpg) return;
    awardXp(sv, 'link', 24);
  }

  /* ---- Overworld Prompt Helper ---- */
  function promptText(sv, sam) {
    if (!sv || !sv.rpg) return null;
    var rq = sv.rpg.quests.relic;
    if (rq && rq.state === 'active' && Math.hypot(sam.x - relicPos.x, sam.y - relicPos.y) < 3.4) {
      return 'GRAB: RECOVER CHIRAL RELIC';
    }
    for (var i = 0; i < porters.length; i++) {
      if (Math.hypot(sam.x - porters[i].x, sam.y - porters[i].y) < 3.4) {
        return 'GRAB: TRADE WITH ' + porters[i].name;
      }
    }
    return null;
  }

  /* ---- Overworld Rendering (Depth-sorted Entities + Weather + Boss Effects) ---- */
  function pushEntities(ents, g, P, now, ctx) {
    var sv = ctx.sv, sam = ctx.sam, FONT = root.FONT;
    if (!sv || !sv.rpg) return;

    // 1. Chiral Relic pickup (when 'relic' quest active)
    var rq = sv.rpg.quests.relic;
    if (rq && rq.state === 'active') {
      var rp = P(relicPos.x, relicPos.y);
      if (rp[0] > -20 && rp[0] < 276 && rp[1] > -20 && rp[1] < 244) {
        ents.push({
          k: relicPos.x + relicPos.y,
          f: function () {
            var bob = Math.round(Math.sin(now * 5) * 2);
            R(g, 'rgba(255,224,102,0.28)', rp[0] - 7, rp[1] - 4, 14, 6);
            R(g, '#05070b', rp[0] - 4, rp[1] - 13 + bob, 9, 10);
            R(g, '#ffe066', rp[0] - 3, rp[1] - 12 + bob, 7, 8);
            R(g, '#ffffff', rp[0] - 1, rp[1] - 10 + bob, 3, 4);
            FONT.draw(g, 'RELIC', rp[0] - 15, rp[1] - 22 + bob, '#ffe066', '#05070b');
          }
        });
      }
    }

    // 2. Wandering Trail Porters
    for (var pi = 0; pi < porters.length; pi++) {
      (function (p) {
        var qp = P(p.x, p.y);
        if (qp[0] < -28 || qp[0] > 284 || qp[1] < -24 || qp[1] > 250) return;
        ents.push({
          k: p.x + p.y,
          f: function () {
            var sp = getTrailPorterSprite(Math.floor(p.anim) & 1);
            g.fillStyle = 'rgba(5,7,11,0.5)';
            g.fillRect(qp[0] - 6, qp[1], 12, 3);
            g.save();
            if (p.face < 0) { g.translate(qp[0], 0); g.scale(-1, 1); g.drawImage(sp, -10, qp[1] - 28); }
            else g.drawImage(sp, qp[0] - 10, qp[1] - 28);
            g.restore();
            if (p.waving) {
              var txt = p.line;
              var tw = txt.length * 6 + 6;
              var bx = Math.max(4, Math.min(252 - tw, qp[0] - Math.round(tw / 2)));
              var by = qp[1] - 42 + Math.round(Math.sin(now * 5));
              R(g, '#05070b', bx - 1, by - 1, tw + 2, 13);
              R(g, '#58f0ff', bx, by, tw, 11);
              R(g, '#0b1624', bx + 1, by + 1, tw - 2, 9);
              FONT.draw(g, txt, bx + 3, by + 2, '#e8f8ff', '#05070b');
            }
          }
        });
      })(porters[pi]);
    }

    // 3. BT Catcher Bosses
    for (var bi = 0; bi < bosses.length; bi++) {
      (function (b) {
        if (!b.alive && b.diss <= 0) return;
        var bp = P(b.x, b.y);
        if (bp[0] < -60 || bp[0] > 316 || bp[1] < -60 || bp[1] > 280) return;
        ents.push({
          k: b.x + b.y + 0.1,
          f: function () {
            // Telegraphed tar warning ring on the ground
            if (b.alive && b.windup > 0) {
              var wp = P(b.ringX, b.ringY);
              var pct = 1 - b.windup / 1.15;
              var rx = Math.round(b.ringR * 16), ry = Math.round(b.ringR * 8);
              var blink = ((now * 16) | 0) % 2;
              g.strokeStyle = blink ? '#ff3848' : '#ffe066';
              g.lineWidth = 2;
              g.beginPath(); g.ellipse(wp[0], wp[1], rx, ry, 0, 0, Math.PI * 2); g.stroke();
              g.fillStyle = 'rgba(255,48,64,' + (0.14 + pct * 0.28).toFixed(2) + ')';
              g.beginPath(); g.ellipse(wp[0], wp[1], Math.max(4, rx * pct), Math.max(2, ry * pct), 0, 0, Math.PI * 2); g.fill();
              if (b.windup < 0.55) FONT.draw(g, 'JUMP!', wp[0] - 15, wp[1] - 6, '#ffe066', '#05070b');
            }
            // Tar pool shadow under boss
            var al = b.alive ? 1 : Math.max(0, b.diss / 1.4);
            g.globalAlpha = al;
            g.fillStyle = 'rgba(10,8,16,0.75)';
            g.fillRect(bp[0] - 20, bp[1] - 4, 40, 9);
            R(g, b.def.accent, bp[0] - 16, bp[1] - 1, 32, 2);
            var spr = getBossSprite(b.id, Math.floor(b.anim) & 1);
            var hover = b.id === 'chiral_whale' ? Math.round(Math.sin(now * 3) * 4) - 10 : 0;
            g.drawImage(spr, Math.round(bp[0] - spr.width / 2), Math.round(bp[1] - spr.height + 4 + hover));
            if (b.flash > 0) {
              g.globalAlpha = 0.65;
              R(g, '#ffffff', bp[0] - spr.width / 2 + 4, bp[1] - spr.height + 6 + hover, spr.width - 8, spr.height - 8);
            }
            g.globalAlpha = 1;
          }
        });
      })(bosses[bi]);
    }
  }

  function drawWeatherAndFloats(g, P, now, ctx) {
    var w = getWeather();
    // Dynamic Timefall Squall effects (extra wind-slanted rain + dark slate sky tint)
    if (w.id === 'squall' || w.id === 'timefall') {
      var isSq = w.id === 'squall';
      g.fillStyle = isSq ? 'rgba(10,18,32,0.22)' : 'rgba(14,24,40,0.10)';
      g.fillRect(0, 0, 256, 192);
      var cnt = isSq ? 42 : 20;
      g.fillStyle = isSq ? 'rgba(195,235,255,0.62)' : 'rgba(165,215,245,0.40)';
      for (var i = 0; i < cnt; i++) {
        var rx = ((i * 37 + Math.floor(now * (isSq ? 190 : 120))) % 276) - 10;
        var ry = ((i * 29 + Math.floor(now * (isSq ? 320 : 240))) % 192);
        g.fillRect(rx, ry, 1, isSq ? 6 : 4);
        g.fillRect(rx - (isSq ? 2 : 1), ry + (isSq ? 6 : 4), 1, 3);
      }
      if (isSq) {
        // Horizontal wind gust streaks
        g.fillStyle = 'rgba(200,240,255,0.25)';
        for (var gi = 0; gi < 4; gi++) {
          var gx = ((gi * 83 + Math.floor(now * 240)) % 300) - 40;
          var gy = 36 + gi * 38;
          g.fillRect(gx, gy, 28, 1);
        }
      }
    }
    // Floating 16-bit SNES damage & drop popups
    var FONT = root.FONT;
    for (var fi = 0; fi < floats.length; fi++) {
      var f = floats[fi];
      var fp = P(f.x, f.y);
      var rise = Math.round((1 - f.t / f.dur) * 18);
      FONT.draw(g, f.text, Math.round(fp[0] - f.text.length * 3), Math.round(fp[1] - 26 - rise), f.col, '#05070b');
    }
  }

  /* ---- HUD Overlays (Weather Pill, Porter LV, Active Quest, Boss HP Bar, Level-Up Banner) ---- */
  function drawHud(g, now, ctx) {
    var sv = ctx.sv, FONT = root.FONT, UI = root.UI;
    if (!sv || !sv.rpg) return;

    // 1. Compact Weather Pill (top-right, below CG/Likes)
    var w = getWeather();
    var wTxt = w.label;
    var ww = wTxt.length * 6 + 12;
    var wx = 252 - ww, wy = 34;
    R(g, '#05070b', wx - 1, wy - 1, ww + 2, 12);
    R(g, w.col, wx, wy, ww, 10);
    R(g, '#0a121e', wx + 1, wy + 1, ww - 2, 8);
    // Tiny pixel weather glyph
    if (w.id === 'clear') { R(g, '#ffe066', wx + 3, wy + 3, 4, 4); }
    else if (w.id === 'overcast') { R(g, '#b8cadc', wx + 3, wy + 4, 5, 3); }
    else if (w.id === 'timefall') { R(g, '#58c8ff', wx + 4, wy + 2, 2, 6); }
    else { R(g, '#ffe066', wx + 4, wy + 2, 2, 3); R(g, '#58f0ff', wx + 3, wy + 5, 2, 3); }
    FONT.draw(g, wTxt, wx + 10, wy + 2, w.col, '#05070b');

    // 2. Porter Level badge (top-right under weather)
    var lvTxt = 'LV' + porterLevel(sv);
    var lw = lvTxt.length * 6 + 6;
    R(g, '#05070b', 252 - lw - 1, 47, lw + 2, 11);
    R(g, '#ffe066', 252 - lw, 48, lw, 9);
    R(g, '#161c28', 252 - lw + 1, 49, lw - 2, 7);
    FONT.draw(g, lvTxt, 252 - lw + 3, 49, '#ffe89a', '#05070b');

    // 3. Classic 16-bit SNES Boss HP Bar when in Catcher Arena
    if (activeBoss && activeBoss.alive) {
      var b = activeBoss;
      var bx = 20, by = 166, bw = 216, bh = 23;
      UI.box(g, bx, by, bw, bh, '#140910');
      R(g, '#ff4858', bx + 1, by + 1, bw - 2, 1);
      FONT.draw(g, b.name, bx + 6, by + 3, b.def.col, '#05070b');
      var hpTxt = b.hp + '/' + b.maxHp;
      FONT.draw(g, hpTxt, bx + bw - 6 - hpTxt.length * 6, by + 3, '#ffe89a', '#05070b');
      // Segmented 16-bit HP bar
      var barX = bx + 6, barY = by + 13, barW = bw - 12, barH = 6;
      R(g, '#05070b', barX - 1, barY - 1, barW + 2, barH + 2);
      R(g, '#2a121a', barX, barY, barW, barH);
      var fillW = Math.round(barW * Math.max(0, b.hp / b.maxHp));
      R(g, '#d83044', barX, barY, fillW, barH);
      R(g, '#ff7868', barX, barY, fillW, 2);
      for (var seg = 1; seg < 10; seg++) R(g, '#05070b', barX + Math.round(barW * seg / 10), barY, 1, barH);
    } else if (sv.rpg.tracked && !ctx.hasToast && !ctx.pccMenu) {
      // 4. Subtle 1-line active quest tracker pill (above bottom bar)
      var qd = findQuest(sv.rpg.tracked), qs = qd && sv.rpg.quests[qd.id];
      if (qd && qs && (qs.state === 'active' || qs.state === 'ready')) {
        var qt = qs.state === 'ready'
          ? ('Q: ' + qd.readyShort)
          : ('Q: ' + qd.objShort + (qd.target > 1 ? ' ' + qs.prog + '/' + qd.target : ''));
        if (qt.length > 38) qt = qt.slice(0, 38);
        var qw = qt.length * 6 + 8;
        R(g, 'rgba(7,11,18,0.82)', 6, 178, qw, 12);
        R(g, qs.state === 'ready' ? '#68f0a8' : '#ffe066', 6, 178, 2, 12);
        FONT.draw(g, qt, 11, 180, qs.state === 'ready' ? '#98ffc8' : '#ffe89a', '#05070b');
      }
    }

    // 5. Classic 16-bit SNES LEVEL UP! / QUEST COMPLETE! Gold Banner
    if (lvlBanner) {
      var bbw = Math.min(244, Math.max(lvlBanner.title.length, lvlBanner.sub.length) * 6 + 20);
      var bbx = Math.round(128 - bbw / 2), bby = 68;
      R(g, '#05070b', bbx - 2, bby - 2, bbw + 4, 28);
      R(g, '#ffe066', bbx - 1, bby - 1, bbw + 2, 26);
      R(g, '#181408', bbx, bby, bbw, 24);
      FONT.center(g, lvlBanner.title.slice(0, 38), bby + 3, '#ffe89a', '#05070b');
      FONT.center(g, lvlBanner.sub.slice(0, 38), bby + 13, '#9cf2ff', '#05070b');
    }
  }

  /* ---- Big Map Markers (Tracked Quest + Active Catcher Bosses) ---- */
  function drawMapMarkers(g, mp, vis, now, sv) {
    if (!sv || !sv.rpg) return;
    var pulse = ((now * 4) | 0) % 2;
    // Active Bosses (crimson-gold diamond)
    for (var bi = 0; bi < bosses.length; bi++) {
      var b = bosses[bi];
      if (!b.alive) continue;
      var bp = mp(b.x, b.y);
      if (!vis(bp, 6)) continue;
      var bx = Math.round(bp[0]), by = Math.round(bp[1]);
      R(g, '#05070b', bx - 3, by - 3, 7, 7);
      R(g, pulse ? '#ff3848' : '#ffe066', bx - 2, by - 2, 5, 5);
      R(g, '#2a0810', bx - 1, by - 1, 3, 3);
    }
    // Tracked Quest Objective (bright gold star)
    if (sv.rpg.tracked) {
      var qd = findQuest(sv.rpg.tracked);
      if (qd && qd.marker && root.CR1) {
        var qp = mp(qd.marker.nx * root.CR1.W, qd.marker.ny * root.CR1.H);
        if (vis(qp, 8)) {
          var qx = Math.round(qp[0]), qy = Math.round(qp[1]);
          R(g, '#05070b', qx - 4, qy - 4, 9, 9);
          R(g, pulse ? '#ffffff' : '#ffe066', qx - 3, qy - 1, 7, 3);
          R(g, pulse ? '#ffffff' : '#ffe066', qx - 1, qy - 3, 3, 7);
          R(g, '#ff9830', qx - 1, qy - 1, 3, 3);
        }
      }
    }
  }

  /* ---- Equipment Cycling & Crafting Helpers ---- */
  function cycleEquip(sv, slot) {
    if (!sv || !sv.rpg || !GEAR[slot]) return null;
    if (!wsUnlocked()) return { name: 'LOCKED', desc: 'UNLOCK AT WAYSTATION WEST' };
    var list = GEAR[slot];
    var curId = sv.rpg.eq[slot];
    var owned = [];
    for (var i = 0; i < list.length; i++) if (sv.rpg.owned[list[i].key]) owned.push(list[i]);
    if (!owned.length) return null;
    var idx = 0;
    for (var j = 0; j < owned.length; j++) if (owned[j].id === curId) { idx = j; break; }
    var next = owned[(idx + 1) % owned.length];
    sv.rpg.eq[slot] = next.id;
    if (slot === 'skel') sv.skelOn = 1;
    if (slot === 'boots' && next.id === 'chiral') { sv.cUp = sv.cUp || {}; sv.cUp.boots = 1; }
    return next;
  }

  function craftItem(sv, idx) {
    var it = CRAFT_ITEMS[idx];
    if (!it || !sv || !sv.rpg) return { ok: false, msg: 'INVALID ITEM' };
    if (!wsUnlocked()) return { ok: false, msg: 'LOCKED: UNLOCK AT WAYSTATION WEST' };
    if (sv.rpg.owned[it.key]) {
      sv.rpg.eq[it.slot] = it.id;
      if (it.slot === 'skel') sv.skelOn = 1;
      if (it.slot === 'boots' && it.id === 'chiral') { sv.cUp = sv.cUp || {}; sv.cUp.boots = 1; }
      return { ok: true, msg: 'EQUIPPED ' + it.name + '!' };
    }
    var cg = sv.cg || 0, core = sv.rpg.mats.core || 0, alloy = sv.rpg.mats.alloy || 0;
    if (cg < it.cg || core < it.core || alloy < it.alloy) {
      return { ok: false, msg: 'NEED ' + it.cg + 'CG' + (it.core ? ' ' + it.core + 'CR' : '') + (it.alloy ? ' ' + it.alloy + 'AL' : '') };
    }
    sv.cg -= it.cg;
    sv.rpg.mats.core -= it.core;
    sv.rpg.mats.alloy -= it.alloy;
    sv.rpg.owned[it.key] = 1;
    sv.rpg.eq[it.slot] = it.id;
    if (it.slot === 'skel') sv.skelOn = 1;
    if (it.slot === 'boots' && it.id === 'chiral') { sv.cUp = sv.cUp || {}; sv.cUp.boots = 1; }
    awardXp(sv, 'link', 30);
    return { ok: true, msg: 'CRAFTED & EQUIPPED ' + it.name + '!' };
  }

  function gearInfo(slot, id) {
    var list = GEAR[slot] || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  /* ---- Cufflinks RPG & QUESTS Sub-Screens (256x224) ---- */
  function drawRpgScreen(g, sv, pmBtn) {
    var UI = root.UI, FONT = root.FONT;
    R(g, '#07090e', 0, 0, 256, 224);
    var pLv = porterLevel(sv);
    FONT.draw(g, 'PORTER RPG  LV ' + pLv, 8, 6, '#ffe89a', '#05070b');
    var matTxt = 'CR:' + sv.rpg.mats.core + ' AL:' + sv.rpg.mats.alloy;
    FONT.draw(g, matTxt, 248 - matTxt.length * 6, 6, '#c088ff', '#05070b');

    // 5 Stat Skill Bars
    UI.box(g, 6, 17, 244, 92, '#0c121d');
    for (var i = 0; i < STAT_KEYS.length; i++) {
      var k = STAT_KEYS[i], m = STAT_META[k], s = sv.rpg.stats[k];
      var ry = 21 + i * 17;
      var need = xpForNext(s.lv);
      FONT.draw(g, m.name, 12, ry, m.col, '#05070b');
      FONT.draw(g, 'LV' + s.lv, 46, ry, '#ffffff', '#05070b');
      FONT.draw(g, m.desc, 74, ry, '#9eb2c6', '#05070b');
      UI.bar(g, 12, ry + 9, 178, 4, Math.min(1, s.xp / need), m.col, '#1e2838');
      var xpStr = s.xp + '/' + need;
      FONT.draw(g, xpStr, 244 - xpStr.length * 6, ry + 7, '#7e94ac', '#05070b');
    }

    // Swappable Gear Loadout (3 tap rows)
    UI.box(g, 6, 112, 244, 88, '#0c121d');
    var gearOK = wsUnlocked();
    FONT.draw(g, gearOK ? 'EQUIPMENT LOADOUT (TAP TO SWAP)' : 'LOADOUT - UNLOCK AT WAYSTATION WEST', 12, 116, gearOK ? '#7ff6ea' : '#ffb45a', '#05070b');
    var slots = [
      { slot: 'skel',  label: 'SKEL ', y: 129 },
      { slot: 'boots', label: 'BOOTS', y: 152 },
      { slot: 'pack',  label: 'PACK ', y: 175 }
    ];
    for (var si = 0; si < slots.length; si++) {
      var sl = slots[si], gi = gearInfo(sl.slot, sv.rpg.eq[sl.slot]);
      R(g, '#05070b', 11, sl.y - 1, 234, 20);
      R(g, gi.col, 12, sl.y, 232, 18);
      R(g, '#101824', 13, sl.y + 1, 230, 16);
      if (!gearOK) {
        FONT.draw(g, sl.label + ': < LOCKED >', 17, sl.y + 2, '#8a97a8', '#05070b');
        FONT.draw(g, 'UNLOCK AT WAYSTATION WEST (EPISODE 2)', 17, sl.y + 10, '#ffb45a', '#05070b');
      } else {
        FONT.draw(g, sl.label + ': < ' + gi.short + ' >', 17, sl.y + 2, gi.col, '#05070b');
        FONT.draw(g, gi.desc.slice(0, 36), 17, sl.y + 10, '#c8d8e8', '#05070b');
      }
    }

    pmBtn(g, 'BACK', 8, 204, 70, 15, 'plain');
    pmBtn(g, 'QUESTS', 86, 204, 84, 15, 'gold');
    pmBtn(g, 'CLOSE', 178, 204, 70, 15, 'open');
    var rr = [[12, 129, 232, 18], [12, 152, 232, 18], [12, 175, 232, 18], [8, 204, 70, 15], [86, 204, 84, 15], [178, 204, 70, 15]][rpgSel];
    kbRing(g, rr[0], rr[1], rr[2], rr[3]);
  }

  var rpgSel = 0;
  function kbRing(g, x, y, w, h) { var c = '#ffe066'; R(g, c, x - 2, y - 2, w + 4, 1); R(g, c, x - 2, y + h + 1, w + 4, 1); R(g, c, x - 2, y - 2, 1, h + 4); R(g, c, x + w + 1, y - 2, 1, h + 4); }
  function rpgInput(sv, cb) {
    var IN = root.IN, UI = root.UI, SND = root.SND;
    if (IN.ed.map || IN.ed.skip || IN.ed.menu) { cb.back(); if (SND) SND.sel(); return; }
    /* v34: keyboard cursor - SKEL / BOOTS / PACK rows, then BACK / QUESTS / CLOSE */
    if (IN.ed.up) { rpgSel = (rpgSel + 5) % 6; if (SND) SND.sel(); }
    if (IN.ed.down) { rpgSel = (rpgSel + 1) % 6; if (SND) SND.sel(); }
    if (IN.ed.left) { if (rpgSel >= 3) rpgSel = 3 + (rpgSel - 3 + 2) % 3; else rpgSel = (rpgSel + 2) % 3; if (SND) SND.sel(); }
    if (IN.ed.right) { if (rpgSel >= 3) rpgSel = 3 + (rpgSel - 3 + 1) % 3; else rpgSel = (rpgSel + 1) % 3; if (SND) SND.sel(); }
    if (IN.ed.enter || IN.ed.grab) {
      if (rpgSel < 3) { cycleEquip(sv, ['skel', 'boots', 'pack'][rpgSel]); if (SND) SND.sel(); cb.save(); }
      else if (rpgSel === 3) { cb.back(); if (SND) SND.sel(); }
      else if (rpgSel === 4) { cb.quests(); if (SND) SND.sel(); }
      else { cb.close(); if (SND) SND.sel(); }
      return;
    }
    IN.taps.forEach(function (t) {
      if (UI.hit(t, 12, 129, 232, 18)) { cycleEquip(sv, 'skel'); if (SND) SND.sel(); cb.save(); return; }
      if (UI.hit(t, 12, 152, 232, 18)) { cycleEquip(sv, 'boots'); if (SND) SND.sel(); cb.save(); return; }
      if (UI.hit(t, 12, 175, 232, 18)) { cycleEquip(sv, 'pack'); if (SND) SND.sel(); cb.save(); return; }
      if (UI.hit(t, 8, 204, 70, 15)) { cb.back(); if (SND) SND.sel(); return; }
      if (UI.hit(t, 86, 204, 84, 15)) { cb.quests(); if (SND) SND.sel(); return; }
      if (UI.hit(t, 178, 204, 70, 15)) { cb.close(); if (SND) SND.sel(); return; }
    });
  }

  var QROW = 18; // v30: 7 quests fit above the detail box
  function drawQuestsScreen(g, sv, pmBtn) {
    var UI = root.UI, FONT = root.FONT;
    R(g, '#07090e', 0, 0, 256, 224);
    var doneN = 0;
    for (var d = 0; d < QUESTS.length; d++) if (sv.rpg.quests[QUESTS[d].id].state === 'done') doneN++;
    FONT.center(g, 'SIDE QUEST LOG (' + doneN + '/' + QUESTS.length + ' DONE)', 6, '#ffe89a', '#05070b');

    for (var i = 0; i < QUESTS.length; i++) {
      var qd = QUESTS[i], qs = sv.rpg.quests[qd.id];
      var ry = 18 + i * QROW, sel = i === questSel, trk = sv.rpg.tracked === qd.id;
      R(g, '#05070b', 5, ry - 1, 246, QROW - 1);
      R(g, sel ? '#ffe066' : (trk ? '#58f0ff' : '#2a3a4e'), 6, ry, 244, QROW - 3);
      R(g, sel ? '#182636' : '#101824', 7, ry + 1, 242, QROW - 5);
      var stTag = qs.state === 'done' ? 'DONE' : qs.state === 'ready' ? 'TURN' : qs.state === 'active' ? (qd.target > 1 ? qs.prog + '/' + qd.target : 'ACTV') : 'NEW ';
      var stCol = qs.state === 'done' ? '#58e898' : qs.state === 'ready' ? '#ffe066' : qs.state === 'active' ? '#58f0ff' : '#8a9eb4';
      FONT.draw(g, (trk ? '*' : (sel ? '>' : ' ')) + qd.title, 10, ry + Math.floor((QROW - 9) / 2), sel ? '#ffffff' : '#d0deec', '#05070b');
      FONT.draw(g, stTag, 246 - stTag.length * 6, ry + Math.floor((QROW - 9) / 2), stCol, '#05070b');
    }

    var sq = QUESTS[questSel], sqs = sv.rpg.quests[sq.id];
    UI.box(g, 6, 148, 244, 52, '#0c121d');
    FONT.draw(g, 'GIVER: ' + sq.giverName, 12, 152, '#7ff6ea', '#05070b');
    var objLine = sqs.state === 'done' ? 'COMPLETED!' : sqs.state === 'ready' ? sq.readyShort : sq.objShort;
    FONT.draw(g, 'GOAL:  ' + objLine.slice(0, 31), 12, 164, '#ffffff', '#05070b');
    FONT.draw(g, 'REWARD:' + sq.rewardTxt.slice(0, 31), 12, 176, '#ffe89a', '#05070b');
    FONT.draw(g, sqs.state === 'avail' ? 'VISIT NPC UNDERGROUND TO ACCEPT' : (sv.rpg.tracked === sq.id ? 'CURRENTLY TRACKED ON HUD & MAP' : 'TAP TRACK TO PIN ON HUD & MAP'), 12, 188, '#90a6be', '#05070b');

    pmBtn(g, 'BACK', 8, 204, 70, 15, 'plain');
    var canTrack = sqs.state === 'active' || sqs.state === 'ready';
    pmBtn(g, sv.rpg.tracked === sq.id ? 'TRACKED' : 'TRACK', 86, 204, 84, 15, 'gold', sv.rpg.tracked === sq.id, canTrack);
    pmBtn(g, 'CLOSE', 178, 204, 70, 15, 'open');
  }

  function questsInput(sv, cb) {
    var IN = root.IN, UI = root.UI, SND = root.SND;
    if (IN.ed.map || IN.ed.skip || IN.ed.menu) { cb.back(); if (SND) SND.sel(); return; }
    if (IN.ed.up) { questSel = (questSel + QUESTS.length - 1) % QUESTS.length; if (SND) SND.sel(); }
    if (IN.ed.down) { questSel = (questSel + 1) % QUESTS.length; if (SND) SND.sel(); }
    if (IN.ed.enter || IN.ed.grab) {
      var tq = QUESTS[questSel], tqs = sv.rpg.quests[tq.id];
      if (tqs && (tqs.state === 'active' || tqs.state === 'ready')) { sv.rpg.tracked = tq.id; if (SND) SND.sel(); cb.save(); }
      else if (SND && SND.blip) SND.blip(1);
      return;
    }
    IN.taps.forEach(function (t) {
      for (var i = 0; i < QUESTS.length; i++) {
        if (UI.hit(t, 6, 18 + i * QROW, 244, QROW - 3)) { questSel = i; if (SND) SND.sel(); return; }
      }
      if (UI.hit(t, 8, 204, 70, 15)) { cb.back(); if (SND) SND.sel(); return; }
      if (UI.hit(t, 86, 204, 84, 15)) {
        var sq = QUESTS[questSel], sqs = sv.rpg.quests[sq.id];
        if (sqs && (sqs.state === 'active' || sqs.state === 'ready')) {
          sv.rpg.tracked = sq.id; if (SND) SND.sel(); cb.save();
        }
        return;
      }
      if (UI.hit(t, 178, 204, 70, 15)) { cb.close(); if (SND) SND.sel(); return; }
    });
  }

  root.C1RPG = {
    STAT_KEYS: STAT_KEYS,
    STAT_META: STAT_META,
    GEAR: GEAR,
    CRAFT_ITEMS: CRAFT_ITEMS,
    QUESTS: QUESTS,
    init: initWorld,
    ensureSave: ensureSave,
    porterLevel: porterLevel,
    getMods: getMods,
    awardXp: awardXp,
    advanceQuest: advanceQuest,
    takeCraftsmanTools: takeCraftsmanTools,
    getNpcQuestStatus: getNpcQuestStatus,
    handleNpcQuestTalk: handleNpcQuestTalk,
    cycleEquip: cycleEquip,
    craftItem: craftItem,
    gearInfo: gearInfo,
    getWeather: getWeather,
    setWeather: setWeather,
    update: update,
    getBossTargets: getBossTargets,
    onHematicBlast: onHematicBlast,
    onBtKill: onBtKill,
    onMuleKo: onMuleKo,
    onDelivery: onDelivery,
    onScan: onScan,
    onBuild: onBuild,
    promptText: promptText,
    pushEntities: pushEntities,
    drawWeatherAndFloats: drawWeatherAndFloats,
    drawHud: drawHud,
    drawMapMarkers: drawMapMarkers,
    drawRpgScreen: drawRpgScreen,
    rpgInput: rpgInput,
    drawQuestsScreen: drawQuestsScreen,
    questsInput: questsInput,
    debugState: function () {
      return {
        bosses: bosses,
        porters: porters,
        relicPos: relicPos,
        weather: getWeather(),
        activeBoss: activeBoss,
        lvlBanner: lvlBanner,
        floats: floats
      };
    }
  };
})(window);
