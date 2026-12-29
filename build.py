#!/usr/bin/env python3
"""Build dist/index.html: one self-contained, offline HTML file."""
import base64,json,subprocess,pathlib,re
R=pathlib.Path(__file__).parent
read=lambda p:(R/p).read_text(encoding='utf8')
content={}
for f in sorted((R/'content').glob('*.md')):
    i,lang,_=f.name.split('.'); content.setdefault(i,{})[lang]=f.read_text(encoding='utf8')
data=f"const CONTENT={json.dumps(content,ensure_ascii=False)};\nconst ELEMENTS={read('data/elements.json')};\nconst HRSTARS={read('data/hr_stars.json')};\nconst REVIEWERS={read('data/reviewers.json').strip()};\nconst CURRICULUM={read('data/curriculum.json').strip()};\n"
exps=''.join(read(f'src/experiments/{n}.js')+'\n' for n in ('batch1','periodic','em','thermo','calculus','probtrig','optics_acid','fields2','mech2','chem2','aero','astro','astro2','astro3','ai3d','vision2','vocoder'))
app=data+read('src/app.js').replace('/*EXPERIMENTS*/',exps).replace('/*KIT*/',read('src/kit.js')+read('src/engine.js')+read('src/son.js')+read('src/lab.js')+read('src/labs.js')+read('src/labs2.js')+read('src/labs3.js')+read('src/labs4.js')+read('src/labs5.js')+read('src/labs6.js')+read('src/labs7.js')+read('src/labs8.js')+read('src/labs9.js')+read('src/labs10.js'))
entry=R/'.entry.js'; entry.write_text(app,encoding='utf8')
js=subprocess.run(['npx','esbuild',str(entry),'--bundle','--minify','--format=iife','--charset=utf8'],capture_output=True,text=True,check=True,cwd=R).stdout
entry.unlink()
def pkg(name):
    for base in (R,R.parent):
        d=base/'node_modules/@fontsource'/name
        if d.exists(): return d
    raise SystemExit('run: npm install')
css=''
for name,weights,subs in [('vazirmatn',(400,500,700,800),('arabic','latin')),('space-grotesk',(400,700),('latin',)),('jetbrains-mono',(400,700),('latin','greek'))]:
    for w in weights:
        for block in re.findall(r'@font-face\s*{.*?}',(pkg(name)/f'{w}.css').read_text(),re.S):
            m=re.search(rf'files/({name}-({"|".join(subs)})-{w}-normal\.woff2)',block)
            if not m: continue
            b=base64.b64encode((pkg(name)/'files'/m[1]).read_bytes()).decode()
            css+=re.sub(r'src:[^;]+;',f"src:url(data:font/woff2;base64,{b}) format('woff2');",block)+'\n'
html=read('src/template.html').replace('<style>','<style>\n'+css,1).replace('/*APP*/',js.replace('</script','<\\/script'))
(R/'dist').mkdir(exist_ok=True)
import seo
cat,date,site_ld,fallback=seo.write(R,R/'dist',read('src/app.js')+exps,content)
html=html.replace('</head>',site_ld+'\n</head>',1).replace('<main>',fallback+'\n<main>',1).replace('__UPDATED__',date)
(R/'dist/index.html').write_text(html,encoding='utf8')
import shutil
for f in (R/'assets').glob('*'): shutil.copy(f,R/'dist'/f.name)
# experiment counts, read by the books page
n={s:len(re.findall(rf"subj:'{s}'",exps+read('src/app.js'))) for s in ('math','phys','chem','astro')}
n['total']=sum(n.values())
# subjects and branches, for the animated solid on the books page
kit,app_src=read('src/kit.js'),read('src/app.js')
js_data=kit[kit.index('const BRANCHES='):kit.index(']]};',kit.index('const BRANCHES='))+4]+'\n'+re.search(r'const SUBJ=\{.*?\}\};',app_src)[0]
n.update(json.loads(subprocess.run(['node','-e',js_data+';console.log(JSON.stringify({subjects:Object.entries(SUBJ).map(([id,v])=>({id,fa:v.fa,en:v.en,c:v.c})),branches:Object.entries(BRANCHES).flatMap(([s,l])=>l.map(b=>({s,fa:b[1],en:b[2]})))}))'],capture_output=True,text=True,check=True).stdout))
assert n['total']==len(cat),'catalog and stats disagree'
assert {e['id'] for e in cat}==set(content),'lessons without a catalog entry: '+str(set(content)^{e['id'] for e in cat})
(R/'dist/stats.json').write_text(json.dumps(n,ensure_ascii=False),encoding='utf8'); print(n)
print(len(html)//1024,'KB,',len(content),'lessons')
