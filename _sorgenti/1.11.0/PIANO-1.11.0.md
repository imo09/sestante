# sestante 1.11.0 - piano delle modifiche

Stato al 29 dicembre 2026. Tutte le voci qui sotto sono decise, salvo quelle elencate nella sezione "Scelte da confermare". I numeri di riga si riferiscono a `_sorgenti/1.9.0/sestante.jsx`. Le schermate di riferimento sono in `_sorgenti/1.11.0/mock/` (dati di esempio, disegni statici).

---

## 1. Da dove si parte

1. **Sorgenti**: `_sorgenti/1.9.0/` contiene i sorgenti completi della 1.9.0 (`sestante.jsx`, build in `pkg/`, prove in `test/`). Ricostruiti con `npm install` e `cd pkg && python3 build.py` danno un `sestante-1.9.0.js` identico byte per byte a quello pubblicato.
2. **La 1.10.0 non ha sorgenti JSX**: è stata ottenuta applicando `_sorgenti/sync-1.10.0.mjs` al compilato della 1.9.0. Lo script contiene, leggibile, tutto il codice nuovo (sincronizzazione Dropbox attiva, icona di stato in barra, ripresa da Dropbox al primo avvio).
3. **Primo passo obbligato**: riportare nei sorgenti le modifiche della 1.10.0, così da avere un `sestante.jsx` 1.10.0. In cima a `sync-1.10.0.mjs` c'è la corrispondenza fra i nomi del compilato e quelli dei sorgenti. Verifica: build, prove del motore e delle schermate, `python3 _sorgenti/prova-sync.py`.
4. **Lo script delle icone** (`pkg/icons.py`) può fallire se manca la sua libreria: le icone sono già nella repo e non cambiano, si può saltare.
5. **Pubblicazione**: come le versioni precedenti. Nella radice vanno `sestante-1.11.0.js`, `index.html` e `sw.js` aggiornati alla nuova versione (in `sw.js` cambia `VERSIONE` e l'elenco `FILE`).
6. **Regole di scrittura dell'app**: testi in italiano, cifre sempre con due decimali e virgola ("2.310,00"), mai i caratteri lineetta lunga e punto mediano nei testi (si usa " - "), "nautargo" sempre minuscolo.

## 2. Correzioni

7. **Stella rossa anche se arriva in tempo**: in `buildForecast` (riga 1520) `ok` si calcola su `monthsNeed`, una stima a quota costante, mentre il testo "arriva a..." usa `arriveM`, che viene dalla simulazione mese per mese e conta anche le entrate destinate alla Stella. Correzione: `ok = arriveM <= deadline`, e `gap` calcolato di conseguenza. Vale per colore della riga, contatore "in ritardo", anello nel Futuro e scheda della Stella.
8. **Prova per il punto 7**: una Stella da 100,00 al mese con traguardo 2.000,00 a 15 mesi, più un'entrata di dicembre da 1.000,00 destinata al 100% alla Stella. Deve risultare in tempo, non in ritardo.
9. **Badge "+" sull'icona del Fondo**: oggi è un carattere di testo (`.fund .ico.quick::after`, riga 173) e resta fuori centro. Va ridisegnato con due tratti centrati geometricamente (sfondi lineari o un piccolo svg), stesso cerchio da 17 px.
10. **Avviso "dalla Riserva" nella scheda spesa**: in `AddSheet` (riga 2672) la riga `.miss` si aggiunge al riquadro del Fondo e sposta tutti i tasti. I riquadri devono avere altezza fissa: quando la spesa supera il saldo, la riga del saldo viene sostituita da "-X dalla Riserva" in rosso, senza righe in più.
11. **Campo importo**: `AmountField` conferma il valore solo quando perde il fuoco. Nei fogli con un pulsante finale (per esempio il Traguardo in `FundEditSheet`) il pulsante deve abilitarsi mentre si scrive, senza dover toccare altrove.

## 3. Presente

12. **Piano del mese richiudibile**: la scheda `plancard` (riga 2249) parte chiusa su una riga: "Piano del mese - restano liberi X", sotto in piccolo "entrano, assegnati, ricarica il...". Il tocco sulla scheda apre e chiude il dettaglio (le tre cifre e la barra, con l'etichetta "assegnato N% delle entrate"). La freccia a destra apre il Piano. Lo stato aperto o chiuso è una preferenza del dispositivo (`collapsed.plan`).
13. **Barra dei Fondi sul ciclo di ricarica**: oggi `spentM` (righe 1222-1226) somma lo speso del mese di calendario. Va aggiunto lo speso dall'ultima ricarica alla prossima (`refillWindow`, riga 1396, dà già `prev` e `next`). La riga del Fondo mostra "speso X dalla ricarica" e la barra usa quel valore. Vale per tutti i Fondi, anche quelli a percentuale. Il Passato resta a mesi di calendario.
14. **Riga del Fondo**: se il Fondo ha una pausa attiva, accanto al nome compare l'icona di pausa con "fino a mmm-aa".
15. **Entrate del mese**: riquadro che compare nel Presente, sotto il Piano, solo quando serve. Vedi sezione 6.

## 4. Fondi e Stelle

16. **Inizio e pausa della ricarica**: nella scheda di modifica di Fondo e Stella si aggiungono "Ricarica dal mese..." e "Pausa da... a...". Dati proposti sul Fondo: `plan: { from: "AAAA-MM" | null, pauses: [{ from, to }], over: { "AAAA-MM": importo } }`. `star.start`, già letto dal motore ma mai impostabile dall'app, confluisce in `plan.from` con una migrazione.
17. **Eccezioni di un solo mese**: da Mese per mese, toccando una cella futura di un Fondo o di una Stella si sceglie "salta questo mese" oppure "importo diverso". Finisce in `plan.over`.
18. **Effetto sul motore**: le ricariche (`refillNeeds`, `percentMoves`, `destMoves`) e la previsione (`buildForecast`, funzione `monthly`) devono rispettare inizio, pause ed eccezioni mese per mese.
19. **Riquadro "In programma"**: nella scheda del Fondo o della Stella elenca pause ed eccezioni attive o future ("Pausa da feb-27 ad apr-27, riparte a mag-27"). Una voce scaduta sparisce da sola.
20. **Storia**: registro delle modifiche al Piano. Ogni azione che cambia il Piano (Fondo creato o chiuso, importo cambiato, pausa, eccezione, entrata stimata cambiata, giorno di ricarica) aggiunge una riga con data e testo breve. Dato proposto: `cfg.log: [{ id, at, kind, ref, text }]`, sincronizzato come le altre liste (`SYNC_LISTS`, riga 852), con un tetto alle ultime 300 righe. Si legge come "Storia" nella scheda del Fondo e dal Cerca del Passato con il filtro "Modifiche al Piano".
21. **Investimenti, Fondo fuori conto**: un Fondo può essere segnato "fuori conto" (`out: true`). Si riempie come gli altri (ricarica mensile per un piano di accumulo, oppure "Sposta" o "Riempi" da un altro Fondo o dalla Riserva per i versamenti in più: ogni versamento resta un movimento con la sua nota). Il suo saldo è il versato. Non entra in "in tutto" né nel confronto del Punto, così le oscillazioni di mercato non generano scarti. Facoltativo un "valore di oggi" scritto a mano (`worth: { v, at }`), solo informativo: "versato 5.000,00 - vale 5.400,00". Nel Presente sta in una sezione "Investimenti" sotto le Stelle.
22. **Cometa "Ricorrenze"**: una sola Stella speciale che raccoglie tutte le spese che tornano (assicurazione, bollo, palestra, vacanze). Non è una sezione nuova: sta fra le Stelle con l'etichetta "Cometa".
23. **Voci della Cometa**: ogni voce ha nome, importo, prossima scadenza, periodicità (ogni 6 mesi, ogni anno, ogni 2 anni, altro: ogni N mesi) e il modo alla scadenza: "esce da sola" (come una spesa fissa) oppure "spendo a mano". Si appoggia alle spese fisse esistenti (`fixed`), a cui si aggiunge la periodicità "ogni N mesi" in `RepPicker` (riga 1778).
24. **Quota mensile della Cometa**: si calcola da sola. È la quota costante minima che fa arrivare pronta ogni scadenza: per ogni scadenza futura k, (somma delle scadenze fino a k meno il saldo di oggi) diviso i mesi che mancano a k, e si prende il massimo. Si ricalcola a ogni ricarica. Per ogni voce si mostra anche la quota a regime (importo diviso periodo).
25. **Cometa nel Futuro**: alla scadenza la previsione toglie l'importo dalla Cometa, così la Riserva prevista non sale in modo irreale. In Mese per mese le celle con una scadenza sono segnate.

## 5. Passato

26. **Media**: oggi `avgOf` (riga 2345) usa sempre una finestra in mesi, include il periodo in corso e con poco storico estrapola. Nuova regola: media dei soli periodi completi, escluso quello in corso, con il selettore nella stessa unità del grafico. Settimane: ultime 4, 8, 13, 26. Mesi: ultimi 3, 6, 12, 24. Anni: ultimi 1, 2, 3, 5 anni completi; senza almeno un anno completo si mostra "proiezione annua" (media mensile per 12), con questa etichetta.
27. **Cerca**: lente accanto all'export. Cerca su nota, nome del Fondo o dell'entrata e importo, con filtri per periodo (quello scelto o tutto), tipo (entrate, uscite, modifiche al Piano) e voce. In testa ai risultati: numero di movimenti, entrate, uscite e saldo dei trovati. I risultati sono in ordine di data.
28. **Istogramma, altezza**: maniglia sul bordo inferiore del grafico, che si aggancia a tre altezze. L'altezza scelta è una preferenza del dispositivo.
29. **Istogramma, scala**: il massimo dell'asse si adatta alle colonne visibili mentre si scorre, non a tutto lo storico.

## 6. Entrate stimate ed effettive

30. **Due modi per ogni entrata stimata** (`income.auto`, predefinito vero): "Si registra da sola" (come oggi: entra nel suo giorno all'importo stimato) oppure "La registro io" (la stima resta una previsione, gli incassi veri si aggiungono a mano dal + e si collegano alla voce).
31. **Entrata automatica**: il movimento creato da `applyAutomatic` (riga 1341) conserva anche la stima (`est`). Per qualche giorno dopo l'arrivo il riquadro "Entrate del mese" la mostra con "Correggi l'importo" e "Va bene così". Non si chiede mai una conferma obbligatoria.
32. **Correzione**: il foglio mostra stimato e arrivato. La differenza va in Riserva, le destinazioni e le quote in percentuale si ricalcolano sull'importo vero, e un interruttore "Aggiorna la stima" porta il nuovo importo nel Piano dei mesi successivi. Nel Passato resta scritto stimato e arrivato.
33. **Entrata registrata a mano**: il riquadro mostra "arrivati X di Y stimati" con una barra e "Aggiungi incasso". Il Piano e il Futuro usano la stima per i mesi a venire; per il mese in corso conta il maggiore fra arrivato e stima.
34. **Testi**: la ricarica va spiegata come "il giorno in cui la Riserva riempie i Fondi", non come il giorno dello stipendio. Chi incassa in giorni variabili usa "La registro io" e i Fondi a percentuale.

## 7. Mese per mese

35. **Mesi passati**: la tabella scorre in orizzontale. A sinistra i mesi passati (effettivo), poi il mese in corso (effettivo su pianificato), poi il Piano. La prima colonna resta ferma. All'apertura è centrata sul mese in corso.
36. **Intestazioni**: tutti i mesi nel formato "nov-26", con sotto "effettivo", "in corso" o "piano".
37. **Gruppi**: tre blocchi distinti e richiudibili, ognuno con la sua riga di totale in testa: Entrate, Ai Fondi, Alle Stelle (gli Investimenti in un quarto blocco se presenti).
38. **Righe finali**: "Restano liberi" (entrate meno assegnazioni) con bordo verde su fondo chiaro; "Riserva a fine mese" su fascia scura. Devono distinguersi a colpo d'occhio dal resto e fra loro.
39. **Celle segnate**: pausa, importo diverso solo quel mese, traguardo raggiunto, scadenza di una ricorrenza. Legenda in basso.
40. **Su schermo largo**: a fianco della tabella un riquadro con "In programma" di tutti i Fondi e la Storia.

## 8. Identità grafica, anche sul telefono

41. **Cielo e carta**: una sola identità per i tre tempi. In alto una fascia blu notte con il numero che conta e il grafico, sotto la carta chiara con gli elenchi. Il Futuro non è più una schermata scura: il tema `.night` sparisce e restano scuri solo la fascia in alto e i grafici al suo interno.
42. **Passato sul telefono**: nella fascia il periodo scelto, il saldo, entrate e uscite, il selettore Settimane, Mesi, Anni, Periodo e l'istogramma (con la colonna della media e la griglia con i valori).
43. **Futuro sul telefono**: nella fascia "Riserva prevista a...", la cifra in ottone, i selettori Riserva / In tutto e 6 / 12 / 24, il grafico con la griglia. Sotto, su chiaro: verdetto, Mese per mese, Stelle.
44. **Presente sul telefono**: resta com'è, con il Piano richiudibile del punto 12.
45. **Grafici**: sempre con le linee di riferimento e i valori sull'asse; icona e testo delle etichette allineati al centro.
46. **Curva della fascia**: sul telefono resta la curva di oggi. Su schermi larghi il bordo inferiore è dritto per tutta la parte centrale e curva solo verso i due lati (nei mock: `border-radius: 0 0 150px 150px / 0 0 40px 40px`).
47. **Pulsanti**: il pulsante principale è in ottone, come nell'app di oggi; gli altri hanno solo il bordo. Niente pulsanti scuri pieni.
48. **Cielo animato**: il componente `NightSky` (riga 1863: stelle che si accendono e si spengono, quattro costellazioni, una stella cadente ogni tanto) passa dal Futuro alla fascia blu di tutte le schermate. Linee più fini, costellazioni che si tracciano e poi svaniscono, tutto in secondo piano rispetto ai dati. Resta fermo con "riduci movimento" e quando l'app non è in primo piano.

## 9. Schermi larghi: la plancia

49. **Soglie**: sotto 1.100 px di larghezza resta la disposizione del telefono, con il contenuto centrato e non più largo di circa 560 px. Da 1.100 px (desktop e tablet in orizzontale) si passa alla plancia. Oggi su schermi grandi l'app si mostra dentro una cornice da telefono (riga 79): quella regola va tolta.
50. **Fascia in alto**: nome, tre interruttori Passato, Presente, Futuro, pulsante "Mese per mese", sincronizzazione, impostazioni, "+ Movimento". Sotto: a sinistra Riserva, nei Fondi, in tutto e "Fai il Punto"; a destra il grafico.
51. **Un solo grafico**: asse del tempo unico, il passato a sinistra di oggi e la previsione a destra. Linea piena per la Riserva passata, tratteggiata in ottone per quella prevista; barre per quanto entra ed esce ogni mese (piene nel passato, tenui nel futuro); righe tratteggiate con la media di 12 mesi; segni sulle date dei traguardi. Comandi nel grafico: Riserva / In tutto e 6 / 12 / 24.
52. **Grafico richiudibile**: un pulsante lo chiude. Da chiuso, Riserva, nei Fondi, in tutto, prevista e "Fai il Punto" si dispongono su una sola fascia, con "Mostra il grafico", e i riquadri sotto guadagnano altezza. Preferenza del dispositivo.
53. **Riquadri**: Passato, Presente e Futuro affiancati, ognuno in un riquadro chiaro con intestazione, che scorre per conto suo. Gli interruttori in alto li accendono e li spengono (almeno uno resta acceso). Le maniglie fra i riquadri ne cambiano la larghezza. Larghezze e riquadri accesi sono preferenze del dispositivo.
54. **Confronto**: toccare un mese sul grafico lo seleziona in tutti i riquadri. Toccare un Fondo o una Stella lo mette a fuoco: il grafico mostra saldo, ricariche e spese di quel Fondo (passato e previsto, con pause ed eccezioni), il Passato elenca i suoi movimenti con la somma, il Presente apre la sua scheda. Un'etichetta in alto toglie il filtro.
55. **Fogli**: su schermo largo le schede (spesa, Fondo, Piano, Punto, impostazioni) si aprono come pannello laterale a destra, non dal basso.
56. **Mese per mese**: si apre dal pulsante in alto e occupa tutta la larghezza (sezione 7).

## 10. Dati, migrazione e sincronizzazione

57. **Campi nuovi**: `fund.plan`, `fund.out`, `fund.worth`, il Fondo Cometa (proposta: `kind: "comet"`), `income.auto`, `tx.est`, `fixed.every` in mesi con `fixed.auto`, `cfg.log`. Vanno gestiti in `migrate` (riga 959) e `normState` (riga 992) con valori predefiniti che lasciano invariato il comportamento di chi aggiorna.
58. **Sincronizzazione**: Fondi, entrate e spese fisse si uniscono già per voce (`mergeSync`, riga 871). `cfg.log` va aggiunto a `SYNC_LISTS`. Le preferenze nuove (Piano chiuso, grafico chiuso, riquadri accesi e larghezze, altezza dell'istogramma) sono del dispositivo e non si sincronizzano, come quelle esistenti.
59. **Import ed export**: backup, import da file e `sestante-converti.md` (con la costante `CONVERTI_MD`) vanno aggiornati ai campi nuovi.
60. **Dati di prova**: `demoState` (riga 4165) va arricchito con una Cometa con tre o quattro voci, una pausa e un'eccezione future, un Fondo fuori conto e un'entrata "La registro io".
61. **Guida e spiegazioni**: aggiornare le voci della Guida e le nuvolette "i" per Piano, ricarica, Cometa, Investimenti, entrate stimate, Mese per mese.

## 11. Prove

62. **Motore**: aggiungere a `test/test_engine.mjs` i casi dei punti 7-8, 13, 16-18, 24-25, 26, 30-33.
63. **Schermate**: aggiornare `test/test_render.mjs` e le prove nel browser alle misure 360 x 640, 390 x 844, 820 x 1180, 1180 x 820 e 1440 x 900. Nessun errore in console.
64. **Sincronizzazione**: `prova-sync.py` deve continuare a passare.

## 12. Ordine di lavoro

65. **Lotto 0**: sorgenti 1.10.0 (punto 3), build e prove verdi.
66. **Lotto A**: correzioni (sezione 2).
67. **Lotto B**: motore e dati (punti 13, 16-18, 20-25, 30-33, 57-58), con le prove.
68. **Lotto C**: Presente, Fondi, Stelle, entrate (sezioni 3, 4, 6).
69. **Lotto D**: Passato (sezione 5).
70. **Lotto E**: Mese per mese (sezione 7).
71. **Lotto F**: identità sul telefono (sezione 8).
72. **Lotto G**: plancia per schermi larghi (sezione 9).
73. **Lotto H**: dati di prova, guida, import ed export, prove finali, build e pubblicazione.

## 13. Scelte da confermare

74. **Fra 600 e 1.099 px** (tablet in verticale): proposta del punto 49, disposizione del telefono centrata. Una prima proposta a due colonne è stata scartata.
75. **Nomi**: "Cometa" per la Stella delle ricorrenze è confermato. "Fuori conto" e "Investimenti" sono nomi di lavoro.
76. **Giorni di permanenza** del riquadro "Entrate del mese" dopo un'entrata automatica: proposta 5 giorni.
77. **File su Dropbox con la Sicurezza attiva**: nella 1.10.0 il file di sincronizzazione risulta scritto in chiaro anche quando sul dispositivo è attivo il PIN. Le note della 1.9 prevedevano di cifrarlo prima di attivare Dropbox. Da decidere se farlo in questa versione.
78. **Non riprodotto**: la segnalazione "mettendo un traguardo si crea comunque un Fondo" non si è riprodotta da nessuno dei due ingressi (+ Fondi con Traguardo acceso, + Stelle). Nessuna modifica prevista oltre al punto 11.

## 14. Schermate di riferimento

79. **`mock/01-plancia-tre-tempi.png`**: plancia con i tre riquadri e il grafico unico.
80. **`mock/02-plancia-grafico-chiuso.png`**: plancia con il grafico chiuso.
81. **`mock/03-plancia-un-fondo.png`**: un Fondo messo a fuoco, con pausa ed eccezione, Futuro spento.
82. **`mock/04-tablet-orizzontale.png`**: tablet in orizzontale con due riquadri.
83. **`mock/05-mese-per-mese.png`**: Mese per mese su schermo largo.
84. **`mock/06-telefono-passato.png`, `07-telefono-presente.png`, `08-telefono-futuro.png`**: la nuova identità sul telefono.
85. **`mock/09-entrate-del-mese.png`, `10-entrata-correggi.png`, `11-entrata-scheda.png`**: entrate stimate ed effettive.
86. **`mock/12-cometa-ricorrenze.png`, `13-nuova-ricorrenza.png`**: la Cometa e una sua voce.
87. **`mock/gen.js`, `stile.css`, `icone.json`**: generano `mock.html` con tutte le schermate (`node gen.js`). `mock/cielo.js` genera la prova del cielo animato (`node cielo.js`). Colori, misure e raggi dei mock sono in `stile.css` e valgono come riferimento.
