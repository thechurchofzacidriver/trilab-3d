/* ---------- guided labs: orbital elements and the H–R diagram (src/experiments/astro3.js) ---------- */
{
const PRE=(q,o,a,why)=>({q,o,a,why});
const R2=(v,d=2)=>+(+v).toFixed(d);
const two=(r,s,f)=>s.length===2&&s.every(i=>f(r[i]));
const st=(S,d)=>d.tools.coe2rv(S.p.a*d.tools.AU,S.p.e,S.p.i,S.p.O,S.p.w,S.p.nu);
const el=(S,d)=>{const s=st(S,d);return d.tools.rv2coe(s.r,s.v)};
const ang=v=>v==null?'—':R2(v>359.95?0:v,1);
const hs=(S,d)=>d.tools.stats(S.p),sel=(S,d)=>d.tools.starOf(S.p.star);
Object.assign(LAB,{
orbel:{ghost:null,
 refs:[
  REF(T2('دوره‌ی مداری بهرام','Orbital period of Mars'),d=>d.tools.period(d.tools.JPL.mars[0]*d.tools.AU),686.980,'d',T2('NASA Mars Fact Sheet: دوره‌ی نجومی ۶۸۶٫۹۸۰ روز','NASA Mars Fact Sheet: sidereal period 686.980 days'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html','out'),
  REF(T2('بیشینه‌ی تندی مداری بهرام','Maximum orbital speed of Mars'),d=>{const[a,e]=d.tools.JPL.mars,s=d.tools.coe2rv(a*d.tools.AU,e,0,0,0,0);return Math.hypot(...s.v)},26.50,'km/s',T2('NASA Mars Fact Sheet: بیشینه ۲۶٫۵۰ km/s','NASA Mars Fact Sheet: maximum 26.50 km/s'),'https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html','out')],
 cols:[col('i°','i°',S=>R2(S.p.i,1)),col('Ω°','Ω°',(S,d)=>ang(el(S,d).O)),col('ω°','ω°',(S,d)=>ang(el(S,d).w)),col('e','e',S=>R2(S.p.e,3)),col('r AU','r AU',(S,d)=>R2(Math.hypot(...st(S,d).r)/d.tools.AU,3)),col('v km/s','v km/s',(S,d)=>R2(Math.hypot(...st(S,d).v))),col('z AU','z AU',(S,d)=>R2(st(S,d).r[2]/d.tools.AU,3))],
 steps:[
  [T2('«دور در هر ثانیه» را 0 کنید و حالت آغازین (i=35) را ثبت کنید.','Set orbits per second to 0 and record the starting state (i=35).'),r=>r.some(x=>x.p.spd===0&&x.p.i===35&&x.p.O===50&&x.p.e===.4)],
  [T2('فقط Ω را 140 کنید و ثبت کنید.','Change only Ω to 140 and record.'),r=>r.some(x=>x.p.O===140&&x.p.i===35&&x.p.e===.4),
   PRE(T2('با چرخاندن Ω کدام ستون‌ها عوض نمی‌شوند؟','Which columns stay the same when Ω is turned?'),[T2('r و v و z','r, v and z'),T2('فقط r','Only r'),T2('هیچ‌کدام','None')],0,
    T2('Ω کل مدار را دور محور عمود بر صفحه‌ی مرجع می‌چرخاند؛ فاصله، تندی و بلندی ثابت‌اند.','Ω turns the whole orbit about the axis normal to the reference plane; distance, speed and height do not change.'))],
  [T2('i را 0 کنید و ثبت کنید.','Set i to 0 and record.'),r=>r.some(x=>x.p.i===0&&x.p.e===.4),
   PRE(T2('در i=0 مقدار Ω چه می‌شود؟','At i=0, what becomes of Ω?'),[T2('صفر','Zero'),T2('تعریف‌نشده','Undefined'),T2('برابر ω','Equal to ω')],1,
    T2('مدار صفحه‌ی مرجع را قطع نمی‌کند، پس گره‌ای نیست.','The orbit never crosses the reference plane, so there is no node.'))],
  [T2('دو ردیف i=35 را A و B کنید.','Mark the two i=35 rows A and B.'),(r,s)=>two(r,s,x=>x.p.i===35)&&r[s[0]].p.O!==r[s[1]].p.O]],
 quiz:[
  Q(T2('کدام دو عنصر جهت صفحه‌ی مدار را می‌دهند؟','Which two elements orient the orbital plane?'),0,[
   [T2('i و Ω','i and Ω'),T2('درست.','Right.')],
   [T2('a و e','a and e'),T2('این دو اندازه و شکل‌اند.','Those give size and shape.')],
   [T2('ω و ν','ω and ν'),T2('این دو درون صفحه‌اند.','Those lie within the plane.')]]),
  Q(T2('در حرکت دوجسمی کدام عنصر با زمان تغییر می‌کند؟','In two-body motion, which element changes with time?'),2,[
   [T2('a','a'),T2('انرژی ثابت است، پس a ثابت است.','Energy is constant, so a is.')],
   [T2('i','i'),T2('بردار h ثابت است.','The vector h is constant.')],
   [T2('ν','ν'),T2('درست: جسم روی مدار جلو می‌رود.','Right: the body moves along the orbit.')]]),
  Q(T2('ماهواره‌ای در مدار دایره‌ای استوایی است. کدام زاویه هنوز معنا دارد؟','A satellite is in a circular equatorial orbit. Which angle still means something?'),1,[
   [T2('ω','ω'),T2('دایره حضیض ندارد.','A circle has no periapsis.')],
   [T2('طول حقیقی از محور مرجع','The true longitude from the reference axis'),T2('درست.','Right.')],
   [T2('Ω','Ω'),T2('گره‌ای وجود ندارد.','There is no node.')]],true)]},
hr:{ghost:null,
 refs:[
  REF(T2('دمای مؤثر خورشید از B−V','Effective temperature of the Sun from B−V'),d=>d.tools.teff(.656),5772,'K',T2('IAU 2015 Resolution B3: دمای مؤثر اسمی خورشید ۵۷۷۲ K','IAU 2015 Resolution B3: nominal solar effective temperature 5772 K'),'https://arxiv.org/abs/1510.07674','out',T2('ورودی B−V=۰٫۶۵۶ در رابطه‌ی Ballesteros 2012.','Input B−V=0.656 in Ballesteros’ 2012 formula.'))],
 cols:[col('نمونه','sample',S=>S.p.set==='near'?T2('همسایه','near'):T2('پرنور','bright')),col('N','N',(S,d)=>hs(S,d).n),col('میانه M_V','median M_V',(S,d)=>R2(hs(S,d).med)),col('کم‌نورتر از ☉ ٪','fainter than ☉ %',(S,d)=>R2(hs(S,d).faint*100,0)),col('B−V ستاره','star B−V',(S,d)=>R2(sel(S,d)[0])),col('M_V ستاره','star M_V',(S,d)=>R2(sel(S,d)[1])),col('T K','T K',(S,d)=>R2(d.tools.teff(sel(S,d)[0]),0))],
 steps:[
  [T2('نمونه‌ی همسایه‌ها (تا 25 پارسک) را ثبت کنید.','Record the neighbourhood sample (to 25 pc).'),r=>r.some(x=>x.p.set==='near'&&x.p.dmax===25)],
  [T2('نمونه را «ستاره‌های پرنور آسمان» کنید و ثبت کنید.','Switch to the stars bright in our sky and record.'),r=>r.some(x=>x.p.set==='bright'),
   PRE(T2('میانه‌ی قدر مطلق در نمونه‌ی پرنور چگونه است؟','How does the median absolute magnitude of the bright sample compare?'),[T2('تقریباً همان','About the same'),T2('بسیار پرنورتر (عدد کوچک‌تر)','Much brighter (smaller number)'),T2('کم‌نورتر','Fainter')],1,
    T2('ستاره‌های درخشان از حجم بسیار بزرگ‌تری وارد نمونه می‌شوند.','Luminous stars enter the sample from a far larger volume.'))],
  [T2('ستاره‌ی 40 Eri B را نشان کنید و ثبت کنید.','Mark 40 Eri B and record.'),r=>r.some(x=>x.p.star==='eri40b'),
   PRE(T2('40 Eri B از خورشید داغ‌تر است. درخشندگی‌اش چگونه است؟','40 Eri B is hotter than the Sun. How luminous is it?'),[T2('بسیار کمتر','Far less'),T2('بیشتر','More'),T2('برابر','Equal')],0,
    T2('کوتوله‌ی سفید سطح بسیار کوچکی دارد.','A white dwarf has a very small surface.'))],
  [T2('یک ردیف همسایه و یک ردیف پرنور را A و B کنید.','Mark one neighbourhood row and one bright row as A and B.'),(r,s)=>s.length===2&&r[s[0]].p.set!==r[s[1]].p.set]],
 quiz:[
  Q(T2('ستاره‌ی سرد و بسیار درخشان کجای نمودار است؟','Where does a cool, very luminous star sit?'),2,[
   [T2('پایین چپ','Lower left'),T2('آنجا کوتوله‌های سفیدند.','That is where white dwarfs are.')],
   [T2('بالا چپ','Upper left'),T2('آنجا داغ و درخشان است.','That is hot and bright.')],
   [T2('بالا راست','Upper right'),T2('درست: غول‌ها و ابرغول‌ها.','Right: giants and supergiants.')]]),
  Q(T2('چرا کوتوله‌های سرخ در آسمان شب دیده نمی‌شوند؟','Why are red dwarfs not seen in the night sky?'),0,[
   [T2('ذاتاً کم‌نورند','They are intrinsically faint'),T2('درست.','Right.')],
   [T2('کمیاب‌اند','They are rare'),T2('در همسایگی فراوان‌اند.','They are common nearby.')],
   [T2('همه دورند','They are all far'),T2('نزدیک‌ترین ستاره به خورشید کوتوله‌ی سرخ است.','The nearest star to the Sun is a red dwarf.')]]),
  Q(T2('فهرستی فقط از ستاره‌های پرنور آسمان ساخته شده. درباره‌ی «ستاره‌ی معمولی» چه می‌توان گفت؟','A list holds only stars bright in the sky. What can it say about the typical star?'),1,[
   [T2('میانگینش معمولی است','Its average is typical'),T2('گزینش به سود ستاره‌های درخشان است.','The selection favours luminous stars.')],
   [T2('گمراه‌کننده است','It misleads'),T2('درست: اثر گزینش.','Right: a selection effect.')],
   [T2('فقط رنگ‌ها درست‌اند','Only the colours hold'),T2('رنگ‌ها هم با همان گزینش عوض می‌شوند.','Colours are biased by the same selection.')]],true)]}
});
}
