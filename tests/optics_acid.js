// Checks src/experiments/optics_acid.js against analytic results.
const src=require('fs').readFileSync(__dirname+'/../src/experiments/optics_acid.js','utf8').replace("EXPS.push({id:'refraction'","globalThis.snell=snell;EXPS.push({id:'refraction'").replace("EXPS.push({id:'lens'","globalThis.rayOut=rayOut;EXPS.push({id:'lens'").replace("const IND=","globalThis.pH=pH;const IND=");
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0;eval(src);
let bad=0;const ok=(n,a,b,tol)=>{const p=Math.abs(a-b)<=tol;if(!p)bad++;console.log(p?'ok  ':'FAIL',n,a.toFixed(4),'expected',b.toFixed(4))};
ok('refraction angle 45° air to glass',snell(1,1.5,Math.PI/4).t2*180/Math.PI,28.1255,1e-3);ok('total internal reflection at 45°',snell(1.5,1,Math.PI/4).R,1,0);ok('normal-incidence reflectance',snell(1,1.5,0).R,.04,1e-12);
for(const p of[{kind:'conv',f:2.5,d:5},{kind:'conv',f:2.5,d:1.5},{kind:'div',f:2,d:3}]){const h=1.5,{f,di,m}=EXPS.find(e=>e.id==='lens').solve(p);for(const y of[h,0,-.7])ok(`lens ${p.kind} d=${p.d}: ray through image`,y+rayOut(y,h,p.d,f)*di,m*h,1e-9)}
ok('0.1 M HCl pH',pH(1e7,0),1,.001);ok('0.1 M acetic acid pH',pH(1.75e-5,0),2.88,.01);ok('half equivalence = pKa',pH(1.75e-5,12.5),4.757,.01);ok('acetic equivalence pH',pH(1.75e-5,25),8.73,.02);ok('strong equivalence pH',pH(1e7,25),7,.001);
process.exit(bad?1:0);
