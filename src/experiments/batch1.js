/* ================= batch 1: eight new experiments ================= */
const tag=(fa,en)=>({fa,en});
/* shared scalar-field surface: every field experiment looks and clicks the same way */
function makeField(C,n,size=16){const T=C.T,g=new T.PlaneGeometry(size,size,n-1,n-1);g.rotateX(-Math.PI/2);g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*n*3),3));
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.2,side:T.DoubleSide}));m.frustumCulled=false;C.g.add(m);
 const a=new T.Color(),stops=['#10163a','#2f4bb5','#38c8ff','#ffc247','#fff3d6'].map(c=>new T.Color(c));
 return{n,size,mesh:m,paint(fn){const p=g.attributes.position.array,c=g.attributes.color.array;for(let i=0;i<n*n;i++){const[h,v]=fn(i),k=clamp(v,0,.999)*(stops.length-1),j=Math.floor(k);a.lerpColors(stops[j],stops[j+1],k-j);p[i*3+1]=h;c[i*3]=a.r;c[i*3+1]=a.g;c[i*3+2]=a.b}
   g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()},
  cell(pt){return[clamp(Math.round((pt.x/size+.5)*(n-1)),0,n-1),clamp(Math.round((pt.z/size+.5)*(n-1)),0,n-1)]}}}
function makeLine(C,n,color){const T=C.T,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));const l=new T.Line(g,new T.LineBasicMaterial({color}));l.frustumCulled=false;l.raycast=()=>{};C.g.add(l);
 return{l,set(i,x,y,z){const a=g.attributes.position.array;a[i*3]=x;a[i*3+1]=y;a[i*3+2]=z},flush(m=n){g.setDrawRange(0,m);g.attributes.position.needsUpdate=true}}}
function makeBall(C,color,r,glow=1){const T=C.T,m=new T.Mesh(C.api.geo.sph,new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:glow*.45,roughness:.35}));m.scale.setScalar(r);C.g.add(m);return m}

/* ---- math: heat equation ---- */
EXPS.push({id:'heat',glow:0.5,subj:'math',lvl:1,floorY:-2,cam:{p:[12,13,14],t:[0,0,0]},
name:tag('معادله‌ی گرما','Heat Equation'),tag:tag('پخش، تعادل و شرط مرزی','Diffusion, equilibrium & boundaries'),
desc:tag('دما روی یک صفحه‌ی مربعی پخش می‌شود. مرز عایق گرما را نگه می‌دارد و مرز سرد آن را می‌مکد. روی صفحه کلیک کنید تا گرما بگذارید.','Temperature diffuses over a square plate. Insulated edges keep the heat, cold edges drain it. Click to add heat.'),
formula:'∂u/∂t = D·∇²u',icon:'M4 20c2-8 4-14 8-14s6 6 8 14M2 20h20',
params:[PR('D','ضریب پخش D','Diffusivity D',.2,4,.1,1.5),PL('bc','مرز','Boundary',[['ins','عایق','Insulated'],['cold','سرد (صفر)','Cold (zero)']],'ins'),PB('go','سه لکه‌ی داغ','Three hot spots','primary',true)],
init(S,C){const n=64;S.n=n;S.u=new Float64Array(n*n);S.v=new Float64Array(n*n);S.t=0;S.f=makeField(C,n);S.total=series();S.peak=series();this.spots(S);this.paint(S)},
add(S,cx,cy){const n=S.n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=(x-cx)**2+(y-cy)**2;if(d<120)S.u[y*n+x]=Math.min(1,S.u[y*n+x]+Math.exp(-d/18))}},
spots(S){for(let i=0;i<3;i++)this.add(S,rnd(10,S.n-10),rnd(10,S.n-10))},
paint(S){S.f.paint(i=>[S.u[i]*5,S.u[i]*1.3])},
update(S,dt,t,C){if(!dt)return;const n=S.n,steps=4,ins=S.p.bc==='ins',r=Math.min(.24,S.p.D*dt*12/steps);S.t+=dt;
 for(let s=0;s<steps;s++){const u=S.u,v=S.v;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,c=u[i],e=ins?c:0;
   v[i]=c+r*((x?u[i-1]:e)+(x<n-1?u[i+1]:e)+(y?u[i-n]:e)+(y<n-1?u[i+n]:e)-4*c)}S.u=v;S.v=u}
 this.paint(S)},
sample(S){let q=0,m=0;for(const v of S.u){q+=v;if(v>m)m=v}S.q=q;S.m=m;S.total.add(S.t,q/(S.q0||(S.q0=q||1)));S.peak.add(S.t,m)},
chart:S=>({x:'t',y0:0,lines:[{name:tag('گرمای کل (نسبی)','Total heat (relative)'),color:'#38c8ff',pts:S.total.pts},{name:tag('بیشینه‌ی دما','Peak temperature'),color:'#ffc247',pts:S.peak.pts}]}),
pick(S,h,C){const[x,y]=S.f.cell(h.point);this.add(S,x,y);S.q0=0;this.paint(S);C.api.note(6,tag('گرما','Heat'))},
primary(S,C){this.spots(S);S.q0=0;this.paint(S);C.api.chord([0,4],tag('لکه‌های داغ','Hot spots'))},
read:S=>[[tag('زمان','Time'),fmt(S.t,1)],[tag('بیشینه‌ی دما','Peak'),fmt(S.m??1,3)],[tag('گرمای کل','Total heat'),fmt(S.q||0,1)],[tag('مرز','Boundary'),L(S.p.bc==='ins'?tag('عایق','Insulated'):tag('سرد','Cold'))]],
energy:S=>clamp(S.m||.5,.1,.8)});

/* ---- math: logistic map ---- */
EXPS.push({id:'logistic',subj:'math',lvl:2,floorY:-5.5,cam:{p:[0,1,17],t:[0,0,0]},
name:tag('دوشاخگی و آشوب','Bifurcation & Chaos'),tag:tag('نگاشت لجستیک و نمای لیاپونوف','Logistic map & Lyapunov exponent'),
desc:tag('x → r·x·(1−x). با بزرگ شدن r نقطه‌ی پایدار به ۲، ۴ و ۸ شاخه و سپس آشوب می‌رسد. خط عمودی r فعلی است و دکمه‌ی اصلی مدار آن را می‌نوازد.','x → r·x·(1−x). As r grows the fixed point splits into 2, 4, 8 and then chaos. The vertical line marks r; the main button plays its orbit.'),
formula:'xₙ₊₁ = r·xₙ(1−xₙ) ,  λ = ⟨ln|r(1−2xₙ)|⟩',icon:'M3 12h6l5-5h4M9 12l5 5h4M14 7l4-3M14 17l4 3',
params:[PR('r','پارامتر r','Parameter r',2.5,4,.001,3.2),PB('go','نواختن مدار','Play the orbit','primary',true)],
X:r=>(r-3.25)*13,Y:x=>(x-.5)*9,
init(S,C){const T=C.T,pos=[],col=[],c=new T.Color();for(let i=0;i<700;i++){const r=2.5+1.5*i/699;let x=.5;for(let k=0;k<300;k++)x=r*x*(1-x);for(let k=0;k<90;k++){x=r*x*(1-x);pos.push(this.X(r),this.Y(x),0);c.setHSL(.75-x*.35,.8,.62);col.push(c.r,c.g,c.b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 C.g.add(new T.Points(g,new T.PointsMaterial({size:.055,vertexColors:true})));S.cur=makeLine(C,2,'#ffc247');S.dot=makeBall(C,'#ffc247',.16);S.k=0;S.acc=0;S.x=.5;this.orbit(S)},
orbit(S){const r=S.p.r;let x=.5;for(let k=0;k<1000;k++)x=r*x*(1-x);let ly=0,y=x;for(let k=0;k<2000;k++){y=r*y*(1-y);ly+=Math.log(Math.abs(r*(1-2*y))+1e-12)}S.ly=ly/2000;
 const seq=[];for(let k=0;k<64;k++){seq.push(x);x=r*x*(1-x)}S.seq=seq;S.per=0;for(let p=1;p<=32;p++)if(Math.abs(seq[p]-seq[0])<1e-5&&Math.abs(seq[p+1]-seq[1])<1e-5){S.per=p;break}
 S.cur.set(0,this.X(r),-4.6,0);S.cur.set(1,this.X(r),4.6,0);S.cur.flush()},
update(S,dt){S.acc+=dt;if(S.acc>.18){S.acc=0;S.k=(S.k+1)%64}S.dot.position.set(this.X(S.p.r),this.Y(S.seq[S.k]),.05)},
onParam(S){this.orbit(S)},
chart:S=>({x:'n',y:'xₙ',y0:0,lines:[{color:'#ff5ecf',pts:S.seq.slice(0,40).map((v,i)=>[i,v])}]}),
pick(S,h,C){S.p.r=+clamp(h.point.x/13+3.25,2.5,4).toFixed(3);this.orbit(S);buildParams();this.primary(S,C)},
primary(S,C){const d=S.seq.slice(0,8).map(v=>Math.round(v*7));C.api.chord(d,tag('مدار r='+S.p.r,'Orbit r='+S.p.r),{gap:.17,vol:.25,dur:.5})},
read:S=>[['r',fmt(S.p.r,3)],[tag('دوره','Period'),S.per||L(tag('آشوب/بلند','chaos/long'))],['λ',fmt(S.ly,3)],[tag('رفتار','Regime'),L(S.ly>0?tag('آشوبناک','Chaotic'):tag('منظم','Regular'))]],
energy:S=>clamp(.3+S.ly,.1,.8)});

/* ---- physics: Kepler ---- */
EXPS.push({id:'kepler',subj:'phys',lvl:0,floorY:-2.5,cam:{p:[0,15,13],t:[0,0,0]},
name:tag('قوانین کپلر','Kepler’s Laws'),tag:tag('بیضی، مساحت‌های برابر و دوره','Ellipse, equal areas & period'),
desc:tag('سیاره روی بیضی می‌چرخد و خورشید در کانون است. قطاع رنگی مساحتی است که در ۱۰٪ دوره جاروب می‌شود: نزدیک خورشید پهن، دور از آن باریک، ولی هم‌مساحت.','A planet on an ellipse with the Sun at a focus. The wedge is the area swept in 10% of a period: wide near the Sun, thin far away, always equal.'),
formula:'M = E − e·sinE ,  T² = a³ (yr, AU) ,  v² = 4π²(2/r − 1/a)',icon:'M12 6c6 0 10 3 10 6s-4 6-10 6-10-3-10-6 4-6 10-6zM8 12h.01',
params:[PR('a','نیم‌قطر بزرگ a (AU)','Semi-major axis a (AU)',.6,1.8,.05,1),PR('e','خروج از مرکز e','Eccentricity e',0,.85,.01,.5),PR('spd','سال در ۶ ثانیه ×','Speed ×',.25,3,.05,1),PB('go','پرش به حضیض','Jump to perihelion','primary',true)],
K:4,
pos(S,M){const e=S.p.e,a=S.p.a;let E=e>.6?Math.PI:M;for(let i=0;i<10;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));return[a*(Math.cos(E)-e),a*Math.sqrt(1-e*e)*Math.sin(E)]},
init(S,C){const T=C.T;S.M=0;S.T=0;makeBall(C,'#ffc247',.55,2.4);const li=new T.PointLight('#ffd58a',60,40,2);C.g.add(li);S.orb=makeLine(C,241,'#38c8ff');S.planet=makeBall(C,'#6b8cff',.28);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(30*9),3));S.wedge=new T.Mesh(g,new T.MeshBasicMaterial({color:'#ff5ecf',transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}));S.wedge.frustumCulled=false;C.g.add(S.wedge);
 S.r=series();S.v=series();this.shape(S);this.update(S,0)},
shape(S){for(let i=0;i<=240;i++){const[x,z]=this.pos(S,i/240*TAU);S.orb.set(i,x*this.K,0,-z*this.K)}S.orb.flush();S.r.pts=[];S.v.pts=[];S.T=0;S.M=0},
update(S,dt){const per=Math.pow(S.p.a,1.5),d=dt*S.p.spd/6;S.T+=d;S.M=(S.M+d/per*TAU)%TAU;const K=this.K,[x,z]=this.pos(S,S.M);S.planet.position.set(x*K,0,-z*K);S.rv=Math.hypot(x,z);S.vv=TAU*Math.sqrt(2/S.rv-1/S.p.a);
 const a=S.wedge.geometry.attributes.position.array;for(let i=0;i<30;i++){const[x1,z1]=this.pos(S,S.M-TAU*.1*i/30),[x2,z2]=this.pos(S,S.M-TAU*.1*(i+1)/30);a.set([0,0,0,x1*K,0,-z1*K,x2*K,0,-z2*K],i*9)}S.wedge.geometry.attributes.position.needsUpdate=true},
sample(S){S.r.add(S.T,S.rv);S.v.add(S.T,S.vv/TAU)},
onParam(S,k){if(k!=='spd')this.shape(S)},
chart:S=>({x:'yr',y0:0,lines:[{name:tag('فاصله r (AU)','Distance r (AU)'),color:'#38c8ff',pts:S.r.pts},{name:tag('تندی v/2π','Speed v/2π'),color:'#ffc247',pts:S.v.pts}]}),
pick(S,h,C){this.primary(S,C)},primary(S,C){S.M=0;this.update(S,0);C.api.note(7,tag('حضیض','Perihelion'))},
read:S=>[[tag('دوره T','Period T'),fmt(Math.pow(S.p.a,1.5),2)+' yr'],['r',fmt(S.rv,2)+' AU'],['v',fmt(S.vv,2)+' AU/yr'],[tag('آهنگ مساحت','Areal rate'),fmt(Math.PI*S.p.a**2*Math.sqrt(1-S.p.e**2)/Math.pow(S.p.a,1.5),2)+' AU²/yr']],
energy:S=>clamp(S.vv/15,.1,.9)});

/* ---- physics: double slit ---- */
EXPS.push({id:'slit',glow:0.08,subj:'phys',lvl:1,floorY:-2.5,cam:{p:[0,14,15],t:[0,0,0]},
name:tag('تداخل دو شکاف','Double-Slit Interference'),tag:tag('اختلاف راه، فریز روشن و تاریک','Path difference & fringes'),
desc:tag('دو چشمه‌ی هم‌فاز موج می‌فرستند. خط طلایی شدت میانگین روی پرده را نشان می‌دهد. فاصله‌ی شکاف d و طول‌موج λ را تغییر دهید.','Two in-phase sources emit waves. The gold line is the mean intensity on the screen. Change slit separation d and wavelength λ.'),
formula:'Δr = r₂ − r₁ = mλ (bright) ,  Δy ≈ λL/d',icon:'M5 3v6M5 11v2M5 15v6M9 12c3-6 7-6 11-8M9 12c3 6 7 6 11 8M9 12h11',
params:[PR('d','فاصله‌ی شکاف‌ها d','Slit separation d',1,6,.1,3),PR('lam','طول‌موج λ','Wavelength λ',.6,2,.05,1),PB('go','صدای دو منبع','Sound the two sources','primary',true)],
init(S,C){S.t=0;S.f=makeField(C,110);S.scr=makeLine(C,160,'#ffc247');for(let i=0;i<2;i++)(S.src||(S.src=[])).push(makeBall(C,'#ff5ecf',.22,2));S.src=S.src.slice(-2);this.screen(S);this.update(S,0)},
amp(S,x,z){const k=TAU/S.p.lam,d=S.p.d/2,r1=Math.hypot(x+d,z+7),r2=Math.hypot(x-d,z+7);return[r1,r2,k]},
screen(S){S.I=[];for(let i=0;i<160;i++){const x=-8+16*i/159,[r1,r2,k]=this.amp(S,x,7),a=1/Math.sqrt(r1),b=1/Math.sqrt(r2),I=(a*a+b*b+2*a*b*Math.cos(k*(r2-r1)))*14/4;S.I.push([x,I]);S.scr.set(i,x,.2+I*3,7)}S.scr.flush();S.src[0].position.set(-S.p.d/2,0,-7);S.src[1].position.set(S.p.d/2,0,-7)},
update(S,dt){S.t+=dt;const n=S.f.n,w=S.t*5;S.f.paint(i=>{const x=-8+16*(i%n)/(n-1),z=-8+16*Math.floor(i/n)/(n-1),[r1,r2,k]=this.amp(S,x,z),u=Math.cos(k*r1-w)/Math.sqrt(r1+1)+Math.cos(k*r2-w)/Math.sqrt(r2+1);return[u*.8,.4+u*.55]})},
onParam(S){this.screen(S)},
chart:S=>({x:'x',y:'I',y0:0,lines:[{color:'#ffc247',pts:S.I}]}),
pick(S,h,C){const[r1,r2]=this.amp(S,h.point.x,h.point.z),m=(r2-r1)/S.p.lam,br=Math.cos(TAU*m)>0;C.api.note(br?7:0,tag(`Δr = ${fmt(m,2)} λ`,`Δr = ${fmt(m,2)} λ`))},
primary(S,C){C.api.chord([0,0],tag('دو منبع هم‌فاز','Two coherent sources'),{gap:.02})},
read:S=>[['d',fmt(S.p.d,1)],['λ',fmt(S.p.lam,2)],['λL/d',fmt(S.p.lam*14/S.p.d,2)],['d/λ',fmt(S.p.d/S.p.lam,1)]],
energy:()=>.35});

/* ---- physics: tunneling (Crank–Nicolson) ---- */
EXPS.push({id:'tunnel',subj:'phys',lvl:3,floorY:-4,cam:{p:[0,6,19],t:[0,1,0]},
name:tag('تونل‌زنی کوانتومی','Quantum Tunneling'),tag:tag('بسته‌موج در برابر سد پتانسیل','A wavepacket meets a barrier'),
desc:tag('معادله‌ی شرودینگر وابسته به زمان با روش Crank–Nicolson حل می‌شود. خط آبی |ψ|² و مارپیچ بنفش خود ψ است (Re بالا، Im به عمق). ħ=m=1.','The time-dependent Schrödinger equation solved with Crank–Nicolson. Blue is |ψ|²; the violet helix is ψ itself (Re up, Im in depth). ħ=m=1.'),
formula:'i ∂ψ/∂t = −½ ∂²ψ/∂x² + V(x)ψ',icon:'M2 14c2-8 4-8 6 0s3 4 4 0M13 4h3v16h-3zM18 14c1-2 2-2 4 0',
params:[PR('V','ارتفاع سد V₀','Barrier height V₀',0,5,.1,2.4,true),PR('w','پهنای سد','Barrier width',.2,3,.1,1,true),PR('k','تکانه k₀','Momentum k₀',1,3,.1,2,true),PB('go','پرتاب دوباره','Relaunch','primary',true)],
N:600,L:60,
init(S,C){const T=C.T;S.sc=14/this.L*1.2;S.prob=makeLine(C,this.N,'#38c8ff');S.psi=makeLine(C,this.N,'#b06bff');const axis=makeLine(C,2,'#3a4a8f');axis.set(0,-30*S.sc,0,0);axis.set(1,30*S.sc,0,0);axis.flush();
 const b=new T.Mesh(new T.BoxGeometry(S.p.w*S.sc,Math.max(.02,S.p.V*.8),1.6),new T.MeshStandardMaterial({color:'#ffc247',transparent:true,opacity:.35}));b.position.y=Math.max(.02,S.p.V*.8)/2;C.g.add(b);this.launch(S)},
launch(S){const N=this.N,dx=this.L/(N-1);S.re=new Float64Array(N);S.im=new Float64Array(N);S.V=new Float64Array(N);let n=0;
 for(let i=1;i<N-1;i++){const x=-30+i*dx,g=Math.exp(-((x+10)**2)/(4*2.5**2));S.re[i]=g*Math.cos(S.p.k*x);S.im[i]=g*Math.sin(S.p.k*x);S.V[i]=Math.abs(x)<S.p.w/2?S.p.V:0;n+=g*g*dx}
 n=Math.sqrt(n);for(let i=0;i<N;i++){S.re[i]/=n;S.im[i]/=n}S.t=0;S.PT=series(400);S.PR=series(400);this.draw(S)},
step(S,h){ // (1+iHh/2)ψ' = (1−iHh/2)ψ, Thomas algorithm in complex arithmetic
 const N=this.N,dx=this.L/(N-1),o=-.5/(dx*dx),re=S.re,im=S.im,cr=new Float64Array(N),ci=new Float64Array(N),dr=new Float64Array(N),di=new Float64Array(N),a=h/2*o;
 for(let i=1;i<N-1;i++){const d=h/2*(1/(dx*dx)+S.V[i]);
  let rr=re[i]+d*im[i]+a*(im[i-1]+im[i+1]),ri=im[i]-d*re[i]-a*(re[i-1]+re[i+1]);
  // denominator: (1 + i d) − (i a)·c[i−1]
  const br=1+a*ci[i-1],bi=d-a*cr[i-1],m=br*br+bi*bi;
  cr[i]=(a*bi)/m;ci[i]=(a*br)/m;
  const nr=rr+a*di[i-1],ni=ri-a*dr[i-1];dr[i]=(nr*br+ni*bi)/m;di[i]=(ni*br-nr*bi)/m}
 for(let i=N-2;i>0;i--){re[i]=dr[i]-(cr[i]*re[i+1]-ci[i]*im[i+1]);im[i]=di[i]-(cr[i]*im[i+1]+ci[i]*re[i+1])}},
draw(S){const N=this.N,dx=this.L/(N-1);let L_=0,R=0,M=0;for(let i=0;i<N;i++){const x=-30+i*dx,p=S.re[i]**2+S.im[i]**2;if(x>S.p.w/2)R+=p*dx;else if(x<-S.p.w/2)L_+=p*dx;else M+=p*dx;
  S.prob.set(i,x*S.sc,p*22,0);S.psi.set(i,x*S.sc,S.re[i]*5,S.im[i]*5)}S.prob.flush();S.psi.flush();S.right=R;S.left=L_;S.norm=L_+R+M},
update(S,dt){if(!dt)return;const h=.04,n=Math.max(1,Math.round(dt*120));for(let i=0;i<n;i++)this.step(S,h);S.t+=n*h;this.draw(S);if(S.t>16/S.p.k*1.4+3)this.launch(S)},
sample(S){S.PT.add(S.t,S.right);S.PR.add(S.t,S.left)},
chart:S=>({x:'t',y:'P',y0:0,lines:[{name:tag('گذشته از سد','Past the barrier'),color:'#3fe0a0',pts:S.PT.pts},{name:tag('پشت سد (سمت چپ)','Left of the barrier'),color:'#ff5d73',pts:S.PR.pts}]}),
Tplane(S){const E=S.p.k**2/2,V=S.p.V,w=S.p.w;if(!V)return 1;if(Math.abs(E-V)<1e-6)return 1/(1+V*w*w/2);const q=Math.sqrt(2*Math.abs(V-E)),sh=E<V?Math.sinh(q*w):Math.sin(q*w);return 1/(1+V*V*sh*sh/(4*E*Math.abs(V-E)))},
pick(S,h,C){this.primary(S,C)},primary(S,C){this.launch(S);C.api.note(5,tag('پرتاب بسته‌موج','Wavepacket launched'))},
read(S){return[[tag('انرژی E ≈ k₀²/2','Energy E ≈ k₀²/2'),fmt(S.p.k**2/2,2)],[tag('احتمال گذشته از سد','P past barrier'),fmt(S.right*100,1)+' %'],[tag('T موج تخت (در k₀)','Plane-wave T (at k₀)'),fmt(this.Tplane(S)*100,1)+' %'],[tag('نرم ψ','Norm of ψ'),fmt(S.norm,4)]]},
energy:S=>clamp(.2+S.right,.1,.8)});

/* ---- chemistry: equilibrium ---- */
EXPS.push({id:'equil',glow:0.4,subj:'chem',lvl:0,floorY:-4.5,cam:{p:[10,7,12],t:[0,0,0]},
name:tag('تعادل و لوشاتلیه','Equilibrium & Le Chatelier'),tag:tag('2A ⇌ A₂ ، دما و غلظت','2A ⇌ A₂ under stress'),
desc:tag('دیمر شدن گرماده است. A اضافه کنید یا دما را بالا ببرید و ببینید Q چطور دوباره به K می‌رسد. غلظت‌ها از معادله‌ی سرعت‌اند و ذره‌ها آن‌ها را نمایش می‌دهند.','Dimerisation is exothermic. Add A or raise T and watch Q return to K. Concentrations follow the rate law; particles mirror them.'),
formula:'2A ⇌ A₂ ,  K = [A₂]/[A]² = k_f/k_r ,  ln K = −ΔH/RT + c',icon:'M4 9h15l-4-4M20 15H5l4 4',
params:[PR('T','دما (K)','Temperature (K)',260,360,1,300),PB('go','افزودن A','Add A','primary',true)],
K:T=>2*Math.exp(57000/8.314*(1/T-1/300)/4),
init(S,C){S.A=1;S.B=0;S.t=0;S.a=series(300);S.b=series(300);S.mono=[];S.dim=[];S.g=C.g;S.T3=C.T;S.geo=C.api.geo.sph;
 S.mA=new C.T.MeshStandardMaterial({color:'#3fe0a0',roughness:.35});S.mB=new C.T.MeshStandardMaterial({color:'#ffc247',roughness:.35});
 const box=new C.T.LineSegments(new C.T.EdgesGeometry(new C.T.BoxGeometry(9,7,9)),new C.T.LineBasicMaterial({color:'#3a4a8f'}));box.raycast=()=>{};C.g.add(box);this.sync(S)},
sync(S){const want=[[S.mono,Math.min(220,Math.round(S.A*60)),false],[S.dim,Math.min(160,Math.round(S.B*60)),true]];
 for(const[list,n,dim]of want){while(list.length<n){const T=S.T3,o=new T.Group();for(const dx of dim?[-.16,.16]:[0]){const m=new T.Mesh(S.geo,dim?S.mB:S.mA);m.scale.setScalar(.2);m.position.x=dx;o.add(m)}
   o.position.set(rnd(-4.3,4.3),rnd(-3.3,3.3),rnd(-4.3,4.3));o.userData.v=new T.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1));S.g.add(o);list.push(o)}
  while(list.length>n)S.g.remove(list.pop())}},
update(S,dt){if(!dt)return;S.t+=dt;const kr=.5,kf=kr*this.K(S.p.T);for(let i=0;i<4;i++){const r=kf*S.A*S.A-kr*S.B;S.A-=2*r*dt/4;S.B+=r*dt/4}this.sync(S);
 const s=Math.sqrt(S.p.T/300)*1.6;for(const o of[...S.mono,...S.dim]){o.position.addScaledVector(o.userData.v,dt*s);for(const[k,m]of[['x',4.3],['y',3.3],['z',4.3]])if(Math.abs(o.position[k])>m){o.position[k]=Math.sign(o.position[k])*m;o.userData.v[k]*=-1}o.rotation.y+=dt}},
sample(S){S.a.add(S.t,S.A);S.b.add(S.t,S.B)},
chart:S=>({x:'t',y:'mol/L',y0:0,lines:[{name:tag('[A]','[A]'),color:'#3fe0a0',pts:S.a.pts},{name:tag('[A₂]','[A₂]'),color:'#ffc247',pts:S.b.pts}]}),
pick(S,h,C){this.primary(S,C)},primary(S,C){if(S.A+2*S.B>4)return toast(L(tag('ظرف پر است؛ بازنشانی کنید.','The vessel is full; reset.')));S.A+=.6;C.api.note(6,tag('A افزوده شد','A added'))},
read(S){const Q=S.B/(S.A*S.A||1e-9),K=this.K(S.p.T);return[['[A] , [A₂]',fmt(S.A,2)+' , '+fmt(S.B,2)],['Q',fmt(Q,2)],['K(T)',fmt(K,2)],[tag('جهت','Shift'),L(Math.abs(Q/K-1)<.02?tag('تعادل','Equilibrium'):Q<K?tag('→ رفت','→ forward'):tag('← برگشت','← reverse'))]]},
energy:S=>clamp((S.p.T-260)/100,.1,.8)});

/* ---- chemistry: enzyme kinetics ---- */
EXPS.push({id:'enzyme',glow:0.15,subj:'chem',lvl:1,floorY:-3.5,cam:{p:[0,6,13],t:[0,0,0]},
name:tag('سینتیک آنزیم','Enzyme Kinetics'),tag:tag('میکائیلیس–منتن و مهارکننده‌ها','Michaelis–Menten & inhibitors'),
desc:tag('هر کره‌ی بزرگ یک آنزیم است و نارنجی یعنی جایگاه فعالش پر است. مهارکننده‌ی رقابتی Km ظاهری را بزرگ می‌کند و غیررقابتی Vmax را کم.','Each large sphere is an enzyme; orange means its active site is occupied. Competitive inhibitors raise the apparent Km, non-competitive ones lower Vmax.'),
formula:'v = Vmax·[S] / (Km + [S]) ,  α = 1 + [I]/Ki',icon:'M12 3a9 9 0 1 0 9 9h-9zM16 4a4 4 0 0 1 4 4',
params:[PR('S','غلظت سوبسترا [S] (mM)','Substrate [S] (mM)',0,20,.2,3),PR('Km','Km (mM)','Km (mM)',.5,8,.1,2),PL('inh','مهارکننده','Inhibitor',[['none','ندارد','None'],['comp','رقابتی','Competitive'],['non','غیررقابتی','Non-competitive']],'none'),PR('I','[I]/Ki','[I]/Ki',0,5,.1,2),PB('go','[S] = Km','Set [S] = Km','primary',true)],
v(S,s,inh=S.p.inh){const a=1+S.p.I;return inh==='comp'?s/(S.p.Km*a+s):inh==='non'?s/(S.p.Km+s)/a:s/(S.p.Km+s)},
init(S,C){S.t=0;S.enz=[];for(let i=0;i<24;i++){const m=makeBall(C,'#4a63b8',.55,.3);m.position.set((i%6-2.5)*2,0,(Math.floor(i/6)-1.5)*2);S.enz.push({m,o:i*.618%1})}
 S.sub=[];for(let i=0;i<120;i++){const m=makeBall(C,'#c8f542',.13,1);m.userData={a:rnd(TAU),r:rnd(2,7),y:rnd(1,3.5),w:rnd(.2,.8)};S.sub.push(m)}},
update(S,dt){S.t+=dt;const p=S.p,occ=p.inh==='comp'?this.v(S,p.S):p.S/(p.Km+p.S),block=p.inh==='non'?1-1/(1+p.I):0;
 for(const e of S.enz){const u=(e.o+S.t*.25)%1,blocked=(e.o*7%1)<block,busy=!blocked&&(u<occ);const c=blocked?'#ff5d73':busy?'#ffc247':'#4a63b8';e.m.material.color.set(c);e.m.material.emissive.set(c)}
 const n=Math.round(p.S*6);S.sub.forEach((m,i)=>{m.visible=i<n;const u=m.userData;u.a+=dt*u.w;m.position.set(Math.cos(u.a)*u.r,u.y+Math.sin(u.a*3)*.3,Math.sin(u.a)*u.r*.7)})},
onParam(){},
chart(S){const c=inh=>Array.from({length:81},(_,i)=>[i/4,this.v(S,i/4,inh)]),s=S.p.S,l=[{name:tag('بدون مهارکننده','No inhibitor'),color:'#3fe0a0',pts:c('none')}];if(S.p.inh!=='none')l.push({name:tag('با مهارکننده','Inhibited'),color:'#ff5d73',pts:c(S.p.inh)});l.push({color:'#ffc247',dots:true,pts:[[s,this.v(S,s)],[s,this.v(S,s)+.012]]});return{x:'[S]',y:'v/Vmax',y0:0,lines:l}},
pick(S,h,C){C.api.note(Math.round(this.v(S,S.p.S)*7),tag('آهنگ واکنش','Reaction rate'))},
primary(S,C){S.p.S=S.p.Km;buildParams();C.api.note(4,tag('نیمه‌ی Vmax (بدون مهار)','Half of Vmax (uninhibited)'))},
read(S){const a=1+S.p.I;return[['v/Vmax',fmt(this.v(S,S.p.S),3)],[tag('Km ظاهری','Apparent Km'),fmt(S.p.Km*(S.p.inh==='comp'?a:1),2)],[tag('Vmax ظاهری','Apparent Vmax'),fmt(S.p.inh==='non'?1/a:1,2)],['[S]/Km',fmt(S.p.S/S.p.Km,2)]]},
energy(S){return .2+S.p.S/40}});

/* ---- chemistry: Gray–Scott ---- */
EXPS.push({id:'grayscott',glow:0.1,subj:'chem',lvl:2,floorY:-2,cam:{p:[0,15,11],t:[0,0,0]},
name:tag('واکنش–انتشار','Reaction–Diffusion'),tag:tag('مدل Gray–Scott و نقش‌های تورینگ','Gray–Scott model & Turing patterns'),
desc:tag('دو ماده واکنش می‌دهند و با سرعت‌های متفاوت پخش می‌شوند. از همین رقابت، لکه و راه‌راه و مرجان پدید می‌آید. کلیک کنید تا بذر تازه بکارید.','Two chemicals react and diffuse at different rates, producing spots, stripes and coral. Click to plant a seed.'),
formula:'∂u/∂t = Dᵤ∇²u − uv² + f(1−u) ,  ∂v/∂t = Dᵥ∇²v + uv² − (f+k)v',icon:'M12 12m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 9h.01M15 10h.01M11 15h.01M16 16h.01M12 7h.01',
params:[PL('pre','الگو','Pattern',[['coral','مرجان','Coral'],['spots','تقسیم لکه','Dividing spots'],['maze','هزارتو','Maze']],'coral',true),PR('spd','سرعت','Speed',1,16,1,8),PB('go','بذرهای تازه','New seeds','primary',true)],
tools:{disc:(f,k)=>1-4*(f+k)**2/f,cover:v=>{let c=0;for(const x of v)if(x>.15)c++;return c/v.length}},
FK:{coral:[.0545,.062],spots:[.0367,.0649],maze:[.029,.057]},
init(S,C){const n=96;S.n=n;S.u=new Float32Array(n*n).fill(1);S.v=new Float32Array(n*n);S.u2=S.u.slice();S.v2=S.v.slice();S.it=0;S.f=makeField(C,n);S.cov=series(300);for(let i=0;i<7;i++)this.seed(S,rnd(n)|0,rnd(n)|0);this.paint(S)},
seed(S,cx,cy){const n=S.n;for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const i=((cy+y+n)%n)*n+(cx+x+n)%n;S.u[i]=.5;S.v[i]=.25+rnd(.1)}},
paint(S){S.f.paint(i=>[S.v[i]*3,S.v[i]*2.4])},
update(S,dt){if(!dt)return;const n=S.n,[f,k]=this.FK[S.p.pre];for(let s=0;s<S.p.spd;s++){const u=S.u,v=S.v,U=S.u2,V=S.v2;
  for(let y=0;y<n;y++){const r=y*n,a=((y+n-1)%n)*n,b=((y+1)%n)*n;for(let x=0;x<n;x++){const i=r+x,l=r+(x?x-1:n-1),q=r+(x<n-1?x+1:0),c=u[i],d=v[i],uvv=c*d*d;
    const lu=.2*(u[l]+u[q]+u[a+x]+u[b+x])+.05*(u[a+l-r]+u[a+q-r]+u[b+l-r]+u[b+q-r])-c,lv=.2*(v[l]+v[q]+v[a+x]+v[b+x])+.05*(v[a+l-r]+v[a+q-r]+v[b+l-r]+v[b+q-r])-d;
    U[i]=c+lu-uvv+f*(1-c);V[i]=d+.5*lv+uvv-(f+k)*d}}
  S.u=U;S.v=V;S.u2=u;S.v2=v;S.it++}this.paint(S)},
sample(S){let c=0;for(const v of S.v)if(v>.15)c++;S.c=c/S.v.length;S.cov.add(S.it,S.c)},
chart:S=>({x:'iter',y0:0,lines:[{name:tag('سهم سطحِ نقش‌دار','Patterned area'),color:'#3fe0a0',pts:S.cov.pts}]}),
pick(S,h,C){const[x,y]=S.f.cell(h.point);this.seed(S,x,y);C.api.note(3,tag('بذر','Seed'))},
primary(S,C){for(let i=0;i<5;i++)this.seed(S,rnd(S.n)|0,rnd(S.n)|0);C.api.chord([0,2,4],tag('بذرهای تازه','New seeds'))},
read(S){const[f,k]=this.FK[S.p.pre];return[['f',f],['k',k],[tag('تکرار','Iterations'),S.it],[tag('سطح نقش‌دار','Patterned'),fmt((S.c||0)*100,1)+' %']]},
energy:S=>.2+(S.c||0)});

/* ---- guides: the same two-line pattern for every experiment (q = quantitative) ---- */
const G=(q,a,b,c,d)=>({q,fa:[a,b],en:[c,d]});
const GUIDE={
wave:G(1,'بسامد ωx و ωy را برابر کنید و تقارن سطح را ببینید.','روی قله کلیک کنید و سپس روی دره؛ نت‌ها را مقایسه کنید.','Make ωx = ωy and look at the symmetry.','Click a crest, then a trough, and compare notes.'),
knot:G(1,'p=2 و q=3 بگذارید (گره‌ی سه‌پر).','سپس q=4: چند حلقه می‌بینید؟ با gcd مقایسه کنید.','Set p=2, q=3 (trefoil).','Then q=4: count the loops and compare with gcd.'),
lorenz:G(1,'در نمودار ببینید فاصله‌ی دوقلوها کی ناگهان بزرگ می‌شود.','ρ را زیر 24 ببرید و اثر آن را دنبال کنید.','Watch in the chart when the twins suddenly separate.','Lower ρ below 24 and follow what happens.'),
calabi:G(0,'α را آرام تغییر دهید تا تصویرهای مختلف را ببینید.','n را از 2 تا 5 بالا ببرید و برگ‌ها را بشمارید.','Change α slowly to see different projections.','Raise n from 2 to 5 and count the patches.'),
logistic:G(1,'r را 3.2، 3.5 و 3.9 بگذارید و مدار را بشنوید.','پنجره‌ی دوره‌ی ۳ را نزدیک r=3.83 پیدا کنید.','Set r = 3.2, 3.5, 3.9 and listen to the orbit.','Find the period-3 window near r = 3.83.'),
heat:G(1,'با مرز عایق، گرمای کل باید ثابت بماند؛ نمودار را ببینید.','مرز را سرد کنید و دوباره مقایسه کنید.','With insulated edges total heat stays constant; check the chart.','Switch to cold edges and compare.'),
proj:G(1,'در خلأ (باد صفر) زاویه‌های 30° و 60° را مقایسه کنید.','همان پرتاب را در ماه تکرار کنید.','With no wind, compare 30° and 60°.','Repeat the same shot on the Moon.'),
pend:G(1,'دوقلوی آشوب را روشن کنید و جدایی را دنبال کنید.','زاویه‌ی دو پاندول را کی نمی‌توان پیش‌بینی کرد؟','Turn the chaos twin on and follow the separation.','When does prediction break down?'),
kepler:G(1,'e=0.8 بگذارید و تندی را در حضیض و اوج مقایسه کنید.','a را دو برابر کنید و دوره را با a^1.5 بسنجید.','Set e = 0.8 and compare speeds at both ends.','Double a and check the period against a^1.5.'),
slit:G(1,'d را زیاد کنید: فریزها به هم نزدیک می‌شوند یا دور؟','روی یک فریز تاریک کلیک کنید و Δr/λ را بخوانید.','Increase d: do fringes move closer or apart?','Click a dark fringe and read Δr/λ.'),
galaxy:G(0,'M را زیاد کنید و تندی میانگین را ببینید.','ستاره‌های درونی و بیرونی: کدام زودتر دور می‌زنند؟','Raise M and watch the mean speed.','Which orbit faster, inner or outer stars?'),
tunnel:G(1,'پهنای سد را دو برابر کنید و احتمال عبور را مقایسه کنید.','V₀ را صفر کنید: چه چیزی تغییر می‌کند؟','Double the width and compare transmission.','Set V₀ = 0: what changes?'),
gw:G(0,'زمان تا ادغام را کم کنید و جیرجیرک را بشنوید.','جرم کل را تغییر دهید و بسامد را مقایسه کنید.','Shorten time to merger and hear the chirp.','Change total mass and compare frequency.'),
equil:G(1,'A اضافه کنید: Q اول کم می‌شود، بعد به K برمی‌گردد.','دما را بالا ببرید؛ چرا دیمر کمتر می‌شود؟','Add A: Q drops, then returns to K.','Raise T; why is there less dimer?'),
bohr:G(1,'برای H تراز 4 را انتخاب کنید؛ چه طول‌موجی گسیل می‌شود؟','ترازهای 3 تا 6 را امتحان کنید و رنگ‌ها را ثبت کنید.','For H pick n = 4; which wavelength appears?','Try n = 3 to 6 and note the colours.'),
mol:G(0,'زاویه‌ی H₂O و CH₄ را مقایسه کنید.','جفت‌های ناپیوندی NH₃ را خاموش و روشن کنید.','Compare the angles of H₂O and CH₄.','Toggle the lone pair of NH₃.'),
enzyme:G(1,'[S] را برابر Km بگذارید و v/Vmax را بخوانید.','مهار رقابتی را با [S] زیاد خنثی کنید؛ غیررقابتی را هم امتحان کنید.','Set [S] = Km and read v/Vmax.','Overcome competitive inhibition with more [S]; try the other kind.'),
crystal:G(0,'عدد کوئوردیناسیون NaCl و CsCl را مقایسه کنید.','شبکه را بشکافید و سلول واحد را پیدا کنید.','Compare coordination in NaCl and CsCl.','Explode the lattice and find the unit cell.'),
grayscott:G(1,'سه الگو را یکی‌یکی اجرا کنید.','وسط یک ناحیه‌ی خالی بذر بکارید.','Run the three patterns one by one.','Plant a seed in an empty region.'),
orbital:G(1,'2s را ببینید و گره‌ی شعاعی آن را پیدا کنید.','3dz2 و 3dxy را مقایسه کنید.','Find the radial node in 2s.','Compare 3dz2 with 3dxy.')};
/* charts for the original experiments */
{const X=id=>EXPS.find(e=>e.id===id),hook=(id,sample,chart)=>{const d=X(id),i=d.init;d.init=function(S,C){i.call(this,S,C);S.h1=series();S.h2=series()};d.sample=sample;d.chart=chart},one=(S,name,color,x)=>({x:x||'t',y0:0,lines:[{name,color,pts:S.h1.pts}]});
 hook('lorenz',S=>S.h1.add(S.t,Math.hypot(S.st[0]-S.st2[0],S.st[1]-S.st2[1],S.st[2]-S.st2[2])),S=>one(S,tag('فاصله‌ی دوقلوها','Twin distance'),'#ff5ecf'));
 hook('pend',S=>{S.h1.add(S.t,Math.abs(S.th[0]-S.th2[0]))},S=>one(S,tag('اختلاف θ₁ دوقلوها (rad)','Twin θ₁ gap (rad)'),'#38c8ff'));
 hook('galaxy',S=>S.h1.add(S.t,S.mv||0),S=>one(S,tag('تندی میانگین','Mean speed'),'#ffc247'));
 hook('gw',S=>S.h1.add(S.t,S.phase==='inspiral'?S.fgw||0:0),S=>one(S,tag('بسامد موج (a.u.)','Wave frequency (a.u.)'),'#38c8ff'));}
/* keep the rail ordered by level inside each subject */
EXPS.sort((a,b)=>a.lvl-b.lvl);
