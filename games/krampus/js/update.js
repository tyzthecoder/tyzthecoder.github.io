'use strict';
// ================= update =================
function readInput(){let ix=0,iy=0;
  if(keys.KeyA||keys.ArrowLeft)ix--;if(keys.KeyD||keys.ArrowRight)ix++;if(keys.KeyW||keys.ArrowUp)iy--;if(keys.KeyS||keys.ArrowDown)iy++;
  if(joy.on){const dx=joy.x-joy.sx,dy=joy.y-joy.sy,d=Math.hypot(dx,dy);if(d>6){const m=Math.min(1,d/45);ix=dx/d*m;iy=dy/d*m}}
  if(pad.x||pad.y){ix=pad.x;iy=pad.y}
  return[ix,iy]}
function update(dt){
  const p=G.p;G.t+=dt;
  let[ix,iy]=readInput();if(G.mode!=='play'){ix=0;iy=0}
  const il=Math.hypot(ix,iy);if(il>1){ix/=il;iy/=il}
  const spd=74*U*G.st.spd*(G.rageT>0?1.35:1)*(1-p.slow)*(G.blizzT>0?.85:1),k=Math.min(1,dt*26);if(il>.1)G.lastDir=[ix/Math.max(il,.01),iy/Math.max(il,.01)];
  p.dcd=(p.dcd||0)-dt;if(p.dash>0){p.dash-=dt;p.vx=p.ddx*spd*3.4;p.vy=p.ddy*spd*3.4;if(G.ghosts.length<20)G.ghosts.push({x:p.x,y:p.y,face:p.face,fr:SPR[G.char].walk[Math.floor(p.anim)%8],a:.55});part('k',p.x,p.y,2,(Math.random()-.5)*30,(Math.random()-.5)*20,30,'#ffffff',Math.random()<.4?2:1)}else{p.vx+=(ix*spd-p.vx)*k;p.vy+=(iy*spd-p.vy)*k}
  if(G.mode==='play')dread(dt);
  G.comboT-=dt;if(G.comboT<=0)G.combo=0;G.ucT=(G.ucT||0)-dt;if(G.ucT<=0&&G.mode==='play'){G.ucT=1;checkUnlocks();checkAch()}
  for(const gh of G.ghosts)gh.a-=dt*2.2;if(G.ghosts.length&&G.ghosts[0].a<=0)G.ghosts=G.ghosts.filter(gh=>gh.a>0);
  if(G.winT<0){p.x+=p.vx*dt;p.y+=p.vy*dt}
  if(G.blizzT>0){G.blizzT-=dt;p.x+=Math.sin(G.t*.7)*10*U*dt;if(G.blizzT<=0)toast('THE BLIZZARD PASSES')}
  if(G.freezeT>0)G.freezeT-=dt;if(G.warnT>0){G.warnT-=dt;if(G.warnT<=0)$('warn2').classList.remove('show')}
  p.moving=il>.1;if(ix>.15)p.face=1;else if(ix<-.15)p.face=-1;
  if(p.moving){p.anim+=dt*11*Math.min(1.4,G.st.spd);p.foot-=dt;if(p.foot<=0){p.foot=.15;p.fs^=1;G.feet.push({x:p.x+(p.fs?-3:2),y:p.y-1,a:1});if(G.feet.length>80)G.feet.shift();part('k',p.x-p.face*3,p.y,1,-p.vx*.3+(Math.random()-.5)*20,-p.vy*.3+(Math.random()-.5)*10,30+Math.random()*30,'#ffffff',1)}}else p.anim=0;
  p.hurt-=dt;p.flash-=dt;p.atk-=dt;G.hitT=(G.hitT||0)-dt;p.hp=Math.min(p.maxHp,p.hp+G.st.regen*dt);
  G.fadeT=(G.fadeT||0)-dt;if(G.fadeT<=0){G.fadeT=1.5;fadeStains()}
  gridBuild();
  if(G.winT<0&&G.mode==='play'){const wd=dt*(G.frenzy?1.2:1);for(const w of G.weapons)WDEF[w.id].upd(w,wd);opUpdate(dt)}
  if(G.winT<0&&G.mode==='play')timeline(dt);
  updArrows(dt);
  for(const al of G.allies){al.x+=al.vx*dt;al.ph+=dt;if(Math.random()<.4)part('k',al.x-6,al.y,1,-40+(Math.random()-.5)*20,(Math.random()-.5)*10,30,'#ffffff',1);for(const e of enemiesNear(al.x,al.y-10,16*U))if(!e.prop){if(al.ghost){if(canHit(e,'gh',.5))dmgEnemy(e,70*G.st.might,al.vx,0,200,'bell',true)}else dmgEnemy(e,e.mini||e.boss?40:999,1,0,200,null,true)}}
  if(G.allies.length)G.allies=G.allies.filter(al=>al.vx>0?al.x<G.camX+W+120:al.x>G.camX-120);
  updEnemies(dt);updBoss(dt);updZones(dt);
  // weapon effects
  for(const f of G.fx){if(f.op){opFx(f,dt);continue}
    if(f.k==='lash'){if(f.delay>0){f.delay-=dt;continue}if(!f.done){f.done=true;sfx('lash');p.atk=.18;p.atkDir=f.dir;const y0=p.y-20+f.yo;let hit=0;
        gridQuery(p.x+f.dir*f.len/2,y0+10,f.len/2+f.hh+20,e=>{const ex=e.x-p.x,ey=(e.y-e.h/2)-y0;if(ex*f.dir>-6&&ex*f.dir<f.len+e.r&&Math.abs(ey)<f.hh+e.r){dmgEnemy(e,f.dmg,f.dir,ey*.02,f.kb,'lash');if(f.stun&&!e.boss&&!e.big)e.stun=f.stun;hit++}});
        if(hit){sfx('clack');if(f.evo)for(let i=0;i<6;i++)part('f',p.x+f.dir*Math.random()*f.len,p.y,14,(Math.random()-.5)*30,(Math.random()-.5)*20,40,'#ffb040',1)}}
      f.life-=dt}
    else if(f.k==='vortex'){f.life-=dt;f.ang+=dt*6;f.tick-=dt;const hit=f.tick<=0;if(hit)f.tick=.2;const end=f.life<=0&&f.slam;
      for(const e of enemiesNear(p.x,p.y,f.r)){const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;if(!e.boss&&!e.prop&&d>10){e.x+=dx/d*70*U*dt*(e.mini?.3:1);e.y+=dy/d*70*U*dt*(e.mini?.3:1)}if(hit)dmgEnemy(e,f.dmg,-dx,-dy,0,'sack',true);if(end)dmgEnemy(e,f.slam,-dx,-dy,200,'sack',true)}
      if(end){addShake(4);sfx('slam')}
      if(Math.random()<.8){const a=Math.random()*6.28;part('v',p.x+Math.cos(a)*f.r,p.y+Math.sin(a)*f.r*.8,2,0,0,0,G.char==='santa'?'#ffd23f':'#9a5aef',1)}}
    else if(f.k==='ring'){f.t+=dt;if(f.t<0)continue;const r=f.R*Math.min(1,f.t/f.dur);gridQuery(f.x,f.y+10,r+20,e=>{if(f.hit.has(e))return;const dx=e.x-f.x,dy=(e.y-e.h/2)-f.y,d=Math.hypot(dx,dy);if(d<r+4){f.hit.add(e);dmgEnemy(e,f.dmg,dx,dy,170,'bell',true);if(f.stun&&!e.boss&&!e.big)e.stun=f.stun}});f.life=f.dur+.15-f.t}
    else if(f.k==='boom'||f.k==='bolt'){f.life-=dt}
    else if(f.k==='strike'){f.t-=dt;if(f.t<=0){f.life=0;const e=f.e;if(!e.dead){const hitOne=t=>{G.fx.push({k:'bolt',x:t.x,y:t.y,life:.22,max:.22});dmgEnemy(t,f.dmg,0,1,60,'naughty',true)};hitOne(e);if(f.twice&&!e.dead)hitOne(e);
        if(f.chain||f.evo){const os=enemiesNear(e.x,e.y,(f.evo?110:60)*U).filter(o=>o!==e&&!o.prop).slice(0,f.evo?4:1);for(const o of os)hitOne(o)}if(f.evo)G.redF=.25;sfx('strike')}}}
    else if(f.k==='fire'){f.life-=dt;f.tick-=dt;if(f.tick<=0){f.tick=.3;for(const e of enemiesNear(f.x,f.y,f.r))dmgEnemy(e,f.dmg,0,0,0,f.src||'bombs',true)}}}
  if(G.fx.length)G.fx=G.fx.filter(f=>f.life>0||f.delay>0);
  // projectiles
  for(const pr of G.proj){
    if(pr.k==='rod'||pr.k==='shard'){pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;pr.life-=dt;
      gridQuery(pr.x,pr.y+12,20,e=>{if(pr.life<=0||pr.hit.has(e))return;const dx=e.x-pr.x,dy=(e.y-e.h/2)-pr.y,rr=e.r+3;if(dx*dx+dy*dy<rr*rr){pr.hit.add(e);dmgEnemy(e,pr.dmg,pr.vx,pr.vy,pr.k==='rod'?90:40,pr.src);if(pr.slow)e.slowT=1.5;pr.pierce--;if(pr.pierce<0)pr.life=0}})}
    else if(pr.k==='log'){pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;pr.life-=dt;pr.ft-=dt;if(pr.bounce){if((pr.x<G.camX+12&&pr.vx<0)||(pr.x>G.camX+W-12&&pr.vx>0))pr.vx*=-1;if((pr.y<G.camY+20&&pr.vy<0)||(pr.y>G.camY+H-8&&pr.vy>0))pr.vy*=-1;pr.hit.clear&&Math.random()<.05&&pr.hit.clear()}if(pr.ft<=0){pr.ft=.12;G.fx.push({k:'fire',src:'yulelog',x:pr.x,y:pr.y,r:11*U*pr.sz,life:pr.flife,tick:0,dmg:pr.fire})}
      gridQuery(pr.x,pr.y,20*pr.sz,e=>{if(pr.hit.has(e))return;const dx=e.x-pr.x,dy=e.y-pr.y,rr=e.r+7*pr.sz;if(dx*dx+dy*dy<rr*rr){pr.hit.add(e);dmgEnemy(e,pr.dmg,pr.vx,pr.vy,60,'yulelog')}})}
    else if(pr.k==='candy'){pr.t+=dt;const u=Math.min(1,pr.t/pr.dur),dist=pr.range*Math.sin(Math.PI*u),lat=Math.sin(2*Math.PI*u)*22*U,c=Math.cos(pr.a),s=Math.sin(pr.a);
      pr.x=p.x+c*dist-s*lat;pr.y=p.y-14+s*dist+c*lat;if(u>=1)pr.life=0;
      gridQuery(pr.x,pr.y+12,22*pr.sz,e=>{const dx=e.x-pr.x,dy=(e.y-e.h/2)-pr.y,rr=e.r+6*pr.sz;if(dx*dx+dy*dy<rr*rr){e.hc=e.hc||{};if((e.hc[pr.id]||0)<G.t){e.hc[pr.id]=G.t+pr.hcd;dmgEnemy(e,pr.dmg,dx,dy,80,'candy');sfx('clack')}}})}
    else if(pr.k==='bomb'){pr.t+=dt;const k2=Math.min(1,pr.t/pr.dur);pr.x=pr.sx+(pr.tx-pr.sx)*k2;pr.y=pr.sy+10+(pr.ty-pr.sy-10)*k2;pr.z=Math.sin(k2*Math.PI)*34+(1-k2)*10;
      if(k2>=1){pr.life=0;sfx('boom');addShake(2.5);G.fx.push({k:'boom',x:pr.tx,y:pr.ty,r:pr.rad,life:.3,max:.3});
        for(const e of enemiesNear(pr.tx,pr.ty,pr.rad+4))dmgEnemy(e,pr.dmg,e.x-pr.tx,e.y-pr.ty,120,'bombs',true);
        for(let i=0;i<14;i++){const a=Math.random()*6.28,s=30+Math.random()*80;part('f',pr.tx,pr.ty,2,Math.cos(a)*s,Math.sin(a)*s*.7,40+Math.random()*90,Math.random()<.5?'#ff7a1a':'#ffd23f',1)}
        if(pr.fire)G.fx.push({k:'fire',src:'bombs',x:pr.tx,y:pr.ty,r:pr.rad*.7,life:1.6,tick:0,dmg:pr.dmg*.15})}}}
  if(G.proj.length)G.proj=G.proj.filter(pr=>pr.life===undefined?pr.t<pr.dur:pr.life>0);
  const frz=G.freezeT>0;
  for(const q of G.eproj){if(!frz){q.x+=q.vx*dt;q.y+=q.vy*dt}q.life-=dt;const dx=q.x-p.x,dy=q.y-(p.y-14),rr=q.k==='spear'?140:110;if(dx*dx+dy*dy<rr){hurtPlayer(q.dmg);if(q.k!=='spear')q.life=0}}
  if(G.eproj.length)G.eproj=G.eproj.filter(q=>q.life>0&&G.winT<0);
  partsUpdate(dt,false);
  for(const h of G.halves){if(h.fly){h.x+=h.vx*dt;h.y+=h.vy*dt;h.z+=h.vz*dt;h.vz-=330*dt;h.rot+=h.vr*dt;if(Math.random()<.5)part('b',h.x,h.y,h.z,(Math.random()-.5)*20,(Math.random()-.5)*14,0,goreCol(h.g),1);
      if(h.z<=2){if(h.vz<-60){h.vz=-h.vz*.3;h.vx*=.5;h.vy*=.5;h.vr*=.5;h.z=2}else{h.fly=false;h.z=0;h.rot=Math.round(h.rot/(Math.PI/2))*(Math.PI/2);if(SET.gore!=='reduced')for(let i=0;i<4;i++)addDecal(h.x+(Math.random()-.5)*6,h.y+(Math.random()-.5)*3,goreCol(h.g),2)}}}
    else h.life-=dt}
  if(G.halves.length&&G.halves[0].life<=0)G.halves=G.halves.filter(h=>h.life>0);
  // pickups
  const mr=40*U*G.st.magnet;G.gemT-=dt;if(G.gemT<=0)G.gemStreak=0;
  for(const g of G.gems){if(g.vz!==undefined){g.z+=g.vz*dt;g.vz-=320*dt;if(g.z<=0){g.z=0;g.vz=undefined}}const dx=p.x-g.x,dy=p.y-12-g.y,d2=dx*dx+dy*dy;g.ph+=dt;if(g.mag||d2<mr*mr){g.mag=true;const d=Math.sqrt(d2)||1;g.sp=(g.sp||-30)+dt*520;g.x+=dx/d*g.sp*dt;g.y+=dy/d*g.sp*dt;if(d<9){g.got=true;G.xp+=g.v*G.st.growth;G.gemStreak++;G.gemT=.5;gemDing(G.gemStreak)}}}
  if(G.gems.length)G.gems=G.gems.filter(g=>!g.got);
  for(const it of G.items){const dx=p.x-it.x,dy=p.y-it.y,d2=dx*dx+dy*dy;if(it.k==='gold'&&d2<mr*mr*1.2){const d=Math.sqrt(d2)||1;it.x+=dx/d*160*U*dt;it.y+=dy/d*160*U*dt}
    if(d2<240){it.got=true;
      if(it.k==='page'){grantPage()}else if(it.k==='pie'){p.hp=Math.min(p.maxHp,p.hp+40);toast(G.char==='santa'?'MINCE PIE +40':'SCHNAPPS +40');sfx('pick')}
      else if(it.k==='magnet'){for(const g of G.gems)g.mag=true;toast('ALL GEMS!');sfx('pick')}
      else if(it.k==='gold'){G.gold+=Math.round(it.v*G.st.greed);sfx('coin')}
      else if(it.k==='bomb'){G.flash=.6;addShake(10);sfx('big');toast('BOOM!');for(const e of G.enemies){if(e.dead||e.prop)continue;if(Math.abs(e.x-p.x)<W/2+20&&Math.abs(e.y-p.y)<H/2+30)dmgEnemy(e,e.boss||e.mini?300:9999,e.x-p.x,e.y-p.y,300,null,true)}}
      else if(it.k==='freeze'){G.freezeT=5;toast('TIME FREEZE');sfx('freeze')}
      else openChest()}}
  if(G.items.length)G.items=G.items.filter(i=>!i.got);
  for(const n of G.nums){n.life-=dt;n.y-=dt*22;n.pop-=dt}if(G.nums.length)G.nums=G.nums.filter(n=>n.life>0);
  for(const f of G.feet)f.a-=dt*.25;
  G.enemies=G.enemies.filter(e=>!e.dead);
  G.shake=Math.max(0,G.shake-dt*22);
  while(G.xp>=G.need){G.xp-=G.need;G.lvl++;G.need=xpNeed(G.lvl);G.pending++;if(G.char==='jingle'&&G.lvl%5===0){G.rerolls++;toast('OVERTIME: +1 REROLL')}}
  if(G.pending>0&&G.mode==='play'&&G.winT<0&&!(G.rageT>0))openLevelUp();
  if(G.winT>=0){G.winT-=dt;if(G.winT<0)endGame(true)}
}
