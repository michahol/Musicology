/* Musicology sound: a Rhodes suitcase electric piano.
   FM synthesis (sine carrier + 1:1 modulator for the "bark"), a short tine partial for the bell attack,
   soft valve-style drive, a warm low-pass, the suitcase's stereo auto-pan tremolo and a small room. */
const AUD={c:null,bus:null,dry:null,trem:null,depth:null,sus:false,held:new Map(),pend:new Set()};
function actx(){
 if(!AUD.c){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;const c=new C();AUD.c=c;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.2;comp.connect(c.destination);
  const master=c.createGain();master.gain.value=.85;master.connect(comp);AUD.dry=comp;
  const bus=c.createGain();AUD.bus=bus;
  const sh=c.createWaveShaper(),n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=Math.tanh(1.8*x)/Math.tanh(1.8)}sh.curve=cv;sh.oversample='2x';
  const tone=c.createBiquadFilter();tone.type='lowpass';tone.frequency.value=4800;tone.Q.value=.5;
  const body=c.createBiquadFilter();body.type='peaking';body.frequency.value=260;body.gain.value=3;body.Q.value=.8;
  bus.connect(sh);sh.connect(body);body.connect(tone);
  const lfo=c.createOscillator();lfo.type='sine';lfo.frequency.value=4.8;const depth=c.createGain();lfo.connect(depth);lfo.start();AUD.depth=depth;
  let trem;
  if(c.createStereoPanner){trem=c.createStereoPanner();depth.gain.value=.6;depth.connect(trem.pan)}
  else{trem=c.createGain();trem.gain.value=.8;depth.gain.value=.2;depth.connect(trem.gain)}
  AUD.trem=trem;AUD.stereo=!!c.createStereoPanner;tone.connect(trem);trem.connect(master);
  const conv=c.createConvolver(),len=Math.floor(c.sampleRate*1.3),ir=c.createBuffer(2,len,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
  conv.buffer=ir;const wet=c.createGain();wet.gain.value=.14;trem.connect(conv);conv.connect(wet);wet.connect(comp);
  const clean=c.createGain();clean.gain.value=.9;clean.connect(master);const cs=c.createGain();cs.gain.value=.8;clean.connect(cs);cs.connect(conv);AUD.clean=clean;
  setTrem(AUD.tremOn!==false)}
 if(AUD.c.state==='suspended')AUD.c.resume();return AUD.c}
function setTrem(on){AUD.tremOn=on;if(AUD.depth)AUD.depth.gain.value=on?(AUD.stereo?.6:.2):0}
AUD.inst='rhodes';
function setInst(k){AUD.inst=k}
function epOn(m,vel=.75,t,dur,lvl=1){const k=AUD.inst;if(k==='piano')return pnOn(m,vel,t,dur,lvl);if(k==='organ')return orgOn(m,vel,t,dur,lvl);if(k==='strings')return strOn(m,vel,t,dur,lvl);if(k==='guitar')return gtOn(m,vel,t,dur,lvl);return rhOn(m,vel,t,dur,lvl)}
function rhOn(m,vel=.75,t,dur,lvl=1){
 const c=actx();if(!c)return null;t=t??c.currentTime;const f=440*2**((m-69)/12);vel=Math.max(.15,Math.min(1,vel));
 const car=c.createOscillator(),mod=c.createOscillator(),mg=c.createGain(),tine=c.createOscillator(),tg=c.createGain(),vg=c.createGain();
 car.type=mod.type=tine.type='sine';car.frequency.value=f;mod.frequency.value=f;
 const hiCut=m>84?.45:m>72?.75:1;
 mg.gain.setValueAtTime(f*(.7+vel*2.6)*hiCut,t);mg.gain.setTargetAtTime(f*(.18+vel*.25)*hiCut,t,.08+.25*(1-vel));
 mod.connect(mg);mg.connect(car.frequency);
 tine.frequency.value=Math.min(f*7.1,11000);tg.gain.setValueAtTime(.05*vel,t);tg.gain.setTargetAtTime(0,t,.03);
 const amp=.3*vel*lvl,tc=Math.max(.55,Math.min(3,2.4-(m-52)*.032));
 vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(amp,t+.004);vg.gain.setTargetAtTime(0,t+.004,tc);
 if(dur!=null)vg.gain.setTargetAtTime(0,t+dur,.11);
 car.connect(vg);tine.connect(tg);tg.connect(vg);vg.connect(AUD.bus);
 const end=t+(dur!=null?dur+.9:9);[car,mod,tine].forEach(o=>{o.start(t);o.stop(end)});
 return{vg,os:[car,mod,tine]}}
function epOff(h){if(!h||!AUD.c)return;const c=AUD.c,now=c.currentTime,g=h.vg.gain,v=g.value;g.cancelScheduledValues(now);g.setValueAtTime(v,now);g.setTargetAtTime(0,now,.07);h.os.forEach(o=>{try{o.stop(now+.6)}catch(e){}})}
/* held-note API for the playable piano (sustain-aware) */
function keyDown(m,vel){const h=epOn(m,vel);if(!h)return;const old=AUD.held.get(m);if(old)epOff(old);AUD.held.set(m,h);AUD.pend.delete(m)}
function keyUp(m){if(AUD.sus){AUD.pend.add(m);return}const h=AUD.held.get(m);if(h){epOff(h);AUD.held.delete(m)}}
function setSus(on){AUD.sus=on;if(!on){AUD.pend.forEach(m=>{const h=AUD.held.get(m);if(h){epOff(h);AUD.held.delete(m)}});AUD.pend.clear()}}
/* sequences: items are a midi number, an array (chord) or null (rest) */
function play(seq,gap=.6,dur=1.2){try{const c=actx();if(!c)return;let t=c.currentTime+.06;for(const it of seq){if(it!=null){const a=Array.isArray(it)?it:[it];a.forEach(m=>epOn(m,.7,t,Array.isArray(it)?dur+.5:dur,1/Math.sqrt(a.length)))}t+=Array.isArray(it)?gap*1.5:gap}}catch(e){}}
function click(t,hi){const c=AUD.c,o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=hi===2?950:hi?1900:1300;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(hi===2?.05:.12,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.045);o.connect(g);g.connect(AUD.dry);o.start(t);o.stop(t+.06)}
function playRhythm(durs,bpm=88,m=72){try{const c=actx();if(!c)return;const b=60/bpm;let t=c.currentTime+.08;for(let i=0;i<4;i++)click(t+i*b,i===0);t+=4*b;for(const d of durs){if(d>0)epOn(m,.75,t,Math.min(d*b*.9,1.2));t+=Math.abs(d)*b}}catch(e){}}

/* ---- other instruments (all return {vg, os} like the Rhodes) ---- */
const hz=m=>440*2**((m-69)/12);
function envOut(c,t,amp,att,tc,dur,rel,sustain){const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+att);if(sustain==null)g.gain.setTargetAtTime(0,t+att,tc);else g.gain.setTargetAtTime(amp*sustain,t+att,tc);if(dur!=null)g.gain.setTargetAtTime(0,t+dur,rel);g.connect(AUD.clean);return g}
function pnOn(m,vel=.75,t,dur,lvl=1){const c=actx();if(!c)return null;t=t??c.currentTime;const f=hz(m);vel=Math.max(.15,Math.min(1,vel));const base=Math.max(.5,3-(m-40)*.035),vg=envOut(c,t,.26*vel*lvl,.003,base,dur,.12),os=[];
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(12000,f*(4+8*vel)),t);lp.frequency.setTargetAtTime(f*2.5,t,base*.5);lp.connect(vg);
 for(let n=1;n<=8;n++){const fr=f*n*Math.sqrt(1+.0004*n*n);if(fr>12000)break;const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=fr;g.gain.setValueAtTime(1/Math.pow(n,1.25),t);g.gain.setTargetAtTime(0,t,base/(1+.45*(n-1)));o.connect(g);g.connect(lp);os.push(o)}
 const end=t+(dur!=null?dur+.8:9);os.forEach(o=>{o.start(t);o.stop(end)});return{vg,os}}
function orgOn(m,vel=.75,t,dur,lvl=1){const c=actx();if(!c)return null;t=t??c.currentTime;const f=hz(m),vg=envOut(c,t,.13*lvl,.012,.05,dur,.06,1),os=[];
 [[1,1],[2,.65],[3,.4],[4,.3],[6,.15],[8,.12]].forEach(([h,a])=>{if(f*h>11000)return;const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*h;g.gain.value=a;o.connect(g);g.connect(vg);os.push(o)});
 const end=t+(dur!=null?dur+.5:30);os.forEach(o=>{o.start(t);o.stop(end)});return{vg,os}}
function strOn(m,vel=.75,t,dur,lvl=1){const c=actx();if(!c)return null;t=t??c.currentTime;const f=hz(m),vg=envOut(c,t,.11*lvl*(.6+.4*vel),.22,.4,dur,.35,.85),os=[];
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(4500,f*5);lp.Q.value=.7;lp.connect(vg);const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=5.2;lg.gain.value=5;lfo.connect(lg);os.push(lfo);
 [-7,0,7].forEach(d=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;lg.connect(o.detune);const g=c.createGain();g.gain.value=.33;o.connect(g);g.connect(lp);os.push(o)});
 const end=t+(dur!=null?dur+.9:30);os.forEach(o=>{o.start(t);o.stop(end)});return{vg,os}}
const KS={};
function ksBuf(c,m){if(KS[m])return KS[m];const sr=c.sampleRate,f=hz(m),N=Math.max(2,Math.round(sr/f)),len=Math.floor(sr*2.4),b=c.createBuffer(1,len,sr),d=b.getChannelData(0);let p=0;
 for(let i=0;i<N;i++){p=p*.55+(Math.random()*2-1)*.45;d[i]=p}const k=m>72?.993:.997;for(let i=N;i<len;i++)d[i]=k*.5*(d[i-N]+d[i-N-1>=0?i-N-1:0]);return KS[m]=b}
function gtOn(m,vel=.75,t,dur,lvl=1){const c=actx();if(!c)return null;t=t??c.currentTime;const s=c.createBufferSource();s.buffer=ksBuf(c,m);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(9000,hz(m)*(6+6*vel));
 const vg=c.createGain();vg.gain.setValueAtTime(.55*vel*lvl,t);if(dur!=null)vg.gain.setTargetAtTime(0,t+dur+.3,.15);s.connect(lp);lp.connect(vg);vg.connect(AUD.clean);s.start(t);s.stop(t+2.4);return{vg,os:[s]}}

/* ---- drone ---- */
let DRONE=null;
function droneOn(m){droneOff();const c=actx();if(!c)return;const f=hz(m),g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(.09,c.currentTime+.6);lp.connect(g);g.connect(AUD.clean);
 const os=[[f/2,'sawtooth',.25],[f,'sine',.8],[f*1.5,'sine',.25],[f,'sawtooth',.12]].map(([fr,ty,a],i)=>{const o=c.createOscillator(),og=c.createGain();o.type=ty;o.frequency.value=fr;o.detune.value=i===3?6:0;og.gain.value=a;o.connect(og);og.connect(lp);o.start();return o});DRONE={g,os}}
function droneOff(){if(!DRONE||!AUD.c)return;const c=AUD.c,d=DRONE;d.g.gain.setTargetAtTime(0,c.currentTime,.15);d.os.forEach(o=>{try{o.stop(c.currentTime+1)}catch(e){}});DRONE=null}

/* ---- metronome (look-ahead scheduler) ---- */
const METRO={bpm:90,top:4,bot:4,sub:1,on:false,next:0,step:0,timer:null,onTick:null};
function metroGroups(){const c=[6,9,12].includes(METRO.top)&&METRO.bot===8;return c?{beats:METRO.top/3,per:3}:{beats:METRO.top,per:METRO.sub}}
function metroStart(){const c=actx();if(!c)return;METRO.on=true;METRO.step=0;METRO.next=c.currentTime+.08;clearInterval(METRO.timer);METRO.timer=setInterval(()=>{const g=metroGroups(),beatLen=60/METRO.bpm,dt=beatLen/g.per;
 while(METRO.next<c.currentTime+.12){const k=METRO.step%(g.beats*g.per),beat=Math.floor(k/g.per),isB=k%g.per===0;click(METRO.next,isB?(beat===0?1:0):2);if(METRO.onTick){const at=METRO.next,bb=beat,ib=isB;setTimeout(()=>METRO.onTick(bb,ib),Math.max(0,(at-c.currentTime)*1000))}METRO.next+=dt;METRO.step++}},25)}
function metroStop(){METRO.on=false;clearInterval(METRO.timer)}
