/* ---------- guided labs for the core school experiments ----------
   Step = [text, done(rows, selected), optional prediction]. A prediction is asked before the step and revealed once it is done.
   Table values are computed here from the model parameters, so the table also cross-checks what the experiment shows. */
{
const PRE=(q,o,a,why)=>({q,o,a,why});
const R2=(v,d=2)=>+(+v).toFixed(d),DEG=Math.PI/180,G0=9.81;
const same=(a,b,e=.001)=>Math.abs(a-b)<=e;
const LIM={water:['H₂','O₂'],ammonia:['N₂','H₂'],methane:['CH₄','O₂']};
const EQ={water:'2H₂ + O₂ → 2H₂O',ammonia:'N₂ + 3H₂ → 2NH₃',methane:'CH₄ + 2O₂ → CO₂ + 2H₂O'};
const stats=S=>{let m=0,v=0;S.cnt.forEach((c,k)=>m+=c*k);m/=S.N||1;S.cnt.forEach((c,k)=>v+=c*(k-m)**2);return{m,sd:Math.sqrt(v/(S.N||1))}};
const incl=p=>{const t=p.th*DEG,N=p.m*G0*Math.cos(t),drive=p.m*G0*Math.sin(t),slides=Math.tan(t)>p.ms,f=slides?Math.min(p.mk,p.ms)*N:drive;return{N,f,slides,a:slides?(drive-f)/p.m:0}};
const snl=p=>{const s=p.n1/p.n2*Math.sin(p.t*DEG);return s>1?null:Math.asin(s)/DEG};
const zeta=p=>p.R/2*Math.sqrt(p.C/p.L);
Object.assign(LAB,{
unitcircle:{
 cols:[col('θ°','θ°',S=>Math.round(S.th/DEG)%360),col('sin θ','sin θ',S=>R2(Math.sin(S.th),3)),col('cos θ','cos θ',S=>R2(Math.cos(S.th),3)),col('sin²+cos²','sin²+cos²',S=>R2(Math.sin(S.th)**2+Math.cos(S.th)**2,3))],
 steps:[
  [T2('θ را 150° بگذارید (چرخش خودکار می‌ایستد) و «ثبت» کنید.','Set θ to 150° (the auto-spin stops) and press Record.'),r=>r.some(x=>x.v[0]===150),
   PRE(T2('در θ=150°، علامت sin و cos چیست؟','At θ=150°, what are the signs of sin and cos?'),[T2('sin مثبت، cos مثبت','sin +, cos +'),T2('sin مثبت، cos منفی','sin +, cos −'),T2('sin منفی، cos منفی','sin −, cos −')],1,
    T2('در ربع دوم y مثبت و x منفی است: sin 150° = 0.5 و cos 150° ≈ −0.87.','In the second quadrant y is positive and x negative: sin 150° = 0.5 and cos 150° ≈ −0.87.'))],
  [T2('θ را 210° کنید و ثبت کنید.','Set θ to 210° and record.'),r=>r.some(x=>x.v[0]===210)],
  [T2('دو ردیف را A و B کنید: چه چیزی در sin عوض شد و چه چیزی در cos؟','Mark the two rows A and B: what changed in sin, and what in cos?'),(r,s)=>s.length===2&&s.map(i=>r[i].v[0]).sort().join()==='150,210'],
  [T2('θ=30° را ثبت کنید و sin آن را با sin 150° بسنجید.','Record θ=30° and compare its sin with sin 150°.'),r=>r.some(x=>x.v[0]===30)]],
 quiz:[
  Q(T2('کدام دو زاویه sin برابر دارند؟','Which two angles have the same sine?'),0,[
   [T2('30° و 150°','30° and 150°'),T2('درست: هر دو نقطه ارتفاع y یکسان دارند (sin = 0.5).','Right: both points have the same height y (sin = 0.5).')],
   [T2('30° و 210°','30° and 210°'),T2('210° زیر محور x است و sin آن −0.5 است.','210° lies below the x-axis, so its sine is −0.5.')],
   [T2('30° و 330°','30° and 330°'),T2('330° هم زیر محور x است: sin 330° = −0.5.','330° is also below the x-axis: sin 330° = −0.5.')]]),
  Q(T2('ستون آخر جدول (sin²+cos²) چرا همیشه 1 است؟','Why is the last column (sin²+cos²) always 1?'),1,[
   [T2('تصادفی است','By chance'),T2('تصادف نیست؛ از شکل دایره می‌آید.','It is no accident; it comes from the circle itself.')],
   [T2('چون نقطه روی دایره‌ی شعاع 1 است (x²+y²=1)','The point lies on a circle of radius 1 (x²+y²=1)'),T2('درست: cos θ و sin θ همان x و y نقطه‌اند.','Right: cos θ and sin θ are the x and y of the point.')],
   [T2('چون θ درجه است','Because θ is in degrees'),T2('یکای زاویه در این رابطه نقشی ندارد.','The angle unit plays no role here.')]]),
  Q(T2('sin 240° چند است؟','What is sin 240°?'),0,[
   [T2('حدود −0.87','About −0.87'),T2('درست: زاویه‌ی مرجع 60° و ربع سوم است، پس −sin 60°.','Right: the reference angle is 60° in the third quadrant, so −sin 60°.')],
   [T2('−0.5','−0.5'),T2('این برای 210° یا 330° است؛ زاویه‌ی مرجع 240° برابر 60° است.','That is for 210° or 330°; the reference angle of 240° is 60°.')],
   [T2('+0.87','+0.87'),T2('علامت را بررسی کنید: ربع سوم y منفی دارد.','Check the sign: the third quadrant has negative y.')]],true)]},
derivative:{
 cols:[col('تابع','f',S=>S.f.n),col('x','x',S=>R2(S.p.x,2)),col('h','h',S=>R2(S.p.h,2)),col('شیب وتر','secant',(S,d)=>R2(d.slope(S),4)),col('f′(x)','f′(x)',S=>R2(S.f.d(S.p.x),4)),col('خطا','error',(S,d)=>R2(Math.abs(d.slope(S)-S.f.d(S.p.x)),4))],
 steps:[
  [T2('تابع sin x، x=1 و h=1.2 را ثبت کنید.','Record sin x with x=1 and h=1.2.'),r=>r.some(x=>x.v[0]==='sin x'&&same(x.p.x,1,.01)&&same(x.p.h,1.2,.01))],
  [T2('h را 0.1 کنید و ثبت کنید.','Set h to 0.1 and record.'),r=>r.some(x=>x.v[0]==='sin x'&&same(x.p.x,1,.01)&&same(x.p.h,.1,.005)),
   PRE(T2('اگر h از 1.2 به 0.1 برسد، خطای شیب وتر چه می‌شود؟','If h drops from 1.2 to 0.1, what happens to the secant-slope error?'),[T2('تقریباً همان می‌ماند','Stays about the same'),T2('خیلی کوچک‌تر می‌شود','Becomes much smaller'),T2('بزرگ‌تر می‌شود','Gets larger')],1,
    T2('خطا از حدود 0.57 به حدود 0.04 می‌رسد: وتر به مماس نزدیک می‌شود.','The error falls from about 0.57 to about 0.04: the secant approaches the tangent.'))],
  [T2('h را 0.05 کنید و ثبت کنید. خطا نسبت به h=0.1 چند برابر شد؟','Set h to 0.05 and record. By what factor did the error change relative to h=0.1?'),r=>r.some(x=>x.v[0]==='sin x'&&same(x.p.x,1,.01)&&same(x.p.h,.05,.005))],
  [T2('ردیف‌های h=0.1 و h=0.05 را A و B کنید.','Mark the h=0.1 and h=0.05 rows as A and B.'),(r,s)=>s.length===2&&s.every(i=>r[i].v[0]==='sin x')&&s.map(i=>r[i].p.h).sort((a,b)=>a-b).join()==='0.05,0.1']],
 quiz:[
  Q(T2('خطای شیب وتر رو به جلو چه رابطه‌ای با h دارد؟','How does the forward secant error depend on h?'),1,[
   [T2('متناسب با h²','Proportional to h²'),T2('این برای وتر متقارن (مرکزی) درست است، نه رو به جلو.','That holds for the symmetric (central) difference, not the forward one.')],
   [T2('تقریباً متناسب با h','About proportional to h'),T2('درست: نصف شدن h خطا را تقریباً نصف می‌کند.','Right: halving h roughly halves the error.')],
   [T2('مستقل از h','Independent of h'),T2('اگر مستقل بود، h→0 کمکی نمی‌کرد.','If it were independent, h→0 would not help.')]]),
  Q(T2('وقتی h→0، شیب وتر به چه میل می‌کند؟','As h→0, the secant slope tends to?'),0,[
   [T2('شیب مماس، یعنی f′(x)','The tangent slope, f′(x)'),T2('درست: همین تعریف مشتق است.','Right: that is the definition of the derivative.')],
   [T2('صفر','Zero'),T2('شیب مماس لزوماً صفر نیست.','The tangent slope need not be zero.')],
   [T2('بی‌نهایت','Infinity'),T2('برای تابع هموار حد متناهی است.','For a smooth function the limit is finite.')]]),
  Q(T2('برای f=x²/4 در x=2 با h=1 شیب وتر چند است؟ (با تابع x²/4 بسنجید)','For f=x²/4 at x=2 with h=1, what is the secant slope? (check with the x²/4 function)'),0,[
   [T2('1.25','1.25'),T2('درست: (9/4 − 1)/1 = 1.25، یعنی f′(2)=1 به‌اضافه‌ی h/4.','Right: (9/4 − 1)/1 = 1.25, which is f′(2)=1 plus h/4.')],
   [T2('1','1'),T2('این خودِ مشتق است، نه شیب وتر با h=1.','That is the derivative itself, not the secant at h=1.')],
   [T2('1.5','1.5'),T2('f(3)=2.25 و f(2)=1؛ تفاضل 1.25 است.','f(3)=2.25 and f(2)=1; the difference is 1.25.')]],true)]},
galton:{ghost:0,
 cols:[col('n','n',S=>S.p.n),col('p','p',S=>S.p.p),col('گلوله','balls',S=>S.N),col('میانگین','mean',S=>R2(stats(S).m,2)),col('np','np',S=>R2(S.p.n*S.p.p,2)),col('σ مشاهده‌شده','σ observed',S=>R2(stats(S).sd,2)),col('√(np(1−p))','√(np(1−p))',S=>R2(Math.sqrt(S.p.n*S.p.p*(1-S.p.p)),2))],
 steps:[
  [T2('n=10 و p=0.5: «۲۰۰ گلوله یکجا» را بزنید و ثبت کنید.','With n=10 and p=0.5, press “Drop 200 at once” and record.'),r=>r.some(x=>x.p.n===10&&same(x.p.p,.5)&&x.v[2]>=150),
   PRE(T2('میانگین جایگاه گلوله‌ها بعد از ۲۰۰ گلوله تقریباً چند است؟','About what will the mean landing bin be after 200 balls?'),[T2('2.5','2.5'),T2('5','5'),T2('10','10')],1,
    T2('میانگین دوجمله‌ای np = 10×0.5 = 5 است؛ ستون «میانگین» به آن نزدیک می‌شود.','The binomial mean is np = 10×0.5 = 5; the mean column comes close to it.'))],
  [T2('p را 0.8 کنید (صحنه از نو می‌شود)، ۲۰۰ گلوله بریزید و ثبت کنید.','Set p to 0.8 (the board restarts), drop 200 balls and record.'),r=>r.some(x=>x.p.n===10&&same(x.p.p,.8)&&x.v[2]>=150),
   PRE(T2('با p=0.8 میانگین چه می‌شود؟','With p=0.8, what happens to the mean?'),[T2('همچنان حدود 5','Still about 5'),T2('حدود 8','About 8'),T2('حدود 2','About 2')],1,
    T2('np = 10×0.8 = 8: توده‌ی گلوله‌ها به سمت راست می‌رود.','np = 10×0.8 = 8: the mass of balls shifts to the right.'))],
  [T2('دو ردیف را A و B کنید و میانگین و σ را مقایسه کنید.','Mark the two rows A and B and compare mean and σ.'),(r,s)=>s.length===2&&s.every(i=>r[i].v[2]>=150)&&s.map(i=>r[i].p.p).sort().join()==='0.5,0.8'],
  [T2('n=14 و p=0.5 را با ۲۰۰ گلوله ثبت کنید و σ را با √(np(1−p)) بسنجید.','Record n=14, p=0.5 with 200 balls and compare σ with √(np(1−p)).'),r=>r.some(x=>x.p.n===14&&same(x.p.p,.5)&&x.v[2]>=150)]],
 quiz:[
  Q(T2('میانگین نظری تعداد حرکت‌های «راست» در n ردیف چیست؟','What is the theoretical mean number of “right” moves in n rows?'),1,[
   [T2('n','n'),T2('این وقتی است که p=1.','That is only when p=1.')],
   [T2('np','np'),T2('درست: هر ردیف به‌طور میانگین p راست‌رو می‌دهد.','Right: each row contributes p on average.')],
   [T2('n/2 همیشه','Always n/2'),T2('این فقط برای p=0.5 درست است.','That holds only for p=0.5.')]]),
  Q(T2('با p=0.8 شکل توزیع چگونه است؟','With p=0.8, what does the distribution look like?'),0,[
   [T2('قله سمت راست و دم بلندتر سمت چپ','Peak on the right, longer tail on the left'),T2('درست: چولگی منفی.','Right: negative skew.')],
   [T2('متقارن حول 5','Symmetric about 5'),T2('تقارن فقط برای p=0.5 است.','Symmetry holds only for p=0.5.')],
   [T2('مسطح','Flat'),T2('اثر نمونه‌گیری تصادفی هم باشد، شکل زنگی می‌ماند.','Even with sampling noise the bell shape remains.')]]),
  Q(T2('برای n=12 و p=0.25، میانگین و σ نظری چیست؟','For n=12 and p=0.25, what are the theoretical mean and σ?'),0,[
   [T2('میانگین 3 و σ=1.5','Mean 3, σ=1.5'),T2('درست: np=3 و √(12×0.25×0.75)=1.5.','Right: np=3 and √(12×0.25×0.75)=1.5.')],
   [T2('میانگین 3 و σ=2.25','Mean 3, σ=2.25'),T2('2.25 واریانس است؛ σ جذر آن است.','2.25 is the variance; σ is its square root.')],
   [T2('میانگین 6 و σ=1.5','Mean 6, σ=1.5'),T2('میانگین np است نه n/2.','The mean is np, not n/2.')]],true)]},
pend:{
 cols:[col('میرایی','damping',S=>S.p.damp),col('دوقلو','twin',S=>S.p.twin?1:0),col('t (s)','t (s)',S=>R2(S.t,1)),col('E/E₀','E/E₀',S=>R2(S.E/S.E0,3)),col('|Δθ₁| (rad)','|Δθ₁| (rad)',S=>R2(Math.abs(S.th[0]-S.th2[0]),3))],
 steps:[
  [T2('میرایی را 0 نگه دارید، حدود ۵ ثانیه صبر کنید و ثبت کنید.','Keep damping at 0, wait about 5 seconds and record.'),r=>r.some(x=>x.p.damp===0&&x.v[2]>=5),
   PRE(T2('بدون میرایی، انرژی کل نسبت به E₀ بعد از چند ثانیه چه می‌شود؟','With no damping, what happens to the total energy relative to E₀ after a few seconds?'),[T2('حدود 1 می‌ماند','Stays about 1'),T2('کم می‌شود','Decreases'),T2('زیاد می‌شود','Increases')],0,
    T2('بدون اصطکاک انرژی پایسته است: E/E₀ ≈ 1 (فقط خطای بسیار کوچک عددی).','Without friction energy is conserved: E/E₀ ≈ 1 (only tiny numerical error).'))],
  [T2('«دوقلوی آشوب» را روشن کنید، حدود ۱۵ ثانیه صبر کنید و ثبت کنید.','Turn on the chaos twin, wait about 15 seconds and record.'),r=>r.some(x=>x.v[1]===1&&x.v[2]>=15&&x.v[4]>.05),
   PRE(T2('دو آونگ با اختلاف آغازین ۰٫۰۰۱ رادیان؛ بعد از ۱۵ ثانیه اختلاف زاویه‌ی نخست؟','Two pendulums differ by 0.001 rad at the start; after 15 s the difference in the first angle is?'),[T2('هنوز حدود 0.001','Still about 0.001'),T2('حدود 0.01','About 0.01'),T2('از مرتبه‌ی 1 رادیان','Of order 1 rad')],2,
    T2('اختلاف نمایی رشد می‌کند: وابستگی حساس به شرایط اولیه، نشانه‌ی آشوب.','The difference grows exponentially: sensitive dependence on initial conditions, the mark of chaos.'))],
  [T2('میرایی را 0.1 کنید، تا حداقل ۵ ثانیه صبر کنید و ثبت کنید.','Set damping to 0.1, wait at least 5 seconds and record.'),r=>r.some(x=>x.p.damp>=.05&&x.v[2]>=5&&x.v[3]<.95)],
  [T2('ردیف بدون میرایی و ردیف با میرایی را A و B کنید.','Mark the undamped row and the damped row as A and B.'),(r,s)=>s.length===2&&s.some(i=>r[i].p.damp===0)&&s.some(i=>r[i].p.damp>=.05)]],
 quiz:[
  Q(T2('چرا دو آونگ تقریباً یکسان از هم جدا می‌شوند؟','Why do two almost identical pendulums drift apart?'),1,[
   [T2('معادله‌ها تصادفی‌اند','The equations are random'),T2('معادله‌ها کاملاً قطعی‌اند.','The equations are fully deterministic.')],
   [T2('خطای کوچک اولیه نمایی رشد می‌کند','A tiny initial error grows exponentially'),T2('درست: این همان آشوب قطعی است.','Right: that is deterministic chaos.')],
   [T2('اصطکاک آن‌ها را جدا می‌کند','Friction separates them'),T2('در میرایی صفر هم جدا می‌شوند.','They separate even with zero damping.')]]),
  Q(T2('آیا آونگ دوگانه «تصادفی» است؟','Is the double pendulum “random”?'),0,[
   [T2('نه؛ قطعی است ولی پیش‌بینی بلندمدتش عملاً ناممکن','No; it is deterministic but long-term prediction is practically impossible'),T2('درست: هر خطای اندازه‌گیری بزرگ می‌شود.','Right: any measurement error gets amplified.')],
   [T2('بله، شانسی حرکت می‌کند','Yes, it moves by chance'),T2('همان شرایط اولیه همیشه همان مسیر را می‌دهد.','The same initial conditions always give the same path.')],
   [T2('فقط وقتی میرایی دارد','Only with damping'),T2('میرایی آشوب را معمولاً کم می‌کند، نه ایجاد.','Damping usually reduces chaos rather than creating it.')]]),
  Q(T2('اگر اختلاف آغازین 10 برابر کوچک‌تر باشد (۰٫۰۰۰۱)، رسیدن به اختلاف مشخص چه می‌شود؟','If the initial difference were 10 times smaller (0.0001), what happens to the time needed to reach a given difference?'),1,[
   [T2('۱۰ برابر طولانی‌تر','10 times longer'),T2('رشد نمایی است؛ نه خطی.','Growth is exponential, not linear.')],
   [T2('فقط یک مقدار ثابت (ln10 تقسیم بر نرخ رشد) بیشتر','Only a fixed amount longer (ln 10 divided by the growth rate)'),T2('درست: لگاریتم یک ضرب ۱۰ را به یک جمع ثابت تبدیل می‌کند.','Right: the logarithm turns a factor of 10 into a fixed addition.')],
   [T2('بی‌تغییر','Unchanged'),T2('اختلاف کوچک‌تر زمان بیشتری می‌خواهد.','A smaller start needs more time.')]],true)]},
incline:{ghost:0,
 cols:[col('θ°','θ°',S=>S.p.th),col('μs','μs',S=>S.p.ms),col('μk','μk',S=>S.p.mk),col('m kg','m kg',S=>S.p.m),col('وضعیت','state',S=>incl(S.p).slides?T2('لغزان','sliding'):T2('ساکن','at rest')),col('a m/s²','a m/s²',S=>R2(incl(S.p).a,2)),col('N','N',S=>R2(incl(S.p).N,1)),col('اصطکاک N','friction N',S=>R2(incl(S.p).f,1))],
 steps:[
  [T2('با μs=0.5 و μk=0.3، θ را 25° کنید و ثبت کنید.','With μs=0.5 and μk=0.3, set θ to 25° and record.'),r=>r.some(x=>x.p.th===25&&same(x.p.ms,.5)&&same(x.p.mk,.3)),
   PRE(T2('در θ=25° جعبه می‌لغزد؟','Does the block slide at θ=25°?'),[T2('می‌لغزد','It slides'),T2('ساکن می‌ماند','It stays at rest')],1,
    T2('tan 25° ≈ 0.47 < μs = 0.5 ⇒ ساکن. اصطکاک ایستایی دقیقاً mg sin θ را خنثی می‌کند.','tan 25° ≈ 0.47 < μs = 0.5 ⇒ at rest. Static friction exactly cancels mg sin θ.'))],
  [T2('θ را 30° کنید و ثبت کنید.','Set θ to 30° and record.'),r=>r.some(x=>x.p.th===30&&same(x.p.ms,.5)&&same(x.p.mk,.3)&&x.p.m===2)],
  [T2('در θ=30° جرم را 4 kg کنید و ثبت کنید.','At θ=30° set the mass to 4 kg and record.'),r=>r.some(x=>x.p.th===30&&same(x.p.ms,.5)&&same(x.p.mk,.3)&&x.p.m===4),
   PRE(T2('اگر جرم دو برابر شود، شتاب لغزش چه می‌شود؟','If the mass doubles, what happens to the sliding acceleration?'),[T2('دو برابر','Doubles'),T2('نصف','Halves'),T2('تغییر نمی‌کند','Unchanged')],2,
    T2('a = g(sin θ − μk cos θ): جرم حذف می‌شود.','a = g(sin θ − μk cos θ): the mass cancels.'))],
  [T2('ردیف‌های 2 kg و 4 kg را A و B کنید.','Mark the 2 kg and 4 kg rows as A and B.'),(r,s)=>s.length===2&&s.every(i=>r[i].p.th===30)&&s.map(i=>r[i].p.m).sort().join()==='2,4']],
 quiz:[
  Q(T2('کدام شرط لغزش جعبه است؟','Which condition makes the block slide?'),1,[
   [T2('μs > sin θ','μs > sin θ'),T2('شرط درست tan θ > μs است.','The correct condition is tan θ > μs.')],
   [T2('tan θ > μs','tan θ > μs'),T2('درست: mg sin θ از بیشینه‌ی اصطکاک ایستایی μs·mg cos θ بیشتر می‌شود.','Right: mg sin θ exceeds the maximum static friction μs·mg cos θ.')],
   [T2('جرم از حدی بیشتر شود','The mass exceeds some limit'),T2('جرم در شرط لغزش حذف می‌شود.','Mass cancels from the condition.')]]),
  Q(T2('جعبه ساکن است (θ=25°). نیروی اصطکاک چقدر است؟','The block is at rest (θ=25°). How large is the friction force?'),1,[
   [T2('μs·N','μs·N'),T2('این فقط بیشینه‌ی ممکن است.','That is only the maximum possible.')],
   [T2('mg sin θ','mg sin θ'),T2('درست: ستون اصطکاک جدول با آن برابر است.','Right: the table’s friction column equals it.')],
   [T2('صفر','Zero'),T2('بدون اصطکاک جعبه می‌لغزید.','Without friction it would slide.')]]),
  Q(T2('θ=40°، μs=0.5 و μk=0.2: شتاب چند است؟','θ=40°, μs=0.5 and μk=0.2: what is the acceleration?'),0,[
   [T2('حدود 4.8 m/s²','About 4.8 m/s²'),T2('درست: 9.81(sin40° − 0.2 cos40°) ≈ 4.8.','Right: 9.81(sin40° − 0.2 cos40°) ≈ 4.8.')],
   [T2('حدود 6.3 m/s²','About 6.3 m/s²'),T2('این g sin θ است؛ اصطکاک را نادیده گرفته‌اید.','That is g sin θ; friction was ignored.')],
   [T2('حدود 2.5 m/s²','About 2.5 m/s²'),T2('به‌جای μk از μs استفاده کرده‌اید.','You used μs instead of μk.')]],true)]},
collision:{ghost:0,
 cols:[col('m₁','m₁',S=>S.p.m1),col('m₂','m₂',S=>S.p.m2),col('v₁','v₁',S=>S.p.v1),col('v₂','v₂',S=>S.p.v2),col('e','e',S=>S.p.e),col('برخورد شد؟','collided?',S=>S.hit?1:0),col('v₁′','v₁′',S=>R2(S.u1,2)),col('v₂′','v₂′',S=>R2(S.u2,2)),col('تکانه','momentum',S=>R2(S.p.m1*S.u1+S.p.m2*S.u2,2)),col('K/K₀','K/K₀',S=>{const k0=(S.p.m1*S.p.v1**2+S.p.m2*S.p.v2**2)/2;return k0?R2((S.p.m1*S.u1**2+S.p.m2*S.u2**2)/2/k0,2):1})],
 steps:[
  [T2('m₂ را 1 کنید (e=1، v₂=0) و پس از برخورد ثبت کنید.','Set m₂ to 1 (e=1, v₂=0) and record after the collision.'),r=>r.some(x=>x.v[5]===1&&x.p.m1===1&&x.p.m2===1&&x.p.v1===3&&x.p.v2===0&&x.p.e===1),
   PRE(T2('دو ارابه‌ی هم‌جرم، برخورد کشسان، ارابه‌ی ۲ ساکن: بعد از برخورد؟','Two equal carts, elastic collision, cart 2 at rest: what happens?'),[T2('ارابه‌ی ۱ می‌ایستد و ارابه‌ی ۲ با تندی ۳ می‌رود','Cart 1 stops and cart 2 leaves at speed 3'),T2('هر دو با تندی ۱٫۵ می‌روند','Both move at 1.5'),T2('ارابه‌ی ۱ برمی‌گردد','Cart 1 bounces back')],0,
    T2('جابه‌جایی کامل تکانه و انرژی: v₁′=0 و v₂′=3.','Complete transfer of momentum and energy: v₁′=0 and v₂′=3.'))],
  [T2('e=0، m₁=1، m₂=2، v₁=3، v₂=0: پس از برخورد ثبت کنید.','With e=0, m₁=1, m₂=2, v₁=3, v₂=0, record after the collision.'),r=>r.some(x=>x.v[5]===1&&x.p.e===0&&x.p.m1===1&&x.p.m2===2&&x.p.v1===3&&x.p.v2===0),
   PRE(T2('در برخورد کاملاً ناکشسان، سرعت مشترک بعد از برخورد؟','In a perfectly inelastic collision, the common speed afterwards is?'),[T2('1','1'),T2('1.5','1.5'),T2('3','3')],0,
    T2('تکانه پایسته است: (1×3)/(1+2) = 1 m/s.','Momentum is conserved: (1×3)/(1+2) = 1 m/s.'))],
  [T2('دو ردیف برخوردشده را A و B کنید: تکانه و K/K₀ را مقایسه کنید.','Mark the two collided rows A and B: compare momentum and K/K₀.'),(r,s)=>s.length===2&&s.every(i=>r[i].v[5]===1)&&s.map(i=>r[i].p.e).sort().join()==='0,1']],
 quiz:[
  Q(T2('در برخورد کاملاً ناکشسان کدام کمیت پایسته است؟','Which quantity is conserved in a perfectly inelastic collision?'),1,[
   [T2('انرژی جنبشی','Kinetic energy'),T2('بخشی از انرژی جنبشی تلف می‌شود؛ K/K₀ کمتر از 1 است.','Part of the kinetic energy is lost; K/K₀ is below 1.')],
   [T2('تکانه','Momentum'),T2('درست: ستون تکانه در هر دو ردیف برابر است.','Right: the momentum column is equal in both rows.')],
   [T2('هیچ‌کدام','Neither'),T2('تکانه‌ی سامانه‌ی بسته پایسته است.','The momentum of a closed system is conserved.')]]),
  Q(T2('برای m₁=1، m₂=2، v₁=3 و e=0، نسبت K/K₀ چند است؟','For m₁=1, m₂=2, v₁=3 and e=0, what is K/K₀?'),0,[
   [T2('1/3','1/3'),T2('درست: K پس از برخورد 1.5 J و K₀ = 4.5 J است.','Right: K afterwards is 1.5 J and K₀ = 4.5 J.')],
   [T2('1/2','1/2'),T2('K پس از برخورد (3×1²)/2 = 1.5 J است.','K afterwards is (3×1²)/2 = 1.5 J.')],
   [T2('2/3','2/3'),T2('این سهم تلف‌شده است، نه سهم باقی‌مانده.','That is the lost share, not the remaining one.')]]),
  Q(T2('m₁=2، m₂=1، v₁=3، v₂=0 و e=1: سرعت‌های پس از برخورد؟','m₁=2, m₂=1, v₁=3, v₂=0 and e=1: velocities afterwards?'),0,[
   [T2('v₁′=1 و v₂′=4','v₁′=1 and v₂′=4'),T2('درست: تکانه 6 و انرژی 9 J هر دو پایسته‌اند.','Right: momentum 6 and energy 9 J are both conserved.')],
   [T2('v₁′=0 و v₂′=3','v₁′=0 and v₂′=3'),T2('این پاسخ دو جرم برابر است.','That is the equal-mass answer.')],
   [T2('v₁′=2 و v₂′=2','v₁′=2 and v₂′=2'),T2('این برخورد کاملاً ناکشسان است (e=0).','That is the perfectly inelastic case (e=0).')]],true)]},
lens:{ghost:0,
 cols:[col('عدسی','lens',S=>S.p.kind==='div'?T2('واگرا','diverging'):T2('همگرا','converging')),col('|f| cm','|f| cm',S=>S.p.f),col('dₒ cm','dₒ cm',S=>S.p.d),col('dᵢ cm','dᵢ cm',(S,d)=>{const s=d.solve(S.p);return isFinite(s.di)?R2(s.di,2):'∞'}),col('m','m',(S,d)=>{const s=d.solve(S.p);return isFinite(s.di)?R2(s.m,2):'∞'}),col('تصویر','image',(S,d)=>{const s=d.solve(S.p);return !isFinite(s.di)?T2('در بی‌نهایت','at infinity'):s.di>0?T2('حقیقی، وارونه','real, inverted'):T2('مجازی، مستقیم','virtual, upright')})],
 steps:[
  [T2('عدسی همگرا با |f|=2.5 و dₒ=5 را ثبت کنید.','Record the converging lens with |f|=2.5 and dₒ=5.'),r=>r.some(x=>x.p.kind==='conv'&&same(x.p.f,2.5,.01)&&same(x.p.d,5,.01)),
   PRE(T2('جسم در دو برابر فاصله‌ی کانونی: تصویر چگونه است؟','With the object at twice the focal length, what is the image like?'),[T2('حقیقی، وارونه، هم‌اندازه','Real, inverted, same size'),T2('مجازی، مستقیم، بزرگ‌تر','Virtual, upright, larger'),T2('حقیقی، مستقیم، کوچک‌تر','Real, upright, smaller')],0,
    T2('dᵢ = 5 و m = −1: همان اندازه و وارونه.','dᵢ = 5 and m = −1: same size, inverted.'))],
  [T2('dₒ را 1.5 کنید (داخل فاصله‌ی کانونی) و ثبت کنید.','Set dₒ to 1.5 (inside the focal length) and record.'),r=>r.some(x=>x.p.kind==='conv'&&same(x.p.f,2.5,.01)&&same(x.p.d,1.5,.01)),
   PRE(T2('جسم داخل فاصله‌ی کانونی عدسی همگرا: تصویر؟','Object inside the focal length of a converging lens: the image is?'),[T2('حقیقی و وارونه','Real and inverted'),T2('مجازی، مستقیم و بزرگ‌تر','Virtual, upright and larger'),T2('تصویری تشکیل نمی‌شود','No image forms')],1,
    T2('dᵢ = −3.75 و m = 2.5: ذره‌بین همین کار را می‌کند.','dᵢ = −3.75 and m = 2.5: a magnifying glass does exactly this.'))],
  [T2('عدسی واگرا را با |f|=2.5 و dₒ=5 ثبت کنید.','Record the diverging lens with |f|=2.5 and dₒ=5.'),r=>r.some(x=>x.p.kind==='div'&&same(x.p.f,2.5,.01)&&same(x.p.d,5,.01))],
  [T2('ردیف‌های همگرا با dₒ=1.5 و dₒ=5 را A و B کنید.','Mark the converging rows with dₒ=1.5 and dₒ=5 as A and B.'),(r,s)=>s.length===2&&s.every(i=>r[i].p.kind==='conv')&&s.map(i=>+r[i].p.d).sort((a,b)=>a-b).join()==='1.5,5']],
 quiz:[
  Q(T2('عدسی واگرا همیشه چه تصویری می‌دهد؟','What image does a diverging lens always give?'),2,[
   [T2('حقیقی و وارونه','Real and inverted'),T2('تصویر حقیقی با واگرا تشکیل نمی‌شود.','A diverging lens forms no real image.')],
   [T2('مجازی و بزرگ‌تر','Virtual and larger'),T2('بزرگ‌نمایی آن کمتر از 1 است.','Its magnification is below 1.')],
   [T2('مجازی، مستقیم و کوچک‌تر','Virtual, upright and smaller'),T2('درست: dᵢ منفی و |m| < 1.','Right: dᵢ is negative and |m| < 1.')]]),
  Q(T2('عدسی همگرا چه زمانی تصویر مجازی می‌دهد؟','When does a converging lens give a virtual image?'),0,[
   [T2('وقتی dₒ < f','When dₒ < f'),T2('درست: 1/f − 1/dₒ منفی می‌شود.','Right: 1/f − 1/dₒ turns negative.')],
   [T2('وقتی dₒ > 2f','When dₒ > 2f'),T2('آن‌جا تصویر حقیقی و کوچک‌تر است.','There the image is real and smaller.')],
   [T2('هرگز','Never'),T2('ذره‌بین نمونه‌ی تصویر مجازی عدسی همگراست.','A magnifier is a virtual image from a converging lens.')]]),
  Q(T2('|f|=2 و dₒ=3 (همگرا): dᵢ و m؟','|f|=2 and dₒ=3 (converging): dᵢ and m?'),0,[
   [T2('dᵢ=6 و m=−2','dᵢ=6 and m=−2'),T2('درست: 1/dᵢ = 1/2 − 1/3 = 1/6.','Right: 1/dᵢ = 1/2 − 1/3 = 1/6.')],
   [T2('dᵢ=1.2 و m=−0.4','dᵢ=1.2 and m=−0.4'),T2('این از جمع وارون‌ها به‌جای تفاضل می‌آید.','That comes from adding the reciprocals instead of subtracting.')],
   [T2('dᵢ=−6 و m=2','dᵢ=−6 and m=2'),T2('dₒ > f است، پس تصویر حقیقی است.','dₒ > f, so the image is real.')]],true)]},
refraction:{refs:[
  REF(T2('ضریب شکست آب','Refractive index of water'),()=>1.33,1.333,'',T2('فهرست ضریب‌های شکست (Wikipedia): آب ۱٫۳۳۳ در ۵۸۹٫۲۹ nm و ۲۰°C','List of refractive indices (Wikipedia): water 1.333 at 589.29 nm and 20°C'),'https://en.wikipedia.org/wiki/List_of_refractive_indices','in',T2('لغزنده با گام ۰٫۰۱ کار می‌کند؛ نزدیک‌ترین مقدار ۱٫۳۳ است. ضریب شکست به طول‌موج و دما بستگی دارد.','The slider steps by 0.01, so the nearest setting is 1.33. The index depends on wavelength and temperature.')),
  REF(T2('ضریب شکست الماس','Refractive index of diamond'),()=>2.42,2.417,'',T2('فهرست ضریب‌های شکست (Wikipedia): الماس ۲٫۴۱۷ در ۵۸۹٫۲۹ nm','List of refractive indices (Wikipedia): diamond 2.417 at 589.29 nm'),'https://en.wikipedia.org/wiki/List_of_refractive_indices','in',T2('بیشینه‌ی لغزنده ۲٫۴۲ است.','The slider maximum is 2.42.'))],
 ghost:0,
 cols:[col('θ₁°','θ₁°',S=>S.p.t),col('n₁','n₁',S=>S.p.n1),col('n₂','n₂',S=>S.p.n2),col('θ₂°','θ₂°',S=>{const a=snl(S.p);return a==null?T2('بازتاب کلی','total reflection'):R2(a,1)}),col('n₁ sin θ₁','n₁ sin θ₁',S=>R2(S.p.n1*Math.sin(S.p.t*DEG),3)),col('n₂ sin θ₂','n₂ sin θ₂',S=>{const a=snl(S.p);return a==null?'—':R2(S.p.n2*Math.sin(a*DEG),3)})],
 steps:[
  [T2('هوا (n₁=1) به شیشه (n₂=1.5) با θ₁=45° را ثبت کنید.','Record air (n₁=1) to glass (n₂=1.5) at θ₁=45°.'),r=>r.some(x=>x.p.t===45&&same(x.p.n1,1)&&same(x.p.n2,1.5)),
   PRE(T2('هنگام ورود از هوا به شیشه، پرتو نسبت به خط عمود؟','Entering glass from air, the ray bends relative to the normal:'),[T2('به سمت عمود می‌شکند','Towards the normal'),T2('از عمود دور می‌شود','Away from the normal'),T2('نمی‌شکند','It does not bend')],0,
    T2('محیط غلیظ‌تر (n بزرگ‌تر): sin θ₂ = sin 45°/1.5 ⇒ θ₂ ≈ 28.1°.','Denser medium (larger n): sin θ₂ = sin 45°/1.5 ⇒ θ₂ ≈ 28.1°.'))],
  [T2('رسانه‌ها را جابه‌جا کنید (شیشه به هوا) و با θ₁=45° ثبت کنید.','Swap the media (glass to air) and record at θ₁=45°.'),r=>r.some(x=>x.p.t===45&&same(x.p.n1,1.5)&&same(x.p.n2,1)),
   PRE(T2('شیشه به هوا با θ₁=45°: چه می‌شود؟','Glass to air at θ₁=45°: what happens?'),[T2('θ₂ حدود 74°','θ₂ about 74°'),T2('بازتاب کلی','Total internal reflection'),T2('θ₂ = 45°','θ₂ = 45°')],1,
    T2('1.5×sin 45° ≈ 1.06 > 1: بازتاب کلی (زاویه‌ی حد ≈ 41.8°).','1.5×sin 45° ≈ 1.06 > 1: total internal reflection (critical angle ≈ 41.8°).'))],
  [T2('در شیشه به هوا θ₁ را 40° کنید و ثبت کنید.','In glass to air set θ₁ to 40° and record.'),r=>r.some(x=>x.p.t===40&&same(x.p.n1,1.5)&&same(x.p.n2,1))],
  [T2('ردیف‌های θ₁=45° و 40° (شیشه به هوا) را A و B کنید.','Mark the θ₁=45° and 40° rows (glass to air) as A and B.'),(r,s)=>s.length===2&&s.every(i=>same(r[i].p.n1,1.5)&&same(r[i].p.n2,1))&&s.map(i=>r[i].p.t).sort().join()==='40,45']],
 quiz:[
  Q(T2('زاویه‌ی حد شیشه (n=1.5) به هوا چند است؟','What is the critical angle for glass (n=1.5) to air?'),0,[
   [T2('حدود 41.8°','About 41.8°'),T2('درست: arcsin(1/1.5).','Right: arcsin(1/1.5).')],
   [T2('حدود 56.3°','About 56.3°'),T2('این arctan 1.5 است، نه زاویه‌ی حد.','That is arctan 1.5, not the critical angle.')],
   [T2('حدود 48.2°','About 48.2°'),T2('این متمم 41.8° است.','That is the complement of 41.8°.')]]),
  Q(T2('ستون‌های n₁ sin θ₁ و n₂ sin θ₂ چه رابطه‌ای دارند؟','How do the columns n₁ sin θ₁ and n₂ sin θ₂ relate?'),1,[
   [T2('همیشه متفاوت','Always different'),T2('قانون اسنل می‌گوید برابرند.','Snell’s law says they are equal.')],
   [T2('برابر (قانون اسنل)','Equal (Snell’s law)'),T2('درست؛ در بازتاب کلی ستون دوم تعریف نمی‌شود.','Right; in total reflection the second column is undefined.')],
   [T2('نسبت‌شان 1.5 است','Their ratio is 1.5'),T2('نسبت ضرایب شکست در رابطه‌ی اسنل جابه‌جا شده، نه در این ستون‌ها.','The index ratio is already absorbed into these columns.')]]),
  Q(T2('زاویه‌ی حد آب (n=1.33) به هوا؟ (با n₁=1.33 بسنجید)','Critical angle for water (n=1.33) to air? (check with n₁=1.33)'),0,[
   [T2('حدود 48.8°','About 48.8°'),T2('درست: arcsin(1/1.33).','Right: arcsin(1/1.33).')],
   [T2('حدود 41.8°','About 41.8°'),T2('این برای شیشه است.','That is for glass.')],
   [T2('حدود 53.1°','About 53.1°'),T2('این arctan 1.33 است.','That is arctan 1.33.')]],true)]},
circuit:{
 cols:[col('R Ω','R Ω',S=>S.p.R),col('L H','L H',S=>S.p.L),col('C F','C F',S=>S.p.C),col('f₀ Hz','f₀ Hz',S=>R2(1/(2*Math.PI*Math.sqrt(S.p.L*S.p.C)),2)),col('ζ','ζ',S=>R2(zeta(S.p),2)),col('رژیم','regime',S=>{const z=zeta(S.p);return z<.98?T2('نوسانی','under-damped'):z>1.02?T2('کند','over-damped'):T2('بحرانی','critical')})],
 steps:[
  [T2('منبع باتری و مقدارهای پیش‌فرض (R=1، L=0.5، C=0.1) را ثبت کنید.','With the battery source and default values (R=1, L=0.5, C=0.1), record.'),r=>r.some(x=>x.p.src==='dc'&&same(x.p.R,1,.01)&&same(x.p.L,.5,.01)&&same(x.p.C,.1,.001)),
   PRE(T2('با ζ≈0.22، ولتاژ خازن پس از وصل‌شدن باتری 10 V چه می‌کند؟','With ζ≈0.22, what does the capacitor voltage do after the 10 V battery is connected?'),[T2('نوسان می‌کند و از 10 V هم فراتر می‌رود','Oscillates and overshoots 10 V'),T2('آرام به 10 V می‌رسد','Creeps up smoothly to 10 V'),T2('صفر می‌ماند','Stays at zero')],0,
    T2('ζ < 1 ⇒ نوسانی؛ فراجهش حدود 49٪ (تا ≈ 14.9 V).','ζ < 1 ⇒ oscillating; overshoot about 49% (up to ≈ 14.9 V).'))],
  [T2('R را طوری بگذارید که ζ نزدیک 1 شود (حدود 4.4 Ω) و ثبت کنید.','Choose R so that ζ is close to 1 (about 4.4 Ω) and record.'),r=>r.some(x=>same(x.p.L,.5,.01)&&same(x.p.C,.1,.001)&&x.v[4]>=.95&&x.v[4]<=1.05)],
  [T2('R=10 Ω را ثبت کنید (کند).','Record R=10 Ω (over-damped).'),r=>r.some(x=>same(x.p.L,.5,.01)&&same(x.p.C,.1,.001)&&x.v[4]>1.5)],
  [T2('ردیف R=1 و R=10 را A و B کنید.','Mark the R=1 and R=10 rows as A and B.'),(r,s)=>s.length===2&&s.map(i=>r[i].p.R).sort((a,b)=>a-b).join()==='1,10']],
 quiz:[
  Q(T2('ζ > 1 در مدار RLC سری یعنی؟','In a series RLC circuit, ζ > 1 means?'),1,[
   [T2('نوسان شدیدتر','Stronger oscillation'),T2('ζ بزرگ یعنی میرایی بیشتر.','A large ζ means more damping.')],
   [T2('بدون نوسان و پاسخ کند','No oscillation and a slow response'),T2('درست: فرامیرا.','Right: over-damped.')],
   [T2('مدار قطع است','The circuit is open'),T2('ζ فقط نسبت میرایی است.','ζ is only the damping ratio.')]]),
  Q(T2('L چهار برابر شود (R و C ثابت): f₀ چه می‌شود؟','If L is quadrupled (R and C fixed), f₀ becomes?'),1,[
   [T2('چهار برابر','Four times'),T2('f₀ با √L رابطه‌ی وارون دارد.','f₀ varies inversely with √L.')],
   [T2('نصف','Half'),T2('درست: f₀ = 1/(2π√(LC)).','Right: f₀ = 1/(2π√(LC)).')],
   [T2('یک‌چهارم','A quarter'),T2('جذر L وارد می‌شود، نه خود L.','√L enters, not L itself.')]]),
  Q(T2('L=0.2 H و C=0.05 F: f₀ چند است؟','L=0.2 H and C=0.05 F: what is f₀?'),0,[
   [T2('حدود 1.59 Hz','About 1.59 Hz'),T2('درست: 1/(2π×0.1).','Right: 1/(2π×0.1).')],
   [T2('حدود 15.9 Hz','About 15.9 Hz'),T2('جذر LC=0.1 است، نه 0.01.','√(LC) = 0.1, not 0.01.')],
   [T2('حدود 10 Hz','About 10 Hz'),T2('ضریب 2π را فراموش کرده‌اید.','The factor 2π was forgotten.')]],true)]},
gaslaws:{refs:[
  REF(T2('حجم مولی در 273.15 K و 101.325 kPa','Molar volume at 273.15 K, 101.325 kPa'),d=>d.tools.volume(1,273.15,101.325),22.41396954,'L/mol',T2('CODATA 2022 (NIST): حجم مولی گاز آرمانی، مقدار دقیق','CODATA 2022 (NIST): molar volume of ideal gas, exact'),'https://physics.nist.gov/cuu/Constants/Table/allascii.txt','out',T2('هر دو از PV=nRT می‌آیند؛ این سنجش محاسبه است، نه آزمایش گاز واقعی.','Both follow from PV=nRT; this checks the calculation, not the behaviour of a real gas.')),
  REF(T2('حجم مولی در 273.15 K و 100 kPa','Molar volume at 273.15 K, 100 kPa'),d=>d.tools.volume(1,273.15,100),22.71095464,'L/mol',T2('CODATA 2022 (NIST): حجم مولی گاز آرمانی، مقدار دقیق','CODATA 2022 (NIST): molar volume of ideal gas, exact'),'https://physics.nist.gov/cuu/Constants/Table/allascii.txt','out',T2('هر دو از PV=nRT می‌آیند؛ این سنجش محاسبه است، نه آزمایش گاز واقعی.','Both follow from PV=nRT; this checks the calculation, not the behaviour of a real gas.'))],
 ghost:0,
 cols:[col('ثابت','held',S=>({T:T2('دما','T'),P:T2('فشار','P'),V:T2('حجم','V')})[S.p.law]),col('n','n',S=>S.p.n),col('T K','T K',(S,d)=>R2(d.state(S.p).T,0)),col('V L','V L',(S,d)=>R2(d.state(S.p).V,1)),col('P kPa','P kPa',(S,d)=>R2(d.state(S.p).P,1)),col('PV','PV',(S,d)=>{const s=d.state(S.p);return R2(s.P*s.V,0)})],
 steps:[
  [T2('«دما ثابت»، n=1، T=300 و V=25 را ثبت کنید.','With “temperature fixed”, n=1, T=300 and V=25, record.'),r=>r.some(x=>x.p.law==='T'&&x.p.V===25&&x.p.T===300&&same(x.p.n,1)),],
  [T2('V را 12 L کنید (تقریباً نصف) و ثبت کنید.','Set V to 12 L (about half) and record.'),r=>r.some(x=>x.p.law==='T'&&x.p.V===12&&x.p.T===300&&same(x.p.n,1)),
   PRE(T2('اگر حجم نصف شود (دما ثابت)، فشار؟','If the volume is halved (temperature fixed), the pressure is?'),[T2('تقریباً دو برابر','About doubled'),T2('تقریباً نصف','About halved'),T2('تغییر نمی‌کند','Unchanged')],0,
    T2('قانون بویل: P·V ثابت است (ستون PV تقریباً یکسان می‌ماند).','Boyle’s law: P·V is constant (the PV column stays nearly the same).'))],
  [T2('دو ردیف را A و B کنید و ستون PV را مقایسه کنید.','Mark the two rows A and B and compare the PV column.'),(r,s)=>s.length===2&&s.every(i=>r[i].p.law==='T')&&s.map(i=>r[i].p.V).sort((a,b)=>a-b).join()==='12,25'],
  [T2('«فشار ثابت» را انتخاب کنید و T=300 و سپس T=600 را ثبت کنید.','Choose “pressure fixed” and record T=300 and then T=600.'),r=>r.some(x=>x.p.law==='P'&&x.p.T===300)&&r.some(x=>x.p.law==='P'&&x.p.T===600),
   PRE(T2('در فشار ثابت، دمای مطلق دو برابر شود، حجم؟','At constant pressure, if the absolute temperature doubles, the volume:'),[T2('دو برابر','Doubles'),T2('نصف می‌شود','Halves'),T2('ثابت می‌ماند','Stays constant')],0,
    T2('قانون شارل: V/T ثابت است.','Charles’s law: V/T is constant.'))]],
 quiz:[
  Q(T2('در دمای ثابت، حاصل‌ضرب PV؟','At fixed temperature the product PV is?'),0,[
   [T2('ثابت (برابر nRT)','Constant (equal to nRT)'),T2('درست.','Right.')],
   [T2('با V زیاد می‌شود','Grows with V'),T2('P با افزایش V کم می‌شود و ضرب ثابت می‌ماند.','P falls as V grows, so the product stays fixed.')],
   [T2('با V کم می‌شود','Falls with V'),T2('P همان‌قدر بالا می‌رود که V پایین می‌آید.','P rises just as much as V falls.')]]),
  Q(T2('دما از 27°C به 54°C برود (فشار ثابت): حجم چند برابر می‌شود؟','If the temperature goes from 27°C to 54°C (constant pressure), by what factor does the volume change?'),1,[
   [T2('دو برابر','Doubles'),T2('باید دما را به کلوین ببرید: 300 K به 327 K.','Convert to kelvin: 300 K to 327 K.')],
   [T2('حدود 1.09 برابر','About 1.09 times'),T2('درست: 327.15/300.15.','Right: 327.15/300.15.')],
   [T2('تغییر نمی‌کند','Unchanged'),T2('V متناسب با T مطلق است.','V is proportional to absolute T.')]]),
  Q(T2('n=1، T=300 K و V=10 L (دما ثابت): فشار؟','n=1, T=300 K and V=10 L (temperature fixed): the pressure?'),0,[
   [T2('حدود 249 kPa','About 249 kPa'),T2('درست: nRT/V = 8.314×300/10.','Right: nRT/V = 8.314×300/10.')],
   [T2('حدود 62 kPa','About 62 kPa'),T2('این به‌جای V=10، V=40 را فرض می‌کند.','That assumes V=40 instead of 10.')],
   [T2('حدود 100 kPa','About 100 kPa'),T2('این فشار V=25 است.','That is the pressure at V=25.')]],true)]},
stoich:{ghost:0,
 cols:[col('واکنش','reaction',S=>EQ[S.p.rx]),col('مول اول','mol 1st',S=>S.p.a),col('مول دوم','mol 2nd',S=>S.p.b),col('محدودکننده','limiting',S=>S.o.lim<0?T2('هیچ‌کدام','neither'):LIM[S.p.rx][S.o.lim]),col('ξ mol','ξ mol',S=>R2(S.o.x,2)),col('محصول اول mol','1st product mol',S=>R2(S.o.made[0],2)),col('باقی‌مانده‌ی اول','left 1st',S=>R2(S.o.left[0],2)),col('باقی‌مانده‌ی دوم','left 2nd',S=>R2(S.o.left[1],2))],
 steps:[
  [T2('2H₂ + O₂ → 2H₂O با 4 mol H₂ و 4 mol O₂ را ثبت کنید.','Record 2H₂ + O₂ → 2H₂O with 4 mol H₂ and 4 mol O₂.'),r=>r.some(x=>x.p.rx==='water'&&x.p.a===4&&x.p.b===4),
   PRE(T2('مول‌های برابر H₂ و O₂؛ کدام محدودکننده است؟','Equal moles of H₂ and O₂; which is limiting?'),[T2('H₂','H₂'),T2('O₂','O₂'),T2('هیچ‌کدام','Neither')],0,
    T2('ξ = min(4/2, 4/1) = 2: H₂ تمام می‌شود، 4 mol آب می‌شود و 2 mol O₂ می‌ماند.','ξ = min(4/2, 4/1) = 2: H₂ runs out, 4 mol of water form and 2 mol of O₂ remain.'))],
  [T2('واکنش آمونیاک را با 2 mol N₂ و 3 mol H₂ ثبت کنید.','Record the ammonia reaction with 2 mol N₂ and 3 mol H₂.'),r=>r.some(x=>x.p.rx==='ammonia'&&x.p.a===2&&x.p.b===3),
   PRE(T2('N₂ + 3H₂ → 2NH₃ با 2 mol N₂ و 3 mol H₂: محدودکننده؟','N₂ + 3H₂ → 2NH₃ with 2 mol N₂ and 3 mol H₂: the limiting reagent?'),[T2('N₂','N₂'),T2('H₂','H₂')],1,
    T2('ξ = min(2/1, 3/3) = 1: H₂ محدودکننده است، 2 mol NH₃ می‌سازد و 1 mol N₂ می‌ماند.','ξ = min(2/1, 3/3) = 1: H₂ is limiting, gives 2 mol NH₃ and leaves 1 mol N₂.'))],
  [T2('آب را با نسبت دقیق 6 mol H₂ و 3 mol O₂ ثبت کنید.','Record water with the exact ratio, 6 mol H₂ and 3 mol O₂.'),r=>r.some(x=>x.p.rx==='water'&&x.p.a===6&&x.p.b===3)],
  [T2('ردیف‌های 4/4 و 6/3 آب را A و B کنید.','Mark the 4/4 and 6/3 water rows as A and B.'),(r,s)=>s.length===2&&s.every(i=>r[i].p.rx==='water')&&s.map(i=>r[i].p.a+'/'+r[i].p.b).sort().join()==='4/4,6/3']],
 quiz:[
  Q(T2('محدودکننده کدام است؟','Which reactant is limiting?'),1,[
   [T2('آن‌که مول کمتری دارد','The one with fewer moles'),T2('باید مول را بر ضریب تقسیم کرد: 4 mol H₂ و 4 mol O₂ مثال نقض است.','You must divide moles by the coefficient: 4 mol H₂ and 4 mol O₂ is a counter-example.')],
   [T2('آن‌که مول/ضریبش کوچک‌تر است','The one with the smaller moles/coefficient'),T2('درست: همان زودتر تمام می‌شود.','Right: it runs out first.')],
   [T2('آن‌که جرم کمتری دارد','The lighter one'),T2('جرم مولی در این معیار نقشی ندارد.','Molar mass plays no part in this criterion.')]]),
  Q(T2('در آب با 4 mol H₂، اگر O₂ را از 4 به 8 mol برسانیم، آب؟','In the water reaction with 4 mol H₂, raising O₂ from 4 to 8 mol changes the water to?'),0,[
   [T2('تغییر نمی‌کند (4 mol)','Unchanged (4 mol)'),T2('درست: H₂ محدودکننده است.','Right: H₂ is limiting.')],
   [T2('دو برابر می‌شود','Doubles'),T2('O₂ اضافی فقط باقی می‌ماند.','The extra O₂ just remains.')],
   [T2('نصف می‌شود','Halves'),T2('افزودن واکنش‌دهنده‌ی اضافی محصول را کم نمی‌کند.','Adding excess reactant does not reduce the product.')]]),
  Q(T2('5 mol N₂ و 9 mol H₂ (آمونیاک): محدودکننده و NH₃؟','5 mol N₂ and 9 mol H₂ (ammonia): the limiting reagent and the NH₃ formed?'),0,[
   [T2('H₂ و 6 mol NH₃','H₂ and 6 mol NH₃'),T2('درست: ξ = min(5, 9/3) = 3 و NH₃ = 2ξ = 6.','Right: ξ = min(5, 9/3) = 3 and NH₃ = 2ξ = 6.')],
   [T2('N₂ و 10 mol NH₃','N₂ and 10 mol NH₃'),T2('9/3 = 3 از 5/1 کوچک‌تر است.','9/3 = 3 is smaller than 5/1.')],
   [T2('H₂ و 9 mol NH₃','H₂ and 9 mol NH₃'),T2('NH₃ برابر 2ξ است، نه مول H₂.','NH₃ equals 2ξ, not the moles of H₂.')]],true)]},
bohr:{
 refs:[
  REF(T2('طول‌موج Hα (n=3→2) (nm)','Wavelength H-α (3→2) (nm)'),d=>d.tools.BOHR.RY/(1/4-1/9),656.2851800000001,'nm',T2('NIST Handbook of Basic Atomic Spectroscopic Data، «Strong Lines of Hydrogen»: طول‌موج در هوا، قوی‌ترین مؤلفه‌ی خط (6562.8518 Å). مدل طول‌موج خلأ را از ثابت ریدبرگ گردشده‌ی ۹۱٫۱۸ nm می‌دهد؛ اختلاف حدود ۰٫۰۳٪ بیشتر از شکست هوا می‌آید.','NIST Handbook of Basic Atomic Spectroscopic Data, “Strong Lines of Hydrogen”: air wavelength, strongest component of the line (6562.8518 Å). The model gives a vacuum-style wavelength from the rounded Rydberg constant 91.18 nm; the ~0.03% gap is mostly air refraction.'),'https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable2.htm','out'),
  REF(T2('طول‌موج Hβ (n=4→2) (nm)','Wavelength H-β (4→2) (nm)'),d=>d.tools.BOHR.RY/(1/4-1/16),486.13615,'nm',T2('NIST Handbook of Basic Atomic Spectroscopic Data، «Strong Lines of Hydrogen»: طول‌موج در هوا، قوی‌ترین مؤلفه‌ی خط (4861.3615 Å). مدل طول‌موج خلأ را از ثابت ریدبرگ گردشده‌ی ۹۱٫۱۸ nm می‌دهد؛ اختلاف حدود ۰٫۰۳٪ بیشتر از شکست هوا می‌آید.','NIST Handbook of Basic Atomic Spectroscopic Data, “Strong Lines of Hydrogen”: air wavelength, strongest component of the line (4861.3615 Å). The model gives a vacuum-style wavelength from the rounded Rydberg constant 91.18 nm; the ~0.03% gap is mostly air refraction.'),'https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable2.htm','out'),
  REF(T2('طول‌موج Hγ (n=5→2) (nm)','Wavelength H-γ (5→2) (nm)'),d=>d.tools.BOHR.RY/(1/4-1/25),434.04620000000006,'nm',T2('NIST Handbook of Basic Atomic Spectroscopic Data، «Strong Lines of Hydrogen»: طول‌موج در هوا، قوی‌ترین مؤلفه‌ی خط (4340.462 Å). مدل طول‌موج خلأ را از ثابت ریدبرگ گردشده‌ی ۹۱٫۱۸ nm می‌دهد؛ اختلاف حدود ۰٫۰۳٪ بیشتر از شکست هوا می‌آید.','NIST Handbook of Basic Atomic Spectroscopic Data, “Strong Lines of Hydrogen”: air wavelength, strongest component of the line (4340.462 Å). The model gives a vacuum-style wavelength from the rounded Rydberg constant 91.18 nm; the ~0.03% gap is mostly air refraction.'),'https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable2.htm','out'),
  REF(T2('طول‌موج Hδ (n=6→2) (nm)','Wavelength H-δ (6→2) (nm)'),d=>d.tools.BOHR.RY/(1/4-1/36),410.174,'nm',T2('NIST Handbook of Basic Atomic Spectroscopic Data، «Strong Lines of Hydrogen»: طول‌موج در هوا، قوی‌ترین مؤلفه‌ی خط (4101.74 Å). مدل طول‌موج خلأ را از ثابت ریدبرگ گردشده‌ی ۹۱٫۱۸ nm می‌دهد؛ اختلاف حدود ۰٫۰۳٪ بیشتر از شکست هوا می‌آید.','NIST Handbook of Basic Atomic Spectroscopic Data, “Strong Lines of Hydrogen”: air wavelength, strongest component of the line (4101.74 Å). The model gives a vacuum-style wavelength from the rounded Rydberg constant 91.18 nm; the ~0.03% gap is mostly air refraction.'),'https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable2.htm','out'),
  REF(T2('انرژی یونش هیدروژن (eV)','Hydrogen ionization energy (eV)'),d=>d.tools.BOHR.E1,13.598433,'eV',T2('NIST Handbook of Basic Atomic Spectroscopic Data، «Atomic Data for Hydrogen»: ۱۰۹۶۷۸٫۷۷۱۷ cm⁻¹ (۱۳٫۵۹۸۴۳۳ eV). مدل ۱۳٫۶ را به‌کار می‌برد.','NIST Handbook of Basic Atomic Spectroscopic Data, “Atomic Data for Hydrogen”: 109678.7717 cm⁻¹ (13.598433 eV). The model uses 13.6.'),'https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable1.htm','in')],
 cols:[col('عنصر','element',S=>S.p.elem),col('λ بالمر nm','Balmer λ nm',S=>{const l=S.lines.filter(x=>x>200);return S.p.elem==='H'&&l.length?R2(l[l.length-1],0):'—'}),col('λ لیمان nm','Lyman λ nm',S=>{const l=S.lines.filter(x=>x<200);return S.p.elem==='H'&&l.length?R2(l[l.length-1],0):'—'}),col('تراز بالا','upper n',S=>S.p.target)],
 steps:[
  [T2('هیدروژن و «برانگیختن تا» n=3: الکترون را برانگیزید (Space یا کلیک روی الکترون) و پس از انتشار فوتون ثبت کنید.','Hydrogen, “Excite up to” n=3: excite the electron (Space or click it) and record after the photon is emitted.'),r=>r.some(x=>x.p.elem==='H'&&x.p.target==3&&typeof x.v[1]==='number'&&same(x.v[1],656,3)),
   PRE(T2('فوتون گذار 3→2 در هیدروژن (خط بالمر) چه طول موجی دارد؟','What wavelength does the 3→2 photon (a Balmer line) have in hydrogen?'),[T2('حدود 656 nm (قرمز)','About 656 nm (red)'),T2('حدود 486 nm (آبی‌سبز)','About 486 nm (blue-green)'),T2('حدود 122 nm (فرابنفش)','About 122 nm (ultraviolet)')],0,
    T2('1/λ = R(1/2² − 1/3²) ⇒ λ ≈ 656 nm؛ خط H-α.','1/λ = R(1/2² − 1/3²) ⇒ λ ≈ 656 nm, the H-α line.'))],
  [T2('«برانگیختن تا» را n=4 کنید و دوباره ثبت کنید.','Set “Excite up to” to n=4 and record again.'),r=>r.some(x=>x.p.elem==='H'&&x.p.target==4&&typeof x.v[1]==='number'&&same(x.v[1],486,3)),
   PRE(T2('گذار 4→2 نسبت به 3→2، طول موج؟','Compared with 3→2, the 4→2 wavelength is:'),[T2('بلندتر','Longer'),T2('کوتاه‌تر','Shorter'),T2('برابر','The same')],1,
    T2('اختلاف انرژی بیشتر است ⇒ فوتون پرانرژی‌تر ⇒ λ ≈ 486 nm.','The energy gap is larger ⇒ a more energetic photon ⇒ λ ≈ 486 nm.'))],
  [T2('ردیف‌های n=3 و n=4 را A و B کنید و λ را مقایسه کنید.','Mark the n=3 and n=4 rows as A and B and compare λ.'),(r,s)=>s.length===2&&s.every(i=>r[i].p.elem==='H')&&s.map(i=>+r[i].p.target).sort().join()==='3,4'],
  [T2('n=6 را ثبت کنید و ببینید خط‌ها به چه حدی نزدیک می‌شوند.','Record n=6 and see which limit the lines approach.'),r=>r.some(x=>x.p.elem==='H'&&x.p.target==6&&typeof x.v[1]==='number'&&same(x.v[1],410,3))]],
 quiz:[
  Q(T2('با بالاتر رفتن n (گذار n→2)، طول موج بالمر؟','As n rises (transition n→2), the Balmer wavelength:'),1,[
   [T2('بلندتر می‌شود','Gets longer'),T2('اختلاف انرژی بیشتر می‌شود، نه کمتر.','The energy gap grows, not shrinks.')],
   [T2('کوتاه‌تر می‌شود و به حدود 365 nm می‌رسد','Gets shorter and approaches about 365 nm'),T2('درست: حد بالمر 91.18×4 ≈ 364.7 nm.','Right: the Balmer limit is 91.18×4 ≈ 364.7 nm.')],
   [T2('تغییر نمی‌کند','Does not change'),T2('ستون λ بالمر در جدول عوض می‌شود.','The Balmer λ column in the table changes.')]]),
  Q(T2('کدام گذار فوتون پرانرژی‌تری می‌دهد؟','Which transition gives the more energetic photon?'),1,[
   [T2('3→2','3→2'),T2('اختلاف 3→2 از 4→2 کمتر است.','The 3→2 gap is smaller than 4→2.')],
   [T2('4→2','4→2'),T2('درست: λ کوتاه‌تر یعنی انرژی بیشتر.','Right: a shorter λ means more energy.')],
   [T2('برابرند','Equal'),T2('خط‌های بالمر طول موج‌های متفاوت دارند.','Balmer lines have different wavelengths.')]]),
  Q(T2('گذار 4→3 در هیدروژن (سری پاشن)؟','The 4→3 transition in hydrogen (Paschen series)?'),0,[
   [T2('حدود 1876 nm (فروسرخ)','About 1876 nm (infrared)'),T2('درست: 1/λ = R(1/9 − 1/16).','Right: 1/λ = R(1/9 − 1/16).')],
   [T2('حدود 486 nm','About 486 nm'),T2('آن گذار 4→2 است.','That is the 4→2 transition.')],
   [T2('حدود 365 nm','About 365 nm'),T2('آن حد سری بالمر است.','That is the Balmer limit.')]],true)]}
});
}
