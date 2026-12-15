/* ================= geometric optics & acid–base ================= */
{
const seg=(l,a,b)=>{l.set(0,a[0],a[1],a[2]||0);l.set(1,b[0],b[1],b[2]||0);l.flush()};
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
/* Snell + unpolarised Fresnel reflectance; t2 is null under total internal reflection */
const snell=(n1,n2,t1)=>{const s=n1/n2*Math.sin(t1);if(s>1)return{t2:null,R:1};const t2=Math.asin(s),a=Math.cos(t1),b=Math.cos(t2),rs=(n1*a-n2*b)/(n1*a+n2*b),rp=(n1*b-n2*a)/(n1*b+n2*a);return{t2,R:(rs*rs+rp*rp)/2}};
EXPS.push({id:'refraction',subj:'phys',lvl:0,glow:.5,floorY:-7,cam:{p:[0,0,17],t:[0,0,0]},
name:tag('بازتاب و شکست نور','Reflection & Refraction'),tag:tag('قانون اسنل و بازتاب کلی','Snell’s law & total internal reflection'),
desc:tag('پرتو از محیط بالا (n₁) به محیط پایین (n₂) می‌رسد. پرتو زرد فرودی، سفید بازتابی و سبز شکسته است. n₁ را بیشتر از n₂ بگذارید و زاویه را زیاد کنید.','A ray goes from the upper medium (n₁) into the lower one (n₂). Yellow is incident, white reflected, green refracted. Set n₁ above n₂ and raise the angle.'),
formula:'n₁ sin θ₁ = n₂ sin θ₂ ,  sin θc = n₂/n₁',icon:'M3 12h18M5 4l7 8 7-8M12 12l4 8',
params:[PR('t','زاویه‌ی تابش θ₁ (درجه)','Incidence θ₁ (deg)',0,89,1,45),PR('n1','ضریب شکست n₁','Index n₁',1,2.42,.01,1),PR('n2','ضریب شکست n₂','Index n₂',1,2.42,.01,1.5),PB('go','جابه‌جایی دو محیط','Swap the media','primary',true)],
init(S,C){const T=C.T,box=(y)=>{const m=new T.Mesh(new T.BoxGeometry(16,6,.2),new T.MeshBasicMaterial({color:'#38c8ff',transparent:true,depthWrite:false}));m.position.set(0,y,-.3);C.g.add(m);return m};
 S.up=box(3);S.dn=box(-3);const nl=makeLine(C,2,'#8a93b8');seg(nl,[0,-5],[0,5]);const h=makeLine(C,2,'#ffffff');seg(h,[-8,0],[8,0]);
 S.in=makeLine(C,2,'#ffc247');S.rf=makeLine(C,2,'#ffffff');S.tr=makeLine(C,2,'#3fe0a0');S.ph=Array.from({length:6},()=>makeBall(C,'#ffc247',.11,2));S.s=0;this.draw(S)},
draw(S){const{n1,n2}=S.p,t=rad(S.p.t),q=snell(n1,n2,t),R=6;S.q=q;seg(S.in,[-R*Math.sin(t),R*Math.cos(t)],[0,0]);seg(S.rf,[0,0],[R*Math.sin(t),R*Math.cos(t)]);S.rf.l.material.transparent=true;S.rf.l.material.opacity=.2+.8*q.R;
 S.tr.l.visible=q.t2!=null;if(q.t2!=null)seg(S.tr,[0,0],[R*Math.sin(q.t2),-R*Math.cos(q.t2)]);S.up.material.opacity=(n1-1)*.16+.03;S.dn.material.opacity=(n2-1)*.16+.03},
update(S,dt){S.s=(S.s+dt*.5)%1;const t=rad(S.p.t),R=6;S.ph.forEach((m,i)=>{const u=(S.s+i/6)%1*2-1,a=u<0?t:(S.q.t2??t),dir=u<0?-1:1,up=u<0||S.q.t2==null;m.position.set(dir*Math.abs(u)*R*Math.sin(a),(up?1:-1)*Math.abs(u)*R*Math.cos(a),0)})},
onParam(S){this.draw(S)},
chart(S){const{n1,n2}=S.p,pts=[];for(let a=0;a<=89;a++){const q=snell(n1,n2,rad(a));if(q.t2!=null)pts.push([a,deg(q.t2)])}const q=snell(n1,n2,rad(S.p.t));return{x:'θ₁',y:'θ₂',y0:0,lines:[{name:tag('θ₂ بر حسب θ₁','θ₂ against θ₁'),color:'#3fe0a0',pts},{color:'#ffc247',dots:true,pts:q.t2==null?[]:[[S.p.t,deg(q.t2)],[S.p.t+1,deg(q.t2)]]}]}},
pick(S,h,C){const{x,y}=h.point;if(y<=0)return;S.p.t=Math.round(clamp(deg(Math.atan2(Math.abs(x),y)),0,89));buildParams();this.draw(S);C.api.note(Math.round(S.p.t/13),tag('زاویه','Angle'))},
primary(S,C){[S.p.n1,S.p.n2]=[S.p.n2,S.p.n1];buildParams();this.draw(S);C.api.note(4,tag('محیط‌ها جابه‌جا شدند','Media swapped'))},
read(S){const{n1,n2,t}=S.p,q=snell(n1,n2,rad(t));return[['θ₁',t+'°'],['θ₂',q.t2==null?L(tag('بازتاب کلی','Total reflection')):fmt(deg(q.t2),1)+'°'],[tag('زاویه‌ی حد','Critical angle'),n1>n2?fmt(deg(Math.asin(n2/n1)),1)+'°':'—'],[tag('سهم بازتاب','Reflected share'),fmt(q.R*100,1)+' %']]},
energy:()=>.3});

/* thin lens: a ray hitting the lens at height y leaves with slope (slope_in − y/f) */
const rayOut=(y,h,dob,f)=>(y-h)/dob-y/f;
EXPS.push({id:'lens',subj:'phys',lvl:1,glow:.4,floorY:-7,cam:{p:[0,0,18],t:[0,0,0]},
name:tag('عدسی نازک','Thin Lens'),tag:tag('تصویر حقیقی و مجازی','Real and virtual images'),
desc:tag('پیکان سبز جسم و پیکان زرد تصویر است. سه پرتو از نوک جسم می‌گذرند. وقتی تصویر مجازی است، امتداد پرتوها کم‌رنگ کشیده می‌شود.','Green arrow: object. Yellow arrow: image. Three rays leave the tip of the object; for a virtual image their back-extensions are drawn faintly.'),
formula:'1/f = 1/dₒ + 1/dᵢ ,  m = −dᵢ/dₒ',icon:'M12 3c4 5 4 13 0 18-4-5-4-13 0-18zM2 12h20',
params:[PL('kind','عدسی','Lens',[['conv','همگرا','Converging'],['div','واگرا','Diverging']],'conv'),PR('f','فاصله‌ی کانونی |f| (cm)','Focal length |f| (cm)',1,4,.1,2.5),PR('d','فاصله‌ی جسم dₒ (cm)','Object distance dₒ (cm)',.5,8,.1,5),PR('h','بلندی جسم (cm)','Object height (cm)',.5,2.5,.1,1.5),PB('go','جسم روی 2f','Object at 2f','primary',true)],
init(S,C){const T=C.T,ax=makeLine(C,2,'#5b6bb5');seg(ax,[-9,0],[9,0]);const lens=new T.Mesh(new T.SphereGeometry(1,32,20),new T.MeshStandardMaterial({color:'#38c8ff',transparent:true,opacity:.28,depthWrite:false}));lens.scale.set(.28,4,.6);lens.raycast=()=>{};C.g.add(lens);S.lens=lens;
 S.F=[makeBall(C,'#ff5ecf',.14),makeBall(C,'#ff5ecf',.14)];S.ray=['#ff9f43','#38c8ff','#ff5ecf'].map(c=>({a:makeLine(C,3,c),b:makeLine(C,2,c)}));S.ray.forEach(r=>{r.b.l.material.transparent=true;r.b.l.material.opacity=.3});
 const arrow=c=>{const a=new T.ArrowHelper(new T.Vector3(0,1,0),new T.Vector3(),1,c,.45,.35);C.g.add(a);return a};S.obj=arrow('#3fe0a0');S.img=arrow('#ffc247');S.V=new T.Vector3();this.draw(S)},
solve(p){const f=p.kind==='div'?-p.f:p.f,inv=1/f-1/p.d,di=Math.abs(inv)<1e-6?Infinity:1/inv;return{f,di,m:-di/p.d}},
arrow(S,a,x,h){a.visible=isFinite(h)&&Math.abs(h)>.02&&Math.abs(x)<30;if(!a.visible)return;a.position.set(x,0,0);a.setDirection(S.V.set(0,Math.sign(h),0));a.setLength(Math.abs(h),Math.min(.45,Math.abs(h)*.4),.3)},
draw(S){const{d,h}=S.p,{f,di,m}=this.solve(S.p);S.F[0].position.set(-Math.abs(f),0,0);S.F[1].position.set(Math.abs(f),0,0);S.lens.scale.x=S.p.kind==='div'?.12:.28;
 this.arrow(S,S.obj,-d,h);this.arrow(S,S.img,di,m*h);
 [h,0,Math.abs(d-f)<.05?NaN:-h*f/(d-f)].forEach((y,i)=>{const r=S.ray[i],ok=isFinite(y)&&Math.abs(y)<4;r.a.l.visible=ok;r.b.l.visible=ok&&di<0;if(!ok)return;const s=rayOut(y,h,d,f);r.a.set(0,-d,h,0);r.a.set(1,0,y,0);r.a.set(2,9,y+9*s,0);r.a.flush();if(di<0){const x=Math.max(di,-9);seg(r.b,[0,y],[x,y+x*s])}})},
update(){},onParam(S){this.draw(S)},
chart(S){const{f}=this.solve(S.p),pts=[],far=[];for(let d=.5;d<=8;d+=.05){const i=1/(1/f-1/d);if(Math.abs(i)<15)(f>0&&d<f?far:pts).push([d,i])}return{x:'dₒ',y:'dᵢ',lines:[{name:tag('فاصله‌ی تصویر','Image distance'),color:'#ffc247',pts},{color:'#ffc247',pts:far}]}},
pick(S,h,C){const x=h.point.x;if(x>=-.5)return;S.p.d=+clamp(-x,.5,8).toFixed(1);buildParams();this.draw(S);C.api.note(Math.round(S.p.d),tag('جسم جابه‌جا شد','Object moved'))},
primary(S,C){S.p.d=Math.min(8,2*S.p.f);buildParams();this.draw(S);C.api.note(4,tag('جسم روی 2f','Object at 2f'))},
read(S){const{di,m}=this.solve(S.p),fin=isFinite(di);return[['dᵢ (cm)',fin?fmt(di,2):'∞'],[tag('بزرگ‌نمایی m','Magnification m'),fin?fmt(m,2):'∞'],[tag('نوع تصویر','Image'),!fin?L(tag('در بی‌نهایت','At infinity')):L(di>0?tag('حقیقی، وارونه','Real, inverted'):tag('مجازی، مستقیم','Virtual, upright'))],[tag('توان عدسی (D)','Power (D)'),fmt(100/this.solve(S.p).f,1)]]},
energy:()=>.25});

/* ---- titration: 25 mL of 0.1 M acid with 0.1 M NaOH; solve charge balance for pH ---- */
const ACID={strong:{n:'HCl',Ka:1e7},acetic:{n:'CH₃COOH',Ka:1.75e-5},weak:{n:'HCN',Ka:6.2e-10}};
const pH=(Ka,V)=>{const Ca=2.5/(25+V),Na=.1*V/(25+V);let lo=-1,hi=15;for(let i=0;i<60;i++){const m=(lo+hi)/2,H=10**-m;if(H+Na-1e-14/H-Ca*Ka/(Ka+H)>0)lo=m;else hi=m}return(lo+hi)/2};
const IND={php:{fa:'فنول‌فتالئین',en:'Phenolphthalein',a:8.2,b:10,c:['#dfe8ff','#ff3fa0']},btb:{fa:'برموتیمول آبی',en:'Bromothymol blue',a:6,b:7.6,c:['#ffd43b','#2f6bff']},mo:{fa:'متیل نارنجی',en:'Methyl orange',a:3.1,b:4.4,c:['#ff3b30','#ffd43b']}};
EXPS.push({id:'titration',subj:'chem',lvl:0,glow:.15,floorY:-5,cam:{p:[0,3,16],t:[0,0,0]},
name:tag('تیتراسیون اسید و باز','Acid–Base Titration'),tag:tag('منحنی pH و شناساگر','pH curve & indicators'),
desc:tag('۲۵ میلی‌لیتر اسید ۰٫۱ مولار با NaOH ۰٫۱ مولار تیتر می‌شود. رنگ محلول رنگ شناساگر است. دکمه‌ی اصلی شیر بورت را باز و بسته می‌کند.','25 mL of 0.1 M acid is titrated with 0.1 M NaOH. The liquid takes the indicator colour. The main button opens and closes the burette.'),
formula:'[H⁺] + [Na⁺] = [OH⁻] + [A⁻] ,  pH = pKa + log([A⁻]/[HA])',icon:'M11 3h2v9h-2zM12 12v2M8 16h8l2 5H6z',
params:[PL('acid','اسید','Acid',[['strong','قوی (HCl)','Strong (HCl)'],['acetic','استیک اسید','Acetic acid'],['weak','بسیار ضعیف (HCN)','Very weak (HCN)']],'acetic'),PL('ind','شناساگر','Indicator',Object.entries(IND).map(([k,v])=>[k,v.fa,v.en]),'php'),PR('V','حجم NaOH (mL)','NaOH volume (mL)',0,50,.1,0),PB('go','شیر بورت: باز / بسته','Burette: open / close','primary',true)],
init(S,C){const T=C.T,glass=()=>new T.MeshStandardMaterial({color:'#aab4dd',transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}),cyl=(r1,r2,h,y,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,36,1,m.transparent&&m.opacity<.5),m);o.position.y=y;C.g.add(o);return o};
 cyl(1,2.6,4,-2,glass());cyl(.9,.9,1.4,.7,glass());cyl(.35,.35,4,4.2,glass());
 S.liq=cyl(1,1,1,-3,new T.MeshStandardMaterial({color:'#dfe8ff',roughness:.3,emissive:'#000000',emissiveIntensity:.25}));S.bur=cyl(.3,.3,1,4,new T.MeshStandardMaterial({color:'#6b8cff'}));S.drop=makeBall(C,'#6b8cff',.14);S.open=false;S.s=0;this.draw(S)},
draw(S){const V=S.p.V,v=pH(ACID[S.p.acid].Ka,V),I=IND[S.p.ind],u=clamp((v-I.a)/(I.b-I.a),0,1),H=1+V/50*1.4,y0=-4,r=y=>2.6-(y-y0)/4*1.6;S.pH=v;
 S.liq.geometry.dispose();S.liq.geometry=new S.T.CylinderGeometry(r(y0+H)*.96,r(y0)*.96,H,36);S.liq.position.y=y0+H/2;S.liq.material.color.set(I.c[0]).lerp(new S.T.Color(I.c[1]),u);S.liq.material.emissive.copy(S.liq.material.color);
 const h=Math.max(.02,(50-V)/50*3.8);S.bur.scale.y=h;S.bur.position.y=2.3+h/2},
update(S,dt){if(S.open&&dt){S.p.V=Math.min(50,+(S.p.V+dt*3).toFixed(3));if(S.p.V>=50){S.open=false}this.draw(S);S.s=(S.s+dt*2.5)%1}S.drop.visible=S.open;S.drop.position.y=2.1-S.s*3.5},
onParam(S){this.draw(S)},
chart(S){const Ka=ACID[S.p.acid].Ka,I=IND[S.p.ind],line=v=>[[0,v],[50,v]];return{x:'mL',y:'pH',y0:0,lines:[{name:tag('منحنی تیتراسیون','Titration curve'),color:'#38c8ff',pts:Array.from({length:251},(_,i)=>[i/5,pH(Ka,i/5)])},{name:tag('بازه‌ی شناساگر','Indicator range'),color:'#ff5ecf',pts:line(I.a)},{color:'#ff5ecf',pts:line(I.b)},{color:'#ffc247',dots:true,pts:[[S.p.V,S.pH],[S.p.V+.4,S.pH]]}]}},
pick(S,h,C){this.primary(S,C)},
primary(S,C){if(S.p.V>=50){S.p.V=0;this.draw(S)}S.open=!S.open;if(!S.open)buildParams();C.api.note(S.open?5:2,S.open?tag('شیر باز','Open'):tag('شیر بسته','Closed'))},
read(S){const Ka=ACID[S.p.acid].Ka;return[['pH',fmt(S.pH,2)],[tag('حجم NaOH','NaOH added'),fmt(S.p.V,1)+' mL'],[tag('pH در هم‌ارزی (25mL)','pH at equivalence (25 mL)'),fmt(pH(Ka,25),2)],['pKa',Ka>1?L(tag('اسید قوی','strong')):fmt(-Math.log10(Ka),2)]]},
energy:S=>clamp(S.pH/16,.1,.8),tools:{ACID}});
{const d=EXPS[EXPS.length-1],i=d.init;d.init=function(S,C){S.T=C.T;i.call(this,S,C)}}
Object.assign(GUIDE,{
refraction:G(1,'n₁=1.5 و n₂=1 بگذارید و زاویه‌ی حد را پیدا کنید.','الماس (n=2.42) چرا این‌قدر می‌درخشد؟','Set n₁=1.5, n₂=1 and find the critical angle.','Why does diamond (n=2.42) sparkle so much?'),
lens:G(1,'جسم را از بیرون 2f تا درون f جابه‌جا کنید و تصویر را دنبال کنید.','با عدسی واگرا آیا تصویر حقیقی می‌سازید؟','Move the object from beyond 2f to inside f and follow the image.','Can a diverging lens make a real image here?'),
titration:G(1,'برای استیک اسید در 12.5 mL، pH را با pKa مقایسه کنید.','کدام شناساگر برای HCN بد است؟ چرا؟','For acetic acid at 12.5 mL compare pH with pKa.','Which indicator fails for HCN, and why?')});
}
EXPS.sort((a,b)=>a.lvl-b.lvl);
