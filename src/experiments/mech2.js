/* ================= collisions, incline, rotation ================= */
{
const G0=9.81,rad=d=>d*Math.PI/180;
const collide=(m1,m2,v1,v2,e)=>{const M=m1+m2,P=m1*v1+m2*v2;return[(P+m2*e*(v2-v1))/M,(P+m1*e*(v1-v2))/M]};
const incline=(th,ms,mk,m)=>{const t=rad(th),N=m*G0*Math.cos(t),drive=m*G0*Math.sin(t),slides=Math.tan(t)>ms,f=slides?Math.min(mk,ms)*N:drive;return{N,f,slides,a:slides?(drive-f)/m:0}};
const SHAPE={ring:{fa:'حلقه',en:'Ring',c:1},disk:{fa:'دیسک توپر',en:'Solid disk',c:.5},rod:{fa:'میله',en:'Rod',c:1/3},sphere:{fa:'کره‌ی توپر',en:'Solid sphere',c:.4}};
/* I = c·M·R²  (rod: length 2R about its centre) */
const inertia=(sh,M,R)=>SHAPE[sh].c*M*R*R;
const box=(C,c,o=1)=>{const T=C.T,m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.22,transparent:o<1,opacity:o}));C.g.add(m);return m};
const arrow=(C,c)=>{const a=new C.T.ArrowHelper(new C.T.Vector3(1,0,0),new C.T.Vector3(),1,c,.4,.3);C.g.add(a);return a};
const aim=(a,V,o,dx,dy,len)=>{a.visible=len>.05;if(!a.visible)return;a.position.set(o[0],o[1],o[2]||0);a.setDirection(V.set(dx,dy,0).normalize());a.setLength(len,Math.min(.4,len*.35),.28)};

EXPS.push({id:'collision',subj:'phys',lvl:0,glow:.3,floorY:-3,cam:{p:[0,5,15],t:[0,0,0]},
name:tag('برخورد و تکانه','Collisions & Momentum'),tag:tag('پایستگی تکانه و ضریب جهندگی','Momentum conservation & restitution'),
desc:tag('دو ارابه روی ریل بی‌اصطکاک برخورد می‌کنند. ضریب جهندگی e=1 برخورد کشسان و e=0 چسبیدن کامل است. پیکان‌ها سرعت‌اند.','Two carts collide on a frictionless track. e=1 is elastic and e=0 makes them stick. Arrows show velocity.'),
formula:'m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′ ,  e = (v₂′−v₁′)/(v₁−v₂)',icon:'M3 9h6v6H3zM15 9h6v6h-6zM9 12h6',
params:[PR('m1','جرم ۱ (kg)','Mass 1 (kg)',.5,5,.5,1),PR('m2','جرم ۲ (kg)','Mass 2 (kg)',.5,5,.5,2),PR('v1','سرعت ۱ (m/s)','Velocity 1 (m/s)',0,5,.5,3),PR('v2','سرعت ۲ (m/s)','Velocity 2 (m/s)',-5,0,.5,0),PR('e','ضریب جهندگی e','Restitution e',0,1,.05,1),PB('go','از نو','Restart','primary',true)],
init(S,C){S.V=new C.T.Vector3();const rail=box(C,'#3b4578');rail.scale.set(18,.15,1.2);rail.position.y=-.75;S.a=box(C,'#ff9f43');S.b=box(C,'#38c8ff');S.va=arrow(C,'#ffd43b');S.vb=arrow(C,'#ffffff');this.reset(S)},
reset(S){S.x1=-5;S.x2=1;S.u1=S.p.v1;S.u2=S.p.v2;S.hit=false;S.t=0;S.wait=0;S.hist=[];this.place(S)},
w:m=>.8+m*.22,
place(S){[[S.a,S.va,S.x1,S.p.m1,S.u1],[S.b,S.vb,S.x2,S.p.m2,S.u2]].forEach(([m,a,x,mass,u])=>{const w=this.w(mass);m.scale.set(w,w*.8,1);m.position.set(x,-.67+w*.4,0);aim(a,S.V,[x,-.4+w*.8,0],Math.sign(u)||1,0,Math.abs(u)*.55)})},
update(S,dt,t,C){S.t+=dt;S.x1+=S.u1*dt;S.x2+=S.u2*dt;const gap=(this.w(S.p.m1)+this.w(S.p.m2))/2;
 if(S.x2-S.x1<=gap&&S.u1>S.u2){[S.u1,S.u2]=collide(S.p.m1,S.p.m2,S.u1,S.u2,S.p.e);S.x1=S.x2-gap;S.hit=true;C&&C.api.note(3,tag('برخورد','Collision'))}
 else if(S.hit&&S.x2-S.x1<gap)S.x1=S.x2-gap;
 if(Math.max(Math.abs(S.x1),Math.abs(S.x2))>9||S.t>12){S.wait+=dt;S.u1=S.u1;if(S.wait>.4)return this.reset(S)}this.place(S)},
onParam(S){this.reset(S)},
sample(S){S.hist.push([S.t,S.u1,S.u2]);if(S.hist.length>100)S.hist.shift()},
chart(S){return{x:'t (s)',y:'v (m/s)',lines:[{name:tag('ارابه‌ی ۱','Cart 1'),color:'#ff9f43',pts:S.hist.map(h=>[h[0],h[1]])},{name:tag('ارابه‌ی ۲','Cart 2'),color:'#38c8ff',pts:S.hist.map(h=>[h[0],h[2]])}]}},
pick(){},primary(S){this.reset(S)},
read(S){const{m1,m2,v1,v2}=S.p,K=(a,b)=>(m1*a*a+m2*b*b)/2;return[[tag('تکانه‌ی اولیه (kg·m/s)','Initial momentum'),fmt(m1*v1+m2*v2,2)],[tag('تکانه‌ی کنونی','Momentum now'),fmt(m1*S.u1+m2*S.u2,2)],['v₁ (m/s)',fmt(S.u1,2)],['v₂ (m/s)',fmt(S.u2,2)],[tag('انرژی جنبشی (J)','Kinetic energy (J)'),fmt(K(S.u1,S.u2),2)],[tag('انرژی اولیه (J)','Initial energy (J)'),fmt(K(v1,v2),2)]]},
energy:S=>clamp((Math.abs(S.u1)+Math.abs(S.u2))/10,.1,.8)});

const LEN=10;
EXPS.push({id:'incline',subj:'phys',lvl:0,glow:.25,floorY:-5,cam:{p:[0,0,19],t:[0,-2.5,0]},
name:tag('سطح شیب‌دار و نیوتن','Inclined Plane'),tag:tag('نیروها و اصطکاک','Forces & friction'),
desc:tag('سفید: وزن، سبز: نیروی عمودی سطح، صورتی: اصطکاک. زاویه را آرام زیاد کنید تا جعبه راه بیفتد.','White: weight, green: normal force, pink: friction. Raise the angle slowly until the block starts to slide.'),
formula:'a = g(sin θ − μk cos θ) ,  tan θc = μs',icon:'M3 19h18L21 7zM9 13l4-2 2 3-4 2z',
params:[PR('th','زاویه‌ی سطح θ (درجه)','Angle θ (deg)',0,60,1,30),PR('ms','اصطکاک ایستایی μs','Static friction μs',0,1,.05,.5),PR('mk','اصطکاک جنبشی μk','Kinetic friction μk',0,1,.05,.3),PR('m','جرم (kg)','Mass (kg)',.5,5,.5,2),PB('go','رها کردن دوباره','Release again','primary',true)],
init(S,C){S.V=new C.T.Vector3();S.ramp=box(C,'#3b4578');S.blk=box(C,'#ff9f43');S.W=arrow(C,'#ffffff');S.N=arrow(C,'#3fe0a0');S.F=arrow(C,'#ff5ecf');this.reset(S)},
reset(S){S.s=0;S.v=0;S.t=0;S.wait=0;S.hist=[];this.place(S)},
place(S){const t=rad(S.p.th),c=Math.cos(t),s=Math.sin(t),r=incline(S.p.th,S.p.ms,S.p.mk,S.p.m);S.ramp.scale.set(LEN+1.4,.25,1.8);S.ramp.rotation.z=t;S.ramp.position.set(.125*s,-.125*c,0);
 const q=LEN/2-S.s,x=q*c-.55*s,y=q*s+.55*c;S.blk.rotation.z=t;S.blk.scale.set(1.3,1.1,1.1);S.blk.position.set(x,y,0);
 const k=2.6/(S.p.m*G0),o=[x,y,.7];aim(S.W,S.V,o,0,-1,2.6);aim(S.N,S.V,o,-s,c,r.N*k);aim(S.F,S.V,o,c,s,r.f*k)},
update(S,dt){const r=incline(S.p.th,S.p.ms,S.p.mk,S.p.m);if(!r.slides){this.place(S);return}
 if(S.s>=LEN){S.wait+=dt;if(S.wait>.8)this.reset(S);return}S.t+=dt;S.v=Math.max(0,S.v+r.a*dt);S.s=Math.min(LEN,S.s+S.v*dt);this.place(S)},
onParam(S){this.reset(S)},
sample(S){if(S.s<LEN){S.hist.push([S.t,S.v]);if(S.hist.length>100)S.hist.shift()}},
chart(S){return{x:'t (s)',y:'v (m/s)',y0:0,lines:[{name:tag('تندی جعبه','Block speed'),color:'#ff9f43',pts:S.hist}]}},
pick(){},primary(S){this.reset(S)},
read(S){const r=incline(S.p.th,S.p.ms,S.p.mk,S.p.m);return[[tag('وضعیت','State'),L(r.slides?tag('لغزان','Sliding'):tag('ساکن','At rest'))],['a (m/s²)',fmt(r.a,2)],['N (N)',fmt(r.N,1)],[tag('اصطکاک (N)','Friction (N)'),fmt(r.f,1)],['v (m/s)',fmt(S.v,2)],[tag('زاویه‌ی آستانه','Critical angle'),fmt(Math.atan(S.p.ms)*180/Math.PI,1)+'°']]},
energy:S=>clamp(S.v/10,.1,.8)});

EXPS.push({id:'torque',subj:'phys',lvl:1,glow:.1,floorY:-5,cam:{p:[0,3,13],t:[0,0,0]},
name:tag('گشتاور و دوران','Torque & Rotation'),tag:tag('لختی دورانی و تکانه‌ی زاویه‌ای','Moment of inertia & angular momentum'),
desc:tag('نیروی مماسی F در فاصله‌ی r از محور وارد می‌شود. شکل جسم لختی دورانی را تعیین می‌کند. با قطع نیرو، چرخش بدون اصطکاک ادامه می‌یابد.','A tangential force F acts at distance r from the axis. The shape sets the moment of inertia. Remove the force and it keeps spinning, with no friction.'),
formula:'τ = rF = Iα ,  L = Iω ,  K = ½Iω²',icon:'M12 4a8 8 0 1 0 8 8M20 6v6h-6M12 12h.1',
params:[PL('shape','جسم','Body',Object.entries(SHAPE).map(([k,v])=>[k,v.fa,v.en]),'disk'),PR('M','جرم (kg)','Mass (kg)',1,10,.5,4),PR('R','شعاع (m)','Radius (m)',.2,1,.05,.5),PR('F','نیرو (N)','Force (N)',0,20,.5,4),PR('rr','جای نیرو r/R','Force position r/R',0,1,.05,1),PB('go','قطع / وصل نیرو','Force off / on','primary',true)],
init(S,C){const T=C.T;S.V=new T.Vector3();S.rot=new T.Group();C.g.add(S.rot);const axle=box(C,'#8a93b8');axle.scale.set(.18,.18,2.6);S.A=arrow(C,'#ffd43b');S.pt=makeBall(C,'#ffffff',.14,1.5);S.on=true;S.th=0;S.w=0;S.t=0;S.hist=[];this.build(S,C.T);this.place(S)},
build(S,T){S.rot.children.forEach(o=>{o.geometry.dispose();o.material.dispose()});S.rot.clear();const R=3,add=(g,c,o=1)=>{const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.18,transparent:o<1,opacity:o}));S.rot.add(m);return m},sh=S.p.shape;
 if(sh==='ring')add(new T.TorusGeometry(R,.22,16,80),'#38c8ff');else if(sh==='disk')add(new T.CylinderGeometry(R,R,.4,64),'#1d5f8a',.85).rotation.x=Math.PI/2;else if(sh==='sphere')add(new T.SphereGeometry(R,32,20),'#1d5f8a',.55);else add(new T.BoxGeometry(2*R,.4,.4),'#38c8ff');
 for(const e of sh==='rod'?[1]:[1,-1]){const s=add(new T.BoxGeometry(R*.92,.12,.12),'#ff9f43');s.position.set(e*R*.46,0,sh==='sphere'?R+.02:.28)}S.kind=sh},
place(S){const r=3*S.p.rr,z=S.p.shape==='sphere'?3.1:.4;S.rot.rotation.z=S.th;S.pt.position.set(r,0,z);aim(S.A,S.V,[r,0,z],0,1,S.on?S.p.F*.16:0)},
acc(S){return S.on?S.p.F*S.p.rr*S.p.R/inertia(S.p.shape,S.p.M,S.p.R):0},
/* force stays at the same place in the lab while the body turns under it */
update(S,dt){const a=this.acc(S);S.t+=dt;S.w+=a*dt;S.th+=S.w*dt;if(S.w>25){S.on=false}this.place(S)},
onParam(S,k){if(k==='shape'){S.kind!==S.p.shape&&this.build(S,S.T)}if(k==='shape'||k==='M'||k==='R'){S.w=0;S.t=0;S.hist=[];S.on=true}this.place(S)},
sample(S){S.hist.push([S.t,S.w]);if(S.hist.length>100)S.hist.shift()},
chart(S){return{x:'t (s)',y:'ω (rad/s)',y0:0,lines:[{name:tag('سرعت زاویه‌ای','Angular velocity'),color:'#ffd43b',pts:S.hist}]}},
pick(){},
primary(S,C){if(!S.on&&S.w>25){S.w=0;S.t=0;S.hist=[]}S.on=!S.on;this.place(S);C.api.note(S.on?5:2,S.on?tag('نیرو وصل','Force on'):tag('نیرو قطع','Force off'))},
read(S){const I=inertia(S.p.shape,S.p.M,S.p.R);return[['τ (N·m)',fmt(S.on?S.p.F*S.p.rr*S.p.R:0,2)],['I (kg·m²)',fmt(I,3)],['α (rad/s²)',fmt(this.acc(S),2)],['ω (rad/s)',fmt(S.w,2)],['L (kg·m²/s)',fmt(I*S.w,2)],['K (J)',fmt(I*S.w*S.w/2,1)]]},
energy:S=>clamp(S.w/25,.1,.8),tools:{inertia,SHAPE}});
{const d=EXPS[EXPS.length-1],i=d.init;d.init=function(S,C){S.T=C.T;i.call(this,S,C)}}
Object.assign(GUIDE,{
collision:G(1,'جرم‌ها را برابر و e=1 بگذارید؛ سرعت‌ها چه می‌شوند؟','e=0 را امتحان کنید؛ تکانه و انرژی را جدا مقایسه کنید.','With equal masses and e=1, what happens to the velocities?','Try e=0 and compare momentum and energy separately.'),
incline:G(1,'کم‌ترین زاویه‌ای را پیدا کنید که جعبه راه می‌افتد.','جرم را تغییر دهید؛ چرا شتاب عوض نمی‌شود؟','Find the smallest angle at which the block slides.','Change the mass; why does the acceleration stay the same?'),
torque:G(1,'با جرم و شعاع یکسان، حلقه و دیسک را مقایسه کنید.','نیرو را نزدیک محور ببرید.','Compare a ring and a disk of equal mass and radius.','Move the force close to the axis.')});
}
EXPS.sort((a,b)=>a.lvl-b.lvl);
