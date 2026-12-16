// Checks src/experiments/vision2.js: analytic Jacobians and gradients against finite differences, noise-free recovery, and the claims made in the lessons.
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../src/experiments/vision2.js'),'utf8');
globalThis.vision2={};const EXPS=[],tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0,PT=()=>0;eval(src);
const V=globalThis.vision2;let bad=0;const yes=(n,c)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n)};
/* largest relative gap between an analytic gradient and central differences */
const fd=(f,x,g,h=1e-6)=>{let m=0;for(let i=0;i<g.length;i++){const k=x[i];x[i]=k+h;const a=f();x[i]=k-h;const b=f();x[i]=k;const n=(a-b)/(2*h);m=Math.max(m,Math.abs(n-g[i])/Math.max(1e-4,Math.abs(n),Math.abs(g[i])))}return m};
/* SLAM Jacobians */
{const a=[.3,-.4,.7],b=[1.1,.2,1.3],q=[2,1.5],u=[.5,.1,.2],z={r:1,b:.2};
 for(const[name,res,x,y]of[['odometry',()=>V.slOdoRes(a,b,u),a,b],['observation',()=>V.slObsRes(a,q,z),a,q]]){let m=0;const e=res();for(let k=0;k<e.r.length;k++)for(const[v,J]of[[x,e.A],[y,e.B]])m=Math.max(m,fd(()=>res().r[k],v,J[k]));yes(name+' Jacobian = finite differences ('+m.toExponential(1)+')',m<1e-5)}}
{const n=4,H=[4,1,0,1,1,3,1,0,0,1,2,1,1,0,1,5],g=[1,2,3,4],x=V.chol(H.slice(),g,n);yes('Cholesky solves H x = g',g.every((v,i)=>Math.abs(x.reduce((s,xx,k)=>s+H[i*n+k]*xx,0)-v)<1e-9))}
{const base={so:.06,seed:1,opt:true,assoc:'nn',gate:.9,loop:true},clean=V.slRun({...base,so:0});
 yes('no motion noise: trajectory error < 3 cm (only sensor noise) '+clean.ate.toFixed(4),clean.ate<.03);
 for(const seed of[1,2,3,4,5]){const f=V.slRun({...base,seed}),d=V.slRun({...base,seed,opt:false}),o=V.slRun({...base,seed,loop:false}),id=V.slRun({...base,seed,assoc:'id'});
  yes('seed '+seed+': optimised beats dead reckoning '+f.ate.toFixed(3)+' < '+d.ate.toFixed(3),f.ate<d.ate/2);
  yes('seed '+seed+': loop closure helps '+f.ate.toFixed(3)+' < '+o.ate.toFixed(3),f.ate<o.ate&&f.closures>0&&o.closures===0&&o.nlm>o.seen);
  yes('seed '+seed+': known identity has one map point per landmark',id.nlm===id.seen&&id.wrong===0)}
 const big=V.slRun({...base,gate:2}),small=V.slRun({...base,gate:.2});yes('gate too small duplicates landmarks '+small.nlm+'/'+small.seen,small.nlm>small.seen);console.log('info gate 2 m: wrong',big.wrong,'ate',big.ate.toFixed(3))}
/* differentiable rasteriser */
{const Q=V.drStart(4),g=new Float64Array(6);let m=0;for(const tau of[.5,1,3]){V.drLoss(Q,tau,true,g);m=Math.max(m,fd(()=>V.drLoss(Q,tau,true),Q,g,1e-5))}yes('soft rasteriser gradient = finite differences ('+m.toExponential(1)+')',m<2e-3);
 V.drLoss(Q,1,false,g);yes('hard rasteriser: analytic gradient is zero',g.every(v=>v===0));let n=0;for(let i=0;i<6;i++){const q=Q.slice();q[i]+=1e-7;n+=Math.abs(V.drLoss(q,1,false)-V.drLoss(Q,1,false))}yes('hard rasteriser: a tiny vertex move changes nothing',n===0);
 const run=(tau,soft)=>{const s=V.drInit(4);for(let i=0;i<400;i++)V.drStep(s,tau,soft);return V.drIoU(s.V)};const a=run(1,true),b=run(.25,true),c=run(4,true),h=run(1,false);
 yes('soft tau=1 recovers the triangle, IoU '+a.toFixed(3),a>.95);yes('tau=.25 is sharper, IoU '+b.toFixed(3),b>=a);yes('tau=4 is biased, IoU '+c.toFixed(3),c<.6);yes('hard never moves, IoU '+h.toFixed(3),Math.abs(h-V.drIoU(V.drStart(4)))<1e-12)}
/* NeRF */
{const o=V.nfNew(2,4),cam=o.views[0].cam,tg=[.2,.7,.4],f=()=>{const C=V.nfRay(o,cam,23);return C.reduce((s,v,j)=>s+(v-tg[j])**2,0)};
 for(let i=0;i<60;i++)V.nfStep(o);o.g.fill(0);V.nfRay(o,cam,23,null,tg,1);
 let m=0,cnt=0;for(let i=0;i<o.p.length;i+=17){const k=o.p[i],h=1e-6;o.p[i]=k+h;const a=f();o.p[i]=k-h;const b=f();o.p[i]=k;const n=(a-b)/(2*h);if(Math.abs(n)>1e-5){m=Math.max(m,Math.abs(n-o.g[i])/Math.abs(n));cnt++}}
 yes('NeRF backpropagation = finite differences ('+cnt+' weights, '+m.toExponential(1)+')',cnt>20&&m<1e-3);
 const train=(L,nv,n)=>{const q=V.nfNew(L,nv);for(let i=0;i<n;i++)V.nfStep(q);return[V.nfPSNR(q,q.views),V.nfPSNR(q,V.tests())]};
 const l0=train(0,8,1200),l4=train(4,8,1200),two=train(4,2,1200);console.log('info NeRF [train,unseen] dB  L0',l0.map(x=>x.toFixed(1)),'L4',l4.map(x=>x.toFixed(1)),'2 cameras',two.map(x=>x.toFixed(1)));
 yes('positional encoding sharpens the training views',l4[0]>l0[0]+8);yes('it also helps unseen views',l4[1]>l0[1]);yes('two cameras overfit',two[0]>35&&two[1]<15)}
/* Gaussian splatting */
{const o=V.gsNew(8,4);for(let i=0;i<30;i++)V.gsStep(o);V.gsLoss(o,true);const g=o.g.slice(0,o.n*V.GP),m=fd(()=>V.gsLoss(o,false),o.p,g,1e-6);yes('splatting gradient (all '+g.length+' parameters) = finite differences ('+m.toExponential(1)+')',m<2e-3);
 const train=(n,nv,d)=>{const q=V.gsNew(n,nv,5,d);for(let i=0;i<1500;i++)V.gsStep(q);return[V.gsPSNR(q,q.views),V.gsPSNR(q,V.tests()),q.n]};
 const few=train(6,8,false),den=train(6,8,true),two=train(30,2,false),eight=train(30,8,false);console.log('info splat [train,unseen,N]  6',few.map(x=>x.toFixed(1)),'6+split',den.map(x=>x.toFixed(1)),'30/2cam',two.map(x=>x.toFixed(1)),'30/8cam',eight.map(x=>x.toFixed(1)));
 yes('split and prune adds Gaussians and improves both scores',den[2]>few[2]&&den[0]>few[0]+10&&den[1]>few[1]+2);yes('two cameras overfit',two[0]>30&&two[1]<15);yes('more cameras generalise better',eight[1]>two[1]+5)}
console.log(bad?bad+' FAILED':'vision2: all passed');process.exit(bad?1:0);
