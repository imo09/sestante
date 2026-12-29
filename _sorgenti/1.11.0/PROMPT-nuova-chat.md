# Prompt per la nuova conversazione

Lavoriamo alla versione 1.11.0 di sestante (repo `imo09/sestante`, sito `sestante.nautargo.com`).

1. **Materiale**: tutto quello che serve è nella cartella `_sorgenti/` del ramo `claude/jolly-faraday-j4q2jm` e, identico, nel pacchetto allegato. Se nella copia di lavoro la cartella `_sorgenti/1.11.0/` non c'è, recupera quel ramo (`git fetch origin claude/jolly-faraday-j4q2jm`) oppure usa il pacchetto.
2. **Da leggere per primo**: `_sorgenti/1.11.0/PIANO-1.11.0.md`. Contiene tutte le modifiche decise, numerate, con i riferimenti alle righe dei sorgenti, l'ordine dei lotti e le poche scelte ancora da confermare. Le schermate di riferimento sono in `_sorgenti/1.11.0/mock/`: guardale prima di toccare l'interfaccia.
3. **Sorgenti**: `_sorgenti/1.9.0/` (istruzioni in `LEGGIMI-sorgenti.md`). La 1.10.0 esiste solo come compilato più lo script `_sorgenti/sync-1.10.0.mjs`: il primo lavoro è riportare quelle modifiche nei sorgenti (Lotto 0 del piano).
4. **Come procedere**: un lotto alla volta, nell'ordine del piano. A ogni lotto: modifiche, prove del motore e delle schermate, prova nel browser alle misure indicate, poi un riepilogo breve di cosa è cambiato e cosa resta. Non pubblicare su `main` senza che te lo chieda.
5. **Scelte da confermare** (sezione 13 del piano): chiedimele prima di arrivare al lotto che le riguarda, tutte insieme.
6. **Regole**: testi dell'app in italiano, cifre con due decimali e virgola, niente lineetta lunga né punto mediano, "nautargo" sempre minuscolo. Nessun dato personale nei file: gli esempi usano solo i dati di prova.
7. **Risultato atteso**: `sestante-1.11.0.js`, `index.html` e `sw.js` aggiornati nella radice, sorgenti 1.11.0 in `_sorgenti/1.11.0/`, e un passaggio di consegne come quello della 1.9 (`sestante-handoff-1.9.md`).

Comincia dal Lotto 0 e dimmi cosa trovi.
