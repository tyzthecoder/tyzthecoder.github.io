'use strict';
// ================= HUD =================
let invDirty=true;const hc={};
function setT(id,v){if(hc[id]!==v){hc[id]=v;$(id).textContent=v}}
let lastCombo=0;
function hud(){if(G.hudGlitch>0){const gl=['13:13','00:00','--:--','66:6'];$('time').textContent=gl[Math.random()*gl.length|0];$('kills').textContent=Math.random()<.5?'THEY REMEMBER':'NOT ENOUGH';hc.time=hc.kills=null}
  {const r=G.rage||0,rb=$('ragebar'),w=(G.rageT>0?G.rageT/9*100:r).toFixed(0);if(hc.rg!==w){hc.rg=w;$('ragefill').style.width=w+'%';rb.classList.toggle('ready',r>=100&&!(G.rageT>0));rb.classList.toggle('on',G.rageT>0);$('rageLbl').textContent=G.rageT>0?(RAGE_NAME[G.char]||'RAGE')+'!':r>=100?(isTouch?'RAGE READY':'RAGE READY [Q]'):'RAGE';if(isTouch){$('rageBtn').style.setProperty('--rg',(r/100).toFixed(2));$('rageBtn').classList.toggle('ready',r>=100)}}}
  $('combo').classList.toggle('fr',!!G.frenzy);
  const ce=$('combo');if(G.combo>=5){if(G.combo!==lastCombo){ce.innerHTML='<b>'+G.combo+'</b>COMBO';ce.classList.remove('pop');void ce.offsetWidth;ce.classList.add('pop');ce.style.display='block'}}else if(lastCombo>=5)ce.style.display='none';lastCombo=G.combo;
  if(isTouch){const cd=Math.max(0,1-(G.p.dcd||0)/1.3).toFixed(2);if(hc.cd!==cd){hc.cd=cd;$('dashBtn').style.setProperty('--cd',cd)}}
  if(!(G.hudGlitch>0)){setT('time',fmtT(G.t));setT('kills',G.kills+' KILLS')}setT('lvl','LV '+G.lvl);setT('goldHud',G.gold+' GOLD');setT('pow','POWER '+Math.round(G.pow||1)+(G.press>1.15?' ▲':G.press<.9?' ▼':''));
  const xp=Math.min(100,G.xp/G.need*100).toFixed(1);if(hc.xp!==xp){hc.xp=xp;$('xpfill').style.width=xp+'%'}
  const hp=Math.max(0,G.p.hp/G.p.maxHp*100).toFixed(1);if(hc.hp!==hp){hc.hp=hp;$('hpfill').style.width=hp+'%';$('hpbar').classList.toggle('low',hp<30)}
  if(G.boss){const bw=Math.max(0,G.boss.hp/G.boss.maxHp*100).toFixed(1);if(hc.bw!==bw){hc.bw=bw;$('bossfill').style.width=bw+'%'}const ph='PHASE '+G.boss.phase;setT('bossph',ph)}
  if(invDirty){invDirty=false;$('inv').innerHTML=G.weapons.map(w=>`<div class="${w.evo?'evo':w.lvl>=WMAX&&G.passives[EVO[w.id].p]?'ready':''}"><img alt="" src="${ICON_URL[w.id]}"><span>${w.evo?'★':w.lvl}</span></div>`).join('')+'<i></i>'+Object.keys(G.passives).map(k=>`<div><img alt="" src="${ICON_URL[k]}"><span>${G.passives[k]}</span></div>`).join('')}}
let toastT=0;function toast(t){const el=$('toast');el.textContent=t;el.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>el.style.opacity=0,2400)}
function bigText(t){const el=$('bigText');el.textContent=t;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}
const fmtT=t=>String(Math.min(99,Math.floor(t/60))).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');

// ================= saves =================
const WORDER=['lash','orbit','rods','bombs','sack','bell','shards','yulelog','candy','naughty',...OWN_S,...OWN_J,'coalheart','watcheye','finalpage'];
function wOk(id,o){o=o||SAVE;return SIG[id]?(SIG[id]==='santa'?!!o.santa:!!o.jingle)&&(!UNL[id]||!!o.unl[id]):!!o.unl[id]}
function lockTxt(id){if(SECRETW[id])return SECRETW[id];return SIG[id]&&!charOk(SIG[id])?'Unlock '+CHARS[SIG[id]].n+' to get this':UNL[id]?UNL[id].t:''}
function progTxt(id){const u=UNL[id];if(!u)return'';const v=Math.min(statVal(u.k),u.n),f=u.k==='maxT'?fmtT:(x=>Math.floor(x).toLocaleString());return f(v)+' / '+f(u.n)}
function startOk(c,id){return CHAR_W[c].includes(id)&&(wOk(id)||id===CHARS[c].start)}
const UNL={orbit:{k:'kills',n:500,t:'Kill 500 elves in total'},rods:{k:'maxT',n:240,t:'Survive 4:00 in one run'},bombs:{k:'maxLvl',n:20,t:'Reach level 20'},sack:{k:'heads',n:3,t:'Kill 3 elites or mini-bosses'},
  bell:{k:'maxT',n:480,t:'Survive 8:00 in one run'},shards:{k:'maxLvl',n:15,t:'Reach level 15'},yulelog:{k:'chests',n:5,t:'Open 5 chests in total'},candy:{k:'wins',n:1,t:'Beat the 10:00 boss'},naughty:{k:'kills',n:5000,t:'Kill 5,000 elves in total'},
 reindeer:{k:'kills',n:2500,t:'Kill 2,500 elves in total'},lights:{k:'maxLvl',n:25,t:'Reach level 25'},sleigh:{k:'chests',n:10,t:'Open 10 chests in total'},star:{k:'heads',n:5,t:'Kill 5 elites or mini-bosses'},globe:{k:'maxT',n:420,t:'Survive 7:00 in one run'},eggnog:{k:'kills',n:4000,t:'Kill 4,000 elves in total'},
 robots:{k:'kills',n:2500,t:'Kill 2,500 elves in total'},nutcracker:{k:'heads',n:5,t:'Kill 5 elites or mini-bosses'},yoyo:{k:'maxLvl',n:25,t:'Reach level 25'},ribbon:{k:'chests',n:10,t:'Open 10 chests in total'},jackbox:{k:'maxT',n:420,t:'Survive 7:00 in one run'},beam:{k:'kills',n:4000,t:'Kill 4,000 elves in total'}};
let slot=1,SAVE=null,santaUnlocked=false,startW='lash';
const lsGet=k=>{try{return localStorage.getItem(k)}catch(_){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
function blankSave(){return{v:2,stg:1,perchta:false,watcher:false,pg:{},santa:false,jingle:false,unl:{lash:1},kills:0,heads:0,runs:0,wins:0,maxT:0,maxLvl:0,best:null,gold:0,spent:0,shop:{},ach:{},seen:{},evo:{},chests:0,nohit:0,combo:0,jackpot:0,hard:false}}
function cleanSave(o){const b=blankSave();if(!o||typeof o!=='object')return b;for(const k in b){if(o[k]===undefined||typeof o[k]!==typeof b[k]&&b[k]!==null)continue;b[k]=o[k]}
  for(const k of['unl','shop','ach','seen','evo'])if(!b[k]||typeof b[k]!=='object'||Array.isArray(b[k]))b[k]={};b.unl.lash=1;for(const k of['kills','heads','runs','wins','maxT','maxLvl','gold','spent','chests','nohit','combo','jackpot'])if(!isFinite(b[k])||b[k]<0)b[k]=0;
  if(b.best&&(typeof b.best!=='object'||!isFinite(b.best.t)))b.best=null;return b}
function readSlot(n){let o=null;try{o=JSON.parse(lsGet('kr_save_'+n)||'null')}catch(_){}
  if(!o&&n===1&&(lsGet('kr_santa')||lsGet('kr_best'))){o=blankSave();o.santa=lsGet('kr_santa')==='1';try{o.best=JSON.parse(lsGet('kr_best')||'null')}catch(_){}if(o.best)o.maxT=o.best.t}
  return o}
function loadSlot(n){slot=n;lsSet('kr_slot',String(n));SAVE=cleanSave(readSlot(n));santaUnlocked=!!SAVE.santa;if(!charOk(selChar))selChar='krampus';viewChar=selChar;if(!startOk(selChar,startW))startW=CHARS[selChar].start}
function charOk(c){return c==='krampus'||(c==='santa'&&SAVE.santa)||(c==='jingle'&&SAVE.jingle)||(c==='perchta'&&SAVE.perchta)||(c==='watcher'&&SAVE.watcher)}
function saveNow(){lsSet('kr_save_'+slot,JSON.stringify(SAVE))}
function statVal(k){const live=G&&!G.demo&&!G.committed,bk=G&&G.baseK||0;if(k==='kills')return SAVE.kills+(live?G.kills-bk:0);if(k==='heads')return SAVE.heads+(live?G.heads||0:0);if(k==='maxT')return Math.max(SAVE.maxT,live?G.t:0);if(k==='chests')return SAVE.chests+(live?G.chests:0);if(k==='wins')return SAVE.wins;return Math.max(SAVE.maxLvl,live?G.lvl:0)}
function checkUnlocks(){const got=[];for(const id of WORDER){const u=UNL[id];if(!u||SAVE.unl[id]||(SIG[id]&&!charOk(SIG[id])))continue;if(statVal(u.k)>=u.n){SAVE.unl[id]=1;got.push(id)}}
  if(!SAVE.jingle&&statVal('kills')>=1500){SAVE.jingle=true;if(G&&!G.demo){G.newChar='JINGLE';toast('NEW CHARACTER: JINGLE THE TURNCOAT ELF')}saveNow()}
  if(got.length){saveNow();if(G&&!G.demo){G.newUnl=(G.newUnl||[]).concat(got);for(const id of got)toast('NEW WEAPON UNLOCKED: '+WDEF[id].n[ni()].toUpperCase());sfx('lvl')}}}
function achVal(k){const ev=Object.keys(SAVE.evo).length;if(k==='kills'||k==='maxT'||k==='maxLvl')return statVal(k);if(k==='wins')return SAVE.wins;if(k==='nohit')return SAVE.nohit;if(k==='evos'||k==='evoFound')return ev;if(k==='combo')return Math.max(SAVE.combo,G&&!G.demo?G.maxCombo:0);if(k==='jackpot')return SAVE.jackpot||(G&&G.jackpot?1:0);if(k==='spent')return SAVE.spent;return 0}
const achQ=[];let achBusy=false;
function checkAch(){for(const a of ACH){if(SAVE.ach[a.id])continue;if(achVal(a.k)>=a.v){SAVE.ach[a.id]=1;achQ.push(a);saveNow()}}if(!achBusy)nextAch()}
function nextAch(){const a=achQ.shift();if(!a){achBusy=false;return}achBusy=true;const el=$('achPop');el.innerHTML=`<b>ACHIEVEMENT</b>${a.n}<small>${a.d}</small>`;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');sfx('ach');setTimeout(nextAch,3400)}
function commitRun(win){if(!G||G.demo||G.committed)return false;G.committed=true;const k=G.kills-(G.baseK||0),gd=G.gold-(G.baseGold||0);SAVE.kills+=k;SAVE.heads+=G.heads||0;G.heads=0;SAVE.runs++;if(win){SAVE.wins++;if(G.nohit)SAVE.nohit++}SAVE.chests+=G.chests;G.chests=0;
  SAVE.maxT=Math.max(SAVE.maxT,Math.floor(G.t));SAVE.maxLvl=Math.max(SAVE.maxLvl,G.lvl);SAVE.gold+=gd;SAVE.combo=Math.max(SAVE.combo,G.maxCombo);if(G.jackpot)SAVE.jackpot=1;
  let nb=false;const b=SAVE.best;if(!b||G.t>b.t||(Math.floor(G.t)>=b.t&&G.kills>b.k)){nb=true;SAVE.best={t:Math.floor(G.t),k:G.kills}}saveNow();return nb}
function slotLine(o){if(!o)return'Empty';o=cleanSave(o);const w=WORDER.filter(id=>wOk(id,o)).length;return`${o.kills} kills · best ${o.best?fmtT(o.best.t):'--:--'} · ${w}/${WORDER.length} weapons · ${o.gold} gold`}
function renderSlots(){$('slots').innerHTML=[1,2,3].map(n=>{const o=n===slot?SAVE:readSlot(n);return`<div class="slot${n===slot?' on':''}"><div><b>SLOT ${n}${n===slot?' (PLAYING)':''}</b><small>${slotLine(o)}</small></div>${n===slot?'':`<button class="btn" data-s="use" data-n="${n}">USE</button>`}<button class="btn alt" data-s="del" data-n="${n}">DELETE</button></div>`}).join('')}
function openSaves(){renderSlots();$('codeWrap').style.display='none';$('codeMsg').textContent='';$('saves').classList.add('show')}
$('savesClose').onclick=()=>{$('saves').classList.remove('show');refreshTitle();setScreen()};
let delArm=0;
$('slots').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const n=+b.dataset.n;
  if(b.dataset.s==='use'){loadSlot(n);renderSlots();$('codeMsg').textContent='Now playing on slot '+n+'.'}
  else{if(delArm!==n){delArm=n;b.textContent='SURE?';$('codeMsg').textContent='Tap SURE? to wipe slot '+n+'. This cannot be undone.';return}delArm=0;try{localStorage.removeItem('kr_save_'+n);if(n===1){localStorage.removeItem('kr_santa');localStorage.removeItem('kr_best')}}catch(_){}if(n===slot)loadSlot(n);renderSlots();$('codeMsg').textContent='Slot '+n+' wiped.'}});
const enc=o=>'KR1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o))));
$('copyCode').onclick=async()=>{const c=enc(SAVE);$('codeWrap').style.display='block';$('codeLoad').style.display='none';const box=$('codeBox');box.value=c;box.readOnly=true;
  try{await navigator.clipboard.writeText(c);$('codeMsg').textContent='Copied! Paste it in an email or Google Doc to keep it safe.'}catch(_){box.focus();box.select();$('codeMsg').textContent='Copy the code in the box (it is selected).'}};
$('pasteCode').onclick=()=>{$('codeWrap').style.display='block';$('codeLoad').style.display='inline-block';const box=$('codeBox');box.readOnly=false;box.value='';box.placeholder='Paste your KR1. save code here';box.focus();$('codeMsg').textContent='This replaces slot '+slot+'.'};
$('codeLoad').onclick=()=>{try{const v=$('codeBox').value.trim();if(!v.startsWith('KR1.'))throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(v.slice(4)))));if(typeof o!=='object'||!o.unl)throw 0;
  lsSet('kr_save_'+slot,JSON.stringify(cleanSave(o)));loadSlot(slot);renderSlots();$('codeMsg').textContent='Save loaded into slot '+slot+'!';$('codeWrap').style.display='none'}catch(_){$('codeMsg').textContent='That code did not work. Check you copied all of it.'}};

// ================= meta screens =================
let metaBack=null;
function openMeta(html,back){$('metap').innerHTML=html;$('meta').classList.add('show');metaBack=back||null}
function closeMeta(){$('meta').classList.remove('show');refreshTitle();if(metaBack){const f=metaBack;metaBack=null;f()}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function charsScreen(){openMeta(`<h2>CHARACTERS</h2><div class="cgrid">${Object.keys(CHARS).map(k=>{const c=CHARS[k],ok=charOk(k);return`<button class="cc${ok?'':' lk'}${selChar===k?' sel':''}" data-c="${k}"><canvas width="30" height="44" data-pv="${k}"></canvas><b>${ok?c.n:'LOCKED'}</b><small>${ok?c.d:c.unl}</small><span class="st">${ok?`HP ${c.hp} · SPEED ${Math.round(c.spd*100)}% · STARTS WITH ${WDEF[c.start].n[k==='santa'?1:0].toUpperCase()}`:''}</span></button>`}).join('')}</div><div class="row"><button class="btn" data-m="close">DONE</button></div>`);
  for(const c of $('metap').querySelectorAll('[data-pv]')){const k=c.dataset.pv,x=c.getContext('2d');x.drawImage(charOk(k)?SPR[k].idle[0].s:SPR[k].idle[0].w,0,0);if(!charOk(k)){x.globalCompositeOperation='source-in';x.fillStyle='#2a2440';x.fillRect(0,0,30,44)}}}
function shopScreen(){const S=SAVE.shop;openMeta(`<h2>SHOP</h2><p class="gold">${SAVE.gold} GOLD</p><p>Permanent upgrades for every run on this save.</p><div class="sgrid">${Object.keys(SHOP).map(k=>{const d=SHOP[k],l=S[k]||0,max=l>=d.max,c=max?0:shopCost(k,l);
  return`<button class="sc${max?' max':''}${!max&&SAVE.gold<c?' poor':''}" data-sh="${k}"><b>${d.n}</b><small>${d.d}</small><span class="pips">${'■'.repeat(l)}${'□'.repeat(d.max-l)}</span><i>${max?'MAX':c+' GOLD'}</i></button>`}).join('')}</div><div class="row"><button class="btn alt" data-m="refund">REFUND ALL</button><button class="btn" data-m="close">DONE</button></div>`)}
function collScreen(tab){tab=tab||'w';const tabs=(tab==='e'?'<p>Max a weapon to level 8, own its partner item, then open a chest after 6:00.</p>':'')+`<div class="tabs"><button class="btn${tab==='w'?'':' alt'}" data-tab="w">WEAPONS</button><button class="btn${tab==='e'?'':' alt'}" data-tab="e">EVOLUTIONS</button><button class="btn${tab==='m'?'':' alt'}" data-tab="m">ENEMIES</button><button class="btn${tab==='a'?'':' alt'}" data-tab="a">ACHIEVEMENTS</button></div>`;let body='';
  if(tab==='w')body=WORDER.map(id=>{const ok=wOk(id);return`<div class="ci${ok?'':' lk'}"><img alt="" src="${ICON_URL[id]}"><div><b>${ok?WDEF[id].n[SIG[id]?0:0]:'???'}</b><small>${ok?(SIG[id]?CHARS[SIG[id]].n+' weapon. ':'')+WDEF[id].d[0]:lockTxt(id)}</small></div></div>`}).join('');
  else if(tab==='e')body=WORDER.map(id=>{const e=EVO[id],ok=SAVE.evo[id];return`<div class="ci rec${ok?' evo':''}"><div class="recipe"><img alt="" src="${ICON_URL[id]}"><span>+</span><img alt="" src="${ICON_URL[e.p]}"><span>→</span></div><div><b>${ok?e.n[0]:'??? EVOLUTION'}</b><small>${WDEF[id].n[0]} at level 8 + ${PDEF[e.p].n[0]}. Open a chest after 6:00.</small></div></div>`}).join('');
  else if(tab==='m')body=Object.keys(ET).filter(k=>k!=='brk').map(k=>{const ok=SAVE.seen[k],t=ET[k];return`<div class="ci${ok?'':' lk'}"><canvas width="1" height="1" data-en="${k}"></canvas><div><b>${ok?t.n:'???'}</b><small>${ok?t.d:'Not met yet.'}</small></div></div>`}).join('');
  else body=ACH.map(a=>`<div class="ci${SAVE.ach[a.id]?' got':' lk'}"><span class="trophy">${SAVE.ach[a.id]?'★':'☆'}</span><div><b>${a.n}</b><small>${a.d}</small></div></div>`).join('');
  openMeta(`<h2>COLLECTION</h2>${tabs}<div class="clist">${body}</div><div class="row"><button class="btn" data-m="close">DONE</button></div>`);
  for(const c of $('metap').querySelectorAll('[data-en]')){const k=c.dataset.en,fr=SPR[ET[k].spr[0]][0],img=SAVE.seen[k]?fr.s:fr.w;c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);if(!SAVE.seen[k]){x.globalCompositeOperation='source-in';x.fillStyle='#2a2440';x.fillRect(0,0,c.width,c.height)}}}
function setScreen(back){const tog=(k,a,b)=>`<button class="btn alt" data-tog="${k}">${SET[k]===a||SET[k]===true?b[0]:b[1]}</button>`;
  openMeta(`<h2>SETTINGS</h2><div class="sets">
  <label>MUSIC <input type="range" id="sMusic" min="0" max="100" value="${Math.round(SET.music*100)}"></label>
  <label>SOUND FX <input type="range" id="sSfx" min="0" max="100" value="${Math.round(SET.sfx*100)}"></label>
  <label>SCREEN SHAKE <input type="range" id="sShake" min="0" max="100" value="${Math.round(SET.shake*100)}"></label></div>
  <div class="row">${tog('gore','on',['GORE: ON','GORE: REDUCED'])}${tog('nums',true,['DAMAGE NUMBERS: ON','DAMAGE NUMBERS: OFF'])}${tog('scare','full',['SCARES: FULL','SCARES: MILD'])}<button class="btn alt" data-tog="q">GRAPHICS: ${SET.q==='auto'?'AUTO ('+['LOW','MEDIUM','HIGH'][QL]+')':SET.q==='med'?'MEDIUM':SET.q.toUpperCase()}</button>${tog('fps',true,['FPS COUNTER: ON','FPS COUNTER: OFF'])}<button class="btn alt" data-m="fs">FULLSCREEN</button>${back?'':'<button class="btn alt" data-m="saves">SAVE FILES (SLOT '+slot+')</button>'}</div>
  <p class="small">${HINT} ${isTouch?'Tap RAGE when it glows.':'Q for Rage when the bar is full.'}</p><p class="small" style="color:#ff7a8a">Warning: gore, disturbing imagery and sudden scares.</p>
  <div class="row"><button class="btn" data-m="close">DONE</button></div>`,back);
  for(const[id,k]of[['sMusic','music'],['sSfx','sfx'],['sShake','shake']])$(id).addEventListener('input',e=>{SET[k]=+e.target.value/100;saveSet();if(k==='sfx')sfx('click')})}
$('metap').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.m==='close')closeMeta();
  else if(t.dataset.m==='fs')goFull();
  else if(t.dataset.m==='saves'){$('meta').classList.remove('show');openSaves()}
  else if(t.dataset.m==='refund'){let back=0;for(const k in SAVE.shop){for(let l=0;l<SAVE.shop[k];l++)back+=shopCost(k,l)}SAVE.gold+=back;SAVE.spent=Math.max(0,SAVE.spent-back);SAVE.shop={};saveNow();shopScreen();toast('REFUNDED '+back+' GOLD')}
  else if(t.dataset.c){const k=t.dataset.c;if(!charOk(k)){toast(CHARS[k].unl.toUpperCase()+' TO UNLOCK');return}selChar=k;startW=CHARS[k].start;charsScreen()}
  else if(t.dataset.sh){const k=t.dataset.sh,l=SAVE.shop[k]||0;if(l>=SHOP[k].max)return;const c=shopCost(k,l);if(SAVE.gold<c){toast('NOT ENOUGH GOLD');return}SAVE.gold-=c;SAVE.spent+=c;SAVE.shop[k]=l+1;saveNow();sfx('coin');sfx('lvl');shopScreen();checkAch()}
  else if(t.dataset.tab)collScreen(t.dataset.tab);
  else if(t.dataset.tog){const k=t.dataset.tog;if(k==='gore')SET.gore=SET.gore==='on'?'reduced':'on';else if(k==='nums')SET.nums=!SET.nums;else if(k==='q'){const o=['auto','low','med','high'];SET.q=o[(o.indexOf(SET.q)+1)%4];applyQ()}else if(k==='fps'){SET.fps=!SET.fps;$('fpsC').style.display=SET.fps?'block':'none'}else if(k==='scare')SET.scare=SET.scare==='full'?'mild':'full';saveSet();const b=metaBack;setScreen(b)}});
function goFull(){try{document.documentElement.requestFullscreen().then(()=>{if(isTouch&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{})}).catch(()=>toast('FULLSCREEN NOT ALLOWED HERE'))}catch(_){toast('FULLSCREEN NOT ALLOWED HERE')}}
$('shopBtn').onclick=()=>shopScreen();$('collBtn').onclick=()=>collScreen('w');$('setBtn').onclick=()=>setScreen();
let selStage=0;
function stageRow(){$('stageRow').innerHTML=STAGES.map((st,i)=>{const ok=!st.soon&&i<(SAVE.stg||1),sel=i===selStage;return`<button class="stg${ok?'':' lk'}${sel?' sel':''}" data-s="${i}" style="--c:${st.col}"><i>${i+1}</i><b>${ok?st.n:st.soon?'COMING SOON':'LOCKED'}</b><small>${ok?st.d:st.soon?st.n:'Beat '+STAGES[i-1].n+' to unlock'}</small></button>`}).join('')}
function openLoadout(){if(selStage>=(SAVE.stg||1)||STAGES[selStage].soon)selStage=0;stageRow();if(SAVE){checkUnlocks();checkAch()}const ci=selChar==='santa'?1:selChar==='jingle'?2:0;$('loadSub').textContent=CHARS[selChar].n+' · pick a starting weapon. Unlock more by playing.';
  $('wgrid').innerHTML=CHAR_W[selChar].map((id,i)=>{const u=UNL[id],ok=startOk(selChar,id);const pr=u?Math.min(1,statVal(u.k)/u.n):1;
    return`<button class="wc${ok?'':' lk'}${ok&&id===startW?' sel':''}" data-w="${id}" style="animation-delay:${i*.04}s"><img alt="" src="${ICON_URL[id]}"><b>${ok?WDEF[id].n[ci]:'LOCKED'}</b><small>${ok?WDEF[id].d[0]:lockTxt(id)}</small>${ok?'':`<span class="bar"><i style="width:${(pr*100).toFixed(0)}%"></i></span><em class="prog">${progTxt(id)}</em>`}</button>`}).join('');
  $('hardRow').style.display=SAVE.wins>0?'flex':'none';$('hardBtn').textContent='HARD MODE: '+(SAVE.hard?'ON':'OFF');
  if(!startOk(selChar,startW))startW=CHARS[selChar].start;
  $('loadout').classList.add('show')}
$('hardBtn').onclick=()=>{SAVE.hard=!SAVE.hard;saveNow();$('hardBtn').textContent='HARD MODE: '+(SAVE.hard?'ON':'OFF')};
$('wgrid').addEventListener('click',e=>{const c=e.target.closest('.wc');if(!c)return;const id=c.dataset.w;if(!startOk(selChar,id)){toast(lockTxt(id).toUpperCase()+(UNL[id]?' TO UNLOCK':''));return}startW=id;sfx('pick');for(const el of $('wgrid').children)el.classList.toggle('sel',el.dataset.w===id)});
$('loadBack').onclick=()=>$('loadout').classList.remove('show');
$('loadGo').onclick=()=>{$('loadout').classList.remove('show');startGame(selChar,startW)};

// ================= screens =================
let viewChar='krampus';
function refreshTitle(){const c=CHARS[viewChar],ok=charOk(viewChar);
  $('heroName').textContent=ok?c.n:'??? LOCKED';$('heroName').classList.toggle('lk',!ok);$('heroDesc').innerHTML=ok?'<span class="cd">'+c.d+'<br></span>'+(c.pas?'<b class="pas">'+c.pas.split(':')[0]+'</b>'+c.pas.slice(c.pas.indexOf(':')):''):'<span class="unl">🔒 '+c.unl+' to unlock</span>';
  $('stage').classList.toggle('locked',!ok);$('playBtn').textContent=ok?'PLAY':'LOCKED';$('playBtn').classList.toggle('lockedb',!ok);showBest()}
{const d=$('drips');for(let i=0;i<9;i++){const e=document.createElement('i');e.style.left=(4+i*11+Math.random()*5)+'%';e.style.setProperty('--h',(10+Math.random()*26)+'px');e.style.animationDelay=(Math.random()*3.5).toFixed(2)+'s';e.style.animationDuration=(2.8+Math.random()*2).toFixed(2)+'s';d.appendChild(e)}
 const m=$('embers');for(let i=0;i<22;i++){const e=document.createElement('i');e.style.left=(Math.random()*100)+'%';e.style.setProperty('--dx',((Math.random()-.5)*120)+'px');e.style.animationDuration=(5+Math.random()*7).toFixed(1)+'s';e.style.animationDelay=(-Math.random()*10).toFixed(1)+'s';if(Math.random()<.4)e.style.background='#ffd23f';m.appendChild(e)}
$('icShop').src=ICON_URL.gold;$('icColl').src=ICON_URL.naughty}
function cycleChar(dir){const ks=Object.keys(CHARS);viewChar=ks[(ks.indexOf(viewChar)+dir+ks.length)%ks.length];if(charOk(viewChar)){selChar=viewChar;startW=CHARS[selChar].start;sfx('pick')}else sfx('hit');refreshTitle();const st=$('stage');st.classList.remove('swap');void st.offsetWidth;st.classList.add('swap')}
$('chPrev').onclick=()=>cycleChar(-1);$('chNext').onclick=()=>cycleChar(1);
const HINT=isTouch?'Left side: drag to move. Right side or DASH: dodge. Weapons fire on their own. Survive to 10:00 for the boss.':'WASD or arrows to move, Space to dash, Esc to pause. Gamepad works too. Weapons fire on their own. Survive to 10:00 for the boss.';
let starting=false;
function startGame(char,wid){if(starting)return;if(!charOk(char))char='krampus';wid=wid&&startOk(char,wid)?wid:CHARS[char].start;starting=true;audioInit();if(AC&&AC.state==='suspended')AC.resume();
  const fromTitle=$('title').style.display!=='none';if(fromTitle)$('title').classList.add('leave');$('card').classList.remove('show');$('msg').classList.remove('show');$('lvov').classList.remove('show');
  setTimeout(()=>{starting=false;$('title').style.display='none';$('title').classList.remove('leave');resetPools();
    G=makeState(char);G.pages=[];setStage(selStage);G.hard=!!SAVE.hard&&SAVE.wins>0;G.startW=wid;G.heads=0;const S=SAVE.shop;G.rerolls=2+(S.reroll||0);G.skips=2+(S.skip||0);G.banishes=1+(S.banish||0);recalc();G.p.hp=G.p.maxHp;addWeapon(wid);invDirty=true;for(const k in hc)delete hc[k];G.mode='intro';G.introT=0;
    $('hud').style.display='none';$('dashBtn').style.display='none';$('rageBtn').style.display='none';$('combo').style.display='none';$('bossbar').style.display='none';$('warn2').classList.remove('show');
    const io=$('intro'),sa=char==='santa';$('introSub').textContent=sa?'24 December · Christmas Eve':char==='jingle'?'5 December · the night you turned on your own':'5 December · the night before Saint Nicholas Day';
    io.querySelector('.i1').textContent=sa?'Christmas Eve':'Krampusnacht';$('introLore').textContent=loreLine();
    io.classList.remove('out','show');void io.offsetWidth;io.classList.add('show');sfx('toll')},fromTitle?520:60)}
function introUpdate(dt){const t0=G.introT;G.introT+=dt;const p=G.p;
  if(t0<1.1&&G.introT>=1.1){sfx(G.char==='santa'?'laugh':'growl');sfx('chains');addShake(6);for(let i=0;i<40;i++){const a=Math.random()*6.28,s=30+Math.random()*90;part('k',p.x,p.y,2,Math.cos(a)*s,Math.sin(a)*s*.6,50+Math.random()*120,Math.random()<.3?'#c8cfe0':'#ffffff',Math.random()<.4?2:1)}for(let i=0;i<14;i++)G.smoke.push({x:p.x+(Math.random()-.5)*20,y:p.y,z:Math.random()*8,life:2+Math.random(),s:1})}
  if(G.introT>1.1&&G.introT<1.8&&Math.random()<.5)part('k',p.x+(Math.random()-.5)*14,p.y,1,(Math.random()-.5)*40,(Math.random()-.5)*10,40+Math.random()*40,'#ffffff',1);
  partsUpdate(dt,true);G.shake=Math.max(0,G.shake-dt*20);
  if(G.introT>=3.2)beginPlay()}
function beginPlay(){if(!G||G.mode!=='intro')return;G.mode='play';G.introT=9;const io=$('intro');io.classList.add('out');setTimeout(()=>io.classList.remove('show','out'),600);
  $('hud').style.display='block';if(isTouch){$('dashBtn').style.display='block';$('rageBtn').style.display='block'}toast(G.char==='santa'?'THE PERCHTEN ARE COMING':G.hard?'HARD MODE. GOOD LUCK.':'KRAMPUSNACHT HAS BEGUN')}
$('intro').addEventListener('pointerdown',e=>{e.preventDefault();if(G&&G.mode==='intro'){G.introT=Math.max(G.introT,1.8);beginPlay()}});
addEventListener('keydown',e=>{if(e.code==='Enter'&&$('loadout').classList.contains('show')){$('loadGo').click();return}if(G&&G.mode==='intro'&&!e.repeat){G.introT=Math.max(G.introT,1.8);beginPlay()}});
function startDeath(){const p=G.p;G.mode='dying';G.dead=true;G.dieT=0;G.hs=0;joy.on=false;$('lvov').classList.remove('show');$('dashBtn').style.display='none';$('rageBtn').style.display='none';$('combo').style.display='none';
  sfx('growl');sfx('lose');addShake(10);G.flash=.35;
  for(let i=0;i<50;i++){const a=Math.random()*6.28,s=30+Math.random()*120;part('b',p.x,p.y,14,Math.cos(a)*s,Math.sin(a)*s*.7,60+Math.random()*150,Math.random()<.7?'#c8102e':'#7a0a1a',Math.random()<.4?2:1)}
  for(let i=0;i<8;i++)part('g',p.x,p.y,12,(Math.random()-.5)*90,(Math.random()-.5)*60,80+Math.random()*80,G.char==='santa'?'#f4f4fa':'#45302a',2)}
function deathUpdate(dt){G.dieT+=dt;update(dt*(G.dieT<1.6?.18:.05));if(G.dieT>=2.4&&G.mode==='dying')endGame(false)}
$('playBtn').onclick=()=>{audioInit();if(!charOk(viewChar)){toast(CHARS[viewChar].unl.toUpperCase()+' TO UNLOCK');sfx('hit');const b=$('playBtn');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');return}selChar=viewChar;openLoadout()};
$('dashBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();tryDash()});
$('rageBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();activateRage()});$('ragebar').addEventListener('click',()=>activateRage());
$('pauseBtn').onclick=()=>togglePause();
$('card').addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;const k=a.dataset.a;
  if(k==='endless'){$('card').classList.remove('show');G.mode='play';G.winT=-1;G.endless=true;G.committed=false;G.baseK=G.kills;G.baseGold=G.gold;G.nextBoss=G.t+300;$('hud').style.display='block';if(isTouch){$('dashBtn').style.display='block';$('rageBtn').style.display='block'}toast('ENDLESS MODE. IT NEVER STOPS.');invDirty=true;return}
  $('card').classList.remove('show');if(k==='menu')toMenu();else if(k==='retry')startGame(G.char,G.startW);else if(k==='santa'){selChar='santa';startGame('santa',CHARS.santa.start)}});
function showMsg(html){$('msgp').innerHTML=html;$('msg').classList.add('show')}
function statLine(){const s=G.st;return[['DAMAGE',Math.round(s.might*100)+'%'],['AREA',Math.round(s.area*100)+'%'],['COOLDOWN',Math.round(s.cd*100)+'%'],['SPEED',Math.round(s.spd*100)+'%'],['ARMOR',s.armor],['REGEN',s.regen.toFixed(1)+'/s'],['LUCK',Math.round(s.luck*100)+'%'],['XP',Math.round(s.growth*100)+'%'],['MAGNET',Math.round(s.magnet*100)+'%']].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join('')}
function pausePanel(){showMsg(`<h2>PAUSED</h2><div class="build">${G.weapons.map(w=>`<div class="${w.evo?'evo':''}"><img alt="" src="${ICON_URL[w.id]}"><b>${esc(nameOf({kind:'w',id:w.id}))}</b><i>${w.evo?'EVOLVED':'LV '+w.lvl}</i>${w.evo?'':`<em class="evotag${G.passives[EVO[w.id].p]?' ok':''}"><img alt="" src="${ICON_URL[EVO[w.id].p]}">${G.passives[EVO[w.id].p]?'✔':'NEEDS'}</em>`}</div>`).join('')}${Object.keys(G.passives).map(k=>`<div><img alt="" src="${ICON_URL[k]}"><b>${PDEF[k].n[ni()]}</b><i>LV ${G.passives[k]}</i></div>`).join('')}</div>
  <div class="stats small">${statLine()}</div><div class="row"><button class="btn" data-a="resume">RESUME</button><button class="btn alt" data-a="settings">SETTINGS</button><button class="btn alt" data-a="menu">QUIT</button></div>`)}
function togglePause(){if(!G||G.demo)return;if(G.mode==='play'){G.mode='pause';joy.on=false;pausePanel()}
  else if(G.mode==='pause'){G.mode='play';$('msg').classList.remove('show');$('meta').classList.remove('show')}}
$('msgp').addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;const k=a.dataset.a;
  if(k==='resume')togglePause();else if(k==='settings'){$('msg').classList.remove('show');setScreen(()=>pausePanel())}
  else if(k==='menu')toMenu();else if(k==='retry'){$('msg').classList.remove('show');startGame(G.char,G.startW)}});
function showBest(){if(!SAVE)return;const b=SAVE.best;$('best').innerHTML=`<span>SAVE <b>${slot}</b></span><span>BEST <b>${b?fmtT(b.t):'--:--'}</b></span><span>KILLS <b>${SAVE.kills}</b></span><span>WEAPONS <b>${WORDER.filter(id=>wOk(id)).length}/${WORDER.length}</b></span>`;$('goldT').textContent=SAVE.gold+' GOLD';$('shopBtn').classList.toggle('pulse',Object.keys(SHOP).some(k=>(SAVE.shop[k]||0)<SHOP[k].max&&SAVE.gold>=shopCost(k,SAVE.shop[k]||0)))}
function endGame(win){if(G.mode==='over')return;G.mode='over';G.won=win;$('lvov').classList.remove('show');$('dashBtn').style.display='none';$('rageBtn').style.display='none';$('combo').style.display='none';$('hud').style.display='none';$('warn2').classList.remove('show');
  const runGold=G.gold-(G.baseGold||0);checkUnlocks();const nb=commitRun(win);
  const sa=G.char==='santa',bossIsK=CHARS[G.char].boss==='krampus';
  let unlock='';if(win&&!G.endless){const si=STAGES.indexOf(STG),nx=si+1;if(STAGES[nx]&&!STAGES[nx].soon&&SAVE.stg<nx+1){SAVE.stg=nx+1;saveNow();unlock+='<p class="nb">NEW STAGE: '+STAGES[nx].n+'</p>'}}if(win&&!SAVE.santa){SAVE.santa=true;santaUnlocked=true;saveNow();unlock='<p class="nb">SANTA UNLOCKED!</p>'}
  if(G.newChar)unlock+='<p class="nb">JINGLE THE ELF UNLOCKED!</p>';
  if(G.newUnl&&G.newUnl.length)unlock+='<p class="nb">NEW WEAPON'+(G.newUnl.length>1?'S':'')+': '+G.newUnl.map(id=>WDEF[id].n[sa?1:0].toUpperCase()).join(', ')+'</p>';
  checkAch();
  const head=win?(bossIsK?'Krampus is bound':'Santa is dead'):(sa?'The Perchten got you':'The elves won'),
    rhyme=win?(bossIsK?'The devil’s bound in chains once more,<br>so naughty ones can sleep secure.':'The sleigh lies broken in the snow,<br>now every naughty elf must go.'):(sa?'The Krampus laughs, his bells ring out,<br>no Christmas now, without a doubt.':'Your chains are broken, basket bare,<br>and elves go dancing everywhere.'),
    stamp=win?(bossIsK?'BOUND':'SURVIVED'):'NAUGHTY';
  const dm=Object.entries(G.dmgBy).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=dm.length?dm[0][1]:1;
  const dmgHtml=dm.length?`<div class="dmg">${dm.map(([id,v])=>`<div><img alt="" src="${ICON_URL[id]||ICON_URL.gold}"><span><i style="width:${(v/mx*100).toFixed(0)}%"></i></span><b>${v>=10000?(v/1000).toFixed(1)+'k':v}</b></div>`).join('')}</div>`:'';
  const btns=`<div class="row">${win&&!G.endless?'<button class="btn" data-a="endless">CONTINUE: ENDLESS</button>':''}${win&&!sa&&SAVE.santa?'<button class="btn alt" data-a="santa">PLAY AS SANTA</button>':''}<button class="btn${win?' alt':''}" data-a="retry">${win?'AGAIN':'RETRY'}</button><button class="btn alt" data-a="menu">MENU</button></div>`;
  $('card').innerHTML=`<div class="post"><div class="stamp">${stamp}</div><div class="gr">${sa?'Merry Christmas':'Gruß vom Krampus'}</div><h3>${head.toUpperCase()}</h3><canvas id="cardArt" width="96" height="48"></canvas><div class="rhyme">${rhyme}</div>${nb?'<p class="nb">NEW BEST!</p>':''}${unlock}<div class="stats"><div><b data-n="${Math.floor(G.t)}" data-time="1">00:00</b>SURVIVED</div><div><b data-n="${G.kills}">0</b>KILLS</div><div><b data-n="${G.lvl}">0</b>LEVEL</div><div><b data-n="${runGold}">0</b>GOLD</div></div>${dmgHtml}${btns}<div class="fact">${loreLine()}</div></div>`;
  $('card').classList.add('show');sfx(win?'win':'toll');
  const art=$('cardArt').getContext('2d');art.imageSmoothingEnabled=false;let at=0;
  const bossSpr=bossIsK?SPR.krampus:SPR.santa,winner=win?SPR[G.char]:(sa?SPR.krampus:null),loser=win?bossSpr:SPR[G.char];
  const drawArt=()=>{if(!$('cardArt'))return;at+=1/30;art.fillStyle='#1a1d36';art.fillRect(0,0,96,48);art.fillStyle='#eef3ff';art.fillRect(0,40,96,8);art.fillStyle='#c9d6ee';for(let i=0;i<96;i+=7)art.fillRect(i,40,3,1);
    for(let i=0;i<14;i++){art.fillStyle='#fff';art.fillRect((i*37+at*8)%96|0,(i*23+at*18)%40|0,1,1)}
    const L=loser.walk[0].s;art.save();art.translate(40,41);art.rotate(-Math.PI/2);art.drawImage(L,-L.width/2|0,-L.height);art.restore();art.fillStyle='#c8102e';art.fillRect(28,40,26,2);art.fillRect(50,41,4,1);
    if(winner){const fr=winner.idle[Math.floor(at*5)%4].s;art.drawImage(fr,64-fr.width/2|0,41-fr.height)}else{for(let i=0;i<3;i++){const fr=SPR.elfG[Math.floor(at*7+i)%4].s;art.drawImage(fr,56+i*13,41-fr.height-(Math.floor(at*6+i)%2))}}
    setTimeout(()=>requestAnimationFrame(drawArt),33)};drawArt();
  setTimeout(()=>{const els=[...$('card').querySelectorAll('[data-n]')],t0=performance.now();const step=()=>{const k=Math.min(1,(performance.now()-t0)/900),e2=1-Math.pow(1-k,3);
    for(const el of els){const n=Math.round(+el.dataset.n*e2);el.textContent=el.dataset.time?fmtT(n):n}if(k<1)requestAnimationFrame(step);else sfx('pick')};step()},1150)}
function toMenu(){viewChar=selChar;STG=STAGES[0];chunks.clear();if(G&&!G.demo&&!G.committed&&G.mode!=='intro'){checkUnlocks();commitRun(false)}for(const id of['loadout','saves','meta','card','intro','msg','lvov'])$(id).classList.remove('show');$('chestOv').className='';chest=null;
  $('lore').textContent=loreLine();$('dashBtn').style.display='none';$('rageBtn').style.display='none';$('combo').style.display='none';$('warn2').classList.remove('show');$('hud').style.display='none';$('title').style.display='flex';resetPools();G=makeState('krampus');G.demo=true;G.mode='title';refreshTitle();checkAch()}


// ================= loop =================
const pvK=$('pvK').getContext('2d'),sil=$('sil').getContext('2d');
let last=performance.now(),pvT=0,fCount=0,fpsT=0,fps=60;
function loop(now){let dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;fCount++;fpsT+=dt;if(fpsT>=1){fps=fCount/fpsT;fCount=0;fpsT=0;autoQ()}
  try{pollPad();
    if(G){if(G.slowT>0){G.slowT-=dt;if(G.slowT<=0)G.timeScale=1}const sdt=dt*(G.timeScale||1);
      if(!G.demo&&G.mode==='play'){if(G.hs>0)G.hs-=dt;else update(sdt)}else if(!G.demo&&G.mode==='intro')introUpdate(dt);else if(!G.demo&&G.mode==='dying')deathUpdate(dt);render();if(!G.demo&&G.mode!=='over')hud()}
    if(G&&G.demo){pvT+=dt;const lk=!charOk(viewChar),f=Math.floor(pvT*(lk?4:10))%(lk?4:8),S=SPR[viewChar];pvK.clearRect(0,0,30,44);pvK.drawImage(lk?S.idle[f].s:S.walk[f].s,0,0);if(lk){pvK.globalCompositeOperation='source-in';pvK.fillStyle='#07050d';pvK.fillRect(0,0,30,44);pvK.globalCompositeOperation='source-over';if(Math.sin(pvT*2)>-.9){pvK.fillStyle='#ff2a3a';pvK.fillRect(17,9,2,1)}}
      const fr=SPR.krampusBoss.idle[Math.floor(pvT*4)%4].s;sil.clearRect(0,0,64,72);sil.drawImage(fr,8,2);sil.globalCompositeOperation='source-in';sil.fillStyle='#07050d';sil.fillRect(0,0,64,72);sil.globalCompositeOperation='source-over';
      const ey=Math.sin(pvT*2)>-.95;if(ey){sil.fillStyle='#ff2a3a';sil.fillRect(37,19,3,2);sil.fillRect(35,19,1,1)}}
  }catch(err){console.error(err)}
  requestAnimationFrame(loop)}
if(isDev()){window.__G=()=>G;window.__fps=()=>fps}
resize();loadSlot(+(lsGet('kr_slot')||1)||1);toMenu();requestAnimationFrame(loop);

// ---- graphics quality: Auto watches the frame rate during play and steps down (or back up) a level
let aqLow=0,aqHigh=0;
function autoQ(){if(SET.fps){const el=$('fpsC');el.textContent=Math.round(fps)+' FPS'+(SET.q==='auto'?' · '+['LOW','MED','HIGH'][QL]:'');el.style.color=fps>=55?'#7affa0':fps>=40?'#ffd23f':'#ff5a5a'}
  if(SET.q!=='auto'||!G||G.demo||G.mode!=='play')return;if(document.hidden)return;
  if(fps<48){aqHigh=0;if(++aqLow>=2&&QL>0){QL--;Q=QT[QL];aqLow=0;toast('GRAPHICS: '+['LOW','MEDIUM','HIGH'][QL])}}
  else if(fps>58.5){aqLow=0;if(++aqHigh>=20&&QL<2){QL++;Q=QT[QL];aqHigh=0}}else{aqLow=0;aqHigh=0}}
if(SET.q==='auto'){QL=(navigator.hardwareConcurrency||4)<=4||isTouch?1:2;if((navigator.deviceMemory||8)<=2)QL=0}applyQ();
$('fpsC').style.display=SET.fps?'block':'none';

$('stageRow').addEventListener('click',e=>{const b=e.target.closest('.stg');if(!b)return;const i=+b.dataset.s,st=STAGES[i];if(st.soon||i>=(SAVE.stg||1)){toast(st.soon?'COMING IN THE NEXT UPDATE':'BEAT '+STAGES[i-1].n+' TO UNLOCK');sfx('hit');return}selStage=i;sfx('pick');stageRow()});

$('shrineOv').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)closeDeal(b.dataset.d==='take')});
