/* Musicology notation writer: tap notes onto a staff, plus writing tasks */
function makeWriter(el,o={}){
 const W={clef:o.clef||'treble',mode:o.mode||'seq',max:o.max||8,notes:(o.pre||[]).map(n=>({l:n.l,a:n.a,o:n.o,fixed:true})),acc:0,locked:false,marks:null};
 el.classList.add('wr');
 el.innerHTML=`<div class="wrs" role="img" aria-label="Staff to write on"></div><div class="wrc"><div class="seg wra" role="group" aria-label="Accidental"><button data-a="-1" aria-pressed="false">♭</button><button data-a="0" aria-pressed="true">♮</button><button data-a="1" aria-pressed="false">♯</button></div><button class="btn alt sm wru">Undo</button><button class="btn alt sm wrx">Clear</button><button class="btn alt sm wrp">▶ Play</button></div><p class="wrh">Tap the staff to place a note. Choose ♭ or ♯ first for an accidental. Tap a note again to remove it.</p>`;
 const sv=el.querySelector('.wrs'),H=150,BOT=95,base=()=>W.clef==='bass'?18:30,lo=()=>base()-5,hi=()=>base()+13,y=dn=>BOT-(dn-base())*5;
 const dnOf=n=>n.o*7+n.l,fromDn=(dn,a)=>({l:((dn%7)+7)%7,o:Math.floor(dn/7),a});
 let w=340,x0=60,slot=30;
 const xs=i=>W.mode==='chord'?x0+(w-x0-10)/2:x0+slot*(i+.5);
 W.render=()=>{w=Math.max(300,Math.round(sv.clientWidth||340));slot=(w-x0-12)/Math.max(1,W.max);let s=`<svg viewBox="0 0 ${w} ${H}" width="100%" style="display:block;touch-action:none">`;
  for(let i=0;i<5;i++)s+=`<line x1="6" x2="${w-6}" y1="${BOT-40+i*10}" y2="${BOT-40+i*10}" stroke="#444"/>`;
  s+=W.clef==='bass'?`<text x="10" y="${BOT-13}" font-size="34" font-family="'Noto Music',serif" fill="#111">𝄢</text>`:`<text x="8" y="${BOT+11}" font-size="60" font-family="'Noto Music',serif" fill="#111">𝄞</text>`;
  if(W.mode==='seq'&&!W.locked&&W.notes.length<W.max){const x=xs(W.notes.length);s+=`<line x1="${x}" x2="${x}" y1="${BOT-62}" y2="${BOT+22}" stroke="#2a4ff0" stroke-dasharray="3 4" opacity=".55"/>`}
  const list=W.mode==='chord'?[...W.notes].sort((a,b)=>dnOf(a)-dnOf(b)):W.notes;
  list.forEach((n,i)=>{const cx=W.mode==='chord'?xs(0):xs(i),d=dnOf(n),yy=y(d),col=W.marks?(W.marks[i]?'#2a4ff0':'#b3172b'):(n.fixed?'#555':'#111');
   for(let k=base()-2;k>=d;k-=2)s+=`<line x1="${cx-12}" x2="${cx+12}" y1="${y(k)}" y2="${y(k)}" stroke="#222" stroke-width="1.4"/>`;
   for(let k=base()+10;k<=d;k+=2)s+=`<line x1="${cx-12}" x2="${cx+12}" y1="${y(k)}" y2="${y(k)}" stroke="#222" stroke-width="1.4"/>`;
   const off=W.mode==='chord'&&i>0&&dnOf(list[i-1])===d-1&&(i%2)?14:0;
   s+=`<ellipse cx="${cx+off}" cy="${yy}" rx="7" ry="4.9" fill="none" stroke="${col}" stroke-width="2.6" transform="rotate(-22 ${cx+off} ${yy})"/>`;
   if(n.a)s+=`<text x="${cx-16-(W.mode==='chord'?(i%2)*9:0)}" y="${yy+5}" font-size="17" text-anchor="middle" fill="${col}">${AC(n.a)}</text>`});
  sv.innerHTML=s+'</svg>'};
 const changed=()=>{W.render();o.onChange&&o.onChange(W.get())};
 sv.addEventListener('pointerdown',e=>{if(W.locked)return;e.preventDefault();const svg=sv.querySelector('svg'),r=svg.getBoundingClientRect(),x=(e.clientX-r.left)*(w/r.width),yy=(e.clientY-r.top)*(H/r.height);
  const dn=Math.max(lo(),Math.min(hi(),Math.round((BOT-yy)/5)+base())),n=fromDn(dn,W.acc);
  if(W.mode==='chord'){const j=W.notes.findIndex(m=>dnOf(m)===dn);if(j>=0){if(W.notes[j].fixed)return;if(W.notes[j].a===W.acc)W.notes.splice(j,1);else W.notes[j].a=W.acc}else{if(W.notes.length>=W.max)return;W.notes.push(n)}}
  else{const i=Math.max(0,Math.floor((x-x0)/slot));if(i<W.notes.length){const m=W.notes[i];if(m.fixed)return;if(dnOf(m)===dn&&m.a===W.acc)W.notes.splice(i,1);else W.notes[i]=n}else{if(W.notes.length>=W.max)return;W.notes.push(n)}}
  if(Math.abs(n.a)<2&&W.notes.includes(n))epOn(mid(n),.7,undefined,.6);changed()});
 el.querySelector('.wra').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;W.acc=+b.dataset.a;el.querySelectorAll('.wra button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 el.querySelector('.wru').onclick=()=>{if(W.locked)return;for(let i=W.notes.length-1;i>=0;i--)if(!W.notes[i].fixed){W.notes.splice(i,1);break}changed()};
 el.querySelector('.wrx').onclick=()=>{if(W.locked)return;W.notes=W.notes.filter(n=>n.fixed);changed()};
 el.querySelector('.wrp').onclick=()=>{const ns=W.get();if(!ns.length)return;W.mode==='chord'?play([ns.map(mid)],.5,1.2):play(ns.map(mid),.42,.7)};
 W.get=()=>{const ns=W.notes.map(n=>({l:n.l,a:n.a,o:n.o}));return W.mode==='chord'?ns.sort((a,b)=>mid(a)-mid(b)):ns};
 W.lock=()=>{W.locked=true;el.classList.add('locked');W.render()};
 W.mark=m=>{W.marks=m;W.render()};
 W.set=ns=>{W.notes=ns.map(n=>({...n}));W.render()};
 const ro=new ResizeObserver(()=>W.render());ro.observe(sv);W.render();return W}

function writeCheck(q,ns){const key=q.wcheck==='exact'?(n=>nm(n)+n.o):nm,T=q.target;
 if(q.wcheck==='set'){const want=new Set(T.map(key));const marks=ns.map(n=>want.has(key(n)));let ok=marks.every(Boolean)&&new Set(ns.map(key)).size===want.size;if(ok&&q.rootPos)ok=key(ns[0])===key(T[0]);return{ok,marks}}
 const marks=ns.map((n,i)=>!!T[i]&&key(n)===key(T[i]));return{ok:ns.length===T.length&&marks.every(Boolean),marks}}

/* writing tasks: target notes are checked by spelling */
const wTask=(t,q,target,o)=>({t,q,write:{clef:o.clef||'treble',mode:o.mode||'seq',max:o.max||target.length,pre:o.pre||[]},target,wcheck:o.check||'names',rootPos:!!o.rootPos,ans:target.map(nm).join(' – '),ex:o.ex,opts:[]});
const WQ={
 keys(){const[k]=R(KEYS.filter(x=>Math.abs(x[1])<=5)),t=N(k,4),s=scale(t,'major');return wTask('keys',`Write the ${k} major scale ascending, starting on ${nm(t)}`,s,{pre:[s[0]],ex:`${k} major: ${s.map(nm).join(' ')}. Pattern T T S T T T S.`})},
 minor(){const r=N(R(['A','E','B','D','G','C','F']),4),ty=R(['harm','mel','nat']),s=scale(r,ty);return ok2(s)?wTask('minor',`Write ${nm(r)} ${SC[ty].n} ascending`,s,{pre:[s[0]],ex:`${nm(r)} ${SC[ty].n}: ${s.map(nm).join(' ')}. ${SC[ty].d}`}):null},
 modes(){const r=N(R(['C','D','E','F','G','A']),4),ty=R(['dor','phr','lyd','mix']),s=scale(r,ty);return wTask('modes',`Write ${nm(r)} ${SC[ty].n} ascending`,s,{pre:[s[0]],ex:`${nm(r)} ${SC[ty].n}: ${s.map(nm).join(' ')}. ${SC[ty].d}`})},
 triads(){const r=N(R(ROOTP),4),k=R(['maj','min','dim','aug']),c=chord(r,k);return ok2(c)?wTask('triads',`Write ${nm(r)} ${CH[k].n} in root position`,c,{mode:'chord',max:4,check:'set',rootPos:true,ex:`${nm(r)+CH[k].s}: ${c.map(nm).join(' – ')}, a ${CH[k].d}.`}):null},
 sevenths(){const r=N(R(['C','D','E','F','G','A','B♭']),4),k=R(['maj7','dom7','min7','hd7']),c=chord(r,k);return ok2(c)?wTask('sevenths',`Write ${nm(r)+CH[k].s} in root position`,c,{mode:'chord',max:5,check:'set',rootPos:true,ex:`${nm(r)+CH[k].s}: ${c.map(nm).join(' – ')}, a ${CH[k].d}.`}):null},
 intervals(){const r=N(R(['C','D','E','F','G','A','B♭','E♭']),4),k=R(['m3','M3','P4','P5','m6','M6','m7','M7','A4','d5']),t=up(r,k);return ok2([t])?wTask('intervals',`Write a ${IVN[k].toLowerCase()} above ${nm(r)}`,[r,t],{pre:[r],max:2,ex:`A ${IVN[k].toLowerCase()} above ${nm(r)} is ${nm(t)}: count ${IV[k][0]+1} letter names, then check ${IV[k][1]} semitones.`}):null},
 tones(){const r=N(R(['C','D','E','F','G','A','B','B♭','E♭']),4),u=Math.random()<.6,t=u?up(r,'M2'):dn(r,'M2');return ok2([t])?wTask('tones',`Write the note a tone ${u?'above':'below'} ${nm(r)}`,[r,t],{pre:[r],max:2,ex:`A tone ${u?'above':'below'} ${nm(r)} uses the ${u?'next':'previous'} letter: ${nm(t)}.`}):null},
 transposition(){const n=N(R(['C','D','E','F','G','A','B♭','E♭']),4),[inst,iv,lab]=R(TRI.filter(x=>x[1]!=='M9')),w=up(n,iv);return ok2([w])?wTask('transposition',`Concert pitch is ${nm(n)}. Write the note the ${inst} reads`,[w],{max:1,ex:`The ${inst} is written ${lab} higher: ${nm(n)} → ${nm(w)}.`}):null}
};
function mkWrite(t){try{for(let i=0;i<10;i++){const q=WQ[t]&&WQ[t]();if(q)return q}}catch(e){}return null}
