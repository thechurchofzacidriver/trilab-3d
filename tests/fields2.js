// Checks src/experiments/fields2.js against analytic results.
const src=require('fs').readFileSync(__dirname+'/../src/experiments/fields2.js','utf8').replace("EXPS.push({id:'gauss'","globalThis.flux=flux;EXPS.push({id:'gauss'").replace("EXPS.push({id:'capacitor'","globalThis.cap=cap;EXPS.push({id:'capacitor'").replace("EXPS.push({id:'induction'","globalThis.phi=phi;globalThis.emf=emf;EXPS.push({id:'induction'");
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0;eval(src);
let bad=0;const ok=(n,a,b,tol)=>{const p=Math.abs(a-b)<=tol;if(!p)bad++;console.log(p?'ok  ':'FAIL',n,a.toPrecision(6),'expected',b.toPrecision(6))};
const F=1e-9/8.8541878128e-12;
for(const s of['sphere','cube']){for(const d of[0,1,2.5])ok(`${s} flux, charge inside d=${d}`,flux(s,1,d),F,F*.01);ok(`${s} flux, charge outside`,flux(s,1,4.5),0,F*.01)}
ok('capacitance 100 cm², 1 mm (pF)',cap({k:1,A:100,d:1})*1e12,88.5419,1e-3);
const N=200,a=.04,v=.3,z=.017,h=1e-6;ok('emf = −N dΦ/dt',emf(N,a,z,v),-N*(phi(a,z+v*h)-phi(a,z-v*h))/(2*h),1e-6);ok('emf at coil centre',emf(N,a,0,v),0,1e-12);
ok('peak emf at z=a/2',emf(N,a,a/2,v),Math.max(...Array.from({length:2001},(_,i)=>emf(N,a,i*a/1000,v))),1e-6);
process.exit(bad?1:0);
