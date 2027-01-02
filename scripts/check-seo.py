"""Verify sitemap/canonical/alternate consistency on a production Astro build."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, urljoin, unquote
import xml.etree.ElementTree as ET
import json
import re
from datetime import datetime

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.title = ''
        self.in_title = False
        self.meta = {}
        self.canonical = ''
        self.alternates = []
        self.related = False
        self.lang = ''
        self.reels = []
        self.headings, self.links, self.media = [], [], []
        self.ids, self.missing_alt = set(), []
        self.schema = 0
        self.json_ld = []
        self.schema_text = None
        self.feed(path.read_text(encoding='utf-8'))
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == 'html': self.lang = d.get('lang')
        if tag == 'a' and 'data-reel' in d: self.reels.append(d['href'])
        if tag == 'title': self.in_title = True
        if tag in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6'): self.headings.append(int(tag[1]))
        if 'id' in d: self.ids.add(d['id'])
        if tag == 'a' and d.get('href'): self.links.append(d['href'])
        if tag == 'img' and 'alt' not in d: self.missing_alt.append(d.get('src'))
        if tag in ('img', 'source', 'video', 'script') and d.get('src'): self.media.append(d['src'])
        if tag == 'video' and d.get('poster'): self.media.append(d['poster'])
        if tag == 'link' and d.get('rel') == 'stylesheet': self.media.append(d['href'])
        if tag == 'script' and d.get('type') == 'application/ld+json':
            self.schema += 1
            self.schema_text = []
        if tag == 'meta' and 'name' in d: self.meta[d['name']] = d.get('content', '')
        if tag == 'link' and d.get('rel') == 'canonical': self.canonical = d['href']
        if tag == 'link' and 'hreflang' in d: self.alternates.append((d['hreflang'], d['href']))
        if tag == 'a' and 'data-related-service' in d: self.related = True
    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False
        if tag == 'script' and self.schema_text is not None:
            self.json_ld.append(json.loads(''.join(self.schema_text)))
            self.schema_text = None
    def handle_data(self, data):
        if self.in_title: self.title += data
        if self.schema_text is not None: self.schema_text.append(data)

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

inbound = Counter()
for url, p in pages.items():
    assert p.headings.count(1) == 1, (url, 'h1', p.headings)
    assert not any(b > a + 1 for a, b in zip(p.headings, p.headings[1:])), (url, 'heading hierarchy')
    assert not p.missing_alt, (url, 'missing alt', p.missing_alt)
    assert p.schema, (url, 'missing structured data')
    for href in p.links + p.media:
        target = urlparse(urljoin(url, href))
        if target.netloc != 'saysmiledent.github.io' or not target.path.startswith('/SaySmile/'):
            continue
        file = root / unquote(target.path.removeprefix('/SaySmile/'))
        assert file.is_file() or (file / 'index.html').is_file(), (url, 'broken link/asset', href)
        canonical = target._replace(query='', fragment='').geturl()
        if href in p.links and canonical in pages:
            if canonical != url: inbound[canonical] += 1
            if target.fragment:
                assert unquote(target.fragment) in pages[canonical].ids, (url, 'missing fragment', href)
assert not (urls - set(inbound)), ('orphan pages', urls - set(inbound))
assert (root / '404.html').is_file(), 'Missing custom 404'
assert 'Sitemap: https://saysmiledent.github.io/SaySmile/sitemap-index.xml' in (root / 'robots.txt').read_text()
print('All indexable pages: heading hierarchy, alt attributes, structured data, internal links/assets, fragments, and inbound links validated.')

# Validate every nested VideoObject, not just top-level JSON-LD graphs.
def video_objects(value):
    if isinstance(value, dict):
        types = value.get('@type', [])
        if types == 'VideoObject' or isinstance(types, list) and 'VideoObject' in types:
            yield value
        for child in value.values():
            yield from video_objects(child)
    elif isinstance(value, list):
        for child in value:
            yield from video_objects(child)

# A unique post may be linked from its own language only. Hosted Persian
# reels have a topic page instead of a direct Instagram button in the article.
post_pages = {}
for url, page in pages.items():
    for link in page.reels:
        assert '/articles/' in url and page.lang in ('ru', 'fa'), url
        assert re.fullmatch(r'https://www\.instagram\.com/reel/[\w-]+/', link), link
        assert link not in post_pages, ('duplicate article reel', link)
        post_pages[link] = url

video_count = 0
for url, page in pages.items():
    for graph in page.json_ld:
        for video in video_objects(graph):
            upload = video.get('uploadDate')
            assert isinstance(upload, str) and re.fullmatch(
                r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})', upload
            ), (url, 'invalid or missing timezone in video uploadDate', upload)
            timestamp = datetime.fromisoformat(upload.replace('Z', '+00:00'))
            assert timestamp.utcoffset() is not None, (url, 'video timezone missing')
            assert video.get('inLanguage') == page.lang, (url, 'wrong video language')
            assert re.fullmatch(r'PT[1-9]\d*(?:\.\d+)?S', video['duration']), (url, video['duration'])
            assert video['sameAs'] in page.links, (url, 'missing original link')
            player = video['embedUrl']
            assert player not in urls, (player, 'player should be outside sitemap')
            assert re.fullmatch(r'https://saysmiledent\.github\.io/SaySmile/embed/[\w-]+/', player), player
            player_page = Page(root / urlparse(player).path.removeprefix('/SaySmile/') / 'index.html')
            assert 'noindex' in player_page.meta.get('robots', '') and player_page.lang == page.lang, player
            for asset in (video['contentUrl'], *video['thumbnailUrl']):
                assert asset in [urljoin(player, src) for src in player_page.media], (player, asset)
                assert asset in [urljoin(url, src) for src in page.media], (url, asset)
            video_count += 1
print(f'{video_count} VideoObject publication timestamps validated (ISO 8601 with timezone).')
