/* ============ page 5: functional dependencies ============ */
(function(){const {x,m,esc}=H;
const F5=FD.parse('A->BCE, CD->E, B->D, E->A, C->B');
const fdList=(F,opt={})=>`<ol class="fdlist" dir="ltr">${F.map((f,i)=>`<li class="${(opt.cls&&opt.cls[i])||''}">${opt.strike&&opt.strike[i]?fdStrike(f,opt.strike[i]):`${f.l}→${f.r}`}</li>`).join('')}</ol>`;
const fdStrike=(f,s)=>`${[...f.l].map(c=>s.side==='l'&&c===s.A?`<s>${c}</s>`:c).join('')}→${[...f.r].map(c=>s.side==='r'&&c===s.A?`<s>${c}</s>`:c).join('')}`;
window.fdList=fdList;
/* closure figure: FD list (used ones marked) + growing result */
function closureSteps(X,F,label){const {steps,res}=FD.closure(X,F);const out=[];
  const fig=(k)=>{const used=steps.slice(0,k).map(s=>F.indexOf(s.fd)),last=k?F.indexOf(steps[k-1].fd):-1;const cur=k?steps[k-1].res:FD.S(X);
    return `<div class="clofig"><div class="clof"><div class="rtname">F</div>${fdList(F,{cls:F.map((_,i)=>i===last?'on':used.includes(i)?'done':'')})}</div>
      <div class="clor"><div class="rtname"><bdi dir="ltr">${label||X}⁺</bdi></div>${H.set(cur,k?steps[k-1].add:'')}<div class="muted">${cur.length} מתוך ${FD.S([].concat(...F.map(f=>[...f.l+f.r])).join('')+X).length}</div></div></div>`;};
  out.push({h:`התחלה: ${x('result = '+FD.S(X))}`,p:`<p>הסגור מתחיל מהתכונות עצמן — כל קבוצה קובעת את עצמה (רפלקסיביות).</p>`,cap:`result = ${FD.S(X)}`,fig:()=>fig(0)});
  steps.forEach((s,k)=>out.push({h:`${x(s.fd.l+'→'+s.fd.r)}`,p:`<p>אגף שמאל ${x(s.fd.l)} כבר בתוך ${x(steps[k-1]?steps[k-1].res:FD.S(X))}, ולכן מוסיפים את אגף ימין.</p><p>נוסף: ${x(s.add)}</p>`,cap:`result = ${s.res}`,fig:()=>fig(k+1)}));
  out.push({h:'אין יותר שינויים — סוף',p:`<p>עוברים שוב על כל התלויות: אף אחת לא מוסיפה תכונה חדשה. האלגוריתם עוצר.</p>${m(`${FD.S(X)}⁺ = ${res}`)}`,cap:`${FD.S(X)}⁺ = ${res}`,fig:()=>fig(steps.length)});
  return out;}
GEN['f-closA']=()=>({steps:closureSteps('A',F5)});
GEN['f-closB']=()=>({steps:closureSteps('B',F5)});
/* candidate key: course algorithm */
GEN['f-key']=()=>{const R='ABCDE',{key,steps}=FD.oneKey(R,F5);let cur=R;const out=[{h:`התחלה: ${x('result = R = ABCDE')}`,p:'<p>R כולה היא תמיד מפתח־על. מנסים להוריד ממנה תכונה אחת בכל פעם.</p>',cap:'result = ABCDE',fig:()=>keyFig(R,R,'')}];
  steps.forEach(s=>{const before=cur;if(s.ok)cur=s.try;const now=cur;
    out.push({h:`מנסים להוריד את ${s.A}`,p:`${trace(s.try,F5)}<p>${s.ok?`הסגור הוא כל R — ${s.A} מיותרת ויוצאת.`:`הסגור אינו כל R — ${s.A} נחוצה ונשארת.`}</p>`,cap:`result = ${now}`,fig:()=>keyFig(R,now,s.A,s.ok)});});
  out.push({h:'התוצאה',p:`<p>המפתח שהתקבל: ${x(key)}. אבל הסדר משנה: אם היינו מנסים להוריד קודם את E, היינו מקבלים מפתח אחר.</p><p>כל המפתחות הקבילים (בדיקה של כל תת־הקבוצות): ${x(FD.keys(R,F5).join(', '))}</p>`,cap:`מפתח קביל: ${key}`,fig:()=>keyFig(R,key,'')});
  return {steps:out};};
function keyFig(R,cur,A,ok){return `<div class="keyfig">${[...R].map(c=>`<span class="kc ${cur.includes(c)?'in':'out'}${c===A?(ok?' drop':' keep'):''}">${c}</span>`).join('')}</div>`;}
/* full closure trace: the F used, then every step of the algorithm */
function trace(X,G,note){const cl=FD.closure(X,G);
  return `<div class="ctrace">${note?`<p class="ctn">${note}</p>`:''}<div class="ctf" dir="ltr">F = { ${G.map(f=>`${f.l}→${f.r}`).join(', ')} }</div>
  <ol class="calcsteps" dir="ltr"><li>result = ${FD.S(X)||'∅'}</li>${cl.steps.map(s=>`<li>${s.fd.l}→${s.fd.r} &nbsp;⇒&nbsp; + ${s.add} &nbsp;= ${s.res}</li>`).join('')}${cl.steps.length?'':'<li>(אף תלות לא מוסיפה)</li>'}</ol>${m(`${FD.S(X)||'∅'}⁺ = ${cl.res||'∅'}`)}</div>`;}
/* candidate keys, explained */
function keysHow(R,F){R=FD.S(R);const ks=FD.keys(R,F);const rhs=FD.S(F.map(f=>f.r).join(''));const core=FD.minus(R,rhs);
  let h=`<p>תכונה שלא מופיעה באף אגף ימין אף תלות לא קובעת — ולכן היא חייבת להיות בכל מפתח: ${x(core||'∅')}.${core?'':' אין כזו, אז בודקים קבוצות מהקטנה לגדולה, ומדלגים על כל קבוצה שמכילה מפתח שכבר נמצא.'}</p>`;
  const singles=[...R].filter(a=>!ks.includes(a));if(singles.length&&!core)h+=`<p>תכונות בודדות שאינן מפתח (הסגור שלהן אינו R):</p><ul class="ksub" dir="ltr">${singles.map(a=>`<li>${a}⁺ = ${FD.clo(a,F)}</li>`).join('')}</ul>`;
  ks.forEach(k=>{const subs=[...k].length>1?[...k].map(a=>FD.minus(k,a)):[];
    h+=`<p>בודקים את ${x(k)}:</p>${trace(k,F)}<p>הסגור הוא כל R — ${x(k)} מפתח־על.${subs.length?` מינימלי? מורידים כל תכונה בתורה:`:' יש בו תכונה אחת, ולכן הוא מינימלי.'}</p>`+
     (subs.length?`<ul class="ksub" dir="ltr">${subs.map(t=>`<li>${t}⁺ = ${FD.clo(t,F)} ≠ R</li>`).join('')}</ul><p>אף תת־קבוצה אינה מפתח־על — ${x(k)} מפתח קביל.</p>`:'');});
  /* why there are no other keys: every subset, size by size (small schemes only) */
  if(R.length<=6){const all=[];(function rec(i,cur){if(i===R.length){if(cur)all.push(cur);return}rec(i+1,cur+R[i]);rec(i+1,cur)})(0,'');
  const bySize={};all.forEach(X=>{(bySize[X.length]=bySize[X.length]||[]).push(X)});
  const rows=Object.keys(bySize).map(Number).sort((a,b)=>a-b).filter(n=>n<R.length).map(n=>{
    const L=bySize[n],kk=L.filter(X=>ks.includes(X)),sup=L.filter(X=>!ks.includes(X)&&ks.some(k=>FD.sub(k,X))),no=L.filter(X=>!ks.includes(X)&&!ks.some(k=>FD.sub(k,X)));
    return {c:[String(n),kk.length?`<b dir="ltr">${kk.join(', ')}</b>`:'—',sup.length?`<span dir="ltr">${sup.join(', ')}</span>`:'—',no.length?`<span dir="ltr">${no.map(X=>X+'⁺ = '+FD.clo(X,F)).join(' ,  ')}</span>`:'—']};});
  h+=`<p><b>למה אין מפתחות נוספים?</b> עוברים על כל תת־קבוצה של R לפי גודל. קבוצה שמכילה מפתח שכבר נמצא היא מפתח־על, אבל לא מינימלית. לכל שאר הקבוצות מחשבים סגור:</p>`+H.tbl(['גודל','מפתח קביל','מכילה מפתח — לא מינימלית','לא מפתח (הסגור חסר תכונות)'],rows);}
  return {ks,html:h};}
window.FDX={trace,keysHow};
/* canonical cover stepper */
function canonSteps(F){const {Fc,log}=FD.canon(F);const out=[];let cur=log[0].F;
  out.push({h:'התחלה: איחוד אגפי שמאל זהים',p:`<p>תלויות עם אותו אגף שמאל מאוחדות לאחת (כלל האיחוד). זה לא משנה את הסגור.</p>`,cap:`${cur.length} תלויות`,fig:(c=>()=>fdList(c))(cur)});
  log.slice(1).forEach(L=>{const before=cur,i=before.findIndex(f=>f.l===L.fd.l&&f.r===L.fd.r);cur=L.F;
    const lhs=L.kind==='lhs';
    out.push({h:`${L.A} עודפת ב${lhs?'אגף שמאל':'אגף ימין'} של ${x(L.fd.l+'→'+L.fd.r)}`,
      p:lhs?`<p>האם ${x(FD.minus(L.fd.l,L.A))} לבד קובעת את ${x(L.fd.r)}? מחשבים את הסגור שלה <strong>לפי F הנוכחית</strong>, צעד אחרי צעד:</p>${trace(L.X,L.G)}<p>${x(L.fd.r)} בפנים — ${L.A} מיותרת.</p>`
        :`<p>מורידים את ${L.A} מאגף ימין של התלות, ובודקים אם עדיין אפשר להסיק אותה. מחשבים את ${x(L.fd.l+'⁺')} לפי F שבה התלות היא ${x(L.fd.l+'→'+(FD.minus(L.fd.r,L.A)||'∅'))}:</p>${trace(L.X,L.G)}<p>${L.A} עדיין בסגור — היא עודפת.</p>`,
      cap:`${L.merged?'אחרי איחוד: ':''}${cur.length} תלויות`,fig:((b,c,i,L)=>()=>`<div class="cvfig"><div><div class="rtname">לפני</div>${fdList(b,{strike:b.map((_,k)=>k===i?{side:L.kind==='lhs'?'l':'r',A:L.A}:null),cls:b.map((_,k)=>k===i?'on':'')})}</div><div class="cvarr">←</div><div><div class="rtname">אחרי</div>${fdList(c)}</div></div>`)(before,cur,i,L)});});
  out.push({h:'סוף: אין תכונות עודפות',p:`<p>בדקנו כל תכונה בכל תלות — אין עוד עודפות, ולכל אגף שמאל תלות אחת.</p>${m('F<sub>c</sub> = { '+FD.fds(Fc)+' }')}<p class="sxnote">הכיסוי הקנוני אינו יחיד: סדר הבדיקה יכול לתת תוצאה אחרת, שקולה לוגית. כאן הבדיקה היא לפי סדר התלויות, ובכל תלות קודם אגף שמאל.</p>`,cap:`F_c — ${Fc.length} תלויות`,fig:()=>fdList(Fc)});
  return out;}
GEN['f-canon5']=()=>({steps:canonSteps(F5)});
GEN['f-canon6']=()=>({steps:canonSteps(FD.parse('E->NS, NL->EMD, EN->LCD, C->S, D->M, M->D, EPD->AE, NLCP->A'))});

/* slide-2 relation: does X→Y hold? */
{const host=document.getElementById('fdRel');if(host){const R='ABCD',rows=['aehl','afhm','bfim','cgin','cgio'];let X='A',Y='C';
  const draw=()=>{const ix=c=>R.indexOf(c);let bad=null;const seen={};
    rows.forEach((r,i)=>{const kx=[...X].map(c=>r[ix(c)]).join(),ky=[...Y].map(c=>r[ix(c)]).join();if(kx in seen&&seen[kx].ky!==ky&&!bad)bad=[seen[kx].i,i];if(!(kx in seen))seen[kx]={ky,i};});
    const tr=rows.map((r,i)=>`<tr class="${bad&&bad.includes(i)?'bad':''}">${[...r].map((v,j)=>`<td class="${X.includes(R[j])?'cx':Y.includes(R[j])?'cy':''}">${v}</td>`).join('')}</tr>`).join('');
    host.querySelector('.fdrt').innerHTML=`<table class="rt" dir="ltr"><thead><tr>${[...R].map(c=>`<th class="${X.includes(c)?'cx':Y.includes(c)?'cy':''}">${c}</th>`).join('')}</tr></thead><tbody>${tr}</tbody></table>`;
    host.querySelector('.fdv').innerHTML=!X||!Y?'<span class="muted">בחר אגף שמאל ואגף ימין</span>':`${x(X+'→'+Y)} ${bad?`<b class="no">לא מתקיימת</b>: בשורות ${bad[0]+1} ו־${bad[1]+1} יש אותו ${X}, אבל ${Y} שונה.`:`<b class="yes">מתקיימת</b>: כל ערך של ${X} מופיע עם ערך אחד בלבד של ${Y}${FD.sub(Y,X)?' (תלות טריוויאלית)':''}.`}`;
    host.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.side==='l'?X:Y).includes(b.dataset.a)));};
  host.querySelector('.fdpick').innerHTML=['l','r'].map(sd=>`<div><span class="muted">${sd==='l'?'אגף שמאל':'אגף ימין'}:</span> ${[...R].map(c=>`<button type="button" class="chip" data-side="${sd}" data-a="${c}">${c}</button>`).join('')}</div>`).join('');
  host.addEventListener('click',e=>{const b=e.target.closest('[data-side]');if(!b)return;const a=b.dataset.a;if(b.dataset.side==='l')X=X.includes(a)?FD.minus(X,a):FD.uni(X,a);else Y=Y.includes(a)?FD.minus(Y,a):FD.uni(Y,a);draw();});draw();}}

/* calculator */
{const C=document.getElementById('fdCalc');if(C){const go=()=>{const R=FD.S(C.querySelector('[name=R]').value.replace(/[^A-Za-z]/g,'').toUpperCase());
  const F=FD.parse(C.querySelector('[name=F]').value.toUpperCase());const X=FD.S(C.querySelector('[name=X]').value.replace(/[^A-Za-z]/g,'').toUpperCase());const out=C.querySelector('.calcout');
  if(!R||!F.length){out.innerHTML='<div class="sqlmsg">הזן תבנית ותלויות.</div>';return;}
  const extra=FD.minus(FD.S(F.map(f=>f.l+f.r).join('')),R);if(extra){out.innerHTML=`<div class="sqlerr">התכונות ${esc(extra)} מופיעות בתלויות אבל לא ב־R.</div>`;return;}
  const ks=FD.keys(R,F),{Fc,log}=FD.canon(F),cl=X?FD.closure(X,F):null,bv=FD.bcnfViolation(R,F),tv=FD.is3NF(R,F);
  out.innerHTML=`<div class="calcgrid">
   ${cl?`<div class="calcbox"><h4>${x(X+'⁺')}</h4><ol class="calcsteps" dir="ltr"><li>result = ${X}</li>${cl.steps.map(s=>`<li>${s.fd.l}→${s.fd.r} &nbsp;⇒&nbsp; + ${s.add} &nbsp;= ${s.res}</li>`).join('')}</ol>${m(`${X}⁺ = ${cl.res}`)}<p>${FD.sub(R,cl.res)?`${x(X)} מפתח־על של R.`:`${x(X)} אינו מפתח־על.`}</p></div>`:''}
   <div class="calcbox"><h4>מפתחות קבילים</h4>${m(ks.join(',  '))}<p class="muted">תכונות ראשוניות: ${x(FD.S(ks.join(''))||'—')}</p><details class="how"><summary>איך מצאנו</summary>${keysHow(R,F).html}</details></div>
   <div class="calcbox"><h4>כיסוי קנוני</h4>${fdList(Fc)}<ul class="calclog">${log.slice(1).map(L=>`<li>${L.A} עודפת ב${L.kind==='lhs'?'אגף שמאל':'אגף ימין'} של ${x(L.fd.l+'→'+L.fd.r)}:<details class="how"><summary>${x(L.why)}</summary>${trace(L.X,L.G)}</details></li>`).join('')||'<li>אין תכונות עודפות</li>'}</ul></div>
   <div class="calcbox"><h4>צורה נורמלית של R</h4><p>${bv?`<b class="no">לא ב־BCNF</b>: ${x(bv.l+'→'+bv.r)} ו־${x(bv.l)} אינו מפתח־על:</p>${trace(bv.l,F)}<p>`:'<b class="yes">ב־BCNF</b>'}</p><p>${bv?(tv?`<b class="no">לא ב־3NF</b>: ${x(tv.l+'→'+tv.r)}, ו־${x(tv.r)} לא כולה ראשונית.`:'<b class="yes">ב־3NF</b> — כל הפרה של BCNF היא לתכונות ראשוניות.'):''}</p></div></div>`;};
  C.querySelector('.calcBtn').onclick=go;C.querySelectorAll('input').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')go();}));
  C.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{const [R,F,X]=b.dataset.ex.split('|');C.querySelector('[name=R]').value=R;C.querySelector('[name=F]').value=F;C.querySelector('[name=X]').value=X;go();});go();}}

/* practice with checker */
document.querySelectorAll('.fdcheck').forEach(el=>{const R=el.dataset.r,F=FD.parse(el.dataset.f),kind=el.dataset.kind,arg=el.dataset.arg;
  const want=kind==='clo'?FD.clo(arg,F):kind==='keys'?FD.keys(R,F).sort().join(','):'';const inp=el.querySelector('input'),out=el.querySelector('.fdres');
  const norm=v=>kind==='clo'?FD.S(v.replace(/[^A-Za-z]/g,'').toUpperCase()):v.toUpperCase().split(/[,\s;]+/).filter(Boolean).map(k=>FD.S(k)).sort().join(',');
  const go=()=>{const got=norm(inp.value);if(!got){out.innerHTML='';return;}out.innerHTML=got===want?'<span class="verdict good">נכון ✓</span>':`<span class="verdict bad">עדיין לא${kind==='clo'?(FD.sub(got,want)?' — חסרות תכונות':' — יש תכונות שלא נקבעות'):''}</span>`;};
  el.querySelector('button').onclick=go;inp.addEventListener('keydown',e=>{if(e.key==='Enter')go();});});
/* ex5 Q1: DDL editor */
{const host=document.getElementById('ddl5');const K=window.SQLKIT;if(host&&K){const sql=host.querySelector('script[type="text/plain"]').textContent.trim();
  host.querySelector('.ddlbtn').onclick=function(){const ed=host.querySelector('.ddled');ed.hidden=!ed.hidden;this.textContent=ed.hidden?'ערוך והרץ':'סגור עורך';if(!ed.dataset.made){ed.dataset.made=1;K.editor(ed,'empty',sql,r=>K.resultHTML(r,'התוצאה'));}};}}
})();
/* ============ lecture 23/11 + 30/11 examples (gap report 3/12) ============ */
(function(){const {x,m}=H;const T=(X,F,n)=>FDX.trace(X,F,n);
/* closure with every pass and every FD checked — the lecturer's "worst order" run */
function passSteps(X,F){let r=FD.S(X);const out=[];const R=FD.S(F.map(f=>f.l+f.r).join('')+X);
  const fig=(rows,cur)=>`<div class="pfig"><table class="rt pass" dir="ltr"><thead><tr><th>תלות</th><th>α ⊆ result</th><th>result</th></tr></thead><tbody>${rows.map(w=>`<tr class="${w.add?'add':w.ok?'ok':'no'}"><td>${w.f.l}→${w.f.r}</td><td>${w.ok?'✓':'✗'}${w.add?' + '+w.add:w.ok?' (אין חדש)':''}</td><td>${w.res}</td></tr>`).join('')}</tbody></table><div class="muted" dir="ltr">result = ${cur}</div></div>`;
  out.push({h:`התחלה: ${x('result = '+r)}`,p:`<p>הסגור מתחיל מהתכונות עצמן. בכל <b>מעבר</b> עוברים על כל התלויות בסדר שבו הן כתובות. תלות ״פועלת״ אם אגף השמאל שלה כולו בתוך result.</p>`,cap:`result = ${r}`,fig:(r0=>()=>fig([],r0))(r)});
  for(let pass=1;pass<20;pass++){const rows=[];let ch=false;
    F.forEach(f=>{const ok=FD.sub(f.l,r),add=ok?FD.minus(f.r,r):'';if(add){r=FD.uni(r,f.r);ch=true}rows.push({f,ok,add,res:r})});
    const snap=r;const added=rows.filter(w=>w.add).map(w=>`${x(w.f.l+'→'+w.f.r)} מוסיפה ${x(w.add)}`);
    out.push({h:`מעבר ${pass}`,p:ch?`<p>${added.join('; ')}.</p><p>${rows.filter(w=>!w.ok).length?`התלויות ${rows.filter(w=>!w.ok).map(w=>x(w.f.l+'→'+w.f.r)).join(', ')} לא פועלות — אגף השמאל שלהן עוד לא כולו ב־result.`:''}</p><p>היה שינוי, ולכן עושים עוד מעבר.</p>`
      :`<p>אף תלות לא מוסיפה תכונה חדשה — האלגוריתם עוצר.</p>${m(`${FD.S(X)}⁺ = ${r}`)}<p>${FD.sub(R,r)?`הסגור הוא כל R, ולכן ${x(FD.S(X))} מפתח־על.`:`הסגור אינו כל R, ולכן ${x(FD.S(X))} אינו מפתח־על.`}</p>`,cap:ch?`אחרי מעבר ${pass}: result = ${snap}`:`${FD.S(X)}⁺ = ${snap}`,fig:()=>fig(rows,snap)});
    if(!ch)break;}
  return out;}
const FL=FD.parse('CG->H, CG->I, B->H, A->B, A->C');
GEN['f-lecA']=()=>({steps:passSteps('A',FL)});
GEN['f-lecAG']=()=>({steps:passSteps('AG',FL)});
GEN['f-chain']=()=>({steps:passSteps('A',FD.parse('C->D, B->C, A->B'))});
/* candidate key by elimination, left to right */
const kfig=(R,cur,A,ok)=>`<div class="keyfig">${[...R].map(c=>`<span class="kc ${cur.includes(c)?'in':'out'}${c===A?(ok?' drop':' keep'):''}">${c}</span>`).join('')}</div>`;
function keySteps(R,F){const {key,steps}=FD.oneKey(R,F);let cur=R;const out=[{h:`התחלה: ${x('result = R = '+R)}`,p:'<p>R כולה היא תמיד מפתח־על. מנסים להוריד ממנה תכונה אחת בכל פעם, משמאל לימין. תכונה יוצאת רק אם מה שנשאר עדיין קובע את כל R.</p>',cap:`result = ${R}`,fig:()=>kfig(R,R,'')}];
  steps.forEach(s=>{if(s.ok)cur=s.try;const now=cur;
    out.push({h:`מנסים להוריד את ${s.A}`,p:`<p>בודקים את ${x(s.try||'∅')}:</p>${T(s.try,F)}<p>${s.ok?`הסגור הוא כל R — ${s.A} מיותרת ויוצאת.`:`הסגור אינו כל R — ${s.A} נחוצה ונשארת.`}</p>`,cap:`result = ${now}`,fig:()=>kfig(R,now,s.A,s.ok)});});
  out.push({h:'התוצאה',p:`<p>המפתח שהתקבל: ${x(key)}.</p>`,cap:`מפתח קביל: ${key}`,fig:()=>kfig(R,key,'')});
  return out;}
GEN['f-lecKey']=()=>{const s=keySteps('ABCGHI',FD.parse('A->B, A->C, CG->H, CG->I, B->H'));s[s.length-1].p+=`<p>הוא גם המפתח הקביל <b>היחיד</b>: ${x('A')} ו־${x('G')} לא מופיעות באף אגף ימין, ולכן הן חייבות להיות בכל מפתח, ו־${x('AG')} כבר מפתח.</p>`;return {steps:s};};
GEN['f-twoKeys']=()=>{const F=FD.parse('A->B, B->A'),R='ABC';
  const a=keySteps(R,F);const F2=FD.oneKey('BAC',F);
  a[a.length-1].p+=`<p><b>אותו אלגוריתם, סדר אחר:</b> אם מנסים להוריד קודם את ${x('B')}, נשארת ${x('AC')}:</p>${T('AC',F)}<p>ולכן מתקבל המפתח ${x('AC')}. לתבנית הזו שני מפתחות קבילים: ${x(FD.keys(R,F).join(', '))}. סדר ההסרה קובע איזה מהם האלגוריתם מוצא.</p>`;return {steps:a};};
/* canonical cover with a fixed, explained order of checks */
function canonManual(F0,plan,final){const out=[];let F=F0.map(f=>({...f}));
  out.push({h:'התחלה',p:`<p>מתחילים מ־F:</p>${m('F = { '+FD.fds(F)+' }')}`,cap:`${F.length} תלויות`,fig:()=>fdList(F0)});
  plan.forEach(st=>{const before=F.map(f=>({...f}));if(st.F)F=FD.parse(st.F);const after=F.map(f=>({...f}));
    out.push({h:st.h,p:st.p(before),cap:st.cap||`${after.length} תלויות`,fig:()=>`<div class="cvfig"><div><div class="rtname">לפני</div>${fdList(before)}</div><div class="cvarr">←</div><div><div class="rtname">אחרי</div>${fdList(after)}</div></div>`})});
  out.push({h:'הכיסוי הקנוני',p:`${m('F<sub>c</sub> = { '+final+' }')}<p>אין יותר תכונות עודפות, ולכל אגף שמאל תלות אחת.</p>`,cap:'F_c',fig:()=>fdList(FD.parse(final.replace(/→/g,'->')))});
  return out;}
const P=s=>FD.parse(s);
GEN['f-canonK']=()=>({steps:canonManual(P('A->BC, B->C, A->B, AB->C'),[
 {h:'איחוד אגפי שמאל זהים',F:'A->BC, B->C, AB->C',p:()=>`<p>${x('A→BC')} ו־${x('A→B')} בעלות אותו אגף שמאל, ולכן מאחדים אותן ל־${x('A→BC')}.</p>`},
 {h:`האם ${x('A')} עודפת ב־${x('AB→C')}?`,F:'A->BC, B->C',p:b=>`<p>תכונה באגף <b>שמאל</b>: מחשבים את הסגור של מה שנשאר, ${x('B')}, לפי F הנוכחית:</p>${T('B',b)}<p>${x('C')} בפנים — ${x('A')} עודפת. ${x('AB→C')} הופכת ל־${x('B→C')}, שכבר קיימת, ולכן נשארת פעם אחת.</p>`},
 {h:`האם ${x('C')} עודפת ב־${x('A→BC')}?`,F:'A->B, B->C',p:()=>`<p>תכונה באגף <b>ימין</b>: מורידים אותה ומחשבים את ${x('A⁺')} לפי F′:</p>${T('A',P('A->B, B->C'))}<p>${x('C')} בפנים — עודפת.</p>`},
 {h:`האם ${x('B')} עודפת ב־${x('A→B')}? האם ${x('C')} עודפת ב־${x('B→C')}?`,p:()=>`<p>מורידים את ${x('B')} — התלות נעלמת. מחשבים את ${x('A⁺')} לפי מה שנשאר:</p>${T('A',P('B->C'))}<p>${x('B')} לא בפנים — לא עודפת. באותו אופן:</p>${T('B',P('A->B'))}<p>${x('C')} לא בפנים — לא עודפת.</p>`,cap:'אין שינוי'}],'A→B, B→C')});
GEN['f-canon9']=()=>({steps:canonManual(P('AB->BC, C->AH, DE->GH, D->E'),[
 {h:`${x('B')} באגף ימין של ${x('AB→BC')}`,F:'AB->C, C->AH, DE->GH, D->E',p:()=>`<p>${x('B')} מופיעה בשני האגפים — היא תמיד עודפת באגף ימין (התלות ${x('AB→B')} טריוויאלית). בבדיקה המלאה, לפי F′ עם ${x('AB→C')}:</p>${T('AB',P('AB->C, C->AH, DE->GH, D->E'))}<p>${x('B')} בפנים — עודפת.</p>`},
 {h:`${x('A')} או ${x('B')} באגף שמאל של ${x('AB→C')}`,p:b=>`<p>מורידים את ${x('A')} ומחשבים את ${x('B⁺')} לפי F:</p>${T('B',b)}<p>${x('C')} לא בפנים — ${x('A')} לא עודפת. מורידים את ${x('B')}:</p>${T('A',b)}<p>גם כאן ${x('C')} לא בפנים — ${x('B')} לא עודפת.</p>`,cap:'אין שינוי'},
 {h:`${x('A')} או ${x('H')} באגף ימין של ${x('C→AH')}`,p:()=>`<p>בלי ${x('A')}:</p>${T('C',P('AB->C, C->H, DE->GH, D->E'))}<p>${x('A')} לא בפנים — לא עודפת. בלי ${x('H')}:</p>${T('C',P('AB->C, C->A, DE->GH, D->E'))}<p>${x('H')} לא בפנים — לא עודפת.</p>`,cap:'אין שינוי'},
 {h:`${x('E')} באגף שמאל של ${x('DE→GH')}`,F:'AB->C, C->AH, D->GH, D->E',p:b=>`<p>מחשבים את ${x('D⁺')} לפי F:</p>${T('D',b)}<p>${x('GH')} בפנים — ${x('E')} עודפת, ו־${x('DE→GH')} הופכת ל־${x('D→GH')}.</p>`},
 {h:'בדיקת שאר התכונות, ואיחוד',F:'AB->C, C->AH, D->EGH',p:()=>`<p>בלי ${x('G')} ב־${x('D→GH')}:</p>${T('D',P('AB->C, C->AH, D->H, D->E'))}<p>${x('G')} לא בפנים. באותו אופן ${x('H')} ו־${x('E')} לא עודפות. לבסוף מאחדים את ${x('D→GH')} ו־${x('D→E')} ל־${x('D→EGH')}.</p>`}],'AB→C, C→AH, D→EGH')});
GEN['f-canonTwo']=()=>{const F=P('AB->C, A->B, B->A');return {steps:[
 {h:'שתי תכונות שכל אחת מהן עודפת',p:`<p>ב־${x('AB→C')} אפשר לבדוק את ${x('A')} ואת ${x('B')}:</p>${T('B',F,'בלי A:')}${T('A',F,'בלי B:')}<p>בשני המקרים ${x('C')} בפנים — כל אחת מהן <b>לבדה</b> עודפת. אבל אחרי שמורידים אחת, השנייה נשארת לבדה באגף שמאל, ותכונה בודדת באגף שמאל לעולם אינה עודפת. ״אולי זה עודף או זה עודף — אבל לא שניהם״.</p>`,cap:'שתי אפשרויות',fig:()=>fdList(F)},
 {h:`אפשרות 1: מורידים את ${x('A')}`,p:`<p>מתקבל ${x('{ B→C, A→B, B→A }')}, ואחרי איחוד:</p>${m('F<sub>c1</sub> = { A→B, B→AC }')}`,cap:'F_c1',fig:()=>fdList(P('A->B, B->AC'))},
 {h:`אפשרות 2: מורידים את ${x('B')}`,p:`<p>מתקבל ${x('{ A→C, A→B, B→A }')}, ואחרי איחוד:</p>${m('F<sub>c2</sub> = { A→BC, B→A }')}<p>שני הכיסויים שונים, אבל שניהם שקולים ל־F ושקולים זה לזה. לכן הכיסוי הקנוני <b>אינו יחיד</b>, ובמבחן כל אחד מהם נכון.</p>`,cap:'F_c2',fig:()=>fdList(P('A->BC, B->A'))}]};};
})();

/* ex5 Q6: an alternative canonical cover, every closure shown */
{const host=document.querySelector('#canon6alt .c6steps');if(host&&window.FDX){const {x}=H,T=FDX.trace,P=FD.parse;
 const F=P('E->NS, NL->EMD, EN->LCD, C->S, D->M, M->D, EPD->AE, NLCP->A');
 const F1=P('E->NS, NL->EMD, EN->LCD, C->S, D->M, M->D, EPD->A, NLCP->A');
 host.innerHTML=`<p><b>1. ${x('E')} באגף ימין של ${x('EPD→AE')}</b> — ${x('E')} מופיעה בשני האגפים, ולכן היא עודפת מימין (התלות ${x('EPD→E')} טריוויאלית). נשארת ${x('EPD→A')}.</p>
 <p><b>2. ${x('D')} באגף שמאל של ${x('EPD→A')}</b> — מחשבים את הסגור של מה שנשאר, ${x('EP')}, לפי F הנוכחית:</p>${T('EP',F1)}<p>${x('A')} בפנים, ולכן ${x('D')} עודפת: ${x('EPD→A')} הופכת ל־${x('EP→A')}.</p>
 <p><b>3. כל אגף ימין של ${x('NLCP→A')}</b> — מורידים את ${x('A')} (התלות נעלמת) ובודקים אם עדיין אפשר להסיק אותה:</p>${T('CLNP',P('E->NS, NL->EMD, EN->LCD, C->S, D->M, M->D, EP->A'))}<p>${x('A')} בפנים, ולכן כל התלות מיותרת ונמחקת.</p>
 <p><b>4. שאר הצעדים</b> — כמו בפתרון שלמעלה: ${x('N')} עודפת ב־${x('EN→LCD')}, ${x('M')} עודפת ב־${x('NL→EMD')}, ${x('D')} עודפת ב־${x('NL→ED')} ו־${x('S')} עודפת ב־${x('E→NS')}, ואחר כך מאחדים את אגפי השמאל ${x('E')}.</p>`;}}
