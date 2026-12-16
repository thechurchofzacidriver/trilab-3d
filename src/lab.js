/* ---------- guided lab: steps, record table, A/B comparison, multiple-choice questions ---------- */
const near=(a,b,e=.05)=>Math.abs(a-b)<=e;
const T2=(fa,en)=>({fa,en});
/* question: (text, correct index, [[option, feedback], ...]) */
const Q=(q,a,o,transfer)=>({q,a,o:o.map(([t,f])=>({t,f})),transfer:!!transfer});
const col=(fa,en,v)=>({h:{fa,en},v});
/* reference row: model value vs published value. kind 'in' = a constant the model takes as input (source of the input), 'out' = a result the model computes from its own equations */
const REF=(name,model,ref,unit,src,url,kind,note)=>({name,model,ref,unit,src,url,kind:kind||'out',note});
const IND_N={php:T2('فنول‌فتالئین','phenolphthalein'),btb:T2('برموتیمول آبی','bromothymol blue'),mo:T2('متیل نارنجی','methyl orange')};
const RULE_N={left:T2('چپ','left'),right:T2('راست','right'),mid:T2('میانی','midpoint'),trap:T2('ذوزنقه','trapezoid')};
const LAB={
proj:{ghost:0,
 refs:[
  REF(T2('g زمین (انتخاب مدل)','g, Earth (model choice)'),()=>9.81,9.80665,'m/s²',T2('NIST SP 330 / CODATA: شتاب استاندارد گرانش g_n (قراردادی، دقیق). مقدار واقعی از ۹٫۷۸۰ (استوا) تا ۹٫۸۳۲ (قطب) فرق می‌کند (NASA Earth Fact Sheet).','NIST SP 330 / CODATA: standard acceleration of gravity g_n (conventional, exact). The real value runs from 9.780 (equator) to 9.832 (pole) (NASA Earth Fact Sheet).'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html','in'),
  REF(T2('g ماه','g, Moon'),()=>1.62,1.62,'m/s²',T2('NASA Moon Fact Sheet (بهروزرسانی ۲۰۲۴): گرانش سطح','NASA Moon Fact Sheet (updated 2024): surface gravity'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html','in'),
  REF(T2('g مریخ','g, Mars'),()=>3.71,3.73,'m/s²',T2('NASA Mars Fact Sheet: میانگین ۳٫۷۳ (استوا ۳٫۶۹، قطب ۳٫۷۳). مدل ۳٫۷۱ را به‌کار می‌برد.','NASA Mars Fact Sheet: mean 3.73 (equator 3.69, pole 3.73). The model uses 3.71.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html','in'),
  REF(T2('g مشتری','g, Jupiter'),()=>24.79,25.92,'m/s²',T2('NASA Jupiter Fact Sheet: میانگین در سطح ۱ bar برابر ۲۵٫۹۲ (استوا ۲۳٫۱۲، قطب ۲۷٫۰۱). مشتری سطح جامد ندارد و عدد به تراز مرجع بستگی دارد؛ مقدار مدل با این قرارداد نمی‌خواند.','NASA Jupiter Fact Sheet: mean at the 1 bar level 25.92 (equator 23.12, pole 27.01). Jupiter has no solid surface, so the number depends on the reference level; the model value does not follow this convention.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html','in')],
 cols:[col('θ°','θ°',S=>S.p.ang),col('v₀','v₀',S=>S.p.v0),col('g','g',S=>+S.p.grav),col('باد','wind',S=>S.p.wind),col('برد m','range m',S=>+S.pR.toFixed(2)),col('اوج m','apex m',S=>+S.pH.toFixed(2)),col('زمان s','time s',S=>+S.pT.toFixed(2))],
 steps:[
  [T2('باد 0، جاذبه‌ی زمین، θ=30° بگذارید و «ثبت» کنید.','Wind 0, Earth gravity, θ=30°: press Record.'),r=>r.some(x=>x.p.ang===30&&x.p.wind===0&&+x.p.grav===9.81)],
  [T2('فقط θ را 60° کنید و دوباره ثبت کنید.','Change only θ to 60° and record again.'),r=>r.some(x=>x.p.ang===60&&x.p.wind===0&&+x.p.grav===9.81&&r.some(y=>y.p.ang===30&&y.p.v0===x.p.v0&&y.p.wind===0&&+y.p.grav===9.81))],
  [T2('دو ردیف را با A و B مقایسه کنید: برد، اوج و زمان.','Mark the two rows A and B and compare range, apex and time.'),(r,s)=>s.length===2&&s.map(i=>r[i].p.ang).sort().join()==='30,60'],
  [T2('جاذبه را روی ماه بگذارید و یک ردیف ثبت کنید.','Switch gravity to the Moon and record a row.'),r=>r.some(x=>+x.p.grav===1.62)]],
 quiz:[
  Q(T2('بی‌باد و روی زمین هم‌سطح، برد 30° و 60° با تندی برابر چگونه است؟','With no wind on level ground, how do the ranges at 30° and 60° compare at equal speed?'),1,[
   [T2('60° دورتر می‌رود','60° goes farther'),T2('بالاتر و طولانی‌تر می‌رود، اما تندی افقی‌اش کمتر است.','It flies higher and longer but moves more slowly sideways.')],
   [T2('برابرند','They are equal'),T2('درست: sin60° = sin120°.','Right: sin60° = sin120°.')],
   [T2('30° دورتر می‌رود','30° goes farther'),T2('تندی افقی بیشتر است، اما زمان پرواز کمتر.','It is faster sideways but in the air for less time.')]]),
  Q(T2('اگر v₀ دو برابر شود (بی‌باد)، برد چند برابر می‌شود؟','If v₀ doubles (no wind), the range is multiplied by?'),2,[
   [T2('2','2'),T2('هم تندی افقی دو برابر می‌شود و هم زمان پرواز.','Both the horizontal speed and the flight time double.')],
   [T2('√2','√2'),T2('برد با v₀² متناسب است.','Range is proportional to v₀².')],
   [T2('4','4'),T2('درست: R متناسب با v₀² است.','Right: R is proportional to v₀².')]]),
  Q(T2('شتاب گلوله در اوج مسیر (بی‌باد) چیست؟','What is the acceleration at the top of the path (no wind)?'),0,[
   [T2('g رو به پایین','g downward'),T2('درست: فقط سرعت عمودی صفر است.','Right: only the vertical velocity is zero.')],
   [T2('صفر','Zero'),T2('سرعت عمودی صفر است، نه شتاب.','The vertical velocity is zero, not the acceleration.')],
   [T2('افقی','Horizontal'),T2('بی‌باد هیچ شتاب افقی نداریم.','Without wind there is no horizontal acceleration.')]])]},
titration:{ghost:0,
 refs:[
  REF(T2('Ka استیک اسید','Ka, Acetic acid'),d=>d.tools.ACID.acetic.Ka,1.75e-05,'',T2('جدول ثابت‌های تفکیک اسید در ۲۵°C (داده‌ی CRC Handbook، ویرایش ۸۴، از طریق LibreTexts): ۱٫۷۵×۱۰⁻⁵. OpenStax Chemistry 2e (پیوست H) مقدار گردشده‌ی ۱٫۸×۱۰⁻⁵ را می‌دهد.','Acid dissociation constants at 25°C (CRC Handbook data, 84th ed., via LibreTexts): 1.75×10⁻⁵. OpenStax Chemistry 2e (Appendix H) gives the rounded 1.8×10⁻⁵.'),'https://chem.libretexts.org/Courses/University_of_Toronto/Chemistry%3A_Physical_Principles/12%3A_Reference/12.03%3A_Acid_Dissociation_Constants','in'),
  REF(T2('Ka هیدروسیانیک اسید (HCN)','Ka, Hydrocyanic acid (HCN)'),d=>d.tools.ACID.weak.Ka,6.2e-10,'',T2('جدول ثابت‌های تفکیک اسید در ۲۵°C (داده‌ی CRC Handbook، ویرایش ۸۴، از طریق LibreTexts): ۶٫۲×۱۰⁻¹⁰. OpenStax Chemistry 2e (پیوست H) مقدار ۴٫۹×۱۰⁻¹⁰ را می‌دهد؛ منبع‌ها برای HCN هم‌رأی نیستند و pH هم‌ارزی به آن حساس است.','Acid dissociation constants at 25°C (CRC Handbook data, 84th ed., via LibreTexts): 6.2×10⁻¹⁰. OpenStax Chemistry 2e (Appendix H) gives 4.9×10⁻¹⁰; sources disagree for HCN, and the equivalence-point pH is sensitive to it.'),'https://chem.libretexts.org/Courses/University_of_Toronto/Chemistry%3A_Physical_Principles/12%3A_Reference/12.03%3A_Acid_Dissociation_Constants','in')],
 cols:[col('اسید','acid',S=>({strong:'HCl',acetic:'CH₃COOH',weak:'HCN'})[S.p.acid]),col('شناساگر','indicator',S=>IND_N[S.p.ind]),col('NaOH mL','NaOH mL',S=>+(+S.p.V).toFixed(1)),col('pH','pH',S=>+S.pH.toFixed(2))],
 steps:[
  [T2('استیک اسید، حجم 12.5 mL: ثبت کنید و pH را با pKa بسنجید.','Acetic acid at 12.5 mL: record, then compare pH with pKa.'),r=>r.some(x=>x.p.acid==='acetic'&&near(x.p.V,12.5))],
  [T2('همان اسید در 25 mL (هم‌ارزی) را ثبت کنید.','Record the same acid at 25 mL (equivalence).'),r=>r.some(x=>x.p.acid==='acetic'&&near(x.p.V,25))],
  [T2('اسید قوی (HCl) در 25 mL را ثبت کنید.','Record the strong acid (HCl) at 25 mL.'),r=>r.some(x=>x.p.acid==='strong'&&near(x.p.V,25))],
  [T2('دو ردیف 25 mL را A و B کنید و pH و منحنی‌ها را مقایسه کنید.','Mark the two 25 mL rows A and B and compare pH and curves.'),(r,s)=>s.length===2&&s.every(i=>near(r[i].p.V,25))&&r[s[0]].p.acid!==r[s[1]].p.acid]],
 quiz:[
  Q(T2('در نقطه‌ی هم‌ارزی استیک اسید با NaOH، pH چگونه است؟','At the equivalence point of acetic acid with NaOH, the pH is?'),2,[
   [T2('دقیقاً 7','Exactly 7'),T2('7 برای اسید قوی و باز قوی است.','7 applies to a strong acid with a strong base.')],
   [T2('کمتر از 7','Below 7'),T2('اسید مصرف شده و استات، که باز ضعیف است، مانده.','The acid is used up; what remains is acetate, a weak base.')],
   [T2('بیشتر از 7','Above 7'),T2('درست: استات باز ضعیف است.','Right: acetate is a weak base.')]]),
  Q(T2('حجم هم‌ارزی HCN نسبت به HCl (غلظت و حجم برابر) چیست؟','Compared with HCl (same concentration and volume), the equivalence volume for HCN is?'),1,[
   [T2('کمتر، چون ضعیف است','Smaller, since it is weak'),T2('قدرت اسید تعداد مول آن را عوض نمی‌کند.','Acid strength does not change the number of moles.')],
   [T2('برابر','The same'),T2('درست: به مول اسید بستگی دارد.','Right: it depends on the moles of acid.')],
   [T2('بیشتر','Larger'),T2('مول NaOH لازم همان مول اسید است.','The moles of NaOH needed equal the moles of acid.')]]),
  Q(T2('برای تیتراسیون استیک اسید کدام شناساگر مناسب‌تر است؟','Which indicator suits the acetic acid titration?'),0,[
   [T2('فنول‌فتالئین','Phenolphthalein'),T2('درست: بازه‌ی 8.2 تا 10 روی پرش pH است.','Right: its range 8.2–10 lies on the pH jump.')],
   [T2('متیل نارنجی','Methyl orange'),T2('خیلی پیش از هم‌ارزی تغییر رنگ می‌دهد.','It changes colour long before equivalence.')],
   [T2('فرقی ندارد','Any of them'),T2('شناساگر باید روی پرش pH تغییر رنگ دهد.','The indicator must change on the pH jump.')]])]},
riemann:{ghost:0,
 cols:[col('تابع','f',S=>({sin:'sin x',sq:'x²/4',cub:'x³/8 − x',exp:'e^(x/2)'})[S.p.fn]),col('قاعده','rule',S=>RULE_N[S.p.rule]),col('n','n',S=>S.p.n),col('a','a',S=>S.p.a),col('b','b',S=>S.p.b),
  col('تقریب','approx.',(S,d)=>+d.approx(S).toFixed(4)),col('خطا','error',(S,d)=>+Math.abs(d.approx(S)-d.exact(S)).toFixed(4))],
 steps:[
  [T2('قاعده‌ی چپ با n=8 را ثبت کنید.','Record the left rule with n=8.'),r=>r.some(x=>x.p.rule==='left'&&x.p.n===8)],
  [T2('فقط n را 16 کنید و ثبت کنید. خطا تقریباً چند برابر شد؟','Change only n to 16 and record. By what factor did the error change?'),r=>r.some(x=>x.p.rule==='left'&&x.p.n===16)],
  [T2('قاعده‌ی میانی با n=16 را ثبت کنید.','Record the midpoint rule with n=16.'),r=>r.some(x=>x.p.rule==='mid'&&x.p.n===16)],
  [T2('ردیف‌های چپ و میانی با n=16 را A و B کنید.','Mark the left and midpoint rows with n=16 as A and B.'),(r,s)=>s.length===2&&s.every(i=>r[i].p.n===16)&&s.map(i=>r[i].p.rule).sort().join()==='left,mid']],
 quiz:[
  Q(T2('برای تابع هموار، دو برابر کردن n خطای قاعده‌ی میانی را معمولاً تقریباً چه می‌کند؟','For a smooth function, doubling n usually changes the midpoint error to about?'),1,[
   [T2('نصف','Half'),T2('نصف شدن، رفتار معمول قاعده‌ی چپ و راست است.','Halving is the usual behaviour of the left and right rules.')],
   [T2('یک‌چهارم','A quarter'),T2('درست: خطا متناسب با 1/n² است.','Right: the error scales like 1/n².')],
   [T2('بی‌تغییر','No change'),T2('تکه‌های باریک‌تر تقریب را بهتر می‌کنند.','Narrower slices improve the estimate.')]]),
  Q(T2('برای تابع اکیداً صعودی، جمع چپ نسبت به انتگرال چگونه است؟','For a strictly increasing function, the left sum is?'),0,[
   [T2('کمتر','Too small'),T2('درست: ارتفاع هر مستطیل کمترین مقدار تابع در آن تکه است.','Right: each height is the smallest value on its slice.')],
   [T2('بیشتر','Too large'),T2('این درباره‌ی جمع راست درست است.','That is true of the right sum.')],
   [T2('همیشه برابر','Always exact'),T2('فقط برای تابع ثابت همیشه برابر است.','It is always exact only for a constant.')]]),
  Q(T2('مقدار ∫sin x از −1 تا 1 چیست؟','What is ∫sin x from −1 to 1?'),2,[
   [T2('2','2'),T2('سهم زیر محور علامت منفی دارد.','Area below the axis counts as negative.')],
   [T2('حدود 0.92','About 0.92'),T2('این مجموع قدرمطلق دو سطح است، نه انتگرال.','That is the total unsigned area, not the integral.')],
   [T2('صفر','Zero'),T2('درست: دو سهم قرینه حذف می‌شوند.','Right: the two symmetric parts cancel.')]])]},
moon:{ghost:1,
 refs:[
  REF(T2('ماه سینودی (روز)','Synodic month (days)'),()=>29.530589,29.53,'d',T2('NASA Moon Fact Sheet: دوره‌ی سینودی ۲۹٫۵۳ روز (گردشده)','NASA Moon Fact Sheet: synodic period 29.53 days (rounded)'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html','in',T2('مدل مقدار دقیق‌تر ۲۹٫۵۳۰۵۸۹ را به‌کار می‌برد؛ فقط تا ۲ رقم اعشار با منبع قابل‌مقایسه است.','The model uses the finer 29.530589; only two decimals can be compared with this source.')),
  REF(T2('شیب مدار ماه نسبت به دایره‌البروج (°)','Lunar orbit inclination to the ecliptic (°)'),()=>5.145,5.145,'°',T2('NASA Moon Fact Sheet','NASA Moon Fact Sheet'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html','in')],
 cols:[col('سن (روز)','age (d)',S=>+(+S.p.age).toFixed(1)),col('گره°','node°',S=>S.p.node),col('فاز','phase',(S,d)=>d.phase(S)),col('روشن ٪','lit %',S=>Math.round(S.o.lit*100)),col('β°','β°',S=>+S.o.beta.toFixed(2)),
  col('گرفتگی','eclipse',S=>S.o.solar?T2('خورشیدی','solar'):S.o.lunar?T2('ماه','lunar'):T2('نیست','none'))],
 steps:[
  [T2('«روز در هر ثانیه» را 0 کنید؛ سن 14.8 و گره 90° را ثبت کنید.','Set days per second to 0; record age 14.8 with node 90°.'),r=>r.some(x=>near(x.p.age,14.8,.2)&&x.p.node===90)],
  [T2('فقط گره را 180° کنید و ثبت کنید.','Change only the node to 180° and record.'),r=>r.some(x=>near(x.p.age,14.8,.2)&&x.p.node===180)],
  [T2('این دو را A و B کنید: فاز یکی است؛ β چه فرقی دارد؟','Mark the two A and B: same phase, so how does β differ?'),(r,s)=>s.length===2&&s.every(i=>near(r[i].p.age,14.8,.2))&&s.map(i=>r[i].p.node).sort((a,b)=>a-b).join()==='90,180'],
  [T2('تربیع اول (سن حدود 7.4) را ثبت کنید.','Record first quarter (age about 7.4).'),r=>r.some(x=>near(x.p.age,7.4,.3))]],
 quiz:[
  Q(T2('علت فازهای ماه چیست؟','What causes the phases of the Moon?'),1,[
   [T2('سایه‌ی زمین','Earth’s shadow'),T2('سایه‌ی زمین فقط در ماه‌گرفتگی روی ماه می‌افتد.','Earth’s shadow reaches the Moon only in a lunar eclipse.')],
   [T2('دیدن بخش‌های متفاوتی از نیمه‌ی روشن','Seeing different parts of the lit half'),T2('درست.','Right.')],
   [T2('ابرهای زمین','Clouds on Earth'),T2('ابر دید را می‌گیرد، اما فاز نمی‌سازد.','Clouds block the view but do not make phases.')]]),
  Q(T2('چرا هر ماه ماه‌گرفتگی نداریم؟','Why is there no lunar eclipse every month?'),2,[
   [T2('ماه هر ماه کامل نمی‌شود','The Moon is not full every month'),T2('تقریباً در هر دوره یک ماه کامل داریم.','There is a full Moon in practically every cycle.')],
   [T2('زمین گاهی سایه ندارد','Earth sometimes has no shadow'),T2('زمین همیشه در سوی مخالف خورشید سایه دارد.','Earth always casts a shadow away from the Sun.')],
   [T2('مدار ماه حدود 5° کج است','The lunar orbit is tilted about 5°'),T2('درست: ماه بیشتر وقت‌ها بالا یا پایین سایه می‌گذرد.','Right: the Moon usually passes above or below the shadow.')]]),
  Q(T2('در تربیع اول چه بخشی از قرص ماه روشن دیده می‌شود؟','How much of the disc looks lit at first quarter?'),0,[
   [T2('نیمی','Half'),T2('درست: k = (1 − cos90°)/2 = 0.5.','Right: k = (1 − cos90°)/2 = 0.5.')],
   [T2('یک‌چهارم','A quarter'),T2('«تربیع» به ربع دوره اشاره دارد، نه ربع قرص.','“Quarter” refers to the cycle, not the disc.')],
   [T2('همه','All'),T2('این ماه کامل است.','That is the full Moon.')]])]}
};
/* rows are kept per viewer; SEL holds the row indexes marked A and B */
const DATA={},SEL={},ANS={},PRED={},MAXROWS=20;
/* predictions {stepIndex: chosen option} and quiz tries {question: {k: last choice, n: tries, first: right on the first try}} are kept per viewer */
const predOf=id=>PRED[id]||(PRED[id]=store.get('lab.pred.'+id,{}));
const ansOf=id=>ANS[id]||(ANS[id]=store.get('lab.ans.'+id,{}));
/* index of the first unfinished step, or -1 */
const curStep=(l,rows,sel)=>l.steps.findIndex(([,done])=>!done(rows,sel));
/* Record stays locked while the current step asks for a prediction that has not been answered */
const needPred=(id,l,rows,sel)=>{const c=curStep(l,rows,sel);return c>=0&&!!l.steps[c][2]&&predOf(id)[c]===undefined};
const rowsOf=id=>DATA[id]||(DATA[id]=store.get('lab.'+id,[]));
const selOf=id=>SEL[id]||(SEL[id]=[]);
const txt=v=>v&&typeof v==='object'?v[LANG]:v;
const ghosts=id=>!LAB[id]||LAB[id].ghost===null?[]:selOf(id).map((i,k)=>({name:T2('حالت '+'AB'[k],'State '+'AB'[k]),color:k?'#ff5ecf':'#ffffff',dash:[4,3],pts:rowsOf(id)[i]?.line||[]}));
function record(){const d=CUR.def,l=LAB[d.id],S=CUR.S;if(!S||!l)return;const rows=rowsOf(d.id);if(needPred(d.id,l,rows,selOf(d.id)))return;
 if(rows.length>=MAXROWS){rows.shift();SEL[d.id]=selOf(d.id).filter(i=>i).map(i=>i-1)}
 rows.push({p:{...S.p},v:l.cols.map(c=>c.v(S,d)),line:((d.chart&&d.chart(S).lines[l.ghost])?.pts||[]).map(([x,y])=>[+x.toFixed(3),+y.toFixed(3)])});
 store.set('lab.'+d.id,rows);buildLab(d)}
function labCSV(){const id=CUR.def.id,l=LAB[id],cell=v=>/[",\n]/.test(v=String(txt(v)))?'"'+v.replace(/"/g,'""')+'"':v;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+[l.cols.map(c=>c.h),...rowsOf(id).map(r=>r.v)].map(r=>r.map(cell).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));
 a.download='trilab-'+id+'-table.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

/* ---------- one-click report: a standalone printable page built from what this viewer recorded ---------- */
function labReportHTML(lang){const fa=lang==='fa',tr=o=>o[lang]??o.en,E=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),
 cell=v=>E(v&&typeof v==='object'?tr(v):v);
 let np=0,nr=0,nq=0,nf=0,body='';
 Object.keys(LAB).forEach(id=>{const l=LAB[id],rows=rowsOf(id),pr=predOf(id),an=ansOf(id),e=EXPS.find(x=>x.id===id);
  if(!rows.length&&!Object.keys(pr).length&&!Object.keys(an).length)return;
  const sel=selOf(id),doneN=l.steps.filter(([,d])=>d(rows,sel)).length;let h=`<section><h2>${E(e?tr(e.name):id)}</h2><p class="m">${fa?'گام‌های انجام‌شده':'Steps done'}: ${doneN} / ${l.steps.length} · ${fa?'بازبینی دبیر':'Teacher review'}: ${REVIEWERS[id]?E(REVIEWERS[id]):(fa?'بازبینی‌نشده':'not reviewed yet')}</p>`;
  const ps=l.steps.map((st,i)=>[st,i]).filter(([st,i])=>st[2]&&pr[i]!==undefined);
  if(ps.length){h+=`<h3>${fa?'پیش‌بینی‌ها':'Predictions'}</h3><ul>`+ps.map(([[,,pd],i])=>{const ok=pr[i]===pd.a;np++;if(ok)nr++;
   return`<li class="${ok?'ok':'no'}">${ok?'✓':'✗'} ${E(tr(pd.q))}<br>${fa?'پیش‌بینی شما':'Your prediction'}: ${E(tr(pd.o[pr[i]]))}${ok?'':' · '+(fa?'درست':'Correct')+': '+E(tr(pd.o[pd.a]))}</li>`}).join('')+'</ul>'}
  if(rows.length)h+=`<h3>${fa?'جدول داده':'Data table'}</h3><table><tr>${l.cols.map(c=>`<th>${E(tr(c.h))}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.v.map(v=>`<td>${cell(v)}</td>`).join('')}</tr>`).join('')}</table>`;
  if(l.refs?.length&&e){const F=x=>x&&Math.abs(x)<.01?(+x).toExponential(3):fmt(x,4),u=r=>r.unit?' '+r.unit:'';
   h+=`<h3>${fa?'مدل در برابر مرجع':'Model vs reference'}</h3><table><tr>${(fa?['کمیت','مدل','مرجع','اختلاف','نوع']:['Quantity','Model','Reference','Difference','Kind']).map(x=>`<th>${x}</th>`).join('')}</tr>${l.refs.map(r=>{const m=r.model(e),dd=m-r.ref;
    return`<tr><th>${E(tr(r.name))}</th><td dir="ltr">${E(F(m)+u(r))}</td><td dir="ltr">${E(F(r.ref)+u(r))}</td><td dir="ltr">${(dd>0?'+':'')+E(F(dd))}${r.ref?' ('+fmt(dd/r.ref*100,2)+'%)':''}</td><td>${r.kind==='in'?(fa?'ورودی مدل':'model input'):(fa?'نتیجه‌ی مدل':'model result')}</td></tr>`}).join('')}</table>`+
    l.refs.map(r=>`<p class="m">${E(tr(r.name))}: ${E(tr(r.src))}${r.note?' '+E(tr(r.note)):''} <bdi dir="ltr">${E(r.url)}</bdi></p>`).join('')}
  const qs=l.quiz.map((q,n)=>[q,n]).filter(([,n])=>an[n]);
  if(qs.length){h+=`<h3>${fa?'خودآزمون':'Quick quiz'}</h3><ul>`+qs.map(([q,n])=>{const a=an[n],ok=a.k===q.a;nq++;if(a.first)nf++;
   return`<li class="${ok?'ok':'no'}">${ok?'✓':'✗'} ${E((q.transfer?(fa?'[انتقالی] ':'[Transfer] '):'')+tr(q.q))}<br>${fa?'تلاش':'Tries'}: ${a.n} · ${a.first?(fa?'درست در تلاش اول':'right on the first try'):(fa?'نه در تلاش اول':'not on the first try')}</li>`}).join('')+'</ul>'}
  body+=h+'</section>'});
 const sum=np||nq?`<p class="sum">${fa?'پیش‌بینی درست':'Predictions right'}: ${nr} / ${np} · ${fa?'خودآزمون، درست در تلاش اول':'Quiz, right on the first try'}: ${nf} / ${nq}</p>`:'';
 return`<!doctype html><html lang="${lang}" dir="${fa?'rtl':'ltr'}"><head><meta charset="utf-8"><title>${fa?'گزارش آزمایشگاه پدیدار':'TriLab 3D lab report'}</title><style>
body{font:14px/1.8 Vazirmatn,system-ui,sans-serif;max-width:820px;margin:24px auto;padding:0 16px;color:#111}h1{font-size:22px;margin:0}h2{font-size:17px;border-bottom:2px solid #333;margin:22px 0 4px}h3{font-size:14px;margin:12px 0 2px}
.m,.d{color:#555;font-size:12px;margin:2px 0}.sum{font-weight:700;background:#eef;padding:6px 10px;border-radius:6px}table{border-collapse:collapse;font-size:12px;width:100%}th,td{border:1px solid #999;padding:2px 6px;text-align:center}ul{padding-inline-start:18px;margin:2px 0}li.ok{color:#0a6b3d}li.no{color:#a02020}
section{break-inside:avoid-page}button{font:inherit;padding:6px 14px;margin:10px 0}@media print{button{display:none}body{margin:0}}</style></head><body>
<h1>${fa?'گزارش آزمایشگاه پدیدار':'TriLab 3D lab report'}</h1><p class="d">${new Date().toLocaleDateString(fa?'fa-IR':'en-CA')} · ${fa?'فقط از داده‌های ذخیره‌شده در همین مرورگر':'built only from data saved in this browser'}</p>
<button onclick="print()">${fa?'چاپ / ذخیره به‌صورت PDF':'Print / Save as PDF'}</button>${sum}${body||`<p>${fa?'هنوز داده‌ای ثبت نشده است. در یک آزمایش «ثبت حالت فعلی» را بزنید یا پیش‌بینی و خودآزمون را پاسخ دهید.':'Nothing recorded yet. Record a state, make a prediction or answer the quiz in a lab.'}</p>`}</body></html>`}
function openLabReport(){const u=URL.createObjectURL(new Blob([labReportHTML(LANG)],{type:'text/html;charset=utf-8'}));if(!window.open(u,'_blank'))location.href=u;setTimeout(()=>URL.revokeObjectURL(u),60000)}
function mark(id,i){const s=selOf(id),k=s.indexOf(i);if(k>=0)s.splice(k,1);else{if(s.length===2)s.shift();s.push(i)}buildLab(CUR.def)}
function buildLab(def){const el=$('#lab'),l=LAB[def.id];el.innerHTML='';if(!l)return;const id=def.id,rows=rowsOf(id),sel=selOf(id),fa=LANG==='fa';
 const add=(p,tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined){e.textContent=text;if((tag==='td'||tag==='button')&&!/[\u0600-\u06FF]/.test(text))e.dir='ltr'}if(cls)e.className=cls;p.appendChild(e);return e};
 const btn=(p,text,fn,cls)=>{const b=add(p,'button',text,cls);b.type='button';b.onclick=fn;return b};
 const table=()=>add(add(el,'div',undefined,'tw'),'table');
 add(el,'h4','🧭 '+(fa?'گام‌به‌گام':'Step by step'));const ol=add(el,'ol'),cur=curStep(l,rows,sel),pr=predOf(id);
 l.steps.forEach(([t,done,pd],i)=>{const li=add(ol,'li',t[LANG],done(rows,sel)?'done':'');
  if(!pd||pr[i]===undefined&&i!==cur)return;
  const box=add(li,'div',undefined,'pred');add(box,'p','🔮 '+(fa?'پیش‌بینی: ':'Predict: ')+pd.q[LANG]);
  if(pr[i]===undefined){const o=add(box,'div',undefined,'opts');pd.o.forEach((x,k)=>btn(o,x[LANG],()=>{pr[i]=k;store.set('lab.pred.'+id,pr);buildLab(def)}));add(box,'p',fa?'تا پیش‌بینی نکنید «ثبت» قفل است.':'Record stays locked until you predict.','phint')}
  else{const o=add(box,'div',undefined,'opts');pd.o.forEach((x,k)=>{const b=btn(o,x[LANG],()=>{},k===pr[i]?(k===pd.a?'ok':'no'):'');b.disabled=true});
   if(done(rows,sel))add(box,'p',(pr[i]===pd.a?'✓ ':'✗ ')+(fa?'درستش: ':'Answer: ')+pd.o[pd.a][LANG]+' — '+pd.why[LANG],'fb').setAttribute('role','status');
   else add(box,'p',fa?'پیش‌بینی ثبت شد؛ حالا گام را انجام دهید تا پاسخ آشکار شود.':'Prediction saved; do the step to reveal the answer.','phint')}});
 add(el,'h4','📋 '+(fa?'جدول داده':'Data table'));const acts=add(el,'div',undefined,'acts');
 const lock=needPred(id,l,rows,sel),rb=btn(acts,fa?'ثبت حالت فعلی':'Record',record,'rec');btn(acts,fa?'📄 گزارش':'📄 Report',openLabReport,'rep');if(lock){rb.disabled=true;rb.title=fa?'اول پیش‌بینی کنید':'Predict first'}
 if(rows.length){btn(acts,'CSV',labCSV);
  btn(acts,fa?'حذف آخرین':'Delete last',()=>{rows.pop();SEL[id]=selOf(id).filter(i=>i<rows.length);store.set('lab.'+id,rows);buildLab(def)});
  btn(acts,fa?'پاک کردن جدول':'Clear table',()=>{rows.length=0;SEL[id]=[];store.set('lab.'+id,rows);buildLab(def)});
  const tb=table(),head=add(tb,'tr');add(head,'th','A/B');l.cols.forEach(c=>add(head,'th',c.h[LANG]));
  rows.forEach((r,i)=>{const tr=add(tb,'tr',undefined,sel.includes(i)?'sel':''),k=sel.indexOf(i);btn(add(tr,'td'),k<0?'+':'AB'[k],()=>mark(id,i),'pick');r.v.forEach(v=>add(tr,'td',String(txt(v))))})}
 if(sel.length===2){add(el,'h4','⚖️ '+(fa?'مقایسه‌ی دو حالت':'Compare two states'));const tb=table(),h=add(tb,'tr');['','A','B','B − A'].forEach(x=>add(h,'th',x));
  const[a,b]=sel.map(i=>rows[i]);l.cols.forEach((c,j)=>{const tr=add(tb,'tr'),x=a.v[j],y=b.v[j],d=String(txt(x))!==String(txt(y))?'diff':'';add(tr,'th',c.h[LANG]);add(tr,'td',String(txt(x)),d);add(tr,'td',String(txt(y)),d);
   add(tr,'td',typeof x==='number'&&typeof y==='number'?fmt(y-x,4):'')});
  if(l.ghost!==null)add(el,'p',fa?'دو منحنی خط‌چین در «نمودار زنده» (📈) همین دو حالت‌اند.':'The dashed curves in the live chart (📈) are these two states.')}
 if(l.refs?.length){add(el,'h4','📏 '+(fa?'مدل در برابر مرجع':'Model vs reference'));const tb=table(),h=add(tb,'tr');[fa?'کمیت':'Quantity',fa?'مدل':'Model',fa?'مرجع':'Reference',fa?'اختلاف':'Difference',fa?'نوع':'Kind'].forEach(x=>add(h,'th',x));
  l.refs.forEach(r=>{const m=r.model(def),dd=m-r.ref,F=x=>x&&Math.abs(x)<.01?(+x).toExponential(3):fmt(x,4),tr=add(tb,'tr');add(tr,'th',r.name[LANG]);add(tr,'td',F(m)+(r.unit?' '+r.unit:''));add(tr,'td',F(r.ref)+(r.unit?' '+r.unit:''));add(tr,'td',(dd>0?'+':'')+F(dd)+(r.ref?' ('+fmt(dd/r.ref*100,2)+'%)':''),Math.abs(dd)>1e-9?'diff':'');
   add(tr,'td',r.kind==='in'?(fa?'ورودی مدل':'model input'):(fa?'نتیجه‌ی مدل':'model result'))});
  const ul=add(el,'div',undefined,'refsrc');l.refs.forEach(r=>{const li=add(ul,'p');add(li,'span',r.name[LANG]+': '+r.src[LANG]+(r.note?' '+r.note[LANG]:'')+' ');const a=add(li,'a','↗');a.href=r.url;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',(fa?'منبع: ':'Source: ')+r.name[LANG])})}
 add(el,'h4','❓ '+(fa?'خودآزمون':'Quick quiz'));const an=ansOf(id);
 l.quiz.forEach((q,n)=>{const box=add(el,'div');add(box,'p',(n+1)+'. '+(q.transfer?(fa?'[سؤال انتقالی] ':'[Transfer] '):'')+q.q[LANG]);const opts=add(box,'div',undefined,'opts'),got=an[n]?.k;
  q.o.forEach((o,k)=>btn(opts,o.t[LANG],()=>{const a=an[n]||(an[n]={n:0,first:false});a.n++;if(a.n===1)a.first=k===q.a;a.k=k;store.set('lab.ans.'+id,an);buildLab(def)},got===k?(k===q.a?'ok':'no'):''));
  if(got!==undefined)add(box,'p',(got===q.a?'✓ ':'✗ ')+q.o[got].f[LANG],'fb').setAttribute('role','status')});
 const tried=Object.keys(an).length;if(tried)add(el,'p',fa?'درست در تلاش اول: '+Object.values(an).filter(a=>a.first).length+' از '+l.quiz.length:'Right on the first try: '+Object.values(an).filter(a=>a.first).length+' of '+l.quiz.length,'phint')}
