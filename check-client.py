import runpy
from pathlib import Path
q=runpy.run_path('check.py'); Page=q['Page']
for p in Path('.').glob('*.html'):
 doc=Page(p)
 for t,a in doc.nodes:
  assert not (t=='a' and a.get('href','').startswith('cau-chuyen.html')),p
  assert not any(c in a.get('class','').split() for c in ('story-teaser','story-link','story-page')),p
home=Page(Path('index.html'))
links={a.get('href') for t,a in home.nodes if t=='a'}
assert {'https://zalo.me/0907029995','tel:+84907029995','https://m.me/100084456476146'}<=links
assert {'san-pham.html','#lien-he'}<=links or {'san-pham.html','index.html#lien-he'}<=links
print('Customer UI: product & contact only; hotline, Zalo and Messenger present')
