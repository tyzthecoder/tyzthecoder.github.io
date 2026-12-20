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
function activateRage(){if(!G||G.demo||G.mode!=='play'||(G.rage||0)<100||G.winT>=0)return;const p=G.p;G.rage=0;G.rageT=9;domainStart();G.rageAng=0;G.rageTick=0;G.rageWave=0;
  sfx('roar');sfx('big');sfx('chains');bigText(RAGE_NAME[G.char]||'HELLRAGE');G.flash=.6;addShake(16);G.hs=.12;
  G.fx.push({op:1,k:'rnova',x:p.x,y:p.y-12,t:0,dur:.45,R:170*U,hit:new Set(),dmg:300*G.st.might,life:1});$('rageBtn').classList.remove('ready')}
function opUpdate(dt){const p=G.p;balRefresh();stgUpdate(dt);eventUpdate(dt);pageUpdate(dt);secretUpdate(dt);
  if((G.rage||0)>=100&&!G.rageAnn){G.rageAnn=true;toast(isTouch?'RAGE READY! TAP RAGE':'RAGE READY! PRESS Q');sfx('lvl');$('rageBtn').classList.add('ready')}
  if(G.dom&&!(G.rageT>0)&&G.dom.out>0){G.dom.out-=dt;if(G.dom.out<=0)G.dom=null}
  if(G.rageT>0){G.rageT-=dt;domainUpdate(dt);if(G.rageT<=0&&G.dom)G.dom.out=.6;p.hurt=Math.max(p.hurt,.12);G.rageAng+=dt*7.5;G.rageTick-=dt;G.rageWave-=dt;const R=165*U*G.st.area,oy=p.y-14;
    if(G.rageTick<=0){G.rageTick=.07;for(let c=0;c<3;c++){const ang=G.rageAng+c*Math.PI*2/3;gridQuery(p.x,oy+8,R+20,e=>{const dx=e.x-p.x,dy=(e.y-e.h/2)-oy,d=Math.hypot(dx,dy);if(d<R+e.r&&Math.abs(angDiff(Math.atan2(dy*1.25,dx),ang))<.32){e.hc=e.hc||{};if((e.hc.rg||0)<G.t){e.hc.rg=G.t+.25;dmgEnemy(e,55*G.st.might,dx,dy,200,null,true)}}})}}
    if(G.rageWave<=0){G.rageWave=.8;G.fx.push({op:1,k:'rnova',x:p.x,y:p.y-12,t:0,dur:.4,R:R*1.15,hit:new Set(),dmg:90*G.st.might,life:1});addShake(5);sfx('boom')}
    if(Math.random()<.8)part('f',p.x+(Math.random()-.5)*20,p.y,4,(Math.random()-.5)*30,(Math.random()-.5)*20,80+Math.random()*80,G.char==='santa'?'#ffd23f':'#ff3a1a',2);
    if(G.rageT<=0){G.fx.push({op:1,k:'rnova',x:p.x,y:p.y-12,t:0,dur:.5,R:R*1.4,hit:new Set(),dmg:200*G.st.might,life:1});addShake(12);sfx('big');G.rageAnn=false}}
  // power tier cosmetics
  const tier=powTier();if(tier>=1&&Math.random()<.25*tier)part('f',p.x+(Math.random()-.5)*12,p.y-Math.random()*20,6,(Math.random()-.5)*12,(Math.random()-.5)*8,30+Math.random()*40,Math.random()<.5?'#ff5a1a':'#ffb040',1);
  if(tier>=2&&p.moving&&p.foot>.13)G.fx.push({k:'fire',src:'aura',x:p.x,y:p.y,r:8*U,life:1.2,tick:.2,dmg:6*G.st.might});
  // frenzy
  const fr=G.combo>=100;if(fr&&!G.frenzy){G.frenzy=true;toast('FRENZY! WEAPONS +20% SPEED');sfx('roar')}else if(!fr&&G.frenzy)G.frenzy=false}
function onKill(e){pageKill(e);maybePage(e);if(G.char==='krampus'&&!G.dead){const p=G.p;G.healAcc=(G.healAcc||0)+(e.elite||e.mini?3:.2);if(G.healAcc>=1){const h=Math.floor(G.healAcc);G.healAcc-=h;if(p.hp<p.maxHp){p.hp=Math.min(p.maxHp,p.hp+h);if(Math.random()<.15)part('f',p.x,p.y-20,4,0,-30,40,'#ff3a4a',2)}}}G.rage=Math.min(100,(G.rage||0)+(e.elite||e.mini?10:.45)*(pg('fury')?2:1));
  if(!(G.rageT>0))for(const[n,txt,col]of STREAKS)if(G.combo===n){const el=$('streak');el.textContent=txt;el.style.color=col;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');sfx(n>=100?'roar':'lvl');addShake(n>=100?8:4);if(n>=50)G.flash=Math.max(G.flash,.15)}}
// ---- rendering
function drawOpFx(f,T){if(f.dr){f.dr(f,T);return}const p=G.p,santa=G.char==='santa';
  if(f.k==='sweep'){if(f.delay>0||f.ang===undefined)return;const ox=p.x-cx,oy=p.y-14-cy;
    for(let g=Math.min(3,Q.trail);g>=0;g--){const a=f.ang-f.dirS*g*.16;ctx.globalAlpha=g?.22*(4-g)/3:1;for(let d=6;d<f.len;d+=4){const x=Math.round(ox+Math.cos(a)*d),y=Math.round(oy+Math.sin(a)*d*.8),odd=(d/4|0)%2;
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
function drawPowerUnder(T){if(G.demo||G.dead)return;drawDomainBG(T);const p=G.p,tier=powTier(),X=p.x-cx,Y=p.y-cy;
  if(tier>=3){const R=22+Math.sin(T*4)*2;ctx.globalAlpha=.7;pcircle(X,Y,R,'#8a0a14',.45);pcircle(X,Y,R-3,'#ff3a1a',.45);for(let i=0;i<8;i++){const a=T*1.5+i/8*6.283;ctx.fillStyle='#ffd23f';ctx.fillRect(Math.round(X+Math.cos(a)*(R-1.5)),Math.round(Y+Math.sin(a)*(R-1.5)*.45),2,1)}ctx.globalAlpha=1}
}
function drawOutline(T){if(G.demo||G.dead)return;const p=G.p,tier=powTier();
  if(tier>=2||G.rageT>0){const S=SPR[G.char],fr=p.moving?S.walk[Math.floor(p.anim)%8]:S.idle[Math.floor(T*5)%4],o=tintOf(fr,G.rageT>0?'#ff2a1a':'#ff5a1a'),sc=G.rageT>0?2:1,w=o.width*sc,h=o.height*sc,X=Math.round(p.x-cx-w/2),Y=Math.round(p.y-cy-h);
    ctx.globalAlpha=.55+Math.sin(T*10)*.2;ctx.save();if(p.face<0){ctx.translate(X+w,Y);ctx.scale(-1,1)}else ctx.translate(X,Y);for(const[ox,oy]of[[-1,0],[1,0],[0,-1],[0,1]])ctx.drawImage(o,ox,oy,w,h);ctx.restore();ctx.globalAlpha=1}
}
function drawRage(T){if(G.demo||G.dead)return;const p=G.p,X=p.x-cx,Y=p.y-cy;
  if(G.rageT>0){const R=165*U*G.st.area,oy=Y-14,santa=G.char==='santa';
    for(let c=0;c<3;c++){const ang=G.rageAng+c*Math.PI*2/3;for(let g=Math.min(2,Q.trail);g>=0;g--){const a=ang-g*.18;ctx.globalAlpha=g?.25:1;for(let d=8;d<R;d+=4){const x=Math.round(X+Math.cos(a)*d),y=Math.round(oy+Math.sin(a)*d*.8),odd=(d/4|0)%2;
      const dc=(DOM[G.char]||DOM.krampus);if(g){ctx.fillStyle=dc.glow;ctx.fillRect(x-1,y-1,3,3)}else{ctx.fillStyle='#1a0204';ctx.fillRect(x-2,y-2,5,5);ctx.fillStyle=odd?dc.core:dc.glow;ctx.fillRect(x-1,y-1,3,3)}}}
      ctx.globalAlpha=1;const ex=X+Math.cos(ang)*R,ey=oy+Math.sin(ang)*R*.8;ctx.drawImage(BALL,Math.round(ex)-4,Math.round(ey)-4);glowPush(ex,ey,GLOW_FIRE,.9)}}}
function drawPowerOver(T){if(G.demo||G.dead)return;const p=G.p,tier=powTier();
  if(tier>=1)glowPush(p.x-cx,p.y-16-cy,G.rageT>0?GLOW_RED:GLOW_FIRE,G.rageT>0?.8:.1*tier)}
// ================= DOMAIN: rage turns you into a multiversal god =================
const DOM={krampus:{bg:'#1a0006',glow:'#ff2a1a',core:'#ffd23f',star:['#ff6a4a','#ffd23f','#fff'],title:'LORD OF KRAMPUSNACHT'},santa:{bg:'#1a1000',glow:'#ffd23f',core:'#fff',star:['#ffd23f','#fff3a0','#fff'],title:'FATHER OF ALL CHRISTMASES'},jingle:{bg:'#00140f',glow:'#3affd0',core:'#fff',star:['#3affd0','#9fdcff','#fff'],title:'THE WORKSHOP AWAKENS'}};
const DSTARS=[];for(let i=0;i<120;i++)DSTARS.push([Math.random(),Math.random(),Math.random()*.8+.2,Math.random()*6.28]);
function domainStart(){const d=DOM[G.char]||DOM.krampus;G.dom={t:0,atk:1.1,n:0,rifts:[],d};G.timeScale=.25;G.slowT=.9;
  for(let i=0;i<4;i++){const pts=[],y0=G.camY+H*(.15+Math.random()*.7),x0=G.camX-20,steps=14,ang=(Math.random()-.5)*.6;for(let k=0;k<=steps;k++)pts.push([x0+(W+40)*k/steps,y0+Math.tan(ang)*(W*k/steps)+(Math.random()-.5)*36]);G.dom.rifts.push({pts,open:0,delay:.3+i*.25})}
  const el=$('streak');el.textContent=d.title;el.style.color=d.glow;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}
function domainUpdate(dt){const D=G.dom;if(!D)return;D.t+=dt;const p=G.p,mt=G.st.might;
  for(const r of D.rifts){if(r.delay>0){r.delay-=dt;if(r.delay<=0){sfx('big');addShake(6)}continue}r.open=Math.min(1,r.open+dt*3);r.tk=(r.tk||0)-dt;if(r.tk<=0){r.tk=.2;for(let k=1;k<r.pts.length;k++){const a=r.pts[k-1],b=r.pts[k];lineHit(a[0],a[1],b[0],b[1],10*U,40*mt,null,'rift'+k,.3,80)}}}
  D.atk-=dt;if(D.atk<=0&&G.rageT>.4){D.atk=1.35;D.n++;D.lunge=.35;domainAttack(D.n)}
  if(D.lunge>0)D.lunge-=dt}
function onScreen(){return G.enemies.filter(e=>!e.dead&&!e.prop&&e.x>G.camX&&e.x<G.camX+W&&e.y>G.camY&&e.y<G.camY+H)}
function domainAttack(n){const p=G.p,mt=G.st.might,c=G.char;addShake(10);G.flash=Math.max(G.flash,.25);
  if(c==='santa'){sfx('bell');sfx('laugh');FX({u:updSleigh,dr:drawGSleigh,x:n%2?G.camX-120:G.camX+W+120,y:G.camY+H*(.3+Math.random()*.4),vx:(n%2?1:-1)*420*U,drop:0,s:{evo:true,dm:mt*3,ar:1.6,cd:1},t:0,life:6});
    const vis=onScreen();for(let i=0;i<10;i++){const e=vis[Math.random()*vis.length|0];FX({u:updPillar,dr:drawPillar,x:e?e.x:G.camX+Math.random()*W,y:e?e.y:G.camY+Math.random()*H,t:-i*.06,dmg:160*mt,R:26*U,col:'#ffd23f',life:2})}}
  else if(c==='jingle'){sfx('slam');const vis=onScreen(),e=vis[Math.random()*vis.length|0];FX({u:updGHammer,dr:drawGHammer,x:e?e.x:p.x,y:e?e.y:p.y,t:0,dmg:300*mt,R:120*U,done:false,life:2});
    for(let i=0;i<4;i++){const hor=i%2===0;FX({u:updGrid,dr:drawGrid,hor,v:hor?G.camY+H*(.2+Math.random()*.6):G.camX+W*(.15+Math.random()*.7),t:-.1*i,dmg:120*mt,life:2})}}
  else{sfx('chains');sfx('roar');FX({u:updGSweep,dr:drawGSweep,a0:Math.random()*6.28,dir:n%2?1:-1,t:0,dur:.55,dmg:220*mt,life:1});
    for(let i=0;i<6;i++){const vis=onScreen(),e=vis[Math.random()*vis.length|0];G.fx.push({op:1,k:'meteor',gold:false,x:e?e.x:G.camX+Math.random()*W,y:e?e.y:G.camY+Math.random()*H,z:300+i*60,vz:-520,r:50*U,dmg:200*mt,src:null,life:9})}}}
// Krampus: a chain that spans the whole screen
function updGSweep(f,dt){f.t+=dt;const p=G.p,R=Math.hypot(W,H),k=Math.min(1,f.t/f.dur);f.ang=f.a0+f.dir*k*Math.PI*1.4;lineHit(p.x,p.y-14,p.x+Math.cos(f.ang)*R,p.y-14+Math.sin(f.ang)*R,14*U,f.dmg,null,'gsw',.5,320);if(f.t>f.dur+.25)f.life=0}
function drawGSweep(f,T){if(f.ang===undefined)return;const p=G.p,R=Math.hypot(W,H),X=p.x-cx,Y=p.y-14-cy,fade=f.t>f.dur?1-(f.t-f.dur)/.25:1;
  for(let g=Q.trail;g>=0;g--){const a=f.ang-f.dir*g*.07;ctx.globalAlpha=fade*(g?.18*(5-g)/4:1);for(let d=10;d<R;d+=8){const x=X+Math.cos(a)*d,y=Y+Math.sin(a)*d,odd=(d/8|0)%2;
    if(g){ctx.fillStyle='#ff4a1a';ctx.fillRect(x-3,y-3,7,7)}else{ctx.fillStyle='#1a0204';ctx.fillRect(x-5,y-5,10,10);ctx.fillStyle=odd?'#ffd23f':'#ff3a1a';ctx.fillRect(x-3,y-3,6,6);ctx.fillStyle='#fff3a0';ctx.fillRect(x-1,y-1,2,2)}}}
  ctx.globalAlpha=1;for(let d=40;d<R;d+=70)glowPush(X+Math.cos(f.ang)*d,Y+Math.sin(f.ang)*d,GLOW_FIRE,.8*fade)}
// Santa: pillars of holy light + a giant sleigh
function updPillar(f,dt){f.t+=dt;if(f.t>=.25&&!f.done){f.done=true;areaHit(f.x,f.y,f.R,f.dmg,null,120,.6);spark(f.x,f.y,['#fff','#ffd23f','#fff3a0'],12,140);if(Math.random()<.4)sfx('strike')}if(f.t>.7)f.life=0}
function drawPillar(f,T){if(f.t<0)return;const X=Math.round(f.x-cx),Y=Math.round(f.y-cy),warm=f.t<.25,a=warm?f.t/.25*.4:Math.max(0,1-(f.t-.25)/.45),w=warm?3:f.R*(1-(f.t-.25)*.8);
  ctx.globalAlpha=a;ctx.fillStyle=f.col;ctx.fillRect(X-w/2,0,w,Y);ctx.fillStyle='#fff';ctx.fillRect(X-w/4,0,w/2,Y);ctx.globalAlpha=a*.8;pcircle(X,Y,f.R*(warm?.6:1),'#fff',.5);ctx.globalAlpha=1;if(!warm)glowPush(X,Y,GLOW_GOLD,a)}
const SLEIGH_FR={s:SLEIGH};
function drawGSleigh(f,T){const X=Math.round(f.x-cx),Y=Math.round(f.y-cy),fl=f.vx<0,s=3;ctx.save();ctx.translate(X,Y);ctx.scale(fl?-s:s,s);ctx.globalAlpha=.9;ctx.drawImage(tintOf(SLEIGH_FR,'#ffd23f'),-24,-26);ctx.drawImage(SLEIGH,-23,-25);
  for(let i=0;i<4;i++){const fr=SPR.deerRun[Math.floor(T*12+i)%4].s;ctx.drawImage(fr,20+i*20,-29-i*2)}ctx.restore();ctx.globalAlpha=1;glowPush(X,Y-30,GLOW_GOLD,1);glowPush(X+(fl?-1:1)*120,Y-36,GLOW_GOLD,.8);
  if(Math.random()<.9)spark(f.x-(fl?-1:1)*60,f.y-40,['#ffd23f','#fff'],2,40)}
// Jingle: a hammer from the sky + laser grid
function updGHammer(f,dt){f.t+=dt;if(f.t>=.4&&!f.done){f.done=true;sfx('big');sfx('slam');addShake(18);G.hs=Math.max(G.hs||0,.1);areaHit(f.x,f.y,f.R,f.dmg,null,360,1.2);G.fx.push({op:1,k:'rnova',x:f.x,y:f.y-6,t:0,dur:.45,R:f.R*1.8,hit:new Set(),dmg:f.dmg*.4,life:1});spark(f.x,f.y,['#3affd0','#fff','#e0304a'],30,220)}if(f.t>1.2)f.life=0}
function drawGHammer(f,T){const X=Math.round(f.x-cx),Y=Math.round(f.y-cy),k=Math.min(1,f.t/.4),drop=(1-k*k)*H,s=6;
  if(!f.done){ctx.globalAlpha=.3+k*.4;pcircle(X,Y,f.R*k,'#3affd0',.5);ctx.globalAlpha=1}
  const a=f.done?Math.max(0,1-(f.t-.4)/.8):1;ctx.globalAlpha=a;const hy=Y-drop-10*s;px(X-1.5*s,hy-30*s+10*s,3*s,22*s,'#8a5a2a');px(X-9*s,hy-6*s,18*s,11*s,'#1a0f14');px(X-8*s,hy-5*s,16*s,9*s,'#e0304a');px(X-8*s,hy-5*s,16*s,2*s,'#ff8a9a');ctx.globalAlpha=1;
  if(f.done){ctx.globalAlpha=a;ctx.fillStyle='#04120f';for(let i=0;i<10;i++){const an=i/10*6.28;for(let d=6;d<f.R*1.2;d+=3)ctx.fillRect(Math.round(X+Math.cos(an)*d+Math.sin(d*.3)*3),Math.round(Y+Math.sin(an)*d*.6),2,2)}ctx.globalAlpha=1;glowPush(X,Y,GLOW_GOLD,a)}}
function updGrid(f,dt){f.t+=dt;if(f.t>=.35&&!f.done){f.done=true;sfx('static');if(f.hor)lineHit(G.camX,f.v,G.camX+W,f.v,10*U,f.dmg,null,'gh',.4,60);else lineHit(f.v,G.camY,f.v,G.camY+H,10*U,f.dmg,null,'gv',.4,60)}if(f.t>.8)f.life=0}
function drawGrid(f,T){if(f.t<0)return;const warm=f.t<.35,a=warm?.5:Math.max(0,1-(f.t-.35)/.45),w=warm?1:8;ctx.globalAlpha=warm&&Math.sin(T*60)<0?.15:a;ctx.fillStyle=warm?'#3affd0':'#fff';
  if(f.hor){const y=Math.round(f.v-cy);ctx.fillRect(0,y-w/2,W,w);if(!warm){ctx.fillStyle='#3affd0';ctx.fillRect(0,y-w,W,1);ctx.fillRect(0,y+w,W,1)}}else{const x=Math.round(f.v-cx);ctx.fillRect(x-w/2,0,w,H);if(!warm){ctx.fillStyle='#3affd0';ctx.fillRect(x-w,0,1,H);ctx.fillRect(x+w,0,1,H)}}ctx.globalAlpha=1}
// ---- domain drawing: cosmic sky + rifts + giant avatar (behind everything)
function drawDomainBG(T){const D=G.dom;if(!D||!(G.rageT>0)&&!(D.out>0))return;const d=D.d,k=G.rageT>0?Math.min(1,D.t/.6):Math.max(0,D.out/.6),p=G.p;
  ctx.globalAlpha=.55*k;ctx.fillStyle=d.bg;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
  for(let si=0;si<Q.stars;si++){const s=DSTARS[si];const x=((s[0]*W-G.camX*s[2]*.15)%W+W)%W,y=((s[1]*H-G.camY*s[2]*.15+T*8*s[2])%H+H)%H,tw=Math.sin(T*3+s[3])>.3;ctx.globalAlpha=k*s[2];ctx.fillStyle=d.star[(s[3]*10|0)%3];ctx.fillRect(Math.round(x),Math.round(y),tw&&s[2]>.7?2:1,tw&&s[2]>.7?2:1)}ctx.globalAlpha=1;
  // rifts
  for(const r of D.rifts){if(r.delay>0)continue;const o=r.open*k;for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],n=Math.hypot(b[0]-a[0],b[1]-a[1])/Q.rift|0;for(let j=0;j<n;j++){const t=j/n,x=a[0]+(b[0]-a[0])*t-cx,y=a[1]+(b[1]-a[1])*t-cy,wd=Math.max(1,(5+Math.sin(i*2.1+j*.4+T*6)*3)*o);
      ctx.globalAlpha=.5*o;ctx.fillStyle=d.glow;ctx.fillRect(Math.round(x-1),Math.round(y-wd),3,wd*2);ctx.globalAlpha=o;ctx.fillStyle=d.core;ctx.fillRect(Math.round(x),Math.round(y-wd*.35),1,Math.max(1,wd*.7))}if(i%3===0)glowPush(a[0]-cx,a[1]-cy,d===DOM.santa?GLOW_GOLD:GLOW_RED,.5*o)}}
  ctx.globalAlpha=1;
  // giant avatar
  const S=SPR[G.char],fr=S.idle[Math.floor(T*4)%4],img=fr.s,sc=Math.max(4,Math.floor(H*.8/img.height)),rise=G.rageT>0?Math.min(1,D.t/.8):k,lun=D.lunge>0?1+D.lunge*.15:1,bw=img.width*sc*lun,bh=img.height*sc*lun,
    X=Math.round(p.x-cx-bw/2),Y=Math.round(H-bh+(1-rise)*bh*.6+Math.sin(T*1.5)*6),sil=tintOf(fr,'#000000'),rim=tintOf(fr,d.glow),face=p.face<0;
  ctx.save();if(face){ctx.translate(X+bw,Y);ctx.scale(-1,1)}else ctx.translate(X,Y);ctx.globalAlpha=.7*k;for(const[ox,oy]of[[-sc,0],[sc,0],[0,-sc]])ctx.drawImage(rim,ox,oy,bw,bh);ctx.globalAlpha=.5*k;ctx.drawImage(sil,0,0,bw,bh);ctx.globalAlpha=.5*k;ctx.drawImage(img,0,0,bw,bh);ctx.globalAlpha=.25*k;ctx.drawImage(tintOf(fr,d.bg),0,0,bw,bh);ctx.restore();ctx.globalAlpha=1;
  const ex=p.x-cx+(face?-1:1)*bw*.12,ey=Y+bh*.2;for(const o of[-bw*.06,bw*.06]){ctx.globalAlpha=k;ctx.fillStyle=d.core;ctx.fillRect(Math.round(ex+o-sc),Math.round(ey),sc*2,sc);glowPush(ex+o,ey,d===DOM.santa?GLOW_GOLD:GLOW_RED,1.2*k)}ctx.globalAlpha=1}
