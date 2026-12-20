'use strict';
// ================= signature weapons: Santa's Sack (santa) and Wrench (jingle) =================
const WRENCH=mkSprite(["....cc..","...c..c.","...c.cc.","..cCc...",".cCc....","cCc.....","cc......"],IC_PAL);
const GIFTC=[['#e0304a','#ffd23f'],['#2aa84a','#e0304a'],['#3a7ae0','#fff'],['#9a3ae0','#ffd23f'],['#fff','#e0304a']];
function wSantaSack(w,dt){w.t-=dt;if(w.t>0)return;const L=w.lvl,p=G.p,S=G.st,evo=!!w.evo;w.t=(L>=6?2.6:3.2)*S.cd*(evo?.8:1);
  let n=4+(L>=2)*2+(L>=5)*2+(L>=8)*2+S.amount*2;if(evo)n*=2;const dmg=(22+(L>=3?10:0)+(L>=7?12:0))*S.might*(evo?1.5:1),r=(26+(L>=4?7:0))*U*S.area*(evo?1.3:1);
  const tg=nearest(Math.ceil(n/2)),a0=Math.random()*6.28;
  for(let i=0;i<n;i++){let tx,ty;const e=tg[i];if(e&&i%2===0){tx=e.x+(Math.random()-.5)*12;ty=e.y+(Math.random()-.5)*12}else{const a=a0+i/n*6.283,d=(55+Math.random()*60)*U*S.area;tx=p.x+Math.cos(a)*d;ty=p.y+Math.sin(a)*d*.8}
    G.fx.push({op:1,u:updGift,dr:drawGift,x0:p.x,y0:p.y-14,tx,ty,x:p.x,y:p.y,t:-i*.03,dur:.55+Math.random()*.15,dmg,r,c:GIFTC[Math.random()*GIFTC.length|0],evo,split:evo,life:9})}
  p.atk=.25;sfx('throw');if(evo)sfx('coin')}
function updGift(f,dt){f.t+=dt;if(f.t<0)return;const u=Math.min(1,f.t/f.dur);f.x=f.x0+(f.tx-f.x0)*u;f.y=f.y0+(f.ty-f.y0)*u;f.h=Math.sin(Math.PI*u)*(46+f.r*.4);
  if(u>=1){f.life=0;sfx('boom');addShake(f.evo?3:2);G.fx.push({k:'boom',x:f.tx,y:f.ty,r:f.r,life:.3,max:.3});
    for(const e of enemiesNear(f.tx,f.ty,f.r))dmgEnemy(e,f.dmg,e.x-f.tx,e.y-f.ty,140,f.src||'santasack',true);
    for(let i=0;i<(f.evo?16:10);i++){const a=Math.random()*6.28,s=40+Math.random()*110;part('f',f.tx,f.ty,4,Math.cos(a)*s,Math.sin(a)*s*.7,50+Math.random()*90,Math.random()<.5?f.c[0]:f.c[1],2)}
    if(f.evo){for(let i=0;i<8;i++){const a=Math.random()*6.28,s=30+Math.random()*80;part('f',f.tx,f.ty,6,Math.cos(a)*s,Math.sin(a)*s*.7,80+Math.random()*80,'#ffd23f',1)}}
    if(f.split){for(let i=0;i<3;i++){const a=Math.random()*6.28,d=(30+Math.random()*30)*U;G.fx.push({op:1,u:updGift,dr:drawGift,x0:f.tx,y0:f.ty,tx:f.tx+Math.cos(a)*d,ty:f.ty+Math.sin(a)*d*.8,x:f.tx,y:f.ty,t:0,dur:.4,dmg:f.dmg*.5,r:f.r*.6,c:f.c,evo:true,split:false,life:9})}}}}
function drawGift(f,T){if(f.t<0)return;const X=Math.round(f.x-cx),Y=Math.round(f.y-cy),s=f.split||!f.evo?5:4,h=Math.round(f.h||0);
  ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.fillRect(X-s,Y-1,s*2,2);ctx.globalAlpha=1;
  ctx.fillStyle='#1a1420';ctx.fillRect(X-s-1,Y-h-s-1,s*2+2,s*2+2);ctx.fillStyle=f.c[0];ctx.fillRect(X-s,Y-h-s,s*2,s*2);ctx.fillStyle=f.c[1];ctx.fillRect(X-1,Y-h-s,2,s*2);ctx.fillRect(X-s,Y-h-1,s*2,2);ctx.fillRect(X-3,Y-h-s-3,2,2);ctx.fillRect(X+1,Y-h-s-3,2,2);
  if(f.evo)glowPush(X,Y-h,GLOW_GOLD,.35)}
function wWrench(w,dt){w.t-=dt;if(w.t>0)return;const L=w.lvl,p=G.p,S=G.st,evo=!!w.evo;w.t=(L>=6?1.35:1.8)*S.cd;
  const n=1+(L>=4)+(L>=7)+S.amount,dmg=(16+(L>=3?6:0)+(L>=8?10:0))*S.might*(evo?1.7:1),b=3+(L>=2?2:0)+(L>=5?3:0),tg=nearest(n);
  for(let i=0;i<n;i++)G.fx.push({op:1,u:updWrench,dr:drawWrench,x:p.x,y:p.y-12,e:tg[i]||null,a:Math.random()*6.28,b:evo?999:b,dmg,spark:L>=8||evo,evo,hit:new Set(),life:evo?3.2:4,rot:0,back:false});
  sfx('throw')}
function updWrench(f,dt){const p=G.p,spd=(f.evo?330:260)*U;f.life-=dt;f.rot+=dt*22;
  if(f.back||f.life<.3){const dx=p.x-f.x,dy=p.y-12-f.y,d=Math.hypot(dx,dy);if(d<10){f.life=0;return}f.x+=dx/d*spd*1.2*dt;f.y+=dy/d*spd*1.2*dt;return}
  let e=f.e;if(!e||e.dead){e=f.e=null}
  if(!e){const c=enemiesNear(f.x,f.y,110*U).filter(o=>!o.dead&&!o.prop&&!f.hit.has(o));if(c.length){c.sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y));e=f.e=c[0]}else{f.x+=Math.cos(f.a)*spd*dt;f.y+=Math.sin(f.a)*spd*dt;if(Math.abs(f.x-p.x)>W*.6||Math.abs(f.y-p.y)>H*.6)f.back=true;return}}
  const ty=e.y-e.h/2,dx=e.x-f.x,dy=ty-f.y,d=Math.hypot(dx,dy)||1;f.a=Math.atan2(dy,dx);
  if(d<e.r+6){f.hit.add(e);if(f.hit.size>6)f.hit.delete(f.hit.values().next().value);dmgEnemy(e,f.dmg,dx,dy,120,'wrench');sfx('clack');
    for(let i=0;i<5;i++){const a=Math.random()*6.28;part('f',e.x,ty,4,Math.cos(a)*90,Math.sin(a)*70,30+Math.random()*40,Math.random()<.5?'#ffd23f':'#fff3a0',1)}
    if(f.spark){const r=18*U*G.st.area;G.fx.push({k:'boom',x:e.x,y:e.y,r,life:.22,max:.22});for(const o of enemiesNear(e.x,e.y,r))if(o!==e)dmgEnemy(o,f.dmg*.4,o.x-e.x,o.y-e.y,80,'wrench',true)}
    f.e=null;if(--f.b<0)f.back=true}
  else{f.x+=dx/d*spd*dt;f.y+=dy/d*spd*dt}}
function drawWrench(f,T){const X=Math.round(f.x-cx),Y=Math.round(f.y-cy),s=f.evo?2:1.4;ctx.save();ctx.translate(X,Y);ctx.rotate(Math.round(f.rot)*Math.PI/4);ctx.drawImage(WRENCH,-4*s,-3.5*s,8*s,7*s);ctx.restore();if(f.evo)glowPush(X,Y,GLOW_GOLD,.4)}
