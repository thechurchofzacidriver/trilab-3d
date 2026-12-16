/* ================= Vision 2: graph SLAM, differentiable rasterisation, a flatland NeRF and flatland Gaussian splatting =================
   Small but real: every number on screen comes from an actual optimisation running in the page (no canned animation).
   Cores are pure functions, exposed through globalThis.vision2 and checked in tests/vision2.js. */
{
const lcg=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const gau=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
const wrap=a=>a-2*Math.PI*Math.round(a/(2*Math.PI));
const sig=x=>1/(1+Math.exp(-x));
const adam=n=>({m:new Float64Array(n),v:new Float64Array(n),t:0});
const adamStep=(o,p,g,lr,i0=0,n=p.length)=>{for(let i=i0;i<i0+n;i++){o.m[i]=.9*o.m[i]+.1*g[i];o.v[i]=.999*o.v[i]+.001*g[i]*g[i];p[i]-=lr*(o.m[i]/(1-.9**o.t))/(Math.sqrt(o.v[i]/(1-.999**o.t))+1e-8)}};
const psnr=mse=>-10*Math.log10(Math.max(mse,1e-10));

/* ---------- graph SLAM: unknowns are all poses (x,y,θ) and all landmarks (x,y) ---------- */
const SL_N=52,SL_RANGE=2.6,SL_R=3.5;
const slTruth=()=>{const poses=Array.from({length:SL_N},(_,k)=>{const a=k*2*Math.PI/42;return[SL_R*Math.cos(a),SL_R*Math.sin(a),a+Math.PI/2]});
 const lm=[];for(let i=0;i<9;i++){const a=i*2*Math.PI/9+.15;lm.push([(SL_R+1.1)*Math.cos(a),(SL_R+1.1)*Math.sin(a)])}for(let i=0;i<6;i++){const a=i*2*Math.PI/6+.5;lm.push([(SL_R-1.3)*Math.cos(a),(SL_R-1.3)*Math.sin(a)])}return{poses,lm}};
const slRel=(a,b)=>{const c=Math.cos(a[2]),s=Math.sin(a[2]),dx=b[0]-a[0],dy=b[1]-a[1];return[c*dx+s*dy,-s*dx+c*dy,wrap(b[2]-a[2])]};
const slMove=(p,u)=>{const c=Math.cos(p[2]),s=Math.sin(p[2]);return[p[0]+c*u[0]-s*u[1],p[1]+s*u[0]+c*u[1],p[2]+u[2]]};
const slSee=(p,q)=>[Math.hypot(q[0]-p[0],q[1]-p[1]),wrap(Math.atan2(q[1]-p[1],q[0]-p[0])-p[2])];
const slPoint=(p,z)=>[p[0]+z[0]*Math.cos(p[2]+z[1]),p[1]+z[0]*Math.sin(p[2]+z[1])];
/* noise: odometry (m, rad) and sensor (m, rad) standard deviations */
const slData=(so,seed)=>{const T=slTruth(),r=lcg(seed),sth=so*.35,sr=.05,sb=.015;
 const odo=T.poses.slice(1).map((p,k)=>{const u=slRel(T.poses[k],p);return[u[0]+so*gau(r),u[1]+so*gau(r),u[2]+sth*gau(r)]});
 const obs=T.poses.map(p=>{const o=[];T.lm.forEach((q,id)=>{const z=slSee(p,q);if(z[0]<=SL_RANGE)o.push({id,r:z[0]+sr*gau(r),b:wrap(z[1]+sb*gau(r))})});return o});
 return{T,odo,obs,sig:[so,so,sth],sz:[sr,sb]}};
/* Cholesky solve of the symmetric positive-definite system H x = g (H is overwritten) */
const chol=(H,g,n)=>{for(let j=0;j<n;j++){let d=H[j*n+j];for(let k=0;k<j;k++)d-=H[j*n+k]**2;d=Math.sqrt(Math.max(d,1e-12));H[j*n+j]=d;
  for(let i=j+1;i<n;i++){let s=H[i*n+j];for(let k=0;k<j;k++)s-=H[i*n+k]*H[j*n+k];H[i*n+j]=s/d}}
 const x=Float64Array.from(g);for(let i=0;i<n;i++){for(let k=0;k<i;k++)x[i]-=H[i*n+k]*x[k];x[i]/=H[i*n+i]}
 for(let i=n-1;i>=0;i--){for(let k=i+1;k<n;k++)x[i]-=H[k*n+i]*x[k];x[i]/=H[i*n+i]}return x};
/* residuals and analytic Jacobians of one odometry edge and one range-bearing observation */
const slOdoRes=(a,b,u)=>{const p=slRel(a,b),c=Math.cos(a[2]),s=Math.sin(a[2]);
 return{r:[p[0]-u[0],p[1]-u[1],wrap(p[2]-u[2])],A:[[-c,-s,p[1]],[s,-c,-p[0]],[0,0,-1]],B:[[c,s,0],[-s,c,0],[0,0,1]]}};
const slObsRes=(p,q,z)=>{const dx=q[0]-p[0],dy=q[1]-p[1],d2=Math.max(dx*dx+dy*dy,1e-9),d=Math.sqrt(d2);
 return{r:[d-z.r,wrap(Math.atan2(dy,dx)-p[2]-z.b)],A:[[-dx/d,-dy/d,0],[dy/d2,-dx/d2,-1]],B:[[dx/d,dy/d],[-dy/d2,dx/d2]]}};
/* one Gauss–Newton step over the current graph; returns the largest update */
const slGN=(G,D)=>{const np=G.poses.length,n=3*np+2*G.lm.length,H=new Float64Array(n*n),g=new Float64Array(n);
 const add=(blocks,r,w)=>{for(let k=0;k<r.length;k++)for(const[i0,J]of blocks)for(let a=0;a<J[k].length;a++){g[i0+a]-=w[k]*J[k][a]*r[k];for(const[j0,K]of blocks)for(let b=0;b<K[k].length;b++)H[(i0+a)*n+j0+b]+=w[k]*J[k][a]*K[k][b]}};
 const wo=D.sig.map(s=>1/Math.max(s,.01)**2),wz=D.sz.map(s=>1/s**2);
 for(let k=0;k+1<np;k++){const e=slOdoRes(G.poses[k],G.poses[k+1],D.odo[k]);add([[3*k,e.A],[3*k+3,e.B]],e.r,wo)}
 for(const o of G.edges){const e=slObsRes(G.poses[o.k],G.lm[o.j],o);add([[3*o.k,e.A],[3*np+2*o.j,e.B]],e.r,wz)}
 for(let i=0;i<3;i++)H[i*n+i]+=1e8;                        /* the first pose defines the frame */
 for(let i=0;i<n;i++)H[i*n+i]+=1e-6;
 const x=chol(H,g,n);let m=0;for(let k=0;k<np;k++){for(let i=0;i<3;i++){G.poses[k][i]+=x[3*k+i];m=Math.max(m,Math.abs(x[3*k+i]))}}
 G.lm.forEach((q,j)=>{for(let i=0;i<2;i++){q[i]+=x[3*np+2*j+i];m=Math.max(m,Math.abs(x[3*np+2*j+i]))}});return m};
const slMemo=new Map();
/* opt: false = dead reckoning; assoc 'id' (the true identity is given) or 'nn' (nearest map point inside the gate);
   loop: false = only map points seen in the last 6 steps may be matched */
const slRun=({so,seed,opt,assoc,gate,loop})=>{const key=[so,seed,+opt,assoc,gate,+loop].join();if(slMemo.has(key))return slMemo.get(key);
 const D=slData(so,seed),G={poses:[D.T.poses[0].slice()],lm:[],edges:[]},meta=[],steps=[];let wrong=0,closures=0;
 for(let k=0;k<SL_N;k++){if(k)G.poses.push(slMove(G.poses[k-1],D.odo[k-1]));const used=new Set();
  for(const z of D.obs[k]){const w=slPoint(G.poses[k],[z.r,z.b]);let j=-1,best=assoc==='id'?Infinity:gate;
   for(let i=0;i<G.lm.length;i++){if(used.has(i)||(!loop&&k-meta[i].last>6))continue;
    if(assoc==='id'){if(meta[i].id===z.id){j=i;break}}else{const d=Math.hypot(G.lm[i][0]-w[0],G.lm[i][1]-w[1]);if(d<best){best=d;j=i}}}
   if(j<0){j=G.lm.length;G.lm.push(w);meta.push({id:z.id,first:k,last:k})}else{if(meta[j].id!==z.id)wrong++;if(k-meta[j].last>20)closures++;meta[j].last=k}
   used.add(j);G.edges.push({k,j,r:z.r,b:z.b})}
  if(opt&&k)for(let it=0;it<2;it++)if(slGN(G,D)<1e-4)break;
  if(opt&&k===SL_N-1)for(let it=0;it<12;it++)if(slGN(G,D)<1e-6)break;
  steps.push({poses:G.poses.map(p=>p.slice()),lm:G.lm.map(q=>q.slice()),seen:D.obs[k].map(z=>slPoint(G.poses[k],[z.r,z.b]))})}
 const P=G.poses,err=P.map((p,k)=>Math.hypot(p[0]-D.T.poses[k][0],p[1]-D.T.poses[k][1]));
 const out={D,steps,err,ate:Math.sqrt(err.reduce((s,e)=>s+e*e,0)/err.length),end:err[SL_N-1],nlm:G.lm.length,seen:new Set(D.obs.flat().map(o=>o.id)).size,wrong,closures};
 if(slMemo.size>24)slMemo.clear();slMemo.set(key,out);return out};

/* ---------- differentiable rasterisation of one triangle ---------- */
const DR=40,DR_T=[[11,9],[32,15],[18,31]];
/* signed distance (positive inside) of p to the triangle V=[x0,y0,x1,y1,x2,y2], with its exact gradient wrt V */
const triSd=(V,px,py,grad)=>{let best=Infinity,bi=0,bt=0,nx=0,ny=0,pos=0,neg=0;
 for(let i=0;i<3;i++){const ax=V[2*i],ay=V[2*i+1],j=(i+1)%3,ex=V[2*j]-ax,ey=V[2*j+1]-ay,wx=px-ax,wy=py-ay,cr=ex*wy-ey*wx;if(cr>0)pos++;else neg++;
  const t=Math.max(0,Math.min(1,(wx*ex+wy*ey)/Math.max(ex*ex+ey*ey,1e-12))),dx=wx-t*ex,dy=wy-t*ey,d=Math.hypot(dx,dy);if(d<best){best=d;bi=i;bt=t;nx=dx;ny=dy}}
 const s=pos===3||neg===3?1:-1;if(grad){grad.fill(0);if(best>1e-9){const j=(bi+1)%3,ux=-s*nx/best,uy=-s*ny/best;grad[2*bi]+=(1-bt)*ux;grad[2*bi+1]+=(1-bt)*uy;grad[2*j]+=bt*ux;grad[2*j+1]+=bt*uy}}return s*best};
/* target coverage: exact hard rasterisation with 4x4 samples per pixel */
const drTarget=(()=>{let m=null;return()=>{if(m)return m;m=new Float64Array(DR*DR);const V=DR_T.flat();for(let y=0;y<DR;y++)for(let x=0;x<DR;x++){let c=0;for(let a=0;a<4;a++)for(let b=0;b<4;b++)c+=triSd(V,x+(a+.5)/4,y+(b+.5)/4)>0;m[y*DR+x]=c/16}return m}})();
const drCover=(V,tau,soft)=>{const m=new Float64Array(DR*DR);for(let y=0;y<DR;y++)for(let x=0;x<DR;x++){const d=triSd(V,x+.5,y+.5);m[y*DR+x]=soft?sig(d/tau):+(d>0)}return m};
/* loss = sum of squared pixel differences / area of the target; grad is analytic (zero for the hard rasteriser) */
const drLoss=(V,tau,soft,grad)=>{const T=drTarget();let A=0;for(const v of T)A+=v;const g=new Float64Array(6);let L=0;if(grad)grad.fill(0);
 for(let y=0;y<DR;y++)for(let x=0;x<DR;x++){const d=triSd(V,x+.5,y+.5,soft&&grad?g:null),a=soft?sig(d/tau):+(d>0),e=a-T[y*DR+x];L+=e*e/A;
  if(soft&&grad){const k=2*e*a*(1-a)/tau/A;for(let i=0;i<6;i++)grad[i]+=k*g[i]}}return L};
const drStart=off=>DR_T.flatMap(([x,y],i)=>[x+off+[2.137,-2.829,1.071][i],y+off*.6+[-1.853,1.219,3.043][i]]);
const drIoU=V=>{const T=drTarget(),m=drCover(V,1,false);let i=0,u=0;for(let k=0;k<m.length;k++){const a=m[k]>.5,b=T[k]>=.5;i+=a&&b;u+=a||b}return u?i/u:0};
const drInit=(off)=>({V:Float64Array.from(drStart(off)),o:adam(6),g:new Float64Array(6),it:0});
const drStep=(s,tau,soft)=>{drLoss(s.V,tau,soft,s.g);s.o.t++;adamStep(s.o,s.V,s.g,.35);s.it++};

/* ---------- flatland world shared by the NeRF and the splats: coloured discs in [-1,1]^2 seen by 1-D pinhole cameras ---------- */
const DISCS=[[-.38,.22,.3,[.95,.32,.55]],[.34,.3,.22,[.18,.83,.75]],[.12,-.38,.34,[.98,.76,.2]]],DENS=14;
const W=48,FOC=62,CAMR=2.6,NEAR=1.35,FAR=3.85;
const camAt=a=>{const c=[CAMR*Math.cos(a),CAMR*Math.sin(a)],d=[-Math.cos(a),-Math.sin(a)],r=[-d[1],d[0]];return{c,d,r}};
const rayOf=(cam,i)=>{const s=(i+.5-W/2)/FOC,x=cam.d[0]+s*cam.r[0],y=cam.d[1]+s*cam.r[1],n=Math.hypot(x,y);return[x/n,y/n]};
const sceneAt=(x,y)=>{for(const[cx,cy,r,col]of DISCS)if((x-cx)**2+(y-cy)**2<r*r)return{s:DENS,c:col};return{s:0,c:[0,0,0]}};
/* reference image of a camera: emission–absorption integral with 384 samples per ray */
const gtImage=cam=>{const out=new Float64Array(W*3),N=384,dt=(FAR-NEAR)/N;for(let i=0;i<W;i++){const d=rayOf(cam,i);let T=1;for(let k=0;k<N;k++){const t=NEAR+(k+.5)*dt,q=sceneAt(cam.c[0]+t*d[0],cam.c[1]+t*d[1]);if(!q.s)continue;const a=1-Math.exp(-q.s*dt);for(let j=0;j<3;j++)out[i*3+j]+=T*a*q.c[j];T*=1-a}}return out};
const viewSet=n=>Array.from({length:n},(_,k)=>{const cam=camAt(.3+k*2*Math.PI/n);return{cam,img:gtImage(cam)}});
/* test cameras never used for training */
let testSet=null;const tests=()=>testSet||(testSet=[0,1,2,3,4,5].map(k=>{const cam=camAt(.3+Math.PI/7+k*Math.PI/3);return{cam,img:gtImage(cam)}}));
const imgMSE=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=(a[i]-b[i])**2;return s/a.length};

/* ---------- NeRF: positional encoding -> 2x32 ReLU -> (density, rgb), volume rendering, analytic backpropagation, Adam ---------- */
const NH=32,NS=32;
const nfNew=(L,views,seed=3)=>{const ni=2+4*L,n=ni*NH+NH+NH*NH+NH+NH*4+4,p=new Float64Array(n),r=lcg(seed);
 const o={ni,L,p,g:new Float64Array(n),opt:adam(n),it:0,r:lcg(seed+17),views:viewSet(views),i1:ni*NH,i2:ni*NH+NH,i3:ni*NH+NH+NH*NH,i4:ni*NH+2*NH+NH*NH,i5:ni*NH+2*NH+NH*NH+NH*4};
 for(let i=0;i<o.i1;i++)p[i]=gau(r)*Math.sqrt(2/ni);for(let i=o.i2;i<o.i3;i++)p[i]=gau(r)*Math.sqrt(2/NH);for(let i=o.i4;i<o.i5;i++)p[i]=gau(r)*Math.sqrt(1/NH);return o};
const nfEnc=(o,x,y,e)=>{e[0]=x;e[1]=y;for(let k=0;k<o.L;k++){const f=Math.PI*(1<<k)*.5,b=2+4*k;e[b]=Math.sin(f*x);e[b+1]=Math.cos(f*x);e[b+2]=Math.sin(f*y);e[b+3]=Math.cos(f*y)}};
const buf=()=>({e:new Float64Array(26),h1:new Float64Array(NH),h2:new Float64Array(NH),y:new Float64Array(4)});
const nfFwd=(o,x,y,b)=>{const{p,ni}=o;nfEnc(o,x,y,b.e);for(let j=0;j<NH;j++){let s=p[o.i1+j];for(let i=0;i<ni;i++)s+=p[j*ni+i]*b.e[i];b.h1[j]=s>0?s:0}
 for(let j=0;j<NH;j++){let s=p[o.i3+j];for(let i=0;i<NH;i++)s+=p[o.i2+j*NH+i]*b.h1[i];b.h2[j]=s>0?s:0}
 for(let j=0;j<4;j++){let s=p[o.i5+j];for(let i=0;i<NH;i++)s+=p[o.i4+j*NH+i]*b.h2[i];b.y[j]=s}
 b.sigma=Math.log1p(Math.exp(b.y[0]-1))*4;b.c=[sig(b.y[1]),sig(b.y[2]),sig(b.y[3])];return b};
const nfBack=(o,b,dSigma,dc)=>{const{p,g,ni}=o,dy=[dSigma*4*sig(b.y[0]-1),dc[0]*b.c[0]*(1-b.c[0]),dc[1]*b.c[1]*(1-b.c[1]),dc[2]*b.c[2]*(1-b.c[2])],d2=new Float64Array(NH),d1=new Float64Array(NH);
 for(let j=0;j<4;j++){g[o.i5+j]+=dy[j];for(let i=0;i<NH;i++){g[o.i4+j*NH+i]+=dy[j]*b.h2[i];d2[i]+=dy[j]*p[o.i4+j*NH+i]}}
 for(let j=0;j<NH;j++){if(!(b.h2[j]>0))continue;g[o.i3+j]+=d2[j];for(let i=0;i<NH;i++){g[o.i2+j*NH+i]+=d2[j]*b.h1[i];d1[i]+=d2[j]*p[o.i2+j*NH+i]}}
 for(let j=0;j<NH;j++){if(!(b.h1[j]>0))continue;g[o.i1+j]+=d1[j];for(let i=0;i<ni;i++)g[j*ni+i]+=d1[j]*b.e[i]}};
const RB=Array.from({length:NS},buf);
/* render one ray; if target is given, add the gradient of scale*|C - target|^2 */
const nfRay=(o,cam,i,jit,target,scale)=>{const d=rayOf(cam,i),dt=(FAR-NEAR)/NS,T=new Float64Array(NS),al=new Float64Array(NS),C=[0,0,0];let Tr=1;
 for(let k=0;k<NS;k++){const t=NEAR+(k+(jit?jit():.5))*dt,b=nfFwd(o,cam.c[0]+t*d[0],cam.c[1]+t*d[1],RB[k]);al[k]=1-Math.exp(-b.sigma*dt);T[k]=Tr;for(let j=0;j<3;j++)C[j]+=Tr*al[k]*b.c[j];Tr*=1-al[k]}
 if(!target)return C;
 const dC=[0,1,2].map(j=>2*(C[j]-target[j])*scale),B=[0,0,0];
 for(let k=NS-1;k>=0;k--){const b=RB[k];let dA=0;for(let j=0;j<3;j++)dA+=dC[j]*T[k]*(b.c[j]-B[j]);
  nfBack(o,b,dA*dt*(1-al[k]),[0,1,2].map(j=>dC[j]*T[k]*al[k]));for(let j=0;j<3;j++)B[j]=al[k]*b.c[j]+(1-al[k])*B[j]}
 return C};
const NBATCH=24;
const nfStep=o=>{o.g.fill(0);for(let n=0;n<NBATCH;n++){const v=o.views[(o.r()*o.views.length)|0],i=(o.r()*W)|0;nfRay(o,v.cam,i,o.r,v.img.subarray(i*3,i*3+3),1/(3*NBATCH))}
 o.opt.t++;adamStep(o.opt,o.p,o.g,o.it<900?.01:.004);o.it++};
const nfImage=(o,cam)=>{const out=new Float64Array(W*3);for(let i=0;i<W;i++){const C=nfRay(o,cam,i);out.set(C,i*3)}return out};
const nfPSNR=(o,set)=>psnr(set.reduce((s,v)=>s+imgMSE(nfImage(o,v.cam),v.img),0)/set.length);

/* ---------- Gaussian splatting in flatland: anisotropic 2-D Gaussians, perspective projection of the covariance, front-to-back alpha ----------
   parameters per Gaussian: x, y, log s1, log s2, angle, opacity logit, r, g, b logits */
const GP=9,GMAX=80;
const gsNew=(n,views,seed=5,densify=false)=>{const r=lcg(seed),p=new Float64Array(GMAX*GP);for(let k=0;k<n;k++){const a=[(r()-.5)*1.6,(r()-.5)*1.6,Math.log(.09),Math.log(.09),r()*Math.PI,-1,r()-.5,r()-.5,r()-.5];p.set(a,k*GP)}
 return{n,p,g:new Float64Array(GMAX*GP),opt:adam(GMAX*GP),it:0,views:viewSet(views),densify,acc:new Float64Array(GMAX),r}};
const gsProject=(q,k,cam)=>{const x=q[k],y=q[k+1],a=(x-cam.c[0])*cam.r[0]+(y-cam.c[1])*cam.r[1],z=(x-cam.c[0])*cam.d[0]+(y-cam.c[1])*cam.d[1];
 const s1=Math.exp(2*q[k+2]),s2=Math.exp(2*q[k+3]),cs=Math.cos(q[k+4]),sn=Math.sin(q[k+4]),sxx=cs*cs*s1+sn*sn*s2,syy=sn*sn*s1+cs*cs*s2,sxy=cs*sn*(s1-s2);
 const J=[FOC/z*(cam.r[0]-a/z*cam.d[0]),FOC/z*(cam.r[1]-a/z*cam.d[1])];
 return{k,a,z,u:W/2+FOC*a/z,J,s1,s2,cs,sn,sxx,syy,sxy,v:J[0]*J[0]*sxx+2*J[0]*J[1]*sxy+J[1]*J[1]*syy+.25,o:sig(q[k+5]),c:[sig(q[k+6]),sig(q[k+7]),sig(q[k+8])]}};
/* image of one camera; with target, adds the gradient of scale*sum|C-target|^2 to o.g */
const gsRender=(o,cam,target,scale)=>{const G=[];for(let n=0;n<o.n;n++){const g=gsProject(o.p,n*GP,cam);if(g.z>.2)G.push(g)}G.sort((a,b)=>a.z-b.z);
 const m=G.length,out=new Float64Array(W*3),al=new Float64Array(m),T=new Float64Array(m),dU=new Float64Array(m),dV=new Float64Array(m),dO=new Float64Array(m),dC=new Float64Array(m*3);
 for(let i=0;i<W;i++){const u=i+.5;let Tr=1;for(let k=0;k<m;k++){const g=G[k],e=u-g.u;al[k]=Math.min(.999,g.o*Math.exp(-.5*e*e/g.v));T[k]=Tr;for(let j=0;j<3;j++)out[i*3+j]+=Tr*al[k]*g.c[j];Tr*=1-al[k]}
  if(!target)continue;const d=[0,1,2].map(j=>2*(out[i*3+j]-target[i*3+j])*scale),B=[0,0,0];
  for(let k=m-1;k>=0;k--){const g=G[k],e=u-g.u;let dA=0;for(let j=0;j<3;j++){dA+=d[j]*T[k]*(g.c[j]-B[j]);dC[k*3+j]+=d[j]*T[k]*al[k]}
   dU[k]+=dA*al[k]*e/g.v;dV[k]+=dA*al[k]*e*e/(2*g.v*g.v);dO[k]+=dA*al[k]/g.o;for(let j=0;j<3;j++)B[j]=al[k]*g.c[j]+(1-al[k])*B[j]}}
 if(target)G.forEach((g,n)=>{const k=g.k,gr=o.g,{J,sxx,sxy,syy,a,z,cs,sn,s1,s2}=g,r=cam.r,dd=cam.d,f=FOC/z/z;
  const gJx=2*(sxx*J[0]+sxy*J[1])*dV[n],gJy=2*(sxy*J[0]+syy*J[1])*dV[n];
  const da=dU[n]*FOC/z-f*(gJx*dd[0]+gJy*dd[1]),dz=-dU[n]*f*a+gJx*(-f*r[0]+2*f*a/z*dd[0])+gJy*(-f*r[1]+2*f*a/z*dd[1]);
  gr[k]+=da*r[0]+dz*dd[0];gr[k+1]+=da*r[1]+dz*dd[1];
  const p1=J[0]*cs+J[1]*sn,p2=-J[0]*sn+J[1]*cs;gr[k+2]+=dV[n]*2*s1*p1*p1;gr[k+3]+=dV[n]*2*s2*p2*p2;gr[k+4]+=dV[n]*2*(s1-s2)*p1*p2;
  gr[k+5]+=dO[n]*g.o*(1-g.o);for(let j=0;j<3;j++)gr[k+6+j]+=dC[n*3+j]*g.c[j]*(1-g.c[j])});
 return out};
const gsLoss=(o,grad)=>{if(grad)o.g.fill(0);let s=0;const sc=1/(o.views.length*W*3);for(const v of o.views){const img=gsRender(o,v.cam,grad?v.img:null,sc);s+=imgMSE(img,v.img)/o.views.length}return s};
const GLR=[.008,.008,.02,.02,.03,.05,.05,.05,.05];
/* adaptive density control: drop nearly transparent Gaussians, split those whose position gradient stays largest */
const gsDensify=o=>{const keep=[];for(let n=0;n<o.n;n++)if(sig(o.p[n*GP+5])>.05)keep.push(n);
 const move=(arr,to,from)=>arr.copyWithin(to*GP,from*GP,from*GP+GP);keep.forEach((from,to)=>{move(o.p,to,from);move(o.opt.m,to,from);move(o.opt.v,to,from);o.acc[to]=o.acc[from]});o.n=keep.length;
 const order=Array.from({length:o.n},(_,i)=>i).sort((a,b)=>o.acc[b]-o.acc[a]).slice(0,Math.min(Math.ceil(o.n*.4),GMAX-o.n));
 for(const i of order){const j=o.n++,k=i*GP,l=j*GP,q=o.p,big=q[k+2]>=q[k+3]?0:1,th=q[k+4]+big*Math.PI/2,s=Math.exp(q[k+2+big]);move(q,j,i);o.opt.m.fill(0,l,l+GP);o.opt.v.fill(0,l,l+GP);
  for(const[m,sg]of[[k,1],[l,-1]]){q[m]+=sg*.6*s*Math.cos(th);q[m+1]+=sg*.6*s*Math.sin(th);q[m+2+big]-=Math.log(1.6)}}
 o.acc.fill(0)};
const gsStep=o=>{gsLoss(o,true);o.opt.t++;for(let n=0;n<o.n;n++){const k=n*GP;o.acc[n]+=Math.hypot(o.g[k],o.g[k+1]);for(let j=0;j<GP;j++)adamStep(o.opt,o.p,o.g,GLR[j],k+j,1)
  o.p[k+2]=Math.max(Math.log(.015),Math.min(Math.log(.5),o.p[k+2]));o.p[k+3]=Math.max(Math.log(.015),Math.min(Math.log(.5),o.p[k+3]))}
 o.it++;if(o.densify&&o.it%100===0&&o.it<=800)gsDensify(o)};
const gsPSNR=(o,set)=>psnr(set.reduce((s,v)=>s+imgMSE(gsRender(o,v.cam),v.img),0)/set.length);

globalThis.vision2&&Object.assign(globalThis.vision2,{lcg,wrap,chol,slTruth,slData,slRun,slOdoRes,slObsRes,slRel,slMove,slSee,slPoint,triSd,drTarget,drLoss,drInit,drStep,drIoU,drStart,DR,
 W,camAt,rayOf,gtImage,viewSet,tests,imgMSE,nfNew,nfStep,nfRay,nfImage,nfPSNR,nfFwd,buf,gsNew,gsStep,gsLoss,gsRender,gsPSNR,gsDensify,GP,sceneAt});

/* ---------- drawing: each experiment paints canvases that are shown as panels in the scene ---------- */
const panel=(C,w,h,sw,x,y)=>{const T=C.T,cv=document.createElement('canvas');cv.width=w;cv.height=h;const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(sw,sw*h/w),new T.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false,color:'#cfcfd8'}));m.position.set(x,y,0);C.g.add(m);return{cx:cv.getContext('2d'),w,h,up(){tx.needsUpdate=true}}};
const bg=P=>{P.cx.clearRect(0,0,P.w,P.h);P.cx.fillStyle='#0d1024';P.cx.fillRect(0,0,P.w,P.h)};
const rgb=(c,i=0)=>`rgb(${Math.round(255*c[i])},${Math.round(255*c[i+1])},${Math.round(255*c[i+2])})`;
const txt=(P,s,x,y,col='#dfe3ff',sz=22)=>{const c=P.cx;c.fillStyle=col;c.font=sz+'px Vazirmatn, sans-serif';c.textAlign='center';c.fillText(L(s),x,y)};
const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const path=(c,pts,col,wd,dash=[])=>{c.strokeStyle=col;c.lineWidth=wd;c.setLineDash(dash);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.setLineDash([])};

/* ---------- SLAM ---------- */
const slArgs=p=>({so:p.so,seed:p.seed,opt:p.opt,assoc:p.assoc,gate:p.gate,loop:p.loop});
EXPS.push({id:'slam',subj:'math',lvl:3,glow:.15,floorY:-3.8,cam:{p:[0,-1.2,10],t:[0,-1.2,0]},
name:tag('SLAM با گراف','Graph SLAM'),tag:tag('هم‌زمان: «کجا هستم؟» و «نقشه چیست؟»','Where am I, and what does the map look like? At once'),
desc:tag('رباتی روی یک حلقه حرکت می‌کند. خط‌چین سفید مسیر واقعی، فیروزه‌ای برآورد ربات، لوزی‌های خاکستری نشانه‌های واقعی و دایره‌های زرد نقشه‌ی برآوردشده‌اند. ربات فقط جابه‌جایی نویزی خود و فاصله و زاویه‌ی نشانه‌های نزدیک را دارد. «بستن حلقه» را خاموش کنید و تفاوت را ببینید.','A robot drives round a loop. The white dashed line is the true path, teal is the robot\'s estimate, grey diamonds are the true landmarks and yellow circles the estimated map. The robot only has its noisy motion readings and the range and bearing of nearby landmarks. Switch loop closure off and compare.'),
formula:'x* = argmin Σ ‖f(xₖ,xₖ₊₁) − uₖ‖²_Ω + Σ ‖h(xₖ,mⱼ) − zₖⱼ‖²_Ω',icon:'M12 4a8 8 0 108 8M20 4v6h-6M12 12h.01',
params:[PR('so','نویز حرکت σ (m)','Motion noise σ (m)',0,.12,.01,.06),PR('seed','شماره‌ی نویز','Noise draw',1,9,1,1),PT('opt','بهینه‌سازی گراف','Optimise the graph',true),PT('loop','بستن حلقه','Loop closure',true),
 PL('assoc','تطبیق نشانه‌ها','Data association',[['nn','نزدیک‌ترین همسایه','Nearest neighbour'],['id','هویت معلوم','Known identity']],'nn'),PR('gate','آستانه‌ی تطبیق (m)','Matching gate (m)',.2,2,.1,.9),PB('go','پخش از اول','Replay','primary',true)],
init(S,C){S.P=panel(C,720,720,6.6,0,0);S.k=SL_N-1;S.acc=0;S.run=slRun(slArgs(S.p));this.draw(S)},
draw(S){const P=S.P,c=P.cx,R=S.run,st=R.steps[S.k],T=R.D.T,m=q=>[P.w/2+q[0]*68,P.h/2-q[1]*68];bg(P);
 T.lm.forEach(q=>{const[x,y]=m(q);path(c,[[x,y-9],[x+9,y],[x,y+9],[x-9,y],[x,y-9]],'#8892c8',2)});
 path(c,T.poses.slice(0,S.k+1).map(m),'#ffffff',2,[8,7]);
 const e=st.poses[st.poses.length-1],o=m(e);st.seen.forEach(q=>path(c,[o,m(q)],'rgba(255,94,207,.55)',1.5));
 st.lm.forEach(q=>{const[x,y]=m(q);c.strokeStyle='#ffcc55';c.lineWidth=3;c.beginPath();c.arc(x,y,7,0,7);c.stroke()});
 path(c,st.poses.map(m),'#2dd4bf',4);st.poses.forEach(p=>{const[x,y]=m(p);dot(c,x,y,3,'#2dd4bf')});
 dot(c,o[0],o[1],9,'#ff5ecf');path(c,[o,[o[0]+22*Math.cos(e[2]),o[1]-22*Math.sin(e[2])]],'#ff5ecf',4);P.up()},
update(S,dt){if(S.lang!==LANG){S.lang=LANG;this.draw(S)}if(S.k<SL_N-1){S.acc+=dt;while(S.acc>.11&&S.k<SL_N-1){S.acc-=.11;S.k++}this.draw(S)}},
onParam(S){S.run=slRun(slArgs(S.p));S.k=SL_N-1;this.draw(S)},primary(S){S.k=0;S.acc=0;this.draw(S)},pick(){},
chart(S){const R=S.run,o=slRun({...slArgs(S.p),opt:false}),pts=e=>e.map((v,k)=>[k,v]);
 return{x:L(tag('گام','step')),y:'error (m)',y0:0,lines:[{name:tag('خطای برآورد فعلی','Current estimate'),color:'#2dd4bf',pts:pts(R.err)},{name:tag('فقط جمع‌زدن حرکت','Dead reckoning'),color:'#ff5ecf',pts:pts(o.err)}]}},
read(S){const R=S.run,o=slRun({...slArgs(S.p),opt:false});
 return[[tag('خطای مسیر RMSE (m)','Trajectory RMSE (m)'),fmt(R.ate,3)],[tag('خطای پایانی (m)','Final error (m)'),fmt(R.end,3)],[tag('بدون اصلاح: RMSE (m)','Without correction: RMSE (m)'),fmt(o.ate,3)],
  [tag('نشانه‌های نقشه / دیده‌شده','Map landmarks / seen'),R.nlm+' / '+R.seen],[tag('تطبیق غلط','Wrong matches'),R.wrong],[tag('دیدار دوباره (حلقه)','Re-observations (loop)'),R.closures],[tag('گام نمایش','Step shown'),S.k+1]].map(([a,b])=>[L(a),b])},
energy:()=>.2,tools:{slRun,slArgs}});

/* ---------- differentiable rendering ---------- */
EXPS.push({id:'diffrender',subj:'math',lvl:2,glow:.15,floorY:-3.2,cam:{p:[0,-.8,9],t:[0,-.8,0]},
name:tag('رندر تفاضلی','Differentiable Rendering'),tag:tag('از تفاوت پیکسل‌ها تا حرکت رأس‌ها','From pixel differences to moving vertices'),
desc:tag('هدف، مثلث سمت چپ است. سمت راست مثلثی است که فقط با پیروی از گرادیانِ خطای تصویر جابه‌جا می‌شود (خط سفید: مرز هدف؛ پیکان‌ها: جهت کاهش خطا). رسترساز «سخت» را انتخاب کنید و ببینید چرا هیچ حرکتی رخ نمی‌دهد.','The target is the triangle on the left. The one on the right moves only by following the gradient of the image error (white outline: target; arrows: downhill direction). Choose the “hard” rasteriser to see why nothing moves.'),
formula:'α(p) = sigmoid(d(p)/τ) ,  E = Σ (α − α*)²/A ,  V ← V − η ∂E/∂V',icon:'M4 19L10 4l10 12zM14 20h6v-6',
params:[PL('mode','رسترساز','Rasteriser',[['soft','نرم (مشتق‌پذیر)','Soft (differentiable)'],['hard','سخت (۰ یا ۱)','Hard (0 or 1)']],'soft'),PR('tau','نرمی لبه τ (px)','Edge softness τ (px)',.25,4,.25,1),PR('off','جابه‌جایی آغازین (px)','Starting offset (px)',-8,8,2,4,true),
 PT('auto','اجرای خودکار','Run automatically',true),PB('go','ده گام','Ten steps','primary',true),PB('rs','از نو','Reset','reset')],
init(S,C){S.A=panel(C,400,440,3.7,-2,0);S.B=panel(C,400,440,3.7,2,0);this.reset(S)},
reset(S){S.s=drInit(S.p.off);S.hist=[[0,drLoss(S.s.V,S.p.tau,S.p.mode==='soft')]];this.draw(S)},
draw(S){const soft=S.p.mode==='soft',k=400/DR,paint=(P,m,title)=>{bg(P);for(let y=0;y<DR;y++)for(let x=0;x<DR;x++){const v=m[y*DR+x];if(v<.004)continue;P.cx.fillStyle=`rgba(45,212,191,${v})`;P.cx.fillRect(x*k,y*k+40,k+.5,k+.5)}txt(P,title,200,30)};
 paint(S.A,drTarget(),tag('هدف','Target'));paint(S.B,drCover(S.s.V,S.p.tau,soft),tag('برآورد','Estimate'));
 const c=S.B.cx,pt=(V,i)=>[V[2*i]*k,V[2*i+1]*k+40],tv=DR_T.flat();path(c,[0,1,2,0].map(i=>pt(tv,i)),'#ffffff',2,[7,6]);path(c,[0,1,2,0].map(i=>pt(S.s.V,i)),'#ff5ecf',2.5);
 const g=new Float64Array(6);drLoss(S.s.V,S.p.tau,soft,g);for(let i=0;i<3;i++){const[x,y]=pt(S.s.V,i);dot(c,x,y,6,'#ff5ecf');const gx=-g[2*i],gy=-g[2*i+1],n=Math.hypot(gx,gy);if(n>1e-9){const l=Math.min(60,900*n);path(c,[[x,y],[x+gx/n*l,y+gy/n*l]],'#ffcc55',4);dot(c,x+gx/n*l,y+gy/n*l,4,'#ffcc55')}}
 S.A.up();S.B.up()},
run(S,n){const soft=S.p.mode==='soft';for(let i=0;i<n&&S.s.it<400;i++){drStep(S.s,S.p.tau,soft);if(S.s.it%5===0)S.hist.push([S.s.it,drLoss(S.s.V,S.p.tau,soft)])}this.draw(S)},
update(S){if(S.lang!==LANG){S.lang=LANG;this.draw(S)}if(S.p.auto&&S.s.it<400)this.run(S,2)},
onParam(S,k){if(k==='tau'||k==='mode')this.reset(S)},primary(S){this.run(S,10)},act(S,a){if(a==='reset')this.reset(S)},pick(){},
chart(S){return{x:L(tag('گام','step')),y:'E',y0:0,lines:[{name:tag('خطای تصویر','Image error'),color:'#2dd4bf',pts:S.hist.length>1?S.hist:[...S.hist,[1,S.hist[0][1]]]}]}},
read(S){const soft=S.p.mode==='soft',g=new Float64Array(6),E=drLoss(S.s.V,S.p.tau,soft,g),V=S.s.V,tv=DR_T.flat();
 let v=0;for(let i=0;i<3;i++)v+=Math.hypot(V[2*i]-tv[2*i],V[2*i+1]-tv[2*i+1])/3;
 return[[tag('گام','Step'),S.s.it],[tag('خطای تصویر E','Image error E'),fmt(E,4)],['‖∂E/∂V‖',fmt(Math.hypot(...g),4)],[tag('هم‌پوشانی IoU','Overlap IoU'),fmt(drIoU(V),3)],[tag('میانگین خطای رأس (px)','Mean vertex error (px)'),fmt(v,2)]].map(([a,b])=>[typeof a==='string'?a:L(a),b])},
energy:()=>.2,tools:{drLoss,drIoU}});

/* ---------- the world panels shared by NeRF and splatting ---------- */
const worldXY=(P,x,y)=>[P.w/2+x*P.w/3.4,P.h/2-y*P.w/3.4];
const drawCams=(P,views)=>{const c=P.cx;for(const v of views){const[x,y]=worldXY(P,v.cam.c[0]*.6,v.cam.c[1]*.6);dot(c,x,y,7,'#8892c8');path(c,[[x,y],worldXY(P,v.cam.c[0]*.48,v.cam.c[1]*.48)],'#8892c8',2)}};
const drawTruth=(P,views)=>{bg(P);const c=P.cx;for(const[x,y,r,col]of DISCS){const[a,b]=worldXY(P,x,y);dot(c,a,b,r*P.w/3.4,rgb(col))}drawCams(P,views);txt(P,tag('صحنه‌ی واقعی','True scene'),P.w/2,30)};
/* two strips: true and predicted 1-D image of the first unseen test camera */
const drawStrips=(P,img)=>{bg(P);const t=tests()[0].img,c=P.cx,k=(P.w-20)/W;for(let i=0;i<W;i++){c.fillStyle=rgb(t,3*i);c.fillRect(10+i*k,34,k+.5,30);c.fillStyle=rgb(img,3*i);c.fillRect(10+i*k,96,k+.5,30)}
 txt(P,tag('دوربین دیده‌نشده: تصویر واقعی','Unseen camera: true image'),P.w/2,25,'#dfe3ff',20);txt(P,tag('همان دوربین: خروجی مدل','Same camera: model output'),P.w/2,88,'#dfe3ff',20);P.up()};

/* ---------- NeRF ---------- */
const NF_MAX=1600;
EXPS.push({id:'nerf',subj:'math',lvl:3,glow:.15,floorY:-3.4,cam:{p:[0,-1.2,9.8],t:[0,-1.2,0]},
name:tag('NeRF دوبعدی','Flatland NeRF'),tag:tag('یک شبکه‌ی کوچک که صحنه را از روی عکس‌ها یاد می‌گیرد','A tiny network that learns a scene from pictures'),
desc:tag('دنیای دوبعدی است و دوربین‌ها عکس یک‌بعدی (یک ردیف پیکسل) می‌گیرند. شبکه همین حالا در مرورگر آموزش می‌بیند: برای هر نقطه، چگالی و رنگ می‌دهد و تصویر با جمع‌زدن روی پرتو ساخته می‌شود. سمت راست چیزی است که شبکه یاد گرفته است. L را صفر کنید تا ببینید رمزگذاری مکانی چه می‌کند.','The world is 2D and the cameras take 1D pictures (a row of pixels). The network is training in your browser right now: for every point it returns density and colour, and an image is built by summing along each ray. The right panel is what it has learnt. Set L to zero to see what positional encoding does.'),
formula:'C(r) = Σ Tᵢ (1 − e^(−σᵢδ)) cᵢ ,  Tᵢ = e^(−Σ_{j<i} σⱼδ) ,  γ(p) = (p, sin 2ᵏπp/2, cos 2ᵏπp/2)',icon:'M3 12l5-6v12zM8 12h6M17 8a4 4 0 100 8 4 4 0 000-8z',
params:[PR('L','سطح‌های رمزگذاری L','Encoding levels L',0,6,1,4,true),PR('nv','تعداد دوربین‌های آموزش','Training cameras',2,12,1,8,true),PT('auto','آموزش خودکار','Train automatically',true),PB('go','۱۰۰ گام','100 steps','primary',true),PB('rs','از نو','Reset','reset')],
init(S,C){S.A=panel(C,360,360,3.5,-1.95,.5);S.B=panel(C,360,360,3.5,1.95,.5);S.St=panel(C,520,136,5,0,-2.1);this.reset(S)},
reset(S){S.m=nfNew(S.p.L,S.p.nv);S.hist=[];S.acc=0;drawTruth(S.A,S.m.views);S.A.up();this.show(S)},
show(S){const m=S.m,P=S.B,n=44,b=buf(),c=P.cx;bg(P);const half=1.02,s=P.w/3.4;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=-half+(i+.5)*2*half/n,y=-half+(j+.5)*2*half/n,q=nfFwd(m,x,y,b),a=1-Math.exp(-q.sigma*.2);if(a<.02)continue;const[u,v]=worldXY(P,x,y),d=2*half/n*s;c.fillStyle=`rgba(${q.c.map(z=>Math.round(255*z))},${a})`;c.fillRect(u-d/2,v-d/2,d+.5,d+.5)}
 txt(P,tag('چیزی که شبکه یاد گرفته','What the network learnt'),P.w/2,30);P.up();drawStrips(S.St,nfImage(m,tests()[0].cam));
 S.tr=nfPSNR(m,m.views.slice(0,4));S.te=nfPSNR(m,tests());if(!S.hist.length||S.hist[S.hist.length-1][0]!==m.it)S.hist.push([m.it,S.tr,S.te]);S.shown=m.it},
run(S,n){for(let i=0;i<n&&S.m.it<NF_MAX;i++){nfStep(S.m);if(S.m.it%50===0)this.show(S)}if(S.m.it-S.shown>=20||S.m.it>=NF_MAX&&S.shown<NF_MAX)this.show(S)},
update(S,dt){if(S.lang!==LANG){S.lang=LANG;drawTruth(S.A,S.m.views);S.A.up();this.show(S)}if(S.p.auto&&S.m.it<NF_MAX)this.run(S,2)},
onParam(S){},primary(S){this.run(S,100);this.show(S)},act(S,a){if(a==='reset')this.reset(S)},pick(){},
chart(S){const h=S.hist.length>1?S.hist:[...S.hist,[1,S.hist[0][1],S.hist[0][2]]];return{x:L(tag('گام آموزش','training step')),y:'PSNR (dB)',lines:[{name:tag('دوربین‌های آموزش','Training cameras'),color:'#2dd4bf',pts:h.map(r=>[r[0],r[1]])},{name:tag('دوربین‌های دیده‌نشده','Unseen cameras'),color:'#ff5ecf',pts:h.map(r=>[r[0],r[2]])}]}},
read(S){const m=S.m;return[[tag('گام آموزش','Training step'),m.it+' / '+NF_MAX],[tag('PSNR آموزش (dB)','Training PSNR (dB)'),fmt(S.tr,1)],[tag('PSNR دیده‌نشده (dB)','Unseen PSNR (dB)'),fmt(S.te,1)],[tag('پارامترهای شبکه','Network parameters'),m.p.length],[tag('ورودی شبکه 2+4L','Network inputs 2+4L'),m.ni]].map(([a,b])=>[L(a),b])},
energy:()=>.2,tools:{}});

/* ---------- Gaussian splatting ---------- */
const GS_MAX=1500;
EXPS.push({id:'splat',subj:'math',lvl:3,glow:.15,floorY:-3.4,cam:{p:[0,-1.2,9.8],t:[0,-1.2,0]},
name:tag('Gaussian Splatting دوبعدی','Flatland Gaussian Splatting'),tag:tag('صحنه به‌صورت لکه‌های گاوسیِ جابه‌جاشدنی','A scene made of movable Gaussian blobs'),
desc:tag('همان دنیا و دوربین‌های «NeRF دوبعدی»، ولی بدون شبکه: صحنه مجموعه‌ای از بیضی‌های گاوسی است که جا، اندازه، جهت، رنگ و کدری هرکدام با گرادیان تنظیم می‌شود. هر گاوسی روی تصویر یک‌بعدی «پاشیده» و از جلو به عقب ترکیب می‌شود. سمت راست، خود گاوسی‌ها هستند.','The same world and cameras as the flatland NeRF, but with no network: the scene is a set of Gaussian ellipses whose position, size, angle, colour and opacity are tuned by gradients. Each one is “splatted” onto the 1D image and blended front to back. The right panel shows the Gaussians themselves.'),
formula:'σ²_u = J Σ Jᵀ ,  C(u) = Σ cᵢ αᵢ Π_{j<i}(1 − αⱼ) ,  αᵢ = oᵢ e^(−(u−μᵢ)²/2σ²ᵢ)',icon:'M8 9a4 3 0 108 0 4 3 0 10-8 0M4 16a3 2 0 106 0 3 2 0 10-6 0M14 17a3 3 0 106 0 3 3 0 10-6 0',
params:[PR('N','تعداد گاوسی آغازین','Starting Gaussians',3,60,1,30,true),PR('nv','تعداد دوربین‌های آموزش','Training cameras',2,12,1,8,true),PT('den','تقسیم و هرس خودکار','Split and prune',false,true),PT('auto','آموزش خودکار','Train automatically',true),PB('go','۱۰۰ گام','100 steps','primary',true),PB('rs','از نو','Reset','reset')],
init(S,C){S.A=panel(C,360,360,3.5,-1.95,.5);S.B=panel(C,360,360,3.5,1.95,.5);S.St=panel(C,520,136,5,0,-2.1);this.reset(S)},
reset(S){S.m=gsNew(S.p.N,S.p.nv,5,S.p.den);S.hist=[];drawTruth(S.A,S.m.views);S.A.up();this.show(S)},
show(S){const m=S.m,P=S.B,c=P.cx,s=P.w/3.4;bg(P);for(let n=0;n<m.n;n++){const k=n*GP,q=m.p,[u,v]=worldXY(P,q[k],q[k+1]),o=sig(q[k+5]),col=[sig(q[k+6]),sig(q[k+7]),sig(q[k+8])].map(z=>Math.round(255*z));
  c.save();c.translate(u,v);c.rotate(-q[k+4]);c.scale(Math.exp(q[k+2])*s,Math.exp(q[k+3])*s);const g=c.createRadialGradient(0,0,0,0,0,2.4);g.addColorStop(0,`rgba(${col},${o})`);g.addColorStop(.42,`rgba(${col},${o*.6})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.beginPath();c.arc(0,0,2.4,0,7);c.fill();c.restore()}
 txt(P,tag('گاوسی‌ها','The Gaussians'),P.w/2,30);P.up();drawStrips(S.St,gsRender(m,tests()[0].cam));S.tr=gsPSNR(m,m.views);S.te=gsPSNR(m,tests());if(!S.hist.length||S.hist[S.hist.length-1][0]!==m.it)S.hist.push([m.it,S.tr,S.te]);S.shown=m.it},
run(S,n){for(let i=0;i<n&&S.m.it<GS_MAX;i++){gsStep(S.m);if(S.m.it%50===0)this.show(S)}if(S.m.it-S.shown>=10||S.m.it>=GS_MAX&&S.shown<GS_MAX)this.show(S)},
update(S){if(S.lang!==LANG){S.lang=LANG;drawTruth(S.A,S.m.views);S.A.up();this.show(S)}if(S.p.auto&&S.m.it<GS_MAX)this.run(S,4)},
onParam(S){},primary(S){this.run(S,100);this.show(S)},act(S,a){if(a==='reset')this.reset(S)},pick(){},
chart(S){const h=S.hist.length>1?S.hist:[...S.hist,[1,S.hist[0][1],S.hist[0][2]]];return{x:L(tag('گام آموزش','training step')),y:'PSNR (dB)',lines:[{name:tag('دوربین‌های آموزش','Training cameras'),color:'#2dd4bf',pts:h.map(r=>[r[0],r[1]])},{name:tag('دوربین‌های دیده‌نشده','Unseen cameras'),color:'#ff5ecf',pts:h.map(r=>[r[0],r[2]])}]}},
read(S){const m=S.m;return[[tag('گام آموزش','Training step'),m.it+' / '+GS_MAX],[tag('PSNR آموزش (dB)','Training PSNR (dB)'),fmt(S.tr,1)],[tag('PSNR دیده‌نشده (dB)','Unseen PSNR (dB)'),fmt(S.te,1)],[tag('تعداد گاوسی','Gaussians'),m.n],[tag('پارامترها','Parameters'),m.n*GP]].map(([a,b])=>[L(a),b])},
energy:()=>.2,tools:{}});
}
