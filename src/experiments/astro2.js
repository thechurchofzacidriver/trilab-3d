/* ================= astronomy II: transfers, Lagrange points, sky coordinates, black bodies, binaries, Cepheids, transits, telescopes =================
   Eight experiments built from the user's AstroLab Pro v6.1. Not a copy: AstroLab is raw WebGL with CDN fonts and libraries, and several of its
   models were simplified without saying so (binary RV curve ignores e and ω, exoplanet duration drops sin i, galaxy "data" has no source,
   HZ edges from L = M^3.5). Here every formula is checked in tests/astro2.js against closed forms or published numbers. */
{
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI,TAU=2*Math.PI,DAY=86400;
const GMS=1.32712440018e11/* km³/s² */,AUKM=1.495978707e8,GMS_SI=1.32712440018e20,GM_E=3.986004418e14,GM_MOON=4.9028e12,GM_J=1.26686534e17;
const kepE=(M,e)=>{M=((M+Math.PI)%TAU+TAU)%TAU-Math.PI;let E=e<.8?M:Math.PI;for(let i=0;i<60;i++){const d=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));E-=d;if(Math.abs(d)<1e-13)break}return E};
const nuOf=(E,e)=>2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2));
const dull=m=>{m.raycast=()=>{};return m};
const arrowOf=(C,col)=>{const a=new C.T.ArrowHelper(new C.T.Vector3(1,0,0),new C.T.Vector3(),1,col,.5,.35);C.g.add(a);return a};

/* ---------- 1 · Hohmann transfer ---------- */
const hoh=(r1,r2,M=1)=>{const mu=GMS*M,a1=r1*AUKM,a2=r2*AUKM,at=(a1+a2)/2,vc1=Math.sqrt(mu/a1),vc2=Math.sqrt(mu/a2),vt1=Math.sqrt(mu*(2/a1-1/at)),vt2=Math.sqrt(mu*(2/a2-1/at));
 return{at:at/AUKM,e:Math.abs(a2-a1)/(a1+a2),vc1,vc2,vt1,vt2,d1:Math.abs(vt1-vc1),d2:Math.abs(vc2-vt2),tH:Math.PI*Math.sqrt(at**3/mu)/DAY,out:r2>r1}};
const HPRE=[['mars','بهرام (مریخ)','Mars',1.52371],['venus','ناهید','Venus',.72334],['jupiter','برجیس (مشتری)','Jupiter',5.20289],['neptune','نپتون','Neptune',30.06992],['custom','دلخواه','Custom',0]];
EXPS.push({id:'hohmann',tools:{hoh},subj:'astro',lvl:1,glow:.35,floorY:-4,cam:{p:[0,12,10],t:[0,0,0]},
name:tag('انتقال هومان','Hohmann Transfer'),tag:tag('کم‌مصرف‌ترین راه از مداری به مدار دیگر','The cheapest way between two circular orbits'),
desc:tag('دو روشن‌شدن موتور: یکی برای ورود به بیضی انتقال و یکی برای دایروی‌شدن در مدار مقصد (پیکان‌های طلایی). فضاپیما نیم‌دور بیضی را می‌رود. مدار سیاره‌ها دایره فرض شده است. نمودار نشان می‌دهد Δv کل بر حسب نسبت دو شعاع چگونه می‌رود و می‌افتد.','Two burns: one to enter the transfer ellipse and one to circularise at the target (gold arrows). The craft flies half of the ellipse. The planets’ orbits are taken as circles. The chart shows how total Δv depends on the ratio of the two radii.'),
formula:'a_t = (r₁+r₂)/2 ,  v = √(μ(2/r − 1/a)) ,  t = π√(a_t³/μ)',icon:'M3 15a9 9 0 0 1 18 0M3 15h4M17 15h4',
params:[PL('pre','بارگذاری مقصد (از زمین)','Load a target (from Earth)',HPRE.map(p=>[p[0],p[1],p[2]]),'mars'),PR('r1','شعاع مدار مبدأ (AU)','Start radius (AU)',.3,10,.01,1),PR('r2','شعاع مدار مقصد (AU)','Target radius (AU)',.3,32,.01,1.52),PR('M','جرم ستاره (M☉)','Star mass (M☉)',.3,3,.1,1),PB('go','دوباره پخش کن','Replay','primary',true)],
init(S,C){const T=C.T;makeBall(C,'#ffcc55',.5,2.2);S.c1=makeLine(C,181,'#38c8ff');S.c2=makeLine(C,181,'#a88bff');S.el=makeLine(C,181,'#ffcc55');S.ship=makeBall(C,'#ffffff',.2,1.5);
 S.a1=arrowOf(C,'#ffcc55');S.a2=arrowOf(C,'#ffcc55');S.tt=0;this.build(S)},
build(S){const{r1,r2,M}=S.p,h=hoh(r1,r2,M),k=7.2/Math.max(r1,r2);S.h=h;S.k=k;S.w0=h.out?0:Math.PI;S.at=h.at;
 for(let i=0;i<=180;i++){const a=i*Math.PI/90;S.c1.set(i,k*r1*Math.cos(a),0,-k*r1*Math.sin(a));S.c2.set(i,k*r2*Math.cos(a),0,-k*r2*Math.sin(a));
  const nu=i*Math.PI/90,r=h.at*(1-h.e**2)/(1+h.e*Math.cos(nu)),th=nu+S.w0;S.el.set(i,k*r*Math.cos(th),0,-k*r*Math.sin(th))}S.c1.flush();S.c2.flush();S.el.flush();this.place(S)},
pos(S,f){const h=S.h,M=(h.out?0:Math.PI)+Math.PI*f,E=kepE(M,h.e),nu=nuOf(E,h.e),r=S.at*(1-h.e*Math.cos(E)),th=nu+S.w0;return[S.k*r*Math.cos(th),-S.k*r*Math.sin(th),th]},
place(S){const t=S.tt%11,f=clamp((t-1.2)/7.6,0,1),[x,z,th]=this.pos(S,f);S.f=f;S.ship.position.set(x,0,z);const sg=S.h.out?1:-1;
 const put=(a,vis,x0,z0,th0,len)=>{a.visible=vis;if(!vis)return;a.position.set(x0,0,z0);a.setDirection(new CTX.T.Vector3(-Math.sin(th0)*sg,0,-Math.cos(th0)*sg));a.setLength(len,.5,.35)};
 const[x1,z1,t1]=this.pos(S,0),[x2,z2,t2]=this.pos(S,1);put(S.a1,t<1.8,x1,z1,t1,clamp(S.h.d1/2.5+.4,.5,3));put(S.a2,t>8.6&&t<10.2,x2,z2,t2,clamp(S.h.d2/2.5+.4,.5,3))},
update(S,dt){S.tt+=dt;this.place(S)},onParam(S,k){if(k==='pre'){const p=HPRE.find(q=>q[0]===S.p.pre);if(p&&p[3]){S.p.r1=1;S.p.r2=p[3];buildParams()}}this.build(S)},
primary(S){S.tt=0},pick(){},
chart(S){const{r1,M}=S.p,pts=[[],[],[]];for(let i=0;i<=120;i++){const rho=.2*Math.pow(125,i/120),h=hoh(r1,r1*rho,M);pts[0].push([rho,h.d1]);pts[1].push([rho,h.d2]);pts[2].push([rho,h.d1+h.d2])}
 const c=S.h,x=S.p.r2/r1;return{x:'r₂ / r₁',y:'Δv (km/s)',lines:[{name:tag('Δv اول','First burn'),color:'#38c8ff',pts:pts[0]},{name:tag('Δv دوم','Second burn'),color:'#ff5ecf',pts:pts[1]},{name:tag('Δv کل','Total'),color:'#ffcc55',pts:pts[2]},{color:'#ffffff',dots:true,pts:[[x,c.d1+c.d2],[x+.05,c.d1+c.d2]]}]}},
read(S){const h=S.h;return[[tag('Δv اول (km/s)','First burn Δv (km/s)'),fmt(h.d1,2)],[tag('Δv دوم (km/s)','Second burn Δv (km/s)'),fmt(h.d2,2)],[tag('Δv کل (km/s)','Total Δv (km/s)'),fmt(h.d1+h.d2,2)],[tag('زمان انتقال (روز)','Transfer time (days)'),fmt(h.tH,0)+' ('+fmt(h.tH/365.25,2)+' '+L(tag('سال','yr'))+')'],[tag('نیم‌محور بیضی (AU)','Ellipse semi-major axis (AU)'),fmt(h.at,3)],[tag('خروج از مرکز بیضی','Ellipse eccentricity'),fmt(h.e,3)],[tag('تندی مداری مبدأ (km/s)','Start orbital speed (km/s)'),fmt(h.vc1,2)]]},
energy:S=>S.f>0&&S.f<1?.5:.2});

/* ---------- 2 · Lagrange points ---------- */
const lag=mu=>{const f=x=>x-(1-mu)*(x+mu)/Math.abs(x+mu)**3-mu*(x+mu-1)/Math.abs(x+mu-1)**3,e=1e-9,bis=(lo,hi)=>{for(let i=0;i<100;i++){const m=(lo+hi)/2;f(m)>0?hi=m:lo=m}return(lo+hi)/2};
 return{L1:bis(-mu+e,1-mu-e),L2:bis(1-mu+e,4),L3:bis(-4,-mu-e),L4:[.5-mu,Math.sqrt(3)/2],L5:[.5-mu,-Math.sqrt(3)/2],stable:mu<.0385208965,f}};
const pot=(x,y,mu)=>{const r1=Math.hypot(x+mu,y),r2=Math.hypot(x-1+mu,y);return-(1-mu)/r1-mu/r2-(x*x+y*y)/2};
const LSYS=[['em','زمین–ماه','Earth–Moon',GM_MOON/(GM_E+GM_MOON),384400],['se','خورشید–زمین','Sun–Earth',GM_E/(GMS_SI+GM_E),149597870.7],['sj','خورشید–مشتری','Sun–Jupiter',GM_J/(GMS_SI+GM_J),778340821],['custom','دلخواه','Custom',0,0]];
EXPS.push({id:'lagrange',tools:{lag},subj:'astro',lvl:2,glow:.3,floorY:-5,cam:{p:[0,11,17],t:[0,-2.5,0]},
name:tag('نقطه‌های لاگرانژ','Lagrange Points'),tag:tag('پنج جای تعادل در چارچوب هم‌چرخان','Five equilibrium points in the co-rotating frame'),
desc:tag('پتانسیل مؤثر دو جرم که با هم می‌چرخند: چاه‌ها دو جرم‌اند و قله‌ها و زین‌ها نقطه‌های تعادل. قرمز: L1 تا L3 (ناپایدار). سبز: L4 و L5 (پایدار فقط اگر جرم کوچک‌تر کمتر از ۳٫۹٪ کل باشد؛ نارنجی یعنی ناپایدار). شکل برای دیده‌شدن بریده و کشیده شده است.','The effective potential of two masses that orbit each other: the wells are the two masses, and the hills and saddles are the equilibrium points. Red: L1–L3 (unstable). Green: L4 and L5 (stable only if the smaller mass is below 3.9 % of the total; orange means unstable). The surface is clipped and stretched to be visible.'),
formula:'Φ = −(1−μ)/r₁ − μ/r₂ − (x²+y²)/2 ,  ∇Φ = 0 ,  μ < 0.03852 ⇒ L4, L5 stable',icon:'M12 4l7 12H5zM12 4v0',
params:[PL('sys','دستگاه','System',LSYS.map(p=>[p[0],p[1],p[2]]),'em'),PR('mu','نسبت جرم μ (حالت دلخواه)','Mass ratio μ (custom)',.0005,.5,.0005,.05)],
mu(S){const s=LSYS.find(q=>q[0]===S.p.sys);return s&&s[3]?s[3]:S.p.mu},
init(S,C){const T=C.T;S.F=makeField(C,81,16);S.m1=makeBall(C,'#ffcc55',.5,1.4);S.m2=makeBall(C,'#38c8ff',.3,1.2);S.L=[0,1,2,3,4].map(i=>makeBall(C,'#ff5a5a',.16,1.4));this.build(S)},
hgt(v){return(clamp(v,-3,-1.45)+1.45)*2.2},
build(S){const mu=this.mu(S),L=lag(mu),p=S.F.mesh.geometry.attributes.position.array;S.Lp=L;S.mu_=mu;
 S.F.paint(i=>{const x=p[i*3]/5,y=-p[i*3+2]/5,h=this.hgt(pot(x,y,mu));return[h,(h+3.4)/4.6*.62]});
 const at=(x,y)=>[5*x,this.hgt(pot(x,y,mu))+.25,-5*y];S.m1.position.set(-5*mu,-3.1,0);S.m2.position.set(5*(1-mu),-3.1,0);S.m1.scale.setScalar(.5);S.m2.scale.setScalar(clamp(.18+.45*Math.cbrt(mu),.18,.55));
 [[L.L1,0],[L.L2,0],[L.L3,0],L.L4,L.L5].forEach((q,i)=>{const pt=Array.isArray(q)?q:[q,0],m=S.L[i];m.position.set(...at(pt[0],pt[1]));m.material.color.set(i<3?'#ff5a5a':L.stable?'#3fe0a0':'#ff9f43');m.material.emissive.set(i<3?'#ff5a5a':L.stable?'#3fe0a0':'#ff9f43')})},
update(S,dt,t){S.L.forEach((m,i)=>m.scale.setScalar(.16*(1+.15*Math.sin(t*3+i))))},onParam(S){this.build(S)},pick(){},
chart(S){const mu=S.mu_,pts=[];for(let i=0;i<=160;i++){const x=-1.6+3.2*i/160;if(Math.abs(x+mu)<.05||Math.abs(x-1+mu)<.05)continue;pts.push([x,Math.max(-3,pot(x,0,mu))])}const L=S.Lp;
 return{x:'x',y:'Φ',lines:[{name:tag('پتانسیل روی محور x','Potential along the x axis'),color:'#38c8ff',pts},{name:tag('L1 L2 L3','L1 L2 L3'),color:'#ff5a5a',dots:true,pts:[L.L1,L.L2,L.L3].flatMap(x=>[[x,pot(x,0,mu)],[x+.005,pot(x,0,mu)]])}]}},
read(S){const LP=S.Lp,mu=S.mu_,s=LSYS.find(q=>q[0]===S.p.sys),a=s&&s[4],km=v=>a?fmt(v*a,0)+' km':fmt(v,4)+' a';return[['μ',mu<.001?mu.toExponential(3):fmt(mu,5)],[tag('L1 تا جرم کوچک','L1 from the small mass'),km(1-mu-LP.L1)],[tag('L2 تا جرم کوچک','L2 from the small mass'),km(LP.L2-(1-mu))],[tag('L3 تا جرم بزرگ','L3 from the large mass'),km(-mu-LP.L3)],['L4 / L5',LP.stable?L(tag('پایدار','stable')):L(tag('ناپایدار','unstable'))],[tag('شعاع هیل تقریبی','Hill radius (approx.)'),km(Math.cbrt(mu/3))]]},
energy:()=>.2});

/* ---------- 3 · sky coordinates and sidereal time ---------- */
const hor=(raD,decD,latD,lstD)=>{const d=rad(decD),la=rad(latD),H=rad(lstD-raD),s=Math.sin(d)*Math.sin(la)+Math.cos(d)*Math.cos(la)*Math.cos(H);
 return{alt:deg(Math.asin(clamp(s,-1,1))),az:(deg(Math.atan2(-Math.sin(H)*Math.cos(d),Math.sin(d)*Math.cos(la)-Math.cos(d)*Math.sin(la)*Math.cos(H)))+360)%360,H:((lstD-raD+540)%360)-180}};
const gal=(raD,decD)=>{const a=rad(raD),d=rad(decD),aG=rad(192.85948),dG=rad(27.12825),lN=rad(122.93192),b=Math.asin(clamp(Math.sin(d)*Math.sin(dG)+Math.cos(d)*Math.cos(dG)*Math.cos(a-aG),-1,1)),
 y=Math.cos(d)*Math.sin(a-aG),x=Math.sin(d)*Math.cos(dG)-Math.cos(d)*Math.sin(dG)*Math.cos(a-aG);return{l:(deg(lN-Math.atan2(y,x))+720)%360,b:deg(b)}};
const gmst=jd=>(((280.46061837+360.98564736629*(jd-2451545))%360)+360)%360;
const jdNow=()=>Date.now()/864e5+2440587.5;
const riseH=(dec,lat)=>{const c=-Math.tan(rad(lat))*Math.tan(rad(dec));return c>=1?-1:c<=-1?181:deg(Math.acos(c))};/* −1 never rises, 181 circumpolar */
const SKY=[['custom','دلخواه','Custom',0,0],['polaris','قطبی (Polaris)','Polaris',37.9546,89.2641],['sirius','شباهنگ (Sirius)','Sirius',101.2872,-16.7161],['betel','ابط‌الجوزا','Betelgeuse',88.7929,7.4071],['vega','نسر واقع (Vega)','Vega',279.2347,38.7837],['antares','قلب‌العقرب (Antares)','Antares',247.3519,-26.432],['gc','مرکز کهکشان','Galactic centre',266.405,-28.936]];
EXPS.push({id:'skycoord',tools:{hor},subj:'astro',lvl:1,glow:.25,floorY:-5,cam:{p:[0,5,11],t:[0,1.2,0]},
name:tag('مختصات آسمان و زمان نجومی','Sky Coordinates & Sidereal Time'),tag:tag('از بعد راست و میل تا ارتفاع و سمت','From right ascension and declination to altitude and azimuth'),
desc:tag('ناظر در مرکز دیسک افق (شمال دورتر، شرق سمت راست). ستاره‌ی طلایی روی مدار روزانه‌اش می‌چرخد؛ حلقه‌ی سبز استوای سماوی و گوی کوچک قرمز قطب شمال آسمان است. زمان نجومی محلی ببرید جلو تا ستاره طلوع و غروب کند. ارتفاع بدون شکست جوّ حساب شده است.','The observer stands at the centre of the horizon disc (north far, east to the right). The gold star moves along its daily circle; the green ring is the celestial equator and the small red ball the north celestial pole. Advance the local sidereal time to make the star rise and set. Altitude ignores atmospheric refraction.'),
formula:'sin h = sin φ sin δ + cos φ cos δ cos H ,  H = LST − α ,  LST = GMST + λ',icon:'M3 18h18M5 18a7 7 0 0 1 14 0M12 5v3',
params:[PL('sel','بارگذاری ستاره','Load a star',SKY.map(p=>[p[0],p[1],p[2]]),'sirius'),PR('ra','بعد راست α (درجه)','Right ascension α (deg)',0,360,.01,101.29),PR('dec','میل δ (درجه)','Declination δ (deg)',-90,90,.01,-16.72),PR('lat','عرض جغرافیایی ناظر φ (درجه)','Observer latitude φ (deg)',-80,80,.1,35.7),PR('lon','طول جغرافیایی شرقی λ (درجه)','East longitude λ (deg)',-180,180,.1,51.4),PR('lst','زمان نجومی محلی (درجه)','Local sidereal time (deg)',0,360,.1,200),PR('spd','ساعت نجومی در هر ثانیه','Sidereal hours per second',0,4,.1,.5),PB('go','همین حالا (از ساعت دستگاه)','Right now (device clock)','primary',true)],
init(S,C){const T=C.T;S.R=4.4;const ring=(col,n=121)=>makeLine(C,n,col);S.hz=ring('#ff7a7a');S.eq=ring('#3fe0a0');S.dc=ring('#ffcc55');S.mer=ring('#7d8bd6');
 for(let i=0;i<=120;i++){const a=i*Math.PI/60;S.hz.set(i,S.R*Math.cos(a),0,S.R*Math.sin(a));S.mer.set(i,0,S.R*Math.sin(a),S.R*Math.cos(a))}S.hz.flush();S.mer.flush();S.mer.l.material.transparent=true;S.mer.l.material.opacity=.4;
 const disc=new T.Mesh(new T.CircleGeometry(S.R,64),new T.MeshBasicMaterial({color:'#1a2a55',transparent:true,opacity:.35,side:T.DoubleSide}));disc.rotation.x=-Math.PI/2;dull(disc);C.g.add(disc);
 S.N=makeBall(C,'#ff5a5a',.22,1.4);S.N.position.set(0,0,-S.R);S.E=makeBall(C,'#ffcc55',.22,1.4);S.E.position.set(S.R,0,0);makeBall(C,'#6f7aa8',.14,.8).position.set(0,0,S.R);makeBall(C,'#6f7aa8',.14,.8).position.set(-S.R,0,0);
 S.pole=makeBall(C,'#ff5a5a',.1,1.6);S.st=makeBall(C,'#ffcc55',.2,2);S.drop=makeLine(C,2,'#8a93b8');S.ray=makeLine(C,2,'#ffcc55');S.t=0;this.build(S)},
dirOf(S,dec,H){const la=rad(S.p.lat),d=rad(dec),P=[0,Math.sin(la),-Math.cos(la)],e2=[0,Math.cos(la),Math.sin(la)],R=S.R,c=Math.cos(d),s=Math.sin(d);
 return[R*(-c*Math.sin(H)),R*(s*P[1]+c*Math.cos(H)*e2[1]),R*(s*P[2]+c*Math.cos(H)*e2[2])]},
build(S){const la=rad(S.p.lat),R=S.R,P=[0,Math.sin(la),-Math.cos(la)];S.pole.position.set(R*P[0],R*P[1],R*P[2]);
 for(let i=0;i<=120;i++){const H=i*Math.PI/60,a=this.dirOf(S,0,H),b=this.dirOf(S,S.p.dec,H);S.eq.set(i,a[0],a[1],a[2]);S.dc.set(i,b[0],b[1],b[2])}S.eq.flush();S.dc.flush();this.place(S)},
place(S){const H=rad(S.p.lst-S.p.ra),p=this.dirOf(S,S.p.dec,H);S.st.position.set(...p);S.drop.set(0,p[0],0,p[2]);S.drop.set(1,p[0],p[1],p[2]);S.drop.flush();S.ray.set(0,0,0,0);S.ray.set(1,p[0],p[1],p[2]);S.ray.flush();S.st.material.emissiveIntensity=p[1]>=0?.9:.15;S.o=hor(S.p.ra,S.p.dec,S.p.lat,S.p.lst)},
update(S,dt){if(S.p.spd){S.p.lst=(S.p.lst+S.p.spd*15*1.0027379*dt+360)%360}this.place(S)},
onParam(S,k){if(k==='sel'){const q=SKY.find(s=>s[0]===S.p.sel);if(q&&q[0]!=='custom'){S.p.ra=q[3];S.p.dec=q[4];buildParams()}}this.build(S)},pick(){},
primary(S){const jd=jdNow();S.p.lst=(gmst(jd)+S.p.lon+360)%360;S.p.spd=0;buildParams();this.place(S)},
chart(S){const pts=[],a=S.p;for(let i=0;i<=72;i++){const lst=a.ra+(i*5-180);pts.push([i*5-180,hor(a.ra,a.dec,a.lat,lst).alt])}const o=S.o||hor(a.ra,a.dec,a.lat,a.lst);
 return{x:'H (deg)',y:'h (deg)',lines:[{name:tag('ارتفاع در یک شبانه‌روز','Altitude over a day'),color:'#ffcc55',pts},{name:tag('افق','Horizon'),color:'#ff7a7a',pts:[[-180,0],[180,0]]},{color:'#ffffff',dots:true,pts:[[o.H,o.alt],[o.H+1,o.alt]]}]}},
read(S){const a=S.p,o=hor(a.ra,a.dec,a.lat,a.lst),g=gal(a.ra,a.dec),h0=riseH(a.dec,a.lat),hh=v=>{const t=((v%360)+360)%360/15,h=Math.floor(t),m=Math.floor((t-h)*60);return h+'h '+(m<10?'0':'')+m+'m'};
 return[[tag('ارتفاع h (درجه)','Altitude h (deg)'),fmt(o.alt,1)+(o.alt<0?' ↓':'')],[tag('سمت A از شمال به شرق (درجه)','Azimuth A, north through east (deg)'),fmt(o.az,1)],[tag('زاویه ساعتی H','Hour angle H'),fmt(o.H/15,2)+' h'],['α',hh(a.ra)],[tag('طول و عرض کهکشانی (l, b)','Galactic (l, b)'),fmt(g.l,1)+'°, '+fmt(g.b,1)+'°'],[tag('در این عرض','At this latitude'),h0<0?L(tag('هرگز طلوع نمی‌کند','never rises')):h0>180?L(tag('دورقطبی؛ همیشه بالای افق','circumpolar; always above the horizon')):L(tag('بالای افق','above the horizon'))+' '+fmt(2*h0/15,1)+' h']]},
energy:()=>.2});

/* ---------- 4 · black-body radiation ---------- */
const HP=6.62607015e-34,KB=1.380649e-23,CL=299792458,SIG=5.670374419e-8,WIEN=2.897771955e-3/* m·K */,RSUN=6.957e8,LSUN=3.828e26;
const planck=(lam,T)=>2*HP*CL*CL/Math.pow(lam,5)/Math.expm1(HP*CL/(lam*KB*T));
const planckNu=(nu,T)=>2*HP*nu**3/(CL*CL)/Math.expm1(HP*nu/(KB*T));
const wl2rgb=l=>{let r=0,g=0,b=0;if(l<440){r=(440-l)/60;b=1}else if(l<490){g=(l-440)/50;b=1}else if(l<510){g=1;b=(510-l)/20}else if(l<580){r=(l-510)/70;g=1}else if(l<645){r=1;g=(645-l)/65}else r=1;
 const f=l<420?.3+.7*(l-380)/40:l>700?.3+.7*(750-l)/50:1;return[r*f,g*f,b*f]};
EXPS.push({id:'blackbody',tools:{WIEN,SIG,LSUN,RSUN},subj:'astro',lvl:1,glow:.35,floorY:-4,cam:{p:[0,0,20],t:[0,-1.8,0]},
name:tag('تابش جسم سیاه','Black-body Radiation'),tag:tag('چرا داغ‌تر آبی‌تر است؟','Why hotter means bluer'),
desc:tag('هر ستونِ رنگی نور یک طول‌موج مرئی است؛ بلندی ستون‌ها نسبت به روشن‌ترین ستونِ بازه‌ی مرئی کشیده شده است. با بالا رفتن دما، شیب از سرخ به آبی برمی‌گردد. نمودار منحنی پلانک را در مقیاس لگاریتمی نشان می‌دهد و منحنی خورشید برای مقایسه خاکستری است.','Each coloured column is one visible wavelength; the heights are scaled to the brightest column in the visible band. As the temperature rises the slope flips from red to blue. The chart shows Planck’s curve on a log scale, with the Sun in grey for comparison.'),
formula:'B_λ = (2hc²/λ⁵)/(e^{hc/λkT} − 1) ,  λ_max T = 2.898×10⁻³ m·K ,  L = 4πR²σT⁴',icon:'M3 20c3-14 6-14 9 0 2-6 5-8 9-8',
params:[PR('T','دمای مؤثر (K)','Effective temperature (K)',1000,40000,50,5772),PR('R','شعاع (R☉)','Radius (R☉)',.1,100,.1,1)],
init(S,C){const T=C.T;S.n=64;S.ball=makeBall(C,'#ffffff',1,1.6);S.ball.position.set(0,4.2,0);S.bars=[];for(let i=0;i<S.n;i++){const lam=380+370*i/(S.n-1),c=wl2rgb(lam),m=dull(new T.Mesh(new T.BoxGeometry(.2,1,.2),new T.MeshStandardMaterial({color:new T.Color(c[0],c[1],c[2]),emissive:new T.Color(c[0],c[1],c[2]),emissiveIntensity:.5})));
  m.position.set(-6.3+12.6*i/(S.n-1),-3,0);C.g.add(m);S.bars.push(m)}S.mark=makeBall(C,'#ffffff',.14,1.8);this.draw(S)},
draw(S){const Tk=S.p.T,vals=S.bars.map((_,i)=>planck((380+370*i/(S.n-1))*1e-9,Tk)),mx=Math.max(...vals);S.bars.forEach((m,i)=>{const h=Math.max(.04,4.6*vals[i]/mx);m.scale.y=h;m.position.y=-5.5+h/2});
 const hu=EXPS.find(e=>e.id==='stars').tools.hue(Tk),col=new CTX.T.Color(hu[0]).lerp(new CTX.T.Color(hu[1]),hu[2]);S.ball.material.color.copy(col);S.ball.material.emissive.copy(col);S.ball.scale.setScalar(clamp(.8+.45*Math.log10(S.p.R*1.6),.5,1.8));
 const lm=WIEN/Tk*1e9;S.mark.visible=lm>=380&&lm<=750;S.mark.position.set(-6.3+12.6*(lm-380)/370,-5.9,0)},
update(S,dt,t){S.ball.rotation.y+=dt*.3},onParam(S){this.draw(S)},pick(){},
chart(S){const T=S.p.T,ln=t=>Array.from({length:101},(_,i)=>{const x=1.8+2.7*i/100;return[x,Math.max(0,Math.log10(planck(Math.pow(10,x)*1e-9,t)))]}),lm=Math.log10(WIEN/T*1e9);
 return{x:'log₁₀ λ (nm)',y:'log₁₀ B_λ (W m⁻³ sr⁻¹)',lines:[{name:tag('خورشید ۵۷۷۲ کلوین','Sun, 5772 K'),color:'#8892c8',pts:ln(5772)},{name:tag('دمای انتخابی','Chosen temperature'),color:'#ffcc55',pts:ln(T)},{color:'#ffffff',dots:true,pts:[[lm,Math.log10(planck(WIEN/T,T))],[lm+.01,Math.log10(planck(WIEN/T,T))]]}]}},
read(S){const T=S.p.T,lm=WIEN/T,lnu=CL/(5.878925757e10*T),Lum=4*Math.PI*(S.p.R*RSUN)**2*SIG*T**4/LSUN;return[[tag('λ قله‌ی B_λ (nm)','Peak wavelength of B_λ (nm)'),fmt(lm*1e9,0)],[tag('طول‌موج متناظر با قله‌ی B_ν (nm)','Wavelength matching the B_ν peak (nm)'),fmt(lnu*1e9,0)],[tag('شار سطحی σT⁴ (MW/m²)','Surface flux σT⁴ (MW/m²)'),fmt(SIG*T**4/1e6,1)],[tag('درخشندگی (L☉)','Luminosity (L☉)'),Lum<1e-2||Lum>1e4?Lum.toExponential(2):fmt(Lum,2)],[tag('قله در','Peak lies in'),L(lm*1e9<380?tag('فرابنفش','ultraviolet'):lm*1e9>750?tag('فروسرخ','infrared'):tag('نور مرئی','visible light'))]]},
energy:S=>clamp(S.p.T/30000,.1,.8)});

/* ---------- 5 · binary stars ---------- */
const bin=(m1,m2,P,e,w,i)=>{const M=m1+m2,Pyr=P/365.25,a=Math.cbrt(M*Pyr*Pyr)/* AU */,a1=a*m2/M,a2=a*m1/M,s=Math.sin(rad(i)),AUD=AUKM/DAY/* km/s per AU/day */,
 K1=2*Math.PI*a1*s/(P*Math.sqrt(1-e*e))*AUD,K2=K1*m1/m2,fm=m2**3*s**3/(M*M);
 const st=ph=>{const E=kepE(TAU*ph,e),nu=nuOf(E,e),r=a*(1-e*Math.cos(E)),u=nu+rad(w);return{nu,r,u,rv1:K1*(Math.cos(u)+e*Math.cos(rad(w))),rv2:-K2*(Math.cos(u)+e*Math.cos(rad(w)))}};
 return{a,a1,a2,K1,K2,fm,M,st,s}};
EXPS.push({id:'binary',tools:{bin},subj:'astro',lvl:2,glow:.3,floorY:-5,cam:{p:[0,5,11],t:[0,0,0]},
name:tag('ستاره‌های دوتایی و سرعت شعاعی','Binary Stars & Radial Velocity'),tag:tag('جرم ستاره‌ها از لرزش خط‌های طیفی','Stellar masses from shifting spectral lines'),
desc:tag('دو ستاره دور مرکز جرم مشترک می‌چرخند؛ سبک‌تر مدار بزرگ‌تری دارد. ناظر روی پیکان صورتی است و فقط مؤلفه‌ی سرعت در امتداد دید را می‌بیند (نمودار). با میل ۹۰ درجه مدار از لبه دیده می‌شود. خروج از مرکز و ω شکل منحنی را عوض می‌کنند.','Two stars orbit a common centre of mass; the lighter one has the bigger orbit. The observer sits at the pink arrow and sees only the velocity along the line of sight (chart). At inclination 90° the orbit is edge-on. Eccentricity and ω change the shape of the curve.'),
formula:'K₁ = (2π/P)·a₁ sin i /√(1−e²) ,  RV₁ = K₁[cos(ν+ω) + e cos ω] ,  f(M) = P K₁³(1−e²)^{3/2}/(2πG)',icon:'M12 12m-7 0a7 4 0 1 0 14 0 7 4 0 1 0-14 0M12 12v0',
params:[PR('m1','جرم ستاره‌ی ۱ (M☉)','Star 1 mass (M☉)',.2,10,.1,1.2),PR('m2','جرم ستاره‌ی ۲ (M☉)','Star 2 mass (M☉)',.05,10,.05,.6),PR('P','دوره (روز)','Period (days)',1,400,1,25),PR('e','خروج از مرکز','Eccentricity',0,.9,.01,.3),PR('w','آرگومان حضیض ω (درجه)','Argument of periastron ω (deg)',0,360,1,60),PR('i','میل i (درجه)','Inclination i (deg)',5,90,1,70),PR('spd','دور در هر ثانیه','Orbits per second',0,.4,.01,.06)],
init(S,C){S.b1=makeBall(C,'#ffcc55',.4,1.6);S.b2=makeBall(C,'#8fb0ff',.28,1.6);S.o1=makeLine(C,181,'#ffcc55');S.o2=makeLine(C,181,'#8fb0ff');S.o1.l.material.transparent=S.o2.l.material.transparent=true;S.o1.l.material.opacity=S.o2.l.material.opacity=.45;
 S.eye=arrowOf(C,'#ff5ecf');S.com=makeBall(C,'#ffffff',.07,1.5);S.ph=0;this.build(S)},
xyz(S,r,u,i){return[r*Math.cos(u),r*Math.sin(u)*Math.cos(rad(i)),-r*Math.sin(u)*Math.sin(rad(i))]},
build(S){const p=S.p,B=bin(p.m1,p.m2,p.P,p.e,p.w,p.i);S.B=B;S.k=3.4/(B.a*(1+p.e));const{k}=S;
 for(let j=0;j<=180;j++){const E=kepE(TAU*j/180,p.e),nu=nuOf(E,p.e),r=B.a*(1-p.e*Math.cos(E)),q=this.xyz(S,r,nu+rad(p.w),p.i);S.o1.set(j,k*q[0]*p.m2/B.M,k*q[1]*p.m2/B.M,k*q[2]*p.m2/B.M);S.o2.set(j,-k*q[0]*p.m1/B.M,-k*q[1]*p.m1/B.M,-k*q[2]*p.m1/B.M)}S.o1.flush();S.o2.flush();
 S.eye.position.set(0,0,0);S.eye.setDirection(new CTX.T.Vector3(0,0,1));S.eye.setLength(4.6,.6,.4);S.b1.scale.setScalar(clamp(.2+.16*Math.cbrt(p.m1),.2,.5));S.b2.scale.setScalar(clamp(.2+.16*Math.cbrt(p.m2),.2,.5));this.place(S)},
place(S){const p=S.p,B=S.B,st=B.st(S.ph),q=this.xyz(S,st.r,st.u,p.i),k=S.k;S.s=st;S.b1.position.set(k*q[0]*p.m2/B.M,k*q[1]*p.m2/B.M,k*q[2]*p.m2/B.M);S.b2.position.set(-k*q[0]*p.m1/B.M,-k*q[1]*p.m1/B.M,-k*q[2]*p.m1/B.M)},
update(S,dt){S.ph=(S.ph+S.p.spd*dt)%1;this.place(S)},onParam(S){this.build(S)},pick(){},
chart(S){const B=S.B,a=[],b=[];for(let j=0;j<=100;j++){const st=B.st(j/100);a.push([j/100,st.rv1]);b.push([j/100,st.rv2])}const s=S.s;
 return{x:L(tag('فاز مداری','Orbital phase')),y:'RV (km/s)',lines:[{name:tag('ستاره‌ی ۱','Star 1'),color:'#ffcc55',pts:a},{name:tag('ستاره‌ی ۲','Star 2'),color:'#8fb0ff',pts:b},{color:'#ffffff',dots:true,pts:[[S.ph,s.rv1],[S.ph+.005,s.rv1]]}]}},
read(S){const B=S.B,s=S.s,q=v=>v<.01&&v>0?v.toExponential(2):fmt(v,2);return[[tag('نیم‌محور بزرگ نسبی a (AU)','Relative semi-major axis a (AU)'),fmt(B.a,3)],['K₁ (km/s)',q(B.K1)],['K₂ (km/s)',q(B.K2)],[tag('نسبت جرم‌ها M₂/M₁','Mass ratio M₂/M₁'),fmt(S.p.m2/S.p.m1,2)],[tag('تابع جرم f(M) (M☉)','Mass function f(M) (M☉)'),q(B.fm)],[tag('سرعت شعاعی ستاره‌ی ۱ اکنون (km/s)','Star 1 radial velocity now (km/s)'),fmt(s.rv1,2)]]},
energy:()=>.25});

/* ---------- 6 · Cepheids and the distance ladder ---------- */
const cMv=P=>-2.43*(Math.log10(P)-1)-4.05;/* Benedict et al. 2007, HST parallaxes */
const cDist=(m,P,Av)=>Math.pow(10,(m-cMv(P)-Av+5)/5);
const cErr=(P,sm,sp)=>{const dmu=Math.hypot(sm,2.43*sp/100/Math.LN10);return{dmu,rel:Math.LN10/5*dmu}};
const CEP=[['custom','دلخواه','Custom',0,0],['dcep','δ قیفاووس','δ Cephei',5.366,3.95],['zgem','ζ دوتایان','ζ Geminorum',10.15,3.93],['lcar','l شاه‌پر (کارینا)','l Carinae',35.55,3.28]];
EXPS.push({id:'cepheid',tools:{cMv,cDist},subj:'astro',lvl:2,glow:.3,floorY:-5,cam:{p:[0,0,19],t:[0,-.5,0]},
name:tag('قیفاووسی‌ها و نردبان فاصله','Cepheids & the Distance Ladder'),tag:tag('دوره‌ی تپش، درخشندگی، فاصله و قانون هابل','Pulsation period, luminosity, distance and Hubble’s law'),
desc:tag('هر چه دوره‌ی تپش یک قیفاووسی بلندتر باشد، ذاتاً پرنورتر است؛ پس اندازه‌گیری دوره و قدر ظاهری فاصله را می‌دهد. نوار پایین فاصله را در مقیاس لگاریتمی نشان می‌دهد؛ نشانگرهای خاکستری از چپ: ابر ماژلانی بزرگ (حدود ۵۰ کیلوپارسک)، آندرومدا (حدود ۰٫۷۸ مگاپارسک) و خوشه‌ی سنبله (حدود ۱۶٫۵ مگاپارسک). سرعت پس‌روی برای کهکشان‌های دور از قانون هابل می‌آید.','The longer a Cepheid’s pulsation period, the brighter it truly is; so a period and an apparent magnitude give a distance. The bar below shows distance on a log scale; the grey ticks are, left to right, the Large Magellanic Cloud (about 50 kpc), Andromeda (about 0.78 Mpc) and the Virgo cluster (about 16.5 Mpc). For distant galaxies the recession speed follows from Hubble’s law.'),
formula:'M_V = −2.43(log P − 1) − 4.05 ,  d = 10^{(m − M_V − A_V + 5)/5} pc ,  v = H₀ d',icon:'M12 3v18M6 8l6-5 6 5M7 16l5 5 5-5',
params:[PL('sel','بارگذاری نمونه','Load an example',CEP.map(p=>[p[0],p[1],p[2]]),'custom'),PR('P','دوره‌ی تپش (روز)','Pulsation period (days)',1,100,.1,10),PR('m','قدر ظاهری میانگین V','Mean apparent magnitude V',3,30,.1,21),PR('Av','خاموشی بین‌ستاره‌ای A_V (قدر)','Interstellar extinction A_V (mag)',0,2,.01,.2),PR('sm','خطای اندازه‌گیری قدر (قدر)','Photometric error (mag)',0,.3,.01,.05),PR('sp','خطای دوره (٪)','Period error (%)',0,15,.5,2),PR('H0','ثابت هابل H₀ (km/s/Mpc)','Hubble constant H₀ (km/s/Mpc)',60,80,.5,70)],
init(S,C){const T=C.T;S.star=makeBall(C,'#ffe9b0',1,1.5);S.star.position.set(0,2.6,0);const ax=makeLine(C,2,'#555d85');ax.set(0,-6.5,-2,0);ax.set(1,6.5,-2,0);ax.flush();
 S.ticks=[[Math.log10(49.6e3)],[Math.log10(.78e6)],[Math.log10(16.5e6)]].map(([lg])=>{const b=makeBall(C,'#8a93b8',.12,.8);b.position.set(this.gx(lg),-2,0);return b});S.mark=makeBall(C,'#ffffff',.2,2);S.t=0;this.draw(S)},
gx(lg){return-6.5+13*clamp((lg-2)/(8.7-2),0,1)},
draw(S){const p=S.p,d=cDist(p.m,p.P,p.Av);S.d=d;S.mark.position.set(this.gx(Math.log10(d)),-2,0)},
update(S,dt){S.t+=dt;const per=clamp(S.p.P/4,1.2,9),ph=TAU*S.t/per,f=1+.1*Math.sin(ph),T=5600+450*Math.sin(ph+1),hu=EXPS.find(e=>e.id==='stars').tools.hue(T),col=new CTX.T.Color(hu[0]).lerp(new CTX.T.Color(hu[1]),hu[2]);S.star.scale.setScalar(f);S.star.material.color.copy(col);S.star.material.emissive.copy(col)},
onParam(S,k){if(k==='sel'){const q=CEP.find(c=>c[0]===S.p.sel);if(q&&q[3]){S.p.P=q[3];S.p.m=q[4];S.p.Av=0;buildParams()}}this.draw(S)},pick(){},
chart(S){const p=S.p,pts=[];for(let i=0;i<=60;i++){const lg=2*i/60;pts.push([lg,cMv(Math.pow(10,lg))])}const lp=Math.log10(p.P);
 return{x:'log₁₀ P (day)',y:'M_V',lines:[{name:tag('رابطه‌ی دوره–درخشندگی','Period–luminosity relation'),color:'#ffcc55',pts},{color:'#ffffff',dots:true,pts:[[lp,cMv(p.P)],[lp+.01,cMv(p.P)]]}]}},
read(S){const p=S.p,d=S.d,e=cErr(p.P,p.sm,p.sp),pc=d,dd=pc<1e5?fmt(pc,0)+' pc':pc<1e8?fmt(pc/1e3,1)+' kpc':fmt(pc/1e6,1)+' Mpc',mpc=d/1e6,v=p.H0*mpc,z=v/299792.458;
 return[['M_V',fmt(cMv(p.P),2)],[tag('مدول فاصله‌ی واقعی (قدر)','True distance modulus (mag)'),fmt(p.m-cMv(p.P)-p.Av,2)],[tag('فاصله','Distance'),dd+' ± '+fmt(e.rel*100,0)+' %'],[tag('درخشندگی در باند V (L☉)','V-band luminosity (L☉)'),fmt(Math.pow(10,.4*(4.81-cMv(p.P)-0)),0)],[tag('سرعت پس‌روی v = H₀d (km/s)','Recession speed v = H₀d (km/s)'),mpc<10?L(tag('بی‌معنی؛ حرکت محلی غالب است','not meaningful; local motions dominate')):fmt(v,0)+(z>.1?' ⚠':'')],[tag('زمان هابل 1/H₀ (میلیارد سال)','Hubble time 1/H₀ (Gyr)'),fmt(977.8/p.H0,1)]]},
energy:()=>.25});

/* ---------- 7 · exoplanet transits ---------- */
const U1=.4,U2=.26;/* typical quadratic limb darkening of a Sun-like star in visible light */
const ldI=(r,u1,u2)=>{const m=Math.sqrt(1-r*r),c=1-m;return 1-u1*c-u2*c*c};
/* blocked fraction of stellar flux when a planet of radius k (stellar radii) is at centre distance z: integrate over the planet's disc */
const blocked=(z,k,u1=U1,u2=U2)=>{if(z>=1+k)return 0;const NR=36,NP=72,tot=Math.PI*(1-u1/3-u2/6);let s=0;
 for(let j=0;j<NR;j++){const rho=(j+.5)/NR*k,w=rho*(k/NR)*(TAU/NP);for(let m=0;m<NP;m++){const ph=(m+.5)*TAU/NP,r=Math.hypot(z+rho*Math.cos(ph),rho*Math.sin(ph));if(r<1)s+=w*ldI(r,u1,u2)}}return s/tot};
const tr={zOf:(ars,inc,ph)=>ars*Math.sqrt(Math.sin(ph)**2+(Math.cos(rad(inc))*Math.cos(ph))**2),
 T14:(P,ars,inc,k)=>{const b=ars*Math.cos(rad(inc)),x=Math.sqrt(Math.max(0,(1+k)**2-b*b))/(ars*Math.sin(rad(inc)));return x>=1?NaN:P/Math.PI*Math.asin(x)},
 T23:(P,ars,inc,k)=>{const b=ars*Math.cos(rad(inc)),x2=(1-k)**2-b*b;if(x2<=0)return 0;return P/Math.PI*Math.asin(Math.sqrt(x2)/(ars*Math.sin(rad(inc))))}};
const TPRE=[['custom','دلخواه','Custom'],['hd','HD 209458 b (مشتری داغ)','HD 209458 b (hot Jupiter)',.12086,8.76,86.71,3.52474859,1.155],['earth','زمین از دید ناظر دور','Earth seen from afar',.009158,215.03,90,365.25,1]];
EXPS.push({id:'transit',tools:{blocked,tr},subj:'astro',lvl:2,glow:.35,floorY:-5,cam:{p:[0,0,21],t:[0,0,0]},
name:tag('گذر سیاره‌ی فراخورشیدی','Exoplanet Transit'),tag:tag('افت نور ستاره و شکل منحنی نور','The dip in starlight and the shape of the light curve'),
desc:tag('سیاره از جلوی ستاره می‌گذرد و بخشی از نور را می‌پوشاند. ستاره در لبه تیره‌تر است (تیرگی لبه)، پس گذر نزدیک لبه کم‌عمق‌تر است و شکل منحنی کاسه‌ای می‌شود. پارامتر برخورد b فاصله‌ی مسیر از مرکز ستاره است. زمان به‌صورت خودکار فشرده شده است.','The planet crosses the star and blocks part of its light. The star is dimmer at the edge (limb darkening), so a transit near the edge is shallower and the curve is bowl-shaped. The impact parameter b is how far the path lies from the star’s centre. Time is compressed automatically.'),
formula:'δ ≈ k² ,  b = (a/R★) cos i ,  T₁₄ = (P/π) asin[ √((1+k)²−b²) / ((a/R★) sin i) ]',icon:'M12 12m-8 0a8 8 0 1 0 16 0 8 8 0 1 0-16 0M17 12a2 2 0 1 0 0 .1',
params:[PL('pre','بارگذاری نمونه','Load an example',TPRE.map(p=>[p[0],p[1],p[2]]),'hd'),PR('k','نسبت شعاع Rp/R★','Radius ratio Rp/R★',.01,.2,.001,.12086),PR('ars','نسبت a/R★','a / R★',3,230,.1,8.76),PR('inc','میل مداری (درجه)','Inclination (deg)',80,90,.01,86.71),PR('P','دوره‌ی مداری (روز)','Orbital period (days)',.5,400,.05,3.52),PR('Rs','شعاع ستاره (R☉)','Star radius (R☉)',.3,3,.01,1.155),PL('ld','تیرگی لبه','Limb darkening',[['on','روشن','On'],['off','خاموش','Off']],'on')],
init(S,C){const T=C.T;S.star=makeBall(C,'#ffe4a8',3.4,1.4);S.pl=makeBall(C,'#07080f',1,0);S.pl.material.emissiveIntensity=0;S.t=0;this.build(S)},
u(S){return S.p.ld==='on'?[U1,U2]:[0,0]},
build(S){const p=S.p;S.T14=tr.T14(p.P,p.ars,p.inc,p.k);S.T23=tr.T23(p.P,p.ars,p.inc,p.k);S.b=p.ars*Math.cos(rad(p.inc));S.half=Number.isFinite(S.T14)?S.T14/2:.1;S.pl.scale.setScalar(Math.max(.06,3.4*p.k));this.place(S)},
place(S){const p=S.p,w=S.half*1.8,tt=((S.t%9)/9*2-1)*w,ph=TAU*tt/p.P,xs=p.ars*Math.sin(ph),ys=p.ars*Math.cos(rad(p.inc))*Math.cos(ph);S.tt=tt;const front=Math.cos(ph)>0;S.pl.visible=front;S.pl.position.set(3.4*xs,-3.4*ys,3.7);const[u1,u2]=this.u(S);S.fl=1-blocked(tr.zOf(p.ars,p.inc,ph),p.k,u1,u2)},
update(S,dt){S.t+=dt;this.place(S)},onParam(S,k){if(k==='pre'){const q=TPRE.find(c=>c[0]===S.p.pre);if(q&&q[3]){Object.assign(S.p,{k:q[3],ars:q[4],inc:q[5],P:q[6],Rs:q[7]});buildParams()}}this.build(S)},pick(){},
chart(S){const p=S.p,[u1,u2]=this.u(S),w=S.half*1.6,pts=[];for(let i=0;i<=120;i++){const t=-w+2*w*i/120,ph=TAU*t/p.P;pts.push([t*24,-blocked(tr.zOf(p.ars,p.inc,ph),p.k,u1,u2)*1e6])}
 return{x:L(tag('ساعت از میانه‌ی گذر','Hours from mid-transit')),y:L(tag('افت شار (ppm)','Flux change (ppm)')),lines:[{name:tag('منحنی نور','Light curve'),color:'#ffcc55',pts},{color:'#ffffff',dots:true,pts:[[S.tt*24,-(1-S.fl)*1e6],[S.tt*24+.01,-(1-S.fl)*1e6]]}]}},
read(S){const p=S.p,[u1,u2]=this.u(S),dep=blocked(tr.zOf(p.ars,p.inc,0),p.k,u1,u2),Rp=p.k*p.Rs*RSUN,aAU=p.ars*p.Rs*RSUN/(AUKM*1e3),h=v=>v>0?fmt(v*24,2)+' h':'—';
 return[[tag('عمق گذر (ppm)','Transit depth (ppm)'),fmt(dep*1e6,0)],['k²',fmt(p.k*p.k*1e6,0)+' ppm'],[tag('پارامتر برخورد b','Impact parameter b'),fmt(S.b,3)+(S.b>1+p.k?' ⚠':'')],['T₁₄',Number.isFinite(S.T14)?h(S.T14):L(tag('گذر رخ نمی‌دهد','no transit'))],['T₂₃',h(S.T23)],[tag('شعاع سیاره','Planet radius'),fmt(Rp/7.1492e7,2)+' R♃ ('+fmt(Rp/6.371e6,1)+' R⊕)'],[tag('فاصله‌ی مداری (AU)','Orbital distance (AU)'),fmt(aAU,aAU<.1?4:3)],[tag('احتمال دیده‌شدن گذر ≈ R★/a','Chance of a transit ≈ R★/a'),fmt(100/p.ars,1)+' %']]},
energy:S=>S.fl<.999?.5:.2});

/* ---------- 8 · telescope optics ---------- */
const bessel=(n,x)=>{x=Math.abs(x);if(x<1e-12)return n===0?1:0;if(x>25){const mu=4*n*n,chi=x-(n/2+.25)*Math.PI,P=1-(mu-1)*(mu-9)/(2*(8*x)**2),Q=(mu-1)/(8*x)-(mu-1)*(mu-9)*(mu-25)/(6*(8*x)**3);return Math.sqrt(2/(Math.PI*x))*(P*Math.cos(chi)-Q*Math.sin(chi))}
 const N=400,h=Math.PI/N;let s=0;for(let i=0;i<=N;i++){const t=i*h,f=Math.cos(n*t-x*Math.sin(t));s+=f*(i===0||i===N?1:i%2?4:2)}return s*h/3/Math.PI};
const airy=z=>Math.abs(z)<1e-6?1:(2*bessel(1,z)/z)**2;
const AIRY1=3.8317059702075125;
let AT=null;const airyT=z=>{z=Math.abs(z);if(z>=400)return airy(z);if(!AT){AT=new Float64Array(40002);for(let i=0;i<AT.length;i++)AT[i]=airy(i*.01)}const k=z/.01,i=Math.floor(k);return AT[i]+(AT[i+1]-AT[i])*(k-i)};/* table for drawing; airy() above stays exact for tests *//* first zero of J1 */
EXPS.push({id:'telescope',subj:'astro',lvl:2,glow:.3,floorY:-4,cam:{p:[0,8,11],t:[0,0,0]},
name:tag('تلسکوپ: حد پراش و دید جوّی','Telescope: Diffraction & Seeing'),tag:tag('آیا این دو ستاره از هم جدا دیده می‌شوند؟','Can this pair of stars be told apart?'),
desc:tag('تصویر دو ستاره‌ی هم‌اندازه از یک دهانه‌ی دایره‌ای: قله‌ها دیسک ایری‌اند و حلقه‌های کم‌نور اطراف آن‌ها پراش‌اند. با کوچک‌شدن دهانه یا بیشترشدن طول‌موج قله‌ها پهن می‌شوند. «دید جوّی» تصویر را با یک گاوسی محو می‌کند؛ برای دهانه‌های بزرگ اغلب همین محدودکننده است.','The image of two equal stars through a circular aperture: the peaks are Airy discs and the faint rings round them are diffraction. A smaller aperture or a longer wavelength widens the peaks. “Seeing” blurs the image with a Gaussian; for large apertures it is often the limit.'),
formula:'θ_R = 1.22 λ/D ,  I(θ) = [2J₁(z)/z]² ,  z = πDθ/λ',icon:'M5 19L19 5M7 5h12v12M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
params:[PR('D','قطر دهانه (m)','Aperture diameter (m)',.05,10,.01,.2),PR('lam','طول‌موج (nm)','Wavelength (nm)',350,900,10,550),PR('sep','فاصله‌ی دو ستاره (ثانیه‌ی قوس)','Star separation (arcsec)',.01,5,.01,.8),PL('atm','دید جوّی','Seeing',[['off','بدون جوّ','No atmosphere'],['on','با جوّ','With atmosphere']],'off'),PR('see','دید جوّی FWHM (ثانیه‌ی قوس)','Seeing FWHM (arcsec)',.3,3,.1,1.2)],
init(S,C){S.F=makeField(C,101,16);this.draw(S)},
trR(S){return 1.22*S.p.lam*1e-9/S.p.D/(Math.PI/648000)},
draw(S){const p=S.p,thR=this.trR(S),half=Math.max(4*thR,p.sep*1.6),n=S.F.n,pos=S.F.mesh.geometry.attributes.position.array,I=new Float64Array(n*n),zf=Math.PI*p.D/(p.lam*1e-9)*(Math.PI/648000);S.half=half;
 for(let i=0;i<n*n;i++){const x=pos[i*3]/8*half,y=-pos[i*3+2]/8*half;const px=2*half/(n-1);let acc=0;for(let a=0;a<3;a++)for(let c=0;c<3;c++){const xx=x+(a-1)*px/3,yy=y+(c-1)*px/3;acc+=airyT(zf*Math.hypot(xx-p.sep/2,yy))+airyT(zf*Math.hypot(xx+p.sep/2,yy))}I[i]=acc/9}
 let J=I;if(p.atm==='on'){const px=2*half/(n-1),sg=p.see/2.3548/px,R=Math.min(30,Math.ceil(3*sg));if(sg>.35){const g=[];let sm=0;for(let a=-R;a<=R;a++){const v=Math.exp(-a*a/(2*sg*sg));g.push(v);sm+=v}J=new Float64Array(n*n);const T2=new Float64Array(n*n);
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){let s=0;for(let a=-R;a<=R;a++){const cc=c+a;if(cc>=0&&cc<n)s+=I[r*n+cc]*g[a+R]}T2[r*n+c]=s/sm}
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){let s=0;for(let a=-R;a<=R;a++){const rr=r+a;if(rr>=0&&rr<n)s+=T2[rr*n+c]*g[a+R]}J[r*n+c]=s/sm}}}
 const mx=Math.max(...J);S.J=J;S.mx=mx;const mid=(n-1)/2,row=[];for(let c=0;c<n;c++)row.push(J[mid*n+c]);S.row=row;S.dip=J[mid*n+mid]/Math.max(...row);
 S.F.paint(i=>{const v=J[i]/mx;return[v*3.2,Math.pow(v,.45)]})},
update(){},onParam(S){this.draw(S)},pick(){},
chart(S){const p=S.p,thR=this.trR(S),n=S.F.n,zf=Math.PI*p.D/(p.lam*1e-9)*(Math.PI/648000),a=[],b=[],half=S.half,mxA=2;
 for(let i=0;i<=160;i++){const x=-half+2*half*i/160;a.push([x,airyT(zf*Math.abs(x-p.sep/2))+airyT(zf*Math.abs(x+p.sep/2))])}
 const mx=Math.max(...S.row);for(let c=0;c<n;c++)b.push([-half+2*half*c/(n-1),S.row[c]/mx]);
 return{x:L(tag('زاویه (ثانیه‌ی قوس)','Angle (arcsec)')),y:L(tag('شدت نسبی','Relative intensity')),lines:[{name:tag('پراش تنها','Diffraction only'),color:'#8892c8',pts:a},{name:tag('تصویر نمایش‌داده‌شده','Image shown'),color:'#ffcc55',pts:b}]}},
read(S){const p=S.p,thR=this.trR(S),dawes=116/(p.D*1000),dip=S.dip;return[[tag('حد ریلی 1٫22λ/D (ثانیه‌ی قوس)','Rayleigh limit 1.22λ/D (arcsec)'),fmt(thR,thR<.1?4:3)],[tag('حد داوز 116/D[mm] (ثانیه‌ی قوس)','Dawes limit 116/D[mm] (arcsec)'),fmt(dawes,dawes<.1?4:3)],[tag('دید جوّی (ثانیه‌ی قوس)','Seeing (arcsec)'),p.atm==='on'?fmt(p.see,1):'—'],[tag('روشنایی وسط دو ستاره (٪ قله)','Brightness between the stars (% of peak)'),fmt(dip*100,0)],[tag('وضعیت','Verdict'),L(dip<.97?tag('جدا دیده می‌شوند','resolved'):tag('یک لکه','one blob'))],[tag('نورگیری نسبت به مردمک ۷ میلی‌متری','Light gathering vs a 7 mm pupil'),fmt((p.D/.007)**2,0)+'×']]},
energy:()=>.2});

Object.assign(GUIDE,{
hohmann:G(1,'مقصد را برجیس بگذارید؛ Δv دوم از اول کمتر است یا بیشتر؟','نسبت شعاع‌ها را در نمودار از ۱۵ بگذرانید؛ چرا Δv کل بالا نمی‌رود؟','Pick Jupiter as the target; is the second burn smaller or larger than the first?','Push the radius ratio past 15 in the chart; why does the total Δv stop rising?'),
lagrange:G(2,'جرم کوچک‌تر را بزرگ کنید تا L4 و L5 نارنجی شوند؛ مرز چقدر است؟','دستگاه خورشید–زمین و زمین–ماه را مقایسه کنید؛ L1 به زمین نزدیک‌تر است یا به ماه؟','Raise the smaller mass until L4 and L5 turn orange; where is the limit?','Compare Sun–Earth with Earth–Moon; is L1 closer to the Earth or to the Moon?'),
skycoord:G(1,'ستاره‌ی قطبی را انتخاب کنید و زمان را جلو ببرید؛ ارتفاعش چقدر عوض می‌شود؟','عرض را به ۶۰ درجه ببرید؛ کدام ستاره‌ها دیگر غروب نمی‌کنند؟','Choose Polaris and run the clock; how much does its altitude change?','Set the latitude to 60°; which stars no longer set?'),
blackbody:G(1,'دما را از ۳۰۰۰ تا ۲۰۰۰۰ کلوین ببرید؛ قله‌ی منحنی کجا می‌رود؟','دما را دو برابر کنید؛ درخشندگی چند برابر می‌شود؟','Sweep the temperature from 3000 to 20000 K; where does the peak go?','Double the temperature; how many times brighter does the star become?'),
binary:G(2,'خروج از مرکز را بالا ببرید؛ منحنی چرا از سینوسی دور می‌شود؟','جرم ستاره‌ی ۲ را کم کنید؛ دامنه‌ی ستاره‌ی ۱ چه می‌شود؟','Raise the eccentricity; why does the curve stop being a sine?','Lower star 2’s mass; what happens to star 1’s amplitude?'),
cepheid:G(2,'دوره را دو برابر کنید؛ ستاره چند قدر درخشان‌تر می‌شود و فاصله چقدر عوض می‌شود؟','خاموشی را صفر کنید؛ فاصله بیشتر می‌شود یا کمتر؟','Double the period; how many magnitudes brighter is the star, and what happens to the distance?','Set the extinction to zero; does the distance grow or shrink?'),
transit:G(2,'تیرگی لبه را خاموش کنید؛ ته منحنی چرا تخت می‌شود؟','میل را کم کنید تا b به ۱ برسد؛ زمان گذر چرا کوتاه می‌شود؟','Turn limb darkening off; why does the bottom of the curve go flat?','Lower the inclination until b nears 1; why does the transit get shorter?'),
telescope:G(1,'دهانه را کوچک کنید تا دو ستاره یکی شوند؛ فاصله‌شان باید چقدر باشد؟','دید جوّی را روشن کنید و دهانه را از ۰٫۲ به ۵ متر ببرید؛ چرا تصویر بهتر نمی‌شود؟','Shrink the aperture until the two stars merge; how wide must the pair be?','Switch seeing on and grow the aperture from 0.2 to 5 m; why does the image stop improving?')});
globalThis.astro2&&Object.assign(globalThis.astro2,{airyT,hoh,lag,pot,hor,gal,gmst,riseH,planck,planckNu,WIEN,bin,kepE,nuOf,cMv,cDist,cErr,blocked,tr,bessel,airy,AIRY1,LSYS,SIG,LSUN,RSUN});
}
