/* The run: one Phaser scene. Everything is pooled (enemies, bullets, gems, particles, numbers)
   and collisions use a simple grid, so 300+ enemies stay smooth on cheap Chromebooks. */
const Game = (() => {
  const TAU = Math.PI*2, rnd = (a,b)=>a+Math.random()*(b-a), pick = a=>a[Math.floor(Math.random()*a.length)];
  const CELL = 64;
  let game = null, ready = null;
  const api = {stick:{x:0,y:0}, scene:null};

  /* ---------- textures: painted by Art (art.js) once at boot ---------- */
  const ZT = {}; // per zone: enemy sheet keys (same order as zone.mix), mini-boss sheet, props
  const WALK = ['w0','w1','w2','w3'];
  function makeTextures(s){
    Art.fx(s);
    for (const id in CHARS) Art.hero(s,id);
    // damage-number font, drawn once into a texture so numbers are cheap to show
    const chars='0123456789!', cw=22, ch=34, ct=s.textures.createCanvas('dmgfont',cw*chars.length,ch), cx=ct.getContext();
    cx.font='900 27px "Arial Black", Impact, Arial, sans-serif'; cx.textAlign='center'; cx.textBaseline='middle'; cx.lineJoin='round'; cx.lineWidth=5; cx.strokeStyle='#000'; cx.fillStyle='#fff';
    [...chars].forEach((c,i)=>{ cx.strokeText(c,i*cw+cw/2,ch/2+1); cx.fillText(c,i*cw+cw/2,ch/2+1); }); ct.refresh();
    const fd=Phaser.GameObjects.RetroFont.Parse(s,{image:'dmgfont',width:cw,height:ch,chars,charsPerRow:chars.length,spacing:{x:0,y:0}}); // spacing here is the gap inside the texture: must stay 0
    [...chars].forEach(c=>{ const g=fd.data.chars[c.charCodeAt(0)], w=Math.ceil(cx.measureText(c).width)+3; g.xOffset=-Math.round((cw-w)/2); g.xAdvance=w-1; }); // real glyph widths, so '1' leaves no gap
    s.cache.bitmapFont.add('dmg', fd);
  }

  // a zone's art (enemies, mini-boss, floor, props) is painted on demand, so the login screen appears fast
  function zoneArt(s,zk){ if (ZT[zk]) return; const z=ZONES[zk];
    ZT[zk] = {tex:z.mix.map((t,i)=>Art.monster(s,ENEMY[t].art,{main:z.pal[i][0],acc:z.pal[i][1]})),
      boss:Art.monster(s,z.boss.art,{main:z.boss.color,acc:z.boss.acc,size:128,boss:true}), props:Art.props(s,zk)};
    Art.floor(s,'floor_'+zk,(x,S)=>Art.ZFLOOR[zk](x,S)); }
  function enemyArt(s,d){ return d.tex || (d.tex=Art.monster(s,d.art,{main:d.pal[0],acc:d.pal[1]})); } // default palette, used by summons
  function arenaArt(s,C,crimson){ const k=crimson?'floor_crimson':'floor_'+C.id; if (!s.textures.exists(k)) Art.floor(s,k,(x,S)=>Art.ZFLOOR.arena(x,S,crimson?{bg:0x2a0008,line:0x880022,eye:0xff0033}:C)); return k; }
  class Boot extends Phaser.Scene {
    constructor(){ super('boot'); }
    create(){ makeTextures(this); ready && ready();
      const left=Object.keys(ZONES), step=()=>{ const k=left.shift(); if (k){ zoneArt(this,k); setTimeout(step,60); } };
      setTimeout(()=>{ for (const k in ENEMY) enemyArt(this,ENEMY[k]); step(); },400); } // the rest while the player is on the menus
  }

  /* ---------- the run ---------- */
  class Run extends Phaser.Scene {
    constructor(){ super('run'); }
    init(cfg){ this.cfg = cfg; }

    create(){
      const c = this.cfg, D = c.daily;
      api.scene = this;
      this.q = c.q ?? 2; this.lite = this.q===0; this.H = c.hooks; this.ema = 16.7; this.slowT = 0; this.slowTot = 0; this.qT = 0; // quality: 0 low, 1 medium, 2 high
      this.ch = CHARS[c.char];
      this.mod = {dmg: D==='glass'?2:1, hp: D==='glass'?0.5:1, ehp: (D==='giant'?1.5:1)*(D==='swarm'?0.5:1)*(c.opt.tough?1.6:1),
        escale: D==='giant'?1.6:1, rate: (D==='swarm'?2:1)*(c.horde?2:1), espd: c.opt.zoom?1.3:1, time: D==='double'?2:1,
        head: D==='bighead'?1.7:1, heal: !(c.opt.nosnack||D==='vampire'), vamp: D==='vampire', taken: c.opt.paper?2:1, slots: D==='one'?1:6};
      this.colMult = (c.lunch?2:1) * (1+Object.keys(c.opt).filter(k=>c.opt[k]).reduce((s,k)=>s+OPT_MODS[k].bonus,0));
      const zk = Object.keys(ZONES); Phaser.Utils.Array.Shuffle(zk); this.zones = zk.slice(0,3); this.zones.forEach(k=>zoneArt(this,k));
      this.T=0; this.zoneT=0; this.zi=0; this.phase='zone'; this.paused=false; this.over=false; this.nextId=1;
      this.kills=0; this.dealt=0; this.colDmg=0; this.coins=0; this.level=1; this.xp=0; this.need=this.xpNeed(1);
      this.pendingLv=0; this.found=[]; this.unlocks=[]; this.crimson=false; this.moved=false; this.spawnAcc=0; this.waveT=40;
      this.fpsLow=0; this.hudT=0; this.flashes=[]; this.rings=[]; this.teles=[]; this.chainQ=[];
      this.weapons=[]; this.passives={}; this.duckBonus=0;
      this.rigs=null; this.flipped=false; this.spiralQ=0; // Phaser reuses this Scene object for every run: reset what startStrike checks
      // pools
      const MAXE = this.lite?230:380;
      this.bg = this.add.tileSprite(0,0,256,256,'floor_'+this.zones[0]).setOrigin(0).setDepth(-10);
      this.aura = this.add.image(0,0,'glow').setDepth(4).setBlendMode(1).setVisible(false);
      this.fxLow = this.add.graphics().setDepth(-5); this.fx = this.add.graphics().setDepth(20);
      const pool = (n,key,depth,extra)=>Array.from({length:n},()=>Object.assign({spr:this.add.image(0,0,key).setVisible(false).setActive(false).setDepth(depth), alive:false}, extra&&extra()));
      this.E = pool(MAXE,'glow',5,()=>({wcd:new Float32Array(16), hits:0}));
      this.P = pool(this.lite?220:360,'p_orb',8,()=>({hits:[]}));
      this.EB = pool(220,'eb',9);
      this.G = pool(320,'gem1',3);
      this.I = pool(24,'heart',4);
      this.PT = pool(260,'drop',12); this.ptI=0;
      this.N = Array.from({length:40},()=>({txt:this.add.bitmapText(0,0,'dmg','0').setVisible(false).setDepth(30).setOrigin(0.5), alive:false}));
      this.cars = pool(8,'car',7);
      // atmosphere: corpses, floor decals, props + their lights, ambient particles, fog, vignette
      this.CO = pool(40,'glow',4); this.coI=0;
      this.DC = pool(90,'splat0',-4); this.dcI=0;
      this.props = pool(70,'glow',1); this.lights = pool(12,'light',-3); this.lights.forEach(o=>o.spr.setBlendMode(1)); this.propKey='';
      this.AMB = pool(44,'glow',14);
      this.fog = Array.from({length:2},()=>this.add.image(0,0,'fog').setDepth(15).setScale(3.6,2.6));
      this.vig = ['vedge','vedge','vedgeh','vedgeh'].map((k,i)=>this.add.image(0,0,k).setDepth(24).setOrigin(i===2?0:i===3?1:0.5, i===0?0:i===1?1:0.5).setFlipY(i===1).setFlipX(i===3));
      this.stopT = 0;
      this.ringImgs = [];
      this.bigs = []; this.grid = new Map();
      // players
      this.players = [this.mkPlayer(0)]; if (c.twoP) this.players.push(this.mkPlayer(1));
      this.setQuality(this.q);
      this.addWeapon(this.ch.start); if (this.ch.start2) this.addWeapon(this.ch.start2);
      if (c.char==='duck') this.weapons[0].lvl=3;
      const kb = this.input.keyboard;
      this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false);
      this.cam = this.cameras.main; this.cam.setRotation(0); this.resize();
      this.scale.on('resize', this.resize, this);
      this.events.once('shutdown', ()=>{ this.scale.off('resize', this.resize, this); api.scene=null; });
      this.startZone(0, true);
      Sfx.music(true, 0);
    }

    resize(){ const w=innerWidth, h=innerHeight; this.baseZoom = Phaser.Math.Clamp(Math.sqrt(w*h)/Math.sqrt(1050*640), 0.5, 2.2)*res; this.cam.setZoom(this.baseZoom); } // sized from the screen, scaled to the render resolution
    setQuality(q){ // caps on particles, decals, numbers and corpses, the fill-heavy layers, and the render resolution
      this.q=q; this.lite=q===0; const L=[0,1,2].map(i=>i===q);
      this.ptCap=[90,170,260][q]; this.dcCap=[30,60,90][q]; this.nCap=[16,28,40][q]; this.coCap=[0,20,40][q]; this.ambCap=[14,28,44][q]; this.lightCap=[0,6,12][q];
      this.fog.forEach(f=>f.setVisible(L[2])); this.players.forEach(p=>p.light.setVisible(q>0));
      this.lights.forEach((l,i)=>{ if (i>=this.lightCap) l.spr.setVisible(false); }); this.propKey=''; // rebuilt next frame with the new light count
      this.AMB.forEach((a,i)=>{ if (i>=this.ambCap){ a.spr.setVisible(false); a.type=null; } });
      setRes(q); }
    xpNeed(l){ return Math.floor(6 + l*4.5 + l*l*0.05); }

    mkPlayer(i){
      const c=this.cfg, ch=this.ch, skin=COSMETICS.skin[c.skin]||{};
      const ds=0.8*this.mod.head, spr = this.add.image(i*60,0,ch.tex,'w0').setDepth(10).setOrigin(0.5,0.7).setScale(ds*(this.textures.get(ch.tex).customData.k||1));
      const g=Art.heroGlow(c.char,'w0'), torch = g ? this.add.image(i*60,0,'glow').setDepth(11).setBlendMode(1).setTint(g[2]) : null;
      if (skin.tint) spr.setTint(skin.tint);
      const light = this.add.image(i*60,0,'light').setDepth(-3).setBlendMode(1).setScale(1.7).setAlpha(0.22).setTint(0xfff0d8).setVisible(this.q>0);
      return {i, spr, light, torch, ds, tint:skin.tint, x:i*60, y:0, vx:0, vy:0, hp:ch.hp*this.mod.hp, alive:true, iframe:0, fx:1, fy:0, still:0, ram:0, trailT:0, wt:[], atk:0, wc:0, fr:'w0'};
    }

    /* ---------- derived stats from passives ---------- */
    pl(k){ return this.passives[k]||0; }
    get maxHp(){ return (this.ch.hp + 20*this.pl('hp'))*this.mod.hp; }
    stat(w, p){
      const d=w.def, L=w.lvl, ev=w.evo?1:0;
      let dmg = d.dmg*(1+0.3*(L-1))*(1+ev*(w.secretEvo?2:1))*(1+0.12*this.pl('might'))*this.mod.dmg*(this.ch.noMove?1.6:1);
      let cd = d.cd*(1-0.06*(L-1))*(ev?0.7:1)*(1-0.07*this.pl('cooldown'));
      if (this.ch.plant) { if (p.still>0.25){ cd*=0.5; dmg*=1.5; } else cd*=1.15; }
      return {dmg, cd, amount: d.amount+(L>=3)+(L>=5)+Math.floor((this.pl('amount')+1)/2)+ev+(w.id==='duck'?this.duckBonus:0),
        area: d.area*(1+0.1*(L-1))*(ev?1.35:1)*(1+0.12*this.pl('area')), pierce: d.pierce+Math.floor(L/2)+ev*3, speed:d.speed};
    }
    addWeapon(id){ const w={id, def:WEAPONS[id], lvl:1, evo:false, t:[0,0], ang:0}; this.weapons.push(w); return w; }

    /* ---------- zones ---------- */
    startZone(i, first){
      this.zi=i; this.zoneT=0; this.phase='zone'; this.zone=ZONES[this.zones[i]]; this.zoneKey=this.zones[i]; this.moved=false;
      this.bg.setTexture('floor_'+this.zoneKey); this.boss=null; this.propKey='';
      this.fog.forEach(f=>f.setTint(this.zone.fog).setAlpha(this.zoneKey==='lava'?0.2:0.13));
      this.clearField();
      const p=this.players[0];
      // the suspicious cracked wall: hides a secret room
      const a=Math.random()*TAU, d=rnd(650,900);
      this.spawnEnemy({tex:'wall',hp:260*(1+i),speed:0,dmg:0,xp:0,r:44,scale:1}, p.x+Math.cos(a)*d, p.y+Math.sin(a)*d, 'wall');
      this.hz = {t:2, lanes:{}, pools:[]};
      for (const pl of this.players) if (!pl.alive){ pl.alive=true; pl.hp=this.maxHp*0.5; pl.spr.setAlpha(1); pl.fr=''; }
      this.spawnAcc = 6; // a few enemies right away so the action starts instantly
      this.H.banner(`ZONE ${i+1}: ${this.zone.name.toUpperCase()}`, this.zone.hint);
      if (!first) Sfx.music(true, i*3);
    }
    clearField(){ for (const e of this.E) if (e.alive) this.freeE(e); for (const b of this.EB) if (b.alive) this.free(b); for (const p of this.P) if (p.alive) this.free(p);
      for (const it of this.I) if (it.alive) this.free(it); for (const o of this.DC) if (o.alive) this.free(o); for (const o of this.CO) if (o.alive) this.free(o);
      this.bigs.length=0; this.teles.length=0; }
    free(o){ o.alive=false; o.spr.setVisible(false).setActive(false); }
    freeE(e){ this.free(e); if (e.r>40) Phaser.Utils.Array.Remove(this.bigs,e); }

    /* ---------- spawning ---------- */
    spawnEnemy(def, x, y, beh, tint, tex){
      let e=this.E.find(o=>!o.alive);
      const big = def.r>40 || beh==='wall', vital = big || beh==='orb';
      if (!e && vital){ const p=this.alivePlayer()||this.players[0]; let bd=-1; // pool full: recycle the farthest normal enemy so bosses always appear
        for (const o of this.E){ if (o.r>40||o.beh==='orb') continue; const d=(o.x-p.x)**2+(o.y-p.y)**2; if (d>bd){ bd=d; e=o; } } if (e) this.freeE(e); }
      if (!e) return null;
      // HP grows smoothly through the run (no jump when a new zone starts)
      const hpm = beh==='wall'||beh==='colossus' ? 1 : beh==='boss' ? this.mod.ehp : (1 + (this.zi + this.zoneT/150)*1.5)*this.mod.ehp*(this.crimson?1.3:1);
      const key=tex||(def.pal?enemyArt(this,def):def.tex), anim=!!def.art, sc=(def.scale||1)*(beh==='wall'||big?1:this.mod.escale*this.mod.head)*(this.textures.get(key).customData.k||1);
      Object.assign(e,{alive:true, id:this.nextId++, x, y, kx:0, ky:0, hp:def.hp*hpm, max:def.hp*hpm, spd:def.speed*this.mod.espd*rnd(0.9,1.1), dmg:def.dmg,
        r:def.r*(beh==='wall'?1:this.mod.escale), xp:def.xp, beh:beh||def.beh||'chase', def, flash:0, shootT:rnd(1,3), t:Math.random()*10, rise:0, shield:false,
        sc, key, anim, fr:'', act:0, lastFlash:-1, fuse:0, st:0, cd:rnd(1,2.5), small:false, aspd:Math.max(4,def.speed/9), blood:def.blood??(def.split?0x5adf6a:0x9a0018)});
      e.wcd.fill(0);
      e.spr.setTexture(key, anim?'w0':undefined).setOrigin(0.5, anim?0.7:0.5).setPosition(x,y).setVisible(true).setActive(true).setScale(sc).setAlpha(1).setRotation(0).setDepth(big?6:5).setFlipX(false);
      e.tint0 = this.crimson&&beh!=='colossus'&&beh!=='wall'?0xff3355:(tint??0xffffff); e.spr.setTint(e.tint0);
      if (big) this.bigs.push(e);
      return e;
    }
    spawnTick(dt){
      const z=this.zone, p=this.alivePlayer(); if (!p) return;
      // later zones ramp up over their first 30 s instead of jumping straight to full speed
      const rate = (this.phase==='strike'?0.9:(1.4 + this.zoneT*(0.012+0.006*this.zi) + this.zi*1.3*Math.min(1,this.zoneT/30)))*this.mod.rate*(this.phase==='boss'?0.6:1);
      this.spawnAcc += rate*dt;
      const view = this.viewR(), zt0=ZT[this.zones[this.zi]].tex;
      while (this.spawnAcc>=1){
        this.spawnAcc--;
        const r=Math.random(), zt=this.zoneT+this.zi*60, special=Math.min(0.22,Math.max(0,(zt-20)/260));
        const k = Math.random()<special ? 4+(Math.random()<0.5?1:0) : r<0.45?0 : r<0.45+0.3*Math.min(1,zt/40)?1 : r<0.8+0.1*Math.min(1,zt/80)?3 : 2;
        const def=ENEMY[z.mix[k]];
        let a=Math.random()*TAU, d=view+40;
        if (this.phase!=='strike' && this.zoneKey==='grave' && Math.random()<0.35){ d=rnd(90,260); } // the dead rise near you
        const e=this.spawnEnemy(def, p.x+Math.cos(a)*d, p.y+Math.sin(a)*d, def.beh, undefined, zt0[k]);
        if (e && d<300){ e.rise=0.7; e.spr.setScale(0.1); this.burst(e.x,e.y,0x4a3a22,6); }
      }
      // a ring horde every so often
      if (this.phase==='zone' && (this.waveT-=dt)<=0){ this.waveT=45; const n=this.lite?18:28;
        for (let i=0;i<n;i++){ const a=i/n*TAU; this.spawnEnemy(ENEMY[z.mix[0]], p.x+Math.cos(a)*(view+60), p.y+Math.sin(a)*(view+60), 'chase', undefined, zt0[0]); }
        this.H.toast('A horde is closing in!'); }
    }
    viewR(){ const v=this.cam.worldView; return Math.max(420, Math.hypot(v.width,v.height)/2); }
    alivePlayer(){ return this.players.find(p=>p.alive); }
    nearestPlayer(x,y){ let b=null, bd=1e18; for (const p of this.players){ if(!p.alive) continue; const d=(p.x-x)**2+(p.y-y)**2; if(d<bd){bd=d;b=p;} } return b; }

    /* ---------- grid ---------- */
    buildGrid(){
      for (const a of this.grid.values()) a.length=0;
      for (const e of this.E){ if (!e.alive || e.r>40) continue; const k=((Math.floor(e.x/CELL)+32768)<<16)|((Math.floor(e.y/CELL)+32768)&0xffff);
        let a=this.grid.get(k); if(!a){a=[];this.grid.set(k,a);} a.push(e); }
    }
    near(x,y,r,fn){ // fn(e) for every enemy touching the circle
      const x0=Math.floor((x-r-24)/CELL), x1=Math.floor((x+r+24)/CELL), y0=Math.floor((y-r-24)/CELL), y1=Math.floor((y+r+24)/CELL);
      for (let cx=x0;cx<=x1;cx++) for (let cy=y0;cy<=y1;cy++){ const a=this.grid.get(((cx+32768)<<16)|((cy+32768)&0xffff)); if(!a) continue;
        for (let i=0;i<a.length;i++){ const e=a[i]; if (e.alive && (e.x-x)**2+(e.y-y)**2 < (r+e.r)**2 && fn(e)===false) return; } }
      for (let i=this.bigs.length-1;i>=0;i--){ const e=this.bigs[i]; if (e && e.alive && (e.x-x)**2+(e.y-y)**2 < (r+e.r)**2 && fn(e)===false) return; }
    }
    nearest(x,y,maxD=900,skip){ let b=null, bd=maxD*maxD; for (const e of this.E){ if(!e.alive||e.beh==='wall'||e===skip||e.rise>0) continue; const d=(e.x-x)**2+(e.y-y)**2; if(d<bd){bd=d;b=e;} } return b; }

    /* ---------- damage ---------- */
    hurt(e, dmg, kx=0, ky=0, quiet){
      if (!e.alive) return;
      if (e.shield){ if (!quiet && this.T-this.shieldPing>0.25){ this.shieldPing=this.T; this.ring(e.x+rnd(-0.6,0.6)*e.r,e.y+rnd(-0.6,0.3)*e.r,34,0x8fe3ff); } return; } // blocked: a cyan ping, not a stream of zeros
      let crit = Math.random() < 0.05+0.05*this.pl('luck');
      if (crit) dmg*=2;
      dmg = Math.round(dmg);
      const real = Math.min(dmg, e.hp);
      e.hp -= dmg; this.dealt += real;
      if (this.phase==='strike' && e.beh!=='wall') this.colDmg += e.beh==='colossus'?dmg:real;
      if (e.r<=40){ e.flash=0.08; e.spr.setTintFill(0xffffff); }
      else if (this.T-e.lastFlash>0.25){ e.lastFlash=this.T; e.flash=0.06; e.spr.setTint(0xffb0a0); } // big ones are hit constantly: a soft blush, not a white strobe
      if (e.beh==='colossus' && this.T-(e.lastHit||0)>0.1){ e.lastHit=this.T; const d=Math.hypot(kx,ky); e.hj=1; e.hjx=d?kx/d:rnd(-1,1); e.hjy=d?ky/d:rnd(-0.5,0.5); // it flinches and bleeds
        if (e.bleed<=0 && !this.lite){ e.bleed=0.12; for (let i=0;i<3;i++) this.part(e.x+rnd(-0.7,0.7)*e.r,e.y+rnd(-0.6,0.4)*e.r,rnd(-120,120),rnd(-200,-40),0x8a0012,rnd(0.4,0.7),rnd(0.5,0.9),'drop',false,0,600);
          if (Math.random()<0.15) this.decal(e.x+rnd(-1,1)*e.r,e.y+e.r*rnd(0.5,0.9),'splat'+(Math.random()*4|0),0x7a0010,rnd(0.6,1.1),0.8); } }
      if (e.beh!=='colossus' && e.beh!=='wall' && e.r<=40){ e.kx+=kx; e.ky+=ky; if (e.anim) e.spr.setScale(e.sc*1.2,e.sc*0.82); } // squash on hit
      if (!quiet || Math.random()<0.2){ const a=(kx||ky)?Math.atan2(ky,kx):rnd(0,TAU); // impact sparks
        for (let i=0;i<(this.lite?1:2);i++){ const b=a+rnd(-0.8,0.8), v=rnd(220,440); this.part(e.x+rnd(-6,6),e.y-e.r*0.4,Math.cos(b)*v,Math.sin(b)*v,crit?0xffd23f:0xfff0c0,rnd(0.1,0.2),rnd(0.5,0.9),'spark',true); } }
      const big=e.r>40; // numbers spread over big bodies instead of piling up on one spot
      if (!quiet) this.num(e.x+(big?rnd(-0.6,0.6)*e.r:rnd(-8,8)), e.y-(big?rnd(0.1,0.9)*e.r:e.r), dmg, crit?0xffd23f:(this.phase==='strike'?0xff6a6a:0xffffff));
      Sfx.play('hit');
      if (e.hp<=0 && e.beh!=='colossus') this.kill(e);
    }
    kill(e){
      const x=e.x, y=e.y;
      if (e.beh==='wall'){ this.freeE(e); this.secretRoom(x,y); return; }
      this.gore(e);
      if (e===this.boss) this.bossDown(e);
      const {def, key, tint0, small, beh} = e;
      this.freeE(e); this.kills++; Sfx.play('kill');
      if (beh==='bomb'){ this.boom(x,y,75,0xff8a3a); this.near(x,y,75,o=>{ if (o.beh!=='boss'&&o.beh!=='wall'&&o.beh!=='colossus') this.hurt(o,40,0,0,true); }); }
      if (def.split && !small) for (let i=0;i<2;i++){ const m=this.spawnEnemy(def,x+rnd(-12,12),y+rnd(-12,12),'chase',tint0,key);
        if (m){ m.small=true; m.sc*=0.62; m.r*=0.65; m.hp=m.max=m.max*0.35; m.xp=1; m.kx=rnd(-220,220); m.ky=rnd(-220,220); m.spr.setScale(m.sc); } }
      if (e.xp) this.dropGem(x,y,e.xp*(1+this.zi*0.6));
      if (this.mod.heal && Math.random()<0.008) this.dropItem(x,y,'heart');
      else if (Math.random()<0.002) this.dropItem(x,y,'magnet');
      if (this.mod.vamp) for (const p of this.players) if (p.alive) p.hp=Math.min(this.maxHp,p.hp+0.6);
      if (this.ch.minions && Math.random()<0.15) this.fire1('seeker', x, y, rnd(0,TAU), 240, {dmg:18*(1+this.level*0.06)*(1+0.12*this.pl('might')), life:6, pierce:0, tex:'p_seeker', area:1});
      if (this.ch.chain && this.chainQ.length<30) this.chainQ.push({x,y});
    }
    aoe(x,y,r,dmg,color,quiet){ this.near(x,y,r,e=>{ const a=Math.atan2(e.y-y,e.x-x); this.hurt(e,dmg,Math.cos(a)*120,Math.sin(a)*120,quiet); }); this.ring(x,y,r,color); }

    /* ---------- weapons ---------- */
    fire1(kind,x,y,ang,speed,o){
      const p=this.P.find(q=>!q.alive); if (!p) return null;
      Object.assign(p,{alive:true, kind, x, y, vx:Math.cos(ang)*speed, vy:Math.sin(ang)*speed, t:0, life:o.life||1, dmg:o.dmg, pierce:o.pierce||0, r:(o.r||8)*(o.area||1), area:o.area||1, owner:o.owner, w:o.w, target:null, spd:speed, ty:o.ty, tx:o.tx});
      p.hits.length=0;
      p.spr.setTexture(o.tex||'p_orb').setPosition(x,y).setVisible(true).setActive(true).setTint(o.tint??0xffffff).setScale((o.scale||1)*(o.area||1)).setRotation(ang).setAlpha(1).setBlendMode(o.add?1:0);
      return p;
    }
    fireWeapon(w, pl, slot, dt){
      const s=this.stat(w,pl), d=w.def, col=w.evo?0xffd23f:d.color, k=d.kind;
      // continuous weapons
      if (k==='orbit'){ w.ang=(w.ang||0)+d.speed*dt*(w.evo?1.4:1); const R=70*s.area, n=s.amount;
        for (let i=0;i<n;i++){ const a=w.ang+i*TAU/n, bx=pl.x+Math.cos(a)*R, by=pl.y+Math.sin(a)*R;
          this.drawSprite('p_blade', bx, by, w.ang*3, col, s.area*1.1);
          this.near(bx,by,14*s.area,e=>{ if (e.wcd[slot]<=this.T){ e.wcd[slot]=this.T+s.cd; this.hurt(e,s.dmg,Math.cos(a)*90,Math.sin(a)*90); } }); }
        return; }
      if (k==='aura'){ const R=75*s.area, pu=0.5+0.5*Math.sin(this.T*5); this.fxLow.fillStyle(col,0.1+pu*0.06).fillCircle(pl.x,pl.y,R).lineStyle(6,col,0.15).strokeCircle(pl.x,pl.y,R*(0.92+pu*0.05)).lineStyle(2,col,0.6).strokeCircle(pl.x,pl.y,R);
        if ((pl.wt[slot]=(pl.wt[slot]||0)-dt)<=0){ pl.wt[slot]=s.cd; this.near(pl.x,pl.y,R,e=>this.hurt(e,s.dmg,0,0,this.lite)); } return; }
      if (k==='laser'){ w.ang=(w.ang||0)+d.speed*dt*(w.evo?1.3:1); const L=240*s.area, n=s.amount;
        const tick=(pl.wt[slot]=(pl.wt[slot]||0)-dt)<=0; if (tick) pl.wt[slot]=s.cd;
        for (let i=0;i<n;i++){ const a=w.ang+i*TAU/n, ex=pl.x+Math.cos(a)*L, ey=pl.y+Math.sin(a)*L;
          this.fx.lineStyle(14*s.area,col,0.15).lineBetween(pl.x,pl.y,ex,ey).lineStyle(7*s.area,col,0.4).lineBetween(pl.x,pl.y,ex,ey).lineStyle(2.5*s.area,0xffffff,0.95).lineBetween(pl.x,pl.y,ex,ey)
            .fillStyle(col,0.35).fillCircle(ex,ey,10*s.area).fillStyle(0xffffff,0.9).fillCircle(ex,ey,4*s.area);
          if (tick) for (const e of this.E){ if(!e.alive) continue; const t=Phaser.Math.Clamp(((e.x-pl.x)*(ex-pl.x)+(e.y-pl.y)*(ey-pl.y))/(L*L),0,1);
            if ((e.x-pl.x-(ex-pl.x)*t)**2+(e.y-pl.y-(ey-pl.y)*t)**2 < (e.r+6*s.area)**2) this.hurt(e,s.dmg,0,0,true); } }
        return; }
      // timed weapons
      if ((pl.wt[slot]=(pl.wt[slot]||0)-dt)>0) return;
      pl.wt[slot]=s.cd; pl.atk=0.14;
      const base={dmg:s.dmg, pierce:s.pierce, area:s.area, owner:pl, w, tint:col};
      const flash=a=>this.part(pl.x+Math.cos(a)*18,pl.y-8+Math.sin(a)*18,0,0,col,0.09,0.8,'glow',true,0.6); // muzzle flash
      const mirror=(fn)=>{ fn(0,1); if (this.ch.mirror) fn(Math.PI,0.6); };
      if (k==='bolt'){ const t=this.nearest(pl.x,pl.y,700); const a0=t?Math.atan2(t.y-pl.y,t.x-pl.x):Math.atan2(pl.fy,pl.fx);
        mirror((off,m)=>{ flash(a0+off); for (let i=0;i<s.amount;i++) this.fire1('bolt',pl.x,pl.y-8,a0+off+(i-(s.amount-1)/2)*0.14,d.speed,{...base,dmg:s.dmg*m,life:1.4,tex:Art.shot(this,'bolt',col),tint:0xffffff,add:true}); }); Sfx.play('shoot'); }
      else if (k==='spread'){ const a0=Math.atan2(pl.fy,pl.fx), n=s.amount+1, sp=0.9;
        mirror((off,m)=>{ flash(a0+off); for (let i=0;i<n;i++) this.fire1('bolt',pl.x,pl.y-8,a0+off-sp/2+sp*i/(n-1),d.speed*rnd(0.9,1.1),{...base,dmg:s.dmg*m,life:0.55,tex:Art.shot(this,'orb',col),tint:0xffffff,add:true}); }); Sfx.play('shoot'); }
      else if (k==='boomer'){ const t=this.nearest(pl.x,pl.y,500); const a0=t?Math.atan2(t.y-pl.y,t.x-pl.x):Math.atan2(pl.fy,pl.fx);
        mirror((off,m)=>{ for (let i=0;i<s.amount;i++) this.fire1('boomer',pl.x,pl.y,a0+off+i*TAU/s.amount*(s.amount>1?1:0),d.speed,{...base,dmg:s.dmg*m,life:3,tex:'p_sock',r:12,tint:0xffffff}); }); }
      else if (k==='bounce'){ mirror((off,m)=>{ for (let i=0;i<s.amount;i++){ const t=this.nearest(pl.x,pl.y,600); const a0=(t?Math.atan2(t.y-pl.y,t.x-pl.x):Math.random()*TAU)+off+i*0.5;
          this.fire1('bounce',pl.x,pl.y,a0,d.speed,{...base,dmg:s.dmg*m,life:3,tex:'p_duck',r:11,tint:w.evo?0xffd23f:0xffffff}); } }); }
      else if (k==='homing'){ mirror((off,m)=>{ for (let i=0;i<s.amount;i++) this.fire1('homing',pl.x,pl.y,Math.atan2(pl.fy,pl.fx)+off+rnd(-1,1),d.speed,{...base,dmg:s.dmg*m,life:3.5,tex:'p_plane',r:10,tint:0xffffff}); }); }
      else if (k==='nova'){ const R=130*s.area; this.aoe(pl.x,pl.y,R,s.dmg,col); this.part(pl.x,pl.y,0,0,col,0.25,R/26,'glow',true,0.5); this.ring(pl.x,pl.y,R*0.6,0xffffff); this.cam.shake(80,0.002); Sfx.play('boom'); }
      else if (k==='zap'){ const live=this.E.filter(e=>e.alive&&e.beh!=='wall'&&this.onScreen(e)); for (let i=0;i<s.amount&&live.length;i++){ const e=live.splice(Math.floor(Math.random()*live.length),1)[0];
          this.flashes.push({x:e.x,y:e.y,t:0.15,col}); this.aoe(e.x,e.y,28*s.area,s.dmg,col); this.part(e.x,e.y,0,0,col,0.2,1.6*s.area,'glow',true,0.5); } Sfx.play('zap'); }
      else if (k==='mine'){ for (let i=0;i<s.amount;i++) this.fire1('mine',pl.x+rnd(-20,20),pl.y+rnd(-20,20),0,0,{...base,life:9,tex:'p_mine',r:10,tint:0xffffff}); }
      else if (k==='meteor'){ for (let i=0;i<s.amount;i++){ const t=pick(this.E.filter(e=>e.alive&&e.beh!=='wall'&&this.onScreen(e)))||{x:pl.x+rnd(-200,200),y:pl.y+rnd(-200,200)};
          this.fire1('meteor',t.x,t.y-420,Math.PI/2,600,{...base,life:2,tex:'p_toast',ty:t.y,tx:t.x,tint:0xffffff,scale:1.2}); } }
      else if (k==='whip'){ for (let side=-1;side<=1;side+=2){ const cx=pl.x+side*90*s.area; this.near(cx,pl.y,70*s.area,e=>this.hurt(e,s.dmg,side*200,0));
          const sp=this.fire1('swipe',cx,pl.y,side<0?Math.PI:0,0,{...base,life:0.18,tex:'p_spat',r:0,area:s.area*1.6,tint:0xffffff}); } Sfx.play('hit'); }
    }
    onScreen(e){ const v=this.cam.worldView; return e.x>v.x-20&&e.x<v.right+20&&e.y>v.y-20&&e.y<v.bottom+20; }
    drawSprite(key,x,y,rot,tint,sc){ // short-lived sprite for orbiting blades (reuses a small list)
      let i=this.ringImgs.find(o=>!o.used); if(!i){ i={img:this.add.image(0,0,key).setDepth(8)}; this.ringImgs.push(i); }
      i.used=true; i.img.setTexture(key).setPosition(x,y).setRotation(rot).setTint(tint).setScale(sc).setVisible(true);
    }

    updateProjectiles(dt){
      for (const p of this.P){ if (!p.alive) continue;
        p.t+=dt; if (p.t>p.life){ if (p.kind==='mine'){ this.aoe(p.x,p.y,70*p.area,p.dmg,0xff6ad5); this.boom(p.x,p.y,70*p.area,0xff6ad5); } this.free(p); continue; }
        const k=p.kind;
        if (k==='boomer'){ const o=p.owner; if (p.t>0.45){ const a=Math.atan2(o.y-p.y,o.x-p.x); p.vx+=Math.cos(a)*1600*dt; p.vy+=Math.sin(a)*1600*dt; const sp=Math.hypot(p.vx,p.vy), mx=p.spd*1.4; if(sp>mx){p.vx*=mx/sp;p.vy*=mx/sp;}
            if (!p.back){ p.back=true; p.hits.length=0; } if ((o.x-p.x)**2+(o.y-p.y)**2<600) { this.free(p); continue; } } else p.back=false;
          p.spr.rotation+=12*dt; }
        else if (k==='homing'||k==='seeker'){ if (!p.target||!p.target.alive||(p.t*4|0)!==(p.lt|0)){ p.target=this.nearest(p.x,p.y,600); p.lt=p.t*4; }
          if (p.target){ const a=Math.atan2(p.target.y-p.y,p.target.x-p.x), cur=Math.atan2(p.vy,p.vx), na=Phaser.Math.Angle.RotateTo(cur,a,5*dt);
            p.vx=Math.cos(na)*p.spd; p.vy=Math.sin(na)*p.spd; } p.spr.rotation=Math.atan2(p.vy,p.vx); }
        else if (k==='meteor'){ if (p.y>=p.ty){ this.aoe(p.tx,p.ty,85*p.area,p.dmg,0xffa24a); this.boom(p.tx,p.ty,85*p.area,0xffa24a); Sfx.play('boom'); this.free(p); continue; }
          this.teles.push({x:p.tx,y:p.ty,r:85*p.area,t:-1,col:0xffa24a,once:true}); p.spr.rotation+=6*dt; }
        else if (k==='swipe'){ p.spr.setAlpha(1-p.t/p.life); }
        p.x+=p.vx*dt; p.y+=p.vy*dt; p.spr.setPosition(p.x,p.y);
        if (k==='meteor'||k==='swipe') continue;
        if (k==='mine'){ if (p.t>0.4){ let boom=false; this.near(p.x,p.y,p.r+6,()=>{ boom=true; return false; });
            if (boom){ this.aoe(p.x,p.y,70*p.area,p.dmg,0xff6ad5); this.boom(p.x,p.y,70*p.area,0xff6ad5); Sfx.play('boom'); this.free(p); } } continue; }
        this.near(p.x,p.y,p.r,e=>{
          if (p.hits.includes(e.id)) return;
          p.hits.push(e.id);
          if (k==='seeker'){ this.aoe(p.x,p.y,40,p.dmg,0x7dff4a); this.boom(p.x,p.y,40,0x7dff4a); this.free(p); return false; }
          const sp=Math.hypot(p.vx,p.vy)||1; this.hurt(e,p.dmg,p.vx/sp*110,p.vy/sp*110);
          if (k==='bounce'){ const n=this.nearest(e.x,e.y,260,e); if (n){ const a=Math.atan2(n.y-p.y,n.x-p.x); p.vx=Math.cos(a)*p.spd; p.vy=Math.sin(a)*p.spd; } }
          if (k!=='boomer' && p.pierce--<=0){ this.free(p); return false; }
        });
      }
    }

    /* ---------- the loop ---------- */
    update(time, delta){
      if (this.paused || this.over) return;
      const rdt = Math.min(delta,50)/1000; let dt = rdt*this.mod.time;
      if (this.stopT>0){ this.stopT-=rdt; dt*=0.15; } // hit-stop on big kills
      // auto Lite mode if the device is struggling
      // auto quality: if frames keep coming in slow (under ~52 fps for 2.5 s), step the graphics down a level
      if (delta<100 && (this.qT+=rdt)>2){ this.ema+=(delta-this.ema)*0.05; const slow=this.ema>19.2; if (slow) this.slowTot+=rdt; // gaps over 100 ms are pauses or tab switches, not slowness
        if (this.cfg.auto && this.q>0 && slow){ if ((this.slowT+=rdt)>2.5){ this.slowT=0; this.ema=16.7; this.qT=0; this.slowTot=0; this.setQuality(this.q-1); this.H.quality(this.q); } } else this.slowT=Math.max(0,this.slowT-rdt); }
      this.T+=dt; this.zoneT+=dt;
      this.fx.clear(); this.fxLow.clear(); for (const i of this.ringImgs){ i.used=false; i.img.setVisible(false); }
      this.movePlayers(dt);
      this.buildGrid();
      for (const pl of this.players) if (pl.alive) this.weapons.forEach((w,i)=>this.fireWeapon(w,pl,i+pl.i*8,dt));
      this.updateProjectiles(dt);
      this.updateEnemies(dt);
      this.updateBullets(dt);
      this.updateGems(dt);
      this.updateHazards(dt);
      this.phaseLogic(dt);
      if (this.phase!=='clear') this.spawnTick(dt);
      for (let n=0; n<4 && this.chainQ.length; n++){ const c=this.chainQ.shift(); this.aoe(c.x,c.y,50,10+this.level*1.5,0xff0033,true); }
      this.updateFx(dt);
      this.updateCamera();
      this.atmos(dt);
      if ((this.hudT-=rdt)<=0){ this.hudT=0.1; this.H.hud(this.hudState()); }
    }

    movePlayers(dt){
      const k=this.keys, st=api.stick, two=this.players.length>1, ice=this.zoneKey==='ice'&&this.phase!=='strike';
      for (const p of this.players){
        if (!p.alive) continue;
        let ix=0, iy=0;
        const L=p.i===0?[k.A,k.D,k.W,k.S]:[k.LEFT,k.RIGHT,k.UP,k.DOWN], L2=two?null:[k.LEFT,k.RIGHT,k.UP,k.DOWN];
        ix=(L[1].isDown||L2&&L2[1].isDown?1:0)-(L[0].isDown||L2&&L2[0].isDown?1:0); iy=(L[3].isDown||L2&&L2[3].isDown?1:0)-(L[2].isDown||L2&&L2[2].isDown?1:0);
        if (p.i===0 && (st.x||st.y)){ ix=st.x; iy=st.y; }
        const m=Math.hypot(ix,iy); if (m>1){ ix/=m; iy/=m; }
        if (this.ch.noMove){ ix=0; iy=0; }
        if (m>0.1){ p.fx=ix/(m>1?1:m||1); p.fy=iy/(m>1?1:m||1); p.still=0; if (this.phase!=='strike') this.moved=true; } else p.still+=dt;
        let spd=this.ch.speed*(1+0.1*this.pl('speed'));
        if (this.zoneKey==='flood' && this.phase!=='strike' && this.inWater(p.x,p.y)) spd*=0.55;
        const tx=ix*spd, ty=iy*spd, f=ice?Math.min(1,dt*2.2):1;
        p.vx+=(tx-p.vx)*f; p.vy+=(ty-p.vy)*f;
        p.x+=p.vx*dt; p.y+=p.vy*dt;
        if (this.phase==='strike'){ const dx=p.x-this.arena.x, dy=p.y-this.arena.y, d=Math.hypot(dx,dy); if (d>this.arena.r){ p.x=this.arena.x+dx/d*this.arena.r; p.y=this.arena.y+dy/d*this.arena.r; } }
        p.iframe-=dt;
        p.hp=Math.min(this.maxHp, p.hp+0.4*this.pl('hp')*dt);
        p.spr.setPosition(p.x,p.y).setFlipX(p.fx<0); p.light.setPosition(p.x,p.y);
        if (p.iframe>0) p.spr.setAlpha(Math.sin(this.T*40)>0?1:0.45); else p.spr.setAlpha(1);
        if (p.iframe>0.38) p.spr.setTintFill(0xff4040); else if (p.tint) p.spr.setTint(p.tint); else p.spr.clearTint();
        p.atk-=dt; const fr = p.iframe>0.3?'hit' : p.atk>0?'atk' : m>0.1 ? WALK[((p.wc+=dt*spd/24)|0)&3] : 'w0';
        if (fr!==p.fr){ p.fr=fr; p.spr.setFrame(fr); }
        if (p.torch){ const g=Art.heroGlow(this.cfg.char,fr), fl=p.fx<0?-1:1, k=(fr==='atk'?0.95:0.6)*(1+0.12*Math.sin(this.T*23)+0.08*Math.sin(this.T*37));
          p.torch.setPosition(p.x+g[0]*p.ds*fl, p.y+g[1]*p.ds).setScale(k).setAlpha(0.9); }
        // trail cosmetic
        const tr=COSMETICS.trail[this.cfg.trail]; if (tr&&tr.color&&m>0.1&&(p.trailT-=dt)<=0){ p.trailT=0.04; this.part(p.x+rnd(-6,6),p.y+rnd(4,12),0,0,tr.color,0.5,0.45,'glow',true); }
        // Brick body-slams whatever he touches
        if (this.ch.ram && (p.ram-=dt)<=0){ p.ram=0.25; this.near(p.x,p.y,26,e=>{ const a=Math.atan2(e.y-p.y,e.x-p.x); this.hurt(e,(12+this.level*1.2)*(1+0.12*this.pl('might'))*this.mod.dmg,Math.cos(a)*260,Math.sin(a)*260); }); }
        // player HP bar
        const w=40, hy=p.y+22*this.mod.head, hpw=w*Math.max(0,p.hp/this.maxHp); this.fx.fillStyle(0x000000,0.7).fillRoundedRect(p.x-w/2-2,hy-2,w+4,8,3).fillStyle(p.hp/this.maxHp<0.3?0xff3b3b:0x5bff6a).fillRect(p.x-w/2,hy,Math.max(1,hpw),4);
        if (two) this.fx.fillStyle(p.i?0x3be0ff:0xff3b3b).fillTriangle(p.x-7,p.y-56,p.x+7,p.y-56,p.x,p.y-47);
      }
      // 2 players: keep them on one screen
      if (two && this.players.every(p=>p.alive)){ const [a,b]=this.players, dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy), mx=900;
        if (d>mx){ const push=(d-mx)/2, ux=dx/d, uy=dy/d; a.x+=ux*push; a.y+=uy*push; b.x-=ux*push; b.y-=uy*push; } }
    }

    hurtPlayer(p, dmg){
      if (!p.alive || p.iframe>0 || dmg<=0) return;
      const armor=Math.min(0.75, 0.08*this.pl('armor') + (this.ch.armor||0));
      p.hp -= dmg*(1-armor)*this.mod.taken; p.iframe=0.5;
      this.cam.shake(120,0.006); Sfx.play('hurt'); this.H.hurt();
      if (p.hp<=0){ p.hp=0; p.alive=false; p.fr='dead'; p.spr.setFrame('dead').setAlpha(0.7).clearTint(); if (p.torch) p.torch.setVisible(false); this.burst(p.x,p.y,0xff3b3b,12); this.decal(p.x,p.y+6,'splat2',0x9a0018,0.9,0.8);
        if (!this.alivePlayer()) this.end(false); else this.H.toast(`Player ${p.i+1} is down! Back next zone.`); }
    }

    updateEnemies(dt){
      const sep = !this.lite || (this.T*30|0)%2===0;
      for (const e of this.E){ if (!e.alive) continue;
        if (e.flash>0 && (e.flash-=dt)<=0) { e.spr.setTint(e.tint0); if (e.anim && e.r<=40) e.spr.setScale(e.sc); }
        if (e.beh==='wall') continue;
        if (e.rise>0){ e.rise-=dt; e.spr.setScale(Math.max(0.1,1-e.rise/0.7)*e.sc); continue; }
        if (e.act>0) e.act-=dt;
        e.t+=dt;
        if (e.beh==='colossus'||e.beh==='orb'){ continue; } // moved by strike logic
        const p=this.nearestPlayer(e.x,e.y); if (!p) continue;
        let dx=p.x-e.x, dy=p.y-e.y; const d=Math.hypot(dx,dy)||1; dx/=d; dy/=d;
        let sp=e.spd*(this.zoneKey==='flood'&&this.phase!=='strike'&&this.inWater(e.x,e.y)?0.7:1);
        if (e.beh==='wobble'){ const w=Math.sin(e.t*3)*0.8; const ox=-dy*w, oy=dx*w; dx+=ox; dy+=oy; }
        if (e.beh==='shoot' && d<240) sp*=-0.3;
        if (e.beh==='bomb'){ // runs at you, lights the fuse, explodes
          if (e.fuse>0){ sp=0; e.act=1; e.spr.setTintFill(Math.sin(e.t*40)>0?0xffffff:0xff3b1f);
            if ((e.fuse-=dt)<=0){ const x=e.x, y=e.y; for (const q of this.players) if (q.alive && (q.x-x)**2+(q.y-y)**2<80*80) this.hurtPlayer(q, 18+this.zi*5); this.kill(e); continue; } }
          else if (d<70) e.fuse=0.6; }
        else if (e.beh==='dash'){ e.cd-=dt; // stops, shows where it will charge, then charges
          if (e.st===1){ sp=0; e.act=1; this.fxLow.lineStyle(e.r*1.8,0xff3b3b,0.1+0.12*Math.abs(Math.sin(this.T*14))).lineBetween(e.x,e.y,e.x+e.cx*330,e.y+e.cy*330); if ((e.wt-=dt)<=0){ e.st=2; e.wt=0.45; } }
          else if (e.st===2){ dx=e.cx; dy=e.cy; sp=560*this.mod.espd; e.act=1; if ((e.wt-=dt)<=0){ e.st=0; e.cd=rnd(2.2,3.4); } }
          else if (d<340 && e.cd<=0){ e.st=1; e.wt=0.6; e.cx=dx; e.cy=dy; } }
        if (e.beh==='boss') this.bossAI(e,p,dx,dy,d,dt);
        else { e.x+=dx*sp*dt; e.y+=dy*sp*dt; }
        if (e.beh==='shoot' && (e.shootT-=dt)<=0 && d<480){ e.shootT=rnd(2.4,3.4); this.ebullet(e.x,e.y,Math.atan2(p.y-e.y,p.x-e.x),170,e.dmg); }
        e.x+=e.kx*dt; e.y+=e.ky*dt; e.kx*=0.88; e.ky*=0.88;
        // push apart from neighbours in the same cell
        if (sep && e.r<=40){ const a=this.grid.get(((Math.floor(e.x/CELL)+32768)<<16)|((Math.floor(e.y/CELL)+32768)&0xffff));
          if (a) for (let i=0;i<a.length&&i<12;i++){ const o=a[i]; if (o===e) continue; const ox=e.x-o.x, oy=e.y-o.y, rr=e.r+o.r, dd=ox*ox+oy*oy;
            if (dd<rr*rr && dd>0.01){ const dl=Math.sqrt(dd), push=(rr-dl)*0.5; e.x+=ox/dl*push; e.y+=oy/dl*push; } } }
        e.spr.setPosition(e.x,e.y); if (e.beh!=='boss'||e.mode==='walk') e.spr.setFlipX(dx<0);
        if (e.anim){ const f = e.flash>0?'hit' : (e.act>0 || d<e.r+44 || (e.beh==='shoot'&&e.shootT<0.4)) ? 'atk' : WALK[(e.t*e.aspd|0)&3]; if (f!==e.fr){ e.fr=f; e.spr.setFrame(f); } }
        if (!this.lite && e.r<=40) e.spr.setDepth(5+(e.y-this.cam.scrollY)*1e-5); // nearer enemies draw in front
        if (d < e.r+16) this.hurtPlayer(p, e.dmg);
        if (d > 1600 && e.beh!=='boss'){ this.freeE(e); } // too far behind: recycle
      }
    }
    ebullet(x,y,a,sp,dmg,tint=0xff4a8a){ const b=this.EB.find(o=>!o.alive); if(!b) return;
      Object.assign(b,{alive:true,x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:6,dmg}); b.spr.setPosition(x,y).setVisible(true).setActive(true).setTint(tint).setScale(1.15); }
    updateBullets(dt){ for (const b of this.EB){ if(!b.alive) continue; b.life-=dt; if (b.life<=0){ this.free(b); continue; }
      b.x+=b.vx*dt; b.y+=b.vy*dt; b.spr.setPosition(b.x,b.y);
      for (const p of this.players) if (p.alive && (p.x-b.x)**2+(p.y-b.y)**2<18*18){ this.hurtPlayer(p,b.dmg); this.free(b); break; } } }

    /* ---------- gems & pickups ---------- */
    dropGem(x,y,v){
      let g=this.G.find(o=>!o.alive);
      if (!g){ g=this.G[Math.floor(Math.random()*this.G.length)]; g.v+=v; return; } // too many gems: merge into one
      Object.assign(g,{alive:true,x,y,v,pull:false}); g.spr.setTexture(v>=8?'gem3':v>=3?'gem2':'gem1').setPosition(x,y).setVisible(true).setActive(true).setScale(v>=8?1.15:0.85);
    }
    dropItem(x,y,type){ const it=this.I.find(o=>!o.alive); if(!it) return; Object.assign(it,{alive:true,x,y,type,t:0});
      it.spr.setTexture(type.includes('chest')?'chest':type, type.includes('chest')?'shut':undefined).setPosition(x,y).setVisible(true).setActive(true).setScale(type==='button'?1.3:1).setTint(type==='secretchest'?0xb0f0ff:0xffffff).setDepth(type==='button'?2:4); return it; }
    updateGems(dt){
      const mag=70*(1+0.35*this.pl('magnet'))*(this.ch.noMove?4:1);
      for (const g of this.G){ if(!g.alive) continue;
        const p=this.nearestPlayer(g.x,g.y); if(!p) break;
        const dx=p.x-g.x, dy=p.y-g.y, d2=dx*dx+dy*dy;
        if (g.pull || d2<mag*mag){ g.pull=true; const d=Math.sqrt(d2)||1, sp=Math.max(320,700-d); g.x+=dx/d*sp*dt; g.y+=dy/d*sp*dt; g.spr.setPosition(g.x,g.y);
          if (d<18){ this.free(g); this.gainXp(g.v); } } }
      for (const it of this.I){ if(!it.alive) continue; it.t+=dt;
        if ((it.type==='chest' && it.t>1.5) || (this.ch.noMove && it.type!=='button')){ const q=this.nearestPlayer(it.x,it.y); if (q){ const a=Math.atan2(q.y-it.y,q.x-it.x); it.x+=Math.cos(a)*160*dt; it.y+=Math.sin(a)*160*dt; it.spr.x=it.x; } } // chests come to you
        if (it.type!=='button') it.spr.y=it.y+Math.sin(it.t*4)*3;
        for (const p of this.players){ if(!p.alive) continue; const r=it.type==='button'?26:it.type.includes('chest')?30:22;
          if ((p.x-it.x)**2+(p.y-it.y)**2<r*r){ this.pickup(it,p); break; } } }
    }
    pickup(it,p){
      this.free(it);
      if (it.type==='heart'){ for (const q of this.players) if(q.alive) q.hp=Math.min(this.maxHp,q.hp+30); this.H.toast('+30 HP'); Sfx.play('gem',10); }
      else if (it.type==='magnet'){ for (const g of this.G) if (g.alive) g.pull=true; Sfx.play('chest'); }
      else if (it.type==='chest') this.openChest(false);
      else if (it.type==='secretchest') this.openChest(true);
      else if (it.type==='button') this.redButton();
    }
    gainXp(v){
      this.xp+=v; Sfx.play('gem', Math.min(20,this.xp/this.need*20|0));
      while (this.xp>=this.need){ this.xp-=this.need; this.level++; this.need=this.xpNeed(this.level); this.pendingLv++; }
      if (this.pendingLv && !this.paused) this.levelUp();
    }

    /* ---------- level-up cards ---------- */
    choices(){
      const ws=this.weapons, out=[], unl=this.cfg.unlocked;
      if (this.ch.onlyDuck) { out.push({type:'duck', id:'duck', name:'Another Duck', icon:'🦆', desc:'+1 duck, forever.'}); }
      for (const w of ws) if (w.lvl<5 && !w.evo) out.push({type:'wup', id:w.id, name:w.def.name, icon:w.def.icon, lvl:w.lvl+1, desc:`Level ${w.lvl+1}: more damage, faster${(w.lvl+1)%2?', +1 projectile':''}${w.lvl+1===5&&w.def.evo?'. Max level!':''}`});
      if (ws.length<this.mod.slots && !this.ch.onlyDuck) for (const id in WEAPONS){ const d=WEAPONS[id]; if (ws.some(w=>w.id===id) || (d.secret) || (d.cost && !unl[id])) continue;
        out.push({type:'wnew', id, name:d.name, icon:d.icon, desc:d.desc, isNew:true}); }
      const owned=Object.keys(this.passives);
      for (const id in PASSIVES){ const L=this.passives[id]; if (L>=5 || (L===undefined && owned.length>=6)) continue;
        out.push({type:'pas', id, name:PASSIVES[id].name, icon:PASSIVES[id].icon, lvl:(L||0)+1, isNew:!L, desc:PASSIVES[id].desc}); }
      Phaser.Utils.Array.Shuffle(out);
      // the duck always gets offered to Duck
      if (this.ch.onlyDuck){ const i=out.findIndex(o=>o.type==='duck'); out.unshift(out.splice(i,1)[0]); }
      const n = Math.random()<0.1*this.pl('luck') ? 4 : 3;
      const res=out.slice(0,n);
      if (!res.length) res.push({type:'heal', name:'Snack', icon:'🍔', desc:'Heal 40 HP'}, {type:'coins', name:'Coins', icon:'🪙', desc:'+25 coins'});
      return res;
    }
    levelUp(){ this.paused=true; Sfx.play('level'); this.cam.flash(150,255,255,255); this.H.levelUp(this.choices(), this.level); }
    choose(c){
      if (c.type==='wup') this.weapons.find(w=>w.id===c.id).lvl++;
      else if (c.type==='wnew') this.addWeapon(c.id);
      else if (c.type==='pas'){ this.passives[c.id]=(this.passives[c.id]||0)+1; if (c.id==='hp') for (const p of this.players) p.hp+=20; }
      else if (c.type==='duck') this.duckBonus++;
      else if (c.type==='heal') for (const p of this.players) p.hp=Math.min(this.maxHp,p.hp+40);
      else if (c.type==='coins') this.coins+=25;
      this.pendingLv--;
      if (this.pendingLv>0) this.H.levelUp(this.choices(), this.level); else this.resume();
    }
    resume(){ this.paused=false; }

    /* ---------- chests, evolutions, secrets ---------- */
    openChest(secret){
      const got=[];
      if (secret && !this.weapons.some(w=>w.id==='spatula') && this.weapons.length<this.mod.slots && !this.ch.onlyDuck && Math.random()<0.25){
        this.addWeapon('spatula'); got.push({icon:'⚚', name:'GOLDEN SPATULA', desc:'A secret weapon!'}); this.found.push('w:spatula'); }
      // evolutions first: secret combos, then normal ones
      for (const s of SECRET_EVOS){ const a=this.weapons.find(w=>w.id===s.a&&w.lvl>=5&&!w.evo), b=this.weapons.find(w=>w.id===s.b&&w.lvl>=5&&!w.evo);
        if (a&&b&&!got.length){ a.evo=true; a.secretEvo=true; a.evoName=s.name; Phaser.Utils.Array.Remove(this.weapons,b); got.push({icon:'★', name:s.name.toUpperCase(), desc:'SECRET EVOLUTION!'}); this.found.push('e:'+s.name); } }
      if (!got.length) for (const w of this.weapons){ if (w.lvl>=5 && !w.evo && w.def.evo && this.passives[w.def.evo.with]){ w.evo=true; w.evoName=w.def.evo.name; got.push({icon:w.def.icon, name:w.def.evo.name.toUpperCase(), desc:'EVOLVED!'}); this.found.push('e:'+w.def.evo.name); break; } }
      if (!got.length){ // otherwise: free upgrades
        for (let i=0;i<(secret?2:3);i++){ const c=this.choices().filter(c=>c.type!=='coins'); if(!c.length) break; const ch=pick(c); this.chooseSilently(ch); got.push({icon:ch.icon,name:ch.name,desc:ch.lvl?'Level '+ch.lvl:'New!'}); } }
      const coins = secret?60:30; this.coins+=coins; got.push({icon:'🪙', name:`+${coins} coins`, desc:''});
      Sfx.play('chest'); this.paused=true;
      this.H.chest(got, secret, ()=>{ this.paused=false; if (!secret) this.zoneCleared(); if (this.pendingLv) this.levelUp(); });
    }
    chooseSilently(c){ const p=this.pendingLv; this.pendingLv=1; this.choose(c); this.pendingLv=p; this.paused=true; }
    secretRoom(x,y){
      Sfx.play('secret'); this.cam.flash(300,255,240,180); this.burst(x,y,0x6b5a4a,this.lite?8:24); this.ring(x,y,120,0xffd23f);
      this.H.banner('SECRET ROOM!', 'You found a hidden room');
      if (!this.found.includes('room')) this.found.push('room');
      this.dropItem(x-30,y,'secretchest');
      if (!this.crimson && Math.random()<0.34) this.dropItem(x+40,y+10,'button');
    }
    redButton(){
      this.crimson=true; Sfx.play('roar'); this.cam.shake(900,0.02); this.cam.flash(600,255,0,30);
      this.H.banner('YOU SHOULDN\'T HAVE DONE THAT', 'Something is very angry now');
      for (const e of this.E) if (e.alive && e.beh!=='wall'){ e.tint0=0xff3355; e.spr.setTint(0xff3355); }
    }

    /* ---------- phases: zone -> mini-boss -> chest -> next zone ... -> Colossus Strike ---------- */
    phaseLogic(dt){
      if (this.phase==='zone' && this.zoneT>=150){
        this.phase='boss'; const p=this.alivePlayer(), z=this.zone.boss, a=Math.random()*TAU;
        const e=this.spawnEnemy({art:z.art,tex:ZT[this.zoneKey].boss,hp:1200*(1+this.zi*2.2),speed:60,dmg:15+this.zi*5,xp:30,r:44,scale:1.1,blood:z.color}, p.x+Math.cos(a)*380, p.y+Math.sin(a)*380, 'boss');
        if (e){ e.ai=0; e.t=0; e.mode='walk'; e.name=z.name; e.pattern=z.pattern; this.boss=e; this.aura.setTint(z.acc).setVisible(true); }
        Sfx.play('roar'); this.cam.shake(500,0.01); this.H.banner(`MINI-BOSS: ${z.name}`, 'Beat it to open the chest');
      }
      if (this.phase==='clear' && (this.clearT-=dt)<=0){
        if (this.zi<2) this.startZone(this.zi+1); else this.startStrike();
      }
      if (this.phase==='strike') this.strikeLogic(dt);
    }
    bossAI(e,p,dx,dy,d,dt){
      e.ai-=dt; const w=e.mode==='wind'?1-e.wt/0.8:0; this.aura.setPosition(e.x,e.y-e.r*0.4).setScale(e.r/14*(1+0.08*Math.sin(this.T*5)+0.35*w)).setAlpha(0.3+0.5*w);
      if (e.mode==='charge'){ e.x+=e.cx*520*dt; e.y+=e.cy*520*dt; e.act=0.1; if (Math.random()<0.5) this.part(e.x+rnd(-20,20),e.y+16,rnd(-40,40),rnd(-50,0),0x8a7a6a,0.5,1.3,'puff',false,1.5); if ((e.ct-=dt)<=0) e.mode='walk'; }
      else if (e.mode==='wind'){ // telegraph: it swells and shows the attack before it happens
        e.act=0.1; const k=1-e.wt/0.8; e.spr.setScale(e.sc*(1+0.07*k+0.04*Math.sin(this.T*40)*k));
        if (e.pattern==='charge') this.fxLow.lineStyle(e.r*2,0xff3b3b,0.08+0.25*k).lineBetween(e.x,e.y,e.x+e.cx*700,e.y+e.cy*700);
        else this.fxLow.lineStyle(5,0xff3b3b,0.3+0.6*k).strokeCircle(e.x,e.y,e.r+24+60*(1-k));
        if ((e.wt-=dt)<=0){ e.mode='walk'; e.spr.setScale(e.sc); this.bossFire(e); } }
      else { const sp=Math.min(230, e.spd*(1+e.t/12)); e.x+=dx*sp*dt; e.y+=dy*sp*dt; } // gets faster so you can't kite it forever
      if (e.ai<=0 && e.mode==='walk'){ e.ai=2.6-this.zi*0.3; e.mode='wind'; e.wt=0.8; e.cx=dx; e.cy=dy; }
    }
    bossFire(e){ const pat=e.pattern; this.cam.shake(140,0.004); Sfx.play('boom');
      if (pat==='burst'){ const n=14+this.zi*4; for (let i=0;i<n;i++) this.ebullet(e.x,e.y,i/n*TAU+e.t,160,12); this.ring(e.x,e.y,e.r+40,0xff3b3b); }
      else if (pat==='charge'){ e.mode='charge'; e.ct=0.75; }
      else if (pat==='summon'){ this.ring(e.x,e.y,90,0x6aff9e); for (let i=0;i<5+this.zi*2;i++){ const a=i/5*TAU; const m=this.spawnEnemy(ENEMY.ghost,e.x+Math.cos(a)*70,e.y+Math.sin(a)*70,'wobble'); if (m){ m.rise=0.6; } } }
    }
    bar(e){ // fills are plain rects: a rounded rect narrower than its corners makes Phaser spin (10 fps at 1 HP)
      const w=Math.max(50,e.r*2.2), f=Math.max(0,e.hp/e.max), y=e.y-e.spr.displayHeight*e.spr.originY-6; this.fx.fillStyle(0x000000,0.75).fillRoundedRect(e.x-w/2-2,y-2,w+4,10,4).fillStyle(0xff3b3b).fillRect(e.x-w/2,y,Math.max(1,w*f),6); }
    bossDown(e){
      this.boss=null; this.aura.setVisible(false); this.dropItem(e.x,e.y,'chest'); this.cam.shake(500,0.012); this.ring(e.x,e.y,200,0xffd23f); this.boom(e.x,e.y,140,0xffd23f); this.stopT=0.25; Sfx.play('boom');
      // weird hidden challenges
      if (!this.moved) this.found.push('c:statue');
      if (this.weapons.length===1 && this.weapons[0].id==='duck') this.found.push('c:duck');
      this.H.toast('Grab the chest!');
    }
    zoneCleared(){
      this.phase='clear'; this.clearT=2.5; this.coins+=20;
      for (const e of this.E) if (e.alive && e.beh!=='wall'){ this.part(e.x,e.y-10,0,-40,0xffffff,0.5,1.2,'puff',false,1); this.freeE(e); }
      for (const g of this.G) if (g.alive) g.pull=true;
      this.H.banner(this.zi<2?'ZONE CLEAR!':'GET READY…', this.zi<2?'Next zone incoming':'THE COLOSSUS AWAITS');
    }

    /* ---------- Colossus Strike ---------- */
    startStrike(){
      const C=this.cfg.colossus, cr=this.crimson;
      this.phase='strike'; this.strikeT=90; this.clearField(); this.zoneKey='strike';
      this.colTint = cr?0xff0033:C.color; this.colAcc = cr?0xffd23f:C.eye===0xffffff?0x8fc0ff:C.eye; // white glows would wash the face out
      const p=this.players[0]; this.arena={x:p.x, y:p.y, r:620};
      for (const q of this.players){ if (!q.alive){ q.alive=true; q.hp=this.maxHp*0.5; } q.x=p.x+q.i*50; q.y=p.y+150; }
      this.bg.setTexture(arenaArt(this,C,cr)); this.propKey='';
      this.fog.forEach(f=>f.setTint(this.colTint).setAlpha(0.1));
      const K = this.colKey = Art.colossus(this, C, cr?0xff0033:0), A=Art.COL;
      this.colK=this.textures.get(K+'_body').customData.k||1;
      Object.assign(this,{colWind:0, colSnap:0, roarT:0, intro:0, roared:false, plan:null, colAtk:null, shieldPing:0, spiralQ:0, rageStage:-1});
      const lost=this.cfg.colLost||0, cl=v=>Phaser.Math.Clamp(v,0,1); this.w1a=cl((lost-.2)/.3); this.w2a=cl((lost-.55)/.3);
      if (!this.rigs){ const img=(d,add)=>{ const o=this.add.image(0,0,'glow').setDepth(d).setVisible(false); if (add) o.setBlendMode(1); return o; };
        this.rigs=[0,1].map(()=>({shadow:img(-4), w1:img(6.02), w2:img(6.03), mouth:img(6.05,true), jaw:img(6.1), eyes:A.eyes.map(()=>img(6.2)), glows:A.eyes.map(()=>img(6.25,true)), claws:[0,1].map(()=>img(6.3))}));
        this.dark=this.add.rectangle(0,0,9000,9000,0x000000).setScrollFactor(0).setDepth(5.5).setAlpha(0); }
      for (const r of this.rigs){ const bo=[A.ox/A.W, A.oy/A.H];
        r.w1.setTexture(K+'_wound1','0').setOrigin(...bo); r.w2.setTexture(K+'_wound2','0').setOrigin(...bo); r.jaw.setTexture(K+'_jaw','0').setOrigin(0.5,0.25);
        r.eyes.forEach(o=>o.setTexture(K+'_eye','0')); r.glows.forEach(o=>o.setTexture('glow').setTint(this.colAcc)); r.mouth.setTexture('glow').setTint(this.colAcc);
        r.shadow.setTexture('glow').setTint(0x000000); r.claws.forEach((o,i)=>o.setTexture(K+'_claw','0').setFlipX(i===0).setOrigin(i===0?1-A.claw[0]:A.claw[0], A.claw[1])); }
      this.hideRig(0); this.hideRig(1);
      this.parts=[this.mkPart(0)]; this.atkI=0; this.atkT=4.4; this.gimT=(C.gimmick==='split'?20:C.gimmick==='flip'?15:2)+2.6; this.orbs=[]; this.spiralT=0;
      this.dark.setPosition(this.scale.width/2,this.scale.height/2).setAlpha(0.75);
      Sfx.play('roar'); this.cam.shake(1600,0.006); Sfx.music(true, -5);
    }
    mkPart(i){ const a=this.arena, A=Art.COL, e=this.spawnEnemy({tex:this.colKey+'_body',hp:1e12,speed:0,dmg:25,xp:0,r:A.r*0.95,scale:0.95,blood:this.colTint}, a.x, a.y-290, 'colossus');
      Object.assign(e,{ph:i*Math.PI, tw:1, jt:0, jx:0, jy:0, hj:0, hjx:0, hjy:0, blink:0, bleed:0}); e.spr.setOrigin(A.ox/A.W, A.oy/A.H); return e; }
    hideRig(i){ const r=this.rigs[i]; [r.shadow,r.w1,r.w2,r.mouth,r.jaw,...r.eyes,...r.glows,...r.claws].forEach(o=>o.setVisible(false)); }
    rig(i,e,s,ox,oy,al){ // every part follows the body. W = wind-up, R = roar, snap = the moment an attack lands
      const r=this.rigs[i], A=Art.COL, k=this.colK, W=this.colWind, t=e.t, br=Math.sin(t*1.7), st=Math.max(0,this.rageStage);
      const R=this.roarT>0?Math.min(1,(1.4-this.roarT)/0.2)*Math.min(1,this.roarT/0.35):0, snap=this.colSnap/0.3, atk=this.colAtk;
      const jo=Math.max(W*(atk==='slam'?0.3:0.6), R, snap*0.8), up=-18*W-10*R;
      const X=e.x+ox+(R?rnd(-3,3):0), Y=e.y+oy+up*s, P=(lx,ly)=>[X+lx*s, Y+ly*s];
      const sx=s*k*(1+0.012*br+0.04*W+0.02*R), sy=s*k*(1-0.02*br+0.05*W+0.04*R);
      e.spr.setPosition(X,Y).setScale(sx,sy).setAlpha(al);
      r.w1.setVisible(this.w1a>0.01).setPosition(X,Y).setScale(sx,sy).setAlpha(this.w1a*al);
      r.w2.setVisible(this.w2a>0.01).setPosition(X,Y).setScale(sx,sy).setAlpha(this.w2a*al);
      r.shadow.setVisible(true).setPosition(e.x+ox, e.y+200*s).setScale(7.6*s*(1-0.03*br), 1.7*s).setAlpha(0.6*al);
      r.jaw.setVisible(true).setPosition(...P(A.jaw[0], A.jaw[1]+jo*62)).setScale(s*k).setRotation(Math.sin(t*2.3)*0.02+(R?rnd(-0.03,0.03):0)).setAlpha(al);
      r.mouth.setVisible(true).setPosition(...P(A.mouth[0], A.mouth[1]+jo*20)).setScale((1.2+jo*3.4)*s).setAlpha((0.25+0.65*jo)*al);
      const blink=e.blink>0?0.15:1;
      A.eyes.forEach(([lx,ly,sz],n)=>{ const f=1+0.3*W+0.3*R+0.12*st+0.05*Math.sin(t*7+n);
        r.eyes[n].setVisible(true).setPosition(...P(lx+Math.sin(t*0.9)*2,ly)).setScale(s*k*sz*f, s*k*sz*f*(n%2?1:blink)).setAlpha(al);
        r.glows[n].setVisible(!this.lite).setPosition(...P(lx,ly)).setScale(s*sz*(1.4+0.9*W+0.9*R+0.3*st)).setAlpha((0.4+0.3*W+0.15*st)*al); });
      r.claws.forEach((o,n)=>{ const sd=n?1:-1, [lx,ly]=A.claws[n]; let cx2=lx, cy2=ly+Math.sin(t*1.4+n*2)*7, rot=sd*(Math.sin(t*1.1+n)*0.06);
        if (atk==='slam'){ cy2-=70*W; rot-=sd*0.55*W; if (snap>0){ cy2+=18*snap; rot+=sd*0.25*snap; } }
        if (atk==='swipe' && this.plan && n===this.plan.side){ rot-=sd*0.9*W; cx2+=sd*30*W; }
        if (atk==='swipe' && snap>0 && n===this.swipeSide){ rot+=sd*1.6*snap; }
        if (R){ cx2+=sd*26*R; cy2-=26*R; rot-=sd*0.3*R; }
        o.setVisible(true).setScale(s*k).setPosition(...P(cx2,cy2)).setRotation(rot).setAlpha(al); });
    }
    roar(first){ // jaw wide open, eyes flare, the ground shakes
      const b=this.parts&&this.parts[0]; this.roarT=1.4; Sfx.play('roar'); this.cam.shake(first?1100:700, first?0.022:0.014);
      if (b){ this.ring(b.x,b.y+40,b.r+60,this.colAcc); this.ring(b.x,b.y+40,b.r+160,0xff2a2a);
        for (let i=0;i<(this.lite?6:16);i++){ const a=rnd(0.3,Math.PI-0.3); this.part(b.x+rnd(-40,40),b.y+80,Math.cos(a)*rnd(150,420),Math.sin(a)*rnd(80,260),0xff4a1a,rnd(0.4,0.7),rnd(1,2),'puff',true,1.4); } } // hot breath, below the face
      if (first) this.cam.flash(250,120,0,10);
    }
    planAttack(atk){ // decides where an attack will land, a second early, so it can be shown on the floor
      const b=pick(this.parts.filter(e=>e.alive)), q=this.nearestPlayer(b.x,b.y)||this.players[0], a=this.arena, P={atk,b}, WIND=this.crimson?0.8:1;
      if (atk==='ring'){ const n=this.lite?16:24, o=Math.random()*TAU; P.angs=Array.from({length:n},(_,i)=>o+i/n*TAU); }
      else if (atk==='spiral') P.a0=Math.random()*TAU;
      else if (atk==='slam'){ for (const p of this.players) if (p.alive) for (let i=0;i<3;i++) this.teles.push({x:p.x+(i?rnd(-120,120):0), y:p.y+(i?rnd(-120,120):0), r:90, t:WIND, max:WIND, col:0xff2a2a, dmg:30}); }
      else if (atk==='summon') P.spots=Array.from({length:8},(_,i)=>{ const an=i/8*TAU+0.2; let x=q.x+Math.cos(an)*260, y=q.y+Math.sin(an)*260; /* a ring around you, out in the open */ const dx=x-a.x, dy=y-a.y, d=Math.hypot(dx,dy); if (d>a.r-50){ x=a.x+dx/d*(a.r-50); y=a.y+dy/d*(a.r-50); } return {x,y}; });
      else if (atk==='swipe'){ P.ang=Math.atan2(q.y-b.y,q.x-b.x); P.side=q.x<b.x?0:1; P.R=b.r+320; P.half=0.55; } // narrow enough to step out of in the wind-up
      return P;
    }
    drawPlan(P,W){ // red warning zones on the floor while the Colossus winds up
      const g=this.fxLow, b=P.b, pulse=0.5+0.5*Math.abs(Math.sin(this.T*10));
      if (P.atk==='ring') for (const a of P.angs){ const c=Math.cos(a), s=Math.sin(a), x0=b.x+c*b.r*0.7, y0=b.y+s*b.r*0.7;
        g.lineStyle(16,0xff1a2a,0.06+0.22*W).lineBetween(x0,y0,b.x+c*(b.r+560),b.y+s*(b.r+560)).lineStyle(2,0xff6a6a,0.25+0.6*W*pulse).lineBetween(x0,y0,b.x+c*(b.r+120+440*W),b.y+s*(b.r+120+440*W)); }
      else if (P.atk==='spiral') for (let k=0;k<4;k++){ const a=P.a0+k*TAU/4; g.lineStyle(22,0xffb01a,0.05+0.2*W).beginPath(); g.arc(b.x,b.y,b.r+60+400*W,a,a+0.6); g.strokePath();
        g.lineStyle(3,0xffd23f,0.3+0.5*W*pulse).lineBetween(b.x+Math.cos(a)*b.r*0.7,b.y+Math.sin(a)*b.r*0.7,b.x+Math.cos(a)*(b.r+520),b.y+Math.sin(a)*(b.r+520)); }
      else if (P.atk==='summon') for (const s of P.spots) g.fillStyle(0xff1a2a,0.12+0.25*W).fillCircle(s.x,s.y,36).lineStyle(3,0xff4a4a,0.4+0.5*pulse).strokeCircle(s.x,s.y,36*(1.5-0.5*W));
      else if (P.atk==='swipe'){ g.fillStyle(0xff1a2a,0.08+0.12*W).slice(b.x,b.y,P.R,P.ang-P.half,P.ang+P.half,false).fillPath();
        g.fillStyle(0xff1a2a,0.25*W).slice(b.x,b.y,b.r+(P.R-b.r)*W,P.ang-P.half,P.ang+P.half,false).fillPath();
        g.lineStyle(4,0xff3b3b,0.45+0.5*pulse).beginPath(); g.slice(b.x,b.y,P.R,P.ang-P.half,P.ang+P.half,false); g.closePath(); g.strokePath(); }
    }
    fireAttack(P){
      const b=P.b; this.colSnap=0.3; this.cam.shake(220,0.006); Sfx.play('boom'); if (!b.alive) return; const sp=1+0.12*Math.max(0,this.rageStage);
      if (P.atk==='ring') for (const a of P.angs) this.ebullet(b.x+Math.cos(a)*b.r*0.7,b.y+Math.sin(a)*b.r*0.7,a,170*sp,14,0xff4a8a);
      else if (P.atk==='spiral'){ this.spiralQ=1.6; this.spiralA=P.a0; }
      else if (P.atk==='slam') this.cam.shake(320,0.014); // the warning zones themselves do the damage
      else if (P.atk==='summon') for (const s of P.spots){ const m=this.spawnEnemy(ENEMY.walker,s.x,s.y,'chase'); if (m) m.rise=0.6; this.burst(s.x,s.y,0x4a3a22,4); }
      else if (P.atk==='swipe'){ this.swipeSide=P.side; this.cam.shake(300,0.012);
        for (const q of this.players){ if (!q.alive) continue; const dx=q.x-b.x, dy=q.y-b.y, d=Math.hypot(dx,dy), da=Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy,dx)-P.ang));
          if (d<P.R && da<P.half){ this.hurtPlayer(q,28*sp); q.vx+=dx/(d||1)*700; q.vy+=dy/(d||1)*700; } }
        for (let i=0;i<(this.lite?8:22);i++){ const a=P.ang-P.half+2*P.half*i/21, rr=rnd(b.r+40,P.R); this.part(b.x+Math.cos(a)*rr,b.y+Math.sin(a)*rr,-Math.sin(a)*420*(P.side?1:-1),Math.cos(a)*420*(P.side?1:-1),0xffd0d0,0.25,rnd(0.8,1.3),'spark',true); } }
    }
    strikeLogic(dt){
      const C=this.cfg.colossus, a=this.arena, p=this.alivePlayer(); if(!p) return;
      this.strikeT-=dt; this.colSnap=Math.max(0,this.colSnap-dt); this.roarT=Math.max(0,this.roarT-dt);
      this.fxLow.lineStyle(26,this.colTint,0.1).strokeCircle(a.x,a.y,a.r).lineStyle(5,this.colTint,0.75).strokeCircle(a.x,a.y,a.r);
      // the entrance: darkness, it rises out of the ground, then roars and its name slams in
      let rise=0, al=1;
      if (this.intro<2.6){ this.intro+=dt; const I=this.intro, f=Phaser.Math.Easing.Cubic.Out(Math.min(1,I/1.5)); rise=(1-f)*340; al=Math.min(1,I/0.5);
        this.dark.setPosition(this.scale.width/2,this.scale.height/2).setAlpha(0.75*(I<1.7?1:Math.max(0,1-(I-1.7)/0.9)));
        const b=this.parts[0]; if (b && I<1.6 && Math.random()<0.7) this.part(b.x+rnd(-230,230),b.y+190,rnd(-80,80),rnd(-140,-40),0x4a3a32,rnd(0.6,1.1),rnd(1.6,2.8),'puff',false,1.4);
        if (I>=1.3 && !this.roared){ this.roared=true; this.roar(true); this.H.strike(this.crimson); for (let i=0;i<5;i++) this.decal(b.x+rnd(-200,200),b.y+rnd(150,230),'scorch',0x000000,rnd(1,1.8),0.7); } }
      else this.dark.setAlpha(0);
      // it gets more wounded and angrier as the weekly HP drops and as you hurt it
      const rage=Phaser.Math.Clamp((this.cfg.colLost||0)+this.colDmg*this.colMult/150000,0,1), stg=rage>=0.7?2:rage>=0.35?1:0, cl=v=>Phaser.Math.Clamp(v,0,1);
      if (this.rageStage<0) this.rageStage=stg; else if (stg>this.rageStage){ this.rageStage=stg; this.roar(); this.H.toast(stg===2?`${C.name} IS ENRAGED!`:`${C.name} is getting angry!`); }
      this.w1a+=(cl((rage-.2)/.3)-this.w1a)*Math.min(1,dt*2); this.w2a+=(cl((rage-.55)/.3)-this.w2a)*Math.min(1,dt*2);
      // attacks: planned (and shown) a wind-up early, then fired
      const WIND=this.crimson?0.8:1, live=this.intro>=2.6;
      if (live){ this.atkT-=dt;
        if (!this.plan && this.atkT<=WIND) this.plan=this.planAttack(C.attacks[this.atkI%C.attacks.length]);
        this.colAtk=this.plan?this.plan.atk:(this.colSnap>0?this.colAtk:null); this.colWind=this.plan?cl(1-this.atkT/WIND):0;
        if (this.plan) this.drawPlan(this.plan,this.colWind);
        if (this.atkT<=0){ this.fireAttack(this.plan); this.atkI++; this.plan=null; this.atkT=(this.crimson?1.6:2.4)*(1-0.15*this.rageStage); } }
      // move and animate the Colossus parts
      const split=this.parts.length>1;
      this.parts.forEach((e,i)=>{ if(!e.alive) return;
        const s=split?0.62:0.95, ex=split?Math.cos(e.t*0.6+e.ph)*270:Math.sin(e.t*0.45)*120, ey=split?Math.sin(e.t*0.6+e.ph)*150-150:-290+Math.sin(e.t*0.7)*24;
        e.x=a.x+ex; e.y=a.y+ey; e.r=Art.COL.r*s;
        if ((e.tw-=dt)<=0){ e.tw=rnd(0.7,2.4)/(1+this.rageStage*0.6); e.jt=0.16; e.jx=rnd(-10,10); e.jy=rnd(-5,5); if (Math.random()<0.5) e.blink=0.12; }
        e.jt=Math.max(0,e.jt-dt); e.blink-=dt; e.hj=Math.max(0,e.hj-dt*8); e.bleed-=dt;
        const jf=e.jt/0.16, ox=(e.jx*jf+e.hjx*e.hj*9)*s, oy=(e.jy*jf+e.hjy*e.hj*9)*s+rise;
        e.tint0=[0xffffff,0xffe0dc,0xffc4bc][this.rageStage]; if (!(e.flash>0)) e.spr.setTint(e.tint0);
        this.rig(i,e,s,ox,oy,al);
        if (this.rageStage>0 && !this.lite && Math.random()<0.06*this.rageStage) this.part(e.x+rnd(-0.8,0.8)*e.r,e.y+rnd(-0.7,0.6)*e.r,rnd(-10,10),rnd(-70,-30),0x2a2226,rnd(0.8,1.4),rnd(0.8,1.4),'puff',false,1.2); // steam from its wounds
        e.shield=this.orbs.some(o=>o.alive);
        if (e.shield) this.fx.lineStyle(16,0x8fe3ff,0.15).strokeCircle(e.x,e.y,e.r+40).lineStyle(4,0x8fe3ff,0.7+Math.sin(this.T*8)*0.2).strokeCircle(e.x,e.y,e.r+40);
        if (live) for (const q of this.players){ if (!q.alive) continue; const dx=q.x-e.x, dy=q.y-e.y, d=Math.hypot(dx,dy)||1;
          if (d<e.r+14){ this.hurtPlayer(q,25); q.x=e.x+dx/d*(e.r+16); q.y=e.y+dy/d*(e.r+16); } } }); // touching it hurts, and you can't walk inside it
      // shield orbs orbit the Colossus
      this.orbs.forEach((o,i)=>{ if(!o.alive) return; const b=this.parts[0]; o.t+=dt; const an=o.t*1.2+i*TAU/this.orbs.length; o.x=b.x+Math.cos(an)*(b.r+90); o.y=b.y+Math.sin(an)*(b.r+90); o.spr.setPosition(o.x,o.y); this.bar(o); });
      // enemy bullets that leave the arena are recycled, so the pool never runs dry mid-attack
      for (const o of this.EB) if (o.alive && (o.x-a.x)**2+(o.y-a.y)**2>(a.r+160)**2) this.free(o);
      // gimmicks
      if (live && (this.gimT-=dt)<=0){
        if (C.gimmick==='shield'){ this.gimT=26; for (const o of this.orbs) if (o.alive) this.freeE(o); this.orbs=[];
          for (let i=0;i<4;i++){ const o=this.spawnEnemy({tex:'orb',hp:700,speed:0,dmg:15,xp:2,r:18,scale:1.4,blood:0x8fe3ff},a.x,a.y,'orb'); if(o){o.t=0; this.orbs.push(o);} } this.H.toast('SHIELD UP! Kill the orbs!'); }
        else if (C.gimmick==='split'){ if (this.parts.length===1){ this.parts.push(this.mkPart(1)); this.gimT=15; this.H.toast('SPLITZILLA SPLITS!'); this.roar(); }
          else { const b=this.parts.pop(); this.freeE(b); this.hideRig(1); this.gimT=18; this.H.toast('It merged back together!'); } }
        else if (C.gimmick==='flip'){ this.flipped=!this.flipped; this.gimT=this.flipped?6:14; this.tweens.add({targets:this.cam, rotation:this.flipped?Math.PI:0, duration:600, ease:'Cubic.easeInOut'}); if (this.flipped){ this.H.toast('FLIP!'); this.roar(); } }
        else if (C.gimmick==='hell'){ this.gimT=0.15; const b=this.parts[0]; this.spiralT+=0.5; for (let k=0;k<3;k++) this.ebullet(b.x,b.y,this.spiralT+k*TAU/3,150,10,0x3bffea); }
      }
      if (this.spiralQ>0){ this.spiralQ-=dt; this.spiralA+=dt*5; if ((this.T*12|0)!==(this.lastSp|0)){ this.lastSp=this.T*12; const b=this.parts[0]; for (let k=0;k<4;k++) this.ebullet(b.x,b.y,this.spiralA+k*TAU/4,190*(1+0.12*this.rageStage),12,0xffd23f); } }
      if (this.strikeT<=0) this.end(true);
    }

    /* ---------- hazards ---------- */
    inWater(x,y){ for (const w of this.hz.pools) if ((w.x-x)**2+((w.y-y)*1.6)**2<w.r*w.r) return true; return false; }
    updateHazards(dt){
      if (this.phase==='strike'||this.phase==='clear') { this.updateTeles(dt); return; }
      const z=this.zoneKey, p=this.alivePlayer(); if(!p) return; const h=this.hz;
      if (z==='flood'){ // keep some water puddles around the player
        h.pools=h.pools.filter(w=>(w.x-p.x)**2+(w.y-p.y)**2<1300*1300);
        while (h.pools.length<9){ const a=Math.random()*TAU, d=h.pools.length<3&&this.T<1?rnd(250,600):rnd(500,1100); h.pools.push({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,r:rnd(90,170)}); }
        for (const w of h.pools) this.fxLow.fillStyle(0x3aa0ff,0.28).fillEllipse(w.x,w.y,w.r*2,w.r*2/1.6).lineStyle(2,0x9df0ff,0.35).strokeEllipse(w.x,w.y,w.r*2,w.r*2/1.6);
      }
      else if (z==='neon'){ // traffic lanes every 600px
        const v=this.cam.worldView, L=600; const l0=Math.floor(v.y/L), l1=Math.floor(v.bottom/L);
        for (let l=l0;l<=l1;l++){ const ly=l*L+300; this.fxLow.fillStyle(0x0c0c14,0.85).fillRect(v.x-50,ly-40,v.width+100,80); for (let x=Math.floor(v.x/80)*80;x<v.right;x+=80) this.fxLow.fillStyle(0xffe83d,0.6).fillRect(x,ly-2,40,4);
          const ln=h.lanes[l]||(h.lanes[l]={t:rnd(1,4)}); ln.t-=dt;
          if (ln.t<0.8 && !ln.warned){ ln.warned=true; ln.dir=Math.random()<0.5?1:-1; }
          if (ln.warned && ln.t>0 && Math.sin(this.T*30)>0) this.fx.fillStyle(0xff2244,0.25).fillRect(v.x,ly-40,v.width,80);
          if (ln.t<=0){ ln.t=rnd(2.5,5); ln.warned=false; const c=this.cars.find(o=>!o.alive); if (c){ Object.assign(c,{alive:true,x:ln.dir>0?v.x-120:v.right+120,y:ly,vx:ln.dir*900}); c.spr.setPosition(c.x,c.y).setVisible(true).setFlipX(ln.dir<0).setTint(pick([0xff3df0,0x3dffe8,0xffe83d])); } } }
        for (const c of this.cars){ if(!c.alive) continue; c.x+=c.vx*dt; c.spr.setPosition(c.x,c.y); if (Math.abs(c.x-p.x)>2500){ this.free(c); continue; }
          for (const q of this.players) if (q.alive && Math.abs(q.x-c.x)<44 && Math.abs(q.y-c.y)<30){ this.hurtPlayer(q,22); q.vy+=(q.y<c.y?-1:1)*400; }
          this.near(c.x,c.y,36,e=>{ if (e.beh!=='boss'&&e.beh!=='wall') this.hurt(e,300,Math.sign(c.vx)*300,0,true); }); }
      }
      else if (z==='lava' && (h.t-=dt)<=0){ h.t=2.6-this.zi*0.4; for (let i=0;i<3;i++) this.teles.push({x:p.x+rnd(-220,220),y:p.y+rnd(-220,220),r:70,t:1.1,col:0xff5a1f,dmg:16,edmg:80}); }
      else if (z==='grave' && (h.t-=dt)<=0){ h.t=6; const a=Math.random()*TAU; for (let i=0;i<4;i++){ const e=this.spawnEnemy(ENEMY.walker,p.x+Math.cos(a)*150+rnd(-50,50),p.y+Math.sin(a)*150+rnd(-50,50),'chase',undefined,ZT.grave.tex[0]); if(e){ e.rise=0.8; this.burst(e.x,e.y,0x4a3a22,6);} } }
      this.updateTeles(dt);
    }
    updateTeles(dt){
      this.teles=this.teles.filter(t=>{
        if (t.once){ this.fxLow.lineStyle(3,t.col,0.6).strokeCircle(t.x,t.y,t.r); return false; }
        t.t-=dt; const f=Math.max(0,1-t.t/(t.max||1.1));
        this.fxLow.fillStyle(t.col,0.1).fillCircle(t.x,t.y,t.r).fillStyle(t.col,0.15+f*0.25).fillCircle(t.x,t.y,t.r*f).lineStyle(4,t.col,0.5+0.5*Math.abs(Math.sin(this.T*12))).strokeCircle(t.x,t.y,t.r);
        if (t.t<=0){ if (t.dmg) for (const q of this.players) if (q.alive && (q.x-t.x)**2+(q.y-t.y)**2<t.r*t.r) this.hurtPlayer(q,t.dmg);
          if (t.edmg) this.near(t.x,t.y,t.r,e=>{ if (e.beh!=='boss') this.hurt(e,t.edmg,0,0,true); });
          if (t.dmg) this.boom(t.x,t.y,t.r,t.col); return false; }
        return true; });
    }

    /* ---------- juice ---------- */
    part(x,y,vx,vy,col,life,sc=1,key='drop',add=false,grow=0,grav=0){ // ring buffer: the oldest particle is reused
      const p=this.PT[this.ptI++%this.ptCap]; p.alive=true; p.x=x; p.y=y; p.vx=vx; p.vy=vy; p.life=p.max=life; p.sc=sc; p.grow=grow; p.grav=grav;
      p.spr.setTexture(key).setPosition(x,y).setVisible(true).setTint(col).setScale(sc).setAlpha(1).setBlendMode(add?1:0).setRotation(key==='spark'?Math.atan2(vy,vx):key==='chunk'?rnd(0,TAU):0); }
    burst(x,y,col,n){ for (let i=0;i<n;i++){ const a=Math.random()*TAU, s=rnd(60,260); this.part(x,y,Math.cos(a)*s,Math.sin(a)*s,col,rnd(0.25,0.55),rnd(0.6,1.2),i%2?'drop':'chunk'); } }
    boom(x,y,r,col){ // explosion: flash, fireball, smoke, sparks, scorch mark
      const lite=this.lite, k=r/40;
      this.part(x,y,0,0,0xffffff,0.12,k*0.9,'glow',true,1); this.part(x,y,0,0,col,0.3,k*1.3,'glow',true,0.8);
      for (let i=0;i<(lite?2:6);i++){ const a=rnd(0,TAU), v=rnd(20,70)*k; this.part(x+Math.cos(a)*r*0.3,y+Math.sin(a)*r*0.3,Math.cos(a)*v,Math.sin(a)*v-30,0x2a2224,rnd(0.5,0.9),rnd(0.6,1)*k,'puff',false,1.4); }
      for (let i=0;i<(lite?3:9);i++){ const a=rnd(0,TAU), v=rnd(250,520); this.part(x,y,Math.cos(a)*v,Math.sin(a)*v,i%2?col:0xffe08a,rnd(0.15,0.3),rnd(0.6,1.1),'spark',true); }
      this.decal(x,y,'scorch',0xffffff,k*0.9,0.7); this.ring(x,y,r,col); this.cam.shake(70,0.0022); }
    decal(x,y,key,col,sc,a){ const d=this.DC[this.dcI++%this.dcCap]; d.alive=true; d.t=0; d.a=a; d.spr.setTexture(key).setPosition(x,y).setTint(col).setScale(sc).setRotation(rnd(0,TAU)).setAlpha(a).setVisible(true); }
    gore(e){ // blood splat that stays on the floor, flying drops and chunks, and the body's death frame
      const x=e.x, y=e.y, c=e.blood, s=Math.min(1.4,e.sc), lite=this.lite;
      this.decal(x,y+4,'splat'+(Math.random()*4|0),c,s*rnd(0.6,0.9),0.85);
      for (let i=0;i<(lite?3:8);i++){ const a=rnd(0,TAU), v=rnd(90,320); this.part(x,y-10,Math.cos(a)*v,Math.sin(a)*v-80,c,rnd(0.3,0.6),rnd(0.6,1.3)*s,i%3?'drop':'chunk',false,0,700); }
      if (e.anim && this.coCap){ const o=this.CO[this.coI++%this.coCap]; o.alive=true; o.life=o.max=0.6; o.sc=e.sc;
        o.spr.setTexture(e.key,'dead').setOrigin(0.5,0.7).setPosition(x,y).setFlipX(e.spr.flipX).setScale(e.sc).setTint(e.tint0).setAlpha(1).setVisible(true); } }
    ring(x,y,r,col){ this.rings.push({x,y,r,t:0,col}); }
    num(x,y,v,col){ let n=null; for (let i=0;i<this.nCap;i++) if (!this.N[i].alive){ n=this.N[i]; break; } if(!n) return; n.alive=true; n.life=n.max=0.7; n.vy=-90; n.vx=rnd(-30,30); n.sc=(v>=100?0.9:0.7)*(col===0xffd23f?1.3:1);
      n.txt.setText(v?String(v)+(col===0xffd23f?'!':''):'0').setPosition(x,y).setVisible(true).setTint(col).setScale(n.sc*1.4).setAlpha(1); }
    updateFx(dt){
      const drag=Math.pow(0.0015,dt);
      for (const p of this.PT){ if(!p.alive) continue; p.life-=dt; if (p.life<=0){ this.free(p); continue; } p.vy+=p.grav*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; if (!p.grav){ p.vx*=drag; p.vy*=drag; }
        const f=p.life/p.max; p.spr.setPosition(p.x,p.y).setAlpha(f); if (p.grow) p.spr.setScale(p.sc*(1+p.grow*(1-f))); }
      for (const o of this.CO){ if(!o.alive) continue; o.life-=dt; if (o.life<=0){ this.free(o); continue; } const f=o.life/o.max; o.spr.setAlpha(Math.min(1,f*2)).setScale(o.sc*(1+(1-f)*0.15), o.sc*(0.6+0.4*f)); }
      for (const d of this.DC){ if(!d.alive) continue; d.t+=dt; if (d.t>10){ if (d.t>14){ this.free(d); continue; } d.spr.setAlpha(d.a*(14-d.t)/4); } }
      for (const n of this.N){ if(!n.alive) continue; n.life-=dt; if (n.life<=0){ n.alive=false; n.txt.setVisible(false); continue; } n.txt.y+=n.vy*dt; n.txt.x+=n.vx*dt; n.vy*=0.92;
        n.txt.setAlpha(Math.min(1,n.life*4)).setScale(n.sc*(1+0.4*Math.max(0,1-(n.max-n.life)/0.1))); }
      this.rings=this.rings.filter(r=>{ r.t+=dt*3; if (r.t>=1) return false; const R=r.r*(0.3+0.7*r.t); this.fx.lineStyle(14*(1-r.t),r.col,0.25*(1-r.t)).strokeCircle(r.x,r.y,R).lineStyle(4*(1-r.t)+1,r.col,1-r.t).strokeCircle(r.x,r.y,R); return true; });
      this.flashes=this.flashes.filter(f=>{ f.t-=dt; if (f.t<=0) return false; const pts=[[f.x+rnd(-20,20),f.y-400]]; for (let i=1;i<=6;i++) pts.push([f.x+(i<6?rnd(-25,25):0), f.y-400+i*400/6]);
        for (const [w,c,a] of [[9,f.col,0.35],[3,0xffffff,1]]){ this.fx.lineStyle(w,c,a).beginPath(); this.fx.moveTo(pts[0][0],pts[0][1]); for (let i=1;i<pts.length;i++) this.fx.lineTo(pts[i][0],pts[i][1]); this.fx.strokePath(); } return true; });
      if (this.boss&&this.boss.alive) this.bar(this.boss);
    }
    updateCamera(){
      const al=this.players.filter(p=>p.alive), ps=al.length?al:this.players;
      let x=0,y=0; for (const p of ps){ x+=p.x; y+=p.y; } x/=ps.length; y/=ps.length;
      if (this.phase==='strike' && this.parts[0]){ x+=(this.parts[0].x-x)*0.5; y+=(this.parts[0].y-y)*0.5; } // keep the Colossus in view
      let z=this.baseZoom*(this.phase==='strike'?0.74:1); // pulled back so the huge Colossus fits
      if (ps.length>1){ const dx=Math.abs(ps[0].x-ps[1].x)+260, dy=Math.abs(ps[0].y-ps[1].y)+260; z=Math.max(this.baseZoom*0.55, Math.min(z, this.scale.width/dx, this.scale.height/dy)); }
      this.cam.setZoom(z); this.cam.centerOn(x,y);
      const v=this.cam.worldView, pad=400, T=512, bw=Math.ceil((v.width+pad*2)/T)*T+T, bh=Math.ceil((v.height+pad*2)/T)*T+T;
      this.bg.setPosition(Math.floor((x-v.width/2-pad)/T)*T, Math.floor((y-v.height/2-pad)/T)*T); if (this.bg.width!==bw||this.bg.height!==bh) this.bg.setSize(bw,bh);
    }
    atmos(dt){ // vignette, zone props with flickering lights, ambient particles and drifting fog
      const v=this.cam.worldView, strike=this.phase==='strike', zk=strike?null:this.zoneKey, z=zk&&ZONES[zk];
      const P=60, [vt,vb,vl,vr]=this.vig, va=strike?1:0.9;
      vt.setPosition(v.centerX,v.y-P).setDisplaySize(v.width+P*2,v.height*0.26+P).setAlpha(va); vb.setPosition(v.centerX,v.bottom+P).setDisplaySize(v.width+P*2,v.height*0.26+P).setAlpha(va);
      vl.setPosition(v.x-P,v.centerY).setDisplaySize(v.width*0.2+P,v.height+P*2).setAlpha(va); vr.setPosition(v.right+P,v.centerY).setDisplaySize(v.width*0.2+P,v.height+P*2).setAlpha(va);
      const C=420, c0=Math.floor((v.x-150)/C), c1=Math.floor((v.right+150)/C), r0=Math.floor((v.y-150)/C), r1=Math.floor((v.bottom+150)/C), key=zk+':'+c0+','+r0+','+c1+','+r1;
      if (key!==this.propKey){ this.propKey=key; let pi=0, li=0; // rebuilt only when the view reaches a new chunk
        if (z) for (let cx=c0;cx<=c1;cx++) for (let cy=r0;cy<=r1;cy++){ let h=(Math.imul(cx,73856093)^Math.imul(cy,19349663)^Math.imul(this.zi+1,83492791))>>>0;
          for (let n=0;n<2;n++){ h=Math.imul(h^(h>>>13),1274126177)>>>0; if (n && h%100>45) break; const h2=Math.imul(h^(h>>>16),2246822519)>>>0;
            const pr=ZT[zk].props[h%ZT[zk].props.length], px=cx*C+(h2%997)/997*C, py=cy*C+((h2>>>10)%991)/991*C, o=this.props[pi++]; if (!o) break;
            o.spr.setTexture(pr.key).setOrigin(0.5,0.85).setPosition(px,py).setScale(1.2).setFlipX(!!(h2&1)).setVisible(true);
            if (pr.light && li<this.lightCap){ const l=this.lights[li++]; l.spr.setPosition(px,py-30).setTint(pr.light).setScale(0.95).setVisible(true); l.ph=h2%100; } } }
        for (;pi<this.props.length;pi++) this.props[pi].spr.setVisible(false); for (let i=li;i<this.lights.length;i++) this.lights[i].spr.setVisible(false); }
      for (const l of this.lights) if (l.spr.visible) l.spr.setAlpha(0.55+0.12*Math.sin(this.T*9+l.ph)+0.06*Math.sin(this.T*23+l.ph));
      const type=strike?'ember':z.amb, col=strike?this.colTint:z.ambC;
      for (let ai=0; ai<this.ambCap; ai++){ const a=this.AMB[ai];
        if (a.type!==type || (a.life-=dt)<=0 || a.x<v.x-60||a.x>v.right+60||a.y<v.y-80||a.y>v.bottom+80){
          a.type=type; a.x=rnd(v.x,v.right); a.y=rnd(v.y,v.bottom); a.life=rnd(2,5); a.ph=rnd(0,TAU);
          if (type==='rain'){ a.vx=-140; a.vy=rnd(650,820); a.spr.setTexture('spark').setRotation(Math.atan2(a.vy,a.vx)).setScale(1.4,0.4).setBlendMode(1).setAlpha(0.3); }
          else if (type==='snow'){ a.vx=rnd(-30,10); a.vy=rnd(40,90); a.spr.setTexture('drop').setRotation(0).setScale(rnd(0.35,0.75)).setBlendMode(0).setAlpha(0.85); }
          else { a.vx=rnd(-20,20); a.vy=type==='ember'?rnd(-90,-40):rnd(-15,15); a.spr.setTexture('glow').setRotation(0).setScale(type==='ember'?rnd(0.12,0.22):rnd(0.16,0.28)).setBlendMode(1); }
          a.spr.setTint(col).setVisible(true); }
        a.x+=a.vx*dt; a.y+=a.vy*dt; if (type==='firefly'||type==='snow') a.x+=Math.sin(this.T*2+a.ph)*22*dt;
        if (type==='firefly'||type==='ember') a.spr.setAlpha(0.45+0.55*Math.abs(Math.sin(this.T*3+a.ph)));
        a.spr.setPosition(a.x,a.y); }
      const sx=v.width+900, sy=v.height+500;
      this.fog.forEach((f,i)=>{ const fx=((i*(sx/2)+this.T*16-v.x*0.3)%sx+sx)%sx, fy=((i*(sy/2)+200-v.y*0.3)%sy+sy)%sy; f.setPosition(v.x-450+fx, v.y-250+fy); });
    }
    hudState(){
      const p=this.players[0];
      return {hp:p.hp, max:this.maxHp, hp2:this.players[1]?.hp, xp:this.xp, need:this.need, level:this.level, kills:this.kills, T:this.T, zi:this.zi,
        zone:this.zone?.name, phase:this.phase, zoneLeft:Math.max(0,150-this.zoneT), strikeLeft:this.strikeT, colDmg:Math.min(RUN_DMG_CAP,Math.round(this.colDmg*this.colMult)), coins:this.coins,
        boss:this.boss&&this.boss.alive?{name:this.boss.name, f:this.boss.hp/this.boss.max}:null,
        weapons:this.weapons.map(w=>({icon:w.def.icon, lvl:w.lvl, evo:w.evo})), passives:Object.entries(this.passives).map(([k,l])=>({icon:PASSIVES[k].icon,lvl:l}))};
    }
    end(win){
      if (this.over) return; this.over=true; Sfx.music(false);
      if (win && this.crimson) this.found.push('c:crimson');
      const res={win, char:this.cfg.char, kills:this.kills, level:this.level, time:this.T, dealt:Math.round(this.dealt), coins:this.coins,
        colDmg:Math.min(RUN_DMG_CAP, Math.round(this.colDmg*this.colMult)), reachedStrike:this.phase==='strike', found:this.found, q:this.q, slow:this.slowTot, crimson:this.crimson,
        weapons:this.weapons.map(w=>w.evoName||w.def.name)};
      this.cam.setRotation(0);
      this.time.delayedCall(win?600:900, ()=>this.H.end(res));
      this.H.banner(win?'STRIKE COMPLETE!':'YOU DIED', win?'':'');
    }
  }

  let res=1; const BUDGET=[520e3,820e3,Infinity]; // pixels drawn per frame at low / medium / high
  function setRes(q){ if (q!==undefined) res=Math.min(1,Math.sqrt(BUDGET[q]/(innerWidth*innerHeight)));
    if (game){ game.scale.resize(Math.round(innerWidth*res), Math.round(innerHeight*res)); const s=api.scene; if (s&&s.cam) s.resize(); } }
  addEventListener('resize', ()=>setRes()); // rotating a phone or resizing the window
  api.boot = () => new Promise(done => { ready=done;
    game = new Phaser.Game({type:Phaser.AUTO, parent:'stage', backgroundColor:'#0a0508', banner:false,
      scale:{mode:Phaser.Scale.NONE, width:innerWidth, height:innerHeight}, render:{antialias:true, powerPreference:'high-performance'},
      input:{mouse:false, touch:false, keyboard:true}, scene:[Boot, Run]}); });
  const nap = () => game.loop.sleep();
  api.start = cfg => { game.events.off('postrender', nap); game.loop.wake(); game.scene.stop('run'); game.scene.start('run', cfg); };
  api.tex = k => { // first frame of a texture as its own canvas (for menu portraits)
    const t=game.textures.get(k), f=t.has('w0')?t.get('w0'):t.get(), c=document.createElement('canvas');
    // crop to the drawn pixels (a square around them), so the character fills its portrait
    const d=f.source.image.getContext('2d').getImageData(f.cutX,f.cutY,f.cutWidth,f.cutHeight).data; let x0=1e9,y0=1e9,x1=-1,y1=-1;
    for (let y=0;y<f.cutHeight;y++) for (let x=0;x<f.cutWidth;x++) if (d[(y*f.cutWidth+x)*4+3]>60){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
    if (x1<0){ x0=y0=0; x1=f.cutWidth-1; y1=f.cutHeight-1; }
    const s=Math.round(Math.max(x1-x0,y1-y0)*1.08)+2, sx=Math.round((x0+x1-s)/2), sy=Math.round((y0+y1-s)/2);
    c.width=c.height=s; c.getContext('2d').drawImage(f.source.image,f.cutX+sx,f.cutY+sy,s,s,0,0,s,s); return c; };
  api.colossusArt = (C,lost) => Art.titleCanvas(game.scene.getScene('boot'), C, lost);
  api.stop = () => { game.scene.stop('run'); Sfx.music(false); game.events.once('postrender', nap); }; // nothing to draw on the menus: save the battery
  api.pause = on => { const s=api.scene; if (s && !s.over) s.paused = on; };
  api.choose = c => api.scene && api.scene.choose(c);
  return api;
})();
