/* Tiny synth: all sounds are made in code, nothing to download.
   Browsers only allow audio after the first tap/click, so it starts muted until then. */
const Sfx = (() => {
  let ctx=null, sfxGain, musGain, vol={sfx:0.6, music:0.4}, last={}, musTimer=null, step=0, key=0;
  function start(){
    if (ctx) { if (ctx.state==='suspended') ctx.resume(); return; }
    try { ctx = new (window.AudioContext||window.webkitAudioContext)(); } catch { return; }
    sfxGain = ctx.createGain(); musGain = ctx.createGain();
    sfxGain.connect(ctx.destination); musGain.connect(ctx.destination); setVol(vol);
  }
  ['pointerdown','keydown','touchend'].forEach(e => addEventListener(e, start, {capture:true}));
  function setVol(v){ vol={...vol,...v}; if (ctx){ sfxGain.gain.value=vol.sfx*0.5; musGain.gain.value=vol.music*0.25; } }
  function tone(f, dur, type='square', g=0.3, slide=0, out=sfxGain, at=0){
    const t=ctx.currentTime+at, o=ctx.createOscillator(), a=ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(f,t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide), t+dur);
    a.gain.setValueAtTime(g,t); a.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(a).connect(out); o.start(t); o.stop(t+dur+0.02);
  }
  function noise(dur, g=0.3){
    const t=ctx.currentTime, b=ctx.createBuffer(1, ctx.sampleRate*dur, ctx.sampleRate), d=b.getChannelData(0);
    for (let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length);
    const s=ctx.createBufferSource(), a=ctx.createGain(); s.buffer=b; a.gain.value=g; s.connect(a).connect(sfxGain); s.start(t);
  }
  const S = {
    shoot:()=>tone(880,0.05,'square',0.05,0.5), hit:()=>tone(220,0.06,'square',0.08,0.5),
    kill:()=>tone(520,0.08,'triangle',0.12,2), gem:(p=0)=>tone(900+p*40,0.06,'sine',0.1,1.3),
    hurt:()=>{tone(160,0.2,'sawtooth',0.25,0.4);}, boom:()=>noise(0.35,0.4),
    level:()=>[523,659,784,1046].forEach((f,i)=>tone(f,0.15,'square',0.12,1,sfxGain,i*0.07)),
    chest:()=>[392,523,659,784,1046,1318].forEach((f,i)=>tone(f,0.2,'triangle',0.15,1,sfxGain,i*0.08)),
    roar:()=>{tone(90,1.2,'sawtooth',0.4,0.4); noise(0.8,0.3);}, click:()=>tone(660,0.04,'square',0.08),
    secret:()=>[1046,784,1318,988,1568].forEach((f,i)=>tone(f,0.25,'sine',0.15,1,sfxGain,i*0.12)),
    zap:()=>tone(1400,0.1,'sawtooth',0.08,0.2),
  };
  function play(name, ...a){
    if (!ctx || ctx.state!=='running' || vol.sfx<=0) return;
    const now=performance.now(); if (now-(last[name]||0) < 45) return; last[name]=now; // don't spam the same sound
    S[name] && S[name](...a);
  }
  /* music: simple bass + arpeggio loop, a different key per zone */
  const SCALE=[0,3,5,7,10,12];
  function music(on, k=0){
    clearInterval(musTimer); musTimer=null; key=k; if (!on) return;
    musTimer=setInterval(()=>{
      if (!ctx || ctx.state!=='running' || vol.music<=0) return;
      const base=55*Math.pow(2,key/12), s=step++%16;
      if (s%4===0) tone(base*(s===8?1.5:1),0.35,'triangle',0.5,1,musGain);
      tone(base*4*Math.pow(2,SCALE[(s*3+(s>>2))%6]/12),0.12,'square',0.12,1,musGain);
    }, 140);
  }
  return {play, setVol, music, start};
})();
