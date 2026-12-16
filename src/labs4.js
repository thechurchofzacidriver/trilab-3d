/* ---------- guided labs, fourth batch: the six 3D-modelling experiments (src/experiments/ai3d.js) ----------
   Same format as labs.js. Table values are computed from the parameters with the experiment's own functions (tools);
   icp also shows the running iteration and pointnet the current input, both deterministic. */
{
const PRE=(q,o,a,why)=>({q,o,a,why});
const R2=(v,d=2)=>+(+v).toFixed(d);
const two=(r,s,f)=>s.length===2&&s.every(i=>f(r[i]));
const ords=(r,s,f)=>s.map(i=>f(r[i])).sort((a,b)=>a-b).join();
const vec=v=>'('+v.map(x=>R2(x)).join(', ')+')';
const AXN={x:T2('X','X'),y:T2('Y','Y'),z:T2('Z','Z'),d:T2('قطر','diagonal')};
const MODE={orig:T2('اصلی','original'),perm:T2('جایگشت','permuted'),crit:T2('بحرانی','critical only')};
const rig=(S,d)=>d.tools.rigCalc(S.p.ax,S.p.th,[S.p.tx,S.p.ty,S.p.tz]);
const rz=(x,th,tx,tz)=>x.p.ax==='z'&&x.p.th===th&&x.p.tx===tx&&x.p.ty===0&&x.p.tz===tz;
const st=(S,d)=>{const{f,B,X,Z,dn}=S.p,r=d.tools.stereoOf(f,B,X,Z),d2=r.d+dn,Z2=d2>.05?f*B/d2:null;return{d:r.d,Z2,err:Z2===null?null:Z2-Z,lin:-Z*Z*dn/(f*B)}};
const sx=(x,B,Z)=>x.p.f===800&&near(x.p.B,B,.001)&&x.p.Z===Z&&x.p.dn===1;
const ep=(S,d)=>d.tools.epSel(S);
const slope=(S,d)=>{const s=ep(S,d);return s.c.ok?R2((Math.atan(-s.l2[0]/s.l2[1])*180/Math.PI),2)+0:'—'};
const epE=(S,d,n)=>ep(S,d).c.ok?R2(d.tools.epTrial(S.p.B,S.p.toe,S.p.tz,S.p.sig,S.p.pl,n),3):'—';
const ex=(x,toe,dv,pl)=>near(x.p.B,1,.001)&&x.p.toe===toe&&x.p.tz===0&&x.p.dv===dv&&x.p.sig===.5&&x.p.i===1&&!!x.p.pl===pl;
const icpEnd=(S,d)=>{const t=d.tools,pr=t.icpProblem(S.p.ang,S.p.noise),r=t.icpRun(pr.src,pr.tgt,80),M=r.R,G0=pr.rg;let tr=0;for(let i=0;i<9;i++)tr+=M[i]*G0[i];
 return{rmse:r.hist[r.hist.length-1],err:Math.acos(Math.max(-1,Math.min(1,(tr-1)/2)))*180/Math.PI}};
const ch=(S,d)=>d.tools.chFor(S.p.s,S.p.D,S.p.tau);
const cx=(x,s,D)=>near(x.p.s,s,.001)&&near(x.p.D,D,.001)&&near(x.p.tau,.2,.001);
const pn=(x,mode,rot)=>x.p.mode===mode&&x.p.rot===rot;
const mem=(S,d)=>d.tools.memOf(+S.p.n,+S.p.b);
const vx=(x,n,b)=>+x.p.n===n&&+x.p.b===b;
Object.assign(LAB,{
rigid3d:{ghost:0,
 cols:[col('محور','axis',S=>AXN[S.p.ax]),col('θ°','θ°',S=>S.p.th),col('t','t',S=>vec([S.p.tx,S.p.ty,S.p.tz])),col('T·R·p','T·R·p',(S,d)=>vec(rig(S,d).TR)),col('R·T·p','R·T·p',(S,d)=>vec(rig(S,d).RT)),col('اختلاف','gap',(S,d)=>R2(rig(S,d).gap,3))],
 steps:[
  [T2('محور Z، θ=90° و t=(2, 0, 0) را ثبت کنید.','Record axis Z, θ=90°, t=(2, 0, 0).'),r=>r.some(x=>rz(x,90,2,0))],
  [T2('فقط θ را 180° کنید و ثبت کنید.','Change only θ to 180° and record.'),r=>r.some(x=>rz(x,180,2,0)),
   PRE(T2('با رفتن از 90° به 180°، اختلاف دو ترتیب چه می‌شود؟','Going from 90° to 180°, what happens to the gap between the two orders?'),[T2('دو برابر','Doubles'),T2('حدود 1.4 برابر','About 1.4 times'),T2('صفر می‌شود','Becomes zero')],1,
    T2('اختلاف برابر 2|t⊥| sin(θ/2) است: از 2.828 به 4 می‌رسد، یعنی √2 برابر.','The gap is 2|t⊥| sin(θ/2): it goes from 2.828 to 4, a factor of √2.'))],
  [T2('θ=90°، tₓ=0 و t_z=2 (انتقال موازی محور) را ثبت کنید.','Record θ=90°, tₓ=0, t_z=2 (translation along the axis).'),r=>r.some(x=>rz(x,90,0,2)),
   PRE(T2('اگر انتقال موازی محور دوران باشد، اختلاف دو ترتیب چه می‌شود؟','If the translation is parallel to the rotation axis, what is the gap?'),[T2('صفر','Zero'),T2('همان 2.828','Still 2.828'),T2('بیشتر','Larger')],0,
    T2('دوران، برداری را که روی محور است تغییر نمی‌دهد (R t = t)، پس دو ترتیب یکی‌اند.','A rotation leaves a vector along its axis unchanged (R t = t), so the two orders agree.'))],
  [T2('دو ردیف t=(2, 0, 0) را A و B کنید.','Mark the two t=(2, 0, 0) rows A and B.'),(r,s)=>two(r,s,x=>x.p.tx===2&&x.p.tz===0)&&ords(r,s,x=>x.p.th)==='90,180']],
 quiz:[
  Q(T2('کدام شرط‌ها یک ماتریس 3×3 را دوران می‌کنند؟','Which conditions make a 3×3 matrix a rotation?'),2,[
   [T2('فقط det R = +1','det R = +1 alone'),T2('ماتریس برشی هم می‌تواند دترمینان 1 داشته باشد.','A shear can also have determinant 1.')],
   [T2('فقط RᵀR = I','RᵀR = I alone'),T2('بازتاب هم متعامد است، ولی det آن −1 است.','A reflection is orthogonal too, with det −1.')],
   [T2('RᵀR = I و det R = +1','RᵀR = I and det R = +1'),T2('درست.','Right.')]]),
  Q(T2('کواترنیون q و −q چه دورانی می‌دهند؟','Which rotations do the quaternions q and −q give?'),0,[
   [T2('یک دوران','The same rotation'),T2('درست: هر درایه‌ی ماتریس از حاصل‌ضرب دو مؤلفه ساخته می‌شود.','Right: every matrix entry is built from products of two components.')],
   [T2('دو دوران وارون','Inverse rotations'),T2('وارون با قرینه کردن فقط بخش برداری به‌دست می‌آید.','The inverse comes from negating only the vector part.')],
   [T2('یکی بازتاب است','One is a reflection'),T2('کواترنیون یکه همیشه دوران می‌دهد.','A unit quaternion always gives a rotation.')]]),
  Q(T2('اگر t=0 باشد، T·R·p و R·T·p چه نسبتی دارند؟','With t=0, how do T·R·p and R·T·p compare?'),1,[
   [T2('قرینه‌اند','Opposite'),T2('هر دو همان R p می‌شوند.','Both reduce to R p.')],
   [T2('برابرند','Equal'),T2('درست: هر دو R p‌اند.','Right: both are R p.')],
   [T2('به محور بستگی دارد','Depends on the axis'),T2('بدون انتقال، محور اثری بر برابری ندارد.','Without translation the axis does not affect the equality.')]],true)]},
stereo:{ghost:0,
 cols:[col('f px','f px',S=>S.p.f),col('B m','B m',S=>R2(S.p.B)),col('Z m','Z m',S=>S.p.Z),col('δ px','δ px',S=>S.p.dn),col('d px','d px',(S,d)=>R2(st(S,d).d)),
  col('Z با خطا m','Z with error m',(S,d)=>{const z=st(S,d).Z2;return z===null?'∞':R2(z,3)}),col('ΔZ دقیق m','exact ΔZ m',(S,d)=>{const e=st(S,d).err;return e===null?'—':R2(e,3)}),col('تقریب خطی m','linear m',(S,d)=>R2(st(S,d).lin,3))],
 steps:[
  [T2('f=800، B=0.12، Z=4 و δ=1 را ثبت کنید.','Record f=800, B=0.12, Z=4, δ=1.'),r=>r.some(x=>sx(x,.12,4))],
  [T2('فقط Z را 8 کنید و ثبت کنید.','Change only Z to 8 and record.'),r=>r.some(x=>sx(x,.12,8)),
   PRE(T2('عمق دو برابر می‌شود. خطای عمق ناشی از همان 1 پیکسل تقریباً چند برابر می‌شود؟','The depth doubles. Roughly how much larger is the depth error from the same 1 px?'),[T2('2 برابر','2 times'),T2('4 برابر','4 times'),T2('تغییر نمی‌کند','No change')],1,
    T2('ΔZ ≈ Z²δ/(fB). مقدار دقیق از 0.16 به 0.615 متر می‌رسد (حدود 3.8 برابر).','ΔZ ≈ Z²δ/(fB). The exact value goes from 0.16 to 0.615 m (about 3.8 times).'))],
  [T2('در Z=8 فقط B را 0.24 کنید و ثبت کنید.','At Z=8, change only B to 0.24 and record.'),r=>r.some(x=>sx(x,.24,8)),
   PRE(T2('فاصله‌ی دوربین‌ها دو برابر شود، خطای عمق چه می‌شود؟','If the baseline doubles, what happens to the depth error?'),[T2('حدود نصف','About half'),T2('دو برابر','Doubles'),T2('تغییر نمی‌کند','No change')],0,
    T2('d از 12 به 24 پیکسل می‌رسد، پس یک پیکسل خطا سهم کمتری دارد: 0.615 به 0.32 متر.','d grows from 12 to 24 px, so one pixel matters less: 0.615 becomes 0.32 m.'))],
  [T2('دو ردیف Z=8 را A و B کنید.','Mark the two Z=8 rows A and B.'),(r,s)=>two(r,s,x=>x.p.Z===8)&&ords(r,s,x=>R2(x.p.B))==='0.12,0.24']],
 quiz:[
  Q(T2('رابطه‌ی عمق با اختلاف‌منظر کدام است؟','How is depth related to disparity?'),2,[
   [T2('Z = d/(fB)','Z = d/(fB)'),T2('نقطه‌ی نزدیک‌تر اختلاف‌منظر بیشتری دارد.','A nearer point has a larger disparity.')],
   [T2('Z = f·d/B','Z = f·d/B'),T2('با بزرگ شدن d باید Z کم شود.','Z must fall as d grows.')],
   [T2('Z = fB/d','Z = fB/d'),T2('درست.','Right.')]]),
  Q(T2('نقطه‌ی بسیار دور چه اختلاف‌منظری دارد؟','What disparity does a very distant point have?'),0,[
   [T2('نزدیک صفر','Close to zero'),T2('درست: برای همین خطای عمق آن بزرگ است.','Right: which is why its depth error is large.')],
   [T2('بسیار بزرگ','Very large'),T2('d = fB/Z با بزرگ شدن Z کوچک می‌شود.','d = fB/Z shrinks as Z grows.')],
   [T2('برابر B','Equal to B'),T2('d بر حسب پیکسل است و B بر حسب متر.','d is in pixels and B in metres.')]]),
  Q(T2('برای همان δ، کدام خطای عمق را کم می‌کند؟','For the same δ, what reduces the depth error?'),1,[
   [T2('کم کردن f','Lowering f'),T2('f در مخرج است؛ کم کردنش خطا را زیاد می‌کند.','f is in the denominator; lowering it raises the error.')],
   [T2('زیاد کردن f یا B','Raising f or B'),T2('درست: ΔZ ≈ Z²δ/(fB).','Right: ΔZ ≈ Z²δ/(fB).')],
   [T2('دورتر بردن جسم','Moving the object away'),T2('خطا تقریباً با Z² زیاد می‌شود.','The error grows roughly as Z².')]],true)]},
epipolar:{ghost:0,
 cols:[col('چرخش°','toe-in°',S=>S.p.toe),col('فاصله از خط px','offset px',S=>S.p.dv),col('صفحه','plane',S=>S.p.pl?T2('بله','yes'):T2('خیر','no')),col('فاصله‌ی x₂ تا l₂ px','x₂ to l₂ px',(S,d)=>{const v=ep(S,d).dist;return v===null?'—':R2(v,2)}),
  col('شیب l₂°','slope of l₂°',slope),col('خطای F نرمال px','F error, normalised px',(S,d)=>epE(S,d,true)),col('خطای F خام px','F error, raw px',(S,d)=>epE(S,d,false))],
 steps:[
  [T2('حالت آغازین (B=1، چرخش 15°، σ=0.5، نقطه‌ی 1) را ثبت کنید.','Record the starting state (B=1, toe-in 15°, σ=0.5, point 1).'),r=>r.some(x=>ex(x,15,0,false))],
  [T2('فقط «فاصله از خط» را 10 کنید و ثبت کنید.','Change only “Offset from the line” to 10 and record.'),r=>r.some(x=>ex(x,15,10,false)),
   PRE(T2('نشانه را 10 پیکسل عمود بر خط می‌بریم. x̃₂ᵀF x̃₁ چه می‌شود؟','The mark is moved 10 px at right angles to the line. What happens to x̃₂ᵀF x̃₁?'),[T2('صفر می‌ماند','Stays zero'),T2('دیگر صفر نیست','Is no longer zero')],1,
    T2('حاصل‌ضرب برابر است با فاصله از خط ضرب در طول (a, b)؛ فقط برای نقطه‌ی روی خط صفر می‌شود.','The product equals the distance to the line times the length of (a, b); it is zero only for a point on the line.'))],
  [T2('فاصله از خط را 0 و چرخش را 0 کنید و ثبت کنید.','Set the offset to 0 and toe-in to 0, then record.'),r=>r.some(x=>ex(x,0,0,false)),
   PRE(T2('دو دوربین موازی می‌شوند و فقط جابه‌جایی جانبی دارند. خط l₂ چه شکلی می‌شود؟','The cameras become parallel, displaced only sideways. What does l₂ look like?'),[T2('افقی','Horizontal'),T2('عمودی','Vertical'),T2('مورب، رو به مرکز','Slanted toward the centre')],0,
    T2('اپیپول‌ها به بی‌نهایت می‌روند و خط‌ها افقی می‌شوند؛ این همان حالت استریوی آزمایش پیشین است.','The epipoles move to infinity and the lines become horizontal: the stereo case of the previous experiment.'))],
  [T2('«همه‌ی نقطه‌ها روی یک صفحه» را روشن کنید و ثبت کنید.','Turn “All points on one plane” on and record.'),r=>r.some(x=>ex(x,0,0,true)),
   PRE(T2('24 تطابق همه روی یک صفحه‌اند. خطای F برآوردی چه می‌شود؟','All 24 matches lie on one plane. What happens to the error of the estimated F?'),[T2('کمتر می‌شود؛ صحنه ساده‌تر است','Falls; the scene is simpler'),T2('بسیار بیشتر می‌شود','Grows a lot'),T2('تغییر نمی‌کند','No change')],1,
    T2('نقطه‌های هم‌صفحه با بی‌شمار F سازگارند (خانواده‌ای دوپارامتری)، پس نویز تعیین می‌کند کدام برگزیده شود.','Coplanar points fit a whole two-parameter family of F, so the noise decides which one is picked.'))],
  [T2('دو ردیف چرخش 0° (با صفحه و بی‌صفحه) را A و B کنید.','Mark the two 0° rows (with and without the plane) A and B.'),(r,s)=>two(r,s,x=>x.p.toe===0&&x.p.dv===0)&&ords(r,s,x=>x.p.pl?1:0)==='0,1']],
 quiz:[
  Q(T2('F از نقطه‌ی x₁ چه می‌دهد؟','What does F give for a point x₁?'),1,[
   [T2('خود نقطه‌ی متناظر','The matching point itself'),T2('بدون عمق، جای نقطه روی خط معلوم نیست.','Without depth the place on the line is unknown.')],
   [T2('خطی در تصویر دوم','A line in the second image'),T2('درست: l₂ = F x̃₁.','Right: l₂ = F x̃₁.')],
   [T2('عمق نقطه','The depth of the point'),T2('برای عمق باید هر دو تطابق و دوربین‌ها معلوم باشند.','Depth needs both matches and the cameras.')]]),
  Q(T2('چرا رتبه‌ی F برابر 2 است؟','Why does F have rank 2?'),0,[
   [T2('چون [t]ₓ رتبه‌ی 2 دارد','Because [t]ₓ has rank 2'),T2('درست: همه‌ی خط‌ها از اپیپول می‌گذرند.','Right: all the lines pass through the epipole.')],
   [T2('چون تصویر دوبعدی است','Because images are 2D'),T2('F ماتریس 3×3 در مختصات همگن است.','F is 3×3 in homogeneous coordinates.')],
   [T2('چون دو دوربین داریم','Because there are two cameras'),T2('رتبه به شمار دوربین ربط مستقیم ندارد.','Rank is not a count of cameras.')]]),
  Q(T2('دوربین فقط می‌چرخد و جابه‌جا نمی‌شود. برای تطابق‌ها چه مدلی درست است؟','A camera only rotates, without moving. Which model fits the matches?'),2,[
   [T2('ماتریس بنیادی','The fundamental matrix'),T2('t = 0 است و F صفر می‌شود.','t = 0, so F vanishes.')],
   [T2('فقط عمق استریو','Stereo depth'),T2('بدون فاصله‌ی دوربین عمقی به‌دست نمی‌آید.','No baseline means no depth.')],
   [T2('هوموگرافی','A homography'),T2('درست.','Right.')]],true)]},
icp:{ghost:0,
 cols:[col('زاویه‌ی شروع°','start angle°',S=>S.p.ang),col('نویز','noise',S=>S.p.noise),col('تکرار','iteration',S=>S.hist.length-1),col('RMSE فعلی','RMSE now',S=>R2(S.hist[S.hist.length-1],4)),
  col('RMSE نهایی','final RMSE',(S,d)=>R2(icpEnd(S,d).rmse,4)),col('خطای دوران نهایی°','final rotation error°',(S,d)=>R2(icpEnd(S,d).err,1))],
 steps:[
  [T2('«اجرای خودکار» را خاموش کنید؛ زاویه‌ی 40° و نویز 0 را در تکرار 0 ثبت کنید.','Turn “Run automatically” off; record 40°, noise 0 at iteration 0.'),r=>r.some(x=>x.p.ang===40&&x.p.noise===0&&!x.p.auto&&x.v[2]===0)],
  [T2('سه بار «یک تکرار ICP» را بزنید و ثبت کنید.','Press “One ICP iteration” three times and record.'),r=>r.some(x=>x.p.ang===40&&x.p.noise===0&&x.v[2]>=3)],
  [T2('زاویه را 55° کنید و ثبت کنید (ستون‌های «نهایی» را بخوانید).','Set 55° and record (read the “final” columns).'),r=>r.some(x=>x.p.ang===55&&x.p.noise===0)],
  [T2('زاویه را 60° کنید و ثبت کنید.','Set 60° and record.'),r=>r.some(x=>x.p.ang===60&&x.p.noise===0),
   PRE(T2('زاویه‌ی شروع فقط 5° بیشتر از 55° است. ICP روی این جسم به کجا می‌رسد؟','The start is only 5° beyond 55°. Where does ICP end up on this object?'),[T2('همان پاسخ درست','The same right answer'),T2('پاسخ درست، فقط کندتر','Right, only slower'),T2('یک پاسخ غلط و پایدار','A stable wrong answer')],2,
    T2('تطابق‌های نزدیک‌ترین همسایه غلط می‌شوند و ICP در کمینه‌ی محلی می‌ماند: حدود 26.6° خطا. این مرز مخصوص همین جسم است، نه قانون کلی.','Nearest-neighbour matches go wrong and ICP settles in a local minimum, about 26.6° off. The threshold belongs to this object; it is not a general law.'))],
  [T2('ردیف‌های 55° و 60° را A و B کنید.','Mark the 55° and 60° rows A and B.'),(r,s)=>ords(r,s,x=>x.p.ang)==='55,60']],
 quiz:[
  Q(T2('هر تکرار ICP چه می‌کند؟','What does one ICP iteration do?'),1,[
   [T2('تطابق درست را از پیش می‌داند','It knows the true matches'),T2('تطابق‌ها حدس نزدیک‌ترین همسایه‌اند.','The matches are nearest-neighbour guesses.')],
   [T2('نزدیک‌ترین همسایه‌ها، سپس بهترین حرکت صلب','Nearest neighbours, then the best rigid motion'),T2('درست.','Right.')],
   [T2('شکل ابر را تغییر می‌دهد','It deforms the cloud'),T2('حرکت صلب فاصله‌ها را حفظ می‌کند.','A rigid motion preserves distances.')]]),
  Q(T2('چرا شروع نزدیک به پاسخ مهم است؟','Why does a good initial guess matter?'),2,[
   [T2('وگرنه det R منفی می‌شود','Otherwise det R turns negative'),T2('فرمول هورن همیشه دوران می‌دهد.','Horn’s formula always returns a rotation.')],
   [T2('فقط برای سرعت','Only for speed'),T2('پاسخ نهایی هم ممکن است غلط باشد.','The final answer can be wrong too.')],
   [T2('ICP فقط کمینه‌ی محلی را تضمین می‌کند','ICP only guarantees a local minimum'),T2('درست.','Right.')]]),
  Q(T2('برای جسم کاملاً کروی، ICP دوران را می‌تواند تعیین کند؟','Can ICP determine the rotation of a perfect sphere?'),0,[
   [T2('نه؛ دوران‌ها از هم تشخیص‌پذیر نیستند','No; rotations are indistinguishable'),T2('درست: شکل متقارن پاسخ یکتا ندارد.','Right: a symmetric shape has no unique answer.')],
   [T2('بله، همیشه','Yes, always'),T2('کره پس از دوران همان کره است.','A rotated sphere is the same sphere.')],
   [T2('بله، با تکرار بیشتر','Yes, with more iterations'),T2('تکرار بیشتر اطلاعات تازه نمی‌سازد.','More iterations add no information.')]],true)]},
chamfer:{ghost:0,
 cols:[col('s','s',S=>R2(S.p.s)),col('D','D',S=>R2(S.p.D)),col('τ','τ',S=>R2(S.p.tau)),col('Chamfer','Chamfer',(S,d)=>R2(ch(S,d).cd,4)),col('F-score','F-score',(S,d)=>R2(ch(S,d).F,4)),
  col('D²/(N+1)، فقط s=0','D²/(N+1), s=0 only',S=>S.p.s===0?R2(S.p.D**2/201,4):'—')],
 steps:[
  [T2('s=0، D=0 و τ=0.2 را ثبت کنید.','Record s=0, D=0, τ=0.2.'),r=>r.some(x=>cx(x,0,0))],
  [T2('فقط D را 3 کنید و ثبت کنید.','Change only D to 3 and record.'),r=>r.some(x=>cx(x,0,3)),
   PRE(T2('یک نقطه‌ی پرت در فاصله‌ی 3 اضافه می‌شود. F-score چه می‌شود؟','One outlier is added at distance 3. What happens to the F-score?'),[T2('تقریباً نصف می‌شود','Roughly halves'),T2('خیلی کم پایین می‌آید','Drops very little'),T2('صفر می‌شود','Falls to zero')],1,
    T2('فقط precision از 1 به 200/201 می‌رسد؛ F = 0.9975. Chamfer از 0 به 0.0448 می‌رود.','Only precision moves, from 1 to 200/201; F = 0.9975. Chamfer goes from 0 to 0.0448.'))],
  [T2('D را 6 کنید و ثبت کنید.','Set D to 6 and record.'),r=>r.some(x=>cx(x,0,6)),
   PRE(T2('فاصله‌ی نقطه‌ی پرت دو برابر می‌شود. Chamfer چند برابر می‌شود؟','The outlier distance doubles. By what factor does Chamfer grow?'),[T2('2','2'),T2('4','4'),T2('تغییر نمی‌کند','No change')],1,
    T2('سهم نقطه‌ی پرت D²/(N+1) است: از 0.0448 به 0.1791.','The outlier contributes D²/(N+1): from 0.0448 to 0.1791.'))],
  [T2('ردیف‌های D=3 و D=6 را A و B کنید.','Mark the D=3 and D=6 rows A and B.'),(r,s)=>two(r,s,x=>x.p.s===0)&&ords(r,s,x=>R2(x.p.D))==='3,6']],
 quiz:[
  Q(T2('چرا Chamfer دوطرفه است؟','Why is Chamfer computed in both directions?'),2,[
   [T2('برای سرعت','For speed'),T2('دو جهت کار را بیشتر می‌کند.','Two directions cost more.')],
   [T2('تا همیشه زیر 1 بماند','To stay below 1'),T2('Chamfer کران بالای 1 ندارد.','Chamfer is not bounded by 1.')],
   [T2('تا هم نقطه‌ی اضافه و هم بخش جاافتاده دیده شود','To catch both extra points and missing parts'),T2('درست.','Right.')]]),
  Q(T2('پیش‌بینی فقط بخش کوچکی از سطح را دقیق ساخته است. کدام بالا می‌ماند؟','A prediction reproduces only a small patch, accurately. Which stays high?'),0,[
   [T2('Precision','Precision'),T2('درست: نقاط ساخته‌شده نزدیک سطح‌اند، ولی recall کم است.','Right: the predicted points lie on the surface, but recall is low.')],
   [T2('Recall','Recall'),T2('recall سهم سطح واقعیِ پوشش‌داده‌شده است.','Recall is the share of the true surface covered.')],
   [T2('هر دو','Both'),T2('بخش‌های جاافتاده recall را کم می‌کنند.','Missing parts lower recall.')]],true),
  Q(T2('F-score به τ وابسته است؟','Does the F-score depend on τ?'),1,[
   [T2('نه','No'),T2('τ مشخص می‌کند چه فاصله‌ای «درست» است.','τ decides which distance counts as correct.')],
   [T2('بله؛ باید τ را همراهش گزارش کرد','Yes; τ must be reported with it'),T2('درست.','Right.')],
   [T2('فقط وقتی نقطه‌ی پرت باشد','Only with outliers'),T2('بدون نقطه‌ی پرت هم τ اثر دارد.','τ matters without outliers too.')]])]},
pointnet:{ghost:null,
 cols:[col('ورودی','input',S=>MODE[S.p.mode]),col('دوران°','rotation°',S=>S.p.rot),col('نقاط ورودی','input points',S=>S.nIn),col('نقاط بحرانی','critical points',S=>S.nCrit),col('تغییر نسبی ویژگی','relative feature change',S=>R2(S.dRel,4))],
 steps:[
  [T2('ابر اصلی با دوران 0 را ثبت کنید.','Record the original cloud at rotation 0.'),r=>r.some(x=>pn(x,'orig',0))],
  [T2('ورودی را «جایگشت تصادفی» کنید و ثبت کنید.','Switch input to “Randomly permuted points” and record.'),r=>r.some(x=>pn(x,'perm',0)),
   PRE(T2('ترتیب 128 نقطه به‌هم می‌خورد. بردار ویژگی چقدر عوض می‌شود؟','The order of the 128 points is shuffled. How much does the feature vector change?'),[T2('هیچ','Not at all'),T2('کمی','Slightly'),T2('زیاد','A lot')],0,
    T2('بیشینه‌گیری به ترتیب بستگی ندارد، پس تغییر دقیقاً صفر است.','A max does not depend on order, so the change is exactly zero.'))],
  [T2('ورودی را «فقط نقاط بحرانی» کنید و ثبت کنید.','Switch to “Critical points only” and record.'),r=>r.some(x=>pn(x,'crit',0)),
   PRE(T2('بیشتر نقطه‌ها حذف می‌شوند. ویژگی چه می‌شود؟','Most points are removed. What happens to the feature?'),[T2('به‌شدت عوض می‌شود','Changes strongly'),T2('همان می‌ماند','Stays the same'),T2('صفر می‌شود','Becomes zero')],1,
    T2('بیشینه‌ی هر کانال از یک نقطه‌ی بحرانی می‌آید و آن نقطه‌ها مانده‌اند.','Each channel’s maximum comes from a critical point, and those are all still there.'))],
  [T2('ابر اصلی را با دوران 30° ثبت کنید.','Record the original cloud rotated 30°.'),r=>r.some(x=>pn(x,'orig',30)),
   PRE(T2('همان جسم را 30° می‌چرخانیم. ویژگی چه می‌شود؟','The same object is rotated by 30°. What happens to the feature?'),[T2('همان می‌ماند','Stays the same'),T2('عوض می‌شود','Changes')],1,
    T2('MLP مختصات خام را می‌خواند؛ این شبکه‌ی ساده (بدون T-Net و آموزش با دوران) ناوردای دوران نیست.','The MLP reads raw coordinates; this plain network (no T-Net, no rotation augmentation) is not rotation-invariant.'))],
  [T2('ردیف دوران 0 ابر اصلی و ردیف 30° را A و B کنید.','Mark the original rows at 0° and 30° as A and B.'),(r,s)=>two(r,s,x=>x.p.mode==='orig')&&ords(r,s,x=>x.p.rot)==='0,30']],
 quiz:[
  Q(T2('کدام عمل ناوردایی جایگشت را می‌سازد؟','Which operation gives permutation invariance?'),1,[
   [T2('MLP مشترک به‌تنهایی','The shared MLP alone'),T2('خروجی آن با ترتیب نقاط جابه‌جا می‌شود.','Its outputs move with the point order.')],
   [T2('تابع متقارن مثل بیشینه','A symmetric function such as max'),T2('درست.','Right.')],
   [T2('چسباندن خروجی‌ها پشت هم','Concatenating the outputs'),T2('چسباندن به ترتیب وابسته است.','Concatenation depends on order.')]]),
  Q(T2('با 32 کانال، حداکثر چند نقطه‌ی بحرانی ممکن است؟','With 32 channels, what is the largest possible number of critical points?'),0,[
   [T2('32','32'),T2('درست: هر کانال حداکثر یک نقطه را برمی‌گزیند.','Right: each channel picks at most one point.')],
   [T2('128','128'),T2('هر کانال فقط یک بیشینه دارد.','Each channel has only one maximum.')],
   [T2('بی‌حد','Unlimited'),T2('شمار کانال‌ها آن را محدود می‌کند.','The channel count limits it.')]],true),
  Q(T2('افزودن نقطه‌ای که در هیچ کانالی از بیشینه‌ی فعلی بالاتر نمی‌رود:','Adding a point that beats no current channel maximum:'),2,[
   [T2('ویژگی را کمی کم می‌کند','lowers the feature a little'),T2('بیشینه هرگز با افزودن نقطه کم نمی‌شود.','A max never drops when points are added.')],
   [T2('ویژگی را کمی زیاد می‌کند','raises it a little'),T2('از هیچ بیشینه‌ای بالاتر نرفته است.','It exceeds no maximum.')],
   [T2('ویژگی را تغییر نمی‌دهد','leaves it unchanged'),T2('درست.','Right.')]])]},
voxmem:{ghost:0,
 cols:[col('n','n',S=>+S.p.n),col('بایت/خانه','bytes/cell',S=>+S.p.b),col('اشغال‌شده','occupied',(S,d)=>mem(S,d).occ),col('متراکم (بایت)','dense (bytes)',(S,d)=>mem(S,d).dense),col('تنک (بایت)','sparse (bytes)',(S,d)=>mem(S,d).sparse),col('متراکم/تنک','dense/sparse',(S,d)=>R2(mem(S,d).dense/mem(S,d).sparse,2))],
 steps:[
  [T2('n=16 و 4 بایت را ثبت کنید.','Record n=16 with 4 bytes.'),r=>r.some(x=>vx(x,16,4))],
  [T2('فقط n را 32 کنید و ثبت کنید.','Change only n to 32 and record.'),r=>r.some(x=>vx(x,32,4)),
   PRE(T2('وضوح دو برابر می‌شود. شمار خانه‌های اشغال‌شده تقریباً چند برابر می‌شود؟','The resolution doubles. Roughly how many times more cells are occupied?'),[T2('2','2'),T2('4','4'),T2('8','8')],1,
    T2('پوسته سطح است و تقریباً با n² رشد می‌کند (576 به 2480)، ولی همه‌ی خانه‌ها 8 برابر می‌شوند.','A shell is a surface and grows roughly as n² (576 to 2480), while the full grid grows 8 times.'))],
  [T2('n=8 و 1 بایت را ثبت کنید.','Record n=8 with 1 byte.'),r=>r.some(x=>vx(x,8,1)),
   PRE(T2('در وضوح 8 با 1 بایت در هر خانه، کدام کم‌حجم‌تر است؟ (تنک برای هر خانه‌ی اشغال‌شده 4 بایت شاخص هم دارد.)','At n=8 with 1 byte per cell, which is smaller? (Sparse also stores a 4-byte index per occupied cell.)'),[T2('تنک','Sparse'),T2('متراکم','Dense')],1,
    T2('متراکم 512 بایت است و تنک 840: وقتی مقدار کوچک و اشغال زیاد باشد، سربار شاخص نمی‌ارزد.','Dense takes 512 bytes and sparse 840: with small values and high occupancy the index overhead does not pay off.'))],
  [T2('ردیف‌های n=16 و n=32 (4 بایت) را A و B کنید.','Mark the n=16 and n=32 rows (4 bytes) A and B.'),(r,s)=>two(r,s,x=>+x.p.b===4)&&ords(r,s,x=>+x.p.n)==='16,32']],
 quiz:[
  Q(T2('حافظه‌ی شبکه‌ی متراکم با n چگونه رشد می‌کند؟','How does dense grid memory grow with n?'),2,[
   [T2('خطی','Linearly'),T2('سه بعد داریم.','There are three dimensions.')],
   [T2('با n²','As n²'),T2('n² برای سطح است.','n² describes a surface.')],
   [T2('با n³','As n³'),T2('درست.','Right.')]]),
  Q(T2('شبکه‌ی 128³ با 4 بایت در هر خانه چقدر است؟','How large is a 128³ grid with 4 bytes per cell?'),1,[
   [T2('2 MiB','2 MiB'),T2('این برای 1 بایت در هر خانه است.','That is for 1 byte per cell.')],
   [T2('8 MiB','8 MiB'),T2('درست: 128³×4 = 8,388,608 بایت.','Right: 128³×4 = 8,388,608 bytes.')],
   [T2('512 KiB','512 KiB'),T2('128³ بیش از دو میلیون خانه دارد.','128³ is over two million cells.')]],true),
  Q(T2('نمایش تنک کی به‌صرفه است؟','When does a sparse representation pay off?'),0,[
   [T2('وقتی بیشتر خانه‌ها خالی‌اند','When most cells are empty'),T2('درست: سربار شاخص جبران می‌شود.','Right: the index overhead is repaid.')],
   [T2('همیشه','Always'),T2('در n=8 با 1 بایت، متراکم کوچک‌تر بود.','At n=8 with 1 byte, dense was smaller.')],
   [T2('وقتی همه‌ی خانه‌ها پرند','When every cell is full'),T2('آن‌وقت شاخص فقط سربار است.','Then the index is pure overhead.')]])]}
});
}
