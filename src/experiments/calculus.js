/* ================= calculus & linear algebra ================= */
{
const FN={sin:{n:'sin x',f:Math.sin,d:Math.cos,F:x=>-Math.cos(x)},sq:{n:'x²/4',f:x=>x*x/4,d:x=>x/2,F:x=>x**3/12},cub:{n:'x³/8 − x',f:x=>x**3/8-x,d:x=>3*x*x/8-1,F:x=>x**4/32-x*x/2},exp:{n:'e^(x/2)',f:x=>Math.exp(x/2),d:x=>Math.exp(x/2)/2,F:x=>2*Math.exp(x/2)}};
const fnParam=()=>PL('fn','تابع','Function',Object.entries(FN).map(([k,v])=>[k,v.n,v.n]),'sin',true);
const S_=1.5; /* world units per math unit */
function graph(C,f,a=-4,b=4){const axis=makeLine(C,5,'#5b6bb5');[[a,0],[b,0],[0,0],[0,3.5],[0,-3.5]].forEach(([x,y],i)=>axis.set(i,x*S_,y*S_,0));axis.flush();
 const l=makeLine(C,241,'#38c8ff');for(let i=0;i<=240;i++){const x=a+(b-a)*i/240;l.set(i,x*S_,clamp(f(x),-5,5)*S_,0)}l.flush();return l}

EXPS.push({id:'derivative',subj:'math',lvl:0,glow:.3,floorY:-7,cam:{p:[0,1,17],t:[0,0,0]},
name:tag('مشتق و خط مماس','Derivative & Tangent'),tag:tag('وتر چگونه مماس می‌شود','How a secant becomes a tangent'),
desc:tag('خط نارنجی وتری است که از x و x+h می‌گذرد. h را کوچک کنید تا روی مماس سبز بخوابد. با کلیک، x را جابه‌جا کنید.','The orange secant passes through x and x+h. Shrink h until it lies on the green tangent. Click to move x.'),
formula:'f′(x) = lim (f(x+h) − f(x)) / h , h → 0',icon:'M3 20c4 0 5-12 9-12s5 8 9 8M5 14l14-10',
params:[fnParam(),PR('x','نقطه x','Point x',-3.5,3.5,.05,1),PR('h','گام h','Step h',.01,2,.01,1.2),PB('go','h → 0','h → 0','primary',true)],
init(S,C){S.f=FN[S.p.fn];graph(C,S.f.f);S.sec=makeLine(C,2,'#ff9f43');S.tan=makeLine(C,2,'#3fe0a0');S.P=makeBall(C,'#ffffff',.18);S.Q=makeBall(C,'#ff9f43',.16);S.anim=false;this.draw(S)},
slope(S){const{x,h}=S.p;return(S.f.f(x+h)-S.f.f(x))/h},
draw(S){const{x,h}=S.p,f=S.f.f,set=(l,m)=>{for(const[i,dx]of[[0,-2],[1,2]])l.set(i,(x+dx)*S_,(f(x)+m*dx)*S_,0);l.flush()};set(S.sec,this.slope(S));set(S.tan,S.f.d(x));S.P.position.set(x*S_,f(x)*S_,0);S.Q.position.set((x+h)*S_,f(x+h)*S_,0)},
update(S,dt){if(!S.anim||!dt)return;S.p.h=Math.max(.01,S.p.h*Math.pow(.25,dt));if(S.p.h<=.01){S.anim=false;buildParams()}this.draw(S)},
onParam(S){S.anim=false;this.draw(S)},
chart:S=>({x:'x',lines:[{name:tag('f′(x) دقیق','Exact f′(x)'),color:'#3fe0a0',pts:Array.from({length:81},(_,i)=>{const x=-4+i/10;return[x,clamp(S.f.d(x),-6,6)]})},{name:tag('شیب وتر','Secant slope'),color:'#ff9f43',pts:Array.from({length:81},(_,i)=>{const x=-4+i/10;return[x,clamp((S.f.f(x+S.p.h)-S.f.f(x))/S.p.h,-6,6)]})}]}),
pick(S,h,C){S.p.x=+clamp(h.point.x/S_,-3.5,3.5).toFixed(2);buildParams();this.draw(S);C.api.note(clamp(Math.round(S.f.d(S.p.x)+4),0,7),tag('شیب','Slope'))},
primary(S,C){S.p.h=2;S.anim=true;C.api.note(4,tag('h به صفر می‌رود','h goes to zero'))},
read(S){const m=this.slope(S),d=S.f.d(S.p.x);return[['x , h',fmt(S.p.x,2)+' , '+fmt(S.p.h,2)],[tag('شیب وتر','Secant slope'),fmt(m,3)],['f′(x)',fmt(d,3)],[tag('خطا','Error'),fmt(Math.abs(m-d),3)]]},
energy:()=>.3});

/* signed area by rectangles / trapezia */
const riemann=(f,a,b,n,rule)=>{const w=(b-a)/n;let s=0;for(let i=0;i<n;i++){const x=a+i*w;s+=rule==='left'?f(x):rule==='right'?f(x+w):rule==='mid'?f(x+w/2):(f(x)+f(x+w))/2}return s*w};
EXPS.push({id:'riemann',subj:'math',lvl:0,glow:.2,floorY:-7,cam:{p:[0,1,17],t:[0,0,0]},
name:tag('انتگرال ریمان','Riemann Integral'),tag:tag('مساحت با مستطیل‌ها','Area from rectangles'),
desc:tag('مساحت علامت‌دار زیر نمودار از a تا b با n تکه تقریب زده می‌شود. سبز بالای محور و سرخ زیر آن است.','The signed area from a to b is approximated by n slices: green above the axis, red below.'),
formula:'∫ₐᵇ f(x) dx = lim Σ f(xᵢ*)·Δx',icon:'M3 20h18M5 20v-7h4v7M9 20V8h4v12M13 20v-9h4v9M17 20V6h3v14',
params:[fnParam(),PL('rule','قاعده','Rule',[['left','چپ','Left'],['right','راست','Right'],['mid','میانی','Midpoint'],['trap','ذوزنقه','Trapezoid']],'left'),PR('n','شمار تکه‌ها n','Slices n',1,100,1,8),PR('a','کران a','Bound a',-4,0,.1,-1),PR('b','کران b','Bound b',.5,4,.1,3),PB('go','n دو برابر','Double n','primary',true)],
init(S,C){S.f=FN[S.p.fn];graph(C,S.f.f);S.g=new C.T.Group();C.g.add(S.g);S.T3=C.T;
 S.mp=new C.T.MeshBasicMaterial({color:'#3fe0a0',transparent:true,opacity:.45,side:C.T.DoubleSide,depthWrite:false});S.mn=S.mp.clone();S.mn.color.set('#ff5d73');this.draw(S)},
draw(S){const T=S.T3,{a,b,n,rule}=S.p,f=S.f.f,w=(b-a)/n;S.g.children.forEach(m=>m.geometry.dispose());S.g.clear();
 for(let i=0;i<n;i++){const x=a+i*w,l=rule==='right'?f(x+w):rule==='mid'?f(x+w/2):f(x),r=rule==='trap'?f(x+w):l,sh=new T.Shape();sh.moveTo(x*S_,0);sh.lineTo(x*S_,l*S_);sh.lineTo((x+w*.96)*S_,r*S_);sh.lineTo((x+w*.96)*S_,0);
  const m=new T.Mesh(new T.ShapeGeometry(sh),(l+r)>=0?S.mp:S.mn);S.g.add(m)}},
update(){},onParam(S){this.draw(S)},
exact:S=>S.f.F(S.p.b)-S.f.F(S.p.a),
approx:S=>riemann(S.f.f,S.p.a,S.p.b,S.p.n,S.p.rule),
approx:S=>riemann(S.f.f,S.p.a,S.p.b,S.p.n,S.p.rule),
chart(S){const{a,b,rule}=S.p,I=this.exact(S),pts=Array.from({length:50},(_,i)=>[2*i+2,Math.abs(riemann(S.f.f,a,b,2*i+2,rule)-I)]);return{x:'n',y0:0,lines:[{name:tag('قدرمطلق خطا','Absolute error'),color:'#ffc247',pts}]}},
pick(S,h,C){C.api.note(clamp(Math.round(S.p.n/14),0,7),tag('مساحت','Area'))},
primary(S,C){S.p.n=S.p.n>=100?1:Math.min(100,S.p.n*2);buildParams();this.draw(S);C.api.note(clamp(Math.round(Math.log2(S.p.n)),0,7),tag('n = '+S.p.n,'n = '+S.p.n))},
read(S){const{a,b,n,rule}=S.p,s=riemann(S.f.f,a,b,n,rule),I=this.exact(S);return[[tag('تقریب','Approximation'),fmt(s,4)],[tag('مقدار دقیق','Exact value'),fmt(I,4)],[tag('خطا','Error'),fmt(Math.abs(s-I),4)],['n , Δx',n+' , '+fmt((b-a)/n,3)]]},
energy:()=>.3});

/* real eigen-decomposition of [[a,b],[c,d]] */
const eig=(a,b,c,d)=>{const tr=a+d,det=a*d-b*c,D=tr*tr/4-det;if(D<-1e-9)return{tr,det,val:null,re:tr/2,im:Math.sqrt(-D),vec:[]};const s=Math.sqrt(Math.max(0,D)),val=[tr/2+s,tr/2-s];
 const vec=val.map(l=>{let v=Math.abs(b)>1e-9?[b,l-a]:Math.abs(c)>1e-9?[l-d,c]:Math.abs(l-a)<1e-9?[1,0]:[0,1];const n=Math.hypot(...v);return[v[0]/n,v[1]/n]});
 if(s<1e-9&&Math.abs(b)<1e-9&&Math.abs(c)<1e-9)vec[1]=[0,1];return{tr,det,val,vec}};
const PRE={shear:[1,1,0,1],rot:[0,-1,1,0],scale:[2,0,0,.5],sym:[2,1,1,2],refl:[1,0,0,-1],proj:[1,0,0,0]};
EXPS.push({id:'matrix',subj:'math',lvl:1,glow:.35,floorY:-2,cam:{p:[0,15,7],t:[0,0,0]},
name:tag('ماتریس به‌عنوان تبدیل','Matrix as a Transformation'),tag:tag('دترمینان و بردار ویژه','Determinant & eigenvectors'),
desc:tag('ماتریس 2×2 کل صفحه را جابه‌جا می‌کند. پیکان سرخ و سبز تصویر î و ĵ (ستون‌های ماتریس) و مساحت زرد دترمینان است. خط‌های بنفش راستای بردارهای ویژه‌اند.','A 2×2 matrix moves the whole plane. Red and green arrows are the images of î and ĵ (its columns), the yellow area is the determinant, violet lines are eigenvector directions.'),
formula:'x′ = A·x ,  det A = ad − bc ,  A·v = λ·v',icon:'M7 4H4v16h3M17 4h3v16h-3M9 9h.01M15 9h.01M9 15h.01M15 15h.01',
params:[PL('pre','نمونه','Preset',[['shear','برش','Shear'],['rot','دوران ۹۰°','Rotate 90°'],['scale','کشیدگی','Scaling'],['sym','متقارن','Symmetric'],['refl','بازتاب','Reflection'],['proj','تصویر','Projection']],'shear',true),PR('a','a',"a",-2,2,.1,1),PR('b','b','b',-2,2,.1,1),PR('c','c','c',-2,2,.1,0),PR('d','d','d',-2,2,.1,1),PB('go','از همانی تا A','Animate from identity','primary',true)],
U:1.6,
init(S,C){const T=C.T;if((S.p.last||'shear')!==S.p.pre){[S.p.a,S.p.b,S.p.c,S.p.d]=PRE[S.p.pre];S.p.last=S.p.pre;saveParams(this);setTimeout(buildParams)}S.k=0;
 S.grid=[];for(let i=-4;i<=4;i++)for(const dir of[0,1]){const l=makeLine(C,2,i?'#38c8ff':'#ffffff');S.grid.push({l,i,dir})}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(18),3));S.sq=new T.Mesh(g,new T.MeshBasicMaterial({color:'#ffc247',transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false}));S.sq.frustumCulled=false;C.g.add(S.sq);
 S.ar=['#ff5d73','#3fe0a0'].map(c=>{const a=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(0,.08,0),1,c,.5,.35);C.g.add(a);return a});S.ev=[makeLine(C,2,'#b06bff'),makeLine(C,2,'#ff5ecf')];S.V=new T.Vector3();this.draw(S)},
M(S){const k=S.k<1?S.k*S.k*(3-2*S.k):1,{a,b,c,d}=S.p;return[1+(a-1)*k,b*k,c*k,1+(d-1)*k]},
draw(S){const[a,b,c,d]=this.M(S),U=this.U,P=(x,y,h=0)=>[(a*x+b*y)*U,h,-(c*x+d*y)*U];
 for(const{l,i,dir}of S.grid){l.set(0,...(dir?P(i,-4):P(-4,i)));l.set(1,...(dir?P(i,4):P(4,i)));l.flush()}
 S.sq.geometry.attributes.position.array.set([P(0,0,.03),P(1,0,.03),P(1,1,.03),P(0,0,.03),P(1,1,.03),P(0,1,.03)].flat());S.sq.geometry.attributes.position.needsUpdate=true;
 [[a,c],[b,d]].forEach(([x,y],i)=>{const n=Math.hypot(x,y);S.ar[i].visible=n>.02;if(n>.02){S.ar[i].setDirection(S.V.set(x/n,0,-y/n));S.ar[i].setLength(n*U,.45,.3)}});
 const e=eig(S.p.a,S.p.b,S.p.c,S.p.d);S.ev.forEach((l,i)=>{const v=e.vec[i];l.l.visible=!!v;if(v){l.set(0,-v[0]*9,.12,v[1]*9);l.set(1,v[0]*9,.12,-v[1]*9);l.flush()}})},
update(S,dt){if(S.k<1){S.k=Math.min(1,S.k+dt/2.5);this.draw(S)}},
onParam(S,k){if(k!=='pre')S.k=1;this.draw(S)},
pick(S,h,C){this.primary(S,C)},primary(S,C){S.k=0;C.api.note(3,tag('از ماتریس همانی','From the identity'))},
read(S){const{a,b,c,d}=S.p,e=eig(a,b,c,d);return[['A',`[${a} ${b} ; ${c} ${d}]`],['det A',fmt(e.det,2)],['tr A',fmt(e.tr,2)],['λ',e.val?e.val.map(v=>fmt(v,2)).join(' , '):fmt(e.re,2)+' ± '+fmt(e.im,2)+' i']]},
energy:()=>.3,tools:{eig}});
Object.assign(GUIDE,{
derivative:G(1,'برای x²/4 در x=2 شیب وتر را با h=1 و h=0.1 بخوانید.','برای sin x جایی را پیدا کنید که f′ صفر است.','For x²/4 at x=2 compare the secant slope for h=1 and h=0.1.','For sin x find where f′ is zero.'),
riemann:G(1,'n را دو برابر کنید و خطای قاعده‌ی چپ و میانی را مقایسه کنید.','کران‌ها را طوری بگذارید که انتگرال sin صفر شود.','Double n and compare the error of the left and midpoint rules.','Choose bounds so the integral of sin is zero.'),
matrix:G(1,'در «تصویر» دترمینان چند است و چه بر سر مساحت می‌آید؟','چرا دوران ۹۰ درجه بردار ویژه‌ی حقیقی ندارد؟','For the projection, what is det and what happens to area?','Why has the 90° rotation no real eigenvector?')});
}
EXPS.sort((a,b)=>a.lvl-b.lvl);
