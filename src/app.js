
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), TAU=Math.PI*2;
const fmt=(v,d=2)=>{let s=(+v).toFixed(d);if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');return s};
const gcd=(a,b)=>b?gcd(b,a%b):a;
const store={get(k,d){try{const v=localStorage.getItem('trilab.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('trilab.'+k,JSON.stringify(v))}catch(e){}}};
let LANG=store.get('lang','fa');
const L=o=>typeof o==='string'?o:o[LANG]??o.en;
const LVLS=[{fa:'دبیرستان',en:'High School'},{fa:'کارشناسی',en:'Undergraduate'},{fa:'تحصیلات تکمیلی',en:'Graduate'},{fa:'مرز دانش',en:'Frontier'}];
const LVC=['#3ddc97','#59a8ff','#ffc247','#ff5ecf'];
const I18N={
brand:{fa:'پدیدار',en:'TriLab 3D'},sub:{fa:'آزمایشگاه سه‌بعدی علوم — ریاضی · فیزیک · شیمی · نجوم',en:'Math · Physics · Chemistry · Astronomy — 3D & sonified'},
all:{fa:'همه',en:'All'},params:{fa:'پارامترهای آزمایش',en:'Experiment parameters'},scene:{fa:'صحنه، نور و کیفیت',en:'Scene, light & quality'},
music:{fa:'موسیقی و نت‌ها',en:'Music & notes'},reset:{fa:'بازنشانی',en:'Reset'},rand:{fa:'تصادفی',en:'Random'},png:{fa:'PNG',en:'PNG'},
loading:{fa:'در حال آماده‌سازی آزمایشگاه…',en:'Preparing the laboratory…'},
errT:{fa:'موتور سه‌بعدی بارگذاری نشد',en:'3D engine failed to load'},
errB:{fa:'اتصال اینترنت یا WebGL را بررسی کنید؛ فهرست و توضیحات آزمایش‌ها همچنان در دسترس است.',en:'Check your connection or WebGL support; experiment list and notes remain available.'},
retry:{fa:'تلاش دوباره',en:'Retry'},
hintTouch:{fa:'<b>یک انگشت</b> چرخش · <b>دو انگشت</b> زوم · <b>لمس</b> برهم‌کنش',en:'<b>One finger</b> orbit · <b>Pinch</b> zoom · <b>Tap</b> interact'},
hint:{fa:'<b>درگ</b> چرخش · <b>اسکرول</b> زوم · <b>کلیک</b> برهم‌کنش · کلیدهای <b>A–K</b> نت‌ها · <b>Space</b> کنش اصلی',en:'<b>Drag</b> orbit · <b>Scroll</b> zoom · <b>Click</b> interact · Keys <b>A–K</b> notes · <b>Space</b> main action'},
foot:{fa:'از دبیرستان تا مرز دانش — هر رویداد علمی یک <b>نت</b> می‌نوازد. کلیدها: <b>M</b> صدا، <b>L</b> زبان، <b>R</b> بازنشانی',en:'From high school to the frontier — every scientific event plays a <b>note</b>. Keys: <b>M</b> sound, <b>L</b> language, <b>R</b> reset'},
sndOn:{fa:'صدا روشن',en:'Sound on'},sndOff:{fa:'صدا خاموش',en:'Muted'},
tabMath:{fa:'ریاضی',en:'Math'},tabPhys:{fa:'فیزیک',en:'Physics'},tabChem:{fa:'شیمی',en:'Chemistry'},tabAstro:{fa:'نجوم',en:'Astronomy'},
bloom:{fa:'درخشش (Bloom)',en:'Bloom glow'},light:{fa:'شدت نور',en:'Light intensity'},dust:{fa:'ذرات محیط',en:'Ambient particles'},
orbit:{fa:'چرخش خودکار دوربین',en:'Auto-orbit camera'},orbitSpd:{fa:'سرعت چرخش',en:'Orbit speed'},grid:{fa:'شبکه‌ی راهنما',en:'Reference grid'},
quality:{fa:'کیفیت رندر',en:'Render quality'},tint:{fa:'رنگ نور لبه',en:'Rim light tint'},pad:{fa:'پد موسیقی محیط',en:'Ambient music pad'},
vol:{fa:'بلندی صدا',en:'Volume'},scale:{fa:'گام موسیقی',en:'Musical scale'},
lowMotion:{fa:'حرکت کم (بدون چرخش و ذرات)',en:'Reduced motion (no spin, no particles)'},adapt:{fa:'کاهش خودکار کیفیت در دستگاه کند',en:'Auto-lower quality on slow devices'},
aPause:{fa:'توقف یا ادامه‌ی شبیه‌سازی',en:'Pause or resume simulation'},aStep:{fa:'یک گام جلو',en:'Step forward one frame'},aChart:{fa:'نمایش یا پنهان‌کردن نمودار',en:'Show or hide chart'},aCsv:{fa:'خروجی CSV نمودار',en:'Export chart as CSV'},aSearch:{fa:'جست‌وجوی آزمایش',en:'Search experiments'},aCanvas:{fa:'صحنه‌ی سه‌بعدی؛ با کلیدهای جهت بچرخانید و با + و − زوم کنید',en:'3D scene; arrow keys rotate, + and - zoom'},
errInit:{fa:'این آزمایش روی این دستگاه بارگذاری نشد.',en:'This experiment could not load on this device.'},errCtx:{fa:'گرافیک دستگاه قطع شد؛ در حال بازیابی…',en:'The graphics context was lost; recovering…'},autoLow:{fa:'کیفیت برای روانی کاهش یافت',en:'Quality lowered to keep it smooth'},
pres:{fa:'حالت کلاس',en:'Class mode'},aPres:{fa:'حالت کلاس و پروژکتور: فونت درشت، بی‌صدا، بدون حواس‌پرتی',en:'Class / projector mode: larger text, silent, no distractions'},aLink:{fa:'کپی لینک این حالت',en:'Copy link to this exact state'},aFs:{fa:'تمام‌صفحه',en:'Fullscreen'},linkCopied:{fa:'لینک این حالت کپی شد',en:'Link to this state copied'},
qHi:{fa:'بالا',en:'High'},qMd:{fa:'متوسط',en:'Medium'},qLo:{fa:'سبک',en:'Light'},
};
const t=k=>L(I18N[k]);
const PR=(k,fa,en,min,max,st,def,rb=false)=>({k,type:'range',label:{fa,en},min,max,st,def,rb});
const PST=(k,fa,en,min,max,def,rb=true)=>({k,type:'step',label:{fa,en},min,max,def,rb});
const PL=(k,fa,en,opts,def,rb=false)=>({k,type:'select',label:{fa,en},opts,def,rb});
const PT=(k,fa,en,def,rb=false)=>({k,type:'toggle',label:{fa,en},def,rb});
const PB=(k,fa,en,act,pri=false)=>({k,type:'btn',label:{fa,en},act,pri});

/* ---------- audio ---------- */
const SCALES={penta:[0,2,4,7,9,12,14,16],major:[0,2,4,5,7,9,11,12],minor:[0,2,3,5,7,8,10,12],hijaz:[0,1,4,5,7,8,10,12]};
const AU={ctx:null,master:null,send:null,padG:null,padF:null,padOsc:[],muted:store.get('muted',false),vol:store.get('vol',.8),scale:store.get('scale','penta'),padOn:store.get('pad',true),
ensure(){if(this.ctx)return true;try{const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C();
 const comp=this.ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.connect(this.ctx.destination);
 this.master=this.ctx.createGain();this.master.gain.value=this.muted?0:this.vol;this.master.connect(comp);
 const dl=this.ctx.createDelay(1);dl.delayTime.value=.29;const fb=this.ctx.createGain();fb.gain.value=.33;const lp=this.ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1700;
 this.send=this.ctx.createGain();this.send.gain.value=.22;this.send.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(lp);lp.connect(this.master);
 return true}catch(e){return false}},
unlock(){if(!this.ensure())return;if(this.ctx.state==='suspended')this.ctx.resume();if(this.padOn&&!this.padG)this.padStart();},
setMuted(m){this.muted=m;store.set('muted',m);if(this.ctx)this.master.gain.linearRampToValueAtTime(m?0:this.vol,this.ctx.currentTime+.15);},
setVol(v){this.vol=v;store.set('vol',v);if(this.ctx&&!this.muted)this.master.gain.linearRampToValueAtTime(v,this.ctx.currentTime+.1);},
freq(deg){const sc=SCALES[this.scale],o=Math.floor(deg/sc.length),s=sc[((deg%sc.length)+sc.length)%sc.length]+12*o;return 220*Math.pow(2,s/12)},
nameOf(f){const m=Math.round(69+12*Math.log2(f/440)),N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];return N[((m%12)+12)%12]+(Math.floor(m/12)-1)},
noteF(f,{dur=1.1,vol=.35,type='triangle',pan=0,at=0}={}){if(!this.ctx||this.muted)return this.nameOf(f);const c=this.ctx,t0=c.currentTime+at;
 const g=c.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
 const o=c.createOscillator();o.type=type;o.frequency.value=f;const o2=c.createOscillator();o2.type='sine';o2.frequency.value=f/2;
 const g2=c.createGain();g2.gain.value=.4;o2.connect(g2);g2.connect(g);o.connect(g);
 let out=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(pan,-1,1);g.connect(p);out=p;}
 out.connect(this.master);out.connect(this.send);o.start(t0);o2.start(t0);o.stop(t0+dur+.1);o2.stop(t0+dur+.1);return this.nameOf(f)},
note(deg,opts){return this.noteF(this.freq(deg),opts)},
chord(degs,gap=.075,opts={}){degs.forEach((d,i)=>this.note(d,{...opts,at:i*gap}))},
boom(f=64,dur=1.6,vol=.6){if(!this.ctx||this.muted)return;const c=this.ctx,t0=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*.45,t0+dur);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(this.master);o.start(t0);o.stop(t0+dur+.1);
 const n=c.createBufferSource(),buf=c.createBuffer(1,c.sampleRate*.4,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);n.buffer=buf;const ng=c.createGain();ng.gain.value=vol*.4;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;n.connect(lp);lp.connect(ng);ng.connect(this.master);n.start(t0)},
padStart(){if(!this.ctx||this.padG)return;const c=this.ctx;this.padF=c.createBiquadFilter();this.padF.type='lowpass';this.padF.frequency.value=300;this.padF.Q.value=.8;this.padG=c.createGain();this.padG.gain.value=0;this.padG.gain.linearRampToValueAtTime(.05,c.currentTime+2);this.padF.connect(this.padG);this.padG.connect(this.master);
 [[110,'sine',1],[164.8,'sine',.7],[220,'triangle',.22]].forEach(([f,ty,v])=>{const o=c.createOscillator();o.type=ty;o.frequency.value=f;o.detune.value=rnd(-6,6);const g=c.createGain();g.gain.value=v;o.connect(g);g.connect(this.padF);o.start();this.padOsc.push(o)})},
padStop(){if(!this.padG)return;const c=this.ctx;this.padG.gain.linearRampToValueAtTime(0,c.currentTime+.6);const osc=this.padOsc,pg=this.padG;setTimeout(()=>{osc.forEach(o=>{try{o.stop()}catch(e){}});pg.disconnect()},800);this.padOsc=[];this.padG=null;},
setPad(on){this.padOn=on;store.set('pad',on);if(on){this.unlock();this.padStart()}else this.padStop();},
cutoff(e){if(this.padF)this.padF.frequency.value=220+e*900}
};

/* ---------- experiment registry ---------- */
const SUBJ={math:{fa:'ریاضی',en:'Math',c:'#b06bff',c2:'#ff5ecf'},phys:{fa:'فیزیک',en:'Physics',c:'#38c8ff',c2:'#6b8cff'},chem:{fa:'شیمی',en:'Chemistry',c:'#3fe0a0',c2:'#c8f542'},astro:{fa:'نجوم',en:'Astronomy',c:'#ffb454',c2:'#ff7a59'}};
const EXPS=[];
const PALS={aurora:['#312e81','#b06bff','#38c8ff','#3fe0a0'],sunset:['#3b0f3f','#ff5ecf','#ffc247','#fff3d6'],ocean:['#0a1a4f','#1f7dff','#38c8ff','#e8f6ff']};

/* ================= MATH ================= */
EXPS.push({id:'wave',subj:'math',lvl:0,glow:.3,floorY:-3.4,cam:{p:[13,10,13],t:[0,0,0]},
name:{fa:'دریای توابع',en:'Sea of Functions'},tag:{fa:'سطح z = f(x,y) با موج و باران نت',en:'Surface z = f(x,y) with ripples & note-rain'},
desc:{fa:'نمودار سه‌بعدی تابع دومتغیره را ببینید: دامنه و بسامد را تغییر دهید و با کلیک روی سطح، موج موضعی و نت متناسب با ارتفاع بسازید. «باران نت‌ها» موج‌های تصادفی را به موسیقی تبدیل می‌کند.',en:'See a two-variable function in 3D: change amplitude and frequencies, click the surface to launch a local ripple and a note pitched by height. "Note rain" turns random ripples into music.'},
formula:'z = A·sin(ω<sub>x</sub>x + t)·cos(ω<sub>y</sub>y + 0.8t) + Σ ripples',
icon:'M2 12c2.5-5 5-5 7.5 0s5 5 7.5 0 5-5 5 0M2 18c2.5-5 5-5 7.5 0s5 5 7.5 0',
params:[PR('amp','دامنه A','Amplitude A',.2,2.6,.05,1.2),PR('fx','بسامد x','Frequency ωx',.2,2,.05,.7),PR('fy','بسامد y','Frequency ωy',.2,2,.05,.7),PR('spd','سرعت زمان','Time speed',0,3,.05,1),
PL('pal','پالت رنگ','Color palette',[['aurora','شفق','Aurora'],['sunset','غروب','Sunset'],['ocean','اقیانوس','Ocean']],'aurora'),
PT('wire','نمای سیمی','Wireframe',false),PT('rain','باران نت‌ها','Note rain',false),PB('go','موج در مرکز','Ripple at center','primary',true)],
init(S,C){const T=C.T,N=96,g=new T.PlaneGeometry(22,22,N,N);g.rotateX(-Math.PI/2);const n=g.attributes.position.count;
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));
 S.geo=g;S.base=g.attributes.position.array.slice();S.ripples=[];S.t=0;S.lastRain=0;S.N=N;
 S.mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.42,side:T.DoubleSide});
 S.mesh=new T.Mesh(g,S.mat);C.g.add(S.mesh);
 S.wire=new T.Mesh(g,new T.MeshBasicMaterial({wireframe:true,color:SUBJ.math.c2,transparent:true,opacity:.14}));S.wire.visible=S.p.wire;S.wire.position.y=.02;C.g.add(S.wire);
 S.stops=PALS[S.p.pal].map(c=>new T.Color(c));},
hcol(S,tt,out){const st=S.stops,k=clamp(tt,0,.999)*(st.length-1),i=Math.floor(k);out.lerpColors(st[i],st[i+1],k-i);return out},
update(S,dt,t,C){S.t+=dt*S.p.spd;const p=S.p,pos=S.geo.attributes.position,col=S.geo.attributes.color,base=S.base,ph=S.t;
 S.ripples=S.ripples.filter(r=>S.t-r.t0<2.4);
 if(p.rain&&S.t-S.lastRain>.62){S.lastRain=S.t;const r={x:rnd(-9,9),z:rnd(-9,9),t0:S.t,amp:rnd(.8,1.6)};S.ripples.push(r);C.api.note(Math.floor(rnd(0,8)),{fa:'باران موج',en:'Wave rain'},{vol:.16,dur:1.4});}
 let mx=0;for(let i=0;i<pos.count;i++){const x=base[i*3],z=base[i*3+2];let y=p.amp*Math.sin(p.fx*x+ph)*Math.cos(p.fy*z+ph*.8);
  for(const r of S.ripples){const d=Math.hypot(x-r.x,z-r.z),a=S.t-r.t0;y+=r.amp*Math.sin(6*d-10*a)*Math.exp(-d*.55-a*1.9);}
  pos.array[i*3+1]=y;if(Math.abs(y)>mx)mx=Math.abs(y);const cc=this.hcol(S,(y/p.amp+1)/2,this._tmp||(this._tmp=new C.T.Color()));col.array[i*3]=cc.r;col.array[i*3+1]=cc.g;col.array[i*3+2]=cc.b;}
 pos.needsUpdate=true;col.needsUpdate=true;S.geo.computeVertexNormals();S.mx=mx;},
onParam(S,k,v,C){if(k==='wire')S.wire.visible=v;if(k==='pal')S.stops=PALS[v].map(c=>new C.T.Color(c));},
pick(S,h,C){const y=h.point.y;S.ripples.push({x:h.point.x,z:h.point.z,t0:S.t,amp:1.7});
 const deg=clamp(Math.round((y/S.p.amp+1)*3.5),0,7);C.api.note(deg,{fa:'قله‌ی موج',en:'Wave crest'});C.api.burst(h.point,SUBJ.math.c,26);},
primary(S,C){S.ripples.push({x:0,z:0,t0:S.t,amp:2});C.api.chord([0,2,4],{fa:'موج مرکزی',en:'Center ripple'});C.api.burst(new C.T.Vector3(0,S.mx||1,0),SUBJ.math.c2,40);},
read(S){return[[{fa:'زمان t',en:'Time t'},fmt(S.t,1)],[{fa:'بیشینه |z|',en:'Max |z|'},fmt(S.mx||0,2)],[{fa:'موج‌های فعال',en:'Active ripples'},S.ripples.length],[{fa:'رئوس',en:'Vertices'},fmt(S.geo.attributes.position.count,0)]]},
energy(S){return .25+.35*Math.abs(Math.sin(S.t))}});

EXPS.push({id:'knot',subj:'math',lvl:1,floorY:-5,cam:{p:[0,7,15],t:[0,0,0]},
name:{fa:'گره‌ی چنبره‌ای',en:'Torus Knot'},tag:{fa:'توپولوژی: گره T(p,q) و مؤلفه‌ها',en:'Topology: T(p,q) knots & components'},
desc:{fa:'خم را p بار دور محور تقارن و q بار دور سوراخ چنبره بپیچید. اگر gcd(p,q)>1 به‌جای گره، «پیوند» چندمؤلفه‌ای می‌سازید. رنگین‌کمان روی لوله، پارامتر خم را نشان می‌دهد.',en:'Wind the curve p times around the axis and q times through the hole. When gcd(p,q)>1 you get a multi-component link instead of a knot. The rainbow along the tube shows the curve parameter.'},
formula:'(x,y,z) = ((2+cos qφ)·cos pφ, sin qφ, (2+cos qφ)·sin pφ)',
icon:'M12 3c5 0 9 3 9 7s-4 6-9 6-9-2-9-6 4-7 9-7zM3 10c3 3 15 3 18 0M8 16c0 3 8 3 8 0',
params:[PST('p','پیچش p','Winding p',1,9,2),PST('q','پیچش q','Winding q',1,9,3),PR('tube','ضخامت لوله','Tube radius',.12,.7,.02,.3,true),
PL('seg','تراکم مش','Mesh density',[['160','کم','Low'],['320','متوسط','Medium'],['520','زیاد','High']],'320',true),
PR('hue','چرخش فام','Hue shift',0,1,.01,0),PR('spd','سرعت چرخش','Spin speed',0,2,.05,.5),PT('wire','نمای سیمی','Wireframe',false),
PB('go','ضربان و آکورد','Pulse & chord','primary',true)],
init(S,C){const T=C.T,p=S.p,g=gcd(p.p,p.q),P=p.p/g,Q=p.q/g;S.mesh=new T.Group();S.wire=new T.Group();S.geos=[];S.verts=0;
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.6,roughness:.25}),wm=new T.MeshBasicMaterial({wireframe:true,color:'#ffffff',transparent:true,opacity:.1});
 for(let j=0;j<g;j++){const pts=[];for(let i=0;i<240;i++){const f=i/240*TAU,ph=Q*f+TAU*j/g,r=2+Math.cos(ph);pts.push(new T.Vector3(r*Math.cos(P*f)*1.6,1.15*Math.sin(ph)*1.6,r*Math.sin(P*f)*1.6));}
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),Math.max(120,Math.round(+p.seg/Math.sqrt(g))),p.tube,14,true);
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3));S.geos.push(geo);S.verts+=geo.attributes.position.count;
  S.mesh.add(new T.Mesh(geo,mat));S.wire.add(new T.Mesh(geo,wm));}
 S.wire.visible=p.wire;C.g.add(S.mesh,S.wire);S.pulse=0;this.recolor(S,C);},
recolor(S,C){const c=new C.T.Color(),g=S.geos.length;S.geos.forEach((geo,j)=>{const n=geo.attributes.position.count,a=geo.attributes.color.array;for(let i=0;i<n;i++){c.setHSL((j/g+i/n/g+S.p.hue)%1,.7,.58);a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;}geo.attributes.color.needsUpdate=true;});},
update(S,dt,t,C){S.mesh.rotation.y+=dt*.5*S.p.spd;S.wire.rotation.y=S.mesh.rotation.y;S.pulse*=Math.pow(.03,dt);const s=1+S.pulse*.14;S.mesh.scale.setScalar(s);S.wire.scale.setScalar(s);},
onParam(S,k,v,C){if(k==='hue')this.recolor(S,C);if(k==='wire')S.wire.visible=v;},
pick(S,h,C){S.pulse=1;C.api.chord([S.p.p-1,S.p.q-1,(S.p.p+S.p.q)%8],{fa:'آکورد گره',en:'Knot chord'},{gap:.08});C.api.burst(h.point,SUBJ.math.c,34);},
primary(S,C){this.pick(S,{point:new C.T.Vector3(0,2,0)},C)},
read(S){const g=gcd(S.p.p,S.p.q);return[['p , q',S.p.p+' , '+S.p.q],[{fa:'مؤلفه‌ها',en:'Components'},g],[{fa:'نوع',en:'Type'},g===1?L({fa:'گره',en:'Knot'}):L({fa:'پیوند',en:'Link'})],[{fa:'رئوس',en:'Vertices'},fmt(S.verts,0)]]},
energy(S){return .3+S.pulse*.5}});

EXPS.push({id:'lorenz',subj:'math',lvl:2,floorY:-6.4,cam:{p:[15,9,15],t:[0,0,0]},
name:{fa:'جاذب لورنتس',en:'Lorenz Attractor'},tag:{fa:'آشوب و اثر پروانه‌ای',en:'Chaos & the butterfly effect'},
desc:{fa:'سه معادله‌ی ساده‌ی لورنتس، رفتاری آشوبناک می‌سازند. دوقلوی آشوب با اختلاف اولیه‌ی 0.0001 شروع می‌کند؛ ببینید چطور دو مسیر از هم جدا می‌شوند. هر پرش بین بال‌ها یک نت می‌نوازد.',en:'Three simple Lorenz equations produce chaos. The chaos twin starts 0.0001 apart — watch the paths diverge. Every wing-to-wing jump plays a note.'},
formula:'ẋ = σ(y−x) , ẏ = x(ρ−z)−y , ż = xy−βz',
icon:'M12 12c-6-8-11 2-5 5s7-8 5-5zm0 0c6-8 11 2 5 5s-7-8-5-5zM12 12v9',
params:[PR('sig','σ سیگما','σ sigma',2,20,.5,10),PR('rho','ρ رو','ρ rho',5,50,.5,28),PR('beta','β بتا','β beta',.5,5,.05,2.67),
PR('spd','سرعت شبیه‌سازی','Simulation speed',.2,3,.05,1),PR('trail','دنباله','Trail length',500,6000,100,3500),
PT('twin','دوقلوی آشوب','Chaos twin',true),PB('go','اختلال پروانه‌ای','Butterfly kick','primary',true)],
init(S,C){const T=C.T;S.st=[1,1,20];S.st2=[1.0001,1,20];S.flips=0;S.lastSgn=1;S.lastNote=0;S.t=0;S.MAX=6000;
 const mk=(c1,c2)=>{const g=new T.BufferGeometry(),pos=new Float32Array(S.MAX*3),col=new Float32Array(S.MAX*3),a=new T.Color(c1),b=new T.Color(c2),cc=new T.Color();
  for(let i=0;i<S.MAX;i++){pos[i*3]=1/6;pos[i*3+1]=(20-25)/6;pos[i*3+2]=1/6;cc.lerpColors(a,b,i/S.MAX);col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b;}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
  const ln=new T.Line(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.95}));C.g.add(ln);return ln};
 S.ln=mk('#2b1a55',SUBJ.math.c2);S.ln2=mk('#4d3a10','#ffc247');S.ln2.visible=S.p.twin;
 S.head=new T.Mesh(C.api.geo.sph,new T.MeshStandardMaterial({color:SUBJ.math.c2,emissive:SUBJ.math.c2,emissiveIntensity:2.4,roughness:.3}));S.head.scale.setScalar(.22);C.g.add(S.head);
 S.head2=S.head.clone();S.head2.material=new T.MeshStandardMaterial({color:'#ffc247',emissive:'#ffc247',emissiveIntensity:2,roughness:.3});S.head2.scale.setScalar(.16);S.head2.visible=S.p.twin;C.g.add(S.head2);
 S.light=new T.PointLight(SUBJ.math.c,26,26,2);C.g.add(S.light);},
w2s(s){return[s[0]/6,(s[2]-25)/6,s[1]/6]},
step(st,h,p){const f=(x,y,z)=>[p.sig*(y-x),x*(p.rho-z)-y,x*y-p.beta*z];const[a,b,c]=f(st[0],st[1],st[2]);const m=[st[0]+h/2*a,st[1]+h/2*b,st[2]+h/2*c];const[a2,b2,c2]=f(m[0],m[1],m[2]);st[0]+=h*a2;st[1]+=h*b2;st[2]+=h*c2;},
push(S,ln,st){const arr=ln.geometry.attributes.position.array;arr.copyWithin(0,3);const[x,y,z]=this.w2s(st),n=S.MAX*3;arr[n-3]=x;arr[n-2]=y;arr[n-1]=z;ln.geometry.attributes.position.needsUpdate=true;},
update(S,dt,t,C){const p=S.p,n=dt?Math.max(1,Math.round(6*p.spd)):0;S.t+=dt;
 for(let i=0;i<n;i++){this.step(S.st,.005,p);this.step(S.st2,.005,p);}
 this.push(S,S.ln,S.st);this.push(S,S.ln2,S.st2);
 const tr=Math.round(p.trail);S.ln.geometry.setDrawRange(S.MAX-tr,tr);S.ln2.geometry.setDrawRange(S.MAX-tr,tr);
 const[a,b,c]=this.w2s(S.st);S.head.position.set(a,b,c);S.light.position.set(a,b,c);const[a2,b2,c2]=this.w2s(S.st2);S.head2.position.set(a2,b2,c2);
 const sg=Math.sign(S.st[0])||1;if(sg!==S.lastSgn){S.lastSgn=sg;S.flips++;if(S.t-S.lastNote>.15){S.lastNote=S.t;C.api.note(clamp(Math.round(S.st[2]/6),0,7),{fa:'پرش بین بال‌ها',en:'Wing jump'},{vol:.26});}}},
onParam(S,k,v,C){if(k==='twin'){S.ln2.visible=v;S.head2.visible=v;}},
kick(S,C){S.st[0]+=rnd(-.6,.6);S.st[1]+=rnd(-.6,.6);C.api.note(7,{fa:'اختلال پروانه‌ای',en:'Butterfly kick'});C.api.burst(S.head.position,SUBJ.math.c2,30);},
pick(S,h,C){this.kick(S,C)},primary(S,C){this.kick(S,C)},
read(S){return[['x , y , z',S.st.map(v=>fmt(v,1)).join(' , ')],[{fa:'پرش‌های بال',en:'Wing flips'},S.flips],[{fa:'جدایی دوقلو',en:'Twin divergence'},fmt(Math.abs(S.st[0]-S.st2[0]),3)],[{fa:'زمان',en:'Time'},fmt(S.t,1)+' s']]},
energy(S){return clamp(Math.abs(S.st[0])/22,.1,.9)}});

EXPS.push({id:'calabi',subj:'math',lvl:3,floorY:-6,cam:{p:[10,8,12],t:[0,0,0]},
name:{fa:'خمینه‌ی کالابی–یائو',en:'Calabi–Yau Manifold'},tag:{fa:'هندسه‌ی ابعاد پنهان',en:'Geometry of hidden dimensions'},
desc:{fa:'خم z₁ⁿ+z₂ⁿ=1 برشی دوبعدی از خمینه‌ی فرمای درجه‌ی n است و آن خمینه برای n از 3 به بالا کالابی–یائو است: با n=3 خود همین خم (یک چنبره)، با n=5 خمینه‌ی شش‌بعدی آشنا در نظریه‌ی ریسمان که اینجا فقط برشی از آن را می‌بینید. n=2 کالابی–یائو نیست. n را تغییر دهید و زاویه‌ی تصویر α را بچرخانید.',en:'The curve z₁ⁿ+z₂ⁿ=1 is a two-dimensional slice of the degree-n Fermat manifold, which is Calabi–Yau for n of 3 and above: for n=3 it is this curve itself (a torus); for n=5 it is the six-dimensional space familiar from string theory, of which you see only a slice. n=2 is not Calabi–Yau. Change n and rotate the projection angle α.'},
formula:'z₁ⁿ + z₂ⁿ = 1 ,  (x,y,z) = (Re z₁, Re z₂, Im z₁·cosα + Im z₂·sinα)',
icon:'M12 3l8 5v8l-8 5-8-5V8l8-5zM12 3v18M4 8l16 8M20 8L4 16',
params:[PST('n','توان n','Power n',2,7,4),PR('alpha','زاویه‌ی تصویر α','Projection α',0,1.57,.01,.6),PR('expl','شکوفایی برگ‌ها','Petal explode',0,2,.05,0),
PL('res','تراکم هر برگ','Patch resolution',[['16','کم','Low'],['26','متوسط','Medium'],['36','زیاد','High']],'26',true),
PR('spd','سرعت چرخش','Spin speed',0,1.5,.05,.25),PB('go','درخشش برگ‌ها','Bloom petals','primary',true)],
init(S,C){const T=C.T,n=S.p.n,res=+S.p.res;S.patches=[];S.rot=new T.Group();C.g.add(S.rot);S.flash=[];
 const cpow=(re,im,e)=>{const r=Math.hypot(re,im),ph=Math.atan2(im,re),rr=Math.pow(r,e);return[rr*Math.cos(ph*e),rr*Math.sin(ph*e)]};
 for(let k1=0;k1<n;k1++)for(let k2=0;k2<n;k2++){const nv=(res+1)*(res+1),base=new Float32Array(nv*4),pos=new Float32Array(nv*3),idx=[];
  let cx=0,cy=0,cz=0;
  for(let iu=0;iu<=res;iu++)for(let iv=0;iv<=res;iv++){const u=iu/res*Math.PI/2,v=-1.05+iv/res*2.1,j=iu*(res+1)+iv;
   const cr=Math.cos(u)*Math.cosh(v),ci=-Math.sin(u)*Math.sinh(v),sr=Math.sin(u)*Math.cosh(v),si=Math.cos(u)*Math.sinh(v);
   let[a,b]=cpow(cr,ci,2/n),[c,d]=cpow(sr,si,2/n);
   const A1=TAU*k1/n,A2=TAU*k2/n;
   const re1=a*Math.cos(A1)-b*Math.sin(A1),im1=a*Math.sin(A1)+b*Math.cos(A1);
   const re2=c*Math.cos(A2)-d*Math.sin(A2),im2=c*Math.sin(A2)+d*Math.cos(A2);
   base[j*4]=re1;base[j*4+1]=im1;base[j*4+2]=re2;base[j*4+3]=im2;cx+=re1;cy+=re2;cz+=im1+im2;}
  for(let iu=0;iu<res;iu++)for(let iv=0;iv<res;iv++){const a=iu*(res+1)+iv,b=a+res+1;idx.push(a,b,a+1,b,b+1,a+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);
  const col=new T.Color().setHSL(((k1*n+k2)/(n*n)*.8+.52)%1,.72,.6);
  const mat=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.14,metalness:.42,roughness:.32,side:T.DoubleSide});
  const mesh=new T.Mesh(g,mat);const dir=new T.Vector3(cx,cy,cz).normalize();
  mesh.userData.patch={k1,k2,dir,base,mat};S.patches.push(mesh);S.rot.add(mesh);}
 this.project(S,C);},
project(S,C){const ca=Math.cos(S.p.alpha),sa=Math.sin(S.p.alpha);
 for(const m of S.patches){const{base}=m.userData.patch,arr=m.geometry.attributes.position.array;
  for(let j=0;j<base.length/4;j++){arr[j*3]=base[j*4]*3;arr[j*3+1]=base[j*4+2]*3;arr[j*3+2]=(base[j*4+1]*ca+base[j*4+3]*sa)*3;}
  m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals();}},
update(S,dt,t,C){if(S.dirty){S.dirty=false;this.project(S,C);}S.rot.rotation.y+=dt*.3*S.p.spd;
 for(const m of S.patches){const d=m.userData.patch.dir,e=S.p.expl*1.5;m.position.set(d.x*e,d.y*e,d.z*e);}
 S.flash=S.flash.filter(f=>{f.mat.emissiveIntensity=.14+f.v;f.v*=Math.pow(.02,dt);return f.v>.01});},
onParam(S,k,v,C){if(k==='alpha')S.dirty=true;},
pick(S,h,C){const ud=h.object.userData.patch;if(!ud)return;S.flash.push({mat:ud.mat,v:1.2});
 C.api.note((ud.k1*S.p.n+ud.k2)%8,{fa:`برگ (${ud.k1},${ud.k2})`,en:`Petal (${ud.k1},${ud.k2})`});C.api.burst(h.point,'#'+ud.mat.color.getHexString(),24);},
primary(S,C){S.patches.forEach((m,i)=>{if(i%3===0)S.flash.push({mat:m.userData.patch.mat,v:1})});C.api.chord([0,3,7],{fa:'درخشش کالابی–یائو',en:'Calabi–Yau bloom'},{gap:.09});},
read(S){return[['n',S.p.n],[{fa:'برگ‌ها',en:'Patches'},S.p.n*S.p.n],[{fa:'رئوس',en:'Vertices'},fmt(S.patches.length*S.patches[0].geometry.attributes.position.count,0)],['α',fmt(S.p.alpha*180/Math.PI,0)+'°']]},
energy(S){return .3}});

/* ================= PHYSICS ================= */
const Y0=.28;
/* constant acceleration: -g vertically, w horizontally; distances from the launch point */
const flight=(g,w,vx,vy)=>{const T=2*vy/g,at=t=>[vx*t+w*t*t/2,Math.max(0,vy*t-g*t*t/2)];return{T,R:at(T)[0],H:vy*vy/(2*g),pts:Array.from({length:81},(_,i)=>at(T*i/80))}};
EXPS.push({id:'proj',subj:'phys',lvl:0,floorY:0,cam:{p:[-4,10,25],t:[5,2,0]},
name:{fa:'پرتابه و هدف',en:'Projectile & Target'},tag:{fa:'سهمی، برد و جاذبه‌ی سیاره‌ها',en:'Parabolas, range & planetary gravity'},
desc:{fa:'زاویه و تندی دهانه را تنظیم کنید، جاذبه را بین زمین، ماه، مریخ و مشتری عوض کنید و هدف را بزنید! مسیر پیش‌بینی با همان انتگرال‌گیری رسم می‌شود که گلوله طی می‌کند — حتی با باد.',en:'Set the launch angle and speed, switch gravity between Earth, Moon, Mars and Jupiter, and hit the target! The predicted path uses the same integration the ball follows — wind included.'},
formula:'R = v₀²·sin(2θ)/g ,  H = v₀²·sin²θ/(2g)',
icon:'M3 20c4-14 12-14 18-8M17 9l4 3-5 1M3 20h18',
params:[PR('ang','زاویه‌ی شلیک θ','Launch angle θ',15,80,1,45),PR('v0','تندی اولیه v₀','Initial speed v₀',4,16,.2,11),
PL('grav','جاذبه','Gravity',[['9.81','زمین 9.81','Earth 9.81'],['1.62','ماه 1.62','Moon 1.62'],['3.71','مریخ 3.71','Mars 3.71'],['24.79','مشتری 24.8','Jupiter 24.8']],'9.81'),
PR('wind','باد (شتاب افقی)','Wind (horiz. accel)',-4,4,.2,0),PT('pred','مسیر پیش‌بینی','Predicted path',true),PT('trail','دنباله‌ی گلوله','Ball trail',true),
PB('go','شلیک!','Fire!','primary',true),PB('tgt','هدف تازه','New target','retarget')],
init(S,C){const T=C.T;S.hits=0;S.shots=0;S.lastR=0;S.lastT=0;S.flash=0;
 S.cannon=new T.Group();S.cannon.position.set(-12,Y0,0);C.g.add(S.cannon);
 S.barrel=new T.Mesh(C.api.geo.cyl,new T.MeshStandardMaterial({color:'#2a3560',metalness:.7,roughness:.3}));S.barrel.scale.set(.3,2.2,.3);S.cannon.add(S.barrel);
 const base=new T.Mesh(C.api.geo.sph,new T.MeshStandardMaterial({color:SUBJ.phys.c,metalness:.5,roughness:.35,emissive:SUBJ.phys.c,emissiveIntensity:.25}));base.scale.setScalar(.62);S.cannon.add(base);
 S.ball=new T.Mesh(C.api.geo.sph,new T.MeshStandardMaterial({color:'#ffc247',emissive:'#ffc247',emissiveIntensity:1.6,roughness:.3}));S.ball.scale.setScalar(.28);S.ball.visible=false;C.g.add(S.ball);
 S.ring=new T.Mesh(new T.TorusGeometry(1.3,.13,10,40),new T.MeshStandardMaterial({color:SUBJ.phys.c2,emissive:SUBJ.phys.c2,emissiveIntensity:1,roughness:.4}));S.ring.rotation.x=Math.PI/2;C.g.add(S.ring);
 S.bull=new T.Mesh(new T.CircleGeometry(.55,24),new T.MeshBasicMaterial({color:'#ffc247',transparent:true,opacity:.8}));S.bull.rotation.x=-Math.PI/2;C.g.add(S.bull);
 const tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(new Float32Array(300*3),3));
 S.trail=new T.Line(tg,new T.LineBasicMaterial({color:'#ffc247',transparent:true,opacity:.7}));S.trail.visible=S.p.trail;C.g.add(S.trail);
 S.pred=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:SUBJ.phys.c,dashSize:.4,gapSize:.25,transparent:true,opacity:.55}));C.g.add(S.pred);
 S.flight=null;this.retarget(S,C,true);this.predict(S,C);},
/* launch and landing are at the same height (Y0), so R = v²·sin2θ/g holds without wind */
shot(S){const a=S.p.ang*Math.PI/180;return flight(+S.p.grav,S.p.wind,S.p.v0*Math.cos(a),S.p.v0*Math.sin(a))},
predict(S,C){const T=C.T,f=this.shot(S);S.pR=f.R;S.pH=f.H;S.pT=f.T;S.pred.geometry.dispose();
 S.pred.geometry=new T.BufferGeometry().setFromPoints(f.pts.map(([x,y])=>new T.Vector3(x-12,y+Y0,0)));S.pred.computeLineDistances();S.pred.visible=S.p.pred;},
retarget(S,C,silent){S.tx=rnd(4,20);S.ring.position.set(S.tx,.1,0);S.bull.position.set(S.tx,.06,0);if(!silent)C.api.note(5,{fa:'هدف تازه',en:'New target'});},
launch(S,C){const a=S.p.ang*Math.PI/180,pos=[-12,Y0];S.flight={x:pos[0],y:pos[1],vx:S.p.v0*Math.cos(a),vy:S.p.v0*Math.sin(a),b:0,t:0,on:true};S.shots++;
 const arr=S.trail.geometry.attributes.position.array;for(let i=0;i<300;i++){arr[i*3]=pos[0];arr[i*3+1]=pos[1];arr[i*3+2]=0}S.trail.geometry.attributes.position.needsUpdate=true;
 S.ball.visible=true;C.api.noteF(160+S.p.v0*18,{fa:'شلیک',en:'Launch'},{dur:.35,vol:.3,type:'sawtooth'});C.api.burst(new C.T.Vector3(pos[0],pos[1],0),SUBJ.phys.c,20);},
update(S,dt,t,C){const a=S.p.ang*Math.PI/180;S.barrel.rotation.z=a-Math.PI/2;S.barrel.position.set(Math.cos(a)*1.1,Math.sin(a)*1.1,0);
 S.flash*=Math.pow(.02,dt);S.ring.material.emissiveIntensity=1+S.flash*5;S.ring.scale.setScalar(1+S.flash*.25);
 const f=S.flight;if(!f||!f.on)return;const g=+S.p.grav,w=S.p.wind,n=3,h=dt/n;
 for(let i=0;i<n;i++){const px=f.x,py=f.y,pvx=f.vx,pvy=f.vy;f.x+=pvx*h+w*h*h/2;f.y+=pvy*h-g*h*h/2;f.vx+=w*h;f.vy-=g*h;f.t+=h;
  if(f.y<=Y0&&f.vy<0){const u=(pvy+Math.sqrt(pvy*pvy+2*g*(py-Y0)))/g; /* exact landing instant inside this step */
   f.x=px+pvx*u+w*u*u/2;f.y=Y0;f.vx=pvx+w*u;f.vy=pvy-g*u;f.t+=u-h;if(!f.b){S.lastR=f.x+12;S.lastT=f.t}const hit=Math.abs(f.x-S.tx)<1.35&&f.b===0;
   if(hit){S.hits++;S.flash=1;C.api.chord([0,2,4,7],{fa:'اصابت به هدف!',en:'Target hit!'},{vol:.4});C.api.burst(new C.T.Vector3(f.x,.4,0),'#ffc247',80);this.retarget(S,C,true);}
   else{C.api.note(0,{fa:'فرود',en:'Landing'},{vol:.22,dur:.5});C.api.burst(new C.T.Vector3(f.x,.3,0),'#5f6f9f',16);}
   f.b++;f.vy*=-.42;f.vx*=.7;
   if(f.b>2||Math.hypot(f.vx,f.vy)<1.2){f.on=false;}}}
 S.ball.position.set(f.x,f.y,0);const arr=S.trail.geometry.attributes.position.array;arr.copyWithin(0,3);arr[897]=f.x;arr[898]=f.y;arr[899]=0;S.trail.geometry.attributes.position.needsUpdate=true;},
onParam(S,k,v,C){if(['ang','v0','grav','wind','pred'].includes(k))this.predict(S,C);if(k==='trail')S.trail.visible=v;},
pick(S,h,C){this.launch(S,C)},primary(S,C){this.launch(S,C)},
act(S,a,C){if(a==='retarget')this.retarget(S,C)},
chart(S){return{x:'x (m)',y:'y (m)',y0:0,lines:[{name:{fa:'مسیر بی‌برخورد',en:'Flight path'},color:'#38c8ff',pts:this.shot(S).pts}]}},
read(S){return[[{fa:'برد پیش‌بینی',en:'Predicted range'},fmt(S.pR,1)+' m'],[{fa:'اوج / زمان',en:'Apex / time'},fmt(S.pH,1)+' m / '+fmt(S.pT,1)+' s'],[{fa:'اصابت / شلیک',en:'Hits / shots'},S.hits+' / '+S.shots],[{fa:'آخرین برد',en:'Last range'},fmt(S.lastR,1)+' m']]},
energy(S){return S.flight&&S.flight.on?.65:.2}});

EXPS.push({id:'pend',subj:'phys',lvl:1,floorY:-2.8,cam:{p:[0,4.5,16],t:[0,2.2,0]},
name:{fa:'پاندول دوتایی',en:'Double Pendulum'},tag:{fa:'حرکت آشوبناک و حساسیت به شرایط اولیه',en:'Chaotic motion & sensitive dependence'},
desc:{fa:'دو میله، دو وزنه، و رفتاری که پیش‌بینی‌ناپذیر است. دوقلوی آشوب را روشن کنید: اختلاف اولیه تنها 0.001 رادیان است، اما مسیرها به‌سرعت جدا می‌شوند. با کلیک وزنه‌ها ضربه بزنید.',en:'Two rods, two bobs, unpredictable motion. Enable the chaos twin: it starts just 0.001 rad apart, yet the paths quickly diverge. Click a bob to kick it.'},
formula:'θ̈₁, θ̈₂ = f(θ, θ̇, m, l, g) — RK4',
icon:'M12 3v6m0 0l5 7m-5-7l-5 7M12 3h.01M17 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
params:[PR('m1','جرم m₁','Mass m₁',.5,3,.1,1),PR('m2','جرم m₂','Mass m₂',.5,3,.1,1),PR('l1','طول l₁','Length l₁',1,3,.1,2),PR('l2','طول l₂','Length l₂',1,3,.1,2),
PR('g','جاذبه g','Gravity g',1,20,.5,9.81),PR('damp','میرایی','Damping',0,.2,.01,0),PR('spd','سرعت زمان','Time speed',.2,2.5,.05,1),
PT('twin','دوقلوی آشوب','Chaos twin',false),PR('trail','دنباله','Trail length',100,900,50,500),PB('go','ضربه به وزنه','Kick the bob','primary',true)],
init(S,C){const T=C.T;S.th=[2,0,2.4,0];S.th2=[2.001,0,2.4,0];S.t=0;S.lastNote=0;S.lastSgn=1;
 const mk=(ghost)=>{const grp=new T.Group(),op=ghost?.32:1;
  const rodM=new T.MeshStandardMaterial({color:'#8fa3d9',metalness:.6,roughness:.35,transparent:ghost,opacity:op});
  const r1=new T.Mesh(C.api.geo.cyl,rodM),r2=new T.Mesh(C.api.geo.cyl,rodM);r1.scale.set(.07,1,.07);r2.scale.set(.07,1,.07);
  const bM1=new T.MeshStandardMaterial({color:ghost?'#ffc247':SUBJ.phys.c,emissive:ghost?'#ffc247':SUBJ.phys.c,emissiveIntensity:.7,roughness:.3,transparent:ghost,opacity:op});
  const bM2=new T.MeshStandardMaterial({color:ghost?'#ff9a62':SUBJ.phys.c2,emissive:ghost?'#ff9a62':SUBJ.phys.c2,emissiveIntensity:.9,roughness:.3,transparent:ghost,opacity:op});
  const b1=new T.Mesh(C.api.geo.sph,bM1),b2=new T.Mesh(C.api.geo.sph,bM2);
  grp.add(r1,r2,b1,b2);C.g.add(grp);return{grp,r1,r2,b1,b2}};
 S.A=mk(false);S.B=mk(true);S.B.grp.visible=S.p.twin;
 const piv=new T.Mesh(new T.TorusGeometry(.32,.07,8,24),new T.MeshStandardMaterial({color:'#ffc247',emissive:'#ffc247',emissiveIntensity:.8,metalness:.5,roughness:.3}));piv.position.set(0,5.5,0);C.g.add(piv);
 const mkTrail=(c1,c2)=>{const MAX=900,g=new T.BufferGeometry(),pos=new Float32Array(MAX*3),col=new Float32Array(MAX*3),a=new T.Color(c1),b=new T.Color(c2),cc=new T.Color();
  for(let i=0;i<MAX;i++){pos[i*3]=0;pos[i*3+1]=1.5;cc.lerpColors(a,b,i/MAX);col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
  const ln=new T.Line(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.85}));C.g.add(ln);return ln};
 S.tr=mkTrail('#123a5f',SUBJ.phys.c);S.tr2=mkTrail('#4d3a10','#ffc247');S.tr2.visible=S.p.twin;S.MAX=900;
 S.E0=this.energyOf(S.th,S.p);S.E=S.E0;},
deriv(s,p){const[t1,w1,t2,w2]=s,d=t1-t2,{m1,m2,l1,l2,g}=p,den=2*m1+m2-m2*Math.cos(2*d);
 const a1=(-g*(2*m1+m2)*Math.sin(t1)-m2*g*Math.sin(t1-2*t2)-2*Math.sin(d)*m2*(w2*w2*l2+w1*w1*l1*Math.cos(d)))/(l1*den);
 const a2=(2*Math.sin(d)*(w1*w1*l1*(m1+m2)+g*(m1+m2)*Math.cos(t1)+w2*w2*l2*m2*Math.cos(d)))/(l2*den);return[w1,a1,w2,a2]},
rk4(s,h,p){const k1=this.deriv(s,p),k2=this.deriv(s.map((v,i)=>v+h/2*k1[i]),p),k3=this.deriv(s.map((v,i)=>v+h/2*k2[i]),p),k4=this.deriv(s.map((v,i)=>v+h*k3[i]),p);
 return s.map((v,i)=>v+h/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]))},
energyOf(s,p){const[t1,w1,t2,w2]=s,{m1,m2,l1,l2,g}=p;
 const T=.5*m1*l1*l1*w1*w1+.5*m2*(l1*l1*w1*w1+l2*l2*w2*w2+2*l1*l2*w1*w2*Math.cos(t1-t2));
 return T-(m1+m2)*g*l1*Math.cos(t1)-m2*g*l2*Math.cos(t2)},
pose(S,A,th,C){const T=C.T,p=S.p,x1=p.l1*Math.sin(th[0]),y1=5.5-p.l1*Math.cos(th[0]),x2=x1+p.l2*Math.sin(th[2]),y2=y1-p.l2*Math.cos(th[2]);
 const up=new T.Vector3(0,1,0),set=(rod,ax,ay,bx,by)=>{const d=new T.Vector3(bx-ax,by-ay,0),len=d.length();rod.position.set((ax+bx)/2,(ay+by)/2,0);rod.scale.set(.07,len,.07);rod.quaternion.setFromUnitVectors(up,d.normalize())};
 set(A.r1,0,5.5,x1,y1);set(A.r2,x1,y1,x2,y2);
 A.b1.position.set(x1,y1,0);A.b1.scale.setScalar(.24*Math.cbrt(p.m1)+.12);A.b2.position.set(x2,y2,0);A.b2.scale.setScalar(.24*Math.cbrt(p.m2)+.12);return[x2,y2]},
update(S,dt,t,C){const p=S.p,n=dt?clamp(Math.round(dt/.004*p.spd),1,40):0;S.t+=dt;
 for(let i=0;i<n;i++){S.th=this.rk4(S.th,.004,p);S.th2=this.rk4(S.th2,.004,p);if(p.damp>0){S.th[1]*=1-p.damp*.004;S.th[3]*=1-p.damp*.004;S.th2[1]*=1-p.damp*.004;S.th2[3]*=1-p.damp*.004;}}
 const[x2,y2]=this.pose(S,S.A,S.th,C),[x2b,y2b]=this.pose(S,S.B,S.th2,C);
 const push=(ln,x,y)=>{const arr=ln.geometry.attributes.position.array;arr.copyWithin(0,3);arr[S.MAX*3-3]=x;arr[S.MAX*3-2]=y;arr[S.MAX*3-1]=0;ln.geometry.attributes.position.needsUpdate=true};
 push(S.tr,x2,y2);push(S.tr2,x2b,y2b);const tr=Math.round(p.trail);S.tr.geometry.setDrawRange(S.MAX-tr,tr);S.tr2.geometry.setDrawRange(S.MAX-tr,tr);
 const sg=Math.sign(S.th[1])||1;if(sg!==S.lastSgn){S.lastSgn=sg;if(S.t-S.lastNote>.12){S.lastNote=S.t;C.api.note(clamp(Math.round(Math.abs(S.th[2])*2.2),0,7),{fa:'نقطه‌ی بازگشت',en:'Turning point'},{vol:.2,dur:.6});}}
 S.E=this.energyOf(S.th,p);},
onParam(S,k,v,C){if(k==='twin'){S.B.grp.visible=v;S.tr2.visible=v;}if(['m1','m2','l1','l2','g'].includes(k))S.E0=this.energyOf(S.th,S.p);},
kick(S,C){S.th[3]+=rnd(2,4)*(Math.random()<.5?-1:1);S.th2[3]=S.th[3];S.E0=this.energyOf(S.th,S.p);
 C.api.note(6,{fa:'ضربه',en:'Kick'});C.api.burst(S.A.b2.position,SUBJ.phys.c2,30);},
pick(S,h,C){this.kick(S,C)},primary(S,C){this.kick(S,C)},
read(S){const d=Math.abs(S.E0)>1e-6?(S.E-S.E0)/Math.abs(S.E0)*100:0;
 return[['θ₁ , θ₂',fmt(S.th[0]*180/Math.PI,0)+'° , '+fmt(S.th[2]*180/Math.PI,0)+'°'],[{fa:'رانش انرژی',en:'Energy drift'},fmt(d,3)+' %'],[{fa:'جدایی دوقلو',en:'Twin separation'},fmt(Math.abs(S.th[0]-S.th2[0]),3)+' rad'],[{fa:'زمان',en:'Time'},fmt(S.t,1)+' s']]},
energy(S){return clamp(Math.abs(S.th[1])/8,.1,.9)}});

EXPS.push({id:'galaxy',subj:'phys',lvl:2,floorY:-7,cam:{p:[0,17,21],t:[0,0,0]},
name:{fa:'کهکشان مارپیچی',en:'Spiral Galaxy'},tag:{fa:'گرانش نرم‌شده و بازوهای مارپیچ',en:'Softened gravity & spiral arms'},
desc:{fa:'صدها ستاره در میدان گرانشی هسته‌ی کهکشان با انتگرال‌گیر symplectic Euler (kick–drift) حرکت می‌کنند. چرخش دیفرانسیلی، بذرهای اولیه را به بازوهای مارپیچ می‌پیچد. رنگ هر ستاره با تندی آن تغییر می‌کند.',en:'Hundreds of stars orbit a galactic core under softened gravity, integrated with symplectic Euler (kick–drift). Differential rotation winds the seeds into spiral arms. Each star\'s color tracks its speed.'},
formula:'a = −G·M·r / (r² + ε²)^1.5 — symplectic Euler (core gravity only)',
icon:'M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12 12c-7-1-9-6-8-9M12 12c7 1 9 6 8 9M12 12c1-7 6-9 9-8M12 12c-1 7-6 9-9 8',
tools:{vc:(M,r,e)=>Math.sqrt(M*r*r/Math.pow(r*r+e*e,1.5))},
params:[PR('count','شمار ستارگان','Star count',100,600,20,350,true),PR('M','جرم هسته M','Core mass M',1500,9000,100,4500),
PR('spd','سرعت زمان','Time speed',.2,3,.05,1),PR('trail','دنباله‌ی ستارگان','Star trails',0,20,2,10,true),PR('soft','نرم‌شدگی ε','Softening ε',.2,1.5,.05,.5),
PB('go','بذر کهکشان تازه','Reseed galaxy','primary',true)],
init(S,C){const T=C.T,N=Math.round(S.p.count);S.N=N;S.t=0;S.lastNote=0;S.frame=0;
 S.pos=new Float32Array(N*3);S.vel=new Float32Array(N*3);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(S.pos,3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(N*3),3));
 S.pts=new T.Points(g,new T.PointsMaterial({size:.16,vertexColors:true,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false,sizeAttenuation:true}));C.g.add(S.pts);
 S.core=new T.Mesh(C.api.geo.sph,new T.MeshStandardMaterial({color:'#ffc247',emissive:'#ffc247',emissiveIntensity:2.6,roughness:.4}));S.core.scale.setScalar(.65);C.g.add(S.core);
 S.light=new T.PointLight('#ffcf7a',60,60,2);C.g.add(S.light);
 S.L=Math.round(S.p.trail);if(S.L>0){S.hist=new Float32Array(N*S.L*3);
  const tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(new Float32Array(N*Math.max(1,S.L-1)*2*3),3));
  const tc=new Float32Array(N*Math.max(1,S.L-1)*2*3),c1=new T.Color('#173a66'),c2=new T.Color(SUBJ.phys.c),cc=new T.Color();
  for(let b=0;b<N;b++)for(let j=0;j<S.L-1;j++){cc.lerpColors(c1,c2,j/(S.L-1));for(const q of[j,j+1]){const o=(b*(S.L-1)+j)*6+(q===j?0:3);tc[o]=cc.r;tc[o+1]=cc.g;tc[o+2]=cc.b;}}
  tg.setAttribute('color',new T.BufferAttribute(tc,3));
  S.trails=new T.LineSegments(tg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));C.g.add(S.trails);}
 this.seed(S,C);},
seed(S,C){const N=S.N;for(let i=0;i<N;i++){const r=2.5+Math.pow(Math.random(),.7)*11.5,arm=Math.floor(rnd(0,2)),ang=arm*Math.PI+r*.3+rnd(-.4,.4);
  const x=r*Math.cos(ang),z=r*Math.sin(ang),y=rnd(-.5,.5);S.pos[i*3]=x;S.pos[i*3+1]=y;S.pos[i*3+2]=z;
  const v=Math.sqrt(S.p.M/r)*rnd(.9,1.06);S.vel[i*3]=-Math.sin(ang)*v;S.vel[i*3+1]=rnd(-.4,.4);S.vel[i*3+2]=Math.cos(ang)*v;}
 if(S.hist)for(let b=0;b<N;b++)for(let j=0;j<S.L;j++){const o=(b*S.L+j)*3;S.hist[o]=S.pos[b*3];S.hist[o+1]=S.pos[b*3+1];S.hist[o+2]=S.pos[b*3+2];}
 S.t=0;C.api.chord([0,4,7],{fa:'کهکشان تازه',en:'New galaxy'},{vol:.25});},
update(S,dt,t,C){const p=S.p,N=S.N,M=p.M,e2=p.soft*p.soft,h=dt*p.spd/2;S.t+=dt*p.spd;S.frame++;
 for(let sub=0;sub<2;sub++){for(let i=0;i<N;i++){const o=i*3;let x=S.pos[o],y=S.pos[o+1],z=S.pos[o+2];
  let d2=x*x+y*y+z*z+e2,inv=M/(d2*Math.sqrt(d2));
  S.vel[o]-=x*inv*h;S.vel[o+1]-=y*inv*h;S.vel[o+2]-=z*inv*h;
  S.pos[o]+=S.vel[o]*h;S.pos[o+1]+=S.vel[o+1]*h;S.pos[o+2]+=S.vel[o+2]*h;}}
 const col=S.pts.geometry.attributes.color,cc=this._c||(this._c=new C.T.Color()),c1=this._c1||(this._c1=new C.T.Color('#6b8cff')),c2=this._c2||(this._c2=new C.T.Color('#ffc247'));
 let mv=0;for(let i=0;i<N;i++){const o=i*3,v=Math.hypot(S.vel[o],S.vel[o+1],S.vel[o+2]);mv+=v;cc.lerpColors(c1,c2,clamp((v-12)/26,0,1));col.array[o]=cc.r;col.array[o+1]=cc.g;col.array[o+2]=cc.b;}
 S.mv=mv/N;col.needsUpdate=true;S.pts.geometry.attributes.position.needsUpdate=true;
 S.core.scale.setScalar(.5+Math.sqrt(M)/130);
 if(S.hist&&S.frame%2===0){const L=S.L;for(let b=0;b<N;b++){const o=b*L*3;S.hist.copyWithin(o,o+3,o+L*3);const e=o+(L-1)*3;S.hist[e]=S.pos[b*3];S.hist[e+1]=S.pos[b*3+1];S.hist[e+2]=S.pos[b*3+2];}
  const ta=S.trails.geometry.attributes.position.array;for(let b=0;b<N;b++)for(let j=0;j<L-1;j++){const to=(b*(L-1)+j)*6,ho=(b*L+j)*3;
   ta[to]=S.hist[ho];ta[to+1]=S.hist[ho+1];ta[to+2]=S.hist[ho+2];ta[to+3]=S.hist[ho+3];ta[to+4]=S.hist[ho+4];ta[to+5]=S.hist[ho+5];}
  S.trails.geometry.attributes.position.needsUpdate=true;}
 if(S.t-S.lastNote>2.4){S.lastNote=S.t;const i=Math.floor(rnd(0,N)),v=Math.hypot(S.vel[i*3],S.vel[i*3+1],S.vel[i*3+2]);
  C.api.note(clamp(Math.round((v-10)/5),0,7),{fa:'تپش ستاره',en:'Star pulse'},{vol:.12,dur:1.6});}},
pick(S,h,C){let best=-1,bd=1e9;for(let i=0;i<S.N;i++){const o=i*3,d=(S.pos[o]-h.point.x)**2+(S.pos[o+1]-h.point.y)**2+(S.pos[o+2]-h.point.z)**2;if(d<bd){bd=d;best=i}}
 if(best>=0){const v=Math.hypot(S.vel[best*3],S.vel[best*3+1],S.vel[best*3+2]);C.api.note(clamp(Math.round((v-10)/5),0,7),{fa:'ستاره‌ی انتخابی',en:'Picked star'},{vol:.35});
  C.api.burst(new C.T.Vector3(S.pos[best*3],S.pos[best*3+1],S.pos[best*3+2]),'#ffc247',20);}},
primary(S,C){this.seed(S,C)},
read(S){return[[{fa:'ستارگان',en:'Stars'},S.N],[{fa:'میانگین تندی',en:'Mean speed'},fmt(S.mv||0,1)],[{fa:'زمان شبیه‌سازی',en:'Sim time'},fmt(S.t,1)+' s'],['M',fmt(S.p.M,0)]]},
energy(S){return clamp((S.mv||15)/40,.1,.8)}});

EXPS.push({id:'gw',subj:'phys',lvl:3,floorY:-4.2,cam:{p:[0,15,21],t:[0,-1,0]},
name:{fa:'امواج گرانشی',en:'Gravitational Waves'},tag:{fa:'ادغام سیاه‌چاله‌ها و جیرجیرک فضا-زمان',en:'Black-hole merger & spacetime chirp'},
desc:{fa:'دو سیاه‌چاله به گرد هم می‌چرخند، مدار تنگ‌تر می‌شود و بسامد موج بالا می‌رود — همان «جیرجیرک» لایگو. صدای جیرجیرک را می‌شنوید و موج‌ها را روی توری فضا-زمان می‌بینید؛ پس از ادغام، حلقه‌ی فرونشست و چرخه‌ی نو.',en:'Two black holes spiral together, the orbit tightens and the wave frequency rises — the LIGO "chirp". You hear the chirp and see ripples on the spacetime grid; after merger comes ringdown and a new cycle.'},
formula:'f(t) ∝ (t_c − t)^(−3/8) ,  f_gw = 2·f_orb',
icon:'M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0M12 12h.01',
/* leading-order (Peters) inspiral: a^4 falls linearly in time, from a0=8 to the merger separation 1.1 after `dur` seconds;
 tc(a,dur) is the time left to the (point-mass) coalescence, so f_gw ∝ (t_c − t)^(−3/8) holds exactly */
tools:{fgw:(M,a)=>Math.sqrt(M/Math.pow(a,3))/Math.PI*12,
 sep:tau=>Math.pow(Math.pow(1.1,4)+(4096-Math.pow(1.1,4))*(1-tau),.25),
 tc:(a,dur)=>dur*Math.pow(a,4)/(4096-Math.pow(1.1,4))},
params:[PR('M','جرم کل M','Total mass M',2000,9000,100,4500),PR('dur','زمان تا ادغام','Time to merger',8,60,1,24),
PR('amp','دامنه‌ی موج','Ripple amplitude',0,2,.05,1),PR('c','سرعت موج','Wave speed',2,8,.2,4.5),
PL('res','تراکم توری','Grid density',[['80','کم','Low'],['120','متوسط','Medium'],['160','زیاد','High']],'120',true),
PT('run','در حال اجرا','Running',true),PB('go','ادغام الآن!','Merge now!','primary',true),PB('rst','چرخه‌ی تازه','New cycle','restart')],
init(S,C){const T=C.T,res=+S.p.res;S.t=0;S.elapsed=0;S.ang=0;S.phase='inspiral';S.phT=0;S.cycles=0;S.a=8;S.acc=0;S.head=0;S.amp=0;S.fgw=this.tools.fgw(S.p.M,8);S.flash=0;S.chirp=null;
 const uni={uT:{value:0},uB1:{value:new T.Vector2(4,0)},uB2:{value:new T.Vector2(-4,0)},uM1:{value:1.5},uM2:{value:1.5},uAmp:{value:S.p.amp},uC:{value:S.p.c},uHead:{value:0},uH:{value:null},uN:{value:res/2},uCol1:{value:new T.Color('#123a8f')},uCol2:{value:new T.Color(SUBJ.phys.c)}};
 /* source history: one sample per 1/60 s of (cos 2φ, sin 2φ, strain amplitude); 1024 samples cover the slowest wave across the whole grid */
 S.hist=new Float32Array(1024*4);S.tex=new T.DataTexture(S.hist,1024,1,T.RGBAFormat,T.FloatType);S.tex.needsUpdate=true;uni.uH.value=S.tex;
 S.uni=uni;
 const mat=new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:`uniform vec2 uB1,uB2;uniform float uM1,uM2,uAmp,uC,uHead;uniform sampler2D uH;varying float vH;varying vec2 vUv;
 float well(vec2 p,vec2 b,float m){float d=length(p-b);return -m/(1.0+d*d*0.55);}
 vec4 past(float n){return texelFetch(uH,ivec2(int(mod(uHead-n+2048.0,1024.0)),0),0);}
 void main(){vUv=uv;vec3 pos=position;vec2 p=pos.xy;float h=well(p,uB1,uM1)+well(p,uB2,uM2);float r=length(p);
 float age=min(r/uC*60.0,1022.0);vec4 s=mix(past(floor(age)),past(floor(age)+1.0),fract(age));float th=atan(p.y,p.x);
 /* quadrupole wave: h ∝ A(t−r/c)·cos 2(θ−φ(t−r/c)) / r */
 h+=uAmp*14.0*s.z*(s.x*cos(2.0*th)+s.y*sin(2.0*th))/max(r,1.0)*smoothstep(1.5,4.0,r);
 pos.z+=h;vH=h;gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.0);}`,
 fragmentShader:`uniform vec3 uCol1,uCol2;uniform float uN;varying float vH;varying vec2 vUv;
 void main(){vec2 g=abs(fract(vUv*uN-0.5)-0.5)/fwidth(vUv*uN);float line=1.0-min(min(g.x,g.y),1.0);float glow=pow(line,1.5);
 float hc=clamp(vH*0.35+0.5,0.0,1.0);vec3 col=mix(uCol1,uCol2,hc);float edge=smoothstep(0.5,0.30,length(vUv-0.5));
 vec3 c=col*(0.22+glow*1.7)+col*max(-vH*0.14,0.0);gl_FragColor=vec4(c,(glow*0.95+0.05)*edge);}`});
 S.grid=new T.Mesh(new T.PlaneGeometry(44,44,res,res),mat);S.grid.rotation.x=-Math.PI/2;S.grid.position.y=-1.2;C.g.add(S.grid);
 const mkBH=(col)=>{const grp=new T.Group();const core=new T.Mesh(C.api.geo.sph,new T.MeshBasicMaterial({color:'#02030a'}));core.scale.setScalar(.5);
  const ring=new T.Mesh(new T.TorusGeometry(.85,.07,8,36),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:2.6,roughness:.4}));ring.rotation.x=Math.PI/2.3;
  const spr=new T.Sprite(new T.SpriteMaterial({map:C.api.tex.glow,color:col,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));spr.scale.setScalar(3.4);
  const li=new T.PointLight(col,40,26,2);grp.add(core,ring,spr,li);C.g.add(grp);return grp};
 S.bh1=mkBH(SUBJ.phys.c);S.bh2=mkBH('#ffc247');},
chirpOn(S){if(!AU.ctx||S.chirp)return;const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=60;g.gain.value=0;g.gain.linearRampToValueAtTime(.05,c.currentTime+.4);o.connect(g);g.connect(AU.master);o.start();S.chirp={o,g};},
chirpOff(S){if(!S.chirp)return;const c=AU.ctx,{o,g}=S.chirp;g.gain.linearRampToValueAtTime(0,c.currentTime+.1);setTimeout(()=>{try{o.stop()}catch(e){}},200);S.chirp=null;},
update(S,dt,t,C){const p=S.p;if(!p.run){return}S.uni.uAmp.value=p.amp;S.uni.uC.value=p.c;
 S.acc+=Math.min(dt,.25);while(S.acc>=1/60){S.acc-=1/60;this.tick(S,1/60,C);}
 S.tex.needsUpdate=true;S.uni.uHead.value=S.head;},
tick(S,h,C){const p=S.p,M=p.M,mScale=M/3000;S.t+=h;
 if(S.phase==='inspiral'){S.elapsed+=h;const tau=clamp(S.elapsed/p.dur,0,1);S.a=this.tools.sep(tau);
  const w=Math.sqrt(M/Math.pow(S.a,3));S.ang+=w*h;S.fgw=this.tools.fgw(M,S.a);
  S.amp=Math.pow(M/4500,2)/S.a; // strain ∝ μM/(a·r), equal masses
  const c1=Math.cos(S.ang)*S.a/2,s1=Math.sin(S.ang)*S.a/2;
  S.uni.uB1.value.set(c1,s1);S.uni.uB2.value.set(-c1,-s1);S.uni.uM1.value=1.5*mScale;S.uni.uM2.value=1.5*mScale;
  S.bh1.position.set(c1,-1,-s1);S.bh2.position.set(-c1,-1,s1);S.bh1.visible=S.bh2.visible=true;
  const sc=.35+mScale*.25;S.bh1.scale.setScalar(sc);S.bh2.scale.setScalar(sc);
  if(AU.ctx&&!AU.muted)this.chirpOn(S);
  /* audible pitch and loudness follow the model: pitch = 5·f_gw, gain ∝ 1/a */
  if(S.chirp){S.chirp.o.frequency.value=5*S.fgw;S.chirp.g.gain.setTargetAtTime(.02+.08*1.1/S.a,AU.ctx.currentTime,.05);}
  if(tau>=1){S.phase='merger';S.phT=0;this.chirpOff(S);AU.boom(70,2,.7);C.api.chord([0,4,7],{fa:'ادغام!',en:'Merger!'},{vol:.45});
   C.api.burst(new C.T.Vector3(0,-1,0),'#ffffff',110);C.api.burst(new C.T.Vector3(0,-1,0),'#ffc247',70);C.api.pulse(2.2);S.flash=1;
   if(AU.ctx&&!AU.muted){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=5*S.fgw;g.gain.setValueAtTime(.12,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+1.2);o.connect(g);g.connect(AU.master);o.start();o.stop(c.currentTime+1.3);}}}
 else{S.phT+=h;S.ang+=Math.sqrt(M/Math.pow(1.1,3))*h;S.amp*=Math.exp(-h/.4); // ringdown: damped oscillation at the last frequency
  if(S.phase==='merger'){S.flash*=Math.pow(.05,h);S.uni.uM1.value=3*mScale*(1+S.flash);S.uni.uB1.value.set(0,0);S.uni.uB2.value.set(999,999);
   S.bh2.visible=false;S.bh1.position.set(0,-1,0);S.bh1.scale.setScalar(.6+mScale*.3+S.flash*.6);
   if(S.phT>.6){S.phase='ringdown';S.phT=0;}}
  else{S.bh1.rotation.y+=h*2;
   if(S.phT>3.6){S.phase='inspiral';S.elapsed=0;S.cycles++;S.a=8;C.api.note(2,{fa:'چرخه‌ی تازه',en:'New cycle'},{vol:.22});}}}
 S.head=(S.head+1)%1024;S.hist.set([Math.cos(2*S.ang),Math.sin(2*S.ang),S.amp,0],S.head*4);},
onParam(S,k,v,C){if(k==='run'&&!v)this.chirpOff(S);S.uni.uAmp.value=S.p.amp;S.uni.uC.value=S.p.c},
pick(S,h,C){C.api.note(5,{fa:'نقطه‌ای روی تور',en:'A point on the grid'});C.api.burst(h.point,SUBJ.phys.c,24);},
primary(S,C){if(S.phase==='inspiral')S.elapsed=S.p.dur;},
act(S,a,C){if(a==='restart'){S.phase='inspiral';S.elapsed=0;S.a=8;S.cycles++;this.chirpOff(S);C.api.note(2,{fa:'چرخه‌ی تازه',en:'New cycle'});}},
dispose(S){this.chirpOff(S);S.tex.dispose()},
read(S){const ph={inspiral:{fa:'الهام (چیرپ)',en:'Inspiral (chirp)'},merger:{fa:'ادغام',en:'Merger'},ringdown:{fa:'فرونشست',en:'Ringdown'}}[S.phase];
 return[[{fa:'فاز',en:'Phase'},L(ph)],[{fa:'جدایی مداری',en:'Separation'},fmt(S.a,2)],[{fa:'بسامد موج',en:'f_gw'},fmt(S.fgw||0,0)+' a.u.'],[{fa:'چرخه‌ها',en:'Cycles'},S.cycles]]},
energy(S){return S.phase==='inspiral'?clamp(1-(S.a-1.1)/6.9,.1,1):.9}});

/* ================= CHEMISTRY ================= */
const ELS=[['H','هیدروژن','Hydrogen',1,1],['He','هلیم','Helium',2,4],['Li','لیتیم','Lithium',3,7],['C','کربن','Carbon',6,12],['N','نیتروژن','Nitrogen',7,14],['O','اکسیژن','Oxygen',8,16],['Ne','نئون','Neon',10,20],['Na','سدیم','Sodium',11,23]];
const wlColor=w=>{let r=0,g=0,b=0;if(w<380)return'#b18cff';if(w>780)return'#ff8f6b';
 if(w<440){r=-(w-440)/60;b=1}else if(w<490){g=(w-440)/50;b=1}else if(w<510){g=1;b=-(w-510)/20}else if(w<580){r=(w-510)/70;g=1}else if(w<645){r=1;g=-(w-645)/65}else{r=1}
 const c=v=>Math.round(255*Math.pow(clamp(v,0,1),.8));return'#'+[c(r),c(g),c(b)].map(v=>v.toString(16).padStart(2,'0')).join('')};

const BOHR={RY:91.18,E1:13.6}; // RY: nm (≈1/R∞ rounded), E1: eV; used by photon() and the lab reference table
EXPS.push({id:'bohr',subj:'chem',lvl:0,floorY:-5.6,cam:{p:[0,9,14],t:[0,0,0]},
name:{fa:'اتم بور',en:'Bohr Atom'},tag:{fa:'ترازهای انرژی و خطوط طیفی',en:'Energy levels & spectral lines'},
desc:{fa:'الکترون را برانگیزید: به تراز بالاتر می‌جهد و هنگام فروافتادن فوتون گسیل می‌کند. برای هیدروژن طول‌موج‌ها واقعی‌اند: با بردن الکترون به n=3 تا n=6 سری بالمر (656، 486، 434 و 410 نانومتر) را ببینید. برای عنصرهای دیگر، نمایش فقط کیفی است.',en:'Excite an electron: it jumps up, then cascades down emitting photons. For hydrogen the wavelengths are real: excite to n=3…6 to see the Balmer lines (656, 486, 434, 410 nm). Other elements are shown qualitatively.'},
formula:'Eₙ = −13.6/n² eV ,  1/λ = R(1/n_f² − 1/n_i²)',
icon:'M12 12m-1.5 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM19 5l1-1M4 20l1-1',
params:[PL('elem','عنصر','Element',ELS.map(e=>[e[0],e[1]+' '+e[0],e[2]+' '+e[0]]),'H',true),
PL('target','برانگیختن تا تراز','Excite up to',[['3','n = 3','n = 3'],['4','n = 4','n = 4'],['5','n = 5','n = 5'],['6','n = 6','n = 6']],'3'),
PR('spd','سرعت گردش','Orbit speed',.2,3,.05,1),PT('labels','برچسب‌ها','Labels',true),PT('orbits','نمایش مدارها','Show orbits',true),
PB('go','برانگیختن الکترون','Excite electron','primary',true)],
init(S,C){const T=C.T,el=ELS.find(e=>e[0]===S.p.elem);S.el=el;S.lastLam=0;S.lines=[];S.photons=[];S.t=0;
 const Z=el[3],A=el[4],rn=.3*Math.cbrt(A)*.55+.15;
 S.nuc=new T.Group();C.g.add(S.nuc);
 const pm=new T.MeshStandardMaterial({color:'#ffc247',emissive:'#ffc247',emissiveIntensity:.55,roughness:.4}),nm=new T.MeshStandardMaterial({color:'#8fa3d9',roughness:.45});
 for(let i=0;i<A;i++){const r=rn*Math.cbrt((i+.5)/A),y=1-2*(i+.5)/A,rad=Math.sqrt(Math.max(0,1-y*y)),th=i*2.39996;
  const m=new T.Mesh(C.api.geo.sph,i<Z?pm:nm);m.scale.setScalar(.17);m.position.set(r*rad*Math.cos(th),r*y,r*rad*Math.sin(th));S.nuc.add(m);}
 S.shells=[];S.electrons=[];let left=Z,n=1;
 const em=new T.MeshStandardMaterial({color:SUBJ.chem.c2,emissive:SUBJ.chem.c2,emissiveIntensity:2.2,roughness:.3});
 while(left>0){const cap=2*n*n,cnt=Math.min(cap,left);left-=cnt;
  const R=1.15+1.05*n,ring=new T.Mesh(new T.TorusGeometry(R,.02,6,80),new T.MeshBasicMaterial({color:SUBJ.chem.c,transparent:true,opacity:.35}));
  ring.rotation.x=Math.PI/2;ring.visible=S.p.orbits;C.g.add(ring);S.shells.push({n,R,ring});
  for(let i=0;i<cnt;i++){const m=new T.Mesh(C.api.geo.sph,em);m.scale.setScalar(.15);C.g.add(m);
   S.electrons.push({n,home:n,ang:i/cnt*TAU+n*.7,r:R,mesh:m,mode:'orbit',phT:0,nTo:n,nFrom:n});}
  n++;}
 if(S.p.elem==='H')for(;n<=6;n++){const R=1.15+1.05*n,ring=new T.Mesh(new T.TorusGeometry(R,.012,6,96),new T.MeshBasicMaterial({color:SUBJ.chem.c,transparent:true,opacity:.18}));ring.rotation.x=Math.PI/2;ring.visible=S.p.orbits;C.g.add(ring);S.shells.push({n,R,ring});}
 S.labels=[];const addLbl=(txt,x,y,z,s)=>{const sp=C.api.label(txt,'#eef1ff',s);sp.position.set(x,y,z);sp.visible=S.p.labels;C.g.add(sp);S.labels.push(sp)};
 addLbl(el[0],0,rn+1,0,1.1);S.shells.forEach(sh=>addLbl('n='+sh.n,sh.R+.55,.25,0,.5));},
Rn(n){return 1.15+1.05*n},
excite(S,C,e){const el=e||S.electrons.filter(x=>x.mode==='orbit').pop();if(!el||el.mode!=='orbit')return;
 el.mode='up';el.phT=0;el.nTo=Math.min(S.p.elem==='H'?+S.p.target:el.home+2,6);C.api.note(7,{fa:'برانگیختگی',en:'Excitation'},{dur:.4,vol:.3});},
photon(S,C,el,nf){const ni=el.n,inv=1/nf/nf-1/ni/ni,H=S.p.elem==='H',lam=H?BOHR.RY/inv:0,col=H?wlColor(lam):SUBJ.chem.c2;S.lastLam=lam;if(H)S.lines.push(lam);
 const spr=new C.T.Sprite(new C.T.SpriteMaterial({map:C.api.tex.glow,color:col,transparent:true,opacity:.95,blending:C.T.AdditiveBlending,depthWrite:false}));
 spr.position.copy(el.mesh.position);spr.scale.setScalar(.6);C.g.add(spr);
 const dir=el.mesh.position.clone().normalize().add(new C.T.Vector3(rnd(-.4,.4),rnd(.2,.8),rnd(-.4,.4))).normalize();
 S.photons.push({spr,dir,t:0});
 const tx=`${ni}→${nf}`+(H?` · ${fmt(lam,0)}nm`:'');
 C.api.note(clamp(Math.round(13.6*inv*.55),0,7),{fa:'گذار '+tx,en:'Transition '+tx},{vol:.34});
 C.api.burst(el.mesh.position,col,18);},
update(S,dt,t,C){S.t+=dt;const p=S.p;S.nuc.rotation.y+=dt*.3*p.spd;
 for(const el of S.electrons){const w=2.4/Math.pow(el.n,1.5)*p.spd;el.ang+=w*dt;
  if(el.mode==='up'){el.phT+=dt;const k=clamp(el.phT/.45,0,1);el.r=lerp(this.Rn(el.home),this.Rn(el.nTo),k*k*(3-2*k));
   if(k>=1){el.n=el.nTo;el.mode='hold';el.phT=0;}}
  else if(el.mode==='hold'){el.phT+=dt;if(el.phT>.3){el.mode='fall';el.phT=0;
   let nf=S.p.elem==='H'?(el.n>2?2:1):el.n-1;el.nFrom=el.n;el.nTo=Math.max(nf,el.home);this.photon(S,C,el,el.nTo);}}
  else if(el.mode==='fall'){el.phT+=dt;const k=clamp(el.phT/.4,0,1);el.r=lerp(this.Rn(el.nFrom),this.Rn(el.nTo),k);
   if(k>=1){el.n=el.nTo;el.r=this.Rn(el.n);if(el.n===el.home){el.mode='orbit'}else{el.mode='hold';el.phT=.15;}}}
  else el.r=this.Rn(el.n);
  el.mesh.position.set(Math.cos(el.ang)*el.r,0,Math.sin(el.ang)*el.r);}
 S.photons=S.photons.filter(ph=>{ph.t+=dt;ph.spr.position.addScaledVector(ph.dir,dt*6);ph.spr.scale.setScalar(.6+ph.t*4);ph.spr.material.opacity=Math.max(0,.95-ph.t*1.1);
  if(ph.t>.9){C.g.remove(ph.spr);ph.spr.material.dispose();return false}return true});},
onParam(S,k,v,C){if(k==='labels')S.labels.forEach(l=>l.visible=v);if(k==='orbits')S.shells.forEach(sh=>sh.ring.visible=v);},
pick(S,h,C){const e=S.electrons.find(x=>x.mesh===h.object);if(e)this.excite(S,C,e);else{C.api.chord([0,2,4],{fa:'هسته',en:'Nucleus'},{vol:.25});C.api.burst(new C.T.Vector3(0,0,0),'#ffc247',30);}},
primary(S,C){this.excite(S,C)},
read(S){const cfg=S.shells.map(sh=>S.electrons.filter(e=>e.home===sh.n).length).join(' · ');
 return[[{fa:'عنصر',en:'Element'},L({fa:S.el[1],en:S.el[2]})],[{fa:'آرایش لایه‌ها',en:'Shell config'},cfg],[{fa:'آخرین فوتون',en:'Last photon'},S.p.elem!=='H'?L({fa:'فقط برای H',en:'H only'}):S.lastLam?fmt(S.lastLam,0)+' nm':'—'],['Z , A',S.el[3]+' , '+S.el[4]]]},
energy(S){return .25+.45*(S.electrons.some(e=>e.mode!=='orbit')?1:0)},tools:{BOHR}});

const ELD={H:{c:'#f2f5ff',r:.3,n:7},C:{c:'#8f9bb8',r:.5,n:2},O:{c:'#ff5d73',r:.48,n:4},N:{c:'#59a8ff',r:.48,n:5},S:{c:'#ffc247',r:.6,n:3},F:{c:'#3ddc97',r:.45,n:6},B:{c:'#ff9ad5',r:.55,n:1}};
const MOLS={
h2o:{fa:'آب H₂O',en:'Water H₂O',ang:'104.5°',atoms:[['O',0,.2,0],['H',-.757,-.386,0],['H',.757,-.386,0]],bonds:[[0,1,1],[0,2,1]],lone:[[0,[.5,.85,.42]],[0,[-.5,.85,-.42]]]},
co2:{fa:'کربن دی‌اکسید CO₂',en:'Carbon dioxide CO₂',ang:'180°',atoms:[['C',0,0,0],['O',-1.16,0,0],['O',1.16,0,0]],bonds:[[0,1,2],[0,2,2]],lone:[]},
nh3:{fa:'آمونیاک NH₃',en:'Ammonia NH₃',ang:'107°',atoms:[['N',0,.42,0],['H',.938,.04,0],['H',-.469,.04,.812],['H',-.469,.04,-.812]],bonds:[[0,1,1],[0,2,1],[0,3,1]],lone:[[0,[0,1.15,0]]]},
ch4:{fa:'متان CH₄',en:'Methane CH₄',ang:'109.5°',atoms:[['C',0,0,0],['H',.63,.63,.63],['H',.63,-.63,-.63],['H',-.63,.63,-.63],['H',-.63,-.63,.63]],bonds:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],lone:[]},
bf3:{fa:'بور تری‌فلورید BF₃',en:'Boron trifluoride BF₃',ang:'120°',atoms:[['B',0,0,0],['F',1.3,0,0],['F',-.65,0,1.126],['F',-.65,0,-1.126]],bonds:[[0,1,1],[0,2,1],[0,3,1]],lone:[]},
sf6:{fa:'گوگرد هگزافلورید SF₆',en:'Sulfur hexafluoride SF₆',ang:'90°',atoms:[['S',0,0,0],['F',1.5,0,0],['F',-1.5,0,0],['F',0,1.5,0],['F',0,-1.5,0],['F',0,0,1.5],['F',0,0,-1.5]],bonds:[[0,1,1],[0,2,1],[0,3,1],[0,4,1],[0,5,1],[0,6,1]],lone:[]},
c6h6:{fa:'بنزن C₆H₆',en:'Benzene C₆H₆',ang:'120°',atoms:(()=>{const a=[];for(let i=0;i<6;i++){const t=i/6*TAU;a.push(['C',1.4*Math.cos(t),0,1.4*Math.sin(t)])}for(let i=0;i<6;i++){const t=i/6*TAU;a.push(['H',2.48*Math.cos(t),0,2.48*Math.sin(t)])}return a})(),
 bonds:(()=>{const b=[];for(let i=0;i<6;i++)b.push([i,(i+1)%6,i%2?1:2]);for(let i=0;i<6;i++)b.push([i,i+6,1]);return b})(),lone:[]}};

EXPS.push({id:'mol',subj:'chem',lvl:1,floorY:-3.6,cam:{p:[0,4,10],t:[0,0,0]},
name:{fa:'مولکول‌ساز VSEPR',en:'VSEPR Molecule Builder'},tag:{fa:'هندسه‌ی مولکول و جفت‌های ناپیوندی',en:'Molecular geometry & lone pairs'},
desc:{fa:'هفت مولکول با هندسه‌ی واقعی VSEPR: زاویه‌ی 104.5° آب در برابر 109.5° متان را ببینید، جفت‌های ناپیوندی را روشن کنید و با لرزش حرارتی، پیوندها را زنده کنید. هر عنصر نت خودش را دارد.',en:'Seven molecules with true VSEPR geometries: compare water\'s 104.5° with methane\'s 109.5°, toggle lone pairs, and bring bonds alive with thermal vibration. Every element has its own note.'},
formula:{fa:'AXₙEₘ → خطی، خمیده، هرمی، چهاروجهی، هشت‌وجهی',en:'AXₙEₘ → linear, bent, pyramidal, tetrahedral, octahedral'},
icon:'M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM10.5 7.5l-4 8M13.5 7.5l4 8M8 18h8',
params:[PL('mol','مولکول','Molecule',Object.entries(MOLS).map(([k,m])=>[k,m.fa,m.en]),'h2o',true),
PR('len','طول پیوند','Bond length',.7,1.6,.05,1),PR('atomScale','اندازه‌ی اتم‌ها','Atom size',.5,1.6,.05,1),
PR('vib','لرزش حرارتی','Thermal vibration',0,.35,.01,.08),PR('spd','سرعت چرخش','Spin speed',0,1.5,.05,.3),
PT('lone','جفت‌های ناپیوندی','Lone pairs',true),PT('labels','برچسب عنصر','Element labels',true),
PB('go','تکان حرارتی','Heat shake','primary',true)],
init(S,C){const T=C.T,m=MOLS[S.p.mol];S.m=m;S.kick=0;S.t=0;S.pulses=[];S.grp=new T.Group();C.g.add(S.grp);
 S.mats={};const mat=el=>S.mats[el]||(S.mats[el]=new T.MeshStandardMaterial({color:ELD[el].c,emissive:ELD[el].c,emissiveIntensity:.22,roughness:.32,metalness:.15}));
 S.atoms=m.atoms.map(([el,x,y,z],i)=>{const mesh=new T.Mesh(C.api.geo.sph,mat(el));mesh.userData.el=el;S.grp.add(mesh);
  const lbl=C.api.label(el,'#ffffff',.42);lbl.visible=S.p.labels;S.grp.add(lbl);
  return{el,base:new T.Vector3(x,y,z),mesh,lbl,dir:new T.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize(),ph:rnd(0,TAU),fr:rnd(5,9)}});
 S.bondMat=new T.MeshStandardMaterial({color:'#cdd8f5',roughness:.4,metalness:.3,transparent:true,opacity:.85});
 S.bonds=m.bonds.map(([a,b,o])=>{const arr=[];for(let q=0;q<(o===2?2:1);q++){const c=new T.Mesh(C.api.geo.cyl,S.bondMat);S.grp.add(c);arr.push(c)}return{a,b,o,cyls:arr}});
 S.lones=m.lone.map(([a,d])=>{const mesh=new T.Mesh(C.api.geo.sph,new T.MeshStandardMaterial({color:SUBJ.chem.c2,transparent:true,opacity:.22,roughness:.6}));
  mesh.scale.set(.22,.4,.22);mesh.userData={a,dir:new T.Vector3(...d).normalize()};mesh.visible=S.p.lone;S.grp.add(mesh);return mesh});},
update(S,dt,t,C){const T=C.T,p=S.p;S.t+=dt;S.kick*=Math.pow(.04,dt);const amp=(p.vib+S.kick*.3);
 S.grp.rotation.y+=dt*p.spd*.6;
 for(const a of S.atoms){const off=Math.sin(S.t*a.fr+a.ph)*amp;a.mesh.position.copy(a.base).multiplyScalar(p.len).addScaledVector(a.dir,off);
  const sc=ELD[a.el].r*p.atomScale*(1+(S.pulses.find(q=>q.m===a.mesh)?.v||0)*.3);a.mesh.scale.setScalar(sc);
  a.lbl.position.copy(a.mesh.position).add(new T.Vector3(0,sc+.35,0));}
 const up=new T.Vector3(0,1,0),dir=new T.Vector3(),perp=new T.Vector3();
 for(const b of S.bonds){const A=S.atoms[b.a].mesh.position,B=S.atoms[b.b].mesh.position;dir.subVectors(B,A);const len=dir.length();dir.normalize();
  perp.crossVectors(dir,up);if(perp.lengthSq()<.01)perp.set(1,0,0);perp.normalize();
  b.cyls.forEach((c,q)=>{const off=b.o===2?(q===0?.09:-.09):0;c.position.lerpVectors(A,B,.5).addScaledVector(perp,off);
   c.quaternion.setFromUnitVectors(up,dir);c.scale.set(b.o===2?.055:.075,len,b.o===2?.055:.075)});}
 for(const l of S.lones){const A=S.atoms[l.userData.a].mesh.position;l.position.copy(A).addScaledVector(l.userData.dir,.75*p.len);
  l.quaternion.setFromUnitVectors(up,l.userData.dir);}
 S.pulses=S.pulses.filter(q=>{q.v*=Math.pow(.02,dt);return q.v>.02});},
onParam(S,k,v,C){if(k==='labels')S.atoms.forEach(a=>a.lbl.visible=v);if(k==='lone')S.lones.forEach(l=>l.visible=v);},
pick(S,h,C){const el=h.object.userData.el;if(!el)return;S.pulses.push({m:h.object,v:1});
 C.api.note(ELD[el].n,{fa:'اتم '+el,en:'Atom '+el});C.api.burst(h.object.position,ELD[el].c,22);},
primary(S,C){S.kick=1;C.api.chord([0,2,4],{fa:'تکان حرارتی',en:'Heat shake'},{vol:.3});},
read(S){return[[{fa:'مولکول',en:'Molecule'},L({fa:S.m.fa,en:S.m.en})],[{fa:'زاویه‌ی پیوند',en:'Bond angle'},S.m.ang],[{fa:'اتم‌ها / پیوندها',en:'Atoms / bonds'},S.m.atoms.length+' / '+S.m.bonds.length],[{fa:'دمای مؤثر',en:'Effective T'},fmt((S.p.vib+S.kick*.3)*1500,0)+' K']]},
energy(S){return clamp(.2+(S.p.vib+S.kick)*2,.1,.9)}});

const CRYS={
nacl:{fa:'نمک طعام NaCl',en:'Rock salt NaCl',coord:'6 : 6',sp:[['Na','#ffc247',2],['Cl','#3fe0a0',5]],th:.52,
 gen(n){const s=[];for(let i=0;i<=2*n;i++)for(let j=0;j<=2*n;j++)for(let k=0;k<=2*n;k++)s.push({x:i/2-n/2,y:j/2-n/2,z:k/2-n/2,sp:(i+j+k)%2});return s}},
cscl:{fa:'سزیم کلرید CsCl',en:'Cesium chloride CsCl',coord:'8 : 8',sp:[['Cs','#ff9a62',1],['Cl','#3fe0a0',5]],th:.88,
 gen(n){const s=[];for(let i=0;i<=n;i++)for(let j=0;j<=n;j++)for(let k=0;k<=n;k++)s.push({x:i-n/2,y:j-n/2,z:k-n/2,sp:0});
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++)s.push({x:i+.5-n/2,y:j+.5-n/2,z:k+.5-n/2,sp:1});return s}},
diamond:{fa:'الماس C',en:'Diamond C',coord:'4',sp:[['C','#9fd8ff',3]],th:.45,
 gen(n){const B=[[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0]],s=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++)for(const b of B){
  s.push({x:i+b[0]-n/2+.25,y:j+b[1]-n/2+.25,z:k+b[2]-n/2+.25,sp:0});s.push({x:i+b[0]+.5-n/2,y:j+b[1]+.5-n/2,z:k+b[2]+.5-n/2,sp:0})}return s}},
fcc:{fa:'مس FCC',en:'Copper FCC',coord:'12',sp:[['Cu','#ff9a62',4]],th:.72,
 gen(n){const B=[[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0]],s=[];for(let i=0;i<=n;i++)for(let j=0;j<=n;j++)for(let k=0;k<=n;k++)for(const b of B){
  const x=i+b[0],y=j+b[1],z=k+b[2];if(x<=n&&y<=n&&z<=n)s.push({x:x-n/2,y:y-n/2,z:z-n/2,sp:0})}return s}}};

EXPS.push({id:'crystal',subj:'chem',lvl:2,floorY:-5,cam:{p:[9,8,12],t:[0,0,0]},
name:{fa:'شبکه‌ی بلوری',en:'Crystal Lattice'},tag:{fa:'سلول واحد، عدد کوئوردیناسیون و پیوند',en:'Unit cells, coordination & bonding'},
desc:{fa:'چهار شبکه‌ی کلاسیک را از سلول‌های واحد بسازید: NaCl، CsCl، الماس و مس FCC. شمار سلول‌ها را زیاد کنید، شبکه را بشکافید و روی اتم‌ها کلیک کنید تا نت عنصر را بشنوید. عدد کوئوردیناسیون هر ساختار متفاوت است.',en:'Build four classic lattices from unit cells: NaCl, CsCl, diamond and FCC copper. Grow the cell count, explode the lattice, and click atoms to hear each element\'s note. Coordination numbers differ per structure.'},
formula:{fa:'NaCl 6:6 · CsCl 8:8 · الماس 4 · FCC 12',en:'NaCl 6:6 · CsCl 8:8 · Diamond 4 · FCC 12'},
icon:'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5',
params:[PL('type','ساختار بلور','Crystal structure',Object.entries(CRYS).map(([k,c])=>[k,c.fa,c.en]),'nacl',true),
PST('cells','سلول در هر راستا','Cells per axis',1,3,2),PR('spacing','ثابت شبکه a','Lattice constant a',1.6,3,.05,2.2),
PR('radius','شعاع اتم‌ها','Atom radius',.5,1.4,.05,1),PR('expl','شکافت شبکه','Explode lattice',0,1.5,.05,0),
PT('bonds','نمایش پیوندها','Show bonds',true),PB('go','موج شکافت','Explode pulse','primary',true)],
init(S,C){const T=C.T,ty=CRYS[S.p.type];S.ty=ty;S.sites=ty.gen(Math.round(S.p.cells));S.explPulse=0;S.t=0;
 const th=ty.th*1.03;S.pairs=[];const N=S.sites.length;
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=S.sites[i],b=S.sites[j],d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);if(d<th)S.pairs.push([i,j]);}
 S.inst=[];ty.sp.forEach(([sym,col,deg],si)=>{const list=S.sites.map((s,i)=>({...s,idx:i})).filter(s=>s.sp===si);
  const m=new T.InstancedMesh(C.api.geo.sph,new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.18,roughness:.35,metalness:.25}),Math.max(1,list.length));
  m.userData={si,list,sym,deg};C.g.add(m);S.inst.push(m);});
 S.bondMesh=new T.InstancedMesh(C.api.geo.cyl,new T.MeshStandardMaterial({color:'#8fa3d9',transparent:true,opacity:.45,roughness:.5}),Math.max(1,S.pairs.length));
 S.bondMesh.visible=S.p.bonds;C.g.add(S.bondMesh);this.matrices(S,C);},
matrices(S,C){const T=C.T,p=S.p,a=p.spacing,M=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0),pos=new T.Vector3(),sc=new T.Vector3();
 const ex=1+(p.expl+S.explPulse)*.7;
 const wp=s=>new T.Vector3(s.x*a*ex,s.y*a*ex,s.z*a*ex);
 for(const m of S.inst){const r=(m.userData.si===0?.32:.42)*p.radius*(m.userData.list.length>200?.8:1);
  m.userData.list.forEach((s,i)=>{pos.copy(wp(s));sc.setScalar(r);M.compose(pos,Q.identity(),sc);m.setMatrixAt(i,M)});m.instanceMatrix.needsUpdate=true;}
 S.pairs.forEach(([i,j],q)=>{const A=wp(S.sites[i]),B=wp(S.sites[j]),d=new T.Vector3().subVectors(B,A),len=d.length();
  Q.setFromUnitVectors(up,d.normalize());pos.lerpVectors(A,B,.5);sc.set(.06,len,.06);M.compose(pos,Q,sc);S.bondMesh.setMatrixAt(q,M)});
 S.bondMesh.instanceMatrix.needsUpdate=true;},
update(S,dt,t,C){S.t+=dt;if(S.explPulse>.005){S.explPulse*=Math.pow(.05,dt);this.matrices(S,C);}},
onParam(S,k,v,C){if(['spacing','radius','expl'].includes(k))this.matrices(S,C);if(k==='bonds')S.bondMesh.visible=v;},
pick(S,h,C){const ud=h.object.userData;if(!ud.list||h.instanceId==null)return;const s=ud.list[h.instanceId];if(!s)return;
 C.api.note(ud.deg,{fa:'اتم '+ud.sym,en:'Atom '+ud.sym});C.api.burst(h.point,S.ty.sp[ud.si][1],20);},
primary(S,C){S.explPulse=1;this.matrices(S,C);C.api.chord([0,3,7],{fa:'موج شکافت',en:'Explode pulse'},{vol:.3});},
read(S){return[[{fa:'ساختار',en:'Structure'},L({fa:S.ty.fa,en:S.ty.en})],[{fa:'اتم‌ها',en:'Atoms'},S.sites.length],[{fa:'پیوندها',en:'Bonds'},S.pairs.length],[{fa:'کوئوردیناسیون',en:'Coordination'},S.ty.coord]]},
energy(S){return .25+S.explPulse*.5}});

const ORBS={
'1s':{n:1,l:0,m:0,Y:()=>1},'2s':{n:2,l:0,m:0,Y:()=>1},'2pz':{n:2,l:1,m:0,Y:ct=>ct},
'3dz2':{n:3,l:2,m:0,Y:ct=>3*ct*ct-1},'3dxy':{n:3,l:2,m:2,Y:(ct,st,ph)=>st*st*Math.sin(2*ph)},
'3dx2y2':{n:3,l:2,m:2,Y:(ct,st,ph)=>st*st*Math.cos(2*ph)},'4fz3':{n:4,l:3,m:0,Y:ct=>ct*(5*ct*ct-3)}};
const lagL=(k,a,x)=>{if(k===0)return 1;if(k===1)return 1+a-x;let L0=1,L1=1+a-x;for(let i=2;i<=k;i++){const nx=((2*i-1+a-x)*L1-(i-1+a)*L0)/i;L0=L1;L1=nx}return L1};

EXPS.push({id:'orbital',subj:'chem',lvl:3,floorY:-6.5,cam:{p:[0,6,16],t:[0,0,0]},
name:{fa:'اوربیتال‌های کوانتومی',en:'Quantum Orbitals'},tag:{fa:'ابر احتمال |ψ|² هیدروژن',en:'Hydrogen |ψ|² probability clouds'},
desc:{fa:'نقاط، نمونه‌های تصادفیِ چگالی احتمال |ψₙₗₘ|² برای اتم هیدروژن‌اند — با نمونه‌گیری ردّی از تابع موج واقعی Rₙₗ·Yₗₘ. دو رنگ، علامت فاز تابع موج را نشان می‌دهند. اوربیتال را عوض کنید و انرژی تراز Eₙ را ببینید.',en:'The points are rejection-sampled from the true hydrogen density |ψₙₗₘ|² using Rₙₗ·Yₗₘ wavefunctions. The two colors show the wavefunction\'s phase sign. Switch orbitals and watch the level energy Eₙ.'},
formula:'ψₙₗₘ = Rₙₗ(r)·Yₗₘ(θ,φ) ,  Eₙ = −13.6/n² eV',
icon:'M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12 4c3 0 5 3.5 5 8s-2 8-5 8-5-3.5-5-8 2-8 5-8zM4 12c0-3 3.5-5 8-5s8 2 8 5-3.5 5-8 5-8-2-8-5z',
params:[PL('orb','اوربیتال','Orbital',Object.keys(ORBS).map(k=>[k,k,k]),'3dz2',true),
PR('count','شمار نقاط','Point count',4000,24000,2000,12000,true),PR('size','اندازه‌ی نقاط','Point size',.5,2.5,.05,1),
PR('spd','سرعت چرخش','Spin speed',0,1.5,.05,.3),PT('phase','رنگ دو فاز','Two-phase colors',true,true),
PB('go','نمونه‌گیری تازه','Resample cloud','primary',true)],
init(S,C){const T=C.T,o=ORBS[S.p.orb],N=Math.round(S.p.count);S.o=o;S.t=0;
 const R=(r)=>{const rho=2*r/o.n;return Math.exp(-rho/2)*Math.pow(rho,o.l)*lagL(o.n-o.l-1,2*o.l+1,rho)};
 const psi2=(x,y,z)=>{const r=Math.hypot(x,y,z);if(r<1e-6)return o.l===0?1:0;const ct=y/r,st=Math.sqrt(Math.max(0,1-ct*ct)),ph=Math.atan2(z,x);
  const v=R(r)*o.Y(ct,st,ph);return v*v};
 const psi=(x,y,z)=>{const r=Math.hypot(x,y,z);if(r<1e-6)return 1;const ct=y/r,st=Math.sqrt(Math.max(0,1-ct*ct)),ph=Math.atan2(z,x);return R(r)*o.Y(ct,st,ph)};
 const half=2.2*o.n*o.n+2;let mx=0;for(let i=0;i<1500;i++){const v=psi2(rnd(-half,half),rnd(-half,half),rnd(-half,half));if(v>mx)mx=v;}
 const pos=new Float32Array(N*3),col=new Float32Array(N*3),cP=new T.Color(SUBJ.chem.c),cN=new T.Color('#ffc247');
 let got=0,tries=0;const k=5.5/(o.n*o.n*.5+1);
 while(got<N&&tries<N*90){tries++;const x=rnd(-half,half),y=rnd(-half,half),z=rnd(-half,half),v=psi2(x,y,z);
  if(v>Math.random()*mx){const j=got*3;pos[j]=x*k;pos[j+1]=y*k;pos[j+2]=z*k;const cc=(S.p.phase&&psi(x,y,z)<0)?cN:cP;col[j]=cc.r;col[j+1]=cc.g;col[j+2]=cc.b;got++;}}
 while(got<N){const s=Math.floor(rnd(0,Math.max(1,got)))*3,j=got*3;pos[j]=pos[s]+rnd(-.05,.05);pos[j+1]=pos[s+1]+rnd(-.05,.05);pos[j+2]=pos[s+2]+rnd(-.05,.05);col[j]=cP.r;col[j+1]=cP.g;col[j+2]=cP.b;got++;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
 S.pts=new T.Points(g,new T.PointsMaterial({size:.07*S.p.size,vertexColors:true,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,sizeAttenuation:true}));
 C.g.add(S.pts);S.got=N;
 C.api.chord([o.n-1,o.n-1+o.l+2],{fa:'اوربیتال '+S.p.orb,en:'Orbital '+S.p.orb},{vol:.22});},
update(S,dt,t,C){S.t+=dt;S.pts.rotation.y+=dt*S.p.spd*.7;},
onParam(S,k,v,C){if(k==='size')S.pts.material.size=.07*v;},
pick(S,h,C){C.api.chord([S.o.n-1,S.o.n+1,S.o.n+3],{fa:'ابر '+S.p.orb,en:S.p.orb+' cloud'},{vol:.3});C.api.burst(h.point,SUBJ.chem.c,30);},
primary(S,C){C.api.rebuild()},
read(S){return[[{fa:'اوربیتال',en:'Orbital'},S.p.orb],['n , l , m',S.o.n+' , '+S.o.l+' , '+S.o.m],[{fa:'انرژی تراز',en:'Level energy'},fmt(-13.6/S.o.n**2,2)+' eV'],[{fa:'نقاط',en:'Points'},fmt(S.got,0)]]},
energy(S){return .3}});

/*EXPERIMENTS*/
/* ---------- runtime state ---------- */
let SUBJCUR=store.get('subj','math'),FILTER='all',CUR=null,CTX=null,CAMT=null,BPULSE=0;
let PARAMS=store.get('params',{});
const UI={bloom:store.get('bloom',.85),light:store.get('light',1),dust:store.get('dust',500),orbit:store.get('orbit',true),orbitSpd:store.get('orbitSpd',.6),grid:store.get('grid',true),quality:store.get('quality','hi'),lowMotion:store.get('lowMotion',matchMedia('(prefers-reduced-motion: reduce)').matches),adapt:store.get('adapt',true)};
let PRES=store.get('pres',false),PRES_MUTE=null;const calm=()=>UI.lowMotion||PRES;
let BLOOM_OFF=false,CTXLOST=false,LOWN=0;
const T0=performance.now();
const getParams=def=>{const p={};def.params.forEach(q=>{if(q.type!=='btn')p[q.k]=q.def});return{...p,...(PARAMS[def.id]||{})}};
const saveParams=def=>{if(CUR&&CUR.S){PARAMS[def.id]={...CUR.S.p};store.set('params',PARAMS)}};
const LASTEXP=store.get('lastExp',{});

/* ---------- toasts / hint ---------- */
const toastsEl=$('#toasts');
function toast(html){const d=document.createElement('div');d.className='toast';d.innerHTML=html;toastsEl.appendChild(d);
 while(toastsEl.children.length>3)toastsEl.firstChild.remove();setTimeout(()=>d.remove(),3300)}
const toastNote=(name,label)=>PRES||toast(`<span class="tn">♪</span><bdi>${name}</bdi><span>${L(label)}</span>`);
let hintTO=null;
const hintKey=()=>matchMedia('(pointer:coarse)').matches?'hintTouch':'hint';
function showHint(){const h=$('#hint');h.innerHTML=t(hintKey());h.classList.remove('hide');clearTimeout(hintTO);hintTO=setTimeout(()=>h.classList.add('hide'),6500)}

/* ---------- generic control rows ---------- */
function makeRow(p,val,cb){const row=document.createElement('div');row.className='prow';
 if(p.type==='range'){row.innerHTML=`<div class="pl"><span>${L(p.label)}</span><span class="pv"></span></div>`;
  const inp=document.createElement('input');inp.type='range';inp.setAttribute('aria-label',L(p.label));inp.min=p.min;inp.max=p.max;inp.step=p.st;inp.value=val;
  const pv=row.querySelector('.pv');pv.textContent=fmt(val,2);
  inp.addEventListener('input',()=>{const v=+inp.value;pv.textContent=fmt(v,2);cb(v,false)});
  inp.addEventListener('change',()=>cb(+inp.value,true));row.appendChild(inp);}
 else if(p.type==='step'){row.innerHTML=`<div class="pl"><span>${L(p.label)}</span></div>`;
  const st=document.createElement('div');st.className='stepper';
  const bm=document.createElement('button');bm.textContent='−';bm.setAttribute('aria-label',L(p.label)+' −');const bp=document.createElement('button');bp.textContent='+';bp.setAttribute('aria-label',L(p.label)+' +');
  const sv=document.createElement('div');sv.className='sv';sv.setAttribute('aria-live','polite');sv.textContent=val;
  const go=d=>{const v=clamp(Math.round(val+d),p.min,p.max);if(v!==val){val=v;sv.textContent=v;cb(v,true)}};
  bm.onclick=()=>go(-1);bp.onclick=()=>go(1);st.append(bm,sv,bp);row.appendChild(st);}
 else if(p.type==='select'){row.innerHTML=`<div class="pl"><span>${L(p.label)}</span></div>`;
  const sel=document.createElement('select');sel.setAttribute('aria-label',L(p.label));p.opts.forEach(o=>{const op=document.createElement('option');op.value=o[0];op.textContent=LANG==='fa'?o[1]:o[2];if(String(o[0])===String(val))op.selected=true;sel.appendChild(op)});
  sel.onchange=()=>cb(sel.value,true);row.appendChild(sel);}
 else if(p.type==='toggle'){const lb=document.createElement('label');lb.className='tgl';
  lb.innerHTML=`<span class="tl">${L(p.label)}</span>`;const inp=document.createElement('input');inp.type='checkbox';inp.checked=!!val;
  const tk=document.createElement('span');tk.className='tk';inp.onchange=()=>cb(inp.checked,true);lb.append(inp,tk);row.appendChild(lb);row.style.marginBottom='8px';}
 else if(p.type==='color'){row.innerHTML=`<div class="pl"><span>${L(p.label)}</span></div>`;
  const inp=document.createElement('input');inp.type='color';inp.setAttribute('aria-label',L(p.label));inp.value=val;inp.oninput=()=>cb(inp.value,true);row.appendChild(inp);}
 else if(p.type==='btn'){const b=document.createElement('button');b.className='btn'+(p.pri?' pri':'');b.style.marginTop='2px';
  b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg><span>${L(p.label)}</span>`;
  b.onclick=()=>cb(null,true);row.appendChild(b);}
 return row}

/* ---------- UI builders ---------- */
const TABICON={astro:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="11" ry="3.5" transform="rotate(-20 12 12)"/></svg>',
math:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 5H7l6 7-6 7h11"/></svg>',
phys:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>',
chem:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v6L4 19a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3L14 9V3M8 3h8M7 15h10"/></svg>'};
function buildTabs(){const el=$('#tabs');el.innerHTML='';[['math','tabMath'],['phys','tabPhys'],['chem','tabChem'],['astro','tabAstro']].forEach(([s,k])=>{
 const b=document.createElement('button');b.className='tab'+(s===SUBJCUR?' on':'');b.innerHTML=TABICON[s]+`<span>${t(k)}</span>`;
 b.onclick=()=>setSubject(s);el.appendChild(b)})}
function buildLvls(){const el=$('#lvls');el.innerHTML='';const mk=(v,txt)=>{const b=document.createElement('button');b.className='chip'+(FILTER===v?' on':'');b.textContent=txt;b.onclick=()=>{FILTER=v;buildLvls();buildCards()};el.appendChild(b)};
 mk('all',t('all'));LVLS.forEach((l,i)=>mk(i,L(l)))}
function buildCards(){buildBranches();const el=$('#cards');el.innerHTML='';const q=QUERY.trim().toLowerCase();EXPS.filter(e=>q?[e.name.fa,e.name.en,e.tag.fa,e.tag.en].join(' ').toLowerCase().includes(q):e.subj===SUBJCUR&&inBranch(e)&&(FILTER==='all'||e.lvl===FILTER)).forEach(e=>{
 const b=document.createElement('button');b.className='card'+(CUR&&CUR.def.id===e.id?' on':'');
 b.innerHTML=`<span class="ci"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${e.icon}"/></svg></span><span><span class="ct">${L(e.name)}</span><br><span class="cg">${L(e.tag)}</span></span><i class="lv" style="background:${LVC[e.lvl]}"></i>`;
 b.onclick=()=>openExp(e);el.appendChild(b)})}
function buildInfo(){const def=CUR.def;buildGuide(def);$('#infoTitle').textContent=L(def.name);$('#infoLvl').textContent=L(LVLS[def.lvl]);
 $('#hudName').textContent=L(def.name);$('#hudLvl').textContent=L(LVLS[def.lvl]);
 $('#infoDesc').textContent=L(def.desc);$('#infoFormula').innerHTML=typeof def.formula==='string'?def.formula:L(def.formula);
 buildReads()}
function buildReads(){const el=$('#reads');el.innerHTML='';let rows=null;
 try{if(CUR.S&&CTX)rows=CUR.def.read(CUR.S)}catch(e){}
 if(!rows)rows=[[{fa:'وضعیت',en:'Status'},'—'],[{fa:'—',en:'—'},'—'],[{fa:'—',en:'—'},'—'],[{fa:'—',en:'—'},'—']];
 rows.forEach(([lb,v])=>{const d=document.createElement('div');d.className='read';d.innerHTML=`<div class="rl">${typeof lb==='string'?lb:L(lb)}</div><div class="rv">${v}</div>`;el.appendChild(d)})}
function buildParams(){const el=$('#paramRows');el.innerHTML='';const def=CUR.def;if(!CUR.S){def.params.forEach(p=>{if(p.type==='btn')return;
  el.appendChild(makeRow(p,p.def,()=>{}))});return}
 const S=CUR.S,C={T:CTX.T,g:CTX.grp,api:CTX.api};
 def.params.forEach(p=>{if(p.type==='btn'){el.appendChild(makeRow(p,null,()=>{AU.unlock();if(p.act==='primary')def.primary?.(S,C);else def.act?.(S,p.act,C)}));return}
  el.appendChild(makeRow(p,S.p[p.k],(v,final)=>{AU.unlock();
   if(p.rb&&!final){return}
   S.p[p.k]=v;saveParams(def);
   if(p.rb){rebuildExp(true)}else{def.onParam?.(S,p.k,v,C);if(PLAY.paused)def.update?.(S,0,0,CTX)}}))})}
const SCENE_SCHEMA=()=>[PR('bloom',I18N.bloom.fa,I18N.bloom.en,0,2,.05,UI.bloom),PR('light',I18N.light.fa,I18N.light.en,.2,2.5,.05,UI.light),
PR('dust',I18N.dust.fa,I18N.dust.en,0,700,10,UI.dust),PT('orbit',I18N.orbit.fa,I18N.orbit.en,UI.orbit),PR('orbitSpd',I18N.orbitSpd.fa,I18N.orbitSpd.en,.1,3,.05,UI.orbitSpd),
PT('grid',I18N.grid.fa,I18N.grid.en,UI.grid),PT('lowMotion',I18N.lowMotion.fa,I18N.lowMotion.en,UI.lowMotion),PT('adapt',I18N.adapt.fa,I18N.adapt.en,UI.adapt),PL('quality',I18N.quality.fa,I18N.quality.en,[['hi',I18N.qHi.fa,I18N.qHi.en],['md',I18N.qMd.fa,I18N.qMd.en],['lo',I18N.qLo.fa,I18N.qLo.en]],UI.quality),
{k:'tint',type:'color',label:I18N.tint}];
function buildSceneRows(){const el=$('#sceneRows');el.innerHTML='';SCENE_SCHEMA().forEach(p=>{
 const val=p.k==='tint'?(CTX?'#'+CTX.tcol.rim.getHexString():SUBJ[SUBJCUR].c2):UI[p.k];
 el.appendChild(makeRow(p,val,(v)=>{AU.unlock();
  if(p.k==='tint'){CTX&&CTX.tcol.rim.set(v);return}
  UI[p.k]=v;store.set(p.k,v);applyScene()}))})}
const MUSIC_SCHEMA=()=>[PT('pad',I18N.pad.fa,I18N.pad.en,AU.padOn),PR('vol',I18N.vol.fa,I18N.vol.en,0,1,.05,AU.vol),
PL('scale',I18N.scale.fa,I18N.scale.en,[['penta','پنتاتونیک','Pentatonic'],['major','ماژور','Major'],['minor','مینور','Minor'],['hijaz','حجاز','Hijaz']],AU.scale)];
function buildMusicRows(){const el=$('#musicRows');el.innerHTML='';MUSIC_SCHEMA().forEach(p=>{
 const val=p.k==='pad'?AU.padOn:p.k==='vol'?AU.vol:AU.scale;
 el.appendChild(makeRow(p,val,v=>{AU.unlock();
  if(p.k==='pad')AU.setPad(v);else if(p.k==='vol')AU.setVol(v);else{AU.scale=v;store.set('scale',v);buildPiano();AU.chord([0,2,4],.06,{vol:.25})}}))})}
const KEYLET=['A','S','D','F','G','H','J','K'];
function buildPiano(){const el=$('#piano');el.innerHTML='';for(let i=0;i<8;i++){const b=document.createElement('button');b.className='key';
 b.innerHTML=`<span class="kn">${AU.nameOf(AU.freq(i))}</span><span class="kk">${KEYLET[i]}</span>`;b.onclick=()=>playKey(i);el.appendChild(b)}}
function playKey(i){AU.unlock();const name=AU.note(i,{vol:.42});toastNote(name,{fa:'کلاویه',en:'Piano key'});
 const keys=$$('#piano .key');keys[i]?.classList.add('hit');setTimeout(()=>keys[i]?.classList.remove('hit'),200);
 if(CTX){CTX.api.pulse(.7);CTX.api.burst(new CTX.T.Vector3(0,1,0),SUBJ[SUBJCUR].c,18)}}

/* ---------- framework ---------- */
function disposeGroup(){if(!CTX)return;const g=CTX.grp;
 g.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose();
  const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
  ms.forEach(m=>{if(m.map&&!m.map.userData.shared)m.map.dispose();m.dispose()})});
 g.clear()}
function noPickLines(){CTX.grp.traverse(o=>{if(o.isLine)o.raycast=()=>{}})}
function showErr(msg,id){let el=$('#errCard');if(!el){el=document.createElement('div');el.id='errCard';el.className='errcard';el.setAttribute('role','alert');$('#stage').appendChild(el)}
 const fa=LANG==='fa';el.innerHTML=`<b>${msg}</b><br><a href="x/${id}${fa?'':'.en'}.html">${fa?'صفحه‌ی ایستای این درس':'Static lesson page'}</a>`;el.hidden=false}
const hideErr=()=>{const el=$('#errCard');if(el)el.hidden=true};
function safeInit(def,S,C){try{def.init(S,C);noPickLines();return true}catch(err){console.error(err);disposeGroup();showErr(t('errInit'),def.id);return false}}
function loadExp(id){hideErr();const def=EXPS.find(e=>e.id===id);if(!def)return;
 if(CTX&&CUR&&CUR.S){CUR.def.dispose?.(CUR.S);disposeGroup()}
 CUR={def,S:null};LASTEXP[SUBJCUR]=id;try{history.replaceState(null,'','#'+id)}catch(e){}store.set('lastExp',LASTEXP);
 buildCards();buildInfo();if(typeof SON_SYS!=='undefined')SON_SYS.syncBtn();$('#stage>canvas')?.setAttribute('aria-label',def.name[LANG]+': '+def.desc[LANG]);
 if(CTX){const S={p:getParams(def)};CUR.S=S;const C={T:CTX.T,g:CTX.grp,api:CTX.api};
  if(!safeInit(def,S,C)){CUR.S=null;return}
  CTX.grid.position.y=def.floorY;CTX.glow.position.y=def.floorY+.02;
  flyTo(def.cam);buildParams();buildReads();showHint();
  CTX.api.chord([0,2,4],def.name,{vol:.15,gap:.09});CTX.api.pulse(.6)}}
function rebuildExp(keepCam){if(!CTX||!CUR)return;const def=CUR.def;
 def.dispose?.(CUR.S);disposeGroup();
 const S={p:getParams(def)};CUR.S=S;hideErr();if(!safeInit(def,S,{T:CTX.T,g:CTX.grp,api:CTX.api})){CUR.S=null;return}
 buildParams();buildReads();if(!keepCam)flyTo(def.cam)}
function flyTo(cam){if(!CTX)return;if(calm()){CTX.camera.position.set(...cam.p);CTX.controls.target.set(...cam.t);CAMT=null;return}CAMT={t:0,fp:CTX.camera.position.clone(),tp:new CTX.T.Vector3(...cam.p),ft:CTX.controls.target.clone(),tt:new CTX.T.Vector3(...cam.t)}}
function applyScene(){document.documentElement.classList.toggle('lowmotion',!!calm());if(!CTX)return;const q={hi:Math.min(devicePixelRatio||1,2),md:Math.min(devicePixelRatio||1,1.5),lo:1}[UI.quality];
 CTX.renderer.setPixelRatio(q);CTX.composer.setPixelRatio(q);
 const st=$('#stage'),w=st.clientWidth,h=st.clientHeight;CTX.renderer.setSize(w,h,false);CTX.composer.setSize(w,h);
 CTX.camera.aspect=w/h;CTX.camera.updateProjectionMatrix();
 CTX.key.intensity=2.4*UI.light;CTX.rim.intensity=1.8*UI.light;CTX.fill.intensity=50*UI.light;CTX.amb.intensity=.55*UI.light;
 CTX.controls.autoRotate=UI.orbit&&!calm();CTX.bloom.enabled=!BLOOM_OFF&&UI.quality!=='lo'&&UI.bloom>0;CTX.controls.autoRotateSpeed=UI.orbitSpd;
 CTX.grid.visible=UI.grid;CTX.dust.geometry.setDrawRange(0,calm()?0:Math.round(UI.dust))}
function setSubject(s){BRANCH='all';SUBJCUR=s;store.set('subj',s);document.body.dataset.subj=s;
 if(CTX){CTX.tcol.rim.set(SUBJ[s].c2);CTX.tcol.fill.set(SUBJ[s].c);CTX.tcol.dust.set(SUBJ[s].c);CTX.tcol.glow.set(SUBJ[s].c)}
 buildTabs();buildLvls();buildSceneRows();
 const first=EXPS.find(e=>e.subj===s);loadExp(LASTEXP[s]&&EXPS.some(e=>e.id===LASTEXP[s]&&e.subj===s)?LASTEXP[s]:first.id)}
function applyLang(){document.documentElement.lang=LANG;document.documentElement.dir=LANG==='fa'?'rtl':'ltr';document.body.dataset.lang=LANG;
 $$('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(I18N[k])el.textContent=t(k)});
 $('#foot').innerHTML=t('foot');$('#sndTxt').textContent=AU.muted?t('sndOff'):t('sndOn');
 const vt=$('#veilTxt');if(vt)vt.textContent=t('loading');
 $$('#langSeg button').forEach(b=>b.classList.toggle('on',b.dataset.l===LANG));
 for(const[i,k]of[['pauseBtn','aPause'],['stepBtn','aStep'],['chartBtn','aChart'],['csvBtn','aCsv'],['search','aSearch'],['linkBtn','aLink'],['fsBtn','aFs'],['presBtn','aPres']])$('#'+i).setAttribute('aria-label',t(k));
 $('#presTxt').textContent=t('pres');$('#langSeg').setAttribute('role','group');$$('#langSeg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.l===LANG)));
 buildTabs();buildLvls();buildSceneRows();buildMusicRows();buildPiano();kitLang();
 if(CUR){buildCards();buildInfo();buildParams()}
 $('#hint').innerHTML=t(hintKey())}
function setLang(l){LANG=l;store.set('lang',l);applyLang()}

/* ---------- three.js boot ---------- */
async function initThree(){const T=await import('three');
 const{OrbitControls}=await import('three/addons/controls/OrbitControls.js');
 const{EffectComposer}=await import('three/addons/postprocessing/EffectComposer.js');
 const{RenderPass}=await import('three/addons/postprocessing/RenderPass.js');
 const{UnrealBloomPass}=await import('three/addons/postprocessing/UnrealBloomPass.js');
 const{OutputPass}=await import('three/addons/postprocessing/OutputPass.js');
 const{RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js');
 const stage=$('#stage'),renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 stage.insertBefore(renderer.domElement,stage.firstChild);
 const scene=new T.Scene();scene.fog=new T.FogExp2('#070b16',.012);
 const camera=new T.PerspectiveCamera(50,1,.1,240);camera.position.set(13,10,13);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.minDistance=3;controls.maxDistance=80;
 const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose();
 const key=new T.DirectionalLight('#fff1e0',2.4);key.position.set(6,12,6);scene.add(key);
 const rim=new T.DirectionalLight(SUBJ[SUBJCUR].c2,1.8);rim.position.set(-9,7,-7);scene.add(rim);
 const fill=new T.PointLight(SUBJ[SUBJCUR].c,50,0,2);fill.position.set(0,5,2);scene.add(fill);
 const amb=new T.AmbientLight('#8fa3d9',.55);scene.add(amb);
 const grid=new T.GridHelper(44,44,'#3a4a8f','#1b2547');grid.material.transparent=true;grid.material.opacity=.35;scene.add(grid);
 const glowTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const cx=cv.getContext('2d');
  const gr=cx.createRadialGradient(64,64,2,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');
  cx.fillStyle=gr;cx.fillRect(0,0,128,128);const tx=new T.CanvasTexture(cv);tx.userData.shared=true;return tx})();
 const glow=new T.Mesh(new T.CircleGeometry(17,48),new T.MeshBasicMaterial({map:glowTex,color:SUBJ[SUBJCUR].c,transparent:true,opacity:.34,blending:T.AdditiveBlending,depthWrite:false}));
 glow.rotation.x=-Math.PI/2;scene.add(glow);
 const dust=(()=>{const n=700,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const r=rnd(22,60),th=rnd(0,TAU),ph=Math.acos(rnd(-1,1));
  pos[i*3]=r*Math.sin(ph)*Math.cos(th);pos[i*3+1]=r*Math.cos(ph)*.6;pos[i*3+2]=r*Math.sin(ph)*Math.sin(th);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
  const p=new T.Points(g,new T.PointsMaterial({size:.14,color:SUBJ[SUBJCUR].c,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));
  p.raycast=()=>{};scene.add(p);return p})();
 [[-30,14,-34,'#b06bff',.1],[34,-6,-30,'#1f7dff',.1],[8,26,-40,'#0fd68f',.08]].forEach(([x,y,z,c,o])=>{
  const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));
  s.position.set(x,y,z);s.scale.setScalar(46);s.raycast=()=>{};scene.add(s)});
 const BN=420,bpos=new Float32Array(BN*3),bcol=new Float32Array(BN*3),bvel=new Float32Array(BN*3),blife=new Float32Array(BN),bbase=new Float32Array(BN*3);
 for(let i=0;i<BN;i++)bpos[i*3+1]=-999;
 const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(bpos,3));bg.setAttribute('color',new T.BufferAttribute(bcol,3));
 const bursts=new T.Points(bg,new T.PointsMaterial({size:.2,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 bursts.raycast=()=>{};scene.add(bursts);let bhead=0;
 const grp=new T.Group();scene.add(grp);
 const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
 const bloom=new UnrealBloomPass(new T.Vector2(stage.clientWidth,stage.clientHeight),.85,.55,.72);composer.addPass(bloom);composer.addPass(new OutputPass());
 const sph=new T.SphereGeometry(1,26,18);sph.userData.shared=true;
 const cyl=new T.CylinderGeometry(1,1,1,12);cyl.userData.shared=true;
 const tcol={rim:new T.Color(SUBJ[SUBJCUR].c2),fill:new T.Color(SUBJ[SUBJCUR].c),dust:new T.Color(SUBJ[SUBJCUR].c),glow:new T.Color(SUBJ[SUBJCUR].c)};
 const api={geo:{sph,cyl},tex:{glow:glowTex},
  note(deg,label,opts){const nm=AU.note(deg,opts);toastNote(nm,label||{fa:'نت',en:'Note'});return nm},
  noteF(f,label,opts){const nm=AU.noteF(f,opts);toastNote(nm,label||{fa:'نت',en:'Note'});return nm},
  chord(degs,label,opts={}){AU.chord(degs,opts.gap??.075,opts);const nm=degs.slice(0,3).map(d=>AU.nameOf(AU.freq(d))).join(' ');toastNote(nm,label||{fa:'آکورد',en:'Chord'})},
  pulse(v){BPULSE=Math.max(BPULSE,v)},
  burst(pos,hex,n=30){const c=new T.Color(hex);for(let q=0;q<n;q++){const i=bhead;bhead=(bhead+1)%BN;
   bpos[i*3]=pos.x;bpos[i*3+1]=pos.y;bpos[i*3+2]=pos.z;
   const th=rnd(0,TAU),ph=Math.acos(rnd(-1,1)),sp=rnd(1.5,6);
   bvel[i*3]=Math.sin(ph)*Math.cos(th)*sp;bvel[i*3+1]=Math.cos(ph)*sp;bvel[i*3+2]=Math.sin(ph)*Math.sin(th)*sp;
   blife[i]=1;bbase[i*3]=c.r;bbase[i*3+1]=c.g;bbase[i*3+2]=c.b;}},
  label(txt,color,size){const cv=document.createElement('canvas');cv.width=256;cv.height=128;const cx=cv.getContext('2d');
   cx.font='700 72px Vazirmatn, "JetBrains Mono", sans-serif';cx.textAlign='center';cx.textBaseline='middle';
   cx.shadowColor='rgba(0,0,0,.9)';cx.shadowBlur=14;cx.fillStyle=color;cx.fillText(txt,128,68);
   const tx=new T.CanvasTexture(cv);const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));
   sp.scale.set(size*2.2,size*1.1,1);return sp},
  rebuild(){rebuildExp(true)}};
 CTX={T,renderer,scene,camera,controls,composer,bloom,grp,api,key,rim,fill,amb,grid,glow,dust,tcol};
 const ray=new T.Raycaster();ray.params.Points.threshold=.35;const ndc=new T.Vector2();
 const castAt=e=>{const r=renderer.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ndc,camera);const hits=ray.intersectObjects(grp.children,true);return hits.find(h=>h.object.visible)||null};
 let downAt=null,hoverT=0;
 renderer.domElement.addEventListener('pointerdown',e=>{downAt={x:e.clientX,y:e.clientY,t:performance.now()};renderer.domElement.style.cursor='grabbing'});
 renderer.domElement.addEventListener('pointerup',e=>{renderer.domElement.style.cursor='grab';
  if(!downAt)return;const d=Math.hypot(e.clientX-downAt.x,e.clientY-downAt.y);
  if(d<6&&performance.now()-downAt.t<450&&CUR&&CUR.S){const hit=castAt(e);if(hit)CUR.def.pick?.(CUR.S,hit,{T,g:grp,api})}downAt=null});
 renderer.domElement.addEventListener('pointermove',e=>{const now=performance.now();if(now-hoverT<90||downAt)return;hoverT=now;
  if(CUR&&CUR.S)renderer.domElement.style.cursor=castAt(e)?'pointer':'grab'});
 renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('role','application');renderer.domElement.setAttribute('aria-label',t('aCanvas'));
 renderer.domElement.addEventListener('keydown',e=>{const k=e.key,d=new T.Vector3().subVectors(camera.position,controls.target),sp=new T.Spherical().setFromVector3(d);let h=true;
  if(k==='ArrowLeft')sp.theta-=.1;else if(k==='ArrowRight')sp.theta+=.1;else if(k==='ArrowUp')sp.phi=Math.max(.1,sp.phi-.08);else if(k==='ArrowDown')sp.phi=Math.min(Math.PI-.1,sp.phi+.08);else if(k==='+'||k==='=')sp.radius*=.9;else if(k==='-'||k==='_')sp.radius*=1.1;else h=false;
  if(h){e.preventDefault();CAMT=null;camera.position.copy(controls.target).add(d.setFromSpherical(sp))}});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();CTXLOST=true;showErr(t('errCtx'),CUR?CUR.def.id:'')});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{CTXLOST=false;hideErr();applyScene();rebuildExp(true)});
 controls.addEventListener('start',()=>{CAMT=null});
 new ResizeObserver(()=>applyScene()).observe(stage);
 applyScene();
 const clock=new T.Clock();let frames=0,acc=0,first=true;
 function loop(){requestAnimationFrame(loop);if(CTXLOST)return;const dt=clamp(clock.getDelta(),0,.05),t=clock.elapsedTime;
  controls.update();
  if(CAMT){CAMT.t+=dt/.9;const k=CAMT.t>=1?1:CAMT.t*CAMT.t*(3-2*CAMT.t);
   camera.position.lerpVectors(CAMT.fp,CAMT.tp,k);controls.target.lerpVectors(CAMT.ft,CAMT.tt,k);if(CAMT.t>=1)CAMT=null}
  if(CUR&&CUR.S){const sdt=!PLAY.paused?dt:PLAY.step?1/60:0;PLAY.step=false;if(sdt){try{CUR.def.update?.(CUR.S,sdt,t,CTX);PLAY.after(CUR,sdt)}catch(e){console.error(e)}}}
  rim.color.lerp(tcol.rim,.05);fill.color.lerp(tcol.fill,.05);dust.material.color.lerp(tcol.dust,.05);glow.material.color.lerp(tcol.glow,.05);
  if(!calm())dust.rotation.y+=dt*.012;
  let alive=false;for(let i=0;i<BN;i++){if(blife[i]<=0)continue;alive=true;blife[i]-=dt*1.3;
   if(blife[i]<=0){bpos[i*3+1]=-999;bcol[i*3]=bcol[i*3+1]=bcol[i*3+2]=0;continue}
   bpos[i*3]+=bvel[i*3]*dt;bpos[i*3+1]+=bvel[i*3+1]*dt;bpos[i*3+2]+=bvel[i*3+2]*dt;
   bvel[i*3]*=.97;bvel[i*3+1]=bvel[i*3+1]*.97-dt*2;bvel[i*3+2]*=.97;
   const l=blife[i];bcol[i*3]=bbase[i*3]*l;bcol[i*3+1]=bbase[i*3+1]*l;bcol[i*3+2]=bbase[i*3+2]*l;}
  if(alive){bg.attributes.position.needsUpdate=true;bg.attributes.color.needsUpdate=true}
  BPULSE=calm()?0:BPULSE*Math.pow(.03,dt);bloom.strength=(UI.bloom+BPULSE)*(CUR&&CUR.def.glow!=null?CUR.def.glow:1);
  AU.cutoff(CUR&&CUR.S?(CUR.def.energy?.(CUR.S)??.25):.2);
  composer.render();
  frames++;acc+=dt;if(acc>=.5){const f=frames/acc;$('#fps').textContent=Math.round(f)+' FPS';frames=0;acc=0;
   LOWN=(UI.adapt&&!document.hidden&&performance.now()-T0>8000&&f<28)?LOWN+1:0;if(LOWN>=6){LOWN=0;degrade()}}
  if(first){first=false;setTimeout(()=>$('#veil').classList.add('hide'),250)}}
 loop();
 $('#paramsFs').disabled=false;$('#sceneFs').disabled=false;
 loadExp(CUR?CUR.def.id:EXPS[0].id)}

/* ---------- stateful link and class mode ---------- */
function parseHash(){const h=location.hash.slice(1),i=h.indexOf('?');return{id:i<0?h:h.slice(0,i),q:new URLSearchParams(i<0?'':h.slice(i+1))}}
function sanitizeParams(def,q){const o={};def.params.forEach(p=>{if(p.type==='btn'||!q.has(p.k))return;const raw=q.get(p.k);let v;
 if(p.type==='range'){v=parseFloat(raw);if(!isFinite(v))return;v=+clamp(Math.round((v-p.min)/p.st)*p.st+p.min,p.min,p.max).toFixed(6)}
 else if(p.type==='step'){v=Math.round(+raw);if(!isFinite(v))return;v=clamp(v,p.min,p.max)}
 else if(p.type==='select'){const m=p.opts.find(x=>String(x[0])===raw);if(!m)return;v=m[0]}
 else if(p.type==='toggle'){if(!/^(1|0|true|false)$/.test(raw))return;v=raw==='1'||raw==='true'}
 else if(p.type==='color'){if(!/^#[0-9a-f]{6}$/i.test(raw))return;v=raw}
 else return;o[p.k]=v});return o}
function stateHash(){const def=CUR.def,u=new URLSearchParams();
 def.params.forEach(p=>{if(p.type==='btn')return;const v=CUR.S.p[p.k];if(String(v)!==String(p.def))u.set(p.k,typeof v==='boolean'?(v?1:0):v)});
 if(PRES)u.set('pres',1);if(typeof SON_SYS!=='undefined'&&SON_SYS.on)u.set('son',1);const q=u.toString();return '#'+def.id+(q?'?'+q:'')}
function setPres(on,persist=true){PRES=!!on;if(persist)store.set('pres',PRES);document.body.classList.toggle('pres',PRES);
 if(PRES){PRES_MUTE=AU.muted;AU.setMuted(true)}else if(PRES_MUTE===false){AU.setMuted(false);PRES_MUTE=null}
 syncSnd();const b=$('#presBtn');if(b)b.setAttribute('aria-pressed',String(PRES));applyScene()}
function degrade(){if(UI.quality==='hi')UI.quality='md';else if(UI.quality==='md')UI.quality='lo';else if(!BLOOM_OFF&&UI.bloom>0)BLOOM_OFF=true;else if(UI.dust>0)UI.dust=0;else return;
 applyScene();buildSceneRows();toast(`<span class="tn">⚙</span><span>${t('autoLow')}</span>`)}
/*KIT*/
/* ---------- events ---------- */
$('#sndBtn').onclick=()=>{AU.unlock();AU.setMuted(!AU.muted);syncSnd()};
function syncSnd(){const b=$('#sndBtn');b.classList.toggle('off',AU.muted);b.setAttribute('aria-pressed',String(!AU.muted));
 $('#sndTxt').textContent=AU.muted?t('sndOff'):t('sndOn');
 $('#sndIco').setAttribute('d',AU.muted?'M11 5 6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6':'M11 5 6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13')}
$$('#langSeg button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));
$('#resetBtn').onclick=()=>{if(!CUR)return;delete PARAMS[CUR.def.id];store.set('params',PARAMS);rebuildExp(true);
 CTX&&CTX.api.note(0,{fa:'بازنشانی',en:'Reset'},{vol:.25})};
$('#randBtn').onclick=()=>{if(!CUR||!CUR.S)return;const def=CUR.def;
 def.params.forEach(p=>{if(p.type==='btn')return;let v;
  if(p.type==='range')v=clamp(+(Math.round((p.min+Math.random()*(p.max-p.min))/p.st)*p.st).toFixed(4),p.min,p.max);
  else if(p.type==='step')v=clamp(Math.round(rnd(p.min,p.max+1)),p.min,p.max);
  else if(p.type==='select')v=p.opts[Math.floor(rnd(0,p.opts.length))][0];
  else if(p.type==='toggle')v=Math.random()<.5;
  CUR.S.p[p.k]=v});
 saveParams(def);rebuildExp(true);CTX&&CTX.api.chord([0,2,4,7],{fa:'پارامترهای تصادفی',en:'Randomized'},{vol:.25,gap:.05})};
$('#pngBtn').onclick=()=>{if(!CTX)return;CTX.composer.render();
 CTX.renderer.domElement.toBlob(b=>{if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);
  a.download=`trilab-${CUR.def.id}-${Date.now()}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)});
 toast(`<span class="tn">✓</span><span>${LANG==='fa'?'تصویر PNG ذخیره شد':'PNG saved'}</span>`)};
$('#presBtn').onclick=()=>setPres(!PRES);
$('#fsBtn').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()};
$('#linkBtn').onclick=async()=>{if(!CUR||!CUR.S)return;const h=stateHash(),url=location.href.split('#')[0]+h;try{history.replaceState(null,'',h)}catch(e){}
 let ok=false;try{await navigator.clipboard.writeText(url);ok=true}catch(e){}
 toast(`<span class="tn">✓</span><span>${ok?t('linkCopied'):url}</span>`)};
document.addEventListener('pointerdown',()=>AU.unlock(),{passive:true});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.target.closest('input,select,textarea,button'))return;AU.unlock();
 const ki=KEYLET.indexOf(e.code.replace('Key',''));
 if(ki>=0&&e.code.startsWith('Key')&&KEYLET.includes(e.code.slice(3))){playKey(ki);return}
 if(e.code==='Space'){e.preventDefault();if(CUR&&CUR.S&&CTX)CUR.def.primary?.(CUR.S,{T:CTX.T,g:CTX.grp,api:CTX.api})}
 else if(e.code==='KeyR')$('#resetBtn').click();
 else if(e.code==='KeyM')$('#sndBtn').click();
 else if(e.code==='KeyO')setPres(!PRES);
 else if(e.code==='KeyL')setLang(LANG==='fa'?'en':'fa')});
setInterval(()=>{if(document.hidden||!CUR||!CUR.S||!CTX)return;let rows;try{rows=CUR.def.read(CUR.S)}catch(e){return}
 const cells=$$('#reads .rv');rows.forEach(([lb,v],i)=>{if(cells[i])cells[i].textContent=v})},260);

/* ---------- boot ---------- */
$('#paramsFs').disabled=true;$('#sceneFs').disabled=true;
const LH=parseHash(),HASH=LH.id,LINKED=EXPS.find(e=>e.id===HASH);
if(LINKED){const sp=sanitizeParams(LINKED,LH.q);if(Object.keys(sp).length)PARAMS[LINKED.id]={...(PARAMS[LINKED.id]||{}),...sp}}
if(SUBJ[HASH])SUBJCUR=HASH;else if(LINKED){SUBJCUR=LINKED.subj;LASTEXP[SUBJCUR]=LINKED.id}
addEventListener('hashchange',()=>{const{id,q}=parseHash(),e=EXPS.find(x=>x.id===id);if(!e)return;const sp=sanitizeParams(e,q),has=Object.keys(sp).length;
 if(has)PARAMS[id]={...(PARAMS[id]||{}),...sp};if(q.get('pres')==='1'&&!PRES)setPres(true,false);if(q.get('son')==='1'){SON_SYS.on=true;SON_SYS.syncBtn()}
 if(e.id!==CUR?.def.id)openExp(e);else if(has&&CUR.S)rebuildExp(true)});
document.body.dataset.subj=SUBJCUR;
applyLang();syncSnd();if(LH.q.get('pres')==='1')PRES=true;if(PRES)setPres(true,false);
CUR={def:EXPS.find(e=>e.id===(LASTEXP[SUBJCUR]||''))||EXPS.find(e=>e.subj===SUBJCUR),S:null};
buildTabs();buildLvls();buildCards();buildInfo();buildParams();if(LH.q.get('son')==='1')SON_SYS.on=true;initKit();showHint();
initThree().catch(err=>{console.error(err);const v=$('#veil');v.classList.remove('hide');
 v.innerHTML=`<div><div class="err">${t('errT')}</div><p style="max-width:340px;margin:0 auto 14px">${t('errB')}</p><button class="btn pri" style="max-width:200px;margin:0 auto" onclick="location.reload()">${t('retry')}</button></div>`});
