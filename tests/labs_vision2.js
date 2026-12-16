// The 4 guided labs of the vision experiments (src/labs10.js): prediction locks Record, every step is completed through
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
 const click=(pg,text)=>pg.evaluate(t=>[...document.querySelectorAll('#paramRows button')].find(b=>b.textContent.includes(t)).click(),text);
 const train=async(pg,step,n)=>{for(let i=0;i<n;i++){await click(pg,'۱۰۰ گام');await step(1)}};
 await run('slam',async({set,pred,rec,mark,rows,all})=>{await rec();await set('بهینه‌سازی',0);await pred(1);await rec();await set('بهینه‌سازی',1);await set('بستن حلقه',0);await pred(1);await rec();await mark(0,2);await all();
  const r=await rows();near(r[0].v[3],.043,.003,'slam full');near(r[1].v[3],.253,.005,'slam dead reckoning');ok(r[0].v[5]===15&&r[2].v[5]>15,'slam map '+r[0].v[5]+' '+r[2].v[5])});
 await run('diffrender',async({pg,step,set,pred,rec,mark,rows,all})=>{await set('رسترساز','hard');await click(pg,'ده گام');await step(2);await rec();
  await set('رسترساز','soft');for(let i=0;i<22;i++){await click(pg,'ده گام')}await step(2);await pred(1);await rec();
  await set('نرمی',4);for(let i=0;i<22;i++){await click(pg,'ده گام')}await step(2);await pred(2);await rec();await mark(1,2);await all();
  const r=await rows();near(r[0].v[4],.334,.01,'hard IoU');ok(r[1].v[4]>.95,'soft IoU '+r[1].v[4]);near(r[2].v[4],.495,.04,'blurred IoU')});
 await run('nerf',async({pg,step,set,pred,rec,mark,rows,all})=>{await train(pg,step,11);await rec();await set('سطح',0);await train(pg,step,11);await pred(1);await rec();
  await set('سطح',4);await set('تعداد دوربین',2);await train(pg,step,11);await pred(0);await rec();await mark(0,2);await all();
  const r=await rows();ok(r[0].v[3]>r[1].v[3]+4,'encoding helps '+r[0].v[3]+' '+r[1].v[3]);ok(r[2].v[4]<r[0].v[4]-5,'2 cameras generalise worse '+r[2].v[4]+' '+r[0].v[4])});
 await run('splat',async({pg,step,set,pred,rec,mark,rows,all})=>{await set('تعداد گاوسی',6);await train(pg,step,10);await rec();await set('تقسیم',1);await train(pg,step,10);await pred(0);await rec();
  await set('تقسیم',0);await set('تعداد گاوسی',30);await set('تعداد دوربین',2);await train(pg,step,10);await pred(0);await rec();await mark(0,1);await all();
  const r=await rows();ok(r[1].v[3]>r[0].v[3]&&r[1].v[4]>r[0].v[4]+10,'split helps '+JSON.stringify([r[0].v,r[1].v]));ok(r[2].v[4]>r[2].v[5]+10,'2 cameras overfit '+r[2].v)});
 console.log('labs_vision2:',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
