/* ===== nf.html — lecture 7/12: BCNF decomposition, 3NF synthesis, worked examples step by step =====
   Every closure is shown with FDX.trace (the F used, each FD applied, the final closure). */
(function(){if(!window.FD||!window.FDX)return;const {x,m,tbl}=H,T=FDX.trace,P=FD.parse;

/* decomposition tree: node = {s, by?, ok?, kids?} ; shown top-down, leaves = the decomposition */
function tree(n,hot){const cls=(n.ok===true?'ok':n.ok===false?'bad':'')+(hot&&hot.includes(n.s)?' hot':'');
  return `<div class="dtn"><div class="dtbox ${cls}"><b dir="ltr">${n.s}</b>${n.by?`<span class="dtby" dir="ltr">${n.by}</span>`:''}${n.ok===true?'<span class="dtok">BCNF ✓</span>':''}${n.note?`<span class="dtby">${n.note}</span>`:''}</div>${n.kids?`<div class="dtkids">${n.kids.map(k=>tree(k,hot)).join('')}</div>`:''}</div>`;}
const fig=(t,hot,leaves)=>()=>`<div class="dtree">${tree(t,hot)}</div>${leaves?`<div class="dtleaves">${m('result = { '+leaves+' }')}</div>`:''}`;
const proj=(Ri,F)=>FD.restrict(F,Ri).filter(f=>f.r);

/* ---------- BCNF example 1: R=(A,B,C,D,E), F={A→BC, E→A} ---------- */
GEN['n-bcnf1']=()=>{const F=P('A->BC, E->A');
 const t0={s:'ABCDE'},t1={s:'ABCDE',by:'A→BC',ok:false,kids:[{s:'ADE'},{s:'ABC'}]},
  t2={s:'ABCDE',by:'A→BC',ok:false,kids:[{s:'ADE'},{s:'ABC',ok:true}]},
  t3={s:'ABCDE',by:'A→BC',ok:false,kids:[{s:'ADE',by:'E→A',ok:false,kids:[{s:'DE'},{s:'AE'}]},{s:'ABC',ok:true}]},
  t4={s:'ABCDE',by:'A→BC',ok:false,kids:[{s:'ADE',by:'E→A',ok:false,kids:[{s:'DE',ok:true},{s:'AE',ok:true}]},{s:'ABC',ok:true}]};
 return {steps:[
 {h:'התחלה: תבנית אחת',p:`<p>מתחילים מ־${x('result = { ABCDE }')}. כל עוד יש בתוצאה תבנית שאינה ב־BCNF, מחפשים בה תלות <b>אחת</b> שמפרה: לא טריוויאלית, ואגף השמאל שלה אינו מפתח־על. לא צריך את כל המפתחות, ולא את המפתח הראשי — מספיקה תלות מפרה אחת.</p>
 <p>מנסים את ${x('A→BC')}. היא לא טריוויאלית. האם ${x('A')} מפתח־על? מחשבים את הסגור:</p>${T('A',F)}<p>${x('D')} ו־${x('E')} חסרות, ולכן ${x('A')} אינו מפתח־על, והתבנית אינה ב־BCNF. גם ${x('A ∩ BC = ∅')}, כפי שהאלגוריתם דורש.</p>`,cap:'מצאנו תלות מפרה',fig:fig({s:'ABCDE',by:'A→BC',ok:false})},
 {h:`צעד פירוק לפי ${x('A→BC')}`,p:`<p>מחליפים את ${x('Ri')} בשתי תבניות:</p>${m('Ri − β = ABCDE − BC = ADE')}${m('α ∪ β = ABC')}<p>הפירוק לשניים משמר מידע: החיתוך הוא ${x('ADE ∩ ABC = A')}, ו־${x('A→BC')} אומרת ש־${x('A')} מפתח של ${x('ABC')}.</p>`,cap:'שתי תבניות',fig:fig(t1,['ADE','ABC'],'ADE, ABC')},
 {h:`האם ${x('ABC')} ב־BCNF?`,p:`<p>אילו תלויות חלות על ${x('ABC')}? ממה ש־F גוררת, רק ${x('A→BC')} (ותלויות שנובעות ממנה). ${x('A')} קובע את כל התבנית, ולכן הוא מפתח שלה:</p>${T('A',F,'הסגור, מוגבל ל־ABC:')}<p>${x('B⁺ = B')} ו־${x('C⁺ = C')} — הן לא קובעות כלום. כל תלות לא טריוויאלית בתבנית מתחילה במפתח, ולכן ${x('ABC')} ב־BCNF.</p>`,cap:'ABC — סיימנו בענף הזה',fig:fig(t2,['ABC'],'ADE, ABC')},
 {h:`האם ${x('ADE')} ב־BCNF?`,p:`<p>על ${x('ADE')} חלה ${x('E→A')} — היא לא כתובה בתבנית אחרת, אבל ${x('A')} ו־${x('E')} שתיהן כאן. האם ${x('E')} מפתח־על של ${x('ADE')}?</p>${T('E',F)}<p>בתוך ${x('ADE')} הסגור הוא רק ${x('AE')} — ${x('D')} חסרה. לכן לא, והתבנית אינה ב־BCNF. מפרקים:</p>${m('ADE − A = DE')}${m('α ∪ β = AE')}`,cap:'פירוק שני',fig:fig(t3,['DE','AE'],'ABC, AE, DE')},
 {h:'בדיקת העלים, והתוצאה',p:`<p>${x('AE')}: התלות היחידה ${x('E→A')}, ו־${x('E')} מפתח שלה — BCNF. (כל תבנית בת שתי תכונות היא תמיד ב־BCNF.)</p><p>${x('DE')}: ${x('D⁺ = D')}, ובתוך ${x('DE')} גם ${x('E⁺')} נותן רק ${x('E')}. אין תלות לא טריוויאלית — BCNF.</p>${m('result = { ABC, AE, DE }')}<p>הפירוק הסופי הוא <b>העלים של העץ</b>. במקרה הזה הוא גם משמר תלויות: ${x('A→BC')} נאכפת ב־${x('ABC')} ו־${x('E→A')} ב־${x('AE')}. אבל זה מקרה — האלגוריתם לא מבטיח את זה (בדוגמה הבאה זה נכשל).</p>`,cap:'הפירוק: העלים של העץ',fig:fig(t4,['ABC','AE','DE'],'ABC, AE, DE')}]};};

/* ---------- BCNF example 2: R=(A,B,C,D,E,G), F={AB→C, C→B, B→DG} ---------- */
GEN['n-bcnf2']=()=>{const F=P('AB->BC, C->B, B->DG');
 const L=(s,o)=>Object.assign({s},o||{});
 const a={s:'ABCDEG',by:'AB→C',ok:false},
  b={...a,kids:[L('ABDEG'),L('ABC')]},
  c={...a,kids:[L('ABDEG'),L('ABC',{by:'C→B',ok:false,kids:[L('AC'),L('BC')]})]},
  d={...a,kids:[L('ABDEG'),L('ABC',{by:'C→B',ok:false,kids:[L('AC',{ok:true}),L('BC',{ok:true})]})]},
  e={...a,kids:[L('ABDEG',{by:'B→DG',ok:false,kids:[L('ABE'),L('BDG')]}),L('ABC',{by:'C→B',ok:false,kids:[L('AC',{ok:true}),L('BC',{ok:true})]})]},
  f={...a,kids:[L('ABDEG',{by:'B→DG',ok:false,kids:[L('ABE',{ok:true}),L('BDG',{ok:true})]}),L('ABC',{by:'C→B',ok:false,kids:[L('AC',{ok:true}),L('BC',{ok:true})]})]};
 const U=[].concat(...['AC','BC','BDG','ABE'].map(p=>proj(p,F)));
 return {steps:[
 {h:`התבנית ${x('ABCDEG')}`,p:`<p>קיצור דרך: ${x('E')} לא מופיעה באף אגף ימין, ולכן היא חייבת להיות בכל מפתח. כל תלות ש־${x('E')} לא באגף השמאל שלה — אגף השמאל אינו מפתח־על. בכל זאת, תמיד בודקים בסגור:</p>${T('AB',F)}<p>${x('E')} חסרה — ${x('AB')} אינו מפתח־על. אבל ב־${x('AB→BC')} האגפים חופפים: ${x('AB ∩ BC = B ≠ ∅')}, והאלגוריתם דורש חיתוך ריק. לכן עובדים עם ${x('α → β − α')}:</p>${m('AB → C')}<p>היא ב־${x('F⁺')}, לא טריוויאלית, ו־${x('AB ∩ C = ∅')}. ״אין בעיה לעבוד עם זאת״. מפרקים:</p>${m('ABCDEG − C = ABDEG')}${m('α ∪ β = ABC')}`,cap:'פירוק ראשון',fig:fig(b,['ABDEG','ABC'],'ABDEG, ABC')},
 {h:`האם ${x('ABC')} ב־BCNF?`,p:`<p>על ${x('ABC')} חלה ${x('C→B')}. האם ${x('C')} מפתח־על של ${x('ABC')}?</p>${T('C',F)}<p>בתוך ${x('ABC')} הסגור הוא ${x('BC')} — בלי ${x('A')}. לכן לא. מפרקים:</p>${m('ABC − B = AC')}${m('α ∪ β = BC')}`,cap:'פירוק של ABC',fig:fig(c,['AC','BC'],'ABDEG, AC, BC')},
 {h:`${x('AC')} ו־${x('BC')}`,p:`<p>${x('AC')}: ${x('A⁺ = A')}, ו־${x('C⁺')} מוסיף רק ${x('B, D, G')} — אף אחת מהן לא ב־${x('AC')}. אין תלות לא טריוויאלית — BCNF.</p><p>${x('BC')}: ${x('C→B')} ו־${x('C')} מפתח שלה — BCNF.</p>`,cap:'ענף ABC סגור',fig:fig(d,['AC','BC'],'ABDEG, AC, BC')},
 {h:`האם ${x('ABDEG')} ב־BCNF?`,p:`<p>על ${x('ABDEG')} חלה ${x('B→DG')}:</p>${T('B',F)}<p>${x('A')} ו־${x('E')} חסרות — ${x('B')} אינו מפתח־על. מפרקים:</p>${m('ABDEG − DG = ABE')}${m('α ∪ β = BDG')}`,cap:'פירוק של ABDEG',fig:fig(e,['ABE','BDG'],'AC, BC, ABE, BDG')},
 {h:'העלים האחרונים',p:`<p>${x('BDG')}: ${x('B')} מפתח שלה — BCNF.</p><p>${x('ABE')}: האם ${x('A')} גוררת את ${x('B')} או את ${x('E')}? האם ${x('B')} גוררת את ${x('A')} או את ${x('E')}? האם ${x('E')} גוררת משהו? לא — אף סגור של תת־קבוצה לא מוסיף תכונה של ${x('ABE')}. רק תלויות טריוויאליות — BCNF.</p>${m('result = { AC, BC, BDG, ABE }')}<p>ארבע תבניות, כולן ב־BCNF, והפירוק משמר מידע — כי כל צעד שלו משמר מידע.</p>`,cap:'ארבע תבניות',fig:fig(f,['AC','BC','BDG','ABE'],'AC, BC, BDG, ABE')},
 {h:'האם הפירוק משמר תלויות?',p:`<p>מחשבים את הצמצום של F לכל תבנית:</p>${tbl(['תבנית','תלויות לא טריוויאליות'],[['AC','(אין)'],['BC','C→B'],['BDG','B→DG (ונובעות ממנה)'],['ABE','(אין)']])}<p>${x('C→B')} ו־${x('B→DG')} נאכפות. מה עם ${x('AB→C')}? מחשבים את ${x('AB⁺')} לפי איחוד הצמצומים:</p>${T('AB',U,'לפי U = איחוד הצמצומים:')}<p>${x('C')} לא בפנים — <b>${x('AB→C')} אבדה</b> (ואיתה ${x('AB→BC')}). הפירוק משמר מידע וב־BCNF, אבל לא משמר תלויות. ״כאן רואים בעין: את אילוץ השלמות הזה איבדנו״.</p>`,cap:'AB→C אבדה',fig:fig(f,['AC','BC','BDG','ABE'],'AC, BC, BDG, ABE')}]};};

/* ---------- 3NF synthesis: R=(A,B,C,D,E,G,H), Fc={A→BG, BC→E, E→CH, G→A} ---------- */
GEN['n-3nf']=()=>{const F=P('A->BG, BC->E, E->CH, G->A'),R='ABCDEGH';
 const sch=(rows,hot)=>()=>`<div class="sfig">${tbl(['#','תלות','|αβ|','תבנית'],rows.map(r=>({c:r.slice(0,4),cls:r[4]||''})))}${hot?`<p class="muted" style="text-align:center">${hot}</p>`:''}</div>`;
 const base=[['1','A→BG','3','—'],['2','BC→E','3','—'],['3','E→CH','3','—'],['4','G→A','2','—']];
 const S=(i,v,c)=>{const r=base.map(a=>a.slice());for(let k=0;k<i.length;k++){r[i[k]][3]=v[k];if(c&&c[k])r[i[k]][4]=c[k];}return r;};
 return {steps:[
 {h:'הנתונים, והסדר',p:`${m('R = (A, B, C, D, E, G, H)')}<p>השלב הראשון הוא כיסוי קנוני. בדוגמה הזו המרצה הביא אותו מוכן (״הכנתי מראש בבית״):</p>${m('F<sub>c</sub> = { A→BG, BC→E, E→CH, G→A }')}<p>עוברים על התלויות ב־${x('F<sub>c</sub>')} <b>בסדר יורד של הגודל</b> — מספר התכונות ב־${x('α ∪ β')}. שלוש בגודל 3, ואחת בגודל 2.</p>`,cap:'result = ∅',fig:sch(base)},
 {h:`תלות 1: ${x('A→BG')}`,p:`<p>האם יש ב־result תבנית שמכילה את ${x('A, B, G')}? result ריקה — אין. בונים תבנית:</p>${m('R1 = ABG')}`,cap:'R1 = ABG',fig:sch(S([0],['R1 = ABG'],['add']))},
 {h:`תלות 2: ${x('BC→E')}`,p:`<p>האם תבנית מכילה את ${x('B, C, E')}? ${x('ABG')} לא. בונים:</p>${m('R2 = BCE')}`,cap:'R2 = BCE',fig:sch(S([0,1],['R1 = ABG','R2 = BCE'],['','add']))},
 {h:`תלות 3: ${x('E→CH')}`,p:`<p>האם תבנית מכילה את ${x('C, E, H')}? ${x('BCE')} מכילה את ${x('C, E')} אבל לא את ${x('H')} — צריך את <b>כל</b> התכונות. בונים:</p>${m('R3 = CEH')}`,cap:'R3 = CEH',fig:sch(S([0,1,2],['R1 = ABG','R2 = BCE','R3 = CEH'],['','','add']))},
 {h:`תלות 4: ${x('G→A')}`,p:`<p>האם תבנית מכילה את ${x('A, G')}? כן — ${x('R1 = ABG')}. לא בונים כלום. התלות נאכפת על ${x('R1')}.</p><p><b>למה מהגדולה לקטנה:</b> תלות קטנה נבלעת הרבה פעמים בתבנית שכבר נבנתה. זה חוסך את השלב שיש בספר — מחיקת תבנית שמוכלת בתבנית אחרת. זו התוספת של המרצה; האלגוריתם בספר כתוב קצת אחרת.</p>`,cap:'G→A כבר בתוך R1',fig:sch(S([0,1,2,3],['R1 = ABG','R2 = BCE','R3 = CEH','בתוך R1'],['','','','dim']))},
 {h:'האם תבנית מכילה מפתח קביל?',p:`<p>במקום למצוא את כל המפתחות הקבילים (הרבה סגורים, ולפעמים הרבה מפתחות), יש דרך קלה: תבנית מכילה מפתח קביל ⇔ הסגור שלה הוא כל R. מחשבים סגור לכל תבנית:</p>${T('ABG',F,'R1:')}${T('BCE',F,'R2:')}${T('CEH',F,'R3:')}<p>אף סגור אינו ${x('R')} — אף תבנית לא מכילה מפתח קביל.</p><p><b>קיצור שהמרצה הראה אחר כך:</b> ${x('D')} לא מופיעה באף תלות, ולכן היא בכל מפתח — והיא לא נמצאת באף תבנית. ״לא הייתי צריך לעשות את כל החישוב הזה״.</p>`,cap:'חסרה תבנית מפתח',fig:sch(S([0,1,2,3],['R1 = ABG','R2 = BCE','R3 = CEH','בתוך R1'],['','','','dim']))},
 {h:'מוסיפים מפתח קביל',p:`<p>מפתח קביל אחד מספיק — איזה שהוא. ${x('D')} חייבת להיות בו. מנסים את ${x('ACD')}:</p>${T('ACD',F)}<p>זה כל R. מינימלי? בלי כל אחת מהתכונות הסגור כבר לא R:</p><ul class="ksub" dir="ltr"><li>AC⁺ = ${FD.clo('AC',F)}</li><li>AD⁺ = ${FD.clo('AD',F)}</li><li>CD⁺ = ${FD.clo('CD',F)}</li></ul>${m('R4 = ACD')}<p>(יש עוד מפתחות קבילים: ${x(FD.keys(R,F).join(', '))}. כל אחד מהם היה נכון.)</p>`,cap:'R4 = ACD',fig:sch([...S([0,1,2,3],['R1 = ABG','R2 = BCE','R3 = CEH','בתוך R1'],['','','','dim']),['מפתח','ACD','3','R4 = ACD','add']])},
 {h:'התוצאה, ובדיקה שהיא ב־3NF',p:`${m('result = { ABG, BCE, CEH, ACD }')}<p>בודקים כל תבנית:</p><ul><li>${x('ABG')}: ${x('A→BG')} ו־${x('G→A')} — גם ${x('A')} וגם ${x('G')} מפתחות שלה. רק ״מפתח גורר משהו״ — <b>BCNF</b>.</li><li>${x('BCE')}: ${x('BC→E')} — ${x('BC')} מפתח. אבל גם ${x('E→C')} חלה כאן (כי ${x('E→CH')}), ו־${x('E⁺')} בתוך ${x('BCE')} הוא רק ${x('CE')} — ${x('E')} אינו מפתח־על. ${x('C')} שייכת למפתח הקביל ${x('BC')}, ולכן זה מותר בתנאי השלישי: <b>3NF, לא BCNF</b>.</li><li>${x('CEH')}: ${x('E')} מפתח שלה — <b>BCNF</b>.</li><li>${x('ACD')}: רק תלויות טריוויאליות — <b>BCNF</b>. תבנית המפתח שמוסיפים תמיד ב־BCNF.</li></ul><p><b>בלי ${x('R4')}:</b> ${x('D')} לא מופיעה באף תבנית — זה בכלל לא פירוק של R. וגם כשכל התכונות מכוסות, תבנית המפתח היא מה שמבטיח שהפירוק משמר מידע.</p>`,cap:'4 תבניות, משמר מידע ותלויות',fig:sch([...S([0,1,2,3],['R1 = ABG ✓ BCNF','R2 = BCE ✓ 3NF','R3 = CEH ✓ BCNF','בתוך R1'],['','','','dim']),['מפתח','ACD','3','R4 = ACD ✓ BCNF','add']])}]};};

/* ---------- in 3NF but not in BCNF: R=(A,B,C), F={AB→C, C→B} ---------- */
{const host=document.querySelector('#nf3abc .n3steps');if(host){const F=P('AB->C, C->B');
 host.innerHTML=`<p><b>1. המפתחות הקבילים.</b> ${x('A')} לא מופיעה באף אגף ימין, ולכן היא בכל מפתח. בודקים זוגות:</p>${T('AB',F)}${T('AC',F)}
 <p>שניהם מפתחות (אף תכונה לבדה אינה מפתח־על: ${x('A⁺ = '+FD.clo('A',F))}). המפתחות הקבילים:</p>${m('AB ,  AC')}
 <p><b>2. BCNF?</b> בודקים את ${x('C→B')}:</p>${T('C',F)}<p>${x('C⁺ = BC ≠ ABC')} — ${x('C')} אינו מפתח־על, והתלות לא טריוויאלית. לכן <b>לא ב־BCNF</b>.</p>
 <p><b>3. 3NF?</b> ${x('AB→C')}: ${x('AB')} מפתח — בסדר. ${x('C→B')}: ${x('B − C = B')}, ו־${x('B')} שייכת למפתח הקביל ${x('AB')} — התנאי השלישי מתקיים. כל תלות אחרת שחלה כאן טריוויאלית או שאגף השמאל שלה מכיל מפתח. לכן <b>ב־3NF</b>.</p>`;}}

/* ---------- a BCNF decomposition that loses information: pairs ---------- */
{const host=document.querySelector('#bcnfbad .bbjoin');if(host){
 const r=[[1,2,3,4,5,6],[7,8,9,10,11,12]];const rows=[];
 for(const p of r)for(const q of r)for(const s of r){const t=[p[0],p[1],q[2],q[3],s[4],s[5]];rows.push({c:t,cls:(p===q&&q===s)?'real':'fake'});}
 host.innerHTML=`<div class="bbrow">${['AB','CD','EG'].map((n,k)=>`<div><div class="rtname" dir="ltr">${n}</div>${tbl([...n],r.map(t=>[t[2*k],t[2*k+1]]))}</div>`).join('')}</div>
 <p>אין שום תכונה משותפת, ולכן הצירוף הטבעי הוא מכפלה קרטזית: ${x('2 × 2 × 2 = 8')} שורות.</p>${tbl([...'ABCDEG'],rows,'')}<p>שתי שורות אמיתיות ושש מזויפות (מסומנות באדום). אי אפשר לשחזר את r.</p>`;}}
})();
