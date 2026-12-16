#!/usr/bin/env python3
"""data/hr_stars.json from the HYG v4.1 catalogue (CC BY-SA 4.0).  usage: python3 tools/make_hr.py path/to/hygdata_v41.csv"""
import csv,json,sys,pathlib
def f(x):
    try: return float(x)
    except ValueError: return None
rows=[s for s in csv.DictReader(open(sys.argv[1],encoding='utf8')) if s['id']!='0' and f(s['ci']) is not None and f(s['dist']) and f(s['dist'])<1e5 and f(s['absmag']) is not None]
keep=[s for s in rows if f(s['dist'])<=25 or f(s['mag'])<=4.5]
NAMED=[('sirius','proper','Sirius'),('vega','proper','Vega'),('arcturus','proper','Arcturus'),('aldebaran','proper','Aldebaran'),('betelgeuse','proper','Betelgeuse'),('rigel','proper','Rigel'),('antares','proper','Antares'),('spica','proper','Spica'),('deneb','proper','Deneb'),('proxima','proper','Proxima Centauri'),('barnard','proper',"Barnard's Star"),('eri40b','gl','Gl 166B')]
named={k:next(i for i,s in enumerate(keep) if s[col]==v) for k,col,v in NAMED}
out={'source':'HYG database v4.1, David Nash (astronexus), compiled from Hipparcos, Yale Bright Star and Gliese catalogues','url':'https://codeberg.org/astronexus/hyg','license':'CC BY-SA 4.0','columns':['B-V','M_V','distance_pc'],'named':named,
     'stars':[[round(f(s['ci']),3),round(f(s['absmag']),2),round(f(s['dist']),2)] for s in keep]}
p=pathlib.Path(__file__).parent.parent/'data/hr_stars.json'
p.write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False),encoding='utf8'); print(len(keep),'stars',p.stat().st_size,'bytes',named)
