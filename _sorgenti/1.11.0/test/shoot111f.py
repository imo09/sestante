"""Prove nel browser del Lotto F della 1.11.0 (identita' "cielo e carta" sotto 1.100 px, niente cornice da telefono).
Uso: python3 test/shoot111f.py LARGHEZZA ALTEZZA [cartella immagini]
Serve pkg/dist su http://localhost:8812 e state.json nella cartella da cui si lancia (python3 test/mkstate.py).
Controlla: l'app a tutto schermo, la fascia blu da bordo a bordo e la colonna centrata (al massimo 560 px) nei tre tempi,
nessuno scorrimento orizzontale, il contrasto dei testi sulla fascia, i nomi dei comandi, un foglio per tipo aperto dal
Futuro su carta chiara e senza pulsanti scuri pieni, il cielo che gira e che resta fermo con "riduci movimento" e in secondo piano."""
import datetime as dt, json, os, sys
from playwright.sync_api import sync_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); tag = f"v111f_{W}x{H}"
if W >= 1100: print(f"{W}x{H}: da 1.100 px c'è la plancia, questo script prova la disposizione del telefono. Usa test/shoot111g.py"); sys.exit(0)
IMG = sys.argv[3] if len(sys.argv) > 3 else "shots"
COL = 560
today = dt.date.today()
def ym(n):
    m = today.year * 12 + today.month - 1 + n
    return f"{m // 12}-{m % 12 + 1:02d}"
st0 = json.load(open("state.json"))
st0["cfg"]["funds"].append({"id": "co", "kind": "comet", "name": "Ricorrenze", "icon": "star", "color": "#9A8FC4", "rule": {"kind": "calendar", "value": 0}, "cap": "accumulate", "state": "active", "star": None})
st0["cfg"]["fixed"].append({"id": "x9", "name": "Bollo auto", "amount": 240, "fundId": "co", "unit": "month", "every": 12, "months": None, "start": ym(5) + "-10", "until": None, "active": True, "auto": True, "lastApplied": today.isoformat()})
state = json.dumps(st0)
p = sync_playwright().start(); b = p.chromium.launch(); errs = []; n_ok = 0
def ctx(**kw):
    c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=1, has_touch=True, **kw)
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
        pg.locator(".ovl").last.click(position={"x": 8, "y": 6}); pg.wait_for_timeout(350)
    raise SystemExit("il foglio non si chiude")
def tab(pg, nome): pg.click(f".nb >> text={nome}"); pg.wait_for_timeout(900 if nome == "Futuro" else 500)

JS = """() => { window.__f = {
  rgb(s) { const m = (s || '').match(/-?[\\d.]+(e-?\\d+)?/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number);
    return /^color\\(srgb/.test(s) ? [v[0] * 255, v[1] * 255, v[2] * 255].concat(v.length > 3 ? [v[3]] : []) : v; },
  lum(c) { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); },
  over(c, bg) { const a = c.length > 3 ? c[3] : 1; return [0, 1, 2].map((i) => c[i] * a + bg[i] * (1 - a)); },
  ratio(a, b) { const x = this.lum(a), y = this.lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); },
  vis(e) { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; },
  /* fondo vero di un elemento: il primo colore non trasparente risalendo */
  bg(e) { for (let x = e; x; x = x.parentElement) { const c = this.rgb(getComputedStyle(x).backgroundColor); if (c.length < 4 || c[3] > .5) return c; } return [233, 237, 236]; },
}; }"""
def misure(pg):
    """geometria comune: app a tutto schermo, fascia da bordo a bordo, colonna centrata, niente scorrimento orizzontale"""
    return pg.evaluate("""(COL) => { const q = (s) => document.querySelector(s), r = (s) => q(s).getBoundingClientRect(), W = innerWidth, H = innerHeight;
      const app = r('.app'), cs = getComputedStyle(q('.app')), sky = r('.sky'), body = r('.skybody'), paper = r('.paper'), nb = r('.nbwrap'), add = r('.addb'), wm = r('.wordmark');
      const col = Math.min(COL, W), left = (W - col) / 2;
      return { app: app.left === 0 && app.top === 0 && Math.abs(app.width - W) < 1 && Math.abs(app.height - H) < 1,
        cornice: cs.borderTopLeftRadius === '0px' && cs.boxShadow === 'none',
        fascia: sky.left === 0 && Math.abs(sky.width - W) < 1,
        colonna: Math.abs(body.width - col) < 1.5 && Math.abs(body.left - left) < 1.5 && Math.abs(paper.width - col) < 1.5 && Math.abs(paper.left - left) < 1.5,
        barre: nb.left >= left - 1 && add.right <= left + col + 1 && add.right >= left + col - 24 && wm.left >= left - 1 && wm.left <= left + 30,
        scorre: document.documentElement.scrollWidth <= W && document.body.scrollWidth <= W && q('.content').scrollWidth <= q('.content').clientWidth,
        notte: !q('.night') && cs.backgroundColor }; }""", COL)
def contrasto(pg):
    """rapporto minimo fra i testi della fascia e il blu piu' chiaro della fascia (#16304A); i testi dei tasti accesi si misurano sul loro fondo"""
    return pg.evaluate("""() => { const f = window.__f, sky = [22, 48, 74], out = [];
      document.querySelectorAll('.sky .lbl, .sky .big, .sky .sub span, .sky .sub b, .sky .seg button, .sky .pills button, .sky .avgsel span, .sky svg text, .sky label, .sky .hintb, .sky .pointbtn b, .sky .pointbtn small').forEach((e) => {
        if (!f.vis(e) || !e.textContent.trim()) return; const cs = getComputedStyle(e);
        let bg = sky; for (let x = e; x && !x.classList.contains('sky'); x = x.parentElement) { const c = f.rgb(getComputedStyle(x).backgroundColor); if (c.length < 4 || c[3] > 0) { bg = f.over(c, sky); break; } }
        const col = f.over(f.rgb(e.tagName === 'text' ? cs.fill : cs.color), bg), op = parseFloat((e.closest('g[opacity]') || { getAttribute: () => 1 }).getAttribute('opacity'));
        out.push([+f.ratio(f.over([...col, op], bg), bg).toFixed(2), e.textContent.trim().slice(0, 18)]); });
      out.sort((a, b) => a[0] - b[0]); return out.slice(0, 3); }""")
def senza_nome(pg, dove):
    return pg.evaluate("""(dove) => [...document.querySelectorAll(dove)].filter((e) => window.__f.vis(e) && !(e.getAttribute('aria-label') || e.textContent || '').trim()).map((e) => e.outerHTML.slice(0, 80))""", dove)
def foglio(pg, nome, largo=False):
    """il foglio in cima: chiaro, nella colonna, leggibile, senza pulsanti scuri pieni"""
    d = pg.evaluate("""() => { const f = window.__f, all = document.querySelectorAll('.ovl'), o = all[all.length - 1], s = o.querySelector('.sheet'), r = s.getBoundingClientRect();
      const bg = f.bg(s), scuri = [], poco = [];
      s.querySelectorAll('button, [role=button]').forEach((e) => { if (!f.vis(e)) return; const c = f.rgb(getComputedStyle(e).backgroundColor);
        if ((c.length < 4 || c[3] > .5) && f.lum(c) < .2) scuri.push(e.textContent.trim().slice(0, 24) || e.getAttribute('aria-label')); });
      s.querySelectorAll('h3, b, label, small, span, .nm, p, td, th').forEach((e) => { if (!f.vis(e) || e.children.length || !e.textContent.trim()) return; const b2 = f.bg(e), k = f.ratio(f.over(f.rgb(getComputedStyle(e).color), b2), b2);
        if (k < 3) poco.push([+k.toFixed(2), e.textContent.trim().slice(0, 20)]); });
      return { w: r.width, left: r.left, right: innerWidth - r.right, bottom: innerHeight - r.bottom, top: r.top, lum: f.lum(bg), scuri, poco, ovl: o.getBoundingClientRect().width, sx: document.documentElement.scrollWidth }; }""")
    ok(f"{nome}: su carta chiara", d["lum"] > .7, d["lum"])
    if not largo: ok(f"{nome}: nella colonna, centrato, attaccato in basso", d["w"] <= COL + .5 and abs(d["left"] - d["right"]) < 1.5 and abs(d["bottom"]) < 1 and d["top"] >= 0 and abs(d["ovl"] - W) < 1, d)
    ok(f"{nome}: nessun pulsante scuro pieno", not d["scuri"], d["scuri"])
    ok(f"{nome}: testi leggibili", not d["poco"], d["poco"][:4])
    ok(f"{nome}: la pagina non scorre di lato", d["sx"] <= W, d["sx"])

pg = ctx(); pg.evaluate(JS)

# ---------- punti 49 e 74: niente cornice, colonna centrata, fascia da bordo a bordo ----------
for nome, cls in (("Presente", "s-present"), ("Passato", "s-past"), ("Futuro", "s-future")):
    tab(pg, nome); m = misure(pg)
    ok(f"{nome}: l'app prende tutto lo schermo", m["app"], m)
    ok(f"{nome}: niente cornice da telefono", m["cornice"], m)
    ok(f"{nome}: fascia blu da bordo a bordo, con il cielo", m["fascia"] and pg.locator(f".content > .sky.{cls} > canvas.starsbg").count() == 1, m)
    ok(f"{nome}: fascia e carta nella colonna centrata (al massimo {COL} px)", m["colonna"], m)
    ok(f"{nome}: barra in alto, barra in basso e + allineati alla colonna", m["barre"], m)
    ok(f"{nome}: nessuno scorrimento orizzontale", m["scorre"], m)
    ok(f"{nome}: carta chiara, il tema notte non c'e' piu'", m["notte"] == "rgb(233, 237, 236)", m["notte"])
    c = contrasto(pg); ok(f"{nome}: contrasto dei testi sulla fascia almeno 4,5", c and c[0][0] >= 4.5, c)
    v = senza_nome(pg, ".topbar button, .sky button, .sky [role=button], .sky [role=slider], .bnav button, .paper button"); ok(f"{nome}: ogni comando ha un nome", not v, v)
    shot(pg, {"Presente": "02_presente", "Passato": "01_passato", "Futuro": "03_futuro"}[nome])

# ---------- punto 44: Presente com'e', con il Piano richiudibile ----------
tab(pg, "Presente")
ok("presente: nella fascia Riserva, nei Fondi, in tutto e Fai il Punto", pg.locator(".skybody > .big").count() == 1 and "nei Fondi" in pg.inner_text(".sky .sub") and "in tutto" in pg.inner_text(".sky .sub") and pg.locator(".skybody > .pointbtn").count() == 1)
chiuso = pg.locator(".plancard.closed").count() == 1
pg.click(".plancard b >> text=Piano del mese"); pg.wait_for_timeout(350)
ok("presente: il Piano si apre e si richiude", chiuso and pg.locator(".plancard.open .cols").count() == 1)
pg.click(".plancard b >> text=Piano del mese"); pg.wait_for_timeout(350)
ok("presente: il pulsante principale e' in ottone", pg.evaluate("getComputedStyle(document.querySelector('.pointbtn')).backgroundColor") in ("rgb(232, 168, 103)", "rgb(243, 197, 143)"))

# ---------- punti 42 e 45: Passato ----------
tab(pg, "Passato")
t = pg.inner_text(".sky")
ok("passato: nella fascia periodo, saldo, entrate e uscite", pg.locator(".sky .per").inner_text().strip() != "" and pg.inner_text(".sky .big")[0] in "+-" and "entrate" in pg.inner_text(".sky .sub") and "uscite" in pg.inner_text(".sky .sub"), t[:80])
ok("passato: selettore Settimane, Mesi, Anni, Periodo nella fascia", pg.locator(".sky .granseg .seg button").all_inner_texts() == ["Settimane", "Mesi", "Anni", "Periodo"])
ok("passato: istogramma nella fascia con la colonna della media", pg.locator(".sky .pchart .avgcol").count() == 1 and "media" in pg.text_content(".sky .pchart .avgcol"))
asse = pg.locator(".sky .pchart > svg text.ax").all_text_contents()
ok("passato: griglia con i valori sull'asse", len(asse) >= 3 and asse[0] == "0" and pg.locator(".sky .pchart .scr svg > line").count() == len(asse), asse)
ok("passato: il grafico sta nella fascia senza uscire", pg.evaluate("""() => { const a = document.querySelector('.skybody').getBoundingClientRect(), b = document.querySelector('.pchart').getBoundingClientRect(); return b.left >= a.left - 1 && b.right <= a.right + 1; }"""))
alt = lambda: pg.locator(".pchart > svg").bounding_box()["height"]
h0 = alt(); g = pg.locator(".sky .hgrip"); bb = g.bounding_box()
pg.mouse.click(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2); pg.wait_for_timeout(400)
ok("passato: la maniglia dell'altezza funziona dentro la fascia", g.count() == 1 and alt() != h0 and bb["y"] + bb["height"] <= pg.locator(".sky").bounding_box()["y"] + pg.locator(".sky").bounding_box()["height"] + 1, [h0, alt()])
g.focus()
for _ in range(3): pg.keyboard.press("ArrowUp")
pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(300)
ok("passato: e torna all'altezza media", alt() == 184, alt())
ok("passato: sulla carta Cerca e Per voce / Elenco, poi le voci", pg.locator(".paper .pasttools .cercabtn").count() == 1 and pg.locator(".paper .pasttools .seg button").all_inner_texts() == ["Per voce", "Elenco"] and pg.locator(".paper .list .fund").count() > 0)
ok("passato: la riga degli strumenti non esce dalla colonna", pg.evaluate("""() => { const a = document.querySelector('.paper').getBoundingClientRect(); return [...document.querySelectorAll('.pasttools > *')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= a.left && r.right <= a.right + .5; }); }"""))
pg.click(".sky .granseg >> text=Periodo"); pg.wait_for_timeout(400)
ok("passato, periodo: date e due colonne con griglia e valori", pg.locator(".sky input[type=date]").count() == 2 and pg.locator(".sky .skychart rect.hbar").count() == 2 and pg.locator(".sky .skychart text.ax").count() >= 2)
c = contrasto(pg); ok("passato, periodo: contrasto dei testi almeno 4,5", c and c[0][0] >= 4.5, c)
ok("passato, periodo: nessuno scorrimento orizzontale", misure(pg)["scorre"])
shot(pg, "04_passato_periodo")
pg.click(".sky .granseg >> text=Settimane"); pg.wait_for_timeout(400); pg.locator(".sky .pchart .avgcol").click(); pg.wait_for_timeout(300)
ok("passato, media: il titolo e il saldo medio nella fascia", pg.inner_text(".sky .per").startswith("Media settimanale") and "Saldo medio" in pg.inner_text(".sky .sub"), pg.inner_text(".sky .per"))
ok("passato, settimane: nessuno scorrimento orizzontale", misure(pg)["scorre"])
pg.click(".paper .cercabtn"); pg.wait_for_timeout(500)
ok("passato: Cerca apre il suo foglio", pg.locator(".sheet .cercain input").count() == 1); foglio(pg, "foglio Cerca"); topclose(pg)
pg.click(".sky .icobtn[aria-label='Esporta i movimenti']"); pg.wait_for_timeout(450); foglio(pg, "foglio Esporta"); topclose(pg)

# ---------- punti 41, 43 e 45: Futuro ----------
tab(pg, "Futuro")
ok("futuro: nella fascia 'Riserva prevista a...' e la cifra in ottone", pg.inner_text(".sky .per").startswith("Riserva prevista a ") and pg.evaluate("getComputedStyle(document.querySelector('.sky .big')).color") == "rgb(232, 168, 103)")
ok("futuro: oggi e quanto cresce", "oggi" in pg.inner_text(".sky .sub") and ("cresce di" in pg.inner_text(".sky .sub") or "cala di" in pg.inner_text(".sky .sub")))
ok("futuro: selettori Riserva / In tutto e 6 / 12 / 24 nella fascia", pg.locator(".sky .ctrls .pills button").all_inner_texts() == ["Riserva", "In tutto", "6", "12", "24"])
asse = pg.locator(".sky .rchart text.ax").all_text_contents(); mesi = pg.locator(".sky .rchart text.mon").all_text_contents()
ok("futuro: grafico con griglia, valori sull'asse e mesi in piano", len(asse) >= 3 and pg.locator(".sky .rchart svg > g > line").count() == len(asse) and len(mesi) >= 4, [asse, mesi])
ok("futuro: il grafico prende la larghezza della fascia", abs(pg.locator(".sky .rchart svg").bounding_box()["width"] - (min(COL, W) - 40)) < 2, pg.locator(".sky .rchart svg").bounding_box())
ok("futuro: le scritte dell'asse non si sovrappongono", pg.evaluate("""() => { const r = [...document.querySelectorAll('.sky .rchart text.mon')].map((e) => e.getBoundingClientRect()); return r.every((a, i) => !i || a.left >= r[i - 1].right + 2) && r[0].left >= 0 && r[r.length - 1].right <= innerWidth; }"""))
pg.click(".sky .ctrls >> text=In tutto"); pg.wait_for_timeout(900)
ok("futuro: In tutto cambia l'etichetta", pg.inner_text(".sky .per").startswith("Patrimonio previsto a "))
pg.click(".sky .ctrls >> text=24"); pg.wait_for_timeout(900)
ok("futuro: a 24 mesi il grafico resta leggibile", pg.locator(".sky .rchart text.mon").count() == 5 and pg.locator(".sky .ctrls .hz button.on").inner_text() == "24")
pg.click(".sky .ctrls >> text=12"); pg.click(".sky .ctrls >> text=Riserva"); pg.wait_for_timeout(900)
ok("futuro: sotto, su chiaro, verdetto, Mese per mese e Stelle", pg.evaluate("""() => { const f = window.__f, p = document.querySelector('.paper'); const v = p.querySelector('.verdict'), d = p.querySelector('.distbtn'), s = p.querySelector('.starrow');
  return !!(v && d && s) && v.getBoundingClientRect().top < d.getBoundingClientRect().top && d.getBoundingClientRect().top < s.getBoundingClientRect().top && [v, d, s].every((e) => f.lum(f.bg(e)) > .8 && f.lum(f.rgb(getComputedStyle(e).color)) < .1); }"""))
ok("futuro: Mese per mese ha solo il bordo", pg.evaluate("""() => { const c = getComputedStyle(document.querySelector('.distbtn')); return window.__f.lum(window.__f.rgb(c.backgroundColor)) > .8 && c.borderTopWidth === '1px'; }"""))
pg.click(".verdict .vh"); pg.wait_for_timeout(300)
ok("futuro: il verdetto si apre sulla carta", pg.locator(".verdict .vd > div").count() >= 1 and pg.locator(".sheet").count() == 0)
shot(pg, "05_futuro_verdetto"); pg.click(".verdict .vh")

# ---------- punti 41 e 47: un foglio per tipo, aperto dal Futuro ----------
pg.click(".paper .starrow:not(.cometrow)"); pg.wait_for_timeout(500); foglio(pg, "scheda della Stella"); shot(pg, "06_foglio_stella")
pg.click(".sheet .icobtn[aria-label=Modifica]"); pg.wait_for_timeout(500); foglio(pg, "modifica della Stella"); shot(pg, "07_foglio_modifica"); topclose(pg)
pg.click(".paper .starrow.cometrow"); pg.wait_for_timeout(500); foglio(pg, "scheda della Cometa"); shot(pg, "08_foglio_cometa"); topclose(pg)
pg.click(".paper .sec .add"); pg.wait_for_timeout(500); foglio(pg, "nuova Stella"); shot(pg, "09_foglio_nuova_stella"); topclose(pg)
pg.click(".addb"); pg.wait_for_timeout(500); foglio(pg, "nuova spesa")
ok("nuova spesa: i tasti stanno nella colonna", pg.evaluate("document.querySelector('.sheet .keypad').getBoundingClientRect().width") <= COL); shot(pg, "10_foglio_spesa"); topclose(pg)
pg.click(".topbar .icobtn[aria-label^=Impostazioni]"); pg.wait_for_timeout(500); foglio(pg, "Impostazioni"); shot(pg, "11_foglio_impostazioni"); topclose(pg)
pg.evaluate("document.querySelector('.content').scrollTop = 0"); pg.wait_for_timeout(350)   # la nuvoletta si chiude se la pagina scorre
pg.click(".sky .lbl .hintb"); pg.wait_for_timeout(300)
ok("nuvoletta: dentro lo schermo, sotto la sua i", pg.evaluate("""() => { const b = document.querySelector('.hintbox').getBoundingClientRect(), i = document.querySelector('.sky .lbl .hintb').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.left <= i.left && b.right >= i.right && b.top >= i.bottom; }"""))
shot(pg, "12_nuvoletta"); pg.mouse.click(4, H - 4); pg.wait_for_timeout(250)
pg.click(".distbtn"); pg.wait_for_timeout(800)
largo = W >= 1100
foglio(pg, "Mese per mese", largo=True)
d = pg.evaluate("""() => { const s = document.querySelector('.mpmsheet').getBoundingClientRect(); return { w: s.width, left: s.left, right: innerWidth - s.right, side: !!document.querySelector('.mpm.full .mside'), ovl: getComputedStyle(document.querySelector('.mpmovl')).position,
  hd: window.__f.lum(window.__f.bg(document.querySelector('.mt .mh th'))), rs: window.__f.lum(window.__f.rgb(getComputedStyle(document.querySelector('.mt .tot.rs th')).backgroundColor)) }; }""")
if largo: ok("mese per mese largo: tutta la larghezza, con il riquadro a fianco", d["side"] and d["ovl"] == "fixed" and d["w"] > W - 60 and pg.locator(".mside").is_visible(), d)
else: ok("mese per mese: foglio centrato, piu' largo della colonna quando c'e' spazio", not d["side"] and abs(d["left"] - d["right"]) < 1.5 and abs(d["w"] - min(W, 980)) < 1, d)
ok("mese per mese: intestazioni chiare e Riserva a fine mese su fascia scura", d["hd"] > .7 and d["rs"] < .05, d)
shot(pg, "13_mese_per_mese")
cella = pg.locator(".mt tbody.g-stars tr.it td.plan.tap").first; cella.scroll_into_view_if_needed(); cella.click(); pg.wait_for_timeout(500)
ok("mese per mese: la cella apre il foglio del mese", pg.locator(".sheet .oversh").count() == 1); foglio(pg, "eccezione di un mese"); shot(pg, "14_foglio_eccezione")
topclose(pg)
ok("fogli: chiusi tutti, si torna al Futuro", pg.locator(".ovl").count() == 0 and pg.locator(".sky.s-future").count() == 1)

# ---------- punto 48: il cielo ----------
vivo = lambda q: q.evaluate("document.querySelector('.sky canvas.starsbg').dataset.run")
foto = lambda q: q.evaluate("document.querySelector('.sky canvas.starsbg').toDataURL()")
pieno = lambda q: q.evaluate("""() => { const c = document.querySelector('.sky canvas.starsbg'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) n++; return [n, c.width * c.height, c.width, c.height]; }""")
a = foto(pg); pg.wait_for_timeout(1300); bb2 = foto(pg); n = pieno(pg)
ok("cielo: gira (stelle che respirano)", vivo(pg) == "1" and a != bb2)
ok("cielo: disegnato a tutta la fascia e leggero (in secondo piano: meno del 3% dei punti)", n[0] > 30 and n[0] < n[1] * .03 and abs(n[2] - W) <= 1, n)
ok("cielo: dietro ai dati", pg.evaluate("""() => { const c = document.querySelector('.sky canvas.starsbg'), b = document.querySelector('.skybody'); return getComputedStyle(c).pointerEvents === 'none' && (c.compareDocumentPosition(b) & 4) > 0 && getComputedStyle(b).position === 'relative'; }"""))
pg.evaluate("""() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }"""); pg.wait_for_timeout(200)
a = foto(pg); pg.wait_for_timeout(900)
ok("cielo: fermo quando l'app non e' in primo piano", vivo(pg) == "0" and a == foto(pg))
pg.evaluate("""() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }"""); pg.wait_for_timeout(700)
ok("cielo: riparte tornando in primo piano", vivo(pg) == "1" and a != foto(pg))
pg.evaluate("document.querySelector('.content').scrollTop = 99999"); pg.wait_for_timeout(500)
fuori = pg.evaluate("document.querySelector('.sky').getBoundingClientRect().bottom < document.querySelector('.content').getBoundingClientRect().top - 1")
ok("cielo: fermo quando la fascia e' fuori vista", (not fuori) or vivo(pg) == "0", [fuori, vivo(pg)])
pg.evaluate("document.querySelector('.content').scrollTop = 0"); pg.wait_for_timeout(400)
ok("cielo: riparte quando la fascia torna in vista", vivo(pg) == "1")
tab(pg, "Presente"); ok("cielo: lo stesso nel Presente", vivo(pg) == "1" and pieno(pg)[0] > 30)
pg.context.close()

pg = ctx(reduced_motion="reduce"); pg.evaluate(JS)
for nome in ("Presente", "Passato", "Futuro"):
    tab(pg, nome); a = foto(pg); n = pieno(pg); pg.wait_for_timeout(1100)
    ok(f"riduci movimento, {nome}: il cielo e' disegnato ma resta fermo", vivo(pg) == "0" and a == foto(pg) and n[0] > 30, [vivo(pg), n])
shot(pg, "15_riduci_movimento")
pg.context.close()

# ---------- l'avvio e il blocco a tutto schermo ----------
c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=1, has_touch=True)
pg = c.new_page(); pg.set_default_timeout(8000); pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
pg.goto("http://localhost:8812/"); pg.wait_for_timeout(3400); shot(pg, "16_avvio_splash")
ok("splash: a tutto schermo", pg.evaluate("(() => { const r = document.querySelector('.splash').getBoundingClientRect(); return r.left === 0 && r.top === 0 && r.width === innerWidth && r.height === innerHeight; })()"))
pg.click(".splash"); pg.wait_for_timeout(800)
ok("primo avvio: le scelte stanno nella colonna, senza scorrere di lato", pg.evaluate("""(COL) => { const r = [...document.querySelectorAll('.ob .startopt')].map((e) => e.getBoundingClientRect()); return r.length >= 3 && r.every((x) => x.width <= COL && Math.abs(x.left - (innerWidth - x.right)) < 1.5) && document.documentElement.scrollWidth <= innerWidth; }""", COL))
shot(pg, "17_primo_avvio")
c.close()

b.close(); p.stop()
print(f"{tag}: {n_ok} controlli passati, {len(errs)} problemi")
for e in errs: print("  ", e)
sys.exit(1 if errs else 0)
