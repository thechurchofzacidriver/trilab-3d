/* ================= electromagnetism ================= */
{
/* ---- point charges: V = kq/r, E = kq/r² (k=8.99 V·m/nC) ---- */
const K=8.99,PRE={dipole:[[-3,0,1],[3,0,-1]],like:[[-3,0,1],[3,0,1]],single:[[0,0,1]],quad:[[-3,-3,1],[3,3,1],[3,-3,-1],[-3,3,-1]]};
EXPS.push({id:'efield',subj:'phys',lvl:0,glow:.08,floorY:-5,cam:{p:[0,13,14],t:[0,0,0]},
name:tag('میدان و پتانسیل الکتریکی','Electric Field & Potential'),tag:tag('بارهای نقطه‌ای و خط‌های میدان','Point charges & field lines'),
desc:tag('ارتفاع و رنگ سطح پتانسیل V است و خط‌های سفید خط‌های میدان‌اند. با کلیک، پتانسیل و میدان را بخوانید یا بار تازه بگذارید.','Surface height and colour show the potential V; white curves are field lines. Click to probe V and E, or to add charges.'),
formula:'V = Σ kqᵢ/rᵢ ,  E = Σ kqᵢ r̂ᵢ/rᵢ²',icon:'M7 12a3 3 0 1 0 0 .1M17 12a3 3 0 1 0 0 .1M10 12h4M7 9c2-5 8-5 10 0M7 15c2 5 8 5 10 0',
params:[PL('pre','چیدمان','Arrangement',[['dipole','دوقطبی','Dipole'],['like','دو بار همنام','Like charges'],['single','تک‌بار','Single'],['quad','چهارقطبی','Quadrupole']],'dipole',true),PL('mode','کلیک','Click',[['probe','اندازه‌گیری','Probe'],['pos','افزودن بار +','Add +'],['neg','افزودن بار −','Add −']],'probe'),PR('q','اندازه‌ی بار (nC)','Charge (nC)',.5,4,.5,2),PB('go','پاک کردن بارهای افزوده','Remove added charges','primary',true)],
at(S,x,z){let V=0,Ex=0,Ez=0;for(const c of S.ch){const dx=x-c.x,dz=z-c.z,r=Math.max(.35,Math.hypot(dx,dz)),q=c.s*S.p.q;V+=K*q/r;Ex+=K*q*dx/r**3;Ez+=K*q*dz/r**3}return[V,Ex,Ez]},
h:V=>3*Math.tanh(V/14),
init(S,C){S.f=makeField(C,90);S.lines=new C.T.Group();S.balls=new C.T.Group();C.g.add(S.lines,S.balls);S.probe=makeBall(C,'#ffffff',.18);S.pr=[0,3];this.reset(S,C)},
reset(S,C){S.ch=PRE[S.p.pre].map(([x,z,s])=>({x,z,s}));this.draw(S,C)},
draw(S,C){const T=C.T;S.f.paint(i=>{const x=-8+16*(i%90)/89,z=-8+16*Math.floor(i/90)/89,V=this.at(S,x,z)[0];return[this.h(V),.3+this.h(V)/5]});
 S.lines.children.forEach(l=>l.geometry.dispose());S.lines.clear();S.balls.clear();
 for(const c of S.ch){const m=makeBall(C,c.s>0?'#ff5d73':'#38c8ff',.42,1.6);m.position.set(c.x,this.h(c.s*99),c.z);S.balls.add(m)}
 const mat=new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}),anyPos=S.ch.some(c=>c.s>0),dir=anyPos?1:-1;
 for(const c of S.ch){if(c.s!==dir)continue;for(let k=0;k<14;k++){const a=(k+.5)/14*TAU;let x=c.x+.45*Math.cos(a),z=c.z+.45*Math.sin(a);const pts=[];
   for(let n=0;n<400;n++){const[V,ex,ez]=this.at(S,x,z),E=Math.hypot(ex,ez);pts.push(new T.Vector3(x,this.h(V)+.07,z));if(E<1e-6)break;x+=dir*ex/E*.1;z+=dir*ez/E*.1;if(Math.abs(x)>8||Math.abs(z)>8||S.ch.some(o=>o.s!==dir&&Math.hypot(x-o.x,z-o.z)<.4))break}
   const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),mat);l.raycast=()=>{};S.lines.add(l)}}
 this.mark(S)},
mark(S){const[x,z]=S.pr;S.probe.position.set(x,this.h(this.at(S,x,z)[0])+.25,z)},
update(){},
onParam(S,k){if(k==='q')this.draw(S,{T:S.T3,g:S.g3,api:S.api3})},
pick(S,h,C){const{x,z}=h.point;if(Math.abs(x)>8||Math.abs(z)>8)return;if(S.p.mode==='probe'){S.pr=[x,z];this.mark(S);C.api.note(clamp(Math.round(Math.hypot(...this.at(S,x,z).slice(1))),0,7),tag('اندازه‌گیری','Probe'))}
 else{if(S.ch.length>=8)return toast(L(tag('بیشینه ۸ بار','8 charges at most')));S.ch.push({x,z,s:S.p.mode==='pos'?1:-1});this.draw(S,C);C.api.note(S.p.mode==='pos'?6:1,tag('بار افزوده شد','Charge added'))}},
primary(S,C){this.reset(S,C);C.api.note(3,tag('بازنشانی بارها','Charges reset'))},
chart(S){const z=S.pr[1],pts=Array.from({length:161},(_,i)=>{const x=-8+i/10;return[x,clamp(this.at(S,x,z)[0],-60,60)]});return{x:'x (m)',y:'V',lines:[{name:tag('پتانسیل روی خط گذرنده از نقطه','V along the line through the probe'),color:'#ffc247',pts}]}},
read(S){const[V,ex,ez]=this.at(S,...S.pr);return[[tag('مکان (m)','Position (m)'),fmt(S.pr[0],1)+' , '+fmt(S.pr[1],1)],['V (volt)',fmt(V,2)],['|E| (V/m)',fmt(Math.hypot(ex,ez),2)],[tag('شمار بارها','Charges'),S.ch.length]]},
energy:()=>.3});
{const d=EXPS[EXPS.length-1],i=d.init;d.init=function(S,C){S.T3=C.T;S.g3=C.g;S.api3=C.api;i.call(this,S,C)}}

/* ---- Lorentz force, Boris integrator, q/m = 1 ---- */
EXPS.push({id:'lorentz',subj:'phys',lvl:1,glow:.5,floorY:-4,cam:{p:[9,10,13],t:[0,0,0]},
name:tag('نیروی لورنتس','Lorentz Force'),tag:tag('ذره‌ی باردار در E و B','A charge in E and B fields'),
desc:tag('میدان B (بنفش) قائم و میدان E (نارنجی) افقی است. بدون E مسیر دایره یا مارپیچ است؛ با E مرکز دایره رانش می‌کند. یکاها بی‌بعدند و q/m=1.','B (violet) is vertical, E (orange) horizontal. Without E the path is a circle or helix; with E the centre drifts. Dimensionless units, q/m=1.'),
formula:'F = q(E + v×B) ,  r = mv⊥/|q|B ,  v_d = E×B/B²',icon:'M12 3v18M12 3l-3 3M12 3l3 3M5 15c0-6 14-6 14 0s-10 5-10 1',
params:[PR('B','میدان B','Field B',.3,3,.1,1.2,true),PR('E','میدان E','Field E',0,1,.05,0,true),PR('v','سرعت عمود v⊥','Speed v⊥',.5,4,.1,2.5,true),PR('vp','سرعت موازی v∥','Speed v∥',-1,1,.1,.3,true),PB('go','پرتاب دوباره','Relaunch','primary',true)],
init(S,C){S.line=makeLine(C,1500,'#38c8ff');S.ball=makeBall(C,'#ffffff',.25,1.5);for(const[d,col]of[[[0,1,0],'#b06bff'],[[1,0,0],'#ff9f43']]){if(col==='#ff9f43'&&!S.p.E)continue;const a=new C.T.ArrowHelper(new C.T.Vector3(...d),new C.T.Vector3(-6,0,-6),3,col,.6,.35);C.g.add(a)}this.launch(S)},
launch(S){const r=S.p.v/S.p.B;S.x=[0,-2*Math.sign(S.p.vp),-r];S.v=[S.p.v,S.p.vp,0];S.t=0;S.trail=[];S.vs=series()},
boris(S,h){const v=S.v,E=S.p.E,B=S.p.B;v[0]+=E*h/2;const t=B*h/2,s=2*t/(1+t*t),px=v[0]-v[2]*t,pz=v[2]+v[0]*t;v[0]-=pz*s;v[2]+=px*s;v[0]+=E*h/2;for(let i=0;i<3;i++)S.x[i]+=v[i]*h},
update(S,dt){if(!dt)return;const n=Math.ceil(dt/.005),h=dt/n;for(let i=0;i<n;i++)this.boris(S,h);S.t+=dt;if(Math.max(...S.x.map(Math.abs))>9){this.launch(S);return}S.trail.push([...S.x]);if(S.trail.length>1500)S.trail.shift();S.trail.forEach((p,i)=>S.line.set(i,...p));S.line.flush(S.trail.length);S.ball.position.set(...S.x)},
sample(S){S.vs.add(S.t,Math.hypot(...S.v))},
chart:S=>({x:'t',y:'|v|',y0:0,lines:[{name:tag('تندی','Speed'),color:'#38c8ff',pts:S.vs.pts}]}),
pick(S,h,C){this.primary(S,C)},primary(S,C){this.launch(S);C.api.note(5,tag('پرتاب','Launch'))},
read:S=>[[tag('شعاع r','Radius r'),fmt(S.p.v/S.p.B,2)],[tag('دوره T','Period T'),fmt(TAU/S.p.B,2)],[tag('رانش E/B','Drift E/B'),fmt(S.p.E/S.p.B,2)],[tag('تندی |v|','Speed |v|'),fmt(Math.hypot(...S.v),3)]],
energy:S=>clamp(Math.hypot(...S.v)/6,.1,.8)});

/* ---- series RLC, RK4 ---- */
EXPS.push({id:'circuit',subj:'phys',lvl:1,glow:.4,floorY:-3,cam:{p:[0,12,12],t:[0,0,0]},
name:tag('مدار RLC','RLC Circuit'),tag:tag('پر شدن خازن، نوسان و تشدید','Charging, ringing & resonance'),
desc:tag('مقاومت، سیم‌پیچ و خازن سری. نقطه‌های زرد جریان‌اند، مقاومت با گرم شدن روشن می‌شود و رنگ صفحه‌های خازن بار آن است. دکمه‌ی اصلی کلید را قطع و وصل می‌کند.','A series R, L and C. Yellow dots are the current, the resistor glows as it heats, plate colour is the charge. The main button flips the switch.'),
formula:'L·di/dt + R·i + q/C = V(t) ,  ω₀ = 1/√(LC) ,  ζ = (R/2)√(C/L)',icon:'M3 12h3l1-3 2 6 2-6 1 3h3M15 7v10M18 7v10M18 12h3',
params:[PL('src','منبع','Source',[['dc','باتری 10V','10 V battery'],['ac','متناوب 10V','10 V AC']],'dc'),PR('R','R (Ω)','R (Ω)',.2,20,.2,1),PR('L','L (H)','L (H)',.05,2,.05,.5),PR('C','C (F)','C (F)',.02,.5,.01,.1),PR('f','بسامد منبع (Hz)','Source frequency (Hz)',.1,3,.01,.71),PB('go','کلید: وصل / قطع','Switch on / off','primary',true)],
init(S,C){const T=C.T;S.q=0;S.i=0;S.t=0;S.on=true;S.s=0;S.a=series(300);S.b=series(300);S.c=series(300);
 const path=this.path=[[-5,-3],[5,-3],[5,3],[-5,3]],w=makeLine(C,5,'#5b6bb5');[...path,path[0]].forEach(([x,z],i)=>w.set(i,x,0,z));w.flush();
 const box=(sx,sy,sz,x,z,col)=>{const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),new T.MeshStandardMaterial({color:col,roughness:.5,emissive:'#000000'}));m.position.set(x,0,z);C.g.add(m);return m};
 S.res=box(2.2,.6,.7,-1.5,-3,'#8a5a3a');S.p1=box(.15,1.8,1.8,5,-.45,'#8a93b8');S.p2=box(.15,1.8,1.8,5,.45,'#8a93b8');S.p1.rotation.y=S.p2.rotation.y=Math.PI/2;
 for(let k=0;k<8;k++){const m=new T.Mesh(new T.TorusGeometry(.45,.07,8,24),new T.MeshStandardMaterial({color:'#d08a4a',metalness:.6,roughness:.3}));m.position.set(-1.4+k*.4,0,3);m.rotation.y=Math.PI/2;C.g.add(m)}
 box(1,1,1.4,-5,0,'#3fe0a0');S.dots=Array.from({length:36},()=>makeBall(C,'#ffd166',.12,2));this.visual(S)},
V(S,t){return!S.on?0:S.p.src==='ac'?10*Math.sin(TAU*S.p.f*t):10},
step(S,h){const{R,L:l,C:c}=S.p,f=(t,q,i)=>[i,(this.V(S,t)-R*i-q/c)/l],t=S.t,a=f(t,S.q,S.i),b=f(t+h/2,S.q+h/2*a[0],S.i+h/2*a[1]),d=f(t+h/2,S.q+h/2*b[0],S.i+h/2*b[1]),e=f(t+h,S.q+h*d[0],S.i+h*d[1]);
 S.q+=h/6*(a[0]+2*b[0]+2*d[0]+e[0]);S.i+=h/6*(a[1]+2*b[1]+2*d[1]+e[1]);S.t+=h},
visual(S){const len=[10,6,10,6],tot=32;S.dots.forEach((m,k)=>{let u=((k/36*tot+S.s)%tot+tot)%tot,j=0;while(u>len[j]){u-=len[j];j++}const a=this.path[j],b=this.path[(j+1)%4],f=u/len[j];m.position.set(a[0]+(b[0]-a[0])*f,0,a[1]+(b[1]-a[1])*f)});
 const vc=clamp(S.q/S.p.C/10,-1,1),col=v=>v>0?[1,.36,.45]:[.22,.78,1];for(const[p,sg]of[[S.p1,1],[S.p2,-1]]){const c=col(sg*vc),k=Math.abs(vc);p.material.color.setRGB(.25+(c[0]-.25)*k,.28+(c[1]-.28)*k,.45+(c[2]-.45)*k)}
 S.res.material.emissive.setRGB(clamp(S.i*S.i*S.p.R/30,0,1),clamp(S.i*S.i*S.p.R/90,0,1),0)},
update(S,dt){if(!dt)return;const n=Math.ceil(dt/.002),h=dt/n;for(let k=0;k<n;k++)this.step(S,h);S.s+=S.i*dt*1.5;this.visual(S)},
sample(S){const{R,C:c}=S.p,vc=S.q/c,vr=R*S.i;S.a.add(S.t,vc);S.b.add(S.t,vr);S.c.add(S.t,this.V(S,S.t)-vc-vr)},
chart:S=>({x:'t (s)',y:'volt',lines:[{name:tag('خازن V_C','Capacitor V_C'),color:'#38c8ff',pts:S.a.pts},{name:tag('مقاومت V_R','Resistor V_R'),color:'#ffc247',pts:S.b.pts},{name:tag('سیم‌پیچ V_L','Inductor V_L'),color:'#ff5ecf',pts:S.c.pts}]}),
pick(S,h,C){this.primary(S,C)},primary(S,C){S.on=!S.on;C.api.note(S.on?6:2,S.on?tag('کلید وصل','Switch closed'):tag('منبع قطع','Source off'))},
read(S){const{R,L:l,C:c}=S.p,z=R/2*Math.sqrt(c/l);return[['V_C , i',fmt(S.q/c,2)+' V , '+fmt(S.i,2)+' A'],[tag('بسامد طبیعی f₀','Natural f₀'),fmt(1/(TAU*Math.sqrt(l*c)),2)+' Hz'],['ζ',fmt(z,2)+' · '+L(z<.98?tag('نوسانی','under-damped'):z>1.02?tag('کند','over-damped'):tag('بحرانی','critical'))],[tag('انرژی ذخیره','Stored energy'),fmt(l*S.i**2/2+S.q**2/(2*c),2)+' J']]},
energy:S=>clamp(Math.abs(S.i)/4,.1,.8)});
Object.assign(GUIDE,{
efield:G(1,'روی خط میانی دوقطبی کلیک کنید؛ V چقدر است و E چقدر؟','فاصله از تک‌بار را دو برابر کنید و V و E را مقایسه کنید.','Probe the mid-line of the dipole: what are V and E?','Double the distance from a single charge and compare V and E.'),
lorentz:G(1,'B را دو برابر کنید و شعاع و دوره را مقایسه کنید.','E را روشن کنید؛ رانش در کدام جهت است؟','Double B and compare radius and period.','Turn E on: which way does it drift?'),
circuit:G(1,'R را کم و زیاد کنید و سه رفتار میرایی را ببینید.','منبع متناوب بگذارید و f را به f₀ برسانید.','Vary R and find the three damping regimes.','Use AC and tune f to f₀.')});
}
EXPS.sort((a,b)=>a.lvl-b.lvl);
