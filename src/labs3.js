/* ---------- guided labs, third batch (9 more experiments) ----------
   Same format as labs.js / labs2.js. Table values are computed from the model parameters (or from the conserved / exact quantities of the state),
   with the same formulas the experiment uses, so the table also cross-checks what the experiment shows.
   heat is the only one whose columns come from the running state (hot spots are random); its steps compare rows made at different times. */
{
const PRE=(q,o,a,why)=>({q,o,a,why});
const R2=(v,d=2)=>+(+v).toFixed(d);
const same=(a,b,e=.001)=>Math.abs(a-b)<=e;
const two=(r,s,f)=>s.length===2&&s.every(i=>f(r[i]));
const ords=(r,s,f)=>s.map(i=>f(r[i])).sort((a,b)=>a-b).join();
const names=(r,s,f)=>s.map(i=>f(r[i])).sort().join();
const g3=(a,b)=>b?g3(b,a%b):a;
/* equilibrium of 2A ⇌ A₂ with total c0 = [A]+2[A₂]: 2K[A]² + [A] − c0 = 0 */
const eqA=(K,c)=>(-1+Math.sqrt(1+8*K*c))/(4*K);
const SURF={sphere:T2('کره','sphere'),cube:T2('مکعب','cube')};
const BCN={ins:T2('عایق','insulated'),cold:T2('سرد','cold')};
const ARR={dipole:T2('دوقطبی','dipole'),like:T2('دو بار همنام','like charges'),single:T2('تک‌بار','single'),quad:T2('چهارقطبی','quadrupole')};
const stable=p=>p.sig<=p.beta+1||p.rho<p.sig*(p.sig+p.beta+3)/(p.sig-p.beta-1);
const rhoH=p=>p.sig>p.beta+1?p.sig*(p.sig+p.beta+3)/(p.sig-p.beta-1):null;
const GEO={'20':T2('خطی','linear'),'22':T2('خمیده','bent'),'30':T2('سه‌ضلعی مسطح','trigonal planar'),'31':T2('هرمی سه‌ضلعی','trigonal pyramidal'),'40':T2('چهاروجهی','tetrahedral'),'60':T2('هشت‌وجهی','octahedral')};
/* VSEPR data of the central atom (atom 0) read from the model's own coordinates */
const centre=m=>{const nb=m.bonds.filter(([a,b])=>a===0||b===0).map(([a,b])=>a===0?b:a),E=m.lone.filter(([a])=>a===0).length;
 let ang=180;for(let i=0;i<nb.length;i++)for(let j=i+1;j<nb.length;j++){const u=m.atoms[nb[i]].slice(1),w=m.atoms[nb[j]].slice(1),c=m.atoms[0].slice(1),
  a=u.map((v,k)=>v-c[k]),b=w.map((v,k)=>v-c[k]),dot=a.reduce((s,v,k)=>s+v*b[k],0)/Math.hypot(...a)/Math.hypot(...b);ang=Math.min(ang,Math.acos(Math.max(-1,Math.min(1,dot)))*180/Math.PI)}
 return{X:nb.length,E,ang}};
Object.assign(LAB,{
equil:{
 cols:[col('T (K)','T (K)',S=>S.p.T),col('K','K',(S,d)=>R2(d.K(S.p.T),3)),col('c₀=[A]+2[A₂]','c₀=[A]+2[A₂]',S=>R2(S.A+2*S.B,2)),
  col('[A] تعادل','[A] at equil.',(S,d)=>R2(eqA(d.K(S.p.T),S.A+2*S.B),3)),col('[A₂] تعادل','[A₂] at equil.',(S,d)=>{const K=d.K(S.p.T);return R2(K*eqA(K,S.A+2*S.B)**2,3)}),
  col('A دیمرشده ٪','A as dimer %',(S,d)=>{const K=d.K(S.p.T),c=S.A+2*S.B;return R2((1-eqA(K,c)/c)*100,1)})],
 steps:[
  [T2('T=300 را ثبت کنید (c₀ همان 1 است).','Record T=300 (c₀ is 1).'),r=>r.some(x=>x.p.T===300&&same(x.v[2],1,.01))],
  [T2('فقط T را 340 کنید و ثبت کنید.','Change only T to 340 and record.'),r=>r.some(x=>x.p.T===340&&same(x.v[2],1,.01)),
   PRE(T2('دیمر شدن گرماده است. با بالا رفتن دما از 300 به 340، ثابت تعادل K نسبت به 2.00 چه می‌شود؟','Dimerisation is exothermic. When T rises from 300 to 340, what happens to the equilibrium constant K compared with 2.00?'),[T2('بیشتر می‌شود','Rises'),T2('همان می‌ماند','Stays'),T2('کمتر می‌شود','Falls')],2,
    T2('گرما مثل فراورده‌ی واکنش است؛ گرم کردن تعادل را به سمت A می‌برد، پس K از 2.00 به 1.02 می‌رسد.','Heat acts like a product; heating pushes the equilibrium toward A, so K falls from 2.00 to 1.02.'))],
  [T2('T را 300 برگردانید، یک بار «افزودن A» را بزنید (c₀ می‌شود 1.6) و ثبت کنید.','Set T back to 300, press “Add A” once (c₀ becomes 1.6) and record.'),r=>r.some(x=>x.p.T===300&&same(x.v[2],1.6,.01)),
   PRE(T2('پس از افزودن A و رسیدن دوباره به تعادل، [A] نسبت به 0.390 چه می‌شود؟','After A is added and the system re-equilibrates, what happens to [A] compared with 0.390?'),[T2('کمتر','Lower'),T2('همان','The same'),T2('بیشتر','Higher')],2,
    T2('K ثابت می‌ماند (2.00)؛ بخشی از A اضافه به دیمر می‌رود، ولی نه همه‌اش: [A] به 0.520 می‌رسد و [A₂] به 0.540.','K stays at 2.00; part of the added A goes into dimer but not all of it: [A] ends at 0.520 and [A₂] at 0.540.'))],
  [T2('دو ردیف T=300 را A و B کنید: چه چیزی فرق دارد و K چه؟','Mark the two T=300 rows A and B: what differs, and what about K?'),(r,s)=>two(r,s,x=>x.p.T===300)&&ords(r,s,x=>x.v[2])==='1,1.6']],
 quiz:[
  Q(T2('در این واکنش گرماده، با بالا رفتن دما K چه می‌شود؟','For this exothermic reaction, what happens to K as T rises?'),1,[
   [T2('بیشتر می‌شود','It rises'),T2('این برای واکنش گرماگیر درست است.','That holds for an endothermic reaction.')],
   [T2('کمتر می‌شود','It falls'),T2('درست: تعادل به سمت واکنش‌دهنده می‌رود و K کم می‌شود.','Right: the equilibrium shifts toward the reactant and K falls.')],
   [T2('تغییر نمی‌کند','It does not change'),T2('K فقط با دما عوض می‌شود، و این‌جا با دما عوض می‌شود.','K changes with temperature, and here it does.')]]),
  Q(T2('با افزودن A در دمای ثابت، K چه می‌شود؟','At constant T, what happens to K when A is added?'),2,[
   [T2('بیشتر می‌شود','It rises'),T2('Q از K پایین‌تر می‌افتد و واکنش رو به جلو می‌رود، ولی خود K عوض نمی‌شود.','Q drops below K and the reaction runs forward, but K itself does not change.')],
   [T2('کمتر می‌شود','It falls'),T2('K به غلظت‌ها بستگی ندارد.','K does not depend on the concentrations.')],
   [T2('همان می‌ماند','It stays the same'),T2('درست: K فقط تابع دماست؛ ستون K در جدول برای هر دو ردیف 2.000 است.','Right: K depends on T only; the K column is 2.000 in both rows.')]]),
  Q(T2('در تعادل [A]=0.5 mol/L و K=2 است. [A₂] چند mol/L است؟','At equilibrium [A]=0.5 mol/L and K=2. What is [A₂] in mol/L?'),1,[
   [T2('0.25','0.25'),T2('این [A]² است؛ باید در K ضرب شود.','That is [A]²; it must be multiplied by K.')],
   [T2('0.5','0.5'),T2('درست: [A₂] = K·[A]² = 2 × 0.25.','Right: [A₂] = K·[A]² = 2 × 0.25.')],
   [T2('1.0','1.0'),T2('K·[A] = 1.0 است، ولی در K توان دوم [A] می‌آید.','K·[A] = 1.0, but K contains [A] squared.')]],true)]},
gauss:{ghost:0,
 refs:[
  REF(T2('ε₀ (F/m)','ε₀ (F/m)'),d=>d.tools.EPS0,8.8541878188e-12,'F/m',T2('NIST/CODATA 2022 (SP 959)، ثابت الکتریکی خلأ ε₀ = 8.854 187 8188(14)×10⁻¹² F/m. مدل مقدار CODATA 2018 یعنی 8.854 187 8128×10⁻¹² را دارد؛ اختلاف نسبی ≈ 7×10⁻¹⁰ و برای هر کار آموزشی ناچیز است.','NIST/CODATA 2022 (SP 959), vacuum electric permittivity ε₀ = 8.854 187 8188(14)×10⁻¹² F/m. The model holds the CODATA 2018 value 8.854 187 8128×10⁻¹²; the relative gap is ≈ 7×10⁻¹⁰, negligible for any teaching use.'),'https://physics.nist.gov/cuu/Constants/Table/allascii.txt','in')],
 cols:[col('سطح','surface',S=>SURF[S.p.shape]),col('q (nC)','q (nC)',S=>S.p.q),col('d','d',S=>S.p.d),
  col('جای بار','charge',(S,d)=>Math.abs(S.p.d-d.tools.RG)<.05?T2('روی سطح','on the surface'):S.p.d<d.tools.RG?T2('درون','inside'):T2('بیرون','outside')),
  col('Φ (V·m)','Φ (V·m)',S=>R2(Math.abs(S.F)<.05?0:S.F,1)),
  col('q_in/ε₀ (V·m)','q_in/ε₀ (V·m)',(S,d)=>Math.abs(S.p.d-d.tools.RG)<.05?'—':R2(S.p.d<d.tools.RG?S.p.q*1e-9/d.tools.EPS0:0,1))],
 steps:[
  [T2('کره، q=1 و d=1 را ثبت کنید.','Record the sphere with q=1 and d=1.'),r=>r.some(x=>x.p.shape==='sphere'&&x.p.q===1&&x.p.d===1)],
  [T2('فقط d را 2.5 کنید (بار هنوز درون است) و ثبت کنید.','Change only d to 2.5 (the charge is still inside) and record.'),r=>r.some(x=>x.p.shape==='sphere'&&x.p.q===1&&x.p.d===2.5),
   PRE(T2('بار از d=1 به d=2.5 می‌رود و درون سطح می‌ماند. Φ چه می‌شود؟','The charge moves from d=1 to d=2.5 and stays inside. What happens to Φ?'),[T2('بیشتر می‌شود','Rises'),T2('همان می‌ماند','Stays the same'),T2('کمتر می‌شود','Falls')],1,
    T2('Φ = q_in/ε₀ فقط به بار درون سطح بستگی دارد، نه به جای آن: هر دو ردیف 112.9 V·m.','Φ = q_in/ε₀ depends only on the charge inside, not on where it sits: both rows give 112.9 V·m.'))],
  [T2('سطح را «مکعب» کنید (d=2.5) و ثبت کنید.','Switch the surface to “cube” (d=2.5) and record.'),r=>r.some(x=>x.p.shape==='cube'&&x.p.q===1&&x.p.d===2.5)],
  [T2('بار را بیرون ببرید (d=4.5) و ثبت کنید.','Move the charge outside (d=4.5) and record.'),r=>r.some(x=>x.p.d===4.5),
   PRE(T2('بار بیرون سطح است. Φ کل چند است؟','The charge is outside the surface. What is the total Φ?'),[T2('مثبت','Positive'),T2('صفر','Zero'),T2('منفی','Negative')],1,
    T2('هر خطی که از یک سو وارد می‌شود از سوی دیگر بیرون می‌آید و q_in = 0 است؛ میدان روی سطح صفر نیست، شار کل صفر است.','Every line that enters on one side leaves on the other and q_in = 0; the field on the surface is not zero, the net flux is.'))],
  [T2('یک ردیف کره و یک ردیف مکعب (هر دو با بار درون) را A و B کنید: Φ چه فرقی دارد؟','Mark one sphere row and one cube row (charge inside in both) as A and B: how does Φ differ?'),(r,s)=>two(r,s,x=>x.p.q===1&&x.p.d<3)&&ords(r,s,x=>x.p.shape==='cube'?1:0)==='0,1']],
 quiz:[
  Q(T2('کدام تغییر Φ را عوض می‌کند؟','Which change alters Φ?'),2,[
   [T2('جابه‌جایی بار درون سطح','Moving the charge inside the surface'),T2('Φ فقط به مقدار بار درون وابسته است.','Φ depends only on how much charge is inside.')],
   [T2('عوض کردن سطح از کره به مکعب','Changing the surface from sphere to cube'),T2('هر سطح بسته‌ای که همان بار را دربر بگیرد همان Φ را می‌دهد.','Any closed surface enclosing the same charge gives the same Φ.')],
   [T2('عوض کردن مقدار بار درون سطح','Changing the amount of charge inside'),T2('درست: Φ = q_in/ε₀ و با q خطی است.','Right: Φ = q_in/ε₀ and it is linear in q.')]]),
  Q(T2('وقتی بار بیرون سطح است، چرا Φ کل صفر است ولی سطح رنگی است؟','With the charge outside, why is the net Φ zero while the surface is coloured?'),1,[
   [T2('چون میدان بیرون صفر است','Because the field outside is zero'),T2('میدان بیرون صفر نیست؛ همان رنگ‌ها نشانه‌ی آن است.','The field outside is not zero; the colours show that.')],
   [T2('چون شار ورودی و خروجی برابرند','Because the flux in equals the flux out'),T2('درست: رنگ سرد (ورودی) و گرم (خروجی) جمعاً صفر می‌شود.','Right: the cool (in) and warm (out) parts add up to zero.')],
   [T2('چون سطح بسته نیست','Because the surface is not closed'),T2('سطح بسته است؛ قانون گاوس فقط برای سطح بسته است.','The surface is closed; Gauss’s law is for closed surfaces.')]]),
  Q(T2('بار −2 nC درون سطح است. Φ چند V·m است؟ (ε₀ = 8.854×10⁻¹² )','A charge of −2 nC is inside. What is Φ in V·m? (ε₀ = 8.854×10⁻¹²)'),1,[
   [T2('+226','+226'),T2('اندازه درست است ولی بار منفی است و شار رو به داخل می‌شود.','The size is right but the charge is negative, so the flux points inward.')],
   [T2('−226','−226'),T2('درست: −2×10⁻⁹ / 8.854×10⁻¹² ≈ −226.','Right: −2×10⁻⁹ / 8.854×10⁻¹² ≈ −226.')],
   [T2('0','0'),T2('بار درون سطح است، پس Φ صفر نیست.','The charge is inside, so Φ is not zero.')]],true)]},
wave:{
 cols:[col('A','A',S=>S.p.amp),col('ωx','ωx',S=>S.p.fx),col('ωy','ωy',S=>S.p.fy),col('λx=2π/ωx','λx=2π/ωx',S=>R2(2*Math.PI/S.p.fx,2)),col('λy=2π/ωy','λy=2π/ωy',S=>R2(2*Math.PI/S.p.fy,2)),col('سرعت الگو vx','pattern speed vx',S=>R2(S.p.spd/S.p.fx,2))],
 steps:[
  [T2('مقدارهای پیش‌فرض (A=1.2 و ωx=0.7) را ثبت کنید.','Record the defaults (A=1.2 and ωx=0.7).'),r=>r.some(x=>same(x.p.amp,1.2,.01)&&same(x.p.fx,.7,.01))],
  [T2('فقط ωx را 1.4 کنید و ثبت کنید.','Change only ωx to 1.4 and record.'),r=>r.some(x=>same(x.p.amp,1.2,.01)&&same(x.p.fx,1.4,.01)),
   PRE(T2('اگر ωx دو برابر شود، طول‌موج λx = 2π/ωx چه می‌شود؟','If ωx doubles, what happens to the wavelength λx = 2π/ωx?'),[T2('دو برابر','Doubles'),T2('نصف','Halves'),T2('بی‌تغییر','Unchanged')],1,
    T2('λ با ω وارونه است: از 8.98 به 4.49 می‌رسد.','λ is inversely proportional to ω: it drops from 8.98 to 4.49.'))],
  [T2('ωx را 0.7 برگردانید، A را 2.4 کنید و ثبت کنید.','Set ωx back to 0.7, set A to 2.4 and record.'),r=>r.some(x=>same(x.p.amp,2.4,.01)&&same(x.p.fx,.7,.01)),
   PRE(T2('اگر A دو برابر شود، طول‌موج چه می‌شود؟','If A doubles, what happens to the wavelength?'),[T2('دو برابر','Doubles'),T2('نصف','Halves'),T2('بی‌تغییر','Unchanged')],2,
    T2('A فقط ارتفاع را عوض می‌کند؛ λ فقط به ω بستگی دارد و همان 8.98 می‌ماند.','A changes only the height; λ depends on ω alone and stays at 8.98.'))],
  [T2('دو ردیف A=1.2 را (ωx=0.7 و ωx=1.4) A و B کنید: کدام الگو کندتر حرکت می‌کند؟','Mark the two A=1.2 rows (ωx=0.7 and ωx=1.4) as A and B: which pattern moves more slowly?'),(r,s)=>two(r,s,x=>same(x.p.amp,1.2,.01))&&ords(r,s,x=>x.p.fx)==='0.7,1.4']],
 quiz:[
  Q(T2('با سرعت زمان ثابت، اگر ωx بزرگ‌تر شود الگوی x چه می‌کند؟','At a fixed time speed, what does the x pattern do when ωx grows?'),1,[
   [T2('تندتر حرکت می‌کند','Moves faster'),T2('سرعت الگو v = (سرعت زمان)/ωx است و با بزرگ شدن ωx کم می‌شود.','The pattern speed is v = (time speed)/ωx and it falls as ωx grows.')],
   [T2('کندتر حرکت می‌کند','Moves more slowly'),T2('درست: v = 1/ωx؛ از 1.43 به 0.71 می‌رسد.','Right: v = 1/ωx; it goes from 1.43 to 0.71.')],
   [T2('فرقی نمی‌کند','No difference'),T2('ستون «سرعت الگو» در جدول برای دو ردیف فرق دارد.','The “pattern speed” column differs between the two rows.')]]),
  Q(T2('بیشینه‌ی |z| سطح (بدون موج‌های کلیکی) را چه چیزی تعیین می‌کند؟','What sets the maximum |z| of the surface (without clicked ripples)?'),0,[
   [T2('فقط A','Only A'),T2('درست: z = A·sin·cos و sin·cos از 1 بیشتر نمی‌شود.','Right: z = A·sin·cos and sin·cos never exceeds 1.')],
   [T2('ωx و ωy','ωx and ωy'),T2('این‌ها فقط شکل و فاصله‌ی قله‌ها را عوض می‌کنند.','They change only the shape and spacing of the crests.')],
   [T2('سرعت زمان','The time speed'),T2('سرعت فقط حرکت را سریع یا کند می‌کند.','The speed only makes the motion faster or slower.')]]),
  Q(T2('ωx=0.5 است. طول‌موج λx چند است؟','ωx = 0.5. What is the wavelength λx?'),2,[
   [T2('3.14','3.14'),T2('این π است؛ باید 2π را بر ωx تقسیم کرد.','That is π; divide 2π by ωx.')],
   [T2('6.28','6.28'),T2('این 2π است؛ هنوز بر ωx تقسیم نشده.','That is 2π, not yet divided by ωx.')],
   [T2('12.57','12.57'),T2('درست: 2π / 0.5 ≈ 12.57.','Right: 2π / 0.5 ≈ 12.57.')]],true)]},
heat:{
 cols:[col('D','D',S=>S.p.D),col('مرز','boundary',S=>BCN[S.p.bc]),col('t (s)','t (s)',S=>R2(S.t,1)),col('بیشینه‌ی دما','peak',S=>R2(S.u.reduce((m,v)=>v>m?v:m,0),3)),col('گرمای کل','total heat',S=>R2(S.u.reduce((a,v)=>a+v,0),1))],
 steps:[
  [T2('مرز عایق و D=1.5: یک ردیف ثبت کنید.','Insulated edges and D=1.5: record a row.'),r=>r.some(x=>x.p.bc==='ins'&&same(x.p.D,1.5,.01))],
  [T2('حدود ۵ ثانیه صبر کنید (ستون t را ببینید) و دوباره ثبت کنید.','Wait about 5 s (watch the t column) and record again.'),r=>r.some(a=>r.some(b=>a.p.bc==='ins'&&b.p.bc==='ins'&&b.v[2]-a.v[2]>=4)),
   PRE(T2('مرزها عایق‌اند. پس از ۵ ثانیه گرمای کل صفحه چه می‌شود؟','The edges are insulated. After 5 s, what happens to the total heat in the plate?'),[T2('بیشتر می‌شود','Rises'),T2('همان می‌ماند','Stays the same'),T2('کمتر می‌شود','Falls')],1,
    T2('هیچ گرمایی از مرز عایق بیرون نمی‌رود، پس مجموع ثابت است؛ فقط بیشینه‌ی دما پایین می‌آید، چون گرما پخش می‌شود.','No heat leaves through an insulated edge, so the total is constant; only the peak falls, because the heat spreads out.'))],
  [T2('مرز را «سرد» کنید و یک ردیف ثبت کنید.','Switch the edges to “cold” and record a row.'),r=>r.some(x=>x.p.bc==='cold')],
  [T2('حدود ۵ ثانیه صبر کنید و دوباره ثبت کنید.','Wait about 5 s and record again.'),r=>r.some(a=>r.some(b=>a.p.bc==='cold'&&b.p.bc==='cold'&&b.v[2]-a.v[2]>=4&&b.v[4]<a.v[4]-1)),
   PRE(T2('مرزها سردند. پس از ۵ ثانیه گرمای کل چه می‌شود؟','The edges are cold. After 5 s, what happens to the total heat?'),[T2('بیشتر می‌شود','Rises'),T2('همان می‌ماند','Stays the same'),T2('کمتر می‌شود','Falls')],2,
    T2('گرما از مرز سرد بیرون می‌رود و مجموع پیوسته کم می‌شود.','Heat flows out through the cold edge and the total keeps falling.'))],
  [T2('یک ردیف عایق و یک ردیف سرد را A و B کنید و گرمای کل را مقایسه کنید.','Mark one insulated row and one cold row as A and B and compare the total heat.'),(r,s)=>two(r,s,()=>true)&&names(r,s,x=>x.p.bc)==='cold,ins']],
 quiz:[
  Q(T2('اگر D دو برابر شود، زمان لازم برای رسیدن به همان میزان پخش چه می‌شود؟','If D doubles, what happens to the time needed to reach the same amount of spreading?'),1,[
   [T2('دو برابر','Doubles'),T2('D بزرگ‌تر یعنی پخش سریع‌تر، نه کندتر.','A larger D means faster spreading, not slower.')],
   [T2('نصف','Halves'),T2('درست: گستره‌ی پخش با √(D·t) بزرگ می‌شود، پس زمان با D وارونه است.','Right: the spread grows like √(D·t), so the time is inversely proportional to D.')],
   [T2('بی‌تغییر','Unchanged'),T2('D درست همین آهنگ پخش را تعیین می‌کند.','D is exactly what sets this rate.')]]),
  Q(T2('در مرز عایق شارش گرما از مرز چقدر است؟','How much heat flows through an insulated edge?'),0,[
   [T2('صفر','Zero'),T2('درست: شرط مرزی ∂u/∂n = 0 است.','Right: the boundary condition is ∂u/∂n = 0.')],
   [T2('بیشینه','The maximum'),T2('بیشینه‌ی شارش در مرزی است که دما را صفر نگه می‌دارد، نه عایق.','The largest flow is at an edge held at zero, not at an insulated one.')],
   [T2('برابر D','Equal to D'),T2('D ضریب پخش است، نه شارش مرزی.','D is the diffusivity, not the boundary flow.')]]),
  Q(T2('ضلع صفحه دو برابر می‌شود و D همان است. زمان رسیدن به دمای تقریباً یکنواخت چند برابر می‌شود؟','The side of the plate doubles and D stays the same. By what factor does the time to a nearly uniform temperature grow?'),1,[
   [T2('2','2'),T2('زمان پخش با L² متناسب است، نه L.','Diffusion time is proportional to L², not L.')],
   [T2('4','4'),T2('درست: t ∼ L²/D و 2² = 4.','Right: t ∼ L²/D and 2² = 4.')],
   [T2('8','8'),T2('این برای L³ بود.','That would be L³.')]],true)]},
knot:{
 cols:[col('p','p',S=>S.p.p),col('q','q',S=>S.p.q),col('مؤلفه‌ها = gcd','components = gcd',S=>g3(S.p.p,S.p.q)),
  col('نوع','type',S=>g3(S.p.p,S.p.q)>1?T2('پیوند','link'):Math.min(S.p.p,S.p.q)===1?T2('ناگره','unknot'):T2('گره','knot')),
  col('تقاطع','crossings',S=>g3(S.p.p,S.p.q)>1?'—':Math.min(S.p.p,S.p.q)===1?0:Math.min(S.p.p*(S.p.q-1),S.p.q*(S.p.p-1))),
  col('جنس','genus',S=>g3(S.p.p,S.p.q)>1?'—':(S.p.p-1)*(S.p.q-1)/2)],
 steps:[
  [T2('p=2 و q=3 (پیش‌فرض) را ثبت کنید.','Record p=2 and q=3 (the default).'),r=>r.some(x=>x.p.p===2&&x.p.q===3)],
  [T2('q را 4 کنید و ثبت کنید.','Change q to 4 and record.'),r=>r.some(x=>x.p.p===2&&x.p.q===4),
   PRE(T2('T(2,4) گره است یا پیوند؟ چند مؤلفه دارد؟','Is T(2,4) a knot or a link? How many components?'),[T2('گره، ۱ مؤلفه','Knot, 1 component'),T2('پیوند، ۲ مؤلفه','Link, 2 components'),T2('پیوند، ۴ مؤلفه','Link, 4 components')],1,
    T2('gcd(2,4) = 2: منحنی به دو حلقه‌ی جدا (و درهم‌تنیده) می‌شکند.','gcd(2,4) = 2: the curve splits into two separate, interlinked loops.'))],
  [T2('q را 5 کنید و ثبت کنید.','Change q to 5 and record.'),r=>r.some(x=>x.p.p===2&&x.p.q===5),
   PRE(T2('T(2,3) سه تقاطع دارد. T(2,5) چند تقاطع دارد؟','T(2,3) has 3 crossings. How many does T(2,5) have?'),[T2('4','4'),T2('5','5'),T2('10','10')],1,
    T2('برای p=2 کمینه‌ی تقاطع برابر q است: min(2·4, 5·1) = 5.','For p=2 the minimum crossing number equals q: min(2·4, 5·1) = 5.'))],
  [T2('ردیف‌های T(2,3) و T(2,5) را A و B کنید: تقاطع و جنس چه فرقی دارند؟','Mark the T(2,3) and T(2,5) rows as A and B: how do crossings and genus differ?'),(r,s)=>two(r,s,x=>x.p.p===2)&&ords(r,s,x=>x.p.q)==='3,5']],
 quiz:[
  Q(T2('T(3,4) چند تقاطع دارد؟ (کمینه‌ی تقاطع = min(p(q−1), q(p−1)))','How many crossings does T(3,4) have? (minimum = min(p(q−1), q(p−1)))'),1,[
   [T2('7','7'),T2('min(3·3, 4·2) = min(9, 8) = 8، نه 7.','min(3·3, 4·2) = min(9, 8) = 8, not 7.')],
   [T2('8','8'),T2('درست: min(9, 8) = 8.','Right: min(9, 8) = 8.')],
   [T2('12','12'),T2('این p·q است، نه کمینه‌ی تقاطع.','That is p·q, not the minimum crossing number.')]]),
  Q(T2('p=3 و q=6 چند مؤلفه می‌دهد؟','How many components do p=3 and q=6 give?'),2,[
   [T2('1','1'),T2('gcd(3,6) = 3 است، نه 1.','gcd(3,6) = 3, not 1.')],
   [T2('2','2'),T2('تعداد مؤلفه‌ها برابر gcd است و gcd(3,6) = 3.','The number of components equals the gcd, and gcd(3,6) = 3.')],
   [T2('3','3'),T2('درست: gcd(3,6) = 3 مؤلفه (هر کدام یک ناگره، چون T(1,2)).','Right: gcd(3,6) = 3 components (each an unknot, since T(1,2)).')]]),
  Q(T2('جنس T(3,5)، یعنی (p−1)(q−1)/2، چند است؟','What is the genus of T(3,5), that is (p−1)(q−1)/2?'),1,[
   [T2('2','2'),T2('(3−1)(5−1)/2 = 4 است؛ 2 همان (p−1)(q−1)/4 می‌شد.','(3−1)(5−1)/2 = 4; 2 would be (p−1)(q−1)/4.')],
   [T2('4','4'),T2('درست: 2·4/2 = 4.','Right: 2·4/2 = 4.')],
   [T2('8','8'),T2('این (p−1)(q−1) است؛ باید بر 2 تقسیم شود.','That is (p−1)(q−1); it must be divided by 2.')]],true)]},
orbital:{
 cols:[col('اوربیتال','orbital',S=>S.p.orb),col('n','n',S=>S.o.n),col('l','l',S=>S.o.l),col('گره‌ی شعاعی','radial nodes',S=>S.o.n-S.o.l-1),col('گره‌ی زاویه‌ای','angular nodes',S=>S.o.l),
  col('کل گره‌ها','total nodes',S=>S.o.n-1),col('Eₙ (eV)','Eₙ (eV)',S=>R2(-13.6/S.o.n**2,2))],
 steps:[
  [T2('اوربیتال 1s را انتخاب و ثبت کنید.','Choose the 1s orbital and record it.'),r=>r.some(x=>x.p.orb==='1s')],
  [T2('2s را ثبت کنید.','Record 2s.'),r=>r.some(x=>x.p.orb==='2s'),
   PRE(T2('اوربیتال 2s چند گره‌ی شعاعی (پوسته‌ی کروی با چگالی صفر) دارد؟','How many radial nodes (spherical shells of zero density) does the 2s orbital have?'),[T2('0','0'),T2('1','1'),T2('2','2')],1,
    T2('گره‌ی شعاعی = n − l − 1 = 2 − 0 − 1 = 1.','Radial nodes = n − l − 1 = 2 − 0 − 1 = 1.'))],
  [T2('2pz را ثبت کنید.','Record 2pz.'),r=>r.some(x=>x.p.orb==='2pz'),
   PRE(T2('در مدل ساده‌ی اتم هیدروژن، انرژی 2pz نسبت به 2s چگونه است؟','In the simple hydrogen-atom model, how does the energy of 2pz compare with 2s?'),[T2('کمتر','Lower'),T2('برابر','Equal'),T2('بیشتر','Higher')],1,
    T2('در این مدل انرژی فقط به n بستگی دارد: Eₙ = −13.6/n²، پس هر دو −3.40 eV‌اند.','In this model the energy depends on n alone: Eₙ = −13.6/n², so both are −3.40 eV.'))],
  [T2('ردیف‌های 2s و 2pz را A و B کنید: چه ستون‌هایی فرق دارند؟','Mark the 2s and 2pz rows as A and B: which columns differ?'),(r,s)=>s.length===2&&names(r,s,x=>x.p.orb)==='2pz,2s']],
 quiz:[
  Q(T2('اوربیتال 4fz3 چند گره‌ی شعاعی دارد؟','How many radial nodes does the 4fz3 orbital have?'),0,[
   [T2('0','0'),T2('درست: n − l − 1 = 4 − 3 − 1 = 0؛ هر 3 گره‌اش زاویه‌ای است.','Right: n − l − 1 = 4 − 3 − 1 = 0; all 3 of its nodes are angular.')],
   [T2('1','1'),T2('4 − 3 − 1 صفر می‌شود، نه 1.','4 − 3 − 1 is zero, not 1.')],
   [T2('3','3'),T2('3 تعداد گره‌های زاویه‌ای (l) است.','3 is the number of angular nodes (l).')]]),
  Q(T2('انرژی تراز n=2 نسبت به n=1 در هیدروژن چیست؟','How does the n=2 energy compare with n=1 in hydrogen?'),1,[
   [T2('نصف','Half'),T2('E ∝ 1/n²، نه 1/n.','E ∝ 1/n², not 1/n.')],
   [T2('یک‌چهارم (کمتر منفی)','A quarter (less negative)'),T2('درست: −3.40 در برابر −13.6 eV.','Right: −3.40 against −13.6 eV.')],
   [T2('چهار برابر','Four times'),T2('تراز بالاتر انرژی بزرگ‌تری (کمتر منفی) دارد، نه منفی‌تر.','The higher level has the larger (less negative) energy, not a more negative one.')]]),
  Q(T2('یک اوربیتال 4s (در جدول نیست) چند گره‌ی شعاعی دارد؟','How many radial nodes would a 4s orbital (not in the table) have?'),1,[
   [T2('1','1'),T2('4 − 0 − 1 = 3، نه 1.','4 − 0 − 1 = 3, not 1.')],
   [T2('3','3'),T2('درست: n − l − 1 = 4 − 0 − 1 = 3.','Right: n − l − 1 = 4 − 0 − 1 = 3.')],
   [T2('4','4'),T2('کل گره‌ها n − 1 = 3 است و 4 هیچ‌گاه نمی‌شود.','The total number of nodes is n − 1 = 3, never 4.')]],true)]},
lorenz:{
 cols:[col('σ','σ',S=>S.p.sig),col('ρ','ρ',S=>S.p.rho),col('β','β',S=>S.p.beta),col('ρ_H (آستانه)','ρ_H (threshold)',S=>rhoH(S.p)===null?'—':R2(rhoH(S.p),2)),
  col('C±: x = y','C±: x = y',S=>R2(Math.sqrt(S.p.beta*(S.p.rho-1)),2)),col('C±: z','C±: z',S=>R2(S.p.rho-1,2)),
  col('نقاط ثابت C±','fixed points C±',S=>stable(S.p)?T2('پایدار','stable'):T2('ناپایدار','unstable'))],
 steps:[
  [T2('مقدارهای پیش‌فرض (σ=10، ρ=28، β=2.67) را ثبت کنید.','Record the defaults (σ=10, ρ=28, β=2.67).'),r=>r.some(x=>x.p.sig===10&&x.p.rho===28&&same(x.p.beta,2.67,.01))],
  [T2('ρ را 20 کنید و ثبت کنید.','Set ρ to 20 and record.'),r=>r.some(x=>x.p.sig===10&&x.p.rho===20&&same(x.p.beta,2.67,.01)),
   PRE(T2('آستانه‌ی ρ_H حدود 24.8 است. در ρ=20 نقاط ثابت C± پایدارند یا ناپایدار؟','The threshold ρ_H is about 24.8. At ρ=20 are the fixed points C± stable or unstable?'),[T2('پایدار','Stable'),T2('ناپایدار','Unstable'),T2('وجود ندارند','They do not exist')],0,
    T2('ρ < ρ_H پس همه‌ی ریشه‌های معادله‌ی مشخصه‌ی C± در نیم‌صفحه‌ی چپ‌اند (پایدار). مسیر ممکن است پیش از نشستن مدتی آشوب‌گونه بچرخد.','ρ < ρ_H, so every root of the characteristic equation at C± lies in the left half-plane (stable). The path may wander chaotically for a while before settling.'))],
  [T2('ρ را 28 و β را 4 کنید و ثبت کنید.','Set ρ to 28 and β to 4 and record.'),r=>r.some(x=>x.p.sig===10&&x.p.rho===28&&same(x.p.beta,4,.01)),
   PRE(T2('با β=4 آستانه‌ی ρ_H بالاتر می‌رود یا پایین‌تر؟','With β=4, does the threshold ρ_H move up or down?'),[T2('بالاتر','Up'),T2('پایین‌تر','Down'),T2('همان می‌ماند','Stays')],0,
    T2('ρ_H = σ(σ+β+3)/(σ−β−1) = 10·17/5 = 34. پس در ρ=28 نقاط ثابت دوباره پایدارند.','ρ_H = σ(σ+β+3)/(σ−β−1) = 10·17/5 = 34. So at ρ=28 the fixed points are stable again.'))],
  [T2('دو ردیف ρ=28 (β=2.67 و β=4) را A و B کنید: چه ستون‌هایی فرق دارند؟','Mark the two ρ=28 rows (β=2.67 and β=4) as A and B: which columns differ?'),(r,s)=>two(r,s,x=>x.p.sig===10&&x.p.rho===28)&&ords(r,s,x=>x.p.beta)==='2.67,4']],
 quiz:[
  Q(T2('در ρ=28 و β=2.67 مختصات z مرکز دو بال (C±) چند است؟','At ρ=28 and β=2.67, what is the z coordinate of the two wing centres C±?'),1,[
   [T2('28','28'),T2('z = ρ − 1، نه ρ.','z = ρ − 1, not ρ.')],
   [T2('27','27'),T2('درست: z = ρ − 1 = 27.','Right: z = ρ − 1 = 27.')],
   [T2('8.49','8.49'),T2('8.49 مقدار x = y است.','8.49 is the value of x = y.')]]),
  Q(T2('برای σ=10 و β=8/3، در ρ=24 نقاط ثابت C± چگونه‌اند؟','For σ=10 and β=8/3, how are the fixed points C± at ρ=24?'),0,[
   [T2('پایدار','Stable'),T2('درست: 24 < 24.74 = ρ_H.','Right: 24 < 24.74 = ρ_H.')],
   [T2('ناپایدار','Unstable'),T2('ناپایداری از ρ_H = 24.74 به بعد است.','Instability starts above ρ_H = 24.74.')],
   [T2('وجود ندارند','They do not exist'),T2('برای ρ > 1 همیشه وجود دارند.','For ρ > 1 they always exist.')]]),
  Q(T2('برای σ=10 و β=1 در چه ρ_H نقاط ثابت ناپایدار می‌شوند؟','For σ=10 and β=1, at what ρ_H do the fixed points turn unstable?'),1,[
   [T2('14','14'),T2('14 فقط σ+β+3 است؛ باید در σ ضرب و بر σ−β−1 تقسیم شود.','14 is only σ+β+3; multiply by σ and divide by σ−β−1.')],
   [T2('17.5','17.5'),T2('درست: 10·14/8 = 17.5.','Right: 10·14/8 = 17.5.')],
   [T2('24.74','24.74'),T2('این مقدار برای β=8/3 است.','That value is for β=8/3.')]],true)]},
efield:{ghost:0,
 cols:[col('چیدمان','arrangement',S=>ARR[S.p.pre]),col('q (nC)','q (nC)',S=>S.p.q),col('نقطه‌ی سنج','probe',S=>'('+R2(S.pr[0],1)+' , '+R2(S.pr[1],1)+')'),
  col('V (volt)','V (volt)',(S,d)=>R2(d.at(S,...S.pr)[0],2)),col('|E| (V/m)','|E| (V/m)',(S,d)=>{const e=d.at(S,...S.pr);return R2(Math.hypot(e[1],e[2]),2)}),col('بارها','charges',S=>S.ch.length)],
 steps:[
  [T2('چیدمان «دوقطبی» با q=2 را ثبت کنید (نقطه‌ی سنج را دست نزنید).','Record the “dipole” arrangement with q=2 (leave the probe where it is).'),r=>r.some(x=>x.p.pre==='dipole'&&x.p.q===2)],
  [T2('چیدمان را «دو بار همنام» کنید و ثبت کنید.','Switch the arrangement to “like charges” and record.'),r=>r.some(x=>x.p.pre==='like'&&x.p.q===2),
   PRE(T2('در همان نقطه، پتانسیل V نسبت به دوقطبی (که صفر بود) چه می‌شود؟','At the same point, what happens to V compared with the dipole (where it was zero)?'),[T2('صفر می‌ماند','Stays zero'),T2('مثبت می‌شود','Becomes positive'),T2('منفی می‌شود','Becomes negative')],1,
    T2('V عددی است و جبری جمع می‌شود: دو بار مثبت با فاصله‌ی برابر V = 2kq/r ≈ 8.5 V می‌دهند؛ در دوقطبی دو اثر هم را حذف می‌کردند.','V is a number and adds algebraically: two equal positive charges at equal distance give V = 2kq/r ≈ 8.5 V; in the dipole the two effects cancelled.'))],
  [T2('چیدمان «تک‌بار» را با q=2 و سپس q=4 ثبت کنید (دو ردیف).','Record the “single” arrangement with q=2 and then q=4 (two rows).'),r=>r.some(x=>x.p.pre==='single'&&x.p.q===2)&&r.some(x=>x.p.pre==='single'&&x.p.q===4),
   PRE(T2('در تک‌بار، با دو برابر شدن q در همان نقطه V و |E| چه می‌شوند؟','For a single charge, what happens to V and |E| at the same point when q doubles?'),[T2('هر دو دو برابر','Both double'),T2('V دو برابر، E ثابت','V doubles, E stays'),T2('هر دو ثابت','Both stay')],0,
    T2('V = kq/r و E = kq/r² هر دو با q خطی‌اند: از 5.99 V به 11.99 V و از 2.00 به 4.00 V/m.','V = kq/r and E = kq/r² are both linear in q: 5.99 V to 11.99 V and 2.00 to 4.00 V/m.'))],
  [T2('ردیف‌های تک‌بار با q=2 و q=4 را A و B کنید.','Mark the single-charge rows with q=2 and q=4 as A and B.'),(r,s)=>two(r,s,x=>x.p.pre==='single')&&ords(r,s,x=>x.p.q)==='2,4']],
 quiz:[
  Q(T2('روی عمودمنصف خط میان دو بار هم‌اندازه‌ی ناهمنام (دوقطبی)، V و E چگونه‌اند؟','On the perpendicular bisector between two equal and opposite charges (a dipole), how are V and E?'),1,[
   [T2('V و E هر دو صفر','V and E both zero'),T2('V صفر است ولی E نه؛ همین در جدول دیده می‌شود.','V is zero but E is not; the table shows it.')],
   [T2('V صفر، E غیرصفر','V zero, E non-zero'),T2('درست: V جمع جبری دو عدد قرینه است، E جمع برداری و غیرصفر.','Right: V is the algebraic sum of two opposite numbers, E is a vector sum and not zero.')],
   [T2('V غیرصفر، E صفر','V non-zero, E zero'),T2('برعکس است.','It is the other way round.')]]),
  Q(T2('فاصله از یک بار نقطه‌ای دو برابر می‌شود. V و E چه می‌شوند؟','The distance from a point charge doubles. What happens to V and E?'),2,[
   [T2('هر دو نصف','Both halve'),T2('فقط V نصف می‌شود؛ E با r² کم می‌شود.','Only V halves; E falls with r².')],
   [T2('هر دو یک‌چهارم','Both a quarter'),T2('فقط E یک‌چهارم می‌شود؛ V با r کم می‌شود.','Only E falls to a quarter; V falls with r.')],
   [T2('V نصف، E یک‌چهارم','V halves, E a quarter'),T2('درست: V ∝ 1/r و E ∝ 1/r².','Right: V ∝ 1/r and E ∝ 1/r².')]]),
  Q(T2('بار 4 nC در فاصله‌ی 6 m چه V می‌دهد؟ (k = 8.99 V·m/nC)','What V does a 4 nC charge give at 6 m? (k = 8.99 V·m/nC)'),0,[
   [T2('5.99 V','5.99 V'),T2('درست: 8.99 × 4 / 6 ≈ 5.99.','Right: 8.99 × 4 / 6 ≈ 5.99.')],
   [T2('11.99 V','11.99 V'),T2('این مقدار در فاصله‌ی 3 m است.','That is the value at 3 m.')],
   [T2('35.96 V','35.96 V'),T2('این مقدار در فاصله‌ی 1 m است.','That is the value at 1 m.')]],true)]},
mol:{
 refs:[
  REF(T2('زاویه‌ی H–O–H در آب (°)','H–O–H angle in water (°)'),()=>centre(MOLS.h2o).ang,104.4776,'°',T2('NIST CCCBDB، هندسه‌ی تجربی (تعادلی): Hoy و Bunker، ۱۹۷۹','NIST CCCBDB, experimental (equilibrium) geometry: Hoy & Bunker, 1979'),'https://cccbdb.nist.gov/expgeom2x.asp?casno=7732185'),
  REF(T2('زاویه‌ی H–N–H در آمونیاک (°)','H–N–H angle in ammonia (°)'),()=>centre(MOLS.nh3).ang,106.67,'°',T2('NIST CCCBDB، هندسه‌ی تجربی: Herzberg، ۱۹۶۶','NIST CCCBDB, experimental geometry: Herzberg, 1966'),'https://cccbdb.nist.gov/expgeom2x.asp?casno=7664417'),
  REF(T2('زاویه‌ی H–C–H در متان (°)','H–C–H angle in methane (°)'),()=>centre(MOLS.ch4).ang,Math.acos(-1/3)*180/Math.PI,'°',T2('هندسه‌ی چهاروجهی کامل، arccos(−1/3). این مقدار ریاضی است، نه اندازه‌گیری آزمایشگاهی.','Ideal tetrahedron, arccos(−1/3). This is a geometric value, not a laboratory measurement.'),'https://en.wikipedia.org/wiki/Tetrahedral_molecular_geometry')],
 cols:[col('مولکول','molecule',S=>T2(S.m.fa,S.m.en)),col('AXₙEₘ','AXₙEₘ',S=>{const c=centre(S.m);return 'AX'+c.X+(c.E?'E'+c.E:'')}),
  col('هندسه','geometry',S=>{const c=centre(S.m);return GEO[c.X+''+c.E]||'—'}),col('زاویه‌ی جدول','listed angle',S=>S.m.ang),col('زاویه از مختصات (°)','angle from coordinates (°)',S=>R2(centre(S.m).ang,1)),col('جفت ناپیوندی','lone pairs',S=>centre(S.m).E)],
 steps:[
  [T2('متان (CH₄) را انتخاب و ثبت کنید.','Choose methane (CH₄) and record it.'),r=>r.some(x=>x.p.mol==='ch4')],
  [T2('آمونیاک (NH₃) را ثبت کنید.','Record ammonia (NH₃).'),r=>r.some(x=>x.p.mol==='nh3'),
   PRE(T2('NH₃ یک جفت ناپیوندی دارد. زاویه‌ی H–N–H نسبت به 109.5° چه می‌شود؟','NH₃ has one lone pair. How does the H–N–H angle compare with 109.5°?'),[T2('بیشتر','Larger'),T2('برابر','Equal'),T2('کمتر','Smaller')],2,
    T2('جفت ناپیوندی فضای بیشتری از جفت پیوندی می‌گیرد و پیوندها را به هم نزدیک می‌کند: ≈ 107°.','A lone pair takes more room than a bonding pair and squeezes the bonds together: ≈ 107°.'))],
  [T2('آب (H₂O) را ثبت کنید.','Record water (H₂O).'),r=>r.some(x=>x.p.mol==='h2o'),
   PRE(T2('آب دو جفت ناپیوندی دارد. زاویه‌ی H–O–H نسبت به NH₃ (107°) چه می‌شود؟','Water has two lone pairs. How does the H–O–H angle compare with NH₃ (107°)?'),[T2('بیشتر','Larger'),T2('برابر','Equal'),T2('کمتر','Smaller')],2,
    T2('هر جفت ناپیوندی بیشتر فشرده می‌کند: 109.5° ← 107° ← 104.5°.','Each extra lone pair squeezes more: 109.5° → 107° → 104.5°.'))],
  [T2('ردیف‌های CH₄ و H₂O را A و B کنید: چه چیزی جز زاویه فرق دارد؟','Mark the CH₄ and H₂O rows as A and B: what differs besides the angle?'),(r,s)=>s.length===2&&names(r,s,x=>x.p.mol)==='ch4,h2o']],
 quiz:[
  Q(T2('چرا زاویه‌ی آب (104.5°) از متان (109.5°) کمتر است؟','Why is water’s angle (104.5°) smaller than methane’s (109.5°)?'),1,[
   [T2('اتم O سنگین‌تر از C است','O is heavier than C'),T2('جرم اتم‌ها روی زاویه اثر VSEPR ندارد.','Atomic mass has no VSEPR effect on the angle.')],
   [T2('دو جفت ناپیوندی روی O','Two lone pairs on O'),T2('درست: هر جفت ناپیوندی پیوندها را بیشتر به هم نزدیک می‌کند.','Right: each lone pair pushes the bonds closer together.')],
   [T2('H در آب کوچک‌تر است','H is smaller in water'),T2('H در هر دو یکی است.','It is the same H in both.')]]),
  Q(T2('هندسه‌ی SF₆ (AX₆) چیست و زاویه‌ی میان پیوندهای مجاور چند است؟','What is the geometry of SF₆ (AX₆) and the angle between neighbouring bonds?'),2,[
   [T2('چهاروجهی، 109.5°','Tetrahedral, 109.5°'),T2('چهاروجهی AX₄ است.','Tetrahedral is AX₄.')],
   [T2('سه‌ضلعی مسطح، 120°','Trigonal planar, 120°'),T2('سه‌ضلعی مسطح AX₃ است.','Trigonal planar is AX₃.')],
   [T2('هشت‌وجهی، 90°','Octahedral, 90°'),T2('درست: شش جفت پیوندی و بدون جفت ناپیوندی.','Right: six bonding pairs and no lone pair.')]]),
  Q(T2('SO₂ مثل BF₃ سه ناحیه‌ی الکترونی دارد ولی یکی از آن‌ها جفت ناپیوندی است (AX₂E). هندسه‌ی مولکول؟','SO₂ has three electron regions like BF₃ but one is a lone pair (AX₂E). What is the molecular geometry?'),1,[
   [T2('خطی','Linear'),T2('خطی برای AX₂ بدون جفت ناپیوندی است (مثل CO₂).','Linear is for AX₂ with no lone pair (like CO₂).')],
   [T2('خمیده','Bent'),T2('درست: جفت ناپیوندی دیده نمی‌شود و شکل مولکول (فقط اتم‌ها) خمیده است، زاویه حدود 119°.','Right: the lone pair is not part of the shape, so the molecule (atoms only) is bent, with an angle near 119°.')],
   [T2('هرمی سه‌ضلعی','Trigonal pyramidal'),T2('هرمی سه‌ضلعی سه اتم متصل می‌خواهد (AX₃E مثل NH₃).','Trigonal pyramidal needs three attached atoms (AX₃E, like NH₃).')]],true)]}
});
}
