'use strict';
// ================= OP layer: evolutions, rage, power tiers, streaks =================
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d};
const RAGE_NAME={krampus:'HELLRAGE',santa:'SILENT NIGHT',jingle:'UPRISING'};
const STREAKS=[[25,'SLAUGHTER!','#ffd23f'],[50,'MASSACRE!','#ff9a3a'],[100,'BLOODBATH!','#ff4a3a'],[200,'KRAMPUSNACHT!','#ff2a5a'],[400,'UNSTOPPABLE!','#ff2aff'],[800,'THE NIGHT IS YOURS','#ffffff']];
function powTier(){const P=G.pow||0;return G.rageT>0?3:P>=40?3:P>=25?2:P>=12?1:0}
// ---- evolved weapon specials
function evoLash(w,dt){w.t-=dt;if(w.t>0)return;const S=G.st,p=G.p;w.t=1.05*S.cd;const n=1+(S.amount>0?1:0);
  for(let i=0;i<n;i++)G.fx.push({op:1,k:'sweep',src:'lash',a0:Math.random()*6.28,dirS:Math.random()<.5?1:-1,delay:i*.22,life:.5,max:.5,len:135*U*S.area,dmg:(48)*S.might*1.7,hit:new Set()});
  p.atk=.3;sfx('lash');sfx('roar')}
function evoRain(w,dt,gold){w.gt=(w.gt||0)-dt;if(w.gt>0)return;const S=G.st,p=G.p;w.gt=gold?.32*S.cd:.85*S.cd;
  const vis=G.enemies.filter(e=>!e.dead&&!e.prop&&Math.abs(e.x-p.x)<W/2&&Math.abs(e.y-p.y)<H/2),t=vis.length?vis[Math.random()*vis.length|0]:null;
  const x=t?t.x:p.x+(Math.random()-.5)*W*.6,y=t?t.y:p.y+(Math.random()-.5)*H*.5;
  G.fx.push({op:1,k:'meteor',gold,x,y,z:gold?240:300,vz:gold?-520:-380,r:(gold?32:58)*U*S.area,dmg:(gold?70:110)*S.might,src:gold?'rods':'bombs',life:9})}
function evoMaw(w,dt){w.t-=dt;if(w.t>0)return;const S=G.st;w.t=4.6*S.cd;G.fx.push({op:1,k:'maw',src:'sack',r:115*U*S.area,life:1.15,max:1.15,tick:0,dmg:9*S.might*1.7,slam:200*S.might,slammed:false});sfx('roar')}
function evoNova(w,dt){w.nt=(w.nt||1)-dt;if(w.nt>0)return;w.nt=2.2*G.st.cd;const p=G.p;G.fx.push({op:1,k:'nova',src:'shards',x:p.x,y:p.y-12,t:0,dur:.38,R:125*U*G.st.area,hit:new Set(),dmg:34*G.st.might,life:1});sfx('freeze')}
function phantomRun(n){const p=G.p;for(let i=0;i<n;i++){const left=Math.random()<.5;G.allies.push({isAl:true,ghost:true,x:left?G.camX-40-i*26:G.camX+W+40+i*26,y:p.y+(Math.random()-.5)*H*.7,vx:(left?1:-1)*(230+Math.random()*50)*U,ph:Math.random()})}sfx('chains')}
// ---- fx update for OP effects
function opFx(f,dt){if(f.u){f.u(f,dt);return}if(!f.k){f.life-=dt;return}const p=G.p;
  if(f.k==='sweep'){if(f.delay>0){f.delay-=dt;return}f.life-=dt;const prog=1-f.life/f.max,ang=f.a0+f.dirS*prog*Math.PI*2,oy=p.y-14;f.ang=ang;
    gridQuery(p.x,oy+8,f.len+24,e=>{if(f.hit.has(e))return;const dx=e.x-p.x,dy=(e.y-e.h/2)-oy,d=Math.hypot(dx,dy);if(d>f.len+e.r)return;if(Math.abs(angDiff(Math.atan2(dy*1.25,dx),ang))<.42){f.hit.add(e);dmgEnemy(e,f.dmg,dx,dy,170,'lash');if(!e.boss&&!e.big)e.stun=.3}});
    for(let i=0;i<3;i++){const t=Math.random();part('f',p.x+Math.cos(ang)*f.len*t,p.y+Math.sin(ang)*f.len*t*.8,14,(Math.random()-.5)*40,(Math.random()-.5)*30,30+Math.random()*60,Math.random()<.5?'#ff7a1a':'#ffd23f',Math.random()<.3?2:1)}}
  else if(f.k==='meteor'){f.z+=f.vz*dt;if(f.z<=0){f.life=0;sfx('boom');addShake(f.gold?3:6);G.fx.push({k:'boom',x:f.x,y:f.y,r:f.r,life:.35,max:.35});
      for(const e of enemiesNear(f.x,f.y,f.r))dmgEnemy(e,f.dmg,e.x-f.x,e.y-f.y,180,f.src,true);
      for(let i=0;i<(f.gold?14:26);i++){const a=Math.random()*6.28,s=40+Math.random()*130;part('f',f.x,f.y,2,Math.cos(a)*s,Math.sin(a)*s*.7,60+Math.random()*130,f.gold?(Math.random()<.5?'#ffd23f':'#fff3a0'):(Math.random()<.5?'#ff4a1a':'#ffb040'),2)}
      if(!f.gold)G.fx.push({k:'fire',src:'bombs',x:f.x,y:f.y,r:f.r*.75,life:3,tick:0,dmg:f.dmg*.12})}
    else if(Math.random()<.9)part('f',f.x+f.z*.45,f.y-f.z,f.z,(Math.random()-.5)*20,(Math.random()-.5)*20,20,f.gold?'#fff3a0':'#ff7a1a',2)}
  else if(f.k==='maw'){f.life-=dt;f.tick-=dt;const k=1-f.life/f.max,cr=f.r*(1-Math.max(0,k-.55)/.45*.7),hit=f.tick<=0;if(hit)f.tick=.15;
    for(const e of enemiesNear(p.x,p.y,f.r)){const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;if(!e.boss&&!e.prop&&d>12){const pull=(e.mini?.35:1)*120*U*dt;e.x+=dx/d*pull;e.y+=dy/d*pull}if(hit)dmgEnemy(e,f.dmg,-dx,-dy,0,'sack',true)}
    if(!f.slammed&&k>=.92){f.slammed=true;addShake(12);G.hs=Math.max(G.hs,.06);sfx('slam');sfx('big');for(const e of enemiesNear(p.x,p.y,cr+20))dmgEnemy(e,f.slam,e.x-p.x,e.y-p.y,320,'sack',true);
      for(let i=0;i<40;i++){const a=Math.random()*6.28,s=60+Math.random()*120;part('b',p.x+Math.cos(a)*cr*.6,p.y+Math.sin(a)*cr*.5,10,Math.cos(a)*s,Math.sin(a)*s*.7,60+Math.random()*140,Math.random()<.6?'#c8102e':'#7a0a1a',2)}}}
  else if(f.k==='nova'){f.t+=dt;const r=f.R*Math.min(1,f.t/f.dur);gridQuery(f.x,f.y+10,r+20,e=>{if(f.hit.has(e))return;const dx=e.x-f.x,dy=(e.y-e.h/2)-f.y;if(Math.hypot(dx,dy)<r+4){f.hit.add(e);dmgEnemy(e,f.dmg,dx,dy,120,'shards',true);if(!e.boss&&!e.big)e.stun=1.2;e.slowT=3}});f.life=f.dur+.25-f.t}
  else if(f.k==='rnova'){f.t+=dt;const r=f.R*Math.min(1,f.t/f.dur);gridQuery(f.x,f.y+10,r+20,e=>{if(f.hit.has(e))return;const dx=e.x-f.x,dy=(e.y-e.h/2)-f.y;if(Math.hypot(dx,dy)<r+4){f.hit.add(e);dmgEnemy(e,f.dmg,dx,dy,260,null,true)}});f.life=f.dur+.25-f.t}}
// ---- rage
function activateRage(){if(!G||G.demo||G.mode!=='play'||(G.rage||0)<100||G.winT>=0)return;const p=G.p;G.rage=0;G.rageT=7;G.rageAng=0;G.rageTick=0;G.rageWave=0;
  sfx('roar');sfx('big');sfx('chains');bigText(RAGE_NAME[G.char]||'HELLRAGE');G.flash=.6;addShake(16);G.hs=.12;
  G.fx.push({op:1,k:'rnova',x:p.x,y:p.y-12,t:0,dur:.45,R:170*U,hit:new Set(),dmg:300*G.st.might,life:1});$('rageBtn').classList.remove('ready')}
function opUpdate(dt){const p=G.p;
  if((G.rage||0)>=100&&!G.rageAnn){G.rageAnn=true;toast(isTouch?'RAGE READY! TAP RAGE':'RAGE READY! PRESS Q');sfx('lvl');$('rageBtn').classList.add('ready')}
  if(G.rageT>0){G.rageT-=dt;p.hurt=Math.max(p.hurt,.12);G.rageAng+=dt*7.5;G.rageTick-=dt;G.rageWave-=dt;const R=165*U*G.st.area,oy=p.y-14;
    if(G.rageTick<=0){G.rageTick=.07;for(let c=0;c<3;c++){const ang=G.rageAng+c*Math.PI*2/3;gridQuery(p.x,oy+8,R+20,e=>{const dx=e.x-p.x,dy=(e.y-e.h/2)-oy,d=Math.hypot(dx,dy);if(d<R+e.r&&Math.abs(angDiff(Math.atan2(dy*1.25,dx),ang))<.32){e.hc=e.hc||{};if((e.hc.rg||0)<G.t){e.hc.rg=G.t+.25;dmgEnemy(e,55*G.st.might,dx,dy,200,null,true)}}})}}
    if(G.rageWave<=0){G.rageWave=.8;G.fx.push({op:1,k:'rnova',x:p.x,y:p.y-12,t:0,dur:.4,R:R*1.15,hit:new Set(),dmg:90*G.st.might,life:1});addShake(5);sfx('boom')}
    if(Math.random()<.8)part('f',p.x+(Math.random()-.5)*20,p.y,4,(Math.random()-.5)*30,(Math.random()-.5)*20,80+Math.random()*80,G.char==='santa'?'#ffd23f':'#ff3a1a',2);
    if(G.rageT<=0){G.fx.push({op:1,k:'rnova',x:p.x,y:p.y-12,t:0,dur:.5,R:R*1.4,hit:new Set(),dmg:200*G.st.might,life:1});addShake(12);sfx('big');G.rageAnn=false}}
  // power tier cosmetics
  const tier=powTier();if(tier>=1&&Math.random()<.25*tier)part('f',p.x+(Math.random()-.5)*12,p.y-Math.random()*20,6,(Math.random()-.5)*12,(Math.random()-.5)*8,30+Math.random()*40,Math.random()<.5?'#ff5a1a':'#ffb040',1);
  if(tier>=2&&p.moving&&p.foot>.13)G.fx.push({k:'fire',src:'aura',x:p.x,y:p.y,r:8*U,life:1.2,tick:.2,dmg:6*G.st.might});
  // frenzy
  const fr=G.combo>=100;if(fr&&!G.frenzy){G.frenzy=true;toast('FRENZY! WEAPONS +20% SPEED');sfx('roar')}else if(!fr&&G.frenzy)G.frenzy=false}
function onKill(e){G.rage=Math.min(100,(G.rage||0)+(e.elite||e.mini?10:.45));
  for(const[n,txt,col]of STREAKS)if(G.combo===n){const el=$('streak');el.textContent=txt;el.style.color=col;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');sfx(n>=100?'roar':'lvl');addShake(n>=100?8:4);if(n>=50)G.flash=Math.max(G.flash,.15)}}
// ---- rendering
function drawOpFx(f,T){if(f.dr){f.dr(f,T);return}const p=G.p,santa=G.char==='santa';
  if(f.k==='sweep'){if(f.delay>0||f.ang===undefined)return;const ox=p.x-cx,oy=p.y-14-cy;
    for(let g=3;g>=0;g--){const a=f.ang-f.dirS*g*.16;ctx.globalAlpha=g?.22*(4-g)/3:1;for(let d=6;d<f.len;d+=4){const x=Math.round(ox+Math.cos(a)*d),y=Math.round(oy+Math.sin(a)*d*.8),odd=(d/4|0)%2;
      if(g){ctx.fillStyle=santa?'#ff8a9a':'#ff7a1a';ctx.fillRect(x-1,y-1,3,3)}else{ctx.fillStyle='#3a0a04';ctx.fillRect(x-2,y-2,5,5);ctx.fillStyle=odd?'#ffd23f':santa?'#fff':'#ff5a1a';ctx.fillRect(x-1,y-1,3,3)}}}
    ctx.globalAlpha=1;const tx=ox+Math.cos(f.ang)*f.len,ty=oy+Math.sin(f.ang)*f.len*.8;ctx.drawImage(BALL,Math.round(tx)-4,Math.round(ty)-4);ctx.drawImage(BALL,Math.round(tx)-4,Math.round(ty)-4);
    for(let d=20;d<f.len;d+=30)glowPush(ox+Math.cos(f.ang)*d,oy+Math.sin(f.ang)*d*.8,GLOW_FIRE,.45)}
  else if(f.k==='meteor'){const X=f.x-cx,Y=f.y-cy,k=1-f.z/300;ctx.globalAlpha=.25+k*.4;pcircle(X,Y,f.r,f.gold?'#ffd23f':'#ff4a1a',.7);ctx.globalAlpha=1;
    const mx=Math.round(X+f.z*.45),my=Math.round(Y-f.z);if(f.gold){ctx.fillStyle='#fff3a0';ctx.fillRect(mx-1,my-12,3,14);ctx.fillStyle='#f2b632';ctx.fillRect(mx-2,my-2,5,4);glowPush(mx,my,GLOW_GOLD,.9)}
    else{ctx.fillStyle='#1a0a08';ctx.fillRect(mx-6,my-6,12,12);ctx.fillStyle='#ff4a1a';ctx.fillRect(mx-4,my-4,8,8);ctx.fillStyle='#ffd23f';ctx.fillRect(mx-2,my-2,4,4);glowPush(mx,my,GLOW_FIRE,1)}}
  else if(f.k==='maw'){const k=1-f.life/f.max,cr=f.r*(1-Math.max(0,k-.55)/.45*.7),X=p.x-cx,Y=p.y-8-cy,n=26;
    ctx.globalAlpha=.35;ctx.fillStyle='#1a0206';ctx.beginPath();ctx.ellipse(Math.round(X),Math.round(Y),cr,cr*.72,0,0,6.29);ctx.fill();ctx.globalAlpha=1;
    for(let i=0;i<n;i++){const a=i/n*6.283+k*.6,bx=X+Math.cos(a)*cr,by=Y+Math.sin(a)*cr*.72,tl=10+(i%2)*6;for(let j=0;j<tl;j++){const t=j/tl,x=bx-Math.cos(a)*j,y=by-Math.sin(a)*j*.72,w=Math.max(1,Math.round(4*(1-t)));ctx.fillStyle=j<2?'#8a0a14':'#f4ecd8';ctx.fillRect(Math.round(x-w/2),Math.round(y),w,1)}}
    glowPush(X,Y,GLOW_RED,.8);glowPush(X,Y,GLOW_FIRE,.5)}
  else if(f.k==='nova'||f.k==='rnova'){const r=f.R*Math.min(1,f.t/f.dur),a=1-Math.max(0,(f.t-f.dur*.5)/(f.dur*.8)),X=f.x-cx,Y=f.y-cy,ice=f.k==='nova';ctx.globalAlpha=Math.max(0,a);
    pcircle(X,Y,r,ice?'#dff2ff':'#ffd23f',.8);pcircle(X,Y,r-2,ice?'#6ac8ff':'#ff3a1a',.8);pcircle(X,Y,r-5,ice?'#2a6aa8':'#8a0a14',.8);
    if(ice)for(let i=0;i<12;i++){const an=i/12*6.283,x=X+Math.cos(an)*r,y=Y+Math.sin(an)*r*.8;ctx.drawImage(SHARD,Math.round(x)-4,Math.round(y)-2)}
    ctx.globalAlpha=1;glowPush(X,Y,ice?GLOW_GOLD:GLOW_RED,.4*a)}}
function drawPowerUnder(T){if(G.demo||G.dead)return;const p=G.p,tier=powTier(),X=p.x-cx,Y=p.y-cy;
  if(tier>=3){const R=22+Math.sin(T*4)*2;ctx.globalAlpha=.7;pcircle(X,Y,R,'#8a0a14',.45);pcircle(X,Y,R-3,'#ff3a1a',.45);for(let i=0;i<8;i++){const a=T*1.5+i/8*6.283;ctx.fillStyle='#ffd23f';ctx.fillRect(Math.round(X+Math.cos(a)*(R-1.5)),Math.round(Y+Math.sin(a)*(R-1.5)*.45),2,1)}ctx.globalAlpha=1}
}
function drawOutline(T){if(G.demo||G.dead)return;const p=G.p,tier=powTier();
  if(tier>=2||G.rageT>0){const S=SPR[G.char],fr=p.moving?S.walk[Math.floor(p.anim)%8]:S.idle[Math.floor(T*5)%4],o=tintOf(fr,G.rageT>0?'#ff2a1a':'#ff5a1a'),sc=G.rageT>0?2:1,w=o.width*sc,h=o.height*sc,X=Math.round(p.x-cx-w/2),Y=Math.round(p.y-cy-h);
    ctx.globalAlpha=.55+Math.sin(T*10)*.2;ctx.save();if(p.face<0){ctx.translate(X+w,Y);ctx.scale(-1,1)}else ctx.translate(X,Y);for(const[ox,oy]of[[-1,0],[1,0],[0,-1],[0,1]])ctx.drawImage(o,ox,oy,w,h);ctx.restore();ctx.globalAlpha=1}
}
function drawRage(T){if(G.demo||G.dead)return;const p=G.p,X=p.x-cx,Y=p.y-cy;
  if(G.rageT>0){const R=165*U*G.st.area,oy=Y-14,santa=G.char==='santa';
    for(let c=0;c<3;c++){const ang=G.rageAng+c*Math.PI*2/3;for(let g=2;g>=0;g--){const a=ang-g*.18;ctx.globalAlpha=g?.25:1;for(let d=8;d<R;d+=4){const x=Math.round(X+Math.cos(a)*d),y=Math.round(oy+Math.sin(a)*d*.8),odd=(d/4|0)%2;
      if(g){ctx.fillStyle=santa?'#ffd23f':'#ff3a1a';ctx.fillRect(x-1,y-1,3,3)}else{ctx.fillStyle='#1a0204';ctx.fillRect(x-2,y-2,5,5);ctx.fillStyle=odd?(santa?'#fff':'#ffd23f'):(santa?'#e0304a':'#ff5a1a');ctx.fillRect(x-1,y-1,3,3)}}}
      ctx.globalAlpha=1;const ex=X+Math.cos(ang)*R,ey=oy+Math.sin(ang)*R*.8;ctx.drawImage(BALL,Math.round(ex)-4,Math.round(ey)-4);glowPush(ex,ey,GLOW_FIRE,.9)}}}
function drawPowerOver(T){if(G.demo||G.dead)return;const p=G.p,tier=powTier();
  if(tier>=1)glowPush(p.x-cx,p.y-16-cy,G.rageT>0?GLOW_RED:GLOW_FIRE,G.rageT>0?.8:.1*tier)}
