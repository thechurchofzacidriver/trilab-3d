// Checks src/experiments/chem2.js against textbook values.
const src=require('fs').readFileSync(__dirname+'/../src/experiments/chem2.js','utf8').replace("EXPS.push({id:'stoich'","globalThis.react=react;EXPS.push({id:'stoich'").replace("EXPS.push({id:'gaslaws'","globalThis.gas={pressure,volume};EXPS.push({id:'gaslaws'").replace("const opts=","globalThis.cell=cell;const opts=");
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0;eval(src);
let bad=0;const ok=(n,a,b,tol=1e-9)=>{const p=Math.abs(a-b)<=tol;if(!p)bad++;console.log(p?'ok  ':'FAIL',n,(+a).toFixed(4),'expected',(+b).toFixed(4))};
const w=react('water',4,4);ok('water made',w.made[0],4);ok('oxygen left',w.left[1],2);ok('hydrogen limits',w.lim,0);ok('ammonia from 2 N2 + 3 H2',react('ammonia',2,3).made[0],2);ok('exact ratio',react('methane',1,2).lim,-1);
ok('1 mol, 273.15 K, 101.325 kPa (L)',gas.volume(1,273.15,101.325),22.414,.001);ok('pressure inverts volume',gas.pressure(1,273.15,22.41397),101.325,.001);
ok('Daniell cell E',cell('Zn',1,'Cu',1).E,1.10);ok('Zn is the anode',cell('Cu',1,'Zn',1).an==='Zn',1,0);ok('Cu²⁺ 0.01 M',cell('Zn',1,'Cu',.01).E,1.0408,.001);ok('copper concentration cell 0.01/1 M',cell('Cu',.01,'Cu',1).E,.05916,1e-4);ok('Cu–Ag, 1 M',cell('Cu',1,'Ag',1).E,.46);
process.exit(bad?1:0);
