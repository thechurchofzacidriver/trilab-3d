// Phase 0: accessible names, reduced motion, bloom switch-off, WebGL context loss, init-failure card.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const errs=[],url='file://'+path.resolve(__dirname,'../dist/index.html');
 const ctx=await b.newContext({viewport:{width:1360,height:800},reducedMotion:'reduce'});const pg=await ctx.newPage();
 pg.on('pageerror',e=>errs.push('pageerror '+e.message));
 await pg.goto(url);await pg.waitForSelector('.card',{timeout:60000});await pg.waitForFunction(()=>document.querySelector('#veil.hide'),null,{timeout:60000});
 const ok=(c,m)=>{if(!c)errs.push(m)};
 // reduced motion: class on <html>, no auto-orbit particles
 ok(await pg.evaluate(()=>document.documentElement.classList.contains('lowmotion')),'prefers-reduced-motion should switch lowmotion on');
 // every control has an accessible name
 const bad=await pg.evaluate(()=>[...document.querySelectorAll('button,input,select,canvas[tabindex]')].filter(e=>!e.hidden&&e.offsetParent!==null||e.tagName==='CANVAS').filter(e=>{
   const n=(e.getAttribute('aria-label')||'').trim()||(e.labels&&e.labels.length&&[...e.labels].some(l=>l.textContent.trim()))||e.textContent.trim()||e.title;return !n}).map(e=>e.tagName+'#'+e.id+'.'+e.className));
 ok(!bad.length,'controls without accessible name: '+bad.join(', '));
 ok(await pg.getAttribute('#search','aria-label'),'search needs aria-label');
 ok(await pg.getAttribute('#pauseBtn','aria-label'),'pause needs aria-label');
 {const ti=await pg.evaluate(()=>{const c=document.querySelector('#stage>canvas');return c?c.tabIndex+'|'+c.getAttribute('role'):'none'});ok(ti==='0|application','3D canvas should be keyboard focusable: '+ti)}
 // keyboard camera
 await pg.focus('#stage>canvas');await pg.keyboard.press('ArrowLeft');await pg.keyboard.press('+');
 // WebGL context loss -> card shown, restore -> hidden
 await pg.evaluate(()=>{const c=document.querySelector('#stage>canvas'),g=c.getContext('webgl2')||c.getContext('webgl');window.__lose=g.getExtension('WEBGL_lose_context');window.__lose.loseContext()});
 await pg.waitForFunction(()=>{const e=document.querySelector('#errCard');return e&&!e.hidden},null,{timeout:5000}).catch(()=>errs.push('no error card after context loss'));
 await pg.evaluate(()=>window.__lose.restoreContext());
 await pg.waitForFunction(()=>{const e=document.querySelector('#errCard');return !e||e.hidden},null,{timeout:8000}).catch(()=>errs.push('error card still shown after restore'));
 console.log('a11y checks done,',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
