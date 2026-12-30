"""Prove nel browser del Lotto G della 1.11.0 (la plancia per schermi larghi, da 1.100 px).
Uso: python3 test/shoot111g.py LARGHEZZA ALTEZZA [cartella immagini]   (1180 820, 1440 900, 1920 1080)
Serve pkg/dist su http://localhost:8812 e state.json nella cartella da cui si lancia (python3 test/mkstate.py).
Controlla: la fascia con i comandi e la curva larga, il cielo che gira, il grafico unico (assi, linee, barre, media,
segni, 6 / 12 / 24, Riserva / In tutto), il grafico chiuso e riaperto, i riquadri accesi e spenti, le maniglie con
mouse, dito e tastiera, il mese scelto, il Fondo a fuoco e il filtro tolto, ogni tipo di foglio come pannello laterale
con la pila di sempre, Mese per mese a tutta larghezza, il passaggio a 390 px e ritorno senza perdere lo stato, le
preferenze dopo il ricaricamento, il primo avvio, i dati di prova e il blocco con il PIN a schermo largo, i nomi dei
comandi e il fuoco da tastiera. Nessun errore in console."""
import datetime as dt, json, os, sys
from playwright.sync_api import sync_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); tag = f"v111g_{W}x{H}"
IMG = sys.argv[3] if len(sys.argv) > 3 else "shots"
ROOMY = W >= 1320
SIDE = 460
today = dt.date.today()
MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"]
def ym(n):
    m = today.year * 12 + today.month - 1 + n
    return f"{m // 12}-{m % 12 + 1:02d}"
def lungo(n): y = ym(n); return f"{MESI[int(y[5:]) - 1]} {y[:4]}"
st0 = json.load(open("state.json"))
st0["cfg"]["funds"].append({"id": "co", "kind": "comet", "name": "Ricorrenze", "icon": "star", "color": "#9A8FC4", "rule": {"kind": "calendar", "value": 0}, "cap": "accumulate", "state": "active", "star": None})
st0["cfg"]["fixed"].append({"id": "x9", "name": "Bollo auto", "amount": 240, "fundId": "co", "unit": "month", "every": 12, "months": None, "start": ym(5) + "-10", "until": None, "active": True, "auto": True, "lastApplied": today.isoformat()})
for f in st0["cfg"]["funds"]:
    if f["id"] == "f4": f["plan"] = {"from": None, "pauses": [{"from": ym(2), "to": ym(3)}], "over": {ym(6): 250}}
state = json.dumps(st0)
p = sync_playwright().start(); b = p.chromium.launch(); errs = []; n_ok = 0
def ctx(pre=True, w=W, h=H, **kw):
    c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, **kw)
    if pre: c.add_init_script(f"try{{if(!localStorage.getItem('sestante-v15'))localStorage.setItem('sestante-v15', {json.dumps(state)})}}catch(e){{}}")
    pg = c.new_page(); pg.set_default_timeout(8000); pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    pg.goto("http://localhost:8812/"); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(800); return pg
def _crollo(t, v, tb):
    import traceback; traceback.print_exception(t, v, tb, limit=-1); print(f"{tag}: interrotto dopo {n_ok} controlli, errori: {errs}")
    try: print(pg.evaluate("[...document.querySelectorAll('.pan')].map((e) => e.dataset.pane + ': ' + e.textContent.slice(0, 160)).join(' || ') + ' ## ' + (document.querySelector('.ovl') ? 'foglio aperto' : '') + innerWidth")); pg.screenshot(path=os.path.join(IMG, tag + "_crollo.png"))
    except Exception as e: print("niente pagina", e)
sys.excepthook = _crollo
def shot(pg, n, **k): os.makedirs(IMG, exist_ok=True); pg.screenshot(path=os.path.join(IMG, f"{tag}_{n}.png"), **k)
def ok(nome, cond, info=""):
    global n_ok
    if cond: n_ok += 1
    else: errs.append(f"FALLITO: {nome} {info}")
def leggi(pg): return json.loads(pg.evaluate("localStorage.getItem('sestante-v15')"))
def ui(pg): pg.wait_for_timeout(750); return leggi(pg)["cfg"].get("ui", {})
def chiudi(pg, n=8):
    for _ in range(n):
        if not pg.locator(".ovl").count(): return
        pg.locator(".ovl .sheet .hd .icobtn[aria-label=Chiudi]").last.click(); pg.wait_for_timeout(350)
    raise SystemExit("il foglio non si chiude")
def panes(pg): return pg.evaluate("[...document.querySelectorAll('.desk .pan')].map((e) => e.dataset.pane)")
def larg(pg): return pg.evaluate("[...document.querySelectorAll('.desk .pan')].map((e) => Math.round(e.getBoundingClientRect().width * 10) / 10)")
def premuti(pg): return pg.evaluate("[...document.querySelectorAll('.tgs .tg')].map((e) => e.getAttribute('aria-pressed')).join()")
def accendi(pg, *quali):
    """porta i riquadri accesi a essere esattamente quelli chiesti"""
    for i, k in enumerate(("past", "present", "future")):
        if k in quali and k not in panes(pg): pg.locator(".tgs .tg").nth(i).click(); pg.wait_for_timeout(250)
    for i, k in enumerate(("past", "present", "future")):
        if k not in quali and k in panes(pg): pg.locator(".tgs .tg").nth(i).click(); pg.wait_for_timeout(250)

GEO = """() => { const q = (s) => document.querySelector(s), W = innerWidth, H = innerHeight, r = (e) => e.getBoundingClientRect();
  const vis = (e) => { const x = r(e); return x.width > 0 && x.height > 0; };
  const out = [];   /* comandi della fascia che escono, si accavallano o hanno il testo tagliato */
  const bar = [...q('.dbar').children].filter(vis);
  bar.forEach((e, i) => { const a = r(e); if (a.left < 0 || a.right > W + .5) out.push('fuori: ' + e.className);
    if (i && a.left < r(bar[i - 1]).right - .5) out.push('sopra: ' + e.className);
    if (e.tagName === 'BUTTON' && !e.classList.contains('filtro') && e.scrollWidth > e.clientWidth + 1) out.push('tagliato: ' + e.className); });
  const rows = ['.dleg', '.fascia'].map(q).filter(Boolean);
  rows.forEach((row) => { const k = [...row.children].filter(vis); k.forEach((e, i) => { const a = r(e); if (a.right > r(row).right + 1) out.push('fuori: ' + row.className + ' ' + e.className + ' ' + e.textContent.slice(0, 16));
    if (i && a.left < r(k[i - 1]).right - .5) out.push('sopra: ' + row.className + ' ' + e.textContent.slice(0, 16)); }); });
  const pans = [...document.querySelectorAll('.desk .pan, .desk .mpan, .desk .mside')].map(r);
  const sky = r(q('.sky.deck')), desk = r(q('.desk'));
  /* testi delle intestazioni e delle righe che escono dal loro riquadro */
  document.querySelectorAll('.desk .pan').forEach((p) => { const pr = r(p); p.querySelectorAll('.panh *, .pb b, .pb small, .pb .num, .pb button').forEach((e) => { if (!vis(e)) return; const a = r(e);
    if (a.right > pr.right + .5 || a.left < pr.left - .5) out.push('riquadro ' + p.dataset.pane + ': ' + (e.textContent || e.className).slice(0, 24)); }); });
  return { app: Math.abs(r(q('.app')).width - W) < 1 && Math.abs(r(q('.app')).height - H) < 1,
    scorre: document.documentElement.scrollWidth <= W && document.body.scrollWidth <= W && document.documentElement.scrollHeight <= H,
    fascia: sky.left === 0 && Math.abs(sky.width - W) < 1 && sky.top === 0,
    curva: getComputedStyle(q('.sky.deck')).borderBottomLeftRadius, curvaD: getComputedStyle(q('.sky.deck')).borderBottomRightRadius,
    sotto: desk.top >= sky.bottom - 1 && Math.abs(desk.bottom - H) < 1,
    dentro: pans.length > 0 && pans.every((a) => a.left >= 23 && a.right <= W - 23 && a.top >= sky.bottom && a.bottom <= H - 20 && a.height > 150),
    min: Math.min(...pans.map((a) => a.width)), skyH: sky.height, deskH: desk.height, out }; }"""
def geo(pg, nome, curva=True, largo=280):
    d = pg.evaluate(GEO)
    ok(f"{nome}: app a tutto schermo, la pagina non scorre", d["app"] and d["scorre"], d)
    ok(f"{nome}: fascia da bordo a bordo, riquadri sotto fino in fondo", d["fascia"] and d["sotto"], d)
    if curva: ok(f"{nome}: curva larga della fascia", d["curva"] == "150px 40px" and d["curvaD"] == "150px 40px", d["curva"])
    ok(f"{nome}: riquadri dentro lo schermo, larghi almeno {largo}", d["dentro"] and d["min"] >= largo - .5, d)
    ok(f"{nome}: niente accavallato, fuori o tagliato", not d["out"], d["out"][:6])
    return d

# =============== 1. la plancia: fascia, grafico, riquadri ===============
pg = ctx()
ok("plancia: disposizione larga senza barre del telefono", pg.locator(".app.wide .sky.deck").count() == 1 and pg.locator(".topbar, .bnav, .content").count() == 0)
d0 = geo(pg, "plancia"); shot(pg, "01_plancia")
ok("plancia: senza una scelta, tre riquadri da 1.320 px e due sotto", panes(pg) == (["past", "present", "future"] if ROOMY else ["present", "future"]) and premuti(pg) == ("true,true,true" if ROOMY else "false,true,true"), panes(pg))
ok("fascia: nome, interruttori, Mese per mese, sincronizzazione, impostazioni, + Movimento", pg.evaluate("""() => [...document.querySelector('.dbar').children].map((e) => e.className.split(' ')[0]).join()""") == "wordmark,tgs,grow,dpill,icobtn,icobtn,cta", pg.evaluate("[...document.querySelector('.dbar').children].map((e) => e.className).join()"))
ok("fascia: sincronizzazione e impostazioni con il loro nome", pg.locator(".dbar .icobtn.sincro[aria-label^='Sincronizzazione']").count() == 1 and pg.locator(".dbar .icobtn[aria-label=Impostazioni]").count() == 1)
d = pg.evaluate("""() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const a = r('.dres'), c = r('.dch'), s = r('.dchart svg'), k = r('.dchart');
  return { sin: a.left, w: a.width, gap: c.left - a.right, destra: innerWidth - c.right, svg: Math.abs(s.width - k.width) < 1.5 && s.width > 600, alt: Math.abs(a.top + a.height / 2 - (c.top + c.height / 2)) < 2,
    cielo: document.querySelector('.sky.deck canvas.starsbg').dataset.run, big: parseFloat(getComputedStyle(document.querySelector('.dres .big')).fontSize) }; }""")
ok("fascia: a sinistra la Riserva (300 px), a destra il grafico", abs(d["sin"] - 32) < 1 and abs(d["w"] - 300) < 1 and abs(d["gap"] - 28) < 1 and abs(d["destra"] - 32) < 1 and d["alt"] and d["big"] == 42, d)
ok("grafico: disegnato alla larghezza del suo riquadro", d["svg"], d)
ok("cielo animato anche nella plancia", d["cielo"] == "1", d["cielo"])
ok("fascia: Riserva, nei Fondi, in tutto, Fai il Punto", pg.evaluate("document.querySelector('.dres').textContent").replace("\n", "").count("Riserva") >= 1 and all(x in pg.inner_text(".dres") for x in ("nei Fondi", "in tutto", "Fai il Punto")))
G = """() => { const c = document.querySelector('.dchart'), q = (s) => [...c.querySelectorAll(s)], r = (e) => e.getBoundingClientRect();
  const lab = q('.dcol text.ax:not(.yr)').map(r).sort((a, b) => a.left - b.left), yrs = q('text.ax.yr').map(r).sort((a, b) => a.left - b.left);
  const sov = (a) => a.some((x, i) => i && x.left < a[i - 1].right + 1);
  const box = r(c.querySelector('svg')), mk = q('.mark text').map(r);
  const hits = q('.hit'), today = r(c.querySelector('.today'));
  return { n: hits.length, now: +c.dataset.now, sel: +c.dataset.sel, lab: lab.length, labSov: sov(lab), yrSov: sov(yrs), yrs: yrs.length,
    assi: q('text.ax').filter((e) => e.getAttribute('text-anchor') === 'end').map((e) => e.textContent),
    past: c.querySelector('.lpast').getAttribute('d').split('L').length, fut: c.querySelector('.lfut').getAttribute('d').split('L').length, tratto: c.querySelector('.lfut').getAttribute('stroke-dasharray'),
    barP: q('.dcol.past rect, .dcol.now rect').length, barF: q('.dcol.plan rect').length, tenui: q('.dcol.plan rect').every((e) => e.getAttribute('opacity') === '0.4'), piene: q('.dcol.past rect').every((e) => e.getAttribute('opacity') === '1'),
    media: q('.avgl line').length, mediaFin: q('.avgl line').every((e) => Math.abs(+e.getAttribute('x2') - (today.left - box.left)) < 1.5),
    oggi: Math.abs(today.left - (r(hits[+c.dataset.now]).right)) < 1.5, zone: q('.zone').map((e) => e.textContent).join(),
    segni: q('.mark').map((e) => e.getAttribute('aria-label')), segniDentro: mk.every((a) => a.left >= box.left - 1 && a.right <= box.right + 1 && a.top >= box.top - 1),
    segniSov: mk.some((a, i) => mk.some((b, j) => j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)),
    dentro: q('text').map(r).every((a) => a.left >= box.left - 1 && a.right <= box.right + 1 && a.bottom <= box.bottom + 1) }; }"""
g = pg.evaluate(G)
ok("grafico: asse unico, 12 mesi fino a oggi e 12 previsti", g["n"] == 24 and g["now"] == 11 and g["sel"] == 11, g)
ok("grafico: linea piena del passato e tratteggiata della previsione", g["past"] >= 6 and g["fut"] == 13 and g["tratto"] == "5 4", g)
ok("grafico: barre piene nel passato, tenui nel futuro", g["barP"] >= 12 and g["barF"] >= 20 and g["tenui"] and g["piene"], g)
ok("grafico: due righe della media, fino a oggi", g["media"] == 2 and g["mediaFin"], g)
ok("grafico: oggi fra il mese in corso e il prossimo, zone con il loro nome", g["oggi"] and g["zone"] == "PASSATO,FUTURO", g)
ok("grafico: griglia con i valori sull'asse, per la linea e per le barre", len(g["assi"]) >= 5 and "0" in g["assi"] and any(x.endswith("k") for x in g["assi"]), g["assi"])
ok("grafico: mesi e anni sull'asse senza sovrapporsi", g["lab"] == 24 and not g["labSov"] and g["yrs"] == 2 and not g["yrSov"] and g["dentro"], g)
ok("grafico: segni sui traguardi e sulle scadenze, leggibili", len(g["segni"]) >= 2 and any("Bollo auto" in s for s in g["segni"]) and g["segniDentro"] and not g["segniSov"], g["segni"])
ok("grafico: legenda", all(x in pg.inner_text(".dleg") for x in ("Riserva", "prevista", "entra", "esce", "media 12 mesi")), pg.inner_text(".dleg"))

# 6 / 12 / 24 e Riserva / In tutto
pg.click(".dleg .pills button >> text=24"); pg.wait_for_timeout(500); g = pg.evaluate(G); geo(pg, "24 mesi")
ok("24 mesi: 24 passati e 24 previsti, etichette diradate senza sovrapporsi", g["n"] == 48 and g["now"] == 23 and (g["lab"] < 48 or W >= 1700) and g["lab"] >= 16 and not g["labSov"] and not g["yrSov"] and g["dentro"] and not g["segniSov"], g)
ok("24 mesi: lo stesso orizzonte nel riquadro Futuro", pg.inner_text(".p-future .prev .pills button.on") == "24" and ym(24)[:4] in pg.inner_text(".p-future .prev small"))
shot(pg, "02_24mesi")
pg.click(".p-future .prev .pills button >> text=6"); pg.wait_for_timeout(500); g = pg.evaluate(G)
ok("6 mesi: dal riquadro Futuro cambia anche il grafico", g["n"] == 12 and g["now"] == 5 and g["lab"] == 12 and pg.inner_text(".dleg [aria-label='Orizzonte in mesi'] button.on") == "6", g)
pg.click(".dleg .pills button >> text=12"); pg.wait_for_timeout(400)
d1 = pg.evaluate("[document.querySelector('.dchart .lfut').getAttribute('d'), document.querySelector('.dchart .hit.now').getAttribute('aria-label')]")
pg.click(".dleg .pills button >> text=In tutto"); pg.wait_for_timeout(400)
d2 = pg.evaluate("[document.querySelector('.dchart .lfut').getAttribute('d'), document.querySelector('.dchart .hit.now').getAttribute('aria-label')]")
ok("In tutto: cambiano linea, legenda e nomi dei mesi", d1[0] != d2[0] and "in tutto" in d2[1] and "Riserva" in d1[1] and "in tutto" in pg.inner_text(".dleg") and "Patrimonio previsto" in pg.inner_text(".p-future .prev small"), d2[1])
pg.click(".dleg .pills button >> text=Riserva"); pg.wait_for_timeout(300)

# ogni riquadro scorre per conto suo
accendi(pg, "past", "present", "future"); geo(pg, "tre riquadri"); shot(pg, "03_tre_riquadri")
d = pg.evaluate("""() => { const pb = [...document.querySelectorAll('.desk .pan .pb')]; const pr = document.querySelector('.p-present .pb'); pr.scrollTop = 220;
  return { scorre: pr.scrollHeight > pr.clientHeight, giu: pr.scrollTop, altri: pb.filter((e) => e !== pr).map((e) => e.scrollTop), pagina: document.documentElement.scrollTop + document.querySelector('.app').scrollTop,
    over: pb.map((e) => getComputedStyle(e).overflowY).join() }; }""")
ok("riquadri: ognuno scorre per conto suo, la pagina resta ferma", d["scorre"] and d["giu"] > 100 and d["altri"] == [0, 0] and d["pagina"] == 0 and d["over"] == "auto,auto,auto", d)
pg.evaluate("document.querySelector('.p-present .pb').scrollTop = 0")
d = pg.evaluate("""() => [...document.querySelectorAll('.desk .pan')].map((e) => { const h = e.querySelector('.panh'), c = getComputedStyle(e); return [h.querySelector('b').textContent, h.getBoundingClientRect().height, c.borderTopLeftRadius, !!h.querySelector('.pi svg'), h.querySelector('.icobtn[aria-label^="Chiudi il riquadro"]').getAttribute('aria-label')]; })""")
ok("riquadri: chiari, con icona, titolo e X", [x[0] for x in d] == ["Passato", "Presente", "Futuro"] and all(x[1] == 50 and x[2] == "22px" and x[3] for x in d) and d[2][4] == "Chiudi il riquadro Futuro", d)

# =============== 2. riquadri accesi e spenti ===============
pg.locator(".tgs .tg").nth(0).click(); pg.wait_for_timeout(300)
ok("interruttore: spegne il Passato", panes(pg) == ["present", "future"] and premuti(pg) == "false,true,true" and pg.locator(".desk .hand").count() == 1)
u = ui(pg); ok("interruttore: scelta salvata fra le preferenze del dispositivo", u.get("picked") is True and u["panes"] == {"past": False, "present": True, "future": True}, u)
geo(pg, "due riquadri"); shot(pg, "04_due_riquadri")
pg.click(".p-future .panh .icobtn[aria-label='Chiudi il riquadro Futuro']"); pg.wait_for_timeout(300)
ok("X del riquadro: lo spegne", panes(pg) == ["present"] and premuti(pg) == "false,true,false" and pg.locator(".desk .hand").count() == 0)
geo(pg, "un riquadro")
ok("un solo riquadro: la sua X è ferma", pg.locator(".p-present .panh .icobtn[aria-label^='Chiudi il riquadro']").is_disabled())
pg.locator(".tgs .tg").nth(1).click(); pg.wait_for_timeout(300)
ok("almeno un riquadro resta acceso", panes(pg) == ["present"] and "Almeno un riquadro" in pg.inner_text(".toasts"))
pg.locator(".tgs .tg").nth(0).focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(250); pg.keyboard.press("Tab"); pg.keyboard.press("Tab"); pg.keyboard.press("Space"); pg.wait_for_timeout(300)
ok("interruttori da tastiera", panes(pg) == ["past", "present", "future"] and premuti(pg) == "true,true,true", panes(pg))

# =============== 3. maniglie: mouse, tastiera, dito ===============
w0 = larg(pg)
def centro(i): r = pg.locator(".desk .hand").nth(i).bounding_box(); return r["x"] + r["width"] / 2, r["y"] + r["height"] / 2
x, y = centro(0); pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 30, y, steps=3); pg.mouse.move(x + 60, y, steps=3)
ok("maniglia: mentre si trascina la plancia lo sa", pg.locator(".desk.drag").count() == 1 and pg.locator(".desk .hand.on").count() == 1)
pg.mouse.up(); pg.wait_for_timeout(250); w1 = larg(pg)
ok("maniglia con il mouse: allarga a sinistra, stringe a destra, il terzo resta", abs(w1[0] - w0[0] - 60) < 2.5 and abs(w1[1] - w0[1] + 60) < 2.5 and abs(w1[2] - w0[2]) < 1.5 and pg.locator(".desk.drag").count() == 0, [w0, w1])
u = ui(pg); ok("maniglia: larghezze salvate fra le preferenze", isinstance(u.get("widths"), list) and len(u["widths"]) == 3 and u["widths"][0] > u["widths"][1], u.get("widths"))
x, y = centro(1); pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x - 2500, y, steps=4); pg.mouse.up(); pg.wait_for_timeout(250); w2 = larg(pg)
ok("maniglia: non scende sotto la larghezza minima", abs(w2[1] - 280) < 1.5 and abs(w2[0] - w1[0]) < 1.5 and abs(sum(w2) - sum(w0)) < 2, w2)
geo(pg, "larghezze cambiate"); shot(pg, "05_maniglie")
h = pg.locator(".desk .hand").nth(1); h.focus()
d = pg.evaluate("""() => { const e = document.activeElement, c = getComputedStyle(e); return [e.getAttribute('role'), e.getAttribute('aria-orientation'), e.getAttribute('aria-label'), +e.getAttribute('aria-valuenow'), c.outlineStyle, c.cursor, c.touchAction]; }""")
ok("maniglia: separatore con nome, valore e fuoco visibile", d[0] == "separator" and d[1] == "vertical" and d[2] == "Larghezza dei riquadri Presente e Futuro" and 0 < d[3] < 50 and d[4] == "solid" and d[5] == "col-resize" and d[6] == "none", d)
pg.keyboard.press("ArrowRight"); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(200); w3 = larg(pg)
ok("maniglia da tastiera: le frecce spostano di 24 px", abs(w3[1] - w2[1] - 48) < 2.5 and abs(w3[2] - w2[2] + 48) < 2.5, [w2, w3])
pg.keyboard.press("Shift+ArrowRight"); pg.wait_for_timeout(200); w4 = larg(pg)
ok("maniglia da tastiera: con Maiusc di 96 px (o fino al minimo)", abs(w4[1] - w3[1] - min(96, w3[2] - 280)) < 2.5, [w3, w4])
pg.keyboard.press("Enter"); pg.wait_for_timeout(200); w5 = larg(pg)
ok("maniglia: Invio rimette i due riquadri alla pari", abs(w5[1] - w5[2]) < 1.5 and abs(w5[0] - w4[0]) < 1.5, w5)
pg.locator(".desk .hand").nth(0).dblclick(); pg.wait_for_timeout(250); w6 = larg(pg)
ok("maniglia: doppio tocco, alla pari", abs(w6[0] - w6[1]) < 1.5, w6)
# dito: eventi puntatore di tipo touch
pg.evaluate("""() => { const h = document.querySelectorAll('.desk .hand')[0], r = h.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const ev = (t, dx) => h.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x + dx, clientY: y, button: 0 }));
  ev('pointerdown', 0); ev('pointermove', -20); ev('pointermove', -50); ev('pointerup', -50); }""")
pg.wait_for_timeout(250); w7 = larg(pg)
ok("maniglia con il dito: trascina", abs(w7[0] - w6[0] + 50) < 2.5 and abs(w7[1] - w6[1] - 50) < 2.5, [w6, w7])
u = ui(pg); ok("maniglie: l'ultima misura è quella salvata", abs(u["widths"][0] / u["widths"][1] - w7[0] / w7[1]) < .02, u.get("widths"))
pg.keyboard.press("Tab")

# =============== 4. grafico richiudibile ===============
alti = pg.evaluate("document.querySelector('.desk .pan').getBoundingClientRect().height")
pg.click(".dcl[aria-label='Chiudi il grafico']"); pg.wait_for_timeout(400)
d = pg.evaluate("""() => { const f = document.querySelector('.fascia'), k = [...f.children].filter((e) => e.getBoundingClientRect().width > 0), c = k.map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; });
  return { una: Math.max(...c) - Math.min(...c) < 3, h: f.getBoundingClientRect().height, testo: f.textContent, pan: document.querySelector('.desk .pan').getBoundingClientRect().height,
    big: parseFloat(getComputedStyle(f.querySelector('.big')).fontSize), ott: getComputedStyle(f.querySelector('.kv2 b.ot')).color }; }""")
ok("grafico chiuso: Riserva, nei Fondi, in tutto, prevista, Fai il Punto e Mostra il grafico su una sola fascia", d["una"] and d["h"] == 62 and all(x in d["testo"] for x in ("Riserva", "nei Fondi", "in tutto", "prevista a", "Fai il Punto", "Mostra il grafico")) and d["big"] == 30, d)
ok("grafico chiuso: la prevista in ottone", d["ott"] == "rgb(232, 168, 103)", d["ott"])
ok("grafico chiuso: i riquadri guadagnano altezza", d["pan"] > alti + 150 and pg.locator(".dchart, .dhero").count() == 0, [alti, d["pan"]])
u = ui(pg); ok("grafico chiuso: preferenza del dispositivo", u.get("chart") is False, u)
geo(pg, "grafico chiuso"); shot(pg, "06_grafico_chiuso")
pg.click(".fascia .dpill"); pg.wait_for_timeout(400)
ok("Mostra il grafico: si riapre", pg.locator(".dchart").count() == 1 and pg.locator(".fascia").count() == 0 and abs(pg.evaluate("document.querySelector('.desk .pan').getBoundingClientRect().height") - alti) < 1)
u = ui(pg); ok("grafico aperto: salvato", u.get("chart") is True, u)

# =============== 5. un mese scelto ===============
pg.click(f".dchart .hit[data-ym='{ym(-3)}']"); pg.wait_for_timeout(350)
ok("mese passato: scelto nel grafico, nel Passato e nel Presente", pg.get_attribute(".dchart", "data-sel") == "8" and pg.inner_text(".p-past .step small") == lungo(-3) and "a fine mese la Riserva era" in pg.inner_text(".p-present .mnote")
   and pg.get_attribute(".dbar .filtro.mese", "aria-label") == "Togli il mese scelto: " + lungo(-3) and pg.locator(".dchart text.ax.on").count() == 1, pg.inner_text(".p-past .step small"))
ok("mese passato: il Passato mostra quel mese", pg.inner_text(".p-past .ptools .seg button.on") == "Mesi" and pg.locator(".p-past .pvoci .riga").count() >= 3)
geo(pg, "mese passato"); shot(pg, "07_mese_passato")
pg.locator(".dchart .hit[aria-pressed=true]").focus(); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(250)
d = pg.evaluate("[document.activeElement.dataset.ym, document.querySelector('.dchart').dataset.sel, document.activeElement.getAttribute('aria-pressed'), getComputedStyle(document.activeElement).stroke]")
ok("grafico da tastiera: la freccia passa al mese dopo e il fuoco lo segue, visibile", d[0] == ym(-2) and d[1] == "9" and d[2] == "true" and d[3] == "rgb(232, 168, 103)" and pg.inner_text(".p-past .step small") == lungo(-2), d)
pg.click(".p-past .step .icobtn[aria-label='Periodo precedente']"); pg.wait_for_timeout(250)
ok("passo del Passato: muove anche il grafico", pg.get_attribute(".dchart", "data-sel") == "8" and pg.inner_text(".p-past .step small") == lungo(-3))
pg.click(f".dchart .hit[data-ym='{ym(2)}']"); pg.wait_for_timeout(350)
d = pg.inner_text(".p-future .mcard")
ok("mese futuro: la sua scheda nel Futuro, con quello che succede", lungo(2).capitalize() in d and "nel Piano" in d and "Riserva a fine mese" in d and "Svago e uscite: ricarica in pausa" in d and "la Riserva prevista è" in pg.inner_text(".p-present .mnote")
   and pg.get_attribute(".dchart", "data-sel") == "13", d)
geo(pg, "mese futuro"); shot(pg, "08_mese_futuro")
pg.click(f".dchart .hit[data-ym='{ym(2)}']"); pg.wait_for_timeout(300)
ok("mese scelto: toccarlo di nuovo torna a oggi", pg.locator(".filtro.mese, .mnote, .mcard").count() == 0 and pg.get_attribute(".dchart", "data-sel") == "11")
pg.click(f".dchart .hit[data-ym='{ym(-1)}']"); pg.wait_for_timeout(250); pg.click(".dbar .filtro.mese"); pg.wait_for_timeout(300)
ok("mese scelto: l'etichetta in alto lo toglie", pg.locator(".filtro.mese, .mnote").count() == 0 and pg.inner_text(".p-past .step small") == lungo(0))
# le altre unita' del Passato nel riquadro
pg.click(".p-past .ptools .seg button >> text=Settimane"); pg.wait_for_timeout(300)
ok("Passato: settimane con il passo", "settimana dal" in pg.inner_text(".p-past .step small") and "settimane" in pg.inner_text(".p-past .pvh"))
pg.click(".p-past .step .icobtn[aria-label='Periodo precedente']"); pg.wait_for_timeout(200)
pg.click(".p-past .ptools .seg button >> text=Periodo"); pg.wait_for_timeout(300)
ok("Passato: periodo da giorno a giorno", pg.locator(".p-past .perdates input[type=date]").count() == 2 and pg.locator(".p-past .step").count() == 0 and "dal " in pg.inner_text(".p-past .panh small"))
geo(pg, "Passato a periodo")
pg.click(".p-past .ptools .seg button >> text=Mesi"); pg.wait_for_timeout(300)
pg.click(".p-past .vsw"); pg.wait_for_timeout(300)
ok("Passato: elenco dei movimenti", pg.get_attribute(".p-past .vsw", "aria-pressed") == "true" and pg.locator(".p-past .righe .riga").count() >= 3 and "Movimenti" in pg.inner_text(".p-past .pvh"))
pg.click(".p-past .righe .riga >> nth=0"); pg.wait_for_timeout(400)
ok("Passato: un movimento apre il suo foglio", pg.locator(".ovl .sheet").count() == 1); chiudi(pg)
pg.click(".p-past .vsw"); pg.wait_for_timeout(250)
pg.click(".p-past .pvh .pills button >> text=3"); pg.wait_for_timeout(300)
ok("Passato: la media si sceglie nel riquadro", pg.inner_text(".p-past .pvh .pills button.on") == "3" and "media" in pg.inner_text(".p-past .ptrio"))
pg.click(".p-past .pvh .pills button >> text=12"); pg.wait_for_timeout(200)

# =============== 6. un Fondo a fuoco ===============
pg.click(".p-present .fund:has-text('Svago e uscite')"); pg.wait_for_timeout(450)
ok("fuoco: nessun foglio, etichetta in alto", pg.locator(".ovl").count() == 0 and pg.get_attribute(".dbar .filtro", "aria-label") == "Togli il filtro: Svago e uscite")
d = pg.inner_text(".dres")
ok("fuoco: a sinistra il Fondo con saldo, ricarica, speso e la spesa rapida", "Svago e uscite" in d and "ricarica" in d and "al mese" in d and "speso" in d and "Spesa da questo Fondo" in d, d)
g = pg.evaluate(G); leg = pg.inner_text(".dleg")
ok("fuoco: il grafico mostra saldo, ricariche e spese del Fondo", all(x in leg for x in ("saldo del Fondo", "previsto", "ricarica", "speso")) and "In tutto" not in leg and g["n"] == 24 and g["past"] >= 6 and g["fut"] == 13 and g["barF"] >= 12, [leg, g])
ok("fuoco: pausa ed eccezione segnate sul grafico", any(s.startswith("pausa") and lungo(2)[:3] in s for s in g["segni"]) and any(s.startswith("250,00") for s in g["segni"]) and not g["segniSov"] and g["segniDentro"], g["segni"])
d = pg.evaluate(f"""() => {{ const h = (ym) => document.querySelector(`.dchart .hit[data-ym="${{ym}}"]`).getAttribute('aria-label'); return [h('{ym(1)}'), h('{ym(2)}'), h('{ym(3)}'), h('{ym(4)}'), h('{ym(6)}')]; }}""")
ok("fuoco: ricariche previste con pausa ed eccezione", "ricarica 150,00" in d[0] and "ricarica 0,00" in d[1] and "ricarica 0,00" in d[2] and "ricarica 150,00" in d[3] and "ricarica 250,00" in d[4], d)
d = pg.evaluate("""() => { const p = document.querySelector('.p-past'); return { sub: p.querySelector('.step small').textContent, n: parseInt(p.querySelector('.cnt-f').textContent, 10), righe: p.querySelectorAll('.fmov .riga').length, h4: p.querySelector('.ph4').textContent,
  trio: p.querySelector('.ptrio').textContent, cerca: p.querySelector('.cercabtn span').textContent, anno: [...p.querySelectorAll('.ph4')].map((e) => e.textContent).join('|'), mini: (p.querySelector('.pmini') || {}).textContent }; }""")
ok("fuoco: il Passato elenca i suoi movimenti con la somma", d["sub"] == "Svago e uscite, " + lungo(0) and d["n"] == d["righe"] and d["n"] >= 1 and "somma" in d["h4"] and all(x in d["trio"] for x in ("Ricarica", "Speso", "Avanzo")) and d["cerca"] == "Svago e uscite", d)
ok("fuoco: gli ultimi 12 mesi del Fondo", "Negli ultimi 12 mesi" in d["anno"] and all(x in (d["mini"] or "") for x in ("massimo", "minimo", "totale")), d)
d = pg.inner_text(".p-present")
ok("fuoco: il Presente apre la sua scheda", pg.locator(".p-present .sheet.inl").count() == 1 and pg.inner_text(".p-present .panh small") == "Svago e uscite" and all(x in d for x in ("In programma", "Pausa da", "Riempi", "Movimenti", "Tutti i Fondi e le Stelle")), d[:200])
geo(pg, "Fondo a fuoco"); shot(pg, "09_fondo_a_fuoco")
pg.click(f".dchart .hit[data-ym='{ym(-1)}']"); pg.wait_for_timeout(300)
ok("fuoco e mese: il Passato elenca i movimenti del Fondo in quel mese", pg.inner_text(".p-past .step small") == "Svago e uscite, " + lungo(-1) and pg.locator(".dbar .filtro").count() == 2)
geo(pg, "Fondo a fuoco e mese scelto")
pg.click(".dbar .filtro.mese"); pg.wait_for_timeout(250)
pg.click(".p-past .cercabtn"); pg.wait_for_timeout(450)
ok("fuoco: Cerca si apre già sul Fondo", pg.locator(".ovl .sheet .cercain").count() == 1 and pg.evaluate("document.querySelector('.ovl select[aria-label=Voce]').selectedOptions[0].textContent") == "Svago e uscite"); chiudi(pg)
pg.click(".dcl"); pg.wait_for_timeout(350)
d = pg.inner_text(".fascia")
ok("fuoco con il grafico chiuso: la fascia parla del Fondo", all(x in d for x in ("Svago e uscite", "ricarica al mese", "speso nel mese", "previsto a", "Spesa da questo Fondo", "Mostra il grafico")), d)
geo(pg, "fuoco, grafico chiuso"); shot(pg, "10_fuoco_chiuso")
pg.click(".fascia .dpill"); pg.wait_for_timeout(350)
pg.click(".dbar .filtro"); pg.wait_for_timeout(350)
ok("fuoco: l'etichetta in alto toglie il filtro", pg.locator(".filtro, .sheet.inl").count() == 0 and "Riserva" in pg.inner_text(".dleg") and pg.locator(".p-present .fund").count() >= 5 and pg.locator(".p-past .pvoci").count() == 1 and pg.inner_text(".p-past .step small") == lungo(0))
pg.click(".p-future .starrow:not(.cometrow) >> nth=0"); pg.wait_for_timeout(450)
g = pg.evaluate(G)
ok("fuoco su una Stella dal Futuro: traguardo sul grafico, scheda nel Presente", "Stella" in pg.inner_text(".dres .lbl") and any(s.startswith("traguardo") for s in g["segni"]) and pg.locator(".p-present .sheet.inl").count() == 1 and "Spesa da questa Stella" in pg.inner_text(".dres"), g["segni"])
shot(pg, "11_stella_a_fuoco")
pg.click(".p-present .backrow"); pg.wait_for_timeout(300)
ok("fuoco: 'Tutti i Fondi e le Stelle' lo toglie", pg.locator(".filtro, .sheet.inl").count() == 0)
pg.click(".p-future .starrow.cometrow"); pg.wait_for_timeout(450)
g = pg.evaluate(G); d = pg.evaluate(f"document.querySelector('.dchart .hit[data-ym=\"{ym(5)}\"]').getAttribute('aria-label')")
ok("fuoco sulla Cometa: la scadenza è una spesa prevista e un segno", any(s.startswith("Bollo auto") for s in g["segni"]) and "speso 240,00" in d and "Cometa" in pg.inner_text(".dres .lbl") and "Voci" in pg.inner_text(".p-present .sheet.inl"), [g["segni"], d])
pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
ok("fuoco: Esc lo toglie", pg.locator(".filtro, .sheet.inl").count() == 0)
pg.locator(".dchart .mark[role=button]").first.click(); pg.wait_for_timeout(400)
ok("fuoco da un segno del grafico", pg.locator(".dbar .filtro").count() == 1 and pg.locator(".p-present .sheet.inl").count() == 1)
pg.click(".dbar .filtro"); pg.wait_for_timeout(300)
pg.click(".p-past .pvoci .riga >> nth=1"); pg.wait_for_timeout(400)
ok("fuoco da una voce del Passato", pg.locator(".dbar .filtro").count() == 1 and pg.locator(".p-past .cnt-f").count() == 1)
pg.click(".dbar .filtro"); pg.wait_for_timeout(300)

# =============== 7. ogni foglio come pannello laterale ===============
LATO = """() => { const all = document.querySelectorAll('.ovl'), o = all[all.length - 1], s = o.querySelector('.sheet'), r = s.getBoundingClientRect(), a = o.getBoundingClientRect(), c = getComputedStyle(s);
  const ft = s.querySelector('.ft'), kids = [...s.querySelectorAll('.bd > *, .ft > *, .hd > *')].filter((e) => e.getBoundingClientRect().width > 0);
  return { n: all.length, w: r.width, destra: innerWidth - r.right, top: r.top, h: r.height, ovl: a.width === innerWidth && a.height === innerHeight && a.left === 0, pos: getComputedStyle(o).position,
    raggio: [c.borderTopLeftRadius, c.borderBottomLeftRadius, c.borderTopRightRadius].join(), titolo: (s.querySelector('h3') || {}).textContent, ruolo: s.getAttribute('role'),
    piede: !ft || Math.abs(ft.getBoundingClientRect().bottom - innerHeight) < 1.5, fuori: kids.filter((e) => { const k = e.getBoundingClientRect(); return k.left < r.left - 1 || k.right > r.right + 1; }).map((e) => e.className).slice(0, 4),
    maniglia: getComputedStyle(s.querySelector('.hd'), '::before').display, sx: document.documentElement.scrollWidth }; }"""
visti = []
def lato(pg, nome, titolo=None):
    pg.wait_for_timeout(120)
    if not pg.locator(".ovl .sheet").count(): ok(f"{nome}: il foglio si apre", False); return
    d = pg.evaluate(LATO); visti.append(nome)
    ok(f"{nome}: pannello laterale a destra, alto quanto lo schermo", abs(d["w"] - SIDE) < 1 and abs(d["destra"]) < 1 and abs(d["top"]) < 1 and abs(d["h"] - H) < 1 and d["ovl"] and d["pos"] == "fixed" and d["n"] == 1, d)
    ok(f"{nome}: angoli a sinistra, niente maniglia del telefono, piede in fondo", d["raggio"] == "24px,24px,0px" and d["maniglia"] == "none" and d["piede"] and d["ruolo"] == "dialog", d)
    ok(f"{nome}: niente esce dal pannello, la pagina non scorre", not d["fuori"] and d["sx"] <= W, d)
    if titolo: ok(f"{nome}: titolo", titolo in (d["titolo"] or ""), d["titolo"])
pg.click(".dbar .cta"); pg.wait_for_timeout(450); lato(pg, "nuova spesa", "Nuova spesa"); shot(pg, "12_pannello_spesa")
ok("nuova spesa: tastierino nel pannello", pg.evaluate("document.querySelector('.ovl .keypad').getBoundingClientRect().width") <= SIDE)
pg.click(".ovl .seg button >> text=Entrata"); pg.wait_for_timeout(300); lato(pg, "nuova entrata")
pg.mouse.click(60, H - 60); pg.wait_for_timeout(400)
ok("pannello: toccando fuori si chiude", pg.locator(".ovl").count() == 0)
pg.click(".dres button.big"); pg.wait_for_timeout(450); lato(pg, "Riserva"); chiudi(pg)
pg.click(".dres .pointbtn"); pg.wait_for_timeout(450); lato(pg, "Punto"); shot(pg, "13_pannello_punto"); chiudi(pg)
pg.click(".dbar .icobtn[aria-label=Impostazioni]"); pg.wait_for_timeout(450); lato(pg, "Impostazioni", "Impostazioni"); shot(pg, "14_pannello_impostazioni")
pg.click(".ovl .opt >> text=Come funziona sestante"); pg.wait_for_timeout(450)
ok("Guida: pannello a destra", abs(pg.evaluate("innerWidth - [...document.querySelectorAll('.ovl .sheet')].pop().getBoundingClientRect().right")) < 1 and "Come funziona" in pg.locator(".ovl .sheet h3").last.inner_text())
pg.locator(".ovl .sheet .hd .icobtn[aria-label=Chiudi]").last.click(); pg.wait_for_timeout(350)
pg.click(".ovl .opt >> text=Blocca l'apertura"); pg.wait_for_timeout(450); lato(pg, "Sicurezza")
pg.locator(".ovl .sheet .hd .icobtn[aria-label=Chiudi]").click(); pg.wait_for_timeout(350)
ok("pila: chiudendo la Sicurezza si torna alle Impostazioni", pg.inner_text(".ovl .sheet h3") == "Impostazioni")
pg.click(".ovl .opt >> text=Esporta i movimenti"); pg.wait_for_timeout(450); lato(pg, "Esporta"); chiudi(pg)
pg.click(".p-present .plancard .go"); pg.wait_for_timeout(450); lato(pg, "Piano", "Piano"); shot(pg, "15_pannello_piano")
pg.click(".ovl .sheet .inline .nm >> nth=0"); pg.wait_for_timeout(450); lato(pg, "entrata stimata")
pg.locator(".ovl .sheet .hd .icobtn[aria-label=Chiudi]").click(); pg.wait_for_timeout(350)
ok("pila: dall'entrata si torna al Piano", "Piano" in pg.inner_text(".ovl .sheet h3"))
pg.click(".ovl .sheet .rowcmd >> nth=0"); pg.wait_for_timeout(450); lato(pg, "conferma")
pg.locator(".ovl .sheet .hd .icobtn[aria-label=Chiudi]").click(); pg.wait_for_timeout(350)
fx = pg.locator(".ovl .sheet .inline:has-text('Netflix') .nm")
if fx.count(): fx.first.click(); pg.wait_for_timeout(450); lato(pg, "spesa fissa"); pg.locator(".ovl .sheet .hd .icobtn[aria-label=Chiudi]").click(); pg.wait_for_timeout(350)
chiudi(pg)
pg.click(".p-present .sec .add >> nth=0"); pg.wait_for_timeout(450); lato(pg, "nuovo Fondo"); shot(pg, "16_pannello_fondo"); chiudi(pg)
pg.click(".p-future .sec .add"); pg.wait_for_timeout(450); lato(pg, "nuova Stella"); chiudi(pg)
pg.click(".p-past .cercabtn"); pg.wait_for_timeout(450); lato(pg, "Cerca"); shot(pg, "17_pannello_cerca"); chiudi(pg)
pg.click(".p-past .pins .riga >> nth=0"); pg.wait_for_timeout(450); lato(pg, "voce delle entrate")
pg.click(".ovl .sheet .inline >> nth=0"); pg.wait_for_timeout(450); lato(pg, "movimento"); chiudi(pg)
pg.click(".p-present .fund:has-text('Svago e uscite') .ico.quick"); pg.wait_for_timeout(450); lato(pg, "spesa rapida da un Fondo", "Svago e uscite")
ok("spesa rapida: non mette a fuoco il Fondo", pg.locator(".dbar .filtro").count() == 0); chiudi(pg)
pg.click(".p-present .fund:has-text('Svago e uscite')"); pg.wait_for_timeout(400)
pg.click(".p-present .sheet.inl .btn >> text=Riempi"); pg.wait_for_timeout(450); lato(pg, "Riempi"); chiudi(pg)
pg.click(".p-present .sheet.inl .btn >> text=Un mese diverso"); pg.wait_for_timeout(450); lato(pg, "eccezione di un mese"); chiudi(pg)
pg.click(".p-present .sheet.inl .inlcmd .icobtn[aria-label=Modifica]"); pg.wait_for_timeout(450); lato(pg, "modifica del Fondo"); chiudi(pg)
pg.click(".p-present .sheet.inl .btn >> text=Chiudi o elimina"); pg.wait_for_timeout(450); lato(pg, "chiudi o elimina"); chiudi(pg)
pg.click(".dres .pointbtn.ghost"); pg.wait_for_timeout(450); lato(pg, "spesa dal Fondo a fuoco", "Svago e uscite"); chiudi(pg)
pg.click(".dbar .filtro"); pg.wait_for_timeout(300)
pg.click(".p-future .starrow.cometrow"); pg.wait_for_timeout(400)
pg.click(".p-present .sheet.inl .sec .add[aria-label='Nuova ricorrenza']"); pg.wait_for_timeout(450); lato(pg, "voce della Cometa"); chiudi(pg)
pg.click(".dbar .filtro"); pg.wait_for_timeout(300)
# con il Presente spento la scheda del Fondo si apre di lato
accendi(pg, "past", "future"); pg.click(".p-future .starrow:not(.cometrow) >> nth=0"); pg.wait_for_timeout(450)
lato(pg, "scheda della Stella con il Presente spento"); ok("Presente spento: resta comunque a fuoco", pg.locator(".dbar .filtro").count() == 1 and pg.locator(".sheet.inl").count() == 0)
shot(pg, "18_pannello_scheda"); chiudi(pg); pg.click(".dbar .filtro"); pg.wait_for_timeout(250); accendi(pg, "past", "present", "future")
ok("fogli: almeno 20 tipi provati come pannello laterale", len(visti) >= 20, len(visti))
# le nuvolette restano dentro lo schermo
pg.click(".dres .hintb"); pg.wait_for_timeout(300)
d = pg.evaluate("(() => { const r = document.querySelector('.hintbox').getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom, innerWidth, innerHeight]; })()")
ok("nuvoletta: accanto al suo comando, dentro lo schermo", d[0] >= 0 and d[1] <= d[4] and d[2] >= 0 and d[3] <= d[5] and d[0] < 400, d); shot(pg, "19_nuvoletta")
pg.click(".dres .hintb"); pg.wait_for_timeout(250)
ok("nuvoletta: si richiude, niente resta a fuoco", pg.locator(".hintbox, .filtro").count() == 0)

# =============== 8. Mese per mese a tutta larghezza ===============
pg.click(".dbar .dpill"); pg.wait_for_timeout(600)
d = pg.evaluate("""() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const t = r('.mpm.full .mpan'), s = r('.mpm.full .mside'), sky = r('.sky.deck'), w = document.querySelector('.mwrap');
  return { sin: t.left, w: t.width, lato: s.width, destra: innerWidth - s.right, gap: s.left - t.right, top: t.top - sky.bottom, giu: innerHeight - t.bottom, sky: sky.height, orizz: w.scrollWidth > w.clientWidth,
    now: (() => { const n = document.querySelector('.mt th.now').getBoundingClientRect(), k = w.getBoundingClientRect(); return n.left > k.left && n.right < k.right; })(), premuto: document.querySelector('.dbar .dpill').getAttribute('aria-pressed') }; }""")
ok("Mese per mese: tutta la larghezza, con In programma a fianco", abs(d["sin"] - 24) < 1 and abs(d["destra"] - 24) < 1 and d["lato"] == 272 and abs(d["w"] - (W - 48 - 272 - 14)) < 1.5 and abs(d["giu"] - 22) < 1.5 and d["premuto"] == "true", d)
ok("Mese per mese: la fascia resta sottile, niente riquadri né fogli", d["sky"] < 100 and pg.locator(".desk .pan, .ovl, .dhero, .fascia").count() == 0 and pg.locator(".sky.deck.slim").count() == 1, d)
ok("Mese per mese: tabella centrata sul mese in corso", d["now"], d)
geo(pg, "Mese per mese", largo=272); shot(pg, "20_mese_per_mese")
pg.click(".mt td.plan.tap >> nth=2"); pg.wait_for_timeout(450); lato(pg, "cella di Mese per mese")
ok("Mese per mese: la tabella resta sotto il pannello", pg.locator(".desk.mpmdesk .mt").count() == 1); shot(pg, "21_mpm_cella"); chiudi(pg)
pg.click(".mside .evn >> nth=0"); pg.wait_for_timeout(450); lato(pg, "scheda dal riquadro In programma"); chiudi(pg)
ok("Mese per mese: chiuso il pannello resta la tabella", pg.locator(".desk.mpmdesk .mt").count() == 1)
pg.keyboard.press("Escape"); pg.wait_for_timeout(350)
ok("Mese per mese: Esc torna ai riquadri", pg.locator(".mpmdesk").count() == 0 and len(panes(pg)) == 3 and pg.get_attribute(".dbar .dpill", "aria-pressed") == "false")
pg.click(".p-future .distbtn"); pg.wait_for_timeout(500)
ok("Mese per mese: si apre anche dal riquadro Futuro", pg.locator(".desk.mpmdesk .mt").count() == 1)
pg.click(".mhd .icobtn[aria-label=Chiudi]"); pg.wait_for_timeout(350)
ok("Mese per mese: la X torna ai riquadri", pg.locator(".mpmdesk").count() == 0 and len(panes(pg)) == 3)

# =============== 9. cambio di larghezza: telefono e ritorno ===============
pg.click(".p-present .fund:has-text('Svago e uscite')"); pg.wait_for_timeout(350)
pg.click(".dbar .icobtn[aria-label=Impostazioni]"); pg.wait_for_timeout(400)
pg.set_viewport_size({"width": 390, "height": 844}); pg.wait_for_timeout(600)
d = pg.evaluate("""() => { const s = document.querySelector('.ovl .sheet').getBoundingClientRect(); return { wide: !!document.querySelector('.app.wide'), bnav: !!document.querySelector('.bnav'), top: !!document.querySelector('.topbar'),
  basso: Math.abs(s.bottom - innerHeight) < 1, w: s.width, sopra: s.top > 20, titolo: document.querySelector('.ovl .sheet h3').textContent, sx: document.documentElement.scrollWidth, tempo: (document.querySelector('.nb.on') || {}).textContent }; }""")
ok("a 390 px: torna la disposizione del telefono", not d["wide"] and d["bnav"] and d["top"] and d["sx"] <= 390 and d["tempo"] == "Presente", d)
ok("a 390 px: il foglio aperto resta aperto, dal basso", d["titolo"] == "Impostazioni" and d["basso"] and d["w"] <= 390 and d["sopra"], d)
shot(pg, "22_a_390")
pg.locator(".ovl").last.click(position={"x": 8, "y": 6}); pg.wait_for_timeout(350)
pg.click(".nb >> text=Passato"); pg.wait_for_timeout(500)
pg.click(".granseg .seg button >> text=Anni"); pg.wait_for_timeout(300)
pg.click(".addb"); pg.wait_for_timeout(400); pg.click(".keypad button >> text=4"); pg.click(".keypad button >> text=2"); pg.wait_for_timeout(200)
pg.set_viewport_size({"width": W, "height": H}); pg.wait_for_timeout(700)
ok("ritorno: di nuovo la plancia, con il Fondo ancora a fuoco", pg.locator(".app.wide .sky.deck").count() == 1 and pg.locator(".bnav").count() == 0 and pg.get_attribute(".dbar .filtro", "aria-label") == "Togli il filtro: Svago e uscite")
ok("ritorno: il foglio aperto sul telefono è ora un pannello, con quello che si era scritto", "42" in pg.inner_text(".ovl .amount .v") and abs(pg.evaluate("innerWidth - document.querySelector('.ovl .sheet').getBoundingClientRect().right")) < 1)
lato(pg, "spesa dopo il ritorno"); chiudi(pg)
ok("ritorno: l'unità scelta nel Passato sul telefono è la stessa nel riquadro", pg.inner_text(".p-past .ptools .seg button.on") == "Anni" and "anno " in pg.inner_text(".p-past .step small"))
pg.click(".p-past .ptools .seg button >> text=Mesi"); pg.wait_for_timeout(250)
pg.click(".dbar .filtro"); pg.wait_for_timeout(250); geo(pg, "dopo il ritorno")
pg.click(".dbar .dpill"); pg.wait_for_timeout(450)
pg.set_viewport_size({"width": 820, "height": 1180}); pg.wait_for_timeout(600)
ok("tablet in verticale: Mese per mese diventa il foglio di prima", pg.locator(".app.wide").count() == 0 and pg.locator(".ovl.mpmovl .mt").count() == 1 and pg.locator(".mpm.full").count() == 0)
pg.set_viewport_size({"width": W, "height": H}); pg.wait_for_timeout(600)
ok("tablet in orizzontale: e torna a tutta larghezza", pg.locator(".desk.mpmdesk .mpm.full .mt").count() == 1 and pg.locator(".ovl").count() == 0)
pg.click(".dbar .dpill"); pg.wait_for_timeout(350)
pg.set_viewport_size({"width": 1100, "height": 760}); pg.wait_for_timeout(600); geo(pg, "a 1.100 px esatti"); shot(pg, "23_a_1100")
pg.set_viewport_size({"width": 1099, "height": 760}); pg.wait_for_timeout(500)
ok("a 1.099 px: ancora il telefono", pg.locator(".app.wide").count() == 0 and pg.locator(".bnav").count() == 1)
pg.set_viewport_size({"width": W, "height": H}); pg.wait_for_timeout(600)

# =============== 10. preferenze dopo il ricaricamento ===============
accendi(pg, "past", "present"); pg.click(".dcl"); pg.wait_for_timeout(300)
x, y = centro(0); pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 90, y, steps=4); pg.mouse.up(); pg.wait_for_timeout(300)
prima = larg(pg); u = ui(pg)
ok("preferenze: grafico chiuso, riquadri e larghezze salvati", u["chart"] is False and u["panes"] == {"past": True, "present": True, "future": False} and u["picked"] is True and len(u["widths"]) == 3, u)
ok("preferenze: non vanno nella sincronizzazione", pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem('sestante-v15')); return !JSON.stringify(s.sync || {}).includes('"ui"'); }"""))
pg.reload(); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(800)
dopo = larg(pg)
ok("dopo il ricaricamento: stessi riquadri, stesse larghezze, grafico chiuso", panes(pg) == ["past", "present"] and pg.locator(".fascia").count() == 1 and pg.locator(".dchart").count() == 0 and all(abs(a - c) < 1.5 for a, c in zip(prima, dopo)), [prima, dopo])
shot(pg, "24_dopo_ricarica")
pg.click(".fascia .dpill"); pg.wait_for_timeout(300); accendi(pg, "past", "present", "future")

# =============== 11. nomi dei comandi, fuoco da tastiera, contrasto ===============
d = pg.evaluate("""() => { const senza = []; document.querySelectorAll('.app.wide button, .app.wide [role=button], .app.wide [role=separator]').forEach((e) => { const r = e.getBoundingClientRect(); if (!r.width) return;
    const n = (e.getAttribute('aria-label') || e.textContent || '').trim(); if (!n) senza.push(e.className || e.tagName); });
  return senza; }""")
ok("accessibilità: ogni comando ha un nome", not d, d[:6])
ok("accessibilità: interruttori con aria-pressed, gruppi con il nome", pg.evaluate("""() => [...document.querySelectorAll('.tgs .tg, .dbar .dpill, .dleg .pills button, .p-past .vsw, .p-past .ptools .seg button')].every((e) => ['true', 'false'].includes(e.getAttribute('aria-pressed')))
  && [...document.querySelectorAll('.tgs, .dleg [role=group], .p-future .prev [role=group]')].every((e) => e.getAttribute('aria-label'))"""))
ok("accessibilità: riquadri e grafico con il loro nome", pg.evaluate("""() => [...document.querySelectorAll('.desk .pan')].map((e) => e.getAttribute('aria-label')).join() === 'Passato,Presente,Futuro' && /Con le frecce/.test(document.querySelector('.dchart svg').getAttribute('aria-label'))"""))
pg.evaluate("document.activeElement && document.activeElement.blur()"); pg.mouse.click(W - 5, 5)
giro = []
for _ in range(70):
    pg.keyboard.press("Tab")
    giro.append(pg.evaluate("""() => { const e = document.activeElement; if (!e || e === document.body) return null; const c = getComputedStyle(e), r = e.getBoundingClientRect();
      return [(typeof e.className === 'string' ? e.className : e.className.baseVal).split(' ')[0] || e.tagName, c.outlineStyle !== 'none' || c.stroke === 'rgb(232, 168, 103)', r.left >= 0 && r.right <= innerWidth && r.width > 0]; }"""))
nomi = [x[0] for x in giro if x]
ok("tastiera: con Tab si arriva a interruttori, Mese per mese, impostazioni, + Movimento, grafico, maniglie e riquadri", all(k in nomi for k in ("tg", "dpill", "icobtn", "cta", "pills" if False else "tg", "hit", "dcl", "hand", "plancard", "fund")), sorted(set(nomi)))
ok("tastiera: un solo mese del grafico nel giro, gli altri con le frecce", nomi.count("hit") == 1, nomi.count("hit"))
ok("tastiera: il fuoco si vede sempre", all(x[1] for x in giro if x), [x for x in giro if x and not x[1]][:4])
pg.keyboard.press("Escape")
d = pg.evaluate("""() => { const rgb = (s) => (s.match(/[\\d.]+/g) || []).map(Number), lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const bg = [14, 32, 46], poco = [];
  document.querySelectorAll('.dleg > span, .dres .sub span, .dres .lbl, .tg:not(.on), .dbar .dpill, .dchart text').forEach((e) => { const c = rgb(getComputedStyle(e).fill !== 'rgb(0, 0, 0)' && e.tagName === 'text' ? getComputedStyle(e).fill : getComputedStyle(e).color);
    const a = c.length > 3 ? c[3] : 1, m = [0, 1, 2].map((i) => c[i] * a + bg[i] * (1 - a)), k = (Math.max(lum(m), lum(bg)) + .05) / (Math.min(lum(m), lum(bg)) + .05);
    if (k < 4.5) poco.push([+k.toFixed(2), (e.textContent || '').slice(0, 14)]); });
  return poco; }""")
ok("contrasto: testi della fascia e del grafico leggibili sul blu", not d, d[:6])
pg.locator(".tgs .tg").nth(0).click(); pg.wait_for_timeout(250)
d = pg.evaluate("""() => { const rgb = (s) => (s.match(/[\\d.]+/g) || []).map(Number), lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const e = document.querySelector('.tg:not(.on)'), c = rgb(getComputedStyle(e).color), bg = [14, 32, 46], a = c.length > 3 ? c[3] : 1, m = [0, 1, 2].map((i) => c[i] * a + bg[i] * (1 - a));
  return [(Math.max(lum(m), lum(bg)) + .05) / (Math.min(lum(m), lum(bg)) + .05), getComputedStyle(e).textDecorationLine]; }""")
ok("interruttore spento: barrato ma leggibile", d[0] >= 4.5 and d[1] == "line-through", d)
pg.locator(".tgs .tg").nth(0).click(); pg.wait_for_timeout(250)
pg.context.close()

# =============== 12. riduci movimento: il cielo sta fermo ===============
pg = ctx(reduced_motion="reduce")
ok("riduci movimento: cielo fermo anche nella plancia", pg.get_attribute(".sky.deck canvas.starsbg", "data-run") == "0")
pg.context.close()

# =============== 13. primo avvio, dati di prova, blocco con il PIN ===============
pg = ctx(pre=False)
d = pg.evaluate("""() => { const o = document.querySelector('.ob'), b = getComputedStyle(o, '::before'), bd = document.querySelector('.ob .bd'), c = bd.firstElementChild.getBoundingClientRect(), k = [...document.querySelectorAll('.ob .startopt')].map((e) => e.getBoundingClientRect());
  return { wide: !!document.querySelector('.app.wide'), fascia: b.content, alt: b.height, raggio: b.borderBottomLeftRadius, sin: k[0].left, destra: innerWidth - k[0].right, w: k[0].width, n: k.length, sx: document.documentElement.scrollWidth, giu: k[k.length - 1].bottom < innerHeight }; }""")
ok("primo avvio a schermo largo: fascia blu con il nome e colonna centrata", not d["wide"] and "sestante" in d["fascia"] and d["alt"] == "104px" and d["raggio"] == "150px 40px" and abs(d["sin"] - d["destra"]) < 1.5 and d["w"] <= 560 and d["n"] >= 3 and d["sx"] <= W and d["giu"], d)
shot(pg, "25_primo_avvio")
pg.click(".startopt >> text=Avvio guidato"); pg.wait_for_timeout(500)
d = pg.evaluate("""() => { const f = document.querySelector('.ob .ft').getBoundingClientRect(), b = document.querySelector('.ob .ft .btn').getBoundingClientRect(); return [Math.abs(f.bottom - innerHeight) < 1, b.left >= (innerWidth - 560) / 2 - 1, b.right <= (innerWidth + 560) / 2 + 1, document.documentElement.scrollWidth <= innerWidth]; }""")
ok("avvio guidato a schermo largo: colonna centrata, piede in fondo", all(d), d); shot(pg, "26_avvio_guidato")
pg.click(".ob .ft .btn >> nth=0"); pg.wait_for_timeout(400)
pg.click(".startopt >> text=Prova con dati di esempio"); pg.wait_for_timeout(1300)
ok("dati di prova: si entra nella plancia, con l'etichetta nella fascia", pg.locator(".app.wide .sky.deck").count() == 1 and pg.locator(".dbar .demob").count() == 1)
geo(pg, "dati di prova"); shot(pg, "27_dati_di_prova")
pg.click(".p-present .fund >> nth=1"); pg.wait_for_timeout(350); pg.click(".dchart .hit.plan >> nth=7"); pg.wait_for_timeout(350)
geo(pg, "dati di prova, Fondo a fuoco e mese scelto (fascia piena)"); shot(pg, "28_fascia_piena")
pg.keyboard.press("Escape"); pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
pg.click(".p-future .starrow >> nth=0"); pg.wait_for_timeout(400); geo(pg, "dati di prova, Stella a fuoco"); shot(pg, "29_stella_prova")
pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
# Sicurezza: PIN, poi ricarica e sblocco
def pin(pg, cifre, dove):
    for c in cifre: pg.click(f"{dove} .pinpad button[aria-label='{c}']"); pg.wait_for_timeout(40)
pg.click(".dbar .icobtn[aria-label=Impostazioni]"); pg.wait_for_timeout(400); pg.click(".ovl .opt >> text=Blocca l'apertura"); pg.wait_for_timeout(400)
pg.click(".sheet .btn >> text=Avanti"); pg.wait_for_timeout(300)
pin(pg, "123456", ".sheet"); pg.wait_for_timeout(1500); pin(pg, "123456", ".sheet"); pg.wait_for_timeout(2500)
ok("Sicurezza: PIN attivato dal pannello laterale", "lock" in leggi(pg), list(leggi(pg).keys()))
pg.reload(); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(800)
d = pg.evaluate("""() => { const l = document.querySelector('.lock'); if (!l) return null; const r = l.getBoundingClientRect(), p = document.querySelector('.lock .pin').getBoundingClientRect(), k = [...document.querySelectorAll('.lock .pinpad button')].map((e) => e.getBoundingClientRect());
  return { tutto: r.left === 0 && r.top === 0 && r.width === innerWidth && r.height === innerHeight, centro: Math.abs(p.left + p.width / 2 - innerWidth / 2) < 1.5, w: p.width, dentro: k.every((a) => a.bottom <= innerHeight && a.top >= 0), n: k.length,
    sotto: !!document.querySelector('.app.wide'), sx: document.documentElement.scrollWidth, sy: l.scrollHeight <= l.clientHeight + 1 }; }""")
ok("blocco a schermo largo: tutto lo schermo, tastierino al centro e tutto visibile", d and d["tutto"] and d["centro"] and d["w"] <= 300 and d["dentro"] and d["n"] >= 10 and d["sx"] <= W and d["sy"] and not d["sotto"], d)
shot(pg, "30_blocco")
pin(pg, "123456", ".lock"); pg.wait_for_timeout(1500)
ok("sblocco: si torna alla plancia", pg.locator(".lock").count() == 0 and pg.locator(".app.wide .sky.deck").count() == 1 and pg.locator(".dchart .hit").count() == 24)
pg.context.close()

# =============== 14. splash a schermo largo ===============
c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=1)
c.add_init_script(f"try{{if(!localStorage.getItem('sestante-v15'))localStorage.setItem('sestante-v15', {json.dumps(state)})}}catch(e){{}}")
pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
pg.goto("http://localhost:8812/"); pg.wait_for_timeout(3300)
d = pg.evaluate("""() => { const s = document.querySelector('.splash').getBoundingClientRect(), w = document.querySelector('.sp-word').getBoundingClientRect(); return [s.width === innerWidth && s.height === innerHeight, Math.abs(w.left + w.width / 2 - innerWidth / 2) < 2, w.bottom < innerHeight, !!document.querySelector('.app.wide .deck')]; }""")
ok("splash a schermo largo: tutto lo schermo, nome al centro, la plancia pronta dietro", all(d), d); shot(pg, "31_splash")
c.close()

b.close(); p.stop()
print(f"{tag}: {n_ok} controlli passati, errori: {errs}")
sys.exit(1 if errs else 0)
