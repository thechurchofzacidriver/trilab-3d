/* ---------- guided labs, eighth batch: calabi, entropy, gas, galaxy, gw, grayscott, montecarlo ----------
   Same format as labs.js. Random experiments record measured values beside the exact ones; their steps never depend on a particular random number. */
{
const PRE=(q,o,a,why)=>({q,o,a,why});
const R2=(v,d=2)=>+(+v).toFixed(d);
const two=(r,s,f)=>s.length===2&&s.every(i=>f(r[i]));
const ords=(r,s,f)=>s.map(i=>f(r[i])).sort((a,b)=>a-b).join();
const P=(x,k)=>Math.round(x.p[k]*100)/100;
const O=(...x)=>x;
const q=(fa,en,right,w1,w2,at,transfer)=>{const o=[w1,w2];o.splice(at,0,right);return Q(T2(fa,en),at,o,transfer)};
const a=(fa,en,fb,fbEn)=>[T2(fa,en),T2(fb,fbEn)];
const PAT={coral:T2('مرجان','coral'),spots:T2('لکه','spots'),maze:T2('هزارتو','maze')};
Object.assign(LAB,{
calabi:{ghost:null,
 cols:[col('توان n','power n',S=>S.p.n),col('برگ‌ها','patches',S=>S.patches.length),col('α درجه','α deg',S=>R2(S.p.alpha*180/Math.PI,0)),
  col('نقطه‌های بی‌نهایت','points at infinity',S=>S.p.n),col('جنس خم کامل','genus of the full curve',S=>(S.p.n-1)*(S.p.n-2)/2)],
 steps:[
  [T2('n=4 را ثبت کنید.','Record n=4.'),r=>r.some(x=>x.p.n===4)],
  [T2('n=3 را ثبت کنید.','Record n=3.'),r=>r.some(x=>x.p.n===3),
   PRE(T2('خم درجه‌ی سه‌ی کامل (با نقطه‌های بی‌نهایت) از نظر توپولوژی چیست؟','The complete cubic curve (points at infinity included) is topologically?'),O(T2('کره','a sphere'),T2('چنبره (دونات)','a torus'),T2('دو دونات چسبیده','a two-holed torus')),1,
    T2('جنس (n−1)(n−2)/2 برای n=3 برابر 1 است: چنبره. این همان کالابی–یائوی یک‌بعدی مختلط است (برای n بزرگ‌تر، خم برشی از یک کالابی–یائوی بزرگ‌تر است).','The genus (n−1)(n−2)/2 is 1 for n=3: a torus, the one-complex-dimensional Calabi–Yau (for larger n the curve is a slice of a bigger one).'))],
  [T2('n=5 را ثبت کنید.','Record n=5.'),r=>r.some(x=>x.p.n===5),
   PRE(T2('برای n=5 چند برگ رسم می‌شود؟','How many patches are drawn for n=5?'),O(T2('5','5'),T2('10','10'),T2('25','25')),2,
    T2('هر کدام از z₁ و z₂ پنج شاخه‌ی ریشه دارند: 5×5.','z₁ and z₂ each have five root branches: 5×5.'))],
  [T2('با n=5 فقط زاویه‌ی α را عوض کنید و ثبت کنید.','Keep n=5, change only α and record.'),r=>r.some(x=>x.p.n===5&&r.some(y=>y.p.n===5&&Math.abs(y.p.alpha-x.p.alpha)>.2)),
   PRE(T2('با تغییر α کدام‌یک عوض می‌شود؟','Which changes when α changes?'),O(T2('جنس خم','the genus'),T2('فقط تصویر آن در سه‌بعد','only its picture in 3D'),T2('شمار برگ‌ها','the number of patches')),1,
    T2('α فقط راستای تصویر کردن از چهار بعد است؛ خود خم تغییر نمی‌کند.','α only picks the projection from four dimensions; the curve itself is unchanged.'))]],
 quiz:[
  q('خم مختلط z₁ⁿ+z₂ⁿ=1 چند بعد حقیقی دارد؟','How many real dimensions does the complex curve z₁ⁿ+z₂ⁿ=1 have?',
   a('دو','Two','درست: یک بعد مختلط یعنی دو بعد حقیقی.','Right: one complex dimension is two real ones.'),a('یک','One','یک بعد مختلط دو عدد حقیقی لازم دارد.','One complex dimension needs two real numbers.'),a('شش','Six','شش بعد برای کالابی–یائوی سه‌بعدی مختلط در نظریه‌ی ریسمان است.','Six is the complex threefold of string theory.'),0),
  q('چه چیزی این تصویر را از خمینه‌ی نظریه‌ی ریسمان جدا می‌کند؟','What separates this picture from the manifold of string theory?',
   a('این یک رویه‌ی دوبعدی حقیقی است، نه خمینه‌ی شش‌بعدی','It is a real 2D surface, not a 6D manifold','درست: تصویری آموزشی از همان خانواده‌ی معادله‌هاست.','Right: a teaching picture from the same family of equations.'),a('فقط رنگ آن','Only its colour','رنگ فقط برگ‌ها را جدا می‌کند.','Colour only separates the patches.'),a('هیچ؛ همان است','Nothing; it is the same','بعدها فرق دارند.','The dimensions differ.'),1),
  q('جنس خم فرمای کامل با n=4 چند است؟','What is the genus of the complete Fermat curve with n=4?',
   a('3','3','درست: (3)(2)/2 = 3.','Right: (3)(2)/2 = 3.'),a('4','4','از (n−1)(n−2)/2 استفاده کنید.','Use (n−1)(n−2)/2.'),a('6','6','تقسیم بر 2 را فراموش نکنید.','Do not forget to divide by 2.'),2,true)]},
entropy:{ghost:null,
 cols:[col('N','N',S=>S.n),col('در چپ','on the left',S=>S.l),col('S/k','S/k',S=>R2(S.S)),col('بیشینه‌ی S/k','max S/k',S=>R2(S.Sm)),col('S/S_max','S/S_max',S=>R2(S.S/S.Sm,3)),
  col('log₁₀ احتمال همه در چپ','log₁₀ chance of all left',S=>R2(-S.n*Math.log10(2)))],
 steps:[
  [T2('با N=100 حدود ده ثانیه صبر کنید و ثبت کنید.','With N=100 wait about ten seconds and record.'),r=>r.some(x=>x.p.N===100&&x.v[4]>.8),
   PRE(T2('همه از چپ شروع کرده‌اند. پس از مدتی S/S_max کجا می‌ماند؟','All start on the left. After a while S/S_max stays?'),O(T2('نزدیک 0','near 0'),T2('نزدیک 0.5','near 0.5'),T2('نزدیک 1','near 1')),2,
    T2('بیشتر آرایش‌ها نزدیک نصف–نصف‌اند، پس سیستم تقریباً همیشه آنجاست.','Most arrangements are near half and half, so the system is almost always there.'))],
  [T2('N را 4 کنید و ثبت کنید.','Set N=4 and record.'),r=>r.some(x=>x.p.N===4),
   PRE(T2('با 4 ذره، احتمال اینکه در یک لحظه همه در چپ باشند چقدر است؟','With 4 particles, the chance that all are on the left at one instant?'),O(T2('1 از 4','1 in 4'),T2('1 از 8','1 in 8'),T2('1 از 16','1 in 16')),2,
    T2('هر ذره مستقل با احتمال نصف: (½)⁴.','Each particle independently with chance one half: (½)⁴.'))],
  [T2('N را 300 کنید، چند ثانیه صبر کنید و ثبت کنید.','Set N=300, wait and record.'),r=>r.some(x=>x.p.N===300&&x.v[4]>.8),
   PRE(T2('نسبت به N=4، افت‌وخیز سهم چپ چه می‌شود؟','Compared with N=4, the fluctuation of the left fraction is?'),O(T2('بزرگ‌تر','larger'),T2('کوچک‌تر','smaller'),T2('همان','the same')),1,
    T2('انحراف معیار سهم چپ با وارون ریشه‌ی N کم می‌شود.','The spread of the left fraction falls as one over the root of N.'))],
  [T2('ردیف‌های N=4 و N=300 را A و B کنید.','Mark the N=4 and N=300 rows A and B.'),(r,s)=>two(r,s,x=>x.p.N===4||x.p.N===300)&&ords(r,s,x=>x.p.N)==='4,300']],
 quiz:[
  q('در این مدل S = k·ln W؛ W چیست؟','In this model S = k·ln W; what is W?',
   a('شمار راه‌های انتخاب ذره‌های نیمه‌ی چپ','The number of ways to pick which particles are on the left','درست: C(N، n).','Right: C(N, n).'),a('کار انجام‌شده','The work done','W اینجا شمار ریزحالت‌هاست، نه کار.','W counts microstates here, not work.'),a('شمار برخوردها','The number of collisions','ذره‌ها در این مدل با هم برخورد ندارند.','Particles do not collide in this model.'),0),
  q('چرا گاز بزرگ خودبه‌خود به نیمه‌ی چپ برنمی‌گردد؟','Why does a large gas not return to the left by itself?',
   a('ناممکن نیست، ولی بی‌اندازه نامحتمل است','It is not impossible, just overwhelmingly unlikely','درست: قانون دوم آماری است.','Right: the second law is statistical.'),a('قوانین حرکت برگشت را ممنوع می‌کنند','The laws of motion forbid it','برخورد با دیواره برگشت‌پذیر است.','Wall collisions are reversible.'),a('دیواره‌ای جلوی آن است','A partition blocks it','دیواره‌ی میانی برداشته شده است.','The partition is gone.'),2),
  q('احتمال همه در چپ برای 10 ذره تقریباً چند است؟','The chance of all on the left for 10 particles is about?',
   a('1 از 1000','1 in 1000','درست: 2¹⁰ = 1024.','Right: 2¹⁰ = 1024.'),a('1 از 20','1 in 20','احتمال‌ها ضرب می‌شوند، نه جمع.','Chances multiply, they do not add.'),a('1 از 100','1 in 100','2 به توان 10 را حساب کنید.','Work out 2 to the tenth.'),1,true)]},
gas:{ghost:null,
 cols:[col('T','T',S=>P(S,'T')),col('V','V',S=>R2(72*S.p.a)),col('N','N',S=>S.n),col('NkT/V','NkT/V',S=>R2(S.n*S.p.T/(72*S.p.a))),col('فشار اندازه‌گیری‌شده','measured P',S=>S.P==null?'…':R2(S.P)),
  col('اندازه‌گیری ÷ NkT/V','measured ÷ NkT/V',S=>S.P==null?'…':R2(S.P*72*S.p.a/(S.n*S.p.T)))],
 steps:[
  [T2('T=2، طول 4، N=200: صبر کنید تا فشار عدد شود و ثبت کنید.','T=2, length 4, N=200: wait for a pressure value, then record.'),r=>r.some(x=>gx(x,2,4,200))],
  [T2('فقط طول ظرف را 2 کنید (حجم نصف)، صبر کنید و ثبت کنید.','Set only the length to 2 (half the volume), wait and record.'),r=>r.some(x=>gx(x,2,2,200)),
   PRE(T2('حجم نصف می‌شود و دما ثابت است. فشار؟','The volume halves at fixed temperature. The pressure?'),O(T2('نصف','halves'),T2('تقریباً دو برابر','about doubles'),T2('ثابت','stays')),1,
    T2('برخوردها با دیواره بیشتر می‌شود: P تقریباً وارون V.','Wall hits become more frequent: P goes roughly as one over V.'))],
  [T2('طول را 4 و دما را 4 کنید، صبر کنید و ثبت کنید.','Length 4 and T=4; wait and record.'),r=>r.some(x=>gx(x,4,4,200)),
   PRE(T2('دمای مطلق دو برابر می‌شود. فشار؟','The absolute temperature doubles. The pressure?'),O(T2('تقریباً دو برابر','about doubles'),T2('تقریباً ریشه‌ی 2 برابر','about √2 times'),T2('چهار برابر','quadruples')),0,
    T2('تندی به نسبت ریشه‌ی 2 زیاد می‌شود، پس هم شمار ضربه‌ها و هم اندازه‌ی هر ضربه به همان نسبت زیاد می‌شود.','Speed is √2 times, so both the hit rate and each impulse grow by √2.'))],
  [T2('ردیف‌های T=2 و T=4 (طول 4) را A و B کنید.','Mark the T=2 and T=4 rows (length 4) A and B.'),(r,s)=>two(r,s,x=>x.p.a===4)&&ords(r,s,x=>x.p.T)==='2,4']],
 quiz:[
  q('فشار گاز در این مدل از کجا می‌آید؟','Where does the gas pressure come from in this model?',
   a('ضربه‌ی ذره‌ها به دیواره','Particles hitting the walls','درست.','Right.'),a('وزن ذره‌ها','The weight of the particles','مدل گرانش ندارد.','The model has no gravity.'),a('دافعه‌ی دائمی ذره‌ها','A constant repulsion','ذره‌ها فقط هنگام برخورد اثر دارند.','Particles act only on contact.'),1),
  q('چرا عدد اندازه‌گیری‌شده دقیقاً NkT/V نیست؟','Why is the measured value not exactly NkT/V?',
   a('ذره‌ها اندازه دارند و شمارشان کم و نمونه‌برداری کوتاه است','Particles have size, are few, and the sample is short','درست.','Right.'),a('قانون گاز آرمانی نادرست است','The ideal gas law is wrong','برای گاز آرمانی در حد رقیق درست است.','It holds for a dilute ideal gas.'),a('دما تعریف نشده است','Temperature has no definition','T از میانگین مربع تندی تعریف شده است.','T is defined from the mean squared speed.'),2),
  q('گازی در حجم ثابت از 300 به 600 کلوین می‌رسد. فشار آن؟','A gas at fixed volume goes from 300 K to 600 K. Its pressure?',
   a('دو برابر','Doubles','درست: P متناسب با دمای مطلق.','Right: P is proportional to absolute T.'),a('ثابت','Stays','دما فشار را تغییر می‌دهد.','Temperature changes pressure.'),a('چهار برابر','Quadruples','رابطه خطی است.','The relation is linear.'),0,true)]},
galaxy:{ghost:null,
 cols:[col('M','M',S=>S.p.M),col('ε','ε',S=>S.p.soft),col('ستاره‌ها','stars',S=>S.N),col('تندی دایره‌ای r=4','circular speed r=4',(S,d)=>R2(d.tools.vc(S.p.M,4,S.p.soft))),col('تندی دایره‌ای r=12','circular speed r=12',(S,d)=>R2(d.tools.vc(S.p.M,12,S.p.soft))),
  col('دوره r=4 (s)','period r=4 (s)',(S,d)=>R2(2*Math.PI*4/d.tools.vc(S.p.M,4,S.p.soft))),col('دوره r=12 (s)','period r=12 (s)',(S,d)=>R2(2*Math.PI*12/d.tools.vc(S.p.M,12,S.p.soft)))],
 steps:[
  [T2('مقدارهای پیش‌فرض (M=4500، ε=0.5) را ثبت کنید.','Record the defaults (M=4500, ε=0.5).'),r=>r.some(x=>ga(x,4500,.5,350))],
  [T2('فقط جرم هسته را 9000 کنید و ثبت کنید.','Change only the core mass to 9000 and record.'),r=>r.some(x=>ga(x,9000,.5,350)),
   PRE(T2('جرم هسته دو برابر می‌شود. تندی مدار دایره‌ای؟','The core mass doubles. The circular speed?'),O(T2('دو برابر','doubles'),T2('ریشه‌ی 2 برابر','√2 times'),T2('ثابت','stays')),1,
    T2('v² = GM/r (با نرمی ناچیز)، پس v با ریشه‌ی M زیاد می‌شود.','v² = GM/r (softening is tiny), so v goes as √M.'))],
  [T2('شمار ستاره‌ها را 100 کنید و ثبت کنید.','Set 100 stars and record.'),r=>r.some(x=>ga(x,9000,.5,100)),
   PRE(T2('ستاره‌ها کم می‌شوند. تندی دایره‌ای؟','There are fewer stars. The circular speed?'),O(T2('کمتر','falls'),T2('بیشتر','rises'),T2('تغییر نمی‌کند','does not change')),2,
    T2('در این مدل ستاره‌ها بر هم نیرو ندارند؛ فقط هسته می‌کشد.','Stars exert no force on each other here; only the core pulls.'))],
  [T2('ردیف‌های M=4500 و M=9000 (350 ستاره) را A و B کنید.','Mark the M=4500 and M=9000 rows (350 stars) A and B.'),(r,s)=>two(r,s,x=>x.p.count===350)&&ords(r,s,x=>x.p.M)==='4500,9000']],
 quiz:[
  q('چرا ستاره‌های درونی زودتر دور می‌زنند؟','Why do inner stars complete an orbit sooner?',
   a('هم تندترند و هم راه کوتاه‌تری دارند','They are faster and have a shorter path','درست: دوره با r^1.5 زیاد می‌شود.','Right: the period grows as r^1.5.'),a('سبک‌ترند','They are lighter','جرم ستاره در شتاب اثر ندارد.','Star mass does not affect the acceleration.'),a('همه یک دوره دارند','All share one period','چرخش این قرص صلب نیست.','The disc does not rotate rigidly.'),0),
  q('منحنی چرخش بسیاری از کهکشان‌های واقعی دور از مرکز چگونه است؟','Far from the centre, the rotation curve of many real galaxies is?',
   a('تقریباً تخت','Roughly flat','درست: نشانه‌ای برای ماده‌ی تاریک؛ این مدل آن را ندارد.','Right: evidence for dark matter, which this model omits.'),a('مانند وارون ریشه‌ی r افت می‌کند','Falls as one over root r','این رفتار مدل تک‌هسته‌ای است، نه بیشتر کهکشان‌ها.','That is this single-core model, not most galaxies.'),a('صفر','Zero','ستاره‌های بیرونی هم می‌چرخند.','Outer stars still orbit.'),2),
  q('اگر فاصله 4 برابر شود (جرم مرکزی ثابت)، تندی دایره‌ای؟','If the radius is 4 times larger (same central mass), the circular speed?',
   a('نصف','Halves','درست: v با وارون ریشه‌ی r.','Right: v goes as one over root r.'),a('یک‌چهارم','A quarter','این برای v² است.','That is v².'),a('دو برابر','Doubles','دورتر کندتر است.','Farther is slower.'),1,true)]},
gw:{ghost:null,
 cols:[col('M','M',S=>S.p.M),col('فاز','phase',S=>S.phase==='inspiral'?T2('الهام','inspiral'):S.phase==='merger'?T2('ادغام','merger'):T2('فرونشست','ringdown')),col('جدایی a','separation a',S=>R2(S.a)),
  col('بسامد موج (a.u.)','wave frequency (a.u.)',(S,d)=>R2(d.tools.fgw(S.p.M,S.a))),col('f²a³/M','f²a³/M',(S,d)=>R2(d.tools.fgw(S.p.M,S.a)**2*S.a**3/S.p.M)),
  col('t_c − t (s)','t_c − t (s)',(S,d)=>R2(d.tools.tc(S.a,S.p.dur))),col('f·(t_c−t)^⅜','f·(t_c−t)^⅜',(S,d)=>R2(d.tools.fgw(S.p.M,S.a)*d.tools.tc(S.a,S.p.dur)**.375))],
 steps:[
  [T2('«چرخه‌ی تازه» را بزنید، «در حال اجرا» را خاموش کنید و ثبت کنید.','Press “New cycle”, switch “Running” off and record.'),r=>r.some(x=>gi(x)&&x.v[2]>7)],
  [T2('در همان حالت ایست، فقط جرم کل را 9000 کنید و ثبت کنید.','Still paused, change only the total mass to 9000 and record.'),r=>r.some(x=>gi(x)&&x.p.M===9000&&r.some(y=>gi(y)&&y.p.M===4500&&y.v[2]===x.v[2])),
   PRE(T2('جدایی ثابت و جرم دو برابر. بسامد؟','Same separation, twice the mass. The frequency?'),O(T2('دو برابر','doubles'),T2('ریشه‌ی 2 برابر','√2 times'),T2('ثابت','stays')),1,
    T2('قانون کپلر: ω² = GM/a³، پس f با ریشه‌ی M زیاد می‌شود.','Kepler: ω² = GM/a³, so f goes as √M.'))],
  [T2('دوباره اجرا کنید؛ وقتی سیاه‌چاله‌ها خیلی نزدیک شدند (a کمتر از 6.5) ایست کنید و ثبت کنید.','Run again; when the holes are close (a below 6.5), pause and record.'),r=>r.some(x=>gi(x)&&x.v[2]<6.5),
   PRE(T2('جدایی کم می‌شود. بسامد موج؟','The separation shrinks. The wave frequency?'),O(T2('کم می‌شود','falls'),T2('زیاد می‌شود','rises'),T2('ثابت','stays')),1,
    T2('مدار تنگ‌تر تندتر می‌چرخد. ستون آخر را ببینید: f·(t_c−t)^⅜ ثابت مانده است.','A tighter orbit turns faster. Look at the last column: f·(t_c−t)^⅜ has not changed.'))]],
 quiz:[
  q('بسامد موج گرانشی دوتایی با بسامد مداری چه رابطه‌ای دارد؟','How does the gravitational-wave frequency of a binary relate to the orbital frequency?',
   a('دو برابر آن است','It is twice as large','درست: تابش غالب چهارقطبی است.','Right: the dominant radiation is quadrupole.'),a('برابر آن است','It is equal','در هر نیم‌دور آرایش جرم تکرار می‌شود.','The mass layout repeats every half orbit.'),a('نصف آن است','It is half','برعکس است.','It is the other way round.'),2),
  q('در نسبیت عام، چرا دو سیاه‌چاله به هم نزدیک می‌شوند؟','In general relativity, why do the two black holes approach each other?',
   a('موج گرانشی انرژی مدار را می‌برد','Gravitational waves carry orbital energy away','درست. مدل نتیجه‌ی مرتبه‌ی اول همین افت را به‌کار می‌برد: a⁴ با زمان خطی کم می‌شود.','Right. The model uses the leading-order result of that loss: a⁴ falls linearly in time.'),a('اصطکاک با فضا','Friction with space','خلأ اصطکاک ندارد.','Vacuum has no friction.'),a('جرمشان مدام زیاد می‌شود','Their mass keeps growing','جرم در الهام زیاد نمی‌شود.','Mass does not grow during inspiral.'),0),
  q('در جدایی ثابت، جرم 4 برابر می‌شود. بسامد مداری؟','At fixed separation the mass is 4 times larger. The orbital frequency?',
   a('دو برابر','Doubles','درست: ریشه‌ی 4.','Right: the root of 4.'),a('چهار برابر','Quadruples','ω² متناسب با M است.','ω² is proportional to M.'),a('16 برابر','16 times','باید ریشه گرفت.','Take the square root.'),1,true)]},
grayscott:{ghost:null,
 cols:[col('الگو','pattern',S=>PAT[S.p.pre]),col('f','f',(S,d)=>d.FK[S.p.pre][0]),col('k','k',(S,d)=>d.FK[S.p.pre][1]),col('Δ = 1−4(f+k)²/f','Δ = 1−4(f+k)²/f',(S,d)=>R2(d.tools.disc(...d.FK[S.p.pre]),3)),
  col('تکرار','iterations',S=>S.it),col('سطح نقش‌دار ٪','patterned %',(S,d)=>R2(100*d.tools.cover(S.v),1))],
 steps:[
  [T2('الگوی مرجان را پس از دست‌کم 500 تکرار ثبت کنید.','Record the coral pattern after at least 500 iterations.'),r=>r.some(x=>gs(x,'coral'))],
  [T2('الگوی لکه را پس از 500 تکرار ثبت کنید.','Record the spots pattern after 500 iterations.'),r=>r.some(x=>gs(x,'spots')),
   PRE(T2('Δ برای لکه منفی است، یعنی حالت یکنواختِ «ماده‌ی v حاضر» وجود ندارد. آیا v می‌تواند بماند؟','Δ is negative for spots: there is no uniform state with v present. Can v survive?'),O(T2('خیر، همه‌جا صفر می‌شود','No, it dies everywhere'),T2('بله، به‌صورت تکه‌های جدا','Yes, as separate patches')),1,
    T2('پخش و واکنش با هم ساختارهای موضعی می‌سازند که حالت یکنواخت ندارد.','Reaction with diffusion builds local structures that no uniform state has.'))],
  [T2('الگوی هزارتو را پس از 500 تکرار ثبت کنید.','Record the maze pattern after 500 iterations.'),r=>r.some(x=>gs(x,'maze')),
   PRE(T2('هر سه الگو از همان دو معادله‌اند. چه چیزی آن‌ها را جدا می‌کند؟','All three come from the same two equations. What separates them?'),O(T2('رنگ ماده‌ها','the colours'),T2('مقدارهای f و k','the values of f and k'),T2('اندازه‌ی شبکه','the grid size')),1,
    T2('f آهنگ تغذیه و k آهنگ حذف است؛ تغییر کوچکشان نقش را عوض می‌کند.','f is the feed rate and k the removal rate; small changes switch the pattern.'))]],
 quiz:[
  q('در واکنش u+2v → 3v ماده‌ی v چه نقشی دارد؟','In the reaction u+2v → 3v, what role does v play?',
   a('خودکاتالیزگر','Autocatalyst','درست: v تولید خودش را تند می‌کند.','Right: v speeds up its own production.'),a('بی‌اثر','Inert','v در جمله‌ی uv² هست.','v appears in the uv² term.'),a('فقط مصرف می‌شود','Only consumed','شمار v زیاد می‌شود.','The amount of v grows.'),0),
  q('چرا تفاوت سرعت پخش مهم است؟','Why does the difference in diffusion speed matter?',
   a('u تندتر می‌رسد و v موضعی می‌ماند، پس نقش می‌ماند','u arrives faster while v stays local, so patterns persist','درست: سازوکار تورینگ.','Right: the Turing mechanism.'),a('دما را تغییر می‌دهد','It changes the temperature','مدل دما ندارد.','The model has no temperature.'),a('مهم نیست','It does not matter','با پخش برابر این نقش‌ها معمولاً پدید نمی‌آیند.','With equal diffusion such patterns usually do not form.'),1),
  q('اگر v در همه‌جا صفر باشد، چه می‌شود؟','If v is zero everywhere, what happens?',
   a('همان‌طور صفر می‌ماند','It stays zero','درست: جمله‌ی uv² صفر است؛ بذر لازم است.','Right: uv² is zero; a seed is needed.'),a('خودبه‌خود نقش می‌سازد','Patterns appear by themselves','بدون v واکنشی نیست.','Without v there is no reaction.'),a('u صفر می‌شود','u vanishes','تغذیه u را به 1 می‌برد.','Feeding drives u to 1.'),2,true)]},
montecarlo:{ghost:null,
 cols:[col('N','N',S=>S.N),col('درون دایره','inside',S=>S.inside),col('برآورد π','π estimate',S=>R2(4*S.inside/S.N,4)),col('خطا','error',S=>R2(Math.abs(4*S.inside/S.N-Math.PI),4)),
  col('انحراف معیار انتظاری','expected std. dev.',S=>R2(4*Math.sqrt(Math.PI/4*(1-Math.PI/4)/S.N),4))],
 steps:[
  [T2('آهنگ را 100 کنید، «از نو» بزنید و با N بین 100 و 1000 ثبت کنید.','Set the rate to 100, restart, and record with N between 100 and 1000.'),r=>r.some(x=>x.v[0]>=100&&x.v[0]<=1000)],
  [T2('آهنگ را 3000 کنید و با N بیش از 10000 ثبت کنید.','Set the rate to 3000 and record with N above 10000.'),r=>r.some(x=>x.v[0]>10000),
   PRE(T2('اگر N صد برابر شود، خطای معمول چند برابر کوچک می‌شود؟','If N grows 100 times, the typical error shrinks by?'),O(T2('10','10'),T2('100','100'),T2('10000','10000')),0,
    T2('خطا با وارون ریشه‌ی N کم می‌شود.','The error falls as one over the root of N.'))],
  [T2('«از نو» بزنید و دوباره با N بیش از 10000 ثبت کنید.','Restart and record again with N above 10000.'),r=>r.filter(x=>x.v[0]>10000).length>=2,
   PRE(T2('اجرای دوم همان برآورد را می‌دهد؟','Does the second run give the same estimate?'),O(T2('دقیقاً همان','exactly the same'),T2('معمولاً کمی متفاوت','usually a little different')),1,
    T2('نقطه‌ها تصادفی‌اند؛ دو اجرا در اندازه‌ی انحراف معیار با هم فرق دارند.','The points are random; runs differ by about one standard deviation.'))]],
 quiz:[
  q('چرا نسبت نقطه‌های درون ربع‌دایره به π/4 نزدیک می‌شود؟','Why does the fraction inside the quarter circle approach π/4?',
   a('نسبت مساحت ربع‌دایره به مربع π/4 است','The quarter disc over the square has area ratio π/4','درست.','Right.'),a('چون محیط دایره 2πr است','Because the circumference is 2πr','اینجا مساحت اهمیت دارد.','Area is what matters here.'),a('اتفاقی است','By coincidence','از هندسه می‌آید.','It follows from geometry.'),1),
  q('یک اجرا با N بیشتر، همیشه خطای کمتری دارد؟','Does a run with larger N always have a smaller error?',
   a('نه؛ فقط خطای معمول کمتر است','No; only the typical error is smaller','درست: تصادف می‌تواند استثنا بسازد.','Right: chance allows exceptions.'),a('بله، همیشه','Yes, always','خطای یک اجرا تصادفی است.','The error of one run is random.'),a('خطا به N ربط ندارد','The error does not depend on N','انحراف معیار با N کم می‌شود.','The spread falls with N.'),0),
  q('برای نصف کردن خطای معمول، N را چند برابر کنیم؟','To halve the typical error, multiply N by?',
   a('4','4','درست: ریشه‌ی 4 برابر 2.','Right: the root of 4 is 2.'),a('2','2','خطا را فقط حدود 30 درصد کم می‌کند.','That only cuts the error by about 30%.'),a('8','8','زیاد است.','Too many.'),2,true)]}
});
function gx(x,T,l,N){return near(x.p.T,T,.001)&&near(x.p.a,l,.001)&&x.p.N===N&&typeof x.v[4]==='number'}
function ga(x,M,e,n){return x.p.M===M&&near(x.p.soft,e,.001)&&x.p.count===n}
function gi(x){return x.v[1].en==='inspiral'}
function gs(x,p){return x.p.pre===p&&x.v[4]>=500}
}
