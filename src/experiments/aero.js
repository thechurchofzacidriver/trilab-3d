/* ================= aerospace: standard atmosphere, airspeeds, lift & drag, rockets =================
   Physics adapted from the user's AeroLab Pro (ISA layer integration, Rayleigh pitot CAS, parabolic drag polar)
   and re-checked here against the US Standard Atmosphere 1976 layer table. Not a copy: new scenes, new rocket model. */
{
const rad=d=>d*Math.PI/180;
const g0=9.80665,Rgas=287.05287,GAM=1.4,Re=6356766/* geopotential radius (m) */,HTOP=84852,HMIN=-610,P0=101325,T0=288.15,RHO0=P0/(Rgas*T0),A0=Math.sqrt(GAM*Rgas*T0);
/* US Standard Atmosphere 1976: [base geopotential height (m), base temperature (K), lapse rate dT/dH (K/m)] */
const LAY=[[0,288.15,-.0065],[11000,216.65,0],[20000,216.65,.001],[32000,228.65,.0028],[47000,270.65,0],[51000,270.65,-.0028],[71000,214.65,-.002]];
const LNAME=[tag('تروپوسفر','Troposphere'),tag('تروپوپاز (هم‌دما)','Tropopause (isothermal)'),tag('استراتوسفر پایین','Lower stratosphere'),tag('استراتوسفر بالا','Upper stratosphere'),tag('استراتوپاز (هم‌دما)','Stratopause (isothermal)'),tag('مزوسفر پایین','Lower mesosphere'),tag('مزوسفر بالا','Upper mesosphere')];
const LCOL=['#22d3ee','#3b82f6','#6366f1','#a855f7','#ff4fd8','#ffab2e','#ff3b52'];
/* pressure ratio across a layer piece of thickness dh whose base temperature is Tb and lapse rate L */
const pr=(Tb,L,dh)=>Math.abs(L)<1e-12?Math.exp(-g0*dh/(Rgas*Tb)):Math.pow(1+L*dh/Tb,-g0/(Rgas*L));
/* state at geopotential height H (m); dT shifts the whole temperature profile (a non-standard day) */
const atH=(H,dT=0)=>{const h=clamp(H,HMIN,HTOP);let p=P0,k=0;
 while(k<6&&h>=LAY[k+1][0]){p*=pr(LAY[k][1]+dT,LAY[k][2],LAY[k+1][0]-LAY[k][0]);k++}
 const[hb,Tb0,L]=LAY[k],Tb=Tb0+dT,T=Tb+L*(h-hb);p*=pr(Tb,L,h-hb);
 return{H:h,k,T,p,rho:p/(Rgas*T),a:Math.sqrt(GAM*Rgas*T),mu:1.458e-6*Math.pow(T,1.5)/(T+110.4)}};
const toH=z=>Re*z/(Re+z),toZ=H=>Re*H/(Re-H);
const atZ=(z,dT=0)=>atH(toH(z),dT);
/* both p and rho fall monotonically with height, so a bisection inverts them */
const invert=(f,y)=>{let lo=HMIN,hi=HTOP;for(let i=0;i<60;i++){const m=(lo+hi)/2;f(m)>y?lo=m:hi=m}return(lo+hi)/2};
const pressureAlt=p=>invert(H=>atH(H).p,p),densityAlt=rho=>invert(H=>atH(H).rho,rho);
/* airspeeds: CAS from the compressible pitot pressure qc (Rayleigh formula above M=1) */
const speedsOf=(at,tas)=>{const M=tas/at.a,eas=tas*Math.sqrt(at.rho/RHO0);let qc;
 if(M<=1)qc=at.p*(Math.pow(1+.2*M*M,3.5)-1);
 else qc=at.p*(Math.pow((GAM+1)**2*M*M/(4*GAM*M*M-2*(GAM-1)),GAM/(GAM-1))*(1-GAM+2*GAM*M*M)/(GAM+1)-1);
 return{tas,eas,cas:A0*Math.sqrt(5*(Math.pow(qc/P0+1,2/7)-1)),M,qc,q:.5*at.rho*tas*tas}};
/* level steady flight at load factor n, parabolic drag polar CD = CD0 + k CL², Oswald e = 0.8 */
const OSW=.8;
const aeroOf=(at,p,V)=>{const W=p.mass*g0,L=p.n*W,k=1/(Math.PI*p.AR*OSW),q=.5*at.rho*V*V,CL=L/(q*p.S),CD=p.CD0+k*CL*CL,D=q*p.S*CD,CLmd=Math.sqrt(p.CD0/k);
 return{W,L,k,q,CL,CD,D,Dp:q*p.S*p.CD0,Di:q*p.S*k*CL*CL,LD:CL/CD,P:D*V,stall:CL>p.CLmax,Vst:Math.sqrt(2*L/(at.rho*p.S*p.CLmax)),Vmd:Math.sqrt(2*L/(at.rho*p.S*CLmd)),LDmax:1/(2*Math.sqrt(p.CD0*k))}};
/* vertical rocket, no drag, gravity falls as 1/r²; RK4 in time, mass is linear during the burn.
   p: m0, mf (kg), isp (s), F (N). Stops at apogee or at 1000 km. */
const RE=6371e3,gAt=h=>g0*(RE/(RE+h))**2;
const rocketTraj=p=>{const ve=p.isp*g0,md=p.F/ve,tb=(p.m0-p.mf)/md,lift=p.F>p.m0*g0,pts=[[0,0,0,p.m0]];
 const out={ve,md,tb,lift,pts,MR:p.m0/p.mf,dv:ve*Math.log(p.m0/p.mf),vbo:0,hbo:0,apo:0,capped:false};if(!lift){out.T=Math.min(tb,60);return out}
 let burn=true;const acc=(t,h,v)=>(burn?p.F/(p.m0-md*Math.min(t,tb)):0)-gAt(h);
 let t=0,h=0,v=0,got=false;
 while(pts.length<9000){burn=t<tb-1e-9;const dt=t<tb-1e-9?Math.min(.5,tb-t):.5,
  k1h=v,k1v=acc(t,h,v),k2h=v+dt/2*k1v,k2v=acc(t+dt/2,h+dt/2*k1h,v+dt/2*k1v),k3h=v+dt/2*k2v,k3v=acc(t+dt/2,h+dt/2*k2h,v+dt/2*k2v),k4h=v+dt*k3v,k4v=acc(t+dt,h+dt*k3h,v+dt*k3v);
  h+=dt/6*(k1h+2*k2h+2*k3h+k4h);v+=dt/6*(k1v+2*k2v+2*k3v+k4v);t+=dt;
  pts.push([t,h,v,t<tb?p.m0-md*t:p.mf]);
  if(!got&&t>=tb-1e-6){got=true;out.vbo=v;out.hbo=h}
  if(t>tb&&v<=0)break;if(h>1e6){out.capped=true;break}}
 const last=pts[pts.length-1];out.apo=Math.max(...pts.map(q=>q[1]));out.T=last[0];return out};
globalThis.aero&&Object.assign(globalThis.aero,{atH,atZ,toH,toZ,speedsOf,aeroOf,rocketTraj,pressureAlt,densityAlt,LAY,RHO0,A0,P0,T0,g0,GAM,Rgas,Re});

const Y=h=>-5.5+10*Math.pow(clamp(h,0,HTOP)/HTOP,.55);          /* column height: compressed so all layers are visible */
const Yinv=y=>HTOP*Math.pow(clamp((y+5.5)/10,0,1),1/.55);
const dull=m=>{m.raycast=()=>{};return m};
const arrow=(C,c)=>{const a=new C.T.ArrowHelper(new C.T.Vector3(1,0,0),new C.T.Vector3(),1,c,.4,.3);C.g.add(a);return a};
const aim=(a,V,o,dx,dy,len)=>{a.visible=len>.05;if(!a.visible)return;a.position.set(o[0],o[1],o[2]||0);a.setDirection(V.set(dx,dy,0).normalize());a.setLength(len,Math.min(.4,len*.35),.28)};
/* a small aeroplane that points along +x; recolour with paint() */
const plane=(C,col)=>{const T=C.T,g=new T.Group(),mats=[],M=(geo)=>{const mt=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.2,roughness:.4}),m=dull(new T.Mesh(geo,mt));mats.push(mt);g.add(m);return m};
 const fus=M(new T.CylinderGeometry(.28,.2,3.2,18));fus.rotation.z=Math.PI/2;
 const nose=M(new T.ConeGeometry(.28,.8,18));nose.rotation.z=-Math.PI/2;nose.position.x=2;
 M(new T.BoxGeometry(.9,.08,5)).position.set(.1,0,0);
 M(new T.BoxGeometry(.5,.06,1.8)).position.set(-1.5,.1,0);
 M(new T.BoxGeometry(.6,.8,.06)).position.set(-1.5,.45,0);
 g.userData.paint=c=>mats.forEach(m=>{m.color.set(c);m.emissive.set(c)});C.g.add(g);return g};

/* ---------- 1 · standard atmosphere ---------- */
const QS=[['T','دما T (K)','Temperature T (K)'],['p','log₁₀ فشار p (Pa)','log₁₀ pressure p (Pa)'],['rho','log₁₀ چگالی ρ (kg/m³)','log₁₀ density ρ (kg/m³)'],['a','تندی صوت a (m/s)','Speed of sound a (m/s)']];
const qval=(at,q)=>q==='T'?at.T:q==='p'?Math.log10(at.p):q==='rho'?Math.log10(at.rho):at.a;
EXPS.push({id:'isa',tools:{atZ,atH},subj:'phys',lvl:0,glow:.3,floorY:-5.6,cam:{p:[9,1,14],t:[0,-.8,0]},
name:tag('جو استاندارد ISA','Standard Atmosphere (ISA)'),tag:tag('دما، فشار و چگالی تا ۸۶ کیلومتر','Temperature, pressure & density to 86 km'),
desc:tag('ستون جو در هفت لایه‌ی رنگی؛ ارتفاع برای دیده‌شدن همه‌ی لایه‌ها فشرده شده است. منحنی طلایی دما و منحنی آبی چگالی (لگاریتمی) است. روی ستون کلیک کنید تا ارتفاع عوض شود. «روز غیراستاندارد» کل نمودار دما را بالا یا پایین می‌برد.','The atmosphere as seven coloured layers; height is compressed so every layer shows. The gold curve is temperature and the blue one density (log). Click the column to change altitude. A “non-standard day” shifts the whole temperature profile.'),
formula:'T = Tb + L(H − Hb) ,  p/pb = (T/Tb)^(−g₀/(R L)) ,  p = ρRT',icon:'M4 20h16M6 16h12M8 12h8M10 8h4M12 4v0',
params:[PR('alt','ارتفاع هندسی (km)','Geometric altitude (km)',0,86,.5,11),PR('dT','انحراف روز از استاندارد (K)','Day offset from standard (K)',-40,40,5,0),PL('q','کمیت نمودار','Chart quantity',QS.map(x=>[x[0],x[1],x[2]]),'T')],
init(S,C){const T=C.T;S.cyl=[];
 LAY.forEach((l,k)=>{const h0=l[0],h1=k<6?LAY[k+1][0]:HTOP,m=new T.Mesh(new T.CylinderGeometry(1.5,1.5,Y(h1)-Y(h0),48,1,true),new T.MeshBasicMaterial({color:LCOL[k],transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false}));m.position.y=(Y(h0)+Y(h1))/2;m.userData.k=k;C.g.add(m);S.cyl.push(m)});
 for(let k=0;k<=7;k++){const r=makeLine(C,49,k<7?LCOL[k]:'#ff3b52'),y=Y(k<7?LAY[k][0]:HTOP);for(let i=0;i<=48;i++)r.set(i,1.5*Math.cos(i*Math.PI/24),y,1.5*Math.sin(i*Math.PI/24));r.flush();r.l.material.transparent=true;r.l.material.opacity=.55}
 S.cT=makeLine(C,121,'#ffcc55');S.cR=makeLine(C,121,'#38c8ff');S.ball=makeBall(C,'#ffffff',.2,1.4);S.ring=makeLine(C,49,'#ffffff');
 const ax=makeLine(C,2,'#555d85');ax.set(0,0,Y(0),0);ax.set(1,0,Y(HTOP),0);ax.flush();this.profiles(S);this.place(S)},
profiles(S){for(let i=0;i<=120;i++){const H=HTOP*i/120,a=atH(H,S.p.dT),y=Y(H);S.cT.set(i,2.2+(a.T-150)/190*2.4,y,0);S.cR.set(i,-2.2-(1+Math.log10(a.rho/RHO0)/5.4)*2.4,y,0)}S.cT.flush();S.cR.flush()},
place(S){const H=toH(S.p.alt*1e3),y=Y(H);S.H=H;S.at=atH(H,S.p.dT);S.ball.position.set(0,y,0);for(let i=0;i<=48;i++)S.ring.set(i,1.65*Math.cos(i*Math.PI/24),y,1.65*Math.sin(i*Math.PI/24));S.ring.flush()},
update(S,dt,t){S.ball.scale.setScalar(.2*(1+.2*Math.sin(t*4)))},
onParam(S,k){if(k==='dT')this.profiles(S);this.place(S)},
pick(S,h){const hit=S.cyl.some(m=>m===h.object);if(!hit)return;const z=toZ(Yinv(h.point.y));S.p.alt=clamp(Math.round(z/500)/2,0,86);buildParams();this.place(S)},
chart(S){const f=(q)=>Array.from({length:87},(_,i)=>{const z=i*1000;return[i,qval(atZ(Math.min(z,86000),S.p.dT),q)]}),a=S.at;
 return{x:'z (km)',y:S.p.q==='T'?'K':S.p.q==='a'?'m/s':'log₁₀',lines:[{name:tag(QS.find(x=>x[0]===S.p.q)[1],QS.find(x=>x[0]===S.p.q)[2]),color:'#38c8ff',pts:f(S.p.q)},{color:'#ffffff',dots:true,pts:[[S.p.alt,qval(a,S.p.q)],[S.p.alt+.01,qval(a,S.p.q)]]}]}},
read(S){const a=S.at;return[[tag('ارتفاع ژئوپتانسیل H (km)','Geopotential height H (km)'),fmt(a.H/1e3,2)],[tag('لایه','Layer'),L(LNAME[a.k])],['T (K)',fmt(a.T,1)+' ('+fmt(a.T-273.15,1)+' °C)'],['p (Pa)',fmt(a.p,a.p<10?3:1)],['ρ (kg/m³)',a.rho<.01?a.rho.toExponential(3):fmt(a.rho,4)],[tag('تندی صوت (m/s)','Speed of sound (m/s)'),fmt(a.a,1)],['p/p₀ (%)',fmt(a.p/P0*100,a.p/P0<.01?4:2)]]},
energy:()=>.2});

/* ---------- 2 · airspeeds ---------- */
EXPS.push({id:'speeds',tools:{atZ,speedsOf},subj:'phys',lvl:1,glow:.3,floorY:-3.2,cam:{p:[1,4,15],t:[1,0,0]},
name:tag('TAS، EAS، CAS و ماخ','TAS, EAS, CAS & Mach'),tag:tag('چرا خلبان سرعت واقعی را نمی‌خواند؟','Why the pilot does not read true speed'),
desc:tag('سه میله‌ی افقی: سرعت واقعی TAS (فیروزه‌ای)، معادل EAS (طلایی) و کالیبره‌ی نشان‌داده‌شده CAS (صورتی). با رفتن به بالا هوا رقیق می‌شود و برای همان TAS دو میله‌ی دیگر کوتاه می‌شوند. بالای ماخ ۱ مخروط ماخ ظاهر می‌شود.','Three horizontal bars: true airspeed TAS (cyan), equivalent EAS (gold) and calibrated CAS (pink, what the instrument shows). Climb and the air thins, so for the same TAS the other two bars shrink. Above Mach 1 a Mach cone appears.'),
formula:'EAS = TAS √(ρ/ρ₀) ,  M = TAS/a ,  CAS = a₀√{5[(q_c/p₀ + 1)^(2/7) − 1]}',icon:'M3 17h18M5 13l4-6 4 6 4-3',
params:[PR('alt','ارتفاع هندسی (km)','Geometric altitude (km)',0,30,.5,8),PR('dT','انحراف روز از استاندارد (K)','Day offset from standard (K)',-30,30,5,0),PR('tas','سرعت واقعی TAS (m/s)','True airspeed TAS (m/s)',20,650,5,220)],
init(S,C){const T=C.T;S.pl=plane(C,'#cfe8ff');S.bars=['#38c8ff','#ffcc55','#ff5ecf'].map((c,i)=>{const m=dull(new T.Mesh(new T.BoxGeometry(1,.28,.28),new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.5})));m.position.set(0,-1.4-i*.55,0);C.g.add(m);return m});
 S.cone=dull(new T.Mesh(new T.ConeGeometry(1,1,40,1,true),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false})));C.g.add(S.cone);this.place(S)},
place(S){const at=atZ(S.p.alt*1e3,S.p.dT),sp=speedsOf(at,S.p.tas);S.at=at;S.sp=sp;S.hp=pressureAlt(at.p);S.hd=densityAlt(at.rho);
 S.pl.position.set(0,.6,0);[sp.tas,sp.eas,sp.cas].forEach((v,i)=>{S.bars[i].scale.x=Math.max(.02,v/70);S.bars[i].position.x=v/140-1.6});
 const sup=sp.M>1;S.cone.visible=sup;if(sup){const ang=Math.asin(1/sp.M),len=3.4,r=Math.tan(ang)*len;S.cone.scale.set(r,len,r);S.cone.rotation.z=-Math.PI/2;S.cone.position.set(2.4-len/2,.6,0)}},
update(S,dt,t){S.pl.position.y=.6+.06*Math.sin(t*2)},
onParam(S){this.place(S)},
chart(S){const rows=Array.from({length:61},(_,i)=>{const z=i*500,sp=speedsOf(atZ(z,S.p.dT),S.p.tas);return[z/1e3,sp]});
 return{x:'z (km)',y:'m/s',lines:[{name:'TAS',color:'#38c8ff',pts:rows.map(([z,s])=>[z,s.tas])},{name:'EAS',color:'#ffcc55',pts:rows.map(([z,s])=>[z,s.eas])},{name:'CAS',color:'#ff5ecf',pts:rows.map(([z,s])=>[z,s.cas])},{color:'#ffffff',dots:true,pts:[[S.p.alt,S.sp.cas],[S.p.alt+.01,S.sp.cas]]}]}},
read(S){const s=S.sp;return[['TAS (m/s)',fmt(s.tas,1)],['EAS (m/s)',fmt(s.eas,1)],['CAS (m/s)',fmt(s.cas,1)],[tag('عدد ماخ','Mach number'),fmt(s.M,3)],[tag('ارتفاع فشاری (m)','Pressure altitude (m)'),fmt(S.hp,0)],[tag('ارتفاع چگالی (m)','Density altitude (m)'),fmt(S.hd,0)],[tag('فشار دینامیک q (Pa)','Dynamic pressure q (Pa)'),fmt(s.q,0)]]},
energy:S=>clamp(S.sp.M/2,.1,.8)});

/* ---------- 3 · lift, drag and stall ---------- */
EXPS.push({id:'flight',tools:{atZ,aeroOf},subj:'phys',lvl:1,glow:.3,floorY:-3.6,cam:{p:[0,3,14],t:[0,0,0]},
name:tag('برآ، پسا و واماندگی','Lift, Drag & Stall'),tag:tag('قطار درگ و کمینه‌ی سرعت پرواز','The drag curve and minimum flight speed'),
desc:tag('پرواز تراز و پایدار: برآ برابر nW و رانش برابر پسا. سفید وزن، فیروزه‌ای برآ، صورتی پسا و طلایی رانش است (پیکان پسا و رانش ۱۰ برابر بزرگ‌نمایی شده‌اند). اگر CL لازم از CLmax بیشتر شود هواپیما می‌لرزد و قرمز می‌شود: واماندگی.','Steady level flight: lift equals nW and thrust equals drag. White is weight, cyan lift, pink drag, gold thrust (drag and thrust arrows are magnified ×10). If the required CL exceeds CLmax the plane shakes and turns red: a stall.'),
formula:'L = nW = ½ρV²S·C_L ,  C_D = C_D0 + C_L²/(π·AR·e) ,  V_stall = √(2nW/(ρ S C_Lmax))',icon:'M3 15l6-2 3-6 3 6 6 2-9 2z',
params:[PR('alt','ارتفاع هندسی (km)','Geometric altitude (km)',0,15,.5,2),PR('tas','سرعت TAS (m/s)','True airspeed TAS (m/s)',25,300,5,70),PR('mass','جرم (kg)','Mass (kg)',500,20000,100,1200),PR('S','مساحت بال (m²)','Wing area (m²)',8,60,1,16),PR('AR','کشیدگی بال AR','Aspect ratio AR',4,20,.5,7.5),PR('n','ضریب بار n','Load factor n',1,6,.1,1),PR('CLmax','CLmax','CLmax',1,2.8,.1,1.6),PR('CD0','CD0 (پسای مضر)','CD0 (parasite drag)',.015,.06,.001,.028)],
init(S,C){S.V=new C.T.Vector3();S.pl=plane(C,'#cfe8ff');S.W=arrow(C,'#ffffff');S.Lf=arrow(C,'#38c8ff');S.D=arrow(C,'#ff5ecf');S.Th=arrow(C,'#ffcc55');this.place(S)},
place(S){const at=atZ(S.p.alt*1e3),a=aeroOf(at,S.p,S.p.tas);S.at=at;S.a=a;const k=2/(S.p.mass*g0),o=[0,.3,0],dl=clamp(a.D*k*10,.25,3.2);
 aim(S.W,S.V,o,0,-1,2);aim(S.Lf,S.V,o,0,1,clamp(a.L*k,.3,5));aim(S.D,S.V,[-1.4,.3,0],-1,0,dl);aim(S.Th,S.V,[1.7,.3,0],1,0,dl);S.pl.userData.paint(a.stall?'#ff5a5a':'#cfe8ff')},
update(S,dt,t){S.pl.position.y=.05*Math.sin(t*2);S.pl.rotation.z=S.a.stall?.1*Math.sin(t*22):0;S.pl.rotation.x=S.a.stall?.06*Math.sin(t*17):0},
onParam(S){this.place(S)},
chart(S){const a=S.a,p=S.p,lo=Math.max(12,a.Vst*.95),hi=Math.max(a.Vmd*3,lo*2),at=S.at,rows=Array.from({length:60},(_,i)=>{const V=lo+(hi-lo)*i/59;return[V,aeroOf(at,p,V)]});
 return{x:'V (m/s)',y:'kN',lines:[{name:tag('پسای کل','Total drag'),color:'#ff5ecf',pts:rows.map(([V,r])=>[V,r.D/1e3])},{name:tag('پسای مضر','Parasite'),color:'#ffcc55',pts:rows.map(([V,r])=>[V,r.Dp/1e3])},{name:tag('پسای القایی','Induced'),color:'#38c8ff',pts:rows.map(([V,r])=>[V,r.Di/1e3])},{color:'#ffffff',dots:true,pts:[[p.tas,a.D/1e3],[p.tas+.1,a.D/1e3]]}]}},
read(S){const a=S.a;return[['CL',fmt(a.CL,3)+(a.stall?' ⚠':'')],['CD',fmt(a.CD,4)],['L/D',fmt(a.LD,1)+' / '+fmt(a.LDmax,1)+' max'],[tag('پسا (N)','Drag (N)'),fmt(a.D,0)],[tag('توان لازم (kW)','Power required (kW)'),fmt(a.P/1e3,1)],[tag('سرعت واماندگی (m/s)','Stall speed (m/s)'),fmt(a.Vst,1)],[tag('سرعت کمینه‌ی پسا (m/s)','Minimum-drag speed (m/s)'),fmt(a.Vmd,1)],[tag('وضعیت','Status'),L(a.stall?tag('واماندگی','Stalled'):tag('پرواز ممکن','Flying'))]]},
energy:S=>S.a.stall?.7:.25});

/* ---------- 4 · rocket equation ---------- */
EXPS.push({id:'rocket',tools:{rocketTraj},subj:'phys',lvl:1,glow:.4,floorY:-5.4,cam:{p:[6,2,14],t:[0,0,0]},
name:tag('راکت و معادله‌ی تسیولکوفسکی','Rocket & the Tsiolkovsky Equation'),tag:tag('Δv از نسبت جرمی و ضربه‌ی ویژه','Δv from mass ratio and specific impulse'),
desc:tag('پرتاب عمودی بدون پسای هوا؛ گرانش با ارتفاع کم می‌شود. ارتفاع نمایش با مقیاس خودکار جا می‌گیرد و زمان تند شده است. اگر رانش از وزن کمتر باشد راکت از جا بلند نمی‌شود. نمودار Δv ایده‌آل را برای سه ضربه‌ی ویژه نشان می‌دهد.','A vertical launch with no air drag; gravity weakens with height. The displayed height is auto-scaled and time is sped up. If thrust is below weight the rocket never leaves the pad. The chart shows ideal Δv for three specific impulses.'),
formula:'Δv = I_sp g₀ ln(m₀/m_f) ,  ṁ = F/(I_sp g₀) ,  TWR = F/(m₀g₀)',icon:'M12 3c3 3 4 7 3 12h-6c-1-5 0-9 3-12zM9 17l-3 3M15 17l3 3',
params:[PR('m0','جرم اولیه (t)','Initial mass (t)',2,60,1,12),PR('mf','جرم پایانی (t)','Final mass (t)',.5,30,.5,3),PR('isp','ضربه‌ی ویژه (s)','Specific impulse (s)',200,460,5,300),PR('F','رانش (kN)','Thrust (kN)',30,1500,10,180),PB('go','پرتاب دوباره','Launch again','primary',true)],
traj(S){const m0=S.p.m0*1e3,mf=Math.min(S.p.mf,S.p.m0*.97)*1e3;S.tr=rocketTraj({m0,mf,isp:S.p.isp,F:S.p.F*1e3})},
init(S,C){const T=C.T;this.traj(S);const g=new T.Group(),M=(geo,c,e=.2)=>{const m=dull(new T.Mesh(geo,new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:e,roughness:.4})));g.add(m);return m};
 M(new T.CylinderGeometry(.3,.3,1.6,20),'#e8eefc');M(new T.ConeGeometry(.3,.6,20),'#ff5ecf').position.y=1.1;
 for(let i=0;i<4;i++){const f=M(new T.BoxGeometry(.5,.5,.05),'#38c8ff');f.position.set(Math.cos(i*Math.PI/2)*.3,-.65,Math.sin(i*Math.PI/2)*.3);f.rotation.y=-i*Math.PI/2}
 S.flame=M(new T.ConeGeometry(.22,1,16),'#ffb454',1.4);S.flame.rotation.x=Math.PI;S.flame.position.y=-1.3;C.g.add(g);S.rk=g;
 const pad=dull(new T.Mesh(new T.CylinderGeometry(1.2,1.2,.12,32),new T.MeshStandardMaterial({color:'#3b4578'})));pad.position.y=-5.4;C.g.add(pad);S.trail=makeLine(C,400,'#ffb454');this.reset(S)},
reset(S){S.tt=0;S.hold=0;this.place(S)},
at(S,t){const P=S.tr.pts;let lo=0,hi=P.length-1;if(t>=P[hi][0])return P[hi];while(hi-lo>1){const m=(lo+hi)>>1;P[m][0]<=t?lo=m:hi=m}const u=(t-P[lo][0])/Math.max(1e-9,P[hi][0]-P[lo][0]),a=P[lo],b=P[hi];return[t,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u]},
place(S){const tr=S.tr,st=this.at(S,S.tt),sc=9.5/Math.max(tr.apo,2e3),y=-5.2+st[1]*sc+.9;S.st=st;
 S.rk.position.set(tr.lift?0:.03*Math.sin(S.tt*60),y,0);S.flame.visible=S.tt<tr.tb;S.flame.scale.set(1,.7+.5*Math.sin(S.tt*40+1)**2,1);
 const n=Math.min(399,Math.floor(S.tt/Math.max(.5,tr.T/400)));for(let i=0;i<=n;i++){const q=this.at(S,i*Math.max(.5,tr.T/400));S.trail.set(i,-.6,-5.2+q[1]*sc,0)}S.trail.flush(n+1)},
update(S,dt){const tr=S.tr,T=Math.max(tr.T,tr.tb,1),k=T/10;if(S.tt<T)S.tt=Math.min(T,S.tt+dt*k);else{S.hold+=dt;if(S.hold>1.4)this.reset(S);return}this.place(S)},
onParam(S){this.traj(S);this.reset(S)},primary(S){this.reset(S)},pick(){},
chart(S){const tr=S.tr,mr=tr.MR,top=Math.max(20,mr*1.15),line=isp=>Array.from({length:41},(_,i)=>{const r=1+(top-1)*i/40;return[r,isp*g0*Math.log(r)/1e3]});
 return{x:'m₀/m_f',y:'Δv (km/s)',lines:[{name:'Isp 250 s',color:'#8892c8',pts:line(250)},{name:'Isp 350 s',color:'#38c8ff',pts:line(350)},{name:'Isp 450 s',color:'#3fe0a0',pts:line(450)},{name:tag('این پرتاب (ایده‌آل)','This launch (ideal)'),color:'#ffffff',dots:true,pts:[[mr,tr.dv/1e3],[mr+.05,tr.dv/1e3]]},{name:tag('سرعت واقعی در پایان سوزش','Real burnout speed'),color:'#ff5ecf',dots:true,pts:[[mr,tr.vbo/1e3],[mr+.05,tr.vbo/1e3]]}]}},
read(S){const t=S.tr,twr=S.p.F*1e3/(S.p.m0*1e3*g0);return[[tag('نسبت جرمی','Mass ratio'),fmt(t.MR,2)],[tag('Δv ایده‌آل (km/s)','Ideal Δv (km/s)'),fmt(t.dv/1e3,3)],['TWR',fmt(twr,2)+(t.lift?'':' ⚠')],[tag('زمان سوزش (s)','Burn time (s)'),fmt(t.tb,0)],[tag('سرعت پایان سوزش (km/s)','Burnout speed (km/s)'),fmt(t.vbo/1e3,3)],[tag('افت گرانشی (km/s)','Gravity loss (km/s)'),t.lift?fmt((t.dv-t.vbo)/1e3,3):'—'],[tag('ارتفاع پایان سوزش (km)','Burnout height (km)'),fmt(t.hbo/1e3,1)],[tag('اوج پرواز (km)','Apogee (km)'),t.lift?fmt(t.apo/1e3,1)+(t.capped?' (≥)':''):L(tag('بلند نمی‌شود','no liftoff'))]]},
energy:S=>S.tr.lift&&S.tt<S.tr.tb?.8:.2});

Object.assign(GUIDE,{
isa:G(1,'ارتفاع را ۱۱ و بعد ۲۰ کیلومتر بگذارید؛ دما چرا در این بازه ثابت است؟','روز را ۲۰ کلوین گرم‌تر کنید؛ فشار و چگالی در همان ارتفاع چه می‌شوند؟','Set the altitude to 11 km and then 20 km; why does the temperature stay flat in between?','Make the day 20 K warmer; what happens to pressure and density at the same height?'),
speeds:G(1,'TAS را ثابت نگه دارید و بالا بروید؛ کدام میله زودتر کوتاه می‌شود؟','TAS را تا بالای ماخ ۱ ببرید و مخروط را ببینید.','Hold TAS fixed and climb; which bar shrinks first?','Push TAS past Mach 1 and watch the cone.'),
flight:G(1,'سرعت را آرام کم کنید تا واماندگی؛ سپس ضریب بار را ۲ کنید و دوباره امتحان کنید.','در نمودار، سرعت کمینه‌ی پسا را پیدا کنید؛ چرا آنجا پسای القایی و مضر برابرند؟','Slow down until the stall; then set n = 2 and repeat.','Find the minimum-drag speed on the chart; why are induced and parasite drag equal there?'),
rocket:G(1,'جرم پایانی را نصف کنید؛ Δv چقدر عوض می‌شود؟ ضربه‌ی ویژه را دو برابر کنید و مقایسه کنید.','رانش را کم کنید؛ افت گرانشی چرا زیاد می‌شود؟','Halve the final mass; how much does Δv change? Double I_sp and compare.','Lower the thrust; why does the gravity loss grow?')});
}
