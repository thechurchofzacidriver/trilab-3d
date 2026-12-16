/* ---- chemistry: periodic table (data: npm "periodic-table", ISC) ---- */
{
const FA='هیدروژن هلیم لیتیم بریلیم بور کربن نیتروژن اکسیژن فلوئور نئون سدیم منیزیم آلومینیم سیلیسیم فسفر گوگرد کلر آرگون پتاسیم کلسیم اسکاندیم تیتانیم وانادیم کروم منگنز آهن کبالت نیکل مس روی گالیم ژرمانیم آرسنیک سلنیم برم کریپتون روبیدیم استرانسیم ایتریم زیرکونیم نیوبیم مولیبدن تکنسیم روتنیم رودیم پالادیم نقره کادمیم ایندیم قلع آنتیموان تلوریم ید زنون سزیم باریم لانتان سریم پرازئودیمیم نئودیمیم پرومتیم ساماریم یوروپیم گادولینیم تربیم دیسپروزیم هولمیم اربیم تولیم ایتربیم لوتتیم هافنیم تانتال تنگستن رنیم اوسمیم ایریدیم پلاتین طلا جیوه تالیم سرب بیسموت پولونیم آستاتین رادون فرانسیم رادیم اکتینیم توریم پروتاکتینیم اورانیم نپتونیم پلوتونیم امریسیم کوریم برکلیم کالیفرنیم اینشتینیم فرمیم مندلیفیم نوبلیم لارنسیم رادرفوردیم دوبنیم سیبورگیم بوریم هاسیم مایتنریم دارمشتادیم رونتگنیم کوپرنیسیم نیهونیم فلروویم مسکوویم لیورموریم تنسین اوگانسون'.split(' ');
const CAT={'alkali metal':['#ff6b6b','فلز قلیایی'],'alkaline earth metal':['#ffa24d','فلز قلیایی خاکی'],'transition metal':['#ffd166','فلز واسطه'],'post-transition metal':['#8bd17c','فلز اصلی'],'metalloid':['#3fd0b0','شبه‌فلز'],'nonmetal':['#38c8ff','نافلز'],'halogen':['#6b8cff','هالوژن'],'noble gas':['#b06bff','گاز نجیب'],'lanthanoid':['#ff5ecf','لانتانید'],'actinoid':['#e0527a','اکتینید']};
const PROP={cat:null,en:[5,'الکترونگاتیوی','Electronegativity',''],ar:[6,'شعاع کووالانسی','Covalent radius','pm'],ie:[7,'انرژی یونش نخست','1st ionisation energy','kJ/mol']};
function place(z){if(z===1)return[1,1];if(z===2)return[1,18];if(z<=18){const p=z<=10?2:3,k=z-(p===2?2:10);return[p,k<=2?k:k+10]}if(z<=54){const p=z<=36?4:5;return[p,z-(p===4?18:36)]}
 const p=z<=86?6:7,k=z-(p===6?54:86);if(k<=2)return[p,k];if(k<=17)return[p+2.4,k];return[p,k-14]}
EXPS.push({id:'periodic',subj:'chem',lvl:0,glow:.15,floorY:-1.5,cam:{p:[0,22,16],t:[0,0,2]},
name:{fa:'جدول تناوبی',en:'Periodic Table'},tag:{fa:'۱۱۸ عنصر و روندهای تناوبی',en:'118 elements & periodic trends'},
desc:{fa:'ارتفاع هر ستون مقدار ویژگی انتخاب‌شده است. روی عنصر کلیک کنید. ستون‌های خاکستری یعنی داده‌ای ثبت نشده است.',en:'Column height shows the chosen property. Click an element. Grey columns have no data.'},
formula:'Z = protons ,  period = shells ,  group → valence',icon:'M3 4h3v16H3zM18 4h3v16h-3zM8 12h3v8H8zM13 12h3v8h-3z',
params:[PL('prop','ویژگی','Property',[['cat','دسته','Category'],['en','الکترونگاتیوی','Electronegativity'],['ar','شعاع کووالانسی','Covalent radius'],['ie','انرژی یونش','Ionisation energy']],'cat'),PR('z','عدد اتمی Z','Atomic number Z',1,118,1,26),PB('go','باز کردن در اتم بور','Open in Bohr atom','primary',true)],
init(S,C){const T=C.T;S.sel=Math.round(S.p.z);S.tiles=ELEMENTS.map(e=>{const[z,sym]=e,[p,g]=place(z),grp=new T.Group();grp.position.set((g-9.5)*1.05,0,(p-5.2)*1.1);
  const box=new T.Mesh(new T.BoxGeometry(.95,1,.95),new T.MeshStandardMaterial({roughness:.6,metalness:.1}));box.userData.z=z;
  const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle='#061020';x.textAlign='center';x.font='bold 60px sans-serif';x.fillText(sym,64,84);x.font='26px sans-serif';x.fillText(z,64,30);
  const lab=new T.Mesh(new T.PlaneGeometry(.95,.95),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));lab.rotation.x=-Math.PI/2;lab.userData.z=z;
  grp.add(box,lab);C.g.add(grp);return{e,box,lab}});this.paint(S)},
paint(S){const k=S.p.prop,i=PROP[k]&&PROP[k][0];const vals=i?ELEMENTS.map(e=>e[i]).filter(v=>v!=null):[],lo=Math.min(...vals),hi=Math.max(...vals);
 for(const t of S.tiles){const z=t.e[0];let h=.35,c;if(!i)c=(CAT[t.e[8]]||['#8a93b8'])[0];else{const v=t.e[i];if(v==null)c='#59607a';else{const u=(v-lo)/(hi-lo);h=.25+u*2.6;c='#'+new S.C.Color().setHSL(.62-.56*u,.85,.42).getHexString()}}
  if(z===S.sel)c='#ffffff';t.box.material.color.set(c);t.box.scale.y=h;t.box.position.y=h/2;t.lab.position.y=h+.01}},
update(){},
onParam(S){S.sel=Math.round(S.p.z);this.paint(S)},
pick(S,h,C){const z=h.object.userData.z;if(!z)return;S.sel=S.p.z=z;buildParams();this.paint(S);const e=ELEMENTS[z-1];C.api.note(z%8,{fa:FA[z-1]+' '+e[1],en:e[2]+' '+e[1]})},
primary(S,C){const e=ELEMENTS[S.sel-1];if(!ELS.some(x=>x[0]===e[1]))return toast(L({fa:'مدل بور فعلاً فقط H، He، Li، C، N، O، Ne و Na را دارد.',en:'The Bohr model currently covers H, He, Li, C, N, O, Ne and Na only.'}));
 PARAMS.bohr={...PARAMS.bohr,elem:e[1]};store.set('params',PARAMS);openExp(EXPS.find(x=>x.id==='bohr'))},
chart(S){const k=S.p.prop==='cat'?'en':S.p.prop,[i,fa,en,u]=PROP[k],v=ELEMENTS[S.sel-1][i];return{x:'Z',y:u,lines:[{name:{fa,en},color:'#3fe0a0',dots:true,pts:ELEMENTS.filter(e=>e[i]!=null).map(e=>[e[0],e[i]])},{color:'#ffffff',dots:true,pts:v==null?[]:[[S.sel,v],[S.sel+.6,v]]}]}},
read(S){const e=ELEMENTS[S.sel-1],v=(x,u='')=>x==null?'—':x+u;return[[{fa:'عنصر',en:'Element'},`${LANG==='fa'?FA[S.sel-1]:e[2]} (${e[1]}), Z=${e[0]}`],[{fa:'جرم اتمی',en:'Atomic mass'},e[3]],[{fa:'آرایش الکترونی',en:'Configuration'},"\u2066"+e[4]+"\u2069"],[{fa:'دسته',en:'Category'},LANG==='fa'?(CAT[e[8]]||[0,e[8]])[1]:e[8]],[{fa:'الکترونگاتیوی',en:'Electronegativity'},v(e[5])],[{fa:'شعاع کووالانسی / یونش',en:'Covalent radius / ionisation'},v(e[6],' pm')+' / '+v(e[7])]]},
energy:()=>.25});
const d=EXPS[EXPS.length-1],init=d.init;d.init=function(S,C){S.C=C.T;init.call(this,S,C)};
EXPS.unshift(EXPS.pop());
}
EXPS.sort((a,b)=>a.lvl-b.lvl);
