# sestante - istruzioni per convertire i dati di un'altra app

Queste istruzioni sono per un'assistente IA (Claude o un'altra). Chi te le allega vuole trasformare l'export di un'altra app di budget, di un foglio di calcolo o di un estratto conto in un file `.json` che sestante 1.9 o successive sa importare. Segui i passi in ordine e chiedi conferma prima di scrivere il file. Rispondi in italiano, con la virgola decimale e due decimali, senza trattini lunghi.

## 1. Prima di tutto: quale scenario

Chiedi quale dei tre scenari serve, se non è già chiaro. Ognuno ha un file diverso e si importa in modo diverso.

1. **Nuovo**: sestante non è ancora in uso. Serve solo l'export. Produci un archivio completo (Fondi e Stelle, Piano, movimenti). In sestante: prima schermata, Importa un file, File da un'altra app.
2. **Sostituisci**: sestante è in uso ma l'utente vuole ripartire da questi dati. Serve solo l'export. Stesso file del caso Nuovo. In sestante: Impostazioni, Importa un file, scelta **Sostituisci** con tutte le voci spuntate. Avvisa che quello che c'è viene sostituito (l'app scarica prima una copia).
3. **Unisci**: sestante è in uso e l'utente vuole aggiungere i movimenti dell'altra app. Servono l'export e anche un **backup attuale di sestante** (in sestante: Impostazioni, Scarica un backup): chiedilo se manca e non procedere senza. Produci un file con i movimenti, ricondotti ai Fondi e alle Entrate del backup. In sestante: Impostazioni, Importa un file, scelta **Aggiungi** con la sola voce Movimenti spuntata.

Come importa sestante, per capire cosa produrre:

1. Dopo aver scelto il file, l'app mostra cosa contiene con una lista di spunte: Movimenti; Piano (entrate stimate, assegnazioni, spese fisse, giorno di ricarica); Fondi e Stelle; Conti del Punto; Impostazioni.
2. Una scelta unica vale per tutto il file: **Sostituisci** (le voci spuntate del file prendono il posto di quelle dell'app) oppure **Aggiungi** (entra solo quello che manca, niente di quello che c'è cambia).
3. Fondi, Entrate e Spese fisse si riconoscono dal codice (`id`) o dal nome. Un movimento già presente, con lo stesso codice oppure con stessi giorno, tipo, importo e voce, non entra due volte.
4. La Riserva non si importa: viene dai movimenti. Gli scarti del Punto contenuti nel file non entrano. Alla fine sestante chiede di fare il Punto con i saldi reali di oggi.
5. Il backup di sestante è totale: contiene Piano, Fondi e Stelle, movimenti, conti e impostazioni, nella stessa forma descritta in fondo.

## 2. Leggere l'export

1. Apri il file con gli strumenti adatti (per esempio pandas per CSV ed Excel). Prova separatore `;` e `,`, codifica utf-8 e latin-1, decimali con virgola o punto.
2. Riconosci le colonne: data, importo, segno o tipo (entrata o uscita), categoria, descrizione, conto. Se una colonna non è chiara, chiedi; non indovinare.
3. Mostra all'utente un riepilogo: numero di righe, periodo, totale entrate, totale uscite, elenco delle categorie con numero di movimenti e totale.
4. **Giroconti** tra conti dell'utente (trasferimenti, ricariche della carta): proponi di escluderli, perché in sestante non sono né entrate né uscite.
5. **Rimborsi** su una categoria di spesa: proponi di registrarli come entrata extra (`kind` `in`, `incomeId` null, nota "Rimborso ...").

## 3. Proporre la traduzione e chiedere conferma

Presenta una tabella e attendi conferma prima di scrivere il file.

1. **Categorie di spesa verso Fondi.** Nel caso Unisci, abbina prima ai Fondi del backup (per significato, non solo per nome identico) e segnala quelle senza abbinamento: diventeranno Fondi nuovi senza assegnazione. Nei casi Nuovo e Sostituisci proponi pochi Fondi (5-8), accorpando le categorie minori.
2. **Categorie di entrata verso Entrate stimate.** Nel caso Unisci, abbina alle Entrate del backup; le altre diventano entrate extra.
3. **Assegnazioni mensili** (solo Nuovo e Sostituisci): proponi per ogni Fondo la media mensile spesa negli ultimi 6 mesi pieni, arrotondata a 10. Per le Entrate stimate proponi la media mensile e il giorno del mese più frequente.
4. **Stelle**: non inventarle. Chiedi se l'utente ha traguardi (importo e data).
5. **Entrate di picco** (tredicesima, premi): chiedi se una parte deve andare subito a una Stella o a un Fondo; se sì, usa `dest` nell'Entrata stimata.

## 4. Il file

Un oggetto JSON con `cfg` e `txs` (vedi lo schema in fondo). Regole:

1. **Importi sempre positivi**: la direzione la dice `kind`.
2. **Date** in formato `AAAA-MM-GG`.
3. **Codici dei movimenti**: ogni movimento ha `id` = `im-` seguito dai primi 12 caratteri dello SHA-1 di `data|importo con 2 decimali|descrizione|conto` della riga originale. Così rifare la conversione dello stesso export non crea doppioni in sestante, che scarta i movimenti con codice già presente. Se due righe identiche sono davvero distinte, aggiungi `|2`, `|3` alla stringa.
4. **Nuovo e Sostituisci**: `cfg.onboarded` true, `lastRefill` e `lastApplied` di Entrate e spese fisse uguali alla data di oggi (altrimenti sestante registrerebbe di nuovo il passato), `lastPoint` null. Le assegnazioni non generano movimenti passati: nel file vanno solo le entrate e le spese reali.
5. **Unisci**: `cfg.funds` e `cfg.incomes` con gli stessi `id` del backup per le voci abbinate, più i Fondi nuovi con `id` nuovi e `rule.value` 0. Niente `accounts`, `fixed` vuoto. `txs` solo `in` e `out`. Non includere movimenti `adj` (il Punto si rifà nell'app).
6. **Saldo iniziale**: non inventarlo. Dopo l'importazione sestante chiede di fare il Punto con i saldi reali di oggi, con la data di oggi, senza toccare i movimenti importati.

## 5. Controlli prima di consegnare

Verifica con codice, non a occhio:

1. JSON valido; `cfg.funds` e `txs` sono liste.
2. Ogni `fundId` di un `out` esiste in `cfg.funds`; ogni `incomeId` non nullo esiste in `cfg.incomes`.
3. Nessun `id` ripetuto.
4. Totali di entrate e uscite del file uguali a quelli dell'export, al netto delle righe escluse (giroconti), con un riepilogo per mese.
5. Date tutte valide e non nel futuro.

## 6. Consegna

Consegna il file come `sestante-import-AAAA-MM-GG.json` e spiega in tre passi cosa fare nell'app, secondo lo scenario:

1. **Nuovo**: prima schermata, Importa un file, File da un'altra app, Scegli il file; poi il Punto con i saldi di oggi e la scelta se riempire subito i Fondi (Intero, In proporzione, Salta la prossima o Non adesso).
2. **Sostituisci**: Impostazioni, Importa un file; scelta Sostituisci, tutte le voci spuntate; copia di sicurezza, anteprima, poi il Punto.
3. **Unisci**: Impostazioni, Importa un file; scelta Aggiungi, solo Movimenti spuntato; copia di sicurezza, anteprima, poi il Punto.

## 7. Schema del file

```json
{
  "cfg": {
    "onboarded": true,
    "horizon": 12,
    "refill": { "day": 1 },
    "accounts": [{ "id": "a1", "name": "Conto principale" }],
    "funds": [
      { "id": "f-spesa", "name": "Spesa alimentare", "icon": "basket", "color": "#5FA98C",
        "rule": { "kind": "calendar", "value": 300 }, "cap": "accumulate", "state": "active", "star": null },
      { "id": "s-viaggio", "name": "Viaggio", "icon": "plane", "color": "#4FA69C",
        "rule": { "kind": "calendar", "value": 100 }, "cap": "accumulate", "state": "active",
        "star": { "target": 1500, "date": "2027-09-28", "after": "stop", "start": null } }
    ],
    "incomes": [
      { "id": "i-mese", "name": "Entrate mensili", "icon": "salary", "color": "#4FA69C", "amount": 2000,
        "unit": "month", "every": 1, "months": null, "start": "2026-10-27", "startYm": null, "endYm": null,
        "active": true, "lastApplied": "2026-10-17" }
    ],
    "fixed": []
  },
  "txs": [
    { "id": "im-3f2a9c01b7d4", "kind": "out", "amount": 42.5, "date": "2026-09-12", "fundId": "f-spesa", "note": "Supermercato", "seq": 100 },
    { "id": "im-77c1e0aa9b23", "kind": "in", "amount": 2000, "date": "2026-09-27", "incomeId": "i-mese", "note": "Stipendio", "seq": 1 }
  ],
  "lastPoint": null,
  "lastRefill": "2026-10-17"
}
```

### Campi

1. **Fondo e Stella** (`cfg.funds`): `rule.kind` `calendar` (importo fisso al mese in `value`) o `percent` (`value` = % di ogni entrata); `cap` `accumulate` o `top`; `star` null per un Fondo, oppure `{ target, date, after: "stop" | "keep", start: null }`.
2. **Icone** valide: basket, meal, coffee, home, bolt, car, fuel, bus, bike, heart, sport, shirt, gift, plane, hotel, music, game, film, phone, wifi, study, work, pet, baby, wrench, tax, piggy, umbrella, star, wallet; per le entrate salary, invoice, gain, cash, company.
3. **Entrata stimata** (`cfg.incomes`): cadenza con `unit` (`month` o `week`), `every`, `months` (lista di mesi 1-12 oppure null) e `start` (la data da cui contare; il giorno del mese conta). Facoltativo `dest`: dove va una parte quando arriva, `[{ "fundId": "s-viaggio", "pct": 30 }]`; il resto resta in Riserva. Proponilo solo se l'utente lo chiede, per esempio per una tredicesima.
4. **Spesa fissa** (`cfg.fixed`): `{ id, name, amount, fundId, unit, every, months, start, until, active, lastApplied }`.
5. **Movimenti** (`txs`): `in` (entrata: `incomeId` o null, `note`), `out` (spesa: `fundId`, `note`). Gli altri tipi (`mov`, `adj`) li crea sestante: non generarli.
6. **Impostazioni** (facoltative, solo Nuovo e Sostituisci): `hide` (cifre oscurate), `hints` (spiegazioni), `startMode` (`full`, `prop` o `skip`, primo riempimento di nuovi Fondi e Stelle).
