// The guided labs of src/labs7.js (crystal, induction, tunnel, periodic): every step through the real controls, table values against independent formulas, fa/en complete.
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
  const minus=async label=>{await pg.click(`#paramRows button[aria-label="${label} −"]`);await step(4)};
  const locked=()=>pg.$eval('#lab .rec',e=>e.disabled);
  const pred=async k=>{ok(await locked(),id+': Record must be locked before the prediction');await pg.click(`#lab .pred:has(.opts button:not([disabled])) .opts button >> nth=${k}`)};
  const rec=async()=>{ok(!(await locked()),id+': Record must be open');await pg.click('#lab .rec');await step(1)};
  const mark=async(i,j)=>{for(const k of[i,j])await pg.click(`#lab .pick >> nth=${k}`)};
  const rows=()=>pg.evaluate(id=>JSON.parse(localStorage.getItem('trilab.lab.'+id)),id);
  const all=async()=>{const d=await pg.$$eval('#lab li.done',l=>l.length),n=await pg.$$eval('#lab ol>li',l=>l.length);ok(d===n&&n>=3,id+' steps '+d+'/'+n)};
  try{await fn({pg,step,set,btn,plus,minus,pred,rec,mark,rows,all})}catch(e){errs.push(id+' threw '+e.message.split('\n')[0]);console.log(id,'rows',JSON.stringify(await rows().catch(()=>0)).slice(0,400),(await pg.textContent('#lab').catch(()=>'')).slice(0,300));await ctx.close();return}
  ok((await pg.$$eval('#lab .pred .fb',e=>e.length))>=1,id+': no revealed prediction');
  ok((await pg.$$eval('#lab ol>li .pred',e=>e.length))>=1,id+': no prediction box');
  const nq=await pg.$$eval('#lab h4',h=>h.length);ok(nq>=4,id+' lab sections '+nq);
  const q=await pg.$$eval('#lab .opts',o=>o.length);ok(q>=3,id+' quiz blocks '+q);
  /* English */
  await pg.keyboard.press('Escape');await pg.evaluate(()=>document.activeElement.blur());await pg.keyboard.press('KeyL');await step(3);
  const t=await pg.textContent('#lab');ok(!/[؀-ۿ]/.test(t),id+': Persian text left in English lab: '+(t.match(/.{0,30}[؀-ۿ].{0,30}/)||[''])[0]);ok(!/undefined|NaN|\[object/.test(t),id+': bad text in lab');
  await ctx.close()};
 /* independent formulas, not the app's */
 const MU=4e-7*Math.PI,emf=(N,a,v)=>{const z=a/2;return N*1.5*MU*2*a*a*z*v/(a*a+z*z)**2.5};
 const T=(V,w,k)=>{const E=k*k/2,q=Math.sqrt(2*Math.abs(V-E)),s=E<V?Math.sinh(q*w):Math.sin(q*w);return 1/(1+V*V*s*s/(4*E*Math.abs(V-E)))};
 await run('crystal',async({set,plus,minus,pred,rec,mark,rows,all})=>{await rec();await pred(1);await plus('سلول در هر راستا');await rec();await pred(1);await set('ساختار','cscl');await rec();await pred(1);
  await set('ساختار','fcc');await minus('سلول در هر راستا');await minus('سلول در هر راستا');await rec();await plus('سلول در هر راستا');await rec();await mark(3,4);await all();
  const r=await rows(),E=[['nacl',2,125,300,6],['nacl',3,343,882,6],['cscl',3,91,216,8],['fcc',1,14,36,8],['fcc',2,63,240,12]];
  E.forEach(([t,n,N,b,m],i)=>{const v=r[i].v;ok(r[i].p.type===t&&v[1]===n&&v[2]===N&&v[3]===b&&v[4]===m,'crystal row '+i+' '+JSON.stringify(v));near(v[5],2*b/N,.006,'mean '+i)});
  near(r[0].v[6],100*27/125,.06,'NaCl interior share')});
 await run('induction',async({set,pred,rec,mark,rows,all})=>{await rec();await pred(1);await set('تندی',.6);await rec();await set('تندی',.3);await set('شمار',400);await rec();await pred(2);await set('شمار',200);await set('شعاع',8);await rec();await mark(0,1);await all();
  const r=await rows();[[200,.04,.3],[200,.04,.6],[400,.04,.3],[200,.08,.3]].forEach(([N,a,v],i)=>{near(r[i].v[3],emf(N,a,v),.0001,'peak emf '+i);near(r[i].v[4],MU*2/(2*a)*1e6,.01,'peak flux '+i);near(r[i].v[5],a/v*1000,.6,'peak spacing '+i)});
  near(r[3].v[3]/r[0].v[3],.25,.01,'1/a^2 scaling')});
 await run('tunnel',async({set,pred,rec,mark,rows,all})=>{await rec();await pred(1);await set('پهنای',2);await rec();await pred(1);await set('پهنای',1);await set('ارتفاع',1.5);await rec();await pred(0);await set('ارتفاع',.8);await set('پهنای',2);await rec();await mark(0,1);await all();
  const r=await rows();[[2.4,1],[2.4,2],[1.5,1],[.8,2]].forEach(([V,w],i)=>near(r[i].v[5],T(V,w,2)*100,.06,'T '+i));ok(r[3].v[5]>99,'resonance '+r[3].v[5])});
 await run('periodic',async({set,pred,rec,mark,rows,all})=>{await set('عدد اتمی',3);await rec();await pred(1);await set('عدد اتمی',11);await rec();await pred(1);await set('عدد اتمی',17);await rec();await set('عدد اتمی',7);await rec();await pred(1);await set('عدد اتمی',8);await rec();await mark(0,1);await all();
  const r=await rows(),E=[[3,'Li',.98,128,520],[11,'Na',.93,166,496],[17,'Cl',3.16,102,1251],[7,'N',3.04,71,1402],[8,'O',3.44,66,1314]];E.forEach((e,i)=>ok(JSON.stringify(r[i].v)===JSON.stringify(e),'element row '+i+' '+JSON.stringify(r[i].v)))});
 console.log('labs_param:',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
