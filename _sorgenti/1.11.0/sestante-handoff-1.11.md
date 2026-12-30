# sestante - handoff 1.11.0

Passaggio di consegne dopo la 1.11. Per il funzionamento generale valgono il recap della 1.6 e i passaggi di consegne precedenti (l'ultimo è `../1.9.0/sestante-handoff-1.9.md`); la 1.10 ha aggiunto la sincronizzazione Dropbox attiva (`../sync-1.10.0.mjs`). Qui c'è quello che è cambiato con la 1.11, come si costruisce e si prova, le scelte prese e quello che resta aperto.

---

## 1. Stato attuale

1. **Versione**: sestante 1.11.0 (build 1), 30 dicembre 2026.
2. **Pubblicazione**: nel ramo di lavoro della 1.11, non ancora su `main`. Nella radice della repo ci sono `sestante-1.11.0.js`, `index.html`, `sw.js` e `manifest.webmanifest` della nuova versione; i vecchi `sestante-1.x.js` restano dove sono. Per andare in linea basta portare il ramo su `main` (GitHub Pages, `sestante.nautargo.com`).
3. **Prove superate**: 356 controlli sul motore (anche con data finta nei giorni 1, 2, 15, 28 e 31 del mese), 295 sulle schermate, la prova di sincronizzazione con il Dropbox finto e quattro dispositivi, e in Chromium tutti gli script di `test/` alle loro misure: 360 x 640, 390 x 844 e 820 x 1180 per la disposizione del telefono; 1180 x 820, 1440 x 900 e 1920 x 1080 per la plancia. Nessun errore in console.

## 2. File per ripartire

4. **`_sorgenti/1.11.0/`**: i sorgenti completi. `sestante.jsx` (un solo file), `sestante-converti.md`, la build in `pkg/`, le prove in `test/`, `rep.py`.
5. **`LEGGIMI-sorgenti.md`**: come si installa, si costruisce, si prova e si pubblica, con il numero di controlli di ogni script e le regole dei testi.
6. **`PIANO-1.11.0.md`**: il piano con i punti numerati (i numeri fra parentesi qui sotto rimandano a quei punti) e `mock/` con le schermate di riferimento.
7. **`NOTE-MOTORE-1.11.md`**: campi, funzioni pure, azioni, componenti e classi CSS nuove, sezione per sezione. È il documento da aprire prima di toccare il codice.

## 3. Cosa è cambiato nella 1.11

8. **Correzioni** (7-11): una Stella che arriva in tempo grazie a un'entrata destinata non risulta più in ritardo; il "+" sull'icona del Fondo è centrato; nella scheda della spesa l'avviso "dalla Riserva" non sposta più i tasti; i pulsanti finali si abilitano mentre si scrive l'importo.
9. **Piano del mese richiudibile** (12): nel Presente è una riga con quanto resta libero; un tocco apre il dettaglio, la freccia apre il Piano.
10. **Ricarica** (13, 34): la barra di ogni Fondo conta lo speso dall'ultima ricarica alla prossima, non il mese di calendario. La ricarica è spiegata ovunque come "il giorno in cui la Riserva riempie i Fondi".
11. **Inizio, pausa, mesi diversi** (14, 16-19): ogni Fondo e ogni Stella ha un calendario: da che mese riceve, pause con o senza fine, un importo diverso o un salto per un solo mese. "In programma" li elenca nella scheda; accanto al nome compare il segno di pausa.
12. **Storia** (20): ogni modifica al Piano lascia una riga con la data. Si legge nella scheda del Fondo, nel Cerca del Passato e a fianco di Mese per mese. Ultime 300 righe, sincronizzate.
13. **Investimenti** (21): un Fondo "fuori conto" non entra in "in tutto" né nel Punto; il suo saldo è il versato, con un "valore di oggi" facoltativo scritto a mano.
14. **Cometa** (22-25): una sola Stella speciale per le spese che tornano. Ogni voce ha importo, prossima scadenza e periodo, ed esce da sola oppure si registra a mano. La quota mensile si calcola da sola e si ricalcola a ogni ricarica; il Futuro toglie l'importo alla scadenza.
15. **Passato** (26-29): media dei soli periodi completi nella stessa unità del grafico, con la proiezione annua quando manca un anno intero; Cerca per nota, voce e importo con filtri e conti dei trovati; istogramma a tre altezze con la scala che segue le colonne visibili.
16. **Entrate stimate ed effettive** (30-33): ogni entrata stimata "Si registra da sola" oppure "La registro io". Il riquadro "Entrate del mese" nel Presente permette di correggere un'entrata appena arrivata (per 5 giorni) o di aggiungere gli incassi di quelle a mano.
17. **Mese per mese** (35-40): tabella che scorre con mesi passati, mese in corso e Piano; blocchi richiudibili; celle segnate con la legenda; una cella futura si tocca per saltare il mese o dargli un importo diverso; su schermo largo ha a fianco "In programma" e la Storia.
18. **Cielo e carta** (41-48): una sola identità per i tre tempi. Fascia blu in alto con il numero che conta e il grafico, carta chiara sotto. Il tema notte del Futuro non c'è più. Cielo animato nella fascia, fermo con "riduci movimento" e quando l'app non è in primo piano. Niente cornice da telefono: sotto 1.100 px la colonna è centrata, larga al massimo 560 px.
19. **Plancia** (49-56): da 1.100 px di larghezza i tre tempi stanno in riquadri affiancati sotto una fascia con un solo grafico (passato a sinistra di oggi, previsione a destra). I riquadri si accendono, si spengono e si allargano con le maniglie; un mese toccato sul grafico vale per tutti i riquadri; un Fondo toccato va "a fuoco"; le schede si aprono come pannello a destra; Esc chiude un passo alla volta.
20. **Dati di prova** (60): il profilo di esempio ha in più la Cometa con quattro voci, una pausa e un mese diverso nei mesi a venire, un investimento fuori conto con il valore di oggi, un'entrata "La registro io" con un incasso parziale nel mese e qualche riga di Storia. Lo storico delle ricariche è rifatto mese per mese.
21. **Guida e nuvolette** (61): sedici capitoli, sette dei quali nuovi (Ricarica, Cometa, Investimenti, Entrate, Mese per mese, Storia, Schermo largo). Ogni nuvoletta porta al suo capitolo.
22. **Import ed export** (59): backup, importazione e istruzioni di conversione conoscono i campi nuovi. Un backup della 1.10 si importa senza cambiare comportamento; un backup della 1.11 riletto dalla prima schermata è identico.
23. **L'occhio**: oscura le cifre nei tre tempi, anche nella fascia del Passato e nelle righe dei Fondi, allo stesso modo su telefono e plancia.
24. **Pagina e manifest**: il fondo della pagina è chiaro come la carta (scuro solo mentre l'app parte), la barra di sistema resta del colore della fascia in ogni tempo, l'orientamento non è più bloccato in verticale.

## 4. Modello dei dati

Tutti i campi nuovi sono facoltativi: chi aggiorna dalla 1.10 non vede cambiare niente finché non li usa. I predefiniti si leggono, non si scrivono.

25. **`fund.plan`**: `{ from, pauses, over }`. `from` = primo mese in cui riceve ("AAAA-MM") o null; `pauses` = `[{ from, to }]`, con `to` null per una pausa senza fine; `over` = `{ "AAAA-MM": importo }`, dove 0 salta il mese e un importo è il totale che il Fondo riceve quel mese. Il vecchio `star.start` confluisce in `plan.from`.
26. **`fund.out`** (vero o assente) e **`fund.worth`** (`{ v, at }` o null): Fondo fuori conto e valore di oggi.
27. **`fund.kind: "comet"`**: la Cometa, una sola, con `star` null e `rule.value` 0. Le sue voci sono righe di `cfg.fixed` con il suo `fundId`.
28. **`fixed.every`** con `unit: "month"`: ogni quanti mesi. **`fixed.auto`** (assente = vero): falso = "spendo a mano", la scadenza passa senza registrare la spesa.
29. **`income.auto`** (assente = vero): falso = "La registro io".
30. **`tx.est`** e **`tx.ok`**: sulle entrate nate da sole, la stima con cui sono nate e il segno di conferma o correzione.
31. **`cfg.log`**: la Storia, `[{ id, at, kind, ref, text }]`, al massimo 300 righe, in `SYNC_LISTS`.
32. **Preferenze del dispositivo**, non sincronizzate: `cfg.collapsed.plan`, `cfg.collapsed.invest`, i blocchi di Mese per mese, e `cfg.ui` (`chart`, `panes`, `widths`, `picked`, `histH`).
33. **Sincronizzazione**: i campi nuovi viaggiano dentro la loro voce (Fondo, entrata, spesa fissa, movimento); fra due dispositivi vince la modifica più recente della voce intera, come prima.

## 5. Come si costruisce, si prova e si pubblica

34. Tutto in `LEGGIMI-sorgenti.md`. In breve: `npm install`; `cd pkg && python3 build.py`; prove del motore con la riga di export in cima a `test/test_engine.mjs`; `python3 test/mkstate.py` e `node test/test_render.mjs`; `pkg/dist` servito su `localhost:8812` per gli script `shoot*.py`; `python3 ../prova-sync.py` per la sincronizzazione.
35. **Pubblicare**: copiare da `pkg/dist` nella radice `sestante-x.y.z.js`, `index.html`, `sw.js`, `manifest.webmanifest`. Poi `python3 _sorgenti/prova-sync.py` dalla radice, senza variabili, prova i file pubblicati.

## 6. Scelte fatte durante il lavoro

36. **Fra 600 e 1.099 px** (74): disposizione del telefono centrata. La plancia parte da 1.100 px; sotto 1.320 px il Passato parte spento per lasciare spazio.
37. **Nomi** (75): "Cometa", "Fuori conto", "Investimenti".
38. **Entrate del mese** (76): un'entrata automatica resta nel riquadro 5 giorni.
39. **Importo diverso di un mese**: è il totale che il Fondo riceve in quel mese, contando ricariche, quote e destinazioni.
40. **Mese in corso**: per ogni entrata conta il maggiore fra arrivato e stima.
41. **Importazione**: il calendario dei Fondi segue la spunta Piano, come le assegnazioni; la Storia del file entra solo con Sostituisci quando Piano e Fondi sono spuntati insieme; la Cometa del file prende il posto di quella dell'app, comunque si chiami.
42. **Versamenti verso un investimento nei file convertiti**: sono movimenti `mov` `fill` sul Fondo fuori conto, l'unico caso in cui le istruzioni di conversione fanno generare un `mov`.
43. **L'occhio** oscura le tre schermate e non le schede aperte di proposito (scheda del Fondo, Piano, Mese per mese, Cerca).
44. **Pausa immediata**: il pulsante "Pausa" della scheda continua a scrivere `state: "paused"` e non è stato unificato alle pause a calendario. Due motivi: un dispositivo rimasto alla 1.10 non conosce `plan` e, ricevendo il Fondo dalla sincronizzazione, ricomincerebbe a ricaricarlo; e per il motore le due cose non sono uguali (un Fondo fermato così esce da "assegnati" e dalla previsione, uno in pausa a calendario resta nel mese tipico). Nell'interfaccia le due pause si vedono insieme: quella immediata sta in testa a "In programma" e si toglie dalla X.
45. **Fondo della pagina**: chiaro come la carta; resta scuro, come la schermata di apertura, solo finché l'app non è partita. Il colore di fondo del manifest resta quello scuro dell'apertura, perché è ciò che si vede per primo quando l'app installata parte.
46. **Dati di prova**: le ricariche dello storico sono calcolate giorno per giorno dentro `demoState`, senza passare da `applyRefills`.

## 7. Cose rimaste aperte

47. **File su Dropbox con la Sicurezza attiva** (77): il file di sincronizzazione resta scritto in chiaro anche quando sul dispositivo è attivo il PIN. La cifratura NON è stata fatta in questa versione, per scelta. La Guida e le Impostazioni lo dicono.
48. **Pausa immediata e pause a calendario**: vedi il punto 44. Si potranno unificare quando tutti i dispositivi saranno alla 1.11 o oltre, con una migrazione in `normFund` e la previsione che esclude dal mese tipico i Fondi in pausa senza fine.
49. **Recupero di più ricariche insieme**: `applyRefills`, quando l'app resta chiusa più di un mese, calcola ogni ricarica guardando i saldi su tutti i movimenti presenti, anche quelli con data successiva. È così dalla 1.9; non è stato toccato per non cambiare il motore a fine versione. Conta solo dopo assenze lunghe.
50. **"Mettendo un traguardo si crea comunque un Fondo"** (78): la segnalazione non si è riprodotta; nessuna modifica oltre al punto 11.
51. **Passato sul telefono**: quando l'istogramma è scorso, la colonna ferma della media può coprire in parte l'etichetta del primo mese visibile.
52. **Plancia**: l'etichetta di una scadenza che cade nel primo mese dopo oggi può toccare la riga verticale di oggi.
53. **Backup fatto dai dati di prova**: porta con sé il segno "dati di prova"; importato su un dispositivo nuovo l'app resta in quel modo.
54. **Browser senza `:has()`** (molto vecchi): nella plancia le note a comparsa restano al centro anche con il pannello laterale aperto, come prima.
55. **Rimandati dalle versioni precedenti**: inglese, Svuota verso un'altra busta, accessibilità completa, monetizzazione, app native, aggiornamento del recap generale alla versione corrente.
