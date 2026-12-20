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
// ================= STAGE 3: SANTA'S WORKSHOP / STAGE 4: THE UNDERWORLD =================
function overlay(c,col,a,eye){const o=cnv(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=a;x.fillStyle=col;x.fillRect(0,0,o.width,o.height);x.globalAlpha=1;if(eye){x.fillStyle=eye[2];x.fillRect(eye[0],eye[1],2,1)}return o}
function frO(fr,col,a,eye){return fr.map(f=>{const s=overlay(f.s,col,a,eye);return{s,w:whiteOf(s)}})}
// toy soldier (rifle, tall hat)
function soldierSpr(ph){const g=new PG(16,27),a=ph*Math.PI*2,st=Math.sin(a),Y=v=>v+1-Math.abs(st)*.6;
  g.r(4.6,Y(18),2.4,7-Math.max(0,st)*1.4,'#1a1a3a');g.r(8.6,Y(18),2.4,7-Math.max(0,-st)*1.4,'#1a1a3a');g.r(4,25,3.4,1.6,'#0e0e1a');g.r(8.2,25,3.4,1.6,'#0e0e1a');
  g.r(4,Y(10),8,8.4,'#c8202a');g.r(4,Y(10),8,1,'#ffd23f');g.r(7.4,Y(10),1,8,'#ffd23f');g.r(4,Y(17),8,1.4,'#f4f4fa');
  g.r(4.6,Y(5),6.8,5.2,'#f2c29b');g.e(5.8,Y(7.4),1,1,'#e86a6a');g.e(10.2,Y(7.4),1,1,'#e86a6a');g.p(6.6,Y(6.4),'#1a1420');g.p(9.4,Y(6.4),'#1a1420');g.r(7,Y(8.6),2,1,'#1a1420');
  g.r(4.2,Y(-1),7.6,6,'#1a1420');g.r(4.2,Y(3.6),7.6,1,'#ffd23f');g.e(8,Y(-.6),1.6,1.2,'#c8202a');
  g.l(13,Y(5),13,Y(19),'#6b4a2b',1.6);g.l(13,Y(4),13,Y(1),'#9aa4b8',1);g.l(11.6,Y(12),13,Y(12),'#f2c29b',1.4);
  g.outline('#0a0610');return g.cv()}
function nutBruteSpr(ph){const g=new PG(26,36),a=ph*Math.PI*2,st=Math.sin(a),Y=v=>v+1.4-Math.abs(st)*.8;
  g.r(7,Y(25),4.4,9-Math.max(0,st)*1.6,'#f4f4fa');g.r(14.6,Y(25),4.4,9-Math.max(0,-st)*1.6,'#f4f4fa');g.r(6,33,6.4,2.4,'#0e0e1a');g.r(13.6,33,6.4,2.4,'#0e0e1a');
  g.r(5,Y(13),16,12.4,'#1d5e2b');g.r(5,Y(13),16,1.4,'#ffd23f');g.r(12,Y(13),2,12,'#ffd23f');for(let i=0;i<3;i++)g.e(9,Y(16+i*3),.8,.8,'#ffd23f');g.r(5,Y(23.4),16,2,'#1a1420');
  g.r(2,Y(13.4),3.4,9,'#1d5e2b');g.r(20.6,Y(13.4),3.4,9,'#1d5e2b');g.r(2,Y(21.6),3.4,2.6,'#f4f4fa');g.r(20.6,Y(21.6),3.4,2.6,'#f4f4fa');
  g.r(6.6,Y(3),12.8,10.4,'#e8c8a0');g.r(6.6,Y(10.6),12.8,3,'#5a3a20');for(let i=0;i<5;i++)g.r(7.6+i*2.4,Y(10.6),1.4,1.6,'#f4f4fa');
  g.e(10,Y(6.6),1.4,1.1,'#f4f4fa');g.e(16,Y(6.6),1.4,1.1,'#f4f4fa');g.p(10,Y(6.6),'#ff2a2a');g.p(16,Y(6.6),'#ff2a2a');g.l(8.6,Y(4.6),11.4,Y(5.4),'#1a1420',1);g.l(17.4,Y(4.6),14.6,Y(5.4),'#1a1420',1);
  g.r(6,Y(-3),14,6.4,'#1a1420');g.r(6,Y(2.4),14,1,'#ffd23f');g.r(12,Y(-4.6),2,2,'#c8202a');g.l(6.6,Y(9),5,Y(14),'#f4f4fa',1.4);g.l(19.4,Y(9),21,Y(14),'#f4f4fa',1.4);
  g.outline('#0a0610');return g.cv()}
function jackSpr(ph){const g=new PG(14,18),a=ph*Math.PI*2,b=Math.abs(Math.sin(a))*2.4;
  g.r(1.6,9.6,10.8,8,'#9a3ae0');g.r(1.6,9.6,10.8,1.6,'#c87aff');g.r(6.2,9.6,1.6,8,'#ffd23f');g.r(1.6,13,10.8,1.2,'#ffd23f');
  for(let i=0;i<b+3;i+=1.4)g.r(5.6+((i|0)%2),9.6-i,2.6,1,'#c8c8d8');const hy=9.6-b-3;g.e(7,hy-2.6,3.4,3,'#f4ecd8');g.p(5.6,hy-3.4,'#1a1420');g.p(8.4,hy-3.4,'#1a1420');g.r(5.4,hy-1.6,3.2,1,'#e0304a');g.e(7,hy-2.2,.8,.7,'#e0304a');g.r(4,hy-6.4,6,1.6,'#e0304a');
  g.outline('#0a0610');return g.cv()}
function teddySpr(ph,k){const S=v=>v*k,g=new PG(Math.ceil(20*k),Math.ceil(21*k)),a=ph*Math.PI*2,w=Math.sin(a)*.8,Y=v=>S(v+1);
  g.e(S(10),Y(13.6),S(6.6),S(6),'#8a5a30');g.e(S(10),Y(14.6),S(3.6),S(3.6),'#c8905a');g.e(S(5),Y(18.4+w),S(2.4),S(1.8),'#8a5a30');g.e(S(15),Y(18.4-w),S(2.4),S(1.8),'#8a5a30');
  g.e(S(10),Y(6.2),S(5),S(4.4),'#8a5a30');g.e(S(5.6),Y(2.4),S(1.8),S(1.8),'#8a5a30');g.e(S(14.4),Y(2.4),S(1.8),S(1.8),'#8a5a30');g.e(S(10),Y(7.6),S(2),S(1.4),'#c8905a');
  g.p(S(8),Y(5.4),'#ff2a2a');g.p(S(12),Y(5.4),'#1a1420');g.l(S(11),Y(4.2),S(13),Y(6.6),'#e8dcc0',1);g.l(S(10),Y(9),S(10),Y(16),'#e8dcc0',1);g.p(S(10),Y(8),'#1a1420');
  g.outline('#1a0e06');return g.cv()}
function tinDeerSpr(ph,run){const c=reindeer(ph,1,run);return overlay(c,'#a8b4c4',.55)}
// mecha-claus boss: Santa plated in steel
const MECHA_W=frO(frames(p=>santa(p,'walk',1.9),8),'#8a9aa8',.5),MECHA_I=frO(frames(p=>santa(p,'idle',1.9),4),'#8a9aa8',.5);
SPR.mechaBoss={walk:MECHA_W,idle:MECHA_I};
SPR.soldier=frames(p=>soldierSpr(p),4);SPR.nutBrute=frames(p=>nutBruteSpr(p),4);SPR.jack=frames(p=>jackSpr(p),4);SPR.teddy=frames(p=>teddySpr(p,1),4);SPR.teddyS=frames(p=>teddySpr(p,.6),4);SPR.teddyG=frames(p=>teddySpr(p,2.6),4);
SPR.tinDeer=frames(p=>tinDeerSpr(p,false),4);SPR.tinDeerRun=frames(p=>tinDeerSpr(p,true),4);
// ---- underworld sprites
const DEP={...EP,skin:'#c83a3a',skinD:'#8a1a1a',beard:'#2a1a1a',beardD:'#140a0a',eye:'#ffe14a',shoe:'#140a0a'};
const DELF={dElf:{...DEP,hat:'#3a1a2a',hatD:'#1a0a14',tun:'#2a1a24',tunD:'#140a10',trim:'#ff5a1a',leg:'#3a1a2a',legD:'#1a0a14'},dElfR:{...DEP,hat:'#5a0a10',hatD:'#2a0408',tun:'#4a0a10',tunD:'#2a0408',trim:'#ffb040',leg:'#2a1a1a',legD:'#140a0a'}};
for(const k in DELF)SPR[k]=frames(p=>elf(p,DELF[k],1,true,false,false),4);
SPR.hound=frames(p=>wolfSpr(p,1.1,['#3a1010','#1a0606','#7a2a1a','#ffb040'],false),4);SPR.houndRun=frames(p=>wolfSpr(p,1.1,['#3a1010','#1a0606','#ff5a1a','#ffe14a'],true),4);
SPR.brute=frO(frames(p=>krampus(p,'walk',1.25),4),'#5a0a10',.45);SPR.bruteE=frO(frames(p=>krampus(p,'walk',1.55),4),'#1a0a14',.6);SPR.pitLord=frO(frames(p=>krampus(p,'walk',2.4),4),'#ff3a1a',.35);
function shadeSpr(ph,k){const S=v=>v*k,g=new PG(Math.ceil(18*k),Math.ceil(24*k)),a=ph*Math.PI*2,f=Math.sin(a)*1.2,Y=v=>S(v+1.5+f*.4);
  g.poly([[3,8],[15,8],[17,22+f],[13,20],[9,23-f],[5,20],[1,22]].map(([x,y])=>[S(x),Y(y)]),'#9fdcff');g.poly([[5,9],[13,9],[14,19],[9,21],[4,19]].map(([x,y])=>[S(x),Y(y)]),'#dff2ff');
  g.e(S(9),Y(6),S(5),S(5),'#dff2ff');g.e(S(7),Y(6),S(1.2),S(1.6),'#0a1a3a');g.e(S(11),Y(6),S(1.2),S(1.6),'#0a1a3a');g.r(S(7.4),Y(9),S(3.2),S(1),'#0a1a3a');
  g.l(S(3),Y(12),S(0),Y(16+f),'#9fdcff',S(1.2));g.l(S(15),Y(12),S(18),Y(16-f),'#9fdcff',S(1.2));
  g.outline('#1a3a5a');return g.cv()}
SPR.shade=frames(p=>shadeSpr(p,1),4);SPR.shadeS=frames(p=>shadeSpr(p,.6),4);SPR.iceGolem=frames(p=>shadeSpr(p,2.6),4);
function wraithSpr(ph){const g=new PG(20,26),a=ph*Math.PI*2,f=Math.sin(a),Y=v=>v+1+f*.6;
  g.poly([[4,7],[16,7],[18,24],[14,22],[10,25],[6,22],[2,24]].map(([x,y])=>[x,Y(y)]),'#1a1420');g.e(10,Y(6),4.6,4.4,'#1a1420');g.e(8.4,Y(6),1,1,'#ff3a1a');g.e(11.6,Y(6),1,1,'#ff3a1a');
  for(let i=0;i<6;i++)g.r(2+i*.4+(i%2),Y(10+i*2),2,1,'#8a8a9a');for(let i=0;i<6;i++)g.r(15.6-i*.3,Y(10+i*2),2,1,'#8a8a9a');g.l(10,Y(11),10,Y(20),'#5a5a6a',1);
  g.outline('#000000');return g.cv()}
SPR.wraith=frames(p=>wraithSpr(p),4);
function emberSpr(ph){const g=new PG(11,12),a=ph*Math.PI*2,b=Math.abs(Math.sin(a))*1.6;g.e(5.5,7-b,4,3.6,'#ff5a1a');g.e(5.5,6.4-b,2.6,2.2,'#ffd23f');g.p(4,6-b,'#1a0606');g.p(7,6-b,'#1a0606');g.poly([[3,4-b],[5.5,0-b],[8,4-b]],'#ff7a1a');g.outline('#3a0606');return g.cv()}
SPR.ember=frames(p=>emberSpr(p),4);
// final boss: the Antlered One (the watcher, at last)
function antleredSpr(ph,k){const S=v=>v*k,g=new PG(Math.ceil(30*k),Math.ceil(44*k)),a=ph*Math.PI*2,sw=Math.sin(a),Y=v=>S(v+6-Math.abs(sw)*.8);
  g.l(S(12),Y(26),S(11+sw*1.4),S(43),'#0a0810',S(2.6));g.l(S(18),Y(26),S(19-sw*1.4),S(43),'#0a0810',S(2.6));
  g.poly([[9,12],[21,12],[23,30],[7,30]].map(([x,y])=>[S(x),Y(y)]),'#0a0810');g.poly([[11,13],[19,13],[20,28],[10,28]].map(([x,y])=>[S(x),Y(y)]),'#14101c');
  for(let i=0;i<5;i++)g.l(S(10+i*2.4),Y(14+i%2),S(10.6+i*2.4),Y(29),'#2a2238',1);
  g.l(S(9),Y(13),S(3-sw),Y(30),'#0a0810',S(1.6));g.l(S(21),Y(13),S(27+sw),Y(30),'#0a0810',S(1.6));g.l(S(3-sw),Y(30),S(1-sw),Y(34),'#e8e8f0',1);g.l(S(27+sw),Y(30),S(29+sw),Y(34),'#e8e8f0',1);
  g.e(S(15),Y(8),S(4.4),S(5.4),'#e8e4d8');g.e(S(13),Y(8),S(1.2),S(1.8),'#050308');g.e(S(17),Y(8),S(1.2),S(1.8),'#050308');g.p(S(13),Y(8),'#9fdcff');g.p(S(17),Y(8),'#9fdcff');g.r(S(13.4),Y(11.4),S(3.2),S(1),'#050308');
  const ant=(d)=>{g.path([[15+d*2,4],[15+d*6,-1],[15+d*7,-6]].map(([x,y])=>[S(x),Y(y)]),'#d8d0c0',S(1.6),S(1));g.path([[15+d*6,-1],[15+d*10,-2],[15+d*12,-5]].map(([x,y])=>[S(x),Y(y)]),'#d8d0c0',S(1.2),S(1));g.path([[15+d*7,-6],[15+d*9,-8]].map(([x,y])=>[S(x),Y(y)]),'#b8b0a0',S(1),S(1))};ant(-1);ant(1);
  for(let i=0;i<3;i++)g.l(S(11+i*3),Y(20),S(10+i*3+sw),Y(24+i),'#7a7a8a',1);
  g.outline('#9fdcff');return g.cv()}
SPR.antlerBoss={walk:frames(p=>antleredSpr(p,1.7),8),idle:frames(p=>antleredSpr(p*.25,1.7),4)};
Object.assign(ET,{
 soldier:{n:'Toy Soldier',hp:20,spd:26,dmg:7,r:4.5,xp:3,gore:'elf',ranged:true,pk:'cork',spr:['soldier','soldier'],d:'Marches in rows and fires cork shots.'},
 nutBrute:{n:'Nutcracker Brute',hp:80,spd:20,dmg:12,r:8,xp:7,gore:'elf',kb:.25,shield:true,spr:['nutBrute','nutBrute'],d:'A giant nutcracker. Blocks hits from the front.'},
 jack:{n:'Jack Bomb',hp:16,spd:46,dmg:0,r:4.5,xp:3,gore:'elf',explode:true,spr:['jack','jack'],d:'Bounces at you and pops. Hurts other toys too.'},
 tinDeer:{n:'Tin Reindeer',hp:36,spd:26,dmg:12,r:8,xp:6,gore:'snow',charge:true,spr:['tinDeer','tinDeer'],d:'A wind-up reindeer. Aims, then charges in a straight line.'},
 teddy:{n:'Stitched Teddy',hp:50,spd:21,dmg:10,r:6.5,xp:6,gore:'snow',split:2,splitT:'teddyS',spr:['teddy','teddy'],d:'Rips into 2 little teddies when it dies.'},
 teddyS:{n:'Little Teddy',hp:10,spd:36,dmg:5,r:4,xp:1,gore:'snow',spr:['teddyS','teddyS'],d:'Stuffing everywhere.'},
 teddyG:{n:'Big Ted',hp:1800,spd:17,dmg:16,r:17,xp:120,mini:true,big:true,gore:'snow',split:6,splitT:'teddy',spr:['teddyG','teddyG'],d:'4:00 mini-boss. Rips into 6 Stitched Teddies.'},
 dElf:{n:'Damned Elf',hp:10,spd:31,dmg:5,r:4.5,xp:1,gore:'elf',spr:['dElf','dElf'],d:'What happens to naughty elves.'},
 dElfR:{n:'Burning Elf',hp:12,spd:52,dmg:5,r:4.5,xp:2,gore:'elf',spr:['dElfR','dElfR'],d:'Fast, on fire, screaming.'},
 hound:{n:'Hellhound',hp:22,spd:50,dmg:8,r:5.5,xp:3,gore:'elf',charge:true,spr:['hound','hound'],d:'Crouches, then lunges. Burns.'},
 brute:{n:'Lesser Krampus',hp:95,spd:22,dmg:14,r:8,xp:8,gore:'krampus',kb:.25,spr:['brute','brute'],d:'One of Krampus\'s kin. Big and angry.'},
 wraith:{n:'Chain Wraith',hp:28,spd:26,dmg:9,r:5,xp:5,gore:'snow',ranged:true,pk:'chainb',spr:['wraith','wraith'],d:'Throws burning chain links from a distance.'},
 shade:{n:'Frost Shade',hp:60,spd:20,dmg:11,r:6.5,xp:6,gore:'snow',split:2,splitT:'shadeS',spr:['shade','shade'],d:'Splits into 2 small shades.'},
 shadeS:{n:'Shard Shade',hp:12,spd:38,dmg:5,r:4,xp:1,gore:'snow',spr:['shadeS','shadeS'],d:'A splinter of frost.'},
 ember:{n:'Ember Imp',hp:18,spd:48,dmg:0,r:4.5,xp:3,gore:'elf',explode:true,spr:['ember','ember'],d:'Runs at you and bursts into flame.'},
 bruteE:{n:'Krampus Lieutenant',hp:620,spd:28,dmg:16,r:10,xp:45,mini:true,gore:'krampus',kb:.2,spr:['bruteE','bruteE'],d:'Elite. Drops a chest.'},
 iceGolem:{n:'Frost Colossus',hp:2000,spd:16,dmg:18,r:17,xp:130,mini:true,big:true,gore:'snow',split:6,splitT:'shade',spr:['iceGolem','iceGolem'],d:'4:00 mini-boss. Shatters into 6 Frost Shades.'},
 pitLord:{n:'Pit Krampus',hp:4200,spd:24,dmg:20,r:17,xp:220,mini:true,big:true,gore:'krampus',kb:.1,spr:['pitLord','pitLord'],d:'7:00 mini-boss. Krampus\'s eldest.'}});
// ---- grounds
function mkGround(base,blobs,dots,extra){const N=192,c=cnv(N,N),x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,N,N);
  for(let i=0;i<14;i++){const cx0=Math.random()*N,cy0=Math.random()*N,rw=12+Math.random()*30,rh=4+Math.random()*8;x.fillStyle=blobs[i%blobs.length];for(let yy=-rh;yy<=rh;yy++){const ww=rw*Math.sqrt(1-(yy/rh)**2);for(const o of[0,N,-N])for(const p of[0,N,-N])x.fillRect((cx0-ww+o)|0,(cy0+yy+p)|0,(ww*2)|0,1)}}
  for(let i=0;i<1000;i++){x.fillStyle=dots[i%dots.length];x.fillRect(Math.random()*N|0,Math.random()*N|0,1,1)}if(extra)extra(x,N);return c}
const GROUND_WORK=mkGround('#8a5e3a',['#7a5030','#946a44'],['#6a4428','#a07448','#5a3a22'],(x,N)=>{for(let y=0;y<N;y+=12){x.fillStyle='#5a3a22';x.fillRect(0,y,N,1);x.fillStyle='#a87c50';x.fillRect(0,y+1,N,1);for(let i=0;i<4;i++){const xx=(Math.random()*N)|0;x.fillStyle='#5a3a22';x.fillRect(xx,y,1,12)}}});
const GROUND_HELL=mkGround('#4a2e30',['#3a2226','#5a3638','#34364a'],['#2a1416','#6a3a3a','#3a3a4e'],(x,N)=>{for(let i=0;i<7;i++){let px=Math.random()*N,py=Math.random()*N;for(let s=0;s<16;s++){const nx=px+(Math.random()-.5)*14,ny=py+(Math.random()-.5)*14;x.strokeStyle='#ff5a1a';x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();x.fillStyle='#ffb040';x.fillRect(nx|0,ny|0,1,1);px=nx;py=ny}}
  for(let i=0;i<5;i++){const a=Math.random()*N|0,b=Math.random()*N|0;x.fillStyle='#9fdcff';x.fillRect(a,b,6,2);x.fillStyle='#dff2ff';x.fillRect(a+1,b,3,1)}});
// ---- workshop decor
const CRATE=(()=>{const g=new PG(16,15);g.r(1,3,14,12,'#a07448');g.r(1,3,14,1,'#c89a64');g.l(1,3,15,15,'#6a4428',1);g.l(15,3,1,15,'#6a4428',1);g.r(1,8,14,1,'#6a4428');g.outline('#2a180c');return g.cv()})();
const BENCH=(()=>{const g=new PG(30,16);g.r(1,5,28,3,'#8a5a30');g.r(1,5,28,1,'#c89a64');g.r(3,8,2,8,'#5a3a20');g.r(25,8,2,8,'#5a3a20');g.r(6,1,5,4,'#c8202a');g.r(13,2,6,3,'#2f9e44');g.r(21,0,3,5,'#9aa4b8');g.outline('#1a0e06');return g.cv()})();
const MACHINE=(()=>{const g=new PG(26,32);g.r(2,8,22,22,'#5a6a7a');g.r(2,8,22,2,'#8a9aa8');g.r(6,12,14,8,'#1a1a2a');g.r(7,13,5,3,'#7aff6a');g.r(14,13,5,3,'#ff5a5a');for(let i=0;i<3;i++)g.e(8+i*5,25,1.6,1.6,'#ffd23f');g.r(10,0,6,8,'#3a4a5a');g.r(9,0,8,2,'#8a9aa8');g.outline('#0a0e14');return g.cv()})();
const CANEPOLE=(()=>{const g=new PG(8,40);for(let y=0;y<40;y++)g.r(2,y,4,1,((y>>2)%2)?'#e0304a':'#f4f4fa');g.e(4,2,3,2,'#f4f4fa');g.outline('#3a0a14');return g.cv()})();
const GEARD=(()=>{const g=new PG(18,18);g.e(9,9,7,7,'#8a7a5a');for(let i=0;i<8;i++){const a=i/8*6.283;g.r(9+Math.cos(a)*7.4-1.4,9+Math.sin(a)*7.4-1.4,3,3,'#8a7a5a')}g.e(9,9,3,3,'#2a2418');g.outline('#1a140a');return g.cv()})();
function workChunk(a,b){const k=a*100003+b;let d=chunks.get(k);if(d)return d;const r=rngFrom(hash(a,b)+999);d=[];const X=a*CH,Y=b*CH,home=a===0&&b===0;
  if(!home&&r()<.5)d.push({t:'img',img:MACHINE,x:X+40+r()*(CH-80),y:Y+50+r()*(CH-60),press:1});
  for(let i=0;i<1+(r()*3|0);i++)d.push({t:'img',img:CRATE,x:X+r()*CH,y:Y+r()*CH});
  if(r()<.5)d.push({t:'img',img:BENCH,x:X+r()*CH,y:Y+r()*CH});if(r()<.4)d.push({t:'img',img:CANEPOLE,x:X+r()*CH,y:Y+r()*CH});
  if(r()<.4){const px=X+r()*CH,py=Y+r()*CH;for(let i=0;i<2;i++)d.push({t:'pres',v:r()*PRESENTS.length|0,x:px+i*8,y:py})}
  if(r()<.5)d.push({t:'img',img:GEARD,x:X+r()*CH,y:Y+r()*CH,spin:1});
  chunks.set(k,d);return d}
// ---- underworld decor
const BRAZIER=(()=>{const g=new PG(14,22);g.r(6,8,2,14,'#3a3a44');g.r(2,18,10,2,'#3a3a44');g.poly([[1,4],[13,4],[10,9],[4,9]],'#5a5a66');g.r(1,4,12,1,'#8a8a96');g.outline('#0a0a10');return g.cv()})();
const BONES=(()=>{const g=new PG(18,8);g.l(1,6,9,3,'#e8e4d8',1.4);g.l(6,7,16,5,'#e8e4d8',1.4);g.e(12,3,2.6,2.2,'#e8e4d8');g.p(11,3,'#140a0a');g.p(13,3,'#140a0a');g.outline('#2a2220');return g.cv()})();
const CAGE=(()=>{const g=new PG(16,24);for(let i=0;i<5;i++)g.r(1+i*3.4,4,1,18,'#4a4a56');g.r(0,3,16,2,'#6a6a76');g.r(0,21,16,2,'#6a6a76');g.l(8,0,8,3,'#6a6a76',1);g.e(8,15,3,4,'#e8e4d8');g.p(7,14,'#140a0a');g.p(9,14,'#140a0a');g.outline('#0a0a10');return g.cv()})();
const ICESPIKE=(()=>{const g=new PG(14,20);g.poly([[1,19],[5,4],[8,19]],'#9fdcff');g.poly([[6,19],[9,0],[13,19]],'#dff2ff');g.l(9,2,8,17,'#ffffff',1);g.outline('#1a3a5a');return g.cv()})();
const CHAINPOST=(()=>{const g=new PG(10,46);g.r(3,30,4,16,'#2a2a34');for(let y=0;y<32;y+=4)g.r(3+((y>>2)%2),y,3,3,'#6d6878');g.r(1,42,8,4,'#3a3a44');g.outline('#08080c');return g.cv()})();
function hellChunk(a,b){const k=a*100003+b;let d=chunks.get(k);if(d)return d;const r=rngFrom(hash(a,b)+4242);d=[];const X=a*CH,Y=b*CH,home=a===0&&b===0;
  for(let i=0;i<1+(r()*2|0);i++)d.push({t:'img',img:CHAINPOST,x:X+r()*CH,y:Y+r()*CH});if(r()<.6)d.push({t:'img',img:BRAZIER,x:X+r()*CH,y:Y+r()*CH,fire:1});
  for(let i=0;i<(r()*3|0);i++)d.push({t:'img',img:BONES,x:X+r()*CH,y:Y+r()*CH});if(r()<.35)d.push({t:'img',img:CAGE,x:X+r()*CH,y:Y+r()*CH});
  if(r()<.5){const sx=X+r()*CH,sy=Y+r()*CH;for(let i=0;i<2+(r()*2|0);i++)d.push({t:'img',img:ICESPIKE,x:sx+r()*30,y:sy+r()*16})}
  if(!home&&r()<.45)d.push({t:'lava',x:X+40+r()*(CH-80),y:Y+40+r()*(CH-80),r:18+r()*14});
  chunks.set(k,d);return d}
STAGES[2]={id:'workshop',n:"SANTA'S WORKSHOP",d:'Conveyor belts, stamping machines and the elf army. Boss: Mecha-Claus.',col:'#ffd23f',snow:'#ffe8a0',ground:GROUND_WORK,chunk:workChunk,night:['#b8a890','#6a5a70'],
  map:{fat:'nutBrute',shield:'nutBrute',archer:'soldier',ginger:'jack',deer:'tinDeer',snow:'teddy',snowS:'teddyS',snowG:'teddyG'},
  boss:{n:'MECHA-CLAUS',spr:'mechaBoss',col:'#ff3a3a',title:'THE TOYMAKERS BUILT A NEW SANTA'},
  mus:{pat:[523.25,0,659.25,587.33,523.25,0],bass:[130.81,110,98,87.31],wave:'triangle'},events:[[200,'parade'],[420,'parade']]};
STAGES[3]={id:'underworld',n:'THE UNDERWORLD',d:'Krampus\'s lair: fire, ice and chains. Final boss: The Antlered One.',col:'#ff5a3a',snow:'#ff9a5a',ground:GROUND_HELL,chunk:hellChunk,night:['#f0c8c0','#a87080'],
  map:{elf:'dElf',elfR:'dElfR',deer:'hound',fat:'brute',shield:'brute',archer:'wraith',ginger:'ember',snow:'shade',snowS:'shadeS',elfBoss:'bruteE',snowG:'iceGolem',elfGiant:'pitLord'},
  boss:{n:'THE ANTLERED ONE',spr:'antlerBoss',col:'#9fdcff',title:'IT HAS BEEN WATCHING YOU ALL ALONG'},
  mus:{pat:[233.08,0,220,207.65,196,0],bass:[58.27,55,51.91,49],wave:'sawtooth'},events:[[180,'rain'],[360,'rain'],[540,'rain']]};
// belts + presses + lava: stage hazards
const _setStage=setStage;
setStage=function(i){_setStage(i);if(STG.id==='workshop'){G.belts=[];for(let k=0;k<10;k++){const hor=Math.random()<.6;G.belts.push({x:(Math.random()-.5)*900,y:(Math.random()-.5)*700,w:hor?180:28,h:hor?28:180,dx:hor?(Math.random()<.5?1:-1):0,dy:hor?0:(Math.random()<.5?1:-1)})}}};
const _stgUpdate=stgUpdate;
stgUpdate=function(dt){_stgUpdate(dt);const p=G.p;
  if(STG.id==='workshop'){p.belt=0;for(const b of G.belts){if(b.x<p.x-700)b.x+=1400;if(b.x>p.x+700)b.x-=1400;if(b.y<p.y-550)b.y+=1100;if(b.y>p.y+550)b.y-=1100;
      if(p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h){p.x+=b.dx*55*U*dt;p.y+=b.dy*55*U*dt;p.belt=1}
      for(const e of enemiesNear(b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h)/2+8))if(e.x>b.x&&e.x<b.x+b.w&&e.y>b.y&&e.y<b.y+b.h&&!e.boss){e.x+=b.dx*70*U*dt;e.y+=b.dy*70*U*dt}}
    G.pressT=(G.pressT||3)-dt;if(G.pressT<=0){G.pressT=3.2;const c0=Math.floor((p.x-W/2)/CH),c1=Math.floor((p.x+W/2)/CH),r0=Math.floor((p.y-H/2)/CH),r1=Math.floor((p.y+H/2)/CH);
      for(let a=c0;a<=c1;a++)for(let b=r0;b<=r1;b++)for(const o of getChunk(a,b))if(o.press)G.zones.push({k:'press',x:o.x,y:o.y+16,r:26*U,t:0,warn:.9,dur:1.3,life:1})}}
  if(STG.id==='underworld'){G.lavaT=(G.lavaT||0)-dt;if(G.lavaT<=0){G.lavaT=.25;const a0=Math.floor(p.x/CH),b0=Math.floor(p.y/CH);for(let a=a0-1;a<=a0+1;a++)for(let b=b0-1;b<=b0+1;b++)for(const o of getChunk(a,b))if(o.t==='lava'){
      if(Math.hypot(p.x-o.x,(p.y-o.y)*1.4)<o.r){const h=p.hurt;p.hurt=0;hurtPlayer(5);if(p.hurt===0)p.hurt=h}for(const e of enemiesNear(o.x,o.y,o.r))if(!e.boss)dmgEnemy(e,6,0,0,0,null,true)}}}};
const _ev=wildHunt;
function stageEvent(k){if(k==='parade'){toast('THE ELF PARADE IS COMING THROUGH!');sfx('bell');const rows=3;for(let r=0;r<rows;r++){const left=Math.random()<.5,y=G.p.y+(r-1)*44*U;G.arrows.push({y,left,t:1.8,n:7,type:'soldier',fr:SPR.soldier,spd:150})}}
  else if(k==='rain'){toast('THE CEILING IS FALLING!');sfx('siren');for(let i=0;i<14;i++){const x=G.p.x+(Math.random()-.5)*W*.9,y=G.p.y+(Math.random()-.5)*H*.8;G.zones.push({k:'icicle',x,y,r:16*U,t:-i*.12,warn:1,dur:1.5,life:1})}}}
const _su2=stgUpdate;stgUpdate=function(dt){_su2(dt);if(STG.events)for(const[t,k]of STG.events)if(k!=='hunt'&&G.t>=t&&!G.events['sx'+t]){G.events['sx'+t]=1;stageEvent(k)}};
// hazard zones (presses, icicles): update + draw, handled by the existing zone list
function stgZone(z,dt){z.t+=dt;if(z.t<0)return;if(z.t>=z.warn&&!z.hit){z.hit=true;const p=G.p;addShake(4);sfx(z.k==='press'?'slam':'shatter');if(Math.hypot(p.x-z.x,(p.y-z.y)*1.3)<z.r){const h=p.hurt;p.hurt=0;hurtPlayer(z.k==='press'?14:10);if(p.hurt===0)p.hurt=h}for(const e of enemiesNear(z.x,z.y,z.r))if(!e.boss)dmgEnemy(e,60,e.x-z.x,e.y-z.y,200,null,true);spark(z.x,z.y,z.k==='press'?['#9aa4b8','#ffd23f']:['#dff2ff','#9fdcff','#fff'],10,100)}if(z.t>=z.dur)z.life=0}
function drawStgZone(z,T){if(z.t<0)return;const X=z.x-cx,Y=z.y-cy,k=Math.min(1,z.t/z.warn);if(!z.hit){ctx.globalAlpha=.3+.4*k*(Math.sin(T*30)>0?1:.6);pcircle(X,Y,z.r,'#ff2a2a',.6);pcircle(X,Y,z.r*k,'#ff2a2a',.6);ctx.globalAlpha=1;
    if(z.k==='icicle'){const h=(1-k)*140;px(X-2,Y-h-12,4,12,'#dff2ff');px(X-1,Y-h-12,2,12,'#ffffff')}else{const h=(1-k)*20;px(X-10,Y-30-h,20,8,'#5a6a7a');px(X-10,Y-30-h,20,2,'#8a9aa8')}}
  else{const a=Math.max(0,1-(z.t-z.warn)/.4);ctx.globalAlpha=a;pcircle(X,Y,z.r,'#ffffff',.6);ctx.globalAlpha=1}}
function drawStgUnder(T){if(STG.id==='workshop'&&G.belts){for(const b of G.belts){const X=Math.round(b.x-cx),Y=Math.round(b.y-cy);if(X>W||Y>H||X+b.w<0||Y+b.h<0)continue;ctx.fillStyle='#2a2a34';ctx.fillRect(X,Y,b.w,b.h);ctx.fillStyle='#3a3a46';
    const off=Math.floor(T*40)%12;if(b.dx){for(let x=(b.dx>0?off:12-off)-12;x<b.w;x+=12)ctx.fillRect(X+x,Y+3,5,b.h-6)}else{for(let y=(b.dy>0?off:12-off)-12;y<b.h;y+=12)ctx.fillRect(X+3,Y+y,b.w-6,5)}
    ctx.fillStyle='#ffd23f';ctx.fillRect(X,Y,b.w,1);ctx.fillRect(X,Y+b.h-1,b.w,1);ctx.fillRect(X,Y,1,b.h);ctx.fillRect(X+b.w-1,Y,1,b.h)}}
  if(STG.id==='underworld'){const c0=Math.floor(cx/CH),c1=Math.floor((cx+W)/CH),r0=Math.floor(cy/CH),r1=Math.floor((cy+H)/CH);for(let a=c0;a<=c1;a++)for(let b=r0;b<=r1;b++)for(const o of getChunk(a,b))if(o.t==='lava'){const X=o.x-cx,Y=o.y-cy;
    ctx.fillStyle='#3a0a06';ctx.beginPath();ctx.ellipse(Math.round(X),Math.round(Y),o.r+2,(o.r+2)*.7,0,0,6.29);ctx.fill();ctx.fillStyle='#c8300a';ctx.beginPath();ctx.ellipse(Math.round(X),Math.round(Y),o.r,o.r*.7,0,0,6.29);ctx.fill();
    ctx.fillStyle='#ff7a1a';for(let i=0;i<5;i++){const a2=T*.8+i*1.3+o.x,rr=o.r*.55;ctx.fillRect(Math.round(X+Math.cos(a2)*rr),Math.round(Y+Math.sin(a2*1.3)*rr*.6),3,2)}glowPush(X,Y,GLOW_FIRE,.5)}}}
