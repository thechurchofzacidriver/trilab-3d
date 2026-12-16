// Checks src/experiments/ai3d.js (rigid transforms, stereo, ICP, Chamfer/F-score, PointNet, voxel memory) against closed forms and exact counts.
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../src/experiments/ai3d.js'),'utf8');
globalThis.ai3d={};
const EXPS=[],GUIDE={},G=()=>0,tag=(a,b)=>({a,b}),PR=()=>0,PL=()=>0,PB=()=>0,PT=()=>0,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),fmt=v=>v;
eval(src);
const A=globalThis.ai3d;let bad=0;
const near=(n,v,ref,rel,abs=0)=>{const p=Math.abs(v-ref)<=Math.max(Math.abs(ref)*rel,abs);if(!p)bad++;console.log(p?'ok  ':'FAIL',n,v,'expected',ref)};
const yes=(n,c)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n)};
const D2R=Math.PI/180;
/* 1 · rigid transform: the worked example (p = (1,2,1), 90 degrees about Z, t = (2,0,0)) */
{const c=A.rigCalc('z',90,[2,0,0]);
 yes('R then T gives (0,1,1)',c.TR.every((v,i)=>Math.abs(v-[0,1,1][i])<1e-12));yes('T then R gives (-2,3,1)',c.RT.every((v,i)=>Math.abs(v-[-2,3,1][i])<1e-12));
 near('gap = 2|t_perp| sin(theta/2)',c.gap,2*2*Math.sin(Math.PI/4),1e-12)}
for(const ax of['x','y','z','d'])for(const th of[-170,-60,0,35,90,180]){const R=A.rod(A.AXES[ax],th*D2R);
 if(!(A.orthoErr(R)<1e-14&&Math.abs(A.det3(R)-1)<1e-14&&Math.abs(A.rotAng(R)/D2R-Math.abs(th))<(Math.abs(th)>170?1e-4:1e-6))){bad++;console.log('FAIL rotation properties',ax,th)}
 const q=A.qAx(A.AXES[ax],th*D2R),Rq=A.qR(q);if(!R.every((v,i)=>Math.abs(v-Rq[i])<1e-14)){bad++;console.log('FAIL quaternion vs Rodrigues',ax,th)}
 const qn=q.map(v=>-v),Rn=A.qR(qn);if(!R.every((v,i)=>Math.abs(v-Rn[i])<1e-14)){bad++;console.log('FAIL q and -q differ',ax,th)}}
console.log('ok   rotation matrix: orthogonal, det +1, angle from trace, quaternion = Rodrigues, q = -q (24 cases)');
{const a=A.qAx([0,0,1],.7),b=A.qAx([1,1,0],1.1),R=A.mulM(A.qR(a),A.qR(b)),Rq=A.qR(A.qMul(a,b));yes('quaternion product = matrix product',R.every((v,i)=>Math.abs(v-Rq[i])<1e-14))}
{const c0=A.rigCalc('z',70,[0,0,3]);near('translation parallel to axis: both orders agree',c0.gap,0,0,1e-12)}
/* 2 · stereo */
{const r=A.stereoOf(800,.12,.5,4);near('left pixel',r.uL,112,1e-12);near('right pixel',r.uR,88,1e-12);near('disparity of the worked example',r.d,24,1e-12);near('Z = fB/d',r.Zr,4,1e-12)}
for(const[f,B,X,Z]of[[500,.3,-1,2.5],[1200,.06,1.2,17]]){const r=A.stereoOf(f,B,X,Z);near('triangulated depth',r.Zr,Z,1e-12);near('triangulated X',r.uL*r.Zr/f-B/2,X,1e-12)}
{const f=800,B=.12,Z=4,d=f*B/Z,Zp=f*B/(d+1),lin=Z*Z/(f*B);near('1 px error: exact vs linear (near)',Math.abs(Zp-Z),lin,.05);
 yes('halving disparity doubles depth',Math.abs(f*B/(d/2)-2*Z)<1e-12);near('dZ/dd = fB/d^2',(f*B/(d+1e-6)-f*B/(d-1e-6))/-2e-6,f*B/d/d,1e-6)}
/* epipolar geometry */
{for(const[B,toe,tz]of[[1,15,0],[2,-30,1.5],[.3,0,-1],[0,10,1]]){const c=A.epCams(B,toe,tz),n=Math.hypot(...c.F),X=A.epPoints(30,3,false);
  yes('x2 F x1 = 0 for every projected point '+[B,toe,tz],X.every(p=>A.lineDist(A.epLine(c.F,A.proj1(p)),A.proj2(c,p))<1e-8));
  near('F has rank 2',A.det3(c.F)/n**3,0,0,1e-12);
  yes('F e1 = 0 and F^T e2 = 0',Math.hypot(...A.mulV(c.F,c.e1))<1e-9*n*Math.hypot(...c.e1)&&Math.hypot(...A.mulV(A.trp(c.F),c.e2))<1e-9*n*Math.hypot(...c.e2))}
 const c=A.epCams(1,0,0),p=[100,77],l=A.epLine(c.F,p);near('rectified pair: line is horizontal',l[0],0,0,1e-15);near('rectified pair: same row',-l[2]/l[1],77,1e-12);
 yes('no translation gives F = 0',!A.epCams(0,20,0).ok&&A.epCams(0,20,0).F.every(v=>Math.abs(v)<1e-15));
 for(const norm of[true,false]){const e=A.epTrial(1,15,0,0,false,norm);yes('eight-point is exact without noise, normalise='+norm+' ('+e.toExponential(1)+' px)',e<1e-4)}
 for(const s of[.25,.5,1,2,3]){const a=A.epTrial(1,15,0,s,false,true),b=A.epTrial(1,15,0,s,false,false);console.log('info eight-point error (px) at noise',s,'normalised',a.toFixed(3),'raw',b.toFixed(3));yes('normalisation helps at noise '+s,a<b)}
 yes('coplanar points do not determine F',A.epTrial(1,15,0,.5,true,true)>5*A.epTrial(1,15,0,.5,false,true));
 console.log('info planar error',A.epTrial(1,15,0,0,true,true),A.epTrial(1,15,0,.5,true,true));
 yes('clipped line ends lie on the line and in the image',A.epClip([1,-1,0]).every(q=>Math.abs(q[0]-q[1])<1e-9&&q[0]>=0&&q[0]<=640&&q[1]<=480))}
/* 3 · Jacobi and Horn */
{const M=[[4,1,0,0],[1,3,1,0],[0,1,2,1],[0,0,1,1]],e=A.jacobi(M,4);let ok=true;for(let i=0;i<4;i++){const v=e.vec(i),Mv=M.map(r=>r.reduce((s,x,k)=>s+x*v[k],0));ok=ok&&Mv.every((x,k)=>Math.abs(x-e.val[i]*v[k])<1e-10)}yes('Jacobi eigenpairs satisfy Av = lambda v',ok);near('trace preserved',e.val.reduce((s,x)=>s+x,0),10,1e-12)}
{const Rg=A.rod([1,2,3],1.1),t=[.4,-2,.7],P=A.bodyPts(60),Q=P.map(p=>A.add3(A.mulV(Rg,p),t)),h=A.horn(P,Q);
 yes('Horn recovers R exactly (maps P to Q)',h.R.every((v,i)=>Math.abs(v-Rg[i])<1e-12));yes('Horn recovers t',h.t.every((v,i)=>Math.abs(v-t[i])<1e-12));
 const inv=A.horn(Q,P);yes('swapping source and target gives the inverse rotation',inv.R.every((v,i)=>Math.abs(v-A.trp(Rg)[i])<1e-12))}
{const P=A.bodyPts(60),Q=P.map(p=>[-p[0],p[1],p[2]]),h=A.horn(P,Q);near('mirrored data still gives det +1',A.det3(h.R),1,0,1e-12);yes('and it is a rotation',A.orthoErr(h.R)<1e-12)}
{const Rg=A.rod([0,1,0],Math.PI),P=A.bodyPts(40),Q=P.map(p=>A.mulV(Rg,p)),h=A.horn(P,Q);yes('180 degree rotation (quaternion w = 0) is handled',h.R.every((v,i)=>Math.abs(v-Rg[i])<1e-10))}
/* 4 · ICP */
for(const ang of[10,30,50]){const pr=A.icpProblem(ang,0),r=A.icpRun(pr.src,pr.tgt,40),err=A.rotAng(A.mulM(A.trp(r.R),pr.rg))/D2R;
 yes('ICP from '+ang+' deg reaches the true motion (rot err '+err.toExponential(2)+' deg, rmse '+r.hist.at(-1).toExponential(2)+')',err<1e-3&&r.hist.at(-1)<1e-6)}
{const pr=A.icpProblem(40,0),r=A.icpRun(pr.src,pr.tgt,30);yes('RMSE never increases',r.hist.every((v,i)=>i===0||v<=r.hist[i-1]+1e-12))}
{const pr=A.icpProblem(55,0),r55=A.icpRun(pr.src,pr.tgt,80),p6=A.icpProblem(60,0),r60=A.icpRun(p6.src,p6.tgt,80),e55=A.rotAng(A.mulM(A.trp(r55.R),pr.rg))/D2R,e60=A.rotAng(A.mulM(A.trp(r60.R),p6.rg))/D2R;
 yes('ICP: 55 deg converges, 60 deg is stuck at ~26.6 deg (the numbers quoted in the lesson): '+e55.toFixed(2)+' / '+e60.toFixed(2),e55<.01&&Math.abs(e60-26.6)<.2)}
{const out=[];for(const ang of[60,90,120,150,180]){const pr=A.icpProblem(ang,0),r=A.icpRun(pr.src,pr.tgt,80);out.push(ang+':'+(A.rotAng(A.mulM(A.trp(r.R),pr.rg))/D2R).toFixed(1))}console.log('info ICP rotation error (deg) by start angle',out.join('  '))}
{const pr=A.icpProblem(40,.1),r=A.icpRun(pr.src,pr.tgt,40);yes('with noise 0.1 the error stays at noise level, not zero (rmse '+r.hist.at(-1).toFixed(3)+')',r.hist.at(-1)>.01&&r.hist.at(-1)<.2)}
/* 5 · Chamfer and F-score */
{const N=A.chScene(0,0).gt.length;for(const D of[1,3,5]){const{gt,pred}=A.chScene(0,D),c=A.chamfer(pred,gt);near('outlier at D='+D+': Chamfer = D^2/(N+1)',c.cd,D*D/(N+1),1e-12);
  const f=A.fscore(pred,gt,.2);near('  precision = N/(N+1)',f.P,N/(N+1),1e-12);near('  recall = 1',f.R,1,0,1e-12)}
 near('no outlier, no shift: Chamfer 0',A.chamfer(A.chScene(0,0).pred,A.chScene(0,0).gt).cd,0,0,1e-15);
 const a=A.chScene(.3,2),c1=A.chamfer(a.pred,a.gt),c2=A.chamfer(a.gt,a.pred);near('Chamfer is symmetric',c1.cd,c2.cd,1e-12);
 const q=A.chScene(0,5),f=A.fscore(q.pred,q.gt,.2);yes('F-score barely moves under a far outlier (F = '+f.F.toFixed(4)+')',f.F>.99);
 const small=A.chamfer(A.chScene(0,1).pred,A.chScene(0,1).gt).cd,big=A.chamfer(A.chScene(0,5).pred,A.chScene(0,5).gt).cd;near('5x farther outlier costs 25x in Chamfer',big/small,25,1e-12)}
{const gt=A.fib(100,1.5),pred=gt.map(p=>[p[0]+.2,p[1],p[2]]),f=A.fscore(pred,gt,.1);yes('F-score at tau below the shift is low, above it is 1',f.F<.9&&A.fscore(pred,gt,.25).F===1)}
/* 6 · PointNet */
{const pts=A.bodyPts(A.PNN),F0=A.pnFeat(pts);let r=A.lcg(3);const idx=pts.map((_,i)=>i);for(let i=idx.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}
 const F1=A.pnFeat(idx.map(i=>pts[i]));yes('permutation changes nothing (max over 32 channels = '+Math.max(...F0.f.map((v,j)=>Math.abs(v-F1.f[j])))+')',F0.f.every((v,j)=>v===F1.f[j]));
 const crit=new Set(F0.crit),F2=A.pnFeat(pts.filter((_,i)=>crit.has(i)));yes('critical points alone give the identical feature ('+F0.crit.length+' of '+A.PNN+')',F0.f.every((v,j)=>v===F2.f[j]));yes('so two different clouds share one feature',F0.crit.length<A.PNN);yes('21 critical points of 128 (the number quoted in the lesson)',F0.crit.length===21);
 const F3=A.pnFeat(pts.map(p=>A.rotY(p,.5)));yes('rotation does change the feature (relative '+A.relDiff(F3.f,F0.f).toFixed(3)+')',A.relDiff(F3.f,F0.f)>.01);
 near('rotation by 0 changes nothing',A.relDiff(A.pnFeat(pts.map(p=>A.rotY(p,0))).f,F0.f),0,0,1e-15);
 yes('every channel max is attained by a listed critical point',F0.arg.every(i=>crit.has(i)))}
/* 7 · voxel memory */
{const m=n=>A.memOf(n,4);near('128^3 float32 = 8 MiB',m(128).dense,8*1048576,0);near('128^3 uint8 = 2,097,152 bytes',A.memOf(128,1).dense,2097152,0);near('2.5x resolution = 15.625x memory',(2.5*128)**3/128**3,15.625,1e-12);
 for(const n of[16,32,64]){const r=m(2*n).occ/m(n).occ;yes('occupied cells grow ~x4 when n doubles: '+n+'->'+2*n+' ratio '+r.toFixed(3),r>3.8&&r<4.4);near('dense grows x8',m(2*n).dense/m(n).dense,8,1e-12)}
 const area=n=>4*Math.PI*(.9*n/2)**2;near('n=64 shell count vs area of the sphere (4 pi r^2 in voxels)',m(64).occ,area(64),.05);
 /* independent octree count by explicit recursion */
 const rec=(sh,n)=>{const set=new Set(),k=(i,j,l)=>(i*1e4+j)*1e4+l;for(let a=0;a<sh.xyz.length;a+=3)set.add(k(sh.xyz[a],sh.xyz[a+1],sh.xyz[a+2]));
  const has=(x0,y0,z0,s)=>{for(let i=x0;i<x0+s;i++)for(let j=y0;j<y0+s;j++)for(let l=z0;l<z0+s;l++)if(set.has(k(i,j,l)))return true;return false};
  const go=(x0,y0,z0,s)=>{if(!has(x0,y0,z0,s))return 0;if(s===1)return 1;const h=s/2;let c=1;for(const dx of[0,h])for(const dy of[0,h])for(const dz of[0,h])c+=go(x0+dx,y0+dy,z0+dz,h);return c};return go(0,0,0,n)};
 for(const n of[8,16,32]){const sh=A.shellOf(n);near('octree nodes, n='+n+' (levels vs recursion)',A.octNodes(sh),rec(sh,n),0)}
 const sh=A.shellOf(32);yes('octree: leaves = occupied, root = 1, fewer nodes than 2x leaves',A.octNodes(sh)>sh.cnt&&A.octNodes(sh)<2*sh.cnt);
 yes('a hollow sphere occupies far less than the dense grid',m(64).frac<.1&&m(16).frac>m(64).frac)}
console.log('ai3d:',bad,'failures');process.exit(bad?1:0);
