/* ================= astronomy: solar system, Moon phases & eclipses, stars ================= */
{
const rad=d=>d*Math.PI/180,AU=1.495978707e8/* km */,GMS=1.32712440018e11/* km³/s² */;
/* mean elements at J2000: a (AU), e, mean longitude L0, longitude of perihelion w (deg); inclinations ignored */
const PL8=[['mercury','تیر','Mercury',.3871,.20564,252.25,77.46,'#b8b0a6',.16],['venus','ناهید','Venus',.72334,.00678,181.98,131.6,'#e8c27a',.25],['earth','زمین','Earth',1,.01671,100.46,102.94,'#4a9dff',.26],['mars','بهرام','Mars',1.52371,.09339,355.45,336.06,'#e2603f',.2],['jupiter','برجیس (مشتری)','Jupiter',5.20289,.04839,34.4,14.73,'#d9a778',.62],['saturn','کیوان','Saturn',9.53668,.05386,49.95,92.6,'#e6d29a',.52],['uranus','اورانوس','Uranus',19.18916,.04726,313.24,170.95,'#8fe0e0',.38],['neptune','نپتون','Neptune',30.06992,.00859,304.88,44.96,'#5f7bff',.37]];
const periodDays=a=>365.25*a**1.5;
/* heliocentric position (AU) d days after J2000: solve Kepler's equation M = E − e sinE */
const orbit=(a,e,L0,w,d)=>{const M=rad(L0-w)+2*Math.PI*d/periodDays(a);let E=M;for(let i=0;i<8;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));const x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E),c=Math.cos(rad(w)),s=Math.sin(rad(w));return[x*c-y*s,x*s+y*c,a*(1-e*Math.cos(E))]};
const speed=(a,r)=>Math.sqrt(GMS*(2/r-1/a)/AU);
const J2000=Date.UTC(2000,0,1,12),today=()=>(Date.now()-J2000)/864e5;
const scaled=(p,x,y,r)=>{if(p.scale==='true'){const k=9/30.1;return[x*k,0,-y*k]}const k=1.75*Math.sqrt(r)/r;return[x*k,0,-y*k]};
EXPS.push({id:'solar',subj:'astro',lvl:0,glow:.35,floorY:-5,cam:{p:[0,15,13],t:[0,0,0]},
name:tag('منظومه‌ی خورشیدی','The Solar System'),tag:tag('مدارهای کپلر و جای سیاره‌ها','Kepler orbits & planet positions'),
desc:tag('جای تقریبی هشت سیاره از حل معادله‌ی کپلر. از امروز شروع می‌شود. روی سیاره‌ای کلیک کنید. اندازه‌ی سیاره‌ها و در حالت فشرده فاصله‌ها به مقیاس نیستند.','Approximate positions of the eight planets from Kepler’s equation, starting today. Click a planet. Planet sizes, and distances in compressed mode, are not to scale.'),
formula:'T² = a³ ,  M = E − e sin E ,  v² = GM(2/r − 1/a)',icon:'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 12a9 6 0 1 0 18 0 9 6 0 1 0-18 0',
params:[PL('sel','سیاره','Planet',PL8.map(p=>[p[0],p[1],p[2]]),'earth'),PR('spd','روز در هر ثانیه','Days per second',0,400,5,20),PL('scale','فاصله‌ها','Distances',[['comp','فشرده','Compressed'],['true','به مقیاس','To scale']],'comp'),PB('go','برگشت به امروز','Back to today','primary',true)],
init(S,C){const T=C.T;S.d=today();const sun=makeBall(C,'#ffcc55',.55,2.4);S.p8=PL8.map(p=>({p,m:makeBall(C,p[7],p[8],.35),o:makeLine(C,181,p[7])}));S.p8.forEach(q=>{q.o.l.material.transparent=true;q.o.l.material.opacity=.4});
 const ring=new T.Mesh(new T.RingGeometry(.7,1.05,40),new T.MeshBasicMaterial({color:'#e6d29a',side:T.DoubleSide,transparent:true,opacity:.6}));ring.rotation.x=-1.15;S.p8[5].m.add(ring);ring.scale.setScalar(1/(S.p8[5].m.scale.x||1));
 S.mark=new T.Mesh(new T.TorusGeometry(1,.05,8,48),new T.MeshBasicMaterial({color:'#ffffff'}));S.mark.rotation.x=Math.PI/2;C.g.add(S.mark);this.orbits(S);this.place(S)},
orbits(S){S.p8.forEach(({p,o})=>{const[,,,a,e,,w]=p;for(let i=0;i<=180;i++){const E=i*Math.PI/90,x=a*(Math.cos(E)-e),y=a*Math.sqrt(1-e*e)*Math.sin(E),c=Math.cos(rad(w)),s=Math.sin(rad(w)),v=scaled(S.p,x*c-y*s,x*s+y*c,a*(1-e*Math.cos(E)));o.set(i,v[0],v[1],v[2])}o.flush()})},
place(S){S.p8.forEach(({p,m})=>{const[x,y,r]=orbit(p[3],p[4],p[5],p[6],S.d),v=scaled(S.p,x,y,r);m.position.set(v[0],v[1],v[2]);if(p[0]===S.p.sel){S.mark.position.copy(m.position);S.mark.scale.setScalar(p[8]+.22)}})},
update(S,dt){S.d+=S.p.spd*dt;this.place(S)},
onParam(S,k){if(k==='scale')this.orbits(S);this.place(S)},
chart(S){return{x:'log a (AU)',y:'log T (yr)',lines:[{name:tag('قانون سوم کپلر','Kepler’s third law'),color:'#ffb454',pts:PL8.map(p=>[Math.log10(p[3]),Math.log10(periodDays(p[3])/365.25)])},{color:'#ffffff',dots:true,pts:(()=>{const a=PL8.find(p=>p[0]===S.p.sel)[3],x=Math.log10(a);return[[x,1.5*x],[x+.01,1.5*x]]})()}]}},
pick(S,h,C){let best,d=1.2;S.p8.forEach(q=>{const k=Math.hypot(h.point.x-q.m.position.x,h.point.z-q.m.position.z);if(k<d){d=k;best=q.p}});if(!best)return;S.p.sel=best[0];buildParams();this.place(S);C.api.note(PL8.indexOf(best),tag(best[1],best[2]))},
primary(S,C){S.d=today();this.place(S);C.api.note(4,tag('امروز','Today'))},
read(S){const p=PL8.find(q=>q[0]===S.p.sel),[,,r]=orbit(p[3],p[4],p[5],p[6],S.d),yrs=periodDays(p[3])/365.25;return[[tag('تاریخ','Date'),new Date(J2000+S.d*864e5).toISOString().slice(0,10)],[tag('فاصله تا خورشید (AU)','Distance from Sun (AU)'),fmt(r,3)],[tag('تندی (km/s)','Speed (km/s)'),fmt(speed(p[3],r),1)],[tag('یک دور (سال)','One orbit (years)'),fmt(yrs,yrs<2?3:1)],[tag('نور خورشید تا آن (دقیقه)','Sunlight travel (min)'),fmt(r*499.005/60,1)]]},
energy:()=>.2,tools:{PL8,periodDays}});

/* θ = angle from new Moon; node = Sun-relative longitude of the ascending node */
const SYN=29.530589,INC=5.145;
const moon=(age,node)=>{const th=2*Math.PI*age/SYN,beta=Math.asin(Math.sin(rad(INC))*Math.sin(th-rad(node)))*180/Math.PI,lit=(1-Math.cos(th))/2;
 const nearNew=Math.min(age,SYN-age)<.5,nearFull=Math.abs(age-SYN/2)<.5;return{th,beta,lit,solar:nearNew&&Math.abs(beta)<1.54,lunar:nearFull&&Math.abs(beta)<1.03}};
const phaseName=a=>{const k=Math.round(a/SYN*8)%8;return[tag('ماه نو','New Moon'),tag('هلال افزاینده','Waxing crescent'),tag('تربیع اول','First quarter'),tag('کوژ افزاینده','Waxing gibbous'),tag('ماه کامل (بدر)','Full Moon'),tag('کوژ کاهنده','Waning gibbous'),tag('تربیع آخر','Last quarter'),tag('هلال کاهنده','Waning crescent')][k]};
EXPS.push({id:'moon',subj:'astro',lvl:0,glow:.15,floorY:-5,cam:{p:[0,8,15],t:[0,0,0]},
name:tag('فازهای ماه و گرفتگی','Moon Phases & Eclipses'),tag:tag('چرا هر ماه گرفتگی نداریم؟','Why no eclipse every month?'),
desc:tag('خورشید سمت راست است. گوی بالایی ماه را آن‌گونه نشان می‌دهد که از زمین (نیم‌کره‌ی شمالی) دیده می‌شود. مدار ماه ۵ درجه کج است؛ گره را بچرخانید تا گرفتگی رخ دهد.','The Sun is to the right. The upper ball shows the Moon as seen from Earth (northern hemisphere). The lunar orbit is tilted 5°; turn the node to get an eclipse.'),
formula:'k = (1 − cos θ)/2 ,  sin β = sin i · sin(θ − Ω)',icon:'M15 3a9 9 0 1 0 0 18 7 9 0 0 1 0-18z',
params:[PR('age','سن ماه (روز)','Moon age (days)',0,29.5,.1,4),PR('node','جای گره نسبت به خورشید (درجه)','Node angle from Sun (deg)',0,355,5,90),PR('spd','روز در هر ثانیه','Days per second',0,6,.5,1.5),PB('go','گرفتگی بعدی را بساز','Set up an eclipse','primary',true)],
init(S,C){const T=C.T;S.T=T;const ball=r=>{const g=new T.SphereGeometry(r,48,32);g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true}));m.raycast=()=>{};C.g.add(m);return m};
 S.earth=ball(1);this.shade(S,S.earth,1,0,0,'#4a9dff');S.moon=ball(.45);this.shade(S,S.moon,1,0,0,'#d8dae2');S.view=ball(1.15);S.view.position.set(0,4,0);
 const sun=makeBall(C,'#ffcc55',.8,2.2);sun.position.set(10,0,0);S.path=makeLine(C,121,'#8a93b8');const ec=makeLine(C,121,'#ffb454');ec.l.material.transparent=true;ec.l.material.opacity=.35;for(let i=0;i<=120;i++){const a=i*Math.PI/60;ec.set(i,5*Math.cos(a),0,-5*Math.sin(a))}ec.flush();S.sh=makeLine(C,2,'#6b7194');S.last=null;this.draw(S)},
/* colour each vertex lit or dark for sunlight from direction (x,y,z) */
shade(S,m,x,y,z,col){const n=m.geometry.attributes.normal,c=m.geometry.attributes.color,on=new S.T.Color(col),off=on.clone().multiplyScalar(.09);for(let i=0;i<n.count;i++){const lit=n.getX(i)*x+n.getY(i)*y+n.getZ(i)*z>0,k=lit?on:off;c.setXYZ(i,k.r,k.g,k.b)}c.needsUpdate=true},
/* orbit tilt is drawn three times larger than real so it can be seen */
pos(th,node){const b=Math.asin(Math.sin(rad(INC*3))*Math.sin(th-rad(node)));return[5*Math.cos(b)*Math.cos(th),5*Math.sin(b),-5*Math.cos(b)*Math.sin(th)]},
draw(S){const{age,node}=S.p,o=moon(age,node);S.o=o;S.moon.position.set(...this.pos(o.th,node));for(let i=0;i<=120;i++)S.path.set(i,...this.pos(i*Math.PI/60,node));S.path.flush();this.shade(S,S.view,Math.sin(o.th),0,-Math.cos(o.th),o.lunar?'#c0563a':'#eef0f6');S.view.quaternion.copy(CTX.camera.quaternion);
 S.sh.l.visible=o.solar||o.lunar;const s=o.solar?S.moon.position:new S.T.Vector3(),e=o.solar?new S.T.Vector3():S.moon.position;S.sh.set(0,10,0,0);S.sh.set(1,e.x,e.y,e.z);S.sh.flush()},
update(S,dt){if(S.p.spd){S.p.age=(S.p.age+S.p.spd*dt)%SYN;this.draw(S)}else S.view.quaternion.copy(CTX.camera.quaternion)},
onParam(S){this.draw(S)},
chart(S){const pts=[],bt=[];for(let a=0;a<=29.5;a+=.5){const o=moon(a,S.p.node);pts.push([a,o.lit*100]);bt.push([a,o.beta*10])}return{x:'day',y:'%',lines:[{name:tag('بخش روشن (٪)','Lit part (%)'),color:'#eef0f6',pts},{name:tag('عرض ماه ×۱۰ (درجه)','Moon latitude ×10 (deg)'),color:'#ffb454',pts:bt},{color:'#ffffff',dots:true,pts:[[S.p.age,S.o.lit*100],[S.p.age+.1,S.o.lit*100]]}]}},
pick(){},
phase:S=>phaseName(S.p.age),
primary(S,C){const solar=S.p.age>7&&S.p.age<22;S.p.spd=0;S.p.age=solar?0:+(SYN/2).toFixed(2);S.p.node=solar?0:180;buildParams();this.draw(S);C.api.note(5,solar?tag('خورشیدگرفتگی','Solar eclipse'):tag('ماه‌گرفتگی','Lunar eclipse'))},
read(S){const o=S.o;return[[tag('فاز','Phase'),L(phaseName(S.p.age))],[tag('بخش روشن','Lit part'),fmt(o.lit*100,0)+' %'],[tag('عرض ماه β','Moon latitude β'),fmt(o.beta,2)+'°'],[tag('گرفتگی','Eclipse'),L(o.solar?tag('خورشیدگرفتگی ممکن','Solar possible'):o.lunar?tag('ماه‌گرفتگی ممکن','Lunar possible'):tag('نیست','none'))]]},
energy:()=>.2});

/* main-sequence estimates in solar units */
const star=M=>{const L=M<.43?.23*M**2.3:M<2?M**4:M<55?1.4*M**3.5:32000*M,R=M<1?M**.8:M**.57,T=5772*(L/R**2)**.25;return{L,R,T,life:1e10*M/L}};
const fate=M=>M<8?tag('کوتوله‌ی سفید','White dwarf'):M<25?tag('ستاره‌ی نوترونی','Neutron star'):tag('سیاه‌چاله','Black hole');
const hue=T=>{const k=[[2500,'#ff5a36'],[3800,'#ff8c42'],[5200,'#ffd27a'],[6000,'#fff1d6'],[7500,'#f4f6ff'],[10000,'#c3d6ff'],[30000,'#8fb0ff'],[60000,'#7e9dff']];let i=0;while(i<k.length-2&&T>k[i+1][0])i++;return[k[i][1],k[i+1][1],clamp((T-k[i][0])/(k[i+1][0]-k[i][0]),0,1)]};
EXPS.push({id:'stars',subj:'astro',lvl:1,glow:.3,floorY:-5,cam:{p:[0,3,14],t:[0,0,0]},
name:tag('زندگی ستارگان','Lives of Stars'),tag:tag('جرم، رنگ، عمر و سرانجام','Mass, colour, lifetime & fate'),
desc:tag('جرم تقریباً همه چیز ستاره را تعیین می‌کند. گوی چپ خورشید است برای مقایسه. مرحله‌ها نمایشی‌اند.','Mass decides almost everything about a star. The left ball is the Sun for comparison. The later stages are illustrative.'),
formula:'L ∝ M^3.5 ,  t ≈ 10¹⁰ M/L yr ,  L = 4πR²σT⁴',icon:'M12 2l3 7h7l-6 4 3 8-7-5-7 5 3-8-6-4h7z',
params:[PR('lm','جرم: لگاریتم (M/M☉)','Mass: log₁₀(M/M☉)',-1,1.6,.05,0),PL('st','مرحله','Stage',[['ms','رشته‌ی اصلی','Main sequence'],['giant','غول سرخ','Giant'],['end','سرانجام','Remnant']],'ms'),PB('go','مرحله‌ی بعد','Next stage','primary',true)],
init(S,C){S.T=C.T;S.sun=makeBall(C,'#fff1d6',.5,1.4);S.sun.position.set(-5,0,0);S.s=makeBall(C,'#ffffff',1,1.3);S.hole=new C.T.Mesh(new C.T.TorusGeometry(1,.14,12,64),new C.T.MeshBasicMaterial({color:'#ff9f43'}));C.g.add(S.hole);S.t=0;this.draw(S)},
draw(S){const M=10**S.p.lm,o=star(M),st=S.p.st,T=S.T;let R=clamp(1.1*o.R**.55,.35,3.4),temp=o.T,bh=false;if(st==='giant'){R=clamp(R*2.4,2,4.2);temp=M<8?3600:4200}else if(st==='end'){R=M<8?.28:M<25?.18:.9;temp=M<8?25000:60000;bh=M>=25}
 const[a,b,k]=hue(temp),col=new T.Color(a).lerp(new T.Color(b),k);if(bh)col.set('#05060a');S.R=R;S.s.material.color.copy(col);if(S.s.material.emissive)S.s.material.emissive.copy(col);S.s.scale.setScalar(R);S.s.position.set(1,0,0);S.hole.visible=bh;S.hole.position.copy(S.s.position);S.hole.rotation.x=1.25},
update(S,dt){S.t+=dt;const pulse=S.p.st==='end'&&10**S.p.lm>=8&&10**S.p.lm<25?1+.35*Math.abs(Math.sin(S.t*5)):1;S.s.scale.setScalar(S.R*pulse);S.hole.rotation.z+=dt*2},
onParam(S){this.draw(S)},
chart(S){const pts=[];for(let x=-1;x<=1.61;x+=.05)pts.push([x,Math.log10(star(10**x).life)]);const y=Math.log10(star(10**S.p.lm).life);return{x:'log M/M☉',y:'log yr',lines:[{name:tag('عمر بر حسب جرم','Lifetime against mass'),color:'#ffb454',pts},{color:'#ffffff',dots:true,pts:[[S.p.lm,y],[S.p.lm+.01,y]]}]}},
pick(){},
primary(S,C){S.p.st={ms:'giant',giant:'end',end:'ms'}[S.p.st];buildParams();this.draw(S);C.api.note(S.p.st==='end'?7:3,S.p.st==='end'?fate(10**S.p.lm):tag('مرحله‌ی تازه','New stage'))},
read(S){const M=10**S.p.lm,o=star(M),num=v=>v>=1e4||v<1e-2?v.toExponential(1):fmt(v,2);return[[tag('جرم (M☉)','Mass (M☉)'),num(M)],[tag('دمای سطح (K)','Surface temp (K)'),fmt(o.T,0)],[tag('درخشندگی (L☉)','Luminosity (L☉)'),num(o.L)],[tag('عمر رشته‌ی اصلی (میلیارد سال)','Main-sequence life (Gyr)'),num(o.life/1e9)],[tag('سرانجام','Fate'),L(fate(M))]]},
energy:S=>clamp(.2+S.p.lm*.3,.1,.8),tools:{star,fate,hue}});
Object.assign(GUIDE,{
solar:G(1,'تندی زمین و نپتون را مقایسه کنید.','حالت «به مقیاس» را ببینید؛ سیاره‌های درونی کجا رفتند؟','Compare the speeds of Earth and Neptune.','Switch to “to scale”; where did the inner planets go?'),
moon:G(1,'سن ماه را آرام زیاد کنید و فازها را نام ببرید.','چرا با گره ۹۰ درجه در ماه نو گرفتگی نیست؟','Step through the Moon’s age and name the phases.','With the node at 90°, why is there no eclipse at new Moon?'),
stars:G(0,'ستاره‌ای ده برابر خورشید چقدر زندگی می‌کند؟','کدام ستاره‌ها از عمر کنونی جهان (۱۴ میلیارد سال) بیشتر می‌مانند؟','How long does a star of ten solar masses live?','Which stars outlive the present age of the universe (14 Gyr)?')});
}
EXPS.sort((a,b)=>a.lvl-b.lvl);
