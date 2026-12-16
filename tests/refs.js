// "Model vs reference" panel (src/lab.js, REF rows in proj / moon / mol / bohr / galvanic / titration / kepler / solar / gauss / capacitor / stars / induction): rows render, model numbers match the experiment's own constants and
// coordinates, every row has an https source link, no Persian leaks into English, and published reference numbers stay as verified.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const errs=[],base='file://'+path.resolve(__dirname,'../dist/index.html'),ok=(c,m)=>{if(!c)errs.push(m)};
 const EXPECT={induction:{n:1,ref:[1.25663706127e-6],model:[1.25663706144e-6],rel:1},proj:{n:4,ref:[9.80665,1.62,3.73,25.92],model:[9.81,1.62,3.71,24.79]},moon:{n:2,ref:[29.53,5.145],model:[29.530589,5.145]},bohr:{n:5,ref:[656.28518,486.13615,434.0462,410.174,13.598433],model:[656.5,486.2963,434.1905,410.3125,13.6]},galvanic:{n:6,ref:[-2.372,-0.7618,-0.447,-0.257,0.34,0.7996],model:[-2.37,-0.76,-0.44,-0.25,0.34,0.8]},titration:{n:2,ref:[1.75e-5,6.2e-10],model:[1.75e-5,6.2e-10]},kepler:{n:3,ref:[224.7,4331,59800],model:[224.6689,4336.0076,60560.4005]},solar:{n:8,ref:[88,224.7,365.2,687,4331,10747,30589,59800],model:[87.9681,224.7005,365.25,686.9794,4334.6815,10756.873,30702.5304,60226.6398]},gauss:{n:1,ref:[8.8541878188e-12],model:[8.8541878128e-12],rel:1},capacitor:{n:1,ref:[8.8541878188e-12],model:[8.8541878128e-12],rel:1},stars:{n:3,ref:[5772,25.4,1.711],model:[5772,17.6553,1.511]},mol:{n:3,ref:[104.4776,106.67,109.4712],model:[104.5,106.7,109.47]}};
 for(const id of Object.keys(EXPECT)){const ctx=await b.newContext({viewport:{width:1360,height:900}}),pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(id+' pageerror '+e.message));
  await pg.addInitScript(()=>{window.__raf=[];window.requestAnimationFrame=f=>__raf.push(f)});await pg.goto(base+'#'+id);await pg.waitForFunction(()=>__raf.length,null,{timeout:60000});
  const get=async()=>pg.evaluate(()=>{const h=[...document.querySelectorAll('#lab h4')].find(x=>x.textContent.includes('📏'));if(!h)return null;const tw=h.nextElementSibling,ul=tw.nextElementSibling;
   return{rows:[...tw.querySelectorAll('tr')].slice(1).map(r=>[...r.children].map(c=>c.textContent)),src:[...ul.querySelectorAll('p')].map(li=>({t:li.textContent,href:li.querySelector('a')?.href}))}});
  const fa=await get();if(!fa){errs.push(id+': no reference section');await ctx.close();continue}
  const E=EXPECT[id];ok(fa.rows.length===E.n,id+' rows '+fa.rows.length);
  fa.rows.forEach((r,i)=>{const m=parseFloat(r[1]),rf=parseFloat(r[2]);ok(E.rel?Math.abs(rf/E.ref[i]-1)<1e-3:Math.abs(rf-E.ref[i])<(id==='bohr'?.01:id==='titration'?1e-12:1e-3),id+' ref '+i+' '+rf);ok(E.rel?Math.abs(m/E.model[i]-1)<1e-3:Math.abs(m-E.model[i])<(id==='mol'?.06:id==='bohr'?.01:id==='titration'?1e-12:1e-3),id+' model '+i+' '+m)});
  fa.src.forEach((s,i)=>ok(/^https:\/\//.test(s.href||''),id+' source link '+i));
  await pg.keyboard.press('Escape');await pg.evaluate(()=>document.activeElement.blur());await pg.keyboard.press('KeyL');await pg.waitForTimeout(300);
  const en=await get();ok(en&&!/[؀-ۿ]/.test(JSON.stringify(en)),id+': Persian text left in English reference panel');ok(en&&!/undefined|NaN|\[object/.test(JSON.stringify(en)),id+': bad text');
  await ctx.close()}
 await b.close();if(errs.length){console.log('FAIL\n'+errs.join('\n'));process.exit(1)}console.log('refs ok')})();
