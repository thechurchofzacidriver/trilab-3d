// Opens every experiment in dist/index.html and fails on any page error or network request.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await b.newPage({viewport:{width:1360,height:800}}),errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('request',r=>{if(/^https?:/.test(r.url()))errs.push('network: '+r.url())});
 await pg.addInitScript(()=>{window.__raf=[];window.requestAnimationFrame=f=>__raf.push(f)});
 await pg.goto('file://'+path.resolve(__dirname,'../dist/index.html'));await pg.waitForFunction(()=>__raf.length,null,{timeout:60000});
 const step=n=>pg.evaluate(async n=>{for(let i=0;i<n;i++){__raf.splice(0).forEach(f=>f(performance.now()));await new Promise(r=>setTimeout(r,30))}},n);
 let count=0;for(let t=0;t<await pg.$$eval('.tab',x=>x.length);t++){await pg.click(`.tab >> nth=${t}`);const n=await pg.$$eval('.card',c=>c.length);
  for(let i=0;i<n;i++){await pg.click(`.card >> nth=${i}`);await step(6);count++;if(!await pg.$('#lesson details'))errs.push('no lesson: '+await pg.textContent('#infoTitle'))}}
 const stats=JSON.parse(require('fs').readFileSync(path.resolve(__dirname,'../dist/stats.json')));if(stats.total!==count)errs.push(`stats.json says ${stats.total}, app has ${count}`);
 console.log(count,'experiments,',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
