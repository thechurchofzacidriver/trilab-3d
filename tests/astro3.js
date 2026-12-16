// Checks src/experiments/astro3.js (orbital elements, H–R diagram) and the data in data/hr_stars.json.
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../src/experiments/astro3.js'),'utf8');
globalThis.astro3={};globalThis.HRSTARS=require('../data/hr_stars.json');
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
eval(src);
const A=globalThis.astro3;let bad=0;
const near=(n,v,ref,tol)=>{const p=Math.abs(v-ref)<=tol;if(!p)bad++;console.log(p?'ok  ':'FAIL',n,v,'expected',ref)};
const yes=(n,c)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n)};
const len=a=>Math.hypot(...a),dang=(a,b)=>Math.abs(((a-b+540)%360)-180);
/* round trip on many random orbits, plus the invariants of two-body motion */
{let seed=7;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;let worst=0,inv=0;
 for(let k=0;k<2000;k++){const a=(.3+30*rnd())*A.AU,e=.001+.89*rnd(),i=.1+179.8*rnd(),O=360*rnd(),w=360*rnd(),nu=360*rnd(),s=A.coe2rv(a,e,i,O,w,nu),el=A.rv2coe(s.r,s.v);
  worst=Math.max(worst,Math.abs(el.a/a-1),Math.abs(el.e-e),Math.abs(el.i-i),dang(el.O,O),dang(el.w,w),dang(el.nu,nu));
  inv=Math.max(inv,Math.abs((len(s.v)**2/2-A.MU/len(s.r))/(-A.MU/(2*a))-1))}
 yes('rv2coe inverts coe2rv (worst '+worst.toExponential(1)+')',worst<1e-6);yes('vis-viva energy',inv<1e-9)}
/* independent check: the perifocal basis written out directly */
{const d=Math.PI/180,O=40*d,i=25*d,w=70*d,P=[Math.cos(O)*Math.cos(w)-Math.sin(O)*Math.sin(w)*Math.cos(i),Math.sin(O)*Math.cos(w)+Math.cos(O)*Math.sin(w)*Math.cos(i),Math.sin(w)*Math.sin(i)],s=A.coe2rv(1,0.2,25,40,70,0);
 near('periapsis direction matches textbook formula',Math.hypot(...s.r.map((x,k)=>x-.8*P[k])),0,1e-12)}
/* degenerate orbits */
{let s=A.coe2rv(A.AU,.3,0,40,70,10),el=A.rv2coe(s.r,s.v);yes('equatorial: no node',el.O===null&&el.w===null);near('varpi = O+w',el.varpi,110,1e-8);
 s=A.coe2rv(A.AU,0,30,40,70,10);el=A.rv2coe(s.r,s.v);yes('circular: no periapsis',el.w===null&&el.nu===null);near('u = w+nu',el.u,80,1e-8);
 s=A.coe2rv(A.AU,0,0,40,70,10);el=A.rv2coe(s.r,s.v);near('circular equatorial longitude',el.lon,120,1e-8)}
/* planets against NASA fact sheets */
near('Mars period (d)',A.period(A.JPL.mars[0]*A.AU),686.98,.05);near('Earth period (d)',A.period(A.AU),365.2569,.001);
{const p=A.preset('mars'),s=A.coe2rv(p.a*A.AU,p.e,p.i,p.O,p.w,0);near('Mars perihelion speed',len(s.v),26.50,.02);near('Mars perihelion (1e6 km)',len(s.r)/1e6,206.65,.05)}
/* H–R data and formulas */
near('Sun temperature from B-V',A.teff(.656),5772,30);near('Sun L_V',A.lumV(4.83),1,1e-12);
{const n=k=>A.starOf(k);near('Sirius M_V',n('sirius')[1],1.45,.02);near('Sirius distance pc',n('sirius')[2],2.64,.01);yes('Betelgeuse cool and luminous',n('betelgeuse')[0]>1.4&&n('betelgeuse')[1]<-4);yes('40 Eri B is a white dwarf',n('eri40b')[0]<.1&&n('eri40b')[1]>10)}
{const near25=A.stats({set:'near',dmax:25}),br=A.stats({set:'bright',vmax:4.5}),five=A.stats({set:'near',dmax:5});
 console.log('     samples',near25.n,br.n,five.n,near25.med,br.med,near25.faint,br.faint,near25.wd);
 yes('sample sizes',near25.n>2000&&br.n>800&&five.n>20&&five.n<near25.n);yes('selection effect',near25.med-br.med>5&&near25.faint>.7&&br.faint<.05)}
console.log('astro3:',bad,'errors');process.exit(bad?1:0);
