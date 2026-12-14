// Checks src/experiments/calculus.js against analytic results.
const src=require('fs').readFileSync(__dirname+'/../src/experiments/calculus.js','utf8').replace("const S_=1.5;","globalThis.FN=FN;const S_=1.5;").replace("const PRE={shear","globalThis.eig=eig;globalThis.riemann=riemann;const PRE={shear");
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0;eval(src);
let bad=0;const ok=(n,a,b,tol)=>{const p=Math.abs(a-b)<=tol;if(!p)bad++;console.log(p?'ok  ':'FAIL',n,a.toFixed(5),'expected',b.toFixed(5))};
for(const[k,v]of Object.entries(FN)){const x=.7,h=1e-5;ok('derivative of '+k,(v.f(x+h)-v.f(x-h))/(2*h),v.d(x),1e-6);ok('integral of '+k,riemann(v.f,-1,3,4000,'mid'),v.F(3)-v.F(-1),1e-4)}
const e=eig(2,1,1,2);ok('det',e.det,3,1e-12);ok('lambda1',e.val[0],3,1e-12);ok('lambda2',e.val[1],1,1e-12);
for(const i of[0,1]){const[x,y]=e.vec[i];ok('A v = lambda v #'+i,Math.hypot(2*x+y-e.val[i]*x,x+2*y-e.val[i]*y),0,1e-12)}
ok('rotation has no real eigenvalue',eig(0,-1,1,0).val===null?1:0,1,0);
process.exit(bad?1:0);
