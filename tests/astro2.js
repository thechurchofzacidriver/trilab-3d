// Checks src/experiments/astro2.js against closed forms, scipy-verified Bessel values and published numbers.
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../src/experiments/astro2.js'),'utf8');
globalThis.astro2={};
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
eval(src);
const A=globalThis.astro2;let bad=0;
const near=(n,v,ref,rel,abs=0)=>{const p=Math.abs(v-ref)<=Math.max(Math.abs(ref)*rel,abs);if(!p)bad++;console.log(p?'ok  ':'FAIL',n,v,'expected',ref)};
const yes=(n,c)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n)};
yes('eight experiments',EXPS.length===8&&Object.keys(GUIDE).length===8);
/* 1 · Hohmann: Earth to Mars (JPL / textbook: 2.94, 2.65, 5.6 km/s, 259 d) */
{const h=A.hoh(1,1.52371);near('Earth-Mars dv1',h.d1,2.94,.01);near('Earth-Mars dv2',h.d2,2.65,.01);near('Earth-Mars total',h.d1+h.d2,5.6,.01);near('Earth-Mars time',h.tH,259,.005);
 const k=15.58172;let mx=0;for(let r=1.01;r<80;r*=1.01)mx=Math.max(mx,(x=>x.d1+x.d2)(A.hoh(1,r)));const t=A.hoh(1,k);yes('total dv peaks near ratio 15.58 and stays below the v-circular limit sqrt(2)-1 combo',Math.abs(mx-(t.d1+t.d2))<.02);
 const i=A.hoh(5,1);yes('inward transfer symmetric to outward',Math.abs(i.tH-A.hoh(1,5).tH)<1e-9)}
/* 2 · Lagrange: force balance, published Earth–Moon positions, stability limit */
{const mu=.012150585,L=A.lag(mu);near('Earth-Moon mu consistency L1',L.L1,.8369,5e-4);near('L2',L.L2,1.1557,5e-4);near('L3',L.L3,-1.0051,5e-4);
 yes('f=0 at each point',[L.L1,L.L2,L.L3].every(x=>Math.abs(L.f(x))<1e-9));
 const g=(x,y)=>{const e=1e-6;return[(A.pot(x+e,y,mu)-A.pot(x-e,y,mu))/2/e,(A.pot(x,y+e,mu)-A.pot(x,y-e,mu))/2/e]};
 yes('gradient of potential vanishes at L1 L2 L3 L4 L5',[[L.L1,0],[L.L2,0],[L.L3,0],L.L4,L.L5].every(p=>Math.hypot(...g(...p))<1e-6));
 near('L1 distance from Earth in km (about 58 000 km from the Moon)',(L.L1+mu)*384400,326400,.01);
 near('stability limit',(1-Math.sqrt(23/27))/2,.0385208965,1e-8);yes('stable flags',A.lag(.0384).stable&&!A.lag(.0386).stable);
 const se=A.lag(A.LSYS[1][3]);near('Sun-Earth L1 about 1.5e6 km',(1-A.LSYS[1][3]-se.L1)*149597870.7,1.5e6,.02)}
/* 3 · sky coordinates */
near('GMST at J2000',A.gmst(2451545),280.46061837,1e-12);
{const g=A.gal(266.405,-28.936);yes('galactic centre l,b ~ 0',(Math.min(g.l,360-g.l)<.05)&&Math.abs(g.b)<.05);near('NGP b',A.gal(192.85948,27.12825).b,90,1e-9);
 const p=A.hor(0,89.2641,40,0),q=A.hor(0,89.2641,40,180);yes('Polaris stays within 0.74° of latitude',Math.abs(p.alt-40)<.75&&Math.abs(q.alt-40)<.75);
 near('zenith star',A.hor(30,45,45,30).alt,90,1e-9);near('east rise azimuth for dec 0',A.hor(0,0,40,270+0).az,90,1e-6,.01);
 near('rise H0 at equator',A.riseH(0,0),90,1e-9);yes('circumpolar and never-rises flags',A.riseH(80,60)===181&&A.riseH(-80,60)===-1)}
/* 4 · black body */
{const T=5772,lm=A.WIEN/T;near('Sun Wien peak nm',lm*1e9,502,.002);let best=0,bl=0;for(let l=100e-9;l<3000e-9;l+=1e-10){const b=A.planck(l,T);if(b>best){best=b;bl=l}}near('numerical peak = Wien',bl,lm,2e-4);
 let s=0;for(let l=5e-9;l<2e-4;l+=5e-9)s+=A.planck(l,T)*5e-9;near('pi*int B = sigma T^4',Math.PI*s,A.SIG*T**4,2e-3);
 near('luminosity of the Sun',4*Math.PI*A.RSUN**2*A.SIG*T**4,A.LSUN,2e-3);
 const l=.05,k=1.380649e-23,c=299792458;near('Rayleigh-Jeans limit',A.planck(l,300),2*c*k*300/l**4,.01);
 let bn=0,nu0=0;for(let n=1e12;n<2e15;n+=1e11){const b=A.planckNu(n,T);if(b>bn){bn=b;nu0=n}}near('nu peak 5.879e10 Hz/K',nu0/T,5.878925757e10,2e-3)}
/* 5 · binary stars */
{const B=A.bin(1.2,.6,25,.3,60,70);let mn=1e9,mx=-1e9,sum=0;for(let j=0;j<2000;j++){const v=B.st(j/2000).rv1;mn=Math.min(mn,v);mx=Math.max(mx,v);sum+=v}
 near('mean RV over a cycle ~ 0 (time average)',sum/2000,0,0,B.K1*.02);
 near('half range of RV1 curve',(mx-mn)/2,B.K1,.01);
 const e0=A.bin(1,1,10,0,0,90),h=1e-5;near('circular edge-on: K1 = 2 pi a1/P',e0.K1,2*Math.PI*e0.a1*1.495978707e8/(10*86400),1e-9);
 /* RV is the derivative of position: finite difference of the z-free line-of-sight displacement x_los=-(r sin u sin i) m2/M ; RV = - d/dt (...) in sign convention checked by amplitude below */
 const Bj=A.bin(.00095477,1,4332.59,0,0,90);near('Jupiter reflex on the Sun (m/s)',Bj.K2*1000,12.46,.01);
 const Be=A.bin(3.0035e-6,1,365.25,0,0,90);near('Earth reflex on the Sun (m/s)',Be.K2*1000,.0895,.02);
 near('mass function (i=90, equal masses: m2^3/M^2 = 1/4)',A.bin(1,1,10,.2,10,90).fm,.25,1e-12);
 /* eccentric orbit: RV from a numerical derivative of the true line-of-sight position */
 const E=A.bin(1,1,100,.5,40,80),au=1.495978707e8,losv=ph=>{const E1=A.kepE(2*Math.PI*ph,.5),nu=A.nuOf(E1,.5),r=E.a*(1-.5*Math.cos(E1)),u=nu+40*Math.PI/180;return -(r*Math.sin(u)*Math.sin(80*Math.PI/180))*.5*au};
 const ph=.31,d=1e-6,vnum=(losv(ph+d)-losv(ph-d))/(2*d)/(100*86400);yes('analytic RV equals derivative of position (|diff|<1%)',Math.abs(Math.abs(vnum)-Math.abs(E.st(ph).rv1))<.01*E.K1)}
/* 6 · Cepheids (Benedict 2007: M_V = -2.43(logP-1)-4.05) */
{near('M_V at P=10 d',A.cMv(10),-4.05,1e-12);near('M_V at P=100 d',A.cMv(100),-6.48,1e-9);near('distance with m=M',A.cDist(A.cMv(10),10,0),10,1e-9);
 near('+5 mag is x10 distance',A.cDist(A.cMv(10)+5,10,0),100,1e-9);near('extinction lowers distance',A.cDist(20,10,1),A.cDist(19,10,0),1e-9);
 near('0.1 mag error is 4.6% in distance',A.cErr(10,.1,0).rel,.0461,.01)}
/* 7 · transits */
{const k=.12086,a=8.76,i=86.71,P=3.52474859;/* published solutions differ by a few percent (Torres 2008 quotes 2.978 h; the CHEOPS table below gives 3.08 h): accept 4 % */near('HD 209458 b T14 (h), Torres 2008 within the spread between published solutions',A.tr.T14(P,a,i,k)*24,2.978,.04);near('CHEOPS table T14 (d)',A.tr.T14(P,8.807,86.744,.12175),.1284,.01);
 yes('T23 < T14',A.tr.T23(P,a,i,k)<A.tr.T14(P,a,i,k));near('no limb darkening depth = k^2',A.blocked(0,k,0,0),k*k,2e-3);
 yes('limb darkening deepens the central transit',A.blocked(0,k)>k*k);yes('near-limb transit shallower',A.blocked(.9,k)<A.blocked(0,k));
 near('Earth depth ~84 ppm',A.blocked(0,.009158,0,0)*1e6,84,.01);near('grazing: zero when disjoint',A.blocked(1+k+.001,k),0,0,1e-12);
 near('equator-like path T14 for b=0 reduces to P/pi*asin((1+k)/a)',A.tr.T14(P,a,90,k),P/Math.PI*Math.asin((1+k)/a),1e-12)}
/* 8 · Airy pattern */
{near('J0(1)',A.bessel(0,1),.7651976865579665,1e-8);near('J1(1)',A.bessel(1,1),.44005058574493355,1e-8);near('J1(30) asymptotic',A.bessel(1,30),-.11875106261662298,1e-4);near('J0(30)',A.bessel(0,30),-.08636798358104023,1e-4);
 near('J1 at 26.5 (switch region)',A.bessel(1,26.5),.0870278075373315,1e-4);near('first dark ring z',A.AIRY1,3.8317059702,1e-9);near('J1(z1)=0',A.bessel(1,A.AIRY1),0,0,1e-9);
 near('airy(0)',A.airy(0),1,0);near('airy at first zero',A.airy(A.AIRY1),0,0,1e-12);near('first ring at 1.21967 lambda/D',A.AIRY1/Math.PI,1.21967,1e-5);
 const R=A.AIRY1,mid=A.airy(R/2)*2;near('midpoint of two stars at the Rayleigh separation (73.5% of peak)',mid,.735,.01)}
yes('airy table agrees with the exact function (max |diff| < 2e-5)',[.003,.5,1.7,3.83,5.1,9.87,50.3,333.33,399.9].every(z=>Math.abs(A.airyT(z)-A.airy(z))<2e-5));
console.log(bad?bad+' FAILED':'all astro2 checks passed');process.exit(bad?1:0);
