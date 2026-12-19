import runpy
from pathlib import Path
check=runpy.run_path('check.py'); Page=check['Page']
home=Page(Path('index.html'))
classes={c for _,a in home.nodes for c in a.get('class','').split()}
assert {'hero-art','hero-text','art-label','group-copy','group-note'}<=classes
assert any(t=='a' and a.get('href')=='san-pham.html?nhom=ca-phe' for t,a in home.nodes)
assert 'TM luxury edition' in Path('style.css').read_text()
print('Premium homepage structure verified')
