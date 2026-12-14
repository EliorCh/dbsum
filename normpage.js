/* ============ page 6: design & normalization ============ */
(function(){const {x,m,esc}=H;const T=(X,G,n)=>window.FDX?FDX.trace(X,G,n):m(`${X}⁺ = ${FD.clo(X,G)}`);const KH=(R,F)=>window.FDX?FDX.keysHow(R,F).html:'';const det=(t,h)=>`<details class="how"><summary>${t}</summary>${h}</details>`;
const F6=FD.parse('A->BC, CD->E, B->D, E->A');
/* decomposition "tree" figure: rows of schemas */
const schBox=(s,F,fresh,cls)=>{const v=cls==='3nf'?null:FD.bcnfViolation(s,F);return `<div class="sch ${v?'bad':'ok'}${fresh&&fresh.includes(s)?' fresh':''}">(${[...s].join(',')})<small>${v?`מפר: ${v.l}→${v.r}`:'BCNF ✓'}</small></div>`;};
function bcnfSteps(R,F){const {res,log}=FD.bcnf(R,F);const out=[];const hist=[[FD.S(R)]];let cur=[FD.S(R)];
  log.forEach(L=>{cur=cur.flatMap(s=>s===L.from?L.into:[s]);hist.push([...cur]);});
  const fig=(k,fresh)=>`<div class="dtree">${hist.slice(0,k+1).map((lv,i)=>`<div class="lvl">${lv.map(s=>schBox(s,F,i===k?fresh:null)).join('')}</div>${i<k?`<div class="arrow">↓ ${log[i].fd.l}→${log[i].fd.r}</div>`:''}`).join('')}</div>`;
  const ks=FD.keys(R,F);
  out.push({h:'התחלה: result = {R}',p:`<p>המפתחות של R: ${x(ks.join(', '))}. תלות מפרה BCNF אם היא לא טריוויאלית ואגף השמאל שלה אינו מפתח־על.</p>${det('איך מצאנו את המפתחות',KH(R,F))}`,cap:`R = (${[...R].join(',')})`,fig:()=>fig(0,[FD.S(R)])});
  log.forEach((L,i)=>{const [a,b]=L.into;out.push({h:`מפרקים את (${[...L.from].join(',')}) לפי ${x(L.fd.l+'→'+L.fd.r)}`,
    p:`<p>האם ${x(L.fd.l)} מפתח־על של ${x('('+[...L.from].join(',')+')')}? מחשבים את הסגור שלו:</p>${T(L.fd.l,F)}<p>מצמצמים לתכונות של התבנית: ${x(FD.inter(FD.clo(L.fd.l,F),L.from))} — לא כל התבנית, אז ${x(L.fd.l)} אינו מפתח־על שלה, ו־${x(L.fd.l+'→'+L.fd.r)} מפרה BCNF.</p><p>לפי האלגוריתם: <code class="xp">(Ri − β)</code> ו־<code class="xp">(α, β)</code>:</p>${m(`(${[...a].join(',')})   ,   (${[...b].join(',')})`)}<p>הפירוק משמר מידע: החיתוך ${x(L.fd.l)} קובע את כל ${x('('+[...b].join(',')+')')}.</p>`,
    cap:`${hist[i+1].length} תבניות`,fig:()=>fig(i+1,L.into)});});
  out.push({h:'סוף: כל התבניות ב־BCNF',p:`${m('{ '+res.map(s=>'('+[...s].join(',')+')').join(',  ')+' }')}${presNote(F,res)}`,cap:'כל התבניות ב־BCNF',fig:()=>fig(hist.length-1,[])});
  return out;}
function presNote(F,parts){const P=FD.preserves(F,parts),lost=P.filter(p=>!p.ok);const G=[].concat(...parts.map(p=>FD.restrict(F,p)));
  const how=det('איך בודקים שימור תלויות',`<p>לכל תלות α→β ב־F מחשבים את ${x('α⁺')} רק לפי התלויות שאפשר לבדוק בתוך התבניות (ההטלות F<sub>i</sub>), ובודקים אם β בפנים.</p>`+P.map(p=>`<p>${x(p.fd.l+'→'+p.fd.r)}:</p>${T(p.fd.l,G)}<p>${p.ok?`${x(p.fd.r)} בפנים — נשמרת ✓`:`${x(p.fd.r)} לא בפנים — אובדת ✗`}</p>`).join(''));
  return (lost.length?`<p>הפירוק <strong>לא משמר תלויות</strong>: ${lost.map(p=>x(p.fd.l+'→'+p.fd.r)).join(', ')} ${lost.length>1?'אובדות':'אובדת'} — אי אפשר לבדוק ${lost.length>1?'אותן':'אותה'} בלי צירוף.</p>`:'<p>הפירוק גם משמר תלויות.</p>')+how;}
GEN['n-bcnf6']=()=>({steps:bcnfSteps('ABCDE',F6)});
GEN['n-bcnfP']=()=>({steps:bcnfSteps('ABC',FD.parse('AB->C, C->B'))});
/* 3NF synthesis */
function canonHow(F){const {log}=FD.canon(F);let h=`<p>מאחדים אגפי שמאל זהים:</p>${m('{ '+FD.fds(log[0].F)+' }')}`;
  log.slice(1).forEach(L=>{h+=L.kind==='lhs'?`<p>${x(L.A)} עודפת באגף שמאל של ${x(L.fd.l+'→'+L.fd.r)}? מחשבים את ${x(L.X+'⁺')}:</p>${T(L.X,L.G)}<p>${x(L.fd.r)} בפנים — מורידים את ${x(L.A)}.</p>`
    :`<p>${x(L.A)} עודפת באגף ימין של ${x(L.fd.l+'→'+L.fd.r)}? מורידים אותה ומחשבים את ${x(L.X+'⁺')}:</p>${T(L.X,L.G)}<p>${x(L.A)} עדיין בסגור — מורידים אותה.</p>`});
  return h+`<p>אין עוד תכונות עודפות.</p>`;}
function synthSteps(R,F){const s=FD.synth3NF(R,F);const out=[];let built=[];
  const fig=(list,fresh)=>`<div class="dtree"><div class="lvl">${list.length?list.map(x0=>`<div class="sch ok${fresh&&fresh.includes(x0)?' fresh':''}">(${[...x0].join(',')})</div>`).join(''):'<span class="muted">result = ∅</span>'}</div></div>`;
  out.push({h:`שלב 1: כיסוי קנוני`,p:`<p>מחשבים את ${x('F<sub>c</sub>')} (ראה <a href="fd.html#canon">כיסוי קנוני</a>):</p>${m('F<sub>c</sub> = { '+FD.fds(s.Fc)+' }')}${det('איך חישבנו את F<sub>c</sub>',canonHow(F))}<p>ממיינים את התלויות לפי גודל (מספר התכונות בתלות), מהגדולה לקטנה.</p>`,cap:'result = ∅',fig:()=>fig([],[])});
  s.log.forEach(L=>{if(!L.skip)built=built.concat(L.sch);const snap=[...built];
    out.push({h:`${x(L.fd.l+'→'+L.fd.r)}`,p:L.skip?`<p>התבנית ${x('('+[...L.sch].join(',')+')')} כבר מוכלת ב־${x('('+[...L.skip].join(',')+')')} — לא מוסיפים.</p>`:`<p>אף תבנית ב־result לא מכילה את ${x(L.sch)}, אז מוסיפים את ${x('('+[...L.sch].join(',')+')')}.</p>`,cap:`${snap.length} תבניות`,fig:()=>fig(snap,L.skip?[]:[L.sch])});});
  out.push({h:'בדיקת מפתח',p:`<p>מפתחות קבילים של R: ${x(s.ks.join(', '))}.</p>${det('איך מצאנו את המפתחות',KH(R,F))}<p> ${s.hasKey?`התבנית ${x('('+[...s.hasKey].join(',')+')')} כבר מכילה מפתח — אין צורך להוסיף.`:`אף תבנית לא מכילה מפתח, מוסיפים ${x('('+[...s.added].join(',')+')')}.`}</p>${m('{ '+s.res.map(t=>'('+[...t].join(',')+')').join(',  ')+' }')}<p>הפירוק משמר מידע (יש תבנית עם מפתח) ומשמר תלויות (כל תלות ב־${x('F<sub>c</sub>')} נמצאת בשלמותה בתבנית אחת).</p>`,cap:'פירוק ל־3NF',fig:()=>fig(s.res,s.added?[s.added]:[])});
  return out;}
GEN['n-3nf6']=()=>({steps:synthSteps('ABCDE',F6)});
/* chase tableau */
function chaseSteps(R,F,parts){const c=FD.chase(R,F,parts);const out=[];
  const tab=(snap)=>{const T=snap.T,n=snap.note;const win=T.findIndex(t=>[...c.R].every(a=>t[a]==='a'));
    return `<div class="rtwrap"><table class="rt chase" dir="ltr"><thead><tr><th></th>${[...c.R].map(a=>`<th>${a}</th>`).join('')}</tr></thead><tbody>${T.map((t,i)=>`<tr class="${i===win?'win':''}"><th>R${i+1}=(${[...parts[i]].join(',')})</th>${[...c.R].map(a=>{const v=t[a],chg=n&&n.cells.some(([k,b])=>k===i&&b===a);return `<td class="${v==='a'?'a':''}${chg?' chg':''}">${v==='a'?'a':`b<sub>${v.slice(1)}</sub>`}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`;};
  out.push({h:'בניית הטבלה',p:`<p>שורה לכל תבנית, עמודה לכל תכונה. בשורה i כותבים <code class="xp">a</code> בעמודות של התכונות ש־R<sub>i</sub> מכילה, ו־<code class="xp">b<sub>ij</sub></code> (ערך ״לא ידוע״) בשאר.</p><p>הרעיון: אם יש יחס שבו כל הצירוף מחזיר שורה שלא הייתה ביחס, הטבלה הזאת מתארת אותו.</p>`,cap:'מצב התחלתי',fig:()=>tab(c.snaps[0])});
  c.snaps.slice(1).forEach(s=>{const n=s.note;out.push({h:`${x(n.fd.l+'→'+n.fd.r)}: שורות ${n.i+1} ו־${n.j+1}`,p:`<p>שתי השורות שוות ב־${x(n.fd.l)}, ולכן חייבות להיות שוות גם ב־${x(n.a)}. לכן ${n.drop.replace(/b(\d+)/,'b<sub>$1</sub>')} מוחלף ב־${n.keep==='a'?'a':n.keep.replace(/b(\d+)/,'b<sub>$1</sub>')} ${n.cells.length>1?`(בכל העמודה — ${n.cells.length} תאים)`:''}.</p>`,cap:`עמודה ${n.a}: ${n.drop} מוחלף ב־${n.keep}`,fig:()=>tab(s)});});
  out.push({h:c.ok?'יש שורה של a בלבד — משמר מידע':'אין שורה של a — לא משמר מידע',p:c.ok?`<p>אחרי שאי אפשר להפעיל עוד תלות, יש שורה שכולה ${x('a')}. המשמעות: כל שורה בצירוף של ההטלות חייבת להיות שורה של היחס המקורי. <strong>הפירוק משמר מידע.</strong></p>`:'<p>אין שורה שכולה a — הטבלה עצמה היא דוגמה נגדית: יחס חוקי שהצירוף שלו מחזיר שורה חדשה.</p>',cap:c.ok?'משמר מידע ✓':'לא משמר מידע',fig:()=>tab(c.snaps[c.snaps.length-1])});
  return out;}
GEN['n-chase7']=()=>({steps:chaseSteps('ABCDE',FD.parse('A->C, B->C, C->D, DE->C, CE->A'),['AD','AB','BE','CDE','AE'])});

/* natural join demo with spurious rows highlighted */
function njoin(r1,c1,r2,c2){const common=c1.filter(c=>c2.includes(c)),cols=c1.concat(c2.filter(c=>!common.includes(c)));const out=[];
  r1.forEach(a=>r2.forEach(b=>{if(common.every(c=>a[c1.indexOf(c)]===b[c2.indexOf(c)]))out.push(cols.map(c=>c1.includes(c)?a[c1.indexOf(c)]:b[c2.indexOf(c)]));}));return {cols,rows:out};}
function proj(rows,cols,keep){const seen=new Set(),out=[];rows.forEach(r=>{const t=keep.map(c=>r[cols.indexOf(c)]);const k=JSON.stringify(t);if(!seen.has(k)){seen.add(k);out.push(t);}});return out;}
function joinFig(host,cols,rows,p1,p2,names){const a=proj(rows,cols,p1),b=proj(rows,cols,p2),j=njoin(a,p1,b,p2);const orig=new Set(rows.map(r=>JSON.stringify(j.cols.map(c=>r[cols.indexOf(c)]))));
  const t=(nm,cs,rs,mark)=>`<div class="rtwrap"><div class="rtname">${nm}</div><table class="rt" dir="ltr"><thead><tr>${cs.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rs.map(r=>{const fake=mark&&!orig.has(JSON.stringify(r));return `<tr class="${fake?'fresh spur':''}">${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`;}).join('')}</tbody></table><div class="rtcount">${rs.length} שורות${mark?` · ${rs.filter(r=>!orig.has(JSON.stringify(r))).length} מזויפות`:''}</div></div>`;
  host.innerHTML=`<div class="rtrow">${t(names[0],cols,rows)}</div><div class="rtrow">${t(names[1],p1,a)}${t(names[2],p2,b)}</div><div class="rtrow">${t(names[3],j.cols,j.rows,true)}</div>`;}
{const h=document.getElementById('lossyJoin');if(h)joinFig(h,['branch-name','loan-number','customer-name','amount'],[['Hamerkaz',17,'Morag',1000],['Pinkas',23,'Tamir',2000],['Aviv',15,'Avivi',1500],['Hamerkaz',14,'Lerner',1500],['Tsafon',93,'Even',500]],['customer-name','amount'],['branch-name','loan-number','amount'],['borrow','amt','loan','amt ⋈ loan']);}
{const h=document.getElementById('q2Join');if(h)joinFig(h,['A','B','C','D','E'],[['a1','b1','c1','d1','e1'],['a2','b2','c1','d2','e2']],['A','B','C'],['C','D','E'],['r','r1 = π_ABC(r)','r2 = π_CDE(r)','r1 ⋈ r2']);}
{const h=document.getElementById('keys6');if(h)h.innerHTML=KH('ABCDE',F6);}
/* projection of F on each scheme, derived subset by subset (ex6 Q3) */
{const h=document.getElementById('restrQ3');if(h){
  const how=X=>{const {steps}=FD.closure(X,F6);return steps.length?steps.map(st=>`<bdi dir="ltr">${st.fd.l}→${st.fd.r}</bdi> מוסיפה <bdi dir="ltr">${st.add}</bdi>`).join('<br>'):'אף תלות לא מוסיפה'};
  const sets=s=>{const a=[...s],o=[];for(let k=1;k<a.length;k++){(function rec(i,cur){if(cur.length===k){o.push(cur.join(''));return}for(let j=i;j<a.length;j++)rec(j+1,cur.concat(a[j]))})(0,[])}return o};
  const one=(Ri,name,keep)=>{const rows=sets(Ri).map(X=>{const c=FD.clo(X,F6),inR=FD.minus(FD.inter(c,Ri),X);const k=keep[X];
     return {c:[`<bdi dir="ltr">${X}</bdi>`,how(X),`<bdi dir="ltr">${X}⁺ = ${c}</bdi>`,inR?`<bdi dir="ltr">${X}→${inR}</bdi><br><small dir="rtl">${k||'נובעת מהשורות שמעליה'}</small>`:'—'],cls:inR&&k?'':'dim'}});
    return `<p><b>${name} = (${[...Ri].join(',')})</b></p>`+H.tbl(['X','איך מחשבים את X⁺ לפי F','X⁺','מה נכנס להטלה'],rows);};
  h.innerHTML=one('ABC','R1',{A:'נכנסת',BC:'<b>נכנסת, ולא כתובה ב־<bdi dir="ltr">F</bdi></b>'})+m('F1 = { A→BC ,  BC→A }')
   +`<p>${x('AB→C')} ו־${x('AC→B')} נובעות מ־${x('A→BC')} (מוסיפים תכונה לאגף שמאל), אז לא צריך לכתוב אותן.</p>`
   +one('ADE','R2',{A:'נכנסת',E:'נכנסת'})+m('F2 = { A→DE ,  E→AD }')
   +`<p>${x('AD→E')}, ${x('AE→D')} ו־${x('DE→A')} נובעות מ־${x('A→DE')} ומ־${x('E→AD')}.</p>`+m('F1 ∪ F2 = { A→BC ,  BC→A ,  A→DE ,  E→AD }');}}
/* dependency preservation table (ex6 Q3) */

{const h=document.getElementById('presQ3');if(h){const P=FD.preserves(F6,['ABC','ADE']);
  h.innerHTML=H.tbl(['תלות ב־F','סגור אגף שמאל לפי F1 ∪ F2','נשמרת?'],P.map(p=>({c:[`${p.fd.l}→${p.fd.r}`,`${p.fd.l}⁺ = ${p.c}`,p.ok?'✓':'✗'],cls:p.ok?'':'gone'})));const G=FD.parse('A->BC, BC->A, A->DE, E->AD');h.insertAdjacentHTML('beforeend',det('החישוב המלא של כל סגור',`<p>ההטלות של F על התבניות:</p>${m('F1 ∪ F2 = { '+FD.fds(G)+' }')}`+P.map(p=>`<p>${x(p.fd.l+'→'+p.fd.r)}:</p>${T(p.fd.l,G)}`).join('')));}}

/* decomposition tool */
{const C=document.getElementById('nCalc');if(C){const go=()=>{const R=FD.S(C.querySelector('[name=R]').value.replace(/[^A-Za-z]/g,'').toUpperCase()),F=FD.parse(C.querySelector('[name=F]').value.toUpperCase());
  const parts=C.querySelector('[name=D]').value.toUpperCase().split(/[;|]+|\)\s*,\s*\(/).map(s=>FD.S(s.replace(/[^A-Z]/g,''))).filter(Boolean);const out=C.querySelector('.calcout');
  if(!R||!F.length){out.innerHTML='<div class="sqlmsg">הזן תבנית ותלויות.</div>';return;}
  const b=FD.bcnf(R,F),s=FD.synth3NF(R,F);let dec='';
  if(parts.length){const cover=FD.S(parts.join(''));if(cover!==R)dec=`<div class="calcbox"><h4>הפירוק שהזנת</h4><p class="sqlerr">האיחוד של התבניות הוא ${esc(cover)}, לא R.</p></div>`;
    else{const ch=FD.chase(R,F,parts),P=FD.preserves(F,parts);dec=`<div class="calcbox"><h4>הפירוק שהזנת</h4><p>${parts.map(p=>x('('+[...p].join(',')+')')).join(' ')}</p><p>${ch.ok?'<b class="yes">משמר מידע</b>':'<b class="no">לא משמר מידע</b>'} (בדיקת טבלה)</p><p>${P.every(p=>p.ok)?'<b class="yes">משמר תלויות</b>':`<b class="no">לא משמר תלויות</b>: ${P.filter(p=>!p.ok).map(p=>x(p.fd.l+'→'+p.fd.r)).join(', ')}`}</p><p>${parts.map(p=>{const v=FD.bcnfViolation(p,F);return `${x('('+[...p].join(',')+')')}: ${v?`לא BCNF (${x(v.l+'→'+v.r)})`:'BCNF'}`;}).join('<br>')}</p></div>`;}}
  out.innerHTML=`<div class="calcgrid">${dec}<div class="calcbox"><h4>פירוק ל־BCNF</h4><ol class="calclog">${b.log.map(L=>`<li>(${[...L.from].join(',')}) לפי ${x(L.fd.l+'→'+L.fd.r)} ← ${L.into.map(s=>'('+[...s].join(',')+')').join(' , ')}</li>`).join('')||'<li>R כבר ב־BCNF</li>'}</ol>${m(b.res.map(s=>'('+[...s].join(',')+')').join(', '))}${presNote(F,b.res)}</div>
  <div class="calcbox"><h4>פירוק ל־3NF (סינתזה)</h4><p>${x('F<sub>c</sub> = { '+FD.fds(s.Fc)+' }')}</p>${m(s.res.map(t=>'('+[...t].join(',')+')').join(', '))}<p class="muted">${s.added?`נוספה תבנית מפתח ${x(s.added)}.`:'יש תבנית שמכילה מפתח.'}</p></div></div>`;};
  C.querySelector('.calcBtn').onclick=go;C.querySelectorAll('input').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')go();}));
  const EX={ex6:['ABCDE','A→BC, CD→E, B→D, E→A','ABC; ADE'],q2:['ABCDE','A→BC, CD→E, B→D, E→A','ABC; CDE'],q7:['ABCDE','A→C, B→C, C→D, DE→C, CE→A','AD; AB; BE; CDE; AE'],lend:['BACLNM','B→AC, L→MB','BAC; BLNM']};
  C.querySelectorAll('[data-ex]').forEach(b0=>b0.onclick=()=>{const [R,F,D]=EX[b0.dataset.ex];C.querySelector('[name=R]').value=R;C.querySelector('[name=F]').value=F;C.querySelector('[name=D]').value=D;go();});go();}}
})();
/* lecture 30/11: dependency preservation that fails, every closure shown */
(function(){const host=document.querySelector('#pres11 .p11');if(!host||!window.FDX)return;const {x,m}=H,T=FDX.trace,P=FD.parse;
 const F=P('A->B, B->C, D->B'),parts=['AB','BC','CD'];
 const G=[].concat(...parts.map(p=>FD.restrict(F,p)));
 const one=c=>`<p>${x(c+'⁺')} לפי F:</p>${T(c,F)}`;
 host.innerHTML=`<p><b>שלב 1: הסגורים לפי F</b> — כדי לדעת אילו תלויות נשארות בכל תבנית:</p>${['A','B','C','D'].map(one).join('')}
 <p><b>שלב 2: הצמצומים</b> — מכל סגור לוקחים רק את מה שבתוך התבנית (בלי תלויות טריוויאליות):</p>
 <ul><li>${x('R1 = AB')}: ${x('A → B')}</li><li>${x('R2 = BC')}: ${x('B → C')}</li><li>${x('R3 = CD')}: ${x('D⁺ ∩ CD = CD')}, ולכן ${x('D → C')}</li></ul>
 ${m('U = F1 ∪ F2 ∪ F3 = { '+FD.fds(G)+' }')}
 <p><b>שלב 3: בודקים כל תלות ב־F לפי U</b></p><ul><li>${x('A → B')} נמצאת ב־U ✓</li><li>${x('B → C')} נמצאת ב־U ✓</li></ul>
 <p>${x('D → B')}: מחשבים את ${x('D⁺')} לפי U בלבד:</p>${T('D',G)}<p>${x('B')} לא בפנים ✗ — הפירוק <b>אינו משמר תלויות</b>. כדי לבדוק את ${x('D → B')} צריך לחשב צירוף.</p>
 <p class="sxnote">המרצה: אילו במקום ${x('D → B')} הייתה ${x('D → C')} או ${x('C → D')}, היא הייתה נכנסת כולה לתבנית ${x('CD')}, והפירוק היה משמר.</p>`;})();
