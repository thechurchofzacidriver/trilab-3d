// Learning path data: ids exist, no self links, no cycles; the path shows in the guide and its links open the other experiment.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{const errs=[],ok=(c,m)=>{if(!c)errs.push(m)},C=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/curriculum.json'),'utf8')),
 ids=new Set(fs.readdirSync(path.join(__dirname,'../content')).filter(f=>f.endsWith('.fa.md')).map(f=>f.slice(0,-6)));
 for(const[k,v]of Object.entries(C)){ok(ids.has(k),'unknown '+k);v.forEach(p=>{ok(ids.has(p),'unknown prerequisite '+p);ok(p!==k,'self link '+k)})}
 const seen={},visit=(n,st)=>{if(st.includes(n)){errs.push('cycle '+st.concat(n).join('>'));return}if(seen[n])return;(C[n]||[]).forEach(p=>visit(p,st.concat(n)));seen[n]=1};Object.keys(C).forEach(k=>visit(k,[]));
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await b.newPage({viewport:{width:1360,height:900}});pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(__dirname,'../dist/index.html')+'#lens');await pg.waitForSelector('#guide .path',{timeout:60000});
 ok((await pg.textContent('#guide .path')).includes('ابتدا'),'path text');
 await pg.click('#guide .path a');await pg.waitForFunction(()=>location.hash==='#refraction'&&document.querySelector('#guide .path a'),null,{timeout:30000}).catch(()=>errs.push('link did not open refraction'));
 ok((await pg.textContent('#guide .path')).includes('بعد'),'next link on refraction');
 console.log('curriculum:',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
