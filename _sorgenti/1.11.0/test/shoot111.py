"""Prove nel browser delle novità 1.11.0. Uso: python3 test/shoot111.py LARGHEZZA ALTEZZA [cartella immagini]
Serve pkg/dist su http://localhost:8812 e state.json nella cartella da cui si lancia (python3 test/mkstate.py)."""
import json, os, sys
from playwright.sync_api import sync_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); tag = f"v111_{W}x{H}"
if W >= 1100: print(f"{W}x{H}: da 1.100 px c'è la plancia, questo script prova la disposizione del telefono. Usa test/shoot111g.py"); sys.exit(0)
IMG = sys.argv[3] if len(sys.argv) > 3 else "shots"
state = open("state.json").read()
p = sync_playwright().start(); b = p.chromium.launch(); errs = []; n_ok = 0
def ctx():
    c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=1)
    c.add_init_script(f"try{{if(!localStorage.getItem('sestante-v15'))localStorage.setItem('sestante-v15', {json.dumps(state)})}}catch(e){{}}")
    pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    pg.goto("http://localhost:8812/"); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(700); return pg
def shot(pg, n, **k): os.makedirs(IMG, exist_ok=True); pg.screenshot(path=os.path.join(IMG, f"{tag}_{n}.png"), **k)
def ok(nome, cond, info=""):
    global n_ok
    if cond: n_ok += 1
    else: errs.append(f"FALLITO: {nome} {info}")
def topclose(pg):   # un tocco sul velo, in alto a sinistra: vale anche quando l'app non occupa tutta la finestra
    for _ in range(6):
        if not pg.locator(".ovl").count(): return
        pg.locator(".ovl").last.click(position={"x": 70, "y": 24}); pg.wait_for_timeout(350)
    raise SystemExit("il foglio non si chiude")

pg = ctx()
shot(pg, "presente")

# ---------- punto 9: il + sull'icona del Fondo e' un disegno centrato, non un carattere ----------
badge = pg.evaluate("""() => { const e = document.querySelector('.fund .ico.quick'), s = getComputedStyle(e, '::after');
  return { content: s.content, w: s.width, h: s.height, img: s.backgroundImage, pos: s.backgroundPosition, rep: s.backgroundRepeat, r: e.getBoundingClientRect().toJSON() }; }""")
ok("badge: nessun carattere", badge["content"] in ('""', "''"), badge["content"])
ok("badge: cerchio da 17 px", badge["w"] == "17px" and badge["h"] == "17px", badge)
ok("badge: disegno centrato", "svg" in badge["img"] and badge["pos"] == "50% 50%" and badge["rep"] == "no-repeat", badge)
r = badge["r"]; clip = {"x": r["right"] - 16, "y": r["bottom"] - 16, "width": 26, "height": 26}
c2 = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=4)   # solo per guardare il badge da vicino
c2.add_init_script(f"try{{if(!localStorage.getItem('sestante-v15'))localStorage.setItem('sestante-v15', {json.dumps(state)})}}catch(e){{}}")
z = c2.new_page(); z.goto("http://localhost:8812/"); z.wait_for_timeout(1300); z.click(".splash"); z.wait_for_timeout(700)
os.makedirs(IMG, exist_ok=True); z.screenshot(path=os.path.join(IMG, f"{tag}_badge.png"), clip=clip); c2.close()

# ---------- punto 10: "dalla Riserva" prende il posto del saldo, i riquadri non cambiano altezza ----------
box = """() => [...document.querySelectorAll('.sheet .dest button')].map(e => { const r = e.getBoundingClientRect(), bl = e.querySelector('.bl');
  return { h: r.height, top: r.top, righe: e.children.length, over: e.classList.contains('over'), testo: bl.textContent, rosso: getComputedStyle(bl).color,
    dentro: bl.getBoundingClientRect().bottom <= r.bottom + .5 && [...bl.children].every(s => s.scrollWidth <= bl.clientWidth + 1) }; })"""
tasti = "() => [...document.querySelectorAll('.sheet .keypad button')].map(e => Math.round(e.getBoundingClientRect().top))"
pg.click(".addb"); pg.wait_for_timeout(500)
prima, t0 = pg.evaluate(box), pg.evaluate(tasti)
for k in "9999": pg.click(f".sheet .keypad button >> text='{k}' >> nth=0"); pg.wait_for_timeout(60)
pg.wait_for_timeout(200); dopo, t1 = pg.evaluate(box), pg.evaluate(tasti)
shot(pg, "spesa_riserva")
ok("spesa: c'e' almeno un Fondo che non basta", any(x["over"] for x in dopo))
ok("spesa: riquadri alti uguali, prima e dopo", len({x["h"] for x in prima + dopo}) == 1, sorted({x["h"] for x in prima + dopo}))
ok("spesa: nessuna riga in piu' nei riquadri", all(x["righe"] == 3 for x in prima + dopo), [x["righe"] for x in dopo])
ok("spesa: riquadri e tasti fermi", [x["top"] for x in prima] == [x["top"] for x in dopo] and t0 == t1)
ok("spesa: il saldo diventa -X dalla Riserva", all(x["testo"].startswith("-") and x["testo"].endswith("dalla Riserva") for x in dopo if x["over"]), [x["testo"] for x in dopo])
ok("spesa: avviso in rosso e dentro il riquadro", all(x["rosso"] == "rgb(180, 84, 74)" and x["dentro"] for x in dopo if x["over"]), [(x["rosso"], x["dentro"]) for x in dopo])
ok("spesa: chi basta mostra il saldo", all("Riserva" not in x["testo"] for x in dopo if not x["over"]))
topclose(pg)

# ---------- punto 11: il pulsante del foglio si abilita mentre si scrive l'importo ----------
pg.click("button[aria-label='Aggiungi Fondi']"); pg.wait_for_timeout(500)
pg.fill(".sheet input.inp >> nth=0", "Prova traguardo")
crea = pg.locator(".sheet .ft .btn")
ok("traguardo: con il nome il Fondo si puo' creare", crea.is_enabled())
pg.click(".sheet .card >> text=Traguardo"); pg.wait_for_timeout(250)
ok("traguardo: senza cifra il pulsante e' spento", crea.is_disabled())
campo = pg.locator(".sheet .field:has(> label:text-is('Traguardo')) input")
campo.click(); pg.wait_for_timeout(120); pg.keyboard.type("1500", delay=40); pg.wait_for_timeout(150)
ok("traguardo: il fuoco resta nel campo", campo.evaluate("e => document.activeElement === e"))
ok("traguardo: il pulsante si accende mentre si scrive", crea.is_enabled())
shot(pg, "traguardo")
for _ in range(4): pg.keyboard.press("Backspace")
pg.wait_for_timeout(150); ok("traguardo: cancellando la cifra si spegne", crea.is_disabled())
pg.keyboard.type("1500,5"); pg.wait_for_timeout(150); crea.click(); pg.wait_for_timeout(500)
st = json.loads(pg.evaluate("localStorage.getItem('sestante-v15')"))
nuova = [f for f in st["cfg"]["funds"] if f["name"] == "Prova traguardo"]
ok("traguardo: nasce una Stella con la cifra scritta", len(nuova) == 1 and nuova[0]["star"] and nuova[0]["star"]["target"] == 1500.5, nuova)
topclose(pg)

ok("pagina non piu' larga dello schermo", pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
print(f"{tag}: {n_ok} ok, errori: {errs}")
b.close(); p.stop(); sys.exit(1 if errs else 0)
