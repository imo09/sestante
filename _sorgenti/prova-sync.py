"""Prova della sincronizzazione di sestante con un Dropbox finto e più dispositivi. Uso: python3 _sorgenti/prova-sync.py [cartella immagini]
Di suo prova il compilato nella radice della repo; SESTANTE_DIR=cartella prova un'altra build (per esempio _sorgenti/1.11.0/pkg/dist)."""
import functools, http.server, json, os, sys, threading
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright
QUI = os.environ.get("SESTANTE_DIR") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CHROME = "/usr/bin/google-chrome"
IMG = sys.argv[1] if len(sys.argv) > 1 else None
CORS = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Expose-Headers": "Dropbox-API-Result"}

class Quieto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

class Dropbox:
    def __init__(self): self.file, self.rev, self.n, self.guasto, self.revocato = None, 0, [], None, False
    def __call__(self, route):
        rq = route.request; u = urlparse(rq.url)
        if u.hostname == "www.dropbox.com":
            q = {k: v[0] for k, v in parse_qs(u.query).items()}
            assert q["client_id"] == "fr0x8b8ed2ikizd" and q["code_challenge_method"] == "S256" and q["token_access_type"] == "offline", q
            return route.fulfill(status=302, headers={"Location": q["redirect_uri"] + "?code=C&state=" + q["state"]})
        if rq.method == "OPTIONS": return route.fulfill(status=200, headers=CORS)
        out = lambda s, o, h={}: route.fulfill(status=s, headers={**CORS, **h}, content_type="application/json", body=o if isinstance(o, str) else json.dumps(o))
        k = u.path.split("/")[-1]; self.n.append(k)
        if k == "token": return out(400, {"error": "invalid_grant"}) if self.revocato else out(200, {"access_token": "A", "refresh_token": "R", "expires_in": 14400})
        if k == "revoke": return out(200, "null")
        if self.revocato: return out(401, {"error_summary": "expired_access_token/"})
        if self.guasto: return out(self.guasto, {"error_summary": "guasto"})
        arg = json.loads(rq.headers["dropbox-api-arg"])
        if k == "download":
            r = out(409, {"error_summary": "path/not_found/"}) if self.file is None else out(200, self.file, {"Dropbox-API-Result": json.dumps({"rev": "r%d" % self.rev})})
            return r
        m = arg["mode"]; ok = m[".tag"] == "add" and self.file is None or m[".tag"] == "update" and m["update"] == "r%d" % self.rev
        if not ok: return out(409, {"error_summary": "path/conflict/file/"})
        self.file = rq.post_data; self.rev += 1; return out(200, {"rev": "r%d" % self.rev})
    @property
    def stato(self): return json.loads(self.file)["state"]

def stato(mov, fondo="Spesa", at=1000, prefisso="x"):
    tx = [{"id": prefisso + str(i), "kind": "in", "amount": v, "date": "2026-01-1%d" % i, "note": "m%d" % i, "seq": 1} for i, v in enumerate(mov)]
    cfg = {"onboarded": True, "horizon": 12, "refill": {"day": 1}, "incomes": [], "fixed": [], "accounts": [{"id": "a1", "name": "Conto"}],
           "funds": [{"id": "f-" + prefisso, "name": fondo, "icon": "basket", "state": "active", "cap": "accumulate", "rule": {"kind": "calendar", "value": 0}}]}
    return {"cfg": cfg, "txs": tx, "lastPoint": "2026-01-10", "lastRefill": None, "sync": {"upd": {"t:" + t["id"]: at for t in tx}, "gone": {}, "cfgAt": at}}

def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quieto, directory=QUI)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = "http://localhost:%d/" % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--no-proxy-server"], **({"executable_path": CHROME} if os.path.exists(CHROME) else {}))
        db = Dropbox(); logs = []
        def dispositivo(iniziale=None, w=390, h=844):
            c = b.new_context(viewport={"width": w, "height": h}, service_workers="block", accept_downloads=True, locale="it-IT")
            c.route(lambda u: "dropbox" in (urlparse(u).hostname or ""), db)
            if iniziale: c.add_init_script("if(!localStorage.prova){localStorage.prova=1;localStorage.setItem('sestante-v15',%s)}" % json.dumps(json.dumps(iniziale)))
            p = c.new_page(); p.on("pageerror", lambda e: logs.append(str(e)))
            p.goto(base); entra(p); return p
        def entra(p):
            p.wait_for_function("document.querySelector('.topbar')"); p.wait_for_timeout(500)
            p.mouse.click(180, 400); p.wait_for_timeout(700)
        detto = lambda p, t: p.wait_for_function("t => [...document.querySelectorAll('.toast')].some(x => x.textContent.includes(t))", arg=t, timeout=15000)
        icona = lambda p, s: p.wait_for_function("s => document.querySelector('.sincro .ciclo.c-' + s)", arg=s, timeout=15000)
        dati = lambda p: json.loads(p.evaluate("localStorage.getItem('sestante-v15')"))
        ids = lambda s: sorted(t["id"] for t in s["txs"])
        foto = lambda p, n: IMG and p.screenshot(path=os.path.join(IMG, "ses-" + n + ".png"))
        def collega(p):
            p.click(".sincro"); detto(p, "collegalo da qui"); p.wait_for_timeout(400); foto(p, "impostazioni")
            p.locator("#sincronizzazione .opt", has_text="Dropbox").click(); p.wait_for_timeout(600); entra(p)
        ok = lambda n: print("ok  ", n)

        A = dispositivo(stato([100, 50])); icona(A, "spenta"); foto(A, "spenta"); collega(A); detto(A, "Allineato con Dropbox"); icona(A, "ok")
        assert ids(db.stato) == ["x0", "x1"]; foto(A, "ok"); ok("A collega: file creato, icona ed esito")
        # secondo dispositivo appena installato
        B = dispositivo(w=320, h=640); foto(B, "prima"); B.locator(".startopt", has_text="Riprendi da Dropbox").click(); B.wait_for_timeout(600); entra(B)
        detto(B, "Dati ripresi da Dropbox"); B.wait_for_timeout(500); assert ids(dati(B)) == ["x0", "x1"] and dati(B)["cfg"]["onboarded"]; ok("B riprende da Dropbox dalla prima schermata")
        larga = B.evaluate("[document.documentElement.scrollWidth <= innerWidth, document.querySelector('.sincro').getBoundingClientRect().right <= innerWidth]"); assert larga == [True, True]
        # modifica su B, arriva ad A tornando in primo piano
        agg = """(t) => { const s = JSON.parse(localStorage.getItem('sestante-v15')); s.txs.push(t); s.sync.upd['t:' + t.id] = Date.now(); localStorage.setItem('sestante-v15', JSON.stringify(s)); }"""
        B.evaluate(agg, {"id": "nuovo", "kind": "in", "amount": 7, "date": "2026-02-01", "note": "da B", "seq": 1}); B.reload(); entra(B); detto(B, "Allineato"); assert "nuovo" in ids(db.stato)
        A.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); A.wait_for_function("localStorage.getItem('sestante-v15').includes('nuovo')", timeout=8000); icona(A, "ok"); ok("B modifica, A riceve tornando in primo piano")
        A.click(".sincro"); detto(A, "Allineato con Dropbox"); ok("un tocco allinea e lo dice")
        # spesa aggiunta a mano: anello, poi spunta
        A.click(".addb"); A.wait_for_timeout(400); foto(A, "aggiungi")
        A.keyboard.press("Escape"); A.locator(".sheet .icobtn[aria-label=Chiudi]").first.click()
        A.click(".icobtn.eye >> nth=0"); icona(A, "attesa"); icona(A, "ok"); ok("una modifica mette l'anello, poi parte da sola")
        # senza rete ed errore
        A.context.set_offline(True); icona(A, "rete"); A.click(".sincro"); detto(A, "Senza rete"); foto(A, "rete"); A.context.set_offline(False); icona(A, "ok")
        db.guasto = 503; A.click(".sincro"); detto(A, "Non allineato"); icona(A, "errore"); foto(A, "errore"); db.guasto = None; A.click(".sincro"); icona(A, "ok"); ok("senza rete ed errore: icona ed esito")
        # file illeggibile: non si tocca
        buono, db.file = db.file, '{"rotto'; A.click(".sincro"); detto(A, "non si legge"); assert db.file == '{"rotto'; db.file = buono; A.click(".sincro"); icona(A, "ok"); ok("file illeggibile: non toccato")
        # due archivi già avviati: si decide
        C = dispositivo(stato([9], "Casa", 5000, "c")); collega(C); C.wait_for_selector("text=Su Dropbox ci sono già dei dati"); foto(C, "scelta"); assert ids(db.stato) == ["nuovo", "x0", "x1"]
        C.locator(".sheet .icobtn[aria-label=Chiudi]").first.click(); icona(C, "attesa"); prima = db.file
        C.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); C.wait_for_timeout(1500); assert db.file == prima, "senza una scelta non si scrive"
        C.click(".sincro"); C.wait_for_selector("text=Su Dropbox ci sono già dei dati")
        with C.expect_download(): C.get_by_role("button", name="Usa quelli di Dropbox").click()
        detto(C, "Dati ripresi da Dropbox"); C.wait_for_timeout(300); assert ids(dati(C)) == ["nuovo", "x0", "x1"] and [f["name"] for f in dati(C)["cfg"]["funds"]] == ["Spesa"]; ok("due archivi: Usa quelli di Dropbox")
        D = dispositivo(stato([3], "Viaggi", 5000, "d")); collega(D); D.wait_for_selector("text=Su Dropbox ci sono già dei dati")
        with D.expect_download(): D.get_by_role("button", name="Unisci", exact=True).click()
        icona(D, "ok"); assert ids(db.stato) == ["d0", "nuovo", "x0", "x1"] and sorted(f["name"] for f in db.stato["cfg"]["funds"]) == ["Spesa", "Viaggi"]; ok("due archivi: Unisci")
        # Azzera su D non svuota gli altri
        prima = ids(db.stato); D.on("dialog", lambda d: d.accept()); D.click(".icobtn[aria-label^=Impostazioni]"); D.locator(".sheet button", has_text="Azzera").last.click(); D.wait_for_timeout(9500)
        assert ids(db.stato) == prima and D.evaluate("localStorage.getItem('sestante-dbx')") is None; ok("Azzera scollega e non svuota Dropbox")
        # dati di prova: mai su Dropbox
        D.locator(".startopt", has_text="Prova con dati").click(); D.wait_for_timeout(600); D.click(".sincro"); D.locator("#sincronizzazione .opt", has_text="Dropbox").click(); detto(D, "Dati di prova"); assert ids(db.stato) == prima; ok("dati di prova: mai su Dropbox")
        # accesso revocato, scollega
        db.revocato = True; A.click(".sincro"); detto(A, "ricollega Dropbox"); icona(A, "errore"); db.revocato = False; assert len(dati(A)["txs"]) >= 3
        C.click(".icobtn[aria-label^=Impostazioni]"); C.locator("#sincronizzazione .opt", has_text="Solo questo dispositivo").click(); detto(C, "scollegato"); icona(C, "spenta"); assert db.file; ok("accesso revocato; Scollega")
        assert logs == [], logs
        b.close()
    srv.shutdown(); print("Tutte le prove passano")

main()
