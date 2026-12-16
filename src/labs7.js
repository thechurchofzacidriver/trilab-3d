/* ---------- guided labs, seventh batch: crystal, induction, tunnel, periodic ----------
   Same format as labs.js. crystal columns are counted from the built lattice; induction and tunnel use the experiment's own functions;
   periodic reads the same element data the tiles use. */
{
const PRE=(q,o,a,why)=>({q,o,a,why});
const R2=(v,d=2)=>+(+v).toFixed(d);
const two=(r,s,f)=>s.length===2&&s.every(i=>f(r[i]));
const ords=(r,s,f)=>s.map(i=>f(r[i])).sort((a,b)=>a-b).join();
/* neighbours per atom in the finite block, counted from the drawn bonds */
const degrees=S=>{const d=S.sites.map(()=>0);for(const[i,j]of S.pairs){d[i]++;d[j]++}return d};
const CR={nacl:'NaCl',cscl:'CsCl',diamond:T2('الماس','diamond'),fcc:'FCC Cu'};
const cr=(x,t,n)=>x.p.type===t&&Math.round(x.p.cells)===n;
const ind=(x,v,N,a)=>near(x.p.v,v,.001)&&x.p.N===N&&near(x.p.a,a,.001);
const tn=(x,V,w)=>near(x.p.V,V,.001)&&near(x.p.w,w,.001)&&near(x.p.k,2,.001);
const el=z=>ELEMENTS[z-1],dash=v=>v==null?'—':v;
const z=x=>Math.round(x.p.z);
Object.assign(LAB,{
crystal:{ghost:null,
 cols:[col('ساختار','structure',S=>CR[S.p.type]),col('سلول در هر راستا','cells per axis',S=>Math.round(S.p.cells)),col('اتم‌ها','atoms',S=>S.sites.length),col('پیوندها','bonds',S=>S.pairs.length),
  col('بیشترین همسایه','most neighbours',S=>Math.max(...degrees(S))),col('میانگین همسایه','mean neighbours',S=>R2(2*S.pairs.length/S.sites.length)),
  col('اتم با بیشترین همسایه ٪','atoms at the most %',S=>{const d=degrees(S),m=Math.max(...d);return R2(100*d.filter(v=>v===m).length/d.length,1)})],
 steps:[
  [T2('NaCl با 2 سلول در هر راستا را ثبت کنید.','Record NaCl with 2 cells per axis.'),r=>r.some(x=>cr(x,'nacl',2))],
  [T2('فقط سلول‌ها را 3 کنید و ثبت کنید.','Change only the cells to 3 and record.'),r=>r.some(x=>cr(x,'nacl',3)),
   PRE(T2('بلور بزرگ‌تر می‌شود. «بیشترین همسایه» و «میانگین همسایه» چه می‌شوند؟','The block grows. What happens to “most neighbours” and “mean neighbours”?'),[T2('هر دو بیشتر می‌شوند','Both rise'),T2('بیشینه ثابت، میانگین بیشتر','The most stays, the mean rises'),T2('هر دو ثابت','Both stay')],1,
    T2('هر اتم درونی همیشه 6 همسایه دارد؛ فقط سهم اتم‌های سطحی کم می‌شود، پس میانگین از 4.80 به 5.14 می‌رسد.','An inner atom always has 6 neighbours; only the share of surface atoms drops, so the mean goes from 4.80 to 5.14.'))],
  [T2('ساختار CsCl (با 3 سلول) را ثبت کنید.','Record CsCl (3 cells).'),r=>r.some(x=>cr(x,'cscl',3)),
   PRE(T2('در CsCl یک یون در مرکز مکعبی از یون‌های دیگر است. بیشترین همسایه چند است؟','In CsCl an ion sits at the centre of a cube of the others. What is the most neighbours?'),[T2('6','6'),T2('8','8'),T2('12','12')],1,
    T2('هشت رأس مکعب: کوئوردیناسیون 8 به 8.','The eight cube corners: coordination 8 : 8.'))],
  [T2('مس FCC با 1 سلول را ثبت کنید.','Record FCC copper with 1 cell.'),r=>r.some(x=>cr(x,'fcc',1)),
   PRE(T2('کوئوردیناسیون FCC برابر 12 است. در یک سلول تنها هم اتمی 12 همسایه دارد؟','FCC coordination is 12. In a single cell, does any atom have 12 neighbours?'),[T2('بله','Yes'),T2('خیر، کمتر','No, fewer')],1,
    T2('همه‌ی 14 اتم یک سلول روی سطح آن‌اند؛ بیشترین همسایه 8 است.','All 14 atoms of one cell lie on its surface; the most is 8.'))],
  [T2('FCC با 2 سلول را ثبت کنید و دو ردیف FCC را A و B کنید.','Record FCC with 2 cells and mark the two FCC rows A and B.'),(r,s)=>two(r,s,x=>x.p.type==='fcc')&&ords(r,s,x=>Math.round(x.p.cells))==='1,2']],
 quiz:[
  Q(T2('عدد کوئوردیناسیون در NaCl چند است؟','What is the coordination number in NaCl?'),0,[
   [T2('6','6'),T2('درست: هر یون شش همسایه‌ی ناهمنام دارد.','Right: each ion has six neighbours of the other kind.')],
   [T2('1، چون مولکول NaCl است','1, since it is an NaCl molecule'),T2('NaCl جامد مولکول جدا ندارد؛ یک شبکه‌ی یونی است.','Solid NaCl has no separate molecules; it is an ionic lattice.')],
   [T2('8','8'),T2('این CsCl است.','That is CsCl.')]]),
  Q(T2('چرا میانگین همسایه در نمونه‌ی کوچک از عدد کوئوردیناسیون کمتر است؟','Why is the mean in a small block below the coordination number?'),2,[
   [T2('چون اتم‌ها می‌لرزند','Because atoms vibrate'),T2('مدل ارتعاش ندارد.','The model has no vibration.')],
   [T2('چون پیوندها می‌شکنند','Because bonds break'),T2('چیزی نشکسته است.','Nothing has broken.')],
   [T2('چون اتم‌های سطح همسایه‌ی کمتری دارند','Because surface atoms have fewer neighbours'),T2('درست: در بلور واقعی سهم سطح ناچیز است.','Right: in a real crystal the surface share is tiny.')]]),
  Q(T2('سلول FCC هشت رأس (هرکدام سهم ⅛) و شش مرکز وجه (هرکدام سهم ½) دارد. چند اتم به یک سلول می‌رسد؟','An FCC cell has 8 corners (⅛ each) and 6 face centres (½ each). How many atoms belong to one cell?'),1,[
   [T2('14','14'),T2('14 شمار اتم‌های رسم‌شده است؛ بیشترشان مشترک‌اند.','14 is the number drawn; most are shared.')],
   [T2('4','4'),T2('درست: 8×⅛ + 6×½ = 4.','Right: 8×⅛ + 6×½ = 4.')],
   [T2('12','12'),T2('12 عدد کوئوردیناسیون است.','12 is the coordination number.')]],true)]},
induction:{ghost:null,
 refs:[
  REF(T2('μ₀ (N/A²)','μ₀ (N/A²)'),d=>d.tools.MU0,1.25663706127e-6,'N/A²',T2('NIST/CODATA 2022: ثابت مغناطیسی خلأ μ₀ = 1.256 637 061 27(20)×10⁻⁶ N/A². مدل 4π×10⁻⁷ را به‌کار می‌برد که تا پیش از بازتعریف SI در 2019 دقیق بود؛ اختلاف نسبی حدود 10⁻¹⁰ است.','NIST/CODATA 2022: vacuum magnetic permeability μ₀ = 1.256 637 061 27(20)×10⁻⁶ N/A². The model uses 4π×10⁻⁷, which was exact until the 2019 SI redefinition; the relative gap is about 10⁻¹⁰.'),'https://physics.nist.gov/cuu/Constants/Table/allascii.txt','in')],
 cols:[col('v m/s','v m/s',S=>S.p.v),col('N','N',S=>S.p.N),col('a cm','a cm',S=>S.p.a),
  col('بیشینه‌ی |ε| V','peak |ε| V',(S,d)=>R2(d.tools.emf(S.p.N,S.p.a/100,S.p.a/200,S.p.v),4)),
  col('بیشینه‌ی Φ µWb','peak Φ µWb',(S,d)=>R2(d.tools.phi(S.p.a/100,0)*1e6,2)),
  col('فاصله‌ی دو قله ms','peak-to-peak ms',S=>S.p.v?R2(S.p.a/100/S.p.v*1000,0):'—')],
 steps:[
  [T2('v=0.3، N=200 و a=4 را ثبت کنید.','Record v=0.3, N=200, a=4.'),r=>r.some(x=>ind(x,.3,200,4))],
  [T2('فقط تندی را 0.6 کنید و ثبت کنید.','Change only the speed to 0.6 and record.'),r=>r.some(x=>ind(x,.6,200,4)),
   PRE(T2('تندی دو برابر می‌شود. بیشینه‌ی |ε| چه می‌شود؟','The speed doubles. What happens to the peak |ε|?'),[T2('همان','The same'),T2('دو برابر','Doubles'),T2('چهار برابر','Quadruples')],1,
    T2('همان تغییر شار در نصف زمان رخ می‌دهد: ε دو برابر و فاصله‌ی دو قله نصف.','The same flux change happens in half the time: ε doubles and the peak spacing halves.'))],
  [T2('تندی را 0.3 برگردانید، N را 400 کنید و ثبت کنید.','Set the speed back to 0.3, set N=400 and record.'),r=>r.some(x=>ind(x,.3,400,4))],
  [T2('N را 200 و شعاع را 8 کنید و ثبت کنید.','Set N=200 and the radius to 8, then record.'),r=>r.some(x=>ind(x,.3,200,8)),
   PRE(T2('شعاع پیچه دو برابر می‌شود (آهنربای کوچک روی محور). بیشینه‌ی |ε| چه می‌شود؟','The coil radius doubles (small magnet on the axis). What happens to the peak |ε|?'),[T2('چهار برابر','Quadruples'),T2('دو برابر','Doubles'),T2('یک‌چهارم','A quarter')],2,
    T2('برای آهنربای دوقطبی، بیشینه‌ی شار با 1/a کم می‌شود و پیمودنش هم دو برابر طول می‌کشد: ε با 1/a².','For a dipole magnet the peak flux falls as 1/a and takes twice as long to build: ε goes as 1/a².'))],
  [T2('ردیف‌های v=0.3 و v=0.6 (N=200، a=4) را A و B کنید.','Mark the v=0.3 and v=0.6 rows (N=200, a=4) A and B.'),(r,s)=>two(r,s,x=>x.p.N===200&&near(x.p.a,4,.001))&&ords(r,s,x=>x.p.v)==='0.3,0.6']],
 quiz:[
  Q(T2('آهنربا درون پیچه ساکن است. ε چقدر است؟','A magnet rests inside the coil. What is ε?'),1,[
   [T2('بیشینه، چون شار بیشینه است','Maximum, since the flux is maximum'),T2('ε به تغییر شار وابسته است، نه مقدار آن.','ε depends on the change of flux, not its size.')],
   [T2('صفر','Zero'),T2('درست: شار تغییر نمی‌کند.','Right: the flux does not change.')],
   [T2('به N بستگی دارد','Depends on N'),T2('N ضرب در صفر همچنان صفر است.','N times zero is still zero.')]]),
  Q(T2('چرا ε هنگام نزدیک شدن و دور شدن آهنربا علامت مخالف دارد؟','Why does ε have opposite signs as the magnet approaches and leaves?'),0,[
   [T2('شار اول زیاد و بعد کم می‌شود','The flux rises, then falls'),T2('درست: علامت ε خلاف علامت dΦ/dt است.','Right: ε has the opposite sign to dΦ/dt.')],
   [T2('قطب آهنربا برمی‌گردد','The magnet pole flips'),T2('آهنربا نمی‌چرخد.','The magnet does not rotate.')],
   [T2('تندی منفی می‌شود','The speed turns negative'),T2('جهت حرکت ثابت است.','The direction of motion stays.')]]),
  Q(T2('شار پیچه‌ی 100 دوری در 0.1 s به اندازه‌ی 2 mWb تغییر می‌کند. اندازه‌ی ε میانگین چند است؟','The flux through a 100-turn coil changes by 2 mWb in 0.1 s. What is the mean |ε|?'),2,[
   [T2('0.02 V','0.02 V'),T2('N را فراموش کرده‌اید.','The factor N is missing.')],
   [T2('200 V','200 V'),T2('mWb را به Wb تبدیل کنید.','Convert mWb to Wb.')],
   [T2('2 V','2 V'),T2('درست: 100 × 0.002 / 0.1.','Right: 100 × 0.002 / 0.1.')]],true)]},
tunnel:{ghost:null,
 cols:[col('V₀','V₀',S=>S.p.V),col('پهنا w','width w',S=>S.p.w),col('k₀','k₀',S=>S.p.k),col('E=k₀²/2','E=k₀²/2',S=>R2(S.p.k**2/2)),col('E/V₀','E/V₀',S=>S.p.V?R2(S.p.k**2/2/S.p.V):'—'),
  col('T موج تخت ٪','plane-wave T %',(S,d)=>R2(d.Tplane(S)*100,1))],
 steps:[
  [T2('مقدارهای پیش‌فرض (V₀=2.4، w=1، k₀=2) را ثبت کنید.','Record the defaults (V₀=2.4, w=1, k₀=2).'),r=>r.some(x=>tn(x,2.4,1))],
  [T2('فقط پهنا را 2 کنید و ثبت کنید.','Change only the width to 2 and record.'),r=>r.some(x=>tn(x,2.4,2)),
   PRE(T2('E کمتر از V₀ است. با دو برابر شدن پهنا، ضریب عبور چه می‌شود؟','E is below V₀. When the width doubles, the transmission?'),[T2('نصف می‌شود','Halves'),T2('خیلی بیشتر از نصف کم می‌شود','Falls far more than by half'),T2('تغییر نمی‌کند','Stays')],1,
    T2('کاهش تقریباً نمایی است (e^(−2κw)): از حدود 35٪ به 6٪.','The fall is roughly exponential (e^(−2κw)): from about 35% to 6%.'))],
  [T2('پهنا را 1 و V₀ را 1.5 کنید (E بالاتر از سد) و ثبت کنید.','Set width 1 and V₀=1.5 (E above the barrier), then record.'),r=>r.some(x=>tn(x,1.5,1)),
   PRE(T2('انرژی از سد بیشتر است. آیا همه‌ی موج عبور می‌کند؟','The energy exceeds the barrier. Does all of the wave get through?'),[T2('بله، 100٪','Yes, 100%'),T2('خیر، بخشی بازمی‌تابد','No, part reflects')],1,
    T2('در کوانتوم روی سد هم بازتاب داریم: T حدود 72٪.','Quantum waves reflect even above the barrier: T is about 72%.'))],
  [T2('V₀=0.8 و w=2 را ثبت کنید.','Record V₀=0.8, w=2.'),r=>r.some(x=>tn(x,.8,2)),
   PRE(T2('E بالاتر از سد است و نیم‌طول‌موج داخل سد تقریباً برابر پهناست. T؟','E is above the barrier and half a wavelength inside it about equals the width. T is?'),[T2('نزدیک 100٪','Near 100%'),T2('حدود 50٪','About 50%'),T2('نزدیک صفر','Near zero')],0,
    T2('بازتاب‌های دو لبه یکدیگر را خنثی می‌کنند (تشدید عبور).','The reflections from the two edges cancel (transmission resonance).'))],
  [T2('دو ردیف V₀=2.4 (w=1 و w=2) را A و B کنید.','Mark the two V₀=2.4 rows (w=1 and w=2) A and B.'),(r,s)=>two(r,s,x=>near(x.p.V,2.4,.001))&&ords(r,s,x=>x.p.w)==='1,2']],
 quiz:[
  Q(T2('ذره‌ای که از سد تونل می‌زند، انرژی‌اش چه می‌شود؟','What happens to the energy of a particle that tunnels?'),2,[
   [T2('بخشی را از دست می‌دهد','Part of it is lost'),T2('سد ثابت است و انرژی نمی‌گیرد.','A static barrier takes no energy.')],
   [T2('بیشتر می‌شود','It increases'),T2('چیزی به آن انرژی نمی‌دهد.','Nothing supplies energy.')],
   [T2('همان می‌ماند','It stays the same'),T2('درست: فقط احتمال عبور کمتر از 1 است.','Right: only the probability of passing is below 1.')]]),
  Q(T2('ستون «T موج تخت» برای چه موجی دقیق است؟','For which wave is the “plane-wave T” column exact?'),1,[
   [T2('بسته‌موج روی صفحه','The wavepacket on screen'),T2('بسته‌موج چند k دارد و عددش کمی فرق می‌کند.','The packet holds many k values, so its number differs.')],
   [T2('موجی با یک k معین','A wave with one definite k'),T2('درست.','Right.')],
   [T2('هر ذره‌ی کلاسیک','Any classical particle'),T2('ذره‌ی کلاسیک تونل نمی‌زند.','A classical particle does not tunnel.')]]),
  Q(T2('اگر e^(−2κw) برابر 0.1 باشد و w دو برابر شود، این عامل تقریباً چند می‌شود؟','If e^(−2κw) is 0.1 and w doubles, the factor becomes about?'),0,[
   [T2('0.01','0.01'),T2('درست: e^(−4κw) = (0.1)².','Right: e^(−4κw) = (0.1)².')],
   [T2('0.05','0.05'),T2('کاهش نمایی است، نه خطی.','The fall is exponential, not linear.')],
   [T2('0.2','0.2'),T2('سد پهن‌تر عبور را کم می‌کند.','A wider barrier transmits less.')]],true)]},
periodic:{ghost:null,
 refs:[
  REF(T2('انرژی یونش نخست لیتیم','First ionisation energy, lithium'),()=>ELEMENTS[2][7],520.22,'kJ/mol',T2('NIST Atomic Spectra Database: 5.391714996 eV × 96.4853 = 520.22 kJ/mol (گردشده در جدول برنامه).','NIST Atomic Spectra Database: 5.391714996 eV × 96.4853 = 520.22 kJ/mol (rounded in the app’s table).'),'https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html','in'),
  REF(T2('انرژی یونش نخست سدیم','First ionisation energy, sodium'),()=>ELEMENTS[10][7],495.85,'kJ/mol',T2('NIST Atomic Spectra Database: 5.13907696 eV × 96.4853 = 495.85 kJ/mol (گردشده در جدول برنامه).','NIST Atomic Spectra Database: 5.13907696 eV × 96.4853 = 495.85 kJ/mol (rounded in the app’s table).'),'https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html','in'),
  REF(T2('انرژی یونش نخست اکسیژن','First ionisation energy, oxygen'),()=>ELEMENTS[7][7],1313.94,'kJ/mol',T2('NIST Atomic Spectra Database: 13.618055 eV × 96.4853 = 1313.94 kJ/mol (گردشده در جدول برنامه).','NIST Atomic Spectra Database: 13.618055 eV × 96.4853 = 1313.94 kJ/mol (rounded in the app’s table).'),'https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html','in')],
 cols:[col('Z','Z',S=>S.sel),col('نماد','symbol',S=>el(S.sel)[1]),col('الکترونگاتیوی','electronegativity',S=>dash(el(S.sel)[5])),col('شعاع کووالانسی pm','covalent radius pm',S=>dash(el(S.sel)[6])),col('یونش kJ/mol','ionisation kJ/mol',S=>dash(el(S.sel)[7]))],
 steps:[
  [T2('Z=3 (لیتیم) را ثبت کنید (لغزنده یا کلیک روی کاشی).','Record Z=3, lithium (slider or click the tile).'),r=>r.some(x=>z(x)===3)],
  [T2('Z=11 (سدیم، زیر لیتیم) را ثبت کنید.','Record Z=11, sodium (below lithium).'),r=>r.some(x=>z(x)===11),
   PRE(T2('در یک گروه رو به پایین، انرژی یونش چه می‌شود؟','Going down a group, the ionisation energy?'),[T2('بیشتر','Rises'),T2('کمتر','Falls'),T2('ثابت','Stays')],1,
    T2('الکترون بیرونی در لایه‌ی دورتر است: از 520 به 496 kJ/mol و شعاع بزرگ‌تر.','The outer electron sits in a farther shell: 520 to 496 kJ/mol, with a larger radius.'))],
  [T2('Z=17 (کلر، هم‌دوره‌ی سدیم) را ثبت کنید.','Record Z=17, chlorine (same period as sodium).'),r=>r.some(x=>z(x)===17),
   PRE(T2('کلر 6 الکترون و 6 پروتون بیشتر از سدیم دارد. شعاع آن؟','Chlorine has 6 more electrons and protons than sodium. Its radius is?'),[T2('بزرگ‌تر','Larger'),T2('کوچک‌تر','Smaller'),T2('برابر','Equal')],1,
    T2('الکترون‌ها در همان لایه‌اند و بار هسته بیشتر آن‌ها را می‌کشد.','The electrons share a shell and the larger nuclear charge pulls them in.'))],
  [T2('Z=7 (نیتروژن) را ثبت کنید.','Record Z=7, nitrogen.'),r=>r.some(x=>z(x)===7)],
  [T2('Z=8 (اکسیژن) را ثبت کنید.','Record Z=8, oxygen.'),r=>r.some(x=>z(x)===8),
   PRE(T2('اکسیژن بعد از نیتروژن است. انرژی یونش آن نسبت به نیتروژن؟','Oxygen follows nitrogen. Compared with nitrogen its ionisation energy is?'),[T2('بیشتر','Higher'),T2('کمتر','Lower')],1,
    T2('استثنای روند: در اکسیژن یک اوربیتال 2p دو الکترون دارد و دافعه‌ی آن‌ها جدا کردن یکی را آسان‌تر می‌کند.','An exception to the trend: oxygen has a paired 2p orbital, and that repulsion makes one electron easier to remove.'))],
  [T2('ردیف‌های لیتیم و سدیم را A و B کنید.','Mark the lithium and sodium rows A and B.'),(r,s)=>s.length===2&&ords(r,s,z)==='3,11']],
 quiz:[
  Q(T2('در یک دوره از چپ به راست، شعاع اتمی معمولاً؟','Across a period, the atomic radius usually?'),0,[
   [T2('کم می‌شود','Decreases'),T2('درست.','Right.')],
   [T2('زیاد می‌شود','Increases'),T2('بار مؤثر هسته بیشتر می‌شود.','The effective nuclear charge grows.')],
   [T2('ثابت است','Is constant'),T2('ستون شعاع ثابت نیست.','The radius column is not constant.')]]),
  Q(T2('ترتیب عنصرها در جدول با چیست؟','What orders the elements in the table?'),1,[
   [T2('جرم اتمی','Atomic mass'),T2('تلوریم سنگین‌تر از ید است ولی پیش از آن می‌آید.','Tellurium is heavier than iodine yet comes first.')],
   [T2('عدد اتمی','Atomic number'),T2('درست.','Right.')],
   [T2('شعاع','Radius'),T2('شعاع یکنواخت تغییر نمی‌کند.','Radius does not vary monotonically.')]]),
  Q(T2('کدام انرژی یونش بیشتری دارد: پتاسیم (Z=19) یا سدیم؟','Which has the higher ionisation energy, potassium (Z=19) or sodium?'),1,[
   [T2('پتاسیم','Potassium'),T2('پتاسیم پایین‌تر است و الکترونش دورتر.','Potassium is lower, with a farther electron.')],
   [T2('سدیم','Sodium'),T2('درست: در گروه رو به پایین کم می‌شود.','Right: it falls down the group.')],
   [T2('برابرند','They are equal'),T2('لایه‌ی بیرونی‌شان یکی نیست.','Their outer shells differ.')]],true)]}
});
}
