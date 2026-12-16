/* ---------- guided labs, fifth batch: the four aerospace experiments (src/experiments/aero.js) ----------
   Same format as labs.js. Table values are computed from the parameters with the experiment's own functions (tools). */
{
const PRE=(q,o,a,why)=>({q,o,a,why});
const R2=(v,d=2)=>+(+v).toFixed(d);
const two=(r,s,f)=>s.length===2&&s.every(i=>f(r[i]));
const ords=(r,s,f)=>s.map(i=>f(r[i])).sort((a,b)=>a-b).join();
const at=(S,d)=>d.tools.atZ(S.p.alt*1e3,S.p.dT);
const sp=(S,d)=>d.tools.speedsOf(at(S,d),S.p.tas);
const fl=(S,d)=>d.tools.aeroOf(d.tools.atZ(S.p.alt*1e3),S.p,S.p.tas);
const rk=(S,d)=>d.tools.rocketTraj({m0:S.p.m0*1e3,mf:Math.min(S.p.mf,S.p.m0*.97)*1e3,isp:S.p.isp,F:S.p.F*1e3});
const is=(x,a,dT)=>x.p.alt===a&&x.p.dT===dT;
const sv=(x,a,v)=>x.p.alt===a&&x.p.tas===v&&x.p.dT===0;
const fv=(x,v,n)=>x.p.tas===v&&near(x.p.n,n,.01)&&x.p.alt===2&&x.p.mass===1200;
const rv=(x,isp,F)=>x.p.m0===12&&x.p.mf===3&&x.p.isp===isp&&x.p.F===F;
Object.assign(LAB,{
isa:{refs:[
  REF(T2('فشار در ۱۱ km ژئوپتانسیلی','Pressure at 11 km geopotential'),d=>d.tools.atH(11000).p,22632,'Pa',T2('جدول لایه‌های جو استاندارد بین‌المللی (Wikipedia)، ارتفاع ژئوپتانسیلی','International Standard Atmosphere layer table (Wikipedia), geopotential altitude'),'https://en.wikipedia.org/wiki/International_Standard_Atmosphere','out'),
  REF(T2('فشار در ۲۰ km ژئوپتانسیلی','Pressure at 20 km geopotential'),d=>d.tools.atH(20000).p,5474.9,'Pa',T2('جدول لایه‌های جو استاندارد بین‌المللی (Wikipedia)، ارتفاع ژئوپتانسیلی','International Standard Atmosphere layer table (Wikipedia), geopotential altitude'),'https://en.wikipedia.org/wiki/International_Standard_Atmosphere','out'),
  REF(T2('چگالی در ۱۱ km ژئوپتانسیلی','Density at 11 km geopotential'),d=>d.tools.atH(11000).rho,0.3639,'kg/m³',T2('جدول لایه‌های جو استاندارد بین‌المللی (Wikipedia)، ارتفاع ژئوپتانسیلی','International Standard Atmosphere layer table (Wikipedia), geopotential altitude'),'https://en.wikipedia.org/wiki/International_Standard_Atmosphere','out'),
  REF(T2('تندی صوت در سطح دریا','Speed of sound at sea level'),d=>d.tools.atH(0).a,340.294,'m/s',T2('مقدار سطح دریای جو استاندارد (W. H. Mason، Virginia Tech، پیوست جو استاندارد)','Standard atmosphere sea-level value (W. H. Mason, Virginia Tech, atmosphere appendix)'),'https://archive.aoe.vt.edu/mason/Mason_f/CAtxtAppE7.pdf','out')],
 ghost:0,
 cols:[col('z km','z km',S=>S.p.alt),col('ΔT K','ΔT K',S=>S.p.dT),col('T K','T K',(S,d)=>R2(at(S,d).T,1)),col('p Pa','p Pa',(S,d)=>R2(at(S,d).p,0)),col('ρ kg/m³','ρ kg/m³',(S,d)=>R2(at(S,d).rho,4)),col('a m/s','a m/s',(S,d)=>R2(at(S,d).a,1))],
 steps:[
  [T2('ارتفاع 11 km و انحراف 0 را ثبت کنید.','Record altitude 11 km with offset 0.'),r=>r.some(x=>is(x,11,0))],
  [T2('ارتفاع را 20 km کنید و ثبت کنید.','Change the altitude to 20 km and record.'),r=>r.some(x=>is(x,20,0)),
   PRE(T2('دما در این بازه تقریباً ثابت است. فشار در 20 km نسبت به 11 km چقدر است؟','Temperature is almost constant here. What is the pressure at 20 km compared with 11 km?'),[T2('تقریباً همان','About the same'),T2('حدود نصف','About half'),T2('حدود یک‌چهارم','About a quarter')],2,
    T2('در لایه‌ی هم‌دما فشار نمایی کم می‌شود: از حدود 22700 به 5529 پاسکال.','In an isothermal layer pressure falls exponentially: from about 22700 to 5529 Pa.'))],
  [T2('به 11 km برگردید، انحراف روز را +20 K کنید و ثبت کنید.','Go back to 11 km, set the day offset to +20 K and record.'),r=>r.some(x=>is(x,11,20)),
   PRE(T2('روز گرم‌تر است. چگالی در 11 km چه می‌شود؟','The day is warmer. What happens to the density at 11 km?'),[T2('کمی بیشتر','Slightly higher'),T2('کمتر، چون هوا گرم است','Lower, because the air is warm'),T2('دقیقاً همان','Exactly the same')],0,
    T2('ستون گرم‌تر فشار را در ارتفاع کندتر کم می‌کند: p حدود 12٪ و T حدود 9٪ بیشتر می‌شود، پس ρ = p/RT کمی بالا می‌رود. کنار سطح دریا برعکس است.','In a warmer column pressure falls more slowly: p rises about 12% and T about 9%, so ρ = p/RT goes up a little. Near sea level it is the other way round.'))],
  [T2('دو ردیف 11 km را A و B کنید.','Mark the two 11 km rows A and B.'),(r,s)=>two(r,s,x=>x.p.alt===11)&&ords(r,s,x=>x.p.dT)==='0,20']],
 quiz:[
  Q(T2('تروپوپاز استاندارد (11 تا 20 km) چه ویژگی‌ای دارد؟','What marks the standard tropopause (11–20 km)?'),1,[
   [T2('فشار ثابت','Constant pressure'),T2('فشار همچنان کم می‌شود.','Pressure keeps falling.')],
   [T2('دمای ثابت','Constant temperature'),T2('درست: 216.65 K.','Right: 216.65 K.')],
   [T2('چگالی ثابت','Constant density'),T2('چگالی همراه فشار کم می‌شود.','Density falls with pressure.')]]),
  Q(T2('تندی صوت در این مدل به چه بستگی دارد؟','What does the speed of sound depend on in this model?'),0,[
   [T2('فقط دما','Temperature only'),T2('درست: a = √(γRT).','Right: a = √(γRT).')],
   [T2('فقط چگالی','Density only'),T2('برای گاز ایده‌آل a = √(γRT) است.','For an ideal gas a = √(γRT).')],
   [T2('فقط فشار','Pressure only'),T2('در 11 تا 20 km فشار عوض می‌شود ولی a تقریباً ثابت است.','From 11 to 20 km pressure changes while a stays almost constant.')]]),
  Q(T2('رفتار فشار در لایه‌ی هم‌دما با افزایش ارتفاع چیست؟','How does pressure behave with height in an isothermal layer?'),2,[
   [T2('خطی کم می‌شود','Falls linearly'),T2('در هر کیلومتر نسبت ثابتی کم می‌شود، نه مقدار ثابتی.','It loses a constant fraction per kilometre, not a constant amount.')],
   [T2('ثابت می‌ماند','Stays constant'),T2('وزن هوای بالا کمتر می‌شود.','There is less air weighing down from above.')],
   [T2('نمایی کم می‌شود','Falls exponentially'),T2('درست.','Right.')]],true)]},
speeds:{ghost:2,
 cols:[col('z km','z km',S=>S.p.alt),col('TAS m/s','TAS m/s',S=>S.p.tas),col('EAS m/s','EAS m/s',(S,d)=>R2(sp(S,d).eas,1)),col('CAS m/s','CAS m/s',(S,d)=>R2(sp(S,d).cas,1)),col('ماخ','Mach',(S,d)=>R2(sp(S,d).M,3))],
 steps:[
  [T2('ارتفاع 0، انحراف 0 و TAS=220 را ثبت کنید.','Record altitude 0, offset 0, TAS=220.'),r=>r.some(x=>sv(x,0,220))],
  [T2('فقط ارتفاع را 10 km کنید و ثبت کنید.','Change only the altitude to 10 km and record.'),r=>r.some(x=>sv(x,10,220)),
   PRE(T2('با همان TAS، در 10 km کدام درست است؟','With the same TAS, which holds at 10 km?'),[T2('CAS = TAS','CAS = TAS'),T2('CAS و EAS کمتر از TAS و CAS بیشتر از EAS','CAS and EAS below TAS, and CAS above EAS'),T2('EAS بیشتر از TAS','EAS above TAS')],1,
    T2('هوا رقیق‌تر است، پس EAS = TAS √(ρ/ρ₀) کوچک می‌شود؛ تراکم‌پذیری CAS را کمی بالاتر از EAS می‌برد (حدود 134 و 128).','Thinner air makes EAS = TAS √(ρ/ρ₀) smaller; compressibility puts CAS a little above EAS (about 134 and 128).'))],
  [T2('در 10 km، TAS را 350 کنید و ثبت کنید.','At 10 km set TAS to 350 and record.'),r=>r.some(x=>sv(x,10,350)),
   PRE(T2('TAS=350 در 10 km نسبت به تندی صوت چگونه است؟','How does TAS=350 at 10 km compare with the speed of sound?'),[T2('زیر صوت','Subsonic'),T2('فراصوت','Supersonic'),T2('دقیقاً ماخ 1','Exactly Mach 1')],1,
    T2('تندی صوت آنجا حدود 300 است، پس ماخ حدود 1.17 است.','The speed of sound there is about 300, so Mach is about 1.17.'))],
  [T2('دو ردیف TAS=220 را A و B کنید.','Mark the two TAS=220 rows A and B.'),(r,s)=>two(r,s,x=>x.p.tas===220)&&ords(r,s,x=>x.p.alt)==='0,10']],
 quiz:[
  Q(T2('در سطح دریای استاندارد، CAS و TAS چه نسبتی دارند؟','At standard sea level, how do CAS and TAS compare?'),0,[
   [T2('برابرند','Equal'),T2('درست: کالیبره کردن همین‌جا تعریف شده است.','Right: calibration is defined there.')],
   [T2('CAS کمتر است','CAS is lower'),T2('در ارتفاع صفر و روز استاندارد برابرند.','At zero altitude on a standard day they are equal.')],
   [T2('CAS بیشتر است','CAS is higher'),T2('در ارتفاع صفر و روز استاندارد برابرند.','At zero altitude on a standard day they are equal.')]]),
  Q(T2('EAS کدام کمیت را مانند سطح دریا نگه می‌دارد؟','Which quantity does EAS reproduce as at sea level?'),2,[
   [T2('عدد ماخ','Mach number'),T2('ماخ به دما بستگی دارد.','Mach depends on temperature.')],
   [T2('زمان رسیدن','Time to arrive'),T2('زمان به سرعت نسبت به زمین بستگی دارد.','Time depends on ground speed.')],
   [T2('فشار دینامیک ½ρV²','Dynamic pressure ½ρV²'),T2('درست.','Right.')]]),
  Q(T2('برای همان CAS، با بالا رفتن TAS چه می‌شود؟','For the same CAS, what happens to TAS as you climb?'),1,[
   [T2('کم می‌شود','Decreases'),T2('هوای رقیق‌تر برای همان فشار پیتو سرعت بیشتری می‌خواهد.','Thinner air needs more speed for the same pitot pressure.')],
   [T2('زیاد می‌شود','Increases'),T2('درست.','Right.')],
   [T2('ثابت می‌ماند','Stays the same'),T2('چگالی عوض می‌شود.','Density changes.')]],true)]},
flight:{ghost:0,
 cols:[col('V m/s','V m/s',S=>S.p.tas),col('n','n',S=>R2(S.p.n,1)),col('CL','CL',(S,d)=>R2(fl(S,d).CL,3)),col('پسای مضر N','parasite N',(S,d)=>R2(fl(S,d).Dp,0)),col('پسای القایی N','induced N',(S,d)=>R2(fl(S,d).Di,0)),col('پسای کل N','total N',(S,d)=>R2(fl(S,d).D,0)),col('V واماندگی','stall V',(S,d)=>R2(fl(S,d).Vst,1)),col('وضعیت','status',(S,d)=>fl(S,d).stall?T2('واماندگی','stall'):T2('پرواز','flying'))],
 steps:[
  [T2('مقادیر پیش‌فرض (ارتفاع 2 km، جرم 1200) با V=70 و n=1 را ثبت کنید.','Record the defaults (2 km, 1200 kg) with V=70, n=1.'),r=>r.some(x=>fv(x,70,1))],
  [T2('فقط V را 45 کنید و ثبت کنید.','Change only V to 45 and record.'),r=>r.some(x=>fv(x,45,1)),
   PRE(T2('نزدیک سرعت کمینه‌ی پسا، پسای مضر و القایی چه نسبتی دارند؟','Near the minimum-drag speed, how do parasite and induced drag compare?'),[T2('تقریباً برابر','Nearly equal'),T2('مضر بسیار بیشتر','Parasite far larger'),T2('القایی صفر','Induced is zero')],0,
    T2('کمینه‌ی مجموع جایی است که دو سهم برابر شوند: هر دو حدود 450 نیوتن.','The total is least where the two parts are equal: both about 450 N.'))],
  [T2('در V=45، ضریب بار را 2 کنید و ثبت کنید.','At V=45 set the load factor to 2 and record.'),r=>r.some(x=>fv(x,45,2)),
   PRE(T2('با n=2 سرعت واماندگی چند برابر می‌شود؟','With n=2, the stall speed is multiplied by?'),[T2('2','2'),T2('√2','√2'),T2('تغییر نمی‌کند','Unchanged')],1,
    T2('V_stall متناسب با √n است: از 30.2 به 42.7.','V_stall scales with √n: from 30.2 to 42.7.'))],
  [T2('V را 40 کنید (n=2) و ثبت کنید.','Set V to 40 (n=2) and record.'),r=>r.some(x=>fv(x,40,2))]],
 quiz:[
  Q(T2('پسای القایی با کم شدن سرعت در پرواز تراز چه می‌شود؟','In level flight, what happens to induced drag as speed falls?'),1,[
   [T2('کم می‌شود','Decreases'),T2('CL لازم بیشتر می‌شود.','The required CL rises.')],
   [T2('زیاد می‌شود','Increases'),T2('درست: متناسب با ⁦ 1/V² ⁩.','Right: it goes as 1/V².')],
   [T2('ثابت است','Constant'),T2('به CL² وابسته است.','It depends on CL².')]]),
  Q(T2('واماندگی در این مدل چه وقت رخ می‌دهد؟','When does the stall happen in this model?'),2,[
   [T2('وقتی موتور خاموش شود','When the engine stops'),T2('واماندگی به جریان روی بال مربوط است.','A stall is about the flow over the wing.')],
   [T2('وقتی پسا از وزن بیشتر شود','When drag exceeds weight'),T2('معیار، CL است.','The criterion is CL.')],
   [T2('وقتی CL لازم از CLmax بگذرد','When the required CL exceeds CLmax'),T2('درست.','Right.')]]),
  Q(T2('بال با کشیدگی بیشتر (بقیه ثابت) چه اثری دارد؟','What does a higher aspect ratio do, all else equal?'),0,[
   [T2('پسای القایی کمتر','Less induced drag'),T2('درست: ⁦k = 1/(π·AR·e)⁩.','Right: k = 1/(π·AR·e).')],
   [T2('پسای مضر صفر','No parasite drag'),T2('CD0 جداست.','CD0 is separate.')],
   [T2('وزن کمتر','Less weight'),T2('در این مدل جرم جدا تنظیم می‌شود.','Mass is set separately here.')]],true)]},
rocket:{ghost:null,
 cols:[col('Isp s','Isp s',S=>S.p.isp),col('F kN','F kN',S=>S.p.F),col('Δv ایده‌آل km/s','ideal Δv km/s',(S,d)=>R2(rk(S,d).dv/1e3,3)),col('سرعت پایان سوزش','burnout speed',(S,d)=>R2(rk(S,d).vbo/1e3,3)),col('افت گرانشی','gravity loss',(S,d)=>{const t=rk(S,d);return t.lift?R2((t.dv-t.vbo)/1e3,3):'—'})],
 steps:[
  [T2('جرم 12 و 3 تن، Isp=300 و F=180 را ثبت کنید.','Record 12 t and 3 t, Isp=300, F=180.'),r=>r.some(x=>rv(x,300,180))],
  [T2('فقط Isp را 450 کنید و ثبت کنید.','Change only Isp to 450 and record.'),r=>r.some(x=>rv(x,450,180)),
   PRE(T2('با همان رانش و Isp بیشتر، افت گرانشی چه می‌شود؟','Same thrust, higher Isp: what happens to the gravity loss?'),[T2('کم می‌شود','Decreases'),T2('زیاد می‌شود','Increases'),T2('تغییر نمی‌کند','No change')],1,
    T2('مصرف سوخت کمتر است و سوزش طولانی‌تر می‌شود: افت از 1.43 به 2.11 km/s.','Fuel flows more slowly and the burn lasts longer: the loss goes from 1.43 to 2.11 km/s.'))],
  [T2('Isp را به 300 برگردانید، F را 360 کنید و ثبت کنید.','Set Isp back to 300, F to 360 and record.'),r=>r.some(x=>rv(x,300,360)),
   PRE(T2('رانش دو برابر شود، Δv ایده‌آل چه می‌شود؟','If thrust doubles, what happens to the ideal Δv?'),[T2('دو برابر','Doubles'),T2('تغییر نمی‌کند','No change'),T2('نصف','Halves')],1,
    T2('Δv ایده‌آل به Isp و نسبت جرمی بستگی دارد؛ رانش فقط افت گرانشی را کم می‌کند.','Ideal Δv depends on Isp and mass ratio; thrust only reduces the gravity loss.'))],
  [T2('دو ردیف Isp=300 را A و B کنید.','Mark the two Isp=300 rows A and B.'),(r,s)=>two(r,s,x=>x.p.isp===300)&&ords(r,s,x=>x.p.F)==='180,360']],
 quiz:[
  Q(T2('Δv ایده‌آل با نسبت جرمی چگونه رشد می‌کند؟','How does ideal Δv grow with mass ratio?'),2,[
   [T2('خطی','Linearly'),T2('رابطه لگاریتمی است.','The relation is logarithmic.')],
   [T2('با مربع','As the square'),T2('رابطه لگاریتمی است.','The relation is logarithmic.')],
   [T2('لگاریتمی','Logarithmically'),T2('درست: ln(m₀/m_f).','Right: ln(m₀/m_f).')]]),
  Q(T2('اگر رانش کمتر از وزن اولیه باشد؟','What if thrust is less than the initial weight?'),0,[
   [T2('در آغاز بلند نمی‌شود','It does not lift off at the start'),T2('درست (این مدل صبر کردن تا سبک شدن را در نظر نمی‌گیرد).','Right (this model does not wait for it to lighten).')],
   [T2('کندتر ولی بی‌درنگ بلند می‌شود','It lifts off at once, slowly'),T2('TWR باید بیش از 1 باشد.','TWR must exceed 1.')],
   [T2('Δv ایده‌آل صفر می‌شود','Ideal Δv becomes zero'),T2('فرمول ایده‌آل رانش را ندارد.','The ideal formula has no thrust in it.')]]),
  Q(T2('افت گرانشی را چه کم می‌کند؟','What reduces the gravity loss?'),1,[
   [T2('سوزش طولانی‌تر','A longer burn'),T2('هر ثانیه سوزش عمودی هزینه‌ی g دارد.','Every second of vertical burn costs g.')],
   [T2('سوزش کوتاه‌تر','A shorter burn'),T2('درست.','Right.')],
   [T2('سوخت سنگین‌تر','Heavier final mass'),T2('این Δv را کم می‌کند.','That lowers Δv.')]],true)]}
});
}
