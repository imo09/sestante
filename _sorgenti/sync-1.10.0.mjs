// sestante 1.10.0 - sincronizzazione Dropbox, applicata al file compilato della 1.9.0 (i sorgenti JSX non sono nella repo).
// Uso, dalla cartella della repo: node _sorgenti/sync-1.10.0.mjs   (serve esbuild: ESBUILD=/percorso/di/esbuild/lib/main.js)
// Ogni pezzo sostituito deve comparire una volta sola: se la base cambia lo script si ferma. Chi riprende i sorgenti
// trova qui, leggibile, tutto il codice nuovo. Nomi del compilato: N = React, n = jsx, K = avviso breve, be = apri un foglio,
// e/t/l/s = cfg, movimenti, ultimo Punto, ultima ricarica; a/o/r/i = i loro "set"; ze = segni di sincronizzazione; ce = impronta; yt = stato di adesso.
import fs from 'node:fs';
const { transformSync } = (await import(process.env.ESBUILD || 'esbuild')).default ?? await import(process.env.ESBUILD || 'esbuild');
const DA = 'sestante-1.9.0.js', A = 'sestante-1.10.0.js';
let s = fs.readFileSync(DA, 'utf8');
const metti = (prima, dopo) => { const k = s.split(prima).length - 1; if (k !== 1) throw new Error(k + ' volte: ' + prima.slice(0, 90)); s = s.replace(prima, () => dopo); };
// un tratto, da un inizio a una fine (la fine resta)
const tratto = (inizio, fine, dopo) => { const i = s.indexOf(inizio), j = s.indexOf(fine, i + inizio.length); if (i < 0 || j < 0 || s.indexOf(inizio, i + 1) >= 0) throw new Error('tratto: ' + inizio.slice(0, 80)); s = s.slice(0, i) + dopo + s.slice(j); };
const stringi = codice => transformSync('__x(' + codice + ')', { minifyWhitespace: true, minifySyntax: true, target: 'es2019' }).code.trim().replace(/^__x\(/, '(').replace(/;$/, '');

metti('L0="1.9.0"', 'L0="1.10.0"');
metti('yd="",Em=', 'yd="fr0x8b8ed2ikizd",Em=');

// ---------- 1. client Dropbox ----------
tratto('re={ready:()=>!!yd', ';function fg(e){', 're=' + stringi(`{
  ready: () => !!yd && /^(https:|http:\\/\\/localhost)/.test(window.location.origin) && !!(window.crypto && crypto.subtle),
  conf: () => { try { return JSON.parse(Zt.read(kd) || 'null'); } catch (e) { return null; } },
  set: e => Zt.write(kd, JSON.stringify(e)),
  clear: () => { try { window.localStorage.removeItem(kd); } catch (e) {} },
  redirect: () => window.location.origin + window.location.pathname,
  // tipo: 'rete' (si riprova da soli), 'scaduto' (serve ricollegare), 'altro'
  guasto: (msg, tipo) => Object.assign(new Error(msg), { tipo: tipo || 'altro' }),
  manda: async (url, opt) => {
    try { return await fetch(url, { method: 'POST', cache: 'no-store', ...opt }); } catch (e) { throw re.guasto('senza rete', 'rete'); }
  },
  login: async () => {
    let e = Om(Kt(48)), st = Om(Kt(18)), a = Om(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(e))));
    // in localStorage: su iPhone il ritorno può arrivare in una scheda nuova
    Zt.write('sestante-pkce', JSON.stringify({ v: e, st }));
    window.location.href = 'https://www.dropbox.com/oauth2/authorize?' + new URLSearchParams({ client_id: yd, response_type: 'code', code_challenge: a, code_challenge_method: 'S256', redirect_uri: re.redirect(), token_access_type: 'offline', state: st });
  },
  // al ritorno da Dropbox: null se nell'indirizzo non c'è nulla, altrimenti { code } oppure { msg }
  ritorno: () => {
    let q = new URLSearchParams(window.location.search), at = null;
    if (!q.has('state') || !(q.has('code') || q.has('error'))) return null;
    try { at = JSON.parse(Zt.read('sestante-pkce') || 'null'); window.localStorage.removeItem('sestante-pkce'); } catch (e) {}
    window.history.replaceState(null, '', re.redirect());
    if (!at || at.st !== q.get('state')) return { msg: 'Collegamento a Dropbox non completato: riprova' };
    return q.has('code') ? { code: q.get('code'), v: at.v } : { msg: 'Collegamento a Dropbox annullato' };
  },
  tokenCall: async e => {
    let a = await re.manda('https://api.dropboxapi.com/oauth2/token', { body: new URLSearchParams({ client_id: yd, ...e }) });
    let j = await a.json().catch(() => ({}));
    if (!a.ok) throw j.error === 'invalid_grant' ? re.guasto('il collegamento non vale più, ricollega Dropbox', 'scaduto') : re.guasto("Dropbox non ha dato l'accesso");
    return j;
  },
  finish: async e => {
    let a = await re.tokenCall({ code: e.code, grant_type: 'authorization_code', code_verifier: e.v, redirect_uri: re.redirect() });
    re.set({ refresh: a.refresh_token, access: a.access_token, exp: Date.now() + ((a.expires_in || 14400) - 60) * 1e3, at: null });
  },
  token: async forza => {
    let e = re.conf();
    if (!e || !e.refresh) throw re.guasto('Dropbox non è collegato', 'scaduto');
    if (!forza && e.access && e.exp > Date.now()) return e.access;
    let a = await re.tokenCall({ grant_type: 'refresh_token', refresh_token: e.refresh }), c = re.conf();
    if (!c || c.refresh !== e.refresh) throw re.guasto('Dropbox non è collegato', 'scaduto');
    re.set({ ...c, access: a.access_token, exp: Date.now() + ((a.expires_in || 14400) - 60) * 1e3 });
    return a.access_token;
  },
  // chiamata a un file: rinnova il permesso una volta se Dropbox lo rifiuta. Restituisce la risposta, oppure { manca } o { conflitto }
  file: async (cosa, arg, body) => {
    for (let giro = 0; ; giro++) {
      let headers = { Authorization: 'Bearer ' + await re.token(giro > 0), 'Dropbox-API-Arg': JSON.stringify(arg) };
      if (body !== undefined) headers['Content-Type'] = 'application/octet-stream';
      let r = await re.manda('https://content.dropboxapi.com/2/files/' + cosa, { headers, body });
      if (r.ok) return { r };
      let t = await r.text().catch(() => '');
      if (/missing_scope/.test(t)) throw re.guasto('mancano i permessi sui file di Dropbox');
      if (r.status === 401 && giro === 0) continue;
      if (r.status === 401) throw re.guasto('il collegamento non vale più, ricollega Dropbox', 'scaduto');
      if (/not_found/.test(t)) return { manca: true };
      if (/insufficient_space/.test(t)) throw re.guasto('lo spazio su Dropbox è finito');
      if (/conflict/.test(t)) return { conflitto: true };
      throw re.guasto(r.status === 429 || r.status >= 500 ? 'Dropbox non risponde, riprova fra poco' : 'Dropbox ha rifiutato la richiesta');
    }
  },
  download: async () => {
    let e = await re.file('download', { path: Em });
    if (!e.r) return null;
    let rev = JSON.parse(e.r.headers.get('Dropbox-API-Result') || '{}').rev || null, data;
    try { data = await e.r.json(); } catch (x) { data = null; }
    if (!data || !data.state || !data.state.cfg || !Array.isArray(data.state.txs)) throw re.guasto("il file su Dropbox non si legge, non l'ho toccato");
    return { data, rev };
  },
  // null: intanto ha scritto un altro dispositivo
  upload: async (e, rev) => {
    let t = await re.file('upload', { path: Em, mode: rev ? { '.tag': 'update', update: rev } : { '.tag': 'add' }, autorename: false, mute: true, strict_conflict: true }, JSON.stringify(e));
    return t.r ? (await t.r.json()).rev || 'ok' : null;
  },
  // toglie il collegamento da qui, poi chiede a Dropbox di annullarlo
  lascia: () => {
    let c = re.conf(); re.clear();
    c && c.access && re.manda('https://api.dropboxapi.com/2/auth/token/revoke', { headers: { Authorization: 'Bearer ' + c.access } }).catch(() => {});
  }
}`));

// ---------- 2. icona di stato: due frecce in cerchio e un bollo con il segno dello stato, mai solo il colore ----------
metti(';function fg(e){', ';var ciclo=' + stringi(`({ stato }) => (0, n.jsxs)('svg', { className: 'ciclo c-' + stato, viewBox: '0 0 24 24', 'aria-hidden': true, children: [
  (0, n.jsx)('path', { className: 'giro', d: 'M4.5 9.3A8 8 0 0 1 18.9 8M19 3.8V8h-4.2M19.5 14.7A8 8 0 0 1 5.1 16M5 20.2V16h4.2' }),
  (0, n.jsx)('circle', { cx: 18.5, cy: 18.5, r: stato === 'attesa' ? 3.6 : 5.2 }),
  (0, n.jsx)('path', { className: 'segno', d: { spenta: 'M18.5 16.3v4.4M16.3 18.5h4.4', giro: 'M16.4 18.5v.01M18.5 18.5v.01M20.6 18.5v.01', ok: 'M16.4 18.7l1.5 1.5l2.7-3.2', attesa: '', rete: 'M16.4 18.5h4.2', errore: 'M18.5 15.9v3M18.5 21v.01' }[stato] })
] })`) + ',cicloOra=' + stringi(`(ora, d = new Date(ora)) => me($a(d)) + ' alle ' + Ge(d.getHours()) + ':' + Ge(d.getMinutes())`) + ',cicloDi=' + stringi(`(c, sy) => {
  if (!c || !c.refresh) return c && c.err ? ['errore', c.err] : ['spenta', 'Dropbox non è collegato'];
  if (sy === 'giro') return ['giro', 'allineamento in corso'];
  if (c.ask) return ['attesa', 'da decidere come unire i dati'];
  if (sy === 'rete') return ['rete', 'senza rete, si allinea quando torna'];
  if (c.err) return ['errore', c.err];
  if (sy === 'attesa' || !c.at) return ['attesa', 'modifiche in partenza fra poco'];
  return ['ok', 'allineato ' + cicloOra(c.at)];
}`) + ';function fg(e){');
metti('.topbar .where{', `.ciclo{width:23px; height:23px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; display:block}
.ciclo circle{fill:#B3C2CB; stroke:#0B1822; stroke-width:1.6}
.ciclo .segno{stroke:#0B1822; stroke-width:1.7}
.ciclo.c-ok circle{fill:#5DB8A8}
.ciclo.c-errore circle{fill:#E8897E}
.ciclo.c-attesa circle{fill:#0B1822; stroke:currentColor}
.t-past .ciclo circle{fill:#4A5B68; stroke:var(--paper)}
.t-past .ciclo .segno{stroke:var(--paper)}
.t-past .ciclo.c-ok circle{fill:#1F7468}
.t-past .ciclo.c-errore circle{fill:#A8443A}
.t-past .ciclo.c-attesa circle{fill:var(--paper); stroke:currentColor}
.ciclo.c-giro .giro{transform-origin:12px 12px; animation:ciclo 1.1s linear infinite}
@keyframes ciclo{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.ciclo.c-giro .giro{animation:none}}
.topbar .where{`);
metti('(0,n.jsx)("div",{className:"grow"}),(0,n.jsx)("button",{className:"icobtn"+($g?" dot":"")', '(0,n.jsx)("div",{className:"grow"}),u&&re.ready()&&' + stringi(`(0, n.jsx)('button', { className: 'icobtn sincro', 'aria-label': 'Sincronizzazione: ' + cicloDi(Ra, sy)[1], title: 'Sincronizzazione: ' + cicloDi(Ra, sy)[1], onClick: () => Ne.syncTap(), children: (0, n.jsx)(ciclo, { stato: cicloDi(Ra, sy)[0] }) })`) + ',(0,n.jsx)("button",{className:"icobtn"+($g?" dot":"")');

// ---------- 3. il giro ----------
metti('[Ra,Da]=(0,N.useState)(()=>re.conf())', '[Ra,Da]=(0,N.useState)(()=>re.conf()),[sy,setSy]=(0,N.useState)(""),chi=(0,N.useRef)(""),ancora=(0,N.useRef)(!1),zitto=(0,N.useRef)(!1),giroRif=(0,N.useRef)(null)');
// un salvataggio programma un giro; non quello che ha appena portato qui le novità di Dropbox
metti('Ra&&Ra.refresh&&re.ready()&&(clearTimeout(sr.current),sr.current=setTimeout(()=>ir(!0),8e3))', stringi(`zitto.current ? (zitto.current = false) : (re.conf() || {}).refresh && re.ready() && e.onboarded && !e.demo && ce.vista && (clearTimeout(sr.current), setSy(x => x === 'giro' ? x : 'attesa'), sr.current = setTimeout(() => giroRif.current(true), 8e3)), ce.vista = true`));
tratto('ir=async w=>{', ',[u]);let Ne={', stringi(`async w => {
  // w vero: giro automatico, che parla solo se è il primo dopo l'apertura. Falso: lo ha chiesto chi usa l'app
  if (!w) chi.current = 'tocco';
  if (!re.ready() || !yt.current || !(re.conf() || {}).refresh) return;
  if (Ks.current) { ancora.current = true; return; }
  let voce = () => { let x = chi.current; chi.current = ''; return x; };
  if (yt.current.cfg.demo) { voce() === 'tocco' && K('Dati di prova: non si allineano con Dropbox'); return; }
  if (navigator.onLine === false) { setSy('rete'); voce() === 'tocco' && K('Senza rete: si allinea da solo quando torna'); return; }
  clearTimeout(sr.current); Ks.current = true; ancora.current = false; setSy('giro');
  let legame = (re.conf() || {}).refresh, segna = x => {   // solo se intanto non è stato scollegato
    let c = re.conf(); if (!c || c.refresh !== legame) return false;
    let v = { ...c, ...x }; re.set(v); Da(v); return true;
  };
  try {
    for (let k = 0; ; k++) {
      if (k > 5) throw re.guasto('troppe modifiche insieme, riprova');
      let z = yt.current, E = await re.download(), U = E && E.data.state;
      if ((re.conf() || {}).refresh !== legame) return;
      if (yt.current !== z) continue;
      if (!z.cfg.onboarded) {   // prima schermata: si riprende da Dropbox, non si manda nulla
        if (U && U.cfg.onboarded) { adotta(U); segna({ at: new Date().toISOString(), err: null, ok: true, ask: false }); voce(); K('Dati ripresi da Dropbox'); }
        else { segna({ ok: !!U, err: null }); voce(); K('Su Dropbox non ci sono ancora dati: comincia da qui'); }
        setSy(''); return;
      }
      // prima unione fra due archivi già avviati: decide chi usa l'app
      if (U && U.cfg.onboarded && !(re.conf() || {}).ok) {
        segna({ ask: true, err: null }); setSy('');
        voce() && be({ type: 'confirm', title: 'Su Dropbox ci sono già dei dati', saved: false,
          text: 'Usa quelli di Dropbox se sono lo stesso sestante di un altro dispositivo: qui prendono il posto di quelli di adesso. Unisci se sono dati diversi: Fondi e Stelle con lo stesso nome restano separati. In tutti e due i casi scarico prima una copia dei dati di qui.',
          a: 'Usa quelli di Dropbox', onA: () => Ne.syncPick(true), b: 'Unisci', onB: () => Ne.syncPick(false) });
        return;
      }
      let q = U ? O0(z, U) : z;
      if ((!U || JSON.stringify(U) !== JSON.stringify(q)) && !(await re.upload({ format: 'sestante-sync', v: 1, dev: q0(), at: new Date().toISOString(), state: q }, E ? E.rev : null))) continue;
      if ((re.conf() || {}).refresh !== legame) return;
      if (yt.current !== z) continue;   // è cambiato qualcosa mentre si aspettava: si rifà, per non perderlo
      let nuove = JSON.stringify(q.txs) !== JSON.stringify(z.txs) || JSON.stringify(cg(q.cfg)) !== JSON.stringify(cg(z.cfg)) || Td.some(([, g]) => JSON.stringify(q.cfg[g]) !== JSON.stringify(z.cfg[g]));
      if (JSON.stringify(q) !== JSON.stringify(z)) { zitto.current = true; ze.current = q.sync; ce.current = xd(q.cfg, q.txs); a(q.cfg); o(q.txs); r(q.lastPoint); i(q.lastRefill); }
      segna({ at: new Date().toISOString(), err: null, ok: true, ask: false }); setSy('');
      if (voce()) K(nuove ? 'Allineato: arrivate novità da Dropbox' : 'Allineato con Dropbox');
      return;
    }
  } catch (x) {
    let v = voce();
    if ((re.conf() || {}).refresh !== legame) { setSy(''); return; }
    if (x.tipo === 'rete') { setSy('rete'); v === 'tocco' && K('Senza rete: si allinea da solo quando torna'); return; }
    let msg = x.message || 'errore';
    if (x.tipo === 'scaduto') { re.set({ err: msg }); Da({ err: msg }); } else segna({ err: msg });
    setSy(''); (v || x.tipo === 'scaduto') && K('Non allineato: ' + msg);
  } finally { Ks.current = false; if (ancora.current) { ancora.current = false; setTimeout(() => giroRif.current(!chi.current), 300); } }
}`).replace(/^/, 'ir=') + ',adotta=' + stringi(`U => {   // prende i dati di Dropbox al posto di quelli di qui; restano di questo dispositivo occhio, spiegazioni e promemoria
  let z = yt.current, q = O0({ cfg: { ...z.cfg, funds: [], incomes: [], fixed: [], accounts: [] }, txs: [], lastPoint: null, lastRefill: null, sync: { ...lr(), cfgAt: -1 } }, U), A = Ld(q);
  ze.current = q.sync; ce.current = xd(A.cfg, A.txs);
  let g = Os(A.txs, A.cfg, A.lastRefill || j());   // ciò che gira da solo recupera fino a oggi
  a({ ...A.cfg, incomes: g.incomes, fixed: g.fixed }); o(g.txs); r(A.lastPoint); i(g.lastRefill);
  return A;
}`) + ';giroRif.current=ir;' + stringi(`(0, N.useEffect)(() => {
  if (!u || !re.ready()) return;
  let w = re.ritorno(), t1 = 0, quando = () => { !document.hidden && giroRif.current(true); }, via = () => { (re.conf() || {}).refresh && setSy(x => x === 'giro' ? x : 'rete'); };
  if (w && w.code) re.finish(w).then(() => { Da(re.conf()); K('Dropbox collegato'); setTimeout(() => giroRif.current(false), 900); }, x => { K('Dropbox non collegato: ' + x.message); });
  else {
    if (w) K(w.msg);
    if ((re.conf() || {}).refresh) t1 = setTimeout(() => { chi.current = chi.current || 'apertura'; giroRif.current(true); }, 1500);
  }
  document.addEventListener('visibilitychange', quando); window.addEventListener('online', quando); window.addEventListener('offline', via);
  return () => { clearTimeout(t1); document.removeEventListener('visibilitychange', quando); window.removeEventListener('online', quando); window.removeEventListener('offline', via); };
}, [u])`).slice(1, -1).replace(/,\s*\[u\]\)$/, ''));

// ---------- 4. comandi ----------
tratto('syncOn:()=>{', ',move:(w,A,z,E)=>{', stringi(`{
  syncOn: () => { if (e.demo) { K('Dati di prova: esci dalla fascia in alto, poi collega Dropbox'); return; } re.login().catch(() => K('Non riesco ad aprire Dropbox')); },
  syncOff: () => { clearTimeout(sr.current); re.lascia(); Da(null); setSy(''); K('Dropbox scollegato: il file resta là'); },
  syncNow: w => { !w && navigator.onLine !== false && !e.demo && K('Allineo con Dropbox'); return ir(w); },
  syncTap: () => { if (Ra && Ra.refresh) Ne.syncNow(false); else { be({ type: 'settings', sync: true }); K('Dropbox non è collegato: collegalo da qui'); } },
  syncPick: usa => {
    Ne.safetyCopy();
    let c = { ...re.conf(), ask: false };
    if (!usa) { c.ok = true; re.set(c); Da(c); setTimeout(() => giroRif.current(false), 300); return; }
    let z = yt.current; setSy('giro');
    re.download().then(E => {
      if (!(re.conf() || {}).refresh || yt.current !== z) { setSy(''); K('I dati sono cambiati nel frattempo: riprova'); return; }
      if (E) adotta(E.data.state);
      c = { ...re.conf(), ok: true, ask: false, err: null, at: new Date().toISOString() }; re.set(c); Da(c); setSy(''); K('Dati ripresi da Dropbox');
    }, x => { setSy(x.tipo === 'rete' ? 'rete' : ''); K('Non riuscito: ' + x.message); });
  }
}`).slice(2, -2));
// Azzera e "PIN dimenticato" scollegano questo dispositivo: altrimenti l'azzeramento svuoterebbe anche gli altri, o i dati tornerebbero senza PIN
metti('reset:()=>{', 'reset:()=>{clearTimeout(sr.current),re.conf()&&re.lascia(),Da(null),setSy(""),ze.current=lr(),ce.current=null,');
metti('eo=()=>{Y.current=null,', 'eo=()=>{re.conf()&&re.lascia(),Da(null),setSy(""),Y.current=null,');

// ---------- 5. prima schermata: Riprendi da Dropbox ----------
metti('ex=({onGuided:e,onFile:a,onDemo:t})=>{', 'ex=({onGuided:e,onFile:a,onDemo:t,onDropbox:dbx,sy:gira})=>{');
metti('{onGuided:()=>x("guided"),onFile:Ug,onDemo:_g}', '{onGuided:()=>x("guided"),onFile:Ug,onDemo:_g,sy,onDropbox:re.ready()?()=>Ra&&Ra.refresh?Ne.syncNow(!1):Ne.syncOn():null}');
const importa = '(0,n.jsxs)("button",{className:"card startopt",onClick:()=>l("import")';
metti(importa, stringi(`dbx && (0, n.jsxs)('button', { className: 'card startopt', onClick: dbx, children: [
  (0, n.jsx)('span', { className: 'ico', children: (0, n.jsx)(ciclo, { stato: gira === 'giro' ? 'giro' : 'spenta' }) }),
  (0, n.jsxs)('span', { children: [(0, n.jsx)('b', { children: 'Riprendi da Dropbox' }), (0, n.jsx)('small', { children: gira === 'giro' ? 'Cerco i tuoi dati...' : 'Usi già sestante su un altro dispositivo collegato a Dropbox: i dati arrivano qui.' })] }),
  (0, n.jsx)(Te, { size: 18, className: 'faint' })
] })`) + ',' + importa);

// ---------- 6. Impostazioni e Guida ----------
metti('syncInfo:Ra})', 'syncInfo:Ra&&{...Ra,sy},syncFuoco:p.sync})');
metti('secHdr:r,syncInfo:s})=>{', 'secHdr:r,syncInfo:s,syncFuoco:fuoco})=>{(0,N.useEffect)(()=>{if(!fuoco)return;let x=document.getElementById("sincronizzazione");x&&x.scrollIntoView({block:"center"})},[]);');
metti('=({info:e,act:a})=>{let t=!!(e&&e.refresh),o=e&&e.at?new Date(e.at):null;return(0,n.jsxs)("div",{children:[', '=({info:e,act:a})=>{let t=!!(e&&e.refresh),frase=cicloDi(e,e&&e.sy);return(0,n.jsxs)("div",{id:"sincronizzazione",children:[');
tratto('children:re.ready()?t?`Collegato.', '})]}),(0,n.jsx)(yl,{size:17,className:"arr"})', 'children:' + stringi(`!re.ready() ? 'Serve sestante aperto dal suo indirizzo https.' : t ? 'Collegato: ' + frase[1] + '.' : (e && e.err ? 'Non collegato: ' + e.err + '. ' : '') + 'Un file nella cartella che Dropbox riserva a sestante. Il PIN protegge questo dispositivo, non il file su Dropbox.'`));
metti('onClick:()=>a.syncNow(!1),children:[(0,n.jsx)("span",{className:"ico",children:(0,n.jsx)(Hl,{size:17})})', 'onClick:()=>a.syncNow(!1),children:[(0,n.jsx)("span",{className:"ico",children:(0,n.jsx)(ciclo,{stato:frase[0]})})');
metti('s:"Vivono solo su questo dispositivo."', 's:"Su questo dispositivo, e nel tuo Dropbox se lo colleghi."');
tratto('"Ogni movimento e ogni modifica hanno la loro data, e chi elimina', '],["Dati di prova"', JSON.stringify('Facoltativa. Collega Dropbox dalle Impostazioni su ogni dispositivo, oppure scegli Riprendi da Dropbox nella prima schermata. sestante si allinea da solo all\'apertura, dopo ogni modifica e quando torna la rete: vale la modifica più recente, senza doppioni. Le due frecce in alto dicono lo stato: spunta se è allineato, anello se qualcosa aspetta, trattino senza rete, punto esclamativo se qualcosa non va, più se Dropbox non è collegato. Un tocco allinea subito. Azzera scollega questo dispositivo e non tocca il file su Dropbox, che non è cifrato da sestante.'));

fs.writeFileSync(A, s);
for (const f of ['index.html', 'sw.js']) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replaceAll('1.9.0', '1.10.0'));
console.log(A, s.length);
