/* ================= probability & trigonometry ================= */
{
/* ---- Galton board ---- */
const binom=(n,p)=>{const a=[Math.pow(1-p,n)];for(let k=1;k<=n;k++)a.push(a[k-1]*(n-k+1)/k*p/(1-p));return a};
EXPS.push({id:'galton',subj:'math',lvl:0,glow:.35,floorY:-7,cam:{p:[0,0,18],t:[0,0,0]},
name:tag('تخته‌ی گالتون','Galton Board'),tag:tag('از دوجمله‌ای تا منحنی زنگوله‌ای','From binomial to the bell curve'),
desc:tag('هر گلوله در هر ردیف با احتمال p به راست می‌رود. ستون‌ها شمار گلوله‌ها در هر خانه‌اند و خط زرد پیش‌بینی نظریه است.','At each row a ball goes right with probability p. Columns count the balls per bin; the yellow line is the theoretical prediction.'),
formula:'P(k) = C(n,k)·pᵏ(1−p)ⁿ⁻ᵏ ,  μ = np ,  σ² = np(1−p)',icon:'M12 4h.01M9 8h.01M15 8h.01M6 12h.01M12 12h.01M18 12h.01M5 20v-3M10 20v-5M14 20v-5M19 20v-3',
params:[PR('n','ردیف‌ها n','Rows n',4,14,1,10,true),PR('p','احتمال راست p','Probability p',.1,.9,.05,.5,true),PR('rate','گلوله در ثانیه','Balls per second',1,60,1,15),PB('go','۲۰۰ گلوله یکجا','Drop 200 at once','primary',true)],
W:.75,
init(S,C){const T=C.T,n=S.p.n,W=this.W;S.cnt=new Array(n+1).fill(0);S.N=0;S.acc=0;S.fall=[];S.g=C.g;S.geo=C.api.geo.sph;
 S.mb=new T.MeshStandardMaterial({color:'#ffc247',emissive:'#ffc247',emissiveIntensity:.4});const peg=new T.MeshStandardMaterial({color:'#8a93b8'});
 for(let r=0;r<n;r++)for(let k=0;k<=r;k++){const m=new T.Mesh(S.geo,peg);m.scale.setScalar(.09);m.position.set((k-r/2)*W,5.5-r*.55,0);C.g.add(m)}
 S.bars=S.cnt.map((_,k)=>{const m=new T.Mesh(new T.BoxGeometry(W*.85,1,.6),new T.MeshStandardMaterial({color:'#38c8ff',roughness:.5}));m.position.x=(k-n/2)*W;C.g.add(m);return m});
 S.th=makeLine(C,n+1,'#ffc247');this.visual(S)},
drop(S){let k=0;const path=[0];for(let r=0;r<S.p.n;r++){if(Math.random()<S.p.p)k++;path.push(k)}return{k,path}},
add(S,k){S.cnt[k]++;S.N++},
visual(S){const n=S.p.n,b=binom(n,S.p.p),scale=4.5/Math.max(Math.max(...b),S.N?Math.max(...S.cnt)/S.N:0),base=-5.8;
 S.bars.forEach((m,k)=>{const h=Math.max(.02,(S.N?S.cnt[k]/S.N:0)*scale);m.scale.y=h;m.position.y=base+h/2});b.forEach((v,k)=>S.th.set(k,(k-n/2)*this.W,base+v*scale,.45));S.th.flush()},
update(S,dt){if(!dt)return;S.acc+=dt*S.p.rate;while(S.acc>=1){S.acc--;const q=this.drop(S),m=new S.T3.Mesh(S.geo,S.mb);m.scale.setScalar(.16);S.g.add(m);S.fall.push({...q,m,u:0})}
 for(let i=S.fall.length-1;i>=0;i--){const f=S.fall[i];f.u+=dt*9;const r=Math.floor(f.u),n=S.p.n;if(r>=n){this.add(S,f.k);S.g.remove(f.m);S.fall.splice(i,1);continue}
  const a=(f.path[r]-r/2)*this.W,b=(f.path[r+1]-(r+1)/2)*this.W,u=f.u-r;f.m.position.set(a+(b-a)*u,5.8-f.u*.55+Math.sin(u*Math.PI)*.18,0)}this.visual(S)},
chart(S){const b=binom(S.p.n,S.p.p);return{x:'k',y:'P',y0:0,lines:[{name:tag('فراوانی نسبی','Relative frequency'),color:'#38c8ff',pts:S.cnt.map((c,k)=>[k,S.N?c/S.N:0])},{name:tag('دوجمله‌ای','Binomial'),color:'#ffc247',pts:b.map((v,k)=>[k,v])}]}},
pick(S,h,C){this.primary(S,C)},
primary(S,C){for(let i=0;i<200;i++)this.add(S,this.drop(S).k);this.visual(S);C.api.note(4,tag('۲۰۰ گلوله','200 balls'))},
read(S){const{n,p}=S.p;let m=0,v=0;S.cnt.forEach((c,k)=>m+=c*k);m/=S.N||1;S.cnt.forEach((c,k)=>v+=c*(k-m)**2);return[[tag('شمار گلوله‌ها','Balls'),S.N],[tag('میانگین / np','Mean / np'),fmt(m,2)+' / '+fmt(n*p,2)],[tag('انحراف معیار','Std. deviation'),fmt(Math.sqrt(v/(S.N||1)),2)+' / '+fmt(Math.sqrt(n*p*(1-p)),2)],['p',fmt(p,2)]]},
energy:()=>.3});
{const d=EXPS[EXPS.length-1],i=d.init;d.init=function(S,C){S.T3=C.T;i.call(this,S,C)}}

/* ---- Monte Carlo estimate of pi ---- */
const MAX=20000,R=5;
EXPS.push({id:'montecarlo',subj:'math',lvl:1,glow:.2,floorY:-3,cam:{p:[0,13,6],t:[0,0,0]},
name:tag('مونت‌کارلو و عدد π','Monte Carlo π'),tag:tag('محاسبه با تصادف','Computing with randomness'),
desc:tag('نقطه‌های تصادفی در مربع می‌ریزیم. سهم نقطه‌های درون ربع‌دایره به π/4 نزدیک می‌شود. خطا با 1/√N کم می‌شود.','Random points fall in a square. The fraction inside the quarter circle approaches π/4, and the error shrinks like 1/√N.'),
formula:'π ≈ 4·N_in / N ,  error ∝ 1/√N',icon:'M4 4h16v16H4zM4 4c9 0 16 7 16 16M8 16h.01M11 12h.01M16 8h.01',
params:[PR('rate','نقطه در ثانیه','Points per second',10,3000,10,400),PB('go','از نو','Restart','primary',true)],
init(S,C){const T=C.T,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(MAX*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(MAX*3),3));
 S.geo=g;const pts=new T.Points(g,new T.PointsMaterial({size:.09,vertexColors:true}));pts.frustumCulled=false;C.g.add(pts);
 const box=makeLine(C,5,'#8a93b8');[[0,0],[1,0],[1,1],[0,1],[0,0]].forEach(([x,y],i)=>box.set(i,(x-.5)*2*R,0,(.5-y)*2*R));box.flush();
 const arc=makeLine(C,65,'#ffffff');for(let i=0;i<=64;i++){const a=i/64*Math.PI/2;arc.set(i,(Math.cos(a)-.5)*2*R,0,(.5-Math.sin(a))*2*R)}arc.flush();this.reset(S)},
reset(S){S.N=0;S.inside=0;S.acc=0;S.err=[];S.next=10;S.geo.setDrawRange(0,0)},
add(S,x,y){const i=S.N%MAX,hit=x*x+y*y<=1,P=S.geo.attributes.position.array,C=S.geo.attributes.color.array;P.set([(x-.5)*2*R,.02,(.5-y)*2*R],3*i);C.set(hit?[.25,.88,.63]:[1,.36,.45],3*i);S.N++;if(hit)S.inside++;
 if(S.N>=S.next){S.err.push([Math.log10(S.N),Math.abs(4*S.inside/S.N-Math.PI)]);S.next=Math.ceil(S.next*1.12)}},
update(S,dt){if(!dt||S.N>=1e6)return;S.acc+=dt*S.p.rate;while(S.acc>=1){S.acc--;this.add(S,Math.random(),Math.random())}S.geo.setDrawRange(0,Math.min(S.N,MAX));S.geo.attributes.position.needsUpdate=S.geo.attributes.color.needsUpdate=true},
chart:S=>({x:'log₁₀N',y0:0,lines:[{name:tag('خطای برآورد','Estimation error'),color:'#ffc247',pts:S.err},{name:tag('راهنمای 1.6/√N','Guide 1.6/√N'),color:'#8a93b8',pts:S.err.map(([l])=>[l,1.6/Math.sqrt(10**l)])}]}),
pick(S,h,C){this.primary(S,C)},primary(S,C){this.reset(S);C.api.note(2,tag('از نو','Restart'))},
read:S=>[['N',S.N],['N_in',S.inside],['π ≈',S.N?fmt(4*S.inside/S.N,4):'—'],[tag('خطا','Error'),S.N?fmt(Math.abs(4*S.inside/S.N-Math.PI),4):'—']],
energy:()=>.25});

/* ---- unit circle ---- */
const CX=-4.5,U=2.2;
EXPS.push({id:'unitcircle',subj:'math',lvl:0,glow:.35,floorY:-6,cam:{p:[0,0,17],t:[0,0,0]},
name:tag('دایره‌ی واحد','Unit Circle'),tag:tag('ساختن sin و cos از چرخش','Building sin and cos from rotation'),
desc:tag('نقطه‌ای روی دایره‌ی واحد می‌چرخد. ارتفاعش sin θ و فاصله‌ی افقی‌اش cos θ است و موج سمت راست از همین ارتفاع رسم می‌شود. با کلیک زاویه را انتخاب کنید.','A point goes round the unit circle. Its height is sin θ, its horizontal offset cos θ, and the wave on the right is traced from that height. Click to pick an angle.'),
formula:'(x, y) = (cos θ, sin θ) ,  sin²θ + cos²θ = 1 ,  y = A·sin(ωθ + φ)',icon:'M12 12m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 12l6-6M18 6v6h-6',
params:[PR('th','زاویه θ (درجه)','Angle θ (deg)',0,360,1,40),PR('A','دامنه A','Amplitude A',.5,1.5,.1,1),PR('w','بسامد ω','Frequency ω',1,3,1,1),PR('phi','فاز φ (درجه)','Phase φ (deg)',-180,180,15,0),PB('go','چرخش / ایست','Spin / stop','primary',true)],
init(S,C){S.th=S.p.th*Math.PI/180;S.spin=true;const line=(n,c)=>makeLine(C,n,c);const circ=line(97,'#8a93b8');for(let i=0;i<=96;i++)circ.set(i,CX+U*Math.cos(i/96*TAU),U*Math.sin(i/96*TAU),0);circ.flush();
 const ax=line(2,'#5b6bb5');ax.set(0,CX-3,0,0);ax.set(1,8,0,0);ax.flush();S.rad=line(2,'#ffffff');S.sin=line(2,'#ff5d73');S.cos=line(2,'#3fe0a0');S.join=line(2,'#8a93b8');S.wave=line(241,'#ff5d73');S.cwave=line(241,'#3fe0a0');S.P=makeBall(C,'#ffc247',.2);S.Q=makeBall(C,'#ff5d73',.16);this.draw(S)},
X:th=>-1.5+th/TAU*9,
draw(S){const{A,w,phi}=S.p,t=S.th,x=CX+U*Math.cos(t),y=U*Math.sin(t),f=v=>A*Math.sin(w*v+phi*Math.PI/180),g=v=>A*Math.cos(w*v+phi*Math.PI/180),put=(l,a,b)=>{l.set(0,...a);l.set(1,...b);l.flush()};
 put(S.rad,[CX,0,0],[x,y,0]);put(S.sin,[x,0,0],[x,y,0]);put(S.cos,[CX,0,0],[x,0,0]);
 for(let i=0;i<=240;i++){const v=i/240*TAU;S.wave.set(i,this.X(v),U*f(v),0);S.cwave.set(i,this.X(v),U*g(v),0)}S.wave.flush();S.cwave.flush();
 S.P.position.set(x,y,0);S.Q.position.set(this.X(t),U*f(t),0);put(S.join,[x,y,0],[this.X(t),U*f(t),0])},
update(S,dt){if(S.spin&&dt){S.th=(S.th+dt*.7)%TAU;this.draw(S)}},
onParam(S,k){if(k==='th'){S.spin=false;S.th=S.p.th*Math.PI/180}this.draw(S)},
chart:S=>({x:'θ (deg)',lines:[['sin',Math.sin,'#ff5d73'],['cos',Math.cos,'#3fe0a0']].map(([n,f,color])=>({name:tag(n+' θ',n+' θ'),color,pts:Array.from({length:73},(_,i)=>[i*5,f(i*5*Math.PI/180)])}))}),
pick(S,h,C){const{x,y}=h.point;if(x<-1.8){S.th=(Math.atan2(y,x-CX)+TAU)%TAU}else S.th=clamp((x+1.5)/9*TAU,0,TAU);S.spin=false;this.draw(S);C.api.note(Math.round(S.th/TAU*7),tag('زاویه','Angle'))},
primary(S,C){S.spin=!S.spin;C.api.note(3,S.spin?tag('چرخش','Spinning'):tag('ایست','Stopped'))},
read:S=>[['θ',fmt(S.th*180/Math.PI,0)+'° · '+fmt(S.th/Math.PI,2)+'π rad'],['sin θ',fmt(Math.sin(S.th),3)],['cos θ',fmt(Math.cos(S.th),3)],['tan θ',Math.abs(Math.cos(S.th))<.01?'—':fmt(Math.tan(S.th),3)]],
energy:()=>.3});
Object.assign(GUIDE,{
galton:G(1,'۲۰۰ گلوله را چند بار بزنید و فاصله‌ی ستون‌ها از خط زرد را ببینید.','p=0.8 بگذارید؛ شکل توزیع چه می‌شود؟','Drop 200 several times and watch the columns meet the yellow line.','Set p=0.8: what happens to the shape?'),
montecarlo:G(1,'خطا را در N=100 و N=10000 مقایسه کنید.','دوباره اجرا کنید: آیا همان جواب می‌آید؟','Compare the error at N=100 and N=10000.','Restart: do you get the same answer?'),
unitcircle:G(1,'زاویه‌هایی پیدا کنید که sin θ = 0.5 باشد.','ω=2 بگذارید و دوره‌ی موج را بخوانید.','Find the angles with sin θ = 0.5.','Set ω=2 and read the period.')});
}
EXPS.sort((a,b)=>a.lvl-b.lvl);
