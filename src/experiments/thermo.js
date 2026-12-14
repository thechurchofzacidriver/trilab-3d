/* ================= thermodynamics ================= */
{
/* instanced particle cloud shared by the gas experiments */
function cloud(C,n,color,r){const T=C.T,m=new T.InstancedMesh(new T.SphereGeometry(r,10,8),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.35,roughness:.4}),n);m.frustumCulled=false;C.g.add(m);const o=new T.Object3D();
 return x=>{for(let i=0;i<n;i++){o.position.set(x[3*i],x[3*i+1],x[3*i+2]);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true}}
function frame(C,sx,sy,sz,color='#5b6bb5'){const T=C.T,b=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(sx,sy,sz)),new T.LineBasicMaterial({color}));b.raycast=()=>{};C.g.add(b);return b}
function dirv(){const z=rnd(-1,1),a=rnd(TAU),r=Math.sqrt(1-z*z);return[r*Math.cos(a),r*Math.sin(a),z]}

/* ---- kinetic gas, m = k = 1 ---- */
EXPS.push({id:'gas',subj:'phys',lvl:0,glow:.3,floorY:-4.5,cam:{p:[9,7,13],t:[0,0,0]},
name:tag('گاز جنبشی','Kinetic Gas'),tag:tag('توزیع ماکسول–بولتزمان و فشار','Maxwell–Boltzmann & pressure'),
desc:tag('ذره‌ها برخورد کشسان دارند. اگر همه را هم‌تندی کنید، برخوردها خودشان توزیع ماکسول–بولتزمان می‌سازند. فشار از ضربه به دیواره‌ها اندازه گرفته می‌شود. یکاها بی‌بعدند (m=k=1).','Particles collide elastically. Give them all one speed and collisions build the Maxwell–Boltzmann distribution. Pressure is measured from wall impacts. Dimensionless units (m=k=1).'),
formula:'PV = NkT ,  ½m⟨v²⟩ = 3⁄2 kT ,  f(v) ∝ v²·e^(−mv²/2kT)',icon:'M4 4h16v16H4zM8 9h.01M15 8h.01M11 13h.01M16 16h.01M8 16h.01',
params:[PR('T','دما T','Temperature T',.5,6,.1,2),PR('a','طول ظرف (حجم)','Box length (volume)',2,5,.1,4),PR('N','شمار ذرات','Particles',50,300,10,200,true),PB('go','همه هم‌تندی','Give all one speed','primary',true)],
init(S,C){const n=S.p.N;S.n=n;S.x=new Float64Array(3*n);S.v=new Float64Array(3*n);S.t=0;for(let i=0;i<n;i++){S.x.set([rnd(-S.p.a,S.p.a),rnd(-3,3),rnd(-3,3)],3*i)}this.same(S);S.J=0;S.tw=0;S.P=null;S.box=frame(C,2,6,6);S.draw=cloud(C,n,'#ffc247',.13);this.visual(S)},
same(S){const s=Math.sqrt(3*S.p.T);for(let i=0;i<S.n;i++)S.v.set(dirv().map(c=>c*s),3*i)},
step(S,h){const{x,v,n}=S,half=[S.p.a,3,3];for(let i=0;i<n;i++)for(let k=0;k<3;k++){const j=3*i+k;x[j]+=v[j]*h;if(Math.abs(x[j])>half[k]){const s=Math.sign(x[j]);if(v[j]*s>0){S.J+=2*Math.abs(v[j]);v[j]=-v[j]}x[j]=s*Math.max(0,2*half[k]-Math.abs(x[j]))}}
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=3*i,b=3*j,dx=x[b]-x[a];if(dx>.3||dx<-.3)continue;const dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],d2=dx*dx+dy*dy+dz*dz;if(d2>.09||d2<1e-9)continue;
   const p=((v[b]-v[a])*dx+(v[b+1]-v[a+1])*dy+(v[b+2]-v[a+2])*dz)/d2;if(p>=0)continue;v[a]+=p*dx;v[a+1]+=p*dy;v[a+2]+=p*dz;v[b]-=p*dx;v[b+1]-=p*dy;v[b+2]-=p*dz}
  S.tw+=h},
temp(S){let s=0;for(const c of S.v)s+=c*c;return s/(3*S.n)},
area:S=>2*36+4*2*S.p.a*6,
visual(S){S.box.scale.x=S.p.a;S.draw(S.x)},
update(S,dt){if(!dt)return this.visual(S);const n=Math.ceil(dt/.02);for(let i=0;i<n;i++)this.step(S,dt/n);S.t+=dt;if(S.tw>1.5){const P=S.J/(this.area(S)*S.tw);S.P=S.P==null?P:S.P*.5+P*.5;S.J=S.tw=0}this.visual(S)},
onParam(S,k){if(k==='T'){const f=Math.sqrt(S.p.T/this.temp(S));for(let i=0;i<S.v.length;i++)S.v[i]*=f}S.P=null;S.J=S.tw=0},
chart(S){const B=24,max=Math.sqrt(3*S.p.T)*2.5,w=max/B,h=new Array(B).fill(0),T=this.temp(S);for(let i=0;i<S.n;i++){const s=Math.hypot(S.v[3*i],S.v[3*i+1],S.v[3*i+2]),b=Math.floor(s/w);if(b<B)h[b]+=1/(S.n*w)}
 const bars=[];h.forEach((y,i)=>bars.push([i*w,y],[(i+1)*w,y]));return{x:'v',y:'f(v)',y0:0,lines:[{name:tag('ذره‌ها','Particles'),color:'#38c8ff',pts:bars},{name:tag('ماکسول–بولتزمان','Maxwell–Boltzmann'),color:'#ffc247',pts:Array.from({length:61},(_,i)=>{const v=i*max/60;return[v,4*Math.PI*v*v*Math.exp(-v*v/(2*T))/Math.pow(2*Math.PI*T,1.5)]})}]}},
pick(S,h,C){C.api.note(clamp(Math.round(S.p.T),0,7),tag('دما','Temperature'))},
primary(S,C){this.same(S);C.api.note(5,tag('همه هم‌تندی شدند','All at one speed'))},
read(S){const T=this.temp(S),V=72*S.p.a;return[['T',fmt(T,2)],['V',fmt(V,0)],[tag('فشار اندازه‌گیری‌شده','Measured pressure'),S.P==null?'…':fmt(S.P,2)],['NkT/V',fmt(S.n*T/V,2)]]},
energy:S=>clamp(S.p.T/7,.1,.8)});

/* ---- Carnot cycle, 1 mol monatomic ideal gas ---- */
const R=8.314,NAMES=[tag('۱) انبساط هم‌دما (گرم)','1) Isothermal expansion (hot)'),tag('۲) انبساط بی‌دررو','2) Adiabatic expansion'),tag('۳) تراکم هم‌دما (سرد)','3) Isothermal compression (cold)'),tag('۴) تراکم بی‌دررو','4) Adiabatic compression')];
EXPS.push({id:'carnot',subj:'phys',lvl:1,glow:.35,floorY:-3.5,cam:{p:[4,5,15],t:[0,0,0]},
name:tag('چرخه‌ی کارنو','Carnot Cycle'),tag:tag('بازده موتور گرمایی و نمودار P–V','Heat-engine efficiency & P–V diagram'),
desc:tag('یک مول گاز آرمانی تک‌اتمی چهار مرحله را طی می‌کند. منبع زیر سیلندر سرخ (گرم)، آبی (سرد) یا خاکستری (عایق) است.','One mole of a monatomic ideal gas runs four stages. The base of the cylinder is red (hot), blue (cold) or grey (insulated).'),
formula:'η = 1 − T_c/T_h ,  PV = nRT ,  TV^(γ−1) = const (γ = 5/3)',icon:'M4 20V4M4 20h16M7 7c2 5 6 7 11 8M7 7c1 6 3 9 11 8',
params:[PR('Th','دمای گرم T_h (K)','Hot T_h (K)',400,700,10,500,true),PR('Tc','دمای سرد T_c (K)','Cold T_c (K)',200,350,10,300,true),PR('r','نسبت انبساط V₂/V₁','Expansion ratio V₂/V₁',1.5,3,.1,2,true),PR('spd','سرعت','Speed',.25,3,.25,1),PB('go','مرحله‌ی بعد','Next stage','primary',true)],
state(S,ph){const{Th,Tc,r}=S.p,k=Math.pow(Th/Tc,1.5),V=[10,10*r,10*r*k,10*k],s=Math.floor(ph)%4,u=ph%1,a=V[s],b=V[(s+1)%4],v=a*Math.pow(b/a,u);
 const T=s===0?Th:s===2?Tc:(s===1?Th*Math.pow(a/v,2/3):Tc*Math.pow(a/v,2/3));return{s,V:v,T,P:R*T/v}},
init(S,C){const T=C.T;S.ph=0;const cyl=new T.Mesh(new T.CylinderGeometry(2,2,7,40,1,true),new T.MeshStandardMaterial({color:'#8fa0d8',transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false}));C.g.add(cyl);
 S.base=new T.Mesh(new T.CylinderGeometry(2.3,2.3,.5,40),new T.MeshStandardMaterial({color:'#ff5d73',emissive:'#ff5d73',emissiveIntensity:.5}));S.base.position.y=-3.75;C.g.add(S.base);
 S.pist=new T.Mesh(new T.CylinderGeometry(1.95,1.95,.35,40),new T.MeshStandardMaterial({color:'#aab4dd',metalness:.6,roughness:.35}));C.g.add(S.pist);
 S.x=new Float64Array(3*90);S.u=Array.from({length:90},()=>[Math.sqrt(Math.random())*1.8,rnd(TAU),Math.random(),rnd(.4,1.2)*(Math.random()<.5?-1:1)]);S.draw=cloud(C,90,'#ffc247',.1);this.visual(S,0)},
visual(S,dt){const q=this.state(S,S.ph),Vm=this.state(S,2).V,H=.8+6*q.V/Vm,sp=Math.sqrt(q.T/400);S.pist.position.y=-3.5+H+.18;
 S.u.forEach((p,i)=>{p[2]+=dt*p[3]*sp*4/H;if(p[2]>1){p[2]=1;p[3]*=-1}if(p[2]<0){p[2]=0;p[3]*=-1}p[1]+=dt*sp*.6;S.x.set([p[0]*Math.cos(p[1]),-3.4+p[2]*(H-.2),p[0]*Math.sin(p[1])],3*i)});S.draw(S.x);
 const c=q.s===0?'#ff5d73':q.s===2?'#38c8ff':'#59607a';S.base.material.color.set(c);S.base.material.emissive.set(c)},
update(S,dt){S.ph=(S.ph+dt*S.p.spd/3)%4;this.visual(S,dt)},
chart(S){const pts=Array.from({length:201},(_,i)=>{const q=this.state(S,i/50);return[q.V,q.P]}),q=this.state(S,S.ph);return{x:'V (L)',y:'P (kPa)',y0:0,lines:[{name:tag('چرخه','Cycle'),color:'#38c8ff',pts},{name:tag('اکنون','Now'),color:'#ffc247',dots:true,pts:[[q.V-.6,q.P],[q.V,q.P],[q.V+.6,q.P]]}]}},
pick(S,h,C){this.primary(S,C)},
primary(S,C){S.ph=(Math.floor(S.ph)+1)%4;this.visual(S,0);C.api.note(S.ph*2,NAMES[S.ph])},
read(S){const q=this.state(S,S.ph),{Th,Tc,r}=S.p,Qh=R*Th*Math.log(r),Qc=R*Tc*Math.log(r);return[[tag('مرحله','Stage'),L(NAMES[q.s])],['P , V , T',fmt(q.P,0)+' kPa , '+fmt(q.V,1)+' L , '+fmt(q.T,0)+' K'],[tag('کار خالص هر چرخه','Net work per cycle'),fmt(Qh-Qc,0)+' J ( Q_h='+fmt(Qh,0)+' )'],[tag('بازده η','Efficiency η'),fmt((1-Tc/Th)*100,1)+' %']]},
energy:()=>.3});

/* ---- entropy: free expansion ---- */
const lnW=(N,n)=>{let s=0;for(let i=1;i<=n;i++)s+=Math.log((N-n+i)/i);return s};
EXPS.push({id:'entropy',subj:'phys',lvl:1,glow:.3,floorY:-4.5,cam:{p:[0,8,15],t:[0,0,0]},
name:tag('آنتروپی و انبساط آزاد','Entropy & Free Expansion'),tag:tag('چرا گاز خودش برنمی‌گردد؟','Why the gas never goes back'),
desc:tag('همه‌ی ذره‌ها از نیمه‌ی چپ شروع می‌کنند و دیواره‌ی میانی برداشته شده است. S = k·ln W و W شمار راه‌هایی است که n ذره در چپ باشند. N را کم کنید و افت‌وخیزها را ببینید.','All particles start on the left and the partition is gone. S = k·ln W, where W counts the ways of having n particles on the left. Lower N to see fluctuations.'),
formula:'S = k·ln W ,  W = N! / (n_L!·n_R!)',icon:'M3 5h18v14H3zM12 5v3M12 16v3M6 9h.01M8 14h.01M15 12h.01',
params:[PR('N','شمار ذرات','Particles',4,300,2,100,true),PB('go','همه برگردند به چپ','Put all back on the left','primary',true)],
init(S,C){S.n=S.p.N;S.x=new Float64Array(3*S.n);S.v=new Float64Array(3*S.n);frame(C,12,5,5);frame(C,.01,5,5,'#ffc247');S.draw=cloud(C,S.n,'#3fe0a0',.15);this.reset(S)},
reset(S){S.t=0;for(let i=0;i<S.n;i++){S.x.set([rnd(-6,0),rnd(-2.5,2.5),rnd(-2.5,2.5)],3*i);S.v.set(dirv().map(c=>c*rnd(1,3)),3*i)}S.s=series(300);S.f=series(300);this.count(S);S.draw(S.x)},
count(S){let l=0;for(let i=0;i<S.n;i++)if(S.x[3*i]<0)l++;S.l=l;S.S=lnW(S.n,l);S.Sm=lnW(S.n,Math.floor(S.n/2))},
update(S,dt){if(!dt)return;const half=[6,2.5,2.5];for(let j=0;j<S.x.length;j++){const h=half[j%3];S.x[j]+=S.v[j]*dt;if(Math.abs(S.x[j])>h){const s=Math.sign(S.x[j]);S.x[j]=s*(2*h-Math.abs(S.x[j]));S.v[j]*=-1}}S.t+=dt;this.count(S);S.draw(S.x)},
sample(S){S.s.add(S.t,S.S/S.Sm);S.f.add(S.t,S.l/S.n)},
chart:S=>({x:'t',y0:0,lines:[{name:tag('S / S_max','S / S_max'),color:'#3fe0a0',pts:S.s.pts},{name:tag('سهم ذرات در چپ','Fraction on the left'),color:'#ffc247',pts:S.f.pts}]}),
pick(S,h,C){C.api.note(clamp(Math.round(S.S/S.Sm*7),0,7),tag('آنتروپی','Entropy'))},
primary(S,C){this.reset(S);C.api.note(1,tag('همه در چپ: S = 0','All left: S = 0'))},
read:S=>[[tag('چپ / راست','Left / right'),S.l+' / '+(S.n-S.l)],['S/k = ln W',fmt(S.S,1)],['S / S_max',fmt(S.S/S.Sm,3)],[tag('احتمال همه در چپ','Chance of all on the left'),'2^−'+S.n]],
energy:S=>clamp(S.S/S.Sm*.5,.1,.8)});
Object.assign(GUIDE,{
gas:G(1,'«همه هم‌تندی» را بزنید و شکل‌گیری منحنی را ببینید.','حجم را نصف کنید و فشار را با NkT/V مقایسه کنید.','Give all one speed and watch the curve form.','Halve the volume and compare P with NkT/V.'),
carnot:G(1,'T_c را بالا ببرید؛ بازده و سطح داخل چرخه چه می‌شود؟','مرحله‌های بی‌دررو را پیدا کنید: دما چرا تغییر می‌کند؟','Raise T_c: what happens to η and the loop area?','Find the adiabatic stages: why does T change?'),
entropy:G(1,'با N=4 صبر کنید: آیا همه به چپ برمی‌گردند؟','با N=300 دوباره امتحان کنید.','With N=4, wait: do they all return to the left?','Now try N=300.')});
}
EXPS.sort((a,b)=>a.lvl-b.lvl);
