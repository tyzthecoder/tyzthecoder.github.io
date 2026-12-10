/* The run: one Phaser scene. Everything is pooled (enemies, bullets, gems, particles, numbers)
   and collisions use a simple grid, so 300+ enemies stay smooth on cheap Chromebooks. */
const Game = (() => {
  const TAU = Math.PI*2, rnd = (a,b)=>a+Math.random()*(b-a), pick = a=>a[Math.floor(Math.random()*a.length)];
  const CELL = 64;
  let game = null, ready = null;
  const api = {stick:{x:0,y:0}, scene:null};

  /* ---------- textures, all drawn in code ---------- */
  function makeTextures(s){
    const g = s.make.graphics({x:0,y:0}, false);
    const tex = (key,w,h,draw)=>{ g.clear(); draw(g,w,h); g.generateTexture(key,w,h); };
    const eyes = (g,cx,cy,sp,r,angry)=>{ g.fillStyle(0x111111); g.fillCircle(cx-sp,cy,r); g.fillCircle(cx+sp,cy,r);
      g.fillStyle(0xffffff); g.fillCircle(cx-sp+r*.35,cy-r*.35,r*.4); g.fillCircle(cx+sp+r*.35,cy-r*.35,r*.4);
      if (angry){ g.lineStyle(2.5,0x111111); g.lineBetween(cx-sp-r,cy-r*1.6,cx-sp+r,cy-r*0.9); g.lineBetween(cx+sp+r,cy-r*1.6,cx+sp-r,cy-r*0.9); } };
    const star = (g,cx,cy,n,r1,r2,rot=0)=>{ const p=[]; for(let i=0;i<n*2;i++){ const a=rot+i*Math.PI/n, r=i%2?r2:r1; p.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r}); } g.fillPoints(p,true); };
    const W=0xffffff;
    // characters (white = tinted at runtime)
    tex('c_spark',48,48,g=>{ g.fillStyle(W); star(g,24,24,8,23,17,0.2); g.fillCircle(24,24,17); eyes(g,24,22,7,4); });
    tex('c_brick',48,48,g=>{ g.fillStyle(W); g.fillRoundedRect(2,4,44,42,8); g.fillStyle(0x000000,0.18); g.fillRect(2,24,44,3); eyes(g,24,18,9,4.5,true); });
    tex('c_tess',48,48,g=>{ g.fillStyle(W); g.fillTriangle(24,2,46,44,2,44); g.fillCircle(24,30,15); g.fillStyle(0x333333); g.fillRect(22,0,4,8); eyes(g,24,30,6,4); });
    tex('c_gremlin',48,48,g=>{ g.fillStyle(W); g.fillTriangle(2,4,18,20,6,26); g.fillTriangle(46,4,30,20,42,26); g.fillCircle(24,28,18); eyes(g,24,26,7,5); g.fillStyle(0x111111); g.fillTriangle(18,36,30,36,24,40); });
    tex('c_mirror',48,48,g=>{ g.fillStyle(W); g.fillPoints([{x:24,y:1},{x:47,y:24},{x:24,y:47},{x:1,y:24}],true); g.fillStyle(0xffffff,0.6); g.fillTriangle(24,4,10,24,24,24); eyes(g,24,24,7,4); });
    tex('c_statue',48,48,g=>{ g.fillStyle(W); g.fillRect(4,2,40,44); g.lineStyle(2,0x555555); g.lineBetween(10,8,18,20); g.lineBetween(18,20,14,30); g.lineBetween(36,30,40,42); eyes(g,24,18,8,3); });
    tex('c_duck',48,48,g=>{ g.fillStyle(W); g.fillEllipse(22,32,40,26); g.fillCircle(30,16,12); g.fillStyle(0xff8a00); g.fillTriangle(40,14,48,18,40,21); g.fillStyle(0x111111); g.fillCircle(33,13,3); });
    tex('c_crimson',48,48,g=>{ g.fillStyle(W); g.fillCircle(24,28,18); g.fillTriangle(6,16,14,4,18,16); g.fillTriangle(42,16,34,4,30,16); g.fillStyle(0xffd23f); star(g,24,8,5,8,4,-Math.PI/2); eyes(g,24,27,7,4,true); });
    // enemies
    tex('e_blob',32,32,g=>{ g.fillStyle(W); g.fillCircle(16,17,14); eyes(g,16,16,5,3,true); });
    tex('e_tri',32,32,g=>{ g.fillStyle(W); g.fillTriangle(16,1,31,30,1,30); eyes(g,16,20,5,3,true); });
    tex('e_square',32,32,g=>{ g.fillStyle(W); g.fillRoundedRect(1,1,30,30,5); eyes(g,16,13,6,3.5,true); g.fillStyle(0x111111); g.fillRect(9,22,14,3); });
    tex('e_spike',32,32,g=>{ g.fillStyle(W); star(g,16,16,9,16,11); eyes(g,16,16,5,3,true); });
    tex('e_ghost',32,32,g=>{ g.fillStyle(W); g.fillCircle(16,14,13); g.fillRect(3,14,26,12); for(let i=0;i<4;i++) g.fillTriangle(3+i*6.5,26,9.5+i*6.5,26,6+i*6.5,31); eyes(g,16,13,5,3); });
    // projectiles & pickups
    tex('px',6,6,g=>{ g.fillStyle(W); g.fillRect(0,0,6,6); });
    tex('dot',14,14,g=>{ g.fillStyle(W); g.fillCircle(7,7,7); });
    tex('ebullet',16,16,g=>{ g.fillStyle(W); g.fillCircle(8,8,8); g.fillStyle(0xffffff); g.fillCircle(8,8,4); });
    tex('boltp',24,10,g=>{ g.fillStyle(W); g.fillEllipse(12,5,24,9); });
    tex('blade',26,26,g=>{ g.fillStyle(W); star(g,13,13,4,13,4); });
    tex('sock',22,22,g=>{ g.fillStyle(W); g.fillRoundedRect(6,0,9,15,3); g.fillRoundedRect(6,10,16,10,4); g.fillStyle(0xff3b3b); g.fillRect(6,2,9,3); });
    tex('duckp',22,20,g=>{ g.fillStyle(W); g.fillEllipse(10,13,18,12); g.fillCircle(14,7,6); g.fillStyle(0xff8a00); g.fillTriangle(19,6,22,8,19,10); g.fillStyle(0x111111); g.fillCircle(15,6,1.5); });
    tex('plane',22,16,g=>{ g.fillStyle(W); g.fillTriangle(0,0,22,8,0,16); g.fillStyle(0xbbbbbb); g.fillTriangle(0,8,22,8,4,11); });
    tex('mineT',20,20,g=>{ g.fillStyle(W); g.fillCircle(10,10,9); g.fillStyle(0x111111); g.fillCircle(10,10,4); });
    tex('toast',30,26,g=>{ g.fillStyle(0xd9a05b); g.fillRoundedRect(0,0,30,26,8); g.fillStyle(0xf3d9a4); g.fillRoundedRect(4,5,22,18,5); });
    tex('spat',40,16,g=>{ g.fillStyle(W); g.fillRect(0,6,22,4); g.fillRoundedRect(20,0,20,16,4); });
    tex('gem',12,16,g=>{ g.fillStyle(W); g.fillPoints([{x:6,y:0},{x:12,y:8},{x:6,y:16},{x:0,y:8}],true); g.fillStyle(0xffffff,0.7); g.fillTriangle(6,2,2,8,6,8); });
    tex('heart',20,18,g=>{ g.fillStyle(0xff3b5c); g.fillCircle(6,6,6); g.fillCircle(14,6,6); g.fillTriangle(0,8,20,8,10,18); });
    tex('magnet',20,20,g=>{ g.lineStyle(6,0xff3b3b); g.beginPath(); g.arc(10,9,6,Math.PI,0,false); g.strokePath(); g.fillStyle(0xdddddd); g.fillRect(1,9,6,8); g.fillRect(13,9,6,8); });
    tex('chest',44,36,g=>{ g.fillStyle(0x8a4b1e); g.fillRoundedRect(0,6,44,30,5); g.fillStyle(0xffd23f); g.fillRect(0,16,44,5); g.fillRect(19,12,6,12); g.fillStyle(0xa85d28); g.fillRoundedRect(0,0,44,14,6); });
    tex('ring',128,128,g=>{ g.lineStyle(6,W); g.strokeCircle(64,64,60); });
    tex('disc',128,128,g=>{ g.fillStyle(W); g.fillCircle(64,64,64); });
    tex('wall',96,96,g=>{ g.fillStyle(0x6b5a4a); g.fillRect(0,0,96,96); g.lineStyle(3,0x3d3128);
      for(let r=0;r<6;r++){ g.lineBetween(0,r*16,96,r*16); for(let c=0;c<4;c++) g.lineBetween(c*32+(r%2)*16,r*16,c*32+(r%2)*16,r*16+16); }
      g.lineStyle(3,0x111111); g.lineBetween(30,20,46,44); g.lineBetween(46,44,40,60); g.lineBetween(46,44,62,52); });
    tex('button',44,44,g=>{ g.fillStyle(0x444444); g.fillCircle(22,22,22); g.fillStyle(0xff0022); g.fillCircle(22,20,15); g.fillStyle(0xff8090); g.fillCircle(17,15,4); });
    tex('car',76,38,g=>{ g.fillStyle(W); g.fillRoundedRect(0,4,76,30,10); g.fillStyle(0x222233); g.fillRoundedRect(16,8,30,22,5); g.fillStyle(0xffffaa); g.fillRect(70,8,6,8); g.fillRect(70,22,6,8); });
    tex('orb',30,30,g=>{ g.fillStyle(W,0.35); g.fillCircle(15,15,15); g.fillStyle(W); g.fillCircle(15,15,9); });
    tex('boss',256,256,g=>{ g.fillStyle(W); star(g,128,128,14,126,104); g.fillCircle(128,128,104); g.fillStyle(0x000000,0.25); g.fillCircle(128,150,70);
      g.fillStyle(0x111111); g.fillEllipse(88,104,44,34); g.fillEllipse(168,104,44,34); g.fillStyle(0xffffff); g.fillCircle(92,100,9); g.fillCircle(172,100,9);
      g.lineStyle(8,0x111111); g.lineBetween(60,70,110,90); g.lineBetween(196,70,146,90); g.fillStyle(0x111111); g.fillRoundedRect(78,160,100,30,10);
      g.fillStyle(0xffffff); for(let i=0;i<6;i++) g.fillTriangle(84+i*16,160,98+i*16,160,91+i*16,174); });
    tex('beye',40,40,g=>{ g.fillStyle(W); g.fillCircle(20,20,20); g.fillStyle(0x000000); g.fillCircle(20,20,9); });
    // zone floor tiles
    const tile = (key,bg,line,motif)=>tex(key,128,128,g=>{ g.fillStyle(bg); g.fillRect(0,0,128,128); g.lineStyle(2,line,1); g.strokeRect(0,0,128,128); motif && motif(g,line); });
    tile('tile_flood',ZONES.flood.bg,ZONES.flood.line,(g,l)=>{ g.lineStyle(2,l); g.lineBetween(64,0,64,128); g.lineBetween(0,64,128,64); g.fillStyle(0x2c6c9a,0.5); g.fillEllipse(90,96,40,14); });
    tile('tile_neon',ZONES.neon.bg,ZONES.neon.line,(g)=>{ g.fillStyle(0xff3df0,0.25); g.fillRect(10,10,8,8); g.fillRect(100,70,8,8); g.lineStyle(1,0x3dffe8,0.25); g.lineBetween(0,32,128,32); g.lineBetween(96,0,96,128); });
    tile('tile_grave',ZONES.grave.bg,ZONES.grave.line,(g)=>{ g.fillStyle(0x4a5446); g.fillRoundedRect(20,20,22,30,{tl:10,tr:10,bl:0,br:0}); g.fillStyle(0x2c3a26); g.fillRect(29,28,4,14); g.fillRect(24,32,14,4); g.fillStyle(0x24301f); g.fillEllipse(90,100,40,16); });
    tile('tile_lava',ZONES.lava.bg,ZONES.lava.line,(g)=>{ g.lineStyle(3,0xff5a1f,0.5); g.lineBetween(10,90,50,70); g.lineBetween(50,70,70,100); g.lineBetween(80,20,110,40); });
    tile('tile_ice',ZONES.ice.bg,ZONES.ice.line,(g)=>{ g.lineStyle(2,0xbff4ff,0.25); g.lineBetween(10,30,60,10); g.lineBetween(70,110,120,80); g.fillStyle(0xffffff,0.06); g.fillRect(0,0,64,64); g.fillRect(64,64,64,64); });
    for (const c of COLOSSI) tile('tile_'+c.id,c.bg,c.line,(g,l)=>{ g.lineStyle(4,l); g.strokeCircle(64,64,40); });
    tile('tile_crimson',0x2a0008,0x550014,(g)=>{ g.lineStyle(4,0x880022); g.strokeCircle(64,64,40); });
    g.destroy();
    // damage-number font, drawn once into a texture so numbers are cheap to show
    const chars='0123456789!', cw=18, ch=26, ct=s.textures.createCanvas('dmgfont',cw*chars.length,ch), cx=ct.getContext();
    cx.font='bold 22px Arial Black, Arial, sans-serif'; cx.textAlign='center'; cx.textBaseline='middle'; cx.lineWidth=4; cx.strokeStyle='#000'; cx.fillStyle='#fff';
    [...chars].forEach((c,i)=>{ cx.strokeText(c,i*cw+cw/2,ch/2+1); cx.fillText(c,i*cw+cw/2,ch/2+1); }); ct.refresh();
    s.cache.bitmapFont.add('dmg', Phaser.GameObjects.RetroFont.Parse(s,{image:'dmgfont',width:cw,height:ch,chars,charsPerRow:chars.length,spacing:{x:0,y:0}}));
  }

  class Boot extends Phaser.Scene {
    constructor(){ super('boot'); }
    create(){ makeTextures(this); ready && ready(); }
  }

  /* ---------- the run ---------- */
  class Run extends Phaser.Scene {
    constructor(){ super('run'); }
    init(cfg){ this.cfg = cfg; }

    create(){
      const c = this.cfg, D = c.daily;
      api.scene = this;
      this.lite = c.lite; this.H = c.hooks;
      this.ch = CHARS[c.char];
      this.mod = {dmg: D==='glass'?2:1, hp: D==='glass'?0.5:1, ehp: (D==='giant'?1.5:1)*(D==='swarm'?0.5:1)*(c.opt.tough?1.6:1),
        escale: D==='giant'?1.6:1, rate: (D==='swarm'?2:1)*(c.horde?2:1), espd: c.opt.zoom?1.3:1, time: D==='double'?2:1,
        head: D==='bighead'?1.7:1, heal: !(c.opt.nosnack||D==='vampire'), vamp: D==='vampire', taken: c.opt.paper?2:1, slots: D==='one'?1:6};
      this.colMult = (c.lunch?2:1) * (1+Object.keys(c.opt).filter(k=>c.opt[k]).reduce((s,k)=>s+OPT_MODS[k].bonus,0));
      const zk = Object.keys(ZONES); Phaser.Utils.Array.Shuffle(zk); this.zones = zk.slice(0,3);
      this.T=0; this.zoneT=0; this.zi=0; this.phase='zone'; this.paused=false; this.over=false; this.nextId=1;
      this.kills=0; this.dealt=0; this.colDmg=0; this.coins=0; this.level=1; this.xp=0; this.need=this.xpNeed(1);
      this.pendingLv=0; this.found=[]; this.unlocks=[]; this.crimson=false; this.moved=false; this.spawnAcc=0; this.waveT=40;
      this.fpsLow=0; this.hudT=0; this.flashes=[]; this.rings=[]; this.teles=[]; this.chainQ=[];
      this.weapons=[]; this.passives={}; this.duckBonus=0;
      // pools
      const MAXE = this.lite?230:380;
      this.bg = this.add.tileSprite(0,0,256,256,'tile_'+this.zones[0]).setOrigin(0).setDepth(-10);
      this.fxLow = this.add.graphics().setDepth(-5); this.fx = this.add.graphics().setDepth(20);
      const pool = (n,key,depth,extra)=>Array.from({length:n},()=>Object.assign({spr:this.add.image(0,0,key).setVisible(false).setActive(false).setDepth(depth), alive:false}, extra&&extra()));
      this.E = pool(MAXE,'e_blob',5,()=>({wcd:new Float32Array(16), hits:0}));
      this.P = pool(this.lite?220:360,'dot',8,()=>({hits:[]}));
      this.EB = pool(220,'ebullet',9);
      this.G = pool(320,'gem',3);
      this.I = pool(24,'heart',4);
      this.PT = pool(this.lite?70:220,'px',12);
      this.N = Array.from({length:this.lite?14:40},()=>({txt:this.add.bitmapText(0,0,'dmg','0').setVisible(false).setDepth(30).setOrigin(0.5), alive:false}));
      this.cars = pool(8,'car',7);
      this.ringImgs = [];
      this.bigs = []; this.grid = new Map();
      // players
      this.players = [this.mkPlayer(0)]; if (c.twoP) this.players.push(this.mkPlayer(1));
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

    resize(){ const w=this.scale.width, h=this.scale.height; this.baseZoom = Phaser.Math.Clamp(Math.sqrt(w*h)/Math.sqrt(1050*640), 0.5, 2.2); this.cam.setZoom(this.baseZoom); }
    xpNeed(l){ return Math.floor(6 + l*4.5 + l*l*0.05); }

    mkPlayer(i){
      const c=this.cfg, ch=this.ch, skin=COSMETICS.skin[c.skin]||{};
      const spr = this.add.image(i*60,0,ch.tex).setDepth(10).setTint(skin.tint||ch.color).setScale(this.mod.head);
      return {i, spr, x:i*60, y:0, vx:0, vy:0, hp:ch.hp*this.mod.hp, alive:true, iframe:0, fx:1, fy:0, still:0, ram:0, trailT:0, wt:[]};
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
      this.bg.setTexture('tile_'+this.zoneKey); this.boss=null;
      this.clearField();
      const p=this.players[0];
      // the suspicious cracked wall: hides a secret room
      const a=Math.random()*TAU, d=rnd(650,900);
      this.spawnEnemy({tex:'wall',hp:260*(1+i),speed:0,dmg:0,xp:0,r:44,scale:1}, p.x+Math.cos(a)*d, p.y+Math.sin(a)*d, 'wall');
      this.hz = {t:2, lanes:{}, pools:[]};
      for (const pl of this.players) if (!pl.alive){ pl.alive=true; pl.hp=this.maxHp*0.5; pl.spr.setAlpha(1); }
      this.spawnAcc = 6; // a few enemies right away so the action starts instantly
      this.H.banner(`ZONE ${i+1}: ${this.zone.name.toUpperCase()}`, this.zone.hint);
      if (!first) Sfx.music(true, i*3);
    }
    clearField(){ for (const e of this.E) if (e.alive) this.freeE(e); for (const b of this.EB) if (b.alive) this.free(b); for (const p of this.P) if (p.alive) this.free(p);
      for (const it of this.I) if (it.alive) this.free(it); this.bigs.length=0; this.teles.length=0; }
    free(o){ o.alive=false; o.spr.setVisible(false).setActive(false); }
    freeE(e){ this.free(e); if (e.r>40) Phaser.Utils.Array.Remove(this.bigs,e); }

    /* ---------- spawning ---------- */
    spawnEnemy(def, x, y, beh, tint){
      let e=this.E.find(o=>!o.alive);
      const big = def.r>40 || beh==='wall', vital = big || beh==='orb';
      if (!e && vital){ const p=this.alivePlayer()||this.players[0]; let bd=-1; // pool full: recycle the farthest normal enemy so bosses always appear
        for (const o of this.E){ if (o.r>40||o.beh==='orb') continue; const d=(o.x-p.x)**2+(o.y-p.y)**2; if (d>bd){ bd=d; e=o; } } if (e) this.freeE(e); }
      if (!e) return null;
      const hpm = beh==='wall'||beh==='colossus' ? 1 : beh==='boss' ? this.mod.ehp : (1 + this.zi*1.7 + this.zoneT/60*0.4)*this.mod.ehp*(this.crimson?1.3:1);
      const sc = (def.scale||1)*(beh==='wall'||big?1:this.mod.escale);
      Object.assign(e,{alive:true, id:this.nextId++, x, y, kx:0, ky:0, hp:def.hp*hpm, max:def.hp*hpm, spd:def.speed*this.mod.espd*rnd(0.9,1.1), dmg:def.dmg,
        r:def.r*(beh==='wall'?1:this.mod.escale), xp:def.xp, beh:beh||'chase', def, flash:0, shootT:rnd(1,3), t:Math.random()*10, rise:0, shield:false});
      e.wcd.fill(0);
      e.spr.setTexture(def.tex).setPosition(x,y).setVisible(true).setActive(true).setScale(sc*(beh==='wall'||big?1:this.mod.head)).setAlpha(1).setRotation(0).setDepth(big?6:5);
      e.tint0 = this.crimson&&beh!=='colossus'&&beh!=='wall'?0xff3355:(tint??0xffffff); if (beh==='wall') e.spr.clearTint(); else e.spr.setTint(e.tint0);
      if (big) this.bigs.push(e);
      return e;
    }
    spawnTick(dt){
      const z=this.zone, p=this.alivePlayer(); if (!p) return;
      const rate = (this.phase==='strike'?0.9:(1.4 + this.zoneT*(0.012+0.006*this.zi) + this.zi*1.3))*this.mod.rate*(this.phase==='boss'?0.6:1);
      this.spawnAcc += rate*dt;
      const view = this.viewR();
      while (this.spawnAcc>=1){
        this.spawnAcc--;
        const r=Math.random(), zt=this.zoneT+this.zi*60;
        const k = r<0.45?0 : r<0.45+0.3*Math.min(1,zt/40)?1 : r<0.8+0.1*Math.min(1,zt/80)?3 : 2;
        const def=ENEMY[z.mix[k]];
        let a=Math.random()*TAU, d=view+40;
        if (this.phase!=='strike' && this.zoneKey==='grave' && Math.random()<0.35){ d=rnd(90,260); } // the dead rise near you
        const e=this.spawnEnemy(def, p.x+Math.cos(a)*d, p.y+Math.sin(a)*d, def.shoot?'shoot':def.wobble?'wobble':'chase', z.tint[k]);
        if (e && d<300){ e.rise=0.7; e.spr.setScale(0.1); this.burst(e.x,e.y,0x6a5a3a,5); }
      }
      // a ring horde every so often
      if (this.phase==='zone' && (this.waveT-=dt)<=0){ this.waveT=45; const n=this.lite?18:28;
        for (let i=0;i<n;i++){ const a=i/n*TAU; this.spawnEnemy(ENEMY[z.mix[0]], p.x+Math.cos(a)*(view+60), p.y+Math.sin(a)*(view+60), 'chase', z.tint[0]); }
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
      if (e.shield){ if (!quiet) this.num(e.x,e.y-e.r,0,0x8fe3ff); return; }
      let crit = Math.random() < 0.05+0.05*this.pl('luck');
      if (crit) dmg*=2;
      dmg = Math.round(dmg);
      const real = Math.min(dmg, e.hp);
      e.hp -= dmg; this.dealt += real;
      if (this.phase==='strike' && e.beh!=='wall') this.colDmg += e.beh==='colossus'?dmg:real;
      e.flash=0.07; e.spr.setTintFill(0xffffff);
      if (e.beh!=='colossus' && e.beh!=='wall' && e.r<=40){ e.kx+=kx; e.ky+=ky; }
      if (!quiet) this.num(e.x+rnd(-8,8), e.y-e.r, dmg, crit?0xffd23f:(this.phase==='strike'?0xff6a6a:0xffffff));
      Sfx.play('hit');
      if (e.hp<=0 && e.beh!=='colossus') this.kill(e);
    }
    kill(e){
      const x=e.x, y=e.y;
      if (e.beh==='wall'){ this.freeE(e); this.secretRoom(x,y); return; }
      this.burst(x,y,e.tint0, this.lite?3:7);
      if (e===this.boss) this.bossDown(e);
      this.freeE(e); this.kills++; Sfx.play('kill');
      if (e.xp) this.dropGem(x,y,e.xp*(1+this.zi*0.6));
      if (this.mod.heal && Math.random()<0.008) this.dropItem(x,y,'heart');
      else if (Math.random()<0.002) this.dropItem(x,y,'magnet');
      if (this.mod.vamp) for (const p of this.players) if (p.alive) p.hp=Math.min(this.maxHp,p.hp+0.6);
      if (this.ch.minions && Math.random()<0.15) this.fire1('seeker', x, y, rnd(0,TAU), 240, {dmg:18*(1+this.level*0.06)*(1+0.12*this.pl('might')), life:6, pierce:0, tex:'c_gremlin', scale:0.45, tint:0x7dff4a, area:1});
      if (this.ch.chain && this.chainQ.length<30) this.chainQ.push({x,y});
    }
    aoe(x,y,r,dmg,color,quiet){ this.near(x,y,r,e=>{ const a=Math.atan2(e.y-y,e.x-x); this.hurt(e,dmg,Math.cos(a)*120,Math.sin(a)*120,quiet); }); this.ring(x,y,r,color); }

    /* ---------- weapons ---------- */
    fire1(kind,x,y,ang,speed,o){
      const p=this.P.find(q=>!q.alive); if (!p) return null;
      Object.assign(p,{alive:true, kind, x, y, vx:Math.cos(ang)*speed, vy:Math.sin(ang)*speed, t:0, life:o.life||1, dmg:o.dmg, pierce:o.pierce||0, r:(o.r||8)*(o.area||1), area:o.area||1, owner:o.owner, w:o.w, target:null, spd:speed, ty:o.ty, tx:o.tx});
      p.hits.length=0;
      p.spr.setTexture(o.tex||'dot').setPosition(x,y).setVisible(true).setActive(true).setTint(o.tint??0xffffff).setScale((o.scale||1)*(o.area||1)).setRotation(ang).setAlpha(1);
      return p;
    }
    fireWeapon(w, pl, slot, dt){
      const s=this.stat(w,pl), d=w.def, col=w.evo?0xffd23f:d.color, k=d.kind;
      // continuous weapons
      if (k==='orbit'){ w.ang=(w.ang||0)+d.speed*dt*(w.evo?1.4:1); const R=70*s.area, n=s.amount;
        for (let i=0;i<n;i++){ const a=w.ang+i*TAU/n, bx=pl.x+Math.cos(a)*R, by=pl.y+Math.sin(a)*R;
          this.drawSprite('blade', bx, by, w.ang*3, col, s.area);
          this.near(bx,by,14*s.area,e=>{ if (e.wcd[slot]<=this.T){ e.wcd[slot]=this.T+s.cd; this.hurt(e,s.dmg,Math.cos(a)*90,Math.sin(a)*90); } }); }
        return; }
      if (k==='aura'){ const R=75*s.area; this.fxLow.fillStyle(col,0.13).fillCircle(pl.x,pl.y,R).lineStyle(2,col,0.5).strokeCircle(pl.x,pl.y,R);
        if ((pl.wt[slot]=(pl.wt[slot]||0)-dt)<=0){ pl.wt[slot]=s.cd; this.near(pl.x,pl.y,R,e=>this.hurt(e,s.dmg,0,0,this.lite)); } return; }
      if (k==='laser'){ w.ang=(w.ang||0)+d.speed*dt*(w.evo?1.3:1); const L=240*s.area, n=s.amount;
        const tick=(pl.wt[slot]=(pl.wt[slot]||0)-dt)<=0; if (tick) pl.wt[slot]=s.cd;
        for (let i=0;i<n;i++){ const a=w.ang+i*TAU/n, ex=pl.x+Math.cos(a)*L, ey=pl.y+Math.sin(a)*L;
          this.fx.lineStyle(7*s.area,col,0.35).lineBetween(pl.x,pl.y,ex,ey).lineStyle(2.5*s.area,0xffffff,0.9).lineBetween(pl.x,pl.y,ex,ey);
          if (tick) for (const e of this.E){ if(!e.alive) continue; const t=Phaser.Math.Clamp(((e.x-pl.x)*(ex-pl.x)+(e.y-pl.y)*(ey-pl.y))/(L*L),0,1);
            if ((e.x-pl.x-(ex-pl.x)*t)**2+(e.y-pl.y-(ey-pl.y)*t)**2 < (e.r+6*s.area)**2) this.hurt(e,s.dmg,0,0,true); } }
        return; }
      // timed weapons
      if ((pl.wt[slot]=(pl.wt[slot]||0)-dt)>0) return;
      pl.wt[slot]=s.cd;
      const base={dmg:s.dmg, pierce:s.pierce, area:s.area, owner:pl, w, tint:col};
      const mirror=(fn)=>{ fn(0,1); if (this.ch.mirror) fn(Math.PI,0.6); };
      if (k==='bolt'){ const t=this.nearest(pl.x,pl.y,700); const a0=t?Math.atan2(t.y-pl.y,t.x-pl.x):Math.atan2(pl.fy,pl.fx);
        mirror((off,m)=>{ for (let i=0;i<s.amount;i++) this.fire1('bolt',pl.x,pl.y,a0+off+(i-(s.amount-1)/2)*0.14,d.speed,{...base,dmg:s.dmg*m,life:1.4,tex:'boltp'}); }); Sfx.play('shoot'); }
      else if (k==='spread'){ const a0=Math.atan2(pl.fy,pl.fx), n=s.amount+1, sp=0.9;
        mirror((off,m)=>{ for (let i=0;i<n;i++) this.fire1('bolt',pl.x,pl.y,a0+off-sp/2+sp*i/(n-1),d.speed*rnd(0.9,1.1),{...base,dmg:s.dmg*m,life:0.55}); }); Sfx.play('shoot'); }
      else if (k==='boomer'){ const t=this.nearest(pl.x,pl.y,500); const a0=t?Math.atan2(t.y-pl.y,t.x-pl.x):Math.atan2(pl.fy,pl.fx);
        mirror((off,m)=>{ for (let i=0;i<s.amount;i++) this.fire1('boomer',pl.x,pl.y,a0+off+i*TAU/s.amount*(s.amount>1?1:0),d.speed,{...base,dmg:s.dmg*m,life:3,tex:'sock',r:12}); }); }
      else if (k==='bounce'){ mirror((off,m)=>{ for (let i=0;i<s.amount;i++){ const t=this.nearest(pl.x,pl.y,600); const a0=(t?Math.atan2(t.y-pl.y,t.x-pl.x):Math.random()*TAU)+off+i*0.5;
          this.fire1('bounce',pl.x,pl.y,a0,d.speed,{...base,dmg:s.dmg*m,life:3,tex:'duckp',r:11,tint:w.evo?0xffd23f:0xffffff}); } }); }
      else if (k==='homing'){ mirror((off,m)=>{ for (let i=0;i<s.amount;i++) this.fire1('homing',pl.x,pl.y,Math.atan2(pl.fy,pl.fx)+off+rnd(-1,1),d.speed,{...base,dmg:s.dmg*m,life:3.5,tex:'plane',r:10}); }); }
      else if (k==='nova'){ const R=130*s.area; this.aoe(pl.x,pl.y,R,s.dmg,col); this.cam.shake(80,0.002); Sfx.play('boom'); }
      else if (k==='zap'){ const live=this.E.filter(e=>e.alive&&e.beh!=='wall'&&this.onScreen(e)); for (let i=0;i<s.amount&&live.length;i++){ const e=live.splice(Math.floor(Math.random()*live.length),1)[0];
          this.flashes.push({x:e.x,y:e.y,t:0.15,col}); this.aoe(e.x,e.y,28*s.area,s.dmg,col); } Sfx.play('zap'); }
      else if (k==='mine'){ for (let i=0;i<s.amount;i++) this.fire1('mine',pl.x+rnd(-20,20),pl.y+rnd(-20,20),0,0,{...base,life:9,tex:'mineT',r:10}); }
      else if (k==='meteor'){ for (let i=0;i<s.amount;i++){ const t=pick(this.E.filter(e=>e.alive&&e.beh!=='wall'&&this.onScreen(e)))||{x:pl.x+rnd(-200,200),y:pl.y+rnd(-200,200)};
          this.fire1('meteor',t.x,t.y-420,Math.PI/2,600,{...base,life:2,tex:'toast',ty:t.y,tx:t.x}); } }
      else if (k==='whip'){ for (let side=-1;side<=1;side+=2){ const cx=pl.x+side*90*s.area; this.near(cx,pl.y,70*s.area,e=>this.hurt(e,s.dmg,side*200,0));
          const sp=this.fire1('swipe',cx,pl.y,side<0?Math.PI:0,0,{...base,life:0.18,tex:'spat',r:0,area:s.area*1.6}); } Sfx.play('hit'); }
    }
    onScreen(e){ const v=this.cam.worldView; return e.x>v.x-20&&e.x<v.right+20&&e.y>v.y-20&&e.y<v.bottom+20; }
    drawSprite(key,x,y,rot,tint,sc){ // short-lived sprite for orbiting blades (reuses a small list)
      let i=this.ringImgs.find(o=>!o.used); if(!i){ i={img:this.add.image(0,0,key).setDepth(8)}; this.ringImgs.push(i); }
      i.used=true; i.img.setTexture(key).setPosition(x,y).setRotation(rot).setTint(tint).setScale(sc).setVisible(true);
    }

    updateProjectiles(dt){
      for (const p of this.P){ if (!p.alive) continue;
        p.t+=dt; if (p.t>p.life){ if (p.kind==='mine') this.aoe(p.x,p.y,70*p.area,p.dmg,0xff6ad5); this.free(p); continue; }
        const k=p.kind;
        if (k==='boomer'){ const o=p.owner; if (p.t>0.45){ const a=Math.atan2(o.y-p.y,o.x-p.x); p.vx+=Math.cos(a)*1600*dt; p.vy+=Math.sin(a)*1600*dt; const sp=Math.hypot(p.vx,p.vy), mx=p.spd*1.4; if(sp>mx){p.vx*=mx/sp;p.vy*=mx/sp;}
            if (!p.back){ p.back=true; p.hits.length=0; } if ((o.x-p.x)**2+(o.y-p.y)**2<600) { this.free(p); continue; } } else p.back=false;
          p.spr.rotation+=12*dt; }
        else if (k==='homing'||k==='seeker'){ if (!p.target||!p.target.alive||(p.t*4|0)!==(p.lt|0)){ p.target=this.nearest(p.x,p.y,600); p.lt=p.t*4; }
          if (p.target){ const a=Math.atan2(p.target.y-p.y,p.target.x-p.x), cur=Math.atan2(p.vy,p.vx), na=Phaser.Math.Angle.RotateTo(cur,a,5*dt);
            p.vx=Math.cos(na)*p.spd; p.vy=Math.sin(na)*p.spd; } p.spr.rotation=Math.atan2(p.vy,p.vx); }
        else if (k==='meteor'){ if (p.y>=p.ty){ this.aoe(p.tx,p.ty,85*p.area,p.dmg,0xffa24a); this.burst(p.tx,p.ty,0xffa24a,this.lite?4:10); this.cam.shake(60,0.002); Sfx.play('boom'); this.free(p); continue; }
          this.teles.push({x:p.tx,y:p.ty,r:85*p.area,t:-1,col:0xffa24a,once:true}); p.spr.rotation+=6*dt; }
        else if (k==='swipe'){ p.spr.setAlpha(1-p.t/p.life); }
        p.x+=p.vx*dt; p.y+=p.vy*dt; p.spr.setPosition(p.x,p.y);
        if (k==='meteor'||k==='swipe') continue;
        if (k==='mine'){ if (p.t>0.4){ let boom=false; this.near(p.x,p.y,p.r+6,()=>{ boom=true; return false; });
            if (boom){ this.aoe(p.x,p.y,70*p.area,p.dmg,0xff6ad5); this.burst(p.x,p.y,0xff6ad5,this.lite?3:8); Sfx.play('boom'); this.free(p); } } continue; }
        this.near(p.x,p.y,p.r,e=>{
          if (p.hits.includes(e.id)) return;
          p.hits.push(e.id);
          if (k==='seeker'){ this.aoe(p.x,p.y,40,p.dmg,0x7dff4a); this.free(p); return false; }
          const sp=Math.hypot(p.vx,p.vy)||1; this.hurt(e,p.dmg,p.vx/sp*110,p.vy/sp*110);
          if (k==='bounce'){ const n=this.nearest(e.x,e.y,260,e); if (n){ const a=Math.atan2(n.y-p.y,n.x-p.x); p.vx=Math.cos(a)*p.spd; p.vy=Math.sin(a)*p.spd; } }
          if (k!=='boomer' && p.pierce--<=0){ this.free(p); return false; }
        });
      }
    }

    /* ---------- the loop ---------- */
    update(time, delta){
      if (this.paused || this.over) return;
      const rdt = Math.min(delta,50)/1000, dt = rdt*this.mod.time;
      // auto Lite mode if the device is struggling
      if (!this.lite && delta>26) { if ((this.fpsLow+=rdt)>5){ this.lite=true; this.H.autoLite(); } } else this.fpsLow=Math.max(0,this.fpsLow-rdt);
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
        p.spr.setPosition(p.x,p.y).setFlipX(p.fx<0);
        if (p.iframe>0) p.spr.setAlpha(Math.sin(this.T*40)>0?1:0.4); else p.spr.setAlpha(1);
        // trail cosmetic
        const tr=COSMETICS.trail[this.cfg.trail]; if (tr&&tr.color&&m>0.1&&(p.trailT-=dt)<=0){ p.trailT=0.04; this.part(p.x+rnd(-6,6),p.y+rnd(-6,6),0,0,tr.color,0.5,1.4); }
        // Brick body-slams whatever he touches
        if (this.ch.ram && (p.ram-=dt)<=0){ p.ram=0.25; this.near(p.x,p.y,26,e=>{ const a=Math.atan2(e.y-p.y,e.x-p.x); this.hurt(e,(12+this.level*1.2)*(1+0.12*this.pl('might'))*this.mod.dmg,Math.cos(a)*260,Math.sin(a)*260); }); }
        // player HP bar
        const w=36, hpw=w*Math.max(0,p.hp/this.maxHp); this.fx.fillStyle(0x000000,0.6).fillRect(p.x-w/2-1,p.y+28*this.mod.head-1,w+2,6).fillStyle(p.hp/this.maxHp<0.3?0xff3b3b:0x5bff6a).fillRect(p.x-w/2,p.y+28*this.mod.head,hpw,4);
        if (two) this.fx.fillStyle(p.i?0x3be0ff:0xff3b3b).fillTriangle(p.x-6,p.y-34,p.x+6,p.y-34,p.x,p.y-26);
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
      if (p.hp<=0){ p.hp=0; p.alive=false; p.spr.setAlpha(0.25); this.burst(p.x,p.y,0xff3b3b,12);
        if (!this.alivePlayer()) this.end(false); else this.H.toast(`Player ${p.i+1} is down! Back next zone.`); }
    }

    updateEnemies(dt){
      const sep = !this.lite || (this.T*30|0)%2===0;
      for (const e of this.E){ if (!e.alive) continue;
        if (e.flash>0 && (e.flash-=dt)<=0) { if (e.beh==='wall') e.spr.clearTint(); else e.spr.setTint(e.beh==='colossus'?this.colTint:e.tint0); }
        if (e.beh==='wall') continue;
        if (e.rise>0){ e.rise-=dt; e.spr.setScale(Math.max(0.1,1-e.rise/0.7)*this.mod.escale*this.mod.head); continue; }
        e.t+=dt;
        if (e.beh==='colossus'||e.beh==='orb'){ continue; } // moved by strike logic
        const p=this.nearestPlayer(e.x,e.y); if (!p) continue;
        let dx=p.x-e.x, dy=p.y-e.y; const d=Math.hypot(dx,dy)||1; dx/=d; dy/=d;
        let sp=e.spd*(this.zoneKey==='flood'&&this.phase!=='strike'&&this.inWater(e.x,e.y)?0.7:1);
        if (e.beh==='wobble'){ const w=Math.sin(e.t*3)*0.8; const ox=-dy*w, oy=dx*w; dx+=ox; dy+=oy; }
        if (e.beh==='shoot' && d<240) sp*=-0.3;
        if (e.beh==='boss') this.bossAI(e,p,dx,dy,d,dt);
        else { e.x+=dx*sp*dt; e.y+=dy*sp*dt; }
        if (e.beh==='shoot' && (e.shootT-=dt)<=0 && d<480){ e.shootT=rnd(2.4,3.4); this.ebullet(e.x,e.y,Math.atan2(p.y-e.y,p.x-e.x),170,e.dmg); }
        e.x+=e.kx*dt; e.y+=e.ky*dt; e.kx*=0.88; e.ky*=0.88;
        // push apart from neighbours in the same cell
        if (sep && e.r<=40){ const a=this.grid.get(((Math.floor(e.x/CELL)+32768)<<16)|((Math.floor(e.y/CELL)+32768)&0xffff));
          if (a) for (let i=0;i<a.length&&i<12;i++){ const o=a[i]; if (o===e) continue; const ox=e.x-o.x, oy=e.y-o.y, rr=e.r+o.r, dd=ox*ox+oy*oy;
            if (dd<rr*rr && dd>0.01){ const dl=Math.sqrt(dd), push=(rr-dl)*0.5; e.x+=ox/dl*push; e.y+=oy/dl*push; } } }
        e.spr.setPosition(e.x,e.y); if (e.beh!=='boss') e.spr.setFlipX(dx<0);
        if (d < e.r+16) this.hurtPlayer(p, e.dmg);
        if (d > 1600 && e.beh!=='boss'){ this.freeE(e); } // too far behind: recycle
      }
    }
    ebullet(x,y,a,sp,dmg,tint=0xff4a8a){ const b=this.EB.find(o=>!o.alive); if(!b) return;
      Object.assign(b,{alive:true,x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:6,dmg}); b.spr.setPosition(x,y).setVisible(true).setActive(true).setTint(tint); }
    updateBullets(dt){ for (const b of this.EB){ if(!b.alive) continue; b.life-=dt; if (b.life<=0){ this.free(b); continue; }
      b.x+=b.vx*dt; b.y+=b.vy*dt; b.spr.setPosition(b.x,b.y);
      for (const p of this.players) if (p.alive && (p.x-b.x)**2+(p.y-b.y)**2<18*18){ this.hurtPlayer(p,b.dmg); this.free(b); break; } } }

    /* ---------- gems & pickups ---------- */
    dropGem(x,y,v){
      let g=this.G.find(o=>!o.alive);
      if (!g){ g=this.G[Math.floor(Math.random()*this.G.length)]; g.v+=v; return; } // too many gems: merge into one
      Object.assign(g,{alive:true,x,y,v,pull:false}); g.spr.setPosition(x,y).setVisible(true).setActive(true).setTint(v>=8?0xff3b3b:v>=3?0x3be0ff:0x5bff6a).setScale(v>=8?1.4:1);
    }
    dropItem(x,y,type){ const it=this.I.find(o=>!o.alive); if(!it) return; Object.assign(it,{alive:true,x,y,type,t:0});
      it.spr.setTexture(type==='secretchest'?'chest':type).setPosition(x,y).setVisible(true).setActive(true).setScale(type==='button'?1.3:1).setTint(type==='secretchest'?0xb0f0ff:0xffffff).setDepth(type==='button'?2:4); return it; }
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
        const e=this.spawnEnemy({tex:z.tex,hp:1200*(1+this.zi*2.2),speed:60,dmg:15+this.zi*5,xp:30,r:44,scale:3.2}, p.x+Math.cos(a)*380, p.y+Math.sin(a)*380, 'boss', z.color);
        if (e){ e.ai=0; e.t=0; e.mode='walk'; e.name=z.name; e.pattern=z.pattern; this.boss=e; }
        Sfx.play('roar'); this.cam.shake(500,0.01); this.H.banner(`MINI-BOSS: ${z.name}`, 'Beat it to open the chest');
      }
      if (this.phase==='clear' && (this.clearT-=dt)<=0){
        if (this.zi<2) this.startZone(this.zi+1); else this.startStrike();
      }
      if (this.phase==='strike') this.strikeLogic(dt);
    }
    bossAI(e,p,dx,dy,d,dt){
      e.ai-=dt;
      if (e.mode==='charge'){ e.x+=e.cx*480*dt; e.y+=e.cy*480*dt; if ((e.ct-=dt)<=0) e.mode='walk'; }
      else { const sp=Math.min(230, e.spd*(1+e.t/12)); e.x+=dx*sp*dt; e.y+=dy*sp*dt; } // gets faster so you can't kite it forever
      if (e.ai<=0){ e.ai=2.6-this.zi*0.3;
        const pat=e.pattern;
        if (pat==='burst'){ const n=14+this.zi*4; for (let i=0;i<n;i++) this.ebullet(e.x,e.y,i/n*TAU+e.t,160,12); }
        else if (pat==='charge'){ e.mode='charge'; e.cx=dx; e.cy=dy; e.ct=0.7; this.teles.push({x:p.x,y:p.y,r:40,t:0.5,col:0xff3b3b}); }
        else if (pat==='summon'){ for (let i=0;i<5+this.zi*2;i++){ const a=i/5*TAU; const m=this.spawnEnemy(ENEMY.ghost,e.x+Math.cos(a)*70,e.y+Math.sin(a)*70,'wobble',0xe8ffd0); if (m){ m.rise=0.6; } } }
      }
    }
    bar(e){ const w=e.r*2.2, f=Math.max(0,e.hp/e.max); this.fx.fillStyle(0x000000,0.7).fillRect(e.x-w/2-2,e.y-e.r-22,w+4,10).fillStyle(0xff3b3b).fillRect(e.x-w/2,e.y-e.r-20,w*f,6); }
    bossDown(e){
      this.boss=null; this.dropItem(e.x,e.y,'chest'); this.cam.shake(400,0.01); this.ring(e.x,e.y,200,0xffd23f); Sfx.play('boom');
      // weird hidden challenges
      if (!this.moved) this.found.push('c:statue');
      if (this.weapons.length===1 && this.weapons[0].id==='duck') this.found.push('c:duck');
      this.H.toast('Grab the chest!');
    }
    zoneCleared(){
      this.phase='clear'; this.clearT=2.5; this.coins+=20;
      for (const e of this.E) if (e.alive && e.beh!=='wall'){ this.burst(e.x,e.y,0xffffff,1); this.freeE(e); }
      for (const g of this.G) if (g.alive) g.pull=true;
      this.H.banner(this.zi<2?'ZONE CLEAR!':'GET READY…', this.zi<2?'Next zone incoming':'THE COLOSSUS AWAITS');
    }

    /* ---------- Colossus Strike ---------- */
    startStrike(){
      const C=this.cfg.colossus, cr=this.crimson;
      this.phase='strike'; this.strikeT=90; this.clearField(); this.zoneKey='strike';
      this.colTint = cr?0xff0033:C.color;
      const p=this.players[0]; this.arena={x:p.x, y:p.y, r:620};
      for (const q of this.players){ if (!q.alive){ q.alive=true; q.hp=this.maxHp*0.5; } q.x=p.x+q.i*50; q.y=p.y+60; }
      this.bg.setTexture(cr?'tile_crimson':'tile_'+C.id);
      this.parts=[this.mkPart(0)]; this.atkI=0; this.atkT=3; this.gimT=C.gimmick==='split'?20:C.gimmick==='flip'?15:2; this.orbs=[]; this.spiralT=0;
      Sfx.play('roar'); this.cam.shake(1200,0.012); Sfx.music(true, -5);
      this.H.strike(cr);
    }
    mkPart(i){ const a=this.arena, e=this.spawnEnemy({tex:'boss',hp:1e12,speed:0,dmg:25,xp:0,r:100,scale:0.85}, a.x, a.y-260, 'colossus', this.colTint); e.ph=i*Math.PI; return e; }
    strikeLogic(dt){
      const C=this.cfg.colossus, a=this.arena, p=this.alivePlayer(); if(!p) return;
      this.strikeT-=dt;
      this.fxLow.lineStyle(6,this.colTint,0.6).strokeCircle(a.x,a.y,a.r);
      // move the Colossus parts
      const split=this.parts.length>1;
      this.parts.forEach((e,i)=>{ if(!e.alive) return; e.t+=dt;
        const ox=split?Math.cos(e.t*0.8+e.ph)*260:Math.sin(e.t*0.5)*160, oy=split?Math.sin(e.t*0.8+e.ph)*180-60:-210+Math.sin(e.t*0.9)*40;
        e.x=a.x+ox; e.y=a.y+oy; e.spr.setPosition(e.x,e.y).setScale((split?0.6:0.85)*(1+Math.sin(e.t*4)*0.02)); e.r=split?70:100;
        e.shield=this.orbs.some(o=>o.alive);
        if (e.shield) this.fx.lineStyle(5,0x8fe3ff,0.7+Math.sin(this.T*8)*0.2).strokeCircle(e.x,e.y,e.r+18);
        for (const q of this.players) if (q.alive && (q.x-e.x)**2+(q.y-e.y)**2<(e.r+14)**2) this.hurtPlayer(q,25); });
      // shield orbs orbit the Colossus
      this.orbs.forEach((o,i)=>{ if(!o.alive) return; const b=this.parts[0]; o.t+=dt; const an=o.t*1.2+i*TAU/this.orbs.length; o.x=b.x+Math.cos(an)*190; o.y=b.y+Math.sin(an)*190; o.spr.setPosition(o.x,o.y); this.bar(o); });
      // gimmicks
      if ((this.gimT-=dt)<=0){
        if (C.gimmick==='shield'){ this.gimT=26; this.orbs=[]; for (let i=0;i<4;i++){ const o=this.spawnEnemy({tex:'orb',hp:700,speed:0,dmg:15,xp:2,r:18,scale:1.6},a.x,a.y,'orb',0x8fe3ff); if(o){o.t=0; this.orbs.push(o);} } this.H.toast('SHIELD UP! Kill the orbs!'); }
        else if (C.gimmick==='split'){ if (this.parts.length===1){ this.parts.push(this.mkPart(1)); this.gimT=15; this.H.toast('SPLITZILLA SPLITS!'); this.cam.shake(400,0.01); }
          else { const b=this.parts.pop(); this.freeE(b); this.gimT=18; this.H.toast('It merged back together!'); } }
        else if (C.gimmick==='flip'){ this.flipped=!this.flipped; this.gimT=this.flipped?6:14; this.tweens.add({targets:this.cam, rotation:this.flipped?Math.PI:0, duration:600, ease:'Cubic.easeInOut'}); if (this.flipped) this.H.toast('FLIP!'); }
        else if (C.gimmick==='hell'){ this.gimT=0.12; const b=this.parts[0]; this.spiralT+=0.5; for (let k=0;k<3;k++) this.ebullet(b.x,b.y,this.spiralT+k*TAU/3,150,10,0x3bffea); }
      }
      // attacks
      if ((this.atkT-=dt)<=0){
        const atk=C.attacks[this.atkI++%C.attacks.length]; this.atkT=(this.crimson?1.6:2.4); const b=pick(this.parts.filter(e=>e.alive));
        if (atk==='ring'){ const n=this.lite?16:24; for (let i=0;i<n;i++) this.ebullet(b.x,b.y,i/n*TAU+Math.random(),170,14,0xff4a8a); }
        else if (atk==='spiral'){ this.spiralQ=1.6; }
        else if (atk==='slam'){ for (const q of this.players) if (q.alive) for (let i=0;i<3;i++) this.teles.push({x:q.x+rnd(-90,90)*(i>0),y:q.y+rnd(-90,90)*(i>0),r:80,t:1.1,col:0xff3b3b,dmg:30}); }
        else if (atk==='summon'){ for (let i=0;i<8;i++){ const an=i/8*TAU; this.spawnEnemy(ENEMY.walker,b.x+Math.cos(an)*140,b.y+Math.sin(an)*140,'chase',this.colTint); } }
      }
      if (this.spiralQ>0){ this.spiralQ-=dt; this.spiralA=(this.spiralA||0)+dt*5; if ((this.T*12|0)!==(this.lastSp|0)){ this.lastSp=this.T*12; const b=this.parts[0]; for (let k=0;k<4;k++) this.ebullet(b.x,b.y,this.spiralA+k*TAU/4,190,12,0xffd23f); } }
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
      else if (z==='grave' && (h.t-=dt)<=0){ h.t=6; const a=Math.random()*TAU; for (let i=0;i<4;i++){ const e=this.spawnEnemy(ENEMY.walker,p.x+Math.cos(a)*150+rnd(-50,50),p.y+Math.sin(a)*150+rnd(-50,50),'chase',0x9fff7a); if(e){ e.rise=0.8; this.burst(e.x,e.y,0x5a4a2a,4);} } }
      this.updateTeles(dt);
    }
    updateTeles(dt){
      this.teles=this.teles.filter(t=>{
        if (t.once){ this.fxLow.lineStyle(3,t.col,0.6).strokeCircle(t.x,t.y,t.r); return false; }
        t.t-=dt; const f=Math.max(0,1-t.t/1.1);
        this.fxLow.fillStyle(t.col,0.12+f*0.2).fillCircle(t.x,t.y,t.r*f).lineStyle(3,t.col,0.8).strokeCircle(t.x,t.y,t.r);
        if (t.t<=0){ if (t.dmg) for (const q of this.players) if (q.alive && (q.x-t.x)**2+(q.y-t.y)**2<t.r*t.r) this.hurtPlayer(q,t.dmg);
          if (t.edmg) this.near(t.x,t.y,t.r,e=>{ if (e.beh!=='boss') this.hurt(e,t.edmg,0,0,true); });
          if (t.dmg){ this.burst(t.x,t.y,t.col,this.lite?3:8); this.ring(t.x,t.y,t.r,t.col); } return false; }
        return true; });
    }

    /* ---------- juice ---------- */
    part(x,y,vx,vy,col,life,sc=1){ const p=this.PT.find(o=>!o.alive); if(!p) return; Object.assign(p,{alive:true,x,y,vx,vy,life,max:life}); p.spr.setPosition(x,y).setVisible(true).setTint(col).setScale(sc).setAlpha(1); }
    burst(x,y,col,n){ for (let i=0;i<n;i++){ const a=Math.random()*TAU, s=rnd(60,260); this.part(x,y,Math.cos(a)*s,Math.sin(a)*s,col,rnd(0.25,0.55),rnd(0.8,1.8)); } }
    ring(x,y,r,col){ this.rings.push({x,y,r,t:0,col}); }
    num(x,y,v,col){ const n=this.N.find(o=>!o.alive); if(!n) return; n.alive=true; n.life=0.6; n.vy=-70; n.txt.setText(v?String(v):'0').setPosition(x,y).setVisible(true).setTint(col).setScale(v>=100?1.15:0.85).setAlpha(1); }
    updateFx(dt){
      for (const p of this.PT){ if(!p.alive) continue; p.life-=dt; if (p.life<=0){ this.free(p); continue; } p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=0.9; p.vy*=0.9; p.spr.setPosition(p.x,p.y).setAlpha(p.life/p.max); }
      for (const n of this.N){ if(!n.alive) continue; n.life-=dt; if (n.life<=0){ n.alive=false; n.txt.setVisible(false); continue; } n.txt.y+=n.vy*dt; n.vy*=0.92; n.txt.setAlpha(Math.min(1,n.life*3)); }
      this.rings=this.rings.filter(r=>{ r.t+=dt*3; if (r.t>=1) return false; this.fx.lineStyle(5*(1-r.t),r.col,1-r.t).strokeCircle(r.x,r.y,r.r*(0.3+0.7*r.t)); return true; });
      this.flashes=this.flashes.filter(f=>{ f.t-=dt; if (f.t<=0) return false; let x=f.x, y=f.y-400; this.fx.lineStyle(3,f.col,1).beginPath(); this.fx.moveTo(x,y);
        for (let i=1;i<=6;i++){ x=f.x+(i<6?rnd(-25,25):0); y=f.y-400+i*400/6; this.fx.lineTo(x,y); } this.fx.strokePath(); return true; });
      if (this.boss&&this.boss.alive) this.bar(this.boss);
    }
    updateCamera(){
      const al=this.players.filter(p=>p.alive), ps=al.length?al:this.players;
      let x=0,y=0; for (const p of ps){ x+=p.x; y+=p.y; } x/=ps.length; y/=ps.length;
      if (this.phase==='strike' && this.parts[0]){ x+=(this.parts[0].x-x)*0.4; y+=(this.parts[0].y-y)*0.4; } // keep the Colossus in view
      let z=this.baseZoom;
      if (ps.length>1){ const dx=Math.abs(ps[0].x-ps[1].x)+260, dy=Math.abs(ps[0].y-ps[1].y)+260; z=Math.max(this.baseZoom*0.55, Math.min(z, this.scale.width/dx, this.scale.height/dy)); }
      this.cam.setZoom(z); this.cam.centerOn(x,y);
      const v=this.cam.worldView, pad=400, bw=Math.ceil((v.width+pad*2)/128)*128+256, bh=Math.ceil((v.height+pad*2)/128)*128+256;
      this.bg.setPosition(Math.floor((x-v.width/2-pad)/128)*128, Math.floor((y-v.height/2-pad)/128)*128); if (this.bg.width!==bw||this.bg.height!==bh) this.bg.setSize(bw,bh);
    }
    hudState(){
      const p=this.players[0];
      return {hp:p.hp, max:this.maxHp, hp2:this.players[1]?.hp, xp:this.xp, need:this.need, level:this.level, kills:this.kills, T:this.T, zi:this.zi,
        zone:this.zone?.name, phase:this.phase, zoneLeft:Math.max(0,150-this.zoneT), strikeLeft:this.strikeT, colDmg:Math.round(this.colDmg*this.colMult), coins:this.coins,
        boss:this.boss&&this.boss.alive?{name:this.boss.name, f:this.boss.hp/this.boss.max}:null,
        weapons:this.weapons.map(w=>({icon:w.def.icon, lvl:w.lvl, evo:w.evo})), passives:Object.entries(this.passives).map(([k,l])=>({icon:PASSIVES[k].icon,lvl:l}))};
    }
    end(win){
      if (this.over) return; this.over=true; Sfx.music(false);
      if (win && this.crimson) this.found.push('c:crimson');
      const res={win, char:this.cfg.char, kills:this.kills, level:this.level, time:this.T, dealt:Math.round(this.dealt), coins:this.coins,
        colDmg:Math.min(RUN_DMG_CAP, Math.round(this.colDmg*this.colMult)), reachedStrike:this.phase==='strike', found:this.found, crimson:this.crimson,
        weapons:this.weapons.map(w=>w.evoName||w.def.name)};
      this.cam.setRotation(0);
      this.time.delayedCall(win?600:900, ()=>this.H.end(res));
      this.H.banner(win?'STRIKE COMPLETE!':'YOU DIED', win?'':'');
    }
  }

  api.boot = () => new Promise(res => { ready=res;
    game = new Phaser.Game({type:Phaser.AUTO, parent:'stage', backgroundColor:'#0a0508', banner:false,
      scale:{mode:Phaser.Scale.RESIZE, width:innerWidth, height:innerHeight}, render:{antialias:true, powerPreference:'high-performance'},
      input:{mouse:false, touch:false, keyboard:true}, scene:[Boot, Run]}); });
  api.start = cfg => { game.scene.stop('run'); game.scene.start('run', cfg); };
  api.tex = k => game.textures.get(k).getSourceImage();
  api.stop = () => { game.scene.stop('run'); Sfx.music(false); };
  api.pause = on => { const s=api.scene; if (s && !s.over) s.paused = on; };
  api.choose = c => api.scene && api.scene.choose(c);
  return api;
})();
