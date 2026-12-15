/* Musicology extras: review, daily challenge, writer, exam simulator, teaching tools, instruments, achievements, install */
{
const M=window.MU,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=M.esc,S=()=>M.S,TT=M.TT;
const day=86400000,now=()=>Date.now();
S().set=S().set||{};S().rv=S().rv||{};S().daily=S().daily||{};S().ach=S().ach||{};

/* ---------- downloads ---------- */
let DL=null;(async()=>{try{if(window.claude&&window.claude.use)DL=await window.claude.use('downloads')}catch(e){DL=null}})();
async function saveFile(name,data,type){const blob=data instanceof Blob?data:new Blob([data],{type});try{if(DL){await DL.save({filename:name,data:blob});M.toast('Saved '+name);return}}catch(e){if(e&&e.code==='cancelled')return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}catch(e){M.toast('Download not available here')}}
const copy=(t,ta)=>{try{navigator.clipboard.writeText(t).then(()=>M.toast('Copied to clipboard'),()=>{if(ta){ta.hidden=false;ta.value=t;ta.select()}})}catch(e){if(ta){ta.hidden=false;ta.value=t}}};

/* ---------- smart review (spaced repetition) ---------- */
const BOX=[1,3,7,14,30];
const qKey=q=>q.t+'|'+q.q+'|'+q.ans;
const storable=q=>!q.snd&&!q.pick&&q.opts;
window.MU_onAnswer=(q,ok,o)=>{const st=S();st.rv=st.rv||{};const k=qKey(q),it=st.rv[k];
 if(q.write&&ok)st.wOK=(st.wOK||0)+1;
 if(!ok&&storable(q)){const c=JSON.parse(JSON.stringify(q));st.rv[k]={q:c,box:0,due:now()+day}}
 else if(ok&&it){it.box++;if(o&&o.review)st.rvOK=(st.rvOK||0)+1;if(it.box>=BOX.length)delete st.rv[k];else it.due=now()+BOX[it.box]*day}
 M.save();checkAch()};
const dueList=()=>Object.values(S().rv||{}).filter(x=>x.due<=now());
const reviewCount=()=>dueList().length;
function startReview(){const d=shuf(dueList());if(!d.length){M.toast('Nothing due for review. Nice work!');return}M.go('practice');setTimeout(()=>{let i=0;const z=M.Quiz($('#pq'),{src:()=>{const it=d[i++%d.length];return JSON.parse(JSON.stringify(it.q))},n:Math.min(20,d.length),review:true,title:'Review',again:false,onEnd:()=>{sideUpd()}});M.setPz(z);z.next();$('#pq').scrollIntoView({behavior:'smooth',block:'start'})},40)}

/* ---------- daily challenge (same 10 questions for everyone each day) ---------- */
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function withSeed(seed,fn){const r=Math.random;Math.random=mulberry(seed);try{return fn()}finally{Math.random=r}}
function dailyQs(){const d=M.today(),seed=[...d].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);return withSeed(seed,()=>{const pool=M.ORDER.filter(t=>G[t]&&t!=='pedagogy'),qs=[],seen=new Set();let g=0;while(qs.length<10&&g++<200){const t=R(pool),q=M.srcT(t)();if(q&&!seen.has(q.q+q.ans)){seen.add(q.q+q.ans);qs.push(q)}}return qs})}
const dailyStreak=()=>{const d=new Date();if(!S().daily[M.dk(d)])d.setDate(d.getDate()-1);let n=0;while(S().daily[M.dk(d)]){n++;d.setDate(d.getDate()-1)}return n};
function startDaily(){const td=M.today();M.go('practice');setTimeout(()=>{const qs=dailyQs();let i=0;const z=M.Quiz($('#pq'),{src:()=>qs[i++],n:qs.length,key:'daily',title:'Daily challenge '+td,again:false,
 endNote:(pct,Z)=>{S().daily[td]={s:Z.ok};M.save();checkAch();const sq=Z.log.map(l=>l.ok?'■':'□').join('');const txt=`Musicology daily challenge ${td}: ${Z.ok}/10 ${sq}`;window._share=txt;return`<div class="tip"><b>Daily streak: ${dailyStreak()} day${dailyStreak()===1?'':'s'}.</b> Share your score: <code>${esc(txt)}</code> <button class="btn alt sm" data-share>Copy</button></div>`}});M.setPz(z);z.next();$('#pq').scrollIntoView({behavior:'smooth',block:'start'})},40)}
document.addEventListener('click',e=>{if(e.target.closest('[data-share]')&&window._share)copy(window._share)});

/* ---------- notation writer practice ---------- */
function startWriter(){M.go('practice');setTimeout(()=>{const z=M.Quiz($('#pq'),{src:()=>{for(let k=0;k<20;k++){const q=mkWrite(R(Object.keys(WQ)));if(q)return q}return mkWrite('keys')},title:'Notation writer'});M.setPz(z);z.next();$('#pq').scrollIntoView({behavior:'smooth',block:'start'})},40)}

/* ---------- VCE-style exam simulator ---------- */
const GR=p=>p>=90?'A+':p>=80?'A':p>=70?'B+':p>=60?'B':p>=50?'C+':p>=40?'C':p>=30?'D':'E';
function simPlan(){const A=['int','int','chd','chd','cad','cad','scl','prg','mel','rhy'].map(m=>()=>{const e=M.eGen(m,false,false);return{t:['mel','rhy'].includes(m)?'dictation':'aural',q:`Listen, then identify the ${e.what}`,ans:e.ans,opts:e.opts,ex:e.ex,snd:e.snd,auto:true,kb:e.kb,long:e.long,sec:'Section A: Aural'}});
 const B=['lang','intervals','harmony','minor','modes','sevenths','extended','rhythm','metre','transposition'].map(t=>()=>{const q=M.gen(t);q.sec='Section B: Music language';return q});
 B.push(()=>{const q=mkWrite(R(['keys','minor','triads','intervals']));q.sec='Section B: Music language';return q},()=>{const q=mkWrite(R(['sevenths','modes','transposition']))||mkWrite('keys');q.sec='Section B: Music language';return q});
 const C=['analysis','interp','devices','texture','form','expression','styles','lang'].map(t=>()=>{const q=M.gen(t);q.sec='Section C: Analysis and terminology';return q});return[...A,...B,...C]}
function simIntro(){M.go('practice');setTimeout(()=>{const c=$('#pq');c.classList.remove('qz');c.innerHTML=`<span class="pill">VCE-style exam simulator</span><h2 class="q">A timed aural and written paper</h2><ul style="margin:0 0 14px;padding-left:1.2em;line-height:1.7"><li><b>Section A, Aural:</b> 10 listening questions. Each excerpt plays automatically and can be played at most 3 times.</li><li><b>Section B, Music language:</b> 12 theory and notation-writing questions.</li><li><b>Section C, Analysis and terminology:</b> 8 questions.</li><li>45 minutes. At the end you get a marking guide and a predicted grade.</li></ul><p class="mut" style="font-size:14px">The predicted grade is Musicology's estimate from your percentage, not an official VCAA grade. Real exams differ in format: check the current VCAA exam specifications and past papers.</p><button class="btn red" id="simgo">Start the exam</button>`;
 $('#simgo').onclick=()=>{const plan=simPlan();let i=0;const z=M.Quiz(c,{src:()=>{for(let k=0;k<5;k++){try{const q=plan[i]();if(q){i++;return q}}catch(e){}}i++;return M.gen('lang')},n:plan.length,limit:3,timer:45*60,key:'sim',title:'Exam',again:false,restart:simIntro,
  endNote:pct=>{checkAch();return`<div class="tip"><b>Predicted grade: ${GR(pct)}</b> (${pct}%). This is an estimate from your score, not an official VCAA grade.</div>`}});M.setPz(z);z.next()}},40)}

/* ---------- practice sidebar + home cards ---------- */
const side=$('#v-practice aside');
const sx=document.createElement('div');sx.innerHTML=`<h3 style="margin-top:20px">More ways to practise</h3><div class="sbtn"><button class="btn alt" id="xrev">Review mistakes</button><button class="btn alt" id="xday">Daily challenge</button><button class="btn alt" id="xwr">Notation writer</button><button class="btn red" id="xsim">VCE exam simulator</button></div>`;side.append(sx);
$('#xrev').onclick=startReview;$('#xday').onclick=startDaily;$('#xwr').onclick=startWriter;$('#xsim').onclick=simIntro;
function sideUpd(){const n=reviewCount();$('#xrev').textContent=n?`Review mistakes (${n} due)`:'Review mistakes';$('#xday').textContent=S().daily[M.today()]?`Daily challenge: done (${S().daily[M.today()].s}/10)`:'Daily challenge'}
const hc=document.createElement('div');hc.className='sec hcards';$('#v-home .wrap .sec').before(hc);
function homeCards(){const n=reviewCount(),d=S().daily[M.today()],ds=dailyStreak();hc.innerHTML=`<button class="hcard" id="hday"><small>Daily challenge</small><b>${d?`Done today: ${d.s}/10`:'Today\'s 10 questions'}</b><span>${ds?`${ds}-day challenge streak`:'Same questions for everyone today'}</span></button><button class="hcard" id="hrev"><small>Smart review</small><b>${n?`${n} question${n===1?'':'s'} due`:'All caught up'}</b><span>Mistakes come back after 1, 3, 7, 14 and 30 days</span></button><button class="hcard" id="hsim"><small>VCE-style exam</small><b>${S().best.sim!=null?`Best: ${S().best.sim}% (${GR(S().best.sim)})`:'Exam simulator'}</b><span>Timed aural and written paper with a predicted grade</span></button>`;
 $('#hday').onclick=startDaily;$('#hrev').onclick=startReview;$('#hsim').onclick=simIntro}

/* ---------- ear: melody writing on the staff ---------- */
const ecard=document.createElement('div');ecard.className='card sec';ecard.innerHTML=`<h2 style="font-size:26px">Melody writing</h2><p class="mut" style="margin:4px 0 12px">You'll hear the tonic chord, then a four-note melody. The first note is written for you: write the other three on the staff.</p><div class="row"><button class="btn red" id="mwp">▶ Play</button><button class="btn alt" id="mwn">New melody</button><span class="mut" id="mwk"></span></div><div id="mww" style="margin-top:12px"></div><div class="row" style="margin-top:10px"><button class="btn" id="mwc">Check</button></div><div class="fb" id="mwf"></div>`;
$('#v-ear .wrap').append(ecard);
let MW=null,mwT=null;
function mwNew(){const k=R(['C','G','F','D']),t=N(k,4),s=scale(t,'major'),deg=[0];while(deg.length<4){const v=deg[deg.length-1]+R([-2,-1,1,2]);if(v>=0&&v<=5)deg.push(v)}mwT={k,ns:deg.map(d=>s[d]),T:mid(t)};$('#mwk').textContent=`Key: ${k} major`;$('#mwf').innerHTML='';MW=makeWriter($('#mww'),{mode:'seq',max:4,pre:[mwT.ns[0]]})}
const mwPlay=()=>{const T=mwT.T;play([[T,T+4,T+7],null,...mwT.ns.map(mid)],.6,.7)};
$('#mwp').onclick=mwPlay;$('#mwn').onclick=()=>{mwNew();mwPlay()};
$('#mwc').onclick=()=>{if(!MW||MW.locked)return;const ns=MW.get();if(ns.length<4){M.toast('Write all four notes first');return}const r=writeCheck({wcheck:'exact',target:mwT.ns},ns);MW.lock();MW.mark(r.marks);M.rec('dictation',r.ok);window.MU_onAnswer({t:'dictation',q:'melody',ans:'',write:1,opts:null},r.ok,{});
 $('#mwf').innerHTML=`<h3 class="${r.ok?'y':'n'}">${r.ok?'Correct!':'Not quite'}</h3><p>The melody was ${mwT.ns.map(n=>nm(n)+n.o).join(', ')}. ${r.ok?'':'Play it again and sing along, listening for steps versus leaps.'}</p>`};
mwNew();

/* ---------- instruments, metronome, drone, guitar (piano lab) ---------- */
const INST=[['rhodes','Rhodes suitcase'],['piano','Grand piano'],['organ','Organ'],['strings','Strings'],['guitar','Nylon guitar']];
const instSel=id=>`<select class="in" id="${id}" aria-label="Instrument">${INST.map(([k,n])=>`<option value="${k}"${(S().set.inst||'rhodes')===k?' selected':''}>${n}</option>`).join('')}</select>`;
const setInstr=k=>{S().set.inst=k;M.save();setInst(k);$$('.isel').forEach(s=>s.value=k);$$('.pcase .lid b').forEach(b=>b.textContent=INST.find(x=>x[0]===k)[1])};
const lab=$('#v-piano .lab');
const tools=document.createElement('div');tools.className='g2';tools.style.marginTop='0';
tools.innerHTML=`<div class="card"><h3>Sound</h3><label class="fld">Instrument${instSel('isel1')}</label><h3 style="margin-top:18px">Drone</h3><p class="mut" style="font-size:15px;margin-bottom:8px">Hold a tonic under your playing for modes, intonation and improvising.</p><div class="dctl"><select class="in" id="drn">${['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'].map((x,i)=>`<option value="${48+i}">${x}</option>`).join('')}</select><button class="tg" id="drb" aria-pressed="false">Drone off</button></div></div>
<div class="card"><h3>Metronome</h3><div class="mbeat" id="mbt"></div><div class="dctl"><input type="range" id="mbpm" min="40" max="220" value="90" aria-label="Tempo"><b id="mbv" style="font:600 22px Fraunces,Georgia,serif;min-width:4.5em">90 bpm</b></div><div class="dctl" style="margin-top:8px"><select class="in" id="mts">${['2/4','3/4','4/4','5/4','6/8','7/8','9/8','12/8'].map(x=>`<option${x==='4/4'?' selected':''}>${x}</option>`).join('')}</select><select class="in" id="msub"><option value="1">Beats only</option><option value="2">Quavers</option><option value="3">Triplets</option><option value="4">Semiquavers</option></select></div><div class="dctl" style="margin-top:8px"><button class="btn red sm" id="mgo">Start</button><button class="btn alt sm" id="mtap">Tap tempo</button></div><p class="mut" style="font-size:14px;margin-top:8px">In compound time (6/8, 9/8, 12/8) the beat is the dotted crotchet.</p></div>`;
lab.append(tools);
const gcard=document.createElement('div');gcard.className='card';gcard.innerHTML=`<h3>On the guitar</h3><p class="mut" style="font-size:15px;margin-bottom:8px">Whatever you play or show on the piano appears here on a guitar neck, with the open chord shape when there is one.</p><div id="gfb"></div><div id="gcd" style="margin-top:10px"></div>`;lab.append(gcard);
const GF=makeFretboard($('#gfb'));
function guitarSync(){const ms=[...document.querySelectorAll('#lpno .on,#lpno .dn')].map(k=>+k.dataset.m);let items=[];const nmTxt=$('#rnm').textContent;
 const sclK=$('#lscl').value;if(sclK){const k=PC12(N($('#lkey').value));items=SC[sclK].iv.map((x,i)=>({pc:(k+IV[x][1])%12,l:'',root:i===0}))}
 const d=M.detect(window._shown||[]);if(d&&d.notes)items=d.notes.map((n,i)=>({pc:PC12(n),l:nm(n),root:i===0&&!/\//.test(d.nm)}));
 GF.show(items);const sym=d?d.nm.split('/')[0]:'';$('#gcd').innerHTML=sym&&SHAPES[sym]?chordDiagram(sym):''}
setInterval(()=>{if(M.curView==='piano'){const t=$('#rns').textContent;if(t!==window._lastR){window._lastR=t;window._shown=t.trim()?t.trim().split(/\s+/).map(s=>{const m=s.match(/^([A-G][♯♭]{0,2})(-?\d)$/);if(!m)return null;return mid(N(m[1],+m[2]))}).filter(x=>x!=null):[];guitarSync()}}},250);
['#lkey','#lscl'].forEach(s=>$(s).addEventListener('change',()=>setTimeout(guitarSync,30)));
$('#isel1').classList.add('isel');$('#isel1').onchange=e=>setInstr(e.target.value);
$('#drb').onclick=e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.textContent=on?'Drone on':'Drone off';on?droneOn(+$('#drn').value):droneOff()};
$('#drn').onchange=()=>{if($('#drb').getAttribute('aria-pressed')==='true')droneOn(+$('#drn').value)};
const mUpd=()=>{const[t,b]=$('#mts').value.split('/').map(Number);METRO.top=t;METRO.bot=b;METRO.sub=+$('#msub').value;METRO.bpm=+$('#mbpm').value;$('#mbv').textContent=METRO.bpm+' bpm';const g=metroGroups();$('#mbt').innerHTML=Array.from({length:g.beats},(_,i)=>`<i data-b="${i}"></i>`).join('')};
['#mts','#msub','#mbpm'].forEach(s=>$(s).addEventListener('input',mUpd));mUpd();
METRO.onTick=(b,isB)=>{if(!isB)return;$$('#mbt i').forEach((x,i)=>x.classList.toggle('on',i===b))};
$('#mgo').onclick=e=>{if(METRO.on){metroStop();e.currentTarget.textContent='Start';$$('#mbt i').forEach(x=>x.classList.remove('on'))}else{mUpd();metroStart();e.currentTarget.textContent='Stop'}};
let taps=[];$('#mtap').onclick=()=>{const t=performance.now();taps=taps.filter(x=>t-x<3000);taps.push(t);if(taps.length>1){const iv=(taps[taps.length-1]-taps[0])/(taps.length-1),bpm=Math.max(40,Math.min(220,Math.round(60000/iv)));$('#mbpm').value=bpm;mUpd()}};
const hl=$('#v-home .pcase .lid');const hs=document.createElement('span');hs.innerHTML=instSel('isel0');hl.insertBefore(hs,hl.lastElementChild);$('#isel0').classList.add('isel','mini');$('#isel0').onchange=e=>setInstr(e.target.value);
setInstr(S().set.inst||'rhodes');

/* ---------- class mode ---------- */
const setCls=on=>{document.body.classList.toggle('cls',on);S().set.cls=on;M.save();$$('[data-cls]').forEach(b=>{b.setAttribute('aria-pressed',on);b.textContent=on?'Class mode: on':'Class mode: off'})};

/* ---------- teaching tools: data ---------- */
const YEARS={7:['staff','rhythm','tones','expression','texture','notation','aural','composition'],8:['metre','keys','form','styles','triads','aural','composition','notation'],9:['keys','triads','devices','styles','form','texture','composition','aural'],10:['minor','intervals','modes','harmony','devices','analysis','composition','dictation'],11:['u1','u2','harmony','sevenths','extended','lang','interp','dictation','analysis','composition','transposition','modes'],12:['cp','rp','inq','comp34','lang','dictation','interp','perfprep','modulation','nct','voiceleading','analysis']};
const RUB={perf:['Performance',[['Technical accuracy','pitch, rhythm and instrumental or vocal technique'],['Expression and interpretation','dynamics, articulation, phrasing and tone'],['Stylistic understanding','the conventions of the style or genre'],['Ensemble and presentation','balance, communication and stage presence']]],
 comp:['Composition or arrangement',[['Use of elements and devices','purposeful use of rhythm, pitch, texture, timbre, form and devices'],['Development of ideas','motifs developed through repetition, variation and contrast'],['Structure and coherence','clear form and phrasing with a convincing ending'],['Documentation','accurate notation, lead sheet or DAW documentation, and explanation of choices']]],
 analysis:['Written analysis or listening response',[['Musical evidence','specific, accurate evidence with time or bar references'],['Terminology','precise use of the elements of music and compositional devices'],['Explanation of effect','links between musical choices and their effect or intention'],['Organisation','clear claim–evidence–effect structure']]],
 aural:['Aural and theory test',[['Intervals and chords','identification by ear and on paper'],['Scales, keys and harmony','scales, key signatures, progressions and cadences'],['Transcription','rhythmic and melodic dictation'],['Notation','clear, correct notation conventions']]],
 group:['Group project',[['Musical outcome','quality and cohesion of the final product'],['Collaboration','contribution, listening and shared decision-making'],['Process and rehearsal','use of rehearsal time and problem solving'],['Reflection','insight into strengths and next steps']]]};
const LVLS=[['Beginning','Limited and inconsistent'],['Developing','Some, with inconsistencies, in'],['Proficient','Consistent and secure'],['Excellent','Sophisticated and highly refined']];
const LIB={
 staff:[['Ode to Joy','Beethoven, Symphony No. 9','A stepwise melody that is ideal for first note reading.'],['Twelve Variations on "Ah vous dirai-je, maman"','Mozart','The "Twinkle, Twinkle" tune: read the theme, then follow the variations.']],
 tones:[['Für Elise','Beethoven','The opening alternates E and D♯, a semitone apart.'],['Jaws (main theme)','John Williams','Two notes a semitone apart build tension.']],
 rhythm:[['We Will Rock You','Queen','Stomp-stomp-clap: crotchets and a rest, perfect for body percussion.'],['Boléro','Ravel','A snare-drum rhythm repeated for the whole piece.']],
 metre:[['Take Five','Dave Brubeck Quartet','Famous jazz in 5/4.'],['Money','Pink Floyd','A rock song in 7/4.'],['America (West Side Story)','Leonard Bernstein','Alternates 6/8 and 3/4 feels: a classic hemiola.']],
 keys:[['Canon in D','Pachelbel','A bright D major showcase built on a repeating bass.'],['Let It Be','The Beatles','C major with clear primary chords.']],
 minor:[['Für Elise','Beethoven','A minor, with the raised 7th (G♯) as an accidental.'],['Toccata and Fugue in D minor','J.S. Bach (attrib.)','Dramatic minor-key writing for organ.']],
 modes:[['Scarborough Fair','Traditional (Simon & Garfunkel)','Dorian: listen for the bright raised 6th.'],['So What','Miles Davis','Modal jazz built on D Dorian.'],['Norwegian Wood','The Beatles','Mixolydian colour with its flattened 7th.'],['The Simpsons theme','Danny Elfman','Lydian: hear the raised 4th.']],
 modulation:[['Love on Top','Beyoncé','The final choruses step up through several key changes.'],['Man in the Mirror','Michael Jackson','A classic lift up a semitone for the last section.']],
 intervals:[['Here Comes the Bride (Bridal Chorus)','Wagner','Opens with a perfect 4th.'],['Star Wars main title','John Williams','Opens with a perfect 5th.'],['Over the Rainbow','Harold Arlen','Opens with an octave leap.'],['Maria (West Side Story)','Leonard Bernstein','Opens with a tritone resolving up.']],
 triads:[['Let It Be','The Beatles','I–V–vi–IV with clear root-position and inverted chords on piano.'],['Canon in D','Pachelbel','A chord pattern you can analyse triad by triad.']],
 sevenths:[['Fly Me to the Moon','Bart Howard (as sung by Frank Sinatra)','A chain of seventh chords and ii–V–I progressions.'],['Autumn Leaves','Joseph Kosma','The jazz standard for learning ii–V–I in major and minor.']],
 extended:[['Purple Haze','Jimi Hendrix','The famous 7♯9 "Hendrix chord".'],['Wonderwall','Oasis','Guitar shapes built on sus and 7sus4 chords over drones.']],
 harmony:[['Don\'t Stop Believin\'','Journey','The I–V–vi–IV progression.'],['Hallelujah','Leonard Cohen','The lyric even names the "fourth, the fifth".'],['Stand By Me','Ben E. King','I–vi–IV–V over a famous bass line.']],
 nct:[['Air on the G String (Orchestral Suite No. 3)','J.S. Bach','Long suspensions resolving down by step.'],['Adagio for Strings','Samuel Barber','Suspensions and slow-moving dissonance.']],
 voiceleading:[['Any four-part chorale','J.S. Bach','The model for SATB voice leading: follow each part separately.']],
 expression:[['Boléro','Ravel','One long crescendo over about fifteen minutes.'],['In the Hall of the Mountain King','Grieg','Accelerando and crescendo together.']],
 transposition:[['Rhapsody in Blue','George Gershwin','Opens with the B♭ clarinet\'s glissando.']],
 form:[['Für Elise','Beethoven','Rondo form: the main theme keeps returning.'],['Hound Dog','Big Mama Thornton / Elvis Presley','12-bar blues form.'],['Smells Like Teen Spirit','Nirvana','Verse–chorus form with quiet–loud contrast.']],
 devices:[['Seven Nation Army','The White Stripes','A riff that drives the whole song.'],['Frère Jacques','Traditional','A canon (round).'],['Music for 18 Musicians','Steve Reich','Minimalist repetition and gradual change.'],['Tubular Bells','Mike Oldfield','An ostinato in shifting metres.']],
 texture:[['Gregorian chant','Traditional','Monophonic texture.'],['"Hallelujah" from Messiah','Handel','Moves between homophonic and polyphonic sections.'],['Little Fugue in G minor, BWV 578','J.S. Bach','Polyphony: independent lines entering one by one.']],
 styles:[['The Four Seasons','Vivaldi','Baroque: basso continuo and terraced dynamics.'],['Eine kleine Nachtmusik','Mozart','Classical balance and clarity.'],['Nocturne in E♭, Op. 9 No. 2','Chopin','Romantic lyricism and rubato.'],['Clair de lune','Debussy','Impressionist colour.'],['Kakadu','Peter Sculthorpe','Australian orchestral writing inspired by landscape.']],
 aural:[['Any hymn ending with "Amen"','Traditional','The plagal (IV–I) cadence.'],['Twinkle, Twinkle','Traditional','Phrase endings show imperfect and perfect cadences.']],
 dictation:[['Mary Had a Little Lamb','Traditional','A stepwise three-note melody for first dictation.'],['Ode to Joy','Beethoven','Stepwise motion with one leap: great for four-bar dictation.']],
 analysis:[['Bohemian Rhapsody','Queen','Contrasting sections of style, texture and tempo.'],['Billie Jean','Michael Jackson','A bass ostinato, layered texture and production.']],
 composition:[['Clocks','Coldplay','A piano motif built from broken chords.'],['Hey Jude','The Beatles','A long coda built on repetition.']],
 interp:[['Hurt','Nine Inch Nails / Johnny Cash','The same song reimagined in a completely different style.'],['All Along the Watchtower','Bob Dylan / Jimi Hendrix','A folk song transformed into rock.'],['Hallelujah','Leonard Cohen / Jeff Buckley','Contrasting vocal interpretations.']],
 lang:[['In the Mood','Glenn Miller Orchestra','Swing quavers.'],['Pride and Joy','Stevie Ray Vaughan','A shuffle feel.']],
 cp:[['Jungle','Tash Sultana','An Australian artist building a song live with a loop pedal.']],
 u1:[['Canon in D','Pachelbel','Organised over a ground bass.'],['Hound Dog','Big Mama Thornton / Elvis Presley','Organised by the 12-bar blues.']],
 u2:[['Jaws (main theme)','John Williams','Tension created through a semitone ostinato, tempo and dynamics.'],['Psycho (shower scene)','Bernard Herrmann','Shrieking strings for terror.']]
};
const yt=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q);

/* ---------- teach view ---------- */
function topicOpts(sel){return M.ORDER.map(t=>`<option value="${t}"${t===sel?' selected':''}>${esc(TT[t].n)}</option>`).join('')}
function teach(){const w=$('#teachw');if(w.dataset.built)return;w.dataset.built=1;
 w.innerHTML=`<div class="gh"><h1>Teaching tools</h1><p>Plan a term, build worksheets and rubrics, find listening examples, and switch to class mode for the projector.</p></div>
<div class="card"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Class mode</h3><p class="mut" style="margin:4px 0 0;font-size:15px">Bigger text, staves and keys for a projector, plus a "Reveal answer" button in every quiz.</p></div><button class="tg" data-cls aria-pressed="false">Class mode: off</button></div></div>
<div class="sec card"><h2 style="font-size:28px;margin-bottom:8px">Worksheet maker</h2><div class="flt" style="margin-top:0"><label class="fld">Topic<select class="in" id="wkt">${topicOpts('keys')}</select></label><label class="fld">Questions<select class="in" id="wkn"><option>8</option><option selected>12</option><option>16</option><option>20</option></select></label><label class="fld">Include<select class="in" id="wks"><option value="all">Staff and written questions</option><option value="txt">Written questions only</option></select></label></div><div class="row" style="margin-top:12px"><button class="btn red" id="wkg">Make worksheet</button><button class="btn alt" id="wkd" hidden>Download</button><button class="btn alt" id="wkc" hidden>Copy text</button><button class="btn alt" id="wkp" hidden>Print</button></div><textarea id="wkta" hidden class="cpt"></textarea><div id="wkv" class="sheet" hidden></div></div>
<div class="sec card"><h2 style="font-size:28px;margin-bottom:8px">Term planner</h2><div class="flt" style="margin-top:0"><label class="fld">Year level<select class="in" id="tpy">${[7,8,9,10,11,12].map(y=>`<option value="${y}">Year ${y}${y>10?' (VCE)':''}</option>`).join('')}</select></label><label class="fld">Term<select class="in" id="tpt">${[1,2,3,4].map(t=>`<option>${t}</option>`).join('')}</select></label></div><div class="row" style="margin-top:12px"><button class="btn red" id="tpg">Build the plan</button><button class="btn alt" id="tpc" hidden>Copy</button><button class="btn alt" id="tpd" hidden>Download</button></div><textarea id="tpta" hidden class="cpt"></textarea><div id="tpv"></div></div>
<div class="sec card"><h2 style="font-size:28px;margin-bottom:8px">Rubric builder</h2><div class="flt" style="margin-top:0"><label class="fld">Task<select class="in" id="rbt">${Object.entries(RUB).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></label><label class="fld">Add a topic's success criteria (optional)<select class="in" id="rbs"><option value="">None</option>${topicOpts('')}</select></label></div><div class="row" style="margin-top:12px"><button class="btn red" id="rbg">Build the rubric</button><button class="btn alt" id="rbc" hidden>Copy</button><button class="btn alt" id="rbd" hidden>Download</button></div><textarea id="rbta" hidden class="cpt"></textarea><div id="rbv"></div></div>
<div class="sec card"><h2 style="font-size:28px;margin-bottom:8px">Listening library</h2><p class="mut" style="font-size:15px;margin-bottom:10px">Examples to play in class for each topic. "Find it" searches YouTube; check any recording before playing it to a class.</p><div class="flt" style="margin-top:0"><label class="fld">Topic<select class="in" id="lbt"><option value="">All topics</option>${M.ORDER.filter(t=>LIB[t]).map(t=>`<option value="${t}">${esc(TT[t].n)}</option>`).join('')}</select></label><label class="fld">Search<input class="in" id="lbq" placeholder="Song, composer or idea"></label></div><div class="libl" id="lbv"></div></div>`;
 $$('[data-cls]').forEach(b=>b.onclick=()=>setCls(!document.body.classList.contains('cls')));setCls(!!S().set.cls);
 /* worksheet */
 let wk=null;
 $('#wkg').onclick=()=>{const t=$('#wkt').value,n=+$('#wkn').value,txt=$('#wks').value==='txt',qs=[],seen=new Set();for(let i=0;i<400&&qs.length<n;i++){const q=M.gen(t);if(!q||q.snd||q.pick||q.write||(txt&&q.staff)||!q.opts||seen.has(q.q+q.ans))continue;seen.add(q.q+q.ans);qs.push(q)}
  if(!qs.length){M.toast('No written questions for that topic yet');return}wk={t,qs};const L='abcd',v=$('#wkv');v.hidden=false;
  v.innerHTML=`<div class="shh"><b>${esc(TT[t].n)}: worksheet</b><span>Name: ________________ &nbsp; Date: __________</span></div>${qs.map((q,i)=>`<div class="shq"><p><b>${i+1}.</b> ${esc(q.q)}</p>${q.staff?`<div class="paper" data-wi="${i}"></div>`:''}<p class="sho">${q.opts.map((o,j)=>`${L[j]}) ${esc(o)}`).join('&emsp; ')}</p></div>`).join('')}<div class="shk"><b>Answer key</b><ol>${qs.map(q=>`<li>${L[q.opts.indexOf(q.ans)]}) ${esc(q.ans)}</li>`).join('')}</ol></div>`;
  qs.forEach((q,i)=>{if(q.staff){const e=v.querySelector(`[data-wi="${i}"]`);M.staffIn(e,q.staff)}});['#wkd','#wkc','#wkp'].forEach(s=>$(s).hidden=false)};
 const wkText=()=>{const L='abcd';return`${TT[wk.t].n}: worksheet\nName: ____________  Date: ________\n\n${wk.qs.map((q,i)=>`${i+1}. ${q.q}${q.staff?' (see staff)':''}\n${q.opts.map((o,j)=>`   ${L[j]}) ${o}`).join('\n')}`).join('\n\n')}\n\nAnswer key\n${wk.qs.map((q,i)=>`${i+1}. ${L[q.opts.indexOf(q.ans)]}) ${q.ans}`).join('\n')}`};
 $('#wkc').onclick=()=>copy(wkText(),$('#wkta'));
 $('#wkd').onclick=()=>{const html=`<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><title>${esc(TT[wk.t].n)} worksheet</title><style>body{font:16px/1.5 Georgia,serif;max-width:760px;margin:30px auto;padding:0 20px;color:#111}.shh{display:flex;justify-content:space-between;flex-wrap:wrap;border-bottom:2px solid #111;padding-bottom:8px;margin-bottom:16px}.shq{break-inside:avoid;margin:0 0 18px}.paper svg{max-width:460px}.shk{break-before:page;margin-top:40px}</style></head><body>${$('#wkv').innerHTML}</body></html>`;saveFile(`${TT[wk.t].n} worksheet.html`,html,'text/html')};
 $('#wkp').onclick=()=>{try{window.print()}catch(e){}M.toast('If printing is blocked here, use Download and print the file')};
 /* planner */
 let tpTxt='';$('#tpg').onclick=()=>{const y=+$('#tpy').value,tm=+$('#tpt').value,all=YEARS[y],ts=all.filter((_,i)=>i%4===tm-1).concat(all.filter((_,i)=>i%4===(tm%4))).slice(0,3),weeks=[];
  const spans=ts.length===3?[[1,3],[4,6],[7,8]]:ts.length===2?[[1,4],[5,8]]:[[1,8]];ts.forEach((t,i)=>{const[a,b]=spans[i],p=PLANS[t];for(let w=a;w<=b;w++){const k=w-a;weeks.push([w,TT[t].n,k===0?'Introduce: '+p[0]:k===1?p[2][2]:k===2?p[2][3]:TT[t].act,k===b-a?'Exit ticket: '+p[2][4]:'Formative check: quick quiz or mini whiteboards'])}});
  weeks.push([9,'Project and rehearsal','Students apply the term\'s concepts in a performance, composition or arrangement project.','Teacher conferencing against the rubric']);weeks.push([10,'Assessment and reflection','Topic tests, presentations or performances; students reflect on goals for next term.','Summative: topic tests and project rubric']);
  $('#tpv').innerHTML=`<div class="scroll" style="margin-top:12px"><table class="tbl stack"><thead><tr><th>Week</th><th>Focus</th><th>Learning activity</th><th>Assessment</th></tr></thead><tbody>${weeks.map(r=>`<tr>${r.map(c=>`<td>${esc(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mut" style="font-size:14px;margin-top:8px">A starting point: adjust to your school's scope and sequence${y>10?' and the current VCE study design':''}. Every focus topic has a full lesson plan in Learn.</p>`;
  tpTxt=`Year ${y} Music: Term ${tm} plan\n\n`+weeks.map(r=>`Week ${r[0]}: ${r[1]}\n  Activity: ${r[2]}\n  Assessment: ${r[3]}`).join('\n\n');$('#tpc').hidden=$('#tpd').hidden=false};
 $('#tpc').onclick=()=>copy(tpTxt,$('#tpta'));$('#tpd').onclick=()=>saveFile(`Year ${$('#tpy').value} Term ${$('#tpt').value} music plan.txt`,tpTxt,'text/plain');
 /* rubric */
 let rbTxt='';$('#rbg').onclick=()=>{const[nmR,cr]=RUB[$('#rbt').value],tp=$('#rbs').value,rows=cr.map(([c,d])=>[c,...LVLS.map(([,p])=>`${p} ${d}.`)]);if(tp)PLANS[tp][1].forEach(sc=>rows.push([sc.replace(/^I can /,'Can '),'Not yet demonstrated, even with support.','Demonstrated with support.','Demonstrated independently.','Demonstrated independently and explained to others.']));
  $('#rbv').innerHTML=`<div class="scroll" style="margin-top:12px"><table class="tbl stack"><thead><tr><th>Criterion</th>${LVLS.map(l=>`<th>${l[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${esc(c)}</td>`:`<td><b>${esc(c)}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  rbTxt=`${nmR} rubric\n\n`+rows.map(r=>`${r[0]}\n${LVLS.map((l,i)=>`  ${l[0]}: ${r[i+1]}`).join('\n')}`).join('\n\n');$('#rbc').hidden=$('#rbd').hidden=false};
 $('#rbc').onclick=()=>copy(rbTxt,$('#rbta'));$('#rbd').onclick=()=>saveFile('Music rubric.txt',rbTxt,'text/plain');
 /* library */
 const lib=()=>{const t=$('#lbt').value,q=$('#lbq').value.trim().toLowerCase(),rows=[];Object.entries(LIB).forEach(([k,list])=>{if(t&&k!==t)return;list.forEach(x=>{if(q&&!(x.join(' ')+' '+TT[k].n).toLowerCase().includes(q))return;rows.push([k,...x])})});
  const all=window._liball||t||q;const shown=all?rows:rows.slice(0,12);
  $('#lbv').innerHTML=(rows.length?shown.map(([k,ti,by,why])=>`<div class="libi"><small>${esc(TT[k].n)}</small><b>${esc(ti)}</b><span class="mut">${esc(by)}</span><p>${esc(why)}</p><div class="row"><a class="btn alt sm" href="${yt(ti+' '+by)}" target="_blank" rel="noopener">Find it</a><button class="btn alt sm" data-ask="${esc(`How would I use "${ti}" by ${by} to teach ${TT[k].n.toLowerCase()}? Give a short lesson activity.`)}">Ask the tutor</button></div></div>`).join(''):'<p class="mut">No matches.</p>')+(shown.length<rows.length?`<button class="btn alt" id="lball">Show all ${rows.length} examples</button>`:'');const lb=$('#lball');if(lb)lb.onclick=()=>{window._liball=1;lib()}};
 $('#lbt').onchange=lib;$('#lbq').oninput=lib;lib()}
window.MU_teach=teach;

/* ---------- worksheet shortcut from topic test tab ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-wks]');if(!b)return;M.go('teach');setTimeout(()=>{teach();$('#wkt').value=b.dataset.wks;$('#wkg').click();$('#wkv').scrollIntoView({behavior:'smooth'})},60)});

/* ---------- achievements + certificates ---------- */
const tot=()=>Object.values(S().st).reduce((a,s)=>a+s.n,0);
const ACH=[['first','First steps','Answer your first question',()=>tot()>=1],['q100','Century','Answer 100 questions',()=>tot()>=100],['q1000','Thousand club','Answer 1,000 questions',()=>tot()>=1000],
 ['les1','Lesson learner','Complete a lesson',()=>Object.keys(S().done).length>=1],['les10','Ten lessons','Complete 10 lessons',()=>Object.keys(S().done).length>=10],['lesall','Every lesson','Complete every lesson',()=>M.ORDER.every(t=>S().done[t])],
 ['str7','Week streak','Practise 7 days in a row',()=>M.streak()>=7],['str30','Month streak','Practise 30 days in a row',()=>M.streak()>=30],
 ['perfect','Perfect test','Score 100% on any test',()=>Object.values(S().best).some(v=>v===100)],['area','Area master','Score 85%+ on an area test',()=>Object.entries(S().best).some(([k,v])=>k.startsWith('a:')&&v>=85)],
 ['exam','Exam ready','Score 80%+ in the exam simulator',()=>(S().best.sim||0)>=80],['daily7','Daily devotee','Complete 7 daily challenges',()=>Object.keys(S().daily).length>=7],
 ['rev50','Second chances','Get 50 review questions right',()=>(S().rvOK||0)>=50],['writer','Pen to paper','Write 25 notation answers correctly',()=>(S().wOK||0)>=25],
 ['ears','Golden ears','Answer 100 aural or dictation questions',()=>((S().st.aural||{}).n||0)+((S().st.dictation||{}).n||0)>=100],['tutor','Curious mind','Ask the tutor 10 questions',()=>(S().askN||0)>=10],
 ['ready10','Classroom ready','Get 10 topics to "Ready"',()=>M.ORDER.filter(t=>M.status(t)[0]==='Ready').length>=10],['g8','Grade 8','Reach Grade 8 level',()=>M.level()>=8]];
function checkAch(){let n=0;ACH.forEach(([id,nmA,,f])=>{try{if(!S().ach[id]&&f()){S().ach[id]=M.today();n++;M.toast('Achievement unlocked: '+nmA)}}catch(e){}});if(n)M.save()}
setInterval(checkAch,5000);
const pw=$('#v-progress .wrap');const ab=document.createElement('div');ab.className='sec';pw.append(ab);
function progressExtras(){checkAch();const got=ACH.filter(a=>S().ach[a[0]]).length,areas=AREAS.filter(a=>(S().best['a:'+a.id]||0)>=85);
 ab.innerHTML=`<h2 style="font-size:30px;margin-bottom:12px">Achievements <span class="mut" style="font:600 18px Inter,sans-serif">${got} of ${ACH.length}</span></h2><div class="achg">${ACH.map(([id,nmA,d])=>`<div class="ach${S().ach[id]?' got':''}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><path d="M13 21l5 5 9-11" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><b>${esc(nmA)}</b><span>${esc(d)}</span>${S().ach[id]?`<small>${esc(S().ach[id])}</small>`:''}</div>`).join('')}</div>
 <h2 style="font-size:30px;margin:30px 0 8px">Certificates</h2><p class="mut" style="margin-bottom:12px">Score 85% or more on an area test to earn a certificate for your teaching portfolio.</p><label class="fld" style="max-width:360px">Name on certificates<input class="in" id="cname" value="${esc(S().set.name||'')}" placeholder="Your name"></label><div class="row" style="margin-top:12px">${AREAS.map(a=>`<button class="btn ${areas.includes(a)?'red':'alt'} sm" data-cert="${a.id}" ${areas.includes(a)?'':'disabled'}>${esc(a.n)}${areas.includes(a)?'':' (locked)'}</button>`).join('')}</div><div id="certv" style="margin-top:14px"></div>`;
 $('#cname').oninput=e=>{S().set.name=e.target.value;M.save()};
 ab.querySelectorAll('[data-cert]').forEach(b=>b.onclick=()=>cert(AREAS.find(a=>a.id===b.dataset.cert)))}
function cert(a){const c=document.createElement('canvas');c.width=1600;c.height=1131;const x=c.getContext('2d'),nmC=(S().set.name||'Musicology learner').slice(0,60),sc=S().best['a:'+a.id]||0,dt=new Date().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'});
 x.fillStyle='#fff';x.fillRect(0,0,1600,1131);x.fillStyle='#b3172b';x.fillRect(0,0,1600,40);x.fillRect(0,1091,1600,40);x.fillRect(0,0,40,1131);x.fillRect(1560,0,40,1131);x.strokeStyle='#17141a';x.lineWidth=2;x.strokeRect(70,70,1460,991);
 for(let i=0;i<14;i++){x.fillStyle='#fff';x.strokeStyle='#17141a';x.lineWidth=2;x.fillRect(520+i*40,880,38,120);x.strokeRect(520+i*40,880,38,120)}[0,1,3,4,5,7,8,10,11,12].forEach(i=>{x.fillStyle='#17141a';x.fillRect(546+i*40,880,26,74)});
 x.textAlign='center';x.fillStyle='#b3172b';x.font='600 46px Fraunces, Georgia, serif';x.fillText('Musicology',800,190);x.fillStyle='#17141a';x.font='600 84px Fraunces, Georgia, serif';x.fillText('Certificate of achievement',800,320);
 x.font='28px Inter, Arial, sans-serif';x.fillStyle='#555';x.fillText('This certifies that',800,420);x.fillStyle='#17141a';x.font='italic 600 76px Fraunces, Georgia, serif';x.fillText(nmC,800,520);
 x.font='30px Inter, Arial, sans-serif';x.fillStyle='#333';x.fillText(`has completed the ${a.n} area of Musicology`,800,610);x.fillText(`with an area test score of ${sc}%`,800,660);x.font='24px Inter, Arial, sans-serif';x.fillStyle='#666';x.fillText(dt,800,760);
 x.font='20px Inter, Arial, sans-serif';x.fillText('Music theory, aural and teaching preparation for Years 7–12 and VCE Music',800,820);
 const img=c.toDataURL('image/png');$('#certv').innerHTML=`<img src="${img}" alt="Certificate for ${esc(a.n)}" style="width:100%;max-width:720px;border-radius:12px;box-shadow:0 10px 30px -15px rgba(0,0,0,.5)"><div class="row" style="margin-top:10px"><button class="btn red" id="certd">Download certificate</button></div>`;
 $('#certd').onclick=()=>c.toBlob(b=>saveFile(`Musicology certificate - ${a.n}.png`,b,'image/png'),'image/png')}

/* ---------- view hooks ---------- */
const prevHook=window.MU_view;
window.MU_view=v=>{if(prevHook)prevHook(v);if(v==='home')homeCards();if(v==='practice')sideUpd();if(v==='progress')progressExtras();if(v==='teach')teach();if(v!=='piano'&&METRO.on){}};
homeCards();sideUpd();if(M.curView==='teach')teach();if(M.curView==='progress')progressExtras();
const tt=document.getElementById('tbody');new MutationObserver(()=>{const a=tt.querySelector('#tcp');if(a&&!tt.querySelector('[data-wks]')){const b=document.createElement('button');b.className='btn alt';b.dataset.wks=window.MU.TT&&location.hash.slice(2);b.textContent='Make a worksheet';a.after(b)}}).observe(tt,{childList:true,subtree:false});
setCls(!!S().set.cls);checkAch();

/* ---------- install as an app (own website only; not inside Claude) ---------- */
if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.claude){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}
let bip=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;const g=document.querySelector('#instb');if(g)g.hidden=false});
const gi=document.createElement('div');gi.className='sec card';gi.innerHTML=`<h2 style="font-size:26px;margin-bottom:6px">Install Musicology like an app</h2><p>On your own website (GitHub Pages or Cloudflare Pages), Musicology installs to your home screen, opens full screen and works offline.</p><ul><li><b>iPhone or iPad:</b> open the site in Safari, tap Share, then "Add to Home Screen".</li><li><b>Android:</b> open the site in Chrome, tap the menu, then "Install app".</li><li><b>Computer:</b> in Chrome or Edge, click the install icon in the address bar.</li></ul><p class="mut" style="font-size:14px">Inside Claude, the app runs as an artifact instead. The AI tutor works only there.</p><button class="btn red" id="instb" hidden>Install now</button>`;$('#v-guide .wrap').append(gi);
$('#instb').onclick=async()=>{if(bip){bip.prompt();bip=null;$('#instb').hidden=true}};
}
