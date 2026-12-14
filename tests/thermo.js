// Checks src/experiments/thermo.js against analytic results.
const src=require('fs').readFileSync(__dirname+'/../src/experiments/thermo.js','utf8');
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0,series=()=>({add(){}}),TAU=2*Math.PI,rnd=(a,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));eval(src);
const get=i=>EXPS.find(e=>e.id===i);let bad=0;const ok=(n,a,b,tol)=>{const p=Math.abs(a-b)<=tol;if(!p)bad++;console.log(p?'ok  ':'FAIL',n,a.toFixed(4),'expected',b.toFixed(4))};
const g=get('gas'),n=200,S={p:{T:2,a:4},n,x:new Float64Array(3*n),v:new Float64Array(3*n),J:0,tw:0};for(let i=0;i<n;i++)S.x.set([rnd(-4,4),rnd(-3,3),rnd(-3,3)],3*i);g.same(S);
for(let i=0;i<1500;i++)g.step(S,.02);ok('gas keeps its temperature (energy)',g.temp(S),2,1e-9);S.J=0;S.tw=0;
let m1=0,m2=0,c=0;for(let i=0;i<4000;i++){g.step(S,.02);if(i%50===0)for(let k=0;k<n;k++){const s=Math.hypot(S.v[3*k],S.v[3*k+1],S.v[3*k+2]);m1+=s;m2+=s*s;c++}}
ok('mean/rms speed (Maxwell 0.921)',m1/c/Math.sqrt(m2/c),.9213,.012);ok('wall pressure / (NkT/V)',S.J/(g.area(S)*S.tw)/(n*2/288),1,.04);
const k=get('carnot'),C={p:{Th:500,Tc:300,r:2}};for(const s of[0,1,2,3]){const a=k.state(C,s+.999999),b=k.state(C,(s+1)%4);ok('cycle is continuous after stage '+(s+1),a.P/b.P,1,1e-4)}
let W=0,prev=k.state(C,0);for(let i=1;i<=40000;i++){const q=k.state(C,(i/10000)%4);W+=(q.P+prev.P)/2*(q.V-prev.V);prev=q}ok('area of P-V loop = R(Th-Tc)ln r (J)',W,8.314*200*Math.log(2),.05);
const e=get('entropy'),E={n:4,x:new Float64Array([-1,0,0,-1,0,0,1,0,0,1,0,0])};e.count(E);ok('ln W for 2+2',E.S,Math.log(6),1e-12);
process.exit(bad?1:0);
