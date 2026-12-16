/* ---------- guided labs, second batch (12 more experiments) ----------
   Same format as labs.js. Table values are computed from the model parameters with the same formulas the experiment uses,
   so the table also cross-checks what the experiment shows. */
{
const PRE=(q,o,a,why)=>({q,o,a,why});
const R2=(v,d=2)=>+(+v).toFixed(d),SG=v=>+(+v).toPrecision(3);
const same=(a,b,e=.001)=>Math.abs(a-b)<=e;
const two=(r,s,f)=>s.length===2&&s.every(i=>f(r[i]));
const ords=(r,s,f)=>s.map(i=>f(r[i])).sort((a,b)=>a-b).join();
const kT=p=>2*Math.PI/p.B;
const carnotQ=p=>8.314*p.Th*Math.log(p.r);
/* γ read back from the adiabat of the experiment: T V^(γ−1) = const between the start of stages 2 and 3 */
const carnotGamma=d=>{const S={p:{Th:500,Tc:300,r:2}},a=d.state(S,1),b=d.state(S,2);return 1+Math.log(a.T/b.T)/Math.log(b.V/a.V)};
const apparent=p=>{const a=1+p.I;return{km:p.Km*(p.inh==='comp'?a:1),vmax:p.inh==='non'?1/a:1}};
const INH={none:T2('ندارد','none'),comp:T2('رقابتی','competitive'),non:T2('غیررقابتی','non-competitive')};
const PRESET={shear:T2('برش','shear'),rot:T2('دوران ۹۰°','rotation 90°'),scale:T2('کشیدگی','scaling'),sym:T2('متقارن','symmetric'),refl:T2('بازتاب','reflection'),proj:T2('تصویر','projection')};
const STAGE={ms:T2('رشته‌ی اصلی','main sequence'),giant:T2('غول سرخ','giant'),end:T2('سرانجام','remnant')};
Object.assign(LAB,{
kepler:{
 refs:[
  REF(T2('دوره‌ی ناهید از قانون سوم (روز)','Venus period from the third law (days)'),()=>365.25*(108.2/149.5978707)**1.5,224.7,'d',T2('NASA Planetary Fact Sheet (Metric): فاصله‌ی میانگین از خورشید 108.2 میلیون km (÷۱۴۹٫۵۹۷۸۷۰۷ = a بر حسب AU) و دوره‌ی مداری 224.7 روز. مدل فقط قانون سوم T=a^1.5 را با همین a به کار می‌برد؛ اختلاف بیشتر از گرد کردن a در جدول می‌آید.','NASA Planetary Fact Sheet (Metric): mean distance from the Sun 108.2 million km (÷149.5978707 = a in AU) and orbital period 224.7 days. The model applies only the third law T = a^1.5 to this a; most of the gap comes from rounding a in the table.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out'),
  REF(T2('دوره‌ی برجیس از قانون سوم (روز)','Jupiter period from the third law (days)'),()=>365.25*(778.5/149.5978707)**1.5,4331,'d',T2('NASA Planetary Fact Sheet (Metric): فاصله‌ی میانگین از خورشید 778.5 میلیون km (÷۱۴۹٫۵۹۷۸۷۰۷ = a بر حسب AU) و دوره‌ی مداری 4331 روز. مدل فقط قانون سوم T=a^1.5 را با همین a به کار می‌برد؛ اختلاف بیشتر از گرد کردن a در جدول می‌آید.','NASA Planetary Fact Sheet (Metric): mean distance from the Sun 778.5 million km (÷149.5978707 = a in AU) and orbital period 4331 days. The model applies only the third law T = a^1.5 to this a; most of the gap comes from rounding a in the table.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out'),
  REF(T2('دوره‌ی نپتون از قانون سوم (روز)','Neptune period from the third law (days)'),()=>365.25*(4515.0/149.5978707)**1.5,59800,'d',T2('NASA Planetary Fact Sheet (Metric): فاصله‌ی میانگین از خورشید 4515.0 میلیون km (÷۱۴۹٫۵۹۷۸۷۰۷ = a بر حسب AU) و دوره‌ی مداری 59800 روز. مدل فقط قانون سوم T=a^1.5 را با همین a به کار می‌برد؛ اختلاف بیشتر از گرد کردن a در جدول می‌آید.','NASA Planetary Fact Sheet (Metric): mean distance from the Sun 4515.0 million km (÷149.5978707 = a in AU) and orbital period 59800 days. The model applies only the third law T = a^1.5 to this a; most of the gap comes from rounding a in the table.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out')],
 cols:[col('a','a',S=>S.p.a),col('e','e',S=>S.p.e),col('T (سال)','T (yr)',S=>R2(S.p.a**1.5,3)),col('T²/a³','T²/a³',S=>R2((S.p.a**1.5)**2/S.p.a**3,3)),col('r حضیض','r perihelion',S=>R2(S.p.a*(1-S.p.e),3)),col('r اوج','r aphelion',S=>R2(S.p.a*(1+S.p.e),3)),col('v حضیض / v اوج','v peri / v aph',S=>R2((1+S.p.e)/(1-S.p.e),2))],
 steps:[
  [T2('a=1 و e=0.5 را ثبت کنید.','Record a=1 with e=0.5.'),r=>r.some(x=>same(x.p.a,1)&&same(x.p.e,.5)),
   PRE(T2('در e=0.5 تندی سیاره در حضیض چند برابر تندی آن در اوج است؟','At e=0.5, how many times faster is the planet at perihelion than at aphelion?'),[T2('همان','The same'),T2('2 برابر','2 times'),T2('3 برابر','3 times')],2,
    T2('تکانه‌ی زاویه‌ای ثابت است: v·r برابر می‌ماند، پس نسبت تندی‌ها برابر r_اوج / r_حضیض = 1.5 / 0.5 = 3 است.','Angular momentum is constant, so v·r stays equal and the speed ratio is r_aphelion / r_perihelion = 1.5 / 0.5 = 3.'))],
  [T2('فقط a را 1.6 کنید و ثبت کنید.','Change only a to 1.6 and record.'),r=>r.some(x=>same(x.p.a,1.6)&&same(x.p.e,.5)),
   PRE(T2('اگر a از 1 به 1.6 برسد، دوره T تقریباً چند سال می‌شود؟','If a grows from 1 to 1.6, about how many years is the period T?'),[T2('حدود 1.6','About 1.6'),T2('حدود 2.0','About 2.0'),T2('حدود 2.6','About 2.6')],1,
    T2('T = a^1.5 = 1.6^1.5 ≈ 2.02 سال؛ T با a متناسب نیست و تندتر از آن رشد می‌کند.','T = a^1.5 = 1.6^1.5 ≈ 2.02 yr; T is not proportional to a, it grows faster.'))],
  [T2('با همان a=1.6، مقدار e را 0 کنید (مدار دایره) و ثبت کنید.','With the same a=1.6, set e to 0 (a circle) and record.'),r=>r.some(x=>same(x.p.a,1.6)&&same(x.p.e,0))],
  [T2('دو ردیف a=1.6 را A و B کنید: چه چیزی با e عوض شد و چه چیزی نشد؟','Mark the two a=1.6 rows A and B: what changed with e and what did not?'),(r,s)=>two(r,s,x=>same(x.p.a,1.6))&&ords(r,s,x=>x.p.e)==='0,0.5']],
 quiz:[
  Q(T2('اگر a چهار برابر شود، دوره چند برابر می‌شود؟','If a becomes four times larger, the period is multiplied by?'),1,[
   [T2('4','4'),T2('اگر T با a متناسب بود جواب 4 بود، ولی T² با a³ متناسب است.','That would hold if T were proportional to a, but T² is proportional to a³.')],
   [T2('8','8'),T2('درست: T = a^1.5 و 4^1.5 = 8.','Right: T = a^1.5 and 4^1.5 = 8.')],
   [T2('16','16'),T2('این برای T ∝ a² بود، نه a^1.5.','That would be T ∝ a², not a^1.5.')]]),
  Q(T2('ستون T²/a³ چرا همه جا 1 است؟','Why is the T²/a³ column 1 everywhere?'),0,[
   [T2('قانون سوم کپلر در یکای سال و AU','Kepler’s third law in years and AU'),T2('درست: برای هر مداری در این یکاها T² = a³ و e روی آن اثری ندارد.','Right: in these units T² = a³ for any orbit, and e does not affect it.')],
   [T2('چون e همیشه 0 است','Because e is always 0'),T2('e در ستون دوم هست و T²/a³ باز هم 1 می‌ماند.','e is in the second column and T²/a³ still stays 1.')],
   [T2('تصادفی است','By chance'),T2('تصادف نیست؛ قانون سوم است.','It is no accident; it is the third law.')]]),
  Q(T2('برای e=0.8 تندی حضیض چند برابر تندی اوج است؟','At e=0.8, how many times faster is the planet at perihelion than at aphelion?'),1,[
   [T2('4','4'),T2('نسبت (1+e)/(1−e) است؛ 4 مربوط به e=0.6 است.','The ratio is (1+e)/(1−e); 4 belongs to e=0.6.')],
   [T2('9','9'),T2('درست: (1+0.8)/(1−0.8) = 1.8/0.2 = 9.','Right: (1+0.8)/(1−0.8) = 1.8/0.2 = 9.')],
   [T2('0.8','0.8'),T2('نسبت از 1 کوچک‌تر نمی‌شود؛ حضیض همیشه تندتر است.','The ratio cannot be below 1; perihelion is always the faster point.')]],true)]},
slit:{
 cols:[col('d','d',S=>S.p.d),col('λ','λ',S=>S.p.lam),col('d/λ','d/λ',S=>R2(S.p.d/S.p.lam,2)),col('λL/d','λL/d',S=>R2(S.p.lam*14/S.p.d,2)),col('مرتبه‌ی بیشینه','max order',S=>Math.floor(+(S.p.d/S.p.lam).toFixed(6)))],
 steps:[
  [T2('d=3 و λ=1 را ثبت کنید.','Record d=3 with λ=1.'),r=>r.some(x=>same(x.p.d,3,.01)&&same(x.p.lam,1,.01))],
  [T2('فقط d را 6 کنید و ثبت کنید.','Change only d to 6 and record.'),r=>r.some(x=>same(x.p.d,6,.01)&&same(x.p.lam,1,.01)),
   PRE(T2('اگر d دو برابر شود، فاصله‌ی فریزها (λL/d) چه می‌شود؟','If d doubles, what happens to the fringe spacing (λL/d)?'),[T2('دو برابر','Doubles'),T2('نصف','Halves'),T2('بی‌تغییر','Unchanged')],1,
    T2('فاصله‌ی فریز با d وارونه است: از 4.67 به 2.33 می‌رسد.','Fringe spacing is inversely proportional to d: it drops from 4.67 to 2.33.'))],
  [T2('d را به 3 برگردانید، λ را 2 کنید و ثبت کنید.','Set d back to 3, set λ to 2 and record.'),r=>r.some(x=>same(x.p.d,3,.01)&&same(x.p.lam,2,.01)),
   PRE(T2('اگر λ دو برابر شود، فاصله‌ی فریزها چه می‌شود؟','If λ doubles, what happens to the fringe spacing?'),[T2('دو برابر','Doubles'),T2('نصف','Halves'),T2('بی‌تغییر','Unchanged')],0,
    T2('λL/d با λ متناسب است: از 4.67 به 9.33 می‌رسد.','λL/d is proportional to λ: it goes from 4.67 to 9.33.'))],
  [T2('ردیف‌های (d=3, λ=1) و (d=3, λ=2) را A و B کنید.','Mark the rows (d=3, λ=1) and (d=3, λ=2) as A and B.'),(r,s)=>two(r,s,x=>same(x.p.d,3,.01))&&ords(r,s,x=>x.p.lam)==='1,2']],
 quiz:[
  Q(T2('برای پهن‌تر شدن فریزها چه باید کرد؟','To make the fringes wider, you should?'),1,[
   [T2('d را بیشتر کنیم','Increase d'),T2('فاصله‌ی فریزها λL/d است و با بزرگ شدن d کم می‌شود.','Fringe spacing is λL/d and shrinks as d grows.')],
   [T2('d را کمتر کنیم','Decrease d'),T2('درست: λL/d وقتی d کوچک شود بزرگ می‌شود.','Right: λL/d grows when d shrinks.')],
   [T2('فرقی ندارد','It makes no difference'),T2('d مستقیماً در فرمول فاصله‌ی فریزها هست.','d appears directly in the fringe-spacing formula.')]]),
  Q(T2('نقطه‌ی میانی پرده (Δr = 0) روشن است یا تاریک؟','Is the midpoint of the screen (Δr = 0) bright or dark?'),0,[
   [T2('روشن','Bright'),T2('درست: دو موج هم‌فاز می‌رسند و جمع می‌شوند.','Right: the two waves arrive in phase and add.')],
   [T2('تاریک','Dark'),T2('تاریکی وقتی است که Δr نصف طول‌موج (یا مضرب فرد آن) باشد.','Darkness needs Δr to be half a wavelength (or an odd multiple).')],
   [T2('بستگی به λ دارد','It depends on λ'),T2('در Δr = 0 برای هر λ همیشه روشن است.','At Δr = 0 it is bright for every λ.')]]),
  Q(T2('برای d=4.2 و λ=1.2، بیشترین مرتبه‌ی روشن (m) چند است؟ (با این دو مقدار بسنجید)','For d=4.2 and λ=1.2, what is the highest bright order m? (check with these two values)'),1,[
   [T2('2','2'),T2('d/λ = 3.5 است و مرتبه‌ی 3 هنوز شرط mλ ≤ d را دارد.','d/λ = 3.5, and order 3 still satisfies mλ ≤ d.')],
   [T2('3','3'),T2('درست: m باید از d/λ = 3.5 بیشتر نشود، پس m = 3.','Right: m must not exceed d/λ = 3.5, so m = 3.')],
   [T2('4','4'),T2('4λ = 4.8 از d بزرگ‌تر است؛ چنین جهتی وجود ندارد.','4λ = 4.8 is larger than d; no such direction exists.')]],true)]},
carnot:{refs:[
  REF(T2('ثابت گازها R','Gas constant R'),d=>{const q=d.state({p:{Th:500,Tc:300,r:2}},0);return q.P*q.V/q.T},8.314462618,'J mol⁻¹ K⁻¹',T2('CODATA 2022 (NIST)، مقدار دقیق','CODATA 2022 (NIST), exact'),'https://physics.nist.gov/cuu/Constants/Table/allascii.txt','in'),
  REF(T2('γ هلیم','γ, helium'),d=>carnotGamma(d),1.66,'',T2('جدول نسبت گرمای ویژه (Wikipedia): هلیم ۱٫۶۶ در ۲۰°C','Heat capacity ratio table (Wikipedia): helium 1.66 at 20°C'),'https://en.wikipedia.org/wiki/Heat_capacity_ratio','in',T2('مدل گاز آرمانی تک‌اتمی γ=5/3 دارد.','The model is an ideal monatomic gas with γ=5/3.')),
  REF(T2('γ آرگون','γ, argon'),d=>carnotGamma(d),1.67,'',T2('جدول نسبت گرمای ویژه (Wikipedia): آرگون ۱٫۶۷۰ در ۲۰°C','Heat capacity ratio table (Wikipedia): argon 1.670 at 20°C'),'https://en.wikipedia.org/wiki/Heat_capacity_ratio','in')],
 ghost:0,
 cols:[col('T_h','T_h',S=>S.p.Th),col('T_c','T_c',S=>S.p.Tc),col('V₂/V₁','V₂/V₁',S=>S.p.r),col('η ٪','η %',S=>R2((1-S.p.Tc/S.p.Th)*100,1)),col('Q_h (J)','Q_h (J)',S=>Math.round(carnotQ(S.p))),col('Q_c (J)','Q_c (J)',S=>Math.round(8.314*S.p.Tc*Math.log(S.p.r))),col('W (J)','W (J)',S=>Math.round(carnotQ(S.p)-8.314*S.p.Tc*Math.log(S.p.r)))],
 steps:[
  [T2('T_h=500، T_c=300 و V₂/V₁=2 را ثبت کنید.','Record T_h=500, T_c=300 and V₂/V₁=2.'),r=>r.some(x=>x.p.Th===500&&x.p.Tc===300&&same(x.p.r,2,.01))],
  [T2('فقط T_h را 700 کنید و ثبت کنید.','Change only T_h to 700 and record.'),r=>r.some(x=>x.p.Th===700&&x.p.Tc===300&&same(x.p.r,2,.01)),
   PRE(T2('اگر T_h از 500 به 700 برسد، بازده نسبت به 40٪ چه می‌شود؟','If T_h rises from 500 to 700, what happens to the efficiency compared with 40%?'),[T2('بیشتر می‌شود','Rises'),T2('همان 40٪ می‌ماند','Stays 40%'),T2('کمتر می‌شود','Falls')],0,
    T2('η = 1 − 300/700 ≈ 57٪: هرچه اختلاف دما بزرگ‌تر، بازده بیشتر.','η = 1 − 300/700 ≈ 57%: the larger the temperature gap, the higher the efficiency.'))],
  [T2('T_h را 500 کنید، V₂/V₁ را 3 کنید و ثبت کنید.','Set T_h back to 500, set V₂/V₁ to 3 and record.'),r=>r.some(x=>x.p.Th===500&&x.p.Tc===300&&same(x.p.r,3,.01)),
   PRE(T2('با بزرگ‌تر شدن نسبت انبساط، η و کار خالص چه می‌شوند؟','As the expansion ratio grows, what happens to η and the net work?'),[T2('هر دو بیشتر می‌شوند','Both rise'),T2('η همان می‌ماند، کار بیشتر می‌شود','η stays, work rises'),T2('η کمتر، کار بیشتر','η falls, work rises')],1,
    T2('η فقط به T_h و T_c بستگی دارد؛ کار خالص با ln(V₂/V₁) بزرگ می‌شود.','η depends only on T_h and T_c; the net work grows with ln(V₂/V₁).'))],
  [T2('ردیف‌های V₂/V₁=2 و V₂/V₁=3 با T_h=500 را A و B کنید.','Mark the V₂/V₁=2 and V₂/V₁=3 rows with T_h=500 as A and B.'),(r,s)=>two(r,s,x=>x.p.Th===500&&x.p.Tc===300)&&ords(r,s,x=>x.p.r)==='2,3']],
 quiz:[
  Q(T2('بازده چرخه‌ی کارنو به چه چیزهایی بستگی دارد؟','What does the Carnot efficiency depend on?'),1,[
   [T2('نوع گاز و نسبت انبساط','The gas and the expansion ratio'),T2('این‌ها روی کار اثر می‌گذارند، ولی η = 1 − T_c/T_h آن‌ها را ندارد.','They affect the work, but η = 1 − T_c/T_h contains neither.')],
   [T2('فقط T_h و T_c','Only T_h and T_c'),T2('درست: η = 1 − T_c/T_h.','Right: η = 1 − T_c/T_h.')],
   [T2('فقط T_h','Only T_h'),T2('T_c هم در فرمول هست؛ با T_c بالاتر بازده کم می‌شود.','T_c is in the formula too; a higher T_c lowers the efficiency.')]]),
  Q(T2('با افزایش V₂/V₁ (دماها ثابت) کار خالص هر چرخه چه می‌شود؟','With a larger V₂/V₁ (temperatures fixed), the net work per cycle?'),0,[
   [T2('بیشتر می‌شود','Rises'),T2('درست: W = R(T_h − T_c)·ln(V₂/V₁).','Right: W = R(T_h − T_c)·ln(V₂/V₁).')],
   [T2('کمتر می‌شود','Falls'),T2('ln r با r بزرگ می‌شود و W هم همراهش.','ln r grows with r and W grows with it.')],
   [T2('ثابت می‌ماند','Stays the same'),T2('فقط η ثابت است؛ W ثابت نیست.','Only η is constant, not W.')]]),
  Q(T2('موتوری بین 600 K و 300 K کار می‌کند. بیشترین بازده ممکن چند است؟','An engine runs between 600 K and 300 K. What is the highest possible efficiency?'),1,[
   [T2('30٪','30%'),T2('1 − 300/600 برابر 0.5 است، نه 0.3.','1 − 300/600 equals 0.5, not 0.3.')],
   [T2('50٪','50%'),T2('درست: 1 − 300/600 = 0.5.','Right: 1 − 300/600 = 0.5.')],
   [T2('100٪','100%'),T2('100٪ فقط با T_c = 0 ممکن بود و آن دست‌نیافتنی است.','100% would need T_c = 0, which cannot be reached.')]],true)]},
lorentz:{
 cols:[col('B','B',S=>S.p.B),col('E','E',S=>S.p.E),col('v⊥','v⊥',S=>S.p.v),col('v∥','v∥',S=>S.p.vp),col('r=v⊥/B','r=v⊥/B',S=>R2(S.p.v/S.p.B,3)),col('T=2π/B','T=2π/B',S=>R2(kT(S.p),3)),col('رانش E/B','drift E/B',S=>R2(S.p.E/S.p.B,3)),col('گام مارپیچ','helix pitch',S=>R2(S.p.vp*kT(S.p),3))],
 steps:[
  [T2('B=1.2، E=0 و v⊥=2.5 را ثبت کنید.','Record B=1.2, E=0 and v⊥=2.5.'),r=>r.some(x=>same(x.p.B,1.2,.01)&&same(x.p.E,0,.01)&&same(x.p.v,2.5,.01))],
  [T2('فقط B را 2.4 کنید و ثبت کنید.','Change only B to 2.4 and record.'),r=>r.some(x=>same(x.p.B,2.4,.01)&&same(x.p.E,0,.01)&&same(x.p.v,2.5,.01)),
   PRE(T2('اگر B دو برابر شود، شعاع دایره چه می‌شود؟','If B doubles, what happens to the radius of the circle?'),[T2('دو برابر','Doubles'),T2('نصف','Halves'),T2('بی‌تغییر','Unchanged')],1,
    T2('r = v⊥/B: از 2.08 به 1.04 می‌رسد.','r = v⊥/B: it falls from 2.08 to 1.04.'))],
  [T2('B را 1.2 کنید، E را 0.6 کنید و ثبت کنید.','Set B back to 1.2, set E to 0.6 and record.'),r=>r.some(x=>same(x.p.B,1.2,.01)&&same(x.p.E,.6,.01)&&same(x.p.v,2.5,.01)),
   PRE(T2('با افزودن E، شعاع و دوره چه می‌شوند؟','With E added, what happens to the radius and the period?'),[T2('هر دو بیشتر می‌شوند','Both rise'),T2('هر دو همان می‌مانند و مرکز دایره رانش می‌کند','Both stay and the centre drifts'),T2('شعاع صفر می‌شود','The radius goes to zero')],1,
    T2('E مرکز دایره را با تندی E/B می‌برد؛ r = v⊥/B و T = 2π/B عوض نمی‌شوند.','E carries the centre along at E/B; r = v⊥/B and T = 2π/B do not change.'))],
  [T2('ردیف‌های E=0 و E=0.6 با B=1.2 را A و B کنید: کدام ستون‌ها فرق دارند؟','Mark the E=0 and E=0.6 rows with B=1.2 as A and B: which columns differ?'),(r,s)=>two(r,s,x=>same(x.p.B,1.2,.01)&&same(x.p.v,2.5,.01))&&ords(r,s,x=>x.p.E)==='0,0.6']],
 quiz:[
  Q(T2('دوره‌ی چرخش T به چه بستگی دارد؟','What does the rotation period T depend on?'),2,[
   [T2('به v⊥','On v⊥'),T2('وقتی v⊥ بیشتر می‌شود شعاع هم بزرگ می‌شود و دوره همان می‌ماند.','A larger v⊥ also gives a larger radius, so the period stays the same.')],
   [T2('به v⊥ و B','On v⊥ and B'),T2('v⊥ در T = 2π/B نیست.','v⊥ is not in T = 2π/B.')],
   [T2('فقط به B','Only on B'),T2('درست: T = 2π/B (با q/m = 1).','Right: T = 2π/B (with q/m = 1).')]]),
  Q(T2('رانش ناشی از E با چه تندی‌ای است؟','At what speed does the E-induced drift go?'),0,[
   [T2('E/B','E/B'),T2('درست: v_d = E/B و بر E و B عمود است.','Right: v_d = E/B and it is perpendicular to both E and B.')],
   [T2('E·B','E·B'),T2('E·B یکای تندی ندارد؛ رانش با B بزرگ‌تر کمتر می‌شود.','E·B is not a speed; the drift gets smaller as B grows.')],
   [T2('v⊥','v⊥'),T2('رانش به v⊥ بستگی ندارد.','The drift does not depend on v⊥.')]]),
  Q(T2('برای B=1.5 و v⊥=3 شعاع دایره چند است؟','For B=1.5 and v⊥=3, what is the radius of the circle?'),1,[
   [T2('1','1'),T2('r = v⊥/B = 3/1.5 = 2، نه 1.','r = v⊥/B = 3/1.5 = 2, not 1.')],
   [T2('2','2'),T2('درست: r = 3/1.5 = 2.','Right: r = 3/1.5 = 2.')],
   [T2('4.5','4.5'),T2('4.5 حاصل‌ضرب است؛ باید تقسیم کرد.','4.5 is the product; you divide.')]],true)]},
logistic:{ghost:0,
 cols:[col('r','r',S=>S.p.r),col('دوره','period',S=>S.per||T2('آشوب / بلند','chaos / long')),col('λ','λ',S=>R2(S.ly,3)),col('رفتار','regime',S=>S.ly>0?T2('آشوبناک','chaotic'):T2('منظم','regular'))],
 steps:[
  [T2('r=2.8 را ثبت کنید.','Record r=2.8.'),r=>r.some(x=>same(x.p.r,2.8,.001))],
  [T2('r را 3.2 کنید و ثبت کنید.','Set r to 3.2 and record.'),r=>r.some(x=>same(x.p.r,3.2,.001)),
   PRE(T2('در r=3.2 مدار به چند مقدار می‌رسد؟','At r=3.2, how many values does the orbit settle on?'),[T2('1','1'),T2('2','2'),T2('4','4')],1,
    T2('r بزرگ‌تر از 3 است و نقطه‌ی ثابت ناپایدار شده؛ مدار بین دو مقدار می‌رود (دوره 2).','r is above 3 and the fixed point has become unstable; the orbit alternates between two values (period 2).'))],
  [T2('r را 3.5 کنید و ثبت کنید.','Set r to 3.5 and record.'),r=>r.some(x=>same(x.p.r,3.5,.001)),
   PRE(T2('در r=3.5 دوره چند است؟','At r=3.5, what is the period?'),[T2('2','2'),T2('4','4'),T2('آشوب','Chaos')],1,
    T2('دوشاخگی بعدی (حدود r=3.449) دوره را به 4 رسانده است.','The next bifurcation (near r=3.449) has taken the period to 4.'))],
  [T2('r را 3.9 کنید و ثبت کنید.','Set r to 3.9 and record.'),r=>r.some(x=>same(x.p.r,3.9,.001))],
  [T2('ردیف‌های r=2.8 و r=3.9 را A و B کنید و علامت λ را بسنجید.','Mark the r=2.8 and r=3.9 rows as A and B and compare the sign of λ.'),(r,s)=>two(r,s,x=>true)&&ords(r,s,x=>x.p.r)==='2.8,3.9']],
 quiz:[
  Q(T2('λ منفی یعنی چه؟','What does a negative λ mean?'),1,[
   [T2('آشوب','Chaos'),T2('آشوب یعنی λ مثبت.','Chaos means a positive λ.')],
   [T2('مدار منظم؛ خطاهای کوچک کم می‌شوند','A regular orbit; small errors shrink'),T2('درست: فاصله‌ی دو مسیر نزدیک با نمای منفی کوچک می‌شود.','Right: the distance between two nearby paths shrinks at a negative exponent.')],
   [T2('مدار بی‌نهایت','An infinite orbit'),T2('λ درباره‌ی رشد خطا است، نه طول مدار.','λ describes error growth, not orbit length.')]]),
  Q(T2('از r=2.8 تا r=3.5 دوره چگونه عوض شد؟','From r=2.8 to r=3.5, how did the period change?'),0,[
   [T2('1 → 2 → 4','1 → 2 → 4'),T2('درست: هر دوشاخگی دوره را دو برابر می‌کند.','Right: each bifurcation doubles the period.')],
   [T2('1 → 3 → 5','1 → 3 → 5'),T2('دوره در این رشته دو برابر می‌شود، نه سه برابر.','In this cascade the period doubles, it does not triple.')],
   [T2('تغییری نکرد','It did not change'),T2('جدول دوره‌های متفاوتی نشان می‌دهد.','The table shows different periods.')]]),
  Q(T2('در r=3.83 (وسط ناحیه‌ی آشوب) چه می‌بینید؟ (با نمودار بسنجید)','At r=3.83 (inside the chaotic region), what do you see? (check against the chart)'),1,[
   [T2('آشوب کامل','Full chaos'),T2('در r=3.83 یک «پنجره‌ی نظم» هست و λ منفی است.','At r=3.83 there is an “ordered window” and λ is negative.')],
   [T2('دوره‌ی 3','Period 3'),T2('درست: پنجره‌ی دوره‌ی 3 درست همین‌جاست.','Right: the period-3 window sits exactly here.')],
   [T2('نقطه‌ی ثابت','A fixed point'),T2('نقطه‌ی ثابت پایدار فقط برای r کمتر از 3 است.','A stable fixed point exists only for r below 3.')]],true)]},
torque:{
 cols:[col('جسم','body',(S,d)=>T2(d.tools.SHAPE[S.p.shape].fa,d.tools.SHAPE[S.p.shape].en)),col('M','M',S=>S.p.M),col('R','R',S=>S.p.R),col('F','F',S=>S.p.F),col('r/R','r/R',S=>S.p.rr),col('I','I',(S,d)=>R2(d.tools.inertia(S.p.shape,S.p.M,S.p.R),3)),col('τ','τ',S=>R2(S.p.F*S.p.rr*S.p.R,3)),col('α','α',(S,d)=>R2(S.p.F*S.p.rr*S.p.R/d.tools.inertia(S.p.shape,S.p.M,S.p.R),3))],
 steps:[
  [T2('دیسک توپر با M=4، R=0.5، F=4 و r/R=1 را ثبت کنید.','Record a solid disk with M=4, R=0.5, F=4 and r/R=1.'),r=>r.some(x=>x.p.shape==='disk'&&same(x.p.M,4,.01)&&same(x.p.R,.5,.01)&&same(x.p.F,4,.01)&&same(x.p.rr,1,.01))],
  [T2('فقط جسم را «حلقه» کنید و ثبت کنید.','Change only the body to “Ring” and record.'),r=>r.some(x=>x.p.shape==='ring'&&same(x.p.M,4,.01)&&same(x.p.R,.5,.01)&&same(x.p.F,4,.01)&&same(x.p.rr,1,.01)),
   PRE(T2('با همان جرم و شعاع، شتاب زاویه‌ای حلقه نسبت به دیسک چه می‌شود؟','With the same mass and radius, what happens to the angular acceleration of the ring compared with the disk?'),[T2('نصف','Halves'),T2('همان','The same'),T2('دو برابر','Doubles')],0,
    T2('لختی حلقه MR² و لختی دیسک ½MR² است؛ τ برابر است، پس α حلقه نصف می‌شود.','The ring has I = MR² and the disk ½MR²; τ is equal, so the ring’s α is half.'))],
  [T2('جسم را حلقه نگه دارید، r/R را 0.5 کنید و ثبت کنید.','Keep the ring, set r/R to 0.5 and record.'),r=>r.some(x=>x.p.shape==='ring'&&same(x.p.rr,.5,.01)&&same(x.p.F,4,.01)),
   PRE(T2('اگر نیرو را به وسط شعاع ببریم، α چه می‌شود؟','If the force is moved to half the radius, what happens to α?'),[T2('نصف','Halves'),T2('همان','The same'),T2('دو برابر','Doubles')],0,
    T2('τ = r·F نصف می‌شود و I ثابت است، پس α هم نصف می‌شود.','τ = r·F halves while I is fixed, so α halves too.'))],
  [T2('ردیف‌های دیسک و حلقه (با r/R=1) را A و B کنید.','Mark the disk and ring rows (with r/R=1) as A and B.'),(r,s)=>two(r,s,x=>same(x.p.rr,1,.01))&&s.map(i=>r[i].p.shape).sort().join()==='disk,ring']],
 quiz:[
  Q(T2('با جرم و شعاع برابر کدام جسم بیشترین لختی دورانی را دارد؟','With equal mass and radius, which body has the largest moment of inertia?'),0,[
   [T2('حلقه','Ring'),T2('درست: همه‌ی جرم در فاصله‌ی R است و I = MR².','Right: all the mass is at distance R, so I = MR².')],
   [T2('دیسک توپر','Solid disk'),T2('دیسک جرم را نزدیک محور هم دارد و I = ½MR² کمتر است.','The disk also has mass near the axis, so I = ½MR² is smaller.')],
   [T2('کره‌ی توپر','Solid sphere'),T2('کره I = 0.4MR² دارد و از حلقه کمتر است.','The sphere has I = 0.4MR², less than the ring.')]]),
  Q(T2('گشتاور τ = r·F است. برای گشتاور بیشتر با همان F چه کنیم؟','Torque is τ = r·F. To get more torque with the same F, you should?'),1,[
   [T2('نیرو را نزدیک محور بزنیم','Push close to the axis'),T2('نزدیک محور r کوچک است و τ کم می‌شود.','Near the axis r is small and τ drops.')],
   [T2('نیرو را دورتر از محور بزنیم','Push farther from the axis'),T2('درست: r بزرگ‌تر یعنی τ بزرگ‌تر.','Right: a larger r means a larger τ.')],
   [T2('فرقی ندارد','It makes no difference'),T2('r مستقیماً در τ هست.','r appears directly in τ.')]]),
  Q(T2('کره‌ی توپر با M=4 و R=0.5 و F=4 و r/R=1 چه α دارد؟ (با جسم «کره» بسنجید)','What α does a solid sphere with M=4, R=0.5, F=4 and r/R=1 get? (check with the “Sphere” body)'),1,[
   [T2('4','4'),T2('4 مربوط به دیسک است؛ لختی کره 0.4MR² است.','4 belongs to the disk; the sphere has 0.4MR².')],
   [T2('5','5'),T2('درست: τ = 2 و I = 0.4×4×0.25 = 0.4، پس α = 5.','Right: τ = 2 and I = 0.4×4×0.25 = 0.4, so α = 5.')],
   [T2('10','10'),T2('این برای I = 0.2 بود؛ I کره 0.4 است.','That would need I = 0.2; the sphere’s I is 0.4.')]],true)]},
enzyme:{ghost:0,
 cols:[col('[S]','[S]',S=>S.p.S),col('Km','Km',S=>S.p.Km),col('مهارکننده','inhibitor',S=>INH[S.p.inh]),col('v/Vmax','v/Vmax',(S,d)=>R2(d.v(S,S.p.S),3)),col('Km ظاهری','apparent Km',S=>R2(apparent(S.p).km,2)),col('Vmax ظاهری','apparent Vmax',S=>R2(apparent(S.p).vmax,2))],
 steps:[
  [T2('[S]=2 (برابر Km)، بدون مهارکننده را ثبت کنید.','Record [S]=2 (equal to Km) with no inhibitor.'),r=>r.some(x=>same(x.p.S,2,.01)&&same(x.p.Km,2,.01)&&x.p.inh==='none'),
   PRE(T2('وقتی [S] برابر Km است، v چه کسری از Vmax است؟','When [S] equals Km, what fraction of Vmax is v?'),[T2('یک‌چهارم','A quarter'),T2('نصف','Half'),T2('همه','All')],1,
    T2('v = Vmax·[S]/(Km+[S]) = Vmax/2؛ تعریف Km همین است.','v = Vmax·[S]/(Km+[S]) = Vmax/2; that is the definition of Km.'))],
  [T2('[S] را 20 کنید و ثبت کنید.','Set [S] to 20 and record.'),r=>r.some(x=>same(x.p.S,20,.01)&&x.p.inh==='none')],
  [T2('[S]=20 بماند، مهارکننده را «رقابتی» (و [I]/Ki=2) کنید و ثبت کنید.','Keep [S]=20, set the inhibitor to “Competitive” (with [I]/Ki=2) and record.'),r=>r.some(x=>same(x.p.S,20,.01)&&x.p.inh==='comp'&&same(x.p.I,2,.01)),
   PRE(T2('با [S] زیاد، مهارکننده‌ی رقابتی v را چقدر پایین می‌آورد؟','At high [S], how far does a competitive inhibitor pull v down?'),[T2('تا حدود 0.3','To about 0.3'),T2('تا حدود 0.77','To about 0.77'),T2('اصلاً','Not at all')],1,
    T2('v = 20/(2×3 + 20) ≈ 0.77: سوبسترای زیاد بر مهارکننده غلبه می‌کند و Vmax ظاهری عوض نمی‌شود.','v = 20/(2×3 + 20) ≈ 0.77: plenty of substrate outcompetes the inhibitor, and the apparent Vmax is unchanged.'))],
  [T2('مهارکننده را «غیررقابتی» کنید، ثبت کنید و دو ردیف مهار شده را A و B کنید.','Set the inhibitor to “Non-competitive”, record, and mark the two inhibited rows as A and B.'),(r,s)=>two(r,s,x=>same(x.p.S,20,.01)&&x.p.inh!=='none')&&s.map(i=>r[i].p.inh).sort().join()==='comp,non']],
 quiz:[
  Q(T2('Km را چگونه می‌خوانیم؟','How do we read Km?'),1,[
   [T2('بیشینه‌ی سرعت','The maximum rate'),T2('بیشینه‌ی سرعت Vmax است، نه Km.','The maximum rate is Vmax, not Km.')],
   [T2('غلظت سوبسترایی که v=Vmax/2 می‌دهد','The substrate concentration giving v=Vmax/2'),T2('درست.','Right.')],
   [T2('غلظت آنزیم','The enzyme concentration'),T2('Km یک غلظت سوبسترا است.','Km is a substrate concentration.')]]),
  Q(T2('مهارکننده‌ی غیررقابتی کدام کمیت ظاهری را عوض می‌کند؟','Which apparent quantity does a non-competitive inhibitor change?'),0,[
   [T2('Vmax را کم می‌کند','It lowers Vmax'),T2('درست: v/Vmax اوج‌اش به 1/(1+[I]/Ki) می‌رسد و Km ظاهری ثابت می‌ماند.','Right: the peak falls to 1/(1+[I]/Ki) while the apparent Km stays.')],
   [T2('Km را زیاد می‌کند','It raises Km'),T2('این اثر مهارکننده‌ی رقابتی است.','That is the effect of a competitive inhibitor.')],
   [T2('هیچ‌کدام','Neither'),T2('جدول Vmax ظاهری را تغییر‌یافته نشان می‌دهد.','The table shows a changed apparent Vmax.')]]),
  Q(T2('برای Km=2 و [S]=6 بدون مهارکننده v/Vmax چند است؟ (با Km=2 بسنجید)','For Km=2 and [S]=6 with no inhibitor, what is v/Vmax? (check with Km=2)'),1,[
   [T2('0.6','0.6'),T2('6/(2+6) برابر 0.75 است.','6/(2+6) equals 0.75.')],
   [T2('0.75','0.75'),T2('درست: 6/(2+6) = 0.75.','Right: 6/(2+6) = 0.75.')],
   [T2('0.9','0.9'),T2('0.9 به [S]=18 می‌رسد.','0.9 needs [S]=18.')]],true)]},
galvanic:{ghost:0,
 refs:[
  REF(T2('E° Mg²⁺/Mg (V)','E° Mg²⁺/Mg (V)'),d=>d.tools.MET.Mg.E,-2.372,'V',T2('OpenStax Chemistry: Atoms First، پیوست L: −2.372 V. مدل مقدار گردشده را به‌کار می‌برد.','OpenStax Chemistry: Atoms First, Appendix L: −2.372 V. The model uses a rounded value.'),'https://openstax.org/books/chemistry-atoms-first/pages/l-standard-electrode-half-cell-potentials','in'),
  REF(T2('E° Zn²⁺/Zn (V)','E° Zn²⁺/Zn (V)'),d=>d.tools.MET.Zn.E,-0.7618,'V',T2('OpenStax Chemistry: Atoms First، پیوست L: −0.7618 V. مدل مقدار گردشده را به‌کار می‌برد.','OpenStax Chemistry: Atoms First, Appendix L: −0.7618 V. The model uses a rounded value.'),'https://openstax.org/books/chemistry-atoms-first/pages/l-standard-electrode-half-cell-potentials','in'),
  REF(T2('E° Fe²⁺/Fe (V)','E° Fe²⁺/Fe (V)'),d=>d.tools.MET.Fe.E,-0.447,'V',T2('OpenStax Chemistry: Atoms First، پیوست L: −0.447 V. مدل مقدار گردشده را به‌کار می‌برد.','OpenStax Chemistry: Atoms First, Appendix L: −0.447 V. The model uses a rounded value.'),'https://openstax.org/books/chemistry-atoms-first/pages/l-standard-electrode-half-cell-potentials','in'),
  REF(T2('E° Ni²⁺/Ni (V)','E° Ni²⁺/Ni (V)'),d=>d.tools.MET.Ni.E,-0.257,'V',T2('OpenStax Chemistry: Atoms First، پیوست L: −0.257 V. مدل −۰٫۲۵ را به‌کار می‌برد؛ جدول‌های مختلف برای Ni از −۰٫۲۳ تا −۰٫۲۸ می‌دهند.','OpenStax Chemistry: Atoms First, Appendix L: −0.257 V. The model uses −0.25; tables list Ni anywhere from −0.23 to −0.28.'),'https://openstax.org/books/chemistry-atoms-first/pages/l-standard-electrode-half-cell-potentials','in'),
  REF(T2('E° Cu²⁺/Cu (V)','E° Cu²⁺/Cu (V)'),d=>d.tools.MET.Cu.E,0.34,'V',T2('OpenStax Chemistry: Atoms First، پیوست L: 0.34 V. مدل مقدار گردشده را به‌کار می‌برد.','OpenStax Chemistry: Atoms First, Appendix L: 0.34 V. The model uses a rounded value.'),'https://openstax.org/books/chemistry-atoms-first/pages/l-standard-electrode-half-cell-potentials','in'),
  REF(T2('E° Ag⁺/Ag (V)','E° Ag⁺/Ag (V)'),d=>d.tools.MET.Ag.E,0.7996,'V',T2('OpenStax Chemistry: Atoms First، پیوست L: 0.7996 V. مدل مقدار گردشده را به‌کار می‌برد.','OpenStax Chemistry: Atoms First, Appendix L: 0.7996 V. The model uses a rounded value.'),'https://openstax.org/books/chemistry-atoms-first/pages/l-standard-electrode-half-cell-potentials','in')],
 cols:[col('چپ','left',S=>S.p.a),col('[چپ] M','[left] M',S=>S.p.ca),col('راست','right',S=>S.p.b),col('[راست] M','[right] M',S=>S.p.cb),col('E° (V)','E° (V)',S=>R2(S.c.E0,2)),col('E (V)','E (V)',S=>R2(S.c.E,3)),col('آند','anode',S=>S.c.an)],
 steps:[
  [T2('Zn در چپ و Cu در راست، هر دو 1 M را ثبت کنید.','Record Zn on the left and Cu on the right, both 1 M.'),r=>r.some(x=>x.p.a==='Zn'&&x.p.b==='Cu'&&same(x.p.ca,1,.001)&&same(x.p.cb,1,.001)),
   PRE(T2('E پیل Zn–Cu در شرایط استاندارد (1 M) چند ولت است؟','What is E of the Zn–Cu cell under standard conditions (1 M)?'),[T2('0.34','0.34'),T2('1.10','1.10'),T2('0.76','0.76')],1,
    T2('E° = 0.34 − (−0.76) = 1.10 V؛ در 1 M و Q=1 همین مقدار است.','E° = 0.34 − (−0.76) = 1.10 V; at 1 M and Q=1 that is the value.'))],
  [T2('غلظت Cu²⁺ (سمت راست) را 0.01 M کنید و ثبت کنید.','Set the Cu²⁺ concentration (right) to 0.01 M and record.'),r=>r.some(x=>x.p.a==='Zn'&&x.p.b==='Cu'&&same(x.p.ca,1,.001)&&same(x.p.cb,.01,.0005)),
   PRE(T2('اگر غلظت Cu²⁺ صد برابر کمتر شود، E چه می‌شود؟','If the Cu²⁺ concentration drops a hundredfold, what happens to E?'),[T2('تقریباً 0.06 V کم می‌شود','Falls by about 0.06 V'),T2('نصف می‌شود','Halves'),T2('بی‌تغییر می‌ماند','Stays the same')],0,
    T2('E = E° − (0.0592/2)·log(Q) با Q=100 برابر 1.10 − 0.059 ≈ 1.04 V است.','E = E° − (0.0592/2)·log(Q) with Q=100 gives 1.10 − 0.059 ≈ 1.04 V.'))],
  [T2('غلظت‌ها را 1 M برگردانید، الکترود چپ را Mg کنید و ثبت کنید.','Set both concentrations back to 1 M, change the left electrode to Mg and record.'),r=>r.some(x=>x.p.a==='Mg'&&x.p.b==='Cu'&&same(x.p.ca,1,.001)&&same(x.p.cb,1,.001))],
  [T2('ردیف‌های Zn–Cu و Mg–Cu (هر دو 1 M) را A و B کنید.','Mark the Zn–Cu and Mg–Cu rows (both 1 M) as A and B.'),(r,s)=>two(r,s,x=>x.p.b==='Cu'&&same(x.p.ca,1,.001)&&same(x.p.cb,1,.001))&&s.map(i=>r[i].p.a).sort().join()==='Mg,Zn']],
 quiz:[
  Q(T2('در پیل Zn–Cu آند کدام فلز است؟','In the Zn–Cu cell, which metal is the anode?'),0,[
   [T2('Zn (اکسایش)','Zn (oxidation)'),T2('درست: Zn پتانسیل کاهش کمتری دارد و اکسید می‌شود.','Right: Zn has the lower reduction potential and is oxidised.')],
   [T2('Cu (اکسایش)','Cu (oxidation)'),T2('Cu پتانسیل بیشتر دارد و کاهش می‌یابد؛ کاتد است.','Cu has the higher potential and is reduced; it is the cathode.')],
   [T2('هر دو','Both'),T2('در هر پیل یک آند و یک کاتد داریم.','A cell has one anode and one cathode.')]]),
  Q(T2('وقتی Q=1 است E چه نسبتی با E° دارد؟','When Q=1, how is E related to E°?'),1,[
   [T2('E بزرگ‌تر است','E is larger'),T2('در E = E° − (RT/nF)·ln Q وقتی Q=1 جمله‌ی دوم صفر است.','In E = E° − (RT/nF)·ln Q the second term is zero when Q=1.')],
   [T2('E = E°','E = E°'),T2('درست: ln 1 = 0.','Right: ln 1 = 0.')],
   [T2('E صفر است','E is zero'),T2('E با تعادل (Q=K) صفر می‌شود، نه Q=1.','E is zero at equilibrium (Q=K), not at Q=1.')]]),
  Q(T2('برای پیل Fe–Cu (1 M) E° چند است؟ (با جدول بسنجید)','What is E° for an Fe–Cu cell (1 M)? (check with the table)'),1,[
   [T2('0.34','0.34'),T2('این پتانسیل Cu به‌تنهایی است.','That is the potential of Cu alone.')],
   [T2('0.78','0.78'),T2('درست: 0.34 − (−0.44) = 0.78.','Right: 0.34 − (−0.44) = 0.78.')],
   [T2('0.10','0.10'),T2('باید دو پتانسیل را از هم کم کرد: 0.34 − (−0.44).','You subtract the two potentials: 0.34 − (−0.44).')]],true)]},
stars:{ghost:0,
 refs:[
  REF(T2('T مؤثر خورشید (K)','Sun effective temperature (K)'),d=>d.tools.star(1).T,5772,'K',T2('قطع‌نامه‌ی B3 اتحادیه‌ی بین‌المللی نجوم (۲۰۱۵): دمای مؤثر اسمی خورشید ۵۷۷۲ K. مدل همین مقدار را برای M=1 کالیبره می‌کند.','IAU 2015 Resolution B3: nominal solar effective temperature 5772 K. The model is calibrated to this value at M = 1.'),'https://www.iau.org/common/Uploaded%20files/IAUGA2015-Resolution-B3-recommended-nominal-conversion.pdf','in'),
  REF(T2('درخشندگی شباهنگ A (L☉)','Sirius A luminosity (L☉)'),d=>d.tools.star(2.063).L,25.4,'L☉',T2('Liebert و همکاران ۲۰۰۵ (arXiv:astro-ph/0507523): L = 25.4 ± 1.3 L☉ برای شباهنگ A؛ جرم ۲٫۰۶۳ M☉ از Bond و همکاران ۲۰۱۷ (arXiv:1703.10625). مدل رابطه‌ی جرم–درخشندگی قطعه‌ای ساده است و شباهنگ A کمی تکامل‌یافته است.','Liebert et al. 2005 (arXiv:astro-ph/0507523): L = 25.4 ± 1.3 L☉ for Sirius A; mass 2.063 M☉ from Bond et al. 2017 (arXiv:1703.10625). The model uses a simple piecewise mass–luminosity relation, and Sirius A is slightly evolved.'),'https://arxiv.org/abs/astro-ph/0507523','out'),
  REF(T2('شعاع شباهنگ A (R☉)','Sirius A radius (R☉)'),d=>d.tools.star(2.063).R,1.711,'R☉',T2('Kervella و همکاران ۲۰۰۳ (به نقل Liebert و همکاران ۲۰۰۵، arXiv:astro-ph/0507523): R = 1.711 ± 0.013 R☉ از تداخل‌سنجی. جرم ورودی ۲٫۰۶۳ M☉ (Bond و همکاران ۲۰۱۷).','Kervella et al. 2003 (as quoted by Liebert et al. 2005, arXiv:astro-ph/0507523): R = 1.711 ± 0.013 R☉ from interferometry. Input mass 2.063 M☉ (Bond et al. 2017).'),'https://arxiv.org/abs/astro-ph/0507523','out')],
 cols:[col('M (M☉)','M (M☉)',S=>SG(10**S.p.lm)),col('مرحله','stage',S=>STAGE[S.p.st]),col('T (K)','T (K)',(S,d)=>Math.round(d.tools.star(10**S.p.lm).T)),col('L (L☉)','L (L☉)',(S,d)=>SG(d.tools.star(10**S.p.lm).L)),col('عمر (Gyr)','life (Gyr)',(S,d)=>SG(d.tools.star(10**S.p.lm).life/1e9)),col('سرانجام','fate',(S,d)=>d.tools.fate(10**S.p.lm))],
 steps:[
  [T2('جرم 1 (لگاریتم 0) در رشته‌ی اصلی را ثبت کنید.','Record mass 1 (log 0) on the main sequence.'),r=>r.some(x=>same(x.p.lm,0,.01)&&x.p.st==='ms')],
  [T2('لگاریتم جرم را 1 کنید (ده برابر خورشید) و ثبت کنید.','Set the log-mass to 1 (ten solar masses) and record.'),r=>r.some(x=>same(x.p.lm,1,.01)&&x.p.st==='ms'),
   PRE(T2('ستاره‌ای با جرم 10 برابر خورشید در رشته‌ی اصلی چقدر می‌ماند؟','How long does a star of ten solar masses stay on the main sequence?'),[T2('حدود ده برابر خورشید','About ten times the Sun'),T2('حدود همان 10 میلیارد سال','About the same 10 billion years'),T2('بسیار کوتاه‌تر، حدود 20 میلیون سال','Far shorter, about 20 million years')],2,
    T2('در مدل L ≈ 4400 L☉ می‌شود و سوخت 10 برابر است؛ عمر ≈ 10¹⁰·10/4400 ≈ 2×10⁷ سال.','In the model L ≈ 4400 L☉ with ten times the fuel; life ≈ 10¹⁰·10/4400 ≈ 2×10⁷ years.'))],
  [T2('لگاریتم جرم را −0.5 کنید (حدود 0.3 خورشید) و ثبت کنید.','Set the log-mass to −0.5 (about 0.3 solar masses) and record.'),r=>r.some(x=>same(x.p.lm,-.5,.01)&&x.p.st==='ms'),
   PRE(T2('عمر ستاره‌ی کم‌جرم نسبت به خورشید چه می‌شود؟','How does the lifetime of the low-mass star compare with the Sun’s?'),[T2('کوتاه‌تر','Shorter'),T2('بسیار طولانی‌تر','Far longer'),T2('همان','The same')],1,
    T2('L بسیار کم است و سوخت نسبتاً کم؛ عمر در مدل ≈ 190 میلیارد سال است.','L is tiny while the fuel is only moderately smaller; the model gives a life of about 190 billion years.'))],
  [T2('ردیف‌های جرم 1 و جرم 10 را A و B کنید.','Mark the mass 1 and mass 10 rows as A and B.'),(r,s)=>two(r,s,x=>x.p.st==='ms')&&ords(r,s,x=>x.p.lm)==='0,1']],
 quiz:[
  Q(T2('کدام ستاره عمر بیشتری در رشته‌ی اصلی دارد؟','Which star lives longer on the main sequence?'),1,[
   [T2('پرجرم','The massive one'),T2('پرجرم‌ها سوخت را بسیار سریع‌تر می‌سوزانند.','Massive stars burn their fuel far faster.')],
   [T2('کم‌جرم','The low-mass one'),T2('درست: درخشندگی‌اش بسیار کمتر است و سوخت را آهسته می‌سوزاند.','Right: its luminosity is much lower and it burns fuel slowly.')],
   [T2('هر دو یکسان','Both the same'),T2('عمر به نسبت M/L بستگی دارد و بین ستاره‌ها بسیار فرق می‌کند.','Lifetime depends on M/L, which varies widely between stars.')]]),
  Q(T2('برای ستاره‌های بالای 2 جرم خورشیدی در مدل L ∝ M^3.5 است. جرم دو برابر شود L چند برابر می‌شود؟','For stars above 2 solar masses the model has L ∝ M^3.5. If the mass doubles, L is multiplied by?'),2,[
   [T2('2','2'),T2('توان 3.5 است، نه 1.','The exponent is 3.5, not 1.')],
   [T2('4','4'),T2('4 مربوط به توان 2 است.','4 would be an exponent of 2.')],
   [T2('حدود 11','About 11'),T2('درست: 2^3.5 ≈ 11.3.','Right: 2^3.5 ≈ 11.3.')]]),
  Q(T2('ستاره‌ی 10 جرم خورشیدی در مدل عمرش چند برابر کوتاه‌تر از خورشید است؟ (با جدول بسنجید)','In the model, how many times shorter is the life of a 10 solar-mass star than the Sun’s? (check with the table)'),1,[
   [T2('حدود 10 برابر','About 10 times'),T2('عمر 10 میلیارد سال در برابر حدود 0.02 میلیارد است؛ فرق خیلی بیشتر از 10 برابر است.','10 billion years against about 0.02 billion: far more than a factor of 10.')],
   [T2('حدود 400 برابر','About 400 times'),T2('درست: 10 / 0.0226 ≈ 440.','Right: 10 / 0.0226 ≈ 440.')],
   [T2('برابر','The same'),T2('جدول دو عمر بسیار متفاوت نشان می‌دهد.','The table shows two very different lifetimes.')]],true)]},
matrix:{
 cols:[col('نمونه','preset',S=>PRESET[S.p.pre]),col('a b / c d','a b / c d',S=>[S.p.a,S.p.b,S.p.c,S.p.d].join(' ')),col('det','det',(S,d)=>R2(d.tools.eig(S.p.a,S.p.b,S.p.c,S.p.d).det,2)),col('tr','tr',(S,d)=>R2(d.tools.eig(S.p.a,S.p.b,S.p.c,S.p.d).tr,2)),col('λ','λ',(S,d)=>{const e=d.tools.eig(S.p.a,S.p.b,S.p.c,S.p.d);return e.val?e.val.map(v=>R2(v,2)).join(' , '):R2(e.re,2)+' ± '+R2(e.im,2)+' i'})],
 steps:[
  [T2('نمونه‌ی «برش» را ثبت کنید.','Record the “Shear” preset.'),r=>r.some(x=>x.p.pre==='shear'),
   PRE(T2('برش مساحت را چند برابر می‌کند (det)؟','By what factor does the shear scale area (det)?'),[T2('0','0'),T2('1','1'),T2('2','2')],1,
    T2('det = 1·1 − 1·0 = 1: شکل کج می‌شود ولی مساحت حفظ می‌شود.','det = 1·1 − 1·0 = 1: the shape slants but its area is kept.'))],
  [T2('نمونه‌ی «دوران ۹۰°» را ثبت کنید.','Record the “Rotate 90°” preset.'),r=>r.some(x=>x.p.pre==='rot'),
   PRE(T2('دوران ۹۰° هیچ بردار حقیقی‌ای را روی خودش (در راستا) نمی‌نگارد. λ چه شکلی است؟','A 90° rotation leaves no real direction unchanged. What form does λ take?'),[T2('دو عدد حقیقی','Two real numbers'),T2('عدد مختلط ±i','Complex ±i'),T2('هر دو صفر','Both zero')],1,
    T2('معادله‌ی λ² + 1 = 0 جواب حقیقی ندارد؛ λ = ±i.','λ² + 1 = 0 has no real root; λ = ±i.'))],
  [T2('نمونه‌ی «تصویر» را ثبت کنید.','Record the “Projection” preset.'),r=>r.some(x=>x.p.pre==='proj')],
  [T2('ردیف‌های «برش» و «تصویر» را A و B کنید و det را بسنجید.','Mark the “Shear” and “Projection” rows as A and B and compare det.'),(r,s)=>two(r,s,x=>true)&&s.map(i=>r[i].p.pre).sort().join()==='proj,shear']],
 quiz:[
  Q(T2('det = 0 چه معنایی دارد؟','What does det = 0 mean?'),1,[
   [T2('دوران خالص','A pure rotation'),T2('دوران det = 1 دارد.','A rotation has det = 1.')],
   [T2('صفحه روی یک خط می‌خوابد و مساحت صفر می‌شود','The plane collapses onto a line and area becomes zero'),T2('درست: تبدیل وارون‌ناپذیر است، مثل تصویر.','Right: the map is not invertible, like a projection.')],
   [T2('مساحت دو برابر می‌شود','Area doubles'),T2('دو برابر شدن یعنی det = 2.','Doubling means det = 2.')]]),
  Q(T2('بازتاب (a=1, d=−1) چه det دارد؟','What is det for the reflection (a=1, d=−1)?'),0,[
   [T2('−1: مساحت حفظ و جهت وارونه','−1: area kept, orientation flipped'),T2('درست: det = 1·(−1) − 0 = −1.','Right: det = 1·(−1) − 0 = −1.')],
   [T2('+1','+1'),T2('علامت منفی نشان‌دهنده‌ی وارونه شدن جهت است.','The minus sign signals the flipped orientation.')],
   [T2('0','0'),T2('بازتاب وارون‌پذیر است و det آن صفر نیست.','A reflection is invertible, so its det is not zero.')]]),
  Q(T2('ماتریس قطری با a=2 و d=3 مساحت را چند برابر می‌کند؟ (با a=2، b=0، c=0، d=3 بسنجید)','By what factor does the diagonal matrix with a=2 and d=3 scale area? (check with a=2, b=0, c=0, d=3)'),2,[
   [T2('5','5'),T2('5 مجموع قطر (tr) است؛ مساحت با det می‌آید.','5 is the trace; area follows the determinant.')],
   [T2('1.5','1.5'),T2('این نسبت 3/2 است، نه ضرب.','That is the ratio 3/2, not the product.')],
   [T2('6','6'),T2('درست: det = 2·3 = 6.','Right: det = 2·3 = 6.')]],true)]},
capacitor:{
 refs:[
  REF(T2('ε₀ (F/m)','ε₀ (F/m)'),d=>d.tools.EPS0,8.8541878188e-12,'F/m',T2('NIST/CODATA 2022 (SP 959)، ثابت الکتریکی خلأ ε₀ = 8.854 187 8188(14)×10⁻¹² F/m. مدل مقدار CODATA 2018 یعنی 8.854 187 8128×10⁻¹² را دارد؛ اختلاف نسبی ≈ 7×10⁻¹⁰ و برای هر کار آموزشی ناچیز است.','NIST/CODATA 2022 (SP 959), vacuum electric permittivity ε₀ = 8.854 187 8188(14)×10⁻¹² F/m. The model holds the CODATA 2018 value 8.854 187 8128×10⁻¹²; the relative gap is ≈ 7×10⁻¹⁰, negligible for any teaching use.'),'https://physics.nist.gov/cuu/Constants/Table/allascii.txt','in')],
 cols:[col('باتری','battery',S=>S.p.mode==='on'?T2('وصل','on'):T2('جدا','off')),col('d (mm)','d (mm)',S=>S.p.d),col('κ','κ',S=>S.p.k),col('C (pF)','C (pF)',(S,d)=>R2(d.state(S).C*1e12,1)),col('V (V)','V (V)',(S,d)=>R2(d.state(S).V,2)),col('Q (nC)','Q (nC)',(S,d)=>R2(d.state(S).Q*1e9,3)),col('U (nJ)','U (nJ)',(S,d)=>R2(d.state(S).U*1e9,2))],
 steps:[
  [T2('باتری وصل، فاصله‌ی 4 mm و κ=1 را ثبت کنید.','Record battery connected, gap 4 mm and κ=1.'),r=>r.some(x=>x.p.mode==='on'&&same(x.p.d,4,.01)&&same(x.p.k,1,.01)),
   PRE(T2('با باتری وصل، فاصله نصف می‌شود. بار Q چه می‌شود؟','With the battery connected, the gap is halved. What happens to the charge Q?'),[T2('نصف','Halves'),T2('همان','The same'),T2('دو برابر','Doubles')],2,
    T2('V را باتری ثابت نگه می‌دارد؛ C دو برابر می‌شود و Q = CV هم دو برابر.','The battery holds V fixed; C doubles and so does Q = CV.'))],
  [T2('فاصله را 2 mm کنید و ثبت کنید.','Set the gap to 2 mm and record.'),r=>r.some(x=>x.p.mode==='on'&&same(x.p.d,2,.01)&&same(x.p.k,1,.01))],
  [T2('باتری را «جدا» کنید (بار می‌ماند)، فاصله را 4 mm کنید و ثبت کنید.','Disconnect the battery (the charge stays), set the gap to 4 mm and record.'),r=>r.some(x=>x.p.mode==='off'&&same(x.p.d,4,.01)&&same(x.p.k,1,.01)),
   PRE(T2('باتری جدا و فاصله از 2 به 4 mm: ولتاژ صفحه‌ها چه می‌شود؟','Battery disconnected and the gap grows from 2 to 4 mm: what happens to the plate voltage?'),[T2('نصف','Halves'),T2('همان','The same'),T2('دو برابر','Doubles')],2,
    T2('Q ثابت است و C نصف می‌شود؛ V = Q/C دو برابر می‌شود (و انرژی هم، چون کار خارجی برای جدا کردن صفحه‌ها صرف شده).','Q is fixed and C halves, so V = Q/C doubles (and so does the energy, since work was done pulling the plates apart).'))],
  [T2('ردیف باتری وصل با 2 mm و ردیف باتری جدا با 4 mm را A و B کنید.','Mark the connected 2 mm row and the disconnected 4 mm row as A and B.'),(r,s)=>two(r,s,x=>same(x.p.k,1,.01))&&s.map(i=>r[i].p.mode+r[i].p.d).sort().join()==='off4,on2']],
 quiz:[
  Q(T2('ظرفیت C به چه چیزهایی بستگی دارد؟','What does the capacitance C depend on?'),2,[
   [T2('به V و Q','On V and Q'),T2('C ویژگی هندسه و ماده است و با V و Q عوض نمی‌شود.','C is a property of geometry and material and does not change with V and Q.')],
   [T2('فقط به مساحت','Only on the area'),T2('فاصله و κ هم در فرمول هستند.','The gap and κ are in the formula too.')],
   [T2('به κ، مساحت و فاصله (C = κε₀A/d)','On κ, area and gap (C = κε₀A/d)'),T2('درست.','Right.')]]),
  Q(T2('باتری وصل است و دی‌الکتریک κ=2 می‌گذاریم. بار Q چه می‌شود؟','The battery is connected and we insert a dielectric with κ=2. What happens to Q?'),1,[
   [T2('نصف','Halves'),T2('V ثابت است و C دو برابر شده، پس Q کمتر نمی‌شود.','V is fixed and C has doubled, so Q does not fall.')],
   [T2('دو برابر','Doubles'),T2('درست: Q = CV با C دو برابر و V ثابت.','Right: Q = CV with C doubled and V fixed.')],
   [T2('همان','The same'),T2('Q = CV و C عوض شده است.','Q = CV and C has changed.')]]),
  Q(T2('باتری جدا و κ از 1 به 2 می‌رسد. ولتاژ V چه می‌شود؟ (با «جدا» و κ=2 بسنجید)','Battery disconnected and κ goes from 1 to 2. What happens to V? (check with “Disconnected” and κ=2)'),0,[
   [T2('نصف','Halves'),T2('درست: Q ثابت و C دو برابر، پس V = Q/C نصف.','Right: Q fixed and C doubled, so V = Q/C halves.')],
   [T2('دو برابر','Doubles'),T2('این وقتی است که C نصف شود.','That happens when C halves.')],
   [T2('همان','The same'),T2('با Q ثابت، V با C وارونه است.','With Q fixed, V is inversely proportional to C.')]],true)]},
solar:{
 refs:[
  REF(T2('دوره‌ی مداری تیر (روز)','Orbital period, Mercury (days)'),d=>d.tools.periodDays(d.tools.PL8[0][3]),88.0,'d',T2('NASA Planetary Fact Sheet (Metric)، دوره‌ی مداری: 88.0 روز (گردشده). مدل T=۳۶۵٫۲۵·a^1.5 را از نیم‌قطر بزرگ مداری خودش (عناصر J2000) می‌سازد؛ مقدار NASA میانگین‌گیری‌شده و گرد است.','NASA Planetary Fact Sheet (Metric), orbital period: 88.0 days (rounded). The model builds T = 365.25·a^1.5 from its own semi-major axis (J2000 elements); the NASA value is averaged and rounded.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out'),
  REF(T2('دوره‌ی مداری ناهید (روز)','Orbital period, Venus (days)'),d=>d.tools.periodDays(d.tools.PL8[1][3]),224.7,'d',T2('NASA Planetary Fact Sheet (Metric)، دوره‌ی مداری: 224.7 روز (گردشده). مدل T=۳۶۵٫۲۵·a^1.5 را از نیم‌قطر بزرگ مداری خودش (عناصر J2000) می‌سازد؛ مقدار NASA میانگین‌گیری‌شده و گرد است.','NASA Planetary Fact Sheet (Metric), orbital period: 224.7 days (rounded). The model builds T = 365.25·a^1.5 from its own semi-major axis (J2000 elements); the NASA value is averaged and rounded.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out'),
  REF(T2('دوره‌ی مداری زمین (روز)','Orbital period, Earth (days)'),d=>d.tools.periodDays(d.tools.PL8[2][3]),365.2,'d',T2('NASA Planetary Fact Sheet (Metric)، دوره‌ی مداری: 365.2 روز (گردشده). مدل T=۳۶۵٫۲۵·a^1.5 را از نیم‌قطر بزرگ مداری خودش (عناصر J2000) می‌سازد؛ مقدار NASA میانگین‌گیری‌شده و گرد است.','NASA Planetary Fact Sheet (Metric), orbital period: 365.2 days (rounded). The model builds T = 365.25·a^1.5 from its own semi-major axis (J2000 elements); the NASA value is averaged and rounded.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out'),
  REF(T2('دوره‌ی مداری بهرام (روز)','Orbital period, Mars (days)'),d=>d.tools.periodDays(d.tools.PL8[3][3]),687.0,'d',T2('NASA Planetary Fact Sheet (Metric)، دوره‌ی مداری: 687.0 روز (گردشده). مدل T=۳۶۵٫۲۵·a^1.5 را از نیم‌قطر بزرگ مداری خودش (عناصر J2000) می‌سازد؛ مقدار NASA میانگین‌گیری‌شده و گرد است.','NASA Planetary Fact Sheet (Metric), orbital period: 687.0 days (rounded). The model builds T = 365.25·a^1.5 from its own semi-major axis (J2000 elements); the NASA value is averaged and rounded.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out'),
  REF(T2('دوره‌ی مداری برجیس (روز)','Orbital period, Jupiter (days)'),d=>d.tools.periodDays(d.tools.PL8[4][3]),4331,'d',T2('NASA Planetary Fact Sheet (Metric)، دوره‌ی مداری: 4331 روز (گردشده). مدل T=۳۶۵٫۲۵·a^1.5 را از نیم‌قطر بزرگ مداری خودش (عناصر J2000) می‌سازد؛ مقدار NASA میانگین‌گیری‌شده و گرد است.','NASA Planetary Fact Sheet (Metric), orbital period: 4331 days (rounded). The model builds T = 365.25·a^1.5 from its own semi-major axis (J2000 elements); the NASA value is averaged and rounded.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out'),
  REF(T2('دوره‌ی مداری کیوان (روز)','Orbital period, Saturn (days)'),d=>d.tools.periodDays(d.tools.PL8[5][3]),10747,'d',T2('NASA Planetary Fact Sheet (Metric)، دوره‌ی مداری: 10747 روز (گردشده). مدل T=۳۶۵٫۲۵·a^1.5 را از نیم‌قطر بزرگ مداری خودش (عناصر J2000) می‌سازد؛ مقدار NASA میانگین‌گیری‌شده و گرد است.','NASA Planetary Fact Sheet (Metric), orbital period: 10747 days (rounded). The model builds T = 365.25·a^1.5 from its own semi-major axis (J2000 elements); the NASA value is averaged and rounded.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out'),
  REF(T2('دوره‌ی مداری اورانوس (روز)','Orbital period, Uranus (days)'),d=>d.tools.periodDays(d.tools.PL8[6][3]),30589,'d',T2('NASA Planetary Fact Sheet (Metric)، دوره‌ی مداری: 30589 روز (گردشده). مدل T=۳۶۵٫۲۵·a^1.5 را از نیم‌قطر بزرگ مداری خودش (عناصر J2000) می‌سازد؛ مقدار NASA میانگین‌گیری‌شده و گرد است.','NASA Planetary Fact Sheet (Metric), orbital period: 30589 days (rounded). The model builds T = 365.25·a^1.5 from its own semi-major axis (J2000 elements); the NASA value is averaged and rounded.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out'),
  REF(T2('دوره‌ی مداری نپتون (روز)','Orbital period, Neptune (days)'),d=>d.tools.periodDays(d.tools.PL8[7][3]),59800,'d',T2('NASA Planetary Fact Sheet (Metric)، دوره‌ی مداری: 59800 روز (گردشده). مدل T=۳۶۵٫۲۵·a^1.5 را از نیم‌قطر بزرگ مداری خودش (عناصر J2000) می‌سازد؛ مقدار NASA میانگین‌گیری‌شده و گرد است.','NASA Planetary Fact Sheet (Metric), orbital period: 59800 days (rounded). The model builds T = 365.25·a^1.5 from its own semi-major axis (J2000 elements); the NASA value is averaged and rounded.'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/index.html','out')],
 cols:[col('سیاره','planet',(S,d)=>{const p=d.tools.PL8.find(q=>q[0]===S.p.sel);return T2(p[1],p[2])}),col('a (AU)','a (AU)',(S,d)=>d.tools.PL8.find(q=>q[0]===S.p.sel)[3]),col('T (سال)','T (yr)',(S,d)=>SG(d.tools.periodDays(d.tools.PL8.find(q=>q[0]===S.p.sel)[3])/365.25)),col('T²/a³','T²/a³',(S,d)=>{const a=d.tools.PL8.find(q=>q[0]===S.p.sel)[3],T=d.tools.periodDays(a)/365.25;return R2(T*T/a**3,3)})],
 steps:[
  [T2('«زمین» را ثبت کنید.','Record “Earth”.'),r=>r.some(x=>x.p.sel==='earth')],
  [T2('«بهرام (مریخ)» را ثبت کنید.','Record “Mars”.'),r=>r.some(x=>x.p.sel==='mars'),
   PRE(T2('مریخ در 1.52 AU است. سال آن تقریباً چند سال زمینی است؟','Mars is at 1.52 AU. About how many Earth years is its year?'),[T2('حدود 1.5','About 1.5'),T2('حدود 1.9','About 1.9'),T2('حدود 2.3','About 2.3')],1,
    T2('T = a^1.5 = 1.52^1.5 ≈ 1.88 سال؛ با دوره‌ی واقعی مریخ هم می‌خواند.','T = a^1.5 = 1.52^1.5 ≈ 1.88 yr, which also matches Mars’s real period.'))],
  [T2('«برجیس (مشتری)» را ثبت کنید.','Record “Jupiter”.'),r=>r.some(x=>x.p.sel==='jupiter'),
   PRE(T2('مشتری در 5.2 AU است. سال آن تقریباً چند سال زمینی است؟','Jupiter is at 5.2 AU. About how many Earth years is its year?'),[T2('حدود 5','About 5'),T2('حدود 12','About 12'),T2('حدود 27','About 27')],1,
    T2('T = 5.2^1.5 ≈ 11.9 سال؛ نه 5.2 که اگر T با a متناسب بود.','T = 5.2^1.5 ≈ 11.9 yr, not the 5.2 you would get if T were proportional to a.'))],
  [T2('ردیف‌های زمین و مشتری را A و B کنید: a و T فرق دارند، T²/a³ چه؟','Mark the Earth and Jupiter rows as A and B: a and T differ, what about T²/a³?'),(r,s)=>two(r,s,x=>true)&&s.map(i=>r[i].p.sel).sort().join()==='earth,jupiter']],
 quiz:[
  Q(T2('در نمودار log T برحسب log a شیب خط چند است؟','On the log T against log a chart, what is the slope of the line?'),1,[
   [T2('1','1'),T2('شیب 1 یعنی T ∝ a، که قانون کپلر نیست.','A slope of 1 would mean T ∝ a, which is not Kepler’s law.')],
   [T2('1.5','1.5'),T2('درست: T ∝ a^1.5 در مقیاس لگاریتمی خط با شیب 1.5 است.','Right: T ∝ a^1.5 is a straight line of slope 1.5 on log axes.')],
   [T2('3','3'),T2('3 توان a در T² = a³ است، نه شیب T.','3 is the exponent in T² = a³, not the slope for T.')]]),
  Q(T2('کدام سیاره آهسته‌تر دور خورشید می‌گردد؟','Which planet circles the Sun more slowly?'),0,[
   [T2('دورتر، مثل نپتون','The farther one, like Neptune'),T2('درست: هم مسیرش درازتر است و هم تندی‌اش کمتر.','Right: its path is longer and its speed is lower.')],
   [T2('نزدیک‌تر، مثل تیر','The nearer one, like Mercury'),T2('تیر سریع‌ترین است.','Mercury is the fastest.')],
   [T2('همه یکسان','All the same'),T2('جدول دوره‌های بسیار متفاوتی نشان می‌دهد.','The table shows very different periods.')]]),
  Q(T2('سیاره‌ای در 4 AU چند سال زمینی برای یک دور می‌گیرد؟','A planet at 4 AU takes how many Earth years for one orbit?'),2,[
   [T2('4','4'),T2('T با a متناسب نیست.','T is not proportional to a.')],
   [T2('16','16'),T2('16 همان a² است؛ باید a^1.5 را بگیریم.','16 is a²; you need a^1.5.')],
   [T2('8','8'),T2('درست: 4^1.5 = 8.','Right: 4^1.5 = 8.')]],true)]}
});
}
