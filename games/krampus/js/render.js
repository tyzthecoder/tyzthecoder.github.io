'use strict';
// ================= render =================
let cx=0,cy=0,rLast=performance.now();
function drawSpr(fr,x,y,face,flash,sx,sy,vis){sx=sx||1;sy=sy||1;const img=flash?fr.w:fr.s,w=img.width,h=img.height,dw=Math.round(w*sx),dh=Math.round(h*sy),X=Math.round(x-cx-dw/2),Y=Math.round(y-cy-dh);
  let srcH=h,dy=Y,dH=dh;if(vis!==undefined&&vis<1){srcH=Math.max(1,Math.round(h*vis));dH=Math.round(srcH*sy);dy=Y+dh-dH}
  if(face<0){ctx.save();ctx.translate(X+dw,dy);ctx.scale(-1,1);ctx.drawImage(img,0,0,w,srcH,0,0,dw,dH);ctx.restore()}else ctx.drawImage(img,0,0,w,srcH,X,dy,dw,dH)}
function shadow(x,y,w){if(!Q.shadow)return;const X=Math.round(x-cx),Y=Math.round(y-cy),hw=Math.round(w/2);ctx.fillStyle='rgba(40,50,110,.28)';ctx.fillRect(X-hw,Y-1,hw*2,2);ctx.fillRect(X-hw+2,Y-2,hw*2-4,1);ctx.fillRect(X-hw+2,Y+1,hw*2-4,1)}
function pcircle(x,y,r,col,ry){ry=ry||1;const n=Math.min(Q.pc,Math.max(12,r*2|0));ctx.fillStyle=col;for(let i=0;i<n;i++){const a=i/n*6.283;ctx.fillRect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r*ry),1,1)}}
const chunks=new Map(),CH=240;
function getChunk(a,b){if(STG.chunk)return STG.chunk(a,b);const k=a*100003+b;let d=chunks.get(k);if(d)return d;const r=rngFrom(hash(a,b));d=[];const X=a*CH,Y=b*CH;
  if(!(a===0&&b===0)&&r()<.45)d.push({t:'house',v:r()*HOUSES.length|0,x:X+50+r()*(CH-100),y:Y+60+r()*(CH-70)});
  const nt=r()*3.4|0;for(let i=0;i<nt;i++)d.push({t:'tree',v:r()*TREES.length|0,x:X+r()*CH,y:Y+r()*CH});
  if(r()<.35)d.push({t:'lamp',x:X+r()*CH,y:Y+r()*CH});
  if(r()<.45){const px=X+r()*CH,py=Y+r()*CH,n=1+(r()*3|0);for(let i=0;i<n;i++)d.push({t:'pres',v:r()*PRESENTS.length|0,x:px+i*8-6,y:py+(i%2)*4})}
  if(r()<.3)d.push({t:'cane',x:X+r()*CH,y:Y+r()*CH});
  if(r()<.4){const fx=X+r()*CH,fy=Y+r()*CH,n=2+(r()*3|0);for(let i=0;i<n;i++)d.push({t:'fence',x:fx+i*29,y:fy})}
  for(let i=0;i<(r()*2|0)+1;i++)d.push({t:'bush',x:X+r()*CH,y:Y+r()*CH});
  for(let i=0;i<(r()*3|0);i++)d.push({t:'pile',x:X+r()*CH,y:Y+r()*CH});
  if(chunks.size>500)chunks.clear();chunks.set(k,d);return d}
const GX=new Float32Array(160),GY=new Float32Array(160),GA=new Float32Array(160),GI=new Array(160);let GN2=0;const LX=new Float32Array(260),LY=new Float32Array(260),LI=new Int32Array(260);let LN=0,sparks=[];
function glowPush(x,y,img,a){if(GN2<Q.glow){GX[GN2]=x;GY[GN2]=y;GI[GN2]=img;GA[GN2]=a;GN2++}}
function lightPush(x,y,i){if(LN<260){LX[LN]=x;LY[LN]=y;LI[LN]=i;LN++}}
const drawList=[],decList=[],PLR={pl:true,y:0},SLG={sl:true,y:0};
function drawDecor(o,T){const X=Math.round(o.x-cx),Y=Math.round(o.y-cy);
  if(o.t==='lava')return;
  if(o.t==='img'){const im=o.img;if(o.fire){for(let i=0;i<3;i++){ctx.fillStyle=i?'#ffd23f':'#ff5a1a';ctx.fillRect(X-3+Math.round(Math.random()*5),Y-im.height-1-Math.round(Math.random()*5),2,3)}glowPush(X,Y-im.height,GLOW_FIRE,.7)}ctx.drawImage(im,X-(im.width>>1),Y-im.height+2);if(o.candle&&Math.sin(T*9+o.x)>-.6){ctx.fillStyle='#ffe14a';ctx.fillRect(X+2,Y-im.height+10,1,2);glowPush(X+2,Y-im.height+10,GLOW_FIRE,.35)}else if(o.glow&&(G.D||0)>.3)glowPush(X,Y-4,GLOW_RED,.15);return}
  if(o.t==='house'){const h=HOUSES[o.v],ox=X-(h.w>>1),oy=Y-h.h,dk=(hash(o.x|0,o.y|0)%100)/100<(G.D||0)*.9;ctx.drawImage(h.img,ox,oy);
    if(dk){for(const[a,b]of h.glows){ctx.fillStyle='#14121e';ctx.fillRect(ox+a-5,oy+b-5,11,11)}const p=G.p,far=Math.hypot(o.x-p.x,o.y-h.h/2-p.y)>95*U;if(far&&((Math.floor(T/7)+o.v)%3===0)){const[a,b]=h.glows[(Math.floor(T/7)+o.v)%2];ctx.fillStyle='#cfd0dc';ctx.fillRect(ox+a-2,oy+b-3,4,6);ctx.fillRect(ox+a-1,oy+b-4,2,1);ctx.fillStyle='#000';ctx.fillRect(ox+a-1,oy+b-1,1,1);ctx.fillRect(ox+a+1,oy+b-1,1,1);ctx.fillRect(ox+a,oy+b+1,1,1)}}
    else{for(const[a,b]of h.glows)glowPush(ox+a,oy+b,GLOW_MED,.75+Math.sin(T*3+a)*.08);for(let i=0;i<h.lights.length;i++)lightPush(ox+h.lights[i][0],oy+h.lights[i][1],i)}
    if(Math.random()<.12&&G.smoke.length<160)G.smoke.push({x:o.x-(h.w>>1)+h.chim[0],y:o.y-h.h+h.chim[1],z:0,life:3,s:1})}
  else if(o.t==='tree'){const t=TREES[o.v],ox=X-(t.w>>1),oy=Y-t.h;ctx.drawImage(t.img,ox,oy);if((hash(o.x|0,o.y|0)%100)/100<(G.D||0)*.85)return;for(let i=0;i<t.lights.length;i++)lightPush(ox+t.lights[i][0],oy+t.lights[i][1],i+o.v);glowPush(ox+t.star[0],oy+t.star[1],GLOW_SM,1);sparks.push([ox+t.star[0],oy+t.star[1],o.v])}
  else if(o.t==='lamp'){ctx.drawImage(LAMP,X-5,Y-40);if(Math.random()<(G.D||0)*.25||(hash(o.x|0,o.y|0)%100)/100<(G.D||0)*.5)return;glowPush(X+.5,Y-33,GLOW_BIG,.85+Math.sin(T*7+o.x)*.04);glowPush(X+.5,Y-33,GLOW_SM,1)}
  else if(o.t==='pres'){const p=PRESENTS[o.v];ctx.drawImage(p,X-(p.width>>1),Y-p.height)}
  else if(o.t==='cane')ctx.drawImage(CANE,X-4,Y-20);
  else if(o.t==='bush')ctx.drawImage(BUSH,X-9,Y-11);
  else if(o.t==='pile')ctx.drawImage(SNOWPILE,X-8,Y-7);
  else if(o.t==='fence')ctx.drawImage(FENCE,X-15,Y-14)}
function lashPts(f,prog){const p=G.p,ox=p.x+f.dir*9-cx,oy=p.y-25+f.yo-cy,pts=[];const sw=-1.9+Math.min(1,prog*1.6)*2.3,ext=Math.min(1,prog*3)*(prog>.75?1-(prog-.75)*2:1),L=f.len*ext,n=Math.max(2,L/3|0);
  for(let i=0;i<=n;i++){const t=i/n,ang=sw-(t*t)*.9*(1-prog)+Math.sin(prog*20+t*6)*.05*t,dd=L*t;pts.push([ox+f.dir*Math.cos(ang)*dd,oy+Math.sin(ang)*dd*.75])}return pts}
function drawLash(f){if(f.delay>0)return;const prog=1-f.life/f.max,santa=G.char==='santa';
  for(let k=2;k>=1;k--){const pp=prog-k*.07;if(pp<=0)continue;const pts=lashPts(f,pp);ctx.globalAlpha=.2*(3-k)*(1-prog);ctx.fillStyle=f.evo?'#ffb040':'#ffffff';for(let i=0;i<pts.length;i+=2)ctx.fillRect(Math.round(pts[i][0]),Math.round(pts[i][1]),3,2)}
  ctx.globalAlpha=1;const pts=lashPts(f,prog);
  for(let i=0;i<pts.length;i++){const[x,y]=pts[i],xx=Math.round(x),Y=Math.round(y),odd=i%2;
    if(santa){ctx.fillStyle='#5a0a14';ctx.fillRect(xx-1,Y-1,4,4);ctx.fillStyle=odd?'#e0304a':'#fff';ctx.fillRect(xx,Y,3,2)}
    else if(f.evo){ctx.fillStyle='#3a0a04';ctx.fillRect(xx-1,Y-1,odd?5:3,odd?3:5);ctx.fillStyle=odd?'#ffd23f':'#ff7a1a';ctx.fillRect(xx,Y,odd?3:1,odd?1:3)}
    else{ctx.fillStyle='#1a1d24';ctx.fillRect(xx-1,Y-1,odd?5:3,odd?3:5);ctx.fillStyle=odd?'#dfe6ef':'#8d97a5';ctx.fillRect(xx,Y,odd?3:1,odd?1:3)}}
  if(f.evo){for(let i=0;i<pts.length;i+=8)glowPush(pts[i][0],pts[i][1],GLOW_FIRE,.22)}
  const e=pts[pts.length-1];if(pts.length>4){if(santa){ctx.fillStyle='#e0304a';ctx.fillRect(Math.round(e[0])-1,Math.round(e[1])-4,3,5);ctx.fillStyle='#fff';ctx.fillRect(Math.round(e[0])-1,Math.round(e[1])-3,3,1)}else ctx.drawImage(BALL,Math.round(e[0])-4,Math.round(e[1])-4)}}
function digits(n,x,y,crit,pop){const s=String(Math.round(n)),D=crit?DY:DW,sc=pop?2:1;let X=Math.round(x-s.length*2*sc);for(const ch of s){ctx.drawImage(D[ch],X,Math.round(y),5*sc,7*sc);X+=4*sc}}
function render(){
  const now=performance.now(),rdt=Math.min(.05,(now-rLast)/1000);rLast=now;
  const p=G.p,T=G.demo?now/1000:G.t;let sx=0,sy=0;const shk=G.shake*SET.shake;if(shk>0){sx=(Math.random()-.5)*shk;sy=(Math.random()-.5)*shk}
  if(G.demo){G.camX+=.3;G.camY+=.1;cx=Math.round(G.camX);cy=Math.round(G.camY)}else{cx=Math.round(p.x-W/2+sx);cy=Math.round(p.y-16-H/2+sy);G.camX=cx;G.camY=cy}
  const ox=((cx%GN)+GN)%GN,oy=((cy%GN)+GN)%GN;
  const GRD=STG.ground||GROUND;for(let y=-oy;y<H;y+=GN)for(let x=-ox;x<W;x+=GN)ctx.drawImage(GRD,x,y);
  ctx.fillStyle='#b9c4de';for(const f of G.feet){if(f.a<=0)continue;ctx.globalAlpha=Math.min(1,f.a);ctx.fillStyle=f.red?'#8a5a6a':'#b9c4de';ctx.fillRect(Math.round(f.x-cx),Math.round(f.y-cy),2,1);ctx.fillRect(Math.round(f.x-cx),Math.round(f.y-cy)+1,1,1)}ctx.globalAlpha=1;
  {const x0=Math.floor(cx/SCH),x1=Math.floor((cx+W)/SCH),y0=Math.floor(cy/SCH),y1=Math.floor((cy+H)/SCH);for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++){const s=STAIN.get(a*100003+b);if(s)ctx.drawImage(s,a*SCH-cx,b*SCH-cy)}}
  GN2=0;LN=0;sparks.length=0;drawStgUnder(T);if(!G.demo)drawShrine(T);
  if(!G.demo){ctx.font='8px Silkscreen,monospace';ctx.textAlign='center';for(const w of G.words){const a=Math.min(1,w.t,6-w.t)*.55;ctx.globalAlpha=Math.max(0,a);ctx.fillStyle='#5a0a14';ctx.fillText(w.txt,Math.round(w.x-cx),Math.round(w.y-cy));}ctx.globalAlpha=1}
  const c0=Math.floor((cx-50)/CH),c1=Math.floor((cx+W+50)/CH),r0=Math.floor((cy-20)/CH),r1=Math.floor((cy+H+70)/CH);const dec=decList;dec.length=0;
  for(let a=c0;a<=c1;a++)for(let b=r0;b<=r1;b++)for(const o of getChunk(a,b))dec.push(o);
  let fi2=0;for(const f of G.fx)if(f.k==='fire'){fi2++;for(let i=0;i<Q.fire;i++){const a=Math.random()*6.28,r=Math.random()*f.r;ctx.fillStyle=Math.random()<.5?'#ff7a1a':'#ffd23f';ctx.fillRect(Math.round(f.x+Math.cos(a)*r-cx),Math.round(f.y+Math.sin(a)*r*.7-cy),1,Math.random()<.5?3:1)}if(fi2%3===0)glowPush(f.x-cx,f.y-cy,GLOW_FIRE,.6)}
  for(const g of G.gems){const img=GEMS[g.v>=10?2:g.v>=3?1:0],X=Math.round(g.x-cx-3),Y=Math.round(g.y-cy-5-(g.z||0)+(Math.sin(g.ph*4)>0?-1:0));ctx.drawImage(img,X,Y);if(Math.floor(g.ph*3+g.x)%5===0){ctx.fillStyle='#fff';ctx.fillRect(X+3,Y-2,1,1);ctx.fillRect(X+2,Y-1,3,1)}}
  for(const z of G.zones)drawZone(z,T);
  for(const it of G.items){const img=it.k==='pie'?(G.char==='santa'?PIE:SCHNAPPS):it.k==='magnet'?MAGNET:it.k==='gold'?COIN:it.k==='bomb'?BOMBP:it.k==='freeze'?GLOBE:it.k==='page'?PAGEIMG:CHEST,bob=Math.sin(T*4+it.x)>0?-1:0;shadow(it.x,it.y,8);ctx.drawImage(img,Math.round(it.x-cx-img.width/2),Math.round(it.y-cy-img.height+bob-2));glowPush(it.x-cx,it.y-cy-4,it.k==='chest'||it.k==='gold'?GLOW_GOLD:GLOW_SM,it.k==='gold'?.4:.8)}
  for(const h of G.halves)if(!h.fly)drawHalf(h);
  for(const gh of G.ghosts){ctx.globalAlpha=gh.a;drawSpr({s:gh.fr.w,w:gh.fr.w},gh.x,gh.y,gh.face,false);ctx.globalAlpha=1}
  // y-sorted world: decor + entities
  drawPowerUnder(T);drawOutline(T);
  const list=drawList;list.length=0;for(const o of dec)list.push(o);
  for(const e of G.enemies)if(!e.dead&&e.x>cx-60&&e.x<cx+W+60&&e.y>cy-10&&e.y<cy+H+80)list.push(e);
  if(!G.demo){PLR.y=p.y;list.push(PLR)}for(const al of G.allies)list.push(al);if(G.sleigh&&G.sleigh.t>=2.2&&!G.sleigh.isK&&!G.sleigh.stg){SLG.y=G.sleigh.y1+8;list.push(SLG)}
  list.sort((a,b)=>a.y-b.y);
  for(const it of list){
    if(it.t){drawDecor(it,T);continue}
    if(it.pl){drawPlayer(T);continue}
    if(it.sl){const sl=G.sleigh;ctx.drawImage(SLEIGH,Math.round(sl.x1-cx-23),Math.round(sl.y1+8-cy-24));continue}
    if(it.isAl){shadow(it.x,it.y,14);const fr=SPR.krampus.walk[Math.floor(it.ph*16)%8];if(it.ghost){ctx.globalAlpha=.75;drawSpr({s:tintOf(fr,'#ff3a2a'),w:fr.w},it.x,it.y,it.vx>0?1:-1,false);ctx.globalAlpha=1;glowPush(it.x-cx,it.y-14-cy,GLOW_RED,.5)}else drawSpr(fr,it.x,it.y,it.vx>0?1:-1,false);continue}
    const e=it;if(e.boss&&e.st==='enter')continue;if(!e.prop)shadow(e.x,e.y,e.r*2+3);
    let fr;if(e.boss&&!e.moving)fr=e.fri[Math.floor(e.ph*5)%e.fri.length];else{const L=e.fr.length;fr=e.fr[((Math.floor(e.ph*(e.boss?9:e.mode===2?14:7)+Math.abs(e.x)*.01)%L)+L)%L]}
    if(e.elite||(e.boss&&e.phase>1)){const col=e.boss?'#ff2a3a':'#ffd23f';glowPush(e.x-cx,e.y-e.h/2-cy,e.boss?GLOW_RED:GLOW_GOLD,.5+Math.sin(T*8)*.15);const o=tintOf(fr,col),X=Math.round(e.x-cx-o.width/2),Y=Math.round(e.y-cy-o.height);ctx.save();if(e.face<0){ctx.translate(X+o.width,Y);ctx.scale(-1,1)}else ctx.translate(X,Y);for(const[ox,oy]of[[-1,0],[1,0],[0,-1],[0,1]])ctx.drawImage(o,ox,oy);ctx.restore()}
    const fl=e.flash>0||(e.explode&&e.mode===1&&Math.floor(T*16)%2),sq=e.sq>0?e.sq/.12:0,vis=e.sp>0?1-e.sp/.35:undefined;
    if(G.freezeT>0&&!e.prop){ctx.globalAlpha=1;drawSpr(fr,e.x,e.y,e.face,fl,1,1,vis);ctx.globalAlpha=.35;drawSpr({s:fr.w,w:fr.w},e.x,e.y,e.face,false);ctx.globalAlpha=1}
    else drawSpr(fr,e.x,e.y,e.face,fl,1+sq*.22,1-sq*.16,vis);
    if(e.mark>T){const mk=MARK;ctx.drawImage(mk,Math.round(e.x-cx-2),Math.round(e.y-e.h-cy-8+Math.sin(T*10)))}
    if(e.stun>0){const a=T*8;ctx.fillStyle='#ffd23f';for(let k=0;k<3;k++)ctx.fillRect(Math.round(e.x-cx+Math.cos(a+k*2.1)*6),Math.round(e.y-e.h-cy-2+Math.sin(a+k*2.1)*2),1,1)}
    if(e.slowT>0&&!e.boss){ctx.fillStyle='#9fdcff';ctx.fillRect(Math.round(e.x-cx-3),Math.round(e.y-cy-1),6,1)}
    if(e.charge&&e.mode===1){ctx.fillStyle='rgba(255,40,60,'+(.5+Math.sin(T*30)*.3)+')';for(let i=10;i<150*U;i+=6)ctx.fillRect(Math.round(e.x-cx+e.cdx*i),Math.round(e.y-8-cy+e.cdy*i),2,2)}
    if(e.sp>0&&Math.random()<.5)part('k',e.x+(Math.random()-.5)*10,e.y,1,(Math.random()-.5)*40,(Math.random()-.5)*10,40+Math.random()*40,'#ffffff',Math.random()<.3?2:1)}
  for(const h of G.halves)if(h.fly)drawHalf(h);
  drawRage(T);drawPowerOver(T);drawStgOver(T);
  for(let i=0;i<PN;i++){const q=PP[i];ctx.fillStyle=q.c;if(q.k==='v'){ctx.fillRect(Math.round(q.x-cx),Math.round(q.y-cy),1,1);continue}ctx.fillRect(Math.round(q.x-cx),Math.round(q.y-q.z-cy),q.s,q.s)}
  // smoke
  for(const s of G.smoke){s.life-=rdt;s.z+=rdt*14;s.x+=rdt*(5+Math.sin(s.z*.2)*4);s.s=1+(3-s.life)*.8;ctx.globalAlpha=Math.max(0,s.life/3)*(s.dark?.7:.5);ctx.fillStyle=s.dark?'#2a2030':'#c8cfe0';const S=Math.round(s.s);ctx.fillRect(Math.round(s.x-cx-S/2),Math.round(s.y-s.z-cy-S/2),S,S)}
  ctx.globalAlpha=1;G.smoke=G.smoke.filter(s=>s.life>0);
  const santa=G.char==='santa';
  for(const w of G.weapons)if(w.id==='orbit')for(const[bx,by,i]of w.balls){const X=bx-cx,Y=by-cy;ctx.fillStyle=santa?'#f2b632':'#7d8794';const px=p.x-cx,py=p.y-13-cy;for(let t=.2;t<.9;t+=.12)ctx.fillRect(Math.round(px+(X-px)*t),Math.round(py+(Y-py)*t),1,1);const img=santa?COIN:BALL,big=w.evo?2:1;ctx.drawImage(img,Math.round(X-img.width*big/2),Math.round(Y-img.height*big/2),img.width*big,img.height*big);if(w.evo)glowPush(X,Y,santa?GLOW_GOLD:GLOW_RED,.35)}
  for(const f of G.fx){if(f.op){drawOpFx(f,T);continue}
    if(f.k==='lash')drawLash(f);
    else if(f.k==='vortex'){const a=Math.min(1,f.life/.3,(f.max-f.life)/.2+.2),X=p.x-cx,Y=p.y-10-cy;ctx.globalAlpha=a;
      for(let ring=0;ring<3;ring++){const r=f.r*(1-ring*.3),n=Math.min(70,Math.max(12,r*.9|0));for(let i=0;i<n;i++){if((i+ring)%3===0)continue;const an=i/n*6.283+f.ang*(ring%2?-1:1)*(1+ring*.3);ctx.fillStyle=santa?(ring?'#ffd23f':'#fff3a0'):(ring?'#7b3fbf':'#c39aff');ctx.fillRect(Math.round(X+Math.cos(an)*r),Math.round(Y+Math.sin(an)*r*.8),2,ring?1:2)}}
      ctx.globalAlpha=1;glowPush(X,Y,santa?GLOW_GOLD:GLOW_RED,.35*a)}
    else if(f.k==='ring'){const r=f.R*Math.min(1,f.t/f.dur),a=1-Math.max(0,(f.t-f.dur*.5)/(f.dur*.65));ctx.globalAlpha=Math.max(0,a);pcircle(f.x-cx,f.y-cy,r,santa?'#ffd23f':'#ff5a3a',.8);pcircle(f.x-cx,f.y-cy,r-2,santa?'#f2b632':'#a01a2a',.8);ctx.globalAlpha=1}
    else if(f.k==='bolt'){const k=f.life/f.max,X=Math.round(f.x-cx),Yb=Math.round(f.y-cy);ctx.globalAlpha=k;ctx.fillStyle='#ffffff';let x=X;for(let y=Yb-120;y<Yb-6;y+=4){const nx=X+(Math.random()-.5)*8;ctx.fillRect(Math.min(x,nx),y,Math.abs(nx-x)+2,4);x=nx}ctx.fillStyle='#ff3a4a';ctx.fillRect(X-1,Yb-120,1,114);ctx.globalAlpha=1;glowPush(X,Yb-20,GLOW_RED,k)}
    else if(f.k==='boom'){const k=1-f.life/f.max,r=f.r*(.4+k*.6);ctx.globalAlpha=1-k;pcircle(f.x-cx,f.y-cy,r,'#ffd23f',.75);pcircle(f.x-cx,f.y-cy,r-2,'#ff7a1a',.75);if(k<.3){ctx.fillStyle='#fff3a0';ctx.beginPath();ctx.ellipse(Math.round(f.x-cx),Math.round(f.y-cy),r*.6,r*.45,0,0,6.29);ctx.fill()}ctx.globalAlpha=1;glowPush(f.x-cx,f.y-cy,GLOW_FIRE,1-k)}}
  for(const pr of G.proj){
    if(pr.k==='rod'){const c=Math.cos(pr.a),s=Math.sin(pr.a),X=pr.x-cx,Y=pr.y-cy;
      for(let i=-6;i<=6;i++){ctx.fillStyle=santa?(i>3?'#fff':'#9fdcff'):(i%3===0?'#4a2e1c':'#8a5e36');ctx.fillRect(Math.round(X+c*i),Math.round(Y+s*i),1,1)}
      if(!santa){ctx.fillStyle='#4a2e1c';for(const q of[-3,0,3]){ctx.fillRect(Math.round(X+c*q-s*2),Math.round(Y+s*q+c*2),1,1);ctx.fillRect(Math.round(X+c*(q-1)+s*2),Math.round(Y+s*(q-1)-c*2),1,1)}}
      else{ctx.fillStyle='#fff';ctx.fillRect(Math.round(X+c*6),Math.round(Y+s*6),1,1)}}
    else if(pr.k==='shard'){ctx.save();ctx.translate(Math.round(pr.x-cx),Math.round(pr.y-cy));ctx.rotate(pr.a);ctx.drawImage(SHARD,-4,-2);ctx.restore()}
    else if(pr.k==='log'){shadow(pr.x,pr.y,14*pr.sz);ctx.save();ctx.translate(Math.round(pr.x-cx),Math.round(pr.y-cy-5));ctx.rotate(Math.round(pr.life*10)*Math.PI/4);const s2=pr.bounce?2:pr.sz>1.2?1.5:1;ctx.drawImage(YULELOG,-8*s2,-4.5*s2,16*s2,9*s2);ctx.restore();glowPush(pr.x-cx,pr.y-cy-4,GLOW_FIRE,pr.bounce?.9:.4)}
    else if(pr.k==='candy'){ctx.save();ctx.translate(Math.round(pr.x-cx),Math.round(pr.y-cy));ctx.rotate(Math.round(pr.t*24)*Math.PI/4);const s2=pr.sz>=2?2:pr.sz>1.2?1.4:1;ctx.drawImage(CANEB,-5.5*s2,-5.5*s2,11*s2,11*s2);ctx.restore()}
    else if(pr.k==='bomb'){shadow(pr.x,pr.y,6);const img=santa?GOLDBAG:COAL;ctx.save();ctx.translate(Math.round(pr.x-cx),Math.round(pr.y-pr.z-cy));ctx.rotate(Math.round(pr.t*12)*Math.PI/2);ctx.drawImage(img,-(img.width>>1),-(img.height>>1));ctx.restore();if(!santa&&Math.random()<.6)part('f',pr.x,pr.y,pr.z,(Math.random()-.5)*10,(Math.random()-.5)*10,0,'#ff7a1a',1)}}
  for(const q of G.eproj){const X=Math.round(q.x-cx),Y=Math.round(q.y-cy);ctx.fillStyle='rgba(255,30,50,'+(.45+Math.sin(T*20)*.2)+')';ctx.fillRect(X-5,Y-5,10,1);ctx.fillRect(X-5,Y+5,10,1);ctx.fillRect(X-5,Y-5,1,10);ctx.fillRect(X+5,Y-5,1,11);
    if(q.k==='spear'){const c=Math.cos(q.a),sn=Math.sin(q.a);for(let i=-9;i<=9;i++){ctx.fillStyle=(i+20)%4<2?'#e0304a':'#fff';ctx.fillRect(Math.round(q.x-cx+c*i),Math.round(q.y-cy+sn*i),2,2)}continue}
    if(q.k==='snowball'){ctx.fillStyle='#1c2236';ctx.fillRect(X-3,Y-3,6,6);ctx.fillStyle='#f4f6fb';ctx.fillRect(X-2,Y-2,4,4);continue}
    if(q.k==='cork'){ctx.fillStyle='#1a0e06';ctx.fillRect(X-2,Y-2,5,4);ctx.fillStyle='#c89a64';ctx.fillRect(X-1,Y-1,3,2);continue}
    if(q.k==='chainb'){ctx.fillStyle='#1a0606';ctx.fillRect(X-3,Y-2,7,5);ctx.fillStyle=Math.sin(q.life*30)>0?'#ff7a1a':'#8a8a9a';ctx.fillRect(X-2,Y-1,5,3);glowPush(X,Y,GLOW_FIRE,.3);continue}
    if(q.k==='hex'){ctx.fillStyle='#1a3a10';ctx.fillRect(X-3,Y-3,7,7);ctx.fillStyle='#7aff4a';ctx.fillRect(X-2,Y-2,5,5);ctx.fillStyle='#fff';ctx.fillRect(X-1,Y-1,1,1);ctx.fillRect(X+1,Y-1,1,1);glowPush(X,Y,GLOW_GOLD,.25);continue}
    if(q.k==='present'){const img=PRESENTS[q.pi||0];ctx.drawImage(img,X-(img.width>>1),Y-(img.height>>1));continue}
    if(q.k==='dart'){const c=Math.cos(q.a),sn=Math.sin(q.a),X=q.x-cx,Y=q.y-cy;for(let i=-4;i<=4;i++){ctx.fillStyle=santa?(i>2?'#fff':'#4affea'):((i+4)%3?'#e0304a':'#fff');ctx.fillRect(Math.round(X+c*i),Math.round(Y+sn*i),1,1)}ctx.fillStyle='#1a0f14';ctx.fillRect(Math.round(X+c*5),Math.round(Y+sn*5),1,1);continue}const img=q.k==='coal'||santa?COAL:COIN;ctx.save();ctx.translate(Math.round(q.x-cx),Math.round(q.y-cy));ctx.rotate(Math.round(q.life*8)*Math.PI/2);ctx.drawImage(img,-(img.width>>1),-(img.height>>1));ctx.restore();glowPush(q.x-cx,q.y-cy,santa?GLOW_FIRE:GLOW_GOLD,.45)}
  // night
  ctx.globalCompositeOperation='multiply';ctx.fillStyle=G.freezeT>0?'#8ab8ff':G.stare>0?'#8a7a86':G.boss&&!G.boss.dead?(G.boss.phase===3?'#b07a8a':'#9a90d0'):STG.night?mixC(STG.night[0],STG.night[1],G.D||0):mixC('#a8b4ea','#5c6090',G.D||0);ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';
  if(!G.demo)ctx.drawImage(GLOW_PLAYER,Math.round(p.x-cx-150),Math.round(p.y-16-cy-150));
  for(let i=0;i<GN2;i++){const img=GI[i];ctx.globalAlpha=Math.max(0,Math.min(1,GA[i]));ctx.drawImage(img,Math.round(GX[i]-img.width/2),Math.round(GY[i]-img.height/2))}
  const blink=Math.floor(T*2.5);
  for(let li=0;li<LN;li++){const x=LX[li],y=LY[li],i=LI[li];const on=((i*7+blink)%5)!==0,col=LCOL[(i+blink)%4];if(!on)continue;ctx.globalAlpha=.35;ctx.fillStyle=col;ctx.fillRect(x-1,y-1,3,3);ctx.globalAlpha=1;ctx.fillRect(x,y,1,1)}
  for(const[x,y,v]of sparks){const s=(Math.sin(T*3+v)*.5+.5)*3|0;ctx.fillStyle='#fff6c0';ctx.globalAlpha=.8;ctx.fillRect(Math.round(x)-s-1,Math.round(y),s*2+2,1);ctx.fillRect(Math.round(x),Math.round(y)-s-1,1,s*2+2)}
  if(G.boss&&!G.boss.dead){ctx.globalAlpha=.6;ctx.drawImage(GLOW_RED,Math.round(G.boss.x-cx-45),Math.round(G.boss.y-30-cy-45))}
  if(G.lvlFx>0){const a=G.lvlFx;ctx.globalAlpha=a*.8;ctx.drawImage(GLOW_GOLD,Math.round(p.x-cx-30),Math.round(p.y-16-cy-30));ctx.fillStyle='#ffd23f';const bw=Math.round(14*a)+2;ctx.globalAlpha=a*.35;ctx.fillRect(Math.round(p.x-cx-bw/2),0,bw,Math.round(p.y-cy));ctx.globalAlpha=a;pcircle(p.x-cx,p.y-12-cy,(1-a)*70+10,'#ffd23f',.8);G.lvlFx=Math.max(0,G.lvlFx-rdt*1.6)}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  ctx.drawImage(VIG,0,0);if(!G.demo&&G.blackT>0){const k=Math.min(1,G.blackT,14-G.blackT);ctx.globalAlpha=k;ctx.drawImage(VIGD,0,0);ctx.drawImage(VIGD,0,0);ctx.globalAlpha=k*.35;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;ctx.fillStyle='#ff1a2a';for(const e of G.enemies){if(e.dead||e.boss||e.prop)continue;const X=Math.round(e.x-cx),Y=Math.round(e.y-e.h*.68-cy);if(X<0||Y<0||X>W||Y>H)continue;ctx.fillRect(X-1,Y,1,1);ctx.fillRect(X+2,Y,1,1)}}if(!G.demo&&G.D>0){ctx.globalAlpha=Math.min(.85,G.D*.85+(G.stare>0?.25:0));ctx.drawImage(VIGD,0,0);ctx.globalAlpha=1}
  if(!G.demo&&G.watcher){const w=G.watcher,a=Math.min(1,w.t*1.5)*(w.t>6?7-w.t:1)*.9;ctx.globalAlpha=Math.max(0,a);ctx.drawImage(WATCHER,Math.round(w.x-cx-8),Math.round(w.y-cy-52));ctx.fillStyle='#e8e8f0';ctx.fillRect(Math.round(w.x-cx-2),Math.round(w.y-cy-42),1,1);ctx.fillRect(Math.round(w.x-cx+1),Math.round(w.y-cy-42),1,1);ctx.globalAlpha=1}
  if(!G.demo&&G.stare>0){ctx.fillStyle='#ff1a2a';for(const e of G.enemies){if(e.dead||e.boss)continue;const X=Math.round(e.x-cx),Y=Math.round(e.y-e.h*.68-cy);if(X<0||Y<0||X>W||Y>H)continue;ctx.fillRect(X+(e.face>0?1:-2),Y,1,1);ctx.fillRect(X+(e.face>0?3:0),Y,1,1)}}
  if(!G.demo&&G.face>0&&scare==='full'){const fr=SPR.krampusBoss.idle[0].s,sc2=H*1.3/fr.height;ctx.globalAlpha=.42;ctx.drawImage(fr,Math.round(W/2-fr.width*sc2/2),Math.round(H*.05),Math.round(fr.width*sc2),Math.round(fr.height*sc2));ctx.globalAlpha=1}if(!G.demo&&G.p.hp/G.p.maxHp<.3){ctx.globalAlpha=.35+Math.sin(T*6)*.2;ctx.drawImage(VIGR,0,0);ctx.globalAlpha=1}
  // snow (3 depths)
  const fN=Math.floor(flakes.length*Q.flakes*(G.demo?.5:G.blizzT>0?1:.35+.45*(G.D||0))),wind=G.blizzT>0?-2.2:-.1,fsp=G.blizzT>0?1.8:1;
  for(let fi=0;fi<fN;fi++){const f=flakes[fi];f.y+=f.sp*rdt*(f.s>1?1.4:1)*fsp;f.dr+=rdt;f.x+=(Math.sin(f.dr+f.y*.01)*.25+wind)*f.s;if(f.y>H)f.y-=H+2;if(f.x<0)f.x+=W;if(f.x>W)f.x-=W;ctx.globalAlpha=f.s>1?.95:.55;ctx.fillStyle=STG.snow||'#fff';ctx.fillRect(Math.round(f.x),Math.round(f.y),f.s,f.s)}ctx.globalAlpha=1;
  if(!G.demo&&G.dead){const k=Math.min(1,G.dieT/1.2);ctx.globalCompositeOperation='multiply';ctx.globalAlpha=k*.7;ctx.fillStyle='#a01020';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=k*.5;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
    const bh=Math.round(Math.min(1,G.dieT/.5)*H*.11);ctx.fillStyle='#000';ctx.fillRect(0,0,W,bh);ctx.fillRect(0,H-bh,W,bh);drawPlayer(T,true)}
  if(!G.demo&&G.mode==='intro'){const t=G.introT,r=t<.3?0:Math.pow(Math.min(1,(t-.3)/1.6),2)*Math.hypot(W,H),X=Math.round(p.x-cx),Y=Math.round(p.y-16-cy);
    ctx.fillStyle='#05040a';ctx.beginPath();ctx.rect(0,0,W,H);if(r>0)ctx.arc(X,Y,r,0,Math.PI*2,true);ctx.fill('evenodd');
    if(t>1.1&&t<2.2){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.sin((t-1.1)/1.1*Math.PI);ctx.drawImage(GLOW_RED,X-45,Y-55);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}
  if(G.rageT>0){ctx.globalAlpha=.45+Math.sin(T*12)*.15;ctx.drawImage(VIGR,0,0);ctx.globalAlpha=1}if(G.frenzy&&!(G.rageT>0)){ctx.globalAlpha=.18+Math.sin(T*8)*.08;ctx.drawImage(VIGR,0,0);ctx.globalAlpha=1}
  if(G.redF>0){ctx.globalAlpha=G.redF;ctx.fillStyle='#ff1a2a';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;G.redF-=rdt}
  if(G.flash>0){ctx.globalAlpha=Math.min(1,G.flash);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;G.flash-=rdt*2.2}
  if(G.demo)return;
  if(G.sleigh&&G.sleigh.t<2.2&&!G.sleigh.stg){const sl=G.sleigh,k=Math.min(1,sl.t/2.2),e2=1-Math.pow(1-k,2),X=sl.x0+(sl.x1-sl.x0)*e2,Yg=sl.y0+(sl.y1-sl.y0)*e2,alt=(1-e2)*140;
    const sw=Math.round(6+k*30);ctx.fillStyle='rgba(10,10,30,'+(.15+k*.35)+')';ctx.fillRect(Math.round(X-cx-sw/2),Math.round(Yg+8-cy),sw,3);
    if(sl.isK){if(k>.6){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=k;ctx.drawImage(GLOW_FIRE,Math.round(sl.x1-cx-40),Math.round(sl.y1-cy-40));ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';for(let i=0;i<3;i++)part('f',sl.x1+(Math.random()-.5)*30,sl.y1,2,(Math.random()-.5)*30,(Math.random()-.5)*20,80+Math.random()*60,Math.random()<.5?'#ff3a1a':'#ffd23f',2)}}
    else{const sx2=Math.round(X-cx-23),sy2=Math.round(Yg-alt-cy-16);ctx.drawImage(SLEIGH,sx2,sy2);for(let i=0;i<3;i++){const fr=SPR.deerRun[Math.floor(T*12+i)%4].s;ctx.drawImage(fr,sx2+40+i*24,sy2-6-i*3)}if(Math.random()<.6)part('k',X-20,Yg,alt+10,-30,0,-10,'#fff3a0',1)}}
  for(const a of G.arrows){const blink=Math.floor(T*8)%2;if(!blink)continue;const X=a.left?4:W-14,Y=Math.round(a.y-cy);ctx.fillStyle='#ff2a3a';for(let i=0;i<5;i++){const w2=a.left?i:4-i;ctx.fillRect(X+(a.left?i*2:i*2),Y-w2,2,w2*2+1)}}
  const bx=Math.round(p.x-cx-10),by=Math.round(p.y-cy+4);ctx.fillStyle='#1a0f14';ctx.fillRect(bx-1,by-1,22,4);ctx.fillStyle='#4a0a14';ctx.fillRect(bx,by,20,2);ctx.fillStyle=p.hp/p.maxHp<.3&&Math.floor(T*6)%2?'#ff8a9a':'#e0304a';ctx.fillRect(bx,by,Math.round(20*p.hp/p.maxHp),2);if((p.dcd||0)>0){ctx.fillStyle='#1a0f14';ctx.fillRect(bx-1,by+3,22,3);ctx.fillStyle='#5ab8ff';ctx.fillRect(bx,by+4,Math.round(20*(1-p.dcd/1.3)),1)}
  for(const n of G.nums){ctx.globalAlpha=Math.min(1,n.life*3);digits(n.v,n.x-cx,n.y-cy,n.crit,n.pop>0&&n.crit)}ctx.globalAlpha=1;
  for(const e of G.enemies)if((e.mini||e.elite)&&!e.dead){const X=Math.round(e.x-cx-12),Y=Math.round(e.y-cy+4);ctx.fillStyle='#1a0f14';ctx.fillRect(X-1,Y-1,26,4);ctx.fillStyle=e.elite?'#ffd23f':'#7b3fbf';ctx.fillRect(X,Y,Math.round(24*e.hp/e.maxHp),2)}
  if(joy.on){const s=DPR/SC,X=joy.sx*s,Y=joy.sy*s,KX=joy.x*s,KY=joy.y*s,R=55*s;ctx.globalAlpha=.5;pcircle(X,Y,R,'#fff');pcircle(X,Y,R-1,'#1a0f14');ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(Math.round(KX-6),Math.round(KY-6),12,12);ctx.fillStyle='#fff';ctx.fillRect(Math.round(KX-4),Math.round(KY-4),8,8);ctx.globalAlpha=1}
}
function tintOf(fr,col){const k='t'+col;if(fr[k])return fr[k];const c=cnv(fr.s.width,fr.s.height),x=c.getContext('2d');x.drawImage(fr.s,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);fr[k]=c;return c}
function drawZone(z,T){if(z.k==='press'||z.k==='icicle'){drawStgZone(z,T);return}const k=Math.min(1,z.t/Math.max(.01,z.warn)),pulse=.35+Math.sin(T*24)*.2;
  if(z.k==='circle'){const X=z.x-cx,Y=z.y-cy;ctx.globalAlpha=.18+k*.25;ctx.fillStyle='#ff2030';ctx.beginPath();ctx.ellipse(Math.round(X),Math.round(Y),z.r,z.r*.7,0,0,6.29);ctx.fill();ctx.globalAlpha=1;pcircle(X,Y,z.r,'#ff4050',.7);pcircle(X,Y,z.r*k,'#ffd23f',.7);
    const img=G.boss&&G.boss.isK?COAL:PRESENTS[z.pi||0];ctx.drawImage(img,Math.round(X-img.width/2),Math.round(Y-img.height-(1-k)*160))}
  else if(z.k==='line'){const dx=z.x2-z.x1,dy=z.y2-z.y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;ctx.fillStyle='rgba(255,30,50,'+(z.spear?pulse:.3+k*.4)+')';for(let i=0;i<L;i+=4){const px=Math.round(z.x1-cx+ux*i),py=Math.round(z.y1-cy+uy*i);if(px<-4||py<-4||px>W+4||py>H+4)continue;ctx.fillRect(px-1,py-1,z.spear?2:3,z.spear?2:3)}}
  else if(z.k==='smoke'){const X=z.x-cx,Y=z.y-cy,a=z.t<z.warn?k*.4:.55;ctx.globalAlpha=a;ctx.fillStyle='#140c18';ctx.beginPath();ctx.ellipse(Math.round(X),Math.round(Y),z.r,z.r*.75,0,0,6.29);ctx.fill();ctx.globalAlpha=1;if(z.t<z.warn)pcircle(X,Y,z.r,'#ff4050',.75)}}
function drawPlayer(T,over){const p=G.p,S=SPR[G.char];
  if(G.dead){const k=Math.min(1,G.dieT/.5),X=Math.round(p.x-cx),Y=Math.round(p.y-cy),img=S.walk[0].s;if(!over)return;
    ctx.save();ctx.translate(X,Y);ctx.rotate(-p.face*k*Math.PI/2);if(p.face<0)ctx.scale(-1,1);ctx.drawImage(G.dieT<.3?S.walk[0].w:img,-img.width/2|0,-img.height);ctx.restore();return}
  shadow(p.x,p.y,14);let fr;if(p.atk>0)fr=S.atk[0];else if(p.moving)fr=S.walk[Math.floor(p.anim)%8];else fr=S.idle[Math.floor(T*5)%4];
  const hit=p.flash>0;let vis;if(G.mode==='intro')vis=Math.max(.02,Math.min(1,(G.introT-1.1)/.7));
  if(p.hurt>0&&!hit&&Math.floor(T*20)%2)ctx.globalAlpha=.55;
  const rs=G.rageT>0?2:1;drawSpr(hit?{s:fr.r,w:fr.r}:fr,p.x,p.y,p.atk>0?(p.atkDir||p.face):p.face,false,(hit?1.15:1)*rs,(hit?.88:1)*rs,vis);ctx.globalAlpha=1}
function krampuslauf(){const p=G.p;sfx('chains');sfx('bell');for(let i=0;i<8;i++)G.allies.push({isAl:true,x:G.camX-40-i*22-Math.random()*20,y:p.y-80+i*22+(Math.random()-.5)*10,vx:(200+Math.random()*40)*U,ph:Math.random()})}
function drawHalf(h){const sx=h.sx||0,sw=h.sw||h.img.width,X=Math.round(h.x-cx),Y=Math.round(h.y-h.z-cy),w=sw*h.sc,hh=h.sh*h.sc;
  ctx.save();ctx.globalAlpha=Math.min(1,h.life);ctx.translate(X,Y-(h.fly?0:hh/2));ctx.rotate(h.rot);ctx.drawImage(h.img,sx,h.sy,sw,h.sh,-w/2|0,-hh/2|0,w,hh);ctx.restore()}


