/* ================= stoichiometry, gas laws, galvanic cell ================= */
{
const Rg=8.314462618,FAR=96485.33212;
const AT={H:['#f2f5ff',.22],O:['#ff4d5e',.34],N:['#3d8bff',.33],C:['#7d869c',.34]};
const MOL={H2:[['H',-.2,0],['H',.2,0]],O2:[['O',-.3,0],['O',.3,0]],N2:[['N',-.28,0],['N',.28,0]],H2O:[['O',0,0],['H',-.36,-.24],['H',.36,-.24]],NH3:[['N',0,0],['H',-.42,-.16],['H',.42,-.16],['H',0,-.44]],CH4:[['C',0,0],['H',-.36,.28],['H',.36,.28],['H',-.36,-.28],['H',.36,-.28]],CO2:[['C',0,0],['O',-.55,0],['O',.55,0]]};
/* left and right sides of each equation as [coefficient, formula] */
const RX={water:{l:[[2,'H2'],[1,'O2']],r:[[2,'H2O']]},ammonia:{l:[[1,'N2'],[3,'H2']],r:[[2,'NH3']]},methane:{l:[[1,'CH4'],[2,'O2']],r:[[1,'CO2'],[2,'H2O']]}};
const sub=f=>f.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
const side=s=>s.map(([c,f])=>(c>1?c:'')+sub(f)).join(' + ');
const react=(k,nA,nB)=>{const{l,r}=RX[k],x=Math.min(nA/l[0][0],nB/l[1][0]);return{x,left:[nA-l[0][0]*x,nB-l[1][0]*x],made:r.map(([c])=>c*x),lim:Math.abs(nA/l[0][0]-nB/l[1][0])<1e-9?-1:nA/l[0][0]<nB/l[1][0]?0:1}};
EXPS.push({id:'stoich',subj:'chem',lvl:0,glow:.15,floorY:-6,cam:{p:[0,0,19],t:[0,-1.5,0]},
name:tag('استوکیومتری','Stoichiometry'),tag:tag('واکنش‌دهنده‌ی محدودکننده','Limiting reactant'),
desc:tag('هر مولکول نماد یک مول است. چپ و بالا واکنش‌دهنده‌ها، راست فرآورده‌ها. دکمه‌ی اصلی واکنش را اجرا می‌کند.','Each molecule stands for one mole. Reactants on the left, products on the right. The main button runs the reaction.'),
formula:'ξ = min(nᵢ / νᵢ) ,  n = n₀ ± ν ξ',icon:'M4 8h5M4 16h5M11 12h9M17 9l3 3-3 3',
params:[PL('rx','واکنش','Reaction',Object.entries(RX).map(([k,v])=>{const s=side(v.l)+' → '+side(v.r);return[k,s,s]}),'water'),PR('a','مول واکنش‌دهنده‌ی اول','Moles of first reactant',0,8,1,4),PR('b','مول واکنش‌دهنده‌ی دوم','Moles of second reactant',0,12,1,4),PB('go','اجرای واکنش / از نو','React / reset','primary',true)],
init(S,C){const T=C.T;S.T=T;S.geo=new T.SphereGeometry(1,20,14);S.mat=Object.fromEntries(Object.entries(AT).map(([k,[c]])=>[k,new T.MeshStandardMaterial({color:c,roughness:.35,emissive:c,emissiveIntensity:.12})]));S.g=new T.Group();C.g.add(S.g);this.build(S)},
mol(S,f){const g=new S.T.Group();for(const[e,x,y]of MOL[f]){const m=new S.T.Mesh(S.geo,S.mat[e]);m.scale.setScalar(AT[e][1]);m.position.set(x,y,0);g.add(m)}S.g.add(g);return g},
/* molecule i of a species: rows of four inside its block */
slot:(i,cx,cy)=>[cx+(i%4-1.5)*1.5,cy-Math.floor(i/4)*1.1,0],
build(S){S.g.clear();S.run=false;S.u=0;const{rx,a,b}=S.p,{l,r}=RX[rx],o=react(rx,a,b);S.o=o;
 S.re=[a,b].map((n,j)=>Array.from({length:n},(_,i)=>{const m=this.mol(S,l[j][1]),keep=i>=n-Math.floor(o.left[j]+1e-9);m.position.set(...this.slot(i,-4.5,j?-.8:2.6));return{m,keep}}));
 S.pr=r.map(([c,f],j)=>Array.from({length:Math.floor(o.made[j]+1e-9)},(_,i)=>{const m=this.mol(S,f);m.position.set(...this.slot(i,4.5,j?-.8:2.6));m.scale.setScalar(0);return m}))},
update(S,dt){if(!S.run)return;S.u=Math.min(1,S.u+dt/2);S.re.forEach(list=>list.forEach(({m,keep},i)=>{if(!keep){m.scale.setScalar(Math.max(0,1-S.u*1.6));m.rotation.z+=dt*3}}));S.pr.forEach(list=>list.forEach(m=>m.scale.setScalar(clamp(S.u*1.8-.8,0,1))));if(S.u>=1)S.run=false},
onParam(S){this.build(S)},
chart(S){const{rx,a,b}=S.p,{l,r}=RX[rx],x=S.o.x,line=(f,y0,y1,color)=>({name:tag(sub(f),sub(f)),color,pts:[[0,y0],[x||.001,y1]]});return{x:'ξ (mol)',y:'n (mol)',y0:0,lines:[line(l[0][1],a,S.o.left[0],'#ff9f43'),line(l[1][1],b,S.o.left[1],'#38c8ff'),...r.map(([c,f],j)=>line(f,0,S.o.made[j],j?'#ff5ecf':'#3fe0a0'))]}},
pick(){},primary(S,C){if(S.u>0){this.build(S);return}S.run=true;C.api.note(S.o.x?5:1,S.o.x?tag('واکنش','Reacting'):tag('واکنشی رخ نمی‌دهد','No reaction'))},
read(S){const{rx}=S.p,{l,r}=RX[rx],o=S.o;return[[tag('محدودکننده','Limiting'),o.lim<0?L(tag('هیچ‌کدام (نسبت دقیق)','neither (exact ratio)')):sub(l[o.lim][1])],['ξ (mol)',fmt(o.x,2)],...r.map(([c,f],j)=>[sub(f)+' (mol)',fmt(o.made[j],2)]),...l.map(([c,f],j)=>[L(tag('باقی‌مانده ','Left over '))+sub(f),fmt(o.left[j],2)])]},
energy:()=>.25});

/* PV = nRT with V in litres and P in kPa */
const pressure=(n,T,V)=>n*Rg*T/V,volume=(n,T,P)=>n*Rg*T/P;
EXPS.push({id:'gaslaws',tools:{volume},subj:'chem',lvl:0,glow:.3,floorY:-6,cam:{p:[5,3,14],t:[0,-.8,0]},
name:tag('قوانین گازها','Gas Laws'),tag:tag('بویل، شارل و گی‌لوساک','Boyle, Charles & Gay-Lussac'),
desc:tag('گاز آرمانی زیر پیستون. یکی از سه کمیت را ثابت نگه دارید و رابطه‌ی دو تای دیگر را روی نمودار ببینید.','An ideal gas under a piston. Hold one quantity fixed and watch how the other two relate on the chart.'),
formula:'PV = nRT',icon:'M6 3v18h12V3M6 9h12M12 3v6',
params:[PL('law','ثابت','Held fixed',[['T','دما (بویل)','Temperature (Boyle)'],['P','فشار (شارل)','Pressure (Charles)'],['V','حجم (گی‌لوساک)','Volume (Gay-Lussac)']],'T'),PR('n','مقدار گاز n (mol)','Amount n (mol)',.5,2,.1,1),PR('T','دما T (K)','Temperature T (K)',150,600,10,300),PR('V','حجم V (L) — در فشار ثابت خودکار','Volume V (L), automatic at fixed P',10,50,1,25),PR('P','فشار P (kPa) — برای حالت فشار ثابت','Pressure P (kPa), for fixed pressure',100,300,10,100),PB('go','رفتن به قانون بعدی','Next law','primary',true)],
state(p){const{n,T,law}=p;if(law==='P'){const V=volume(n,T,p.P);return{T,V,P:p.P}}return{T,V:p.V,P:pressure(n,T,p.V)}},
init(S,C){const T=C.T,cyl=(r,h,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,48,1,m.opacity<.5),m);C.g.add(o);return o};
 const wall=cyl(2.4,9,new T.MeshStandardMaterial({color:'#aab4dd',transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false}));wall.position.y=.5;cyl(2.45,.3,new T.MeshStandardMaterial({color:'#8a93b8'})).position.y=-4.1;
 S.pis=cyl(2.3,.45,new T.MeshStandardMaterial({color:'#8a93b8',metalness:.5,roughness:.4}));S.rod=cyl(.18,3,new T.MeshStandardMaterial({color:'#8a93b8'}));
 S.pt=Array.from({length:80},()=>{const m=makeBall(C,'#38c8ff',.11,1),d=()=>Math.random()*2-1;return{m,u:[d()*.65,Math.random(),d()*.65],v:[d(),d(),d()]}});this.place(S,0)},
place(S,dt){const s=this.state(S.p),H=Math.min(9,s.V*.15),base=-3.9,speed=Math.sqrt(s.T/300),N=Math.round(S.p.n*40),col=new S.col(s.T<300?'#38c8ff':'#ffc247').lerp(new S.col(s.T<300?'#c4ecff':'#ff4d5e'),clamp(Math.abs(s.T-300)/300,0,1));
 S.pis.position.y=base+H+.22;S.rod.position.y=base+H+1.9;S.pt.forEach((q,i)=>{q.m.visible=i<N;if(i>=N)return;for(let k=0;k<3;k++){q.u[k]+=q.v[k]*speed*dt*(k===1?3/Math.max(1,H):1);const lo=k===1?0:-.68,hi=k===1?1:.68;if(q.u[k]<lo){q.u[k]=lo;q.v[k]*=-1}if(q.u[k]>hi){q.u[k]=hi;q.v[k]*=-1}}q.m.position.set(q.u[0]*2.2*1.0,base+.15+q.u[1]*(H-.3),q.u[2]*2.2);q.m.material.color.copy(col)})},
update(S,dt){this.place(S,dt)},onParam(S){this.place(S,0)},
chart(S){const{law,n}=S.p,s=this.state(S.p),pts=[];let x,y,cur;if(law==='T'){for(let V=10;V<=50;V++)pts.push([V,pressure(n,s.T,V)]);x='V (L)';y='P (kPa)';cur=[s.V,s.P]}else if(law==='P'){for(let T=0;T<=600;T+=20)pts.push([T,volume(n,T,s.P)]);x='T (K)';y='V (L)';cur=[s.T,s.V]}else{for(let T=0;T<=600;T+=20)pts.push([T,pressure(n,T,s.V)]);x='T (K)';y='P (kPa)';cur=[s.T,s.P]}
 return{x,y,y0:0,lines:[{name:tag('رابطه','Relation'),color:'#3fe0a0',pts},{color:'#ffffff',dots:true,pts:[cur,[cur[0]*1.005,cur[1]]]}]}},
pick(){},primary(S,C){S.p.law={T:'P',P:'V',V:'T'}[S.p.law];buildParams();this.place(S,0);C.api.note(4,S.p.law==='T'?tag('دما ثابت','Fixed T'):S.p.law==='P'?tag('فشار ثابت','Fixed P'):tag('حجم ثابت','Fixed V'))},
read(S){const s=this.state(S.p);return[['P (kPa)',fmt(s.P,1)],['V (L)',fmt(s.V,2)],['T (K)',fmt(s.T,0)],['PV/nT',fmt(s.P*s.V/(S.p.n*s.T),3)]]},
energy:S=>clamp(S.p.T/700,.1,.8)});
{const d=EXPS[EXPS.length-1],i=d.init;d.init=function(S,C){S.col=C.T.Color;i.call(this,S,C)}}

/* standard reduction potentials at 25 °C (V) */
const MET={Mg:{E:-2.37,z:2,c:'#cfd6e4',s:'#dfe8ff'},Zn:{E:-.76,z:2,c:'#9aa6bd',s:'#dfe8ff'},Fe:{E:-.44,z:2,c:'#7c7f8a',s:'#9fe6c0'},Ni:{E:-.25,z:2,c:'#b9b49a',s:'#3fe07a'},Cu:{E:.34,z:2,c:'#d98a4a',s:'#2f8bff'},Ag:{E:.80,z:1,c:'#eef1f8',s:'#dfe8ff'}};
const half=(m,c)=>MET[m].E+Rg*298.15/(MET[m].z*FAR)*Math.log(c);
/* E(cell) = higher half-cell potential (cathode) − lower one (anode) */
const cell=(a,ca,b,cb)=>{const ea=half(a,ca),eb=half(b,cb),left=ea<=eb;return{E:Math.abs(eb-ea),E0:Math.abs(MET[b].E-MET[a].E),left,an:left?a:b,cat:left?b:a}};
const opts=Object.keys(MET).map(k=>[k,k,k]),ION={Mg:'Mg²⁺',Zn:'Zn²⁺',Fe:'Fe²⁺',Ni:'Ni²⁺',Cu:'Cu²⁺',Ag:'Ag⁺'};
EXPS.push({id:'galvanic',subj:'chem',lvl:1,glow:.3,floorY:-6,cam:{p:[0,2,15],t:[0,-1.2,0]},
name:tag('پیل گالوانی','Galvanic Cell'),tag:tag('پتانسیل الکترود و معادله‌ی نرنست','Electrode potentials & Nernst'),
desc:tag('دو نیم‌پیل با پل نمکی. نقطه‌های زرد الکترون‌ها در سیم‌اند و از آند به کاتد می‌روند. فلزها و غلظت‌ها را تغییر دهید.','Two half-cells joined by a salt bridge. Yellow dots are electrons in the wire, going from anode to cathode. Change metals and concentrations.'),
formula:'E = E° − (RT/nF) ln Q',icon:'M4 10h6v10H4zM14 10h6v10h-6zM7 10V5h10v5',
params:[PL('a','الکترود چپ','Left electrode',opts,'Zn'),PR('ca','غلظت یون چپ (M)','Left ion (M)',.001,2,.001,1),PL('b','الکترود راست','Right electrode',opts,'Cu'),PR('cb','غلظت یون راست (M)','Right ion (M)',.001,2,.001,1),PB('go','جابه‌جایی دو نیم‌پیل','Swap the half-cells','primary',true)],
init(S,C){const T=C.T,mk=(g,c,o=1)=>{const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o===1,roughness:.4}));C.g.add(m);return m};
 S.h=[-4,4].map(x=>{const liq=mk(new T.CylinderGeometry(2,2,3,40),'#2f8bff',.35);liq.position.set(x,-2.5,0);const gl=mk(new T.CylinderGeometry(2.1,2.1,4.4,40,1,true),'#aab4dd',.14);gl.position.set(x,-1.9,0);const el=mk(new T.BoxGeometry(.8,4.4,.3),'#9aa6bd');el.position.set(x,-.7,0);return{liq,el,x}});
 mk(new T.TubeGeometry(new T.CatmullRomCurve3([[-2.8,-2.6,0],[-2.3,.4,0],[0,1,0],[2.3,.4,0],[2.8,-2.6,0]].map(v=>new T.Vector3(...v))),48,.22,12),'#8a93b8',.55);
 S.path=[[-4,1.5],[-4,3],[4,3],[4,1.5]];const w=makeLine(C,4,'#d98a4a');S.path.forEach((v,i)=>w.set(i,v[0],v[1],0));w.flush();S.e=Array.from({length:12},()=>makeBall(C,'#ffd43b',.13,2));S.lamp=makeBall(C,'#ffe9a8',.45,2);S.lamp.position.set(0,3,0);S.u=0;this.draw(S)},
draw(S){const{a,b,ca,cb}=S.p;S.c=cell(a,ca,b,cb);[[a,ca],[b,cb]].forEach(([m,c],i)=>{const h=S.h[i];h.el.material.color.set(MET[m].c);h.liq.material.color.set(MET[m].s);h.liq.material.opacity=.15+.3*Math.sqrt(clamp(c/2,0,1))});S.lamp.scale.setScalar(.3+.3*Math.min(3,S.c.E))},
along:u=>{const s=u*11;return s<1.5?[-4,1.5+s]:s<9.5?[-4+s-1.5,3]:[4,3-(s-9.5)]},
update(S,dt){const on=S.c.E>.001;S.u=(S.u+dt*(on?.06+S.c.E*.08:0))%1;S.e.forEach((m,i)=>{m.visible=on;let u=(S.u+i/12)%1;if(!S.c.left)u=1-u;const[x,y]=this.along(u);m.position.set(x,y,0)})},
onParam(S){this.draw(S)},
chart(S){const{a,b,ca,cb}=S.p,pts=[];for(let i=0;i<=60;i++){const L10=-3+i*(3+Math.log10(2))/60,c=10**L10,o=cell(a,ca,b,c),sg=half(b,c)>=half(a,ca)?1:-1;pts.push([L10,sg*o.E])}const s=half(b,cb)>=half(a,ca)?1:-1,x=Math.log10(cb);return{x:'log c',y:'E (V)',lines:[{name:tag('پتانسیل راست منهای چپ','Right minus left potential'),color:'#ffd43b',pts},{color:'#ffffff',dots:true,pts:[[x,s*S.c.E],[x+.01,s*S.c.E]]}]}},
pick(){},primary(S,C){const p=S.p;[p.a,p.b,p.ca,p.cb]=[p.b,p.a,p.cb,p.ca];buildParams();this.draw(S);C.api.note(4,tag('جابه‌جا شد','Swapped'))},
read(S){const o=S.c,on=o.E>.0005,side=i=>L(i?tag('چپ','left'):tag('راست','right'));return[['E (V)',fmt(o.E,3)],['E° (V)',fmt(o.E0,2)],[tag('آند (اکسایش)','Anode (oxidation)'),on?`${o.an} (${side(o.left)})`:'—'],[tag('کاتد (کاهش)','Cathode (reduction)'),on?`${ION[o.cat]} (${side(!o.left)})`:'—']]},
energy:S=>clamp(S.c.E/3,.1,.8),tools:{MET}});
Object.assign(GUIDE,{
stoich:G(1,'۴ مول H₂ و ۴ مول O₂: کدام تمام می‌شود و چقدر می‌ماند؟','نسبتی پیدا کنید که هیچ‌چیز باقی نماند.','4 mol H₂ with 4 mol O₂: which runs out, and what is left?','Find a ratio that leaves nothing over.'),
gaslaws:G(1,'در دمای ثابت حجم را نصف کنید؛ فشار چند برابر می‌شود؟','در فشار ثابت خط V–T را تا صفر کلوین دنبال کنید.','At fixed T halve the volume; what happens to P?','At fixed P follow the V–T line to zero kelvin.'),
galvanic:G(1,'پیل Zn–Cu را بسازید و غلظت Cu²⁺ را کم کنید.','دو الکترود هم‌جنس با غلظت‌های متفاوت هم ولتاژ می‌دهند؟','Build the Zn–Cu cell and lower the Cu²⁺ concentration.','Do two identical metals at different concentrations give a voltage?')});
}
EXPS.sort((a,b)=>a.lvl-b.lvl);
