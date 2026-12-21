/* ============ page 7: indexing & hashing ============ */
(function(){const {x,m,esc}=H;
const VALS=[2,3,5,7,11,17,19,23,31],OPS=[['+',9],['+',10],['+',8],['-',23],['-',19]];
/* group the engine log into one step per operation */
function opSteps(n,pre,ops){const t=BPT.run(n,pre.concat(ops));const steps=[];let cur=null;
  t.log.forEach(e=>{if(e.head){cur={head:e.head,op:e.op,k:e.k,snaps:[]};steps.push(cur);}else cur.snaps.push(e);});
  return steps;}
function bptGen(n,pre,ops,intro){const all=opSteps(n,[],pre.concat(ops));const skip=pre.length&&ops.length?pre.length:0;
  const out=[];const w=n>5?26:30;
  if(skip){const st=all[skip-1].snaps.slice(-1)[0];out.push({h:'נקודת ההתחלה',p:`<p>העץ משאלה 2 (n=${n}) אחרי הכנסת ${pre.length} הערכים.</p>`,cap:BPT.show(st.tree),fig:()=>BPT.svg(st.tree,n,[],{cw:w})});}
  else if(intro)out.push(intro);
  all.slice(skip).forEach(s=>{const last=s.snaps[s.snaps.length-1];const kind=last.kind;
    out.push({h:`${s.op==='+'?'הכנסת':'מחיקת'} ${s.k}${kind==='split'?' — פיצול':kind==='del'&&/איחוד/.test(last.msg)?' — איחוד':kind==='del'&&/חלוקה/.test(last.msg)?' — חלוקה מחדש':''}`,p:`<p>${s.snaps.map(z=>z.msg).join('</p><p>')}.</p>`,cap:BPT.show(last.tree),fig:()=>BPT.svg(last.tree,n,last.fresh,{cw:w})});});
  return {steps:out};}
const rules=n=>`<p>n=${n}: בעלה בין ${Math.ceil((n-1)/2)} ל־${n-1} ערכים. בצומת פנימי בין ${Math.ceil(n/2)} ל־${n} מצביעים.</p>`;
GEN['i-b4']=()=>bptGen(4,[],VALS.map(k=>['+',k]),{h:'עץ ריק, n=4',p:`<p>כל צומת: עד 4 מצביעים ו־3 ערכים.</p>${rules(4)}`,cap:'[ ]',fig:()=>BPT.svg({id:0,leaf:true,keys:[],ch:[]},4)});
GEN['i-b6']=()=>bptGen(6,[],VALS.map(k=>['+',k]),{h:'עץ ריק, n=6',p:`<p>כל צומת: עד 6 מצביעים ו־5 ערכים.</p>${rules(6)}`,cap:'[ ]',fig:()=>BPT.svg({id:0,leaf:true,keys:[],ch:[]},6,[],{cw:26})});
GEN['i-b4ops']=()=>bptGen(4,VALS.map(k=>['+',k]),OPS);
GEN['i-b6ops']=()=>bptGen(6,VALS.map(k=>['+',k]),OPS);
GEN['i-bslide']=()=>bptGen(3,[],['Aviv','Darom','Eilat','Merkazi','Pinkas','Tsafon'].map(k=>['+',k]),{h:'עץ ריק, n=3',p:`<p>הדוגמה מהמצגת: מפתח החיפוש הוא שם הסניף, n=3 — עד 2 ערכים בצומת.</p>${rules(3)}`,cap:'[ ]',fig:()=>BPT.svg({id:0,leaf:true,keys:[],ch:[]},3,[],{cw:62})});
/* extendable hashing */
function ehGen(vals,cap,bits,lsb,names){const r=EH.run(vals,cap,bits,lsb);const nm=v=>names?names[v]:v;const out=[];
  out.push({h:'התחלה',p:`<p>עומק גלובלי i=0: טבלת הכתובות מכילה כניסה אחת, שמצביעה לדלי יחיד עם עומק מקומי 0. דלי מכיל עד ${cap} ערכים.</p><p>${lsb?'הביטים נלקחים מימין (LSB)':'הביטים נלקחים משמאל (prefix)'}.</p>`,cap:`עומק גלובלי 0, דלי אחד`,fig:()=>EH.svg({g:0,table:[0],buckets:[{id:0,d:0,k:[]}]},bits,lsb)});
  r.log.forEach(e=>{const st={g:e.g,table:e.table,buckets:e.buckets.map(b=>({...b,k:b.k.map(nm)}))};
    out.push({h:`${e.kind==='split'?'פיצול':'הכנסת'} ${nm(e.v)}${names?'':` = ${EH.bin(e.v,bits)}`}`,p:`<p>${names?e.msg.replace(String(e.v),nm(e.v)):e.msg}.</p>`,cap:`עומק גלובלי ${e.g}, ${e.buckets.length} דליים`,fig:()=>EH.svg(st,bits,lsb,e.fresh)});});
  return {steps:out};}
GEN['i-eh7']=()=>ehGen([13,4,7,12,31,27,18,9,32,41,19,11,26,17,23],4,8,true);
const HS={Aviv:0b00101101,Darom:0b10100011,Eilat:0b10000111,Merkazi:0b11110001,Pinkas:0b10110101,Tsafon:0b01011000,Carmel:0b11010101};
GEN['i-ehslide']=()=>ehGen(Object.values(HS),2,8,false,Object.fromEntries(Object.entries(HS).map(([k,v])=>[v,k])));

/* B+ playground */
{const P=document.getElementById('bpPlay');if(P){let steps=[],cur=0,n=4;
  const parse=s=>s.split(/[\s,]+/).filter(Boolean).map(t=>{const m=t.match(/^([+-])?(-?\d+)$/);return m?[m[1]||'+',+m[2]]:null;}).filter(Boolean);
  const show=()=>{const s=steps[cur];if(!s){P.querySelector('.bpfig').innerHTML='';return;}const last=s.snaps[s.snaps.length-1];
    P.querySelector('.bpfig').innerHTML=BPT.svg(last.tree,n,last.fresh,{cw:n>5?24:30});P.querySelector('.bpmsg').innerHTML=`<b>${s.op==='+'?'הכנסת':'מחיקת'} ${s.k}:</b> ${s.snaps.map(z=>esc(z.msg)).join('. ')}.`;
    P.querySelector('.prog').textContent=`פעולה ${cur+1} מתוך ${steps.length}`;P.querySelector('.prevBtn').disabled=cur===0;P.querySelector('.nextBtn').disabled=P.querySelector('.allBtn').disabled=cur===steps.length-1;};
  const run=()=>{n=+P.querySelector('select').value;const ops=parse(P.querySelector('input').value);if(!ops.length)return;steps=opSteps(n,[],ops);cur=0;show();};
  P.querySelector('.runBtn').onclick=run;P.querySelector('input').addEventListener('keydown',e=>{if(e.key==='Enter')run();});P.querySelector('select').onchange=run;
  P.querySelector('.prevBtn').onclick=()=>{cur=Math.max(0,cur-1);show();};P.querySelector('.nextBtn').onclick=()=>{cur=Math.min(steps.length-1,cur+1);show();};P.querySelector('.allBtn').onclick=()=>{cur=steps.length-1;show();};run();}}
/* node-size calculator */
{const C=document.getElementById('nCalc7');if(C){const go=()=>{const k=+C.querySelector('[name=k]').value,p=+C.querySelector('[name=p]').value,b=+C.querySelector('[name=b]').value;
  if(!(k>0&&p>0&&b>0))return;const nmax=Math.floor((b+k)/(p+k));C.querySelector('.calcout').innerHTML=`<p class="mathline"><code class="xp">${p}·n + ${k}·(n − 1) ≤ ${b}</code></p><p class="mathline"><code class="xp">${p+k}·n ≤ ${b+k}</code></p><p class="mathline"><code class="xp">n ≤ ${(Math.round((b+k)/(p+k)*100)/100)}</code></p><p>ה־n השלם המרבי: <b>${nmax}</b>. בעלה עד ${nmax-1} מפתחות; בצומת פנימי לפחות ${Math.ceil(nmax/2)} מצביעים.</p>`;};
  C.querySelectorAll('input').forEach(i=>i.addEventListener('input',go));go();}}
/* bitmap demo */
{const B=document.getElementById('bitmapDemo');if(B){const recs=[['76766','m','L1'],['22222','f','L2'],['12121','f','L1'],['15151','m','L4'],['58583','f','L3']];
  const vals={gender:['m','f'],income:['L1','L2','L3','L4','L5']};let g='f',inc='L3',opn='AND';
  const bm=(col,v)=>recs.map(r=>r[col]===v?1:0);
  const draw=()=>{const a=bm(1,g),b=bm(2,inc),res=a.map((x0,i)=>opn==='AND'?x0&b[i]:x0|b[i]);
    B.querySelector('.bmrecs').innerHTML=H.tbl(['#','ID','gender','income_level'],recs.map((r,i)=>({c:[i+1,...r],cls:res[i]?'hit':''})));
    B.querySelector('.bmops').innerHTML=`<div class="rtwrap"><table class="rt" dir="ltr"><tbody>${[[`gender = ${g}`,a],[`income = ${inc}`,b],[`${opn}`,res]].map(([l,v],i)=>`<tr class="${i===2?'res':''}"><th>${l}</th>${v.map(x0=>`<td class="${x0?'bit1':''}">${x0}</td>`).join('')}</tr>`).join('')}</tbody></table><div class="rtcount">${res.filter(Boolean).length} רשומות</div></div>`;
    B.querySelectorAll('[data-g]').forEach(c=>c.setAttribute('aria-pressed',c.dataset.g===g));B.querySelectorAll('[data-i]').forEach(c=>c.setAttribute('aria-pressed',c.dataset.i===inc));B.querySelectorAll('[data-o]').forEach(c=>c.setAttribute('aria-pressed',c.dataset.o===opn));};
  B.querySelector('.bmpick').innerHTML=`<div>gender: ${vals.gender.map(v=>`<button type="button" class="chip" data-g="${v}">${v}</button>`).join(' ')}</div><div>${['AND','OR'].map(v=>`<button type="button" class="chip" data-o="${v}">${v}</button>`).join(' ')}</div><div>income: ${vals.income.map(v=>`<button type="button" class="chip" data-i="${v}">${v}</button>`).join(' ')}</div>`;
  B.addEventListener('click',e=>{const c=e.target.closest('.chip');if(!c)return;if(c.dataset.g)g=c.dataset.g;if(c.dataset.i)inc=c.dataset.i;if(c.dataset.o)opn=c.dataset.o;draw();});draw();
  const bt=B.querySelector('.bmall');if(bt)bt.innerHTML=H.tbl(['ערך','מפת סיביות'],[...vals.gender.map(v=>[`gender = ${v}`,bm(1,v).join('')]),...vals.income.map(v=>[`income = ${v}`,bm(2,v).join('')])].map(r=>({c:r})));}}
})();

/* ============ lecture 14/12: what an index costs — dense, sparse, secondary ============ */
(function(){const {x,m}=H;
/* deposit, sorted by branch; 3 of 4 slots used in every block */
const BL=[[['Aviv',217,'Avivi',750],['Darom',305,'Morag',300],['Darom',311,'Levy',820]],
          [['Hamerkaz',101,'Morag',500],['Hamerkaz',110,'Lerner',600],['Hamerkaz',120,'Avivi',350]],
          [['Pinkas',215,'Tamir',700],['Pinkas',222,'Levy',450],['Tsafon',102,'Even',400]],
          [['Tsafon',201,'Levy',900],['Tsafon',230,'Tamir',260]]];
const dense=()=>{const o=[];BL.forEach((b,i)=>b.forEach(r=>{if(!o.some(e=>e[0]===r[0]))o.push([r[0],i])}));return o};
const sparse=()=>BL.map((b,i)=>[b[0][0],i]);
const second=()=>{const o={};BL.forEach((b,i)=>b.forEach(r=>{(o[r[2]]=o[r[2]]||[]).push(i)}));return Object.keys(o).sort().map(k=>[k,[...new Set(o[k])]])};
/* opt: idx kind, hi = index keys to mark, rd/wr = block numbers, on = row predicate, add = extra row {b,r}, gone = row predicate, idxwr */
function fig(o){
  const blk=(b,i)=>{const rows=b.map(r=>({r,cls:o.gone&&o.gone(r)?'gone':o.on&&o.on(r)?'on':''}));
    if(o.add&&o.add.b===i)rows.push({r:o.add.r,cls:'new'});
    while(rows.length<4)rows.push({r:null});
    return `<div class="cblk${o.rd&&o.rd.includes(i)?' rd':''}${o.wr&&o.wr.includes(i)?' wr':''}"><div class="cbh">B${i+1}${o.rd&&o.rd.includes(i)?' · נקרא':''}${o.wr&&o.wr.includes(i)?' · נכתב':''}</div><table class="rt" dir="ltr"><tbody>${rows.map(z=>z.r?`<tr class="${z.cls}">${z.r.map(c=>`<td>${c}</td>`).join('')}</tr>`:'<tr class="free"><td colspan="4">פנוי</td></tr>').join('')}</tbody></table></div>`};
  let ix='';
  if(o.idx){let E=o.idx==='dense'?dense():o.idx==='sparse'?sparse():second();if(o.idxEdit)E=o.idxEdit(E);
    const nm=o.idx==='dense'?'אינדקס צפוף (branch_name)':o.idx==='sparse'?'אינדקס דליל (branch_name)':'אינדקס משני (customer_name)';
    ix=`<div class="cidx${o.idxwr?' wr':''}"><div class="cbh">${nm}${o.idxwr?' · נכתב':''}</div><table class="rt" dir="ltr"><tbody>${E.map(([k,p])=>`<tr class="${o.hi&&o.hi.includes(k)?'on':''}${o.newk&&o.newk===k?' new':''}"><td>${k}</td><td>→ ${Array.isArray(p)?p.map(q=>'B'+(q+1)).join(', '):'B'+(p+1)}</td></tr>`).join('')}</tbody></table>${o.idx==='second'?'<div class="cnote">כל שורה מצביעה ל״דלי״ של מצביעים</div>':''}</div>`;}
  else ix=`<div class="cidx none"><div class="cbh">אין אינדקס</div></div>`;
  return `<div class="costfig">${ix}<div class="cfile">${BL.map(blk).join('')}</div></div>`+
    (o.count?`<div class="ccount">קריאות: <b>${o.count[0]}</b>   ·   כתיבות: <b>${o.count[1]}</b></div>`:'');}
const S=(h,p,cap,o)=>({h,p,cap,fig:()=>fig(o)});
GEN['i-cost']=()=>({steps:[
 S('הקובץ: deposit, ממוין לפי סניף',`<p>הקובץ ממוין לפי <code class="xp">branch_name</code>. בכל בלוק יש מקום ל־4 רשומות, ו־3 תפוסות. כל שאלה בהמשך נמדדת במספר הבלוקים שקוראים וכותבים — לא בזמן החישוב.</p>`,'4 בלוקים',{}),
 S('בלי אינדקס',`<p>השאילתה:</p>${m("where branch_name = 'Hamerkaz'")}<p>בלי אינדקס המערכת קוראת בלוק אחרי בלוק ובודקת כל רשומה. גם אחרי שמצאה רשומות של Hamerkaz היא לא יודעת שאין עוד אחריהן, אלא אם היא סומכת על המיון. בקובץ לא ממוין — חייבים לקרוא <b>את כל הקובץ</b>.</p><p>בקובץ של מיליוני בלוקים זה כבר לא שאילתה — זו סריקה של כל הדיסק.</p>`,'4 קריאות',{rd:[0,1,2,3],on:r=>r[0]==='Hamerkaz',count:[4,0]}),
 S('אינדקס צפוף: חיפוש',`<p><b>צפוף</b> — רשומת אינדקס לכל ערך של מפתח החיפוש. האינדקס קטן ומוחזק בזיכרון. מוצאים בו את Hamerkaz בחיפוש בינארי, ועוברים ישר ל־B2.</p><p>קוראים רק את הבלוקים שבהם Hamerkaz. כאן: בלוק אחד.</p>`,'1 קריאה',{idx:'dense',hi:['Hamerkaz'],rd:[1],on:r=>r[0]==='Hamerkaz',count:[1,0]}),
 S('אינדקס דליל: חיפוש ערך שלא באינדקס',`<p><b>דליל</b> — רשומת אינדקס אחת לכל בלוק: הערך הראשון בבלוק. Darom לא מופיע באינדקס.</p><p>מחפשים את הערך הגדול ביותר שקטן או שווה ל־Darom — זה Aviv, שמצביע ל־B1. קוראים את B1 משם. B2 מתחיל ב־Hamerkaz (זה כתוב באינדקס), ולכן אין צורך לקרוא אותו.</p><p>במקרה הגרוע אינדקס דליל עולה <b>בלוק אחד יותר</b> מצפוף.</p>`,'1 קריאה',{idx:'sparse',hi:['Aviv'],rd:[0],on:r=>r[0]==='Darom',count:[1,0]}),
 S('שם שגוי: צפוף מול דליל',`<p>שאילתה עם שם שלא קיים, Merkaz:</p><p><b>צפוף:</b> Merkaz לא באינדקס — התשובה ״אין״ מגיעה בלי לגשת לקובץ בכלל. <b>0 קריאות.</b></p><p><b>דליל:</b> הגדול ביותר שקטן או שווה ל־Merkaz הוא Hamerkaz → B2. חייבים לקרוא את B2 כדי לגלות שאין שם Merkaz. <b>קריאה אחת מבוזבזת.</b></p>`,'צפוף 0 · דליל 1',{idx:'sparse',hi:['Hamerkaz'],rd:[1],count:[1,0]}),
 S('הכנסה: ערך חדש באינדקס צפוף',`<p>מכניסים חשבון בסניף חדש, Galil. הרשומה נכנסת למקום הפנוי ב־B1 (אחרי Darom, לפי הסדר).</p><p>באינדקס <b>צפוף</b> יש עכשיו ערך חדש, ולכן צריך גם לקרוא, לעדכן ולכתוב את בלוק האינדקס. <b>שתי כתיבות במקום אחת.</b> אותו דבר כשמוחקים את הרשומה האחרונה של ערך, וכשמשנים את הסניף של חשבון.</p>`,'2 כתיבות',{idx:'dense',add:{b:0,r:['Galil',330,'Even',150]},wr:[0],idxwr:true,newk:'Galil',idxEdit:E=>{const o=E.slice();o.splice(2,0,['Galil',0]);return o},count:[2,2]}),
 S('הכנסה: אותו ערך באינדקס דליל',`<p>אותה הכנסה, עם אינדקס <b>דליל</b>: Galil לא הראשון בבלוק, ולכן האינדקס לא משתנה. <b>כתיבה אחת.</b></p><p>אינדקס דליל צריך עדכון רק כשמשתנה הערך הראשון של בלוק — למשל הכנסה לפני Aviv, או מחיקת הרשומה הראשונה ב־B2. גם מחיקת כל רשומות Darom לא נוגעת בו.</p>`,'1 כתיבה',{idx:'sparse',add:{b:0,r:['Galil',330,'Even',150]},wr:[0],count:[1,1]}),
 S('אינדקס משני: הקובץ לא ממוין לפיו',`<p>עכשיו מחפשים לפי <code class="xp">customer_name</code>, והקובץ ממוין לפי סניף. Levy יכול להופיע בכל מקום — לכן האינדקס חייב לכלול <b>את כל הערכים</b> (אי אפשר לדלל), וכל ערך מצביע ל״דלי״ עם כל המקומות שלו.</p>${m("where customer_name = 'Levy'")}<p>קוראים את הדלי, ואז את B1, B3 ו־B4. הקריאות לבלוקים האלה בלתי נמנעות — הרשומות באמת שם. בלי האינדקס היה צריך לקרוא את כל הקובץ עד הסוף, כי Levy יכול להופיע גם אחרי שמצאנו אותו.</p>`,'דלי + 3 בלוקים',{idx:'second',hi:['Levy'],rd:[0,2,3],on:r=>r[2]==='Levy',count:['1 + 3',0]}),
]});

/* B+ lookup: one block per level */
GEN['i-lookup']=()=>{const t=BPT.run(3,['Aviv','Darom','Eilat','Merkazi','Pinkas','Tsafon'].map(k=>['+',k]));const T=t.clone();
  const {path}=t.findLeaf('Merkazi');const steps=[];
  steps.push({h:'העץ (n=3)',p:`<p>אינדקס B+ על שם הסניף. בכל צומת עד 2 ערכים ו־3 מצביעים. העלים מחזיקים את כל הערכים, וכל ערך בעלה מצביע לרשומות בקובץ.</p>`,cap:'גובה '+BPT.levels(T).length,fig:()=>BPT.svg(T,3,[],{cw:62})});
  path.forEach((id,i)=>{const last=i===path.length-1;
    steps.push({h:last?'עלה: מוצאים את Merkazi':`רמה ${i+1}: לאיזה בן ללכת?`,p:last?`<p>העלה ממוין — מוצאים בו את Merkazi, ולוקחים את המצביע לבלוק בקובץ. עוד קריאה אחת — והרשומות אצלנו.</p><p><b>סה״כ: ${path.length} קריאות בעץ + 1 בקובץ.</b> במקום לקרוא אינדקס ארוך, קוראים רק צומת אחד בכל רמה.</p>`:`<p>קוראים את הצומת (בלוק אחד). משווים את Merkazi לערכים שבו: לכל ערך K, משמאלו כל מה שקטן מ־K, ומימינו כל מה שגדול או שווה ל־K.</p>`,cap:`${i+1} קריאות`,fig:()=>BPT.svg(T,3,path.slice(0,i+1),{cw:62})});});
  return {steps};};
})();
