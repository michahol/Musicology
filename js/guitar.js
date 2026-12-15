/* Musicology guitar: fretboard view and open chord shapes */
const GSTR=[64,59,55,50,45,40],GNAME=['e','B','G','D','A','E'];
function makeFretboard(el,o={}){const F={frets:o.frets||12,items:[]};el.classList.add('fbd');
 F.render=()=>{const w=Math.max(320,Math.round(el.clientWidth||360)),nut=46,fs=(w-nut-12)/F.frets,H=150,sy=i=>18+i*20;let s=`<svg viewBox="0 0 ${w} ${H}" width="100%" style="display:block" role="img" aria-label="Guitar fretboard">`;
  s+=`<rect x="${nut}" y="${sy(0)-6}" width="${w-nut-12}" height="${sy(5)-sy(0)+12}" rx="4" fill="#3b2a1e"/>`;
  [3,5,7,9].forEach(f=>{if(f<=F.frets)s+=`<circle cx="${nut+(f-.5)*fs}" cy="${(sy(2)+sy(3))/2}" r="5" fill="#d8c8a8" opacity=".7"/>`});if(F.frets>=12)[1.5,3.5].forEach(k=>s+=`<circle cx="${nut+11.5*fs}" cy="${(sy(Math.floor(k))+sy(Math.ceil(k)))/2}" r="5" fill="#d8c8a8" opacity=".7"/>`);
  for(let f=0;f<=F.frets;f++)s+=`<line x1="${nut+f*fs}" x2="${nut+f*fs}" y1="${sy(0)-6}" y2="${sy(5)+6}" stroke="${f?'#b9b2a6':'#f4efe6'}" stroke-width="${f?2:5}"/>`;
  GSTR.forEach((_,i)=>s+=`<line x1="${nut}" x2="${w-12}" y1="${sy(i)}" y2="${sy(i)}" stroke="#e7e1d6" stroke-width="${1+i*.35}"/><text x="4" y="${sy(i)+4}" font-size="11" fill="currentColor">${GNAME[i]}</text>`);
  for(let f=1;f<=F.frets;f++)if([3,5,7,9,12].includes(f))s+=`<text x="${nut+(f-.5)*fs}" y="${H-6}" font-size="11" text-anchor="middle" fill="currentColor">${f}</text>`;
  const pcs=new Map(F.items.map(x=>[x.pc,x]));
  GSTR.forEach((open,i)=>{for(let f=0;f<=F.frets;f++){const it=pcs.get((open+f)%12);if(!it)continue;const x=f?nut+(f-.5)*fs:nut-14,yy=sy(i);s+=`<circle cx="${x}" cy="${yy}" r="${f?8.5:7}" fill="${it.root?'#b3172b':'#2a4ff0'}"/><text x="${x}" y="${yy+3.5}" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">${(it.l||'').replace('♭','b').replace('♯','#')}</text>`}});
  el.innerHTML=s+'</svg>'};
 F.show=items=>{F.items=items||[];F.render()};const ro=new ResizeObserver(()=>F.render());ro.observe(el);F.render();return F}
const SHAPES={'C':'x32010','A':'x02220','G':'320003','E':'022100','D':'xx0232','F':'133211','B♭':'x13331','Am':'x02210','Em':'022000','Dm':'xx0231','Bm':'x24432','F♯m':'244222','Fm':'133111','Cm':'x35543','Gm':'355333',
 'A7':'x02020','D7':'xx0212','E7':'020100','G7':'320001','C7':'x32310','B7':'x21202','Cmaj7':'x32000','Fmaj7':'xx3210','Amaj7':'x02120','Dmaj7':'xx0222','Gmaj7':'320002','Am7':'x02010','Em7':'022030','Dm7':'xx0211',
 'Asus2':'x02200','Asus4':'x02230','Dsus2':'xx0230','Dsus4':'xx0233','Esus4':'022200','Cadd9':'x32030','E5':'022xxx','A5':'x022xx','G5':'355xxx'};
function chordDiagram(sym){const sh=SHAPES[sym];if(!sh)return'';const fr=sh.split('').map(c=>c==='x'?-1:+c),pos=fr.filter(f=>f>0),bf=pos.length&&Math.max(...pos)>4?Math.min(...pos):1,W=120,H=150,x=i=>18+i*17,y=f=>34+(f-bf+.5)*22;
 let s=`<svg viewBox="0 0 ${W} ${H}" width="120" height="150" role="img" aria-label="${sym} chord shape"><text x="${W/2}" y="13" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">${sym}</text>`;
 for(let i=0;i<5;i++)s+=`<line x1="${x(0)}" x2="${x(5)}" y1="${34+i*22}" y2="${34+i*22}" stroke="currentColor" stroke-width="${i===0&&bf===1?4:1.2}"/>`;
 for(let i=0;i<6;i++)s+=`<line x1="${x(i)}" x2="${x(i)}" y1="34" y2="122" stroke="currentColor" stroke-width="1.2"/>`;
 if(bf>1)s+=`<text x="${x(5)+6}" y="${y(bf)+4}" font-size="11" fill="currentColor">${bf}fr</text>`;
 fr.forEach((f,i)=>{s+=f<0?`<text x="${x(i)}" y="29" text-anchor="middle" font-size="11" fill="currentColor">×</text>`:f===0?`<circle cx="${x(i)}" cy="25" r="4" fill="none" stroke="currentColor" stroke-width="1.4"/>`:`<circle cx="${x(i)}" cy="${y(f)}" r="6.5" fill="#b3172b"/>`});
 const tab=GNAME.map((n,k)=>`${n}|-${sh[5-k]==='x'?'x':sh[5-k]}-`).join('\n');
 return`<div class="cdg">${s}</svg><pre class="tab">${tab}</pre></div>`}
