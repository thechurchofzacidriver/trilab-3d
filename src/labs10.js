/* ---------- guided labs: graph SLAM, differentiable rendering, flatland NeRF and splatting (src/experiments/vision2.js) ----------
   slam and diffrender values follow from the parameters; nerf and splat rows record the live training state (step and PSNR). */
{
const PRE=(q,o,a,why)=>({q,o,a,why});
const R2=(v,d=2)=>+(+v).toFixed(d);
const two=(r,s,f)=>s.length===2&&s.every(i=>f(r[i]));
const ONOFF=v=>v?T2('روشن','on'):T2('خاموش','off');
const slam=(S,d)=>d.tools.slRun(d.tools.slArgs(S.p));
const sl=(x,o)=>Object.entries({so:.06,seed:1,opt:true,loop:true,assoc:'nn',gate:.9,...o}).every(([k,v])=>x.p[k]===v);
const dr=(x,mode,tau)=>x.p.mode===mode&&x.p.tau===tau&&x.p.off===4;
const it=x=>+x.v[0];
Object.assign(LAB,{
slam:{ghost:0,
 cols:[col('بهینه‌سازی','optimise',S=>ONOFF(S.p.opt)),col('بستن حلقه','loop closure',S=>ONOFF(S.p.loop)),col('گیت m','gate m',S=>R2(S.p.gate)),col('خطای مسیر m','path RMSE m',(S,d)=>R2(slam(S,d).ate,3)),col('خطای پایانی m','final m',(S,d)=>R2(slam(S,d).end,3)),col('نشانه‌ی نقشه','map points',(S,d)=>slam(S,d).nlm)],
 steps:[
  [T2('با تنظیم‌های پیش‌فرض (هر دو روشن) «ثبت» کنید.','With the default settings (both on), press Record.'),r=>r.some(x=>sl(x,{}))],
  [T2('فقط «بهینه‌سازی گراف» را خاموش کنید و ثبت کنید.','Switch only “Optimise the graph” off and record.'),r=>r.some(x=>sl(x,{opt:false})),
   PRE(T2('اگر ربات فقط حرکت‌های خودش را جمع بزند، خطای مسیر چه می‌شود؟','If the robot only adds up its own motions, what happens to the path error?'),[T2('تقریباً همان','About the same'),T2('چند برابر می‌شود','Several times larger'),T2('کمتر می‌شود','Smaller')],1,
    T2('خطای هر گام روی گام‌های بعد جمع می‌شود: از 0.043 به 0.253 متر.','Each step\'s error carries into all later ones: from 0.043 to 0.253 m.'))],
  [T2('بهینه‌سازی را روشن و «بستن حلقه» را خاموش کنید و ثبت کنید.','Turn optimisation back on, switch loop closure off, and record.'),r=>r.some(x=>sl(x,{loop:false})),
   PRE(T2('بدون بستن حلقه، چند نشانه در نقشه می‌ماند؟ (15 نشانه‌ی واقعی دیده می‌شود)','Without loop closure, how many points end up in the map? (15 real landmarks are seen)'),[T2('همان 15','Still 15'),T2('بیشتر از 15','More than 15'),T2('کمتر از 15','Fewer than 15')],1,
    T2('نشانه‌های ابتدای مسیر دوباره به‌عنوان نشانه‌ی تازه ثبت می‌شوند.','Landmarks from the start of the path are entered again as new ones.'))],
  [T2('ردیف «هر دو روشن» و ردیف «حلقه خاموش» را A و B کنید.','Mark the “both on” row and the “loop off” row A and B.'),(r,s)=>two(r,s,x=>x.p.opt)&&s.map(i=>+!!r[i].p.loop).sort().join()==='0,1']],
 quiz:[
  Q(T2('مجهول‌های گراف SLAM چیست؟','What are the unknowns in graph SLAM?'),2,[
   [T2('فقط مکان ربات','Only the robot poses'),T2('آن‌گاه نقشه باید از پیش معلوم باشد.','That would require a known map.')],
   [T2('فقط جای نشانه‌ها','Only the landmarks'),T2('آن‌گاه مکان ربات باید دقیق باشد.','That would require exact poses.')],
   [T2('مکان‌ها و نشانه‌ها با هم','Poses and landmarks together'),T2('درست.','Right.')]]),
  Q(T2('بستن حلقه چه چیزی به گراف می‌افزاید؟','What does loop closure add to the graph?'),0,[
   [T2('قیدی میان اکنون و گذشته‌ی دور','A constraint between now and the distant past'),T2('درست: همین قید خطای انباشته را پخش و اصلاح می‌کند.','Right: that constraint spreads and corrects the accumulated error.')],
   [T2('حسگر دقیق‌تر','A more accurate sensor'),T2('دقت حسگر تغییر نمی‌کند.','The sensor accuracy does not change.')],
   [T2('مکان مطلق (مثل GPS)','An absolute position (like GPS)'),T2('همه‌ی اندازه‌گیری‌ها همچنان نسبی‌اند.','All measurements remain relative.')]]),
  Q(T2('یک تطبیق غلط نشانه‌ها چه خطری دارد؟','Why is one wrong landmark match dangerous?'),1,[
   [T2('هیچ؛ میانگین‌گیری خنثایش می‌کند','None; averaging cancels it'),T2('مربع خطا به داده‌ی پرت بسیار حساس است.','Squared error is very sensitive to outliers.')],
   [T2('قید نادرست نقشه و مسیر را می‌کشد','The false constraint drags map and path'),T2('درست.','Right.')],
   [T2('فقط یک نشانه حذف می‌شود','Only one landmark is lost'),T2('اثرش به مکان‌های مرتبط هم می‌رسد.','It also affects the connected poses.')]],true)]},
diffrender:{ghost:0,
 cols:[col('رسترساز','rasteriser',S=>S.p.mode==='soft'?T2('نرم','soft'):T2('سخت','hard')),col('τ px','τ px',S=>R2(S.p.tau)),col('گام','step',S=>S.s.it),col('خطا E','error E',(S,d)=>R2(d.tools.drLoss(S.s.V,S.p.tau,S.p.mode==='soft'),4)),col('IoU','IoU',(S,d)=>R2(d.tools.drIoU(S.s.V),3))],
 steps:[
  [T2('رسترساز را «سخت» کنید، «ده گام» را بزنید و ثبت کنید.','Set the rasteriser to “hard”, press “Ten steps”, then record.'),r=>r.some(x=>x.p.mode==='hard'&&+x.v[2]>=10)],
  [T2('«نرم» با τ=1 بگذارید، تا دست‌کم گام 200 صبر کنید و ثبت کنید.','Choose “soft” with τ=1, wait until at least step 200, and record.'),r=>r.some(x=>dr(x,'soft',1)&&+x.v[2]>=200),
   PRE(T2('گرادیان مثلث سخت صفر بود. با لبه‌ی نرم چه می‌شود؟','The hard triangle had zero gradient. What happens with a soft edge?'),[T2('باز هم ثابت می‌ماند','Still stuck'),T2('به هدف نزدیک می‌شود','Moves onto the target'),T2('تصادفی می‌پرد','Jumps randomly')],1,
    T2('پوشش پیوسته مشتق دارد و IoU از حدود 0.33 به حدود 0.96 می‌رسد.','Continuous coverage has a derivative: IoU rises from about 0.33 to about 0.96.'))],
  [T2('τ=4 بگذارید، تا گام 200 صبر کنید و ثبت کنید.','Set τ=4, wait until step 200, and record.'),r=>r.some(x=>dr(x,'soft',4)&&+x.v[2]>=200),
   PRE(T2('با لبه‌ی خیلی نرم (τ=4) هم‌پوشانی نهایی چگونه است؟','With a very soft edge (τ=4), how good is the final overlap?'),[T2('بهتر','Better'),T2('همان','The same'),T2('بدتر','Worse')],2,
    T2('هدف سخت است و خروجی بسیار محو؛ کمینه‌ی خطا روی مثلث درست نمی‌افتد (IoU حدود 0.5).','The target is hard and the output very blurred; the error minimum is not at the true triangle (IoU about 0.5).'))],
  [T2('ردیف‌های τ=1 و τ=4 را A و B کنید.','Mark the τ=1 and τ=4 rows A and B.'),(r,s)=>two(r,s,x=>x.p.mode==='soft')&&s.map(i=>r[i].p.tau).sort().join()==='1,4']],
 quiz:[
  Q(T2('گرادیان رسترساز سخت نسبت به رأس‌ها چیست؟','What is the gradient of a hard rasteriser with respect to the vertices?'),0,[
   [T2('تقریباً همه‌جا صفر','Zero almost everywhere'),T2('درست: خروجی پله‌ای است.','Right: the output is a step function.')],
   [T2('بی‌نهایت در همه‌جا','Infinite everywhere'),T2('فقط در لحظه‌ی پرش تعریف‌نشده است.','It is undefined only at the jumps.')],
   [T2('ثابت و مثبت','Constant and positive'),T2('خروجی با جابه‌جایی کوچک تغییر نمی‌کند.','The output does not change under small moves.')]]),
  Q(T2('کدام پیکسل‌ها بیشترین اطلاعات را برای حرکت رأس‌ها دارند؟','Which pixels carry most information for moving the vertices?'),2,[
   [T2('مرکز مثلث','The centre of the triangle'),T2('آنجا α≈1 و مشتق تقریباً صفر است.','There α≈1 and the derivative is almost zero.')],
   [T2('گوشه‌های تصویر','The image corners'),T2('آنجا α≈0 است.','There α≈0.')],
   [T2('پیکسل‌های نزدیک لبه','Pixels near the edges'),T2('درست.','Right.')]]),
  Q(T2('برای رسیدن هم‌زمان به برد دور و دقت لبه چه کاری معقول است؟','How can one get both long range and sharp edges?'),1,[
   [T2('τ را همیشه بزرگ نگه داریم','Keep τ large'),T2('سوگیری می‌ماند.','The bias remains.')],
   [T2('از τ بزرگ شروع و کم‌کم کوچکش کنیم','Start with a large τ and reduce it'),T2('درست: به این کار annealing می‌گویند.','Right: this is annealing.')],
   [T2('رسترساز سخت','Use a hard rasteriser'),T2('گرادیان ندارد.','It has no gradient.')]],true)]},
nerf:{ghost:0,
 cols:[col('گام','step',S=>S.m.it),col('L','L',S=>S.m.L),col('دوربین','cameras',S=>S.m.views.length),col('PSNR آموزش','train PSNR',S=>R2(S.tr,1)),col('PSNR دیده‌نشده','unseen PSNR',S=>R2(S.te,1))],
 steps:[
  [T2('L=4 و 8 دوربین؛ تا دست‌کم گام 1000 صبر کنید و ثبت کنید.','L=4 with 8 cameras: wait until at least step 1000 and record.'),r=>r.some(x=>x.p.L===4&&x.p.nv===8&&it(x)>=1000)],
  [T2('L=0 کنید، تا گام 1000 صبر کنید و ثبت کنید.','Set L=0, wait until step 1000, and record.'),r=>r.some(x=>x.p.L===0&&x.p.nv===8&&it(x)>=1000),
   PRE(T2('بدون رمزگذاری مکانی، تصویرهای آموزش چگونه می‌شوند؟','Without positional encoding, how good are the training pictures?'),[T2('تیزتر','Sharper'),T2('محوتر، با PSNR کمتر','Blurrier, with lower PSNR'),T2('بی‌تغییر','Unchanged')],1,
    T2('شبکه‌ی کوچک با ورودی خام (x, y) تابع‌های تیز را کند و ناقص یاد می‌گیرد.','A small network with raw (x, y) inputs learns sharp functions slowly and poorly.'))],
  [T2('L=4 و فقط 2 دوربین؛ تا گام 1000 صبر کنید و ثبت کنید.','L=4 with only 2 cameras: wait until step 1000 and record.'),r=>r.some(x=>x.p.L===4&&x.p.nv===2&&it(x)>=1000),
   PRE(T2('با 2 دوربین، PSNR زاویه‌های دیده‌نشده نسبت به 8 دوربین چه می‌شود؟','With 2 cameras, what happens to the unseen-view PSNR compared with 8?'),[T2('خیلی کمتر','Much lower'),T2('همان','The same'),T2('بیشتر','Higher')],0,
    T2('دو عکس صحنه را یکتا تعیین نمی‌کنند: آموزش عالی، زاویه‌ی تازه خراب.','Two pictures do not determine the scene: training is excellent, new angles are bad.'))],
  [T2('ردیف‌های 8 دوربین و 2 دوربین (L=4) را A و B کنید.','Mark the 8-camera and 2-camera rows (L=4) A and B.'),(r,s)=>two(r,s,x=>x.p.L===4)&&s.map(i=>r[i].p.nv).sort().join()==='2,8']],
 quiz:[
  Q(T2('شبکه‌ی NeRF برای هر نقطه چه می‌دهد؟','What does a NeRF network return for a point?'),1,[
   [T2('عمق نزدیک‌ترین سطح','The depth of the nearest surface'),T2('عمق از ترکیب روی پرتو به‌دست می‌آید.','Depth comes out of the blend along the ray.')],
   [T2('چگالی و رنگ','Density and colour'),T2('درست.','Right.')],
   [T2('شماره‌ی جسم','An object label'),T2('شبکه چیزی درباره‌ی «جسم» نمی‌داند.','The network knows nothing about objects.')]]),
  Q(T2('برچسب آموزش NeRF چیست؟','What supervises a NeRF?'),0,[
   [T2('رنگ پیکسل عکس‌ها','The pixel colours of the pictures'),T2('درست: مدل سه‌بعدی داده نمی‌شود.','Right: no 3D model is given.')],
   [T2('چگالی واقعی نقطه‌ها','The true density of points'),T2('چگالی هرگز مستقیم داده نمی‌شود.','Density is never given directly.')],
   [T2('مدل CAD صحنه','A CAD model of the scene'),T2('لازم نیست.','Not needed.')]]),
  Q(T2('چرا PSNR دوربین‌های دیده‌نشده جدا گزارش می‌شود؟','Why report the PSNR of unseen cameras separately?'),2,[
   [T2('چون محاسبه‌اش سریع‌تر است','It is faster to compute'),T2('سرعت دلیل آن نیست.','Speed is not the reason.')],
   [T2('چون همیشه برابر آموزش است','It always equals training'),T2('معمولاً کمتر است.','It is usually lower.')],
   [T2('چون تعمیم را می‌سنجد','It measures generalisation'),T2('درست.','Right.')]],true)]},
splat:{ghost:0,
 cols:[col('گام','step',S=>S.m.it),col('تقسیم','split',S=>ONOFF(S.m.densify)),col('دوربین','cameras',S=>S.m.views.length),col('گاوسی','Gaussians',S=>S.m.n),col('PSNR آموزش','train PSNR',S=>R2(S.tr,1)),col('PSNR دیده‌نشده','unseen PSNR',S=>R2(S.te,1))],
 steps:[
  [T2('شمار آغازین 6، تقسیم خاموش، 8 دوربین؛ تا گام 900 صبر کنید و ثبت کنید.','Start with 6 Gaussians, splitting off, 8 cameras: wait until step 900 and record.'),r=>r.some(x=>x.p.N===6&&!x.p.den&&x.p.nv===8&&it(x)>=900)],
  [T2('«تقسیم و هرس» را روشن کنید، تا گام 900 صبر کنید و ثبت کنید.','Switch “Split and prune” on, wait until step 900, and record.'),r=>r.some(x=>x.p.N===6&&x.p.den&&x.p.nv===8&&it(x)>=900),
   PRE(T2('با همان 6 گاوسی آغازین، تقسیم خودکار چه می‌کند؟','From the same 6 Gaussians, what does automatic splitting do?'),[T2('گاوسی‌ها زیاد می‌شوند و خطا کم','More Gaussians and less error'),T2('فقط حذف می‌کند','It only removes'),T2('فرقی نمی‌کند','No difference')],0,
    T2('شش لکه برای سه قرص با لبه‌ی تیز کم است؛ تقسیم ظرفیت را همان‌جا که لازم است می‌افزاید.','Six blobs are too few for three sharp-edged discs; splitting adds capacity where it is needed.'))],
  [T2('شمار آغازین 30، تقسیم خاموش و 2 دوربین؛ تا گام 900 صبر کنید و ثبت کنید.','Start with 30, splitting off, 2 cameras: wait until step 900 and record.'),r=>r.some(x=>x.p.N===30&&!x.p.den&&x.p.nv===2&&it(x)>=900),
   PRE(T2('با 2 دوربین کدام بیشتر است؟','With 2 cameras, which is higher?'),[T2('PSNR آموزش','Training PSNR'),T2('PSNR دیده‌نشده','Unseen PSNR'),T2('برابرند','They are equal')],0,
    T2('گاوسی‌ها دو عکس را خوب می‌سازند ولی جای درستشان در عمق معلوم نمی‌شود.','The Gaussians reproduce two pictures well, but their depth is not pinned down.'))],
  [T2('دو ردیف 6 گاوسی (تقسیم خاموش و روشن) را A و B کنید.','Mark the two 6-Gaussian rows (splitting off and on) A and B.'),(r,s)=>two(r,s,x=>x.p.N===6)&&s.map(i=>+!!r[i].p.den).sort().join()==='0,1']],
 quiz:[
  Q(T2('Gaussian Splatting صحنه را چگونه نگه می‌دارد؟','How does Gaussian Splatting store the scene?'),1,[
   [T2('در وزن‌های یک شبکه','In network weights'),T2('این روش NeRF است.','That is NeRF.')],
   [T2('فهرست صریح گاوسی‌ها','As an explicit list of Gaussians'),T2('درست.','Right.')],
   [T2('شبکه‌ی وکسل متراکم','A dense voxel grid'),T2('گاوسی‌ها جای آزاد دارند.','Gaussians can sit anywhere.')]]),
  Q(T2('چرا Σ را با چرخش و دو مقیاس می‌سازند؟','Why build Σ from a rotation and two scales?'),2,[
   [T2('برای رنگ دقیق‌تر','For better colour'),T2('ربطی به رنگ ندارد.','Unrelated to colour.')],
   [T2('برای مرتب‌سازی عمق','For depth sorting'),T2('مرتب‌سازی با مرکز است.','Sorting uses the centre.')],
   [T2('تا هنگام بهینه‌سازی کوواریانس معتبر بماند','So it stays a valid covariance during optimisation'),T2('درست: همیشه مثبت‌معین است.','Right: it is always positive definite.')]]),
  Q(T2('گاوسی نزدیک به دوربین با کدری بالا چه اثری دارد؟','What does a near, opaque Gaussian do?'),0,[
   [T2('سهم گاوسی‌های پشتش را کم می‌کند','Reduces the share of those behind it'),T2('درست: حاصل‌ضرب (1−α).','Right: the product of (1−α).')],
   [T2('رنگش با پشتی‌ها جمع ساده می‌شود','Its colour is simply added'),T2('ترکیب آلفاست، نه جمع ساده.','It is alpha blending, not a plain sum.')],
   [T2('اثری ندارد','No effect'),T2('کدری بالا یعنی پوشاندن.','High opacity means occlusion.')]],true)]}
});
}
