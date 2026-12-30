# -*- coding: utf-8 -*-
# Build di produzione di sestante per GitHub Pages (sestante.nautargo.com)
import pathlib, re, shutil, subprocess, json, sys
ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT.parent / "sestante.jsx"
NM = ROOT.parent / "node_modules"
DIST = ROOT / "dist"
src = SRC.read_text(encoding="utf-8")
VERSION = re.search(r'const VERSION = "([\d.]+)"', src).group(1)
JS = f"sestante-{VERSION}.js"

# 1. caratteri in locale: nessuna richiesta a Google, funziona anche senza rete
FONTS = [("Space Grotesk", "space-grotesk", [400, 500, 600, 700]), ("Space Mono", "space-mono", [400, 700]), ("Poppins", "poppins", [600])]
faces, files = [], []
for fam, pkg, weights in FONTS:
    for w in weights:
        f = f"{pkg}-latin-{w}-normal.woff2"
        files.append((NM / "@fontsource" / pkg / "files" / f, f))
        faces.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:swap;src:url(fonts/{f}) format('woff2')}}")
imp = re.search(r"@import url\('https://fonts\.googleapis\.com[^\n]*?\);", src).group(0)
(ROOT / "sestante.build.jsx").write_text(src.replace(imp, "\n".join(faces)), encoding="utf-8")

# 2. un solo file JavaScript, minificato
if DIST.exists(): shutil.rmtree(DIST)
(DIST / "fonts").mkdir(parents=True)
subprocess.run([str(NM / ".bin" / "esbuild"), str(ROOT / "entry.jsx"), "--bundle", "--minify", "--format=iife",
                "--target=es2018", "--loader:.jsx=jsx", "--jsx=automatic", "--define:process.env.NODE_ENV=\"production\"",
                "--legal-comments=none", f"--outfile={DIST / JS}", "--log-level=warning"], check=True, cwd=str(ROOT.parent))
for s_, d in files: shutil.copy(s_, DIST / "fonts" / d)

# CIELO: la fascia blu in alto (barra di sistema). CARTA: il fondo chiaro dell'app, quello che resta sotto la carta.
# BUIO: il fondo della schermata di apertura; copre la pagina solo finché l'app non è partita, così non si vede un lampo chiaro prima né uno scuro dopo.
CIELO, CARTA, BUIO = "#0B1822", "#E9EDEC", "#040A11"
DESC = "Il tuo denaro in tre tempi: Passato, Presente, Futuro. Riserva, Fondi e Stelle, e il Punto per restare in rotta. Un'app nautargo, i dati restano sul tuo dispositivo."

# 3. pagina
(DIST / "index.html").write_text(f"""<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>sestante</title>
<meta name="description" content="{DESC}">
<meta name="theme-color" content="{CIELO}">
<meta name="color-scheme" content="light">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/svg+xml" href="favicon.svg">
<link rel="icon" type="image/png" sizes="192x192" href="icona-192.png">
<link rel="apple-touch-icon" href="icona-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="sestante">
<meta name="mobile-web-app-capable" content="yes">
<meta property="og:title" content="sestante">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="https://sestante.nautargo.com/icona-512.png">
<link rel="preload" href="fonts/space-grotesk-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/space-mono-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/poppins-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>html,body{{margin:0;background:{CARTA}}}#root:empty{{position:fixed;inset:0;background:{BUIO}}}</style>
</head>
<body>
<div id="root"></div>
<noscript><p style="position:relative;z-index:1;font-family:sans-serif;color:#E9EDEC;padding:24px">sestante ha bisogno di JavaScript attivo per funzionare.</p></noscript>
<script src="{JS}"></script>
</body>
</html>
""", encoding="utf-8")

# 4. manifest
(DIST / "manifest.webmanifest").write_text(json.dumps({
    "name": "sestante", "short_name": "sestante", "description": DESC, "lang": "it",
    "start_url": "./", "scope": "./", "display": "standalone", "orientation": "any",
    "background_color": BUIO, "theme_color": CIELO,
    "icons": [
        {"src": "icona-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icona-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icona-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
    ]
}, ensure_ascii=False, indent=2), encoding="utf-8")

# 5. service worker: prima la copia salvata, intanto aggiorna dalla rete
assets = ["./", "./index.html", f"./{JS}", "./manifest.webmanifest", "./favicon.svg", "./icona-192.png", "./icona-512.png", "./icona-180.png"] + [f"./fonts/{d}" for _, d in files]
(DIST / "sw.js").write_text(f"""/* sestante: copia per l'uso senza rete. Cambia VERSIONE a ogni pubblicazione. */
const VERSIONE = 'sestante-{VERSION}';
const FILE = {json.dumps(assets)};
self.addEventListener('install', e => {{
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
}});
self.addEventListener('activate', e => {{
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x !== VERSIONE).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
}});
self.addEventListener('fetch', e => {{
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r, {{ ignoreSearch: true }}).then(salvata => {{
    const rete = fetch(r).then(risposta => {{
      if (risposta && risposta.ok) {{ const copia = risposta.clone(); caches.open(VERSIONE).then(c => c.put(r, copia)); }}
      return risposta;
    }}).catch(() => salvata);
    return salvata || rete;
  }}));
}});
""", encoding="utf-8")

# 6. dominio e icone
(DIST / "CNAME").write_text("sestante.nautargo.com\n", encoding="utf-8")
# le icone non cambiano: si prendono dalla radice della repo; icons.py serve solo per ridisegnarle
RADICE = ROOT.parent.parent.parent
for n in ["favicon.svg", "icona-180.png", "icona-192.png", "icona-512.png", "icona-maskable-512.png"]:
    if (RADICE / n).exists(): shutil.copy(RADICE / n, DIST / n)
if "--icone" in sys.argv: subprocess.run(["python3", str(ROOT / "icons.py"), str(DIST)], check=True, cwd=str(ROOT))
print("build", VERSION, "ok:", sorted(p.name for p in DIST.iterdir()))
