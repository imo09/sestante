"""Prove nel browser del Lotto C della 1.11.0 (Presente, Fondi, Stelle, entrate).
Uso: python3 test/shoot111c.py LARGHEZZA ALTEZZA [cartella immagini]
Serve pkg/dist su http://localhost:8812 e state.json nella cartella da cui si lancia (python3 test/mkstate.py).
Tutto nasce dallo schermo: una pausa, un'eccezione di un mese, un Fondo fuori conto con il valore di oggi,
la Cometa con due voci, un'entrata "La registro io" con un incasso, la correzione di un'entrata automatica.
L'unico dato preparato e' un'entrata automatica arrivata oggi con la sua stima (di norma la crea l'app nel suo giorno)."""
import datetime as dt, json, os, re, sys
from playwright.sync_api import sync_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); tag = f"v111c_{W}x{H}"
if W >= 1100: print(f"{W}x{H}: da 1.100 px c'è la plancia, questo script prova la disposizione del telefono. Usa test/shoot111g.py"); sys.exit(0)
IMG = sys.argv[3] if len(sys.argv) > 3 else "shots"
today = dt.date.today()
def ym(n):
    m = today.year * 12 + today.month - 1 + n
    return f"{m // 12}-{m % 12 + 1:02d}"
MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"]
def dash(s): return f"{MESI[int(s[5:7]) - 1]}-{s[2:4]}"
st0 = json.load(open("state.json"))
st0["txs"] = [t for t in st0["txs"] if not (t.get("incomeId") == "i1" and t["date"][:7] == ym(0))]
st0["txs"].append({"id": "in-prova-oggi", "kind": "in", "amount": 2150, "est": 2150, "date": today.isoformat(), "incomeId": "i1", "note": "Entrate mensili", "seq": 1})
st0["cfg"]["incomes"][0]["lastApplied"] = today.isoformat()
state = json.dumps(st0)
p = sync_playwright().start(); b = p.chromium.launch(); errs = []; n_ok = 0
def ctx():
    c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=1)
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
        if pg.locator(".ovl.mpmovl").count():   # Mese per mese (tabella nuova): su schermo largo copre tutto, si chiude dalla X
            pg.click(".mpan .mhd button[aria-label='Chiudi']"); pg.wait_for_timeout(350); continue
        pg.locator(".ovl").last.click(position={"x": 70, "y": 24}); pg.wait_for_timeout(350)
    raise SystemExit("il foglio non si chiude")
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('sestante-v15')"))
def salvato(pg): pg.wait_for_timeout(900)   # il salvataggio e' ritardato di qualche decimo
def num(s): return float(s.replace(".", "").replace(",", "."))
def cielo(pg):
    v = pg.evaluate("() => [...document.querySelectorAll('.sky .sub b')].map(e => e.textContent)")
    return num(pg.inner_text(".sky .big")), num(v[0]), num(v[1])
def scrivi(loc, testo):
    loc.click(); loc.page.wait_for_timeout(120); loc.page.keyboard.type(testo, delay=25); loc.page.wait_for_timeout(150)
def dentro(pg, sel):   # niente esce in larghezza dal riquadro
    return pg.evaluate("""(q) => [...document.querySelectorAll(q)].every(e => { const r = e.getBoundingClientRect();
      return [...e.querySelectorAll('*')].every(c => { const x = c.getBoundingClientRect(); return x.width === 0 || (x.left >= r.left - 1 && x.right <= r.right + 1); }); })""", sel)
def campo(pg, etichetta): return pg.locator(f".sheet .field:has(> label:text-is('{etichetta}')) input").last

pg = ctx()

# ---------- punto 12: Piano del mese richiudibile ----------
ok("piano: parte chiuso", pg.locator(".plancard.closed").count() == 1 and pg.locator(".plancard .cols").count() == 0)
t = pg.inner_text(".plancard")
ok("piano chiuso: restano liberi, entrano, assegnati, ricarica", all(x in t for x in ("liberi", "entrano", "assegnati", "ricarica il")), t)
ok("piano chiuso: niente esce dal riquadro", dentro(pg, ".plancard"))
h0 = pg.locator(".plancard").bounding_box()["height"]
shot(pg, "01_presente")
pg.click(".plancard b >> text=Piano del mese"); pg.wait_for_timeout(350)
t = pg.inner_text(".plancard")
ok("piano: il tocco apre il dettaglio", pg.locator(".plancard.open .cols").count() == 1 and re.search(r"assegnato \d+% delle entrate", t) is not None, t)
ok("piano aperto: piu' alto e senza fogli", pg.locator(".plancard").bounding_box()["height"] > h0 + 20 and pg.locator(".sheet").count() == 0)
salvato(pg); ok("piano: preferenza salvata sul dispositivo", S(pg)["cfg"]["collapsed"]["plan"] is False)
shot(pg, "02_piano_aperto")
pg.click(".plancard b >> text=Piano del mese"); pg.wait_for_timeout(350)
ok("piano: il secondo tocco richiude", pg.locator(".plancard.closed").count() == 1)
pg.click(".plancard .go"); pg.wait_for_timeout(450)
ok("piano: la freccia apre il Piano", pg.locator(".sheet h3:text-is('Piano')").count() == 1)
ok("piano: la ricarica non e' il giorno dello stipendio", "riempie i Fondi" in pg.inner_text(".sheet .ricnote"))
topclose(pg)

# ---------- punto 13: speso dalla ricarica ----------
metas = pg.evaluate("() => [...document.querySelectorAll('.list:not(.incbox):not(.invest) .fund .meta')].map(e => e.textContent)")
ok("fondi: speso dalla ricarica", any("dalla ricarica" in m for m in metas) and not any("questo mese" in m for m in metas), metas)

# ---------- punti 31-32: entrata automatica, correggi l'importo ----------
ok("entrate del mese: riquadro con l'entrata automatica", pg.locator(".incard.auto").count() == 1 and "Entrate di" in pg.inner_text(".incsec"))
ok("entrate del mese: sotto il Piano e sopra i Fondi", pg.evaluate("""() => { const a = document.querySelector('.plancard').getBoundingClientRect(), b = document.querySelector('.incard').getBoundingClientRect(),
  c = document.querySelector('button[aria-label="Aggiungi Fondi"]').getBoundingClientRect(); return a.bottom <= b.top && b.bottom <= c.top; }"""))
ok("entrate del mese: niente esce dal riquadro", dentro(pg, ".incard"))
res0, fondi0, tutto0 = cielo(pg)
pg.click(".incard.auto >> text=Correggi l'importo"); pg.wait_for_timeout(450)
ok("correggi: stimato e arrivato", pg.locator(".sheet input[aria-label='Stimato']").input_value() == "2.150,00" and "Arrivato davvero" in pg.inner_text(".sheet"))
arr = pg.locator(".sheet input.arr"); arr.click(); pg.wait_for_timeout(120); pg.keyboard.type("2200,5", delay=25); pg.wait_for_timeout(200)
ok("correggi: la differenza va in Riserva", "50,50 in più della stima" in pg.inner_text(".sheet .note111") and "Riserva" in pg.inner_text(".sheet .note111"), pg.inner_text(".sheet .note111"))
pg.click(".sheet >> text=Aggiorna la stima"); pg.wait_for_timeout(200)
ok("correggi: aggiorna la stima", "il Piano conta 2.200,50" in pg.inner_text(".sheet"))
shot(pg, "03_correggi")
pg.click(".sheet .ft .btn"); pg.wait_for_timeout(500); salvato(pg)
s = S(pg); tx = [t for t in s["txs"] if t["id"] == "in-prova-oggi"][0]
ok("correggi: l'entrata prende l'importo vero e ricorda la stima", tx["amount"] == 2200.5 and tx["est"] == 2150 and tx.get("ok") is True, tx)
ok("correggi: la stima del Piano e' aggiornata", [l for l in s["cfg"]["incomes"] if l["id"] == "i1"][0]["amount"] == 2200.5)
ok("correggi: riga nella Storia", any("stima da 2.150,00 a 2.200,50" in x["text"] for x in s["cfg"]["log"]), [x["text"] for x in s["cfg"]["log"]])
res1, _, _ = cielo(pg)
ok("correggi: la Riserva sale della differenza", abs(res1 - res0 - 50.5) < 0.011, (res0, res1))
ok("correggi: l'entrata sparisce dal riquadro", pg.locator(".incard.auto").count() == 0)
pg.wait_for_timeout(4300)
pg.click(".nb >> text=Passato"); pg.wait_for_timeout(500)
pg.click(".content >> text=Elenco"); pg.wait_for_timeout(400)
ok("passato: stimato e arrivato sul movimento", "stimati 2.150,00, arrivati 2.200,50" in pg.inner_text(".content"), "")
shot(pg, "04_passato")
pg.click(".nb >> text=Presente"); pg.wait_for_timeout(400)

# ---------- punti 30 e 33: entrata "La registro io" e un incasso ----------
pg.click(".plancard .go"); pg.wait_for_timeout(450)
pg.locator(".sheet .sec:has(h2:text-is('Entrate stimate')) .add").click(); pg.wait_for_timeout(450)
pg.fill(".sheet input.inp >> nth=0", "Fatture")
scrivi(campo(pg, "Stima"), "3000")
ok("entrata: scelta fra Si registra da sola e La registro io", pg.locator(".sheet .incmodo .seg button").count() == 2 and pg.locator(".sheet .incmodo .seg button.on").inner_text() == "Si registra da sola")
pg.click(".sheet .incmodo >> text=La registro io"); pg.wait_for_timeout(200)
ok("entrata: testo del modo a mano", "Gli incassi veri li aggiungi tu dal +" in pg.inner_text(".sheet .incmodo"))
shot(pg, "05_entrata_scheda")
pg.locator(".sheet .ft .btn").last.click(); pg.wait_for_timeout(500)
ok("piano: la voce dice la registro io", "la registro io" in pg.inner_text(".sheet"))
topclose(pg); salvato(pg)
s = S(pg); fat = [l for l in s["cfg"]["incomes"] if l["name"] == "Fatture"]
ok("entrata: salvata con auto falso", len(fat) == 1 and fat[0].get("auto") is False and fat[0]["amount"] == 3000, fat)
ok("entrata a mano: compare nel riquadro", pg.locator(".incard.man").count() == 1 and "arrivati 0,00 di 3.000,00 stimati" in pg.inner_text(".incard.man"), pg.inner_text(".incbox"))
pg.click(".incard.man >> text=Aggiungi incasso"); pg.wait_for_timeout(450)
crea = pg.locator(".sheet .ft .btn")
ok("incasso: senza cifra il pulsante e' spento", crea.is_disabled())
scrivi(campo(pg, "Importo"), "1200")
ok("incasso: si accende mentre si scrive", crea.is_enabled())
shot(pg, "06_incasso")
crea.click(); pg.wait_for_timeout(500); salvato(pg)
s = S(pg); inc = [t for t in s["txs"] if t.get("incomeId") == fat[0]["id"]]
ok("incasso: movimento collegato alla voce", len(inc) == 1 and inc[0]["amount"] == 1200 and inc[0]["kind"] == "in", inc)
t = pg.inner_text(".incard.man")
ok("incasso: arrivati X di Y stimati, con la barra", "arrivati 1.200,00 di 3.000,00 stimati" in t and "1 incasso" in t and pg.locator(".incard.man .bar i").evaluate("e => parseFloat(e.style.width)") == 40, t)
pg.wait_for_timeout(3300)
pg.click(".addb"); pg.wait_for_timeout(450); pg.click(".sheet .seg >> text=Entrata"); pg.wait_for_timeout(250)
ok("dal +: un incasso si collega alla voce a mano", "incasso del mese" in pg.locator(".sheet .dest button.man").first.inner_text() and "Fatture" in pg.locator(".sheet .dest button.man").first.inner_text())
for k in "300": pg.click(f".sheet .keypad button >> text='{k}' >> nth=0"); pg.wait_for_timeout(60)
pg.locator(".sheet .dest button.man").first.click(); pg.wait_for_timeout(500); salvato(pg)
ok("dal +: secondo incasso contato", "arrivati 1.500,00 di 3.000,00 stimati" in pg.inner_text(".incard.man") and "2 incassi" in pg.inner_text(".incard.man"), pg.inner_text(".incard.man"))
pg.wait_for_timeout(3300)
pg.click(".incard.man >> text=Vedi gli incassi"); pg.wait_for_timeout(450)
ok("vedi gli incassi: i due movimenti", pg.locator(".sheet .inline").count() == 2)
topclose(pg)
shot(pg, "07_entrate_del_mese")

# ---------- punti 14, 16, 19, 20: pausa dalla scheda di modifica, In programma, Storia ----------
pg.locator(".fund:has-text('Auto')").click(position={"x": 150, "y": 20}); pg.wait_for_timeout(450)
ok("scheda: In programma vuoto", "Niente in programma" in pg.inner_text(".sheet .progr"))
pg.click(".sheet button[aria-label='Modifica']"); pg.wait_for_timeout(450)
ok("modifica: ricarica dal mese e pausa da... a...", pg.locator(".sheet input[aria-label='Ricarica dal mese']").count() == 1 and pg.locator(".sheet input[aria-label='Pausa da']").count() == 1 and pg.locator(".sheet input[aria-label='Pausa a']").count() == 1)
pg.fill(".sheet input[aria-label='Pausa da']", ym(0)); pg.fill(".sheet input[aria-label='Pausa a']", ym(2)); pg.wait_for_timeout(150)
pg.click(".sheet .calendario >> text=Aggiungi"); pg.wait_for_timeout(250)
ok("modifica: la pausa compare in programma", f"In pausa fino a{'d' if dash(ym(2))[0] in 'aeiou' else ''} {dash(ym(2))}" in pg.inner_text(".sheet .calendario"), pg.inner_text(".sheet .calendario"))
ok("modifica: il calendario sta nel foglio", dentro(pg, ".sheet .calendario"))
pg.locator(".sheet .calendario").scroll_into_view_if_needed(); shot(pg, "08_modifica_pausa")
pg.locator(".sheet .ft .btn").last.click(); pg.wait_for_timeout(500); salvato(pg)
s = S(pg); auto = [f for f in s["cfg"]["funds"] if f["id"] == "f5"][0]
ok("pausa: salvata nel calendario del Fondo", auto.get("plan", {}).get("pauses") == [{"from": ym(0), "to": ym(2)}], auto.get("plan"))
ok("scheda: In programma con la pausa", pg.locator(".sheet .progr .ag").count() == 1 and "riparte" in pg.inner_text(".sheet .progr"))
ok("scheda: Storia con la pausa", "pausa da" in pg.inner_text(".sheet .storiabox"), pg.inner_text(".sheet .storiabox") if pg.locator(".sheet .storiabox").count() else "manca")
pg.locator(".sheet .progr").scroll_into_view_if_needed(); shot(pg, "09_scheda_programma")
topclose(pg)
pz = pg.locator(".fund:has-text('Auto') .pz")
ok("riga del Fondo: icona di pausa con fino a", pz.count() == 1 and pz.inner_text().startswith("fino a") and dash(ym(2)) in pz.inner_text() and pz.locator("svg").count() == 1, pz.inner_text() if pz.count() else "manca")
ok("riga del Fondo: niente esce dal riquadro", dentro(pg, ".fund"))
# una pausa futura, e poi tolta da In programma
pg.locator(".fund:has-text('Utenze')").click(position={"x": 150, "y": 20}); pg.wait_for_timeout(450)
pg.click(".sheet button[aria-label='Modifica']"); pg.wait_for_timeout(450)
pg.fill(".sheet input[aria-label='Ricarica dal mese']", ym(1)); pg.fill(".sheet input[aria-label='Pausa da']", ym(4)); pg.wait_for_timeout(150)
pg.click(".sheet .calendario >> text=Aggiungi"); pg.wait_for_timeout(250)
pg.locator(".sheet .ft .btn").last.click(); pg.wait_for_timeout(500); salvato(pg)
ut = [f for f in S(pg)["cfg"]["funds"] if f["id"] == "f3"][0]["plan"]
ok("calendario: inizio e pausa senza fine", ut["from"] == ym(1) and ut["pauses"] == [{"from": ym(4), "to": None}], ut)
ok("scheda: due voci in programma", pg.locator(".sheet .progr .ag").count() == 2, pg.inner_text(".sheet .progr"))
pg.locator(".sheet .progr .ag:has-text('senza una fine') .icobtn").click(); pg.wait_for_timeout(400); salvato(pg)
ut = [f for f in S(pg)["cfg"]["funds"] if f["id"] == "f3"][0]["plan"]
ok("in programma: una voce si toglie", ut["pauses"] == [] and ut["from"] == ym(1) and pg.locator(".sheet .progr .ag").count() == 1, ut)
topclose(pg)

# ---------- punto 17: eccezione di un mese, da Mese per mese ----------
pg.click(".nb >> text=Futuro"); pg.wait_for_timeout(500)
pg.click(".distbtn"); pg.wait_for_timeout(600)
riga = pg.locator(".mt tr.it:has(th .nm:text-is('Spesa alimentare'))")   # tabella nuova del Lotto E
celle = riga.locator("td.tap")
ok("mese per mese: le celle future di un Fondo si toccano", celle.count() >= 6, celle.count())
celle.nth(1).scroll_into_view_if_needed(); celle.nth(1).click(); pg.wait_for_timeout(450)
ok("eccezione: foglio con il mese nel titolo", pg.locator(f".sheet h3:text-is('Spesa alimentare - {dash(ym(2))}')").count() == 1, pg.locator(".sheet h3").all_inner_texts())
ok("eccezione: salta, importo diverso", pg.locator(".sheet .oversh .opt").count() == 2 and pg.locator(".sheet .ft .btn").last.is_disabled() and "Togli l'eccezione" not in pg.inner_text(".sheet .oversh"))
pg.click(".sheet .oversh >> text=Importo diverso"); pg.wait_for_timeout(200)
scrivi(pg.locator(".sheet .oversh .field input"), "450")
ok("eccezione: il pulsante si accende mentre si scrive", pg.locator(".sheet .ft .btn").last.is_enabled())
shot(pg, "10_eccezione")
pg.locator(".sheet .ft .btn").last.click(); pg.wait_for_timeout(500); salvato(pg)
f1 = [f for f in S(pg)["cfg"]["funds"] if f["id"] == "f1"][0]
ok("eccezione: importo diverso salvato", f1["plan"]["over"] == {ym(2): 450}, f1.get("plan"))
ok("mese per mese: la cella mostra l'importo ed e' segnata", "m-over" in celle.nth(1).get_attribute("class") and celle.nth(1).inner_text().strip() == "450,00", celle.nth(1).inner_text())
celle.nth(2).click(); pg.wait_for_timeout(450)
pg.click(".sheet .oversh >> text=Salta questo mese"); pg.wait_for_timeout(150)
pg.locator(".sheet .ft .btn").last.click(); pg.wait_for_timeout(500); salvato(pg)
f1 = [f for f in S(pg)["cfg"]["funds"] if f["id"] == "f1"][0]
ok("eccezione: salta questo mese", f1["plan"]["over"] == {ym(2): 450, ym(3): 0}, f1.get("plan"))
ok("mese per mese: la cella saltata e' segnata", "m-skip" in celle.nth(2).get_attribute("class") and celle.nth(2).inner_text().strip() == "salta")
shot(pg, "11_mese_per_mese")
celle.nth(2).click(); pg.wait_for_timeout(450)
pg.click(".sheet .oversh >> text=Togli l'eccezione"); pg.wait_for_timeout(500); salvato(pg)
f1 = [f for f in S(pg)["cfg"]["funds"] if f["id"] == "f1"][0]
ok("eccezione: togli l'eccezione", f1["plan"]["over"] == {ym(2): 450} and "m-skip" not in celle.nth(2).get_attribute("class"), f1.get("plan"))
topclose(pg)
pg.click(".nb >> text=Presente"); pg.wait_for_timeout(400)

# ---------- punto 21: Fondo fuori conto, valore di oggi, Investimenti ----------
res0, fondi0, tutto0 = cielo(pg)
pg.click("button[aria-label='Aggiungi Fondi']"); pg.wait_for_timeout(450)
pg.fill(".sheet input.inp >> nth=0", "ETF mondo")
pg.click(".sheet .outcard >> text=Fuori conto"); pg.wait_for_timeout(250)
ok("fuori conto: compare il valore di oggi", pg.locator(".sheet .outcard input").count() == 1)
scrivi(pg.locator(".sheet .outcard input"), "5400")
pg.locator(".sheet .outcard").scroll_into_view_if_needed(); shot(pg, "12_fuori_conto")
pg.locator(".sheet .ft .btn").last.click(); pg.wait_for_timeout(500); salvato(pg)
etf = [f for f in S(pg)["cfg"]["funds"] if f["name"] == "ETF mondo"]
ok("fuori conto: salvato con il valore di oggi", len(etf) == 1 and etf[0].get("out") is True and etf[0]["worth"]["v"] == 5400 and etf[0]["worth"]["at"] == today.isoformat(), etf)
ok("investimenti: sezione nel Presente, sotto le Stelle", pg.evaluate("""() => { const h = [...document.querySelectorAll('.sec h2')].map(e => e.textContent); return h.indexOf('Investimenti') > h.indexOf('Stelle') && h.indexOf('Stelle') > h.indexOf('Fondi'); }"""))
ok("investimenti: non e' fra i Fondi", pg.locator(".list.invest .fund:has-text('ETF mondo')").count() == 1 and pg.locator(".list:not(.invest) .fund:has-text('ETF mondo')").count() == 0)
ok("investimenti: versato e vale", "versato 0,00 - vale 5.400,00" in pg.inner_text(".list.invest"), pg.inner_text(".list.invest"))
# un versamento con Riempi dalla Riserva: in tutto scende, nei Fondi non cambia
pg.locator(".list.invest .fund:has-text('ETF mondo')").click(); pg.wait_for_timeout(450)
ok("scheda dell'investimento: versato, valore, differenza", all(x in pg.inner_text(".sheet .invcard") for x in ("Versato", "Valore di oggi", "Differenza")))
pg.click(".sheet button:text-is('Riempi')"); pg.wait_for_timeout(450)
for k in "1000": pg.click(f".sheet .keypad button >> text='{k}' >> nth=0"); pg.wait_for_timeout(60)
pg.locator(".sheet .ft .btn").last.click(); pg.wait_for_timeout(600)
shot(pg, "13_scheda_investimento")
topclose(pg); salvato(pg)
res1, fondi1, tutto1 = cielo(pg)
ok("fuori conto: Riempi funziona e in tutto non lo conta", abs(res0 - res1 - 1000) < 0.011 and abs(fondi1 - fondi0) < 0.011 and abs(tutto0 - tutto1 - 1000) < 0.011, (res0, fondi0, tutto0, res1, fondi1, tutto1))
ok("investimenti: il versato sale", "versato 1.000,00 - vale 5.400,00" in pg.inner_text(".list.invest"), pg.inner_text(".list.invest"))
pg.wait_for_timeout(3300)
pg.click(".pointbtn"); pg.wait_for_timeout(450)
t = pg.inner_text(".sheet")
ok("punto: confronta senza gli Investimenti", "senza gli Investimenti" in t and "ETF mondo" not in t and f"{tutto1:,.2f}".replace(",", "§").replace(".", ",").replace("§", ".") in t, t)
topclose(pg)
pg.click(".addb"); pg.wait_for_timeout(450)
nomi = pg.locator(".sheet .dest button .nm").all_inner_texts()
ok("spesa: da un fuori conto non si spende", len(nomi) >= 5 and not any("ETF" in n for n in nomi), nomi)
topclose(pg)
pg.click(".sec:has(h2:text-is('Investimenti')) .tgl"); pg.wait_for_timeout(300); salvato(pg)
ok("investimenti: sezione richiudibile", pg.locator(".list.invest").count() == 0 and S(pg)["cfg"]["collapsed"]["invest"] is True)
pg.click(".sec:has(h2:text-is('Investimenti')) .tgl"); pg.wait_for_timeout(300)

# ---------- punti 22-25: la Cometa "Ricorrenze" con due voci ----------
pg.click("button[aria-label='Aggiungi Stelle']"); pg.wait_for_timeout(450)
ok("+ delle Stelle: scelta fra Stella e Cometa", pg.locator(".sheet .opt").count() == 2 and "Cometa" in pg.inner_text(".sheet") and "Ricorrenze" in pg.inner_text(".sheet"))
shot(pg, "14_stella_o_cometa")
pg.click(".sheet .opt >> text=Cometa"); pg.wait_for_timeout(600)
ok("cometa: si apre la sua scheda", pg.locator(".sheet h3:text-is('Ricorrenze')").count() == 1 and pg.locator(".sheet .cometsum").count() == 1 and "Nessuna voce ancora" in pg.inner_text(".sheet"))
def voce(nome, importo, scad, altro=None, mano=False):
    pg.click(".sheet button[aria-label='Nuova ricorrenza']"); pg.wait_for_timeout(450)
    pg.fill(".sheet .cometit input.inp >> nth=0", nome)
    scrivi(campo(pg, "Importo"), importo)
    pg.fill(".sheet input[aria-label='Prossima scadenza']", scad)
    if altro:
        pg.click(".sheet .cometit .pillrow >> text=Altro"); pg.wait_for_timeout(150)
        pg.fill(".sheet input[aria-label='Ogni quanti mesi']", str(altro)); pg.wait_for_timeout(150)
    if mano: pg.click(".sheet .cometit >> text=Spendo a mano"); pg.wait_for_timeout(150)
voce("Bollo auto", "240", ym(6) + "-15")
ok("nuova ricorrenza: periodicita' e modo", pg.locator(".sheet .cometit .pillrow .chip").all_inner_texts() == ["Ogni 6 mesi", "Ogni anno", "Ogni 2 anni", "Altro"] and pg.locator(".sheet .cometit .pillrow .chip.on").inner_text() == "Ogni anno" and pg.locator(".sheet .cometit .seg button").all_inner_texts() == ["Esce da sola", "Spendo a mano"])
ok("nuova ricorrenza: quanto serve al mese", re.search(r"servono \d+,\d\d al mese, poi 20,00", pg.inner_text(".sheet .cometit .note111")) is not None, pg.inner_text(".sheet .cometit .note111"))
ok("nuova ricorrenza: il foglio non esce in larghezza", dentro(pg, ".sheet .cometit"))
shot(pg, "15_nuova_ricorrenza")
pg.locator(".sheet .ft .btn").last.click(); pg.wait_for_timeout(500)
voce("Revisione", "90", ym(10) + "-10", altro=18, mano=True)
ok("nuova ricorrenza: Altro, ogni N mesi", "poi:" in pg.inner_text(".sheet .cometit") and pg.locator(".sheet .cometit .pillrow .chip.on").inner_text() == "Altro")
shot(pg, "16_ricorrenza_altro")
pg.locator(".sheet .ft .btn").last.click(); pg.wait_for_timeout(500); salvato(pg)
s = S(pg); com = [f for f in s["cfg"]["funds"] if f.get("kind") == "comet"]
voci = sorted([r for r in s["cfg"]["fixed"] if com and r["fundId"] == com[0]["id"]], key=lambda r: r["name"])
ok("cometa: una sola, con due voci", len(com) == 1 and com[0]["name"] == "Ricorrenze" and [r["name"] for r in voci] == ["Bollo auto", "Revisione"], (com, voci))
ok("cometa: periodicita' e modo salvati", len(voci) == 2 and voci[0]["every"] == 12 and voci[0].get("auto") is not False and voci[0]["start"] == ym(6) + "-15" and voci[1]["every"] == 18 and voci[1]["auto"] is False and voci[1]["amount"] == 90, voci)
t = pg.inner_text(".sheet")
ok("scheda della Cometa: voci, prossima scadenza, quota a regime", pg.locator(".sheet .cvoci .inline").count() == 2 and "20,00 al mese" in t and "5,00 al mese" in t and "a mano" in t and "Prossima" in t, t)
quota = num(pg.locator(".sheet .cometsum div:has(span:text-is('Al mese')) b").inner_text())
ok("scheda della Cometa: quota mensile calcolata", 20 <= quota <= 80, quota)
ok("scheda della Cometa: Storia con le voci", "Ricorrenza aggiunta: Bollo auto" in pg.inner_text(".sheet .storiabox"))
shot(pg, "17_cometa")
pg.locator(".sheet .cvoci .inline").first.click(); pg.wait_for_timeout(450)
ok("voce: si riapre per la modifica", pg.locator(".sheet h3:text-is('Ricorrenza')").count() == 1 and pg.locator(".sheet .cometit input.inp >> nth=0").input_value() == "Bollo auto")
topclose(pg)
ok("cometa: fra le Stelle con l'etichetta, non fra i Fondi", pg.evaluate("""() => { const secs = [...document.querySelectorAll('.sec')]; const st = secs.find(s => s.querySelector('h2').textContent === 'Stelle').nextElementSibling;
  const fo = secs.find(s => s.querySelector('h2').textContent === 'Fondi').nextElementSibling; const r = st.querySelector('.fund.cmt');
  return !!r && r.querySelector('.tag.comet').textContent === 'Cometa' && !fo.querySelector('.fund.cmt') && ![...fo.querySelectorAll('.nm')].some(e => e.textContent.includes('Ricorrenze')); }"""))
ok("cometa: riga con la prossima scadenza e la quota", "prossima: Bollo auto" in pg.inner_text(".fund.cmt") and "al mese" in pg.inner_text(".fund.cmt") and dentro(pg, ".fund.cmt"), pg.inner_text(".fund.cmt"))
pg.locator(".fund.cmt").scroll_into_view_if_needed(); shot(pg, "18_presente_fine")
pg.click("button[aria-label='Aggiungi Stelle']"); pg.wait_for_timeout(450)
ok("+ delle Stelle: con la Cometa gia' fatta, subito la Stella", pg.locator(".sheet h3:text-is('Nuova Stella')").count() == 1)
topclose(pg)
pg.click(".plancard .go"); pg.wait_for_timeout(450)
t = pg.inner_text(".sheet")
ok("piano: Cometa fra le Stelle, Investimenti a parte, voci fuori dalle spese fisse", "quota calcolata da sola" in t and "Agli Investimenti" in t and "Bollo auto" not in t and "Netflix" in t, t)
pg.locator(".sheet .sec:has(h2:text-is('Spese fisse')) .add").click(); pg.wait_for_timeout(450)
ok("spesa fissa: periodicita' ogni N mesi", "Ogni N mesi" in pg.locator(".sheet .seg").last.inner_text())
pg.click(".sheet .seg >> text=Ogni N mesi"); pg.wait_for_timeout(200)
ok("spesa fissa: ogni quanti mesi", pg.locator(".sheet input[aria-label='Ogni quanti mesi']").input_value() == "12")
ok("spesa fissa: non dalla Cometa ne' da un fuori conto", not any(x in pg.inner_text(".sheet .rail") for x in ("Ricorrenze", "ETF")), pg.inner_text(".sheet .rail"))
shot(pg, "19_spesa_fissa")
topclose(pg)
pg.click(".nb >> text=Futuro"); pg.wait_for_timeout(600)
ok("futuro: la Cometa nell'elenco delle Stelle", pg.locator(".starrow.cometrow").count() == 1 and "Cometa" in pg.inner_text(".starrow.cometrow") and "prossima: Bollo auto" in pg.inner_text(".starrow.cometrow"))
pg.locator(".starrow.cometrow").scroll_into_view_if_needed(); shot(pg, "20_futuro")
pg.click(".distbtn"); pg.wait_for_timeout(600)
ok("mese per mese: scadenza della Cometa segnata", pg.locator(".mt tr.it:has(th .nm:text-is('Ricorrenze')) td.m-due").count() >= 1)
shot(pg, "21_mese_per_mese_cometa")
topclose(pg)

ok("pagina non piu' larga dello schermo", pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
print(f"{tag}: {n_ok} ok, errori: {errs}")
b.close(); p.stop(); sys.exit(1 if errs else 0)
