/* All COLOSSUS art, painted in code with Canvas 2D (gradients, outlines, highlights) and turned into
   Phaser spritesheets. Nothing is downloaded. Frames per creature: w0-w3 (walk), atk, hit, dead. */
const Art = (() => {
  const TAU = Math.PI*2;
  const OL = '#12080c';                       // outline colour used on everything
  const FR = ['w0','w1','w2','w3','atk','hit','dead'];
  const mk = (w,h) => { const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
  const rgb = (n,f=0,a=1) => { let r=n>>16&255,g=n>>8&255,b=n&255;
    if (f<0){ const k=1+f; r*=k; g*=k; b*=k; } else { r+=(255-r)*f; g+=(255-g)*f; b+=(255-b)*f; }
    return `rgba(${r|0},${g|0},${b|0},${a})`; };
  const ell = (x,cx,cy,rx,ry,rot=0) => { x.beginPath(); x.ellipse(cx,cy,Math.max(.1,rx),Math.max(.1,ry),rot,0,TAU); };
  const rr = (x,X,Y,w,h,r) => { r=Math.min(r,w/2,h/2); x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+w,Y,X+w,Y+h,r); x.arcTo(X+w,Y+h,X,Y+h,r); x.arcTo(X,Y+h,X,Y,r); x.arcTo(X,Y,X+w,Y,r); x.closePath(); };
  const poly = (x,pts) => { x.beginPath(); pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b)); x.closePath(); };
  const ink = (x,fill,lw=3) => { x.fillStyle=fill; x.fill(); if (lw){ x.lineWidth=lw; x.strokeStyle=OL; x.lineJoin='round'; x.lineCap='round'; x.stroke(); } };
  const ball = (x,cx,cy,r,base) => { const g=x.createRadialGradient(cx-r*.35,cy-r*.45,r*.08,cx,cy,r*1.15); g.addColorStop(0,rgb(base,.45)); g.addColorStop(.5,rgb(base)); g.addColorStop(1,rgb(base,-.5)); return g; };
  const vgrad = (x,y0,y1,base) => { const g=x.createLinearGradient(0,y0,0,y1); g.addColorStop(0,rgb(base,.3)); g.addColorStop(.6,rgb(base)); g.addColorStop(1,rgb(base,-.45)); return g; };
  const shine = (x,cx,cy,rx,ry,a=.45) => { ell(x,cx,cy,rx,ry,-.5); x.fillStyle=`rgba(255,255,255,${a})`; x.fill(); };
  const shadow = (x,cx,cy,rx) => { const g=x.createRadialGradient(cx,cy,0,cx,cy,rx); g.addColorStop(0,'rgba(0,0,0,.5)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; ell(x,cx,cy,rx,rx*.36); x.fill(); };
  function eye(x,cx,cy,r,o={}){
    if (o.glow){ const g=x.createRadialGradient(cx,cy,0,cx,cy,r*2.4); g.addColorStop(0,rgb(o.glow,.4,.9)); g.addColorStop(1,rgb(o.glow,0,0)); x.fillStyle=g; ell(x,cx,cy,r*2.4,r*2.4); x.fill();
      ell(x,cx,cy,r,r*(o.squint?.45:1)); ink(x,rgb(o.glow,.5),2); ell(x,cx-r*.3,cy-r*.3,r*.3,r*.3); x.fillStyle='#fff'; x.fill(); return; }
    ell(x,cx,cy,r,r*(o.squint?.55:1)); ink(x,'#fff',2);
    ell(x,cx+(o.look||0)*r*.35,cy+r*.1,r*.55,r*.55*(o.squint?.6:1)); x.fillStyle=o.iris||'#1a0f14'; x.fill();
    ell(x,cx-r*.25,cy-r*.3,r*.22,r*.22); x.fillStyle='#fff'; x.fill();
    if (o.angry){ x.lineWidth=Math.max(2,r*.5); x.strokeStyle=OL; x.lineCap='round'; x.beginPath(); x.moveTo(cx-r*1.1*o.angry,cy-r*1.5); x.lineTo(cx+r*.9*o.angry,cy-r*.8); x.stroke(); }
  }
  function xeye(x,cx,cy,r){ x.lineWidth=2.5; x.strokeStyle=OL; x.beginPath(); x.moveTo(cx-r,cy-r); x.lineTo(cx+r,cy+r); x.moveTo(cx+r,cy-r); x.lineTo(cx-r,cy+r); x.stroke(); }
  function mouth(x,cx,cy,w,h,teeth=true,open=1){ rr(x,cx-w/2,cy-h*open/2,w,Math.max(2,h*open),h*.4); ink(x,'#3a0610',2);
    if (teeth && open>.3){ x.fillStyle='#fff6e0'; const n=Math.max(2,Math.round(w/5)); for (let i=0;i<n;i++){ const tx=cx-w/2+2+i*(w-4)/n; poly(x,[[tx,cy-h*open/2+1],[tx+(w-4)/n,cy-h*open/2+1],[tx+(w-4)/n/2,cy-h*open/2+h*.35]]); x.fill(); } } }

  const pose = f => { const w=f[0]==='w'?+f[1]:-1; return {w, sw:w<0?0:Math.sin(w/4*TAU), bob:w<0?0:-Math.abs(Math.sin(w/4*TAU))*2.5, atk:f==='atk', hit:f==='hit', dead:f==='dead'}; };

  /* register a horizontal sheet of frames as one Phaser texture. Each frame gets transparent padding so shadows, glows and
     swung weapons are never cut off; Phaser's trim data keeps the frame's logical size (fw x fh), so origins don't move.
     res paints at higher resolution for sharp sprites under camera zoom: the game scales those by t.customData.k (=1/res). */
  function sheet(scene,key,fw,fh,frames,draw,o={}){
    if (scene.textures.exists(key)) return key;
    const pad=o.pad??Math.round(Math.max(fw,fh)*.12)+3, R=o.res||1, W=Math.ceil((fw+2*pad)*R), H=Math.ceil((fh+2*pad)*R);
    const c=mk(W*frames.length,H), x=c.getContext('2d',{willReadFrequently:true}); // software canvas: uploading it to WebGL needs no GPU readback
    frames.forEach((f,i)=>{ x.save(); x.translate(i*W,0); x.beginPath(); x.rect(0,0,W,H); x.clip(); x.scale(R,R); x.translate(pad,pad); draw(x,f,fw,fh); x.restore(); });
    const t=scene.textures.addCanvas(key,c); t.customData.k=1/R;
    frames.forEach((f,i)=>{ const fr=t.add(f,0,i*W,0,W,H); if (pad) fr.setTrim(fw*R,fh*R,-pad*R,-pad*R,W,H); }); return key;
  }
  function single(scene,key,w,h,draw,o){ return sheet(scene,key,w,h,['0'],(x)=>draw(x,w,h),o); }
  // creatures: room for death poses and held items; res ~ the on-screen zoom at 1080p (hero .8, enemy .72, boss 1.1 x camera 1.76) so they stay crisp
  const HERO={pad:22,res:2}, MONS={pad:20,res:1.25}, BOSS={pad:46,res:1.75};

  /* ---------- a two-legged body used by heroes and many monsters ---------- */
  function biped(x,f,S,o){
    const P=pose(f), cx=S/2, gy=S-6;
    shadow(x,cx,gy,S*.3);
    x.save();
    if (P.dead){ x.translate(cx,gy-3); x.rotate(-1.4); x.scale(.95,.85); x.translate(-cx,-(gy-3)); x.globalAlpha=.95; }
    const lean = P.hit?-4:P.atk?2:0, bob=P.bob, tw=o.tw*S, th=o.th*S, legH=(o.legH||.17)*S, legW=(o.legW||.1)*S;
    const hipY=gy-legH-1, ty=hipY-th+5+bob, hr=o.hr*S, hy=ty-hr*.55+(o.headDy||0)*S+bob*.5;
    if (o.back) o.back(x,cx+lean,ty,th,P);
    for (const s of [-1,1]){ // legs + boots
      const sw=P.sw*s*S*.07, lx=cx+s*tw*.24+sw*.4;
      rr(x,lx-legW/2,hipY-2,legW,legH-(s*P.sw>.3?2:0),legW/2); ink(x,vgrad(x,hipY,gy,o.leg??rgbN(o.body,-.3)),2.5);
      ell(x,lx+sw*.5+s*1.5,gy-2,legW*.8,legW*.5); ink(x,rgb(o.boot??0x2b1d18),2.5); }
    const arm=(s,front)=>{ // arms behind / in front of the body
      const sw=(o.arms==='forward'?0:-P.sw*s)*S*.07, ax=cx+s*(tw/2+(o.armOut||0)*S)+lean, ay=ty+th*.22;
      let hx=ax+sw*.3+s*S*.03, hy2=ay+th*.55;
      if (o.arms==='forward'||(P.atk&&s===1)){ hx=ax+s*S*.12+(P.atk?S*.06:0)*(s===1?1:0); hy2=ay+th*.18-(P.atk&&s===1?S*.05:0); }
      if (P.hit){ hx=ax+s*S*.1; hy2=ay-S*.06; }
      x.lineCap='round'; x.strokeStyle=OL; x.lineWidth=(o.armW||.09)*S+3; x.beginPath(); x.moveTo(ax,ay); x.lineTo(hx,hy2); x.stroke();
      x.strokeStyle=rgb(o.sleeve??o.body,front?0:-.25); x.lineWidth=(o.armW||.09)*S; x.stroke();
      const hr2=(o.handR||.065)*S; ell(x,hx,hy2,hr2,hr2); ink(x,ball(x,hx,hy2,hr2,o.hand??o.skin),2);
      if (s===1){ HAND[0]=hx; HAND[1]=hy2; if (o.item) o.item(x,hx,hy2,P,S); }
    };
    arm(-1,false);
    rr(x,cx-tw/2+lean,ty,tw,th,tw*(o.round??.38)); ink(x,vgrad(x,ty,ty+th,o.body),3);         // torso
    if (o.belly!==undefined){ ell(x,cx+lean,ty+th*.62,tw*.3,th*.28); x.fillStyle=rgb(o.belly,0,.9); x.fill(); }
    if (o.chest) o.chest(x,cx+lean,ty,tw,th,P);
    x.save(); x.translate(lean*1.3,0);
    ell(x,cx,hy,hr,hr*(o.hy||.95)); ink(x,ball(x,cx,hy,hr,o.skin),3);                          // head
    shine(x,cx-hr*.35,hy-hr*.45,hr*.28,hr*.16,.35);
    if (o.face) o.face(x,cx,hy,hr,P); else {
      if (P.dead){ xeye(x,cx-hr*.35,hy,hr*.18); xeye(x,cx+hr*.35,hy,hr*.18); }
      else { const er=hr*(o.eyeR||.24); eye(x,cx-hr*.38,hy-hr*.05,er,{angry:o.angry,squint:P.hit,glow:o.glowEye,look:1}); eye(x,cx+hr*.38,hy-hr*.05,er,{angry:o.angry&&-o.angry,squint:P.hit,glow:o.glowEye,look:1}); }
      if (o.mouth) mouth(x,cx,hy+hr*.5,hr*.7,hr*.35,o.teeth,P.atk||P.hit?1.2:.5);
    }
    if (o.hat) o.hat(x,cx,hy,hr,P);
    x.restore();
    arm(1,true);
    x.restore();
  }
  const HAND=[0,0], GLOW={};
  const rgbN = (n,f) => { let r=n>>16&255,g=n>>8&255,b=n&255; const k=1+f; return ((r*k)<<16)|((g*k)<<8)|(b*k|0); };

  /* ---------- heroes ---------- */
  const HEROES = {
    spark:{tw:.36,th:.26,hr:.2,body:0xd8262f,skin:0xffd2a8,belly:0xff9a3c,boot:0x3a1a10,angry:0,
      back:(x,cx,ty,th)=>{ poly(x,[[cx-14,ty+2],[cx+14,ty+2],[cx+20,ty+th+8],[cx-20,ty+th+8]]); ink(x,vgrad(x,ty,ty+th,0x8a1020),2.5); },
      hat:(x,cx,hy,hr,P)=>{ for (let i=0;i<5;i++){ const a=-Math.PI/2+(i-2)*.42, l=hr*(1.25+(i%2)*.35)+(P.w>=0&&P.w%2?2:0);
          poly(x,[[cx+Math.cos(a-.35)*hr*.8,hy-hr*.35+Math.sin(a-.35)*hr*.6],[cx+Math.cos(a)*l,hy-hr*.3+Math.sin(a)*l],[cx+Math.cos(a+.35)*hr*.8,hy-hr*.35+Math.sin(a+.35)*hr*.6]]); ink(x,i%2?'#ffd23f':'#ff6a1f',2); } },
      item:(x,hx,hy,P,S)=>{ x.lineWidth=4; x.strokeStyle=OL; x.beginPath(); x.moveTo(hx,hy+4); x.lineTo(hx+6,hy-14); x.stroke(); x.lineWidth=2.5; x.strokeStyle='#8a5a2a'; x.stroke();
        const fx=hx+6, fy=hy-16, k=P.atk?1.3:1; x.beginPath(); x.moveTo(fx,fy-9*k); x.quadraticCurveTo(fx+6*k,fy,fx,fy+4); x.quadraticCurveTo(fx-6*k,fy,fx,fy-9*k); ink(x,'#ff7a1a',1.5);
        x.beginPath(); x.moveTo(fx,fy-5*k); x.quadraticCurveTo(fx+3,fy+1,fx,fy+3); x.quadraticCurveTo(fx-3,fy+1,fx,fy-5*k); x.fillStyle='#fff1a0'; x.fill(); },
      glow:[6,-16,0xffa030]},
    brick:{tw:.5,th:.3,hr:.15,headDy:.04,body:0xb0743c,skin:0xc9894a,boot:0x4a2a14,angry:1,armW:.14,handR:.1,armOut:.02,round:.22,legW:.13,
      chest:(x,cx,ty,tw,th)=>{ x.strokeStyle='rgba(60,30,10,.6)'; x.lineWidth=2; for (let i=1;i<3;i++){ x.beginPath(); x.moveTo(cx-tw/2+4,ty+th*i/3); x.lineTo(cx+tw/2-4,ty+th*i/3); x.stroke(); }
        x.beginPath(); x.moveTo(cx,ty+3); x.lineTo(cx,ty+th/3); x.moveTo(cx-tw/4,ty+th/3); x.lineTo(cx-tw/4,ty+th*2/3); x.moveTo(cx+tw/4,ty+th/3); x.lineTo(cx+tw/4,ty+th*2/3); x.stroke(); },
      hat:(x,cx,hy,hr)=>{ rr(x,cx-hr*1.05,hy-hr*1.05,hr*2.1,hr*.5,3); ink(x,'#7a4a24',2); }},
    tess:{tw:.34,th:.27,hr:.2,body:0x2a3a52,skin:0xffd9b8,belly:0x3be0ff,boot:0x1a2030,sleeve:0x3a4a66,
      back:(x,cx,ty,th,P)=>{ rr(x,cx-6,ty-6,26,14,4); ink(x,'#4a5a74',2.5); rr(x,cx+12,ty-4+(P.atk?-2:0),22,8,3); ink(x,'#8aa0b8',2.5); },
      hat:(x,cx,hy,hr)=>{ x.beginPath(); x.arc(cx,hy,hr*1.08,Math.PI*1.05,Math.PI*1.95); x.lineTo(cx+hr,hy-hr*.1); x.lineTo(cx-hr,hy-hr*.1); x.closePath(); ink(x,vgrad(x,hy-hr,hy,0x3be0ff),2.5);
        rr(x,cx-hr*.85,hy-hr*.2,hr*1.7,hr*.42,4); ink(x,'rgba(20,40,60,.85)',2); x.fillStyle='#7ff4ff'; x.fillRect(cx-hr*.6,hy-hr*.08,hr*.5,hr*.12); },
      face:(x,cx,hy,hr,P)=>{ if (P.dead){ xeye(x,cx,hy+hr*.4,hr*.15); return; } x.strokeStyle=OL; x.lineWidth=2; x.beginPath(); x.arc(cx,hy+hr*.42,hr*.2,.2,Math.PI-.2); x.stroke(); }},
    gremlin:{tw:.3,th:.22,hr:.24,headDy:.03,body:0x5a3a8a,skin:0x7dff4a,belly:0xb8ff9a,boot:0x2a1a3a,angry:.6,mouth:true,teeth:true,eyeR:.28,
      hat:(x,cx,hy,hr)=>{ for (const s of [-1,1]){ poly(x,[[cx+s*hr*.6,hy-hr*.4],[cx+s*hr*1.9,hy-hr*1.1],[cx+s*hr*.95,hy+hr*.1]]); ink(x,ball(x,cx+s*hr,hy-hr*.4,hr,0x7dff4a),2.5);
        poly(x,[[cx+s*hr*.8,hy-hr*.3],[cx+s*hr*1.5,hy-hr*.8],[cx+s*hr*1,hy]]); x.fillStyle='#ff8aa0'; x.fill(); } },
      item:(x,hx,hy)=>{ ell(x,hx+4,hy+2,7,8); ink(x,'#8a5a2a',2); x.fillStyle='#ffd23f'; x.fillRect(hx+1,hy-1,6,3); }},
    mirror:{tw:.36,th:.28,hr:.19,body:0x8a8ac8,skin:0xe0e0ff,belly:0xc8c8ff,boot:0x3a3a6a,sleeve:0xa0a0e0,glowEye:0x9af0ff,
      hat:(x,cx,hy,hr)=>{ poly(x,[[cx-hr*1.05,hy+hr*.2],[cx-hr*.9,hy-hr*.9],[cx,hy-hr*1.6],[cx+hr*.9,hy-hr*.9],[cx+hr*1.05,hy+hr*.2],[cx+hr*.6,hy+hr*.15],[cx,hy-hr*.2],[cx-hr*.6,hy+hr*.15]]); ink(x,vgrad(x,hy-hr*1.6,hy,0xb8c0ff),2.5);
        x.strokeStyle='rgba(255,255,255,.7)'; x.lineWidth=2; x.beginPath(); x.moveTo(cx-hr*.5,hy-hr*.8); x.lineTo(cx,hy-hr*1.3); x.stroke(); },
      item:(x,hx,hy)=>{ poly(x,[[hx,hy-12],[hx+10,hy-2],[hx,hy+12],[hx-10,hy-2]]); const g=x.createLinearGradient(hx-10,hy-12,hx+10,hy+12); g.addColorStop(0,'#fff'); g.addColorStop(.5,'#9af0ff'); g.addColorStop(1,'#a06aff'); ink(x,g,2.5); }},
    statue:{tw:.42,th:.3,hr:.19,body:0x8e8e94,skin:0xa8a8ae,boot:0x5a5a60,sleeve:0x8e8e94,glowEye:0x7dffea,round:.18,
      chest:(x,cx,ty,tw,th)=>{ x.strokeStyle='rgba(40,40,48,.75)'; x.lineWidth=2; x.beginPath(); x.moveTo(cx-tw*.3,ty+4); x.lineTo(cx-tw*.1,ty+th*.45); x.lineTo(cx-tw*.25,ty+th*.8); x.moveTo(cx+tw*.2,ty+th*.5); x.lineTo(cx+tw*.35,ty+th*.9); x.stroke(); },
      hat:(x,cx,hy,hr)=>{ for (let i=0;i<5;i++){ ell(x,cx-hr*.8+i*hr*.4,hy-hr*.95,hr*.28,hr*.22); ink(x,'#9a9aa0',2); } }},
    crimson:{tw:.34,th:.27,hr:.2,body:0x5a0010,skin:0xff2a3d,belly:0x2a0008,boot:0x1a0004,angry:1,glowEye:0xffd23f,mouth:true,teeth:true,
      back:(x,cx,ty,th,P)=>{ poly(x,[[cx-10,ty],[cx+10,ty],[cx+24+P.sw*3,ty+th+12],[cx,ty+th+6],[cx-24-P.sw*3,ty+th+12]]); ink(x,vgrad(x,ty,ty+th,0x8a0018),2.5); },
      hat:(x,cx,hy,hr)=>{ for (const s of [-1,1]){ poly(x,[[cx+s*hr*.5,hy-hr*.7],[cx+s*hr*1.25,hy-hr*1.7],[cx+s*hr*.95,hy-hr*.4]]); ink(x,'#f0e0c8',2.5); }
        poly(x,[[cx-hr*.55,hy-hr*.85],[cx-hr*.5,hy-hr*1.35],[cx-hr*.2,hy-hr*1.05],[cx,hy-hr*1.5],[cx+hr*.2,hy-hr*1.05],[cx+hr*.5,hy-hr*1.35],[cx+hr*.55,hy-hr*.85]]); ink(x,vgrad(x,hy-hr*1.5,hy-hr*.8,0xffd23f),2); }},
  };
  function hero(scene,id){
    if (id==='duck') return sheet(scene,'h_duck',72,72,FR,(x,f,S)=>duckBody(x,f,S,0xffd83a,true),HERO);
    const H=HEROES[id];
    return sheet(scene,'h_'+id,72,72,FR,(x,f,S)=>{ biped(x,f,S,H); if (H.glow) (GLOW[id]||(GLOW[id]={}))[f]=[HAND[0]+H.glow[0]-S/2, HAND[1]+H.glow[1]-S*.7, H.glow[2]]; },HERO);
  }
  function duckBody(x,f,S,col,hero){
    const P=pose(f), cx=S/2, gy=S-6; shadow(x,cx,gy,S*.3);
    x.save(); if (P.dead){ x.translate(cx,gy-18); x.scale(1,-.9); x.translate(-cx,-(gy-18)); } // belly-up, flipped about the body
    for (const s of [-1,1]){ ell(x,cx+s*7+P.sw*s*4,gy-2,7,3.5); ink(x,'#ff8a00',2); }
    const by=gy-18+P.bob; ell(x,cx-2,by,S*.3,S*.2); ink(x,ball(x,cx-6,by,S*.3,col),3);
    poly(x,[[cx-S*.3,by-4],[cx-S*.42,by-12],[cx-S*.26,by+2]]); ink(x,rgb(col,-.1),2.5);
    ell(x,cx-4,by+2,S*.14,S*.08,-.3); ink(x,rgb(col,-.15),2);
    const hx=cx+S*.12, hy=by-S*.2+(P.hit?2:0); ell(x,hx,hy,S*.17,S*.16); ink(x,ball(x,hx,hy,S*.17,col),3);
    poly(x,[[hx+S*.12,hy-2],[hx+S*.3,hy+(P.atk?-3:1)],[hx+S*.12,hy+5]]); ink(x,'#ff8a00',2); if (P.atk){ poly(x,[[hx+S*.12,hy+4],[hx+S*.27,hy+7],[hx+S*.12,hy+8]]); ink(x,'#ff6a00',2); }
    if (P.dead) xeye(x,hx+3,hy-3,3); else eye(x,hx+3,hy-3,S*.06,{look:1,squint:P.hit});
    if (hero){ rr(x,hx-S*.14,hy-S*.12,S*.3,S*.07,3); ink(x,'#1a1a2a',2); rr(x,hx-2,hy-S*.08,S*.14,S*.07,3); x.fillStyle='#1a1a2a'; x.fill(); } // sunglasses
    x.restore();
  }

  /* ---------- monsters (palette: main colour + accent) ---------- */
  const MON = {
    walker:(x,f,S,c)=>biped(x,f,S,{tw:.34,th:.28,hr:.19,body:rgbN(c.main,-.45),skin:c.main,sleeve:rgbN(c.main,-.35),boot:0x2a1a16,arms:'forward',angry:1,mouth:true,teeth:true,hand:c.main,
      chest:(x,cx,ty,tw,th)=>{ x.strokeStyle='rgba(0,0,0,.35)'; x.lineWidth=2; x.beginPath(); x.moveTo(cx-tw*.35,ty+th*.7); x.lineTo(cx-tw*.1,ty+th*.95); x.lineTo(cx+tw*.15,ty+th*.75); x.lineTo(cx+tw*.4,ty+th*.98); x.stroke(); },
      hat:(x,cx,hy,hr)=>{ x.strokeStyle=rgb(c.main,-.5); x.lineWidth=2; x.beginPath(); x.moveTo(cx+hr*.2,hy-hr*.9); x.lineTo(cx+hr*.45,hy-hr*.4); x.lineTo(cx+hr*.3,hy-hr*.2); x.stroke(); }}),
    runner:(x,f,S,c)=>{ const P=pose(f), cx=S/2, gy=S-6, by=gy-16+P.bob; shadow(x,cx,gy,S*.25);
      x.save(); if (P.dead){ x.translate(cx,gy-4); x.rotate(1.4); x.translate(-cx,-(gy-4)); }
      x.strokeStyle=OL; x.lineWidth=5; x.lineCap='round'; x.beginPath(); x.moveTo(cx-8,by+4); x.quadraticCurveTo(cx-22,by+6,cx-24,by-6+P.sw*3); x.stroke(); x.strokeStyle=rgb(c.main,-.2); x.lineWidth=2.5; x.stroke();
      poly(x,[[cx-26,by-10+P.sw*3],[cx-21,by-5+P.sw*3],[cx-28,by-3+P.sw*3]]); ink(x,rgb(c.main,-.2),2);
      for (const s of [-1,1]){ x.strokeStyle=OL; x.lineWidth=5; x.beginPath(); x.moveTo(cx+s*4,by+6); x.lineTo(cx+s*6+P.sw*s*6,gy-2); x.stroke(); x.strokeStyle=rgb(c.main,-.35); x.lineWidth=2.5; x.stroke(); }
      ell(x,cx,by,S*.2,S*.18); ink(x,ball(x,cx,by,S*.2,c.main),3);
      for (const s of [-1,1]){ poly(x,[[cx+s*6,by-10],[cx+s*14,by-24],[cx+s*12,by-8]]); ink(x,rgb(c.acc,0),2.5); }
      for (const s of [-1,1]){ poly(x,[[cx+s*8,by],[cx+s*24,by-8-(P.w%2)*4],[cx+s*20,by+4],[cx+s*12,by+6]]); ink(x,rgb(c.main,-.3,.95),2); }
      if (P.dead){ xeye(x,cx-5,by-2,3); xeye(x,cx+5,by-2,3); } else { eye(x,cx-5,by-3,4,{angry:1,squint:P.hit}); eye(x,cx+5,by-3,4,{angry:-1,squint:P.hit}); }
      mouth(x,cx,by+6,10,6,true,P.atk||P.hit?1.3:.6); x.restore(); },
    tank:(x,f,S,c)=>biped(x,f,S,{tw:.56,th:.34,hr:.14,headDy:.05,body:c.main,skin:rgbN(c.main,.1),belly:rgbN(c.main,.35),sleeve:c.main,armW:.15,handR:.11,legW:.15,legH:.14,angry:1,mouth:true,teeth:true,round:.45,boot:0x2a1a12,
      item:(x,hx,hy,P)=>{ x.save(); x.translate(hx,hy); x.rotate(P.atk?-.2:.6); rr(x,-4,-30,9,34,4); ink(x,'#6a4022',2.5); for (let i=0;i<3;i++){ poly(x,[[4,-28+i*8],[10,-25+i*8],[4,-22+i*8]]); ink(x,'#d8d8d8',1.5); } x.restore(); },
      hat:(x,cx,hy,hr)=>{ for (const s of [-1,1]){ poly(x,[[cx+s*hr*.5,hy-hr*.6],[cx+s*hr*1.2,hy-hr*1.4],[cx+s*hr*.95,hy-hr*.3]]); ink(x,'#f0e6c8',2); } }}),
    spitter:(x,f,S,c)=>{ const P=pose(f), cx=S/2, gy=S-6; shadow(x,cx,gy,S*.32);
      x.save(); if (P.dead){ x.translate(cx,gy); x.scale(1.15,.45); x.translate(-cx,-gy); }
      for (let i=0;i<5;i++){ const a=Math.PI*(.15+i*.175), l=S*.32; poly(x,[[cx+Math.cos(a)*S*.15,gy-6],[cx+Math.cos(a)*l+P.sw*2,gy-4+Math.sin(a)*4],[cx+Math.cos(a)*S*.2,gy-2]]); ink(x,rgb(c.acc,-.2),2); }
      const by=gy-S*.28+P.bob*.5; ell(x,cx,by,S*.27,S*.24); ink(x,ball(x,cx,by,S*.27,c.main),3);
      for (let i=0;i<6;i++){ const a=i/6*TAU; ell(x,cx+Math.cos(a)*S*.16,by+Math.sin(a)*S*.13,S*.04,S*.04); x.fillStyle=rgb(c.acc,.2,.9); x.fill(); }
      const open=P.atk?1:P.hit?.8:.35; ell(x,cx,by+S*.05,S*.15,S*.12*open+2); ink(x,'#3a0610',2.5);
      if (open>.5){ x.fillStyle='#fff6e0'; for (let i=0;i<5;i++){ poly(x,[[cx-S*.12+i*S*.06,by+S*.05-S*.12*open+2],[cx-S*.09+i*S*.06,by+S*.05-S*.12*open+8],[cx-S*.06+i*S*.06,by+S*.05-S*.12*open+2]]); x.fill(); } }
      if (P.atk){ const g=x.createRadialGradient(cx,by+S*.05,0,cx,by+S*.05,S*.12); g.addColorStop(0,rgb(c.acc,.5)); g.addColorStop(1,rgb(c.acc,0,0)); x.fillStyle=g; ell(x,cx,by+S*.05,S*.12,S*.12); x.fill(); }
      if (P.dead){ xeye(x,cx,by-S*.12,4); } else eye(x,cx,by-S*.12,S*.08,{angry:1,squint:P.hit,iris:rgb(c.acc,-.4)});
      x.restore(); },
    ghost:(x,f,S,c)=>{ const P=pose(f), cx=S/2, gy=S-6, by=gy-S*.36+Math.sin((P.w<0?0:P.w)/4*TAU)*2;
      const g=x.createRadialGradient(cx,by,2,cx,by,S*.45); g.addColorStop(0,rgb(c.main,.3,.35)); g.addColorStop(1,rgb(c.main,0,0)); x.fillStyle=g; x.fillRect(0,0,S,S);
      shadow(x,cx,gy,S*.18);
      x.save(); x.globalAlpha=P.dead?.45:.95;
      x.beginPath(); x.arc(cx,by,S*.24,Math.PI,0); const w=P.w<0?0:P.w;
      for (let i=0;i<=6;i++){ const tx=cx+S*.24-i*S*.08, ty=by+S*.3+((i+w)%2?S*.07:0); x.lineTo(tx,ty); }
      x.closePath(); ink(x,vgrad(x,by-S*.24,by+S*.35,c.main),3);
      for (const s of [-1,1]){ x.strokeStyle=OL; x.lineWidth=5; x.lineCap='round'; x.beginPath(); x.moveTo(cx+s*S*.2,by+4); x.lineTo(cx+s*S*(P.atk?.4:.33),by+(P.atk?-8:10)); x.stroke(); x.strokeStyle=rgb(c.main,-.1,.95); x.lineWidth=2.5; x.stroke(); }
      if (P.dead){ xeye(x,cx-6,by-2,3); xeye(x,cx+6,by-2,3); }
      else { eye(x,cx-6,by-3,S*.07,{glow:c.acc,squint:P.hit}); eye(x,cx+6,by-3,S*.07,{glow:c.acc,squint:P.hit}); }
      ell(x,cx,by+S*.09,S*.06,S*.06*(P.atk?1.4:.8)); ink(x,'#1a0610',2); x.restore(); },
    bomber:(x,f,S,c)=>{ const P=pose(f), cx=S/2, gy=S-6, by=gy-S*.3+P.bob; shadow(x,cx,gy,S*.26);
      x.save(); if (P.dead){ x.globalAlpha=.6; }
      for (const s of [-1,1]){ x.strokeStyle=OL; x.lineWidth=5; x.lineCap='round'; x.beginPath(); x.moveTo(cx+s*6,by+10); x.lineTo(cx+s*8+P.sw*s*5,gy-2); x.stroke(); x.strokeStyle='#333'; x.lineWidth=2.5; x.stroke(); }
      const hot=P.atk?0xff3b1f:c.main; ell(x,cx,by,S*.25,S*.25); ink(x,ball(x,cx,by,S*.25,hot),3);
      rr(x,cx-5,by-S*.3,10,7,2); ink(x,'#777',2); x.strokeStyle='#8a6a3a'; x.lineWidth=2.5; x.beginPath(); x.moveTo(cx,by-S*.3); x.quadraticCurveTo(cx+8,by-S*.42,cx+4,by-S*.48); x.stroke();
      const sp=x.createRadialGradient(cx+4,by-S*.48,0,cx+4,by-S*.48,P.atk?10:6); sp.addColorStop(0,'#fff'); sp.addColorStop(.4,'#ffd23f'); sp.addColorStop(1,'rgba(255,80,0,0)'); x.fillStyle=sp; ell(x,cx+4,by-S*.48,10,10); x.fill();
      if (P.dead){ xeye(x,cx-6,by-2,3); xeye(x,cx+6,by-2,3); } else { eye(x,cx-6,by-2,S*.07,{angry:1,squint:P.hit}); eye(x,cx+6,by-2,S*.07,{angry:-1,squint:P.hit}); }
      mouth(x,cx,by+8,12,6,true,P.atk?1.4:.7); x.restore(); },
    slime:(x,f,S,c)=>{ const P=pose(f), cx=S/2, gy=S-6, sq=P.w<0?0:Math.sin(P.w/4*TAU); shadow(x,cx,gy,S*.32);
      const w=S*(.3+sq*.03)*(P.dead?1.3:1), h=S*(.24-sq*.03)*(P.dead?.4:1), by=gy-h;
      x.beginPath(); x.moveTo(cx-w,gy-2); x.bezierCurveTo(cx-w,by-h*.9,cx+w,by-h*.9,cx+w,gy-2); x.closePath();
      x.globalAlpha=.92; ink(x,ball(x,cx-4,by,w,c.main),3); x.globalAlpha=1;
      ell(x,cx-w*.2,by-h*.1,w*.5,h*.35); x.fillStyle=rgb(c.acc,.3,.35); x.fill(); shine(x,cx-w*.45,by-h*.45,w*.2,h*.12,.6);
      if (P.dead){ xeye(x,cx-7,gy-h*.9,3); xeye(x,cx+7,gy-h*.9,3); } else { eye(x,cx-7,gy-h*1.05,S*.07,{angry:1,squint:P.hit}); eye(x,cx+7,gy-h*1.05,S*.07,{angry:-1,squint:P.hit}); }
      mouth(x,cx,gy-h*.45,12,6,false,P.atk?1.3:.5); },
    charger:(x,f,S,c)=>{ const P=pose(f), cx=S/2, gy=S-6, by=gy-S*.24+P.bob*.6; shadow(x,cx,gy,S*.34);
      x.save(); if (P.dead){ x.translate(cx,gy-6); x.scale(1,-.8); x.translate(-cx,-(gy-6)); }
      for (let i=0;i<3;i++) for (const s of [-1,1]){ x.strokeStyle=OL; x.lineWidth=4; x.lineCap='round'; x.beginPath(); x.moveTo(cx-10+i*10,by+6); x.lineTo(cx-12+i*10+s*P.sw*4*(i%2?1:-1),gy-2); x.stroke(); }
      ell(x,cx-4,by,S*.3,S*.2); ink(x,ball(x,cx-6,by,S*.3,c.main),3);
      x.strokeStyle=rgb(c.main,-.45); x.lineWidth=2; x.beginPath(); x.moveTo(cx-4,by-S*.18); x.lineTo(cx-4,by+S*.18); x.stroke();
      shine(x,cx-14,by-8,8,4,.4);
      const hx=cx+S*.22; ell(x,hx,by+2,S*.12,S*.11); ink(x,ball(x,hx,by,S*.12,rgbN(c.main,-.2)),3);
      poly(x,[[hx+4,by-4],[hx+S*.28+(P.atk?4:0),by-S*.12],[hx+8,by+4]]); ink(x,'#f0e6c8',2.5);
      if (P.dead) xeye(x,hx,by-2,3); else eye(x,hx,by-2,S*.05,{angry:1,glow:P.atk?0xff3b1f:0,squint:P.hit});
      x.restore(); },
  };
  const monKey = (kind,c) => `m_${kind}_${c.main.toString(16)}_${(c.size||64)}`;
  function monster(scene,kind,c){ const S=c.size||64; return sheet(scene,monKey(kind,c),S,S,FR,(x,f,s)=>{ if (c.boss) bossDeco(x,f,s,c,true); MON[kind](x,f,s,c); if (c.boss) bossDeco(x,f,s,c,false); },c.boss?BOSS:MONS); }
  function bossDeco(x,f,S,c,behind){ // crowns, spikes and a glow for mini-bosses
    const P=pose(f), cx=S/2;
    if (behind) return;
    if (P.dead) return;
    const cy=S*.16; poly(x,[[cx-S*.12,cy+S*.07],[cx-S*.14,cy-S*.05],[cx-S*.06,cy],[cx,cy-S*.08],[cx+S*.06,cy],[cx+S*.14,cy-S*.05],[cx+S*.12,cy+S*.07]]); ink(x,vgrad(x,cy-S*.08,cy+S*.07,0xffd23f),2.5);
    ell(x,cx,cy+S*.02,S*.02,S*.02); x.fillStyle='#ff2a3d'; x.fill();
  }

  /* ---------- the Colossus: a huge hunched demon built from parts the game animates: body (+ two wound overlays that
     show more as its HP drops), lower jaw, four eyes and two clawed hands. COL is the layout, in body pixels from the
     body's origin, used by the game and by the menu art. ---------- */
  const COL = {W:480, H:520, ox:240, oy:310, eyes:[[-74,-50,1],[74,-50,1],[-132,-104,.6],[132,-104,.6]], jaw:[0,66], mouth:[0,80], claws:[[-182,62],[182,62]], claw:[.22,.1], r:175};
  const STYLE = { shield:{horn:[1.2,1,40], spike:0xe8dcc0}, split:{horn:[.75,.35,34], spike:0xb8ffc0}, flip:{horn:[1.05,-.45,30], spike:0xc8d8ff}, hell:{horn:[.95,.2,26], spike:0x3bffea} };
  const BLOOD='#6e000e', BLOOD2='#b0001c', BONE=0xe8dcc0;
  const seeded = s => () => { s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  function drip(x,X,Y,len,w=5){ x.fillStyle=BLOOD; x.beginPath(); x.moveTo(X-w/2,Y); x.lineTo(X+w/2,Y); x.lineTo(X+w*.3,Y+len); x.arc(X,Y+len,w*.45,0,Math.PI); x.closePath(); x.fill();
    x.fillStyle='rgba(255,90,90,.45)'; x.fillRect(X-w*.25,Y+1,Math.max(1,w*.18),len*.7); }
  // a tapered curved shape along a cubic curve (horns, talons, spikes)
  function taper(x,P,w,fill,lw=3.5,ridges){ const B=t=>{ const u=1-t; return [0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k]); };
    const N=22, A=[], Z=[]; const nrm=t=>{ const a=B(Math.min(1,t+.01)), b=B(Math.max(0,t-.01)), dx=a[0]-b[0], dy=a[1]-b[1], d=Math.hypot(dx,dy)||1; return [-dy/d,dx/d]; };
    for (let i=0;i<=N;i++){ const t=i/N, p=B(t), n=nrm(t), ww=w*Math.pow(1-t,.8)/2+.6; A.push([p[0]+n[0]*ww,p[1]+n[1]*ww]); Z.unshift([p[0]-n[0]*ww,p[1]-n[1]*ww]); }
    poly(x,A.concat(Z)); ink(x,fill,lw);
    if (ridges){ x.strokeStyle='rgba(25,8,4,.5)'; x.lineWidth=2.2; for (let i=2;i<N-3;i+=2){ const t=i/N, p=B(t), n=nrm(t), ww=w*Math.pow(1-t,.8)/2*.85; x.beginPath(); x.moveTo(p[0]+n[0]*ww,p[1]+n[1]*ww); x.lineTo(p[0]-n[0]*ww,p[1]-n[1]*ww); x.stroke(); } }
    return B(1); }
  const tipGrad = (x,a,b,base) => { const g=x.createLinearGradient(a[0],a[1],b[0],b[1]); g.addColorStop(0,rgb(base,-.3)); g.addColorStop(.55,rgb(base,0)); g.addColorStop(1,'#241008'); return g; };
  function bodyPath(x,cx,cy){ x.beginPath(); x.moveTo(cx-120,cy-150);
    x.bezierCurveTo(cx-60,cy-205,cx+60,cy-205,cx+120,cy-150); x.bezierCurveTo(cx+178,cy-118,cx+216,cy-58,cx+213,cy+22);
    x.bezierCurveTo(cx+211,cy+112,cx+176,cy+172,cx+110,cy+190); x.bezierCurveTo(cx+40,cy+206,cx-40,cy+206,cx-110,cy+190);
    x.bezierCurveTo(cx-176,cy+172,cx-211,cy+112,cx-213,cy+22); x.bezierCurveTo(cx-216,cy-58,cx-178,cy-118,cx-120,cy-150); x.closePath(); }
  function glowCrack(x,R,X,Y,len,acc,w=7){ const pts=[[X,Y]]; let a=R()*TAU; for (let i=0;i<5;i++){ a+=(R()-.5)*1.4; const [px,py]=pts[pts.length-1]; pts.push([px+Math.cos(a)*len/5,py+Math.sin(a)*len/5]); }
    const line=()=>{ x.beginPath(); pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b)); };
    x.lineCap='round'; x.lineJoin='round'; line(); x.strokeStyle='#0c0204'; x.lineWidth=w; x.stroke();
    x.save(); x.shadowColor=rgb(acc,0,1); x.shadowBlur=10; line(); x.strokeStyle=rgb(acc,.35); x.lineWidth=w*.35; x.stroke(); x.restore(); }
  function slash(x,X,Y,a,len){ for (let k=-1;k<=1;k++){ const ox=Math.cos(a+Math.PI/2)*k*13, oy=Math.sin(a+Math.PI/2)*k*13;
      x.beginPath(); x.moveTo(X+ox-Math.cos(a)*len/2,Y+oy-Math.sin(a)*len/2); x.lineTo(X+ox+Math.cos(a)*len/2,Y+oy+Math.sin(a)*len/2); x.lineCap='round';
      x.strokeStyle='#1a0004'; x.lineWidth=8; x.stroke(); x.strokeStyle=BLOOD2; x.lineWidth=4.5; x.stroke(); x.strokeStyle='rgba(255,140,140,.6)'; x.lineWidth=1.2; x.stroke();
      drip(x,X+ox+Math.cos(a)*len*.2,Y+oy+Math.sin(a)*len*.2+2,10+Math.abs(k)*8,3.5); } }
  function skull(x,X,Y,s,a){ x.globalAlpha=a; ell(x,X,Y,9*s,8*s); x.fillStyle='#f0e8d0'; x.fill(); x.fillRect(X-5*s,Y+4*s,10*s,6*s); x.fillStyle='#1a1010'; ell(x,X-3.5*s,Y,2.6*s,2.8*s); x.fill(); ell(x,X+3.5*s,Y,2.6*s,2.8*s); x.fill(); x.globalAlpha=1; }

  function colossus(scene,C,tint){
    const key='col_'+C.id+(tint?'_'+tint.toString(16):''), col=tint||C.color, acc=tint?0xffd23f:C.eye, st=STYLE[C.gimmick]||STYLE.shield, spike=tint?0x3a0008:st.spike;
    if (scene.textures.exists(key+'_body')) return key;
    const {W,H,ox:cx,oy:cy}=COL, HI={res:1.5};
    single(scene,key+'_body',W,H,(x)=>{ const R=seeded(C.id.length*977+(tint?7:0));
      // back spikes fan out behind the shoulders
      const R0=seeded(3), dark=(a,b)=>{ const g=x.createRadialGradient(a-40,b-60,10,a,b,260); const v=Math.max(col>>16&255,col>>8&255,col&255)/255, d=Math.max(0,v-.6)*.5; // bright skins get darkened more
        g.addColorStop(0,rgb(col,-.42-d)); g.addColorStop(.5,rgb(col,-.68-d)); g.addColorStop(1,rgb(col,-.9)); return g; };
      for (let i=0;i<9;i++){ const a=Math.PI*(1.16+i*.085)+(R0()-.5)*.06, L=26+R0()*30, bx=cx+Math.cos(a)*175, by=cy-30+Math.sin(a)*150, ex=cx+Math.cos(a)*(185+L*2), ey=cy-30+Math.sin(a)*(160+L*2);
        taper(x,[[bx,by],[bx+(ex-bx)*.4,by+(ey-by)*.3],[bx+(ex-bx)*.75,by+(ey-by)*.7],[ex,ey]],34,tipGrad(x,[bx,by],[ex,ey],spike),3); }
      for (const s of [-1,1]){ const sx=cx+s*172, sy=cy-62;
        for (let k=0;k<3;k++){ const a=-Math.PI/2+s*(.35+k*.38), bx=sx+Math.cos(a)*60, by=sy+Math.sin(a)*52, ex=sx+Math.cos(a)*(118+k*8), ey=sy+Math.sin(a)*(108+k*6);
          taper(x,[[bx,by],[bx+(ex-bx)*.4,by+(ey-by)*.4],[bx+(ex-bx)*.8,by+(ey-by)*.7],[ex+s*6,ey-4]],30,tipGrad(x,[bx,by],[ex,ey],BONE),3,true); }
        ell(x,sx,sy,96,80,s*.3); ink(x,dark(sx,sy),5); x.strokeStyle=rgb(col,-.2,.5); x.lineWidth=3; x.beginPath(); x.ellipse(sx,sy,88,72,s*.3,Math.PI*1.1,Math.PI*1.8); x.stroke(); }
      // horns
      const [hl,hc,hw]=st.horn; for (const s of [-1,1]){ const bx=cx+s*96, by=cy-160;
        taper(x,[[bx,by],[bx+s*hl*95,by-hl*8],[bx+s*hl*130,by-hl*95],[bx+s*hl*(95-hc*60),by-hl*150]],hw,tipGrad(x,[bx,by],[bx+s*hl*90,by-hl*150],BONE),4,true); }
      // body: dark, lit from above, hellfire glow from below
      bodyPath(x,cx,cy); ink(x,dark(cx-20,cy-60),6);
      x.save(); bodyPath(x,cx,cy); x.clip();
      // skin per boss
      if (C.gimmick==='shield'){ for (let i=0;i<26;i++){ const px=cx-200+R()*400, py=cy-180+R()*380, n=5+(R()*3|0), r=22+R()*26, pts=[];
          for (let k=0;k<n;k++){ const a=k/n*TAU+R()*.5; pts.push([px+Math.cos(a)*r*(.7+R()*.4),py+Math.sin(a)*r*(.6+R()*.4)]); }
          poly(x,pts); x.fillStyle=rgb(col,-.3-R()*.25,.9); x.fill(); x.strokeStyle='rgba(10,5,3,.8)'; x.lineWidth=3; x.stroke(); x.fillStyle='rgba(255,255,255,.07)'; x.fillRect(px-r*.4,py-r*.5,r*.6,3); }
        for (let i=0;i<14;i++){ const px=cx-180+R()*360, py=cy-150+R()*320; ell(x,px,py,4,4); ink(x,'#5a5048',1.5); } }
      else if (C.gimmick==='split'){ for (let i=0;i<30;i++){ const r=4+R()*16; ell(x,cx-200+R()*400,cy-180+R()*380,r,r); x.fillStyle=`rgba(200,255,210,${.08+R()*.18})`; x.fill(); x.strokeStyle='rgba(220,255,230,.25)'; x.lineWidth=1.5; x.stroke(); }
        for (let i=0;i<9;i++) skull(x,cx-160+R()*320,cy-120+R()*260,1.2+R()*1.3,.25+R()*.25);
        x.strokeStyle='#0a1a0c'; x.lineWidth=7; x.beginPath(); x.moveTo(cx,cy-200); for (let y=cy-200;y<cy+210;y+=22) x.lineTo(cx+((y/22|0)%2?9:-9),y); x.stroke();
        x.strokeStyle='#d8c8a8'; x.lineWidth=3; for (let y=cy-180;y<cy+200;y+=26){ x.beginPath(); x.moveTo(cx-14,y); x.lineTo(cx+14,y+8); x.stroke(); } }
      else if (C.gimmick==='flip'){ for (let i=0;i<9;i++){ x.strokeStyle=rgb(col,.3,.12+R()*.12); x.lineWidth=5+R()*8; x.beginPath(); x.arc(cx+(R()-.5)*120,cy+(R()-.5)*100,40+i*24,R()*TAU,R()*TAU+3.5); x.stroke(); }
        for (let i=0;i<5;i++) glowCrack(x,R,cx-170+R()*340,cy-150+R()*300,90,0xd8f0ff,5); }
      else { x.save(); x.shadowColor=rgb(acc,0,1); x.shadowBlur=6; x.strokeStyle=rgb(acc,0,.55); x.lineWidth=2.5;
          for (let i=0;i<18;i++){ let px=cx-200+R()*400, py=cy-180+R()*380; x.beginPath(); x.moveTo(px,py); for (let k=0;k<4;k++){ if (k%2) py+=(R()-.5)*90; else px+=(R()-.5)*120; x.lineTo(px,py); } x.stroke(); ell(x,px,py,4,4); x.fillStyle=rgb(acc,.3); x.fill(); }
          x.restore(); for (let i=0;i<22;i++){ x.fillStyle=i%2?rgb(acc,0,.35):'rgba(255,40,140,.35)'; x.fillRect(cx-210+R()*420,cy-190+R()*400,10+R()*34,4+R()*8); } }
      // muscles, veins, pockmarks
      x.strokeStyle='rgba(0,0,0,.28)'; x.lineWidth=12; for (const s of [-1,1]){ x.beginPath(); x.arc(cx+s*120,cy+40,110,s<0?-.6:Math.PI-.9,s<0?.9:Math.PI+.6); x.stroke(); }
      x.strokeStyle='rgba(110,0,20,.55)'; x.lineWidth=2.5; for (let i=0;i<10;i++){ let px=cx-190+R()*380, py=cy-120+R()*300; x.beginPath(); x.moveTo(px,py); for (let k=0;k<5;k++){ px+=(R()-.5)*40; py+=10+R()*16; x.lineTo(px,py); } x.stroke(); }
      for (let i=0;i<40;i++){ ell(x,cx-200+R()*400,cy-180+R()*380,1.5+R()*4,1+R()*3); x.fillStyle='rgba(0,0,0,.3)'; x.fill(); }
      const sh=x.createLinearGradient(0,cy-200,0,cy+210); sh.addColorStop(0,'rgba(255,255,255,.1)'); sh.addColorStop(.5,'rgba(0,0,0,0)'); sh.addColorStop(1,'rgba(0,0,0,.45)'); x.fillStyle=sh; x.fillRect(0,0,W,H);
      bodyPath(x,cx,cy); x.strokeStyle=rgb(col,-.1,.45); x.lineWidth=5; x.stroke();
      const ug=x.createRadialGradient(cx,cy+230,10,cx,cy+230,200); ug.addColorStop(0,rgb(acc,0,.3)); ug.addColorStop(1,rgb(acc,0,0)); x.fillStyle=ug; x.fillRect(0,0,W,H);
      x.restore();
      // brow ridges and four deep eye sockets (the eyes themselves are sprites)
      for (const s of [-1,1]){ poly(x,[[cx+s*8,cy-70],[cx+s*120,cy-112],[cx+s*134,cy-84],[cx+s*30,cy-46]]); ink(x,vgrad(x,cy-112,cy-46,rgbN(col,-.55)),4); }
      for (const [lx,ly,sz] of COL.eyes){ const ex=cx+lx, ey=cy+ly, rx=40*sz, ry=30*sz; ell(x,ex,ey,rx,ry,(lx<0?1:-1)*.28);
        const sg=x.createRadialGradient(ex,ey,2,ex,ey,rx); sg.addColorStop(0,'#000'); sg.addColorStop(.7,'#0a0003'); sg.addColorStop(1,rgb(acc,-.4,.8)); ink(x,sg,4); }
      // the scar: a stitched gash across the left eye
      x.lineCap='round'; x.strokeStyle='#14040a'; x.lineWidth=13; x.beginPath(); x.moveTo(cx-168,cy-150); x.quadraticCurveTo(cx-80,cy-60,cx-10,cy+30); x.stroke();
      x.strokeStyle='#a0505a'; x.lineWidth=7; x.stroke(); x.strokeStyle=BLOOD2; x.lineWidth=2.5; x.stroke();
      x.strokeStyle='#d8c8a8'; x.lineWidth=2.5; for (let i=1;i<8;i++){ const t=i/8, px=(1-t)*(1-t)*(cx-168)+2*(1-t)*t*(cx-80)+t*t*(cx-10), py=(1-t)*(1-t)*(cy-150)+2*(1-t)*t*(cy-60)+t*t*(cy+30); x.beginPath(); x.moveTo(px-9,py+7); x.lineTo(px+9,py-7); x.stroke(); }
      drip(x,cx-40,cy-10,26,4); drip(x,cx-100,cy-74,18,3.5);
      for (const s of [-1,1]){ ell(x,cx+s*18,cy+16,7,11,s*.4); x.fillStyle='#050002'; x.fill(); } // nostrils
      // the maw: glowing throat, gums and bloody upper fangs (the lower jaw is its own sprite)
      const mx=cx, my=cy+COL.mouth[1]; ell(x,mx,my,128,64); const tg=x.createRadialGradient(mx,my+20,4,mx,my,128); tg.addColorStop(0,rgb(acc,.4,.95)); tg.addColorStop(.25,'#5a0010'); tg.addColorStop(.7,'#1a0004'); tg.addColorStop(1,'#060001'); ink(x,tg,5);
      x.save(); ell(x,mx,my,128,64); x.clip(); for (let i=0;i<6;i++){ x.strokeStyle='rgba(255,180,180,.25)'; x.lineWidth=1.5; x.beginPath(); x.moveTo(mx-90+i*36,my-30); x.quadraticCurveTo(mx-80+i*36,my+10,mx-92+i*36,my+50); x.stroke(); } x.restore();
      x.strokeStyle='#4a000c'; x.lineWidth=12; x.beginPath(); x.ellipse(mx,my,124,60,0,Math.PI*1.05,Math.PI*1.95); x.stroke();
      for (let i=0;i<13;i++){ const a=Math.PI*(1.1+i*.8/12), tx=mx+Math.cos(a)*118, ty=my+Math.sin(a)*55, fang=i===2||i===10, len=fang?58:16+((i*7)%3)*8, w=fang?22:13;
        poly(x,[[tx-w/2,ty-4],[tx+w/2,ty-4],[tx+(fang?3:0),ty+len]]); const fg=x.createLinearGradient(0,ty,0,ty+len); fg.addColorStop(0,'#fff6e0'); fg.addColorStop(.6,'#e0d0b0'); fg.addColorStop(1,BLOOD2); ink(x,fg,2.5);
        if (fang || i%4===0) drip(x,tx+(fang?3:0),ty+len-3,fang?30:14,fang?4.5:3); }
      for (const s of [-1,1]) drip(x,mx+s*122,my+8,40,6);
      drip(x,cx-150,cy+120,34,5); drip(x,cx+170,cy+60,22,4); drip(x,cx+60,cy+170,28,5);
    },HI);
    // wound overlays: 1 = glowing cracks and claw marks, 2 = open gashes, exposed ribs and pouring blood
    single(scene,key+'_wound1',W,H,(x)=>{ const R=seeded(41); x.save(); bodyPath(x,cx,cy); x.clip();
      for (let i=0;i<7;i++) glowCrack(x,R,cx-170+R()*340,cy-170+R()*300,110+R()*70,acc,8);
      slash(x,cx+110,cy-20,2.2,90); slash(x,cx-120,cy+110,-.5,80); slash(x,cx+40,cy+150,.3,70);
      x.restore(); },HI);
    single(scene,key+'_wound2',W,H,(x)=>{ const R=seeded(77); x.save(); bodyPath(x,cx,cy); x.clip();
      for (const [gx,gy,gw,gh,a] of [[cx+150,cy-20,30,62,.6],[cx-150,cy+70,28,56,-.5],[cx+40,cy+170,54,20,.1]]){
        const pts=[]; for (let k=0;k<16;k++){ const t=k/16*TAU, j=.72+R()*.42; pts.push([gx+Math.cos(t)*gw*j*Math.cos(a)-Math.sin(t)*gh*j*Math.sin(a), gy+Math.cos(t)*gw*j*Math.sin(a)+Math.sin(t)*gh*j*Math.cos(a)]); }
        poly(x,pts); const fg=x.createRadialGradient(gx,gy,3,gx,gy,Math.max(gw,gh)); fg.addColorStop(0,'#120002'); fg.addColorStop(.55,'#5a000e'); fg.addColorStop(1,'#a8122a'); ink(x,fg,5);
        x.save(); poly(x,pts); x.clip(); x.strokeStyle='#b8a888'; x.lineCap='round'; for (let k=-.5;k<=.5;k++){ x.lineWidth=4; x.beginPath(); x.moveTo(gx-gw*1.2,gy+k*gh*.38+12); x.quadraticCurveTo(gx,gy+k*gh*.38-14,gx+gw*1.2,gy+k*gh*.38+6); x.stroke(); } x.restore();
        x.strokeStyle='rgba(255,120,130,.5)'; x.lineWidth=2; poly(x,pts); x.stroke();
        for (let k=0;k<3;k++) drip(x,gx-gw*.4+k*gw*.4,gy+gh*.6,36+R()*46,5.5); }
      for (let i=0;i<5;i++) glowCrack(x,R,cx-170+R()*340,cy-170+R()*320,100+R()*60,acc,10);
      for (let i=0;i<10;i++) drip(x,cx-200+R()*400,cy-120+R()*250,30+R()*60,4+R()*3);
      x.restore(); drip(x,cx-74,cy-28,60,6); drip(x,cx-60,cy-30,40,4); },HI); // the scarred eye bleeds
    // lower jaw: gum line at y=50 (the sprite's anchor), tusks and teeth point up
    single(scene,key+'_jaw',300,200,(x)=>{ const R=seeded(5);
      const jp=()=>{ x.beginPath(); x.moveTo(22,50); x.bezierCurveTo(40,150,110,190,150,190); x.bezierCurveTo(190,190,260,150,278,50); x.closePath(); };
      jp(); const jg=x.createRadialGradient(130,80,10,150,110,170); jg.addColorStop(0,rgb(col,-.45)); jg.addColorStop(.6,rgb(col,-.7)); jg.addColorStop(1,rgb(col,-.9)); ink(x,jg,5);
      x.save(); jp(); x.clip(); x.strokeStyle=rgb(col,-.15,.45); x.lineWidth=4; x.beginPath(); x.moveTo(30,64); x.bezierCurveTo(50,150,110,182,150,182); x.stroke();
      for (let i=0;i<6;i++){ ell(x,60+R()*180,90+R()*70,2+R()*4,1.5+R()*3); x.fillStyle='rgba(0,0,0,.35)'; x.fill(); } x.restore();
      x.strokeStyle='#4a000c'; x.lineWidth=12; x.beginPath(); x.moveTo(30,56); x.quadraticCurveTo(150,74,270,56); x.stroke();
      for (const s of [-1,1]) taper(x,[[150+s*100,58],[150+s*108,30],[150+s*122,12],[150+s*112,-6]],26,tipGrad(x,[150,58],[150,-6],BONE),3);
      for (let i=0;i<9;i++){ const tx=72+i*19.5, ty=60+Math.sin(i/8*Math.PI)*8, len=14+((i*5)%3)*7; poly(x,[[tx-7,ty+3],[tx+7,ty+3],[tx,ty-len]]); const fg=x.createLinearGradient(0,ty,0,ty-len); fg.addColorStop(0,'#e0d0b0'); fg.addColorStop(.7,'#fff6e0'); fg.addColorStop(1,BLOOD2); ink(x,fg,2.2); }
      for (const [sx,sy] of [[110,178],[150,188],[190,178]]) taper(x,[[sx,sy-8],[sx,sy+4],[sx+2,sy+14],[sx,sy+22]],14,tipGrad(x,[sx,sy],[sx,sy+22],BONE),2.5);
      for (let i=0;i<5;i++) drip(x,60+R()*180,110+R()*50,16+R()*30,4); drip(x,150,170,34,5); },HI);
    // eyes: a burning iris with a slit pupil (the game adds the glow)
    single(scene,key+'_eye',64,64,(x)=>{ const g=x.createRadialGradient(32,32,2,32,32,30); g.addColorStop(0,'#fff'); g.addColorStop(.3,rgb(acc,.45)); g.addColorStop(.8,rgb(acc,-.1)); g.addColorStop(1,rgb(acc,-.5));
      ell(x,32,32,26,20); ink(x,g,3); ell(x,32,32,4.5,16); x.fillStyle='#120002'; x.fill(); ell(x,24,25,4,3); x.fillStyle='rgba(255,255,255,.85)'; x.fill(); },HI);
    // clawed hands: wrist at the top (origin), four hooked, bloody talons
    single(scene,key+'_claw',260,300,(x)=>{ const R=seeded(9), px=165, py=168;
      const arm=()=>{ x.beginPath(); x.moveTo(57,30); x.bezierCurveTo(95,40,140,90,px-6,py-30); };
      x.lineCap='round'; arm(); x.strokeStyle=OL; x.lineWidth=82; x.stroke(); arm(); x.strokeStyle=rgb(col,-.72); x.lineWidth=72; x.stroke(); arm(); x.strokeStyle=rgb(col,-.45); x.lineWidth=30; x.stroke();
      for (let k=0;k<3;k++){ const bx=70+k*28, by=6+k*22; taper(x,[[bx,by+14],[bx+4,by],[bx+10,by-12],[bx+20,by-26]],22,tipGrad(x,[bx,by],[bx+20,by-26],spike),2.5); }
      for (let i=0;i<4;i++){ const a=Math.PI*(.18+i*.2), bx=px+Math.cos(a)*58, by=py+Math.sin(a)*44, L=96+(i===1||i===2?22:0);
        const tip=taper(x,[[bx,by],[bx+Math.cos(a)*L*.55,by+Math.sin(a)*L*.55],[bx+Math.cos(a)*L*.95-14,by+Math.sin(a)*L*1.0],[bx+Math.cos(a)*L*.7-38,by+Math.sin(a)*L*1.05+6]],30,tipGrad(x,[bx,by],[bx,by+L],BONE),3,true);
        drip(x,tip[0],tip[1]-3,12+R()*18,4); }
      ell(x,px,py,72,58,-.3); ink(x,ball(x,px-20,py-24,86,rgbN(col,-.55)),5);
      for (let i=0;i<4;i++){ const a=Math.PI*(.1+i*.2); ell(x,px+Math.cos(a)*50,py+Math.sin(a)*34,13,10); ink(x,rgb(col,-.6),2.5); }
      slash(x,98,66,.75,44); },{...HI,pad:70});
    return key;
  }

  /* ---------- floors, props, lights ---------- */
  const noise = (x,w,h,n,cols,a) => { for (let i=0;i<n;i++){ x.fillStyle=cols[i%cols.length]; x.globalAlpha=a*Math.random(); const s=1+Math.random()*3; x.fillRect(Math.random()*w,Math.random()*h,s,s); } x.globalAlpha=1; };
  const R = Math.random;
  const crack = (x,X,Y,n,len,col,w) => { x.strokeStyle=col; x.lineWidth=w; x.lineCap='round'; x.beginPath(); x.moveTo(X,Y); let a=R()*TAU; for (let i=0;i<n;i++){ a+=R()-.5; X+=Math.cos(a)*len; Y+=Math.sin(a)*len; x.lineTo(X,Y); } x.stroke(); };
  const blob = (x,X,Y,r,col) => { const g=x.createRadialGradient(X,Y,0,X,Y,r); g.addColorStop(0,col); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(X-r,Y-r,r*2,r*2); };
  // floors tile seamlessly: anything drawn near an edge is drawn again on the opposite side
  const wrap = (x,S,f) => { for (const dx of [-S,0,S]) for (const dy of [-S,0,S]){ x.save(); x.translate(dx,dy); f(); x.restore(); } };
  const ZFLOOR = {
    flood:(x,S)=>{ x.fillStyle='#16384e'; x.fillRect(0,0,S,S); const T=64;
      for (let i=0;i<S/T;i++) for (let j=0;j<S/T;j++){ const v=R(); x.fillStyle=v<.5?'#1a4259':v<.8?'#173d53':'#1e4a63'; x.fillRect(i*T+1,j*T+1,T-2,T-2); x.fillStyle='rgba(255,255,255,.05)'; x.fillRect(i*T+3,j*T+3,T*.45,3); }
      noise(x,S,S,2400,['#0a2030','#3a7aa0'],.35);
      for (let i=0;i<7;i++){ const X=R()*S, Y=R()*S; wrap(x,S,()=>blob(x,X,Y,40+R()*60,'rgba(110,190,255,.10)')); }
      for (let i=0;i<5;i++){ const X=R()*S, Y=R()*S; wrap(x,S,()=>crack(x,X,Y,5,14,'rgba(5,20,30,.7)',1.5)); } },
    neon:(x,S)=>{ x.fillStyle='#15111f'; x.fillRect(0,0,S,S); noise(x,S,S,6000,['#000','#2a2440','#3a3456','#1c1828'],.6);
      for (let i=0;i<6;i++){ const X=R()*S, Y=R()*S, c=['rgba(255,61,240,.10)','rgba(61,255,232,.08)','rgba(255,232,61,.06)'][i%3]; wrap(x,S,()=>{ x.save(); x.translate(X,Y); x.scale(1,.45); blob(x,0,0,50+R()*50,c); x.restore(); }); }
      for (let i=0;i<9;i++){ const X=R()*S, Y=R()*S; wrap(x,S,()=>crack(x,X,Y,6,16,'rgba(0,0,0,.6)',2)); }
      const mx=S*.3+R()*S*.4, my=S*.3+R()*S*.4; ell(x,mx,my,26,26); ink(x,'#1d1830',3); x.strokeStyle='#2e2846'; x.lineWidth=2; for (let k=-2;k<=2;k++){ x.beginPath(); x.moveTo(mx-20,my+k*8); x.lineTo(mx+20,my+k*8); x.stroke(); }
      for (let i=0;i<4;i++){ const X=R()*S, Y=R()*S; x.save(); x.translate(X,Y); x.rotate(R()*TAU); x.fillStyle='rgba(255,255,255,.05)'; x.fillRect(-30,-4,60,8); x.restore(); } },
    grave:(x,S)=>{ x.fillStyle='#1d2a17'; x.fillRect(0,0,S,S); noise(x,S,S,6400,['#0f170c','#2c4022','#384e2a','#3a3020'],.7);
      for (let i=0;i<8;i++){ const X=R()*S, Y=R()*S; wrap(x,S,()=>blob(x,X,Y,30+R()*50,R()<.5?'rgba(60,42,24,.55)':'rgba(70,100,50,.35)')); }
      for (let i=0;i<220;i++){ const gx=R()*S, gy=R()*S; x.strokeStyle=R()<.5?'#2f4a24':'#46682f'; x.lineWidth=1.5; x.beginPath(); x.moveTo(gx,gy); x.lineTo(gx+R()*4-2,gy-5-R()*4); x.stroke(); }
      for (let i=0;i<14;i++){ const X=R()*S, Y=R()*S; ell(x,X,Y,3+R()*4,2+R()*3); x.fillStyle='#4a4a44'; x.fill(); x.fillStyle='rgba(255,255,255,.15)'; x.fillRect(X-2,Y-2,2,1); }
      for (let i=0;i<24;i++){ const X=R()*S, Y=R()*S; ell(x,X,Y,3,1.6,R()*TAU); x.fillStyle=['#6a4a1a','#8a5a20','#4a3a18'][i%3]; x.fill(); } },
    lava:(x,S)=>{ x.fillStyle='#231011'; x.fillRect(0,0,S,S); noise(x,S,S,6000,['#120606','#3a1a16','#4a2018'],.7);
      for (let i=0;i<10;i++){ const X=R()*S, Y=R()*S; wrap(x,S,()=>blob(x,X,Y,30+R()*40,'rgba(0,0,0,.35)')); }
      for (let k=0;k<7;k++){ const X=R()*S, Y=R()*S; const seed=[...Array(6)].map(()=>[R(),R()]); wrap(x,S,()=>{ for (const [c,w] of [['rgba(255,90,20,.22)',10],['#ff7a2a',2.5],['#ffe08a',1]]){ x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.moveTo(X,Y); let px=X, py=Y; for (const [a,b] of seed){ px+=a*50-25; py+=b*50-25; x.lineTo(px,py); } x.stroke(); } }); } },
    ice:(x,S)=>{ x.fillStyle='#1c3e4c'; x.fillRect(0,0,S,S); const T=128; for (let i=0;i<S/T;i++) for (let j=0;j<S/T;j++){ x.fillStyle=R()<.5?'#214858':'#1a3a48'; x.fillRect(i*T+1,j*T+1,T-2,T-2); }
      noise(x,S,S,2800,['#bff4ff','#0e2a36'],.3);
      for (let i=0;i<8;i++){ const X=R()*S, Y=R()*S; wrap(x,S,()=>blob(x,X,Y,40+R()*50,'rgba(220,250,255,.08)')); }
      for (let i=0;i<14;i++){ const X=R()*S, Y=R()*S; wrap(x,S,()=>crack(x,X,Y,4,14,'rgba(220,250,255,.28)',1.4)); } },
    arena:(x,S,c)=>{ x.fillStyle=rgb(c.bg); x.fillRect(0,0,S,S); const T=128;
      for (let i=0;i<S/T;i++) for (let j=0;j<S/T;j++){ rr(x,i*T+3,j*T+3,T-6,T-6,6); x.fillStyle=rgb(c.bg,R()*.08-.04); x.fill(); x.strokeStyle=rgb(c.line,.1); x.lineWidth=2; x.stroke(); }
      noise(x,S,S,5000,['#000',rgb(c.line,.2)],.45);
      for (let i=0;i<10;i++){ const X=R()*S, Y=R()*S; wrap(x,S,()=>crack(x,X,Y,5,16,'rgba(0,0,0,.55)',2)); }
      const X=S*.5, Y=S*.5; x.strokeStyle=rgb(c.eye,0,.16); x.lineWidth=3; x.beginPath(); x.arc(X,Y,70,0,TAU); x.stroke(); x.beginPath(); x.arc(X,Y,52,0,TAU); x.stroke();
      for (let k=0;k<8;k++){ const a=k/8*TAU; x.beginPath(); x.moveTo(X+Math.cos(a)*52,Y+Math.sin(a)*52); x.lineTo(X+Math.cos(a+.3)*70,Y+Math.sin(a+.3)*70); x.stroke(); }
      for (let i=0;i<6;i++) blob(x,R()*S,R()*S,30,rgb(c.eye,0,.07)); },
  };
  function floor(scene,key,draw){ return single(scene,key,512,512,(x)=>{ draw(x,512); },{pad:0}); } // tiles: no padding
  const PROPS = {
    flood:[['cart',(x)=>{ rr(x,8,14,46,26,4); ink(x,'rgba(180,200,220,.25)',2.5); x.strokeStyle='#9ab'; x.lineWidth=1.5; for (let i=1;i<5;i++){ x.beginPath(); x.moveTo(8+i*9,14); x.lineTo(8+i*9,40); x.stroke(); } x.strokeStyle=OL; x.lineWidth=3; x.beginPath(); x.moveTo(54,14); x.lineTo(62,6); x.stroke(); ell(x,16,46,5,5); ink(x,'#333',2); ell(x,46,46,5,5); ink(x,'#333',2); }],
            ['plant',(x)=>{ rr(x,20,36,24,20,5); ink(x,'#8a5a3a',2.5); for (let i=0;i<6;i++){ const a=-Math.PI/2+(i-2.5)*.4; x.beginPath(); x.ellipse(32+Math.cos(a)*14,30+Math.sin(a)*14,12,5,a,0,TAU); ink(x,i%2?'#3a8a4a':'#2a6a3a',2); } }],
            ['bench',(x)=>{ rr(x,4,22,56,12,3); ink(x,'#8a5a3a',2.5); rr(x,4,10,56,8,3); ink(x,'#9a6a4a',2.5); x.fillStyle=OL; x.fillRect(10,34,5,14); x.fillRect(50,34,5,14); }]],
    neon:[['lamp',(x)=>{ rr(x,29,10,6,46,2); ink(x,'#3a3a4a',2.5); rr(x,18,4,28,10,4); ink(x,'#5a5a6a',2.5); ell(x,32,58,10,4); ink(x,'#2a2a3a',2); }, 0xff3df0],
           ['bin',(x)=>{ rr(x,18,22,28,34,5); ink(x,'#2a6a5a',2.5); rr(x,16,16,32,8,3); ink(x,'#3a8a7a',2.5); x.strokeStyle='rgba(0,0,0,.3)'; x.beginPath(); x.moveTo(26,26); x.lineTo(26,52); x.moveTo(38,26); x.lineTo(38,52); x.stroke(); }],
           ['hydrant',(x)=>{ rr(x,24,24,16,30,5); ink(x,'#d02a2a',2.5); ell(x,32,22,10,6); ink(x,'#e04040',2.5); rr(x,16,32,32,7,3); ink(x,'#b01a1a',2); }]],
    grave:[['stone',(x)=>{ x.beginPath(); x.moveTo(16,58); x.lineTo(16,22); x.arc(32,22,16,Math.PI,0); x.lineTo(48,58); x.closePath(); ink(x,vgrad(x,6,58,0x7a8278),3); x.fillStyle='#4a524a'; x.fillRect(29,18,6,22); x.fillRect(22,24,20,5); x.fillStyle='#2c4a22'; x.fillRect(14,54,36,6); }],
            ['cross',(x)=>{ rr(x,27,10,10,48,2); ink(x,'#6a5a4a',2.5); rr(x,16,20,32,9,2); ink(x,'#7a6a5a',2.5); }],
            ['tree',(x)=>{ x.strokeStyle=OL; x.lineCap='round'; const br=(a,b,c,d,w)=>{ x.lineWidth=w+3; x.strokeStyle=OL; x.beginPath(); x.moveTo(a,b); x.lineTo(c,d); x.stroke(); x.lineWidth=w; x.strokeStyle='#3a2a20'; x.stroke(); };
              br(32,62,32,30,8); br(32,34,16,14,4); br(32,30,50,10,4); br(20,20,10,16,2); br(44,16,56,18,2); br(32,40,44,34,3); }],
            ['candle',(x)=>{ rr(x,27,34,10,22,2); ink(x,'#e8e0c8',2); x.fillStyle='#ffd23f'; ell(x,32,30,4,7); x.fill(); }, 0xffa040]],
    lava:[['rock',(x)=>{ poly(x,[[8,52],[14,26],[30,14],[48,20],[58,44],[50,58],[16,60]]); ink(x,vgrad(x,14,60,0x4a2a24),3); x.strokeStyle='#ff6a1f'; x.lineWidth=2; x.beginPath(); x.moveTo(24,30); x.lineTo(30,44); x.lineTo(40,40); x.stroke(); }, 0xff5a1f],
           ['vent',(x)=>{ ell(x,32,40,22,12); ink(x,'#3a1a16',3); ell(x,32,38,14,7); const g=x.createRadialGradient(32,38,0,32,38,14); g.addColorStop(0,'#ffe08a'); g.addColorStop(.5,'#ff5a1f'); g.addColorStop(1,'#5a1a0a'); x.fillStyle=g; x.fill(); }, 0xff5a1f],
           ['barrel',(x)=>{ rr(x,18,18,28,38,7); ink(x,'#5a5a3a',2.5); x.fillStyle='#ffd23f'; poly(x,[[32,28],[40,44],[24,44]]); x.fill(); x.fillStyle=OL; x.font='bold 12px sans-serif'; x.fillText('!',30,43); }]],
    ice:[['crystal',(x)=>{ for (const [dx,h,w] of [[-10,30,9],[0,44,12],[12,26,8]]){ poly(x,[[32+dx-w,58],[32+dx-w*.6,58-h],[32+dx,58-h-8],[32+dx+w*.6,58-h],[32+dx+w,58]]); ink(x,vgrad(x,10,58,0x9ae8ff),2.5); } }, 0x7ad9ff],
          ['shelf',(x)=>{ rr(x,6,10,52,46,3); ink(x,'#c8d8e0',2.5); for (let i=0;i<3;i++){ x.fillStyle='#8ab0c0'; x.fillRect(9,18+i*13,46,3); for (let k=0;k<5;k++){ x.fillStyle=['#ff6a6a','#6aff9a','#ffd23f','#6ab0ff'][(i+k)%4]; x.fillRect(11+k*9,10+i*13,6,8); } } }],
          ['snow',(x)=>{ ell(x,32,48,26,12); ink(x,'#e8f8ff',2.5); ell(x,24,42,12,8); x.fillStyle='#ffffff'; x.fill(); }]],
  };
  function props(scene,zone){ return PROPS[zone].map(([n,d,light])=>({key:single(scene,`p_${zone}_${n}`,64,64,(x)=>{ shadow(x,32,58,24); d(x); }), light})); }

  /* soft round textures for glow, light, smoke, sparks, blood */
  function fx(scene){
    const soft=(k,S,stops)=>single(scene,k,S,S,(x)=>{ const g=x.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2); stops.forEach(([o,c])=>g.addColorStop(o,c)); x.fillStyle=g; x.fillRect(0,0,S,S); },{pad:0});
    soft('glow',64,[[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.7)'],[1,'rgba(255,255,255,0)']]);
    soft('light',256,[[0,'rgba(255,255,255,.55)'],[.5,'rgba(255,255,255,.15)'],[1,'rgba(255,255,255,0)']]);
    soft('puff',64,[[0,'rgba(255,255,255,.7)'],[.6,'rgba(255,255,255,.25)'],[1,'rgba(255,255,255,0)']]);
    // vignette edges (4 strips cost far less fill than one full-screen quad)
    const edge=(k,w,h,hor)=>single(scene,k,w,h,(x)=>{ const g=hor?x.createLinearGradient(0,0,w,0):x.createLinearGradient(0,0,0,h); g.addColorStop(0,'rgba(0,0,0,.9)'); g.addColorStop(.45,'rgba(0,0,0,.45)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); },{pad:0});
    edge('vedge',8,128,false); edge('vedgeh',128,8,true);
    single(scene,'fog',256,128,(x)=>{ for (let i=0;i<14;i++){ const cx=40+Math.random()*176, cy=30+Math.random()*68, r=20+Math.random()*30; const g=x.createRadialGradient(cx,cy,0,cx,cy,r); g.addColorStop(0,'rgba(255,255,255,.35)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,256,128); } });
    single(scene,'spark',24,6,(x)=>{ const g=x.createLinearGradient(0,0,24,0); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(1,'#fff'); x.fillStyle=g; rr(x,0,0,24,6,3); x.fill(); });
    single(scene,'shard',12,12,(x)=>{ poly(x,[[2,6],[6,1],[11,5],[7,11]]); x.fillStyle='#fff'; x.fill(); });
    single(scene,'chunk',14,12,(x)=>{ poly(x,[[1,6],[4,1],[11,2],[13,8],[8,11],[3,10]]); ink(x,'#fff',1.5); });
    single(scene,'drop',10,10,(x)=>{ ell(x,5,5,4,4); x.fillStyle='#fff'; x.fill(); });
    for (let v=0;v<4;v++) single(scene,'splat'+v,96,96,(x)=>{ x.fillStyle='#fff'; const n=6+v*2; ell(x,48,48,18+v*2,15+v); x.fill();
      for (let i=0;i<n;i++){ const a=Math.random()*TAU, d=12+Math.random()*28, r=3+Math.random()*7; ell(x,48+Math.cos(a)*d,48+Math.sin(a)*d,r,r); x.fill(); x.lineWidth=r*.8; x.strokeStyle='#fff'; x.beginPath(); x.moveTo(48,48); x.lineTo(48+Math.cos(a)*d,48+Math.sin(a)*d); x.stroke(); } });
    single(scene,'scorch',96,96,(x)=>{ const g=x.createRadialGradient(48,48,0,48,48,48); g.addColorStop(0,'rgba(0,0,0,.7)'); g.addColorStop(.6,'rgba(20,10,5,.4)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,96,96); });
    single(scene,'ring',128,128,(x)=>{ x.lineWidth=7; const g=x.createRadialGradient(64,64,50,64,64,64); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(.6,'#fff'); g.addColorStop(1,'rgba(255,255,255,0)'); x.strokeStyle=g; x.beginPath(); x.arc(64,64,58,0,TAU); x.stroke(); });
    single(scene,'disc',128,128,(x)=>{ x.fillStyle='#fff'; ell(x,64,64,64,64); x.fill(); });
    single(scene,'tele',128,128,(x)=>{ const g=x.createRadialGradient(64,64,30,64,64,64); g.addColorStop(0,'rgba(255,255,255,.15)'); g.addColorStop(.85,'rgba(255,255,255,.5)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,128,128);
      x.strokeStyle='#fff'; x.lineWidth=4; x.setLineDash([12,8]); x.beginPath(); x.arc(64,64,58,0,TAU); x.stroke(); x.setLineDash([]); x.lineWidth=3; x.beginPath(); x.moveTo(52,64); x.lineTo(76,64); x.moveTo(64,52); x.lineTo(64,76); x.stroke(); });
    // glowing projectiles: white core + soft halo, tinted at runtime
    const orb=(k,w,h,draw)=>single(scene,k,w,h,draw);
    orb('p_orb',24,24,(x)=>{ const g=x.createRadialGradient(12,12,0,12,12,12); g.addColorStop(0,'#fff'); g.addColorStop(.35,'rgba(255,255,255,.95)'); g.addColorStop(.6,'rgba(255,255,255,.35)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,24,24); });
    orb('p_bolt',40,16,(x)=>{ const g=x.createLinearGradient(0,0,40,0); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(.7,'rgba(255,255,255,.6)'); g.addColorStop(1,'#fff'); x.fillStyle=g; ell(x,24,8,16,5); x.fill(); const h=x.createRadialGradient(32,8,0,32,8,8); h.addColorStop(0,'#fff'); h.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=h; ell(x,32,8,8,8); x.fill(); });
    orb('p_blade',32,32,(x)=>{ for (let i=0;i<4;i++){ x.save(); x.translate(16,16); x.rotate(i*TAU/4); poly(x,[[0,-3],[14,-1],[4,4]]); ink(x,'#e8eef8',1.5); x.restore(); } ell(x,16,16,4,4); ink(x,'#8a9ab8',1.5); });
    orb('p_sock',26,26,(x)=>{ rr(x,8,2,10,16,3); ink(x,'#f0f0f0',2); rr(x,8,12,16,10,4); ink(x,'#f0f0f0',2); x.fillStyle='#ff3b3b'; x.fillRect(8,4,10,3); x.fillStyle='#3b8bff'; x.fillRect(8,9,10,2); });
    single(scene,'p_duck',26,24,(x)=>duckBody(x,'w0',26,0xffe14a,false),{pad:16});
    orb('p_plane',26,18,(x)=>{ poly(x,[[1,2],[25,9],[1,16],[7,9]]); ink(x,'#f4f4f4',1.5); poly(x,[[7,9],[25,9],[9,12]]); x.fillStyle='#c8c8d0'; x.fill(); });
    orb('p_mine',24,24,(x)=>{ ell(x,12,13,9,8); ink(x,ball(x,12,13,9,0xff6ad5),2); ell(x,12,12,3,3); x.fillStyle='#fff'; x.fill(); });
    orb('p_toast',34,30,(x)=>{ rr(x,2,2,30,26,9); ink(x,'#c98a4a',2.5); rr(x,6,8,22,17,5); x.fillStyle='#f3d9a4'; x.fill(); x.fillStyle='#ffd23f'; rr(x,11,12,10,7,3); x.fill(); });
    orb('p_spat',44,18,(x)=>{ rr(x,0,7,24,4,2); ink(x,'#8a5a2a',1.5); rr(x,22,1,20,16,4); ink(x,vgrad(x,1,17,0xffd700),2); });
    orb('p_seeker',28,28,(x)=>{ const g=x.createRadialGradient(14,14,0,14,14,14); g.addColorStop(0,'rgba(125,255,74,.6)'); g.addColorStop(1,'rgba(125,255,74,0)'); x.fillStyle=g; x.fillRect(0,0,28,28); ell(x,14,15,7,7); ink(x,ball(x,14,15,7,0x7dff4a),2); eye(x,11,14,2.2,{}); eye(x,17,14,2.2,{}); });
    orb('eb',20,20,(x)=>{ const g=x.createRadialGradient(10,10,0,10,10,10); g.addColorStop(0,'#fff'); g.addColorStop(.4,'rgba(255,255,255,.95)'); g.addColorStop(.55,'rgba(255,255,255,.5)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,20,20); x.lineWidth=1.5; x.strokeStyle='rgba(0,0,0,.6)'; x.beginPath(); x.arc(10,10,5,0,TAU); x.stroke(); });
    // pickups
    const gem=(k,c)=>single(scene,k,20,26,(x)=>{ const g=x.createRadialGradient(10,13,0,10,13,12); g.addColorStop(0,rgb(c,.3,.6)); g.addColorStop(1,rgb(c,0,0)); x.fillStyle=g; x.fillRect(0,0,20,26);
      poly(x,[[10,2],[17,11],[10,24],[3,11]]); ink(x,vgrad(x,2,24,c),2); poly(x,[[10,2],[6,11],[10,11]]); x.fillStyle='rgba(255,255,255,.7)'; x.fill(); });
    gem('gem1',0x5bff6a); gem('gem2',0x3be0ff); gem('gem3',0xff3b5c);
    single(scene,'heart',24,22,(x)=>{ x.beginPath(); x.moveTo(12,20); x.bezierCurveTo(-4,8,4,-2,12,6); x.bezierCurveTo(20,-2,28,8,12,20); ink(x,ball(x,9,8,12,0xff3b5c),2.5); shine(x,7,7,3,2); });
    single(scene,'magnet',24,24,(x)=>{ x.lineWidth=11; x.strokeStyle=OL; x.beginPath(); x.arc(12,11,7,Math.PI,0); x.stroke(); x.lineWidth=7; x.strokeStyle='#ff3b3b'; x.stroke(); x.fillStyle='#ddd'; x.fillRect(2,11,7,8); x.fillRect(15,11,7,8); x.strokeStyle=OL; x.lineWidth=2; x.strokeRect(2,11,7,8); x.strokeRect(15,11,7,8); });
    sheet(scene,'chest',52,44,['shut','open'],(x,f)=>{ shadow(x,26,40,24); rr(x,4,16,44,24,5); ink(x,vgrad(x,16,40,0x8a4b1e),2.5); x.fillStyle='#ffd23f'; x.fillRect(4,24,44,4); rr(x,22,20,8,10,2); ink(x,'#ffd23f',2);
      if (f==='open'){ const g=x.createRadialGradient(26,14,0,26,14,26); g.addColorStop(0,'rgba(255,240,160,.95)'); g.addColorStop(1,'rgba(255,210,60,0)'); x.fillStyle=g; x.fillRect(0,0,52,30); rr(x,4,2,44,10,5); ink(x,'#a85d28',2.5); }
      else { rr(x,4,6,44,14,7); ink(x,vgrad(x,6,20,0xa85d28),2.5); x.fillStyle='#ffd23f'; x.fillRect(4,12,44,3); } });
    single(scene,'wall',110,110,(x)=>{ shadow(x,55,104,50); x.fillStyle='#5a4a3c'; x.fillRect(4,6,102,96); for (let r=0;r<6;r++) for (let c=0;c<4;c++){ const bx=4+c*26+(r%2)*13-13, by=6+r*16; rr(x,bx+1,by+1,24,14,2); x.fillStyle=['#6b5a4a','#75624f','#5f5042'][(r+c)%3]; x.fill(); x.strokeStyle='#2d241c'; x.lineWidth=1.5; x.stroke(); }
      x.strokeStyle=OL; x.lineWidth=3; x.strokeRect(4,6,102,96); x.lineWidth=3.5; x.beginPath(); x.moveTo(40,20); x.lineTo(56,46); x.lineTo(48,64); x.lineTo(60,82); x.moveTo(56,46); x.lineTo(76,54); x.stroke();
      const g=x.createRadialGradient(56,48,0,56,48,30); g.addColorStop(0,'rgba(255,220,120,.25)'); g.addColorStop(1,'rgba(255,220,120,0)'); x.fillStyle=g; x.fillRect(0,0,110,110); });
    single(scene,'button',52,52,(x)=>{ shadow(x,26,44,22); ell(x,26,30,22,14); ink(x,'#3a3a44',2.5); ell(x,26,25,15,10); ink(x,ball(x,24,22,15,0xff0022),2.5); shine(x,21,21,5,3); });
    single(scene,'car',96,48,(x)=>{ shadow(x,48,44,46); rr(x,4,8,88,32,12); ink(x,'#ffffff',3); rr(x,26,12,36,24,6); ink(x,'#223',2); x.fillStyle='rgba(120,200,255,.5)'; x.fillRect(30,15,12,18); x.fillStyle='#ffffaa'; x.fillRect(86,11,6,8); x.fillRect(86,29,6,8); x.fillStyle='#ff3030'; x.fillRect(4,12,4,6); x.fillRect(4,30,4,6); });
    single(scene,'orb',40,40,(x)=>{ const g=x.createRadialGradient(20,20,0,20,20,20); g.addColorStop(0,'#fff'); g.addColorStop(.35,'rgba(160,240,255,.95)'); g.addColorStop(.6,'rgba(80,200,255,.4)'); g.addColorStop(1,'rgba(80,200,255,0)'); x.fillStyle=g; x.fillRect(0,0,40,40); x.strokeStyle='rgba(255,255,255,.8)'; x.lineWidth=2; x.beginPath(); x.arc(20,20,10,0,TAU); x.stroke(); });
  }

  /* glowing shots pre-coloured per weapon colour: white-hot core, coloured halo (a tint would turn the core coloured too) */
  function shot(scene,kind,col){ const k='s_'+kind+'_'+col.toString(16); if (scene.textures.exists(k)) return k;
    if (kind==='bolt') return single(scene,k,46,20,(x)=>{ const g=x.createLinearGradient(0,0,46,0); g.addColorStop(0,rgb(col,0,0)); g.addColorStop(.55,rgb(col,0,.75)); g.addColorStop(1,rgb(col,.4,1)); x.fillStyle=g; ell(x,25,10,20,6); x.fill();
      const h=x.createRadialGradient(35,10,0,35,10,10); h.addColorStop(0,'#fff'); h.addColorStop(.45,rgb(col,.5,.95)); h.addColorStop(1,rgb(col,0,0)); x.fillStyle=h; ell(x,35,10,10,10); x.fill(); ell(x,36,10,5,3.2); x.fillStyle='#fff'; x.fill(); });
    return single(scene,k,28,28,(x)=>{ const g=x.createRadialGradient(14,14,0,14,14,14); g.addColorStop(0,'#fff'); g.addColorStop(.28,'#fff'); g.addColorStop(.45,rgb(col,.35,.95)); g.addColorStop(1,rgb(col,0,0)); x.fillStyle=g; x.fillRect(0,0,28,28); }); }

  /* animated title-screen art: returns a canvas with the Colossus on it */
  // the menu picture: the Colossus put together from its parts, more wounded the more of the week's shared HP is gone (lost 0..1)
  function titleCanvas(scene,C,lost=0){ const k=colossus(scene,C), S=800, c=mk(S,S), x=c.getContext('2d'), X=S/2, Y=S/2;
    const D=(n,lx,ly,ox,oy,sc=1,flip=false,a=1)=>{ const t=scene.textures.get(k+n), f=t.get('0'), z=(t.customData.k||1)*sc;
      x.save(); x.globalAlpha=a; x.translate(X+lx,Y+ly); if (flip) x.scale(-1,1);
      x.drawImage(f.source.image,f.cutX,f.cutY,f.cutWidth,f.cutHeight,-ox*f.realWidth*z+f.x*z,-oy*f.realHeight*z+f.y*z,f.cutWidth*z,f.cutHeight*z); x.restore(); };
    const cl=v=>Math.max(0,Math.min(1,v)), bo=[COL.ox/COL.W,COL.oy/COL.H], acc=C.eye;
    D('_body',0,0,...bo); D('_wound1',0,0,...bo,1,false,cl((lost-.2)/.3)); D('_wound2',0,0,...bo,1,false,cl((lost-.55)/.3));
    D('_jaw',COL.jaw[0],COL.jaw[1]+10,.5,.25);
    for (const [lx,ly,sz] of COL.eyes){ const g=x.createRadialGradient(X+lx,Y+ly,0,X+lx,Y+ly,60*sz); g.addColorStop(0,rgb(acc,.3,.7)); g.addColorStop(1,rgb(acc,0,0)); x.fillStyle=g; x.fillRect(X+lx-60*sz,Y+ly-60*sz,120*sz,120*sz); D('_eye',lx,ly,.5,.5,sz); }
    COL.claws.forEach(([lx,ly],i)=>D('_claw',lx,ly,...COL.claw,1,i===0)); return c; }

  const heroGlow = (id,f) => GLOW[id] && GLOW[id][f]; // [dx,dy,colour] from the sprite origin, in unscaled sprite pixels
  return {FR, COL, hero, heroGlow, monster, colossus, floor, ZFLOOR, props, fx, shot, titleCanvas, rgb};
})();
