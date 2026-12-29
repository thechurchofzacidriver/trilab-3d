// Vocoder audio lifetime: the microphone is released and the graph is torn down when the person stops or leaves; share links keep listening mode.
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
 const pg=await b.newPage({viewport:{width:1360,height:900},acceptDownloads:true}),errs=[],ok=(c,m)=>{if(!c)errs.push(m)};pg.on('pageerror',e=>errs.push(e.message));
 await pg.addInitScript(()=>{window.__raf=[];window.requestAnimationFrame=f=>__raf.push(f);window.__tracks=[];window.__osc=0;
  const md=navigator.mediaDevices;if(md){const gum=md.getUserMedia.bind(md);md.getUserMedia=async c=>{const s=await gum(c);__tracks.push(...s.getTracks());return s}}
  const C=window.AudioContext,mk=C.prototype.createOscillator;C.prototype.createOscillator=function(){const o=mk.call(this);if(!o.__c){o.__c=1;const st=o.start.bind(o),sp=o.stop.bind(o);o.start=t=>{if(o.type==='sawtooth')__osc++;st(t)};o.stop=t=>{if(o.type==='sawtooth')__osc--;sp(t)}}return o}});
 await pg.goto('file://'+path.resolve(__dirname,'../dist/index.html')+'#vocoder?src=mic&son=1',{timeout:120000});await pg.waitForFunction(()=>document.querySelector('#veil.hide'),null,{timeout:120000});
 const step=n=>pg.evaluate(async n=>{for(let i=0;i<n;i++){__raf.splice(0).forEach(f=>f(performance.now()));await new Promise(r=>setTimeout(r,60))}},n);
 const live=()=>pg.evaluate(()=>__tracks.filter(t=>t.readyState==='live').length),osc=()=>pg.evaluate(()=>__osc);
 const go=()=>pg.click('#paramRows button:has-text("روشن / خاموش")'),key=k=>pg.evaluate(()=>document.activeElement&&document.activeElement.blur()).then(()=>pg.keyboard.press(k));
 await step(3);
 ok((await pg.getAttribute('#sonBtn','aria-pressed'))==='true','son=1 in the link must turn listening on');
 await go();await step(3);ok(await live()===1,'mic not opened after click: '+await live());
 await go();await step(2);ok(await live()===0,'mic still live after stop');
 await go();await step(3);await key('KeyP');await step(2);ok(await live()===0,'mic still live while paused');
 await key('KeyP');await step(3);ok(await live()===1,'vocoder did not resume after pause');
 // recording: a real WAV with audible, unclipped signal
 const recBtn=()=>pg.click('#paramRows button:has-text("WAV")');
 await pg.selectOption('#paramRows select','vowel');await recBtn();await step(40);
 const [d]=await Promise.all([pg.waitForEvent('download'),recBtn()]);
 const w=require('fs').readFileSync(await d.path());let peak=0;for(let i=44;i+1<w.length;i+=2)peak=Math.max(peak,Math.abs(w.readInt16LE(i)));
 ok(w.toString('ascii',0,4)==='RIFF'&&w.length>48000,'bad or short WAV: '+w.length);ok(peak>3000&&peak<32767,'WAV peak '+peak);
 console.log('wav',w.length,'bytes, peak',(20*Math.log10(peak/32767)).toFixed(1),'dBFS');
 // chord pad with slow attack and release: quiet start, sustained body, fading tail
 await go();await step(2);
 const set=(label,v)=>pg.evaluate(([label,v])=>{const r=[...document.querySelector('#paramRows').children].find(e=>e.textContent.includes(label)&&e.querySelector('input'));const i=r.querySelector('input');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))},[label,v]);
 await pg.selectOption('#paramRows select >> nth=1','min7');await set('Attack',2);await set('Release',2);await pg.waitForTimeout(2500);
 await recBtn();await step(3);await pg.waitForTimeout(6000);await go();await pg.waitForTimeout(3000);
 const [d2]=await Promise.all([pg.waitForEvent('download'),recBtn()]);await d2.saveAs('/tmp/pad.wav');
 const x=require('fs').readFileSync('/tmp/pad.wav'),rate=x.readUInt32LE(24),rms=(a,b)=>{let s=0,n=0;for(let i=44+Math.floor(a*rate)*2;i+1<Math.min(x.length,44+Math.floor(b*rate)*2);i+=2){s+=x.readInt16LE(i)**2;n++}return Math.sqrt(s/(n||1))},dur=(x.length-44)/(rate*2);
 ok(rms(0,0.2)<rms(3,4)*0.3,'attack is not gradual');ok(rms(dur-0.3,dur)<rms(3,4)*0.15,'release does not fade to silence');
 ok(await osc()===8,'four voices of two saws expected: '+await osc());
 console.log('pad seconds',dur.toFixed(1));
 await pg.selectOption('#paramRows select >> nth=0','mic');await step(3);
 await pg.evaluate(()=>{location.hash='#proj'});await pg.waitForTimeout(600);await step(3);
 ok(await live()===0,'mic still live after leaving');ok(await osc()===0,'vocoder oscillators still running after leaving: '+await osc());
 console.log('vocoder:',errs.length,'errors');errs.forEach(e=>console.log(e));await b.close();process.exit(errs.length?1:0)})();
