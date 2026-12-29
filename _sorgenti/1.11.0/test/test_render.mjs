import fs from "fs";
import { JSDOM } from "jsdom";
const JS = fs.readdirSync("pkg/dist").find((f) => /^sestante-.*\.js$/.test(f));
const code = fs.readFileSync("pkg/dist/" + JS, "utf8");
const state = fs.readFileSync("state.json", "utf8");
let ok = 0, ko = 0;
const t = (n, c, info) => { if (c) ok++; else { ko++; console.log("  FALLITO:", n, info ?? ""); } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function boot(pre) {
  const dom = new JSDOM(`<!doctype html><html><head><meta name="theme-color" content="#0B1822"></head><body><div id="root"></div></body></html>`,
    { runScripts: "dangerously", pretendToBeVisual: true, url: "https://sestante.test/" });
  const w = dom.window;
  if (pre) w.localStorage.setItem("sestante-v15", pre);
  w.URL.createObjectURL = () => "blob:x"; w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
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
  t("barra superiore fissa sul Presente", $(w, ".topbar")?.className.includes("t-present"));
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
  await click($(w, ".plancard"), 120);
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
  t("barra superiore chiara sul Passato", $(w, ".topbar").className.includes("t-past"));
  t("Passato: settimane, mesi, anni, periodo", [...$$(w, ".seg")[0].querySelectorAll("button")].map((b) => b.textContent).join("|") === "Settimane|Mesi|Anni|Periodo");
  t("Passato: per voce o cronologico, export", !!byText(w, ".seg button", "Cronologico") && !!$(w, '.icobtn[aria-label="Esporta i movimenti"]'));
  await click(byText(w, ".seg button", "Cronologico"), 100);
  t("Passato: elenco cronologico per giorno", $$(w, ".dayh").length > 0 && $$(w, ".pad .card .inline").length > 0);
  await click(byText(w, ".seg button", "Per voce"), 60);
  t("Passato: colonna della media ferma", byText(w, ".pchart svg text", "media") !== undefined && $$(w, ".pchart .scr svg g").length === 24);
  t("Passato: selettore 3, 6, 12, 24", $$(w, ".card .pills button").map((b) => b.textContent).join(",") === "3,6,12,24");
  await click(byText(w, ".seg button", "Settimane"), 100);
  t("Passato: 26 settimane", $$(w, ".pchart .scr svg > g").length === 26);
  await click($$(w, ".pchart svg g").find((g) => g.textContent === "media"), 60);
  t("Passato: la media si seleziona", /^Media settimanale/.test($$(w, ".card .t-s.b")[0]?.textContent || ""), $$(w, ".card .t-s.b")[0]?.textContent);
  await click(byText(w, ".seg button", "Periodo"), 100);
  t("Passato: periodo con date e un solo istogramma", $$(w, 'input[type="date"]').length === 2 && !$(w, ".pchart") && $$(w, ".card svg rect").length === 2);
  /* Futuro */
  await click(byText(w, ".nb", "Futuro"), 200);
  t("barra superiore notturna sul Futuro", $(w, ".topbar").className.includes("t-future"));
  t("Futuro: orizzonte 6 12 24", !!$(w, ".ctrls") && byText(w, ".ctrls .pills", "24") !== undefined);
  const labs = $$(w, ".chart text.mon");
  t("Futuro: 13 mesi ruotati in formato lug-26", labs.length === 13 && /^[a-z]{3}-\d\d$/.test(labs[0].textContent) && labs[0].getAttribute("transform").startsWith("rotate(-90"), labs.length);
  await click(byText(w, ".ctrls .pills button", "24"), 100);
  t("Futuro: 25 mesi a 24", $$(w, ".chart text.mon").length === 25);
  t("Futuro: verdetto chiuso, Mese per mese a parte", !$(w, ".verdict .vd") && !!byText(w, ".distbtn", "Mese per mese"));
  await click($(w, ".verdict .vh"), 100);
  t("Futuro: il verdetto si apre con le Stelle", $$(w, ".verdict .vd > div").length >= 2 && !$(w, ".sheet"));
  await click($(w, ".distbtn"), 150);
  t("Mese per mese: quattro sezioni", ["in", "out", "dl", "rs"].every((k) => $(w, "tr.sh." + k)));
  t("Mese per mese: effettivo/pianificato nel mese in corso", $$(w, "td.now .pg").length > 5 && /\/\d/.test($(w, "td.now .pg").textContent));
  t("Mese per mese: gruppi di colonne", !!byText(w, "tr.grp th", "Consuntivo") && !!byText(w, "tr.grp th", "In corso") && !!byText(w, "tr.grp th", "Piano"));
  await click($(w, ".ovl"));
  t("tema di sistema segue la schermata", $(w, 'meta[name="theme-color"]').getAttribute("content") === "#0D1F2E");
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
  t("occhio: legato anche nel Futuro", $(w, ".app").className.includes("hide") && !!$(w, ".pad .eye") && !!$(w, ".num.t-xl.mask"));
  t("Futuro: cielo animato", !!$(w, "canvas.starsbg"));
  await click($(w, ".distbtn"), 150);
  t("Mese per mese: riga In tutto", !!$(w, "tr.sh.tt"));
  await click($(w, ".ovl"));
  await click($(w, ".pad .eye"), 60);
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
  t("Guida a paragrafi", $$(w, ".gch").length === 9 && $$(w, ".gch .gp").length > 25);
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
  await click($(w, ".plancard"), 150);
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
  await click($(w, ".plancard"), 120);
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
  await click($(w, ".plancard"), 150);
  const riga = $$(w, ".sheet .amt input")[0], prima = JSON.stringify(st.cfg);
  if (riga) { await scrivi(riga, "7"); t("Piano: mentre si scrive non si salva", JSON.stringify(JSON.parse(w.localStorage.getItem("sestante-v15")).cfg) === prima); }
  else t("Piano: campo importo presente", false);
}
console.log(`rendering: ${ok} ok, ${ko} falliti`);
process.exit(ko ? 1 : 0);
