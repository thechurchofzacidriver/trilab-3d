// Checks src/experiments/aero.js against published US Standard Atmosphere 1976 values and against closed-form results.
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../src/experiments/aero.js'),'utf8');
globalThis.aero={};
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
eval(src);
const A=globalThis.aero;let bad=0;
const near=(n,v,ref,rel,abs=0)=>{const p=Math.abs(v-ref)<=Math.max(Math.abs(ref)*rel,abs);if(!p)bad++;console.log(p?'ok  ':'FAIL',n,v,'expected',ref)};
const yes=(n,c)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n)};
/* 1 · layer base pressures from Wikipedia "International Standard Atmosphere" (US Std Atm 1976), found by integrating from sea level */
for(const[H,p,T] of[[11000,22632.06,216.65],[20000,5474.889,216.65],[32000,868.0187,228.65],[47000,110.9063,270.65],[51000,66.93887,270.65],[71000,3.95642,214.65]]){
 const a=A.atH(H);near('p at H='+H,a.p,p,2e-5);near('T at H='+H,a.T,T,1e-9)}
{const a=A.atH(0);near('sea-level density',a.rho,1.225,2e-4);near('sea-level a',a.a,340.294,1e-5);near('sea-level mu',a.mu,1.7894e-5,5e-5)}
near('top temperature',A.atH(84852).T,186.946,1e-6);
/* 2 · structure: continuity at layer edges, ideal gas law, monotone p and rho */
yes('temperature continuous',[11000,20000,32000,47000,51000,71000].every(H=>Math.abs(A.atH(H-1e-6).T-A.atH(H+1e-6).T)<1e-4));
yes('pressure continuous',[11000,20000,32000,47000,51000,71000].every(H=>Math.abs(A.atH(H-1e-6).p/A.atH(H+1e-6).p-1)<1e-8));
yes('p and rho monotone',Array.from({length:85},(_,i)=>i*1000).every((H,i,a)=>i===0||(A.atH(H).p<A.atH(a[i-1]).p&&A.atH(H).rho<A.atH(a[i-1]).rho)));
yes('ideal gas p=rho R T',[0,7000,23000,55000,80000].every(H=>{const a=A.atH(H);return Math.abs(a.rho*A.Rgas*a.T/a.p-1)<1e-12}));
near('geopotential <-> geometric',A.toZ(A.toH(37000)),37000,1e-12);near('86 km geometric is 84.852 km geopotential',A.toH(86000),84852,2e-5);
near('pressure altitude round trip',A.pressureAlt(A.atH(9000).p),9000,1e-6,1e-3);near('density altitude round trip',A.densityAlt(A.atH(9000).rho),9000,1e-6,1e-3);
yes('warm day: same pressure at height, lower density',A.atH(5000,20).rho<A.atH(5000).rho);
/* 3 · airspeeds */
{const s=A.speedsOf(A.atH(0),150);near('CAS = TAS at sea level (subsonic)',s.cas,150,1e-9);near('EAS = TAS at sea level',s.eas,150,1e-12)}
{const s=A.speedsOf(A.atH(0),A.A0);near('CAS = a0 at M=1 sea level',s.cas,A.A0,1e-9)}
{const a=A.atH(0),lo=A.speedsOf(a,A.A0*(1-1e-7)).cas,hi=A.speedsOf(a,A.A0*(1+1e-7)).cas;near('CAS continuous across Mach 1',hi,lo,1e-6)}
{const a=A.atH(11000),s=A.speedsOf(a,200);yes('EAS and CAS below TAS at 11 km',s.eas<200&&s.cas<200&&s.eas<s.cas);near('Mach = TAS/a',s.M,200/a.a,1e-12)}
{const a=A.atH(0),s=A.speedsOf(a,2*a.a);near('Rayleigh pitot at M=2 sea level, qc/p',s.qc/a.p,4.6404,1e-4)} /* normal-shock Pitot ratio p02/p1 = 5.6404 at M=2 (gas tables), so qc/p = 4.6404 */
/* 4 · lift and drag */
{const at=A.atH(0),p={mass:1200,S:16,AR:7.5,n:1,CLmax:1.6,CD0:.028},V0=Math.sqrt(2*p.mass*A.g0/(at.rho*p.S*p.CLmax)),r=A.aeroOf(at,p,V0);near('V = Vstall gives CL = CLmax',r.CL,1.6,1e-12);
 const m=A.aeroOf(at,p,r.Vmd);near('induced = parasite at minimum drag speed',m.Di,m.Dp,1e-9);near('(L/D) at Vmd equals LDmax',m.LD,m.LDmax,1e-9);
 const r2=A.aeroOf(at,{...p,n:2},V0);near('stall speed grows as sqrt(n)',r2.Vst,r.Vst*Math.SQRT2,1e-12)}
/* 5 · rocket: RK4 against the closed form (gravity constant over a short flight) */
{const m0=12000,mf=3000,isp=300,F=180e3,ve=isp*A.g0,md=F/ve,tb=(m0-mf)/md,t=A.rocketTraj({m0,mf,isp,F});
 near('Tsiolkovsky dv',t.dv,ve*Math.log(4),1e-12);near('burn time',t.tb,tb,1e-12);
 const short=A.rocketTraj({m0:12000,mf:11000,isp:300,F:180e3}),tb2=short.tb,ve2=ve,mdot=md,m2=11000;
 near('burnout speed vs closed form (short burn)',short.vbo,ve2*Math.log(12000/11000)-A.g0*tb2,3e-3);
 near('burnout height vs closed form (short burn)',short.hbo,ve2*(tb2+(m2/mdot)*Math.log(m2/12000))-.5*A.g0*tb2*tb2,3e-3);
 const RE=6371e3,mu=A.g0*RE*RE,ra=mu/(mu/(RE+t.hbo)-t.vbo*t.vbo/2)-RE;near('apogee vs vis-viva (energy conservation)',t.apo,ra,2e-3)}
yes('TWR<1 stays on the pad',A.rocketTraj({m0:12000,mf:3000,isp:300,F:100e3}).lift===false);
console.log(bad?'FAILED '+bad:'aero: all ok');process.exit(bad?1:0);
