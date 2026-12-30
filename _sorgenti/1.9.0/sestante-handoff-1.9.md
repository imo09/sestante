# sestante - handoff 1.9.0

Passaggio di consegne dopo la 1.9. Per il funzionamento generale vale `sestante-recap-1.6.md`, con le novità della 1.7 (handoff 1.7, sezione 3), della 1.8 (handoff 1.8, sezione 3) e della 1.9 (sezione 3 qui sotto).

---

## 1. Stato attuale

1. **Versione**: sestante 1.9.0 (build 1), 22 ottobre 2026.
2. **Pubblicazione**: commit "V1.9" su `main` di `imo09/sestante` (GitHub Pages, `sestante.nautargo.com`) e sul ramo `claude/markdown-file-updates-he28en`.
3. **Prove superate**: 90 controlli sul motore e 105 sulle schermate. In Chromium, a 360 x 640 e 390 x 844, le prove di 1.8 e 1.9: Sicurezza con PIN, password e impronta simulata da un autenticatore virtuale con PRF. Nessun errore in console.

## 2. File per ripartire

4. **`sestante-sorgenti-1.9.zip`**: `sestante.jsx`, `sestante-converti.md`, build (`pkg/`), test (`test/`, con `shoot18.py` e `shoot19.py`), `rep.py`, `LEGGIMI-sorgenti.md`.
5. **`sestante-1.9-sito.zip`**: il sito pronto.

## 3. Cosa è cambiato nella 1.9

6. **Sicurezza**: nelle Impostazioni, PIN di 6 cifre o password, più impronta o volto se il telefono lo permette. I dati sul telefono sono cifrati (AES-GCM). La chiave dei dati è custodita dal PIN (PBKDF2, 310.000 passaggi) e dall'impronta (passkey con PRF). Ogni modifica chiede prima il PIN di adesso. L'app si richiude dopo Subito, 1 minuto o 5 minuti fuori. Dopo 5 tentativi sbagliati si aspettano 30 secondi. Con "PIN dimenticato" resta solo "Azzera tutto". I backup scaricati non sono cifrati.
7. **Sincronizzazione, predisposta**: ogni movimento, Fondo, Entrata, Spesa fissa e conto ha la data della sua ultima modifica, e ogni eliminazione lascia un segno. Le date si scrivono da sole a ogni salvataggio. L'unione per codice è pronta e provata. Il collegamento a Dropbox è scritto (OAuth con PKCE, file `App/sestante/sestante-sync.json`) ma resta "in arrivo" finché manca la chiave dell'app.
8. **Destinazione delle entrate**: ogni entrata stimata può avere "Quando arriva, va a" (percentuali verso Fondi e Stelle); le quote % si calcolano sul resto. Il Futuro e il Mese per mese ne tengono conto.
9. **Entrate una tantum**: nel +, "Va in": Riserva oppure subito una busta.
10. **Dove va?**: un'entrata di picco senza destinazione (mesi scelti, o più di 1,5 volte il mese tipico) all'arrivo apre il foglio per assegnarla. "Fai così ogni volta" salva la destinazione. Si apre anche dal dettaglio di ogni entrata.
11. **Eliminare un'entrata** toglie anche le destinazioni e le quote che aveva mosso.
12. **Futuro**: il verdetto si apre verso il basso con i dettagli Stella per Stella e il consiglio sulla Riserva, quando a fine orizzonte supera un mese di entrate. "Mese per mese" è un pulsante lungo a parte.
13. **Fondo e Stella**: i comandi stanno sopra i movimenti. Si vedono gli ultimi tre, con l'anno, e "Visualizza altri" ne aggiunge 10 per volta.
14. **Barre**: si riempiono da sinistra verso destra, con una punta che indica il verso. Per un Fondo mostrano lo speso del mese, per una Stella quanto è stato messo da parte.
15. **Presente**: il tocco sull'icona di un Fondo o di una Stella apre il + già su quella busta (si riconosce dal piccolo + sull'icona).
16. **Note**: mentre scrivi, una tendina piccola sopra il campo suggerisce le note già usate, prima quelle con un importo vicino.
17. **Passato**: scelta "Per voce | Cronologico" e un pulsante di export in alto.
18. **Esporta**: un foglio unico, dal Passato e dalle Impostazioni, che sceglie fra tutto, solo entrate o solo uscite, per tutto il periodo o da un giorno a un altro.
19. **Piano**: cifre in alto allineate; il giorno della ricarica non esce più dal riquadro.
20. **Cifre**: sempre raggruppate a tre ("2.310,00").
21. **Avvio da file**: nel Punto finale si sceglie il riempimento: Intero, In proporzione, Salta la prossima o Non adesso. Per un backup di sestante la proposta di partenza è "Non adesso".
22. **Dati di prova**: terza scelta al bivio iniziale, con un profilo generato al momento.
    - 2.000,00 al mese e tredicesima a dicembre, di cui il 70% va alle Stelle;
    - sei Fondi, tre Stelle, sei spese fisse, 14 mesi di storico;
    - in alto la fascia "Dati di prova"; "Esci" azzera tutto.
23. **Tolto**: "Rifai l'avvio guidato".
24. **Corretto**: un'entrata fermata non conta più nel Piano e nel Futuro.

## 4. Scelte fatte durante il lavoro (da confermare)

25. **Picco**: un'entrata è di picco se cade solo in alcuni mesi oppure supera di 1,5 volte il mese tipico.
26. **Quote %**: si calcolano sulla parte che resta in Riserva dopo le destinazioni.
27. **"Non adesso"**: c'è solo nell'avvio da file, non nell'avvio guidato (il punto 42 è rimasto senza risposta).
28. **Impostazioni locali**: occhio, spiegazioni, sezioni chiuse e promemoria del backup restano del dispositivo e non si sincronizzano.
29. **Azzera tutto**: con la Sicurezza attiva cancella i dati ma lascia attivo il PIN.

## 5. Prossimi passi

30. **Dropbox**: crea l'app nel Dropbox App Console (accesso "App folder", permessi `files.content.read` e `files.content.write`, Redirect URI `https://sestante.nautargo.com/`) e passami l'App key. Prima di attivarla aggiungo la cifratura del file su Dropbox quando la Sicurezza è attiva.
31. **Rimandati dalla 1.7**: inglese, Svuota verso un'altra busta, "Spese fisse" o "Spese ricorrenti", pianificato del primo mese, accessibilità, monetizzazione, app native.
32. **Recap**: aggiornare `sestante-recap` alla versione corrente.
