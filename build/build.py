import json, html, re, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from i18n import T
import legal_extra as LX
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pub = os.path.join(root, 'public')
esc = lambda s: html.escape(s, quote=True)
DE = {k: v[0] for k, v in T.items()}

TILES = [
 ('engage','M36 82 A24 24 0 1 0 84 82 A24 24 0 1 0 36 82 Z','M50 30 H70 L78 40 L60 58 L42 40 Z'),
 ('wedding','M18 62 A28 28 0 1 0 74 62 A28 28 0 1 0 18 62 Z M46 62 A28 28 0 1 0 102 62 A28 28 0 1 0 46 62 Z','M74 26 L79 33 L74 40 L69 33 Z'),
 ('ring','M28 74 A32 32 0 1 0 92 74 A32 32 0 1 0 28 74 Z','M60 22 L72 34 L60 46 L48 34 Z'),
 ('brace','M14 58 A46 26 0 1 0 106 58 A46 26 0 1 0 14 58 Z M24 58 A36 17 0 1 0 96 58 A36 17 0 1 0 24 58 Z','M30 74 l3 4 l-3 4 l-3 -4 Z M45 80 l3 4 l-3 4 l-3 -4 Z M60 82 l3 4 l-3 4 l-3 -4 Z M75 80 l3 4 l-3 4 l-3 -4 Z M90 74 l3 4 l-3 4 l-3 -4 Z'),
 ('ear','M38 14 V38 M82 14 V38','M38 38 C26 58 26 76 38 86 C50 76 50 58 38 38 Z M82 38 C70 58 70 76 82 86 C94 76 94 58 82 38 Z'),
 ('neck','M18 26 Q60 112 102 26','M60 68 L70 80 L60 98 L50 80 Z'),
]
tiles = ''
for k, d, a in TILES:
    tiles += f'''<a href="#anfertigung" class="tile" data-type="{k}"><svg class="ic" viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="#1A1212" stroke-width="1.6" stroke-linejoin="round"><path d="{d}"/><path d="{a}" fill="#D9BE90" stroke="#B98F55" stroke-width="1.2"/></svg><span><span class="tn"><span data-i18n="tile_{k}_n">{esc(DE['tile_'+k+'_n'])}</span><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="#7A1717" stroke-width="1.5" stroke-linecap="round" style="flex:none"><path d="M4 12 H20 M14 6 L20 12 L14 18"/></svg></span><span class="tx" data-i18n="tile_{k}_x">{esc(DE['tile_'+k+'_x'])}</span><span class="tg" data-i18n="tileGo">{esc(DE['tileGo'])}</span></span></a>\n'''
faq = ''
for i in range(1, 8):
    faq += f'<details><summary data-i18n="faq{i}q">{esc(DE[f"faq{i}q"])}</summary><p data-i18n="faq{i}a">{esc(DE[f"faq{i}a"])}</p></details>\n'

tpl = open(os.path.join(root, 'build/index.tpl.html'), encoding='utf-8').read()
tpl = tpl.replace('@@TILES@@', tiles).replace('@@FAQ@@', faq)
tpl = re.sub(r'@@(\w+)@@', lambda m: esc(DE[m.group(1)]), tpl)
open(os.path.join(pub, 'index.html'), 'w', encoding='utf-8').write(tpl)

# i18n.js
I = {'de': DE, 'en': {k: v[1] for k, v in T.items()}}
open(os.path.join(pub, 'js/i18n.js'), 'w', encoding='utf-8').write('window.I18N=' + json.dumps(I, ensure_ascii=False) + ';\n')

# Rechtsseiten
L = json.load(open(os.path.join(root, 'build/legal.json'), encoding='utf-8'))
L['dat'] = {'de': LX.DAT_DE, 'en': LX.DAT_EN}
L['agb'] = {'de': LX.AGB_DE, 'en': LX.AGB_EN}
pages = {'impressum': ('imp', 'Impressum', 'Legal notice'), 'datenschutz': ('dat', 'Datenschutz', 'Privacy policy'), 'agb': ('agb', 'AGB', 'Terms and conditions'), 'widerruf': ('wid', 'Widerruf', 'Cancellation policy')}
def blocks(lst):
    out = ''
    for t, s in lst:
        s = esc(s)
        s = re.sub(r'(https?://[^\s<]+?)([.,;:]?(?:\s|$))', r'<a href="\1" rel="noopener" style="text-decoration:underline">\1</a>\2', s)
        s = s.replace('info@brillanti.de', '<a href="mailto:info@brillanti.de" style="text-decoration:underline">info@brillanti.de</a>')
        out += {'h': f'<h1>{s}</h1>', 'sm': f'<h2>{s}</h2>', 'p': f'<p>{s}</p>'}[t] + '\n'
    return out
for fn, (key, de_t, en_t) in pages.items():
    page = f'''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{de_t} – BRILLANTI</title>
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="https://brillanti.de/{fn}.html">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/style.css">
</head>
<body>
<header class="site-header"><div class="hd-top"><a class="backlink" href="/" id="back">← Startseite</a><a class="logo" href="/" aria-label="BRILLANTI">BRILLANTI</a>
<div class="lang" role="group" aria-label="Sprache"><button type="button" data-lang="de" aria-pressed="true">DE</button><button type="button" data-lang="en" aria-pressed="false">EN</button></div></div><div style="height:10px"></div></header>
<main class="legal">
<div data-l="de">
{blocks(L[key]['de'])}</div>
<div data-l="en" hidden>
{blocks(L[key]['en'])}</div>
</main>
<script src="/js/legal.js"></script>
</body>
</html>'''
    open(os.path.join(pub, fn + '.html'), 'w', encoding='utf-8').write(page)

open(os.path.join(pub, 'robots.txt'), 'w').write('User-agent: *\nAllow: /\nSitemap: https://brillanti.de/sitemap.xml\n')
open(os.path.join(pub, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://brillanti.de/</loc></url></urlset>\n')
open(os.path.join(pub, 'favicon.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#7A1717"/><path d="M20 20h24l8 10-20 22-20-22z" fill="none" stroke="#D4B48C" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 30h40M20 20l6 10 6-10 6 10 6-10M26 30l6 22 6-22" fill="none" stroke="#D4B48C" stroke-width="1.8"/></svg>\n')
print('built')
