// data/elements.json against the published values in data/elements_ref.json (NIST ASD ionisation energies, CIAAW abridged atomic weights, Cordero 2008 covalent radii, Allred 1961 electronegativities).
const d=require('../data/elements.json'),R=require('../data/elements_ref.json'),errs=[];
const ok=(c,m)=>{if(!c)errs.push(m)};
ok(d.length===118,'118 elements');d.forEach((e,i)=>ok(e[0]===i+1,'order at '+(i+1)));
for(const[z,ev]of Object.entries(R.ionisation_eV))ok(Math.abs(d[z-1][7]-ev*96.4853321)<=.5+1e-9,d[z-1][1]+' ionisation '+d[z-1][7]+' vs '+(ev*96.4853321).toFixed(1));
for(const[z,w]of Object.entries(R.atomicWeight))ok(Math.abs(d[z-1][3]-w)<1e-9,d[z-1][1]+' atomic weight '+d[z-1][3]+' vs '+w);
ok(Object.keys(R.ionisation_eV).length===103,'ionisation reference Z 1-103');
for(let z=1;z<=118;z++){const r=z<=96?R.covalentRadius_pm[z]:null;ok(d[z-1][6]===r,d[z-1][1]+' covalent radius '+d[z-1][6]+' vs '+r)}
for(const[z,c]of Object.entries(R.predictedConfiguration))ok(d[z-1][4]===c,d[z-1][1]+' configuration '+d[z-1][4]);
for(const[z,v]of Object.entries(R.electronegativity))ok(d[z-1][5]===v,d[z-1][1]+' electronegativity '+d[z-1][5]+' vs '+v);
// electron count of every configuration equals Z
const CORE={He:2,Ne:10,Ar:18,Kr:36,Xe:54,Rn:86};
for(const e of d){const m=e[4].match(/^\[(\w+)\]/),n=(m?CORE[m[1]]:0)+[...e[4].matchAll(/\d[spdf](\d+)/g)].reduce((a,x)=>a+ +x[1],0);ok(n===e[0],e[1]+' configuration has '+n+' electrons')}
// general chemistry checks: noble gases are the maximum of their period, alkali metals the minimum
for(const[a,n]of[[3,10],[11,18],[19,36],[37,54],[55,86]]){const v=d.slice(a-1,n).map(e=>e[7]);ok(Math.min(...v)===v[0],'alkali minimum from Z='+a);ok(Math.max(...v)===v[v.length-1],'noble gas maximum at Z='+n)}
if(errs.length){console.log('FAIL\n'+errs.join('\n'));process.exit(1)}console.log('elements ok')
