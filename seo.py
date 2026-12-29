"""Static, crawlable output: per-lesson pages, index fallback, sitemap, llms.txt."""
import re,json,html,datetime,subprocess
SITE='https://thechurchofzacidriver.github.io/trilab-3d/'
REPO='https://github.com/thechurchofzacidriver/trilab-3d'
MAIL='roodgoli@gmail.com'
LIC='https://creativecommons.org/licenses/by-nc/4.0/'
SUBJ={'math':('ریاضی','Math'),'phys':('فیزیک','Physics'),'chem':('شیمی','Chemistry'),'astro':('نجوم','Astronomy')}
esc=lambda s:html.escape(s,quote=True)
STR=r"'((?:[^'\\]|\\.)*)'"

def catalog(src):
    """Read id, subject, names, tags and descriptions from the experiment definitions."""
    starts=list(re.finditer(r"id:'(\w+)',[^\n]{0,40}?subj:'(\w+)'",src)); out=[]
    for n,m in enumerate(starts):
        chunk=src[m.end():starts[n+1].start() if n+1<len(starts) else len(src)]
        e={'id':m[1],'subj':m[2]}
        for k in ('name','tag','desc'):
            g=re.search(rf"\b{k}:\s*(?:\{{fa:{STR},\s*en:{STR}\}}|tag\(\s*{STR},\s*{STR}\s*\))",chunk)
            if not g: raise SystemExit(f'seo.py: no {k} for {m[1]}')
            e[k]={l:re.sub(r'\\(.)',r'\1',g[i] or g[i+2]) for i,l in ((1,'fa'),(2,'en'))}
        out.append(e)
    return out

def md(t):
    out=[];ul=False;q=None
    for raw in t.split('\n'):
        l=raw.strip()
        if ul and not l.startswith('- '): out.append('</ul>');ul=False
        if not l: continue
        if l.startswith('## '): out.append(f'<h2>{esc(l[3:])}</h2>')
        elif l.startswith('- '):
            if not ul: out.append('<ul>');ul=True
            out.append(f'<li>{esc(l[2:])}</li>')
        elif l.startswith('? '): q=l[2:]
        elif l.startswith('= ') and q: out.append(f'<h3>{esc(q)}</h3><p>{esc(l[2:])}</p>');q=None
        else: out.append(f'<p>{esc(l)}</p>')
    if ul: out.append('</ul>')
    return '\n'.join(out)

def ld(d): return '<script type="application/ld+json">'+json.dumps(d,ensure_ascii=False).replace('<','\\u003c')+'</script>'

def page(e,lang,text,date,who=None):
    fa=lang=='fa'; rev=('بازبینی دبیر: ' if fa else 'Teacher review: ')+(who or ('بازبینی‌نشده' if fa else 'not reviewed yet')); i=e['id']; url=lambda l:f"{SITE}x/{i}{'' if l=='fa' else '.en'}.html"
    name,desc=e['name'][lang],e['desc'][lang]; subj=SUBJ[e['subj']][0 if fa else 1]
    brand='پدیدار · TriLab 3D' if fa else 'TriLab 3D'
    data={'@context':'https://schema.org','@type':'LearningResource','name':name,'description':desc,'url':url(lang),'inLanguage':lang,
          'about':subj,'learningResourceType':'interactive simulation','isAccessibleForFree':True,'license':LIC,'dateModified':date,
          'isPartOf':{'@type':'WebSite','name':brand,'url':SITE}}
    return f'''<!DOCTYPE html>
<html lang="{lang}" dir="{'rtl' if fa else 'ltr'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(name)} — {esc(subj)} | {brand}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url(lang)}"><link rel="alternate" hreflang="fa" href="{url('fa')}"><link rel="alternate" hreflang="en" href="{url('en')}"><link rel="alternate" hreflang="x-default" href="{url('fa')}">
<meta property="og:title" content="{esc(name)} | {brand}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url(lang)}"><meta property="og:image" content="{SITE}og.png">
{ld(data)}
<style>body{{max-width:44rem;margin:auto;padding:1.5rem;font:16px/1.9 Vazirmatn,system-ui,sans-serif;background:#05070f;color:#eef1ff}}a{{color:#38c8ff}}.go{{display:inline-block;border:1px solid #38c8ff;border-radius:10px;padding:.4rem 1rem}}</style></head>
<body><nav><a href="../">{brand}</a> · <a href="{i}{'.en' if fa else ''}.html">{'English' if fa else 'فارسی'}</a></nav>
<main><h1>{esc(name)}</h1><p>{esc(desc)}</p><p><a class="go" href="../#{i}">{'باز کردن آزمایش سه‌بعدی' if fa else 'Open the 3D experiment'}</a></p>
{md(text)}
<p>{esc(rev)}</p></main>
<footer><p>{'متن درس: CC BY-NC 4.0' if fa else 'Lesson text: CC BY-NC 4.0'} · <a href="{REPO}">GitHub</a> · <a href="mailto:{MAIL}">{MAIL}</a> · {date}</p></footer></body></html>'''

def index_fallback(cat):
    out=['<section id="static" style="position:relative;z-index:9;background:#05070f;padding:24px;line-height:2">',
         '<h1>پدیدار | TriLab 3D — آزمایشگاه سه‌بعدی و تعاملی ریاضی، فیزیک، شیمی و نجوم</h1>',
         f'<p>{len(cat)} آزمایش با متن درس فارسی و انگلیسی. برای اجرای صحنه‌های سه‌بعدی، JavaScript و WebGL لازم است.</p>']
    for s,(fa,_) in SUBJ.items():
        out.append(f'<h2>{fa}</h2><ul>')
        out+=[f'<li><a href="x/{e["id"]}.html">{esc(e["name"]["fa"])}</a> (<a href="x/{e["id"]}.en.html" lang="en">{esc(e["name"]["en"])}</a>): {esc(e["desc"]["fa"])}</li>' for e in cat if e['subj']==s]
        out.append('</ul>')
    out.append('</section><script>document.getElementById("static").remove()</script>')
    return ''.join(out)

def write(R,out,src,content):
    cat=catalog(src)
    missing=[e['id'] for e in cat if not {'fa','en'}<=set(content.get(e['id'],{}))]
    if missing: raise SystemExit(f'seo.py: lessons missing for {missing}')
    try: date=subprocess.run(['git','log','-1','--format=%cs'],capture_output=True,text=True,check=True,cwd=R).stdout.strip()
    except Exception: date=datetime.date.today().isoformat()
    who=json.loads((R/'data/reviewers.json').read_text(encoding='utf8'))
    (out/'x').mkdir(exist_ok=True); urls=[SITE]
    for e in cat:
        for l in ('fa','en'):
            f=f"x/{e['id']}{'' if l=='fa' else '.en'}.html"
            (out/f).write_text(page(e,l,content[e['id']][l],date,who.get(e['id'])),encoding='utf8'); urls.append(SITE+f)
    (out/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        +''.join(f'<url><loc>{u}</loc><lastmod>{date}</lastmod></url>\n' for u in urls)+'</urlset>\n',encoding='utf8')
    head=f'# پدیدار · TriLab 3D\n\n> Interactive 3D lab for math, physics, chemistry and astronomy: {len(cat)} experiments with Persian and English lessons. Code: PolyForm Noncommercial 1.0.0. Lessons: CC BY-NC 4.0. Commercial use: {MAIL}. Updated {date}.\n'
    short=[head]; full=[head]
    for s,(fa,en) in SUBJ.items():
        short.append(f'\n## {en} · {fa}\n')
        for e in cat:
            if e['subj']!=s: continue
            short.append(f"- [{e['name']['en']} · {e['name']['fa']}]({SITE}x/{e['id']}.en.html): {e['desc']['en']}\n")
            for l in ('fa','en'):
                full.append(f"\n---\n# {e['name'][l]}\n{SITE}x/{e['id']}{'' if l=='fa' else '.en'}.html\n\n{e['desc'][l]}\n\n"+re.sub(r'^## ','### ',content[e['id']][l],flags=re.M))
    (out/'llms.txt').write_text(''.join(short)+f'\n## Full text\n\n- [All lessons]({SITE}llms-full.txt)\n',encoding='utf8')
    (out/'llms-full.txt').write_text(''.join(full),encoding='utf8')
    site={'@context':'https://schema.org','@type':'WebApplication','name':'پدیدار · TriLab 3D','url':SITE,'applicationCategory':'EducationalApplication',
          'operatingSystem':'Web','inLanguage':['fa','en'],'isAccessibleForFree':True,'dateModified':date}
    return cat,date,ld(site),index_fallback(cat)
