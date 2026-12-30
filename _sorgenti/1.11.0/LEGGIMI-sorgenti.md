# sestante 1.9.0 - sorgenti

Per ricostruire e provare in una nuova sessione (Node e Python con Playwright).

1. `npm install` (installa esbuild, react 18, react-dom 18, lucide-react 0.383.0, jsdom, @fontsource/space-grotesk, @fontsource/space-mono, @fontsource/poppins).
2. Build di produzione: `cd pkg && python3 build.py` crea `pkg/dist` (index.html, sestante-x.y.z.js, manifest, sw.js, CNAME, icone, fonts). La versione si legge da `const VERSION` in `sestante.jsx`.
3. Test del motore: copiare `sestante.jsx` in `test_src.jsx`, aggiungere in fondo la riga di export indicata in cima a `test/test_engine.mjs` (le funzioni interne usate dai test), poi
   `npx esbuild test_src.jsx --bundle --format=esm --platform=node --jsx=automatic --loader:.jsx=jsx --outfile=test/test_bundle.mjs` e `node test/test_engine.mjs` (283 controlli; alcune prove vecchie sulle entrate automatiche falliscono se lanciate nei primi giorni del mese, non per un difetto).
4. Dati di prova: `python3 test/mkstate.py` crea `state.json` (14 mesi di movimenti).
5. Test di rendering: `node test/test_render.mjs` (239 controlli, legge `pkg/dist` e `state.json`).
6. Prove nel browser: servire `pkg/dist` su `http://localhost:8812` e lanciare `python3 test/shoot18.py 360 640` (novità 1.8) e `python3 test/shoot19.py 360 640` (novità 1.9: schermate, Sicurezza con PIN, password e impronta su un autenticatore virtuale con PRF, dati di prova, avvio da file). Python Playwright deve corrispondere al Chromium installato. Novità 1.11: `python3 test/shoot111.py 360 640 [cartella immagini]` (17 controlli per misura; da provare anche a 390 844, 820 1180, 1180 820, 1440 900). Lotto C: `python3 test/shoot111c.py 360 640 [cartella immagini]` (88 controlli per misura: Piano richiudibile, Entrate del mese, pausa, eccezione, fuori conto, Cometa). Lotti D ed E: `python3 test/shoot111de.py 360 640 [cartella immagini]` (69 controlli per misura sotto 1.100 px, 73 da 1.100 px: media, Cerca, maniglia e scala dell'istogramma, tabella Mese per mese con il riquadro a fianco). Le immagini finiscono in `shots/` della cartella da cui si lancia: meglio lanciare da una cartella fuori dalla repo, con una copia di `state.json`.
7. Modifiche: `rep.py` contiene l'aiuto `rep(old, new, n)` che controlla il numero di occorrenze prima di sostituire.
8. Istruzioni per un'altra app: `sestante-converti.md` è la copia di riferimento del testo incorporato in `sestante.jsx` (costante `CONVERTI_MD`). Se si cambia il documento, va ricopiato nella costante (i caratteri ` vanno scritti \`).
9. Dropbox: la chiave dell'app è in `const DROPBOX_APP_KEY` in `sestante.jsx`. La sincronizzazione è attiva dalla 1.10.0 (portata nei sorgenti partendo da `../sync-1.10.0.mjs`); il file su Dropbox non è cifrato. Prova: `SESTANTE_DIR=$PWD/pkg/dist python3 ../prova-sync.py` (senza la variabile prova il compilato nella radice della repo).
10. Motore 1.11 (Lotto B): campi, funzioni e azioni nuove sono descritti in `NOTE-MOTORE-1.11.md`.
