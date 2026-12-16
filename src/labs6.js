/* ---------- guided labs, sixth batch: the eight astronomy-II experiments (src/experiments/astro2.js) ----------
   Same format as labs.js. Table values are computed from the parameters with the experiment's own functions (tools). */
{
const PRE=(q,o,a,why)=>({q,o,a,why});
const R2=(v,d=2)=>+(+v).toFixed(d);
const two=(r,s,f)=>s.length===2&&s.every(i=>f(r[i]));
const ords=(r,s,f)=>s.map(i=>f(r[i])).sort((a,b)=>a-b).join();
const ho=(S,d)=>d.tools.hoh(S.p.r1,S.p.r2,S.p.M);
const muOf=S=>S.p.sys==='em'?4.9028e12/(3.986004418e14+4.9028e12):S.p.sys==='se'?3.986004418e14/(1.32712440018e20+3.986004418e14):S.p.sys==='sj'?1.26686534e17/(1.32712440018e20+1.26686534e17):S.p.mu;
const lg=(S,d)=>d.tools.lag(muOf(S));
const hz=(S,d)=>d.tools.hor(S.p.ra,S.p.dec,S.p.lat,S.p.lst);
const lum=(S,d)=>{const t=d.tools;return 4*Math.PI*(S.p.R*t.RSUN)**2*t.SIG*S.p.T**4/t.LSUN};
const bn=(S,d)=>d.tools.bin(S.p.m1,S.p.m2,S.p.P,S.p.e,S.p.w,S.p.i);
const tdep=(S,d)=>d.tools.blocked(d.tools.tr.zOf(S.p.ars,S.p.inc,0),S.p.k,S.p.ld==='on'?.4:0,S.p.ld==='on'?.26:0)*1e6;
const hours=v=>Number.isFinite(v)?R2(v*24):'—';
const sk=(x,sel,lat)=>x.p.sel===sel&&near(x.p.lat,lat,.05)&&x.p.spd===0;
const bv=(x,e,i,m2)=>x.p.e===e&&x.p.i===i&&near(x.p.m2,m2,.001)&&x.p.m1===1.2&&x.p.P===25;
const cp=(x,P,Av)=>near(x.p.P,P,.01)&&near(x.p.Av,Av,.001)&&near(x.p.m,21,.01);
const tv=(x,ld,inc)=>x.p.ld===ld&&near(x.p.inc,inc,.001);
const tl=(x,D,atm)=>near(x.p.D,D,.001)&&x.p.atm===atm&&near(x.p.sep,.8,.001)&&x.p.lam===550;
Object.assign(LAB,{
hohmann:{ghost:null,
 cols:[col('r₁ AU','r₁ AU',S=>S.p.r1),col('r₂ AU','r₂ AU',S=>S.p.r2),col('Δv₁','Δv₁',(S,d)=>R2(ho(S,d).d1)),col('Δv₂','Δv₂',(S,d)=>R2(ho(S,d).d2)),col('Δv کل km/s','total km/s',(S,d)=>R2(ho(S,d).d1+ho(S,d).d2)),col('زمان روز','days',(S,d)=>R2(ho(S,d).tH,0))],
 steps:[
  [T2('مقصد «بهرام» (r₁=1، r₂≈1.52) را ثبت کنید.','Record the Mars target (r₁=1, r₂≈1.52).'),r=>r.some(x=>x.p.r1===1&&near(x.p.r2,1.52,.01))],
  [T2('مقصد «برجیس» را بارگذاری و ثبت کنید.','Load Jupiter and record.'),r=>r.some(x=>x.p.r1===1&&near(x.p.r2,5.2,.01)),
   PRE(T2('برای برجیس زمان انتقال نسبت به بهرام تقریباً چقدر است؟','Compared with Mars, the transfer time to Jupiter is about?'),[T2('همان','The same'),T2('حدود 4 برابر','About 4 times'),T2('حدود 20 برابر','About 20 times')],1,
    T2('t با a_t به توان 3/2 متناسب است: از حدود 258 روز به حدود 997 روز.','t scales as a_t to the 3/2: from about 258 to about 997 days.'))],
  [T2('مقصد «نپتون» را بارگذاری و ثبت کنید.','Load Neptune and record.'),r=>r.some(x=>x.p.r1===1&&near(x.p.r2,30.07,.02)),
   PRE(T2('نپتون حدود 6 برابر برجیس دور است. Δv کل چقدر بیشتر می‌شود؟','Neptune is about 6 times farther than Jupiter. How much does the total Δv grow?'),[T2('کمتر از 10٪','Less than 10%'),T2('حدود 6 برابر','About 6 times'),T2('دو برابر','Doubles')],0,
    T2('نزدیک به سرعت گریز، رسیدن دورتر هزینه‌ی کمی دارد: 14.4 به 15.7 km/s.','Near escape speed, reaching farther costs little: 14.4 to 15.7 km/s.'))],
  [T2('ردیف‌های برجیس و نپتون را A و B کنید.','Mark the Jupiter and Neptune rows A and B.'),(r,s)=>two(r,s,x=>x.p.r2>5)&&r[s[0]].p.r2!==r[s[1]].p.r2]],
 quiz:[
  Q(T2('در انتقال هومان به مدار بیرونی، دو روشن‌شدن موتور چه می‌کنند؟','In an outward Hohmann transfer, what do the two burns do?'),0,[
   [T2('هر دو تندتر می‌کنند','Both speed the craft up'),T2('درست: در اوج بیضی تندی از تندی مدار مقصد کمتر است.','Right: at apoapsis the craft is slower than the target orbit speed.')],
   [T2('اول تند، دوم ترمز','Speed up, then brake'),T2('در اوج باید تندتر شد تا مدار دایره شود.','At apoapsis it must speed up to circularise.')],
   [T2('هر دو ترمز','Both brake'),T2('برای رفتن به بیرون باید انرژی افزود.','Going outward needs added energy.')]]),
  Q(T2('فضاپیما چه بخشی از بیضی انتقال را می‌پیماید؟','How much of the transfer ellipse is flown?'),1,[
   [T2('یک دور کامل','A full turn'),T2('در نیم‌دور به مدار مقصد می‌رسد.','It reaches the target after half a turn.')],
   [T2('نیم‌دور','Half'),T2('درست.','Right.')],
   [T2('یک‌چهارم','A quarter'),T2('حضیض و اوج نیم‌دور فاصله دارند.','Periapsis and apoapsis are half a turn apart.')]]),
  Q(T2('مقصد حتماً همان لحظه آنجاست؟','Is the target planet sure to be there on arrival?'),2,[
   [T2('بله همیشه','Always'),T2('سیاره هم حرکت می‌کند.','The planet moves too.')],
   [T2('بله، اگر Δv کافی باشد','Yes, with enough Δv'),T2('Δv زمان‌بندی را درست نمی‌کند.','Δv does not fix the timing.')],
   [T2('خیر، پنجره‌ی پرتاب لازم است','No, a launch window is needed'),T2('درست: فاز دو سیاره باید مناسب باشد.','Right: the planets must be phased correctly.')]],true)]},
lagrange:{refs:[
  REF(T2('فاصله‌ی L1 خورشید–زمین از زمین','Sun–Earth L1 distance from Earth'),d=>{const mu=3.986004418e14/(1.32712440018e20+3.986004418e14);return(1-mu-d.tools.lag(mu).L1)*149597870.7/1e6},1.5,'×10⁶ km',T2('NASA SOHO: نقطه‌ی L1 حدود ۱٫۵ میلیون کیلومتر از زمین (گردشده)','NASA SOHO: L1 is about 1.5 million km from Earth (rounded)'),'https://soho.nascom.nasa.gov/about/orbit.html','out',T2('منبع فقط دو رقم معنادار دارد. مدل جرم ماه را کنار زمین حساب نمی‌کند.','The source gives only two significant figures. The model does not add the Moon’s mass to the Earth’s.'))],
 ghost:0,
 cols:[col('دستگاه','system',S=>({em:T2('زمین–ماه','Earth–Moon'),se:T2('خورشید–زمین','Sun–Earth'),sj:T2('خورشید–مشتری','Sun–Jupiter'),custom:T2('دلخواه','custom')})[S.p.sys]),col('μ','μ',S=>+muOf(S).toPrecision(4)),col('L1 تا جرم کوچک','L1 from small mass',(S,d)=>R2(1-muOf(S)-lg(S,d).L1,4)),col('L2 تا جرم کوچک','L2 from small mass',(S,d)=>R2(lg(S,d).L2-1+muOf(S),4)),col('L4/L5','L4/L5',(S,d)=>lg(S,d).stable?T2('پایدار','stable'):T2('ناپایدار','unstable'))],
 steps:[
  [T2('دستگاه زمین–ماه را ثبت کنید (فاصله‌ها نسبت به فاصله‌ی دو جرم).','Record Earth–Moon (distances in units of the separation).'),r=>r.some(x=>x.p.sys==='em')],
  [T2('دستگاه خورشید–زمین را ثبت کنید.','Record Sun–Earth.'),r=>r.some(x=>x.p.sys==='se'),
   PRE(T2('با جرم کوچک‌ترِ بسیار سبک‌تر، L1 و L2 نسبت به آن کجا می‌روند؟','With a much lighter small body, where do L1 and L2 move relative to it?'),[T2('نزدیک‌تر و تقریباً متقارن','Closer and nearly symmetric'),T2('دورتر','Farther'),T2('بی‌تغییر','Unchanged')],0,
    T2('فاصله تقریباً ∛(μ/3) است: حدود 0.01 در هر دو سو.','The distance is about ∛(μ/3): about 0.01 on both sides.'))],
  [T2('«دلخواه» با μ=0.03 را ثبت کنید.','Record Custom with μ=0.03.'),r=>r.some(x=>x.p.sys==='custom'&&near(x.p.mu,.03,.0001))],
  [T2('μ را 0.05 کنید و ثبت کنید.','Set μ to 0.05 and record.'),r=>r.some(x=>x.p.sys==='custom'&&near(x.p.mu,.05,.0001)),
   PRE(T2('با μ=0.05، نقطه‌های L4 و L5 چه می‌شوند؟','At μ=0.05, what are L4 and L5?'),[T2('همچنان پایدار','Still stable'),T2('ناپایدار','Unstable'),T2('ناپدید','Gone')],1,
    T2('مرز پایداری μ≈0.0385 است؛ نقطه‌ها هستند ولی پایدار نیستند.','The stability limit is μ≈0.0385; the points exist but are not stable.'))]],
 quiz:[
  Q(T2('L1 تا L3 چگونه‌اند؟','What are L1–L3 like?'),1,[
   [T2('همیشه پایدار','Always stable'),T2('اختلال کوچک بزرگ می‌شود.','A small push grows.')],
   [T2('ناپایدار','Unstable'),T2('درست: فضاپیما باید مدارش را تصحیح کند.','Right: a spacecraft must keep correcting.')],
   [T2('فقط در μ کوچک پایدار','Stable only for small μ'),T2('این شرط برای L4 و L5 است.','That condition belongs to L4 and L5.')]]),
  Q(T2('L4 با دو جرم چه شکلی می‌سازد؟','What shape does L4 make with the two masses?'),0,[
   [T2('مثلث متساوی‌الاضلاع','An equilateral triangle'),T2('درست.','Right.')],
   [T2('خط راست','A straight line'),T2('روی خط L1 تا L3 هستند.','L1–L3 are on the line.')],
   [T2('مثلث قائم‌الزاویه','A right triangle'),T2('هر سه ضلع برابرند.','All three sides are equal.')]]),
  Q(T2('پایداری L4 از کجا می‌آید، با این‌که قله‌ی پتانسیل مؤثر است؟','L4 sits on a hill of the effective potential; why can it be stable?'),2,[
   [T2('گرانش دافعه','Repulsive gravity'),T2('گرانش همیشه جاذبه است.','Gravity only attracts.')],
   [T2('فشار نور','Light pressure'),T2('در مدل نیست.','It is not in the model.')],
   [T2('نیروی کوریولیس','The Coriolis force'),T2('درست: در چارچوب چرخان مسیر را خم می‌کند.','Right: in the rotating frame it bends the path.')]],true)]},
skycoord:{ghost:0,
 cols:[col('ستاره','star',S=>({polaris:T2('قطبی','Polaris'),sirius:T2('شباهنگ','Sirius'),custom:T2('دلخواه','custom')})[S.p.sel]||S.p.sel),col('φ°','φ°',S=>R2(S.p.lat,1)),col('LST°','LST°',S=>R2(S.p.lst,1)),col('ارتفاع°','altitude°',(S,d)=>R2(hz(S,d).alt,1)),col('سمت°','azimuth°',(S,d)=>R2(hz(S,d).az,1))],
 steps:[
  [T2('سرعت زمان را 0 کنید؛ ستاره‌ی قطبی در φ=35.7 را ثبت کنید.','Set the clock rate to 0; record Polaris at φ=35.7.'),r=>r.some(x=>sk(x,'polaris',35.7))],
  [T2('فقط φ را 60 کنید و ثبت کنید.','Change only φ to 60 and record.'),r=>r.some(x=>sk(x,'polaris',60)),
   PRE(T2('ارتفاع ستاره‌ی قطبی در φ=60 حدود چند درجه است؟','At φ=60, the altitude of Polaris is about?'),[T2('30°','30°'),T2('60°','60°'),T2('90°','90°')],1,
    T2('ارتفاع قطب آسمان برابر عرض جغرافیایی است؛ ستاره‌ی قطبی کمتر از 1° با آن فاصله دارد.','The altitude of the celestial pole equals the latitude; Polaris is within 1° of it.'))],
  [T2('شباهنگ، φ=35.7 و LST=101.3 (روی نصف‌النهار) را ثبت کنید.','Record Sirius, φ=35.7, LST=101.3 (on the meridian).'),r=>r.some(x=>sk(x,'sirius',35.7)&&near(x.p.lst,101.3,.05)),
   PRE(T2('روی نصف‌النهار، سمت شباهنگ (δ منفی) از تهران کدام است؟','On the meridian, which way is Sirius (negative δ) from Tehran?'),[T2('شمال','North'),T2('جنوب','South'),T2('شرق','East')],1,
    T2('چون δ کمتر از φ است، عبور در جنوب است: سمت 180° و ارتفاع حدود 37.6°.','Since δ is less than φ it crosses in the south: azimuth 180°, altitude about 37.6°.'))],
  [T2('دو ردیف قطبی را A و B کنید.','Mark the two Polaris rows A and B.'),(r,s)=>two(r,s,x=>x.p.sel==='polaris')&&r[s[0]].p.lat!==r[s[1]].p.lat]],
 quiz:[
  Q(T2('زاویه‌ی ساعتی H چیست؟','What is the hour angle H?'),0,[
   [T2('LST − α','LST − α'),T2('درست.','Right.')],
   [T2('α + δ','α + δ'),T2('H زمان را وارد می‌کند.','H brings in time.')],
   [T2('φ − δ','φ − δ'),T2('این به ارتفاع عبور مربوط است.','That relates to the transit altitude.')]]),
  Q(T2('ستاره کِی بالاترین ارتفاع را دارد؟','When is a star highest?'),2,[
   [T2('هنگام طلوع','At rising'),T2('آنجا ارتفاع صفر است.','Its altitude is zero then.')],
   [T2('H = 90°','H = 90°'),T2('بیشینه در H=0 است.','The maximum is at H=0.')],
   [T2('H = 0','H = 0'),T2('درست: عبور از نصف‌النهار.','Right: the meridian crossing.')]]),
  Q(T2('ناظر روی استوا ستاره‌ای دورقطبی دارد؟','Does an observer on the equator have circumpolar stars?'),1,[
   [T2('بله، همه','Yes, all of them'),T2('روی استوا ستاره‌ها طلوع و غروب دارند.','On the equator stars rise and set.')],
   [T2('خیر','No'),T2('درست: قطب‌ها روی افق‌اند.','Right: the poles lie on the horizon.')],
   [T2('فقط جنوبی‌ها','Only southern ones'),T2('دو نیمکره متقارن‌اند.','The hemispheres are symmetric.')]],true)]},
blackbody:{refs:[
  REF(T2('ثابت جابه‌جایی Wien','Wien displacement constant'),d=>d.tools.WIEN,2.897771955e-3,'m·K',T2('CODATA 2022 (NIST)، مقدار دقیق (از تعریف SI)','CODATA 2022 (NIST), exact (follows from the SI definitions)'),'https://physics.nist.gov/cuu/Constants/Table/allascii.txt','in'),
  REF(T2('ثابت استفان–بولتزمان','Stefan–Boltzmann constant'),d=>d.tools.SIG,5.670374419e-8,'W m⁻² K⁻⁴',T2('CODATA 2022 (NIST)، مقدار دقیق (از تعریف SI)','CODATA 2022 (NIST), exact (follows from the SI definitions)'),'https://physics.nist.gov/cuu/Constants/Table/allascii.txt','in')],
 ghost:1,
 cols:[col('T K','T K',S=>S.p.T),col('R R☉','R R☉',S=>R2(S.p.R,1)),col('λ قله nm','peak λ nm',(S,d)=>R2(d.tools.WIEN/S.p.T*1e9,0)),col('L L☉','L L☉',(S,d)=>+lum(S,d).toPrecision(3))],
 steps:[
  [T2('T=5000 و R=1 را ثبت کنید.','Record T=5000, R=1.'),r=>r.some(x=>x.p.T===5000&&x.p.R===1)],
  [T2('فقط T را 10000 کنید و ثبت کنید.','Change only T to 10000 and record.'),r=>r.some(x=>x.p.T===10000&&x.p.R===1),
   PRE(T2('دما دو برابر شود، درخشندگی چند برابر می‌شود؟','If the temperature doubles, the luminosity is multiplied by?'),[T2('2','2'),T2('4','4'),T2('16','16')],2,
    T2('L متناسب با T⁴ است.','L scales as T⁴.'))],
  [T2('R را 2 کنید (T=10000) و ثبت کنید.','Set R to 2 (T=10000) and record.'),r=>r.some(x=>x.p.T===10000&&x.p.R===2),
   PRE(T2('شعاع دو برابر شود، طول‌موج قله چه می‌شود؟','If the radius doubles, what happens to the peak wavelength?'),[T2('نصف','Halves'),T2('تغییر نمی‌کند','No change'),T2('دو برابر','Doubles')],1,
    T2('قله فقط به دما بستگی دارد؛ L چهار برابر می‌شود.','The peak depends on temperature only; L grows four times.'))],
  [T2('دو ردیف R=1 را A و B کنید و منحنی‌ها را ببینید.','Mark the two R=1 rows A and B and compare the curves.'),(r,s)=>two(r,s,x=>x.p.R===1)&&ords(r,s,x=>x.p.T)==='5000,10000']],
 quiz:[
  Q(T2('ستاره‌ی داغ‌تر قله‌اش کجاست؟','Where does a hotter star peak?'),0,[
   [T2('طول‌موج کوتاه‌تر','At shorter wavelength'),T2('درست: λ_max T ثابت است.','Right: λ_max T is constant.')],
   [T2('طول‌موج بلندتر','At longer wavelength'),T2('رابطه وارون است.','The relation is inverse.')],
   [T2('همان‌جا','Same place'),T2('قانون وین جابه‌جایی می‌دهد.','Wien’s law shifts it.')]]),
  Q(T2('در هر طول‌موج، جسم داغ‌تر (هم‌اندازه) چگونه می‌تابد؟','At any wavelength, how does a hotter body of equal size radiate?'),2,[
   [T2('کمتر در سرخ','Less in the red'),T2('منحنی پلانک همه‌جا بالاتر می‌رود.','Planck’s curve rises everywhere.')],
   [T2('برابر در سرخ','Equally in the red'),T2('منحنی‌ها همدیگر را قطع نمی‌کنند.','The curves never cross.')],
   [T2('بیشتر','More'),T2('درست.','Right.')]]),
  Q(T2('ستاره‌ای سرد ولی بسیار درخشان است. چه نتیجه می‌گیرید؟','A star is cool yet very luminous. What follows?'),1,[
   [T2('داده غلط است','The data are wrong'),T2('L به R² هم وابسته است.','L also depends on R².')],
   [T2('بسیار بزرگ است','It is very large'),T2('درست: مانند غول سرخ.','Right: like a red giant.')],
   [T2('بسیار نزدیک است','It is very close'),T2('درخشندگی ذاتی به فاصله بستگی ندارد.','Luminosity does not depend on distance.')]],true)]},
binary:{refs:[
  REF(T2('دامنه‌ی سرعت شعاعی خورشید از برجیس','Radial-velocity amplitude of the Sun due to Jupiter'),d=>d.tools.bin(1,1/1047.35,4332.59,.0489,0,90).K1*1000,12.5,'m/s',T2('مرور «Radial velocity technique» (arXiv 2410.11424): K = ۱۲٫۵ m/s','Review “Radial velocity technique” (arXiv 2410.11424): K = 12.5 m/s'),'https://arxiv.org/pdf/2410.11424','out',T2('ورودی‌ها: نسبت جرم خورشید به برجیس ۱۰۴۷٫۳۵، دوره‌ی ۴۳۳۲٫۵۹ روز، e=۰٫۰۴۸۹، دید از لبه‌ی مدار.','Inputs: Sun/Jupiter mass ratio 1047.35, period 4332.59 d, e=0.0489, orbit seen edge-on.'))],
 ghost:0,
 cols:[col('e','e',S=>R2(S.p.e)),col('i°','i°',S=>S.p.i),col('M₂','M₂',S=>R2(S.p.m2)),col('K₁ km/s','K₁ km/s',(S,d)=>R2(bn(S,d).K1)),col('K₂ km/s','K₂ km/s',(S,d)=>R2(bn(S,d).K2)),col('f(M)','f(M)',(S,d)=>+bn(S,d).fm.toPrecision(3))],
 steps:[
  [T2('e=0 و i=90 (M₁=1.2، M₂=0.6، P=25) را ثبت کنید.','Record e=0, i=90 (M₁=1.2, M₂=0.6, P=25).'),r=>r.some(x=>bv(x,0,90,.6))],
  [T2('فقط i را 30 کنید و ثبت کنید.','Change only i to 30 and record.'),r=>r.some(x=>bv(x,0,30,.6)),
   PRE(T2('میل از 90° به 30° برسد، K₁ چه می‌شود؟','Going from i=90° to 30°, K₁ becomes?'),[T2('نصف','Half'),T2('یک‌سوم','A third'),T2('تغییر نمی‌کند','Unchanged')],0,
    T2('K با sin i متناسب است و sin30°=0.5.','K scales with sin i and sin30°=0.5.'))],
  [T2('i=90 و M₂=1.2 را ثبت کنید.','Record i=90 with M₂=1.2.'),r=>r.some(x=>bv(x,0,90,1.2)),
   PRE(T2('اگر M₂ دو برابر شود، K₁ دقیقاً دو برابر می‌شود؟','If M₂ doubles, does K₁ exactly double?'),[T2('بله','Yes'),T2('کمتر از دو برابر','Less than double'),T2('بیشتر از دو برابر','More than double')],1,
    T2('هم سهم M₂ از مرکز جرم و هم a عوض می‌شوند: حدود 1.65 برابر.','Both the mass share and a change: about 1.65 times.'))],
  [T2('دو ردیف M₂=0.6 را A و B کنید.','Mark the two M₂=0.6 rows A and B.'),(r,s)=>two(r,s,x=>near(x.p.m2,.6,.001))&&ords(r,s,x=>x.p.i)==='30,90']],
 quiz:[
  Q(T2('نسبت K₁/K₂ برابر چیست؟','What does K₁/K₂ equal?'),2,[
   [T2('M₁/M₂','M₁/M₂'),T2('ستاره‌ی سبک‌تر تندتر می‌رود.','The lighter star moves faster.')],
   [T2('1','1'),T2('فقط برای جرم‌های برابر.','Only for equal masses.')],
   [T2('M₂/M₁','M₂/M₁'),T2('درست.','Right.')]]),
  Q(T2('از سرعت شعاعی تنها، چرا جرم دقیق به دست نمی‌آید؟','Why does radial velocity alone not give the exact mass?'),0,[
   [T2('i نامعلوم است','The inclination is unknown'),T2('درست: فقط M sin³i یا تابع جرم.','Right: only M sin³i or the mass function.')],
   [T2('دوره نامعلوم است','The period is unknown'),T2('دوره از همان منحنی پیداست.','The curve gives the period.')],
   [T2('طیف رنگ ندارد','Spectra have no colour'),T2('خط‌های طیفی جابه‌جا می‌شوند.','Spectral lines shift.')]]),
  Q(T2('منحنی سرعت غیرسینوسی نشانه‌ی چیست؟','What does a non-sinusoidal velocity curve indicate?'),1,[
   [T2('میل کم','Low inclination'),T2('میل فقط دامنه را عوض می‌کند.','Inclination only scales the amplitude.')],
   [T2('مدار خروج از مرکز دارد','An eccentric orbit'),T2('درست.','Right.')],
   [T2('جرم‌های برابر','Equal masses'),T2('شکل منحنی به e و ω بستگی دارد.','The shape depends on e and ω.')]],true)]},
cepheid:{ghost:null,
 cols:[col('P روز','P d',S=>R2(S.p.P,1)),col('m','m',S=>R2(S.p.m,1)),col('A_V','A_V',S=>R2(S.p.Av)),col('M_V','M_V',(S,d)=>R2(d.tools.cMv(S.p.P))),col('فاصله kpc','distance kpc',(S,d)=>R2(d.tools.cDist(S.p.m,S.p.P,S.p.Av)/1e3,0))],
 steps:[
  [T2('P=10، m=21 و A_V=0.2 را ثبت کنید.','Record P=10, m=21, A_V=0.2.'),r=>r.some(x=>cp(x,10,.2))],
  [T2('فقط P را 20 کنید و ثبت کنید.','Change only P to 20 and record.'),r=>r.some(x=>cp(x,20,.2)),
   PRE(T2('با همان قدر ظاهری و دوره‌ی بلندتر، ستاره کجاست؟','Same apparent magnitude, longer period: where is the star?'),[T2('دورتر','Farther'),T2('نزدیک‌تر','Nearer'),T2('همان‌جا','Same distance')],0,
    T2('ذاتاً پرنورتر است (0.73 قدر)، پس حدود 1.4 برابر دورتر است.','It is intrinsically brighter (0.73 mag), so about 1.4 times farther.'))],
  [T2('P=10 و A_V=0 را ثبت کنید.','Record P=10 with A_V=0.'),r=>r.some(x=>cp(x,10,0)),
   PRE(T2('اگر غبار را نادیده بگیریم، فاصله چه برآورد می‌شود؟','If dust is ignored, the estimated distance is?'),[T2('کمتر از واقعی','Too small'),T2('بیشتر از واقعی','Too large'),T2('بی‌تغییر','Unchanged')],1,
    T2('کم‌نوری ناشی از غبار به حساب دوری گذاشته می‌شود: حدود 10٪ بیشتر.','Dimming by dust gets counted as distance: about 10% more.'))],
  [T2('دو ردیف P=10 را A و B کنید.','Mark the two P=10 rows A and B.'),(r,s)=>two(r,s,x=>near(x.p.P,10,.01))&&r[s[0]].p.Av!==r[s[1]].p.Av]],
 quiz:[
  Q(T2('قیفاووسی چه چیزی را از دوره می‌دهد؟','What does a Cepheid’s period tell us?'),1,[
   [T2('قدر ظاهری','Apparent magnitude'),T2('آن مستقیم اندازه‌گیری می‌شود.','That is measured directly.')],
   [T2('درخشندگی ذاتی','Intrinsic brightness'),T2('درست.','Right.')],
   [T2('سرعت پس‌روی','Recession speed'),T2('از طیف می‌آید.','That comes from the spectrum.')]]),
  Q(T2('5 قدر اختلاف مدول فاصله یعنی فاصله چند برابر؟','A 5 mag larger distance modulus means a distance ratio of?'),2,[
   [T2('5','5'),T2('رابطه لگاریتمی است.','The relation is logarithmic.')],
   [T2('100','100'),T2('100 برابر شدن شار است، نه فاصله.','100 is the flux ratio, not the distance.')],
   [T2('10','10'),T2('درست.','Right.')]]),
  Q(T2('چرا قانون هابل برای کهکشان‌های خیلی نزدیک خوب کار نمی‌کند؟','Why does Hubble’s law work poorly very nearby?'),0,[
   [T2('حرکت محلی غالب است','Local motions dominate'),T2('درست.','Right.')],
   [T2('نور نمی‌رسد','Light does not arrive'),T2('نزدیک‌ها به‌خوبی دیده می‌شوند.','Nearby galaxies are easily seen.')],
   [T2('گرانش نیست','There is no gravity'),T2('برعکس، گرانش محلی مهم است.','On the contrary, local gravity matters.')]],true)]},
transit:{refs:[
  REF(T2('مدت گذر HD 209458 b','Transit duration of HD 209458 b'),d=>d.tools.tr.T14(3.52474859,8.76,86.71,.12086)*24,3.05,'h',T2('TEPCat (Keele University): مدت گذر ۰٫۱۲۷ روز','TEPCat (Keele University): transit duration 0.127 day'),'https://www.astro.keele.ac.uk/jkt/tepcat/planets/HD_209458.html','out',T2('مدل از دوره، a/R★، i و Rp/R★ نمونه حساب می‌کند؛ حل‌های منتشرشده چند درصد با هم فرق دارند.','The model uses the preset period, a/R★, i and Rp/R★; published solutions differ by a few percent.'))],
 ghost:0,
 cols:[col('تیرگی لبه','limb',S=>S.p.ld==='on'?T2('روشن','on'):T2('خاموش','off')),col('i°','i°',S=>R2(S.p.inc)),col('b','b',S=>R2(S.p.ars*Math.cos(S.p.inc*Math.PI/180),3)),col('عمق ppm','depth ppm',(S,d)=>R2(tdep(S,d),0)),col('T₁₄ h','T₁₄ h',(S,d)=>hours(d.tools.tr.T14(S.p.P,S.p.ars,S.p.inc,S.p.k))),col('T₂₃ h','T₂₃ h',(S,d)=>hours(d.tools.tr.T23(S.p.P,S.p.ars,S.p.inc,S.p.k)))],
 steps:[
  [T2('نمونه‌ی HD 209458 b (تیرگی لبه روشن) را ثبت کنید.','Record HD 209458 b with limb darkening on.'),r=>r.some(x=>tv(x,'on',86.71))],
  [T2('تیرگی لبه را خاموش کنید و ثبت کنید.','Switch limb darkening off and record.'),r=>r.some(x=>tv(x,'off',86.71)),
   PRE(T2('بدون تیرگی لبه، عمق گذر برابر چیست؟','Without limb darkening the depth equals?'),[T2('k²','k²'),T2('k','k'),T2('2k','2k')],0,
    T2('قرص یکنواخت است، پس سهم پوشیده همان نسبت مساحت‌هاست.','The disc is uniform, so the blocked share is the area ratio.'))],
  [T2('تیرگی را روشن کنید، i=84 بگذارید و ثبت کنید.','Turn it back on, set i=84 and record.'),r=>r.some(x=>tv(x,'on',84)),
   PRE(T2('مسیر به لبه نزدیک می‌شود. مدت گذر چه می‌شود؟','The path moves toward the edge. The duration becomes?'),[T2('بلندتر','Longer'),T2('کوتاه‌تر','Shorter'),T2('همان','The same')],1,
    T2('وتر کوتاه‌تر است؛ سیاره هرگز کامل داخل قرص نمی‌ماند و T₂₃ صفر می‌شود.','The chord is shorter; the planet is never fully inside the disc, so T₂₃ is zero.'))],
  [T2('دو ردیف تیرگی روشن را A و B کنید.','Mark the two limb-darkening-on rows A and B.'),(r,s)=>two(r,s,x=>x.p.ld==='on')&&r[s[0]].p.inc!==r[s[1]].p.inc]],
 quiz:[
  Q(T2('عمق گذر بیش از همه چه می‌دهد؟','What does the depth mainly give?'),2,[
   [T2('جرم سیاره','Planet mass'),T2('جرم از سرعت شعاعی می‌آید.','Mass comes from radial velocity.')],
   [T2('دمای سیاره','Planet temperature'),T2('عمق هندسی است.','Depth is geometric.')],
   [T2('نسبت شعاع‌ها','The radius ratio'),T2('درست.','Right.')]]),
  Q(T2('چرا سیاره‌ای با مدار بزرگ کمتر گذر دیده می‌شود؟','Why is a wide-orbit planet less likely to transit?'),0,[
   [T2('بازه‌ی میل مناسب تنگ‌تر است','The suitable range of tilts is narrower'),T2('درست: احتمال ≈ R★/a.','Right: the chance is about R★/a.')],
   [T2('کوچک‌تر است','It is smaller'),T2('اندازه به فاصله وابسته نیست.','Size does not depend on distance.')],
   [T2('نور نمی‌گیرد','It gets no light'),T2('گذر به نور سیاره نیاز ندارد.','A transit does not need the planet’s light.')]]),
  Q(T2('منحنی V‌شکل و کم‌عمق چه چیزی را محتمل می‌کند؟','A shallow V-shaped dip suggests?'),1,[
   [T2('گذر از مرکز','A central transit'),T2('گذر مرکزی ته پهن دارد.','A central transit has a broad bottom.')],
   [T2('گذر خراشان نزدیک لبه','A grazing transit'),T2('درست؛ شعاع از عمق تنها مطمئن نیست.','Right; the radius is then uncertain from depth alone.')],
   [T2('سیاره‌ی بسیار بزرگ مرکزی','A huge central planet'),T2('عمیق و ته‌دار می‌شد.','It would be deep with a flat floor.')]],true)]},
telescope:{ghost:1,
 cols:[col('D m','D m',S=>R2(S.p.D)),col('دید جوّی','seeing',S=>S.p.atm==='on'?R2(S.p.see,1):T2('خاموش','off')),col('حد ریلی ″','Rayleigh ″',S=>R2(1.22*S.p.lam*1e-9/S.p.D/(Math.PI/648000),3)),col('روشنایی وسط ٪','middle %',S=>Math.round(S.dip*100)),col('وضعیت','verdict',S=>S.dip<.97?T2('جدا','resolved'):T2('یک لکه','one blob'))],
 steps:[
  [T2('D=0.2، جدایی 0.8″، λ=550 و بدون جوّ را ثبت کنید.','Record D=0.2, separation 0.8″, λ=550, no atmosphere.'),r=>r.some(x=>tl(x,.2,'off'))],
  [T2('فقط D را 0.1 کنید و ثبت کنید.','Change only D to 0.1 and record.'),r=>r.some(x=>tl(x,.1,'off')),
   PRE(T2('دهانه نصف شود، دو ستاره چه می‌شوند؟','Halve the aperture: the pair?'),[T2('همچنان جدا','Stays resolved'),T2('یک لکه می‌شود','Merges into one blob'),T2('دورتر می‌شوند','Moves apart')],1,
    T2('حد ریلی از 0.69″ به 1.38″ می‌رسد که از 0.8″ بزرگ‌تر است.','The Rayleigh limit goes from 0.69″ to 1.38″, larger than 0.8″.'))],
  [T2('D=5 و «با جوّ» (1.2″) را ثبت کنید.','Record D=5 with atmosphere (1.2″).'),r=>r.some(x=>tl(x,5,'on')&&near(x.p.see,1.2,.01)),
   PRE(T2('با دهانه‌ی 5 متر و دید 1.2″، دو ستاره‌ی 0.8″ جدا می‌شوند؟','With a 5 m mirror and 1.2″ seeing, is the 0.8″ pair resolved?'),[T2('بله، دهانه بزرگ است','Yes, the mirror is large'),T2('خیر، جوّ محدود می‌کند','No, the atmosphere limits it'),T2('فقط در آبی','Only in blue')],1,
    T2('تصویر را محوشدگی جوّ تعیین می‌کند، نه پراش.','The blur of the air sets the image, not diffraction.'))],
  [T2('دو ردیف بدون جوّ را A و B کنید.','Mark the two no-atmosphere rows A and B.'),(r,s)=>two(r,s,x=>x.p.atm==='off')&&ords(r,s,x=>R2(x.p.D))==='0.1,0.2']],
 quiz:[
  Q(T2('حد پراش با دهانه چگونه است؟','How does the diffraction limit vary with aperture?'),0,[
   [T2('وارون D','As 1/D'),T2('درست: θ = 1.22λ/D.','Right: θ = 1.22λ/D.')],
   [T2('متناسب با D','As D'),T2('دهانه‌ی بزرگ‌تر ریزتر می‌بیند.','A larger mirror sees finer detail.')],
   [T2('مستقل از D','Independent of D'),T2('D در مخرج است.','D is in the denominator.')]]),
  Q(T2('کدام جدایی را بهتر می‌کند؟','What improves resolution?'),1,[
   [T2('طول‌موج بلندتر','Longer wavelength'),T2('قله‌ها پهن‌تر می‌شوند.','The peaks widen.')],
   [T2('طول‌موج کوتاه‌تر','Shorter wavelength'),T2('درست.','Right.')],
   [T2('بزرگ‌نمایی بیشتر','More magnification'),T2('جزئیاتی که ثبت نشده پدید نمی‌آید.','It cannot add detail that was not captured.')]]),
  Q(T2('مزیت دهانه‌ی بزرگ زیر جوّ چیست وقتی دید محدود می‌کند؟','When seeing limits, what does a large aperture still give?'),2,[
   [T2('تصویر تیزتر','A sharper image'),T2('تیزی را جوّ تعیین می‌کند.','The air sets the sharpness.')],
   [T2('هیچ','Nothing'),T2('نور بیشتری جمع می‌کند.','It collects more light.')],
   [T2('نور بیشتر و دیدن اجرام کم‌نور','More light, fainter objects'),T2('درست.','Right.')]],true)]}
});
}
