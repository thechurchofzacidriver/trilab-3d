// Guided lab: every step can be completed through the UI, quiz feedback works, and the projectile matches R = v² sin2θ / g.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await b.newPage({viewport:{width:1360,height:900},acceptDownloads:true}),errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(()=>{window.__raf=[];window.requestAnimationFrame=f=>__raf.push(f)});
 await pg.goto('file://'+path.resolve(__dirname,'../dist/index.html'));await pg.waitForFunction(()=>__raf.length,null,{timeout:60000});
  const ok=(c,n)=>{if(!c)errs.push(n)};
 const step=n=>pg.evaluate(async n=>{for(let i=0;i<n;i++){__raf.splice(0).forEach(f=>f(performance.now()));await new Promise(r=>setTimeout(r,40))}},n);
 const open=async(tab,name)=>{await pg.click(`.tab >> nth=${tab}`);await pg.fill('#search',name);await pg.click('.card >> nth=0');await step(3)};
 /* set parameters by label through the real controls */
 const set=async(label,v)=>{await pg.evaluate(([label,v])=>{const row=[...document.querySelectorAll('#paramRows > *')].find(r=>r.textContent.trim().startsWith(label));if(!row)throw new Error('no control '+label);const el=row.querySelector('input,select');el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))},[label,String(v)]);await step(2)};
 const rec=()=>pg.click('#lab .rec'),mark=async(i,j)=>{for(const k of[i,j])await pg.click(`#lab .pick >> nth=${k}`)};
 const done=()=>pg.$$eval('#lab li',l=>l.map(x=>x.className==='done'));
 const all=async id=>ok((await done()).every(Boolean),id+' steps '+JSON.stringify(await done()));
 const table=()=>pg.$$eval('#lab .tw >> nth=0',()=>0).catch(()=>0);
 const rows=id=>pg.evaluate(id=>JSON.parse(localStorage.getItem('trilab.lab.'+id)),id);

 await open(1,'پرتابه');await set('زاویه',30);await rec();await set('زاویه',60);await rec();await mark(0,1);await set('جاذبه','1.62');await rec();await all('proj');
 let r=await rows('proj');ok(Math.abs(r[0].v[4]-r[1].v[4])<.01,'30/60 ranges differ '+r[0].v[4]+' '+r[1].v[4]);
 ok(Math.abs(r[0].v[4]-11*11*Math.sin(Math.PI/3)/9.81)<.01,'range does not match formula: '+r[0].v[4]);
 /* the flying ball lands where the prediction says */
 await set('جاذبه','9.81');await pg.click('#paramRows button >> nth=0');await step(90);
 const reads=await pg.$$eval('#reads .rv',x=>x.map(e=>e.textContent));await pg.click('#paramRows button >> nth=1');await set('زاویه',59);await set('زاویه',60);await pg.waitForTimeout(400);
 const after=await pg.$$eval('#reads .rv',x=>x.map(e=>e.textContent));ok(parseFloat(after[3])===parseFloat(after[0]),'landing '+after[3]+' vs predicted '+after[0]);

 await open(2,'تیتراسیون');await set('حجم',12.5);await rec();await set('حجم',25);await rec();await set('اسید','strong');await set('حجم',25);await rec();await mark(1,2);await all('titration');
 r=await rows('titration');ok(Math.abs(r[0].v[3]-4.76)<.02,'half equivalence '+r[0].v[3]);ok(Math.abs(r[1].v[3]-8.73)<.02,'equivalence '+r[1].v[3]);ok(Math.abs(r[2].v[3]-7)<.02,'strong '+r[2].v[3]);

 await open(0,'ریمان');await set('شمار',8);await rec();await set('شمار',16);await rec();await set('قاعده','mid');await rec();await mark(1,2);await all('riemann');

 await open(3,'فازهای');await set('روز در',0);await set('سن ماه',14.8);await set('جای گره',90);await rec();await set('جای گره',180);await rec();await mark(0,1);await set('سن ماه',7.4);await rec();await all('moon');
 r=await rows('moon');ok(r[0].v[5].en==='none'&&r[1].v[5].en==='lunar','eclipse cells');

 ok((await pg.textContent('#guide .rev')).includes('بازبینی‌نشده'),'review label');
 await pg.click('#lab .opts button >> nth=0');ok(await pg.$eval('#lab .fb',e=>e.textContent.startsWith('✗')),'wrong answer feedback');
 await pg.click('#lab .opts button >> nth=1');ok(await pg.$eval('#lab .fb',e=>e.textContent.startsWith('✓')),'right answer feedback');
 const [d]=await Promise.all([pg.waitForEvent('download'),pg.click('#lab button:text-is("CSV")')]);ok(!/NaN|undefined|\[object/.test(fs.readFileSync(await d.path(),'utf8')),'table CSV');
 await pg.keyboard.press('Escape');await pg.evaluate(()=>document.activeElement.blur());await pg.keyboard.press('KeyL');await step(2);
 ok(await pg.$eval('#lab h4',e=>e.textContent.includes('Step by step')),'English lab');ok(!/[؀-ۿ]/.test(await pg.textContent('#lab')),'Persian text left in English lab');
 /* live values that wrap must not push the lesson down */
 await open(0,'لورنتس');const tops=new Set();for(let k=0;k<6;k++){for(const v of['1 , 1 , 1','-12.34 , -15.67 , 40.21']){tops.add(await pg.evaluate(v=>{const c=document.querySelector('#reads .rv');c.textContent=v;return document.querySelector('#guide').offsetTop},v))}}ok(tops.size===1,'layout jumps '+[...tops]);
 console.log('lab:',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
