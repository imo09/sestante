// Export per i test, da aggiungere in fondo a test_src.jsx:
// export { runEngine, applyRefills, applyAutomatic, buildForecast, recDates, recCountIn, incomeOf, migrate, pastCols, percentMoves, refillDates, ymDash, todayISO, isoAt, startPlan, startMoves, refillWindow, importPlan, fileInfo, reassignFund, normState, destMoves, destOf, isSpike, mergeSync, syncStamp, syncSnap, syncEmpty, demoState, eur, eurK, exportPick, noteBook, noteHints, monthlyIncome, fundPlan, planState, planAmount, planAgenda, planAgendaAll, pauseNow, pauseLabel, planFrom, planAddPause, planDelPause, planSetOver, logDiff, withLog, logAdd, logLine, logFor, monthGot, refillNeeds, cometOf, cometDues, cometQuota, cometItems, cometInfo, cometItem, cometFund, investSummary, incomeMoves, incomeBox, incomeNow, fixIncome, avgPast, AVG_OPTS, buildMonths, MONTH_MARKS, normFund, normUi, cfgShared, ymAdd, addDays, INCOME_DAYS, LOG_MAX, isComet, isOut, incAuto, refillOn, refillCount, searchPast, SEARCH_TYPES, RES_KEY, buildDeck, buildDeckFund, fundFlows, monthEnds, deckPast, CONVERTI_MD };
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
  /* i due mesi prima, più quello in corso se il suo giorno è già passato: vale in qualsiasi giorno del mese */
  const gg = +today.slice(8, 10), nIn = 2 + (gg >= 5 ? 1 : 0), nOut = 2 + (gg >= 10 ? 1 : 0);
  t("automatico: un'entrata per ogni mese già arrivato", ins.length === nIn && ins.every((x) => x.incomeId === "i1"), ins.length);
  t("automatico: una spesa fissa per ogni mese già arrivato", outs.length === nOut && outs.every((x) => x.fixedId === "x1"), outs.length);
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
  /* la tabella di prima (buildDistribution) non c'e' piu': gli stessi casi su buildMonths */
  const D = S.buildMonths(cfg, F, E, txs);
  const now = D.now, g = (k) => D.groups.find((x) => x.key === k);
  t("mese per mese: senza storia, il mese in corso e 6 di Piano", D.cols.length === 7 && D.cols[0].kind === "now" && now === 0, D.cols.length);
  t("mese per mese: 230 di 300 su Spesa", near(g("funds").rows.find((r) => r.id === "f1").cells[now].v, 230) && near(g("funds").rows.find((r) => r.id === "f1").cells[now].plan, 300));
  t("mese per mese: pianificato totale", near(g("inc").tot[now].plan, 2000) && near(g("funds").tot[now].plan + g("stars").tot[now].plan, 900), [g("inc").tot[now], g("funds").tot[now], g("stars").tot[now]]);
  t("mese per mese: restano liberi sull'effettivo", near(D.free[now].v, -230) && near(D.free[now].plan, 1100), D.free[now]);
}
/* 8. Passato: colonne e media */
{ t("passato: 26 settimane da lunedì", S.pastCols("w").length === 26 && new Date(S.pastCols("w")[25].key + "T12:00:00").getDay() === 1);
  t("passato: 24 mesi e 5 anni", S.pastCols("m").length === 24 && S.pastCols("y").length === 5);
  const flows = [];
  for (let i = 0; i < 400; i++) { const d = new Date(); d.setDate(d.getDate() - i); flows.push({ kind: "out", amount: 10, date: d.toISOString().slice(0, 10) }); }
  /* la media di prima (avgOf) non c'e' piu': vale avgPast, solo periodi completi */
  const am = S.avgPast(flows, "m", 12), aw = S.avgPast(flows, "w", 13), ay = S.avgPast(flows, "y", 3);
  t("media mensile di 10 al giorno", am.n === 12 && !am.short && near(am.outv, 304.4, 1), am.outv);
  t("media settimanale", aw.n === 13 && near(aw.outv, 70), aw.outv);
  t("media annua: un anno completo o la proiezione", near(ay.outv, 3655, 12) && (ay.proj ? ay.label === "proiezione annua" && ay.months === 12 : ay.n === 1), [ay.outv, ay.proj]);
  const few = flows.slice(0, 20);
  t("media: con venti giorni niente mesi, ma le settimane complete", S.avgPast(few, "m", 12) === null && S.avgPast(few, "w", 13).short === true && near(S.avgPast(few, "w", 13).outv, 70));
  t("media: niente con meno di una settimana", S.avgPast(flows.slice(0, 3), "m", 12) === null && S.avgPast(flows.slice(0, 3), "w", 4) === null);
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
  const E = S.runEngine(txs, cfg); const F = S.buildForecast(cfg, E, 6); const D = S.buildMonths(cfg, F, E, txs);
  const now = D.now, prev = now - 1, cella = (k, id, i) => D.groups.find((x) => x.key === k).rows.find((r) => r.id === id).cells[i];
  t("mese per mese: l'avvio non è messo da parte nel mese", near(cella("stars", "s1", now).v, 20), cella("stars", "s1", now).v);
  t("mese per mese: gli spostamenti fra Fondi non sono spese", near(cella("funds", "f3", now).v, 0) && near(cella("funds", "f3", now).put, 30) && near(cella("funds", "f1", now).v, 0) && near(cella("funds", "f1", now).put, -50)
    && near(cella("funds", "f1", prev).v, 40), [cella("funds", "f3", now), cella("funds", "f1", now)]);
  t("mese per mese: Riserva e totale a fine mese passato", D.cols[prev].kind === "past" && near(D.res[prev], 2960) && near(D.net[prev], 2960), [D.res[prev], D.net[prev]]);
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
  t("dati di prova: profilo completo", d.cfg.demo && d.cfg.funds.length === 11 && d.cfg.incomes.length === 3 && d.cfg.fixed.length === 8 && d.txs.length > 300 && ids.size === d.txs.length);
  t("dati di prova: 2.000,00 al mese più 400,00 stimati, tredicesima a dicembre", F.income === 2400 && d.cfg.incomes[1].months.join() === "12" && E.res > 0 && Object.values(E.bal).every((v) => v > -0.005));
  t("dati di prova: alla riapertura niente da recuperare", S.applyAutomatic(d.txs, d.cfg, d.lastRefill).txs.length === d.txs.length);
  /* 1.11: Cometa, pausa ed eccezione future, investimento fuori conto, entrata "La registro io", Storia */
  { const ci = S.cometInfo(d.cfg, E), ym0 = today.slice(0, 7);
    t("dati di prova: Cometa con quattro voci, una a mano, saldo e quota positivi", ci && ci.items.length === 4 && ci.items.filter((x) => !x.auto).length === 1 && ci.bal > 0 && ci.quota > 0 && ci.items.every((x) => x.next > today), ci && [ci.bal, ci.quota]);
    t("dati di prova: le ricorrenze passate sono uscite dalla Cometa", d.txs.filter((x) => x.kind === "out" && x.fundId === "c-ricorrenze").length >= 3);
    const sv = d.cfg.funds.find((f) => f.id === "f-svago"), ag = S.planAgenda(sv);
    t("dati di prova: una pausa e un importo diverso, tutti e due futuri", ag.length === 2 && ag[0].kind === "pause" && !ag[0].active && ag[0].from > ym0 && ag[1].kind === "over" && ag[1].ym > ym0 && near(ag[1].amount, 250), JSON.stringify(ag));
    t("dati di prova: la pausa non tocca il mese in corso", !S.pauseNow(sv) && S.planState(sv, ym0).k === "plain");
    const inv = S.investSummary(d.cfg, E);
    t("dati di prova: investimento fuori conto con il valore di oggi", inv.rows.length === 1 && inv.paid > 0 && inv.worth > inv.paid && /^versato [\d.]+,\d\d - vale [\d.]+,\d\d$/.test(inv.rows[0].text) && near(E.invested, inv.paid) && near(E.netWorth, E.res + E.inFunds), inv.rows[0] && inv.rows[0].text);
    const B = S.incomeBox(d.cfg, d.txs), man = B.manual[0];
    t("dati di prova: entrata La registro io con un incasso parziale nel mese", B.manual.length === 1 && man.income.id === "i-lezioni" && man.got > 0 && man.got < man.est && !man.done && man.txs.every((x) => x.date <= today && x.date.slice(0, 7) === ym0), man && man.text);
    t("dati di prova: nessun movimento nel futuro né prima dell'inizio", d.txs.every((x) => x.date <= today));
    const rf = (id) => d.txs.filter((x) => x.tag === "refill" && x.fundId === id), mesi = (l) => new Set(l.map((x) => x.date.slice(0, 7))).size;
    t("dati di prova: una ricarica intera ogni mese per Fondi, Stelle, Cometa e investimento", ["f-spesa", "s-vacanze", "c-ricorrenze", "v-accumulo"].every((id) => rf(id).length >= 13 && mesi(rf(id)) === rf(id).length)
      && rf("f-spesa").every((x) => x.amount === 300) && rf("s-vacanze").every((x) => x.amount === 80), [rf("f-spesa").length, rf("s-vacanze").length]);
    const lg = d.cfg.log;
    t("dati di prova: Storia in ordine di tempo, con pausa, eccezione, valore e ricorrenza", lg.length >= 6 && lg.every((x, i) => !i || lg[i - 1].at <= x.at) && lg.every((x) => x.at.slice(0, 10) <= today) && new Set(lg.map((x) => x.id)).size === lg.length
      && ["note", "amount", "worth", "fixed", "plan"].every((k) => lg.some((x) => x.kind === k)) && S.logFor(d.cfg, "f-svago").length === 2 && S.logFor(d.cfg, "c-ricorrenze").length === 1, lg.map((x) => x.kind).join());
    t("dati di prova: testi senza lineetta lunga né punto mediano", !/[\u2014\u00B7]/.test(JSON.stringify(d.cfg)));
    const M = S.buildMonths(d.cfg, F, E, d.txs);
    t("dati di prova: Mese per mese con i quattro blocchi e le celle segnate", M.groups.map((g) => g.key).join() === "inc,funds,stars,invest" && ["pause", "over", "due"].every((k) => M.legend.some((l) => l.k === k)), M.legend.map((l) => l.k).join());
    t("dati di prova: passano da normState e dalla sincronizzazione senza cambiare", JSON.stringify(S.normState(JSON.parse(JSON.stringify(d))).cfg.funds) === JSON.stringify(JSON.parse(JSON.stringify(d.cfg.funds))));
  }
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
/* ===================== 1.11.0 - Lotto B: motore e dati ===================== */
const ymNow = today.slice(0, 7);
const adj = (v, d) => ({ id: "p" + d, kind: "adj", amount: v, date: d || S.isoAt(-6, 1), seq: 0 });
/* 21. speso sul ciclo di ricarica (punto 13) */
{ const cfg = mk({ refill: { day: 15 }, funds: [...mk().funds, { id: "q", name: "Quota", icon: "piggy", rule: { kind: "percent", value: 10 }, cap: "accumulate", state: "active", star: null }] });
  const w = S.refillWindow(cfg, today);
  const txs = [adj(5000), { id: "a", kind: "out", amount: 10, date: w.prev, fundId: "f1", seq: 100 },
    { id: "b", kind: "out", amount: 20, date: S.addDays(w.prev, -1), fundId: "f1", seq: 100 },
    { id: "c", kind: "out", amount: 5, date: today, fundId: "f1", seq: 100 }, { id: "d", kind: "out", amount: 7, date: today, fundId: "q", seq: 100 },
    { id: "e", kind: "out", amount: 99, date: w.next, fundId: "f1", seq: 100 }];
  const E = S.runEngine(txs, cfg);
  t("ciclo: speso dall'ultima ricarica (compresa) alla prossima (esclusa)", near(E.spentC.f1, 15), E.spentC.f1);
  t("ciclo: vale anche per un Fondo a percentuale", near(E.spentC.q, 7), E.spentC.q);
  t("ciclo: le date del ciclo sono nel motore", E.cycle.prev === w.prev && E.cycle.next === w.next && w.prev <= today && w.next > today, [E.cycle, w]);
  const inMonth = [w.prev, S.addDays(w.prev, -1), today].filter((d) => d.slice(0, 7) === ymNow).length;
  t("ciclo: lo speso del mese di calendario resta a parte", near(E.spentM.f1 || 0, [w.prev, S.addDays(w.prev, -1), today, w.next].reduce((s, d, i) => s + (d.slice(0, 7) === ymNow ? [10, 20, 5, 99][i] : 0), 0)), [E.spentM.f1, inMonth]);
}
/* 22. calendario del Fondo: inizio, pause, eccezioni (punti 16-18) */
{ const ym = (n) => S.isoAt(n, 15).slice(0, 7);
  const f0 = mk().funds[0];
  t("piano: senza plan tutto come prima", S.planState(f0, ym(1)).k === "plain" && near(S.planAmount(f0, ym(1), 300), 300) && S.fundPlan(f0).pauses.length === 0);
  const fp = { ...f0, plan: { from: ym(-1), pauses: [{ from: ym(2), to: ym(3) }], over: { [ym(5)]: 120, [ym(6)]: 0, [ym(3)]: 40 } } };
  t("piano: pausa = 0", S.planState(fp, ym(2)).k === "pause" && S.planAmount(fp, ym(2), 300) === 0);
  t("piano: importo diverso solo quel mese", S.planState(fp, ym(5)).k === "over" && near(S.planAmount(fp, ym(5), 300), 120));
  t("piano: salta = 0", S.planState(fp, ym(6)).k === "skip" && S.planAmount(fp, ym(6), 300) === 0);
  t("piano: l'eccezione vince sulla pausa", near(S.planAmount(fp, ym(3), 300), 40));
  t("piano: prima dell'inizio niente", S.planState({ ...f0, plan: { from: ym(2) } }, ym(1)).k === "before" && S.planAmount({ ...f0, plan: { from: ym(2) } }, ym(2), 300) === 300);
  t("piano: pausa attiva e etichetta", S.pauseNow({ ...f0, plan: { pauses: [{ from: "2027-01", to: "2027-04" }] } }, "2027-02").to === "2027-04"
    && S.pauseLabel({ ...f0, plan: { pauses: [{ from: "2027-01", to: "2027-04" }] } }, "2027-02") === "fino ad apr-27" && S.pauseLabel(f0) === "");
  /* migrazione di star.start */
  const st = { id: "sx", name: "Casa", icon: "home", rule: { kind: "calendar", value: 100 }, cap: "accumulate", state: "active", star: { target: 1000, date: S.isoAt(20, 28), after: "stop", start: S.isoAt(3, 10) } };
  const n = S.normState({ cfg: mk({ funds: [f0, st] }), txs: [] });
  t("migrazione: star.start diventa plan.from", n.cfg.funds[1].plan.from === ym(3) && n.cfg.funds[1].star.start === null, n.cfg.funds[1]);
  t("migrazione: un Fondo senza novita' resta identico", n.cfg.funds[0] === f0 && S.normFund(f0) === f0);
  t("migrazione: anche senza passare da normState l'inizio vale", S.planState(st, ym(2)).k === "before" && S.planState(st, ym(3)).k === "plain");
  /* ricariche */
  const cfg = mk({ funds: [{ ...f0, plan: { pauses: [{ from: ym(-2), to: ym(-2) }], over: { [ym(-1)]: 50 } } }, mk().funds[1]] });
  const r = S.applyRefills([adj(10000)], cfg, S.isoAt(-3, 15));
  const mine = r.txs.filter((x) => x.tag === "refill" && x.fundId === "f1");
  t("ricariche: pausa saltata, eccezione rispettata", mine.length === 2 && near(S.runEngine(r.txs, cfg).bal.f1, 350), mine.map((x) => [x.date, x.amount]));
  t("ricariche: l'altro Fondo non cambia", near(S.runEngine(r.txs, cfg).bal.f2, 500) && r.txs.some((x) => x.tag === "refill" && x.fundId === "f2"));
  const d1 = S.isoAt(1, 1);
  const need = (plan, got) => (S.refillNeeds(mk({ funds: [{ ...f0, plan }] }), { f1: 0 }, d1, got).find((x) => x.id === "f1") || { need: 0 }).need;
  t("ricariche: mese saltato e prima dell'inizio", need({ over: { [ym(1)]: 0 } }) === 0 && need({ from: ym(2) }) === 0 && near(need({ from: ym(1) }), 300));
  t("ricariche: importo diverso, al netto di quanto gia' ricevuto nel mese", near(need({ over: { [ym(1)]: 150 } }), 150) && near(need({ over: { [ym(1)]: 150 } }, { f1: 100 }), 50));
  /* quote e destinazioni */
  const q = { id: "q", name: "Quota", icon: "piggy", rule: { kind: "percent", value: 10 }, cap: "accumulate", state: "active", star: null };
  const pm = (plan, got) => S.percentMoves(mk({ funds: [{ ...q, plan }] }), 2000, today, 5000, {}, "x", got);
  t("quote: in pausa e nel mese saltato niente", pm({ pauses: [{ from: ymNow, to: null }] }).length === 0 && pm({ over: { [ymNow]: 0 } }).length === 0 && near(pm({})[0].amount, 200));
  t("quote: importo diverso = totale del mese", near(pm({ over: { [ymNow]: 350 } })[0].amount, 350) && near(pm({ over: { [ymNow]: 350 } }, { q: 300 })[0].amount, 50) && pm({ over: { [ymNow]: 350 } }, { q: 350 }).length === 0);
  const dm = (plan, got) => S.destMoves(mk({ funds: [{ ...f0, plan }] }), [{ fundId: "f1", pct: 10 }], 2000, today, 5000, {}, "x", got);
  t("destinazioni: pausa, inizio ed eccezione", dm({ pauses: [{ from: ymNow, to: ymNow }] }).length === 0 && dm({ from: ym(1) }).length === 0
    && near(dm({})[0].amount, 200) && near(dm({ over: { [ymNow]: 120 } })[0].amount, 120) && near(dm({ over: { [ymNow]: 500 } })[0].amount, 200), dm({ over: { [ymNow]: 120 } }));
  /* previsione */
  const cf = mk({ incomes: [{ id: "i1", name: "Entrate", amount: 2000, unit: "month", every: 1, months: null, start: "2025-01-27", active: true }],
    funds: [fp, mk().funds[1], { ...mk().funds[2], plan: { from: ym(3) } }] });
  const E = S.runEngine([adj(1000, today)], cf), F = S.buildForecast(cf, E, 12);
  t("previsione: pausa, eccezione e salto mese per mese", near(F.months[1].add.f1, 300) && F.months[2].add.f1 === 0 && near(F.months[3].add.f1, 40) && near(F.months[4].add.f1, 300)
    && near(F.months[5].add.f1, 120) && F.months[6].add.f1 === 0, F.months.slice(1, 7).map((m) => m.add.f1));
  t("previsione: la Riserva tiene conto della pausa", near(F.months[2].res - F.months[1].res, 2000 - 500 - 0), F.months[2].res - F.months[1].res);
  t("previsione: la Stella comincia dal suo mese", F.months[2].add.s1 === 0 && near(F.months[3].add.s1, 100) && F.stars[0].start === 3 && F.stars[0].arriveM === 12, [F.stars[0].start, F.stars[0].arriveM]);
  t("previsione: lo stato del mese e' nei dati", F.months[2].st.f1 === "pause" && F.months[5].st.f1 === "over" && F.months[6].st.f1 === "skip" && F.months[2].st.s1 === "before" && !F.months[4].st.f1);
  t("previsione: il mese tipico non cambia", near(F.monthly(fp), 300) && near(F.totalRefill, 900));
  /* oltre l'orizzonte: la pausa sposta l'arrivo */
  const star = { id: "st", name: "Casa", icon: "home", rule: { kind: "calendar", value: 100 }, cap: "accumulate", state: "active", star: { target: 2000, date: S.isoAt(30, 28), after: "stop", start: null } };
  const lon = (plan) => S.buildForecast(mk({ funds: [{ ...star, plan }] }), S.runEngine([adj(1000, today)], mk({ funds: [star] })), 6).stars[0];
  t("previsione: oltre l'orizzonte senza pausa arriva in 20 mesi", lon(null).arriveM === 20);
  t("previsione: oltre l'orizzonte la pausa di tre mesi sposta l'arrivo a 23", lon({ pauses: [{ from: ym(7), to: ym(9) }] }).arriveM === 23 && lon({ pauses: [{ from: ym(7), to: ym(9) }] }).ok === true, lon({ pauses: [{ from: ym(7), to: ym(9) }] }).arriveM);
  t("previsione: oltre l'orizzonte un importo diverso anticipa", lon({ over: { [ym(10)]: 600 } }).arriveM === 15, lon({ over: { [ym(10)]: 600 } }).arriveM);
  const dead = { ...star, star: { ...star.star, date: S.isoAt(20, 28) } };
  const at = S.buildForecast(mk({ funds: [{ ...dead, plan: { pauses: [{ from: ym(7), to: ym(9) }] } }] }), S.runEngine([adj(1000, today)], mk({ funds: [dead] })), 6).stars[0];
  t("previsione: con la pausa la Stella a 20 mesi e' in ritardo di 300,00", at.ok === false && near(at.gap, 300 / 20), [at.ok, at.gap]);
  /* In programma */
  const g = { ...f0, plan: { from: "2027-08", pauses: [{ from: "2027-02", to: "2027-04" }, { from: "2026-08", to: "2026-09" }], over: { "2027-06": 0, "2027-07": 150, "2026-10": 10 } } };
  const ag = S.planAgenda(g, "2026-12-29").map((x) => x.text);
  t("in programma: testi", ag.join(" | ") === "Pausa da feb-27 ad apr-27, riparte a mag-27 | Salta giu-27 | 150,00 solo a lug-27 | Ricarica da ago-27", ag);
  t("in programma: la pausa in corso", S.planAgenda(g, "2027-03-10")[0].text === "In pausa fino ad apr-27, riparte a mag-27" && S.planAgenda(g, "2027-03-10")[0].active === true);
  t("in programma: quello che e' passato sparisce", S.planAgenda(g, "2027-09-01").length === 0 && S.planAgenda(g, "2027-07-31").length === 2);
  t("in programma: pausa senza fine", S.planAgenda({ ...f0, plan: { pauses: [{ from: "2027-02", to: null }] } }, "2026-12-29")[0].text === "Pausa da feb-27, senza una fine");
  t("in programma: tutti i Fondi", S.planAgendaAll(mk({ funds: [g, mk().funds[1]] }), "2026-12-29").length === 1);
  /* modifiche */
  let p = S.planAddPause(f0, ym(4), ym(2));
  t("pausa: date invertite si raddrizzano", p.pauses.length === 1 && p.pauses[0].from === ym(2) && p.pauses[0].to === ym(4));
  p = S.planAddPause({ ...f0, plan: p }, ym(5), ym(6));
  t("pausa: due pause che si toccano diventano una", p.pauses.length === 1 && p.pauses[0].from === ym(2) && p.pauses[0].to === ym(6), p.pauses);
  p = S.planAddPause({ ...f0, plan: p }, ym(9), null);
  t("pausa: una seconda pausa staccata, senza fine", p.pauses.length === 2 && p.pauses[1].to === null);
  t("pausa: si toglie dal suo primo mese", S.planDelPause({ ...f0, plan: p }, ym(2)).pauses.length === 1);
  const o = S.planSetOver({ ...f0, plan: S.planSetOver(f0, ym(2), 0) }, ym(3), 75.555);
  t("eccezione: salta, importo, e si toglie", o.over[ym(2)] === 0 && near(o.over[ym(3)], 75.56) && S.planSetOver({ ...f0, plan: o }, ym(2), null).over[ym(2)] === undefined);
  t("inizio: si imposta e si toglie", S.planFrom(f0, ym(2)).from === ym(2) && S.planFrom({ ...f0, plan: { from: ym(2) } }, null).from === null);
}
/* 23. Storia (punto 20) */
{ const a = mk({ incomes: [{ id: "i1", name: "Stipendio", amount: 2000, unit: "month", every: 1, months: null, start: "2025-01-27", active: true }],
    fixed: [{ id: "x1", name: "Affitto", amount: 600, fundId: "f2", unit: "month", every: 1, months: null, start: "2025-01-05", active: true }] });
  const txt = (b) => S.logDiff(a, b).map((x) => x.text);
  const ef = (id, patch) => ({ ...a, funds: a.funds.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  t("storia: niente cambia, niente righe", txt({ ...a, hide: true, incomes: a.incomes.map((l) => ({ ...l, lastApplied: today })) }).length === 0);
  t("storia: importo cambiato", txt(ef("f1", { rule: { kind: "calendar", value: 350 } }))[0] === "Spesa: da 300,00 al mese a 350,00 al mese", txt(ef("f1", { rule: { kind: "calendar", value: 350 } })));
  t("storia: Fondo creato", txt({ ...a, funds: [...a.funds, { id: "n", name: "Auto", rule: { kind: "calendar", value: 150 }, state: "active", star: null }] })[0] === "Fondo creato: Auto, 150,00 al mese");
  t("storia: Stella creata", /^Stella creata: Mare, traguardo 1\.500,00, 100,00 al mese$/.test(txt({ ...a, funds: [...a.funds, { id: "n", name: "Mare", rule: { kind: "calendar", value: 100 }, state: "active", star: { target: 1500, date: S.isoAt(12, 1) } }] })[0]));
  t("storia: chiuso ed eliminato", txt(ef("f1", { state: "closed" }))[0] === "Spesa: chiuso" && txt({ ...a, funds: a.funds.filter((f) => f.id !== "s1") })[0] === "Stella eliminata: Viaggio");
  t("storia: pausa", txt(ef("f1", { plan: S.planAddPause(a.funds[0], "2047-02", "2047-04") }))[0] === "Spesa: pausa da feb-47 ad apr-47, riparte a mag-47");
  t("storia: eccezioni", txt(ef("f1", { plan: S.planSetOver(a.funds[0], S.isoAt(2, 1).slice(0, 7), 0) }))[0] === "Spesa: salta " + S.ymDash(S.isoAt(2, 1).slice(0, 7))
    && /^Spesa: 150,00 solo ad? [a-z]{3}-\d\d$/.test(txt(ef("f1", { plan: S.planSetOver(a.funds[0], S.isoAt(2, 1).slice(0, 7), 150) }))[0]));
  t("storia: mese di inizio e traguardo", txt(ef("s1", { plan: S.planFrom(a.funds[2], "2047-03") }))[0] === "Viaggio: ricarica da mar-47"
    && txt(ef("s1", { star: { ...a.funds[2].star, target: 1200 } }))[0] === "Viaggio: traguardo da 1.000,00 a 1.200,00");
  t("storia: entrata stimata cambiata", txt({ ...a, incomes: [{ ...a.incomes[0], amount: 2100 }] })[0] === "Stipendio: stima da 2.000,00 a 2.100,00");
  t("storia: modo dell'entrata", txt({ ...a, incomes: [{ ...a.incomes[0], auto: false }] })[0] === "Stipendio: ora la registro io");
  t("storia: giorno di ricarica", txt({ ...a, refill: { day: 27 } })[0] === "Giorno di ricarica: da giorno 1 a giorno 27" && txt({ ...a, refill: { day: 0 } })[0] === "Giorno di ricarica: da giorno 1 a ultimo giorno del mese");
  t("storia: spesa fissa", txt({ ...a, fixed: [] })[0] === "Spesa fissa eliminata: Affitto" && txt({ ...a, fixed: [{ ...a.fixed[0], amount: 650 }] })[0] === "Affitto: da 600,00 a 650,00");
  t("storia: fuori conto e valore", txt(ef("f1", { out: true }))[0] === "Spesa: ora è fuori conto" && txt(ef("f1", { worth: { v: 5400, at: today } }))[0] === "Spesa: vale 5.400,00");
  const all = S.logDiff(a, { ...ef("f1", { rule: { kind: "percent", value: 12 } }), refill: { day: 5 } });
  t("storia: forma della riga", all.length === 2 && all.every((x) => x.id && x.at && x.text && !/[\u2014\u00B7]/.test(x.text)) && all[0].kind === "amount" && all[0].ref === "f1" && all[1].kind === "refill" && all[1].ref === null, all);
  t("storia: quota in percentuale", all[0].text === "Spesa: da 300,00 al mese a 12% delle entrate", all[0].text);
  const w = S.withLog(a, ef("f1", { rule: { kind: "calendar", value: 350 } }));
  t("storia: withLog aggiunge in coda", w.log.length === 1 && w.log[0].ref === "f1" && S.withLog(a, a) === a);
  let big = a; for (let i = 0; i < 320; i++) big = S.logAdd(big, [S.logLine("note", i % 2 ? "f1" : null, "riga " + i)]);
  t("storia: tetto a 300 righe, restano le ultime", big.log.length === 300 && big.log[299].text === "riga 319" && big.log[0].text === "riga 20");
  t("storia: per un Fondo, dalla piu' recente", S.logFor(big, "f1").length === 150 && S.logFor(big, "f1")[0].text === "riga 319" && S.logFor(big).length === 300);
  t("storia: righe scritte in sincronizzazione come lista", [...S.syncSnap(big, []).keys()].filter((k) => k.startsWith("l:")).length === 300 && !("log" in S.cfgShared(big)) && !("ui" in S.cfgShared({ ...big, ui: {} })));
}
/* 24. Fondo fuori conto (punto 21) */
{ const inv = { id: "pac", name: "Piano di accumulo", icon: "gain", rule: { kind: "calendar", value: 200 }, cap: "accumulate", state: "active", star: null, out: true, worth: { v: 5400, at: today } };
  const cfg = mk({ funds: [mk().funds[0], inv] });
  const txs = [adj(10000), { id: "m1", kind: "mov", dir: "fill", fundId: "pac", amount: 5000, date: S.isoAt(-1, 3), seq: 100, note: "Versamento" },
    { id: "m2", kind: "mov", dir: "fill", fundId: "f1", amount: 300, date: S.isoAt(-1, 3), seq: 10, tag: "refill" }];
  const E = S.runEngine(txs, cfg);
  t("fuori conto: il saldo e' il versato", near(E.bal.pac, 5000) && near(E.invested, 5000));
  t("fuori conto: non entra in 'in tutto' ne' nei Fondi", near(E.netWorth, 5000) && near(E.inFunds, 300) && near(E.res, 4700), [E.netWorth, E.inFunds, E.res]);
  const I = S.investSummary(cfg, E);
  t("fuori conto: versato e valore di oggi", I.rows.length === 1 && I.rows[0].text === "versato 5.000,00 - vale 5.400,00" && near(I.gain, 400) && near(I.worth, 5400) && near(I.paid, 5000) && I.any && I.valued, I);
  t("fuori conto: senza valore resta il versato", S.investSummary(mk({ funds: [{ ...inv, worth: null }] }), E).rows[0].text === "versato 5.000,00" && near(S.investSummary(mk({ funds: [{ ...inv, worth: null }] }), E).worth, 5000));
  const r = S.applyRefills(txs, cfg, S.isoAt(-1, 15));
  t("fuori conto: si ricarica come gli altri", r.txs.some((x) => x.id.startsWith("rf-pac-") && near(x.amount, 200)));
  const F = S.buildForecast(cfg, E, 6);
  t("fuori conto: nella previsione il versato esce da 'in tutto'", near(F.months[3].perFund.pac, 5600) && near(F.months[3].net, E.netWorth - 3 * 500) && near(F.months[3].res, E.res - 3 * 500), [F.months[3].net, F.months[3].res]);
  t("fuori conto: chi non lo usa non cambia", S.runEngine(txs, mk({ funds: [mk().funds[0], { ...inv, out: false }] })).netWorth === 10000 && S.investSummary(mk(), E).any === false);
}
/* 25. Cometa (punti 22-25) */
{ const comet = S.cometFund({ id: "co" });
  t("cometa: un Fondo speciale", S.isComet(comet) && comet.kind === "comet" && comet.star === null && comet.rule.kind === "calendar");
  const it = (id, name, amount, off, every, auto) => ({ ...S.cometItem("co", { id, name, amount, next: S.isoAt(off, 10), every, auto }) });
  const bollo = it("x-bollo", "Bollo", 240, 3, 12), ass = it("x-ass", "Assicurazione", 600, 6, 12);
  t("cometa: voce su una spesa fissa, ogni N mesi", bollo.unit === "month" && bollo.every === 12 && bollo.start === S.isoAt(3, 10) && bollo.fundId === "co" && bollo.auto === true && bollo.lastApplied === today);
  const cfg = mk({ funds: [comet], fixed: [bollo, ass] });
  const tom = S.addDays(today, 1);
  const solo = mk({ funds: [comet], fixed: [bollo] });
  t("cometa: la trova", S.cometOf(cfg).id === "co" && S.cometOf(mk()) === null && S.cometQuota(mk(), 0, tom) === 0);
  const dues = S.cometDues(cfg, tom, S.isoAt(17, 28));
  t("cometa: scadenze in ordine, con le ripetizioni", dues.length === 3 && dues[0].name === "Bollo" && dues[1].date === S.isoAt(6, 10) && dues[2].date === S.isoAt(15, 10), dues);
  /* formula del punto 24: max su k di (somma fino a k - saldo) / ricariche che mancano */
  t("cometa: quota da zero = 840 / 6", near(S.cometQuota(cfg, 0, tom), 140), S.cometQuota(cfg, 0, tom));
  t("cometa: con 300,00 gia' da parte = 540 / 6", near(S.cometQuota(cfg, 300, tom), 90), S.cometQuota(cfg, 300, tom));
  t("cometa: con tutto pronto non chiede niente", S.cometQuota(cfg, 5000, tom) === 0 && S.cometQuota(solo, 2000, tom) === 0);
  t("cometa: guarda avanti piu' di un giro (2.000,00 da parte, 4.200,00 in cinque anni)", S.cometQuota(cfg, 2000, tom) > 0 && S.cometQuota(cfg, 2000, tom) < 70, S.cometQuota(cfg, 2000, tom));
  t("cometa: una sola scadenza vicina = 240 / 3", near(S.cometQuota(solo, 0, tom), 80), S.cometQuota(solo, 0, tom));
  const vicino = mk({ funds: [comet], fixed: [it("a", "Bollo", 500, 1, 12), it("b", "Vacanze", 100, 10, 12)] });
  t("cometa: vince la scadenza piu' esigente", near(S.cometQuota(vicino, 0, tom), 500), S.cometQuota(vicino, 0, tom));
  /* dopo sei quote da 140 tutte e due le scadenze sono pronte */
  let bal = 0; const ok = [];
  for (let m = 1; m <= 6; m++) { bal += S.cometQuota(cfg, bal, S.isoAt(m, 1)); if (m === 3) { ok.push(bal >= 240); bal -= 240; } if (m === 6) { ok.push(bal >= 600 - 0.01); bal -= 600; } }
  t("cometa: ricalcolata a ogni ricarica arriva pronta a ogni scadenza", ok.length === 2 && ok.every(Boolean) && near(bal, 0, 0.05), [ok, bal]);
  const I = S.cometItems(cfg);
  t("cometa: quota a regime per voce", I.length === 2 && I[0].name === "Bollo" && near(I[0].rate, 20) && near(I[1].rate, 50) && I[0].next === S.isoAt(3, 10) && I[0].every === 12 && I[0].months === 3, I.map((x) => [x.rate, x.next]));
  const E0 = S.runEngine([adj(10000)], cfg);
  const info = S.cometInfo(cfg, E0);
  t("cometa: dati della scheda", near(info.quota, 140) && near(info.rate, 70) && info.next.name === "Bollo" && near(info.year, 840) && info.items.length === 2, info);
  /* la ricarica prende la quota calcolata quel giorno */
  const r = S.applyRefills([adj(10000)], cfg, S.isoAt(-1, 15));
  const rf = r.txs.filter((x) => x.tag === "refill");
  t("cometa: la ricarica usa la quota calcolata (840 / 7 ricariche)", rf.length === 1 && rf[0].fundId === "co" && rf[0].date === S.isoAt(0, 1) && near(rf[0].amount, 120), rf);
  t("cometa: in pausa non si ricarica", S.applyRefills([adj(10000)], mk({ funds: [{ ...comet, plan: { pauses: [{ from: ymNow, to: ymNow }] } }], fixed: [bollo, ass] }), S.isoAt(-1, 15)).txs.length === 1);
  /* previsione: le scadenze tolgono l'importo dalla Cometa */
  const F = S.buildForecast(cfg, E0, 12);
  t("cometa: quota di adesso nella previsione", near(F.comet.quota, 140) && near(F.monthly(comet), 140) && near(F.months[1].add.co, 140) && near(F.totalRefill, 140));
  t("cometa: alla scadenza il saldo scende", near(F.months[2].perFund.co, 280) && near(F.months[3].perFund.co, 180) && near(F.months[6].perFund.co, 0, 0.05), F.months.slice(1, 7).map((m) => m.perFund.co));
  t("cometa: le celle con scadenza sono segnate", F.months[3].due.co.length === 1 && F.months[3].due.co[0].name === "Bollo" && F.months[6].due.co[0].amount === 600 && !F.months[4].due.co && F.months[0].due.co.length === 0);
  t("cometa: la Riserva scende delle quote, 'in tutto' delle scadenze", near(F.months[6].res, E0.res - 840, 0.05) && near(F.months[6].net, E0.netWorth - 840) && near(F.months[5].net, E0.netWorth - 240), [F.months[6].res, F.months[6].net]);
  t("cometa: non e' fra le Stelle con traguardo", F.stars.length === 0);
  /* una scadenza che il saldo non copre la paga la Riserva */
  const tardi = mk({ funds: [{ ...comet, plan: { pauses: [{ from: ymNow, to: S.isoAt(4, 1).slice(0, 7) }] } }], fixed: [bollo] });
  const Ft = S.buildForecast(tardi, E0, 6);
  t("cometa: scadenza scoperta, copre la Riserva", near(Ft.months[3].res, E0.res - 240) && Ft.months[3].perFund.co === 0 && Ft.months[3].st.co === "pause", [Ft.months[3].res, Ft.months[3].perFund.co]);
  /* esce da sola oppure spendo a mano */
  const past = (auto) => mk({ funds: [comet], fixed: [{ ...S.cometItem("co", { id: "x1", name: "Palestra", amount: 90, next: S.isoAt(-1, 10), every: 1, auto }), lastApplied: S.isoAt(-2, 1) }] });
  const a1 = S.applyAutomatic([adj(5000)], past(true), today), a2 = S.applyAutomatic([adj(5000)], past(false), today);
  const n1 = a1.txs.filter((x) => x.fixedId === "x1").length;
  t("cometa: 'esce da sola' registra la spesa", n1 >= 1 && a1.txs.find((x) => x.fixedId === "x1").fundId === "co", n1);
  t("cometa: 'spendo a mano' non registra niente ma la data passa", a2.txs.filter((x) => x.kind === "out").length === 0 && a2.fixed[0].lastApplied >= S.isoAt(-1, 10) && a2.changed === true, a2.fixed[0].lastApplied);
  t("cometa: 'spendo a mano' resta fra le scadenze", S.cometDues(past(false), tom, S.isoAt(3, 28)).length >= 2 && S.cometDues(past(false), tom, S.isoAt(3, 28))[0].auto === false);
  t("storia: ricorrenza aggiunta", S.logDiff(mk({ funds: [comet] }), cfg)[0].text === "Ricorrenza aggiunta: Bollo, 240,00 ogni anno" && S.logDiff(mk({ funds: [comet] }), cfg)[0].ref === "co"
    && S.logDiff(mk(), mk({ funds: [...mk().funds, comet] }))[0].text === "Cometa creata: Ricorrenze, quota calcolata da sola");
  t("migrazione: la Cometa passa da normState senza cambiare", JSON.stringify(S.normState({ cfg, txs: [] }).cfg.funds[0]) === JSON.stringify(comet) && S.normState({ cfg, txs: [] }).cfg.fixed[0].every === 12);
}
/* 26. media del Passato (punto 26) */
{ const T = "2026-12-29";
  const days = (from, to, v = 10, kind = "out") => { const o = []; for (let d = from; d <= to; d = S.addDays(d, 1)) o.push({ kind, amount: v, date: d }); return o; };
  const fl = days("2026-03-15", T);
  const m3 = S.avgPast(fl, "m", 3, T);
  t("media mesi: ultimi 3 mesi completi, escluso quello in corso", m3.n === 3 && m3.from === "2026-09-01" && m3.to === "2026-11-30" && near(m3.outv, 910 / 3) && m3.proj === false && m3.short === false, m3);
  t("media mesi: il mese in corso non conta", near(S.avgPast([...fl, { kind: "out", amount: 5000, date: T }], "m", 3, T).outv, 910 / 3) && m3.test("2026-12-01") === false && m3.test("2026-10-10") === true);
  const m12 = S.avgPast(fl, "m", 12, T);
  t("media mesi: con poco storico solo i mesi completi che ci sono, senza estrapolare", m12.n === 8 && m12.asked === 12 && m12.short === true && m12.from === "2026-04-01" && near(m12.outv, 2440 / 8), m12);
  const w4 = S.avgPast(fl, "w", 4, T);
  t("media settimane: ultime 4 complete, da lunedi' a domenica", w4.n === 4 && w4.from === "2026-11-30" && w4.to === "2026-12-27" && near(w4.outv, 70), w4);
  t("media settimane: 26", S.avgPast(fl, "w", 26, T).n === 26 && near(S.avgPast(fl, "w", 26, T).outv, 70));
  const y = S.avgPast(fl, "y", 1, T);
  t("media anni: senza un anno completo, proiezione annua", y.proj === true && y.label === "proiezione annua" && near(y.outv, 2440 / 8 * 12) && y.n === 0 && y.months === 8, y);
  const lungo = days("2024-06-01", T);
  const y2 = S.avgPast(lungo, "y", 2, T);
  t("media anni: solo gli anni completi", y2.n === 1 && y2.from === "2025-01-01" && y2.to === "2025-12-31" && near(y2.outv, 3650) && y2.proj === false && y2.short === true, y2);
  t("media anni: tre anni completi", S.avgPast(days("2023-01-01", T), "y", 3, T).n === 3 && near(S.avgPast(days("2023-01-01", T), "y", 3, T).outv, (365 + 366 + 365) * 10 / 3));
  t("media: senza periodi completi niente", S.avgPast(days("2026-12-10", T), "m", 3, T) === null && S.avgPast(days("2026-12-10", T), "y", 1, T) === null && S.avgPast(days("2026-12-24", T), "w", 4, T) === null && S.avgPast([], "m", 3, T) === null);
  t("media: entrate e uscite separate", near(S.avgPast([...fl, ...days("2026-10-01", "2026-10-31", 100, "in")], "m", 3, T).inv, 3100 / 3));
  t("media: il primo mese conta se lo storico parte dal giorno 1", S.avgPast(days("2026-09-01", T), "m", 6, T).n === 3 && S.avgPast(days("2026-09-02", T), "m", 6, T).n === 2);
  t("media: le finestre del selettore", S.AVG_OPTS.w.join() === "4,8,13,26" && S.AVG_OPTS.m.join() === "3,6,12,24" && S.AVG_OPTS.y.join() === "1,2,3,5");
  t("media: senza data usa oggi", S.avgPast(days(S.isoAt(-5, 1), today), "m", 3).n === 3);
}
/* 27. entrate stimate ed effettive (punti 30-33) */
{ const inc = (o) => ({ id: "i1", name: "Stipendio", amount: 2000, unit: "month", every: 1, months: null, start: S.isoAt(-3, 5), lastApplied: S.isoAt(-3, 5), active: true, ...o });
  const q = { id: "q", name: "Risparmio", icon: "piggy", rule: { kind: "percent", value: 10 }, cap: "accumulate", state: "active", star: null };
  const cfg = mk({ funds: [...mk().funds, q], incomes: [inc({ dest: [{ fundId: "s1", pct: 10 }] })] });
  const a = S.applyAutomatic([adj(1000)], cfg, today);
  const ins = a.txs.filter((x) => x.kind === "in");
  t("entrate: l'automatica conserva la stima", ins.length >= 2 && ins.every((x) => x.est === 2000 && x.amount === 2000 && !x.ok));
  t("entrate: predefinito 'si registra da sola'", S.incAuto(inc()) === true && S.incAuto(inc({ auto: false })) === false && S.incAuto(inc({ auto: true })) === true);
  const man = mk({ funds: cfg.funds, incomes: [inc({ auto: false })] });
  const am = S.applyAutomatic([adj(1000)], man, today);
  t("entrate: 'la registro io' non crea movimenti, la data avanza", am.txs.filter((x) => x.kind === "in").length === 0 && am.incomes[0].lastApplied > S.isoAt(-1, 1) && am.changed === true);
  /* riquadro Entrate del mese */
  const tx = (id, d, o) => ({ id, kind: "in", amount: 2000, est: 2000, date: d, incomeId: "i1", note: "Stipendio", seq: 1, ...o });
  const T = "2026-12-29";
  const box = S.incomeBox(cfg, [tx("a", "2026-12-27"), tx("b", "2026-12-24"), tx("c", "2026-12-23"), tx("d", "2026-12-28", { ok: true }), tx("e", "2026-12-28", { est: undefined }), tx("f", "2026-12-30")], T);
  t("riquadro: le automatiche degli ultimi 5 giorni non ancora confermate", box.auto.map((x) => x.tx.id).join() === "a,b" && box.auto[0].left === 3 && box.auto[1].left === 0 && box.auto[0].name === "Stipendio" && box.show === true, box.auto.map((x) => [x.tx.id, x.left]));
  t("riquadro: giorni di permanenza", S.INCOME_DAYS === 5);
  t("riquadro: vuoto quando non serve", S.incomeBox(cfg, [tx("c", "2026-12-20")], T).show === false);
  const manT = mk({ funds: cfg.funds, incomes: [inc({ auto: false, amount: 1500, start: "2026-01-10" }), inc({ id: "i2", name: "Affitto box", start: "2026-01-10", amount: 100 })] });
  const bm = S.incomeBox(manT, [{ id: "m1", kind: "in", amount: 400, date: "2026-12-05", incomeId: "i1", seq: 1 }, { id: "m0", kind: "in", amount: 900, date: "2026-11-05", incomeId: "i1", seq: 1 }], T);
  t("riquadro: 'la registro io' con arrivato su stimato", bm.manual.length === 1 && near(bm.manual[0].got, 400) && near(bm.manual[0].est, 1500) && bm.manual[0].text === "arrivati 400,00 di 1.500,00 stimati"
    && near(bm.manual[0].p, 400 / 1500) && near(bm.manual[0].left, 1100) && bm.manual[0].done === false && bm.auto.length === 0 && bm.show, bm.manual);
  /* correzione */
  const base = a.txs, last = ins.map((x) => x.id).sort().pop();
  const E0 = S.runEngine(base, cfg);
  const lk = (list) => list.filter((x) => x.kind === "mov" && x.id.endsWith("-" + last));
  t("correzione: prima, destinazione 200,00 e quota 180,00", near(lk(base).find((x) => x.tag === "dest").amount, 200) && near(lk(base).find((x) => x.tag === "percent").amount, 180));
  const fx = S.fixIncome(cfg, base, last, 2500);
  const E1 = S.runEngine(fx.txs, cfg);
  t("correzione: resta scritto stimato e arrivato", fx.tx.amount === 2500 && fx.tx.est === 2000 && fx.tx.ok === true && near(fx.diff, 500) && fx.txs.length === base.length && fx.txs.filter((x) => x.id === last).length === 1);
  t("correzione: destinazioni e quote ricalcolate sull'importo vero", near(lk(fx.txs).find((x) => x.tag === "dest").amount, 250) && near(lk(fx.txs).find((x) => x.tag === "percent").amount, 225) && lk(fx.txs).length === 2, lk(fx.txs));
  t("correzione: la differenza va in Riserva", near(E1.res - E0.res, 500 - 50 - 45) && near(E1.netWorth - E0.netWorth, 500), E1.res - E0.res);
  const giu = S.fixIncome(cfg, base, last, 1500);
  t("correzione: anche al ribasso", near(lk(giu.txs).find((x) => x.tag === "dest").amount, 150) && near(lk(giu.txs).find((x) => x.tag === "percent").amount, 135) && near(S.runEngine(giu.txs, cfg).netWorth - E0.netWorth, -500));
  t("correzione: dopo, il riquadro non la mostra piu'", S.incomeBox(cfg, fx.txs.map((x) => (x.id === last ? { ...x, date: today } : x))).auto.length === 0 && S.fixIncome(cfg, base, "non-esiste", 10) === null);
  /* una rotta data solo quella volta ("Dove va?") resta in proporzione */
  const c2 = mk({ funds: mk().funds, incomes: [inc()] });
  const b2 = [adj(1000), tx("t1", today), { id: "ds-s1-t1", kind: "mov", dir: "fill", fundId: "s1", amount: 400, date: today, seq: 15, tag: "dest" }];
  const f2 = S.fixIncome(c2, b2, "t1", 1000);
  t("correzione: la rotta di quella volta resta in proporzione", f2.moves.length === 1 && near(f2.moves[0].amount, 200) && f2.moves[0].id === "ds-s1-t1", f2.moves);
  /* incasso a mano collegato alla voce: destinazioni della voce e quote */
  const cm = mk({ funds: cfg.funds, incomes: [inc({ auto: false, dest: [{ fundId: "s1", pct: 10 }] })] });
  const t3 = { id: "h1", kind: "in", amount: 800, date: today, incomeId: "i1", note: "Acconto", seq: 1 };
  const mv = S.incomeMoves(cm, [adj(1000), t3], t3, S.destOf(cm, cm.incomes[0]));
  t("incasso a mano: collegato alla voce, muove destinazioni e quote", mv.length === 2 && near(mv[0].amount, 80) && mv[0].tag === "dest" && near(mv[1].amount, 72) && mv[1].tag === "percent", mv);
  /* mese in corso: il maggiore fra arrivato e stima */
  const cn = mk({ incomes: [inc({ start: "2025-01-05" }), inc({ id: "i2", name: "Lezioni", amount: 300, start: "2025-01-05", auto: false })] });
  const now = (g1, g2, extra) => S.incomeNow(cn, { ...(g1 ? { i1: g1 } : {}), ...(g2 ? { i2: g2 } : {}), ...(extra ? { _: extra } : {}) });
  t("mese in corso: senza incassi conta la stima", near(now().val, 2300) && near(now().est, 2300) && now().got === 0);
  t("mese in corso: arrivato piu' della stima, conta l'arrivato", near(now(2000, 450).val, 2450) && near(now(2000, 450).by.i2.val, 450) && near(now(2000, 450).by.i2.est, 300));
  t("mese in corso: arrivato meno della stima, conta la stima", near(now(2000, 100).val, 2300) && near(now(2000, 100).got, 2100));
  t("mese in corso: le entrate non previste si sommano", near(now(2000, 0, 150).val, 2450) && near(now(2000, 0, 150).extra, 150));
  const txn = [adj(1000), { id: "n1", kind: "in", amount: 450, date: today, incomeId: "i2", seq: 1 }];
  const En = S.runEngine(txn, cn), Fn = S.buildForecast(cn, En, 6);
  t("mese in corso: motore e previsione", near(En.inBy.i2, 450) && near(Fn.now.val, 2450) && near(Fn.months[0].inc, 2450) && near(Fn.months[0].incBy.i2, 450) && near(Fn.months[1].inc, 2300) && near(Fn.income, 2300), [Fn.now, Fn.months[0].inc]);
  t("storia: stima aggiornata dalla correzione", S.logDiff(cfg, { ...cfg, incomes: [{ ...cfg.incomes[0], amount: 2500 }] })[0].text === "Stipendio: stima da 2.000,00 a 2.500,00");
}
/* 28. dati di Mese per mese (sezione 7) */
{ const ym = (n) => S.isoAt(n, 15).slice(0, 7);
  const comet = S.cometFund({ id: "co" });
  const inv = { id: "pac", name: "Accumulo", icon: "gain", rule: { kind: "calendar", value: 200 }, cap: "accumulate", state: "active", star: null, out: true };
  const f1 = { ...mk().funds[0], plan: { pauses: [{ from: ym(2), to: ym(3) }], over: { [ym(4)]: 120, [ym(5)]: 0 } } };
  const s1 = { ...mk().funds[2], star: { ...mk().funds[2].star, target: 500 } };
  const cfg = mk({ funds: [f1, mk().funds[1], s1, comet, inv],
    incomes: [{ id: "i1", name: "Stipendio", amount: 2000, unit: "month", every: 1, months: null, start: "2025-01-27", active: true }],
    fixed: [S.cometItem("co", { id: "x1", name: "Bollo", amount: 240, next: S.isoAt(3, 10), every: 12 })] });
  const d1 = S.isoAt(-1, 10), d2 = S.isoAt(-2, 10);
  const txs = [adj(5000, S.isoAt(-2, 2)),
    { id: "e1", kind: "in", amount: 2000, date: d2, incomeId: "i1", seq: 1 }, { id: "e2", kind: "in", amount: 2100, date: d1, incomeId: "i1", seq: 1 }, { id: "e3", kind: "in", amount: 50, date: d1, seq: 1 },
    { id: "o1", kind: "out", amount: 230, date: d1, fundId: "f1", seq: 100 }, { id: "o2", kind: "out", amount: 30, date: d1, fundId: null, seq: 100 },
    { id: "r1", kind: "mov", dir: "fill", fundId: "f1", amount: 300, date: d1, seq: 10, tag: "refill" }, { id: "r2", kind: "mov", dir: "fill", fundId: "s1", amount: 100, date: d1, seq: 10, tag: "refill" },
    { id: "r3", kind: "mov", dir: "fill", fundId: "pac", amount: 200, date: d1, seq: 10, tag: "refill" }, { id: "r4", kind: "mov", dir: "empty", fundId: "s1", amount: 40, date: d1, seq: 100 },
    { id: "o3", kind: "out", amount: 60, date: today, fundId: "f1", seq: 100 }];
  const E = S.runEngine(txs, cfg), F = S.buildForecast(cfg, E, 6);
  const M = S.buildMonths(cfg, F, E, txs);
  const ci = (y) => M.cols.findIndex((c) => c.ym === y);
  const row = (g, id) => M.groups.find((x) => x.key === g).rows.find((r) => r.id === id);
  t("mesi: solo i mesi passati con movimenti, poi in corso, poi il Piano", M.cols.map((c) => c.kind).join() === "past,past,now,plan,plan,plan,plan,plan,plan" && M.now === 2 && M.cols[M.now].ym === ymNow, M.cols.map((c) => c.kind));
  t("mesi: intestazioni nov-26 con effettivo, in corso, piano", M.cols.every((c) => /^[a-z]{3}-\d\d$/.test(c.label)) && M.cols[0].sub === "effettivo" && M.cols[2].sub === "in corso" && M.cols[3].sub === "piano");
  t("mesi: gruppi con totale", M.groups.map((g) => g.key).join() === "inc,funds,stars,invest" && M.groups.map((g) => g.title).join() === "Entrate,Ai Fondi,Alle Stelle,Investimenti" && M.groups.every((g) => g.tot.length === M.cols.length));
  t("mesi: senza Fondi fuori conto niente quarto gruppo", S.buildMonths(mk(), S.buildForecast(mk(), S.runEngine([], mk()), 6), S.runEngine([], mk()), []).groups.length === 3);
  const p = ci(ym(-1));
  t("mesi: passato effettivo, entrate ed extra", near(row("inc", "i1").cells[p].v, 2100) && near(row("inc", "_").cells[p].v, 50) && near(M.groups[0].tot[p].v, 2150));
  t("mesi: passato effettivo, Fondi (speso) e dalla Riserva", near(row("funds", "f1").cells[p].v, 230) && near(row("funds", "f1").cells[p].put, 300) && near(row("funds", "_res").cells[p].v, 30) && near(M.groups[1].tot[p].v, 260));
  t("mesi: passato effettivo, Stelle e Investimenti (messo da parte)", near(row("stars", "s1").cells[p].v, 60) && near(row("invest", "pac").cells[p].v, 200) && row("stars", "co") != null);
  t("mesi: restano liberi = entrate meno assegnazioni", near(M.free[p].v, 2150 - 260 - 60 - 200) && M.free[p].plan === null, M.free[p]);
  const Rp = S.runEngine(txs.filter((x) => x.date <= S.isoAt(-1, 28) || x.date.slice(0, 7) < ymNow), cfg);
  t("mesi: Riserva a fine mese ricostruita", near(M.res[p], Rp.res) && near(M.net[p], Rp.netWorth) && near(M.res[M.now], E.res) && near(M.res[M.now + 1], F.months[1].res), [M.res[p], Rp.res]);
  const n = M.now;
  t("mesi: in corso effettivo e pianificato", near(row("funds", "f1").cells[n].v, 60) && near(row("funds", "f1").cells[n].plan, 300) && near(row("inc", "i1").cells[n].plan, 2000) && near(row("inc", "i1").cells[n].val, 2000)
    && near(M.groups[1].tot[n].plan, 800) && near(M.groups[0].tot[n].val, 2000), [row("funds", "f1").cells[n], M.groups[1].tot[n]]);
  t("mesi: in corso, restano liberi pianificato", near(M.free[n].plan, 2000 - 800 - 100 - F.monthly(comet, ymNow) - 200) && near(M.free[n].v, 0 - 60), M.free[n]);
  t("mesi: futuro dal Piano", near(row("funds", "f1").cells[n + 1].v, 300) && near(row("inc", "i1").cells[n + 1].v, 2000) && near(M.groups[0].tot[n + 1].v, 2000) && near(M.free[n + 1].v, 2000 - Object.values(F.months[1].add).reduce((s, v) => s + v, 0)));
  const c = (id, g, k) => row(g, id).cells[n + k];
  t("mesi: segno di pausa", c("f1", "funds", 2).marks.join() === "pause" && c("f1", "funds", 2).v === 0 && /^Pausa fino ad? [a-z]{3}-\d\d$/.test(c("f1", "funds", 2).note) && c("f1", "funds", 1).marks.length === 0);
  t("mesi: segno di importo diverso e di salto", c("f1", "funds", 4).marks.join() === "over" && near(c("f1", "funds", 4).v, 120) && c("f1", "funds", 4).note === "Solo questo mese: 120,00" && c("f1", "funds", 5).marks.join() === "skip");
  t("mesi: segno di traguardo raggiunto", F.arrive.s1 === 5 && c("s1", "stars", 5).marks.includes("done") && !c("s1", "stars", 4).marks.includes("done") && c("s1", "stars", 6).marks.includes("done") && c("s1", "stars", 6).v === 0, [F.arrive.s1, c("s1", "stars", 5)]);
  t("mesi: segno di scadenza di una ricorrenza", c("co", "stars", 3).marks.includes("due") && c("co", "stars", 3).due[0].name === "Bollo" && c("co", "stars", 3).note === "Bollo 240,00" && !c("co", "stars", 2).marks.includes("due"));
  t("mesi: legenda dei segni usati", M.legend.map((x) => x.k).join() === "pause,skip,over,done,due" && M.legend[0].label === "Pausa" && Object.keys(S.MONTH_MARKS).length === 6, M.legend);
  t("mesi: 'In programma' di tutti i Fondi", M.agenda.length === 1 && M.agenda[0].f.id === "f1" && M.agenda[0].items.length === 3);
}
/* 29. migrazione, valori predefiniti e sincronizzazione dei campi nuovi (punti 57-58) */
{ const vecchio = { cfg: { onboarded: true, horizon: 12, refill: { day: 27 }, incomes: [{ id: "i1", name: "Stipendio", amount: 2000, unit: "month", every: 1, months: null, start: "2025-01-27", active: true }],
      fixed: [{ id: "x1", name: "Affitto", amount: 600, fundId: "f2", unit: "month", every: 1, months: null, start: "2025-01-05", active: true }],
      funds: mk().funds, accounts: [{ id: "a1", name: "Conto" }], backup: { last: null, since: "2026-01-01" }, collapsed: { funds: true, stars: false }, hints: false },
    txs: [{ id: "a", kind: "in", amount: 2000, date: "2026-11-27", incomeId: "i1", seq: 1 }], lastPoint: "2026-11-01", lastRefill: "2026-11-27" };
  const n = S.normState(JSON.parse(JSON.stringify(vecchio)));
  t("aggiornamento: Fondi, entrate, spese fisse e movimenti identici", JSON.stringify(n.cfg.funds) === JSON.stringify(vecchio.cfg.funds) && JSON.stringify(n.cfg.incomes) === JSON.stringify(vecchio.cfg.incomes)
    && JSON.stringify(n.cfg.fixed) === JSON.stringify(vecchio.cfg.fixed) && JSON.stringify(n.txs) === JSON.stringify(vecchio.txs));
  t("aggiornamento: predefiniti dei campi nuovi", Array.isArray(n.cfg.log) && n.cfg.log.length === 0 && n.cfg.collapsed.funds === true && n.cfg.collapsed.plan === true && n.cfg.collapsed.invest === false
    && n.cfg.ui.chart === true && n.cfg.ui.panes.past && n.cfg.ui.panes.present && n.cfg.ui.panes.future && n.cfg.ui.widths === null && n.cfg.ui.histH === 1 && n.cfg.hints === false, [n.cfg.collapsed, n.cfg.ui]);
  const Ev = S.runEngine(vecchio.txs, vecchio.cfg), En = S.runEngine(n.txs, n.cfg);
  t("aggiornamento: motore e previsione invariati", Ev.netWorth === En.netWorth && En.invested === 0 && JSON.stringify(S.buildForecast(vecchio.cfg, Ev, 12).series) === JSON.stringify(S.buildForecast(n.cfg, En, 12).series));
  t("aggiornamento: l'entrata resta automatica, niente riquadro per i movimenti vecchi", S.incAuto(n.cfg.incomes[0]) && S.incomeBox(n.cfg, n.txs, "2026-11-28").show === false);
  t("preferenze: valori sbagliati riportati al sicuro", S.normUi({ chart: false, panes: { past: false, present: false, future: false }, widths: [1, "x", 3], histH: 9 }).panes.present === true
    && S.normUi({ chart: false }).chart === false && S.normUi({ widths: [30, 40, 30], histH: 2 }).widths.join() === "30,40,30" && S.normUi({ histH: 2 }).histH === 2 && S.normUi({ widths: [1, "x", 3] }).widths === null && S.normUi({ histH: 9 }).histH === 1);
  t("migrazione dalla v14: predefiniti nuovi", S.normState(S.migrate({ cfg: { labels: [{ id: "l1", name: "Stipendio" }], incomeBy: { l1: 1800 }, refill: { day: 1 }, funds: [] }, txs: [] })).cfg.log.length === 0);
  /* sincronizzazione */
  const base = S.normState(JSON.parse(JSON.stringify(vecchio)));
  const stamp = (prev, next, meta, now) => S.syncStamp(meta, S.syncSnap(prev.cfg, prev.txs), S.syncSnap(next.cfg, next.txs), now);
  const s0 = { ...base, sync: S.syncEmpty() };
  /* A: pausa su f1 e riga di Storia; B: Cometa, fuori conto su f2, entrata "la registro io", correzione dell'entrata */
  const cfgA = S.withLog(base.cfg, { ...base.cfg, funds: base.cfg.funds.map((f) => (f.id === "f1" ? { ...f, plan: S.planAddPause(f, "2047-02", "2047-04") } : f)), ui: { ...base.cfg.ui, chart: false }, collapsed: { ...base.cfg.collapsed, plan: false } });
  const A = { ...base, cfg: cfgA }; A.sync = stamp(base, A, s0.sync, 100);
  const comet = S.cometFund({ id: "co" });
  const cfgB = S.withLog(base.cfg, { ...base.cfg, funds: [...base.cfg.funds.map((f) => (f.id === "f2" ? { ...f, out: true, worth: { v: 900, at: today } } : f)), comet],
    fixed: [...base.cfg.fixed, S.cometItem("co", { id: "x2", name: "Bollo", amount: 240, next: S.isoAt(3, 10), every: 12, auto: false })],
    incomes: base.cfg.incomes.map((l) => ({ ...l, auto: false })) });
  const B = { ...base, cfg: cfgB, txs: base.txs.map((x) => ({ ...x, amount: 2100, est: 2000, ok: true })) }; B.sync = stamp(base, B, s0.sync, 200);
  const M1 = S.mergeSync(A, B), M2 = S.mergeSync(B, A);
  const f = (M, id) => M.cfg.funds.find((x) => x.id === id);
  t("sync: il calendario di un Fondo e il fuori conto di un altro si uniscono", f(M1, "f1").plan.pauses[0].to === "2047-04" && f(M1, "f2").out === true && f(M1, "f2").worth.v === 900 && f(M2, "f1").plan.pauses.length === 1 && f(M2, "f2").out === true);
  t("sync: Cometa e voce arrivano", S.cometOf(M1.cfg).id === "co" && M1.cfg.fixed.find((x) => x.id === "x2").every === 12 && M1.cfg.fixed.find((x) => x.id === "x2").auto === false && S.cometOf(M2.cfg).id === "co");
  t("sync: modo dell'entrata e correzione del movimento", M1.cfg.incomes[0].auto === false && M1.txs[0].est === 2000 && M1.txs[0].amount === 2100 && M1.txs[0].ok === true && M2.txs[0].est === 2000);
  t("sync: la Storia si unisce riga per riga, in ordine di tempo", M1.cfg.log.length === cfgA.log.length + cfgB.log.length && M1.cfg.log.length >= 5 && M1.cfg.log.map((x) => x.id).sort().join() === M2.cfg.log.map((x) => x.id).sort().join()
    && M1.cfg.log.every((x, i, a) => i === 0 || String(a[i - 1].at) <= String(x.at)), [cfgA.log.length, cfgB.log.length, M1.cfg.log.length]);
  t("sync: le preferenze del dispositivo non viaggiano", M1.cfg.ui.chart === false && M1.cfg.collapsed.plan === false && M2.cfg.ui.chart === true && M2.cfg.collapsed.plan === true);
  /* lo stesso Fondo cambiato da due parti: vince la modifica piu' recente, per intero */
  const A2 = { ...A, cfg: { ...A.cfg, funds: A.cfg.funds.map((x) => (x.id === "f1" ? { ...x, plan: S.planSetOver(x, "2047-06", 0) } : x)) } }; A2.sync = stamp(A, A2, A.sync, 300);
  const B2 = { ...B, cfg: { ...B.cfg, funds: B.cfg.funds.map((x) => (x.id === "f1" ? { ...x, plan: S.planFrom(x, "2047-01") } : x)) } }; B2.sync = stamp(B, B2, B.sync, 250);
  t("sync: stesso Fondo da due parti, vince il piu' recente", f(S.mergeSync(A2, B2), "f1").plan.over["2047-06"] === 0 && f(S.mergeSync(B2, A2), "f1").plan.from === null && f(S.mergeSync(B2, A2), "f1").plan.pauses.length === 1);
  /* tetto della Storia anche dopo l'unione */
  let LA = base.cfg, LB = base.cfg;
  for (let i = 0; i < 200; i++) { LA = S.logAdd(LA, [S.logLine("note", null, "a" + i, "2026-01-01T00:00:" + String(i % 60).padStart(2, "0") + "." + String(100 + i) + "Z")]); LB = S.logAdd(LB, [S.logLine("note", null, "b" + i, "2026-02-01T00:00:00." + String(100 + i) + "Z")]); }
  const SA = { ...base, cfg: LA }, SB = { ...base, cfg: LB }; SA.sync = stamp(base, SA, s0.sync, 10); SB.sync = stamp(base, SB, s0.sync, 20);
  const ML = S.mergeSync(SA, SB);
  t("sync: la Storia unita resta entro 300 righe, le piu' recenti", ML.cfg.log.length === 300 && ML.cfg.log[299].text === "b199" && ML.cfg.log.filter((x) => x.text[0] === "b").length === 200);
  /* una riga tolta dal tetto su un dispositivo non torna dall'altro */
  let T1 = LA; for (let i = 0; i < 150; i++) T1 = S.logAdd(T1, [S.logLine("note", null, "c" + i)]);
  const ST = { ...base, cfg: T1 }; ST.sync = stamp(SA, ST, SA.sync, 30);
  t("sync: le righe uscite dal tetto non tornano", S.mergeSync(ST, SA).cfg.log.length === 300 && !S.mergeSync(ST, SA).cfg.log.some((x) => x.text === "a0") && S.mergeSync(SA, ST).cfg.log.length === 300);
  /* dati di prova e archivi senza i campi nuovi */
  const demo = S.demoState();
  t("dati di prova: passano dal motore nuovo", S.runEngine(demo.txs, demo.cfg).invested > 0 && demo.txs.filter((x) => x.kind === "in" && x.incomeId && x.incomeId !== "i-lezioni").every((x) => x.est === x.amount) && S.buildMonths(demo.cfg, S.buildForecast(demo.cfg, S.runEngine(demo.txs, demo.cfg)), S.runEngine(demo.txs, demo.cfg), demo.txs).cols.length === 12 + 1 + 12);
}
/* 30. Cerca del Passato (punto 27) */
{ const cfg = mk({ incomes: [{ id: "i1", name: "Stipendio", amount: 2000, unit: "month", every: 1, months: null, start: "2025-01-27", active: true }],
    log: [S.logLine("amount", "f1", "Spesa: da 300,00 al mese a 350,00 al mese", "2026-03-10T10:00:00.000Z"),
      S.logLine("plan", "s1", "Viaggio: pausa da feb-27 ad apr-27, riparte a mag-27", "2026-05-02T10:00:00.000Z"),
      S.logLine("refill", null, "Giorno di ricarica: da giorno 1 a giorno 27", "2026-05-20T10:00:00.000Z")] });
  const txs = [
    { id: "a", kind: "in", amount: 2000, date: "2026-03-01", incomeId: "i1", seq: 1 },
    { id: "b", kind: "out", amount: 25.5, date: "2026-03-05", fundId: "f1", note: "Caffè e cornetto", seq: 100 },
    { id: "c", kind: "out", amount: 125, date: "2026-03-07", fundId: "f1", note: "Mercato", seq: 100 },
    { id: "d", kind: "out", amount: 1200, date: "2026-04-02", fundId: "f2", note: "Affitto aprile", seq: 100 },
    { id: "e", kind: "out", amount: 25, date: "2026-04-10", note: "Regalo", seq: 100 },
    { id: "g", kind: "in", amount: 80, date: "2026-04-11", note: "Rimborso cena", seq: 100 },
    { id: "h", kind: "mov", dir: "fill", fundId: "f1", amount: 300, date: "2026-04-01", seq: 10, tag: "refill" },
    { id: "k", kind: "out", amount: 60, date: "2026-05-03", fundId: "zz", note: "Vecchia voce", seq: 100 },
    { id: "m", kind: "out", amount: 9, date: "2026-04-10", fundId: "f1", note: "Pane", seq: 101 },
  ];
  const ids = (R) => R.rows.map((x) => x.id).join("");
  const all = S.searchPast(cfg, txs, {});
  t("cerca: senza testo tutti i movimenti e la Storia, non le ricariche", all.n === 8 && all.logs === 3 && all.rows.length === 11 && !all.rows.some((x) => x.id === "h"), [all.n, all.logs]);
  t("cerca: in testa entrate, uscite e saldo dei trovati", near(all.inv, 2080) && near(all.outv, 1444.5) && near(all.saldo, 635.5), [all.inv, all.outv, all.saldo]);
  t("cerca: in ordine di data, dalla più recente", all.rows.every((x, i, a) => i === 0 || a[i - 1].date >= x.date) && all.rows[0].date === "2026-05-20" && all.rows[all.rows.length - 1].id === "a");
  t("cerca: nello stesso giorno l'ultimo registrato viene prima", ids(S.searchPast(cfg, txs, { from: "2026-04-10", to: "2026-04-10" })) === "me");
  t("cerca: ordine dalla più vecchia a richiesta", S.searchPast(cfg, txs, { asc: true }).rows[0].id === "a");
  t("cerca: sulla nota, senza badare a maiuscole e accenti", ids(S.searchPast(cfg, txs, { q: "CAFFE" })) === "b" && ids(S.searchPast(cfg, txs, { q: "cornetto caffè" })) === "b");
  t("cerca: sul nome del Fondo", ids(S.searchPast(cfg, txs, { q: "casa" })) === "d" && S.searchPast(cfg, txs, { q: "spesa", type: "out" }).n === 3);
  t("cerca: sul nome dell'entrata", ids(S.searchPast(cfg, txs, { q: "stipendio", type: "in" })) === "a");
  t("cerca: importo intero trova 25,00 e 25,50, non 125,00", ids(S.searchPast(cfg, txs, { q: "25", type: "out" })) === "eb");
  t("cerca: importo con i decimali", ids(S.searchPast(cfg, txs, { q: "25,5" })) === "b" && ids(S.searchPast(cfg, txs, { q: "25,50" })) === "b" && ids(S.searchPast(cfg, txs, { q: "25,00" })) === "e");
  t("cerca: importo con o senza il punto delle migliaia", ids(S.searchPast(cfg, txs, { q: "1.200" })) === "d" && ids(S.searchPast(cfg, txs, { q: "1200" })) === "d" && ids(S.searchPast(cfg, txs, { q: "1.200,00" })) === "d");
  t("cerca: tutte le parole devono esserci", S.searchPast(cfg, txs, { q: "affitto maggio" }).rows.length === 0 && ids(S.searchPast(cfg, txs, { q: "affitto 1200" })) === "d");
  t("cerca: filtro per tipo", S.searchPast(cfg, txs, { type: "in" }).n === 2 && S.searchPast(cfg, txs, { type: "in" }).outv === 0 && S.searchPast(cfg, txs, { type: "out" }).n === 6 && S.searchPast(cfg, txs, { type: "out" }).logs === 0);
  const lg = S.searchPast(cfg, txs, { type: "log" });
  t("cerca: modifiche al Piano, la Storia", lg.n === 0 && lg.logs === 3 && lg.rows.every((x) => x.k === "log") && lg.rows[0].text.startsWith("Giorno di ricarica"));
  t("cerca: nella Storia per testo e per nome del Fondo", S.searchPast(cfg, txs, { type: "log", q: "pausa" }).logs === 1 && S.searchPast(cfg, txs, { type: "log", q: "viaggio" }).rows[0].ref === "s1" && S.searchPast(cfg, txs, { q: "350" }).logs === 1);
  t("cerca: filtro per periodo con date", ids(S.searchPast(cfg, txs, { from: "2026-04-01", to: "2026-04-30", type: "out" })) === "med" && S.searchPast(cfg, txs, { from: "2026-05-01", to: "2026-05-31" }).logs === 2);
  t("cerca: filtro per periodo con la funzione del grafico", S.searchPast(cfg, txs, { test: (d) => d.slice(0, 7) === "2026-03" }).n === 3 && S.searchPast(cfg, txs, { test: (d) => d.slice(0, 7) === "2026-03" }).logs === 1);
  t("cerca: filtro per voce, Fondo", ids(S.searchPast(cfg, txs, { voce: "f1" })).replace(/[^a-z]/g, "").length >= 3 && S.searchPast(cfg, txs, { voce: "f1" }).n === 3 && S.searchPast(cfg, txs, { voce: "f1" }).logs === 1);
  t("cerca: filtro per voce, entrata, Riserva ed extra", S.searchPast(cfg, txs, { voce: "i1" }).n === 1 && ids(S.searchPast(cfg, txs, { voce: S.RES_KEY })) === "e" && ids(S.searchPast(cfg, txs, { voce: "_" })) === "g");
  t("cerca: i filtri si sommano", ids(S.searchPast(cfg, txs, { q: "9", voce: "f1", type: "out", from: "2026-04-01" })) === "m");
  const gone = S.searchPast(cfg, txs, { q: "vecchia" }).rows[0];
  t("cerca: nomi pronti per l'elenco", gone.sub === "Fondo eliminato" && S.searchPast(cfg, txs, { q: "regalo" }).rows[0].sub === "Dalla Riserva" && S.searchPast(cfg, txs, { voce: "_" }).rows[0].sub === "Entrata extra" && S.searchPast(cfg, txs, { voce: "i1" }).rows[0].name === "Stipendio");
  t("cerca: niente dati, niente errori", S.searchPast({ funds: [], incomes: [] }, [], { q: "x" }).rows.length === 0 && S.SEARCH_TYPES.length === 4);
}

/* 30. plancia: i dati del grafico unico (Lotto G, punto 51) */
{ const ym = (n) => S.isoAt(n, 15).slice(0, 7);
  const cfg = mk({ incomes: [{ id: "i1", name: "Stipendio", icon: "salary", amount: 2000, unit: "month", every: 1, months: null, start: S.isoAt(-8, 27), active: true, lastApplied: today }] });
  const txs = [{ id: "p", kind: "adj", amount: 5000, date: S.isoAt(-3, 1), seq: 0 }];
  for (let k = -3; k <= 0; k++) {
    txs.push({ id: "in" + k, kind: "in", amount: 2000, date: S.isoAt(k, 1), incomeId: "i1", seq: 1 });
    txs.push({ id: "r1" + k, kind: "mov", dir: "fill", fundId: "f1", amount: 300, date: S.isoAt(k, 1), seq: 10, tag: "refill" });
    txs.push({ id: "r2" + k, kind: "mov", dir: "fill", fundId: "s1", amount: 100, date: S.isoAt(k, 1), seq: 10, tag: "refill" });
    txs.push({ id: "o" + k, kind: "out", amount: 200 + 10 * (k + 3), date: S.isoAt(k, 1), fundId: "f1", seq: 100 });
  }
  const E = S.runEngine(txs, cfg), F = S.buildForecast(cfg, E, 12);
  const D = S.buildDeck(cfg, F, E, txs);
  t("plancia: tanti mesi passati quanti l'orizzonte, poi il Piano", D.cols.length === 24 && D.now === 11 && D.cols[11].kind === "now" && D.cols[11].ym === ym(0) && D.cols[10].kind === "past" && D.cols[12].kind === "plan" && D.cols[23].ym === ym(12), [D.cols.length, D.now]);
  t("plancia: asse unico, un mese dopo l'altro", D.cols.every((c, i) => c.ym === ym(i - 11)) && S.deckPast(12).length === 11 && S.deckPast(12)[10] === ym(-1));
  t("plancia: prima del primo movimento niente saldo", D.cols[7].empty && D.cols[7].res === null && !D.cols[8].empty);
  const e3 = S.runEngine(txs.filter((x) => x.date <= S.isoAt(-3, 28)), cfg), e1 = S.runEngine(txs.filter((x) => x.date <= S.isoAt(-1, 28)), cfg);
  t("plancia: Riserva di fine mese ricostruita dai movimenti", near(D.cols[8].res, 5000 + 2000 - 400) && near(D.cols[8].res, e3.res) && near(D.cols[10].res, e1.res) && near(D.cols[10].res, 5000 + 3 * 1600), [D.cols[8].res, D.cols[10].res]);
  t("plancia: 'in tutto' di fine mese", near(D.cols[8].net, 5000 + 2000 - 200) && near(D.cols[10].net, e1.netWorth), D.cols[8].net);
  t("plancia: il mese in corso porta i saldi di oggi", near(D.cols[11].res, E.res) && near(D.cols[11].net, E.netWorth));
  t("plancia: entrate e uscite registrate per mese", near(D.cols[8].inv, 2000) && near(D.cols[8].outv, 200) && near(D.cols[10].outv, 220) && near(D.cols[11].outv, 230) && D.cols[7].inv === 0);
  t("plancia: nel Piano la Riserva della previsione", D.cols.slice(12).every((c, k) => near(c.res, F.months[k + 1].res) && near(c.net, F.months[k + 1].net)));
  t("plancia: nel Piano entra la stima, esce l'assegnato", near(D.cols[12].inv, 2000) && near(D.cols[12].outv, F.totalRefill) && near(D.cols[12].outv, 900), D.cols[12].outv);
  t("plancia: per 'in tutto' esce solo ciò che lascia i conti", near(D.cols[12].outNet, 800), D.cols[12].outNet);
  t("plancia: la linea prevista parte da oggi senza salti", near(D.cols[12].res - D.cols[11].res, D.cols[12].inv - D.cols[12].outv));
  t("plancia: media dei mesi completi, senza quello in corso", D.avg && D.avg.n === 3 && near(D.avg.inv, 2000) && near(D.avg.outv, 210), D.avg);
  const star = F.stars[0];
  t("plancia: segno sul traguardo della Stella", D.marks.length === 1 && D.marks[0].i === 11 + star.arriveM && D.marks[0].label === "Viaggio" && D.marks[0].tone === "ok" && D.marks[0].id === "s1", D.marks);
  const D6 = S.buildDeck(cfg, S.buildForecast(cfg, E, 6), E, txs), D24 = S.buildDeck(cfg, S.buildForecast(cfg, E, 24), E, txs);
  t("plancia: 6 e 24 mesi per parte", D6.cols.length === 12 && D6.now === 5 && D24.cols.length === 48 && D24.now === 23 && D6.marks.length === 1 && D6.marks[0].i === 5 + star.arriveM && D24.marks.length === 1 && D24.marks[0].i === 23 + star.arriveM);
  const late = S.buildDeck({ ...cfg, funds: cfg.funds.map((f) => (f.id === "s1" ? { ...f, star: { ...f.star, date: S.isoAt(3, 28) } } : f)) },
    S.buildForecast({ ...cfg, funds: cfg.funds.map((f) => (f.id === "s1" ? { ...f, star: { ...f.star, date: S.isoAt(3, 28) } } : f)) }, E, 12), E, txs);
  t("plancia: Stella in ritardo, segno rosso", late.marks[0].tone === "late");
  const vuoto = S.buildDeck(mk(), S.buildForecast(mk(), S.runEngine([], mk()), 12), S.runEngine([], mk()), []);
  t("plancia: senza movimenti nessun errore", vuoto.cols.length === 24 && vuoto.avg === null && vuoto.cols[0].empty && vuoto.cols[11].res === 0);
  const me = S.monthEnds(txs, cfg, [ym(-2)]);
  t("plancia: saldi dei Fondi a fine mese", near(me[ym(-2)].bal.f1, 600 - 410) && near(me[ym(-2)].bal.s1, 200));
  /* Cometa: le scadenze sono segni sul grafico */
  const cm = S.cometFund({ name: "Ricorrenze" });
  const it = { ...S.cometItem(cm.id, { name: "Bollo", amount: 240, every: 12, next: S.isoAt(4, 10), auto: true }) };
  const cfgC = { ...cfg, funds: [...cfg.funds, cm], fixed: [it] };
  const EC = S.runEngine(txs, cfgC), FC = S.buildForecast(cfgC, EC, 12), DC = S.buildDeck(cfgC, FC, EC, txs);
  const due = DC.marks.find((x) => x.tone === "due");
  t("plancia: scadenza della Cometa segnata nel suo mese", due && due.i === 15 && due.label === "Bollo" && due.id === cm.id, DC.marks.map((x) => [x.i, x.label]));
}
/* 31. plancia: un Fondo a fuoco (Lotto G, punto 54) */
{ const ym = (n) => S.isoAt(n, 15).slice(0, 7);
  const cfg0 = mk();
  const txs = [{ id: "p", kind: "adj", amount: 9000, date: S.isoAt(-4, 1), seq: 0 }];
  const sp = [120, 180, 150, 90];
  for (let k = -3; k <= 0; k++) {
    txs.push({ id: "r1" + k, kind: "mov", dir: "fill", fundId: "f1", amount: 300, date: S.isoAt(k, 1), seq: 10, tag: "refill" });
    txs.push({ id: "o" + k, kind: "out", amount: sp[k + 3], date: S.isoAt(k, 1), fundId: "f1", note: "spesa " + k, seq: 100 });
  }
  txs.push({ id: "x1", kind: "mov", dir: "xfer", fromFundId: "f1", fundId: "f2", amount: 50, date: S.isoAt(-1, 1), seq: 100 });
  txs.push({ id: "e1", kind: "mov", dir: "empty", fundId: "f1", amount: 30, date: S.isoAt(-2, 1), seq: 100 });
  txs.push({ id: "b1", kind: "mov", dir: "fill", fundId: "f1", amount: 500, date: S.isoAt(-3, 1), seq: 5, tag: "start", boot: true });
  txs.push({ id: "oz", kind: "out", amount: 77, date: S.isoAt(-1, 1), fundId: "f2", seq: 100 });
  const inM = (n) => (d) => d.slice(0, 7) === ym(n);
  const ff = S.fundFlows(txs, "f1", inM(-1));
  t("fuoco: ricevuto netto e speso del mese", near(ff.put, 250) && near(ff.spent, 150) && near(ff.left, 100) && ff.n === 1 && ff.rows[0].id === "o-1", ff);
  t("fuoco: lo svuotamento toglie, l'avvio non conta", near(S.fundFlows(txs, "f1", inM(-2)).put, 270) && near(S.fundFlows(txs, "f1", inM(-3)).put, 300));
  t("fuoco: chi riceve lo spostamento", near(S.fundFlows(txs, "f2", inM(-1)).put, 50) && near(S.fundFlows(txs, "f2", inM(-1)).spent, 77));
  t("fuoco: senza periodo tutto lo storico, dalla più recente", S.fundFlows(txs, "f1").n === 4 && S.fundFlows(txs, "f1").rows[0].id === "o0" && near(S.fundFlows(txs, "f1").spent, 540));
  /* pausa di due mesi e un mese con importo diverso */
  let f1 = S.planAddPause(cfg0.funds[0], ym(2), ym(3));
  f1 = S.planSetOver({ ...cfg0.funds[0], plan: f1 }, ym(6), 450);
  const cfg = { ...cfg0, funds: cfg0.funds.map((f) => (f.id === "f1" ? { ...f, plan: f1 } : f)) };
  const E = S.runEngine(txs, cfg), F = S.buildForecast(cfg, E, 12);
  const D = S.buildDeckFund(cfg, F, E, txs, "f1");
  t("fuoco: stesso asse del grafico unico", D.kind === "fund" && D.cols.length === 24 && D.now === 11 && D.cols[11].kind === "now" && D.cols.every((c, i) => c.ym === ym(i - 11)));
  t("fuoco: passato dai movimenti del Fondo", D.cols[7].empty && D.cols[7].bal === null && near(D.cols[8].put, 300) && near(D.cols[8].spent, 120) && near(D.cols[8].bal, 680) && near(D.cols[9].put, 270) && near(D.cols[10].put, 250) && near(D.cols[10].bal, 680 + 90 + 100), [D.cols[8].bal, D.cols[10].bal]);
  t("fuoco: mese in corso con il saldo di oggi", near(D.cols[11].bal, E.bal.f1) && near(D.cols[11].spent, 90) && near(D.cols[11].put, 300));
  t("fuoco: media sui mesi completi", D.avg && D.avg.n === 3 && near(D.avg.spent, 150) && near(D.avg.put, (300 + 270 + 250) / 3), D.avg);
  t("fuoco: ricarica prevista con la pausa", near(D.cols[12].put, 300) && D.cols[13].put === 0 && D.cols[13].st === "pause" && D.cols[14].put === 0 && near(D.cols[15].put, 300) && D.cols[15].st === null, D.cols.slice(12, 16).map((c) => c.put));
  t("fuoco: ricarica prevista con l'importo diverso", near(D.cols[17].put, 450) && D.cols[17].st === "over");
  t("fuoco: speso previsto alla media, saldo che ne segue", near(D.cols[12].spent, 150) && near(D.cols[12].bal, E.bal.f1 + 150) && near(D.cols[13].bal, E.bal.f1) && near(D.cols[14].bal, E.bal.f1 - 150), D.cols.slice(12, 15).map((c) => c.bal));
  t("fuoco: il saldo previsto non scende sotto zero", D.cols.every((c) => c.bal === null || c.bal >= -0.005));
  t("fuoco: segni su pausa (una volta) ed eccezione", D.marks.length === 2 && D.marks[0].i === 13 && D.marks[0].label === "pausa" && D.marks[1].i === 17 && D.marks[1].label === "450,00", D.marks);
  t("fuoco: ricariche previste e saldo a fine orizzonte", near(D.planned, 300 * 9 + 450) && near(D.end, D.cols[23].bal) && near(D.per, 300));
  t("fuoco: ultimi mesi, totale, media, massimo e minimo", D.year.n === 4 && near(D.year.tot, 540) && near(D.year.avg, 135) && near(D.year.max.v, 180) && D.year.max.ym === ym(-2) && near(D.year.min.v, 90) && D.year.min.ym === ym(0), D.year);
  /* la Stella segue la previsione e segna il traguardo */
  const txS = [...txs, { id: "rs", kind: "mov", dir: "fill", fundId: "s1", amount: 400, date: S.isoAt(-1, 1), seq: 10, tag: "refill" }];
  const ES = S.runEngine(txS, cfg), FS = S.buildForecast(cfg, ES, 12), DS = S.buildDeckFund(cfg, FS, ES, txS, "s1");
  t("fuoco: Stella, saldo della previsione e traguardo", !DS.plain && near(DS.cols[12].bal, 500) && near(DS.cols[12].put, 100) && DS.cols[12].spent === 0 && DS.marks.some((x) => x.kind === "star" && x.i === 11 + FS.arrive.s1) && near(DS.end, 1000), [DS.cols[12].bal, DS.marks]);
  /* Fondo "riporta all'importo": riceve solo quello che manca */
  const DT = S.buildDeckFund(cfg, F, E, [...txs, { id: "rt", kind: "mov", dir: "fill", fundId: "f2", amount: 500, date: S.isoAt(-1, 2), seq: 10, tag: "refill" }], "f2");
  const ET = S.runEngine([...txs, { id: "rt", kind: "mov", dir: "fill", fundId: "f2", amount: 500, date: S.isoAt(-1, 2), seq: 10, tag: "refill" }], cfg);
  const DT2 = S.buildDeckFund(cfg, S.buildForecast(cfg, ET, 12), ET, [...txs, { id: "rt", kind: "mov", dir: "fill", fundId: "f2", amount: 500, date: S.isoAt(-1, 2), seq: 10, tag: "refill" }], "f2");
  t("fuoco: Fondo che riporta all'importo", DT && near(DT2.cols[11].bal, 500) && DT2.cols[12].put === 0 && near(DT2.avg.spent, 77) && near(DT2.cols[12].bal, 423) && near(DT2.cols[13].put, 77) && near(DT2.cols[13].bal, 423), [DT2.cols[11].bal, DT2.cols[12].put, DT2.cols[12].bal, DT2.cols[13].put]);
  t("fuoco: Fondo che non esiste", S.buildDeckFund(cfg, F, E, txs, "zz") === null);
  /* Cometa: spende alle scadenze */
  const cm = S.cometFund({ name: "Ricorrenze" });
  const cfgC = { ...cfg, funds: [...cfg.funds, cm], fixed: [S.cometItem(cm.id, { name: "Bollo", amount: 240, every: 12, next: S.isoAt(4, 10), auto: true })] };
  const EC = S.runEngine(txs, cfgC), FC = S.buildForecast(cfgC, EC, 12), DC = S.buildDeckFund(cfgC, FC, EC, txs, cm.id);
  t("fuoco: Cometa, scadenza come spesa prevista e segno", near(DC.cols[15].spent, 240) && DC.marks.some((x) => x.kind === "due" && x.i === 15 && x.label === "Bollo") && near(DC.cols[15].bal, FC.months[4].perFund[cm.id]), [DC.cols[15].spent, DC.marks]);
}
/* 32. Lotto H: import, export e istruzioni di conversione con i campi della 1.11 */
{ const fs = await import("node:fs");
  const md = fs.readFileSync(new URL("../sestante-converti.md", import.meta.url), "utf8");
  t("converti: il documento e il testo incorporato nell'app sono identici", S.CONVERTI_MD === md, [S.CONVERTI_MD.length, md.length]);
  t("converti: parla dei campi nuovi", ["`plan`", "`out`", "`worth`", "`comet`", "`auto`", "`est`", "`ok`", "`every`", "`cfg.log`"].every((k) => md.includes(k)) && !/[\u2014\u00B7]/.test(md));
  const all = { txs: true, plan: true, funds: true, accounts: true, prefs: true };
  const empty = { cfg: { ...S.normState({ cfg: {}, txs: [] }).cfg, funds: [], incomes: [], fixed: [], accounts: [] }, txs: [], lastRefill: today };
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const noSkip = (fs2) => clone(fs2).map((f) => { delete f.skipRefill; return f; });
  /* a. file "da un'altra app": l'esempio scritto nelle istruzioni */
  const ex = JSON.parse(md.match(/```json\n([\s\S]*?)```/)[1]);
  const ids = new Set(ex.cfg.funds.map((f) => f.id));
  t("converti: l'esempio rispetta i suoi controlli", ex.txs.every((x) => (x.kind !== "out" && x.kind !== "mov") || ids.has(x.fundId)) && ex.cfg.fixed.every((r) => ids.has(r.fundId))
    && ex.cfg.funds.filter((f) => f.kind === "comet").length === 1 && new Set(ex.txs.map((x) => x.id)).size === ex.txs.length
    && ex.txs.filter((x) => x.kind === "mov").every((x) => x.dir === "fill" && ex.cfg.funds.find((f) => f.id === x.fundId).out === true));
  const info = S.fileInfo(ex);
  t("file da un'altra app: la lista dice cosa contiene", info.fondi === 3 && info.stelle === 2 && info.investimenti === 1 && info.fisse === 1 && info.ricorrenze === 1 && info.entrate === 2, JSON.stringify(info));
  const r = S.importPlan(empty, ex, all, "replace"), n = S.normState({ cfg: r.cfg, txs: r.txs, lastRefill: r.lastRefill });
  const E = S.runEngine(n.txs, n.cfg), f = (id) => n.cfg.funds.find((x) => x.id === id);
  t("file da un'altra app: Cometa con la sua voce", S.isComet(f("c-ricorrenze")) && S.cometOf(n.cfg).id === "c-ricorrenze" && S.cometItems(n.cfg, "2026-10-17").length === 1 && S.cometItems(n.cfg, "2026-10-17")[0].every === 12 && S.cometItems(n.cfg, "2026-10-17")[0].auto === true);
  t("file da un'altra app: Fondo fuori conto, versato e valore di oggi", S.isOut(f("v-accumulo")) && near(E.bal["v-accumulo"], 100) && near(E.invested, 100) && near(f("v-accumulo").worth.v, 1490) && near(E.netWorth, E.res + E.inFunds));
  t("file da un'altra app: calendario del Fondo (pausa e mese diverso)", S.planState(f("f-svago"), "2027-03").k === "pause" && S.planState(f("f-svago"), "2027-07").k === "over" && near(S.planAmount(f("f-svago"), "2027-07", 100), 250) && S.planAmount(f("f-svago"), "2027-03", 100) === 0);
  t("file da un'altra app: entrata La registro io", S.incAuto(n.cfg.incomes.find((l) => l.id === "i-lezioni")) === false && S.incAuto(n.cfg.incomes.find((l) => l.id === "i-mese")) === true && near(E.res, 2000 + 160 - 100 - 42.5));
  const a0 = S.applyAutomatic(n.txs, n.cfg, n.lastRefill);
  t("file da un'altra app: l'entrata a mano non si registra da sola", !a0.txs.some((x) => x.kind === "in" && x.incomeId === "i-lezioni" && /^in-/.test(x.id)));
  /* b. backup della 1.10: nessun campo nuovo, niente cambia */
  const old = { cfg: { ...mk(), accounts: [{ id: "a1", name: "Conto" }], hide: false, hints: true,
      incomes: [{ id: "i1", name: "Stipendio", icon: "salary", color: "#4FA69C", amount: 2000, unit: "month", every: 1, months: null, start: S.isoAt(-6, 27), startYm: null, endYm: null, active: true, lastApplied: S.isoAt(-2, 27) }],
      fixed: [{ id: "x1", name: "Affitto", amount: 500, fundId: "f2", unit: "month", every: 1, months: null, start: S.isoAt(-6, 3), until: null, active: true, lastApplied: S.isoAt(-2, 3) }] },
    txs: [{ id: "p0", kind: "adj", amount: 3000, date: S.isoAt(-3, 1), seq: 0 }, { id: "e1", kind: "in", amount: 2000, date: S.isoAt(-2, 27), incomeId: "i1", note: "Stipendio", seq: 1 },
      { id: "r1", kind: "mov", dir: "fill", fundId: "f1", amount: 300, date: S.isoAt(-1, 1), seq: 10, tag: "refill" }, { id: "r2", kind: "mov", dir: "fill", fundId: "s1", amount: 100, date: S.isoAt(-1, 1), seq: 10, tag: "refill" },
      { id: "u1", kind: "out", amount: 42.5, date: S.isoAt(-1, 9), fundId: "f1", note: "Coop", seq: 100 }],
    lastPoint: S.isoAt(-3, 1), lastRefill: S.isoAt(-1, 1) };
  delete old.cfg.collapsed;
  const file10 = clone(old), n10 = S.normState(clone(old));
  t("backup 1.10 dalla prima schermata: Fondi, entrate, spese fisse e movimenti restano come sono", JSON.stringify(n10.cfg.funds) === JSON.stringify(file10.cfg.funds) && JSON.stringify(n10.cfg.incomes) === JSON.stringify(file10.cfg.incomes)
    && JSON.stringify(n10.cfg.fixed) === JSON.stringify(file10.cfg.fixed) && JSON.stringify(n10.txs) === JSON.stringify(file10.txs) && n10.cfg.log.length === 0);
  t("backup 1.10: nessun campo nuovo scritto, i predefiniti si leggono", n10.cfg.funds.every((x) => !("plan" in x) && !("out" in x) && !("worth" in x) && !("kind" in x)) && n10.cfg.incomes.every((l) => !("auto" in l) && S.incAuto(l))
    && n10.cfg.fixed.every((x) => !("auto" in x)) && n10.txs.every((x) => !("est" in x) && !("ok" in x)) && !S.cometOf(n10.cfg) && S.planAgendaAll(n10.cfg).length === 0);
  const E10 = S.runEngine(file10.txs, file10.cfg), En = S.runEngine(n10.txs, n10.cfg);
  t("backup 1.10: stessi saldi, niente fuori conto", near(En.res, E10.res) && JSON.stringify(En.bal) === JSON.stringify(E10.bal) && En.invested === 0 && near(En.netWorth, En.res + En.inFunds));
  const A10 = S.applyAutomatic(n10.txs, n10.cfg, n10.lastRefill), i10 = A10.txs.filter((x) => /^in-i1-/.test(x.id)), f10 = A10.txs.filter((x) => /^fx-x1-/.test(x.id));
  t("backup 1.10: entrate e spese fisse continuano a registrarsi da sole, con le ricariche intere", i10.length >= 1 && i10.every((x) => x.amount === 2000) && f10.length >= 1 && f10.every((x) => x.amount === 500 && x.fundId === "f2")
    && A10.txs.filter((x) => x.tag === "refill" && x.fundId === "f1" && x.date > old.lastRefill).every((x) => x.amount === 300), [i10.length, f10.length]);
  const r10 = S.importPlan(empty, file10, all, "replace"), m10 = S.normState({ cfg: r10.cfg, txs: r10.txs, lastRefill: r10.lastRefill });
  t("backup 1.10 da Importa un file: stessi Fondi e stesso Piano, senza campi nuovi", JSON.stringify(noSkip(m10.cfg.funds)) === JSON.stringify(file10.cfg.funds) && JSON.stringify(m10.cfg.incomes) === JSON.stringify(file10.cfg.incomes)
    && JSON.stringify(m10.cfg.fixed) === JSON.stringify(file10.cfg.fixed) && m10.txs.length === file10.txs.length - 1 && r10.sum.skipped === 1 && m10.cfg.log.length === 0);
  /* c. backup della 1.11: esportato e riletto identico */
  const d = S.demoState(), file11 = clone({ cfg: d.cfg, txs: d.txs, lastPoint: d.lastPoint, lastRefill: d.lastRefill });
  const back = S.normState(clone(file11)), orig = S.normState(clone(file11));
  t("backup 1.11 dalla prima schermata: riletto identico", JSON.stringify(back) === JSON.stringify(orig) && JSON.stringify(back.cfg.funds) === JSON.stringify(file11.cfg.funds) && JSON.stringify(back.cfg.fixed) === JSON.stringify(file11.cfg.fixed)
    && JSON.stringify(back.cfg.incomes) === JSON.stringify(file11.cfg.incomes) && JSON.stringify(back.cfg.log) === JSON.stringify(file11.cfg.log) && JSON.stringify(back.txs) === JSON.stringify(file11.txs));
  t("backup 1.11: un secondo giro di esportazione dà lo stesso file", JSON.stringify(S.normState(clone({ cfg: back.cfg, txs: back.txs, lastPoint: back.lastPoint, lastRefill: back.lastRefill }))) === JSON.stringify(back));
  const r11 = S.importPlan(empty, file11, all, "replace"), m11 = S.normState({ cfg: r11.cfg, txs: r11.txs, lastRefill: r11.lastRefill });
  t("backup 1.11 da Importa un file con Sostituisci: Fondi, Piano e Storia identici", JSON.stringify(noSkip(m11.cfg.funds)) === JSON.stringify(file11.cfg.funds) && JSON.stringify(m11.cfg.incomes) === JSON.stringify(file11.cfg.incomes)
    && JSON.stringify(m11.cfg.fixed) === JSON.stringify(file11.cfg.fixed) && JSON.stringify(m11.cfg.log) === JSON.stringify(file11.cfg.log) && m11.lastRefill === file11.lastRefill);
  const noAdj = file11.txs.filter((x) => x.kind !== "adj");
  t("backup 1.11 con Sostituisci: movimenti identici, tranne gli scarti del Punto, con est", JSON.stringify(m11.txs) === JSON.stringify(noAdj) && m11.txs.some((x) => x.est != null));
  const E11 = S.runEngine(m11.txs, m11.cfg), Ed = S.runEngine(noAdj, d.cfg);
  t("backup 1.11 con Sostituisci: stessi saldi, stessa Cometa, stesso programma", JSON.stringify(E11.bal) === JSON.stringify(Ed.bal) && near(E11.res, Ed.res) && near(E11.invested, Ed.invested)
    && near(S.cometInfo(m11.cfg, E11).quota, S.cometInfo(d.cfg, Ed).quota) && JSON.stringify(S.planAgendaAll(m11.cfg).map((x) => x.items.map((y) => y.text))) === JSON.stringify(S.planAgendaAll(d.cfg).map((x) => x.items.map((y) => y.text)))
    && S.incomeBox(m11.cfg, m11.txs).manual[0].text === S.incomeBox(d.cfg, d.txs).manual[0].text && S.applyAutomatic(m11.txs, m11.cfg, m11.lastRefill).txs.length === m11.txs.length);
  /* d. le spunte: calendario con il Piano, Storia solo con Piano e Fondi insieme, una sola Cometa */
  const app = { cfg: { ...clone(empty.cfg), funds: [{ id: "k9", kind: "comet", name: "Spese annuali", icon: "star", color: "#9A8FC4", rule: { kind: "calendar", value: 0 }, cap: "accumulate", state: "active", star: null },
      { id: "q1", name: "Svago e uscite", icon: "music", rule: { kind: "calendar", value: 80 }, cap: "accumulate", state: "active", star: null, plan: { from: null, pauses: [], over: { [S.ymAdd(today.slice(0, 7), 1)]: 0 } } }],
      log: [S.logLine("note", null, "Avvio: prova")] }, txs: [], lastRefill: today };
  const soloFondi = S.importPlan(app, file11, { txs: false, plan: false, funds: true, accounts: false, prefs: false }, "replace");
  const sv = soloFondi.cfg.funds.find((x) => x.id === "q1"), ck = soloFondi.cfg.funds.filter((x) => S.isComet(x) && x.state !== "closed");
  t("spunte: senza il Piano il calendario resta quello dell'app", sv && sv.rule.value === 80 && Object.keys(S.fundPlan(sv).over).length === 1 && S.fundPlan(sv).pauses.length === 0, JSON.stringify(sv && sv.plan));
  t("spunte: la Cometa del file è quella dell'app, una sola", ck.length === 1 && ck[0].id === "k9" && soloFondi.cfg.funds.filter((x) => S.isComet(x)).length === 1);
  t("spunte: senza il Piano la Storia resta quella dell'app", soloFondi.cfg.log.length === 1 && soloFondi.cfg.log[0].text === "Avvio: prova");
  const tutto = S.importPlan(app, file11, all, "replace"), sv2 = tutto.cfg.funds.find((x) => x.id === "q1");
  t("spunte: con Piano e Fondi entrano calendario e Storia del file", S.fundPlan(sv2).pauses.length === 1 && tutto.cfg.log.length === file11.cfg.log.length && tutto.cfg.fixed.filter((x) => x.fundId === "k9").length === 4 && tutto.txs.filter((x) => x.fundId === "c-ricorrenze").length === 0 && tutto.txs.some((x) => x.fundId === "k9"));
  const agg = S.importPlan(app, file11, all, "add"), sv3 = agg.cfg.funds.find((x) => x.id === "q1");
  t("spunte: con Aggiungi niente di quello che c'è cambia", sv3.rule.value === 80 && S.fundPlan(sv3).pauses.length === 0 && agg.cfg.log.length === 1 && agg.cfg.funds.filter((x) => S.isComet(x)).length === 1
    && agg.cfg.funds.some((x) => x.id === "v-accumulo" && S.isOut(x) && x.worth) && agg.cfg.fixed.filter((x) => x.fundId === "k9").length === 4 && agg.cfg.incomes.some((l) => l.id === "i-lezioni" && l.auto === false));
}
console.log(`motore: ${ok} ok, ${ko} falliti`);
process.exit(ko ? 1 : 0);
