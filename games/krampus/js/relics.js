'use strict';
// ================= NAUGHTY LIST PAGES (relics), CURSE SHRINES, RANDOM EVENTS =================
const PAGEIMG=(()=>{const g=new PG(11,13);g.r(1,1,9,11,'#f4ecd8');g.r(1,1,9,1,'#c8b890');for(let i=0;i<4;i++)g.r(2,3+i*2,5+(i%2)*2,1,'#3a2a20');g.r(6,9,3,2,'#c8202a');g.p(9,12,'#c8b890');g.outline('#2a1a10');return g.cv()})();
const PAGES={
 p13:{n:'The Thirteenth',d:'Every 13th kill explodes.'},
 cursed:{n:'Cursed Chests',d:'Chests give double rewards, but every chest summons a horde.'},
 oath:{n:'Blood Oath',d:'You can never heal again. You deal 2x damage.'},
 glass:{n:'Glass Bones',d:'Max HP halved. +60% damage.'},
 greed:{n:'Page of Greed',d:'3x gold. Enemies have +30% HP.'},
 haste:{n:'Page of Haste',d:'You move 25% faster. So does everything else.'},
 vamp:{n:'Vampire Page',d:'Every 25 kills heals 3 HP.'},
 storm:{n:'Gem Storm',d:'Gems fly to you from anywhere. -15% XP.'},
 giant:{n:'Giant\'s Page',d:'+40% area. Weapons 15% slower.'},
 thorns:{n:'Thorned Page',d:'Getting hit blasts everything around you.'},
 frenzy:{n:'Endless Frenzy',d:'FRENZY is always on.'},
 luck:{n:'Black Cat Page',d:'+50% luck. No more healing items drop.'},
 elite:{n:'Page of Champions',d:'Elites come in pairs. Both drop chests.'},
 fury:{n:'Fury Page',d:'Rage charges 2x faster. You take 25% more damage.'},
 dark:{n:'The Dark Page',d:'The night gets much darker. +40% XP.'},
 chain:{n:'Chain Page',d:'Kills have a 12% chance to chain lightning to 3 elves.'}};
const PG_IDS=Object.keys(PAGES);
const pg=k=>G&&G.pages&&G.pages.includes(k);
function pageStats(s){if(!G||!G.pages)return;if(pg('greed'))s.greed*=3;if(pg('haste'))s.spd*=1.25;if(pg('storm'))s.growth*=.85;if(pg('giant')){s.area*=1.4;s.cd*=1.15}if(pg('luck'))s.luck+=.5;if(pg('dark'))s.growth*=1.4}
function pageDmg(){return(pg('oath')?2:1)*(pg('glass')?1.6:1)}
function grantPage(){const left=PG_IDS.filter(k=>!G.pages.includes(k));if(!left.length)return;const k=left[Math.random()*left.length|0];G.pages.push(k);
  if(SAVE){SAVE.pg=SAVE.pg||{};if(!SAVE.pg[k]){SAVE.pg[k]=1;saveNow()}}recalc();if(k==='glass'){G.p.maxHp=Math.round(G.p.maxHp*.5);G.p.hp=Math.min(G.p.hp,G.p.maxHp)}if(k==='oath')G.lastHp=G.p.hp;
  if(SAVE&&Object.keys(SAVE.pg||{}).length>=PG_IDS.length)setTimeout(()=>secretUnlock('w','finalpage','SECRET WEAPON UNLOCKED: THE FINAL PAGE'),1500);bigText(PAGES[k].n);toast('NAUGHTY LIST PAGE: '+PAGES[k].d.toUpperCase());sfx('evolve');G.flash=.3;invDirty=true}
// called from kill() for elites and mini-bosses
function maybePage(e){if(!(e.elite||e.mini)||e.boss)return;G.pages=G.pages||[];if(G.pages.length>=3)return;if(Math.random()<(G.pages.length?.3:.55))G.items.push({k:'page',x:e.x+8,y:e.y})}
function pageKill(e){const p=G.p;G.kc=(G.kc||0)+1;
  if(pg('p13')&&G.kc%13===0){explode(e.x,e.y,30*U,0,40*G.st.might,null)}
  if(pg('vamp')&&G.kc%25===0&&!pg('oath'))p.hp=Math.min(p.maxHp,p.hp+3);
  if(pg('chain')&&Math.random()<.12){let last=e;for(let i=0;i<3;i++){const o=enemiesNear(last.x,last.y,70*U).find(q=>q!==last&&!q.dead&&!q.prop);if(!o)break;dmgEnemy(o,30*G.st.might,0,0,40,null,true);FX({dr:drawZap,ax:last.x,ay:last.y-6,bx:o.x,by:o.y-6,life:.12});last=o}}}
function pageHurt(){if(pg('thorns')){const p=G.p;areaHit(p.x,p.y,55*U,60*G.st.might,null,260);G.fx.push({op:1,k:'rnova',x:p.x,y:p.y-12,t:0,dur:.3,R:55*U,hit:new Set(),dmg:0,life:1})}}
function pageUpdate(dt){if(!G.pages||!G.pages.length)return;const p=G.p;
  if(pg('oath')){if(G.lastHp!==undefined&&p.hp>G.lastHp)p.hp=G.lastHp;G.lastHp=p.hp}
  if(pg('frenzy'))G.frenzy=true;if(pg('storm'))for(const g of G.gems)g.mag=true;if(pg('dark'))G.D=Math.min(1,(G.D||0)+.3);
  if(pg('luck'))for(const it of G.items)if(it.k==='pie')it.k='gold'}
// ---- curse shrines: a dark deal, risk vs reward
const DEALS=[
 {n:'THE BUTCHER\'S DEAL',up:'+50% damage for the rest of the run',down:'Enemies get +40% HP',f:()=>{G.dealMight=(G.dealMight||1)*1.5;G.dealHp=(G.dealHp||1)*1.4}},
 {n:'THE MISER\'S DEAL',up:'+400 gold right now',down:'Lose 40% of your current HP',f:()=>{G.gold+=400;G.p.hp=Math.max(1,G.p.hp*.6)}},
 {n:'THE HUNGRY DEAL',up:'+1 level to every weapon',down:'Max HP -30%',f:()=>{for(const w of G.weapons)if(w.lvl<WMAX)w.lvl++;G.p.maxHp=Math.round(G.p.maxHp*.7);G.p.hp=Math.min(G.p.hp,G.p.maxHp);invDirty=true}},
 {n:'THE MOTH\'S DEAL',up:'Full heal and a full rage bar',down:'Double enemy spawns for 60 seconds',f:()=>{G.p.hp=G.p.maxHp;G.rage=100;G.dealSpawnT=60}},
 {n:'THE SCRIBE\'S DEAL',up:'A Naughty List Page',down:'Elites come in pairs for the rest of the run',f:()=>{grantPage();G.dealElite=true}}];
let curDeal=null;
function spawnShrine(){const p=G.p,a=Math.random()*6.28;G.shrine={x:p.x+Math.cos(a)*110*U,y:p.y+Math.sin(a)*80*U,t:0};toast('A DARK SHRINE HAS APPEARED');sfx('toll')}
function shrineUpdate(dt){const s=G.shrine;if(!s)return;s.t+=dt;if(s.t>40){G.shrine=null;return}const p=G.p;if(Math.hypot(p.x-s.x,p.y-s.y)<16*U){G.shrine=null;openDeal()}}
function openDeal(){curDeal=DEALS[Math.random()*DEALS.length|0];G.mode='shrine';joy.on=false;sfx('whisper');
  $('shrineP').innerHTML=`<h2>${curDeal.n}</h2><div class="deal"><div class="up">✚ ${curDeal.up}</div><div class="down">✖ ${curDeal.down}</div></div><div class="row"><button class="btn" data-d="take">TAKE THE DEAL</button><button class="btn alt" data-d="no">WALK AWAY</button></div>`;$('shrineOv').classList.add('show')}
function closeDeal(take){$('shrineOv').classList.remove('show');if(take&&curDeal){curDeal.f();recalc();bigText('DEAL STRUCK');sfx('roar');G.flash=.4;addShake(8)}else sfx('click');curDeal=null;G.mode='play'}
function drawShrine(T){const s=G.shrine;if(!s)return;const X=Math.round(s.x-cx),Y=Math.round(s.y-cy),k=Math.min(1,s.t*2);ctx.globalAlpha=k;
  px(X-7,Y-22,14,22,'#140a14');px(X-6,Y-21,12,20,'#2a1424');px(X-8,Y-24,16,3,'#140a14');px(X-1,Y-18,2,8,'#c8202a');px(X-3,Y-15,6,2,'#c8202a');
  const fl=Math.sin(T*9)>-.5;if(fl){px(X-5,Y-27,1,2,'#ff5a3a');px(X+4,Y-27,1,2,'#ff5a3a')}ctx.globalAlpha=k*(.5+Math.sin(T*3)*.2);pcircle(X,Y,20,'#c8202a',.5);ctx.globalAlpha=1;glowPush(X,Y-12,GLOW_RED,.7*k)}
// ---- random mid-run events
const EVENTS=['blackout','giftrain','uprising','bell','blizz'];
function eventUpdate(dt){if(G.endless&&G.t>600){}G.evT=(G.evT===undefined?70+Math.random()*30:G.evT)-dt;
  if(G.evT<=0&&!G.boss&&G.t<580){G.evT=80+Math.random()*40;runEvent(EVENTS[Math.random()*EVENTS.length|0])}
  if(G.blackT>0){G.blackT-=dt;G.D=1}
  if(G.dealSpawnT>0){G.dealSpawnT-=dt;G.spawnT+=dt*(.55+(G.pow||1)*.33)}
  if(!G.events.shrine1&&G.t>=210){G.events.shrine1=1;spawnShrine()}if(!G.events.shrine2&&G.t>=450){G.events.shrine2=1;spawnShrine()}
  shrineUpdate(dt)}
function runEvent(k){const p=G.p;
  if(k==='blackout'){G.blackT=14;toast('BLACKOUT. SOMETHING IS IN THE DARK.');sfx('drone');G.flash=0}
  else if(k==='giftrain'){toast('GIFT RAIN!');sfx('coin');for(let i=0;i<26;i++){const x=p.x+(Math.random()-.5)*W*.8,y=p.y+(Math.random()-.5)*H*.7;G.items.push({k:'gold',x,y,v:4+(Math.random()*6|0)})}if(Math.random()<.5)G.items.push({k:'chest',x:p.x+(Math.random()-.5)*120,y:p.y+(Math.random()-.5)*80})}
  else if(k==='uprising'){toast('UPRISING! THEY ALL CAME AT ONCE!');sfx('siren');const n=30,R=Math.max(W,H)*.55;for(let i=0;i<n;i++){const a=i/n*6.28;spawnEnemy(i%2?'elfR':'elf',p.x+Math.cos(a)*R,p.y+Math.sin(a)*R)}}
  else if(k==='bell'){toast('A CURSED BELL RINGS...');sfx('toll');setTimeout(()=>{if(!G||G.demo||G.mode==='over')return;const[x,y]=spawnPos();spawnEnemy(eliteType(),x,y,true);sfx('roar')},1500)}
  else if(k==='blizz'){if(!(G.blizzT>0)){G.blizzT=30;toast('A BLIZZARD ROLLS IN')}}}
// ================= SECRETS: 2 hidden characters, 3 hidden weapons =================
SPR.perchta={walk:frames(p=>perchtSpr(p,1.2,['#d8d4cc','#9a948a','#f4f0e8'],['#e8b830','#ffe14a'],'#1a1418'),8),idle:frames(p=>perchtSpr(p*.25,1.2,['#d8d4cc','#9a948a','#f4f0e8'],['#e8b830','#ffe14a'],'#1a1418'),4),atk:frames(()=>perchtSpr(.1,1.2,['#d8d4cc','#9a948a','#f4f0e8'],['#e8b830','#ffe14a'],'#1a1418'),1)};
SPR.watcher={walk:frames(p=>antleredSpr(p,.9),8),idle:frames(p=>antleredSpr(p*.25,.9),4),atk:frames(()=>antleredSpr(.1,.9),1)};
for(const ch of['perchta','watcher'])for(const k of['walk','idle','atk'])for(const f of SPR[ch][k])if(!f.r)f.r=redOf(f.s);
CHARS.perchta={n:'PERCHTA',d:'The Belly-Slitter herself. Slow and terrifying. Starts with an extra projectile.',hp:140,spd:.95,start:'bell',boss:'santa',unl:'??? Survive until 13:13. Yes, really',secret:'perchta',mod:{amount:1,might:.9},pas:'BELLS OF THE HUNT: +1 projectile on every weapon, -10% damage.'};
CHARS.watcher={n:'THE WATCHER',d:'It was never chasing you. It was waiting.',hp:100,spd:1.05,start:'watcheye',boss:'santa',luck:1,unl:'??? Touch the thing that watches you',secret:'watcher',pas:'IT SEES ALL: +100% luck. Elves close to you move slower.'};
CHAR_W.perchta=['bell','coalheart','sack','naughty','rods','yulelog','globe','ribbon','eggnog'];CHAR_W.watcher=['watcheye','finalpage','naughty','star','beam','shards','lights','orbit','candy'];
const SECRETW={coalheart:'??? A nearly empty heart, and a chest',watcheye:'??? Be very, very still',finalpage:'??? Collect every Naughty List Page'};
// Heart of Coal: a burning black aura that pulses
function wCoal(w,dt){const s=lv(w),p=G.p,R=(38+s.n*8)*U*s.ar;w.R=R;w.t-=dt;w.pt=(w.pt||2)-dt;
  if(w.t<=0){w.t=.4;for(const e of enemiesNear(p.x,p.y,R))if(canHit(e,'coal',.38))dmgEnemy(e,12*s.dm,0,0,0,'coalheart',true)}
  if(w.pt<=0){w.pt=(s.evo?1.6:2.8)*s.cd;G.fx.push({op:1,k:'rnova',x:p.x,y:p.y-10,t:0,dur:.35,R:R*1.5,hit:new Set(),dmg:0,life:1});areaHit(p.x,p.y,R*1.5,45*s.dm,'coalheart',160,s.sp?.4:0);sfx('boom')}
  if(Math.random()<.5)part('f',p.x+(Math.random()-.5)*R*1.4,p.y+(Math.random()-.5)*R,2,0,0,40,Math.random()<.5?'#ff3a1a':'#1a0a0a',2);
  if(!w.fx||w.fx.life<=0)w.fx=FX({w,u:f=>{f.life=9},dr:(f,T)=>{if(!G.weapons.includes(f.w)){f.life=0;return}const X=p.x-cx,Y=p.y-cy,r=f.w.R*(1+Math.sin(T*6)*.05);ctx.globalAlpha=.25;ctx.fillStyle='#1a0204';ctx.beginPath();ctx.ellipse(Math.round(X),Math.round(Y),r,r*.7,0,0,6.29);ctx.fill();ctx.globalAlpha=.8;pcircle(X,Y,r,'#ff3a1a',.7);ctx.globalAlpha=1;glowPush(X,Y,GLOW_RED,.3)},life:9})}
// The Watcher's Eye: an eye above you that beams the toughest thing on screen
function wEye(w,dt){const s=lv(w),p=G.p;w.ex=p.x+Math.sin(G.t*1.3)*14;w.ey=p.y-44+Math.sin(G.t*2)*3;w.t-=dt;
  if(w.t<=0){w.t=1.3*s.cd;const vis=onScreen().sort((a,b)=>b.hp-a.hp),n=1+(s.sp?2:0)+(s.evo?2:0)+s.amt;for(let i=0;i<Math.min(n,vis.length);i++){const e=vis[i];dmgEnemy(e,85*s.dm,0,0,60,'watcheye');if(!e.boss&&!e.big)e.stun=Math.max(e.stun||0,1);FX({dr:drawEyeBeam,ax:w.ex,ay:w.ey,bx:e.x,by:e.y-e.h/2,life:.18})}if(vis.length)sfx('static')}
  if(!w.fx||w.fx.life<=0)w.fx=FX({w,u:f=>{f.life=9},dr:(f,T)=>{const w2=f.w;if(!G.weapons.includes(w2)){f.life=0;return}const X=Math.round(w2.ex-cx),Y=Math.round(w2.ey-cy);px(X-6,Y-2,13,5,'#e8e4d8');px(X-4,Y-3,9,7,'#e8e4d8');px(X-2,Y-2,5,5,'#9fdcff');px(X-1,Y-1,3,3,'#050308');glowPush(X,Y,GLOW_GOLD,.4)},life:9})}
function drawEyeBeam(f){ctx.strokeStyle='#9fdcff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(Math.round(f.ax-cx),Math.round(f.ay-cy));ctx.lineTo(Math.round(f.bx-cx),Math.round(f.by-cy));ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke()}
// The Final Page: names get written down, and the named die
function wFinal(w,dt){const s=lv(w);w.t-=dt;if(w.t>0)return;w.t=3.6*s.cd*(s.evo?.6:1);const vis=onScreen().filter(e=>!e.prop),n=1+s.n+s.amt+(s.evo?2:0);
  for(let i=0;i<n&&vis.length;i++){const e=vis.splice(Math.random()*vis.length|0,1)[0],cap=320*s.dm;dmgEnemy(e,e.boss?cap*.5:e.hp<=cap?e.hp+1:cap,0,0,0,'finalpage',true);FX({dr:drawNamed,x:e.x,y:e.y-e.h-4,t:0,life:1});if(s.sp){const o=enemiesNear(e.x,e.y,60*U).find(q=>q!==e&&!q.dead&&!q.prop);if(o)dmgEnemy(o,cap*.5,0,0,0,'finalpage',true)}}sfx('mark')}
function drawNamed(f){f.t+=1/60;const X=Math.round(f.x-cx),Y=Math.round(f.y-cy-f.t*14);ctx.globalAlpha=Math.max(0,1-f.t);ctx.font='bold 8px Silkscreen,monospace';ctx.textAlign='center';ctx.fillStyle='#1a0204';ctx.fillText('NAUGHTY',X+1,Y+1);ctx.fillStyle='#ff2a3a';ctx.fillText('NAUGHTY',X,Y);ctx.textAlign='left';ctx.globalAlpha=1}
const HIDW={coalheart:{n:'Heart of Coal',d:mkD('A black, burning aura that pulses fire.','pulse size','Pulses stun elves.'),upd:wCoal,evo:'Heart of the Furnace',p:'wine',ic:["..k..k..",".kRkkRk.","kRrRRrRk","kRRrrRRk",".kRRRRk.","..kRRk..","...kk...","........"]},
 watcheye:{n:"The Watcher's Eye",d:mkD('An eye floats above you and beams the toughest elf on screen.','beam','Beams hit 2 more elves.'),upd:wEye,evo:'The Unblinking',p:'luck',ic:["........","..wwww..",".wwbbww.","wwbkkbww","wwbkkbww",".wwbbww.","..wwww..","........"]},
 finalpage:{n:'The Final Page',d:mkD('Names get written down. The named die.','name','Each name takes one more with it.'),upd:wFinal,evo:'The Last Name',p:'ledger',ic:[".wwwwww.",".wrrrrw.",".wwwwww.",".wrrrww.",".wwwwww.",".wrrrrw.",".wwwwww.",".wwwwrr."]}};
for(const k in HIDW){const o=HIDW[k];WDEF[k]={n:[o.n,o.n,o.n],d:o.d,upd:o.upd};EVO[k]={p:o.p,n:[o.evo,o.evo,o.evo]};ICON_URL[k]=mkSprite(o.ic,IC_PAL).toDataURL()}
function secretUnlock(kind,id,msg){if(!SAVE||G.demo)return;if(kind==='w'){if(SAVE.unl[id])return;SAVE.unl[id]=1}else{if(SAVE[id])return;SAVE[id]=true}saveNow();bigText('SECRET FOUND');toast(msg);sfx('evolve');G.flash=.5}
function secretUpdate(dt){const p=G.p;
  if(G.t>=793&&!SAVE.perchta)secretUnlock('c','perchta','SECRET CHARACTER UNLOCKED: PERCHTA');
  if(G.watcher&&Math.hypot(p.x-G.watcher.x,p.y-G.watcher.y)<16)secretUnlock('c','watcher','SECRET CHARACTER UNLOCKED: THE WATCHER');
  G.stillT=p.moving?0:(G.stillT||0)+dt;if(G.stillT>=60)secretUnlock('w','watcheye','SECRET WEAPON UNLOCKED: THE WATCHER\'S EYE');
  if(G.char==='watcher')for(const e of enemiesNear(p.x,p.y,45*U))e.slowT=Math.max(e.slowT||0,.3)}
