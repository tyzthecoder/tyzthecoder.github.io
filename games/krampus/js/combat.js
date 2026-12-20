'use strict';
// ================= pools (particles, decals) =================
const PMAX=800,PP=[];let PN=0;for(let i=0;i<PMAX;i++)PP.push({k:'',x:0,y:0,z:0,vx:0,vy:0,vz:0,c:'',s:1,life:0});
function part(k,x,y,z,vx,vy,vz,c,s){if(PN>=Q.parts)return;if(PN>Q.parts*.5&&k!=='f'&&Math.random()<PN/PMAX)return;if(SET.gore==='reduced'&&(k==='b'||k==='g'||k==='s')&&Math.random()<.65)return;const q=PP[PN++];q.k=k;q.x=x;q.y=y;q.z=z;q.vx=vx;q.vy=vy;q.vz=vz;q.c=c;q.s=s;q.life=3}
// blood stains are painted straight onto cached 256px ground tiles, so thousands of them cost nothing per frame
const STAIN=new Map(),SCH=256;
function stainCv(cx,cy){const k=cx*100003+cy;let c=STAIN.get(k);if(!c){c=cnv(SCH,SCH);c.cx=cx;c.cy=cy;c.g=c.getContext('2d');STAIN.set(k,c);if(STAIN.size>40)STAIN.delete(STAIN.keys().next().value)}return c}
function addDecal(x,y,col,s){const cx=Math.floor(x/SCH),cy=Math.floor(y/SCH),c=stainCv(cx,cy);c.g.fillStyle=col;c.g.fillRect(Math.floor(x-cx*SCH),Math.floor(y-cy*SCH),s,s)}
function fadeStains(){const a=SET.gore==='reduced'?.2:.09;for(const c of STAIN.values()){c.g.globalCompositeOperation='destination-out';c.g.fillStyle='rgba(0,0,0,'+a+')';c.g.fillRect(0,0,SCH,SCH);c.g.globalCompositeOperation='source-over'}}
function resetPools(){PN=0;STAIN.clear()}
function partsUpdate(dt,simple){const p=G.p;
  for(let i=0;i<PN;i++){const q=PP[i];q.x+=q.vx*dt;q.y+=q.vy*dt;
    if(q.k==='v'){q.x+=(p.x-q.x)*dt*3;q.y+=(p.y-6-q.y)*dt*3;q.life-=dt*2.5}
    else{q.z+=q.vz*dt;q.vz-=330*dt;if(q.z<=0){q.life=0;if(!simple){if(q.k==='b'||q.k==='g'){addDecal(q.x,q.y,q.c,q.s);if(q.k==='g')addDecal(q.x+1,q.y+1,'#7a0a1a',1)}else if(q.k==='s'){for(let j=0;j<7;j++)addDecal(q.x+j,q.y+Math.round(Math.sin(j*1.3+q.x)),'#d0607a',1)}}}}
    if(q.life<=0){PP[i]=PP[--PN];PP[PN]=q;i--}}}

// ================= spatial grid =================
const CS=24,grid=new Map(),gPool=[];let gUsed=0;
function gridBuild(){grid.clear();gUsed=0;for(const e of G.enemies){if(e.dead)continue;const key=Math.floor(e.x/CS)*65536+Math.floor(e.y/CS);let a=grid.get(key);if(!a){a=gPool[gUsed]||(gPool[gUsed]=[]);gUsed++;a.length=0;grid.set(key,a)}a.push(e)}}
function gridQuery(x,y,r,fn){const x0=Math.floor((x-r)/CS),x1=Math.floor((x+r)/CS),y0=Math.floor((y-r)/CS),y1=Math.floor((y+r)/CS);
  for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const a=grid.get(gx*65536+gy);if(!a)continue;for(let i=0;i<a.length;i++){const e=a[i];if(!e.dead)fn(e)}}}
function enemiesNear(x,y,r){const o=[];gridQuery(x,y+8,r+16,e=>{const dx=e.x-x,dy=e.y-y;if(dx*dx+dy*dy<r*r)o.push(e)});return o}

// ================= weapons =================
const ev=w=>w.evo?1.7:1;
function wLash(w,dt){if(w.evo)return evoLash(w,dt);w.t-=dt;if(w.t>0)return;const L=w.lvl,p=G.p,S=G.st;w.t=1.3*(L>=6?.8:1)*S.cd;
  const dmg=(14+(L>=3?8:0)+(L>=5?8:0)+(L>=8?12:0))*S.might*ev(w),len=50*U*(L>=4?1.3:1)*S.area*(w.evo?1.15:1),hh=10*U*(L>=4?1.3:1)*S.area;
  const sides=L>=2?[p.face,-p.face]:[p.face],reps=1+(L>=7?1:0)+(w.evo?1:0)+S.amount;let k=0;
  for(let r=0;r<reps;r++)for(const s of sides){G.fx.push({k:'lash',src:'lash',dir:s,delay:k*.1,life:.26,max:.26,len,hh,dmg,done:false,evo:w.evo,yo:r===0?0:(r%2?-7:7),kb:L>=5?170:110,stun:L>=8?.4:0});k++}}
function wOrbit(w,dt){const L=w.lvl,p=G.p,S=G.st,n=2+(L>=2)+(L>=5)+(L>=7)+(w.evo?2:0)+S.amount,rad=32*U*(L>=4?1.25:1)*S.area*(w.evo?1.2:1),dmg=(9+(L>=3?5:0)+(L>=6?6:0))*S.might*ev(w),hcd=L>=8?.22:.45;
  w.ang+=dt*2.7*(L>=4?1.3:1);w.balls.length=0;if(w.evo){const n2=n+2,r2=rad*1.6;for(let i=0;i<n2;i++){const a=-w.ang*1.25+i*Math.PI*2/n2,bx=p.x+Math.cos(a)*r2,by=p.y-13+Math.sin(a)*r2*.8;w.balls.push([bx,by,i,1]);gridQuery(bx,by+8,26,e=>{const dx=e.x-bx,dy=(e.y-e.h/2)-by,rr=e.r+7;if(dx*dx+dy*dy<rr*rr){e.hc=e.hc||{};if((e.hc.o2||0)<G.t){e.hc.o2=G.t+hcd;dmgEnemy(e,dmg*1.2,dx,dy,140,'orbit');part('b',e.x,e.y,8,dx*3,dy*3,60,'#c8102e',2)}}})}}
  for(let i=0;i<n;i++){const a=w.ang+i*Math.PI*2/n,bx=p.x+Math.cos(a)*rad,by=p.y-13+Math.sin(a)*rad*.8;w.balls.push([bx,by,i]);
    gridQuery(bx,by+8,24,e=>{const dx=e.x-bx,dy=(e.y-e.h/2)-by,rr=e.r+5;if(dx*dx+dy*dy<rr*rr){e.hc=e.hc||{};if((e.hc.o||0)<G.t){e.hc.o=G.t+hcd;dmgEnemy(e,dmg,dx,dy,70,'orbit');sfx('clack')}}})}}
function nearest(n){const p=G.p;return G.enemies.filter(e=>!e.dead&&!e.prop&&Math.abs(e.x-p.x)<W*.6&&Math.abs(e.y-p.y)<H*.6).sort((a,b)=>((a.x-p.x)**2+(a.y-p.y)**2)-((b.x-p.x)**2+(b.y-p.y)**2)).slice(0,n)}
function wRods(w,dt){if(w.evo)evoRain(w,dt,true);w.t-=dt;if(w.t>0)return;const L=w.lvl,p=G.p,S=G.st;w.t=1.15*(L>=6?.75:1)*S.cd;const n=1+(L>=2)+(L>=5)+(L>=7)+S.amount,tg=nearest(n);
  for(let i=0;i<n;i++){const t=tg[i%Math.max(1,tg.length)];let a=t?Math.atan2(t.y-t.h/2-(p.y-14),t.x-p.x):(p.face>0?0:Math.PI);if(i>=tg.length)a+=(Math.random()-.5)*.7;
    G.proj.push({k:'rod',src:'rods',x:p.x,y:p.y-14,vx:Math.cos(a)*210*U,vy:Math.sin(a)*210*U,a,life:1.3,pierce:(w.evo||L>=8)?99:L>=4?3:1,dmg:(12+(L>=3?6:0)+(L>=8?8:0))*S.might*ev(w),hit:new Set(),gold:w.evo})}sfx('throw')}
function wBombs(w,dt){if(w.evo)evoRain(w,dt,false);w.t-=dt;if(w.t>0)return;const L=w.lvl,p=G.p,S=G.st;w.t=2.6*(L>=7?.8:1)*S.cd;const n=1+(L>=2)+(L>=6)+S.amount;
  const vis=G.enemies.filter(e=>!e.dead&&!e.prop&&Math.abs(e.x-p.x)<W/2-10&&Math.abs(e.y-p.y)<H/2-10);
  for(let i=0;i<n;i++){const t=vis.length?vis[Math.random()*vis.length|0]:null,tx=t?t.x:p.x+(Math.random()-.5)*160,ty=t?t.y:p.y+(Math.random()-.5)*120;
    G.proj.push({k:'bomb',src:'bombs',sx:p.x,sy:p.y-16,tx,ty,x:p.x,y:p.y,z:10,t:0,dur:.5+i*.08,rad:22*U*(L>=3?1.25:1)*(L>=8?1.25:1)*S.area*(w.evo?1.3:1),dmg:(22+(L>=5?12:0)+(L>=8?12:0))*S.might*ev(w),fire:L>=4||w.evo,pi:Math.random()*5|0})}sfx('throw')}
function wSack(w,dt){if(w.evo)return evoMaw(w,dt);w.t-=dt;if(w.t>0)return;const L=w.lvl,S=G.st;w.t=5.6*(L>=6?.75:1)*S.cd;const life=1.4+(L>=4?.8:0);
  G.fx.push({k:'vortex',src:'sack',life,max:life,r:46*U*(L>=3?1.25:1)*(L>=7?1.2:1)*S.area*(w.evo?1.3:1),tick:0,dmg:(5+(L>=2?3:0)+(L>=5?4:0))*S.might*ev(w),ang:0,slam:L>=8?40*S.might*ev(w):0});sfx('sack')}
function wBell(w,dt){w.t-=dt;if(w.t>0)return;const L=w.lvl,p=G.p,S=G.st;w.t=3.6*(L>=4?.85:1)*S.cd*(w.evo?.7:1);
  const R=60*U*(L>=3?1.2:1)*(L>=7?1.2:1)*S.area,dmg=(12+(L>=2?6:0)+(L>=5?8:0))*S.might*ev(w);
  G.fx.push({k:'ring',src:'bell',x:p.x,y:p.y-12,t:0,dur:.42,R,dmg,hit:new Set(),stun:L>=8?1:0,life:1});if(w.evo)phantomRun(5);if(L>=6)G.fx.push({k:'ring',src:'bell',x:p.x,y:p.y-12,t:-.35,dur:.42,R:R*1.15,dmg:dmg*.6,hit:new Set(),stun:0,life:1});sfx('bell')}
function wShards(w,dt){if(w.evo)evoNova(w,dt);w.t-=dt;if(w.t>0)return;const L=w.lvl,p=G.p,S=G.st;w.t=1.4*(L>=6?.75:1)*S.cd;
  const n=3+(L>=2?2:0)+(L>=5?2:0)+(L>=8?3:0)+S.amount*2,dmg=(7+(L>=3?4:0)+(L>=8?5:0))*S.might*ev(w),base=Math.atan2(G.lastDir[1],G.lastDir[0]),spread=w.evo?Math.PI*2:.9;
  for(let i=0;i<n;i++){const a=w.evo?base+i/n*Math.PI*2:base+(n>1?(i/(n-1)-.5)*spread:0)+(Math.random()-.5)*.08,sp=230*U*(.9+Math.random()*.2);
    G.proj.push({k:'shard',src:'shards',x:p.x,y:p.y-14,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,a,life:.7,pierce:w.evo?99:L>=4?2:0,dmg,hit:new Set(),slow:L>=7||w.evo})}sfx('shard')}
function wYule(w,dt){w.t-=dt;if(w.t>0)return;const L=w.lvl,p=G.p,S=G.st;w.t=3.2*(L>=7?.75:1)*S.cd;const n=1+(L>=3)+(L>=6)+S.amount+(w.evo?1:0);
  for(let i=0;i<n;i++){const a=Math.atan2(G.lastDir[1],G.lastDir[0])+(i-(n-1)/2)*.7+(Math.random()-.5)*.4;
    G.proj.push({k:'log',src:'yulelog',x:p.x,y:p.y-4,vx:Math.cos(a)*95*U,vy:Math.sin(a)*95*U,a,life:w.evo?4:2.2,bounce:w.evo,dmg:(10+(L>=4?8:0))*S.might*ev(w),fire:(10+(L>=4?8:0))*.3*S.might*ev(w)*(L>=8?2:1),flife:1.6*(L>=2?1.5:1),sz:(L>=5?1.4:1)*S.area*(w.evo?1.3:1),ft:0,hit:new Set()})}sfx('throw')}
function wCandy(w,dt){w.t-=dt;if(w.t>0)return;const L=w.lvl,p=G.p,S=G.st;w.t=2*S.cd;const n=1+(L>=3)+(L>=6)+(L>=8)+S.amount+(w.evo?2:0),tg=nearest(n);
  for(let i=0;i<n;i++){const t=tg[i];let a=t?Math.atan2(t.y-t.h/2-(p.y-14),t.x-p.x):Math.atan2(G.lastDir[1],G.lastDir[0]);if(!t||i>0&&tg[i]===tg[0])a+=i*.9;
    G.proj.push({k:'candy',src:'candy',a,t:0,dur:1.25,range:110*U*(L>=4?1.3:1)*S.area,dmg:(12+(L>=2?5:0)+(L>=5?6:0)+(L>=8?8:0))*S.might*ev(w),hcd:L>=7||w.evo?.2:.4,id:Math.random(),x:p.x,y:p.y-14,sz:w.evo?2:L>=4?1.3:1})}sfx('throw')}
function wNaughty(w,dt){w.t-=dt;if(w.t>0)return;const L=w.lvl,p=G.p,S=G.st;w.t=4.5*(L>=6?.75:1)*S.cd;
  const n=w.evo?99:3+(L>=2?2:0)+(L>=5?3:0)+(L>=8?5:0)+S.amount,vuln=L>=4?1.5:1.25,dmg=(20+(L>=3?15:0))*S.might*ev(w);
  const vis=G.enemies.filter(e=>!e.dead&&!e.prop&&Math.abs(e.x-p.x)<W/2&&Math.abs(e.y-p.y)<H/2).sort((a,b)=>(a.mark>G.t?1:0)-(b.mark>G.t?1:0)||Math.random()-.5).slice(0,n);
  for(const e of vis){e.mark=G.t+1.8;e.vuln=vuln;G.fx.push({k:'strike',src:'naughty',e,t:1.1+Math.random()*.4,dmg,chain:L>=7,twice:L>=8,evo:w.evo,life:1})}if(vis.length)sfx('mark')}

// ================= combat =================
function addNum(e,amt,crit){if(!SET.nums)return;for(const n of G.nums)if(n.e===e&&n.life>.35){n.v+=amt;n.life=.6;n.crit=n.crit||crit;n.pop=.12;return}if(G.nums.length<Q.nums)G.nums.push({e,x:e.x+(Math.random()-.5)*6,y:e.y-e.h-2,v:amt,life:.6,crit,pop:.12})}
function dmgEnemy(e,amt,dx,dy,kb,src,aoe){if(e.dead||e.inv)return;if(e.prop){breakProp(e);return}
  const crit=Math.random()<.06+G.st.luck*.12;if(crit)amt*=2;if(e.mark>G.t)amt*=e.vuln||1.25;
  if(e.shield&&!aoe&&(dx*e.face<0)){amt*=.3;if(Math.random()<.4)part('k',e.x+e.face*5,e.y-8,8,(Math.random()-.5)*40,(Math.random()-.5)*20,30,'#dfe6ef',1)}
  if(src&&G.balf&&G.balf[src])amt*=G.balf[src];if(G.char==='krampus'&&G.p.hp<G.p.maxHp*.4)amt*=1.25;if(G.pages&&G.pages.length)amt*=pageDmg();
  amt=Math.round(amt);e.hp-=amt;e.flash=.07;e.sq=.12;if(src)G.dmgBy[src]=(G.dmgBy[src]||0)+amt;
  const n=Math.hypot(dx,dy)||1,f=(e.boss?.03:e.big?.08:e.mini?.3:(e.kbr||1))*kb;e.kx+=dx/n*f;e.ky+=dy/n*f;
  addNum(e,amt,crit);
  if(crit&&amt>=25)G.hs=Math.max(G.hs,.03);if(e.boss&&G.t-(G.bossHsT||0)>.35){G.bossHsT=G.t;G.hs=Math.max(G.hs,.025)}
  for(let i=0;i<2;i++)part('b',e.x,e.y,e.h*.5,dx/n*40+(Math.random()-.5)*50,dy/n*30+(Math.random()-.5)*30,40+Math.random()*50,goreCol(e.gore),1);
  if(e.hp<=0)kill(e,dx,dy)}
function goreCol(g){return g==='ginger'?(Math.random()<.5?'#e0304a':'#b5651d'):g==='snow'?(Math.random()<.85?'#f4f6fb':'#ff8a1f'):g==='imp'?(Math.random()<.5?'#5a0a1a':'#2a0a10'):(Math.random()<.75?'#c8102e':'#7a0a1a')}
function breakProp(e){if(e.dead)return;e.dead=true;sfx('shatter');addShake(2);
  for(let i=0;i<14;i++)part('k',e.x,e.y,10,(Math.random()-.5)*110,(Math.random()-.5)*70,60+Math.random()*90,e.pk==='lamp'?(Math.random()<.5?'#ffe08a':'#22222e'):['#d6243a','#2f9e44','#f2b632','#3a7bd5'][i%4],Math.random()<.4?2:1);
  const r=Math.random()-G.st.luck*.1;const k=r<.38?'gold':r<.56?'pie':r<.68?'magnet':r<.8?'bomb':r<.92?'freeze':'gold';G.items.push({k,x:e.x,y:e.y,v:k==='gold'?5+(Math.random()*8|0):0})}
function kill(e,dx,dy){if(e.dead)return;e.dead=true;const n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,fr=e.fr[Math.floor(e.ph*6)%e.fr.length].s,hh=Math.floor(fr.height/2);
  if(!e.boss){G.kills++;G.combo++;G.comboT=1.8;if(G.combo>G.maxCombo)G.maxCombo=G.combo;if(G.combo%50===0)G.xp+=Math.min(25,Math.floor(G.combo/5));onKill(e)}
  const g=e.gore==='elf'&&G.char==='santa'?'imp':e.gore==='deer'?'elf':e.gore,red=SET.gore==='reduced';
  if(G.halves.length>(red?Math.min(30,Q.halves):Q.halves))G.halves.splice(0,16);
  G.halves.push({img:fr,sy:0,sh:hh,x:e.x,y:e.y,z:(fr.height-hh/2),vx:ux*70+(Math.random()-.5)*50,vy:uy*45+(Math.random()-.5)*30,vz:100+Math.random()*70,rot:0,vr:(Math.random()<.5?-1:1)*(7+Math.random()*7),sc:1,life:red?3:7,fly:true,g});
  G.halves.push({img:fr,sy:hh,sh:fr.height-hh,x:e.x,y:e.y,z:(fr.height-hh)/2,vx:ux*18,vy:uy*12,vz:25,rot:0,vr:(Math.random()-.5)*5,sc:1,life:red?3:7,fly:true,g});
  const big=e.big?3:e.mini?2:1,nb=(10+Math.random()*8)*big;
  for(let i=0;i<nb;i++){const a=Math.atan2(uy,ux)+(Math.random()-.5)*2.6,sp=30+Math.random()*90;part('b',e.x,e.y,e.h*.55,Math.cos(a)*sp,Math.sin(a)*sp*.7,50+Math.random()*110,goreCol(g),Math.random()<.35?2:1)}
  if(g==='elf'||g==='imp'){for(let i=0;i<3*big;i++)part('g',e.x,e.y,e.h*.45,(Math.random()-.5)*80,(Math.random()-.5)*60,60+Math.random()*80,Math.random()<.5?'#d0607a':'#a83a55',2);
    part('s',e.x,e.y,e.h*.4,ux*30+(Math.random()-.5)*30,uy*20+(Math.random()-.5)*20,70,'#d0607a',1)}
  if(g==='snow')for(let i=0;i<5*big;i++)part('g',e.x,e.y,e.h*.6,(Math.random()-.5)*90,(Math.random()-.5)*60,60+Math.random()*80,'#f4f6fb',2);
  if(g==='ginger')for(let i=0;i<5;i++)part('g',e.x,e.y,e.h*.5,(Math.random()-.5)*80,(Math.random()-.5)*60,50+Math.random()*80,'#8a4a1a',2);
  if(!red)for(let i=0;i<5*big;i++)addDecal(e.x+(Math.random()-.5)*8*big,e.y+(Math.random()-.5)*4*big,goreCol(g),2);
  sfx('splat');
  if(e.boss){bossDeath(e);return}
  if(e.split){const k=ET[e.type].splitT||'snowS';for(let i=0;i<e.split;i++){const a=i/e.split*6.28,c=spawnEnemy(k,e.x+Math.cos(a)*8,e.y+Math.sin(a)*6);c.kx=Math.cos(a)*120;c.ky=Math.sin(a)*90;c.sp=0}}
  if(e.explode&&!e.blown)explode(e.x,e.y-4,30*U,14,40,'ginger');
  const v=e.xp*(e.elite?8:1);G.gems.push({x:e.x,y:e.y-3,v,ph:Math.random()*6,z:4,vz:70+Math.random()*40});
  if(G.gems.length>320){let a=G.gems.shift(),b=G.gems.shift();G.gems.push({x:a.x,y:a.y,v:a.v+b.v,ph:0})}
  const r=Math.random();if(r<.006)G.items.push({k:'pie',x:e.x,y:e.y});else if(r<.008)G.items.push({k:'magnet',x:e.x,y:e.y});else if(r<.009)G.items.push({k:Math.random()<.5?'bomb':'freeze',x:e.x,y:e.y});
  else if(r<.03+G.st.luck*.03)G.items.push({k:'gold',x:e.x,y:e.y,v:1+(Math.random()*3|0)});
  if(e.mini||e.elite){G.heads=(G.heads||0)+1;G.items.push({k:'chest',x:e.x,y:e.y});G.items.push({k:'gold',x:e.x+8,y:e.y,v:e.big?60:20});addShake(e.big?10:7);G.hs=Math.max(G.hs,e.big?.12:.07);sfx('big')}}
function explode(x,y,r,dP,dE,src){sfx('boom');addShake(4);G.fx.push({k:'boom',x,y,r,life:.3,max:.3});
  for(let i=0;i<16;i++){const a=Math.random()*6.28,s=30+Math.random()*90;part('f',x,y,2,Math.cos(a)*s,Math.sin(a)*s*.7,40+Math.random()*90,Math.random()<.5?'#ff7a1a':'#ffd23f',1)}
  const p=G.p;if(dP&&Math.hypot(p.x-x,p.y-y)<r)hurtPlayer(dP);for(const e of enemiesNear(x,y,r)){if(e.explode)e.blown=true;dmgEnemy(e,dE,e.x-x,e.y-y,140,src,true)}}
function bossDeath(b){addShake(16);G.hs=.3;G.flash=1;G.timeScale=.25;G.slowT=2.2;sfx('big');sfx('win');G.winT=4;G.zones.length=0;
  const img=b.fr[0].s;for(let i=0;i<14;i++){const sx=Math.random()*(img.width-9)|0,sy=Math.random()*(img.height-9)|0;G.halves.push({img,sx,sy,sw:9,sh:9,x:b.x,y:b.y,z:20+Math.random()*30,vx:(Math.random()-.5)*220,vy:(Math.random()-.5)*150,vz:120+Math.random()*140,rot:0,vr:(Math.random()-.5)*20,sc:1,life:10,fly:true,g:'elf'})}
  for(let i=0;i<160;i++){const a=Math.random()*6.28,sp=40+Math.random()*200;part('b',b.x,b.y,30,Math.cos(a)*sp,Math.sin(a)*sp*.7,60+Math.random()*220,Math.random()<.7?'#c8102e':'#7a0a1a',Math.random()<.4?2:1)}
  for(let i=0;i<30;i++)part('g',b.x,b.y,25,(Math.random()-.5)*220,(Math.random()-.5)*150,80+Math.random()*140,b.gore==='santa'?(Math.random()<.5?'#f4f4fa':'#d0607a'):(Math.random()<.5?'#3b2a26':'#d0607a'),2);
  for(const e of G.enemies)if(!e.dead&&!e.boss&&!e.prop){e.dieAt=G.t+Math.random()*1.5}
  for(let i=0;i<16;i++)G.gems.push({x:b.x+(Math.random()-.5)*50,y:b.y+(Math.random()-.5)*36,v:20,ph:0});G.items.push({k:'gold',x:b.x,y:b.y,v:150});
  if(G.bossHits===0)G.nohit=true;
  $('bossbar').style.display='none';toast(b.gore==='santa'?'SANTA HAS FALLEN':'KRAMPUS IS BOUND IN CHAINS');G.boss=null;G.bossDead=true}
function addShake(v){G.shake=Math.max(G.shake,v)}
function hurtPlayer(d){const p=G.p;if(p.hurt>0||p.dash>0||G.winT>=0||G.mode!=='play')return;d*=(pg('fury')?1.25:1)*(1+Math.min(1,G.t/600)*.5)*(G.endless&&G.t>600?1+(G.t-600)/300:1);if(G.hard)d*=1.5;p.hp-=Math.max(1,d-G.st.armor);p.hurt=.5;pageHurt();p.flash=.18;addShake(3);sfx('hurt');G.hitT=.25;if(G.boss)G.bossHits++;
  for(let i=0;i<5;i++)part('b',p.x,p.y,10,(Math.random()-.5)*60,(Math.random()-.5)*40,60+Math.random()*50,'#c8102e',1);
  if(p.hp<=0){if(SAVE.shop&&SAVE.shop.revive&&!G.revived){G.revived=true;p.hp=p.maxHp*.5;p.hurt=2;G.flash=.8;toast('REVIVED!');sfx('evolve');for(const e of enemiesNear(p.x,p.y,90*U))dmgEnemy(e,9999,e.x-p.x,e.y-p.y,300,null,true);return}p.hp=0;startDeath()}}

// ================= spawning =================
function spawnPos(){const m=26,s=Math.random()*4|0,L=G.camX,T=G.camY;
  if(s===0)return[L-m,T+Math.random()*H];if(s===1)return[L+W+m,T+Math.random()*H];if(s===2)return[L+Math.random()*W,T-m];return[L+Math.random()*W,T+H+m+12]}
function spawnEnemy(type,x,y,elite){if(STG.map&&STG.map[type])type=STG.map[type];const d=ET[type],fr=SPR[sprKey(type)],hm=(1+(G.pow||1)*.07+G.t/40*.1)*(G.hard?1.8:1)*(G.endless?1+Math.max(0,G.t-600)/300:1)*(elite?7:1);
  const pm=(pg('greed')?1.3:1)*(G.dealHp||1);if(elite&&(pg('elite')||G.dealElite)&&!G._pair){G._pair=1;spawnEnemy(type,x+20,y,true);G._pair=0}
  const e={type,x,y,hp:d.hp*hm*pm,maxHp:d.hp*hm*pm,spd:d.spd*U*(.88+Math.random()*.24)*(pg('haste')?1.25:1),dmg:d.dmg*(elite?1.5:1),r:d.r*U*(elite?1.15:1),xp:d.xp,fr,h:fr[0].s.height,sp:.35,kx:0,ky:0,flash:0,ph:Math.random()*10,face:1,mini:!!d.mini,big:!!d.big,gore:d.gore,
    ranged:d.ranged,explode:d.explode,charge:d.charge,shield:d.shield,split:d.split,kbr:d.kb,elite:!!elite,st:1+Math.random()*2,mode:0};
  G.enemies.push(e);if(SAVE&&SAVE.seen&&!SAVE.seen[type]){SAVE.seen[type]=1}return e}
function spawnProp(){const p=G.p,a=Math.random()*6.28,d=Math.max(W,H)*.45+Math.random()*80,pk=Math.random()<.5?'lamp':'pile',img=STG.id==='forest'?(pk==='lamp'?SHRINE:STUMP):pk==='lamp'?LAMP:PILE;
  G.enemies.push({type:'brk',prop:true,pk,x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,hp:1,maxHp:1,spd:0,dmg:0,r:7*U,xp:0,fr:[{s:img,w:whiteOf(img)}],h:img.height,sp:0,kx:0,ky:0,flash:0,ph:0,face:1})}
function powerLvl(){let P=0;for(const w of G.weapons)P+=w.lvl*.8+(w.evo?3:0);for(const k in G.passives)P+=G.passives[k]*(k==='extra'?2:.6);return P+(G.lvl-1)*.2}
function pickType(){const m=Math.max(G.t/40,(G.pow||1)/4.5);
  const T=[['elf',10],['elfR',m>1.5?5:0],['shield',m>2.5?3:0],['ginger',m>3?3:0],['fat',m>4?2.5:0],['archer',m>5?2.5:0],['deer',m>6?2:0],['snow',m>7?2.2:0]];
  let tot=0;for(const t of T)tot+=t[1];let r=Math.random()*tot;for(const t of T){r-=t[1];if(r<=0)return t[0]}return'elf'}
function eliteType(){const o=['elf','elfR','fat','shield','archer','deer'].filter(t=>t==='elf'||pickType()===t||Math.random()<.3);return o[Math.random()*o.length|0]}
function timeline(dt){
  const sa=G.char==='santa';
  const ev=(t,fn)=>{if(G.t>=t&&!G.events[t]){G.events[t]=1;if(G.t<t+2)fn()}};
  for(const t of[90,180,300,390,480,555])ev(t,()=>{const[x,y]=spawnPos();spawnEnemy(Math.random()<.5?'elfBoss':eliteType(),x,y,true);toast('AN ELITE APPROACHES');sfx('boss')});
  ev(240,()=>{const[x,y]=spawnPos();spawnEnemy('snowG',x,y);toast('THE GIANT SNOWMAN AWAKENS');sfx('roar');addShake(6);if(!sa)krampuslauf()});
  ev(420,()=>{const[x,y]=spawnPos();spawnEnemy('elfGiant',x,y);toast(sa?'THE PERCHT FOREMAN HAS ARRIVED':'THE ELF FOREMAN HAS ARRIVED');sfx('roar');addShake(6);if(!sa)krampuslauf()});
  for(const t of[135,525])ev(t,()=>swarm(40));
  for(const t of[270,450])ev(t,()=>ring(Math.round(18+(G.pow||1)*.35)));
  for(const t of[330,510])ev(t,()=>stampede());
  ev(360,()=>{G.blizzT=45;toast('A BLIZZARD ROLLS IN');sfx('wind')});
  ev(570,()=>{toast(sa?'CHAINS RATTLE IN THE DARK...':'SLEIGH BELLS IN THE DISTANCE...');sfx('toll')});
  ev(582,()=>{G.warnT=18;$('warn2').classList.add('show');sfx('siren')});
  if(G.t>=600&&!G.events.boss){G.events.boss=1;startBoss()}
  if(G.endless&&G.bossDead&&!G.boss&&G.t>=(G.nextBoss||1e9)){G.bossDead=false;G.warnT=4;$('warn2').classList.add('show');sfx('siren');setTimeout(()=>{if(G&&!G.demo)startBoss()},3500);G.nextBoss=1e9}
  if(G.endless&&G.t>=600&&(!G.enT||G.t>=G.enT)){G.enT=G.t+50;[()=>swarm(50),()=>ring(30),()=>stampede(),()=>{const[x,y]=spawnPos();spawnEnemy(eliteType(),x,y,true)}][Math.random()*4|0]()}
  G.propT-=dt;if(G.propT<=0){G.propT=18;if(G.enemies.filter(e=>e.prop).length<3)spawnProp()}
  G.pow=powerLvl();const hpF=G.p.hp/G.p.maxHp;if(hpF>=.85&&!G.boss)G.easyT=(G.easyT||0)+dt;else if(hpF<.6)G.easyT=0;
  if(!G.boss||G.endless){const m=G.t/40,P=G.pow,press=(hpF<.35?.65:1)*(1+Math.min(.5,(G.easyT||0)/120))*(G.hard?1.35:1)*(G.blizzT>0?.8:1)*(G.endless&&G.t>600?1+(G.t-600)/400:1),rate=(.55+P*.33+m*.25)*press,cap=Math.min(340,(16+P*6+m*6)*Math.min(1.3,press));G.press=press;G.spawnT+=dt*rate;
    while(G.spawnT>=1){G.spawnT-=1;if(G.enemies.length<cap){const[x,y]=spawnPos();spawnEnemy(pickType(),x,y)}}}}
function swarm(n){const s=Math.random()*4|0;toast('SWARM!');sfx('chains');for(let i=0;i<n;i++){const[x,y]=spawnPos();const L=G.camX,T=G.camY,o=(Math.random()-.5)*40;
  const pos=s===0?[L-30+o,T+Math.random()*H]:s===1?[L+W+30+o,T+Math.random()*H]:s===2?[L+Math.random()*W,T-30+o]:[L+Math.random()*W,T+H+40+o];spawnEnemy(Math.random()<.7?'elf':'elfR',pos[0],pos[1])}}
function ring(n){toast(G.char==='santa'?'THE PERCHTEN SURROUND YOU':'THEY SURROUND YOU');const R=Math.max(W,H)*.6;for(let i=0;i<n;i++){const a=i/n*6.28;spawnEnemy(G.t>350?'elfR':'elf',G.p.x+Math.cos(a)*R,G.p.y+Math.sin(a)*R)}}
function stampede(){toast('STAMPEDE!');sfx('siren');const rows=3+(G.t>480?1:0);for(let r=0;r<rows;r++){const left=Math.random()<.5,y=G.p.y+(r-(rows-1)/2)*48*U+(Math.random()-.5)*20;G.arrows.push({y,left,t:1.6,n:4+(Math.random()*3|0)})}}
function updArrows(dt){for(const a of G.arrows){a.t-=dt;if(a.t<=0&&!a.done){a.done=true;sfx('roar');for(let i=0;i<a.n;i++){const e=spawnEnemy(a.type||'deer',a.left?G.camX-30-i*34:G.camX+W+30+i*34,a.y+(Math.random()-.5)*10);e.mode=9;e.vx=(a.left?1:-1)*(a.spd||250)*U;e.sp=0;e.face=a.left?1:-1;e.fr=a.fr||(e.type==='wolf'?SPR.wolfRun:SPR.deerRun)}}}G.arrows=G.arrows.filter(a=>!a.done)}

// ================= enemies =================
function updEnemies(dt){const p=G.p,frz=G.freezeT>0,bz=G.blizzT>0?.7:1;
  for(const e of G.enemies){if(e.dead)continue;
    if(e.dieAt&&G.t>=e.dieAt){kill(e,e.x-p.x,e.y-p.y);continue}
    e.flash-=dt;e.sq=(e.sq||0)-dt;if(e.sp>0)e.sp-=dt;if(e.prop)continue;
    if(frz&&!e.boss){e.kx*=.9;e.ky*=.9;continue}
    e.ph+=dt;if(e.boss)continue;
    const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;
    if(e.stun>0){e.stun-=dt;e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=.9;e.ky*=.9;continue}
    let sp=(G.winT>=0?-e.spd:e.spd)*bz*(e.slowT>0?.6:1);if(e.slowT>0)e.slowT-=dt;
    let mvx=dx/d,mvy=dy/d,mv=G.stare>0?0:sp*(G.rushT>0?1.6:1);
    if(e.mode===9){e.x+=e.vx*dt;e.ph+=dt;if((e.vx>0&&e.x>G.camX+W+80)||(e.vx<0&&e.x<G.camX-80)){e.dead=true;continue}if(d<e.r+6*U)hurtPlayer(e.dmg);continue}
    if(e.ranged&&G.winT<0){if(d<95*U)mv=-sp*.7;else if(d<150*U)mv=0;e.st-=dt;if(e.st<=0&&d<180*U){e.st=2.4;const a=Math.atan2(dy-6,dx);G.eproj.push({k:ET[e.type].pk||'present',x:e.x,y:e.y-10,vx:Math.cos(a)*92*U,vy:Math.sin(a)*92*U,a,life:3,dmg:e.dmg,pi:Math.random()*5|0});sfx('throw')}}
    if(e.explode){if(e.mode===1){e.st-=dt;mv=sp*.2;e.flash=(Math.floor(e.st*12)%2)?.05:0;if(e.st<=0){e.blown=true;e.hp=0;explode(e.x,e.y-4,30*U,14,40,null);kill(e,0,1)}}else if(d<28*U){e.mode=1;e.st=.6;sfx('fuse')}}
    if(e.charge&&G.winT<0){if(e.mode===0){if(d<150*U){e.st-=dt;if(e.st<=0){e.mode=1;e.st=.75;e.cdx=dx/d;e.cdy=dy/d;sfx('snort')}}}
      else if(e.mode===1){mv=0;e.st-=dt;if(e.st>.2){e.cdx=dx/d;e.cdy=dy/d}if(e.st<=0){e.mode=2;e.st=.6;e.fr=e.type==='wolf'?SPR.wolfRun:SPR.deerRun;if(e.type==='wolf')sfx('growl')}}
      else if(e.mode===2){mvx=e.cdx;mvy=e.cdy;mv=260*U*bz;e.st-=dt;if(Math.random()<.5)part('k',e.x,e.y,1,-mvx*40,-mvy*40,30,'#fff',1);if(e.st<=0){e.mode=0;e.st=2+Math.random()*2;e.fr=SPR[sprKey(e.type)]}}}
    if(e.type==='snowG'){e.st-=dt;if(e.st<=0){e.st=3;const n=10,o=Math.random()*6;for(let i=0;i<n;i++){const a=o+i/n*6.28;G.eproj.push({k:'snowball',x:e.x,y:e.y-30,vx:Math.cos(a)*75*U,vy:Math.sin(a)*75*U,life:4,dmg:10})}sfx('throw')}}
    if(e.type==='elfGiant'){e.st-=dt;if(e.st<=0){e.st=5;for(let i=0;i<6;i++){const a=i/6*6.28;spawnEnemy('elf',e.x+Math.cos(a)*40,e.y+Math.sin(a)*40)}sfx('chains')}e.cst=(e.cst||4)-dt;
      if(e.mode===0&&e.cst<=0){e.mode=1;e.mst=.9;e.cdx=dx/d;e.cdy=dy/d;G.zones.push({k:'line',x1:e.x,y1:e.y-10,x2:e.x+dx/d*260,y2:e.y-10+dy/d*260,warn:.9,t:0,w:18,vis:true,life:.9})}
      if(e.mode===1){mv=0;e.mst-=dt;if(e.mst<=0){e.mode=2;e.mst=.7;sfx('dash')}}else if(e.mode===2){mvx=e.cdx;mvy=e.cdy;mv=240*U;e.mst-=dt;if(e.mst<=0){e.mode=0;e.cst=6}}}
    e.x+=(mvx*mv+e.kx)*dt;e.y+=(mvy*mv+e.ky)*dt;const dec=Math.min(1,dt*9);e.kx-=e.kx*dec;e.ky-=e.ky*dec;if(e.mode!==2)e.face=dx>=0?1:-1;else e.face=mvx>=0?1:-1;
    const gx=(e.x/CS)|0,gy=(e.y/CS)|0;
    for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const a=grid.get((gx+ox)*65536+gy+oy);if(!a)continue;for(let i=0;i<a.length;i++){const o=a[i];if(o===e||o.dead||o.prop)continue;const sx=e.x-o.x,sy=e.y-o.y,md=(e.r+o.r)*.85,d2=sx*sx+sy*sy;if(d2<md*md&&d2>.0001){const dd=Math.sqrt(d2),push=(md-dd)/dd*.5;const wE=o.boss||o.big?1:e.mini&&!o.mini?.2:.5;e.x+=sx*push*wE;e.y+=sy*push*wE}}}
    if(!e.mini&&!e.elite&&(Math.abs(dx)>W*.85||Math.abs(dy)>H*.85)){const[nx,ny]=spawnPos();e.x=nx;e.y=ny}
    if(d<e.r+5*U&&!(e.sp>0)&&!(G.stare>0)&&e.dmg>0)hurtPlayer(e.mode===2?e.dmg*1.5:e.dmg)}}

// ================= boss =================
function startBoss(){const SB=STG.boss,s=!SB&&CHARS[G.char].boss==='krampus',FR=SB?SPR[SB.spr]:s?SPR.krampusBoss:SPR.santaBoss,fr=FR.walk,p=G.p,n=G.bossN++;
  const hp=(4000+(G.pow||G.lvl)*190+G.lvl*50)*(G.hard?1.8:1)*(1+n*.6);
  const lx=p.x+(Math.random()<.5?-1:1)*90*U,ly=p.y-20*U;
  const b={type:'boss',x:lx,y:ly,hp,maxHp:hp,spd:44*U,dmg:18,r:16,xp:0,fr,fri:FR.idle,h:fr[0].s.height,kx:0,ky:0,flash:0,ph:0,face:1,boss:true,st:'enter',stT:2.6,atk:0,phase:1,gore:SB?'elf':s?'krampus':'santa',inv:true,isK:s};
  G.enemies.push(b);G.boss=b;G.bossHits=0;G.warnT=0;$('warn2').classList.remove('show');G.sleigh={x0:lx-260*U,y0:ly-220*U,x1:lx+20,y1:ly,t:0,isK:s,stg:!!SB};if(SB){sfx('toll');toast('BELLS IN THE FOG...')}
  $('bossname').textContent=SB?SB.n:s?'KRAMPUS':'SANTA CLAUS';$('bossbar').style.display='block';
  for(const e of G.enemies)if(!e.boss&&!e.prop&&!e.mini&&Math.hypot(e.x-lx,e.y-ly)<120*U)e.dieAt=G.t+.2+Math.random()*.4}
function bossLand(b){b.inv=false;addShake(16);G.flash=.5;sfx('big');sfx(b.isK?'roar':'laugh');bigText(STG.boss?STG.boss.n+'!':b.isK?'KRAMPUS!':'HO HO HO');toast(STG.boss?STG.boss.title:b.isK?'KRAMPUS HAS BROKEN FREE. BIND HIM!':'SANTA HAS COME TO SAVE HIS ELVES');
  for(let i=0;i<60;i++){const a=Math.random()*6.28,sp=40+Math.random()*140;part('k',b.x,b.y,2,Math.cos(a)*sp,Math.sin(a)*sp*.6,60+Math.random()*120,Math.random()<.3?'#c8cfe0':'#fff',Math.random()<.4?2:1)}
  for(const e of enemiesNear(b.x,b.y,70*U))if(!e.boss&&!e.prop)dmgEnemy(e,9999,e.x-b.x,e.y-b.y,300,null,true);b.st='walk';b.stT=1.6}
function bossPhaseCheck(b){const f=b.hp/b.maxHp,np=f<.33?3:f<.66?2:1;if(np>b.phase){b.phase=np;b.st='roar';b.stT=1.6;b.inv=true;G.zones.length=0;addShake(12);G.flash=.4;sfx('roar');setTimeout(()=>sfx(b.isK?'growl':'laugh'),300);
  bigText(np===2?(b.isK?'KRAMPUS IS ANGRY':'SANTA IS ANGRY'):(b.isK?'KRAMPUS IS LOSING IT':'SANTA HAS LOST IT'));for(let i=0;i<(np===2?10:16);i++){const a=i/10*6.28;spawnEnemy(i%2?'elfR':'elf',b.x+Math.cos(a)*70,b.y+Math.sin(a)*70)}}}
function updBoss(dt){const b=G.boss;if(!b||b.dead)return;const p=G.p,dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy)||1,P=b.phase,spd=P===3?1.35:P===2?1.15:1;b.stT-=dt;b.face=dx>=0?1:-1;b.moving=false;
  if(G.freezeT>0&&b.st!=='enter'){b.stT+=dt*.7}
  const sl=G.sleigh;if(sl){sl.t+=dt;if(sl.stg&&sl.t<2.2){for(let i=0;i<3;i++){const a=Math.random()*6.28,r=(1-sl.t/2.2)*60+6;part('k',b.x+Math.cos(a)*r,b.y+Math.sin(a)*r*.6,4+Math.random()*30,-Math.cos(a)*30,-Math.sin(a)*20,20,Math.random()<.5?'#dfe6e2':'#ffe14a',2)}if(Math.random()<.04)sfx('bell')}if(b.st==='enter'&&sl.t>=2.2){bossLand(b)}}
  if(b.st!=='enter')bossPhaseCheck(b);
  switch(b.st){
  case'enter':break;
  case'roar':if(Math.random()<.5)part('f',b.x+(Math.random()-.5)*30,b.y-20,20,(Math.random()-.5)*60,(Math.random()-.5)*30,60,'#ff3a4a',1);if(b.stT<=0){b.inv=false;b.st='walk';b.stT=.8}break;
  case'walk':{const sp=b.spd*spd;b.x+=dx/d*sp*dt;b.y+=dy/d*sp*dt;b.moving=true;
    if(b.stT<=0){const L=P===1?['dash','bombs','summon','dash','bombs']:P===2?['dash','spears','smoke','bombs','summon','spears']:['dash','spiral','spears','bombs','smoke','dash','spiral'];const a=L[b.atk++%L.length];b.st=a;
      if(a==='dash'){b.stT=P===3?.55:.8;G.zones.push({k:'line',x1:b.x,y1:b.y-20,x2:b.x+dx/d*300,y2:b.y-20+dy/d*300,warn:b.stT,t:0,w:22,vis:true,life:b.stT,follow:b})}
      else if(a==='bombs'){const n=P===1?4:P===2?6:8;for(let i=0;i<n;i++){const ox=i===0?0:(Math.random()-.5)*160*U,oy=i===0?0:(Math.random()-.5)*110*U;G.zones.push({k:'circle',x:p.x+ox+p.vx*.5,y:p.y+oy+p.vy*.5,r:26*U,warn:1.1+i*.12,t:0,dmg:16,life:1.1+i*.12,pi:i%5})}b.stT=1.2;sfx('boss')}
      else if(a==='summon'){b.stT=.7}
      else if(a==='spears'){const n=P===2?4:6;for(let i=0;i<n;i++){const ang=Math.random()*6.28,R=Math.max(W,H)*.7,tx=p.x+(Math.random()-.5)*60,ty=p.y+(Math.random()-.5)*60;G.zones.push({k:'line',x1:tx-Math.cos(ang)*R,y1:ty-Math.sin(ang)*R,x2:tx+Math.cos(ang)*R,y2:ty+Math.sin(ang)*R,warn:.9+i*.15,t:0,w:10,spear:true,life:.9+i*.15})}b.stT=1.4;sfx('siren')}
      else if(a==='smoke'){const n=P===2?3:5;for(let i=0;i<n;i++)G.zones.push({k:'smoke',x:p.x+(Math.random()-.5)*140*U,y:p.y+(Math.random()-.5)*100*U,r:34*U,warn:1,t:0,life:7,tick:0});b.stT=1}
      else if(a==='spiral'){b.stT=2.6;b.spT=0;b.spA=0}}break}
  case'dash':if(b.stT<=0){b.st='dashing';b.stT=.55;sfx('dash')}else{const z=G.zones.find(z=>z.follow===b);if(z&&b.stT>.25){z.x1=b.x;z.y1=b.y-20;z.x2=b.x+dx/d*300;z.y2=b.y-20+dy/d*300;b.ddx=dx/d;b.ddy=dy/d}}break;
  case'dashing':b.x+=b.ddx*340*U*dt*(P===3?1.15:1);b.y+=b.ddy*340*U*dt*(P===3?1.15:1);b.moving=true;if(Math.random()<.7)part('k',b.x,b.y,2,(Math.random()-.5)*40,(Math.random()-.5)*40,40,'#f4f6fb',2);if(b.stT<=0){b.st='walk';b.stT=P===3?1.1:P===2?1.5:2.1}break;
  case'bombs':case'spears':case'smoke':if(b.stT<=0){b.st='walk';b.stT=P===3?1:P===2?1.4:2}break;
  case'summon':if(b.stT<=0){const n=P===1?10:14;for(let i=0;i<n;i++){const a=i/n*6.28;spawnEnemy(i%3?'elf':'elfR',b.x+Math.cos(a)*56,b.y+Math.sin(a)*56)}b.st='walk';b.stT=2;toast(b.isK?'PERCHTEN, TO ME!':'ELVES, PROTECT ME!');sfx(b.isK?'growl':'laugh')}break;
  case'spiral':b.spT-=dt;if(b.spT<=0){b.spT=.09;b.spA+=.55;for(let k=0;k<2;k++){const a=b.spA+k*Math.PI;G.eproj.push({k:b.isK?'coal':'present',x:b.x,y:b.y-30,vx:Math.cos(a)*85*U,vy:Math.sin(a)*85*U,life:4,dmg:12,pi:(b.spA*3|0)%5})}}if(b.stT<=0){b.st='walk';b.stT=1}break}
  b.ph+=dt*(b.moving?1:.3);b.flash-=dt;b.x+=b.kx*dt;b.y+=b.ky*dt;b.kx*=.9;b.ky*=.9;
  if(b.st!=='enter'&&d<b.r+10)hurtPlayer(b.st==='dashing'?26:b.dmg)}
function updZones(dt){const p=G.p;p.slow=0;
  for(const z of G.zones){if(z.k==='press'||z.k==='icicle'){stgZone(z,dt);continue}z.t+=dt;
    if(z.k==='circle'&&!z.fired&&z.t>=z.warn){z.fired=true;z.life=0;explode(z.x,z.y,z.r,z.dmg,30,null)}
    else if(z.k==='line'&&z.spear&&!z.fired&&z.t>=z.warn){z.fired=true;z.life=0;const a=Math.atan2(z.y2-z.y1,z.x2-z.x1);G.eproj.push({k:'spear',x:z.x1,y:z.y1,vx:Math.cos(a)*520*U,vy:Math.sin(a)*520*U,a,life:2.2,dmg:14});sfx('spear')}
    else if(z.k==='line'&&!z.spear&&z.t>=z.warn)z.life=0;
    else if(z.k==='smoke'){if(z.t>=z.warn){z.tick-=dt;const inside=Math.hypot(p.x-z.x,(p.y-z.y)*1.3)<z.r;if(inside){p.slow=.3;if(z.tick<=0){z.tick=.5;const h=p.hurt;p.hurt=0;hurtPlayer(7);if(p.hurt===0)p.hurt=h}}if(Math.random()<.4)G.smoke.push({x:z.x+(Math.random()-.5)*z.r*1.6,y:z.y+(Math.random()-.5)*z.r,z:0,life:2,s:1,dark:true})}if(z.t>=z.life)z.life=0}}
  G.zones=G.zones.filter(z=>z.life>0)}
