/* COLOSSUS game data. Edit numbers here to tune the game. */

/* ---- Weapons: kind = how it behaves (see game.js fire()) ----
   evo.with = passive needed (weapon at level 5 + that passive, then open a chest) */
const WEAPONS = {
  bolt:   {name:'Magic Bolt',     icon:'✦', kind:'bolt',   dmg:13, cd:0.75, amount:1, pierce:0, area:1,   speed:460, color:0xff4a4a, desc:'Fires at the nearest enemy.', evo:{with:'cooldown', name:'Hyper Bolt'}},
  spread: {name:'Scatter Shot',   icon:'⁂', kind:'spread', dmg:9,  cd:1.1,  amount:3, pierce:0, area:1,   speed:420, color:0xffb03b, desc:'A fan of pellets where you face.', evo:{with:'amount', name:'Confetti Cannon'}},
  orbit:  {name:'Spin Blades',    icon:'✣', kind:'orbit',  dmg:10, cd:0.5,  amount:2, pierce:0, area:1,   speed:3.2, color:0xd8e2ff, desc:'Blades circle around you.', evo:{with:'area', name:'Blender of Doom'}},
  aura:   {name:'Hot Sauce Aura', icon:'♨', kind:'aura',   dmg:6,  cd:0.45, amount:1, pierce:0, area:1,   speed:0,   color:0xff5a1f, desc:'Burns everything close to you.', evo:{with:'armor', name:'Ghost Pepper Zone'}},
  nova:   {name:'Shockwave',      icon:'◎', kind:'nova',   dmg:22, cd:2.4,  amount:1, pierce:0, area:1,   speed:0,   color:0x8fe3ff, desc:'A ring blast all around you.', evo:{with:'might', name:'Earthquake'}},
  boomer: {name:'Boomerang Sock', icon:'↺', kind:'boomer', dmg:16, cd:1.5,  amount:1, pierce:99,area:1,   speed:420, color:0x7dff6a, desc:'Flies out and comes back.', evo:{with:'speed', name:'Sock Tornado'}, cost:250},
  zap:    {name:'Zap',            icon:'ϟ', kind:'zap',    dmg:24, cd:1.7,  amount:2, pierce:0, area:1,   speed:0,   color:0xfff36a, desc:'Lightning hits random enemies.', evo:{with:'luck', name:'Thunder Pants'}, cost:400},
  mine:   {name:'Whoopee Mines',  icon:'✺', kind:'mine',   dmg:34, cd:1.9,  amount:1, pierce:0, area:1,   speed:0,   color:0xff6ad5, desc:'Drops mines that blow up.', evo:{with:'magnet', name:'Whoopee Cluster'}, cost:200},
  laser:  {name:'Laser Pointer',  icon:'⌁', kind:'laser',  dmg:9,  cd:0.2,  amount:1, pierce:0, area:1,   speed:2.2, color:0xff2244, desc:'A spinning laser beam.', evo:{with:'hp', name:'Death Ray'}},
  duck:   {name:'Rubber Duck',    icon:'🦆', kind:'bounce', dmg:15, cd:1.3,  amount:1, pierce:3, area:1,   speed:380, color:0xffe14a, desc:'Bounces from enemy to enemy.', evo:{with:'hp', name:'Mega Duck'}},
  meteor: {name:'Meteor Toast',   icon:'☄', kind:'meteor', dmg:45, cd:2.8,  amount:1, pierce:0, area:1,   speed:0,   color:0xffa24a, desc:'Toast falls from the sky.', evo:{with:'area', name:'Breakfast Apocalypse'}, cost:300},
  plane:  {name:'Paper Planes',   icon:'✈', kind:'homing', dmg:11, cd:1.0,  amount:2, pierce:0, area:1,   speed:300, color:0xeaeaea, desc:'Planes that chase enemies.', evo:{with:'might', name:'Jet Squadron'}},
  // secret: only found in hidden rooms, never offered on level-up until found
  spatula:{name:'Golden Spatula', icon:'⚚', kind:'whip',   dmg:40, cd:1.1,  amount:1, pierce:0, area:1,   speed:0,   color:0xffd700, desc:'Slaps both sides. Very hard.', evo:{with:'luck', name:'Divine Flipper'}, secret:true},
};
/* Secret evolutions: both weapons at level 5, then open a chest. Never listed anywhere. */
const SECRET_EVOS = [
  {a:'duck',  b:'aura',  name:'Spicy Duck'},
  {a:'zap',   b:'laser', name:'Disco Inferno'},
  {a:'boomer',b:'orbit', name:'Washing Machine'},
];

const PASSIVES = {
  might:    {name:'Protein Shake',    icon:'💪', desc:'+12% damage'},
  area:     {name:'Big Hat',          icon:'🎩', desc:'+12% area'},
  cooldown: {name:'Energy Drink',     icon:'⚡', desc:'Weapons fire 7% faster'},
  speed:    {name:'Sneakers',         icon:'👟', desc:'+10% move speed'},
  magnet:   {name:'Fridge Magnet',    icon:'🧲', desc:'+35% pickup range'},
  armor:    {name:'Cardboard Armour', icon:'📦', desc:'Take 8% less damage'},
  luck:     {name:'Lucky Sock',       icon:'🍀', desc:'More crits, coins and card choices'},
  hp:       {name:'Snack Pack',       icon:'🍪', desc:'+20 max HP and slow healing'},
  amount:   {name:'Clone Juice',      icon:'🧪', desc:'+1 projectile (levels 1, 3, 5)'},
};

/* ---- Characters: each has a different playstyle flag that game.js checks ---- */
const CHARS = {
  spark:  {name:'Spark',   tex:'h_spark',  color:0xff3b3b, hp:100, speed:180, start:'bolt',  desc:'Quick runner. Fires magic bolts at whatever is closest.'},
  brick:  {name:'Brick',   tex:'h_brick',  color:0xb0743c, hp:200, speed:135, start:'aura',  ram:true, armor:0.4, desc:'Huge and slow. Body-slams anything he touches and takes 40% less damage.'},
  tess:   {name:'Tess',    tex:'h_tess',   color:0x3be0ff, hp:110,  speed:165, start:'laser', plant:true, desc:'Turret girl. Stand still: guns fire 2× faster and hit 50% harder. Moving slows them.'},
  gremlin:{name:'Gremlin', tex:'h_gremlin',color:0x7dff4a, hp:80,  speed:170, start:'plane', minions:true, desc:'Summoner. Kills can release little gremlins that hunt enemies and go boom.'},
  mirror: {name:'Mirror',  tex:'h_mirror', color:0xd0d0ff, hp:100, speed:170, start:'spread',mirror:true, unlock:{runs:5}, desc:'Every shot fires a copy backwards. Unlocks after 5 runs.'},
  statue: {name:'Statue',  tex:'h_statue', color:0x9a9a9a, hp:160, speed:0,   start:'nova', start2:'orbit', noMove:true, armor:0.5, secret:true, desc:'Cannot move. Ever. Stone skin, huge pickup range and +60% damage.'},
  duck:   {name:'Duck',    tex:'h_duck',   color:0xffe14a, hp:100, speed:175, start:'duck',  onlyDuck:true, secret:true, desc:'Only ducks. Every level-up adds another duck.'},
  crimson:{name:'Crimson', tex:'h_crimson',color:0xff0033, hp:66,  speed:185, start:'bolt',  chain:true, secret:true, desc:'Every kill explodes. Pressed the button, didn\'t you?'},
};
const SECRET_HINT = {statue:'???', duck:'???', crimson:'???'};

/* ---- Enemies (hp is multiplied by zone and time) ---- */
const ENEMY = {
  walker: {art:'walker', pal:[0x8fbf6a,0xff3b3b], hp:12, speed:62,  dmg:8,  xp:1, r:13, scale:0.72},
  runner: {art:'runner', pal:[0xb04a3a,0xffd23f], hp:8,  speed:115, dmg:6,  xp:1, r:11, scale:0.62},
  tank:   {art:'tank',   pal:[0x8a5a3a,0xffd23f], hp:55, speed:42,  dmg:14, xp:4, r:20, scale:1.0},
  spitter:{art:'spitter',pal:[0x9a4ad0,0x7dff4a], hp:18, speed:50,  dmg:7,  xp:2, r:13, scale:0.72, beh:'shoot'},
  ghost:  {art:'ghost',  pal:[0xd8f0ff,0x6aff9e], hp:14, speed:78,  dmg:8,  xp:2, r:13, scale:0.74, beh:'wobble', blood:0x9fffe0},
  bomber: {art:'bomber', pal:[0x3a3a4a,0xffd23f], hp:10, speed:105, dmg:0,  xp:2, r:12, scale:0.62, beh:'bomb', blood:0x333333},
  slime:  {art:'slime',  pal:[0x6aff7a,0xffffff], hp:26, speed:55,  dmg:8,  xp:2, r:15, scale:0.78, split:true},
  charger:{art:'charger',pal:[0x7a5a4a,0xff3b3b], hp:34, speed:48,  dmg:16, xp:3, r:16, scale:0.85, beh:'dash'},
};

/* ---- Zones: 3 are picked at random each run ---- */
const ZONES = {
  flood: {name:'Flooded Mall', bg:0x123a55, line:0x1d5278, hazard:'water', tint:[0x5fd3ff,0x9df0ff,0x3a7bd5,0x7ab8ff], mix:['walker','runner','tank','spitter','slime','bomber'],
          pal:[[0x6fa8a0,0xff3b3b],[0x3a7bd5,0x9df0ff],[0x4a7a9a,0xffd23f],[0x2aa7c8,0x9df0ff],[0x3ad0ff,0xffffff],[0x2a4a6a,0xffd23f]], fog:0x9ad0ff, amb:'rain', ambC:0x9ad0ff,
          boss:{name:'MALL COP KRAKEN', art:'spitter', color:0x2a6aff, acc:0x9df0ff, pattern:'burst'}, hint:'Water slows you down'},
  neon:  {name:'Neon City', bg:0x1a0f2e, line:0x3b1f66, hazard:'traffic', tint:[0xff3df0,0x3dffe8,0xffe83d,0xa03dff], mix:['runner','walker','spitter','tank','charger','bomber'],
          pal:[[0xff3df0,0x3dffe8],[0x8a6aff,0xff3df0],[0x3dffe8,0xff3df0],[0x6a3aa0,0x3dffe8],[0xffe83d,0xff3df0],[0x3a3a5a,0x3dffe8]], fog:0xff60f0, amb:'rain', ambC:0xc0a0ff,
          boss:{name:'TURBO TAXI', art:'charger', color:0xffe83d, acc:0xff3df0, pattern:'charge'}, hint:'Watch out for traffic'},
  grave: {name:'Graveyard', bg:0x1b2418, line:0x2c3a26, hazard:'rise', tint:[0x9fff7a,0xc8c8c8,0x6aff9e,0xb0a0ff], mix:['walker','ghost','tank','runner','slime','charger'],
          pal:[[0x8fbf6a,0xff3b3b],[0xd8f0ff,0x6aff9e],[0x6a7a5a,0xff3b3b],[0xa89a88,0xff3b3b],[0x6aff9e,0xd8ffd0],[0x7a6a5a,0x9fff7a]], fog:0xa8d0a8, amb:'firefly', ambC:0xb8ff6a,
          boss:{name:'THE BONE BARON', art:'walker', color:0xe8e0c8, acc:0x6aff9e, pattern:'summon'}, hint:'The dead rise around you'},
  lava:  {name:'Lava Labs', bg:0x2a1010, line:0x441a14, hazard:'lava', tint:[0xff7a3d,0xffc23d,0xff3d3d,0xffa0a0], mix:['walker','spitter','runner','tank','bomber','charger'],
          pal:[[0xc85a3a,0xffd23f],[0xff7a3d,0xffd23f],[0xff3d3d,0xffd23f],[0x8a3a2a,0xff7a3d],[0x5a2a1a,0xffd23f],[0xb04a2a,0xffd23f]], fog:0x803020, amb:'ember', ambC:0xff8a3a,
          boss:{name:'DR. MAGMA', art:'tank', color:0xff5a1f, acc:0xffd23f, pattern:'burst'}, hint:'Fire bursts from the floor'},
  ice:   {name:'Freezer Aisle', bg:0x16303a, line:0x234a58, hazard:'ice', tint:[0xbff4ff,0xffffff,0x7ad9ff,0xd0c0ff], mix:['runner','ghost','walker','tank','slime','charger'],
          pal:[[0x9ad0ff,0x3b6aff],[0xe8f8ff,0x7ad9ff],[0x8ab8d0,0x3b6aff],[0x6a8ab0,0xbff4ff],[0xbff4ff,0xffffff],[0x5a7a9a,0xbff4ff]], fog:0xe0f8ff, amb:'snow', ambC:0xffffff,
          boss:{name:'BRAIN FREEZE', art:'slime', color:0x9ae8ff, acc:0xffffff, pattern:'charge'}, hint:'It\'s slippery in here'},
};

/* ---- Weekly Colossus: rotates each week. hp = shared health for the whole site.
   Tune hp so the school kills it in ~4-6 days. ---- */
const COLOSSI = [
  {id:'gorgatron', name:'GORGATRON THE WALL', hp:3000000, color:0x9a8a7a, eye:0xff3b3b, bg:0x221c18, line:0x342a22, gimmick:'shield', attacks:['swipe','ring','slam','summon'], reward:'stone', gimmickText:'Shielded until you kill its orbs'},
  {id:'splitzilla',name:'SPLITZILLA',         hp:3000000, color:0x6aff7a, eye:0xffd23f, bg:0x0f2216, line:0x1a3a24, gimmick:'split',  attacks:['spiral','swipe','slam'],        reward:'slime', gimmickText:'Splits in half'},
  {id:'flipnado',  name:'FLIPNADO',           hp:3000000, color:0x8fa8ff, eye:0xffffff, bg:0x121633, line:0x1f2550, gimmick:'flip',   attacks:['spiral','swipe','ring'],        reward:'storm', gimmickText:'Flips the screen'},
  {id:'maw',       name:'THE MEGABYTE MAW',   hp:3000000, color:0xff3b8a, eye:0x3bffea, bg:0x22101c, line:0x3a1a30, gimmick:'hell',   attacks:['spiral','swipe','ring','summon'],reward:'glitch', gimmickText:'Bullet storm'},
];
const COLOSSUS_MIN_HP = 3000000; // must match the rules (killedAt check)
const RUN_DMG_CAP = 500000;      // must match the rules (max Colossus damage per run). A strong run does ~150-250k.

/* ---- Modifiers ---- */
const DAILY_MODS = {
  double: {name:'Double Speed',    desc:'Everything moves twice as fast.'},
  glass:  {name:'Glass Cannon',    desc:'You deal 2× damage but have half HP.'},
  one:    {name:'One Weapon Only', desc:'Just one weapon. Passives are fine.'},
  giant:  {name:'Giant Enemies',   desc:'Enemies are huge and tougher.'},
  bighead:{name:'Big Head Mode',   desc:'Everyone has an enormous head.'},
  swarm:  {name:'Swarm',           desc:'Twice the enemies, half the health.'},
  vampire:{name:'Vampire',         desc:'Kills heal you. Snacks don\'t.'},
};
const OPT_MODS = {
  tough:  {name:'Tough Crowd', desc:'Enemies have +60% health', bonus:0.15},
  zoom:   {name:'Zoomies',     desc:'Enemies are 30% faster',   bonus:0.15},
  nosnack:{name:'No Snacks',   desc:'No healing pickups',       bonus:0.1},
  paper:  {name:'Paper Skin',  desc:'You take double damage',   bonus:0.1},
};

/* ---- Cosmetics (never paid: earned from milestones, secrets and Colossus kills) ---- */
const COSMETICS = {
  skin: {
    classic:{name:'Classic', how:''},
    gold:   {name:'Gold',    tint:0xffd23f, how:'Play 10 runs'},
    shadow: {name:'Shadow',  tint:0x444466, how:'Kill 5,000 enemies in total'},
    stone:  {name:'Stone',   tint:0x9a8a7a, how:'Help kill Gorgatron'},
    slime:  {name:'Slime',   tint:0x6aff7a, how:'Help kill Splitzilla'},
    storm:  {name:'Storm',   tint:0x8fa8ff, how:'Help kill Flipnado'},
    glitch: {name:'Glitch',  tint:0xff3b8a, how:'Help kill the Megabyte Maw'},
  },
  trail: {
    none:   {name:'None', how:''},
    fire:   {name:'Fire',    color:0xff5a1f, how:'Reach level 30 in a run'},
    sparkle:{name:'Sparkle', color:0xfff36a, how:'Find a hidden room'},
    void:   {name:'Void',    color:0x8a3bff, how:'Discover a secret evolution'},
  },
  color: {
    white:  {name:'White',   hex:'#ffffff', how:''},
    red:    {name:'Red',     hex:'#ff3b3b', how:'Deal 50,000 Colossus damage in total'},
    gold:   {name:'Gold',    hex:'#ffd23f', how:'Help kill any Colossus'},
    cyan:   {name:'Cyan',    hex:'#3be0ff', how:'Finish 3 runs'},
    crimson:{name:'Crimson', hex:'#ff0033', how:'???'},
  },
};

/* ---- Time helpers (UK time, weeks reset Monday 00:00) ---- */
const UK = (() => {
  const fmt = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/London', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'});
  const parts = (t=Date.now()) => { const o={}; for (const p of fmt.formatToParts(new Date(t))) o[p.type]=p.value;
    const y=+o.year, m=+o.month, d=+o.day, H=+o.hour, M=+o.minute, S=+o.second;
    const dayUTC = Date.UTC(y,m-1,d); return {y,m,d,H,M,S, dow:(new Date(dayUTC).getUTCDay()+6)%7, dayUTC, offset: Date.UTC(y,m-1,d,H,M,S) - Math.floor(t/1000)*1000}; };
  const iso = ms => new Date(ms).toISOString().slice(0,10);
  const EPOCH = Date.UTC(2026,0,5); // a Monday
  return {
    parts,
    day: (t) => iso(parts(t).dayUTC),
    week(t=Date.now()){ const p=parts(t); const mon=p.dayUTC - p.dow*864e5; return {id:iso(mon), index:Math.round((mon-EPOCH)/6048e5), start: mon - p.offset, end: mon + 6048e5 - p.offset}; },
    weekStart(id){ const mon=Date.parse(id+'T00:00:00Z'); return mon - parts(mon).offset; },
    weekBefore(id, n=1){ return iso(Date.parse(id+'T00:00:00Z') - n*6048e5); },
  };
})();
function seeded(str){ let h=2166136261; for (const c of str) h=Math.imul(h^c.charCodeAt(0),16777619); return () => { h+=0x6D2B79F5; let t=h; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
function colossusFor(weekId){ const i = Math.round((Date.parse(weekId+'T00:00:00Z')-Date.UTC(2026,0,5))/6048e5); return COLOSSI[((i%COLOSSI.length)+COLOSSI.length)%COLOSSI.length]; }
function dailyMod(t=Date.now()){ const k=Object.keys(DAILY_MODS); return k[Math.floor(seeded('mod'+UK.day(t))()*k.length)]; }

/* Events, all on UK clock so the whole school sees them at once.
   Returns [{id,name,desc,start,end}] active now or upcoming within 7 days. */
function events(t=Date.now()){
  const out=[], p=UK.parts(t), dayStart = t - ((p.H*60+p.M)*60+p.S)*1000; // UK midnight today (close enough across DST)
  for (let i=-1;i<8;i++){
    const d0 = dayStart + i*864e5, dp=UK.parts(d0+43200e3), dayId=UK.day(d0+43200e3), wk=UK.week(d0+43200e3).id;
    if (dp.dow<5) out.push({id:'lunch', name:'LUNCH RUSH', desc:'2× Colossus damage', start:d0+(12*60+30)*6e4, end:d0+(13*60+30)*6e4});
    const r=seeded('horde'+wk); if (Math.floor(r()*7)===dp.dow) out.push({id:'horde', name:'HORDE NIGHT', desc:'Huge enemy waves', start:d0+18*36e5, end:d0+21*36e5});
    const h=7+Math.floor(seeded('gold'+dayId)()*14); out.push({id:'gold', name:'GOLD HOUR', desc:'2× coins', start:d0+h*36e5, end:d0+(h+1)*36e5});
  }
  return out.filter(e=>e.end>t).sort((a,b)=>a.start-b.start);
}
const activeEvent = (id, t=Date.now()) => events(t).some(e=>e.id===id && e.start<=t);

if (typeof module !== 'undefined') module.exports = {WEAPONS, PASSIVES, CHARS, ZONES, COLOSSI, UK, events, dailyMod, colossusFor, seeded, RUN_DMG_CAP, COLOSSUS_MIN_HP};
