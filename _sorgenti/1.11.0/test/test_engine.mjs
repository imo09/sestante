// Export per i test, da aggiungere in fondo a test_src.jsx:
// export { runEngine, applyRefills, applyAutomatic, buildForecast, recDates, recCountIn, incomeOf, migrate, buildDistribution, avgOf, pastCols, percentMoves, refillDates, ymDash, todayISO, isoAt, startPlan, startMoves, refillWindow, importPlan, fileInfo, reassignFund, normState, destMoves, destOf, isSpike, mergeSync, syncStamp, syncSnap, syncEmpty, demoState, eur, eurK, exportPick, noteBook, noteHints, monthlyIncome };
import * as S from "./test_bundle.mjs";
let ok = 0, ko = 0;
const t = (n, c, info) => { if (c) ok++; else { ko++; console.log("  FALLITO:", n, info ?? ""); } };
const near = (a, b, e = 0.011) => Math.abs(a - b) <= e;
const r2 = (v) => Math.round(v * 100) / 100;
const today = S.todayISO();
const mk = (o = {}) => ({ onboarded: true, horizon: 12, refill: { day: 1 }, incomes: [], fixed: [], accounts: [], backup: {}, collapsed: {},
  funds: [
    { id: "f1", name: "Spesa", icon: "basket", rule: { kind: "calendar", value: 300 }, cap: "accumulate", state: "active", star: null },
    { id: "f2", name: "Casa", icon: "home", rule: { kind: "calendar", value: 500 }, cap: "top", state: "active", star: null },
    { id: "s1", name: "Viaggio", icon: "plane", rule: { kind: "calendar", value: 100 }, cap: "accumulate", state: "active", star: { target: 1000, date: S.isoAt(12, 28), after: "stop", start: null } },
  ], ...o });

/* 1. motore */
{ const cfg = mk();
  const E = S.runEngine([{ id: "a", kind: "in", amount: 1000, date: "2026-01-02", seq: 1 },
    { id: "b", kind: "mov", dir: "fill", fundId: "f1", amount: 300, date: "2026-01-03", seq: 10, tag: "refill" },
    { id: "c", kind: "out", amount: 100, date: "2026-01-04", fundId: "f1", seq: 100 },
    { id: "d", kind: "out", amount: 250, date: "2026-01-05", fundId: "f1", seq: 100 }], cfg);
  t("motore: saldo Fondo non sotto zero con copertura", near(E.bal.f1, 0), E.bal.f1);
  t("motore: Riserva copre lo scoperto", near(E.res, 1000 - 300 - 50), E.res);
  t("motore: registro con copertura", E.log.some((l) => l.k === "over" && near(l.v, -50)));
}
/* 2. prima ricarica: niente si sposta dalla Riserva */
{ const cfg = mk();
  const base = [{ id: "p", kind: "adj", amount: 5000, date: today, seq: 0 }];
  const r = S.applyRefills(base, cfg, null);
  t("avvio: nessuna ricarica senza ultima data", r.txs.length === 1, r.txs.length);
  t("avvio: si comincia a contare da oggi", r.lastRefill === today);
  const E = S.runEngine(r.txs, cfg);
  t("avvio: Riserva intatta", near(E.res, 5000) && near(E.inFunds, 0));
}
/* 3. ricariche a calendario, proporzionali se la Riserva non basta */
{ const cfg = mk();
  const last = S.isoAt(-3, 15);
  const r = S.applyRefills([{ id: "p", kind: "adj", amount: 10000, date: S.isoAt(-4, 1), seq: 0 }], cfg, last);
  const n = S.refillDates(cfg, last, today).length;
  t("ricariche: una per ogni giorno di ricarica passato", n === 3 && r.txs.filter((x) => x.tag === "refill" && x.fundId === "f1").length === 3, n);
  const E = S.runEngine(r.txs, cfg);
  t("ricariche: Casa riporta all'importo", near(E.bal.f2, 500), E.bal.f2);
  t("ricariche: Spesa accumula", near(E.bal.f1, 900), E.bal.f1);
  const r2 = S.applyRefills([{ id: "p", kind: "adj", amount: 450, date: S.isoAt(-4, 1), seq: 0 }], cfg, S.isoAt(-1, 15));
  const E2 = S.runEngine(r2.txs, cfg);
  t("ricariche: proporzionali se manca la Riserva", r2.short === 1 && near(E2.res, 0) && near(E2.bal.f1, 150) && near(E2.bal.f2, 250), [E2.res, E2.bal]);
}
/* 4. entrate e spese fisse che si registrano da sole */
{ const cfg = mk({
    incomes: [{ id: "i1", name: "Entrate mensili", amount: 2000, unit: "month", every: 1, months: null, start: S.isoAt(-3, 5), lastApplied: S.isoAt(-3, 5), active: true }],
    fixed: [{ id: "x1", name: "Netflix", amount: 13, fundId: "f1", unit: "month", every: 1, months: null, start: S.isoAt(-3, 10), lastApplied: S.isoAt(-3, 10), active: true }] });
  const a = S.applyAutomatic([], cfg, today);
  const ins = a.txs.filter((x) => x.kind === "in"), outs = a.txs.filter((x) => x.kind === "out");
  t("automatico: tre entrate mensili", ins.length === 3 && ins.every((x) => x.incomeId === "i1"), ins.length);
  t("automatico: tre spese fisse", outs.length === 3 && outs.every((x) => x.fixedId === "x1"), outs.length);
  t("automatico: lastApplied avanza", a.incomes[0].lastApplied > S.isoAt(-1, 1));
}
/* 5. quota delle entrate */
{ const cfg = mk({ funds: [{ id: "q", name: "Risparmio", icon: "piggy", rule: { kind: "percent", value: 10 }, cap: "accumulate", state: "active", star: null }] });
  const mv = S.percentMoves(cfg, 2000, today, 2000, {});
  t("quota: 10% di ogni entrata", mv.length === 1 && near(mv[0].amount, 200));
}
/* 6. proiezione */
{ const cfg = mk({ incomes: [{ id: "i1", name: "Entrate", amount: 2000, unit: "month", every: 1, months: null, start: "2025-01-27", active: true },
    { id: "i2", name: "Premio", amount: 1000, unit: "month", every: 1, months: [6, 12], start: "2025-06-15", active: true }] });
  const E = S.runEngine([{ id: "p", kind: "adj", amount: 1000, date: today, seq: 0 }], cfg);
  const F = S.buildForecast(cfg, E, 12);
  t("proiezione: 13 punti", F.months.length === 13 && F.series.length === 13);
  t("proiezione: etichette lug-26", /^[a-z]{3}-\d\d$/.test(F.series[1].label), F.series[1].label);
  const extra = F.months.slice(1).reduce((s, m) => s + m.inc, 0);
  t("proiezione: premio a giugno e dicembre", near(extra, 2000 * 12 + 2000), extra);
  const st = F.stars.find((x) => x.f.id === "s1");
  t("proiezione: la Stella arriva in 10 mesi", st.monthsNeed === 10, st.monthsNeed);
  t("cadenza: mesi scelti una volta a giugno", S.recCountIn({ start: "2025-06-15", months: [6, 12] }, "2027-06") === 1);
}
/* 7. mese per mese: effettivo e pianificato nel mese in corso */
{ const cfg = mk({ incomes: [{ id: "i1", name: "Entrate", amount: 2000, unit: "month", every: 1, months: null, start: "2025-01-27", active: true }] });
  const txs = [{ id: "p", kind: "adj", amount: 1000, date: today, seq: 0 }, { id: "o", kind: "out", amount: 230, fundId: "f1", date: today, seq: 100 }];
  const E = S.runEngine(txs, cfg); const F = S.buildForecast(cfg, E, 6);
  const D = S.buildDistribution(cfg, F, E, txs);
  const now = D.cols.find((c) => c.kind === "now");
  t("mese per mese: 6 + 1 + 6 colonne", D.cols.length === 13, D.cols.length);
  t("mese per mese: 230/300 su Spesa", near(D.cell(now, "out", "f1"), 230) && near(D.plan("out", "f1"), 300));
  t("mese per mese: pianificato totale", near(D.planTotInc, 2000) && near(D.planTotOut, 900), [D.planTotInc, D.planTotOut]);
  t("mese per mese: delta sull'effettivo", near(D.totInc(now) - D.totOut(now), -230));
}
/* 8. Passato: colonne e media */
{ t("passato: 26 settimane da lunedì", S.pastCols("w").length === 26 && new Date(S.pastCols("w")[25].key + "T12:00:00").getDay() === 1);
  t("passato: 24 mesi e 5 anni", S.pastCols("m").length === 24 && S.pastCols("y").length === 5);
  const flows = [];
  for (let i = 0; i < 400; i++) { const d = new Date(); d.setDate(d.getDate() - i); flows.push({ kind: "out", amount: 10, date: d.toISOString().slice(0, 10) }); }
  const am = S.avgOf(flows, 12, "m"), aw = S.avgOf(flows, 12, "w"), ay = S.avgOf(flows, 3, "y");
  t("media mensile di 10 al giorno", near(am.outv, 304.38, 3), am.outv);
  t("media settimanale", near(aw.outv, 70, 1), aw.outv);
  t("media annua dagli ultimi 3 mesi", near(ay.outv, 3652.5, 40), ay.outv);
  const few = flows.slice(0, 20);
  t("media: da quando ci sono dati", S.avgOf(few, 12, "m").clipped === true && near(S.avgOf(few, 12, "m").outv, 304.38, 3));
  t("media: niente con meno di una settimana", S.avgOf(flows.slice(0, 3), 12, "m") === null);
}
/* 9. migrazione dalla v14 */
{ const old = { cfg: { labels: [{ id: "l1", name: "Stipendio" }], incomeBy: { l1: 1800 }, refill: { day: 1 }, funds: [],
    recurrences: [{ id: "r1", kind: "out", name: "Affitto", amount: 600, fundId: "f1", unit: "month", every: 1, start: "2026-01-05" }] }, txs: [] };
  const m = S.migrate(old);
  t("migrazione: etichette in entrate", m.cfg.incomes.length === 1 && m.cfg.incomes[0].amount === 1800);
  t("migrazione: ricorrenti in uscita in spese fisse", m.cfg.fixed.length === 1 && m.cfg.fixed[0].fundId === "f1");
}

/* 10. codici fissi: due dispositivi nello stesso giorno non raddoppiano */
{ const cfg = mk({ incomes: [{ id: "i1", name: "Entrate", amount: 2000, unit: "month", every: 1, months: null, start: S.isoAt(-2, 5), lastApplied: S.isoAt(-2, 5), active: true }],
    funds: [{ id: "q", name: "Risparmio", icon: "piggy", rule: { kind: "percent", value: 10 }, cap: "accumulate", state: "active", star: null }] });
  const a = S.applyAutomatic([], cfg, today);
  const b = S.applyAutomatic(a.txs, cfg, today);
  t("codici: entrate con codice fisso", a.txs.filter((x) => x.kind === "in").every((x) => /^in-i1-\d{4}-\d\d-\d\d$/.test(x.id)));
  t("codici: la seconda passata non aggiunge niente", b.txs.length === a.txs.length, [a.txs.length, b.txs.length]);
  t("codici: quote legate all'entrata", a.txs.filter((x) => x.tag === "percent").every((x) => x.id.startsWith("pc-q-in-i1-")));
}
/* 11. spostamenti tra buste */
{ const cfg = mk();
  const E = S.runEngine([{ id: "p", kind: "adj", amount: 1000, date: today, seq: 0 },
    { id: "f", kind: "mov", dir: "fill", fundId: "f1", amount: 300, date: today, seq: 10 },
    { id: "x", kind: "mov", dir: "xfer", fromFundId: "f1", fundId: "s1", amount: 50, date: today, seq: 100 }], cfg);
  t("spostamento: dal Fondo alla Stella", near(E.bal.f1, 250) && near(E.bal.s1, 50));
  t("spostamento: la Riserva non cambia", near(E.res, 700) && near(E.netWorth, 1000));
}
/* 12. primo riempimento */
{ const cfg = mk();
  const d = S.isoAt(0, 20);
  const w = S.refillWindow(cfg, d);
  const full = S.startPlan(cfg, cfg.funds.map((f) => ({ id: f.id, value: f.rule.value, star: f.star })), "full", 5000, d);
  const prop = S.startPlan(cfg, cfg.funds.map((f) => ({ id: f.id, value: f.rule.value, star: f.star })), "prop", 5000, d);
  const skip = S.startPlan(cfg, cfg.funds.map((f) => ({ id: f.id, value: f.rule.value, star: f.star })), "skip", 5000, d);
  t("avvio intero: tutte le assegnazioni", near(full.tot, 900) && !full.skip);
  t("avvio in proporzione: parte di mese", prop.tot < 900 && near(prop.tot, r2(300 * w.frac) + r2(500 * w.frac) + r2(100 * w.frac), .05), [prop.tot, w.frac]);
  t("avvio salta la prossima: ricarica vicina", skip.skip === w.next && w.left <= 15, [skip.skip, w.left]);
  const poor = S.startPlan(cfg, cfg.funds.map((f) => ({ id: f.id, value: f.rule.value, star: f.star })), "full", 450, d);
  t("avvio: Riserva corta, tutti in proporzione", poor.short && near(poor.tot, 450));
  const mv = S.startMoves(full, d, true);
  t("avvio: movimenti segnati come avvio", mv.length === 3 && mv.every((x) => x.boot && x.tag === "start" && x.id.startsWith("av-")));
  const cfg2 = mk({ funds: mk().funds.map((f) => ({ ...f, skipRefill: S.isoAt(1, 1) })) });
  const r = S.applyRefills([{ id: "p", kind: "adj", amount: 9000, date: S.isoAt(-1, 1), seq: 0 }], cfg2, S.isoAt(0, 2));
  t("ricarica saltata nel giorno indicato", r.txs.filter((x) => x.tag === "refill" && x.date === S.isoAt(1, 1)).length === 0);
}
/* 13. mese per mese: avvio fuori dalle uscite, spostamenti a parte, fine mese */
{ const cfg = mk({ funds: [...mk().funds, { id: "f3", name: "Svago", icon: "music", rule: { kind: "calendar", value: 100 }, cap: "accumulate", state: "active", star: null }] });
  const txs = [{ id: "p", kind: "adj", amount: 3000, date: S.isoAt(-2, 3), seq: 0 },
    { id: "o1", kind: "out", amount: 40, fundId: "f1", date: S.isoAt(-1, 10), seq: 100 },
    { id: "av", kind: "mov", dir: "fill", fundId: "s1", amount: 100, date: today, seq: 5, tag: "start", boot: true },
    { id: "x1", kind: "mov", dir: "xfer", fromFundId: "f1", fundId: "f3", amount: 30, date: today, seq: 100 },
    { id: "x2", kind: "mov", dir: "xfer", fromFundId: "f1", fundId: "s1", amount: 20, date: today, seq: 100 }];
  const E = S.runEngine(txs, cfg); const F = S.buildForecast(cfg, E, 6); const D = S.buildDistribution(cfg, F, E, txs);
  const now = D.cols.find((c) => c.kind === "now"), prev = D.cols.filter((c) => c.kind === "past").pop();
  t("mese per mese: l'avvio non è un'uscita", near(D.cell(now, "out", "s1"), 20), D.cell(now, "out", "s1"));
  t("mese per mese: spostamenti fra Fondi a parte", near(D.cell(now, "mv", "f3"), 30) && near(D.cell(now, "mv", "f1"), -50) && D.moved.length === 2);
  t("mese per mese: Riserva e totale a fine mese passato", near(D.res(prev), 2960) && near(D.net(prev), 2960), [D.res(prev), D.net(prev)]);
}
/* 14. Importare: Aggiungi con solo i movimenti (l'Unisci di prima) */
{ const cfg = mk({ incomes: [{ id: "i1", name: "Entrate mensili", amount: 2000, unit: "month", every: 1, start: "2026-01-01", active: true }] });
  const mine = [{ id: "a", kind: "out", amount: 12.5, fundId: "f1", date: "2026-03-02", seq: 100 }];
  const file = { cfg: { funds: [{ id: "zz", name: "spesa", icon: "basket", rule: { kind: "calendar", value: 999 } }, { id: "yy", name: "Palestra", icon: "sport", rule: { kind: "calendar", value: 40 } }],
    incomes: [{ id: "w", name: "Entrate mensili" }] }, txs: [
      { id: "a", kind: "out", amount: 12.5, fundId: "f1", date: "2026-03-02" },
      { id: "b", kind: "out", amount: 12.5, fundId: "zz", date: "2026-03-02" },
      { id: "c", kind: "out", amount: 30, fundId: "yy", date: "2026-03-05" },
      { id: "c2", kind: "out", amount: 30, fundId: "yy", date: "2026-03-05" },
      { id: "d", kind: "in", amount: 2000, incomeId: "w", date: "2026-03-01" },
      { id: "e", kind: "adj", amount: 77, date: "2026-03-09" }] };
  const only = { txs: true, plan: false, funds: false, accounts: false, prefs: false };
  const m = S.importPlan({ cfg, txs: mine, lastRefill: "2026-03-01" }, file, only, "add");
  t("aggiungi: doppioni per codice e per impronta", m.sum.dup === 2 && m.sum.add === 3, [m.sum.dup, m.sum.add]);
  t("aggiungi: due spese uguali del file restano due", m.txs.filter((x) => x.fundId === "yy").length === 2);
  t("aggiungi: Fondo riconosciuto dal nome", !m.txs.some((x) => x.fundId === "zz"));
  t("aggiungi: Fondo che serve nasce senza assegnazione", m.sum.created.length === 1 && m.cfg.funds.find((f) => f.id === "yy").rule.value === 0);
  t("aggiungi: entrata riconosciuta, Punto non importato", m.txs.find((x) => x.kind === "in").incomeId === "i1" && m.sum.skipped === 1);
  t("aggiungi: Piano e Fondi di prima intatti", m.cfg.funds.find((f) => f.id === "f1").rule.value === 300 && m.cfg.incomes.length === 1 && m.cfg.refill.day === 1);
  const info = S.fileInfo(file);
  t("file: cosa contiene", info.movimenti === 6 && info.punti === 1 && info.fondi === 2 && info.entrate === 1 && info.conti === 0);
  /* Aggiungi con tutto: entra solo quello che manca, niente cambia */
  const all = { txs: true, plan: true, funds: true, accounts: true, prefs: true };
  const f2 = { ...file, cfg: { ...file.cfg, refill: { day: 15 }, hide: true, accounts: [{ id: "a1", name: "Carta" }],
    fixed: [{ id: "x9", name: "Palestra mensile", amount: 40, fundId: "yy", unit: "month", every: 1, start: "2026-01-03", lastApplied: "2026-01-03" }] } };
  const g = S.importPlan({ cfg, txs: mine, lastRefill: "2026-03-01" }, f2, all, "add");
  t("aggiungi tutto: giorno e impostazioni restano", g.cfg.refill.day === 1 && !g.cfg.hide);
  t("aggiungi tutto: Fondo nuovo con l'assegnazione del file", g.cfg.funds.find((f) => f.id === "yy").rule.value === 40 && g.cfg.funds.find((f) => f.id === "f1").rule.value === 300);
  t("aggiungi tutto: spesa fissa nuova da oggi, conto aggiunto", g.cfg.fixed.length === 1 && g.cfg.fixed[0].lastApplied === today && g.cfg.accounts.length === 1 + (cfg.accounts.length));
}
/* 15. Importare: Sostituisci */
{ const cfg = mk({ accounts: [{ id: "a1", name: "Conto" }], incomes: [{ id: "i1", name: "Entrate mensili", amount: 2000, unit: "month", every: 1, start: "2026-01-01", active: true, lastApplied: today }] });
  const mine = [{ id: "m1", kind: "mov", dir: "fill", fundId: "f2", amount: 500, date: "2026-02-01", seq: 10 }, { id: "m2", kind: "out", amount: 80, fundId: "f2", date: "2026-02-03", seq: 100 }];
  const file = { cfg: { refill: { day: 0 }, hide: true, hints: false, startMode: "full", accounts: [{ id: "b1", name: "Banca" }, { id: "b2", name: "Contanti" }],
      funds: [{ id: "f1", name: "Spesa", icon: "basket", rule: { kind: "calendar", value: 250 }, cap: "top", state: "active", star: null },
        { id: "n1", name: "Regali", icon: "gift", rule: { kind: "calendar", value: 30 }, cap: "accumulate", state: "active", star: null }],
      incomes: [{ id: "q", name: "Stipendio", amount: 1800, unit: "month", every: 1, start: "2026-01-27", active: true, lastApplied: "2026-02-27" }], fixed: [] },
    txs: [{ id: "t1", kind: "out", amount: 20, fundId: "n1", date: "2026-02-10" }, { id: "t2", kind: "adj", amount: 1000, date: "2026-02-11" }, { id: "t3", kind: "in", amount: 1800, incomeId: "q", date: "2026-02-27" }],
    lastRefill: "2026-02-28" };
  const all = { txs: true, plan: true, funds: true, accounts: true, prefs: true };
  const r = S.importPlan({ cfg, txs: mine, lastRefill: today }, file, all, "replace");
  t("sostituisci tutto: movimenti del file, senza scarti", r.txs.length === 2 && r.sum.replaced === 2 && r.sum.skipped === 1);
  t("sostituisci tutto: Piano, conti e impostazioni del file", r.cfg.refill.day === 0 && r.cfg.hide === true && r.cfg.startMode === "full" && r.cfg.accounts.length === 2 && r.cfg.incomes[0].name === "Stipendio");
  t("sostituisci tutto: le regole tengono la loro data", r.cfg.incomes[0].lastApplied === "2026-02-27" && r.lastRefill === "2026-02-28");
  t("sostituisci tutto: Fondi del file, quelli senza storico spariscono", r.cfg.funds.map((f) => f.id).sort().join() === "f1,n1" && r.cfg.funds.find((f) => f.id === "f1").rule.value === 250);
  t("sostituisci tutto: Punto proposto dal totale del file", near(r.point, 2780) && r.pointFrom === "file", r.point);
  /* solo Fondi, Sostituisci: Casa ha storico e si chiude, il residuo torna in Riserva */
  const fo = S.importPlan({ cfg, txs: mine, lastRefill: today }, file, { txs: false, plan: false, funds: true, accounts: false, prefs: false }, "replace");
  const casa = fo.cfg.funds.find((f) => f.id === "f2");
  t("sostituisci Fondi: chi ha storico si chiude", casa && casa.state === "closed" && fo.sum.closed.join() === "Casa" && !fo.cfg.funds.some((f) => f.id === "f3" || f.id === "s1"));
  t("sostituisci Fondi: residuo in Riserva, assegnazioni tenute", fo.txs.some((x) => x.tag === "residual" && x.fundId === "f2" && near(x.amount, 420)) && fo.cfg.funds.find((f) => f.id === "f1").rule.value === 300 && fo.cfg.funds.find((f) => f.id === "n1").rule.value === 0);
  /* solo Piano, Sostituisci: le entrate del file da oggi, i Fondi che il file non conosce senza assegnazione */
  const pl = S.importPlan({ cfg, txs: mine, lastRefill: today }, file, { txs: false, plan: true, funds: false, accounts: false, prefs: false }, "replace");
  t("sostituisci Piano: entrate del file da oggi", pl.cfg.incomes.length === 1 && pl.cfg.incomes[0].lastApplied === today && pl.txs.length === 2);
  t("sostituisci Piano: assegnazioni del file", pl.cfg.funds.find((f) => f.id === "f1").rule.value === 250 && pl.cfg.funds.find((f) => f.id === "f2").rule.value === 0 && pl.cfg.refill.day === 0);
}
/* 16. Eliminare un Fondo */
{ const txs = [
    { id: "r", kind: "mov", dir: "fill", fundId: "f1", amount: 300, date: "2026-01-01", seq: 10, tag: "refill" },
    { id: "o", kind: "out", amount: 50, fundId: "f1", date: "2026-01-02", seq: 100 },
    { id: "x1", kind: "mov", dir: "xfer", fromFundId: "f2", fundId: "f1", amount: 20, date: "2026-01-03", seq: 100 },
    { id: "x2", kind: "mov", dir: "xfer", fromFundId: "f1", fundId: "s1", amount: 10, date: "2026-01-04", seq: 100 },
    { id: "k", kind: "out", amount: 5, fundId: "f2", date: "2026-01-05", seq: 100 }];
  const fixed = [{ id: "z", name: "Abbonamento", fundId: "f1", amount: 9, active: true }];
  const cfg = mk();
  const before = S.runEngine([{ id: "i", kind: "in", amount: 1000, date: "2026-01-01", seq: 1 }, ...txs], cfg);
  const a = S.reassignFund(txs, fixed, "f1", "f2");
  const cfgA = { ...cfg, funds: cfg.funds.filter((f) => f.id !== "f1") };
  const Ea = S.runEngine([{ id: "i", kind: "in", amount: 1000, date: "2026-01-01", seq: 1 }, ...a.txs], cfgA);
  t("elimina verso un Fondo: il saldo lo segue, il totale non cambia", near(Ea.netWorth, before.netWorth) && near(Ea.bal.s1, before.bal.s1) && near(Ea.bal.f2, 235), [Ea.netWorth, before.netWorth, Ea.bal.f2]);
  t("elimina verso un Fondo: spostamento fra le due sparisce, spesa fissa segue", !a.txs.some((x) => x.id === "x1") && a.txs.find((x) => x.id === "x2").fromFundId === "f2" && a.fixed[0].fundId === "f2");
  const b = S.reassignFund(txs, fixed, "f1", null);
  const Eb = S.runEngine([{ id: "i", kind: "in", amount: 1000, date: "2026-01-01", seq: 1 }, ...b.txs], cfgA);
  t("elimina verso la Riserva: ricariche via, spese dalla Riserva", !b.txs.some((x) => x.id === "r") && b.txs.find((x) => x.id === "o").fundId === null && near(Eb.netWorth, before.netWorth));
  t("elimina verso la Riserva: spostamenti diventano riempimento e svuotamento", b.txs.find((x) => x.id === "x1").dir === "empty" && b.txs.find((x) => x.id === "x2").dir === "fill" && !("fromFundId" in b.txs.find((x) => x.id === "x2")));
  t("elimina verso la Riserva: spesa fissa ferma", b.fixed[0].active === false && b.fixed[0].fundId === null);
}
/* 17. Destinazione delle entrate */
{ const cfg = mk({ incomes: [
    { id: "i1", name: "Stipendio", amount: 2000, unit: "month", every: 1, months: null, start: "2026-01-27", active: true, lastApplied: S.isoAt(-2, 28) },
    { id: "i13", name: "Tredicesima", amount: 2000, unit: "month", every: 1, months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((m) => m === +S.isoAt(-1, 15).slice(5, 7)),
      start: S.isoAt(-1, 15).slice(0, 8) + "15", active: true, lastApplied: S.isoAt(-2, 28), dest: [{ fundId: "s1", pct: 40 }, { fundId: "f1", pct: 10 }] }],
    funds: [...mk().funds, { id: "q", name: "Quota", icon: "piggy", rule: { kind: "percent", value: 10 }, cap: "accumulate", state: "active", star: null }] });
  const a = S.applyAutomatic([{ id: "p", kind: "adj", amount: 100, date: S.isoAt(-2, 28), seq: 0 }], cfg, S.todayISO());
  const ds = a.txs.filter((t) => t.tag === "dest");
  const in13 = a.txs.find((t) => t.incomeId === "i13");
  t("destinazione: all'arrivo va a Stella e Fondo", ds.length === 2 && near(ds.find((x) => x.fundId === "s1").amount, 800) && near(ds.find((x) => x.fundId === "f1").amount, 200) && ds.every((x) => x.id.endsWith("-" + in13.id)), ds.map((x) => x.amount));
  const qt = a.txs.filter((t) => t.tag === "percent" && t.id.endsWith("-" + in13.id));
  t("destinazione: le quote % sul resto", qt.length === 1 && near(qt[0].amount, 100), qt.map((x) => x.amount));
  t("entrata con destinazione: non è un picco", !a.born.find((b) => b.incomeId === "i13").spike && !a.born.find((b) => b.incomeId === "i1").spike);
  const noDest = { ...cfg, incomes: cfg.incomes.map((l) => ({ ...l, dest: undefined })) };
  t("tredicesima senza destinazione: picco", S.isSpike(noDest, noDest.incomes[1], 2000) && !S.isSpike(noDest, noDest.incomes[0], 2000));
  const weekly = { ...cfg, incomes: [{ id: "w", name: "Paga", amount: 400, unit: "week", every: 1, months: null, start: "2026-01-02", active: true }] };
  t("entrate settimanali: nessun picco", !S.isSpike(weekly, weekly.incomes[0], 400));
  /* nella proiezione la destinazione e' un'assegnazione */
  const E = S.runEngine([{ id: "z", kind: "adj", amount: 5000, date: "2026-01-01", seq: 0 }], cfg);
  const F = S.buildForecast({ ...cfg, funds: cfg.funds.map((f) => (f.id === "s1" ? { ...f, star: { ...f.star, target: 50000 } } : f)) }, E, 12);
  const m13 = F.months.find((m) => m.ym.slice(5, 7) === S.isoAt(-1, 15).slice(5, 7) && m.m > 0);
  t("proiezione: nel mese della tredicesima la Stella riceve la sua parte", m13 && near(m13.add.s1, 100 + 800), m13 && m13.add.s1);
  const stop = { ...cfg, incomes: cfg.incomes.map((l) => ({ ...l, active: false })) };
  t("entrata ferma: non conta nel Piano", S.monthlyIncome(stop) === 0 && S.buildForecast(stop, E, 6).income === 0);
}
/* 18. Sincronizzazione: date scritte da sole, unione per codice */
{ const cfg = mk({ accounts: [{ id: "a1", name: "Conto" }] });
  const t1 = [{ id: "x", kind: "out", amount: 10, fundId: "f1", date: "2026-01-02" }, { id: "y", kind: "out", amount: 5, fundId: "f1", date: "2026-01-03" }];
  const s0 = S.syncSnap(cfg, t1);
  const t2 = [{ ...t1[0], amount: 12 }, { id: "z", kind: "in", amount: 50, date: "2026-01-04" }];
  const m1 = S.syncStamp(S.syncEmpty(), s0, S.syncSnap(cfg, t2), 1000);
  t("sincronizzazione: modifica, aggiunta ed eliminazione datate", m1.upd["t:x"] === 1000 && m1.upd["t:z"] === 1000 && m1.gone["t:y"] === 1000 && !m1.upd["t:f1"]);
  const m2 = S.syncStamp(m1, S.syncSnap(cfg, t2), S.syncSnap({ ...cfg, horizon: 24 }, t2), 2000);
  t("sincronizzazione: impostazioni comuni datate, occhio no", m2.cfgAt === 2000 && S.syncStamp(m2, S.syncSnap(cfg, t2), S.syncSnap({ ...cfg, hide: true }, t2), 3000).cfgAt === 0 + m2.cfgAt);
  /* A ha modificato x e eliminato y; B ha aggiunto w e modificato x prima di A */
  const A = { cfg, txs: t2, lastPoint: "2026-01-05", lastRefill: "2026-01-01", sync: m1 };
  const B = { cfg: { ...cfg, horizon: 6, funds: [...cfg.funds, { id: "nb", name: "Nuovo", rule: { kind: "calendar", value: 0 }, state: "active" }] },
    txs: [{ ...t1[0], amount: 11 }, t1[1], { id: "w", kind: "out", amount: 7, fundId: "f2", date: "2026-01-06" }], lastPoint: "2026-01-08", lastRefill: "2026-01-01",
    sync: { upd: { "t:x": 500, "t:y": 0, "t:w": 900, "f:nb": 900 }, gone: {}, cfgAt: 900 } };
  const M = S.mergeSync(A, B);
  t("unione: vince la modifica più recente", M.txs.find((x) => x.id === "x").amount === 12);
  t("unione: l'eliminazione arriva, l'aggiunta resta", !M.txs.some((x) => x.id === "y") && M.txs.some((x) => x.id === "w") && M.txs.some((x) => x.id === "z"));
  t("unione: Fondi uniti, impostazioni della modifica più recente", M.cfg.funds.some((f) => f.id === "nb") && M.cfg.horizon === 6 && M.lastPoint === "2026-01-08");
  const M2 = S.mergeSync(M, B);
  t("unione: rifarla non cambia niente", JSON.stringify(M2.txs) === JSON.stringify(M.txs) && M2.cfg.funds.length === M.cfg.funds.length);
}
/* 19. Dati di prova, cifre, esportazione, note */
{ const d = S.demoState();
  const E = S.runEngine(d.txs, d.cfg); const F = S.buildForecast(d.cfg, E, 12);
  const ids = new Set(d.txs.map((x) => x.id));
  t("dati di prova: profilo completo", d.cfg.demo && d.cfg.funds.length === 9 && d.cfg.incomes.length === 2 && d.cfg.fixed.length === 6 && d.txs.length > 300 && ids.size === d.txs.length);
  t("dati di prova: 2.000,00 al mese, tredicesima a dicembre", F.income === 2000 && d.cfg.incomes[1].months.join() === "12" && E.res > 0 && Object.values(E.bal).every((v) => v > -0.005));
  t("dati di prova: alla riapertura niente da recuperare", S.applyAutomatic(d.txs, d.cfg, d.lastRefill).txs.length === d.txs.length);
  t("cifre raggruppate a tre", S.eur(2310) === "2.310,00" && S.eur(-1234567.5) === "-1.234.567,50" && S.eur(999) === "999,00" && S.eurK(2310) === "2.310" && S.eurK(12500) === "12,5k");
  const tx = [{ id: "1", kind: "in", amount: 1, date: "2026-01-05" }, { id: "2", kind: "out", amount: 2, date: "2026-02-05" }, { id: "3", kind: "mov", dir: "fill", amount: 3, date: "2026-03-05" }];
  t("esporta: tutto, entrate, uscite, periodo", S.exportPick(tx, "all").length === 3 && S.exportPick(tx, "in").length === 1 && S.exportPick(tx, "out", "2026-01-01", "2026-01-31").length === 0 && S.exportPick(tx, "all", "2026-03-01", "2026-02-01").length === 1);
  const book = S.noteBook([{ id: "a", kind: "out", note: "Esselunga", amount: 42, date: "2026-01-01" }, { id: "b", kind: "out", note: "Esselunga", amount: 40, date: "2026-02-01" },
    { id: "c", kind: "out", note: "Cinema", amount: 9, date: "2026-02-01" }, { id: "fx-n-2026-01-01", kind: "out", note: "Netflix", amount: 13, fixedId: "n", date: "2026-01-01" }], "out");
  t("note: niente note dal Piano", book.length === 2);
  t("note: importo vicino in cima, testo filtra", S.noteHints(book, "", 9.5)[0].note === "Cinema" && S.noteHints(book, "ess", 0).map((x) => x.note).join() === "Esselunga" && S.noteHints(book, "Esselunga", 0).length === 0);
}
/* 20. Stella in tempo grazie a un'entrata destinata (1.11.0, punti 7-8): 100,00 al mese, traguardo 2.000,00
   a 15 mesi, piu' un'entrata di dicembre da 1.000,00 tutta per la Stella */
{ const star = { id: "st", name: "Viaggio", icon: "plane", rule: { kind: "calendar", value: 100 }, cap: "accumulate", state: "active",
    star: { target: 2000, date: S.isoAt(15, 15), after: "stop", start: null } };
  const dic = { id: "d", name: "Tredicesima", amount: 1000, unit: "month", every: 1, months: [12], start: "2020-12-15", active: true, lastApplied: S.todayISO(),
    dest: [{ fundId: "st", pct: 100 }] };
  const cfg = mk({ funds: [star], incomes: [dic] });
  const E = S.runEngine([{ id: "z", kind: "adj", amount: 5000, date: "2020-01-01", seq: 0 }], cfg);
  for (const H of [6, 12, 24]) {
    const s = S.buildForecast(cfg, E, H).stars[0];
    t("Stella con entrata destinata: in tempo, orizzonte " + H, s.ok === true && s.gap === 0 && s.arriveM <= 15 && s.arriveM >= 10, [s.ok, s.gap, s.arriveM, s.deadline]);
    t("Stella con entrata destinata: la stima a quota costante resta 20 mesi o meno, orizzonte " + H, s.deadline === 15 && s.monthsNeed <= 20);
  }
  /* senza quell'entrata: 1.500,00 alla data, in ritardo, servono 500,00 / 15 in piu' al mese */
  const solo = mk({ funds: [star], incomes: [] });
  for (const H of [6, 12, 24]) {
    const s = S.buildForecast(solo, E, H).stars[0];
    t("Stella senza entrata destinata: in ritardo, orizzonte " + H, s.ok === false && s.arriveM === 20 && near(s.gap, 500 / 15), [s.ok, s.gap, s.arriveM]);
  }
  /* senza assegnazione non arriva mai; gia' raggiunta e' in tempo */
  const ferma = S.buildForecast(mk({ funds: [{ ...star, rule: { kind: "calendar", value: 0 } }], incomes: [] }), E, 12).stars[0];
  t("Stella senza assegnazione: non arriva", ferma.ok === false && ferma.arriveM === Infinity && near(ferma.gap, 2000 / 15), [ferma.arriveM, ferma.gap]);
  const E2 = S.runEngine([{ id: "z", kind: "adj", amount: 5000, date: "2020-01-01", seq: 0 }, { id: "m", kind: "mov", dir: "fill", fundId: "st", amount: 2000, date: "2020-01-02", seq: 10 }], solo);
  const fatta = S.buildForecast(solo, E2, 12).stars[0];
  t("Stella gia' al traguardo: in tempo", fatta.ok === true && fatta.arriveM === 0 && fatta.need === 0 && fatta.gap === 0, [fatta.ok, fatta.arriveM, fatta.need]);
}
console.log(`motore: ${ok} ok, ${ko} falliti`);
process.exit(ko ? 1 : 0);
