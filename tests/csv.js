// Downloads the CSV of every experiment that has a chart and checks its shape.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await b.newPage({viewport:{width:1360,height:800},acceptDownloads:true}),errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(()=>{window.__raf=[];window.requestAnimationFrame=f=>__raf.push(f)});
 await pg.goto('file://'+path.resolve(__dirname,'../dist/index.html'));await pg.waitForFunction(()=>__raf.length,null,{timeout:60000});
 let n=0,empty=[];for(let t=0;t<4;t++){await pg.click(`.tab >> nth=${t}`);for(let i=0,m=await pg.$$eval('.card',c=>c.length);i<m;i++){await pg.click(`.card >> nth=${i}`);
  await pg.evaluate(async()=>{for(let k=0;k<6;k++){__raf.splice(0).forEach(f=>f(performance.now()));await new Promise(r=>setTimeout(r,40))}});
  if(await pg.$eval('#csvBtn',x=>x.disabled))continue;
  const [d]=await Promise.all([pg.waitForEvent('download'),pg.click('#csvBtn')]);const rows=fs.readFileSync(await d.path(),'utf8').trim().split('\n');n++;
  if(!rows[0].endsWith('series,x,y'))errs.push('header '+d.suggestedFilename());if(rows.length<2)empty.push(d.suggestedFilename());
  if(/NaN|undefined|\[object/.test(rows.join()))errs.push('bad value '+d.suggestedFilename())}}
 console.log(n,'CSV files,',errs.length,'errors; no data yet:',empty.join(' ')||'none');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
