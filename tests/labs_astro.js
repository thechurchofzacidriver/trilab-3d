// The guided labs of the aerospace and astronomy experiments (src/labs5.js, src/labs6.js, src/labs9.js): prediction locks Record, every step is completed through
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
 const std=async(ctx,id,plan)=>{const{set,pred,rec,mark,rows,all,pg}=ctx;
  for(const s of plan.steps){for(const[l,v]of s.set||[])await set(l,v);if(s.pred!==undefined)await pred(s.pred);await rec()}await mark(...plan.mark);await all();const r=await rows();plan.check(r)};
 const L=(id,plan,opt)=>run(id,ctx=>std(ctx,id,plan),opt);
 await L('isa',{steps:[{},{set:[['ارتفاع',20]],pred:2},{set:[['ارتفاع',11],['انحراف',20]],pred:0}],mark:[0,2],check:r=>{near(r[0].v[3],22700,1,'p11');near(r[1].v[3],5529,1,'p20');ok(r[2].v[4]>r[0].v[4],'warm day density rises')}});
 await L('speeds',{steps:[{set:[['ارتفاع',0]]},{set:[['ارتفاع',10]],pred:1},{set:[['سرعت',350]],pred:1}],mark:[0,1],check:r=>{near(r[0].v[3],220,.1,'CAS sea level');near(r[1].v[2],127.8,.1,'EAS');near(r[1].v[3],134,.1,'CAS');near(r[2].v[4],1.168,.002,'Mach')}});
 await L('flight',{steps:[{},{set:[['سرعت',45]],pred:0},{set:[['ضریب بار',2]],pred:1},{set:[['سرعت',40]]}],mark:[0,1],check:r=>{near(r[1].v[3],r[1].v[4],10,'parasite=induced');near(r[2].v[6]/r[1].v[6],Math.SQRT2,.01,'stall sqrt2');ok(r[3].v[7].en==='stall','stalls at 40')}});
 await L('rocket',{steps:[{},{set:[['ضربه',450]],pred:1},{set:[['ضربه',300],['رانش',360]],pred:1}],mark:[0,2],check:r=>{near(r[0].v[2],300*9.80665*Math.log(4)/1000,.001,'dv');near(r[2].v[2],r[0].v[2],1e-9,'dv same');ok(r[1].v[4]>r[0].v[4]&&r[2].v[4]<r[0].v[4],'gravity loss')}});
 await L('hohmann',{steps:[{},{set:[['بارگذاری','jupiter']],pred:1},{set:[['بارگذاری','neptune']],pred:0}],mark:[1,2],check:r=>{near(r[0].v[4],5.6,.05,'mars');near(r[1].v[4],14.43,.05,'jupiter');near(r[2].v[4],15.71,.05,'neptune')}});
 await L('lagrange',{steps:[{},{set:[['دستگاه','se']],pred:0},{set:[['دستگاه','custom'],['نسبت جرم',.03]]},{set:[['نسبت جرم',.05]],pred:1}],mark:[0,1],check:r=>{near(r[0].v[2],.1509,.0002,'L1 em');near(r[1].v[2],.01,.0002,'L1 se');ok(r[2].v[4].en==='stable'&&r[3].v[4].en==='unstable','stability')}});
 await L('skycoord',{steps:[{set:[['ساعت',0],['بارگذاری','polaris']]},{set:[['عرض',60]],pred:1},{set:[['بارگذاری','sirius'],['عرض',35.7],['زمان',101.3]],pred:1}],mark:[0,1],check:r=>{near(r[0].v[3],35.7,1,'polaris');near(r[1].v[3],60,1,'polaris 60');near(r[2].v[3],37.6,.1,'sirius alt');near(r[2].v[4],180,.2,'south')}});
 await L('blackbody',{steps:[{set:[['دمای',5000]]},{set:[['دمای',10000]],pred:2},{set:[['شعاع',2]],pred:1}],mark:[0,1],check:r=>{near(r[1].v[3]/r[0].v[3],16,.2,'T^4');near(r[2].v[3]/r[1].v[3],4,.05,'R^2');ok(r[2].v[2]===r[1].v[2],'peak')}});
 await L('binary',{steps:[{set:[['دور در',0],['خروج',0],['میل',90]]},{set:[['میل',30]],pred:0},{set:[['میل',90],['جرم ستاره‌ی ۲',1.2]],pred:1}],mark:[0,1],check:r=>{near(r[1].v[3]/r[0].v[3],.5,.002,'sin i');near(r[2].v[3]/r[0].v[3],1.65,.01,'K1 ratio')}});
 await L('cepheid',{steps:[{},{set:[['دوره‌ی تپش',20]],pred:0},{set:[['دوره‌ی تپش',10],['خاموشی',0]],pred:1}],mark:[0,2],check:r=>{near(r[0].v[3],-4.05,1e-9,'M_V');near(r[1].v[4]/r[0].v[4],1.4,.01,'farther');near(r[2].v[4]/r[0].v[4],Math.pow(10,.04),.003,'extinction')}});
 await L('transit',{steps:[{},{set:[['تیرگی','off']],pred:0},{set:[['تیرگی','on'],['میل',84]],pred:1}],mark:[0,2],check:r=>{near(r[1].v[3],.121**2*1e6,60,'k^2');ok(r[2].v[4]<r[0].v[4]&&r[2].v[5]===0,'shorter, grazing')}});
 await L('orbel',{steps:[{set:[['دور در',0]]},{set:[['طول گره',140]],pred:0},{set:[['میل',0]],pred:1}],mark:[0,1],check:r=>{near(r[0].v[1],50,.05,'node');near(r[1].v[1],140,.05,'node turned');ok(r[0].v[4]===r[1].v[4]&&r[0].v[6]===r[1].v[6],'r and z unchanged');ok(r[2].v[1]==='—','node undefined at i=0')}});
 await L('hr',{steps:[{},{set:[['نمونه','bright']],pred:1},{set:[['ستاره‌ی نشان','eri40b']],pred:0}],mark:[0,1],check:r=>{ok(r[0].v[1]===2370&&r[1].v[1]===908,'counts '+r[0].v[1]+' '+r[1].v[1]);ok(r[0].v[2]-r[1].v[2]>5,'selection');ok(r[2].v[5]>10,'white dwarf faint')}});
 await L('telescope',{steps:[{},{set:[['قطر',.1]],pred:1},{set:[['قطر',5],['دید جوّی','on']],pred:1}],mark:[0,1],check:r=>{ok(r[0].v[4].en==='resolved'&&r[1].v[4].en==='one blob'&&r[2].v[4].en==='one blob','verdicts '+r.map(x=>x.v[4].en))}});
 console.log('labs_astro:',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
