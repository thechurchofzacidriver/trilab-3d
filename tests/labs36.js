// The 9 guided labs of the third batch (src/labs3.js): prediction locks Record, every step is completed through the real controls,
// table values match independent formulas, fa/en both complete. mol also checks that every molecule's coordinates give its listed angle.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const errs=[],base='file://'+path.resolve(__dirname,'../dist/index.html'),ok=(c,m)=>{if(!c)errs.push(m)},near=(a,e,t=.02,m='')=>ok(typeof a==='number'&&Math.abs(a-e)<=t,m+' got '+a+' expected '+e);
 const ONLY=process.env.ONLY;const run=async(id,fn,opt={})=>{if(ONLY&&ONLY!==id)return;const ctx=await b.newContext({viewport:{width:1360,height:900}}),pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(id+' pageerror '+e.message));
  await pg.addInitScript(fixed=>{window.__raf=[];window.requestAnimationFrame=f=>__raf.push(f);window.__T=1000;if(fixed)performance.now=()=>window.__T},!!opt.fixedClock);
  await pg.goto(base+'#'+id);await pg.waitForFunction(()=>__raf.length,null,{timeout:60000});
  const step=n=>pg.evaluate(async n=>{for(let i=0;i<n;i++){__T+=50;__raf.splice(0).forEach(f=>f(__T));await new Promise(r=>setTimeout(r,8))}},n);await step(6);
  const set=async(label,v)=>{await pg.evaluate(([label,v])=>{const row=[...document.querySelectorAll('#paramRows > *')].find(r=>r.textContent.trim().startsWith(label));if(!row)throw new Error('no control '+label);const el=row.querySelector('input,select');if(el.type==='checkbox'){el.checked=!!+v;}else el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))},[label,String(v)]);await step(2)};
  const btn=async n=>{await pg.click(`#paramRows button >> nth=${n}`);await step(2)};
  const plus=async label=>{await pg.click(`#paramRows button[aria-label="${label} +"]`);await step(4)};
  const locked=()=>pg.$eval('#lab .rec',e=>e.disabled);
  const pred=async k=>{ok(await locked(),id+': Record must be locked before the prediction');await pg.click(`#lab .pred:has(.opts button:not([disabled])) .opts button >> nth=${k}`)};
  const rec=async()=>{ok(!(await locked()),id+': Record must be open');await pg.click('#lab .rec');await step(1)};
  const mark=async(i,j)=>{for(const k of[i,j])await pg.click(`#lab .pick >> nth=${k}`)};
  const rows=()=>pg.evaluate(id=>JSON.parse(localStorage.getItem('trilab.lab.'+id)),id);
  const all=async()=>{const d=await pg.$$eval('#lab li.done',l=>l.length),n=await pg.$$eval('#lab ol>li',l=>l.length);ok(d===n&&n>=3,id+' steps '+d+'/'+n)};
  try{await fn({pg,step,set,btn,plus,pred,rec,mark,rows,all})}catch(e){errs.push(id+' threw '+e.message.split('\n')[0]);console.log(id,'rows',JSON.stringify(await rows().catch(()=>0)).slice(0,400),(await pg.textContent('#lab').catch(()=>'')).slice(0,300));await ctx.close();return}
  ok((await pg.$$eval('#lab .pred .fb',e=>e.length))>=1,id+': no revealed prediction');
  ok((await pg.$$eval('#lab ol>li .pred',e=>e.length))>=1,id+': no prediction box');
  const nq=await pg.$$eval('#lab h4',h=>h.length);ok(nq>=4,id+' lab sections '+nq);
  const q=await pg.$$eval('#lab .opts',o=>o.length);ok(q>=3,id+' quiz blocks '+q);
  /* English */
  await pg.keyboard.press('Escape');await pg.evaluate(()=>document.activeElement.blur());await pg.keyboard.press('KeyL');await step(3);
  const t=await pg.textContent('#lab');ok(!/[؀-ۿ]/.test(t),id+': Persian text left in English lab: '+(t.match(/.{0,30}[؀-ۿ].{0,30}/)||[''])[0]);ok(!/undefined|NaN|\[object/.test(t),id+': bad text in lab');
  await ctx.close()};
 const EPS0=8.8541878128e-12,K0=8.99;
 /* equilibrium: K(T) as in the experiment, [A]eq from 2K[A]²+[A]=c0 */
 const Kf=T=>2*Math.exp(57000/8.314*(1/T-1/300)/4),Af=(K,c)=>(-1+Math.sqrt(1+8*K*c))/(4*K);
 await run('equil',async({set,btn,pred,rec,mark,rows,all})=>{await rec();await pred(2);await set('دما',340);await rec();await pred(2);await set('دما',300);await btn(0);await rec();await mark(0,2);await all();
  const r=await rows();[[0,300,1],[1,340,1],[2,300,1.6]].forEach(([i,T,c])=>{const v=r[i].v,K=Kf(T),A=Af(K,c);near(v[1],K,.002,'K '+i);near(v[2],c,.01,'c0 '+i);near(v[3],A,.002,'[A]eq '+i);near(v[4],K*A*A,.002,'[A2]eq '+i);near(v[3]+2*v[4],c,.004,'mass balance '+i);near(v[5],(1-A/c)*100,.06,'dimer % '+i)});
  ok(r[1].v[1]<r[0].v[1]&&r[2].v[3]>r[0].v[3]&&r[2].v[1]===r[0].v[1],'Le Chatelier directions')});
 /* Gauss: numerical flux through the surface equals q_in/ε0 (or 0), independent of position and shape */
 await run('gauss',async({set,pred,rec,mark,rows,all})=>{await rec();await pred(1);await set('فاصله',2.5);await rec();await set('سطح','cube');await rec();await pred(1);await set('فاصله',4.5);await rec();await mark(0,2);await all();
  const r=await rows(),Q=q=>q*1e-9/EPS0;near(r[0].v[4],Q(1),.06,'flux d=1');near(r[1].v[4],Q(1),.06,'flux d=2.5');near(r[2].v[4],Q(1),.06,'flux cube');near(r[3].v[4],0,.01,'flux outside');near(r[0].v[5],Q(1),.06,'q_in/eps0');near(r[3].v[5],0,.001,'q_in outside');
  ok(r[0].v[3].en==='inside'&&r[3].v[3].en==='outside','location column')});
 await run('wave',async({set,pred,rec,mark,rows,all})=>{await rec();await pred(1);await set('بسامد x',1.4);await rec();await pred(2);await set('بسامد x',.7);await set('دامنه',2.4);await rec();await mark(0,1);await all();
  const r=await rows(),TAU=2*Math.PI;near(r[0].v[3],TAU/.7,.01,'lambda x');near(r[0].v[4],TAU/.7,.01,'lambda y');near(r[1].v[3],TAU/1.4,.01,'lambda x 1.4');near(r[1].v[5],1/1.4,.01,'speed');near(r[0].v[5],1/.7,.01,'speed .7');near(r[2].v[3],r[0].v[3],.001,'A does not change lambda');near(r[2].v[0],2.4,.001,'A')},{});
 /* heat: columns come from the running state, so only relations are checked: insulated edges conserve the total, cold edges drain it, the peak falls */
 await run('heat',async({set,pg,step,pred,rec,mark,rows,all})=>{await rec();await pred(1);await step(110);await rec();await set('مرز','cold');await rec();await pred(2);await step(110);await rec();await mark(1,3);await all();
  const r=await rows();near(r[1].v[2]-r[0].v[2],5.5,.3,'sim time between rows');near(r[1].v[4],r[0].v[4],.15,'insulated total is conserved');ok(r[0].v[4]>100&&r[0].v[4]<200,'initial total '+r[0].v[4]);
  ok(r[1].v[3]<r[0].v[3]*.5,'peak falls '+r[0].v[3]+' -> '+r[1].v[3]);ok(r[3].v[4]<r[2].v[4]-1,'cold edges drain heat '+r[2].v[4]+' -> '+r[3].v[4]);ok(r[2].v[1].en==='cold','boundary column')},{fixedClock:true});
 await run('knot',async({plus,pred,rec,mark,rows,all})=>{await rec();await pred(1);await plus('پیچش q');await rec();await pred(1);await plus('پیچش q');await rec();await mark(0,2);await all();
  const r=await rows();[[2,3,1,3,1],[2,4,2,'—','—'],[2,5,1,5,2]].forEach(([p,q,g,c,ge],i)=>{const v=r[i].v;ok(v[0]===p&&v[1]===q&&v[2]===g&&v[4]===c&&v[5]===ge,'knot row '+i+' '+JSON.stringify(v))});ok(r[1].v[3].en==='link'&&r[0].v[3].en==='knot','type column')});
 await run('orbital',async({set,pred,rec,mark,rows,all})=>{await set('اوربیتال','1s');await rec();await pred(1);await set('اوربیتال','2s');await rec();await pred(1);await set('اوربیتال','2pz');await rec();await mark(1,2);await all();
  const r=await rows();[['1s',1,0,0,0,0,-13.6],['2s',2,0,1,0,1,-3.4],['2pz',2,1,0,1,1,-3.4]].forEach((e,i)=>e.forEach((x,k)=>{if(typeof x==='number')near(r[i].v[k],x,.001,'orbital col '+k+' row '+i);else ok(r[i].v[k]===x,'orbital name')}))});
 await run('lorenz',async({set,pred,rec,mark,rows,all})=>{await rec();await pred(0);await set('ρ',20);await rec();await pred(0);await set('ρ',28);await set('β',4);await rec();await mark(0,2);await all();
  const r=await rows(),H=(s,be)=>s*(s+be+3)/(s-be-1);near(r[0].v[3],H(10,2.67),.01,'rho_H default');near(r[0].v[3],24.75,.02,'rho_H about 24.75');near(r[0].v[4],Math.sqrt(2.67*27),.01,'x=y');near(r[0].v[5],27,.001,'z');near(r[2].v[3],34,.001,'rho_H beta=4');near(r[2].v[4],Math.sqrt(4*27),.01,'x=y beta=4');
  ok(r[0].v[6].en==='unstable'&&r[1].v[6].en==='stable'&&r[2].v[6].en==='stable','stability column '+JSON.stringify(r.map(x=>x.v[6].en)))});
 await run('efield',async({set,pred,rec,mark,rows,all})=>{await rec();await pred(1);await set('چیدمان','like');await rec();await pred(0);await set('چیدمان','single');await rec();await set('اندازه',4);await rec();await mark(2,3);await all();
  const r=await rows(),at=(ch,q,x,z)=>{let V=0,Ex=0,Ez=0;for(const[cx,cz,s]of ch){const dx=x-cx,dz=z-cz,rr=Math.max(.35,Math.hypot(dx,dz));V+=K0*s*q/rr;Ex+=K0*s*q*dx/rr**3;Ez+=K0*s*q*dz/rr**3}return[V,Math.hypot(Ex,Ez)]};
  const cfg=[[[[-3,0,1],[3,0,-1]],2],[[[-3,0,1],[3,0,1]],2],[[[0,0,1]],2],[[[0,0,1]],4]];cfg.forEach(([ch,q],i)=>{const[V,E]=at(ch,q,0,3);near(r[i].v[3],V,.01,'V '+i);near(r[i].v[4],E,.01,'E '+i)});
  near(r[0].v[3],0,.001,'V on the bisector of a dipole');ok(r[0].v[4]>1,'E on the bisector is not zero');near(r[3].v[3]/r[2].v[3],2,.01,'V linear in q');near(r[3].v[4]/r[2].v[4],2,.01,'E linear in q')});
 await run('mol',async({set,pred,rec,mark,rows,all})=>{await set('مولکول','ch4');await rec();await pred(2);await set('مولکول','nh3');await rec();await pred(2);await set('مولکول','h2o');await rec();await mark(0,2);await all();
  /* the other molecules: the angle computed from the model's own coordinates must match the listed one */
  for(const m of['co2','bf3','sf6','c6h6']){await set('مولکول',m);await rec()}
  const r=await rows(),exp=[['AX4','چهاروجهی',109.5,0],['AX3E1','هرمی سه‌ضلعی',106.7,1],['AX2E2','خمیده',104.5,2],['AX2','خطی',180,0],['AX3','سه‌ضلعی مسطح',120,0],['AX6','هشت‌وجهی',90,0],['AX3','سه‌ضلعی مسطح',120,0]];
  exp.forEach(([ax,geo,ang,E],i)=>{const v=r[i].v;ok(v[1]===ax,'AXE row '+i+' '+v[1]);ok(v[2].fa===geo,'geometry row '+i+' '+v[2].fa);near(v[4],ang,.25,'angle from coordinates row '+i);near(v[4],parseFloat(v[3]),.5,'listed vs computed angle row '+i);ok(v[5]===E,'lone pairs row '+i)})});
 console.log('labs36:',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
