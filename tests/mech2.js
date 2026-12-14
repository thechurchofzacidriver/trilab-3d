// Checks src/experiments/mech2.js against analytic results.
const src=require('fs').readFileSync(__dirname+'/../src/experiments/mech2.js','utf8').replace("const LEN=10;","globalThis.m2={collide,incline,inertia};const LEN=10;");
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0;eval(src);const{collide,incline,inertia}=globalThis.m2;
let bad=0;const ok=(n,a,b,tol=1e-9)=>{const p=Math.abs(a-b)<=tol;if(!p)bad++;console.log(p?'ok  ':'FAIL',n,a.toFixed(4),'expected',b.toFixed(4))};
for(const e of[0,.5,1]){const[a,b]=collide(1,2,3,-1,e);ok(`momentum e=${e}`,a+2*b,1);ok(`restitution e=${e}`,b-a,e*4)}
{const[a,b]=collide(1,2,3,-1,1);ok('elastic kinetic energy',a*a/2+b*b,5.5)}
ok('frictionless 30° acceleration',incline(30,0,0,2).a,4.905);ok('sliding 30°',incline(30,.5,.3,2).a,9.81*(.5-.3*Math.sqrt(3)/2),1e-9);ok('at rest: friction balances gravity',incline(20,.5,.3,2).f,2*9.81*Math.sin(Math.PI/9));
ok('disk inertia',inertia('disk',4,.5),.5);ok('rod inertia, length 2R',inertia('rod',3,1),1);
process.exit(bad?1:0);
