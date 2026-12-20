'use strict';
// ================= Santa's and Jingle's own weapons =================
function lv(w){const L=w.lvl,S=G.st,e=!!w.evo;return{L,n:(L>=2)+(L>=5),dm:S.might*(1+.25*(L>=3)+.25*(L>=7))*(e?1.6:1),ar:S.area*(L>=4?1.25:1)*(e?1.25:1),cd:S.cd*(L>=6?.8:1)*(e?.8:1),amt:S.amount,sp:L>=8,evo:e}}
function mkD(first,unit,special){return[first,'+1 '+unit+'.','Damage +25%.','Area +25%.','+1 '+unit+'.','Cooldown -20%.','Damage +25%.',special]}
function FX(o){o.op=1;if(o.life===undefined)o.life=9;G.fx.push(o);return o}
function canHit(e,k,cd){e.hc=e.hc||{};if((e.hc[k]||0)>G.t)return false;e.hc[k]=G.t+cd;return true}
function areaHit(x,y,r,dmg,src,kb,stun){for(const e of enemiesNear(x,y,r)){dmgEnemy(e,dmg,e.x-x,e.y-y,kb||0,src,true);if(stun&&!e.boss&&!e.big)e.stun=Math.max(e.stun||0,stun)}}
function segD(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l));return Math.hypot(px-ax-dx*t,py-ay-dy*t)}
function lineHit(ax,ay,bx,by,wd,dmg,src,key,cd,kb){const mx=(ax+bx)/2,my=(ay+by)/2,R=Math.hypot(bx-ax,by-ay)/2+wd+12;let n=0;
  gridQuery(mx,my+8,R,e=>{if(e.dead)return;if(segD(e.x,e.y-e.h/2,ax,ay,bx,by)<wd+e.r&&canHit(e,key,cd)){dmgEnemy(e,dmg,e.x-ax,e.y-ay,kb||40,src,true);n++}});return n}
function spark(x,y,c,n,s){for(let i=0;i<(n||6);i++){const a=Math.random()*6.28,v=(s||60)*(.4+Math.random());part('f',x,y,4,Math.cos(a)*v,Math.sin(a)*v*.7,30+Math.random()*60,c[Math.random()*c.length|0],Math.random()<.3?2:1)}}
const aimA=()=>Math.atan2(G.lastDir[1],G.lastDir[0]);
const px=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
// ---------------- SANTA ----------------
// 1. Reindeer Stampede
function wReindeer(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w),p=G.p;w.t=4.2*s.cd;const n=1+s.n+s.amt+(s.evo?2:0);
  for(let i=0;i<n;i++){const left=Math.random()<.5;FX({u:updDeer,dr:drawDeer,x:left?G.camX-30-i*40:G.camX+W+30+i*40,y:p.y+(Math.random()-.5)*H*.6,vx:(left?1:-1)*270*U,r:14*U*s.ar,dmg:30*s.dm,trail:s.sp||s.evo,evo:s.evo,t:0,life:6})}
  sfx('snort')}
function updDeer(f,dt){f.x+=f.vx*dt;f.t+=dt;gridQuery(f.x,f.y,f.r+20,e=>{if(!e.dead&&Math.hypot(e.x-f.x,e.y-f.y)<f.r+e.r&&canHit(e,'rd'+(f.vx>0?1:0),.6)){dmgEnemy(e,f.dmg,f.vx,0,260,'reindeer',true);if(f.evo&&canHit(e,'rdb',.6))areaHit(e.x,e.y,22*U,f.dmg*.5,'reindeer',120)}});
  if(f.trail&&Math.random()<.5)spark(f.x,f.y-6,['#ffd23f','#fff3a0','#fff'],2,30);
  if((f.vx>0&&f.x>G.camX+W+60)||(f.vx<0&&f.x<G.camX-60))f.life=0}
function drawDeer(f,T){const fr=SPR.deerRun[Math.floor(f.t*12)%4];ctx.globalAlpha=.9;drawSpr({s:tintOf(fr,f.evo?'#ff5a3a':'#ffd23f'),w:fr.w},f.x,f.y,f.vx>0?1:-1,false,1.1,1.1);drawSpr(fr,f.x,f.y,f.vx>0?1:-1,false);ctx.globalAlpha=1;
  glowPush(f.x-cx,f.y-12-cy,f.evo?GLOW_RED:GLOW_GOLD,.5);if(f.evo){px(f.x-cx+(f.vx>0?13:-15),f.y-cy-17,3,3,'#ff2a2a');glowPush(f.x-cx+(f.vx>0?14:-14),f.y-cy-16,GLOW_RED,.7)}}
// 2. Gingerbread Stars
function wCookies(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w),p=G.p;w.t=1.6*s.cd;const n=2+s.n+s.amt+(s.evo?2:0),a0=Math.random()*6.28;
  for(let i=0;i<n;i++){const a=a0+i/n*6.283;FX({u:updCookie,dr:drawCookie,x:p.x,y:p.y-12,vx:Math.cos(a)*170*U,vy:Math.sin(a)*170*U*.8,r:5*U*s.ar,dmg:15*s.dm,pierce:2+(s.sp?2:0),split:s.evo,small:false,rot:0,life:1.7})}sfx('throw')}
function updCookie(f,dt){f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=dt*14;gridQuery(f.x,f.y+10,f.r+16,e=>{if(f.life<=0||e.dead)return;if(Math.hypot(e.x-f.x,e.y-e.h/2-f.y)<f.r+e.r&&canHit(e,'ck',.3)){dmgEnemy(e,f.dmg,f.vx,f.vy,60,'cookies');spark(f.x,f.y,['#c8782a','#8a4a1a','#fff'],4,50);
    if(--f.pierce<0){f.life=0;if(f.split&&!f.small)for(let i=0;i<3;i++){const a=Math.random()*6.28;FX({u:updCookie,dr:drawCookie,x:f.x,y:f.y,vx:Math.cos(a)*140*U,vy:Math.sin(a)*110*U,r:f.r*.7,dmg:f.dmg*.5,pierce:1,split:false,small:true,rot:0,life:.6})}}}})}
function drawCookie(f,T){const X=f.x-cx,Y=f.y-cy,s=f.small?2:3;ctx.save();ctx.translate(Math.round(X),Math.round(Y));ctx.rotate(Math.round(f.rot)*Math.PI/4);
  px(-s,-s*2,s*2,s*4,'#a8692e');px(-s*2,-s,s*4,s*2,'#a8692e');px(-1,-1,2,2,'#fff');if(!f.small){px(-s,-s*2,1,1,'#fff');px(s-1,s*2-1,1,1,'#fff')}ctx.restore()}
// 3. String of Lights
const BULB=['#ff3a4a','#3ae07a','#ffd23f','#3aa0ff','#ff7ad0'];
function wLights(w,dt){const s=lv(w),p=G.p;w.pts=w.pts||[];const last=w.pts[0];if(!last||Math.hypot(p.x-last[0],p.y-last[1])>7)w.pts.unshift([p.x,p.y-4]);
  const len=(16+s.n*6+s.amt*4)*(s.evo?2:1);if(w.pts.length>len)w.pts.length=len;
  if(!w.fx||w.fx.life<=0)w.fx=FX({w,dr:drawLights,u:f=>{f.life=9},life:9});
  const WR=18*U*s.ar;w.ring=[];for(let i=0;i<10;i++){const a=i/10*6.283+G.t*1.5;w.ring.push([p.x+Math.cos(a)*WR,p.y-8+Math.sin(a)*WR*.7])}
  w.fl=(w.fl||1)-dt;if(w.fl<=0){w.fl=(s.evo?.6:1.1)*s.cd;const src=w.ring.concat(w.pts.filter((_,i)=>i%3===0)),k=3+s.n*2+s.amt+(s.evo?4:0),tg=nearest(k).filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<120*U*s.ar);
    for(const e of tg){let b=src[0],bd=1e9;for(const q of src){const d=Math.hypot(q[0]-e.x,q[1]-e.y);if(d<bd){bd=d;b=q}}dmgEnemy(e,16*s.dm,0,0,30,'lights',true);FX({dr:drawZap,ax:b[0],ay:b[1],bx:e.x,by:e.y-6,life:.14});spark(e.x,e.y-6,BULB,3,40)}if(tg.length)sfx('static')}
  w.t-=dt;if(w.t>0)return;w.t=.28*s.cd;const r=6*U*s.ar,all=w.ring.concat(w.pts.filter((_,i)=>i%2===0));
  for(let i=0;i<all.length;i++){const[x,y]=all[i];for(const e of enemiesNear(x,y,r))if(canHit(e,'li',.4)){dmgEnemy(e,9*s.dm,0,0,0,'lights',true);if(s.sp||s.evo)spark(e.x,e.y-6,BULB,3,40);if(s.evo&&Math.random()<.3){const o=enemiesNear(e.x,e.y,50*U).find(q=>q!==e&&!q.dead);if(o){dmgEnemy(o,9*s.dm,0,0,0,'lights',true);FX({k2:'zap',dr:drawZap,ax:e.x,ay:e.y-6,bx:o.x,by:o.y-6,life:.12})}}}}}
function drawLights(f,T){const pts=f.w.pts;if(!pts||!G.weapons.includes(f.w)){f.life=0;return}ctx.fillStyle='#1d2a18';
  for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i];for(let k=0;k<3;k++)ctx.fillRect(Math.round(a+(c-a)*k/3-cx),Math.round(b+(d-b)*k/3-cy+Math.sin(i+k)*1),1,1)}
  const rg=f.w.ring||[];for(let i=0;i<rg.length;i++){const[a,b]=rg[i],[c,d]=rg[(i+1)%rg.length];ctx.fillStyle='#1d2a18';for(let k=0;k<3;k++)ctx.fillRect(Math.round(a+(c-a)*k/3-cx),Math.round(b+(d-b)*k/3-cy),1,1);px(a-cx-1,b-cy-1,3,4,BULB[(i+Math.floor(T*4))%5])}
  for(let i=1;i<pts.length;i+=2){const[x,y]=pts[i],c=BULB[(i+Math.floor(T*4))%5];px(x-cx-1,y-cy-1,3,4,c);if(i%4===1)glowPush(x-cx,y-cy,GLOW_GOLD,.25)}}
function drawZap(f){ctx.strokeStyle='#bfe8ff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(Math.round(f.ax-cx),Math.round(f.ay-cy));const m=4;for(let i=1;i<=m;i++)ctx.lineTo(Math.round(f.ax+(f.bx-f.ax)*i/m-cx+(i<m?(Math.random()-.5)*8:0)),Math.round(f.ay+(f.by-f.ay)*i/m-cy+(i<m?(Math.random()-.5)*8:0)));ctx.stroke()}
// 4. Sleigh Bomb Run
function wSleigh(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w),p=G.p;w.t=5.5*s.cd;const n=1+s.n+s.amt;
  for(let i=0;i<n;i++){const left=Math.random()<.5;FX({u:updSleigh,dr:drawSleigh,x:left?G.camX-60:G.camX+W+60,y:p.y+(Math.random()-.5)*H*.5-30,vx:(left?1:-1)*(200+i*30)*U,drop:0,s,t:0,life:8})}sfx('bell')}
function updSleigh(f,dt){f.x+=f.vx*dt;f.t+=dt;f.drop-=dt;const s=f.s;if(f.drop<=0&&f.x>G.camX-20&&f.x<G.camX+W+20){f.drop=s.evo?.09:.16;
    FX({u:updGift,dr:drawGift,x0:f.x,y0:f.y-26,tx:f.x+f.vx*.25,ty:f.y+20+Math.random()*30,x:f.x,y:f.y,t:0,dur:.45,dmg:24*s.dm,r:20*U*s.ar,c:GIFTC[Math.random()*GIFTC.length|0],evo:s.evo,split:false,life:9,src:'sleigh'})}
  if((f.vx>0&&f.x>G.camX+W+80)||(f.vx<0&&f.x<G.camX-80))f.life=0}
function drawSleigh(f,T){const X=Math.round(f.x-cx-23),Y=Math.round(f.y-cy-46),fl=f.vx<0;ctx.save();if(fl){ctx.translate(X+46,0);ctx.scale(-1,1);ctx.translate(-X,0)}ctx.drawImage(SLEIGH,X,Y);for(let i=0;i<2;i++){const fr=SPR.deerRun[Math.floor(T*12+i)%4].s;ctx.drawImage(fr,X+42+i*22,Y-4-i*2)}ctx.restore();
  ctx.globalAlpha=.25;ctx.fillStyle='#000';ctx.fillRect(Math.round(f.x-cx-20),Math.round(f.y-cy+20),40,3);ctx.globalAlpha=1;glowPush(f.x-cx,f.y-cy-36,GLOW_GOLD,.4)}
// 5. Tree Topper (orbiting stars that shoot beams)
function wStar(w,dt){const s=lv(w),p=G.p,n=1+s.n+s.amt+(s.evo?1:0),R=58*U*s.ar;w.ang=(w.ang||0)+dt*1.3;w.st=w.st||[];while(w.st.length<n)w.st.push({cd:Math.random()});w.st.length=n;
  if(!w.fx||w.fx.life<=0)w.fx=FX({w,dr:drawStars,u:f=>{f.life=9},life:9});
  w.pos=[];for(let i=0;i<n;i++){const a=w.ang+i/n*6.283,x=p.x+Math.cos(a)*R,y=p.y-14+Math.sin(a)*R*.75;w.pos.push([x,y]);const st=w.st[i];st.cd-=dt;
    if(st.cd<=0){const t=enemiesNear(x,y,130*U).filter(e=>!e.dead&&!e.prop).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(t){st.cd=(s.evo?.45:1)*s.cd;const tx=t.x,ty=t.y-t.h/2;dmgEnemy(t,20*s.dm,tx-x,ty-y,40,'star');FX({dr:drawBeam,ax:x,ay:y,bx:tx,by:ty,life:.12,big:s.evo});spark(tx,ty,['#fff3a0','#ffd23f'],3,40);
      if(s.sp){let last=t;for(let k=0;k<2;k++){const o=enemiesNear(last.x,last.y,60*U).find(q=>q!==last&&!q.dead&&!q.prop);if(!o)break;dmgEnemy(o,12*s.dm,0,0,20,'star');FX({dr:drawBeam,ax:last.x,ay:last.y-last.h/2,bx:o.x,by:o.y-o.h/2,life:.1});last=o}}if(Math.random()<.3)sfx('shard')}else st.cd=.2}}}
function drawStars(f,T){const w=f.w;if(!G.weapons.includes(w)||!w.pos){f.life=0;return}for(const[x,y]of w.pos){const X=Math.round(x-cx),Y=Math.round(y-cy),tw=Math.sin(T*8)>0;px(X-1,Y-4,3,9,'#ffd23f');px(X-4,Y-1,9,3,'#ffd23f');px(X-2,Y-2,5,5,'#ffd23f');px(X-1,Y-1,3,3,tw?'#fff':'#fff3a0');glowPush(X,Y,GLOW_GOLD,.6)}}
function drawBeam(f){const ax=Math.round(f.ax-cx),ay=Math.round(f.ay-cy),bx=Math.round(f.bx-cx),by=Math.round(f.by-cy);ctx.strokeStyle='#ffd23f';ctx.lineWidth=f.big?3:2;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke()}
// 6. Snow Globe
function wGlobe(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w);w.t=5*s.cd;const n=1+s.n+s.amt,tg=nearest(n*3);
  for(let i=0;i<n;i++){const e=tg[i*3]||tg[0];const p=G.p;FX({u:updGlobe,dr:drawGlobe,x:e?e.x:p.x+(Math.random()-.5)*120,y:e?e.y:p.y+(Math.random()-.5)*90,R:36*U*s.ar,dmg:7*s.dm,boom:34*s.dm,t:0,dur:3,tick:0,evo:s.evo,sp:s.sp,life:4})}sfx('freeze')}
function updGlobe(f,dt){f.t+=dt;f.tick-=dt;const hit=f.tick<=0;if(hit)f.tick=.3;for(const e of enemiesNear(f.x,f.y,f.R)){e.slowT=Math.max(e.slowT||0,.4);if(f.evo&&!e.boss&&!e.big)e.stun=Math.max(e.stun||0,.35);if(hit)dmgEnemy(e,f.dmg,0,0,0,'globe',true)}
  if(Math.random()<.5)part('f',f.x+(Math.random()-.5)*f.R*1.6,f.y+(Math.random()-.5)*f.R,f.R*.9,0,0,-20,'#fff',1);
  if(f.t>=f.dur){f.life=0;sfx('shatter');addShake(3);areaHit(f.x,f.y,f.R*(f.sp?1.4:1.1),f.boom,'globe',160);spark(f.x,f.y-10,['#dff2ff','#9fdcff','#fff'],16,120)}}
function drawGlobe(f,T){const X=f.x-cx,Y=f.y-cy,k=Math.min(1,f.t/.25),R=f.R*k;ctx.globalAlpha=.18;ctx.fillStyle='#9fdcff';ctx.beginPath();ctx.ellipse(Math.round(X),Math.round(Y-R*.35),R,R*.9,0,0,6.29);ctx.fill();ctx.globalAlpha=.8;
  pcircle(X,Y-R*.35,R,f.t>f.dur-.4&&Math.sin(T*40)>0?'#fff':'#dff2ff',.9);px(X-R*.4,Y-R*.95,3,2,'#fff');ctx.globalAlpha=1;px(X-R*.7,Y+R*.5,R*1.4,3,'#6b4a2b');px(X-R*.7,Y+R*.5,R*1.4,1,'#ffd23f')}
// 7. Eggnog Wave
function wEggnog(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w),p=G.p;w.t=2.4*s.cd*(s.evo?1.5:1);const n=1+s.n+s.amt;
  for(let i=0;i<n;i++)FX({u:updWave,dr:drawWave,x:p.x,y:p.y-8,a:s.evo?0:aimA()+(i?(i%2?1:-1)*Math.ceil(i/2)*.5:0),spread:s.evo?Math.PI:.75,t:-i*.12,dur:.55,R:110*U*s.ar,dmg:22*s.dm,hit:new Set(),pud:s.sp||s.evo,life:2});sfx('wind')}
function updWave(f,dt){f.t+=dt;if(f.t<0)return;const r=f.R*Math.min(1,f.t/f.dur);
  gridQuery(f.x,f.y+8,r+16,e=>{if(f.hit.has(e)||e.dead)return;const dx=e.x-f.x,dy=e.y-e.h/2-f.y,d=Math.hypot(dx,dy);if(d<r+e.r&&d>r-22&&Math.abs(angDiff(Math.atan2(dy,dx),f.a))<f.spread){f.hit.add(e);dmgEnemy(e,f.dmg,dx,dy,180,'eggnog',true);e.slowT=Math.max(e.slowT||0,2)}});
  if(f.t>=f.dur){f.life=0;if(f.pud)G.fx.push({k:'fire',src:'eggnog',x:f.x+Math.cos(f.a)*f.R*.6*(f.spread>3?0:1),y:f.y+Math.sin(f.a)*f.R*.5*(f.spread>3?0:1),r:f.R*.35,life:2.5,tick:0,dmg:f.dmg*.12})}}
function drawWave(f,T){if(f.t<0)return;const r=f.R*Math.min(1,f.t/f.dur),X=f.x-cx,Y=f.y-cy,n=Math.max(10,r*f.spread*1.2|0);ctx.globalAlpha=Math.max(0,1-f.t/f.dur*.6);
  for(let i=0;i<=n;i++){const a=f.a-f.spread+i/n*f.spread*2,x=X+Math.cos(a)*r,y=Y+Math.sin(a)*r*.8,h=3+Math.sin(i*1.7+T*20)*2;px(x-2,y-h,4,h+2,'#f6ecc8');px(x-2,y-h,4,1,'#fff');if(i%3===0)px(x-1,y-h-2,2,2,'#e8c890')}ctx.globalAlpha=1}
// 8. HO HO HO
function wHoho(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w),p=G.p;w.t=2*s.cd;const n=3+s.n*2+s.amt,a0=aimA(),spread=s.evo?Math.PI*2:.9;
  for(let i=0;i<n;i++){const a=s.evo?a0+i/n*6.283:a0-spread/2+spread*(n>1?i/(n-1):.5);FX({u:updHo,dr:drawHo,x:p.x,y:p.y-16,vx:Math.cos(a)*200*U,vy:Math.sin(a)*200*U*.8,dmg:24*s.dm,pierce:3+(s.sp?3:0),boom:s.evo,sz:s.sp||s.evo?1.5:1,t:0,life:1.4})}sfx('laugh')}
function updHo(f,dt){f.x+=f.vx*dt;f.y+=f.vy*dt;f.t+=dt;gridQuery(f.x,f.y+10,24,e=>{if(f.life<=0||e.dead)return;if(Math.hypot(e.x-f.x,e.y-e.h/2-f.y)<10*f.sz+e.r&&canHit(e,'ho',.5)){dmgEnemy(e,f.dmg,f.vx,f.vy,220,'hohoho');if(f.boom)areaHit(e.x,e.y,20*U,f.dmg*.5,'hohoho',100);if(--f.pierce<0)f.life=0}})}
function drawHo(f,T){const X=Math.round(f.x-cx),Y=Math.round(f.y-cy+Math.sin(f.t*20)*2);ctx.font=`bold ${Math.round(10*f.sz)}px Silkscreen,monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#1a0f14';ctx.fillText('HO',X+1,Y+1);ctx.fillStyle=f.boom?'#ffd23f':'#fff';ctx.fillText('HO',X,Y);ctx.textAlign='left';ctx.textBaseline='alphabetic';glowPush(X,Y,GLOW_GOLD,.3)}
// ---------------- JINGLE ----------------
// 1. Toy Mallet
function wHammer(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w),p=G.p;w.t=2*s.cd;const n=1+s.n+s.amt,a0=aimA();
  for(let i=0;i<n;i++){const a=a0+i/n*6.283;FX({u:updHammer,dr:drawHammer,a,t:-i*.12,dur:.22,R:26*U*s.ar,dmg:36*s.dm,done:false,evo:s.evo,sp:s.sp,life:1.2})}}
function updHammer(f,dt){f.t+=dt;if(f.t<0)return;const p=G.p;f.x=p.x+Math.cos(f.a)*30*U;f.y=p.y+Math.sin(f.a)*22*U;
  if(!f.done&&f.t>=f.dur){f.done=true;sfx('slam');addShake(5);G.hs=Math.max(G.hs||0,.03);areaHit(f.x,f.y,f.R,f.dmg,'hammer',200,f.sp?.9:.5);FX({u:updCrack,dr:drawCrack,x:f.x,y:f.y,a:f.a,len:0,max:110*U*(f.R/(26*U)),dmg:f.dmg*.6,t:0,life:1});spark(f.x,f.y,['#e8dcc0','#9c8a6a','#fff'],12,110);G.fx.push({k:'boom',x:f.x,y:f.y,r:f.R,life:.25,max:.25});
    if(f.evo)FX({op:1,k:'rnova',x:f.x,y:f.y-4,t:0,dur:.35,R:f.R*2.4,hit:new Set(),dmg:f.dmg*.6,life:1})}
  if(f.t>f.dur+.5)f.life=0}
function drawHammer(f,T){if(f.t<0||f.x===undefined)return;const p=G.p,k=Math.min(1,f.t/f.dur),X=f.x-cx,Y=f.y-cy,lift=(1-k)*26;
  if(f.done){const a=Math.max(0,1-(f.t-f.dur)/.5);ctx.globalAlpha=a;ctx.fillStyle='#2a2030';for(let i=0;i<6;i++){const an=i/6*6.28+f.a;for(let d=4;d<f.R;d+=2)ctx.fillRect(Math.round(X+Math.cos(an)*d+Math.sin(d)*1.5),Math.round(Y+Math.sin(an)*d*.6),1,1)}ctx.globalAlpha=1}
  if(f.t<f.dur+.15){const hx=X,hy=Y-lift-6,sc=f.evo?1.5:1;px(hx-1,hy,2,10*sc,'#8a5a2a');px(hx-7*sc,hy-5*sc,14*sc,8*sc,'#1a0f14');px(hx-6*sc,hy-4*sc,12*sc,6*sc,f.evo?'#ffd23f':'#e0304a');px(hx-6*sc,hy-4*sc,12*sc,2,'#ff8a9a')}}
function updCrack(f,dt){f.t+=dt;const L=f.max*Math.min(1,f.t/.3);if(L>f.len){const x0=f.x+Math.cos(f.a)*f.len,y0=f.y+Math.sin(f.a)*f.len*.7,x1=f.x+Math.cos(f.a)*L,y1=f.y+Math.sin(f.a)*L*.7;lineHit(x0,y0,x1,y1,12*U,f.dmg,'hammer','hc',.5,120);f.len=L;if(Math.random()<.6)spark(x1,y1,['#e8dcc0','#9c8a6a'],2,40)}if(f.t>.9)f.life=0}
function drawCrack(f){const a=Math.max(0,1-f.t/.9);ctx.globalAlpha=a;ctx.fillStyle='#1a1420';for(let d=0;d<f.len;d+=2){const x=f.x+Math.cos(f.a)*d+Math.sin(d*.4)*2.5,y=f.y+Math.sin(f.a)*d*.7+Math.cos(d*.5)*1.5;ctx.fillRect(Math.round(x-cx),Math.round(y-cy),2,2)}ctx.fillStyle='#ffb040';const e=f.len;ctx.fillRect(Math.round(f.x+Math.cos(f.a)*e-cx-1),Math.round(f.y+Math.sin(f.a)*e*.7-cy-1),3,3);ctx.globalAlpha=1}
// 2. Wind-up Bots
function wRobots(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w),p=G.p;w.t=3.6*s.cd;const n=1+s.n+s.amt;
  for(let i=0;i<n;i++)FX({u:updBot,dr:drawBot,x:p.x+(Math.random()-.5)*20,y:p.y+(Math.random()-.5)*14,e:null,R:22*U*s.ar,dmg:32*s.dm,evo:s.evo,sp:s.sp,mini:false,t:0,life:6});sfx('tick')}
function updBot(f,dt){f.t+=dt;if(!f.e||f.e.dead)f.e=nearestTo(f.x,f.y,170*U);const e=f.e;if(!e){f.x+=Math.sin(f.t*3)*20*dt;return}
  const dx=e.x-f.x,dy=e.y-f.y,d=Math.hypot(dx,dy)||1,sp=(f.mini?110:80)*U;f.face=dx>0?1:-1;f.x+=dx/d*sp*dt;f.y+=dy/d*sp*dt;
  if(d<e.r+6||f.life<.1){f.life=0;sfx('boom');addShake(2);areaHit(f.x,f.y,f.R*(f.mini?.6:1),f.dmg*(f.mini?.5:1),'robots',160,f.sp?.4:0);G.fx.push({k:'boom',x:f.x,y:f.y,r:f.R*(f.mini?.6:1),life:.25,max:.25});spark(f.x,f.y,['#c8c8d8','#ffd23f','#ff7a1a'],8,90);
    if(f.evo&&!f.mini)for(let i=0;i<2;i++)FX({u:updBot,dr:drawBot,x:f.x+(i?8:-8),y:f.y,e:null,R:f.R,dmg:f.dmg,evo:false,sp:f.sp,mini:true,t:0,life:3})}}
function nearestTo(x,y,r){let b=null,bd=1e9;for(const e of enemiesNear(x,y,r)){if(e.dead||e.prop)continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;b=e}}return b}
function drawBot(f,T){const X=Math.round(f.x-cx),Y=Math.round(f.y-cy),s=f.mini?1:1.4,st=Math.floor(f.t*10)%2;ctx.save();ctx.translate(X,Y);ctx.scale((f.face||1)*s,s);
  px(-3,-9,7,6,'#9aa4b8');px(-3,-9,7,1,'#d0d8e8');px(-2,-7,2,2,'#ff2a3a');px(1,-7,2,2,'#ff2a3a');px(-3,-3,7,3,'#6a7488');px(-3,0,2,1+st,'#2a2a38');px(2,0,2,2-st,'#2a2a38');
  const k=Math.floor(f.t*12)%2;px(-6,-7,3,1,'#ffd23f');px(-6,-7+(k?-1:1),1,2,'#ffd23f');px(0,-11,1,2,'#c8c8d8');ctx.restore()}
// 3. Toy Train
const CARC=['#e0304a','#2aa84a','#3a7ae0','#ffd23f','#9a3ae0'];
function wTrain(w,dt){const s=lv(w),p=G.p,cars=4+s.n*2+s.amt,R0=72*U*s.ar,trains=s.evo?2:1;w.ang=(w.ang||0)+dt*(1.8+(s.sp?.6:0));w.cars=[];w.R=R0;
  for(let t=0;t<trains;t++)for(let i=0;i<cars;i++){const dir=t?-1:1,R=t?R0*1.6:R0,a=dir*w.ang*(t?.7:1)+t*Math.PI-dir*i*(t?.2:.28),x=p.x+Math.cos(a)*R,y=p.y-8+Math.sin(a)*R*.7;w.cars.push([x,y,i,a+dir*Math.PI/2]);
    gridQuery(x,y+8,16,e=>{if(!e.dead&&Math.hypot(e.x-x,e.y-e.h/2-y)<7+e.r&&canHit(e,'tr',.3)){dmgEnemy(e,(i===0?18:12)*s.dm,e.x-p.x,e.y-p.y,s.sp?150:90,'train');if(Math.random()<.2)sfx('clack')}})}
  if(s.evo||s.sp){const c=w.cars[0];if(c&&Math.random()<.5)part('k',c[0],c[1]-8,6,(Math.random()-.5)*10,-10,30,'#c8c8d8',2)}
  if(!w.fx||w.fx.life<=0)w.fx=FX({w,dr:drawTrain,u:f=>{f.life=9},life:9})}
function drawTrain(f,T){const w=f.w;if(!G.weapons.includes(w)||!w.cars){f.life=0;return}const p=G.p;ctx.globalAlpha=.25;pcircle(p.x-cx,p.y-8-cy,w.R,'#6b4a2b',.7);if(w.evo)pcircle(p.x-cx,p.y-8-cy,w.R*1.6,'#6b4a2b',.7);ctx.globalAlpha=1;
  for(const[x,y,i]of w.cars){const X=Math.round(x-cx),Y=Math.round(y-cy);px(X-5,Y-5,10,7,'#1a0f14');if(i===0){px(X-4,Y-4,8,5,'#2a2a38');px(X-3,Y-8,3,4,'#2a2a38');px(X+1,Y-4,3,2,'#ffd23f');glowPush(X,Y,GLOW_GOLD,.3)}else{px(X-4,Y-4,8,5,CARC[i%5]);px(X-4,Y-4,8,1,'#fff')}px(X-4,Y+1,2,2,'#1a0f14');px(X+2,Y+1,2,2,'#1a0f14')}}
// 4. Nutcracker Guard
function wNut(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w),p=G.p;w.t=5*s.cd;const n=1+s.n+s.amt;
  for(let i=0;i<n;i++){const a=Math.random()*6.28;FX({u:updNut,dr:drawNut,x:p.x+Math.cos(a)*30*U,y:p.y+Math.sin(a)*22*U,cd:.3,s,t:0,life:7})}sfx('land')}
function updNut(f,dt){f.t+=dt;f.cd-=dt;const s=f.s;if(f.cd>0)return;const e=nearestTo(f.x,f.y-14,140*U);if(!e){f.cd=.2;return}f.cd=.6*s.cd;f.face=e.x>f.x?1:-1;f.kick=.12;
  const shots=s.evo?3:1,a0=Math.atan2(e.y-e.h/2-(f.y-14),e.x-f.x);for(let k=0;k<shots;k++){const a=a0+(k-(shots-1)/2)*.2;FX({u:updBullet,dr:drawBullet,x:f.x+f.face*6,y:f.y-14,vx:Math.cos(a)*320*U,vy:Math.sin(a)*320*U,dmg:13*s.dm,pierce:s.sp?2:0,ex:s.evo,life:.8})}sfx('clack')}
function updBullet(f,dt){f.x+=f.vx*dt;f.y+=f.vy*dt;gridQuery(f.x,f.y+10,16,e=>{if(f.life<=0||e.dead)return;if(Math.hypot(e.x-f.x,e.y-e.h/2-f.y)<e.r+3&&canHit(e,'bl',.08)){dmgEnemy(e,f.dmg,f.vx,f.vy,60,'nutcracker');if(f.ex)areaHit(e.x,e.y,16*U,f.dmg*.5,'nutcracker',60);spark(f.x,f.y,['#ffd23f','#fff'],3,40);if(--f.pierce<0)f.life=0}})}
function drawBullet(f){const X=Math.round(f.x-cx),Y=Math.round(f.y-cy);px(X-1,Y-1,3,3,'#ffd23f');px(X-Math.sign(f.vx)*3,Y,2,1,'#fff3a0')}
function drawNut(f,T){const X=Math.round(f.x-cx),Y=Math.round(f.y-cy),fc=f.face||1,a=f.life<1?f.life:1,pop=Math.min(1,f.t*5);ctx.globalAlpha=a;ctx.save();ctx.translate(X,Y);ctx.scale(fc,pop);
  px(-4,-24,8,6,'#1a0f14');px(-3,-23,6,4,'#2a2a38');px(-3,-19,6,5,'#f0d0a8');px(-2,-17,1,1,'#1a0f14');px(1,-17,1,1,'#1a0f14');px(-2,-15,4,1,'#fff');px(-4,-14,8,7,'#c8102e');px(-4,-14,8,1,'#ffd23f');px(-1,-14,2,7,'#ffd23f');px(-4,-7,3,7,'#2a2a38');px(1,-7,3,7,'#2a2a38');
  px(3,-12-(f.kick>0?1:0),9,2,'#6b4a2b');ctx.restore();ctx.globalAlpha=1;if(f.kick>0){f.kick-=1/60;glowPush(X+fc*12,Y-12,GLOW_FIRE,.5)}}
// 5. Yo-Yo
function wYoyo(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w);w.t=1.3*s.cd;const n=1+s.n+s.amt,tg=nearest(n);if(!tg.length){w.t=.2;return}
  for(let i=0;i<n;i++){const e=tg[i]||tg[0],p=G.p,a=Math.atan2(e.y-p.y,e.x-p.x),R=Math.min(115*U*s.ar,Math.hypot(e.x-p.x,e.y-p.y)+20);FX({u:updYoyo,dr:drawYoyo,a,R,t:0,dur:.65,dmg:17*s.dm,col:CARC[i%5],evo:s.evo,sp:s.sp,life:2})}sfx('throw')}
function updYoyo(f,dt){f.t+=dt;const p=G.p,k=f.t/f.dur;let d;if(f.evo&&k>.45&&k<.75){f.spin=(f.spin||0)+dt*14;d=f.R}else d=f.R*Math.sin(Math.PI*Math.min(1,k));
  const bx=p.x+Math.cos(f.a)*d+(f.spin?Math.cos(f.spin)*18*U:0),by=p.y-12+Math.sin(f.a)*d*.8+(f.spin?Math.sin(f.spin)*14*U:0);f.x=bx;f.y=by;
  gridQuery(bx,by+8,20,e=>{if(!e.dead&&Math.hypot(e.x-bx,e.y-e.h/2-by)<(f.sp?9:6)*U+e.r&&canHit(e,'yo'+f.col,.25))dmgEnemy(e,f.dmg,e.x-p.x,e.y-p.y,90,'yoyo')});
  if(f.t>=f.dur*(f.evo?1.35:1))f.life=0}
function drawYoyo(f,T){if(f.x===undefined)return;const p=G.p;ctx.strokeStyle='#f4ecd8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(Math.round(p.x-cx),Math.round(p.y-14-cy));ctx.lineTo(Math.round(f.x-cx),Math.round(f.y-cy));ctx.stroke();
  const X=Math.round(f.x-cx),Y=Math.round(f.y-cy),r=f.sp?5:4;px(X-r,Y-r+1,r*2,r*2-2,'#1a0f14');px(X-r+1,Y-r,r*2-2,r*2,'#1a0f14');px(X-r+1,Y-r+1,r*2-2,r*2-2,f.col);const sp=Math.floor(T*20)%2;px(X-1,Y-1,2,2,sp?'#fff':'#1a0f14');if(f.evo)glowPush(X,Y,GLOW_GOLD,.3)}
// 6. Ribbon Blades
function wRibbon(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w),p=G.p;w.t=1.5*s.cd;const n=2+s.n+s.amt,a0=aimA();
  for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.32;FX({u:updRibbon,dr:drawRibbon,x:p.x,y:p.y-12,a,v:190*U,t:0,ph:i%2?1:-1,dmg:13*s.dm,pierce:4+(s.sp?4:0),stun:s.evo?1.5:.6,col:CARC[i%5],tr:[],evo:s.evo,life:1.5})}sfx('wind')}
function updRibbon(f,dt){f.t+=dt;const c=Math.cos(f.a),s2=Math.sin(f.a),wob=Math.sin(f.t*12)*40*U*f.ph;f.x+=(c*f.v-s2*wob)*dt;f.y+=(s2*f.v*.8+c*wob*.8)*dt;f.tr.unshift([f.x,f.y]);if(f.tr.length>8)f.tr.length=8;
  gridQuery(f.x,f.y+10,18,e=>{if(f.life<=0||e.dead)return;if(Math.hypot(e.x-f.x,e.y-e.h/2-f.y)<6+e.r&&canHit(e,'rb',.4)){dmgEnemy(e,f.dmg,0,0,30,'ribbon');if(!e.boss&&!e.big)e.stun=Math.max(e.stun||0,f.stun);if(f.evo)G.fx.push({k:'fire',src:'ribbon',x:e.x,y:e.y,r:8*U,life:1,tick:0,dmg:f.dmg*.15});if(--f.pierce<0)f.life=0}})}
function drawRibbon(f){for(let i=0;i<f.tr.length;i++){const[x,y]=f.tr[i];px(x-cx-1.5,y-cy-1.5,3,3,i%2?'#fff':f.col)}}
// 7. Jack-in-the-Box
function wJack(w,dt){w.t-=dt;if(w.t>0)return;const s=lv(w);w.t=3.4*s.cd;const n=1+s.n+s.amt,tg=nearest(n*2);
  for(let i=0;i<n;i++){const e=tg[i*2]||tg[i],p=G.p,x=e?e.x+(Math.random()-.5)*20:p.x+(Math.random()-.5)*100,y=e?e.y+(Math.random()-.5)*16:p.y+(Math.random()-.5)*70;
    FX({u:updJack,dr:drawJack,x,y,t:-i*.15,R:32*U*s.ar,dmg:42*s.dm,pops:s.evo?3:1,next:.9,sp:s.sp,life:3})}sfx('tick')}
function updJack(f,dt){f.t+=dt;if(f.t>=f.next&&f.pops>0){f.pops--;f.next+=.4;f.popT=f.t;sfx('giggle');sfx('boom');addShake(3);areaHit(f.x,f.y,f.R,f.dmg,'jackbox',240,f.sp?.6:0);spark(f.x,f.y-14,['#e0304a','#ffd23f','#3aa0ff','#fff'],14,130);G.fx.push({k:'boom',x:f.x,y:f.y,r:f.R,life:.25,max:.25})}
  if(f.pops<=0&&f.t>f.next+.3)f.life=0}
function drawJack(f,T){if(f.t<0)return;const X=Math.round(f.x-cx),Y=Math.round(f.y-cy),drop=Math.max(0,1-f.t/.25)*40;px(X-7,Y-12-drop,14,12,'#1a0f14');px(X-6,Y-11-drop,12,10,'#9a3ae0');px(X-6,Y-11-drop,12,2,'#c87aff');px(X-1,Y-11-drop,2,10,'#ffd23f');
  if(f.popT!==undefined){const k=f.t-f.popT,h=Math.min(1,k*8)*22*(k<.35?1:Math.max(0,1-(k-.35)*3));for(let i=0;i<h;i+=3)px(X-2+(i%6?1:-1),Y-12-i,4,2,'#c8c8d8');px(X-5,Y-12-h-9,10,10,'#f4ecd8');px(X-3,Y-12-h-6,2,2,'#1a0f14');px(X+1,Y-12-h-6,2,2,'#1a0f14');px(X-1,Y-12-h-4,2,2,'#e0304a');px(X-3,Y-12-h-2,6,1,'#e0304a');px(X-5,Y-12-h-12,10,3,'#e0304a')}
  else{const k=Math.floor(T*16)%2;px(X+7,Y-8-drop,2+k,2,'#c8c8d8')}}
// 8. Tinsel Laser
function wBeam(w,dt){const s=lv(w),p=G.p,n=1+s.n+s.amt,L=120*U*s.ar;w.t-=dt;w.on=(w.on||0)-dt;if(w.t<=0){w.t=(s.evo?2.2:3.4)*s.cd;w.on=s.evo?1.7:1.6;sfx('static')}
  w.beams=[];if(w.on>0){w.ang=(w.ang||0)+dt*(s.evo?2.4:3.4);for(let i=0;i<n;i++){const a=w.ang+i/n*6.283,ax=p.x,ay=p.y-14,bx=ax+Math.cos(a)*L,by=ay+Math.sin(a)*L*.8;w.beams.push([ax,ay,bx,by]);lineHit(ax,ay,bx,by,(s.sp?6:4)*U,9*s.dm,'beam','bm'+i,.15,30)}}
  if(!w.fx||w.fx.life<=0)w.fx=FX({w,dr:drawTinsel,u:f=>{f.life=9},life:9})}
function drawTinsel(f,T){const w=f.w;if(!G.weapons.includes(w)){f.life=0;return}if(!w.beams)return;for(const[ax,ay,bx,by]of w.beams){const X1=ax-cx,Y1=ay-cy,X2=bx-cx,Y2=by-cy,n=Math.hypot(X2-X1,Y2-Y1)/2|0;
  for(let i=0;i<n;i++){const t=i/n,x=X1+(X2-X1)*t,y=Y1+(Y2-Y1)*t,j=Math.sin(i*1.3+T*30)*1.5;px(x,y+j-1,2,2,(i+Math.floor(T*20))%4===0?'#fff':i%2?'#ffd23f':'#c8c8d8')}glowPush(X2,Y2,GLOW_GOLD,.6);glowPush((X1+X2)/2,(Y1+Y2)/2,GLOW_GOLD,.3)}}
// ---------------- data ----------------
const NEWW={
 reindeer:{n:'Reindeer Stampede',d:mkD('Golden reindeer charge across the screen, trampling elves.','reindeer','Reindeer leave a sparkle trail.'),upd:wReindeer,evo:'Rudolph Rampage',p:'hooves',ic:["........","h.h.....",".hh.....","..nnnnr.","..nNnn..","..nnnn..","..n..n..","..n..n.."]},
 cookies:{n:'Gingerbread Stars',d:mkD('Throw spinning gingerbread stars in every direction.','star','Stars pierce 2 more elves.'),upd:wCookies,evo:'Cookie Crumble',p:'extra',ic:["...nn...","...nn...","nnnwwnnn",".nnnnnn.","..nnnn..",".nn..nn.","nn....nn","........"]},
 lights:{n:'String of Lights',d:mkD('A string of lights trails behind you and zaps elves.','length','Bulbs pop sparks when they hit.'),upd:wLights,evo:'Blinding Lights',p:'tongue',ic:["k.......",".k..k...","..kr.k..","..r..ky.","......y.","..b.....",".......g","........"]},
 sleigh:{n:'Sleigh Bomb Run',d:mkD('Your sleigh flies over and drops exploding presents.','sleigh','Presents explode bigger.'),upd:wSleigh,evo:'Midnight Delivery',p:'bigsack',ic:["........","r.......","rr..rr.r","rrrrrrrr",".rrrrrr.","y......y",".yyyyyy.","........"]},
 star:{n:'Tree Topper',d:mkD('Stars circle you and shoot beams at elves.','star','Beams chain to 2 more elves.'),upd:wStar,evo:'Star of Wonder',p:'luck',ic:["...yy...","...yy...","yyywwyyy",".yywwyy.","..yyyy..",".yy..yy.","yy....yy","........"]},
 globe:{n:'Snow Globe',d:mkD('Trap elves in a snow globe that slows them, then shatters.','globe','Shatter blast is 30% bigger.'),upd:wGlobe,evo:'Frozen in Time',p:'fur',ic:["..bbbb..",".bwbbbb.","bbbbwbbb","bwbbbbbb",".bbbbwb.","..bbbb..",".nnnnnn.","nnnnnnnn"]},
 eggnog:{n:'Eggnog Wave',d:mkD('A wave of eggnog washes elves back and slows them.','wave','Leaves a sticky puddle that burns.'),upd:wEggnog,evo:'Eggnog Flood',p:'wine',ic:["........",".wwwwww.","whhhhhhw","whhhhhhw","whhhhhhw",".whhhhw.","..wwww..","........"]},
 hohoho:{n:'HO HO HO',d:mkD('Shout HO HO HO. The words fly out and smash elves.','word','Bigger words, pierce 3 more.'),upd:wHoho,evo:'HO HO HOLY',p:'horns',ic:["........","w.w.www.","w.w.w.w.","www.w.w.","w.w.w.w.","w.w.www.","........","........"]},
 hammer:{n:'Toy Mallet',d:mkD('Slam a giant toy mallet down in front of you.','slam','Slams stun for longer.'),upd:wHammer,evo:'Gavel of Doom',p:'horns',ic:[".rrrrrr.",".rrrrrr.",".rrrrrr.","...nn...","...nn...","...nn...","...nn...","...nn..."]},
 robots:{n:'Wind-up Bots',d:mkD('Wind up little robots that run at elves and explode.','robot','Blasts stun elves.'),upd:wRobots,evo:'Robot Uprising',p:'extra',ic:["...cc...","..cccc..","..crcr..","..cccc..","y.CCCC..","yyCCCC..","...k.k..","........"]},
 train:{n:'Toy Train',d:mkD('A toy train circles you and runs elves over.','carriage','Train hits much harder knockback.'),upd:wTrain,evo:'Night Express',p:'fur',ic:["........",".k......",".kk.rr..","kkkkrrgg","kykkrrgg","kkkkrrgg",".k.k.k.k","........"]},
 nutcracker:{n:'Nutcracker Guard',d:mkD('Place nutcracker soldiers that shoot the nearest elf.','soldier','Shots pierce 2 elves.'),upd:wNut,evo:'Royal Guard',p:'ledger',ic:["..kkkk..","..kkkk..","..hhhh..","..hwwh..",".rryrr..",".rryrr..","..k.k...","..k.k..."]},
 yoyo:{n:'Yo-Yo',d:mkD('Fling a yo-yo at elves and reel it back.','yo-yo','Bigger yo-yos.'),upd:wYoyo,evo:'Walk the Dog',p:'tongue',ic:["w.......",".w......","..w.....","...rrr..","..rrwrr.","..rwkwr.","..rrwrr.","...rrr.."]},
 ribbon:{n:'Ribbon Blades',d:mkD('Fire wavy ribbons that tie elves up for a moment.','ribbon','Ribbons pierce 4 more elves.'),upd:wRibbon,evo:'Wrapping Frenzy',p:'yule',ic:["r.......",".r...b..","..r.b.b.","...r...b","..g.r...",".g...r..","g.....r.","........"]},
 jackbox:{n:'Jack-in-the-Box',d:mkD('Drop a box near elves. Jack springs out and blasts them.','box','Blasts stun elves.'),upd:wJack,evo:'Jack Attack',p:'luck',ic:["..wwww..","..wkkw..","..wrrw..","...cc...","...cc...","kkkkkkkk","kyrrrryk","kyrrrryk"]},
 beam:{n:'Tinsel Laser',d:mkD('A sweeping tinsel laser spins around you.','beam','Thicker beams.'),upd:wBeam,evo:'Tinsel Overload',p:'bigsack',ic:["y......y",".y....y.","..y..y..","...ww...","...ww...","..y..y..",".y....y.","y......y"]}};
// signature weapons owner + own lists
const OWN_S=['santasack','reindeer','cookies','lights','sleigh','star','globe','eggnog','hohoho'],OWN_J=['wrench','hammer','robots','train','nutcracker','yoyo','ribbon','jackbox','beam'];
