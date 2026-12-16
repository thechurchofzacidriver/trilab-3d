/* ================= 3D modelling & AI geometry: rigid transforms, stereo depth, ICP, Chamfer/F-score, PointNet, voxel memory =================
   Ideas adapted from the user's "AI 3D Modeling Lab" (nine modules). Not a copy: new scenes, every number re-derived and checked in tests/ai3d.js.
   Deliberate differences: the ICP rotation is Horn's closed-form quaternion (always det = +1, maps source to target; the reference code
   returned the inverse rotation), the Chamfer outlier has an exact closed form, and PointNet critical points are computed, not described. */
{
const D2R=Math.PI/180,I3=[1,0,0,0,1,0,0,0,1];
const mulM=(A,B)=>{const C=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return C};
const mulV=(A,v)=>[A[0]*v[0]+A[1]*v[1]+A[2]*v[2],A[3]*v[0]+A[4]*v[1]+A[5]*v[2],A[6]*v[0]+A[7]*v[1]+A[8]*v[2]];
const trp=A=>[A[0],A[3],A[6],A[1],A[4],A[7],A[2],A[5],A[8]];
const det3=A=>A[0]*(A[4]*A[8]-A[5]*A[7])-A[1]*(A[3]*A[8]-A[5]*A[6])+A[2]*(A[3]*A[7]-A[4]*A[6]);
const add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len3=a=>Math.hypot(a[0],a[1],a[2]);
const unit=a=>{const n=len3(a);return[a[0]/n,a[1]/n,a[2]/n]};
/* Rodrigues: rotation by th about the axis ax */
const rod=(ax,th)=>{const[x,y,z]=unit(ax),c=Math.cos(th),s=Math.sin(th),u=1-c;return[c+x*x*u,x*y*u-z*s,x*z*u+y*s,y*x*u+z*s,c+y*y*u,y*z*u-x*s,z*x*u-y*s,z*y*u+x*s,c+z*z*u]};
const rotAng=R=>Math.acos(clamp((R[0]+R[4]+R[8]-1)/2,-1,1));
const orthoErr=R=>{const M=mulM(trp(R),R);return Math.hypot(...M.map((v,i)=>v-I3[i]))};
/* unit quaternion (w,x,y,z) */
const qAx=(ax,th)=>{const[x,y,z]=unit(ax),s=Math.sin(th/2);return[Math.cos(th/2),x*s,y*s,z*s]};
const qMul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const qR=q=>{const[w,x,y,z]=q;return[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]};
const AXES={z:[0,0,1],y:[0,1,0],x:[1,0,0],d:[1,1,1]},P0=[1,2,1];
/* p' = R p + t ("rotate, then translate", T·R·p) against R (p + t) ("translate, then rotate", R·T·p) */
const rigCalc=(ax,thDeg,t)=>{const R=rod(AXES[ax],thDeg*D2R),Rp=mulV(R,P0),TR=add3(Rp,t),RT=mulV(R,add3(P0,t));return{R,TR,RT,Rt:mulV(R,t),gap:len3(sub3(TR,RT)),q:qAx(AXES[ax],thDeg*D2R)}};
/* ---- stereo ---- */
const stereoOf=(f,B,X,Z)=>{const uL=f*(X+B/2)/Z,uR=f*(X-B/2)/Z,d=uL-uR;return{uL,uR,d,Zr:f*B/d}};
/* ---- symmetric eigen-solver (Jacobi) and Horn's closed-form absolute orientation ---- */
const jacobi=(A0,n)=>{const A=A0.map(r=>r.slice()),V=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
 for(let sw=0;sw<80;sw++){let off=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)off+=A[i][j]*A[i][j];if(off<1e-30)break;
  for(let p=0;p<n-1;p++)for(let q=p+1;q<n;q++){if(Math.abs(A[p][q])<1e-300)continue;
   const th=(A[q][q]-A[p][p])/(2*A[p][q]),t=(th>=0?1:-1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c;
   for(let k=0;k<n;k++){const a=A[k][p],b=A[k][q];A[k][p]=c*a-s*b;A[k][q]=s*a+c*b}
   for(let k=0;k<n;k++){const a=A[p][k],b=A[q][k];A[p][k]=c*a-s*b;A[q][k]=s*a+c*b}
   for(let k=0;k<n;k++){const a=V[k][p],b=V[k][q];V[k][p]=c*a-s*b;V[k][q]=s*a+c*b}}}
 return{val:A.map((r,i)=>r[i]),vec:i=>V.map(r=>r[i])}};
const centroid=P=>{const c=[0,0,0];for(const p of P){c[0]+=p[0];c[1]+=p[1];c[2]+=p[2]}return c.map(v=>v/P.length)};
/* least-squares rigid motion R,t with Q ≈ R P + t (P source, Q target, same length); R is always a proper rotation */
const horn=(P,Q)=>{const cp=centroid(P),cq=centroid(Q),S=[[0,0,0],[0,0,0],[0,0,0]];
 for(let i=0;i<P.length;i++){const a=sub3(P[i],cp),b=sub3(Q[i],cq);for(let r=0;r<3;r++)for(let c=0;c<3;c++)S[r][c]+=a[r]*b[c]}
 const[sxx,sxy,sxz]=S[0],[syx,syy,syz]=S[1],[szx,szy,szz]=S[2];
 const N=[[sxx+syy+szz,syz-szy,szx-sxz,sxy-syx],[syz-szy,sxx-syy-szz,sxy+syx,szx+sxz],[szx-sxz,sxy+syx,-sxx+syy-szz,syz+szy],[sxy-syx,szx+sxz,syz+szy,-sxx-syy+szz]];
 const e=jacobi(N,4);let k=0;for(let i=1;i<4;i++)if(e.val[i]>e.val[k])k=i;
 const q=e.vec(k),n=Math.hypot(...q),R=qR(q.map(v=>v/n)),t=sub3(cq,mulV(R,cp));return{R,t}};
const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
const nn1=(a,B)=>{let bi=0,bd=Infinity;for(let i=0;i<B.length;i++){const d=d2(a,B[i]);if(d<bd){bd=d;bi=i}}return bi};
const nnd2=(A,B)=>A.map(a=>{let m=Infinity;for(const b of B){const d=d2(a,b);if(d<m)m=d}return m});
const mean=v=>v.reduce((s,x)=>s+x,0)/v.length;
const rmse=(A,B)=>Math.sqrt(mean(nnd2(A,B)));
/* one ICP iteration: nearest-neighbour matches, then the best rigid motion for those matches */
const icpStep=(cur,tgt)=>{const idx=cur.map(c=>nn1(c,tgt)),{R,t}=horn(cur,idx.map(i=>tgt[i]));return{R,t,idx,next:cur.map(c=>add3(mulV(R,c),t))}};
const icpRun=(src,tgt,iters)=>{let cur=src,R=I3.slice(),t=[0,0,0];const hist=[rmse(cur,tgt)];
 for(let i=0;i<iters;i++){const s=icpStep(cur,tgt);cur=s.next;R=mulM(s.R,R);t=add3(mulV(s.R,t),s.t);hist.push(rmse(cur,tgt))}return{cur,R,t,hist}};
/* asymmetric test body (ellipsoid with one raised flank), so the best alignment is unique */
const bodyPts=n=>Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),ph=i*2.399963229728653,x=1.9*r*Math.cos(ph);return[x,1.2*y+.55*Math.max(0,x)**2/2,.8*r*Math.sin(ph)]});
const lcg=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
const ICPAX=[1,2,3],ICPT=[.9,-.5,.6],ICPN=70;
const icpProblem=(angDeg,noise)=>{const rg=rod(ICPAX,angDeg*D2R),tgt=bodyPts(ICPN),r=lcg(11),Rt=trp(rg);
 const src=tgt.map(q=>{const p=mulV(Rt,sub3(q,ICPT));return[p[0]+noise*(2*r()-1),p[1]+noise*(2*r()-1),p[2]+noise*(2*r()-1)]});return{rg,tgt,src}};
/* ---- epipolar geometry. Camera frames: x right, y down, z forward; X2 = R X1 + t. Pixels have their origin at the top-left corner. ---- */
const EPW=640,EPH=480,EPF=500,EPN=24;
const EPK=[EPF,0,EPW/2,0,EPF,EPH/2,0,0,1],EPKi=[1/EPF,0,-EPW/2/EPF,0,1/EPF,-EPH/2/EPF,0,0,1];
const skew=t=>[0,-t[2],t[1],t[2],0,-t[0],-t[1],t[0],0];
const hdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/* camera 2 has its centre at C (in camera-1 coordinates) and is turned by toe degrees towards camera 1 */
const epCams=(B,toeDeg,tz)=>{const C=[B,0,tz],R=rod([0,1,0],toeDeg*D2R),t=mulV(R,C).map(v=>-v),E=mulM(skew(t),R),F=mulM(trp(EPKi),mulM(E,EPKi));
 return{C,R,t,E,F,ok:len3(C)>1e-9,e1:mulV(EPK,C),e2:mulV(EPK,t)}};
const proj1=X=>[EPF*X[0]/X[2]+EPW/2,EPF*X[1]/X[2]+EPH/2];
const proj2=(c,X)=>proj1(add3(mulV(c.R,X),c.t));
const epLine=(F,p)=>mulV(F,[p[0],p[1],1]);
const lineDist=(l,p)=>Math.abs(l[0]*p[0]+l[1]*p[1]+l[2])/Math.hypot(l[0],l[1]);
const gauss2=(r)=>{const a=Math.sqrt(-2*Math.log(1-r())),b=2*Math.PI*r();return[a*Math.cos(b),a*Math.sin(b)]};
const epPoints=(n,seed,planar)=>{const r=lcg(seed);return Array.from({length:n},()=>{const x=3*r()-1.5,y=2*r()-1,z=3.5+3*r();return[x,y,planar?5+.4*x+.2*y:z]})};
/* Hartley normalisation: centroid to the origin, mean distance sqrt(2) */
const normT=P=>{const n=P.length,cx=P.reduce((s,p)=>s+p[0],0)/n,cy=P.reduce((s,p)=>s+p[1],0)/n,k=Math.SQRT2/(P.reduce((s,p)=>s+Math.hypot(p[0]-cx,p[1]-cy),0)/n);return[k,0,-k*cx,0,k,-k*cy,0,0,1]};
const smallest=(M,n)=>{const e=jacobi(M,n);let k=0;for(let i=1;i<n;i++)if(e.val[i]<e.val[k])k=i;return e.vec(k)};
/* linear eight-point estimate of F (x2' F x1 = 0) from n >= 8 matches, with rank 2 enforced */
const eight=(P1,P2,normalise)=>{const T1=normalise?normT(P1):I3,T2_=normalise?normT(P2):I3,M=Array.from({length:9},()=>new Array(9).fill(0));
 P1.forEach((p,i)=>{const a=mulV(T1,[p[0],p[1],1]),b=mulV(T2_,[P2[i][0],P2[i][1],1]),row=[b[0]*a[0],b[0]*a[1],b[0],b[1]*a[0],b[1]*a[1],b[1],a[0],a[1],1];
  for(let r=0;r<9;r++)for(let c=0;c<9;c++)M[r][c]+=row[r]*row[c]});
 let F=smallest(M,9);const G=mulM(trp(F),F),v=smallest([G.slice(0,3),G.slice(3,6),G.slice(6,9)],3),Fv=mulV(F,v);
 F=F.map((x,k)=>x-Fv[(k/3)|0]*v[k%3]);F=mulM(trp(T2_),mulM(F,T1));const s=Math.hypot(...F);return F.map(x=>x/s)};
/* mean distance (px, both images) of noise-free matches from the lines of an estimated F */
const epError=(F,P1,P2)=>mean(P1.map((p,i)=>(lineDist(epLine(F,p),P2[i])+lineDist(epLine(trp(F),P2[i]),p))/2));
const EPTEST=epPoints(40,97,false),epMemo=new Map();
/* noisy matches -> estimate -> error on separate, noise-free, non-coplanar test points; median over 15 noise draws */
const epTrial=(B,toe,tz,sig,planar,normalise)=>{const key=[B,toe,tz,sig,+planar,+normalise].join();if(epMemo.has(key))return epMemo.get(key);
 const c=epCams(B,toe,tz),X=epPoints(EPN,5,planar),q1=EPTEST.map(proj1),q2=EPTEST.map(p=>proj2(c,p)),errs=[];
 for(let k=0;k<15;k++){const r=lcg(1000+k),nz=p=>{const g=gauss2(r);return[p[0]+sig*g[0],p[1]+sig*g[1]]},P1=X.map(p=>nz(proj1(p))),P2=X.map(p=>nz(proj2(c,p)));errs.push(epError(eight(P1,P2,normalise),q1,q2))}
 const out=errs.sort((a,b)=>a-b)[7];if(epMemo.size>400)epMemo.clear();epMemo.set(key,out);return out};
/* part of the line a u + b v + c = 0 inside the image, as two end points (or null) */
const epClip=l=>{const[a,b,c]=l,P=[];const add=(u,v)=>{if(u>-1e-6&&u<EPW+1e-6&&v>-1e-6&&v<EPH+1e-6&&!P.some(p=>Math.hypot(p[0]-u,p[1]-v)<1e-6))P.push([u,v])};
 if(Math.abs(b)>1e-12){add(0,-c/b);add(EPW,-(a*EPW+c)/b)}if(Math.abs(a)>1e-12){add(-c/a,0);add(-(b*EPH+c)/a,EPH)}return P.length>=2?[P[0],P[1]]:null};
/* ---- Chamfer distance and F-score ---- */
const fib=(n,rad)=>Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),ph=i*2.399963229728653;return[rad*r*Math.cos(ph),rad*y,rad*r*Math.sin(ph)]});
const chamfer=(X,Y)=>{const a=nnd2(X,Y),b=nnd2(Y,X);return{cd:mean(a)+mean(b),cd1:mean(a.map(Math.sqrt))+mean(b.map(Math.sqrt)),a,b}};
const fscore=(pred,gt,tau)=>{const dp=nnd2(pred,gt),dg=nnd2(gt,pred),P=dp.filter(d=>d<=tau*tau).length/pred.length,R=dg.filter(d=>d<=tau*tau).length/gt.length;return{P,R,F:P+R>0?2*P*R/(P+R):0}};
const RS=1.5,CHN=200;
const chScene=(s,D)=>{const gt=fib(CHN,RS),pred=gt.map(p=>[p[0]+s,p[1],p[2]]);if(D>0){const u=unit(gt[0]);pred.push([u[0]*(RS+D),u[1]*(RS+D),u[2]*(RS+D)])}return{gt,pred}};
/* ---- PointNet: shared two-layer MLP per point, then a max over points ---- */
const NET=(()=>{const r=lcg(7),g=()=>(r()+r()+r()-1.5)*1.4;return{W1:Array.from({length:16},()=>[g(),g(),g()]),b1:Array.from({length:16},()=>g()*.3),W2:Array.from({length:32},()=>Array.from({length:16},g)),b2:Array.from({length:32},()=>g()*.3)}})();
const hid=x=>{const h=NET.W1.map((w,j)=>Math.max(0,w[0]*x[0]+w[1]*x[1]+w[2]*x[2]+NET.b1[j]));return NET.W2.map((w,j)=>{let s=NET.b2[j];for(let k=0;k<16;k++)s+=w[k]*h[k];return Math.max(0,s)})};
const pnFeat=pts=>{const f=new Array(32).fill(-Infinity),arg=new Array(32).fill(-1);pts.forEach((p,i)=>hid(p).forEach((v,j)=>{if(v>f[j]){f[j]=v;arg[j]=i}}));return{f,arg,crit:[...new Set(arg)].sort((a,b)=>a-b)}};
const PNN=128,rotY=(p,a)=>[p[0]*Math.cos(a)+p[2]*Math.sin(a),p[1],-p[0]*Math.sin(a)+p[2]*Math.cos(a)];
const relDiff=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))/Math.hypot(...b);
/* ---- voxel shell: a sphere of radius 0.9 (cube spans [-1,1]) is occupied where the voxel centre is within half a voxel of the surface ---- */
const SHELL_R=.9,shellMemo={};
const shellOf=n=>{if(shellMemo[n])return shellMemo[n];const out=[],h=2/n;for(let i=0;i<n;i++){const x=-1+(i+.5)*h;for(let j=0;j<n;j++){const y=-1+(j+.5)*h;for(let k=0;k<n;k++){const z=-1+(k+.5)*h;if(Math.abs(Math.hypot(x,y,z)-SHELL_R)<=h/2)out.push(i,j,k)}}}return shellMemo[n]={n,cnt:out.length/3,xyz:out}};
/* octree: one node for every cell (at every level) that holds at least one occupied voxel, from the leaves up to the root */
const octNodes=sh=>{let total=0;for(let l=0,m=sh.n;m>=1;l++,m>>=1){const set=new Set();for(let a=0;a<sh.xyz.length;a+=3)set.add(((sh.xyz[a]>>l)*65536+(sh.xyz[a+1]>>l))*65536+(sh.xyz[a+2]>>l));total+=set.size}return total};
const memOf=(n,b)=>{const sh=shellOf(n);return{n,occ:sh.cnt,dense:n*n*n*b,sparse:sh.cnt*(4+b),pc:sh.cnt*12,oct:octNodes(sh),frac:sh.cnt/(n*n*n)}};
const MiB=v=>v<1048576?fmt(v/1024,1)+' KiB':fmt(v/1048576,2)+' MiB';
globalThis.ai3d&&Object.assign(globalThis.ai3d,{mulM,mulV,trp,det3,rod,rotAng,orthoErr,qAx,qMul,qR,rigCalc,stereoOf,jacobi,horn,icpStep,icpRun,icpProblem,bodyPts,fib,chamfer,fscore,chScene,pnFeat,hid,rotY,relDiff,PNN,shellOf,octNodes,memOf,nnd2,rmse,lcg,add3,sub3,len3,I3,AXES,P0,
 EPK,EPN,epCams,proj1,proj2,epLine,lineDist,epPoints,eight,epError,epTrial,epClip,hdot});

const cloudMk=(C,n,col,size)=>{const T=C.T,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));const m=new T.Points(g,new T.PointsMaterial({color:col,size,sizeAttenuation:true}));m.frustumCulled=false;m.raycast=()=>{};C.g.add(m);
 return{m,set(i,x,y,z){const a=g.attributes.position.array;a[i*3]=x;a[i*3+1]=y;a[i*3+2]=z},flush(k=n){g.setDrawRange(0,k);g.attributes.position.needsUpdate=true}}};
const segMk=(C,n,col,op)=>{const T=C.T,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));const m=new T.LineSegments(g,new T.LineBasicMaterial({color:col,transparent:true,opacity:op}));m.frustumCulled=false;m.raycast=()=>{};C.g.add(m);
 return{m,set(i,a,b){const p=g.attributes.position.array;p.set(a,i*6);p.set(b,i*6+3)},flush(k=n){g.setDrawRange(0,k*2);g.attributes.position.needsUpdate=true}}};
const m3=v=>[v[0],v[2],-v[1]];                      /* maths axes (x, y, z up) -> scene axes (x, y up, z toward viewer) */

/* ---------- 1 · rigid transform in 3D ---------- */
EXPS.push({id:'rigid3d',subj:'math',lvl:1,glow:.35,floorY:-2.2,cam:{p:[5,4.5,7],t:[0,1.2,-.5]},
name:tag('تبدیل صلب سه‌بعدی','3D Rigid Transform'),tag:tag('دوران، انتقال و اهمیت ترتیب ضرب','Rotation, translation and why the order matters'),
desc:tag('جسمی با نقطه‌ی ثابت p = (1, 2, 1) را می‌چرخانیم و جابه‌جا می‌کنیم. خاکستری: جای اولیه؛ فیروزه‌ای: اول دوران بعد انتقال (T·R·p)؛ آبی: اول انتقال بعد دوران (R·T·p). خط زرد محور دوران است. محور Z رو به بالاست.','The object carries a fixed point p = (1, 2, 1). Grey: where it starts; teal: rotate then translate (T·R·p); blue: translate then rotate (R·T·p). The yellow line is the rotation axis. The Z axis points up.'),
formula:'p′ = R p + t ,  RᵀR = I ,  det R = +1 ,  θ = arccos((tr R − 1)/2)',icon:'M12 3v18M3 12h18M7 7l10 10',
params:[PL('ax','محور دوران','Rotation axis',[['z','Z','Z'],['y','Y','Y'],['x','X','X'],['d','قطر (۱، ۱، ۱)','Diagonal (1, 1, 1)']],'z'),PR('th','زاویه θ (°)','Angle θ (°)',-180,180,5,90),PR('tx','انتقال tₓ','Translation tₓ',-3,3,.5,2),PR('ty','انتقال t_y','Translation t_y',-3,3,.5,0),PR('tz','انتقال t_z','Translation t_z',-3,3,.5,0),PB('go','پخش حرکت','Play motion','primary',true)],
init(S,C){S.fr=['#8892c8','#2dd4bf','#60a5fa'].map(c=>({tri:makeLine(C,5,c),rd:makeLine(C,2,c),mk:makeBall(C,c,.17,1.2)}));S.axl=makeLine(C,2,'#ffcc55');S.k=1;this.draw(S)},
draw(S){const{ax,th,tx,ty,tz}=S.p,k=S.k<1?S.k*S.k*(3-2*S.k):1,c=rigCalc(ax,th*k,[tx*k,ty*k,tz*k]),R=c.R,t=[tx*k,ty*k,tz*k];
 const fr=[{O:[0,0,0],M:I3,p:P0},{O:t,M:R,p:c.TR},{O:c.Rt,M:R,p:c.RT}];
 fr.forEach((f,i)=>{const F=S.fr[i],o=m3(f.O),tip=j=>m3(add3(f.O,mulV(f.M,[1.3*(j===0),1.3*(j===1),1.3*(j===2)])));
  [tip(0),o,tip(1),o,tip(2)].forEach((v,j)=>F.tri.set(j,...v));F.tri.flush();const mk=m3(f.p);F.mk.position.set(...mk);F.rd.set(0,...o);F.rd.set(1,...mk);F.rd.flush()});
 const a=unit(AXES[ax]);S.axl.set(0,...m3(a.map(v=>-3*v)));S.axl.set(1,...m3(a.map(v=>3*v)));S.axl.flush()},
update(S,dt){if(S.k<1){S.k=Math.min(1,S.k+dt/2.4);this.draw(S)}},
onParam(S){S.k=1;this.draw(S)},primary(S){S.k=0;this.draw(S)},pick(){},
chart(S){const{ax,tx,ty,tz}=S.p,pts=Array.from({length:73},(_,i)=>{const a=-180+i*5;return[a,rigCalc(ax,a,[tx,ty,tz]).gap]}),c=rigCalc(ax,S.p.th,[tx,ty,tz]);
 return{x:'θ (°)',y:'‖T·R·p − R·T·p‖',lines:[{name:tag('اختلاف دو ترتیب','Gap between the two orders'),color:'#ffcc55',pts},{color:'#ffffff',dots:true,pts:[[S.p.th,c.gap],[S.p.th+.01,c.gap]]}]}},
read(S){const{ax,th,tx,ty,tz}=S.p,t=[tx,ty,tz],c=rigCalc(ax,th,t),f=v=>'('+v.map(x=>fmt(x,2)).join(', ')+')',R=c.R,a=unit(AXES[ax]),tp=len3(sub3(t,a.map(v=>v*(t[0]*a[0]+t[1]*a[1]+t[2]*a[2]))));
 return[['det R',fmt(det3(R),4)],['‖RᵀR − I‖',orthoErr(R).toExponential(1)],[tag('θ از رد ماتریس','θ from the trace'),fmt(rotAng(R)/D2R,1)+'°'],[tag('کواترنیون (w, x, y, z)','Quaternion (w, x, y, z)'),f(c.q)],['T·R·p',f(c.TR)],['R·T·p',f(c.RT)],[tag('اختلاف دو ترتیب','Gap between the orders'),fmt(c.gap,3)+' = 2|t⊥| sin(|θ|/2)'],['|t⊥|',fmt(tp,3)]]},
energy:S=>S.k<1?.7:.25,tools:{rigCalc}});

/* ---------- 2 · stereo depth ---------- */
const SX=3,SZ=.6;
EXPS.push({id:'stereo',subj:'math',lvl:1,glow:.35,floorY:-.8,cam:{p:[0,7,6],t:[0,0,-1.4]},
name:tag('دوربین سوراخ‌سوزنی و عمق استریو','Pinhole Camera & Stereo Depth'),tag:tag('از اختلاف‌منظر تا فاصله، و خطای یک پیکسل','From disparity to distance, and the cost of one pixel'),
desc:tag('نمای از بالا: دو دوربین با فاصله‌ی B و نقطه‌ای در عمق Z. محور افقی ۳ برابر و محور عمق ۰٫۶ برابر کشیده شده است. دو نوار نزدیک بیننده، تصویر چپ و راست‌اند و فاصله‌ی دو نشانه، disparity است. توپ صورتی عمقی است که با خطای δ پیکسل به‌دست می‌آید.','Top view: two cameras a baseline B apart and a point at depth Z. The lateral axis is stretched ×3 and the depth axis ×0.6. The two strips near the viewer are the left and right images, and the gap between the markers is the disparity. The pink ball is the depth you get with a δ-pixel error.'),
formula:'u = f (X ± B/2)/Z ,  d = u_L − u_R = fB/Z ,  ΔZ ≈ Z²·δ/(fB)',icon:'M3 8h4l2-2h6l2 2h4v10H3zM12 15a3 3 0 100-6 3 3 0 000 6z',
params:[PR('f','کانونی f (px)','Focal length f (px)',300,1500,50,800),PR('B','فاصله‌ی دوربین‌ها B (m)','Baseline B (m)',.05,.6,.01,.12),PR('Z','عمق نقطه Z (m)','Point depth Z (m)',.5,20,.5,4),PR('X','مکان جانبی X (m)','Lateral position X (m)',-1.5,1.5,.1,.5),PR('dn','خطای disparity δ (px)','Disparity error δ (px)',-3,3,.5,1)],
init(S,C){S.camB=[makeBall(C,'#8892c8',.2),makeBall(C,'#8892c8',.2)];S.ray=[makeLine(C,2,'#38c8ff'),makeLine(C,2,'#ff5ecf')];S.pt=makeBall(C,'#ffcc55',.24,1.4);S.gh=makeBall(C,'#ff5ecf',.22,1.2);
 S.st=[makeLine(C,2,'#555d85'),makeLine(C,2,'#555d85')];S.mk=[makeBall(C,'#38c8ff',.08),makeBall(C,'#ff5ecf',.08)];S.dl=makeLine(C,2,'#ffcc55');S.gl=makeLine(C,2,'#ff5ecf');
 S.st.forEach((l,i)=>{l.set(0,-3.84,.5-i*.5,1.4);l.set(1,3.84,.5-i*.5,1.4);l.flush()});this.place(S)},
place(S){const{f,B,Z,X,dn}=S.p,r=stereoOf(f,B,X,Z),P=[X*SX,0,-Z*SZ];S.r=r;
 [-B/2,B/2].forEach((x,i)=>{S.camB[i].position.set(x*SX,0,0);S.ray[i].set(0,x*SX,0,0);S.ray[i].set(1,...P);S.ray[i].flush()});S.pt.position.set(...P);
 const uu=u=>clamp(u*.006,-3.84,3.84),yL=.5,yR=0;S.mk[0].position.set(uu(r.uL),yL,1.4);S.mk[1].position.set(uu(r.uR),yR,1.4);S.dl.set(0,uu(r.uL),yL,1.4);S.dl.set(1,uu(r.uR),yR,1.4);S.dl.flush();
 const d2=r.d+dn,ok=d2>.05;S.gh.visible=ok;S.gl.l.visible=ok;if(ok){const Z2=f*B/d2,X2=r.uL*Z2/f-B/2,G=[X2*SX,0,-Z2*SZ];S.gh.position.set(...G);S.gl.set(0,...P);S.gl.set(1,...G);S.gl.flush()}},
onParam(S){this.place(S)},pick(){},
chart(S){const{f,B,dn}=S.p,ex=Z=>{const d=f*B/Z+dn;return d>.05?Math.min(60,Math.abs(f*B/d-Z)):60},lin=Z=>Math.min(60,Math.abs(Z*Z*dn/(f*B))),zs=Array.from({length:60},(_,i)=>.5+i*.5);
 return{x:'Z (m)',y:'|ΔZ| (m)',lines:[{name:tag('دقیق','Exact'),color:'#ff5ecf',pts:zs.map(z=>[z,ex(z)])},{name:tag('تقریب Z²δ/(fB)','Linear Z²δ/(fB)'),color:'#38c8ff',pts:zs.map(z=>[z,lin(z)])},{color:'#ffffff',dots:true,pts:[[S.p.Z,ex(S.p.Z)],[S.p.Z+.01,ex(S.p.Z)]]}]}},
read(S){const{f,B,Z,dn}=S.p,r=S.r,d2=r.d+dn,Z2=d2>.05?f*B/d2:Infinity,half=640,fov=Math.abs(r.uL)<=half&&Math.abs(r.uR)<=half;
 return[['u_L , u_R (px)',fmt(r.uL,1)+' , '+fmt(r.uR,1)],[tag('اختلاف‌منظر d (px)','Disparity d (px)'),fmt(r.d,2)],[tag('Z از fB/d (m)','Z from fB/d (m)'),fmt(r.Zr,3)],[tag('با خطا: d+δ (px)','With error: d+δ (px)'),fmt(d2,2)],[tag('عمق با خطا (m)','Depth with error (m)'),isFinite(Z2)?fmt(Z2,3):'∞'],[tag('خطای دقیق ΔZ (m)','Exact error ΔZ (m)'),isFinite(Z2)?fmt(Z2-Z,3):'—'],[tag('تقریب Z²δ/(fB) (m)','Linear Z²δ/(fB) (m)'),fmt(-Z*Z*dn/(f*B),3)],[tag('داخل تصویر ۱۲۸۰ px؟','Inside a 1280 px image?'),fov?tag('بله','yes'):tag('خیر، بیرون کادر','no, outside the frame')]].map(([a,b])=>[a,typeof b==='object'&&b.fa?L(b):b])},
energy:()=>.25,tools:{stereoOf}});

/* ---------- epipolar geometry and the fundamental matrix ---------- */
const epSel=S=>{const{B,toe,tz,i,dv,pl}=S.p,c=epCams(B,toe,tz),X=epPoints(EPN,5,pl)[i-1],x1=proj1(X),x2=proj2(c,X),l2=epLine(c.F,x1),l1=epLine(trp(c.F),x2),n=Math.hypot(l2[0],l2[1]);
 const y2=c.ok&&n>0?[x2[0]+dv*l2[0]/n,x2[1]+dv*l2[1]/n]:[x2[0],x2[1]+dv];
 return{c,X,x1,x2,y2,l1,l2,res:c.ok?hdot([y2[0],y2[1],1],l2)/Math.hypot(...c.F):0,dist:c.ok?lineDist(l2,y2):null}};
EXPS.push({id:'epipolar',subj:'math',lvl:2,glow:.3,floorY:-2,cam:{p:[5,3,3],t:[.4,0,-2]},
name:tag('هندسه‌ی اپیپولار و ماتریس بنیادی','Epipolar Geometry & Fundamental Matrix'),tag:tag('از یک نقطه در تصویر اول، یک خط در تصویر دوم','A point in one image, a line in the other'),
desc:tag('دو دوربین (خاکستری) با دو صفحه‌ی تصویر. نقطه‌ی زرد X و دو مرکز دوربین یک صفحه‌ی اپیپولار می‌سازند؛ برش آن با هر تصویر، خط اپیپولار است (فیروزه‌ای و صورتی). تطابق x₁ در تصویر دوم جایی روی همان خط است. «فاصله از خط» نشانه‌ی دوم را از خط دور می‌کند. ابعاد صحنه به یک مقیاس‌اند.','Two cameras (grey) with their image planes. The yellow point X and the two camera centres span the epipolar plane; its cut with each image is the epipolar line (teal and pink). The match of x₁ lies somewhere on that line in the second image. “Offset from the line” pushes the second mark off it. The scene is drawn to one scale.'),
formula:'x̃₂ᵀ F x̃₁ = 0 ,  F = K⁻ᵀ [t]ₓ R K⁻¹ ,  rank F = 2 ,  l₂ = F x̃₁',icon:'M3 6l7 3v9l-7-3zM21 6l-7 3v9l7-3zM6 12h12',
params:[PR('B','فاصله‌ی جانبی دوربین دوم (m)','Sideways baseline (m)',0,2,.1,1),PR('toe','چرخش دوربین دوم به داخل (°)','Toe-in of camera 2 (°)',-30,30,5,15),PR('tz','جلو رفتن دوربین دوم (m)','Forward move of camera 2 (m)',-1.5,1.5,.1,0),PR('i','شماره‌ی نقطه','Point number',1,EPN,1,1),PR('dv','فاصله از خط (px)','Offset from the line (px)',-40,40,5,0),PR('sig','نویز تطابق‌ها σ (px)','Match noise σ (px)',0,3,.25,.5),PT('pl','همه‌ی نقطه‌ها روی یک صفحه','All points on one plane',false)],
init(S,C){S.cm=[makeBall(C,'#8892c8',.1),makeBall(C,'#8892c8',.1)];S.fr=[makeLine(C,5,'#666e9c'),makeLine(C,5,'#666e9c')];S.cr=[0,1,2,3,4,5,6,7].map(()=>makeLine(C,2,'#444a70'));
 S.base=makeLine(C,2,'#ffcc55');S.tri=makeLine(C,4,'#ffcc55');S.el=[makeLine(C,2,'#2dd4bf'),makeLine(C,2,'#ff5ecf')];S.X=makeBall(C,'#ffcc55',.1,1.4);S.m=[makeBall(C,'#2dd4bf',.035,1.2),makeBall(C,'#ff5ecf',.035,1.2)];
 S.pc=cloudMk(C,EPN,'#8892c8',.07);S.i1=cloudMk(C,EPN,'#2dd4bf',.03);S.i2=cloudMk(C,EPN,'#ff5ecf',.03);this.place(S)},
place(S){const{pl,dv}=S.p,s=epSel(S),c=s.c,Ro=trp(c.R),w=p=>[p[0],-p[1],2-p[2]-2],Cs=[[0,0,0],c.C];
 /* image planes are drawn 1 m in front of each camera */
 const onImg=(k,q)=>{const d=mulV(EPKi,[q[0],q[1],1]);return w(k?add3(c.C,mulV(Ro,d)):d)};
 const line=(l,pts)=>{pts.forEach((p,j)=>l.set(j,...p));l.flush()};
 for(let k=0;k<2;k++){const cor=[[0,0],[EPW,0],[EPW,EPH],[0,EPH]].map(q=>onImg(k,q)),o=w(Cs[k]);S.cm[k].position.set(...o);line(S.fr[k],[...cor,cor[0]]);cor.forEach((q,j)=>line(S.cr[k*4+j],[o,q]));
  const seg=c.ok?epClip(k?s.l2:s.l1):null;S.el[k].l.visible=!!seg;if(seg)line(S.el[k],seg.map(q=>onImg(k,q)))}
 const O=w([0,0,0]),C2=w(c.C),X=w(s.X);line(S.tri,[O,X,C2,O]);S.base.l.visible=c.ok;if(c.ok)line(S.base,[w(c.C.map(v=>-.6*v)),w(c.C.map(v=>1.6*v))]);
 S.X.position.set(...X);S.m[0].position.set(...onImg(0,s.x1));S.m[1].position.set(...onImg(1,s.y2));
 epPoints(EPN,5,pl).forEach((p,i)=>{S.pc.set(i,...w(p));S.i1.set(i,...onImg(0,proj1(p)));S.i2.set(i,...onImg(1,proj2(c,p)))});S.pc.flush();S.i1.flush();S.i2.flush()},
onParam(S){this.place(S)},pick(){},
chart(S){const{B,toe,tz,sig,pl}=S.p;if(!epCams(B,toe,tz).ok)return{x:'σ (px)',y:'log₁₀ px',lines:[]};
 const xs=[.25,.5,.75,1,1.5,2,2.5,3],lg=v=>Math.log10(Math.max(v,1e-3)),ln=n=>xs.map(x=>[x,lg(epTrial(B,toe,tz,x,pl,n))]),y=lg(epTrial(B,toe,tz,sig,pl,true));
 return{x:'σ (px)',y:'log₁₀ error (px)',lines:[{name:tag('هشت‌نقطه‌ای نرمال‌شده','Normalised eight-point'),color:'#2dd4bf',pts:ln(true)},{name:tag('بدون نرمال‌سازی','Without normalisation'),color:'#ff5ecf',pts:ln(false)},...(sig>0?[{color:'#ffffff',dots:true,pts:[[sig,y],[sig+.01,y]]}]:[])]}},
read(S){const{B,toe,tz,sig,pl}=S.p,s=epSel(S),c=s.c,pt=q=>'('+fmt(q[0],1)+', '+fmt(q[1],1)+')';
 const ep=e=>Math.abs(e[2])<1e-9?tag('در بی‌نهایت','at infinity'):pt([e[0]/e[2],e[1]/e[2]]);
 const rows=[['x₁ (px)',pt(s.x1)],['x₂ (px)',pt(s.y2)]];
 if(!c.ok)rows.push([tag('هندسه‌ی اپیپولار','Epipolar geometry'),tag('تعریف نمی‌شود: دو مرکز یکی‌اند (F = 0)','undefined: the two centres coincide (F = 0)')]);
 else{const nf=Math.hypot(...c.F),n=Math.hypot(s.l2[0],s.l2[1]),l=s.l2.map(v=>v/n);
  rows.push([tag('خط l₂: au + bv + c = 0','Line l₂: au + bv + c = 0'),l.map(v=>fmt(v,3)).join(' , ')],[tag('فاصله‌ی x₂ از خط (px)','Distance of x₂ from the line (px)'),fmt(s.dist,2)],['x̃₂ᵀ F x̃₁  (‖F‖ = 1)',Math.abs(s.res)<1e-9?'0':s.res.toExponential(2)],
   [tag('اپیپول ۱ (px)','Epipole 1 (px)'),ep(c.e1)],[tag('اپیپول ۲ (px)','Epipole 2 (px)'),ep(c.e2)],['\u2066F/‖F‖\u2069',[0,3,6].map(k=>c.F.slice(k,k+3).map(v=>(v/nf).toExponential(1)).join(' ')).join(' ; ')],['det F',Math.abs(det3(c.F)/nf**3)<1e-12?'0':(det3(c.F)/nf**3).toExponential(1)]);
  const a=epTrial(B,toe,tz,sig,pl,true),b=epTrial(B,toe,tz,sig,pl,false),q=v=>v<1e-3?'< 0.001':fmt(v,3);
  rows.push([tag('خطای F برآوردی، نرمال (px)','Estimated F error, normalised (px)'),q(a)],[tag('خطای F برآوردی، خام (px)','Estimated F error, raw (px)'),q(b)]);
  if(pl)rows.push([tag('هشدار','Warning'),tag('نقطه‌های هم‌صفحه F را یکتا تعیین نمی‌کنند','coplanar points do not determine F')])}
 return rows.map(r=>r.map(b=>typeof b==='object'&&b.fa?L(b):b))},
energy:()=>.2,tools:{epCams,epSel,epTrial}});

/* ---------- 3 · ICP ---------- */
EXPS.push({id:'icp',subj:'math',lvl:2,glow:.35,floorY:-3,cam:{p:[5,3.5,6.5],t:[0,0,0]},
name:tag('ثبت ابرنقطه با ICP','Point-Cloud Registration with ICP'),tag:tag('نزدیک‌ترین همسایه، بهترین حرکت صلب، تکرار','Nearest neighbours, best rigid motion, repeat'),
desc:tag('فیروزه‌ای: ابرنقطه‌ی هدف. صورتی: ابر مبدأ که ICP آن را جابه‌جا می‌کند؛ خطوط، تطابق‌های نزدیک‌ترین همسایه‌اند. هر تکرار با فرمول بسته‌ی هورن بهترین دوران و انتقال را برای همان تطابق‌ها پیدا می‌کند. زاویه‌ی شروع را بزرگ کنید تا ببینید ICP کجا گیر می‌کند.','Teal: the target cloud. Pink: the source cloud that ICP moves; the lines are the nearest-neighbour matches. Each iteration uses Horn\'s closed form to find the best rotation and translation for those matches. Raise the starting angle to see where ICP gets stuck.'),
formula:'(R, t) = argmin Σ ‖R pᵢ + t − qᵢ‖² ,  R = quaternion of the top eigenvector of N(H) ,  H = Σ pᵢ qᵢᵀ',icon:'M5 12a7 7 0 0114 0M19 12a7 7 0 01-14 0M12 5v14',
params:[PR('ang','زاویه‌ی شروع (°)','Starting angle (°)',0,180,5,40),PR('noise','نویز مبدأ','Source noise',0,.15,.01,0),PT('auto','اجرای خودکار','Run automatically',true),PB('go','یک تکرار ICP','One ICP iteration','primary',true),PB('rs','بازنشانی','Reset','reset')],
init(S,C){S.tg=cloudMk(C,ICPN,'#2dd4bf',.12);S.sc=cloudMk(C,ICPN,'#ff5ecf',.12);S.sg=segMk(C,ICPN,'#ffcc55',.35);this.reset(S)},
reset(S){const pr=icpProblem(S.p.ang,S.p.noise);S.pr=pr;S.cur=pr.src;S.R=I3.slice();S.t=[0,0,0];S.hist=[rmse(S.cur,pr.tgt)];S.idx=S.cur.map(c=>nn1(c,pr.tgt));S.acc=0;S.done=false;pr.tgt.forEach((p,i)=>S.tg.set(i,...p));S.tg.flush();this.show(S)},
show(S){S.cur.forEach((p,i)=>{S.sc.set(i,...p);S.sg.set(i,p,S.pr.tgt[S.idx[i]])});S.sc.flush();S.sg.flush()},
step(S){if(S.hist.length>80)return;const s=icpStep(S.cur,S.pr.tgt);S.cur=s.next;S.R=mulM(s.R,S.R);S.t=add3(mulV(s.R,S.t),s.t);S.hist.push(rmse(S.cur,S.pr.tgt));S.idx=S.cur.map(c=>nn1(c,S.pr.tgt));
 const n=S.hist.length;S.done=n>3&&Math.abs(S.hist[n-1]-S.hist[n-2])<1e-9||n>=80;this.show(S)},
update(S,dt){if(!S.p.auto||S.done)return;S.acc+=dt;if(S.acc>.45){S.acc=0;this.step(S)}},
onParam(S){this.reset(S)},primary(S){this.step(S)},act(S,a){if(a==='reset')this.reset(S)},pick(){},
chart(S){const h=S.hist;return{x:L(tag('تکرار','iteration')),y:'RMSE',lines:[{name:tag('خطای نزدیک‌ترین همسایه','Nearest-neighbour error'),color:'#ff5ecf',pts:h.map((v,i)=>[i,v])},{color:'#ffffff',dots:true,pts:[[h.length-1,h[h.length-1]],[h.length-1+.01,h[h.length-1]]]}]}},
read(S){const err=rotAng(mulM(trp(S.R),S.pr.rg))/D2R,te=len3(sub3(S.t,ICPT)),h=S.hist,end=S.done;
 return[[tag('تکرار','Iteration'),h.length-1],['RMSE',fmt(h[h.length-1],4)],[tag('خطای دوران (°)','Rotation error (°)'),fmt(err,2)],[tag('خطای انتقال','Translation error'),fmt(te,3)],['det R',fmt(det3(S.R),4)],[tag('وضعیت','Status'),!end?tag('در حال تکرار','iterating'):err<3?tag('به پاسخ درست رسید','reached the right answer'):tag('در کمینه‌ی محلی گیر کرد','stuck in a local minimum')]].map(([a,b])=>[a,typeof b==='object'&&b.fa?L(b):b])},
energy:S=>S.done?.2:.5,tools:{icpRun,icpProblem}});

/* ---------- 4 · Chamfer distance, F-score and the outlier ---------- */
const chCache={};
const chFor=(s,D,tau)=>{const key=s+'|'+D+'|'+tau;if(chCache[key])return chCache[key];const{gt,pred}=chScene(s,D),c=chamfer(pred,gt),f=fscore(pred,gt,tau),out=D>0?c.a[c.a.length-1]/pred.length:0;
 if(Object.keys(chCache).length>400)for(const k in chCache)delete chCache[k];return chCache[key]={...c,...f,out,gt,pred}};
EXPS.push({id:'chamfer',subj:'math',lvl:2,glow:.35,floorY:-3.2,cam:{p:[6,4,9],t:[0,1,0]},
name:tag('فاصله‌ی Chamfer، F-score و نقطه‌ی پرت','Chamfer Distance, F-score & the Outlier'),tag:tag('چرا یک نقطه‌ی دور معیار را خراب می‌کند','Why one far point wrecks a metric'),
desc:tag('فیروزه‌ای: سطح واقعی (کره‌ی ۲۰۰ نقطه‌ای). صورتی: پیش‌بینی که به‌اندازه‌ی s جابه‌جا شده. توپ طلایی یک نقطه‌ی پرت در فاصله‌ی D از سطح است. Chamfer با D² بالا می‌رود، ولی F-score در آستانه‌ی τ فقط کمی کم می‌شود.','Teal: the true surface (a 200-point sphere). Pink: the prediction, shifted by s. The gold ball is one outlier at distance D from the surface. Chamfer climbs like D², while the F-score at threshold τ only drops a little.'),
formula:'CD = (1/|X|)Σₓ min‖x−y‖² + (1/|Y|)Σᵧ min‖y−x‖² ,  F = 2PR/(P+R) ,  CD(outlier) = D²/(N+1)',icon:'M4 18l5-8 4 5 3-4 4 7M4 6h16',
params:[PR('s','جابه‌جایی پیش‌بینی s','Prediction shift s',0,1,.05,.2),PR('D','فاصله‌ی نقطه‌ی پرت D','Outlier distance D',0,6,.2,0),PR('tau','آستانه‌ی F-score τ','F-score threshold τ',.05,.6,.05,.2),PB('go','نقطه‌ی پرت در ۵','Outlier at 5','primary',true)],
init(S,C){S.g=cloudMk(C,CHN,'#2dd4bf',.1);S.pd=cloudMk(C,CHN,'#ff5ecf',.1);S.ou=makeBall(C,'#ffcc55',.2,1.4);S.ln=makeLine(C,2,'#ffcc55');this.place(S)},
place(S){const{s,D,tau}=S.p,c=chFor(s,D,tau);S.c=c;c.gt.forEach((p,i)=>S.g.set(i,...p));S.g.flush();
 for(let i=0;i<CHN;i++)S.pd.set(i,...c.pred[i]);S.pd.flush();S.ou.visible=D>0;S.ln.l.visible=D>0;if(D>0){const o=c.pred[CHN];S.ou.position.set(...o);S.ln.set(0,...c.gt[0]);S.ln.set(1,...o);S.ln.flush()}},
onParam(S){this.place(S)},primary(S){S.p.D=5;saveParams(this);buildParams();this.place(S)},pick(){},
chart(S){const{s,tau}=S.p,Ds=Array.from({length:31},(_,i)=>i*.2),cur=chFor(S.p.s,S.p.D,tau);
 return{x:'D',y:L(tag('مقدار','value')),lines:[{name:tag('Chamfer','Chamfer'),color:'#ff5ecf',pts:Ds.map(D=>[D,chFor(s,+D.toFixed(1),tau).cd])},{name:tag('F-score','F-score'),color:'#2dd4bf',pts:Ds.map(D=>[D,chFor(s,+D.toFixed(1),tau).F])},{color:'#ffffff',dots:true,pts:[[S.p.D,cur.cd],[S.p.D+.01,cur.cd]]}]}},
read(S){const c=S.c;return[[tag('Chamfer (مربع فاصله)','Chamfer (squared)'),fmt(c.cd,4)],[tag('Chamfer (فاصله‌ی ساده)','Chamfer (plain distance)'),fmt(c.cd1,4)],['Precision',fmt(c.P,3)],['Recall',fmt(c.R,3)],['F-score@τ',fmt(c.F,3)],[tag('سهم نقطه‌ی پرت در Chamfer','Outlier share of Chamfer'),S.p.D>0?fmt(100*c.out/c.cd,1)+(LANG==='fa'?'٪':'%'):'—']]},
energy:()=>.25,tools:{chFor}});

/* ---------- 5 · PointNet ---------- */
const PNBASE=bodyPts(PNN),PNF0=pnFeat(PNBASE),PNCH=(()=>{const pts=[];for(let a=-180;a<=180;a+=10)pts.push([a,relDiff(pnFeat(PNBASE.map(p=>rotY(p,a*D2R))).f,PNF0.f)]);return pts})();
EXPS.push({id:'pointnet',subj:'math',lvl:2,glow:.35,floorY:-4.2,cam:{p:[7,3,9],t:[0,-.4,0]},
name:tag('PointNet: ناوردایی جایگشت، نه دوران','PointNet: Permutation-Invariant, Not Rotation-Invariant'),tag:tag('بیشینه‌گیری، نقاط بحرانی و آنچه ورودی را نمی‌بیند','Max-pooling, critical points, and what the output cannot see'),
desc:tag('ابرنقطه‌ی ۱۲۸ نقطه‌ای از یک MLP مشترک می‌گذرد و کانال به کانال بیشینه گرفته می‌شود. طلایی: نقاط بحرانی (نقطه‌ای که بیشینه‌ی دست‌کم یک کانال را دارد). منحنی پایین، بردار ۳۲ کانالی ویژگی است: خاکستری برای ابر اصلی، فیروزه‌ای برای ورودی فعلی.','The 128 points go through one shared MLP and a max is taken channel by channel. Gold: critical points (a point that holds the maximum of at least one channel). The curve below is the 32-channel feature vector: grey for the original cloud, teal for the current input.'),
formula:'f(X) = maxᵢ h(xᵢ) ,  f(π(X)) = f(X) ,  f(RX) ≠ f(X)',icon:'M5 19V9M10 19V5M15 19v-7M20 19V8',
params:[PR('rot','دوران ابر حول Y (°)','Cloud rotation about Y (°)',-180,180,5,0),PL('mode','ورودی','Input',[['orig','ابر اصلی','Original cloud'],['perm','جایگشت تصادفی نقاط','Randomly permuted points'],['crit','فقط نقاط بحرانی','Critical points only']],'orig'),PB('go','جایگشت تازه','New permutation','primary',true)],
init(S,C){S.a=cloudMk(C,PNN,'#2dd4bf',.14);S.b=cloudMk(C,PNN,'#ffcc55',.24);S.f0=makeLine(C,32,'#8892c8');S.f1=makeLine(C,32,'#2dd4bf');S.seed=5;this.place(S)},
place(S){const a=S.p.rot*D2R;let pts=PNBASE.map(p=>rotY(p,a));if(S.p.mode==='perm'){const r=lcg(S.seed),idx=pts.map((_,i)=>i);for(let i=idx.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}pts=idx.map(i=>pts[i])}
 const full=pnFeat(pts),crit=new Set(full.crit);let use=pts;if(S.p.mode==='crit')use=pts.filter((_,i)=>crit.has(i));const F=pnFeat(use);S.F=F;S.nIn=use.length;S.nCrit=full.crit.length;
 let na=0,nb=0;pts.forEach((p,i)=>{if(S.p.mode==='crit'&&!crit.has(i))return;if(crit.has(i))S.b.set(nb++,...p);else S.a.set(na++,...p)});S.a.flush(na);S.b.flush(nb);
 const mx=Math.max(...PNF0.f,...F.f,1e-9),sc=1.5/mx;for(let j=0;j<32;j++){const x=-3.7+j*.24;S.f0.set(j,x,-3.2+PNF0.f[j]*sc,0);S.f1.set(j,x,-3.2+F.f[j]*sc,0)}S.f0.flush();S.f1.flush();
 S.dInf=Math.max(...F.f.map((v,j)=>Math.abs(v-PNF0.f[j])));S.dRel=relDiff(F.f,PNF0.f)},
onParam(S){this.place(S)},primary(S){S.seed++;S.p.mode='perm';saveParams(this);buildParams();this.place(S)},pick(){},
chart(){return{x:L(tag('زاویه‌ی دوران (°)','rotation angle (°)')),y:L(tag('تغییر نسبی ویژگی','relative feature change')),lines:[{name:tag('‖f(Rx) − f(x)‖ / ‖f(x)‖','‖f(Rx) − f(x)‖ / ‖f(x)‖'),color:'#ff5ecf',pts:PNCH}]}},
read(S){return[[tag('نقاط ورودی','Input points'),S.nIn+' / '+PNN],[tag('نقاط بحرانی','Critical points'),S.nCrit+' / '+PNN],[tag('بیشینه‌ی |Δ| روی ۳۲ کانال','Max |Δ| over 32 channels'),S.dInf===0?'0':S.dInf.toExponential(2)],[tag('تغییر نسبی ویژگی','Relative feature change'),fmt(S.dRel,4)],[tag('جفت‌های توجه کامل','Full-attention pairs'),(PNN*PNN).toLocaleString('en-US')+' = N²'],[tag('هزینه‌ی بیشینه‌گیری','Max-pool cost'),PNN+' = N']]},
energy:()=>.25,tools:{pnFeat}});

/* ---------- 6 · voxel memory ---------- */
EXPS.push({id:'voxmem',subj:'math',lvl:1,glow:.3,floorY:-3.6,cam:{p:[7,5,9],t:[0,0,0]},
name:tag('حافظه‌ی وکسل، ابرنقطه و اوکتری','Memory of Voxels, Point Clouds & Octrees'),tag:tag('چرا وکسل متراکم مکعبی رشد می‌کند و پوسته مربعی','Why dense voxels grow cubically and a surface only squarely'),
desc:tag('یک کره‌ی تو‌خالی (فقط پوسته) در شبکه‌ی n×n×n. مکعب‌های رنگی، خانه‌های اشغال‌شده‌اند؛ بقیه‌ی n³ خانه خالی‌اند. وضوح را دو برابر کنید: شبکه‌ی متراکم ۸ برابر می‌شود ولی پوسته حدود ۴ برابر.','A hollow sphere (surface only) in an n×n×n grid. The coloured cubes are the occupied cells; the rest of the n³ cells are empty. Double the resolution: the dense grid grows ×8 but the surface only about ×4.'),
formula:'dense = n³·b ,  occupied ≈ 4π(0.45 n)² ∝ n² ,  octree nodes ≈ Σₗ (occupied / 4ˡ)',icon:'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
params:[PL('n','وضوح n','Resolution n',[['8','۸','8'],['16','۱۶','16'],['32','۳۲','32'],['64','۶۴','64']],'16'),PL('b','بایت هر خانه','Bytes per cell',[['1','۱ (uint8)','1 (uint8)'],['4','۴ (float32)','4 (float32)']],'4')],
init(S,C){const T=C.T,mx=shellOf(64).cnt;S.im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:'#ffffff',emissive:'#38c8ff',emissiveIntensity:.25,roughness:.5}),mx);S.im.frustumCulled=false;S.im.raycast=()=>{};C.g.add(S.im);
 S.d=new T.Object3D();S.col=new T.Color();const box=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(7,7,7)),new T.LineBasicMaterial({color:'#555d85'}));box.raycast=()=>{};C.g.add(box);this.place(S)},
place(S){const n=+S.p.n,sh=shellOf(n),h=7/n,{d,col,im}=S;for(let i=0;i<sh.cnt;i++){const a=i*3,x=(sh.xyz[a]+.5)*h-3.5,y=(sh.xyz[a+1]+.5)*h-3.5,z=(sh.xyz[a+2]+.5)*h-3.5;d.position.set(x,y,z);d.scale.setScalar(h*.92);d.updateMatrix();im.setMatrixAt(i,d.matrix);col.setHSL(.55+.25*(y+3.5)/7,.8,.55);im.setColorAt(i,col)}
 im.count=sh.cnt;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;S.m=memOf(n,+S.p.b)},
onParam(S){this.place(S)},pick(){},
chart(S){const b=+S.p.b,ns=[8,16,32,64,128],ms=ns.map(n=>memOf(n,b)),lg=v=>Math.log10(v);
 return{x:'log₂ n',y:'log₁₀ bytes',lines:[{name:tag('متراکم n³·b','Dense n³·b'),color:'#ff5ecf',pts:ms.map((m,i)=>[3+i,lg(m.dense)])},{name:tag('تنک (شاخص+مقدار)','Sparse (index + value)'),color:'#ffcc55',pts:ms.map((m,i)=>[3+i,lg(m.sparse)])},{name:tag('ابرنقطه (۱۲ بایت)','Point cloud (12 B)'),color:'#2dd4bf',pts:ms.map((m,i)=>[3+i,lg(m.pc)])},{color:'#ffffff',dots:true,pts:[[Math.log2(+S.p.n),lg(S.m.dense)],[Math.log2(+S.p.n)+.01,lg(S.m.dense)]]}]}},
read(S){const m=S.m,n=m.n;return[[tag('همه‌ی خانه‌ها n³','All cells n³'),(n**3).toLocaleString('en-US')],[tag('خانه‌های اشغال‌شده','Occupied cells'),m.occ.toLocaleString('en-US')+' ('+fmt(100*m.frac,1)+(LANG==='fa'?'٪':'%')+')'],[tag('حافظه‌ی متراکم','Dense memory'),MiB(m.dense)],[tag('تنک: شاخص ۴ بایت + مقدار','Sparse: 4-byte index + value'),MiB(m.sparse)],[tag('ابرنقطه‌ی float32 (۱ نقطه برای هر خانه)','float32 point cloud (1 point per cell)'),MiB(m.pc)],[tag('گره‌های اوکتری','Octree nodes'),m.oct.toLocaleString('en-US')],[tag('متراکم به تنک','Dense / sparse'),fmt(m.dense/m.sparse,1)+'×']]},
energy:()=>.2,tools:{memOf,shellOf}});

Object.assign(GUIDE,{
rigid3d:G(1,'زاویه را ۹۰ و انتقال را (۲، ۰، ۰) بگذارید؛ T·R·p و R·T·p را با هم مقایسه کنید.','انتقال را موازی محور دوران بگذارید (مثلاً محور Z و t_z)؛ اختلاف چرا صفر می‌شود؟','Set the angle to 90 and the translation to (2, 0, 0); compare T·R·p and R·T·p.','Make the translation parallel to the rotation axis (axis Z, t_z); why does the gap vanish?'),
stereo:G(1,'Z را از ۴ به ۱۶ ببرید؛ δ=۱ پیکسل چه خطایی می‌سازد؟','f یا B را دو برابر کنید؛ خطای عمق چند برابر می‌شود؟','Move Z from 4 to 16; what error does δ = 1 px make?','Double f or B; by what factor does the depth error change?'),
epipolar:G(2,'«فاصله از خط» را تغییر دهید و x̃₂ᵀF x̃₁ را بخوانید.','چرخش را صفر و جلو رفتن را صفر کنید؛ خط‌ها چه شکلی می‌شوند؟ بعد همه‌ی نقطه‌ها را روی یک صفحه ببرید.','Change the offset from the line and read x̃₂ᵀF x̃₁.','Set toe-in and forward move to zero; what do the lines look like? Then put all points on one plane.'),
icp:G(2,'زاویه‌ی شروع را ۴۰ نگه دارید و «یک تکرار» بزنید؛ RMSE چطور کم می‌شود؟','زاویه را ۵۵ و بعد ۶۰ بگذارید؛ ICP کجا گیر می‌کند و چرا؟','Keep 40° and press one iteration at a time; how does RMSE fall?','Try 55° and then 60°; where does ICP get stuck, and why?'),
chamfer:G(2,'نقطه‌ی پرت را از ۰ تا ۶ ببرید؛ Chamfer و F-score را مقایسه کنید.','s را صفر کنید؛ آیا Chamfer با D²/(N+1) می‌خواند؟','Slide the outlier from 0 to 6; compare Chamfer and the F-score.','Set s = 0; does Chamfer match D²/(N+1)?'),
pointnet:G(2,'ورودی را روی «جایگشت تصادفی» بگذارید؛ ویژگی چقدر عوض می‌شود؟','حالا ابر را ۳۰ درجه بچرخانید؛ چرا ویژگی عوض می‌شود؟','Choose a random permutation; how much does the feature change?','Now rotate the cloud 30°; why does the feature change?'),
voxmem:G(1,'وضوح را از ۱۶ به ۳۲ ببرید؛ حافظه‌ی متراکم و تعداد خانه‌های اشغال‌شده چند برابر می‌شوند؟','بایت هر خانه را از ۴ به ۱ ببرید؛ کدام ستون عوض می‌شود؟','Go from 16 to 32; by what factors do the dense memory and the occupied count grow?','Switch bytes per cell from 4 to 1; which rows change?')});
}
