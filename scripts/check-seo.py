"""Verify sitemap/canonical/alternate consistency on a production Astro build."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import xml.etree.ElementTree as ET

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.title = ''
        self.in_title = False
        self.meta = {}
        self.canonical = ''
        self.alternates = []
        self.related = False
        self.feed(path.read_text(encoding='utf-8'))
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == 'title': self.in_title = True
        if tag == 'meta' and 'name' in d: self.meta[d['name']] = d.get('content', '')
        if tag == 'link' and d.get('rel') == 'canonical': self.canonical = d['href']
        if tag == 'link' and 'hreflang' in d: self.alternates.append((d['hreflang'], d['href']))
        if tag == 'a' and 'data-related-service' in d: self.related = True
    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False
    def handle_data(self, data):
        if self.in_title: self.title += data

root = Path('dist')
ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9', 'x': 'http://www.w3.org/1999/xhtml'}
index = ET.parse(root / 'sitemap-index.xml')
entries = []
for loc in index.findall('.//s:loc', ns):
    entries.extend(ET.parse(root / loc.text.rsplit('/',1)[1]).findall('s:url', ns))
urls = {n.find('s:loc', ns).text for n in entries}
assert len(urls) == len(entries), 'Duplicate sitemap URLs'
pages = {}
for url in urls:
    path = urlparse(url).path.removeprefix('/SaySmile/')
    p = Page(root / path / 'index.html')
    assert p.canonical == url, (url, p.canonical)
    assert 'noindex' not in p.meta.get('robots',''), url
    assert p.title and p.meta.get('description'), url
    assert all(href in urls for _, href in p.alternates), (url,p.alternates)
    pages[url] = p
for url, p in pages.items():
    for _, href in p.alternates:
        assert url in dict(pages[href].alternates).values(), (url,href)
for n in entries:
    for a in n.findall('x:link', ns):
        assert a.attrib['href'] in urls, a.attrib
for name, data in [('title',[p.title for p in pages.values()]), ('description',[p.meta['description'] for p in pages.values()])]:
    duplicates = [v for v,n in Counter(data).items() if n > 1]
    assert not duplicates, (name, duplicates)
articles = [p for u,p in pages.items() if '/articles/' in u and not u.endswith('/articles/')]
print(f'{len(urls)} indexable URLs validated; {len(articles)} articles; {sum(p.related for p in articles)} with related treatment links.')
