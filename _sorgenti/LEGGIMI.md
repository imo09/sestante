# Sorgenti delle modifiche

1. **1.11.0/**: i sorgenti completi della versione corrente (`sestante.jsx`, build in `pkg/`, prove in `test/`). Si comincia da `1.11.0/sestante-handoff-1.11.md` (passaggio di consegne) e da `1.11.0/LEGGIMI-sorgenti.md` (come si costruisce, si prova e si pubblica). Nella stessa cartella: il piano con i punti numerati (`PIANO-1.11.0.md`), le note su campi, funzioni e classi nuove (`NOTE-MOTORE-1.11.md`) e le schermate di riferimento (`mock/`).
2. **1.9.0/**: i sorgenti completi della 1.9.0, tenuti come riferimento. Ricostruiti danno un file identico a `sestante-1.9.0.js`.
3. **sync-1.10.0.mjs**: il codice della 1.10.0 (sincronizzazione Dropbox), nato come modifica del compilato della 1.9.0. È già riportato nei sorgenti della 1.11.0: resta come documentazione.
4. **prova-sync.py**: prova con un Dropbox finto e quattro dispositivi (primo collegamento, ripresa dalla prima schermata, unione, scelta fra due archivi, senza rete, errori, Azzera, dati di prova). Senza variabili prova il compilato nella radice della repo; con `SESTANTE_DIR` un'altra cartella.
5. **Redirect URI** su Dropbox: `https://sestante.nautargo.com/`.
6. Questa cartella comincia con `_`: GitHub Pages non la pubblica.
