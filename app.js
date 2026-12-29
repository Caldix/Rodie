{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const K=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const add=(k,n)=>{const d=D(k);d.setDate(d.getDate()+n);return K(d)},diff=(a,b)=>Math.round((D(b)-D(a))/864e5),today=()=>K(new Date());
const fd=(k,o={day:'numeric',month:'short',year:'numeric'})=>D(k).toLocaleDateString('ro-RO',o);
const pl=(n,a,b)=>n===1?'1 '+a:(n===0||(n%100>0&&n%100<20))?n+' '+b:n+' de '+b,zi=n=>pl(n,'zi','zile'),nr=x=>x.toFixed(1).replace('.',',');
const low=s=>s[0].toLowerCase()+s.slice(1),mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};

/* ---------- date ---------- */
const blank=()=>({days:{},p:{t:0},meds:{},w:0});
const who='local';let S=Object.assign(blank(),LS.get('rodie:'+who)),real=null;
let sel=today(),lastToday=sel,rng=30,rep=90;
const day=k=>S.days[k]||{},cache=()=>{if(real)return;try{localStorage.setItem('rodie:'+who,JSON.stringify(S))}catch{toast('Nu s-a putut salva. Eliberează spațiu pe dispozitiv sau ieși din navigarea privată.')}};
const touched=k=>{const d=S.days[k]=S.days[k]||{};d.t=Date.now();save(k.slice(0,7));return d};
const save=()=>queueMicrotask(cache);
const typing=()=>/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')||$('dlg').open;

/* ---------- analiză ---------- */
const span=(n,end=today())=>Array.from({length:n},(_,i)=>add(end,i-n+1));
const logged=ks=>ks.filter(k=>S.days[k]?.s);
const score=d=>{if(!d)return -1;if(d.s){const v=Object.values(d.s),t=v.reduce((a,b)=>a+b,0),m=Math.max(0,...v);return !t?0:t>10||(m===3&&t>6)?3:t>4||m===3?2:1}return d.o?[0,3,2,1,0,0][d.o]:-1};
function top(ks){const L=logged(ks),r={};for(const k of L)for(const s in S.days[k].s){const v=S.days[k].s[s];if(!SYM[s])continue;const o=r[s]=r[s]||{id:s,d:0,sum:0,sev:0};o.d++;o.sum+=v;if(v===3)o.sev++}
  return{n:L.length,list:Object.values(r).sort((a,b)=>b.sum-a.sum||b.d-a.d)}}
const fval=(k,f)=>{const d=S.days[k];if(!d||!(d.s||d.f))return null;if(f==='somnp')return d.z==null?null:d.z<2?1:0;return d.f?.[f]?1:0};
function links(n){const ks=logged(span(n)),T=top(span(n)).list.filter(x=>x.d>=5).slice(0,10),out=[];
  for(const x of T)for(const f in FN){if(f==='somnp'&&NIGHT.has(x.id))continue;if(f==='kegel')continue;const a=[],b=[];
    for(const k of ks){const v=fval(NIGHT.has(x.id)?add(k,-1):k,f);if(v!=null)(v?a:b).push(S.days[k].s[x.id]||0)}
    if(a.length<6||b.length<6)continue;const ma=mean(a),mb=mean(b),va=c=>{const m=mean(c);return c.reduce((q,y)=>q+(y-m)**2,0)/(c.length-1)};
    const t=(ma-mb)/Math.sqrt((va(a)+.03)/a.length+(va(b)+.03)/b.length);
    if(Math.abs(t)>=2.8&&Math.abs(ma-mb)>=.4)out.push({s:x.id,f,ma,mb,na:a.length,nb:b.length,t})}
  return out.sort((a,b)=>Math.abs(b.t)-Math.abs(a.t)).slice(0,6)}
function cycles(){const ks=Object.keys(S.days).filter(k=>S.days[k].b>=2).sort(),e=[];
  for(const k of ks){const l=e.at(-1);if(l&&diff(l.end,k)<=3){l.end=k;l.max=Math.max(l.max,S.days[k].b)}else e.push({start:k,end:k,max:S.days[k].b})}
  e.forEach((x,i)=>{x.dur=diff(x.start,x.end)+1;if(e[i+1])x.len=diff(x.start,e[i+1].start)});return e}
const H=k=>!!S.p.h?.[k],medsOn=()=>Object.values(S.meds).filter(m=>!m.del&&!m.end),medsAll=()=>Object.values(S.meds).filter(m=>!m.del).sort((a,b)=>b.start<a.start?-1:1);
const HM=['estsis','estoral','comb','prog','tibolon'];
function stage(){const e=cycles(),L=e.filter(x=>x.len).map(x=>x.len),since=e.length?diff(e.at(-1).start,today()):null,hm=medsOn().map(m=>m.k);
  if(H('ovare'))return{id:'post',n:'Menopauză după operație',w:'Scoaterea ambelor ovare aduce menopauza imediat. Discută cu medicul despre oase, inimă și tratament.'};
  if(H('hist')||H('contra')||hm.includes('siu'))return{id:'x',n:'Nu se poate citi din ciclu',w:'După histerectomie sau cu hormoni contraceptivi, sângerarea nu mai arată etapa. Contează simptomele și vârsta.'};
  if(hm.some(k=>HM.includes(k)&&k!=='prog'))return{id:'x',n:'Nu se poate citi din ciclu',w:'Cu terapie hormonală, sângerarea depinde de tratament, nu doar de etapă.'};
  if((since??0)>=365||(!e.length&&S.p.l==='m'))return{id:'post',n:'Postmenopauză',w:'Au trecut cel puțin 12 luni fără menstruație. Orice sângerare de acum înainte se verifică la medic.'};
  if((since??0)>=60||L.slice(-10).some(x=>x>=60)||(!e.length&&S.p.l==='l'))return{id:'tarziu',n:'Perimenopauză târzie, probabil',w:'Ai avut o pauză de cel puțin 60 de zile. E un reper obișnuit pentru această fază.'};
  let v=0;const R=L.slice(-10);for(let i=1;i<R.length;i++)if(Math.abs(R[i]-R[i-1])>=7)v++;
  if(v>=2)return{id:'timpuriu',n:'Perimenopauză timpurie, probabil',w:'Lungimea ciclurilor diferă repetat cu 7 zile sau mai mult. E un tipar obișnuit de început.'};
  if(L.length>=3)return{id:'pre',n:'Cicluri destul de regulate',w:'Simptomele pot apărea și înainte ca ciclul să se schimbe, așa că nu le ignora.'};
  return{id:'?',n:'Încă prea puține date',w:'După trei-patru menstruații notate putem compara intervalele. Poți adăuga și menstruații din trecut.'}}
function flags(){const o=[],e=cycles(),T=today(),r=e.filter(x=>diff(x.end,T)<=180),f=(t,w)=>o.push([t,w]);
  const gap=e.some((x,i)=>i&&diff(e[i-1].end,x.start)>=365),pm=S.p.l==='m'&&S.p.lt&&Object.keys(S.days).some(k=>k>=S.p.lt&&S.days[k].b>=1);
  if(gap||pm)f('Sângerare după 12 luni fără menstruație','Programează-te cât mai curând. De multe ori cauza e benignă, dar se verifică întotdeauna.');
  if(r.some(x=>x.max===5))f('Flux foarte abundent','Schimbarea absorbantului la 1–2 ore merită un consult și o verificare a fierului. Dacă ești pe punctul de a leșina, sună la 112.');
  if(r.some(x=>x.dur>7))f('Menstruație mai lungă de 7 zile','Un episod izolat e frecvent. Dacă se repetă, spune-i medicului.');
  if(r.filter(x=>x.len&&x.len<21).length>=2)f('Intervale repetate sub 21 de zile','O dată se întâmplă. Repetat, merită discutat.');
  for(const m of medsOn())if(['estsis','estoral','comb'].includes(m.k)&&Object.keys(S.days).some(k=>diff(m.start,k)>92&&diff(k,T)<60&&S.days[k].b>=1)){f('Sângerare după 3 luni de terapie hormonală','Primele 3 luni sunt perioada de adaptare. După aceea, anunță medicul.');break}
  if(estAlone())f('Estrogen fără progestativ notat','Dacă ai uter, întreabă medicul cum îți este protejat endometrul. Nu opri tratamentul singură.');
  const l=logged(span(30));if(l.filter(k=>S.days[k].s.palp).length>=5||l.some(k=>S.days[k].s.palp===3))f('Palpitații repetate sau severe','Cere o evaluare. Cu durere în piept, lipsă de aer sau leșin, sună la 112.');
  const q=logged(span(14));if(q.filter(k=>S.days[k].s.trist||S.days[k].s.motiv).length>=9)f('Tristețe sau lipsă de chef aproape zilnic','Ține de două săptămâni și se poate trata. Vorbește cu medicul. Dacă nu te simți în siguranță, sună la 112 sau cheamă pe cineva lângă tine.');
  if(S.p.a===0&&(e.some(x=>x.len>=60)||S.p.l==='l'||S.p.l==='m'))f('Menstruații oprite sau rare sub 40 de ani','Se investighează pentru insuficiență ovariană. Nu amâna consultul.');
  return o}
const estAlone=()=>{const k=medsOn().map(m=>m.k);return k.some(x=>x==='estsis'||x==='estoral')&&!k.some(x=>x==='prog'||x==='siu'||x==='comb')&&!H('hist')};
function effect(m){const end=m.end||today(),b=logged(Array.from({length:60},(_,i)=>add(m.start,-i-1))).slice(0,28),a=logged(Array.from({length:Math.max(0,diff(m.start,end)-13)},(_,i)=>add(end,-i))).slice(0,28);
  if(b.length<7||a.length<7)return{need:true,b:b.length,a:a.length,wait:diff(m.start,today())};
  const val=(L,s)=>mean(L.map(k=>S.days[k].s[s]||0));const ids=[...new Set([...top(b).list.slice(0,4),...top(a).list.slice(0,1)].map(x=>x.id))].slice(0,4);
  return{b:b.length,a:a.length,r:ids.map(s=>[s,val(b,s),val(a,s)])}}
function ctx(){const T=top(span(rep)).list.filter(x=>x.d>=2).map(x=>x.id),k=medsOn().map(m=>m.k),e=cycles().filter(x=>diff(x.end,today())<=180);
  return{age:S.p.a??9,st:stage().id,has:(...a)=>a.some(x=>T.includes(x)),h:(...a)=>a.some(H),heavy:e.some(x=>x.max>=4||x.dur>7),bleedFlag:flags().some(f=>/^Sângerare|^Flux/.test(f[0])),anyH:k.some(x=>HM.includes(x)),anyMed:k.length>0,anySup:k.some(x=>['mg','vitd','ca','omega','fito','cimi','sunat'].includes(x)),estAlone:estAlone()}}
const picked=()=>{const c=ctx();return QS.map(q=>({id:q[0],g:q[1],t:q[2],w:q[3],on:S.p.q?.[q[0]]??!!q[4](c)}))};

/* ---------- azi ---------- */
const chip=(a,v,t,on)=>`<button class="ch" data-a="${a}" data-v="${v}" aria-pressed="${!!on}">${E(t)}</button>`;
const LV=['nu','ușor','moderat','sever'];
function fruit(){const T=today(),col=['#ffd0cb','#f98a93','#d3294c','#64061f'];let h='<defs><radialGradient id="rg" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffefe9"/><stop offset="1" stop-color="#ffc9bf"/></radialGradient></defs><path d="M136 44 124 4l24 17L170 0l22 21 24-17-12 40Z" fill="#6d0a25"/><path d="M170 24 192 21l24-17-12 40h-34Z" fill="#52061a"/><ellipse cx="170" cy="190" rx="160" ry="152" fill="#6d0a25"/><path d="M298 99A160 152 0 0 1 60 301 170 160 0 0 0 298 99Z" fill="#52061a"/><ellipse cx="170" cy="190" rx="144" ry="137" fill="url(#rg)"/>';
  for(let i=29;i>=0;i--){const k=add(T,-i),a=i*2.39996-1.57,r=i?22.6*Math.sqrt(i+.35):0,x=170+r*Math.cos(a),y=190+r*.95*Math.sin(a),v=score(S.days[k]),on=k===sel;
    h+=`<g class="sd" data-a="pick" data-v="${k}" role="button" tabindex="${on?0:-1}" aria-label="${fd(k,{day:'numeric',month:'long'})}: ${v<0?'nenotat':['calm','ușor','moderat','greu'][v]}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a*57.3+90).toFixed(0)})"><path d="M0 18C-11 14-15 3-13-6-11-16 11-16 13-6 15 3 11 14 0 18Z" fill="${v<0?'#fff4ef':col[v]}" stroke="${on?'#ffb938':v<0?'#e2a39c':'#52061a40'}" stroke-width="${on?5:1.4}"/>${v>0?'<path d="M-6-7q3-5 8-4" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/>':''}</g>`}
  $('fruit').innerHTML=h}
const symBtn=(id,l)=>`<button data-a="sy" data-v="${id}" data-l="${l}" aria-label="${E(SYM[id])}: ${LV[l]}"><span>${E(SYM[id])}</span><i><u></u><u></u><u></u></i></button>`;
let openG=new Set(['f']);
function drawDay(){const d=day(sel),T=today();$('dt').textContent=sel===T?'Azi, '+fd(sel,{day:'numeric',month:'long'}):fd(sel,{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase());
  $('nx').disabled=sel>=T;$('mq').textContent=sel===T?'Cum e ziua de azi?':'Cum a fost ziua?';
  $('mood').innerHTML=[1,2,3,4,5].map(i=>`<button data-a="mo" data-v="${i}" aria-pressed="${d.o===i}">${MOOD[i]}</button>`).join('');
  fruit();
  const f=top(span(45,add(sel,-1))).list.slice(0,8).map(x=>x.id),fav=f.length>=4?f:['bufeu','nocturn','trezn','obos','ceata','irit','artic','anx'];
  $('sym').innerHTML=[['f',f.length>=4?'Cele mai frecvente la tine':'Cele mai obișnuite',fav],...GRP.map((g,i)=>[String(i),g[0],Object.keys(g[1])])].map(([i,n,ids])=>`<details class="a" data-g="${i}"${openG.has(i)?' open':''}><summary>${E(n)}<span class="pill"></span></summary><div><div class="sy">${ids.map(s=>symBtn(s,d.s?.[s]||0)).join('')}</div></div></details>`).join('');
  $('sym').querySelectorAll('details').forEach(x=>x.ontoggle=()=>x.open?openG.add(x.dataset.g):openG.delete(x.dataset.g));count();
  $('hf').textContent=d.hf||0;$('slp').innerHTML=SLEEP.map((t,i)=>chip('z',i,t,d.z===i)).join('');$('bl').innerHTML=BLEED.map((t,i)=>chip('bl',i,t,d.b===i)).join('');
  $('emo').innerHTML=Object.entries(EMO).map(([k,t])=>chip('e',k,t,d.e?.[k])).join('');
  $('fac').innerHTML=FAC.map(([n,o])=>`<div class="st" style="gap:8px"><h3>${n}</h3><div class="row">${Object.entries(o).map(([k,t])=>chip('f',k,t,d.f?.[k])).join('')}</div></div>`).join('');
  const M=medsAll().filter(m=>m.start<=sel&&(!m.end||m.end>=sel));
  $('mtoday').innerHTML=M.map(m=>chip('mt',m.id,m.n||MED[m.k],d.m?.[m.id])).join('')+'<button class="o" data-a="med">Adaugă tratament sau supliment</button>'}
function count(){const d=day(sel);$('sym').querySelectorAll('details').forEach(x=>{const n=x.querySelectorAll('[data-l]:not([data-l="0"])').length;x.querySelector('.pill').textContent=n?n+(n===1?' notat':' notate'):''});
  $('none').textContent=d.s&&!Object.keys(d.s).length?'Notat: fără simptome':'Fără simptome'}
let onbOpen=false;
function drawOnb(){const p=S.p;if(p.ok&&!onbOpen||real){$('onb').innerHTML='';return}
  $('onb').innerHTML=`<section class="soft b"><div class="w st"><h2>Trei atingeri ca să te cunosc</h2>${prof()}<div class="row"><button class="p" data-a="ok">Gata</button><button class="o" data-a="demo1">Vezi întâi cu date demonstrative</button></div></div></section>`}
const prof=()=>`<h3>Ce vârstă ai?</h3><div class="row">${AGE.map((t,i)=>chip('pa',i,t,S.p.a===i)).join('')}</div><h3>Când a început ultima menstruație?</h3><div class="row">${Object.entries(LAST).map(([k,t])=>chip('pl',k,t,S.p.l===k)).join('')}</div><h3>Ce ți se potrivește? <span class="m s">Opțional</span></h3><div class="row">${Object.entries(HIST).map(([k,t])=>chip('ph',k,t,H(k))).join('')}</div>`;

/* ---------- tipare ---------- */
const empty=(t,b=true)=>`<div class="card"><p>${t}</p>${b&&!real?'<div class="row"><a class="ch" href="#azi" style="text-decoration:none">Notează ziua de azi</a><button class="o" data-a="demo1">Vezi un exemplu</button></div>':''}</div>`;
function drawPat(){const ks=span(rng),T=top(ks),P=top(span(rng,add(today(),-rng)));
  $('rng').innerHTML=[[30,'30 de zile'],[90,'3 luni'],[180,'6 luni']].map(([v,t])=>chip('rng',v,t,rng===v)).join('');
  const x=T.list[0];$('find').textContent=x?`${SYM[x.id]}: în ${x.d} din ${zi(T.n)}`:'Tiparele tale apar aici';
  const step=rng===30?1:7,cells=[];for(let i=0;i<ks.length;i+=step)cells.push(ks.slice(i,i+step));
  $('heat').innerHTML=T.list.length?T.list.slice(0,9).map(o=>{const pv=P.n>=7&&T.n>=7?(P.list.find(q=>q.id===o.id)?.sum||0)/P.n-o.sum/T.n:0;
    return `<div><div><b>${SYM[o.id]}</b><br><span class="s m">${zi(o.d)}${pv>.35?', în scădere față de perioada dinainte':pv<-.35?', în creștere față de perioada dinainte':''}</span></div><div class="c" role="img" aria-label="${E(SYM[o.id])} în timp">${cells.map(c=>{const l=logged(c);if(!l.length)return'<i class="n"></i>';const v=mean(l.map(k=>S.days[k].s[o.id]||0));return`<i title="${fd(c[0])}: ${nr(v)}" style="background:var(--l${v===0?0:v<1.5?1:v<2.4?2:3})"></i>`}).join('')}</div></div>`}).join('')+(step>1?'<p class="m s">Fiecare pătrat este media unei săptămâni.</p>':''):empty('Notează câteva zile și vei vedea aici ce simptome apar, cât de des și dacă se schimbă.');
  const L=links(Math.max(rng,90));
  $('links').innerHTML=L.length?L.map(l=>`<div class="card"><h3>${FN[l.f]}: intensitate mai ${l.ma>l.mb?'mare':'mică'} la „${low(SYM[l.s])}”${NIGHT.has(l.s)?' în noaptea următoare':''}</h3><div class="br"><div><span>cu (${zi(l.na)})</span><i style="width:${l.ma/3*100}%"></i><b>${nr(l.ma)}</b></div><div><span>fără (${zi(l.nb)})</span><i class="x" style="width:${l.mb/3*100}%"></i><b>${nr(l.mb)}</b></div></div><p class="s m">${Math.abs(l.t)>4?'Semnal clar în datele tale.':'Semnal posibil. Mai notează.'}</p></div>`).join(''):empty(`Nicio legătură destul de clară deocamdată. Avem nevoie de cel puțin 6 zile cu și 6 zile fără același obicei. Ai ${zi(logged(span(90)).length)} cu simptome notate în ultimele 3 luni.`,false);
  drawCyc();drawMeds()}
function drawCyc(){const e=cycles(),s=stage(),mx=Math.max(45,...e.map(x=>x.len||0)),since=e.length?diff(e.at(-1).start,today()):null;
  $('cyc').innerHTML=`<div class="card"><h3>${s.n}</h3><p>${s.w}</p>${since!=null?`<p><b>${zi(since)}</b> de la începutul ultimei menstruații notate. ${since>=35&&since<365?'Un interval mai lung e obișnuit în perimenopauză; dacă există posibilitatea unei sarcini, fă un test.':''}</p>`:''}<p class="s m">Estimare după criteriile STRAW+10, nu diagnostic.</p></div>
  <div class="st"><div class="cy">${e.slice(-7).map(x=>`<div><span>${fd(x.start,{day:'numeric',month:'short'})}</span><i style="width:${Math.min(100,(x.len||since+1)/mx*100)}%"><u style="width:${Math.min(100,x.dur/(x.len||since+1)*100)}%"></u></i><span>${x.len?zi(x.len):'în curs'}</span></div>`).join('')||'<p class="m">Nicio menstruație notată încă.</p>'}</div>
  <details class="a"><summary>Adaugă o menstruație din trecut</summary><div><label>Prima zi<input type="date" id="pd" max="${today()}"></label><span>Câte zile?</span><div class="row">${[2,3,4,5,6,7,8].map(i=>chip('pp',i,i,false)).join('')}</div></div></details></div>`}
function drawMeds(){const M=medsAll();$('meds').innerHTML=M.length?M.map(m=>{const x=effect(m),l=span(28).filter(k=>k>=m.start&&(!m.end||k<=m.end)&&S.days[k]),tk=l.filter(k=>S.days[k].m?.[m.id]).length;
  return`<div class="card"><div class="row sp"><h3>${E(m.n||MED[m.k])}</h3><span class="s m">${fd(m.start)}${m.end?' – '+fd(m.end):''}</span></div>${m.n?`<p class="s m">${MED[m.k]}</p>`:''}${x.need?`<p>${x.b<7?`Pentru comparație e nevoie de 7 zile notate înainte de început. Ai ${x.b}.`:`Comparația apare după primele două săptămâni, cu 7 zile notate. Ai ${x.a}.`}</p>`:x.r.map(([s,b,a])=>`<div class="br"><b style="text-align:start">${SYM[s]}</b><div><span>înainte</span><i class="x" style="width:${b/3*100}%"></i><b>${nr(b)}</b></div><div><span>acum</span><i style="width:${a/3*100}%"></i><b>${nr(a)}</b></div></div>`).join('')+'<p class="s m">Medie pe scara 0–3. Simptomele fluctuează și singure, deci discută concluzia cu medicul.</p>'+(()=>{const o=M.filter(q=>q.id!==m.id&&q.start>=add(m.start,-60)&&q.start<=(m.end||today())).map(q=>E(q.n||MED[q.k]));return o.length?`<p class="s"><b>Atenție:</b> în același interval ai început și ${o.join(', ')}. Diferența nu poate fi pusă doar pe seama unuia.</p>`:''})()}${l.length?`<p class="s">Bifat în ${tk} din ultimele ${zi(l.length)} notate.</p>`:''}${MNOTE[m.k]?`<p class="s"><b>De știut:</b> ${MNOTE[m.k]}</p>`:''}<div class="row"><button class="o" data-a="med" data-v="${m.id}">Editează</button>${m.end?'':`<button class="o" data-a="mend" data-v="${m.id}">Am oprit azi</button>`}</div></div>`}).join(''):empty('Adaugă ce iei, de la plasture la magneziu, și vei vedea simptomele dinainte și de după.',false)}

/* ---------- medic ---------- */
function report(){const ks=span(rep),T=top(ks),e=cycles().filter(x=>x.end>=ks[0]),L=e.filter(x=>x.len).map(x=>x.len),hf=ks.map(k=>S.days[k]).filter(d=>d&&(d.hf!=null||d.s)).map(d=>d.hf||0),sl=ks.map(k=>S.days[k]?.z).filter(z=>z!=null);
  const mon=[];for(const k of ks){const m=k.slice(0,7);let o=mon.find(x=>x.m===m);if(!o)mon.push(o={m,k:[]});o.k.push(k)}
  return{from:ks[0],to:ks.at(-1),days:rep,n:T.n,age:S.p.a!=null?AGE[S.p.a].replace('55 sau peste','55 de ani sau peste')+(S.p.a===4?'':' de ani'):'nenotată',st:stage(),hist:Object.keys(HIST).filter(H).map(k=>HIST[k]),
    top:T.list.slice(0,10).map(x=>({id:x.id,n:SYM[x.id],pct:Math.round(x.d/T.n*100),d:x.d,avg:x.sum/x.d,sev:x.sev})),
    months:mon.map(o=>({m:fd(o.m+'-01',{month:'short'}),n:logged(o.k).length,v:T.list.slice(0,4).map(x=>{const l=logged(o.k);return l.length?mean(l.map(k=>S.days[k].s[x.id]||0)):null})})),
    e,min:L.length?Math.min(...L):null,max:L.length?Math.max(...L):null,hf:hf.length?mean(hf):null,sl:sl.length?sl.filter(z=>z<2).length:null,sln:sl.length,
    meds:medsAll().filter(m=>!m.end||m.end>=ks[0]).map(m=>({n:(m.n?m.n+' ('+MED[m.k]+')':MED[m.k]),s:m.start,e:m.end,x:effect(m)})),flags:flags(),links:links(rep),q:picked().filter(q=>q.on)}}
function drawDoc(){$('rr').innerHTML=chip('rr',90,'Ultimele 3 luni',rep===90)+chip('rr',180,'Ultimele 6 luni',rep===180);
  const f=flags(),r=report();$('flags').innerHTML=f.length?`<h2>De spus întâi</h2>${f.map(x=>`<div class="flag"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}`:'';$('flags').hidden=!f.length;
  $('rep').innerHTML=!r.n&&!r.e.length?empty('Raportul se umple pe măsură ce notezi. Chiar și două săptămâni ajută.'):`<div class="fig"><div><b>${r.n}</b>zile cu notări, din ${r.days}</div><div><b>${r.hf==null?'–':nr(r.hf)}</b>bufeuri pe zi, în medie</div><div><b>${r.min==null?'–':r.min===r.max?r.min:r.min+'–'+r.max}</b>intervalul dintre menstruații, în zile</div><div><b>${r.sl==null?'–':r.sl}</b>numărul nopților sub 6 ore${r.sln?', din '+r.sln:''}</div></div>
  ${r.top.length?`<table><thead><tr><th>Simptom</th><th>Zile</th><th>Medie</th><th>Severe</th></tr></thead><tbody>${r.top.map(x=>`<tr><td>${x.n}</td><td>${x.pct}%</td><td>${nr(x.avg)}</td><td>${x.sev}</td></tr>`).join('')}</tbody></table><p class="s m">Zile = procent din zilele notate. Medie = intensitatea când apare, de la 1 la 3.</p>`:''}
  <p><b>Etapă estimată:</b> ${r.st.n}. <b>Vârstă:</b> ${r.age}.</p>${r.hist.length?`<p><b>Istoric:</b> ${r.hist.map(low).join('; ')}.</p>`:''}${r.meds.length?`<p><b>Tratamente:</b> ${r.meds.map(m=>E(m.n)+', din '+fd(m.s)+(m.e?' până la '+fd(m.e):'')).join('; ')}.</p>`:''}`;
  const q=picked();$('qs').innerHTML=[...new Set(q.map(x=>x.g))].map(g=>`<div><h3 style="padding-bottom:8px">${g}</h3>${q.filter(x=>x.g===g).sort((a,b)=>b.on-a.on).map(x=>`<label><input type="checkbox" id="q-${x.id}" data-q="${x.id}"${x.on?' checked':''}><span>${x.t}<small>${x.w}</small></span></label>`).join('')}</div>`).join('')}
function asText(){const r=report();return[`Raport Rodie, ${fd(r.from)} – ${fd(r.to)}`,`Vârstă: ${r.age}. Etapă estimată: ${r.st.n}.`,r.hist.length?'Istoric: '+r.hist.map(low).join('; '):'',`Zile notate: ${r.n} din ${r.days}`,r.min!=null?`Interval între menstruații: ${r.min}–${r.max} zile`:'',r.hf!=null?`Bufeuri pe zi: ${nr(r.hf)}`:'',r.flags.length?'\nDe spus întâi:\n'+r.flags.map(f=>'- '+f[0]).join('\n'):'','\nSimptome:',...r.top.map(x=>`- ${x.n}: ${x.pct}% din zile, medie ${nr(x.avg)}/3, ${zi(x.sev)} severe`),r.meds.length?'\nTratamente:\n'+r.meds.map(m=>'- '+m.n+', din '+fd(m.s)+(m.e?' până la '+fd(m.e):'')).join('\n'):'','\nÎntrebări:',...r.q.map(q=>'- '+q.t)].filter(Boolean).join('\n')}
const lib=src=>new Promise((y,n)=>{if(document.querySelector(`script[src="${src}"]`))return y();const s=document.createElement('script');s.src=src;s.onload=y;s.onerror=()=>{s.remove();n(Error('lib'))};document.head.append(s)});
const down=(n,b)=>{const u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download=n;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
async function pdf(){const st=$('pst'),b=$('pdf');b.disabled=true;st.textContent='Pregătesc raportul…';
  try{await lib('jspdf.umd.min.js');await Promise.all([lib('font.js'),lib('raport.js')]);
    const blob=makeReport(report(),{fd,nr,zi,low,SYM,FN,NIGHT,demo:!!real});
    down('Raport-Rodie-'+today()+'.pdf',blob);st.textContent='Raportul e gata.'}
  catch(e){st.textContent='Raportul nu a fost salvat. Încearcă din nou sau copiază-l ca text.'}
  b.disabled=false}

/* ---------- îngrijire ---------- */
const run={};
function cycle(key,orb,txt,btn,steps,labelStart,done){if(run[key]){clearTimeout(run[key]);run[key]=0;$(orb).style.transform='';$(txt).textContent='Gata?';$(btn).textContent=labelStart;return}
  $(btn).textContent='Oprește';let i=0,left=0;const tick=()=>{if(!left){if(i>=steps.length){run[key]=0;$(orb).style.transform='';$(txt).textContent='Bravo';$(btn).textContent=labelStart;done?.();return}const s=steps[i];left=s[1];$(orb).style.transitionDuration=Math.min(s[1],s[3]||s[1])+'s';$(orb).style.transform=`scale(${s[2]})`;i++}
    const s=steps[i-1];$(txt).innerHTML=`${s[0]}<small>${left}${s[4]?' · '+s[4]:''}</small>`;left--;run[key]=setTimeout(tick,1000)};tick()}
let kl=3;const drawCare=()=>{$('klv').innerHTML=[[3,'Început: 3 s'],[5,'Mediu: 5 s'],[8,'Avansat: 8 s']].map(([v,t])=>chip('kl',v,t,kl===v)).join('');
  const w=span(7),c=f=>w.filter(k=>S.days[k]?.f?.[f]).length;$('wk').innerHTML=`<div><b>${c('forta')} din 2</b>zile de forță, ultimele 7 zile</div><div><b>${c('miscare')} din 5</b>zile cu 30 min de mișcare</div>`};
const breathe=(o,t,b)=>cycle('br',o,t,b,Array.from({length:24},(_,i)=>i%2?['Expiră',6,.72]:['Inspiră',4,1]),'Începe 2 minute');

/* ---------- ghid + comunitate ---------- */
function drawGuide(){const s=stage();$('you').textContent=s.id==='?'?'':'Din ce ai notat: '+low(s.n)+'. '+s.w;const q=$('find-a').value.trim().toLocaleLowerCase('ro').normalize('NFD').replace(/\p{M}/gu,'');
  const A=ART.filter(a=>!q||(a[0]+a[1].join(' ')).toLocaleLowerCase('ro').normalize('NFD').replace(/\p{M}/gu,'').includes(q));
  $('art').innerHTML=A.map(a=>`<details class="a"${q&&A.length<3?' open':''}><summary>${a[0]}</summary><div>${a[1].map(p=>`<p>${p}</p>`).join('')}<p class="s">Surse: ${a[2].map(l=>`<a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`).join(', ')}</p></div></details>`).join('')||'<p class="m">Niciun articol pe acest cuvânt. Încearcă „somn” sau „hormoni”.</p>'}
/* ---------- ferestre ---------- */
let undoFn=null,tt=0;function toast(t,u){undoFn=u;$('toast').innerHTML=`<span style="padding-block:8px;padding-inline-end:8px">${E(t)}</span>${u?'<button data-a="undo">Anulează</button>':''}`;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,6000)}
const dlg=h=>{$('dlg').innerHTML=`<div class="st">${h}</div>`;if(!$('dlg').open)$('dlg').showModal()},X='<button class="o" data-a="x">Închide</button>';
function sos(){dlg(`<h2>Trece. De obicei în câteva minute.</h2><div class="orb" id="sorb"><span id="sot">Gata?</span></div><div class="row"><button class="p" data-a="sbr" id="sobt">Începe 2 minute</button><button class="o" data-a="shf">Notează bufeul</button>${X}</div><ul><li>Scoate un strat de haine și deschide geamul.</li><li>Bea apă rece cu înghițituri mici.</li><li>Lasă umerii jos și expiră mai lung decât inspiri.</li></ul><p class="s m">Durere în piept, lipsă de aer, leșin, slăbiciune pe o parte a corpului sau vorbire neclară nu sunt un bufeu: sună la 112.</p>`)}
let draft=null;
function medDlg(id){draft=id?{...S.meds[id]}:{id:'m'+Date.now().toString(36),k:null,start:today(),n:''};drawMed()}
function drawMed(){dlg(`<h2>${S.meds[draft.id]?'Editează':'Ce iei sau faci?'}</h2><div class="row">${Object.entries(MED).map(([k,t])=>chip('mk',k,t,draft.k===k)).join('')}</div>${draft.k&&MNOTE[draft.k]?`<p class="s"><b>De știut:</b> ${MNOTE[draft.k]}</p>`:''}<label>Denumire și doză, opțional<input type="text" id="mn" maxlength="80" value="${E(draft.n)}" placeholder="ca pe cutie"></label><label>De când<input type="date" id="ms" max="${today()}" value="${draft.start}"></label><label>Până când, dacă ai oprit<input type="date" id="me" max="${today()}" value="${draft.end||''}"></label><p id="mer" class="s" role="status"></p><div class="row"><button class="p" data-a="msave">Salvează</button>${S.meds[draft.id]?'<button class="o" data-a="mdel">Șterge</button>':''}${X}</div>`)}
const keepMed=()=>{if($('mn')){draft.n=$('mn').value.trim();draft.start=$('ms').value;draft.end=$('me').value||null}};
const pref=Object.assign({z:100,l:'auto'},LS.get('rodie-aspect'));
const look=()=>{const r=document.documentElement;r.style.fontSize=pref.z+'%';r.style.colorScheme=pref.l==='auto'?'':pref.l;LS.set('rodie-aspect',pref)};
let wipeAsk=false;
function setDlg(){dlg(`<h2>Setări</h2><h3>Mărimea textului</h3><div class="row">${[[100,'Normal'],[118,'Mare'],[136,'Foarte mare']].map(([v,t])=>chip('fz',v,t,pref.z===v)).join('')}</div><h3>Lumină</h3><div class="row">${[['auto','Automat'],['light','Zi'],['dark','Noapte']].map(([v,t])=>chip('lm',v,t,pref.l===v)).join('')}</div>
<details class="a"><summary>Despre mine</summary><div>${prof()}</div></details>
<details class="a" open><summary>Datele mele</summary><div><p>Jurnalul se salvează doar pe acest dispozitiv, în acest browser. Dacă ștergi datele browserului sau schimbi telefonul, se pierde: salvează o copie din când în când.</p><ul class="s"><li>Pagina nu are reclame, analiză de trafic sau vânzare de date. Corelațiile se calculează pe dispozitivul tău.</li><li>Nu există cont și nimic din jurnal nu se trimite. Cine a publicat aplicația nu îl poate vedea.</li><li>Pagina e găzduită de GitHub, care vede adresa IP a vizitatorilor, ca orice site.</li><li>Nu e criptat cu parolă proprie: cine îți folosește telefonul îl poate vedea.</li></ul><div class="row"><button class="o" data-a="exp">Salvează o copie</button><button class="o" data-a="imp">Încarcă o copie</button><input type="file" id="fi" accept=".json,application/json" hidden></div><button class="o" data-a="wipe">${wipeAsk?'Sigur? Atinge din nou ca să ștergi definitiv':'Șterge tot jurnalul'}</button><p id="sst" class="s" role="status"></p></div></details><div class="row">${real?'':'<button class="o" data-a="demo1">Vezi date demonstrative</button>'}${X}</div>`);
  $('fi').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j||typeof j.days!=='object')throw 0;const now=Date.now();for(const k in j.days)if(/^\d{4}-\d\d-\d\d$/.test(k)&&(!S.days[k]||(j.days[k].t||0)>(S.days[k].t||0))){S.days[k]=clean(j.days[k]);S.days[k].t=Math.max(now,1);save(k.slice(0,7))}for(const k in j.meds||{})if(MED[j.meds[k].k]&&/^m\w+$/.test(k)&&/^\d{4}-\d\d-\d\d$/.test(j.meds[k].start)){const m=j.meds[k];S.meds[k]={id:k,k:m.k,n:String(m.n||'').slice(0,80),start:m.start,end:/^\d{4}-\d\d-\d\d$/.test(m.end)?m.end:null,del:!!m.del,t:now}}if(!S.p.ok&&j.p)S.p={...j.p,t:now};save('profil');draw();$('sst').textContent='Copia a fost încărcată.'}catch{$('sst').textContent='Fișierul nu pare o copie Rodie.'}}}
const clean=d=>{const o={},n=(v,m)=>Number.isInteger(v)&&v>=0&&v<=m;if(n(d.o,5)&&d.o)o.o=d.o;if(n(d.z,4))o.z=d.z;if(n(d.b,5))o.b=d.b;if(n(d.hf,99))o.hf=d.hf;if(d.s){o.s={};for(const k in d.s)if(SYM[k]&&n(d.s[k],3)&&d.s[k])o.s[k]=d.s[k]}for(const[g,M]of[['f',FN],['e',EMO]])if(d[g]){o[g]={};for(const k in d[g])if(M[k])o[g][k]=1}if(d.m){o.m={};for(const k in d.m)if(/^m\w+$/.test(k))o.m[k]=1}return o};

/* ---------- demo ---------- */
function demo(){let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647,T=today(),s=blank();s.p={t:1,ok:1,a:2,l:'r',h:{fam:1}};s.meds={mdemo1:{id:'mdemo1',k:'comb',n:'',start:add(T,-62),t:1},mdemo2:{id:'mdemo2',k:'mg',n:'',start:add(T,-120),t:1}};
  const st=[-168,-141,-99,-85,-36];let pa=0,pc=0;
  for(let i=-178;i<=0;i++){if(i<-2&&R()<.12)continue;const k=add(T,i),on=Math.min(1,Math.max(0,(i+62)/35)),lv=x=>Math.max(0,Math.min(3,Math.round(x+(R()-.5)*1.5))),al=R()<.24,cf=R()<.3,sx=R()<.32,mv=R()<.42,z=R()<.28?1:R()<.6?2:3,d={t:1,s:{},f:{},e:{},m:{}};
    const v={bufeu:1.9-1.3*on+(al?.5:0),nocturn:1.3-1*on+(pa?1.3:0),adorm:.35+(pc?1.4:0),trezn:1.4-.6*on+(pa?.5:0),ceata:.6+(z===1?1.2:0),irit:.5+(sx?1.1:0),anx:.25+(sx?.8:0),artic:1.3-(mv?.8:0),obos:.8+(z===1?.9:0),uscvag:.7,libmin:.4,palp:R()<.05?1:-.6};
    for(const q in v){const l=lv(v[q]);if(l)d.s[q]=l}if(al)d.f.alcool=1;if(cf)d.f.cafeatz=1;if(sx)d.f.stres=1;if(mv)d.f.miscare=1;if(R()<.2)d.f.forta=1;if(R()<.5)d.f.fibre=1;
    d.z=z;d.hf=d.s.bufeu?d.s.bufeu*2+Math.floor(R()*2):0;const tot=Object.values(d.s).reduce((a,b)=>a+b,0);d.o=tot>13?1:tot>9?2:tot>6?3:tot>3?4:5;d.e[tot>9?'coples':'calma']=1;
    for(const q of st){const n=i-q;if(n>=0&&n<(q===-99?8:5))d.b=n===1?4:n<3?3:2}for(const m of Object.values(s.meds))if(k>=m.start&&R()<.92)d.m[m.id]=1;s.days[k]=d;pa=al;pc=cf}
  return s}

/* ---------- acțiuni ---------- */
const tog=(g,k)=>{const d=touched(sel);d[g]=d[g]||{};d[g][k]?delete d[g][k]:d[g][k]=1};
const P=o=>{Object.assign(S.p,o,{t:Date.now()});save('profil')};
const reP=()=>{$('dlg').open?setDlg():drawOnb()};
const act={
day(b){sel=add(sel,+b.dataset.n);if(sel>today())sel=today();drawDay()},pick(b){sel=b.dataset.v;drawDay()},
mo(b){const v=+b.dataset.v,d=touched(sel);d.o===v?delete d.o:d.o=v;$('mood').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.v===d.o));fruit()},
sy(b){const k=b.dataset.v,d=touched(sel);d.s=d.s||{};const l=((d.s[k]||0)+1)%4;l?d.s[k]=l:delete d.s[k];$('sym').querySelectorAll(`[data-v="${k}"]`).forEach(x=>{x.dataset.l=l;x.setAttribute('aria-label',SYM[k]+': '+LV[l])});count();fruit()},
none(){const old=structuredClone(day(sel)),d=touched(sel),k=sel;if(d.s&&!Object.keys(d.s).length)delete d.s;else d.s={};drawDay();if(old.s&&Object.keys(old.s).length)toast('Am notat o zi fără simptome.',()=>{S.days[k]=old;touched(k);drawDay()})},
same(){const y=S.days[add(sel,-1)];if(!y?.s)return toast('Ziua dinainte nu are simptome notate.');const old=structuredClone(day(sel)),k=sel,d=touched(sel);d.s={...y.s};drawDay();toast('Am copiat simptomele din ziua dinainte.',()=>{S.days[k]=old;touched(k);drawDay()})},
hf(b){const d=touched(sel);d.hf=Math.max(0,Math.min(99,(d.hf||0)+ +b.dataset.n));$('hf').textContent=d.hf},
z(b){const d=touched(sel),v=+b.dataset.v;d.z===v?delete d.z:d.z=v;press(b,d.z===v)},bl(b){const d=touched(sel),v=+b.dataset.v;d.b===v?delete d.b:d.b=v;press(b,d.b===v)},
e(b){tog('e',b.dataset.v);flip(b)},f(b){tog('f',b.dataset.v);flip(b)},mt(b){tog('m',b.dataset.v);flip(b)},
pa(b){P({a:+b.dataset.v});press(b,true)},pl(b){P({l:b.dataset.v,lt:today()});press(b,true)},ph(b){P({h:{...S.p.h,[b.dataset.v]:!H(b.dataset.v)}});flip(b)},ok(){P({ok:1});drawOnb()},
rng(b){rng=+b.dataset.v;drawPat()},rr(b){rep=+b.dataset.v;drawDoc()},
pp(b){const s=$('pd').value;if(!s||s>today())return toast('Alege întâi prima zi.');for(let i=0;i<+b.dataset.v;i++){const k=add(s,i);if(k>today())break;const d=touched(k);if(!(d.b>=2))d.b=3}drawCyc();toast('Menstruația a fost adăugată.')},
med(b){medDlg(b.dataset.v)},mk(b){keepMed();draft.k=b.dataset.v;const y=$('dlg').scrollTop;drawMed();$('dlg').scrollTop=y},
msave(){keepMed();if(!draft.k)return $('mer').textContent='Alege întâi un tip din listă.';if(!draft.start)return $('mer').textContent='Alege data de început.';if(draft.end&&draft.end<draft.start)return $('mer').textContent='Data de oprire e înaintea începutului.';draft.t=Date.now();S.meds[draft.id]=draft;save('profil');$('dlg').close();draw()},
mdel(){const m=S.meds[draft.id];m.del=true;m.t=Date.now();save('profil');$('dlg').close();draw();toast('Tratamentul a fost șters.',()=>{m.del=false;m.t=Date.now();save('profil');draw()})},
mend(b){const m=S.meds[b.dataset.v];m.end=today();m.t=Date.now();save('profil');drawPat();toast('Notat. Nu opri un tratament prescris fără medic.',()=>{m.end=null;m.t=Date.now();save('profil');drawPat()})},
pdf,copy(){navigator.clipboard.writeText(asText()).then(()=>$('pst').textContent='Copiat.',()=>$('pst').textContent='Copierea nu a mers în acest browser.')},
br(){breathe('orb','orbt','brb')},kl(b){kl=+b.dataset.v;drawCare()},
kg(){cycle('kg','korb','kt','kgb',Array.from({length:16},(_,i)=>i%2?['Relaxează',kl+1,.72,1.5,(i+1)/2+' din 8']:['Strânge',kl,1,1,i/2+1+' din 8']),'Începe seria',()=>{const d=touched(today());d.f=d.f||{};d.f.kegel=1;toast('Serie terminată și notată în jurnal.')})},
sos,sbr(){breathe('sorb','sot','sobt')},shf(){const k=today(),d=touched(k);d.hf=(d.hf||0)+1;d.s=d.s||{};d.s.bufeu=d.s.bufeu||1;drawDay();toast('Bufeu notat. Azi: '+d.hf+'.')},
set(){wipeAsk=false;setDlg()},x(){$('dlg').close()},undo(){undoFn?.();$('toast').hidden=true},
fz(b){pref.z=+b.dataset.v;look();press(b,true)},lm(b){pref.l=b.dataset.v;look();press(b,true)},
exp(){try{down('Rodie-copie-'+today()+'.json',new Blob([JSON.stringify({days:S.days,p:S.p,meds:S.meds})],{type:'application/json'}));$('sst').textContent='Copia e salvată. Conține date medicale, păstreaz-o în siguranță.'}catch{$('sst').textContent='Copia nu a fost salvată.'}},
imp(){$('fi').click()},
wipe(){if(real)return $('sst').textContent='Ești în demo. Închide-l întâi.';if(!wipeAsk){wipeAsk=true;return setDlg()}wipeAsk=false;S=blank();S.w=Date.now();cache();draw();setDlg();$('sst').textContent='Jurnalul a fost șters.'},
demo1(){if(!real){real=S;S=demo()}sel=today();$('dlg').open&&$('dlg').close();$('demo').hidden=false;location.hash==='#tipare'?draw():location.hash='tipare'},
demo0(){if(real){S=real;real=null}$('demo').hidden=true;sel=today();draw()},
};
const press=(b,on)=>{b.parentElement.querySelectorAll('[aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',x===b&&on))},flip=b=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act[b.dataset.a]?.(b)});
document.addEventListener('keydown',e=>{const s=e.target.closest?.('.sd');if(!s)return;const m={ArrowLeft:-1,ArrowRight:1}[e.key];if(m){const n=add(sel,m);if(n<=today()&&diff(n,today())<30){sel=n;drawDay();document.querySelector('.sd[tabindex="0"]').focus()}e.preventDefault()}});
document.addEventListener('change',e=>{const q=e.target.dataset?.q;if(q)P({q:{...S.p.q,[q]:e.target.checked}})});
$('find-a').addEventListener('input',drawGuide);
$('dlg').addEventListener('close',()=>{if(run.br){clearTimeout(run.br);run.br=0;$('orb').style.transform='';$('orbt').textContent='Gata?';$('brb').textContent='Începe 2 minute'}if(!real)drawOnb()});
const V=['azi','tipare','medic','ingrijire','ghid'];let cur='';
function draw(){const h=V.includes(location.hash.slice(1))?location.hash.slice(1):'azi';for(const v of V)$(v).hidden=v!==h;document.querySelectorAll('#tabs a').forEach(a=>a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  ({azi(){drawOnb();drawDay()},tipare:drawPat,medic:drawDoc,ingrijire:drawCare,ghid(){drawGuide()}})[h]();if(cur!==h){if(cur)scrollTo(0,0);cur=h}}
addEventListener('hashchange',draw);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==lastToday){if(sel===lastToday)sel=today();lastToday=today();if(!typing())draw()}});
look();draw();
navigator.storage?.persist?.().catch(()=>{});
/* alt tab a salvat ceva: preluăm */
addEventListener('storage',e=>{if(e.key==='rodie:'+who&&e.newValue){const n=Object.assign(blank(),JSON.parse(e.newValue));if(real)real=n;else{S=n;if(!typing())draw()}}});
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
}
