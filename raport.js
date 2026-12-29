/* Raportul PDF, A4. r = report() din app.js */
function makeReport(r,u){
  const {jsPDF}=window.jspdf,p=new jsPDF({unit:'mm',format:'a4'}),W=210,M=16,R=W-M;let y=0;
  p.addFileToVFS('r.ttf',RODIE_FONT.r);p.addFont('r.ttf','F','normal');p.addFileToVFS('b.ttf',RODIE_FONT.b);p.addFont('b.ttf','F','bold');
  const ink='#2c0a14',mut='#74505a',red='#b0183b';
  const f=(s,b,c)=>{p.setFont('F',b?'bold':'normal');p.setFontSize(s);p.setTextColor(c||ink)};
  const need=h=>{if(y+h>280){p.addPage();y=20}};
  const para=(t,s=10,b,c,x=M,w=R-x)=>{f(s,b,c);const L=p.splitTextToSize(t,w),h=s*.47;for(const l of L){need(h);f(s,b,c);p.text(l,x,y);y+=h}};
  const head=t=>{need(20);y+=5;f(13,1,red);p.text(t,M,y);y+=6.5};
  p.setFillColor(red);p.rect(0,0,W,25,'F');f(17,1,'#ffffff');p.text('Raport pentru consult: perimenopauză și menopauză',M,11.5);f(10,0,'#ffffff');p.text(`${u.fd(r.from)} – ${u.fd(r.to)}. Notat zilnic de pacientă în aplicația Rodie.${u.demo?' DATE DEMONSTRATIVE.':''}`,M,18.5);
  y=33;f(10,0);p.text('Nume: ______________________________     Data nașterii: ______________',M,y);y+=7;
  para(`Vârstă: ${r.age}. Etapă estimată din ciclu (STRAW+10): ${u.low(r.st.n)}.`);
  if(r.hist.length)para('Istoric: '+r.hist.map(u.low).join('; ')+'.');
  const k=[[String(r.n),`zile notate din ${r.days}`],[r.hf==null?'–':u.nr(r.hf),'bufeuri pe zi, medie'],[r.min==null?'–':r.min===r.max?String(r.min):r.min+'–'+r.max,'zile între menstruații'],[r.sl==null?'–':String(r.sl),`nopți sub 6 ore din ${r.sln}`]];
  y+=6;k.forEach((x,i)=>{const X=M+i*45;f(19,1,red);p.text(x[0],X,y+3);f(9,0,mut);p.text(x[1],X,y+8)});y+=13;
  if(r.flags.length){head('De discutat cu prioritate');for(const x of r.flags){need(6);p.setFillColor('#ffb938');p.rect(M,y-3,2.6,2.6,'F');para(x[0],10.5,1,ink,M+6);y+=1}}
  if(r.top.length){head('Simptome: frecvență și severitate');f(9,0,mut);p.text('% din zilele notate',M+58,y);p.text('medie 1–3',M+146,y,{align:'right'});p.text('zile severe',R,y,{align:'right'});y+=5;
    for(const x of r.top){need(7);f(10,0);p.text(x.n,M,y);p.setFillColor('#fbdcdc');p.rect(M+58,y-3.3,62,4.2,'F');p.setFillColor(x.avg>=2.4?'#6d0a25':x.avg>=1.5?'#dc3a58':'#f7a3a8');p.rect(M+58,y-3.3,Math.max(.6,62*x.pct/100),4.2,'F');p.text(x.pct+'%',M+122,y);p.text(u.nr(x.avg),M+146,y,{align:'right'});p.text(String(x.sev),R,y,{align:'right'});y+=6.1}
    f(8.5,0,mut);need(6);p.text('Culoarea barei: deschis = ușor, roșu = moderat, închis = sever (când apare).',M,y);y+=3}
  const mo=r.months.filter(m=>m.n>=3);
  if(mo.length>1&&r.top.length){head('Evoluție lunară (intensitate medie 0–3)');need(38);const T=r.top.slice(0,4),w=(R-M-9)/T.length;
    T.forEach((t,i)=>{const X=M+i*(w+3),b=w/mo.length;f(9,1);p.text(p.splitTextToSize(t.n,w)[0],X,y);p.setDrawColor('#e0b8bd');p.line(X,y+27,X+w,y+27);mo.forEach((m,j)=>{const h=(m.v[i]||0)/3*18;p.setFillColor('#dc3a58');p.rect(X+j*b+.8,y+27-h,b-1.6,Math.max(.3,h),'F');f(7.5,0,mut);p.text(u.nr(m.v[i]||0),X+j*b+b/2,y+26-h,{align:'center'});p.text(m.m.replace('.',''),X+j*b+b/2,y+30.5,{align:'center'})})});y+=33}
  if(r.e.length){head('Istoric menstrual');const fl=['','','ușor','mediu','abundent','foarte abundent'];
    f(9,0,mut);p.text('Început',M,y);p.text('Durată',M+45,y);p.text('Flux maxim',M+75,y);p.text('Interval până la următoarea',M+115,y);y+=5;
    for(const e of r.e){need(6);f(10,0);p.text(u.fd(e.start),M,y);p.text(u.zi(e.dur),M+45,y);p.text(fl[e.max],M+75,y);p.text(e.len?u.zi(e.len):'–',M+115,y);y+=5.5}}
  if(r.meds.length){head('Tratamente și suplimente');for(const m of r.meds){para(`${m.n}: din ${u.fd(m.s)}${m.e?' până la '+u.fd(m.e):', în curs'}`,10,1);
    if(!m.x.need)para('Înainte → acum (0–3): '.replace('→','/')+m.x.r.map(([s,b,a])=>`${u.low(u.SYM[s])} ${u.nr(b)} / ${u.nr(a)}`).join('; ')+'.',9.5,0,mut);y+=1.5}}
  if(r.links.length){head('Asocieri observate (nu dovedesc o cauză)');for(const l of r.links.slice(0,4))para(`${u.FN[l.f]}: ${u.low(u.SYM[l.s])}, medie ${u.nr(l.ma)} cu, ${u.nr(l.mb)} fără${u.NIGHT.has(l.s)?' (noaptea următoare)':''}.`)}
  if(r.q.length){head('Întrebările mele');for(const q of r.q){need(7);p.setDrawColor(ink);p.rect(M,y-3,3,3);para(q.t,10.5,0,ink,M+6);y+=1.4}}
  const n=p.getNumberOfPages();for(let i=1;i<=n;i++){p.setPage(i);f(8,0,mut);p.text('Date auto-raportate. Nu constituie diagnostic.',M,290);p.text(`${i} / ${n}`,R,290,{align:'right'})}
  return p.output('blob')}
