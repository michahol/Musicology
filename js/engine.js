/* Musicology: music theory engine and question generators */
const R=a=>a[Math.floor(Math.random()*a.length)];
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- music engine ---------- */
const L=['C','D','E','F','G','A','B'],NAT=[0,2,4,5,7,9,11];
const AC=a=>['♭♭','♭','','♯','♯♯'][a+2]??'';
const nm=n=>L[n.l]+AC(n.a);
const mid=n=>12*(n.o+1)+NAT[n.l]+n.a;
const N=(s,o=4)=>{let a=0;for(const c of s.slice(1))a+=(c==='♯'||c==='#')?1:-1;return{l:L.indexOf(s[0]),a,o}};
const IV={P1:[0,0],m2:[1,1],M2:[1,2],m3:[2,3],M3:[2,4],P4:[3,5],A4:[3,6],d5:[4,6],P5:[4,7],A5:[4,8],m6:[5,8],M6:[5,9],d7:[6,9],m7:[6,10],M7:[6,11],P8:[7,12]};
const IVN={m2:'Minor 2nd',M2:'Major 2nd',m3:'Minor 3rd',M3:'Major 3rd',P4:'Perfect 4th',A4:'Augmented 4th',d5:'Diminished 5th',P5:'Perfect 5th',A5:'Augmented 5th',m6:'Minor 6th',M6:'Major 6th',d7:'Diminished 7th',m7:'Minor 7th',M7:'Major 7th',P8:'Octave'};
const up=(n,k)=>{const[s,t]=IV[k],x=n.l+s,l=x%7,o=n.o+Math.floor(x/7);return{l,o,a:mid(n)+t-(12*(o+1)+NAT[l])}};
const dn=(n,k)=>{const[s,t]=IV[k];let x=n.l-s,o=n.o;while(x<0){x+=7;o--}return{l:x,o,a:mid(n)-t-(12*(o+1)+NAT[x])}};
const ok2=ns=>ns.every(n=>Math.abs(n.a)<2);
const CH={maj:{iv:['M3','P5'],s:'',n:'major',d:'major triad: major 3rd + minor 3rd'},min:{iv:['m3','P5'],s:'m',n:'minor',d:'minor triad: minor 3rd + major 3rd'},dim:{iv:['m3','d5'],s:'dim',n:'diminished',d:'diminished triad: two minor 3rds'},aug:{iv:['M3','A5'],s:'aug',n:'augmented',d:'augmented triad: two major 3rds'},
maj7:{iv:['M3','P5','M7'],s:'maj7',n:'major 7th',d:'major triad + major 7th'},dom7:{iv:['M3','P5','m7'],s:'7',n:'dominant 7th',d:'major triad + minor 7th'},min7:{iv:['m3','P5','m7'],s:'m7',n:'minor 7th',d:'minor triad + minor 7th'},hd7:{iv:['m3','d5','m7'],s:'m7♭5',n:'half-diminished 7th',d:'diminished triad + minor 7th'},dim7:{iv:['m3','d5','d7'],s:'dim7',n:'diminished 7th',d:'diminished triad + diminished 7th (all minor 3rds)'}};
const SC={major:{n:'major',iv:['P1','M2','M3','P4','P5','M6','M7'],d:'T T S T T T S. Bright and stable.'},nat:{n:'natural minor',iv:['P1','M2','m3','P4','P5','m6','m7'],d:'T S T T S T T, the Aeolian mode.'},harm:{n:'harmonic minor',iv:['P1','M2','m3','P4','P5','m6','M7'],d:'Natural minor with a raised 7th. Listen for the augmented 2nd between degrees 6 and 7.'},mel:{n:'melodic minor',iv:['P1','M2','m3','P4','P5','M6','M7'],d:'Raised 6th and 7th going up: like major with a ♭3.'},
dor:{n:'Dorian',iv:['P1','M2','m3','P4','P5','M6','m7'],d:'Minor with a bright ♮6.'},phr:{n:'Phrygian',iv:['P1','m2','m3','P4','P5','m6','m7'],d:'Minor with a dark ♭2.'},lyd:{n:'Lydian',iv:['P1','M2','M3','A4','P5','M6','M7'],d:'Major with a floating ♯4.'},mix:{n:'Mixolydian',iv:['P1','M2','M3','P4','P5','M6','m7'],d:'Major with a ♭7, a rock and folk favourite.'},loc:{n:'Locrian',iv:['P1','m2','m3','P4','d5','m6','m7'],d:'♭2 and ♭5 give it an unstable, diminished tonic.'},
pma:{n:'major pentatonic',iv:['P1','M2','M3','P5','M6'],d:'Degrees 1 2 3 5 6: no semitones.'},pmi:{n:'minor pentatonic',iv:['P1','m3','P4','P5','m7'],d:'Degrees 1 ♭3 4 5 ♭7.'},blu:{n:'blues',iv:['P1','m3','P4','A4','P5','m7'],d:'Minor pentatonic plus the ♯4/♭5 blue note.'}};
const scale=(t,k)=>[t,...SC[k].iv.slice(1).map(i=>up(t,i)),up(t,'P8')];
const chord=(r,k)=>[r,...CH[k].iv.map(i=>up(r,i))];
const KEYS=[['C',0],['G',1],['D',2],['A',3],['E',4],['B',5],['F♯',6],['C♯',7],['F',-1],['B♭',-2],['E♭',-3],['A♭',-4],['D♭',-5],['G♭',-6],['C♭',-7]];
const KN=Object.fromEntries(KEYS);
const cnt=c=>c===0?'None':`${Math.abs(c)} ${c>0?'sharp':'flat'}${Math.abs(c)>1?'s':''}`;
const sigList=c=>(c>0?'FCGDAEB':'BEADGCF').slice(0,Math.abs(c)).split('').map(x=>x+(c>0?'♯':'♭')).join(' ');
const MAJ=[0,2,4,5,7,9,11];
const RN=['I','ii','iii','IV','V','vi','vii°'],DEG=['tonic','supertonic','mediant','subdominant','dominant','submediant','leading note'];
const ROOTP=['C','D','E','F','G','A','B','B♭','E♭','A♭','F♯','C♯','D♭'];
const fmtv=v=>({4:'4',3:'3',2:'2',1.5:'1½',1:'1',0.75:'¾',0.5:'½',0.25:'¼'})[v];

/* ---------- question helpers ---------- */
const alt=c=>{const o=[];for(let j=1;j<c.length;j++)for(const d of[-1,1]){const x=c.map(n=>({...n}));x[j].a+=d;if(ok2(x))o.push(x.map(nm).join(' – '))}const e=c.map(n=>({...n}));const k=e[1],m=mid(k);k.l=(k.l+1)%7;if(k.l===0)k.o++;k.a=m-(12*(k.o+1)+NAT[k.l]);if(ok2(e))o.push(e.map(nm).join(' – '));return o};
const Q=(t,q,ans,ds,ex,x={})=>{const d=[...new Set(ds)].filter(v=>v&&v!==ans&&!/♯♯|♭♭/.test(v));return{t,q,ans,opts:shuf([ans,...shuf(d).slice(0,3)]),ex,...x}};
const voice=(T,degs,scl=MAJ)=>{const s=x=>scl[x%7]+12*Math.floor(x/7);const d=degs[0];let b=T-12+scl[d%7];if(b>T-6)b-=12;const u=degs.map(x=>{let v=T+s(x);while(v>=T+9)v-=12;while(v<T-3)v+=12;return v}).sort((a,b)=>a-b);return[b,...u]};

/* ---------- generators ---------- */
const VAL=[['semibreve','whole',4],['dotted minim','dotted half',3],['minim','half',2],['dotted crotchet','dotted quarter',1.5],['crotchet','quarter',1],['dotted quaver','dotted eighth',.75],['quaver','eighth',.5],['semiquaver','sixteenth',.25]];
const TS=[['2/4','Simple duple','Crotchet'],['3/4','Simple triple','Crotchet'],['4/4','Simple quadruple','Crotchet'],['2/2','Simple duple','Minim'],['3/2','Simple triple','Minim'],['3/8','Simple triple','Quaver'],['6/8','Compound duple','Dotted crotchet'],['9/8','Compound triple','Dotted crotchet'],['12/8','Compound quadruple','Dotted crotchet'],['6/4','Compound duple','Dotted minim'],['5/4','Irregular (5 crotchets, e.g. 3+2)','Crotchet'],['7/8','Irregular (7 quavers, e.g. 2+2+3)','Quaver']];
const EXP=[['pianissimo (pp)','Very soft'],['piano (p)','Soft'],['mezzo piano (mp)','Moderately soft'],['mezzo forte (mf)','Moderately loud'],['forte (f)','Loud'],['fortissimo (ff)','Very loud'],['crescendo','Gradually getting louder'],['diminuendo','Gradually getting softer'],['sforzando (sfz)','A sudden, strong accent'],['legato','Smooth and connected'],['staccato','Short and detached'],['tenuto','Held for full value, with slight weight'],['accelerando','Gradually getting faster'],['rallentando','Gradually getting slower'],['a tempo','Return to the original speed'],['rubato','Flexible tempo, pushed and pulled for expression'],['largo','Very slow and broad'],['adagio','Slow'],['andante','At a walking pace'],['moderato','At a moderate speed'],['allegro','Fast and lively'],['presto','Very fast'],['fermata','A pause: hold the note longer than written'],['dolce','Sweetly'],['tutti','Everyone plays'],['pizzicato','Pluck the strings'],['arco','Play with the bow'],['D.C. al Fine','Go back to the start and finish at Fine'],['con sordino','With a mute']];
const FORM=[['Binary','AB: two contrasting sections, often each repeated'],['Ternary','ABA: a contrasting middle, then the opening returns'],['Rondo','ABACA: a main theme keeps returning between episodes'],['Theme and variations','A melody followed by a series of altered versions'],['Strophic','The same music for every verse of the lyrics'],['Through-composed','New music throughout, following the text'],['Verse–chorus','Verses with new words alternating with a repeated chorus'],['12-bar blues','A 12-bar chord pattern built on I, IV and V'],['32-bar song form','AABA: four 8-bar phrases with a contrasting bridge'],['Sonata form','Exposition, development, recapitulation']];
const DEV=[['Ostinato','A short pattern repeated persistently'],['Riff','A repeated instrumental phrase in popular music'],['Sequence','A phrase repeated at a higher or lower pitch'],['Imitation','One part copies another shortly after it'],['Canon','Strict imitation: a whole melody copied by voices entering in turn'],['Call and response','A phrase answered by another performer or group'],['Pedal note','A sustained or repeated note under changing harmonies'],['Augmentation','A melody restated in longer note values'],['Diminution','A melody restated in shorter note values'],['Melodic inversion','A melody turned upside down, so rising intervals fall'],['Retrograde','A melody played backwards'],['Syncopation','Accents placed off the main beats'],['Motif','A short musical idea that is developed'],['Drone','A long-held note or notes, often the tonic and 5th'],['Hemiola','Two bars of triple time felt as three bars of duple']];
const TEX=[['Monophonic','A single unaccompanied melody line'],['Homophonic','A melody with chordal accompaniment'],['Polyphonic','Several independent melodies at once'],['Heterophonic','Several versions of the same melody at once'],['Homorhythmic','All parts share the same rhythm'],['Countermelody','A secondary melody against the main tune'],['Timbre','The tone colour that distinguishes one sound from another'],['Tessitura','The range in which a part mostly sits'],['Unison','Everyone performs the same pitch'],['Antiphonal','Groups alternating and answering each other']];
const termQ=(t,list,lbl)=>{const[a,b]=R(list);if(Math.random()<.5)return Q(t,`What does “${a}” mean?`,b,list.map(x=>x[1]),`${a}: ${b.toLowerCase()}.`);return Q(t,`Which ${lbl} means: ${b.toLowerCase()}?`,a,list.map(x=>x[0]),`${a}: ${b.toLowerCase()}.`)};

const G={
staff(){const c=R(['treble','bass']),lo=c==='treble'?27:15,hi=c==='treble'?41:29,d=ri(lo,hi),a=Math.random()<.75?0:R([-1,1]);const n={l:d%7,o:Math.floor(d/7),a},base=c==='treble'?30:18,p=d-base;
 const where=p<0?'below the staff, on ledger lines':p>8?'above the staff, on ledger lines':(p%2?`in space ${(p+1)/2}`:`on line ${p/2+1}`);
 const alt=[d-1,d+1,d-2,d+2,d+3].map(x=>L[x%7]+AC(a));
 return Q('staff','Name this note',nm(n),alt,`In the ${c} clef this note sits ${where}. It's ${nm(n)}${n.o} (middle C is C4).${p>=0&&p<=8?'':' Ledger lines continue the line–space pattern, so count from the nearest landmark.'}`,{staff:{clef:c,g:[[n]]},kb:[mid(n)],play:[mid(n)]})},
tones(){const n=N(R(['C','D','E','F','G','A','B','F♯','B♭','E♭','C♯','A♭']));const m=R(['tu','td','en','st']);
 if(m==='tu'||m==='td'){const f=m==='tu'?up:dn,r=f(n,'M2');if(!ok2([r]))return null;const ans=nm(r);return Q('tones',`What note is a tone ${m==='tu'?'above':'below'} ${nm(n)}?`,ans,[nm({...r,a:r.a-1}),nm({...r,a:r.a+1}),nm(f(n,'m2')),nm(f(n,'m3')),(()=>{const m=mid(r),l=(r.l+1)%7,o=r.l===6?r.o+1:r.o;return nm({l,o,a:m-(12*(o+1)+NAT[l])})})(),(()=>{const m=mid(r),l=(r.l+6)%7,o=r.l===0?r.o-1:r.o;return nm({l,o,a:m-(12*(o+1)+NAT[l])})})()],`A tone is two semitones, and it moves to the ${m==='tu'?'next':'previous'} letter name: ${nm(n)} → ${ans}.`,{kb:[mid(n),mid(r)],play:[mid(n),mid(r)]})}
 if(m==='en'){const md=mid(n),c=[];for(const k of[-1,1]){let l=n.l+k,o=n.o;if(l<0){l=6;o--}if(l>6){l=0;o++}const a=md-(12*(o+1)+NAT[l]);if(Math.abs(a)<2)c.push({l,o,a})}if(!c.length)return null;const r=R(c);return Q('tones',`Which note is enharmonic with ${nm(n)}?`,nm(r),[nm({...r,a:r.a?-r.a:1}),nm({...n,a:n.a?-n.a:1}),L[(r.l+1)%7]+AC(r.a),L[(n.l+5)%7]+AC(r.a),L[(n.l+1)%7]+AC(-r.a),L[(n.l+6)%7]+AC(n.a||1),L[(n.l+2)%7]],`${nm(n)} and ${nm(r)} are the same key on the piano, spelt with different letters.`,{kb:[md]})}
 const a=N(R(['C','D','E','F','G','A','B','F♯','B♭','E♭','C♯'])),b={l:(a.l+1)%7,o:a.l===6?a.o+1:a.o,a:R([0,0,-1,1])};const s=mid(b)-mid(a);if(s<1||s>3||!ok2([b]))return null;const nmS={1:'Semitone',2:'Tone',3:'Tone and a semitone (augmented 2nd)'};
 return Q('tones',`Is the step from ${nm(a)} up to ${nm(b)} a tone or a semitone?`,nmS[s],[...Object.values(nmS),'Unison'],`${nm(a)} to ${nm(b)} spans ${s} semitone${s>1?'s':''}: count the piano keys.`,{kb:[mid(a),mid(b)],play:[mid(a),mid(b)]})},
rhythm(){const m=R(['c','c','us','b']);
 if(m==='c'){for(let i=0;i<40;i++){const A=R(VAL),B=R(VAL),r=A[2]/B[2];if(r>=2&&Number.isInteger(r))return Q('rhythm',`How many ${B[0]}s make one ${A[0]}?`,String(r),[r-1,r+1,r*2,r/2,r+2].filter(x=>x>0&&Number.isInteger(x)).map(String),`A ${A[0]} lasts ${fmtv(A[2])} crotchet beat${A[2]===1?'':'s'} and a ${B[0]} lasts ${fmtv(B[2])}, so ${fmtv(A[2])} ÷ ${fmtv(B[2])} = ${r}.`)}return null}
 if(m==='us'){const v=R(VAL);return Q('rhythm',`What do US textbooks call a ${v[0]}?`,`${v[1]} note`,VAL.map(x=>x[1]+' note'),`${v[0]} = ${v[1]} note. Teach both names: students meet the US terms online.`)}
 const v=R(VAL);return Q('rhythm',`In 4/4, how many crotchet beats does a ${v[0]} last?`,fmtv(v[2]),VAL.map(x=>fmtv(x[2])),`A ${v[0]} lasts ${fmtv(v[2])} beat${v[2]===1?'':'s'}.${v[0].startsWith('dotted')?' The dot adds half the original value.':''}`)},
metre(){const s=R(TS);if(Math.random()<.6)return Q('metre',`How is ${s[0]} classified?`,s[1],TS.map(x=>x[1]),`${s[0]} is ${s[1].toLowerCase()}. ${/Compound/.test(s[1])?`The beat is a ${s[2].toLowerCase()} that divides into three, and ${s[0].split('/')[0]} ÷ 3 = ${s[0].split('/')[0]/3} beats per bar.`:/Simple/.test(s[1])?'Each beat divides into two.':'The pulse groups unevenly.'}`);
 return Q('metre',`What note value is the beat in ${s[0]}?`,s[2],TS.map(x=>x[2]),`In ${s[0]} the beat is a ${s[2].toLowerCase()}.${/Compound/.test(s[1])?' Compound metres have dotted beats.':''}`)},
keys(){const[k,c]=R(KEYS),cl=R(['treble','bass']),m=R(['sig','sig','rel','cnt']);const vk=k.replace('♯','#').replace('♭','b');
 const trick=c>0?` Shortcut: the last sharp (${'FCGDAEB'[c-1]}♯) up a semitone gives ${k}.`:c<-1?` Shortcut: the second-last flat (${'BEADGCF'[-c-2]}♭) names the key.`:c===-1?' F major is the one-flat key to memorise.':'';
 const near=KEYS.filter(x=>x[0]!==k&&(Math.abs(x[1]-c)<=2||(c&&x[1]===-c))).map(x=>x[0]);
 if(m==='sig')return Q('keys','Which major key has this key signature?',`${k} major`,near.map(x=>x+' major'),c?`${cnt(c)}: ${sigList(c)}.${trick}`:'No sharps or flats: C major (or its relative, A minor).',{staff:{clef:cl,key:vk,g:[]}});
 if(m==='rel'){const rm=nm(up(N(k),'M6'));return Q('keys','This key signature is shared by which minor key?',`${rm} minor`,[`${k} minor`,...near.map(x=>nm(up(N(x),'M6'))+' minor')],`The signature is ${k} major. Its relative minor sits a minor 3rd lower: ${rm} minor.`,{staff:{clef:cl,key:vk,g:[]}})}
 return Q('keys',`How many sharps or flats does ${k} major have?`,cnt(c),[cnt(c+1),cnt(c-1),c?cnt(-c):cnt(2),cnt(c+2)],`${k} major: ${cnt(c).toLowerCase()}${c?` (${sigList(c)})`:''}.${trick}`)},
minor(){const[k,c]=R(KEYS.filter(x=>Math.abs(x[1])<=6)),rm={...up(N(k),'M6'),o:4},m=R(['rel','rm','raise','id','id']);
 if(m==='rel')return Q('minor',`What is the relative minor of ${k} major?`,`${nm(rm)} minor`,[`${k} minor`,nm(up(N(k),'P5'))+' minor',nm(up(N(k),'m6'))+' minor',nm(up(N(k),'M3'))+' minor'],`Go down a minor 3rd from ${k}: ${nm(rm)}. Both keys share ${cnt(c).toLowerCase()}.`);
 if(m==='rm')return Q('minor',`What is the relative major of ${nm(rm)} minor?`,`${k} major`,[`${nm(rm)} major`,nm(up(rm,'P5'))+' major',nm(up(rm,'M3'))+' major',nm(up(rm,'P4'))+' major'],`Go up a minor 3rd from ${nm(rm)}: ${k}. Both keys share ${cnt(c).toLowerCase()}.`);
 if(m==='raise'){const s7=up(rm,'M7');if(!ok2([s7]))return null;return Q('minor',`Which note is raised in ${nm(rm)} harmonic minor?`,nm(s7),[nm({...s7,a:s7.a-1}),nm(up(rm,'M6')),nm(up(rm,'m6')),nm(up(rm,'m3'))],`The natural 7th of ${nm(rm)} minor is ${nm({...s7,a:s7.a-1})}. Harmonic minor raises it to ${nm(s7)}, the leading note, written as an accidental.`,{kb:[mid(rm),mid(s7)]})}
 const ty=R(['nat','harm','mel','major']),t=rm.l>=5?{...rm,o:3}:rm,ns=scale(t,ty);if(!ok2(ns))return null;
 return Q('minor','Which scale is this?',`${nm(t)} ${SC[ty].n}`,['nat','harm','mel','major'].map(x=>`${nm(t)} ${SC[x].n}`),SC[ty].d,{staff:{clef:'treble',g:ns.map(n=>[n])},kb:ns.map(mid),play:ns.map(mid)})},
intervals(){const r=N(R(ROOTP.slice(0,11)),4);
 if(Math.random()<.22){const INV={m2:'M7',M2:'m7',m3:'M6',M3:'m6',P4:'P5',A4:'d5',m6:'M3',M6:'m3',m7:'M2',M7:'m2',P5:'P4',d5:'A4'},k=R(Object.keys(INV));return Q('intervals',`What is the inversion of a ${IVN[k].toLowerCase()}?`,IVN[INV[k]],Object.values(IVN),`Inversions add to 9, major ↔ minor, augmented ↔ diminished and perfect stays perfect: ${IVN[k].toLowerCase()} → ${IVN[INV[k]].toLowerCase()}.`)}
 const k=R(['m2','M2','m3','M3','P4','P4','A4','d5','P5','P5','m6','M6','m7','M7','P8','M3','m3']),t=up(r,k);if(!ok2([t]))return null;
 const num=x=>+x.slice(1),pool=Object.keys(IVN).filter(x=>x!==k).sort((a,b)=>Math.abs(num(a)-num(k))-Math.abs(num(b)-num(k))).slice(0,6).map(x=>IVN[x]);
 const lets=[];for(let i=0;i<=IV[k][0];i++)lets.push(L[(r.l+i)%7]);
 return Q('intervals','Name this interval',IVN[k],pool,`Letters ${lets.join(' ')} = ${num(k)===8?'an octave':'a '+num(k)+(num(k)===2?'nd':num(k)===3?'rd':'th')}. ${nm(r)} to ${nm(t)} is ${IV[k][1]} semitones, so it's a ${IVN[k].toLowerCase()}.`,{staff:{clef:'treble',g:[[r],[t]]},kb:[mid(r),mid(t)],play:[mid(r),mid(t),[mid(r),mid(t)]]})},
triads(){const ty=R(['maj','maj','min','min','dim','aug']),r=N(R(ROOTP),4),c=chord(r,ty);if(!ok2(c))return null;const sym=nm(r)+CH[ty].s;
 if(Math.random()<.25){const right=c.map(nm).join(' – ');const ds=alt(c);return Q('triads',`Spell the chord ${sym}`,right,ds,`${sym} is a ${CH[ty].d}: ${right}.`,{kb:c.map(mid),play:[c.map(mid)]})}
 const inv=Math.random()<.45?ri(1,2):0,v=c.map((n,i)=>i<inv?{...n,o:n.o+1}:n);const s=[...v.slice(inv),...v.slice(0,inv)],IN=['Root position','First inversion','Second inversion'];
 if(inv&&Math.random()<.5)return Q('triads','Which inversion is this chord?',IN[inv],[...IN,'Third inversion'],`The bass note is ${nm(s[0])}, the ${inv===1?'3rd':'5th'} of ${sym}, so it's ${IN[inv].toLowerCase()} (${inv===1?'6/3':'6/4'}). Chord symbol: ${sym}/${nm(s[0])}.`,{staff:{clef:'treble',g:[s]},kb:s.map(mid),play:[s.map(mid)]});
 const ds=['maj','min','dim','aug'].filter(x=>x!==ty).map(x=>`${nm(r)} ${CH[x].n}`);if(inv)ds.push(`${nm(s[0])} minor`,`${nm(s[0])} major`);
 return Q('triads','Name this chord',`${nm(r)} ${CH[ty].n}`,ds,`Stack it in 3rds to find the root: ${c.map(nm).join(' – ')}. That's a ${CH[ty].d}${inv?`, shown in ${IN[inv].toLowerCase()}`:''}. Symbol: ${sym}${inv?'/'+nm(s[0]):''}.`,{staff:{clef:'treble',g:[s]},kb:s.map(mid),play:[s.map(mid)]})},
sevenths(){const ty=R(['maj7','dom7','dom7','min7','hd7','dim7']),r=N(R(ROOTP),4),c=chord(r,ty);if(!ok2(c))return null;const sym=nm(r)+CH[ty].s;
 if(Math.random()<.4){const right=c.map(nm).join(' – ');const ds=['maj7','dom7','min7','hd7','dim7'].filter(x=>x!==ty).map(x=>chord(r,x)).filter(ok2).map(x=>x.map(nm).join(' – ')).concat(alt(c));return Q('sevenths',`Spell the chord ${sym}`,right,ds,`${sym} is a ${CH[ty].n}: ${CH[ty].d}. Notes: ${right}.`,{kb:c.map(mid),play:[c.map(mid)]})}
 return Q('sevenths','Name this seventh chord',`${sym} (${CH[ty].n})`,['maj7','dom7','min7','hd7','dim7'].filter(x=>x!==ty).map(x=>`${nm(r)+CH[x].s} (${CH[x].n})`),`${c.map(nm).join(' – ')}: a ${CH[ty].d}.${ty==='dom7'?' It occurs naturally on chord V.':''}`,{staff:{clef:'treble',g:[c]},kb:c.map(mid),play:[c.map(mid)]})},
harmony(){const[k]=R(KEYS.filter(x=>Math.abs(x[1])<=5)),s=scale(N(k,4),'major'),QL=['','m','m','','','m','dim'],cn=d=>nm(s[d%7])+QL[d%7];let T=mid(s[0]);if(T>65)T-=12;const m=R(['rn','rn','v7','cad','cad','cad']);
 if(m==='rn'){const d=ri(1,6);return Q('harmony',`In ${k} major, what is chord ${RN[d]}?`,cn(d),[...[0,1,2,3,4,5,6].filter(x=>x!==d).map(cn),nm(s[d])+(QL[d]?'':'m')],`Chord ${RN[d]} is built on the ${DEG[d]}, ${nm(s[d])}. ${d===6?'A diminished triad (°)':RN[d]===RN[d].toUpperCase()?'Upper-case numeral = major':'Lower-case numeral = minor'}: ${cn(d)}.`,{play:[voice(T,[d,d+2,d+4])]})}
 if(m==='v7'){const v=chord(s[4],'dom7');return Q('harmony',`In ${k} major, which chord is V7?`,nm(s[4])+'7',[nm(s[4])+'maj7',nm(s[3])+'7',nm(s[0])+'7',nm(s[4])+'m7'],`V7 is the dominant 7th on ${nm(s[4])}: ${v.map(nm).join(' – ')}. It contains the leading note (${nm(s[6])}), which pulls up to ${k}.`,{kb:v.map(mid),play:[voice(T,[4,6,8,10])]})}
 const C={Perfect:[[4,0],'authentic'],Plagal:[[3,0],'plagal'],Imperfect:[R([[0,4],[3,4],[1,4]]),'half'],Interrupted:[[4,5],'deceptive']},nmC=R(Object.keys(C)),[[x,y],us]=C[nmC];
 return Q('harmony',`In ${k} major, a phrase ends ${cn(x)} → ${cn(y)}. Which cadence is it?`,nmC,Object.keys(C),`${RN[x]} → ${RN[y]} is a ${nmC.toLowerCase()} cadence (US: ${us}).`,{play:[voice(T,[0,2,4]),null,voice(T,[x,x+2,x+4]),voice(T,[y,y+2,y+4])]})},
modes(){const t=N(R(['C','D','E','F','G','A','B♭','E♭']),4),ty=R(['major','nat','dor','phr','lyd','mix','loc','pma','pmi','blu']),tt=t.l>=5?{...t,o:3}:t,ns=scale(tt,ty);if(!ok2(ns))return null;
 const lbl=x=>`${nm(t)} ${x==='major'?'major (Ionian)':x==='nat'?'Aeolian (natural minor)':SC[x].n}`;
 return Q('modes','Which scale or mode is this?',lbl(ty),['major','nat','dor','phr','lyd','mix','loc','pma','pmi','blu'].filter(x=>x!==ty).map(lbl),`${lbl(ty)}: ${SC[ty].d}`,{staff:{clef:'treble',g:ns.map(n=>[n])},kb:ns.map(mid),play:ns.map(mid)})},
expression(){return termQ('expression',EXP,'term')},
form(){return termQ('form',FORM,'form')},
devices(){return termQ('devices',DEV,'device')},
texture(){return termQ('texture',TEX,'term')}
};
const ST=[
['staff','What are the lines of the treble staff, bottom to top?','E G B D F',['F A C E','G B D F A','A C E G'],'Treble lines: E G B D F. Treble spaces spell FACE.'],
['staff','What are the spaces of the bass staff, bottom to top?','A C E G',['F A C E','G B D F A','E G B D F'],'Bass spaces: A C E G. Bass lines: G B D F A.'],
['staff','In scientific pitch notation, middle C is…','C4',['C3','C5','C0'],'Middle C is C4; the octave number changes at every C.'],
['staff','In alto clef, the middle line is…','Middle C',['G4','F3','A4'],'Alto (viola) clef centres on middle C.'],
['tones','Which pairs of natural notes are a semitone apart?','E–F and B–C',['B–C and D–E','A–B and E–F','C–D and F–G'],'There is no black key between E–F or between B–C.'],
['rhythm','A dot after a note…','Adds half the note\'s value',['Doubles its value','Makes it staccato','Adds one crotchet beat'],'A dotted minim = 2 + 1 = 3 beats.'],
['rhythm','A tie…','Joins two notes of the same pitch into one sound',['Connects different pitches smoothly','Marks the end of a phrase','Shortens the first note'],'Ties join the same pitch; slurs connect different pitches.'],
['rhythm','Which rest can fill a whole bar in any time signature?','Semibreve rest',['Minim rest','Crotchet rest','Dotted minim rest'],'The semibreve (whole-bar) rest hangs from line 4.'],
['metre','An anacrusis is…','A note or notes before the first full bar',['The final bar of a piece','A change of time signature','A pause sign'],'Also called a pickup or upbeat.'],
['metre','Swing quavers are played…','Long–short, with a triplet feel',['Exactly even','Short–long','At double speed'],'Pairs of quavers are played roughly as a crotchet–quaver triplet.'],
['metre','The time signature C means…','4/4',['2/2','3/4','6/8'],'C means common time (4/4); a C with a line through it means 2/2 (cut time).'],
['keys','What is the order of sharps in a key signature?','F C G D A E B',['B E A D G C F','C G D A E B F','F B E A D G C'],'Sharps go F C G D A E B; flats are the same order backwards.'],
['keys','The 7th degree of a major scale is called the…','Leading note',['Submediant','Dominant','Supertonic'],'It leads a semitone up to the tonic.'],
['keys','The 4th degree of a scale is called the…','Subdominant',['Dominant','Mediant','Submediant'],'Sub-dominant: the 5th below the tonic, a step under the dominant.'],
['keys','The major scale pattern of tones (T) and semitones (S) is…','T T S T T T S',['T S T T S T T','T T S T T S T','T S T T T S T'],'Semitones fall between degrees 3–4 and 7–8.'],
['minor','Which minor scale raises the 6th and 7th going up?','Melodic minor',['Harmonic minor','Natural minor','Dorian'],'In classical usage it returns to natural minor coming down.'],
['minor','The interval between degrees 6 and 7 of harmonic minor is…','An augmented 2nd',['A major 2nd','A minor 3rd','A minor 2nd'],'Three semitones, but spelt as a 2nd (e.g. F–G♯).'],
['minor','C major and C minor are…','Parallel (tonic) major and minor',['Relative major and minor','Enharmonic keys','Unrelated keys'],'Same tonic, different key signatures.'],
['intervals','How many semitones are in a tritone?','6',['5','7','4'],'Three tones: an augmented 4th or diminished 5th.'],
['intervals','A major 9th is a compound…','Major 2nd',['Major 3rd','Perfect 4th','Minor 2nd'],'Subtract 7: 9 − 7 = 2.'],
['triads','In first inversion, which chord note is in the bass?','The 3rd',['The root','The 5th','The 7th'],'First inversion = 3rd in the bass (6/3).'],
['triads','Figured bass 6/4 means…','Second inversion',['First inversion','Root position','Third inversion'],'6/4 = the 5th of the chord in the bass.'],
['triads','Which triad occurs naturally on the 7th degree of a major scale?','Diminished',['Minor','Major','Augmented'],'vii° = two minor 3rds.'],
['sevenths','In V7–I, the 7th of the V7 chord usually…','Falls by step',['Rises by step','Leaps up a 4th','Stays on the same note'],'In C major, the F of G7 falls to E.'],
['sevenths','Cø7 is another symbol for…','Cm7♭5',['Cdim7','Cmaj7','C7♯5'],'Half-diminished = diminished triad + minor 7th.'],
['harmony','US texts call the perfect cadence the…','Authentic cadence',['Half cadence','Deceptive cadence','Plagal cadence'],'Perfect = authentic; imperfect = half; interrupted = deceptive.'],
['harmony','An imperfect cadence ends on…','Chord V',['Chord I','Chord IV','Chord vi'],'It sounds unfinished, like a comma.'],
['harmony','How many bars of chord I begin a standard 12-bar blues?','4',['2','8','1'],'I I I I | IV IV I I | V IV I I. The "quick change" variant puts IV in bar 2.'],
['modes','Which mode is a major scale with a ♭7?','Mixolydian',['Lydian','Dorian','Aeolian'],'Its colour note is the ♭7.'],
['modes','Which mode is a major scale with a ♯4?','Lydian',['Mixolydian','Phrygian','Ionian'],'Its colour note is the ♯4.'],
['modes','Which mode is natural minor with a ♮6?','Dorian',['Phrygian','Aeolian','Locrian'],'Its colour note is the raised 6th.'],
['modes','Which mode is natural minor with a ♭2?','Phrygian',['Dorian','Locrian','Lydian'],'Its colour note is the ♭2.'],
['modes','Which scale degrees make up the minor pentatonic?','1 ♭3 4 5 ♭7',['1 2 3 5 6','1 ♭3 ♭5 5 ♭7','1 2 ♭3 5 6'],'Add the ♭5 and you get the blues scale.']
];

