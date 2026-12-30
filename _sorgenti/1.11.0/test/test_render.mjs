import fs from "fs";
import { JSDOM } from "jsdom";
const JS = fs.readdirSync("pkg/dist").find((f) => /^sestante-.*\.js$/.test(f));
const code = fs.readFileSync("pkg/dist/" + JS, "utf8");
const state = fs.readFileSync("state.json", "utf8");
let ok = 0, ko = 0;
const t = (n, c, info) => { if (c) ok++; else { ko++; console.log("  FALLITO:", n, info ?? ""); } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function boot(pre, mm) {
  const dom = new JSDOM(`<!doctype html><html><head><meta name="theme-color" content="#0B1822"></head><body><div id="root"></div></body></html>`,
    { runScripts: "dangerously", pretendToBeVisual: true, url: "https://sestante.test/" });
  const w = dom.window;
  if (pre) w.localStorage.setItem("sestante-v15", pre);
  w.URL.createObjectURL = () => "blob:x"; w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.matchMedia = mm || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  const s = w.document.createElement("script"); s.textContent = code; w.document.body.appendChild(s);
  return w;
}
const $ = (w, q) => w.document.querySelector(q), $$ = (w, q) => [...w.document.querySelectorAll(q)];
const click = async (el, ms = 60) => { if (typeof el.click === "function") el.click(); else el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent("click", { bubbles: true })); await wait(ms); };
const byText = (w, sel, txt) => $$(w, sel).find((e) => e.textContent.includes(txt));
const pdown = (w, el) => el.dispatchEvent(new w.Event("pointerdown", { bubbles: true }));

/* ---------- utente con dati ---------- */
{ const w = boot(state); await wait(300);
  t("splash della v14: scritta, invito e firma", !!$(w, ".splash") && $(w, ".sp-tap").textContent === "tocca per continuare" && !!$(w, ".sp-by") && $$(w, ".sp-fld circle").length === 18);
  await click($(w, ".splash"), 600);
  t("splash chiuso", !$(w, ".splash"));
  t("barra superiore fissa sul Presente, con la fascia blu e il cielo", $(w, ".topbar")?.className === "topbar" && byText(w, ".nb.on", "Presente") && !!$(w, ".content > .sky.s-present canvas.starsbg") && !!$(w, ".content > .paper .plancard"));
  t("Fai il Punto sotto la Riserva, in orizzontale", !!$(w, ".skybody > .pointbtn") && $(w, ".skybody > .big") !== null);
  /* nuvolette */
  const hb = $(w, ".plancard .hintb");
  await click(hb);
  t("nuvoletta aperta nello strato sopra l'app", !!$(w, ".hintlayer .hintbox"));
  t("il tocco sulla i non apre il Piano", !byText(w, ".sheet h3", "Piano"));
  await click(hb);
  t("secondo tocco chiude", !$(w, ".hintlayer .hintbox"));
  await click(hb); pdown(w, $(w, ".wordmark")); await wait(60);
  t("tocco fuori chiude", !$(w, ".hintlayer .hintbox"));
  await click(hb); await click($(w, ".hintgo"), 120);
  t("Approfondisci apre la guida", !!byText(w, ".sheet h3", "Come funziona"));
  await click($(w, ".ovl"));
  t("nuvolette sul Presente", $$(w, ".hintb").length >= 4, $$(w, ".hintb").length);
  /* Piano: giorno della ricarica */
  await click($(w, ".plancard .go"), 120);
  const sel = $(w, 'select[aria-label="Giorno della ricarica"]');
  t("giorno della ricarica nel Piano", !!sel);
  t("Piano: Entrate stimate", !!byText(w, ".sheet h2", "Entrate stimate"));
  await click($(w, ".ovl"));
  await click($(w, ".topbar .icobtn"), 100);
  t("Impostazioni senza giorno della ricarica", !!byText(w, ".sheet h3", "Impostazioni") && !$(w, ".sheet").textContent.includes("Giorno della ricarica"));
  await click($(w, ".ovl"));
  /* + */
  await click($(w, ".addb"), 100);
  t("+ spesa: icona delle ricorrenti in alto", !!$(w, ".sheet .recb"));
  t("+ spesa: senza la vecchia nota in basso", !$(w, ".sheet").textContent.includes("vivono nel Piano"));
  await click($(w, ".sheet .recb"), 100);
  t("icona ricorrenti apre la spesa fissa", !!byText(w, ".sheet h3", "Nuova spesa fissa"));
  await click($$(w, ".ovl").pop(), 100);
  t("chiudendo si torna al +", $(w, ".sheet h3")?.textContent === "Nuova spesa", $$(w, ".sheet h3").map((h) => h.textContent));
  await click(byText(w, ".sheet .seg button", "Entrata"));
  t("+ entrata: niente icona ricorrenti", !$(w, ".sheet .recb"));
  await click(byText(w, ".sheet .seg button", "Spesa"));
  for (const k of ["4", "2"]) await click(byText(w, ".keypad button", k), 20);
  const n0 = JSON.parse(w.localStorage.getItem("sestante-v15")).txs.length;
  await click($(w, ".dest button"), 150);
  t("spesa salvata con un tocco sul Fondo", JSON.parse(w.localStorage.getItem("sestante-v15")).txs.length === n0 + 1);
  /* Passato */
  await click(byText(w, ".nb", "Passato"), 150);
  t("F: Passato con la fascia blu (periodo, saldo, entrate e uscite, grafico) e niente tema notte", !!$(w, ".content > .sky.s-past canvas.starsbg") && !!$(w, ".sky .per") && /^[+-]\d/.test($(w, ".sky .big").textContent) && /entrate.*uscite/.test($(w, ".sky .sub").textContent) && !!$(w, ".sky .pchart") && !$(w, ".app.night"));
  t("Passato: settimane, mesi, anni, periodo", [...$$(w, ".seg")[0].querySelectorAll("button")].map((b) => b.textContent).join("|") === "Settimane|Mesi|Anni|Periodo");
  t("Passato: per voce o cronologico, export", !!byText(w, ".paper .seg button", "Elenco") && !!$(w, '.sky .icobtn[aria-label="Esporta i movimenti"]'));
  await click(byText(w, ".seg button", "Elenco"), 100);
  t("Passato: elenco cronologico per giorno", $$(w, ".dayh").length > 0 && $$(w, ".pad .card .inline").length > 0);
  await click(byText(w, ".seg button", "Per voce"), 60);
  t("Passato: colonna della media ferma", byText(w, ".pchart svg text", "media") !== undefined && $$(w, ".pchart .scr svg g").length === 24);
  t("Passato: selettore 3, 6, 12, 24", $$(w, ".sky .avgsel .pills button").map((b) => b.textContent).join(",") === "3,6,12,24");
  await click(byText(w, ".seg button", "Settimane"), 100);
  t("Passato: 26 settimane", $$(w, ".pchart .scr svg > g").length === 26);
  await click($$(w, ".pchart svg g").find((g) => g.textContent === "media"), 60);
  t("Passato: la media si seleziona", /^Media settimanale/.test($(w, ".sky .per")?.textContent || "") && /Saldo medio/.test($(w, ".sky .sub").textContent), $(w, ".sky .per")?.textContent);
  await click(byText(w, ".seg button", "Periodo"), 100);
  t("Passato: periodo con date e un solo istogramma", $$(w, 'input[type="date"]').length === 2 && !$(w, ".pchart") && $$(w, ".sky svg rect.hbar").length === 2 && $$(w, ".sky .skychart text.ax").length >= 2);
  /* Futuro */
  await click(byText(w, ".nb", "Futuro"), 200);
  t("F: Futuro con la fascia blu e la carta chiara sotto", !!$(w, ".content > .sky.s-future canvas.starsbg") && !$(w, ".app.night") && !!$(w, ".content > .paper .verdict") && /^Riserva prevista a /.test($(w, ".sky .per").textContent) && !!$(w, ".sky .big.ot") && /oggi.*(cresce|cala) di/.test($(w, ".sky .sub").textContent));
  t("Futuro: orizzonte 6 12 24", !!$(w, ".ctrls") && byText(w, ".ctrls .pills", "24") !== undefined);
  const labs = $$(w, ".chart text.mon");
  t("Futuro: mesi in piano sull'asse, uno ogni tre, formato lug 26", labs.length === 5 && labs.every((e) => /^[a-z]{3} \d\d$/.test(e.textContent) && !e.getAttribute("transform")) && $$(w, ".sky .rchart text.ax").length >= 2, labs.length);
  await click(byText(w, ".ctrls .pills button", "24"), 100);
  t("Futuro: a 24 mesi uno ogni sei", $$(w, ".chart text.mon").length === 5);
  t("Futuro: verdetto chiuso, Mese per mese a parte", !$(w, ".verdict .vd") && !!byText(w, ".distbtn", "Mese per mese"));
  await click($(w, ".verdict .vh"), 100);
  t("Futuro: il verdetto si apre con le Stelle", $$(w, ".verdict .vd > div").length >= 2 && !$(w, ".sheet"));
  await click($(w, ".distbtn"), 150);
  /* tabella nuova (1.11, Lotto E): tre blocchi con il totale in testa, poi le due righe finali */
  t("Mese per mese: blocchi Entrate, Ai Fondi, Alle Stelle e righe finali", $$(w, ".mt tr.grp th").map((e) => e.textContent).join("|") === "Entrate|Ai Fondi|Alle Stelle" && !!$(w, ".mt tr.tot.dl") && !!$(w, ".mt tr.tot.rs"), $$(w, ".mt tr.grp th").map((e) => e.textContent).join("|"));
  t("Mese per mese: effettivo su pianificato nel mese in corso", $$(w, ".mt tr.it td.now b").length > 5 && /^di \d/.test($(w, ".mt tr.it td.now small").textContent));
  t("Mese per mese: colonne effettivo, in corso, piano", $$(w, ".mt .mh th.past small").every((e) => e.textContent === "effettivo") && $$(w, ".mt .mh th.past").length === 12 && $(w, ".mt .mh th.now small").textContent === "in corso"
    && $$(w, ".mt .mh th.plan").length === 24 && $$(w, ".mt .mh th.plan small").every((e) => e.textContent === "piano"));
  await click($(w, ".ovl"));
  t("barra di sistema sempre del colore della fascia, in ogni tempo", $(w, 'meta[name="theme-color"]').getAttribute("content") === "#0B1822");
}
/* ---------- primo avvio ---------- */
{ const w = boot(null); await wait(300);
  await click($(w, ".splash"), 600);
  t("prima schermata: tre scelte, anche i dati di prova", $$(w, ".startopt").length === 3 && $(w, ".ob h1").textContent === "Come vuoi cominciare?" && $$(w, ".startopt")[2].textContent.includes("dati di esempio"));
  await click($$(w, ".startopt")[1], 80);
  t("importa: bivio backup o altra app", $$(w, ".startopt").length === 2 && $$(w, ".startopt")[1].textContent.includes("altra app"));
  await click($$(w, ".startopt")[1], 80);
  t("altra app: passi spiegati prima", $$(w, ".steps-list li").length === 4 && $(w, ".ob").textContent.includes("Claude"));
  t("altra app: istruzioni da scaricare o copiare", !!byText(w, ".ob .btn", "Scarica le istruzioni") && !!byText(w, ".ob .btn", "Copia il testo") && !$(w, ".ob").textContent.includes("skill"));
  await click(byText(w, ".ob .btn", "Indietro"), 60); await click(byText(w, ".ob .btn", "Indietro"), 60);
  await click($$(w, ".startopt")[0], 80);
  t("avvio guidato al primo avvio", !!$(w, ".ob") && $(w, ".ob h1").textContent === "Fai il Punto");
  const setAmt = async (inp, v) => { inp.focus(); await wait(20); const set = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value").set; set.call(inp, v); inp.dispatchEvent(new w.Event("input", { bubbles: true })); await wait(20); inp.blur(); inp.dispatchEvent(new w.FocusEvent("focusout", { bubbles: true })); await wait(40); };
  await setAmt($(w, ".ob .inline .amt input"), "3500");
  await click(byText(w, ".ob .btn", "Avanti"), 80);
  t("passo 2: entrate stimate, niente stipendio", $(w, ".ob h1").textContent === "Entrate stimate" && !$(w, ".ob").innerHTML.includes("tipendio"));
  t("passo 2: si corregge dal Passato", $(w, ".ob .sub").textContent.includes("schermata Passato"));
  await setAmt($(w, ".ob .inline .amt input"), "2000");
  await click(byText(w, ".ob .btn", "Avanti"), 80);
  const chipsF0 = $$(w, ".sugg")[0].querySelectorAll(".chip").length;
  await click(byText(w, ".sugg .chip", "Spesa alimentare"), 60);
  await click(byText(w, ".sugg .chip", "Utenze"), 60);
  await click(byText(w, ".sugg .chip", "Viaggio"), 60);
  const cards = $$(w, ".ob .card");
  t("passo 3: i suggerimenti restano finché ce ne sono", $$(w, ".sugg")[0].querySelectorAll(".chip").length === chipsF0 - 2 && $$(w, ".sugg").length === 2);
  t("passo 3: scelta del riempimento", $$(w, ".ob .seg button").map((b) => b.textContent).join("|") === "Intero|In proporzione|Salta la prossima");
  t("passo 3: Fondi nella sezione Fondi, Stelle in Stelle", cards[0].querySelectorAll(".inline").length === 2 && cards[1].querySelectorAll(".inline").length === 1 && cards[1].textContent.includes("entro"));
  await click(byText(w, ".ob .btn", "Comincia"), 1000);
  const st = JSON.parse(w.localStorage.getItem("sestante-v15"));
  const bootMv = st.txs.filter((x) => x.kind === "mov" && x.tag === "start" && x.boot);
  t("avvio: Comincia riempie subito Fondi e Stelle", bootMv.length === 3 && bootMv.every((x) => x.id.startsWith("av-")), bootMv.length);
  t("avvio: la Riserva scende di quanto riempito", ($(w, ".sky .big")?.textContent || "") !== "3500,00");
  t("avvio: tre Fondi e Stelle creati", st.cfg.funds.length === 3 && st.cfg.incomes[0].name === "Entrate mensili");
}

/* ---------- novità 1.7 ---------- */
{ const w = boot(state); await wait(300); await click($(w, ".splash"), 600);
  await click($(w, ".skybody .eye"), 80);
  t("occhio: oscura le cifre", $(w, ".app").className.includes("hide") && JSON.parse(w.localStorage.getItem("sestante-v15")).cfg.hide === true);
  await click(byText(w, ".nb", "Futuro"), 200);
  t("occhio: legato anche nel Futuro", $(w, ".app").className.includes("hide") && !!$(w, ".sky .eye") && !!$(w, ".sky .big.num.mask"));
  t("Futuro: cielo animato nella fascia", !!$(w, ".sky canvas.starsbg"));
  await click($(w, ".distbtn"), 150);
  t("Mese per mese: Restano liberi e Riserva a fine mese (In tutto resta solo nel CSV)", /^Restano liberi/.test($(w, ".mt tr.tot.dl th").textContent) && /^Riserva a fine mese/.test($(w, ".mt tr.tot.rs th").textContent) && !byText(w, ".mt th", "In tutto"));
  await click($(w, ".ovl"));
  await click($(w, ".sky .eye"), 60);
  t("occhio: si riapre", !$(w, ".app").className.includes("hide"));
  await click(byText(w, ".nb", "Presente"), 150);
  await click($(w, ".topbar .icobtn"), 100);
  t("Impostazioni: una sola importazione e le istruzioni", !!byText(w, ".sheet .opt", "Importa un file") && !byText(w, ".sheet .opt", "Importa e unisci") && !!byText(w, ".sheet .btn", "Scarica le istruzioni") && !!byText(w, ".sheet .btn", "Copia il testo"));
  t("Impostazioni: il backup è totale", byText(w, ".sheet .opt", "Scarica un backup").textContent.includes("Sempre tutto"));
  t("Impostazioni: primo riempimento predefinito", $(w, ".sheet").textContent.includes("Primo riempimento di nuovi Fondi e Stelle"));
  await click(byText(w, ".sheet .opt", "Spiegazioni"), 80);
  await click($(w, ".ovl"));
  t("spiegazioni spente: nessuna i", $$(w, ".hintb").length === 0 && JSON.parse(w.localStorage.getItem("sestante-v15")).cfg.hints === false);
  await click($(w, ".topbar .icobtn"), 100); await click(byText(w, ".sheet .opt", "Spiegazioni"), 80); await click(byText(w, ".sheet .opt", "Come funziona"), 120);
  t("Guida a paragrafi, con i capitoli della 1.11", $$(w, ".gch").length === 16 && $$(w, ".gch .gp").length > 70
    && ["Ricarica", "Cometa", "Investimenti", "Entrate", "Mese per mese", "Storia", "Schermo largo"].every((x) => $$(w, ".gch .t-h").some((e) => e.textContent === x))
    && $$(w, ".gch").every((e) => !/[\u2014\u00B7]/.test(e.textContent)));
  await click($$(w, ".ovl").pop()); await click($(w, ".ovl"));
  await click($(w, ".fund"), 120);
  await click(byText(w, ".sheet .btn", "Riempi"), 120);
  t("Riempi: scelta della fonte", byText(w, ".sheet .chip", "Riserva") !== undefined && $$(w, ".sheet .chip").length >= 5);
  await click($$(w, ".sheet .chip")[1], 40);
  for (const k of ["5"]) await click(byText(w, ".keypad button", k), 20);
  const n0 = JSON.parse(w.localStorage.getItem("sestante-v15")).txs.length;
  await click(byText(w, ".sheet .btn", "Conferma"), 150);
  const tx = JSON.parse(w.localStorage.getItem("sestante-v15")).txs.slice(-1)[0];
  t("Riempi da un altro Fondo: spostamento", JSON.parse(w.localStorage.getItem("sestante-v15")).txs.length === n0 + 1 && tx.dir === "xfer" && tx.amount === 5);
  const hints = (await (async () => { await click($(w, ".ovl")); await wait(50); return $$(w, ".hintb"); })());
  await click(hints[0]); const txt = $(w, ".hintbox div")?.textContent || "";
  t("nuvolette brevi", txt.length > 0 && txt.length <= 110, txt.length);
}
/* ---------- novità 1.8 ---------- */
{ const w = boot(state); await wait(300); await click($(w, ".splash"), 600);
  const st0 = JSON.parse(w.localStorage.getItem("sestante-v15"));
  /* Piano: un comando in ogni riga */
  await click($(w, ".plancard .go"), 150);
  const nRows = st0.cfg.incomes.length + st0.cfg.funds.filter((f) => f.state !== "closed").length + st0.cfg.fixed.length;
  t("Piano: comando in ogni riga", $$(w, ".sheet .rowcmd").length === nRows, [$$(w, ".sheet .rowcmd").length, nRows]);
  await click($$(w, ".sheet .rowcmd")[0], 120);
  t("entrata: Ferma o Elimina, dentro l'app", !!byText(w, ".sheet .btn", "Ferma") && !!byText(w, ".sheet .btn.danger", "Elimina"));
  await click(byText(w, ".sheet .btn", "Ferma"), 120);
  let st = JSON.parse(w.localStorage.getItem("sestante-v15"));
  t("entrata fermata, si torna al Piano", st.cfg.incomes[0].active === false && byText(w, ".sheet h3", "Piano") !== undefined && $$(w, ".sheet").length === 1);
  /* Fondo dal Piano: Chiudi o Elimina, con i movimenti verso un'altra busta */
  const fi = st0.cfg.incomes.length;
  await click($$(w, ".sheet .rowcmd")[fi + 3], 120);
  t("Fondo: Chiudi o Elimina", $$(w, ".sheet h3").pop().textContent.startsWith("Chiudere o eliminare") && !!byText(w, ".sheet .btn", "Chiudi"));
  const fund = st0.cfg.funds.filter((f) => !f.star)[3];
  const nMv = st0.txs.filter((x) => x.fundId === fund.id).length;
  await click(byText(w, ".sheet .btn.danger", "Elimina"), 120);
  t("Elimina chiede dove passare i movimenti", $$(w, ".sheet h3").pop().textContent === "Dove passano i movimenti?" && byText(w, ".sheet .btn.danger", "Elimina").disabled);
  await click(byText(w, ".sheet .chip", "Spesa alimentare"), 60);
  const net0 = $(w, ".sky .sub")?.textContent;
  await click(byText(w, ".sheet .btn.danger", "Elimina"), 150);
  st = JSON.parse(w.localStorage.getItem("sestante-v15"));
  t("Fondo eliminato, movimenti passati", !st.cfg.funds.some((f) => f.id === fund.id) && st.txs.filter((x) => x.fundId === "f1").length >= nMv && !st.txs.some((x) => x.fundId === fund.id), fund.name);
  t("Fondo eliminato: si torna al Piano", byText(w, ".sheet h3", "Piano") !== undefined && $$(w, ".sheet").length === 1);
  await click($(w, ".ovl"));
  /* dettaglio: Chiudi o elimina, niente finestra del telefono */
  /* il residuo va in Riserva solo se il Fondo ha qualcosa: a fine mese, con i dati di prova, puo' essere a zero */
  const saldoF1 = ($(w, ".fund .val")?.firstChild?.textContent || "").trim();
  await click($(w, ".fund"), 120);
  await click(byText(w, ".sheet .btn", "Chiudi o elimina"), 120);
  await click(byText(w, ".sheet .ft .btn", "Chiudi"), 150);
  st = JSON.parse(w.localStorage.getItem("sestante-v15"));
  t("Chiudi dal dettaglio: residuo in Riserva, fogli chiusi", st.cfg.funds.find((f) => f.id === "f1").state === "closed" && st.txs.some((x) => x.tag === "residual" && x.fundId === "f1") === (saldoF1 !== "0,00") && $$(w, ".sheet").length === 0, saldoF1);
  /* Importa un file: spunte e scelta unica */
  await click($(w, ".topbar .icobtn"), 100);
  const file = { cfg: { funds: [{ id: "f2", name: "Casa e affitto" }, { id: "nn", name: "Palestra", icon: "sport", rule: { kind: "calendar", value: 0 } }], incomes: [{ id: "i1", name: "Entrate mensili" }] },
    txs: [{ id: "im-1", kind: "out", amount: 35, fundId: "nn", date: st0.txs[5].date, note: "Palestra" }, { id: "im-2", kind: "out", amount: 12, fundId: "f2", date: st0.txs[5].date, note: "Ferramenta" }, { id: "im-3", kind: "adj", amount: 5, date: st0.txs[5].date }] };
  const inp = $(w, '.sheet input[type="file"]');
  Object.defineProperty(inp, "files", { value: [new w.File([JSON.stringify(file)], "merge.json", { type: "application/json" })] });
  inp.dispatchEvent(new w.Event("change", { bubbles: true })); await wait(250);
  t("importa: lista di spunte", $$(w, ".sheet .opt .ck").length === 5 && $$(w, ".sheet .opt .ck.on").length === 3, $$(w, ".sheet .opt .ck.on").length);
  t("importa: scelta unica, Aggiungi di partenza", byText(w, ".sheet .seg button.on", "Aggiungi") !== undefined && byText(w, ".sheet .opt", "Impostazioni").disabled);
  await click(byText(w, ".sheet .opt", "Fondi e Stelle"), 60);
  t("importa: le spunte si tolgono", $$(w, ".sheet .opt .ck.on").length === 2);
  await click(byText(w, ".sheet .btn", "Avanti"), 80);
  await click(byText(w, ".sheet .btn", "Scarica la copia"), 120);
  t("importa: anteprima", !!byText(w, ".sheet .kv", "Movimenti nuovi") && byText(w, ".sheet .kv", "Movimenti nuovi").textContent.includes("2") && !!byText(w, ".sheet .kv", "Scarti del Punto"));
  const n0 = JSON.parse(w.localStorage.getItem("sestante-v15")).txs.length;
  await click(byText(w, ".sheet .ft .btn", "Aggiungi"), 200);
  st = JSON.parse(w.localStorage.getItem("sestante-v15"));
  t("importa: movimenti aggiunti, Fondo che serve creato", st.txs.length >= n0 + 2 && st.cfg.funds.some((f) => f.name === "Palestra" && f.rule.value === 0) && !st.txs.some((x) => x.id === "im-3"));
  await click(byText(w, ".sheet .btn", "Fai il Punto"), 150);
  t("importa: Punto con il totale di prima già scritto", $$(w, ".sheet h3").pop().textContent === "Fai il Punto" && !byText(w, ".sheet .ft .btn", "Fai il Punto").disabled && $(w, ".sheet .sub").textContent.includes("già scritto"));
}
/* ---------- novità 1.9 ---------- */
{ const w = boot(state); await wait(300); await click($(w, ".splash"), 600);
  const st = () => JSON.parse(w.localStorage.getItem("sestante-v15"));
  const setAmt = async (inp, v) => { inp.focus(); await wait(20); const set = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value").set; set.call(inp, v); inp.dispatchEvent(new w.Event("input", { bubbles: true })); await wait(20); inp.blur(); inp.dispatchEvent(new w.FocusEvent("focusout", { bubbles: true })); await wait(40); };
  t("cifre raggruppate anche sotto 10.000", /\d\.\d{3},\d\d/.test($(w, ".plancard").textContent));
  t("barre con la punta del verso", $$(w, ".fund .gauge b").length === $$(w, ".fund").length);
  t("salvataggio con le date per la sincronizzazione", Object.keys(st().sync.upd).length >= 0 && !!st().sync && typeof st().sync.gone === "object");
  /* tocco sull'icona: spesa da quel Fondo */
  const f0 = $(w, ".fund .nm span").textContent;
  await click($(w, ".fund .ico.quick"), 120);
  t("icona del Fondo: spesa da lì", $(w, ".sheet h3").textContent === `Spesa da ${f0}` && $(w, ".dest button.pre .nm").textContent.startsWith(f0));
  /* note suggerite (nei dati di prova le entrate extra si chiamano Rimborso) */
  await click(byText(w, ".sheet .seg button", "Entrata"));
  const ni = $(w, ".notef input");
  await setAmt(ni, "Ri"); ni.focus(); ni.dispatchEvent(new w.FocusEvent("focusin", { bubbles: true })); await wait(80);
  t("note già usate, suggerite mentre scrivi", $$(w, ".notes button").length > 0 && $$(w, ".notes button")[0].textContent.startsWith("Ri"), $$(w, ".notes button").map((b) => b.textContent).join("|"));
  await click($(w, ".ovl"));
  /* entrata una tantum con destinazione */
  await click($(w, ".addb"), 100);
  await click(byText(w, ".sheet .seg button", "Entrata"));
  for (const k of ["3", "0", "0"]) await click(byText(w, ".keypad button", k), 20);
  t("entrata: Va in, Riserva di partenza", byText(w, ".sheet .chip.on", "Riserva") !== undefined);
  const star = st().cfg.funds.find((f) => f.star);
  await click(byText(w, ".sheet .chip", star.name), 40);
  await click($(w, ".dest button"), 150);
  const last = st().txs.slice(-3);
  t("entrata: subito nella Stella scelta", last.some((x) => x.kind === "in" && x.amount === 300) && last.some((x) => x.tag === "dest" && x.fundId === star.id && x.amount === 300));
  /* Dove va? dal dettaglio dell'entrata */
  await click($(w, ".skybody .lbl button"), 120);
  await click(byText(w, ".sheet .inline", "Entrata"), 120);
  await click(byText(w, ".sheet .btn", "Dove va?"), 120);
  t("Dove va?: Stelle e Fondi con l'importo", $(w, ".sheet h3").textContent === "Dove va?" && $(w, ".sheet").querySelectorAll(".inline").length === st().cfg.funds.filter((f) => f.state === "active").length);
  while ($(w, ".ovl")) await click($(w, ".ovl"), 60);
  /* Fondo: tre movimenti, poi 10 alla volta, comandi sopra */
  await click($$(w, ".fund")[0], 120);
  const body = $(w, ".sheet .bd");
  const nIn = () => body.querySelectorAll(".card .inline").length - body.querySelectorAll(".card .inline .nm small:not([class])").length * 0;
  const mv = () => [...body.querySelectorAll(".t-s.b")].find((x) => x.textContent.startsWith("Movimenti")).nextElementSibling.querySelectorAll(".inline").length;
  t("Fondo: ultimi tre movimenti, con l'anno", mv() === 3 && /\d{4}$/.test(body.querySelector(".t-s.b + .card .inline small").textContent));
  t("Fondo: comandi sopra i movimenti", (() => { const kids = [...body.children]; const ci = kids.findIndex((k) => k.textContent.includes("Chiudi o elimina")); const mi = kids.findIndex((k) => k.textContent.startsWith("Movimenti")); return ci > -1 && ci < mi; })());
  await click(byText(w, ".sheet .btn", "Visualizza altri"), 80);
  t("Fondo: Visualizza altri, 10 alla volta", mv() === 13, mv());
  await click($(w, ".ovl"));
  /* Piano: cifre in riga e destinazione delle entrate */
  await click($(w, ".plancard .go"), 120);
  t("Piano: tre cifre allineate", $$(w, ".sheet .trio b").length === 3 && $$(w, ".sheet .trio span").length === 3);
  await click(byText(w, ".sheet .inline .nm", "Entrate mensili"), 120);
  await click(byText(w, ".sheet .btn", "Aggiungi una destinazione"), 60);
  t("Entrata stimata: Quando arriva, va a", $$(w, '.sheet select[aria-label="Destinazione"]').length === 1 && byText(w, ".sheet .t-xs", "In Riserva resta") !== undefined);
  while ($(w, ".ovl")) await click($(w, ".ovl"), 60);
  /* Impostazioni: Sicurezza, Sincronizzazione, Esporta, niente avvio guidato */
  await click($(w, ".topbar .icobtn"), 100);
  t("Impostazioni: Sicurezza e Sincronizzazione", !!byText(w, ".sheet .opt", "Blocca l'apertura") && !!byText(w, ".sheet .opt", "Solo questo dispositivo") && byText(w, ".sheet .opt", "Dropbox").disabled);
  t("Impostazioni: niente Rifai l'avvio guidato", !$(w, ".sheet").textContent.includes("Rifai l'avvio"));
  await click(byText(w, ".sheet .opt", "Esporta i movimenti"), 120);
  t("Esporta: cosa e periodo", !!byText(w, ".sheet .seg button", "Solo uscite") && !!byText(w, ".sheet .seg button", "Da un giorno a un altro"));
  await click(byText(w, ".sheet .seg button", "Solo entrate"), 40);
  const nEx = +byText(w, ".sheet .ft .btn", "Esporta").textContent.match(/\d+/)[0];
  t("Esporta: conta solo le entrate", nEx === st().txs.filter((x) => x.kind === "in").length, nEx);
  await click(byText(w, ".sheet .seg button", "Da un giorno a un altro"), 40);
  t("Esporta: due date", $$(w, '.sheet input[type="date"]').length === 2);
  await click(byText(w, ".sheet .ovl ~ * .btn, .sheet .ft .btn", "Esporta"), 80);
  t("Esporta: torna alle Impostazioni", byText(w, ".sheet h3", "Impostazioni") !== undefined && !byText(w, ".sheet h3", "Esporta i movimenti"));
  await click(byText(w, ".sheet .opt", "Blocca l'apertura"), 120);
  t("Sicurezza: PIN o password, avviso sul backup", !!byText(w, ".sheet .seg button", "PIN di 6 cifre") && !!byText(w, ".sheet .seg button", "Password") && $(w, ".sheet .alert").textContent.includes("non si recuperano"));
  await click(byText(w, ".sheet .btn", "Avanti"), 80);
  t("Sicurezza: tastierino del PIN", $$(w, ".sheet .pinpad button").length === 11 && $$(w, ".sheet .pindots i").length === 6);
}
/* ---------- dati di prova ---------- */
{ const w = boot(null); await wait(300); await click($(w, ".splash"), 600);
  await click($$(w, ".startopt")[2], 300);
  const s1 = JSON.parse(w.localStorage.getItem("sestante-v15"));
  t("dati di prova: profilo caricato", s1.cfg.demo === true && s1.cfg.onboarded && s1.txs.length > 300 && !$(w, ".ob"));
  t("dati di prova: fascia in alto", !!$(w, ".topbar .demob"));
  await click($(w, ".topbar .demob"), 100);
  await click(byText(w, ".sheet .btn", "Esci e azzera"), 200);
  t("dati di prova: Esci azzera e torna alla prima schermata", !JSON.parse(w.localStorage.getItem("sestante-v15")).cfg.onboarded && $(w, ".ob h1")?.textContent === "Come vuoi cominciare?");
}
/* ---------- una tredicesima senza destinazione: Dove va? ---------- */
{ const s0 = JSON.parse(state);
  const now = new Date(), ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 15), pIso = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}-15`;
  s0.cfg.incomes.push({ id: "i13", name: "Tredicesima", icon: "gift", amount: 2000, unit: "month", every: 1, months: [now.getMonth() + 1], start: ym + "-01", active: true, lastApplied: pIso });
  const w = boot(JSON.stringify(s0)); await wait(300); await click($(w, ".splash"), 1400);
  t("tredicesima arrivata: si apre Dove va?", $(w, ".sheet h3")?.textContent === "Dove va?" && $(w, ".sheet").textContent.includes("2.000,00"));
  const stars = [...$(w, ".sheet").querySelectorAll(".inline")];
  const inp = stars[0].querySelector("input");
  const set = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value").set;
  inp.focus(); set.call(inp, "800"); inp.dispatchEvent(new w.Event("input", { bubbles: true })); inp.blur(); inp.dispatchEvent(new w.FocusEvent("focusout", { bubbles: true })); await wait(60);
  t("Dove va?: resta in Riserva il resto", byText(w, ".sheet .kv", "Resta in Riserva").textContent.includes("1.200,00"));
  await click(byText(w, ".sheet .opt", "Fai così ogni volta"), 40);
  await click(byText(w, ".sheet .ft .btn", "Conferma"), 150);
  const st = JSON.parse(w.localStorage.getItem("sestante-v15"));
  const inc = st.cfg.incomes.find((l) => l.id === "i13");
  t("Dove va?: assegnata e ricordata", st.txs.some((x) => x.tag === "dest" && x.amount === 800) && inc.dest && inc.dest.length === 1 && inc.dest[0].pct === 40, JSON.stringify(inc.dest));
}
/* ---------- 1.11.0, correzioni ---------- */
{ const w = boot(state); await wait(1300); await click($(w, ".splash"), 700);
  /* punto 10: nella scheda spesa "dalla Riserva" prende il posto del saldo, senza righe in piu' */
  await click($(w, ".addb"), 150);
  const righe = () => $$(w, ".sheet .dest button").map((b) => b.children.length);
  const r0 = righe();
  for (const k of ["9", "9", "9", "9"]) await click(byText(w, ".keypad button", k), 20);
  const over = $$(w, ".sheet .dest button.over");
  t("spesa oltre il saldo: nessuna riga in piu' nei riquadri", r0.length > 0 && r0.every((n) => n === 3) && righe().every((n) => n === 3), righe().join());
  t("spesa oltre il saldo: il saldo diventa -X dalla Riserva", over.length > 0 && over.every((b) => { const bl = b.querySelector(".bl"); return bl.classList.contains("neg") && /^-[\d.]+,\d\ddalla Riserva$/.test(bl.textContent); }), over[0]?.textContent);
  await click($(w, ".ovl"));
  /* punto 11: il pulsante in fondo si abilita mentre si scrive l'importo, senza uscire dal campo */
  await click($(w, "button[aria-label='Aggiungi Fondi']"), 150);
  const set = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value").set;
  const scrivi = async (inp, v) => { inp.focus(); await wait(20); set.call(inp, v); inp.dispatchEvent(new w.Event("input", { bubbles: true })); await wait(40); };
  await scrivi($(w, ".sheet input.inp"), "Prova traguardo");
  const crea = () => $(w, ".sheet .ft .btn");
  t("Nuovo Fondo: con il nome si puo' creare", !crea().disabled);
  await click(byText(w, ".sheet .card button", "Traguardo"), 60);
  t("Traguardo acceso senza cifra: pulsante spento", crea().disabled);
  const campo = byText(w, ".sheet .field", "Traguardo").querySelector("input");
  await scrivi(campo, "1500");
  t("Traguardo: il pulsante si accende mentre si scrive", !crea().disabled && w.document.activeElement === campo && campo.value === "1500", campo.value);
  await scrivi(campo, "");
  t("Traguardo: cancellando si spegne", crea().disabled);
  await scrivi(campo, "1500,5");
  await click(crea(), 150);
  const st = JSON.parse(w.localStorage.getItem("sestante-v15"));
  const nuova = st.cfg.funds.find((f) => f.name === "Prova traguardo");
  t("Traguardo: nasce una Stella, non un Fondo", !!nuova && !!nuova.star && nuova.star.target === 1500.5, JSON.stringify(nuova));
  /* il Piano salva subito: li' l'importo si conferma ancora uscendo dal campo */
  await click($(w, ".plancard .go"), 150);
  const riga = $$(w, ".sheet .amt input")[0], prima = JSON.stringify(st.cfg);
  if (riga) { await scrivi(riga, "7"); t("Piano: mentre si scrive non si salva", JSON.stringify(JSON.parse(w.localStorage.getItem("sestante-v15")).cfg) === prima); }
  else t("Piano: campo importo presente", false);
}
/* ---------- 1.11.0, Lotto C: Presente, Fondi, Stelle, entrate ---------- */
{ const p2 = (n) => String(n).padStart(2, "0"), d0 = new Date();
  const oggi = `${d0.getFullYear()}-${p2(d0.getMonth() + 1)}-${p2(d0.getDate())}`;
  const ym = (n) => { const m = d0.getFullYear() * 12 + d0.getMonth() + n; return `${Math.floor(m / 12)}-${p2(m % 12 + 1)}`; };
  const num = (x) => parseFloat(x.replace(/\./g, "").replace(",", "."));
  const leggi = (w) => JSON.parse(w.localStorage.getItem("sestante-v15"));
  const st = JSON.parse(state);
  /* senza Cometa: dal + delle Stelle si sceglie */
  { const w = boot(state); await wait(1300); await click($(w, ".splash"), 700);
    t("C: Piano del mese parte chiuso", !!$(w, ".plancard.closed") && !$(w, ".plancard .cols") && /liberi/.test($(w, ".plancard").textContent) && /entrano/.test($(w, ".plancard .mini").textContent));
    await click($(w, ".plancard"), 120);
    t("C: il tocco apre il dettaglio, non il Piano", !!$(w, ".plancard.open .cols") && /assegnato \d+% delle entrate/.test($(w, ".plancard .barl").textContent) && !$(w, ".sheet"));
    await wait(700);
    t("C: Piano aperto salvato come preferenza", leggi(w).cfg.collapsed.plan === false);
    await click($(w, ".plancard"), 120);
    t("C: secondo tocco richiude", !!$(w, ".plancard.closed"));
    t("C: nessun riquadro delle entrate se non serve", !$(w, ".incard"));
    t("C: nessuna sezione Investimenti se non ce ne sono", !byText(w, ".sec h2", "Investimenti"));
    t("C: speso dalla ricarica", $$(w, ".fund .meta").some((e) => /dalla ricarica/.test(e.textContent)) && !$$(w, ".fund .meta").some((e) => /questo mese/.test(e.textContent)));
    await click($(w, "button[aria-label='Aggiungi Stelle']"), 150);
    t("C: + delle Stelle, scelta fra Stella e Cometa", $(w, ".sheet h3").textContent === "Cosa aggiungi?" && $$(w, ".sheet .opt").length === 2);
    await click(byText(w, ".sheet .opt", "Cometa"), 250);
    t("C: nasce la Cometa e si apre la sua scheda", $(w, ".sheet h3")?.textContent === "Ricorrenze" && !!$(w, ".sheet .cometsum"), $(w, ".sheet h3")?.textContent);
    await wait(700);
    const c = leggi(w).cfg.funds.filter((f) => f.kind === "comet");
    t("C: Cometa salvata, una sola", c.length === 1 && c[0].star === null && c[0].rule.value === 0);
    t("C: la creazione e' nella Storia", leggi(w).cfg.log.some((x) => /Cometa creata/.test(x.text)), JSON.stringify(leggi(w).cfg.log));
    await click($(w, ".sheet button[aria-label='Nuova ricorrenza']"), 150);
    t("C: Nuova ricorrenza con periodicita' e modo", $(w, ".sheet h3").textContent === "Nuova ricorrenza" && $$(w, ".sheet .pillrow .chip").map((e) => e.textContent).join("|") === "Ogni 6 mesi|Ogni anno|Ogni 2 anni|Altro"
      && $$(w, ".sheet .cometit .seg button").map((e) => e.textContent).join("|") === "Esce da sola|Spendo a mano" && $(w, ".sheet .ft .btn").disabled);
    await click(byText(w, ".sheet .pillrow .chip", "Altro"), 60);
    t("C: Altro, ogni N mesi", !!$(w, ".sheet input[aria-label='Ogni quanti mesi']") && /poi:/.test($(w, ".sheet .cometit").textContent));
  }
  /* dati con tutto dentro */
  const cid = "cometa1";
  st.cfg.funds.push({ id: cid, name: "Ricorrenze", icon: "star", color: "#9A8FC4", kind: "comet", rule: { kind: "calendar", value: 0 }, cap: "accumulate", state: "active", star: null });
  st.cfg.funds.push({ id: "inv1", name: "Piano di accumulo", icon: "gain", color: "#7CBBA0", rule: { kind: "calendar", value: 200 }, cap: "accumulate", state: "active", star: null, out: true, worth: { v: 5400, at: oggi } });
  st.cfg.funds.find((f) => f.id === "f5").plan = { from: null, pauses: [{ from: ym(0), to: ym(2) }], over: { [ym(4)]: 0, [ym(5)]: 90 } };
  st.cfg.fixed.push({ id: "v1", name: "Bollo auto", amount: 240, fundId: cid, unit: "month", every: 12, months: null, start: ym(6) + "-15", until: null, active: true, lastApplied: oggi },
    { id: "v2", name: "Revisione", amount: 90, fundId: cid, unit: "month", every: 24, months: null, start: ym(9) + "-10", until: null, auto: false, active: true, lastApplied: oggi });
  st.cfg.incomes.push({ id: "i3", name: "Fatture", icon: "invoice", color: "#6E9DC4", amount: 3000, unit: "month", every: 1, months: null, start: "2025-01-10", startYm: null, endYm: null, active: true, auto: false, lastApplied: oggi });
  st.cfg.incomes[0].lastApplied = oggi;
  st.txs = st.txs.filter((x) => !(x.incomeId === "i1" && x.date.slice(0, 7) === ym(0)));
  st.txs.push({ id: "in-oggi", kind: "in", amount: 2150, est: 2150, date: oggi, incomeId: "i1", note: "Entrate mensili", seq: 1 },
    { id: "inc-1", kind: "in", amount: 1200, date: oggi, incomeId: "i3", note: "Fatture", seq: 1 },
    { id: "ver-1", kind: "mov", dir: "fill", fundId: "inv1", amount: 5000, date: oggi, seq: 100 });
  st.cfg.log = [{ id: "l1", at: new Date().toISOString(), kind: "plan", ref: "f5", text: "Auto: pausa di prova" }];
  { const w = boot(JSON.stringify(st)); await wait(1300); await click($(w, ".splash"), 700);
    /* "Va bene cosi'" su una copia a parte */
    { const w2 = boot(JSON.stringify(st)); await wait(1300); await click($(w2, ".splash"), 700);
      await click(byText(w2, ".incard.auto button", "Va bene così"), 150); await wait(700);
      const x = leggi(w2).txs.find((y) => y.id === "in-oggi");
      t("C: Va bene cosi' conferma e toglie dal riquadro", x.ok === true && x.amount === 2150 && $$(w2, ".incard.auto").length === 0 && $$(w2, ".incard.man").length === 1, JSON.stringify(x)); }
    /* entrate del mese */
    t("C: riquadro Entrate del mese", /^Entrate di /.test($(w, ".incsec h2").textContent) && $$(w, ".incard.auto").length === 1 && $$(w, ".incard.man").length === 1);
    t("C: entrata automatica con Correggi e Va bene cosi'", /come da stima/.test($(w, ".incard.auto").textContent) && $$(w, ".incard.auto .cmd button").map((e) => e.textContent).join("|") === "Correggi l'importo|Va bene così");
    t("C: entrata a mano, arrivati X di Y stimati e barra", /arrivati 1\.200,00 di 3\.000,00 stimati/.test($(w, ".incard.man").textContent) && /1 incasso/.test($(w, ".incard.man").textContent) && $(w, ".incard.man .bar i").style.width === "40%");
    await click(byText(w, ".incard.auto button", "Correggi"), 150);
    t("C: foglio di correzione", /Entrate mensili di /.test($(w, ".sheet h3").textContent) && $(w, ".sheet input[aria-label='Stimato']").value === "2.150,00" && /Aggiorna la stima/.test($(w, ".sheet").textContent) && /Nel Passato resta scritto/.test($(w, ".sheet").textContent));
    const set = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value").set;
    const scrivi = async (inp, v) => { inp.focus(); await wait(20); set.call(inp, v); inp.dispatchEvent(new w.Event("input", { bubbles: true })); await wait(40); };
    await scrivi($(w, ".sheet input.arr"), "2100");
    t("C: correzione, differenza in meno", /50,00 in meno della stima/.test($(w, ".sheet .note111").textContent), $(w, ".sheet .note111")?.textContent);
    await click($(w, ".sheet .ft .btn"), 200); await wait(700);
    const tx = leggi(w).txs.find((x) => x.id === "in-oggi");
    t("C: correzione salvata con la stima", tx.amount === 2100 && tx.est === 2150 && tx.ok === true && leggi(w).cfg.incomes[0].amount === 2150, JSON.stringify(tx));
    t("C: corretta, esce dal riquadro", $$(w, ".incard.auto").length === 0 && $$(w, ".incard.man").length === 1);
    await click(byText(w, ".incard.man button", "Aggiungi incasso"), 150);
    t("C: foglio Aggiungi incasso", /^Incasso - Fatture/.test($(w, ".sheet h3").textContent) && $(w, ".sheet .ft .btn").disabled);
    await scrivi($(w, ".sheet .incasso input.num"), "300");
    t("C: incasso, il pulsante si accende mentre si scrive", !$(w, ".sheet .ft .btn").disabled);
    await click($(w, ".sheet .ft .btn"), 200);
    t("C: incasso sommato", /arrivati 1\.500,00 di 3\.000,00 stimati/.test($(w, ".incard.man").textContent) && /2 incassi/.test($(w, ".incard.man").textContent), $(w, ".incard.man").textContent);
    /* sezioni: Fondi, Stelle con la Cometa, Investimenti */
    const sez = (n) => $$(w, ".sec").find((e) => e.querySelector("h2").textContent === n);
    const fondi = sez("Fondi").nextElementSibling, stelle = sez("Stelle").nextElementSibling, inv = sez("Investimenti")?.nextElementSibling;
    t("C: Cometa fra le Stelle con l'etichetta", !!stelle.querySelector(".fund.cmt .tag.comet") && stelle.querySelector(".fund.cmt .tag.comet").textContent === "Cometa" && !fondi.querySelector(".cmt") && !/Ricorrenze/.test(fondi.textContent));
    t("C: riga della Cometa, prossima scadenza e quota", /prossima: Bollo auto, 240,00/.test($(w, ".fund.cmt .meta").textContent) && /al mese/.test($(w, ".fund.cmt .val small").textContent), $(w, ".fund.cmt").textContent);
    t("C: Investimenti sotto le Stelle, fuori dai Fondi", !!inv && /Piano di accumulo/.test(inv.textContent) && !/Piano di accumulo/.test(fondi.textContent + stelle.textContent)
      && $$(w, ".sec h2").map((e) => e.textContent).indexOf("Investimenti") > $$(w, ".sec h2").map((e) => e.textContent).indexOf("Stelle"));
    t("C: versato X - vale Y", /versato 5\.000,00 - vale 5\.400,00/.test(inv.textContent) && !inv.querySelector(".quick") && !inv.querySelector(".gauge"), inv.textContent);
    const somma = [...fondi.querySelectorAll(".fund .val"), ...stelle.querySelectorAll(".fund .val")].reduce((a, e) => a + num(e.firstChild.textContent), 0);
    await wait(1000);   /* la cifra grande sale con un'animazione */
    const sky = $$(w, ".sky .sub b").map((e) => num(e.textContent)), res = num($(w, ".sky .big").textContent);
    t("C: nei Fondi e in tutto non contano il fuori conto", Math.abs(sky[0] - somma) < 0.011 && Math.abs(sky[1] - res - somma) < 0.011, [sky, res, somma].join(" "));
    await click(sez("Investimenti").querySelector(".tgl"), 80);
    t("C: Investimenti richiudibile", !$(w, ".list.invest"));
    await click(sez("Investimenti").querySelector(".tgl"), 80);
    /* pausa sulla riga */
    const riga = $$(w, ".fund").find((e) => e.querySelector(".nm span").textContent === "Auto");
    t("C: icona di pausa con fino a", !!riga.querySelector(".pz svg") && /^fino ad? [a-z]{3}-\d\d$/.test(riga.querySelector(".pz").textContent), riga.querySelector(".pz")?.textContent);
    /* scheda del Fondo: In programma e Storia */
    await click(riga, 150);
    t("C: scheda, In programma con pausa ed eccezioni", $$(w, ".sheet .progr .ag").length === 3 && /In pausa fino/.test($(w, ".sheet .progr").textContent) && /Salta/.test($(w, ".sheet .progr").textContent) && /90,00 solo/.test($(w, ".sheet .progr").textContent), $(w, ".sheet .progr").textContent);
    t("C: scheda, Storia", /Auto: pausa di prova/.test($(w, ".sheet .storiabox")?.textContent || ""));
    await click($$(w, ".sheet .progr .ag").find((e) => /Salta/.test(e.textContent)).querySelector("button"), 150); await wait(700);
    const f5 = leggi(w).cfg.funds.find((f) => f.id === "f5");
    t("C: una voce in programma si toglie", $$(w, ".sheet .progr .ag").length === 2 && f5.plan.over[ym(4)] == null && f5.plan.over[ym(5)] === 90, JSON.stringify(f5.plan));
    t("C: togliere lascia una riga nella Storia", /tolta l'eccezione/.test($(w, ".sheet .storiabox").textContent));
    await click(byText(w, ".sheet .progr button", "Un mese diverso"), 150);
    t("C: Un mese diverso apre il foglio con il mese da scegliere", /un mese diverso/.test($$(w, ".sheet h3").pop().textContent) && !!$(w, ".sheet input[aria-label=\"Mese dell'eccezione\"]") && $$(w, ".sheet .oversh .opt").length === 2);
    await click($$(w, ".ovl").pop(), 100);
    await click($(w, ".sheet button[aria-label='Modifica']"), 150);
    t("C: modifica, Ricarica dal mese e Pausa da... a...", !!$(w, ".sheet input[aria-label='Ricarica dal mese']") && !!$(w, ".sheet input[aria-label='Pausa da']") && !!$(w, ".sheet input[aria-label='Pausa a']") && $$(w, ".sheet .calendario .ag").length === 2);
    t("C: modifica, interruttore Fuori conto", !!byText(w, ".sheet .outcard", "Fuori conto") && !$(w, ".sheet .outcard input"));
    const da = $(w, ".sheet input[aria-label='Pausa da']"); set.call(da, ym(7)); da.dispatchEvent(new w.Event("input", { bubbles: true })); da.dispatchEvent(new w.Event("change", { bubbles: true })); await wait(60);
    await click(byText(w, ".sheet .calendario button", "Aggiungi"), 80);
    t("C: modifica, la pausa nuova entra in programma", $$(w, ".sheet .calendario .ag").length === 3 && /senza una fine/.test($(w, ".sheet .calendario").textContent), $(w, ".sheet .calendario").textContent);
    await click($$(w, ".sheet .ft .btn").pop(), 200); await wait(700);
    t("C: modifica, pausa salvata con il pulsante", leggi(w).cfg.funds.find((f) => f.id === "f5").plan.pauses.length === 2);
    await click($(w, ".ovl"));
    /* scheda della Cometa */
    await click($(w, ".fund.cmt"), 150);
    t("C: scheda della Cometa, voci e quote a regime", $$(w, ".sheet .cvoci .inline").length === 2 && /20,00 al mese/.test($(w, ".sheet .cvoci").textContent) && /3,75 al mese/.test($(w, ".sheet .cvoci").textContent) && /a mano/.test($(w, ".sheet .cvoci").textContent), $(w, ".sheet .cvoci").textContent);
    t("C: scheda della Cometa, da parte, al mese, prossima", $$(w, ".sheet .cometsum span").map((e) => e.textContent).join("|") === "Da parte|Al mese|Prossima" && num($$(w, ".sheet .cometsum b")[1].textContent) > 0);
    t("C: scheda della Cometa, niente traguardo", !byText(w, ".sheet button", "Dagli un traguardo"));
    await click($(w, ".sheet .cvoci .inline"), 150);
    t("C: voce della Cometa in modifica", $$(w, ".sheet h3").pop().textContent === "Ricorrenza" && $(w, ".sheet .cometit input.inp").value === "Bollo auto" && $(w, ".sheet .pillrow .chip.on").textContent === "Ogni anno");
    await click($$(w, ".ovl").pop(), 100); await click($(w, ".ovl"), 100);
    await click($(w, "button[aria-label='Aggiungi Stelle']"), 150);
    t("C: con la Cometa gia' fatta il + crea una Stella", $(w, ".sheet h3").textContent === "Nuova Stella");
    await click($(w, ".ovl"));
    /* Piano */
    await click($(w, ".plancard .go"), 150);
    const piano = $(w, ".sheet").textContent;
    t("C: Piano, Cometa fra le Stelle e Investimenti a parte", /Cometa - quota calcolata da sola/.test(piano) && !!byText(w, ".sheet h2", "Agli Investimenti") && /la registro io/.test(piano));
    t("C: Piano, le voci della Cometa non sono fra le spese fisse", !/Bollo auto/.test(piano) && /Netflix/.test(piano));
    t("C: Piano, la ricarica spiegata", /il giorno in cui la Riserva riempie i Fondi/.test(piano));
    await click($$(w, ".sheet .sec").find((e) => e.querySelector("h2").textContent === "Entrate stimate").querySelector(".add"), 150);
    t("C: entrata stimata, Si registra da sola o La registro io", $$(w, ".sheet .incmodo .seg button").map((e) => e.textContent).join("|") === "Si registra da sola|La registro io" && $(w, ".sheet .incmodo .seg .on").textContent === "Si registra da sola");
    t("C: periodicita' ogni N mesi nel selettore", $$(w, ".sheet .seg.grid2 button").map((e) => e.textContent).join("|") === "Ogni mese|Ogni N mesi|Mesi scelti|A settimane");
    await click(byText(w, ".sheet .seg.grid2 button", "Ogni N mesi"), 60);
    t("C: ogni N mesi, campo dei mesi", $(w, ".sheet input[aria-label='Ogni quanti mesi']")?.value === "12");
    await click($$(w, ".ovl").pop(), 100); await click($(w, ".ovl"), 100);
    /* + : niente spese da un fuori conto, incasso collegato */
    await click($(w, ".addb"), 150);
    const nomi = $$(w, ".sheet .dest .nm").map((e) => e.textContent);
    t("C: spesa, non da un fuori conto ma dalla Cometa si'", !nomi.some((n) => /accumulo/.test(n)) && nomi.some((n) => /Ricorrenze/.test(n)), nomi.join());
    await click(byText(w, ".sheet .seg button", "Entrata"), 60);
    t("C: entrata dal +, voce La registro io", /Fatture/.test($(w, ".sheet .dest button.man").textContent) && /incasso del mese/.test($(w, ".sheet .dest button.man").textContent));
    await click($(w, ".ovl"));
    /* Punto */
    await click($(w, ".pointbtn"), 150);
    t("C: Punto, senza gli Investimenti", /senza gli Investimenti/.test($(w, ".sheet").textContent) && !/Piano di accumulo/.test($(w, ".sheet").textContent));
    await click($(w, ".ovl"));
    /* Passato: stimato e arrivato */
    await click(byText(w, ".nb", "Passato"), 150); await click(byText(w, ".content button", "Elenco"), 150);
    t("C: Passato, stimato e arrivato", /stimati 2\.150,00, arrivati 2\.100,00/.test($(w, ".content").textContent));
    await click($$(w, ".content .inline").find((e) => /stimati 2\.150,00/.test(e.textContent)), 150);
    t("C: movimento, stimato e arrivato e correzione", /Stimato 2\.150,00, arrivato 2\.100,00/.test($(w, ".sheet .estline")?.textContent || "") && !!byText(w, ".sheet button", "Correggi l'importo"));
    await click($(w, ".ovl"));
    /* Futuro e Mese per mese */
    await click(byText(w, ".nb", "Futuro"), 200);
    t("C: Futuro, la Cometa nell'elenco delle Stelle", !!$(w, ".starrow.cometrow .tag.comet") && /prossima: Bollo auto/.test($(w, ".starrow.cometrow").textContent));
    await click($(w, ".distbtn"), 250);
    const rigaDi = (n) => $$(w, ".mt tr.it").find((e) => e.querySelector("th .nm").textContent === n);
    t("C: Mese per mese, celle future toccabili per Fondi e Stelle, non per le entrate", rigaDi("Spesa alimentare").querySelectorAll("td.tap").length >= 6 && rigaDi("Fondo emergenze").querySelectorAll("td.tap").length >= 6 && rigaDi("Entrate mensili").querySelectorAll("td.tap").length === 0);
    const segnate = (n) => rigaDi(n).querySelectorAll("td.plan.m-pause, td.plan.m-over, td.plan.m-skip, td.plan.m-from");
    t("C: Mese per mese, pausa ed eccezione segnate", segnate("Auto").length >= 3 && rigaDi("Auto").querySelectorAll("td.m-pause .mk-pause").length >= 2, segnate("Auto").length);
    t("C: Mese per mese, scadenze della Cometa segnate", rigaDi("Ricorrenze").querySelectorAll("td.m-due").length >= 1 && /Bollo auto/.test(rigaDi("Ricorrenze").querySelector("td.m-due").title) && !!rigaDi("Ricorrenze").querySelector("td.m-due .mk-due"));
    t("C: Mese per mese, la Cometa sta fra le Stelle", !!rigaDi("Ricorrenze").closest("tbody.g-stars") && !!rigaDi("Spesa alimentare").closest("tbody.g-funds"));
    await click(rigaDi("Spesa alimentare").querySelectorAll("td.tap")[2], 150);
    t("C: foglio dell'eccezione dal tocco", /^Spesa alimentare - [a-z]{3}-\d\d$/.test($$(w, ".sheet h3").pop().textContent) && $$(w, ".sheet .oversh .opt").map((e) => e.querySelector("b").textContent).join("|") === "Salta questo mese|Importo diverso" && $$(w, ".sheet .ft .btn").pop().disabled);
    await click(byText(w, ".sheet .oversh .opt", "Salta questo mese"), 60);
    await click($$(w, ".sheet .ft .btn").pop(), 200); await wait(700);
    const f1 = leggi(w).cfg.funds.find((f) => f.id === "f1");
    t("C: salta questo mese salvato", f1.plan && f1.plan.over[ym(3)] === 0, JSON.stringify(f1.plan));
    t("C: la cella saltata e' segnata", rigaDi("Spesa alimentare").querySelectorAll("td.tap")[2].classList.contains("m-skip") && rigaDi("Spesa alimentare").querySelectorAll("td.tap")[2].textContent === "salta");
    await click(rigaDi("Spesa alimentare").querySelectorAll("td.tap")[2], 150);
    t("C: sull'eccezione c'e' Togli l'eccezione", !!byText(w, ".sheet .oversh button", "Togli l'eccezione"));
    await click(byText(w, ".sheet .oversh button", "Togli l'eccezione"), 200); await wait(700);
    t("C: eccezione tolta", leggi(w).cfg.funds.find((f) => f.id === "f1").plan.over[ym(3)] == null);
    t("C: la Storia ha preso tutto", ["salta", "tolta l'eccezione"].every((k) => leggi(w).cfg.log.some((x) => x.ref === "f1" && x.text.includes(k))), leggi(w).cfg.log.map((x) => x.text).join(" | "));
  }
}
/* ---------- Lotto D: Passato (media, cerca, maniglia) ---------- */
{ const st = JSON.parse(state);
  const d0 = new Date(); const isoD = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const oggi = isoD(d0); const da = new Date(d0.getFullYear(), d0.getMonth() - 5, 1);
  /* cinque mesi di storico: nessun anno completo, in qualsiasi giorno si lanci */
  st.txs = st.txs.filter((x) => x.date >= isoD(da));
  st.txs.push({ id: "pizza", kind: "out", amount: 25.5, date: oggi, fundId: "f4", note: "Pizzeria da Gino", seq: 100 });
  st.txs.push({ id: "primo", kind: "out", amount: 10, date: isoD(da), fundId: "f1", note: "", seq: 100 });   /* il primo mese conta solo se comincia dal giorno 1 */
  st.cfg.log = [{ id: "l1", at: new Date(d0.getTime() - 3 * 864e5).toISOString(), kind: "amount", ref: "f2", text: "Casa e affitto: da 580,00 al mese a 600,00 al mese" },
    { id: "l2", at: d0.toISOString(), kind: "refill", ref: null, text: "Giorno di ricarica: da giorno 27 a giorno 1" }];
  const w = boot(JSON.stringify(st)); await wait(300); await click($(w, ".splash"), 600);
  const leggiD = () => JSON.parse(w.localStorage.getItem("sestante-v15"));
  const scriviD = async (el, v) => { Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value").set.call(el, v); el.dispatchEvent(new w.Event("input", { bubbles: true })); await wait(80); };
  await click(byText(w, ".nb", "Passato"), 150);
  const pills = () => $$(w, ".avgsel .pills button").map((b) => b.textContent).join(",");
  const titolo = () => $(w, ".sky .per")?.textContent || "";
  t("D: media in mesi, 12 acceso", pills() === "3,6,12,24" && $(w, ".avgsel .pills button.on").textContent === "12" && /Media degli ultimi.*mesi/.test($(w, ".avgsel").textContent));
  await click($(w, ".pchart .avgcol"), 80);
  t("D: media sui mesi completi che ci sono", /^Media mensile, ultimi 5 mesi \(non ce ne sono 12 completi\)$/.test(titolo()) && /per ora 5/.test($(w, ".avgsel").textContent), titolo());
  await click(byText(w, ".avgsel .pills button", "3"), 80);
  t("D: ultimi 3 mesi", titolo() === "Media mensile, ultimi 3 mesi" && !$(w, ".avgshort"), titolo());
  await click(byText(w, ".seg button", "Settimane"), 100);
  t("D: media in settimane 4, 8, 13, 26", pills() === "4,8,13,26" && $(w, ".avgsel .pills button.on").textContent === "13" && /Media delle ultime.*settimane/.test($(w, ".avgsel").textContent), pills());
  await click(byText(w, ".avgsel .pills button", "8"), 60); await click($(w, ".pchart .avgcol"), 80);
  t("D: ultime 8 settimane", titolo() === "Media settimanale, ultime 8 settimane", titolo());
  await click(byText(w, ".seg button", "Anni"), 100);
  t("D: media in anni 1, 2, 3, 5", pills() === "1,2,3,5" && /anni/.test($(w, ".avgsel").textContent), pills());
  t("D: senza un anno completo l'etichetta proiezione annua", $(w, ".avgsel .tag.proj")?.textContent === "proiezione annua" && /proiez\./.test($(w, ".pchart .avgcol").textContent));
  await click($(w, ".pchart .avgcol"), 80);
  t("D: proiezione annua, media mensile per 12", titolo() === "Proiezione annua, media di 5 mesi per 12" && /Saldo annuo/.test($(w, ".content").textContent) && /in proiezione/.test($(w, ".content").textContent), titolo());
  await click(byText(w, ".seg button", "Mesi"), 100);
  t("D: tornando ai mesi resta la scelta di prima", $(w, ".avgsel .pills button.on").textContent === "3");
  /* maniglia */
  const grip = $(w, ".hgrip");
  t("D: maniglia sotto l'istogramma, altezza media", !!grip && grip.getAttribute("role") === "slider" && grip.getAttribute("aria-valuenow") === "1" && $(w, ".pchart > svg").getAttribute("height") === "184" && grip.previousElementSibling === $(w, ".pchart"));
  grip.dispatchEvent(new w.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); await wait(700);
  t("D: altezza alta, salvata sul dispositivo", $(w, ".pchart > svg").getAttribute("height") === "256" && leggiD().cfg.ui.histH === 2 && $(w, ".hgrip").getAttribute("aria-valuetext") === "alta");
  const pe = (type, y) => { const e = new w.MouseEvent(type, { bubbles: true, clientY: y }); e.pointerId = 1; return e; };
  $(w, ".hgrip").dispatchEvent(pe("pointerdown", 300)); $(w, ".hgrip").dispatchEvent(pe("pointermove", 240)); await wait(40);
  t("D: trascinando il grafico segue", $(w, ".pchart > svg").getAttribute("height") === "196" && $(w, ".pchart").classList.contains("drag"), $(w, ".pchart > svg").getAttribute("height"));
  $(w, ".hgrip").dispatchEvent(pe("pointermove", 170)); $(w, ".hgrip").dispatchEvent(pe("pointerup", 170)); await wait(700);
  t("D: al rilascio si aggancia alla più vicina", $(w, ".pchart > svg").getAttribute("height") === "132" && leggiD().cfg.ui.histH === 0 && !$(w, ".pchart").classList.contains("drag"));
  $(w, ".hgrip").dispatchEvent(pe("pointerdown", 300)); $(w, ".hgrip").dispatchEvent(pe("pointerup", 300)); await wait(100);
  t("D: un tocco passa all'altezza successiva", $(w, ".pchart > svg").getAttribute("height") === "184");
  await click(byText(w, ".seg button", "Periodo"), 100);
  t("D: nel periodo a scelta niente maniglia", !$(w, ".hgrip"));
  await click(byText(w, ".seg button", "Mesi"), 100);
  /* cerca */
  const lente = $(w, '.paper .cercabtn[aria-label="Cerca nei movimenti"]');
  t("D: Cerca sulla carta, accanto a Per voce / Elenco; export nella fascia", !!lente && lente.nextElementSibling === $(w, ".pasttools .seg") && !!$(w, '.sky .icobtn[aria-label="Esporta i movimenti"]'));
  await click(lente, 150);
  const tot = () => $(w, ".sheet .cercatot").textContent;
  const meseN = st.txs.filter((x) => (x.kind === "in" || x.kind === "out") && x.date.slice(0, 7) === oggi.slice(0, 7)).length;
  t("D: Cerca, filtri di periodo, tipo e voce", $(w, ".sheet h3").textContent === "Cerca" && $$(w, ".sheet .seg button").length === 2 && $$(w, ".sheet .cercatipo button").map((b) => b.textContent).join("|") === "Tutto|Entrate|Uscite|Modifiche al Piano"
    && $$(w, '.sheet select[aria-label="Voce"] option').length === 1 + st.cfg.funds.length + 1 + st.cfg.incomes.length + 1);
  t("D: Cerca parte dal periodo scelto", tot().startsWith(`${meseN} movimenti`) && /Entrate.*Uscite.*Saldo/.test(tot()), tot());
  await scriviD($(w, ".sheet .cercain input"), "PIZZERIA");
  t("D: Cerca sulla nota, con i conti dei trovati", tot().startsWith("1 movimento") && /Uscite25,50/.test(tot()) && /Saldo-25,50/.test(tot()) && $$(w, ".sheet .cercaris .inline").length === 1 && /Pizzeria da Gino/.test($(w, ".sheet .cercaris").textContent), tot());
  await scriviD($(w, ".sheet .cercain input"), "25,5");
  t("D: Cerca sull'importo", $$(w, ".sheet .cercaris .inline").length === 1 && /Pizzeria/.test($(w, ".sheet .cercaris").textContent));
  await scriviD($(w, ".sheet .cercain input"), "");
  await click(byText(w, ".sheet .seg button", "Tutto lo storico"), 80); await click(byText(w, ".sheet .cercatipo button", "Entrate"), 80);
  const nIn = st.txs.filter((x) => x.kind === "in").length;
  t("D: Cerca, tutto lo storico e solo le entrate", tot().startsWith(`${nIn} movimenti`) && /Uscite0,00/.test(tot()), tot());
  const selV = $(w, '.sheet select[aria-label="Voce"]'); selV.value = "i1"; selV.dispatchEvent(new w.Event("change", { bubbles: true })); await wait(80);
  const nI1 = st.txs.filter((x) => x.incomeId === "i1").length;
  t("D: Cerca per voce", tot().startsWith(`${nI1} moviment`) && $$(w, ".sheet .cercaris .dayh").length === nI1, tot());
  selV.value = ""; selV.dispatchEvent(new w.Event("change", { bubbles: true })); await wait(60);
  await click(byText(w, ".sheet .cercatipo button", "Modifiche al Piano"), 80);
  t("D: Cerca fra le modifiche al Piano", $(w, ".sheet .cercatot .t-s.b").textContent === "2 modifiche al Piano" && !$(w, ".sheet .cercatot .trio3") && $$(w, ".sheet .cercaris .logrow").length === 2 && $$(w, ".sheet .cercaris .logrow")[0].textContent.includes("Giorno di ricarica"), tot());
  await click(byText(w, ".sheet .cercatipo button", "Tutto"), 60); await scriviD($(w, ".sheet .cercain input"), "gino");
  await click($(w, ".sheet .cercaris button.inline"), 150);
  t("D: da un risultato si apre il movimento", !$(w, ".sheet .cercain") && !!$(w, ".sheet"));
  await click($$(w, ".ovl").pop(), 150);
  t("D: tornando la ricerca è ancora lì", $(w, ".sheet .cercain input")?.value === "gino" && tot().startsWith("1 movimento"));
  await scriviD($(w, ".sheet .cercain input"), "zzzz");
  t("D: Cerca, niente di trovato", /Niente di trovato/.test($(w, ".sheet").textContent) && tot().startsWith("0 movimenti"));
  await click($$(w, ".ovl").pop(), 150);
  await click($(w, '[aria-label="Cerca nei movimenti"]'), 150);
  t("D: chiuso e riaperto, Cerca riparte pulito", $(w, ".sheet .cercain input").value === "");
  await click($$(w, ".ovl").pop(), 100);
}
/* ---------- Lotto E: Mese per mese (tabella nuova su buildMonths) ---------- */
{ const d0 = new Date();
  const ymE = (n) => { const m = d0.getFullYear() * 12 + d0.getMonth() + n; return `${Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, "0")}`; };
  const MESI_E = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  const dashE = (y) => `${MESI_E[+y.slice(5, 7) - 1]}-${y.slice(2, 4)}`;
  const mk = () => { const st = JSON.parse(state);
    st.cfg.funds.find((f) => f.id === "f4").plan = { from: null, pauses: [{ from: ymE(2), to: ymE(4) }], over: {} };
    st.cfg.funds.find((f) => f.id === "f5").plan = { from: null, pauses: [], over: { [ymE(3)]: 400, [ymE(6)]: 0 } };
    st.cfg.funds.push({ id: "co", kind: "comet", name: "Ricorrenze", icon: "star", color: "#9A8FC4", rule: { kind: "calendar", value: 0 }, cap: "accumulate", state: "active", star: null });
    st.cfg.funds.push({ id: "pac", name: "ETF mondo", icon: "gain", color: "#6E9DC4", rule: { kind: "calendar", value: 100 }, cap: "accumulate", state: "active", star: null, out: true });
    st.cfg.fixed.push({ id: "x9", name: "Bollo auto", amount: 240, fundId: "co", unit: "month", every: 12, months: null, start: ymE(5) + "-10", until: null, active: true, auto: true, lastApplied: `${ymE(0)}-01` });
    st.cfg.log = [{ id: "l1", at: new Date(d0.getTime() - 2 * 864e5).toISOString(), kind: "amount", ref: "f2", text: "Casa e affitto: da 580,00 al mese a 600,00 al mese" },
      { id: "l2", at: d0.toISOString(), kind: "plan", ref: "f4", text: "Svago e uscite: pausa" }];
    return st; };
  const leggiE = (w) => JSON.parse(w.localStorage.getItem("sestante-v15"));
  { const w = boot(JSON.stringify(mk())); await wait(300); await click($(w, ".splash"), 600);
    await click(byText(w, ".nb", "Futuro"), 200); await click($(w, ".distbtn"), 250);
    const rigaDi = (n) => $$(w, ".mt tr.it").find((e) => e.querySelector("th .nm").textContent === n);
    const nCol = $$(w, ".mt .mh th").length - 1;
    t("E: foglio Mese per mese senza riquadro laterale sul telefono", $(w, ".mpmsheet h3").textContent === "Mese per mese" && !!$(w, ".ovl.mpmovl") && !$(w, ".mpmovl.wide") && !$(w, ".mpm.full") && !$(w, ".mside"));
    t("E: intestazioni nov-26 con effettivo, in corso, piano", $$(w, ".mt .mh th:not(.c0)").every((e) => /^[a-z]{3}-\d\d(effettivo|in corso|piano)$/.test(e.textContent)) && $$(w, ".mt .mh th.now").length === 1
      && $(w, ".mt .mh th.now").textContent === dashE(ymE(0)) + "in corso" && $$(w, ".mt .mh th.plan")[0].textContent === dashE(ymE(1)) + "piano" && $$(w, ".mt .mh th.past").pop().textContent === dashE(ymE(-1)) + "effettivo",
      $$(w, ".mt .mh th").map((e) => e.textContent).join("|"));
    t("E: mesi passati, in corso, Piano in ordine", $$(w, ".mt .mh th:not(.c0)").map((e) => e.className[0]).join("").replace(/p+/g, (x) => x[0]) === "pnp" && $$(w, ".mt .mh th.past").length === 12 && $$(w, ".mt .mh th.plan").length === 12);
    t("E: quattro blocchi con gli Investimenti", $$(w, ".mt tr.grp th").map((e) => e.textContent).join("|") === "Entrate|Ai Fondi|Alle Stelle|Investimenti" && !!rigaDi("ETF mondo").closest("tbody.g-invest") && !!rigaDi("Ricorrenze").closest("tbody.g-stars") && !!rigaDi("Auto").closest("tbody.g-funds") && !!rigaDi("Premio").closest("tbody.g-inc"));
    t("E: ogni blocco ha la riga di totale in testa", $$(w, ".mt tbody.g").every((b) => b.querySelector("tr.grp") === b.querySelectorAll("tr")[1] && b.querySelectorAll("tr.grp td").length === nCol && /\d,\d\d/.test(b.querySelector("tr.grp td.plan").textContent)));
    t("E: cifre con due decimali", $$(w, ".mt td.num").every((e) => e.textContent === "-" || /\d,\d\d$/.test(e.textContent) || /pausa|salta/.test(e.textContent)), $$(w, ".mt td.num").map((e) => e.textContent).find((x) => x !== "-" && !/\d,\d\d$/.test(x) && !/pausa|salta/.test(x)));
    t("E: mese in corso, effettivo su pianificato", /^\d[\d.]*,\d\ddi 300,00$/.test(rigaDi("Spesa alimentare").querySelector("td.now").textContent) && /di [\d.]+,\d\d$/.test($(w, ".mt tbody.g-funds tr.grp td.now").textContent), rigaDi("Spesa alimentare").querySelector("td.now").textContent);
    t("E: righe finali Restano liberi e Riserva a fine mese", $(w, ".mt tr.tot.dl th").textContent === "Restano liberientrate meno assegnazioni" && $(w, ".mt tr.tot.rs th").textContent === "Riserva a fine mesequello che resta sul conto"
      && $$(w, ".mt tr.tot.dl td").length === nCol && $$(w, ".mt tr.tot.rs td").length === nCol && /^piano /.test($(w, ".mt tr.tot.dl td.now small").textContent) && $$(w, ".mt tbody.fin tr.tot").length === 2);
    /* celle segnate e legenda */
    const auto = rigaDi("Auto"), svago = rigaDi("Svago e uscite"), com = rigaDi("Ricorrenze");
    t("E: pausa segnata sui suoi tre mesi", svago.querySelectorAll("td.plan.m-pause").length === 3 && [...svago.querySelectorAll("td.plan.m-pause")].every((e) => e.textContent === "pausa" && !!e.querySelector(".mk-pause") && /^Pausa fino/.test(e.title))
      && svago.querySelectorAll("td.plan")[1].classList.contains("m-pause") && !svago.querySelectorAll("td.plan")[0].classList.contains("m-pause"));
    t("E: importo diverso e mese saltato segnati", auto.querySelectorAll("td.plan")[2].classList.contains("m-over") && auto.querySelectorAll("td.plan")[2].textContent === "400,00" && !!auto.querySelectorAll("td.plan")[2].querySelector(".mk-over")
      && auto.querySelectorAll("td.plan")[5].classList.contains("m-skip") && auto.querySelectorAll("td.plan")[5].textContent === "salta");
    t("E: scadenza di una ricorrenza segnata", com.querySelectorAll("td.plan")[4].classList.contains("m-due") && /Bollo auto 240,00/.test(com.querySelectorAll("td.plan")[4].title) && com.querySelectorAll("td.m-due").length === 1);
    t("E: traguardo raggiunto segnato", $$(w, ".mt tbody.g-stars td.m-done .mk-done").length >= 1, $$(w, ".mt tbody.g-stars td.m-done").length);
    const leg = $$(w, ".mlg > span").map((e) => e.textContent).filter(Boolean);
    t("E: legenda in basso con i soli segni usati", ["pausa", "mese saltato", "importo diverso solo quel mese", "traguardo raggiunto", "scadenza di una ricorrenza"].every((k) => leg.includes(k)) && $$(w, ".mlg .mk").length === leg.filter((x) => !/tocca/.test(x)).length && !leg.includes("non ancora iniziato"), leg.join("|"));
    /* blocchi richiudibili */
    const bFondi = () => $(w, ".mt tbody.g-funds");
    const righe0 = bFondi().querySelectorAll("tr.it").length, tot0 = bFondi().querySelector("tr.grp").textContent;
    await click(bFondi().querySelector("tr.grp th button"), 120); await wait(700);
    t("E: un blocco si chiude e resta il totale", bFondi().classList.contains("shut") && bFondi().querySelectorAll("tr.it").length === 0 && righe0 === 5 && bFondi().querySelector("tr.grp th button").getAttribute("aria-expanded") === "false"
      && bFondi().querySelector("tr.grp").textContent === tot0.replace("Ai Fondi", "Ai Fondi5") && $(w, ".mt tbody.g-stars").querySelectorAll("tr.it").length === 3);
    t("E: blocco chiuso, preferenza del dispositivo", leggiE(w).cfg.collapsed.mFunds === true && leggiE(w).cfg.collapsed.mStars !== true);
    await click(bFondi().querySelector("tr.grp th button"), 120);
    t("E: il blocco si riapre", !bFondi().classList.contains("shut") && bFondi().querySelectorAll("tr.it").length === 5);
    /* celle toccabili */
    t("E: si toccano solo le celle future di Fondi, Stelle e Investimenti", rigaDi("Auto").querySelectorAll("td.tap").length === 12 && rigaDi("Auto").querySelectorAll("td.past.tap, td.now.tap").length === 0 && rigaDi("Premio").querySelectorAll("td.tap").length === 0
      && rigaDi("Ricorrenze").querySelectorAll("td.tap").length === 12 && rigaDi("ETF mondo").querySelectorAll("td.tap").length === 12 && $$(w, ".mt tr.grp td.tap, .mt tr.tot td.tap").length === 0);
    const cella = rigaDi("Spesa alimentare").querySelectorAll("td.tap")[1];
    t("E: la cella dice cosa è, anche a chi non vede", cella.getAttribute("role") === "button" && cella.getAttribute("aria-label") === `Spesa alimentare, ${dashE(ymE(2))}: 300,00`, cella.getAttribute("aria-label"));
    await click(cella, 200);
    t("E: il tocco su una cella futura apre l'eccezione di quel mese", $(w, ".sheet h3").textContent === `Spesa alimentare - ${dashE(ymE(2))}` && !!$(w, ".sheet .oversh") && !$(w, ".mt"));
    await click(byText(w, ".sheet .oversh .opt", "Salta questo mese"), 80); await click($$(w, ".sheet .ft .btn").pop(), 250); await wait(700);
    t("E: eccezione salvata, si torna alla tabella con la cella segnata", leggiE(w).cfg.funds.find((f) => f.id === "f1").plan.over[ymE(2)] === 0 && !!$(w, ".mt") && rigaDi("Spesa alimentare").querySelectorAll("td.tap")[1].classList.contains("m-skip"));
    rigaDi("ETF mondo").querySelectorAll("td.tap")[0].dispatchEvent(new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await wait(200);
    t("E: la cella si apre anche da tastiera", $(w, ".sheet h3").textContent === `ETF mondo - ${dashE(ymE(1))}`);
    await click($$(w, ".ovl").pop(), 150);
    /* orizzonte ed export */
    await click(byText(w, ".mhd .pills button", "6"), 200);
    t("E: orizzonte di 6 mesi dalla tabella", $$(w, ".mt .mh th.plan").length === 6 && leggiE(w) && $(w, ".mhd .pills button.on").textContent === "6");
    await click($(w, '.mhd .icobtn[aria-label="Esporta CSV"]'), 100);
    t("E: export senza errori, tabella ancora lì", !!$(w, ".mt"));
    await click($(w, '.mhd .icobtn[aria-label="Chiudi"]'), 150);
    t("E: il foglio si chiude dalla X", !$(w, ".mpmsheet") && !$(w, ".sheet"));
    await click($(w, ".distbtn"), 200); await click($(w, ".ovl.mpmovl"), 150);
    t("E: e toccando fuori", !$(w, ".mpmsheet"));
  }
  /* schermo largo: riquadro a fianco con "In programma" e la Storia */
  { const w = boot(JSON.stringify(mk()), (q) => ({ matches: /min-width:\s*1100px/.test(q), addEventListener() {}, removeEventListener() {} })); await wait(300); await click($(w, ".splash"), 600);
    await click($(w, ".dbar .dpill"), 250);
    t("E largo: tutta la larghezza, con il riquadro a fianco", !!$(w, ".app.wide .desk.mpmdesk") && !$(w, ".ovl") && !!$(w, ".mpm.full > .mpan .mt") && !!$(w, ".mpm.full > .mside") && $(w, ".mside h3").textContent === "In programma");
    const ev = $$(w, ".mside .ev:not(.st)");
    t("E largo: In programma di tutti i Fondi", ev.length >= 3 && ev[0].querySelector(".evn").textContent === "Svago e uscite" && /^Pausa da /.test(ev[0].querySelector(".ag").textContent) && ev[1].querySelector(".evn").textContent === "Auto" && ev[1].querySelectorAll(".ag").length === 2
      && /400,00 solo a/.test(ev[1].textContent) && /Salta /.test(ev[1].textContent), ev.map((e) => e.textContent).join(" | "));
    t("E largo: scadenze e traguardi dei mesi del Piano", $$(w, ".mside .ev.due").some((e) => /^Ricorrenze/.test(e.textContent) && /Bollo auto 240,00, esce da sola/.test(e.textContent)) && $$(w, ".mside .ev.due").some((e) => /traguardo raggiunto/.test(e.textContent)));
    const st = $$(w, ".mside .ev.st");
    t("E largo: Storia, dalla più recente", /Storia/.test($(w, ".mside h4").textContent) && st.length === 2 && / - Svago e uscite: pausa$/.test(st[0].textContent) && / - Casa e affitto: da 580,00/.test(st[1].textContent), st.map((e) => e.textContent).join(" | "));
    await click(ev[1].querySelector('.icobtn[aria-label^="Togli: Salta"]'), 200); await wait(700);
    t("E largo: una voce si toglie da In programma", leggiE(w).cfg.funds.find((f) => f.id === "f5").plan.over[ymE(6)] == null && leggiE(w).cfg.funds.find((f) => f.id === "f5").plan.over[ymE(3)] === 400
      && $$(w, ".mside .ev:not(.st)")[1].querySelectorAll(".ag").length === 1 && $$(w, ".mside .ev.st").length === 3);
    await click($$(w, ".mside .ev .evn")[0], 200);
    t("E largo: dal nome si apre la scheda del Fondo", $(w, ".sheet h3").textContent === "Svago e uscite");
    await click($$(w, ".ovl").pop(), 150);
    t("E largo: e si torna alla tabella", !!$(w, ".mpm.full .mt"));
  }
}

/* ---------- Lotto G: la plancia su schermo largo ---------- */
{ const d0 = new Date();
  const ymG = (n) => { const m = d0.getFullYear() * 12 + d0.getMonth() + n; return `${Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, "0")}`; };
  const leggiG = (w) => JSON.parse(w.localStorage.getItem("sestante-v15"));
  /* schermo finto: una larghezza che si puo' cambiare, con gli avvisi a chi ascolta */
  const schermo = (width) => { const L = []; const mm = (q) => { const m = /min-width:\s*(\d+)px/.exec(q); const o = { get matches() { return m ? mm.width >= +m[1] : false; },
    addEventListener(_, f) { L.push(f); }, removeEventListener(_, f) { const i = L.indexOf(f); if (i >= 0) L.splice(i, 1); } }; return o; };
    mm.width = width; mm.set = (x) => { mm.width = x; [...L].forEach((f) => f()); }; return mm; };
  const avvia = async (width, st) => { const mm = schermo(width); const w = boot(st || state, mm); await wait(300); await click($(w, ".splash"), 600); return [w, mm]; };
  const st0 = JSON.parse(state);
  st0.cfg.funds.find((f) => f.id === "f4").plan = { from: null, pauses: [{ from: ymG(2), to: ymG(3) }], over: { [ymG(6)]: 250 } };
  const stG = JSON.stringify(st0);
  { const [w] = await avvia(1440, stG);
    t("G: da 1.100 px la plancia, senza barre del telefono", !!$(w, ".app.wide .sky.deck") && !$(w, ".topbar") && !$(w, ".bnav") && !$(w, ".content") && $(w, ".dbar .wordmark").textContent === "sestante");
    const tg = $$(w, '.tgs[role="group"] .tg');
    t("G: tre interruttori con aria-pressed", tg.length === 3 && tg.map((e) => e.textContent).join() === "Passato,Presente,Futuro" && tg.every((e) => e.getAttribute("aria-pressed") === "true") && $(w, ".tgs").getAttribute("aria-label") === "Riquadri visibili");
    t("G: Mese per mese, impostazioni e + Movimento nella fascia", $(w, ".dbar .dpill").textContent === "Mese per mese" && $(w, ".dbar .dpill").getAttribute("aria-pressed") === "false" && !!$(w, '.dbar .icobtn[aria-label="Impostazioni"]') && /Movimento/.test($(w, ".dbar .cta").textContent) && /^Movimento/.test($(w, ".dbar .cta").getAttribute("aria-label")));
    t("G: a sinistra Riserva, nei Fondi, in tutto e Fai il Punto", !!$(w, ".dres .big") && /nei Fondi/.test($(w, ".dres .sub").textContent) && /in tutto/.test($(w, ".dres .sub").textContent) && /Fai il Punto/.test($(w, ".dres .pointbtn").textContent));
    const hits = $$(w, ".dchart .hit");
    t("G: grafico unico, 12 mesi fino a oggi e 12 previsti", hits.length === 24 && $(w, ".dchart").dataset.now === "11" && hits[11].dataset.ym === ymG(0) && hits[0].dataset.ym === ymG(-11) && hits[23].dataset.ym === ymG(12) && hits[11].classList.contains("now") && hits[12].classList.contains("plan"));
    t("G: linea piena fino a oggi, tratteggiata dopo", /^M/.test($(w, ".dchart .lpast").getAttribute("d")) && /^M/.test($(w, ".dchart .lfut").getAttribute("d")) && $(w, ".dchart .lfut").getAttribute("stroke-dasharray") === "5 4" && !$(w, ".dchart .lpast").getAttribute("stroke-dasharray"));
    t("G: barre piene nel passato, tenui nel futuro", $$(w, ".dchart .dcol.past .ba").length > 3 && $$(w, ".dchart .dcol.past .ba").every((e) => e.getAttribute("opacity") === "1") && $$(w, ".dchart .dcol.plan .ba").length === 12 && $$(w, ".dchart .dcol.plan .bb").every((e) => e.getAttribute("opacity") === "0.4"));
    t("G: media, oggi e le due zone", $$(w, ".dchart .avgl line").length === 2 && !!$(w, ".dchart .today") && $$(w, ".dchart .zone").map((e) => e.textContent).join() === "PASSATO,FUTURO");
    t("G: segni sui traguardi delle Stelle", $$(w, ".dchart .mark").length >= 1 && $$(w, ".dchart .mark").every((e) => e.getAttribute("role") === "button" && /metti a fuoco$/.test(e.getAttribute("aria-label"))), $$(w, ".dchart .mark").map((e) => e.getAttribute("aria-label")).join("|"));
    t("G: legenda e comandi del grafico", /Riserva.*prevista.*entra.*esce.*media \d+ mesi/.test($(w, ".dleg").textContent) && $$(w, '.dleg [role="group"]').length === 2 && $$(w, ".dleg .pills button.on").map((e) => e.textContent).join() === "Riserva,12" && $$(w, ".dleg .pills button.on").every((e) => e.getAttribute("aria-pressed") === "true"));
    t("G: valori sull'asse e mesi", $$(w, ".dchart text.ax").length > 20 && $$(w, ".dchart text.ax.on").length === 1 && $(w, ".dchart text.ax.on").textContent === ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"][d0.getMonth()]);
    t("G: ogni mese è un comando con il suo nome", hits.every((e) => e.getAttribute("role") === "button" && e.getAttribute("aria-label").length > 12) && hits[11].getAttribute("tabindex") === "0" && hits[3].getAttribute("tabindex") === "-1" && hits[11].getAttribute("aria-pressed") === "true" && /in corso: Riserva /.test(hits[11].getAttribute("aria-label")) && /previsione: Riserva /.test(hits[14].getAttribute("aria-label")));
    const pan = $$(w, ".desk .pan");
    t("G: tre riquadri con intestazione e due maniglie", pan.length === 3 && pan.map((e) => e.querySelector(".panh b").textContent).join() === "Passato,Presente,Futuro" && pan.every((e) => !!e.querySelector(".pb") && e.getAttribute("aria-label")) && $$(w, '.desk .hand[role="separator"]').length === 2
      && $$(w, ".desk .hand").every((e) => e.getAttribute("tabindex") === "0" && /^Larghezza dei riquadri/.test(e.getAttribute("aria-label"))));
    t("G: Presente e Futuro riusano i pezzi del telefono", !!$(w, ".p-present .plancard") && $$(w, ".p-present .fund").length >= 5 && !!$(w, ".p-future .prev b") && !!$(w, ".p-future .verdict") && $$(w, ".p-future .starrow").length >= 2 && !!$(w, ".p-past .ptrio") && $$(w, ".p-past .pvoci .riga").length >= 3);
    t("G: Passato con il periodo, il passo e la media", $(w, ".p-past .panh .step small").textContent === new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" }).format(d0) && !!$(w, '.p-past .step .icobtn[aria-label="Periodo precedente"]') && $(w, '.p-past .step .icobtn[aria-label="Periodo successivo"]').disabled
      && /rispetto alla media di/.test($(w, ".p-past .pvh").textContent) && /sulla media|come la media/.test($(w, ".p-past .pvoci").textContent));
    /* riquadri accesi e spenti */
    await click(tg[0], 100); await wait(700);
    t("G: un interruttore spegne il suo riquadro", $$(w, ".desk .pan").length === 2 && !$(w, ".p-past") && $$(w, ".tgs .tg")[0].getAttribute("aria-pressed") === "false" && $$(w, ".desk .hand").length === 1);
    t("G: riquadri accesi fra le preferenze del dispositivo", leggiG(w).cfg.ui.picked === true && leggiG(w).cfg.ui.panes.past === false && leggiG(w).cfg.ui.panes.present === true);
    await click($(w, '.p-future .panh .icobtn[aria-label="Chiudi il riquadro Futuro"]'), 100);
    t("G: anche la X del riquadro lo spegne", $$(w, ".desk .pan").length === 1 && !!$(w, ".p-present") && $$(w, ".desk .hand").length === 0);
    await click($$(w, ".tgs .tg")[1], 100);
    t("G: almeno un riquadro resta acceso", $$(w, ".desk .pan").length === 1 && $(w, ".p-present .panh .icobtn").disabled && /Almeno un riquadro/.test($(w, ".toasts")?.textContent || ""));
    await click($$(w, ".tgs .tg")[0], 80); await click($$(w, ".tgs .tg")[2], 100);
    t("G: e si riaccendono", $$(w, ".desk .pan").length === 3);
    /* grafico richiudibile */
    await click($(w, '.dcl[aria-label="Chiudi il grafico"]'), 100); await wait(700);
    t("G: grafico chiuso, tutto su una fascia", !$(w, ".dchart") && !$(w, ".dhero") && !!$(w, ".sky.deck.shut .fascia") && /Riserva.*nei Fondi.*in tutto.*prevista a .*Fai il Punto.*Mostra il grafico/.test($(w, ".fascia").textContent) && leggiG(w).cfg.ui.chart === false, $(w, ".fascia")?.textContent);
    await click(byText(w, ".fascia .dpill", "Mostra il grafico"), 100); await wait(700);
    t("G: e si riapre", !!$(w, ".dchart") && !$(w, ".fascia") && leggiG(w).cfg.ui.chart === true);
    /* un mese scelto sul grafico */
    await click($(w, `.dchart .hit[data-ym="${ymG(-2)}"]`), 120);
    const lungo = (n) => new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" }).format(new Date(d0.getFullYear(), d0.getMonth() + n, 15));
    t("G: un mese passato si sceglie in tutti i riquadri", $(w, ".dchart").dataset.sel === "9" && $(w, ".p-past .step small").textContent === lungo(-2) && /a fine mese la Riserva era/.test($(w, ".p-present .mnote").textContent) && $(w, ".dbar .filtro.mese")?.getAttribute("aria-label") === "Togli il mese scelto: " + lungo(-2));
    await click($(w, '.p-past .step .icobtn[aria-label="Periodo successivo"]'), 100);
    t("G: il passo del Passato muove anche il grafico", $(w, ".dchart").dataset.sel === "10" && $(w, ".p-past .step small").textContent === lungo(-1));
    await click($(w, `.dchart .hit[data-ym="${ymG(2)}"]`), 120);
    t("G: un mese futuro apre la sua scheda nel Futuro", $(w, ".dchart").dataset.sel === "13" && /nel Piano/.test($(w, ".p-future .mcard .mch").textContent) && /Riserva a fine mese/.test($(w, ".p-future .mcard").textContent) && /Svago e uscite: ricarica in pausa/.test($(w, ".p-future .mcard .mev").textContent)
      && /la Riserva prevista è/.test($(w, ".p-present .mnote").textContent), $(w, ".p-future .mcard")?.textContent);
    await click($(w, ".dbar .filtro.mese"), 100);
    t("G: l'etichetta toglie il mese scelto", !$(w, ".filtro.mese") && !$(w, ".mnote") && !$(w, ".mcard") && $(w, ".dchart").dataset.sel === "11" && $(w, ".p-past .step small").textContent === lungo(0));
    /* un Fondo a fuoco */
    const riga = $$(w, ".p-present .fund").find((e) => /Svago e uscite/.test(e.textContent));
    await click(riga, 150);
    t("G: toccare un Fondo lo mette a fuoco, senza aprire fogli", !$(w, ".ovl") && $(w, ".dbar .filtro:not(.mese)")?.getAttribute("aria-label") === "Togli il filtro: Svago e uscite" && /Svago e uscite/.test($(w, ".dres .lbl").textContent) && /Spesa da questo Fondo/.test($(w, ".dres .pointbtn").textContent));
    t("G: il grafico parla del Fondo", /saldo del Fondo.*previsto.*ricarica.*speso/.test($(w, ".dleg").textContent) && $$(w, '.dleg [role="group"]').length === 1 && $$(w, ".dchart .hit").length === 24 && /saldo .*ricarica .*speso /.test($$(w, ".dchart .hit")[10].getAttribute("aria-label"))
      && $$(w, ".dchart .mark").some((e) => /^pausa/.test(e.getAttribute("aria-label"))) && $$(w, ".dchart .mark").some((e) => /^250,00/.test(e.getAttribute("aria-label"))), $$(w, ".dchart .mark").map((e) => e.getAttribute("aria-label")).join("|"));
    t("G: il Passato elenca i suoi movimenti con la somma", /Svago e uscite, /.test($(w, ".p-past .step small").textContent) && /moviment[oi] trovat[oi]/.test($(w, ".p-past .cnt-f").textContent) && /somma/.test($(w, ".p-past .ph4").textContent) && /Ricarica.*Speso.*Avanzo/.test($(w, ".p-past .ptrio").textContent)
      && $$(w, ".p-past .fmov .riga").length === parseInt($(w, ".p-past .cnt-f").textContent, 10) && $(w, ".p-past .cercabtn span").textContent === "Svago e uscite");
    t("G: il Presente apre la sua scheda", !!$(w, ".p-present .sheet.inl") && /In programma/.test($(w, ".p-present .sheet.inl").textContent) && /Pausa da/.test($(w, ".p-present .sheet.inl .progr").textContent) && $(w, ".p-present .panh small").textContent === "Svago e uscite" && !!$(w, ".p-present .backrow"));
    await click(byText(w, ".p-present .sheet.inl .btn", "Riempi"), 150);
    t("G: dalla scheda i fogli si aprono sopra, a pila", !!$(w, ".app.wide > .ovl > .sheet") && /Riempi/.test($(w, ".ovl .sheet h3").textContent));
    await click($(w, '.ovl .sheet .hd .icobtn[aria-label="Chiudi"]'), 120);
    await click($(w, ".dbar .filtro:not(.mese)"), 120);
    t("G: l'etichetta in alto toglie il filtro", !$(w, ".filtro") && !$(w, ".sheet.inl") && /Riserva/.test($(w, ".dleg").textContent) && $$(w, ".p-present .fund").length >= 5 && !!$(w, ".p-past .pvoci"));
    await click($$(w, ".p-future .starrow").find((e) => !e.classList.contains("cometrow")), 150);
    t("G: anche una Stella dal Futuro va a fuoco", !!$(w, ".dbar .filtro") && !!$(w, ".p-present .sheet.inl") && /Stella/.test($(w, ".dres .lbl").textContent) && $$(w, ".dchart .mark").some((e) => /^traguardo/.test(e.getAttribute("aria-label"))));
    w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await wait(100);
    t("G: Esc toglie il filtro", !$(w, ".filtro") && !$(w, ".sheet.inl"));
    await click($(w, ".p-past .pvoci .riga"), 150);
    t("G: anche una voce del Passato", !!$(w, ".dbar .filtro") && !!$(w, ".p-past .fmov, .p-past .empty"));
    await click($(w, ".p-present .backrow"), 100);
    /* fogli come pannello laterale, con la pila di sempre */
    await click($(w, ".dbar .cta"), 150);
    t("G: + Movimento apre il foglio della spesa", !!$(w, ".app.wide > .ovl > .sheet") && !!$(w, ".ovl .keypad"));
    await click($(w, ".ovl"), 120);
    await click($(w, ".p-present .plancard .go"), 150); await click($(w, ".ovl .sheet .rowcmd"), 150);
    t("G: un foglio sopra l'altro", $$(w, ".ovl").length === 1 && !!$(w, ".ovl .sheet"));
    await click($(w, '.ovl .sheet .hd .icobtn[aria-label="Chiudi"]'), 120);
    t("G: chiudendo si torna a quello di prima", /Piano/.test($(w, ".ovl .sheet h3")?.textContent || ""));
    w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await wait(100);
    t("G: Esc chiude il foglio", !$(w, ".ovl"));
    /* Mese per mese a tutta larghezza */
    await click($(w, ".dbar .dpill"), 200);
    t("G: Mese per mese al posto dei riquadri", !!$(w, ".desk.mpmdesk .mpm.full .mt") && !!$(w, ".mpm.full .mside") && !$(w, ".desk .pan") && !$(w, ".ovl") && $(w, ".dbar .dpill").getAttribute("aria-pressed") === "true" && !!$(w, ".sky.deck.slim") && !$(w, ".dhero"));
    await click($(w, ".mt td.plan.tap"), 150);
    t("G: una cella apre il suo foglio di lato, la tabella resta", !!$(w, ".ovl .sheet") && !!$(w, ".desk.mpmdesk .mt"));
    await click($(w, ".ovl"), 120);
    await click($(w, '.mhd .icobtn[aria-label="Chiudi"]'), 150);
    t("G: la X torna ai riquadri", !$(w, ".mpmdesk") && $$(w, ".desk .pan").length === 3 && $(w, ".dbar .dpill").getAttribute("aria-pressed") === "false");
    await click(byText(w, ".p-future .distbtn", "Mese per mese"), 200);
    t("G: si apre anche dal Futuro", !!$(w, ".desk.mpmdesk .mt"));
    await click($$(w, ".tgs .tg")[1], 150);
    t("G: un interruttore riporta ai riquadri senza spegnere", !$(w, ".mpmdesk") && $$(w, ".desk .pan").length === 3);
    t("G: nessun testo con lineetta lunga o punto mediano", !/[\u2014\u00B7]/.test($(w, ".app").textContent));
  }
  /* predefinito sugli schermi piu' stretti: due riquadri */
  { const [w] = await avvia(1180);
    t("G 1180: senza una scelta, Presente e Futuro", $$(w, ".desk .pan").length === 2 && !$(w, ".p-past") && $$(w, ".tgs .tg").map((e) => e.getAttribute("aria-pressed")).join() === "false,true,true");
    await click($$(w, ".tgs .tg")[0], 100);
    t("G 1180: il Passato si accende a richiesta", $$(w, ".desk .pan").length === 3);
  }
  /* la scelta fatta resta dopo il ricaricamento */
  { const s1 = JSON.parse(state); s1.cfg.ui = { chart: false, picked: true, panes: { past: true, present: false, future: true }, widths: [2, 1, 1] };
    const [w] = await avvia(1440, JSON.stringify(s1));
    t("G: preferenze rilette all'avvio", !!$(w, ".fascia") && $$(w, ".desk .pan").length === 2 && !$(w, ".p-present") && /2fr/.test($(w, ".desk").style.gridTemplateColumns), $(w, ".desk").style.gridTemplateColumns);
    await click($$(w, ".p-future .starrow").find((e) => !e.classList.contains("cometrow")), 150);
    t("G: con il Presente spento la scheda del Fondo si apre di lato", !!$(w, ".dbar .filtro") && !!$(w, ".ovl .sheet") && !$(w, ".sheet.inl"));
  }
  /* passaggio fra le due disposizioni senza perdere lo stato */
  { const [w, mm] = await avvia(390);
    t("G: sotto 1.100 px tutto com'era", !$(w, ".app.wide") && !!$(w, ".topbar") && !!$(w, ".bnav") && !$(w, ".deck"));
    await click(byText(w, ".nb", "Futuro"), 150);
    await click($(w, ".distbtn"), 150);
    mm.set(1440); await wait(150);
    t("G: allargando si passa alla plancia", !!$(w, ".app.wide .deck") && !$(w, ".bnav"));
    t("G: Mese per mese aperto resta aperto", !!$(w, ".desk.mpmdesk .mt") && !$(w, ".ovl"));
    mm.set(390); await wait(150);
    t("G: restringendo torna il telefono, sullo stesso tempo e con lo stesso foglio", !$(w, ".app.wide") && byText(w, ".nb.on", "Futuro") && !!$(w, ".ovl.mpmovl .mt"));
    await click($(w, '.mhd .icobtn[aria-label="Chiudi"]'), 120);
    await click($(w, ".addb"), 150); await click(byText(w, ".keypad button", "7"), 60);
    mm.set(1200); await wait(150);
    t("G: il foglio aperto resta com'è, con quello che si era scritto", !!$(w, ".app.wide > .ovl .keypad") && /7/.test($(w, ".ovl .amount .v").textContent));
    mm.set(390); await wait(150);
    t("G: e ritorno", !$(w, ".app.wide") && /7/.test($(w, ".ovl .amount .v").textContent));
  }
  /* primo avvio e blocco: nessuna plancia finche' non c'e' l'app */
  { const mm = schermo(1440); const w = boot(null, mm); await wait(300); await click($(w, ".splash"), 600);
    t("G: primo avvio a schermo largo senza plancia", !$(w, ".app.wide") && !$(w, ".deck") && /Avvio guidato|Comincia|guidat/i.test($(w, ".app").textContent));
  }
}
console.log(`rendering: ${ok} ok, ${ko} falliti`);
process.exit(ko ? 1 : 0);
