'use strict';
// ================= level up =================
function nameOf(o){const ci=ni();if(o.kind==='w'){const w=G.weapons.find(x=>x.id===o.id);if(w&&w.evo)return EVO[o.id].n[ci];return WDEF[o.id].n[ci]}if(o.kind==='p')return PDEF[o.id].n[ci];return o.id==='pie'?(G.char==='santa'?'Mince Pie':'Schnapps'):'Bag of Gold'}
function descOf(o){if(o.kind==='w'){let d=WDEF[o.id].d[o.lvl-1];if(o.lvl===WMAX){const pp=EVO[o.id].p;d+=' MAX! Own '+PDEF[pp].n[ni()]+' and open a chest after 6:00 to evolve.'}return d}if(o.kind==='p')return PDEF[o.id].d;return o.id==='pie'?'Heal 40 HP.':'+30 gold.'}
function rollChoices(){const opts=[];
  for(const id in WDEF){if(G.banished[id])continue;const w=G.weapons.find(x=>x.id===id);if(w){if(w.lvl<WMAX)opts.push({id,kind:'w',lvl:w.lvl+1,wt:1.5})}else if(G.weapons.length<6&&(wOk(id)||id===G.startW))opts.push({id,kind:'w',lvl:1,wt:CHAR_W[G.char].includes(id)?1:.3})}
  const np=Object.keys(G.passives).length;for(const id in PDEF){if(G.banished[id])continue;const l=G.passives[id]||0;if(l<PDEF[id].max&&(l>0||np<6))opts.push({id,kind:'p',lvl:l+1,wt:.8})}
  const n=Math.random()<Math.min(.6,G.st.luck*.6)?4:3,out=[];while(out.length<n&&opts.length){let tot=opts.reduce((s,o)=>s+o.wt,0),r=Math.random()*tot,i=0;for(;i<opts.length-1;i++){r-=opts[i].wt;if(r<=0)break}out.push(opts.splice(i,1)[0])}
  if(!out.length)out.push({id:'pie',kind:'x'},{id:'gold',kind:'x'});return out}
let choices=[],banishMode=false;
function lvButtons(){$('lvBtns').innerHTML=`<button class="btn alt" data-l="reroll"${G.rerolls>0?'':' disabled'}>REROLL (${G.rerolls})</button><button class="btn alt" data-l="skip"${G.skips>0?'':' disabled'}>SKIP (${G.skips})</button><button class="btn alt${banishMode?' on':''}" data-l="banish"${G.banishes>0?'':' disabled'}>${banishMode?'PICK ONE TO BANISH':'BANISH ('+G.banishes+')'}</button>`}
function evoTag(o){const ci=ni();if(o.kind==='w'){const p=EVO[o.id].p,has=!!G.passives[p];return`<em class="evotag${has?' ok':''}"><img alt="" src="${ICON_URL[p]}">EVOLVES WITH ${PDEF[p].n[ci].toUpperCase()}${has?' ✔':''}</em>`}
  if(o.kind==='p'){const ws=G.weapons.filter(w=>EVO[w.id].p===o.id);if(ws.length)return`<em class="evotag ok"><img alt="" src="${ICON_URL[ws[0].id]}">EVOLVES ${nameOf({kind:'w',id:ws[0].id}).toUpperCase()}</em>`}return''}
function drawCards(){$('cards').innerHTML=choices.map((o,i)=>{const old=o.kind==='w'?(G.weapons.find(x=>x.id===o.id)||{}).lvl:o.kind==='p'?G.passives[o.id]:0;
  return`<button class="card${o.kind==='w'&&!old?' new':''}" data-i="${i}" style="animation-delay:${i*.07}s"><img alt="" src="${ICON_URL[o.id]}"><div><b>${nameOf(o)}</b><i>${o.kind==='x'?'':o.lvl===1?'NEW!':'LV '+(old||0)+' → '+o.lvl}</i><small>${descOf(o)}</small>${evoTag(o)}</div><span class="key">${i+1}</span></button>`}).join('');lvButtons()}
function openLevelUp(){G.mode='lvl';G.lvlFx=1;banishMode=false;G.flash=Math.max(G.flash,.35);for(let i=0;i<30;i++){const a=Math.random()*6.28,s=40+Math.random()*80;part('f',G.p.x,G.p.y,10,Math.cos(a)*s,Math.sin(a)*s*.7,60+Math.random()*120,Math.random()<.5?'#ffd23f':'#fff3a0',Math.random()<.3?2:1)}choices=rollChoices();sfx('lvl');
  $('lvTitle').textContent='LEVEL '+G.lvl+'!';drawCards();$('lvov').classList.add('show');padSel=0;setTimeout(()=>{const f=$('cards').querySelector('.card');if(f&&!isTouch)f.focus()},60)}
$('cards').addEventListener('click',e=>{const c=e.target.closest('.card');if(c)pick(+c.dataset.i)});
$('lvBtns').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b||G.mode!=='lvl')return;const k=b.dataset.l;sfx('click');
  if(k==='reroll'&&G.rerolls>0){G.rerolls--;choices=rollChoices();drawCards()}
  else if(k==='skip'&&G.skips>0){G.skips--;finishPick()}
  else if(k==='banish'&&G.banishes>0){banishMode=!banishMode;lvButtons()}});
function pick(i){const o=choices[i];if(!o||G.mode!=='lvl')return;
  if(banishMode){if(o.kind==='x')return;G.banished[o.id]=1;G.banishes--;banishMode=false;toast('BANISHED: '+nameOf(o).toUpperCase());choices=rollChoices();drawCards();return}
  if(o.kind==='w'){const w=G.weapons.find(x=>x.id===o.id);if(w)w.lvl++;else addWeapon(o.id)}
  else if(o.kind==='p'){G.passives[o.id]=(G.passives[o.id]||0)+1;recalc()}
  else if(o.id==='pie')G.p.hp=Math.min(G.p.maxHp,G.p.hp+40);else G.gold+=30;
  sfx('pick');finishPick()}
function finishPick(){invDirty=true;G.pending--;if(G.pending>0)openLevelUp();else{$('lvov').classList.remove('show');G.mode='play'}}
function buildRewards(){let n=Math.random()<.05+G.st.luck*.05?5:Math.random()<.28+G.st.luck*.1?3:1;if(G.char==='santa'&&n<3)n=3;if(G.p.hp<13)secretUnlock('w','coalheart','SECRET WEAPON UNLOCKED: HEART OF COAL');if(pg('cursed')){n=Math.min(5,n*2);setTimeout(()=>{if(G&&!G.demo)ring(14)},900)}const out=[];if(n===5)G.jackpot=true;G.chests++;
  for(let i=0;i<n;i++){const ev=(G.t>=EVO_T||G.endless)&&G.weapons.find(w=>w.lvl>=WMAX&&!w.evo&&G.passives[EVO[w.id].p]);if(ev){ev.evo=true;G.evos++;if(!SAVE.evo[ev.id]){SAVE.evo[ev.id]=1;saveNow()}out.push({k:'evo',id:ev.id});continue}
    const ws=G.weapons.filter(w=>w.lvl<WMAX),ps=Object.keys(G.passives).filter(k=>G.passives[k]<PDEF[k].max);
    if(ws.length&&(Math.random()<.7||!ps.length)){const w=ws[Math.random()*ws.length|0];w.lvl++;out.push({k:'w',id:w.id,l:w.lvl});continue}
    if(ps.length){const k=ps[Math.random()*ps.length|0];G.passives[k]++;recalc();out.push({k:'p',id:k,l:G.passives[k]});continue}
    G.gold+=25;out.push({k:'gold'})}invDirty=true;return out}
let chest=null;
function coins(n,cls){const ov=$('chestOv');for(let i=0;i<n;i++){const c=document.createElement('span');c.className='coin '+(cls||['','','g','r'][Math.random()*4|0]);const a=Math.random()*6.28,d=120+Math.random()*Math.max(innerWidth,innerHeight)*.5;c.style.setProperty('--dx',(Math.cos(a)*d)+'px');c.style.setProperty('--dy',(Math.sin(a)*d-60)+'px');c.style.setProperty('--r',(Math.random()*720-360)+'deg');c.style.animationDelay=(Math.random()*.15)+'s';ov.appendChild(c);setTimeout(()=>c.remove(),1600)}}
function flash(){const f=document.createElement('div');f.className='flash';$('chestOv').appendChild(f);setTimeout(()=>f.remove(),600)}
function drawChest(open){const c=$('chCv').getContext('2d');c.clearRect(0,0,11,8);c.drawImage(open?CHEST_OPEN:CHEST,0,0)}
function openChest(){G.mode='chest';joy.on=false;const rw=buildRewards(),evo=rw.some(r=>r.k==='evo');chest={rw,evo,stage:0,timers:[]};
  const ov=$('chestOv');ov.className='show'+(evo?' evo':'');$('rolls').innerHTML='';$('chTitle').textContent='';$('chTitle').className='chTitle';$('chGo').textContent='OPEN';$('chGo').style.visibility='visible';
  const cb=$('cbox');cb.className='cbox';void cb.offsetWidth;drawChest(false);sfx('pick');
  chest.timers.push(setTimeout(()=>{cb.classList.add('shake');sfx('dash')},650));chest.timers.push(setTimeout(()=>chestOpenNow(),2100))}
function chestOpenNow(){if(!chest||chest.stage!==0)return;chest.stage=1;const cb=$('cbox'),ov=$('chestOv');for(const t of chest.timers)clearTimeout(t);chest.timers=[];
  cb.className='cbox burst';drawChest(true);ov.classList.add('open');flash();coins(chest.evo?60:30+chest.rw.length*8);sfx('chest');
  $('chGo').style.visibility='hidden';const tt=$('chTitle');tt.textContent=chest.evo?'Evolution!':chest.rw.length>=5?'JACKPOT!':chest.rw.length>=3?'TRIPLE!':'TREASURE!';tt.className='chTitle pop'+(chest.evo?' gr':'');
  let delay=500;chest.rw.forEach((r,i)=>{chest.timers.push(setTimeout(()=>rollSlot(r,i),delay));delay+=r.k==='evo'?2200:380});
  const total=delay+(chest.rw.some(r=>r.k!=='evo')?1300:200);chest.timers.push(setTimeout(()=>{chest.stage=2;$('chGo').textContent='COLLECT';$('chGo').style.visibility='visible';$('chGo').focus({preventScroll:true})},total))}
function rollSlot(r,i){const box=$('rolls'),ci=ni();
  if(r.k==='evo'){const m=document.createElement('div');m.className='merge';m.innerHTML=`<img class="m1" alt="" src="${ICON_URL[r.id]}"><span>+</span><img class="m2" alt="" src="${ICON_URL[EVO[r.id].p]}">`;box.appendChild(m);sfx('evolve');
    chest.timers.push(setTimeout(()=>{m.remove();flash();coins(40,'r');G.shake=10;const el=document.createElement('div');el.className='rw evo land';el.innerHTML=`<div class="ic"><img alt="" src="${ICON_URL[r.id]}"></div><b>${EVO[r.id].n[ci]}</b><i>EVOLVED · x1.7 DAMAGE</i>`;box.prepend(el)},950));return}
  const el=document.createElement('div');el.className='rw';el.style.animationDelay='0s';el.innerHTML='<div class="ic"><img alt=""></div><b></b><i></i>';box.appendChild(el);
  const img=el.querySelector('img'),pool=Object.keys(ICON_URL).filter(k=>k!=='gold');let n=0,wait=45;
  const tick=()=>{img.src=ICON_URL[pool[Math.random()*pool.length|0]];sfx('tick');n++;wait*=1.13;if(n<12+i*2)chest.timers.push(setTimeout(tick,wait));else land()};
  const land=()=>{img.src=ICON_URL[r.k==='gold'?'gold':r.id];el.classList.add('land');sfx('land');
    el.querySelector('b').textContent=r.k==='w'?nameOf({kind:'w',id:r.id}):r.k==='p'?PDEF[r.id].n[ci]:'Gold';el.querySelector('i').textContent=r.k==='gold'?'+25 GOLD':(r.l===1?'NEW!':'LV '+r.l)};tick()}
function closeChest(){if(!chest)return;if(chest.stage===0){chestOpenNow();return}if(chest.stage<2)return;for(const t of chest.timers)clearTimeout(t);chest=null;$('chestOv').className='';G.mode='play';sfx('pick');if(G.pending>0)openLevelUp()}
$('chGo').addEventListener('click',e=>{e.stopPropagation();closeChest()});
$('chestOv').addEventListener('pointerdown',e=>{if(e.target.id==='chGo')return;if(chest&&chest.stage===0)chestOpenNow()});
addEventListener('keydown',e=>{if(!chest)return;if(e.code==='Enter'||e.code==='Space'||e.code==='Digit1'){e.preventDefault();closeChest()}});
const WORDS=['HE SEES YOU','YOUR NAME IS ON THE LIST','DON\'T TURN AROUND','THE BASKET IS NEVER FULL','COUNT THEM AGAIN','WHO LEFT THE DOOR OPEN','YOU HEARD THAT TOO','IT\'S COLDER BEHIND YOU','THE BELLS STOPPED','NOBODY IS COMING','STAY IN THE LIGHT','SOMETHING IS IN THE TREES','WERE YOU GOOD THIS YEAR','HE IS ALREADY INSIDE'];
function dread(dt){const p=G.p,D=Math.min(1,G.t/600);G.D=D;
  G.whT=(G.whT??10)-dt;if(G.whT<=0){G.whT=10+Math.random()*22*(1-D*.6);sfx('whisper')}
  if(G.t>90){G.gigT=(G.gigT??15)-dt;if(G.gigT<=0){G.gigT=16+Math.random()*26;sfx('giggle')}}
  if(G.t>110&&!G.boss){G.stN=(G.stN??(40+Math.random()*30))-dt;if(G.stN<=0&&!(G.stare>0)){G.stN=65+Math.random()*55*(1-D*.5);G.stare=2.8;sfx('drone');toast('...')}}
  if(G.stare>0){G.stare-=dt;if(G.stare<=0){G.rushT=1.4;sfx('whisper');sfx('giggle')}}G.rushT-=dt;
  if(G.t>40){G.waT=(G.waT??20)-dt;if(G.waT<=0&&!G.watcher){G.waT=30+Math.random()*35;const L=Math.random()<.5;G.watcher={x:G.camX+(L?26:W-26),y:G.camY+H*(.35+Math.random()*.4),t:0}}}
  if(G.watcher){const w=G.watcher;w.t+=dt;if(Math.hypot(w.x-p.x,w.y-p.y)<110*U||w.t>7||w.x<G.camX-10||w.x>G.camX+W+10||w.y<G.camY-10||w.y>G.camY+H+60){G.watcher=null;if(w.t<7)sfx('static')}}
  if(G.t>170){G.phT=(G.phT??20)-dt;if(G.phT<=0&&!G.phantom){G.phT=45+Math.random()*45;const a=Math.random()*6.28;G.phantom={x:p.x+Math.cos(a)*130,y:p.y+Math.sin(a)*95,t:0,f:0,fs:0}}}
  if(G.phantom){const f=G.phantom,dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy)||1;f.t+=dt;if(d>34){f.x+=dx/d*58*U*dt;f.y+=dy/d*58*U*dt}f.f-=dt;if(f.f<=0){f.f=.3;f.fs^=1;G.feet.push({x:f.x+(f.fs?-3:2),y:f.y,a:1.6,red:true});if(G.feet.length>90)G.feet.shift()}if(f.t>9)G.phantom=null}
  G.woT=(G.woT??30)-dt;if(G.t>50&&G.woT<=0){G.woT=22+Math.random()*30*(1-D*.5);G.words.push({x:p.x+(Math.random()-.5)*W*.6,y:p.y+(Math.random()-.5)*H*.5,txt:WORDS[Math.random()*WORDS.length|0],t:0})}
  for(const w of G.words)w.t+=dt;G.words=G.words.filter(w=>w.t<6);
  if(SET.scare==='full'&&G.t>150){G.fcT=(G.fcT??(60+Math.random()*80))-dt;if(G.fcT<=0){G.fcT=140+Math.random()*120;G.face=.1;sfx('sting')}}
  G.face-=dt;
  if(G.t>100){G.hgT=(G.hgT??20)-dt;if(G.hgT<=0){G.hgT=30+Math.random()*40;G.hudGlitch=.45}}G.hudGlitch-=dt;
  if(p.hp/p.maxHp<.35){G.hbT=(G.hbT??0)-dt;if(G.hbT<=0){G.hbT=.8;sfx('heart')}}}
function tryDash(){if(!G||G.demo||G.mode!=='play')return;const p=G.p;if((p.dcd||0)>0||G.winT>=0)return;p.dash=.17;p.dcd=1.3;p.ddx=G.lastDir[0];p.ddy=G.lastDir[1];p.hurt=Math.max(p.hurt,.32);sfx('dash');
  for(let i=0;i<10;i++)part('k',p.x,p.y,1,(Math.random()-.5)*70,(Math.random()-.5)*40,40+Math.random()*50,'#ffffff',Math.random()<.4?2:1)}

