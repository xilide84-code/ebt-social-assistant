#!/usr/bin/env python3
"""Check a URL's Facebook link preview (Open Graph) before sharing.
Usage: python3 /workspace/tools/fbcheck.py <article-url>"""
import sys, io, re, urllib.request, urllib.error
from html.parser import HTMLParser
from urllib.parse import urljoin
from PIL import Image

UA = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'

BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36'
NOTES = []

def fetch(url, limit=None):
    last = None
    for ua in (UA, BROWSER):
        req = urllib.request.Request(url, headers={'User-Agent': ua})
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                if ua == BROWSER:
                    NOTES.append(f'{url} blocked the Facebook-style request ({last}) but loaded as a normal browser. Real Facebook may still get through, but check your security/firewall plugin if previews fail.')
                data = r.read(limit) if limit else r.read()
                return r.status, r.geturl(), r.headers.get('Content-Type', ''), data
        except urllib.error.HTTPError as e:
            last = e.code
    raise RuntimeError(f'{url} returned HTTP {last} even as a normal browser.')

class Meta(HTMLParser):
    def __init__(self):
        super().__init__(); self.tags = {}; self.title = None; self._t = False
    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag == 'meta':
            k = a.get('property') or a.get('name')
            if k and 'content' in a: self.tags.setdefault(k.lower(), a['content'])
        elif tag == 'link' and a.get('rel') == 'canonical':
            self.tags.setdefault('canonical', a.get('href'))
        elif tag == 'title': self._t = True
    def handle_data(self, d):
        if self._t and self.title is None: self.title = d.strip()
    def handle_endtag(self, tag):
        if tag == 'title': self._t = False

def main(url):
    ok, warn = [], []
    st, final, ctype, html = fetch(url)
    print(f'URL:        {url}\nFinal URL:  {final}\nStatus:     {st}')
    if st != 200: warn.append(f'Page returned status {st}.')
    p = Meta(); p.feed(html.decode('utf-8', 'replace'))
    t = p.tags
    title = t.get('og:title'); desc = t.get('og:description'); img = t.get('og:image')
    print(f'og:title:   {title}\nog:desc:    {desc}\nog:image:   {img}\nog:url:     {t.get("og:url")}\nog:type:    {t.get("og:type")}')
    if not title: warn.append('No og:title (Facebook will fall back to the <title> tag).')
    elif len(title) > 88: warn.append(f'og:title is {len(title)} characters; Facebook may cut it off.')
    if not desc: warn.append('No og:description.')
    if not img:
        warn.append('No og:image, so the post will have no picture.')
    else:
        iu = urljoin(final, img)
        try:
            ist, _, ict, idata = fetch(iu)
            im = Image.open(io.BytesIO(idata)); w, h = im.size; fmt = im.format
            kb = len(idata) // 1024
            print(f'Image:      {w}x{h} {fmt}, {kb} KB, status {ist}, type {ict}')
            if ist != 200: warn.append(f'Image returned status {ist}.')
            if fmt == 'WEBP': warn.append('Image is WebP. Facebook often fails to show WebP previews; use a JPEG.')
            if fmt not in ('JPEG', 'PNG', 'GIF', 'WEBP'): warn.append(f'Unusual image format {fmt}.')
            if w < 600 or h < 315: warn.append(f'Image is {w}x{h}; Facebook wants at least 600x315 (1200x630 is best) for a large preview.')
            r = w / h
            if not 1.7 <= r <= 2.1: warn.append(f'Image ratio is {r:.2f}:1; Facebook crops to about 1.91:1, so edges may get cut.')
            if kb > 8000: warn.append('Image is over 8 MB; Facebook may skip it.')
            if not iu.startswith('https://'): warn.append('Image URL is not https.')
            if t.get('og:image:width') and t.get('og:image:width') != str(w):
                warn.append(f'og:image:width says {t.get("og:image:width")} but the real width is {w}.')
        except Exception as e:
            warn.append(f'Could not load the image: {e}')
    print()
    for n in NOTES: print('NOTE:', n)
    if warn:
        print('PROBLEMS:'); [print(' -', x) for x in warn]
    else:
        print('All good: the preview should show the title, description and image correctly.')

if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    main(sys.argv[1])
