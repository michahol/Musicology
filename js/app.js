/* Musicology app */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>s[0].toUpperCase()+s.slice(1);
const TT=Object.fromEntries(TOP.map(t=>[t.id,t]));
const AOF={};AREAS.forEach(a=>a.t.forEach(t=>AOF[t]=a));
const ORDER=AREAS.flatMap(a=>a.t);
const lvl=x=>LVN[x]||x;
const lvPills=t=>TT[t].lv.map(x=>`<span class="pill">${lvl(x)}</span>`).join(' ');

/* ---------- state ---------- */
const KEY='musicology-v1';
let S={st:{},cf:{},best:{},done:{},xp:0,days:{}};
try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.st)S=Object.assign(S,j)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const dk=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>dk(new Date());
const acc=t=>{const s=S.st[t];if(!s||!s.r||!s.r.length)return null;return s.r.reduce((a,b)=>a+b,0)/s.r.length};
const nOf=t=>S.st[t]?S.st[t].n:0;
const tr=t=>.5*(acc(t)||0)*Math.min(1,nOf(t)/10)+.25*(S.cf[t]||0)/5+.25*(S.best['t:'+t]||0)/100;
const status=t=>{const a=acc(t),n=nOf(t),c=S.cf[t]||0;if(n>=10&&a>=.85&&c>=4)return['Ready','st-r'];if((n>=5&&a<.6)||(c&&c<=2))return['Gap','st-g'];if(n||c||S.best['t:'+t]!=null)return['Building',''];return['Not started','']};
const LVL=['Beginner','Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Grade 8','Associate','Licentiate','Fellow'];
const need=i=>50*i*(i+1);
const level=()=>{let i=0;while(i<LVL.length-1&&S.xp>=need(i+1))i++;return i};
const streak=()=>{const d=new Date();if(!S.days[dk(d)])d.setDate(d.getDate()-1);let n=0;while(S.days[dk(d)]){n++;d.setDate(d.getDate()-1)}return n};
function toast(t){const e=$('#toast');e.textContent=t;e.style.opacity=1;clearTimeout(e._t);e._t=setTimeout(()=>e.style.opacity=0,2200)}
function rec(t,ok){const s=S.st[t]||(S.st[t]={c:0,n:0,r:[]});s.n++;if(ok)s.c++;s.r=(s.r||[]).concat(ok?1:0).slice(-20);const l0=level();S.xp+=ok?10:2;S.days[today()]=(S.days[today()]||0)+1;save();if(level()>l0)toast(`Level up: ${LVL[level()]}`);hdr()}
function hdr(){const v=ORDER.reduce((a,t)=>a+tr(t),0)/ORDER.length;$('#rdy').textContent=Math.round(v*100)+'%';$('#rg').style.strokeDashoffset=213.6*(1-v);$('#rg').style.opacity=Math.round(v*100)>0?1:0;
 const r=ORDER.filter(t=>status(t)[0]==='Ready').length;$('#rdl').innerHTML=`Teaching readiness<br>${r} of ${ORDER.length} topics ready`;
 const L=level(),lo=need(L),hi=need(L+1),p=L>=LVL.length-1?1:(S.xp-lo)/(hi-lo),td=S.days[today()]||0;
 $('#hchips').innerHTML=`<div class="chip"><span>Level</span><b>${LVL[L]}</b><div class="bar"><i style="width:${Math.round(p*100)}%"></i></div></div><div class="chip"><span>Streak</span><b>${streak()} day${streak()===1?'':'s'}</b></div><div class="chip"><span>Today's goal</span><b>${Math.min(td,20)} / 20</b><div class="bar"><i style="width:${Math.min(100,td*5)}%"></i></div></div><div class="chip"><span>XP</span><b>${S.xp}</b></div>`}

/* ---------- staff ---------- */
const SH=[38,35,39,36,33,37,34],FL=[34,37,33,36,32,35,31];
function fbStaff(s,w,h){const top=38,bot=78,base=s.clef==='bass'?18:30,y=d=>bot-(d-base)*5;let o=`<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Staff">`;for(let i=0;i<5;i++)o+=`<line x1="6" x2="${w-6}" y1="${top+i*10}" y2="${top+i*10}" stroke="#444"/>`;
 o+=s.clef==='bass'?`<text x="10" y="${top+27}" font-size="34" font-family="'Noto Music',serif">𝄢</text>`:`<text x="8" y="${bot+11}" font-size="60" font-family="'Noto Music',serif">𝄞</text>`;let x=50;
 if(s.key){const c=KN[s.key.replace('#','♯').replace(/b$/,'♭')]||0;(c>0?SH:FL).slice(0,Math.abs(c)).forEach(p=>{o+=`<text x="${x}" y="${y(s.clef==='bass'?p-14:p)+5}" font-size="17" text-anchor="middle">${c>0?'♯':'♭'}</text>`;x+=10})}
 const gs=s.g||[],step=(w-x-24)/Math.max(gs.length,1);gs.forEach((gr,i)=>{const cx=x+step*(i+.5);gr.forEach((n,j)=>{const d=n.o*7+n.l,yy=y(d);for(let k=base-2;k>=d;k-=2)o+=`<line x1="${cx-12}" x2="${cx+12}" y1="${y(k)}" y2="${y(k)}" stroke="#222" stroke-width="1.4"/>`;for(let k=base+10;k<=d;k+=2)o+=`<line x1="${cx-12}" x2="${cx+12}" y1="${y(k)}" y2="${y(k)}" stroke="#222" stroke-width="1.4"/>`;o+=`<ellipse cx="${cx}" cy="${yy}" rx="7" ry="4.8" fill="none" stroke="#111" stroke-width="2.4" transform="rotate(-22 ${cx} ${yy})"/>`;if(n.a)o+=`<text x="${cx-14-(j%2)*9}" y="${yy+5}" font-size="16" text-anchor="middle">${AC(n.a)}</text>`})});return o+'</svg>'}
const vfKey=n=>L[n.l].toLowerCase()+'/'+n.o;
const vfNote=(VF,clef,gr,dur='w')=>{const sn=new VF.StaveNote({clef,keys:gr.map(vfKey),duration:dur});gr.forEach((n,i)=>{if(n.a)sn.addModifier(new VF.Accidental(['bb','b','','#','##'][n.a+2]),i)});return sn};
function fit(el,w,h){const sv=el.querySelector('svg');if(sv){sv.setAttribute('viewBox',`0 0 ${w} ${h}`);sv.setAttribute('width','100%');sv.removeAttribute('height');sv.style.height='auto';sv.style.display='block'}}
function drawStaff(el,s){el._s=s;el._g=null;el.innerHTML='';if(!s)return;const w=Math.max(260,Math.round(el.clientWidth||320)-12),h=148;
 if(window.Vex&&Vex.Flow){try{const VF=Vex.Flow,r=new VF.Renderer(el,VF.Renderer.Backends.SVG);r.resize(w,h);const c=r.getContext(),st=new VF.Stave(4,18,w-10);st.addClef(s.clef);if(s.key)st.addKeySignature(s.key);st.setContext(c).draw();
  if(s.g&&s.g.length)VF.Formatter.FormatAndDraw(c,st,s.g.map(gr=>vfNote(VF,s.clef,gr)));fit(el,w,h);return}catch(e){el.innerHTML=''}}
 el.innerHTML=fbStaff(s,w,h)}
function drawGrand(el,ns){el._g=ns;el._s=null;el.innerHTML='';const w=Math.max(260,Math.round(el.clientWidth||320)-12),h=250;const tre=ns.filter(n=>mid(n)>=60),bas=ns.filter(n=>mid(n)<60);
 if(window.Vex&&Vex.Flow){try{const VF=Vex.Flow,r=new VF.Renderer(el,VF.Renderer.Backends.SVG);r.resize(w,h);const c=r.getContext(),a=new VF.Stave(30,10,w-40),b=new VF.Stave(30,120,w-40);a.addClef('treble');b.addClef('bass');a.setContext(c).draw();b.setContext(c).draw();
  new VF.StaveConnector(a,b).setType('brace').setContext(c).draw();new VF.StaveConnector(a,b).setType('singleLeft').setContext(c).draw();
  if(tre.length)VF.Formatter.FormatAndDraw(c,a,[vfNote(VF,'treble',tre)]);if(bas.length)VF.Formatter.FormatAndDraw(c,b,[vfNote(VF,'bass',bas)]);fit(el,w,h);return}catch(e){el.innerHTML=''}}
 el.innerHTML=fbStaff({clef:'treble',g:tre.length?[tre]:[]},w,130)+fbStaff({clef:'bass',g:bas.length?[bas]:[]},w,130)}
const roS=new ResizeObserver(es=>{for(const e of es){const el=e.target,w=Math.round(e.contentRect.width);if(Math.abs((el._w||0)-w)>20){el._w=w;if(el._s)drawStaff(el,el._s);else if(el._g)drawGrand(el,el._g)}}});
const staffIn=(el,s)=>{drawStaff(el,s);roS.observe(el)};

/* ---------- piano component ---------- */
const BLK=[1,3,6,8,10],PCN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
function makePiano(el,o={}){
 const P={el,lo:o.lo??60,n:o.n??24,mode:o.mode||'play',show:new Map(),sel:new Set(),mark:new Set(),lab:o.lab||(()=>''),act:new Map(),onNote:o.onNote,onSel:o.onSel,locked:false,auto:o.auto};
 el.classList.add('pno');
 el.addEventListener('touchstart',e=>{if(e.target.closest('[data-m]'))e.preventDefault()},{passive:false});el.addEventListener('contextmenu',e=>e.preventDefault());
 const cls=m=>P.show.has(m)?' '+P.show.get(m).c:P.sel.has(m)?' sel':'';
 const inner=m=>{const s=P.show.get(m);let t=s&&s.l!=null?s.l:(P.sel.has(m)?PCN[m%12]:P.lab(m));const dot=!s&&!P.sel.has(m)&&P.mark.has(m%12)?'<span class="dot"></span>':'';return dot+`<span>${esc(t||'')}</span>`};
 P.render=()=>{if(P.auto){const w=el.clientWidth||360,oc=w<420?2:w<760?2:w<1000?3:4,cur=Math.round(P.n/12);if(oc!==cur){P.n=oc*12;if(P.lo+P.n>96)P.lo=96-P.n}}
  const wh=[];for(let m=P.lo;m<P.lo+P.n;m++)if(!BLK.includes(m%12))wh.push(m);wh.push(P.lo+P.n);const W=wh.length;let h='';
  for(const m of wh)h+=`<div class="w${cls(m)}" data-m="${m}">${inner(m)}</div>`;
  for(let m=P.lo;m<P.lo+P.n;m++)if(BLK.includes(m%12)){const i=wh.indexOf(m-1);h+=`<div class="b${cls(m)}" data-m="${m}" style="left:calc(3px + (100% - 6px)*${((i+1)/W).toFixed(5)} - (100% - 6px)*${(.31/W).toFixed(5)});width:calc((100% - 6px)*${(.62/W).toFixed(5)})">${inner(m)}</div>`}
  el.innerHTML=h};
 P.down=(m,on)=>{const k=el.querySelector(`[data-m="${m}"]`);if(k)k.classList.toggle('dn',on);P.onNote&&P.onNote(m,on)};
 const press=(id,m,v)=>{P.act.set(id,m);keyDown(m,v);P.down(m,true)},release=id=>{const m=P.act.get(id);P.act.delete(id);keyUp(m);P.down(m,false)};
 el.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-m]');if(!k)return;e.preventDefault();const m=+k.dataset.m,r=k.getBoundingClientRect(),v=.4+.6*Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));
  if(P.mode==='pick'){if(P.locked)return;P.sel.has(m)?P.sel.delete(m):P.sel.add(m);epOn(m,v,undefined,.8);P.render();P.onSel&&P.onSel(P.sel);return}
  if(P.mode==='show'){epOn(m,v,undefined,.9);k.classList.add('dn');setTimeout(()=>k.classList.remove('dn'),180);return}
  try{el.setPointerCapture(e.pointerId)}catch(x){}press(e.pointerId,m,v)});
 el.addEventListener('pointermove',e=>{if(!P.act.has(e.pointerId))return;const t=document.elementFromPoint(e.clientX,e.clientY),k=t&&t.closest?t.closest('[data-m]'):null;if(!k||!el.contains(k))return;const m=+k.dataset.m;if(m!==P.act.get(e.pointerId)){release(e.pointerId);press(e.pointerId,m,.6)}});
 const up=e=>{if(P.act.has(e.pointerId))release(e.pointerId)};['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,up));
 P.setShow=(list)=>{P.show=new Map(list.map(x=>[x.m,x]));P.render()};
 P.fitTo=ms=>{if(!ms.length)return;const a=Math.floor(Math.min(...ms)/12)*12,b=Math.max(...ms);let n=Math.max(24,Math.ceil((b+1-a)/12)*12);P.lo=a;P.n=n};
 if(P.auto){const ro=new ResizeObserver(()=>P.render());ro.observe(el)}
 P.render();return P}

/* ---------- chord detector ---------- */
const TPL=[['maj',['M3','P5'],'','major triad'],['min',['m3','P5'],'m','minor triad'],['dim',['m3','d5'],'dim','diminished triad'],['aug',['M3','A5'],'aug','augmented triad'],['dom7',['M3','P5','m7'],'7','dominant 7th'],['maj7',['M3','P5','M7'],'maj7','major 7th'],['min7',['m3','P5','m7'],'m7','minor 7th'],['hd7',['m3','d5','m7'],'m7♭5','half-diminished 7th'],['dim7',['m3','d5','d7'],'dim7','diminished 7th'],['sus2',['M2','P5'],'sus2','suspended 2nd'],['sus4',['P4','P5'],'sus4','suspended 4th'],['six',['M3','P5','M6'],'6','major 6th chord'],['m6',['m3','P5','M6'],'m6','minor 6th chord'],['add9',['M3','P5','M9'],'add9','added 9th'],['madd9',['m3','P5','M9'],'m(add9)','minor added 9th'],['nine',['M3','P5','m7','M9'],'9','dominant 9th'],['maj9',['M3','P5','M7','M9'],'maj9','major 9th'],['m9',['m3','P5','m7','M9'],'m9','minor 9th'],['s74',['P4','P5','m7'],'7sus4','7th suspended 4th'],['mm7',['m3','P5','M7'],'m(maj7)','minor-major 7th'],['pow',['P5'],'5','power chord']];
const ROOTN=[['C'],['C♯','D♭'],['D'],['E♭','D♯'],['E'],['F'],['F♯','G♭'],['G'],['A♭','G♯'],['A'],['B♭','A♯'],['B']];
const MINQ=['min','min7','dim','hd7','dim7','m6','m9','mm7','madd9'];
const ISN=['Unison','Minor 2nd','Major 2nd','Minor 3rd','Major 3rd','Perfect 4th','Tritone','Perfect 5th','Minor 6th','Major 6th','Minor 7th','Major 7th','Octave'];
const spellMidi=(m,n)=>{const o=Math.round((m-NAT[n.l]-n.a)/12)-1;return{l:n.l,a:n.a,o}};
function detect(ms){ms=[...new Set(ms)].sort((a,b)=>a-b);if(!ms.length)return null;const pcs=[...new Set(ms.map(m=>m%12))],bass=ms[0]%12;
 const plain=()=>ms.map(m=>{const r=N(ROOTN[m%12][0]);return spellMidi(m,r)});
 if(pcs.length===1){const n=plain();return{nm:PCN[ms[0]%12],ds:ms.length>1?'Octaves':'Single note',notes:n}}
 const cands=[];for(const r of pcs){const set=pcs.map(p=>(p-r+12)%12).sort((a,b)=>a-b).join();for(const[k,iv,sy,dsc]of TPL){const t=[0,...iv.map(x=>IV[x][1]%12)].sort((a,b)=>a-b).join();if(t===set)cands.push({r,k,iv,sy,dsc})}}
 cands.sort((a,b)=>(a.r===bass?0:1)-(b.r===bass?0:1));
 if(!cands.length){if(pcs.length===2){const s=(ms[ms.length-1]-ms[0])%12||12;return{nm:ISN[s],ds:'Interval (lowest to highest note)',notes:plain()}}return{nm:'Cluster',ds:'No standard chord: '+pcs.map(p=>PCN[p]).join(' '),notes:plain()}}
 const c=cands[0],opts=ROOTN[c.r].slice();if(MINQ.includes(c.k)&&(c.r===1||c.r===8))opts.reverse();let root,tones;
 for(const nmx of opts){const rt=N(nmx),ts=[rt,...c.iv.map(x=>up(rt,x))];if(ok2(ts)){root=rt;tones=ts;break}}if(!root){root=N(opts[0]);tones=[root,...c.iv.map(x=>up(root,x))]}
 const byPc={};tones.forEach(t=>byPc[PC12(t)]=t);const notes=ms.map(m=>spellMidi(m,byPc[m%12]));
 let inv='';if(bass!==c.r){const bi=tones.findIndex(t=>PC12(t)===bass),lab=c.k==='pow'?'':['','first inversion','second inversion','third inversion'][bi]||'';inv=lab?`, ${lab}`:''}
 const sym=nm(root)+c.sy+(bass!==c.r?'/'+nm(byPc[bass]):'');return{nm:sym,ds:`${nm(root)} ${c.dsc}${inv}`,notes}}

/* ---------- ear generators ---------- */
const ANC=['','Very tense and close, like a shark approaching.','The first two notes of a major scale (do–re).','Darker: the bottom of a minor chord.','Bright: the bottom of a major chord (do–mi).','Open and strong, like a bugle call (do–fa).','Restless; it wants to resolve.','Hollow and powerful: the guitar power chord.','Bittersweet and wide.','Warm and lyrical.','The dominant 7th sound: it wants to resolve.','Sharp tension, a semitone short of the octave.','The same note, higher.'];
const CD={maj:'Bright and stable.',min:'Darker and softer.',dim:'Tense and small: two minor 3rds.',aug:'Dreamy and unresolved: two major 3rds.',maj7:'Smooth, jazzy and lush.',dom7:'Bluesy tension that wants to resolve.',min7:'Mellow and soulful.',hd7:'Dark and searching: the ii chord of minor keys.',dim7:'Very tense and symmetrical.'};
const CADS={Perfect:[[4,0],'V → I, a full stop'],Plagal:[[3,0],'IV → I, the "amen"'],Imperfect:[[0,4],'ends on V, like a comma'],Interrupted:[[4,5],'V → vi, a surprise']};
const SOL=['do','re','mi','fa','so','la','ti','do\''];
const PRGS=[['I – V – vi – IV',[0,4,5,3],'the "four-chord" pop progression'],['I – IV – V – I',[0,3,4,0],'the primary chords, ending with a perfect cadence'],['ii – V – I',[1,4,0],'the jazz cadence'],['I – vi – IV – V',[0,5,3,4],'the 1950s doo-wop progression'],['vi – IV – I – V',[5,3,0,4],'the four chords starting from the minor chord'],['I – V – IV – I',[0,4,3,0],'a rock and country favourite'],['IV – V – iii – vi',[3,4,2,5],'a rising progression common in J-pop'],['I – iii – IV – V',[0,2,3,4],'a gentle climb from I to V']];
const CELLS=[['ta',[1]],['ti-ti',[.5,.5]],['ta-a',[2]],['rest',[-1]],['tika-tika',[.25,.25,.25,.25]],['ti-tika',[.5,.25,.25]],['tika-ti',[.25,.25,.5]],['tim-ka',[.75,.25]]];
const blen=c=>c[1].reduce((a,b)=>a+Math.abs(b),0);
function eGen(m,adv,harm){
 if(m==='int'){const set=adv?[1,2,3,4,5,6,7,8,9,10,11,12]:[2,3,4,5,7,9,12],s=R(set),r=ri(55,66),seq=harm?[[r,r+s]]:[r,r+s];const o=set.filter(x=>x!==s).sort((a,b)=>Math.abs(a-s)-Math.abs(b-s)).slice(0,4);return{what:'interval',ans:ISN[s],opts:shuf([s,...shuf(o).slice(0,3)]).map(x=>ISN[x]),snd:()=>play(seq,.8),ex:`${ISN[s]} (${s} semitones). ${ANC[s]}`,kb:[r,r+s]}}
 if(m==='chd'){const set=adv?Object.keys(CH):['maj','min','dim','aug'],t=R(set),r=ri(55,64),ms=[0,...CH[t].iv.map(k=>IV[k][1])].map(x=>r+x);return{what:'chord quality',ans:cap(CH[t].n),opts:shuf([t,...shuf(set.filter(x=>x!==t)).slice(0,3)]).map(x=>cap(CH[x].n)),snd:()=>play([...ms,ms],.42),ex:`${cap(CH[t].n)}: ${CD[t]}`,kb:ms}}
 if(m==='cad'){const T=ri(60,66),k=R(Object.keys(CADS));let[[x,y],d]=CADS[k];if(k==='Imperfect')x=R([0,3,1]);const seq=[voice(T,[0,2,4]),null,voice(T,[x,x+2,x+4]),voice(T,[y,y+2,y+4])];return{what:'cadence',ans:k,opts:Object.keys(CADS),snd:()=>play(seq,.85),ex:`${k} cadence: ${k==='Imperfect'?RN[x]+' → V, ':''}${d}. The tonic chord plays first, then the cadence.`,kb:seq[3]}}
 if(m==='prg'){const PR=adv?PRGS:PRGS.slice(0,5),p=R(PR),T=ri(60,65),seq=p[1].map(d=>voice(T,[d,d+2,d+4])),others=shuf(PR.filter(x=>x!==p)).slice(0,3);return{what:'chord progression',ans:p[0],opts:shuf([p,...others]).map(x=>x[0]),snd:()=>play(seq,.95,.9),ex:`${p[0]}: ${p[2]}. Listen to the bass line first, then the chord qualities.`,kb:seq[seq.length-1]}}
 if(m==='mel'){const T=ri(58,65),len=adv?5:4,top=adv?7:4,mx=adv?3:2;const walk=()=>{const a=[0];while(a.length<len){const s=ri(-mx,mx);const v=a[a.length-1]+s;if(s&&v>=0&&v<=top)a.push(v)}return a};const lab=a=>a.map(d=>SOL[d]).join(' ')+'  ·  '+a.map(d=>d===7?'8':d+1).join(' ');
  const a=walk(),os=new Set([lab(a)]);let g=0;while(os.size<4&&g++<60){const b=a.slice(),i=ri(1,len-1),v=b[i]+R([-2,-1,1,2]);if(v>=0&&v<=top){b[i]=v;os.add(lab(b))}}const ms=a.map(d=>T+MAJ[d%7]+12*Math.floor(d/7));
  return{what:'melody (as solfa and scale degrees)',ans:lab(a),opts:shuf([...os]),snd:()=>play([[T,T+4,T+7],null,...ms],.55,.7),ex:`The tonic chord plays first; the melody starts on do. Sing it back, then match the shape.`,kb:ms,long:true}}
 if(m==='rhy'){const pool=adv?CELLS:CELLS.slice(0,4);const bar=()=>{const b=[];let left=4;while(left>0){const c=R(pool.filter(x=>blen(x)<=left));b.push(c);left-=blen(c)}return b};const lab=b=>b.map(c=>c[0]).join(' | ');
  const b=bar(),os=new Set([lab(b)]);let g=0;while(os.size<4&&g++<80){const x=b.slice(),i=ri(0,x.length-1),alts=pool.filter(c=>blen(c)===blen(x[i])&&c!==x[i]);if(alts.length){x[i]=R(alts);os.add(lab(x))}else os.add(lab(bar()))}const durs=b.flatMap(c=>c[1]);
  return{what:'rhythm (one bar of 4/4)',ans:lab(b),opts:shuf([...os]).slice(0,4),snd:()=>playRhythm(durs),ex:`Four clicks count you in. Each syllable is one rhythm cell: ta = crotchet, ti-ti = two quavers, ta-a = minim, tika-tika = four semiquavers.`,kb:[],long:true}}
 const set=adv?Object.keys(SC):['major','nat','harm','mel'],t=R(set),r=ri(57,64),ms=[...SC[t].iv.map(k=>r+IV[k][1]),r+12];return{what:'scale',ans:cap(SC[t].n),opts:shuf([t,...shuf(set.filter(x=>x!==t)).slice(0,3)]).map(x=>cap(SC[x].n)),snd:()=>play(ms,.34,.6),ex:SC[t].d,kb:ms}}
const earQ=(t,m)=>{const e=eGen(m,false,false);return{t,q:`Listen, then name the ${e.what}`,ans:e.ans,opts:e.opts,ex:e.ex,snd:e.snd,auto:true,kb:e.kb,long:e.long}};
G.aural=()=>earQ('aural',R(['int','chd','cad','scl','prg']));
G.dictation=()=>earQ('dictation',R(['mel','rhy']));

/* ---------- question sources ---------- */
function gen(t){const st=ST.filter(x=>x[0]===t);if(st.length&&Math.random()<.3){const[,q,a,d,e]=R(st);return Q(t,q,a,d,e)}for(let i=0;i<40;i++){try{const q=G[t]&&G[t]();if(q)return q}catch(e){}}const[,q,a,d,e]=R(st.length?st:ST);return Q(st.length?t:R(ST)[0],q,a,d,e)}
function mkPick(t){try{const p=PQ[t]&&PQ[t]();if(!p)return null;return{t,q:p.q,pick:true,ns:p.ns,ans:p.ns.map(nm).join(' – '),ex:p.ex,kb:p.ns.map(mid)}}catch(e){return null}}
const REL=['vce','lang','interp','analysis','perfprep','u1','u2'];
const srcT=(t,pick=true)=>{const own=ST.filter(x=>x[0]===t),thin=!G[t]||G[t]()===null;if(thin&&own.length<10){let left=shuf(own);return()=>{if(left.length){const[,q,a,d,e]=left.pop();return Q(t,q,a,d,e)}return gen(R(REL.filter(x=>x!==t)))}}
 return()=>{const r=Math.random();if(pick&&WQ[t]&&r<.14){const w=mkWrite(t);if(w)return w}if(pick&&PQ[t]&&r>.8){const p=mkPick(t);if(p)return p}return gen(t)}};
const pickT=pool=>{const w=pool.map(t=>{const a=acc(t)??.5,c=S.cf[t];return 1+(nOf(t)<5?3:0)+(1-a)*4+(c?(5-c)*.5:1)});let x=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++){x-=w[i];if(x<=0)return pool[i]}return pool[0]};
const srcPool=pool=>()=>srcT(pickT(pool))();

/* ---------- quiz component ---------- */
function Quiz(root,o){
 const Z={i:0,ok:0,log:[],q:null,done:false,seen:new Set(),plays:0,tm:null};root._z=Z;root.classList.add('qz');clearInterval(root._tm);
 root.innerHTML=`<div class="meta"></div>${o.n?'<div class="prog"><i style="width:0"></i></div>':''}<h2 class="q"></h2><div class="paper zst"></div><div class="zw" hidden></div><div class="zpk" hidden></div><div class="opts"></div><div class="fb" aria-live="polite"></div><div class="row" style="margin-top:16px"><button class="btn alt zh" hidden>▶ Hear it</button><button class="btn zc" hidden>Check</button><button class="btn alt zx" hidden>Clear</button><button class="btn alt zr" hidden>Reveal answer</button><button class="btn zn" hidden>Next</button></div>`;
 const q$=s=>root.querySelector(s),pk=q$('.zpk'),P=makePiano(pk,{mode:'show',n:24,lo:60});pk.style.setProperty('--ph','130px');pk.style.marginTop='16px';let WR=null;
 const left=()=>o.limit?Math.max(0,o.limit-Z.plays):Infinity;
 const hearLbl=()=>{const h=q$('.zh');h.textContent=o.limit?`▶ Hear it (${left()} left)`:'▶ Hear it';h.disabled=!left()};
 const hear=()=>{const q=Z.q;if(!q||!left())return;Z.plays++;hearLbl();if(q.snd)q.snd();else if(q.play)play(q.play)};
 if(o.timer){let s=o.timer;root._tm=setInterval(()=>{s--;const t=q$('.zt');if(t)t.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;if(s<=0){clearInterval(root._tm);Z.i=o.n;end()}},1000)}
 Z.next=()=>{if(o.n&&Z.i>=o.n)return end();let q;for(let k=0;k<15;k++){q=o.src();if(q&&!Z.seen.has(q.q+'|'+q.ans))break}Z.seen.add(q.q+'|'+q.ans);Z.q=q;Z.done=false;Z.plays=0;const tp=TT[q.t];
  q$('.meta').innerHTML=`<span class="pill">${esc(q.sec||tp.n)}</span><span>${q.sec?esc(tp.n):tp.lv.map(lvl).join(' · ')}</span>${o.n?`<span style="margin-left:auto">${o.title?esc(o.title)+' · ':''}${Z.i+1} of ${o.n}${o.timer?' · <b class="zt"></b>':''}</span>`:''}`;
  if(o.n)q$('.prog i').style.width=(Z.i/o.n*100)+'%';
  q$('.q').textContent=q.q;const st=q$('.zst');if(q.staff)staffIn(st,q.staff);else{st._s=null;st.innerHTML=''}
  q$('.fb').innerHTML='';q$('.zn').hidden=true;q$('.zh').hidden=!(q.snd||q.play);hearLbl();
  const zw=q$('.zw');zw.hidden=!q.write;WR=null;q$('.zr').hidden=!document.body.classList.contains('cls')||!!q.pick||!!q.write;
  if(q.write){pk.hidden=true;q$('.opts').innerHTML='';zw.innerHTML='';WR=makeWriter(zw,q.write);q$('.zc').hidden=false;q$('.zx').hidden=true}
  else if(q.pick){pk.hidden=false;P.mode='pick';P.locked=false;P.sel.clear();P.show=new Map();P.lo=60;P.n=24;P.render();q$('.opts').innerHTML='';q$('.zc').hidden=false;q$('.zx').hidden=false}
  else{pk.hidden=true;q$('.zc').hidden=true;q$('.zx').hidden=true;const op=q$('.opts');op.classList.toggle('long',!!q.long||q.opts.some(x=>x.length>26));op.innerHTML=q.opts.map((x,i)=>`<button class="opt" data-i="${i}"><kbd>${i+1}</kbd><span>${esc(x)}</span></button>`).join('')}
  if(q.auto)setTimeout(hear,250)};
 const after=(ok,your)=>{Z.done=true;Z.i++;if(ok)Z.ok++;Z.log.push({t:Z.q.t,q:Z.q.q,ans:Z.q.ans,your,ok});rec(Z.q.t,ok);o.onAns&&o.onAns(ok);if(window.MU_onAnswer)MU_onAnswer(Z.q,ok,o);q$('.zr').hidden=true;
  q$('.fb').innerHTML=`<h3 class="${ok?'y':'n'}">${ok?'Correct':'Not quite. Answer: '+esc(Z.q.ans)}</h3><p>${esc(Z.q.ex)}</p><div class="tip"><b>Teach it:</b> ${esc(TT[Z.q.t].tip)}</div>`;
  q$('.zn').hidden=false;q$('.zn').textContent=o.n&&Z.i>=o.n?'See results':'Next question';q$('.zn').focus({preventScroll:true})};
 const showKb=()=>{if(Z.q.kb&&Z.q.kb.length){pk.hidden=false;P.mode='show';P.fitTo(Z.q.kb);const names={};if(Z.q.staff&&Z.q.staff.g)Z.q.staff.g.flat().forEach(n=>names[mid(n)]=nm(n));P.setShow(Z.q.kb.map(m=>({m,c:'on',l:names[m]||PCN[m%12]})))}};
 Z.answer=i=>{if(Z.done||!Z.q||Z.q.pick||Z.q.write)return;const ok=Z.q.opts[i]===Z.q.ans;root.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(Z.q.opts[j]===Z.q.ans)b.classList.add('ok');else if(j===i)b.classList.add('no')});showKb();after(ok,Z.q.opts[i])};
 const check=()=>{if(Z.done)return;const q=Z.q;
  if(q.write){const ns=WR.get();if(!ns.length){toast('Place some notes first');return}const r=writeCheck(q,ns);WR.lock();WR.mark(r.marks);q$('.zc').hidden=true;if(!r.ok){const sh=document.createElement('div');sh.className='paper';sh.style.marginTop='10px';q$('.zw').append(sh);staffIn(sh,{clef:q.write.clef||'treble',g:q.write.mode==='chord'?[q.target]:q.target.map(n=>[n])})}play(q.write.mode==='chord'?[q.target.map(mid)]:q.target.map(mid),.4,.8);after(r.ok,ns.map(nm).join(' – '));return}
  const want=new Set(q.ns.map(PC12)),got=new Set([...P.sel].map(m=>m%12));const ok=want.size===got.size&&[...want].every(p=>got.has(p));P.locked=true;
  const sh=[];P.sel.forEach(m=>sh.push({m,c:want.has(m%12)?'on':'no',l:PCN[m%12]}));const shown=new Set([...P.sel].map(m=>m%12));q.ns.forEach(n=>{const pc=PC12(n);if(!shown.has(pc)){let m=60+pc;sh.push({m,c:'on',l:nm(n)})}});
  P.mode='show';P.setShow(sh);q$('.zc').hidden=true;q$('.zx').hidden=true;after(ok,[...P.sel].sort((a,b)=>a-b).map(m=>PCN[m%12]).join(' – ')||'(nothing)')};
 q$('.opts').addEventListener('click',e=>{const b=e.target.closest('.opt');if(b)Z.answer(+b.dataset.i)});
 q$('.zc').addEventListener('click',check);q$('.zx').addEventListener('click',()=>{P.sel.clear();P.render()});
 q$('.zr').addEventListener('click',()=>{const q=Z.q;root.querySelectorAll('.opt').forEach((b,j)=>{if(q.opts[j]===q.ans)b.classList.add('ok')});showKb();q$('.fb').innerHTML=`<h3 class="y">${esc(q.ans)}</h3><p>${esc(q.ex)}</p>`;q$('.zr').hidden=true;q$('.zn').hidden=false;Z.done=true});
 q$('.zh').addEventListener('click',hear);q$('.zn').addEventListener('click',()=>{if(!Z.ended)Z.next()});
 function end(){Z.ended=true;clearInterval(root._tm);const n=Math.max(1,Z.log.length||o.n),pct=Math.round(Z.ok/(o.n||n)*100);if(o.key){S.best[o.key]=Math.max(S.best[o.key]||0,pct);save();hdr()}
  const by={};Z.log.forEach(l=>{const r=by[l.t]||(by[l.t]=[0,0]);r[1]++;if(l.ok)r[0]++});pk.hidden=true;q$('.zw').hidden=true;q$('.zst').innerHTML='';q$('.zst')._s=null;q$('.opts').innerHTML='';q$('.zh').hidden=true;q$('.zc').hidden=true;q$('.zx').hidden=true;q$('.zr').hidden=true;
  q$('.meta').innerHTML=`<span class="pill">${esc(o.title||'Test')} complete</span>`;if(o.n)q$('.prog i').style.width='100%';
  q$('.q').innerHTML=`<span class="big">${pct}%</span><br><span style="font-size:.7em">${Z.ok} of ${o.n} correct${o.key&&S.best[o.key]===pct?' · best score':''}</span>`;
  const extra=o.endNote?o.endNote(pct,Z):'';
  q$('.fb').innerHTML=`${extra}<p>${pct>=85?'Excellent: classroom-ready on this material.':pct>=60?'Solid. Review the misses below, then retake.':'This is a gap worth closing. Work through the lesson, then retake.'}</p><div class="res">${Object.entries(by).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([t,[c,n]])=>`<div><span>${esc(TT[t].n)}</span><b class="${c/n<.6?'st-g':c===n?'st-r':''}">${c}/${n}</b></div>`).join('')}</div><h3 style="margin-top:18px;font-size:20px">Marking guide</h3><div class="rv">${Z.log.map((l,i)=>`<div><b>${i+1}.</b> ${esc(l.q)}<br>${l.ok?`<span class="v">✓ ${esc(l.ans)}</span>`:`<span class="x">✗ ${esc(l.your)}</span> · <span class="v">${esc(l.ans)}</span>`}</div>`).join('')}</div>`;
  const zn=q$('.zn');zn.hidden=false;zn.textContent=o.again===false?'Done':'Try again';zn.onclick=()=>{zn.onclick=null;if(o.again===false){o.onEnd&&0;return}(o.restart?o.restart():Quiz(root,o).next())};o.onEnd&&o.onEnd(pct,Z)}
 return Z}

/* ---------- mini staff icon ---------- */
const msvg=ic=>{let s='<svg class="ms" viewBox="0 0 120 46" aria-hidden="true">';for(let i=0;i<5;i++)s+=`<line x1="4" x2="116" y1="${7+i*8}" y2="${7+i*8}" stroke="#8a838c" stroke-width="1"/>`;const st=104/(ic.length+1);ic.forEach((g,i)=>{const x=10+st*(i+1);g.forEach(p=>{const y=39-p*4;s+=`<ellipse cx="${x}" cy="${y}" rx="5.2" ry="3.7" fill="#b3172b" transform="rotate(-20 ${x} ${y})"/>`})});return s+'</svg>'};

/* ---------- home ---------- */
const QA=[['exam','Full exam','40 questions across all eight areas','<path d="M6 3h9l4 4v14H6z M14 3v5h5M9 13h7M9 17h5"/>'],['ear','Ear training','Intervals, chords, cadences, melody and rhythm','<path d="M7 9a5 5 0 0 1 10 0c0 4-3.5 5-3.5 8a3 3 0 0 1-5.5 1.7"/>'],['piano','Piano lab','Play, see and name any chord','<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M8 5v14M14 5v14"/>'],['guide','Teaching guide','Curriculum, pathway and recommendations','<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>']];
function home(){const nx=ORDER.find(t=>status(t)[0]!=='Ready'&&tr(t)<.6)||ORDER.slice().sort((a,b)=>tr(a)-tr(b))[0],t=TT[nx];
 $('#upnext').innerHTML=`<span style="opacity:.75;font-weight:600">Up next · ${esc(AOF[nx].n)}</span><h2>${esc(t.n)}</h2><p style="margin:0;opacity:.85">${esc(t.tip)} ${t.lv.map(lvl).join(', ')}.</p><div class="row" style="margin-top:6px"><button class="btn" data-go="t-${nx}">Start the lesson</button><button class="btn alt" data-prac="${nx}">Practise</button><button class="btn alt" data-go="t-${nx}" data-tab="test">Take the test</button></div>`;
 $('#qa').innerHTML=QA.map(([k,a,b,ic])=>`<button data-qa="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${ic}</svg><b>${a}</b><span>${b}</span></button>`).join('');
 $('#hag').innerHTML=AREAS.map(a=>{const r=a.t.reduce((s,t)=>s+tr(t),0)/a.t.length,rd=a.t.filter(t=>status(t)[0]==='Ready').length;return`<button class="ac" data-area="${a.id}"><div style="background:#fff;border-radius:10px">${msvg(a.ic)}</div><h3>${esc(a.n)}</h3><p>${esc(a.d)}</p><div class="bar"><i style="width:${Math.max(2,r*100)}%"></i></div><span class="mut" style="font-size:13px">${rd} of ${a.t.length} topics ready · ${Math.round(r*100)}%</span></button>`}).join('')}
$('#qa').addEventListener('click',e=>{const b=e.target.closest('[data-qa]');if(!b)return;const k=b.dataset.qa;if(k==='exam')startTest('exam');else go(k)});
$('#hag').addEventListener('click',e=>{const b=e.target.closest('[data-area]');if(b){const a=AREAS.find(x=>x.id===b.dataset.area);band=BAND[a.t[0]];go('learn');setTimeout(()=>{const el=$('#a-'+b.dataset.area);if(el)el.scrollIntoView({behavior:'smooth'})},60)}});
let hp=null;

/* ---------- learn ---------- */
let band='y79';
function learn(){$('#bandseg').innerHTML=BANDS.map(([k,n])=>`<button data-band="${k}" aria-pressed="${k===band}">${n}</button>`).join('');$('#banddesc').textContent=BANDS.find(b=>b[0]===band)[2];
 $('#areas').innerHTML=AREAS.map(a0=>({...a0,t:a0.t.filter(t=>BAND[t]===band)})).filter(a=>a.t.length).map(a=>`<section class="area" id="a-${a.id}"><div class="ah">${msvg(a.ic)}<div><h2>${esc(a.n)}</h2><p>${esc(a.d)}</p></div><button class="btn red sm" data-atest="${a.id}">Area test${S.best['a:'+a.id]!=null?' · best '+S.best['a:'+a.id]+'%':''}</button></div><div class="tl">${a.t.map(t=>{const s=status(t),r=tr(t);return`<button class="tr" data-go="t-${t}"><div><div class="nm">${esc(TT[t].n)}${S.done[t]?' <span class="pill">lesson done</span>':''}</div><div class="sb"><span class="${s[1]}">${s[0]}</span> · ${TT[t].lv.map(lvl).join(', ')}</div></div><div class="bar"><i style="width:${Math.max(2,r*100)}%"></i></div><div class="pc">${Math.round(r*100)}%</div></button>`}).join('')}</div></section>`).join('')}
$('#areas').addEventListener('click',e=>{const b=e.target.closest('[data-atest]');if(b)startTest('a:'+b.dataset.atest)});
$('#bandseg').addEventListener('click',e=>{const b=e.target.closest('[data-band]');if(b){band=b.dataset.band;learn()}});

/* ---------- topic ---------- */
let curT=null,curTab='lesson';
function topic(id,tab){curT=id;curTab=tab||curTab;const t=TT[id];$('#tarea').textContent=AOF[id].n;$('#tname').textContent=t.n;$('#tlv').innerHTML=lvPills(id)+` <span class="pill">${Math.round(tr(id)*100)}% ready</span>`;
 $$('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===curTab));const B=$('#tbody');
 if(curTab==='lesson')lesson(id,B);else if(curTab==='plan')plan(id,B);else testTab(id,B);window.scrollTo(0,0)}
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>topic(curT,b.dataset.tab)));
/* ---------- lessons: article style, interactive ---------- */
const headOf=(x,i)=>{const m=x.match(/^([^:.]{3,48}):\s/);return m?m[1]:['The core idea','Building on it','Going further','Putting it to work','One more thing'][i]||'Key idea'};
const bodyOf=x=>{const m=x.match(/^([^:.]{3,48}):\s([\s\S]*)$/);return m?cap(m[2]):x};
const lc=s=>s[0].toLowerCase()+s.slice(1);
function checkCard(el,q,id){el.innerHTML=`<div class="chk"><span class="ck">Check yourself</span><p class="cq">${esc(q.q)}</p>${q.staff?'<div class="paper"></div>':''}<div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}"><span>${esc(o)}</span></button>`).join('')}</div><div class="fb"></div>${q.snd||q.play?'<button class="btn alt sm hr">▶ Hear it</button>':''}</div>`;
 if(q.staff)staffIn(el.querySelector('.paper'),q.staff);const h=el.querySelector('.hr');if(h)h.onclick=()=>q.snd?q.snd():play(q.play);
 el.querySelector('.opts').onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;const i=+b.dataset.i,ok=q.opts[i]===q.ans;el.querySelectorAll('.opt').forEach((x,j)=>{x.disabled=true;if(q.opts[j]===q.ans)x.classList.add('ok');else if(j===i)x.classList.add('no')});rec(id,ok);el.querySelector('.fb').innerHTML=`<h3 class="${ok?'y':'n'}">${ok?'Nice. That\'s right.':'Not quite. It\'s '+esc(q.ans)+'.'}</h3><p>${esc(q.ex)}</p>`}}
/* demos */
const sel=(id,opts,v)=>`<select class="in" id="${id}">${opts.map(([k,l])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
function explorer(el,cfg){el.innerHTML=`<div class="dctl">${sel('dx1',cfg.a,cfg.a0)}${sel('dx2',cfg.b,cfg.b0)}<button class="btn red sm" id="dxp">▶ Play</button></div><div class="paper" id="dxs"></div><div id="dxk" style="--ph:120px;margin-top:10px"></div><p class="dtx" id="dxt"></p><div class="row"><button class="btn alt sm" id="dxg">Show on guitar</button></div><div id="dxf" hidden style="margin-top:8px"></div><div id="dxc"></div>`;
 const P=makePiano(el.querySelector('#dxk'),{mode:'show',n:24,lo:60});let cur=null,FB=null;
 const gUpd=()=>{if(!cur)return;const c=el.querySelector('#dxc');if(FB&&!el.querySelector('#dxf').hidden)FB.show(cur.ns.map((n,i)=>({pc:PC12(n),l:nm(n),root:i===0})));const d=cur.chord?detect(cur.ns.map(mid)):null;c.innerHTML=d&&SHAPES[d.nm]&&!el.querySelector('#dxf').hidden?chordDiagram(d.nm):''};
 el.querySelector('#dxg').onclick=e=>{const f=el.querySelector('#dxf');f.hidden=!f.hidden;e.currentTarget.textContent=f.hidden?'Show on guitar':'Hide guitar';if(!FB)FB=makeFretboard(f);gUpd()};
 const upd=()=>{cur=cfg.build(el.querySelector('#dx1').value,el.querySelector('#dx2').value);if(!cur)return;staffIn(el.querySelector('#dxs'),{clef:cur.clef||'treble',g:cur.chord?[cur.ns]:cur.ns.map(n=>[n])});const ms=cur.ns.map(mid);P.fitTo(ms);P.setShow(ms.map((m,i)=>({m,c:'on',l:cur.lab?cur.lab[i]:nm(cur.ns[i])})));el.querySelector('#dxt').textContent=cur.text||'';gUpd()};
 el.querySelector('#dx1').onchange=upd;el.querySelector('#dx2').onchange=upd;el.querySelector('#dxp').onclick=()=>{if(!cur)return;const ms=cur.ns.map(mid);play(cur.chord?[...ms,ms]:cur.both?[...ms,ms]:ms,cur.chord?.4:.42,.9)};upd()}
const R12=['C','D','E','F','G','A','B','B♭','E♭','F♯','A♭'].map(x=>[x,x]);
function rhythmDemo(el,withMetre){const C=CELLS.filter(c=>blen(c)===1);el.innerHTML=`${withMetre?'<p class="dtx">Same six quavers, two different metres. Listen for where the strong beats fall.</p><div class="dctl"><button class="btn alt sm" data-m="34">3/4: 2 + 2 + 2</button><button class="btn alt sm" data-m="68">6/8: 3 + 3</button></div>':''}<p class="dtx">Build a bar of 4/4, one beat at a time, then play it.</p><div class="dctl">${[0,1,2,3].map(i=>sel('rb'+i,C.map(c=>[c[0],c[0]]),['ta','ti-ti','ta','rest'][i])).join('')}<button class="btn red sm" id="rbp">▶ Play</button></div>`;
 el.querySelector('#rbp').onclick=()=>{const d=[0,1,2,3].flatMap(i=>C.find(c=>c[0]===el.querySelector('#rb'+i).value)[1]);playRhythm(d)};
 el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const c=actx();if(!c)return;let t=c.currentTime+.08;const g=b.dataset.m==='34'?[1,0,1,0,1,0]:[1,0,0,1,0,0];for(let k=0;k<2;k++)for(const a of g){click(t,a);epOn(a?60:67,a?.95:.35,t,.25);t+=.25}})}
function pianoSpot(el){el.innerHTML=`<p class="dtx">Tap any key and see exactly where that note lives on the staff.</p><div class="paper" id="psp"></div><div id="psk" style="--ph:130px;margin-top:10px"></div><p class="dtx" id="pst"></p>`;
 makePiano(el.querySelector('#psk'),{mode:'play',lo:48,n:24,lab:m=>m%12===0?'C'+(m/12-1):'',onNote:(m,on)=>{if(!on)return;const n=spellMidi(m,N(ROOTN[m%12][0]));staffIn(el.querySelector('#psp'),{clef:m<60?'bass':'treble',g:[[n]]});el.querySelector('#pst').textContent=`That's ${nm(n)}${n.o}${m===60?', middle C':''}, shown in the ${m<60?'bass':'treble'} clef.`}})}
function padsDemo(el){el.innerHTML=`<div class="dctl">${sel('pk',KEYS.filter(k=>Math.abs(k[1])<=4).map(k=>[k[0],k[0]+' major']),'C')}</div><div class="pads" id="pp"></div><p class="dtx">Now hear the four cadences in this key:</p><div class="dctl">${Object.keys(CADS).map(k=>`<button class="btn alt sm" data-c="${k}">${k}</button>`).join('')}</div><div id="ppk" style="--ph:110px;margin-top:10px"></div><p class="dtx" id="ppt"></p>`;
 const P=makePiano(el.querySelector('#ppk'),{mode:'show',n:24,lo:48});
 const T=()=>{let x=60+PC12(N(el.querySelector('#pk').value));if(x>65)x-=12;return x};
 const draw=()=>{const s=scale(N(el.querySelector('#pk').value),'major');el.querySelector('#pp').innerHTML=s.slice(0,7).map((n,i)=>`<button data-d="${i}"><b>${RN[i]}</b><span>${esc(nm(n)+['','m','m','','','m','dim'][i])}</span></button>`).join('')};
 el.querySelector('#pk').onchange=draw;draw();
 const show=ms=>{P.fitTo(ms);P.setShow(ms.map(m=>({m,c:'on'})))};
 el.querySelector('#pp').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const d=+b.dataset.d,ms=voice(T(),[d,d+2,d+4]);play([ms],.5,1.4);show(ms)};
 el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const k=b.dataset.c,[[x,y],d]=CADS[k],seq=[voice(T(),[0,2,4]),null,voice(T(),[x,x+2,x+4]),voice(T(),[y,y+2,y+4])];play(seq,.85);show(seq[3]);el.querySelector('#ppt').textContent=`${k}: ${d}.`})}
function exprDemo(el){el.innerHTML=`<p class="dtx">Pick a dynamic, an articulation and a tempo, then play the same phrase. Notice how much the markings change it.</p><div class="dctl">${sel('ed',[['.25','pp (very soft)'],['.6','mf (moderately loud)'],['1','ff (very loud)']],'.6')}${sel('ea',[['l','legato'],['s','staccato']],'l')}${sel('et',[['.75','largo'],['.45','andante'],['.2','presto']],'.45')}<button class="btn red sm" id="ep">▶ Play</button></div>`;
 el.querySelector('#ep').onclick=()=>{const c=actx();if(!c)return;const v=+el.querySelector('#ed').value,g=+el.querySelector('#et').value,st=el.querySelector('#ea').value==='s';let t=c.currentTime+.06;for(const m of[60,62,64,65,67,69,67,65,64,62,60]){epOn(m,v,t,st?g*.35:g*1.05,1);t+=g}}}
function earDemo(el,m){el.innerHTML=`<p class="dtx">Press play, listen, then pick what you heard.</p><div class="dctl"><button class="btn red sm" id="eq1">▶ Play</button><button class="btn alt sm" id="eq2">New sound</button></div><div class="opts" id="eqo"></div><p class="dtx" id="eqt"></p>`;
 let e;const nw=()=>{e=eGen(m,false,false);el.querySelector('#eqo').innerHTML=e.opts.map((o,i)=>`<button class="opt" data-i="${i}"><span>${esc(o)}</span></button>`).join('');el.querySelector('#eqt').textContent=''};nw();
 el.querySelector('#eq1').onclick=()=>e.snd();el.querySelector('#eq2').onclick=()=>{nw();e.snd()};
 el.querySelector('#eqo').onclick=ev=>{const b=ev.target.closest('.opt');if(!b||b.disabled)return;const ok=e.opts[+b.dataset.i]===e.ans;el.querySelectorAll('#eqo .opt').forEach((x,j)=>{x.disabled=true;if(e.opts[j]===e.ans)x.classList.add('ok');else if(x===b)x.classList.add('no')});el.querySelector('#eqt').textContent=(ok?'Yes! ':'It was '+e.ans+'. ')+e.ex}}
const DEMO={
 staff:pianoSpot,
 tones:el=>explorer(el,{a:R12,a0:'E',b:[['M2u','A tone up'],['m2u','A semitone up'],['M2d','A tone down'],['m2d','A semitone down']],b0:'M2u',build:(r,k)=>{const n=N(r),t=k.endsWith('u')?up(n,k.slice(0,2)):dn(n,k.slice(0,2));return{ns:[n,t],text:`${nm(n)} → ${nm(t)}: ${k.startsWith('M')?'two semitones (a tone)':'one semitone'}, moving to the ${k.endsWith('u')?'next':'previous'} letter name.`}}}),
 keys:el=>explorer(el,{a:KEYS.filter(k=>Math.abs(k[1])<=6).map(k=>[k[0],k[0]+' major']),a0:'D',b:[['up','Ascending'],['dn','Descending']],b0:'up',build:(k,d)=>{const s=scale(N(k),'major'),c=KN[k];return{ns:d==='up'?s:s.slice().reverse(),text:`${k} major: ${cnt(c).toLowerCase()}${c?' ('+sigList(c)+')':''}. Pattern T T S T T T S.`}}}),
 minor:el=>explorer(el,{a:['A','E','B','D','G','C','F','F♯','C♯'].map(x=>[x,x+' minor']),a0:'A',b:[['nat','Natural minor'],['harm','Harmonic minor'],['mel','Melodic minor']],b0:'harm',build:(r,k)=>{const t=N(r,L.indexOf(r[0])>=5?3:4),s=scale(t,k);return ok2(s)?{ns:s,text:SC[k].d}:null}}),
 modes:el=>explorer(el,{a:['C','D','E','F','G','A'].map(x=>[x,x]),a0:'D',b:['dor','phr','lyd','mix','loc','pma','pmi','blu'].map(k=>[k,cap(SC[k].n)]),b0:'dor',build:(r,k)=>{const s=scale(N(r,L.indexOf(r)>=5?3:4),k);return{ns:s,text:SC[k].d}}}),
 intervals:el=>explorer(el,{a:R12,a0:'C',b:Object.keys(IVN).filter(k=>IV[k][0]<=7).map(k=>[k,IVN[k]]),b0:'P5',build:(r,k)=>{const n=N(r),t=up(n,k);return ok2([t])?{ns:[n,t],both:true,text:`${nm(n)} up to ${nm(t)}: ${IV[k][1]} semitones, a ${IVN[k].toLowerCase()}. Its inversion is a ${IVN[{m2:'M7',M2:'m7',m3:'M6',M3:'m6',P4:'P5',A4:'d5',d5:'A4',P5:'P4',A5:'m6',m6:'M3',M6:'m3',d7:'M2',m7:'M2',M7:'m2'}[k]]?.toLowerCase()||'unison'}.`}:null}}),
 triads:el=>explorer(el,{a:R12,a0:'C',b:['maj','min','dim','aug'].flatMap(k=>[0,1,2].map(i=>[k+':'+i,`${cap(CH[k].n)} · ${['root position','1st inversion','2nd inversion'][i]}`])),b0:'maj:0',build:(r,v)=>{const[k,i]=v.split(':'),inv=+i,c=chord(N(r),k);if(!ok2(c))return null;const x=c.map((n,j)=>j<inv?{...n,o:n.o+1}:n),s=[...x.slice(inv),...x.slice(0,inv)];return{ns:s,chord:true,text:`${nm(c[0])+CH[k].s}${inv?'/'+nm(s[0]):''}: ${CH[k].d}. The bass note is ${nm(s[0])}.`}}}),
 sevenths:el=>explorer(el,{a:R12,a0:'G',b:['maj7','dom7','min7','hd7','dim7'].map(k=>[k,cap(CH[k].n)]),b0:'dom7',build:(r,k)=>{const c=chord(N(r),k);return ok2(c)?{ns:c,chord:true,text:`${nm(c[0])+CH[k].s}: ${CH[k].d}.`}:null}}),
 extended:el=>explorer(el,{a:R12,a0:'C',b:Object.keys(EXT).map(k=>[k,extSym(k)+' · '+extNm(k)]),b0:'add9',build:(r,k)=>{const c=extBuild(N(r),k);return ok2(c)?{ns:c,chord:true,text:`${nm(c[0])+extSym(k)}: ${c.map(nm).join(' ')}.`}:null}}),
 transposition:el=>explorer(el,{a:R12,a0:'C',b:TRI.map((t,i)=>[String(i),t[0]]),b0:'0',build:(r,i)=>{const[inst,iv,lab]=TRI[+i],n=N(r),w=up(n,iv);return ok2([w])?{ns:[n,w],lab:['concert '+nm(n),'written '+nm(w)],text:`To sound concert ${nm(n)}, the ${inst} reads ${nm(w)}: written ${lab} higher.`}:null}}),
 harmony:padsDemo,nct:padsDemo,voiceleading:padsDemo,modulation:padsDemo,
 rhythm:el=>rhythmDemo(el,false),metre:el=>rhythmDemo(el,true),dictation:el=>rhythmDemo(el,false),
 expression:exprDemo,aural:el=>earDemo(el,'int'),lang:el=>earDemo(el,'int')
};
const ASK=t=>[`Explain ${t.n.toLowerCase()} as if I'm in Year 8`,`Give me a tricky question on ${t.n.toLowerCase()} and check my answer`,`What are good listening examples for teaching ${t.n.toLowerCase()}?`];
function lesson(id,B){const t=TT[id],p=PLANS[id],a=AOF[id],ix=a.t.indexOf(id),band=BAND[id],sib=ORDER.filter(x=>BAND[x]===band),nx=[1,2,3].map(k=>sib[(sib.indexOf(id)+k)%sib.length]).filter(x=>x!==id),mins=8+t.know.length*2;
 const ex=[],seen=new Set();for(let i=0;i<30&&ex.length<3;i++){const q=gen(id);if(q&&!q.pick&&!seen.has(q.q+q.ans)){seen.add(q.q+q.ans);ex.push(q)}}
 const secs=[['s-intro','Introduction'],...t.know.map((k,i)=>['s-'+i,headOf(k,i)]),...(DEMO[id]?[['s-demo','See it and hear it']]:[]),['s-watch','Common mistakes'],['s-teach','Teach it in class'],['s-prac','Put this lesson into practice'],['s-sum','Putting it all together'],['s-next','Build on what you\'ve learned'],['s-res','Resources for this lesson']];
 const toc=`<ol>${secs.map(([k,l])=>`<li><button data-sec="${k}">${esc(l)}</button></li>`).join('')}</ol>`;
 B.innerHTML=`<div class="les"><article class="art">
<p class="lmeta">Part ${ix+1} of ${a.t.length} in ${esc(a.n)} · ${esc(LVN[band])} · ${mins} min</p>
<details class="toc-m"><summary>In this lesson</summary>${toc}</details>
<section id="s-intro"><h2>Introduction</h2><p class="lead">In this lesson you'll learn to ${esc(lc(p[0]).replace(/\.$/,''))}.</p><p>I'll take you through the ${t.know.length} things you need to know, one at a time. After the key ones there's a quick check, so you know it's sunk in before you move on.</p><p>Then you'll see and hear it ${DEMO[id]?'on the piano':'in action'}, look at the mistakes students make, and finish with exactly how to teach it to a class.</p><div class="callout bigi"><small>The big idea</small><p>${esc(t.tip)}</p></div></section>
${t.know.map((k,i)=>`<section id="s-${i}"><h2>${esc(headOf(k,i))}</h2><p>${esc(bodyOf(k))}</p>${i<3&&ex[i]?`<div data-chk="${i}"></div>`:''}</section>`).join('')}
${DEMO[id]?`<section id="s-demo"><h2>See it and hear it</h2><p>Reading about music only gets you so far. Play with this until the idea makes sense to your ears as well as your eyes.</p><div class="demo card" id="dm"></div></section>`:''}
<section id="s-watch"><h2>Common mistakes</h2><p>These are the traps students fall into most. Learn to spot them in your own thinking first, then in your students'.</p>${t.watch.map(w=>`<div class="callout warn"><b>Watch out:</b> ${esc(w)}</div>`).join('')}</section>
<section id="s-teach"><h2>Teach it in class</h2><p>${esc(t.how)}</p><div class="callout"><small>Classroom activity</small><p>${esc(t.act)}</p></div><div class="askrow">${ASK(t).map(q=>`<button class="askb" data-ask="${esc(q)}">${esc(q)}</button>`).join('')}</div></section>
<section id="s-prac"><h2>Put this lesson into practice</h2><p>Set a timer and work through these three steps. Short, focused practice beats long, distracted sessions.</p><div class="prac"><ol><li><b>Warm up.</b> ${DEMO[id]?'Spend two minutes with the demo above, predicting each sound before you play it.':'Spend two minutes writing the big idea in your own words.'}</li><li><b>Drill.</b> Answer ten questions on this topic. <button class="btn red sm" id="lp10">Start 10 questions</button></li><li><b>Explain.</b> Explain the big idea out loud, as if to a ${band==='y79'?'Year 8':band==='y1012'?'Year 11':'colleague'} class, in under a minute.</li></ol><div class="tmr"><span>Timer</span>${[2,5,10].map(m=>`<button class="btn alt sm" data-tm="${m}">${m} min</button>`).join('')}<b id="tmv">0:00</b></div></div><div id="lpq" class="card" hidden style="margin-top:14px"></div>${PQ[id]?`<div class="card" style="margin-top:14px"><small class="ck">Piano challenge</small><h3 id="ptq" style="margin-top:6px"></h3><div id="ptk" style="--ph:130px;margin-top:12px"></div><div class="row" style="margin-top:12px"><button class="btn" id="ptc">Check</button><button class="btn alt" id="ptx">Clear</button><button class="btn alt" id="ptn">New challenge</button></div><div class="fb" id="ptf"></div></div>`:''}</section>
<section id="s-sum"><h2>Putting it all together</h2><p>${esc(t.tip)} Tick off each success criterion once you can genuinely do it.</p><div class="scl">${p[1].map((s,i)=>`<label><input type="checkbox" data-sc="${i}"${(S.sc&&S.sc[id]&&S.sc[id][i])?' checked':''}> ${esc(s)}</label>`).join('')}</div><p style="margin-top:16px"><b>Could you teach this tomorrow?</b></p><div class="cf">${[1,2,3,4,5].map(v=>`<button data-cf="${v}" aria-pressed="${S.cf[id]===v}" aria-label="Confidence ${v} of 5">${v}</button>`).join('')}</div><div class="row" style="margin-top:16px"><button class="btn red" id="ldone">${S.done[id]?'Lesson complete':'Mark lesson complete'}</button></div></section>
<section id="s-next"><h2>Build on what you've learned</h2><div class="nxt">${nx.map(x=>`<button class="ncard" data-go="t-${x}"><small>${esc(AOF[x].n)}</small><b>${esc(TT[x].n)}</b><span>${esc(TT[x].tip)}</span></button>`).join('')}</div></section>
<section id="s-res"><h2>Resources for this lesson</h2><div class="res2"><button class="rcard" data-tab2="plan"><b>60-minute lesson plan</b><span>Ready to teach, with a copy button</span></button><button class="rcard" data-tab2="test"><b>Topic test</b><span>10 questions plus a class version</span></button><button class="rcard" data-ask="${esc('Help me revise '+t.n.toLowerCase()+': quiz me one question at a time')}"><b>Ask the tutor</b><span>Questions, examples and fact-checking</span></button></div></section>
</article><aside class="toc"><b>In this lesson</b>${toc}</aside></div>`;
 ex.slice(0,3).forEach((q,i)=>{const c=B.querySelector(`[data-chk="${i}"]`);if(c)checkCard(c,q,id)});
 if(DEMO[id])DEMO[id](B.querySelector('#dm'));
 B.querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{const s=B.querySelector('#'+b.dataset.sec);if(s)s.scrollIntoView({behavior:'smooth',block:'start'});const d=b.closest('details');if(d)d.open=false});
 B.querySelectorAll('[data-tab2]').forEach(b=>b.onclick=()=>topic(id,b.dataset.tab2));
 B.querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{S.cf[id]=+b.dataset.cf;save();hdr();B.querySelectorAll('[data-cf]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 B.querySelectorAll('[data-sc]').forEach(c=>c.onchange=()=>{S.sc=S.sc||{};const a=S.sc[id]||(S.sc[id]=[]);a[+c.dataset.sc]=c.checked;save()});
 B.querySelector('#ldone').onclick=e=>{if(!S.done[id]){S.done[id]=true;S.xp+=20;save();hdr();toast('Lesson complete: +20 XP');play([[60,64,67,72]],.5,1.6)}e.currentTarget.textContent='Lesson complete'};
 B.querySelector('#lp10').onclick=()=>{const c=B.querySelector('#lpq');c.hidden=false;Quiz(c,{src:srcT(id),n:10,title:'Practice'}).next();c.scrollIntoView({behavior:'smooth',block:'start'})};
 let tmI=null;B.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{clearInterval(tmI);let s=+b.dataset.tm*60;const v=B.querySelector('#tmv'),f=()=>{v.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};f();tmI=setInterval(()=>{s--;f();if(s<=0||!document.body.contains(v)){clearInterval(tmI);if(s<=0){play([[60,64,67,72]],.5,1.6);toast('Time! Nice work.')}}},1000)});
 if(PQ[id]){const P=makePiano(B.querySelector('#ptk'),{mode:'pick',lo:60,n:24});let task;const nt=()=>{task=null;for(let g=0;g<20&&!task;g++)task=mkPick(id);B.querySelector('#ptq').textContent=task.q;P.mode='pick';P.locked=false;P.sel.clear();P.show=new Map();P.render();B.querySelector('#ptf').innerHTML=''};
  B.querySelector('#ptc').onclick=()=>{if(P.locked)return;const want=new Set(task.ns.map(PC12)),got=new Set([...P.sel].map(m=>m%12)),ok=want.size===got.size&&[...want].every(p=>got.has(p));P.locked=true;const sh=[];P.sel.forEach(m=>sh.push({m,c:want.has(m%12)?'on':'no',l:PCN[m%12]}));task.ns.forEach(n=>{const pc=PC12(n);if(![...P.sel].some(m=>m%12===pc))sh.push({m:60+pc,c:'on',l:nm(n)})});P.mode='show';P.setShow(sh);rec(id,ok);B.querySelector('#ptf').innerHTML=`<h3 class="${ok?'y':'n'}">${ok?'Correct':'Not quite'}</h3><p>${esc(task.ex)}</p>`;play([task.ns.map(n=>60+PC12(n))],.5,1.2)};
  B.querySelector('#ptx').onclick=()=>{if(!P.locked){P.sel.clear();P.render()}};B.querySelector('#ptn').onclick=nt;nt()}}
addEventListener('scroll',()=>{const b=$('#rbar');if(curView!=='topic'||curTab!=='lesson'){b.style.width=0;return}const h=document.documentElement,p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight);b.style.width=(p*100)+'%'},{passive:true});

/* ---------- AI tutor ---------- */
const TUT={msgs:[],ctx:null,ctl:null,busy:false};let SMP=null,SMPL=null;
try{const j=JSON.parse(localStorage.getItem('musicology-chat'));if(Array.isArray(j))TUT.msgs=j.slice(-30)}catch(e){}
const csave=()=>{try{localStorage.setItem('musicology-chat',JSON.stringify(TUT.msgs.slice(-30)))}catch(e){}};
const il=s=>s.replace(/^#+\s*/,'').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>');
const md=s=>{let o='',ul=false;for(const l of esc(s).split('\n')){const m=l.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)/);if(m){if(!ul){o+='<ul>';ul=true}o+='<li>'+il(m[1])+'</li>'}else{if(ul){o+='</ul>';ul=false}if(l.trim())o+='<p>'+(/^#+\s/.test(l)?'<b>'+il(l)+'</b>':il(l))+'</p>'}}if(ul)o+='</ul>';return o};
const RULES=`You are the music theory tutor inside Musicology, an app that trains people to teach Years 7–12 and VCE Music in Victoria, Australia. You are an expert in music theory, harmony, aural skills, notation, composition, arranging, music history and styles, and music education (including Kodály, Orff, Dalcroze and Musical Futures), and you know the Victorian Curriculum and the VCE Music Study Design 2023–2027.
Rules:
- Be accurate. If you are not sure, say so plainly. Never invent facts, dates, quotes, exam details or sources. For anything about current VCAA requirements, advise checking the current study design and exam specifications.
- Use Australian terminology (crotchet, quaver, semibreve; perfect, plagal, imperfect and interrupted cadences) and give US equivalents when helpful.
- Write for a phone: short paragraphs, simple "- " bullets, **bold** for key terms, usually under 180 words unless asked for more. No tables. Write note names like C4, F#4, Bb3.
- Teach well: explain the idea, give a concrete example, and when useful end with one short question to check understanding. If the student answers a question, mark it and explain.
- When hearing or seeing notes would help (a chord, interval, scale, cadence or short melody), call play_notes. Use show_notes to display notes without sound.`;
const parseNote=s=>{const m=String(s).trim().match(/^([A-Ga-g])([#♯b♭x]*)(-?\d)?$/);if(!m)return null;let a=0;for(const c of m[2])a+=(c==='#'||c==='♯')?1:c==='x'?2:-1;return{l:L.indexOf(m[1].toUpperCase()),a,o:m[3]!=null?+m[3]:4}};
const DUR={w:4,h:2,q:1,'8':.5,'16':.25};
const parseItem=s=>{const[a,b]=String(s).trim().split(':');let d=null,dot=false;if(b){const m=b.match(/^(w|h|q|8|16)(\.)?$/);if(m){d=m[1];dot=!!m[2]}}if(/^r(est)?$/i.test(a))return d?{rest:true,d,dot}:null;const n=parseNote(a);return n&&n.l>=0?{n,d,dot}:null};
const itemStr=it=>(it.rest?'r':nm(it.n).replace('♯','#').replace('♭','b')+it.n.o)+(it.d?':'+it.d+(it.dot?'.':''):'');
function drawRhythm(el,items,clef){el.innerHTML='';const w=Math.max(260,Math.round(el.clientWidth||320)-12),h=148;
 if(window.Vex&&Vex.Flow){try{const VF=Vex.Flow,r=new VF.Renderer(el,VF.Renderer.Backends.SVG);r.resize(w,h);const c=r.getContext(),st=new VF.Stave(4,18,w-10);st.addClef(clef);st.setContext(c).draw();
  const ns=items.map(it=>{const d=(it.d||'q')+(it.dot?'d':'');const sn=it.rest?new VF.StaveNote({clef,keys:[clef==='bass'?'d/3':'b/4'],duration:d+'r'}):vfNote(VF,clef,[it.n],d);if(it.dot){try{VF.Dot.buildAndAttach([sn],{all:true})}catch(e){}}return sn});
  let beams=[];try{beams=VF.Beam.generateBeams(ns)}catch(e){}VF.Formatter.FormatAndDraw(c,st,ns);beams.forEach(b=>b.setContext(c).draw());fit(el,w,h);return}catch(e){el.innerHTML=''}}
 el.innerHTML=fbStaff({clef,g:items.filter(x=>x.n).map(x=>[x.n])},w,h)}
function noteCard(host,items,mode){const d=document.createElement('div');d.className='cv';d.innerHTML=`<div class="paper"></div><div class="ck2" style="--ph:90px;margin-top:8px"></div><button class="btn alt sm">▶ Play</button>`;host.append(d);
 const ns=items.filter(x=>x.n).map(x=>x.n),rh=items.some(x=>x.d)&&mode!=='chord',avg=ns.reduce((a,n)=>a+mid(n),0)/ns.length,s=[...ns].sort((a,b)=>mid(a)-mid(b)),clef=avg<58?'bass':'treble',pe=d.querySelector('.paper');if(rh)drawRhythm(pe,items,clef);else staffIn(pe,{clef,g:mode==='chord'?[s]:ns.map(n=>[n])});
 const P=makePiano(d.querySelector('.ck2'),{mode:'show',n:24,lo:48}),ms=ns.map(mid);P.fitTo(ms);P.setShow(ms.map((m,i)=>({m,c:'on',l:nm(ns[i])})));
 const pl=()=>{if(rh){const c=actx();if(!c)return;let t=c.currentTime+.06;const b=60/90;for(const it of items){const len=DUR[it.d||'q']*(it.dot?1.5:1)*b;if(it.n)epOn(mid(it.n),.75,t,len*.92);t+=len}}else play(mode==='chord'?[ms]:mode==='both'?[...ms,ms]:ms,.45,1)};d.querySelector('button').onclick=pl;return pl}
const toolsFor=(host,cards)=>[{name:'play_notes',description:'Plays notes aloud on the app\'s electric piano and shows them on a staff and keyboard in the chat. Use it to demonstrate a chord, interval, scale, cadence or short melody. Returns the notes shown.',inputSchema:{type:'object',properties:{notes:{type:'array',items:{type:'string'},description:'Up to 24 notes with octave, e.g. ["C4","E4","G4"]. Use # or b for accidentals. For a melody with rhythm, add a duration after a colon: w, h, q, 8 or 16, with a dot for dotted (e.g. "C4:q", "E4:8", "G4:h."), and "r:q" for a rest. Rhythms are shown in real notation.'},mode:{type:'string',enum:['chord','melody','both'],description:'chord = together; melody = one after another; both = melody then chord.'}},required:['notes']},execute:i=>{const its=(Array.isArray(i.notes)?i.notes:[]).map(parseItem).filter(Boolean).slice(0,24);if(!its.some(x=>x.n))throw new Error('No valid note names');const md2=['chord','melody','both'].includes(i.mode)?i.mode:'melody';cards.push({n:its.map(itemStr),mode:md2});const pl=noteCard(host,its,md2);pl();return{shown:its.map(itemStr)}}},
 {name:'show_notes',description:'Shows notes on a staff and keyboard in the chat without playing them (the student can tap Play). Returns the notes shown.',inputSchema:{type:'object',properties:{notes:{type:'array',items:{type:'string'}},mode:{type:'string',enum:['chord','melody']}},required:['notes']},execute:i=>{const its=(Array.isArray(i.notes)?i.notes:[]).map(parseItem).filter(Boolean).slice(0,24);if(!its.some(x=>x.n))throw new Error('No valid note names');const md2=i.mode==='chord'?'chord':'melody';cards.push({n:its.map(itemStr),mode:md2});noteCard(host,its,md2);return{shown:its.map(itemStr)}}}];
const ERR={not_granted:'The tutor needs your permission to use Claude. Close and reopen the app to be asked again.',sampling_disabled:'Claude isn\'t available for this account.',rate_limited:'You\'ve hit a usage limit. Try again in a little while.',session_expired:'Please sign in to Claude again.',refused:'I can\'t help with that one. Try rephrasing.',empty_completion:'No answer came back. Try asking a little differently.'};
function bubble(m,i){const d=document.createElement('div');d.className='msg '+(m.role==='user'?'me':'ai');if(m.role==='user'){d.textContent=m.content;return d}
 d.innerHTML=`<div class="mt">${md(m.content)}</div><div class="mx"></div>${m.src&&m.src.length?srcHTML(m.src):''}${m.ver?`<div class="ver">${md(m.ver.text)}${srcHTML(m.ver.src)}</div>`:''}<div class="ma"><button data-ver="${i}">${m.ver?'Re-verify':'Verify with sources'}</button><button data-cp="${i}">Copy</button></div>`;return d}
const srcHTML=src=>!src||!src.length?'':`<div class="src"><b>Sources</b>${src.filter(s=>/^https:\/\//.test(s.url)).slice(0,6).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title||s.url)}</a>`).join('')}</div>`;
const SUG=['What\'s the difference between a perfect and a plagal cadence?','Play me D Dorian and explain it','How do I explain compound time to Year 9?','What\'s in the VCE Music aural and written exam?'];
function crender(){const c=$('#cm');c.innerHTML='';TUT.msgs.forEach((m,i)=>{const d=bubble(m,i);c.append(d);if(m.cards)m.cards.forEach(k=>{const its=k.n.map(parseItem).filter(Boolean);if(its.some(x=>x.n))noteCard(d.querySelector('.mx'),its,k.mode)})});$('#csug').innerHTML=TUT.msgs.length?'':SUG.map(s=>`<button data-sg="${esc(s)}">${esc(s)}</button>`).join('');c.scrollTop=c.scrollHeight;$('#cctx').textContent=TUT.ctx?'About: '+TT[TUT.ctx].n:''}
function openChat(q,ctx){if(ctx!==undefined)TUT.ctx=ctx;$('#chat').hidden=false;$('#fab').hidden=true;crender();if(!SMP){$('#cnote').textContent=window.claude?'Connecting to the tutor…':'The AI tutor runs when Musicology is opened inside Claude (claude.ai or the Claude app). On your own website it would need its own AI connection.'}if(q)send(q);else setTimeout(()=>$('#cin').focus(),50)}
function closeChat(){$('#chat').hidden=true;$('#fab').hidden=false}
async function send(q){q=q.trim();if(!q||TUT.busy)return;if(!SMP){$('#cnote').textContent='The tutor isn\'t available here: open Musicology inside Claude to use it.';return}
 TUT.msgs.push({role:'user',content:q});S.askN=(S.askN||0)+1;save();$('#cin').value='';crender();const web=$('#cweb').checked&&SMPL&&SMPL.webSearch;
 const m={role:'assistant',content:'',cards:[]};const el=bubble({role:'assistant',content:'Thinking…'},TUT.msgs.length);el.querySelector('.ma').hidden=true;$('#cm').append(el);$('#cm').scrollTop=1e9;
 const ctxLine=TUT.ctx?`\nThe student is studying the lesson "${TT[TUT.ctx].n}" (${LVN[BAND[TUT.ctx]]}). Lesson points: ${TT[TUT.ctx].know.join(' ').slice(0,900)}`:'';
 const turns=[{role:'user',content:RULES+ctxLine},...TUT.msgs.slice(-12).map(x=>({role:x.role,content:x.content}))];
 TUT.busy=true;TUT.ctl=new AbortController();$('#csend').textContent='Stop';
 try{const opts={cache:false,signal:TUT.ctl.signal,onText:({text})=>{m.content=text;el.querySelector('.mt').innerHTML=md(text);$('#cm').scrollTop=1e9}};
  if(web)opts.webSearch=true;else if(SMPL&&SMPL.tools)opts.tools=toolsFor(el.querySelector('.mx'),m.cards);
  const r=await SMP(turns,opts);m.content=r.text;if(r.sources)m.src=r.sources;if(r.truncated)m.content+='\n\n(Answer cut short. Ask for the rest.)'}
 catch(e){m.content=(e&&e.text)||'';if(e&&e.code!=='cancelled')m.content+=(m.content?'\n\n':'')+(ERR[e.code]||'Something went wrong. Please try again.');if(e&&['not_granted','sampling_disabled'].includes(e.code))SMP=null}
 finally{TUT.busy=false;$('#csend').textContent='Send';if(m.content){TUT.msgs.push(m);csave()}crender()}}
async function verify(i){const m=TUT.msgs[i],q=TUT.msgs[i-1];if(!m||!SMP||TUT.busy)return;TUT.busy=true;const el=$('#cm').children[i];const v=document.createElement('div');v.className='ver';v.textContent='Checking against web sources…';el.append(v);
 try{const r=await SMP(`Fact-check this music theory tutor's answer using reliable web sources. Start with "Verdict: Accurate", "Verdict: Mostly accurate" or "Verdict: Inaccurate". Then, in under 120 words, list any corrections or important caveats. Use Australian terminology.\n\nStudent question: ${q?q.content:''}\n\nTutor answer: ${m.content}`,{webSearch:true,modelTier:'default',onText:({text})=>{v.innerHTML=md(text)}});
  m.ver={text:r.text+(SMPL&&SMPL.webSearch?'':'\n\n(Web search isn\'t available in this view, so this check is from Claude\'s own knowledge.)'),src:r.sources||[]};csave()}
 catch(e){m.ver={text:ERR[e&&e.code]||'Couldn\'t verify right now.',src:[]}}finally{TUT.busy=false;crender()}}
$('#fab').onclick=()=>openChat(null,curView==='topic'?curT:null);$('#cx').onclick=closeChat;
$('#cclr').onclick=()=>{TUT.msgs=[];csave();crender()};
$('#cform').onsubmit=e=>{e.preventDefault();if(TUT.busy){TUT.ctl&&TUT.ctl.abort();return}send($('#cin').value)};
$('#cin').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#cform').requestSubmit()}});
$('#ctb').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;if(b.dataset.act==='quiz'){const weak=ORDER.slice().sort((a,b)=>tr(a)-tr(b)).slice(0,3).map(t=>TT[t].n);send(`Quiz me one question at a time on my weakest topics: ${weak.join(', ')}. Mix theory, aural (use play_notes for listening questions) and VCE-style questions. Wait for my answer, mark it, explain briefly, then ask the next question. Start with question 1.`)}else{$('#mkf').hidden=!$('#mkf').hidden;if(!$('#mkf').hidden)$('#mkw').focus()}};
$('#mkf').onsubmit=e=>{e.preventDefault();const w=$('#mkw').value.trim();if(!w){toast('Paste your work first');return}$('#mkf').hidden=true;send(`Please mark my work like an experienced VCE Music assessor.\nType of work: ${$('#mkt').value}\nTask or question: ${$('#mkq').value.trim()||'(not given)'}\n\nMy work:\n${w}\n\nGive an estimated mark out of 10, two or three things that work well, two or three specific improvements, and one rewritten example showing an improvement. Use Australian terminology and the VCE definitions of the elements of music where relevant.`);$('#mkw').value='';$('#mkq').value=''};
$('#csug').onclick=e=>{const b=e.target.closest('[data-sg]');if(b)send(b.dataset.sg)};
$('#cm').onclick=e=>{const v=e.target.closest('[data-ver]');if(v){verify(+v.dataset.ver);return}const c=e.target.closest('[data-cp]');if(c){try{navigator.clipboard.writeText(TUT.msgs[+c.dataset.cp].content).then(()=>toast('Copied'))}catch(x){}}};
document.addEventListener('click',e=>{const a=e.target.closest('[data-ask]');if(a)openChat(a.dataset.ask,curT)});
(async()=>{try{if(window.claude&&window.claude.use){SMP=await window.claude.use('sample');if(SMP){SMPL=await SMP.limits().catch(()=>null);$('#cweb').closest('label').hidden=!(SMPL&&SMPL.webSearch);$('#cnote').textContent=''}}}catch(e){SMP=null}if(!SMP)$('#cweb').closest('label').hidden=true})();

function planText(id){const t=TT[id],p=PLANS[id];return`Musicology lesson plan: ${t.n}\n${t.lv.map(lvl).join(', ')} · 60 minutes\n\nLearning intention: ${p[0]}\n\nSuccess criteria:\n${p[1].map(x=>'- '+x).join('\n')}\n\nSequence:\n${STEPS.map((s,i)=>`${s[0]} min · ${s[1]}: ${p[2][i]}`).join('\n')}\n\nSupport: ${p[3]}\nExtension: ${p[4]}\n\nMisconceptions to watch for:\n${t.watch.map(x=>'- '+x).join('\n')}\n\nClassroom activity idea: ${t.act}`}
function plan(id,B){const t=TT[id],p=PLANS[id];
 B.innerHTML=`<div class="g2" style="margin-top:22px"><div class="card"><h3>Learning intention</h3><p style="font-size:18px">${esc(p[0])}</p><h3 style="margin-top:18px">Success criteria</h3><ul>${p[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="card" style="display:grid;gap:10px;align-content:start"><h3>At a glance</h3><p><b>60 minutes</b> · ${esc(t.lv.map(lvl).join(', '))}</p><p><b>Area:</b> ${esc(AOF[id].n)}</p><p><b>Resources:</b> keyboards or instruments, mini whiteboards, and the Musicology lesson${PQ[id]?', piano tasks':''} and test for this topic.</p><div class="row"><button class="btn red" id="cpp">Copy plan</button></div><textarea id="cpt" readonly hidden style="width:100%;min-height:180px;font:14px/1.4 Inter,sans-serif;border-radius:12px;padding:10px;border:1.5px solid var(--ln);background:var(--bg);color:var(--ink)"></textarea></div></div>
<div class="sec"><h2>Lesson sequence</h2><div class="tlx">${STEPS.map((s,i)=>`<div><div class="mn">${s[0]} min<small>${esc(s[1])}</small><div class="tbar" style="width:${s[0]/20*100}%"></div></div><p style="margin:0">${esc(p[2][i])}</p></div>`).join('')}</div></div>
<div class="g2"><div class="card"><h3>Support</h3><p>${esc(p[3])}</p></div><div class="card"><h3>Extension</h3><p>${esc(p[4])}</p></div></div>
<div class="g2"><div class="card"><h3>Misconceptions to watch for</h3><ul>${t.watch.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="card"><h3>Assessment</h3><p>Formative: the exit ticket and questioning against the success criteria during guided practice. Summative: the Musicology ${esc(t.n)} test (copy a fresh version from the Test tab for your class).</p><h3 style="margin-top:16px">Another activity</h3><p>${esc(t.act)}</p></div></div>`;
 $('#cpp').addEventListener('click',()=>copyOut(planText(id),$('#cpt')))}
function copyOut(txt,ta){const f=()=>{ta.hidden=false;ta.value=txt;ta.focus();ta.select();toast('Select all and copy')};try{navigator.clipboard.writeText(txt).then(()=>toast('Copied to clipboard'),f)}catch(e){f()}}
function testText(id){const qs=[],seen=new Set();for(let i=0;i<200&&qs.length<10;i++){const q=gen(id);if(q&&!q.staff&&!q.snd&&!q.pick&&!seen.has(q.q)){seen.add(q.q);qs.push(q)}}const L='abcd';return`Musicology test: ${TT[id].n}\nName: ____________\n\n${qs.map((q,i)=>`${i+1}. ${q.q}\n${q.opts.map((o,j)=>`   ${L[j]}) ${o}`).join('\n')}`).join('\n\n')}\n\nAnswer key\n${qs.map((q,i)=>`${i+1}. ${L[q.opts.indexOf(q.ans)]}) ${q.ans}`).join('\n')}`}
function testTab(id,B){const b=S.best['t:'+id];
 B.innerHTML=`<div class="g2" style="margin-top:22px"><div class="card"><h3>${esc(TT[id].n)} test</h3><p>Ten questions, including ${PQ[id]?'piano tasks, ':''}${['aural','dictation'].includes(id)?'listening questions, ':''}notation and theory. Your best score counts towards readiness.</p><p style="margin-top:10px"><span class="big" style="font-size:44px">${b!=null?b+'%':'–'}</span> <span class="mut">best score</span></p><div class="row" style="margin-top:12px"><button class="btn red" id="tst">Start the test</button></div></div><div class="card"><h3>Use it with a class</h3><p>Copy a fresh set of written questions with an answer key, ready to paste into a document or your learning platform.</p><div class="row" style="margin-top:12px"><button class="btn alt" id="tcp">Copy class test</button></div><textarea id="tct" readonly hidden style="width:100%;min-height:200px;margin-top:10px;font:14px/1.4 Inter,sans-serif;border-radius:12px;padding:10px;border:1.5px solid var(--ln);background:var(--bg);color:var(--ink)"></textarea></div></div><div class="card" id="tq" style="margin-top:16px" hidden></div>`;
 $('#tst').addEventListener('click',()=>{const c=$('#tq');c.hidden=false;Quiz(c,{src:srcT(id),n:10,key:'t:'+id,title:TT[id].n+' test'}).next();c.scrollIntoView({behavior:'smooth',block:'start'})});
 $('#tcp').addEventListener('click',()=>copyOut(testText(id),$('#tct')))}

/* ---------- practice ---------- */
let ses={n:0,c:0,s:0},pz=null;
$('#parea').innerHTML='<option value="all">All areas</option>'+BANDS.map(([k,n])=>`<option value="b:${k}">${n} (all)</option>`).join('')+AREAS.map(a=>`<option value="${a.id}">${esc(a.n)}</option>`).join('');
const poolOf=a=>a==='all'?ORDER:a.startsWith('b:')?ORDER.filter(t=>BAND[t]===a.slice(2)):AREAS.find(x=>x.id===a).t;
function fillTopics(){const a=$('#parea').value,ts=poolOf(a);$('#ptopic').innerHTML='<option value="mix">Smart mix (weakest first)</option>'+ts.map(t=>`<option value="${t}">${esc(TT[t].n)}</option>`).join('')}
const onAns=ok=>{ses.n++;if(ok){ses.c++;ses.s++}else ses.s=0;$('#sN').textContent=ses.n;$('#sA').textContent=Math.round(ses.c/ses.n*100)+'%';$('#sS').textContent=ses.s};
function practice(){const a=$('#parea').value,t=$('#ptopic').value,pool=poolOf(a);pz=Quiz($('#pq'),{src:t==='mix'?srcPool(pool):srcT(t),onAns});pz.next()}
$('#parea').addEventListener('change',()=>{fillTopics();practice()});$('#ptopic').addEventListener('change',practice);
function startTest(k){go('practice');const a=k.startsWith('a:')?AREAS.find(x=>x.id===k.slice(2)):null,pool=a?a.t:ORDER,n=k==='exam'?40:20,title=a?a.n+' area test':k==='exam'?'Full exam':'Mock test';
 setTimeout(()=>{pz=Quiz($('#pq'),{src:srcPool(pool),n,key:k,title,onAns,onEnd:()=>{}});pz.next();$('#pq').scrollIntoView({behavior:'smooth',block:'start'})},30)}
$('#mock').addEventListener('click',()=>startTest('mock'));$('#exam').addEventListener('click',()=>startTest('exam'));

/* ---------- ear ---------- */
let E={m:'int',adv:false,harm:false,c:null,d:false,n:0,k:0};const EK=makePiano($('#ekb'),{mode:'show',n:24,lo:48});
const ELAB={int:'Intervals',chd:'Chords',cad:'Cadences',scl:'Scales & modes',prg:'Chord progressions',mel:'Melodic dictation',rhy:'Rhythmic dictation'};
function eNew(){E.c=eGen(E.m,E.adv,E.harm);E.d=false;$('#eq').textContent=`What ${E.m==='mel'?'melody':E.m==='rhy'?'rhythm':E.c.what} did you hear?`;const op=$('#eopts');op.classList.toggle('long',!!E.c.long);op.innerHTML=E.c.opts.map((o,i)=>`<button class="opt" data-i="${i}"><kbd>${i+1}</kbd><span>${esc(o)}</span></button>`).join('');$('#efb').innerHTML='';$('#ekb').hidden=true;$('#enext').hidden=true;
 $('#emeta').textContent=`${ELAB[E.m]} · ${E.adv?'advanced':'core'} set`;$('#eharm').hidden=E.m!=='int';$('#ehint').textContent=E.m==='rhy'?'Press play: four clicks count you in, then one bar of rhythm.':E.m==='mel'?'Press play: the tonic chord sounds, then a short melody starting on do.':'Press play, listen, then choose what you heard.'}
function eAns(i){if(E.d||!E.c)return;E.d=true;const ok=E.c.opts[i]===E.c.ans;$$('#eopts .opt').forEach((b,j)=>{b.disabled=true;if(E.c.opts[j]===E.c.ans)b.classList.add('ok');else if(j===i)b.classList.add('no')});rec(['mel','rhy'].includes(E.m)?'dictation':'aural',ok);E.n++;if(ok)E.k++;$('#escore').textContent=`${E.k} of ${E.n} this session`;
 $('#efb').innerHTML=`<h3 class="${ok?'y':'n'}">${ok?'Correct':'It was: '+esc(E.c.ans)}</h3><p>${esc(E.c.ex)}</p><div class="tip"><b>Teach it:</b> ${esc(TT[['mel','rhy'].includes(E.m)?'dictation':'aural'].tip)} Press play to hear it again.</div>`;if(E.c.kb.length){$('#ekb').hidden=false;EK.fitTo(E.c.kb);EK.setShow(E.c.kb.map(m=>({m,c:'on',l:PCN[m%12]})))}$('#enext').hidden=false}
$('#eplay').addEventListener('click',()=>{if(!E.c)eNew();E.c.snd()});
$('#eopts').addEventListener('click',e=>{const b=e.target.closest('.opt');if(b)eAns(+b.dataset.i)});
$('#enext').addEventListener('click',()=>{eNew();E.c.snd()});
$('#emode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;E.m=b.dataset.m;$$('#emode button').forEach(x=>x.setAttribute('aria-pressed',x===b));eNew()});
$('#eadv').addEventListener('click',e=>{E.adv=!E.adv;e.currentTarget.setAttribute('aria-pressed',E.adv);eNew()});
$('#eharm').addEventListener('click',e=>{E.harm=!E.harm;e.currentTarget.setAttribute('aria-pressed',E.harm);eNew()});

/* ---------- piano lab ---------- */
const LR=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
$('#lkey').innerHTML=LR.map(r=>`<option>${r}</option>`).join('');
$('#lscl').innerHTML='<option value="">None</option>'+Object.entries(SC).map(([k,v])=>`<option value="${k}">${cap(v.n)}</option>`).join('');
const SOLC=['do','di','re','me','mi','fa','fi','so','le','la','te','ti'],DEGC=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const keyPc=()=>PC12(N($('#lkey').value));
const labFn=m=>{const v=$('#llab').value,o=(m%12-keyPc()+12)%12;if(v==='o')return'';if(v==='s')return SOLC[o];if(v==='n')return DEGC[o];return m%12===0?'C'+(m/12-1):LR[m%12]};
let held=new Set(),shown=new Set();
const LP=makePiano($('#lpno'),{mode:'play',lo:48,n:24,auto:true,lab:labFn,onNote:(m,on)=>{if(on){if(!held.size)shown.clear();held.add(m);shown.add(m);readout()}else held.delete(m)}});
const lab0=$('#lpno');
function readout(){const d=detect([...shown]);if(!d){$('#rnm').textContent='Play some notes';$('#rds').textContent='Chords, intervals and inversions are named as you play.';$('#rns').textContent='';$('#rst').innerHTML='';$('#rst')._g=null;return}
 $('#rnm').textContent=d.nm;$('#rds').textContent=d.ds;$('#rns').textContent=d.notes.map(n=>nm(n)+n.o).join('  ');drawGrand($('#rst'),d.notes);roS.observe($('#rst'))}
function marks(){const k=$('#lscl').value;LP.mark=new Set(k?SC[k].iv.map(x=>(keyPc()+IV[x][1])%12):[]);LP.render();pads()}
['#lkey','#lscl','#llab'].forEach(s=>$(s).addEventListener('change',marks));
$('#loct').addEventListener('change',e=>{const v=+e.target.value;LP.auto=!v;if(v){LP.n=v*12;if(LP.lo+LP.n>96)LP.lo=96-LP.n}LP.render()});
$('#octd').addEventListener('click',()=>{if(LP.lo>24){LP.lo-=12;LP.render()}});$('#octu').addEventListener('click',()=>{if(LP.lo+LP.n<96){LP.lo+=12;LP.render()}});
$('#sus').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);setSus(on)});
$('#trem').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);setTrem(on)});
$('#clr').addEventListener('click',()=>{shown.clear();held.clear();LP.setShow([]);readout()});
function pads(){const k=N($('#lkey').value),sc=$('#lscl').value,typ=sc&&SC[sc].iv.length===7?sc:'major',s=scale(k,typ).slice(0,7),T=60+PC12(k)-(PC12(k)>6?12:0),semis=SC[typ].iv.map(x=>IV[x][1]);
 $('#lpads').innerHTML=s.map((n,i)=>{const c=[i,i+2,i+4].map(j=>j<7?s[j]:{...s[j-7],o:s[j-7].o+1}),t3=(mid(c[1])-mid(c[0])+12)%12,t5=(mid(c[2])-mid(c[0])+12)%12,q=t3===4&&t5===7?'maj':t3===3&&t5===7?'min':t3===3&&t5===6?'dim':t3===4&&t5===8?'aug':null,df=semis[i]-MAJ[i],pre=df<0?'♭':df>0?'♯':'',base=['I','II','III','IV','V','VI','VII'][i];
  const rn=pre+(q==='min'||q==='dim'?base.toLowerCase():base)+(q==='dim'?'°':q==='aug'?'+':'');return`<button data-p="${i}"><b>${q?rn:'–'}</b><span>${esc(nm(n)+(q?CH[q].s:''))}</span></button>`}).join('');
 $('#lpads').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;const i=+b.dataset.p,ms=voice(T,[i,i+2,i+4],semis);play([ms],.5,1.6);shown=new Set(ms);readout();LP.setShow(ms.map(m=>({m,c:'on'})));if(Math.min(...ms)<LP.lo||Math.max(...ms)>=LP.lo+LP.n){LP.fitTo(ms);LP.render()}setTimeout(()=>LP.setShow([]),1600)}}
const KM={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12,o:13,l:14,p:15,';':16,"'":17};
const kdown=new Map();
addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('select,input,textarea'))return;const v=curView;
 if(v==='piano'){const k=e.key.toLowerCase(),o=KM[k];if(o!=null){const m=LP.lo+(LP.n>=36?12:0)+o;if(kdown.has(k))return;kdown.set(k,m);keyDown(m,.75);LP.down(m,true);e.preventDefault()}if(e.key===' '){$('#sus').click();e.preventDefault()}return}
 const d=+e.key;
 if(v==='ear'){if(d>=1&&d<=4&&E.c&&!E.d)eAns(d-1);else if((e.key==='n'||e.key==='N')&&E.d){eNew();E.c.snd()}else if(e.key==='p'||e.key==='P'){if(!E.c)eNew();E.c.snd()}return}
 const qs=$$(`#v-${v} .qz`).filter(x=>x._z&&x.offsetParent);const z=qs.length?qs[qs.length-1]._z:null;if(!z)return;if(d>=1&&d<=4&&!z.done)z.answer(d-1);else if((e.key==='n'||e.key==='N')&&z.done)qs[qs.length-1].querySelector('.zn').click()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(!kdown.has(k))return;const m=kdown.get(k);kdown.delete(k);keyUp(m);LP.down(m,false)});

/* ---------- progress ---------- */
function progress(){const ans=Object.values(S.st).reduce((a,s)=>a+s.n,0),cor=Object.values(S.st).reduce((a,s)=>a+s.c,0),tests=Object.keys(S.best).length;
 $('#phd').innerHTML=`<div><b>${$('#rdy').textContent}</b><span>teaching readiness</span></div><div><b>${LVL[level()]}</b><span>${S.xp} XP</span></div><div><b>${streak()}</b><span>day streak</span></div><div><b>${ans}</b><span>questions answered${ans?' · '+Math.round(cor/ans*100)+'% correct':''}</span></div><div><b>${tests}</b><span>tests taken</span></div><div><b>${Object.keys(S.done).length}</b><span>of ${ORDER.length} lessons complete</span></div>`;
 const f=ORDER.slice().sort((a,b)=>tr(a)-tr(b)).slice(0,5);$('#fx').innerHTML=f.map(t=>`<div><span><b>${esc(TT[t].n)}</b><br><small class="mut">${nOf(t)?Math.round(acc(t)*100)+'% recent accuracy':'Not tried yet'}</small></span><button class="btn alt sm" data-go="t-${t}">Open</button></div>`).join('');
 $('#pall').innerHTML=AREAS.map(a=>`<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(a.n)}</h3><span class="mut" style="font-size:14px">Area test best: ${S.best['a:'+a.id]!=null?S.best['a:'+a.id]+'%':'–'}</span></div><div class="tl" style="margin-top:10px">${a.t.map(t=>{const s=status(t),r=tr(t);return`<button class="tr" data-go="t-${t}" style="background:var(--bg)"><div><div class="nm">${esc(TT[t].n)}</div><div class="sb"><span class="${s[1]}">${s[0]}</span> · ${nOf(t)?Math.round(acc(t)*100)+'% of last '+Math.min(nOf(t),20):'no answers'} · confidence ${S.cf[t]||'–'}/5 · test ${S.best['t:'+t]!=null?S.best['t:'+t]+'%':'–'}</div></div><div class="bar"><i style="width:${Math.max(2,r*100)}%"></i></div><div class="pc">${Math.round(r*100)}%</div></button>`}).join('')}</div></div>`).join('')}
let rt=0;$('#rst').addEventListener('click',e=>{const b=e.currentTarget;if(Date.now()-rt<4000){S={st:{},cf:{},best:{},done:{},xp:0,days:{}};save();hdr();progress();b.textContent='Progress cleared';rt=0;setTimeout(()=>b.textContent='Reset progress',2000)}else{rt=Date.now();b.textContent='Tap again to confirm';setTimeout(()=>{if(rt)b.textContent='Reset progress'},4000)}});

/* ---------- guide ---------- */
$('#recs').innerHTML=RECS.map(([h,l])=>`<div class="card"><h3>${esc(h)}</h3><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
$('#mp').innerHTML=`<div class="mr mh"><div>Topic</div><span>Years 7–9</span><span>Years 10–12</span><span>Teaching craft</span></div>`+ORDER.map(t=>`<div class="mr"><div>${esc(TT[t].n)}</div>${['y79','y1012','tc'].map(l=>`<span class="${BAND[t]===l?'y':''}" role="img" aria-label="${BAND[t]===l?'Yes':'No'}"></span>`).join('')}</div>`).join('');

/* ---------- routing ---------- */
const VIEWS=['home','learn','practice','ear','piano','progress','guide','teach'];let curView='home';
function go(v,tab){if(tab)curTab=tab;if(location.hash.slice(1)===v)show(v);else location.hash=v}
function show(h){let v=h,tid=null;if(h.startsWith('t-')&&TT[h.slice(2)]){v='topic';tid=h.slice(2)}else if(!VIEWS.includes(h))v='home';curView=v;
 $$('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));$$('#nav button').forEach(b=>b.toggleAttribute('aria-current',false));const nb=$(`#nav button[data-v="${v==='topic'?'learn':v}"]`);if(nb)nb.setAttribute('aria-current','page');
 if(v==='home')home();if(v==='learn')learn();if(v==='topic')topic(tid);if(v==='progress')progress();if(v==='ear'&&!E.c)eNew();if(v==='practice'&&!pz)practice();if(v==='piano'){LP.render();readout();pads()}
 if(window.MU_view)MU_view(v);if(v!=='topic')window.scrollTo(0,0)}
$$('#nav button').forEach(b=>b.addEventListener('click',()=>go(b.dataset.v)));
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.dataset.go,g.dataset.tab||(g.dataset.go.startsWith('t-')?'lesson':null));return}const p=e.target.closest('[data-prac]');if(p){const t=p.dataset.prac;go('practice');setTimeout(()=>{$('#parea').value=AOF[t].id;fillTopics();$('#ptopic').value=t;practice()},30)}});
addEventListener('hashchange',()=>show(location.hash.slice(1)));
hp=makePiano($('#hpno'),{mode:'play',lo:48,n:24,auto:true,lab:m=>m%12===0?'C'+(m/12-1):''});
fillTopics();hdr();show(location.hash.slice(1)||'home');
window.MU={get S(){return S},setS:v=>{S=v},save,hdr,toast,rec,gen,srcT,srcPool,Quiz,makePiano,staffIn,drawStaff,fbStaff,TT,AOF,ORDER,go,esc,cap,detect,mkPick,pickT,tr,acc,status,level,LVL,streak,today,dk,eGen,openChat,send,lvl,PCN,ROOTN,spellMidi,planText,testText,get curView(){return curView},get LP(){return LP},readout:()=>readout(),fillTopics,practice,setPz:z=>{pz=z}};
}
