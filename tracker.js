/* Tyz's Games: anonymous stats.
   Sends anonymous counts to Firebase (no names, emails or IP addresses are stored).
   Loads after the page, so it never slows the site down. If Firebase is blocked
   (e.g. on a school network) the site just works without stats.
   Visitors signed in to the dashboard (you) are never counted. */
(function(){
  const queue=[]; let api=null, currentGame="";
  window.track=(type,data)=>{ api ? api.send(type,data||{}) : queue.push([type,data||{}]); };
  window.trackGame=(id)=>{ currentGame=id||""; api && api.game(currentGame); };
  let playRef=null, playStart=0, playTimer=null;
  window.trackPlayStart=(id)=>{ window.trackPlayEnd(); playStart=Date.now(); window.trackGame(id);
    const go=()=>{ playRef=api.push("play",{g:id,dur:0}); playTimer=setInterval(()=>api.dur(playRef,playStart),20000); };
    api ? go() : queue.push(["__play",go]); };
  window.trackPlayEnd=()=>{ if(playRef&&api) api.dur(playRef,playStart); clearInterval(playTimer); playRef=null; window.trackGame(""); };
  addEventListener("pagehide",()=>{ if(playRef&&api) api.dur(playRef,playStart); });

  function client(){
    const ua=navigator.userAgent;
    const dev=/CrOS/.test(ua)?"Chromebook":/iPad|Tablet|(Android(?!.*Mobile))/i.test(ua)?"Tablet":/Mobi|iPhone|Android/i.test(ua)?"Phone":"Computer";
    const br=/Edg\//.test(ua)?"Edge":/OPR\/|Opera/.test(ua)?"Opera":/Firefox\//.test(ua)?"Firefox":/Chrome\//.test(ua)?"Chrome":/Safari\//.test(ua)?"Safari":"Other";
    const p=new URLSearchParams(location.search).get("from");
    let ref="Direct";
    if(p) ref=p.slice(0,20);
    else if(document.referrer){
      const h=(()=>{try{return new URL(document.referrer).hostname}catch{return""}})();
      if(h===location.hostname) ref="";
      else ref=[["tiktok","TikTok"],["discord","Discord"],["whatsapp","WhatsApp"],["wa.me","WhatsApp"],["google","Google"],["bing","Bing"],["youtube","YouTube"],["instagram","Instagram"],["snapchat","Snapchat"],["reddit","Reddit"],["t.co","X / Twitter"],["twitter","X / Twitter"],["x.com","X / Twitter"],["facebook","Facebook"]]
        .find(([k])=>h.includes(k))?.[1] || h.slice(0,30);
    }
    let isNew=true; try{ isNew=!localStorage.getItem("tyz-seen"); localStorage.setItem("tyz-seen","1"); }catch{}
    return {dev,br,ref,isNew};
  }

  async function start(){
    const cfg=window.FIREBASE_CONFIG; if(!cfg||!cfg.databaseURL) return;
    try{ if(localStorage.getItem("tyz-admin-token")) return; }catch{} // don't count yourself
    // don't count test bots (headless/automated browsers) or local test copies of the site
    if(navigator.webdriver || /HeadlessChrome/.test(navigator.userAgent) || /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname)) return;
    const base="https://www.gstatic.com/firebasejs/10.12.2/";
    const [A,U,D]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-database.js")]);
    const app=A.initializeApp(cfg), auth=U.getAuth(app);
    const user=await new Promise(res=>{ let first=true;
      U.onAuthStateChanged(auth,u=>{ if(u) return res(u); if(first){ first=false; U.signInAnonymously(auth).catch(()=>res(null)); } }); });
    if(!user || !user.isAnonymous) return; // blocked, or it's you on the dashboard
    const db=D.getDatabase(app), uid=user.uid, day=()=>new Date().toISOString().slice(0,10);
    const c=client();
    const clean=d=>{ const o={}; for(const k in d){ const v=d[k]; if(typeof v==="string") o[k]=v.slice(0,60); else if(typeof v==="number"||typeof v==="boolean") o[k]=v; } return o; };
    const push=(type,data)=>{ const r=D.push(D.ref(db,"events/"+day())); D.set(r,{type,u:uid,t:D.serverTimestamp(),...clean(data)}).catch(()=>{}); return r; };
    const pres=D.ref(db,"presence/"+uid), online=D.ref(db,"stats/online");
    D.onValue(D.ref(db,".info/connected"),async s=>{
      if(!s.val()) return;
      try{
        await D.onDisconnect(pres).remove();
        await D.set(pres,{t:D.serverTimestamp(),game:currentGame,dev:c.dev});
        await D.onDisconnect(online).set(D.increment(-1));
        const r=await D.runTransaction(online,n=>Math.max(0,n||0)+1);
        const now=r.snapshot.val();
        D.runTransaction(D.ref(db,"stats/peak/"+day()),p=>(!p||now>p.n)?{n:now,t:Date.now()}:undefined).catch(()=>{});
      }catch{}
    });
    api={
      send:(type,data)=>push(type,data),
      push,
      game:id=>D.update(pres,{game:id}).catch(()=>{}),
      dur:(ref,st)=>ref && D.update(ref,{dur:Math.round((Date.now()-st)/1000)}).catch(()=>{}),
    };
    if(c.ref!=="") push("visit",{dev:c.dev,br:c.br,ref:c.ref,new:c.isNew});
    for(const [type,data] of queue.splice(0)) type==="__play" ? data() : push(type,data);
    if(currentGame) api.game(currentGame);
  }
  const go=()=>setTimeout(()=>start().catch(()=>{}),300);
  document.readyState==="complete" ? go() : addEventListener("load",go);
})();
