'use strict';
// ================= setup =================
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const isTouch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window);
let W=320,H=240,SC=3,DPR=1;
const $=id=>document.getElementById(id);
function cnv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
let VIG=null,VIGR=null,VIGD=null;
function mixC(a,b,t){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const r=((A>>16)*(1-t)+(B>>16)*t)|0,g=(((A>>8)&255)*(1-t)+((B>>8)&255)*t)|0,bl=((A&255)*(1-t)+(B&255)*t)|0;return'#'+((1<<24)|(r<<16)|(g<<8)|bl).toString(16).slice(1)}
function resize(){
  DPR=window.devicePixelRatio||1;
  const cw=window.innerWidth,ch=window.innerHeight,dw=cw*DPR,dh=ch*DPR;
  const target=isTouch?400:360;
  SC=Math.max(1,Math.round(Math.min(dw,dh)/target));
  W=Math.ceil(dw/SC);H=Math.ceil(dh/SC);
  cv.width=W;cv.height=H;cv.style.width=(W*SC/DPR)+'px';cv.style.height=(H*SC/DPR)+'px';
  ctx.imageSmoothingEnabled=false;
  VIG=cnv(W,H);const v=VIG.getContext('2d');const g=v.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);
  g.addColorStop(0,'rgba(5,5,20,0)');g.addColorStop(1,'rgba(5,5,20,.6)');v.fillStyle=g;v.fillRect(0,0,W,H);
  VIGD=cnv(W,H);{const vd=VIGD.getContext('2d'),g3=vd.createRadialGradient(W/2,H/2-8,Math.min(W,H)*.16,W/2,H/2-8,Math.max(W,H)*.62);g3.addColorStop(0,'rgba(2,2,8,0)');g3.addColorStop(1,'rgba(2,2,8,1)');vd.fillStyle=g3;vd.fillRect(0,0,W,H)}
  VIGR=cnv(W,H);const vr=VIGR.getContext('2d'),g2=vr.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);g2.addColorStop(0,'rgba(200,0,20,0)');g2.addColorStop(1,'rgba(200,0,20,.85)');vr.fillStyle=g2;vr.fillRect(0,0,W,H);
  flakes=[];const n=Math.min(500,Math.floor(W*H/700));for(let i=0;i<n;i++)flakes.push({x:Math.random()*W,y:Math.random()*H,s:Math.random()<.25?2:1,sp:10+Math.random()*22,dr:Math.random()*6.28});
}
let flakes=[];
addEventListener('resize',resize);



function isDev(){let h=location.hash;try{if(window.parent!==window)h+=window.parent.location.hash}catch(_){}return h.indexOf('#dev')>=0}
