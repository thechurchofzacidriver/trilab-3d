// Checks src/experiments/astro.js against known values.
const src=require('fs').readFileSync(__dirname+'/../src/experiments/astro.js','utf8').replace("const scaled=","globalThis.A={orbit,periodDays,speed};const scaled=").replace("const phaseName=","globalThis.moon=moon;const phaseName=").replace("const fate=","globalThis.star=star;const fate=");
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0;eval(src);const{orbit,periodDays,speed}=globalThis.A;
let bad=0;const ok=(n,a,b,tol=1e-9)=>{const p=Math.abs(a-b)<=tol;if(!p)bad++;console.log(p?'ok  ':'FAIL',n,(+a).toFixed(4),'expected',(+b).toFixed(4))};
ok('Earth year (days)',periodDays(1),365.25);ok('Earth speed at 1 AU (km/s)',speed(1,1),29.78,.02);
{const[x,y,r]=orbit(1,.01671,100.46,102.94,2.5);ok('Earth near perihelion in early January 2000 (AU)',r,.9833,2e-4);ok('Earth heliocentric longitude then (deg)',(Math.atan2(y,x)*180/Math.PI+360)%360,102.9,.5)}
ok('new Moon is dark',moon(0,90).lit,0);ok('full Moon is lit',moon(29.530589/2,90).lit,1);ok('eclipse at new Moon on a node',+moon(0,0).solar,1);ok('no eclipse away from a node',+moon(0,90).solar,0);ok('lunar eclipse on a node',+moon(29.530589/2,0).lunar,1);
ok('solar temperature',star(1).T,5772,1e-6);ok('solar lifetime (Gyr)',star(1).life/1e9,10);ok('ten solar masses live under 100 Myr',+(star(10).life<1e8),1);
process.exit(bad?1:0);
