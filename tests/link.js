// Stateful links (#id?k=v) are validated and round-trip; class mode mutes, hides distractions and can be opened by link.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const errs=[],base='file://'+path.resolve(__dirname,'../dist/index.html'),ok=(c,m)=>{if(!c)errs.push(m)};
 const open=async h=>{const ctx=await b.newContext({viewport:{width:1360,height:800}});const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push('pageerror '+e.message));
  await pg.goto(base+h);await pg.waitForSelector('.prow input[type=range]',{timeout:60000});await pg.waitForFunction(()=>document.querySelector('#veil.hide'),null,{timeout:60000});return pg};
 const vals=pg=>pg.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.prow input[type=range],.prow select')].map(e=>[e.getAttribute('aria-label'),e.value])));
 // 1. valid, clamped and unknown values
 let pg=await open('#proj?ang=60&v0=99&grav=1.62&bogus=1');let v=await vals(pg);
 ok(v['زاویه‌ی شلیک θ']==='60','ang=60 not applied: '+JSON.stringify(v));
 ok(v['تندی اولیه v₀']==='16','v0=99 should clamp to 16: '+JSON.stringify(v));
 ok(v['جاذبه']==='1.62','grav=1.62 not applied');
 ok(await pg.evaluate(()=>!document.body.classList.contains('pres')),'link without pres must not open class mode');
 // 2. a garbage select value is ignored (default kept)
 const pg2=await open('#proj?grav=hack&ang=abc');v=await vals(pg2);ok(v['جاذبه']==='9.81'&&v['زاویه‌ی شلیک θ']==='45','bad values must fall back to defaults: '+JSON.stringify(v));
 // 3. copy link writes the state into the URL
 await pg.click('#linkBtn');const h=await pg.evaluate(()=>location.hash);
 ok(/^#proj\?/.test(h)&&h.includes('ang=60')&&h.includes('v0=16')&&h.includes('grav=1.62'),'linkBtn hash wrong: '+h);
 // 4. class mode via key O: muted, FPS and piano hidden, orbit off
 await pg.evaluate(()=>document.activeElement&&document.activeElement.blur());await pg.keyboard.press('KeyO');
 ok(await pg.evaluate(()=>document.body.classList.contains('pres')),'O should open class mode');
 ok(await pg.getAttribute('#sndBtn','aria-pressed')==='false','class mode must be silent');
 ok(await pg.evaluate(()=>getComputedStyle(document.querySelector('#fps')).display==='none'),'FPS must be hidden in class mode');
 ok(await pg.evaluate(()=>document.documentElement.classList.contains('lowmotion')),'class mode must stop motion');
 ok((await pg.evaluate(()=>location.hash)).length>0,'hash kept');
 await pg.evaluate(()=>document.activeElement&&document.activeElement.blur());await pg.keyboard.press('KeyO');
 ok(await pg.evaluate(()=>!document.body.classList.contains('pres')),'O again should leave class mode');
 ok(await pg.getAttribute('#sndBtn','aria-pressed')==='true','sound should return after leaving class mode');
 // 5. link can open class mode
 const pg3=await open('#proj?pres=1');ok(await pg3.evaluate(()=>document.body.classList.contains('pres')),'pres=1 should open class mode');
 console.log('link/class-mode checks done,',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
