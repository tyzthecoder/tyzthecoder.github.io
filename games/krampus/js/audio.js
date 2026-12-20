'use strict';
// ================= settings =================
const SET={music:.6,sfx:.8,shake:1,gore:'on',nums:true,scare:'full',q:'auto',fps:false};
// graphics quality: QL 0=low 1=medium 2=high. Q holds the limits for the current level
let QL=2;const QT=[{trail:0,pc:40,parts:260,glow:45,halves:20,nums:10,flakes:.4,stars:0,rift:7,fire:1,shadow:false},{trail:1,pc:90,parts:520,glow:100,halves:50,nums:18,flakes:.7,stars:60,rift:4,fire:2,shadow:true},{trail:4,pc:140,parts:800,glow:160,halves:90,nums:26,flakes:1,stars:120,rift:3,fire:3,shadow:true}];let Q=QT[2];
function applyQ(){QL=SET.q==='low'?0:SET.q==='med'?1:SET.q==='high'?2:QL;Q=QT[QL]}
try{const o=JSON.parse(localStorage.getItem('kr_set')||'null');if(o&&typeof o==='object')for(const k in SET)if(typeof o[k]===typeof SET[k])SET[k]=o[k];else if(localStorage.getItem('kr_scare'))SET.scare=localStorage.getItem('kr_scare')}catch(_){}
if(matchMedia('(prefers-reduced-motion:reduce)').matches&&!localStorage.getItem('kr_set'))SET.scare='mild';
function saveSet(){try{localStorage.setItem('kr_set',JSON.stringify(SET))}catch(_){}applyVol()}

// ================= audio =================
let AC=null,MG=null,MUSG=null,SFXG=null,OUT=null,NB=null,PR=1,nextNote=0,noteI=0;
function applyVol(){if(!AC)return;MUSG.gain.value=SET.music*.9;SFXG.gain.value=SET.sfx}
function audioInit(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=.5;MG.connect(AC.destination);
  MUSG=AC.createGain();SFXG=AC.createGain();MUSG.connect(MG);SFXG.connect(MG);applyVol();OUT=SFXG;
  NB=AC.createBuffer(1,AC.sampleRate*.5|0,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;nextNote=AC.currentTime+.1}catch(e){AC=null}}
function env(g,t,a,d,v){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function osc(type,f,t,d,v,f2){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f*PR,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2*PR,t+d);env(g,t,.005,d,v);o.connect(g);g.connect(OUT);o.start(t);o.stop(t+d+.05)}
function nzp(t,d,v,fc,q,pan){const s=AC.createBufferSource();s.buffer=NB;s.playbackRate.value=.7+Math.random()*.6;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(fc,t);f.frequency.linearRampToValueAtTime(fc*(.6+Math.random()*.8),t+d);f.Q.value=q;const g=AC.createGain();env(g,t,d*.4,d*.6,v);let n=g;if(AC.createStereoPanner){const P=AC.createStereoPanner();P.pan.value=pan;g.connect(P);n=P}s.connect(f);f.connect(g);n.connect(OUT);s.start(t);s.stop(t+d+.05)}
function nz(t,d,v,fc,q,type){const s=AC.createBufferSource();s.buffer=NB;s.playbackRate.value=PR;const f=AC.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=fc*PR;f.Q.value=q||1;const g=AC.createGain();env(g,t,.003,d,v);s.connect(f);f.connect(g);g.connect(OUT);s.start(t);s.stop(t+d+.05)}
function voice(t,f0,f1,dur,form,v){const o=AC.createOscillator(),bp=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+dur);bp.type='bandpass';bp.frequency.value=form;bp.Q.value=4;env(g,t,.03,dur,v);o.connect(bp);bp.connect(g);g.connect(OUT);o.start(t);o.stop(t+dur+.1)}
const sLast={};const sGap={splat:.09,gem:.05,hit:.05,lash:.08,throw:.1,boom:.12,hurt:.1,clack:.08,shard:.12,coin:.06,hover:.05,strike:.08,shatter:.08,fuse:.15,tick:.03};let sWin=0,sCount=0;const sPrio={lvl:1,hurt:1,big:1,laugh:1,roar:1,siren:1,win:1,lose:1,evolve:1,chest:1,ach:1,toll:1,growl:1,heart:1,drone:1,whisper:1,giggle:1,sting:1,static:1,land:1,click:1,pick:1};
function sfx(n){if(!AC||SET.sfx<=0)return;const t=AC.currentTime;if(sLast[n]&&t-sLast[n]<(sGap[n]||.02))return;if(t-sWin>.1){sWin=t;sCount=0}if(!sPrio[n]&&++sCount>4)return;sLast[n]=t;OUT=SFXG;PR=1+(Math.random()-.5)*.09;
  switch(n){
  case'lash':nz(t,.12,.2,2600,.8,'highpass');osc('square',900,t,.06,.02,300);for(let i=0;i<3;i++)osc('triangle',2600+Math.random()*900,t+.02+i*.03,.04,.015);break;
  case'clack':osc('square',2100,t,.03,.05,900);nz(t,.05,.12,4200,3);osc('triangle',1300,t,.06,.03);break;
  case'splat':nz(t,.16,.28,500,.7,'lowpass');osc('sine',150,t,.12,.16,45);nz(t+.02,.1,.12,1400,2);break;
  case'hurt':osc('sawtooth',240,t,.18,.1,70);nz(t,.1,.1,900,1);break;
  case'lvl':[523,659,784,1046,1318].forEach((f,i)=>osc('square',f,t+i*.06,.14,.05));osc('sine',1046,t+.3,.5,.05);break;
  case'throw':nz(t,.06,.07,3200,1);break;
  case'shard':for(let i=0;i<3;i++)osc('triangle',2800+i*500,t+i*.015,.05,.02,4000);break;
  case'boom':nz(t,.4,.33,300,.5,'lowpass');osc('sine',90,t,.35,.26,30);break;
  case'bell':[1318,1760,2637].forEach((f,i)=>osc('triangle',f,t,.6-i*.15,.045));break;
  case'sack':osc('sawtooth',80,t,.5,.06,40);nz(t,.5,.07,600,2);break;
  case'slam':nz(t,.25,.3,200,.6,'lowpass');osc('square',70,t,.2,.12,40);break;
  case'boss':osc('square',110,t,.25,.07,55);break;
  case'dash':nz(t,.3,.18,800,.6);break;
  case'pick':osc('square',660,t,.08,.05,990);osc('square',990,t+.08,.1,.05);break;
  case'coin':osc('square',1320,t,.05,.035);osc('square',1980,t+.05,.09,.035);break;
  case'hover':osc('square',1400,t,.02,.012);break;
  case'click':osc('square',700,t,.04,.04,500);nz(t,.03,.05,3000,2);break;
  case'mark':osc('square',300,t,.15,.04,600);nz(t,.15,.05,2000,4);break;
  case'strike':nz(t,.25,.22,5000,.5,'highpass');osc('sawtooth',180,t,.2,.08,60);break;
  case'shatter':for(let i=0;i<5;i++)osc('triangle',2500+Math.random()*2500,t+i*.02,.05,.025);nz(t,.15,.1,5000,1,'highpass');break;
  case'fuse':nz(t,.5,.05,6000,6);break;
  case'snort':nz(t,.25,.14,400,2);osc('sawtooth',90,t,.2,.05,60);break;
  case'freeze':[2093,1568,1318,1046].forEach((f,i)=>osc('triangle',f,t+i*.07,.4,.04));nz(t,.6,.06,7000,3);break;
  case'spear':nz(t,.2,.12,2500,2);osc('sawtooth',600,t,.15,.04,200);break;
  case'wind':nzp(t,2.5,.12,400,1.5,0);nzp(t+.6,2,.1,700,2,-.5);break;
  case'siren':for(let i=0;i<3;i++){osc('sawtooth',440,t+i*.5,.25,.06,660);osc('sawtooth',660,t+i*.5+.25,.25,.06,440)}break;
  case'roar':osc('sawtooth',120,t,1,.14,45);osc('square',80,t,.9,.08,35);nz(t,1,.16,300,1,'lowpass');break;
  case'laugh':PR=1;for(let i=0;i<3;i++){voice(t+i*.32,130-i*8,100-i*8,.24,620,.22);nz(t+i*.32,.08,.05,1200,2)}break;
  case'win':PR=1;[392,523,659,784,1046].forEach((f,i)=>osc('square',f,t+i*.12,.3,.05));osc('triangle',523,t+.6,1.2,.06);osc('triangle',659,t+.6,1.2,.05);osc('triangle',784,t+.6,1.2,.05);break;
  case'lose':PR=1;[392,349,311,233].forEach((f,i)=>osc('triangle',f,t+i*.28,.5,.06));osc('sine',58,t+1.1,1.6,.18,40);break;
  case'growl':osc('sawtooth',70,t,.9,.14,38);osc('square',52,t+.05,.8,.06,30);nz(t,.9,.1,180,1,'lowpass');break;
  case'toll':[110,220,277,330].forEach((f,i)=>osc('sine',f,t,2.6-i*.4,.09-i*.015));break;
  case'chains':for(let i=0;i<6;i++){nz(t+i*.07,.06,.12,3500+Math.random()*2000,3);osc('triangle',2400+Math.random()*900,t+i*.07,.05,.02)}break;
  case'whisper':{const pan=Math.random()*2-1;for(let i=0;i<7;i++)nzp(t+i*.13+Math.random()*.05,.16+Math.random()*.12,.05,1800+Math.random()*2200,9,pan)}break;
  case'giggle':{const pan=Math.random()*1.6-.8;for(let i=0;i<4;i++){const o=AC.createOscillator(),g=AC.createGain(),tt=t+i*.11;o.type='sine';o.frequency.setValueAtTime(1100-i*90,tt);o.frequency.exponentialRampToValueAtTime(780-i*80,tt+.09);env(g,tt,.01,.08,.022);let nn=g;if(AC.createStereoPanner){const P=AC.createStereoPanner();P.pan.value=pan;g.connect(P);nn=P}o.connect(g);nn.connect(OUT);o.start(tt);o.stop(tt+.15)}}break;
  case'drone':osc('sawtooth',55,t,2.8,.05);osc('sawtooth',58.3,t,2.8,.05);osc('sine',41,t,2.8,.12);[110,138.6].forEach(f=>osc('sine',f,t+.2,2.4,.03));break;
  case'static':nz(t,.35,.09,5000,.5,'highpass');break;
  case'sting':nz(t,.5,.25,2500,.6,'highpass');osc('sawtooth',500,t,.35,.08,1900);osc('square',700,t,.35,.05,2300);break;
  case'heart':osc('sine',62,t,.12,.28,40);osc('sine',56,t+.17,.12,.2,38);break;
  case'tick':osc('square',1500+Math.random()*500,t,.025,.03);break;
  case'chest':nz(t,.5,.33,600,.6,'lowpass');[523,659,784,1046,1318,1568].forEach((f,i)=>osc('square',f,t+.05+i*.05,.18,.045));break;
  case'land':osc('square',880,t,.08,.05,1760);osc('triangle',1320,t+.04,.2,.045);break;
  case'evolve':osc('sawtooth',160,t,1,.08,1800);nz(t,1,.12,1200,.8);[261.6,329.6,392,523.3,659.3].forEach((f,i)=>osc('triangle',f,t+.9,1.6,.055));osc('sine',65,t+.9,1.4,.25,40);break;
  case'big':nz(t,.8,.45,200,.5,'lowpass');osc('sawtooth',60,t,.8,.18,25);break;
  case'ach':[784,988,1175,1568].forEach((f,i)=>osc('square',f,t+i*.07,.16,.04));break;
  }}
function gemDing(n){if(!AC||SET.sfx<=0)return;const t=AC.currentTime;if(sLast.gem&&t-sLast.gem<.06)return;sLast.gem=t;OUT=SFXG;PR=1;const f=1050*Math.pow(1.0595,Math.min(n,24));osc('square',f,t,.05,.026,f*1.5);osc('sine',f*2,t,.08,.012)}
// music: creepy Carol of the Bells ostinato that thickens with dread, plus a separate boss track
setInterval(()=>{if(!AC||!G||G.demo)return;if(AC.state==='suspended')return;const b=G.boss&&!G.boss.dead?G.boss:null,D=G.D||0,ph=b?b.phase:0,tempo=b?(ph===3?.125:ph===2?.14:.155):.21*(1+D*.25);
  if(nextNote<AC.currentTime)nextNote=AC.currentTime+.05;OUT=MUSG;PR=1;
  while(nextNote<AC.currentTime+.3){const st=noteI%6,bar=(noteI/6|0)%4,MS=(typeof STG!=='undefined'&&STG.mus)||null,pat=MS?MS.pat:[466.16,0,440,466.16,392,0],f=pat[st];
    const quiet=SET.music<=0||G.mode!=='play'||G.stare>0||G.warnT>0||(b&&b.st==='enter');
    if(!quiet){
      if(!b){if(f){const dt2=1+(Math.random()-.5)*D*.05;osc('triangle',f*dt2,nextNote,tempo*1.5,.045*(1-D*.3));if(D>.25)osc('sine',f*2*dt2*1.006,nextNote,tempo*2,.012*D)}
        if(st===0){osc(MS?MS.wave:'square',MS?MS.bass[bar]:[98,87.31,77.78,73.42][bar],nextNote,tempo*5,.03);if(D>.55)osc('sawtooth',[49,43.65,38.89,36.71][bar],nextNote,tempo*5,.025)}
        if(D>.3)nz(nextNote,.03,.02+D*.02,8000,1,'highpass');
        if(D>.55&&st%3===0)nz(nextNote,.12,.035,6500,6)}
      else{const arp=[[233.08,277.18,349.23],[220,261.63,329.63],[196,233.08,293.66],[185,220,277.18]][bar],nf=arp[st%3]*(st>=3?2:1);
        osc('square',nf,nextNote,tempo*.9,.028);if(f)osc('triangle',f*2,nextNote,tempo*1.3,.03);
        osc('sine',st%3===0?70:55,nextNote,.12,.22,35);if(st%3===1)nz(nextNote,.08,.06,1800,.8);nz(nextNote,.025,.025,9000,1,'highpass');
        if(st===0)osc('sawtooth',[58.27,55,49,46.25][bar],nextNote,tempo*5.5,.05);
        if(ph===3&&st%2===0)osc('square',nf*2,nextNote,.05,.015)}}
    else if(G.warnT>0&&st===0)osc('sine',41,nextNote,tempo*5,.1);
    nextNote+=tempo;noteI++}OUT=SFXG},100);
