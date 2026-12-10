/* Firebase: accounts, cloud save, the shared Colossus and leaderboards.
   Uses its own named Firebase app ("colossus") so it never touches the site's anonymous stats login.
   If Firebase is blocked or slow, everything falls back to guest/offline and nothing hangs. */
const Net = (() => {
  const DOMAIN = '@tyzgames.local';
  let A, U, D, app, auth, db, user=null;
  const net = {online:false, user:null, name:''};
  const timeout = (p, ms) => Promise.race([p, new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')), ms))]);

  net.init = async () => {
    try {
      const cfg = window.FIREBASE_CONFIG; if (!cfg) throw new Error('no config');
      const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
      [A,U,D] = await timeout(Promise.all([import(base+'firebase-app.js'), import(base+'firebase-auth.js'), import(base+'firebase-database.js')]), 5000);
      app = A.getApps().find(a=>a.name==='colossus') || A.initializeApp(cfg, 'colossus');
      auth = U.getAuth(app); db = D.getDatabase(app);
      if (location.hostname==='localhost' && location.search.includes('emu')){ U.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true}); D.connectDatabaseEmulator(db,'127.0.0.1',9000); } // local testing only
      user = await timeout(new Promise(res => { const off=U.onAuthStateChanged(auth, u => { off(); res(u); }); }), 4000);
      net.online = true;
      if (user) { const s = await timeout(D.get(D.ref(db,'players/'+user.uid+'/name')), 5000).catch(()=>null);
        if (s && s.exists()) { net.user=user; net.name=s.val(); } else { await U.signOut(auth).catch(()=>{}); user=null; } }
    } catch (e) { console.warn('Colossus offline:', e.message); net.online=false; }
    return net;
  };

  const lower = n => n.toLowerCase();
  const nameExists = async n => (await timeout(D.get(D.ref(db,'usernames/'+lower(n))), 8000)).exists();
  const msg = e => {
    const c = (e && e.code) || '';
    if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'Wrong password. Forgot it? Ask Tyz to reset it.';
    if (c.includes('too-many-requests')) return 'Too many tries. Wait a minute and try again.';
    if (c.includes('network') || (e && e.message==='timeout')) return 'Can\'t reach the server. Try again, or play as guest.';
    if (c.includes('operation-not-allowed')) return 'Logins aren\'t switched on yet. Play as guest for now.';
    if (c.includes('weak-password')) return 'Password needs at least 6 characters.';
    return 'Something went wrong ('+(c||e.message)+'). Try again.';
  };
  async function persist(remember){ await U.setPersistence(auth, remember ? U.browserLocalPersistence : U.browserSessionPersistence); }

  net.login = async (name, pass, remember) => {
    try {
      if (!(await nameExists(name))) return {err:`No player called ${name}. Check the spelling, or tap New player.`};
      await persist(remember);
      const cred = await timeout(U.signInWithEmailAndPassword(auth, lower(name)+DOMAIN, pass), 10000);
      user = cred.user; net.user = user;
      const s = await D.get(D.ref(db,'players/'+user.uid+'/name'));
      net.name = s.exists() ? s.val() : name;
      return {ok:true};
    } catch (e) { return {err:msg(e)}; }
  };

  net.register = async (name, pass, remember, save) => {
    try {
      if (await nameExists(name)) return {err:'That name\'s taken.'};
      await persist(remember);
      let cred;
      try { cred = await timeout(U.createUserWithEmailAndPassword(auth, lower(name)+DOMAIN, pass), 10000); }
      catch (e) { // account made before but the name was never claimed (e.g. connection dropped): finish it if the password matches
        if (!(e.code||'').includes('email-already-in-use')) throw e;
        try { cred = await U.signInWithEmailAndPassword(auth, lower(name)+DOMAIN, pass); } catch { return {err:'That name\'s taken.'}; }
      }
      user = cred.user;
      try { await D.set(D.ref(db,'usernames/'+lower(name)), user.uid); }   // atomic claim: rules only allow it if empty
      catch { await U.signOut(auth); user=null; return {err:'That name\'s taken.'}; }
      net.user = user; net.name = name;
      await D.set(D.ref(db,'players/'+user.uid), {...save, name, created:Date.now(), lastSeen:Date.now()});
      return {ok:true};
    } catch (e) { return {err:msg(e)}; }
  };

  net.logout = async () => { net.user=null; net.name=''; user=null; if (auth) await U.signOut(auth).catch(()=>{}); };

  net.loadSave = async () => { const s = await timeout(D.get(D.ref(db,'players/'+user.uid)), 8000); return s.val(); };
  net.save = async (data) => { if (!user) return; await D.update(D.ref(db,'players/'+user.uid), {...data, name:net.name, lastSeen:Date.now()}); };

  /* live shared Colossus bar */
  net.watchColossus = (week, cb) => { if (!net.online) return ()=>{}; return D.onValue(D.ref(db,'colossus/'+week), s => cb(s.val()||{}), ()=>{}); };
  net.getColossus = async week => ((await timeout(D.get(D.ref(db,'colossus/'+week)), 6000)).val()||{});
  net.allColossus = async () => ((await timeout(D.get(D.ref(db,'colossus')), 6000)).val()||{});

  /* one run's Colossus damage, all in one atomic update so the rules can rate-limit and cap it */
  net.submitRun = async ({week, dmg, col, killing}) => {
    const uid=user.uid, wk=`lb/week/${week}/${uid}`, all=`lb/all/${uid}`;
    const [w0, a0] = await Promise.all([D.get(D.ref(db,wk+'/best')), D.get(D.ref(db,all+'/best'))]);
    const up = {
      [`runs/${uid}/last`]: D.serverTimestamp(),
      [`colossus/${week}/damage`]: D.increment(dmg),
      [wk+'/name']: net.name, [wk+'/dmg']: D.increment(dmg), [wk+'/best']: Math.max(w0.val()||0, dmg), [wk+'/col']: col,
      [all+'/name']: net.name, [all+'/dmg']: D.increment(dmg), [all+'/best']: Math.max(a0.val()||0, dmg), [all+'/col']: col,
    };
    if (killing) up[`colossus/${week}/killedAt`] = D.serverTimestamp();
    try { await D.update(D.ref(db), up); }
    catch (e) { if (!killing) throw e; delete up[`colossus/${week}/killedAt`]; await D.update(D.ref(db), up); } // someone else got the kill first
  };

  const top = async (path, by, n) => { const s = await timeout(D.get(D.query(D.ref(db,path), D.orderByChild(by), D.limitToLast(n))), 8000);
    const out=[]; s.forEach(c => { out.push({uid:c.key, ...c.val()}); }); return out.reverse(); };
  net.top = top;
  net.rank = async (week) => {
    const me = (await D.get(D.ref(db,`lb/week/${week}/${user.uid}/dmg`))).val(); if (!me) return null;
    const s = await D.get(D.query(D.ref(db,'lb/week/'+week), D.orderByChild('dmg'), D.startAfter(me)));
    return {rank: s.size+1, dmg:me};
  };
  net.myEntry = async (week) => user ? (await D.get(D.ref(db,`lb/week/${week}/${user.uid}`))).val() : null;
  return net;
})();
