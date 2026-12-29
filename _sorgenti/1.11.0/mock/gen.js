// Mock della 1.11.0: genera mock.html con tutte le schermate. Uso: node gen.js, poi apri mock.html nel browser.
// Sono disegni statici con dati di esempio: servono come riferimento per aspetto e disposizione, non come codice dell'app.
const fs = require('fs');
const IC = JSON.parse(fs.readFileSync('icone.json', 'utf8'));
Object.assign(IC, {
  search: '<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path>',
  star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"></path>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect>',
  sync: '<path d="M4.5 9.3A8 8 0 0 1 18.9 8M19 3.8V8h-4.2M19.5 14.7A8 8 0 0 1 5.1 16M5 20.2V16h4.2"></path>',
  grip: '<path d="M9 6v12M15 6v12"></path>',
  repeat: '<path d="m17 2 4 4-4 4"></path><path d="M3 11v-1a4 4 0 0 1 4-4h14"></path><path d="m7 22-4-4 4-4"></path><path d="M21 13v1a4 4 0 0 1-4 4H3"></path>',
  check: '<path d="M20 6 9 17l-5-5"></path>',
});
const i = (n, s = 16, extra = '') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${IC[n] || ''}</svg>`;
const fonts = [['Space Grotesk', 'space-grotesk', [400, 500, 600, 700]], ['Space Mono', 'space-mono', [400, 700]], ['Poppins', 'poppins', [600]]].map(([fam, pkg, ws]) => ws.map(w => `@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};src:url(../../../fonts/${pkg}-latin-${w}-normal.woff2) format('woff2')}`).join('\n')).join('\n');

const FONDI = [
  ['Spesa alimentare', 'shopping-basket', '#5FA98C', '390,45', '198,75', 300, .66],
  ['Svago e uscite', 'music', '#D79A5E', '324,44', '77,35', 100, .77],
  ['Casa', 'home', '#9A8FC4', '99,93', '668,03', 650, 1],
  ['Utenze', 'zap', '#E0A45E', '304,77', '53,31', 110, .48],
  ['Salute', 'heart', '#CC7C9B', '45,66', '48,97', 60, .82],
  ['Trasporti', 'bus', '#6E9DC4', '25,83', '66,72', 70, .95],
];
const STELLE = [
  ['Fondo emergenze', 'umbrella', '3.700,00', '5.000,00', .74, 'arriva a set 2027, 15 mesi di anticipo'],
  ['Ricorrenze', 'repeat', '430,00', '600,00', .72, 'prossima: Assicurazione moto, giu 2027', true],
  ['Auto nuova', 'car', '2.800,00', '8.000,00', .35, 'arriva a feb 2029, 10 mesi di anticipo'],
];
const VOCI = [['Casa', 'home', '#9A8FC4', '668,03', .60, '+2%'], ['Spesa alimentare', 'shopping-basket', '#5FA98C', '198,75', .18, '-31%'], ['Svago e uscite', 'music', '#D79A5E', '77,35', .07, '-22%'], ['Trasporti', 'bus', '#6E9DC4', '66,72', .06, '-4%'], ['Utenze', 'zap', '#E0A45E', '53,31', .05, '-51%'], ['Salute', 'heart', '#CC7C9B', '48,97', .04, '-18%']];
const MP = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const S_RES = { past: [6950, 7120, 7290, 7450, 7500, 7680, 7850, 7760, 7940, 8090, 8290, 9088], fut: [9328, 9568, 9808, 10048, 10288, 10528, 10888, 11248, 11608, 12118, 12628, 15268], inP: [2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 4000], outP: [1180, 1320, 1250, 1210, 1460, 1240, 1205, 1810, 1215, 1275, 1150, 1113], inF: [2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 2000, 4000], outF: [1760, 1760, 1760, 1760, 1760, 1760, 1640, 1640, 1640, 1490, 1490, 1490], max: 16000, min: 5000, ticks: [5000, 10000, 15000], bmax: 4000, bticks: [2000, 4000], marks: [[5, 'Assicurazione'], [8, 'Emergenze']] };
const S_FND = { past: [180, 160, 180, 170, 190, 200, 215, 255, 255, 250, 260, 324], fut: [334, 244, 154, 64, 74, 84, 244, 254, 264, 274, 284, 294], inP: Array(12).fill(100), outP: [95, 120, 80, 110, 140, 90, 85, 160, 100, 105, 90, 77], inF: [100, 0, 0, 0, 100, 100, 250, 100, 100, 100, 100, 100], outF: Array(12).fill(90), max: 400, min: 0, ticks: [100, 200, 300], bmax: 250, bticks: [100, 200], marks: [[1, 'pausa'], [6, '250,00']] };

// grafico unico: linea (saldo) sopra, barre mensili (entra / esce) sotto, passato a sinistra e futuro a destra
function rotta(W, H, S, o = {}) {
  const padL = 46, padR = 12, n = 24, cw = (W - padL - padR) / n, x = k => padL + cw * (k + .5);
  const lineT = 30, lineB = Math.round(H * .50), base = H - 42, up = base - lineB - 22, mn = S.min || 0;
  const y = v => lineB - ((v - mn) / (S.max - mn)) * (lineB - lineT);
  const yb = v => base - (v / S.bmax) * up;
  const pts = [...S.past, ...S.fut].map((v, k) => [x(k), y(v)]);
  const path = a => a.map((p, k) => (k ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const pastPts = pts.slice(0, 12), futPts = pts.slice(11);
  const today = padL + cw * 12, R = W - padR;
  const lab = t => t >= 1000 ? (t / 1000 + 'k').replace('.', ',') : t;
  let s = `<svg class="gr" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Dodici mesi passati e dodici previsti">`;
  s += `<defs><linearGradient id="ga${W}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9EDEC" stop-opacity=".16"/><stop offset="1" stop-color="#E9EDEC" stop-opacity="0"/></linearGradient><linearGradient id="gb${W}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8A867" stop-opacity=".22"/><stop offset="1" stop-color="#E8A867" stop-opacity="0"/></linearGradient></defs>`;
  s += `<rect x="${today}" y="6" width="${R - today}" height="${H - 12}" rx="14" fill="rgba(232,168,103,.045)"/>`;
  // griglia della linea
  S.ticks.forEach(t => { s += `<line x1="${padL}" x2="${R}" y1="${y(t)}" y2="${y(t)}" stroke="rgba(233,237,236,.13)" stroke-dasharray="2 4"/><text x="${padL - 8}" y="${y(t) + 3.5}" text-anchor="end" class="ax">${lab(t)}</text>`; });
  // griglia delle barre
  S.bticks.forEach(t => { s += `<line x1="${padL}" x2="${R}" y1="${yb(t)}" y2="${yb(t)}" stroke="rgba(233,237,236,.13)" stroke-dasharray="2 4"/><text x="${padL - 8}" y="${yb(t) + 3.5}" text-anchor="end" class="ax">${lab(t)}</text>`; });
  s += `<text x="${padL - 8}" y="${base + 3.5}" text-anchor="end" class="ax">0</text>`;
  for (let k = 0; k <= n; k += 3) s += `<line x1="${padL + cw * k}" x2="${padL + cw * k}" y1="${lineT - 6}" y2="${base}" stroke="rgba(233,237,236,.06)"/>`;
  const sel = o.sel == null ? 11 : o.sel;
  s += `<rect x="${x(sel) - cw / 2 + 2}" y="12" width="${cw - 4}" height="${H - 18}" rx="10" fill="rgba(233,237,236,.07)" stroke="rgba(233,237,236,.16)"/>`;
  s += `<path d="${path(pastPts)} L${pastPts[11][0]} ${lineB} L${pastPts[0][0]} ${lineB} Z" fill="url(#ga${W})"/><path d="${path(futPts)} L${futPts[futPts.length - 1][0]} ${lineB} L${futPts[0][0]} ${lineB} Z" fill="url(#gb${W})"/>`;
  s += `<path d="${path(pastPts)}" fill="none" stroke="#E9EDEC" stroke-width="2.2" stroke-linejoin="round"/><path d="${path(futPts)}" fill="none" stroke="#E8A867" stroke-width="2.2" stroke-dasharray="5 4" stroke-linejoin="round"/>`;
  s += `<line x1="${padL}" x2="${R}" y1="${base}" y2="${base}" stroke="rgba(233,237,236,.3)"/>`;
  const bw = Math.min(9, cw * .26);
  for (let k = 0; k < n; k++) {
    const f = k >= 12, vi = (f ? S.inF : S.inP)[k % 12], vo = (f ? S.outF : S.outP)[k % 12];
    s += `<rect x="${x(k) - bw - 1}" y="${yb(vi)}" width="${bw}" height="${base - yb(vi)}" rx="2" fill="#5DB8A8" opacity="${f ? .4 : 1}"/><rect x="${x(k) + 1}" y="${yb(vo)}" width="${bw}" height="${base - yb(vo)}" rx="2" fill="#D97C71" opacity="${f ? .4 : 1}"/>`;
    s += `<text x="${x(k)}" y="${H - 26}" text-anchor="middle" class="ax${k === sel ? ' on' : ''}">${MP[k % 12]}</text>`;
    if (k % 12 === 0) s += `<text x="${x(k)}" y="${H - 12}" text-anchor="middle" class="ax yr">${f ? 2027 : 2026}</text>`;
  }
  // medie del passato: una riga per entrate e una per uscite
  const mi = S.inP.reduce((p, c) => p + c, 0) / 12, mo = S.outP.reduce((p, c) => p + c, 0) / 12;
  s += `<line x1="${padL}" x2="${today}" y1="${yb(mi)}" y2="${yb(mi)}" stroke="#5DB8A8" stroke-width="1.2" stroke-dasharray="6 3"/><line x1="${padL}" x2="${today}" y1="${yb(mo)}" y2="${yb(mo)}" stroke="#D97C71" stroke-width="1.2" stroke-dasharray="6 3"/>`;
  S.marks.forEach(([m, t]) => { const p = pts[12 + m]; s += `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#E8A867" opacity=".2"/><circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#E8A867" stroke="#0B1822" stroke-width="1.5"/><text x="${p[0]}" y="${p[1] - 14}" text-anchor="middle" class="ax mk">${t}</text>`; });
  s += `<line x1="${today}" x2="${today}" y1="4" y2="${base}" stroke="#E8A867" stroke-width="1.5"/><circle cx="${today}" cy="${(pts[11][1] + pts[12][1]) / 2}" r="4" fill="#fff" stroke="#0B1822" stroke-width="1.5"/>`;
  s += `<text x="${today - 10}" y="16" text-anchor="end" class="zone">PASSATO</text><text x="${today + 10}" y="16" class="zone ot">FUTURO</text>`;
  return s + '</svg>';
}
const riga = ([nm, ic, col, val, sub, , p], meta, o = {}) => `<div class="riga${o.on ? ' on' : ''}"><span class="tile" style="background:${col}">${i(ic, 15)}</span><div class="mid"><b>${nm}</b><small>${meta}</small><span class="g"><i style="width:${Math.round(p * 100)}%;background:${col}"></i></span></div><div class="v num">${val}<small>${sub}</small></div></div>`;
const anello = (p, ic, c = '#E8A867') => { const r = 17, C = 2 * Math.PI * r; return `<span class="ring"><svg width="42" height="42" viewBox="0 0 42 42"><circle cx="21" cy="21" r="${r}" fill="none" stroke="rgba(14,29,42,.1)" stroke-width="3.5"/><circle cx="21" cy="21" r="${r}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 21 21)"/></svg><em>${i(ic, 15)}</em></span>`; };
const stella = ([nm, ic, have, tgt, p, meta, rip]) => `<div class="riga st">${anello(p, ic)}<div class="mid"><b>${nm}${rip ? `<span class="tag">Cometa</span>` : ''}</b><small>${meta}</small></div><div class="v num">${Math.round(p * 100)}%<small>${have} di ${tgt}</small></div></div>`;
const testa = (ic, t, sub, cls) => `<header class="ph ${cls}"><span class="pi">${i(ic, 15)}</span><b>${t}</b><small>${sub}</small><span class="grow"></span><button aria-label="Chiudi il riquadro ${t}">${i('x', 14)}</button></header>`;
const pianoRiga = `<div class="piano"><span class="pc">${i('compass', 15)}</span><b>Piano del mese</b><span class="grow"></span><small>restano liberi</small><em class="num pos">240,00</em>${i('chevron-right', 15)}</div><div class="pianosub"><span>entrano <b class="num">2.000,00</b></span><span>assegnati <b class="num">1.760,00</b></span><span>ricarica il 1 gen</span></div>`;
const pPassato = (o = {}) => `<section class="pan">${testa('landmark', 'Passato', o.sub || 'dicembre 2026', 'past')}<div class="pb">
<div class="tools"><div class="seg"><span>Settimane</span><span class="on">Mesi</span><span>Anni</span><span>Periodo</span></div><label class="cerca">${i('search', 14)}<span>${o.q || 'Cerca nota, voce, importo'}</span></label></div>
<div class="trio"><div><small>${o.t ? 'Ricarica' : 'Entrate'}</small><b class="num">${o.t ? o.t[0] : '4.000,00'}</b><i>${o.t ? o.t[3] : 'media 2.166,67'}</i></div><div><small>${o.t ? 'Speso' : 'Uscite'}</small><b class="num">${o.t ? o.t[1] : '1.113,13'}</b><i>${o.t ? o.t[4] : 'media 1.285,67'}</i></div><div><small>${o.t ? 'Avanzo' : 'Saldo'}</small><b class="num pos">${o.t ? o.t[2] : '2.886,87'}</b><i>${o.t ? o.t[5] : 'media 881,00'}</i></div></div>
${o.body || `<h4>Uscite per voce<small>rispetto alla media di 12 mesi</small></h4>` + VOCI.map(v => `<div class="riga"><span class="tile" style="background:${v[2]}">${i(v[1], 15)}</span><div class="mid"><b>${v[0]}</b><span class="g"><i style="width:${Math.round(v[4] * 100)}%;background:${v[2]}"></i></span></div><div class="v num">${v[3]}<small class="${v[5][0] === '-' ? 'pos' : 'neg'}">${v[5]} sulla media</small></div></div>`).join('') + (o.full ? `<h4>Entrate<small>4.000,00</small></h4><div class="riga"><span class="tile" style="background:#4FA69C">${i('banknote', 15)}</span><div class="mid"><b>Stipendio</b><small>arrivato il 27, come da stima</small></div><div class="v num">2.000,00</div></div><div class="riga"><span class="tile" style="background:#E098AC">${i('gift', 15)}</span><div class="mid"><b>Tredicesima</b><small>arrivata il 15, 70% alle Stelle</small></div><div class="v num">2.000,00</div></div>` : '')}
</div></section>`;
const pPresente = (o = {}) => `<section class="pan">${testa('anchor', 'Presente', o.sub || 'oggi, 29 dicembre', 'pres')}<div class="pb">${o.body || pianoRiga + `<h4>Fondi<small>6 - 1.191,08</small><span class="grow"></span><button class="add" aria-label="Aggiungi Fondo">${i('plus', 14)}</button></h4>` + FONDI.map(f => riga(f, `speso ${f[4]} dalla ricarica`, {})).map((r, k) => r.replace('<small>speso', '<small>speso').replace(/<div class="v num">([^<]+)<small>[^<]+<\/small>/, (m, a) => `<div class="v num">${a}<small>${FONDI[k][5]} al mese</small>`)).join('')}</div></section>`;
const pFuturo = () => `<section class="pan">${testa('sparkles', 'Futuro', 'se non cambia niente', 'fut')}<div class="pb">
<div class="prev"><small>Riserva prevista a dic 2027</small><b class="num">15.268,26</b><div class="seg sm"><span>6</span><span class="on">12</span><span>24</span></div></div>
<div class="verd"><span class="dot"></span><div><b>Rotta sostenibile</b><small>In 12 mesi la Riserva cresce di 6.180,00.</small></div>${i('chevron-down', 15)}</div>
<button class="lungo">${i('table2', 15)} Mese per mese</button>
<h4>Stelle<small>3 - 7.360,00</small><span class="grow"></span><button class="add" aria-label="Aggiungi Stella">${i('plus', 14)}</button></h4>${STELLE.map(stella).join('')}</div></section>`;
const chip = (ic, t, on) => `<button class="tg${on ? ' on' : ''}" aria-pressed="${on}">${i(ic, 14)}${t}</button>`;
function plancia({ id, w, h, pan, S = S_RES, skyL, chartH = 236, filtro, mpm, chiuso, legend = ['Riserva', 'entra', 'esce'] }) {
  const left = 300, cw = w - 64 - left - 28;
  const cols = pan.map(p => p.fr + 'fr').join(' 14px ');
  return `<div id="${id}" class="ab larga" style="width:${w}px;height:${h}px">
<div class="sky"><div class="bar"><span class="wm">sestante</span><div class="tgs" role="group" aria-label="Riquadri visibili">${chip('landmark', 'Passato', pan.some(p => p.k === 'a'))}${chip('anchor', 'Presente', pan.some(p => p.k === 'b'))}${chip('sparkles', 'Futuro', pan.some(p => p.k === 'c'))}</div><span class="grow"></span>${filtro ? `<span class="filtro">${i('music', 13)}${filtro}${i('x', 12)}</span>` : ''}<button class="pill${typeof mpm !== 'undefined' && mpm ? ' on' : ''}">${i('table2', 16)}Mese per mese</button><button class="ib" aria-label="Sincronizzazione">${i('sync', 20)}</button><button class="ib" aria-label="Impostazioni">${i('settings', 20)}</button><button class="cta">${i('plus', 16)}Movimento</button></div>
${chiuso ? `<div class="fascia"><small class="lbl">${i('anchor', 13)} Riserva</small><b class="num big">9.088,26</b><span class="sep"></span><span class="kv2">nei Fondi <b class="num">8.551,08</b></span><span class="kv2">in tutto <b class="num">17.639,34</b></span><span class="kv2">prevista a dic 2027 <b class="num ot">15.268,26</b></span><span class="grow"></span><button class="punto">${i('scale', 16)}<b>Fai il Punto</b><small>18 giorni fa</small></button><button class="pill">${i('chevron-down', 15)}Mostra il grafico</button></div></div>` : ''}<div class="hero"${chiuso ? ' hidden' : ''}><div class="res" style="width:${left}px">${skyL}</div><div class="ch"><div class="leg"><span><i class="l1"></i>${legend[0]}</span><span><i class="l2"></i>prevista</span><span><i class="b1"></i>${legend[1]}</span><span><i class="b2"></i>${legend[2]}</span><span><i class="md"></i>media 12 mesi</span><span class="grow"></span>${filtro ? '' : '<div class="seg dk sm"><span class="on">Riserva</span><span>In tutto</span></div>'}<div class="seg dk sm"><span>6</span><span class="on">12</span><span>24</span></div><button class="cl" aria-label="Chiudi il grafico">${i('chevron-down', 15, 'style="transform:rotate(180deg)"')}</button></div>${rotta(cw, chartH, S, {})}</div></div>${chiuso ? '' : '</div>'}
<div class="desk" style="grid-template-columns:${cols}">${pan.map((p, k) => (k ? `<span class="hand" aria-hidden="true">${i('grip', 14)}</span>` : '') + p.html).join('')}</div></div>`;
}
const skyRes = `<small class="lbl">${i('anchor', 13)} Riserva</small><b class="big num">9.088,26</b><div class="sub"><span>nei Fondi <b class="num">8.551,08</b></span><span>in tutto <b class="num">17.639,34</b></span></div><button class="punto">${i('scale', 16)}<b>Fai il Punto</b><small>18 giorni fa</small></button>`;
const skyFondo = `<small class="lbl"><span class="tile" style="background:#D79A5E;width:22px;height:22px;border-radius:7px">${i('music', 12)}</span> Svago e uscite</small><b class="big num">324,44</b><div class="sub"><span>ricarica <b class="num">100,00</b> al mese</span><span>speso <b class="num">77,35</b></span></div><button class="punto ghost">${i('plus', 16)}<b>Spesa da questo Fondo</b></button>`;
const movs = [['27 dic', 'Cena fuori', '28,50'], ['20 dic', 'Aperitivo', '18,00'], ['13 dic', 'Cinema', '16,00'], ['5 dic', 'Libreria', '14,85']];
const bodyMov = `<h4>4 movimenti trovati<small>somma 77,35</small></h4>` + movs.map(m => `<div class="riga mv"><span class="tile" style="background:#D79A5E">${i('music', 15)}</span><div class="mid"><b>${m[1]}</b><small>${m[0]} 2026 - Svago e uscite</small></div><div class="v num">-${m[2]}</div></div>`).join('') + `<h4>Negli ultimi 12 mesi<small>media 104,36 al mese</small></h4><div class="mini"><span>massimo <b class="num">160,00</b> ago</span><span>minimo <b class="num">77,35</b> dic</span><span>totale <b class="num">1.252,35</b></span></div>`;
const bodyFondo = `<div class="kv"><div><small>Saldo</small><b class="num">324,44</b></div><div><small>Ricarica</small><b class="num">100,00</b></div><div><small>A fine mese</small><b>accumula</b></div></div>
<div class="prog"><b>${i('pause', 13)} In programma</b><div><span>Pausa da feb ad apr 2027</span><small>la ricarica riparte a mag 2027</small></div><div><span>Lug 2027: 250,00 invece di 100,00</span><small>solo quel mese</small></div></div>
<h4>Spese fisse su questo Fondo<small>1</small></h4><div class="riga mv"><span class="tile" style="background:#D79A5E">${i('repeat', 15)}</span><div class="mid"><b>Abbonamento musica</b><small>ogni mese, il 5</small></div><div class="v num">-10,99</div></div>
<h4>Dove va<small>prossimi 12 mesi</small></h4><div class="mini"><span>ricariche previste <b class="num">1.050,00</b></span><span>saldo a dic 2027 <b class="num">294,44</b></span></div><div class="btns"><button>Riempi</button><button>Sposta</button><button>Modifica</button></div>`;

// ---- telefono con la stessa identità ----
function tel(id, tab) {
  const nav = `<nav class="bn"><div class="nb"><span class="${tab === 'a' ? 'on' : ''}">${i('landmark', 18)}Passato</span><span class="${tab === 'b' ? 'on' : ''}">${i('anchor', 18)}Presente</span><span class="${tab === 'c' ? 'on' : ''}">${i('sparkles', 18)}Futuro</span></div><button class="fab" aria-label="Nuovo movimento">${i('plus', 24)}</button></nav>`;
  const top = `<div class="bar"><span class="wm">sestante</span><span class="grow"></span><button class="ib" aria-label="Sincronizzazione">${i('sync', 20)}</button><button class="ib" aria-label="Impostazioni">${i('settings', 20)}</button></div>`;
  const mini = (S, from, n, H, sel) => { const W = 350, pl = 30, cw = (W - pl) / (n + 1), base = H - 20, top = 8, yb = v => base - v / S.bmax * (base - top);
    const mi = S.inP.reduce((p, c) => p + c, 0) / 12, mo = S.outP.reduce((p, c) => p + c, 0) / 12;
    let s = `<svg class="gr" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">`;
    [0, 1000, 2000, 3000, 4000].forEach(t => { s += `<line x1="${pl}" x2="${W}" y1="${yb(t)}" y2="${yb(t)}" stroke="rgba(233,237,236,${t ? .13 : .3})" ${t ? 'stroke-dasharray="2 4"' : ''}/><text x="${pl - 6}" y="${yb(t) + 3.5}" text-anchor="end" class="ax">${t ? t / 1000 + 'k' : 0}</text>`; });
    const col = (x, vi, vo, lab, on, dim) => `<rect x="${x - 11}" y="${yb(vi)}" width="10" height="${base - yb(vi)}" rx="2" fill="#5DB8A8" opacity="${dim ? .55 : 1}"/><rect x="${x + 1}" y="${yb(vo)}" width="10" height="${base - yb(vo)}" rx="2" fill="#D97C71" opacity="${dim ? .55 : 1}"/><text x="${x}" y="${H - 5}" text-anchor="middle" class="ax${on ? ' on' : ''}">${lab}</text>`;
    s += `<rect x="${pl + 2}" y="0" width="${cw - 6}" height="${H}" rx="9" fill="rgba(233,237,236,.05)"/>` + col(pl + cw * .5 - 1, mi, mo, 'media', true, false) + `<line x1="${pl + cw}" x2="${pl + cw}" y1="2" y2="${base}" stroke="rgba(233,237,236,.3)"/>`;
    for (let k = 0; k < n; k++) { const x = pl + cw * (k + 1.5); if (k === sel) s += `<rect x="${x - cw / 2 + 3}" y="0" width="${cw - 6}" height="${H}" rx="9" fill="rgba(233,237,236,.09)" stroke="rgba(233,237,236,.18)"/>`; s += col(x, S.inP[from + k], S.outP[from + k], MP[from + k], k === sel, k !== sel); }
    return s + '</svg>'; };
  const linea = (H) => { const W = 350, pl = 30, v = [9088, ...S_RES.fut], base = H - 22, x = k => pl + 4 + k * (W - pl - 10) / 12, y = q => base - (q / 20000) * (base - 8); const p = v.map((q, k) => (k ? 'L' : 'M') + x(k).toFixed(1) + ' ' + y(q).toFixed(1)).join(' ');
    let s = `<svg class="gr" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><defs><linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8A867" stop-opacity=".25"/><stop offset="1" stop-color="#E8A867" stop-opacity="0"/></linearGradient></defs>`;
    [0, 5000, 10000, 15000, 20000].forEach(t => { s += `<line x1="${pl}" x2="${W}" y1="${y(t)}" y2="${y(t)}" stroke="rgba(233,237,236,${t ? .13 : .3})" ${t ? 'stroke-dasharray="2 4"' : ''}/><text x="${pl - 6}" y="${y(t) + 3.5}" text-anchor="end" class="ax">${t ? t / 1000 + 'k' : 0}</text>`; });
    s += `<path d="${p} L${x(12)} ${base} L${x(0)} ${base} Z" fill="url(#gm)"/><path d="${p}" fill="none" stroke="#E8A867" stroke-width="2.2"/><circle cx="${x(0)}" cy="${y(9088)}" r="4" fill="#fff"/><circle cx="${x(6)}" cy="${y(v[6])}" r="4.5" fill="#E8A867" stroke="#0B1822" stroke-width="1.5"/><circle cx="${x(9)}" cy="${y(v[9])}" r="4.5" fill="#E8A867" stroke="#0B1822" stroke-width="1.5"/>${[0, 3, 6, 9, 12].map(k => `<text x="${x(k)}" y="${H - 6}" text-anchor="${k === 12 ? 'end' : 'middle'}" class="ax">${MP[(11 + k) % 12]} ${k === 0 ? 26 : 27}</text>`).join('')}`;
    return s + '</svg>'; };
  let sky, body;
  if (tab === 'a') {
    sky = `<small class="lbl">${i('landmark', 13)} Dicembre 2026 ${i('chevron-down', 13)}</small><b class="big num">+2.886,87</b><div class="sub"><span>entrate <b class="num">4.000,00</b></span><span>uscite <b class="num">1.113,13</b></span></div><div class="seg dk"><span>Settimane</span><span class="on">Mesi</span><span>Anni</span><span>Periodo</span></div>${mini(S_RES, 5, 7, 124, 6)}`;
    body = `<div class="tools"><label class="cerca">${i('search', 14)}<span>Cerca nota, voce, importo</span></label><div class="seg sm"><span class="on">Per voce</span><span>Elenco</span></div></div><h4>Uscite<small>1.113,13</small></h4>` + VOCI.slice(0, 4).map(v => `<div class="riga card"><span class="tile" style="background:${v[2]}">${i(v[1], 16)}</span><div class="mid"><b>${v[0]}</b><small>${Math.round(v[4] * 100)}% del totale</small><span class="g"><i style="width:${Math.round(v[4] * 100)}%;background:${v[2]}"></i></span></div><div class="v num">${v[3]}</div></div>`).join('');
  } else if (tab === 'b') {
    sky = skyRes;
    body = `<div class="card pianoc">${pianoRiga}</div><h4>Fondi<small>6 - 1.191,08</small><span class="grow"></span><button class="add" aria-label="Aggiungi Fondo">${i('plus', 15)}</button></h4>` + FONDI.slice(0, 4).map(f => `<div class="riga card"><span class="tile" style="background:${f[2]}">${i(f[1], 16)}</span><div class="mid"><b>${f[0]}</b><small>speso ${f[4]} dalla ricarica</small><span class="g"><i style="width:${Math.round(f[6] * 100)}%;background:${f[2]}"></i></span></div><div class="v num">${f[3]}<small>${f[5]} al mese</small></div></div>`).join('');
  } else {
    sky = `<small class="lbl">${i('sparkles', 13)} Riserva prevista a dic 2027</small><b class="big num ot">15.268,26</b><div class="sub"><span>oggi <b class="num">9.088,26</b></span><span>cresce di <b class="num">6.180,00</b></span></div><div class="seg dk"><span class="on">Riserva</span><span>In tutto</span><i></i><span>6</span><span class="on">12</span><span>24</span></div>${linea(128)}`;
    body = `<div class="card verd"><span class="dot"></span><div><b>Rotta sostenibile</b><small>In 12 mesi la Riserva cresce di 6.180,00.</small></div>${i('chevron-down', 15)}</div><button class="lungo">${i('table2', 15)} Mese per mese</button><h4>Stelle<small>3 - 7.360,00</small><span class="grow"></span><button class="add" aria-label="Aggiungi Stella">${i('plus', 15)}</button></h4>` + STELLE.map(s => stella(s).replace('class="riga st"', 'class="riga st card"')).join('');
  }
  return `<div id="${id}" class="ab tel" style="width:390px;height:844px"><div class="sky">${top}<div class="res">${sky}</div></div><div class="paper">${body}</div>${nav}</div>`;
}

// ---- Mese per mese su schermo largo ----
function mesePerMese() {
  // tre mesi passati, il mese in corso, dieci di Piano: il resto si raggiunge scorrendo
  const P = 3, NF = 10, cols = [['set-26', 'p'], ['ott-26', 'p'], ['nov-26', 'p'], ['dic-26', 'n'], ...Array.from({ length: NF }, (_, k) => [MP[k] + '-27', 'f'])];
  const eu = v => v == null || Math.abs(v) < .005 ? '-' : v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const plan = (v, ov = {}) => Array.from({ length: NF }, (_, k) => k in ov ? ov[k] : v);
  const G = [
    { g: 'Entrate', c: 'in', r: [{ n: 'Stipendio', past: [2000, 2000, 2000], now: [2000, 2000], f: plan(2000) }, { n: 'Tredicesima', past: [0, 0, 0], now: [2000, 2000], f: plan(0) }] },
    { g: 'Ai Fondi', c: 'fo', r: [{ n: 'Spesa alimentare', past: [290, 305, 275], now: [198.75, 300], f: plan(300) },
      { n: 'Svago e uscite', past: [100, 105, 90], now: [77.35, 100], f: plan(100, { 1: 0, 2: 0, 3: 0, 6: 250 }), m: { 1: 'pa', 2: 'pa', 3: 'pa', 6: 'ec' } },
      { n: 'Casa', past: [650, 650, 650], now: [668.03, 650], f: plan(650) }, { n: 'Utenze', past: [88.1, 96.4, 121.8], now: [53.31, 110], f: plan(110) }, { n: 'Salute', past: [20, 35, 62.5], now: [48.97, 60], f: plan(60) }, { n: 'Trasporti', past: [70, 70, 68.2], now: [66.72, 70], f: plan(70) }] },
    { g: 'Alle Stelle', c: 'st', r: [{ n: 'Fondo emergenze', past: [150, 150, 150], now: [150, 150], f: plan(150, { 9: 0 }), m: { 8: 'ok' } },
      { n: 'Ricorrenze', tag: 1, past: [120, 120, 120], now: [120, 120], f: plan(120), m: { 0: 'ri', 5: 'ri', 8: 'ri' } }, { n: 'Auto nuova', past: [200, 200, 200], now: [200, 200], f: plan(200) }] },
  ];
  const sum = (rows, fn) => rows.reduce((p, r) => p + fn(r), 0);
  const inc = k => sum(G[0].r, r => r.f[k]), out = k => sum([...G[1].r, ...G[2].r], r => r.f[k]);
  let res = 9088.26; const riserva = Array.from({ length: NF }, (_, k) => (res += inc(k) - out(k)));
  const seg = { pa: i('pause', 10), ec: '<i class="pt"></i>', ok: i('check', 10), ri: i('repeat', 10) };
  const cell = (r, k, t) => { if (t === 'p') return `<td class="p num">${eu(r.past[k])}</td>`; if (t === 'n') return `<td class="n num"><b>${eu(r.now[0])}</b><small>di ${eu(r.now[1])}</small></td>`; const m = r.m && r.m[k - P - 1]; return `<td class="f num${m ? ' m-' + m : ''}">${m ? `<span>${seg[m]}</span>` : ''}${m === 'pa' ? 'pausa' : eu(r.f[k - P - 1])}</td>`; };
  const gtot = (grp, k, t) => t === 'p' ? eu(sum(grp.r, r => r.past[k])) : t === 'n' ? `<b>${eu(sum(grp.r, r => r.now[0]))}</b><small>di ${eu(sum(grp.r, r => r.now[1]))}</small>` : eu(sum(grp.r, r => r.f[k - P - 1]));
  const head = `<tr class="hd"><th><button class="prec">${i('chevron-right', 13, 'style="transform:rotate(180deg)"')}mesi prima</button></th>${cols.map(c => `<th class="${c[1]}">${c[0]}<small>${c[1] === 'p' ? 'effettivo' : c[1] === 'n' ? 'in corso' : 'piano'}</small></th>`).join('')}</tr>`;
  const body = G.map(grp => `<tr class="gap"><td colspan="${cols.length + 1}"></td></tr><tr class="grp ${grp.c}"><th>${i('chevron-down', 13)}${grp.g}</th>${cols.map((c, k) => `<td class="${c[1]} num">${gtot(grp, k, c[1])}</td>`).join('')}</tr>` + grp.r.map((r, j) => `<tr class="it ${grp.c}${j === grp.r.length - 1 ? ' last' : ''}"><th>${r.n}${r.tag ? '<span class="tag">Cometa</span>' : ''}</th>${cols.map((c, k) => cell(r, k, c[1])).join('')}</tr>`).join('')).join('');
  const tot = (lab, sub, cls, fn, past, now) => `<tr class="gap"><td colspan="${cols.length + 1}"></td></tr><tr class="tot ${cls}"><th>${lab}<small>${sub}</small></th>${cols.map((c, k) => c[1] === 'p' ? `<td class="p num">${eu(past[k])}</td>` : c[1] === 'n' ? `<td class="n num"><b>${eu(now)}</b></td>` : `<td class="f num">${eu(fn(k - P - 1))}</td>`).join('')}</tr>`;
  return `<div id="G" class="ab larga" style="width:1440px;height:900px"><div class="sky slim"><div class="bar"><span class="wm">sestante</span><div class="tgs" role="group" aria-label="Riquadri visibili">${chip('landmark', 'Passato', true)}${chip('anchor', 'Presente', true)}${chip('sparkles', 'Futuro', true)}</div><span class="grow"></span><button class="pill on">${i('table2', 16)}Mese per mese</button><button class="ib" aria-label="Sincronizzazione">${i('sync', 20)}</button><button class="ib" aria-label="Impostazioni">${i('settings', 20)}</button><button class="cta">${i('plus', 16)}Movimento</button></div></div>
<div class="mpm"><section class="pan"><header class="ph"><span class="pi">${i('table2', 15)}</span><b>Mese per mese</b><small>scorri a sinistra per i mesi passati, a destra per il Piano</small><span class="grow"></span><div class="seg sm"><span>6</span><span class="on">12</span><span>24</span></div><button aria-label="Esporta">${i('file-spreadsheet', 16)}</button><button aria-label="Chiudi">${i('x', 14)}</button></header>
<div class="tw"><table>${head}${body}${tot('Restano liberi', 'entrate meno assegnazioni', 'dl', k => inc(k) - out(k), [311.9, 248.6, 263.5], 2644.87)}${tot('Riserva a fine mese', 'quello che resta sul conto', 'rs', k => riserva[k], [7779.16, 8027.76, 8291.26], 9088.26)}</table></div>
<div class="scr"><i></i></div>
<footer class="lg"><span><em class="m-pa">${seg.pa}</em>pausa</span><span><em class="m-ec">${seg.ec}</em>importo diverso quel mese</span><span><em class="m-ok">${seg.ok}</em>traguardo raggiunto</span><span><em class="m-ri">${seg.ri}</em>scadenza di una ricorrenza</span><span class="grow"></span><span>tocca una cella futura per cambiarla</span></footer></section>
<aside class="pan side"><header class="ph"><span class="pi">${i('pause', 14)}</span><b>In programma</b></header><div class="pb nf"><div class="ev"><b>Svago e uscite</b><span>Pausa da feb-27 ad apr-27</span><small>riparte a mag-27</small></div><div class="ev"><b>Svago e uscite</b><span>lug-27: 250,00 invece di 100,00</span><small>solo quel mese</small></div><div class="ev"><b>Ricorrenze</b><span>giu-27: Assicurazione moto 600,00</span><small>esce da sola, torna ogni anno</small></div><div class="ev"><b>Fondo emergenze</b><span>set-27: traguardo raggiunto</span><small>150,00 al mese tornano liberi</small></div><h4>Storia<small>ultime modifiche al Piano</small></h4><div class="ev st"><span>28 dic - Pausa su Svago e uscite</span></div><div class="ev st"><span>28 dic - lug-27 a 250,00</span></div><div class="ev st"><span>12 dic - Casa da 620,00 a 650,00</span></div></div></aside></div></div>`;
}
// ---- telefono: foglio sopra la schermata ----
const foglio = (id, titolo, corpo, piede) => `<div id="${id}" class="ab tel" style="width:390px;height:844px"><div class="sky"><div class="bar"><span class="wm">sestante</span></div><div class="res">${skyRes}</div></div><div class="velo"></div><div class="sheet"><i class="grab"></i><header><b>${titolo}</b><button aria-label="Chiudi">${i('x', 16)}</button></header><div class="sb">${corpo}</div><div class="sf">${piede}</div></div></div>`;
const campo = (l, v, cls = '') => `<div class="fld ${cls}"><label>${l}</label><div class="inp">${v}</div></div>`;
function entrate() {
  const nav = `<nav class="bn"><div class="nb"><span>${i('landmark', 18)}Passato</span><span class="on">${i('anchor', 18)}Presente</span><span>${i('sparkles', 18)}Futuro</span></div><button class="fab" aria-label="Nuovo movimento">${i('plus', 24)}</button></nav>`;
  const top = `<div class="bar"><span class="wm">sestante</span><span class="grow"></span><button class="ib" aria-label="Sincronizzazione">${i('sync', 20)}</button><button class="ib" aria-label="Impostazioni">${i('settings', 20)}</button></div>`;
  const h1 = `<div id="H1" class="ab tel" style="width:390px;height:844px"><div class="sky">${top}<div class="res">${skyRes}</div></div><div class="paper">
<div class="card pianoc">${pianoRiga}</div>
<h4>Entrate di dicembre<small>sparisce dopo qualche giorno</small></h4>
<div class="card ent"><div class="eh"><span class="tile" style="background:#4FA69C">${i('banknote', 16)}</span><div class="mid"><b>Stipendio</b><small>entrato il 27, come da stima</small></div><div class="v num">2.000,00</div></div><div class="eb"><button>Correggi l\u2019importo</button><button class="lk">Va bene così</button></div></div>
<div class="card ent"><div class="eh"><span class="tile" style="background:#6E9DC4">${i('file-spreadsheet', 16)}</span><div class="mid"><b>Fatture</b><small>arrivati 1.850,00 di 3.000,00 stimati</small><span class="g"><i style="width:62%;background:#6E9DC4"></i></span></div><div class="v num">1.850,00<small>2 incassi</small></div></div><div class="eb"><button>${i('plus', 14)}Aggiungi incasso</button><button class="lk">Vedi gli incassi</button></div></div>
<h4>Fondi<small>6 - 1.191,08</small></h4>${FONDI.slice(0, 2).map(f => `<div class="riga card"><span class="tile" style="background:${f[2]}">${i(f[1], 16)}</span><div class="mid"><b>${f[0]}</b><small>speso ${f[4]} dalla ricarica</small><span class="g"><i style="width:${Math.round(f[6] * 100)}%;background:${f[2]}"></i></span></div><div class="v num">${f[3]}<small>${f[5]} al mese</small></div></div>`).join('')}</div>${nav}</div>`;
  const h2 = foglio('H2', 'Stipendio di dicembre', campo('Stimato', '<span class="num dim">2.000,00</span>', 'ro') + campo('Arrivato davvero', '<span class="num">2.045,30</span>', 'fo') + `<div class="esito">${i('check', 14)}<div><b>45,30 in più della stima</b><small>vanno in Riserva. Le quote in percentuale si ricalcolano su 2.045,30.</small></div></div><label class="sw"><span><b>Aggiorna la stima</b><small>da gennaio il Piano conta 2.045,30</small></span><i class="tg2"></i></label><div class="nota">Nel Passato resta scritto: stima 2.000,00, arrivato 2.045,30.</div>`, `<button class="btn">${i('check', 16)}Conferma</button>`);
  const h3 = foglio('H3', 'Entrata stimata', campo('Nome', 'Fatture') + `<div class="due">${campo('Stima al mese', '<span class="num">3.000,00</span>')}${campo('Quando', 'ogni mese')}</div><div class="fld"><label>Quando arriva</label><div class="seg full"><span>Si registra da sola</span><span class="on">La registro io</span></div><div class="nota">La stima serve al Piano e al Futuro. Gli incassi veri li aggiungi tu dal +, uno alla volta, e il mese mostra quanto è arrivato sulla stima.</div></div><div class="fld"><label>Per uno stipendio fisso</label><div class="nota">"Si registra da sola": entra nel suo giorno all\u2019importo stimato, e se è diverso lo correggi con un tocco.</div></div>`, `<button class="btn">${i('check', 16)}Salva</button>`);
  return h1 + h2 + h3;
}
function cometa() {
  const voci = [['Assicurazione moto', 'ogni anno', 'giu 2027', '600,00', '50,00'], ['Palestra', 'ogni anno', 'set 2027', '420,00', '35,00'], ['Bollo auto', 'ogni anno', 'gen 2028', '180,00', '15,00'], ['Revisione auto', 'ogni 2 anni', 'mar 2028', '80,00', '3,33'], ['Vacanze estive', 'ogni anno, a mano', 'ago 2027', '1.500,00', '125,00']];
  const L = foglio('L', 'Ricorrenze', `<div class="kv"><div><small>Da parte</small><b class="num">430,00</b></div><div><small>Al mese</small><b class="num">228,33</b></div><div><small>Prossima</small><b>giu 2027</b></div></div><div class="nota">Una sola Cometa per tutte le spese che tornano. La quota al mese si calcola da sola: la somma di quanto serve a ogni voce per arrivare pronta alla sua scadenza.</div><h4>Voci<small>5</small><span class="grow"></span><button class="add" aria-label="Aggiungi ricorrenza">${i('plus', 15)}</button></h4>` + voci.map(v => `<div class="riga card"><span class="tile" style="background:#3E6F99">${i('repeat', 15)}</span><div class="mid"><b>${v[0]}</b><small>${v[1]} - ${v[2]}</small></div><div class="v num">${v[3]}<small>${v[4]} al mese</small></div></div>`).join(''), '');
  const I = foglio('I', 'Nuova ricorrenza', campo('Nome', 'Assicurazione moto') + `<div class="due">${campo('Importo', '<span class="num">600,00</span>')}${campo('Prossima scadenza', 'giu 2027')}</div><div class="fld"><label>Si ripete</label><div class="chips"><span>Ogni 6 mesi</span><span class="on">Ogni anno</span><span>Ogni 2 anni</span><span>Altro</span></div><div class="nota ot">${i('repeat', 13)}Per arrivare pronta a giugno servono 100,00 al mese, poi 50,00.</div></div><div class="fld"><label>Con "Altro"</label><div class="due"><div class="inp">ogni <b class="num">18</b> mesi</div><div class="inp dim">poi: dic 2028</div></div></div><div class="fld"><label>Alla scadenza</label><div class="seg full"><span class="on">Esce da sola</span><span>Spendo a mano</span></div></div>`, `<button class="btn">${i('check', 16)}Aggiungi</button>`);
  return L + I;
}

const css = fs.readFileSync('stile.css', 'utf8');
const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>mock</title><style>${fonts}\n${css}</style></head><body>
${plancia({ id: 'A', w: 1440, h: 900, skyL: skyRes, pan: [{ k: 'a', fr: 1, html: pPassato() }, { k: 'b', fr: 1.08, html: pPresente() }, { k: 'c', fr: 1, html: pFuturo() }] })}
${plancia({ id: 'B', w: 1440, h: 900, skyL: skyFondo, S: S_FND, filtro: 'Svago e uscite', legend: ['saldo del Fondo', 'ricarica', 'speso'], pan: [{ k: 'a', fr: 1, html: pPassato({ sub: 'Svago e uscite, dicembre 2026', q: 'Svago e uscite', t: ['100,00', '77,35', '22,65', 'ricarica del mese', 'media 104,36', 'resta nel Fondo'], body: bodyMov }) }, { k: 'b', fr: 1, html: pPresente({ sub: 'Svago e uscite', body: bodyFondo }) }] })}
${plancia({ id: 'C', w: 1180, h: 820, chartH: 214, skyL: skyRes, pan: [{ k: 'b', fr: 1, html: pPresente() }, { k: 'c', fr: 1, html: pFuturo() }] })}
${tel('D', 'a')}${tel('E', 'b')}${tel('F', 'c')}
${mesePerMese()}${entrate()}${cometa()}
${plancia({ id: 'K', w: 1440, h: 900, chiuso: true, skyL: skyRes, pan: [{ k: 'a', fr: 1, html: pPassato({ full: 1 }) }, { k: 'b', fr: 1.08, html: pPresente() }, { k: 'c', fr: 1, html: pFuturo() }] })}
</body></html>`;
fs.writeFileSync('mock.html', html);
console.log('html', html.length);
