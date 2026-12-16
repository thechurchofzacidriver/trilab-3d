/* ================= Gauss, capacitor, induction ================= */
{
const EPS0=8.8541878128e-12,MU0=4e-7*Math.PI,RG=3;
/* flux (V·m) of a q-nC point charge at (d,0,0) through a sphere of radius RG or a cube of half side RG */
const flux=(shape,q,d)=>{const k=q*1e-9/(4*Math.PI*EPS0);let s=0;const add=(x,y,z,nx,ny,nz,dA)=>{const rx=x-d,r=Math.hypot(rx,y,z);s+=(rx*nx+y*ny+z*nz)/(r*r*r)*dA};
 if(shape==='sphere'){const N=90,M=120;for(let i=0;i<N;i++){const th=(i+.5)*Math.PI/N,st=Math.sin(th),dA=RG*RG*st*(Math.PI/N)*(2*Math.PI/M);for(let j=0;j<M;j++){const ph=(j+.5)*2*Math.PI/M,x=st*Math.cos(ph),y=Math.cos(th),z=st*Math.sin(ph);add(RG*x,RG*y,RG*z,x,y,z,dA)}}}
 else{const N=60,h=2*RG/N;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const u=-RG+(i+.5)*h,v=-RG+(j+.5)*h,dA=h*h;for(const e of[-1,1]){add(e*RG,u,v,e,0,0,dA);add(u,e*RG,v,0,e,0,dA);add(u,v,e*RG,0,0,e,dA)}}}
 return k*s};
EXPS.push({id:'gauss',subj:'phys',lvl:1,glow:.3,floorY:-6,cam:{p:[6,6,13],t:[0,0,0]},
name:tag('قانون گاوس','Gauss’s Law'),tag:tag('شار از سطح بسته','Flux through a closed surface'),
desc:tag('بار را درون و بیرون سطح ببرید و شکل سطح را عوض کنید. رنگ سطح نشان می‌دهد شار کجا خارج (گرم) و کجا وارد (سرد) می‌شود.','Move the charge in and out and change the surface shape. Surface colour shows where flux leaves (warm) and enters (cool).'),
formula:'Φ = ∮ E·dA = q_in / ε₀',icon:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 11v2M11 12h2',
params:[PL('shape','سطح','Surface',[['sphere','کره','Sphere'],['cube','مکعب','Cube']],'sphere'),PR('d','فاصله‌ی بار از مرکز','Charge offset',0,6,.1,1),PR('q','بار (nC)','Charge (nC)',-3,3,.5,1),PB('go','بردن بار به بیرون / درون','Move charge out / in','primary',true)],
init(S,C){const T=C.T;S.T=T;const mat=()=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false});
 S.m={sphere:new T.Mesh(new T.SphereGeometry(RG,48,32),mat()),cube:new T.Mesh(new T.BoxGeometry(2*RG,2*RG,2*RG,20,20,20),mat())};for(const m of Object.values(S.m)){m.raycast=()=>{};C.g.add(m)}
 S.ch=makeBall(C,'#ff5d73',.35,1.4);S.rays=Array.from({length:60},()=>({l:makeLine(C,2,'#ffffff')}));
 S.rays.forEach(r=>{r.l.l.material.transparent=true;r.l.l.material.opacity=.45});this.draw(S)},
draw(S){const{shape,d,q}=S.p,T=S.T;S.m.sphere.visible=shape==='sphere';S.m.cube.visible=shape==='cube';const g=S.m[shape].geometry,P=g.attributes.position,N=g.attributes.normal,col=new Float32Array(P.count*3),c=new T.Color();
 for(let i=0;i<P.count;i++){const rx=P.getX(i)-d,y=P.getY(i),z=P.getZ(i),r=Math.max(.3,Math.hypot(rx,y,z)),f=q*(rx*N.getX(i)+y*N.getY(i)+z*N.getZ(i))/(r*r*r),a=Math.tanh(Math.abs(f)*3);c.set(f>=0?'#ff9f43':'#38c8ff').multiplyScalar(.15+.85*a);col.set([c.r,c.g,c.b],i*3)}
 g.setAttribute('color',new T.BufferAttribute(col,3));S.ch.position.set(d,0,0);S.ch.visible=q!==0;S.ch.material.color.set(q>0?'#ff5d73':'#38c8ff');
 const n=Math.round(Math.abs(q)*20);S.rays.forEach((r,i)=>{r.l.l.visible=i<n;if(i<n){/* spread the n lines evenly over the whole sphere */const y=1-2*(i+.5)/n,w=Math.sqrt(1-y*y),t=i*2.39996;r.l.set(0,d,0,0);r.l.set(1,d+8*w*Math.cos(t),8*y,8*w*Math.sin(t));r.l.flush()}});S.F=flux(shape,q,Math.abs(d-RG)<.05?RG+(d<RG?-.05:.05):d)},
update(){},onParam(S){this.draw(S)},
chart(S){const{q,d}=S.p,f=q*1e-9/EPS0;return{x:'d',y:'Φ',y0:0,lines:[{name:tag('شار بر حسب مکان بار','Flux against charge offset'),color:'#ff9f43',pts:[[0,f],[RG,f],[RG,0],[6,0]]},{color:'#ffffff',dots:true,pts:[[d,S.F],[d+.05,S.F]]}]}},
pick(){},
primary(S,C){S.p.d=S.p.d<RG?4.5:1;buildParams();this.draw(S);C.api.note(S.p.d<RG?3:6,S.p.d<RG?tag('بار درون','Inside'):tag('بار بیرون','Outside'))},
read(S){const{d,q}=S.p;return[[tag('جای بار','Charge is'),L(Math.abs(d-RG)<.05?tag('روی سطح','on the surface'):d<RG?tag('درون','inside'):tag('بیرون','outside'))],['Φ (V·m)',fmt(Math.abs(S.F)<.05?0:S.F,1)],['q/ε₀ (V·m)',fmt(q*1e-9/EPS0,1)],[tag('خط‌های رسم‌شده','Field lines'),Math.round(Math.abs(q)*20)]]},
energy:()=>.25,tools:{EPS0,RG}});

/* ---- parallel plates: C = κε₀A/d ---- */
const cap=p=>p.k*EPS0*(p.A*1e-4)/(p.d*1e-3);
EXPS.push({id:'capacitor',subj:'phys',lvl:0,glow:.25,floorY:-6,cam:{p:[7,4,12],t:[0,0,0]},
name:tag('خازن تخت','Parallel-Plate Capacitor'),tag:tag('ظرفیت، دی‌الکتریک و انرژی','Capacitance, dielectric & energy'),
desc:tag('دو صفحه با بار مخالف. فاصله، مساحت و دی‌الکتریک را تغییر دهید؛ یک بار با باتری وصل و یک بار با باتری جدا.','Two oppositely charged plates. Change gap, area and dielectric, first with the battery connected and then disconnected.'),
formula:'C = κε₀A/d ,  Q = CV ,  U = ½CV²',icon:'M2 12h7M15 12h7M9 4v16M15 4v16',
params:[PL('mode','باتری','Battery',[['on','وصل (V ثابت)','Connected (fixed V)'],['off','جدا (Q ثابت)','Disconnected (fixed Q)']],'on'),PR('V','ولتاژ باتری (V)','Battery voltage (V)',1,24,1,12),PR('d','فاصله‌ی صفحه‌ها (mm)','Gap (mm)',1,10,.5,4),PR('A','مساحت (cm²)','Area (cm²)',50,400,10,200),PR('k','ثابت دی‌الکتریک κ','Dielectric constant κ',1,10,.1,1),PB('go','وصل / قطع باتری','Connect / disconnect','primary',true)],
init(S,C){const T=C.T,box=(c,o)=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.25,transparent:o<1,opacity:o,depthWrite:o===1}));C.g.add(m);return m};
 S.pos=box('#ff5d73',1);S.neg=box('#38c8ff',1);S.die=box('#3fe0a0',.22);S.lines=Array.from({length:36},()=>{const l=makeLine(C,2,'#ffc247');l.l.material.transparent=true;return l});
 S.dots=Array.from({length:128},(_,i)=>makeBall(C,i<64?'#ffd0d6':'#c4ecff',.09,1.2));S.Q=null;this.draw(S)},
state(S){const C=cap(S.p);if(S.p.mode==='on'||S.Q==null)S.Q=C*S.p.V;const V=S.Q/C;return{C,Q:S.Q,V,E:V/(S.p.d*1e-3),U:S.Q*V/2}},
draw(S){const s=this.state(S),{d,A,k}=S.p,w=Math.sqrt(A)*.33,g=d*.45,x=g/2+.12;S.pos.position.set(-x,0,0);S.neg.position.set(x,0,0);S.pos.scale.set(.22,w,w);S.neg.scale.set(.22,w,w);S.die.visible=k>1;S.die.scale.set(g*.96,w*.96,w*.96);
 const n=Math.min(64,Math.max(4,Math.round(s.Q*1e9*14))),side=Math.ceil(Math.sqrt(n));S.dots.forEach((m,i)=>{const j=i%64;m.visible=j<n;if(j<n){const u=((j%side)+.5)/side-.5,v=(Math.floor(j/side)+.5)/Math.ceil(n/side)-.5;m.position.set((i<64?-1:1)*(g/2-.06),v*w*.9,u*w*.9)}});
 const op=clamp(s.E/12000,.12,1);S.lines.forEach((l,i)=>{const y=((i%6)+.5)/6-.5,z=(Math.floor(i/6)+.5)/6-.5;l.set(0,-g/2,y*w,z*w);l.set(1,g/2,y*w,z*w);l.flush();l.l.material.opacity=op})},
update(){},onParam(S){this.draw(S)},
chart(S){const s=this.state(S),pts=[];for(let d=1;d<=10;d+=.25){const C=cap({...S.p,d});pts.push([d,(S.p.mode==='on'?C*S.p.V**2/2:s.Q**2/(2*C))*1e9])}return{x:'d (mm)',y:'U (nJ)',y0:0,lines:[{name:tag('انرژی بر حسب فاصله','Energy against gap'),color:'#ffc247',pts},{color:'#ffffff',dots:true,pts:[[S.p.d,s.U*1e9],[S.p.d+.05,s.U*1e9]]}]}},
pick(){},
primary(S,C){this.state(S);S.p.mode=S.p.mode==='on'?'off':'on';buildParams();this.draw(S);C.api.note(S.p.mode==='on'?5:2,S.p.mode==='on'?tag('باتری وصل','Connected'):tag('باتری جدا','Disconnected'))},
read(S){const s=this.state(S);return[['C (pF)',fmt(s.C*1e12,1)],['V (V)',fmt(s.V,1)],['Q (nC)',fmt(s.Q*1e9,3)],['E (kV/m)',fmt(s.E/1000,2)],['U (nJ)',fmt(s.U*1e9,2)]]},
energy:S=>clamp(S.p.V/30,.1,.8),tools:{EPS0}});

/* ---- dipole magnet (moment M) moving along the axis of a coil ---- */
const M=2,Z=.3,phi=(a,z)=>MU0*M*a*a/(2*(a*a+z*z)**1.5),emf=(N,a,z,v)=>N*1.5*MU0*M*a*a*z*v/(a*a+z*z)**2.5;
EXPS.push({id:'induction',subj:'phys',lvl:0,glow:.5,floorY:-5,cam:{p:[5,5,13],t:[0,0,0]},
name:tag('القای فارادی','Faraday Induction'),tag:tag('آهنربا، پیچه و قانون لنز','Magnet, coil & Lenz’s law'),
desc:tag('آهنربا از میان پیچه می‌گذرد. تغییر شار، نیروی محرکه می‌سازد؛ نقطه‌های زرد جهت جریان القایی و روشنایی لامپ توان آن را نشان می‌دهند.','A magnet passes through a coil. Changing flux makes an emf; yellow dots show the induced current and the lamp shows its power.'),
formula:'ε = −N dΦ/dt',icon:'M4 8h6v8H4zM15 6a3 6 0 1 0 0 12 3 6 0 1 0 0-12',
params:[PR('v','تندی آهنربا (m/s)','Magnet speed (m/s)',0,1,.05,.3),PR('N','شمار دور پیچه','Turns',10,500,10,200),PR('a','شعاع پیچه (cm)','Coil radius (cm)',3,8,.5,4),PL('pole','قطب جلو','Leading pole',[['n','N','N'],['s','S','S']],'n'),PB('go','برگرداندن آهنربا','Flip the magnet','primary',true)],
init(S,C){const T=C.T;S.coil=new T.Group();C.g.add(S.coil);for(let i=0;i<9;i++){const m=new T.Mesh(new T.TorusGeometry(1,.035,8,64),new T.MeshStandardMaterial({color:'#d98a4a',emissive:'#3a1d05'}));m.rotation.y=Math.PI/2;m.position.x=(i-4)*.12;S.coil.add(m)}
 const half=c=>{const m=new T.Mesh(new T.BoxGeometry(.8,.55,.55),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.3}));C.g.add(m);return m};S.n=half('#ff4d5e');S.s=half('#3d8bff');
 S.dots=Array.from({length:14},()=>makeBall(C,'#ffd43b',.09,2));S.lamp=makeBall(C,'#ffe9a8',.4,2);S.z=-Z;S.u=0;S.t=0;S.e=0;S.hist=[];this.place(S,0)},
place(S,dt){const{v,N,a,pole}=S.p,r=a*.45,sg=pole==='n'?1:-1,x=S.z*22;S.e=sg*emf(N,a/100,S.z,v);S.n.position.set(x+sg*.4,0,0);S.s.position.set(x-sg*.4,0,0);S.coil.scale.set(1,r,r);
 S.u+=clamp(S.e*.6,-3,3)*dt;const k=clamp(Math.abs(S.e)*2,0,1);S.dots.forEach((m,i)=>{const th=S.u+i*TAU/14;m.visible=Math.abs(S.e)>.005;m.position.set(.55,r*Math.cos(th),r*Math.sin(th))});S.lamp.position.set(0,r+1,0);S.lamp.scale.setScalar(.25+.9*k)},
/* slowed five times so the pulse can be seen; the emf is still the real value for speed v */
update(S,dt){const h=dt/5;S.z+=S.p.v*h;S.t+=h;if(S.z>Z)S.z=-Z;this.place(S,dt)},
onParam(S){S.hist=[];this.place(S,0)},
sample(S){S.hist.push([S.t,S.e]);if(S.hist.length>90)S.hist.shift()},
chart(S){return{x:'t (s)',y:'ε (V)',lines:[{name:tag('نیروی محرکه‌ی القایی','Induced emf'),color:'#ffd43b',pts:S.hist}]}},
pick(){},
primary(S,C){S.p.pole=S.p.pole==='n'?'s':'n';buildParams();this.onParam(S);C.api.note(4,tag('قطب برگشت','Flipped'))},
read(S){const{N,a,v}=S.p,A=a/100;return[['ε (V)',fmt(S.e,3)],[tag('بیشینه‌ی |ε| (V)','Peak |ε| (V)'),fmt(emf(N,A,A/2,v),3)],['Φ (µWb)',fmt(phi(A,S.z)*1e6,2)],[tag('مکان آهنربا (cm)','Magnet at (cm)'),fmt(S.z*100,1)]]},
energy:S=>clamp(Math.abs(S.e),.1,.8),tools:{emf,phi,MU0}});
Object.assign(GUIDE,{
gauss:G(1,'بار را درون سطح جابه‌جا کنید؛ آیا Φ عوض می‌شود؟','وقتی بار بیرون است، چرا شار کل صفر است ولی سطح رنگی است؟','Move the charge around inside; does Φ change?','With the charge outside, why is the net flux zero although the surface is coloured?'),
capacitor:G(1,'باتری را جدا کنید و فاصله را دو برابر کنید؛ V و U چه می‌شوند؟','همین کار را با باتری وصل تکرار کنید.','Disconnect the battery and double the gap; what happens to V and U?','Repeat with the battery connected.'),
induction:G(1,'تندی را دو برابر کنید و بیشینه‌ی ε را مقایسه کنید.','چرا ε هنگام ورود و خروج علامت مخالف دارد؟','Double the speed and compare the peak emf.','Why does the emf change sign between entry and exit?')});
}
EXPS.sort((a,b)=>a.lvl-b.lvl);
