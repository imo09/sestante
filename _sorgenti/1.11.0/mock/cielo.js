// Prova del cielo animato: genera cielo-prova.html. Uso: node cielo.js
const fs = require('fs');
let x = 7; const rnd = () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; };
const W = 1440, H = 340;
let stars = '';
for (let k = 0; k < 64; k++) { const r = (1 + rnd() * 1.6).toFixed(1); stars += `<i class="st" style="left: ${(rnd() * 100).toFixed(2)}%; top: ${(rnd() * 92).toFixed(2)}%; width: ${r}px; height: ${r}px; animation-duration: ${(4 + rnd() * 7).toFixed(1)}s; animation-delay: -${(rnd() * 9).toFixed(1)}s"></i>\n`; }
const cost = [
  [[150, 70], [235, 46], [318, 82], [402, 58], [470, 96]],
  [[905, 40], [972, 78], [1058, 60], [1104, 118], [1020, 142], [972, 78]],
  [[1210, 210], [1268, 176], [1338, 204], [1392, 168]],
  [[560, 250], [628, 222], [700, 262], [668, 300]],
];
let svg = `<svg class="cs" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" style="position: absolute; left: 0; top: 0">\n`;
cost.forEach((c, k) => {
  const len = c.slice(1).reduce((p, q, j) => p + Math.hypot(q[0] - c[j][0], q[1] - c[j][1]), 0);
  svg += `<polyline class="ln" points="${c.map(p => p.join(',')).join(' ')}" fill="none" stroke="#E9EDEC" stroke-width="0.7" stroke-linecap="round" stroke-dasharray="${Math.ceil(len)}" style="--len: ${Math.ceil(len)}; animation-delay: -${k * 7}s"></polyline>\n`;
  c.forEach(p => { svg += `<circle class="nd" cx="${p[0]}" cy="${p[1]}" r="1.5" fill="#E9EDEC" style="animation-delay: -${k * 7}s"></circle>\n`; });
});
svg += '</svg>';
const body = `<div style="width: 1440px; height: 400px; box-sizing: border-box; background: #E9EDEC; font-family: 'Space Grotesk', system-ui, sans-serif">
<div class="cielo" style="position: relative; width: 1440px; height: 340px; overflow: hidden; color: #E9EDEC; background: linear-gradient(180deg, #0B1822 0%, #12283A 72%, #16304A 100%); border-radius: 0 0 150px 150px / 0 0 40px 40px">
${stars}${svg}
<i class="sc" style="left: 1010px; top: 34px"></i>
<i class="sc" style="left: 520px; top: 12px; animation-delay: -9s"></i>
<div style="position: relative; display: flex; flex-direction: column; gap: 10px; padding: 22px 32px">
<span style="font-family: 'Poppins', sans-serif; font-weight: 600; font-size: 19px; letter-spacing: .08em">sestante</span>
<span style="margin-top: 46px; font-size: 13px; color: rgba(233,237,236,.74)">Riserva</span>
<b style="font-family: 'Space Mono', monospace; font-size: 46px; line-height: 1; letter-spacing: -.02em">9.088,26</b>
<span style="font-size: 13px; color: rgba(233,237,236,.74)">Prova del cielo: stelle che respirano, costellazioni che si tracciano e svaniscono, una stella cadente ogni tanto.</span>
</div>
</div>
</div>`;
const css = `body{margin:0}
.st{position:absolute;border-radius:50%;background:#E9EDEC;opacity:.5;animation:respiro 6s ease-in-out infinite alternate}
.ln{opacity:.2;stroke-dashoffset:0;animation:traccia 28s linear infinite}
.nd{opacity:.6;animation:nodo 28s linear infinite}
.sc{position:absolute;width:90px;height:1.4px;border-radius:2px;opacity:0;background:linear-gradient(90deg,rgba(240,214,170,.9),rgba(240,214,170,0));transform:rotate(-28deg);animation:cade 18s ease-in infinite}
@keyframes respiro{from{opacity:.12}to{opacity:.7}}
@keyframes traccia{0%{stroke-dashoffset:var(--len);opacity:.22}22%{stroke-dashoffset:0;opacity:.22}60%{stroke-dashoffset:0;opacity:.16}75%,100%{stroke-dashoffset:0;opacity:0}}
@keyframes nodo{0%{opacity:.25}22%,60%{opacity:.75}75%,100%{opacity:.25}}
@keyframes cade{0%,90%{opacity:0;transform:translate(0,0) rotate(-28deg)}92%{opacity:.85}100%{opacity:0;transform:translate(-240px,128px) rotate(-28deg)}}
@media (prefers-reduced-motion: reduce){.st,.ln,.nd,.sc{animation:none}}`;
const dc = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>Cielo animato</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@600&amp;family=Space+Grotesk:wght@400;600&amp;family=Space+Mono:wght@700&amp;display=swap">
<style>
${css}
</style>
</helmet>
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":400}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`;

fs.writeFileSync('cielo-prova.html', `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
console.log(dc.length);
