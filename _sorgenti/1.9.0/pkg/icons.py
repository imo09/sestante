# Icone dell'app, dal marchio: cielo Inchiostro, massa Nebbia, stella Ottone. Tre valori, nessun gradiente.
from playwright.sync_api import sync_playwright
import pathlib, sys
INK, NEB, OTT = "#0E1D2A", "#E9EDEC", "#E8A867"
inner = f'''<path d="M-2 43.5 A 84 84 0 0 1 66 53.5 L66 66 L-2 66 Z" fill="{NEB}"/>
<circle cx="45.5" cy="29" r="8.2" fill="{OTT}"/>'''
def svg(size, bleed, k=1.0):
    clip = '' if bleed else '<clipPath id="c"><rect width="64" height="64" rx="15"/></clipPath>'
    g = f'<g transform="translate(32 32) scale({k}) translate(-32 -32)">{inner}</g>'
    body = f'<rect width="64" height="64" fill="{INK}"/>{g}'
    if not bleed: body = f'<g clip-path="url(#c)">{body}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 64 64"><defs>{clip}</defs>{body}</svg>'
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
jobs = [("icona-192.png", 192, False, 1), ("icona-512.png", 512, False, 1), ("icona-180.png", 180, True, 1), ("icona-maskable-512.png", 512, True, 1)]
p = sync_playwright().start(); b = p.chromium.launch(); pg = b.new_page()
for name, size, bleed, k in jobs:
    pg.set_viewport_size({"width": size, "height": size})
    pg.set_content(f'<html><body style="margin:0;background:transparent">{svg(size, bleed, k)}</body></html>')
    pg.locator("svg").screenshot(path=str(out / name), omit_background=True)
(out / "favicon.svg").write_text(svg(64, False), encoding="utf-8")
b.close(); p.stop(); print("icone:", [j[0] for j in jobs] + ["favicon.svg"])
