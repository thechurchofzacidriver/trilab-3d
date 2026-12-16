// One-click report: built from the real UI records, opens in a new page, fa and en, empty state, no NaN/undefined, en has no Persian.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:1360,height:900}}),pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push(e.message));
 const ok=(c,n)=>{if(!c)errs.push(n)};
 await pg.addInitScript(()=>{window.__raf=[];window.requestAnimationFrame=f=>__raf.push(f)});
 await pg.goto('file://'+path.resolve(__dirname,'../dist/index.html'));await pg.waitForFunction(()=>__raf.length,null,{timeout:60000});
 const step=n=>pg.evaluate(async n=>{for(let i=0;i<n;i++){__raf.splice(0).forEach(f=>f(performance.now()));await new Promise(r=>setTimeout(r,40))}},n);
 await pg.click('.tab >> nth=1');await pg.fill('#search','پرتابه');await pg.click('.card >> nth=0');await step(3);
 ok(await pg.$('#lab .rep'),'no report button');
 const open=async()=>{await pg.click('.tab >> nth=1');await pg.fill('#search','پرتابه');await pg.click('.card >> nth=0');await step(3);
  const [pop]=await Promise.all([pg.context().waitForEvent('page'),pg.click('#lab .rep')]);await pop.waitForLoadState();const h=await pop.content(),t=await pop.textContent('body');await pop.close();return{h,t}};
 const lang=async l=>{await pg.evaluate(l=>localStorage.setItem('trilab.lang',JSON.stringify(l)),l);await pg.reload();await pg.waitForFunction(()=>__raf.length,null,{timeout:60000})};
 /* empty state */
 let r=await open();ok(/هنوز داده‌ای ثبت نشده/.test(r.t),'empty state missing');
 await pg.click('#lab .rec');await step(2);
 /* seed a prediction and quiz answers for another lab through its storage keys */
 await pg.evaluate(()=>{localStorage.setItem('trilab.lab.pred.unitcircle','{"0":0}');localStorage.setItem('trilab.lab.ans.unitcircle','{"0":{"n":2,"k":0,"first":false}}')});
 await lang('fa');const fa=await open();await lang('en');const en=await open();
 for(const [n,x] of [['fa',fa],['en',en]]){ok(!/NaN|undefined|\[object/.test(x.t),n+' bad value');ok(/<table>/.test(x.h),n+' no table');ok(/✓|✗/.test(x.t),n+' no marks');ok(/Unit Circle|دایره/i.test(x.t),n+' seeded lab missing');ok(/Print|چاپ/.test(x.t),n+' no print button')}
 ok(/Model vs reference/.test(en.t)&&/nssdc\.gsfc\.nasa\.gov/.test(en.t)&&/مدل در برابر مرجع/.test(fa.t),'reference table missing from report');
 ok(!/[\u0600-\u06FF]/.test(en.t),'en report contains Persian');
 ok(/dir="rtl"/.test(fa.h)&&/dir="ltr"/.test(en.h),'dir');
 console.log(errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
