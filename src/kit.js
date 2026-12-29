/* ---------- unified UX kit: play control, live chart, search, guide ---------- */
let QUERY='',BRANCH='all';
/* second menu level: subject -> branch. Add new experiment ids here. */
const BRANCHES={astro:[['solar','منظومه‌ی خورشیدی و مدارها','Solar system & orbits',['solar','hohmann','lagrange','orbel']],['earthmoon','زمین و ماه','Earth & Moon',['moon']],['stars','ستارگان','Stars',['stars','blackbody','hr','binary','cepheid']],['sky','آسمان و رصد','Sky & observing',['skycoord','telescope','transit']]],
 math:[['algebra','جبر و توابع','Algebra',['wave']],['calculus','حسابان','Calculus',['derivative','riemann','heat']],['linalg','جبر خطی','Linear algebra',['matrix']],['geometry','هندسه','Geometry',['knot','calabi']],['vision','بینایی و مدل‌سازی سه‌بعدی','3D vision & modelling',['rigid3d','stereo','epipolar','icp','chamfer','pointnet','voxmem','slam','diffrender','nerf','splat']],['trig','مثلثات','Trigonometry',['unitcircle']],['prob','احتمال','Probability',['galton','montecarlo']],['dynamics','دینامیک و آشوب','Dynamics & chaos',['lorenz','logistic']]],
 phys:[['mech','مکانیک','Mechanics',['proj','incline','collision','pend','torque','kepler','galaxy']],['thermo','ترمودینامیک','Thermodynamics',['gas','carnot','entropy']],['em','الکترومغناطیس','Electromagnetism',['efield','gauss','capacitor','lorentz','induction','circuit']],['waves','موج و نور','Waves & light',['refraction','lens','slit']],['aero','هوافضا و پرواز','Aerospace & flight',['isa','speeds','flight','rocket']],['acoustics','صدا و آکوستیک','Sound & acoustics',['vocoder']],['modern','فیزیک مدرن','Modern',['tunnel','gw']]],
 chem:[['atom','اتم و تناوب','Atoms',['periodic','bohr','orbital']],['bond','پیوند و ساختار','Bonding',['mol','crystal']],['quant','محاسبات و گازها','Moles & gases',['stoich','gaslaws']],['electro','الکتروشیمی','Electrochemistry',['galvanic']],['acid','اسید و باز','Acids & bases',['titration']],['react','واکنش‌ها','Reactions',['equil','enzyme','grayscott']]]};
const inBranch=e=>BRANCH==='all'||!!BRANCHES[e.subj].find(b=>b[0]===BRANCH)?.[3].includes(e.id);
function buildBranches(){const el=$('#brs');el.innerHTML='';[['all',t('all'),t('all')],...BRANCHES[SUBJCUR]].forEach(([id,fa,en])=>{const b=document.createElement('button');b.className='chip'+(BRANCH===id?' on':'');b.textContent=LANG==='fa'?fa:en;b.onclick=()=>{BRANCH=id;buildCards()};el.appendChild(b)})}
/* chart data as CSV: one row per point, so series with different x values stay exact */
function exportCSV(){if(!CUR?.S||!CUR.def.chart)return;const cell=v=>/[",\n]/.test(v=String(v))?'"'+v.replace(/"/g,'""')+'"':v;
 const nm=(l,i)=>{const n=l.name;return !n?'series '+(i+1):typeof n==='string'?n:n[LANG]};
 const rows=[['series','x','y'],...CUR.def.chart(CUR.S).lines.flatMap((l,i)=>l.pts.map(([x,y])=>[nm(l,i),x,y]))];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));
 a.download='trilab-'+CUR.def.id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
/* lesson text: content/<id>.<lang>.md, "## heading" sections, "? question" / "= answer" pairs */
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function mdBody(t){let out='',list=false,q=null;for(const ln of t.split('\n')){const l=esc(ln.trim());if(list&&!l.startsWith('- ')){out+='</ul>';list=false}if(!l)continue;
  if(l.startsWith('- ')){if(!list){out+='<ul>';list=true}out+=`<li>${l.slice(2)}</li>`}else if(l.startsWith('? '))q=l.slice(2);else if(l.startsWith('= ')&&q){out+=`<details class="qa"><summary>${q}</summary><p>${l.slice(2)}</p></details>`;q=null}else out+=`<p>${l}</p>`}
 return out+(list?'</ul>':'')}
function buildLesson(def){const el=$('#lesson');const c=CONTENT[def.id]||{},md=c[LANG];if(!md){el.innerHTML=c.fa?`<p class="model">English lesson not written yet</p>`:'';return}
 el.innerHTML=`<h3>📖 <span>${LANG==='fa'?'درس':'Lesson'}</span></h3>`+md.split(/^## /m).filter(x=>x.trim()).map((sec,i)=>{const[h,...r]=sec.split('\n');return`<details class="ls"${i?'':' open'}><summary>${esc(h)}</summary>${mdBody(r.join('\n'))}</details>`}).join('')}
const PLAY={paused:false,step:false,clock:0,acc:0,
 after(cur,dt){this.clock+=dt;this.acc+=dt;const S=cur.S,d=cur.def;if(d.sample&&this.acc>=.1){this.acc=0;d.sample(S)}if(typeof SON_SYS!=='undefined')SON_SYS.tick(cur)}};
function openExp(e){if(e.subj!==SUBJCUR)BRANCH='all';if(e.subj!==SUBJCUR){SUBJCUR=e.subj;store.set('subj',e.subj);document.body.dataset.subj=e.subj;
  if(CTX){CTX.tcol.rim.set(SUBJ[e.subj].c2);CTX.tcol.fill.set(SUBJ[e.subj].c);CTX.tcol.dust.set(SUBJ[e.subj].c);CTX.tcol.glow.set(SUBJ[e.subj].c)}
  buildTabs();buildLvls();buildSceneRows();}
 loadExp(e.id)}
/* suggested path: what to look at first and what to try next (links are #id, so they work like the shared links) */
function pathHTML(id){const nm=i=>{const e=EXPS.find(x=>x.id===i);return e?esc(e.name[LANG]):''},a=i=>`<a href="#${i}">${nm(i)}</a>`,
 pre=(CURRICULUM[id]||[]).filter(nm),nx=Object.keys(CURRICULUM).filter(k=>(CURRICULUM[k]||[]).includes(id)&&nm(k)),fa=LANG==='fa';
 return pre.length||nx.length?`<p class="path">${pre.length?(fa?'پیشنهاد: ابتدا ':'Suggested first: ')+pre.map(a).join('، ')+' ':''}${nx.length?(fa?'· بعد: ':'· Next: ')+nx.map(a).join('، '):''}</p>`:''}
function buildGuide(def){buildLesson(def);buildLab(def);const g=GUIDE[def.id],el=$('#guide');if(!el)return;if(!g){el.innerHTML='';return}
 el.innerHTML=(LAB[def.id]?'':`<h3>✦ <span>${LANG==='fa'?'این را امتحان کنید':'Try this'}</span></h3><ul>${g[LANG].map(x=>`<li>${x}</li>`).join('')}</ul>`)+pathHTML(def.id)+`<span class="model">${g.q?(LANG==='fa'?'مدل کمی: اعداد از حل معادله‌اند':'Quantitative: numbers come from the equations'):(LANG==='fa'?'مدل کیفی: برای شهود، نه اندازه‌گیری':'Qualitative: for intuition, not measurement')}</span> <span class="model rev">${LANG==='fa'?'بازبینی دبیر: ':'Teacher review: '}${REVIEWERS[def.id]?esc(REVIEWERS[def.id]):(LANG==='fa'?'بازبینی‌نشده':'not reviewed yet')}</span>`}
let CHART_ON=store.get('chart',innerWidth>820);
function drawChart(){const box=$('#chart'),btn=$('#chartBtn'),has=!!(CUR&&CUR.S&&CUR.def.chart);btn.disabled=!has;btn.classList.toggle('on',has&&CHART_ON);box.hidden=!(has&&CHART_ON);$('#csvBtn').disabled=!has;if(box.hidden)return;
 const c=CUR.def.chart(CUR.S);c.lines=c.lines.concat(ghosts(CUR.def.id));const cv=$('#chartCv'),r=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;cv.width=w*r;cv.height=h*r;
 const x=cv.getContext('2d');x.scale(r,r);x.direction='ltr';x.font='10px "JetBrains Mono",Vazirmatn,monospace';
 const all=c.lines.flatMap(l=>l.pts);let x0=Infinity,x1=-Infinity,y0=c.y0??Infinity,y1=-Infinity;for(const[a,b]of all){if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;if(b>y1)y1=b}
 if(!all.length){x0=0;x1=1;y0=0;y1=1}if(x1-x0<1e-9)x1=x0+1;if(y1-y0<1e-9)y1=y0+1;
 const m={l:36,r:6,t:14,b:14},X=v=>m.l+(v-x0)/(x1-x0)*(w-m.l-m.r),Y=v=>h-m.b-(v-y0)/(y1-y0)*(h-m.t-m.b);
 x.strokeStyle='rgba(148,163,216,.25)';x.beginPath();x.moveTo(m.l,m.t);x.lineTo(m.l,h-m.b);x.lineTo(w-m.r,h-m.b);x.stroke();
 x.fillStyle='#94a1c9';const n=v=>Math.abs(v)>=1000?v.toExponential(1):fmt(v,2);
 x.textAlign='right';x.fillText(n(y1),m.l-3,m.t+3);x.fillText(n(y0),m.l-3,h-m.b);
 x.textAlign='left';x.fillText(n(x0),m.l,h-3);x.textAlign='right';x.fillText(n(x1)+'  '+(c.x||''),w-m.r,h-3);
 x.textAlign='left';x.fillText(c.y||'',m.l+4,10);
 for(const l of c.lines){x.strokeStyle=x.fillStyle=l.color;x.lineWidth=1.6;x.setLineDash(l.dash||[]);if(l.dots){for(const[a,b]of l.pts)x.fillRect(X(a)-1.5,Y(b)-1.5,3,3);continue}
  x.beginPath();l.pts.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.stroke()}
 $('#chartLg').innerHTML=c.lines.filter(l=>l.name).map(l=>`<span><i style="background:${l.color}"></i>${L(l.name)}</span>`).join('');
 cv.setAttribute('role','img');cv.setAttribute('aria-label',(LANG==='fa'?'نمودار زنده: ':'Live chart: ')+c.lines.filter(l=>l.name&&!/ghost/.test(l.name.en||'')).map(l=>L(l.name)).join('، ')+(LANG==='fa'?' — مقدارها در بخش خوانش زنده و در CSV هستند':' — values are in the live readouts and the CSV'))}
function setPaused(v){PLAY.paused=v;if(typeof SON_SYS!=='undefined')SON_SYS.pause(v);const b=$('#pauseBtn');b.textContent=v?'▶':'⏸';b.classList.toggle('on',v);b.setAttribute('aria-pressed',String(v));$('#stepBtn').disabled=!v}
function kitLang(){if(typeof SON_SYS!=='undefined')SON_SYS.syncBtn();const fa=LANG==='fa';$('#search').placeholder=fa?'جست‌وجو در همه‌ی آزمایش‌ها…':'Search all experiments…';
 [['pauseBtn','توقف / ادامه (P)','Pause / play (P)'],['stepBtn','یک گام (.)','Step (.)'],['chartBtn','نمودار زنده','Live chart'],['search','جست‌وجو','Search']].forEach(([id,a,b])=>{$('#'+id).title=fa?a:b;$('#'+id).setAttribute('aria-label',fa?a:b)})}
function initKit(){kitLang();if(typeof SON_SYS!=='undefined')SON_SYS.init();
 $('#search').oninput=e=>{QUERY=e.target.value;buildCards()};
 $('#pauseBtn').onclick=()=>setPaused(!PLAY.paused);$('#stepBtn').onclick=()=>{PLAY.step=true};
 $('#csvBtn').onclick=exportCSV;$('#csvBtn').title='CSV';$('#chartBtn').onclick=()=>{CHART_ON=!CHART_ON;store.set('chart',CHART_ON);drawChart()};
 document.addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea'))return;if(e.code==='KeyP')setPaused(!PLAY.paused);else if(e.code==='Period'&&PLAY.paused)PLAY.step=true});
 setInterval(()=>{if(!document.hidden)drawChart()},250)}
/* rolling time series used by several experiments */
const series=(n=240)=>({n,pts:[],add(x,y){this.pts.push([x,y]);if(this.pts.length>this.n)this.pts.shift()}});
