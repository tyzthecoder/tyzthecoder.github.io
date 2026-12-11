/* Menus, login, saving and the flow between runs. Menus are plain HTML so every button is tappable. */
(() => {
  const $ = id => document.getElementById(id);
  const UA = navigator.userAgent, isChromebook = /CrOS/.test(UA);
  const isTouch = matchMedia('(pointer:coarse)').matches;
  const fmt = n => Math.round(n).toLocaleString('en-GB');
  const mmss = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
  const dur = ms => { const m=Math.max(0,Math.floor(ms/6e4)), d=Math.floor(m/1440), h=Math.floor(m%1440/60); return d?`${d}d ${h}h`:h?`${h}h ${m%60}m`:`${m%60}m`; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const siteLite = () => { try { return localStorage.getItem('tyz-fx')==='lite'; } catch { return false; } };
  const DEF = () => ({coins:0, lastChar:'spark', tut:false,
    unlocks:{chars:{}, weapons:{}, cos:{}, evos:{}, flags:{}}, equipped:{skin:'classic', trail:'none', color:'white'},
    stats:{runs:0, colDmg:0, best:0, bosses:0, time:0, kills:0, strikes:0}, settings:{sfx:0.6, music:0.4, gfx:siteLite()?'low':'auto', stick:'any'}});
  const QS={low:0, med:1, high:2};
  // Auto starts from a guess (phones, Chromebooks and small CPUs start on Medium), then remembers where it settled
  const guessQ = () => /CrOS|Android|iPhone|iPad|Mobile/.test(navigator.userAgent) || (navigator.hardwareConcurrency||4)<=4 || (navigator.deviceMemory||8)<=4 ? 1 : 2;
  const runQ = () => S.settings.gfx in QS ? QS[S.settings.gfx] : Math.min(guessQ(), S.settings.autoQ ?? 2);
  const merge = (d,s) => { for (const k in s){ const v=s[k]; if (v && typeof v==='object' && d[k] && typeof d[k]==='object') merge(d[k],v); else if (v!==undefined && v!==null) d[k]=v; } return d; };

  let S = DEF(), mode = null, week = UK.week(), col = colossusFor(week.id), shared = {damage:0, killedAt:null}, unwatch = ()=>{};
  let selChar = 'spark', opt = {}, inRun = false, modal = false, downShown = false, lastAct = Date.now(), hudCache = {};

  /* ---------- screens ---------- */
  const SCREENS = ['s-load','s-auth','s-title','s-select','s-boards','s-coll','s-results'];
  let cur = 's-load';
  function show(id){ for (const s of SCREENS) $(s).classList.toggle('on', s===id); cur=id;
    $('corner').classList.toggle('on', ['s-title','s-select','s-boards','s-coll','s-results'].includes(id));
    $('cn-name').textContent = mode==='user' ? Net.name : 'Guest';
    $('logout').textContent = mode==='user' ? 'Not you? Log out' : 'Log in';
  }
  const overlay = (id,on) => { $(id).classList.toggle('on', on); if (on) $('banner').classList.remove('go'); }; // a banner never shows through a menu
  function toast(t){ const d=document.createElement('div'); d.className='toast'; d.textContent=t; $('toasts').appendChild(d); setTimeout(()=>d.remove(), 3200); }
  function banner(t,s,slam){ const b=$('banner'); $('bn-t').textContent=t; $('bn-s').textContent=s||''; b.classList.remove('go'); b.classList.toggle('slam',!!slam); void b.offsetWidth; b.classList.add('go'); }
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { Sfx.play('click'); enterTitle(); });

  /* ---------- saving ---------- */
  let saveT;
  function save(now){ clearTimeout(saveT); saveT = setTimeout(async () => {
    if (mode==='user'){ try { await Net.save(S); } catch (e) { toast('Couldn\'t save to your account. Check your internet.'); } }
    else try { localStorage.setItem('colossus-guest', JSON.stringify(S)); } catch {}
  }, now?0:800); }
  function applySettings(){ document.documentElement.classList.toggle('lite', runQ()===0); /* Low also stills the menu animations */ Sfx.setVol({sfx:S.settings.sfx, music:S.settings.music}); }

  /* ---------- login ---------- */
  let authMode = 'login';
  function blocked(name){
    const n = name.toLowerCase().replace(/_/g,'').replace(/0/g,'o').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t').replace(/@/g,'a').replace(/\$/g,'s');
    return [n.replace(/1/g,'i'), n.replace(/1/g,'l')].some(v => BLOCKLIST.some(w => v.includes(w)));
  }
  function setAuthMode(m){ authMode=m; $('t-login').classList.toggle('on',m==='login'); $('t-new').classList.toggle('on',m==='new');
    $('confirmwrap').hidden = m==='login'; $('a-go').textContent = m==='login'?'Log in':'Create player'; $('a-err').textContent='';
    $('a-pass').autocomplete = m==='login'?'current-password':'new-password'; $('a-name').focus(); }
  $('t-login').onclick = () => setAuthMode('login'); $('t-new').onclick = () => setAuthMode('new');
  document.querySelectorAll('[data-eye]').forEach(b => b.onclick = () => { const i=$(b.dataset.eye); i.type = i.type==='password'?'text':'password'; });
  $('a-name').addEventListener('keydown', e => { if (e.key==='Enter'){ e.preventDefault(); $('a-pass').focus(); } });
  $('a-pass').addEventListener('keydown', e => { if (e.key==='Enter'){ e.preventDefault(); authMode==='new' ? $('a-pass2').focus() : doAuth(); } });
  $('a-pass2').addEventListener('keydown', e => { if (e.key==='Enter'){ e.preventDefault(); doAuth(); } });
  $('a-go').onclick = doAuth;
  function showAuth(msg){
    mode=null; show('s-auth'); setAuthMode('login'); $('a-pass').value=''; $('a-pass2').value='';
    $('a-remember').checked = !isChromebook;
    const off = !Net.online; $('a-offline').hidden = !off; ['a-name','a-pass','a-pass2','a-go'].forEach(i => $(i).disabled = off);
    if (msg) $('a-err').textContent = msg;
  }
  let busy = false;
  async function doAuth(){
    if (busy) return;
    const name=$('a-name').value.trim(), pass=$('a-pass').value, remember=$('a-remember').checked, err=$('a-err');
    if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) return err.textContent = 'Usernames are 3–16 letters, numbers or _ (no spaces).';
    if (pass.length<6) return err.textContent = 'Passwords need at least 6 characters.';
    if (authMode==='new'){
      if (blocked(name)) return err.textContent = 'That name isn\'t allowed. Try another one.';
      if (pass !== $('a-pass2').value) return err.textContent = 'The two passwords don\'t match.';
    }
    busy=true; $('a-go').disabled=true; err.textContent = authMode==='new' ? 'Creating your player…' : 'Logging in…';
    const fresh = DEF(); fresh.settings = S.settings;
    const r = authMode==='new' ? await Net.register(name, pass, remember, fresh) : await Net.login(name, pass, remember);
    busy=false; $('a-go').disabled=false;
    if (r.err) return err.textContent = r.err;
    try { sessionStorage.setItem('colossus-remember', remember?'1':'0'); } catch {}
    err.textContent='';
    await enterUser(authMode==='new' ? fresh : null);
  }
  async function enterUser(fresh){
    mode='user'; S=DEF();
    try { merge(S, fresh || await Net.loadSave() || {}); } catch { toast('Couldn\'t load your progress. Playing anyway.'); }
    applySettings(); enterTitle(); checkRewards();
  }
  function enterGuest(){
    mode='guest'; S=DEF();
    try { merge(S, JSON.parse(localStorage.getItem('colossus-guest')||'{}')); sessionStorage.setItem('colossus-guest-session','1'); } catch {}
    applySettings(); enterTitle();
  }
  $('a-guest').onclick = () => { Sfx.play('click'); enterGuest(); };
  $('logout').onclick = async () => {
    if (mode!=='user'){ try { sessionStorage.removeItem('colossus-guest-session'); } catch {} return showAuth(); }
    clearTimeout(saveT); await Net.logout(); showAuth('Logged out. See you next time!');
  };
  // shared Chromebooks: without "Remember me", log out after 15 minutes of nobody touching the menus
  ['pointerdown','keydown'].forEach(e => addEventListener(e, () => lastAct=Date.now(), {capture:true}));
  setInterval(() => {
    let remember=true; try { remember = sessionStorage.getItem('colossus-remember')!=='0'; } catch {}
    if (mode==='user' && !remember && !inRun && Date.now()-lastAct > 15*6e4){ Net.logout().then(() => showAuth('Logged out after 15 minutes of no activity.')); }
  }, 30000);

  /* ---------- title ---------- */
  function enterTitle(){
    show('s-title'); renderTitle(); renderColossus();
    let seen=true; try { seen = localStorage.getItem('colossus-intro')==='1'; } catch {} if (!seen) showIntro(); // first visit only
  }
  function showIntro(){ overlay('s-intro',true); setTimeout(()=>$('in-go').focus(),50); }
  function closeIntro(){ overlay('s-intro',false); try { localStorage.setItem('colossus-intro','1'); } catch {} }
  $('in-go').onclick = () => { Sfx.play('click'); closeIntro(); };
  $('b-help').onclick = () => { Sfx.play('click'); showIntro(); };
  function renderTitle(){
    $('cn-name').style.color = mode==='user' ? COSMETICS.color[S.equipped.color]?.hex||'' : ''; // name colour cosmetic shows in the corner
    if (!charUnlocked(S.lastChar)) S.lastChar='spark';
    $('playas').textContent = `as ${CHARS[S.lastChar].name}`;
    const dm = DAILY_MODS[dailyMod()]; $('daily').textContent = `🎲 ${dm.name}`; $('daily-desc').textContent = `Today's modifier, ${dm.name}: ${dm.desc}`;
    const o=$('t-offline'); o.hidden = mode==='user' && Net.online;
    o.textContent = !Net.online ? 'Offline: scores won\'t count.' : 'Guest: scores won\'t count. Log in to help kill the Colossus!';
    renderEvent();
  }
  const wk=$('colpanel'), wkToggle=()=>wk.setAttribute('aria-expanded', wk.classList.toggle('open'));
  wk.onclick=wkToggle; wk.onkeydown=e=>{ if (e.key==='Enter'||e.key===' '){ e.preventDefault(); wkToggle(); } };
  function renderEvent(){
    const now=Date.now(), ev=events(now)[0], el=$('evt'); $('evt-desc').textContent=''; if (!ev){ el.hidden=true; return; }
    el.hidden=false; const live = ev.start<=now; el.classList.toggle('soon', !live);
    el.textContent = live ? `🔥 ${ev.name} · ${mmss((ev.end-now)/1000)}` : `⏳ ${ev.name} in ${dur(ev.start-now)}`;
    $('evt-desc').textContent = `${live?'Event on now':'Next event'}, ${ev.name}: ${ev.desc}`;
  }
  function renderColossus(){
    const left = Math.max(0, col.hp - shared.damage), f = left/col.hp;
    $('c-name').textContent = col.name; $('c-name').style.setProperty('--bc', '#'+col.eye.toString(16).padStart(6,'0'));
    const art=$('bgart'), lost=Net.online?1-f:0, ak=col.id+':'+Math.round(lost*10); // it looks more wounded as the week's HP drops
    if (art.dataset.id!==ak){ try { const c=Game.colossusArt(col,lost); art.innerHTML=''; art.appendChild(c); art.dataset.id=ak; } catch(e){} } // retried next render if the game isn't booted yet
    $('c-gim').textContent = 'Gimmick: '+col.gimmickText;
    $('c-bar').style.width = (f*100).toFixed(2)+'%';
    $('c-hp').textContent = Net.online ? `${fmt(left)} HP left (${(f*100).toFixed(1)}%)` : 'Offline: can\'t see the shared health bar';
    $('c-time').textContent = shared.killedAt ? `💀 DEFEATED in ${dur(shared.killedAt-week.start)}` : `Escapes in ${dur(week.end-Date.now())}`;
  }
  async function renderLastWeek(){
    if (!Net.online) return;
    const pw = UK.weekBefore(week.id), pc = colossusFor(pw);
    try { const v = await Net.getColossus(pw);
      $('c-last').textContent = v.killedAt ? `Last week: ${pc.name} was defeated in ${dur(v.killedAt-UK.weekStart(pw))}.` : `Last week: ${pc.name} escaped…`;
    } catch {}
  }
  function watch(){ unwatch(); shared={damage:0, killedAt:null}; downShown=false;
    unwatch = Net.watchColossus(week.id, v => { const was=!!shared.killedAt; shared={damage:v.damage||0, killedAt:v.killedAt||null}; renderColossus();
      if (!was && shared.killedAt && !inRun && mode){ banner('COLOSSUS DOWN!', `${col.name} has fallen`); checkRewards(); } });
    renderLastWeek(); }
  setInterval(() => {
    if (UK.week().id !== week.id){ week=UK.week(); col=colossusFor(week.id); watch(); }
    if (cur==='s-title'){ renderEvent(); renderColossus(); }
  }, 1000);
  $('play').onclick = () => startRun(S.lastChar);
  $('b-chars').onclick = () => { Sfx.play('click'); renderSelect(); show('s-select'); };
  $('b-boards').onclick = () => { Sfx.play('click'); show('s-boards'); renderBoards('week'); };
  $('b-coll').onclick = () => { Sfx.play('click'); renderColl(); show('s-coll'); };
  $('b-set').onclick = () => openSettings();

  /* Colossus kill rewards: everyone who dealt damage in a week where it died gets that boss's cosmetic */
  async function checkRewards(){
    if (mode!=='user' || !Net.online) return;
    let changed=false;
    for (let i=0;i<4;i++){ const w = i ? UK.weekBefore(week.id,i) : week.id, flag='k'+w;
      if (S.unlocks.flags[flag]) continue;
      try { const [v, me] = await Promise.all([Net.getColossus(w), Net.myEntry(w)]);
        if (v.killedAt && me){ const c=colossusFor(w); S.unlocks.flags[flag]=true; S.stats.bosses++; S.unlocks.cos['skin_'+c.reward]=true; changed=true;
          toast(`You helped kill ${c.name}! Reward: ${COSMETICS.skin[c.reward].name} skin`); }
      } catch {} }
    if (changed){ milestones(); save(true); }
  }

  /* ---------- characters ---------- */
  function charUnlocked(id){ const c=CHARS[id]; if (!c) return false; if (c.secret || c.unlock) return !!S.unlocks.chars[id] || (c.unlock && S.stats.runs>=c.unlock.runs); return true; }
  function portrait(id){ const c=Game.tex(CHARS[id].tex); c.className='portrait'; return c; }
  function renderSelect(){
    selChar = charUnlocked(S.lastChar) ? S.lastChar : 'spark';
    const g=$('chars'); g.innerHTML='';
    for (const id in CHARS){ const c=CHARS[id], ok=charUnlocked(id), d=document.createElement('button'); d.type='button';
      d.className='card'+(ok?'':' locked')+(id===selChar?' sel':'');
      if (ok){ d.appendChild(portrait(id)); d.insertAdjacentHTML('beforeend', `<h3>${c.name}</h3><p>${c.desc}</p>`); }
      else d.innerHTML = c.secret ? `<div style="font-size:44px">?</div><h3>???</h3><p>A secret. Nobody knows how to unlock this one…</p>` : `<div style="font-size:44px">🔒</div><h3>${c.name}</h3><p>${c.desc}</p>`;
      d.onclick = () => { if (!ok) return Sfx.play('hurt'); selChar=id; Sfx.play('click'); g.querySelectorAll('.card').forEach(e=>e.classList.remove('sel')); d.classList.add('sel'); };
      d.ondblclick = () => ok && startRun(id);
      g.appendChild(d); }
    const o=$('opts'); o.innerHTML='';
    for (const k in OPT_MODS){ const m=OPT_MODS[k], b=document.createElement('button'); b.type='button'; b.className='btn small'+(opt[k]?' red':'');
      b.innerHTML=`${m.name} <span class="mini">+${Math.round(m.bonus*100)}%</span>`; b.title=m.desc;
      b.onclick=()=>{ opt[k]=!opt[k]; b.classList.toggle('red',!!opt[k]); Sfx.play('click'); }; o.appendChild(b); }
    $('twopwrap').hidden = isTouch;
  }
  $('play2').onclick = () => startRun(selChar);

  /* ---------- the run ---------- */
  function startRun(ch){
    if (!charUnlocked(ch)) ch='spark';
    S.lastChar=ch; Sfx.start(); Sfx.play('click');
    for (const s of SCREENS) $(s).classList.remove('on'); $('corner').classList.remove('on'); cur=null;
    $('hud').classList.add('on'); $('touch').classList.add('on'); $('bossbar').style.display='none'; $('colbar').style.display='none';
    inRun=true; modal=false; hudCache={}; downShown=!!shared.killedAt; tutStep=S.tut?99:0;
    Game.start({char:ch, daily:dailyMod(), opt:{...opt}, twoP:$('twop').checked && !isTouch, q:runQ(), auto:!(S.settings.gfx in QS), skin:S.equipped.skin, trail:S.equipped.trail,
      unlocked:S.unlocks.weapons, colossus:col, colLost:Net.online?Math.min(1,shared.damage/col.hp):0, lunch:activeEvent('lunch'), horde:activeEvent('horde'), hooks});
    // one play per visit (like every other game), not one per run: retrying after a death isn't a new play
    if (!window.__tyzPlayed) { window.__tyzPlayed=true; try { trackPlayStart('colossus'); } catch {} }
  }
  let tutStep=0;
  const TUT=[[1, isTouch?'Drag anywhere to move':'Move with WASD or the arrow keys'], [6,'Your weapons fire by themselves'], [13,'Grab the gems to level up'], [22,'Survive the zone, beat the mini-boss, then hit the COLOSSUS'], [32, isTouch?'Tap ❚❚ to pause':'Press Esc to pause']];
  const hooks = {
    hud(st){
      const set=(id,k,v,fn)=>{ if (hudCache[k]!==v){ hudCache[k]=v; fn($(id),v); } };
      set('h-hp','hp',Math.round(st.hp/st.max*100),(e,v)=>e.style.width=v+'%');
      set('h-xp','xp',Math.round(st.xp/st.need*100),(e,v)=>e.style.width=v+'%');
      set('h-lv','lv',st.level+'|'+Math.ceil(st.hp)+(st.hp2!==undefined?'|'+Math.ceil(st.hp2):''),e=>e.textContent=`LV ${st.level} · ${Math.ceil(st.hp)} HP`+(st.hp2!==undefined?` · P2 ${Math.ceil(st.hp2)} HP`:''));
      const zl = st.phase==='strike' ? 'COLOSSUS STRIKE' : st.phase==='boss' ? 'MINI-BOSS!' : `ZONE ${st.zi+1} · ${st.zone}`;
      set('h-zone','z',zl,(e,v)=>e.textContent=v);
      set('h-t','t',st.phase==='strike'?mmss(Math.max(0,st.strikeLeft)):st.phase==='zone'?mmss(st.zoneLeft):mmss(st.T),(e,v)=>e.textContent=v);
      set('h-k','k',st.kills+'|'+st.coins,e=>e.textContent=`💀 ${fmt(st.kills)}  🪙 ${st.coins}`);
      set('hicons','ic',JSON.stringify([st.weapons,st.passives]),e=>e.innerHTML=st.weapons.map(w=>`<span class="${w.evo?'evo':''}">${w.icon}${w.evo?'★':w.lvl}</span>`).join('')+st.passives.map(p=>`<span>${p.icon}${p.lvl}</span>`).join(''));
      const bb=$('bossbar'); bb.style.display = st.boss?'block':'none'; if (st.boss){ $('h-bn').textContent=st.boss.name; $('h-bb').style.width=(st.boss.f*100)+'%'; }
      if (st.phase==='strike'){ const left=Math.max(0,col.hp-shared.damage-st.colDmg); // guests see their hits move it too (the note says they won't count)
        $('h-cb').style.width=(left/col.hp*100).toFixed(2)+'%'; $('coldmg').textContent=fmt(st.colDmg);
        if (!left && !downShown && mode==='user' && Net.online){ downShown=true; banner('COLOSSUS DOWN!', 'Finish the strike to lock it in!'); } }
      if (tutStep<TUT.length && st.T>=TUT[tutStep][0]) toast(TUT[tutStep++][1]);
    },
    banner, toast,
    hurt(){ const h=$('hurt'); h.classList.add('on'); setTimeout(()=>h.classList.remove('on'), 80); },
    levelUp(choices, level){
      modal=true; $('lv-t').textContent = `LEVEL ${level}!`; $('lv-n').hidden=false;
      const box=$('cards'); box.innerHTML='';
      choices.forEach((c,i) => { const d=document.createElement('button'); d.type='button'; d.className='card';
        d.innerHTML=`<div class="ic">${c.icon}</div>${c.isNew?'<div class="new">NEW!</div>':''}<h3>${c.name}</h3><p>${c.lvl&&!c.isNew?`<b>Level ${c.lvl}</b> · `:''}${c.desc}</p>`;
        d.onclick=()=>pickCard(c); box.appendChild(d); });
      levelChoices=choices; overlay('s-level', true);
    },
    chest(items, secret, done){
      modal=true; $('lv-t').textContent = secret?'SECRET CHEST!':'CHEST!'; $('lv-n').hidden=true;
      const box=$('cards'); box.innerHTML='';
      for (const it of items){ const d=document.createElement('div'); d.className='card'; d.innerHTML=`<div class="ic">${it.icon}</div><h3>${esc(it.name)}</h3><p>${esc(it.desc)}</p>`; box.appendChild(d); }
      const ok=document.createElement('button'); ok.type='button'; ok.className='btn red'; ok.style.cssText='flex-basis:100%;max-width:300px'; ok.textContent='Nice!';
      ok.onclick=()=>{ overlay('s-level',false); modal=false; levelChoices=null; done(); }; box.appendChild(ok);
      levelChoices=null; overlay('s-level', true); setTimeout(()=>ok.focus(),50);
    },
    strike(crimson){ banner(crimson?`??? ${col.name} ???`:col.name, crimson?'THE CRIMSON COLOSSUS · 90 seconds':'COLOSSUS STRIKE · 90 seconds · every hit counts', true);
      $('colbar').style.display='block'; $('h-cn').textContent=crimson?'??? '+col.name+' ???':col.name;
      const ev = activeEvent('lunch'); $('h-cm').textContent = mode==='user'&&Net.online ? (ev?'LUNCH RUSH: 2× damage!':'Your damage goes into the shared bar') : 'Guest/offline: this damage won\'t count'; },
    quality(q){ S.settings.autoQ=q; applySettings(); save(); toast(`Graphics set to ${['Low','Medium','High'][q]} to keep it smooth`); },
    end: finishRun,
  };
  let levelChoices=null;
  function pickCard(c){ if (!levelChoices) return; levelChoices=null; Sfx.play('click'); overlay('s-level',false); modal=false; Game.choose(c); }
  addEventListener('keydown', e => {
    if (e.key==='Escape' && $('s-set').classList.contains('on')) return $('set-done').click(); // back to whatever opened it (pause menu stays)
    if (levelChoices && /^[1-4]$/.test(e.key) && levelChoices[e.key-1]) pickCard(levelChoices[e.key-1]);
    if (e.key==='Escape' && $('s-intro').classList.contains('on')) closeIntro();
    if (e.key==='Escape' && inRun && !modal) togglePause(!$('s-pause').classList.contains('on'));
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && inRun && !modal) togglePause(true); });
  function togglePause(on){ if ($('s-set').classList.contains('on')) return; overlay('s-pause', on); Game.pause(on); if (on) $('p-info').textContent = `Today: ${DAILY_MODS[dailyMod()].name}`; }
  $('pausebtn').onclick = () => !modal && togglePause(true);
  $('p-resume').onclick = () => togglePause(false);
  $('p-set').onclick = () => openSettings();
  $('p-quit').onclick = () => { overlay('s-pause',false); endRunUI(); Game.stop(); enterTitle(); };
  function endRunUI(){ // nothing from the run may stay on screen once it's over
    inRun=false; modal=false; $('banner').classList.remove('go'); $('bn-t').textContent=''; $('bn-s').textContent=''; $('toasts').innerHTML=''; $('hurt').classList.remove('on');
    overlay('s-level',false); overlay('s-pause',false); $('hud').classList.remove('on'); $('touch').classList.remove('on'); stickEnd(); }

  /* ---------- results ---------- */
  async function finishRun(res){
    endRunUI(); Game.stop();
    if (!(S.settings.gfx in QS) && res.q<guessQ() && res.time>60 && res.slow<1) S.settings.autoQ=res.q+1; // smooth the whole run: try one level up next time
    const before = JSON.stringify(S.unlocks), gold = activeEvent('gold');
    let coins = res.coins + Math.floor(res.kills/12) + Math.floor(res.colDmg/2000); if (gold) coins*=2;
    const st=S.stats; S.coins+=coins; st.runs++; st.kills+=res.kills; st.time+=Math.round(res.time); st.colDmg+=res.colDmg; st.best=Math.max(st.best,res.colDmg);
    if (res.win) st.strikes++;
    const newU=[];
    for (const f of res.found){
      if (f==='room') S.unlocks.flags.room=true;
      else if (f.startsWith('e:')){ const n=f.slice(2); if (!S.unlocks.evos[n]) newU.push('Evolution: '+n); S.unlocks.evos[n]=true; }
      else if (f==='w:spatula') S.unlocks.flags.spatula=true;
      else if (f.startsWith('c:')){ const c=f.slice(2); if (!S.unlocks.chars[c]){ S.unlocks.chars[c]=true; newU.push('SECRET CHARACTER: '+CHARS[c].name+'!'); }
        if (c==='crimson') S.unlocks.cos.color_crimson=true; }
    }
    if (CHARS.mirror.unlock && st.runs===CHARS.mirror.unlock.runs) newU.push('Character: Mirror');
    newU.push(...milestones(res));
    S.tut=true; save(true);
    // results screen
    show('s-results');
    $('r-title').textContent = res.win ? (res.crimson?'YOU SURVIVED THE CRIMSON':'STRIKE COMPLETE!') : 'YOU DIED';
    $('r-dmg').textContent = fmt(res.colDmg);
    $('r-stats').innerHTML = `<table>
      <tr><td>💀</td><td>Enemies killed</td><td>${fmt(res.kills)}</td></tr>
      <tr><td>⚔</td><td>Total damage</td><td>${fmt(res.dealt)}</td></tr>
      <tr><td>⭐</td><td>Level reached</td><td>${res.level}</td></tr>
      <tr><td>⏱</td><td>Time</td><td>${mmss(res.time)}</td></tr>
      <tr><td>🪙</td><td>Coins${gold?' (GOLD HOUR 2×)':''}</td><td>+${coins}</td></tr>
      <tr><td>🔧</td><td colspan="2" style="text-align:left">${res.weapons.map(esc).join(', ')}</td></tr></table>`;
    const u=$('r-unl'); u.hidden=!newU.length; u.innerHTML = `<b>Unlocked!</b><br>${newU.map(esc).join('<br>')}`;
    const rk=$('r-rank');
    if (!res.reachedStrike) rk.textContent = 'You didn\'t reach the Colossus this time. Survive all 3 zones to strike it!';
    else if (mode!=='user') rk.textContent = Net.online ? 'Guest damage doesn\'t count. Log in to help kill the Colossus!' : 'Offline: scores won\'t count.';
    else if (!Net.online) rk.textContent = 'Offline: this run\'s damage couldn\'t be sent.';
    else if (res.colDmg>0){
      rk.textContent='Sending your damage…';
      const killing = !shared.killedAt && shared.damage + res.colDmg >= col.hp;
      try { await Net.submitRun({week:week.id, dmg:res.colDmg, col:COSMETICS.color[S.equipped.color]?.hex||'#ffffff', killing});
        const r = await Net.rank(week.id).catch(()=>null);
        rk.textContent = (killing?'💀 YOU LANDED THE KILLING BLOW! ':'') + (r ? `You're #${r.rank} this week with ${fmt(r.dmg)} damage.` : 'Damage sent!');
        if (killing) checkRewards();
      } catch (e) { rk.textContent = 'Couldn\'t send your damage (you can only send one run every 5 minutes, or the connection dropped).'; }
    }
    if (before!==JSON.stringify(S.unlocks)) save(true);
  }
  $('again').onclick = () => startRun(S.lastChar);
  $('r-menu').onclick = () => enterTitle();
  $('r-boards').onclick = () => { show('s-boards'); renderBoards('week'); };

  function milestones(res){
    const st=S.stats, c=S.unlocks.cos, got=[];
    const M = [['skin_gold',st.runs>=10],['skin_shadow',st.kills>=5000],['trail_fire',res&&res.level>=30],['trail_sparkle',S.unlocks.flags.room],
      ['trail_void',SECRET_EVOS.some(s=>S.unlocks.evos[s.name])],['color_red',st.colDmg>=50000],['color_cyan',st.strikes>=3],['color_gold',st.bosses>=1],['color_crimson',S.unlocks.chars.crimson]];
    for (const [k,ok] of M) if (ok && !c[k]){ c[k]=true; const [slot,id]=k.split('_'); got.push(`${COSMETICS[slot][id].name} ${slot==='color'?'name colour':slot}`); }
    return got;
  }

  /* ---------- leaderboards ---------- */
  document.querySelectorAll('#lbtabs button').forEach(b => b.onclick = () => { Sfx.play('click'); renderBoards(b.dataset.lb); });
  async function renderBoards(tab){
    document.querySelectorAll('#lbtabs button').forEach(b => b.classList.toggle('on', b.dataset.lb===tab));
    const body=$('lbbody'); body.innerHTML='<p class="note">Loading…</p>';
    if (!Net.online) return body.innerHTML='<p class="note">Offline: leaderboards need the internet.</p>';
    const row=(i,e,v)=>`<tr class="${Net.user&&e.uid===Net.user.uid?'me':''}"><td>#${i}</td><td style="color:${/^#[0-9a-f]{6}$/.test(e.col)?e.col:'#fff'}">${esc(e.name)}</td><td>${fmt(v)}</td></tr>`;
    try {
      if (tab==='fast'){
        const all = await Net.allColossus(), kills = Object.entries(all).filter(([w,v])=>v.killedAt).map(([w,v])=>({w, t:v.killedAt-UK.weekStart(w)})).sort((a,b)=>a.t-b.t).slice(0,10);
        if (!kills.length) return body.innerHTML='<p class="note">No Colossus has been killed yet. Be the first!</p>';
        const tops = await Promise.all(kills.map(k=>Net.top('lb/week/'+k.w,'dmg',3)));
        body.innerHTML = kills.map((k,i)=>`<div style="margin:10px 0"><b>#${i+1} ${colossusFor(k.w).name}</b> <span class="mini">week of ${k.w}</span><br>Defeated in <b>${dur(k.t)}</b><div class="mini">Top hitters: ${tops[i].map(e=>esc(e.name)+' ('+fmt(e.dmg)+')').join(', ')||'?'}</div></div>`).join('');
        return;
      }
      const [path,by] = tab==='week'?['lb/week/'+week.id,'dmg']:tab==='all'?['lb/all','dmg']:['lb/all','best'];
      const list = await Net.top(path, by, 50);
      let html = `<p class="mini">${tab==='week'?'Colossus damage this week':tab==='all'?'Total Colossus damage, all time':'Most Colossus damage in a single run'}</p><table>`+list.map((e,i)=>row(i+1,e,e[by])).join('')+'</table>';
      if (!list.length) html='<p class="note">Nobody yet. Go hit it!</p>';
      if (tab==='week' && Net.user && !list.some(e=>e.uid===Net.user.uid)){ const r=await Net.rank(week.id).catch(()=>null); html += r?`<p class="note">You: #${r.rank} with ${fmt(r.dmg)}</p>`:'<p class="note">You haven\'t hit this week\'s Colossus yet.</p>'; }
      body.innerHTML = html;
    } catch (e) { body.innerHTML='<p class="note">Couldn\'t load the leaderboard. Try again in a bit.</p>'; }
  }

  /* ---------- unlocks: shop, cosmetics, evolutions ---------- */
  function renderColl(){
    $('coins').textContent = `🪙 ${fmt(S.coins)} coins`;
    const sh=$('shop'); sh.innerHTML='';
    for (const id in WEAPONS){ const w=WEAPONS[id]; if (!w.cost) continue; const own=S.unlocks.weapons[id], d=document.createElement('div'); d.className='card';
      d.innerHTML=`<div style="font-size:32px">${w.icon}</div><h3>${w.name}</h3><p>${w.desc}</p>`;
      const b=document.createElement('button'); b.type='button'; b.className='btn small'+(own?'':' red'); b.style.marginTop='8px'; b.textContent=own?'Unlocked':`Unlock: ${w.cost} 🪙`; b.disabled=own;
      b.onclick=()=>{ if (S.coins<w.cost) return toast('Not enough coins yet. Play more runs!'); S.coins-=w.cost; S.unlocks.weapons[id]=true; Sfx.play('chest'); save(true); renderColl(); };
      d.appendChild(b); sh.appendChild(d); }
    const cs=$('cos'); cs.innerHTML='';
    for (const slot of ['skin','trail','color']){
      const row=document.createElement('div'); row.style.margin='10px 0'; row.innerHTML=`<div class="mini">${slot==='color'?'Name colour':slot[0].toUpperCase()+slot.slice(1)}</div>`;
      for (const id in COSMETICS[slot]){ const c=COSMETICS[slot][id], own=!c.how||S.unlocks.cos[slot+'_'+id], b=document.createElement('button'); b.type='button';
        b.className='btn small'+(S.equipped[slot]===id?' red':''); b.style.margin='3px';
        b.textContent = own ? c.name : `🔒 ${c.how==='???'?'???':c.name}`; b.title = own?'':c.how;
        if (c.hex && own) b.style.color = c.hex;
        b.onclick=()=>{ if (!own) return toast(c.how==='???'?'That one is a secret…':'How to get it: '+c.how); S.equipped[slot]=id; Sfx.play('click'); save(); renderColl(); };
        row.appendChild(b); }
      cs.appendChild(row); }
    const found=Object.keys(S.unlocks.evos), normal=Object.values(WEAPONS).filter(w=>w.evo).length;
    $('evos').innerHTML = (found.length?found.map(esc).join(' · '):'None yet. Max out a weapon, own the matching passive, then open a chest.')+`<br>${Math.max(0,normal-found.filter(n=>!SECRET_EVOS.some(s=>s.name===n)).length)} normal evolutions left to find. Some say there are secret ones too…`;
  }

  /* ---------- settings ---------- */
  function openSettings(){ $('v-sfx').value=S.settings.sfx; $('v-music').value=S.settings.music; $('v-gfx').value=S.settings.gfx in QS?S.settings.gfx:'auto'; $('v-stick').value=S.settings.stick; overlay('s-set',true); }
  $('v-sfx').oninput = e => { S.settings.sfx=+e.target.value; applySettings(); Sfx.play('gem'); };
  $('v-music').oninput = e => { S.settings.music=+e.target.value; applySettings(); };
  $('v-gfx').onchange = e => { S.settings.gfx=e.target.value; delete S.settings.autoQ; applySettings(); try { localStorage.setItem('tyz-fx', e.target.value==='low'?'lite':'full'); } catch {} };
  $('v-stick').onchange = e => { S.settings.stick=e.target.value; };
  $('set-done').onclick = () => { overlay('s-set',false); save(); };

  /* ---------- floating touch joystick ---------- */
  const T=$('touch'), jb=$('jbase'), jk=$('jknob'); let jid=null, bx=0, by=0;
  T.addEventListener('pointerdown', e => {
    if (jid!==null) return; const side=S.settings.stick, half=e.clientX>innerWidth/2;
    if ((side==='left'&&half)||(side==='right'&&!half)) return;
    jid=e.pointerId; bx=e.clientX; by=e.clientY; T.setPointerCapture(jid);
    for (const el of [jb,jk]){ el.style.display='block'; el.style.left=bx+'px'; el.style.top=by+'px'; }
  });
  T.addEventListener('pointermove', e => { if (e.pointerId!==jid) return;
    let dx=e.clientX-bx, dy=e.clientY-by; const d=Math.hypot(dx,dy), R=60; if (d>R){ dx*=R/d; dy*=R/d; }
    jk.style.left=(bx+dx)+'px'; jk.style.top=(by+dy)+'px';
    const m=Math.min(1,d/R); Game.stick = m<0.15 ? {x:0,y:0} : {x:dx/R, y:dy/R};
  });
  function stickEnd(){ jid=null; Game.stick={x:0,y:0}; jb.style.display=jk.style.display='none'; }
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev => T.addEventListener(ev, e => { if (e.pointerId===jid) stickEnd(); }));

  /* ---------- boot ---------- */
  (async () => {
    try { merge(S, JSON.parse(localStorage.getItem('colossus-guest')||'{}')); } catch {}
    applySettings();
    await Promise.all([Game.boot(), Net.init()]);
    watch();
    let guest=false; try { guest = sessionStorage.getItem('colossus-guest-session')==='1'; } catch {}
    if (Net.user) await enterUser(); else if (guest) enterGuest(); else showAuth();
  })();
  window.__ui = {get S(){return S;}, startRun, finishRun, get mode(){return mode;}}; // for testing
})();
