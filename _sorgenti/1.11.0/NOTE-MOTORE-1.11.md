# sestante 1.11.0 - note sul motore (Lotto B)

Tutto quello che il Lotto B ha aggiunto a `sestante.jsx`: campi, funzioni pure e azioni. Nessuna schermata nuova: l'interfaccia la fanno i lotti C, D, E, G, H. Le funzioni sono tutte al livello del modulo (si cercano per nome); le azioni stanno in `act` dentro il componente `Sestante`. Le prove sono in `test/test_engine.mjs`, blocchi 21-29 (261 controlli in tutto).

Convenzioni: `ym` = mese "AAAA-MM"; date = "AAAA-MM-GG"; importi in euro arrotondati a 2 decimali; `E` = risultato di `runEngine(txs, cfg)`; `F` = risultato di `buildForecast(cfg, E, H)`.

## 1. Campi nuovi (punto 57)

1. **`fund.plan = { from, pauses, over }`**: calendario delle ricariche del Fondo o della Stella. `from`: "AAAA-MM" o null (primo mese in cui riceve). `pauses`: `[{ from, to }]` con `to` null = senza fine. `over`: `{ "AAAA-MM": importo }`, 0 = salta il mese, altrimenti l'importo totale che il Fondo riceve quel mese. Il campo può mancare: si legge sempre con `fundPlan(f)`.
2. **`fund.star.start`**: non si usa più. `normState` lo porta in `plan.from` (il mese della data) e lo mette a null. Per sicurezza `fundPlan` lo legge ancora se `plan.from` manca.
3. **`fund.out`** (vero/assente): Fondo fuori conto. **`fund.worth = { v, at }`** o null: valore di oggi scritto a mano, `at` = data.
4. **`fund.kind = "comet"`**: la Cometa. Un solo Fondo, `star: null`, `rule: { kind: "calendar", value: 0 }` (il valore non conta: la quota si calcola), `cap: "accumulate"`, nome predefinito "Ricorrenze", icona "star", colore "#9A8FC4". Si riconosce con `isComet(f)`.
5. **Voci della Cometa**: sono righe di `cfg.fixed` con `fundId` = codice della Cometa, `unit: "month"`, `every` = ogni quanti mesi, `months: null`, `start` = prima scadenza (la "prossima scadenza" quando si crea), **`auto`** (vero o assente = esce da sola; falso = spendo a mano). `fixed.auto === false` vale per qualsiasi spesa fissa: `applyAutomatic` non crea la spesa ma fa avanzare `lastApplied`.
6. **`income.auto`** (assente = vero): vero "Si registra da sola", falso "La registro io". Si legge con `incAuto(l)`.
7. **`tx.est`**: sulle entrate create da `applyAutomatic`, la stima con cui sono nate. **`tx.ok`**: vero dopo "Va bene così" o dopo una correzione. I movimenti vecchi non hanno `est` e non compaiono nel riquadro.
8. **`cfg.log = [{ id, at, kind, ref, text }]`**: la Storia, ultime 300 righe (`LOG_MAX`), in ordine di tempo (la più recente in fondo). `at` = data e ora ISO. `kind`: "fund" (creato, chiuso, eliminato, rinominato, fuori conto), "amount" (assegnazione, traguardo, data), "plan" (inizio, pause, eccezioni), "income", "fixed" (anche le voci della Cometa), "refill" (giorno di ricarica), "worth", "note" (avvio, importazione). `ref` = codice del Fondo; per una spesa fissa il codice del suo Fondo (così le ricorrenze compaiono nella Storia della Cometa); per un'entrata il suo codice; null per il giorno di ricarica e le note.
9. **Preferenze del dispositivo** (non sincronizzate): `cfg.collapsed.plan` (predefinito vero = Piano del mese chiuso), `cfg.collapsed.invest` (falso), `cfg.ui = { chart: true, panes: { past, present, future }, widths: null | [a, b, c], histH: 0 | 1 | 2 }`. `ui` è in `SYNC_LOCAL`. `normUi(u)` rimette a posto i valori (almeno un riquadro acceso, tre larghezze positive o null, altezza fra 0, 1, 2).

## 2. Calendario del Fondo (punti 16-19)

1. `fundPlan(f)` -> `{ from, pauses, over }` sempre completo e pulito (pause ordinate, importi validi).
2. `planState(f, ym)` -> `{ k, v, pause?, from? }` con `k` = "plain" | "before" (non ancora iniziato) | "pause" | "skip" | "over". Ordine: l'eccezione del mese vince su pausa e inizio.
3. **`planAmount(f, ym, base)`** -> quanto riceve nel mese un Fondo che di norma riceverebbe `base`. È la funzione unica: la usano `refillNeeds`, `percentMoves`, `destMoves` (attraverso `planNeed`) e `buildForecast` (`F.monthly`).
4. Regola dell'importo diverso: è il **totale del mese**. Ricarica a calendario: riceve l'importo meno quanto ha già ricevuto nel mese da ricariche, quote e destinazioni (`monthGot(txs, ym)` -> `{ fundId: importo }`). Fondo a percentuale: la prima entrata del mese lo porta a quel totale. Destinazione di un'entrata: fino a quel totale, mai più della sua parte. Con `cap: "top"` l'importo diverso è il livello a cui riportare.
5. `pauseNow(f, ym?)` -> la pausa attiva `{ from, to }` o null; `pauseLabel(f, ym?)` -> "fino ad apr-27" / "in pausa" / "" (punto 14). `hasPlan(f)` -> vero se c'è qualcosa nel calendario.
6. `planAgenda(f, today?)` -> "In programma": `[{ kind: "from" | "pause" | "skip" | "over", ym, from, to, amount?, active, text }]` in ordine di mese; il passato non compare. Testi: "Pausa da feb-27 ad apr-27, riparte a mag-27", "In pausa fino ad apr-27, riparte a mag-27", "Pausa da feb-27, senza una fine", "Salta giu-27", "150,00 solo a lug-27", "Ricarica da ago-27" ("Quota da..." per i Fondi a percentuale). `planAgendaAll(cfg, today?)` -> `[{ f, items }]` solo per i Fondi che hanno qualcosa.
7. Modifiche pure, rendono il nuovo `plan` (non il Fondo): `planFrom(f, ym | null)`, `planAddPause(f, from, to | null)` (raddrizza le date invertite e fonde le pause che si toccano), `planDelPause(f, from)` (per primo mese), `planSetOver(f, ym, v)` (`v` null toglie, 0 salta, altrimenti importo). Tolgono da sole le voci più vecchie di 12 mesi.
8. Aiuti: `ymAdd(ym, n)`, `ymGap(a, b)`, `aMese(ym)` ("a mag-27" / "ad apr-27"), `starStart(f)` (= `plan.from`), `startMonths(f)`.
9. `refillNeeds(cfg, bal, date, got?, cometBal?)`: due parametri in più, facoltativi. `destMoves(..., srcId, got?)` e `percentMoves(..., srcId, got?)`: un parametro in più. `starCap(f, have, amount)` non guarda più la data di inizio.

## 3. Motore: `runEngine`

Campi nuovi del risultato:
1. `spentC`: `{ fundId: speso }` nel ciclo di ricarica, dall'ultima ricarica (compresa) alla prossima (esclusa). Vale per tutti i Fondi. `spentM` resta il mese di calendario (punto 13).
2. `cycle: { prev, next }`: le due date del ciclo.
3. `inBy`: `{ incomeId | "_": arrivato nel mese in corso }`.
4. `invested`: somma dei saldi dei Fondi fuori conto. `inFunds` e `netWorth` ora li escludono (quindi "in tutto" e il Punto non li contano). `bal[id]` di un Fondo fuori conto è il versato.

## 4. Storia (punto 20)

1. `logDiff(cfgPrima, cfgDopo)` -> righe nuove, ricavate dal confronto (Fondi, entrate, spese fisse, giorno di ricarica). Ignora `lastApplied`, `skipRefill`, icone, colori, preferenze.
2. `withLog(prima, dopo)` -> `dopo` con le righe aggiunte in `log`. `logAdd(cfg, righe)`, `logLine(kind, ref, text, at?)`.
3. `logFor(cfg, ref?)` -> righe dalla più recente; con `ref` solo quelle di un Fondo o di un'entrata (per la "Storia" nella scheda); senza, tutte (per il Cerca del Passato, filtro "Modifiche al Piano").
4. Nel componente: `setPlan(fn)` è `setCfg` più `withLog`. Lo usano tutte le azioni che cambiano il Piano: `addFund`, `editFund`, `togglePause`, `deleteFund`, `closeFund`, `setRule`, `setRefillDay`, `saveRule`, `addIncome`, `editIncome`, `removeIncome`, `addFixed`, `editFixed`, `removeFixed`, `allocate` (quando salva la rotta) e tutte le azioni nuove. **Chi aggiunge un'azione che cambia il Piano deve usare `setPlan`, non `setCfg`.** Avvio guidato e importazione scrivono una sola riga "note". Ciò che gira da solo e la sincronizzazione non scrivono righe.
5. Esempi di testo: "Spesa: da 300,00 al mese a 350,00 al mese", "Fondo creato: Auto, 150,00 al mese", "Stella creata: Mare, traguardo 1.500,00, 100,00 al mese", "Spesa: pausa da feb-27 ad apr-27, riparte a mag-27", "Spesa: salta mar-27", "Stipendio: stima da 2.000,00 a 2.100,00", "Stipendio: ora la registro io", "Giorno di ricarica: da giorno 1 a giorno 27", "Ricorrenza aggiunta: Bollo, 240,00 ogni 12 mesi", "Casa: ora è fuori conto", "Casa: vale 5.400,00".

## 5. Investimenti (punto 21)

1. `isOut(f)`.
2. `investSummary(cfg, E)` -> `{ rows: [{ f, paid, worth, at, gain, text }], paid, worth, gain, any, valued }`. `text` = "versato 5.000,00 - vale 5.400,00" oppure "versato 5.000,00". Nel totale `worth` chi non ha un valore conta per il versato.
3. Previsione: quello che riceve un Fondo fuori conto esce da "in tutto" (`net`) e si accumula in `perFund`.

## 6. Cometa (punti 22-25)

1. `cometOf(cfg)` -> il Fondo Cometa non chiuso, o null. `cometFund(o?)` -> un Fondo Cometa nuovo. `cometItem(fundId, { id?, name, amount, next, every, auto, until? }, today?)` -> una riga di `fixed`.
2. `cometDues(cfg, from, to)` -> scadenze fra due date comprese, in ordine: `[{ id, name, amount, date, auto }]` (solo voci attive).
3. **`cometQuota(cfg, bal, from, dues?)`** -> la quota mensile. Formula del punto 24: per ogni scadenza k da `from` in avanti (60 mesi, `COMET_LOOK`), (somma delle scadenze fino a k meno il saldo) diviso le ricariche che cadono fra la prima ricarica utile e k; vale il massimo, arrotondato per eccesso al centesimo, mai sotto zero. Una scadenza prima della prossima ricarica la paga il saldo. `from` = il giorno della ricarica, oppure domani per mostrare "la quota di adesso".
4. La quota non si scrive da nessuna parte: `applyRefills` la ricalcola a ogni ricarica sul saldo di quel giorno; pause ed eccezioni del calendario valgono anche per la Cometa.
5. `cometItems(cfg, today?)` -> voci per la scheda: `[{ r, id, name, amount, every, cadenza, auto, active, next, months, rate }]`, ordinate per prossima scadenza; `rate` = quota a regime (importo diviso periodo); `every` null se la riga non è "ogni N mesi".
6. `cometInfo(cfg, E, today?)` -> `{ f, bal, items, dues (12 mesi), next, quota, rate, year }` oppure null.
7. `cometRate(r)`, `refillOn(cfg, ym)` (data della ricarica del mese), `refillCount(cfg, a, b)` (ricariche fra due date comprese).
8. Previsione: `F.comet = { f, quota, dues }` o null; `F.monthly(cometa)` = quota di adesso; `F.months[m].add[id]` = quota ricalcolata sul saldo simulato; alla scadenza il saldo simulato scende, "in tutto" scende dell'importo, e se il saldo non basta copre la Riserva. `F.months[m].due[id]` = scadenze del mese (per segnare le celle). La Cometa non è in `F.stars`.

## 7. Entrate stimate ed effettive (punti 30-33)

1. `incAuto(l)`; `INCOME_DAYS = 5`.
2. `applyAutomatic`: le entrate automatiche nascono con `est`; quelle "La registro io" non nascono, avanza solo `lastApplied`.
3. **`incomeBox(cfg, txs, today?)`** -> dati del riquadro "Entrate del mese": `{ auto, manual, show }`. `auto`: `[{ tx, income, name, est, amount, date, left }]` = entrate automatiche arrivate negli ultimi 5 giorni, non confermate né corrette (`left` = giorni che restano). `manual`: `[{ income, name, est, got, left, p, done, txs, text }]` = entrate "La registro io" attive nel mese, `text` = "arrivati 400,00 di 1.500,00 stimati", `p` = barra fra 0 e 1. `show` falso = il riquadro non serve.
4. **`fixIncome(cfg, txs, txId, amount)`** -> `{ txs, tx, moves, was, est, diff, income }` oppure null. L'entrata prende l'importo vero (`ok: true`, `est` conservata), destinazioni e quote legate si rifanno sull'importo vero, la differenza resta in Riserva. La rotta è quella dell'entrata; se non ne ha, le parti date quella volta con "Dove va?" restano in proporzione.
5. `incomeMoves(cfg, work, tx, dest)` -> destinazioni e poi quote per un'entrata già messa in `work`. `linkedTo(t, txId)` -> vero per i movimenti nati da quell'entrata.
6. **`incomeNow(cfg, E.inBy)`** -> `{ by: { id: { est, got, val } }, est, got, extra, val }`: per il mese in corso `val` è il maggiore fra arrivato e stima per ogni voce, più le entrate non previste. `F.now` è questo oggetto; `F.months[0].inc` = `F.now.val`, `F.months[0].incBy[id]` = `val` della voce. I mesi dopo usano la stima. `F.income` (mese tipico) non cambia.
7. Un'entrata a mano collegata a una voce "La registro io" segue la rotta (`dest`) della voce, più le quote in percentuale.

## 8. Media del Passato (punto 26)

1. `AVG_OPTS = { w: [4, 8, 13, 26], m: [3, 6, 12, 24], y: [1, 2, 3, 5] }`.
2. **`avgPast(flows, gran, n, today?)`** -> `{ key: "avg", gran, inv, outv, n, asked, short, from, to, proj, label, test }` oppure null. Solo periodi completi, escluso quello in corso: settimane da lunedì a domenica, mesi, anni. Un periodo conta solo se è tutto dentro lo storico (quello del primo movimento conta se il movimento è nel suo primo giorno). `n` = periodi usati, `short` vero se sono meno di quelli chiesti. Per gli anni, senza un anno completo: `proj: true`, `label: "proiezione annua"`, valori = media mensile (fino a 12 mesi completi) per 12, `months` = mesi usati. null se non c'è nemmeno un periodo completo.
3. `avgOf` (la media di prima) non c'è più dal Lotto D: `PastView` usa `avgPast` (vedi sezione 14).

## 9. Mese per mese (sezione 7)

**`buildMonths(cfg, F, E, txs, { past = 12 }?)`** rende:
1. `cols`: `[{ ym, kind: "past" | "now" | "plan", label: "nov-26", sub: "effettivo" | "in corso" | "piano", m? }]`. I mesi passati sono solo quelli da cui ci sono movimenti (al massimo `past`). `now` = indice della colonna del mese in corso.
2. `groups`: `[{ key: "inc" | "funds" | "stars" | "invest", title: "Entrate" | "Ai Fondi" | "Alle Stelle" | "Investimenti", rows, tot }]`. "invest" c'è solo se esistono Fondi fuori conto. La Cometa è in "stars". `rows`: `[{ id, name, icon, color, f | income, live, cells }]`; righe extra: "Entrate extra" (`_`), "Dalla Riserva" (`_res`).
3. Cella: `{ v, plan, marks, note, due }`. Passato e in corso: `v` è l'effettivo (entrate: arrivato; Fondi: speso, con `put` = ricevuto; Stelle e Investimenti: messo da parte netto, con `spent` = speso). In corso: `plan` = pianificato; per le entrate anche `val` (maggiore fra arrivato e stima). Piano: `v` = quanto riceve.
4. `marks`: "pause", "from", "skip", "over", "done" (traguardo raggiunto, dal mese di arrivo in poi), "due" (scadenza di ricorrenza, con `due` = elenco e `note` = "Bollo 240,00"). `note` è un testo breve pronto. Etichette in `MONTH_MARKS`; `legend` = `[{ k, label }]` dei soli segni usati.
5. `tot` di ogni gruppo e `free` ("Restano liberi" = entrate meno assegnazioni): `[{ v, plan }]`; nel mese in corso `free.plan` usa `val` delle entrate. `res` e `net`: Riserva e "in tutto" a fine mese, una cifra per colonna.
6. `agenda` = `planAgendaAll(cfg)` per il riquadro "In programma". La Storia si legge da `logFor(cfg)`.
7. Una cella futura di Fondo o Stella si cambia con `act.setOver(id, ym, v)`.
8. `buildDistribution` (la tabella di prima) non c'è più dal Lotto E: `DistSheet` disegna `buildMonths` (vedi sezione 15).

Altri dati nuovi in `F`: `F.arrive` (`{ fundId: mese di arrivo }`), `F.months[m].st` (`{ fundId: stato del calendario }`, solo se non è "plain").

## 10. Azioni nuove (`act`)

1. `setPlanFrom(id, ym | null)`: mese di inizio.
2. `addPause(id, from, to | null)`, `removePause(id, from)`.
3. `setOver(id, ym, v)`: `v` null toglie, 0 salta, altrimenti importo di quel mese.
4. `setOut(id, vero | falso)`, `setWorth(id, v | null)`.
5. `addComet(patch?)` -> codice della Cometa (se c'è già rende quello). `addCometItem({ name, amount, next, every, auto })` -> codice della voce (crea la Cometa se manca). `editCometItem(id, { name?, amount?, every?, auto?, active?, next? })`. `removeCometItem(id)` (con annulla).
6. `incomeOk(txId)` ("Va bene così"). `incomeFix(txId, importo, aggiornaStima)` ("Correggi", con annulla; con `aggiornaStima` porta l'importo nella stima). `addIncasso(incomeId, importo, nota?, data?)` ("Aggiungi incasso").
7. `setUi(patch)`: preferenze di plancia e grafici. `toggleSection("plan" | "invest")` già esistente vale per le sezioni nuove.
8. Per il modo dell'entrata basta `editIncome(id, { auto: false })` o `addIncome({ ..., auto: false })`.

## 11. Migrazione e sincronizzazione (punti 57-58)

1. `normState`: aggiunge `log: []`, `ui`, `collapsed.plan` e `collapsed.invest`; passa ogni Fondo da `normFund` (che lo lascia identico se non ha `star.start` né `plan`). Entrate, spese fisse e movimenti non cambiano: i predefiniti si leggono (`incAuto`, `fundPlan`, `isOut`), non si scrivono.
2. `SYNC_LISTS` ha in più `["l", "log"]`: la Storia si unisce riga per riga; `mergeSync` la rimette in ordine di tempo e la taglia a 300. `SYNC_LOCAL` ha in più `"ui"`.
3. `plan`, `out`, `worth`, `kind`, `auto`, `every`, `est`, `ok` viaggiano dentro la loro voce (Fondo, entrata, spesa fissa, movimento): fra due dispositivi vince la modifica più recente della voce intera, come prima.

## 12. Cose da sapere per i lotti dell'interfaccia

1. **La Cometa oggi finisce fra i Fondi** nelle schermate esistenti (non ha `star`): il Lotto C deve metterla fra le Stelle con `isComet(f)` e mostrare `cometInfo`. Nessuna schermata permette ancora di crearla. La sua `rule.value` è 0: dove serve la quota usare `F.monthly(f)` o `cometInfo(...).quota`, non `f.rule.value`.
2. **I Fondi fuori conto oggi restano fra Fondi o Stelle**: vanno spostati nella sezione "Investimenti" (`isOut(f)`, `investSummary`). `E.inFunds` già non li conta.
3. `FundRow` usa ancora `E.spentM`: per il punto 13 passare `E.spentC` e il testo "speso X dalla ricarica".
4. `FundEditSheet` e l'avvio scrivono ancora `star.start: null`: innocuo.
5. La previsione parte dal mese prossimo e non conta ricariche ed entrate ancora attese nel mese in corso: era già così, non è cambiato.
6. Importazione da file, `sestante-converti.md`, dati di prova e Guida non conoscono ancora i campi nuovi (Lotto H). Un backup li conserva e li rilegge.

## 13. Interfaccia del Lotto C (Presente, Fondi, Stelle, entrate)

Componenti e fogli nuovi (tutti al livello del modulo; i fogli si aprono con `open({ type, ... })`):
1. **`OverSheet`** = `{ type: "over", id, ym }`: eccezione di un mese (salta, importo diverso, togli l'eccezione). Senza `ym` il mese si sceglie nel foglio. È il foglio da riusare nella nuova tabella Mese per mese (Lotto E): basta `open({ type: "over", id: fondo, ym })` dal tocco di una cella.
2. **`AgendaList`** `{ items, onRemove? }`: il riquadro "In programma" (voci di `planAgenda`). Si riusa per il riquadro a fianco della tabella (punto 40).
3. **`IncomeBox`**: riquadro "Entrate del mese" nel Presente (`.incsec`, `.incbox`, `.incard.auto`, `.incard.man`). **`IncomeFixSheet`** = `{ type: "incomeFix", txId }`; **`IncassoSheet`** = `{ type: "incasso", id: entrata }`.
4. **`StarNewSheet`** = `{ type: "starNew" }` (Stella o Cometa; si apre solo se la Cometa non c'è). **`CometItemSheet`** = `{ type: "cometItem", id? }` (voce nuova o in modifica).
5. `FundSheet` fa anche da scheda della Cometa (`.cometsum`, `.cvoci`) e dell'investimento (`.invcard`), con "In programma" (`.progr`) e "Storia" (`.storiabox`). `FundEditSheet` ha il calendario (`.calendario`: `aria-label` "Ricarica dal mese", "Pausa da", "Pausa a") e "Fuori conto" (`.outcard`); `draft.out` apre un investimento nuovo.
6. `FundRow` ha le varianti `comet` (dati di `cometInfo`, classe `.fund.cmt`, etichetta `.tag.comet`) e `invest` (riga di `investSummary`, classe `.fund.inv`, senza barra e senza + rapido); la pausa è `.fund .pz`.
7. Piano del mese: `.plancard.closed` / `.plancard.open`; il tocco chiama `act.toggleSection("plan")`, la freccia `.plancard .go` apre il Piano.
8. `swap(sh)` nel componente principale: sostituisce il foglio aperto senza allungare la pila (chiudendo si torna a quello di prima).
9. Aiuti: `meseLungo(ym)` ("dicembre"), `estNote(t)` (" - stimati X, arrivati Y" per un'entrata corretta), `COMET_EVERY`.
10. Altre classi nuove: `.note111` (riquadro di nota, anche `.ok` e `.bad`), `.trio3`, `.pillrow`, `.calrow`, `.agenda .ag`, `.storia .st`, `.inline .rt`, `.btn.txt`, `.inp.ro`, `.dt td.tap` / `.ex` / `.due`.
11. Dove stanno i tre tipi: Fondi = non Stella, non Cometa, non fuori conto; Stelle = Stella o Cometa, non fuori conto; Investimenti = `isOut`. Vale in `PresentView` e `PlanSheet`. In Mese per mese (dal Lotto E, `buildMonths`) la Cometa è nel blocco "Alle Stelle" e i fuori conto nel blocco "Investimenti".

## 14. Passato del Lotto D (punti 26-29)

1. **Media (punto 26)**: `avgOf` non c'è più, vale solo `avgPast`. In `PastView` la scelta è per unità (`AVG_START = { w: 13, m: 12, y: 3 }` all'apertura, `AVG_OPTS` per i tasti); riga del selettore `.avgsel`, etichetta `.tag.proj` ("proiezione annua"), nota `.avgshort` quando i periodi completi sono meno di quelli chiesti. Aiuti: `avgTitle(a)` ("Media mensile, ultimi 12 mesi", "Proiezione annua, media di 5 mesi per 12"), `avgSpan(g, n)`. Nel grafico la colonna ferma è `g.avgcol` e scrive "proiez. annua" quando serve.
2. **Cerca (punto 27)**: funzione pura **`searchPast(cfg, txs, { q, type, voce, test | from, to, asc })`** -> `{ rows, n, inv, outv, saldo, logs, words }`. `type`: "all" (movimenti e Storia), "in", "out", "log" (solo la Storia: `cfg.log`); elenco dei tipi in `SEARCH_TYPES`. `voce`: codice di un Fondo o di un'entrata, `RES_KEY` per "Dalla Riserva", "_" per "Entrate extra"; per la Storia vale `ref`. Periodo: `test(data)` (quello delle colonne del grafico) oppure `from` e `to`. Testo: ogni parola deve stare nella nota o nel nome del Fondo o dell'entrata (senza badare a maiuscole e accenti), oppure essere l'importo ("25" trova 25,00 e 25,50 ma non 125,00; "25,5" trova 25,50; "1.200" o "1200" trova 1.200,00). Righe: `{ k: "tx", id, date, kind, amount, name, sub, f, l, t }` oppure `{ k: "log", id, date, text, ref, f, l, x }`, dalla più recente (`asc` per il contrario); ricariche e spostamenti non si cercano. `n`, `inv`, `outv`, `saldo` contano solo i movimenti; `logs` le righe di Storia. `searchVoci(cfg)` -> `{ funds: [[id, nome]], incomes: [[id, nome]] }` per il menu.
3. **`SearchSheet`** = `open({ type: "search", test, long })` (lente `.icobtn[aria-label="Cerca nei movimenti"]`, accanto all'export): campo `.cercain`, periodo (`Seg`: quello scelto nel grafico / "Tutto lo storico"), tipo `.cercatipo`, voce `select[aria-label="Voce"]`, conti in testa `.cercatot`, risultati `.cercaris` (le righe di Storia sono `.inline.logrow`). Senza `test` cerca su tutto e non mostra il periodo: la plancia può aprirlo così. Quello che si è scritto resta in `SEARCH_MEM` finché non si chiude il foglio (si ritrova tornando da un movimento).
4. **Istogramma (punti 28-29)**: `PastChart` ha due prop in più, `h` (0, 1, 2 -> `HIST_H = [132, 184, 256]` px) e `onH(i)`; `PastView` riceve `act` e salva con `act.setUi({ histH })`. La maniglia è `.hgrip` (`role="slider"`, puntatore con cattura, frecce e Invio da tastiera; un tocco senza trascinare passa all'altezza successiva); senza `onH` non compare. Mentre si trascina `.pchart` ha la classe `drag`. Il massimo dell'asse si calcola sulle colonne che si vedono (più la media) a ogni scorrimento: `.pchart[data-hi]` porta il massimo corrente, `data-h` l'altezza. Le colonne sono `rect.hbar` (non `.bar`, che nell'app è già la barra dei Fondi).

## 15. Mese per mese del Lotto E (punti 35-40)

1. **`MonthsPanel`** `{ cfg, F, E, txs, act, open, onClose?, full? }`: la tabella, senza cornice. Disegna `buildMonths(cfg, F, E, txs)` (12 mesi passati al massimo, il mese in corso, i mesi dell'orizzonte). Con **`full`** prende tutta la larghezza del contenitore e mette a fianco il riquadro "In programma" e Storia (`.mpm.full`, griglia `1fr 272px`); senza, è la versione da telefono (niente riquadro a fianco). Il contenitore deve essere un flex in colonna con altezza definita (`.mpm` ha `flex:1; min-height:0`). **Per la plancia (Lotto G) basta `<MonthsPanel full cfg F E txs act open={push} onClose={...} />`** dentro un contenitore alto quanto serve; senza `onClose` la X non compare.
2. **`DistSheet`** = `open({ type: "dist" })`, ora riceve anche `act`: sotto 1.100 px è un foglio dal basso alto il 96% (`.ovl.mpmovl > .sheet.mpmsheet`); da 1.100 px (`useMedia(MPM_WIDE)`) l'overlay è `position:fixed` su tutto lo schermo (`.mpmovl.wide`, esce dalla cornice da telefono) e passa `full`. Si chiude dalla X (`.mpan .mhd button[aria-label="Chiudi"]`) o toccando fuori.
3. **Scorrimento**: `.mwrap` scorre in tutte e due le direzioni; prima colonna (`th:first-child`, larghezza `--c0`: 118 px, 136 fra 600 e 1.099, 170 con `full`) e riga dei mesi (`tr.mh`) ferme con `position:sticky`. All'apertura è centrata sul mese in corso (`th.now` a metà dello spazio dopo la prima colonna). Nell'angolo il tasto `.prec`: "mesi prima" (scorre verso il passato) oppure, lontano dal mese in corso, "al mese in corso". La posizione resta in `MPM_MEM` finché il foglio non si chiude: tornando dal foglio di una cella la tabella è dov'era.
4. **Struttura della tabella** `table.mt`: `thead > tr.mh` (`th.c0`, poi `th.past | th.now | th.plan` con "nov-26" e sotto `small` "effettivo" / "in corso" / "piano"); un `tbody.g.g-inc | .g-funds | .g-stars | .g-invest` per blocco con `tr.gap`, `tr.grp` (il totale in testa; il `button` nel `th` apre e chiude, `aria-expanded`) e le righe `tr.it` (`th .nm` = nome; `.last` l'ultima; `.off` una voce chiusa che ha solo storia); in fondo `tbody.fin` con `tr.tot.dl` ("Restano liberi", bordo verde su fondo chiaro) e `tr.tot.rs` ("Riserva a fine mese", fascia scura; nel tema notte, finché esiste, è chiara su scuro). Celle `td.past`, `td.now` (`b` effettivo, `small` "di pianificato"), `td.plan`. Componenti: `MonthCell`, `MonthTot`, `MonthMark`.
5. **Blocchi richiudibili**: preferenza del dispositivo in `cfg.collapsed.mInc | mFunds | mStars | mInvest` (`MONTH_GROUP_KEY`), con `act.toggleSection(chiave)`; chiuso = `tbody.g.shut`, resta la riga di totale con il numero di voci.
6. **Celle segnate**: classe `m-pause | m-skip | m-over | m-from | m-done | m-due` sul `td` (la prima fra quelle presenti, nell'ordine di `MARK_ORDER`) e dentro l'icona `.mk.mk-<segno>`; pausa e salto scrivono "pausa" / "salta" al posto della cifra; `title` = `cell.note`. Legenda in basso `.mlg`, con i soli segni usati (`D.legend`).
7. **Tocco**: le celle future (`td.plan.tap`, `role="button"`, anche da tastiera) delle righe vive di Fondi, Stelle (Cometa compresa) e Investimenti aprono `open({ type: "over", id, ym })`. Passato, mese in corso, entrate e totali non si toccano.
8. **Testata** `.mhd`: titolo, orizzonte `Piano per 6 / 12 / 24 mesi` (`.mhz`, `act.setHorizon`), nuvoletta, export CSV (stesso nome di file di prima; colonne: Sezione, Voce, un mese per colonna, due per il mese in corso; in più le righe "Restano liberi", "Riserva" e "In tutto", che a schermo non c'è più), X.
9. **Riquadro a fianco** `.mside` (solo con `full`): per ogni Fondo di `D.agenda` (`planAgendaAll`) un `.ev` con il nome (`.evn`, apre la scheda del Fondo) e `AgendaList` con il tasto per togliere la voce; poi gli `.ev.due` con scadenze della Cometa e traguardi che cadono nei mesi del Piano (`monthEvents(D)`); poi "Storia" (`logFor(cfg)`, 12 righe e "Visualizza altre"), righe `.ev.st` "30 dic - testo".
10. `useMedia(query)`: vero se lo schermo risponde alla regola, si aggiorna da solo. `mEur(v)`: cifra con due decimali o "-" se zero.
11. Tolti: `buildDistribution`, `PAST_N`, `NowCell`, `cellNum`, le classi `.dt`, `.dwrap`, `.dkey`. Restano `monthEnd` e `DASH`.

## 16. Identità "cielo e carta" del Lotto F (punti 41-48, 49 sotto 1.100 px, 74)

1. **Niente cornice**: `.shell` e `.app` prendono tutto lo schermo. Su `.app` ci sono `--col: 560px` (larghezza massima della colonna) e `--gut` (il margine ai lati della colonna: vale solo per i figli diretti di `.app`, cioè `.topbar`, `.bnav` e le tre parti di `.ob`). I fogli stanno nella colonna con `max-width: var(--col)` (`.ovl` è centrato); `.mpmsheet` arriva a 980 px sotto 1.100 e a tutto schermo da 1.100 (`.mpmovl.wide`, come prima). Per la plancia basterà cambiare `--col` o non usare `Paper`.
2. **Il tema `.night` non c'è più** (né la classe né le regole). La barra in alto è sempre blu (`.topbar`, le classi `t-past | t-present | t-future` restano ma non cambiano più l'aspetto).
3. **`SkyBand`** `{ cls?, children }`: la fascia blu (`.sky` + `NightSky` + `.skybody`). Va da bordo a bordo; `.skybody` sta nella colonna. Dentro `.sky` i colori di servizio (`--ink`, `--ink-2`, `--ink-3`, `--line`, `--line-2`, `--card`, `--card-2`, `--act`, `--pos`, `--neg`) sono ridefiniti chiari su scuro: grafici, `Seg`, `Pills`, `.inp`, `.icobtn`, `Hint dark` messi lì dentro si adattano da soli. La curva è quella di oggi (`border-radius` di `.sky`): per quella larga del punto 46 basta una classe in più passata con `cls`. `.sky.grip` (Passato con la maniglia) ha meno spazio sotto.
4. **`Paper`** `{ children }`: la carta nella colonna (`.paper`).
5. **Le tre schermate sono fatte di pezzi separati**, riusabili come riquadri:
   - Presente: `PresentHero({ cfg, E, lastPoint, act, open })` (Riserva, nei Fondi, in tutto, Fai il Punto) e `PresentBody({ cfg, E, F, txs, freq, lastRefill, act, open })` (Piano del mese, avvisi, Entrate del mese, Fondi, Stelle, Investimenti). Il Piano ha `margin-top: -18px` per salire sulla fascia: in un riquadro va azzerato.
   - Passato: `const P = usePast(cfg, txs)` tiene scelte e conti (`gran`, `sel`, `avgN`, `from`, `to`, `view`, `cols`, `avg`, `cur`, `cats`, `chrono`, `title`, `long` e i rispettivi `set...`); `PastHero({ P, cfg, act, open, chartH? })` (periodo scelto `.per`, saldo `.big`, entrate e uscite `.sub`, `.granseg`, `.avgsel` o `.perdates`, grafico in `.skychart`) e `PastBody({ P, cfg, open })` (riga `.pasttools` con `.cercabtn` e Per voce / Elenco, poi le voci o l'elenco). Lo stesso `P` va dato a tutti e due.
   - Futuro: `const V = useFuture(E, F)` (`mode`, `sel`, `points`, `now`, `end`, `delta`); `FutureHero({ V, cfg, F, act, chartH? })` (etichetta `.per`, cifra `.big.ot`, `.sub` "oggi / cresce di", `.ctrls`, grafico) e `FutureBody({ V, cfg, E, F, open })` (verdetto, Mese per mese, Stelle).
   - `PastView`, `PresentView`, `FutureView` sono solo `SkyBand` + `Paper` con i pezzi dentro.
6. **Grafici a misura del contenitore**: `useWidth()` -> `[ref, larghezza]` (ResizeObserver). `RouteChart({ points, stars, sel, onSel, width?, height = 150 })` e `PeriodBars({ inv, outv, width?, height = 170 })` disegnano alla larghezza del contenitore (`.rchart`) o a `width`; `PastChart` ha in più `height` (px: vince sulle tre altezze; se c'è, a `onH` non va passato nulla e la maniglia non compare) e allarga le colonne (fino a 2,2 volte) quando non riempiono lo spazio. Tutti hanno linee di riferimento e valori sull'asse (`text.ax`, formato `axK`: "500", "2k", "2,5k"). Nel Futuro i mesi sono in piano, uno ogni 2, 3 o 6 (`ROUTE_TICK`), formato "dic 26". Le colonne dell'istogramma hanno il fondo `rect.colbg` (`.on` quella scelta, `.avg` la media).
7. **`NightSky`**: un solo `canvas.starsbg` dentro la fascia, un solo `requestAnimationFrame` (circa 20 disegni al secondo). Stelle che respirano, quattro costellazioni a linee da 0,7 px che si tracciano, restano e svaniscono a turno (`SKY_CYCLE` 28 s, sfalsate di `SKY_STEP` 7 s), una stella cadente ogni tanto. Si ferma (`cancelAnimationFrame`) con `prefers-reduced-motion` (disegno fermo), con `visibilitychange` quando l'app non è in primo piano e quando la fascia esce dalla vista (IntersectionObserver sul contenitore che scorre). `canvas.dataset.run` vale "1" se gira, "0" se è fermo. Su fasce larghe le costellazioni stanno ai lati della colonna. Il tempo è quello della pagina: cambiando schermata il cielo continua. `SkyDots` non c'è più.
8. **Pulsanti (punto 47)**: `.btn` ottone (principale), `.btn.ghost` e `.btn.line` solo bordo, `.btn.danger` ora solo bordo rosso, `.chip.on` e `.hintb.on` in ottone tenue con bordo (prima pieni scuri). Resta scuro solo il tempo acceso nella barra in basso (`.nb.on`), come nei mock.
9. **Splash**: da 600 px di larghezza la scena sta in altezza (`meet`) e continua ai lati (cielo oltre il riquadro, orizzonte disegnato come disco intero); sul telefono è quella di prima.
10. **Testi cambiati di proposito**: "Cronologico" è diventato "Elenco"; la lente del Cerca è diventata il campo "Cerca nota, voce, importo" sulla carta (`.paper .cercabtn[aria-label="Cerca nei movimenti"]`), l'export resta un'icona nella fascia; il riquadro con Entrate, Uscite e Saldo del periodo è diventato la testa della fascia; la legenda Entrate / Uscite sono i due quadratini in `.sky .sub`.
