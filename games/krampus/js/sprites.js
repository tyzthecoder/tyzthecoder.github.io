'use strict';
// ================= sprites =================
const U=1.4;
function whiteOf(c){const o=cnv(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,o.width,o.height);return o}
function mkSprite(rows,pal){const w=Math.max(...rows.map(r=>r.length)),h=rows.length,c=cnv(w,h),x=c.getContext('2d');rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const p=pal[r[i]];if(p){x.fillStyle=p;x.fillRect(i,j,1,1)}}});return c}
class PG{
  constructor(w,h){this.w=w;this.h=h;this.d=new Array(w*h).fill(0)}
  p(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=c}
  r(x,y,w,h,c){w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c)}
  e(cx,cy,rx,ry,c){if(rx<=0||ry<=0)return;if(rx<.75&&ry<.75){this.p(cx,cy,c);return}for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)this.p(x,y,c)}}
  l(x0,y0,x1,y1,c,t){t=t||1;const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2)+1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(t<=1.2)this.p(x,y,c);else this.e(x,y,t/2,t/2,c)}}
  path(pts,c,t0,t1){for(let i=0;i<pts.length-1;i++){const t=t0+(t1-t0)*i/Math.max(1,pts.length-2);this.l(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],c,t)}}
  poly(pts,c){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){const px=x+.5,py=y+.5;let ins=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)ins=!ins}if(ins)this.p(x,y,c)}}
  outline(c){const o=this.d.slice(),w=this.w,h=this.h,d=this.d;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(d[i])continue;if((x>0&&d[i-1])||(x<w-1&&d[i+1])||(y>0&&d[i-w])||(y<h-1&&d[i+w]))o[i]=c}this.d=o}
  cv(){const c=cnv(this.w,this.h),x=c.getContext('2d'),im=x.createImageData(this.w,this.h);for(let i=0;i<this.d.length;i++){let v=this.d[i];if(!v)continue;if(v.length===4)v='#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3];const n=parseInt(v.slice(1),16);im.data[i*4]=n>>16;im.data[i*4+1]=(n>>8)&255;im.data[i*4+2]=n&255;im.data[i*4+3]=255}x.putImageData(im,0,0);return c}}
function shade(h){const n=parseInt(h.slice(1),16);const r=(n>>16)*.55|0,g=((n>>8)&255)*.55|0,b=(n&255)*.55|0;return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}

// ---- Krampus
function krampus(ph,mode,k){
  const S=v=>v*k,w=Math.ceil(28*k),h=Math.ceil(42*k),g=new PG(w,h),a=ph*Math.PI*2,walk=mode==='walk',atk=mode==='atk';
  const bob=walk?Math.abs(Math.sin(a))*1.2:(mode==='idle'?(Math.sin(a)*.5+.5)*.9:0),Y=v=>S(v+4-bob);
  const FD='#2a1c18',F='#45302a',FL='#634638',FB='#80604a',SK='#7a3a30',SKL='#a85848',HN='#efe3c6',HND='#a8956e',HK='#120a0e',T='#e0304a',TL='#ff8a9a',CH='#b9c2ce',CHD='#5d6670',EY='#ffd23f',BK='#8a5a2a',BKD='#5a3a18',BKL='#b07a3e',HUM='#c98f6a',HUMD='#9a6a4a',GB='#f2b632';
  // one cloven hoof, one human foot (folklore)
  const leg=(hx,p,c1,human)=>{const s=walk?Math.sin(p):0,lift=walk?Math.max(0,Math.cos(p))*2.2:0,kx=hx+2.5+s*1.5,ky=35-lift*.5-bob*.5,fx=hx+s*4,fy=40.5-lift;
    g.l(S(hx),Y(26),S(kx),S(ky),c1,S(3.8));
    if(human){g.l(S(kx),S(ky),S(fx),S(fy-1.5),c1,S(2.4));g.l(S(fx),S(fy-2),S(fx),S(fy-.5),HUM,S(2));g.r(S(fx-1.2),S(fy-.8),S(4.4),S(1.6),HUM);g.p(S(fx+3),S(fy-.6),HUMD);g.p(S(fx+2),S(fy-.6),HUMD)}
    else{g.l(S(kx),S(ky),S(fx),S(fy-.5),c1,S(2.4));g.r(S(fx-1.8),S(fy-.6),S(3.8),S(1.8),'#1c1418');g.p(S(fx+.2),S(fy-.4),'#3a2a2a')}};
  const sw=walk?Math.sin(a)*2:(mode==='idle'?Math.sin(a)*.6:0);
  // basket on his back, with a naughty elf's legs kicking out of it
  const kick=Math.sin(a*2)*1.2;
  g.l(S(3.6),Y(11),S(2.6+kick*.5),Y(6),'#2f9e44',S(1.6));g.l(S(6.4),Y(11),S(7.4-kick*.5),Y(6.5),'#2f9e44',S(1.6));
  g.p(S(2.6+kick*.5),Y(7.5),'#d6243a');g.p(S(7.4-kick*.5),Y(8),'#d6243a');g.r(S(1.6+kick*.5),Y(5),S(2.4),S(1.2),'#1d3e22');g.r(S(6.8-kick*.5),Y(5.5),S(2.4),S(1.2),'#1d3e22');
  g.poly([[1.5,10.5],[9.5,10.5],[9,23],[2.5,23]].map(([x,y])=>[S(x),Y(y)]),BK);
  for(let y=12;y<23;y+=2)g.l(S(2),Y(y),S(9.2),Y(y),BKD,1);for(let x=3;x<9;x+=2)for(let y=11;y<23;y+=4)g.p(S(x),Y(y+(x%4?1:0)),BKL);
  g.r(S(1),Y(10),S(9),S(1.4),BKL);
  leg(11,a+Math.PI,FD,false);
  const bhx=7-sw,bhy=25;g.l(S(9.5),Y(17),S(bhx),Y(bhy),FD,S(3));
  g.e(S(12.5),Y(21),S(7.6),S(8.2),F);
  for(let i=0;i<16;i++){const an=i/16*Math.PI*2;g.e(S(12.5+Math.cos(an)*7.4),Y(21+Math.sin(an)*8),S(1.4),S(1.4),i%3?F:FD)}
  g.e(S(14.5),Y(23),S(4.2),S(5.2),FL);g.l(S(15.5),Y(20),S(16.5),Y(26.5),FB,S(1));
  for(const[x0,y0]of[[9,17],[10,23.5],[7.5,21],[12,27],[11,14.5],[16.5,18]])g.l(S(x0),Y(y0),S(x0-1),Y(y0+2.2),FD,1);
  g.l(S(9),Y(11.5),S(13),Y(27),'#3a2414',S(1.4));
  for(let i=0;i<=14;i++){const t=i/14;g.p(S(7.5+t*10),Y(14.5+t*12),i%4===3?GB:i%2?CH:CHD)}
  leg(14.5,a,F,true);
  const hy=10;
  g.e(S(16),Y(hy),S(5.4),S(5.3),F);g.e(S(14.5),Y(hy-2.4),S(3.6),S(2.4),FD);
  g.l(S(12),Y(hy+.5),S(8.2),Y(hy+2.8),FL,S(2.2));g.p(S(9),Y(hy+2.2),SK);
  g.path([[13,hy-3],[11,hy-6],[8,hy-8],[5,hy-8],[3.8,hy-5.8]].map(([x,y])=>[S(x),Y(y)]),HND,S(3.2),S(1.2));
  g.path([[16.5,hy-4],[16,hy-7],[14,hy-9.5],[11,hy-10.2],[9.2,hy-8.6]].map(([x,y])=>[S(x),Y(y)]),HN,S(3.4),S(1.3));
  g.p(S(15.8),Y(hy-6.5),HND);g.p(S(13.5),Y(hy-9),HND);g.p(S(11.2),Y(hy-9.6),HND);
  g.e(S(19.6),Y(hy+2),S(3.6),S(2.7),SK);g.p(S(22.3),Y(hy+1),SKL);g.p(S(19),Y(hy+.6),SKL);
  g.r(S(17.4),Y(hy-1.2),S(2.2),S(1.3),EY);g.p(S(18.9),Y(hy-1.2),'#fff6c0');g.l(S(16.3),Y(hy-2.7),S(20.2),Y(hy-1.6),FD,1);
  for(let i=0;i<11;i++){const t=i/10,tx=20.3+Math.sin(a*(walk?1:.5)+i*.55)*1.3*t,ty=hy+4+i;g.r(S(tx),Y(ty),S(t<.55?2:1),Math.ceil(k),T);if(i<7)g.p(S(tx),Y(ty),TL)}
  g.p(S(18.8),Y(hy+3.6),'#fff');g.p(S(18.8),Y(hy+4.6),'#fff');g.p(S(22),Y(hy+3.6),'#fff');g.p(S(22),Y(hy+4.6),'#fff');
  g.e(S(14),Y(16),S(1.5),S(1.5),GB);g.p(S(13.5),Y(15.4),'#fff3a0');
  const fx=atk?25:17+sw,fy=atk?16.5:24;if(!atk)for(let i=0;i<11;i++){const cx=fx+.6+Math.sin(a+i*.7)*.8*(i/10)+i*.08,cy=fy+1.5+i*1.15;g.p(S(cx),Y(cy),i===10?GB:i%2?CHD:CH);if(k>1.4)g.p(S(cx)+1,Y(cy),i%2?CH:CHD)}
  g.l(S(14),Y(17),S(fx),Y(fy),F,S(3.2));g.l(S(14.5),Y(17.5),S(fx-.5),Y(fy+.3),FL,1);
  g.p(S(fx+1),Y(fy+1),HN);g.p(S(fx),Y(fy+1.6),HN);g.p(S(fx+1.6),Y(fy),HN);
  g.outline(HK);return g.cv()}
// ---- Santa
function santa(ph,mode,k){
  const S=v=>v*k,w=Math.ceil(26*k),h=Math.ceil(39*k),g=new PG(w,h),a=ph*Math.PI*2,walk=mode==='walk',atk=mode==='atk';
  const bob=walk?Math.abs(Math.sin(a))*1.1:(mode==='idle'?(Math.sin(a)*.5+.5)*.8:0),Y=v=>S(v+3-bob);
  const R='#d6243a',RD='#8f1426',RL='#ff6070',W='#f4f4fa',WD='#c4c8d8',SKN='#f2c29b',SKD='#d9906c',B='#241418',GD='#f2b632',BT='#1f1418';
  const leg=(hx,p,c)=>{const s=walk?Math.sin(p):0,lift=walk?Math.max(0,Math.cos(p))*2:0,fx=hx+s*2.6,fy=36.5-lift;g.l(S(hx),Y(28),S(fx),S(fy),c,S(3.6));g.r(S(fx-1.8),S(fy),S(4.8),S(2.6),BT);g.r(S(fx-2),S(fy-.4),S(5),S(1),W)};
  const sw=walk?Math.sin(a)*1.8:0;
  leg(10,a+Math.PI,RD);
  g.l(S(7),Y(18),S(4.5-sw),Y(25),RD,S(3.2));g.e(S(4.5-sw),Y(26),S(1.7),S(1.7),BT);
  g.e(S(13),Y(22),S(8.6),S(7.6),RD);g.e(S(12.2),Y(21.2),S(7.6),S(6.8),R);g.e(S(10),Y(18.5),S(2.4),S(1.6),RL);
  g.r(S(4.6),Y(27.5),S(17),S(2.2),W);g.r(S(4.6),Y(29.2),S(17),S(.8),WD);g.r(S(12.6),Y(15),S(2),S(13),W);
  g.r(S(4.4),Y(22.8),S(17.4),S(2.2),B);g.r(S(12.2),Y(22.3),S(3.2),S(3.2),GD);g.p(S(13.4),Y(23.6),B);
  leg(14.5,a,R);
  g.e(S(14),Y(11),S(4.6),S(4.3),SKN);
  g.e(S(14.3),Y(15.6),S(5.6),S(5.2),WD);g.e(S(13.8),Y(15),S(5.2),S(4.8),W);g.p(S(12),Y(17.5),WD);g.p(S(15),Y(18.5),WD);
  g.e(S(16.6),Y(13),S(2.8),S(1.3),W);g.e(S(18.2),Y(11.6),S(1.4),S(1.2),SKD);g.p(S(16),Y(9.8),'#1a0f14');g.p(S(17.2),Y(12.1),'#ff8a8a');g.l(S(15),Y(8.8),S(17),Y(8.6),W,1);
  const pb=walk?Math.sin(a*2)*.8:0;
  g.poly([[9,9],[19.5,9],[16.5,3],[11,1.5],[5,4.5+pb],[7.5,6.5]].map(([x,y])=>[S(x),Y(y)]),R);g.l(S(16),Y(4),S(13),Y(3),RD,1);g.l(S(8),Y(6.5),S(11),Y(4),RD,1);
  g.r(S(8.4),Y(7.8),S(11.6),S(2.4),W);g.r(S(8.4),Y(9.6),S(11.6),S(.7),WD);g.e(S(4.8),Y(5+pb),S(2),S(2),W);
  const fx=atk?24:17.5+sw,fy=atk?17:24.5;g.l(S(16),Y(18),S(fx),Y(fy),R,S(3.2));g.e(S(fx),Y(fy),S(1.8),S(1.8),BT);g.r(S(fx-2.2+(atk?-.5:0)),Y(fy-2.4),S(2),S(2),W);
  g.outline('#140a0e');return g.cv()}
// ---- Elves / imps
function elf(ph,pal,k,imp,shield,fat){
  const S=v=>v*k,w=Math.ceil(19*k),h=Math.ceil(23*k),g=new PG(w,h),a=ph*Math.PI*2,bob=Math.abs(Math.sin(a))*.8,Y=v=>S(v+1.5-bob);
  const leg=(hx,p,c)=>{const s=Math.sin(p),lift=Math.max(0,Math.cos(p))*1.6,fx=hx+s*2.2,fy=20.6-lift;g.l(S(hx),Y(15.5),S(fx),S(fy),c,S(1.8));g.r(S(fx-1),S(fy),S(3.6),S(1.5),pal.shoe);g.p(S(fx+2.7),S(fy-.6),pal.shoe)};
  const sw=Math.sin(a)*1.4;
  leg(7.5,a+Math.PI,pal.legD);
  if(imp)g.path([[5,14],[2,15.5],[1,13],[1.8,12]].map(([x,y])=>[S(x),Y(y)]),pal.hatD,S(1.2),S(1));
  g.l(S(6),Y(11),S(4.3-sw),Y(14.5),pal.tunD,S(1.8));g.e(S(4.3-sw),Y(15),S(1),S(1),pal.skinD);
  if(fat)g.e(S(8.4),Y(13.4),S(5.4),S(4.2),pal.tun);g.poly([[5,10.5],[11.6,10.5],[12.8,16.4],[3.8,16.4]].map(([x,y])=>[S(x),Y(y)]),pal.tun);g.l(S(11),Y(11),S(12),Y(16),pal.tunD,1);
  for(let x=4;x<13;x+=2){g.p(S(x),Y(16.3),pal.trim);g.p(S(x+1),Y(15.6),pal.trim)}
  g.r(S(4.6),Y(13.1),S(7.8),S(1.3),'#2a1810');g.r(S(8),Y(12.8),S(1.8),S(1.8),'#f2b632');
  leg(9.8,a,pal.leg);
  g.e(S(9.2),Y(7.6),S(3.5),S(3.3),pal.skin);g.l(S(6.4),Y(7.4),S(2.4),Y(4.6),pal.skin,S(1.6));g.p(S(4),Y(5.6),pal.skinD);
  g.e(S(12.5),Y(8.1),S(1.4),S(1.2),pal.skinD);g.p(S(10.7),Y(6.9),pal.eye);g.l(S(9.6),Y(5.6),S(11.8),Y(6.3),'#2a1a1a',1);g.p(S(8),Y(6.3),pal.skinD);g.p(S(8.2),Y(8.2),pal.skinD);
  g.e(S(9.6),Y(10.6),S(3.1),S(2.4),pal.beard);g.p(S(9),Y(12.4),pal.beardD);g.p(S(10.6),Y(11.6),pal.beardD);g.p(S(11.2),Y(9.6),'#5a1a1a');
  if(imp){g.l(S(7),Y(4.6),S(5.2),Y(1.6),pal.hat,S(1.5));g.l(S(10.6),Y(4.6),S(11.8),Y(1.6),pal.hat,S(1.5));g.p(S(5),Y(1.2),pal.bell);g.p(S(12),Y(1.2),pal.bell)}
  else{const tb=Math.sin(a)*.6;g.poly([[5.4,5.6],[12.8,5.6],[10,1.6],[6.5,.4],[2.8,1.4+tb],[4.6,3.2]].map(([x,y])=>[S(x),Y(y)]),pal.hat);g.l(S(9.5),Y(2),S(11.5),Y(5),pal.hatD,1);
    g.r(S(5.2),Y(5),S(7.8),S(1.3),pal.trim);g.e(S(2.6),Y(1.8+tb),S(1.1),S(1.1),pal.bell)}
  const hx=12.6+sw*.6,hy=13.2;g.l(S(10.2),Y(11),S(hx),Y(hy),pal.tun,S(1.8));g.l(S(hx+.6),Y(hy-.6),S(hx+2.6),Y(hy-3.4),'#d8dfe8',1);g.p(S(hx+2.6),Y(hy-3.4),'#fff');g.e(S(hx),Y(hy),S(1),S(1),pal.skin);
  if(shield){g.r(S(12.2),Y(8.6),S(4.4),S(8.6),'#7d8794');g.r(S(12.8),Y(9.2),S(3.2),S(7.4),'#aab4c0');g.r(S(14),Y(9.8),S(.9),S(6.2),'#d6243a');g.r(S(12.9),Y(12.6),S(3),S(.9),'#d6243a')}
  g.outline('#140e18');return g.cv()}
const EP={skin:'#f2c29b',skinD:'#c98f6a',beard:'#eef0f6',beardD:'#aab0c4',eye:'#1a1420',shoe:'#1d3e22',bell:'#ffd23f'};
const ELFP={
  elfG:{...EP,hat:'#2f9e44',hatD:'#1d5e2b',tun:'#2f9e44',tunD:'#1d5e2b',trim:'#d6243a',leg:'#d6243a',legD:'#8f1426'},
  elfR:{...EP,hat:'#d6243a',hatD:'#8f1426',tun:'#c42a3a',tunD:'#7d1622',trim:'#2f9e44',leg:'#f4f4fa',legD:'#b8c0d0',shoe:'#5a1018'},
  elfP:{...EP,hat:'#7b3fbf',hatD:'#4a2380',tun:'#7b3fbf',tunD:'#4a2380',trim:'#ffd23f',leg:'#2a1a40',legD:'#140a20',beard:'#c9cbd6',beardD:'#8a8ea0'},
  impA:{...EP,hat:'#7a1a2a',hatD:'#4a0a14',tun:'#3a1020',tunD:'#22060e',trim:'#111018',leg:'#22060e',legD:'#120308',skin:'#8a4a7a',skinD:'#5a2a50',beard:'#4a2a46',beardD:'#2a1428',eye:'#ffd23f',shoe:'#120308',bell:'#ff5a2a'},
  impB:{...EP,hat:'#2a3a1a',hatD:'#141e0c',tun:'#1d1430',tunD:'#0c0818',trim:'#c42a3a',leg:'#0c0818',legD:'#06040c',skin:'#6a7a44',skinD:'#44502a',beard:'#2a3a1a',beardD:'#141e0c',eye:'#ff3a3a',shoe:'#06040c',bell:'#9dff4a'},
  elfA:{...EP,hat:'#3a7bd5',hatD:'#1f4a8a',tun:'#3a7bd5',tunD:'#1f4a8a',trim:'#f4f4fa',leg:'#f2b632',legD:'#a87a1a'},
  impD:{...EP,hat:'#1a4a4a',hatD:'#0a2424',tun:'#2a1a3a',tunD:'#140a20',trim:'#4ae0d0',leg:'#0a2424',legD:'#041212',skin:'#5a3a8a',skinD:'#3a2060',beard:'#2a1a3a',beardD:'#140a20',eye:'#4affea',shoe:'#041212',bell:'#4affea'},
  elfF:{...EP,hat:'#b05a1a',hatD:'#6a3410',tun:'#c8742a',tunD:'#7a4416',trim:'#2f9e44',leg:'#3a2a1a',legD:'#22180e',beard:'#d8d0c0'},
  elfS:{...EP,hat:'#4a5a6a',hatD:'#2a3440',tun:'#5a6a7a',tunD:'#343e4a',trim:'#d6243a',leg:'#2a3440',legD:'#161c24'},
  impF:{...EP,hat:'#5a2a10',hatD:'#2e1408',tun:'#4a1a10',tunD:'#260c06',trim:'#ff5a2a',leg:'#260c06',legD:'#120604',skin:'#7a3a5a',skinD:'#4a2038',beard:'#3a1a2a',beardD:'#1e0c14',eye:'#ffd23f',shoe:'#120604',bell:'#ff5a2a'},
  impS:{...EP,hat:'#2a2a3a',hatD:'#14141e',tun:'#3a3a4a',tunD:'#1e1e2a',trim:'#9dff4a',leg:'#14141e',legD:'#0a0a10',skin:'#5a4a7a',skinD:'#3a2a50',beard:'#2a2a3a',beardD:'#14141e',eye:'#9dff4a',shoe:'#0a0a10',bell:'#9dff4a'},
  impC:{...EP,hat:'#3a2a5a',hatD:'#1a1030',tun:'#8f1426',tunD:'#4a0a14',trim:'#f2b632',leg:'#1a1030',legD:'#0c0818',skin:'#4a3a6a',skinD:'#2a2040',beard:'#1a1030',beardD:'#0c0818',eye:'#ffd23f',shoe:'#0c0818',bell:'#ff5a2a'}};
function ginger(ph,k){const S=v=>v*k,g=new PG(Math.ceil(15*k),Math.ceil(19*k)),a=ph*Math.PI*2,bob=Math.abs(Math.sin(a))*.8,Y=v=>S(v+1.5-bob);
  const C='#b8682a',CD='#8a4a1a',CL='#d68a44',I='#fff4e8';const sw=Math.sin(a)*1.5;
  const leg=(hx,p,c)=>{const s=Math.sin(p),lift=Math.max(0,Math.cos(p))*1.5,fx=hx+s*2.2,fy=16.4-lift;g.l(S(hx),Y(12),S(fx),S(fy),c,S(2.8));g.p(S(fx-.6),S(fy+.6),I);g.p(S(fx+.6),S(fy+.6),I)};
  leg(6,a+Math.PI,CD);g.l(S(5),Y(9.5),S(1.8-sw),Y(11.5),CD,S(2.5));
  g.e(S(7.3),Y(10.5),S(3.8),S(3.8),C);g.e(S(6.4),Y(9.6),S(1.6),S(1.6),CL);g.p(S(7.4),Y(9),'#e0304a');g.p(S(7.4),Y(11.2),'#2f9e44');
  leg(8.6,a,C);
  g.e(S(7.8),Y(4.8),S(4),S(3.8),C);g.e(S(6.6),Y(3.8),S(1.8),S(1.4),CL);g.p(S(6.6),Y(4.4),I);g.p(S(9.4),Y(4.4),I);g.l(S(5.6),Y(3.2),S(7.2),Y(3.8),CD,1);g.l(S(8.6),Y(3.8),S(10.2),Y(3.2),CD,1);
  g.p(S(6.4),Y(6.2),I);g.p(S(7.4),Y(6.8),I);g.p(S(8.4),Y(6.8),I);g.p(S(9.4),Y(6.2),I);
  g.l(S(9.6),Y(9.5),S(13+sw),Y(11.2),C,S(2.5));g.p(S(12.4+sw),Y(10.3),I);g.p(S(12.4+sw),Y(11.8),I);
  g.outline('#3a1a08');return g.cv()}
function snowman(ph,k){const S=v=>v*k,g=new PG(Math.ceil(21*k),Math.ceil(29*k)),a=ph*Math.PI*2,hop=Math.abs(Math.sin(a))*2.4,Y=v=>S(v+3.5-hop);
  const W='#f4f6fb',WD='#b8c2d6',CO='#22222e',st='#6b4a2b';const wv=Math.sin(a*2);
  g.path([[6,11],[2.5,8+wv],[1,7+wv]].map(([x,y])=>[S(x),Y(y)]),st,S(1.2),S(1));g.path([[14,11],[17.5,8-wv],[19,8.5-wv]].map(([x,y])=>[S(x),Y(y)]),st,S(1.2),S(1));
  g.e(S(10.6),Y(19.4),S(6.6),S(6),WD);g.e(S(10),Y(18.8),S(6),S(5.6),W);
  g.e(S(10.5),Y(11.4),S(4.8),S(4.4),WD);g.e(S(10),Y(11),S(4.4),S(4),W);
  g.e(S(10.3),Y(5.6),S(3.9),S(3.6),WD);g.e(S(10),Y(5.3),S(3.6),S(3.3),W);
  g.p(S(10),Y(10.4),CO);g.p(S(10),Y(12.6),CO);g.p(S(10),Y(17.5),CO);
  g.p(S(8.8),Y(4.8),CO);g.p(S(11.4),Y(4.8),CO);g.l(S(8),Y(3.8),S(9.4),Y(4.2),CO,1);g.l(S(10.8),Y(4.2),S(12.2),Y(3.8),CO,1);g.p(S(9),Y(7.4),CO);g.p(S(10.2),Y(7.8),CO);g.p(S(11.4),Y(7.4),CO);
  g.l(S(11.6),Y(6.1),S(15.8),Y(6.8),'#ff8a1f',S(1.4));
  g.r(S(7.2),Y(-1.2),S(5.8),S(2.8),CO);g.r(S(5.8),Y(1.4),S(8.6),S(1.1),CO);g.r(S(7.2),Y(.6),S(5.8),S(.8),'#d6243a');
  g.r(S(6.4),Y(8.4),S(7.6),S(1.5),'#d6243a');g.l(S(7),Y(9),S(4.6),Y(11.4+Math.sin(a)*.8),'#d6243a',S(1.5));
  g.outline('#1c2236');return g.cv()}
function reindeer(ph,k,run){const S=v=>v*k,g=new PG(Math.ceil(30*k),Math.ceil(26*k)),a=ph*Math.PI*2,bob=run?Math.abs(Math.sin(a))*1.4:Math.abs(Math.sin(a))*.6,Y=v=>S(v+2-bob);
  const B='#6a4428',BD='#44281a',BL='#8a6040',AN='#d8c8a0',AND='#9c8a6a',HK='#1a0f0a';
  const leg=(hx,p,c)=>{const s=Math.sin(p)*(run?3:1.6),lift=Math.max(0,Math.cos(p))*(run?2.2:1);g.l(S(hx),Y(16),S(hx+s*.5),S(20.5-lift*.6),c,S(2));g.l(S(hx+s*.5),S(20.5-lift*.6),S(hx+s),S(24-lift),c,S(1.6));g.r(S(hx+s-1),S(23.6-lift),S(2.4),S(1.2),HK)};
  leg(8,a+Math.PI,BD);leg(19,a,BD);
  g.e(S(14),Y(13.5),S(8.6),S(4.6),B);g.e(S(14),Y(15.6),S(6),S(2),BL);g.l(S(6),Y(12),S(4.4),Y(10),B,S(1.6));g.p(S(4.2),Y(9.6),'#f4f4fa');
  leg(10,a,B);leg(21,a+Math.PI,B);
  g.l(S(21),Y(11),S(24),Y(6.5),B,S(3.4));g.e(S(25.5),Y(6),S(3.2),S(2.4),B);g.e(S(27.6),Y(6.8),S(1.6),S(1.3),BL);g.e(S(28.8),Y(6.6),S(1.1),S(1.1),'#ff2a2a');
  g.p(S(25.6),Y(5.2),'#ff2a2a');g.l(S(23.6),Y(4.8),S(22.6),Y(3.6),B,S(1.3));
  g.path([[24.5,4.2],[24,1.6],[22.4,.2],[20.4,.4]].map(([x,y])=>[S(x),Y(y)]),AN,S(1.2),S(1));g.path([[24,1.6],[25.6,-.2]].map(([x,y])=>[S(x),Y(y)]),AN,S(1),S(1));g.path([[22.4,.2],[22,-1.4]].map(([x,y])=>[S(x),Y(y)]),AND,S(1),S(1));
  g.path([[26,4],[27,1.4],[28.6,0]].map(([x,y])=>[S(x),Y(y)]),AND,S(1.1),S(1));
  g.outline('#120a08');return g.cv()}
const SLEIGH=(()=>{const g=new PG(46,24);g.poly([[6,6],[34,6],[38,16],[4,16]],'#c42a3a');g.poly([[8,7],[33,7],[36,14],[7,14]],'#d6243a');g.r(4,15,35,2,'#f2b632');g.r(6,6,28,1,'#f2b632');
  g.path([[2,20],[38,20],[42,18],[43,15]],'#f2b632',1.6,1.6);g.l(10,17,9,20,'#b07a1a',1.4);g.l(30,17,30,20,'#b07a1a',1.4);g.e(10,4.6,4,2.6,'#8a6a3a');g.e(16,4,3,2.4,'#2f9e44');g.r(15.5,1.6,1,3,'#f2b632');g.e(28,4.4,3.4,2.6,'#3a7bd5');
  g.l(38,10,46,9,'#6a4428',1);g.outline('#1a0f14');return g.cv()})();
const FENCE=(()=>{const g=new PG(30,14);for(let x=1;x<30;x+=5){g.r(x,3,3,11,'#6a4a30');g.r(x,3,1,11,'#8a6a46');g.r(x,1,3,2,'#eef4ff');g.p(x+1,0,'#eef4ff')}g.r(0,6,30,2,'#5a3e28');g.r(0,10,30,2,'#5a3e28');g.r(0,5,30,1,'#eef4ff');g.outline('#1a120c');return g.cv()})();
const YULELOG=(()=>{const g=new PG(16,9);g.e(8,4.5,7,3.6,'#6b4528');g.e(8,3.6,6,2.2,'#8a5e36');g.e(14,4.5,1.8,3.4,'#c89a64');g.e(14,4.5,.9,1.8,'#8a5e36');g.p(5,2,'#1d5e2b');g.p(6,1,'#2f9e44');g.p(7,2,'#d6243a');g.outline('#1a0f0a');return g.cv()})();
const SHARD=(()=>{const g=new PG(9,5);g.poly([[0,2.5],[6,0],[9,2.5],[6,5]],'#9fdcff');g.l(1,2.5,8,2.5,'#ffffff',1);g.outline('#1a3a5a');return g.cv()})();
const CANEB=(()=>{const g=new PG(11,11);g.path([[5.5,10],[5.5,4],[4.5,1.6],[2.6,1],[1,2.4]],'#fff',2,2);for(const[x,y]of[[5.5,9],[5.5,6.5],[5.5,4.2],[3.6,1.2]])g.e(x,y,1,1,'#e0304a');g.outline('#3a0a14');return g.cv()})();
const MARK=mkSprite(["r...r",".r.r.","..r..",".r.r.","r...r"],{r:'#ff2a3a'});
const BOMBP=(()=>{const g=new PG(11,12);g.r(1,4,9,7,'#1a1a2a');g.r(2,5,7,5,'#2a2a3e');g.r(5,4,1,7,'#e0304a');g.r(1,7,9,1,'#e0304a');g.e(3.6,2.6,1.6,1.3,'#e0304a');g.e(7.4,2.6,1.6,1.3,'#e0304a');g.p(5,0,'#ffd23f');g.p(6,1,'#ff7a1a');g.outline('#0a0a10');return g.cv()})();
const GLOBE=(()=>{const g=new PG(11,12);g.e(5.5,5,4.6,4.6,'#bfe4ff');g.e(5.5,5,3.6,3.6,'#dff2ff');g.p(3.5,3,'#fff');g.e(5.5,7.2,2.4,1,'#ffffff');g.r(5,4,1,3,'#1d5e2b');g.r(1.5,9,8,3,'#8a5e36');g.r(2,9,7,1,'#c89a64');g.outline('#1a2a3a');return g.cv()})();
const PILE=(()=>{const g=new PG(22,16);const c=[['#d6243a','#f2b632'],['#2f9e44','#e0304a'],['#3a7bd5','#fff']];[[1,6,9,9],[10,7,10,8],[5,1,9,7]].forEach(([x,y,w,h],i)=>{g.r(x,y,w,h,c[i][0]);g.r(x+(w>>1),y,1,h,c[i][1]);g.r(x,y+(h>>1),w,1,c[i][1])});g.r(0,14,22,2,'#eef4ff');g.outline('#1a0f14');return g.cv()})();
function frames(fn,n){return Array.from({length:n},(_,i)=>{const s=fn(i/n);return{s,w:whiteOf(s)}})}
const SPR={
  krampus:{walk:frames(p=>krampus(p,'walk',1),8),idle:frames(p=>krampus(p,'idle',1),4),atk:frames(()=>krampus(0,'atk',1),1)},
  santa:{walk:frames(p=>santa(p,'walk',1),8),idle:frames(p=>santa(p,'idle',1),4),atk:frames(()=>santa(0,'atk',1),1)},
  krampusBoss:{walk:frames(p=>krampus(p,'walk',1.7),8),idle:frames(p=>krampus(p,'idle',1.7),4)},
  santaBoss:{walk:frames(p=>santa(p,'walk',1.7),8),idle:frames(p=>santa(p,'idle',1.7),4)},
  ginger:frames(p=>ginger(p,1),4),snow:frames(p=>snowman(p,1),4),snowS:frames(p=>snowman(p,.62),4),snowG:frames(p=>snowman(p,2.2),4),
  deer:frames(p=>reindeer(p,1,false),4),deerRun:frames(p=>reindeer(p,1,true),4)};
for(const k in ELFP){const imp=k.startsWith('imp'),big=k==='elfP'||k==='impC',fat=k==='elfF'||k==='impF',sh=k==='elfS'||k==='impS';SPR[k]=frames(p=>elf(p,ELFP[k],big?1.8:fat?1.45:1,imp,sh,fat),4)}
SPR.elfGiant=frames(p=>elf(p,ELFP.elfP,2.6,false),4);SPR.impGiant=frames(p=>elf(p,ELFP.impC,2.6,true),4);
{const j=frames(p=>elf(p,ELFP.elfG,1.35,false),4);SPR.jingle={walk:[...j,...j],idle:[j[0],j[0],j[2],j[2]],atk:[j[1]]}}
function redOf(c){const o=cnv(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(255,30,50,.65)';x.fillRect(0,0,o.width,o.height);return o}
for(const ch of['krampus','santa','jingle'])for(const k of['walk','idle','atk'])for(const f of SPR[ch][k])if(!f.r)f.r=redOf(f.s);

const BALL=(()=>{const g=new PG(9,9);g.e(4.5,4.5,3.2,3.2,'#5d6670');g.e(4,4,2.4,2.4,'#9aa3ad');g.p(3,3,'#e6ecf5');for(const[x,y]of[[4,0],[4,8],[0,4],[8,4]])g.p(x,y,'#5d6670');g.outline('#1a1420');return g.cv()})();
const BAUBLES=['#e0304a','#2f9e44','#3a7bd5','#f2b632'].map(c=>{const g=new PG(8,9);g.r(3,0,2,2,'#c8a040');g.e(4,5,3,3,shade(c));g.e(3.6,4.6,2.6,2.6,c);g.p(2.6,3.6,'#fff');g.outline('#1a1420');return g.cv()});
const GEMS=['#4fb3ff','#5be37a','#ff4a5a'].map(c=>{const g=new PG(7,9);g.poly([[3.5,0],[7,4],[3.5,9],[0,4]],shade(c));g.poly([[3.5,.5],[6,4],[3.5,7.5],[1.2,4]],c);g.p(2,3,'#fff');g.p(3,2,'#fff');g.outline('#10122a');return g.cv()});
const PIE=mkSprite([".kkkkkkk.","kyYyyyYyk","kyrYyrYyk","kYyyyyyYk","knnnnnnnk",".kkkkkkk."],{k:'#2a1608',y:'#e8b25a',Y:'#fff4d0',r:'#7a2030',n:'#a8692e'});
const CHEST=mkSprite([".kkkkkkkkk.","kRRRRgRRRRk","kRrrRgRrrRk","kkkkkykkkkk","kRRRRgRRRRk","kRrrRgRrrRk","kRRRRgRRRRk",".kkkkkkkkk."],{k:'#1a0f14',R:'#8a4a1e',r:'#a8602a',g:'#f2b632',y:'#fff3a0'});
const MAGNET=mkSprite(["....k....","...kyk...","..kyyyk..",".kyyYyyk.",".kyyYyyk.","kyyyyyyyk","kkkkkkkkk","....k...."],{k:'#3a2a10',y:'#f2b632',Y:'#fff'});
const COIN=(()=>{const g=new PG(7,7);g.e(3.5,3.5,3,3,'#b07a1a');g.e(3.2,3.2,2.4,2.4,'#f2b632');g.p(2,2,'#fff3a0');g.r(3,2,1,3,'#b07a1a');g.outline('#3a2a08');return g.cv()})();
const GOLDBAG=(()=>{const g=new PG(9,10);g.e(4.5,6.5,3.6,3.2,'#8a6a3a');g.e(4,6,2.8,2.4,'#a8844a');g.r(3,2,3,2,'#8a6a3a');g.r(2,3.6,5,1,'#d6243a');g.e(4.5,1.2,1.6,1,'#a8844a');g.e(4.5,6.8,1.4,1.4,'#f2b632');g.p(4,6,'#fff3a0');g.outline('#2a1608');return g.cv()})();
const SCHNAPPS=(()=>{const g=new PG(7,13);g.r(3,0,1,2,'#8a4a1a');g.r(2,2,3,2,'#bfe4ff');g.r(1,4,5,8,'#bfe4ff');g.r(2,6,3,5,'#e8c070');g.r(2,7,3,2,'#f4f4fa');g.p(3,7,'#d6243a');g.p(1,5,'#fff');g.outline('#1a2030');return g.cv()})();
const LEBKUCHEN=(()=>{const g=new PG(11,10);g.e(3.5,3.5,3,3,'#a8602a');g.e(7.5,3.5,3,3,'#a8602a');g.poly([[.6,4],[10.4,4],[5.5,9.5]],'#a8602a');for(const[x,y]of[[2,2],[3,1],[5,2],[7,1],[8,2],[9,4],[7,6],[5.5,8],[4,6],[1,4]])g.p(x,y,'#fff');g.e(5.5,4.5,1,1,'#d6243a');g.outline('#3a1a08');return g.cv()})();
const WATCHER=(()=>{const g=new PG(17,52),K='#050308';g.l(8.5,14,8.5,50,K,2.6);g.l(8.5,20,4,34,K,1.4);g.l(8.5,20,13,34,K,1.4);g.l(4,34,3.5,44,K,1);g.l(13,34,13.5,44,K,1);g.e(8.5,11,3,4,K);g.l(8.5,40,6.5,51,K,1.4);g.l(8.5,40,10.5,51,K,1.4);
  g.path([[7,8],[5,5],[2,3],[1,0]],K,1.2,1);g.path([[5,5],[4,1]],K,1,1);g.path([[10,8],[12,5],[15,3],[16,0]],K,1.2,1);g.path([[12,5],[13,1]],K,1,1);g.r(2,22,13,1,K);return g.cv()})();
const CHEST_OPEN=mkSprite([".kkkkkkkkk.","kRRRRgRRRRk","kkkkkkkkkkk","kyyyYyYyyyk","kRRRRgRRRRk","kRrrRgRrrRk","kRRRRgRRRRk",".kkkkkkkkk."],{k:'#1a0f14',R:'#8a4a1e',r:'#a8602a',g:'#f2b632',y:'#ffe58a',Y:'#ffffff'});
const COAL=(()=>{const g=new PG(7,7);g.e(3.5,3.5,3,3,'#24212c');g.p(2,2,'#5a5668');g.p(4,4,'#ff7a1a');g.p(5,3,'#ffb040');g.outline('#0c0a10');return g.cv()})();
function mkPresent(w,h,col,rib){const g=new PG(w+2,h+4);g.r(1,3,w,h,col);g.r(1,2+h,w,1,shade(col));g.r(1+(w>>1),3,1,h,rib);g.r(1,3+(h>>1),w,1,rib);g.e(w/2-.5,1.6,1.4,1.3,rib);g.e(w/2+2.5,1.6,1.4,1.3,rib);g.outline('#1a0f14');return g.cv()}
const PRESENTS=[['#d6243a','#f2b632'],['#2f9e44','#e0304a'],['#3a7bd5','#fff'],['#7b3fbf','#f2b632'],['#f2b632','#d6243a']].map(([a,b],i)=>mkPresent(7+(i%2)*2,6+(i%3),a,b));

// ---- icons 8x8
const IC_PAL={c:'#b3bcc8',C:'#5d6670',k:'#1a1420',n:'#a8692e',N:'#6b4a2b',o:'#ff7a1a',y:'#ffd23f',g:'#c8902a',f:'#5e4337',F:'#8a6a52',h:'#e8dcc0',H:'#9c8a6a',r:'#e0304a',R:'#8f1426',s:'#73402f',b:'#9fdcff',w:'#fff'};
const ICONS={
lash:["......cc",".....c.C","....cC..","...c.c..","..cC....",".c.c....","cC......","c......."],
orbit:["...k....",".k.CC.k.","..CccC..","kCcwccCk",".CccccC.","..CccC..",".k.CC.k.","...k...."],
rods:[".......n","......nN",".....nN.","..n.nN..","...nN.n.","..nNn...",".nN.....","nN......"],
bombs:["...oy...","....o...","..kkkk..",".kCkkkk.",".kkkkok.",".kkokkk.","..kkkk..","........"],
sack:["...rr...","...nn...","..nNNn..",".nNnnNn.",".nnnnnn.",".nNnnnn.","..nnnn..","........"],
bell:["...gg...","..gyyg..","..gyyg..",".gyyyyg.",".gyywyg.","gggggggg","...kk...","........"],
hooves:["........","..ff....","..fF....","..fF....","..fFf...",".fFFFf..",".kk.kk..","........"],
horns:["h......h","hH....Hh",".hH..Hh.","..hHHh..","...hh...","........","........","........"],
tongue:["..ssss..",".s....s.",".s.rr.s.","...rr...","...rR...","...rr...","....r...","........"],
yule:[".gggggg.","..yyyy..","...yy...","....y...","...yy...","..yyyy..",".gggggg.","........"],
fur:["..ffff..",".fFFFFf.","fFfFfFFf","fFFFFFFf","fFfFFfFf",".fFFFFf.","..ffff..","........"],
bigsack:["y......y",".y....y.","..y..y..","........","........","..y..y..",".y....y.","y......y"],
wine:["........",".cccc...",".crrc.c.",".crrcc.c",".crrc..c",".crrcc.c",".cccc.c.","........"],
extra:["...yy...","...yy...","...yy...","yyyyyyyy","yyyyyyyy","...yy...","...yy...","...yy..."],
pie:["........",".kkkkkk.","kyyyyyyk","kyrwyryk","knnnnnnk",".kkkkkk.","........","........"],
shards:["......w.",".....wb.","w..wbb..","wbbbb...","wbbbb...","w..wbb..",".....wb.","......w."],
yulelog:["........","..g.r...",".nnnnnn.","nNnnnnyn","nnnnnnyn",".nnnnnn.","........","........"],
candy:["..wrw...",".r...r..","w.....w.",".......r","......w.",".....r..","....w...","...r...."],
naughty:[".wwwwww.",".wkwkkw.",".wwwwww.",".wkkkww.",".wwwwww.",".wkwkkw.",".wwwrrw.",".wwwwrr."],
luck:["..gg.gg.",".gyyggyg",".gyyyyyg","..gyyyg.","...gyg..","...n....","..n.....","........"],
ledger:["kkkkkkk.","kwwwwwk.","kwkkwwk.","kwwwwwk.","kwkkkwk.","kwwwwwk.","kwrrwwk.","kkkkkkk."],
bomb:["...yo...","....r...",".kkrkkk.",".kkrkkk.",".rrrrrr.",".kkrkkk.",".kkrkkk.","........"],
freeze:["..cccc..",".cwwwwc.","cwwcwwwc","cwwwwwwc",".cwwwwc.","..nnnn..",".nnnnnn.","........"],
santasack:["...rr...","..r..r..","..nnnn..",".nNnnnn.","nNnrrnnn","nnnryrnn","nNnnnnnn",".nnnnnn."],
wrench:[".....cc.","....c..c","....c.cc","...cCc..","..cCc...",".cCc....","cCc.....","cc......"],
gold:["..yyyy..",".yggggy.","yggyyggy","ygyggygy","ygyggygy","yggyyggy",".yggggy.","..yyyy.."]};
const ICON_URL={};for(const k in ICONS)ICON_URL[k]=mkSprite(ICONS[k],IC_PAL).toDataURL();

// ---- world art
const GROUND=(()=>{const N=192,c=cnv(N,N),x=c.getContext('2d');x.fillStyle='#e8eef8';x.fillRect(0,0,N,N);
  for(let i=0;i<14;i++){const cx=Math.random()*N,cy=Math.random()*N,rw=14+Math.random()*30,rh=4+Math.random()*7;x.fillStyle=i%2?'#dfe6f3':'#f1f5fc';for(let yy=-rh;yy<=rh;yy++){const ww=rw*Math.sqrt(1-(yy/rh)**2);for(let o of[0,N,-N])for(let p of[0,N,-N])x.fillRect((cx-ww+o)|0,(cy+yy+p)|0,(ww*2)|0,1)}}
  for(let i=0;i<10;i++){const cx=Math.random()*N,cy=Math.random()*N,rw=8+Math.random()*16;x.fillStyle='#d3dcec';x.fillRect(cx|0,cy|0,rw|0,1);x.fillStyle='#ffffff';x.fillRect(cx|0,(cy-1)|0,(rw*.8)|0,1)}
  const cols=['#dde4f1','#f6f9fe','#d6deed'];for(let i=0;i<1400;i++){x.fillStyle=cols[i%3];x.fillRect(Math.random()*N|0,Math.random()*N|0,1,1)}
  for(let i=0;i<5;i++){const a=Math.random()*N|0,b=Math.random()*N|0;x.fillStyle='#6b5a4c';x.fillRect(a,b,3,1);x.fillRect(a+1,b-1,1,1);x.fillStyle='#eef4ff';x.fillRect(a,b-1,1,1)}
  for(let i=0;i<4;i++){const a=Math.random()*N|0,b=Math.random()*N|0;x.fillStyle='#c8d0e0';x.fillRect(a,b,3,2);x.fillStyle='#9aa4b8';x.fillRect(a,b+1,3,1);x.fillStyle='#f6f9fe';x.fillRect(a,b-1,3,1)}
  return c})();
const GN=192;
function rngFrom(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
function hash(a,b){let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0}
function mkHouse(seed){
  const r=rngFrom(seed),w=58+Math.floor(r()*18),roofH=22,wallH=28,h=roofH+wallH+2,g=new PG(w+2,h+2),lights=[],glows=[],O=1;
  const wall=['#8a3a2c','#5f4432','#3c4c72','#70334e','#4a5a3a'][Math.floor(r()*5)],wD=shade(wall);
  g.r(O+3,O+roofH,w-6,wallH,wall);
  for(let y=roofH+3;y<roofH+wallH;y+=4){g.r(O+3,O+y,w-6,1,wD);for(let x=3+((y>>2)%2)*4;x<w-3;x+=8)g.r(O+x,O+y-3,1,3,wD)}
  g.r(O+3,O+roofH,w-6,2,wD);
  const chx=Math.floor(w*.68);g.r(O+chx,O+1,7,12,'#7a3328');g.r(O+chx,O+4,7,1,'#5a2018');g.r(O+chx,O+8,7,1,'#5a2018');g.r(O+chx-1,O+0,9,2,'#eef4ff');
  for(let y=2;y<roofH+1;y++){const ins=Math.round((1-(y-2)/(roofH-1))*(w/2-6));g.r(O+ins,O+y,w-ins*2,1,y%2?'#3f2c44':'#34243a')}
  for(let y=2;y<roofH*.55;y++){const ins=Math.round((1-(y-2)/(roofH-1))*(w/2-6));g.r(O+ins,O+y,w-ins*2,1,'#eef4ff')}
  {const y=Math.floor(roofH*.55),ins=Math.round((1-(y-2)/(roofH-1))*(w/2-6));for(let x=ins;x<w-ins;x++){const d=(hash(x,seed)%4);for(let j=0;j<d;j++)g.p(O+x,O+y+j,j===d-1?'#c9d6ee':'#eef4ff')}}
  for(let x=1;x<w-1;x++){g.p(O+x,O+roofH+1,'#eef4ff');if(hash(x,seed+1)%5===0){const L=1+hash(x,seed+2)%4;for(let j=0;j<L;j++)g.p(O+x,O+roofH+2+j,j===L-1?'#ffffff':'#bfe4ff')}}
  for(let y=4;y<roofH;y+=3){const ins=Math.round((1-(y-2)/(roofH-1))*(w/2-6));lights.push([O+ins,O+y]);lights.push([O+w-ins-1,O+y])}
  for(let x=3;x<w-3;x+=3)lights.push([O+x,O+roofH+1]);
  const dx=Math.floor(w/2)-4;g.r(O+dx,O+h-16,9,16,'#3a2216');g.r(O+dx+1,O+h-15,7,14,'#4a2c1c');g.p(O+dx+6,O+h-8,'#f2b632');g.r(O+dx-1,O+h-17,11,1,'#eef4ff');
  g.e(O+dx+4.5,O+h-12,3,3,'#1d5e2b');g.e(O+dx+4.5,O+h-12,1.4,1.4,'#4a2c1c');g.p(O+dx+4,O+h-10,'#d6243a');g.p(O+dx+5,O+h-10,'#d6243a');g.p(O+dx+2,O+h-13,'#e0304a');g.p(O+dx+7,O+h-12,'#f2b632');
  for(const wx of[7,w-18]){g.r(O+wx,O+roofH+6,11,11,'#ffd36e');g.r(O+wx+1,O+roofH+7,3,3,'#fff0b8');g.r(O+wx+5,O+roofH+6,1,11,'#5a3a22');g.r(O+wx,O+roofH+11,11,1,'#5a3a22');g.r(O+wx-1,O+roofH+17,13,2,'#eef4ff');glows.push([O+wx+5,O+roofH+11])}
  g.outline('#140a10');
  return{img:g.cv(),w:w+2,h:h+2,lights,glows,chim:[O+chx+3,O]}}
function mkTree(seed){
  const r=rngFrom(seed),h=42+Math.floor(r()*16),w=34,g=new PG(w,h),cx=17,lights=[],orn=['#e0304a','#f2b632','#4ab8ff','#c46aff','#ffffff'];
  g.r(cx-2,h-10,5,10,'#4a2e1c');g.r(cx-2,h-10,1,10,'#6b4528');g.r(cx+2,h-10,1,10,'#2e1a10');g.r(cx-3,h-1,7,1,'#c9d6ee');
  const top=5,bot=h-6,tiers=4;
  for(let t=0;t<tiers;t++){
    const ty=top+t*(bot-top)/tiers*.8,by=Math.min(bot,top+(t+1)*(bot-top)/tiers+2),hw=5+t*3.6;
    g.poly([[cx+.5,ty-2],[cx+hw+.5,by],[cx-hw+.5,by]],'#17482c');
    g.poly([[cx+.5,ty-1],[cx+.5,by-1],[cx-hw+2,by-1]],'#236b40');
    g.poly([[cx,ty+1],[cx-hw*.35,by-2],[cx-hw*.7,by-2]],'#2f8550');
    for(let x=-hw;x<=hw;x++){const yy=by-1+((x+hw)%3===0?1:0);g.p(cx+x+.5,yy,'#eef4ff');if((x+hw)%4===1)g.p(cx+x+.5,yy+1,'#c9d6ee')}
    g.l(cx+.5,ty,cx-hw*.45,ty+(by-ty)*.45,'#eef4ff',1);
    const n=2+t;for(let i=0;i<n;i++){const yy=ty+3+r()*(by-ty-5),span=Math.max(0,(yy-ty+2)/(by-ty+2)*hw-1.5),xx=cx+.5+(r()*2-1)*span;
      if(r()<.45){g.p(xx,yy,orn[r()*orn.length|0]);g.p(xx,yy+1,'#0c2216')}else lights.push([Math.floor(xx),Math.floor(yy)])}}
  g.poly([[cx+.5,0],[cx+1.6,2.4],[cx+3.6,2.6],[cx+2,4],[cx+2.6,6],[cx+.5,4.8],[cx-1.6,6],[cx-1,4],[cx-2.6,2.6],[cx-.6,2.4]],'#ffd23f');g.p(cx,2,'#fff6c0');
  g.outline('#0b1a12');
  return{img:g.cv(),w,h,lights,star:[cx+.5,3]}}
const HOUSES=[1,2,3,4,5,6].map(i=>mkHouse(i*7919));
const TREES=[1,2,3,4,5,6,7,8].map(i=>mkTree(i*104729));
const LAMP=(()=>{const g=new PG(11,40);g.r(5,10,1,28,'#22222e');g.r(3,36,5,2,'#22222e');g.r(2,38,7,1,'#22222e');g.r(4,30,3,1,'#22222e');
  g.r(2,3,7,7,'#22222e');g.r(3,4,5,5,'#ffe08a');g.r(4,5,2,2,'#fffbe0');g.r(1,2,9,1,'#22222e');g.r(4,0,3,2,'#22222e');g.r(1,1,9,1,'#eef4ff');g.r(2,10,7,1,'#22222e');
  g.e(7,16,1.6,1.6,'#d6243a');g.r(5,13,1,2,'#1d5e2b');g.outline('#0c0c14');return g.cv()})();
const CANE=(()=>{const g=new PG(8,20);for(let y=4;y<19;y++)g.r(4,y,2,1,(y%4<2)?'#e0304a':'#fff');g.path([[5,4],[5,2],[3.5,1],[2,2],[1.6,3.6]],'#fff',2,2);g.p(4,1,'#e0304a');g.p(2,2,'#e0304a');g.r(3,19,4,1,'#c9d6ee');g.outline('#1a0f14');return g.cv()})();
const BUSH=(()=>{const g=new PG(18,11);g.e(5,7,4,3.5,'#17482c');g.e(12,7,4.5,3.5,'#17482c');g.e(8.5,5,4.5,4,'#236b40');g.e(7,4,3,2,'#eef4ff');g.e(12,5,2.5,1.5,'#eef4ff');g.e(3.5,6,1.5,1,'#eef4ff');
  g.p(5,8,'#e0304a');g.p(11,8,'#e0304a');g.p(14,7,'#e0304a');g.outline('#0b1a12');return g.cv()})();
const SNOWPILE=(()=>{const g=new PG(16,7);g.e(8,5,7,3,'#c9d6ee');g.e(7.5,4.5,6.5,2.6,'#f4f7fd');g.p(5,3,'#fff');g.outline('#9aa6c0');return g.cv()})();
function mkGlow(s,col){const c=cnv(s,s),x=c.getContext('2d'),g=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,s,s);return c}
const GLOW_BIG=mkGlow(140,'rgba(255,190,110,.5)'),GLOW_MED=mkGlow(56,'rgba(255,200,120,.55)'),GLOW_SM=mkGlow(22,'rgba(255,220,150,.75)');
const GLOW_FIRE=mkGlow(80,'rgba(255,120,40,.8)'),GLOW_PLAYER=mkGlow(300,'rgba(170,180,255,.26)'),GLOW_RED=mkGlow(90,'rgba(255,40,60,.55)'),GLOW_GOLD=mkGlow(60,'rgba(255,220,90,.8)');
const LCOL=['#ff3a4a','#3aff6a','#ffd23f','#4ab8ff'];
const DIG={0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001001001001',8:'111101111101111',9:'111101111001111'};
function mkDigits(col){const o={};for(const d in DIG){const c=cnv(5,7),x=c.getContext('2d');for(let pass=0;pass<2;pass++){x.fillStyle=pass?col:'#1a0f14';for(let i=0;i<15;i++)if(DIG[d][i]==='1'){const px=i%3+1,py=(i/3|0)+1;if(pass)x.fillRect(px,py,1,1);else x.fillRect(px-1,py-1,3,3)}}o[d]=c}return o}
const DW=mkDigits('#fff'),DY=mkDigits('#ffd23f');


