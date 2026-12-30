"""Prove nel browser dei Lotti D ed E della 1.11.0 (Passato e Mese per mese).
Uso: python3 test/shoot111de.py LARGHEZZA ALTEZZA [cartella immagini]
Serve pkg/dist su http://localhost:8812 e state.json nella cartella da cui si lancia (python3 test/mkstate.py).
Dati preparati oltre a state.json: una spesa di oggi con la nota "Pizzeria da Gino" da 25,50, tre righe di Storia,
una pausa, un importo diverso, un Fondo fuori conto e una Cometa con una voce (per vedere i quattro blocchi,
le celle segnate e il riquadro "In programma")."""
import datetime as dt, json, os, re, sys
from playwright.sync_api import sync_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); tag = f"v111de_{W}x{H}"
if W >= 1100: print(f"{W}x{H}: da 1.100 px c'è la plancia, questo script prova la disposizione del telefono. Usa test/shoot111g.py"); sys.exit(0)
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
st0["cfg"]["funds"].append({"id": "pac", "name": "ETF mondo", "icon": "gain", "color": "#6E9DC4", "rule": {"kind": "calendar", "value": 100}, "cap": "accumulate", "state": "active", "star": None, "out": True})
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
tit = pg.locator(".sky .per").first.inner_text()
ok("media: mesi completi, senza quello in corso", tit.startswith("Media mensile, ultimi 12 mesi"), tit)
shot(pg, "01_passato_media")
pg.click(".avgsel .pills >> text=3"); pg.wait_for_timeout(250)
ok("media: ultimi 3 mesi", pg.locator(".sky .per").first.inner_text() == "Media mensile, ultimi 3 mesi")
pg.click(".seg >> text=Settimane"); pg.wait_for_timeout(350)
ok("media: settimane 4, 8, 13, 26", pills() == ["4", "8", "13", "26"] and "settimane" in pg.inner_text(".avgsel") and "Media delle ultime" in pg.inner_text(".avgsel"), pills())
pg.locator(".pchart .avgcol").click(); pg.wait_for_timeout(250)
ok("media: ultime 13 settimane", pg.locator(".sky .per").first.inner_text() == "Media settimanale, ultime 13 settimane", pg.locator(".sky .per").first.inner_text())
pg.click(".seg >> text=Anni"); pg.wait_for_timeout(350)
ok("media: anni 1, 2, 3, 5", pills() == ["1", "2", "3", "5"] and "anni" in pg.inner_text(".avgsel"), pills())
pg.locator(".pchart .avgcol").click(); pg.wait_for_timeout(250)
tit = pg.locator(".sky .per").first.inner_text()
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
ok("cerca: sulla carta accanto a Per voce / Elenco, export nella fascia", pg.evaluate("""() => { const a = document.querySelector(".paper .cercabtn[aria-label='Cerca nei movimenti']"), b = document.querySelector(".sky .icobtn[aria-label='Esporta i movimenti']");
  return !!a && !!b && a.nextElementSibling === document.querySelector(".pasttools .seg") && Math.abs(a.getBoundingClientRect().top + a.getBoundingClientRect().height / 2 - a.nextElementSibling.getBoundingClientRect().top - a.nextElementSibling.getBoundingClientRect().height / 2) < 3; }"""))
pg.click("[aria-label='Cerca nei movimenti']"); pg.wait_for_timeout(500)
ok("cerca: foglio con testo, periodo, tipo, voce", pg.locator(".sheet h3:text-is('Cerca')").count() == 1 and pg.locator(".sheet .cercain input").count() == 1
   and pg.locator(".sheet .seg button").count() == 2 and pg.locator(".sheet .cercatipo button").all_inner_texts() == ["Tutto", "Entrate", "Uscite", "Modifiche al Piano"]
   and pg.locator(".sheet select[aria-label='Voce']").count() == 1)
mese = [t for t in st0["txs"] if t["kind"] in ("in", "out") and t["date"][:7] == ym(0)]
tot = lambda: pg.evaluate("() => { const c = document.querySelector('.sheet .cercatot'), h = c.querySelector('.hintb'); if (h) h.style.display = 'none'; const t = c.innerText; if (h) h.style.display = ''; return t; }")   # senza la "i" della nuvoletta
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
pg.click("[aria-label='Cerca nei movimenti']"); pg.wait_for_timeout(450)
ok("cerca: chiuso e riaperto riparte pulito", pg.locator(".sheet .cercain input").input_value() == "")
topclose(pg)
# =================== LOTTO E: Mese per mese ===================
LARGO = W >= 1100
pg.click(".nb >> text=Futuro"); pg.wait_for_timeout(500)
pg.click(".distbtn"); pg.wait_for_timeout(800)
geo = lambda: pg.evaluate("""() => { const w = document.querySelector('.mwrap'), n = w.querySelector('th.now').getBoundingClientRect(), c = w.querySelector('th.c0').getBoundingClientRect(), r = w.getBoundingClientRect(),
  p = document.querySelector('.mpan').getBoundingClientRect(), s = document.querySelector('.mside'), sr = s ? s.getBoundingClientRect() : null;
  return { left: w.scrollLeft, top: w.scrollTop, max: w.scrollWidth - w.clientWidth, now: n.left + n.width / 2, nowTop: n.top, c0l: c.left, c0r: c.right, c0w: c.width, wl: r.left, wr: r.left + w.clientWidth,
    pl: p.left, pr: p.right, pt: p.top, pb: p.bottom, sl: sr && sr.left, sr: sr && sr.right, sw: sr && sr.width, vw: innerWidth, vh: innerHeight }; }""")
riga = lambda nome: pg.locator(f".mt tr.it:has(th .nm:text-is('{nome}'))")
g = geo()
# ---------- punti 35-36: scorrimento, prima colonna ferma, apertura centrata ----------
ok("tabella: si apre il foglio Mese per mese", pg.locator(".mpmsheet h3:text-is('Mese per mese')").count() == 1 and pg.locator(".mt").count() == 1)
ok("tabella: mesi passati a sinistra e Piano a destra, da scorrere", g["left"] > 100 and g["max"] - g["left"] > 100, g)
ok("tabella: all'apertura è centrata sul mese in corso", abs(g["now"] - (g["c0r"] + g["wr"]) / 2) <= 3, [g["now"], (g["c0r"] + g["wr"]) / 2])
heads = pg.locator(".mt .mh th:not(.c0)").all_inner_texts()
ok("tabella: intestazioni nov-26 con effettivo, in corso, piano", all(re.fullmatch(r"[a-z]{3}-\d\d\s+(effettivo|in corso|piano)", h) for h in heads) and re.sub(r"\s+", " ", pg.inner_text(".mt .mh th.now")) == f"{dash(ym(0))} in corso"
   and len(pg.locator(".mt .mh th.past").all_inner_texts()) == 12 and pg.locator(".mt .mh th.plan").count() == 12, heads[:4])
ok("tabella: blocchi Entrate, Ai Fondi, Alle Stelle, Investimenti", [t.strip() for t in pg.locator(".mt tr.grp th").all_inner_texts()] == ["Entrate", "Ai Fondi", "Alle Stelle", "Investimenti"], pg.locator(".mt tr.grp th").all_inner_texts())
shot(pg, "10_mpm_apertura")
if LARGO:
    ok("largo: la tabella prende la larghezza dello schermo, col riquadro a fianco", g["pl"] <= 30 and g["sr"] >= W - 30 and g["sl"] > g["pr"] and g["pr"] - g["pl"] > W * .7 and 220 <= g["sw"] <= 320 and g["pb"] >= H - 30, g)
    ok("largo: riquadro In programma con la pausa, l'importo diverso e la scadenza", pg.inner_text(".mside h3") == "In programma" and f"Pausa da {dash(ym(2))}" in pg.inner_text(".mside") and f"400,00 solo a {dash(ym(3))}" in pg.inner_text(".mside")
       and "Bollo auto 240,00" in pg.inner_text(".mside"), pg.inner_text(".mside"))
    ok("largo: la Storia nel riquadro", "Storia" in pg.inner_text(".mside h4") and pg.locator(".mside .ev.st").count() == 3 and "Svago e uscite: pausa" in pg.locator(".mside .ev.st").first.inner_text())
    ok("largo: niente esce dal riquadro a fianco", pg.evaluate("document.querySelector('.msb').scrollWidth <= document.querySelector('.msb').clientWidth + 1"))
else:
    ok("stretto: niente riquadro a fianco, il foglio sta nello schermo", pg.locator(".mside").count() == 0 and g["pl"] >= -1 and g["pr"] <= W + 1 and g["pb"] <= H + 1, g)
    ok("stretto: la prima colonna lascia spazio ad almeno due mesi", (g["wr"] - g["c0r"]) >= 2 * 80 and g["c0w"] <= 140, g)
ok("tabella: la testata del foglio non esce in larghezza", pg.evaluate("(() => { const h = document.querySelector('.mpan > .mhd'); return h.scrollWidth <= h.clientWidth + 1; })()"))
pg.evaluate("document.querySelector('.mwrap').scrollLeft += 260"); pg.wait_for_timeout(300)
g2 = geo()
ok("tabella: scorrendo la prima colonna resta ferma e i mesi si muovono", abs(g2["c0l"] - g["c0l"]) < 1 and abs((g["now"] - g2["now"]) - 260) < 2, [g["c0l"], g2["c0l"], g["now"], g2["now"]])
ok("tabella: lontano dal mese in corso compare il ritorno", pg.inner_text(".mt .prec").strip() == "al mese in corso")
pg.click(".mt .prec"); pg.wait_for_timeout(900)
ok("tabella: il ritorno riporta al mese in corso", abs(geo()["left"] - g["left"]) <= 2 and pg.inner_text(".mt .prec").strip() == "mesi prima", [geo()["left"], g["left"]])
pg.click(".mt .prec"); pg.wait_for_timeout(900)
ok("tabella: mesi prima scorre verso il passato", geo()["left"] < g["left"] - 100, [geo()["left"], g["left"]])
shot(pg, "11_mpm_mesi_prima")
pg.evaluate("document.querySelector('.mwrap').scrollLeft = 0"); pg.wait_for_timeout(300)
ok("tabella: in fondo a sinistra il primo mese passato sta accanto alla prima colonna", abs(pg.locator(".mt .mh th.past").first.bounding_box()["x"] - geo()["c0r"]) < 2)
pg.evaluate("(() => { const w = document.querySelector('.mwrap'); w.scrollLeft = w.scrollWidth; w.scrollTop = 60; })()"); pg.wait_for_timeout(300)
g3 = geo()
ok("tabella: scorrendo in giù le intestazioni restano ferme", (g3["top"] == 0 or abs(pg.locator(".mt .mh th.c0").bounding_box()["y"] - pg.locator(".mwrap").bounding_box()["y"]) < 2))
pg.evaluate("document.querySelector('.mwrap').scrollTop = 0"); pg.click(".mt .prec"); pg.wait_for_timeout(900)

# ---------- punto 37: blocchi richiudibili ----------
n_fondi = pg.locator(".mt tbody.g-funds tr.it").count()
tot_prima = pg.locator(".mt tbody.g-funds tr.grp td.now").inner_text()
pg.click(".mt tbody.g-funds tr.grp th button"); pg.wait_for_timeout(350); salvato(pg)
ok("blocchi: Ai Fondi si chiude e resta la riga di totale", n_fondi == 5 and pg.locator(".mt tbody.g-funds.shut tr.it").count() == 0 and pg.locator(".mt tbody.g-funds tr.grp td.now").inner_text() == tot_prima
   and pg.locator(".mt tbody.g-stars tr.it").count() == 3 and S(pg)["cfg"]["collapsed"].get("mFunds") is True)
shot(pg, "12_mpm_blocco_chiuso")
pg.click(".mt tbody.g-funds tr.grp th button"); pg.wait_for_timeout(350)
ok("blocchi: si riapre", pg.locator(".mt tbody.g-funds tr.it").count() == 5)

# ---------- punto 38: righe finali ----------
stile = pg.evaluate("""() => { const cs = (q) => getComputedStyle(document.querySelector(q)); const a = cs('.mt tr.tot.dl td.plan'), b = cs('.mt tr.tot.rs td.plan'), c = cs('.mt tbody.g-funds tr.it td.plan');
  return { dlTop: a.borderTopColor, dlBg: a.backgroundColor, dlW: a.borderTopWidth, rsBg: b.backgroundColor, rsCol: b.color, itBg: c.backgroundColor, dlCol: a.color }; }""")
ok("righe finali: Restano liberi con il bordo verde, Riserva su fascia piena", stile["dlTop"] == "rgb(47, 145, 132)" and stile["dlW"] == "2px" and stile["rsBg"] not in (stile["dlBg"], stile["itBg"]) and stile["rsCol"] != stile["dlCol"], stile)
ok("righe finali: testi", "Restano liberi" in pg.inner_text(".mt tr.tot.dl th") and "entrate meno assegnazioni" in pg.inner_text(".mt tr.tot.dl th") and "Riserva a fine mese" in pg.inner_text(".mt tr.tot.rs th"))

# ---------- punto 39: celle segnate e legenda ----------
ok("celle: pausa sui tre mesi, importo diverso, scadenza", riga("Svago e uscite").locator("td.plan.m-pause").count() == 3 and riga("Auto").locator("td.plan.m-over").inner_text().strip() == "400,00"
   and riga("Ricorrenze").locator("td.m-due").count() >= 1 and "pausa" in riga("Svago e uscite").locator("td.m-pause").first.inner_text())
leg = pg.inner_text(".mlg")
ok("celle: legenda in basso", all(k in leg for k in ("pausa", "importo diverso solo quel mese", "scadenza di una ricorrenza")) and pg.locator(".mlg").bounding_box()["y"] + pg.locator(".mlg").bounding_box()["height"] <= H + 1
   and pg.evaluate("document.querySelector('.mlg').scrollWidth <= document.querySelector('.mlg').clientWidth + 1"), leg)

# ---------- punto 17 dalla tabella nuova: eccezione da una cella ----------
celle = riga("Spesa alimentare").locator("td.tap")
ok("eccezione: le celle future di un Fondo si toccano", celle.count() == 12 and riga("Entrate mensili").locator("td.tap").count() == 0)
celle.nth(1).scroll_into_view_if_needed(); pg.wait_for_timeout(250); prima = geo()["left"]
tot_p, lib_p = num(pg.locator(".mt tbody.g-funds tr.grp td.plan").nth(1).inner_text()), num(pg.locator(".mt tr.tot.dl td.plan").nth(1).inner_text())
celle.nth(1).click(); pg.wait_for_timeout(500)
ok("eccezione: foglio con il mese nel titolo", pg.locator(f".sheet h3:text-is('Spesa alimentare - {dash(ym(2))}')").count() == 1, pg.locator(".sheet h3").all_inner_texts())
pg.click(".sheet .oversh >> text=Importo diverso"); pg.wait_for_timeout(200)
campo = pg.locator(".sheet .oversh .field input"); campo.click(); pg.wait_for_timeout(120); pg.keyboard.type("450", delay=25); pg.wait_for_timeout(150)
shot(pg, "13_mpm_eccezione")
pg.locator(".sheet .ft .btn").last.click(); pg.wait_for_timeout(600); salvato(pg)
f1 = [f for f in S(pg)["cfg"]["funds"] if f["id"] == "f1"][0]
ok("eccezione: importo diverso salvato", f1.get("plan", {}).get("over") == {ym(2): 450}, f1.get("plan"))
ok("eccezione: si torna alla tabella, la cella è segnata", pg.locator(".mt").count() == 1 and "m-over" in celle.nth(1).get_attribute("class") and celle.nth(1).inner_text().strip() == "450,00", celle.nth(1).inner_text())
ok("eccezione: la tabella è rimasta dov'era", abs(geo()["left"] - prima) <= 2, [geo()["left"], prima])
tot_d, lib_d = num(pg.locator(".mt tbody.g-funds tr.grp td.plan").nth(1).inner_text()), num(pg.locator(".mt tr.tot.dl td.plan").nth(1).inner_text())
ok("eccezione: il totale del blocco e i liberi seguono", abs(tot_d - (tot_p + 150)) < .01 and abs(lib_d - (lib_p - 150)) < .01, [tot_p, tot_d, lib_p, lib_d])
if LARGO:
    ok("largo: l'eccezione nuova compare in In programma e nella Storia", f"450,00 solo a {dash(ym(2))}" in pg.inner_text(".mside") and pg.locator(".mside .ev.st").count() == 4 and "Spesa alimentare" in pg.locator(".mside .ev.st").first.inner_text(), pg.inner_text(".mside"))
shot(pg, "14_mpm_dopo")
celle.nth(1).click(); pg.wait_for_timeout(500)
pg.click(".sheet .oversh >> text=Togli l'eccezione"); pg.wait_for_timeout(600); salvato(pg)
f1 = [f for f in S(pg)["cfg"]["funds"] if f["id"] == "f1"][0]
ok("eccezione: si toglie dalla stessa cella", f1["plan"]["over"] == {} and celle.nth(1).inner_text().strip() == "300,00" and "m-over" not in celle.nth(1).get_attribute("class"), f1["plan"])

# ---------- orizzonte, chiusura ----------
pg.click(".mhd .pills >> text=24"); pg.wait_for_timeout(500)
ok("orizzonte: 24 mesi di Piano", pg.locator(".mt .mh th.plan").count() == 24)
pg.click(".mhd .pills >> text=6"); pg.wait_for_timeout(500)
ok("orizzonte: 6 mesi di Piano", pg.locator(".mt .mh th.plan").count() == 6)
if LARGO:
    larg = pg.evaluate("[document.querySelector('.mt').getBoundingClientRect().width, document.querySelector('.mwrap').clientWidth]")
    ok("largo: la tabella non resta mai più stretta del riquadro", larg[0] >= larg[1] - 12, larg)
shot(pg, "15_mpm_6_mesi")
pg.click(".mhd .pills >> text=12"); pg.wait_for_timeout(400)
pg.click(".mpan .mhd button[aria-label='Chiudi']"); pg.wait_for_timeout(450)
ok("tabella: si chiude dalla X", pg.locator(".mpmsheet").count() == 0 and pg.locator(".ovl").count() == 0)
pg.click(".distbtn"); pg.wait_for_timeout(800)
ok("tabella: riaperta, di nuovo centrata sul mese in corso", abs(geo()["now"] - (geo()["c0r"] + geo()["wr"]) / 2) <= 3)
pg.click(".mpan .mhd button[aria-label='Chiudi']"); pg.wait_for_timeout(450)
ok("pagina non piu' larga dello schermo", pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
print(f"{tag}: {n_ok} ok, errori: {errs}")
b.close(); p.stop(); sys.exit(1 if errs else 0)
