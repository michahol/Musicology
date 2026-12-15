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
const CELLS=[['ta',[1]],['ti-ti',[.5,.5]],['ta-a',[2]],['rest',[-1]],['tika-tika',[.25,.25,.25,.25]],['ti-tika',[.5,.25,.25]],['tika-ti',[.25,.25,.5]],['tim-ka',[.75,.25]]];
const blen=c=>c[1].reduce((a,b)=>a+Math.abs(b),0);
function eGen(m,adv,harm){
 if(m==='int'){const set=adv?[1,2,3,4,5,6,7,8,9,10,11,12]:[2,3,4,5,7,9,12],s=R(set),r=ri(55,66),seq=harm?[[r,r+s]]:[r,r+s];const o=set.filter(x=>x!==s).sort((a,b)=>Math.abs(a-s)-Math.abs(b-s)).slice(0,4);return{what:'interval',ans:ISN[s],opts:shuf([s,...shuf(o).slice(0,3)]).map(x=>ISN[x]),snd:()=>play(seq,.8),ex:`${ISN[s]} (${s} semitones). ${ANC[s]}`,kb:[r,r+s]}}
 if(m==='chd'){const set=adv?Object.keys(CH):['maj','min','dim','aug'],t=R(set),r=ri(55,64),ms=[0,...CH[t].iv.map(k=>IV[k][1])].map(x=>r+x);return{what:'chord quality',ans:cap(CH[t].n),opts:shuf([t,...shuf(set.filter(x=>x!==t)).slice(0,3)]).map(x=>cap(CH[x].n)),snd:()=>play([...ms,ms],.42),ex:`${cap(CH[t].n)}: ${CD[t]}`,kb:ms}}
 if(m==='cad'){const T=ri(60,66),k=R(Object.keys(CADS));let[[x,y],d]=CADS[k];if(k==='Imperfect')x=R([0,3,1]);const seq=[voice(T,[0,2,4]),null,voice(T,[x,x+2,x+4]),voice(T,[y,y+2,y+4])];return{what:'cadence',ans:k,opts:Object.keys(CADS),snd:()=>play(seq,.85),ex:`${k} cadence: ${k==='Imperfect'?RN[x]+' → V, ':''}${d}. The tonic chord plays first, then the cadence.`,kb:seq[3]}}
 if(m==='mel'){const T=ri(58,65),len=adv?5:4,top=adv?7:4,mx=adv?3:2;const walk=()=>{const a=[0];while(a.length<len){const s=ri(-mx,mx);const v=a[a.length-1]+s;if(s&&v>=0&&v<=top)a.push(v)}return a};const lab=a=>a.map(d=>SOL[d]).join(' ')+'  ·  '+a.map(d=>d===7?'8':d+1).join(' ');
  const a=walk(),os=new Set([lab(a)]);let g=0;while(os.size<4&&g++<60){const b=a.slice(),i=ri(1,len-1),v=b[i]+R([-2,-1,1,2]);if(v>=0&&v<=top){b[i]=v;os.add(lab(b))}}const ms=a.map(d=>T+MAJ[d%7]+12*Math.floor(d/7));
  return{what:'melody (as solfa and scale degrees)',ans:lab(a),opts:shuf([...os]),snd:()=>play([[T,T+4,T+7],null,...ms],.55,.7),ex:`The tonic chord plays first; the melody starts on do. Sing it back, then match the shape.`,kb:ms,long:true}}
 if(m==='rhy'){const pool=adv?CELLS:CELLS.slice(0,4);const bar=()=>{const b=[];let left=4;while(left>0){const c=R(pool.filter(x=>blen(x)<=left));b.push(c);left-=blen(c)}return b};const lab=b=>b.map(c=>c[0]).join(' | ');
  const b=bar(),os=new Set([lab(b)]);let g=0;while(os.size<4&&g++<80){const x=b.slice(),i=ri(0,x.length-1),alts=pool.filter(c=>blen(c)===blen(x[i])&&c!==x[i]);if(alts.length){x[i]=R(alts);os.add(lab(x))}else os.add(lab(bar()))}const durs=b.flatMap(c=>c[1]);
  return{what:'rhythm (one bar of 4/4)',ans:lab(b),opts:shuf([...os]).slice(0,4),snd:()=>playRhythm(durs),ex:`Four clicks count you in. Each syllable is one rhythm cell: ta = crotchet, ti-ti = two quavers, ta-a = minim, tika-tika = four semiquavers.`,kb:[],long:true}}
 const set=adv?Object.keys(SC):['major','nat','harm','mel'],t=R(set),r=ri(57,64),ms=[...SC[t].iv.map(k=>r+IV[k][1]),r+12];return{what:'scale',ans:cap(SC[t].n),opts:shuf([t,...shuf(set.filter(x=>x!==t)).slice(0,3)]).map(x=>cap(SC[x].n)),snd:()=>play(ms,.34,.6),ex:SC[t].d,kb:ms}}
const earQ=(t,m)=>{const e=eGen(m,false,false);return{t,q:`Listen, then name the ${e.what}`,ans:e.ans,opts:e.opts,ex:e.ex,snd:e.snd,auto:true,kb:e.kb,long:e.long}};
G.aural=()=>earQ('aural',R(['int','chd','cad','scl']));
G.dictation=()=>earQ('dictation',R(['mel','rhy']));

/* ---------- question sources ---------- */
function gen(t){const st=ST.filter(x=>x[0]===t);if(st.length&&Math.random()<.3){const[,q,a,d,e]=R(st);return Q(t,q,a,d,e)}for(let i=0;i<40;i++){try{const q=G[t]&&G[t]();if(q)return q}catch(e){}}const[,q,a,d,e]=R(st.length?st:ST);return Q(st.length?t:R(ST)[0],q,a,d,e)}
function mkPick(t){try{const p=PQ[t]&&PQ[t]();if(!p)return null;return{t,q:p.q,pick:true,ns:p.ns,ans:p.ns.map(nm).join(' – '),ex:p.ex,kb:p.ns.map(mid)}}catch(e){return null}}
const REL=['vce','lang','interp','analysis','perfprep','u1','u2'];
const srcT=(t,pick=true)=>{const own=ST.filter(x=>x[0]===t),thin=!G[t]||G[t]()===null;if(thin&&own.length<10){let left=shuf(own);return()=>{if(left.length){const[,q,a,d,e]=left.pop();return Q(t,q,a,d,e)}return gen(R(REL.filter(x=>x!==t)))}}
 return()=>{if(pick&&PQ[t]&&Math.random()<.2){const p=mkPick(t);if(p)return p}return gen(t)}};
const pickT=pool=>{const w=pool.map(t=>{const a=acc(t)??.5,c=S.cf[t];return 1+(nOf(t)<5?3:0)+(1-a)*4+(c?(5-c)*.5:1)});let x=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++){x-=w[i];if(x<=0)return pool[i]}return pool[0]};
const srcPool=pool=>()=>srcT(pickT(pool))();

/* ---------- quiz component ---------- */
function Quiz(root,o){
 const Z={i:0,ok:0,log:[],q:null,done:false,seen:new Set()};root._z=Z;root.classList.add('qz');
 root.innerHTML=`<div class="meta"></div>${o.n?'<div class="prog"><i style="width:0"></i></div>':''}<h2 class="q"></h2><div class="paper zst"></div><div class="zpk" hidden></div><div class="opts"></div><div class="fb" aria-live="polite"></div><div class="row" style="margin-top:16px"><button class="btn alt zh" hidden>▶ Hear it</button><button class="btn zc" hidden>Check</button><button class="btn alt zx" hidden>Clear</button><button class="btn zn" hidden>Next</button></div>`;
 const q$=s=>root.querySelector(s),pk=q$('.zpk'),P=makePiano(pk,{mode:'show',n:24,lo:60});pk.style.setProperty('--ph','130px');pk.style.marginTop='16px';
 const hear=()=>{const q=Z.q;if(!q)return;if(q.snd)q.snd();else if(q.play)play(q.play)};
 Z.next=()=>{if(o.n&&Z.i>=o.n)return end();let q;for(let k=0;k<15;k++){q=o.src();if(q&&!Z.seen.has(q.q+'|'+q.ans))break}Z.seen.add(q.q+'|'+q.ans);Z.q=q;Z.done=false;const tp=TT[q.t];
  q$('.meta').innerHTML=`<span class="pill">${esc(tp.n)}</span><span>${tp.lv.map(lvl).join(' · ')}</span>${o.n?`<span style="margin-left:auto">${o.title?esc(o.title)+' · ':''}Question ${Z.i+1} of ${o.n}</span>`:''}`;
  if(o.n)q$('.prog i').style.width=(Z.i/o.n*100)+'%';
  q$('.q').textContent=q.q;const st=q$('.zst');if(q.staff)staffIn(st,q.staff);else{st._s=null;st.innerHTML=''}
  q$('.fb').innerHTML='';q$('.zn').hidden=true;q$('.zh').hidden=!(q.snd||q.play);
  if(q.pick){pk.hidden=false;P.mode='pick';P.locked=false;P.sel.clear();P.show=new Map();P.lo=60;P.n=24;P.render();q$('.opts').innerHTML='';q$('.zc').hidden=false;q$('.zx').hidden=false}
  else{pk.hidden=true;q$('.zc').hidden=true;q$('.zx').hidden=true;const op=q$('.opts');op.classList.toggle('long',!!q.long||q.opts.some(x=>x.length>26));op.innerHTML=q.opts.map((x,i)=>`<button class="opt" data-i="${i}"><kbd>${i+1}</kbd><span>${esc(x)}</span></button>`).join('')}
  if(q.auto)setTimeout(hear,250)};
 const after=(ok,your)=>{Z.done=true;Z.i++;if(ok)Z.ok++;Z.log.push({t:Z.q.t,q:Z.q.q,ans:Z.q.ans,your,ok});rec(Z.q.t,ok);o.onAns&&o.onAns(ok);
  q$('.fb').innerHTML=`<h3 class="${ok?'y':'n'}">${ok?'Correct':'Not quite. Answer: '+esc(Z.q.ans)}</h3><p>${esc(Z.q.ex)}</p><div class="tip"><b>Teach it:</b> ${esc(TT[Z.q.t].tip)}</div>`;
  q$('.zn').hidden=false;q$('.zn').textContent=o.n&&Z.i>=o.n?'See results':'Next question';q$('.zn').focus({preventScroll:true})};
 Z.answer=i=>{if(Z.done||!Z.q||Z.q.pick)return;const ok=Z.q.opts[i]===Z.q.ans;root.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(Z.q.opts[j]===Z.q.ans)b.classList.add('ok');else if(j===i)b.classList.add('no')});
  if(Z.q.kb&&Z.q.kb.length){pk.hidden=false;P.mode='show';P.fitTo(Z.q.kb);const names={};if(Z.q.staff&&Z.q.staff.g)Z.q.staff.g.flat().forEach(n=>names[mid(n)]=nm(n));P.setShow(Z.q.kb.map(m=>({m,c:'on',l:names[m]||PCN[m%12]})))}
  after(ok,Z.q.opts[i])};
 const check=()=>{if(Z.done)return;const q=Z.q,want=new Set(q.ns.map(PC12)),got=new Set([...P.sel].map(m=>m%12));const ok=want.size===got.size&&[...want].every(p=>got.has(p));P.locked=true;
  const sh=[];P.sel.forEach(m=>sh.push({m,c:want.has(m%12)?'on':'no',l:PCN[m%12]}));const shown=new Set([...P.sel].map(m=>m%12));q.ns.forEach(n=>{const pc=PC12(n);if(!shown.has(pc)){let m=60+pc;sh.push({m,c:'on',l:nm(n)})}});
  P.mode='show';P.setShow(sh);q$('.zc').hidden=true;q$('.zx').hidden=true;after(ok,[...P.sel].sort((a,b)=>a-b).map(m=>PCN[m%12]).join(' – ')||'(nothing)')};
 q$('.opts').addEventListener('click',e=>{const b=e.target.closest('.opt');if(b)Z.answer(+b.dataset.i)});
 q$('.zc').addEventListener('click',check);q$('.zx').addEventListener('click',()=>{P.sel.clear();P.render()});
 q$('.zh').addEventListener('click',hear);q$('.zn').addEventListener('click',()=>Z.next());
 function end(){const pct=Math.round(Z.ok/o.n*100);if(o.key){S.best[o.key]=Math.max(S.best[o.key]||0,pct);save();hdr()}
  const by={};Z.log.forEach(l=>{const r=by[l.t]||(by[l.t]=[0,0]);r[1]++;if(l.ok)r[0]++});pk.hidden=true;q$('.zst').innerHTML='';q$('.zst')._s=null;q$('.opts').innerHTML='';q$('.zh').hidden=true;
  q$('.meta').innerHTML=`<span class="pill">${esc(o.title||'Test')} complete</span>`;if(o.n)q$('.prog i').style.width='100%';
  q$('.q').innerHTML=`<span class="big">${pct}%</span><br><span style="font-size:.7em">${Z.ok} of ${o.n} correct${o.key&&S.best[o.key]===pct?' · best score':''}</span>`;
  q$('.fb').innerHTML=`<p>${pct>=85?'Excellent: classroom-ready on this material.':pct>=60?'Solid. Review the misses below, then retake.':'This is a gap worth closing. Work through the lesson, then retake.'}</p><div class="res">${Object.entries(by).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([t,[c,n]])=>`<div><span>${esc(TT[t].n)}</span><b class="${c/n<.6?'st-g':c===n?'st-r':''}">${c}/${n}</b></div>`).join('')}</div><h3 style="margin-top:18px;font-size:20px">Review</h3><div class="rv">${Z.log.map((l,i)=>`<div><b>${i+1}.</b> ${esc(l.q)}<br>${l.ok?`<span class="v">✓ ${esc(l.ans)}</span>`:`<span class="x">✗ ${esc(l.your)}</span> · <span class="v">${esc(l.ans)}</span>`}</div>`).join('')}</div>`;
  const zn=q$('.zn');zn.hidden=false;zn.textContent='Try again';zn.onclick=()=>{zn.onclick=null;Quiz(root,o).next()};o.onEnd&&o.onEnd(pct)}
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
function lesson(id,B){const t=TT[id];const ex=[];const seen=new Set();for(let i=0;i<20&&ex.length<3;i++){const q=gen(id);if(q&&!seen.has(q.q+q.ans)){seen.add(q.q+q.ans);ex.push(q)}}
 B.innerHTML=`<div class="bi"><small>Big idea</small><h2>${esc(t.tip)}</h2></div>
<div class="g2"><div class="card"><h3>What you need to know</h3><ul>${t.know.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="card" style="display:grid;gap:16px;align-content:start"><div><h3>How to explain it</h3><p>${esc(t.how)}</p></div><div><h3>Classroom activity</h3><p>${esc(t.act)}</p></div></div></div>
<div class="sec"><h2>Worked examples</h2><div class="we">${ex.map((q,i)=>`<div class="card" data-we="${i}"><b>${esc(q.q)}</b><div class="paper"></div><div class="row"><button class="btn alt sm" data-rev="${i}">Show answer</button>${q.snd||q.play?`<button class="btn alt sm" data-hear="${i}">▶ Hear it</button>`:''}</div><div class="ans"><p><b style="color:var(--acc)">${esc(q.ans)}</b></p><p class="mut">${esc(q.ex)}</p></div></div>`).join('')}</div></div>
${PQ[id]?`<div class="sec card"><h2 style="font-size:26px;margin-bottom:6px">Try it on the piano</h2><p class="mut" style="margin-bottom:12px">Tap the keys to select notes (any octave), then check.</p><h3 id="ptq"></h3><div id="ptk" style="--ph:140px;margin-top:12px"></div><div class="row" style="margin-top:12px"><button class="btn" id="ptc">Check</button><button class="btn alt" id="ptx">Clear</button><button class="btn alt" id="ptn">New task</button></div><div class="fb" id="ptf"></div></div>`:''}
<div class="g2"><div class="card"><h3>Misconceptions to watch for</h3><ul>${t.watch.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="card"><h3>Could you teach this tomorrow?</h3><p class="mut" style="margin-bottom:10px">Rate yourself honestly: 1 = not yet, 5 = confidently.</p><div class="cf">${[1,2,3,4,5].map(v=>`<button data-cf="${v}" aria-pressed="${S.cf[id]===v}" aria-label="Confidence ${v} of 5">${v}</button>`).join('')}</div><div class="row" style="margin-top:14px"><button class="btn red" id="ldone">${S.done[id]?'Lesson complete':'Mark lesson complete'}</button></div></div></div>
<div class="sec"><h2>Quick check</h2><div class="card" id="qc"><p class="mut" style="margin-bottom:12px">Five questions to check the lesson stuck.</p><button class="btn red" id="qcs">Start quick check</button></div></div>`;
 ex.forEach((q,i)=>{const c=B.querySelector(`[data-we="${i}"] .paper`);if(q.staff)staffIn(c,q.staff)});
 B.querySelectorAll('[data-rev]').forEach(b=>b.addEventListener('click',()=>{b.closest('.card').classList.toggle('open');b.textContent=b.closest('.card').classList.contains('open')?'Hide answer':'Show answer'}));
 B.querySelectorAll('[data-hear]').forEach(b=>b.addEventListener('click',()=>{const q=ex[+b.dataset.hear];q.snd?q.snd():play(q.play)}));
 B.querySelectorAll('[data-cf]').forEach(b=>b.addEventListener('click',()=>{S.cf[id]=+b.dataset.cf;save();hdr();B.querySelectorAll('[data-cf]').forEach(x=>x.setAttribute('aria-pressed',x===b))}));
 $('#ldone').addEventListener('click',e=>{if(!S.done[id]){S.done[id]=true;S.xp+=20;save();hdr();toast('Lesson complete: +20 XP')}e.currentTarget.textContent='Lesson complete'});
 $('#qcs').addEventListener('click',()=>{const z=Quiz($('#qc'),{src:srcT(id),n:5,title:'Quick check'});z.next()});
 if(PQ[id]){const P=makePiano($('#ptk'),{mode:'pick',lo:60,n:24});let task;const nt=()=>{task=mkPick(id);let g=0;while(!task&&g++<20)task=mkPick(id);$('#ptq').textContent=task.q;P.mode='pick';P.locked=false;P.sel.clear();P.show=new Map();P.render();$('#ptf').innerHTML=''};
  $('#ptc').addEventListener('click',()=>{if(P.locked)return;const want=new Set(task.ns.map(PC12)),got=new Set([...P.sel].map(m=>m%12)),ok=want.size===got.size&&[...want].every(p=>got.has(p));P.locked=true;const sh=[];P.sel.forEach(m=>sh.push({m,c:want.has(m%12)?'on':'no',l:PCN[m%12]}));task.ns.forEach(n=>{const pc=PC12(n);if(![...P.sel].some(m=>m%12===pc))sh.push({m:60+pc,c:'on',l:nm(n)})});P.mode='show';P.setShow(sh);rec(id,ok);$('#ptf').innerHTML=`<h3 class="${ok?'y':'n'}">${ok?'Correct':'Not quite'}</h3><p>${esc(task.ex)}</p>`;play([task.ns.map(n=>{let m=60+PC12(n);return m})],.5,1.2)});
  $('#ptx').addEventListener('click',()=>{if(!P.locked){P.sel.clear();P.render()}});$('#ptn').addEventListener('click',nt);nt()}}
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
const ELAB={int:'Intervals',chd:'Chords',cad:'Cadences',scl:'Scales & modes',mel:'Melodic dictation',rhy:'Rhythmic dictation'};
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
const VIEWS=['home','learn','practice','ear','piano','progress','guide'];let curView='home';
function go(v,tab){if(tab)curTab=tab;if(location.hash.slice(1)===v)show(v);else location.hash=v}
function show(h){let v=h,tid=null;if(h.startsWith('t-')&&TT[h.slice(2)]){v='topic';tid=h.slice(2)}else if(!VIEWS.includes(h))v='home';curView=v;
 $$('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));$$('#nav button').forEach(b=>b.toggleAttribute('aria-current',false));const nb=$(`#nav button[data-v="${v==='topic'?'learn':v}"]`);if(nb)nb.setAttribute('aria-current','page');
 if(v==='home')home();if(v==='learn')learn();if(v==='topic')topic(tid);if(v==='progress')progress();if(v==='ear'&&!E.c)eNew();if(v==='practice'&&!pz)practice();if(v==='piano'){LP.render();readout();pads()}
 if(v!=='topic')window.scrollTo(0,0)}
$$('#nav button').forEach(b=>b.addEventListener('click',()=>go(b.dataset.v)));
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.dataset.go,g.dataset.tab||(g.dataset.go.startsWith('t-')?'lesson':null));return}const p=e.target.closest('[data-prac]');if(p){const t=p.dataset.prac;go('practice');setTimeout(()=>{$('#parea').value=AOF[t].id;fillTopics();$('#ptopic').value=t;practice()},30)}});
addEventListener('hashchange',()=>show(location.hash.slice(1)));
hp=makePiano($('#hpno'),{mode:'play',lo:48,n:24,auto:true,lab:m=>m%12===0?'C'+(m/12-1):''});
fillTopics();hdr();show(location.hash.slice(1)||'home');
}
