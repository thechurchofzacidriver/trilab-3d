// Checks the Galton and Monte Carlo code in src/experiments/probtrig.js.
const src=require('fs').readFileSync(__dirname+'/../src/experiments/probtrig.js','utf8').replace("/* ---- Monte Carlo","globalThis.binom=binom;/* ---- Monte Carlo");
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PB=()=>0,TAU=2*Math.PI;eval(src);
let bad=0;const ok=(n,a,b,tol)=>{const p=Math.abs(a-b)<=tol;if(!p)bad++;console.log(p?'ok  ':'FAIL',n,a.toFixed(4),'expected',b.toFixed(4))};
const get=i=>EXPS.find(e=>e.id===i);ok('binomial sums to 1',binom(10,.3).reduce((a,b)=>a+b),1,1e-12);
const g=get('galton'),S={p:{n:10,p:.3},cnt:new Array(11).fill(0),N:0};for(let i=0;i<100000;i++)g.add(S,g.drop(S).k);ok('Galton mean = np',S.cnt.reduce((s,c,k)=>s+c*k,0)/S.N,3,.03);
const m=get('montecarlo'),A={array:new Float32Array(60000)},M={N:0,inside:0,err:[],next:10,geo:{attributes:{position:A,color:{array:new Float32Array(60000)}}}};for(let i=0;i<400000;i++)m.add(M,Math.random(),Math.random());ok('Monte Carlo pi',4*M.inside/M.N,Math.PI,.012);
process.exit(bad?1:0);
