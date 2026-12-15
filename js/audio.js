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
  setTrem(AUD.tremOn!==false)}
 if(AUD.c.state==='suspended')AUD.c.resume();return AUD.c}
function setTrem(on){AUD.tremOn=on;if(AUD.depth)AUD.depth.gain.value=on?(AUD.stereo?.6:.2):0}
function epOn(m,vel=.75,t,dur,lvl=1){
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
function click(t,hi){const c=AUD.c,o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=hi?1900:1300;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.045);o.connect(g);g.connect(AUD.dry);o.start(t);o.stop(t+.06)}
function playRhythm(durs,bpm=88,m=72){try{const c=actx();if(!c)return;const b=60/bpm;let t=c.currentTime+.08;for(let i=0;i<4;i++)click(t+i*b,i===0);t+=4*b;for(const d of durs){if(d>0)epOn(m,.75,t,Math.min(d*b*.9,1.2));t+=Math.abs(d)*b}}catch(e){}}
