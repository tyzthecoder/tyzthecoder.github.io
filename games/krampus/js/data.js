'use strict';
// ================= defs =================
// Weapons: names per character index [krampus/jingle, santa]; 8 levels each, every level says exactly what changes.
const WDEF={
 lash:{n:['Chain Lash','Candy Cane Whip'],d:['Whip your chains at elves in front of you.','Also lashes behind you.','Damage +8.','Range and width +30%.','Damage +8. Hits knock elves further.','Cooldown -20%.','Lashes twice each swing.','Damage +12. Hits stun elves for 0.4s.'],upd:wLash},
 orbit:{n:['Iron Flails','Bauble Storm'],d:['2 spiked flails orbit you.','+1 flail.','Damage +5.','Orbit 25% wider and 30% faster.','+1 flail.','Damage +6.','+1 flail.','Flails hit twice as often.'],upd:wOrbit},
 rods:{n:['Birch Rute','Icicles'],d:['Throw a birch rod at the nearest elf.','+1 rod.','Damage +6.','Rods pierce 3 elves.','+1 rod.','Cooldown -25%.','+1 rod.','Rods pierce everything. Damage +8.'],upd:wRods},
 bombs:{n:['Coal Lumps','Boom Presents'],d:['Lob burning coal that explodes.','+1 lump.','Blast radius +25%.','Leaves burning coals on the ground.','Damage +12.','+1 lump.','Cooldown -20%.','Blast radius +25%. Damage +12.'],upd:wBombs},
 sack:{n:['Krampus Basket','Toy Sack Vortex'],d:['Open your basket and suck elves in.','Damage +3 per tick.','Radius +25%.','Lasts 0.8s longer.','Damage +4 per tick.','Cooldown -25%.','Radius +20%.','Slams shut at the end for 40 damage.'],upd:wSack},
 bell:{n:['Krampus Bells','Sleigh Bell'],d:['Ring a shockwave that knocks elves back.','Damage +6.','Radius +20%.','Cooldown -15%.','Damage +8.','A second echo ring follows.','Radius +20%.','The ring freezes elves for 1s.'],upd:wBell},
 shards:{n:['Ice Shards','Snowflake Shards'],d:['Fire a fan of 3 ice shards where you move.','+2 shards.','Damage +4.','Shards pierce 2 elves.','+2 shards.','Cooldown -25%.','Shards slow elves by 40%.','+3 shards. Damage +5.'],upd:wShards},
 yulelog:{n:['Burning Yule Log','Yule Log'],d:['Roll a burning log that leaves fire behind.','Fire lasts 50% longer.','+1 log.','Damage +8.','Logs are bigger.','+1 log.','Cooldown -25%.','Fire damage doubled.'],upd:wYule},
 candy:{n:['Stolen Candy Cane','Candy Boomerang'],d:['Throw a candy cane that comes back.','Damage +5.','+1 cane.','Flies 30% further and is bigger.','Damage +6.','+1 cane.','Spins faster: hits 2x as often.','+1 cane. Damage +8.'],upd:wCandy},
 santasack:{n:["Santa's Sack","Santa's Sack","Santa's Sack"],d:['Your sack bursts and flings exploding presents all around you.','+2 presents.','Damage +10.','Blast radius +25%.','+2 presents.','Cooldown -20%.','Damage +12.','+2 presents.'],upd:wSantaSack},
 wrench:{n:['Workshop Wrench','Workshop Wrench','Workshop Wrench'],d:['Throw a wrench that bounces between elves.','+2 bounces.','Damage +6.','+1 wrench.','+3 bounces.','Cooldown -25%.','+1 wrench.','Damage +10. Every hit sparks a small blast.'],upd:wWrench},
 naughty:{n:['Naughty List','Naughty List'],d:['Marks 3 elves. Marked elves take +25% damage, then get struck.','Marks +2 elves.','Strike damage +15.','Marked elves take +50% damage.','Marks +3 elves.','Cooldown -25%.','Strikes chain to a nearby elf.','Marks +5 elves. Strikes hit twice.'],upd:wNaughty}};
const WMAX=8;
const PDEF={
 hooves:{n:['Cloven Hoof','Snow Boots'],d:'+8% move speed.',max:5},
 horns:{n:['Bigger Horns','Extra Cookies'],d:'+10% damage.',max:5},
 tongue:{n:['Long Tongue','Jolly Pull'],d:'+35% pickup range.',max:5},
 yule:{n:['Krampusnacht','Elf Overtime'],d:'-7% weapon cooldown.',max:5},
 fur:{n:['Thick Pelt','Thick Coat'],d:'+20 max HP and +1 armor.',max:5},
 bigsack:{n:['Bigger Basket','Bigger Sack'],d:'+10% area.',max:5},
 wine:{n:['Schnapps','Mulled Wine'],d:'+0.4 HP regen per second.',max:5},
 extra:{n:['Extra Chains','Extra Hands'],d:'+1 projectile, flail or lash on every weapon.',max:2},
 luck:{n:['Black Cat','Lucky Sixpence'],d:'+12% luck: more crits, 4th card chance, better drops.',max:5},
 ledger:{n:['Naughty Ledger','Nice List'],d:'+10% XP gained.',max:5}};
// Evolutions: weapon at level 8 + this passive + a chest after 6:00
const EVO={lash:{p:'horns',n:['Hellfire Chain','Peppermint Lash']},orbit:{p:'fur',n:['Meat Grinder','Ornament Orbit']},rods:{p:'hooves',n:['Golden Rute','Blizzard Spikes']},bombs:{p:'wine',n:['Brimstone Coal','Mega Presents']},
 sack:{p:'bigsack',n:['Basket to Hell','Black Friday Sack']},bell:{p:'yule',n:['Krampuslauf Bells','Jingle Hell']},shards:{p:'tongue',n:['Blizzard','Whiteout']},yulelog:{p:'luck',n:['Yule Inferno','Yule Inferno']},
 candy:{p:'extra',n:['Peppermint Storm','Peppermint Storm']},naughty:{p:'ledger',n:['Eternal Damnation','The Final List']},
 santasack:{p:'ledger',n:['Sack of Plenty','Sack of Plenty','Sack of Plenty']},wrench:{p:'hooves',n:['Overtime Wrench','Overtime Wrench','Overtime Wrench']}};
// Jingle (elf) names
{const JN={lash:'Tinsel Whip',orbit:'Spinning Ornaments',rods:'Toy Darts',bombs:'Wrapped Bombs',sack:'Stocking Vortex',bell:'Workshop Bell',shards:'Ice Shards',yulelog:'Burning Yule Log',candy:'Candy Cane',naughty:'Naughty List',
  hooves:'Pointy Shoes',horns:'Sharper Tools',tongue:'Magnet Toy',yule:'Elf Overtime',fur:'Woolly Jumper',bigsack:'Bigger Stocking',wine:'Hot Cocoa',extra:'Extra Hands',luck:'Lucky Bell',ledger:'Work Ledger'};
 for(const T of[WDEF,PDEF])for(const k in T)if(T[k].n.length<3)T[k].n.push(JN[k]||T[k].n[1]);for(const k in EVO)if(EVO[k].n.length<3)EVO[k].n.push(EVO[k].n[1])}
// Signature weapons: only obtainable once that character is unlocked
for(const k in NEWW){const o=NEWW[k];WDEF[k]={n:[o.n,o.n,o.n],d:o.d,upd:o.upd};EVO[k]={p:o.p,n:[o.evo,o.evo,o.evo]};ICON_URL[k]=mkSprite(o.ic,IC_PAL).toDataURL()}
const SIG={};for(const k of OWN_S)SIG[k]='santa';for(const k of OWN_J)SIG[k]='jingle';
// Starting weapons each character can pick (Jingle can't start with the whip)
const CHAR_W={krampus:['lash','orbit','rods','bombs','sack','bell','shards','yulelog','naughty'],santa:OWN_S,jingle:OWN_J};
const EVO_T=360;
const LORE=['Krampusnacht is 5 December, the night before Saint Nicholas Day.','Saint Nicholas brought gifts to good children. Krampus brought coal and birch rods.','Krampus has one cloven goat hoof and one human foot.','His chains are said to stand for the Church binding the Devil.','Naughty children went in his basket, to be drowned, eaten or dragged to Hell.','In Styria, families kept a gold-painted birch bundle up all year as a warning.','It is a tradition to offer Krampus a glass of schnapps.','He has many names: Bartl, Klaubauf, Schmutzli, Parkelj, Krampusz.','Before Krampus there were the Perchten, masked devilish spirits of the Alps.','Krampus cards have been sent since the 1800s: Gruß vom Krampus, Greetings from Krampus.','In the Krampuslauf, people dressed as Krampus run through town ringing bells.','In the 1950s Austria handed out leaflets called Krampus Is an Evil Man.'];
const loreLine=()=>LORE[Math.random()*LORE.length|0];
// Enemies. spr = [normal, santa-mode]
const ET={
 elf:{n:'Elf',hp:8,spd:30,dmg:4,r:4.5,xp:1,gore:'elf',spr:['elfG','impA'],d:'Swarms you. Weak alone.'},
 elfR:{n:'Runner Elf',hp:10,spd:50,dmg:4,r:4.5,xp:2,gore:'elf',spr:['elfR','impB'],d:'Fast and twitchy.'},
 fat:{n:'Fat Elf',hp:60,spd:19,dmg:9,r:7.5,xp:6,gore:'elf',kb:.3,spr:['elfF','impF'],d:'Slow tank. Hard to push back.'},
 archer:{n:'Present Thrower',hp:14,spd:32,dmg:6,r:4.5,xp:3,gore:'elf',ranged:true,spr:['elfA','impD'],d:'Keeps its distance and throws presents.'},
 ginger:{n:'Gingerbread Bomb',hp:16,spd:46,dmg:0,r:4.5,xp:3,gore:'ginger',explode:true,spr:['ginger','ginger'],d:'Runs at you and explodes. Hurts other elves too.'},
 deer:{n:'Evil Reindeer',hp:34,spd:26,dmg:12,r:8,xp:6,gore:'deer',charge:true,spr:['deer','deer'],d:'Stops, aims, then charges in a straight line.'},
 shield:{n:'Shield Elf',hp:30,spd:26,dmg:6,r:5,xp:4,gore:'elf',shield:true,spr:['elfS','impS'],d:'Blocks most hits from the front. Use area damage.'},
 snow:{n:'Snowman',hp:50,spd:21,dmg:10,r:6.5,xp:6,gore:'snow',split:2,spr:['snow','snow'],d:'Splits into 2 snowballs when it dies.'},
 snowS:{n:'Snowball',hp:10,spd:36,dmg:5,r:4,xp:1,gore:'snow',spr:['snowS','snowS'],d:'What is left of a snowman.'},
 elfBoss:{n:'Head Elf',hp:520,spd:28,dmg:13,r:8,xp:40,mini:true,gore:'elf',spr:['elfP','impC'],d:'Elite. Drops a chest.'},
 snowG:{n:'Giant Snowman',hp:1700,spd:17,dmg:16,r:17,xp:120,mini:true,big:true,gore:'snow',split:6,spr:['snowG','snowG'],d:'4:00 mini-boss. Throws snowballs, splits into 6.'},
 elfGiant:{n:'Elf Foreman',hp:3600,spd:25,dmg:18,r:16,xp:200,mini:true,big:true,gore:'elf',spr:['elfGiant','impGiant'],d:'7:00 mini-boss. Calls in elves and charges.'},
 brk:{n:'Breakable',hp:1,spd:0,dmg:0,r:7,xp:0,prop:true,spr:[null,null]}};
const CHARS={
 krampus:{n:'KRAMPUS',d:'Chains, birch rods and a basket for naughty elves.',hp:120,spd:1,start:'lash',boss:'santa',unl:null,mod:{might:1.1,armor:1},pas:'FEEDS ON FEAR: kills heal you. +25% damage below 40% HP.'},
 santa:{n:'SANTA',d:'150 HP, a bit slower, very lucky. Krampus is the boss.',hp:150,spd:.92,start:'santasack',luck:.25,mod:{magnet:1.3,greed:1.5},pas:'NAUGHTY OR NICE: every chest gives at least 3 rewards. +50% gold.',boss:'krampus',unl:'Beat Santa at 10:00'},
 jingle:{n:'JINGLE',d:'A turncoat elf. Fast, fragile, 10% faster weapons.',hp:90,spd:1.18,start:'wrench',cd:.9,mod:{growth:1.2},pas:'OVERTIME: +20% XP and a free reroll every 5 levels.',boss:'santa',unl:'Kill 1,500 elves in total'}};
const SHOP={
 might:{n:'Might',d:'+5% damage',max:5,c:90},hp:{n:'Max HP',d:'+10 max HP',max:5,c:70},armor:{n:'Armor',d:'+1 armor',max:3,c:150},regen:{n:'Recovery',d:'+0.2 HP/s',max:3,c:120},
 speed:{n:'Speed',d:'+5% move speed',max:3,c:110},magnet:{n:'Magnet',d:'+20% pickup range',max:3,c:70},area:{n:'Area',d:'+5% area',max:3,c:140},cd:{n:'Cooldown',d:'-4% cooldown',max:3,c:170},
 luck:{n:'Luck',d:'+10% luck',max:3,c:140},greed:{n:'Greed',d:'+15% gold',max:4,c:90},growth:{n:'Growth',d:'+8% XP',max:4,c:110},
 reroll:{n:'Reroll',d:'+1 reroll per run',max:3,c:100},skip:{n:'Skip',d:'+1 skip per run',max:3,c:60},banish:{n:'Banish',d:'+1 banish per run',max:3,c:120},revive:{n:'Revival',d:'Come back once at 50% HP',max:1,c:900}};
const shopCost=(k,l)=>Math.round(SHOP[k].c*Math.pow(l+1,1.45)/10)*10;
const ACH=[
 {id:'first',n:'First Blood',d:'Kill your first elf.',k:'kills',v:1},
 {id:'k1000',n:'Elf Shredder',d:'Kill 1,000 elves in total.',k:'kills',v:1000},
 {id:'k10000',n:'Naughty Massacre',d:'Kill 10,000 elves in total.',k:'kills',v:10000},
 {id:'t5',n:'Still Standing',d:'Survive 5:00 in one run.',k:'maxT',v:300},
 {id:'t10',n:'Night Owl',d:'Survive 8:00 in one run.',k:'maxT',v:480},
 {id:'win',n:'Krampusnacht',d:'Beat the 10:00 boss.',k:'wins',v:1},
 {id:'nohit',n:'Untouchable',d:'Beat the boss without getting hit in the fight.',k:'nohit',v:1},
 {id:'evo',n:'Evolved',d:'Evolve a weapon.',k:'evos',v:1},
 {id:'evo4',n:'Mad Scientist',d:'Discover 4 evolutions.',k:'evoFound',v:4},
 {id:'combo',n:'Combo King',d:'Reach a 200 kill combo.',k:'combo',v:200},
 {id:'lvl30',n:'Overpowered',d:'Reach level 30 in a run.',k:'maxLvl',v:30},
 {id:'jackpot',n:'Jackpot',d:'Get 5 rewards from one chest.',k:'jackpot',v:1},
 {id:'rich',n:'Big Spender',d:'Spend 2,000 gold in the shop.',k:'spent',v:2000},
 {id:'endless',n:'It Never Ends',d:'Survive 15:00 in endless mode.',k:'maxT',v:900},
 {id:'jingle',n:'Traitor',d:'Unlock Jingle the elf.',k:'kills',v:1500}];
function sprKey(t){return ET[t].spr[G&&G.char==='santa'?1:0]}
const ni=()=>!G?0:G.char==='santa'?1:G.char==='jingle'?2:0;
const xpNeed=l=>Math.floor(8+l*4+Math.pow(l,1.55));


// ================= state =================
let G=null,selChar='krampus';
function makeState(char){
  return{char,t:0,kills:0,lvl:1,xp:0,need:xpNeed(1),pending:0,mode:'play',demo:false,gold:0,dmgBy:{},banished:{},hard:false,endless:false,bossN:0,
    p:{x:0,y:0,vx:0,vy:0,hp:120,maxHp:120,face:1,anim:0,moving:false,hurt:0,flash:0,foot:0,fs:0,atk:0,slow:0},hs:0,flash:0,lvlFx:0,smoke:[],allies:[],words:[],D:0,stare:0,rushT:0,watcher:null,phantom:null,face:0,hudGlitch:0,introT:0,dieT:0,dead:false,combo:0,comboT:0,maxCombo:0,ghosts:[],lastDir:[1,0],
    st:{might:1,area:1,cd:1,spd:1,magnet:1,armor:0,regen:0,amount:0,luck:0,growth:1,greed:1},
    weapons:[],passives:{},enemies:[],gems:[],items:[],halves:[],feet:[],proj:[],eproj:[],fx:[],nums:[],zones:[],arrows:[],
    spawnT:0,events:{},boss:null,winT:-1,shake:0,camX:-160,camY:-120,freezeT:0,blizzT:0,warnT:0,timeScale:1,gemStreak:0,gemT:0,rage:0,rageT:0,frenzy:false,propT:5,bossHits:0,revived:false,evos:0,chests:0}}
function addWeapon(id){G.weapons.push({id,lvl:1,t:.2,ang:0,balls:[]})}
function recalc(){const c=CHARS[G.char]||CHARS.krampus,S=(SAVE&&SAVE.shop)||{},s={might:1+.05*(S.might||0),area:1+.05*(S.area||0),cd:(c.cd||1)*Math.pow(.96,S.cd||0),spd:c.spd*(1+.05*(S.speed||0)),magnet:1+.2*(S.magnet||0),armor:S.armor||0,regen:.2*(S.regen||0),amount:0,luck:(c.luck||0)+.1*(S.luck||0),growth:1+.08*(S.growth||0),greed:1+.15*(S.greed||0)},P=G.passives;let hpB=10*(S.hp||0);
  for(const k in P){const l=P[k];if(k==='hooves')s.spd*=1+.08*l;if(k==='horns')s.might+=.1*l;if(k==='tongue')s.magnet+=.35*l;if(k==='yule')s.cd*=Math.pow(.93,l);if(k==='fur'){hpB+=20*l;s.armor+=l}if(k==='bigsack')s.area+=.1*l;if(k==='wine')s.regen+=.4*l;if(k==='extra')s.amount+=l;if(k==='luck')s.luck+=.12*l;if(k==='ledger')s.growth+=.1*l}
  if(G.hard)s.greed*=1.5;
  if(c.mod)for(const k in c.mod){if(k==='armor'||k==='amount')s[k]+=c.mod[k];else s[k]*=c.mod[k]}
  if(typeof pageStats==='function')pageStats(s);s.might*=G.dealMight||1;
  G.st=s;const old=G.p.maxHp;G.p.maxHp=c.hp+hpB;if(G.p.maxHp>old)G.p.hp+=G.p.maxHp-old;if(G.p.hp>G.p.maxHp)G.p.hp=G.p.maxHp}
