"""Prove nel browser del Lotto H della 1.11.0 (dati di prova, Guida e nuvolette, backup e import con i campi nuovi, rifiniture).
Uso: python3 test/shoot111h.py LARGHEZZA ALTEZZA [cartella immagini]
Serve pkg/dist su http://localhost:8812 (oppure l'indirizzo in SESTANTE_URL). Vale a tutte le misure: sotto 1.100 px prova la
disposizione del telefono, da 1.100 px la plancia. Non usa state.json: parte dalla prima schermata con i dati di prova.
Controlla: i dati di prova (Cometa con quattro voci, pausa e mese diverso futuri, investimento fuori conto, entrata "La registro io",
Storia), l'occhio che oscura le cifre nei tre tempi, la Guida con i capitoli nuovi e le nuvolette che portano al capitolo giusto,
la pausa immediata dentro "In programma", le note a comparsa accanto al pannello laterale, il backup scaricato e riletto dalla
prima schermata, il file "da un'altra app" scritto nelle istruzioni di conversione, pagina e manifest, il service worker, i testi
(niente lineetta lunga, punto mediano, cifre con il punto o con un decimale solo) e la console senza errori."""
import json, os, re, sys, tempfile
from playwright.sync_api import sync_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); tag = f"v111h_{W}x{H}"
IMG = sys.argv[3] if len(sys.argv) > 3 else "shots"
URL = os.environ.get("SESTANTE_URL", "http://localhost:8812/")
QUI = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(QUI, "..")
wide = W >= 1100
p = sync_playwright().start(); b = p.chromium.launch(); errs = []; n_ok = 0
def ctx(**kw):
    c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=1, has_touch=True, accept_downloads=True, locale="it-IT", **kw)
    pg = c.new_page(); pg.set_default_timeout(8000); pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(700); return pg
def shot(pg, n): os.makedirs(IMG, exist_ok=True); pg.wait_for_timeout(250); pg.screenshot(path=os.path.join(IMG, f"{tag}_{n}.png"))
def ok(nome, cond, info=""):
    global n_ok
    if cond: n_ok += 1
    else: errs.append(f"FALLITO: {nome} {info}")
def raw(pg): return json.loads(pg.evaluate("localStorage.getItem('sestante-v15')"))
def close(pg):
    for _ in range(8):
        if not pg.locator(".ovl").count(): return
        if wide: pg.keyboard.press("Escape")
        else: pg.locator(".ovl").last.click(position={"x": 8, "y": 6})
        pg.wait_for_timeout(350)
    raise SystemExit("il foglio non si chiude")
def tab(pg, nome):
    if not wide: pg.click(f".nb >> text={nome}"); pg.wait_for_timeout(800)
def unfocus(pg):
    if wide and pg.locator(".backrow").count(): pg.click(".backrow"); pg.wait_for_timeout(350)
SCAN = """() => { const bad = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  while (w.nextNode()) { const t = w.currentNode.nodeValue, e = w.currentNode.parentElement; if (!t.trim() || !e || !vis(e) || e.closest('style,script,input,select')) continue;
    if (/[\\u2014\\u00B7]/.test(t)) bad.push('carattere vietato: ' + t.trim().slice(0, 60));
    if (/Nautargo|NAUTARGO/.test(t)) bad.push('nautargo non minuscolo: ' + t.trim().slice(0, 60));
    if (/\\d\\.\\d{1,2}(?!\\d)/.test(t.replace(/\\d+\\.\\d+\\.\\d+/g, '').replace(/\\d\\.\\s/g, ''))) bad.push('cifra con il punto: ' + t.trim().slice(0, 60));
    if (/\\d,\\d(?![\\dk])/.test(t)) bad.push('un decimale solo: ' + t.trim().slice(0, 60)); }
  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('la pagina scorre di lato');
  return bad; }"""
def testi(pg, dove):
    v = pg.evaluate(SCAN); ok(f"{dove}: testi in regola (niente lineetta lunga, punto mediano, cifre con il punto o con un decimale)", not v, v[:4])
def blur(pg, sel):
    """quanti elementi visibili rispondono al selettore e quanti di questi sono oscurati"""
    return pg.evaluate("""(sel) => { const all = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
      return [all.length, all.filter((e) => { for (let x = e; x; x = x.parentElement) if (/blur/.test(getComputedStyle(x).filter)) return true; return false; }).length]; }""", sel)

# ================= 1. la pagina prima dell'app =================
pg = ctx()
d = pg.evaluate("""async () => { const m = await (await fetch('manifest.webmanifest')).json(); const cs = getComputedStyle(document.documentElement);
  return { html: cs.backgroundColor, body: getComputedStyle(document.body).backgroundColor, theme: document.querySelector('meta[name="theme-color"]').content, man: m }; }""")
ok("pagina: fondo chiaro come la carta, sotto l'app non resta il buio", d["html"] == "rgb(233, 237, 236)" and d["body"] == "rgb(233, 237, 236)", d)
ok("pagina: barra di sistema del colore della fascia", d["theme"].upper() == "#0B1822" and d["man"]["theme_color"].upper() == "#0B1822", d["theme"])
ok("manifest: l'orientamento non è più bloccato in verticale", d["man"].get("orientation") in (None, "any"), d["man"].get("orientation"))
ok("prima schermata: quattro strade", pg.locator(".startopt").count() == 4)
testi(pg, "prima schermata"); shot(pg, "01_prima_schermata")

# ================= 2. dati di prova =================
pg.click(".startopt:has-text('Prova con dati')"); pg.wait_for_timeout(2600)
st = raw(pg); cfg = st["cfg"]
comete = [f for f in cfg["funds"] if f.get("kind") == "comet"]; fuori = [f for f in cfg["funds"] if f.get("out")]
ok("dati di prova: una Cometa con quattro voci", len(comete) == 1 and len([r for r in cfg["fixed"] if r["fundId"] == comete[0]["id"]]) == 4)
ok("dati di prova: un Fondo fuori conto con il valore di oggi", len(fuori) == 1 and fuori[0].get("worth", {}).get("v", 0) > 0)
ok("dati di prova: un'entrata La registro io", len([l for l in cfg["incomes"] if l.get("auto") is False]) == 1)
ok("dati di prova: pausa e mese diverso sul calendario di un Fondo", any(f.get("plan", {}).get("pauses") and f.get("plan", {}).get("over") for f in cfg["funds"]))
ok("dati di prova: Storia con qualche riga", len(cfg.get("log", [])) >= 6)
ok("dati di prova: plancia o telefono secondo la misura", pg.locator(".app.wide").count() == (1 if wide else 0) and pg.locator(".demob").count() == 1)
body = ".p-present .pb" if wide else ".paper"
ok("presente: riquadro Entrate del mese con l'incasso parziale", pg.locator(".incard.man").count() == 1 and re.search(r"arrivati [\d.]+,\d\d di 400,00 stimati", pg.inner_text(".incard.man")) is not None, pg.inner_text(".incsec + *") if pg.locator(".incsec").count() else "")
ok("presente: la Cometa fra le Stelle, con l'etichetta e la prossima scadenza", pg.locator(".fund.cmt .tag.comet").count() == 1 and "prossima:" in pg.inner_text(".fund.cmt"))
ok("presente: sezione Investimenti con versato e valore", pg.locator(".fund.inv").count() == 1 and re.search(r"versato [\d.]+,\d\d - vale [\d.]+,\d\d", pg.inner_text(".fund.inv")) is not None)
heads = pg.eval_on_selector_all(".sec .cnt", "(l) => l.map((e) => e.textContent)")
ok("presente: le somme nelle intestazioni hanno due decimali", sum(1 for x in heads if re.search(r"\d - (vale |versato )?[\d.]+,\d\d", x)) >= 3, heads)
testi(pg, "presente"); shot(pg, "02_presente")
if not wide:
    pg.evaluate("document.querySelector('.content').scrollTop = 99999"); shot(pg, "03_presente_fondo"); pg.evaluate("document.querySelector('.content').scrollTop = 0")

# scheda del Fondo con pausa ed eccezione
pg.locator(".fund:has-text('Svago e uscite')").first.click(); pg.wait_for_timeout(500)
sh = ".p-present .sheet.inl" if wide else ".ovl .sheet"
ok("Fondo: In programma con la pausa e il mese diverso", pg.locator(f"{sh} .agenda .ag").count() == 2 and "Pausa da" in pg.inner_text(f"{sh} .agenda") and "250,00 solo a" in pg.inner_text(f"{sh} .agenda"))
ok("Fondo: Storia con le due modifiche", pg.locator(f"{sh} .storia .st").count() == 2)
ok("Fondo: i mesi scritti mag-27 non si spezzano sul trattino", pg.evaluate("""(sh) => [...document.querySelectorAll(sh + ' .nw')].every((e) => e.getClientRects().length === 1)""", sh) and pg.locator(f"{sh} .nw").count() >= 4)
shot(pg, "04_fondo_in_programma")
# la pausa immediata compare in "In programma" e si toglie da li'
pg.locator(f"{sh} .btn:has-text('Pausa')").click(); pg.wait_for_timeout(300)
ok("Pausa: la pausa immediata sta in testa a In programma", pg.locator(f"{sh} .agenda .ag").count() == 3 and "In pausa da adesso" in pg.locator(f"{sh} .agenda .ag").first.inner_text() and [f for f in raw(pg)["cfg"]["funds"] if f["id"] == "f-svago"][0]["state"] == "paused")
pg.locator(f"{sh} .agenda .ag").first.locator("button").click(); pg.wait_for_timeout(300)
ok("Pausa: la X la toglie e il Fondo torna attivo", pg.locator(f"{sh} .agenda .ag").count() == 2 and [f for f in raw(pg)["cfg"]["funds"] if f["id"] == "f-svago"][0]["state"] == "active")
testi(pg, "scheda del Fondo")
close(pg); unfocus(pg)
# scheda della Cometa e dell'investimento
pg.locator(".fund.cmt").click(); pg.wait_for_timeout(500)
ok("Cometa: quattro voci con la quota a regime e la nuvoletta", pg.locator(f"{sh} .cvoci .inline").count() == 4 and "ogni anno" in pg.inner_text(f"{sh} .cvoci") and "ogni 2 anni, a mano" in pg.inner_text(f"{sh} .cvoci") and pg.locator(f"{sh} .sec .hintb").count() >= 1, pg.inner_text(f"{sh} .cvoci")[:200])
testi(pg, "scheda della Cometa"); shot(pg, "05_cometa")
close(pg); unfocus(pg)
pg.locator(".fund.inv").click(); pg.wait_for_timeout(500)
ok("Investimento: versato, valore di oggi e differenza", pg.locator(f"{sh} .invcard").count() == 1 and "Versato" in pg.inner_text(f"{sh} .invcard") and "Differenza" in pg.inner_text(f"{sh} .invcard") and pg.locator(f"{sh} .invcard .hintb").count() == 1)
testi(pg, "scheda dell'investimento"); shot(pg, "06_investimento")
close(pg); unfocus(pg)

# ================= 3. l'occhio =================
pg.locator(".icobtn.eye").first.click(); pg.wait_for_timeout(450)
ok("occhio: chiuso", pg.locator(".app.hide").count() == 1 and raw(pg)["cfg"]["hide"] is True)
for nome, sel in (("la Riserva", ".big.mask" if not wide else ".dres .big"), ("le righe dei Fondi", ".fund .val"), ("lo speso dei Fondi", ".fund:not(.cmt):not(.inv):not(.str) .meta"), ("le somme delle sezioni", ".sec .cnt .mask"), ("Entrate del mese", ".incard .val")):
    n, m = blur(pg, sel); ok(f"occhio, Presente: oscura {nome}", n > 0 and n == m, [sel, n, m])
shot(pg, "07_occhio_presente")
tab(pg, "Passato")
if wide:
    if not pg.locator(".p-past").count(): pg.locator(".tgs .tg:has-text('Passato')").click(); pg.wait_for_timeout(500)   # sotto 1.320 px il Passato parte spento
    for nome, sel in (("entrate, uscite e saldo", ".p-past .ptrio b"), ("le voci", ".p-past .riga .v"), ("il grafico", ".dchart")):
        n, m = blur(pg, sel); ok(f"occhio, Passato: oscura {nome}", n > 0 and n == m, [sel, n, m])
else:
    ok("occhio, Passato: l'occhio c'è anche nella fascia del Passato", pg.locator(".sky.s-past .icobtn.eye").count() == 1)
    for nome, sel in (("il saldo", ".sky .big"), ("entrate e uscite", ".sky .sub b"), ("l'istogramma", ".sky .skychart"), ("le voci", ".paper .fund .val"), ("i totali", ".paper .sec .cnt")):
        n, m = blur(pg, sel); ok(f"occhio, Passato: oscura {nome}", n > 0 and n == m, [sel, n, m])
shot(pg, "08_occhio_passato")
tab(pg, "Futuro")
for nome, sel in (("la Riserva prevista", ".p-future .mask.num, .p-future .big" if wide else ".sky .big"), ("le Stelle", ".starrow .val")):
    n, m = blur(pg, sel); ok(f"occhio, Futuro: oscura {nome}", n > 0 and n == m, [sel, n, m])
ok("occhio: i nomi restano leggibili", blur(pg, ".starrow .nm")[1] == 0 and blur(pg, ".sec h2")[1] == 0)
shot(pg, "09_occhio_futuro")
pg.locator(".icobtn.eye").first.click(); pg.wait_for_timeout(450)
ok("occhio: riaperto, niente più oscurato", pg.locator(".app.hide").count() == 0 and blur(pg, ".starrow .val")[1] == 0)
testi(pg, "futuro")
tab(pg, "Passato"); testi(pg, "passato")
ok("barra di sistema: stesso colore in ogni tempo", pg.evaluate("document.querySelector('meta[name=\"theme-color\"]').content").upper() == "#0B1822")
tab(pg, "Presente")

# ================= 4. Guida e nuvolette =================
src = open(os.path.join(SRC, "sestante.jsx"), encoding="utf-8").read()
ids = re.findall(r'\{ id: "([a-z]+)", t: "', src[src.index("const HELP = ["):src.index("const HelpSheet")])
usati = set(re.findall(r'<Hint (?:dark )?to="([a-z]+)"', src)) | set(x for a in re.findall(r'<Hint (?:dark )?to=\{[^}]*\}', src) for x in re.findall(r'[?:]\s*"([a-z]+)"', a))
ok("nuvolette: ogni nuvoletta punta a un capitolo che esiste", usati and usati <= set(ids), sorted(usati - set(ids)))
ok("nuvolette: i capitoli nuovi hanno almeno una nuvoletta", {"ricarica", "cometa", "investimenti", "entrate", "mese", "storia", "plancia"} <= usati, sorted(usati))
ok("sorgente: nessuna lineetta lunga né punto mediano", "\u2014" not in src and "\u00b7" not in src and "Nautargo" not in src)
pg.locator(".incsec .hintb").click(); pg.wait_for_timeout(300)
ok("nuvoletta di Entrate del mese: si apre", pg.locator(".hintbox").count() == 1)
shot(pg, "10_nuvoletta")
pg.locator(".hintbox .hintgo").click(); pg.wait_for_timeout(700)
g = pg.evaluate("""() => { const s = document.querySelector('.ovl .sheet .bd').getBoundingClientRect(); const c = [...document.querySelectorAll('.gch')];
  const top = c.filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > s.top + 20; })[0];
  return { n: c.length, top: top && top.querySelector('.t-h').textContent, capitoli: c.map((e) => e.querySelector('.t-h').textContent), chip: document.querySelectorAll('.rail .chip').length }; }""")
ok("Guida: sedici capitoli, con quelli nuovi", g["n"] == 16 and g["chip"] == 16 and all(x in g["capitoli"] for x in ("Ricarica", "Cometa", "Investimenti", "Entrate", "Mese per mese", "Storia", "Schermo largo")), g["capitoli"])
ok("Guida: Approfondisci porta al capitolo Entrate", g["top"] == "Entrate", g["top"])
testi(pg, "Guida"); shot(pg, "11_guida_entrate")
pg.locator(".rail .chip:has-text('Schermo largo')").click(); pg.wait_for_timeout(900); shot(pg, "12_guida_plancia")
close(pg)

# ================= 5. backup: scaricato e riletto =================
pg.click("button[aria-label='Impostazioni']"); pg.wait_for_timeout(450)
with pg.expect_download() as dl: pg.locator(".sheet .opt:has-text('Scarica un backup')").click()
tmp = tempfile.mkdtemp(); bk = os.path.join(tmp, "backup-1.11.json"); dl.value.save_as(bk); pg.wait_for_timeout(500)
if wide:
    r = pg.evaluate("""() => { const t = document.querySelector('.toast'), s = document.querySelector('.ovl .sheet'); if (!t || !s) return null; const a = t.getBoundingClientRect(), b2 = s.getBoundingClientRect(); return [a.left, a.right, b2.left]; }""")
    ok("nota a comparsa: resta accanto al pannello laterale, non sopra", r is not None and r[1] <= r[2] + 1 and r[0] >= 0, r)
    shot(pg, "13_nota_e_pannello")
else:
    ok("nota a comparsa: dentro lo schermo", pg.evaluate("""() => { const t = document.querySelector('.toast'); if (!t) return false; const a = t.getBoundingClientRect(); return a.left >= 0 && a.right <= innerWidth; }"""))
close(pg)
back = json.load(open(bk, encoding="utf-8")); st = raw(pg)
ok("backup: contiene i campi nuovi", any(f.get("kind") == "comet" for f in back["cfg"]["funds"]) and any(f.get("out") and f.get("worth") for f in back["cfg"]["funds"]) and any(f.get("plan") for f in back["cfg"]["funds"])
   and any(l.get("auto") is False for l in back["cfg"]["incomes"]) and any(r.get("every") == 24 and r.get("auto") is False for r in back["cfg"]["fixed"]) and any(t.get("est") is not None for t in back["txs"]) and len(back["cfg"]["log"]) >= 6)
ok("backup: uguale a quello che l'app ha in memoria", json.dumps(back["cfg"]["funds"], sort_keys=True) == json.dumps(st["cfg"]["funds"], sort_keys=True) and len(back["txs"]) == len(st["txs"]))
errs_prima = len(errs)
pg2 = ctx()
pg2.click(".startopt:has-text('Importa un file')"); pg2.wait_for_timeout(300); pg2.click(".startopt >> nth=0"); pg2.wait_for_timeout(300)
with pg2.expect_file_chooser() as fc: pg2.click(".ob .btn >> text=Scegli il file")
fc.value.set_files(bk); pg2.wait_for_timeout(900)
ok("backup riletto: la prima schermata dice cosa ha trovato", "Hai importato" in pg2.inner_text(".ob") and "entrate stimate" in pg2.inner_text(".ob"), pg2.inner_text(".ob")[:200])
testi(pg2, "avvio da file"); shot(pg2, "14_avvio_da_backup")
pg2.evaluate("document.querySelector('.ob .bd').scrollTop = 9999"); pg2.wait_for_timeout(200)
pg2.click(".ob .btn >> text=Comincia"); pg2.wait_for_timeout(1500)
s2 = raw(pg2); norm = lambda l: json.dumps(l, sort_keys=True)
ok("backup riletto: Fondi, Cometa, investimento e calendario identici", norm(s2["cfg"]["funds"]) == norm(back["cfg"]["funds"]))
ok("backup riletto: entrate, spese fisse e voci della Cometa identiche", norm(s2["cfg"]["incomes"]) == norm(back["cfg"]["incomes"]) and norm(s2["cfg"]["fixed"]) == norm(back["cfg"]["fixed"]))
ok("backup riletto: Storia identica", norm(s2["cfg"]["log"]) == norm(back["cfg"]["log"]))
ids2 = {t["id"]: t for t in s2["txs"]}
ok("backup riletto: tutti i movimenti, con stima e conferma", all(t["id"] in ids2 and ids2[t["id"]].get("est") == t.get("est") and ids2[t["id"]]["amount"] == t["amount"] for t in back["txs"]) and len(s2["txs"]) - len(back["txs"]) in (0, 1), [len(s2["txs"]), len(back["txs"])])
ok("backup riletto: stesse schermate", pg2.locator(".fund.cmt").count() == 1 and pg2.locator(".fund.inv").count() == 1 and pg2.locator(".incard.man").count() == 1)
shot(pg2, "15_dopo_il_backup")

# ================= 6. file "da un'altra app": l'esempio delle istruzioni =================
md = open(os.path.join(SRC, "sestante-converti.md"), encoding="utf-8").read()
ex = os.path.join(tmp, "altra-app.json"); open(ex, "w", encoding="utf-8").write(re.search(r"```json\n(.*?)```", md, re.S).group(1))
pg3 = ctx()
pg3.click(".startopt:has-text('Importa un file')"); pg3.wait_for_timeout(300); pg3.click(".startopt >> nth=1"); pg3.wait_for_timeout(300)
with pg3.expect_file_chooser() as fc: pg3.click(".ob .btn >> text=Scegli il file")
fc.value.set_files(ex); pg3.wait_for_timeout(900)
pg3.evaluate("document.querySelector('.ob .bd').scrollTop = 9999"); pg3.wait_for_timeout(200)
pg3.click(".ob .seg button >> text=Non adesso"); pg3.click(".ob .btn >> text=Comincia"); pg3.wait_for_timeout(1500)
s3 = raw(pg3)
ok("da un'altra app: la Cometa con la sua voce", pg3.locator(".fund.cmt .tag.comet").count() == 1 and "Bollo auto" in pg3.inner_text(".fund.cmt"), pg3.inner_text(body)[:300] if pg3.locator(body).count() else "")
# il versato parte da 100,00 e cresce con le ricariche dei mesi passati dalla data del file
ok("da un'altra app: l'investimento fuori conto, con il versato e il valore di oggi", pg3.locator(".fund.inv").count() == 1 and re.search(r"versato [\d.]+00,00 - vale 1\.490,00", pg3.inner_text(".fund.inv")) is not None, pg3.inner_text(".fund.inv") if pg3.locator(".fund.inv").count() else "manca")
ok("da un'altra app: l'entrata che registro io, con l'incasso di ottobre fuori dal mese", pg3.locator(".incard.man").count() == 1 and "arrivati 0,00 di 400,00 stimati" in pg3.inner_text(".incard.man"), pg3.inner_text(".incard.man") if pg3.locator(".incard.man").count() else "")
ok("da un'altra app: il calendario del Fondo", any(f["id"] == "f-svago" and f.get("plan", {}).get("pauses") == [{"from": "2027-02", "to": "2027-04"}] and f["plan"]["over"] == {"2027-07": 250} for f in s3["cfg"]["funds"]))
ok("da un'altra app: l'entrata a mano non si è registrata da sola", not any(t["id"].startswith("in-i-lezioni") for t in s3["txs"]))
testi(pg3, "da un'altra app"); shot(pg3, "16_da_un_altra_app")

# ================= 7. service worker =================
sw = pg.evaluate("""async () => { if (!('serviceWorker' in navigator)) return 'assente'; for (let i = 0; i < 40; i++) { const r = await navigator.serviceWorker.getRegistration(); if (r && (r.active || r.waiting || r.installing)) return 'ok'; await new Promise((f) => setTimeout(f, 250)); } return 'no'; }""")
ok("service worker: si registra", sw == "ok", sw)
ko = [e for e in errs if e.startswith("FALLITO")]; cons = [e for e in errs if not e.startswith("FALLITO")]
print(f"{tag}: {n_ok} controlli passati, {len(ko)} falliti, console: {cons}")
for e in ko: print("  ", e)
b.close(); p.stop()
sys.exit(1 if ko or cons else 0)
