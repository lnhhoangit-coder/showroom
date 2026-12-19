from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
root=Path('.')
class Page(HTMLParser):
    def __init__(self,p):
        super().__init__(); self.nodes=[]; self.feed(p.read_text())
    def handle_starttag(self,t,a): self.nodes.append((t,dict(a)))
pages=list(root.glob('*.html'))
assert len(pages)==28, [p.name for p in pages]
for p in pages:
    doc=Page(p)
    assert any(t=='html' and a.get('lang')=='vi' for t,a in doc.nodes)
    assert any(t=='meta' and a.get('name')=='robots' and a.get('content')=='noindex, nofollow' for t,a in doc.nodes)
    ids=[a['id'] for t,a in doc.nodes if 'id' in a]
    assert len(ids)==len(set(ids))
    for t,a in doc.nodes:
        assert t!='form'
        for attr in ('href','src','poster'):
            url=a.get(attr)
            if not url: continue
            assert not any(x in url for x in ('checkout','customer-account','/admin'))
            u=urlsplit(url)
            if u.scheme or u.netloc: continue
            target=root/u.path if u.path else p
            assert target.is_file(),(p,url)
            if u.fragment: assert any(d.get('id')==u.fragment for _,d in Page(target).nodes),(p,url)
print(f'{len(pages)} pages verified: local assets, anchor links, no indexing and no customer forms')

catalog=Page(root/'san-pham.html')
cards=[a['data-product'] for t,a in catalog.nodes if t=='article' and 'data-product' in a]
assert len(cards)==25 and set(cards)=={'ca-phe','dac-san','qua-bieu'},cards
print('25 catalogue cards across all 3 product groups')
