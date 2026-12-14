// Checks the shipped solvers in src/experiments/em.js against analytic results.
const src=require('fs').readFileSync(__dirname+'/../src/experiments/em.js','utf8');
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0,series=()=>({add(){}}),TAU=2*Math.PI;eval(src);
const get=i=>EXPS.find(e=>e.id===i);let bad=0;const ok=(n,a,b,tol)=>{const p=Math.abs(a-b)<=tol;if(!p)bad++;console.log(p?'ok  ':'FAIL',n,a.toFixed(5),'expected',b.toFixed(5))};
const e=get('efield'),S={p:{q:2},ch:[{x:-3,z:0,s:1},{x:3,z:0,s:-1}]};const[V,ex]=e.at(S,0,0);ok('dipole V at centre',V,0,1e-9);ok('dipole Ex at centre',ex,2*8.99*2/9,1e-9);
const l=get('lorentz'),P={p:{E:0,B:1.2},v:[2.5,.3,0],x:[0,0,2.5/1.2]},v0=Math.hypot(...P.v);for(let i=0;i<Math.round(TAU/1.2/.001);i++)l.boris(P,.001);ok('speed conserved with E=0',Math.hypot(...P.v),v0,1e-9);ok('returns after one period (z)',P.x[2],2.5/1.2,.01);
const D={p:{E:.5,B:2},v:[1,0,0],x:[0,0,0]},n=Math.round(10*TAU/2/.001);for(let i=0;i<n;i++)l.boris(D,.001);ok('E x B drift speed',Math.abs(D.x[2])/(n*.001),.25,.005);
const c=get('circuit'),run=(R,L,C,T)=>{const s={p:{R,L,C,src:'dc'},q:0,i:0,t:0,on:true};for(let k=0;k<Math.round(T/.002);k++)c.step(s,.002);return s};
let s=run(1,.5,.1,30);ok('capacitor settles at source voltage',s.q/.1,10,1e-4);
const R=1,L=.5,C=.1,t=1,a=R/(2*L),w=Math.sqrt(1/(L*C)-a*a);s=run(R,L,C,t);ok('under-damped V_C(1s)',s.q/C,10*(1-Math.exp(-a*t)*(Math.cos(w*t)+a/w*Math.sin(w*t))),1e-6);
process.exit(bad?1:0);
