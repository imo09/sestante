import json, sys
from playwright.sync_api import sync_playwright
W, H = int(sys.argv[1]), int(sys.argv[2]); tag = f"v19_{W}x{H}"
if W >= 1100: print(f"{W}x{H}: da 1.100 px c'è la plancia, questo script prova la disposizione del telefono. Usa test/shoot111g.py"); sys.exit(0)
state = open("state.json").read()
p = sync_playwright().start(); b = p.chromium.launch(); errs = []
def ctx(pre=True, auth=False):
    c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=2, accept_downloads=True)
    if pre: c.add_init_script(f"try{{if(!localStorage.getItem('sestante-v15'))localStorage.setItem('sestante-v15', {json.dumps(state)})}}catch(e){{}}")
    pg = c.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    if auth:
        cdp = c.new_cdp_session(pg); cdp.send("WebAuthn.enable")
        cdp.send("WebAuthn.addVirtualAuthenticator", {"options": {"protocol": "ctap2", "transport": "internal", "hasResidentKey": True,
            "hasUserVerification": True, "isUserVerified": True, "automaticPresenceSimulation": True, "hasPrf": True}})
    pg.goto("http://localhost:8812/"); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(700); return pg
def shot(pg, n): pg.screenshot(path=f"shots/{tag}_{n}.png")
def pin(pg, digits, scope=".sheet"):
    for d in digits: pg.click(f"{scope} .pinpad button[aria-label='{d}']"); pg.wait_for_timeout(40)
    pg.wait_for_timeout(1500)
def raw(pg): return pg.evaluate("localStorage.getItem('sestante-v15')")
def topclose(pg):
    while pg.locator(".ovl").count(): pg.mouse.click(10, 10); pg.wait_for_timeout(350)

# ---------- schermate ----------
pg = ctx()
shot(pg, "presente")
pg.click(".fund .ico.quick >> nth=0"); pg.wait_for_timeout(400); pg.click(".sheet .seg button >> text=Entrata"); pg.wait_for_timeout(200)
pg.click(".notef input"); pg.keyboard.type("Ri"); pg.wait_for_timeout(300); shot(pg, "note")
topclose(pg)
pg.click(".fund >> nth=0"); pg.wait_for_timeout(500); shot(pg, "fondo")
pg.click(".sheet .btn >> text=Visualizza altri"); pg.wait_for_timeout(300)
pg.evaluate("document.querySelector('.sheet .bd').scrollTop = 9999"); pg.wait_for_timeout(200); shot(pg, "fondo_altri")
topclose(pg)
pg.click(".plancard .go"); pg.wait_for_timeout(500); shot(pg, "piano")
pg.click(".sheet .inline .nm >> text=Entrate mensili"); pg.wait_for_timeout(400)
pg.click(".sheet .btn >> text=Aggiungi una destinazione"); pg.wait_for_timeout(200)
pg.evaluate("document.querySelector('.sheet .bd').scrollTop = 9999"); pg.wait_for_timeout(200); shot(pg, "entrata_dest")
topclose(pg)
pg.click(".nb >> text=Futuro"); pg.wait_for_timeout(2200); pg.click(".verdict .vh"); pg.wait_for_timeout(300)
pg.evaluate("document.querySelector('.content').scrollTop = 420"); pg.wait_for_timeout(300); shot(pg, "futuro_verdetto")
pg.click(".nb >> text=Passato"); pg.wait_for_timeout(500); pg.click(".seg button >> text=Elenco"); pg.wait_for_timeout(300)
pg.evaluate("document.querySelector('.content').scrollTop = 520"); pg.wait_for_timeout(200); shot(pg, "passato_crono")
pg.click(".icobtn[aria-label='Esporta i movimenti']"); pg.wait_for_timeout(400)
pg.click(".sheet .seg button >> text=Da un giorno a un altro"); pg.wait_for_timeout(200); shot(pg, "esporta")
with pg.expect_download() as dl: pg.click(".sheet .ft .btn")
print("export:", dl.value.suggested_filename)
topclose(pg)
pg.click(".nb >> text=Presente"); pg.wait_for_timeout(400)
pg.click(".topbar .icobtn[aria-label^=Impostazioni]"); pg.wait_for_timeout(500)
pg.evaluate("document.querySelector('.sheet .bd').scrollTop = 520"); pg.wait_for_timeout(200); shot(pg, "impostazioni")

# ---------- Sicurezza con impronta (autenticatore virtuale con PRF) ----------
pg = ctx(auth=True)
before = pg.inner_text(".sky .big")
pg.click(".topbar .icobtn[aria-label^=Impostazioni]"); pg.wait_for_timeout(400)
pg.click(".sheet .opt >> text=Blocca l'apertura"); pg.wait_for_timeout(400); shot(pg, "sic_attiva")
pg.click(".sheet .btn >> text=Avanti"); pg.wait_for_timeout(300)
pin(pg, "123456"); shot(pg, "sic_ripeti")
pin(pg, "123456"); pg.wait_for_timeout(1500)
bio_step = pg.locator(".sheet .btn >> text=Usa impronta o volto").count()
print("passo impronta offerto:", bool(bio_step))
if bio_step: pg.click(".sheet .btn >> text=Usa impronta o volto"); pg.wait_for_timeout(2000)
r = raw(pg); hdr = json.loads(r)["lock"]
print("cifrato:", "box" in json.loads(r) and "Spesa alimentare" not in r, "| impronta:", bool(hdr.get("bio")), "| tipo:", hdr["kind"])
pg.reload(); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(2500)
print("apertura con impronta:", pg.locator(".lock").count() == 0, "| Riserva uguale:", pg.inner_text(".sky .big") == before)
# auto-blocco "Subito"
pg.click(".topbar .icobtn[aria-label^=Impostazioni]"); pg.wait_for_timeout(400)
pg.click(".sheet .seg button >> text=Subito"); pg.wait_for_timeout(300); shot(pg, "sic_impostazioni")
topclose(pg)
pg.evaluate("new MutationObserver(() => { if (document.querySelector('.lock')) window.__lk = 1; }).observe(document.body, { childList: true, subtree: true })")
pg.evaluate("""() => { const set = (h) => { Object.defineProperty(document, 'hidden', { get: () => h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); };
  set(true); setTimeout(() => set(false), 50); }""")
pg.wait_for_timeout(300)
print("si richiude al ritorno:", pg.evaluate("!!window.__lk"))
pg.wait_for_timeout(2500)
if pg.locator(".lock").count(): pg.click(".lock .btn >> text=Usa impronta o volto"); pg.wait_for_timeout(2000)
print("riaperta con l'impronta:", pg.locator(".lock").count() == 0)
# togliere l'impronta chiede il PIN; un PIN sbagliato non passa
pg.click(".topbar .icobtn[aria-label^=Impostazioni]"); pg.wait_for_timeout(400)
pg.click(".sheet .opt:has(b:text-is('Impronta o volto'))"); pg.wait_for_timeout(400)
pin(pg, "000000"); print("PIN sbagliato:", pg.inner_text(".sheet .sub"))
pin(pg, "123456"); pg.wait_for_timeout(800)
print("impronta tolta:", not json.loads(raw(pg))["lock"].get("bio"))
topclose(pg)
pg.reload(); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(800); shot(pg, "blocco")
pin(pg, "999999", ".lock"); print("blocco, PIN sbagliato:", pg.inner_text(".lock .msg"))
pin(pg, "123456", ".lock"); pg.wait_for_timeout(1000)
print("blocco, PIN giusto:", pg.locator(".lock").count() == 0, "| Riserva uguale:", pg.inner_text(".sky .big") == before)
# cambia PIN in password, poi disattiva
pg.click(".topbar .icobtn[aria-label^=Impostazioni]"); pg.wait_for_timeout(400)
pg.click(".sheet .opt >> text=Cambia PIN o password"); pg.wait_for_timeout(300)
pin(pg, "123456"); pg.click(".sheet .seg button >> text=Password"); pg.click(".sheet .btn >> text=Avanti"); pg.wait_for_timeout(300)
pg.fill(".sheet .secpwd input", "nave-2026"); pg.click(".sheet .secpwd .btn"); pg.wait_for_timeout(300)
pg.fill(".sheet .secpwd input", "nave-2026"); pg.click(".sheet .secpwd .btn"); pg.wait_for_timeout(2500)
print("ora password:", json.loads(raw(pg))["lock"]["kind"] == "pwd")
pg.reload(); pg.wait_for_timeout(1300); pg.click(".splash"); pg.wait_for_timeout(800); shot(pg, "blocco_pwd")
pg.fill(".lock .secpwd input", "nave-2026"); pg.click(".lock .secpwd .btn"); pg.wait_for_timeout(2000)
print("apre con la password:", pg.locator(".lock").count() == 0)
pg.click(".topbar .icobtn[aria-label^=Impostazioni]"); pg.wait_for_timeout(400)
pg.click(".sheet .opt >> text=Disattiva la Sicurezza"); pg.wait_for_timeout(300)
pg.fill(".sheet .secpwd input", "nave-2026"); pg.click(".sheet .secpwd .btn"); pg.wait_for_timeout(2000)
r = raw(pg); print("disattivata, dati in chiaro:", "lock" not in json.loads(r) and "Spesa alimentare" in r)

# ---------- dati di prova e avvio da file ----------
pg = ctx(False)
shot(pg, "start")
pg.click(".startopt:has-text('Prova con dati')"); pg.wait_for_timeout(1500); shot(pg, "demo")
pg.click(".nb >> text=Futuro"); pg.wait_for_timeout(2200); pg.click(".verdict .vh"); pg.wait_for_timeout(300); shot(pg, "demo_futuro")
pg3 = ctx(False)
pg3.click(".startopt:has-text('Importa un file')"); pg3.wait_for_timeout(300); pg3.click(".startopt >> nth=1"); pg3.wait_for_timeout(300)
other = {"cfg": {"onboarded": True, "funds": [{"id": "f-s", "name": "Spesa", "icon": "basket", "rule": {"kind": "calendar", "value": 300}, "cap": "accumulate", "state": "active", "star": None},
  {"id": "s-v", "name": "Viaggio", "icon": "plane", "rule": {"kind": "calendar", "value": 100}, "cap": "accumulate", "state": "active", "star": {"target": 1500, "date": "2027-09-28", "after": "stop", "start": None}}],
  "incomes": [], "fixed": []}, "txs": [{"id": "im-1", "kind": "out", "amount": 40, "date": "2026-09-12", "fundId": "f-s", "note": "Coop"}, {"id": "im-2", "kind": "in", "amount": 2000, "date": "2026-09-27", "incomeId": None, "note": "Stipendio"}], "lastPoint": None, "lastRefill": None}
open("altra.json", "w").write(json.dumps(other))
with pg3.expect_file_chooser() as fc: pg3.click(".ob .btn >> text=Scegli il file")
fc.value.set_files("altra.json"); pg3.wait_for_timeout(800)
pg3.evaluate("document.querySelector('.ob .bd').scrollTop = 9999"); pg3.wait_for_timeout(200); shot(pg3, "avvio_file")
pg3.click(".ob .seg button >> text=Intero"); pg3.click(".ob .btn >> text=Comincia"); pg3.wait_for_timeout(1200)
st = json.loads(raw(pg3)); print("avvio da file, Fondi riempiti:", sorted((t["fundId"], t["amount"]) for t in st["txs"] if t.get("tag") == "start"))
print(tag, "errori:", errs)
b.close(); p.stop()
