"""Prove nel browser dei Lotti D ed E della 1.11.0 (Passato e Mese per mese).
Uso: python3 test/shoot111de.py LARGHEZZA ALTEZZA [cartella immagini]
Serve pkg/dist su http://localhost:8812 e state.json nella cartella da cui si lancia (python3 test/mkstate.py).
Dati preparati oltre a state.json: una spesa di oggi con la nota "Pizzeria da Gino" da 25,50, tre righe di Storia,
una pausa e una Cometa con una voce (per vedere le celle segnate e il riquadro "In programma")."""
import datetime as dt, json, os, re, sys
from playwright.sync_api import sync_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); tag = f"v111de_{W}x{H}"
IMG = sys.argv[3] if len(sys.argv) > 3 else "shots"
today = dt.date.today()
def ym(n):
    m = today.year * 12 + today.month - 1 + n
    return f"{m // 12}-{m % 12 + 1:02d}"
MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"]
def dash(s): return f"{MESI[int(s[5:7]) - 1]}-{s[2:4]}"
st0 = json.load(open("state.json"))
st0["txs"].append({"id": "pizza", "kind": "out", "amount": 25.5, "date": today.isoformat(), "fundId": "f4", "note": "Pizzeria da Gino", "seq": 100})
def riga(i, kind, ref, text, giorni): return {"id": f"lg{i}", "at": (dt.datetime.now() - dt.timedelta(days=giorni)).isoformat(timespec="seconds"), "kind": kind, "ref": ref, "text": text}
st0["cfg"]["log"] = [riga(1, "amount", "f2", "Casa e affitto: da 580,00 al mese a 600,00 al mese", 40), riga(2, "refill", None, "Giorno di ricarica: da giorno 27 a giorno 1", 9),
                     riga(3, "plan", "f4", f"Svago e uscite: pausa da {dash(ym(2))} ad {dash(ym(4))}", 0)]
for f in st0["cfg"]["funds"]:
    if f["id"] == "f4": f["plan"] = {"from": None, "pauses": [{"from": ym(2), "to": ym(4)}], "over": {}}
    if f["id"] == "f5": f["plan"] = {"from": None, "pauses": [], "over": {ym(3): 400}}
st0["cfg"]["funds"].append({"id": "co", "kind": "comet", "name": "Ricorrenze", "icon": "star", "color": "#9A8FC4", "rule": {"kind": "calendar", "value": 0}, "cap": "accumulate", "state": "active", "star": None})
st0["cfg"]["fixed"].append({"id": "x9", "name": "Bollo auto", "amount": 240, "fundId": "co", "unit": "month", "every": 12, "months": None, "start": ym(5) + "-10", "until": None, "active": True, "auto": True, "lastApplied": today.isoformat()})
state = json.dumps(st0)
n_in = len([t for t in st0["txs"] if t["kind"] == "in"]); n_premio = len([t for t in st0["txs"] if t.get("incomeId") == "i2"])
primo = min(t["date"] for t in st0["txs"])
anno_completo = primo <= f"{today.year - 1}-01-01"
p = sync_playwright().start(); b = p.chromium.launch(); errs = []; n_ok = 0
def ctx():
    c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=1, has_touch=True)
    c.add_init_script(f"try{{if(!localStorage.getItem('sestante-v15'))localStorage.setItem('sestante-v15', {json.dumps(state)})}}catch(e){{}}")
    pg = c.new_page(); pg.set_default_timeout(8000); pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    pg.goto("http://localhost:8812/"); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(700); return pg
def shot(pg, n, **k): os.makedirs(IMG, exist_ok=True); pg.screenshot(path=os.path.join(IMG, f"{tag}_{n}.png"), **k)
def ok(nome, cond, info=""):
    global n_ok
    if cond: n_ok += 1
    else: errs.append(f"FALLITO: {nome} {info}")
def topclose(pg):
    for _ in range(8):
        if not pg.locator(".ovl").count(): return
        pg.locator(".ovl").last.click(position={"x": 70, "y": 6}); pg.wait_for_timeout(350)
    raise SystemExit("il foglio non si chiude")
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('sestante-v15')"))
def salvato(pg): pg.wait_for_timeout(900)   # il salvataggio e' ritardato di qualche decimo
def num(s): return float(s.replace(".", "").replace(",", "."))
def dentro(pg, sel):   # niente esce in larghezza dal riquadro
    return pg.evaluate("""(q) => [...document.querySelectorAll(q)].every(e => { const r = e.getBoundingClientRect();
      return [...e.querySelectorAll('*')].every(c => { const x = c.getBoundingClientRect(); return x.width === 0 || (x.left >= r.left - 1 && x.right <= r.right + 1); }); })""", sel)

pg = ctx()

# =================== LOTTO D: Passato ===================
pg.click(".nb >> text=Passato"); pg.wait_for_timeout(500)
pills = lambda: pg.locator(".avgsel .pills button").all_inner_texts()
# ---------- punto 26: media nell'unita' del grafico ----------
ok("media: mesi 3, 6, 12, 24 e 12 acceso", pills() == ["3", "6", "12", "24"] and pg.inner_text(".avgsel .pills button.on") == "12" and "mesi" in pg.inner_text(".avgsel"), pills())
pg.locator(".pchart .avgcol").click(); pg.wait_for_timeout(250)
tit = pg.locator(".content .card .t-s.b").first.inner_text()
ok("media: mesi completi, senza quello in corso", tit.startswith("Media mensile, ultimi 12 mesi"), tit)
shot(pg, "01_passato_media")
pg.click(".avgsel .pills >> text=3"); pg.wait_for_timeout(250)
ok("media: ultimi 3 mesi", pg.locator(".content .card .t-s.b").first.inner_text() == "Media mensile, ultimi 3 mesi")
pg.click(".seg >> text=Settimane"); pg.wait_for_timeout(350)
ok("media: settimane 4, 8, 13, 26", pills() == ["4", "8", "13", "26"] and "settimane" in pg.inner_text(".avgsel") and "Media delle ultime" in pg.inner_text(".avgsel"), pills())
pg.locator(".pchart .avgcol").click(); pg.wait_for_timeout(250)
ok("media: ultime 13 settimane", pg.locator(".content .card .t-s.b").first.inner_text() == "Media settimanale, ultime 13 settimane", pg.locator(".content .card .t-s.b").first.inner_text())
pg.click(".seg >> text=Anni"); pg.wait_for_timeout(350)
ok("media: anni 1, 2, 3, 5", pills() == ["1", "2", "3", "5"] and "anni" in pg.inner_text(".avgsel"), pills())
pg.locator(".pchart .avgcol").click(); pg.wait_for_timeout(250)
tit = pg.locator(".content .card .t-s.b").first.inner_text()
if anno_completo:
    ok("media: anni completi", tit.startswith("Media annua, ultim") and pg.locator(".tag.proj").count() == 0, tit)
else:
    ok("media: senza un anno completo, proiezione annua", tit.startswith("Proiezione annua, media di") and tit.endswith("per 12") and pg.inner_text(".tag.proj") == "proiezione annua"
       and "proiez." in pg.text_content(".pchart .avgcol") and "Saldo annuo" in pg.inner_text(".content"), tit)
ok("media: il selettore non esce dal riquadro", pg.evaluate("document.querySelector('.avgsel').scrollWidth <= document.querySelector('.avgsel').clientWidth + 1"))
shot(pg, "02_passato_anni")
pg.click(".seg >> text=Mesi"); pg.wait_for_timeout(350)

# ---------- punto 29: la scala segue le colonne visibili ----------
hi = lambda: float(pg.get_attribute(".pchart", "data-hi"))
asse = lambda: pg.locator(".pchart > svg text.ax").all_text_contents()
hi_dx, asse_dx = hi(), asse()
pg.evaluate("document.querySelector('.pchart .scr').scrollLeft = 0"); pg.wait_for_timeout(450)
hi_sx, asse_sx = hi(), asse()
ok("scala: a sinistra, senza mesi pieni, il massimo scende", hi_sx < hi_dx and asse_sx != asse_dx, [hi_sx, hi_dx])
shot(pg, "03_scala_sinistra")
pg.evaluate("const e = document.querySelector('.pchart .scr'); e.scrollLeft = e.scrollWidth"); pg.wait_for_timeout(450)
ok("scala: tornando a destra risale", hi() == hi_dx and asse() == asse_dx, [hi(), hi_dx])
alte = pg.evaluate("""() => { const s = document.querySelector('.pchart .scr'), r = s.getBoundingClientRect();
  return [...s.querySelectorAll('rect.hbar')].filter(b => { const x = b.getBoundingClientRect(); return x.right > r.left && x.left < r.right; }).every(b => b.getBoundingClientRect().top >= r.top - 1); }""")
ok("scala: le colonne visibili stanno dentro il grafico", alte)
piu_alta = pg.evaluate("Math.max(...[...document.querySelectorAll('.pchart .scr rect.hbar')].map(b => b.getBoundingClientRect().height))")
ok("scala: le colonne sono colonne vere, alte quanto il valore", piu_alta > 184 * .5, piu_alta)

# ---------- punto 28: maniglia a tre altezze ----------
alt = lambda: pg.locator(".pchart > svg").bounding_box()["height"]
grip = pg.locator(".hgrip")
ok("maniglia: c'e', sul bordo inferiore del grafico, altezza media", grip.count() == 1 and alt() == 184 and grip.get_attribute("aria-valuenow") == "1"
   and abs(grip.bounding_box()["y"] - (pg.locator(".pchart").bounding_box()["y"] + 184)) < 3, alt())
def centro(): bb = grip.bounding_box(); return bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2
x, y = centro()
pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x, y + 20, steps=3); pg.mouse.move(x, y + 58, steps=4)
ok("maniglia col mouse: il grafico segue mentre si trascina", abs(alt() - (184 + 58)) <= 2, alt())
pg.mouse.up(); pg.wait_for_timeout(350); salvato(pg)
ok("maniglia col mouse: si aggancia all'altezza alta", alt() == 256 and S(pg)["cfg"]["ui"]["histH"] == 2, [alt(), S(pg)["cfg"]["ui"]])
shot(pg, "04_grafico_alto")
# col dito: tocchi veri, mandati dal protocollo del browser
cdp = pg.context.new_cdp_session(pg)
def dito(tipo, x, y): cdp.send("Input.dispatchTouchEvent", {"type": tipo, "touchPoints": [] if tipo == "touchEnd" else [{"x": x, "y": y}]}); pg.wait_for_timeout(40)
grip.scroll_into_view_if_needed(); x, y = centro(); top0 = pg.evaluate("document.querySelector('.content').scrollTop")
dito("touchStart", x, y)
for k in (10, 30, 60, 90, 110): dito("touchMove", x, y - k)
ok("maniglia col dito: il grafico segue e la pagina non scorre", abs(alt() - (256 - 110)) <= 2 and pg.evaluate("document.querySelector('.content').scrollTop") == top0, alt())
dito("touchEnd", x, y - 110); pg.wait_for_timeout(350); salvato(pg)
ok("maniglia col dito: si aggancia all'altezza bassa", alt() == 132 and S(pg)["cfg"]["ui"]["histH"] == 0, [alt(), S(pg)["cfg"]["ui"]])
shot(pg, "05_grafico_basso")
x, y = centro(); pg.mouse.click(x, y); pg.wait_for_timeout(350)
ok("maniglia: un tocco passa all'altezza successiva", alt() == 184)
grip.focus(); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(250)
ok("maniglia: anche da tastiera", alt() == 256 and grip.get_attribute("aria-valuetext") == "alta")
pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(250); salvato(pg)
pg.reload(); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(700); pg.click(".nb >> text=Passato"); pg.wait_for_timeout(500)
ok("maniglia: l'altezza scelta resta dopo aver riaperto", alt() == 184 and S(pg)["cfg"]["ui"]["histH"] == 1)

# ---------- punto 27: Cerca ----------
ok("cerca: lente accanto all'export", pg.evaluate("""() => { const a = document.querySelector(".icobtn[aria-label='Cerca nei movimenti']"), b = document.querySelector(".icobtn[aria-label='Esporta i movimenti']");
  return !!a && !!b && a.nextElementSibling === b; }"""))
pg.click(".icobtn[aria-label='Cerca nei movimenti']"); pg.wait_for_timeout(500)
ok("cerca: foglio con testo, periodo, tipo, voce", pg.locator(".sheet h3:text-is('Cerca')").count() == 1 and pg.locator(".sheet .cercain input").count() == 1
   and pg.locator(".sheet .seg button").count() == 2 and pg.locator(".sheet .cercatipo button").all_inner_texts() == ["Tutto", "Entrate", "Uscite", "Modifiche al Piano"]
   and pg.locator(".sheet select[aria-label='Voce']").count() == 1)
mese = [t for t in st0["txs"] if t["kind"] in ("in", "out") and t["date"][:7] == ym(0)]
tot = lambda: pg.inner_text(".sheet .cercatot")
ok("cerca: parte dal periodo scelto, con i conti in testa", tot().startswith(f"{len(mese)} movimenti") and all(k in tot() for k in ("Entrate", "Uscite", "Saldo")), tot())
pg.locator(".sheet .cercain input").fill("pizzeria"); pg.wait_for_timeout(300)
ok("cerca: sulla nota", tot().startswith("1 movimento") and "25,50" in tot() and "-25,50" in pg.inner_text(".sheet .cercaris") and "Pizzeria da Gino" in pg.inner_text(".sheet .cercaris"), tot())
shot(pg, "06_cerca_nota")
pg.locator(".sheet .cercain input").fill("25,5"); pg.wait_for_timeout(300)
ok("cerca: sull'importo", "Pizzeria da Gino" in pg.inner_text(".sheet .cercaris"))
pg.locator(".sheet .cercain input").fill("svago"); pg.wait_for_timeout(300)
n_svago_mese = len([t for t in mese if t.get("fundId") == "f4"])
ok("cerca: sul nome del Fondo, nel periodo", tot().startswith(f"{n_svago_mese} movimenti") and "1 modifica al Piano" in tot(), tot())
pg.click(".sheet .seg >> text=Tutto lo storico"); pg.wait_for_timeout(300)
n_svago = len([t for t in st0["txs"] if t.get("fundId") == "f4" and t["kind"] == "out"])
ok("cerca: su tutto lo storico", tot().startswith(f"{n_svago} movimenti"), tot())
pg.locator(".sheet .cercain .icobtn").click(); pg.wait_for_timeout(250)
pg.click(".sheet .cercatipo >> text=Entrate"); pg.wait_for_timeout(300)
ok("cerca: filtro Entrate", tot().startswith(f"{n_in} movimenti") and "0,00" in tot() and pg.locator(".sheet .cercaris .inline .num:not(.pos)").count() == 0, tot())
pg.select_option(".sheet select[aria-label='Voce']", label="Premio"); pg.wait_for_timeout(300)
ok("cerca: filtro per voce", tot().startswith(f"{n_premio} moviment") and num(re.search(r"Entrate\s*([\d.,]+)", tot()).group(1)) == 1800 * n_premio, tot())
date = pg.locator(".sheet .cercaris .dayh").all_inner_texts()
ok("cerca: risultati per giorno, in ordine di data", len(date) == n_premio and pg.locator(".sheet .cercaris .inline").count() == n_premio, date)
shot(pg, "07_cerca_filtri")
pg.select_option(".sheet select[aria-label='Voce']", value=""); pg.click(".sheet .cercatipo >> text=Modifiche al Piano"); pg.wait_for_timeout(300)
ok("cerca: modifiche al Piano, la Storia", tot().strip() == "3 modifiche al Piano" and pg.locator(".sheet .cercaris .logrow").count() == 3 and "Giorno di ricarica" in pg.inner_text(".sheet .cercaris"), tot())
pg.locator(".sheet .cercain input").fill("pausa"); pg.wait_for_timeout(300)
ok("cerca: dentro la Storia", tot().strip() == "1 modifica al Piano" and "Svago e uscite: pausa" in pg.inner_text(".sheet .cercaris"))
shot(pg, "08_cerca_storia")
pg.locator(".sheet .cercain input").fill("nientedelgenere"); pg.wait_for_timeout(300)
ok("cerca: niente di trovato", "Niente di trovato" in pg.inner_text(".sheet") and tot().strip() == "0 modifiche al Piano")
pg.click(".sheet .cercatipo >> text=Tutto"); pg.locator(".sheet .cercain input").fill("gino"); pg.wait_for_timeout(300)
pg.locator(".sheet .cercaris .inline").first.click(); pg.wait_for_timeout(450)
ok("cerca: un risultato apre il movimento", pg.locator(".sheet .cercain").count() == 0 and "Pizzeria da Gino" in pg.evaluate("[...document.querySelectorAll('.sheet input')].map(e => e.value).join('|') + document.querySelector('.sheet').textContent"))
pg.locator(".ovl").last.click(position={"x": 70, "y": 6}); pg.wait_for_timeout(450)
ok("cerca: tornando si ritrova la ricerca", pg.locator(".sheet .cercain input").input_value() == "gino" and tot().startswith("1 movimento"))
ok("cerca: niente esce dal foglio", pg.evaluate("document.querySelector('.sheet .bd').scrollWidth <= document.querySelector('.sheet .bd').clientWidth + 1"))
topclose(pg)
pg.click(".icobtn[aria-label='Cerca nei movimenti']"); pg.wait_for_timeout(450)
ok("cerca: chiuso e riaperto riparte pulito", pg.locator(".sheet .cercain input").input_value() == "")
topclose(pg)
#E#
ok("pagina non piu' larga dello schermo", pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
print(f"{tag}: {n_ok} ok, errori: {errs}")
b.close(); p.stop(); sys.exit(1 if errs else 0)
