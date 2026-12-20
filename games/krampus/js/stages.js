'use strict';
// ================= STAGES =================
// Each stage swaps the ground, decor, night tint, enemy roster (by mapping the base types), music, hazards and boss.
// ---- Black Forest sprites
function wolfSpr(ph,k,pal,run){const S=v=>v*k,g=new PG(Math.ceil(31*k),Math.ceil(21*k)),a=ph*Math.PI*2,bob=Math.abs(Math.sin(a))*(run?1.4:.8),Y=v=>S(v+1-bob);
  const B=pal[0],BD=pal[1],BL=pal[2],EY=pal[3];
  const leg=(hx,p,c)=>{const s=Math.sin(p)*(run?3.2:2),lift=Math.max(0,Math.cos(p))*1.8;g.l(S(hx),Y(13),S(hx+s*.5),S(16.5-lift*.5),c,S(1.8));g.l(S(hx+s*.5),S(16.5-lift*.5),S(hx+s),S(19.6-lift),c,S(1.5));g.r(S(hx+s-1),S(19.2-lift),S(2.2),S(1),'#1a1418')};
  leg(9,a+Math.PI,BD);leg(19,a,BD);
  g.path([[6,9],[3,7],[1.5,9],[2,12]].map(([x,y])=>[S(x),Y(y)]),B,S(2.6),S(1.6));
  g.e(S(13.5),Y(10.5),S(8.4),S(3.8),B);g.e(S(13),Y(12.6),S(6),S(1.6),BL);g.e(S(19),Y(9),S(4),S(3.4),B);
  leg(11,a,B);leg(21,a+Math.PI,B);
  g.e(S(24),Y(7.4),S(3.4),S(2.8),B);g.poly([[25.5,7],[30,8.2],[29.6,9.6],[25,9.6]].map(([x,y])=>[S(x),Y(y)]),BL);g.p(S(29.6),Y(8.2),'#1a1418');
  g.poly([[21.6,6],[22.4,1.8],[24,5.4]].map(([x,y])=>[S(x),Y(y)]),BD);g.poly([[24.2,5.6],[25.6,1.6],[26.4,6.2]].map(([x,y])=>[S(x),Y(y)]),B);
  g.p(S(25.6),Y(6.8),EY);g.p(S(26.4),Y(6.8),EY);g.l(S(26),Y(9.8),S(29),Y(9.8),'#f4ecd8',1);
  g.outline('#0e0a0c');return g.cv()}
function perchtSpr(ph,k,fur,mask,horn){const S=v=>v*k,g=new PG(Math.ceil(24*k),Math.ceil(33*k)),a=ph*Math.PI*2,bob=Math.abs(Math.sin(a))*1,Y=v=>S(v+2-bob);
  const leg=(hx,p)=>{const s=Math.sin(p)*1.8,lift=Math.max(0,Math.cos(p))*1.4;g.l(S(hx),Y(24),S(hx+s),S(31.4-lift),fur[1],S(2.6));g.r(S(hx+s-1.4),S(30.8-lift),S(3.2),S(1.4),'#1a1008')};
  leg(9,a+Math.PI);leg(15,a);
  g.e(S(12),Y(19),S(7.6),S(7.4),fur[0]);for(let i=0;i<9;i++){const x=5.4+i*1.6;g.l(S(x),Y(14+(i%3)),S(x+(i%2?.6:-.6)),Y(26.4+(i%2)),i%2?fur[1]:fur[2],S(1))}
  for(let i=0;i<4;i++){g.e(S(7.5+i*3),Y(18.5+(i%2)),S(1),S(1),'#e8b830');g.p(S(7.5+i*3),Y(19.4+(i%2)),'#8a6010')}
  g.l(S(18),Y(15),S(21.4),Y(21+Math.sin(a)*1.2),fur[1],S(2.2));g.l(S(21.4),Y(21),S(22.6),Y(10),'#6b4a2b',S(1));g.l(S(22.6),Y(10),S(21),Y(7),'#6b4a2b',S(1));g.l(S(22.6),Y(10),S(23.6),Y(6.4),'#6b4a2b',S(1));
  g.r(S(6.4),Y(4.4),S(11.2),S(10.4),mask[0]);g.r(S(6.4),Y(4.4),S(11.2),S(1.4),mask[1]);
  g.e(S(9.2),Y(8),S(1.5),S(1.2),'#120806');g.e(S(14.8),Y(8),S(1.5),S(1.2),'#120806');g.p(S(9.2),Y(8),'#ff3a1a');g.p(S(14.8),Y(8),'#ff3a1a');
  g.r(S(8),Y(11.2),S(8),S(2.4),'#5a0a10');for(let i=0;i<4;i++){g.p(S(8.6+i*2),Y(11.2),'#f4ecd8');g.p(S(9.6+i*2),Y(13),'#f4ecd8')}
  g.path([[7.6,5],[4.6,2.6],[3.4,-1],[4.6,-3.4]].map(([x,y])=>[S(x),Y(y)]),horn,S(2),S(1));g.path([[16.4,5],[19.4,2.6],[20.6,-1],[19.4,-3.4]].map(([x,y])=>[S(x),Y(y)]),horn,S(2),S(1));
  g.e(S(12),Y(15.4),S(6.4),S(1.6),fur[2]);
  g.outline('#0c0806');return g.cv()}
function hexeSpr(ph){const g=new PG(22,27),a=ph*Math.PI*2,bob=Math.abs(Math.sin(a))*.8,Y=v=>v+1-bob;
  g.poly([[5,Y(12)],[14,Y(12)],[17.5,25],[2,25]],'#2e2140');g.poly([[6,Y(13)],[12,Y(13)],[14,24],[4,24]],'#3e2c56');g.r(3,24,14,2,'#1a1224');
  g.e(9.5,Y(10),3.6,3.2,'#7aa060');g.poly([[11,Y(10)],[15.6,Y(11.6)],[11.4,Y(12)]],'#6a9050');g.p(8.4,Y(9.4),'#ffe14a');g.p(10.6,Y(9.4),'#ffe14a');g.r(8,Y(12.2),3,1,'#2a1a10');
  g.poly([[4,Y(7.4)],[15,Y(7.4)],[13,Y(6.4)],[6,Y(6.4)]],'#120c18');g.poly([[6.6,Y(6.6)],[12.4,Y(6.6)],[11,Y(.4)],[8.4,Y(-1)]],'#120c18');g.r(6.8,Y(6),5.6,1,'#7a3aa0');
  g.l(16,Y(14),18.4,25,'#5a3a20',1.2);g.e(18.6,Y(13.4),1.6,1.6,'#9aff6a');g.p(18.6,Y(13.4),'#fff');g.l(13,Y(15),16.4,Y(16),'#3e2c56',1.6);
  g.outline('#0a0610');return g.cv()}
function mossSpr(ph,k){const S=v=>v*k,g=new PG(Math.ceil(24*k),Math.ceil(22*k)),a=ph*Math.PI*2,sq=Math.sin(a)*.6,Y=v=>S(v+1);
  g.e(S(12),Y(14+sq*.5),S(10.4-sq*.4),S(7+sq*.4),'#2e4a24');for(let i=0;i<7;i++)g.e(S(4+i*2.7),Y(10+(i%3)*1.4),S(2.2),S(2),i%2?'#4a6e30':'#3a5a2a');
  g.e(S(8.4),Y(13.6),S(1.4),S(1.2),'#d8ff6a');g.e(S(15.6),Y(13.6),S(1.4),S(1.2),'#d8ff6a');g.p(S(8.4),Y(13.6),'#fff');g.p(S(15.6),Y(13.6),'#fff');g.r(S(9),Y(17),S(6),S(1),'#16220f');
  g.l(S(2.4),Y(14),S(-.4)+1,Y(10+sq),'#5a3a20',S(1.2));g.l(S(21.6),Y(14),S(23.4),Y(10-sq),'#5a3a20',S(1.2));
  g.e(S(9),Y(6.4),S(2.6),S(1.6),'#c8202a');g.p(S(8),Y(6),'#fff');g.p(S(10),Y(6.6),'#fff');g.r(S(8.6),Y(7.4),S(1),S(2),'#e8dcc0');
  g.outline('#0a1006');return g.cv()}
function sproutSpr(ph){const g=new PG(12,13),a=ph*Math.PI*2,hop=Math.abs(Math.sin(a))*1.6,Y=v=>v+1.4-hop;
  g.e(6,Y(8),4.4,3.6,'#3a5a2a');g.e(5,Y(7),2.4,1.8,'#4a6e30');g.p(4.4,Y(8),'#d8ff6a');g.p(7.6,Y(8),'#d8ff6a');g.l(6,Y(4.6),6.6,Y(1.6),'#5a3a20',1);g.e(8,Y(1.6),1.6,1,'#5aa040');
  g.outline('#0a1006');return g.cv()}
const WOLFP=['#6a6e78','#44464e','#9aa0aa','#ff2a2a'],HUNTP=['#8ab0d8','#5a7aa8','#cfe6ff','#ffffff'];
SPR.wolf=frames(p=>wolfSpr(p,1,WOLFP,false),4);SPR.wolfRun=frames(p=>wolfSpr(p,1,WOLFP,true),4);SPR.hunt=frames(p=>wolfSpr(p,1.25,HUNTP,true),4);
SPR.percht=frames(p=>perchtSpr(p,1,['#4a3020','#2e1c12','#6a4a30'],['#c8a070','#e8c890'],'#e8dcc0'),4);
SPR.perchtM=frames(p=>perchtSpr(p,1.5,['#2a2a2a','#141414','#4a4a4a'],['#e8e0d0','#ffffff'],'#c8202a'),4);
SPR.perchtG=frames(p=>perchtSpr(p,2.4,['#4a3020','#2e1c12','#6a4a30'],['#a87850','#c89870'],'#f4ecd8'),4);
SPR.hexe=frames(p=>hexeSpr(p),4);SPR.moss=frames(p=>mossSpr(p,1),4);SPR.mossG=frames(p=>mossSpr(p,2.4),4);SPR.sprout=frames(p=>sproutSpr(p),4);
const PERCHTA_W=frames(p=>perchtSpr(p,1.9,['#d8d4cc','#9a948a','#f4f0e8'],['#e8b830','#ffe14a'],'#1a1418'),8),PERCHTA_I=frames(p=>perchtSpr(p*.25,1.9,['#d8d4cc','#9a948a','#f4f0e8'],['#e8b830','#ffe14a'],'#1a1418'),4);
SPR.perchtaBoss={walk:PERCHTA_W,idle:PERCHTA_I};
// enemy definitions
Object.assign(ET,{
 sprout:{n:'Mossling',hp:9,spd:30,dmg:4,r:4.5,xp:1,gore:'snow',spr:['sprout','sprout'],d:'Little moss spirits. They swarm like elves.'},
 wolf:{n:'Forest Wolf',hp:16,spd:50,dmg:6,r:5,xp:2,gore:'elf',charge:true,spr:['wolf','wolf'],d:'Stops, crouches, then lunges at you. Watch for the crouch.'},
 percht:{n:'Schiachpercht',hp:70,spd:22,dmg:11,r:7,xp:7,gore:'elf',kb:.3,spr:['percht','percht'],d:'The ugly Perchten: shaggy fur, carved masks, cow bells. Hard to push back.'},
 hexe:{n:'Forest Hexe',hp:22,spd:27,dmg:8,r:4.5,xp:4,gore:'elf',ranged:true,pk:'hex',spr:['hexe','hexe'],d:'Keeps her distance and throws green hexes.'},
 moss:{n:'Moosweibl',hp:55,spd:19,dmg:9,r:7,xp:6,gore:'snow',split:3,splitT:'sprout',spr:['moss','moss'],d:'A moss woman. Bursts into 3 Mosslings when she dies.'},
 perchtM:{n:'Masked Percht',hp:560,spd:28,dmg:14,r:9,xp:40,mini:true,gore:'elf',kb:.2,spr:['perchtM','perchtM'],d:'Elite. Drops a chest.'},
 mossG:{n:'Elder Moss',hp:1800,spd:16,dmg:16,r:17,xp:120,mini:true,big:true,gore:'snow',split:6,splitT:'moss',spr:['mossG','mossG'],d:'4:00 mini-boss. Bursts into 6 Moosweibl.'},
 perchtG:{n:'Perchten Chief',hp:3800,spd:24,dmg:18,r:16,xp:200,mini:true,big:true,gore:'elf',kb:.1,spr:['perchtG','perchtG'],d:'7:00 mini-boss. A giant Percht with a ringing belt of bells.'},
 hunt:{n:'Wild Hunt Rider',hp:60,spd:0,dmg:14,r:7,xp:3,gore:'snow',spr:['hunt','hunt'],d:'Ghost riders of the Wild Hunt. Get out of their path.'}});
// ---- Black Forest ground + decor
const GROUND_FOREST=(()=>{const N=192,c=cnv(N,N),x=c.getContext('2d');x.fillStyle='#cdd6d2';x.fillRect(0,0,N,N);
  for(let i=0;i<16;i++){const cx0=Math.random()*N,cy0=Math.random()*N,rw=12+Math.random()*30,rh=4+Math.random()*8;x.fillStyle=['#a8b8ae','#8a9c8e','#dfe6e2'][i%3];for(let yy=-rh;yy<=rh;yy++){const ww=rw*Math.sqrt(1-(yy/rh)**2);for(const o of[0,N,-N])for(const p of[0,N,-N])x.fillRect((cx0-ww+o)|0,(cy0+yy+p)|0,(ww*2)|0,1)}}
  const cols=['#7d8f84','#3a4a3a','#b7c4bd','#5a4a3a'];for(let i=0;i<1100;i++){x.fillStyle=cols[i%4];const a=Math.random()*N|0,b=Math.random()*N|0;x.fillRect(a,b,i%4===1?2:1,1)}
  for(let i=0;i<18;i++){const a=Math.random()*N|0,b=Math.random()*N|0;x.fillStyle='#2e3e2e';x.fillRect(a,b,3,1);x.fillRect(a+1,b-1,1,1)}
  return c})();
function mkPine(seed,h){const r=rngFrom(seed),W2=26,H2=h,g=new PG(W2,H2+4);g.r(12,H2-6,3,8,'#3a2a1c');const L=5;for(let i=0;i<L;i++){const y0=4+i*(H2-10)/L,w=4+i*2.2+r()*1.5;g.poly([[13,y0-3],[13+w,y0+(H2-10)/L+2],[13-w,y0+(H2-10)/L+2]],i%2?'#1c3226':'#22402e');g.r(13-w+1,y0+(H2-10)/L+1,w*2-2,1,'#d8e4e0')}g.p(13,1,'#d8e4e0');g.outline('#08100a');return g.cv()}
function mkDead(seed){const r=rngFrom(seed),g=new PG(26,34);g.l(13,33,13,10,'#3a2e28',3);const br=(x,y,a,l,d)=>{if(d>3||l<2)return;const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;g.l(x,y,x2,y2,d?'#4a3e36':'#3a2e28',Math.max(1,2.4-d*.6));br(x2,y2,a-.5-r()*.4,l*.68,d+1);br(x2,y2,a+.5+r()*.4,l*.62,d+1)};br(13,16,-1.6,9,0);br(13,22,-2.4,6,1);br(13,20,-.7,6,1);g.outline('#0c0806');return g.cv()}
const PINES=[1,2,3,4,5].map(i=>mkPine(i*7717,34+i*6)),DEADS=[1,2,3].map(i=>mkDead(i*3331));
const ROCK=(()=>{const g=new PG(16,10);g.e(8,6,7,4,'#6a7078');g.e(7,5,5,3,'#8a9098');g.r(3,3,8,1,'#dfe6ee');g.outline('#14161a');return g.cv()})();
const SHROOM=(()=>{const g=new PG(9,9);g.r(3,4,3,5,'#e8dcc0');g.e(4.5,3.4,4.4,2.6,'#c8202a');g.p(2.4,2.6,'#fff');g.p(5.6,2,'#fff');g.p(6.6,3.4,'#fff');g.outline('#2a0a0a');return g.cv()})();
const STUMP=(()=>{const g=new PG(14,10);g.r(2,3,10,6,'#5a3e28');g.e(7,3,5,1.8,'#a07a50');g.e(7,3,2.4,.9,'#7a5a3a');g.r(1,8,12,2,'#3a2818');g.outline('#120a06');return g.cv()})();
const SHRINE=(()=>{const g=new PG(14,26);g.r(6,8,2,18,'#5a3e28');g.r(2,2,10,9,'#4a3220');g.poly([[1,3],[7,-1],[13,3]],'#2a1a10');g.r(3,4,8,6,'#1a1008');g.r(6,5,2,4,'#e8dcc0');g.r(5,6,4,1,'#e8dcc0');g.r(9,8,1,2,'#ffe14a');g.outline('#0a0604');return g.cv()})();
function forestChunk(a,b){const k=a*100003+b;let d=chunks.get(k);if(d)return d;const r=rngFrom(hash(a,b)+777);d=[];const X=a*CH,Y=b*CH,home=a===0&&b===0;
  const np=home?2:6+(r()*6|0);for(let i=0;i<np;i++){const x=X+r()*CH,y=Y+r()*CH;if(home&&Math.hypot(x,y)<90)continue;d.push({t:'img',img:PINES[r()*PINES.length|0],x,y})}
  if(r()<.5)d.push({t:'img',img:DEADS[r()*DEADS.length|0],x:X+r()*CH,y:Y+r()*CH});
  for(let i=0;i<(r()*3|0);i++)d.push({t:'img',img:ROCK,x:X+r()*CH,y:Y+r()*CH});
  if(r()<.6){const sx=X+r()*CH,sy=Y+r()*CH;for(let i=0;i<2+(r()*3|0);i++)d.push({t:'img',img:SHROOM,x:sx+r()*20,y:sy+r()*12,glow:'#c8202a'})}
  if(r()<.35)d.push({t:'img',img:STUMP,x:X+r()*CH,y:Y+r()*CH});
  if(r()<.12)d.push({t:'img',img:SHRINE,x:X+r()*CH,y:Y+r()*CH,candle:1});
  chunks.set(k,d);return d}
// ---- fog (a soft blob drawn many times)
const FOGB=(()=>{const c=cnv(96,48),x=c.getContext('2d'),gr=x.createRadialGradient(48,24,4,48,24,46);gr.addColorStop(0,'rgba(215,228,224,.85)');gr.addColorStop(1,'rgba(200,215,210,0)');x.setTransform(1,0,0,.5,0,12);x.fillStyle=gr;x.fillRect(0,0,96,96);return c})();
const STAGES=[
 {id:'village',n:'SNOWY VILLAGE',d:'Krampusnacht in a sleepy Alpine village.',col:'#9fdcff'},
 {id:'forest',n:'THE BLACK FOREST',d:'Fog, wolves, Perchten and the Wild Hunt. Boss: Perchta.',col:'#7affa0',ground:GROUND_FOREST,chunk:forestChunk,night:['#8a9aa0','#4a5a5c'],
  map:{elf:'sprout',elfR:'wolf',deer:'wolf',ginger:'wolf',fat:'percht',shield:'percht',archer:'hexe',snow:'moss',snowS:'sprout',elfBoss:'perchtM',snowG:'mossG',elfGiant:'perchtG'},
  boss:{n:'PERCHTA',spr:'perchtaBoss',col:'#ffe14a',title:'PERCHTA, THE BELLY-SLITTER'},
  mus:{pat:[329.63,0,293.66,329.63,246.94,0],bass:[82.41,73.42,65.41,61.74],wave:'square'},
  events:[[150,'hunt'],[330,'hunt'],[510,'hunt']]},
 {id:'workshop',n:"SANTA'S WORKSHOP",d:'Conveyor belts, toy machines and an elf army.',col:'#ffd23f',soon:true},
 {id:'underworld',n:'THE UNDERWORLD',d:'Krampus\'s lair. Fire, ice and chains.',col:'#ff5a3a',soon:true}];
let STG=STAGES[0];
function setStage(i){STG=STAGES[i]||STAGES[0];chunks.clear();G.fog=[];G.hz=[];if(STG.id==='forest')for(let k=0;k<9;k++)G.fog.push({x:(Math.random()-.5)*W*1.6,y:(Math.random()-.5)*H*1.6,vx:(Math.random()-.5)*10,s:1+Math.random()*1.6})}
function stgUpdate(dt){if(STG.events)for(const[t,k]of STG.events)if(G.t>=t&&!G.events['se'+t]){G.events['se'+t]=1;if(k==='hunt')wildHunt()}
  if(STG.id==='forest'){const p=G.p;let inFog=false;for(const f of G.fog){f.x+=f.vx*dt;if(f.x<p.x-W)f.x+=W*2;if(f.x>p.x+W)f.x-=W*2;if(f.y<p.y-H)f.y+=H*2;if(f.y>p.y+H)f.y-=H*2;if(Math.hypot(f.x-p.x,(f.y-p.y)*2)<40*f.s)inFog=true}G.inFog=inFog}}
function wildHunt(){toast('THE WILD HUNT RIDES!');sfx('siren');sfx('roar');const rows=3+(G.t>400?1:0);for(let r=0;r<rows;r++){const left=Math.random()<.5,y=G.p.y+(r-(rows-1)/2)*44*U+(Math.random()-.5)*16;G.arrows.push({y,left,t:1.8,n:5+(Math.random()*3|0),type:'hunt',fr:SPR.hunt,spd:300})}}
function drawStgOver(T){if(STG.id!=='forest'||!G.fog)return;for(const f of G.fog){const X=f.x-cx,Y=f.y-cy,w=96*f.s,h=48*f.s;if(X<-w||X>W+w||Y<-h||Y>H+h)continue;ctx.globalAlpha=G.inFog?.55:.85;ctx.drawImage(FOGB,Math.round(X-w/2),Math.round(Y-h/2),Math.round(w),Math.round(h))}ctx.globalAlpha=1}
