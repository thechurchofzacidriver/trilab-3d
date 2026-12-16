// The 7 guided labs of the 3D-modelling experiments (src/labs4.js): prediction locks Record, every step is completed through
// the real controls, table values match independent closed forms, fa/en both complete.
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
  const noteShown=async()=>(await pg.textContent('#lab')).includes('خط‌چین');
  const rows=()=>pg.evaluate(id=>JSON.parse(localStorage.getItem('trilab.lab.'+id)),id);
  const all=async()=>{const d=await pg.$$eval('#lab li.done',l=>l.length),n=await pg.$$eval('#lab ol>li',l=>l.length);ok(d===n&&n>=3,id+' steps '+d+'/'+n)};
  try{await fn({noteShown,pg,step,set,btn,plus,pred,rec,mark,rows,all})}catch(e){errs.push(id+' threw '+e.message.split('\n')[0]);console.log(id,'rows',JSON.stringify(await rows().catch(()=>0)).slice(0,400),(await pg.textContent('#lab').catch(()=>'')).slice(0,300));await ctx.close();return}
  ok((await pg.$$eval('#lab .pred .fb',e=>e.length))>=1,id+': no revealed prediction');
  ok((await pg.$$eval('#lab ol>li .pred',e=>e.length))>=1,id+': no prediction box');
  const nq=await pg.$$eval('#lab h4',h=>h.length);ok(nq>=4,id+' lab sections '+nq);
  const q=await pg.$$eval('#lab .opts',o=>o.length);ok(q>=3,id+' quiz blocks '+q);
  /* English */
  await pg.keyboard.press('Escape');await pg.evaluate(()=>document.activeElement.blur());await pg.keyboard.press('KeyL');await step(3);
  const t=await pg.textContent('#lab');ok(!/[؀-ۿ]/.test(t),id+': Persian text left in English lab: '+(t.match(/.{0,30}[؀-ۿ].{0,30}/)||[''])[0]);ok(!/undefined|NaN|\[object/.test(t),id+': bad text in lab');
  await ctx.close()};
 await run('rigid3d',async({set,pred,rec,mark,rows,all})=>{await rec();await pred(1);await set('زاویه',180);await rec();await pred(0);await set('زاویه',90);await set('انتقال tₓ',0);await set('انتقال t_z',2);await rec();await mark(0,1);await all();
  const r=await rows();ok(r[0].v[3]==='(0, 1, 1)'&&r[0].v[4]==='(-2, 3, 1)','rigid points '+r[0].v[3]+r[0].v[4]);near(r[0].v[5],2*2*Math.sin(Math.PI/4),.001,'gap 90');near(r[1].v[5],4,.001,'gap 180');near(r[2].v[5],0,.001,'gap parallel')});
 await run('stereo',async({set,pred,rec,mark,rows,all})=>{await rec();await pred(1);await set('عمق',8);await rec();await pred(0);await set('فاصله‌ی دوربین',.24);await rec();await mark(1,2);await all();
  const r=await rows();[[.12,4],[.12,8],[.24,8]].forEach(([B,Z],i)=>{const d=800*B/Z;near(r[i].v[4],d,.01,'d '+i);near(r[i].v[6],800*B/(d+1)-Z,.001,'err '+i);near(r[i].v[7],-Z*Z/(800*B),.001,'linear '+i)})});
 await run('epipolar',async({set,pred,rec,mark,rows,all})=>{await rec();await set('فاصله از خط',10);await pred(1);await rec();await set('فاصله از خط',0);await set('چرخش',0);await pred(0);await rec();await set('همه‌ی نقطه‌ها',1);await pred(1);await rec();await mark(2,3);await all();
  const r=await rows();near(r[0].v[3],0,1e-9,'on the line');near(r[1].v[3],10,.01,'offset 10 px');near(r[2].v[4],0,1e-9,'horizontal line');ok(r[0].v[5]<r[0].v[6],'normalisation helps');ok(r[3].v[5]>5*r[2].v[5],'plane is degenerate '+r[3].v[5]+' '+r[2].v[5])});
 await run('icp',async({set,btn,pred,rec,mark,rows,all})=>{await set('اجرای خودکار',0);await rec();for(let k=0;k<3;k++)await btn(0);await rec();await set('زاویه',55);await rec();await pred(2);await set('زاویه',60);await rec();await mark(2,3);await all();
  const r=await rows();ok(r[0].v[2]===0&&r[1].v[2]===3,'iterations');ok(r[1].v[3]<r[0].v[3],'RMSE falls');near(r[2].v[5],0,.1,'55 deg converges');near(r[3].v[5],26.6,.1,'60 deg local minimum');ok(r[3].v[4]>.2,'final RMSE stuck')});
 await run('chamfer',async({set,pred,rec,mark,rows,all})=>{await set('جابه‌جایی',0);await rec();await pred(1);await set('فاصله‌ی نقطه',3);await rec();await pred(1);await set('فاصله‌ی نقطه',6);await rec();await mark(1,2);await all();
  const r=await rows();near(r[0].v[3],0,1e-9,'CD 0');near(r[0].v[4],1,1e-9,'F 1');[[1,3],[2,6]].forEach(([i,D])=>{near(r[i].v[3],D*D/201,.0001,'CD '+D);near(r[i].v[4],400/401,.0001,'F '+D)})});
 await run('pointnet',async({noteShown,set,pred,rec,mark,rows,all})=>{await rec();await pred(0);await set('ورودی','perm');await rec();await pred(1);await set('ورودی','crit');await rec();await pred(1);await set('ورودی','orig');await set('دوران',30);await rec();await mark(0,3);await all();
  const r=await rows();near(r[1].v[4],0,1e-9,'permutation');near(r[2].v[4],0,1e-9,'critical only');ok(r[2].v[2]===r[0].v[3]&&r[0].v[3]<=32,'critical count');ok(r[3].v[4]>.01,'rotation changes the feature');ok(!(await noteShown()),'no ghost note for a parameter-free chart')});
 await run('voxmem',async({set,pred,rec,mark,rows,all})=>{await rec();await pred(1);await set('وضوح',32);await rec();await pred(1);await set('وضوح',8);await set('بایت',1);await rec();await mark(0,1);await all();
  const r=await rows();r.forEach((x,i)=>{near(x.v[3],x.v[0]**3*x.v[1],0,'dense '+i);near(x.v[4],x.v[2]*(4+x.v[1]),0,'sparse '+i)});ok(r[2].v[4]>r[2].v[3],'sparse larger at n=8, 1 byte')});
 console.log('labs_ai3d:',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
