'use strict';
// ================= input =================
const keys={};const joy={on:false,id:null,sx:0,sy:0,x:0,y:0};const pad={x:0,y:0,prev:{}};let padSel=0;
function inGame(){return G&&!G.demo&&(G.mode==='play'||G.mode==='intro')}
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyQ'&&!e.repeat)activateRage();if((e.code==='Space'||e.code==='ShiftLeft'||e.code==='ShiftRight')&&!e.repeat)tryDash();
  if(G&&!G.demo){if((e.code==='Escape'||e.code==='KeyP')&&(G.mode==='play'||G.mode==='pause'))togglePause();
    if(G.mode==='lvl'&&/^Digit[1-4]$/.test(e.code))pick(+e.code.slice(5)-1);
    if(G.mode==='lvl'&&e.code==='KeyR')$('lvBtns').querySelector('[data-l=reroll]').click();
    if(isDev()&&G.mode==='play'){
      if(e.code==='KeyB'&&G.t<578){G.t=578;toast('SKIPPED TO 9:38')}
      if(e.code==='KeyK'){G.p.hurt=0;G.revived=true;hurtPlayer(9999)}
      if(e.code==='KeyJ'&&G.boss)dmgEnemy(G.boss,G.boss.maxHp*.34,1,0,0,null);
      if(e.code==='KeyH'){G.stare=2.8;sfx('drone');G.watcher={x:G.camX+W-26,y:G.camY+H*.5,t:0};G.words.push({x:G.p.x+30,y:G.p.y+40,txt:'HE SEES YOU',t:1})}
      if(e.code==='KeyG')G.t=Math.max(G.t,400);if(e.code==='KeyC')openChest();
      if(e.code==='KeyE'){G.t=Math.max(G.t,400);G.weapons[0].lvl=WMAX;G.passives[EVO[G.weapons[0].id].p]=1;recalc();openChest()}
      if(e.code==='KeyL'){G.xp+=G.need}if(e.code==='KeyU')G.rage=100;if(e.code==='KeyO')grantPage();if(e.code==='KeyI')spawnShrine();if(e.code==='KeyY')runEvent(EVENTS[Math.random()*EVENTS.length|0]);if(e.code==='KeyM')G.gold+=500;
      if(e.code==='KeyN'){for(let i=0;i<300;i++){const[x,y]=spawnPos();spawnEnemy('elf',x,y)}}}}
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)&&G&&!G.demo)e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=false);
function autoPause(){for(const k in keys)keys[k]=false;joy.on=false;if(G&&!G.demo&&G.mode==='play')togglePause()}
addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()});
// touch: floating joystick on the left half, tap the right half to dash (in portrait the whole screen is the joystick)
cv.addEventListener('pointerdown',e=>{if(!G||G.demo||G.mode!=='play')return;const land=innerWidth>innerHeight;
  if(e.pointerType!=='mouse'&&land&&e.clientX>innerWidth*.5){tryDash();return}
  if(joy.on)return;joy.on=true;joy.id=e.pointerId;joy.sx=joy.x=e.clientX;joy.sy=joy.y=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(joy.on&&e.pointerId===joy.id){joy.x=e.clientX;joy.y=e.clientY;const R=55,dx=joy.x-joy.sx,dy=joy.y-joy.sy,d=Math.hypot(dx,dy);if(d>R){joy.sx=joy.x-dx/d*R;joy.sy=joy.y-dy/d*R}}});
const jEnd=e=>{if(e.pointerId===joy.id)joy.on=false};cv.addEventListener('pointerup',jEnd);cv.addEventListener('pointercancel',jEnd);
// block zoom, scroll and pull-to-refresh
for(const ev of['gesturestart','gesturechange','dblclick'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(!e.target.closest('.panel,#title,#card,textarea'))e.preventDefault()},{passive:false});
document.addEventListener('touchstart',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
// button sounds
document.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&b!==lastHover&&e.pointerType==='mouse'){lastHover=b;sfx('hover')}});let lastHover=null;
document.addEventListener('click',e=>{if(e.target.closest('button:not(.card):not(#chGo)'))sfx('click')},true);
// gamepad
function pollPad(){pad.x=0;pad.y=0;const gp=navigator.getGamepads?[...navigator.getGamepads()].find(g=>g):null;if(!gp)return;
  const ax=gp.axes[0]||0,ay=gp.axes[1]||0,b=i=>gp.buttons[i]&&gp.buttons[i].pressed;
  let x=Math.abs(ax)>.2?ax:0,y=Math.abs(ay)>.2?ay:0;if(b(14))x=-1;if(b(15))x=1;if(b(12))y=-1;if(b(13))y=1;pad.x=x;pad.y=y;
  const edge=i=>{const n=b(i),o=pad.prev[i];pad.prev[i]=n;return n&&!o};
  const A=edge(0),B=edge(1),St=edge(9),L=edge(14)||(x<-.6&&!pad.prev.lx),Rr=edge(15)||(x>.6&&!pad.prev.rx);pad.prev.lx=x<-.6;pad.prev.rx=x>.6;
  if(!G)return;
  if(G.demo){if(A&&!$('loadout').classList.contains('show'))$('playBtn').click();else if(A)$('loadGo').click();return}
  if(St&&(G.mode==='play'||G.mode==='pause'))togglePause();
  if(G.mode==='play'&&(A||edge(2)))tryDash();if(G.mode==='play'&&(edge(3)||edge(5)))activateRage();
  if(G.mode==='intro'&&A){G.introT=Math.max(G.introT,1.8);beginPlay()}
  if(G.mode==='lvl'){const cs=$('cards').children;if(L)padSel=(padSel+cs.length-1)%cs.length;if(Rr)padSel=(padSel+1)%cs.length;if(cs[padSel])cs[padSel].focus();if(A)pick(padSel);if(edge(3))$('lvBtns').querySelector('[data-l=reroll]').click()}
  if(G.mode==='chest'&&A)closeChest();
  if(G.mode==='over'&&A){const r=$('card').querySelector('[data-a=retry]');if(r)r.click()}
  if(G.mode==='pause'&&B)togglePause()}
