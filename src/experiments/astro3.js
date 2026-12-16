/* ================= astronomy III: orbital elements and the Hertzsprung–Russell diagram =================
   orbel: classical elements <-> state vector, checked in tests/astro3.js (round trip, invariants, JPL/NASA numbers).
   hr: real catalogue stars (data/hr_stars.json, HYG v4.1, CC BY-SA 4.0), not a synthetic population. */
{
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI,TAU=2*Math.PI,wrap=a=>(a%360+360)%360;
const MU=1.32712440018e11/* km³/s² */,AU=1.495978707e8;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),mul=(a,k)=>a.map(x=>x*k),sub=(a,b)=>a.map((x,i)=>x-b[i]);
/* perifocal vector -> reference frame: Rz(Ω) Rx(i) Rz(ω) */
const rot=(v,O,i,w)=>{const cw=Math.cos(w),sw=Math.sin(w),ci=Math.cos(i),si=Math.sin(i),cO=Math.cos(O),sO=Math.sin(O),x=v[0]*cw-v[1]*sw,y=v[0]*sw+v[1]*cw,yi=y*ci-v[2]*si,z=y*si+v[2]*ci;return[x*cO-yi*sO,x*sO+yi*cO,z]};
/* a in km, angles in degrees -> r (km), v (km/s) */
const coe2rv=(a,e,i,O,w,nu,mu=MU)=>{const p=a*(1-e*e),n=rad(nu),r=p/(1+e*Math.cos(n)),k=Math.sqrt(mu/p);
 return{r:rot([r*Math.cos(n),r*Math.sin(n),0],rad(O),rad(i),rad(w)),v:rot([-k*Math.sin(n),k*(e+Math.cos(n)),0],rad(O),rad(i),rad(w))}};
/* state vector -> elements; an angle that does not exist is null and the combined angle that does is given instead */
const rv2coe=(r,v,mu=MU)=>{const R=len(r),h=cross(r,v),H=len(h),hu=mul(h,1/H),ev=sub(mul(cross(v,h),1/mu),mul(r,1/R)),e=len(ev),a=1/(2/R-dot(v,v)/mu),n=[-h[1],h[0],0],i=Math.acos(clamp(hu[2],-1,1)),
 eq=Math.hypot(n[0],n[1])/H<1e-8,circ=e<1e-8,ang=(from,to)=>wrap(deg(Math.atan2(dot(cross(from,to),hu),dot(from,to)))),ref=eq?[1,0,0]:n,
 out={a,e,i:deg(i),O:eq?null:wrap(deg(Math.atan2(n[1],n[0]))),w:eq||circ?null:ang(ref,ev),nu:circ?null:ang(ev,r)};
 if(eq&&!circ)out.varpi=ang(ref,ev);if(circ&&!eq)out.u=ang(ref,r);if(circ&&eq)out.lon=ang(ref,r);return out};
const period=(a,mu=MU)=>TAU*Math.sqrt(a**3/mu)/86400;/* days */
const nuFromM=(M,e)=>{let E=M=rad(((M+180)%360+360)%360-180);for(let k=0;k<60;k++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));return wrap(deg(2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2))))};
/* JPL "Approximate Positions of the Planets", Table 1, J2000: a (AU), e, I, L, ϖ, Ω (degrees). Earth is the Earth–Moon barycentre; its tiny I is set to 0. */
const JPL={mercury:[.38709927,.20563593,7.00497902,252.2503235,77.45779628,48.33076593],venus:[.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255],earth:[1.00000261,.01671123,0,100.46457166,102.93768193,0],
 mars:[1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891],jupiter:[5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909],saturn:[9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448],
 uranus:[19.18916464,.04725744,.77263783,313.23810451,170.9542763,74.01692503],neptune:[30.06992276,.00859048,1.77004347,-55.12002969,44.96476227,131.78422574]};
const preset=k=>{const[a,e,i,L,vp,O]=JPL[k];return{a,e,i,O:wrap(O),w:wrap(vp-O),nu:nuFromM(L-vp,e)}};
const OPRE=[['custom','دلخواه','Custom'],['mercury','تیر (عطارد)','Mercury'],['venus','ناهید','Venus'],['earth','زمین','Earth'],['mars','بهرام (مریخ)','Mars'],['jupiter','برجیس (مشتری)','Jupiter'],['saturn','کیوان (زحل)','Saturn'],['uranus','اورانوس','Uranus'],['neptune','نپتون','Neptune']];
const to3=(v,k)=>[v[0]*k,v[2]*k,-v[1]*k];
const addArrow=(C,col)=>{const a=new C.T.ArrowHelper(new C.T.Vector3(1,0,0),new C.T.Vector3(),1,col,.4,.25);C.g.add(a);return a};
const addLabel=(C,txt,col,size=.55)=>{const s=C.api.label(txt,col,size);s.raycast=()=>{};C.g.add(s);return s};
EXPS.push({id:'orbel',subj:'astro',tools:{coe2rv,rv2coe,period,preset,MU,AU,JPL},lvl:2,glow:.25,floorY:-5,cam:{p:[6,8,11],t:[0,0,0]},
name:tag('عناصر مداری','Orbital Elements'),tag:tag('شش عدد که مدار و جای جسم را مشخص می‌کنند','Six numbers that fix an orbit and the body on it'),
desc:tag('صفحه‌ی آبی صفحه‌ی مرجع (دایرةالبروج) و محور سرخ جهت اعتدال بهاری است. بخش طلایی مدار بالای صفحه و بخش بنفش زیر آن است. خط سبز خط گره‌هاست، گوی صورتی حضیض و پیکان سفید عمود بر صفحه‌ی مدار. Ω از محور سرخ تا گره صعودی، ω از گره تا حضیض و i زاویه‌ی دو صفحه است. برنامه عنصرها را دوباره از مکان و سرعت حساب می‌کند؛ اگر زاویه‌ای تعریف‌نشده باشد خط تیره می‌بینید.','The blue disc is the reference plane (ecliptic) and the red axis points to the vernal equinox. The gold part of the orbit is above the plane, the violet part below. Green: line of nodes; pink ball: periapsis; white arrow: normal to the orbit plane. Ω runs from the red axis to the ascending node, ω from the node to periapsis, i is the angle between the planes. The elements are recomputed from position and velocity; a dash means that angle is undefined.'),
formula:'r = a(1−e²)/(1+e cos ν) ,  h = r × v ,  cos i = h_z/|h| ,  n = ẑ × h ,  T = 2π√(a³/μ)',icon:'M3 14c0-4 18-8 18-4S3 18 3 14M4 7l16 10',
params:[PL('pre','بارگذاری سیاره (J2000)','Load a planet (J2000)',OPRE,'custom'),PR('a','نیم‌محور بزرگ a (AU)','Semi-major axis a (AU)',.3,31,.001,1.5),PR('e','خروج از مرکز e','Eccentricity e',0,.9,.001,.4),PR('i','میل i (درجه)','Inclination i (deg)',0,180,.1,35),PR('O','طول گره صعودی Ω (درجه)','Ascending node Ω (deg)',0,360,.1,50),PR('w','آرگومان حضیض ω (درجه)','Argument of periapsis ω (deg)',0,360,.1,60),PR('nu','آنومالی حقیقی ν (درجه)','True anomaly ν (deg)',0,360,.1,150),PR('spd','دور در هر ثانیه','Orbits per second',0,.3,.01,.05)],
init(S,C){const T=C.T;S.R=5;const disc=new T.Mesh(new T.CircleGeometry(5.6,72),new T.MeshBasicMaterial({color:'#2050a0',transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false}));disc.rotation.x=-Math.PI/2;disc.raycast=()=>{};C.g.add(disc);
 S.sun=makeBall(C,'#ffcc55',.32,2);const x=addArrow(C,'#ff5a5a');x.setLength(6,.45,.3);addLabel(C,'♈','#ff8a8a').position.set(6.4,0,0);
 S.orb=makeLine(C,241,'#ffffff');S.orb.l.material.vertexColors=true;S.orb.l.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(241*3),3));S.orb.l.material.needsUpdate=true;
 S.node=makeLine(C,2,'#3fe0a0');S.rl=makeLine(C,2,'#ffffff');S.drop=makeLine(C,2,'#8a93b8');S.arcO=makeLine(C,61,'#ff8a8a');S.arcw=makeLine(C,61,'#ff5ecf');S.arci=makeLine(C,31,'#38c8ff');
 S.peri=makeBall(C,'#ff5ecf',.13,1.6);S.body=makeBall(C,'#8fd0ff',.2,1.8);S.hA=addArrow(C,'#ffffff');S.lO=addLabel(C,'Ω','#ff8a8a');S.lw=addLabel(C,'ω','#ff8ad8');S.li=addLabel(C,'i','#7fd8ff');this.build(S)},
build(S){const p=S.p,a=p.a*AU,k=S.R/(a*(1+p.e)),at=nu=>to3(coe2rv(a,p.e,p.i,p.O,p.w,nu).r,k),col=S.orb.l.geometry.attributes.color;S.k=k;
 for(let j=0;j<=240;j++){const nu=j*1.5,q=at(nu);S.orb.set(j,...q);q[1]>=-1e-9?col.setXYZ(j,1,.42,.02):col.setXYZ(j,.22,.08,1)}S.orb.flush();col.needsUpdate=true;
 const flat=(ang,r)=>to3([r*Math.cos(rad(ang)),r*Math.sin(rad(ang)),0],1),inc=p.i>.05&&p.i<179.95;
 S.node.l.visible=S.arcO.l.visible=S.lO.visible=S.arci.l.visible=S.li.visible=inc;S.node.set(0,...flat(p.O,5.6));S.node.set(1,...flat(p.O+180,5.6));S.node.flush();
 for(let j=0;j<=60;j++)S.arcO.set(j,...flat(p.O*j/60,1.6));S.arcO.flush();S.lO.position.set(...flat(p.O/2,2));
 const inPlane=(u,r)=>to3(rot([r*Math.cos(rad(u)),r*Math.sin(rad(u)),0],rad(p.O),rad(p.i),0),1),circ=p.e<5e-4;
 S.arcw.l.visible=S.lw.visible=!circ&&inc;S.peri.visible=!circ;for(let j=0;j<=60;j++)S.arcw.set(j,...inPlane(p.w*j/60,1.15));S.arcw.flush();S.lw.position.set(...inPlane(p.w/2,.8));S.peri.position.set(...at(0));
 /* i is drawn in the plane at right angles to the node line, on the ascending side */
 const t=rad(p.O+90),iarc=(ang,r)=>to3([r*Math.cos(rad(ang))*Math.cos(t),r*Math.cos(rad(ang))*Math.sin(t),r*Math.sin(rad(ang))],1);for(let j=0;j<=30;j++)S.arci.set(j,...iarc(p.i*j/30,2.5));S.arci.flush();S.li.position.set(...iarc(p.i/2,2.95));
 const h=to3(rot([0,0,1],rad(p.O),rad(p.i),rad(p.w)),1);S.hA.setDirection(new CTX.T.Vector3(...h));S.hA.setLength(2.6,.4,.25);this.place(S)},
place(S){const p=S.p,s=coe2rv(p.a*AU,p.e,p.i,p.O,p.w,p.nu),q=to3(s.r,S.k);S.s=s;S.el=rv2coe(s.r,s.v);S.body.position.set(...q);S.rl.set(0,0,0,0);S.rl.set(1,...q);S.rl.flush();S.drop.set(0,...q);S.drop.set(1,q[0],0,q[2]);S.drop.flush()},
update(S,dt){if(!S.p.spd)return;const p=S.p,n=rad(p.nu);/* dν/dM = (1+e cos ν)²/(1−e²)^{3/2}: constant areal speed */
 S.p.nu=wrap(p.nu+dt*p.spd*360*(1+p.e*Math.cos(n))**2/(1-p.e*p.e)**1.5);this.place(S)},
onParam(S,k){if(k==='pre'){if(S.p.pre!=='custom'){Object.assign(S.p,preset(S.p.pre),{spd:0});buildParams()}}else if(k!=='spd'&&S.p.pre!=='custom'){S.p.pre='custom';buildParams()}this.build(S)},pick(){},
chart(S){const p=S.p,a=p.a*AU,pts=[];for(let j=0;j<=120;j++){const nu=3*j;pts.push([nu,coe2rv(a,p.e,p.i,p.O,p.w,nu).r[2]/AU])}
 return{x:L(tag('ν (درجه)','ν (deg)')),y:L(tag('بلندی از صفحه‌ی مرجع z (AU)','Height above reference plane z (AU)')),lines:[{name:tag('z؛ صفرها گره‌ها هستند','z; the zeros are the nodes'),color:'#ffcc55',pts},{color:'#ffffff',dots:true,pts:[[p.nu,S.s.r[2]/AU],[p.nu+.5,S.s.r[2]/AU]]}]}},
read(S){const p=S.p,el=S.el,s=S.s,d=v=>v==null?'—':fmt(v>359.995?0:v,2)+'°',T=period(p.a*AU);
 const rows=[[tag('فاصله r (AU)','Distance r (AU)'),fmt(len(s.r)/AU,4)],[tag('تندی v (km/s)','Speed v (km/s)'),fmt(len(s.v),2)],[tag('بلندی z (AU)','Height z (AU)'),fmt(s.r[2]/AU,4)],[tag('دوره (روز)','Period (days)'),fmt(T,T<1000?2:0)],[tag('i از r و v','i from r and v'),d(el.i)],[tag('Ω از r و v','Ω from r and v'),d(el.O)],[tag('ω از r و v','ω from r and v'),d(el.w)],[tag('ν از r و v','ν from r and v'),d(el.nu)]];
 if(el.varpi!=null)rows.push([tag('طول حضیض ϖ (به‌جای Ω و ω)','Longitude of periapsis ϖ (replaces Ω, ω)'),d(el.varpi)]);
 if(el.u!=null)rows.push([tag('آرگومان عرض u (به‌جای ω و ν)','Argument of latitude u (replaces ω, ν)'),d(el.u)]);
 if(el.lon!=null)rows.push([tag('طول حقیقی (تنها زاویه‌ی تعریف‌شده)','True longitude (the only defined angle)'),d(el.lon)]);return rows},
energy:()=>.25});

/* ---------- Hertzsprung–Russell diagram ---------- */
const teff=bv=>4600*(1/(.92*bv+1.7)+1/(.92*bv+.62));/* Ballesteros 2012, black-body approximation */
const lumV=M=>Math.pow(10,.4*(4.83-M));/* V-band luminosity in solar units, M_V(Sun)=4.83 */
const HRD=HRSTARS.stars,SUN=[.656,4.83,0];
const sample=p=>HRD.filter(s=>p.set==='near'?s[2]<=p.dmax:s[1]+5*Math.log10(s[2]/10)<=p.vmax+.005);
const median=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length;return n?(b[(n-1)>>1]+b[n>>1])/2:NaN};
const stats=p=>{const s=sample(p);return{s,n:s.length,med:median(s.map(q=>q[1])),faint:s.filter(q=>q[1]>4.83).length/(s.length||1),wd:s.filter(q=>q[1]>10&&q[0]<.7).length}};
const SNAMES=[['sun','خورشید','Sun'],['sirius','شباهنگ','Sirius'],['vega','نسر واقع','Vega'],['arcturus','سماک رامح','Arcturus'],['aldebaran','دبران','Aldebaran'],['betelgeuse','ابط‌الجوزا','Betelgeuse'],['rigel','رِجل‌الجبار','Rigel'],['antares','قلب‌العقرب','Antares'],['spica','سماک اعزل','Spica'],['deneb','ذنب','Deneb'],['proxima','پروکسیما قنطورس','Proxima Centauri'],['barnard','ستاره‌ی بارنارد','Barnard’s Star'],['eri40b','40 Eri B (کوتوله‌ی سفید)','40 Eri B (white dwarf)']];
const starOf=id=>id==='sun'?SUN:HRD[HRSTARS.named[id]];
const HX=bv=>-5+11*clamp((bv+.4)/2.6,0,1),HY=M=>5-10*clamp((M+8)/25,0,1);
EXPS.push({id:'hr',subj:'astro',tools:{teff,lumV,sample,stats,starOf},lvl:1,glow:.2,floorY:-11,cam:{p:[-.6,-2.4,19.5],t:[-.6,-2.4,0]},
name:tag('نمودار هرتسپرونگ–راسل','Hertzsprung–Russell Diagram'),tag:tag('رنگ و درخشندگی ستاره‌های واقعی','Colour and luminosity of real stars'),
desc:tag('هر نقطه یک ستاره‌ی واقعی از کاتالوگ HYG است (داده، نه مدل). افقی شاخص رنگ B−V (چپ داغ، راست سرد) و عمودی قدر مطلق V (بالا پرنور). دو نمونه را مقایسه کنید: همه‌ی همسایه‌ها تا فاصله‌ای معین، یا ستاره‌هایی که با چشم پرنور دیده می‌شوند. روی هر نقطه کلیک کنید تا مشخصاتش را ببینید.','Every dot is a real star from the HYG catalogue (data, not a model). Across: colour index B−V (hot left, cool right); up: absolute V magnitude (bright on top). Compare two samples: all neighbours out to a distance, or the stars that look bright in our sky. Click a dot to read it.'),
formula:'M_V = V − 5 log(d/10 pc) ,  T ≈ 4600[1/(0.92(B−V)+1.7) + 1/(0.92(B−V)+0.62)] ,  L_V/L☉ = 10^{0.4(4.83−M_V)}',icon:'M4 4v16h16M7 7l2 2M10 10l3 3M14 14l3 3M15 7h2',
params:[PL('set','نمونه','Sample',[['near','همسایه‌های خورشید','Solar neighbourhood'],['bright','ستاره‌های پرنور آسمان','Stars bright in our sky']],'near'),PR('dmax','بیشینه‌ی فاصله (پارسک)','Distance limit (pc)',5,25,1,25),PR('vmax','کم‌نورترین قدر ظاهری V','Faintest apparent V',1.5,4.5,.5,4.5),PL('star','ستاره‌ی نشان‌شده','Marked star',SNAMES,'sun')],
init(S,C){const T=C.T;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(HRD.length*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(HRD.length*3),3));
 S.pts=new T.Points(g,new T.PointsMaterial({size:.11,vertexColors:true}));S.pts.frustumCulled=false;C.g.add(S.pts);
 const ax=makeLine(C,3,'#555d85');ax.set(0,-5.2,5.3,0);ax.set(1,-5.2,-5.3,0);ax.set(2,6.2,-5.3,0);ax.flush();
 for(const bv of[0,.5,1,1.5,2])addLabel(C,String(bv),'#aab4e0',.42).position.set(HX(bv),-5.75,0);for(const M of[-5,0,5,10,15])addLabel(C,String(M),'#aab4e0',.42).position.set(-5.8,HY(M),0);
 addLabel(C,'B−V','#ffffff',.5).position.set(6.9,-5.3,0);addLabel(C,'M_V','#ffffff',.5).position.set(-5.2,5.8,0);
 S.mark=new T.Mesh(new T.TorusGeometry(.28,.04,8,32),new T.MeshBasicMaterial({color:'#ffffff'}));S.mark.raycast=()=>{};C.g.add(S.mark);S.picked=null;this.build(S)},
build(S){const st=stats(S.p),pos=S.pts.geometry.attributes.position,col=S.pts.geometry.attributes.color,hue=EXPS.find(e=>e.id==='stars').tools.hue,c=new CTX.T.Color(),c2=new CTX.T.Color();S.st=st;
 st.s.forEach((s,i)=>{pos.setXYZ(i,HX(s[0]),HY(s[1]),0);const h=hue(teff(s[0]));c.set(h[0]).lerp(c2.set(h[1]),h[2]);col.setXYZ(i,c.r,c.g,c.b)});pos.needsUpdate=col.needsUpdate=true;S.pts.geometry.setDrawRange(0,st.n);S.pts.geometry.computeBoundingSphere();this.mk(S)},
cur(S){return S.picked||starOf(S.p.star)},mk(S){const s=this.cur(S);S.mark.position.set(HX(s[0]),HY(s[1]),.05)},
update(S,dt,t){S.mark.scale.setScalar(1+.15*Math.sin(t*3))},
onParam(S){S.picked=null;this.build(S)},pick(S,hit){if(hit.object===S.pts&&hit.index<S.st.n){S.picked=S.st.s[hit.index];this.mk(S)}},
chart(S){const h=new Array(25).fill(0);for(const s of S.st.s)h[clamp(Math.floor(s[1]+8),0,24)]++;const pts=[];h.forEach((n,i)=>pts.push([i-8,n],[i-7,n]));
 return{x:'M_V',y:L(tag('شمار ستاره','Number of stars')),y0:0,lines:[{name:tag('پراکندگی قدر مطلق نمونه','Absolute magnitudes in the sample'),color:'#ffcc55',pts}]}},
read(S){const st=S.st,s=this.cur(S),name=S.picked?L(tag('نقطه‌ی کلیک‌شده','Clicked dot')):L(tag(...SNAMES.find(q=>q[0]===S.p.star).slice(1))),Lv=lumV(s[1]);
 return[[tag('شمار ستاره‌ها','Stars shown'),fmt(st.n,0)],[tag('میانه‌ی M_V','Median M_V'),fmt(st.med,2)],[tag('کم‌نورتر از خورشید','Fainter than the Sun'),fmt(st.faint*100,0)+' %'],[tag('ستاره‌ی نشان‌شده','Marked star'),name],['B−V',fmt(s[0],2)],['M_V',fmt(s[1],2)],[tag('دمای تقریبی (K)','Approximate temperature (K)'),fmt(teff(s[0]),0)],[tag('درخشندگی باند V (L☉)','V-band luminosity (L☉)'),Lv<.01?Lv.toExponential(1):fmt(Lv,Lv<10?2:0)],[tag('فاصله (پارسک)','Distance (pc)'),s[2]?fmt(s[2],1):'—']]},
energy:()=>.2});

Object.assign(GUIDE,{
orbel:G(1,'i را صفر کنید؛ کدام زاویه‌ها ناپدید می‌شوند و چرا؟','فقط Ω را بچرخانید؛ فاصله و تندی عوض می‌شوند؟','Set i to zero; which angles vanish, and why?','Turn only Ω; do the distance and speed change?'),
hr:G(1,'نمونه را به «پرنور آسمان» ببرید؛ کوتوله‌های سرخ کجا رفتند؟','ستاره‌ی ۴۰ نهر B را نشان کنید؛ داغ است، پس چرا کم‌نور است؟','Switch to the bright-sky sample; where did the red dwarfs go?','Mark 40 Eri B; it is hot, so why is it faint?')});
globalThis.astro3&&Object.assign(globalThis.astro3,{coe2rv,rv2coe,period,preset,nuFromM,rot,teff,lumV,sample,stats,starOf,MU,AU,JPL});
}
