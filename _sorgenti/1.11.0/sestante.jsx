/* ============================================================================
   sestante - 1.11 - nautargo
   "Prima il punto, poi la rotta."
   Passato / Presente / Futuro - local-first - italiano
   ----------------------------------------------------------------------------
   MODELLO
     Riserva   il conto unico. Ogni entrata arriva qui, intera.
     Fondo     una busta con icona, colore e una regola di ricarica
               (importo fisso ogni mese, oppure una quota delle entrate).
               Con un traguardo e una data diventa una Stella.
               Fuori conto (out) e' un Investimento; la Cometa (kind
               "comet") raccoglie le spese che tornano.
     Piano     tutto quello che gira da solo: le Entrate (con la loro
               cadenza), le assegnazioni ai Fondi e alle Stelle, le Spese
               fisse. Le Entrate e le Spese fisse si registrano da sole
               nel giorno in cui cadono.
     Punto     sommi i saldi reali dei conti: lo scarto va in Riserva.
   Il "+" registra solo cose successe: una spesa da un Fondo, un'entrata
   extra. Niente cadenze nel "+": quello che si ripete vive nel Piano.
   ============================================================================ */
import React, { useState, useEffect, useMemo, useRef, useCallback, useContext, createContext } from "react";
import { createPortal } from "react-dom";
import {
  Plus, Settings, Trash2, Eye, EyeOff, Compass, Pause, Play, Download, Upload, RotateCcw,
  AlertTriangle, Pencil, Delete, Check, Table2, ChevronLeft, ChevronRight,
  ChevronDown, X, ShieldCheck, FileSpreadsheet, Repeat, BookOpen,
  ShoppingBasket, UtensilsCrossed, Coffee, Home, Zap, Car, Fuel, Bus, Bike,
  Heart, Dumbbell, Shirt, Gift, Plane, Hotel, Music, Gamepad2, Film,
  Smartphone, Wifi, GraduationCap, Briefcase, PawPrint, Baby, Wrench,
  Landmark, PiggyBank, Umbrella, Wallet, Star, Sparkles, Banknote,
  TrendingUp, HandCoins, Receipt, Building2, Anchor, Scale, MoreHorizontal, Copy, FileText,
  Fingerprint, Lock, KeyRound, Cloud, List, FlaskConical, History, CalendarClock, Search, GripVertical,
} from "lucide-react";

const VERSION = "1.11.0";
const BUILD = "1";
const TAGLINE = "Prima il punto, poi la rotta.";
const PRIVACY_SHORT = "I tuoi dati restano su questo dispositivo.";

/* ============================== STILE ==================================== */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@600&family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');

:root{
  --inchiostro:#0E1D2A; --nebbia:#E9EDEC; --ottone:#E8A867; --ottone-ink:#B8863F;
  --sabbia:#E4DCC9; --acciaio:#71879A; --verde:#2F9184; --ruggine:#B4544A;
  --paper:#E9EDEC; --card:#F5F8F7; --card-2:#EEF2F1;
  --line:rgba(14,29,42,.09); --line-2:rgba(14,29,42,.16);
  --ink:#0E1D2A; --ink-2:#41576A; --ink-3:#71879A;
  --act:#B8863F; --act-weak:rgba(232,168,103,.18); --act-line:rgba(184,134,63,.45);
  --pos:#2F9184; --neg:#B4544A; --neg-weak:rgba(180,84,74,.12);
  --sky:#0E1D2A; --sky-2:#16293A; --sky-3:#213A50; --solid:#F5F8F7; --solid-2:#E6EBEA;
  --r:18px; --r-s:12px;
  --shadow:0 1px 2px rgba(14,29,42,.06), 0 10px 30px -18px rgba(14,29,42,.35);
}
*{box-sizing:border-box; -webkit-tap-highlight-color:transparent}
html,body{margin:0; padding:0; background:#E9EDEC; height:100%; overflow:hidden}
body{font-family:'Space Grotesk',system-ui,sans-serif; color:var(--ink)}
button,input,select{font:inherit; color:inherit}
button{cursor:pointer; border:0; background:none; padding:0; margin:0}
button:focus-visible,input:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--act); outline-offset:2px}
input::placeholder{color:var(--ink-3); opacity:.8}
.num{font-family:'Space Mono',ui-monospace,monospace; font-variant-numeric:tabular-nums; letter-spacing:-.01em}
.pos{color:var(--pos)} .neg{color:var(--neg)} .dim{color:var(--ink-2)} .faint{color:var(--ink-3)}
.grow{flex:1} .row{display:flex; align-items:center; gap:10px}
.t-l{font-size:22px; font-weight:700; line-height:1.1}
.t-h{font-size:17px; font-weight:700; letter-spacing:-.01em}
.t-m{font-size:14.5px} .t-s{font-size:13px} .t-xs{font-size:11.5px}
.b{font-weight:600}

/* L'app prende tutto lo schermo (niente cornice da telefono). Sotto 1.100 px
   il contenuto sta in una colonna centrata larga al massimo --col; la fascia
   blu va da bordo a bordo. --gut e' il margine ai lati della colonna, per
   gli elementi figli diretti di .app (barra in alto, barra in basso). */
.shell{height:100vh; height:100dvh; background:var(--paper)}
.app{--col:560px; --gut:max(0px, calc((100% - var(--col)) / 2));
  position:relative; width:100%; height:100%; background:var(--paper);
  display:flex; flex-direction:column; overflow:hidden; color:var(--ink)}

/* ---------- barra superiore: fissa, prende il colore della schermata ---------- */
.demob{display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:600; padding:4px 9px; border-radius:99px; white-space:nowrap; flex:none;
  background:rgba(232,168,103,.18); color:var(--ottone); margin-left:8px; border:1px solid rgba(232,168,103,.4)}
.topbar{position:relative; z-index:30; flex:none; display:flex; align-items:center; gap:6px;
  height:calc(52px + env(safe-area-inset-top)); padding:env(safe-area-inset-top) calc(var(--gut) + 10px) 0 calc(var(--gut) + 20px);
  background:#0B1822; color:var(--nebbia)}
.topbar .icobtn{color:inherit; opacity:.88}
.topbar .icobtn:hover{background:rgba(233,237,236,.1)}
.topbar .icobtn.dot::after{border-color:#0B1822}
.ciclo{width:23px; height:23px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; display:block}
.ciclo circle{fill:#B3C2CB; stroke:#0B1822; stroke-width:1.6}
.ciclo .segno{stroke:#0B1822; stroke-width:1.7}
.ciclo.c-ok circle{fill:#5DB8A8}
.ciclo.c-errore circle{fill:#E8897E}
.ciclo.c-attesa circle{fill:#0B1822; stroke:currentColor}
.ciclo.c-giro .giro{transform-origin:12px 12px; animation:ciclo 1.1s linear infinite}
@keyframes ciclo{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.ciclo.c-giro .giro{animation:none}}

/* ---------- cielo: la fascia blu notte in testa ai tre tempi ----------
   Dentro la fascia i colori di servizio diventano quelli chiari su scuro:
   grafici, selettori e campi li prendono da qui senza regole a parte. */
.sky{position:relative; background:linear-gradient(180deg,#0B1822 0%, #12283A 70%, #16304A 100%);
  color:var(--nebbia); padding:0 0 32px; overflow:hidden;
  border-radius:0 0 42% 42% / 0 0 26px 26px;
  --ink:#E9EDEC; --ink-2:rgba(233,237,236,.76); --ink-3:rgba(233,237,236,.66);
  --card:rgba(233,237,236,.08); --card-2:rgba(233,237,236,.07);
  --line:rgba(233,237,236,.11); --line-2:rgba(233,237,236,.24);
  --act:#E8A867; --act-weak:rgba(232,168,103,.16); --act-line:rgba(232,168,103,.5);
  --pos:#5DB8A8; --neg:#D97C71; --neg-weak:rgba(217,124,113,.16)}
.sky.grip{padding-bottom:8px}
.sky .starsbg{position:absolute; inset:0; width:100%; height:100%; display:block; pointer-events:none}
.wordmark{font-family:'Poppins',sans-serif; font-weight:600; font-size:19px; letter-spacing:.08em}
.skybody{position:relative; z-index:1; max-width:var(--col); margin:0 auto; padding:0 20px}
.paper{max-width:var(--col); margin:0 auto}
.sky .lbl{font-size:12.5px; color:rgba(233,237,236,.76); display:flex; align-items:center; gap:6px; min-height:34px}
.sky .lbl svg{flex:none; display:block}
.sky .lbl .per{min-width:0; line-height:1.25}
.sky .big{display:block; font-size:clamp(31px, 10.4vw, 40px); font-weight:700; line-height:1; margin-top:6px; letter-spacing:-.02em; text-align:left; white-space:nowrap}
.sky .big.neg{color:#F0A79C} .sky .big.ot{color:var(--ottone)}
.sky .sub{margin-top:10px; font-size:12.5px; color:rgba(233,237,236,.76); display:flex; gap:4px 14px; flex-wrap:wrap; line-height:1.3}
.sky .sub .k{display:inline-block; width:8px; height:8px; border-radius:2px; margin-right:6px}
.sky .sub b{color:rgba(233,237,236,.95); font-weight:500}
.pointbtn{display:flex; align-items:center; gap:9px; width:100%; height:42px; margin-top:16px; padding:0 14px;
  border-radius:13px; background:var(--ottone); color:var(--inchiostro);
  box-shadow:0 8px 24px -12px rgba(232,168,103,.9); transition:transform .15s ease}
.pointbtn:active{transform:scale(.985)}
.pointbtn b{font-size:14px; font-weight:700}
.pointbtn small{margin-left:auto; font-size:12px; opacity:.72; font-weight:500}
.pointbtn.due{background:#F3C58F}
.pointbtn.due small{font-weight:700; opacity:1}

/* ---------- il Piano del mese: striscia sotto il cielo ---------- */
.plancard{margin:-18px 16px 0; position:relative; z-index:2; background:var(--card); cursor:pointer;
  border-radius:var(--r); padding:13px 14px 12px; box-shadow:var(--shadow);
  display:block; width:auto; text-align:left; border:1px solid rgba(255,255,255,.6)}
.plancard .top{display:flex; align-items:center; gap:8px; margin-bottom:9px}
.plancard .top b{font-size:14px}
.plancard .cols{display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px}
.plancard .cols div{display:flex; flex-direction:column; gap:2px}
.plancard .cols span{font-size:11px; color:var(--ink-3)}
.plancard .cols em{font-style:normal; font-size:14px; font-weight:700}
.trio{display:grid; grid-template-columns:repeat(3,1fr); column-gap:8px; row-gap:3px; align-items:end}
.trio span{font-size:11.5px; color:var(--ink-3); line-height:1.25}
.trio b{font-size:14.5px}
.bar{height:5px; border-radius:99px; background:var(--line); overflow:hidden; margin-top:10px}
.bar i{display:block; height:100%; border-radius:99px; transition:width .6s cubic-bezier(.2,.8,.2,1)}

/* ---------- contenuto ---------- */
.content{flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; padding:0 0 112px;
  overscroll-behavior:contain; -webkit-overflow-scrolling:touch; scrollbar-width:none}
.content::-webkit-scrollbar{display:none}
.pad{padding:0 16px}
.sec{display:flex; align-items:center; gap:8px; padding:22px 16px 8px}
.sec h2{margin:0; font-size:15px; font-weight:700; letter-spacing:-.01em}
.sec .cnt{font-size:12px; color:var(--ink-3)}
.sec .tgl{display:grid; place-items:center; width:28px; height:28px; border-radius:8px; color:var(--ink-3)}
.sec .tgl svg{transition:transform .25s ease} .sec .tgl.closed svg{transform:rotate(-90deg)}
.sec .add{display:grid; place-items:center; width:32px; height:32px; border-radius:10px;
  background:var(--card); color:var(--act); border:1.5px solid var(--act-line)}
.list{display:flex; flex-direction:column; gap:8px; padding:0 16px}
.fund{display:grid; grid-template-columns:40px 1fr auto; gap:12px; align-items:center;
  background:var(--card); border-radius:var(--r); padding:12px 14px; text-align:left;
  border:1px solid transparent; transition:transform .15s ease, border-color .2s ease}
.fund:active{transform:scale(.985)}
.fund.warn{border-color:rgba(180,84,74,.35); background:linear-gradient(0deg,var(--neg-weak),var(--neg-weak)),var(--card)}
.fund .ico{width:40px; height:40px; border-radius:13px; display:grid; place-items:center; color:#fff}
.fund .nm{font-weight:600; font-size:14.5px; display:flex; align-items:center; gap:6px; min-width:0}
.fund .nm span{overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
.fund .meta{font-size:11.5px; color:var(--ink-3); margin-top:3px}
.fund .val{font-size:16px; font-weight:700; text-align:right}
.fund .val small{display:block; font-size:11px; color:var(--ink-3); font-weight:400; margin-top:3px; font-family:'Space Grotesk',sans-serif}
.fund{cursor:pointer}
.fund .gauge{grid-column:2 / span 2; height:4px; border-radius:99px; background:var(--line); margin:-2px 6px 0 0; position:relative}
.fund .gauge i{display:block; height:100%; border-radius:99px; transition:width .6s cubic-bezier(.2,.8,.2,1)}
/* la punta dice il verso: la barra si riempie da sinistra verso destra */
.fund .gauge b{position:absolute; top:-3px; width:0; height:0; margin-left:-2px; border-top:5px solid transparent; border-bottom:5px solid transparent;
  border-left:6px solid; transition:left .6s cubic-bezier(.2,.8,.2,1)}
.fund .ico.quick{position:relative}
/* il segno + e' un disegno di due tratti centrati sul cerchio, non un carattere: resta al centro con ogni font */
.fund .ico.quick::after{content:""; position:absolute; right:-5px; bottom:-5px; width:17px; height:17px; border-radius:50%; box-sizing:border-box;
  border:2px solid var(--card); background-origin:border-box;
  background:var(--ottone) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 17 17'%3E%3Cpath d='M8.5 5.1v6.8M5.1 8.5h6.8' fill='none' stroke='%230E1D2A' stroke-width='1.7' stroke-linecap='round'/%3E%3C/svg%3E") center / 17px 17px no-repeat border-box}
.tag{display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:600; padding:2px 7px; border-radius:99px;
  background:var(--card-2); color:var(--ink-2)}
.tag.warn{background:var(--neg-weak); color:var(--neg)} .tag.ok{background:rgba(47,145,132,.14); color:var(--pos)}
.tag.star{background:var(--act-weak); color:var(--act)}
.empty{background:var(--card); border:1px dashed var(--line-2); border-radius:var(--r); padding:16px 14px;
  font-size:13.5px; color:var(--ink-2); line-height:1.45}
.rail{display:flex; gap:8px; overflow-x:auto; padding:10px 16px 4px; scrollbar-width:none}
.rail::-webkit-scrollbar{display:none}
.rail .chip{flex:none}
.chip{display:inline-flex; align-items:center; gap:7px; padding:8px 12px; border-radius:99px;
  background:var(--card); border:1px solid var(--line); font-size:13px; font-weight:500; white-space:nowrap;
  transition:background .15s ease, border-color .15s ease}
.chip.on{background:var(--act-weak); color:var(--ink); border-color:var(--act); box-shadow:inset 0 0 0 1px var(--act)}
.chip .pl{color:var(--act); display:grid}

.alert{margin:0 16px; display:flex; gap:10px; align-items:flex-start; padding:12px 14px; border-radius:var(--r-s);
  background:var(--neg-weak); color:var(--ink); font-size:13px; line-height:1.4; text-align:left}
.alert svg{flex:none; color:var(--neg); margin-top:1px}

/* ---------- segmented, pillole, pulsanti ---------- */
.seg{display:flex; background:var(--card-2); border-radius:12px; padding:3px; gap:2px}
.seg button{flex:1; padding:8px 6px; border-radius:9px; font-size:13px; font-weight:600; color:var(--ink-2); transition:all .2s ease}
.seg.grid2{display:grid; grid-template-columns:1fr 1fr}
.seg button.on{background:var(--card); color:var(--ink); box-shadow:0 1px 3px rgba(14,29,42,.12)}
.sky .seg{background:rgba(233,237,236,.08)}
.sky .seg button.on,.sky .pills button.on{background:rgba(233,237,236,.92); color:var(--inchiostro); box-shadow:none}
.pills{display:inline-flex; gap:4px; background:var(--card-2); padding:3px; border-radius:99px}
.pills button{padding:4px 10px; border-radius:99px; font-size:12px; font-weight:600; color:var(--ink-2)}
.pills button.on{background:var(--card); color:var(--ink); box-shadow:0 1px 3px rgba(14,29,42,.12)}
.sky .pills{background:rgba(233,237,236,.08)}
.btn{display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:13px 18px; border-radius:14px;
  font-size:14.5px; font-weight:700; background:var(--ottone); color:var(--inchiostro); width:100%;
  transition:transform .12s ease, opacity .2s ease}
.btn:active{transform:scale(.98)} .btn:disabled{opacity:.4; cursor:default; transform:none}
.btn.ghost{background:var(--card); color:var(--ink); border:1px solid var(--line-2)}
.btn.line{background:transparent; border:1px solid var(--line-2); color:var(--ink)}
.btn.danger{background:transparent; color:var(--neg); border:1px solid color-mix(in srgb, var(--neg) 55%, transparent)}
.btn.sm{padding:9px 13px; font-size:13px; width:auto; border-radius:11px}
.btn.xs{padding:6px 10px; font-size:12px; width:auto; border-radius:9px}
.icobtn{display:grid; place-items:center; width:38px; height:38px; border-radius:12px; color:var(--ink-2); position:relative; transition:background .15s ease}
.icobtn:hover{background:var(--card-2)}
.sky .icobtn{color:rgba(233,237,236,.86)}
.sky .inp{background:rgba(233,237,236,.08); border-color:rgba(233,237,236,.22); color:var(--nebbia); color-scheme:dark}
.sky .field label{color:rgba(233,237,236,.76)}
.icobtn.dot::after{content:""; position:absolute; top:8px; right:8px; width:8px; height:8px; border-radius:50%; background:var(--ottone); border:2px solid var(--paper)}

/* ---------- campi ---------- */
.field{display:flex; flex-direction:column; gap:6px}
.field label{font-size:12px; font-weight:600; color:var(--ink-2)}
.inp{width:100%; padding:12px 13px; border-radius:12px; background:var(--card); border:1px solid var(--line-2); font-size:15px; transition:border-color .15s ease}
.inp:focus{border-color:var(--act); outline:none}
.inp.num{text-align:right}
.inp.sm{padding:8px 10px; font-size:14px}
.inline{display:flex; align-items:center; gap:10px; padding:11px 0; border-bottom:1px solid var(--line)}
.inline:last-child{border-bottom:0}
.inline .ico{width:32px; height:32px; border-radius:10px; display:grid; place-items:center; color:#fff; flex:none}
.inline .nm{flex:1; min-width:0; font-weight:600; font-size:14px}
.inline .nm small{display:block; font-weight:400; font-size:11.5px; color:var(--ink-3); margin-top:2px}
.inline .amt{width:112px; text-align:right}
.inline .amt input{width:100%; text-align:right; padding:8px 10px; border-radius:10px; background:var(--card-2); border:1px solid transparent; font-size:14px}
.inline .amt input:focus{border-color:var(--act); background:var(--card); outline:none}
.card{background:var(--card); border-radius:var(--r); padding:14px; border:1px solid var(--line)}
.kv{display:flex; justify-content:space-between; align-items:baseline; gap:10px; padding:9px 0; border-bottom:1px solid var(--line); font-size:14px}
.kv:last-child{border-bottom:0}
.kv .k{color:var(--ink-2)} .kv .k small{display:block; font-size:11.5px; color:var(--ink-3); margin-top:2px}
.opt{display:flex; align-items:center; gap:12px; padding:12px 0; border-bottom:1px solid var(--line); text-align:left; width:100%}
.opt:last-child{border-bottom:0}
.opt .ico{width:34px; height:34px; border-radius:11px; display:grid; place-items:center; background:var(--card-2); color:var(--ink-2); flex:none}
.opt .tx{flex:1; min-width:0} .opt .tx b{display:block; font-size:14px} .opt .tx small{display:block; font-size:12px; color:var(--ink-3); margin-top:2px}
.opt .arr{color:var(--ink-3); flex:none}

/* ---------- fogli ---------- */
.ovl{position:absolute; inset:0; z-index:40; background:rgba(6,14,21,.5); backdrop-filter:blur(2px);
  display:flex; align-items:flex-end; justify-content:center; animation:fade .2s ease both}
.sheet{width:100%; max-width:var(--col); max-height:92%; background:var(--paper); border-radius:24px 24px 0 0; display:flex; flex-direction:column;
  animation:up .32s cubic-bezier(.2,.9,.25,1) both; box-shadow:0 -10px 40px rgba(6,14,21,.3)}
.sheet .hd{display:flex; align-items:center; gap:8px; padding:8px 12px 6px 18px; position:relative}
.sheet .hd::before{content:""; position:absolute; top:7px; left:50%; width:40px; height:4px; border-radius:99px; background:var(--line-2); transform:translateX(-50%)}
.sheet .hd h3{margin:14px 0 0; font-size:18px; font-weight:700; flex:1; letter-spacing:-.01em}
.sheet .hd .icobtn{margin-top:12px}
.sheet .bd{overflow-y:auto; padding:8px 18px 28px; display:flex; flex-direction:column; gap:14px}
.sheet .ft{padding:10px 18px calc(16px + env(safe-area-inset-bottom)); display:flex; gap:10px; border-top:1px solid var(--line)}
.sheet.tall .bd{min-height:min(60vh, 520px)}
.sheet .bd>*,.ob .bd>*,.sheet>.rail{flex-shrink:0}
.sub{font-size:13px; color:var(--ink-2); line-height:1.45}
.sub.center{text-align:center}

/* ---------- tastierino e importo ---------- */
.amount{text-align:center; padding:8px 0 2px}
.amount .v{font-size:44px; font-weight:700; letter-spacing:-.03em; line-height:1; min-height:44px; display:inline-flex; align-items:baseline; gap:6px}
.amount .v.zero{color:var(--ink-3)}
.amount .v .cur{font-size:16px; color:var(--ink-3); font-family:'Space Grotesk',sans-serif; font-weight:500}
.keypad{display:grid; grid-template-columns:repeat(3,1fr); gap:6px}
.keypad button{height:46px; border-radius:12px; background:var(--card); font-size:20px; font-weight:500;
  border:1px solid var(--line); transition:background .1s ease, transform .1s ease}
.keypad button:active{background:var(--card-2); transform:scale(.96)}
.keypad button.fn{background:var(--card-2); border-color:transparent; color:var(--ink-2); font-size:16px; display:grid; place-items:center}
@media (max-height:760px){
  .keypad button{height:40px}
  .amount{padding:2px 0 0} .amount .v{font-size:36px; min-height:36px}
  .sheet .bd.add{gap:8px !important}}
.notef{position:relative; flex:1; min-width:0}
.notes{position:absolute; left:0; right:0; bottom:calc(100% + 4px); z-index:6; max-height:156px; overflow-y:auto; background:var(--card);
  border:1px solid var(--line-2); border-radius:12px; box-shadow:0 6px 20px rgba(6,14,21,.18); padding:3px}
.notes button{display:flex; align-items:center; gap:8px; width:100%; text-align:left; padding:7px 9px; border-radius:9px; font-size:13px}
.notes button span{flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
.notes button small{font-size:11px; color:var(--ink-3)}
.notes button:active,.notes button:hover{background:var(--card-2)}
.dest button.pre{border-color:var(--act); box-shadow:0 0 0 2px var(--act-weak)}
.dayh{font-size:11.5px; font-weight:600; color:var(--ink-3); padding:12px 0 2px}
.dayh::first-letter{text-transform:uppercase}
.dest{display:flex; gap:8px; overflow-x:auto; padding:2px 0 6px; scrollbar-width:none; margin:0 -18px; padding-left:18px; padding-right:18px}
.dest::-webkit-scrollbar{display:none}
.sheet .hd .row .icobtn{margin-top:0}
.icobtn.recb{background:var(--act-weak); color:var(--act); width:34px; height:34px; border-radius:11px}
.dest button{flex:none; width:100px; height:106px; border-radius:16px; padding:11px 10px 10px; background:var(--card); border:1px solid var(--line);
  text-align:left; display:flex; flex-direction:column; gap:8px; transition:transform .12s ease, border-color .2s ease}
.dest button:active{transform:scale(.96)}
.dest button.over{border-color:rgba(180,84,74,.45); background:linear-gradient(0deg,var(--neg-weak),var(--neg-weak)),var(--card)}
.dest .ico{width:30px; height:30px; border-radius:10px; display:grid; place-items:center; color:#fff}
.dest .nm{font-size:12.5px; font-weight:600; line-height:1.2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; width:100%}
/* la riga del saldo ha sempre lo stesso posto (due righe): se la spesa supera il saldo diventa "-X dalla Riserva", senza spostare nulla */
.dest .bl{font-size:11.5px; line-height:14px; height:28px; width:100%; overflow:hidden; color:var(--ink-3)} .dest .bl.neg{color:var(--neg); font-weight:600}
.dest .bl small{display:block; font-family:'Space Grotesk',sans-serif; font-size:10.5px; line-height:14px; white-space:nowrap}

.tgsw{width:40px; height:24px; border-radius:99px; background:var(--line-2); position:relative; flex:none; transition:background .2s}
.tgsw i{position:absolute; top:3px; left:3px; width:18px; height:18px; border-radius:50%; background:#fff; transition:left .2s}
.tgsw.on{background:var(--ottone)} .tgsw.on i{left:19px}
.gch .gp{margin-top:12px} .gch .gp b{display:block; font-size:12px; text-transform:uppercase; letter-spacing:.06em; color:var(--act)}
.gch .gp p{margin:3px 0 0; font-size:13.5px; line-height:1.5; color:var(--ink-2)}
/* ---------- blocco: PIN, password, impronta ---------- */
.lock{position:absolute; inset:0; z-index:150; background:radial-gradient(120% 80% at 50% 0%, #13283A 0%, #0B1822 55%, #040A11 100%); color:var(--nebbia);
  display:flex; flex-direction:column; align-items:center; padding:calc(54px + env(safe-area-inset-top)) 24px calc(24px + env(safe-area-inset-bottom)); gap:14px; overflow-y:auto}
.lock .wm{font-family:'Poppins',sans-serif; font-weight:600; font-size:26px; letter-spacing:-.01em}
.lock .lk{width:52px; height:52px; border-radius:16px; display:grid; place-items:center; background:rgba(233,237,236,.08); color:var(--ottone)}
.lock .msg{font-size:14px; opacity:.85; text-align:center; min-height:20px}
.lock .err{color:#F0A49B; font-weight:600}
.lock .lnk{font-size:13px; color:var(--ottone); text-decoration:underline; text-underline-offset:3px; margin-top:auto}
.pin{display:flex; flex-direction:column; align-items:center; gap:22px; width:100%; max-width:300px}
.pindots{display:flex; gap:14px}
.pindots i{width:13px; height:13px; border-radius:50%; border:1.6px solid currentColor; opacity:.7}
.pindots i.on{background:var(--ottone); border-color:var(--ottone); opacity:1}
.pinpad{display:grid; grid-template-columns:repeat(3,1fr); gap:12px; width:100%}
.pinpad button{height:58px; border-radius:18px; font-family:'Space Mono',monospace; font-size:22px; font-weight:700; background:rgba(233,237,236,.07); display:grid; place-items:center}
.pinpad button:active{background:rgba(233,237,236,.18)}
.sheet .pinpad button{background:var(--card-2)}
.sheet .pin{margin:6px auto 0}
.secpwd{display:flex; flex-direction:column; gap:10px; width:100%; max-width:320px}
.lock .secpwd .inp{background:rgba(233,237,236,.08); border-color:rgba(233,237,236,.2); color:var(--nebbia)}
.ob-steps{display:flex; gap:6px; flex-wrap:wrap}
.ob-steps span{font-size:11.5px; font-weight:600; padding:4px 9px; border-radius:99px; background:var(--card-2); color:var(--ink-3)}
.ob-steps span.on{background:var(--act-weak); color:var(--act)}
.startopt{display:grid; grid-template-columns:44px 1fr auto; gap:12px; align-items:center; text-align:left; width:100%; padding:16px 14px}
.startopt .ico{width:44px; height:44px; border-radius:14px; display:grid; place-items:center; background:var(--act-weak); color:var(--act)}
.startopt b{display:block; font-size:15.5px} .startopt small{display:block; font-size:12.5px; color:var(--ink-2); margin-top:3px; line-height:1.4}
.rowcmd{display:grid; place-items:center; width:30px; height:30px; flex:none; border-radius:9px; color:var(--ink-3); border:1px solid var(--line-2)}
.ck{width:20px; height:20px; border-radius:6px; border:1.5px solid var(--line-2); display:grid; place-items:center; flex:none; color:transparent}
.ck.on{background:var(--ottone); border-color:var(--ottone); color:var(--inchiostro)}
.opt:disabled{opacity:.45; cursor:default}
.conv{display:flex; flex-direction:column; gap:10px}
.conv .row .btn{flex:1}
.steps-list{margin:0; padding-left:20px; display:flex; flex-direction:column; gap:10px; font-size:14px; line-height:1.5; color:var(--ink-2)}
/* ---------- cifre oscurate ---------- */
.nw{white-space:nowrap}
.mask{transition:filter .25s ease}
.app.hide .mask{filter:blur(9px); user-select:none; -webkit-user-select:none}
.icobtn.eye{width:34px; height:34px; border-radius:11px; color:var(--ink-3)}
.icobtn.eye.dk{color:rgba(233,237,236,.8)}
.icobtn.eye.dk:hover{background:rgba(233,237,236,.1)}

/* ---------- nuvolette: la i discreta e la risposta breve ---------- */
.hintb{width:17px; height:17px; border-radius:50%; border:1px solid var(--line-2); color:var(--ink-3); flex:none;
  font-family:'Space Grotesk',sans-serif; font-size:10px; font-weight:700; line-height:1; display:inline-grid; place-items:center;
  vertical-align:middle; transition:background .15s ease, color .15s ease, border-color .15s ease}
.hintb.dk{border-color:rgba(233,237,236,.35); color:rgba(233,237,236,.75)}
.hintb.on{background:var(--act-weak); border-color:var(--act); color:var(--ink)}
.hintb.dk.on{background:var(--nebbia); border-color:var(--nebbia); color:var(--inchiostro)}
.hintlayer{position:absolute; inset:0; z-index:95; pointer-events:none}
.hintbox{position:absolute; pointer-events:auto; background:#0E1D2A; color:#E9EDEC; border-radius:14px;
  padding:10px 12px 11px; font-size:12.5px; line-height:1.45; border:1px solid rgba(233,237,236,.1);
  box-shadow:0 16px 36px -12px rgba(4,10,17,.6); animation:hintin .18s ease both; text-align:left}
.hintbox::before{content:""; position:absolute; top:-5px; left:calc(var(--ax) - 5px); width:9px; height:9px; background:#0E1D2A;
  border-left:1px solid rgba(233,237,236,.1); border-top:1px solid rgba(233,237,236,.1); transform:rotate(45deg)}
.hintbox.up::before{top:auto; bottom:-5px; transform:rotate(225deg)}
.hintgo{display:inline-flex; align-items:center; gap:3px; margin-top:9px; font-size:11.5px; font-weight:700;
  color:#0E1D2A; background:var(--ottone); padding:5px 10px 5px 11px; border-radius:99px}
@keyframes hintin{from{opacity:0; transform:translateY(-4px)}to{opacity:1; transform:none}}

/* ---------- toast e riepilogo ---------- */
.toasts{position:absolute; left:0; right:0; bottom:96px; display:flex; flex-direction:column; align-items:center; gap:6px; z-index:60; pointer-events:none}
.toast{pointer-events:auto; background:var(--inchiostro); color:var(--nebbia); padding:11px 16px; border-radius:14px; font-size:13.5px;
  display:flex; align-items:center; gap:14px; box-shadow:0 12px 30px -10px rgba(6,14,21,.6); animation:up .3s ease both; max-width:min(88%, 480px)}
.toast button{color:var(--ottone); font-weight:700; font-size:13px}
.recap{pointer-events:auto; background:var(--inchiostro); color:var(--nebbia); padding:12px 16px; border-radius:16px; min-width:240px; max-width:min(88%, 480px);
  box-shadow:0 12px 30px -10px rgba(6,14,21,.6); animation:up .3s ease both}
.recap .r{display:flex; justify-content:space-between; gap:16px; font-size:13.5px; padding:3px 0}
.recap .r b{font-weight:500}
.recap .num.pos{color:#8FD6C6} .recap .num.neg{color:#F0A79C}
.recap .n{font-size:12px; opacity:.7; margin-top:6px; display:flex; gap:6px; align-items:center}

/* ---------- navigazione ---------- */
.bnav{position:absolute; left:0; right:0; bottom:0; z-index:30; display:flex; align-items:center; gap:4px;
  padding:10px calc(var(--gut) + 14px) calc(12px + env(safe-area-inset-bottom)); background:linear-gradient(180deg, rgba(233,237,236,0), var(--paper) 40%)}
.nbwrap{flex:1; display:flex; background:var(--card); border-radius:22px; padding:5px; box-shadow:var(--shadow); border:1px solid var(--line)}
.nb{flex:1; display:flex; flex-direction:column; align-items:center; gap:3px; padding:8px 4px 7px; border-radius:17px; color:var(--ink-3);
  font-size:11px; font-weight:600; transition:background .2s ease, color .2s ease}
.nb.on{background:#0B1822; color:var(--nebbia)}
.addb{width:58px; height:58px; border-radius:20px; background:var(--ottone); color:var(--inchiostro); display:grid; place-items:center;
  box-shadow:0 12px 28px -10px rgba(232,168,103,.95); margin-left:6px; transition:transform .15s ease}
.addb:active{transform:scale(.94)}

/* ---------- grafici ---------- */
.chart{width:100%; height:auto; display:block; overflow:visible}
.chart text{font-family:'Space Mono',monospace; font-size:10px; fill:var(--ink-3)}
.rchart{width:100%; min-width:0}
.chart.cols{margin-left:auto}
.chart .colbg{fill:transparent; stroke:transparent}
.chart .colbg.avg{fill:var(--card-2)}
.chart .colbg.on{fill:var(--card-2); stroke:var(--line-2)}
.sky .chart .colbg.on{fill:rgba(233,237,236,.1)}
.chart .mark:focus-visible{outline:none}
.chart .lbl{font-family:'Space Grotesk',sans-serif}
.chart .lbl.mon{font-family:'Space Mono',monospace; font-size:9.5px}
.chart.fixed{width:auto; flex:none}
.pchart{display:flex; align-items:stretch}
.pchart .scr{flex:1; min-width:0; overflow-x:auto; scrollbar-width:none}
.pchart .scr::-webkit-scrollbar{display:none}
.pchart:not(.drag) rect.hbar{transition:y .22s ease, height .22s ease}
.hgrip{height:22px; margin:0 -6px; display:grid; place-items:center; cursor:ns-resize; touch-action:none; user-select:none; -webkit-user-select:none; border-radius:10px}
.hgrip i{display:block; width:44px; height:5px; border-radius:99px; background:var(--line-2); transition:background .15s ease, width .15s ease}
.hgrip:hover i,.hgrip.on i,.hgrip:focus-visible i{background:var(--act); width:56px}
.tag.proj{background:var(--act-weak); color:var(--act); border:1px solid var(--act-line)}
.cercain{display:flex; align-items:center; gap:8px; padding:0 6px 0 12px; height:46px; border-radius:14px; background:var(--card); border:1px solid var(--line-2); color:var(--ink-3)}
.cercain:focus-within{border-color:var(--act)}
.cercain input{flex:1; min-width:0; border:0; background:none; outline:none; font-size:15px; color:var(--ink); padding:0; -webkit-appearance:none; appearance:none}
.cercain input::-webkit-search-cancel-button{display:none}
.cercain .icobtn{width:32px; height:32px}
.cercatipo{display:flex; overflow-x:auto; scrollbar-width:none; margin:0 -18px; padding:0 18px}
.cercatipo::-webkit-scrollbar{display:none}
.cercatipo .pills{flex:none}
.cercatipo .pills button{white-space:nowrap}
.cercatot{padding:12px 14px}
.inline.logrow .nm{font-weight:500; font-size:13px; line-height:1.35}
.legend{display:flex; gap:14px; font-size:12px; color:var(--ink-2); align-items:center}
.legend i{display:inline-block; width:10px; height:10px; border-radius:3px; margin-right:6px; vertical-align:-1px}

/* ---------- Futuro ---------- */
/* ---------- dentro la fascia: selettori e grafici del Passato e del Futuro ---------- */
.granseg{margin-top:14px}
.granseg .seg button{padding:8px 2px; white-space:nowrap}
.avgsel{gap:6px; margin-top:10px; flex-wrap:wrap; min-height:26px}
.avgsel .pills button{min-width:30px; padding:5px 9px}
.perdates{gap:8px; margin-top:10px}
.skychart{margin-top:10px}
.sky .hgrip{margin:0; height:24px}
.sky .hgrip i{background:rgba(233,237,236,.3)}
.ctrls{display:flex; align-items:stretch; gap:12px; margin-top:14px}
.ctrls>div{flex:1; min-width:0; display:flex}
.ctrls>.hz{flex:1.15}
.ctrls .pills{display:flex; flex:1; border-radius:12px; gap:2px}
.ctrls .pills button{flex:1; padding:8px 4px; border-radius:9px; font-size:13px; white-space:nowrap}
.pasttools{display:flex; align-items:center; gap:8px; padding-top:16px}
.pasttools .seg{flex:none}
.pasttools .seg button{padding:8px 10px; white-space:nowrap}
.cercabtn{flex:1; min-width:0; display:flex; align-items:center; gap:8px; height:40px; padding:0 12px; border-radius:12px; background:var(--card);
  border:1px solid var(--line-2); color:var(--ink-2); font-size:13.5px; text-align:left}
.cercabtn svg{flex:none}
.cercabtn span{min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
.starrow.focus{border-color:var(--act); box-shadow:0 0 0 1px var(--act)}
.verdict{margin:0 16px; border-radius:var(--r); background:var(--card); border:1px solid var(--line)}
.verdict .vh{display:flex; gap:12px; align-items:center; text-align:left; width:100%; padding:14px}
.verdict .vh .chev{color:var(--ink-3); transition:transform .25s ease; flex:none} .verdict.open .vh .chev{transform:rotate(180deg)}
.verdict .vd{padding:0 14px 12px 38px; display:flex; flex-direction:column; gap:10px; animation:fade .2s ease both}
.verdict .vd div{font-size:12.5px; color:var(--ink-2); line-height:1.4}
.verdict .vd div b{display:flex; align-items:center; gap:7px; font-size:13px; color:var(--ink)}
.verdict .vd div b i{width:8px; height:8px; border-radius:50%; flex:none; margin-left:-15px}
.verdict .tip{display:block; font-size:12px; color:var(--act); margin-top:4px; font-weight:600}
.distbtn{margin:10px 16px 0; width:calc(100% - 32px); display:flex; font-weight:600}
.verdict .dotc{width:12px; height:12px; border-radius:50%; flex:none; background:currentColor; box-shadow:0 0 0 4px color-mix(in srgb, currentColor 20%, transparent)}
.verdict b{display:block; font-size:15px} .verdict small{display:block; font-size:12.5px; color:var(--ink-2); margin-top:2px}
.starrow{display:grid; grid-template-columns:44px 1fr auto; gap:12px; align-items:center; padding:12px 14px; background:var(--card); border-radius:var(--r); border:1px solid var(--line); text-align:left}
.ring{width:44px; height:44px}
.starrow .nm{font-weight:600; font-size:14.5px} .starrow .ph{font-size:12px; color:var(--ink-2); margin-top:3px; line-height:1.35}
.starrow .val{text-align:right; font-size:15px; font-weight:700} .starrow .val small{display:block; font-size:11px; color:var(--ink-3); margin-top:3px; font-weight:400; font-family:'Space Grotesk',sans-serif; white-space:nowrap}

/* ---------- tabella mese per mese ----------
   Quattro sezioni riconoscibili: Entrate (verde), Uscite (ruggine), Delta,
   Riserva (ottone). Titoli di sezione in maiuscoletto e totali in grassetto,
   voci piu' piccole e rientrate; il mese in corso e' una colonna evidenziata. */
/* ---------- Mese per mese (1.11): tabella che scorre, prima colonna ferma ---------- */
.mpmsheet{height:96%; max-height:96%; max-width:min(100%, 980px); overflow:hidden}
.mpm{--cell:#fff; --c0:118px; --cw:80px; flex:1; min-height:0; display:flex; flex-direction:column; gap:14px}
.mpan,.mside{min-width:0; min-height:0; display:flex; flex-direction:column}
.mpan{flex:1}
.mhd{display:flex; align-items:center; gap:8px; flex:none; padding:14px 8px 8px 16px; position:relative}
.mpmsheet .mpan>.mhd::before{content:""; position:absolute; top:7px; left:50%; width:40px; height:4px; border-radius:99px; background:var(--line-2); transform:translateX(-50%)}
.mhd h3{margin:0; font-size:17px; font-weight:700; letter-spacing:-.01em; white-space:nowrap}
.mhd .pi{width:28px; height:28px; border-radius:9px; display:grid; place-items:center; background:var(--ink); color:var(--paper); flex:none}
.mhd .msub{display:none; font-size:12px; color:var(--ink-2); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0}
.mhd .mhz{display:flex; align-items:center; gap:6px; flex:none; font-size:11.5px; color:var(--ink-2)}
.mpm:not(.full) .mhd{flex-wrap:wrap; padding-bottom:4px}
.mpm:not(.full) .mhd .mhz{order:9; width:100%; padding:2px 0 4px}
.mpm:not(.full) .mlg{font-size:11px; gap:5px 12px; padding-top:7px}
.mpm:not(.full) .mlg .mtip,.mpm:not(.full) .mlg .grow{display:none}
.mhd .icobtn{flex:none}
.mwrap{flex:1; min-height:0; overflow:auto; overscroll-behavior:contain; padding:0 10px 4px 0; scrollbar-width:thin; position:relative}
.mt{border-collapse:separate; border-spacing:0; min-width:100%}
.mt th,.mt td{padding:0 6px; height:34px; text-align:right; font-size:11.5px; white-space:nowrap; font-weight:400}
.mt td{min-width:var(--cw)}
.mt td.num{letter-spacing:-.035em}
.mt td.now,.mt th.now{min-width:92px}
.mt tr>th:first-child{position:sticky; left:0; z-index:2; width:var(--c0); min-width:var(--c0); max-width:var(--c0); text-align:left; font-weight:500; font-size:12.5px; padding-left:12px}
.mwrap.scrolled .mt tr>th:first-child{box-shadow:7px 0 9px -7px rgba(14,29,42,.28)}
.mt .mh th{position:sticky; top:0; z-index:3; height:44px; background:var(--paper); font-size:12px; font-weight:700; vertical-align:middle; font-family:'Space Mono',monospace; letter-spacing:-.02em}
.mt .mh th.c0{z-index:5; padding-left:8px; font-family:'Space Grotesk',sans-serif}
.mt .mh th small{display:block; font-family:'Space Grotesk',sans-serif; font-weight:400; font-size:10px; color:var(--ink-2); letter-spacing:0}
.mt .mh th.past{color:var(--ink-2)}
.mt .mh th.now{background:color-mix(in srgb, var(--ottone) 30%, var(--paper)); border-radius:10px 10px 0 0}
.mt .prec{display:inline-flex; align-items:center; gap:3px; height:28px; padding:0 8px 0 5px; border-radius:9px; border:1px solid var(--line-2); font-size:11px; font-weight:600; color:var(--ink-2); white-space:nowrap; max-width:100%; overflow:hidden}
.mt .gap td{height:9px; min-width:0; padding:0}
.mt .grp th,.mt .grp td{height:38px; font-weight:700; font-size:12px; background:var(--gb)}
.mt .grp th{padding:0 0 0 4px!important; border-radius:11px 0 0 0}
.mt .grp td:last-child{border-radius:0 11px 0 0}
.mt .g.shut .grp th{border-radius:11px 0 0 11px} .mt .g.shut .grp td:last-child{border-radius:0 11px 11px 0}
.mt .grp th button{display:flex; align-items:center; gap:5px; width:100%; height:38px; padding:0 4px; font-size:13px; font-weight:700; text-align:left; border-radius:10px; white-space:nowrap}
.mt .grp th button small{font-weight:500; font-size:11px; color:var(--ink-2); margin-left:2px}
.mt .grp .chev{flex:none; transition:transform .2s ease}
.mt .g.shut .grp .chev{transform:rotate(-90deg)}
.mt .g-inc{--gb:color-mix(in srgb, var(--pos) 17%, var(--cell))}
.mt .g-funds{--gb:color-mix(in srgb, var(--ink) 10%, var(--cell))}
.mt .g-stars{--gb:color-mix(in srgb, var(--ottone) 30%, var(--cell))}
.mt .g-invest{--gb:color-mix(in srgb, #9A8FC4 26%, var(--cell))}
.mt .it th,.mt .it td{background:var(--cell); border-bottom:1px solid var(--line)}
.mt .it th{padding-left:14px!important; color:var(--ink)}
.mt .it th .nm{display:inline-block; max-width:100%; overflow:hidden; text-overflow:ellipsis; vertical-align:middle}
.mt .it th .tag{display:none}
.mt .it.off th .nm{color:var(--ink-3)}
.mt .it.last th{border-radius:0 0 0 11px} .mt .it.last td:last-child{border-radius:0 0 11px 0}
.mt .it.last th,.mt .it.last td{border-bottom:0}
.mt td.past{color:var(--ink-2)}
.mt td.now{box-shadow:inset 2px 0 0 var(--act-line), inset -2px 0 0 var(--act-line)}
.mt td.now b{display:block; font-size:12px; line-height:1.15; font-weight:700}
.mt td.now small{display:block; font-family:'Space Grotesk',sans-serif; font-size:9.5px; color:var(--ink-2); letter-spacing:0; line-height:1.1}
.mt td.tap{cursor:pointer}
.mt td.tap:hover,.mt td.tap:focus-visible{box-shadow:inset 0 0 0 1.5px var(--act-line); outline:none}
.mk{display:inline-grid; place-items:center; width:15px; height:15px; border-radius:5px; margin-right:4px; vertical-align:-3px; flex:none; color:#fff; background:var(--ink-3)}
.mk i{display:block; width:5px; height:5px; border-radius:50%; background:var(--inchiostro)}
.mk-pause,.mk-skip{background:var(--inchiostro)}
.mk-over{background:var(--ottone)}
.mk-done{background:#2F9184}
.mk-due{background:#3E6F99}
.mk-from{background:var(--acciaio)}
.mt .it td.m-pause,.mt .it td.m-skip,.mt .it td.m-from{color:var(--ink-2); font-family:'Space Grotesk',sans-serif; letter-spacing:0;
  background:repeating-linear-gradient(135deg, color-mix(in srgb, var(--ink) 9%, var(--cell)) 0 5px, var(--cell) 5px 10px)}
.mt .it td.m-over{background:color-mix(in srgb, var(--ottone) 36%, var(--cell)); font-weight:700}
.mt .it td.m-due{background:color-mix(in srgb, #6E9DC4 26%, var(--cell))}
.mt .tot th,.mt .tot td{height:46px; font-weight:700; font-size:12.5px}
.mt .tot th small{display:block; font-weight:400; font-size:10px; opacity:.75; white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
.mt .tot th{border-radius:11px 0 0 11px} .mt .tot td:last-child{border-radius:0 11px 11px 0}
.mt .tot.dl th,.mt .tot.dl td{background:var(--cell); color:var(--pos); border-top:2px solid #2F9184; border-bottom:2px solid #2F9184}
.mt .tot.dl th{border-left:2px solid #2F9184; color:var(--ink); padding-left:10px}
.mt .tot.dl td:last-child{border-right:2px solid #2F9184}
.mt .tot.dl td.past{color:var(--ink-2)} .mt .tot.dl td.neg{color:var(--neg)}
.mt .tot.rs th,.mt .tot.rs td{background:#0E1D2A; color:#E9EDEC}
.mt .tot.rs td{font-size:11.5px}
.mt .tot.rs td.past{color:rgba(233,237,236,.78)}
.mt .tot.rs td.now{box-shadow:none; background:#22384A}
.mt .tot.rs td.neg{color:#F0A79C}
.mlg{display:flex; align-items:center; flex-wrap:wrap; gap:6px 14px; padding:9px 16px calc(11px + env(safe-area-inset-bottom)); font-size:11.5px; color:var(--ink-2); border-top:1px solid var(--line); flex:none}
.mlg span{display:inline-flex; align-items:center; white-space:nowrap}
.mlg .mk{margin-right:6px}
.mlg .mtip{color:var(--ink-3)}
/* schermo largo: tutta la larghezza, con "In programma" e la Storia a fianco */
.mpm.full{--c0:170px; --cw:86px; display:grid; grid-template-columns:minmax(0,1fr) 272px}
.mpm.full .mpan,.mpm.full .mside{background:var(--card); border:1px solid var(--line); border-radius:22px; overflow:hidden;
  box-shadow:0 1px 2px rgba(14,29,42,.05), 0 14px 34px -22px rgba(14,29,42,.4)}
.mpm.full .mhd{height:52px; padding:0 8px 0 14px; border-bottom:1px solid var(--line)}
.mpm.full .mhd .msub{display:block}
.mpm.full .mt .mh th{background:var(--card)}
.mpm.full .mt .mh th.now{background:color-mix(in srgb, var(--ottone) 30%, var(--card))}
.mpm.full .mwrap{margin:2px 0 0 10px; padding:0 10px 6px 0}
.mpm.full .mt .it th{padding-left:29px!important}
.mpm.full .mt .it th .tag{display:inline-flex; margin-left:6px; vertical-align:middle}
.mpm.full .mt .grp th{padding-left:6px!important}
.msb{flex:1; min-height:0; overflow-y:auto; padding:12px 14px 14px; display:flex; flex-direction:column; gap:8px}
.msb>*{flex-shrink:0}
.msb .ev{display:flex; flex-direction:column; gap:1px; padding:9px 11px; border-radius:12px; background:var(--card-2); font-size:12.5px}
.msb .evn{align-self:flex-start; font-size:11px; color:var(--ink-2); font-weight:600; text-align:left}
.msb .evn:hover{color:var(--act)}
.msb .ev .agenda{background:none; border:0; box-shadow:none; padding:0!important; border-radius:0}
.msb .ev .agenda .ag{padding:5px 0; font-size:12.5px; gap:8px}
.msb .ev .agenda .ag .icobtn{width:24px; height:24px; margin:-2px -4px -2px 0}
.msb h4{display:flex; align-items:center; gap:6px; margin:10px 0 0; font-size:14px; font-weight:700}
.msb h4 small{font-size:11.5px; font-weight:400; color:var(--ink-2); margin-left:2px}
.msb .ev.st{background:none; padding:6px 2px; border-bottom:1px solid var(--line); border-radius:0; font-size:12px; line-height:1.35}
@media (min-width:600px) and (max-width:1099px){ .mpm{--c0:136px} }

/* ---------- avvio guidato ---------- */
.ob{position:absolute; inset:0; z-index:100; background:var(--paper); display:flex; flex-direction:column}
.ob .steps{display:flex; gap:6px; padding:18px calc(var(--gut) + 20px) 0}
.ob .steps i{flex:1; height:3px; border-radius:99px; background:var(--line-2)} .ob .steps i.on{background:var(--ottone)}
.ob .bd{flex:1; overflow-y:auto; padding:18px calc(var(--gut) + 20px) 20px; display:flex; flex-direction:column; gap:14px}
.ob h1{margin:6px 0 0; font-size:26px; font-weight:700; letter-spacing:-.02em; line-height:1.1}
.ob .ft{padding:12px calc(var(--gut) + 20px) calc(18px + env(safe-area-inset-bottom)); display:flex; gap:10px; border-top:1px solid var(--line)}
.ob .steps{padding-top:calc(18px + env(safe-area-inset-top))}
.obsec{display:flex; align-items:baseline; gap:10px; font-size:14px; margin-top:4px}
.obsec b{font-size:15px} .obsec span{font-size:12px}
.sugg{display:flex; flex-wrap:wrap; gap:8px}

/* ---------- splash: il cielo, l'orizzonte, la stella (come nella v14) ----------
   La scena e' un SVG 390x844 ritagliato a coprire lo schermo, con il fondo
   dello stesso colore dell'angolo piu' scuro perche' ai bordi non compaia
   mai una banda. Il testo resta in HTML, ancorato in basso. Il respiro
   delle stelle e' l'unica animazione che non finisce. */
.splash{position:absolute; inset:0; z-index:200; cursor:pointer; overflow:hidden; background:#040A11}
.splash>svg{position:absolute; inset:0; width:100%; height:100%; display:block}
.splash.out{animation:splashOut .45s ease both}
.sp-mass{animation:spMass 1.92s cubic-bezier(.22,.68,.12,1) .12s both}
.sp-star,.sp-halo{transform-box:fill-box; transform-origin:center;
  animation:spStar 1.92s cubic-bezier(.22,.68,.12,1) .12s both}
.sp-fld{animation:fade 1.8s ease-out .06s both}
.sp-fld circle{fill:#E9EDEC; opacity:var(--o); animation:respiro var(--d) ease-in-out var(--t) infinite alternate}
.sp-atmo{fill:none; stroke:url(#spRim); stroke-width:2.2; opacity:0; animation:spA1 1.1s ease-out 1.74s both}
.sp-atmo2{fill:none; stroke:url(#spRim); stroke-width:10; opacity:0; animation:spA2 1.4s ease-out 1.74s both}
.sp-text{position:absolute; left:0; right:0; text-align:center; bottom:calc(26px + env(safe-area-inset-bottom));
  padding:0 20px; max-height:52%; display:flex; flex-direction:column; align-items:center; justify-content:flex-end}
.sp-word{font-family:'Poppins',sans-serif; font-weight:600; font-size:clamp(32px,10.5vw,44px); line-height:1.05;
  color:#0E1D2A; opacity:0; animation:spApri 1.05s cubic-bezier(.16,1,.3,1) 2.2s both}
.sp-tag{margin-top:10px; font-size:12.5px; color:#71879A; opacity:0; animation:spSub .6s ease-out 2.45s both}
.sp-pv{margin-top:22px; display:flex; align-items:center; gap:6px; justify-content:center;
  font-size:11px; color:#71879A; opacity:0; animation:spSub .6s ease-out 2.66s both}
.sp-tap{margin-top:17px; font-size:11.4px; font-weight:500; letter-spacing:.3em; color:#71879A; opacity:0;
  animation:spTap .8s ease-out 2.9s both, spBeat 2.7s cubic-bezier(.4,0,.3,1) 3.8s infinite}
.sp-by{margin-top:20px; font-size:12px; letter-spacing:.42em; color:#71879A; opacity:0; animation:spSub .6s ease-out 2.52s both}
.sp-by b{font-weight:700}

@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes fadeout{to{opacity:0; visibility:hidden}}
@keyframes up{from{transform:translateY(24px); opacity:0}to{transform:translateY(0); opacity:1}}
@keyframes respiro{from{opacity:calc(var(--o) * .3)}to{opacity:var(--o)}}
@keyframes spMass{0%{opacity:0; transform:translateY(118px)}20%{opacity:1}100%{opacity:1; transform:translateY(0)}}
@keyframes spStar{0%{opacity:0; transform:translate(66.3px,-155.2px)}20%{opacity:1}100%{opacity:1; transform:translate(0,0)}}
@keyframes spA1{from{opacity:0}to{opacity:.95}}
@keyframes spA2{from{opacity:0}to{opacity:.24}}
@keyframes spApri{0%{opacity:0; letter-spacing:.006em}24%{opacity:1}100%{opacity:1; letter-spacing:.11em}}
@keyframes spSub{from{opacity:0}to{opacity:.85}}
@keyframes spTap{from{opacity:0}to{opacity:.34}}
@keyframes spBeat{0%{opacity:.34; transform:scale(1)}16%{opacity:.8; transform:scale(1.035)}34%{opacity:.7; transform:scale(1.012)}
  62%{opacity:.36; transform:scale(1)}100%{opacity:.34; transform:scale(1)}}
@keyframes splashOut{to{opacity:0; visibility:hidden}}
/* ---------- 1.11: Piano richiudibile, Entrate del mese, calendario, Cometa, Investimenti ---------- */
.plancard .go{display:grid; place-items:center; width:30px; height:30px; margin:-6px -6px -6px 0; border-radius:10px; color:var(--ink-3); flex:none}
.plancard .go:hover{background:var(--card-2)}
.plancard .free{display:flex; align-items:baseline; gap:6px; white-space:nowrap; font-size:11.5px; color:var(--ink-3)}
.plancard .free em{font-style:normal; font-size:15px; font-weight:700}
.plancard.closed .top{margin-bottom:5px}
.plancard .mini{display:flex; flex-wrap:wrap; gap:2px 12px; font-size:11.5px; color:var(--ink-3)}
.plancard .mini b{font-weight:400; color:var(--ink-2)}
.plancard .barl{font-size:11px; color:var(--ink-3); margin-top:6px}
.fund .pz{display:inline-flex; align-items:center; gap:3px; flex:none; font-size:11px; font-weight:500; color:var(--ink-3); white-space:nowrap}
.tag.comet{background:rgba(154,143,196,.18); color:#6F63A6}
.incard{background:var(--card); border:1px solid var(--line); border-radius:var(--r); padding:12px 14px; display:flex; flex-direction:column; gap:10px}
.incard .hd{display:grid; grid-template-columns:40px 1fr auto; gap:12px; align-items:center}
.incard .ico{width:40px; height:40px; border-radius:13px; display:grid; place-items:center; color:#fff}
.incard .nm{font-weight:600; font-size:14.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
.incard .meta{font-size:11.5px; color:var(--ink-3); margin-top:3px}
.incard .val{font-size:16px; font-weight:700; text-align:right}
.incard .val small{display:block; font-size:11px; color:var(--ink-3); font-weight:400; margin-top:3px; font-family:'Space Grotesk',sans-serif}
.incard .bar{margin-top:6px; height:4px}
.incard .cmd{display:grid; grid-template-columns:1fr 1fr; gap:8px}
.incard .cmd .btn{width:100%; padding:9px 8px; white-space:nowrap}
.btn.txt{background:transparent; color:var(--ink-2); border:1px solid transparent}
.agenda{display:flex; flex-direction:column}
.agenda .ag{display:flex; align-items:center; gap:10px; padding:9px 0; border-bottom:1px solid var(--line); font-size:13px}
.agenda .ag:last-child{border-bottom:0}
.agenda .ag svg{flex:none; color:var(--ink-3)}
.agenda .ag.on>svg{color:var(--act)}
.agenda .ag span{flex:1; min-width:0; line-height:1.35}
.agenda .ag .icobtn{width:28px; height:28px; border-radius:9px}
.storia .st{padding:8px 0; border-bottom:1px solid var(--line); font-size:13px; line-height:1.35}
.storia .st:last-child{border-bottom:0}
.storia .st small{display:block; font-size:11px; color:var(--ink-3); margin-top:2px}
.note111{display:flex; gap:9px; align-items:flex-start; padding:11px 13px; border-radius:var(--r-s); background:var(--act-weak); font-size:13px; line-height:1.4; color:var(--ink)}
.note111 svg{flex:none; color:var(--act); margin-top:2px}
.note111.ok{background:rgba(47,145,132,.13)} .note111.ok svg{color:var(--pos)}
.note111.bad{background:var(--neg-weak)} .note111.bad svg{color:var(--neg)}
.note111 b{display:block}
.trio3{display:grid; grid-template-columns:repeat(3,1fr); gap:8px}
.trio3 div{display:flex; flex-direction:column; gap:3px; min-width:0}
.trio3 span{font-size:11.5px; color:var(--ink-3)}
.trio3 b{font-size:15px; white-space:nowrap}
.inline .rt{text-align:right; font-size:14px; font-weight:700; flex:none}
.inline .rt small{display:block; font-size:11px; font-weight:400; color:var(--ink-3); margin-top:2px; font-family:'Space Grotesk',sans-serif}
.calrow{display:flex; align-items:center; gap:8px; flex-wrap:wrap}
.calrow .inp{width:auto; flex:1 1 118px; min-width:0}
.calrow>span{font-size:13px; color:var(--ink-2); white-space:nowrap}
.pillrow{display:flex; flex-wrap:wrap; gap:8px}
.inp.ro{background:var(--card-2); border-color:transparent; color:var(--ink-2)}
.inp.num.arr{text-align:left; font-weight:700; font-size:17px; border-color:var(--act-line)}
.plancard{container-type:inline-size}
.alerts:not(:empty){margin-top:12px}
.sec.incsec{padding-top:18px}
.sec.incsec h2,.sec.incsec .cnt{white-space:nowrap}
@container (max-width:345px){.plancard .free .lg{display:none}}
@container (max-width:312px){.plancard.closed .hintb{display:none}}
.plancard .free .lg{font-style:normal}
/* ---------- 1.11 plancia: da 1.100 px (classe .wide su .app) ---------- */
.deckwrap{flex:1; min-height:0; display:flex; flex-direction:column}
.sky.deck{flex:none; padding:0 0 30px; border-radius:0 0 150px 150px / 0 0 40px 40px}
.sky.deck.shut{padding-bottom:26px} .sky.deck.slim{padding-bottom:26px}
.sky.deck .skybody{max-width:none; padding:0 32px}
.dbar{display:flex; align-items:center; gap:8px; height:60px; padding-top:env(safe-area-inset-top); box-sizing:content-box}
.dbar .wordmark{flex:none}
.dbar .demob{flex:none; white-space:nowrap}
.tgs{display:flex; gap:4px; margin-left:26px; padding:4px; border-radius:99px; background:rgba(233,237,236,.07); border:1px solid rgba(233,237,236,.1); flex:none}
.dbar .demob + .tgs{margin-left:10px}
.tg{display:inline-flex; align-items:center; gap:7px; height:32px; padding:0 13px; border-radius:99px; font-size:13px; font-weight:600; color:rgba(233,237,236,.66);
  text-decoration:line-through; text-decoration-color:rgba(233,237,236,.35); transition:background .15s ease, color .15s ease}
.tg.on{background:var(--nebbia); color:var(--inchiostro); text-decoration:none}
.tg:not(.on):hover{background:rgba(233,237,236,.1)}
.sky button:focus-visible,.sky [tabindex]:focus-visible{outline-color:var(--ottone)}
.filtro{display:inline-flex; align-items:center; gap:7px; height:30px; padding:0 10px; border-radius:99px; background:rgba(232,168,103,.18);
  border:1px solid rgba(232,168,103,.45); color:var(--ottone); font-size:12.5px; font-weight:600; min-width:0; flex:0 1 auto; white-space:nowrap}
.filtro span{min-width:0; max-width:170px; overflow:hidden; text-overflow:ellipsis}
.filtro svg{flex:none}
.filtro:hover{background:rgba(232,168,103,.28)}
.dpill{display:inline-flex; align-items:center; gap:7px; height:40px; padding:0 14px; border-radius:14px; border:1px solid rgba(233,237,236,.24);
  color:var(--nebbia); font-size:13px; font-weight:600; flex:none; white-space:nowrap; transition:background .15s ease}
.dpill:hover{background:rgba(233,237,236,.08)}
.dpill.on{background:var(--nebbia); color:var(--inchiostro); border-color:transparent}
.dbar .icobtn{width:40px; height:40px; color:var(--nebbia); opacity:.88; flex:none}
.dbar .icobtn:hover{background:rgba(233,237,236,.1)}
.dbar .icobtn.dot::after{border-color:#0B1822}
.cta{display:inline-flex; align-items:center; gap:7px; height:40px; padding:0 16px 0 12px; border-radius:14px; background:var(--ottone); color:var(--inchiostro);
  font-weight:700; font-size:14px; margin-left:6px; flex:none; white-space:nowrap; box-shadow:0 8px 24px -12px rgba(232,168,103,.9); transition:transform .12s ease}
.cta:active{transform:scale(.97)}
.dhero{display:flex; gap:28px; align-items:stretch; margin-top:4px}
.dres{display:flex; flex-direction:column; justify-content:center; flex:none; width:300px; min-width:0}
.sky.deck .big{font-size:42px; margin-top:8px}
.sky.deck .dres .lbl{min-height:26px}
.sky.deck .dres .sub{margin-top:11px}
.sky.deck .pointbtn{height:44px; margin-top:18px; border-radius:14px}
.pointbtn.ghost{background:rgba(233,237,236,.1); color:var(--nebbia); border:1px solid rgba(233,237,236,.22); box-shadow:none}
.pointbtn.ghost:hover{background:rgba(233,237,236,.16)}
.sky .lbl .tile{width:22px; height:22px; border-radius:7px; display:inline-grid; place-items:center; color:#fff; flex:none}
.sky .lbl .tag{background:rgba(233,237,236,.12); color:rgba(233,237,236,.86)}
.dch{flex:1; min-width:0; background:rgba(233,237,236,.035); border:1px solid rgba(233,237,236,.09); border-radius:20px; padding:10px 12px 6px}
.dleg{display:flex; align-items:center; gap:14px; font-size:11.5px; color:rgba(233,237,236,.76); padding:0 6px 2px 44px; min-height:30px; white-space:nowrap}
.dleg>span{display:inline-flex; align-items:center; gap:6px}
.dleg i{display:inline-block; flex:none}
.dleg .l1{width:14px; height:2px; background:#E9EDEC}
.dleg .l2{width:14px; height:0; border-top:2px dashed var(--ottone)}
.dleg .b1,.dleg .b2{width:8px; height:8px; border-radius:2px; background:#5DB8A8} .dleg .b2{background:#D97C71}
.dleg .md{width:14px; height:0; border-top:1.5px dashed #5DB8A8}
.dleg .pills{padding:2px; flex:none}
.dleg .pills button{padding:3px 9px; font-size:11px}
.dcl{width:30px; height:26px; border-radius:9px; border:1px solid rgba(233,237,236,.22); display:grid; place-items:center; color:var(--nebbia); flex:none}
.dcl:hover{background:rgba(233,237,236,.1)}
.dchart{width:100%; min-width:0; overflow:hidden}
.dchart .ax{font-family:'Space Mono',monospace; font-size:10px; fill:rgba(233,237,236,.66)}
.dchart .ax.on{fill:#E9EDEC; font-weight:700}
.dchart .ax.mk{font-family:'Space Grotesk',sans-serif; font-size:11px; font-weight:600}
.dchart .zone{font-family:'Space Grotesk',sans-serif; font-size:10px; font-weight:700; letter-spacing:.12em; fill:rgba(233,237,236,.66)}
.dchart .zone.ot{fill:var(--ottone)}
.dchart .hit{cursor:pointer; outline:none}
.dchart .hit:hover{fill:rgba(233,237,236,.045)}
.dchart .hit:focus-visible{stroke:var(--ottone); stroke-width:2}
.dchart .mark:focus-visible{outline:2px solid var(--ottone); outline-offset:1px}
.dch{container-type:inline-size}
@container (max-width:800px){.dleg{gap:10px}}
@container (max-width:750px){.dleg .lavg{display:none}}
.fascia{display:flex; align-items:center; gap:18px; height:62px; white-space:nowrap}
.fascia .lbl{min-height:0; color:rgba(233,237,236,.76); font-size:12.5px; display:inline-flex; align-items:center; gap:7px; flex:none}
.fascia .lbl .per{max-width:190px; overflow:hidden; text-overflow:ellipsis}
.sky.deck .fascia .big{font-size:30px; margin-top:0; flex:none; color:inherit}
.sky.deck .fascia .big.neg{color:#F0A79C}
.fascia .sep{width:1px; height:30px; background:rgba(233,237,236,.2); flex:none}
.fascia .kv2{font-size:12.5px; color:rgba(233,237,236,.76); display:flex; flex-direction:column; gap:2px; flex:none}
.fascia .kv2 b{font-size:15px; color:#E9EDEC; font-weight:700} .fascia .kv2 b.ot{color:var(--ottone)}
.sky.deck .fascia .pointbtn{width:auto; margin-top:0; height:40px; padding:0 16px; flex:none}
.fascia .pointbtn small{margin-left:8px}
.desk{flex:1; min-height:0; display:grid; padding:18px 24px 22px; align-items:stretch}
.desk.mpmdesk{display:flex; flex-direction:column}
.desk.drag{user-select:none; -webkit-user-select:none; cursor:col-resize}
.hand{display:grid; place-items:center; color:var(--ink-3); cursor:col-resize; touch-action:none; border-radius:8px; margin:22px 0; transition:background .15s ease, color .15s ease}
.hand:hover,.hand.on,.hand:focus-visible{background:rgba(14,29,42,.07); color:var(--ink)}
.pan{min-width:0; min-height:0; display:flex; flex-direction:column; background:var(--card); border:1px solid var(--line); border-radius:22px;
  box-shadow:0 1px 2px rgba(14,29,42,.05), 0 14px 34px -22px rgba(14,29,42,.4); overflow:hidden}
.panh{display:flex; align-items:center; gap:9px; height:50px; padding:0 6px 0 14px; border-bottom:1px solid var(--line); flex:none; min-width:0}
.panh>b{font-size:15.5px; letter-spacing:-.01em; flex:none}
.panh small{font-size:12px; color:var(--ink-2); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0}
.panh small::first-letter{text-transform:none}
.panh .icobtn{width:40px; height:40px; color:var(--ink-3); flex:none}
.panh .icobtn:disabled{opacity:.3; cursor:default}
.panh .pi{width:28px; height:28px; border-radius:9px; display:grid; place-items:center; background:var(--inchiostro); color:var(--nebbia); flex:none}
.p-future .panh .pi{background:var(--ottone); color:var(--inchiostro)} .p-past .panh .pi{background:#DDE4E3; color:var(--inchiostro)}
.panh .step{display:flex; align-items:center; gap:0; min-width:0; margin-left:-4px}
.panh .step .icobtn{width:26px; height:30px; border-radius:8px}
.pb{flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; padding:12px 14px 40px; display:flex; flex-direction:column; gap:8px; overscroll-behavior:contain; scrollbar-width:thin;
  -webkit-mask-image:linear-gradient(180deg,#000 calc(100% - 40px),transparent); mask-image:linear-gradient(180deg,#000 calc(100% - 40px),transparent)}
.pb>*{flex-shrink:0}
.ptools{display:flex; gap:8px; align-items:center; flex-wrap:wrap}
.ptools .seg{flex:none}
.ptools .seg button{flex:none; padding:6px 10px; font-size:12px; white-space:nowrap}
.ptools .cercabtn{height:36px; font-size:12.5px; flex:1 1 130px; background:#fff}
.pb .perdates{margin-top:0}
.ptrio{display:grid; grid-template-columns:repeat(3,1fr); gap:8px; background:var(--card-2); border-radius:14px; padding:10px 12px}
.ptrio div{min-width:0}
.ptrio small{display:block; font-size:11px; color:var(--ink-2)}
.ptrio b{display:block; font-size:15px; margin-top:2px; white-space:nowrap}
.ptrio i{display:block; font-style:normal; font-size:10.5px; color:var(--ink-2); margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
.ph4{margin:6px 0 0; display:flex; align-items:baseline; gap:8px; font-size:13.5px; font-weight:700; flex-wrap:wrap; row-gap:2px}
.ph4 small{font-weight:400; font-size:11.5px; color:var(--ink-2)}
.ph4.pvh{align-items:center; min-height:30px; position:relative; padding-right:36px}
.ph4.pvh .vsw{position:absolute; right:0; top:0}
.ph4 .avgsel{display:inline-flex; align-items:center; gap:5px; margin:0; min-height:0; flex-wrap:nowrap}
.ph4 .avgsel .pills{padding:2px}
.ph4 .avgsel .pills button{min-width:0; padding:2px 7px; font-size:11px}
.ph4 .vsw{width:30px; height:30px; border-radius:9px; color:var(--ink-3)}
.ph4 .vsw.on{background:var(--act-weak); color:var(--ink); box-shadow:inset 0 0 0 1px var(--act-line)}
.righe{display:flex; flex-direction:column}
.riga{display:grid; grid-template-columns:auto 1fr auto; gap:11px; align-items:center; padding:7px 4px; border-bottom:1px solid var(--line); text-align:left; width:100%; border-radius:0}
.riga:last-child{border-bottom:0}
.riga:hover{background:rgba(14,29,42,.025)}
.riga .tile{width:34px; height:34px; border-radius:11px; display:inline-grid; place-items:center; color:#fff; flex:none}
.riga .mid{min-width:0; display:block}
.riga .mid b{display:block; font-size:13.5px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
.riga .mid small{display:block; font-size:11.5px; color:var(--ink-2); margin-top:1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
.riga .g{display:block; height:4px; border-radius:99px; background:var(--line); margin-top:6px; overflow:hidden}
.riga .g i{display:block; height:100%; border-radius:99px}
.riga .v{text-align:right; font-size:14.5px; font-weight:700; white-space:nowrap}
.riga .v small{display:block; font-family:'Space Grotesk',sans-serif; font-weight:400; font-size:11px; color:var(--ink-2); margin-top:2px; letter-spacing:0}
.riga .v small.pos{color:var(--pos)} .riga .v small.neg{color:var(--neg)}
.pmini{display:flex; flex-wrap:wrap; gap:6px 16px; font-size:12px; color:var(--ink-2)} .pmini b{color:var(--ink); font-weight:700}
.prev{display:grid; grid-template-columns:1fr auto; align-items:end; gap:2px 10px; background:var(--card-2); border-radius:14px; padding:10px 12px}
.prev small{grid-column:1 / span 2; font-size:11.5px; color:var(--ink-2)}
.prev b{font-size:24px; color:#9A6B26; white-space:nowrap} .prev b.neg{color:var(--neg)}
.prev .pills{background:rgba(14,29,42,.05)}
.mnote{display:flex; align-items:center; gap:9px; padding:8px 6px 8px 12px; border-radius:12px; background:var(--act-weak); border:1px solid var(--act-line); font-size:12.5px; line-height:1.4}
.mnote>svg{flex:none; color:var(--act)}
.mnote span{flex:1; min-width:0}
.mnote .icobtn{width:28px; height:28px; border-radius:9px; flex:none}
.mcard{display:flex; flex-direction:column; gap:9px; padding:10px 12px 12px; border-radius:14px; border:1px solid var(--act-line); background:rgba(232,168,103,.1)}
.mcard .mch{display:flex; align-items:center; gap:8px; font-size:13.5px}
.mcard .mch>svg{color:var(--act); flex:none}
.mcard .mch small{font-size:11.5px; color:var(--ink-2)}
.mcard .mch .icobtn{width:28px; height:28px; border-radius:9px; margin:-4px -6px -4px 0}
.mcard .trio3 span{font-size:11px; color:var(--ink-2)}
.mcard .mev{display:flex; flex-direction:column; gap:2px}
.mcard .mev button{display:flex; align-items:center; text-align:left; font-size:12.5px; padding:4px 0; line-height:1.35}
.backrow{display:inline-flex; align-items:center; gap:4px; align-self:flex-start; height:30px; padding:0 10px 0 6px; border-radius:9px; border:1px solid var(--line-2); font-size:12px; font-weight:600; color:var(--ink-2)}
.backrow:hover{background:var(--card-2)}
.sheet.inl{position:relative; width:auto; max-width:none; max-height:none; height:auto; background:none; border-radius:0; box-shadow:none; animation:none; display:block}
.sheet.inl .bd{overflow:visible; padding:0; min-height:0}
.sheet.inl .inlcmd{position:absolute; top:-2px; right:0; z-index:1}
.sheet.inl .inlcmd .icobtn{margin-top:0 !important}
/* dentro i riquadri gli elenchi sono piatti, senza margini ai lati */
.pb .pad,.pb .list{padding-left:0; padding-right:0}
.pb .sec{padding:12px 0 4px}
.pb .sec h2{font-size:13.5px}
.pb .sec .add{width:28px; height:28px; border-radius:9px; background:none; border-width:1px}
.pb .alert,.pb .verdict{margin-left:0; margin-right:0}
.pb .alerts:not(:empty){margin-top:0} .pb .alerts:empty{display:none}
.pb .fbtop{padding-top:0 !important}
.pb .rail{padding-left:0; padding-right:0}
.pb .plancard{margin:0; box-shadow:none; background:none; border:0; border-bottom:1px solid var(--line); border-radius:0; padding:2px 0 10px}
.pb .plancard .go{margin:-6px -4px -6px 0}
.pb .list{gap:0}
.pb .fund{background:none; border:0; border-bottom:1px solid var(--line); border-radius:0; padding:8px 4px; column-gap:11px; row-gap:6px; grid-template-columns:34px 1fr auto}
.pb .list>.fund:last-child{border-bottom:0}
.pb .fund:hover{background:rgba(14,29,42,.025)}
.pb .fund:active{transform:none}
.pb .fund.warn{background:linear-gradient(0deg,var(--neg-weak),var(--neg-weak)); border-radius:10px; border-bottom-color:transparent}
.pb .fund .ico{width:34px; height:34px; border-radius:11px}
.pb .fund .ico svg{width:15px; height:15px}
.pb .fund .ico.quick::after{right:-5px; bottom:-5px}
.pb .fund .nm{font-size:13.5px}
.pb .fund .meta{margin-top:1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
.pb .fund .val{font-size:14.5px; grid-column:3; grid-row:1}
.pb .fund .val small{margin-top:2px}
.pb .fund .gauge{grid-column:2 / span 2; margin:-2px 0 0}
.pb .verdict{border-radius:14px; border-color:var(--line-2); background:none}
.pb .verdict .vh{padding:10px 12px}
.pb .verdict b{font-size:13.5px} .pb .verdict small{font-size:11.5px}
.pb .distbtn{margin:8px 0 0; width:100%; height:44px; padding:0 14px; border-radius:14px; font-size:13.5px; background:none}
.pb .starrow{background:none; border:0; border-bottom:1px solid var(--line); border-radius:0; padding:8px 4px; column-gap:11px; grid-template-columns:42px 1fr auto}
.pb .list>.starrow:last-child{border-bottom:0}
.pb .starrow:hover{background:rgba(14,29,42,.025)}
.pb .starrow .nm{font-size:13.5px} .pb .starrow .ph{font-size:11.5px; margin-top:1px}
.pb .starrow .val{font-size:14.5px; font-weight:700}
.pb .starrow .val small{font-family:'Space Grotesk',sans-serif; font-weight:400}
.pb .starrow.focus{box-shadow:none; background:var(--act-weak)}
.pb .incard{padding:10px 12px}
.pb .empty{padding:12px}
/* fogli: su schermo largo sono un pannello laterale a destra */
.app.wide .ovl{align-items:stretch; justify-content:flex-end; position:fixed; z-index:70}
.app.wide .ovl>.sheet{width:min(100%, 460px); max-width:460px; height:100%; max-height:none; border-radius:24px 0 0 24px; animation:side .28s cubic-bezier(.2,.9,.25,1) both;
  box-shadow:-18px 0 50px -18px rgba(6,14,21,.45)}
.app.wide .ovl>.sheet>.hd{padding-top:6px}
.app.wide .ovl>.sheet>.hd::before{display:none}
.app.wide .ovl>.sheet>.bd{flex:1}
.app.wide .ovl>.sheet.tall .bd{min-height:0}
.app.wide .toasts{bottom:26px; z-index:80; padding:0 16px; transition:right .2s ease}
.app.wide:has(>.ovl) .toasts{right:min(100%, 460px)}
.app.wide .hintlayer{z-index:95}
@keyframes side{from{transform:translateX(34px); opacity:0}to{transform:none; opacity:1}}
/* primo avvio su schermo largo: la stessa fascia blu in testa alla colonna */
@media (min-width:1100px){
  .ob::before{content:"sestante"; flex:none; display:flex; align-items:center; height:104px; padding:0 32px 20px; color:var(--nebbia);
    font-family:'Poppins',sans-serif; font-weight:600; font-size:19px; letter-spacing:.08em;
    background:linear-gradient(180deg,#0B1822 0%, #12283A 70%, #16304A 100%); border-radius:0 0 150px 150px / 0 0 40px 40px}
  .ob .bd{padding-top:24px}
}
@media (prefers-reduced-motion: reduce){*{animation-duration:.01ms !important; animation-iteration-count:1 !important; transition-duration:.01ms !important}}
`;

/* ============================ HELPERS ==================================== */
const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const r2 = (v) => Math.round(v * 100) / 100;
/* Le cifre si raggruppano sempre a tre: 2.310,00 come 18.539,93 (l'italiano
   del browser non raggruppa sotto 10.000). */
const grp = (s) => s.replace(/\d+/, (m) => m.replace(/\B(?=(\d{3})+(?!\d))/g, "."));
const eur = (v) => grp(new Intl.NumberFormat("it-IT",
  { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }).format(v || 0));
const eurK = (v) => Math.abs(v) >= 10000
  ? grp(new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1, useGrouping: false }).format(v / 1000)) + "k"
  : grp(new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: false }).format(v || 0));
const pctFmt = (v) => new Intl.NumberFormat("it-IT",
  { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(v) + "%";
const p2 = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const todayISO = () => iso(new Date());
const yestISO = () => { const d = new Date(); d.setDate(d.getDate() - 1); return iso(d); };
const parseISO = (s) => new Date(s + "T12:00:00");
const ymOf = (s) => s.slice(0, 7);
const isoAt = (mOff, day) => {
  const n = new Date();
  return iso(new Date(n.getFullYear(), n.getMonth() + mOff, Math.min(day, 28)));
};
const ymAt = (n) => isoAt(n, 15).slice(0, 7);
const ymDate = (ym) => new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 15);
const ymShort = (ym) => new Intl.DateTimeFormat("it-IT", { month: "short" })
  .format(ymDate(ym)).replace(".", "");
const ymTag = (ym) => `${ymShort(ym)} ${ym.slice(0, 4)}`;
const ymAxis = (ym, first) => ymShort(ym) + (first || ym.slice(5, 7) === "01" ? " " + ym.slice(2, 4) : "");
const ymDash = (ym) => MESI[+ym.slice(5, 7) - 1] + "-" + ym.slice(2, 4);
const ymLong = (ym) => new Intl.DateTimeFormat("it-IT",
  { month: "long", year: "numeric" }).format(ymDate(ym));
const dayLabel = (s) => new Intl.DateTimeFormat("it-IT",
  { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(parseISO(s)).replace(".", "");
const dayShort = (s) => new Intl.DateTimeFormat("it-IT",
  { day: "numeric", month: "short" }).format(parseISO(s)).replace(".", "");
const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);
const monthsUntil = (d) => {
  const n = new Date(), t = parseISO(d);
  return (t.getFullYear() - n.getFullYear()) * 12 + (t.getMonth() - n.getMonth());
};
const ymDiff = (ym) => {
  const n = new Date();
  return (+ym.slice(0, 4) - n.getFullYear()) * 12 + (+ym.slice(5, 7) - 1 - n.getMonth());
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
const numOnly = (s) => {
  let v = String(s ?? "").replace(/\./g, ",").replace(/[^0-9,]/g, "");
  const i = v.indexOf(",");
  if (i >= 0) v = v.slice(0, i + 1) + v.slice(i + 1).replace(/,/g, "");
  if (v.startsWith(",")) v = "0" + v;
  const [a, b] = v.split(",");
  return b === undefined ? a : a + "," + b.slice(0, 2);
};
const parseAmt = (s) => {
  const v = parseFloat(String(s).replace(/\./g, "").replace(",", "."));
  return isNaN(v) ? 0 : v;
};
const fmtIn = (v) => (v == null || v === "" ? "" : String(v).replace(".", ","));
const nid = () => (typeof crypto !== "undefined" && crypto.randomUUID)
  ? crypto.randomUUID() : "id" + Date.now() + Math.random().toString(36).slice(2, 8);
const dlFile = (name, text, mime) => {
  const b = new Blob([text], { type: mime });
  const u = URL.createObjectURL(b);
  const a = document.createElement("a");
  a.href = u; a.download = name; a.click();
  URL.revokeObjectURL(u);
};
const csvNum = (v) => v.toFixed(2).replace(".", ",");
const csvEsc = (s) => '"' + String(s == null ? "" : s).replace(/"/g, '""') + '"';

/* ==================== CATALOGO ICONE E COLORI =========================== */
const ICONS = {
  basket:   { C: ShoppingBasket,  label: "Spesa",         color: "#5FA98C" },
  meal:     { C: UtensilsCrossed, label: "Ristoranti",    color: "#7CBBA0" },
  coffee:   { C: Coffee,          label: "Bar",           color: "#C2996B" },
  home:     { C: Home,            label: "Casa",          color: "#9A8FC4" },
  bolt:     { C: Zap,             label: "Utenze",        color: "#D6A25E" },
  car:      { C: Car,             label: "Auto",          color: "#6E9DC4" },
  fuel:     { C: Fuel,            label: "Carburante",    color: "#D79A5E" },
  bus:      { C: Bus,             label: "Trasporti",     color: "#7FAFCC" },
  bike:     { C: Bike,            label: "Bici",          color: "#8CC0A8" },
  heart:    { C: Heart,           label: "Salute",        color: "#D4849A" },
  sport:    { C: Dumbbell,        label: "Sport",         color: "#CC7C9B" },
  shirt:    { C: Shirt,           label: "Abbigliamento", color: "#C88BA4" },
  gift:     { C: Gift,            label: "Regali",        color: "#E098AC" },
  plane:    { C: Plane,           label: "Viaggi",        color: "#4FA69C" },
  hotel:    { C: Hotel,           label: "Alloggi",       color: "#62B4AA" },
  music:    { C: Music,           label: "Svago",         color: "#E0A874" },
  game:     { C: Gamepad2,        label: "Giochi",        color: "#B08FC8" },
  film:     { C: Film,            label: "Cinema",        color: "#8F86BC" },
  phone:    { C: Smartphone,      label: "Tecnologia",    color: "#8FA3B3" },
  wifi:     { C: Wifi,            label: "Abbonamenti",   color: "#A3B4C0" },
  study:    { C: GraduationCap,   label: "Studio",        color: "#6E9DC4" },
  work:     { C: Briefcase,       label: "Lavoro",        color: "#6C93B5" },
  pet:      { C: PawPrint,        label: "Animali",       color: "#C2A177" },
  baby:     { C: Baby,            label: "Famiglia",      color: "#E0A3B4" },
  wrench:   { C: Wrench,          label: "Manutenzione",  color: "#D79A5E" },
  tax:      { C: Landmark,        label: "Tasse",         color: "#C97268" },
  piggy:    { C: PiggyBank,       label: "Risparmio",     color: "#5FA98C" },
  umbrella: { C: Umbrella,        label: "Imprevisti",    color: "#8FA3B3" },
  star:     { C: Star,            label: "Traguardo",     color: "#E8A867" },
  wallet:   { C: Wallet,          label: "Generico",      color: "#93A7B5" },
  salary:   { C: Banknote,        label: "Entrate",       color: "#4FA69C" },
  invoice:  { C: Receipt,         label: "Fatture",       color: "#62B4AA" },
  gain:     { C: TrendingUp,      label: "Rendite",       color: "#7CBBA0" },
  cash:     { C: HandCoins,       label: "Contanti",      color: "#D79A5E" },
  company:  { C: Building2,       label: "Azienda",       color: "#6C93B5" },
};
const ICON_KEYS = Object.keys(ICONS);
const INC_ICONS = ["salary", "invoice", "cash", "gain", "company", "work", "gift"];
const IcoOf = ({ k, size = 15 }) => {
  const C = (ICONS[k] || ICONS.wallet).C;
  return <C size={size} strokeWidth={1.9} />;
};
const colOf = (o) => o?.color || (ICONS[o?.icon] || ICONS.wallet).color;
const PALETTE = ["#5FA98C", "#4FA69C", "#6E9DC4", "#9A8FC4", "#CC7C9B", "#D79A5E",
  "#E8A867", "#C97268", "#7CBBA0", "#93A7B5", "#C2996B", "#E0A3B4"];
const STAR_OK = "#E8A867", STAR_LATE = "#D97C71";

/* ==================== CONFIGURAZIONE DI PARTENZA ======================== */
const STORAGE_KEY = "sestante-v15";
const LEGACY_KEY = "sestante-v7";
const HORIZONS = [6, 12, 24];
const SUGGEST = [
  { icon: "basket", name: "Spesa alimentare", value: 300 },
  { icon: "home",   name: "Casa e affitto",   value: 600 },
  { icon: "bolt",   name: "Utenze",           value: 120 },
  { icon: "music",  name: "Svago e uscite",   value: 120 },
  { icon: "car",    name: "Auto",             value: 150 },
];
const SUGGEST_STARS = [
  { icon: "umbrella", name: "Fondo emergenze", value: 80, target: 3000, months: 24 },
  { icon: "plane",    name: "Viaggio",         value: 100, target: 1500, months: 12 },
];
const DEFAULT_CFG = {
  onboarded: false,
  horizon: 12,
  refill: { day: 1 },        /* 1-28, oppure 0 = ultimo giorno del mese */
  incomes: [],               /* entrate previste, con cadenza: si registrano da sole */
  funds: [],
  fixed: [],                 /* spese fisse: escono da un Fondo, da sole */
  accounts: [{ id: "a1", name: "Conto principale" }],
  backup: { last: null, since: null },
  collapsed: { funds: false, stars: false, invest: false, plan: true },   /* del dispositivo; plan: Piano del mese chiuso */
  ui: { chart: true, panes: { past: true, present: true, future: true }, picked: false, widths: null, histH: 1 },   /* plancia e grafici: del dispositivo */
  log: [],                   /* Storia: le modifiche al Piano */
  startMode: "prop",         /* primo riempimento di nuovi Fondi e Stelle */
  hints: true,               /* nuvolette i */
  hide: false,               /* cifre oscurate */
};
const START_LABEL = { full: "Intero", prop: "In proporzione", skip: "Intero, salta la prossima" };
const START_HINT = {
  full: "L'assegnazione intera adesso, poi le ricariche normali.",
  prop: "Adesso solo la parte di mese che manca alla prossima ricarica.",
  skip: "L'assegnazione intera adesso; la prossima ricarica salta se arriva entro 15 giorni.",
};

/* ==================== CADENZE ==========================================
   Una sola grammatica per Entrate e Spese fisse: un'unità (giorni,
   settimane, mesi), ogni quanto, oppure i mesi precisi spuntati. L'ancora
   è la prima data: da lì si conta. */
const recUnit = (r) => (r && r.unit) || "month";
const recEvery = (r) => (r && r.every ? Math.max(1, Math.round(r.every)) : 1);
const recMonths = (r) => (r && Array.isArray(r.months) && r.months.length
  ? [...r.months].sort((a, b) => a - b) : null);
const recStart = (r) => r.start || todayISO();
function recDateAt(r, i) {
  const st = recStart(r);
  const day = +st.slice(8, 10);
  const ms = recMonths(r);
  const dm = (y, mm) => `${y}-${p2(mm + 1)}-${p2(Math.min(day, daysInMonth(y, mm)))}`;
  if (ms) {
    const y0 = +st.slice(0, 4);
    return dm(y0 + Math.floor(i / ms.length), ms[i % ms.length] - 1);
  }
  const u = recUnit(r), ev = recEvery(r);
  if (u === "month") {
    const t = (+st.slice(5, 7) - 1) + i * ev;
    return dm(+st.slice(0, 4) + Math.floor(t / 12), ((t % 12) + 12) % 12);
  }
  const d = parseISO(st);
  d.setDate(d.getDate() + i * ev * (u === "week" ? 7 : 1));
  return iso(d);
}
function recDates(r, fromExclusive, toInclusive) {
  const out = [];
  const st = recStart(r);
  const lim = (r.until && r.until < toInclusive) ? r.until : toInclusive;
  if (!st || st > lim) return out;
  const volte = r.times > 0 ? r.times : Infinity;
  for (let i = 0; i < 4000; i++) {
    if (i >= volte) break;
    const k = recDateAt(r, i);
    if (k > lim) break;
    if (k >= st && k > fromExclusive) out.push(k);
    if (out.length > 900) break;
  }
  return out;
}
const recCadenza = (r) => {
  const ms = recMonths(r);
  if (ms) {
    if (ms.length === 12) return "ogni mese";
    const n = ms.map((m) => MESI[m - 1]);
    return "a " + (n.length === 1 ? n[0] : n.slice(0, -1).join(", ") + " e " + n[n.length - 1]);
  }
  const u = recUnit(r), ev = recEvery(r);
  const one = { day: "giorno", week: "settimana", month: "mese" }[u];
  const many = { day: "giorni", week: "settimane", month: "mesi" }[u];
  if (ev === 1) return u === "day" ? "ogni giorno" : "ogni " + one;
  if (u === "month" && ev % 12 === 0) return ev === 12 ? "ogni anno" : `ogni ${ev / 12} anni`;
  return `ogni ${ev} ${many}`;
};
const recSummary = (r) => {
  const st = recStart(r);
  let t = recCadenza(r);
  if (recMonths(r) || recUnit(r) === "month") t += `, il ${+st.slice(8, 10)}`;
  else t += `, dal ${dayShort(st)}`;
  if (r.until) t += ` fino al ${dayShort(r.until)}`;
  return t;
};
/* quante volte una cadenza cade dentro un mese (per la proiezione) */
const recCountIn = (r, ym) => {
  const y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1;
  const a = `${ym}-00`, b = `${ym}-${p2(daysInMonth(y, m))}`;
  return recDates(r, a, b).length;
};
/* le entrate hanno un inizio e a volte una fine, a mese */
const incomeOn = (l, ym) => l.active !== false && (!l.startYm || l.startYm <= ym) && (!l.endYm || l.endYm >= ym);
const incomeByAt = (cfg, ym) => {
  const m = ym || ymOf(todayISO());
  const o = {};
  (cfg.incomes || []).forEach((l) => {
    o[l.id] = incomeOn(l, m) ? r2((l.amount || 0) * recCountIn(l, m)) : 0;
  });
  return o;
};
const incomeOf = (cfg, ym) =>
  r2(Object.values(incomeByAt(cfg, ym)).reduce((s, v) => s + v, 0));
/* entrata "tipica" del mese: solo le mensili, senza picchi come tredicesime */
const monthlyIncome = (cfg) => r2((cfg.incomes || []).filter((l) => {
  const ms = recMonths(l);
  return incomeOn(l, ymOf(todayISO())) && (ms ? ms.length === 12
    : recUnit(l) === "month" && recEvery(l) === 1);
}).reduce((s, l) => s + (l.amount || 0), 0));

const backupDue = (b) => {
  if (!b) return false;
  if (b.last) return daysBetween(b.last, todayISO()) >= 90;
  return !!b.since && daysBetween(b.since, todayISO()) >= 30;
};

/* ==================== PIANO DI UN FONDO =================================
   Ogni Fondo o Stella puo' avere un suo calendario delle ricariche:
     plan: { from: "AAAA-MM" | null,          primo mese in cui riceve
             pauses: [{ from, to }],          mesi senza ricarica (to null: senza fine)
             over: { "AAAA-MM": importo } }   solo quel mese: 0 salta, altrimenti l'importo
   Una sola funzione, planAmount, dice quanto riceve in un mese: la usano le
   ricariche, le quote, le destinazioni e la previsione. L'eccezione di un
   mese vince sulla pausa e sull'inizio, perche' e' la scelta piu' precisa. */
const YM_RE = /^\d{4}-\d{2}$/;
const ymAdd = (ym, n) => { const t = +ym.slice(0, 4) * 12 + (+ym.slice(5, 7) - 1) + n; return `${Math.floor(t / 12)}-${p2((t % 12) + 1)}`; };
const ymGap = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7));
const aMese = (ym) => (/^[aeiou]/.test(ymDash(ym)) ? "ad " : "a ") + ymDash(ym);
const isComet = (f) => !!f && f.kind === "comet";
const isOut = (f) => !!f && f.out === true;
const incAuto = (l) => !l || l.auto !== false;
const fundPlan = (f) => {
  const p = (f && f.plan) || {};
  const from = YM_RE.test(p.from || "") ? p.from : (f && f.star && f.star.start ? ymOf(f.star.start) : null);
  const pauses = (Array.isArray(p.pauses) ? p.pauses : []).filter((x) => x && YM_RE.test(x.from || ""))
    .map((x) => ({ from: x.from, to: YM_RE.test(x.to || "") && x.to >= x.from ? x.to : null }))
    .sort((a, b) => a.from.localeCompare(b.from));
  const over = {};
  Object.entries(p.over && typeof p.over === "object" ? p.over : {}).forEach(([k, v]) => {
    if (YM_RE.test(k) && v != null && isFinite(+v) && +v >= 0) over[k] = r2(+v); });
  return { from, pauses, over };
};
/* stato del mese: k = "plain" | "before" (non ancora iniziato) | "pause" | "skip" | "over" */
function planState(f, ym) {
  const p = fundPlan(f);
  if (p.over[ym] != null) return p.over[ym] <= 0.005 ? { k: "skip", v: 0 } : { k: "over", v: p.over[ym] };
  if (p.from && ym < p.from) return { k: "before", v: 0, from: p.from };
  const pause = p.pauses.find((x) => x.from <= ym && (!x.to || x.to >= ym));
  if (pause) return { k: "pause", v: 0, pause };
  return { k: "plain" };
}
/* quanto riceve nel mese ym un Fondo che di norma riceverebbe base */
const planAmount = (f, ym, base) => { const s = planState(f, ym); return s.k === "plain" ? r2(base || 0) : s.v; };
/* la pausa attiva nel mese (oggi, se non si dice altro), oppure null */
const pauseNow = (f, ym) => { const s = planState(f, ym || ymOf(todayISO())); return s.k === "pause" ? s.pause : null; };
const pauseLabel = (f, ym) => { const p = pauseNow(f, ym); return !p ? "" : p.to ? "fino " + aMese(p.to) : "in pausa"; };
const starAfter = (f) => (f.star && f.star.after === "keep" ? "keep" : "stop");
const starStart = (f) => fundPlan(f).from;
const startMonths = (f) => { const s = starStart(f); return s ? Math.max(0, ymDiff(s)) : 0; };
/* modifiche al calendario: rendono il nuovo plan, senza toccare il Fondo.
   Le voci piu' vecchie di un anno si tolgono da sole. */
const planClean = (p) => {
  const lim = ymAdd(ymOf(todayISO()), -12);
  const over = {}; Object.keys(p.over).sort().forEach((k) => { if (k >= lim) over[k] = p.over[k]; });
  return { from: p.from || null, pauses: p.pauses.filter((x) => !x.to || x.to >= lim), over };
};
const planFrom = (f, ym) => planClean({ ...fundPlan(f), from: YM_RE.test(ym || "") ? ym : null });
const planAddPause = (f, from, to) => {
  const p = fundPlan(f);
  if (!YM_RE.test(from || "")) return planClean(p);
  let a = from, b = YM_RE.test(to || "") ? to : null;
  if (b && b < a) { const x = a; a = b; b = x; }
  /* una pausa che tocca o si sovrappone a un'altra diventa una sola */
  const rest = [];
  p.pauses.forEach((x) => {
    const touch = (!b || x.from <= ymAdd(b, 1)) && (!x.to || ymAdd(x.to, 1) >= a);
    if (!touch) { rest.push(x); return; }
    if (x.from < a) a = x.from;
    b = !b || !x.to ? null : (x.to > b ? x.to : b);
  });
  return planClean({ ...p, pauses: [...rest, { from: a, to: b }].sort((x, y) => x.from.localeCompare(y.from)) });
};
const planDelPause = (f, from) => { const p = fundPlan(f); return planClean({ ...p, pauses: p.pauses.filter((x) => x.from !== from) }); };
/* v null toglie l'eccezione, 0 salta il mese, altrimenti e' l'importo di quel mese */
const planSetOver = (f, ym, v) => {
  const p = fundPlan(f), over = { ...p.over };
  if (!YM_RE.test(ym || "")) return planClean(p);
  if (v == null || v === "" || !isFinite(+v) || +v < 0) delete over[ym]; else over[ym] = r2(+v);
  return planClean({ ...p, over });
};
const pauseText = (x) => (x.to ? `Pausa da ${ymDash(x.from)} ${aMese(x.to)}, riparte ${aMese(ymAdd(x.to, 1))}` : `Pausa da ${ymDash(x.from)}, senza una fine`);
/* "In programma": inizio, pause ed eccezioni attive o future, in ordine di
   mese. Quello che e' passato non compare piu'. */
function planAgenda(f, today) {
  const now = ymOf(today || todayISO()), p = fundPlan(f), out = [];
  if (p.from && p.from > now) out.push({ kind: "from", ym: p.from, from: p.from, to: null, active: true,
    text: `${f && f.rule && f.rule.kind === "percent" ? "Quota" : "Ricarica"} da ${ymDash(p.from)}` });
  p.pauses.forEach((x) => {
    if (x.to && x.to < now) return;
    const active = x.from <= now;
    out.push({ kind: "pause", ym: x.from, from: x.from, to: x.to, active,
      text: !active ? pauseText(x) : x.to ? `In pausa fino ${aMese(x.to)}, riparte ${aMese(ymAdd(x.to, 1))}` : "In pausa, senza una fine" });
  });
  Object.keys(p.over).forEach((ym) => {
    if (ym < now) return;
    const v = p.over[ym], skip = v <= 0.005;
    out.push({ kind: skip ? "skip" : "over", ym, from: ym, to: ym, amount: v, active: ym === now,
      text: skip ? `Salta ${ymDash(ym)}` : `${eur(v)} solo ${aMese(ym)}` });
  });
  return out.sort((a, b) => a.ym.localeCompare(b.ym) || a.kind.localeCompare(b.kind));
}
const planAgendaAll = (cfg, today) => (cfg.funds || []).filter((f) => f.state !== "closed")
  .map((f) => ({ f, items: planAgenda(f, today) })).filter((x) => x.items.length);

/* ============================ STORIA ====================================
   Registro delle modifiche al Piano: cfg.log, una riga per modifica
   { id, at, kind, ref, text }, le ultime 300. kind: "fund" (creato, chiuso,
   eliminato, rinominato, fuori conto), "amount" (assegnazione e traguardo),
   "plan" (inizio, pause, eccezioni), "income", "fixed", "refill", "worth",
   "note". ref e' il codice del Fondo (per le spese fisse quello del loro
   Fondo) o dell'entrata. Le righe nascono da sole dal confronto fra il
   Piano di prima e quello di dopo: logDiff. */
const LOG_MAX = 300;
const logLine = (kind, ref, text, at) => ({ id: nid(), at: at || new Date().toISOString(), kind, ref: ref || null, text });
const logAdd = (cfg, lines) => (lines && lines.length ? { ...cfg, log: [...(cfg.log || []), ...lines].slice(-LOG_MAX) } : cfg);
const logFor = (cfg, ref) => (cfg.log || []).filter((x) => !ref || x.ref === ref).slice().reverse();
const giornoRic = (d) => (d === 0 ? "ultimo giorno del mese" : "giorno " + d);
const ruleTxt = (f) => (isComet(f) ? "quota calcolata da sola" : f.rule && f.rule.kind === "percent" ? `${pctFmt(f.rule.value || 0)} delle entrate` : `${eur((f.rule && f.rule.value) || 0)} al mese`);
const cadKey = (r) => JSON.stringify([recUnit(r), recEvery(r), recMonths(r), r.start || null, r.until || null, r.times || null, r.startYm || null, r.endYm || null]);
const tipoDi = (f) => (isComet(f) ? "Cometa" : isOut(f) ? "Investimento" : f.star ? "Stella" : "Fondo");
function logDiff(a, b) {
  const out = [], add = (kind, ref, text) => out.push(logLine(kind, ref, text));
  const byId = (l) => new Map((l || []).map((x) => [x.id, x]));
  const fa = byId(a.funds), fb = byId(b.funds);
  (b.funds || []).forEach((f) => {
    const o = fa.get(f.id);
    const T = tipoDi(f), fem = T === "Stella" || T === "Cometa";
    if (!o) { add("fund", f.id, `${T} creat${fem ? "a" : "o"}: ${f.name}, ${f.star ? `traguardo ${eur(f.star.target || 0)}, ` : ""}${ruleTxt(f)}`); return; }
    if (o.name !== f.name) add("fund", f.id, `${o.name}: ora si chiama ${f.name}`);
    if ((o.state || "active") !== (f.state || "active")) add("fund", f.id, f.state === "closed" ? `${f.name}: chius${fem ? "a" : "o"}`
      : f.state === "paused" ? `${f.name}: ricarica fermata` : o.state === "closed" ? `${f.name}: riapert${fem ? "a" : "o"}` : `${f.name}: ricarica ripresa`);
    if (!isComet(f) && ((o.rule?.kind || "calendar") !== (f.rule?.kind || "calendar") || r2(o.rule?.value || 0) !== r2(f.rule?.value || 0)))
      add("amount", f.id, `${f.name}: da ${ruleTxt(o)} a ${ruleTxt(f)}`);
    if ((o.cap || "accumulate") !== (f.cap || "accumulate")) add("amount", f.id, `${f.name}: ${f.cap === "top" ? "la ricarica riporta all'importo" : "la ricarica si somma a quello che resta"}`);
    if (!o.star && f.star) add("amount", f.id, `${f.name}: ora ha un traguardo di ${eur(f.star.target || 0)}`);
    else if (o.star && !f.star) add("amount", f.id, `${f.name}: traguardo tolto`);
    else if (o.star && f.star) {
      if (r2(o.star.target || 0) !== r2(f.star.target || 0)) add("amount", f.id, `${f.name}: traguardo da ${eur(o.star.target || 0)} a ${eur(f.star.target || 0)}`);
      if ((o.star.date || "") !== (f.star.date || "") && f.star.date) add("amount", f.id, `${f.name}: data del traguardo ${o.star.date ? `da ${ymDash(ymOf(o.star.date))} ` : ""}${aMese(ymOf(f.star.date))}`);
      if (starAfter(o) !== starAfter(f)) add("amount", f.id, `${f.name}: al traguardo ${starAfter(f) === "keep" ? "continua a riempirsi" : "si ferma"}`);
    }
    if (isOut(o) !== isOut(f)) add("fund", f.id, `${f.name}: ${isOut(f) ? "ora è fuori conto" : "non è più fuori conto"}`);
    const wo = o.worth ? r2(o.worth.v) : null, wf = f.worth ? r2(f.worth.v) : null;
    if (wo !== wf) add("worth", f.id, wf == null ? `${f.name}: valore di oggi tolto` : `${f.name}: vale ${eur(wf)}`);
    const po = fundPlan(o), pf = fundPlan(f);
    if (po.from !== pf.from) add("plan", f.id, pf.from ? `${f.name}: ricarica da ${ymDash(pf.from)}` : `${f.name}: tolto il mese di inizio`);
    const key = (x) => x.from + "/" + (x.to || "");
    pf.pauses.filter((x) => !po.pauses.some((y) => key(y) === key(x))).forEach((x) => add("plan", f.id, `${f.name}: ${pauseText(x).replace(/^P/, "p")}`));
    po.pauses.filter((x) => !pf.pauses.some((y) => key(y) === key(x)) && !pf.pauses.some((y) => y.from <= x.from && (!y.to || (x.to && y.to >= x.to))))
      .forEach((x) => add("plan", f.id, `${f.name}: tolta la pausa da ${ymDash(x.from)}${x.to ? " " + aMese(x.to) : ""}`));
    const lim = ymOf(todayISO());
    Object.keys(pf.over).forEach((ym) => { if (po.over[ym] !== pf.over[ym]) add("plan", f.id, pf.over[ym] <= 0.005 ? `${f.name}: salta ${ymDash(ym)}` : `${f.name}: ${eur(pf.over[ym])} solo ${aMese(ym)}`); });
    Object.keys(po.over).forEach((ym) => { if (pf.over[ym] == null && ym >= lim) add("plan", f.id, `${f.name}: tolta l'eccezione di ${ymDash(ym)}`); });
  });
  (a.funds || []).forEach((o) => { if (!fb.has(o.id)) { const T = tipoDi(o); add("fund", o.id, `${T} eliminat${T === "Stella" || T === "Cometa" ? "a" : "o"}: ${o.name}`); } });
  const ia = byId(a.incomes), ib = byId(b.incomes);
  (b.incomes || []).forEach((l) => {
    const o = ia.get(l.id);
    if (!o) { add("income", l.id, `Entrata stimata aggiunta: ${l.name}, ${eur(l.amount || 0)}${incAuto(l) ? "" : ", la registro io"}`); return; }
    if (o.name !== l.name) add("income", l.id, `${o.name}: ora si chiama ${l.name}`);
    if (r2(o.amount || 0) !== r2(l.amount || 0)) add("income", l.id, `${l.name}: stima da ${eur(o.amount || 0)} a ${eur(l.amount || 0)}`);
    if ((o.active !== false) !== (l.active !== false)) add("income", l.id, `${l.name}: ${l.active === false ? "fermata" : "riattivata"}`);
    if (incAuto(o) !== incAuto(l)) add("income", l.id, `${l.name}: ${incAuto(l) ? "ora si registra da sola" : "ora la registro io"}`);
    if (cadKey(o) !== cadKey(l)) add("income", l.id, `${l.name}: ${recSummary(l)}`);
    if (JSON.stringify(o.dest || []) !== JSON.stringify(l.dest || [])) add("income", l.id, `${l.name}: destinazione cambiata`);
  });
  (a.incomes || []).forEach((o) => { if (!ib.has(o.id)) add("income", o.id, `Entrata stimata eliminata: ${o.name}`); });
  const xa = byId(a.fixed), xb = byId(b.fixed);
  const inComet = (cfg, r) => isComet((cfg.funds || []).find((f) => f.id === r.fundId));
  (b.fixed || []).forEach((r) => {
    const o = xa.get(r.id), ref = r.fundId || r.id, com = inComet(b, r);
    if (!o) { add("fixed", ref, `${com ? "Ricorrenza" : "Spesa fissa"} aggiunta: ${r.name}, ${eur(r.amount || 0)} ${recCadenza(r)}`); return; }
    if (o.name !== r.name) add("fixed", ref, `${o.name}: ora si chiama ${r.name}`);
    if (r2(o.amount || 0) !== r2(r.amount || 0)) add("fixed", ref, `${r.name}: da ${eur(o.amount || 0)} a ${eur(r.amount || 0)}`);
    if ((o.active !== false) !== (r.active !== false)) add("fixed", ref, `${r.name}: ${r.active === false ? "fermata" : "riattivata"}`);
    if ((o.auto !== false) !== (r.auto !== false)) add("fixed", ref, `${r.name}: ${r.auto === false ? "ora la spendo a mano" : "ora esce da sola"}`);
    if (cadKey(o) !== cadKey(r)) add("fixed", ref, `${r.name}: ${recSummary(r)}`);
    if ((o.fundId || null) !== (r.fundId || null) && r.fundId) add("fixed", ref, `${r.name}: ora esce da ${(b.funds || []).find((f) => f.id === r.fundId)?.name || "un altro Fondo"}`);
  });
  (a.fixed || []).forEach((o) => { if (!xb.has(o.id)) add("fixed", o.fundId || o.id, `${inComet(a, o) ? "Ricorrenza" : "Spesa fissa"} eliminata: ${o.name}`); });
  const da = a.refill ? a.refill.day : 1, db = b.refill ? b.refill.day : 1;
  if (da !== db) add("refill", null, `Giorno di ricarica: da ${giornoRic(da)} a ${giornoRic(db)}`);
  return out;
}
/* il Piano di dopo, con in piu' le righe di Storia di cio' che e' cambiato */
const withLog = (a, b) => logAdd(b, logDiff(a, b));

/* ============================ PERSISTENZA ================================ */
const archivio = {
  read: (k) => { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
  write: (k, v) => { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } },
};
async function loadState() {
  try {
    const raw = archivio.read(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    const old = archivio.read(LEGACY_KEY);
    if (old) return migrate(JSON.parse(old));
  } catch (e) { /* prima apertura */ }
  return null;
}
async function saveState(state) { return archivio.write(STORAGE_KEY, JSON.stringify(state)); }

/* ============================ SICUREZZA =================================
   Con la Sicurezza attiva i dati sul dispositivo sono cifrati (AES-GCM).
   Una chiave dei dati, casuale, e' custodita in due modi: cifrata con una
   chiave ricavata dal PIN o dalla password (PBKDF2, 310.000 passaggi) e,
   se attiva, con una chiave che il telefono rilascia solo dopo impronta o
   volto (passkey con estensione PRF). Il PIN resta sempre la via di
   riserva. Cambiare il PIN non tocca la chiave dei dati. Se si dimentica il
   PIN i dati non si recuperano: per questo serve un backup.
   In archivio: { lock: { v, kind: "pin" | "pwd", after, pin, bio }, box }. */
const SEC_ITER = 310000;
const LOCK_AFTER = [[0, "Subito"], [60, "1 minuto"], [300, "5 minuti"]];
const randBytes = (n) => crypto.getRandomValues(new Uint8Array(n));
const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const cifra = {
  kek: async (secret, salt, iter) => crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" },
    await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveKey"]),
    { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]),
  key: (raw) => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]),
  seal: async (key, bytes) => { const iv = randBytes(12); return { iv: b64(iv), ct: b64(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes))) }; },
  open: async (key, box) => new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(box.iv) }, key, unb64(box.ct))),
  /* la chiave dei dati custodita dal PIN o dalla password */
  wrapPin: async (raw, secret) => { const salt = randBytes(16); return { salt: b64(salt), iter: SEC_ITER, box: await cifra.seal(await cifra.kek(secret, salt, SEC_ITER), raw) }; },
  unwrapPin: async (w, secret) => cifra.open(await cifra.kek(secret, unb64(w.salt), w.iter), w.box),
  sealState: async (raw, state) => cifra.seal(await cifra.key(raw), new TextEncoder().encode(JSON.stringify(state))),
  openState: async (raw, box) => JSON.parse(new TextDecoder().decode(await cifra.open(await cifra.key(raw), box))),
  /* impronta o volto: una passkey del telefono che, con PRF, restituisce
     sempre la stessa chiave segreta, solo dopo la verifica */
  bioAvailable: async () => {
    try { return !!(window.isSecureContext && window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { return false; }
  },
  bioGet: async (cred, salt) => {
    const a = await navigator.credentials.get({ publicKey: { challenge: randBytes(32), allowCredentials: [{ type: "public-key", id: cred }],
      userVerification: "required", timeout: 60000, extensions: { prf: { eval: { first: salt } } } } });
    const r = a && a.getClientExtensionResults ? a.getClientExtensionResults().prf : null;
    if (!r || !r.results || !r.results.first) throw new Error("noprf");
    return new Uint8Array(r.results.first);
  },
  bioCreate: async () => {
    const salt = randBytes(32);
    const cred = await navigator.credentials.create({ publicKey: {
      rp: { name: "sestante" }, user: { id: randBytes(16), name: "sestante", displayName: "sestante" }, challenge: randBytes(32),
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "preferred" },
      timeout: 60000, extensions: { prf: { eval: { first: salt } } } } });
    const ext = cred && cred.getClientExtensionResults ? cred.getClientExtensionResults() : {};
    if (!ext.prf || ext.prf.enabled === false) throw new Error("noprf");
    const id = new Uint8Array(cred.rawId);
    const first = ext.prf.results && ext.prf.results.first;
    return { cred: b64(id), salt: b64(salt), out: first ? new Uint8Array(first) : await cifra.bioGet(id, salt) };
  },
};

/* ========================= SINCRONIZZAZIONE =============================
   Ogni movimento, Fondo, Entrata, Spesa fissa e conto ha la data della sua
   ultima modifica (sync.upd, per codice); quello che si elimina lascia un
   segno (sync.gone), cosi' l'eliminazione arriva anche agli altri
   dispositivi. Le impostazioni comuni hanno una data sola (sync.cfgAt).
   Le date si scrivono da sole a ogni salvataggio, confrontando con lo stato
   di prima: nessuna azione deve ricordarsene. Unire due copie: per ogni
   codice vince la modifica piu' recente, e un segno di eliminazione piu'
   recente della modifica la toglie. Occhio, spiegazioni, sezioni chiuse e
   promemoria del backup restano del dispositivo. */
const SYNC_LISTS = [["f", "funds"], ["i", "incomes"], ["x", "fixed"], ["a", "accounts"], ["l", "log"]];
const SYNC_LOCAL = ["hide", "hints", "collapsed", "backup", "ui"];
const syncEmpty = () => ({ upd: {}, gone: {}, cfgAt: 0 });
const cfgShared = (cfg) => { const o = {}; Object.keys(cfg).sort().forEach((k) => {
  if (SYNC_LOCAL.includes(k) || SYNC_LISTS.some(([, l]) => l === k)) return; o[k] = cfg[k]; }); return o; };
function syncSnap(cfg, txs) {
  const m = new Map();
  txs.forEach((t) => m.set("t:" + t.id, JSON.stringify(t)));
  SYNC_LISTS.forEach(([p, l]) => (cfg[l] || []).forEach((x) => m.set(p + ":" + x.id, JSON.stringify(x))));
  m.set("cfg", JSON.stringify(cfgShared(cfg)));
  return m;
}
/* segna le date di quello che e' cambiato fra due istantanee */
function syncStamp(meta, prev, next, now) {
  const s = { upd: { ...meta.upd }, gone: { ...meta.gone }, cfgAt: meta.cfgAt || 0 };
  next.forEach((v, k) => { if (prev.get(k) === v) return; if (k === "cfg") s.cfgAt = now; else s.upd[k] = now; });
  prev.forEach((_, k) => { if (k !== "cfg" && !next.has(k)) { s.gone[k] = now; delete s.upd[k]; } });
  return s;
}
function mergeSync(L, R) {
  const lm = L.sync || syncEmpty(), rm = R.sync || syncEmpty();
  const gone = { ...lm.gone };
  Object.entries(rm.gone || {}).forEach(([k, v]) => { gone[k] = Math.max(gone[k] || 0, v); });
  const upd = {};
  const pick = (p, la, ra) => {
    const out = [], seen = new Set();
    const rById = new Map((ra || []).map((x) => [x.id, x]));
    const take = (id, a, b) => {
      const k = p + ":" + id, ta = lm.upd[k] || 0, tb = rm.upd[k] || 0;
      const w = !b ? a : !a ? b : tb > ta ? b : a, tw = w === a ? ta : tb;
      if (gone[k] != null && gone[k] >= tw) return;
      upd[k] = tw; out.push(w);
    };
    (la || []).forEach((x) => { seen.add(x.id); take(x.id, x, rById.get(x.id)); });
    (ra || []).forEach((x) => { if (!seen.has(x.id)) take(x.id, null, x); });
    return out;
  };
  const txs = pick("t", L.txs, R.txs);
  const remoteWins = (rm.cfgAt || 0) > (lm.cfgAt || 0);
  const cfg = { ...(remoteWins ? { ...L.cfg, ...cfgShared(R.cfg) } : L.cfg) };
  SYNC_LISTS.forEach(([p, l]) => { cfg[l] = pick(p, L.cfg[l], R.cfg[l]); });
  /* la Storia resta in ordine di tempo e non supera il tetto */
  cfg.log = cfg.log.map((x, i) => [x, i]).sort((a, b) => String(a[0].at || "").localeCompare(String(b[0].at || "")) || a[1] - b[1]).map((x) => x[0]).slice(-LOG_MAX);
  const mx = (a, b) => (!a ? b || null : !b ? a : a > b ? a : b);
  return { cfg, txs, lastPoint: mx(L.lastPoint, R.lastPoint), lastRefill: mx(L.lastRefill, R.lastRefill),
    sync: { upd, gone, cfgAt: Math.max(lm.cfgAt || 0, rm.cfgAt || 0) } };
}

/* Dropbox: ogni utente collega il proprio account; l'app scrive solo nella
   sua cartella (App/sestante), che Dropbox crea da solo. Accesso senza
   server (OAuth con PKCE): la chiave dell'app e' pubblica. Serve la pagina
   aperta dal suo indirizzo https (o da localhost, per le prove). */
const DROPBOX_APP_KEY = "fr0x8b8ed2ikizd";
const DBX_FILE = "/sestante-sync.json";
const DBX_CONF = "sestante-dbx";
const DBX_PKCE = "sestante-pkce";
const DEV_KEY = "sestante-dispositivo";
const b64url = (u8) => b64(u8).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deviceId = () => { let d = archivio.read(DEV_KEY); if (!d) { d = nid(); archivio.write(DEV_KEY, d); } return d; };
const dbx = {
  ready: () => !!DROPBOX_APP_KEY && /^(https:|http:\/\/localhost)/.test(window.location.origin) && !!(window.crypto && crypto.subtle),
  conf: () => { try { return JSON.parse(archivio.read(DBX_CONF) || "null"); } catch (e) { return null; } },
  set: (c) => archivio.write(DBX_CONF, JSON.stringify(c)),
  clear: () => { try { window.localStorage.removeItem(DBX_CONF); } catch (e) { /* niente */ } },
  redirect: () => window.location.origin + window.location.pathname,
  /* tipo: "rete" (si riprova da soli), "scaduto" (serve ricollegare), "altro" */
  fault: (msg, tipo) => Object.assign(new Error(msg), { tipo: tipo || "altro" }),
  send: async (url, opt) => {
    try { return await fetch(url, { method: "POST", cache: "no-store", ...opt }); } catch (e) { throw dbx.fault("senza rete", "rete"); }
  },
  login: async () => {
    const verifier = b64url(randBytes(48)), st = b64url(randBytes(18));
    const challenge = b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
    /* in localStorage: su iPhone il ritorno puo' arrivare in una scheda nuova */
    archivio.write(DBX_PKCE, JSON.stringify({ v: verifier, st }));
    window.location.href = "https://www.dropbox.com/oauth2/authorize?" + new URLSearchParams({ client_id: DROPBOX_APP_KEY, response_type: "code",
      code_challenge: challenge, code_challenge_method: "S256", redirect_uri: dbx.redirect(), token_access_type: "offline", state: st });
  },
  /* al ritorno da Dropbox: null se nell'indirizzo non c'e' nulla, altrimenti { code, v } oppure { msg } */
  comeBack: () => {
    const q = new URLSearchParams(window.location.search); let saved = null;
    if (!q.has("state") || !(q.has("code") || q.has("error"))) return null;
    try { saved = JSON.parse(archivio.read(DBX_PKCE) || "null"); window.localStorage.removeItem(DBX_PKCE); } catch (e) { /* niente */ }
    window.history.replaceState(null, "", dbx.redirect());
    if (!saved || saved.st !== q.get("state")) return { msg: "Collegamento a Dropbox non completato: riprova" };
    return q.has("code") ? { code: q.get("code"), v: saved.v } : { msg: "Collegamento a Dropbox annullato" };
  },
  tokenCall: async (body) => {
    const r = await dbx.send("https://api.dropboxapi.com/oauth2/token", { body: new URLSearchParams({ client_id: DROPBOX_APP_KEY, ...body }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw j.error === "invalid_grant" ? dbx.fault("il collegamento non vale più, ricollega Dropbox", "scaduto") : dbx.fault("Dropbox non ha dato l'accesso");
    return j;
  },
  finish: async (back) => {
    const j = await dbx.tokenCall({ code: back.code, grant_type: "authorization_code", code_verifier: back.v, redirect_uri: dbx.redirect() });
    dbx.set({ refresh: j.refresh_token, access: j.access_token, exp: Date.now() + ((j.expires_in || 14400) - 60) * 1000, at: null });
  },
  token: async (force) => {
    const c = dbx.conf();
    if (!c || !c.refresh) throw dbx.fault("Dropbox non è collegato", "scaduto");
    if (!force && c.access && c.exp > Date.now()) return c.access;
    const j = await dbx.tokenCall({ grant_type: "refresh_token", refresh_token: c.refresh }), now = dbx.conf();
    if (!now || now.refresh !== c.refresh) throw dbx.fault("Dropbox non è collegato", "scaduto");
    dbx.set({ ...now, access: j.access_token, exp: Date.now() + ((j.expires_in || 14400) - 60) * 1000 });
    return j.access_token;
  },
  /* chiamata a un file: rinnova il permesso una volta se Dropbox lo rifiuta.
     Restituisce { r } con la risposta, oppure { missing } o { conflict } */
  file: async (what, arg, body) => {
    for (let turn = 0; ; turn++) {
      const headers = { Authorization: "Bearer " + await dbx.token(turn > 0), "Dropbox-API-Arg": JSON.stringify(arg) };
      if (body !== undefined) headers["Content-Type"] = "application/octet-stream";
      const r = await dbx.send("https://content.dropboxapi.com/2/files/" + what, { headers, body });
      if (r.ok) return { r };
      const t = await r.text().catch(() => "");
      if (/missing_scope/.test(t)) throw dbx.fault("mancano i permessi sui file di Dropbox");
      if (r.status === 401 && turn === 0) continue;
      if (r.status === 401) throw dbx.fault("il collegamento non vale più, ricollega Dropbox", "scaduto");
      if (/not_found/.test(t)) return { missing: true };
      if (/insufficient_space/.test(t)) throw dbx.fault("lo spazio su Dropbox è finito");
      if (/conflict/.test(t)) return { conflict: true };
      throw dbx.fault(r.status === 429 || r.status >= 500 ? "Dropbox non risponde, riprova fra poco" : "Dropbox ha rifiutato la richiesta");
    }
  },
  download: async () => {
    const f = await dbx.file("download", { path: DBX_FILE });
    if (!f.r) return null;
    const rev = JSON.parse(f.r.headers.get("Dropbox-API-Result") || "{}").rev || null; let data;
    try { data = await f.r.json(); } catch (e) { data = null; }
    if (!data || !data.state || !data.state.cfg || !Array.isArray(data.state.txs)) throw dbx.fault("il file su Dropbox non si legge, non l'ho toccato");
    return { data, rev };
  },
  /* null: intanto ha scritto un altro dispositivo */
  upload: async (data, rev) => {
    const f = await dbx.file("upload", { path: DBX_FILE, mode: rev ? { ".tag": "update", update: rev } : { ".tag": "add" }, autorename: false, mute: true, strict_conflict: true }, JSON.stringify(data));
    return f.r ? (await f.r.json()).rev || "ok" : null;
  },
  /* toglie il collegamento da qui, poi chiede a Dropbox di annullarlo */
  leave: () => {
    const c = dbx.conf(); dbx.clear();
    if (c && c.access) dbx.send("https://api.dropboxapi.com/2/auth/token/revoke", { headers: { Authorization: "Bearer " + c.access } }).catch(() => {});
  },
};

/* Icona di stato della sincronizzazione: due frecce in cerchio e un bollo
   con il segno dello stato, mai solo il colore. */
const SYNC_MARKS = { spenta: "M18.5 16.3v4.4M16.3 18.5h4.4", giro: "M16.4 18.5v.01M18.5 18.5v.01M20.6 18.5v.01", ok: "M16.4 18.7l1.5 1.5l2.7-3.2", attesa: "", rete: "M16.4 18.5h4.2", errore: "M18.5 15.9v3M18.5 21v.01" };
const SyncIcon = ({ stato }) => (
  <svg className={"ciclo c-" + stato} viewBox="0 0 24 24" aria-hidden>
    <path className="giro" d="M4.5 9.3A8 8 0 0 1 18.9 8M19 3.8V8h-4.2M19.5 14.7A8 8 0 0 1 5.1 16M5 20.2V16h4.2" />
    <circle cx={18.5} cy={18.5} r={stato === "attesa" ? 3.6 : 5.2} />
    <path className="segno" d={SYNC_MARKS[stato]} />
  </svg>
);
const syncWhen = (at, d = new Date(at)) => dayShort(iso(d)) + " alle " + p2(d.getHours()) + ":" + p2(d.getMinutes());
/* [stato dell'icona, frase] da cio' che e' salvato del collegamento e dal giro in corso */
const syncStatus = (c, run) => {
  if (!c || !c.refresh) return c && c.err ? ["errore", c.err] : ["spenta", "Dropbox non è collegato"];
  if (run === "giro") return ["giro", "allineamento in corso"];
  if (c.ask) return ["attesa", "da decidere come unire i dati"];
  if (run === "rete") return ["rete", "senza rete, si allinea quando torna"];
  if (c.err) return ["errore", c.err];
  if (run === "attesa" || !c.at) return ["attesa", "modifiche in partenza fra poco"];
  return ["ok", "allineato " + syncWhen(c.at)];
};

/* Un archivio della v14 si apre: le etichette diventano Entrate mensili,
   le ricorrenti in uscita diventano Spese fisse, le ricorrenti in entrata
   non mensili diventano Entrate con i loro mesi. */
function migrate(s) {
  if (!s || !s.cfg) return null;
  const c = s.cfg;
  if (Array.isArray(c.incomes)) return s;
  const day = c.refill && c.refill.day > 0 ? c.refill.day : 1;
  const today = todayISO();
  const incomes = (c.labels || []).map((l) => ({
    id: l.id, name: l.name, icon: l.icon || "salary", color: l.color || ICONS.salary.color,
    amount: r2((c.incomeBy || {})[l.id] || 0), unit: "month", every: 1, months: null,
    start: today.slice(0, 8) + p2(day), startYm: l.start || null, endYm: l.end || null,
    lastApplied: today, active: true,
  }));
  const fixed = [];
  (c.recurrences || []).forEach((r) => {
    const base = { id: r.id, name: r.name, amount: r.amount, unit: r.unit || "month",
      every: r.every || 1, months: r.months || null, start: r.start || r.createdAt || today,
      until: r.until || null, times: r.times || null, active: r.active !== false,
      lastApplied: r.lastApplied || today };
    if (r.kind === "out") fixed.push({ ...base, fundId: r.fundId });
    else {
      const ms = recMonths(r);
      const mensile = ms ? ms.length === 12 : (recUnit(r) === "month" && recEvery(r) === 1);
      const ex = incomes.find((l) => l.id === r.labelId);
      if (mensile && ex) { ex.start = base.start; ex.lastApplied = base.lastApplied; }
      else incomes.push({ ...base, icon: "salary", color: ICONS.salary.color, startYm: null, endYm: null });
    }
  });
  return { ...s, cfg: { ...DEFAULT_CFG, ...c, incomes, fixed, refill: { day: c.refill?.day ?? 1 },
    backup: { last: c.backup?.last || null, since: c.backup?.since || s.lastPoint || today } } };
}

/* Uno stato letto dal dispositivo o da un file diventa sempre uguale:
   valori mancanti riempiti, campi sbagliati riportati al sicuro. */
/* Un Fondo scritto da una versione precedente: l'inizio di una Stella
   (star.start, una data) diventa plan.from (un mese); un plan gia' presente
   si rimette in forma. Chi non ha niente di nuovo resta com'e'. */
function normFund(f) {
  const old = f.star && f.star.start;
  if (!old && !f.plan && !(isComet(f) && f.star)) return f;
  const g = { ...f };
  if (old || f.plan) g.plan = fundPlan(f);
  if (old) g.star = { ...f.star, start: null };
  if (isComet(f)) g.star = null;
  return g;
}
const UI_H = [0, 1, 2];
const normUi = (u) => {
  const d = DEFAULT_CFG.ui, x = u && typeof u === "object" ? u : {};
  const panes = { ...d.panes, ...(x.panes && typeof x.panes === "object" ? x.panes : {}) };
  ["past", "present", "future"].forEach((k) => { panes[k] = panes[k] !== false; });
  if (!panes.past && !panes.present && !panes.future) panes.present = true;
  return { ...d, ...x, chart: x.chart !== false, picked: x.picked === true, panes,
    widths: Array.isArray(x.widths) && x.widths.length === 3 && x.widths.every((w) => isFinite(+w) && +w > 0) ? x.widths.map((w) => +w) : null,
    histH: UI_H.includes(x.histH) ? x.histH : d.histH };
};
function normState(s) {
  const c = s.cfg || {};
  return {
    cfg: { ...DEFAULT_CFG, ...c,
      horizon: HORIZONS.includes(c.horizon) ? c.horizon : 12,
      refill: { day: clamp(Math.round(c.refill?.day ?? 1), 0, 28) },
      funds: (Array.isArray(c.funds) ? c.funds : []).filter(Boolean).map(normFund),
      incomes: Array.isArray(c.incomes) ? c.incomes : [],
      fixed: Array.isArray(c.fixed) ? c.fixed : [],
      accounts: Array.isArray(c.accounts) && c.accounts.length ? c.accounts : DEFAULT_CFG.accounts,
      backup: { ...DEFAULT_CFG.backup, ...(c.backup || {}), since: c.backup?.since || s.lastPoint || todayISO() },
      collapsed: { ...DEFAULT_CFG.collapsed, ...(c.collapsed || {}) },
      ui: normUi(c.ui),
      log: (Array.isArray(c.log) ? c.log : []).filter((x) => x && x.id && x.text).slice(-LOG_MAX) },
    txs: (Array.isArray(s.txs) ? s.txs : []).filter((t) => t && t.date && t.kind).map((t) => ({ ...t, id: t.id || nid(), amount: r2(+t.amount || 0) })),
    lastPoint: s.lastPoint || null,
    lastRefill: s.lastRefill || null,
  };
}
/* Legge un file: un backup di sestante (anche della v14) o un file
   preparato da un'IA con le istruzioni di conversione, che ha la stessa forma. */
function readBackupFile(file) {
  return new Promise((ok, ko) => {
    const rd = new FileReader();
    rd.onload = () => {
      let d;
      try { d = JSON.parse(rd.result); } catch (e) { ko("Non è un file JSON: importazione annullata"); return; }
      if (!d || !d.cfg || !Array.isArray(d.txs) || !Array.isArray(d.cfg.funds)) { ko("Non è un file di sestante: importazione annullata"); return; }
      d = Array.isArray(d.cfg.incomes) ? d : migrate(d);
      ok(d);
    };
    rd.onerror = () => ko("File illeggibile: importazione annullata");
    rd.readAsText(file);
  });
}
/* Cosa contiene un file, per la lista di spunte. Il backup e' totale:
   Piano, Fondi e Stelle, movimenti, conti e impostazioni. */
const PREF_KEYS = ["hide", "hints", "startMode"];
const IMPORT_KEYS = ["txs", "plan", "funds", "accounts", "prefs"];
const fileInfo = (d) => {
  const c = d.cfg || {}, funds = (c.funds || []).filter(Boolean), fx = (c.fixed || []).filter(Boolean);
  const date = d.txs.filter((t) => t && t.kind !== "adj").map((t) => t.date).filter(Boolean).sort();
  /* come nelle schermate: la Cometa sta fra le Stelle, i fuori conto sono Investimenti; le voci della Cometa sono ricorrenze */
  const comete = new Set(funds.filter(isComet).map((f) => f.id)), ric = fx.filter((r) => comete.has(r.fundId)).length;
  return { movimenti: d.txs.length, punti: d.txs.filter((t) => t && t.kind === "adj").length,
    fondi: funds.filter((f) => !f.star && !isComet(f) && !isOut(f)).length, stelle: funds.filter((f) => (f.star || isComet(f)) && !isOut(f)).length,
    investimenti: funds.filter(isOut).length,
    assegnati: funds.filter((f) => (f.rule?.value || 0) > 0).length,
    entrate: (c.incomes || []).length, fisse: fx.length - ric, ricorrenze: ric, conti: (c.accounts || []).filter((a) => a && a.name).length,
    giorno: c.refill ? c.refill.day : null, prefs: PREF_KEYS.filter((k) => c[k] != null).length,
    dal: date[0] || null, al: date[date.length - 1] || null };
};
const importAvail = (i) => ({ txs: i.movimenti - i.punti > 0, plan: i.entrate + i.fisse + (i.ricorrenze || 0) + i.assegnati > 0 || i.giorno != null,
  funds: i.fondi + i.stelle + (i.investimenti || 0) > 0, accounts: i.conti > 0, prefs: i.prefs > 0 });
/* Importare: una scelta unica per tutto il file e le spunte che dicono
   cosa entra.
     replace  le voci spuntate del file prendono il posto di quelle dell'app;
     add      entra solo quello che manca: niente di quello che c'e' cambia
              (giorno di ricarica e impostazioni restano quelli dell'app).
   Spunte: txs movimenti, plan entrate stimate, assegnazioni, spese fisse e
   giorno di ricarica, funds Fondi e Stelle, accounts conti del Punto, prefs
   occhio, spiegazioni e primo riempimento. La Riserva non ha una spunta:
   viene dai movimenti, e gli scarti del Punto del file non entrano.
   Con funds entrano anche Cometa e Investimenti (kind, out, worth); il
   calendario dei Fondi (plan) segue la spunta plan; le voci della Cometa
   sono spese fisse e seguono plan; la Storia (log) del file entra solo
   con Sostituisci quando plan e funds sono spuntati insieme.
   Fondi, Entrate e Spese fisse si riconoscono dal codice o dal nome. Un
   movimento gia' presente (stesso codice, oppure stessi giorno, tipo,
   importo e voce) non si raddoppia. Un Fondo che serve ai movimenti e non
   c'e' nasce senza assegnazione. Con Sostituisci, un Fondo dell'app che il
   file non conosce si chiude se ha storico, altrimenti sparisce. Alla fine
   si rifa' il Punto. */
const norm = (x) => String(x || "").trim().toLowerCase();
const RES_KEY = "_res";   /* voce delle spese uscite direttamente dalla Riserva */
const matchBy = (list, x) => list.find((y) => y.id === x.id)
  || list.find((y) => y.state !== "closed" && norm(y.name) === norm(x.name)) || list.find((y) => norm(y.name) === norm(x.name));
function importPlan(app, d, sel, mode) {
  const today = todayISO(), rep = mode === "replace";
  const A = app.cfg, c = d.cfg || {};
  const fFunds = c.funds || [], fInc = c.incomes || [], fFix = c.fixed || [];
  const fundMap = {}, incMap = {}, fixMap = {};
  /* la Cometa e' una sola: quella del file e' quella dell'app, comunque si chiami; per nome si riconoscono solo voci dello stesso tipo */
  const cometA = cometOf(A);
  fFunds.forEach((f) => {
    const m = A.funds.find((y) => y.id === f.id) || (isComet(f) ? cometA : matchBy(A.funds.filter((y) => !isComet(y)), f));
    if (m) fundMap[f.id] = m.id; });
  fInc.forEach((l) => { const m = matchBy(A.incomes, l); if (m) incMap[l.id] = m.id; });
  fFix.forEach((r) => { const m = matchBy(A.fixed, r); if (m) fixMap[r.id] = m.id; });
  const fid = (id) => fundMap[id] || id;
  /* le regole che entrano partono da oggi; con Sostituisci e i movimenti
     tengono la loro data, cosi' recuperano il tempo dopo il backup */
  const keepLast = rep && sel.txs;
  const fresh = (r) => ({ ...r, active: r.active !== false, lastApplied: keepLast && r.lastApplied ? r.lastApplied : today,
    ...(Array.isArray(r.dest) ? { dest: r.dest.map((d) => ({ ...d, fundId: fid(d.fundId) })) } : {}) });
  const noRule = { kind: "calendar", value: 0 };
  const planOf = (f) => ({ rule: sel.plan && f.rule ? f.rule : noRule, cap: f.cap || "accumulate" });
  /* il calendario del Fondo (inizio, pause, mesi diversi) fa parte del Piano: entra con la sua spunta, altrimenti resta quello dell'app (g) */
  const cal = (x, f, g) => {
    const o = { ...x };
    if (sel.plan) { if (f && (f.plan || (f.star && f.star.start))) o.plan = fundPlan(f); else delete o.plan; }
    else if (g && g.plan) o.plan = g.plan; else delete o.plan;
    if (o.star && o.star.start) o.star = { ...o.star, start: null };
    return o;
  };
  const born = (f) => cal({ ...f, ...planOf(f), state: f.state || "active", skipRefill: null }, f, null);
  const created = [];
  /* Fondi e Stelle */
  let funds = A.funds;
  const gone = rep && sel.funds ? A.funds.filter((g) => !fFunds.some((f) => fundMap[f.id] === g.id)) : [];
  if (sel.funds && rep) {
    funds = fFunds.map((f) => {
      const g = A.funds.find((x) => x.id === fundMap[f.id]);
      if (!g) created.push(f.name);
      return cal({ ...f, id: fid(f.id), ...(g && !sel.plan ? { rule: g.rule, cap: g.cap } : planOf(f)), state: f.state || "active", skipRefill: null }, f, g);
    }).concat(gone.map((g) => ({ ...g, state: "closed" })));
  } else if (sel.funds) {
    funds = [...A.funds, ...fFunds.filter((f) => !fundMap[f.id] && f.state !== "closed").map((f) => { created.push(f.name); return born(f); })];
  }
  /* Piano */
  let incomes = A.incomes, fixed = A.fixed, refill = A.refill;
  if (sel.plan && rep) {
    incomes = fInc.map((l) => fresh({ ...l, id: incMap[l.id] || l.id }));
    fixed = fFix.map((r) => fresh({ ...r, id: fixMap[r.id] || r.id, fundId: fid(r.fundId) }));
    if (c.refill) refill = { day: clamp(Math.round(c.refill.day ?? 1), 0, 28) };
    /* il Piano e' quello del file: un Fondo che il file non conosce resta senza assegnazione */
    funds = funds.map((f) => { const s = fFunds.find((x) => fid(x.id) === f.id); return s ? cal({ ...f, rule: s.rule || noRule, cap: s.cap || f.cap }, s, f) : { ...f, rule: noRule }; });
  } else if (sel.plan) {
    incomes = [...A.incomes, ...fInc.filter((l) => !incMap[l.id]).map(fresh)];
    fixed = [...A.fixed, ...fFix.filter((r) => !fixMap[r.id]).map((r) => fresh({ ...r, fundId: fid(r.fundId) }))];
  }
  /* Movimenti */
  const incIds = new Set(incomes.map((l) => l.id)), fixIds = new Set(fixed.map((r) => r.id));
  const fp = (t) => [t.kind, t.dir || "", t.date, r2(t.amount).toFixed(2), t.fundId || "", t.fromFundId || "", t.incomeId || ""].join("|");
  let txs = app.txs; const add = []; let dup = 0, skipped = 0;
  if (sel.txs) {
    const base = rep ? [] : app.txs;
    const ids = new Set(base.map((t) => t.id)), prints = new Set(base.map(fp));
    (d.txs || []).forEach((t0) => {
      if (!t0 || !t0.date || !t0.kind) return;
      if (t0.kind === "adj") { skipped += 1; return; }
      const t = { ...t0, amount: r2(+t0.amount || 0) };
      if (t.fundId) t.fundId = fid(t.fundId);
      if (t.fromFundId) t.fromFundId = fid(t.fromFundId);
      if (t.kind === "in" && t.incomeId) {
        const m = incMap[t.incomeId] || (incIds.has(t.incomeId) ? t.incomeId : null);
        if (!m && !t.note) t.note = fInc.find((l) => l.id === t.incomeId)?.name || "";
        t.incomeId = m;
      }
      if (t.fixedId) t.fixedId = fixMap[t.fixedId] || (fixIds.has(t.fixedId) ? t.fixedId : null);
      if (!t.id) t.id = nid();
      if (ids.has(t.id) || prints.has(fp(t))) { dup += 1; return; }
      ids.add(t.id); add.push(t);
    });
    txs = [...base, ...add];
  }
  /* ogni busta citata deve esserci; quelle dell'app che il file sostituisce
     restano chiuse solo se hanno storico */
  const need = new Set();
  txs.forEach((t) => { if (t.fundId) need.add(t.fundId); if (t.fromFundId) need.add(t.fromFundId); });
  fixed.forEach((r) => { if (r.fundId) need.add(r.fundId); });
  need.forEach((id) => {
    if (funds.some((f) => f.id === id)) return;
    const f = fFunds.find((x) => x.id === id);
    if (f) { funds = [...funds, born(f)]; created.push(f.name); }
  });
  funds = funds.filter((f) => !gone.some((g) => g.id === f.id) || need.has(f.id));
  const closed = gone.filter((g) => g.state !== "closed" && need.has(g.id));
  if (closed.length) {
    const E0 = runEngine(txs, { funds });
    closed.forEach((g) => { const b = E0.bal[g.id] || 0;
      if (Math.abs(b) > 0.005) txs = [...txs, { id: nid(), kind: "mov", dir: "empty", fundId: g.id, amount: r2(b), date: today, seq: 100, tag: "residual" }]; });
  }
  /* Conti e impostazioni */
  const fAcc = (c.accounts || []).filter((a) => a && a.name);
  let accounts = A.accounts;
  if (sel.accounts && fAcc.length) accounts = rep ? fAcc
    : [...A.accounts, ...fAcc.filter((a) => !A.accounts.some((b) => norm(b.name) === norm(a.name))).map((a) => ({ ...a, id: A.accounts.some((b) => b.id === a.id) ? nid() : a.id }))];
  const prefs = {};
  if (sel.prefs && rep) PREF_KEYS.forEach((k) => { if (c[k] != null) prefs[k] = c[k]; });
  /* la Storia e' del Piano: quella del file entra solo quando il file sostituisce Piano e Fondi insieme */
  const log = rep && sel.plan && sel.funds ? (Array.isArray(c.log) ? c.log.filter((x) => x && x.id && x.text) : []) : A.log || [];
  const cfg = { ...A, ...prefs, funds, incomes, fixed, refill, accounts, log };
  const lastRefill = keepLast ? (d.lastRefill || today) : (app.lastRefill || today);
  /* per il Punto finale: il totale del file (con i suoi scarti) o quello di prima */
  const point = keepLast ? runEngine((d.txs || []).filter((t) => t && t.date && t.kind).map((t) => ({ ...t, amount: r2(+t.amount || 0) })), { funds: fFunds }).netWorth
    : runEngine(app.txs, A).netWorth;
  const live = (fs) => fs.filter((f) => f.state !== "closed").length;
  const date = add.map((t) => t.date).sort();
  return { cfg, txs, lastRefill, point, pointFrom: keepLast ? "file" : "app",
    sum: { add: add.length, dup, skipped, replaced: keepLast ? app.txs.length : 0, created, closed: closed.map((g) => g.name),
      funds: [live(A.funds), live(funds)], incomes: [A.incomes.length, incomes.length], fixed: [A.fixed.length, fixed.length],
      accounts: [A.accounts.length, accounts.length], day: [A.refill?.day ?? 1, refill?.day ?? 1],
      dal: date[0] || null, al: date[date.length - 1] || null } };
}

/* ========================= MOTORE DERIVATO ==============================
   Un solo registro di movimenti riprodotto in ordine di data.
     in   entrata: va tutta in Riserva
     out  spesa da un Fondo, con copertura della Riserva se manca
     mov  fill  Riserva -> Fondo   (ricarica, quota, riempimento manuale, avvio)
          empty Fondo -> Riserva   (svuotamento, chiusura)
          xfer  Fondo -> Fondo     (riempimento da un'altra busta: la Riserva non si muove)
   Ogni movimento ha un codice (id) che non si vede ma resta nei backup e
   negli export. Quelli automatici hanno un codice fisso, costruito da cosa
   sono e dal giorno: due registrazioni della stessa cosa non si sommano mai.
     adj  scarto del Punto, con segno
   A pari data conta seq: Punto 0, entrate 1, ricariche 10, quote 20,
   gesti manuali 100. */
function runEngine(txs, cfg) {
  const bal = {}; cfg.funds.forEach((f) => { bal[f.id] = 0; });
  let res = 0;
  const log = [];
  const fName = (id) => cfg.funds.find((f) => f.id === id)?.name || "";
  const sorted = [...txs].sort((a, b) =>
    a.date === b.date ? (a.seq || 0) - (b.seq || 0) : a.date.localeCompare(b.date));
  for (const t of sorted) {
    if (t.kind === "in") {
      res = r2(res + t.amount);
      log.push({ d: t.date, k: "in", ref: t.note || "", v: t.amount, id: t.id });
    } else if (t.kind === "out") {
      if (bal[t.fundId] != null) {
        const have = Math.max(bal[t.fundId], 0);
        const cov = r2(Math.max(0, t.amount - have));
        bal[t.fundId] = r2(bal[t.fundId] - r2(t.amount - cov));
        if (cov > 0.005) {
          res = r2(res - cov);
          log.push({ d: t.date, k: "over", ref: fName(t.fundId), v: -cov, id: t.id });
        }
      } else res = r2(res - t.amount);
    } else if (t.kind === "mov") {
      if (t.dir === "xfer") {
        if (bal[t.fromFundId] != null) bal[t.fromFundId] = r2(bal[t.fromFundId] - t.amount);
        else res = r2(res - t.amount);
        if (bal[t.fundId] != null) bal[t.fundId] = r2(bal[t.fundId] + t.amount);
        else res = r2(res + t.amount);
      } else if (t.dir === "fill") {
        res = r2(res - t.amount);
        if (bal[t.fundId] != null) bal[t.fundId] = r2(bal[t.fundId] + t.amount);
        log.push({ d: t.date, k: t.tag === "refill" ? "refill" : t.tag === "percent" ? "quota"
          : t.tag === "seed" ? "seed" : t.tag === "start" ? "start" : t.tag === "dest" ? "dest" : "fill", ref: fName(t.fundId), v: -t.amount, id: t.id });
      } else {
        if (bal[t.fundId] != null) bal[t.fundId] = r2(bal[t.fundId] - t.amount);
        res = r2(res + t.amount);
        log.push({ d: t.date, k: t.tag === "residual" ? "residual" : "empty",
          ref: fName(t.fundId), v: t.amount, id: t.id });
      }
    } else if (t.kind === "adj") {
      res = r2(res + t.amount);
      log.push({ d: t.date, k: "point", v: t.amount, id: t.id });
    }
  }
  const today = todayISO(), m = ymOf(today);
  /* spentM: speso nel mese di calendario; spentC: speso nel ciclo di
     ricarica, dall'ultima ricarica (compresa) alla prossima (esclusa);
     inBy: arrivato nel mese per ogni entrata stimata ("_" le altre) */
  const cycle = refillWindow(cfg, today);
  const spentM = {}, refillM = {}, spentC = {}, inBy = {};
  let inM = 0, outM = 0;
  txs.forEach((t) => {
    if (t.kind === "out" && (!cycle.prev || t.date >= cycle.prev) && (!cycle.next || t.date < cycle.next)) spentC[t.fundId] = r2((spentC[t.fundId] || 0) + t.amount);
    if (ymOf(t.date) !== m) return;
    if (t.kind === "out") { spentM[t.fundId] = r2((spentM[t.fundId] || 0) + t.amount); outM = r2(outM + t.amount); }
    else if (t.kind === "in") { inM = r2(inM + t.amount); const k = t.incomeId || "_"; inBy[k] = r2((inBy[k] || 0) + t.amount); }
    else if (t.kind === "mov" && t.dir === "fill") refillM[t.fundId] = r2((refillM[t.fundId] || 0) + t.amount);
  });
  /* i Fondi fuori conto non sono soldi sui conti: stanno a parte (invested) */
  const active = cfg.funds.filter((f) => f.state !== "closed");
  const inFunds = r2(active.filter((f) => !isOut(f)).reduce((s, f) => s + bal[f.id], 0));
  const invested = r2(active.filter(isOut).reduce((s, f) => s + bal[f.id], 0));
  return { bal, res, log: log.reverse(), spentM, spentC, cycle: { prev: cycle.prev, next: cycle.next }, refillM, inM, outM, inBy,
    inFunds, invested, netWorth: r2(inFunds + res) };
}

/* ==================== RICARICHE A CALENDARIO ============================ */
const refillDay = (cfg, dim) => {
  const rf = cfg.refill || DEFAULT_CFG.refill;
  const day = rf.day == null ? 1 : rf.day;
  return day === 0 ? dim : Math.min(Math.max(day, 1), dim);
};
function refillDates(cfg, fromExclusive, toInclusive) {
  const out = [];
  const from = new Date(fromExclusive + "T00:00:00");
  const to = new Date(toInclusive + "T00:00:00");
  let y = from.getFullYear(), m = from.getMonth();
  for (let i = 0; i < 60; i++) {
    const dim = daysInMonth(y, m);
    const day = refillDay(cfg, dim);
    const d = new Date(y, m, day);
    if (d > from && d <= to) out.push(`${y}-${p2(m + 1)}-${p2(day)}`);
    m += 1; if (m > 11) { m = 0; y += 1; }
    if (new Date(y, m, 1) > to) break;
  }
  return out;
}
/* la ricarica del mese ym, e quante ricariche cadono fra due date (comprese) */
const refillOn = (cfg, ym) => `${ym}-${p2(refillDay(cfg, daysInMonth(+ym.slice(0, 4), +ym.slice(5, 7) - 1)))}`;
const refillCount = (cfg, a, b) => {
  if (b < a) return 0;
  let n = ymGap(ymOf(a), ymOf(b)) + 1;
  if (refillOn(cfg, ymOf(a)) < a) n -= 1;
  if (refillOn(cfg, ymOf(b)) > b) n -= 1;
  return Math.max(0, n);
};
/* quanto ha gia' ricevuto ogni Fondo nel mese da ricariche, quote e
   destinazioni: serve alle eccezioni "importo diverso", che fissano il
   totale del mese */
const monthGot = (txs, ym) => {
  const o = {};
  txs.forEach((t) => { if (t.kind === "mov" && t.dir === "fill" && (t.tag === "refill" || t.tag === "percent" || t.tag === "dest") && ymOf(t.date) === ym)
    o[t.fundId] = r2((o[t.fundId] || 0) + t.amount); });
  return o;
};

/* ============================ COMETA ====================================
   Un solo Fondo speciale (kind "comet") che raccoglie le spese che tornano:
   le sue voci sono spese fisse (fixed) che escono da lui, con unit "month",
   every = ogni quanti mesi, start = la prima scadenza e auto (vero: esce da
   sola; falso: la spendo a mano). La quota mensile non si scrive: si calcola.
   E' la quota costante minima che fa trovare pronta ogni scadenza: per ogni
   scadenza k, (somma delle scadenze fino a k meno il saldo) diviso le
   ricariche che mancano a k; vale la piu' alta. */
const COMET_LOOK = 60;   /* mesi di scadenze guardati in avanti */
const cometOf = (cfg) => (cfg.funds || []).find((f) => isComet(f) && f.state !== "closed") || null;
const cometRate = (r) => (recMonths(r) ? r2((r.amount || 0) * recMonths(r).length / 12)
  : recUnit(r) === "month" ? r2((r.amount || 0) / recEvery(r))
  : recUnit(r) === "week" ? r2((r.amount || 0) * 52 / 12 / recEvery(r)) : r2((r.amount || 0) * 30 / recEvery(r)));
/* le scadenze fra due date (comprese), in ordine */
function cometDues(cfg, from, to) {
  const f = cometOf(cfg);
  if (!f) return [];
  const a = addDays(from, -1), out = [];
  (cfg.fixed || []).filter((r) => r.fundId === f.id && r.active !== false && (r.amount || 0) > 0).forEach((r) => {
    recDates(r, a, to).forEach((d) => out.push({ id: r.id, name: r.name, amount: r2(r.amount), date: d, auto: r.auto !== false }));
  });
  return out.sort((x, y) => x.date.localeCompare(y.date) || x.name.localeCompare(y.name));
}
/* bal: il saldo della Cometa; from: il giorno da cui si contano le scadenze
   (il giorno della ricarica, oppure domani); dues: scadenze gia' calcolate.
   Una scadenza che cade prima della prossima ricarica la paga il saldo. */
function cometQuota(cfg, bal, from, dues) {
  if (!cometOf(cfg)) return 0;
  const lim = ymAdd(ymOf(from), COMET_LOOK) + "-31";
  const list = (dues || cometDues(cfg, from, lim)).filter((d) => d.date >= from && d.date <= lim);
  if (!list.length) return 0;
  let r0 = refillOn(cfg, ymOf(from));
  if (r0 < from) r0 = refillOn(cfg, ymAdd(ymOf(from), 1));
  let have = Math.max(bal || 0, 0), sum = 0, q = 0;
  list.forEach((d) => {
    if (d.date < r0) { have = Math.max(0, r2(have - d.amount)); return; }
    sum = r2(sum + d.amount);
    q = Math.max(q, (sum - have) / Math.max(1, refillCount(cfg, r0, d.date)));
  });
  return q <= 0.005 ? 0 : Math.ceil(q * 100 - 1e-6) / 100;
}
/* le voci della Cometa, con la prossima scadenza e la quota a regime */
function cometItems(cfg, today) {
  const f = cometOf(cfg), t = today || todayISO();
  if (!f) return [];
  const far = ymAdd(ymOf(t), 121) + "-28";
  return (cfg.fixed || []).filter((r) => r.fundId === f.id).map((r) => {
    const auto = r.auto !== false;
    const next = r.active === false ? null : recDates(r, auto ? t : addDays(t, -1), far)[0] || null;
    return { r, id: r.id, name: r.name, amount: r2(r.amount || 0), every: recMonths(r) || recUnit(r) !== "month" ? null : recEvery(r),
      cadenza: recCadenza(r), auto, active: r.active !== false, next, months: next ? ymGap(ymOf(t), ymOf(next)) : null, rate: cometRate(r) };
  }).sort((a, b) => (a.next || "9").localeCompare(b.next || "9") || a.name.localeCompare(b.name));
}
/* tutto quello che serve alla scheda della Cometa */
function cometInfo(cfg, E, today) {
  const f = cometOf(cfg), t = today || todayISO();
  if (!f) return null;
  const items = cometItems(cfg, t), bal = (E && E.bal && E.bal[f.id]) || 0;
  const dues = cometDues(cfg, addDays(t, 1), ymAdd(ymOf(t), 12) + "-31");
  return { f, bal, items, dues, next: dues[0] || null,
    quota: cometQuota(cfg, bal, addDays(t, 1)),
    rate: r2(items.filter((x) => x.active).reduce((s, x) => s + x.rate, 0)),
    year: r2(dues.reduce((s, d) => s + d.amount, 0)) };
}
/* una voce nuova: next e' la prossima scadenza, every ogni quanti mesi */
const cometItem = (fundId, o, today) => {
  const t = today || todayISO(), next = o.next || t;
  return { id: o.id || nid(), name: String(o.name || "").trim() || "Ricorrenza", amount: r2(+o.amount || 0), fundId,
    unit: "month", every: Math.max(1, Math.round(+o.every || 12)), months: null, start: next, until: o.until || null,
    auto: o.auto !== false, active: true, lastApplied: next <= t ? addDays(t, -1) : t };
};
const cometFund = (o = {}) => ({ id: o.id || nid(), name: o.name || "Ricorrenze", icon: o.icon || "star", color: o.color || "#9A8FC4", kind: "comet",
  rule: { kind: "calendar", value: 0 }, cap: "accumulate", state: "active", star: null, createdAt: todayISO() });

/* ==================== INVESTIMENTI: FONDI FUORI CONTO ===================
   Un Fondo "fuori conto" (out: true) si riempie come gli altri, ma i soldi
   non sono piu' sui conti: il suo saldo e' il versato, non entra in "in
   tutto" ne' nel Punto. worth: { v, at } e' il valore di oggi scritto a
   mano, solo informativo. */
function investSummary(cfg, E) {
  const rows = (cfg.funds || []).filter((f) => isOut(f) && f.state !== "closed").map((f) => {
    const paid = (E.bal && E.bal[f.id]) || 0, w = f.worth && isFinite(+f.worth.v) ? r2(+f.worth.v) : null;
    return { f, paid, worth: w, at: w == null ? null : f.worth.at || null, gain: w == null ? null : r2(w - paid),
      text: w == null ? `versato ${eur(paid)}` : `versato ${eur(paid)} - vale ${eur(w)}` };
  });
  const paid = r2(rows.reduce((s, x) => s + x.paid, 0)), worth = r2(rows.reduce((s, x) => s + (x.worth == null ? x.paid : x.worth), 0));
  return { rows, paid, worth, gain: r2(worth - paid), any: rows.length > 0, valued: rows.some((x) => x.worth != null) };
}
function starCap(f, have, amount) {
  if (!f.star) return amount;
  if (starAfter(f) === "keep") return amount;
  const room = r2(f.star.target - have);
  return room <= 0.005 ? 0 : r2(Math.min(amount, room));
}
/* got: quanto ogni Fondo ha gia' ricevuto nel mese (monthGot); cometBal: il
   saldo della Cometa prima di questa ricarica, se diverso da bal */
function refillNeeds(cfg, bal, date, got, cometBal) {
  const needs = [], ym = ymOf(date);
  cfg.funds.filter((f) => f.state === "active" && f.rule.kind === "calendar").forEach((f) => {
    const st = planState(f, ym);
    if (st.k !== "plain" && st.k !== "over") return;
    const target = st.k === "over" ? st.v : isComet(f) ? cometQuota(cfg, cometBal != null ? cometBal : bal[f.id] || 0, date) : r2(f.rule.value || 0);
    if (target <= 0) return;
    if (f.skipRefill && f.skipRefill === date) return;
    const have = Math.max(bal[f.id] || 0, 0);
    let need = f.cap === "top" ? r2(Math.max(0, target - have)) : st.k === "over" ? r2(Math.max(0, target - ((got || {})[f.id] || 0))) : target;
    need = starCap(f, bal[f.id] || 0, need);
    if (need > 0.005) needs.push({ id: f.id, need });
  });
  return needs;
}
/* Se la Riserva non copre il totale, tutte le ricariche si riducono nella
   stessa proporzione: nessun Fondo resta a secco. */
/* La prima volta non si ricarica niente: si comincia a contare da oggi e i
   Fondi si riempiono al primo giorno di ricarica. Cosi' l'avvio non toglie
   niente alla Riserva e il mese in corso non parte con uscite senza entrate. */
function applyRefills(txs, cfg, lastRefill) {
  const today = todayISO();
  if (!lastRefill) return { txs, lastRefill: today, short: 0 };
  const dates = refillDates(cfg, lastRefill, today);
  if (dates.length === 0) return { txs, lastRefill, short: 0 };
  let work = [...txs];
  let short = 0;
  for (const d of dates) {
    const E = runEngine(work, cfg);
    /* la quota della Cometa si ricalcola a ogni ricarica, sul saldo di quel giorno */
    const com = cometOf(cfg);
    const cometBal = com ? runEngine(work.filter((t) => t.date < d || (t.date === d && (t.seq || 0) < 10)), cfg).bal[com.id] || 0 : null;
    const needs = refillNeeds(cfg, E.bal, d, monthGot(work, ymOf(d)), cometBal);
    const tot = r2(needs.reduce((s, n) => s + n.need, 0));
    if (tot <= 0) continue;
    const avail = Math.max(E.res, 0);
    const k = tot <= avail ? 1 : (avail > 0 ? avail / tot : 0);
    if (k < 1) short += 1;
    needs.forEach((n, i) => {
      const amt = r2(n.need * k);
      if (amt > 0.005) work.push({ id: `rf-${n.id}-${d}`, kind: "mov", dir: "fill", fundId: n.id, amount: amt,
        date: d, seq: 10 + i, tag: "refill" });
    });
  }
  return { txs: work, lastRefill: today, short };
}
/* Destinazione di un'entrata: quando arriva, una parte va subito a Fondi e
   Stelle (dest: [{ fundId, pct }]); il resto resta in Riserva. Le quote %
   dei Fondi si calcolano sulla parte che resta in Riserva. Se la Riserva non
   basta, tutto si riduce nella stessa proporzione. */
const destOf = (cfg, l) => (l && Array.isArray(l.dest) ? l.dest : [])
  .filter((d) => d && d.pct > 0 && cfg.funds.some((f) => f.id === d.fundId && f.state === "active"));
/* Con il calendario del Fondo: niente prima dell'inizio, in pausa o nel mese
   saltato; con un importo diverso per il mese, fino a quel totale. */
const planNeed = (f, ym, base, got, fill) => {
  const st = planState(f, ym);
  if (st.k === "plain") return base;
  if (st.k !== "over") return 0;
  const room = r2(Math.max(0, st.v - ((got || {})[f.id] || 0)));
  return fill ? room : Math.min(base, room);
};
function destMoves(cfg, dest, amount, date, resAfter, bal, srcId, got) {
  const needs = dest.map((d) => {
    const f = cfg.funds.find((x) => x.id === d.fundId);
    return { id: d.fundId, need: f ? starCap(f, (bal || {})[f.id] || 0, planNeed(f, ymOf(date), r2((amount * d.pct) / 100), got, false)) : 0 };
  }).filter((n) => n.need > 0.005);
  const tot = r2(needs.reduce((s, n) => s + n.need, 0));
  const avail = Math.max(resAfter, 0);
  const k = tot <= avail ? 1 : (avail > 0 ? avail / tot : 0);
  return needs.map((n, i) => ({ id: `ds-${n.id}-${srcId}`, kind: "mov", dir: "fill", fundId: n.id,
    amount: r2(n.need * k), date, seq: 15 + i / 100, tag: "dest" })).filter((t) => t.amount > 0.005);
}
/* un'entrata "di picco": fuori dal mese tipico, come una tredicesima */
const isSpike = (cfg, l, amount) => { const m = monthlyIncome(cfg);
  return !destOf(cfg, l).length && ((recMonths(l) && recMonths(l).length < 12) || (m > 0 && amount > m * 1.5)); };
function percentMoves(cfg, amount, date, resAfter, bal, srcId, got) {
  const rules = cfg.funds.filter((f) => f.state === "active" && f.rule.kind === "percent");
  const needs = rules.map((f) => ({ id: f.id,
    need: starCap(f, (bal || {})[f.id] || 0, planNeed(f, ymOf(date), r2((amount * (f.rule.value || 0)) / 100), got, true)) }))
    .filter((n) => n.need > 0.005);
  const tot = r2(needs.reduce((s, n) => s + n.need, 0));
  const avail = Math.max(resAfter, 0);
  const k = tot <= avail ? 1 : (avail > 0 ? avail / tot : 0);
  return needs.map((n, i) => ({ id: srcId ? `pc-${n.id}-${srcId}` : nid(), kind: "mov", dir: "fill", fundId: n.id,
    amount: r2(n.need * k), date, seq: 20 + i, tag: "percent" })).filter((t) => t.amount > 0.005);
}

/* Tutto quello che un'entrata muove quando arriva: prima le destinazioni
   (dest), poi le quote % dei Fondi sul resto. work contiene gia' l'entrata. */
function incomeMoves(cfg, work, tx, dest) {
  const ym = ymOf(tx.date);
  const E0 = runEngine(work, cfg);
  const dm = dest && dest.length ? destMoves(cfg, dest, tx.amount, tx.date, E0.res, E0.bal, tx.id, monthGot(work, ym)) : [];
  const w1 = dm.length ? [...work, ...dm] : work;
  const E1 = dm.length ? runEngine(w1, cfg) : E0;
  return [...dm, ...percentMoves(cfg, r2(tx.amount - dm.reduce((s, m) => s + m.amount, 0)), tx.date, E1.res, E1.bal, tx.id, monthGot(w1, ym))];
}
/* i movimenti nati da un'entrata (destinazioni e quote) */
const linkedTo = (t, id) => t.kind === "mov" && (t.tag === "percent" || t.tag === "dest") && (t.id || "").endsWith("-" + id);

/* ==================== ENTRATE STIMATE ED EFFETTIVE ======================
   Ogni entrata stimata ha due modi (income.auto, vero se manca):
     si registra da sola  nel suo giorno entra all'importo stimato; il
                          movimento tiene la stima (tx.est) e per qualche
                          giorno si puo' correggere o confermare (tx.ok);
     la registro io       la stima resta una previsione, gli incassi veri si
                          aggiungono a mano e si collegano alla voce (incomeId). */
const INCOME_DAYS = 5;
/* i dati del riquadro "Entrate del mese" */
function incomeBox(cfg, txs, today) {
  const t0 = today || todayISO(), ym = ymOf(t0);
  const lOf = (id) => (cfg.incomes || []).find((l) => l.id === id) || null;
  const auto = txs.filter((t) => t.kind === "in" && t.incomeId && t.est != null && !t.ok && t.date <= t0 && daysBetween(t.date, t0) <= INCOME_DAYS)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((t) => ({ tx: t, income: lOf(t.incomeId), name: lOf(t.incomeId)?.name || t.note || "Entrata", est: t.est, amount: t.amount, date: t.date,
      left: INCOME_DAYS - daysBetween(t.date, t0) }));
  const manual = (cfg.incomes || []).filter((l) => !incAuto(l) && incomeOn(l, ym)).map((l) => {
    const mine = txs.filter((t) => t.kind === "in" && t.incomeId === l.id && ymOf(t.date) === ym);
    const est = r2((l.amount || 0) * recCountIn(l, ym)), got = r2(mine.reduce((s, t) => s + t.amount, 0));
    return { income: l, name: l.name, est, got, left: r2(Math.max(0, est - got)), p: est > 0 ? clamp(got / est, 0, 1) : got > 0 ? 1 : 0,
      done: est > 0 && got >= est - 0.005, txs: mine, text: `arrivati ${eur(got)} di ${eur(est)} stimati` };
  }).filter((x) => x.est > 0.005 || x.got > 0.005);
  return { auto, manual, show: auto.length + manual.length > 0 };
}
/* Mese in corso: per ogni entrata conta il maggiore fra arrivato e stima.
   inBy viene dal motore (E.inBy). val = somma dei maggiori piu' le entrate
   non previste (extra). */
function incomeNow(cfg, inBy) {
  const ym = ymOf(todayISO()), est = incomeByAt(cfg, ym), by = {}, got0 = inBy || {};
  let e = 0, g = 0, v = 0;
  (cfg.incomes || []).forEach((l) => {
    const x = { est: est[l.id] || 0, got: got0[l.id] || 0 };
    x.val = Math.max(x.est, x.got); by[l.id] = x;
    e = r2(e + x.est); g = r2(g + x.got); v = r2(v + x.val);
  });
  const known = new Set((cfg.incomes || []).map((l) => l.id));
  const extra = r2(Object.entries(got0).reduce((s, [k, a]) => s + (known.has(k) ? 0 : a), 0));
  return { by, est: e, got: r2(g + extra), extra, val: r2(v + extra) };
}
/* "Correggi": l'entrata prende l'importo vero. La differenza resta in
   Riserva (e' li' che entra), destinazioni e quote si rifanno sull'importo
   vero. La stima con cui era nata resta scritta (est). */
function fixIncome(cfg, txs, txId, amount) {
  const old = txs.find((t) => t.id === txId && t.kind === "in");
  if (!old) return null;
  const v = r2(+amount || 0);
  const was = txs.filter((t) => linkedTo(t, txId));
  const l = (cfg.incomes || []).find((x) => x.id === old.incomeId) || null;
  /* la rotta: quella dell'entrata; se non ne ha, le parti date quella volta */
  let dest = destOf(cfg, l);
  if (!dest.length && old.amount > 0) dest = destOf(cfg, { dest: was.filter((t) => t.tag === "dest").map((t) => ({ fundId: t.fundId, pct: (t.amount / old.amount) * 100 })) });
  const tx = { ...old, amount: v, est: old.est != null ? old.est : old.amount, ok: true };
  const work = txs.filter((t) => t.id !== txId && !linkedTo(t, txId)).concat([tx]);
  const moves = v > 0.005 ? incomeMoves(cfg, work, tx, dest) : [];
  return { txs: [...work, ...moves], tx, moves, was, est: tx.est, diff: r2(v - old.amount), income: l };
}

/* ================= COSE CHE GIRANO DA SOLE ==============================
   Alla riapertura: entrate e spese fisse per tutte le date passate
   dall'ultima volta, poi le ricariche. Tutto diventa movimento come gli
   altri, e da lì si corregge o si elimina. */
function applyAutomatic(txs, cfg, lastRefill) {
  const today = todayISO();
  let work = [...txs];
  const ids = new Set(txs.map((t) => t.id));
  let changed = false;
  const incomes = (cfg.incomes || []).map((r) => ({ ...r }));
  const fixed = (cfg.fixed || []).map((r) => ({ ...r }));
  const born = [];
  for (const r of incomes) {
    if (r.active === false) continue;
    const from = r.lastApplied || today;
    for (const d of recDates(r, from, today)) {
      if (!incomeOn(r, ymOf(d))) { r.lastApplied = d; continue; }
      r.lastApplied = d;
      /* "La registro io": la stima resta una previsione, la data passa e basta */
      if (!incAuto(r)) { changed = true; continue; }
      const id = `in-${r.id}-${d}`;
      if (ids.has(id)) continue;
      changed = true; ids.add(id);
      /* est: la stima con cui e' nata, per poterla confrontare con l'arrivato */
      const tx = { id, kind: "in", amount: r.amount, est: r.amount, date: d, incomeId: r.id, note: r.name, seq: 1 };
      work.push(tx);
      incomeMoves(cfg, work, tx, destOf(cfg, r)).forEach((mv) => { if (!ids.has(mv.id)) { ids.add(mv.id); work.push(mv); } });
      born.push({ k: "in", name: r.name, v: r.amount, txId: id, incomeId: r.id, spike: isSpike(cfg, r, r.amount) });
      r.lastApplied = d;
    }
  }
  for (const r of fixed) {
    if (r.active === false) continue;
    const from = r.lastApplied || today;
    for (const d of recDates(r, from, today)) {
      r.lastApplied = d;
      /* "spendo a mano": la scadenza passa, la spesa la registra chi usa l'app */
      if (r.auto === false) { changed = true; continue; }
      const id = `fx-${r.id}-${d}`;
      if (ids.has(id)) continue;
      changed = true; ids.add(id);
      work.push({ id, kind: "out", amount: r.amount, date: d, fundId: r.fundId, note: r.name, fixedId: r.id, seq: 100 });
      born.push({ k: "out", name: r.name, v: -r.amount });
      r.lastApplied = d;
    }
  }
  const rf = applyRefills(work, cfg, lastRefill);
  const fresh = rf.txs.filter((t, i, a) => a.findIndex((x) => x.id === t.id) === i);
  return { txs: fresh, lastRefill: rf.lastRefill, short: rf.short, changed, incomes, fixed, born };
}

/* ===================== PRIMO RIEMPIMENTO ================================
   Quando nasce un Fondo o una Stella (all'avvio o a meta' mese) si sceglie
   come riempirlo subito dalla Riserva:
     full  l'assegnazione intera adesso, poi le ricariche normali;
     prop  adesso solo la parte di mese che manca alla prossima ricarica;
     skip  l'assegnazione intera adesso, e la prima ricarica salta se cade
           entro 15 giorni.
   Se la Riserva non basta, tutti si riducono nella stessa proporzione. */
const START_MODES = ["full", "prop", "skip"];
const SKIP_DAYS = 15;
function refillWindow(cfg, date) {
  const next = refillDates(cfg, date, isoAt(3, 28))[0] || null;
  const prevList = refillDates(cfg, iso(new Date(parseISO(date).getTime() - 62 * 86400000)), date);
  const prev = prevList[prevList.length - 1] || null;
  const cycle = prev && next ? daysBetween(prev, next) : 30;
  const left = next ? daysBetween(date, next) : cycle;
  return { next, prev, frac: clamp(left / Math.max(cycle, 1), 0, 1), left };
}
function startPlan(cfg, list, mode, res, date) {
  const d = date || todayISO();
  const w = refillWindow(cfg, d);
  const rows = list.filter((f) => (f.rule?.kind || "calendar") === "calendar" && (f.value ?? f.rule?.value ?? 0) > 0).map((f) => {
    const base = r2(f.value ?? f.rule.value);
    const want = mode === "prop" ? r2(base * w.frac) : base;
    return { id: f.id, want: f.star ? Math.min(want, f.star.target || want) : want };
  });
  const tot = r2(rows.reduce((s, x) => s + x.want, 0));
  const avail = Math.max(res, 0);
  const k = tot <= avail ? 1 : (avail > 0 ? avail / tot : 0);
  const skip = mode === "skip" && w.next && w.left <= SKIP_DAYS ? w.next : null;
  return { rows: rows.map((x) => ({ ...x, amt: r2(x.want * k) })), tot: r2(tot * k), short: k < 1, skip, next: w.next, frac: w.frac };
}
const startMoves = (plan, date, boot) => plan.rows.filter((x) => x.amt > 0.005).map((x, i) => ({
  id: `${boot ? "av" : "st"}-${x.id}-${date}`, kind: "mov", dir: "fill", fundId: x.id, amount: x.amt,
  date, seq: 5 + i / 100, tag: "start", boot: !!boot }));

/* ===================== ELIMINARE UN FONDO ===============================
   I movimenti di un Fondo o di una Stella eliminati passano a un'altra
   busta (to) o alla Riserva (to null). Le spese restano spese, ora dalla
   busta scelta o dalla Riserva. Ricariche e svuotamenti passano alla busta
   scelta; verso la Riserva spariscono, perche' non spostano piu' niente.
   Uno spostamento fra le due buste coinvolte sparisce; con una terza busta
   diventa un riempimento o uno svuotamento. Le spese fisse seguono la
   busta scelta; verso la Riserva si fermano. Il codice dei movimenti resta. */
function reassignFund(txs, fixed, id, to) {
  const out = [];
  txs.forEach((t) => {
    if (t.fundId !== id && t.fromFundId !== id) { out.push(t); return; }
    if (t.kind === "out") { out.push({ ...t, fundId: to || null }); return; }
    if (t.kind !== "mov") { out.push(t); return; }
    const { fromFundId, ...rest } = t;
    if (t.dir === "xfer") {
      const a = fromFundId === id ? to : fromFundId, b = t.fundId === id ? to : t.fundId;
      if ((a || null) === (b || null)) return;
      if (!a) out.push({ ...rest, dir: "fill", fundId: b });
      else if (!b) out.push({ ...rest, dir: "empty", fundId: a });
      else out.push({ ...t, fromFundId: a, fundId: b });
      return;
    }
    if (to) out.push({ ...t, fundId: to });
  });
  const fx = (fixed || []).map((r) => (r.fundId !== id ? r : to ? { ...r, fundId: to } : { ...r, fundId: null, active: false }));
  return { txs: out, fixed: fx };
}

/* ======================== PROIEZIONE ==================================== */
function buildForecast(cfg, E, horizon) {
  const H = horizon || cfg.horizon || 12;
  const act = cfg.funds.filter((f) => f.state === "active");
  const income = monthlyIncome(cfg);
  /* destinazioni delle entrate: nel mese ym, oppure nel mese tipico (solo le mensili) */
  const typical = (l) => { const ms = recMonths(l); return ms ? ms.length === 12 : recUnit(l) === "month" && recEvery(l) === 1; };
  const destCache = {};
  const destAt = (ym) => {
    const key = ym || "tipico";
    if (destCache[key]) return destCache[key];
    const o = { _tot: 0 }, by = ym ? incomeByAt(cfg, ym) : null;
    (cfg.incomes || []).forEach((l) => {
      const v = ym ? by[l.id] || 0 : (incomeOn(l, ymOf(todayISO())) && typical(l) ? l.amount || 0 : 0);
      if (!v) return;
      destOf(cfg, l).forEach((d) => { const a = r2((v * d.pct) / 100); o[d.fundId] = r2((o[d.fundId] || 0) + a); o._tot = r2(o._tot + a); });
    });
    return (destCache[key] = o);
  };
  /* Cometa: scadenze da domani in avanti; la quota "di adesso" e' quella
     che prenderebbe la prossima ricarica */
  const today = todayISO(), tomorrow = addDays(today, 1);
  const comet = act.find(isComet) || null;
  const dues = comet ? cometDues(cfg, tomorrow, ymAdd(ymAt(H), COMET_LOOK) + "-31") : [];
  const cometNow = comet ? cometQuota(cfg, E.bal[comet.id] || 0, tomorrow, dues) : 0;
  /* quanto riceve un Fondo: senza mese e' il mese tipico; con il mese conta
     anche il suo calendario (inizio, pause, eccezioni). q: quota della Cometa
     gia' calcolata sul saldo simulato */
  const monthly = (f, ym, q) => {
    const ds = destAt(ym)[f.id] || 0;
    let v;
    if (isComet(f)) v = r2((q != null ? q : cometNow) + ds);
    else if (f.rule.kind !== "percent") v = r2((f.rule.value || 0) + ds);
    else v = r2((((ym ? incomeOf(cfg, ym) : income) - destAt(ym)._tot) * (f.rule.value || 0)) / 100 + ds);
    return ym ? planAmount(f, ym, v) : v;
  };
  const totalRefill = r2(act.reduce((s, f) => s + monthly(f), 0));
  const spendRefill = r2(act.filter((f) => !f.star && f.rule.kind === "calendar").reduce((s, f) => s + monthly(f), 0));
  const resDelta = r2(income - totalRefill);
  const months = [];
  let res = E.res, net = E.netWorth;
  const bal = {}; act.forEach((f) => { bal[f.id] = E.bal[f.id] || 0; });
  /* arrive: il mese in cui la simulazione porta la Stella al traguardo;
     dl: i mesi che mancano alla sua data; atDl: quanto avra' a quella data */
  const arrive = {}, dl = {}, atDl = {};
  act.forEach((f) => { if (f.star) dl[f.id] = monthsUntil(f.star.date); });
  const starAdd = (f, m, have) => {
    let a = monthly(f, ymAt(m));
    if (starAfter(f) === "stop") { const room = r2(f.star.target - have); a = room <= 0.005 ? 0 : r2(Math.min(a, room)); }
    return a;
  };
  let resNegAt = null;
  act.forEach((f) => { if (f.star && (E.bal[f.id] || 0) >= f.star.target - 0.005) arrive[f.id] = 0; });
  /* mese in corso: per ogni entrata il maggiore fra arrivato e stima */
  const now = incomeNow(cfg, E.inBy);
  const nowBy = {}; Object.keys(now.by).forEach((k) => { nowBy[k] = now.by[k].val; });
  const ym0 = ymAt(0);
  const st0 = {}; act.forEach((f) => { const s = planState(f, ym0); if (s.k !== "plain") st0[f.id] = s.k; });
  months.push({ ym: ym0, m: 0, label: ymAxis(ym0, true), res, net, perFund: { ...bal }, add: {},
    inc: now.val, incBy: nowBy, st: st0, due: comet ? { [comet.id]: dues.filter((d) => ymOf(d.date) === ym0) } : {} });
  for (let m = 1; m <= H; m++) {
    const add = {}, st = {}, due = {};
    let outflow = 0, spent = 0, cover = 0;
    const ym = ymAt(m);
    const inc = incomeOf(cfg, ym);
    const incBy = incomeByAt(cfg, ym);
    act.forEach((f) => {
      const ps = planState(f, ym);
      if (ps.k !== "plain") st[f.id] = ps.k;
      if (isComet(f)) {
        /* le scadenze tolgono l'importo dalla Cometa: prima quelle che cadono
           prima della ricarica (e quelle rimaste del mese in corso), poi la
           quota ricalcolata, poi le altre. Se manca, copre la Riserva. */
        const rd = refillOn(cfg, ym);
        const mine = dues.filter((d) => ymOf(d.date) === ym);
        const early = mine.filter((d) => d.date < rd).concat(m === 1 ? dues.filter((d) => ymOf(d.date) === ym0) : []);
        const pay = (list) => list.forEach((d) => {
          const c = r2(Math.max(0, d.amount - Math.max(bal[f.id], 0)));
          bal[f.id] = r2(bal[f.id] - (d.amount - c)); cover = r2(cover + c); spent = r2(spent + d.amount);
        });
        pay(early);
        const a = monthly(f, ym, cometQuota(cfg, bal[f.id], rd, dues));
        add[f.id] = a; outflow = r2(outflow + a); bal[f.id] = r2(bal[f.id] + a);
        pay(mine.filter((d) => d.date >= rd));
        if (mine.length) due[f.id] = mine;
        return;
      }
      const a = f.star ? starAdd(f, m, bal[f.id]) : monthly(f, ym);
      add[f.id] = a;
      outflow = r2(outflow + a);
      if (isOut(f)) { bal[f.id] = r2(bal[f.id] + a); spent = r2(spent + a); }   /* versato: esce dai conti */
      else if (f.star || f.rule.kind === "percent") bal[f.id] = r2(bal[f.id] + a);
      else { bal[f.id] = f.cap === "top" ? Math.max(bal[f.id], a) : a; spent = r2(spent + a); }
      if (f.star && arrive[f.id] == null && bal[f.id] >= f.star.target - 0.005) arrive[f.id] = m;
      if (f.star && m === dl[f.id]) atDl[f.id] = bal[f.id];
    });
    res = r2(res + inc - outflow - cover);
    net = r2(net + inc - spent);
    if (res < -0.005 && resNegAt == null) resNegAt = m;
    months.push({ ym, m, label: ymAxis(ym), res, net, perFund: { ...bal }, add, inc, incBy, st, due });
  }
  /* le Stelle che non arrivano entro l'orizzonte: la stessa simulazione va
     avanti, solo per loro, cosi' l'arrivo conta anche le entrate destinate */
  const farBal = { ...bal };
  for (let m = H + 1; m <= FAR; m++) {
    const pend = act.filter((f) => f.star && arrive[f.id] == null);
    if (!pend.length) break;
    pend.forEach((f) => {
      farBal[f.id] = r2(farBal[f.id] + starAdd(f, m, farBal[f.id]));
      if (farBal[f.id] >= f.star.target - 0.005) arrive[f.id] = m;
      if (m === dl[f.id]) atDl[f.id] = farBal[f.id];
    });
  }
  const series = months.map((x) => ({ label: ymDash(x.ym), res: x.res, net: x.net }));
  const stars = act.filter((f) => f.star).map((f) => {
    const have = E.bal[f.id] || 0;
    const need = Math.max(0, r2(f.star.target - have));
    /* per: la quota del mese prossimo; se quel mese e' fermo (pausa, salto), il ritmo e' quello tipico */
    const per = monthly(f, ymAt(1));
    const rate = per > 0 ? per : monthly(f);
    const start = startMonths(f);
    const monthsNeed = need <= 0 ? 0 : (rate > 0 ? start + Math.ceil(need / rate) : Infinity);
    /* monthsNeed e' una stima a quota costante (serve solo al testo "ci vogliono N mesi");
       in tempo o in ritardo si decide sull'arrivo simulato, lo stesso che si legge in "arriva a..." */
    const arriveM = arrive[f.id] != null ? arrive[f.id] : monthsNeed === Infinity ? Infinity : Math.max(monthsNeed, FAR + 1);
    const deadline = dl[f.id];
    const ok = arriveM <= deadline;
    /* quanto manca alla data, diviso i mesi che restano: la quota in piu' al mese che serve */
    const short = Math.max(0, r2(f.star.target - (atDl[f.id] != null ? atDl[f.id] : have)));
    const gap = (!ok && deadline > 0 && need > 0) ? r2(short / deadline) : 0;
    return { f, have, need, per, monthsNeed, arriveM, deadline, ok, gap, start,
      beyond: arriveM > H, after: starAfter(f), p: clamp(have / f.star.target, 0, 1) };
  });
  /* spese fisse per Fondo, al mese: se superano l'assegnazione, il Fondo
     non regge da solo */
  const fixedBy = {};
  (cfg.fixed || []).filter((r) => r.active !== false).forEach((r) => {
    const per = recMonths(r) ? r2(r.amount * recMonths(r).length / 12)
      : recUnit(r) === "month" ? r2(r.amount / recEvery(r))
      : recUnit(r) === "week" ? r2(r.amount * 52 / 12 / recEvery(r)) : r2(r.amount * 30 / recEvery(r));
    fixedBy[r.fundId] = r2((fixedBy[r.fundId] || 0) + per);
  });
  return { months, series, stars, resDelta, totalRefill, spendRefill, income, resNegAt, monthly, H, act, fixedBy,
    now, arrive, comet: comet ? { f: comet, quota: cometNow, dues } : null };
}
const monthsWord = (n) => (n === 1 ? "un mese" : `${n} mesi`);
const FAR = 120;
const starPhrase = (s) => {
  if (s.need <= 0) return "già raggiunta";
  if (s.arriveM === Infinity) return "senza assegnazione non arriva";
  if (s.arriveM > FAR) return "a questo ritmo non arriva";
  const tag = ymTag(ymAt(s.arriveM));
  const diff = s.arriveM - s.deadline;
  if (diff === 0) return `arriva a ${tag}, in tempo`;
  if (diff < 0) return `arriva a ${tag}, ${monthsWord(-diff)} di anticipo`;
  return `arriva a ${tag}, ${monthsWord(diff)} dopo la data`;
};
function orderFunds(funds, freq) {
  return [...funds].filter((f) => f.state !== "closed")
    .sort((a, b) => (freq[b.id] || 0) - (freq[a.id] || 0) || a.name.localeCompare(b.name));
}

/* ===================== COMPONENTI DI BASE =============================== */
const Seg = ({ value, onChange, items, grid }) => (
  <div className={"seg" + (grid ? " grid2" : "")}>
    {items.map(([k, l]) => (
      <button key={k} className={value === k ? "on" : ""} aria-pressed={value === k} onClick={() => onChange(k)}>{l}</button>
    ))}
  </div>
);
const Pills = ({ value, onChange, items }) => (
  <div className="pills">
    {items.map(([k, l]) => (
      <button key={k} className={value === k ? "on" : ""} aria-pressed={value === k} onClick={() => onChange(k)}>{l}</button>
    ))}
  </div>
);
/* SheetMode "inline": il foglio non si apre sopra, e' disegnato dove si
   trova (la scheda di un Fondo dentro il riquadro Presente della plancia). */
const SheetMode = createContext(null);
const Sheet = ({ onClose, children, title, right, tall }) => {
  const mode = useContext(SheetMode);
  if (mode === "inline") return (
    <div className="sheet inl" role="region" aria-label={title}>
      {right && <div className="inlcmd">{right}</div>}
      {children}
    </div>
  );
  return (
    <div className="ovl" onClick={onClose}>
      <div className={"sheet" + (tall ? " tall" : "")} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={typeof title === "string" ? title : undefined}>
        <div className="hd">
          <h3>{title}</h3>
          {right}
          <button className="icobtn" aria-label="Chiudi" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
};
const Toasts = ({ items, onUndo }) => (
  <div className="toasts">
    {items.map((t) => (
      <div key={t.id} className="toast">
        <span>{t.msg}</span>
        {t.undo && <button onClick={() => onUndo(t.id)}>Annulla</button>}
      </div>
    ))}
  </div>
);
const Recap = ({ data }) => (
  <div className="toasts">
    <div className="recap">
      {data.rows.map((r, i) => (
        <div key={i} className="r"><b>{r.k}</b>
          <span className={"num " + (r.v > 0 ? "pos" : r.v < 0 ? "neg" : "")}>
            {r.v > 0 ? "+" : ""}{eur(r.v)}</span></div>
      ))}
      {data.note && <div className="n"><Repeat size={12} /> {data.note}</div>}
    </div>
  </div>
);
/* Il valore si compone come su una calcolatrice: cifre e una virgola. */
const Keypad = ({ value, onChange }) => {
  const tap = (k) => {
    if (k === "del") return onChange(value.slice(0, -1));
    if (k === ",") { if (value.includes(",")) return; return onChange((value || "0") + ","); }
    if (value === "0") return onChange(k);
    const [, dec] = value.split(",");
    if (dec != null && dec.length >= 2) return;
    if (value.replace(",", "").length >= 9) return;
    onChange(value + k);
  };
  return (
    <div className="keypad">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) => (
        <button key={k} className="num" onClick={() => tap(k)}>{k}</button>))}
      <button className="fn" onClick={() => tap(",")}>,</button>
      <button className="num" onClick={() => tap("0")}>0</button>
      <button className="fn" aria-label="Cancella" onClick={() => tap("del")}><Delete size={18} /></button>
    </div>
  );
};
const AmountBig = ({ value }) => {
  const z = !value || parseAmt(value) === 0;
  return (
    <div className="amount">
      <div className={"v num" + (z ? " zero" : "")}>
        <span>{value || "0"}{value && !value.includes(",") ? "" : ""}</span><span className="cur">€</span>
      </div>
    </div>
  );
};
/* Campi stabili: lo stato locale evita che il cursore salti mentre scrivi;
   il valore si consegna quando esci dal campo o premi Invio. */
const TextField = ({ value, onCommit, placeholder, className = "inp", autoFocus }) => {
  const [v, setV] = useState(value ?? "");
  useEffect(() => { setV(value ?? ""); }, [value]);
  return (
    <input className={className} value={v} placeholder={placeholder} autoFocus={autoFocus}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => { if (v !== value) onCommit(v); }}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
  );
};
/* live: il valore sale a chi lo usa mentre si scrive, cosi' il pulsante in fondo al foglio si abilita
   senza dover toccare altrove. Senza live si conferma solo uscendo dal campo (per i campi che salvano subito). */
const AmountField = ({ value, onCommit, placeholder = "0,00", className = "inp num", live = false }) => {
  const [v, setV] = useState(fmtIn(value));
  const [focus, setFocus] = useState(false);
  useEffect(() => { if (!focus) setV(fmtIn(value)); }, [value, focus]);
  const shown = focus ? v : (value ? eur(value) : "");
  return (
    <input className={className + " num"} value={shown} placeholder={placeholder} inputMode="decimal"
      onFocus={(e) => { setFocus(true); setV(value ? fmtIn(value) : ""); setTimeout(() => e.target && e.target.select && e.target.select(), 0); }}
      onChange={(e) => { const t = numOnly(e.target.value); setV(t); if (live) { const n = r2(parseAmt(t)); if (n !== (value || 0)) onCommit(n); } }}
      onBlur={() => { setFocus(false); const n = r2(parseAmt(v)); if (n !== (value || 0)) onCommit(n); }}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
  );
};
/* Occhio: una sola scelta per Presente, Piano e Futuro, salvata. */
const EyeBtn = ({ hide, onToggle, dark }) => (
  <button className={"icobtn eye" + (dark ? " dk" : "")} aria-pressed={!!hide} aria-label={hide ? "Mostra le cifre" : "Nascondi le cifre"}
    onClick={(e) => { e.stopPropagation(); onToggle(); }}>{hide ? <EyeOff size={17} /> : <Eye size={17} />}</button>
);

/* ====================== NUVOLETTA INFORMATIVA ===========================
   Una i discreta accanto a un titolo o a un campo. Il tocco apre due righe
   di risposta; un altro tocco, o un tocco fuori, la chiude. In fondo
   "Approfondisci" porta al capitolo giusto della Guida. La nuvoletta vive in
   uno strato sopra l'app, cosi' nessun contenitore che scorre la taglia. */
const HelpCtx = createContext({ help: () => {}, host: { current: null }, on: true });
const Hint = ({ to, children, dark }) => {
  const [pos, setPos] = useState(null);
  const btn = useRef(null), box = useRef(null);
  const { help, host, on } = useContext(HelpCtx);
  const toggle = (e) => {
    e.stopPropagation(); e.preventDefault();
    if (pos) { setPos(null); return; }
    const h = host.current; if (!h || !btn.current) return;
    const a = h.getBoundingClientRect(), b = btn.current.getBoundingClientRect();
    const aw = a.width > 120 ? a.width : 390, ah = a.height > 200 ? a.height : 800;
    const W = Math.min(272, aw - 32);
    const cx = b.left + b.width / 2 - a.left;
    const left = clamp(cx - 28, 16, aw - 16 - W);
    const below = b.bottom - a.top + 9;
    const up = below + 150 > ah - 96;
    setPos({ left, W, ax: clamp(cx - left, 14, W - 14), up,
      top: up ? "auto" : below, bottom: up ? ah - (b.top - a.top) + 9 : "auto" });
  };
  useEffect(() => {
    if (!pos) return undefined;
    const off = (e) => {
      if ((btn.current && btn.current.contains(e.target)) || (box.current && box.current.contains(e.target))) return;
      setPos(null);
    };
    const sc = (e) => { if (!(box.current && box.current.contains(e.target))) setPos(null); };
    document.addEventListener("pointerdown", off, true);
    document.addEventListener("scroll", sc, true);
    return () => { document.removeEventListener("pointerdown", off, true); document.removeEventListener("scroll", sc, true); };
  }, [pos]);
  if (on === false) return null;
  return (
    <>
      <button ref={btn} type="button" className={"hintb" + (dark ? " dk" : "") + (pos ? " on" : "")}
        aria-label="Cosa significa" aria-expanded={!!pos} onClick={toggle}>i</button>
      {pos && host.current && createPortal(
        <div ref={box} className={"hintbox" + (pos.up ? " up" : "")} role="note" onClick={(e) => e.stopPropagation()}
          style={{ left: pos.left, width: pos.W, top: pos.top, bottom: pos.bottom, "--ax": pos.ax + "px" }}>
          <div>{children}</div>
          {to && <button type="button" className="hintgo" onClick={() => { setPos(null); help(to); }}>Approfondisci <ChevronRight size={12} /></button>}
        </div>, host.current)}
    </>
  );
};

const SectionHead = ({ title, cnt, open, onToggle, onAdd, warn, hint }) => (
  <div className="sec">
    <button className={"tgl" + (open ? "" : " closed")} onClick={onToggle} aria-label="Apri o chiudi">
      <ChevronDown size={16} /></button>
    <h2>{title}</h2>
    {hint}
    <span className="cnt">{cnt}</span>
    {warn && <AlertTriangle size={14} style={{ color: "var(--neg)" }} />}
    <div className="grow" />
    {onAdd && <button className="add" onClick={onAdd} aria-label={"Aggiungi " + title}><Plus size={17} /></button>}
  </div>
);
const IconColorPicker = ({ icon, color, onIcon, onColor, only }) => {
  const keys = only || ICON_KEYS;
  return (
    <div className="field">
      <label>Icona e colore</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {keys.map((k) => (
          <button key={k} title={ICONS[k].label} onClick={() => { onIcon(k); onColor(ICONS[k].color); }}
            style={{ width: 36, height: 36, borderRadius: 11, display: "grid", placeItems: "center",
              background: icon === k ? color : "var(--card-2)", color: icon === k ? "#fff" : "var(--ink-2)",
              outline: icon === k ? "2px solid var(--ink)" : "none", outlineOffset: 2 }}>
            <IcoOf k={k} size={16} /></button>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
        {PALETTE.map((c) => (
          <button key={c} aria-label="Colore" onClick={() => onColor(c)}
            style={{ width: 24, height: 24, borderRadius: "50%", background: c,
              outline: color === c ? "2px solid var(--ink)" : "none", outlineOffset: 2 }} />
        ))}
      </div>
    </div>
  );
};
const Toggle = ({ on }) => (
  <span className={"tgsw" + (on ? " on" : "")} aria-hidden><i /></span>
);
/* Righe dei conti, condivise da avvio guidato e Punto */
const AccountRows = ({ rows, setRows }) => {
  const patch = (i, p) => setRows(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));
  return (
    <div className="card" style={{ padding: "2px 14px" }}>
      {rows.map((r, i) => (
        <div key={r.id} className="inline">
          <div className="nm">
            <TextField value={r.name} className="inp sm" placeholder="Nome del conto"
              onCommit={(v) => patch(i, { name: v })} />
          </div>
          <div className="amt"><AmountField live value={r.v} onCommit={(v) => patch(i, { v })} /></div>
          <button className="icobtn" style={{ width: 30, height: 30 }} aria-label="Togli"
            disabled={rows.length <= 1} onClick={() => setRows(rows.filter((_, j) => j !== i))}>
            <X size={15} /></button>
        </div>
      ))}
      <button className="btn ghost sm" style={{ margin: "10px 0" }}
        onClick={() => setRows([...rows, { id: nid(), name: "", v: 0 }])}><Plus size={15} /> Altro conto</button>
    </div>
  );
};
const sumRows = (rows) => r2(rows.reduce((s, r) => s + (r.v || 0), 0));

/* ---- cadenza: una grammatica sola per Entrate e Spese fisse ---- */
const RepPicker = ({ value, onChange, withDay = true }) => {
  const mode = recMonths(value) ? "months" : recUnit(value) === "week" ? "week" : recUnit(value) === "month" && recEvery(value) > 1 ? "nmonths" : "month";
  const day = +(value.start || todayISO()).slice(8, 10);
  const setMode = (m) => {
    if (m === "nmonths") onChange({ ...value, unit: "month", every: value.unit !== "week" && value.every > 1 ? value.every : 12, months: null });
    else if (m === "months") onChange({ ...value, unit: "month", every: 1, months: value.months && value.months.length ? value.months : [12] });
    else if (m === "week") onChange({ ...value, unit: "week", every: value.unit === "week" ? value.every : 1, months: null });
    else onChange({ ...value, unit: "month", every: 1, months: null });
  };
  const setDay = (d) => {
    const st = value.start || todayISO();
    onChange({ ...value, start: st.slice(0, 8) + p2(clamp(d, 1, 28)) });
  };
  const toggleMonth = (m) => {
    const ms = recMonths(value) || [];
    const nx = ms.includes(m) ? ms.filter((x) => x !== m) : [...ms, m];
    onChange({ ...value, months: nx.length ? nx : [m] });
  };
  return (
    <div className="field">
      <label>Quando</label>
      <Seg value={mode} onChange={setMode} grid
        items={[["month", "Ogni mese"], ["nmonths", "Ogni N mesi"], ["months", "Mesi scelti"], ["week", "A settimane"]]} />
      {mode === "nmonths" && (
        <div className="row" style={{ marginTop: 4, flexWrap: "wrap" }}>
          <span className="t-s dim">Ogni</span>
          <input className="inp sm num" style={{ width: 64 }} inputMode="numeric" value={value.every || 2} aria-label="Ogni quanti mesi"
            onChange={(e) => onChange({ ...value, every: clamp(+e.target.value.replace(/\D/g, "") || 2, 2, 120) })} />
          <span className="t-s dim">mesi, a partire dal</span>
          <input className="inp sm" type="date" style={{ width: 150 }} value={value.start || todayISO()} aria-label="Prima volta"
            onChange={(e) => e.target.value && onChange({ ...value, start: e.target.value })} />
        </div>
      )}
      {mode === "months" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 6, marginTop: 4 }}>
          {MESI.map((n, i) => (
            <button key={n} className={"chip" + ((recMonths(value) || []).includes(i + 1) ? " on" : "")}
              style={{ justifyContent: "center", padding: "7px 0" }} onClick={() => toggleMonth(i + 1)}>{n}</button>
          ))}
        </div>
      )}
      {mode === "week" && (
        <div className="row" style={{ marginTop: 4 }}>
          <span className="t-s dim">Ogni</span>
          <input className="inp sm num" style={{ width: 64 }} inputMode="numeric" value={value.every || 1}
            onChange={(e) => onChange({ ...value, every: clamp(+e.target.value.replace(/\D/g, "") || 1, 1, 52) })} />
          <span className="t-s dim">settimane, a partire dal</span>
          <input className="inp sm" type="date" style={{ width: 150 }} value={value.start || todayISO()}
            onChange={(e) => e.target.value && onChange({ ...value, start: e.target.value })} />
        </div>
      )}
      {withDay && mode !== "week" && mode !== "nmonths" && (
        <div className="row" style={{ marginTop: 4 }}>
          <span className="t-s dim">Il giorno</span>
          <input className="inp sm num" style={{ width: 64 }} inputMode="numeric" value={day}
            onChange={(e) => setDay(+e.target.value.replace(/\D/g, "") || 1)} />
          <span className="t-s faint">(1-28)</span>
        </div>
      )}
    </div>
  );
};
const MonthField = ({ value, onChange, placeholder, label, min }) => (
  <input className="inp sm" type="month" value={value || ""} placeholder={placeholder} aria-label={label} min={min}
    onChange={(e) => onChange(e.target.value || null)} />
);

/* ===================== ANELLO DI UNA STELLA ============================= */
const Ring = ({ p, color, size = 44, icon }) => {
  const r = size / 2 - 3, c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line-2)" strokeWidth="3" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={c} strokeDashoffset={c * (1 - clamp(p, 0, 1))} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dashoffset .6s ease" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color }}>
        <IcoOf k={icon} size={15} /></div>
    </div>
  );
};

/* ===================== CIELO STELLATO ================================== */
/* Il cielo della fascia blu, uguale nei tre tempi: un solo disegno su
   canvas, dietro ai dati. Stelle che respirano piano; quattro costellazioni
   a linee fini che si tracciano, restano un poco e svaniscono, a turno; una
   stella cadente ogni tanto. Nessun lavoro di React: un solo
   requestAnimationFrame, che si ferma quando l'app non e' in primo piano o
   la fascia e' fuori vista. Con "riduci movimento" il disegno resta fermo.
   Il tempo e' quello dell'orologio della pagina, cosi' passando da un tempo
   all'altro il cielo continua da dov'era. data-run dice se sta girando. */
const seeded = (n) => { let x = n; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; };
/* centro (in frazioni della fascia) e punti in px alla scala piena */
const CONSTELLATIONS = [
  { at: [.3, .58], pts: [[0, 24], [85, 0], [168, 36], [252, 12], [320, 50]] },
  { at: [.8, .15], pts: [[0, 0], [67, 38], [153, 20], [199, 78], [115, 102], [67, 38]] },
  { at: [.76, .8], pts: [[0, 42], [58, 8], [128, 36], [182, 0]] },
  { at: [.2, .9], pts: [[0, 28], [68, 0], [140, 40], [108, 78]] },
];
const SKY_CYCLE = 28000, SKY_STEP = 7000;
const NightSky = () => {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c && c.getContext ? c.getContext("2d") : null;
    if (!ctx) return undefined;
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    let reduce = !!(mq && mq.matches), seen = true, W = 0, H = 0, raf = 0, last = 0, stars = [], shapes = [], shoot = null, nextShoot = 0;
    const rs = seeded(11);
    const lay = () => {
      const r = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; if (W < 2 || H < 2) return;
      c.width = Math.round(W * d); c.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
      const rnd = seeded(7), n = clamp(Math.round(W * H / 2400), 36, 120);
      stars = Array.from({ length: n }, () => ({ x: rnd(), y: rnd(), r: .45 + rnd() * .75, a: .16 + rnd() * .46,
        p: rnd() * 6.28, w: 6.28 / (5 + rnd() * 9) }));
      /* su uno schermo largo le costellazioni stanno ai lati della colonna dei dati */
      const k = clamp(W / 1100, .5, 1), side = (W - 600) / 2;
      /* la cifra principale della fascia: una costellazione che le finirebbe sotto si sposta piu' in basso o piu' in alto, e se non c'e' posto resta appena accennata */
      const big = c.parentElement && c.parentElement.querySelector ? c.parentElement.querySelector(".big") : null, br = big ? big.getBoundingClientRect() : null;
      const zone = br && br.width > 2 ? { x0: br.left - r.left - 14, x1: br.right - r.left + 14, y0: br.top - r.top - 10, y1: br.bottom - r.top + 10 } : null;
      shapes = CONSTELLATIONS.map(({ at, pts }, i) => {
        const bw = Math.max(...pts.map((p) => p[0])) * k, bh = Math.max(...pts.map((p) => p[1])) * k;
        const fx = side > bw + 30 ? (at[0] < .5 ? side * (i === 0 ? .5 : .62) : W - side * (i === 1 ? .5 : .6)) : at[0] * W;
        const x0 = clamp(fx - bw / 2, 6, Math.max(6, W - bw - 6));
        let y0 = clamp(at[1] * H - bh / 2, 6, Math.max(6, H - bh - 6)), dim = 1;
        const hit = (y) => zone && x0 < zone.x1 && x0 + bw > zone.x0 && y < zone.y1 && y + bh > zone.y0;
        if (hit(y0)) {
          if (zone.y1 + bh <= H - 6) y0 = zone.y1; else if (zone.y0 - bh >= 6) y0 = zone.y0 - bh; else dim = .3;
        }
        const p = pts.map(([x, y]) => [x0 + x * k, y0 + y * k]);
        const seg = p.slice(1).map((q, j) => Math.hypot(q[0] - p[j][0], q[1] - p[j][1]));
        return { p, seg, len: seg.reduce((a, b) => a + b, 0), r: 1 + .4 * k, dim };
      });
    };
    const draw = (t, still) => {
      if (W < 2) return;
      ctx.clearRect(0, 0, W, H);
      stars.forEach((s2) => {
        const k = still ? .8 : .3 + .7 * (.5 + .5 * Math.sin(t / 1000 * s2.w + s2.p));
        ctx.fillStyle = `rgba(233,237,236,${(s2.a * k).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(s2.x * W, s2.y * H, s2.r, 0, 6.28); ctx.fill();
      });
      ctx.lineWidth = .7; ctx.lineCap = "round"; ctx.lineJoin = "round";
      shapes.forEach((sh, i) => {
        /* 0-22% si traccia, fino al 60% resta, al 75% e' svanita, poi riposa */
        const q = still ? .4 : ((t + i * SKY_STEP) % SKY_CYCLE) / SKY_CYCLE;
        const part = q < .22 ? q / .22 : 1;
        const al = sh.dim * (q < .22 ? .16 : q < .6 ? .16 - .05 * (q - .22) / .38 : q < .75 ? .11 * (1 - (q - .6) / .15) : 0);
        const nd = sh.dim * (q < .22 ? .2 + .35 * part : q < .6 ? .55 : q < .75 ? .55 - .35 * (q - .6) / .15 : .2);
        if (al > .004) {
          let left = sh.len * part;
          ctx.strokeStyle = `rgba(233,237,236,${al.toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(sh.p[0][0], sh.p[0][1]);
          for (let j = 0; j < sh.seg.length && left > 0; j++) {
            const f = Math.min(1, left / sh.seg[j]), a = sh.p[j], b = sh.p[j + 1];
            ctx.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); left -= sh.seg[j];
          }
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(233,237,236,${nd.toFixed(3)})`;
        sh.p.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, sh.r, 0, 6.28); ctx.fill(); });
      });
      if (shoot && !still) {
        const q = (t - shoot.t0) / 1100;
        if (q >= 1) shoot = null;
        else {
          const x = shoot.x - q * 200, y = shoot.y + q * 108, fade = Math.sin(q * Math.PI);
          const g = ctx.createLinearGradient(x, y, x + 64, y - 34);
          g.addColorStop(0, `rgba(240,214,170,${.6 * fade})`); g.addColorStop(1, "rgba(240,214,170,0)");
          ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 64, y - 34); ctx.stroke();
        }
      }
    };
    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 48) return;
      last = t;
      if (!nextShoot) nextShoot = t + 7000 + rs() * 8000;
      if (!shoot && t > nextShoot) { shoot = { t0: t, x: W * (.45 + rs() * .5), y: H * (.04 + rs() * .3) }; nextShoot = t + 12000 + rs() * 12000; }
      draw(t, false);
    };
    /* gira solo se serve: mai con "riduci movimento", mai in secondo piano, mai fuori vista */
    const run = () => {
      cancelAnimationFrame(raf); raf = 0;
      const go = !reduce && !document.hidden && seen;
      c.dataset.run = go ? "1" : "0";
      if (go) raf = requestAnimationFrame(loop); else if (reduce) draw(0, true);
    };
    const onSize = () => { lay(); draw(reduce ? 0 : performance.now(), reduce); };
    const onMq = () => { reduce = !!mq.matches; run(); };
    lay(); draw(reduce ? 0 : performance.now(), reduce); run();
    document.addEventListener("visibilitychange", run);
    if (mq) { if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq); }
    let ro = null, io = null;
    if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(onSize); ro.observe(c); } else window.addEventListener("resize", onSize);
    if (typeof IntersectionObserver !== "undefined") {
      /* "in vista" si misura dentro il contenitore che scorre, se c'e' */
      let root = c.parentElement;
      while (root && !/auto|scroll/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
      io = new IntersectionObserver((es) => { const e = es[es.length - 1]; seen = e.isIntersecting && e.intersectionRect.height > 1; run(); }, root ? { root } : undefined);
      io.observe(c);
    }
    return () => {
      cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", run);
      if (mq) { if (mq.removeEventListener) mq.removeEventListener("change", onMq); else if (mq.removeListener) mq.removeListener(onMq); }
      if (ro) ro.disconnect(); else window.removeEventListener("resize", onSize);
      if (io) io.disconnect();
    };
  }, []);
  return <canvas ref={ref} className="starsbg" aria-hidden="true" />;
};
/* La fascia blu: il cielo e, sopra, quello che le si mette dentro. Va da
   bordo a bordo; il contenuto (.skybody) sta nella colonna. */
const SkyBand = ({ children, cls }) => (
  <div className={"sky" + (cls ? " " + cls : "")}>
    <NightSky />
    <div className="skybody">{children}</div>
  </div>
);
/* La carta chiara sotto la fascia, nella colonna. */
const Paper = ({ children }) => <div className="paper">{children}</div>;
/* Larghezza di un contenitore, tenuta aggiornata: i grafici disegnano alla
   misura vera, senza ingrandire o rimpicciolire i caratteri. */
const useWidth = (fallback = 350) => {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const f = () => setW(el.clientWidth || 0);
    f();
    if (typeof ResizeObserver === "undefined") { window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }
    const ro = new ResizeObserver(f); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w > 40 ? w : fallback];
};

/* ============================ SPLASH ====================================
   La composizione della v14: un orizzonte curvo, una stella che lo ha
   superato, un campo di stelle con posizioni e respiri fissi, cosi' la
   scena e' identica a ogni avvio. Si chiude solo al tocco, e solo quando i
   dati locali sono stati letti. */
const SP_FIELD = [
  [232.9, 151.5, 1.36, .48, 8.8, 0.4], [95.0, 168.7, 1.38, .5, 8.4, 3.2],
  [8.9, 5.0, 1.48, .49, 6.9, 0.9], [3.0, 285.4, 1.17, .55, 6.7, 1.8],
  [376.6, 282.4, 1.89, .4, 6.2, 1.6], [319.2, 69.4, 1.92, .49, 7.1, 0.4],
  [119.3, 462.2, 1.67, .38, 4.3, 3.5], [57.7, 243.0, 1.45, .31, 5.0, 0.4],
  [106.8, 412.9, 1.26, .44, 7.0, 3.5], [191.6, 329.2, 1.66, .4, 6.7, 1.6],
  [288.2, 61.9, 1.29, .49, 7.7, 0.0], [214.8, 262.5, 1.29, .49, 8.4, 3.4],
  [124.8, 112.3, 1.09, .45, 8.7, 3.8], [349.9, 156.7, 1.41, .52, 7.7, 0.3],
  [13.2, 416.8, 2.1, .37, 6.7, 2.7], [51.0, 138.7, 2.02, .33, 6.5, 2.7],
  [261.7, 184.0, 1.18, .27, 7.2, 1.3], [48.7, 453.2, 1.17, .49, 8.8, 0.9],
];
const Splash = ({ onSkip, ready }) => {
  const [out, setOut] = useState(false);
  /* su uno schermo largo la scena sta tutta in altezza e continua ai lati:
     cielo e orizzonte sono disegnati oltre i bordi del riquadro 390 x 844 */
  const wide = useMedia("(min-width:600px)");
  const want = useRef(false);
  const leave = () => { setOut(true); setTimeout(onSkip, 420); };
  const go = () => { want.current = true; if (ready && !out) leave(); };
  useEffect(() => { if (ready && want.current && !out) leave(); }, [ready]); // eslint-disable-line
  return (
    <div className={"splash" + (out ? " out" : "")} onClick={go} role="button" aria-label="Entra">
      <svg viewBox="0 0 390 844" preserveAspectRatio={wide ? "xMidYMid meet" : "xMidYMid slice"} aria-hidden="true">
        <defs>
          <radialGradient id="spSky" gradientUnits="userSpaceOnUse" cx="309.5" cy="392" r="507">
            <stop offset="0" stopColor="#1B3348" /><stop offset=".55" stopColor="#0D1F2E" /><stop offset="1" stopColor="#040A11" />
          </radialGradient>
          <linearGradient id="spTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#02070C" stopOpacity=".8" /><stop offset=".58" stopColor="#02070C" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="spLeft" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="390" y2="0">
            <stop offset="0" stopColor="#02070C" stopOpacity=".42" /><stop offset=".56" stopColor="#02070C" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="spMass" gradientUnits="userSpaceOnUse" cx="309.5" cy="392" r="437">
            <stop offset="0" stopColor="#F6F9F8" /><stop offset=".36" stopColor="#E9EDEC" /><stop offset="1" stopColor="#CBD6DB" />
          </radialGradient>
          <radialGradient id="spRim" gradientUnits="userSpaceOnUse" cx="309.5" cy="392" r="312">
            <stop offset="0" stopColor="#E9EDEC" stopOpacity=".95" /><stop offset=".42" stopColor="#E9EDEC" stopOpacity=".3" /><stop offset="1" stopColor="#E9EDEC" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="spHalo" gradientUnits="userSpaceOnUse" cx="309.5" cy="392" r="101">
            <stop offset=".42" stopColor="#E8A867" stopOpacity=".17" /><stop offset=".72" stopColor="#E8A867" stopOpacity=".07" /><stop offset="1" stopColor="#E8A867" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="-1800" y="-400" width="3990" height="1644" fill="url(#spSky)" />
        <rect x="-1800" width="3990" height="844" fill="url(#spTop)" />
        <rect x="-1800" y="-400" width="3990" height="1644" fill="url(#spLeft)" />
        <g className="sp-fld">
          {SP_FIELD.map(([cx, cy, r, o, dur, del_], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} style={{ "--o": o, "--d": dur + "s", "--t": del_ + "s" }} />
          ))}
        </g>
        <circle className="sp-halo" cx="309.5" cy="392" r="101" fill="url(#spHalo)" />
        {/* il disco resta piatto: nessuna sfumatura, come nell'icona */}
        <circle className="sp-star" cx="309.5" cy="392" r="43" fill="#E8A867" />
        {/* l'orizzonte e' un disco intero: dentro il riquadro e' lo stesso arco di prima */}
        <circle className="sp-mass" cx="74.8" cy="936.6" r="520" fill="url(#spMass)" />
        <circle className="sp-atmo" cx="74.8" cy="936.6" r="521.4" />
        <circle className="sp-atmo2" cx="74.8" cy="936.6" r="525.5" />
      </svg>
      <div className="sp-text">
        <div className="sp-word">sestante</div>
        <div className="sp-tag">{TAGLINE}</div>
        <div className="sp-pv"><ShieldCheck size={12} /> {PRIVACY_SHORT}</div>
        <div className="sp-tap">tocca per continuare</div>
        <div className="sp-by">by <b>nautargo</b></div>
      </div>
    </div>
  );
};

/* ===================== GRAFICI ========================================== */
const GRID_STEPS = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];
const gridStep = (span) => GRID_STEPS.find((s) => span / s <= 5) || GRID_STEPS[GRID_STEPS.length - 1];
const smoothPath = (pts) => {
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  return d;
};
/* valori sull'asse: corti, con la k dalle migliaia ("500", "2k", "2,5k", "10k") */
const axK = (v) => (Math.abs(v) >= 1000
  ? new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1, useGrouping: false }).format(v / 1000) + "k"
  : new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: false }).format(v || 0));
/* La rotta: la linea nel cielo, con i segnalini delle Stelle. Linee di
   riferimento con i valori sull'asse; i mesi in basso, uno ogni tanto.
   Prende la larghezza del contenitore (o width) e l'altezza che le si da'. */
const ROUTE_TICK = { 6: 2, 12: 3, 24: 6 };
const RouteChart = ({ points, stars, sel, onSel, width, height = 150 }) => {
  const [box, bw] = useWidth();
  const W = width || bw, H = height, L = 38, R = 14, T = 12, B = 22;
  const vals = points.map((p) => p.v);
  let lo = Math.min(0, ...vals), hi = Math.max(0, ...vals);
  if (hi - lo < 1) hi = lo + 100;
  const step = gridStep(hi - lo);
  lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  const n = points.length - 1;
  const x = (i) => L + (i / Math.max(1, n)) * (W - L - R);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const pts = points.map((p, i) => [x(i), y(p.v)]);
  const path = smoothPath(pts);
  const area = pts.length ? path + ` L ${pts[pts.length - 1][0]} ${y(lo)} L ${pts[0][0]} ${y(lo)} Z` : "";
  const grid = []; for (let g = lo; g <= hi + .001; g += step) grid.push(g);
  const tick = ROUTE_TICK[n] || Math.max(1, Math.ceil(n / 4));
  const uid = useRef("g" + Math.random().toString(36).slice(2, 7)).current;
  return (
    <div className="rchart" ref={box}>
    <svg className="chart fixed" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Andamento previsto, mese per mese">
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9EDEC" stopOpacity=".16" /><stop offset="1" stopColor="#E9EDEC" stopOpacity=".02" />
        </linearGradient>
      </defs>
      {grid.map((g) => (
        <g key={g}>
          <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} stroke={g === 0 ? "var(--line-2)" : "var(--line)"} strokeDasharray={g === 0 ? "" : "2 4"} />
          <text className="ax" x={L - 6} y={y(g) + 3.5} textAnchor="end">{axK(g)}</text>
        </g>
      ))}
      <path d={area} fill={`url(#${uid})`} />
      <path d={path} fill="none" stroke="#E8A867" strokeWidth="2.2" strokeLinecap="round" />
      {points.map((p, i) => (i % tick === 0 || i === n) && (i === n || n - i >= tick * .6) ? (
        <text key={i} className="lbl mon" x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === n ? "end" : "middle"}
          dx={i === 0 ? -8 : i === n ? 8 : 0}>{String(p.label).replace("-", " ")}</text>
      ) : null)}
      {stars.map((s) => {
        const i = s.arriveM; if (i == null || i > points.length - 1) return null;
        const on = sel === s.f.id;
        return (
          <g key={s.f.id} className="mark" onClick={() => onSel(on ? null : s.f.id)} style={{ cursor: "pointer" }} role="button" aria-label={`${s.f.name}: arriva a ${String(points[i].label).replace("-", " ")}`}>
            <circle cx={x(i)} cy={pts[i][1]} r="13" fill="transparent" />
            <circle cx={x(i)} cy={pts[i][1]} r={on ? 10 : 7.5} fill={s.ok ? STAR_OK : STAR_LATE} opacity=".2" />
            <circle cx={x(i)} cy={pts[i][1]} r={on ? 5.5 : 4.5} fill={s.ok ? STAR_OK : STAR_LATE} stroke="#0B1A22" strokeWidth="1.5" />
            {on && <text className="lbl" x={clamp(x(i), L + 30, W - R - 30)} y={Math.max(11, pts[i][1] - 13)} textAnchor="middle" style={{ fill: "var(--ink)", fontWeight: 600, fontSize: 11 }}>{s.f.name}</text>}
          </g>
        );
      })}
      {pts.length > 0 && <circle cx={pts[0][0]} cy={pts[0][1]} r="3.5" fill="var(--nebbia)" />}
    </svg>
    </div>
  );
};
/* Passato: entrate e uscite per periodo, a barre affiancate. A sinistra,
   ferma, la colonna della media con l'asse; a destra i periodi, che
   scorrono in orizzontale e partono dal piu' recente. */
const PAST_SLOT = { w: 30, m: 34, y: 58 };
/* Istogramma del Passato. Tre altezze (preferenza del dispositivo): la
   maniglia sul bordo inferiore si trascina, col dito o col mouse, e si
   aggancia alla piu' vicina; un tocco passa alla successiva. Il massimo
   dell'asse segue le colonne che si vedono mentre si scorre. */
const HIST_H = [132, 184, 256];
const HIST_WORD = ["bassa", "media", "alta"];
/* height (px) vince sulle tre altezze: serve a chi mette il grafico in un
   riquadro di misura sua; la larghezza e' quella del contenitore. Se le
   colonne non riempiono lo spazio si allargano, fino a un certo punto. */
const PastChart = ({ cols, avg, gran, sel, onSel, h = 1, onH, height }) => {
  const hIdx = HIST_H[h] ? h : 1;
  const [dragH, setDragH] = useState(null);
  const [vis, setVis] = useState(null);
  const grab = useRef(null);
  const [avail, setAvail] = useState(0);
  const H = dragH != null ? dragH : (height || HIST_H[hIdx]), T = 12, B = 34, AX = 34, AVW = 52;
  const slot0 = PAST_SLOT[gran] || 34;
  const slot = cols.length && avail > cols.length * slot0 ? Math.min(slot0 * 2.2, avail / cols.length) : slot0, W = cols.length * slot;
  const seen = vis ? cols.slice(vis[0], vis[1] + 1) : cols;
  const hi0 = Math.max(1, ...seen.map((c) => Math.max(c.inv, c.outv)), avg ? Math.max(avg.inv, avg.outv) : 0);
  const step = gridStep(hi0); const hi = Math.ceil(hi0 / step) * step;
  const y = (v) => Math.max(2, T + (1 - v / hi) * (H - T - B));
  const grid = []; for (let g = 0; g <= hi + .001; g += step) grid.push(g);
  const bw = Math.min(11, slot * .3);
  const scr = useRef(null);
  const measure = useCallback(() => {
    const el = scr.current; if (!el || !el.clientWidth) return;
    setAvail(el.clientWidth);
    const a = Math.max(0, Math.min(cols.length - 1, Math.floor((el.scrollLeft + 1) / slot)));
    const b = Math.max(a, Math.min(cols.length - 1, Math.ceil((el.scrollLeft + el.clientWidth - 1) / slot) - 1));
    setVis((v) => (v && v[0] === a && v[1] === b ? v : [a, b]));
  }, [slot, cols.length]);
  useEffect(() => { const el = scr.current; if (el) el.scrollLeft = el.scrollWidth; measure(); }, [gran, cols.length, measure]);
  useEffect(() => {
    const el = scr.current;
    if (!el || typeof ResizeObserver === "undefined") { window.addEventListener("resize", measure); return () => window.removeEventListener("resize", measure); }
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);
  useEffect(() => { const el = scr.current; if (el) el.scrollLeft = el.scrollWidth; }, [slot]);
  const bars = (cx, c, dim) => (
    <>
      <rect className="hbar" x={cx - bw - 1} y={y(c.inv)} width={bw} height={Math.max(0, y(0) - y(c.inv))} fill="var(--pos)" rx="2" opacity={dim ? .62 : 1} />
      <rect className="hbar" x={cx + 1} y={y(c.outv)} width={bw} height={Math.max(0, y(0) - y(c.outv))} fill="var(--neg)" rx="2" opacity={dim ? .62 : 1} />
    </>
  );
  const avgOn = sel === "avg";
  const setH = (i) => { if (onH && i !== hIdx) onH(i); };
  const nearH = (px) => HIST_H.reduce((best, v, i) => (Math.abs(v - px) < Math.abs(HIST_H[best] - px) ? i : best), 0);
  const gDown = (e) => { grab.current = { y: e.clientY, h0: HIST_H[hIdx], moved: false, now: HIST_H[hIdx] };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* puntatore gia' rilasciato */ } };
  const gMove = (e) => { const g = grab.current; if (!g) return; const d = e.clientY - g.y;
    if (Math.abs(d) > 3) g.moved = true;
    if (g.moved) { g.now = clamp(g.h0 + d, HIST_H[0] - 16, HIST_H[2] + 24); setDragH(g.now); } };
  const gUp = () => { const g = grab.current; if (!g) return; grab.current = null; setDragH(null);
    setH(g.moved ? nearH(g.now) : (hIdx + 1) % HIST_H.length); };
  const gKey = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); setH(Math.min(2, hIdx + 1)); }
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); setH(Math.max(0, hIdx - 1)); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setH((hIdx + 1) % HIST_H.length); }
  };
  return (
    <>
    <div className={"pchart" + (dragH != null ? " drag" : "")} data-h={hIdx} data-hi={hi}>
      <svg className="chart fixed" width={AX + AVW} height={H} viewBox={`0 0 ${AX + AVW} ${H}`}>
        {grid.map((g) => (
          <g key={g}>
            <line x1={AX} x2={AX + AVW} y1={y(g)} y2={y(g)} stroke="var(--line)" strokeDasharray="2 4" />
            <text className="ax" x={AX - 5} y={y(g) + 3.5} textAnchor="end">{axK(g)}</text>
          </g>
        ))}
        {avg ? (
          <g className="avgcol" onClick={() => onSel("avg")} style={{ cursor: "pointer" }} role="button" aria-label="Media">
            <rect className={"colbg avg" + (avgOn ? " on" : "")} x={AX + 3.5} y={T - 4.5} width={AVW - 9} height={H - T + 2} rx="8" />
            {bars(AX + AVW / 2 - 1, avg)}
            <text className="lbl" x={AX + AVW / 2 - 1} y={H - 18} textAnchor="middle" style={{ fontWeight: 700, fill: avgOn ? "var(--ink)" : "var(--ink-2)" }}>{avg.proj ? "proiez." : "media"}</text>
            {avg.proj && <text className="lbl" x={AX + AVW / 2 - 1} y={H - 5} textAnchor="middle" style={{ fontSize: 9 }}>annua</text>}
          </g>
        ) : (
          <text className="lbl" x={AX + AVW / 2} y={H - 18} textAnchor="middle">media -</text>
        )}
        <line x1={AX + AVW - .5} x2={AX + AVW - .5} y1={T - 4} y2={H - B + 4} stroke="var(--line-2)" />
      </svg>
      <div className="scr" ref={scr} onScroll={measure}>
        <svg className="chart fixed cols" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {grid.map((g) => <line key={g} x1={0} x2={W} y1={y(g)} y2={y(g)} stroke="var(--line)" strokeDasharray="2 4" />)}
          {cols.map((c, i) => {
            const cx = slot * i + slot / 2, on = sel === i;
            return (
              <g key={c.key} onClick={() => onSel(i)} style={{ cursor: "pointer" }}>
                <rect className={"colbg" + (on ? " on" : "")} x={slot * i + 2.5} y={T - 4.5} width={slot - 5} height={H - T + 2} rx="8" />
                {bars(cx, c, sel != null && !on)}
                <text className="lbl" x={cx} y={H - 18} textAnchor="middle" style={{ fontWeight: on ? 700 : 400, fill: on ? "var(--ink)" : "var(--ink-3)" }}>{c.label}</text>
                {c.sub && <text className="lbl" x={cx} y={H - 5} textAnchor="middle" style={{ fontSize: 9 }}>{c.sub}</text>}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
    {onH && <div className={"hgrip" + (dragH != null ? " on" : "")} role="slider" tabIndex={0} aria-label="Altezza del grafico" aria-orientation="vertical"
      aria-valuemin={0} aria-valuemax={2} aria-valuenow={hIdx} aria-valuetext={HIST_WORD[hIdx]} title="Trascina per cambiare l'altezza del grafico"
      onPointerDown={gDown} onPointerMove={gMove} onPointerUp={gUp} onPointerCancel={gUp} onKeyDown={gKey}><i /></div>}
    </>
  );
};
/* Periodo scelto a mano: due colonne, con le linee di riferimento e i
   valori sull'asse come gli altri grafici. */
const PeriodBars = ({ inv, outv, width, height = 170 }) => {
  const [box, bw] = useWidth();
  const W = width || bw, H = height, T = 24, B = 26, L = 38, R = 8;
  const step = gridStep(Math.max(1, inv, outv) * 1.08);
  const hi = Math.max(step, Math.ceil(Math.max(1, inv, outv) * 1.08 / step) * step);
  const y = (v) => T + (1 - v / hi) * (H - T - B);
  const grid = []; for (let g = 0; g <= hi + .001; g += step) grid.push(g);
  const pw = W - L - R, bwid = Math.min(84, pw * .28);
  const col = [["Entrate", inv, "var(--pos)", L + pw * .3], ["Uscite", outv, "var(--neg)", L + pw * .72]];
  return (
    <div className="rchart" ref={box}>
    <svg className="chart fixed" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Entrate ${eur(inv)}, uscite ${eur(outv)}`}>
      {grid.map((g) => (
        <g key={g}>
          <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} stroke={g === 0 ? "var(--line-2)" : "var(--line)"} strokeDasharray={g === 0 ? "" : "2 4"} />
          <text className="ax" x={L - 6} y={y(g) + 3.5} textAnchor="end">{axK(g)}</text>
        </g>
      ))}
      {col.map(([l, v, c, cx]) => (
        <g key={l}>
          <rect className="hbar" x={cx - bwid / 2} y={y(v)} width={bwid} height={Math.max(0, y(0) - y(v))} rx="6" fill={c} />
          <text x={cx} y={y(v) - 7} textAnchor="middle" style={{ fontSize: 12, fill: "var(--ink)", fontWeight: 700 }}>{eur(v)}</text>
          <text className="lbl" x={cx} y={H - 7} textAnchor="middle" style={{ fontSize: 11.5 }}>{l}</text>
        </g>
      ))}
    </svg>
    </div>
  );
};

/* ============================ PRESENTE ================================== */
const useCountUp = (value, ms = 650) => {
  const [v, setV] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const a = from.current, b = value;
    if (a === b) return;
    const t0 = performance.now();
    let raf;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      setV(r2(a + (b - a) * e));
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = b;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return v;
};
/* La barra si riempie da sinistra verso destra, con una punta che ne dice
   il verso. Fondo: quanto hai speso nel mese. Stella: quanto hai messo da
   parte verso il traguardo. Il tocco sull'icona apre una spesa da qui. */
const meseLungo = (ym) => new Intl.DateTimeFormat("it-IT", { month: "long" }).format(ymDate(ym));
const estNote = (t) => (t && t.kind === "in" && t.est != null && Math.abs(t.est - t.amount) > 0.005 ? ` - stimati ${eur(t.est)}, arrivati ${eur(t.amount)}` : "");
/* spent e' lo speso nel ciclo di ricarica (E.spentC). comet: i dati della
   Cometa (cometInfo); invest: la riga di investSummary per un Fondo fuori conto. */
const FundRow = ({ f, bal, spent, per, star, comet, invest, fixedOver, onOpen, onQuick }) => {
  const c = colOf(f);
  const pz = f.state === "paused" ? "in pausa" : pauseLabel(f);
  let p = 0, meta, small, warn = false, tip = "Speso dalla ricarica", shown = bal, bar = true;
  if (invest) {
    bar = false; shown = invest.worth != null ? invest.worth : invest.paid;
    meta = invest.text;
    small = per > 0 ? (f.rule.kind === "percent" ? `${f.rule.value}% delle entrate` : `${eurK(per)} al mese`) : "fuori conto";
  } else if (comet) {
    const nx = comet.next;
    p = nx && nx.amount > 0 ? clamp(Math.max(bal, 0) / nx.amount, 0, 1) : 0;
    meta = nx ? <>prossima: {nx.name}, <span className="nw">{eur(nx.amount)} {aMese(ymOf(nx.date))}</span></> : comet.items.length ? "nessuna scadenza nei prossimi 12 mesi" : "nessuna voce ancora";
    small = comet.quota > 0 ? `${eurK(comet.quota)} al mese` : "quota a zero";
    tip = "Pronto per la prossima scadenza"; warn = bal < -0.005;
  } else if (star) {
    p = star.p;
    meta = star.need <= 0 ? "traguardo raggiunto" : starPhrase(star);
    small = `di ${eur(f.star.target)}`;
    warn = !star.ok && star.need > 0; tip = "Messo da parte verso il traguardo";
  } else {
    const base = Math.max(per || 0, (bal || 0) + (spent || 0), 0.01);
    p = clamp((spent || 0) / base, 0, 1);
    meta = spent > 0 ? `speso ${eur(spent)} dalla ricarica` : "niente speso dalla ricarica";
    small = per > 0 ? (f.rule.kind === "percent" ? `${f.rule.value}% delle entrate` : `${eurK(per)} al mese`) : "senza ricarica";
    warn = bal < -0.005 || !!fixedOver;
  }
  const g = star ? (star.ok ? STAR_OK : STAR_LATE) : warn && bal < -0.005 ? "var(--neg)" : c;
  return (
    <div className={"fund" + (warn ? " warn" : "") + (invest ? " inv" : "") + (comet ? " cmt" : "") + (star ? " str" : "")} role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => { if (e.key === "Enter") onOpen(); }}>
      {invest ? <div className="ico" style={{ background: c }}><IcoOf k={f.icon} size={18} /></div>
        : <button className="ico quick" style={{ background: c }} aria-label={`Spesa da ${f.name}`} onClick={(e) => { e.stopPropagation(); onQuick(); }}><IcoOf k={f.icon} size={18} /></button>}
      <div style={{ minWidth: 0 }}>
        <div className="nm"><span>{f.name}</span>
          {comet && <span className="tag comet">Cometa</span>}
          {pz && <span className="pz" title="Ricarica in pausa"><Pause size={12} />{pz === "in pausa" ? "" : pz}</span>}
          {fixedOver > 0 && <span className="tag warn">fisse {eurK(fixedOver)}</span>}
        </div>
        <div className={"meta" + (star ? "" : " mask")}>{meta}</div>
      </div>
      <div className={"val num mask" + (bal < -0.005 ? " neg" : "")}>{eur(shown)}<small>{small}</small></div>
      {bar && <div className="gauge" title={tip}><i style={{ width: (p * 100) + "%", background: g }} /><b style={{ left: (p * 100) + "%", color: g }} /></div>}
    </div>
  );
};
/* Entrate del mese: compare nel Presente solo quando serve. Un'entrata
   automatica appena arrivata si puo' correggere o confermare (dopo qualche
   giorno sparisce da sola); una "La registro io" mostra l'arrivato sulla stima. */
const IncomeBox = ({ cfg, txs, act, open }) => {
  const B = useMemo(() => incomeBox(cfg, txs), [cfg, txs]);
  if (!B.show) return null;
  const ym = ymOf(todayISO());
  const left = B.auto.reduce((m, a) => Math.max(m, a.left), 0);   /* giorni che restano all'entrata arrivata per ultima */
  return (
    <>
      <div className="sec incsec"><h2>Entrate di {meseLungo(ym)}</h2>
        <Hint to="entrate">Le entrate automatiche appena arrivate, da confermare o correggere, e quelle che registri tu, con l'arrivato sulla stima.</Hint>
        {B.auto.length > 0 && <span className="cnt">{left <= 0 ? "sparisce domani" : `sparisce fra ${left + 1} giorni`}</span>}</div>
      <div className="list incbox">
        {B.auto.map((a) => (
          <div key={a.tx.id} className="incard auto">
            <div className="hd">
              <div className="ico" style={{ background: colOf(a.income || { icon: "salary" }) }}><IcoOf k={a.income?.icon || "salary"} size={18} /></div>
              <div style={{ minWidth: 0 }}><div className="nm">{a.name}</div>
                <div className="meta">entrato il {+a.date.slice(8, 10)}, come da stima</div></div>
              <div className="val num mask">{eur(a.amount)}</div>
            </div>
            <div className="cmd">
              <button className="btn ghost sm" onClick={() => open({ type: "incomeFix", txId: a.tx.id })}>Correggi l'importo</button>
              <button className="btn txt sm" onClick={() => act.incomeOk(a.tx.id)}>Va bene così</button>
            </div>
          </div>
        ))}
        {B.manual.map((m) => (
          <div key={m.income.id} className="incard man">
            <div className="hd">
              <div className="ico" style={{ background: colOf(m.income) }}><IcoOf k={m.income.icon} size={18} /></div>
              <div style={{ minWidth: 0 }}><div className="nm">{m.name}</div>
                <div className="meta mask">{m.text}</div>
                <div className="bar"><i style={{ width: (m.p * 100) + "%", background: m.done ? "var(--pos)" : colOf(m.income) }} /></div></div>
              <div className="val num mask">{eur(m.got)}<small>{m.txs.length === 1 ? "1 incasso" : `${m.txs.length} incassi`}</small></div>
            </div>
            <div className="cmd">
              <button className="btn ghost sm" onClick={() => open({ type: "incasso", id: m.income.id })}><Plus size={15} /> Aggiungi incasso</button>
              <button className="btn txt sm" disabled={m.txs.length === 0} onClick={() => open({ type: "cat", kind: "in", id: m.income.id, name: m.name, test: (d) => ymOf(d) === ym, long: ymLong(ym) })}>Vedi gli incassi</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};
const SuggestRail = ({ list, taken, onPick }) => {
  const left = list.filter((x) => !taken.includes(x.name));
  if (!left.length) return null;
  return (
    <div className="rail" style={{ paddingTop: 8 }}>
      {left.map((x) => (
        <button key={x.name} className="chip" onClick={() => onPick(x)}>
          <span style={{ color: ICONS[x.icon].color, display: "grid" }}><IcoOf k={x.icon} size={14} /></span>
          {x.name}<span className="pl"><Plus size={14} /></span>
        </button>
      ))}
    </div>
  );
};
/* Presente in due pezzi che stanno anche da soli: PresentHero (quello che
   va nella fascia blu: Riserva, nei Fondi, in tutto, Fai il Punto) e
   PresentBody (la carta: Piano del mese, avvisi, entrate, Fondi, Stelle,
   Investimenti). PresentView li mette uno sopra l'altro per il telefono. */
const PresentHero = ({ cfg, E, lastPoint, act, open }) => {
  const resAnim = useCountUp(E.res);
  const daysPoint = lastPoint ? daysBetween(lastPoint, todayISO()) : null;
  const pointDue = daysPoint == null || daysPoint > 30;
  return (
    <>
      <div className="lbl">
        <button className="row" style={{ gap: 6, color: "inherit" }} onClick={() => open({ type: "reserve" })}>
          <Anchor size={13} /> Riserva <ChevronRight size={13} style={{ opacity: .6 }} /></button>
        <Hint dark to="riserva">Il conto dove arrivano le entrate. Riempie Fondi e Stelle; quello che resta è libero.</Hint>
        <div className="grow" />
        <EyeBtn hide={cfg.hide} onToggle={act.toggleHide} dark />
      </div>
      <button className={"big num mask" + (E.res < -0.005 ? " neg" : "")} aria-label={"Riserva " + eur(E.res)} onClick={() => open({ type: "reserve" })}>{eur(resAnim)}</button>
      <div className="sub">
        <span>nei Fondi <b className="num mask">{eur(E.inFunds)}</b></span>
        <span>in tutto <b className="num mask">{eur(E.netWorth)}</b></span>
      </div>
      <button className={"pointbtn" + (pointDue ? " due" : "")} onClick={() => open({ type: "point" })}>
        <Scale size={17} />
        <b>Fai il Punto</b>
        <small>{daysPoint == null ? "mai fatto" : daysPoint === 0 ? "fatto oggi" : daysPoint === 1 ? "ieri" : `${daysPoint} giorni fa`}</small>
      </button>
    </>
  );
};
const PresentBody = ({ cfg, E, F, txs, freq, lastRefill, act, open }) => {
  const all = orderFunds(cfg.funds, freq);
  /* tre sezioni: Fondi, Stelle (con la Cometa), Investimenti (i fuori conto) */
  const funds = all.filter((f) => !f.star && !isComet(f) && !isOut(f));
  const stars = all.filter((f) => (f.star || isComet(f)) && !isOut(f));
  const inv = investSummary(cfg, E);
  const comet = cometInfo(cfg, E);
  const cl = { ...DEFAULT_CFG.collapsed, ...(cfg.collapsed || {}) };
  const planOpen = !cl.plan;
  const pct = F.income > 0 ? Math.round((F.totalRefill / F.income) * 100) : null;
  const badStars = F.stars.filter((s) => !s.ok && s.need > 0);
  const negFunds = funds.filter((f) => (E.bal[f.id] || 0) < -0.005);
  const fundsTot = r2(funds.reduce((s, f) => s + (E.bal[f.id] || 0), 0));
  const starsTot = r2(stars.reduce((s, f) => s + (E.bal[f.id] || 0), 0));
  const left = F.resDelta;
  const ratio = F.income > 0 ? clamp(F.totalRefill / F.income, 0, 1) : (F.totalRefill > 0 ? 1 : 0);
  const tone = F.income <= 0 && F.totalRefill <= 0 ? "var(--ink-3)"
    : left < -0.005 ? "var(--neg)" : left < F.income * .1 ? "var(--ottone-ink)" : "var(--pos)";
  const nextRefill = refillDates(cfg, lastRefill && lastRefill > todayISO() ? lastRefill : todayISO(), isoAt(3, 28))[0];
  return (
    <>
      {/* Piano del mese: il tocco apre e chiude il dettaglio, la freccia apre il Piano */}
      <div className={"plancard" + (planOpen ? " open" : " closed")} role="button" tabIndex={0} aria-expanded={planOpen} onClick={() => act.toggleSection("plan")}
        onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) act.toggleSection("plan"); }}>
        <div className="top"><Compass size={15} style={{ color: "var(--act)", flex: "none" }} /><b>Piano del mese</b>
          <Hint to="piano">Il bilancio del mese: entrate stimate, assegnazioni, margine libero. Tocca per vedere il dettaglio; la freccia apre il Piano.</Hint>
          <div className="grow" />
          {planOpen ? <span className="t-xs faint">{nextRefill ? `ricarica il ${dayShort(nextRefill)}` : ""}</span>
            : <span className="free"><span><i className="lg">restano </i>liberi</span><em className="num mask" style={{ color: tone }}>{eur(left)}</em></span>}
          <button className="go" aria-label="Apri il Piano" onClick={(e) => { e.stopPropagation(); open({ type: "plan" }); }}><ChevronRight size={17} /></button></div>
        {planOpen ? (<>
          <div className="cols">
            <div><span>Entrano</span><em className="num mask">{eur(F.income)}</em></div>
            <div><span>Assegnati</span><em className="num mask">{eur(F.totalRefill)}</em></div>
            <div><span>Restano liberi</span><em className="num mask" style={{ color: tone }}>{eur(left)}</em></div>
          </div>
          <div className="bar"><i style={{ width: (ratio * 100) + "%", background: tone }} /></div>
          <div className="barl">{pct == null ? "nessuna entrata stimata" : `assegnato ${pct}% delle entrate`}</div>
        </>) : (
          <div className="mini">
            <span>entrano <b className="num mask">{eur(F.income)}</b></span>
            <span>assegnati <b className="num mask">{eur(F.totalRefill)}</b></span>
            {nextRefill && <span>ricarica il {dayShort(nextRefill)}</span>}
          </div>
        )}
      </div>

      <div className="alerts" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {E.res < -0.005 && (
          <div className="alert"><AlertTriangle size={16} />
            <div><b>Riserva sotto zero.</b> Mancano {eur(Math.abs(E.res))}: riduci le assegnazioni nel Piano o registra un'entrata.</div></div>
        )}
        {F.income > 0 && left < -0.005 && E.res >= 0 && (
          <div className="alert"><AlertTriangle size={16} />
            <div>Assegni {eur(-left)} in più di quanto entra: la Riserva scende ogni mese.</div></div>
        )}
      </div>

      <IncomeBox cfg={cfg} txs={txs} act={act} open={open} />

      <SectionHead title="Fondi" open={!cl.funds} cnt={<>{funds.length} - <span className="num mask">{eur(fundsTot)}</span></>}
        hint={<Hint to="fondo">Buste da cui escono le spese. La barra si riempie con lo speso dall'ultima ricarica; tocca l'icona per una spesa.</Hint>}
        warn={negFunds.length > 0} onToggle={() => act.toggleSection("funds")} onAdd={() => open({ type: "fundEdit" })} />
      {!cl.funds && (funds.length === 0 ? (
        <>
          <div className="pad"><div className="empty">Nessun Fondo ancora. Le spese escono da qui: crea una busta per ogni cosa che vuoi tenere sotto controllo.</div></div>
          <SuggestRail list={SUGGEST} taken={[]} onPick={(x) => open({ type: "fundEdit",
            draft: { name: x.name, icon: x.icon, color: ICONS[x.icon].color, value: x.value } })} />
        </>
      ) : (
        <div className="list">
          {funds.map((f) => (
            <FundRow key={f.id} f={f} bal={E.bal[f.id] || 0} spent={(E.spentC || E.spentM)[f.id] || 0} per={F.monthly(f)}
              fixedOver={(F.fixedBy[f.id] || 0) > F.monthly(f) + 0.005 ? F.fixedBy[f.id] : 0}
              onOpen={() => open({ type: "fund", id: f.id })} onQuick={() => open({ type: "add", fundId: f.id })} />
          ))}
        </div>
      ))}

      <SectionHead title="Stelle" open={!cl.stars}
        hint={<Hint to={comet ? "cometa" : "stella"}>Fondi con un traguardo e una data. La barra si riempie verso il traguardo. La Cometa raccoglie le spese che tornano.</Hint>}
        cnt={<>{stars.length}{starsTot > 0 && <> - <span className="num mask">{eur(starsTot)}</span></>}{badStars.length ? ` - ${badStars.length} in ritardo` : ""}</>}
        warn={badStars.length > 0} onToggle={() => act.toggleSection("stars")} onAdd={() => open(comet ? { type: "fundEdit", star: true } : { type: "starNew" })} />
      {!cl.stars && (stars.length === 0 ? (
        <>
          <div className="pad"><div className="empty">Nessuna Stella. Una Stella è un Fondo con un traguardo e una data: l'app ti dice ogni giorno se ci arrivi.</div></div>
          <SuggestRail list={SUGGEST_STARS} taken={[]} onPick={(x) => open({ type: "fundEdit", star: true,
            draft: { name: x.name, icon: x.icon, color: ICONS[x.icon].color, value: x.value, target: x.target, months: x.months } })} />
        </>
      ) : (
        <div className="list">
          {stars.map((f) => (
            <FundRow key={f.id} f={f} bal={E.bal[f.id] || 0} star={F.stars.find((s) => s.f.id === f.id)} comet={isComet(f) ? comet : null}
              onOpen={() => open({ type: "fund", id: f.id })} onQuick={() => open({ type: "add", fundId: f.id })} />
          ))}
        </div>
      ))}

      {inv.any && (<>
        <SectionHead title="Investimenti" open={!cl.invest}
          hint={<Hint to="investimenti">Fondi fuori conto: soldi versati altrove. Non entrano in "in tutto" né nel Punto. Il valore di oggi lo scrivi tu.</Hint>}
          cnt={<>{inv.rows.length} - {inv.valued ? "vale" : "versato"} <span className="num mask">{eur(inv.valued ? inv.worth : inv.paid)}</span></>}
          onToggle={() => act.toggleSection("invest")} onAdd={() => open({ type: "fundEdit", draft: { out: true, icon: "gain" } })} />
        {!cl.invest && (
          <div className="list invest">
            {inv.rows.map((x) => (
              <FundRow key={x.f.id} f={x.f} bal={x.paid} invest={x} per={F.monthly(x.f)}
                onOpen={() => open({ type: "fund", id: x.f.id })} onQuick={() => {}} />
            ))}
          </div>
        )}
      </>)}
    </>
  );
};
const PresentView = (p) => (
  <>
    <SkyBand cls="s-present"><PresentHero {...p} /></SkyBand>
    <Paper><PresentBody {...p} /></Paper>
  </>
);

/* ============================= PASSATO ==================================
   Settimane, mesi, anni, oppure un periodo scelto da giorno a giorno. */
const GRANS = [["w", "Settimane"], ["m", "Mesi"], ["y", "Anni"], ["c", "Periodo"]];
const AVG_WORD = { w: "Media settimanale", m: "Media mensile", y: "Media annua" };
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
const mondayOf = (s) => { const d = parseISO(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
function pastCols(gran) {
  const out = [];
  if (gran === "m") for (let i = 23; i >= 0; i--) {
    const ym = ymAt(-i);
    out.push({ key: ym, label: ymShort(ym), sub: i === 23 || ym.slice(5) === "01" ? ym.slice(0, 4) : "", test: (d) => ymOf(d) === ym, long: ymLong(ym) });
  } else if (gran === "y") for (let i = 4; i >= 0; i--) {
    const y = String(new Date().getFullYear() - i);
    out.push({ key: y, label: y, test: (d) => d.slice(0, 4) === y, long: "anno " + y });
  } else {
    const m0 = mondayOf(todayISO());
    for (let i = 25; i >= 0; i--) {
      const a = addDays(m0, -7 * i), b = addDays(a, 6);
      out.push({ key: a, label: `${+a.slice(8)}/${+a.slice(5, 7)}`, sub: i === 25 || +a.slice(8) <= 7 ? ymShort(ymOf(a)) : "",
        test: (d) => d >= a && d <= b, long: `settimana dal ${dayShort(a)} al ${dayShort(b)}` });
    }
  }
  return out.map((c) => ({ ...c, inv: 0, outv: 0 }));
}
/* Media del Passato (1.11): solo periodi completi, escluso quello in corso,
   nella stessa unita' del grafico. gran "w": ultime n settimane (da lunedi'
   a domenica); "m": ultimi n mesi; "y": ultimi n anni. Un periodo conta solo
   se e' tutto dentro lo storico: quello del primo movimento conta se il
   movimento cade nel suo primo giorno. Rende la media per periodo (inv,
   outv), su quanti periodi (n) e fra quali date. Per gli anni, senza un
   anno completo, rende la proiezione annua: media mensile per 12 (proj
   vero, label "proiezione annua"). null se non c'e' nemmeno un periodo. */
const AVG_OPTS = { w: [4, 8, 13, 26], m: [3, 6, 12, 24], y: [1, 2, 3, 5] };
function avgPast(flows, gran, n, today) {
  const t0 = today || todayISO();
  const first = flows.reduce((m, t) => (!m || t.date < m ? t.date : m), null);
  if (!first) return null;
  const g = gran === "w" || gran === "y" ? gran : "m";
  const want = Math.max(1, Math.round(n || AVG_OPTS[g][0]));
  /* i periodi completi, dal piu' recente indietro: [inizio, fine] */
  const per = [];
  if (g === "w") { let a = addDays(mondayOf(t0), -7); for (let i = 0; i < want && a >= first; i++, a = addDays(a, -7)) per.push([a, addDays(a, 6)]); }
  else if (g === "m") { let ym = ymAdd(ymOf(t0), -1); for (let i = 0; i < want && `${ym}-01` >= first; i++, ym = ymAdd(ym, -1)) per.push([`${ym}-01`, monthEnd(ym)]); }
  else { let y = +t0.slice(0, 4) - 1; for (let i = 0; i < want && `${y}-01-01` >= first; i++, y -= 1) per.push([`${y}-01-01`, `${y}-12-31`]); }
  if (!per.length) {
    if (g !== "y") return null;
    const m = avgPast(flows, "m", 12, t0);
    return m && { ...m, gran: "y", inv: r2(m.inv * 12), outv: r2(m.outv * 12), asked: want, proj: true, months: m.n, n: 0, label: "proiezione annua" };
  }
  const from = per[per.length - 1][0], to = per[0][1];
  let inv = 0, outv = 0;
  flows.forEach((t) => { if (t.date < from || t.date > to) return; if (t.kind === "in") inv += t.amount; else if (t.kind === "out") outv += t.amount; });
  return { key: "avg", gran: g, inv: r2(inv / per.length), outv: r2(outv / per.length), n: per.length, asked: want, short: per.length < want,
    from, to, proj: false, label: AVG_WORD[g].toLowerCase(), test: (d) => d >= from && d <= to };
}
/* Cerca del Passato (1.11): funzione pura. Cerca fra entrate e uscite (e
   fra le modifiche al Piano, la Storia) le parole di q: ognuna deve stare
   nella nota, nel nome del Fondo o dell'entrata, oppure essere l'importo
   ("25" trova 25,00 e 25,50; "25,5" trova 25,50; "1.200" trova 1.200,00).
   Filtri: periodo (test, oppure from e to; niente = tutto), tipo ("all",
   "in", "out", "log"), voce (codice di un Fondo o di un'entrata, RES_KEY
   per le spese dalla Riserva, "_" per le entrate extra). Rende le righe in
   ordine di data, dalla piu' recente (asc: dalla piu' vecchia), e in testa
   quanti movimenti, entrate, uscite e saldo dei trovati. */
const SEARCH_TYPES = [["all", "Tutto"], ["in", "Entrate"], ["out", "Uscite"], ["log", "Modifiche al Piano"]];
const plainTxt = (x) => String(x == null ? "" : x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function searchPast(cfg, txs, opt) {
  const o = opt || {};
  const type = ["in", "out", "log"].includes(o.type) ? o.type : "all";
  const voce = o.voce || null;
  const inPer = (d) => (o.test ? !!o.test(d) : (!o.from || d >= o.from) && (!o.to || d <= o.to));
  const words = plainTxt(o.q).split(/\s+/).filter(Boolean);
  const fOf = (id) => (cfg.funds || []).find((f) => f.id === id) || null;
  const lOf = (id) => (cfg.incomes || []).find((l) => l.id === id) || null;
  const hit = (texts, amount) => words.every((w) => {
    if (texts.some((x) => x.includes(w))) return true;
    if (amount == null || !/^\d[\d.]*(,\d*)?$/.test(w)) return false;
    const n = w.replace(/\./g, ""), p = r2(Math.abs(amount)).toFixed(2).replace(".", ",");
    return n.includes(",") ? p.startsWith(n) : p.split(",")[0] === n;
  });
  const rows = [];
  let inv = 0, outv = 0, n = 0, logs = 0;
  if (type !== "log") (txs || []).forEach((t) => {
    if (t.kind !== "in" && t.kind !== "out") return;
    if (type !== "all" && t.kind !== type) return;
    if (!inPer(t.date)) return;
    const key = t.kind === "out" ? (t.fundId || RES_KEY) : (t.incomeId && lOf(t.incomeId) ? t.incomeId : "_");
    if (voce && key !== voce) return;
    const f = t.kind === "out" ? fOf(t.fundId) : null, l = t.kind === "in" ? lOf(t.incomeId) : null;
    const sub = t.kind === "out" ? (f ? f.name : t.fundId ? "Fondo eliminato" : "Dalla Riserva") : (l ? l.name : "Entrata extra");
    const name = t.note || (t.kind === "out" ? "Spesa" : sub);
    if (!hit([plainTxt(t.note), plainTxt(sub)], t.amount)) return;
    rows.push({ k: "tx", id: t.id, date: t.date, ord: t.seq || 0, kind: t.kind, amount: t.amount, name, sub, f, l, t });
    n += 1; if (t.kind === "in") inv += t.amount; else outv += t.amount;
  });
  if (type === "all" || type === "log") (cfg.log || []).forEach((x, i) => {
    const date = iso(new Date(x.at));
    if (!inPer(date)) return;
    if (voce && x.ref !== voce) return;
    const f = fOf(x.ref), l = f ? null : lOf(x.ref);
    if (!hit([plainTxt(x.text), plainTxt(f ? f.name : l ? l.name : "")], null)) return;
    rows.push({ k: "log", id: x.id, date, ord: i, kind: "log", text: x.text, ref: x.ref || null, f, l, x });
    logs += 1;
  });
  const dir = o.asc ? 1 : -1;
  rows.sort((a, b) => dir * (a.date.localeCompare(b.date) || (a.k === b.k ? a.ord - b.ord : a.k === "log" ? 1 : -1)));
  return { rows, n, inv: r2(inv), outv: r2(outv), saldo: r2(inv - outv), logs, words };
}
/* le voci fra cui filtrare: Fondi e entrate, piu' Riserva ed extra */
const searchVoci = (cfg) => ({
  funds: [...(cfg.funds || []).map((f) => [f.id, f.name + (f.state === "closed" ? " (chiuso)" : "")]), [RES_KEY, "Dalla Riserva"]],
  incomes: [...(cfg.incomes || []).map((l) => [l.id, l.name]), ["_", "Entrate extra"]],
});
const AVG_START = { w: 13, m: 12, y: 3 };
const AVG_LEAD = { w: "Media delle ultime", m: "Media degli ultimi", y: "Media degli ultimi" };
const AVG_UNIT = { w: ["settimana", "settimane"], m: ["mese", "mesi"], y: ["anno", "anni"] };
/* "ultimi 12 mesi", "ultima settimana": su quanti periodi completi */
const avgSpan = (g, n) => { const fem = g === "w"; return n === 1 ? `${fem ? "ultima" : "ultimo"} ${AVG_UNIT[g][0]}` : `${fem ? "ultime" : "ultimi"} ${n} ${AVG_UNIT[g][1]}`; };
const avgTitle = (a) => (!a ? "" : a.proj ? `Proiezione annua, media di ${a.months === 1 ? "un mese" : a.months + " mesi"} per 12`
  : `${AVG_WORD[a.gran]}, ${avgSpan(a.gran, a.n)}${a.short ? ` (non ce ne sono ${a.asked} ${a.gran === "w" ? "complete" : "completi"})` : ""}`);
/* Passato in tre pezzi. usePast tiene scelte e conti (unita', colonna,
   media, periodo, vista) e li passa a PastHero (fascia blu: periodo scelto,
   saldo, entrate e uscite, selettore, istogramma) e a PastBody (carta:
   Cerca, per voce o in elenco). Chi li usa separati chiama usePast una
   volta e da' lo stesso P a tutti e due. */
const usePast = (cfg, txs) => {
  const [view, setView] = useState("cat");
  const [shown, setShown] = useState(30);
  const [gran, setGran] = useState("m");
  const [sel, setSel] = useState(null);
  const [avgNs, setAvgNs] = useState(AVG_START);
  const avgN = avgNs[gran] || AVG_START.m;
  const [from, setFrom] = useState(todayISO().slice(0, 8) + "01");
  const [to, setTo] = useState(todayISO());
  const flows = useMemo(() => txs.filter((t) => t.kind === "in" || t.kind === "out"), [txs]);
  const cols = useMemo(() => {
    if (gran === "c") return [];
    const out = pastCols(gran);
    flows.forEach((t) => { const c = out.find((x) => x.test(t.date)); if (!c) return;
      if (t.kind === "in") c.inv = r2(c.inv + t.amount); else c.outv = r2(c.outv + t.amount); });
    return out;
  }, [flows, gran]);
  /* media dei soli periodi completi, nell'unita' del grafico; k porta i
     totali della finestra al valore per periodo (per l'elenco per voce) */
  const avg = useMemo(() => { if (gran === "c") return null; const a = avgPast(flows, gran, avgN);
    return a && { ...a, k: a.proj ? 12 / a.months : 1 / a.n }; }, [flows, avgN, gran]);
  const custom = useMemo(() => {
    if (gran !== "c") return null;
    const a = from <= to ? from : to, b = from <= to ? to : from;
    let inv = 0, outv = 0;
    flows.forEach((t) => { if (t.date < a || t.date > b) return; if (t.kind === "in") inv += t.amount; else outv += t.amount; });
    return { key: "c", inv: r2(inv), outv: r2(outv), test: (d) => d >= a && d <= b, long: `dal ${dayShort(a)} al ${dayShort(b)}` };
  }, [flows, gran, from, to]);
  const avgLong = avgTitle(avg);
  const cur = gran === "c" ? custom
    : sel === "avg" && avg ? { ...avg, long: avgLong }
    : cols[sel == null || sel === "avg" || sel >= cols.length ? cols.length - 1 : sel];
  const k = cur.k || 1;
  const cats = useMemo(() => {
    const o = {}, inc = {};
    flows.forEach((t) => {
      if (!cur.test(t.date)) return;
      if (t.kind === "out") { const key = t.fundId || RES_KEY; o[key] = (o[key] || 0) + t.amount; }
      else { const key = t.incomeId || "_"; inc[key] = (inc[key] || 0) + t.amount; }
    });
    const outs = Object.entries(o).map(([id, v]) => ({ id, v: r2(v * k), f: cfg.funds.find((f) => f.id === id),
      name: id === RES_KEY ? "Dalla Riserva" : cfg.funds.find((f) => f.id === id)?.name || "Fondo eliminato" })).sort((a, b) => b.v - a.v);
    const ins = Object.entries(inc).map(([id, v]) => ({ id, v: r2(v * k), l: cfg.incomes.find((f) => f.id === id),
      name: id === "_" ? "Entrate extra" : cfg.incomes.find((f) => f.id === id)?.name || "Entrata" })).sort((a, b) => b.v - a.v);
    return { outs, ins };
  }, [flows, cur, cfg, k]);
  const isAvg = cur.key === "avg";
  /* elenco cronologico del periodo scelto, dal piu' recente */
  const chrono = useMemo(() => (view === "time" ? flows.filter((t) => cur.test(t.date))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.seq || 0) - (a.seq || 0)) : []), [view, flows, cur]);
  const long = isAvg ? avgLong : cur.long;
  return { view, setView, shown, setShown, gran, setGran, sel, setSel, avgN, setAvgN: (n) => setAvgNs((o) => ({ ...o, [gran]: n })),
    from, setFrom, to, setTo, cols, avg, custom, cur, cats, isAvg, chrono, long,
    title: long ? long.charAt(0).toUpperCase() + long.slice(1) : "" };
};
/* chartH: altezza in px dell'istogramma, per chi lo mette in un riquadro di
   misura sua (allora la maniglia non c'e'); senza, valgono le tre altezze. */
const PastHero = ({ P, cfg, act, open, chartH }) => {
  const { gran, cur, avg, cols, sel, isAvg } = P;
  const saldo = r2(cur.inv - cur.outv);
  const histH = normUi(cfg.ui).histH;
  return (
    <>
      <div className="lbl">
        <Landmark size={13} /> <span className="per">{P.title}</span>
        <Hint dark to="passato">Entrate e spese registrate. Tocca una colonna, poi una voce per vedere e correggere i movimenti.</Hint>
        <div className="grow" />
        <button className="icobtn" aria-label="Esporta i movimenti" onClick={() => open({ type: "export" })}><FileSpreadsheet size={18} /></button>
        {act && <EyeBtn hide={cfg.hide} onToggle={act.toggleHide} dark />}
      </div>
      <div className={"big num mask" + (saldo < -0.005 ? " neg" : "")} aria-label={"Saldo " + eur(saldo)}>{saldo < -0.005 ? "-" : "+"}{eur(Math.abs(saldo))}</div>
      <div className="sub">
        {isAvg && <span>{cur.proj ? "Saldo annuo" : "Saldo medio"}</span>}
        <span><i className="k" style={{ background: "var(--pos)" }} />entrate <b className="num mask">{eur(cur.inv)}</b></span>
        <span><i className="k" style={{ background: "var(--neg)" }} />uscite <b className="num mask">{eur(cur.outv)}</b></span>
      </div>
      <div className="granseg"><Seg value={gran} onChange={(g) => { P.setGran(g); P.setSel(null); }} items={GRANS} /></div>
      {gran !== "c" ? (
        <div className="row avgsel">
          <span className="t-xs dim">{AVG_LEAD[gran]}</span>
          <Pills value={P.avgN} onChange={P.setAvgN} items={AVG_OPTS[gran].map((n) => [n, String(n)])} />
          <span className="t-xs dim">{AVG_UNIT[gran][1]}</span>
          <Hint dark to="passato">Il tuo ritmo medio per {AVG_UNIT[gran][0]}. Conta solo {gran === "w" ? "le settimane complete" : gran === "y" ? "gli anni completi" : "i mesi completi"}: {gran === "w" ? "quella" : "quello"} in corso resta fuori.{gran === "y" ? " Senza un anno completo vedi la proiezione annua: la media mensile per 12." : ""}</Hint>
          {avg && avg.proj && <span className="tag proj">proiezione annua</span>}
          {avg && !avg.proj && avg.short && <span className="t-xs faint avgshort">per ora {avg.n === 1 ? (gran === "w" ? "una sola" : "uno solo") : avg.n}</span>}
        </div>
      ) : (
        <div className="row perdates">
          <div className="field grow"><label htmlFor="pdal">Dal</label><input id="pdal" className="inp sm" type="date" value={P.from} max={todayISO()} onChange={(e) => e.target.value && P.setFrom(e.target.value)} /></div>
          <div className="field grow"><label htmlFor="pal">Al</label><input id="pal" className="inp sm" type="date" value={P.to} max={todayISO()} onChange={(e) => e.target.value && P.setTo(e.target.value)} /></div>
        </div>
      )}
      <div className="skychart mask">
        {gran === "c" ? <PeriodBars inv={P.custom.inv} outv={P.custom.outv} height={chartH || 150} />
          : <PastChart cols={cols} avg={avg} gran={gran} sel={sel == null ? cols.length - 1 : sel} onSel={P.setSel} h={histH} height={chartH}
              onH={act && !chartH ? (i) => act.setUi({ histH: i }) : null} />}
      </div>
    </>
  );
};
const PastBody = ({ P, cfg, open }) => {
  const { view, shown, cur, cats, isAvg, chrono } = P;
  const fOf = (id) => cfg.funds.find((f) => f.id === id), lOf = (id) => cfg.incomes.find((l) => l.id === id);
  return (
    <>
      <div className="pad pasttools">
        <button className="cercabtn" aria-label="Cerca nei movimenti" onClick={() => open({ type: "search", test: cur.test, long: P.long })}>
          <Search size={16} /><span>Cerca nota, voce, importo</span></button>
        <Seg value={view} onChange={(v) => { P.setView(v); P.setShown(30); }} items={[["cat", "Per voce"], ["time", "Elenco"]]} />
      </div>
      {view === "time" && (
        <div className="pad" style={{ marginTop: 12 }}>
          {chrono.length === 0 ? <div className="empty">Niente in questo periodo.</div> : (
            <div className="card" style={{ padding: "0 14px" }}>
              {chrono.slice(0, shown).map((t, i) => {
                const f = t.kind === "out" ? fOf(t.fundId) : null, l = t.kind === "in" ? lOf(t.incomeId) : null;
                const head = i === 0 || chrono[i - 1].date !== t.date;
                return (
                  <React.Fragment key={t.id}>
                    {head && <div className="dayh">{dayLabel(t.date)}</div>}
                    <button className="inline" style={{ width: "100%", textAlign: "left" }} onClick={() => open({ type: "tx", id: t.id })}>
                      <div className="ico" style={{ background: t.kind === "out" ? colOf(f || { icon: "wallet" }) : colOf(l || { icon: "gift" }) }}>
                        <IcoOf k={t.kind === "out" ? (f?.icon || "wallet") : (l?.icon || "gift")} size={15} /></div>
                      <div className="nm">{t.note || (t.kind === "out" ? "Spesa" : l?.name || "Entrata extra")}
                        <small>{t.kind === "out" ? (f?.name || (t.fundId ? "Fondo eliminato" : "Dalla Riserva")) : (l?.name || "Entrata extra")}{t.fixedId || t.incomeId ? " - dal Piano" : ""}{estNote(t)}</small></div>
                      <span className={"num t-s mask " + (t.kind === "in" ? "pos" : "")}>{t.kind === "in" ? "+" : "-"}{eur(t.amount)}</span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          )}
          {chrono.length > shown && <button className="btn ghost sm" style={{ marginTop: 8, width: "100%" }} onClick={() => P.setShown(shown + 30)}>
            Visualizza altri {Math.min(30, chrono.length - shown)} <span className="faint" style={{ fontWeight: 400 }}>di {chrono.length - shown}</span></button>}
        </div>
      )}
      {view === "cat" && [["Uscite", cats.outs, cur.outv, "out"], ["Entrate", cats.ins, cur.inv, "in"]].map(([title, list, tot, kind]) => (
        <div key={kind}>
          <div className="sec"><h2>{title}</h2><span className="cnt num mask">{list.length ? eur(tot) + (isAvg ? (cur.proj ? " in proiezione" : " in media") : "") : ""}</span></div>
          <div className="list">
            {list.length === 0 ? <div className="empty">Niente in questo periodo.</div> : list.map((c) => {
              const col = kind === "out" ? colOf(c.f || { icon: "wallet" }) : colOf(c.l || { icon: "salary" });
              const ico = kind === "out" ? (c.f?.icon || "wallet") : (c.l?.icon || "gift");
              return (
                <button key={c.id} className="fund" style={{ gridTemplateColumns: "34px 1fr auto" }}
                  onClick={() => open({ type: "cat", kind, id: c.id, name: c.name, test: cur.test, long: P.long })}>
                  <div className="ico" style={{ background: col, width: 34, height: 34, borderRadius: 11 }}><IcoOf k={ico} size={16} /></div>
                  <div style={{ minWidth: 0 }}><div className="nm"><span>{c.name}</span></div>
                    <div className="meta">{pctFmt(tot > 0 ? c.v / tot * 100 : 0)} del totale</div></div>
                  <div className="val num mask" style={{ fontSize: 14 }}>{eur(c.v)}</div>
                  <div className="gauge"><i style={{ width: (tot > 0 ? c.v / tot * 100 : 0) + "%", background: col }} /></div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
};
const PastView = ({ P, cfg, act, open }) => {
  return (
    <>
      <SkyBand cls={"s-past" + (P.gran !== "c" && act ? " grip" : "")}><PastHero P={P} cfg={cfg} act={act} open={open} /></SkyBand>
      <Paper><PastBody P={P} cfg={cfg} open={open} /></Paper>
    </>
  );
};

/* ============================== FUTURO ================================== */
/* Futuro in tre pezzi, come il Passato: useFuture tiene le scelte (Riserva
   o in tutto, Stella messa a fuoco) e la serie; FutureHero va nella fascia
   blu (cifra prevista in ottone, selettori, grafico); FutureBody e' la
   carta (verdetto, Mese per mese, Stelle). */
const useFuture = (E, F) => {
  const [mode, setMode] = useState("res");
  const [sel, setSel] = useState(null);
  const points = F.series.map((s) => ({ label: s.label, v: mode === "res" ? s.res : s.net }));
  const last = points[points.length - 1];
  const now = mode === "res" ? E.res : E.netWorth;
  return { mode, setMode, sel, setSel, points, last, now, end: last ? last.v : 0, delta: r2((last ? last.v : 0) - now) };
};
const FutureHero = ({ V, cfg, F, act, chartH }) => {
  const { mode, end, delta } = V;
  const bigAnim = useCountUp(end);
  return (
    <>
      <div className="lbl">
        <Sparkles size={13} /> <span className="per">{mode === "res" ? "Riserva prevista" : "Patrimonio previsto"} a {ymTag(ymAt(F.H))}</span>
        <Hint dark to="futuro">Dove arrivi se non cambia niente: si calcola dal Piano, mese per mese. La Riserva è denaro libero: se cresce molto sopra zero non ha una rotta, assegnalo a Stelle o Fondi.</Hint>
        <div className="grow" />
        <EyeBtn hide={cfg.hide} onToggle={act.toggleHide} dark />
      </div>
      <div className={"big num mask" + (end < -0.005 ? " neg" : " ot")} aria-label={(mode === "res" ? "Riserva prevista " : "Patrimonio previsto ") + eur(end)}>{eur(bigAnim)}</div>
      <div className="sub">
        <span>oggi <b className="num mask">{eur(V.now)}</b></span>
        <span>{delta >= 0 ? "cresce di" : "cala di"} <b className="num mask">{eur(Math.abs(delta))}</b></span>
      </div>
      <div className="ctrls">
        <div role="group" aria-label="Cosa mostrare"><Pills value={mode} onChange={V.setMode} items={[["res", "Riserva"], ["net", "In tutto"]]} /></div>
        <div role="group" aria-label="Orizzonte in mesi" className="hz"><Pills value={F.H} onChange={(h) => act.setHorizon(h)} items={HORIZONS.map((h) => [h, String(h)])} /></div>
      </div>
      <div className="skychart mask"><RouteChart points={V.points} stars={F.stars} sel={V.sel} onSel={V.setSel} height={chartH || 150} /></div>
    </>
  );
};
const FutureBody = ({ V, cfg, E, F, open }) => {
  const { sel, mode } = V;
  const bad = F.stars.filter((s) => !s.ok && s.need > 0);
  let verdict, vsub, vcol;
  if (F.income <= 0 && F.totalRefill <= 0) { verdict = "Nessuna rotta ancora"; vsub = "Dichiara le Entrate e le assegnazioni nel Piano."; vcol = "var(--ink-3)"; }
  else if (F.resNegAt != null) { verdict = `Riserva esaurita a ${ymTag(ymAt(F.resNegAt))}`; vsub = "Con il Piano di adesso i soldi finiscono prima dell'orizzonte."; vcol = STAR_LATE; }
  else if (bad.length) { verdict = bad.length === 1 ? "Una Stella in ritardo" : `${bad.length} Stelle in ritardo`; vsub = bad[0].gap > 0 ? `"${bad[0].f.name}": servono ${eur(bad[0].gap)} in più al mese.` : `"${bad[0].f.name}" non arriva entro la data.`; vcol = STAR_OK; }
  else { verdict = "Rotta sostenibile"; vsub = `In ${F.H} mesi ${mode === "res" ? "la Riserva" : "il patrimonio"} ${V.delta >= 0 ? "cresce" : "cala"} di ${eur(Math.abs(V.delta))}.`; vcol = "var(--pos)"; }
  const [vOpen, setVOpen] = useState(false);
  /* Consiglio: se a fine orizzonte la Riserva supera un mese di entrate,
     sono soldi senza rotta, da assegnare a una Stella o a un Fondo. */
  const resEnd = F.months[F.H]?.res ?? E.res;
  const excess = F.income > 0 && F.resNegAt == null && resEnd > F.income ? resEnd : 0;
  const details = [];
  if (F.resNegAt != null) details.push({ c: STAR_LATE, t: "Riserva", s: `Va sotto zero a ${ymTag(ymAt(F.resNegAt))}: riduci le assegnazioni o aggiungi un'entrata nel Piano.` });
  F.stars.forEach((s) => details.push({ c: s.need <= 0 || s.ok ? STAR_OK : STAR_LATE, t: s.f.name,
    s: s.need <= 0 ? "Traguardo raggiunto." : !s.ok ? (s.gap > 0 ? `In ritardo: ${starPhrase(s)}. Servono ${eur(s.gap)} in più al mese, oppure sposta la data.` : `Non arriva entro ${ymTag(ymOf(s.f.star.date))}: ${starPhrase(s)}.`)
      : `In tempo: ${starPhrase(s)}.` }));
  if (excess) details.push({ c: "var(--act)", t: "Consiglio", s: `A ${ymTag(ymAt(F.H))} la Riserva arriva a ${eur(excess)}, più di un mese di entrate: sono soldi senza rotta. Assegnali a una Stella o a un Fondo, oppure dai una destinazione alle entrate nel Piano.` });
  const nStars = F.stars.length + (F.comet ? 1 : 0);
  const starsTot = r2(F.stars.reduce((a, s) => a + (s.have || 0), 0) + (F.comet ? Math.max(0, E.bal[F.comet.f.id] || 0) : 0));
  return (
    <>
      <div className="fbtop" style={{ paddingTop: 16 }}>
        <div className={"verdict" + (vOpen ? " open" : "")}>
          <button className="vh" aria-expanded={vOpen} onClick={() => setVOpen(!vOpen)}>
            <span className="dotc" style={{ color: vcol }} />
            <div className="grow"><b>{verdict}</b><small className="mask">{vsub}</small>
              {excess > 0 && !vOpen && <span className="tip">Un consiglio sulla Riserva</span>}</div>
            {details.length > 0 && <ChevronDown size={18} className="chev" />}
          </button>
          {vOpen && details.length > 0 && <div className="vd mask">
            {details.map((x, i) => <div key={i}><b><i style={{ background: x.c }} />{x.t}</b>{x.s}</div>)}
          </div>}
        </div>
        <button className="btn ghost distbtn" onClick={() => open({ type: "dist" })}><Table2 size={16} /> Mese per mese</button>
      </div>
      <div className="sec"><h2>Stelle</h2>
        <Hint to="stella">I tuoi traguardi. Ognuno dice quando arriva con il Piano di adesso.</Hint>
        <span className="cnt">{nStars ? <>{nStars}{starsTot > 0 && <> - <span className="num mask">{eur(starsTot)}</span></>}</> : ""}</span><div className="grow" />
        <button className="add" onClick={() => open(cometOf(cfg) ? { type: "fundEdit", star: true } : { type: "starNew" })} aria-label="Nuova Stella"><Plus size={17} /></button></div>
      <div className="list">
        {F.comet && (() => { const cm = F.comet, nx = cm.dues[0], bal = E.bal[cm.f.id] || 0; return (
          <button className="starrow cometrow" onClick={() => open({ type: "fund", id: cm.f.id })}>
            <Ring p={nx && nx.amount > 0 ? clamp(Math.max(bal, 0) / nx.amount, 0, 1) : 0} color="#9A8FC4" icon={cm.f.icon} />
            <div style={{ minWidth: 0 }}><div className="nm">{cm.f.name} <span className="tag comet">Cometa</span></div>
              <div className="ph mask">{nx ? <>prossima: {nx.name}, <span className="nw">{eur(nx.amount)} {aMese(ymOf(nx.date))}</span></> : "nessuna scadenza in vista"}</div></div>
            <div className="val num mask">{eur(cm.quota)}<small>al mese</small></div>
          </button>); })()}
        {F.stars.length === 0 ? F.comet ? null : <div className="empty">Nessuna Stella sulla rotta. Aggiungine una dal +: un traguardo, una data, e vedi quando arrivi.</div>
          : F.stars.map((s) => (
            <button key={s.f.id} className={"starrow" + (sel === s.f.id ? " focus" : "")}
              onClick={() => open({ type: "fund", id: s.f.id })}>
              <Ring p={s.p} color={s.ok ? STAR_OK : STAR_LATE} icon={s.f.icon} />
              <div style={{ minWidth: 0 }}><div className="nm">{s.f.name}</div>
                <div className="ph">{starPhrase(s)}{s.deadline >= 0 && s.need > 0 ? ` - entro ${ymTag(ymOf(s.f.star.date))}` : ""}</div></div>
              <div className="val num mask">{pctFmt(s.p * 100)}<small>{eur(s.have)} di {eur(s.f.star.target)}</small></div>
            </button>
          ))}
      </div>
    </>
  );
};
const FutureView = ({ V, cfg, E, F, act, open }) => {
  return (
    <>
      <SkyBand cls="s-future"><FutureHero V={V} cfg={cfg} F={F} act={act} /></SkyBand>
      <Paper><FutureBody V={V} cfg={cfg} E={E} F={F} open={open} /></Paper>
    </>
  );
};

/* Note gia' usate, suggerite con discrezione solo mentre il campo e' attivo:
   prima quelle che iniziano con il testo scritto, poi quelle passate con un
   importo vicino (entro il 10%), poi le piu' usate e recenti. Le note dei
   movimenti nati dal Piano non contano. */
const noteBook = (txs, kind) => {
  const m = new Map();
  txs.forEach((t) => {
    if (t.kind !== kind || !t.note || t.fixedId || /^(in|fx)-/.test(t.id || "")) return;
    const k = t.note.trim(); if (!k) return;
    const e = m.get(norm(k)) || { note: k, n: 0, last: "", amts: [] };
    e.n += 1; e.amts.push(t.amount); if (t.date > e.last) e.last = t.date;
    m.set(norm(k), e);
  });
  return [...m.values()];
};
const noteHints = (book, q, v) => {
  const s = norm(q), recent = iso(new Date(Date.now() - 60 * 86400000));
  return book.map((e) => {
    const name = norm(e.note);
    if (s && (name === s || !name.includes(s))) return null;
    const near = v > 0 && e.amts.some((a) => Math.abs(a - v) <= v * 0.1);
    return { ...e, near, score: (s && name.startsWith(s) ? 100 : 0) + (near ? 40 : 0) + Math.min(e.n, 20) + (e.last >= recent ? 5 : 0) };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
};
const NoteField = ({ value, onChange, book, amount, placeholder }) => {
  const [focus, setFocus] = useState(false);
  const list = useMemo(() => (focus ? noteHints(book, value, amount) : []), [focus, book, value, amount]);
  return (
    <div className="notef">
      <input className="inp sm" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)} autoComplete="off" />
      {list.length > 0 && (
        <div className="notes" role="listbox" aria-label="Note già usate">
          {list.map((e) => (
            <button key={e.note} type="button" role="option" onMouseDown={(ev) => ev.preventDefault()} onClick={() => { onChange(e.note); setFocus(false); }}>
              <span>{e.note}</span>{e.near && <small className="num">{eur(e.amts[e.amts.length - 1])}</small>}</button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ================= FOGLIO - NUOVA SPESA O ENTRATA =======================
   Il + registra cose successe. Il tocco sulla destinazione salva: non c'è
   un pulsante di conferma. */
const AddSheet = ({ cfg, E, txs, freq, fundId: pre, onSave, open, onClose }) => {
  const [kind, setKind] = useState("out");
  const [to, setTo] = useState(null);
  const [amt, setAmt] = useState("");
  const [dateMode, setDateMode] = useState("today");
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");
  const v = r2(parseAmt(amt));
  const ordered = orderFunds(cfg.funds, freq);
  const preF = pre ? ordered.find((f) => f.id === pre) : null;
  /* da un Fondo fuori conto non si spende: i soldi non sono piu' sui conti */
  const spendable = ordered.filter((f) => !isOut(f) || f.id === pre);
  const funds = preF ? [preF, ...spendable.filter((f) => f.id !== pre)] : spendable;
  const incs = [...cfg.incomes.filter((l) => !incAuto(l) && l.active !== false), ...cfg.incomes.filter((l) => incAuto(l) || l.active === false)];
  const book = useMemo(() => noteBook(txs || [], kind), [txs, kind]);
  const d = dateMode === "today" ? todayISO() : dateMode === "yest" ? yestISO() : date;
  const save = (dest) => {
    if (v <= 0) return;
    if (kind === "out") onSave({ id: nid(), kind: "out", amount: v, date: d, fundId: dest, note: note.trim(), seq: 100 });
    else onSave({ id: nid(), kind: "in", amount: v, date: d, incomeId: dest || null, note: note.trim(), seq: 1 }, to);
  };
  return (
    <Sheet onClose={onClose} title={kind === "out" ? (preF ? `Spesa da ${preF.name}` : "Nuova spesa") : "Entrata extra"}
      right={<div className="row" style={{ gap: 2, marginTop: 12 }}>
        <Hint to={kind === "out" ? "piano" : "entrate"}>{kind === "out" ? "Una spesa già fatta, una volta sola. Per quelle che si ripetono usa l'icona accanto." : "Un rimborso o un regalo, oppure un incasso di un'entrata che registri tu: tocca la sua voce. Scegli dove va: in Riserva o subito in una busta."}</Hint>
        {kind === "out" && <button className="icobtn recb" aria-label="Nuova spesa fissa, che si ripete" title="Spesa fissa, che si ripete" onClick={() => open({ type: "fixedEdit" })}><Repeat size={17} /></button>}
      </div>}>
      <div className="bd add" style={{ gap: 10 }}>
        <Seg value={kind} onChange={setKind} items={[["out", "Spesa"], ["in", "Entrata"]]} />
        <AmountBig value={amt} />
        <Keypad value={amt} onChange={setAmt} />
        <div className="row" style={{ gap: 8 }}>
          <Pills value={dateMode} onChange={setDateMode} items={[["today", "Oggi"], ["yest", "Ieri"], ["pick", "Altra"]]} />
          <NoteField value={note} onChange={setNote} book={book} amount={v} placeholder={kind === "out" ? "Nota" : "Cos'è"} />
        </div>
        {dateMode === "pick" && <input className="inp sm" type="date" value={date} max={todayISO()} onChange={(e) => e.target.value && setDate(e.target.value)} />}
        <div className="t-s b" style={{ marginTop: 2 }}>{kind === "out" ? "Da quale Fondo esce?" : "Da dove arriva?"}
          <span className="faint" style={{ fontWeight: 400 }}> tocca per salvare</span></div>
        {kind === "out" ? (
          funds.length === 0 ? <div className="empty">Crea prima un Fondo dal Presente.</div> : (
            <div className="dest">
              {funds.map((f) => {
                const bal = E.bal[f.id] || 0, over = v > 0 && v > Math.max(bal, 0);
                return (
                  <button key={f.id} className={(over ? "over" : "") + (f.id === pre ? " pre" : "")} disabled={v <= 0} onClick={() => save(f.id)} style={{ opacity: v <= 0 ? .5 : 1 }}>
                    <div className="ico" style={{ background: colOf(f) }}><IcoOf k={f.icon} size={15} /></div>
                    <div className="nm">{f.name}{f.star ? " ★" : isComet(f) ? " ☄" : ""}</div>
                    {over ? <div className="bl num neg miss">{eur(Math.max(bal, 0) - v)}<small>dalla Riserva</small></div>
                      : <div className={"bl num" + (bal < 0 ? " neg" : "")}>{eur(bal)}</div>}
                  </button>
                );
              })}
            </div>
          )
        ) : (<>
          <div className="field" style={{ gap: 4 }}><label>Va in</label>
            <div className="rail" style={{ padding: "2px 0 4px", margin: 0 }}>
              <button className={"chip" + (!to ? " on" : "")} onClick={() => setTo(null)}><Anchor size={14} />Riserva</button>
              {ordered.map((f) => (
                <button key={f.id} className={"chip" + (to === f.id ? " on" : "")} onClick={() => setTo(f.id)}>
                  <span style={{ color: to === f.id ? "inherit" : colOf(f), display: "grid" }}><IcoOf k={f.icon} size={14} /></span>{f.name}</button>
              ))}
            </div></div>
          <div className="dest">
            <button disabled={v <= 0} onClick={() => save(null)} style={{ opacity: v <= 0 ? .5 : 1 }}>
              <div className="ico" style={{ background: ICONS.gift.color }}><Gift size={15} /></div>
              <div className="nm">Extra</div><div className="bl">rimborso, regalo</div></button>
            {incs.map((l) => (
              <button key={l.id} className={incAuto(l) ? "" : "man"} disabled={v <= 0} onClick={() => save(l.id)} style={{ opacity: v <= 0 ? .5 : 1 }}>
                <div className="ico" style={{ background: colOf(l) }}><IcoOf k={l.icon} size={15} /></div>
                <div className="nm">{l.name}</div><div className="bl">{incAuto(l) || l.active === false ? "fuori dal Piano" : "incasso del mese"}</div></button>
            ))}
          </div>
        </>)}
      </div>
    </Sheet>
  );
};

/* ====================== FOGLIO - DETTAGLIO FONDO / STELLA =============== */
/* "In programma": inizio, pause ed eccezioni di un Fondo, dal suo calendario (planAgenda) */
/* un testo con dentro dei mesi scritti "mag-27": il mese non si spezza sul trattino quando la riga va a capo */
const nbText = (s) => String(s == null ? "" : s).split(/([a-z]{3}-\d\d)(?!\d)/).map((p, i) => (i % 2 ? <span key={i} className="nw">{p}</span> : p));
const AgendaList = ({ items, onRemove }) => (
  <div className="card agenda" style={{ padding: "2px 14px" }}>
    {items.map((x, i) => (
      <div key={x.kind + x.ym + i} className={"ag" + (x.active ? " on" : "")}>
        {x.kind === "pause" ? <Pause size={14} /> : <CalendarClock size={14} />}
        <span>{nbText(x.text)}</span>
        {onRemove && <button className="icobtn" aria-label={"Togli: " + x.text} onClick={() => onRemove(x)}><X size={14} /></button>}
      </div>
    ))}
  </div>
);
/* come si chiama un movimento visto dal Fondo id, e il suo verso */
const moveLabel = (t, id, cfg) => {
  const fN = (x) => cfg.funds.find((g) => g.id === x)?.name || "un Fondo chiuso";
  return t.kind === "out" ? (t.note || "Spesa") : t.dir === "xfer" ? (t.fundId === id ? `Da ${fN(t.fromFundId)}` : `Verso ${fN(t.fundId)}`)
    : t.tag === "refill" ? "Ricarica" : t.tag === "percent" ? "Quota delle entrate" : t.tag === "dest" ? "Da un'entrata" : t.tag === "start" ? (t.boot ? "Avvio" : "Primo riempimento")
    : t.tag === "seed" ? "Già da parte" : t.tag === "residual" ? "Residuo in Riserva" : t.dir === "fill" ? "Riempito a mano" : "Svuotato a mano";
};
const moveSign = (t, id) => (t.kind === "out" ? -1 : t.dir === "xfer" ? (t.fundId === id ? 1 : -1) : t.dir === "fill" ? 1 : -1);
const FundSheet = ({ id, cfg, E, F, txs, act, open, onClose }) => {
  const [shown, setShown] = useState(3);
  const [logN, setLogN] = useState(4);
  const f = cfg.funds.find((x) => x.id === id);
  if (!f) return null;
  const bal = E.bal[id] || 0, c = colOf(f);
  const com = isComet(f) ? cometInfo(cfg, E) : null;
  const inv = isOut(f) ? investSummary(cfg, E).rows.find((x) => x.f.id === id) : null;
  const star = F.stars.find((s) => s.f.id === id);
  const per = F.monthly(f);
  const fixed = com ? [] : (cfg.fixed || []).filter((r) => r.fundId === id && r.active !== false);
  const storia = logFor(cfg, id), pz = pauseLabel(f);
  /* la pausa data dal pulsante (ferma subito, senza date) sta in testa a "In programma" come le pause a calendario */
  const agenda = [...(f.state === "paused" ? [{ kind: "pause", ym: "", now: true, active: true, text: "In pausa da adesso, finché non la riattivi" }] : []), ...planAgenda(f)];
  const agendaOff = (x) => (x.now ? act.togglePause(id) : x.kind === "pause" ? act.removePause(id, x.from) : x.kind === "from" ? act.setPlanFrom(id, null) : act.setOver(id, x.ym, null));
  const allMoves = [...txs].filter((t) => t.fundId === id || t.fromFundId === id).sort((a, b) => b.date.localeCompare(a.date) || (b.seq || 0) - (a.seq || 0));
  const moves = allMoves.slice(0, shown);
  const lab = (t) => moveLabel(t, id, cfg);
  return (
    <Sheet onClose={onClose} title={f.name} tall
      right={<button className="icobtn" style={{ marginTop: 12 }} aria-label="Modifica" onClick={() => open({ type: "fundEdit", id })}><Pencil size={17} /></button>}>
      <div className="bd">
        <div className="row" style={{ gap: 14 }}>
          {star ? <Ring p={star.p} color={star.ok ? STAR_OK : STAR_LATE} icon={f.icon} size={56} />
            : <div className="ico" style={{ width: 56, height: 56, borderRadius: 18, background: c, display: "grid", placeItems: "center", color: "#fff" }}><IcoOf k={f.icon} size={26} /></div>}
          <div className="grow">
            <div className="t-xs dim">{tipoDi(f)}{isOut(f) ? " - fuori conto" : ""}{f.state === "paused" || pz === "in pausa" ? " - in pausa" : pz ? ` - in pausa ${pz}` : ""}</div>
            <div className={"num t-l" + (bal < -0.005 ? " neg" : "")} style={{ marginTop: 2 }}>{eur(bal)}</div>
            <div className="t-xs faint" style={{ marginTop: 3 }}>{com ? `quota calcolata da sola: ${eur(com.quota)} al mese` : star ? `di ${eur(f.star.target)} entro ${ymLong(ymOf(f.star.date))}` :
              per > 0 ? (f.rule.kind === "percent" ? `${f.rule.value}% di ogni entrata` : `${eur(per)} il ${refillDay(cfg, 28) === 28 ? "fine mese" : refillDay(cfg, 28)}${f.cap === "top" ? ", riporta all'importo" : ", accumula"}`) : "senza ricarica"}</div>
          </div>
        </div>
        {com && (<>
          <div className="card trio3 cometsum">
            <div><span>Da parte</span><b className="num">{eur(com.bal)}</b></div>
            <div><span>Al mese</span><b className="num">{eur(com.quota)}</b></div>
            <div><span>Prossima</span><b className="num">{com.next ? ymTag(ymOf(com.next.date)) : "-"}</b></div>
          </div>
          <div className="sub">Una sola Cometa per tutte le spese che tornano. La quota al mese si calcola da sola: è il minimo che fa arrivare pronta ogni voce alla sua scadenza, e si ricalcola a ogni ricarica.{com.rate > 0 ? ` A regime le voci valgono ${eur(com.rate)} al mese.` : ""}</div>
          <div>
            <div className="sec" style={{ padding: "0 0 8px" }}><h2>Voci</h2><Hint to="cometa">Le spese che tornano: per ognuna importo, prossima scadenza e ogni quanto si ripete. A destra la sua quota a regime, importo diviso periodo.</Hint><span className="cnt">{com.items.length || ""}</span><div className="grow" />
              <button className="add" aria-label="Nuova ricorrenza" onClick={() => open({ type: "cometItem" })}><Plus size={17} /></button></div>
            {com.items.length === 0 ? <div className="empty">Nessuna voce ancora. Aggiungi dal + le spese che tornano: assicurazione, bollo, palestra, vacanze.</div> : (
              <div className="card cvoci" style={{ padding: "0 14px" }}>
                {com.items.map((x) => (
                  <button key={x.id} className="inline" style={{ width: "100%", textAlign: "left", opacity: x.active ? 1 : .55 }} onClick={() => open({ type: "cometItem", id: x.id })}>
                    <div className="ico" style={{ background: c }}><Repeat size={15} /></div>
                    <div className="nm">{x.name}<small>{x.cadenza}{x.auto ? "" : ", a mano"} - {x.active ? (x.next ? ymTag(ymOf(x.next)) : "finita") : "ferma"}</small></div>
                    <div className="rt num">{eur(x.amount)}<small>{eur(x.rate)} al mese</small></div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>)}
        {inv && (
          <div className="card invcard">
            <div className="kv"><span className="k">Versato</span><span className="num b">{eur(inv.paid)}</span></div>
            <div className="kv" style={{ alignItems: "center" }}><span className="k"><span className="row" style={{ gap: 6 }}>Valore di oggi <Hint to="investimenti">Quanto vale oggi, scritto a mano quando vuoi. Serve solo a te: i conti di sestante usano il versato.</Hint></span><small>{inv.at ? `scritto il ${dayShort(inv.at)}` : "lo scrivi tu, quando vuoi"}</small></span>
              <span style={{ width: 128 }}><AmountField value={inv.worth || 0} onCommit={(v) => act.setWorth(id, v > 0 ? v : null)} className="inp sm num" /></span></div>
            {inv.gain != null && <div className="kv"><span className="k">Differenza</span><span className={"num b " + (inv.gain > 0.005 ? "pos" : inv.gain < -0.005 ? "neg" : "")}>{inv.gain > 0 ? "+" : ""}{eur(inv.gain)}</span></div>}
            <div className="t-xs faint" style={{ marginTop: 8 }}>{inv.text}. Fuori conto: non entra in "in tutto" né nel Punto, così le oscillazioni non creano scarti. Per versare usa Riempi, o la ricarica mensile.</div>
          </div>
        )}
        {star && (
          <div className="card" style={{ borderLeft: `3px solid ${star.ok ? STAR_OK : STAR_LATE}` }}>
            <div className="t-m b">{starPhrase(star)}</div>
            <div className="t-s dim" style={{ marginTop: 4 }}>
              {star.need <= 0 ? "Hai messo da parte tutto quello che serviva." : !star.ok && star.gap > 0
                ? `Per arrivare in tempo servono ${eur(star.gap)} in più al mese, oppure sposta la data.`
                : `Mancano ${eur(star.need)}. Con ${eur(star.per)} al mese ci vogliono ${monthsWord(Math.max(0, star.monthsNeed))}.`}
            </div>
          </div>
        )}
        <div className="row" style={{ gap: 8 }}>
          <button className="btn ghost sm" onClick={() => open({ type: "move", id, dir: "fill" })}>Riempi</button>
          <button className="btn ghost sm" disabled={bal <= 0} onClick={() => open({ type: "move", id, dir: "empty" })}>Svuota</button>
          <button className="btn ghost sm" onClick={() => act.togglePause(id)}>{f.state === "paused" ? <><Play size={14} /> Riattiva</> : <><Pause size={14} /> Pausa</>}</button>
        </div>
        <div className="progr">
          <div className="row" style={{ gap: 6, marginBottom: 6 }}><span className="t-s b">In programma</span>
            <Hint to="ricarica">Pause, mese di inizio e mesi diversi dagli altri. Una voce passata sparisce da sola.</Hint><div className="grow" />
            <button className="btn ghost xs" onClick={() => open({ type: "over", id })}><CalendarClock size={13} /> Un mese diverso</button></div>
          {agenda.length === 0 ? <div className="t-xs faint">Niente in programma. Inizio e pause si impostano dalla matita; un solo mese diverso da qui o da Mese per mese.</div>
            : <AgendaList items={agenda} onRemove={agendaOff} />}
        </div>
        {fixed.length > 0 && (
          <div>
            <div className="t-s b" style={{ marginBottom: 6 }}>Spese fisse su questo Fondo</div>
            <div className="card" style={{ padding: "0 14px" }}>
              {fixed.map((r) => (
                <button key={r.id} className="inline" style={{ width: "100%", textAlign: "left" }} onClick={() => open({ type: "fixedEdit", id: r.id })}>
                  <div className="nm">{r.name}<small>{recSummary(r)}</small></div>
                  <span className="num t-s">{eur(r.amount)}</span><ChevronRight size={14} className="faint" />
                </button>
              ))}
              {(F.fixedBy[id] || 0) > per + 0.005 && <div className="t-xs neg" style={{ padding: "8px 0" }}>Le spese fisse valgono {eur(F.fixedBy[id])} al mese, più dell'assegnazione di {eur(per)}.</div>}
            </div>
          </div>
        )}
        <div className="row" style={{ gap: 8, marginTop: 0 }}>
          {!com && <button className="btn line sm" onClick={() => open({ type: "fundEdit", id, star: !f.star, convert: true })}>
            {f.star ? "Torna Fondo" : <><Star size={14} /> Dagli un traguardo</>}</button>}
          <div className="grow" />
          <button className="btn danger sm" onClick={() => open({ type: "fundEnd", id })}>Chiudi o elimina</button>
        </div>
        <div>
          <div className="t-s b" style={{ marginBottom: 6 }}>Movimenti{allMoves.length > 0 && <span className="faint" style={{ fontWeight: 400 }}> - {allMoves.length}</span>}</div>
          {moves.length === 0 ? <div className="empty">Ancora nessun movimento.</div> : (
            <div className="card" style={{ padding: "0 14px" }}>
              {moves.map((t) => {
                const sign = moveSign(t, id);
                return (
                  <button key={t.id} className="inline" style={{ width: "100%", textAlign: "left" }} onClick={() => open({ type: "tx", id: t.id })}>
                    <div className="nm">{lab(t)}<small>{dayLabel(t.date)}</small></div>
                    <span className={"num t-s " + (sign < 0 ? "" : "pos")}>{sign < 0 ? "-" : "+"}{eur(t.amount)}</span>
                  </button>
                );
              })}
            </div>
          )}
          {allMoves.length > shown && <button className="btn ghost sm" style={{ marginTop: 8, width: "100%" }} onClick={() => setShown(shown + 10)}>
            Visualizza altri {Math.min(10, allMoves.length - shown)} <span className="faint" style={{ fontWeight: 400 }}>di {allMoves.length - shown}</span></button>}
        </div>
        {storia.length > 0 && (
          <div className="storiabox">
            <div className="row t-s b" style={{ gap: 6, marginBottom: 6 }}><History size={14} /> Storia<span className="faint" style={{ fontWeight: 400 }}>- {storia.length}</span>
              <Hint to="storia">Le modifiche al Piano di questa voce, dalla più recente: importi, traguardi, pause, mesi diversi.</Hint></div>
            <div className="card storia" style={{ padding: "2px 14px" }}>
              {storia.slice(0, logN).map((x) => <div key={x.id} className="st">{nbText(x.text)}<small>{dayLabel(iso(new Date(x.at)))}</small></div>)}
            </div>
            {storia.length > logN && <button className="btn ghost sm" style={{ marginTop: 8, width: "100%" }} onClick={() => setLogN(logN + 10)}>
              Visualizza altre {Math.min(10, storia.length - logN)} <span className="faint" style={{ fontWeight: 400 }}>di {storia.length - logN}</span></button>}
          </div>
        )}
      </div>
    </Sheet>
  );
};
/* Un mese diverso dagli altri per un Fondo o una Stella: salta, importo
   diverso, togli l'eccezione. Si apre con { type: "over", id, ym } da una
   cella di Mese per mese; senza ym il mese si sceglie qui. */
const OverSheet = ({ id, ym: ym0, cfg, F, act, onClose }) => {
  const f = cfg.funds.find((x) => x.id === id);
  const nowYm = ymOf(todayISO());
  const overAt = (m) => (f ? fundPlan(f).over[m] : null);
  const modeOf = (m) => { const x = overAt(m); return x == null ? "" : x <= 0.005 ? "skip" : "amt"; };
  const [ym, setYm] = useState(ym0 || ymAdd(nowYm, 1));
  const [mode, setMode] = useState(modeOf(ym0 || ymAdd(nowYm, 1)));
  const [v, setV] = useState(overAt(ym0 || ymAdd(nowYm, 1)) > 0.005 ? overAt(ym0 || ymAdd(nowYm, 1)) : 0);
  if (!f) return null;
  const cur = overAt(ym), st = planState(f, ym), base = F.monthly(f);
  const pick = (m) => { if (!m || m < nowYm) return; setYm(m); setMode(modeOf(m)); setV(overAt(m) > 0.005 ? overAt(m) : 0); };
  const canSave = mode === "skip" ? !(cur != null && cur <= 0.005) : mode === "amt" ? v > 0.005 && v !== cur : false;
  return (
    <Sheet onClose={onClose} title={ym0 ? `${f.name} - ${ymDash(ym)}` : `${f.name}: un mese diverso`}>
      <div className="bd oversh">
        {!ym0 && <div className="field"><label>Quale mese</label><MonthField value={ym} onChange={pick} label="Mese dell'eccezione" min={nowYm} /></div>}
        <div className="sub">Vale solo per {meseLungo(ym)} {ym.slice(0, 4)}: gli altri mesi restano come sono. Di norma {isComet(f) ? "la quota è di" : "riceve"} {eur(base)} al mese.
          {st.k === "pause" ? " Quel mese è in pausa: un'eccezione vince sulla pausa." : st.k === "before" ? " Quel mese la ricarica non è ancora iniziata: un'eccezione vince." : ""}</div>
        <div className="card" style={{ padding: "0 14px" }}>
          <button className="opt" aria-pressed={mode === "skip"} onClick={() => setMode("skip")}><span className={"ck" + (mode === "skip" ? " on" : "")}><Check size={14} strokeWidth={3} /></span>
            <span className="tx"><b>Salta questo mese</b><small>Niente ricarica a {ymDash(ym)}.</small></span></button>
          <button className="opt" aria-pressed={mode === "amt"} onClick={() => setMode("amt")}><span className={"ck" + (mode === "amt" ? " on" : "")}><Check size={14} strokeWidth={3} /></span>
            <span className="tx"><b>Importo diverso</b><small>Solo quel mese riceve in tutto la cifra che scrivi.</small></span></button>
        </div>
        {mode === "amt" && <div className="field"><label>Importo di {ymDash(ym)}</label><AmountField live value={v} onCommit={setV} /></div>}
        {cur != null && <button className="btn line sm" style={{ alignSelf: "flex-start" }} onClick={() => { act.setOver(id, ym, null); onClose(); }}><X size={14} /> Togli l'eccezione</button>}
      </div>
      <div className="ft"><button className="btn" disabled={!canSave} onClick={() => { act.setOver(id, ym, mode === "skip" ? 0 : r2(v)); onClose(); }}><Check size={16} /> Salva</button></div>
    </Sheet>
  );
};
/* Dal + delle Stelle: una Stella con il suo traguardo, oppure la Cometa
   "Ricorrenze" (una sola) per le spese che tornano. */
const StarNewSheet = ({ act, swap, onClose }) => (
  <Sheet onClose={onClose} title="Cosa aggiungi?">
    <div className="bd">
      <div className="card" style={{ padding: "0 14px" }}>
        <button className="opt" onClick={() => swap({ type: "fundEdit", star: true })}><span className="ico" style={{ background: "var(--act-weak)", color: "var(--act)" }}><Star size={17} /></span>
          <span className="tx"><b>Stella</b><small>Un traguardo e una data: l'app ti dice ogni giorno se ci arrivi.</small></span><ChevronRight size={16} className="arr" /></button>
        <button className="opt" onClick={() => { const id = act.addComet(); swap({ type: "fund", id }); }}><span className="ico" style={{ background: "rgba(154,143,196,.18)", color: "#6F63A6" }}><Repeat size={17} /></span>
          <span className="tx"><b>Cometa "Ricorrenze"</b><small>Una sola, per tutte le spese che tornano: assicurazione, bollo, palestra, vacanze. La quota al mese si calcola da sola.</small></span><ChevronRight size={16} className="arr" /></button>
      </div>
    </div>
  </Sheet>
);
/* Una voce della Cometa: nome, importo, prossima scadenza, ogni quanti
   mesi, e cosa succede alla scadenza. */
const COMET_EVERY = [[6, "Ogni 6 mesi"], [12, "Ogni anno"], [24, "Ogni 2 anni"]];
const CometItemSheet = ({ id, cfg, E, act, onClose }) => {
  const info = cometInfo(cfg, E);
  const it = id && info ? info.items.find((x) => x.id === id) : null;
  const ex = it ? it.r : null;
  const today = todayISO(), tomorrow = addDays(today, 1);
  const ev0 = (it && it.every) || 12;
  const [name, setName] = useState(ex?.name || "");
  const [amount, setAmount] = useState(ex?.amount || 0);
  const [next, setNext] = useState((it && it.next) || (ex ? (ex.start > today ? ex.start : tomorrow) : isoAt(6, 15)));
  const [every, setEvery] = useState(ev0);
  const [other, setOther] = useState(!COMET_EVERY.some(([n]) => n === ev0));
  const [auto, setAuto] = useState(ex ? ex.auto !== false : true);
  if (id && !ex) return null;
  const ok = name.trim().length > 0 && amount > 0 && !!next && every >= 1;
  /* quanto serve al mese per arrivare pronta alla prima scadenza, e poi a regime */
  let r0 = refillOn(cfg, ymOf(tomorrow)); if (r0 < tomorrow) r0 = refillOn(cfg, ymAdd(ymOf(tomorrow), 1));
  const nRef = next >= r0 ? Math.max(1, refillCount(cfg, r0, next)) : 0;
  const first = amount > 0 && nRef ? r2(amount / nRef) : 0, rate = r2(amount / Math.max(1, every));
  const fid = info ? info.f.id : "cometa-bozza";
  const draft = cometItem(fid, { id: ex?.id || "voce-bozza", name, amount, next, every, auto }, today);
  const cfg2 = { ...cfg, funds: info ? cfg.funds : [...cfg.funds, cometFund({ id: fid })],
    fixed: [...cfg.fixed.filter((r) => r.id !== draft.id), ...(ex && ex.active === false ? [] : [draft])] };
  const qOld = info ? info.quota : 0, qNew = amount > 0 ? cometQuota(cfg2, info ? info.bal : 0, tomorrow) : qOld;
  const save = () => {
    if (ex) act.editCometItem(id, { name: name.trim(), amount: r2(amount), every, auto, ...(next !== it.next ? { next } : {}) });
    else act.addCometItem({ name: name.trim(), amount: r2(amount), next, every, auto });
    onClose();
  };
  return (
    <Sheet onClose={onClose} title={ex ? "Ricorrenza" : "Nuova ricorrenza"} tall>
      <div className="bd cometit">
        <div className="field"><label>Nome</label><input className="inp" value={name} placeholder="Es. Assicurazione, bollo, palestra" onChange={(e) => setName(e.target.value)} autoFocus={!ex} /></div>
        <div className="row" style={{ alignItems: "flex-start" }}>
          <div className="field grow" style={{ minWidth: 0 }}><label>Importo</label><AmountField live value={amount} onCommit={setAmount} /></div>
          <div className="field grow" style={{ minWidth: 0 }}><label>Prossima scadenza</label>
            <input className="inp" type="date" value={next} min={today} aria-label="Prossima scadenza" onChange={(e) => e.target.value && setNext(e.target.value)} /></div>
        </div>
        <div className="field"><label>Si ripete</label>
          <div className="pillrow">
            {COMET_EVERY.map(([n, l]) => <button key={n} className={"chip" + (!other && every === n ? " on" : "")} onClick={() => { setOther(false); setEvery(n); }}>{l}</button>)}
            <button className={"chip" + (other ? " on" : "")} onClick={() => setOther(true)}>Altro</button>
          </div>
          {other && (
            <div className="row" style={{ marginTop: 4, flexWrap: "wrap" }}>
              <span className="t-s dim">ogni</span>
              <input className="inp sm num" style={{ width: 64 }} inputMode="numeric" value={every} aria-label="Ogni quanti mesi"
                onChange={(e) => setEvery(clamp(+e.target.value.replace(/\D/g, "") || 1, 1, 120))} />
              <span className="t-s dim">mesi</span><div className="grow" />
              <span className="t-s faint">poi: {ymTag(ymAdd(ymOf(next), every))}</span>
            </div>
          )}
        </div>
        {amount > 0 && (
          <div className="note111"><Repeat size={15} />
            <div>{nRef === 0 ? `Scade prima della prossima ricarica: la paga quello che c'è già nella Cometa. Poi vale ${eur(rate)} al mese.`
              : first > rate + 0.005 ? `Per arrivare pronta ${aMese(ymOf(next))} servono ${eur(first)} al mese, poi ${eur(rate)}.`
              : `Arriva pronta ${aMese(ymOf(next))}: a regime vale ${eur(rate)} al mese.`}
              {Math.abs(qNew - qOld) > 0.005 ? ` La quota della Cometa passa da ${eur(qOld)} a ${eur(qNew)} al mese.` : ""}</div></div>
        )}
        <div className="field"><label className="row" style={{ gap: 6 }}>Alla scadenza
          <Hint to="cometa">Esce da sola: la spesa si registra quel giorno. Spendo a mano: la registri tu dal + quando paghi davvero. In tutti e due i casi la Cometa mette da parte la quota.</Hint></label>
          <Seg value={auto ? "auto" : "man"} onChange={(k) => setAuto(k === "auto")} items={[["auto", "Esce da sola"], ["man", "Spendo a mano"]]} />
          <div className="t-xs faint">{auto ? "Nel giorno della scadenza la spesa si registra da sola, dalla Cometa." : "Alla scadenza non succede niente da solo: la spesa la registri tu dal +, scegliendo la Cometa, quando paghi davvero."}</div>
        </div>
        {ex && <div className="row" style={{ gap: 8 }}>
          <button className="btn ghost sm" onClick={() => { act.editCometItem(id, ex.active === false ? { active: true, next: next > today ? next : tomorrow } : { active: false }); onClose(); }}>{ex.active === false ? <><Play size={14} /> Riattiva</> : <><Pause size={14} /> Ferma</>}</button>
          <div className="grow" />
          <button className="btn danger sm" onClick={() => { act.removeCometItem(id); onClose(); }}><Trash2 size={14} /> Elimina</button>
        </div>}
      </div>
      <div className="ft"><button className="btn" disabled={!ok} onClick={save}><Check size={16} /> {ex ? "Salva" : "Aggiungi"}</button></div>
    </Sheet>
  );
};
/* "Correggi l'importo" di un'entrata automatica: stimato, arrivato, e se
   portare il nuovo importo nella stima dei mesi dopo. */
const IncomeFixSheet = ({ txId, cfg, txs, act, onClose }) => {
  const t = txs.find((x) => x.id === txId && x.kind === "in");
  const [v, setV] = useState(t ? t.amount : 0);
  const [upd, setUpd] = useState(false);
  if (!t) return null;
  const l = cfg.incomes.find((x) => x.id === t.incomeId) || null;
  const est = t.est != null ? t.est : t.amount, diff = r2(v - est), ym = ymOf(t.date);
  const routed = (l && destOf(cfg, l).length > 0) || cfg.funds.some((f) => f.state === "active" && f.rule && f.rule.kind === "percent" && (f.rule.value || 0) > 0);
  const go = () => { if (Math.abs(v - t.amount) < 0.005 && !upd) act.incomeOk(txId); else act.incomeFix(txId, r2(v), upd); onClose(); };
  return (
    <Sheet onClose={onClose} title={`${l?.name || t.note || "Entrata"} di ${meseLungo(ym)}`} tall>
      <div className="bd incfix">
        <div className="field"><label>Stimato</label><input className="inp num ro" value={eur(est)} readOnly tabIndex={-1} aria-label="Stimato" style={{ textAlign: "left" }} /></div>
        <div className="field"><label>Arrivato davvero</label><AmountField live value={v} onCommit={setV} className="inp num arr" /></div>
        {v > 0 && (Math.abs(diff) < 0.005
          ? <div className="note111 ok"><Check size={15} /><div><b>Come da stima</b>Niente da correggere: confermando, l'entrata non compare più nel riquadro.</div></div>
          : <div className={"note111 " + (diff > 0 ? "ok" : "bad")}>{diff > 0 ? <Check size={15} /> : <AlertTriangle size={15} />}
            <div><b>{eur(Math.abs(diff))} in {diff > 0 ? "più" : "meno"} della stima</b>
              {diff > 0 ? "vanno in Riserva." : "mancano alla Riserva."}{routed ? ` Destinazioni e quote in percentuale si ricalcolano su ${eur(v)}.` : ""}</div></div>)}
        {l && (
          <div className="card">
            <button className="row" style={{ width: "100%", textAlign: "left" }} aria-pressed={upd} onClick={() => setUpd(!upd)}>
              <div className="grow"><div className="t-m b">Aggiorna la stima</div>
                <div className="t-xs faint">{upd ? `da ${meseLungo(ymAdd(ym, 1))} il Piano conta ${eur(v)}` : `la stima resta ${eur(l.amount || 0)}: vale solo per questa volta`}</div></div>
              <Toggle on={upd} />
            </button>
          </div>
        )}
        <div className="t-xs faint">Nel Passato resta scritto: stima {eur(est)}, arrivato {eur(v)}.</div>
      </div>
      <div className="ft"><button className="btn" disabled={!(v > 0.005)} onClick={go}><Check size={16} /> Conferma</button></div>
    </Sheet>
  );
};
/* "Aggiungi incasso" di un'entrata che si registra a mano */
const IncassoSheet = ({ id, cfg, txs, act, onClose }) => {
  const l = cfg.incomes.find((x) => x.id === id);
  const [v, setV] = useState(0);
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");
  if (!l) return null;
  const m = incomeBox(cfg, txs).manual.find((x) => x.income.id === id);
  const dest = destOf(cfg, l);
  return (
    <Sheet onClose={onClose} title={`Incasso - ${l.name}`}>
      <div className="bd incasso">
        {m && <div className="sub">In {meseLungo(ymOf(todayISO()))}: {m.text}.</div>}
        <div className="row" style={{ alignItems: "flex-start" }}>
          <div className="field grow" style={{ minWidth: 0 }}><label>Importo</label><AmountField live value={v} onCommit={setV} /></div>
          <div className="field grow" style={{ minWidth: 0 }}><label>Data</label><input className="inp" type="date" value={date} max={todayISO()} onChange={(e) => e.target.value && setDate(e.target.value)} /></div>
        </div>
        <div className="field"><label>Nota (facoltativa)</label><input className="inp" value={note} placeholder={l.name} onChange={(e) => setNote(e.target.value)} /></div>
        <div className="t-xs faint">{dest.length ? `Segue la rotta di "${l.name}": ${dest.map((d) => `${pctFmt(d.pct)} a ${cfg.funds.find((f) => f.id === d.fundId)?.name || "un Fondo"}`).join(", ")}; il resto in Riserva.` : "Entra in Riserva; i Fondi a percentuale prendono la loro quota."}</div>
      </div>
      <div className="ft"><button className="btn" disabled={!(v > 0.005)} onClick={() => { act.addIncasso(id, v, note, date); onClose(); }}><Plus size={16} /> Aggiungi incasso</button></div>
    </Sheet>
  );
};
/* Riempi sceglie da dove prendere: la Riserva, oppure un altro Fondo o
   una Stella. Svuota rimanda sempre alla Riserva. */
const MoveSheet = ({ id, dir, cfg, E, act, onClose }) => {
  const f = cfg.funds.find((x) => x.id === id);
  const [amt, setAmt] = useState("");
  const [src, setSrc] = useState("res");
  const v = r2(parseAmt(amt));
  const others = cfg.funds.filter((x) => x.id !== id && x.state !== "closed");
  const srcBal = src === "res" ? E.res : (E.bal[src] || 0);
  const max = dir === "fill" ? Math.max(srcBal, 0) : Math.max(E.bal[id] || 0, 0);
  return (
    <Sheet onClose={onClose} title={dir === "fill" ? `Riempi ${f?.name}` : `Svuota ${f?.name}`}>
      <div className="bd" style={{ gap: 10 }}>
        {dir === "fill" ? (
          <div className="field"><label>Da</label>
            <div className="rail" style={{ padding: "2px 0 4px", margin: 0 }}>
              <button className={"chip" + (src === "res" ? " on" : "")} onClick={() => setSrc("res")}><Anchor size={14} />Riserva <span className="num t-xs">{eurK(E.res)}</span></button>
              {others.map((o) => (
                <button key={o.id} className={"chip" + (src === o.id ? " on" : "")} onClick={() => setSrc(o.id)}>
                  <span style={{ color: src === o.id ? "inherit" : colOf(o), display: "grid" }}><IcoOf k={o.icon} size={14} /></span>{o.name}
                  <span className="num t-xs">{eurK(E.bal[o.id] || 0)}</span></button>
              ))}
            </div>
          </div>
        ) : <div className="sub">Da questo Fondo ({eur(E.bal[id] || 0)}) alla Riserva.</div>}
        <AmountBig value={amt} /><Keypad value={amt} onChange={setAmt} />
        <div className="row">
          <button className="btn ghost sm" onClick={() => setAmt(fmtIn(max))}>Tutto ({eur(max)})</button>
          <div className="grow" />
        </div>
        {dir === "fill" && src !== "res" && <div className="t-xs faint">Spostamento tra buste: la Riserva non cambia.</div>}
      </div>
      <div className="ft"><button className="btn" disabled={v <= 0} onClick={() => { act.move(id, dir, v, src === "res" ? null : src); onClose(); }}><Check size={16} /> Conferma</button></div>
    </Sheet>
  );
};

/* Scelta del primo riempimento: la stessa nell'avvio, alla creazione di
   un Fondo o di una Stella, e come impostazione predefinita. */
const StartChoice = ({ mode, setMode, plan, title = "Riempimento adesso", withNone }) => (
  <div className="field">
    <label className="row" style={{ gap: 6 }}>{title}
      <Hint to="fondo">Quanto passa subito dalla Riserva. Poi seguono le ricariche normali.</Hint></label>
    <Seg value={mode} onChange={setMode} grid={withNone}
      items={[...START_MODES.map((m) => [m, m === "skip" ? "Salta la prossima" : START_LABEL[m]]), ...(withNone ? [["none", "Non adesso"]] : [])]} />
    <div className="t-xs dim">{mode === "none" ? "Niente adesso: Fondi e Stelle si riempiono al primo giorno di ricarica." : START_HINT[mode]}{plan && mode !== "none" ? ` Adesso ${eur(plan.tot)}${plan.next ? `, prossima ricarica il ${dayShort(plan.next)}` : ""}${plan.skip ? " (salta)" : ""}.` : ""}{plan && mode !== "none" && plan.short ? " La Riserva non basta: ridotto in proporzione." : ""}</div>
  </div>
);

/* ============ FOGLIO - CREA O MODIFICA FONDO E STELLA ===================
   Un solo editore: la Stella è un Fondo con la sezione "Traguardo" accesa. */
const FundEditSheet = ({ id, draft, star: star0, convert, have = 0, res = 0, cfg, act, onClose }) => {
  const ex = id ? cfg.funds.find((x) => x.id === id) : null;
  const isStar0 = ex ? (convert ? !ex.star : !!ex.star) : !!star0;
  const [name, setName] = useState(ex?.name || draft?.name || "");
  const [icon, setIcon] = useState(ex?.icon || draft?.icon || (isStar0 ? "star" : "basket"));
  const [color, setColor] = useState(ex?.color || draft?.color || ICONS[ex?.icon || draft?.icon || (isStar0 ? "star" : "basket")].color);
  const [kind, setKind] = useState(ex?.rule?.kind || "calendar");
  const [value, setValue] = useState(ex?.rule?.value ?? draft?.value ?? 0);
  const [cap, setCap] = useState(ex?.cap || "accumulate");
  const [isStar, setIsStar] = useState(isStar0);
  const [target, setTarget] = useState(ex?.star?.target ?? draft?.target ?? 0);
  const [date, setDate] = useState(ex?.star?.date || isoAt(draft?.months || 12, 28));
  const [after, setAfter] = useState(ex?.star?.after || "stop");
  const [seed, setSeed] = useState(0);
  const [mode, setMode] = useState(cfg.startMode || DEFAULT_CFG.startMode);
  /* calendario della ricarica (inizio e pause) e fuori conto: si salvano con il pulsante in fondo */
  const comet = isComet(ex), nowYm = ymOf(todayISO());
  const [plan, setPlanD] = useState(() => fundPlan(ex));
  const [pa, setPa] = useState(null);
  const [pb, setPb] = useState(null);
  const [out, setOut] = useState(ex ? isOut(ex) : !!draft?.out);
  const [worth, setWorth] = useState(ex?.worth ? r2(+ex.worth.v || 0) : 0);
  const P = { plan, rule: { kind }, star: null };
  const agenda = planAgenda(P);
  const agendaOff = (x) => setPlanD(x.kind === "pause" ? planDelPause(P, x.from) : x.kind === "from" ? planFrom(P, null) : planSetOver(P, x.ym, null));
  const planChanged = JSON.stringify(plan) !== JSON.stringify(fundPlan(ex));
  const ok = name.trim().length > 0 && (!isStar || target > 0);
  const canStart = !ex && kind === "calendar" && value > 0 && !(plan.from && plan.from > nowYm) && !pauseNow(P);
  const preview = canStart ? startPlan(cfg, [{ id: "n", value, star: isStar ? { target } : null }], mode, r2(res - seed), todayISO()) : null;
  const months = Math.max(0, monthsUntil(date));
  const need = Math.max(0, target - (ex ? have : seed));
  const save = () => {
    const cal = planChanged ? { plan } : {};
    if (comet) { act.editFund(id, { name: name.trim(), icon, color, ...cal }); onClose(); return; }
    const w = out && worth > 0.005 ? (ex?.worth && r2(+ex.worth.v) === r2(worth) ? ex.worth : { v: r2(worth), at: todayISO() }) : null;
    const patch = { name: name.trim(), icon, color, rule: { kind, value: r2(value) }, cap,
      star: isStar ? { target: r2(target), date, after, start: planChanged ? null : ex?.star?.start || null } : null, ...cal,
      ...(out || (ex && isOut(ex)) ? { out } : {}), ...(w || ex?.worth ? { worth: w } : {}) };
    if (ex) act.editFund(id, patch); else act.addFund(patch, seed, canStart ? mode : null);
    onClose();
  };
  return (
    <Sheet onClose={onClose} title={ex ? (convert ? (isStar ? "Dagli un traguardo" : "Torna Fondo") : "Modifica") : isStar ? "Nuova Stella" : out ? "Nuovo investimento" : "Nuovo Fondo"} tall>
      <div className="bd">
        <div className="field"><label>Nome</label>
          <input className="inp" value={name} placeholder={isStar ? "Es. Viaggio in Giappone" : "Es. Spesa alimentare"} onChange={(e) => setName(e.target.value)} autoFocus={!ex} /></div>
        <IconColorPicker icon={icon} color={color} onIcon={setIcon} onColor={setColor} />
        {comet && <div className="sub">La quota della Cometa si calcola da sola dalle sue voci. Qui puoi cambiarle nome e colore, e dire da quando o in quali mesi la ricarica si ferma.</div>}
        {!comet && <div className="field"><label className="row" style={{ gap: 6 }}>Ricarica dalla Riserva
          <Hint to="fondo">Come si riempie: una cifra fissa ogni mese, oppure una quota di ogni entrata.</Hint></label>
          <Seg value={kind} onChange={setKind} items={[["calendar", "Importo fisso"], ["percent", "% delle entrate"]]} />
          <div className="row" style={{ marginTop: 4 }}>
            <AmountField live value={value} onCommit={setValue} className="inp num" />
            <span className="t-s dim" style={{ whiteSpace: "nowrap" }}>{kind === "percent" ? "% di ogni entrata" : "al mese"}</span>
          </div>
        </div>}
        <div className="field calendario"><label className="row" style={{ gap: 6 }}>Calendario della ricarica (facoltativo)
          <Hint to="ricarica">Da quale mese comincia a ricevere, e i mesi in cui la ricarica si ferma. Vale anche per le quote in percentuale e per le destinazioni delle entrate.</Hint></label>
          <div className="calrow"><span>Ricarica dal mese</span>
            <MonthField value={plan.from} onChange={(ym) => setPlanD(planFrom(P, ym))} label="Ricarica dal mese" /></div>
          <div className="calrow"><span>Pausa da</span>
            <MonthField value={pa} onChange={setPa} label="Pausa da" min={nowYm} />
            <span>a</span>
            <MonthField value={pb} onChange={setPb} label="Pausa a" min={pa || nowYm} />
            <button className="btn ghost sm" disabled={!pa} onClick={() => { setPlanD(planAddPause(P, pa, pb)); setPa(null); setPb(null); }}><Plus size={14} /> Aggiungi</button></div>
          <div className="t-xs faint">Senza il secondo mese la pausa resta finché non la togli. Per un solo mese diverso dagli altri usa "Un mese diverso" nella scheda, o Mese per mese.</div>
          {agenda.length > 0 && <><div className="t-xs b dim" style={{ marginTop: 4 }}>In programma</div><AgendaList items={agenda} onRemove={agendaOff} /></>}
        </div>
        {!comet && !isStar && kind === "calendar" && (
          <div className="field"><label className="row" style={{ gap: 6 }}>A fine mese
            <Hint to="fondo">Cosa fare con l'avanzo: tenerlo e sommarlo, oppure rabboccare solo fino alla cifra.</Hint></label>
            <Seg value={cap} onChange={setCap} items={[["accumulate", "Accumula il resto"], ["top", "Riporta all'importo"]]} />
            <div className="t-xs faint">{cap === "top" ? "La ricarica rabbocca fino all'importo e non oltre." : "Quello che avanza resta, e il mese dopo si somma alla ricarica."}</div></div>
        )}
        {!comet && <div className="card" style={{ borderColor: isStar ? "var(--act-line)" : undefined }}>
          <button className="row" style={{ width: "100%", textAlign: "left" }} onClick={() => setIsStar(!isStar)}>
            <Star size={16} style={{ color: isStar ? "var(--act)" : "var(--ink-3)" }} />
            <div className="grow"><div className="t-m b">Traguardo</div><div className="t-xs faint">Con un traguardo e una data il Fondo diventa una Stella e accumula sempre.</div></div>
            <div style={{ width: 40, height: 24, borderRadius: 99, background: isStar ? "var(--ottone)" : "var(--line-2)", position: "relative", flex: "none", transition: "background .2s" }}>
              <i style={{ position: "absolute", top: 3, left: isStar ? 19 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left .2s" }} /></div>
          </button>
          {isStar && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
              <div className="row">
                <div className="field grow"><label>Traguardo</label><AmountField live value={target} onCommit={setTarget} /></div>
                <div className="field grow"><label>Entro</label><input className="inp" type="date" value={date} min={todayISO()} onChange={(e) => e.target.value && setDate(e.target.value)} /></div>
              </div>
              {target > 0 && months > 0 && <div className="t-xs dim">Per arrivarci in {monthsWord(months)} servono circa {eur(r2(need / months))} al mese.
                {value > 0 && kind === "calendar" && need / months > value + 0.005 ? " Con l'assegnazione di adesso arrivi dopo." : ""}</div>}
              <div className="field"><label>Al traguardo</label>
                <Seg value={after} onChange={setAfter} items={[["stop", "Si ferma"], ["keep", "Continua fino alla data"]]} /></div>
            </div>
          )}
        </div>}
        {!comet && <div className="card outcard" style={{ borderColor: out ? "var(--act-line)" : undefined }}>
          <button className="row" style={{ width: "100%", textAlign: "left" }} aria-pressed={out} onClick={() => setOut(!out)}>
            <TrendingUp size={16} style={{ color: out ? "var(--act)" : "var(--ink-3)" }} />
            <div className="grow"><div className="t-m b">Fuori conto</div><div className="t-xs faint">Per gli investimenti: soldi versati altrove. Il saldo è il versato, e non entra in "in tutto" né nel Punto.</div></div>
            <Toggle on={out} />
          </button>
          {out && (
            <div className="field" style={{ marginTop: 14 }}><label>Valore di oggi (facoltativo)</label>
              <AmountField live value={worth} onCommit={setWorth} />
              <div className="t-xs faint">Solo informativo, lo scrivi tu quando vuoi: "versato 5.000,00 - vale 5.400,00". Non muove soldi.</div></div>
          )}
        </div>}
        {canStart && <StartChoice mode={mode} setMode={setMode} plan={preview} />}
        {!ex && (
          <div className="field"><label>Già da parte (facoltativo)</label>
            <AmountField live value={seed} onCommit={setSeed} />
            <div className="t-xs faint">Soldi già in Riserva che sono destinati qui: si spostano subito.</div></div>
        )}
      </div>
      <div className="ft"><button className="btn" disabled={!ok} onClick={save}><Check size={16} /> {ex ? "Salva" : "Crea"}</button></div>
    </Sheet>
  );
};

/* ====================== FOGLIO - RISERVA ================================ */
const LOGL = { in: "Entrata", dest: "Destinazione di un'entrata", refill: "Ricarica", quota: "Quota delle entrate", fill: "Riempimento", seed: "Già da parte", start: "Primo riempimento",
  empty: "Svuotamento", residual: "Residuo di un Fondo chiuso", over: "Copertura di un Fondo", point: "Scarto del Punto" };
const ReserveSheet = ({ E, open, onClose }) => (
  <Sheet onClose={onClose} title="Riserva" tall>
    <div className="bd">
      <div className="card" style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div className="ico" style={{ width: 48, height: 48, borderRadius: 15, background: "var(--sky)", display: "grid", placeItems: "center", color: "var(--nebbia)" }}><Anchor size={22} /></div>
        <div className="grow"><div className="t-xs dim">Libera, dopo aver riempito tutto</div><div className={"num t-l" + (E.res < -0.005 ? " neg" : "")}>{eur(E.res)}</div></div>
      </div>
      <div className="sub">Ogni entrata arriva qui intera. Da qui partono le ricariche dei Fondi; se un Fondo non basta, la differenza la mette la Riserva. Non è un salvadanaio: è quello che ti resta libero.</div>
      <div>
        <div className="t-s b" style={{ marginBottom: 6 }}>Registro</div>
        {E.log.length === 0 ? <div className="empty">Ancora niente.</div> : (
          <div className="card" style={{ padding: "0 14px" }}>
            {E.log.slice(0, 80).map((l, i) => (
              <button key={l.id + i} className="inline" style={{ width: "100%", textAlign: "left" }} onClick={() => open({ type: "tx", id: l.id })}>
                <div className="nm">{LOGL[l.k]}{l.ref ? ` - ${l.ref}` : ""}<small>{dayLabel(l.d)}</small></div>
                <span className={"num t-s " + (l.v > 0 ? "pos" : "")}>{l.v > 0 ? "+" : ""}{eur(l.v)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  </Sheet>
);

/* ========================= FOGLIO - FAI IL PUNTO ======================== */
const PointSheet = ({ cfg, E, act, onPoint, onClose, preset, presetNote }) => {
  const [rows, setRows] = useState(cfg.accounts.map((a, i) => ({ ...a, v: preset != null && i === 0 ? r2(Math.max(preset, 0)) : 0 })));
  const tot = sumRows(rows);
  const delta = r2(tot - E.netWorth);
  const touched = rows.some((r) => r.v > 0);
  const go = () => {
    act.setAccounts(rows.filter((r) => r.name.trim()).map(({ id, name }) => ({ id, name: name.trim() })));
    onPoint(delta); onClose();
  };
  return (
    <Sheet onClose={onClose} title="Fai il Punto" tall>
      <div className="bd">
        <div className="sub">Scrivi quanto c'è davvero su ogni conto, adesso. La somma si confronta con quello che dice sestante, e lo scarto va in Riserva.{presetNote ? ` ${presetNote}` : ""}</div>
        <AccountRows rows={rows} setRows={setRows} />
        <div className="card">
          <div className="kv"><span className="k">Sui tuoi conti</span><span className="num b">{eur(tot)}</span></div>
          <div className="kv"><span className="k">Secondo sestante<small>Riserva più Fondi{cfg.funds.some((f) => isOut(f) && f.state !== "closed") ? ", senza gli Investimenti (fuori conto)" : ""}</small></span><span className="num">{eur(E.netWorth)}</span></div>
          <div className="kv"><span className="k b">Scarto</span><span className={"num b " + (delta > 0.005 ? "pos" : delta < -0.005 ? "neg" : "")}>{delta > 0 ? "+" : ""}{eur(delta)}</span></div>
        </div>
        {touched && <div className="t-s dim">{Math.abs(delta) < 0.005 ? "Sei esattamente in rotta." : delta > 0 ? `Hai ${eur(delta)} più del previsto: vanno in Riserva.` : `Mancano ${eur(-delta)} rispetto al previsto: la Riserva scende di tanto.`}</div>}
      </div>
      <div className="ft"><button className="btn" disabled={!touched} onClick={go}><Scale size={16} /> Fai il Punto</button></div>
    </Sheet>
  );
};

/* ============================ FOGLIO - PIANO ============================
   Tutto quello che gira da solo: Entrate, assegnazioni, Spese fisse. */
const PlanSheet = ({ cfg, F, act, open, onClose }) => {
  const [openSec, setOpenSec] = useState({ inc: true, funds: true, stars: true, inv: true, fixed: true });
  const tg = (k) => setOpenSec((o) => ({ ...o, [k]: !o[k] }));
  const live = cfg.funds.filter((f) => f.state !== "closed");
  const funds = live.filter((f) => !f.star && !isComet(f) && !isOut(f));
  const stars = live.filter((f) => (f.star || isComet(f)) && !isOut(f));
  const invs = live.filter(isOut);
  const cometId = cometOf(cfg)?.id || null;
  const fixedRows = cfg.fixed.filter((r) => !cometId || r.fundId !== cometId);   /* le voci della Cometa stanno nella sua scheda */
  const sumOf = (l) => eur(r2(l.reduce((s, f) => s + (f.state === "active" ? F.monthly(f) : 0), 0)));
  const left = F.resDelta;
  const tone = F.income <= 0 && F.totalRefill <= 0 ? "var(--ink-3)" : left < -0.005 ? "var(--neg)" : left < F.income * .1 ? "var(--ottone-ink)" : "var(--pos)";
  const Head = ({ k, title, cnt, onAdd, hint }) => (
    <div className="sec" style={{ padding: "12px 0 6px" }}>
      <button className={"tgl" + (openSec[k] ? "" : " closed")} onClick={() => tg(k)}><ChevronDown size={16} /></button>
      <h2>{title}</h2>{hint}<span className="cnt">{cnt}</span><div className="grow" />
      {onAdd && <button className="add" onClick={onAdd} aria-label="Aggiungi"><Plus size={16} /></button>}
    </div>
  );
  const AssignRow = ({ f }) => (
    <div className="inline">
      <div className="ico" style={{ background: colOf(f) }}><IcoOf k={f.icon} size={15} /></div>
      <button className="nm" style={{ textAlign: "left" }} onClick={() => open({ type: "fund", id: f.id })}>{f.name}
        <small>{isComet(f) ? "Cometa - quota calcolata da sola" : f.rule.kind === "percent" ? `${f.rule.value}% delle entrate - ${eur(F.monthly(f))} al mese` : f.star ? `entro ${ymTag(ymOf(f.star.date))}` : isOut(f) ? "fuori conto" : f.cap === "top" ? "riporta all'importo" : "accumula"}{f.state === "paused" || pauseLabel(f) === "in pausa" ? " - in pausa" : pauseLabel(f) ? ` - in pausa ${pauseLabel(f)}` : ""}</small></button>
      {isComet(f) ? <div className="amt num t-s" style={{ width: 96, paddingRight: 10 }}>{eur(f.state === "active" ? F.monthly(f) : 0)}</div>
        : <div className="amt" style={{ display: "flex", alignItems: "center", gap: 4, width: 96 }}><AmountField value={f.rule.value} onCommit={(v) => act.setRule(f.id, v)} className="" />
          {f.rule.kind === "percent" && <span className="t-xs dim">%</span>}</div>}
      <button className="rowcmd" aria-label="Chiudi o elimina" onClick={() => open({ type: "fundEnd", id: f.id })}><MoreHorizontal size={16} /></button>
    </div>
  );
  return (
    <Sheet onClose={onClose} title="Piano" tall>
      <div className="bd" style={{ gap: 4 }}>
        <div className="card" style={{ borderLeft: `3px solid ${tone}`, marginBottom: 6 }}>
          <div className="trio">
            <span>Entrano al mese</span><span>Assegnati</span><span>Restano in Riserva</span>
            <b className="num mask">{eur(F.income)}</b><b className="num mask">{eur(F.totalRefill)}</b><b className="num mask" style={{ color: tone }}>{eur(left)}</b>
          </div>
          <div className="t-xs dim" style={{ marginTop: 8 }}>{left < -0.005 ? "Assegni più di quanto entra: la Riserva scende ogni mese." : left < F.income * .1 ? "Il margine è sottile: un imprevisto lo mangia." : F.income > 0 ? "C'è margine: quello che avanza resta libero in Riserva." : "Dichiara almeno un'Entrata per dare una rotta."}</div>
          <div className="kv" style={{ marginTop: 8, borderTop: "1px solid var(--line)", borderBottom: 0, paddingBottom: 0 }}>
            <span className="k row" style={{ gap: 6, minWidth: 0 }}>Giorno della ricarica
              <Hint to="ricarica">Il giorno in cui la Riserva riempie i Fondi e le Stelle: non è il giorno dello stipendio. Se la Riserva non basta, tutti in proporzione.</Hint></span>
            <select className="inp sm" style={{ width: "auto", flex: "0 1 112px", minWidth: 92 }} value={cfg.refill?.day ?? 1} onChange={(e) => act.setRefillDay(+e.target.value)} aria-label="Giorno della ricarica">
              {Array.from({ length: 28 }, (_, i) => <option key={i + 1} value={i + 1}>il {i + 1}</option>)}
              <option value={0}>ultimo del mese</option>
            </select>
          </div>
          <div className="t-xs faint ricnote" style={{ marginTop: 6 }}>La ricarica è il giorno in cui la Riserva riempie i Fondi, qualunque sia il giorno in cui incassi. Se incassi in giorni variabili usa "La registro io" per l'entrata e i Fondi a percentuale.</div>
        </div>
        <Head k="inc" title="Entrate stimate" cnt={`${cfg.incomes.length}`} onAdd={() => open({ type: "incomeEdit" })}
          hint={<Hint to="entrate">Quanto stimi che entri e quando. Ognuna si registra da sola nel suo giorno, oppure la registri tu incasso per incasso.</Hint>} />
        {openSec.inc && (cfg.incomes.length === 0 ? <div className="empty">Cosa entra e quando, anche solo una stima mensile. Si registrano da sole nel giorno in cui cadono, oppure le registri tu.</div> : (
          <div className="card" style={{ padding: "0 14px" }}>
            {cfg.incomes.map((l) => (
              <div key={l.id} className="inline">
                <div className="ico" style={{ background: colOf(l) }}><IcoOf k={l.icon} size={15} /></div>
                <button className="nm" style={{ textAlign: "left" }} onClick={() => open({ type: "incomeEdit", id: l.id })}>{l.name}
                  <small>{recSummary(l)}{incAuto(l) ? "" : " - la registro io"}{l.endYm ? ` - fino a ${ymTag(l.endYm)}` : ""}{l.startYm && l.startYm > ymOf(todayISO()) ? ` - da ${ymTag(l.startYm)}` : ""}{l.active === false ? " - ferma" : ""}</small></button>
                <div className="amt" style={{ width: 96 }}><AmountField value={l.amount} onCommit={(v) => act.editIncome(l.id, { amount: v })} className="" /></div>
                <button className="rowcmd" aria-label="Ferma o elimina" onClick={() => act.askEndRule("incomes", l.id)}><MoreHorizontal size={16} /></button>
              </div>
            ))}
          </div>
        ))}
        <Head k="funds" title="Ai Fondi" cnt={`${funds.length} - ${sumOf(funds)}`} onAdd={() => open({ type: "fundEdit" })}
          hint={<Hint to="fondo">Quanto riceve ogni Fondo al mese. Cambia la cifra qui.</Hint>} />
        {openSec.funds && (funds.length === 0 ? <div className="empty">Nessun Fondo: le assegnazioni compaiono qui.</div> : <div className="card" style={{ padding: "0 14px" }}>{funds.map((f) => <AssignRow key={f.id} f={f} />)}</div>)}
        <Head k="stars" title="Alle Stelle" cnt={`${stars.length} - ${sumOf(stars)}`} onAdd={() => open(cometId ? { type: "fundEdit", star: true } : { type: "starNew" })}
          hint={<Hint to="stella">Quanto va ogni mese a ogni traguardo. Più metti, prima arrivi. La quota della Cometa si calcola da sola dalle sue voci.</Hint>} />
        {openSec.stars && (stars.length === 0 ? <div className="empty">Nessuna Stella ancora.</div> : <div className="card" style={{ padding: "0 14px" }}>{stars.map((f) => <AssignRow key={f.id} f={f} />)}</div>)}
        {invs.length > 0 && <>
          <Head k="inv" title="Agli Investimenti" cnt={`${invs.length} - ${sumOf(invs)}`} onAdd={() => open({ type: "fundEdit", draft: { out: true, icon: "gain" } })}
            hint={<Hint to="investimenti">Fondi fuori conto: quello che versi ogni mese esce da "in tutto".</Hint>} />
          {openSec.inv && <div className="card" style={{ padding: "0 14px" }}>{invs.map((f) => <AssignRow key={f.id} f={f} />)}</div>}
        </>}
        <Head k="fixed" title="Spese fisse" cnt={`${fixedRows.length}`} onAdd={() => open({ type: "fixedEdit" })}
          hint={<Hint to="piano">Spese che si ripetono, come affitto o abbonamenti. Escono da sole dal loro Fondo.</Hint>} />
        {openSec.fixed && (fixedRows.length === 0 ? <div className="empty">Abbonamenti, affitto, rate: escono da un Fondo, da sole, nel giorno in cui cadono. Quelle che tornano ogni tanto (assicurazione, bollo) stanno meglio nella Cometa.</div> : (
          <div className="card" style={{ padding: "0 14px" }}>
            {fixedRows.map((r) => { const f = cfg.funds.find((x) => x.id === r.fundId); return (
              <div key={r.id} className="inline">
                <div className="ico" style={{ background: colOf(f || { icon: "wallet" }) }}><IcoOf k={f?.icon || "wallet"} size={15} /></div>
                <button className="nm" style={{ textAlign: "left" }} onClick={() => open({ type: "fixedEdit", id: r.id })}>{r.name}<small>{f?.name || "senza Fondo"} - {recSummary(r)}{r.active === false ? " - ferma" : ""}</small></button>
                <span className="num t-s">{eur(r.amount)}</span>
                <button className="rowcmd" aria-label="Ferma o elimina" onClick={() => act.askEndRule("fixed", r.id)}><MoreHorizontal size={16} /></button>
              </div>); })}
          </div>
        ))}
      </div>
    </Sheet>
  );
};

/* ================= FOGLIO - ENTRATA (nel Piano) ========================= */
const IncomeEditSheet = ({ id, cfg, act, onClose }) => {
  const ex = id ? cfg.incomes.find((x) => x.id === id) : null;
  const [name, setName] = useState(ex?.name || "");
  const [icon, setIcon] = useState(ex?.icon || "salary");
  const [color, setColor] = useState(ex?.color || ICONS.salary.color);
  const [amount, setAmount] = useState(ex?.amount || 0);
  const [rep, setRep] = useState(ex ? { unit: ex.unit, every: ex.every, months: ex.months, start: ex.start } : { unit: "month", every: 1, months: null, start: todayISO().slice(0, 8) + "27" });
  const [startYm, setStartYm] = useState(ex?.startYm || null);
  const [endYm, setEndYm] = useState(ex?.endYm || null);
  const [dest, setDest] = useState((ex?.dest || []).map((d) => ({ ...d })));
  const [auto, setAuto] = useState(ex ? incAuto(ex) : true);
  const live = cfg.funds.filter((f) => f.state === "active");
  const destTot = r2(dest.reduce((s, d) => s + (d.pct || 0), 0));
  const ok = name.trim() && amount > 0 && destTot <= 100.005;
  const save = () => {
    const patch = { name: name.trim(), icon, color, amount: r2(amount), unit: rep.unit, every: rep.every, months: rep.months, start: rep.start, startYm, endYm,
      dest: dest.filter((d) => d.fundId && d.pct > 0).map((d) => ({ fundId: d.fundId, pct: r2(d.pct) })),
      ...(auto ? (ex && ex.auto === false ? { auto: true } : {}) : { auto: false }) };
    if (ex) { act.saveRule("incomes", id, patch, onClose); return; }
    act.addIncome(patch); onClose();
  };
  return (
    <Sheet onClose={onClose} title={ex ? "Entrata stimata" : "Nuova entrata stimata"} tall>
      <div className="bd">
        <div className="field"><label>Nome</label><input className="inp" value={name} placeholder="Es. Entrate mensili, fatture, affitto incassato" onChange={(e) => setName(e.target.value)} autoFocus={!ex} /></div>
        <div className="field"><label>Stima</label><div className="row"><AmountField live value={amount} onCommit={setAmount} /><span className="t-s dim">ogni volta</span></div></div>
        <RepPicker value={rep} onChange={setRep} />
        <div className="field incmodo"><label className="row" style={{ gap: 6 }}>Quando arriva
          <Hint to="entrate">Due modi: entra da sola nel suo giorno all'importo stimato, oppure la stima resta una previsione e gli incassi li aggiungi tu.</Hint></label>
          <Seg value={auto ? "auto" : "man"} onChange={(k) => setAuto(k === "auto")} items={[["auto", "Si registra da sola"], ["man", "La registro io"]]} />
          <div className="t-xs dim" style={{ lineHeight: 1.45 }}>{auto ? "Entra da sola nel suo giorno all'importo stimato. Se arriva diverso la correggi con un tocco dal Presente, nei giorni dopo l'arrivo." : "La stima serve al Piano e al Futuro. Gli incassi veri li aggiungi tu dal +, uno alla volta, e il mese mostra quanto è arrivato sulla stima."}</div>
          <div className="t-xs faint" style={{ lineHeight: 1.45 }}>{auto ? "Per chi incassa in giorni variabili (fatture, turni): \"La registro io\", con i Fondi a percentuale." : "Per uno stipendio fisso: \"Si registra da sola\", e se è diverso lo correggi con un tocco."}</div>
        </div>
        <IconColorPicker icon={icon} color={color} onIcon={setIcon} onColor={setColor} only={INC_ICONS} />
        <div className="row">
          <div className="field grow"><label>Vale da (facoltativo)</label><MonthField value={startYm} onChange={setStartYm} /></div>
          <div className="field grow"><label>Fino a (facoltativo)</label><MonthField value={endYm} onChange={setEndYm} /></div>
        </div>
        <div className="field"><label className="row" style={{ gap: 6 }}>Quando arriva, va a (facoltativo)
          <Hint to="piano">Una parte va subito a Fondi o Stelle; il resto resta in Riserva. Utile per tredicesime e premi.</Hint></label>
          {dest.map((d, i) => (
            <div key={i} className="row" style={{ gap: 6 }}>
              <select className="inp sm" style={{ flex: 1, minWidth: 0 }} value={d.fundId || ""} aria-label="Destinazione"
                onChange={(e) => setDest(dest.map((x, j) => (j === i ? { ...x, fundId: e.target.value } : x)))}>
                <option value="" disabled>Scegli</option>
                {live.map((f) => <option key={f.id} value={f.id}>{f.star ? "Stella: " : ""}{f.name}</option>)}
              </select>
              <div className="amt" style={{ width: 74 }}><AmountField live value={d.pct} className="inp sm num" onCommit={(v) => setDest(dest.map((x, j) => (j === i ? { ...x, pct: clamp(v, 0, 100) } : x)))} /></div>
              <span className="t-s dim">%</span>
              <button className="icobtn" style={{ width: 30, height: 30 }} aria-label="Togli" onClick={() => setDest(dest.filter((_, j) => j !== i))}><X size={15} /></button>
            </div>
          ))}
          {live.length > 0 && <button className="btn ghost sm" style={{ alignSelf: "flex-start" }} onClick={() => setDest([...dest, { fundId: "", pct: dest.length ? 0 : 50 }])}><Plus size={14} /> Aggiungi una destinazione</button>}
          {dest.length > 0 && <div className={"t-xs " + (destTot > 100.005 ? "neg" : "dim")}>{destTot > 100.005 ? "Le percentuali superano il 100%." : `In Riserva resta il ${pctFmt(100 - destTot)}${amount > 0 ? `, ${eur(r2(amount * (100 - destTot) / 100))} ogni volta` : ""}.`}</div>}
        </div>
        {ex && <div className="row" style={{ gap: 8 }}>
          <button className="btn ghost sm" onClick={() => { act.editIncome(id, { active: ex.active === false, ...(ex.active === false ? { lastApplied: todayISO() } : {}) }); onClose(); }}>{ex.active === false ? <><Play size={14} /> Riattiva</> : <><Pause size={14} /> Ferma</>}</button>
          <div className="grow" />
          <button className="btn danger sm" disabled={cfg.incomes.length <= 1} onClick={() => { act.removeIncome(id); onClose(); }}><Trash2 size={14} /> Elimina</button>
        </div>}
      </div>
      <div className="ft"><button className="btn" disabled={!ok} onClick={save}><Check size={16} /> {ex ? "Salva" : "Aggiungi"}</button></div>
    </Sheet>
  );
};

/* ================= FOGLIO - SPESA FISSA (nel Piano) ===================== */
const FixedEditSheet = ({ id, cfg, act, onClose }) => {
  const ex = id ? cfg.fixed.find((x) => x.id === id) : null;
  /* non da un Fondo fuori conto; dalla Cometa solo le sue voci, che si fanno nella sua scheda */
  const funds = cfg.funds.filter((f) => f.state !== "closed" && ((!isOut(f) && !isComet(f)) || (ex && ex.fundId === f.id)));
  const [name, setName] = useState(ex?.name || "");
  const [amount, setAmount] = useState(ex?.amount || 0);
  const [fundId, setFundId] = useState(ex ? (funds.some((f) => f.id === ex.fundId) ? ex.fundId : null) : funds[0]?.id || null);
  const [rep, setRep] = useState(ex ? { unit: ex.unit, every: ex.every, months: ex.months, start: ex.start } : { unit: "month", every: 1, months: null, start: todayISO() });
  const [until, setUntil] = useState(ex?.until || "");
  const ok = name.trim() && amount > 0 && fundId;
  const save = () => {
    const patch = { name: name.trim(), amount: r2(amount), fundId, unit: rep.unit, every: rep.every, months: rep.months, start: rep.start, until: until || null };
    if (ex) { act.saveRule("fixed", id, patch, onClose); return; }
    act.addFixed(patch); onClose();
  };
  return (
    <Sheet onClose={onClose} title={ex ? "Spesa fissa" : "Nuova spesa fissa"} tall>
      <div className="bd">
        <div className="field"><label>Nome</label><input className="inp" value={name} placeholder="Es. Affitto, Netflix, assicurazione" onChange={(e) => setName(e.target.value)} autoFocus={!ex} /></div>
        <div className="field"><label>Importo</label><div className="row"><AmountField live value={amount} onCommit={setAmount} /><span className="t-s dim">ogni volta</span></div></div>
        <div className="field"><label>Esce dal Fondo</label>
          {funds.length === 0 ? <div className="empty">Crea prima un Fondo.</div> : (
            <div className="rail" style={{ padding: "2px 0 4px", margin: 0 }}>
              {funds.map((f) => <button key={f.id} className={"chip" + (fundId === f.id ? " on" : "")} onClick={() => setFundId(f.id)}>
                <span style={{ color: fundId === f.id ? "inherit" : colOf(f), display: "grid" }}><IcoOf k={f.icon} size={14} /></span>{f.name}</button>)}
            </div>)}
        </div>
        <RepPicker value={rep} onChange={setRep} />
        <div className="field"><label>Fino al (facoltativo)</label><input className="inp sm" type="date" value={until} onChange={(e) => setUntil(e.target.value)} style={{ width: 170 }} /></div>
        <div className="t-xs faint">{ex ? "Cambiare vale da adesso in avanti: quello che ha già prodotto resta." : "La prima volta si registra nella prossima data utile, non oggi."}</div>
        {ex && <div className="row" style={{ gap: 8 }}>
          <button className="btn ghost sm" disabled={ex.active === false && !fundId} onClick={() => { act.editFixed(id, { active: ex.active === false, ...(ex.active === false ? { fundId, lastApplied: todayISO() } : {}) }); onClose(); }}>{ex.active === false ? <><Play size={14} /> Riattiva</> : <><Pause size={14} /> Ferma</>}</button>
          <div className="grow" />
          <button className="btn danger sm" onClick={() => { act.removeFixed(id); onClose(); }}><Trash2 size={14} /> Elimina</button>
        </div>}
      </div>
      <div className="ft"><button className="btn" disabled={!ok} onClick={save}><Check size={16} /> {ex ? "Salva" : "Aggiungi"}</button></div>
    </Sheet>
  );
};

/* Conferma con due scelte, dentro l'app (le finestre del telefono non
   funzionano ovunque). */
const ConfirmSheet = ({ title, text, a, b, bDanger, onPick, onClose }) => (
  <Sheet onClose={onClose} title={title}>
    <div className="bd"><div className="sub">{text}</div></div>
    <div className="ft" style={{ flexDirection: "column" }}>
      {a && <button className="btn" onClick={() => onPick("a")}>{a}</button>}
      {b && <button className={"btn " + (bDanger ? "danger" : "line")} onClick={() => onPick("b")}>{bDanger && <Trash2 size={15} />}{b}</button>}
    </div>
  </Sheet>
);

/* Chiudere o eliminare un Fondo o una Stella, dal dettaglio o dalla sua
   riga nel Piano. Chiudi: il residuo torna in Riserva e lo storico resta
   con il suo nome. Elimina: se ci sono movimenti o spese fisse si sceglie
   dove passarli, un'altra busta o la Riserva; senza, si elimina e basta. */
const EndFundSheet = ({ id, cfg, E, txs, act, onDone, onClose }) => {
  const [step, setStep] = useState(0);
  const [to, setTo] = useState(null);
  const f = cfg.funds.find((x) => x.id === id);
  if (!f) return null;
  const n = txs.filter((t) => t.fundId === id || t.fromFundId === id).length;
  const nf = (cfg.fixed || []).filter((r) => r.fundId === id).length;
  const bal = E.bal[id] || 0;
  const others = cfg.funds.filter((x) => x.id !== id && x.state !== "closed");
  const dest = to === "res" ? null : to;
  const toName = to === "res" ? "Riserva" : others.find((x) => x.id === to)?.name || "";
  const word = isComet(f) ? "la Cometa" : f.star ? "la Stella" : "il Fondo";
  return (
    <Sheet onClose={onClose} title={step === 0 ? `Chiudere o eliminare ${f.name}?` : "Dove passano i movimenti?"}>
      <div className="bd">
        {step === 0 && <>
          <div className="card">
            <div className="kv"><span className="k b">Chiudi<small>{Math.abs(bal) > 0.005 ? `Il residuo di ${eur(bal)} torna in Riserva` : "Non ha residuo"}; lo storico resta con il suo nome.</small></span></div>
            <div className="kv"><span className="k b">Elimina<small>{n + nf > 0 ? `Sparisce del tutto: ${n === 1 ? "il suo movimento passa" : `i suoi ${n} movimenti passano`} a un'altra busta o alla Riserva, a tua scelta.` : "Non ha movimenti: sparisce e basta."}</small></span></div>
          </div>
        </>}
        {step === 1 && <>
          <div className="rail" style={{ padding: "2px 0 4px", margin: 0, flexWrap: "wrap" }}>
            <button className={"chip" + (to === "res" ? " on" : "")} onClick={() => setTo("res")}><Anchor size={14} />Riserva</button>
            {others.map((o) => (
              <button key={o.id} className={"chip" + (to === o.id ? " on" : "")} onClick={() => setTo(o.id)}>
                <span style={{ color: to === o.id ? "inherit" : colOf(o), display: "grid" }}><IcoOf k={o.icon} size={14} /></span>{o.name}</button>
            ))}
          </div>
          <div className="sub">{!to ? `Scegli dove passano i ${n} movimenti di ${f.name}.`
            : dest ? `Spese, ricariche e spostamenti passano a ${toName}, e con loro il saldo di ${eur(bal)}.`
            : `Le spese restano come uscite dalla Riserva; ricariche e svuotamenti spariscono, perché non spostano più niente. Il saldo di ${eur(bal)} torna in Riserva.`}
            {to && nf > 0 ? (dest ? ` Anche ${nf === 1 ? "la spesa fissa passa" : `le ${nf} spese fisse passano`} a ${toName}.` : ` ${nf === 1 ? "La spesa fissa si ferma" : `Le ${nf} spese fisse si fermano`}: per riattivarle, aprile e scegli un Fondo.`) : ""}</div>
        </>}
      </div>
      <div className="ft">
        {step === 0 ? <>
          <button className="btn line" onClick={() => { act.closeFund(id); onDone(); }}>Chiudi</button>
          <button className="btn danger" onClick={() => { if (n + nf > 0) setStep(1); else { act.deleteFund(id, null); onDone(); } }}><Trash2 size={15} /> Elimina</button>
        </> : <>
          <button className="btn ghost sm" onClick={() => setStep(0)}><ChevronLeft size={16} /> Indietro</button>
          <button className="btn danger" disabled={!to} onClick={() => { act.deleteFund(id, dest); onDone(); }}><Trash2 size={15} /> Elimina {word}</button>
        </>}
      </div>
    </Sheet>
  );
};

/* Dove va? Un'entrata appena arrivata, piu' grande del mese tipico (una
   tredicesima, un premio), si puo' mandare subito a Stelle e Fondi. Quello
   che non si assegna resta in Riserva. "Ogni volta" la salva come
   destinazione dell'entrata stimata. */
const AllocSheet = ({ txId, cfg, E, txs, act, onClose }) => {
  const t = txs.find((x) => x.id === txId);
  const inc = t && t.incomeId ? cfg.incomes.find((l) => l.id === t.incomeId) : null;
  const live = [...cfg.funds.filter((f) => f.state === "active" && f.star), ...cfg.funds.filter((f) => f.state === "active" && !f.star)];
  const [vals, setVals] = useState({});
  const [always, setAlways] = useState(false);
  if (!t) return null;
  const done = r2(txs.filter((x) => x.kind === "mov" && x.tag === "dest" && (x.id || "").endsWith("-" + txId)).reduce((s, x) => s + x.amount, 0));
  const tot = r2(Object.values(vals).reduce((s, v) => s + (v || 0), 0));
  const left = r2(t.amount - done - tot);
  return (
    <Sheet onClose={onClose} title="Dove va?" tall>
      <div className="bd">
        <div className="card row"><div className="grow"><div className="t-xs dim">{t.note || inc?.name || "Entrata"} - {dayShort(t.date)}</div>
          <div className="num t-l pos" style={{ marginTop: 2 }}>{eur(t.amount)}</div></div></div>
        <div className="sub">Dalle subito una rotta: quello che non assegni resta in Riserva, libero.{done > 0 ? ` ${eur(done)} sono già stati assegnati.` : ""}</div>
        <div className="card" style={{ padding: "0 14px" }}>
          {live.map((f) => { const s = f.star ? Math.max(0, r2(f.star.target - (E.bal[f.id] || 0))) : null; return (
            <div key={f.id} className="inline">
              <div className="ico" style={{ background: colOf(f) }}><IcoOf k={f.icon} size={15} /></div>
              <div className="nm">{f.name}<small>{f.star ? (s > 0 ? `mancano ${eur(s)}` : "traguardo raggiunto") : `saldo ${eur(E.bal[f.id] || 0)}`}</small></div>
              <div className="amt" style={{ width: 96 }}><AmountField live value={vals[f.id] || 0} className="" onCommit={(v) => setVals((o) => ({ ...o, [f.id]: r2(v) }))} /></div>
            </div>); })}
        </div>
        <div className="kv"><span className="k b">Resta in Riserva</span><span className={"num b " + (left < -0.005 ? "neg" : "")}>{eur(left)}</span></div>
        {inc && <button className="opt" onClick={() => setAlways(!always)}><span className={"ck" + (always ? " on" : "")}><Check size={14} strokeWidth={3} /></span>
          <span className="tx"><b>Fai così ogni volta</b><small>Salva queste quote come destinazione di "{inc.name}" nel Piano.</small></span></button>}
      </div>
      <div className="ft">
        <button className="btn ghost sm" style={{ whiteSpace: "nowrap" }} onClick={onClose}>Lascia in Riserva</button>
        <button className="btn" disabled={tot <= 0 || left < -0.005} onClick={() => { act.allocate(t, vals, always ? inc : null); onClose(); }}><Check size={16} /> Conferma</button>
      </div>
    </Sheet>
  );
};

/* =============== FOGLI - CATEGORIA E DETTAGLIO MOVIMENTO ================ */
/* Cerca: quello che si e' scritto e i filtri restano finche' l'app e'
   aperta, cosi' tornando da un movimento si ritrova l'elenco. */
let SEARCH_MEM = null;
const SearchSheet = ({ cfg, txs, test, long, voce: voce0, open, onClose }) => {
  const mem = SEARCH_MEM || {};
  const [q, setQ] = useState(mem.q || "");
  const [per, setPer] = useState(test ? mem.per || "sel" : "all");
  const [type, setType] = useState(mem.type || "all");
  const [voce, setVoce] = useState(mem.voce || voce0 || "");
  const [shown, setShown] = useState(mem.shown || 40);
  useEffect(() => { SEARCH_MEM = { q, per, type, voce, shown }; }, [q, per, type, voce, shown]);
  const voci = useMemo(() => searchVoci(cfg), [cfg]);
  const R = useMemo(() => searchPast(cfg, txs, { q, type, voce: voce || null, test: per === "sel" && test ? test : null }),
    [cfg, txs, q, type, voce, per, test]);
  const perLabel = long ? long.charAt(0).toUpperCase() + long.slice(1) : "Periodo scelto";
  const quit = () => { SEARCH_MEM = null; onClose(); };
  const head = type === "log" ? (R.logs === 1 ? "1 modifica al Piano" : `${R.logs} modifiche al Piano`)
    : (R.n === 1 ? "1 movimento" : `${R.n} movimenti`) + (R.logs ? ` - ${R.logs === 1 ? "1 modifica al Piano" : R.logs + " modifiche al Piano"}` : "");
  return (
    <Sheet onClose={quit} title="Cerca" tall>
      <div className="bd cerca" style={{ gap: 10 }}>
        <label className="cercain"><Search size={16} />
          <input type="search" inputMode="search" enterKeyHint="search" autoFocus={!mem.q} aria-label="Cerca" placeholder="Nota, Fondo, entrata o importo"
            value={q} onChange={(e) => { setQ(e.target.value); setShown(40); }} />
          {q && <button className="icobtn" aria-label="Cancella il testo" onClick={() => { setQ(""); setShown(40); }}><X size={15} /></button>}
        </label>
        {test && <Seg value={per} onChange={(v) => { setPer(v); setShown(40); }} items={[["sel", perLabel], ["all", "Tutto lo storico"]]} />}
        <div className="cercatipo"><Pills value={type} onChange={(v) => { setType(v); setShown(40); }} items={SEARCH_TYPES} /></div>
        <select className="inp sm" aria-label="Voce" value={voce} onChange={(e) => { setVoce(e.target.value); setShown(40); }}>
          <option value="">Tutte le voci</option>
          <optgroup label="Fondi e Stelle">{voci.funds.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</optgroup>
          <optgroup label="Entrate">{voci.incomes.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</optgroup>
        </select>
        <div className="card cercatot" aria-live="polite">
          <div className="row" style={{ gap: 6 }}><div className="t-s b">{head}</div>
            <Hint to="passato">Cerca per nota, nome del Fondo o dell'entrata, oppure importo: "25" trova 25,00 e 25,50. Qui sopra i conti dei soli movimenti trovati.</Hint></div>
          {type !== "log" && (
            <div className="trio3" style={{ marginTop: 8 }}>
              <div><span>Entrate</span><b className="num">{eur(R.inv)}</b></div>
              <div><span>Uscite</span><b className="num">{eur(R.outv)}</b></div>
              <div><span>Saldo</span><b className={"num " + (R.saldo >= -0.005 ? "pos" : "neg")}>{eur(R.saldo)}</b></div>
            </div>
          )}
        </div>
        {R.rows.length === 0 ? <div className="empty">Niente di trovato.{per === "sel" && test ? " Prova su tutto lo storico." : ""}</div> : (
          <div className="card cercaris" style={{ padding: "0 14px" }}>
            {R.rows.slice(0, shown).map((r, i, arr) => {
              const hd = i === 0 || arr[i - 1].date !== r.date;
              const ico = r.k === "log" ? null : r.kind === "out" ? (r.f?.icon || "wallet") : (r.l?.icon || "gift");
              return (
                <React.Fragment key={r.k + r.id}>
                  {hd && <div className="dayh">{dayLabel(r.date)}</div>}
                  {r.k === "log" ? (
                    <div className="inline logrow">
                      <div className="ico" style={{ background: "var(--ink-3)" }}><History size={15} /></div>
                      <div className="nm">{nbText(r.text)}<small>Modifica al Piano</small></div>
                    </div>
                  ) : (
                    <button className="inline" style={{ width: "100%", textAlign: "left" }} onClick={() => open({ type: "tx", id: r.id })}>
                      <div className="ico" style={{ background: r.kind === "out" ? colOf(r.f || { icon: "wallet" }) : colOf(r.l || { icon: "gift" }) }}><IcoOf k={ico} size={15} /></div>
                      <div className="nm">{r.name}<small>{r.sub}{r.t.fixedId || r.t.incomeId ? " - dal Piano" : ""}{estNote(r.t)}</small></div>
                      <span className={"num t-s " + (r.kind === "in" ? "pos" : "")}>{r.kind === "in" ? "+" : "-"}{eur(r.amount)}</span>
                    </button>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
        {R.rows.length > shown && <button className="btn ghost sm" style={{ width: "100%" }} onClick={() => setShown(shown + 40)}>
          Visualizza altri {Math.min(40, R.rows.length - shown)} <span className="faint" style={{ fontWeight: 400 }}>di {R.rows.length - shown}</span></button>}
      </div>
    </Sheet>
  );
};
const CatSheet = ({ kind, id, name, test, long, txs, open, onClose }) => {
  const list = txs.filter((t) => test(t.date) && (kind === "out" ? t.kind === "out" && (t.fundId || RES_KEY) === id : t.kind === "in" && (t.incomeId || "_") === id))
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <Sheet onClose={onClose} title={name} tall>
      <div className="bd">
        <div className="t-xs faint">{long ? long.charAt(0).toUpperCase() + long.slice(1) : ""} - {list.length} movimenti</div>
        <div className="card" style={{ padding: "0 14px" }}>
          {list.map((t) => (
            <button key={t.id} className="inline" style={{ width: "100%", textAlign: "left" }} onClick={() => open({ type: "tx", id: t.id })}>
              <div className="nm">{t.note || (kind === "out" ? "Spesa" : "Entrata")}<small>{dayLabel(t.date)}{t.fixedId || t.incomeId ? " - dal Piano" : ""}{estNote(t)}</small></div>
              <span className={"num t-s " + (kind === "in" ? "pos" : "")}>{kind === "in" ? "+" : "-"}{eur(t.amount)}</span>
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  );
};
const TxSheet = ({ t, cfg, act, onDelete, onAlloc, onFix, onClose }) => {
  const [amount, setAmount] = useState(t.amount);
  const [date, setDate] = useState(t.date);
  const [note, setNote] = useState(t.note || "");
  const [fundId, setFundId] = useState(t.fundId || null);
  const funds = cfg.funds.filter((f) => f.state !== "closed" && (!isOut(f) || f.id === t.fundId));
  const title = t.kind === "in" ? "Entrata" : t.kind === "out" ? "Spesa" : t.kind === "adj" ? "Scarto del Punto"
    : t.dir === "xfer" ? "Spostamento tra buste" : t.tag === "refill" ? "Ricarica" : t.tag === "percent" ? "Quota delle entrate" : t.tag === "dest" ? "Destinazione di un'entrata" : t.tag === "start" ? "Primo riempimento" : t.dir === "fill" ? "Riempimento" : "Svuotamento";
  const changed = amount !== t.amount || date !== t.date || note !== (t.note || "") || fundId !== (t.fundId || null);
  return (
    <Sheet onClose={onClose} title={title}>
      <div className="bd">
        <div className="row">
          <div className="field grow"><label>Importo</label><AmountField live value={amount} onCommit={setAmount} /></div>
          <div className="field grow"><label>Data</label><input className="inp" type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></div>
        </div>
        {(t.kind === "in" || t.kind === "out") && <div className="field"><label>Nota</label><input className="inp" value={note} onChange={(e) => setNote(e.target.value)} /></div>}
        {t.kind === "out" && (
          <div className="field"><label>Fondo</label>
            <div className="rail" style={{ padding: "2px 0 4px", margin: 0 }}>
              {funds.map((f) => <button key={f.id} className={"chip" + (fundId === f.id ? " on" : "")} onClick={() => setFundId(f.id)}>
                <span style={{ color: fundId === f.id ? "inherit" : colOf(f), display: "grid" }}><IcoOf k={f.icon} size={14} /></span>{f.name}</button>)}
            </div></div>
        )}
        {t.kind === "in" && t.est != null && <div className="t-s dim estline">Stimato {eur(t.est)}, arrivato {eur(t.amount)}{Math.abs(t.est - t.amount) < 0.005 ? ": come da stima" : ""}.</div>}
        {t.kind === "in" && t.est != null && onFix && <button className="btn ghost sm" style={{ alignSelf: "flex-start" }} onClick={() => onFix(t.id)}><Pencil size={14} /> Correggi l'importo e ricalcola le quote</button>}
        {(t.incomeId || t.fixedId) && <div className="t-xs faint">Nato dal Piano. Correggerlo qui cambia solo questa volta.</div>}
        {t.kind === "in" && onAlloc && <button className="btn ghost sm" style={{ alignSelf: "flex-start" }} onClick={() => onAlloc(t.id)}><Star size={14} /> Dove va? Dagli una rotta</button>}
        {(t.tag === "refill" || t.tag === "percent" || t.tag === "dest") && <div className="t-xs faint">Movimento automatico: puoi correggere l'importo o eliminarlo, il saldo si ricalcola.</div>}
      </div>
      <div className="ft">
        <button className="btn danger sm" onClick={() => onDelete(t.id)}><Trash2 size={15} /> Elimina</button>
        <button className="btn" disabled={!changed || amount <= 0} onClick={() => { act.editTx(t.id, { amount: r2(amount), date, note: note.trim(), ...(t.kind === "out" ? { fundId } : {}) }); onClose(); }}><Check size={16} /> Salva</button>
      </div>
    </Sheet>
  );
};

/* ultimo giorno del mese */
const monthEnd = (ym) => `${ym}-${p2(daysInMonth(+ym.slice(0, 4), +ym.slice(5, 7) - 1))}`;
/* ===================== MESE PER MESE (1.11) =============================
   I dati della tabella, senza disegnarla. Colonne: i mesi passati che hanno
   movimenti (kind "past", effettivo), il mese in corso ("now", effettivo e
   pianificato), i mesi del Piano ("plan"). Gruppi: Entrate, Ai Fondi, Alle
   Stelle (con la Cometa), Investimenti (i Fondi fuori conto, se ci sono).
   Effettivo: per un'entrata l'arrivato; per un Fondo lo speso (in put il
   ricevuto); per Stelle e Investimenti il messo da parte netto (in spent le
   spese). Piano: quanto riceve nel mese, con pause ed eccezioni.
   Ogni cella: { v, plan, marks, note, due }; nel mese in corso v e'
   l'effettivo e plan il pianificato (per le entrate val e' il maggiore fra
   arrivato e stima). marks: "pause", "from" (non ancora iniziato), "skip",
   "over" (importo diverso), "done" (traguardo raggiunto), "due" (scadenza
   di una ricorrenza, con l'elenco in due). */
const MONTH_MARKS = { pause: "Pausa", from: "Non ancora iniziato", skip: "Mese saltato", over: "Importo diverso solo quel mese",
  done: "Traguardo raggiunto", due: "Scadenza di una ricorrenza" };
function buildMonths(cfg, F, E, txs, opt) {
  const nPast = (opt && opt.past) || 12;
  const now = ymAt(0);
  const firstYm = txs.reduce((m, t) => (!m || t.date < m ? t.date : m), null);
  const past = Array.from({ length: nPast }, (_, i) => ymAt(i - nPast)).filter((ym) => firstYm && ym >= ymOf(firstYm));
  const fOf = (id) => cfg.funds.find((x) => x.id === id) || null;
  const cls = (f) => (isOut(f) ? "invest" : f.star || isComet(f) ? "stars" : "funds");
  const hist = {};
  [...past, now].forEach((ym) => { hist[ym] = { inc: {}, spent: {}, put: {} }; });
  const bump = (o, k, v) => { o[k] = r2((o[k] || 0) + v); };
  txs.forEach((t) => {
    const h = hist[ymOf(t.date)]; if (!h) return;
    if (t.kind === "in") bump(h.inc, t.incomeId && cfg.incomes.some((l) => l.id === t.incomeId) ? t.incomeId : "_", t.amount);
    else if (t.kind === "out") bump(h.spent, t.fundId && fOf(t.fundId) ? t.fundId : RES_KEY, t.amount);
    else if (t.kind === "mov" && t.dir === "fill") { if (!t.boot) bump(h.put, t.fundId, t.amount); }
    else if (t.kind === "mov" && t.dir === "empty") bump(h.put, t.fundId, -t.amount);
    else if (t.kind === "mov" && t.dir === "xfer") { bump(h.put, t.fundId, t.amount); bump(h.put, t.fromFundId, -t.amount); }
  });
  const endBal = {};
  past.forEach((ym) => { const lim = monthEnd(ym); const R = runEngine(txs.filter((t) => t.date <= lim), cfg); endBal[ym] = { res: R.res, net: R.netWorth }; });
  endBal[now] = { res: E.res, net: E.netWorth };
  const cols = [
    ...past.map((ym) => ({ ym, kind: "past", label: ymDash(ym), sub: "effettivo" })),
    { ym: now, kind: "now", label: ymDash(now), sub: "in corso" },
    ...F.months.slice(1).map((m) => ({ ym: m.ym, kind: "plan", label: ymDash(m.ym), sub: "piano", m })),
  ];
  const used = (k, id) => [...past, now].some((ym) => Math.abs(hist[ym][k][id] || 0) > 0.005);
  /* righe: le voci attive, piu' quelle ferme o chiuse che hanno storia nei mesi mostrati */
  const incRows = cfg.incomes.filter((l) => l.active !== false || used("inc", l.id)).map((l) => ({ id: l.id, name: l.name, icon: l.icon, color: colOf(l), income: l }));
  if (used("inc", "_")) incRows.push({ id: "_", name: "Entrate extra", icon: "salary", color: null, income: null });
  const fundRows = { funds: [], stars: [], invest: [] };
  cfg.funds.forEach((f) => {
    const live = F.act.some((x) => x.id === f.id);
    if (!live && !used("spent", f.id) && !used("put", f.id)) return;
    fundRows[cls(f)].push({ id: f.id, name: f.name, icon: f.icon, color: colOf(f), f, live });
  });
  if (used("spent", RES_KEY)) fundRows.funds.push({ id: RES_KEY, name: "Dalla Riserva", icon: "wallet", color: null, f: null, live: false });
  const legend = new Set();
  const dueNow = F.comet ? cometDues(cfg, `${now}-01`, monthEnd(now)) : [];
  const fundCell = (row, c, key) => {
    const f = row.f, marks = [];
    let note = "", due = null;
    if (f && row.live && c.kind !== "past") {
      const s = planState(f, c.ym);
      if (s.k === "pause") { marks.push("pause"); note = s.pause.to ? `Pausa fino ${aMese(s.pause.to)}` : "In pausa"; }
      else if (s.k === "before") { marks.push("from"); note = `Comincia ${aMese(s.from)}`; }
      else if (s.k === "skip") { marks.push("skip"); note = "Questo mese salta"; }
      else if (s.k === "over") { marks.push("over"); note = `Solo questo mese: ${eur(s.v)}`; }
      const at = F.arrive[f.id];
      if (f.star && at != null && (c.kind === "now" ? at === 0 : c.m.m >= at)) { marks.push("done"); if (!note) note = "Traguardo raggiunto"; }
      if (isComet(f)) {
        const list = c.kind === "now" ? dueNow : (c.m.due[f.id] || []);
        if (list.length) { marks.push("due"); due = list; note = list.map((d) => `${d.name} ${eur(d.amount)}`).join(", "); }
      }
    }
    marks.forEach((k) => legend.add(k));
    if (c.kind === "plan") return { v: row.live ? c.m.add[row.id] || 0 : 0, plan: null, marks, note, due };
    const h = hist[c.ym], spent = h.spent[row.id] || 0, put = h.put[row.id] || 0;
    return { v: key === "funds" ? spent : put, spent, put, plan: c.kind === "now" && row.live ? F.monthly(f, now) : null, marks, note, due };
  };
  const incCell = (row, c) => {
    if (c.kind === "plan") return { v: c.m.incBy[row.id] || 0, plan: null, marks: [], note: "" };
    const v = hist[c.ym].inc[row.id] || 0;
    if (c.kind === "past") return { v, plan: null, marks: [], note: "" };
    const x = F.now.by[row.id];
    return { v, plan: x ? x.est : 0, val: x ? x.val : v, marks: [], note: "" };
  };
  const sum = (rows, i, k) => r2(rows.reduce((s, r) => s + (r.cells[i][k] || 0), 0));
  const mkGroup = (key, title, rows, cell) => {
    rows.forEach((r) => { r.cells = cols.map((c) => cell(r, c, key)); });
    const tot = cols.map((c, i) => (c.kind === "now" ? { v: sum(rows, i, "v"), plan: sum(rows, i, "plan"), ...(key === "inc" ? { val: sum(rows, i, "val") } : {}) }
      : { v: sum(rows, i, "v"), plan: null }));
    return { key, title, rows, tot };
  };
  const groups = [mkGroup("inc", "Entrate", incRows, incCell), mkGroup("funds", "Ai Fondi", fundRows.funds, fundCell),
    mkGroup("stars", "Alle Stelle", fundRows.stars, fundCell)];
  if (fundRows.invest.length) groups.push(mkGroup("invest", "Investimenti", fundRows.invest, fundCell));
  const outs = groups.slice(1);
  /* Restano liberi: entrate meno assegnazioni. Nel mese in corso plan usa,
     per le entrate, il maggiore fra arrivato e stima. */
  const free = cols.map((c, i) => {
    const o = r2(outs.reduce((s, g) => s + g.tot[i].v, 0));
    return c.kind === "now" ? { v: r2(groups[0].tot[i].v - o), plan: r2(groups[0].tot[i].val - outs.reduce((s, g) => s + g.tot[i].plan, 0)) }
      : { v: r2(groups[0].tot[i].v - o), plan: null };
  });
  const res = cols.map((c) => (c.kind === "plan" ? c.m.res : endBal[c.ym].res));
  const net = cols.map((c) => (c.kind === "plan" ? c.m.net : endBal[c.ym].net));
  return { cols, now: past.length, groups, free, res, net, legend: Object.keys(MONTH_MARKS).filter((k) => legend.has(k)).map((k) => ({ k, label: MONTH_MARKS[k] })),
    agenda: planAgendaAll(cfg) };
}
/* ============ PLANCIA: i dati del grafico unico (1.11, sezione 9) ========
   Un solo asse del tempo: a sinistra i mesi passati fino a quello in corso
   (tanti quanti l'orizzonte), a destra i mesi del Piano. Funzioni pure.
   deckPast: i mesi a sinistra di oggi, senza quello in corso. */
const deckPast = (n) => Array.from({ length: Math.max(0, n - 1) }, (_, i) => ymAt(i - (n - 1)));
const deckLabel = (ym) => ({ ym, label: MESI[+ym.slice(5, 7) - 1], long: ymLong(ym) });
/* saldi di fine mese ricostruiti dai movimenti: per ogni mese il motore
   gira sui soli movimenti fino all'ultimo giorno */
function monthEnds(txs, cfg, yms) {
  const o = {};
  yms.forEach((ym) => { const lim = monthEnd(ym); const R = runEngine(txs.filter((t) => t.date <= lim), cfg); o[ym] = { res: R.res, net: R.netWorth, bal: R.bal }; });
  return o;
}
/* buildDeck: Riserva e "in tutto" a fine mese, entrate e uscite per mese.
   Ogni colonna: { ym, kind ("past", "now", "plan"), label, long, inv, outv,
   outNet, res, net, empty }. Passato: entrate e uscite registrate e saldi
   veri di fine mese (empty: prima del primo movimento, res e net null).
   Mese in corso: registrato fin qui e saldi di oggi. Piano: entrate
   stimate; outv e' quanto esce dalla Riserva (assegnazioni a Fondi, Stelle
   e Investimenti, piu' le coperture), outNet quanto esce dai conti (per la
   vista "in tutto"). now: indice del mese in corso. avg: media di entrate e
   uscite dei mesi completi (al massimo 12), o null. marks: traguardi delle
   Stelle e scadenze della Cometa nei mesi del Piano, uno per mese:
   { i, ym, label, more, tone ("ok", "late", "due"), id, items }. */
function buildDeck(cfg, F, E, txs, opt) {
  const nPast = Math.max(1, (opt && opt.past) || F.H);
  const now = ymAt(0);
  const first = txs.reduce((m, t) => (!m || t.date < m ? t.date : m), null);
  const firstYm = first ? ymOf(first) : now;
  const past = deckPast(nPast);
  const flows = txs.filter((t) => t.kind === "in" || t.kind === "out");
  const by = {};
  flows.forEach((t) => { const ym = ymOf(t.date); const h = by[ym] || (by[ym] = { inv: 0, outv: 0 }); if (t.kind === "in") h.inv = r2(h.inv + t.amount); else h.outv = r2(h.outv + t.amount); });
  const ends = monthEnds(txs, cfg, past.filter((ym) => ym >= firstYm));
  const cols = past.map((ym) => { const e = ends[ym], h = by[ym] || { inv: 0, outv: 0 };
    return { ...deckLabel(ym), kind: "past", inv: h.inv, outv: h.outv, outNet: h.outv, res: e ? e.res : null, net: e ? e.net : null, empty: !e }; });
  const hn = by[now] || { inv: 0, outv: 0 };
  cols.push({ ...deckLabel(now), kind: "now", inv: hn.inv, outv: hn.outv, outNet: hn.outv, res: E.res, net: E.netWorth, empty: false });
  const iNow = cols.length - 1;
  F.months.slice(1).forEach((m, k) => { const p = F.months[k];
    cols.push({ ...deckLabel(m.ym), kind: "plan", inv: m.inc, outv: Math.max(0, r2(m.inc - (m.res - p.res))), outNet: Math.max(0, r2(m.inc - (m.net - p.net))), res: m.res, net: m.net, empty: false }); });
  const a = avgPast(flows, "m", 12);
  const at = {};
  const put = (i, x) => { if (i <= iNow || i >= cols.length) return; (at[i] || (at[i] = [])).push(x); };
  F.stars.forEach((s) => { if (s.need > 0 && s.arriveM >= 1 && s.arriveM <= F.H) put(iNow + s.arriveM, { id: s.f.id, name: s.f.name, tone: s.ok ? "ok" : "late", kind: "star" }); });
  if (F.comet) F.comet.dues.forEach((d) => { const i = cols.findIndex((c) => c.ym === ymOf(d.date)); put(i, { id: F.comet.f.id, name: d.name, tone: "due", kind: "due", amount: d.amount }); });
  const marks = Object.keys(at).map((k) => { const items = at[k], i = +k, top = items.find((x) => x.kind === "star") || items[0];
    return { i, ym: cols[i].ym, label: top.name, more: items.length - 1, tone: items.some((x) => x.tone === "late") ? "late" : top.tone, kind: top.kind, id: top.id, items }; }).sort((x, y) => x.i - y.i);
  return { kind: "res", cols, now: iNow, H: F.H, avg: a ? { inv: a.inv, outv: a.outv, n: a.n } : null, marks };
}
/* Movimenti di un Fondo in un periodo (test sulla data): put e' il ricevuto
   netto (ricariche, riempimenti e spostamenti in entrata, meno svuotamenti
   e spostamenti in uscita; l'avvio non conta), spent lo speso, rows le
   spese dalla piu' recente. */
function fundFlows(txs, id, test) {
  let put = 0, spent = 0; const rows = [];
  txs.forEach((t) => {
    if (test && !test(t.date)) return;
    if (t.kind === "out") { if (t.fundId === id) { spent += t.amount; rows.push(t); } }
    else if (t.kind === "mov") {
      if (t.dir === "fill") { if (t.fundId === id && !t.boot) put += t.amount; }
      else if (t.dir === "empty") { if (t.fundId === id) put -= t.amount; }
      else if (t.dir === "xfer") { if (t.fundId === id) put += t.amount; if (t.fromFundId === id) put -= t.amount; }
    }
  });
  rows.sort((a, b) => b.date.localeCompare(a.date) || (b.seq || 0) - (a.seq || 0));
  return { put: r2(put), spent: r2(spent), left: r2(put - spent), rows, n: rows.length };
}
/* buildDeckFund: lo stesso asse per un solo Fondo (o Stella, Cometa,
   Investimento) messo a fuoco. Colonne: { ym, kind, label, long, put
   (ricevuto nel mese), spent (speso), bal (saldo a fine mese), st (stato
   del calendario nei mesi del Piano: "pause", "skip", "over", "before"),
   empty }. Passato: dai movimenti. Piano: put e' la ricarica prevista con
   inizio, pause ed eccezioni (quella della previsione); per un Fondo di
   spesa lo speso previsto e' la media dei mesi completi (al massimo 12) e
   il saldo ne segue, senza scendere sotto zero; per Stelle, Cometa e
   Investimenti il saldo e' quello della previsione (la Cometa spende alle
   scadenze). avg: { put, spent, n } sui mesi completi. marks: pause,
   eccezioni, traguardo, scadenze. year: totale, media, massimo e minimo
   dello speso negli ultimi 12 mesi con quello in corso. */
function buildDeckFund(cfg, F, E, txs, id, opt) {
  const f = cfg.funds.find((x) => x.id === id);
  if (!f) return null;
  const nPast = Math.max(1, (opt && opt.past) || F.H);
  const now = ymAt(0);
  const mine = txs.filter((t) => t.fundId === id || t.fromFundId === id);
  const first = mine.reduce((m, t) => (!m || t.date < m ? t.date : m), null);
  const firstYm = first ? ymOf(first) : now;
  const past = deckPast(nPast);
  const ends = monthEnds(txs, cfg, past.filter((ym) => ym >= firstYm));
  const inYm = (ym) => (d) => ymOf(d) === ym;
  const cols = past.map((ym) => { const e = ends[ym], h = e ? fundFlows(mine, id, inYm(ym)) : { put: 0, spent: 0 };
    return { ...deckLabel(ym), kind: "past", put: h.put, spent: h.spent, bal: e ? e.bal[id] || 0 : null, st: null, empty: !e }; });
  const hn = fundFlows(mine, id, inYm(now));
  cols.push({ ...deckLabel(now), kind: "now", put: hn.put, spent: hn.spent, bal: E.bal[id] || 0, st: null, empty: false });
  const iNow = cols.length - 1;
  /* media dei mesi completi da quando il Fondo ha movimenti */
  const full = []; for (let i = 1; i <= 12; i++) { const ym = ymAt(-i); if (ym < firstYm || (ym === firstYm && first > `${ym}-01`)) break; full.push(ym); }
  let avg = null;
  if (full.length) { const h = fundFlows(mine, id, (d) => d >= `${full[full.length - 1]}-01` && d <= monthEnd(full[0]));
    avg = { put: r2(h.put / full.length), spent: r2(h.spent / full.length), n: full.length }; }
  const live = F.act.some((x) => x.id === id);
  const plain = !f.star && !isComet(f) && !isOut(f);
  const pace = avg ? avg.spent : 0;
  let b = E.bal[id] || 0;
  const marks = [];
  let wasPause = false;
  F.months.slice(1).forEach((m) => {
    const i = cols.length, st = live ? m.st[id] || null : null;
    let add = live ? m.add[id] || 0 : 0, spent = 0, bal;
    if (!live) bal = b;
    else if (plain) {
      if (f.cap === "top" && f.rule.kind !== "percent") add = st === "over" || add <= 0 ? add : r2(Math.max(0, add - Math.max(b, 0)));
      b = r2(b + add); spent = r2(Math.min(pace, Math.max(b, 0))); b = r2(b - spent); bal = b;
    } else {
      bal = m.perFund[id] != null ? m.perFund[id] : b;
      spent = isComet(f) ? r2((m.due[id] || []).reduce((s, d) => s + d.amount, 0)) : 0;
      b = bal;
    }
    cols.push({ ...deckLabel(m.ym), kind: "plan", put: add, spent, bal, st, empty: false });
    if (st === "pause" && !wasPause) marks.push({ i, ym: m.ym, label: "pausa", tone: "due", kind: "pause" });
    else if (st === "skip") marks.push({ i, ym: m.ym, label: "salta", tone: "due", kind: "skip" });
    else if (st === "over") marks.push({ i, ym: m.ym, label: eur(add), tone: "ok", kind: "over" });
    wasPause = st === "pause";
    if (f.star && F.arrive[id] === m.m) marks.push({ i, ym: m.ym, label: "traguardo", tone: "ok", kind: "star" });
    const due = isComet(f) ? m.due[id] || [] : [];
    if (due.length) marks.push({ i, ym: m.ym, label: due[0].name, more: due.length - 1, tone: "due", kind: "due", items: due });
  });
  /* gli ultimi 12 mesi con quello in corso, da quando ci sono movimenti */
  const last = []; for (let i = 0; i < 12; i++) { const ym = ymAt(-i); if (ym < firstYm) break; last.push({ ym, v: fundFlows(mine, id, inYm(ym)).spent }); }
  const tot = r2(last.reduce((s, x) => s + x.v, 0));
  const year = { n: last.length, tot, avg: last.length ? r2(tot / last.length) : 0,
    max: last.reduce((p, x) => (!p || x.v > p.v ? x : p), null), min: last.reduce((p, x) => (!p || x.v < p.v ? x : p), null) };
  const end = cols[cols.length - 1];
  return { kind: "fund", f, live, plain, cols, now: iNow, H: F.H, avg, marks, year, per: F.monthly(f), end: end.bal,
    planned: r2(cols.slice(iNow + 1).reduce((s, c) => s + c.put, 0)) };
}
const DASH = "-";
/* ============ MESE PER MESE: la tabella (1.11, sezione 7) ===============
   Disegna i dati di buildMonths. La tabella scorre in orizzontale con la
   prima colonna ferma: a sinistra i mesi passati (effettivo), poi il mese
   in corso (effettivo su pianificato), poi il Piano; all'apertura e'
   centrata sul mese in corso. Quattro blocchi richiudibili (Entrate, Ai
   Fondi, Alle Stelle, Investimenti) con il totale in testa, poi "Restano
   liberi" e "Riserva a fine mese". Una cella futura di un Fondo o di una
   Stella si tocca: salta, importo diverso, togli l'eccezione (OverSheet).
   MonthsPanel e' il contenuto, senza cornice: con la prop full prende
   tutta la larghezza e mette a fianco "In programma" e la Storia (cosi' lo
   disegna la plancia da 1.100 px in su; sotto, DistSheet lo apre come foglio). */
const MARK_ORDER = ["pause", "skip", "over", "from", "done", "due"];
const MARK_ICON = { pause: Pause, skip: X, from: CalendarClock, done: Check, due: Repeat };
const MARK_WORD = { pause: "pausa", skip: "salta" };
const MonthMark = ({ k }) => { const I = MARK_ICON[k];
  return <span className={"mk mk-" + k} aria-hidden="true">{I ? <I size={10} strokeWidth={2.8} /> : <i />}</span>; };
const mEur = (v) => (v == null || Math.abs(v) < 0.005 ? DASH : eur(v));
/* vero se lo schermo risponde alla regola (larghezza della plancia) */
const useMedia = (q) => {
  const get = () => { try { return !!window.matchMedia(q).matches; } catch (e) { return false; } };
  const [on, setOn] = useState(get);
  useEffect(() => {
    let m; try { m = window.matchMedia(q); } catch (e) { return undefined; }
    const f = () => setOn(!!m.matches);
    f();
    if (m.addEventListener) m.addEventListener("change", f); else if (m.addListener) m.addListener(f);
    return () => { if (m.removeEventListener) m.removeEventListener("change", f); else if (m.removeListener) m.removeListener(f); };
  }, [q]);
  return on;
};
/* dove si era arrivati scorrendo: serve tornando dal foglio di una cella */
let MPM_MEM = null;
const MONTH_GROUP_KEY = { inc: "mInc", funds: "mFunds", stars: "mStars", invest: "mInvest" };
/* scadenze e traguardi che cadono nei mesi del Piano, per "In programma" */
const monthEvents = (D) => {
  const out = [];
  D.groups.forEach((g) => { if (g.key === "inc") return; g.rows.forEach((r) => {
    const items = [];
    let done = false;
    r.cells.forEach((c, i) => {
      const col = D.cols[i]; if (col.kind === "past") return;
      if (c.due && c.due.length) c.due.forEach((d) => items.push({ kind: "due", ym: col.ym, text: `${col.label}: ${d.name} ${eur(d.amount)}${d.auto === false ? ", a mano" : ", esce da sola"}` }));
      if (c.marks.includes("done") && !done) { done = true; if (col.kind === "plan") items.push({ kind: "done", ym: col.ym, text: `${col.label}: traguardo raggiunto` }); }
    });
    if (items.length) out.push({ f: r.f, items });
  }); });
  return out;
};
/* una cella di una voce: passato, mese in corso (effettivo su pianificato), Piano */
const MonthCell = ({ row, c, col, g, onTap }) => {
  const marks = MARK_ORDER.filter((k) => c.marks.includes(k));
  const cls = col.kind + " num" + (marks.length ? " m-" + marks[0] : "");
  if (col.kind === "past") return <td className={cls}>{mEur(c.v)}</td>;
  if (col.kind === "now") return (
    <td className={cls} title={c.note || undefined}>
      <b>{marks.slice(0, 1).map((k) => <MonthMark key={k} k={k} />)}{mEur(c.v)}</b>
      {c.plan != null && c.plan > 0.005 && <small>di {eur(c.plan)}</small>}
    </td>);
  const tap = g !== "inc" && !!row.f && row.live && !!onTap;
  const txt = MARK_WORD[marks[0]] || mEur(c.v);
  return (
    <td className={cls + (tap ? " tap" : "")} title={c.note || undefined}
      {...(tap ? { role: "button", tabIndex: 0, "aria-label": `${row.name}, ${col.label}: ${txt}${c.note ? " - " + c.note : ""}`,
        onClick: () => onTap(row, col), onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap(row, col); } } } : {})}>
      {marks.slice(0, 2).map((k) => <MonthMark key={k} k={k} />)}{txt}
    </td>);
};
/* una cella di totale: di blocco, oppure (neg) di "Restano liberi" */
const MonthTot = ({ x, col, neg }) => {
  const bad = neg && x.v < -0.005;
  if (col.kind === "now") return <td className={"now num" + (bad ? " neg" : "")}><b>{mEur(x.v)}</b>{x.plan != null && <small>{neg ? "piano " : "di "}{eur(x.plan)}</small>}</td>;
  return <td className={col.kind + " num" + (bad ? " neg" : "")}>{mEur(x.v)}</td>;
};
const MonthsPanel = ({ cfg, F, E, txs, act, open, onClose, full }) => {
  const D = useMemo(() => buildMonths(cfg, F, E, txs), [cfg, F, E, txs]);
  const events = useMemo(() => monthEvents(D), [D]);
  const storia = useMemo(() => logFor(cfg), [cfg]);
  const [logN, setLogN] = useState(12);
  const cl = cfg.collapsed || {};
  const wrap = useRef(null);
  const [edge, setEdge] = useState({ l: false, off: false });
  const nowLeft = () => { const w = wrap.current; if (!w) return 0;
    const th = w.querySelector("th.now"), c0 = w.querySelector("th.c0"); if (!th || !c0) return 0;
    const fw = c0.offsetWidth;
    return Math.max(0, Math.round(th.offsetLeft - fw - (w.clientWidth - fw - th.offsetWidth) / 2)); };
  const look = useCallback(() => { const w = wrap.current; if (!w) return;
    MPM_MEM = { left: w.scrollLeft, top: w.scrollTop };
    const l = w.scrollLeft > 2, off = Math.abs(w.scrollLeft - nowLeft()) > 60;
    setEdge((e) => (e.l === l && e.off === off ? e : { l, off })); }, []);
  /* all'apertura: centrata sul mese in corso, oppure dove si era rimasti */
  useEffect(() => { const w = wrap.current; if (!w) return;
    if (MPM_MEM) { w.scrollLeft = MPM_MEM.left; w.scrollTop = MPM_MEM.top; } else w.scrollLeft = nowLeft();
    look(); }, [look]);
  const go = (left) => { const w = wrap.current; if (!w) return;
    if (w.scrollTo) { try { w.scrollTo({ left, behavior: "smooth" }); return; } catch (e) { /* vecchi browser */ } }
    w.scrollLeft = left; };
  const back = () => { const w = wrap.current; if (!w) return; const c0 = w.querySelector("th.c0");
    go(Math.max(0, w.scrollLeft - Math.max(120, (w.clientWidth - (c0 ? c0.offsetWidth : 0)) * .8))); };
  const hasPast = D.now > 0;
  const tapCell = (row, col) => open && open({ type: "over", id: row.id, ym: col.ym });
  /* CSV per Excel italiano: Sezione, Voce, un mese per colonna; per il mese
     in corso due colonne, effettivo e pianificato. Niente righe di titolo. */
  const csv = () => {
    const head = ["Sezione", "Voce"];
    D.cols.forEach((c) => { if (c.kind === "now") head.push(c.label + " effettivo", c.label + " pianificato"); else head.push(c.label + " " + c.sub); });
    const rows = [head.map(csvEsc).join(";")];
    const n = (v) => (v == null ? "" : csvNum(v));
    const line = (sec, name, cells) => rows.push([csvEsc(sec), csvEsc(name), ...D.cols.flatMap((c, i) => (c.kind === "now" ? [n(cells[i].v), n(cells[i].plan)] : [n(cells[i].v)]))].join(";"));
    D.groups.forEach((g) => { line(g.title, "Totale", g.tot); g.rows.forEach((r) => line(g.title, r.name, r.cells)); });
    line("Restano liberi", "Entrate meno assegnazioni", D.free);
    line("Riserva", "Riserva a fine mese", D.res.map((v) => ({ v, plan: null })));
    line("In tutto", "Riserva più Fondi", D.net.map((v) => ({ v, plan: null })));
    dlFile("sestante-mese-per-mese-" + todayISO() + ".csv", "\uFEFF" + rows.join("\r\n"), "text/csv;charset=utf-8");
  };
  const agendaOff = (f) => (x) => (x.kind === "pause" ? act.removePause(f.id, x.from) : x.kind === "from" ? act.setPlanFrom(f.id, null) : act.setOver(f.id, x.ym, null));
  const span = D.cols.length + 1;
  return (
    <div className={"mpm" + (full ? " full" : "")}>
      <section className="mpan">
        <header className="mhd">
          <span className="pi"><Table2 size={15} /></span>
          <h3>Mese per mese</h3>
          <small className="msub">scorri a sinistra per i mesi passati, a destra per il Piano</small>
          <div className="grow" />
          {act && <div className="mhz"><span>Piano per</span><Pills value={F.H} onChange={(h) => act.setHorizon(h)} items={HORIZONS.map((h) => [h, String(h)])} /><span>mesi</span></div>}
          <Hint to="mese">Mesi passati: l'effettivo. Mese in corso: effettivo su pianificato. Poi il Piano, per i mesi scelti qui accanto. Tocca una cella futura di un Fondo o di una Stella per saltare quel mese o dargli un importo diverso.</Hint>
          <button className="icobtn" aria-label="Esporta CSV" onClick={csv}><FileSpreadsheet size={17} /></button>
          {onClose && <button className="icobtn" aria-label="Chiudi" onClick={onClose}><X size={18} /></button>}
        </header>
        <div className={"mwrap" + (edge.l ? " scrolled" : "")} ref={wrap} onScroll={look}>
          <table className="mt">
            <thead>
              <tr className="mh">
                <th className="c0">
                  {edge.off ? <button className="prec" onClick={() => go(nowLeft())}><Anchor size={12} /><span>al mese in corso</span></button>
                    : hasPast ? <button className="prec" onClick={back}><ChevronLeft size={13} /><span>mesi prima</span></button> : null}
                </th>
                {D.cols.map((c) => <th key={c.ym} className={c.kind} scope="col">{c.label}<small>{c.sub}</small></th>)}
              </tr>
            </thead>
            {D.groups.map((g) => { const key = MONTH_GROUP_KEY[g.key], shut = !!cl[key]; return (
              <tbody key={g.key} className={"g g-" + g.key + (shut ? " shut" : "")}>
                <tr className="gap"><td colSpan={span} /></tr>
                <tr className="grp">
                  <th scope="row"><button aria-expanded={!shut} onClick={() => act && act.toggleSection(key)}><ChevronDown size={14} className="chev" />{g.title}{shut && g.rows.length > 0 && <small>{g.rows.length}</small>}</button></th>
                  {g.tot.map((x, i) => <MonthTot key={D.cols[i].ym} x={x} col={D.cols[i]} />)}
                </tr>
                {!shut && g.rows.map((r, j) => (
                  <tr key={r.id} className={"it" + (j === g.rows.length - 1 ? " last" : "") + (r.live === false && r.f ? " off" : "")}>
                    <th scope="row"><span className="nm">{r.name}</span>{r.f && isComet(r.f) && <span className="tag comet">Cometa</span>}</th>
                    {r.cells.map((c, i) => <MonthCell key={D.cols[i].ym} row={r} c={c} col={D.cols[i]} g={g.key} onTap={open ? tapCell : null} />)}
                  </tr>
                ))}
                {!shut && g.rows.length === 0 && <tr className="it last none"><th scope="row"><span className="nm faint">nessuna voce</span></th>{D.cols.map((c) => <td key={c.ym} className={c.kind} />)}</tr>}
              </tbody>); })}
            <tbody className="fin">
              <tr className="gap"><td colSpan={span} /></tr>
              <tr className="tot dl"><th scope="row">Restano liberi<small>entrate meno assegnazioni</small></th>
                {D.free.map((x, i) => <MonthTot key={D.cols[i].ym} x={x} col={D.cols[i]} neg />)}</tr>
              <tr className="gap"><td colSpan={span} /></tr>
              <tr className="tot rs"><th scope="row">Riserva a fine mese<small>quello che resta sul conto</small></th>
                {D.res.map((v, i) => <td key={D.cols[i].ym} className={D.cols[i].kind + " num" + (v < -0.005 ? " neg" : "")}>{D.cols[i].kind === "now" ? <b>{eur(v)}</b> : eur(v)}</td>)}</tr>
              <tr className="gap"><td colSpan={span} /></tr>
            </tbody>
          </table>
        </div>
        <footer className="mlg">
          {D.legend.map((x) => <span key={x.k}><MonthMark k={x.k} />{x.label.charAt(0).toLowerCase() + x.label.slice(1)}</span>)}
          <span className="grow" />
          <span className="mtip">tocca una cella futura per cambiarla</span>
        </footer>
      </section>
      {full && (
        <aside className="mside">
          <header className="mhd"><span className="pi"><Pause size={14} /></span><h3>In programma</h3><Hint to="ricarica">Pause, inizi e mesi diversi di tutti i Fondi, con le scadenze della Cometa e i traguardi nei mesi del Piano.</Hint></header>
          <div className="msb">
            {D.agenda.length === 0 && events.length === 0 && <div className="t-xs faint">Niente in programma. Pause, mesi saltati e importi diversi compaiono qui: tocca una cella futura della tabella.</div>}
            {D.agenda.map(({ f, items }) => (
              <div key={f.id} className="ev">
                <button className="evn" onClick={() => open && open({ type: "fund", id: f.id })}>{f.name}</button>
                <AgendaList items={items} onRemove={act ? agendaOff(f) : null} />
              </div>
            ))}
            {events.map(({ f, items }) => (
              <div key={"e" + f.id} className="ev due">
                <button className="evn" onClick={() => open && open({ type: "fund", id: f.id })}>{f.name}</button>
                <AgendaList items={items} />
              </div>
            ))}
            <h4><History size={14} /> Storia<small>ultime modifiche al Piano</small></h4>
            {storia.length === 0 ? <div className="t-xs faint">Ancora nessuna modifica al Piano.</div>
              : storia.slice(0, logN).map((x) => <div key={x.id} className="ev st"><span>{dayShort(iso(new Date(x.at)))} - {nbText(x.text)}</span></div>)}
            {storia.length > logN && <button className="btn ghost sm" onClick={() => setLogN(logN + 20)}>Visualizza altre {Math.min(20, storia.length - logN)}</button>}
          </div>
        </aside>
      )}
    </div>
  );
};
const DistSheet = ({ cfg, F, E, txs, act, open, onClose }) => {
  const quit = () => { MPM_MEM = null; onClose(); };
  return (
    <div className="ovl mpmovl" onClick={quit}>
      <div className="sheet tall mpmsheet" role="dialog" aria-label="Mese per mese" onClick={(e) => e.stopPropagation()}>
        <MonthsPanel cfg={cfg} F={F} E={E} txs={txs} act={act} open={open} onClose={quit} />
      </div>
    </div>
  );
};

/* ============================ PLANCIA ===================================
   Da 1.100 px di larghezza (desktop, tablet in orizzontale) l'app non e'
   piu' una colonna: in alto la fascia blu con i comandi, i numeri del
   Presente e un solo grafico con passato e previsione sullo stesso asse;
   sotto, i tre tempi affiancati in riquadri che scorrono ognuno per conto
   suo, si accendono e si spengono e cambiano larghezza con le maniglie.
   Toccare un mese del grafico lo sceglie nei riquadri; toccare un Fondo o
   una Stella lo mette a fuoco (grafico, Passato e Presente parlano di lui).
   I fogli si aprono come pannello laterale a destra (solo CSS: .app.wide).
   Sotto 1.100 px resta tutto com'era. */
const DECK_WIDE = "(min-width:1100px)";
const DECK_ROOMY = "(min-width:1320px)";
const PANES = [["past", "Passato", Landmark], ["present", "Presente", Anchor], ["future", "Futuro", Sparkles]];
const PANE_MIN = 280;
/* i riquadri accesi: quelli scelti; senza una scelta, tutti e tre dove c'e'
   spazio (da 1.320 px) e solo Presente e Futuro sugli schermi piu' stretti */
const deckPanes = (ui, roomy) => (ui.picked ? ui.panes : { past: !!roomy, present: true, future: true });
/* che cosa succede nel mese ym del Piano: pause, mesi diversi, scadenze, traguardi */
function deckMonthNotes(cfg, F, ym) {
  const m = F.months.find((x) => x.ym === ym);
  if (!m || m.m < 1) return [];
  const out = [];
  F.act.forEach((f) => {
    const st = m.st[f.id];
    if (st === "pause") out.push({ id: f.id, k: "pause", text: `${f.name}: ricarica in pausa` });
    else if (st === "skip") out.push({ id: f.id, k: "skip", text: `${f.name}: questo mese salta` });
    else if (st === "over") out.push({ id: f.id, k: "over", text: `${f.name}: ${eur(m.add[f.id] || 0)} solo questo mese` });
    (m.due[f.id] || []).forEach((d) => out.push({ id: f.id, k: "due", text: `${d.name}: scadenza da ${eur(d.amount)}` }));
    if (f.star && F.arrive[f.id] === m.m) out.push({ id: f.id, k: "done", text: `${f.name}: traguardo raggiunto` });
  });
  return out;
}
const spendWord = (f) => (isComet(f) ? "Spesa dalla Cometa" : f.star ? "Spesa da questa Stella" : "Spesa da questo Fondo");
const capFirst = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
/* passi dell'asse 1-2-5: il primo che mette fra lo e hi al massimo max linee di riferimento */
const DECK_STEPS = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000, 2000000, 5000000];
const deckStep = (lo, hi, max) => DECK_STEPS.find((s) => Math.floor(hi / s + 1e-9) - Math.ceil(lo / s - 1e-9) + 1 <= max) || DECK_STEPS[DECK_STEPS.length - 1];
/* Il grafico unico. data viene da buildDeck o da buildDeckFund: sopra la
   linea (piena fino a oggi, tratteggiata in ottone dopo), sotto le barre
   del mese (piene nel passato, tenui nel futuro) con le righe della media.
   Ogni mese e' un pulsante: tocco, oppure frecce da tastiera. */
const DeckChart = ({ data, mode, sel, onSel, onMark, height = 236 }) => {
  const [box, bw] = useWidth(720);
  const W = Math.max(320, bw), H = height;
  const fund = data.kind === "fund";
  const cols = data.cols, n = cols.length, iNow = data.now;
  const padL = 46, padR = 12, cw = (W - padL - padR) / n, x = (k) => padL + cw * (k + .5);
  const lineT = 30, lineB = Math.round(H * .5), base = H - 42, up = base - lineB - 22;
  const val = (c) => (fund ? c.bal : mode === "net" ? c.net : c.res);
  const va = (c) => (fund ? Math.max(0, c.put) : c.inv);
  const vb = (c) => (fund ? c.spent : c.kind === "plan" && mode === "net" ? c.outNet : c.outv);
  const names = fund ? ["saldo", "ricarica", "speso"] : [mode === "net" ? "in tutto" : "Riserva", "entra", "esce"];
  const vs = cols.map(val).filter((v) => v != null);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  /* la linea usa tutta l'altezza: un po' d'aria sopra e sotto i valori; da
     zero solo per un Fondo o quando il minimo e' gia' vicino a zero */
  if (hi - lo < 1) hi = lo + 100;
  const air = (hi - lo) * .1, zero = fund || (lo >= 0 && lo < hi * .25);
  lo = zero ? Math.min(lo, 0) : lo >= 0 ? Math.max(0, lo - air * 2) : lo - air; hi += air;
  const step = deckStep(lo, hi, 4);
  const y = (v) => lineB - ((v - lo) / (hi - lo)) * (lineB - lineT);
  const ticks = []; for (let g = Math.ceil(lo / step - 1e-9) * step; g <= hi + .001; g += step) ticks.push(g);
  const av = data.avg ? [fund ? Math.max(0, data.avg.put) : data.avg.inv, fund ? data.avg.spent : data.avg.outv] : null;
  const bmax = Math.max(1, ...cols.map(va), ...cols.map(vb), ...(av || []));
  const bstep = deckStep(1, bmax * 1.04, 3), bhi = bmax * 1.04;
  const yb = (v) => base - (Math.max(0, v) / bhi) * up;
  const bticks = []; for (let g = bstep; g <= bhi + .001; g += bstep) bticks.push(g);
  const pts = cols.map((c, k) => (val(c) == null ? null : [x(k), y(val(c))]));
  const pastPts = pts.slice(0, iNow + 1).filter(Boolean), futPts = pts.slice(iNow).filter(Boolean);
  const d = (a) => a.map((p, k) => (k ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = (a) => (a.length > 1 ? `${d(a)} L${a[a.length - 1][0].toFixed(1)} ${lineB} L${a[0][0].toFixed(1)} ${lineB} Z` : "");
  const today = padL + cw * (iNow + 1), R = W - padR;
  const every = cw >= 27 ? 1 : cw >= 14 ? 2 : 3;
  const q = n <= 24 ? 3 : 6;
  const barW = Math.max(2.5, Math.min(9, cw * .26)), gap = cw >= 20 ? 1 : .5;
  const firstJan = cols.findIndex((c) => c.ym.slice(5) === "01");
  const uid = useRef("d" + Math.random().toString(36).slice(2, 7)).current;
  /* etichette dei segni: una accanto all'altra non si coprono */
  const placed = [];
  const marks = data.marks.map((m) => {
    const p = pts[m.i]; if (!p) return null;
    const text = (m.label.length > 18 ? m.label.slice(0, 17) + "…" : m.label) + (m.more ? ` +${m.more}` : "");
    const w = text.length * 6.3 + 8, cx = clamp(p[0], padL + w / 2, R - w / 2);
    let ty = null;
    for (const t of [p[1] - 14, p[1] - 28]) {
      if (t < 11) continue;
      if (!placed.some((b) => Math.abs(b.cx - cx) < (b.w + w) / 2 && Math.abs(b.ty - t) < 12)) { ty = t; break; }
    }
    if (ty != null) placed.push({ cx, w, ty });
    return { ...m, p, text, cx, ty, color: m.tone === "late" ? STAR_LATE : "#E8A867" };
  }).filter(Boolean);
  const hits = useRef({}), follow = useRef(false);
  useEffect(() => { if (follow.current) { follow.current = false; const el = hits.current[sel]; if (el && el.focus) el.focus(); } }, [sel]);
  const key = (e, k) => {
    let t = null;
    if (e.key === "ArrowLeft") t = k - 1; else if (e.key === "ArrowRight") t = k + 1; else if (e.key === "Home") t = 0; else if (e.key === "End") t = n - 1;
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSel(k); return; }
    if (t == null) return;
    e.preventDefault(); t = clamp(t, 0, n - 1);
    if (t !== k) { follow.current = true; onSel(t, true); }
  };
  const say = (c) => `${capFirst(c.long)}${c.kind === "plan" ? ", previsione" : c.kind === "now" ? ", in corso" : ""}: ${val(c) == null ? "nessun dato" : `${names[0]} ${eur(val(c))}, ${names[1]} ${eur(va(c))}, ${names[2]} ${eur(vb(c))}`}`;
  return (
    <div className="dchart mask" ref={box} data-n={n} data-now={iNow} data-sel={sel} data-hi={hi} data-lo={lo}>
      <svg className="chart fixed" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group"
        aria-label={`${fund ? "Saldo, ricariche e spese del Fondo" : "Passato e previsione"}: ${iNow + 1} mesi fino a oggi e ${n - iNow - 1} previsti. Con le frecce si cambia mese.`}>
        <defs>
          <linearGradient id={uid + "a"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9EDEC" stopOpacity=".16" /><stop offset="1" stopColor="#E9EDEC" stopOpacity="0" /></linearGradient>
          <linearGradient id={uid + "b"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8A867" stopOpacity=".22" /><stop offset="1" stopColor="#E8A867" stopOpacity="0" /></linearGradient>
        </defs>
        <rect x={today} y="6" width={Math.max(0, R - today)} height={H - 12} rx="14" fill="rgba(232,168,103,.045)" />
        {ticks.map((g) => (
          <g key={"t" + g}><line x1={padL} x2={R} y1={y(g)} y2={y(g)} stroke="rgba(233,237,236,.13)" strokeDasharray="2 4" />
            <text className="ax" x={padL - 8} y={y(g) + 3.5} textAnchor="end">{axK(g)}</text></g>
        ))}
        {bticks.map((g) => (
          <g key={"b" + g}><line x1={padL} x2={R} y1={yb(g)} y2={yb(g)} stroke="rgba(233,237,236,.13)" strokeDasharray="2 4" />
            <text className="ax" x={padL - 8} y={yb(g) + 3.5} textAnchor="end">{axK(g)}</text></g>
        ))}
        <text className="ax" x={padL - 8} y={base + 3.5} textAnchor="end">0</text>
        {cols.map((c, k) => ((k - (iNow + 1)) % q === 0 ? <line key={"v" + k} x1={padL + cw * k} x2={padL + cw * k} y1={lineT - 6} y2={base} stroke="rgba(233,237,236,.06)" /> : null))}
        {sel >= 0 && sel < n && <rect className="selcol" x={x(sel) - cw / 2 + (cw > 16 ? 2 : .5)} y="12" width={cw - (cw > 16 ? 4 : 1)} height={H - 18} rx={Math.min(10, cw / 3)} fill="rgba(233,237,236,.07)" stroke="rgba(233,237,236,.16)" />}
        <path d={area(pastPts)} fill={`url(#${uid}a)`} /><path d={area(futPts)} fill={`url(#${uid}b)`} />
        <path className="lpast" d={d(pastPts)} fill="none" stroke="#E9EDEC" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        <path className="lfut" d={d(futPts)} fill="none" stroke="#E8A867" strokeWidth="2.2" strokeDasharray="5 4" strokeLinejoin="round" />
        <line x1={padL} x2={R} y1={base} y2={base} stroke="rgba(233,237,236,.3)" />
        {cols.map((c, k) => {
          const a = va(c), b = vb(c), f = c.kind === "plan", on = k === sel;
          const lab = on || ((k - iNow) % every === 0 && !(every > 1 && sel >= 0 && (sel - iNow) % every !== 0 && Math.abs(k - sel) < every));
          const yr = c.ym.slice(5) === "01" || (k === 0 && (firstJan < 0 || firstJan * cw > 46));
          return (
            <g key={c.ym} className={"dcol " + c.kind}>
              {a > 0.005 && <rect className="ba" x={x(k) - barW - gap} y={Math.min(yb(a), base - 1.5)} width={barW} height={Math.max(1.5, base - yb(a))} rx={Math.min(2, barW / 2)} fill="#5DB8A8" opacity={f ? .4 : 1} />}
              {b > 0.005 && <rect className="bb" x={x(k) + gap} y={Math.min(yb(b), base - 1.5)} width={barW} height={Math.max(1.5, base - yb(b))} rx={Math.min(2, barW / 2)} fill="#D97C71" opacity={f ? .4 : 1} />}
              {lab && <text className={"ax" + (on ? " on" : "")} x={x(k)} y={H - 26} textAnchor="middle">{c.label}</text>}
              {yr && <text className="ax yr" x={x(k)} y={H - 12} textAnchor="middle">{c.ym.slice(0, 4)}</text>}
            </g>
          );
        })}
        {av && today > padL && <g className="avgl">
          <line x1={padL} x2={today} y1={yb(av[0])} y2={yb(av[0])} stroke="#5DB8A8" strokeWidth="1.2" strokeDasharray="6 3" />
          <line x1={padL} x2={today} y1={yb(av[1])} y2={yb(av[1])} stroke="#D97C71" strokeWidth="1.2" strokeDasharray="6 3" /></g>}
        <line className="today" x1={today} x2={today} y1="4" y2={base} stroke="#E8A867" strokeWidth="1.5" />
        {pts[iNow] && <circle cx={today} cy={pts[iNow + 1] ? (pts[iNow][1] + pts[iNow + 1][1]) / 2 : pts[iNow][1]} r="4" fill="#fff" stroke="#0B1822" strokeWidth="1.5" />}
        <text className="zone" x={today - 10} y="16" textAnchor="end">PASSATO</text><text className="zone ot" x={today + 10} y="16">FUTURO</text>
        {cols.map((c, k) => (
          <rect key={"h" + c.ym} ref={(el) => { hits.current[k] = el; }} className={"hit " + c.kind} x={x(k) - cw / 2} y="6" width={cw} height={H - 8} fill="transparent" role="button"
            tabIndex={k === (sel >= 0 && sel < n ? sel : iNow) ? 0 : -1} aria-pressed={k === sel} aria-label={say(c)} data-ym={c.ym}
            onClick={() => onSel(k)} onKeyDown={(e) => key(e, k)}><title>{say(c)}</title></rect>
        ))}
        {marks.map((m) => (
          <g key={`${m.i}-${m.kind || "m"}`} className={"mark t-" + m.tone} role={onMark && m.id ? "button" : undefined} tabIndex={onMark && m.id ? 0 : undefined} style={{ cursor: onMark && m.id ? "pointer" : "default" }}
            aria-label={`${m.label}${m.more ? ` e altri ${m.more}` : ""}, ${ymTag(m.ym)}${onMark && m.id ? ": metti a fuoco" : ""}`}
            onClick={() => (onMark && m.id ? onMark(m) : onSel(m.i))} onKeyDown={(e) => { if (onMark && m.id && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onMark(m); } }}>
            <title>{(m.items || [m]).map((z) => z.name || z.label).join(", ")} - {ymTag(m.ym)}</title>
            <circle cx={m.p[0]} cy={m.p[1]} r="11" fill="transparent" />
            <circle cx={m.p[0]} cy={m.p[1]} r="9" fill={m.color} opacity=".2" />
            <circle className="dot" cx={m.p[0]} cy={m.p[1]} r="4.5" fill={m.color} stroke="#0B1822" strokeWidth="1.5" />
            {m.ty != null && <text className="ax mk" x={m.cx} y={m.ty} textAnchor="middle" style={{ fill: m.color }}>{m.text}</text>}
          </g>
        ))}
      </svg>
    </div>
  );
};
/* Un riquadro della plancia: intestazione e corpo che scorre per conto suo. */
const Pane = ({ k, title, sub, icon: I, canClose, onClose, children }) => (
  <section className={"pan p-" + k} aria-label={title} data-pane={k}>
    <header className="panh">
      <span className="pi"><I size={15} /></span><b>{title}</b>{sub}
      <span className="grow" />
      <button className="icobtn" aria-label={"Chiudi il riquadro " + title} disabled={!canClose} title={canClose ? "" : "Almeno un riquadro resta acceso"} onClick={onClose}><X size={15} /></button>
    </header>
    <div className="pb">{children}</div>
  </section>
);
/* La maniglia fra due riquadri: si trascina con mouse o dito, si muove con
   le frecce; doppio tocco o Invio rimette i due riquadri alla pari. */
const PaneGrip = ({ a, b, names, onMove, onDone, onEven, pct }) => {
  const st = useRef(null);
  const [on, setOn] = useState(false);
  const down = (e) => {
    if (e.button != null && e.button > 0) return;
    const el = e.currentTarget, pa = el.previousElementSibling, pb = el.nextElementSibling;
    if (!pa || !pb) return;
    st.current = { x: e.clientX, wa: pa.getBoundingClientRect().width, wb: pb.getBoundingClientRect().width };
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* niente */ }
    setOn(true); e.preventDefault();
  };
  const move = (e) => { const s = st.current; if (!s) return; onMove(a, b, s.wa, s.wb, e.clientX - s.x); };
  const upk = () => { if (!st.current) return; st.current = null; setOn(false); onDone(); };
  const key = (e) => {
    const el = e.currentTarget, pa = el.previousElementSibling, pb = el.nextElementSibling;
    if (!pa || !pb) return;
    const wa = pa.getBoundingClientRect().width, wb = pb.getBoundingClientRect().width;
    let dx = null;
    if (e.key === "ArrowLeft") dx = e.shiftKey ? -96 : -24; else if (e.key === "ArrowRight") dx = e.shiftKey ? 96 : 24;
    else if (e.key === "Home") dx = -wa; else if (e.key === "End") dx = wb;
    else if (e.key === "Enter") { e.preventDefault(); onEven(a, b); return; }
    if (dx == null) return;
    e.preventDefault(); onMove(a, b, wa, wb, dx); onDone();
  };
  return (
    <div className={"hand" + (on ? " on" : "")} role="separator" aria-orientation="vertical" tabIndex={0} aria-label={`Larghezza dei riquadri ${names[0]} e ${names[1]}`}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} title="Trascina per cambiare la larghezza; doppio tocco per rimetterli alla pari"
      onPointerDown={down} onPointerMove={move} onPointerUp={upk} onPointerCancel={upk} onDoubleClick={() => onEven(a, b)} onKeyDown={key}>
      <GripVertical size={14} />
    </div>
  );
};
/* una riga piatta dei riquadri: icona, nome e sotto una barra o un testo, valore */
const Riga = ({ icon, color, name, sub, bar, val, small, tone, onClick, label }) => (
  <button className="riga" onClick={onClick} aria-label={label}>
    <span className="tile" style={{ background: color }}><IcoOf k={icon} size={15} /></span>
    <span className="mid"><b>{name}</b>{sub != null && <small>{sub}</small>}{bar != null && <span className="g"><i style={{ width: clamp(bar, 0, 1) * 100 + "%", background: color }} /></span>}</span>
    <span className="v num mask">{val}{small != null && <small className={tone || ""}>{small}</small>}</span>
  </button>
);
/* Passato nel riquadro: periodo, Cerca, i tre numeri con la media, poi le
   voci rispetto alla media (o l'elenco). Con un Fondo a fuoco parla solo
   di lui: ricevuto, speso, avanzo e i suoi movimenti con la somma. */
const PastPane = ({ P, cfg, txs, open, ff, DF, onGran }) => {
  const { gran, cur, avg, isAvg, view, cats } = P;
  const fOf = (id) => cfg.funds.find((f) => f.id === id), lOf = (id) => cfg.incomes.find((l) => l.id === id);
  /* la media per voce, sulla stessa finestra della media del periodo */
  const avgBy = useMemo(() => {
    if (!avg || !avg.test) return null;
    const o = {};
    txs.forEach((t) => { if ((t.kind !== "out" && t.kind !== "in") || !avg.test(t.date)) return;
      const key = t.kind === "out" ? "o:" + (t.fundId || RES_KEY) : "i:" + (t.incomeId || "_"); o[key] = (o[key] || 0) + t.amount; });
    Object.keys(o).forEach((k2) => { o[k2] = r2(o[k2] * (avg.k || 1)); });
    return o;
  }, [txs, avg]);
  const saldo = r2(cur.inv - cur.outv);
  const unit = gran === "c" ? null : AVG_UNIT[gran];
  const tools = (
    <>
      <div className="ptools">
        <Seg value={gran} onChange={onGran} items={GRANS} />
        <button className="cercabtn" aria-label="Cerca nei movimenti" onClick={() => open({ type: "search", test: cur.test, long: P.long, voce: ff ? ff.id : undefined })}>
          <Search size={14} /><span>{ff ? ff.name : "Cerca nota, voce, importo"}</span></button>
      </div>
      {gran === "c" && (
        <div className="row perdates">
          <div className="field grow"><label htmlFor="ddal">Dal</label><input id="ddal" className="inp sm" type="date" value={P.from} max={todayISO()} onChange={(e) => e.target.value && P.setFrom(e.target.value)} /></div>
          <div className="field grow"><label htmlFor="dal2">Al</label><input id="dal2" className="inp sm" type="date" value={P.to} max={todayISO()} onChange={(e) => e.target.value && P.setTo(e.target.value)} /></div>
        </div>
      )}
    </>
  );
  if (ff && DF) {
    const fl = fundFlows(txs, ff.id, cur.test);
    const all = DF.plain ? fl.rows : txs.filter((t) => (t.fundId === ff.id || t.fromFundId === ff.id) && cur.test(t.date) && !(t.kind === "mov" && t.boot))
      .sort((a, b) => b.date.localeCompare(a.date) || (b.seq || 0) - (a.seq || 0));
    const sum = DF.plain ? fl.spent : fl.left;
    const col = colOf(ff), yr = DF.year;
    return (
      <>
        {tools}
        <div className="ptrio">
          <div><small>{DF.plain ? "Ricarica" : "Ricevuto"}</small><b className="num mask">{eur(fl.put)}</b><i>{gran === "m" ? "nel mese" : "nel periodo"}</i></div>
          <div><small>Speso</small><b className="num mask">{eur(fl.spent)}</b><i className="mask">{DF.avg ? `media ${eur(DF.avg.spent)} al mese` : "nessuna media ancora"}</i></div>
          <div><small>Avanzo</small><b className={"num mask " + (fl.left < -0.005 ? "neg" : "pos")}>{eur(fl.left)}</b><i>{fl.left < -0.005 ? "dal saldo del Fondo" : "resta nel Fondo"}</i></div>
        </div>
        <h4 className="ph4"><span className="cnt-f">{all.length === 1 ? "1 movimento trovato" : `${all.length} movimenti trovati`}</span><small className="mask">somma {sum < -0.005 ? "-" : ""}{eur(Math.abs(sum))}</small></h4>
        {all.length === 0 ? <div className="empty">Niente in questo periodo per {ff.name}.</div> : (
          <div className="righe fmov">
            {all.slice(0, P.shown).map((t) => { const sg = moveSign(t, ff.id); return (
              <Riga key={t.id} icon={ff.icon} color={col} name={moveLabel(t, ff.id, cfg)} sub={`${dayShort(t.date)} ${t.date.slice(0, 4)} - ${ff.name}`}
                val={(sg < 0 ? "-" : "+") + eur(t.amount)} onClick={() => open({ type: "tx", id: t.id })} />); })}
          </div>
        )}
        {all.length > P.shown && <button className="btn ghost sm" onClick={() => P.setShown(P.shown + 30)}>Visualizza altri {Math.min(30, all.length - P.shown)}</button>}
        {yr.n > 0 && yr.tot > 0.005 && (<>
          <h4 className="ph4">{yr.n >= 12 ? "Negli ultimi 12 mesi" : yr.n === 1 ? "Nell'ultimo mese" : `Negli ultimi ${yr.n} mesi`}<small className="mask">media {eur(yr.avg)} al mese</small></h4>
          <div className="pmini mask">
            <span>massimo <b className="num">{eur(yr.max.v)}</b> {ymShort(yr.max.ym)}</span>
            <span>minimo <b className="num">{eur(yr.min.v)}</b> {ymShort(yr.min.ym)}</span>
            <span>totale <b className="num">{eur(yr.tot)}</b></span>
          </div>
        </>)}
      </>
    );
  }
  const cmp = (key, v) => {
    if (isAvg || !avgBy) return null;
    const m = avgBy[key];
    if (!m || m < 0.005) return { t: "sopra una media a zero", c: "" };
    const p = Math.round((v / m - 1) * 100);
    return p === 0 ? { t: "come la media", c: "" } : { t: `${p > 0 ? "+" : ""}${p}% sulla media`, c: "" + (key[0] === "o" ? (p > 0 ? "neg" : "pos") : (p > 0 ? "pos" : "neg")) };
  };
  return (
    <>
      {tools}
      <div className="ptrio">
        <div><small>Entrate</small><b className="num mask">{eur(cur.inv)}</b>{avg && !isAvg && <i className="mask">{avg.proj ? "proiez." : "media"} {eur(avg.inv)}</i>}</div>
        <div><small>Uscite</small><b className="num mask">{eur(cur.outv)}</b>{avg && !isAvg && <i className="mask">{avg.proj ? "proiez." : "media"} {eur(avg.outv)}</i>}</div>
        <div><small>{isAvg ? (cur.proj ? "Saldo annuo" : "Saldo medio") : "Saldo"}</small><b className={"num mask " + (saldo < -0.005 ? "neg" : "pos")}>{saldo < -0.005 ? "-" : ""}{eur(Math.abs(saldo))}</b>
          {avg && !isAvg && <i className="mask">{avg.proj ? "proiez." : "media"} {r2(avg.inv - avg.outv) < -0.005 ? "-" : ""}{eur(Math.abs(r2(avg.inv - avg.outv)))}</i>}</div>
      </div>
      <div className="ph4 pvh">
        <b>{view === "cat" ? "Uscite per voce" : "Movimenti"}</b>
        {view === "cat" && gran !== "c" && (
          <span className="avgsel" role="group" aria-label={`${AVG_LEAD[gran]} quanti ${unit[1]}`}>
            <small>rispetto alla media di</small>
            <Pills value={P.avgN} onChange={P.setAvgN} items={AVG_OPTS[gran].map((x) => [x, String(x)])} />
            <small>{unit[1]}</small>
            {avg && avg.proj && <span className="tag proj">proiezione annua</span>}
          </span>
        )}
        {view === "time" && <small>{P.chrono.length}</small>}
        <span className="grow" />
        <button className={"icobtn vsw" + (view === "time" ? " on" : "")} aria-pressed={view === "time"} aria-label="Elenco dei movimenti" title={view === "time" ? "Torna alle voci" : "Vedi l'elenco dei movimenti"}
          onClick={() => { P.setView(view === "time" ? "cat" : "time"); P.setShown(30); }}><List size={16} /></button>
      </div>
      {view === "time" ? (P.chrono.length === 0 ? <div className="empty">Niente in questo periodo.</div> : (<>
        <div className="righe">
          {P.chrono.slice(0, P.shown).map((t) => { const f = t.kind === "out" ? fOf(t.fundId) : null, l = t.kind === "in" ? lOf(t.incomeId) : null; return (
            <Riga key={t.id} icon={t.kind === "out" ? (f?.icon || "wallet") : (l?.icon || "gift")} color={t.kind === "out" ? colOf(f || { icon: "wallet" }) : colOf(l || { icon: "gift" })}
              name={t.note || (t.kind === "out" ? "Spesa" : l?.name || "Entrata extra")}
              sub={`${dayShort(t.date)} - ${t.kind === "out" ? (f?.name || (t.fundId ? "Fondo eliminato" : "Dalla Riserva")) : (l?.name || "Entrata extra")}${estNote(t)}`}
              val={(t.kind === "in" ? "+" : "-") + eur(t.amount)} onClick={() => open({ type: "tx", id: t.id })} />); })}
        </div>
        {P.chrono.length > P.shown && <button className="btn ghost sm" onClick={() => P.setShown(P.shown + 30)}>Visualizza altri {Math.min(30, P.chrono.length - P.shown)}</button>}
      </>)) : (<>
        {cats.outs.length === 0 ? <div className="empty">Nessuna uscita in questo periodo.</div> : (
          <div className="righe pvoci">
            {cats.outs.map((c) => { const x = cmp("o:" + c.id, c.v); return (
              <Riga key={c.id} icon={c.f?.icon || "wallet"} color={colOf(c.f || { icon: "wallet" })} name={c.name} bar={cur.outv > 0 ? c.v / cur.outv : 0}
                val={eur(c.v)} small={x ? x.t : pctFmt(cur.outv > 0 ? c.v / cur.outv * 100 : 0) + " del totale"} tone={x ? x.c : ""}
                onClick={() => (c.f ? open({ type: "fund", id: c.id }) : open({ type: "cat", kind: "out", id: c.id, name: c.name, test: cur.test, long: P.long }))} />); })}
          </div>
        )}
        <h4 className="ph4">Entrate<small className="mask">{cats.ins.length ? eur(cur.inv) + (isAvg ? (cur.proj ? " in proiezione" : " in media") : "") : ""}</small></h4>
        {cats.ins.length === 0 ? <div className="empty">Nessuna entrata in questo periodo.</div> : (
          <div className="righe pins">
            {cats.ins.map((c) => { const x = cmp("i:" + c.id, c.v); return (
              <Riga key={c.id} icon={c.l?.icon || "gift"} color={colOf(c.l || { icon: "salary" })} name={c.name} sub={x ? x.t : pctFmt(cur.inv > 0 ? c.v / cur.inv * 100 : 0) + " del totale"}
                val={eur(c.v)} onClick={() => open({ type: "cat", kind: "in", id: c.id, name: c.name, test: cur.test, long: P.long })} />); })}
          </div>
        )}
      </>)}
    </>
  );
};
/* La plancia. bar: i comandi che arrivano dal componente principale
   (sincronizzazione, impostazioni, dati di prova). mpm: Mese per mese a
   tutta larghezza al posto dei riquadri. */
const Deck = ({ cfg, E, F, txs, freq, lastPoint, lastRefill, act, push, P, V, focus, setFocus, pick, setPick, mpm, onMpm, bar, toast }) => {
  const ui = normUi(cfg.ui);
  const roomy = useMedia(DECK_ROOMY), tall = useMedia("(min-height:860px)"), low = useMedia("(max-height:719px)");
  const panes = deckPanes(ui, roomy);
  const shown = PANES.filter(([k]) => panes[k]);
  const ff = focus ? cfg.funds.find((f) => f.id === focus) || null : null;
  const D = useMemo(() => buildDeck(cfg, F, E, txs), [cfg, F, E, txs]);
  const DF = useMemo(() => (ff ? buildDeckFund(cfg, F, E, txs, ff.id) : null), [cfg, F, E, txs, ff]);
  useEffect(() => { if (focus && !ff) setFocus(null); }, [focus, ff]); // eslint-disable-line react-hooks/exhaustive-deps
  const data = DF || D, nowYm = ymAt(0);
  const selI = pick ? data.cols.findIndex((c) => c.ym === pick) : data.now;
  const picked = pick ? D.cols.find((c) => c.ym === pick) || null : null;
  const clearPick = () => { setPick(null); if (P.gran === "m") P.setSel(null); };
  const selMonth = (k) => {
    const c = data.cols[k]; if (!c) return;
    if (c.ym === (pick || nowYm)) { if (pick) clearPick(); return; }
    setPick(c.ym === nowYm ? null : c.ym);
    if (c.kind !== "plan") { P.setGran("m"); P.setSel(Math.max(0, 23 + ymDiff(c.ym))); }
  };
  /* il Passato: passo avanti e indietro fra i periodi; nei mesi segue il grafico */
  const pIdx = P.gran === "c" ? -1 : (P.sel == null || P.sel === "avg" || P.sel >= P.cols.length ? P.cols.length - 1 : P.sel);
  const stepPast = (dx) => { const i = clamp(pIdx + dx, 0, P.cols.length - 1); P.setSel(i); if (P.gran === "m") setPick(P.cols[i].key === nowYm ? null : P.cols[i].key); };
  const granPast = (g) => { P.setGran(g); P.setSel(null); if (pick && pick <= nowYm) setPick(null); };
  /* un Fondo toccato va a fuoco; se il Presente e' spento la sua scheda si apre di lato */
  const open = (sh) => {
    if (sh && sh.type === "fund") { setFocus(sh.id); if (!panes.present) push(sh); return; }
    push(sh);
  };
  const setPanes = (next) => act.setUi({ picked: true, panes: next });
  const togglePane = (k) => {
    if (mpm) { onMpm(); if (!panes[k]) setPanes({ ...panes, [k]: true }); return; }
    if (panes[k] && shown.length === 1) { toast("Almeno un riquadro resta acceso"); return; }
    setPanes({ ...panes, [k]: !panes[k] });
  };
  /* larghezze: tre pesi (Passato, Presente, Futuro); mentre si trascina valgono quelle provvisorie */
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  const base = ui.widths || [1, 1, 1], wts = drag || base;
  const idx = { past: 0, present: 1, future: 2 };
  const moveGrip = (a, b, wa, wb, dx) => {
    const tot = wa + wb; if (!(tot > 0)) return;
    const na = clamp(wa + dx, Math.min(PANE_MIN, tot / 2), tot - Math.min(PANE_MIN, tot / 2));
    const cur0 = dragRef.current || base, sum = cur0[idx[a]] + cur0[idx[b]];
    const next = [...cur0]; next[idx[a]] = Math.round((sum * na / tot) * 1000) / 1000; next[idx[b]] = Math.round((sum - next[idx[a]]) * 1000) / 1000;
    dragRef.current = next; setDrag(next);
  };
  const doneGrip = () => { if (dragRef.current) act.setUi({ widths: dragRef.current }); dragRef.current = null; setDrag(null); };
  const evenGrip = (a, b) => { const next = [...base], m = (next[idx[a]] + next[idx[b]]) / 2; next[idx[a]] = m; next[idx[b]] = m; act.setUi({ widths: next }); };
  const chartH = low ? 184 : tall ? 236 : 212;
  const daysPoint = lastPoint ? daysBetween(lastPoint, todayISO()) : null;
  const pointDue = daysPoint == null || daysPoint > 30;
  const pointWord = daysPoint == null ? "mai fatto" : daysPoint === 0 ? "fatto oggi" : daysPoint === 1 ? "ieri" : `${daysPoint} giorni fa`;
  const endYm = ymTag(ymAt(F.H));
  const fc = DF ? DF.cols[DF.now] : null;
  const focusSub = ff && DF ? (
    <div className="sub">
      <span>{DF.per > 0 ? <>ricarica <b className="num mask">{eur(DF.per)}</b> al mese</> : "senza ricarica"}</span>
      {DF.plain ? <span>speso <b className="num mask">{eur(fc.spent)}</b> nel mese</span>
        : ff.star ? <span>di <b className="num mask">{eur(ff.star.target)}</b></span>
        : <span>ricevuto <b className="num mask">{eur(fc.put)}</b> nel mese</span>}
    </div>
  ) : null;
  const fTile = ff ? <span className="tile" style={{ background: colOf(ff) }}><IcoOf k={ff.icon} size={12} /></span> : null;
  const pn = { cfg, E, F, txs, freq, lastPoint, lastRefill, act };
  const notes = pick && pick > nowYm ? deckMonthNotes(cfg, F, pick) : null;
  const mF = notes ? F.months.find((x) => x.ym === pick) : null;
  const paneBody = {
    past: () => <PastPane P={P} cfg={cfg} txs={txs} open={open} ff={ff} DF={DF} onGran={granPast} />,
    present: () => (<>
      {picked && (
        <div className="mnote" role="status">
          <CalendarClock size={15} />
          <span><b>{capFirst(picked.long)}</b>{picked.empty ? ": nessun movimento ancora." : <> - a fine mese la Riserva {picked.kind === "plan" ? "prevista è" : "era"} <b className="num mask">{eur(picked.res)}</b>, in tutto <b className="num mask">{eur(picked.net)}</b>.</>}</span>
          <button className="icobtn" aria-label="Torna a oggi" onClick={clearPick}><X size={14} /></button>
        </div>
      )}
      {ff ? (<>
        <button className="backrow" onClick={() => setFocus(null)}><ChevronLeft size={15} /> Tutti i Fondi e le Stelle</button>
        <SheetMode.Provider value="inline"><FundSheet id={ff.id} cfg={cfg} E={E} F={F} txs={txs} act={act} open={push} onClose={() => setFocus(null)} /></SheetMode.Provider>
      </>) : <PresentBody {...pn} open={open} />}
    </>),
    future: () => (<>
      <div className="prev">
        <small>{V.mode === "res" ? "Riserva prevista" : "Patrimonio previsto"} a {endYm}</small>
        <b className={"num mask" + (V.end < -0.005 ? " neg" : "")}>{eur(V.end)}</b>
        <div role="group" aria-label="Orizzonte in mesi"><Pills value={F.H} onChange={(h) => act.setHorizon(h)} items={HORIZONS.map((h) => [h, String(h)])} /></div>
      </div>
      {mF && (
        <div className="mcard">
          <div className="mch"><CalendarClock size={15} /><b>{capFirst(ymLong(pick))}</b><small>nel Piano</small><span className="grow" />
            <button className="icobtn" aria-label="Togli il mese scelto" onClick={clearPick}><X size={14} /></button></div>
          <div className="trio3">
            <div><span>Riserva a fine mese</span><b className="num mask">{eur(mF.res)}</b></div>
            <div><span>Entrano</span><b className="num mask">{eur(mF.inc)}</b></div>
            <div><span>Assegnati</span><b className="num mask">{eur(Object.values(mF.add).reduce((s, v) => s + v, 0))}</b></div>
          </div>
          {notes.length === 0 ? <div className="t-xs faint">Un mese come gli altri: nessuna pausa, scadenza o traguardo.</div>
            : <div className="mev">{notes.map((x, i) => <button key={i} onClick={() => open({ type: "fund", id: x.id })}><MonthMark k={x.k} />{nbText(x.text)}</button>)}</div>}
        </div>
      )}
      <FutureBody V={V} cfg={cfg} E={E} F={F} open={open} />
    </>),
  };
  const paneSub = {
    past: P.gran === "c" ? <small>{ff ? ff.name + ", " : ""}{P.long}</small> : (
      <span className="step">
        <button className="icobtn" aria-label="Periodo precedente" disabled={pIdx <= 0} onClick={() => stepPast(-1)}><ChevronLeft size={15} /></button>
        <small aria-live="polite">{ff ? ff.name + ", " : ""}{P.long}</small>
        <button className="icobtn" aria-label="Periodo successivo" disabled={pIdx >= P.cols.length - 1} onClick={() => stepPast(1)}><ChevronRight size={15} /></button>
      </span>),
    present: <small>{ff ? ff.name : "oggi, " + new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long" }).format(new Date())}</small>,
    future: <small>se non cambia niente</small>,
  };
  const colsCss = shown.map(([k]) => `minmax(${PANE_MIN}px, ${wts[idx[k]]}fr)`).join(" 14px ");
  return (
    <>
      <SkyBand cls={"deck" + (mpm ? " slim" : ui.chart ? "" : " shut")}>
        <div className="dbar">
          <span className="wordmark">sestante</span>
          {bar.demo}
          <div className="tgs" role="group" aria-label="Riquadri visibili">
            {PANES.map(([k, l, I]) => (
              <button key={k} className={"tg" + (panes[k] ? " on" : "")} aria-pressed={!!panes[k]} onClick={() => togglePane(k)}><I size={14} />{l}</button>
            ))}
          </div>
          <div className="grow" />
          {ff && !mpm && <button className="filtro" aria-label={`Togli il filtro: ${ff.name}`} title="Togli il filtro" onClick={() => setFocus(null)}><IcoOf k={ff.icon} size={13} /><span>{ff.name}</span><X size={12} /></button>}
          {pick && !mpm && <button className="filtro mese" aria-label={`Togli il mese scelto: ${ymLong(pick)}`} title="Torna a oggi" onClick={clearPick}><CalendarClock size={13} /><span>{ymTag(pick)}</span><X size={12} /></button>}
          <button className={"dpill" + (mpm ? " on" : "")} aria-pressed={!!mpm} onClick={onMpm}><Table2 size={16} />Mese per mese</button>
          {bar.sync}{bar.settings}
          <button className="cta" aria-label="Movimento: nuova spesa o entrata" onClick={() => push({ type: "add", fundId: ff && !isOut(ff) && !mpm ? ff.id : undefined })}><Plus size={16} />Movimento</button>
        </div>
        {mpm ? null : ui.chart ? (
          <div className="dhero">
            <div className="dres">
              {ff && DF ? (<>
                <div className="lbl">{fTile}<span className="per">{ff.name}</span><span className="tag">{tipoDi(ff)}</span><div className="grow" /><EyeBtn hide={cfg.hide} onToggle={act.toggleHide} dark /></div>
                <div className={"big num mask" + (fc.bal < -0.005 ? " neg" : "")} aria-label={`${ff.name} ${eur(fc.bal)}`}>{eur(fc.bal)}</div>
                {focusSub}
                {!isOut(ff) && <button className="pointbtn ghost" onClick={() => push({ type: "add", fundId: ff.id })}><Plus size={17} /><b>{spendWord(ff)}</b></button>}
              </>) : <PresentHero cfg={cfg} E={E} lastPoint={lastPoint} act={act} open={push} />}
            </div>
            <div className="dch">
              <div className="dleg">
                <span><i className="l1" />{ff ? "saldo del Fondo" : V.mode === "net" ? "in tutto" : "Riserva"}</span>
                <span><i className="l2" />{ff ? "previsto" : V.mode === "net" ? "previsto" : "prevista"}</span>
                <span title={ff ? "Ricevuto nel mese; nel futuro la ricarica del Piano" : "Entrate registrate; nel futuro quelle stimate"}><i className="b1" />{ff ? "ricarica" : "entra"}</span>
                <span title={ff ? "Speso nel mese; nel futuro la media dei mesi completi" : "Uscite registrate; nel futuro quello che il Piano assegna"}><i className="b2" />{ff ? "speso" : "esce"}</span>
                {data.avg && <span className="lavg"><i className="md" />{data.avg.n === 1 ? "media di un mese" : `media ${data.avg.n} mesi`}</span>}
                <Hint dark to="plancia">{ff ? "Il Fondo a fuoco: saldo, ricariche e spese, passati e previsti. Esc o l'etichetta in alto tornano a tutti i Fondi." : "Il passato a sinistra di oggi, la previsione a destra. Tocca un mese per sceglierlo nei riquadri, un Fondo o una Stella per metterlo a fuoco. Esc toglie la scelta."}</Hint>
                <div className="grow" />
                {!ff && <div role="group" aria-label="Cosa mostrare"><Pills value={V.mode} onChange={V.setMode} items={[["res", "Riserva"], ["net", "In tutto"]]} /></div>}
                <div role="group" aria-label="Orizzonte in mesi"><Pills value={F.H} onChange={(h) => act.setHorizon(h)} items={HORIZONS.map((h) => [h, String(h)])} /></div>
                <button className="dcl" aria-label="Chiudi il grafico" aria-expanded="true" onClick={() => act.setUi({ chart: false })}><ChevronDown size={15} style={{ transform: "rotate(180deg)" }} /></button>
              </div>
              <DeckChart data={data} mode={V.mode} sel={selI} onSel={selMonth} height={chartH} onMark={(m) => setFocus(m.id)} />
            </div>
          </div>
        ) : (
          <div className="fascia">
            {ff && DF ? (<>
              <span className="lbl">{fTile}<span className="per">{ff.name}</span></span>
              <b className={"num big mask" + (fc.bal < -0.005 ? " neg" : "")}>{eur(fc.bal)}</b>
              <span className="sep" />
              <span className="kv2">ricarica al mese <b className="num mask">{eur(DF.per)}</b></span>
              <span className="kv2">{DF.plain ? "speso nel mese" : "ricevuto nel mese"} <b className="num mask">{eur(DF.plain ? fc.spent : fc.put)}</b></span>
              <span className="kv2">{DF.plain ? "previsto" : "previsto"} a {endYm} <b className="num ot mask">{eur(DF.end)}</b></span>
              <span className="grow" />
              {!isOut(ff) && <button className="pointbtn ghost" onClick={() => push({ type: "add", fundId: ff.id })}><Plus size={16} /><b>{spendWord(ff)}</b></button>}
            </>) : (<>
              <button className="lbl" onClick={() => push({ type: "reserve" })}><Anchor size={13} /> Riserva</button>
              <button className={"num big mask" + (E.res < -0.005 ? " neg" : "")} aria-label={"Riserva " + eur(E.res)} onClick={() => push({ type: "reserve" })}>{eur(E.res)}</button>
              <span className="sep" />
              <span className="kv2">nei Fondi <b className="num mask">{eur(E.inFunds)}</b></span>
              <span className="kv2">in tutto <b className="num mask">{eur(E.netWorth)}</b></span>
              <span className="kv2">prevista a {endYm} <b className="num ot mask">{eur(F.months[F.H] ? F.months[F.H].res : E.res)}</b></span>
              <span className="grow" />
              <EyeBtn hide={cfg.hide} onToggle={act.toggleHide} dark />
              <button className={"pointbtn" + (pointDue ? " due" : "")} onClick={() => push({ type: "point" })}><Scale size={16} /><b>Fai il Punto</b><small>{pointWord}</small></button>
            </>)}
            <button className="dpill" aria-expanded="false" onClick={() => act.setUi({ chart: true })}><ChevronDown size={15} />Mostra il grafico</button>
          </div>
        )}
      </SkyBand>
      {mpm ? (
        <div className="desk mpmdesk"><MonthsPanel full cfg={cfg} F={F} E={E} txs={txs} act={act} open={push} onClose={onMpm} /></div>
      ) : (
        <div className={"desk n" + shown.length + (drag ? " drag" : "")} style={{ gridTemplateColumns: colsCss }}>
          {shown.map(([k, l, I], i) => (
            <React.Fragment key={k}>
              {i > 0 && <PaneGrip a={shown[i - 1][0]} b={k} names={[shown[i - 1][1], l]} onMove={moveGrip} onDone={doneGrip} onEven={evenGrip}
                pct={Math.round(wts[idx[shown[i - 1][0]]] / (wts[idx[shown[i - 1][0]]] + wts[idx[k]]) * 100)} />}
              <Pane k={k} title={l} icon={I} sub={paneSub[k]} canClose={shown.length > 1} onClose={() => togglePane(k)}>{paneBody[k]()}</Pane>
            </React.Fragment>
          ))}
        </div>
      )}
    </>
  );
};

/* ================ ISTRUZIONI PER UN'ALTRA APP ===========================
   Il documento da dare a un'IA (Claude o un'altra) insieme all'export di
   un'altra app: spiega come trasformarlo in un file per sestante. Il testo
   e' dentro l'app, quindi si scarica o si copia anche senza rete. La copia
   di riferimento e' sestante-converti.md, tra i sorgenti. */
const CONVERTI_FILE = "sestante-converti.md";
const CONVERTI_MD = `# sestante - istruzioni per convertire i dati di un'altra app

Queste istruzioni sono per un'assistente IA (Claude o un'altra). Chi te le allega vuole trasformare l'export di un'altra app di budget, di un foglio di calcolo o di un estratto conto in un file \`.json\` che sestante 1.11 o successive sa importare. Segui i passi in ordine e chiedi conferma prima di scrivere il file. Rispondi in italiano, con la virgola decimale e due decimali, senza trattini lunghi.

## 1. Prima di tutto: quale scenario

Chiedi quale dei tre scenari serve, se non è già chiaro. Ognuno ha un file diverso e si importa in modo diverso.

1. **Nuovo**: sestante non è ancora in uso. Serve solo l'export. Produci un archivio completo (Fondi e Stelle, Piano, movimenti). In sestante: prima schermata, Importa un file, File da un'altra app.
2. **Sostituisci**: sestante è in uso ma l'utente vuole ripartire da questi dati. Serve solo l'export. Stesso file del caso Nuovo. In sestante: Impostazioni, Importa un file, scelta **Sostituisci** con tutte le voci spuntate. Avvisa che quello che c'è viene sostituito (l'app scarica prima una copia).
3. **Unisci**: sestante è in uso e l'utente vuole aggiungere i movimenti dell'altra app. Servono l'export e anche un **backup attuale di sestante** (in sestante: Impostazioni, Scarica un backup): chiedilo se manca e non procedere senza. Produci un file con i movimenti, ricondotti ai Fondi e alle Entrate del backup. In sestante: Impostazioni, Importa un file, scelta **Aggiungi** con la sola voce Movimenti spuntata.

Come importa sestante, per capire cosa produrre:

1. Dopo aver scelto il file, l'app mostra cosa contiene con una lista di spunte: Movimenti; Piano (entrate stimate, assegnazioni con inizio e pause, spese fisse, voci della Cometa, giorno di ricarica); Fondi e Stelle (con la Cometa e gli Investimenti); Conti del Punto; Impostazioni.
2. Una scelta unica vale per tutto il file: **Sostituisci** (le voci spuntate del file prendono il posto di quelle dell'app) oppure **Aggiungi** (entra solo quello che manca, niente di quello che c'è cambia).
3. Fondi, Entrate e Spese fisse si riconoscono dal codice (\`id\`) o dal nome. La Cometa è una sola: quella del file prende il posto di quella dell'app, comunque si chiami. Un movimento già presente, con lo stesso codice oppure con stessi giorno, tipo, importo e voce, non entra due volte.
4. La Riserva non si importa: viene dai movimenti. Gli scarti del Punto contenuti nel file non entrano. Alla fine sestante chiede di fare il Punto con i saldi reali di oggi.
5. Il backup di sestante è totale: contiene Piano, Fondi e Stelle, movimenti, conti, impostazioni e la Storia delle modifiche al Piano (\`cfg.log\`), nella stessa forma descritta in fondo. La Storia del file entra solo con Sostituisci, quando Piano e Fondi sono spuntati insieme: in un file convertito lasciala vuota.

## 2. Leggere l'export

1. Apri il file con gli strumenti adatti (per esempio pandas per CSV ed Excel). Prova separatore \`;\` e \`,\`, codifica utf-8 e latin-1, decimali con virgola o punto.
2. Riconosci le colonne: data, importo, segno o tipo (entrata o uscita), categoria, descrizione, conto. Se una colonna non è chiara, chiedi; non indovinare.
3. Mostra all'utente un riepilogo: numero di righe, periodo, totale entrate, totale uscite, elenco delle categorie con numero di movimenti e totale.
4. **Giroconti** tra conti dell'utente (trasferimenti, ricariche della carta): proponi di escluderli, perché in sestante non sono né entrate né uscite.
5. **Rimborsi** su una categoria di spesa: proponi di registrarli come entrata extra (\`kind\` \`in\`, \`incomeId\` null, nota "Rimborso ...").

## 3. Proporre la traduzione e chiedere conferma

Presenta una tabella e attendi conferma prima di scrivere il file.

1. **Categorie di spesa verso Fondi.** Nel caso Unisci, abbina prima ai Fondi del backup (per significato, non solo per nome identico) e segnala quelle senza abbinamento: diventeranno Fondi nuovi senza assegnazione. Nei casi Nuovo e Sostituisci proponi pochi Fondi (5-8), accorpando le categorie minori.
2. **Categorie di entrata verso Entrate stimate.** Nel caso Unisci, abbina alle Entrate del backup; le altre diventano entrate extra.
3. **Assegnazioni mensili** (solo Nuovo e Sostituisci): proponi per ogni Fondo la media mensile spesa negli ultimi 6 mesi pieni, arrotondata a 10. Per le Entrate stimate proponi la media mensile e il giorno del mese più frequente.
4. **Stelle**: non inventarle. Chiedi se l'utente ha traguardi (importo e data).
5. **Entrate di picco** (tredicesima, premi): chiedi se una parte deve andare subito a una Stella o a un Fondo; se sì, usa \`dest\` nell'Entrata stimata.
6. **Entrate in giorni variabili** (fatture, turni, lezioni): proponi il modo "La registro io" (\`auto\` false). La stima resta una previsione e gli incassi veri li aggiunge l'utente; con queste entrate conviene dare ai Fondi una quota in percentuale. Per uno stipendio fisso non scrivere \`auto\`: si registra da sola.
7. **Spese che tornano** ogni tanti mesi (assicurazione, bollo, palestra annuale, vacanze): proponi di raccoglierle nella Cometa, una sola per tutte, invece di un Fondo per ciascuna. Per ogni voce servono nome, importo, prossima scadenza e ogni quanti mesi si ripete; chiedi se alla scadenza deve uscire da sola o se l'utente la registra a mano. Solo Nuovo e Sostituisci.
8. **Investimenti** (piano di accumulo, fondo pensione, conto deposito): proponi un Fondo fuori conto (\`out\` true). I versamenti dell'export non sono spese: vedi la regola 7 del capitolo 4. Chiedi il valore di oggi solo se l'utente lo conosce (\`worth\`).
9. **Inizio, pause, mesi diversi**: non inventarli. Usa \`plan\` solo se l'utente dice che un Fondo comincia a ricevere da un certo mese, si ferma per alcuni mesi o riceve un importo diverso in un mese preciso.

## 4. Il file

Un oggetto JSON con \`cfg\` e \`txs\` (vedi lo schema in fondo). Regole:

1. **Importi sempre positivi**: la direzione la dice \`kind\`.
2. **Date** in formato \`AAAA-MM-GG\`.
3. **Codici dei movimenti**: ogni movimento ha \`id\` = \`im-\` seguito dai primi 12 caratteri dello SHA-1 di \`data|importo con 2 decimali|descrizione|conto\` della riga originale. Così rifare la conversione dello stesso export non crea doppioni in sestante, che scarta i movimenti con codice già presente. Se due righe identiche sono davvero distinte, aggiungi \`|2\`, \`|3\` alla stringa.
4. **Nuovo e Sostituisci**: \`cfg.onboarded\` true, \`lastRefill\` e \`lastApplied\` di Entrate e spese fisse uguali alla data di oggi (altrimenti sestante registrerebbe di nuovo il passato), \`lastPoint\` null. Le assegnazioni non generano movimenti passati: nel file vanno solo le entrate e le spese reali.
5. **Unisci**: \`cfg.funds\` e \`cfg.incomes\` con gli stessi \`id\` del backup per le voci abbinate, più i Fondi nuovi con \`id\` nuovi e \`rule.value\` 0. Niente \`accounts\`, \`fixed\` vuoto. \`txs\` solo \`in\` e \`out\`. Non includere movimenti \`adj\` (il Punto si rifà nell'app).
6. **Saldo iniziale**: non inventarlo. Dopo l'importazione sestante chiede di fare il Punto con i saldi reali di oggi, con la data di oggi, senza toccare i movimenti importati.
7. **Versamenti verso un investimento** (solo Nuovo e Sostituisci, solo se c'è un Fondo fuori conto): ogni versamento dell'export diventa un movimento \`mov\` con \`dir\` \`fill\`, \`fundId\` del Fondo fuori conto, \`seq\` 100 e la sua nota. È l'unico caso in cui generi un \`mov\`: i soldi escono dalla Riserva e il saldo del Fondo è il versato. Non registrarli come spese.
8. **Cometa** (solo Nuovo e Sostituisci): un solo Fondo con \`kind\` \`comet\`, \`star\` null e \`rule.value\` 0 (la quota mensile la calcola sestante). Le sue voci sono righe di \`cfg.fixed\` con \`fundId\` della Cometa, \`unit\` \`month\`, \`every\` = ogni quanti mesi, \`months\` null, \`start\` = prossima scadenza (nel futuro), \`auto\` true se esce da sola o false se l'utente la registra a mano, \`lastApplied\` = data di oggi. Le spese passate di quelle voci restano movimenti \`out\` con \`fundId\` della Cometa.
9. **Campi che scrive solo sestante**: \`est\` e \`ok\` sui movimenti di entrata, \`cfg.log\` (la Storia), \`cfg.ui\` e \`cfg.collapsed\` (preferenze del dispositivo). Non generarli; se arrivano da un backup lasciali come sono.

## 5. Controlli prima di consegnare

Verifica con codice, non a occhio:

1. JSON valido; \`cfg.funds\` e \`txs\` sono liste.
2. Ogni \`fundId\` di un \`out\` esiste in \`cfg.funds\`; ogni \`incomeId\` non nullo esiste in \`cfg.incomes\`.
3. Nessun \`id\` ripetuto.
4. Totali di entrate e uscite del file uguali a quelli dell'export, al netto delle righe escluse (giroconti), con un riepilogo per mese.
5. Date dei movimenti tutte valide e non nel futuro.
6. Al massimo un Fondo con \`kind\` \`comet\`; ogni voce della Cometa ha \`fundId\` uguale al suo \`id\`, \`unit\` \`month\`, \`every\` intero da 1 in su, \`months\` null e \`start\` nel futuro.
7. I movimenti \`mov\` hanno tutti \`dir\` \`fill\` e un \`fundId\` di un Fondo con \`out\` true. Nessun movimento con \`est\`, \`ok\` o \`kind\` \`adj\`.
8. Mesi di \`plan\` nel formato \`AAAA-MM\`; in ogni pausa \`to\` è null oppure non viene prima di \`from\`.

## 6. Consegna

Consegna il file come \`sestante-import-AAAA-MM-GG.json\` e spiega in tre passi cosa fare nell'app, secondo lo scenario:

1. **Nuovo**: prima schermata, Importa un file, File da un'altra app, Scegli il file; poi il Punto con i saldi di oggi e la scelta se riempire subito i Fondi (Intero, In proporzione, Salta la prossima o Non adesso).
2. **Sostituisci**: Impostazioni, Importa un file; scelta Sostituisci, tutte le voci spuntate; copia di sicurezza, anteprima, poi il Punto.
3. **Unisci**: Impostazioni, Importa un file; scelta Aggiungi, solo Movimenti spuntato; copia di sicurezza, anteprima, poi il Punto.

## 7. Schema del file

\`\`\`json
{
  "cfg": {
    "onboarded": true,
    "horizon": 12,
    "refill": { "day": 1 },
    "accounts": [{ "id": "a1", "name": "Conto principale" }],
    "funds": [
      { "id": "f-spesa", "name": "Spesa alimentare", "icon": "basket", "color": "#5FA98C",
        "rule": { "kind": "calendar", "value": 300 }, "cap": "accumulate", "state": "active", "star": null },
      { "id": "f-casa", "name": "Casa", "icon": "home", "color": "#9A8FC4",
        "rule": { "kind": "calendar", "value": 650 }, "cap": "top", "state": "active", "star": null },
      { "id": "s-viaggio", "name": "Viaggio", "icon": "plane", "color": "#4FA69C",
        "rule": { "kind": "calendar", "value": 100 }, "cap": "accumulate", "state": "active",
        "star": { "target": 1500, "date": "2027-09-28", "after": "stop", "start": null } },
      { "id": "f-svago", "name": "Svago", "icon": "music", "color": "#E0A874",
        "rule": { "kind": "calendar", "value": 100 }, "cap": "accumulate", "state": "active", "star": null,
        "plan": { "from": null, "pauses": [{ "from": "2027-02", "to": "2027-04" }], "over": { "2027-07": 250 } } },
      { "id": "c-ricorrenze", "kind": "comet", "name": "Ricorrenze", "icon": "star", "color": "#9A8FC4",
        "rule": { "kind": "calendar", "value": 0 }, "cap": "accumulate", "state": "active", "star": null },
      { "id": "v-accumulo", "name": "Piano di accumulo", "icon": "gain", "color": "#7CBBA0",
        "rule": { "kind": "calendar", "value": 100 }, "cap": "accumulate", "state": "active", "star": null,
        "out": true, "worth": { "v": 1490, "at": "2026-10-17" } }
    ],
    "incomes": [
      { "id": "i-mese", "name": "Entrate mensili", "icon": "salary", "color": "#4FA69C", "amount": 2000,
        "unit": "month", "every": 1, "months": null, "start": "2026-10-27", "startYm": null, "endYm": null,
        "active": true, "lastApplied": "2026-10-17" },
      { "id": "i-lezioni", "name": "Lezioni private", "icon": "study", "color": "#6E9DC4", "amount": 400,
        "unit": "month", "every": 1, "months": null, "start": "2026-10-10", "startYm": null, "endYm": null,
        "auto": false, "active": true, "lastApplied": "2026-10-17" }
    ],
    "fixed": [
      { "id": "x-affitto", "name": "Affitto", "amount": 600, "fundId": "f-casa", "unit": "month", "every": 1, "months": null,
        "start": "2026-11-01", "until": null, "active": true, "lastApplied": "2026-10-17" },
      { "id": "x-bollo", "name": "Bollo auto", "amount": 180, "fundId": "c-ricorrenze", "unit": "month", "every": 12, "months": null,
        "start": "2027-01-20", "until": null, "auto": true, "active": true, "lastApplied": "2026-10-17" }
    ],
    "log": []
  },
  "txs": [
    { "id": "im-3f2a9c01b7d4", "kind": "out", "amount": 42.5, "date": "2026-09-12", "fundId": "f-spesa", "note": "Supermercato", "seq": 100 },
    { "id": "im-77c1e0aa9b23", "kind": "in", "amount": 2000, "date": "2026-09-27", "incomeId": "i-mese", "note": "Stipendio", "seq": 1 },
    { "id": "im-0b6d41c2e9f8", "kind": "in", "amount": 160, "date": "2026-10-09", "incomeId": "i-lezioni", "note": "Lezioni private", "seq": 1 },
    { "id": "im-9a41d3c07e55", "kind": "mov", "dir": "fill", "amount": 100, "date": "2026-10-01", "fundId": "v-accumulo", "note": "Versamento", "seq": 100 }
  ],
  "lastPoint": null,
  "lastRefill": "2026-10-17"
}
\`\`\`

### Campi

1. **Fondo e Stella** (\`cfg.funds\`): \`rule.kind\` \`calendar\` (importo fisso al mese in \`value\`) o \`percent\` (\`value\` = % di ogni entrata); \`cap\` \`accumulate\` o \`top\`; \`star\` null per un Fondo, oppure \`{ target, date, after: "stop" | "keep", start: null }\`.
2. **Calendario di un Fondo o di una Stella** (facoltativo, \`plan\`): \`from\` = primo mese in cui riceve (\`AAAA-MM\`) oppure null; \`pauses\` = lista di \`{ from, to }\`, con \`to\` null per una pausa senza fine; \`over\` = mesi diversi dagli altri, \`{ "AAAA-MM": importo }\`, dove 0 salta il mese e un importo è il totale che il Fondo riceve in quel mese. Vale per ricariche, quote in percentuale e destinazioni delle entrate.
3. **Investimento** (Fondo fuori conto): \`out\` true. Il suo saldo è il versato e non entra in "in tutto" né nel Punto. Facoltativo \`worth\`: \`{ v, at }\`, il valore di oggi scritto a mano e la data in cui è stato scritto; solo informativo.
4. **Cometa**: un solo Fondo con \`kind\` \`comet\`, \`star\` null, \`rule\` \`{ "kind": "calendar", "value": 0 }\`. Raccoglie le spese che tornano; la quota mensile la calcola sestante dalle voci.
5. **Icone** valide: basket, meal, coffee, home, bolt, car, fuel, bus, bike, heart, sport, shirt, gift, plane, hotel, music, game, film, phone, wifi, study, work, pet, baby, wrench, tax, piggy, umbrella, star, wallet; per le entrate salary, invoice, gain, cash, company.
6. **Entrata stimata** (\`cfg.incomes\`): cadenza con \`unit\` (\`month\` o \`week\`), \`every\`, \`months\` (lista di mesi 1-12 oppure null) e \`start\` (la data da cui contare; il giorno del mese conta). Facoltativo \`dest\`: dove va una parte quando arriva, \`[{ "fundId": "s-viaggio", "pct": 30 }]\`; il resto resta in Riserva. Proponilo solo se l'utente lo chiede, per esempio per una tredicesima. Facoltativo \`auto\`: assente o true = si registra da sola nel suo giorno all'importo stimato; false = "La registro io", la stima resta una previsione e gli incassi sono movimenti \`in\` con il suo \`incomeId\`.
7. **Spesa fissa** (\`cfg.fixed\`): \`{ id, name, amount, fundId, unit, every, months, start, until, active, lastApplied }\`. Con \`unit\` \`month\`, \`every\` è ogni quanti mesi si ripete (12 = ogni anno). Facoltativo \`auto\`: assente o true = esce da sola; false = alla scadenza non succede niente e la spesa la registra l'utente. Una riga con \`fundId\` della Cometa è una sua voce: \`start\` è la prossima scadenza.
8. **Movimenti** (\`txs\`): \`in\` (entrata: \`incomeId\` o null, \`note\`), \`out\` (spesa: \`fundId\`, \`note\`), \`mov\` con \`dir\` \`fill\` solo per i versamenti verso un Fondo fuori conto. Gli altri \`mov\` e gli \`adj\` li crea sestante: non generarli. In un backup un'entrata può avere \`est\` (la stima con cui è nata) e \`ok\` (confermata o corretta): li scrive sestante.
9. **Impostazioni** (facoltative, solo Nuovo e Sostituisci): \`hide\` (cifre oscurate), \`hints\` (spiegazioni), \`startMode\` (\`full\`, \`prop\` o \`skip\`, primo riempimento di nuovi Fondi e Stelle).
10. **Storia** (\`cfg.log\`): righe \`{ id, at, kind, ref, text }\` scritte da sestante a ogni modifica del Piano, al massimo 300. In un file convertito metti una lista vuota.
`;
const copyText = async (text) => {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } } catch (e) { /* si prova l'altra strada */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta); return ok;
  } catch (e) { return false; }
};
/* Due righe su cos'e', poi Scarica le istruzioni e Copia il testo */
const ConvertCmds = ({ intro }) => {
  const [msg, setMsg] = useState(null);
  const say = (m) => { setMsg(m); setTimeout(() => setMsg(null), 2600); };
  return (
    <div className="conv">
      {intro && <div className="t-s dim">{intro}</div>}
      <div className="row" style={{ gap: 8 }}>
        <button className="btn ghost sm" onClick={() => { dlFile(CONVERTI_FILE, CONVERTI_MD, "text/markdown;charset=utf-8"); say("Istruzioni scaricate: " + CONVERTI_FILE); }}><Download size={14} /> Scarica le istruzioni</button>
        <button className="btn ghost sm" onClick={() => copyText(CONVERTI_MD).then((ok) => say(ok ? "Testo copiato: incollalo nella chat con l'IA" : "Non riesco a copiare qui: usa Scarica le istruzioni"))}><Copy size={14} /> Copia il testo</button>
      </div>
      {msg && <div className="t-xs" style={{ color: "var(--act)" }} role="status">{msg}</div>}
    </div>
  );
};

/* Esportare i movimenti: tutto, solo entrate o solo uscite; tutto il
   periodo oppure da un giorno a un altro. Lo stesso foglio dal Passato e
   dalle Impostazioni. */
const exportPick = (txs, what, from, to) => [...txs]
  .filter((t) => (what === "in" ? t.kind === "in" : what === "out" ? t.kind === "out" : true))
  .filter((t) => !from || (t.date >= (from <= to ? from : to) && t.date <= (from <= to ? to : from)))
  .sort((a, b) => a.date.localeCompare(b.date) || (a.seq || 0) - (b.seq || 0));
const ExportSheet = ({ txs, act, onClose }) => {
  const first = useMemo(() => txs.map((t) => t.date).sort()[0] || todayISO(), [txs]);
  const [what, setWhat] = useState("all");
  const [per, setPer] = useState("all");
  const [from, setFrom] = useState(todayISO().slice(0, 8) + "01");
  const [to, setTo] = useState(todayISO());
  const n = exportPick(txs, what, per === "range" ? from : null, to).length;
  return (
    <Sheet onClose={onClose} title="Esporta i movimenti">
      <div className="bd">
        <div className="field"><label>Cosa</label>
          <Seg value={what} onChange={setWhat} items={[["all", "Tutto"], ["in", "Solo entrate"], ["out", "Solo uscite"]]} />
          <div className="t-xs faint">{what === "all" ? "Anche ricariche, spostamenti tra buste e Punti, ognuno con il suo tipo." : what === "in" ? "Le entrate, dal Piano ed extra." : "Le spese, dai Fondi, dalle Stelle e dalla Riserva."}</div></div>
        <div className="field"><label>Periodo</label>
          <Seg value={per} onChange={setPer} items={[["all", "Tutto il periodo"], ["range", "Da un giorno a un altro"]]} />
          {per === "range" ? <div className="row">
            <div className="field grow"><label>Dal</label><input className="inp sm" type="date" value={from} min={first} max={todayISO()} onChange={(e) => e.target.value && setFrom(e.target.value)} /></div>
            <div className="field grow"><label>Al</label><input className="inp sm" type="date" value={to} min={first} max={todayISO()} onChange={(e) => e.target.value && setTo(e.target.value)} /></div>
          </div> : <div className="t-xs faint">Dal {dayShort(first)} {first.slice(0, 4)} a oggi.</div>}</div>
        <div className="sub">Un file CSV per Excel in italiano: separatore punto e virgola, importi con la virgola. Colonne: Data, Tipo, Voce, Da, Importo, Nota, Codice.</div>
      </div>
      <div className="ft"><button className="btn" disabled={!n} onClick={() => { act.exportCsv({ what, from: per === "range" ? from : null, to }); onClose(); }}>
        <FileSpreadsheet size={16} /> Esporta {n} {n === 1 ? "movimento" : "movimenti"}</button></div>
    </Sheet>
  );
};

/* ============================ SICUREZZA - UI ============================ */
/* PIN di 6 cifre (pallini e tastierino) oppure password (almeno 6 caratteri) */
const PIN_LEN = 6;
const SecretEntry = ({ kind, onDone, busy, reset, label }) => {
  const [v, setV] = useState("");
  useEffect(() => { setV(""); }, [reset]);
  if (kind === "pwd") return (
    <form className="secpwd" onSubmit={(e) => { e.preventDefault(); if (v.length >= 6 && !busy) onDone(v); }}>
      <input className="inp" type="password" autoFocus autoComplete="off" value={v} onChange={(e) => setV(e.target.value)} placeholder={label || "Password"} aria-label={label || "Password"} />
      <button className="btn" type="submit" disabled={busy || v.length < 6}>{busy ? "Un momento..." : "Avanti"}</button>
    </form>
  );
  const press = (k) => {
    if (busy) return;
    if (k === "del") { setV(v.slice(0, -1)); return; }
    const n = (v + k).slice(0, PIN_LEN); setV(n);
    if (n.length === PIN_LEN) setTimeout(() => onDone(n), 80);
  };
  return (
    <div className="pin">
      <div className="pindots" aria-label={`${v.length} cifre su ${PIN_LEN}`}>{Array.from({ length: PIN_LEN }, (_, i) => <i key={i} className={i < v.length ? "on" : ""} />)}</div>
      <div className="pinpad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k, i) => (k === ""
          ? <span key={i} /> : <button key={i} type="button" disabled={busy} onClick={() => press(k)} aria-label={k === "del" ? "Cancella" : k}>{k === "del" ? <Delete size={20} /> : k}</button>))}
      </div>
    </div>
  );
};
/* All'apertura, con la Sicurezza attiva: impronta (se attiva) oppure PIN.
   Dopo 5 tentativi sbagliati si aspetta 30 secondi. */
const LockScreen = ({ hdr, onUnlock, onReset }) => {
  const [err, setErr] = useState("");
  const [tries, setTries] = useState(0);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const [forgot, setForgot] = useState(0);
  const what = hdr.kind === "pwd" ? "la password" : "il PIN";
  useEffect(() => { if (wait <= 0) return undefined; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  /* il primo tentativo parte da solo e, se il telefono vuole un tocco, tace */
  const bio = async (auto) => {
    setBusy(true); setErr("");
    try { const out = await cifra.bioGet(unb64(hdr.bio.cred), unb64(hdr.bio.salt)); await onUnlock(await cifra.open(await cifra.key(out), hdr.bio.box)); }
    catch (e) { if (!auto) setErr(`Impronta non riconosciuta: usa ${what}.`); setBusy(false); }
  };
  useEffect(() => { if (hdr.bio) bio(true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const secret = async (s) => {
    if (wait) return;
    setBusy(true); setErr("");
    try { await onUnlock(await cifra.unwrapPin(hdr.pin, s)); }
    catch (e) { const t = tries + 1; setTries(t); setErr(hdr.kind === "pwd" ? "Password errata." : "PIN errato."); if (t % 5 === 0) setWait(30); setBusy(false); }
  };
  return (
    <div className="lock" role="dialog" aria-label="sestante è bloccata">
      <span className="lk"><Lock size={24} /></span>
      <div className="wm">sestante</div>
      {!forgot ? <>
        <div className={"msg" + (err ? " err" : "")}>{wait ? `Troppi tentativi: riprova tra ${wait} secondi.` : err || (busy ? "Apro..." : hdr.kind === "pwd" ? "Scrivi la password" : "Inserisci il PIN")}</div>
        <SecretEntry kind={hdr.kind} onDone={secret} busy={busy || wait > 0} reset={tries} />
        {hdr.bio && <button className="btn ghost sm" style={{ background: "transparent", color: "inherit", borderColor: "rgba(233,237,236,.3)" }} disabled={busy} onClick={() => bio(false)}><Fingerprint size={17} /> Usa impronta o volto</button>}
        <button className="lnk" onClick={() => setForgot(1)}>Hai dimenticato {what}?</button>
      </> : <>
        <div className="msg" style={{ maxWidth: 320, lineHeight: 1.5 }}>Senza {what} i dati cifrati su questo telefono non si possono aprire, da nessuno. Puoi azzerare e ripartire: dalla prima schermata importi un backup, se ne hai uno.</div>
        <button className="btn danger" style={{ maxWidth: 320 }} onClick={() => (forgot === 2 ? onReset() : setForgot(2))}><Trash2 size={16} /> {forgot === 2 ? "Sì, azzera tutto" : "Azzera tutto"}</button>
        <button className="lnk" style={{ marginTop: 8 }} onClick={() => setForgot(0)}>Torna al {hdr.kind === "pwd" ? "campo della password" : "PIN"}</button>
      </>}
    </div>
  );
};
/* Sicurezza dalle Impostazioni: attivare, cambiare PIN o password, impronta,
   disattivare. Ogni modifica chiede prima il PIN o la password attuale. */
const SecSheet = ({ mode, hdr, act, onClose }) => {
  const [step, setStep] = useState(mode === "setup" ? "kind" : "old");
  const [kind, setKind] = useState(hdr?.kind || "pin");
  const [first, setFirst] = useState("");
  const [err, setErr] = useState("");
  const [rk, setRk] = useState(0);
  const [busy, setBusy] = useState(false);
  const [bioOk, setBioOk] = useState(false);
  useEffect(() => { cifra.bioAvailable().then(setBioOk); }, []);
  const word = (k) => (k === "pwd" ? "la password" : "il PIN");
  const fail = (m) => { setErr(m); setRk((x) => x + 1); };
  const old = async (s) => {
    setBusy(true); const raw = await act.secCheck(s); setBusy(false);
    if (!raw) { fail(hdr.kind === "pwd" ? "Password errata." : "PIN errato."); return; }
    setErr("");
    if (mode === "change") setStep("kind");
    else if (mode === "off") { act.secOff(); onClose(); }
    else if (hdr.bio) { act.secBioOff(); onClose(); }
    else setStep("bio");
  };
  const pick1 = (s) => { setFirst(s); setErr(""); setRk((x) => x + 1); setStep("again"); };
  const pick2 = async (s) => {
    if (s !== first) { setFirst(""); setStep("new"); fail(kind === "pwd" ? "Le due password non coincidono: riprova." : "I due PIN non coincidono: riprova."); return; }
    setBusy(true);
    if (mode === "setup") await act.secEnable(kind, s); else await act.secChange(kind, s);
    setBusy(false);
    if (mode === "setup" && bioOk) setStep("bio"); else onClose();
  };
  const doBio = async () => {
    setBusy(true); setErr("");
    try { await act.secBioOn(); onClose(); }
    catch (e) { setBusy(false); setErr(e.message === "noprf" ? `Questo telefono non permette di aprire dati cifrati con l'impronta: resta ${word(kind)}.` : "Impronta non attivata: riprova, oppure usa solo il PIN."); }
  };
  const titles = { setup: "Blocca l'apertura", change: "Cambia PIN o password", bio: "Impronta o volto", off: "Disattiva la Sicurezza" };
  const msg = { old: `Prima ${word(hdr?.kind)} di adesso.`, new: kind === "pwd" ? "La nuova password, almeno 6 caratteri." : "Il nuovo PIN, 6 cifre.",
    again: kind === "pwd" ? "Scrivi di nuovo la password." : "Inserisci di nuovo il PIN.",
    bio: "Con l'impronta o il volto apri sestante senza il PIN. Il PIN resta sempre la via di riserva." }[step];
  return (
    <Sheet onClose={onClose} title={titles[mode]} tall>
      <div className="bd">
        {step === "kind" ? <>
          {mode === "setup" && <div className="sub">All'apertura sestante chiede il PIN o la password, come l'app della banca. I dati sul telefono vengono cifrati: senza il PIN nessuno li legge.</div>}
          <div className="field"><label>Come vuoi aprire sestante</label>
            <Seg value={kind} onChange={setKind} items={[["pin", "PIN di 6 cifre"], ["pwd", "Password"]]} /></div>
          {mode === "setup" && <div className="alert" style={{ margin: 0 }}><AlertTriangle size={15} /><div>Se dimentichi {word(kind)} i dati non si recuperano. Tieni un backup aggiornato: si scarica dalle Impostazioni e non è cifrato, conservalo in un posto sicuro.</div></div>}
        </> : <>
          <div className={"sub center" + (err ? " neg" : "")} style={{ fontWeight: err ? 600 : 400 }}>{err || msg}</div>
          {step === "old" && <SecretEntry kind={hdr.kind} onDone={old} busy={busy} reset={rk} label="Attuale" />}
          {step === "new" && <SecretEntry kind={kind} onDone={pick1} busy={busy} reset={rk} label="Nuova" />}
          {step === "again" && <SecretEntry kind={kind} onDone={pick2} busy={busy} reset={rk} label="Ripeti" />}
        </>}
      </div>
      {step === "kind" && <div className="ft"><button className="btn ghost sm" onClick={onClose}>Annulla</button><button className="btn" onClick={() => setStep("new")}>Avanti <ChevronRight size={16} /></button></div>}
      {step === "bio" && <div className="ft"><button className="btn ghost sm" style={{ whiteSpace: "nowrap" }} onClick={onClose}>Non adesso</button><button className="btn" disabled={busy} onClick={doBio}><Fingerprint size={16} /> Usa impronta o volto</button></div>}
    </Sheet>
  );
};
/* Sicurezza e Sincronizzazione nelle Impostazioni */
const SecCard = ({ hdr, act, open }) => {
  const [bioOk, setBioOk] = useState(false);
  useEffect(() => { cifra.bioAvailable().then(setBioOk); }, []);
  return (
    <div>
      <div className="t-s b" style={{ marginBottom: 6 }}>Sicurezza</div>
      <div className="card" style={{ padding: "2px 14px" }}>
        {!hdr ? (
          <button className="opt" onClick={() => open({ type: "sec", mode: "setup" })}><span className="ico"><Lock size={17} /></span>
            <span className="tx"><b>Blocca l'apertura</b><small>PIN o password, e se vuoi impronta o volto. I dati sul telefono vengono cifrati.</small></span><ChevronRight size={16} className="arr" /></button>
        ) : <>
          <div className="opt"><span className="ico" style={{ color: "var(--pos)" }}><Lock size={17} /></span>
            <span className="tx"><b>Sicurezza attiva</b><small>{hdr.kind === "pwd" ? "Password" : "PIN di 6 cifre"}{hdr.bio ? ", impronta o volto" : ""}. I dati sul telefono sono cifrati.</small></span></div>
          <button className="opt" onClick={() => open({ type: "sec", mode: "change" })}><span className="ico"><KeyRound size={17} /></span>
            <span className="tx"><b>Cambia PIN o password</b><small>Prima si chiede quello di adesso</small></span><ChevronRight size={16} className="arr" /></button>
          {(bioOk || hdr.bio) && <button className="opt" onClick={() => open({ type: "sec", mode: "bio" })}><span className="ico"><Fingerprint size={17} /></span>
            <span className="tx"><b>Impronta o volto</b><small>{hdr.bio ? "Attiva: il PIN resta la via di riserva" : "Apri sestante senza scrivere il PIN"}</small></span><Toggle on={!!hdr.bio} /></button>}
          <div style={{ padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
            <div className="t-s b">Si richiude quando torni dopo</div>
            <div style={{ marginTop: 8 }}><Seg value={hdr.after ?? 60} onChange={act.secAfter} items={LOCK_AFTER} /></div>
          </div>
          <button className="opt" onClick={() => open({ type: "sec", mode: "off" })}><span className="ico" style={{ color: "var(--neg)" }}><Lock size={17} /></span>
            <span className="tx"><b style={{ color: "var(--neg)" }}>Disattiva la Sicurezza</b><small>I dati tornano in chiaro su questo telefono</small></span></button>
        </>}
      </div>
    </div>
  );
};
const SyncCard = ({ info, act }) => {
  const on = !!(info && info.refresh);
  const status = syncStatus(info, info && info.run);
  return (
    <div id="sincronizzazione">
      <div className="t-s b" style={{ marginBottom: 6 }}>Sincronizzazione</div>
      <div className="card" style={{ padding: "2px 14px" }}>
        <button className="opt" onClick={() => on && act.syncOff()}><span className={"ck" + (!on ? " on" : "")}><Check size={14} strokeWidth={3} /></span>
          <span className="tx"><b>Solo questo dispositivo</b><small>I dati restano qui; il backup lo scarichi tu.</small></span></button>
        <button className="opt" disabled={!dbx.ready()} onClick={() => !on && act.syncOn()}><span className={"ck" + (on ? " on" : "")}><Check size={14} strokeWidth={3} /></span>
          <span className="tx"><b>Dropbox</b><small>{!dbx.ready() ? "Serve sestante aperto dal suo indirizzo https."
            : on ? "Collegato: " + status[1] + "."
            : (info && info.err ? "Non collegato: " + info.err + ". " : "") + "Un file nella cartella che Dropbox riserva a sestante. Il PIN protegge questo dispositivo, non il file su Dropbox."}</small></span><Cloud size={17} className="arr" /></button>
        {on && <button className="opt" onClick={() => act.syncNow(false)}><span className="ico"><SyncIcon stato={status[0]} /></span>
          <span className="tx"><b>Allinea adesso</b><small>Scarica, unisce senza doppioni, salva</small></span></button>}
      </div>
    </div>
  );
};

/* ========================= FOGLIO - IMPOSTAZIONI ======================== */
const SettingsSheet = ({ cfg, act, open, onHelp, onClose, secHdr, syncInfo, syncFocus }) => {
  useEffect(() => {
    if (!syncFocus) return;
    const el = document.getElementById("sincronizzazione"); if (el) el.scrollIntoView({ block: "center" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const fileRef = useRef(null);
  const bk = cfg.backup || DEFAULT_CFG.backup;
  const due = backupDue(bk);
  return (
    <Sheet onClose={onClose} title="Impostazioni" tall>
      <div className="bd">
        <div className="card" style={{ padding: "2px 14px" }}>
          <button className="opt" onClick={() => onHelp("riserva")}><span className="ico"><BookOpen size={17} /></span>
            <span className="tx"><b>Come funziona sestante</b><small>Quattro parole e un gesto, in due minuti</small></span><ChevronRight size={16} className="arr" /></button>
        </div>
        <div>
          <div className="t-s b" style={{ marginBottom: 6 }}>Preferenze</div>
          <div className="card" style={{ padding: "2px 14px" }}>
            <button className="opt" onClick={() => act.setPref("hints", cfg.hints === false)}>
              <span className="ico"><span style={{ fontWeight: 700, fontSize: 14 }}>i</span></span>
              <span className="tx"><b>Spiegazioni</b><small>Le icone i accanto a titoli e campi</small></span>
              <Toggle on={cfg.hints !== false} /></button>
            <div style={{ padding: "12px 0" }}>
              <div className="t-s b">Primo riempimento di nuovi Fondi e Stelle</div>
              <div className="t-xs faint" style={{ margin: "2px 0 8px" }}>La scelta proposta quando ne crei uno; si può cambiare ogni volta.</div>
              <Seg value={cfg.startMode || DEFAULT_CFG.startMode} onChange={(m) => act.setPref("startMode", m)}
                items={START_MODES.map((m) => [m, m === "skip" ? "Salta la prossima" : START_LABEL[m]])} />
              <div className="t-xs dim" style={{ marginTop: 6 }}>{START_HINT[cfg.startMode || DEFAULT_CFG.startMode]}</div>
            </div>
          </div>
        </div>
        <SecCard hdr={secHdr} act={act} open={open} />
        <SyncCard info={syncInfo} act={act} />
        <div>
          <div className="t-s b" style={{ marginBottom: 6 }}>I tuoi dati</div>
          {due && <div className="alert" style={{ margin: "0 0 8px" }}><AlertTriangle size={15} /><div>{bk.last ? `L'ultimo backup è del ${dayShort(bk.last)}.` : "Usi sestante da più di un mese senza un backup."} I dati vivono solo su questo dispositivo.</div></div>}
          <div className="card" style={{ padding: "2px 14px" }}>
            <button className="opt" onClick={act.backup}><span className="ico"><Download size={17} /></span>
              <span className="tx"><b>Scarica un backup</b><small>Sempre tutto: Piano, Fondi e Stelle, movimenti, conti e impostazioni.{bk.last ? ` Ultimo: ${dayShort(bk.last)}` : ""}</small></span></button>
            <button className="opt" onClick={() => fileRef.current.click()}><span className="ico"><Upload size={17} /></span>
              <span className="tx"><b>Importa un file</b><small>Un backup o un file convertito: scegli cosa entra, poi Sostituisci o Aggiungi</small></span></button>
            <input ref={fileRef} type="file" accept="application/json,.json" style={{ display: "none" }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) act.importJson(f); e.target.value = ""; }} />
            <div className="opt" style={{ alignItems: "flex-start" }}><span className="ico"><FileText size={17} /></span>
              <span className="tx"><b>Da un'altra app</b><small>Le istruzioni che spiegano a un'IA, Claude o un'altra, come trasformare l'export di un'altra app in un file per sestante. Allegale con l'export; per unire, anche un backup di sestante. Poi Importa un file.</small>
                <div style={{ marginTop: 10 }}><ConvertCmds /></div></span></div>
            <button className="opt" onClick={() => open({ type: "export" })}><span className="ico"><FileSpreadsheet size={17} /></span>
              <span className="tx"><b>Esporta i movimenti in CSV</b><small>Tutto, solo entrate o solo uscite; tutto il periodo o da un giorno a un altro</small></span><ChevronRight size={16} className="arr" /></button>
            <button className="opt" onClick={() => { if (window.confirm("Azzerare tutto? Scarica prima un backup: non si torna indietro.")) act.reset(); }}>
              <span className="ico" style={{ color: "var(--neg)" }}><RotateCcw size={17} /></span>
              <span className="tx"><b style={{ color: "var(--neg)" }}>Azzera tutto</b><small>Cancella movimenti, Fondi e Piano</small></span></button>
          </div>
        </div>
        <div className="t-xs faint" style={{ textAlign: "center", padding: "6px 0 0" }}>
          <ShieldCheck size={12} style={{ verticalAlign: -2 }} /> {PRIVACY_SHORT}<br />sestante {VERSION} ({BUILD}) - un'app nautargo</div>
      </div>
    </Sheet>
  );
};

/* ===================== FOGLIO - GUIDA =================================== */
/* Guida: per ogni argomento titolo e sintesi, poi paragrafetti brevi con
   la stessa ossatura (A cosa serve, Come funziona, Opzioni, Esempio,
   Attenzione) dove serve. */
const HELP = [
  { id: "riserva", t: "Riserva", s: "Il conto dove arrivano tutte le entrate.", parts: [
    ["A cosa serve", "Tiene i soldi non ancora assegnati. È quello che resta libero dopo aver riempito Fondi e Stelle."],
    ["Come funziona", "Ogni entrata arriva qui intera. Nel giorno di ricarica da qui partono le assegnazioni. Se una spesa supera il saldo del suo Fondo, la differenza la mette la Riserva."],
    ["Esempio", "Entrano 2.000,00, le assegnazioni sono 1.120,00: in Riserva restano 880,00 liberi."],
    ["L'occhio", "L'occhio accanto alla cifra oscura gli importi delle tre schermate, sul telefono e sulla plancia. Le schede che apri di proposito restano leggibili."],
    ["Attenzione", "Se scende verso lo zero, assegni più di quanto entra. Il Piano del mese lo segnala in ruggine."]] },
  { id: "fondo", t: "Fondo", s: "Una busta da cui escono le spese.", parts: [
    ["A cosa serve", "Dà un tetto a una voce di spesa: la spesa alimentare, la casa, lo svago."],
    ["Come funziona", "Ogni mese, nel giorno di ricarica, riceve la sua assegnazione dalla Riserva. Le spese registrate con il + escono da qui."],
    ["La barra", "Si riempie da sinistra verso destra, come dice la punta, con quello che hai speso dall'ultima ricarica rispetto a quello che il Fondo aveva: riparte a ogni ricarica, non il primo del mese, e vale anche per i Fondi a percentuale. Sotto il nome leggi \"speso 240,00 dalla ricarica\". Il Passato invece conta per mesi di calendario. Il tocco sull'icona apre una spesa da quel Fondo."],
    ["Opzioni", "Importo fisso al mese, oppure una % di ogni entrata. A fine mese: Accumula (l'avanzo si somma) oppure Riporta all'importo (rabbocca fino alla cifra). Riempi e Svuota dal suo dettaglio: Riempi può prendere dalla Riserva o da un'altra busta. Inizio, pause e mesi diversi dagli altri sono spiegati in Ricarica."],
    ["Chiudere o eliminare", "Dal dettaglio o dai tre puntini della sua riga nel Piano. Chiudi: il residuo torna in Riserva e lo storico resta con il suo nome. Elimina: sparisce del tutto; se ha movimenti scegli dove passarli, a un'altra busta o alla Riserva."],
    ["Primo riempimento", "Quando crei un Fondo scegli quanto passa subito: Intero, In proporzione (solo la parte di mese che manca alla ricarica) o Salta la prossima (intero adesso, e la ricarica salta se arriva entro 15 giorni). La scelta proposta si cambia nelle Impostazioni."],
    ["Esempio", "Spesa 300,00 al mese. Ne spendi 260,00: con Accumula il mese dopo hai 340,00, con Riporta all'importo torni a 300,00."]] },
  { id: "ricarica", t: "Ricarica", s: "Il giorno in cui la Riserva riempie i Fondi.", parts: [
    ["Che cos'è", "Una volta al mese, nel giorno che scegli nel Piano, la Riserva passa a ogni Fondo e a ogni Stella la sua assegnazione. Non è il giorno dello stipendio: le entrate arrivano in Riserva quando arrivano, la ricarica le distribuisce nel suo giorno. Se la Riserva non basta, tutti ricevono in proporzione."],
    ["Il ciclo", "Da una ricarica alla successiva è un ciclo. La barra di ogni Fondo e la scritta \"speso dalla ricarica\" contano le spese di questo ciclo, non quelle del mese di calendario."],
    ["Inizio", "Con la matita, nella scheda del Fondo o della Stella, \"Ricarica dal mese\" dice da quando comincia a ricevere. Prima di quel mese non riceve niente."],
    ["Pausa", "\"Pausa da\" e \"Pausa a\", sempre dalla matita, fermano la ricarica nei mesi scelti; senza il secondo mese resta ferma finché non la togli. Il pulsante Pausa della scheda la ferma subito, finché non tocchi Riattiva. In pausa il Fondo non riceve ricariche, quote in percentuale né destinazioni delle entrate; quello che ha resta suo e si può spendere. Accanto al nome compare il segno di pausa, con il mese in cui finisce."],
    ["Un mese diverso", "Per un solo mese: \"Un mese diverso\" nella scheda, oppure il tocco su una cella futura di Mese per mese. Puoi saltare quel mese o dare un importo diverso: è il totale che il Fondo riceve in quel mese."],
    ["In programma", "Nella scheda di ogni Fondo e di ogni Stella elenca inizio, pause e mesi diversi, attivi o futuri, ognuno con la X per toglierlo. Una voce passata sparisce da sola. Su schermo largo, in Mese per mese, le vedi tutte insieme."],
    ["Esempio", "Svago da 100,00 al mese: pausa da feb-27 ad apr-27, riparte a mag-27, e a lug-27 riceve 250,00 solo quel mese. Il Futuro e Mese per mese ne tengono conto."]] },
  { id: "stella", t: "Stella", s: "Un Fondo con un traguardo e una data.", parts: [
    ["A cosa serve", "Mettere da parte per qualcosa: un viaggio, un fondo emergenze, un acquisto."],
    ["Come funziona", "Riceve la sua assegnazione come un Fondo, ma accumula sempre. Il Futuro calcola il mese in cui arriva e se è in tempo, contando anche le entrate che le hai destinato."],
    ["Opzioni", "Al traguardo si ferma, oppure continua fino alla data. Un Fondo diventa Stella e torna Fondo dal suo dettaglio. Si chiude o si elimina come un Fondo. Inizio, pause e mesi diversi valgono come per i Fondi: vedi Ricarica."],
    ["La Cometa", "Fra le Stelle può esserci una Cometa: una Stella speciale per le spese che tornano. Ha il suo capitolo."],
    ["Esempio", "Viaggio da 1.500,00 entro un anno, con 100,00 al mese: arriva in 15 mesi, tre dopo la data. Con 125,00 arriva in tempo."]] },
  { id: "cometa", t: "Cometa", s: "Una sola Stella per le spese che tornano.", parts: [
    ["A cosa serve", "Raccoglie assicurazione, bollo, palestra, vacanze: spese che tornano ogni tanti mesi e che altrimenti arrivano tutte insieme. Sta fra le Stelle con l'etichetta Cometa, e ce n'è una sola."],
    ["Come si crea", "Dal + delle Stelle scegli Cometa \"Ricorrenze\". Poi aggiungi le voci dal + nella sua scheda."],
    ["Le voci", "Ogni voce ha nome, importo, prossima scadenza e ogni quanto si ripete: ogni 6 mesi, ogni anno, ogni 2 anni, oppure ogni quanti mesi vuoi. Alla scadenza scegli: Esce da sola (la spesa si registra quel giorno, dalla Cometa) oppure Spendo a mano (la registri tu dal +, scegliendo la Cometa, quando paghi davvero). Una voce si può fermare, riattivare o eliminare."],
    ["La quota", "Si calcola da sola: è la cifra costante più bassa che fa arrivare pronta ogni voce alla sua scadenza, contando quello che c'è già da parte. Si ricalcola a ogni ricarica. Accanto a ogni voce vedi la sua quota a regime: importo diviso periodo."],
    ["Nel Futuro", "Alla scadenza la previsione toglie l'importo dalla Cometa, così la Riserva prevista non sale in modo irreale. In Mese per mese le celle con una scadenza sono segnate; sulla plancia le scadenze sono segni sul grafico."],
    ["Esempio", "Assicurazione da 600,00 a giugno e bollo da 180,00 a gennaio, tutti e due ogni anno: a regime valgono 65,00 al mese. Se la prima scadenza è vicina la quota sale per arrivarci pronta, poi scende."]] },
  { id: "investimenti", t: "Investimenti", s: "Fondi fuori conto: soldi versati altrove.", parts: [
    ["A cosa serve", "Seguire quello che versi in un piano di accumulo, in un fondo pensione, in un conto deposito: soldi tuoi, ma non più sui conti che controlli con il Punto."],
    ["Come funziona", "Con la matita accendi Fuori conto su un Fondo, oppure creane uno dal + della sezione Investimenti. Si riempie come gli altri: con la ricarica mensile, oppure con Riempi dalla Riserva o da un altro Fondo per i versamenti in più. Ogni versamento resta un movimento con la sua nota. Il suo saldo è il versato."],
    ["Cosa cambia", "Non entra in \"in tutto\" né nel confronto del Punto, così le oscillazioni di mercato non creano scarti. Nel Presente sta nella sezione Investimenti, sotto le Stelle; in Mese per mese ha il suo blocco."],
    ["Valore di oggi", "Facoltativo: lo scrivi tu, quando vuoi, nella scheda. È solo informativo e mostra versato, valore e differenza."],
    ["Esempio", "Versato 5.000,00, vale 5.400,00: differenza +400,00. \"In tutto\" non cambia."]] },
  { id: "piano", t: "Piano", s: "Tutto quello che gira da solo.", parts: [
    ["A cosa serve", "Dire una volta cosa entra, dove va e cosa esce ogni mese, senza registrarlo a mano."],
    ["Come funziona", "Le entrate stimate si registrano da sole nel loro giorno, oppure le registri tu incasso per incasso: vedi Entrate. Le spese fisse escono da sole dal loro Fondo. Nel giorno di ricarica la Riserva riempie Fondi e Stelle."],
    ["Piano del mese", "Nel Presente è una scheda su una riga: quanto resta libero, e sotto in piccolo entrano, assegnati e il giorno della ricarica. Un tocco apre e chiude il dettaglio, con le tre cifre e la barra dell'assegnato sulle entrate; la freccia apre il Piano. Aperta o chiusa resta come la lasci, su questo dispositivo."],
    ["Opzioni", "Entrate stimate con cadenza (ogni mese, mesi scelti, a settimane), assegnazioni a Fondi, Stelle e Investimenti, spese fisse (anche ogni tanti mesi), giorno della ricarica."],
    ["Destinazione delle entrate", "Ogni entrata stimata può avere \"Quando arriva, va a\": una parte in % va subito a Fondi e Stelle, il resto resta in Riserva. Le quote % dei Fondi si calcolano su quello che resta. Un'entrata più grande del solito senza destinazione, come una tredicesima, all'arrivo apre \"Dove va?\"."],
    ["Fermare ed eliminare", "Ogni riga del Piano ha i tre puntini. Entrate stimate e spese fisse: Ferma (non si registra più, si riattiva quando vuoi) oppure Elimina (sparisce dal Piano); i movimenti già registrati restano. Fondi e Stelle: Chiudi oppure Elimina."],
    ["Se cambi a metà mese", "Le modifiche valgono da adesso: quello già registrato resta. Se una modifica farebbe succedere due volte la stessa cosa nello stesso mese, l'app chiede se partire dal mese prossimo. Ogni modifica lascia una riga nella Storia."],
    ["Esempio", "Sposti l'entrata dal giorno 1 al 15 dopo che è già arrivata: l'app propone di partire dal mese prossimo, così non entra due volte. La tredicesima con 40% al Fondo emergenze e 30% alle Vacanze: a dicembre non c'è più lo scalino in Riserva."]] },
  { id: "entrate", t: "Entrate", s: "Stimate nel Piano, effettive quando arrivano.", parts: [
    ["Due modi", "Ogni entrata stimata ha un modo, che scegli nella sua scheda. Si registra da sola: entra nel suo giorno all'importo stimato, adatta a uno stipendio fisso. La registro io: la stima resta una previsione e gli incassi veri li aggiungi tu, adatta a chi incassa in giorni variabili, come fatture o turni; in questo caso conviene dare ai Fondi una quota in percentuale."],
    ["Entrate del mese", "È un riquadro che compare nel Presente, sotto il Piano, solo quando serve. Un'entrata automatica appena arrivata resta lì 5 giorni con Correggi l'importo e Va bene così: non è una conferma obbligatoria, poi sparisce da sola. Un'entrata che registri tu mostra \"arrivati 400,00 di 1.500,00 stimati\", con la barra e Aggiungi incasso."],
    ["Correggere", "Il foglio mostra stimato e arrivato. La differenza va in Riserva, le destinazioni e le quote in percentuale si ricalcolano sull'importo vero. Con Aggiorna la stima il nuovo importo vale anche per i mesi dopo. Nel Passato resta scritto stimato e arrivato."],
    ["Incassi", "Aggiungi incasso dal riquadro, oppure dal + scegliendo Entrata e poi la voce. Ogni incasso entra in Riserva, segue la destinazione della voce, e i Fondi a percentuale prendono la loro quota."],
    ["Nel Piano e nel Futuro", "Per i mesi a venire vale la stima. Per il mese in corso conta il maggiore fra arrivato e stima."],
    ["Esempio", "Stipendio stimato 2.000,00, arrivano 2.080,00: correggi, e gli 80,00 in più restano in Riserva. Lezioni stimate 400,00 al mese: a metà mese leggi \"arrivati 160,00 di 400,00 stimati\"."]] },
  { id: "punto", t: "Il Punto", s: "Riallinea sestante ai tuoi conti reali.", parts: [
    ["A cosa serve", "Correggere la deriva: spese dimenticate, interessi, arrotondamenti."],
    ["Come funziona", "Scrivi quanto c'è davvero su ogni conto. La somma si confronta con Riserva più Fondi, e lo scarto va in Riserva con la data di oggi. I movimenti passati non cambiano. Gli Investimenti, che sono fuori conto, restano fuori dal confronto."],
    ["Esempio", "sestante dice 3.200,00, i conti dicono 3.150,00: la Riserva scende di 50,00."],
    ["Attenzione", "Uno al mese basta. Il pulsante si evidenzia dopo 30 giorni."]] },
  { id: "passato", t: "Passato", s: "Quello che è successo davvero.", parts: [
    ["A cosa serve", "Vedere entrate e uscite reali e correggere i movimenti."],
    ["Come funziona", "In alto, nella fascia blu, il periodo scelto con il saldo, le entrate, le uscite e l'istogramma: settimane, mesi o anni a colonne, dalla più recente. Periodo mostra un solo istogramma fra due date. Tocca una colonna per il dettaglio, una voce per i movimenti. Sotto, i movimenti per voce oppure in Elenco, in ordine di data."],
    ["La media", "La colonna ferma a sinistra è il tuo ritmo: la media dei soli periodi completi, escluso quello in corso, nella stessa unità del grafico. Ultime 4, 8, 13 o 26 settimane; ultimi 3, 6, 12 o 24 mesi; ultimi 1, 2, 3 o 5 anni. Senza almeno un anno completo vedi la proiezione annua, cioè la media mensile per 12, con la sua etichetta. Se i periodi completi sono meno di quelli chiesti, l'app lo dice."],
    ["Cerca", "Il campo Cerca trova per nota, per nome del Fondo o dell'entrata e per importo. Filtri: il periodo (quello scelto o tutto lo storico), il tipo (entrate, uscite, modifiche al Piano) e la voce. In testa ai risultati: quanti movimenti, entrate, uscite e saldo dei trovati."],
    ["L'istogramma", "La maniglia sotto il grafico lo porta a tre altezze; la scelta resta su questo dispositivo. La scala si adatta alle colonne che vedi mentre scorri, non a tutto lo storico."],
    ["Esportare", "L'icona in alto esporta in CSV: tutto, solo entrate o solo uscite, per tutto il periodo o da un giorno a un altro."],
    ["Attenzione", "Gli spostamenti tra buste non sono entrate né uscite, quindi qui non compaiono."]] },
  { id: "futuro", t: "Futuro", s: "Dove arrivi se non cambia niente.", parts: [
    ["A cosa serve", "Capire se il Piano regge e quando arrivano le Stelle."],
    ["Come funziona", "Parte dai saldi di oggi e somma, mese per mese, entrate stimate meno assegnazioni, tenendo conto di inizio, pause, mesi diversi e scadenze della Cometa. Il verdetto dice in una riga se la rotta è sostenibile; toccalo per i dettagli Stella per Stella."],
    ["La Riserva nel grafico", "È denaro libero. Se a fine orizzonte supera un mese di entrate, il verdetto dà un consiglio: sono soldi senza rotta, da assegnare a una Stella o a un Fondo."],
    ["Opzioni", "Riserva o In tutto, orizzonte di 6, 12 o 24 mesi. Il pulsante Mese per mese apre la tabella: ha il suo capitolo."]] },
  { id: "mese", t: "Mese per mese", s: "Passato, mese in corso e Piano in una sola tabella.", parts: [
    ["Come si legge", "La tabella scorre in orizzontale e si apre sul mese in corso. A sinistra i mesi passati con l'effettivo, al centro il mese in corso con effettivo su pianificato (230,00 di 250,00), a destra i mesi del Piano. I mesi sono scritti come nov-26. La prima colonna resta ferma; il tasto nell'angolo porta ai mesi prima, o riporta al mese in corso."],
    ["I blocchi", "Entrate, Ai Fondi, Alle Stelle e, se ne hai, Investimenti: ogni blocco si chiude e ha il totale in testa. In fondo Restano liberi, cioè entrate meno assegnazioni, e Riserva a fine mese."],
    ["Celle segnate", "Pausa, mese saltato, importo diverso solo quel mese, ricarica non ancora iniziata, traguardo raggiunto, scadenza di una ricorrenza. La legenda è in basso."],
    ["Cambiare un mese", "Tocca una cella futura di un Fondo, di una Stella o di un Investimento: puoi saltare quel mese, dargli un importo diverso o togliere l'eccezione."],
    ["Opzioni", "Piano per 6, 12 o 24 mesi ed esportazione in CSV. Su schermo largo la tabella prende tutta la larghezza e ha a fianco In programma di tutti i Fondi e la Storia."]] },
  { id: "storia", t: "Storia", s: "Il registro delle modifiche al Piano.", parts: [
    ["Come funziona", "Ogni modifica al Piano lascia una riga con la data: un Fondo creato o chiuso, un importo cambiato, un traguardo, una pausa, un mese diverso, un'entrata stimata cambiata, una ricorrenza, il giorno di ricarica, il valore di un investimento. Spese ed entrate non sono Storia: stanno nel Passato."],
    ["Dove si legge", "In fondo alla scheda di ogni Fondo, Stella o Cometa. Nel Cerca del Passato, con il tipo Modifiche al Piano. Su schermo largo anche a fianco di Mese per mese."],
    ["Attenzione", "Restano le ultime 300 righe. La Storia sta nel backup e si allinea fra i dispositivi con la sincronizzazione."]] },
  { id: "plancia", t: "Schermo largo", s: "La plancia: i tre tempi uno accanto all'altro.", parts: [
    ["Quando", "Da 1.100 px di larghezza, cioè su computer e tablet in orizzontale, sestante diventa una plancia. Sotto resta la disposizione del telefono, al centro dello schermo."],
    ["La fascia", "In alto gli interruttori Passato, Presente e Futuro, poi Mese per mese, sincronizzazione, impostazioni e + Movimento. Sotto, a sinistra Riserva, nei Fondi, in tutto e Fai il Punto; a destra il grafico."],
    ["Il grafico", "Uno solo, con il passato a sinistra di oggi e la previsione a destra. Linea piena per la Riserva passata, tratteggiata per quella prevista; barre per quanto entra ed esce ogni mese, piene nel passato e tenui nel futuro; righe tratteggiate con la media di 12 mesi; segni su traguardi e scadenze. Scegli Riserva o In tutto, e 6, 12 o 24 mesi. La freccia lo chiude: i numeri si mettono su una riga e i riquadri guadagnano altezza."],
    ["I riquadri", "Passato, Presente e Futuro affiancati; ognuno scorre per conto suo. Gli interruttori in alto li accendono e li spengono, e almeno uno resta acceso. Le maniglie fra i riquadri ne cambiano la larghezza: trascinale, oppure usa le frecce della tastiera; un doppio tocco li rimette alla pari."],
    ["Mese scelto", "Tocca un mese sul grafico: il Passato va su quel mese, il Presente dice Riserva e \"in tutto\" a fine mese, il Futuro apre la scheda di un mese a venire con pause, eccezioni e scadenze. Si toglie toccandolo di nuovo, dall'etichetta in alto o con Esc."],
    ["Fondo a fuoco", "Tocca un Fondo o una Stella: il grafico mostra saldo, ricariche e spese di quel Fondo, passate e previste, con pause ed eccezioni; il Passato elenca i suoi movimenti con la somma; il Presente apre la sua scheda. Si toglie dall'etichetta in alto, da \"Tutti i Fondi e le Stelle\" o con Esc."],
    ["Pannelli ed Esc", "Le schede si aprono come pannello a destra. Esc chiude un passo alla volta: prima il pannello, poi Mese per mese, poi il Fondo a fuoco, poi il mese scelto. Grafico chiuso, riquadri accesi e larghezze restano su questo dispositivo."]] },
  { id: "importare", t: "Importare", s: "Portare dati da un backup o da un'altra app.", parts: [
    ["A cosa serve", "Ripartire da un backup, passare a un altro telefono, aggiungere i dati di un'altra app."],
    ["Come funziona", "Scelto il file, l'app mostra cosa contiene con una spunta per voce, tutte spuntate: Movimenti, Piano, Fondi e Stelle, Conti del Punto, Impostazioni. Poi una copia automatica dei dati di adesso, l'anteprima e il Punto."],
    ["Opzioni", "Una scelta per tutto il file. Sostituisci: le voci spuntate prendono il posto delle tue. Aggiungi: entra solo quello che manca, niente di quello che hai cambia. La Riserva non ha una spunta: viene dai movimenti, e gli scarti del Punto del file non entrano."],
    ["Cosa viaggia", "Con Fondi e Stelle entrano anche la Cometa e gli Investimenti, con il valore di oggi. Con il Piano entrano entrate stimate (con il loro modo), spese fisse, voci della Cometa, assegnazioni e il calendario dei Fondi: inizio, pause, mesi diversi. La Storia del file entra solo con Sostituisci, quando Piano e Fondi sono spuntati tutti e due."],
    ["Da un'altra app", "Scarica o copia le istruzioni (Impostazioni, Da un'altra app) e dalle a un'IA, Claude o un'altra, con l'export dell'altra app. Per unire allega anche un backup di sestante, poi importa con Aggiungi e solo Movimenti."],
    ["Esempio", "Tutto spuntato e Sostituisci: il backup prende il posto di tutto. Solo Movimenti e Aggiungi: entrano i movimenti nuovi, il resto resta tuo."],
    ["Attenzione", "Ogni movimento ha un codice nascosto, presente nei backup e negli export: è quello che evita i doppioni."]] },
  { id: "dati", t: "I tuoi dati", s: "Su questo dispositivo, e nel tuo Dropbox se lo colleghi.", parts: [
    ["Come funziona", "Nessun server, nessun account, nessuna connessione bancaria. Il backup è totale: Piano, Fondi e Stelle, movimenti, conti del Punto e impostazioni."],
    ["Sicurezza", "Dalle Impostazioni: PIN di 6 cifre o password, e se il telefono lo permette impronta o volto. I dati sul telefono vengono cifrati. Ogni modifica chiede prima il PIN di adesso. Se lo dimentichi i dati non si recuperano: tieni un backup, che non è cifrato."],
    ["Sincronizzazione", "Facoltativa. Collega Dropbox dalle Impostazioni su ogni dispositivo, oppure scegli Riprendi da Dropbox nella prima schermata. sestante si allinea da solo all'apertura, dopo ogni modifica e quando torna la rete: vale la modifica più recente, senza doppioni. Le due frecce in alto dicono lo stato: spunta se è allineato, anello se qualcosa aspetta, trattino senza rete, punto esclamativo se qualcosa non va, più se Dropbox non è collegato. Un tocco allinea subito. Azzera scollega questo dispositivo e non tocca il file su Dropbox, che non è cifrato da sestante."],
    ["Dati di prova", "Dalla prima schermata puoi provare sestante con un profilo già avviato. La fascia in alto ricorda che sono dati di prova: Esci azzera tutto."],
    ["Attenzione", "Il backup è responsabilità tua: scaricalo dalle Impostazioni ogni tanto. L'app lo ricorda dopo 90 giorni."]] },
];
const HelpSheet = ({ focus, onClose }) => {
  const refs = useRef({});
  useEffect(() => { const el = refs.current[focus]; if (el && el.scrollIntoView) el.scrollIntoView({ block: "start" }); }, [focus]);
  return (
    <Sheet onClose={onClose} title="Come funziona" tall>
      <div className="rail" style={{ paddingTop: 4 }}>
        {HELP.map((h) => <button key={h.id} className="chip" onClick={() => refs.current[h.id]?.scrollIntoView?.({ block: "start", behavior: "smooth" })}>{h.t}</button>)}
      </div>
      <div className="bd">
        {HELP.map((h) => (
          <div key={h.id} ref={(el) => { refs.current[h.id] = el; }} className="card gch">
            <div className="t-h">{h.t}</div><div className="t-s dim" style={{ marginTop: 3 }}>{h.s}</div>
            {h.parts.map(([k, p]) => <div key={k} className="gp"><b>{k}</b><p>{p}</p></div>)}
          </div>
        ))}
      </div>
    </Sheet>
  );
};
/* Importare un file in quattro passi: cosa entra (spunte e una scelta
   unica, Sostituisci o Aggiungi), copia di sicurezza, anteprima, Punto. */
const nOf = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const IMPORT_ROWS = [
  ["txs", "Movimenti", (i) => `${nOf(i.movimenti - i.punti, "movimento", "movimenti")}${i.dal ? `, dal ${dayShort(i.dal)} al ${dayShort(i.al)}` : ""}`],
  ["plan", "Piano", (i) => `${nOf(i.entrate, "entrata stimata", "entrate stimate")}, ${nOf(i.fisse, "spesa fissa", "spese fisse")}${i.ricorrenze ? `, ${nOf(i.ricorrenze, "ricorrenza", "ricorrenze")}` : ""}, assegnazioni con inizio e pause, giorno di ricarica`],
  ["funds", "Fondi e Stelle", (i) => `${nOf(i.fondi, "Fondo", "Fondi")}, ${nOf(i.stelle, "Stella", "Stelle")}${i.investimenti ? `, ${nOf(i.investimenti, "Investimento", "Investimenti")}` : ""}`],
  ["accounts", "Conti del Punto", (i) => nOf(i.conti, "conto", "conti")],
  ["prefs", "Impostazioni", () => "occhio, spiegazioni, primo riempimento"],
];
const Was = ({ v }) => <span className="num t-s">{v[0] === v[1] ? v[1] : `${v[0]} → ${v[1]}`}</span>;
const ImportSheet = ({ data, info, app, act, onPoint, onClose }) => {
  const avail = importAvail(info);
  const [sel, setSel] = useState(avail);
  const [mode, setMode] = useState("add");
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(null);
  const rep = mode === "replace";
  const eff = { ...sel, prefs: sel.prefs && rep };
  const any = IMPORT_KEYS.some((k) => avail[k] && eff[k]);
  const plan = useMemo(() => (step < 3 ? importPlan(app, data, eff, mode) : null),
    [app.cfg, app.txs, app.lastRefill, data, sel, mode, step]); // eslint-disable-line react-hooks/exhaustive-deps
  const S = plan && plan.sum;
  const steps = ["Cosa entra", "Copia", "Anteprima", "Punto"];
  return (
    <Sheet onClose={onClose} title="Importa un file" tall>
      <div className="bd">
        <div className="ob-steps">{steps.map((t, i) => <span key={t} className={i <= step ? "on" : ""}>{i + 1}. {t}</span>)}</div>
        {step === 0 && <>
          <div className="field"><label className="row" style={{ gap: 6 }}>Una scelta per tutto il file
            <Hint to="importare">Sostituisci: le voci spuntate prendono il posto delle tue. Aggiungi: entra solo quello che manca.</Hint></label>
            <Seg value={mode} onChange={setMode} items={[["replace", "Sostituisci"], ["add", "Aggiungi"]]} />
            <div className="t-xs dim">{rep ? "Le voci spuntate del file prendono il posto delle tue." : "Entra solo quello che manca: niente di quello che hai cambia."}</div>
          </div>
          <div>
            <div className="t-s b" style={{ marginBottom: 6 }}>Cosa entra dal file</div>
            <div className="card" style={{ padding: "2px 14px" }}>
              {IMPORT_ROWS.map(([k, label, det]) => {
                const off = !avail[k] || (k === "prefs" && !rep);
                const on = !off && sel[k];
                return (
                  <button key={k} className="opt" disabled={off} aria-pressed={on} onClick={() => setSel((x) => ({ ...x, [k]: !x[k] }))}>
                    <span className={"ck" + (on ? " on" : "")}><Check size={14} strokeWidth={3} /></span>
                    <span className="tx"><b>{label}</b><small>{!avail[k] ? "non c'è nel file" : k === "prefs" && !rep ? "con Aggiungi restano le tue" : det(info)}</small></span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="t-xs faint">La Riserva non si importa: viene dai movimenti. {info.punti === 1 ? "Lo scarto del Punto del file non entra: " : info.punti > 1 ? `I ${info.punti} scarti del Punto del file non entrano: ` : ""}alla fine fai il Punto con i saldi di oggi.</div>
        </>}
        {step === 1 && <>
          <div className="sub">Prima di toccare qualcosa l'app scarica una copia dei tuoi dati di adesso. Se l'importazione non ti convince, la reimporti con Sostituisci e tutto spuntato.</div>
          <div className="alert" style={{ margin: 0, background: "var(--act-weak)" }}><Download size={15} style={{ color: "var(--act)" }} /><div>Conserva il file <b>sestante-prima-di-importare</b>: è la tua rete di sicurezza.</div></div>
        </>}
        {step === 2 && S && <>
          <div className="card">
            {eff.txs && <>
              <div className="kv"><span className="k">Movimenti nuovi</span><span className="num b">{S.add}</span></div>
              {S.replaced > 0 && <div className="kv"><span className="k">Movimenti di adesso<small>sostituiti da quelli del file</small></span><span className="num">{S.replaced}</span></div>}
              {S.dup > 0 && <div className="kv"><span className="k">Già presenti, saltati<small>stesso codice o stesso giorno, importo e voce</small></span><span className="num">{S.dup}</span></div>}
              {S.skipped > 0 && <div className="kv"><span className="k">Scarti del Punto del file<small>non entrano: il Punto si rifà alla fine</small></span><span className="num">{S.skipped}</span></div>}
              <div className="kv"><span className="k">Periodo</span><span className="num t-s">{S.dal ? `${dayShort(S.dal)} - ${dayShort(S.al)}` : DASH}</span></div>
            </>}
            <div className="kv"><span className="k">Fondi e Stelle attivi</span><Was v={S.funds} /></div>
            {S.created.length > 0 && <div className="kv"><span className="k">Nuovi<small>{eff.plan ? "con l'assegnazione del file" : "senza assegnazione: il Piano resta il tuo"}</small></span><span className="t-s" style={{ textAlign: "right" }}>{S.created.join(", ")}</span></div>}
            {S.closed.length > 0 && <div className="kv"><span className="k">Chiusi<small>non sono nel file; lo storico resta</small></span><span className="t-s" style={{ textAlign: "right" }}>{S.closed.join(", ")}</span></div>}
            {eff.plan && <>
              <div className="kv"><span className="k">Entrate stimate</span><Was v={S.incomes} /></div>
              <div className="kv"><span className="k">Spese fisse</span><Was v={S.fixed} /></div>
              {rep && <div className="kv"><span className="k">Giorno della ricarica</span><Was v={S.day.map((d) => (d === 0 ? "ultimo" : d))} /></div>}
            </>}
            {eff.accounts && <div className="kv"><span className="k">Conti del Punto</span><Was v={S.accounts} /></div>}
            {eff.prefs && <div className="kv"><span className="k">Impostazioni</span><span className="t-s">dal file</span></div>}
          </div>
          <div className="sub">{rep ? "Le voci spuntate prendono il posto delle tue; il resto non cambia." : "Niente di quello che hai cambia: entra solo quello che manca."} Le cose che girano da sole recuperano fino a oggi.</div>
        </>}
        {step === 3 && done && <div className="sub">Fatto: {nOf(done.add, "movimento nuovo", "movimenti nuovi")}. I saldi adesso contano anche il passato del file: fai il Punto per riallinearli ai tuoi conti di oggi. Lo scarto va in Riserva con la data di oggi e non tocca i movimenti importati.</div>}
      </div>
      <div className="ft">
        {step === 0 && <><button className="btn ghost sm" onClick={onClose}>Annulla</button>
          <button className="btn" disabled={!any} onClick={() => setStep(1)}>Avanti <ChevronRight size={16} /></button></>}
        {step === 1 && <><button className="btn ghost sm" onClick={() => setStep(0)}><ChevronLeft size={16} /> Indietro</button>
          <button className="btn" onClick={() => { act.safetyCopy(); setStep(2); }}><Download size={16} /> Scarica la copia e continua</button></>}
        {step === 2 && <><button className="btn ghost sm" onClick={onClose}>Annulla</button>
          <button className="btn" onClick={() => { act.doImport(plan); setDone({ add: S.add, point: plan.point, from: plan.pointFrom }); setStep(3); }}><Check size={16} /> {rep ? "Sostituisci" : "Aggiungi"}</button></>}
        {step === 3 && <><button className="btn ghost sm" style={{ whiteSpace: "nowrap" }} onClick={onClose}>Più tardi</button>
          <button className="btn" onClick={() => onPoint(done.point, done.from === "file" ? "Sul primo conto è già scritto il totale del file: correggilo con quello che vedi oggi." : "Sul primo conto è già scritto il totale di prima dell'importazione: correggilo con quello che vedi oggi.")}><Scale size={16} /> Fai il Punto</button></>}
      </div>
    </Sheet>
  );
};

/* ========================== AVVIO GUIDATO ===============================
   Tre passi: il Punto, le entrate stimate, dove vanno. Al terzo passo i
   suggerimenti restano visibili finche' ce ne sono, e quelli toccati
   compaiono nella loro sezione, Fondi o Stelle. Niente si sposta dalla
   Riserva: Fondi e Stelle si riempiono al primo giorno di ricarica. */
const SuggestChips = ({ list, taken, onPick }) => {
  const left = list.filter((x) => !taken.includes(x.name));
  if (!left.length) return null;
  return (
    <div className="sugg">
      {left.map((x) => (
        <button key={x.name} className="chip" onClick={() => onPick(x)}>
          <span style={{ color: ICONS[x.icon].color, display: "grid" }}><IcoOf k={x.icon} size={14} /></span>
          {x.name}<span className="pl"><Plus size={14} /></span>
        </button>
      ))}
    </div>
  );
};
const ObFundRows = ({ list, onPatch, onRemove }) => (
  <div className="card" style={{ padding: "2px 14px" }}>
    {list.map((f) => (
      <div key={f.id} className="inline">
        <div className="ico" style={{ background: f.color }}><IcoOf k={f.icon} size={15} /></div>
        <div className="nm"><TextField value={f.name} className="inp sm" onCommit={(v) => onPatch(f.id, { name: v })} />
          <small>{f.star ? `${eurK(f.star.target)} entro ${ymTag(ymOf(f.star.date))} - al mese` : "al mese"}</small></div>
        <div className="amt" style={{ width: 92 }}><AmountField live value={f.value} onCommit={(v) => onPatch(f.id, { value: v })} /></div>
        <button className="icobtn" style={{ width: 28, height: 28 }} aria-label="Togli" onClick={() => onRemove(f.id)}><X size={15} /></button>
      </div>
    ))}
  </div>
);
const Onboarding = ({ cfg0, refillLabel, onDone, onSkip, onBack, startMode }) => {
  const [step, setStep] = useState(0);
  const [rows, setRows] = useState((cfg0?.accounts || DEFAULT_CFG.accounts).map((a) => ({ ...a, v: 0 })));
  const [incs, setIncs] = useState(cfg0?.incomes?.length ? [] : [{ id: nid(), name: "Entrate mensili", icon: "salary", amount: 0, day: 1 }]);
  const [funds, setFunds] = useState([]);
  const [mode, setMode] = useState(startMode || DEFAULT_CFG.startMode);
  const total = sumRows(rows);
  const incTot = r2(incs.reduce((s, r) => s + (r.amount || 0), 0));
  const assigned = r2(funds.reduce((s, f) => s + (f.value || 0), 0));
  const pick = (x, star) => setFunds([...funds, { id: nid(), name: x.name, icon: x.icon, color: ICONS[x.icon].color, value: x.value,
    star: star ? { target: x.target, date: isoAt(x.months, 28), after: "stop", start: null } : null }]);
  const patchF = (id, p) => setFunds(funds.map((f) => (f.id === id ? { ...f, ...p } : f)));
  const dropF = (id) => setFunds(funds.filter((x) => x.id !== id));
  const plainF = funds.filter((f) => !f.star), starF = funds.filter((f) => f.star);
  const taken = funds.map((f) => f.name);
  const finish = () => onDone({ accounts: rows.filter((r) => r.name.trim()).map(({ id, name }) => ({ id, name: name.trim() })), total,
    incomes: incs.filter((r) => r.name.trim() && r.amount > 0), funds, mode });
  const titles = ["Fai il Punto", "Entrate stimate", "Dove va"];
  const subs = ["I conti che usi e quanto c'è adesso. La somma diventa la Riserva: da qui si parte.",
    "Quanto pensi che entri in un mese, e in che giorno arriva. Una stima basta: da adesso si registra da sola ogni mese. Se una volta arriva un importo diverso, lo correggi dalla schermata Passato.",
    `Le buste da cui escono le spese, e le Stelle da raggiungere. Tocca un suggerimento per aggiungerlo, poi aggiusta nome e importo. Con Comincia si riempiono subito dalla Riserva; la prossima ricarica è ${refillLabel}.`];
  return (
    <div className="ob">
      <div className="steps">{[0, 1, 2].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
      <div className="bd">
        <div className="t-xs faint">{step + 1} di 3</div>
        <h1>{titles[step]}</h1>
        <div className="sub">{subs[step]}</div>
        {step === 0 && <>
          <AccountRows rows={rows} setRows={setRows} />
          <div className="card row"><Anchor size={16} style={{ color: "var(--act)" }} /><span className="grow t-s dim">Riserva di partenza</span><span className="num b">{eur(total)}</span></div>
        </>}
        {step === 1 && <>
          <div className="card" style={{ padding: "2px 14px" }}>
            {incs.map((r, i) => (
              <div key={r.id} className="inline" style={{ flexWrap: "wrap", rowGap: 8 }}>
                <div className="ico" style={{ background: ICONS[r.icon].color }}><IcoOf k={r.icon} size={15} /></div>
                <div className="nm"><TextField value={r.name} className="inp sm" placeholder="Nome dell'entrata" onCommit={(v) => setIncs(incs.map((x, j) => (j === i ? { ...x, name: v } : x)))} /></div>
                <button className="icobtn" style={{ width: 30, height: 30 }} aria-label="Togli" onClick={() => setIncs(incs.filter((_, j) => j !== i))}><X size={15} /></button>
                <div className="row" style={{ width: "100%", paddingLeft: 42 }}>
                  <div className="amt" style={{ width: 130 }}><AmountField live value={r.amount} onCommit={(v) => setIncs(incs.map((x, j) => (j === i ? { ...x, amount: v } : x)))} /></div>
                  <span className="t-xs dim">al mese, il giorno</span>
                  <input className="inp sm num" style={{ width: 58 }} inputMode="numeric" value={r.day} onChange={(e) => setIncs(incs.map((x, j) => (j === i ? { ...x, day: clamp(+e.target.value.replace(/\D/g, "") || 1, 1, 28) } : x)))} />
                </div>
              </div>
            ))}
            <button className="btn ghost sm" style={{ margin: "10px 0" }} onClick={() => setIncs([...incs, { id: nid(), name: "", icon: INC_ICONS[incs.length % INC_ICONS.length], amount: 0, day: 1 }])}><Plus size={15} /> Altra entrata</button>
          </div>
          <div className="t-xs faint">Entrate che arrivano solo in alcuni mesi, come premi o tredicesime, si aggiungono dopo nel Piano.</div>
        </>}
        {step === 2 && <>
          <div className="obsec"><b>Fondi</b><span className="faint">{plainF.length ? `${plainF.length} - ${eur(r2(plainF.reduce((s, f) => s + (f.value || 0), 0)))} al mese` : "nessuno ancora"}</span></div>
          {plainF.length > 0 && <ObFundRows list={plainF} onPatch={patchF} onRemove={dropF} />}
          <SuggestChips list={SUGGEST} taken={taken} onPick={(x) => pick(x, false)} />
          <div className="obsec" style={{ marginTop: 8 }}><b>Stelle</b><span className="faint">{starF.length ? `${starF.length} - ${eur(r2(starF.reduce((s, f) => s + (f.value || 0), 0)))} al mese` : "nessuna ancora"}</span></div>
          {starF.length > 0 && <ObFundRows list={starF} onPatch={patchF} onRemove={dropF} />}
          <SuggestChips list={SUGGEST_STARS} taken={taken} onPick={(x) => pick(x, true)} />
          {funds.length > 0 && <div className="card" style={{ marginTop: 8 }}>
            <StartChoice mode={mode} setMode={setMode} title="Riempimento con Comincia"
              plan={startPlan(cfg0 || DEFAULT_CFG, funds.map((f) => ({ id: f.id, value: f.value, star: f.star })), mode, total, todayISO())} />
          </div>}
          <div className="card" style={{ borderLeft: `3px solid ${incTot - assigned < 0 ? "var(--neg)" : "var(--pos)"}`, marginTop: 8 }}>
            <div className="kv"><span className="k">Entrate stimate</span><span className="num">{eur(incTot)}</span></div>
            <div className="kv"><span className="k">Assegnati ogni mese</span><span className="num">{eur(assigned)}</span></div>
            <div className="kv"><span className="k b">Restano in Riserva</span><span className={"num b " + (incTot - assigned < 0 ? "neg" : "pos")}>{eur(r2(incTot - assigned))}</span></div>
          </div>
        </>}
      </div>
      <div className="ft">
        {step > 0 ? <button className="btn ghost sm" onClick={() => setStep(step - 1)}><ChevronLeft size={16} /> Indietro</button>
          : onSkip ? <button className="btn ghost sm" onClick={onSkip}>Salta</button>
          : onBack && <button className="btn ghost sm" onClick={onBack}><ChevronLeft size={16} /> Indietro</button>}
        <button className="btn" onClick={() => (step < 2 ? setStep(step + 1) : finish())}>{step < 2 ? <>Avanti <ChevronRight size={16} /></> : <><Check size={16} /> Comincia</>}</button>
      </div>
    </div>
  );
};

/* ========================= DATI DI PROVA ================================
   Un profilo completo per provare l'app: 2.000,00 al mese il 27 e la
   tredicesima a dicembre (il 70% va alle Stelle), sei Fondi, tre Stelle,
   spese fisse e 14 mesi di storico. Si genera al momento, sempre aggiornato
   a oggi, sempre uguale: le cose che girano da sole le registra il motore,
   le spese di tutti i giorni nascono da un caso fisso. */
function demoState() {
  const today = todayISO(), start = isoAt(-14, 20), d0 = start.slice(0, 8);
  const rnd = seeded(20261022);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const amt = (lo, hi) => r2(lo + rnd() * (hi - lo));
  const vac = `${+today.slice(5, 7) >= 7 ? +today.slice(0, 4) + 1 : +today.slice(0, 4)}-07-28`;
  const fund = (id, name, icon, value, star) => ({ id, name, icon, color: ICONS[icon].color, rule: { kind: "calendar", value }, cap: "accumulate", state: "active", star: star || null, createdAt: start });
  const funds = [
    fund("f-spesa", "Spesa alimentare", "basket", 300), fund("f-casa", "Casa", "home", 650), fund("f-utenze", "Utenze", "bolt", 110),
    fund("f-trasporti", "Trasporti", "bus", 70), fund("f-svago", "Svago e uscite", "music", 100), fund("f-salute", "Salute", "heart", 40),
    fund("s-emergenze", "Fondo emergenze", "umbrella", 150, { target: 5000, date: isoAt(24, 28), after: "stop", start: null }),
    fund("s-vacanze", "Vacanze d'estate", "plane", 80, { target: 2000, date: vac, after: "stop", start: null }),
    fund("s-auto", "Auto nuova", "car", 200, { target: 8000, date: isoAt(36, 28), after: "stop", start: null }),
    /* la Cometa delle ricorrenze e un investimento fuori conto */
    { ...cometFund({ id: "c-ricorrenze" }), createdAt: start },
    { ...fund("v-accumulo", "Piano di accumulo", "gain", 100), out: true },
  ];
  /* prima scadenza di una ricorrenza: il primo mese "mm" dopo l'inizio dello storico */
  const due = (mm, dd) => { const y = +start.slice(0, 4), d = `${y}-${mm}-${dd}`; return d > start ? d : `${y + 1}-${mm}-${dd}`; };
  const dueNext = (mm, dd) => { const y = +today.slice(0, 4), d = `${y}-${mm}-${dd}`; return d > today ? d : `${y + 1}-${mm}-${dd}`; };
  const rule = (o) => ({ unit: "month", every: 1, months: null, active: true, lastApplied: start, ...o });
  const incomes = [
    rule({ id: "i-stipendio", name: "Stipendio", icon: "salary", color: ICONS.salary.color, amount: 2000, start: d0 + "27", startYm: null, endYm: null }),
    rule({ id: "i-tredicesima", name: "Tredicesima", icon: "gift", color: ICONS.gift.color, amount: 2000, months: [12], start: d0 + "15", startYm: null, endYm: null,
      dest: [{ fundId: "s-emergenze", pct: 40 }, { fundId: "s-vacanze", pct: 30 }] }),
    /* incassi in giorni variabili: la stima resta una previsione, gli incassi si aggiungono a mano */
    rule({ id: "i-lezioni", name: "Lezioni private", icon: "study", color: ICONS.study.color, amount: 400, auto: false, start: d0 + "10", startYm: null, endYm: null }),
  ];
  const fixed = [
    rule({ id: "x-affitto", name: "Affitto", amount: 600, fundId: "f-casa", start: d0 + "01", until: null }),
    rule({ id: "x-bus", name: "Abbonamento bus", amount: 35, fundId: "f-trasporti", start: d0 + "02", until: null }),
    rule({ id: "x-netflix", name: "Netflix", amount: 12.99, fundId: "f-svago", start: d0 + "08", until: null }),
    rule({ id: "x-telefono", name: "Telefono", amount: 9.99, fundId: "f-utenze", start: d0 + "18", until: null }),
    /* le voci della Cometa: spese che tornano ogni anno o ogni due */
    rule({ id: "x-moto", name: "Assicurazione moto", amount: 600, fundId: "c-ricorrenze", every: 12, start: due("06", "15"), until: null, auto: true }),
    rule({ id: "x-palestra", name: "Palestra", amount: 420, fundId: "c-ricorrenze", every: 12, start: due("09", "05"), until: null, auto: true }),
    rule({ id: "x-bollo", name: "Bollo auto", amount: 180, fundId: "c-ricorrenze", every: 12, start: due("01", "20"), until: null, auto: true }),
    rule({ id: "x-revisione", name: "Revisione auto", amount: 80, fundId: "c-ricorrenze", every: 24, start: dueNext("03", "12"), until: null, auto: false, lastApplied: today }),
  ];
  const cfg = { ...DEFAULT_CFG, onboarded: true, demo: true, funds, incomes, fixed,
    accounts: [{ id: "a1", name: "Conto corrente" }, { id: "a2", name: "Carta prepagata" }], backup: { last: null, since: today } };
  /* entrate e spese fisse dall'inizio a oggi; le ricariche si rifanno piu' sotto, giorno per giorno */
  const a = applyAutomatic([{ id: "demo-avvio", kind: "adj", amount: 1500, date: start, seq: 0 }], cfg, today);
  /* le spese di tutti i giorni, mese per mese */
  const SPESE = [
    ["f-spesa", 7, 18, 62, ["Esselunga", "Coop", "Mercato", "Lidl", "Panificio", "Macelleria"]],
    ["f-utenze", 2, 34, 62, ["Luce", "Gas"]],
    ["f-trasporti", 1, 15, 35, ["Benzina", "Treno", "Taxi"]],
    ["f-svago", 3, 12, 40, ["Pizza", "Cinema", "Aperitivo", "Libro", "Concerto", "Cena fuori"]],
    ["f-salute", 1, 6, 28, ["Farmacia", "Visita", "Ottico"]],
    ["f-casa", 1, 12, 45, ["Ferramenta", "Pulizie", "Casalinghi"]],
  ];
  const out = []; let n = 0;
  for (let m = -14; m <= 0; m++) {
    const ym = isoAt(m, 1).slice(0, 7), dim = daysInMonth(+ym.slice(0, 4), +ym.slice(5, 7) - 1);
    SPESE.forEach(([fundId, k, lo, hi, notes]) => {
      const times = Math.max(1, k + Math.round((rnd() - .5) * 2));
      for (let i = 0; i < times; i++) {
        const date = `${ym}-${p2(1 + Math.floor(rnd() * dim))}`;
        if (date <= start || date > today) continue;
        out.push({ id: `demo-${++n}`, kind: "out", amount: amt(lo, hi), date, fundId, note: pick(notes), seq: 100 });
      }
    });
    if (ym.slice(5, 7) === "08" && `${ym}-12` > start && `${ym}-12` <= today) out.push({ id: `demo-${++n}`, kind: "out", amount: 640, date: `${ym}-12`, fundId: "s-vacanze", note: "Viaggio in Puglia", seq: 100 });
  }
  /* gli incassi delle lezioni: uno o due al mese, e questo mese solo una parte */
  const ymNow = today.slice(0, 7), dayNow = +today.slice(8, 10);
  for (let m = -14; m < 0; m++) {
    const ym = isoAt(m, 1).slice(0, 7);
    [[9, 150 + 10 * Math.round(rnd() * 8)], [22, 130 + 10 * Math.round(rnd() * 10)]].forEach(([dd, v], i) => {
      const date = `${ym}-${p2(dd)}`;
      if (date > start && (i === 0 || rnd() > .25)) out.push({ id: `demo-${++n}`, kind: "in", amount: v, date, incomeId: "i-lezioni", note: "Lezioni private", seq: 1 });
    });
  }
  out.push({ id: `demo-${++n}`, kind: "in", amount: 160, date: `${ymNow}-${p2(Math.min(dayNow, 9))}`, incomeId: "i-lezioni", note: "Lezioni private", seq: 1 });
  const pointDay = addDays(today, -18) > start ? addDays(today, -18) : today;
  const point = { id: "demo-punto", kind: "adj", amount: -14.6, date: pointDay, seq: 0 };
  /* le ricariche, una per mese, ognuna sui saldi di quel giorno (come se l'app fosse stata aperta ogni mese):
     stessi codici che darebbe applyRefills, cosi' alla riapertura non c'e' niente da recuperare */
  const txs = [...a.txs, ...out, point];
  refillDates(cfg, start, today).forEach((d) => {
    const before = txs.filter((t) => t.date < d || (t.date === d && (t.seq || 0) < 10)), E0 = runEngine(before, cfg);
    const needs = refillNeeds(cfg, E0.bal, d, monthGot(before, ymOf(d)));
    const tot = r2(needs.reduce((s, x) => s + x.need, 0)), avail = Math.max(E0.res, 0), k = tot <= avail ? 1 : avail > 0 ? avail / tot : 0;
    needs.forEach((x, i) => { const v = r2(x.need * k); if (v > 0.005) txs.push({ id: `rf-${x.id}-${d}`, kind: "mov", dir: "fill", fundId: x.id, amount: v, date: d, seq: 10 + i, tag: "refill" }); });
  });
  /* le modifiche al Piano degli ultimi mesi, scritte nella Storia con le parole dell'app:
     il valore dell'investimento, una pausa e un importo diverso nei mesi a venire */
  const fin = { ...cfg, incomes: a.incomes, fixed: a.fixed };
  let c = { ...fin, fixed: fin.fixed.filter((r) => r.id !== "x-revisione"),
    funds: fin.funds.map((f) => (f.id === "s-emergenze" ? { ...f, star: { ...f.star, target: 4000 } } : f)) };
  const paid = r2(txs.reduce((s, t) => s + (t.kind === "mov" && t.fundId === "v-accumulo" ? (t.dir === "fill" ? t.amount : -t.amount) : 0), 0));
  const log = [logLine("note", null, `Avvio: ${funds.length} fra Fondi e Stelle, ${incomes.length} entrate stimate`, start + "T09:00:00.000Z")];
  const step = (days, fn) => {
    const day = addDays(today, -days) > start ? addDays(today, -days) : today, next = fn(c);
    logDiff(c, next).forEach((l, i) => log.push({ ...l, id: `demo-log-${log.length}`, at: `${day}T${p2(9 + (i % 9))}:30:00.000Z` }));
    c = next;
  };
  const upd = (id, fn) => (x) => ({ ...x, funds: x.funds.map((f) => (f.id === id ? fn(f) : f)) });
  step(200, upd("s-emergenze", (f) => ({ ...f, star: { ...f.star, target: 5000 } })));
  step(120, upd("v-accumulo", (f) => ({ ...f, worth: { v: r2(Math.max(0, paid - 400) * 1.03), at: addDays(today, -120) } })));
  step(75, (x) => ({ ...x, fixed: fin.fixed }));
  step(12, upd("v-accumulo", (f) => ({ ...f, worth: { v: r2(paid * 1.065), at: addDays(today, -12) } })));
  step(6, upd("f-svago", (f) => ({ ...f, plan: planAddPause(f, ymAt(2), ymAt(4)) })));
  step(6, upd("f-svago", (f) => ({ ...f, plan: planSetOver(f, ymAt(7), 250) })));
  return { cfg: { ...c, log }, txs, lastPoint: pointDay, lastRefill: a.lastRefill };
}

/* ====================== COME VUOI COMINCIARE ============================
   Al primo avvio: avvio guidato oppure importa un file. Importa apre un
   secondo bivio, backup di sestante o file da un'altra app, e ogni strada
   dice prima cosa succedera'. */
const StartScreen = ({ onGuided, onFile, onDemo, onDropbox, syncRun }) => {
  const [view, setView] = useState("choose");
  const fileRef = useRef(null);
  const pick = () => fileRef.current && fileRef.current.click();
  const after = "Dopo l'importazione fai il Punto: i movimenti del file restano come storico, il Punto fissa quanto hai oggi e non li tocca.";
  return (
    <div className="ob">
      <div className="bd">
        {view === "choose" && <>
          <div className="t-xs faint">Benvenuto</div>
          <h1>Come vuoi cominciare?</h1>
          <button className="card startopt" onClick={onGuided}>
            <span className="ico"><Compass size={20} /></span>
            <span><b>Avvio guidato</b><small>Tre passi: il Punto dei tuoi conti, le entrate stimate, Fondi e Stelle. Due minuti.</small></span>
            <ChevronRight size={18} className="faint" /></button>
          {onDropbox && <button className="card startopt" onClick={onDropbox}>
            <span className="ico"><SyncIcon stato={syncRun === "giro" ? "giro" : "spenta"} /></span>
            <span><b>Riprendi da Dropbox</b><small>{syncRun === "giro" ? "Cerco i tuoi dati..." : "Usi già sestante su un altro dispositivo collegato a Dropbox: i dati arrivano qui."}</small></span>
            <ChevronRight size={18} className="faint" /></button>}
          <button className="card startopt" onClick={() => setView("import")}>
            <span className="ico"><Upload size={20} /></span>
            <span><b>Importa un file</b><small>Hai già dei dati: un backup di sestante oppure l'export di un'altra app.</small></span>
            <ChevronRight size={18} className="faint" /></button>
          <button className="card startopt" onClick={onDemo}>
            <span className="ico"><FlaskConical size={20} /></span>
            <span><b>Prova con dati di esempio</b><small>Un profilo già avviato, con 14 mesi di storico. Esci quando vuoi: si azzera tutto.</small></span>
            <ChevronRight size={18} className="faint" /></button>
        </>}
        {view === "import" && <>
          <div className="t-xs faint">Importa un file</div>
          <h1>Da dove arrivano i dati?</h1>
          <button className="card startopt" onClick={() => setView("backup")}>
            <span className="ico"><Anchor size={20} /></span>
            <span><b>Backup di sestante</b><small>Un file .json scaricato da sestante, anche da un altro telefono.</small></span>
            <ChevronRight size={18} className="faint" /></button>
          <button className="card startopt" onClick={() => setView("other")}>
            <span className="ico"><FileSpreadsheet size={20} /></span>
            <span><b>File da un'altra app</b><small>L'export di un'altra app di budget, di un foglio di calcolo o della banca.</small></span>
            <ChevronRight size={18} className="faint" /></button>
        </>}
        {view === "backup" && <>
          <div className="t-xs faint">Backup di sestante</div>
          <h1>Scegli il file</h1>
          <ol className="steps-list">
            <li>Scegli il file .json del backup.</li>
            <li>sestante lo apre così com'è: Piano, Fondi, Stelle e movimenti. Le cose che girano da sole recuperano fino a oggi.</li>
            <li>{after}</li>
          </ol>
        </>}
        {view === "other" && <>
          <div className="t-xs faint">File da un'altra app</div>
          <h1>Serve un passaggio con un'IA</h1>
          <ol className="steps-list">
            <li>Nell'altra app esporta i dati, di solito in CSV o Excel.</li>
            <li>Scarica o copia le istruzioni qui sotto e dalle a un'IA, Claude o un'altra, insieme all'export: riconosce colonne e categorie e ti chiede conferma.</li>
            <li>Scarica il file .json che ricevi e sceglilo con Scegli il file.</li>
            <li>{after}</li>
          </ol>
          <div className="card"><ConvertCmds intro="Le istruzioni spiegano a un'IA come trasformare i dati di un'altra app in un file per sestante. Il testo è dentro l'app: funziona anche senza rete." /></div>
          <div className="t-xs faint">Per aggiungere dati a un sestante già in uso, usa invece Impostazioni, Importa un file, con Aggiungi.</div>
        </>}
        <input ref={fileRef} type="file" accept="application/json,.json" style={{ display: "none" }}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
      </div>
      {view !== "choose" && (
        <div className="ft">
          <button className="btn ghost sm" onClick={() => setView(view === "import" ? "choose" : "import")}><ChevronLeft size={16} /> Indietro</button>
          {(view === "backup" || view === "other") && <button className="btn" onClick={pick}><Upload size={16} /> Scegli il file</button>}
        </div>
      )}
    </div>
  );
};
/* Dopo l'importazione iniziale: il Punto, staccato dal passato del file */
const ImportPoint = ({ cfg, E, info, onDone, onBack }) => {
  const [rows, setRows] = useState(cfg.accounts.map((a, i) => ({ ...a, v: i === 0 ? r2(Math.max(E.netWorth, 0)) : 0 })));
  /* un backup di sestante ha gia' i suoi riempimenti: di partenza "Non adesso" */
  const [mode, setMode] = useState(info.riempiti ? "none" : cfg.startMode || DEFAULT_CFG.startMode);
  const tot = sumRows(rows);
  const delta = r2(tot - E.netWorth);
  const fillable = cfg.funds.filter((f) => f.state === "active" && f.rule?.kind === "calendar" && (f.rule.value || 0) > 0);
  const plan = fillable.length ? startPlan(cfg, fillable.map((f) => ({ id: f.id, value: f.rule.value, star: f.star })), mode === "none" ? "prop" : mode, r2(E.res + delta), todayISO()) : null;
  return (
    <div className="ob">
      <div className="steps"><i className="on" /><i className="on" /></div>
      <div className="bd">
        <div className="t-xs faint">File importato</div>
        <h1>Fai il Punto</h1>
        <div className="sub">Hai importato {info.movimenti} movimenti, {info.fondi + (info.investimenti || 0)} Fondi, {info.stelle} Stelle e {info.entrate} entrate stimate. Ora scrivi quanto c'è oggi sui tuoi conti (è già scritto il totale del file): la differenza va in Riserva con la data di oggi, e i movimenti importati restano come sono.</div>
        <AccountRows rows={rows} setRows={setRows} />
        <div className="card">
          <div className="kv"><span className="k">Sui tuoi conti</span><span className="num b">{eur(tot)}</span></div>
          <div className="kv"><span className="k">Secondo il file<small>Riserva più Fondi</small></span><span className="num">{eur(E.netWorth)}</span></div>
          <div className="kv"><span className="k b">Scarto, in Riserva oggi</span><span className={"num b " + (delta > 0.005 ? "pos" : delta < -0.005 ? "neg" : "")}>{delta > 0 ? "+" : ""}{eur(delta)}</span></div>
        </div>
        {plan && <div className="card"><StartChoice mode={mode} setMode={setMode} plan={plan} title="Riempire subito Fondi e Stelle?" withNone /></div>}
      </div>
      <div className="ft">
        <button className="btn ghost sm" onClick={onBack}><ChevronLeft size={16} /> Annulla</button>
        <button className="btn" onClick={() => onDone({ accounts: rows.filter((r) => r.name.trim()).map(({ id, name }) => ({ id, name: name.trim() })), delta, mode: plan ? mode : "none" })}><Check size={16} /> Comincia</button>
      </div>
    </div>
  );
};

/* =============================== APP ==================================== */
export default function Sestante() {
  const [cfg, setCfg] = useState(DEFAULT_CFG);
  const [txs, setTxs] = useState([]);
  const [lastPoint, setLastPoint] = useState(null);
  const [lastRefill, setLastRefill] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [splash, setSplash] = useState(true);
  const [start, setStart] = useState("choose");   /* choose, guided, point */
  const [impInfo, setImpInfo] = useState(null);
  const [tab, setTab] = useState("present");
  const [sheet, setSheet] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [recap, setRecap] = useState(null);
  const [help, setHelp] = useState(null);
  const [noSave, setNoSave] = useState(false);
  /* Sicurezza: intestazione del lucchetto, chiave dei dati in memoria, blocco */
  const [secHdr, setSecHdr] = useState(null);
  const [locked, setLocked] = useState(false);
  const dkRef = useRef(null), envRef = useRef(null), saveSeq = useRef(0);
  /* Sincronizzazione: date delle modifiche e istantanea dell'ultimo salvataggio */
  const syncRef = useRef(syncEmpty()), snapRef = useRef(null);
  const [syncInfo, setSyncInfo] = useState(() => dbx.conf());
  /* syncRun: "" fermo, "attesa" modifiche in partenza, "giro" in corso, "rete" senza rete.
     syncWho: chi ha chiesto il giro ("tocco", "apertura"); syncAgain: un altro giro in coda;
     syncMute: il salvataggio che porta qui le novita' di Dropbox non ne programma un altro */
  const [syncRun, setSyncRun] = useState("");
  const syncWho = useRef(""), syncAgain = useRef(false), syncMute = useRef(false), syncNowRef = useRef(null), savedOnce = useRef(false);
  const stateRef = useRef(null);
  const hintHost = useRef(null);
  const mainRef = useRef(null);
  /* cambiando tempo si riparte dall'alto; la barra di sistema resta del colore della fascia (theme-color della pagina) */
  useEffect(() => { if (mainRef.current) mainRef.current.scrollTop = 0; }, [tab]);

  const openState = (s) => {
    const n = normState(s);
    syncRef.current = { ...syncEmpty(), ...(s.sync || {}) };
    snapRef.current = syncSnap(n.cfg, n.txs);
    setCfg(n.cfg); setTxs(n.txs); setLastPoint(n.lastPoint); setLastRefill(n.lastRefill);
  };
  useEffect(() => {
    (async () => {
      const s = await loadState();
      if (s && s.lock) { envRef.current = s; setSecHdr(s.lock); setLocked(true); return; }
      if (s) openState(s);
      setLoaded(true);
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* sblocco: la chiave dei dati arriva dal PIN o dall'impronta */
  const unlock = async (raw) => {
    if (!loaded) { const s = await cifra.openState(raw, envRef.current.box); envRef.current = null; dkRef.current = raw; openState(s); setLoaded(true); }
    else dkRef.current = raw;
    setLocked(false);
  };
  const resetFromLock = () => {
    if (dbx.conf()) dbx.leave(); setSyncInfo(null); setSyncRun("");   // altrimenti i dati tornerebbero da Dropbox senza PIN
    dkRef.current = null; envRef.current = null; setSecHdr(null);
    syncRef.current = syncEmpty(); snapRef.current = null;
    setCfg({ ...DEFAULT_CFG }); setTxs([]); setLastPoint(null); setLastRefill(null); setStart("choose");
    setLoaded(true); setLocked(false);
  };
  /* con la Sicurezza attiva l'app si richiude quando torna in primo piano */
  useEffect(() => {
    if (!secHdr) return undefined;
    let hid = 0;
    const on = () => { if (document.hidden) hid = Date.now(); else if (hid && Date.now() - hid >= (secHdr.after ?? 60) * 1000) { hid = 0; setLocked(true); } };
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, [secHdr]);

  /* cose che girano da sole, una volta al caricamento */
  useEffect(() => {
    if (!loaded || !cfg.onboarded) return;
    const a = applyAutomatic(txs, cfg, lastRefill);
    if (a.changed || a.txs.length !== txs.length || !lastRefill) {
      setTxs(a.txs); setLastRefill(a.lastRefill);
      if (a.changed) setCfg((c) => ({ ...c, incomes: a.incomes, fixed: a.fixed }));
      if (a.born.length) setTimeout(() => showRecap(a.born.slice(0, 5).map((b) => ({ k: b.name, v: b.v })), "registrate da sole"), 600);
      const spike = a.born.filter((b) => b.spike).pop();
      if (spike) setTimeout(() => push({ type: "alloc", txId: spike.txId }), 900);
      else if (a.short > 0) setTimeout(() => toast("La Riserva non copriva tutto: ricariche ridotte in proporzione"), 600);
    }
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Ogni salvataggio scrive da solo le date delle modifiche (per la
     sincronizzazione) e, con la Sicurezza attiva, cifra tutto. Conta solo
     l'ultimo salvataggio partito. */
  useEffect(() => {
    if (!loaded) return;
    const snap = syncSnap(cfg, txs);
    if (snapRef.current) syncRef.current = syncStamp(syncRef.current, snapRef.current, snap, Date.now());
    snapRef.current = snap;
    const state = { cfg, txs, lastPoint, lastRefill, sync: syncRef.current };
    stateRef.current = state;
    const n = ++saveSeq.current;
    (async () => {
      let ok;
      if (secHdr && dkRef.current) {
        const box = await cifra.sealState(dkRef.current, state);
        if (n !== saveSeq.current) return;
        ok = archivio.write(STORAGE_KEY, JSON.stringify({ lock: secHdr, box }));
      } else ok = await saveState(state);
      if (!ok && !noSave) { setNoSave(true); toast("Questo dispositivo non salva: scarica un backup dalle Impostazioni"); }
    })();
    /* un salvataggio programma un giro; non quello che ha appena portato qui le novita' di Dropbox, ne' il primo dopo l'apertura */
    if (syncMute.current) syncMute.current = false;
    else if ((dbx.conf() || {}).refresh && dbx.ready() && cfg.onboarded && !cfg.demo && savedOnce.current) {
      clearTimeout(syncTimer.current); setSyncRun((x) => (x === "giro" ? x : "attesa"));
      syncTimer.current = setTimeout(() => syncNowRef.current(true), 8000);
    }
    savedOnce.current = true;
  }, [cfg, txs, lastPoint, lastRefill, loaded, secHdr]); // eslint-disable-line

  const E = useMemo(() => runEngine(txs, cfg), [txs, cfg]);
  const F = useMemo(() => buildForecast(cfg, E), [cfg, E]);
  /* le scelte di Passato e Futuro stanno qui: restano le stesse passando
     dalla colonna del telefono alla plancia e viceversa */
  const P = usePast(cfg, txs), V = useFuture(E, F);
  /* plancia (da 1.100 px): il Fondo a fuoco e il mese scelto sul grafico */
  const wide = useMedia(DECK_WIDE);
  const [focus, setFocus] = useState(null);
  const [pick, setPick] = useState(null);
  const freq = useMemo(() => {
    const o = {}; const lim = iso(new Date(Date.now() - 60 * 86400000));
    txs.forEach((t) => { if (t.kind === "out" && t.date >= lim) o[t.fundId] = (o[t.fundId] || 0) + 1; });
    return o;
  }, [txs]);

  const toast = (msg, undo) => {
    const id = nid();
    setToasts((p) => [...p, { id, msg, undo }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), undo ? 6000 : 2600);
  };
  const runUndo = (id) => setToasts((p) => { const t = p.find((x) => x.id === id); if (t && t.undo) t.undo(); return p.filter((x) => x.id !== id); });
  const showRecap = (rows, note) => { setRecap({ rows, note }); setTimeout(() => setRecap(null), note ? 4200 : 3000); };
  /* una pila di fogli: chiudendo si torna indietro passo per passo */
  const push = (sh) => setSheet((prev) => (sh ? { ...sh, prev: prev || null } : null));
  const close = () => setSheet((sh) => (sh && sh.prev ? sh.prev : null));
  /* prende il posto del foglio aperto: chiudendo si torna a quello di prima */
  const swap = (sh) => setSheet((cur) => ({ ...sh, prev: cur ? cur.prev || null : null }));

  /* Dropbox: scarica, unisce per codice, salva; se nel frattempo un altro
     dispositivo ha scritto, riprova. quiet vero: giro automatico, che parla
     solo se e' il primo dopo l'apertura. Falso: lo ha chiesto chi usa l'app. */
  const syncTimer = useRef(null), syncBusy = useRef(false);
  const syncNow = async (quiet) => {
    if (!quiet) syncWho.current = "tocco";
    if (!dbx.ready() || !stateRef.current || !(dbx.conf() || {}).refresh) return;
    if (syncBusy.current) { syncAgain.current = true; return; }
    const voice = () => { const x = syncWho.current; syncWho.current = ""; return x; };
    if (stateRef.current.cfg.demo) { if (voice() === "tocco") toast("Dati di prova: non si allineano con Dropbox"); return; }
    if (navigator.onLine === false) { setSyncRun("rete"); if (voice() === "tocco") toast("Senza rete: si allinea da solo quando torna"); return; }
    clearTimeout(syncTimer.current); syncBusy.current = true; syncAgain.current = false; setSyncRun("giro");
    const link = (dbx.conf() || {}).refresh;
    const mark = (x) => {   // solo se intanto non e' stato scollegato
      const c = dbx.conf(); if (!c || c.refresh !== link) return false;
      const v = { ...c, ...x }; dbx.set(v); setSyncInfo(v); return true;
    };
    try {
      for (let k = 0; ; k++) {
        if (k > 5) throw dbx.fault("troppe modifiche insieme, riprova");
        const local = stateRef.current, remote = await dbx.download(), rs = remote && remote.data.state;
        if ((dbx.conf() || {}).refresh !== link) return;
        if (stateRef.current !== local) continue;
        if (!local.cfg.onboarded) {   // prima schermata: si riprende da Dropbox, non si manda nulla
          if (rs && rs.cfg.onboarded) { syncAdopt(rs); mark({ at: new Date().toISOString(), err: null, ok: true, ask: false }); voice(); toast("Dati ripresi da Dropbox"); }
          else { mark({ ok: !!rs, err: null }); voice(); toast("Su Dropbox non ci sono ancora dati: comincia da qui"); }
          setSyncRun(""); return;
        }
        /* prima unione fra due archivi gia' avviati: decide chi usa l'app */
        if (rs && rs.cfg.onboarded && !(dbx.conf() || {}).ok) {
          mark({ ask: true, err: null }); setSyncRun("");
          if (voice()) push({ type: "confirm", title: "Su Dropbox ci sono già dei dati", saved: false,
            text: "Usa quelli di Dropbox se sono lo stesso sestante di un altro dispositivo: qui prendono il posto di quelli di adesso. Unisci se sono dati diversi: Fondi e Stelle con lo stesso nome restano separati. In tutti e due i casi scarico prima una copia dei dati di qui.",
            a: "Usa quelli di Dropbox", onA: () => act.syncPick(true), b: "Unisci", onB: () => act.syncPick(false) });
          return;
        }
        const merged = rs ? mergeSync(local, rs) : local;
        if ((!rs || JSON.stringify(rs) !== JSON.stringify(merged))
          && !(await dbx.upload({ format: "sestante-sync", v: 1, dev: deviceId(), at: new Date().toISOString(), state: merged }, remote ? remote.rev : null))) continue;
        if ((dbx.conf() || {}).refresh !== link) return;
        if (stateRef.current !== local) continue;   // e' cambiato qualcosa mentre si aspettava: si rifa', per non perderlo
        const news = JSON.stringify(merged.txs) !== JSON.stringify(local.txs) || JSON.stringify(cfgShared(merged.cfg)) !== JSON.stringify(cfgShared(local.cfg))
          || SYNC_LISTS.some(([, l]) => JSON.stringify(merged.cfg[l]) !== JSON.stringify(local.cfg[l]));
        if (JSON.stringify(merged) !== JSON.stringify(local)) {
          syncMute.current = true; syncRef.current = merged.sync; snapRef.current = syncSnap(merged.cfg, merged.txs);
          setCfg(merged.cfg); setTxs(merged.txs); setLastPoint(merged.lastPoint); setLastRefill(merged.lastRefill);
        }
        mark({ at: new Date().toISOString(), err: null, ok: true, ask: false }); setSyncRun("");
        if (voice()) toast(news ? "Allineato: arrivate novità da Dropbox" : "Allineato con Dropbox");
        return;
      }
    } catch (e) {
      const v = voice();
      if ((dbx.conf() || {}).refresh !== link) { setSyncRun(""); return; }
      if (e.tipo === "rete") { setSyncRun("rete"); if (v === "tocco") toast("Senza rete: si allinea da solo quando torna"); return; }
      const msg = e.message || "errore";
      if (e.tipo === "scaduto") { dbx.set({ err: msg }); setSyncInfo({ err: msg }); } else mark({ err: msg });
      setSyncRun(""); if (v || e.tipo === "scaduto") toast("Non allineato: " + msg);
    } finally {
      syncBusy.current = false;
      if (syncAgain.current) { syncAgain.current = false; setTimeout(() => syncNowRef.current(!syncWho.current), 300); }
    }
  };
  /* prende i dati di Dropbox al posto di quelli di qui; restano di questo
     dispositivo occhio, spiegazioni e promemoria */
  const syncAdopt = (rs) => {
    const local = stateRef.current;
    const merged = mergeSync({ cfg: { ...local.cfg, funds: [], incomes: [], fixed: [], accounts: [], log: [] }, txs: [], lastPoint: null, lastRefill: null,
      sync: { ...syncEmpty(), cfgAt: -1 } }, rs);
    const n = normState(merged);
    syncRef.current = merged.sync; snapRef.current = syncSnap(n.cfg, n.txs);
    const a = applyAutomatic(n.txs, n.cfg, n.lastRefill || todayISO());   // cio' che gira da solo recupera fino a oggi
    setCfg({ ...n.cfg, incomes: a.incomes, fixed: a.fixed }); setTxs(a.txs); setLastPoint(n.lastPoint); setLastRefill(a.lastRefill);
    return n;
  };
  syncNowRef.current = syncNow;
  /* ritorno da Dropbox dopo il collegamento, oppure allineamento all'apertura,
     al ritorno in primo piano e quando torna la rete */
  useEffect(() => {
    if (!loaded || !dbx.ready()) return undefined;
    const back = dbx.comeBack(); let t1 = 0;
    const wake = () => { if (!document.hidden) syncNowRef.current(true); };
    const offline = () => { if ((dbx.conf() || {}).refresh) setSyncRun((x) => (x === "giro" ? x : "rete")); };
    if (back && back.code) dbx.finish(back).then(() => { setSyncInfo(dbx.conf()); toast("Dropbox collegato"); setTimeout(() => syncNowRef.current(false), 900); },
      (e) => { toast("Dropbox non collegato: " + e.message); });
    else {
      if (back) toast(back.msg);
      if ((dbx.conf() || {}).refresh) t1 = setTimeout(() => { syncWho.current = syncWho.current || "apertura"; syncNowRef.current(true); }, 1500);
    }
    document.addEventListener("visibilitychange", wake); window.addEventListener("online", wake); window.addEventListener("offline", offline);
    return () => { clearTimeout(t1); document.removeEventListener("visibilitychange", wake); window.removeEventListener("online", wake); window.removeEventListener("offline", offline); };
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  /* come setCfg, ma ogni modifica al Piano lascia la sua riga nella Storia */
  const setPlan = (fn) => setCfg((c) => withLog(c, typeof fn === "function" ? fn(c) : fn));
  const editFunds = (id, fn) => setPlan((c) => ({ ...c, funds: c.funds.map((f) => (f.id === id ? fn(f) : f)) }));
  /* un'entrata nuova con tutto quello che muove; rende le righe del riepilogo */
  const saveIncomeTx = (tx, to) => {
    const work = [...txs, tx];
    const l = tx.incomeId ? cfg.incomes.find((x) => x.id === tx.incomeId) : null;
    /* la rotta: il Fondo scelto a mano, oppure quella della voce se e' una "La registro io" */
    const dest = to ? [{ fundId: to, pct: 100 }] : l && !incAuto(l) ? destOf(cfg, l) : [];
    const moves = incomeMoves(cfg, work, tx, dest);
    setTxs([...work, ...moves]);
    const rows = [{ k: "Riserva", v: r2(tx.amount - moves.reduce((s, m) => s + m.amount, 0)) }];
    moves.forEach((m) => rows.push({ k: cfg.funds.find((f) => f.id === m.fundId)?.name || "", v: m.amount }));
    return rows;
  };
  const act = {
    /* Calendario di un Fondo o di una Stella: inizio, pause, eccezioni di un mese */
    setPlanFrom: (id, ym) => editFunds(id, (f) => ({ ...f, plan: planFrom(f, ym), ...(f.star ? { star: { ...f.star, start: null } } : {}) })),
    addPause: (id, from, to) => { editFunds(id, (f) => ({ ...f, plan: planAddPause(f, from, to) })); toast("Pausa salvata"); },
    removePause: (id, from) => { editFunds(id, (f) => ({ ...f, plan: planDelPause(f, from) })); toast("Pausa tolta"); },
    /* v null toglie l'eccezione, 0 salta il mese, altrimenti l'importo di quel solo mese */
    setOver: (id, ym, v) => { editFunds(id, (f) => ({ ...f, plan: planSetOver(f, ym, v) }));
      toast(v == null ? "Eccezione tolta" : +v <= 0.005 ? `${ymDash(ym)}: salta` : `${ymDash(ym)}: ${eur(+v)}`); },
    /* Investimenti: fuori conto e valore di oggi (v null lo toglie) */
    setOut: (id, on) => editFunds(id, (f) => ({ ...f, out: !!on })),
    setWorth: (id, v) => { editFunds(id, (f) => ({ ...f, worth: v == null || v === "" || !isFinite(+v) ? null : { v: r2(+v), at: todayISO() } })); toast("Valore di oggi salvato"); },
    /* Cometa: una sola; le voci sono spese fisse che escono da lei */
    addComet: (patch) => {
      const ex = cometOf(cfg);
      if (ex) return ex.id;
      const f = cometFund(patch || {});
      setPlan((c) => (cometOf(c) ? c : { ...c, funds: [...c.funds, f] }));
      toast("Cometa creata");
      return f.id;
    },
    addCometItem: (o) => {
      const f = cometOf(cfg) || cometFund();
      const item = cometItem(f.id, o);
      setPlan((c) => ({ ...c, funds: cometOf(c) ? c.funds : [...c.funds, f], fixed: [...c.fixed, { ...item, fundId: (cometOf(c) || f).id }] }));
      toast("Ricorrenza aggiunta");
      return item.id;
    },
    /* patch: name, amount, every, auto, active, next (la prossima scadenza) */
    editCometItem: (id, patch) => {
      const { next, ...rest } = patch || {}, today = todayISO();
      setPlan((c) => ({ ...c, fixed: c.fixed.map((r) => (r.id !== id ? r : { ...r, ...rest,
        ...(rest.amount != null ? { amount: r2(+rest.amount || 0) } : {}),
        ...(rest.every != null ? { unit: "month", months: null, every: Math.max(1, Math.round(+rest.every || 1)) } : {}),
        ...(next ? { start: next, lastApplied: next <= today ? addDays(today, -1) : today } : {}) })) }));
      toast("Salvato");
    },
    removeCometItem: (id) => { const prima = cfg; setPlan((c) => ({ ...c, fixed: c.fixed.filter((r) => r.id !== id) })); toast("Ricorrenza eliminata", () => setCfg(prima)); },
    /* Entrate del mese: "Va bene così", "Correggi", "Aggiungi incasso" */
    incomeOk: (txId) => setTxs((p) => p.map((t) => (t.id === txId ? { ...t, ok: true } : t))),
    incomeFix: (txId, amount, updateEst) => {
      const r = fixIncome(cfg, txs, txId, amount);
      if (!r) return;
      const prima = { cfg, txs };
      setTxs(r.txs);
      if (updateEst && r.income) setPlan((c) => ({ ...c, incomes: c.incomes.map((l) => (l.id === r.income.id ? { ...l, amount: r.tx.amount } : l)) }));
      showRecap([{ k: r.tx.note || "Entrata", v: r.tx.amount }, ...r.moves.map((m) => ({ k: cfg.funds.find((f) => f.id === m.fundId)?.name || "", v: m.amount })),
        { k: "Riserva", v: r2(r.tx.amount - r.moves.reduce((s2, m) => s2 + m.amount, 0)) }],
        updateEst && r.income ? "stima aggiornata per i prossimi mesi" : `stimati ${eur(r.est)}, arrivati ${eur(r.tx.amount)}`);
      toast("Entrata corretta", () => { setCfg(prima.cfg); setTxs(prima.txs); });
    },
    addIncasso: (incomeId, amount, note, date) => {
      const l = cfg.incomes.find((x) => x.id === incomeId);
      const v = r2(+amount || 0);
      if (v <= 0.005) return;
      showRecap(saveIncomeTx({ id: nid(), kind: "in", amount: v, date: date || todayISO(), incomeId: l ? l.id : null, note: (note || "").trim() || (l ? l.name : ""), seq: 1 }, null));
    },
    /* preferenze del dispositivo per plancia e grafici: non si sincronizzano */
    setUi: (patch) => setCfg((c) => ({ ...c, ui: normUi({ ...(c.ui || {}), ...patch }) })),
    /* Sicurezza */
    secEnable: async (kind, secret) => {
      const raw = randBytes(32);
      const pin = await cifra.wrapPin(raw, secret);
      dkRef.current = raw; setSecHdr({ v: 1, kind, after: 60, pin, bio: null });
      toast("Sicurezza attiva: i dati sono cifrati");
    },
    secCheck: async (secret) => { try { return await cifra.unwrapPin(secHdr.pin, secret); } catch (e) { return null; } },
    secChange: async (kind, secret) => { const pin = await cifra.wrapPin(dkRef.current, secret); setSecHdr((h) => ({ ...h, kind, pin })); toast(kind === "pwd" ? "Password salvata" : "PIN salvato"); },
    secBioOn: async () => {
      const b = await cifra.bioCreate();
      const box = await cifra.seal(await cifra.key(b.out), dkRef.current);
      setSecHdr((h) => ({ ...h, bio: { cred: b.cred, salt: b.salt, box } })); toast("Impronta o volto attivi");
    },
    secBioOff: () => { setSecHdr((h) => ({ ...h, bio: null })); toast("Impronta disattivata: resta il PIN"); },
    secAfter: (after) => setSecHdr((h) => ({ ...h, after })),
    secOff: () => { dkRef.current = null; setSecHdr(null); toast("Sicurezza disattivata: i dati non sono più cifrati"); },
    /* Sincronizzazione */
    syncOn: () => { if (cfg.demo) { toast("Dati di prova: esci dalla fascia in alto, poi collega Dropbox"); return; } dbx.login().catch(() => toast("Non riesco ad aprire Dropbox")); },
    syncOff: () => { clearTimeout(syncTimer.current); dbx.leave(); setSyncInfo(null); setSyncRun(""); toast("Dropbox scollegato: il file resta là"); },
    syncNow: (quiet) => { if (!quiet && navigator.onLine !== false && !cfg.demo) toast("Allineo con Dropbox"); return syncNow(quiet); },
    syncTap: () => { if (syncInfo && syncInfo.refresh) act.syncNow(false); else { push({ type: "settings", sync: true }); toast("Dropbox non è collegato: collegalo da qui"); } },
    /* prima unione: usa i dati di Dropbox oppure unisci, sempre dopo una copia dei dati di qui */
    syncPick: (useRemote) => {
      act.safetyCopy();
      let c = { ...dbx.conf(), ask: false };
      if (!useRemote) { c.ok = true; dbx.set(c); setSyncInfo(c); setTimeout(() => syncNowRef.current(false), 300); return; }
      const local = stateRef.current; setSyncRun("giro");
      dbx.download().then((remote) => {
        if (!(dbx.conf() || {}).refresh || stateRef.current !== local) { setSyncRun(""); toast("I dati sono cambiati nel frattempo: riprova"); return; }
        if (remote) syncAdopt(remote.data.state);
        c = { ...dbx.conf(), ok: true, ask: false, err: null, at: new Date().toISOString() }; dbx.set(c); setSyncInfo(c); setSyncRun(""); toast("Dati ripresi da Dropbox");
      }, (e) => { setSyncRun(e.tipo === "rete" ? "rete" : ""); toast("Non riuscito: " + e.message); });
    },
    move: (fundId, dir, amount, fromId) => {
      const f = cfg.funds.find((x) => x.id === fundId);
      if (fromId) {
        const g = cfg.funds.find((x) => x.id === fromId);
        setTxs((p) => [...p, { id: nid(), kind: "mov", dir: "xfer", fromFundId: fromId, fundId, amount, date: todayISO(), seq: 100 }]);
        showRecap([{ k: f?.name || "", v: amount }, { k: g?.name || "", v: -amount }]);
        return;
      }
      setTxs((p) => [...p, { id: nid(), kind: "mov", dir, fundId, amount, date: todayISO(), seq: 100 }]);
      showRecap(dir === "fill" ? [{ k: f?.name || "", v: amount }, { k: "Riserva", v: -amount }]
        : [{ k: f?.name || "", v: -amount }, { k: "Riserva", v: amount }]);
    },
    addFund: (patch, seed, mode) => {
      const fid = nid(), today = todayISO();
      const add = [];
      if (seed > 0.005) add.push({ id: nid(), kind: "mov", dir: "fill", fundId: fid, amount: r2(seed), date: today, seq: 4, tag: "seed" });
      let plan = null;
      if (mode && patch.rule?.kind === "calendar" && (patch.rule.value || 0) > 0) {
        plan = startPlan(cfg, [{ id: fid, value: patch.rule.value, star: patch.star }], mode, r2(E.res - (seed || 0)), today);
        add.push(...startMoves(plan, today, false));
      }
      const extra = plan && plan.skip ? { skipRefill: plan.skip } : {};
      setPlan((c) => ({ ...c, funds: [...c.funds, { id: fid, state: "active", cap: "accumulate", createdAt: today, ...patch, ...extra }] }));
      if (add.length) setTxs((p) => [...p, ...add]);
      const moved = r2(add.reduce((s2, t) => s2 + t.amount, 0));
      if (moved > 0.005) showRecap([{ k: patch.name, v: moved }, { k: "Riserva", v: -moved }], plan && plan.skip ? `la ricarica del ${dayShort(plan.skip)} salta` : null);
      else toast(patch.star ? "Stella creata" : "Fondo creato");
    },
    editFund: (id, patch) => { setPlan((c) => ({ ...c, funds: c.funds.map((f) => (f.id === id ? { ...f, ...patch } : f)) })); toast("Salvato"); },
    editTx: (id, patch) => { setTxs((p) => p.map((t) => (t.id === id ? { ...t, ...patch } : t))); toast("Movimento corretto"); },
    togglePause: (id) => setPlan((c) => ({ ...c, funds: c.funds.map((f) => (f.id === id ? { ...f, state: f.state === "paused" ? "active" : "paused" } : f)) })),
    /* Dove va? movimenti dalla Riserva alle buste, legati all'entrata */
    allocate: (t, vals, inc) => {
      const add = Object.entries(vals).filter(([, v]) => v > 0.005).map(([fid, v], i) => ({ id: `ds-${fid}-${t.id}`, kind: "mov", dir: "fill", fundId: fid,
        amount: r2(v), date: t.date, seq: 15 + i / 100, tag: "dest" }));
      setTxs((p) => { const ids = new Set(add.map((x) => x.id)); const keep = p.filter((x) => !ids.has(x.id));
        const old = p.filter((x) => ids.has(x.id)); return [...keep, ...add.map((x) => { const o = old.find((y) => y.id === x.id); return o ? { ...x, amount: r2(o.amount + x.amount) } : x; })]; });
      if (inc) setPlan((c) => ({ ...c, incomes: c.incomes.map((l) => (l.id === inc.id ? { ...l, dest: add.map((x) => ({ fundId: x.fundId, pct: r2((x.amount / t.amount) * 100) })) } : l)) }));
      showRecap([...add.map((x) => ({ k: cfg.funds.find((f) => f.id === x.fundId)?.name || "", v: x.amount })), { k: "Riserva", v: -r2(add.reduce((s, x) => s + x.amount, 0)) }],
        inc ? `da ora ${inc.name} va così ogni volta` : null);
    },
    /* Elimina: i movimenti passano a un'altra busta (to) o alla Riserva */
    deleteFund: (id, to) => {
      const prima = { cfg, txs }, f = cfg.funds.find((x) => x.id === id);
      const r = reassignFund(txs, cfg.fixed, id, to);
      setTxs(r.txs);
      setPlan((c) => ({ ...c, funds: c.funds.filter((x) => x.id !== id), fixed: r.fixed,
        incomes: c.incomes.map((l) => (l.dest ? { ...l, dest: l.dest.map((d) => (d.fundId === id ? (to ? { ...d, fundId: to } : null) : d)).filter(Boolean) } : l)) }));
      toast(`${f?.star ? "Stella" : "Fondo"} eliminat${f?.star ? "a" : "o"}`, () => { setCfg(prima.cfg); setTxs(prima.txs); });
    },
    /* dai tre puntini di una riga del Piano: Ferma (o Riattiva) ed Elimina */
    askEndRule: (kind, id) => {
      const inc = kind === "incomes", r = (cfg[kind] || []).find((x) => x.id === id);
      if (!r) return;
      const last = inc && cfg.incomes.length <= 1;
      const noFund = !inc && !cfg.funds.some((f) => f.id === r.fundId && f.state !== "closed");
      const stopped = r.active === false;
      push({ type: "confirm", title: r.name, saved: false, bDanger: true,
        text: `${stopped ? "Riattiva: torna a registrarsi da sola dalla prossima data." : "Ferma: non si registra più finché non la riattivi."} Elimina: sparisce dal Piano. In tutti e due i casi i movimenti già registrati restano.${last ? " È l'unica entrata stimata: si può fermare, non eliminare." : ""}${stopped && noFund ? " Non ha un Fondo: per riattivarla aprila e scegline uno." : ""}`,
        a: stopped && noFund ? null : stopped ? "Riattiva" : "Ferma", b: last ? null : "Elimina",
        onA: () => { (inc ? act.editIncome : act.editFixed)(id, { active: stopped, ...(stopped ? { lastApplied: todayISO() } : {}) }); toast(stopped ? "Riattivata" : "Fermata: i movimenti restano"); },
        onB: () => (inc ? act.removeIncome : act.removeFixed)(id) });
    },
    closeFund: (id) => {
      const bal = E.bal[id] || 0;
      if (Math.abs(bal) > 0.005) setTxs((p) => [...p, { id: nid(), kind: "mov", dir: "empty", fundId: id, amount: r2(bal), date: todayISO(), seq: 100, tag: "residual" }]);
      setPlan((c) => ({ ...c, funds: c.funds.map((f) => (f.id === id ? { ...f, state: "closed" } : f)) }));
      toast(Math.abs(bal) > 0.005 ? `${eur(bal)} tornati in Riserva` : "Chiuso");
    },
    toggleSection: (k) => setCfg((c) => ({ ...c, collapsed: { ...DEFAULT_CFG.collapsed, ...(c.collapsed || {}), [k]: !(c.collapsed || {})[k] } })),
    setRule: (id, value) => setPlan((c) => ({ ...c, funds: c.funds.map((f) => (f.id === id ? { ...f, rule: { ...f.rule, value } } : f)) })),
    setHorizon: (h) => setCfg((c) => ({ ...c, horizon: h })),
    toggleHide: () => setCfg((c) => ({ ...c, hide: !c.hide })),
    setPref: (k, v) => setCfg((c) => ({ ...c, [k]: v })),
    /* Cambiare un giorno a meta' mese puo' far succedere due volte la stessa
       cosa nello stesso mese: in quel caso l'app chiede. */
    setRefillDay: (day) => {
      const today = todayISO(), now = ymOf(today);
      const y = +now.slice(0, 4), m = +now.slice(5, 7) - 1, dim = daysInMonth(y, m);
      const nd = `${now}-${p2(refillDay({ refill: { day } }, dim))}`;
      const done = txs.some((t) => t.tag === "refill" && ymOf(t.date) === now);
      const apply = (skip) => { setPlan((c) => ({ ...c, refill: { day } })); if (skip) setLastRefill(`${now}-${p2(dim)}`); };
      if (!(done && nd > today)) { apply(false); return; }
      push({ type: "confirm", title: "Due ricariche questo mese?", pops: 1,
        text: `La ricarica di questo mese c'è già stata. Con il nuovo giorno ci sarebbe di nuovo il ${dayShort(nd)}.`,
        a: "Dal mese prossimo", b: "Anche questo mese", onA: () => apply(true), onB: () => apply(false) });
    },
    saveRule: (kind, id, patch, done) => {
      const today = todayISO(), now = ymOf(today);
      const endM = `${now}-${p2(daysInMonth(+now.slice(0, 4), +now.slice(5, 7) - 1))}`;
      const ex = (cfg[kind] || []).find((x) => x.id === id);
      const key = kind === "incomes" ? "incomeId" : "fixedId";
      const hit = txs.find((t) => t[key] === id && ymOf(t.date) === now);
      const again = hit && ex ? recDates({ ...ex, ...patch }, ex.lastApplied || today, endM).filter((d) => ymOf(d) === now) : [];
      const apply = (skip) => setPlan((c) => ({ ...c, [kind]: c[kind].map((x) => (x.id === id ? { ...x, ...patch, ...(skip ? { lastApplied: endM } : {}) } : x)) }));
      if (!again.length) { apply(false); toast("Salvato"); done(); return; }
      push({ type: "confirm", title: kind === "incomes" ? "Due volte questo mese?" : "Due addebiti questo mese?", pops: 2,
        text: `${ex.name} c'è già stata il ${dayShort(hit.date)}. Con la modifica ci sarebbe di nuovo il ${dayShort(again[0])}.`,
        a: "Dal mese prossimo", b: "Anche questo mese", onA: () => apply(true), onB: () => apply(false) });
    },
    setAccounts: (accounts) => setCfg((c) => ({ ...c, accounts: accounts.length ? accounts : c.accounts })),
    addIncome: (patch) => { setPlan((c) => ({ ...c, incomes: [...c.incomes, { id: nid(), active: true, lastApplied: todayISO(), ...patch }] })); toast(patch && patch.auto === false ? "Entrata aggiunta: gli incassi li registri tu" : "Entrata aggiunta: si registra da sola"); },
    editIncome: (id, patch) => setPlan((c) => ({ ...c, incomes: c.incomes.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
    removeIncome: (id) => { const prima = cfg; setPlan((c) => ({ ...c, incomes: c.incomes.filter((x) => x.id !== id) })); toast("Entrata eliminata", () => setCfg(prima)); },
    addFixed: (patch) => { setPlan((c) => ({ ...c, fixed: [...c.fixed, { id: nid(), active: true, lastApplied: todayISO(), ...patch }] })); toast("Spesa fissa aggiunta"); },
    editFixed: (id, patch) => setPlan((c) => ({ ...c, fixed: c.fixed.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
    removeFixed: (id) => { const prima = cfg; setPlan((c) => ({ ...c, fixed: c.fixed.filter((x) => x.id !== id) })); toast("Spesa fissa eliminata", () => setCfg(prima)); },
    backup: () => {
      dlFile("sestante-backup-" + todayISO() + ".json", JSON.stringify({ cfg, txs, lastPoint, lastRefill }, null, 2), "application/json");
      setCfg((c) => ({ ...c, backup: { ...DEFAULT_CFG.backup, ...(c.backup || {}), last: todayISO() } }));
      toast("Backup scaricato: conservane una copia");
    },
    importJson: (file) => {
      readBackupFile(file).then((d) => push({ type: "import", data: d, info: fileInfo(d) }), (msg) => toast(msg));
    },
    /* Importa il piano gia' calcolato (spunte e scelta unica), poi le cose
       che girano da sole recuperano fino a oggi. La copia di sicurezza e'
       gia' scaricata al passo prima. */
    doImport: (p) => {
      const n = normState({ cfg: p.cfg, txs: p.txs, lastPoint, lastRefill: p.lastRefill });
      const a = applyAutomatic(n.txs, n.cfg, n.lastRefill || todayISO());
      setCfg(logAdd({ ...n.cfg, incomes: a.incomes, fixed: a.fixed, onboarded: true }, [logLine("note", null, "Importazione da file")])); setTxs(a.txs); setLastRefill(a.lastRefill);
    },
    safetyCopy: () => dlFile("sestante-prima-di-importare-" + todayISO() + ".json", JSON.stringify({ cfg, txs, lastPoint, lastRefill }, null, 2), "application/json"),
    exportCsv: (opt = {}) => {
      const what = opt.what || "all", from = opt.from || null, to = opt.to || null;
      const fN = (id) => cfg.funds.find((f) => f.id === id)?.name || "";
      const iN = (id) => cfg.incomes.find((c) => c.id === id)?.name || "Extra";
      /* una riga per movimento, con il codice che evita i doppioni */
      const rows = [["Data", "Tipo", "Voce", "Da", "Importo", "Nota", "Codice"].join(";")];
      const pick = exportPick(txs, what, from, to);
      pick.forEach((t) => {
        let tipo, voce, da = "", v;
        if (t.kind === "in") { tipo = "Entrata"; voce = iN(t.incomeId); v = t.amount; }
        else if (t.kind === "out") { tipo = t.fixedId ? "Spesa fissa" : "Spesa"; voce = t.fundId ? fN(t.fundId) : "Riserva"; v = -t.amount; }
        else if (t.kind === "adj") { tipo = "Punto"; voce = "Riserva"; v = t.amount; }
        else if (t.dir === "xfer") { tipo = "Spostamento"; voce = fN(t.fundId); da = fN(t.fromFundId); v = t.amount; }
        else { tipo = t.tag === "refill" ? "Ricarica" : t.tag === "percent" ? "Quota" : t.tag === "dest" ? "Destinazione" : t.tag === "start" ? (t.boot ? "Avvio" : "Primo riempimento")
          : t.tag === "seed" ? "Già da parte" : t.tag === "residual" ? "Residuo" : t.dir === "fill" ? "Riempimento" : "Svuotamento";
          voce = fN(t.fundId); da = t.dir === "fill" ? "Riserva" : ""; v = t.dir === "fill" ? t.amount : -t.amount; }
        rows.push([t.date, tipo, csvEsc(voce), csvEsc(da), csvNum(v), csvEsc(t.note), t.id].join(";"));
      });
      const name = ["sestante-movimenti", what === "in" ? "entrate" : what === "out" ? "uscite" : null, from ? `dal-${from}-al-${to}` : null, todayISO()].filter(Boolean).join("-");
      dlFile(name + ".csv", "\uFEFF" + rows.join("\r\n"), "text/csv;charset=utf-8");
      toast(`CSV esportato: ${pick.length} movimenti`);
    },
    /* Azzera scollega questo dispositivo: altrimenti l'azzeramento svuoterebbe anche gli altri */
    reset: () => { clearTimeout(syncTimer.current); if (dbx.conf()) dbx.leave(); setSyncInfo(null); setSyncRun(""); syncRef.current = syncEmpty(); snapRef.current = null;
      setCfg({ ...DEFAULT_CFG }); setTxs([]); setLastPoint(null); setLastRefill(null); setSheet(null); setTab("present"); setFocus(null); setPick(null); },
  };

  const onSaveTx = (tx, to) => {
    if (tx.kind === "in") showRecap(saveIncomeTx(tx, to));
    else {
      const have = Math.max(E.bal[tx.fundId] || 0, 0);
      const cov = r2(Math.max(0, tx.amount - have));
      setTxs((p) => [...p, tx]);
      const f = cfg.funds.find((x) => x.id === tx.fundId);
      const rows = [{ k: f?.name || "", v: -r2(tx.amount - cov) }];
      if (cov > 0.005) rows.push({ k: "Riserva", v: -cov });
      showRecap(rows);
    }
    setSheet(null);
  };
  const onDeleteTx = (id) => {
    const prima = txs, linked = (t) => linkedTo(t, id);
    setTxs((p) => p.filter((t) => t.id !== id && !linked(t))); toast("Eliminato", () => setTxs(prima)); close();
  };
  const onPoint = (delta) => {
    if (Math.abs(delta) >= 0.005) { setTxs((p) => [...p, { id: nid(), kind: "adj", amount: r2(delta), date: todayISO(), seq: 0 }]); showRecap([{ k: "Scarto del Punto", v: r2(delta) }]); }
    else toast("Sei esattamente in rotta");
    setLastPoint(todayISO());
  };
  const finishOnboarding = ({ accounts, total, incomes, funds, mode }) => {
    const today = todayISO();
    const newInc = incomes.map((r) => ({ id: r.id, name: r.name, icon: r.icon, color: ICONS[r.icon].color, amount: r2(r.amount),
      unit: "month", every: 1, months: null, start: today.slice(0, 8) + p2(clamp(r.day || 27, 1, 28)), startYm: null, endYm: null, active: true, lastApplied: today }));
    const clean = funds.map(({ seed, ...f }) => ({ ...f, state: "active", cap: "accumulate", rule: { kind: "calendar", value: r2(f.value || 0) }, createdAt: today }));
    const nc = { ...cfg, accounts: accounts.length ? accounts : cfg.accounts, incomes: [...cfg.incomes, ...newInc],
      funds: [...cfg.funds, ...clean], onboarded: true, backup: { ...DEFAULT_CFG.backup, ...(cfg.backup || {}), since: cfg.backup?.since || today } };
    let base = [...txs];
    if (Math.abs(total) >= 0.005) {
      const E0 = runEngine(txs, cfg);
      const delta = r2(total - E0.netWorth);
      if (Math.abs(delta) >= 0.005) base.push({ id: nid(), kind: "adj", amount: delta, date: today, seq: 0 });
    }
    /* Comincia riempie subito Fondi e Stelle dalla Riserva, con la scelta
       fatta al passo 3. Il movimento e' segnato "avvio": nel Mese per mese
       non conta come uscita, perche' distribuisce soldi che c'erano gia'. */
    const E1 = runEngine(base, nc);
    const plan = startPlan(nc, clean.map((f) => ({ id: f.id, value: f.rule.value, star: f.star })), mode || nc.startMode || "prop", E1.res, today);
    const moves = startMoves(plan, today, true);
    if (plan.skip) nc.funds = nc.funds.map((f) => (clean.some((c) => c.id === f.id) ? { ...f, skipRefill: plan.skip } : f));
    setCfg(logAdd(nc, [logLine("note", null, `Avvio: ${clean.length} fra Fondi e Stelle, ${newInc.length} ${newInc.length === 1 ? "entrata stimata" : "entrate stimate"}`)]));
    setTxs([...base, ...moves]); setLastRefill(lastRefill || today); setLastPoint(today);
    if (moves.length) showRecap([{ k: "Fondi e Stelle", v: plan.tot }, { k: "Riserva", v: -plan.tot }],
      plan.short ? "ridotti in proporzione: la Riserva non bastava" : plan.skip ? `la ricarica del ${dayShort(plan.skip)} salta` : plan.next ? `prossima ricarica il ${dayShort(plan.next)}` : null);
    else toast("Tutto pronto: registra la prima spesa con il +");
  };

  const nextRefill = refillDates(cfg, todayISO(), isoAt(2, 28))[0];
  const refillLabel = nextRefill ? `il ${dayShort(nextRefill)}, primo giorno di ricarica` : "al primo giorno di ricarica";
  const helpCtx = useMemo(() => ({ help: (k) => setHelp(k || "riserva"), host: hintHost, on: cfg.hints !== false }), [cfg.hints]);
  const selTx = sheet?.type === "tx" ? txs.find((x) => x.id === sheet.id) : null;
  const first = loaded && !cfg.onboarded;
  const showOb = first && start === "guided";
  const importStart = (file) => readBackupFile(file).then((d) => {
    const n = normState(d);
    const a = applyAutomatic(n.txs, n.cfg, n.lastRefill || todayISO());
    setCfg({ ...n.cfg, incomes: a.incomes, fixed: a.fixed, onboarded: false }); setTxs(a.txs); setLastRefill(a.lastRefill);
    setLastPoint(n.lastPoint); setImpInfo({ ...fileInfo(d), riempiti: d.txs.some((t) => t && t.kind === "mov") }); setStart("point");
  }, (msg) => toast(msg));
  const finishImportStart = ({ accounts, delta, mode }) => {
    const today = todayISO();
    const base = Math.abs(delta) >= 0.005 ? [...txs, { id: nid(), kind: "adj", amount: r2(delta), date: today, seq: 0 }] : [...txs];
    /* riempimento scelto: come all'avvio guidato, segnato "avvio" */
    let moves = [], plan = null;
    if (mode && mode !== "none") {
      const fill = cfg.funds.filter((f) => f.state === "active" && f.rule?.kind === "calendar" && (f.rule.value || 0) > 0);
      plan = startPlan(cfg, fill.map((f) => ({ id: f.id, value: f.rule.value, star: f.star })), mode, runEngine(base, cfg).res, today);
      moves = startMoves(plan, today, true);
    }
    setTxs([...base, ...moves]);
    setCfg((c) => ({ ...c, accounts: accounts.length ? accounts : c.accounts, onboarded: true, backup: { ...DEFAULT_CFG.backup, ...(c.backup || {}), since: c.backup?.since || today },
      funds: plan && plan.skip ? c.funds.map((f) => (plan.rows.some((x) => x.id === f.id) ? { ...f, skipRefill: plan.skip } : f)) : c.funds }));
    setLastPoint(today); setStart("choose"); setImpInfo(null);
    if (moves.length) showRecap([{ k: "Fondi e Stelle", v: plan.tot }, { k: "Riserva", v: -plan.tot }], plan.skip ? `la ricarica del ${dayShort(plan.skip)} salta` : null);
    else toast("Tutto pronto: i dati importati sono al loro posto");
  };
  const startDemo = () => {
    const s = demoState();
    setCfg(s.cfg); setTxs(s.txs); setLastPoint(s.lastPoint); setLastRefill(s.lastRefill);
    toast("Dati di prova: esplora liberamente, esci dalla fascia in alto");
  };
  const exitDemo = () => push({ type: "confirm", title: "Uscire dai dati di prova?", saved: false,
    text: "Si cancella tutto e torni alla prima schermata, per cominciare con i tuoi dati.", a: "Esci e azzera", onA: () => act.reset() });
  const cancelImportStart = () => { setCfg({ ...DEFAULT_CFG }); setTxs([]); setLastPoint(null); setLastRefill(null); setImpInfo(null); setStart("choose"); };
  const bkDue = backupDue(cfg.backup);
  /* plancia: Mese per mese e' il foglio "dist" della pila, disegnato a tutta
     larghezza al posto dei riquadri (cosi' resta aperto cambiando misura) */
  const deck = wide && loaded && cfg.onboarded;
  const hasDist = (sh) => { for (let x = sh; x; x = x.prev) if (x.type === "dist") return true; return false; };
  const mpm = deck && hasDist(sheet);
  const topSheet = deck && sheet && sheet.type === "dist" ? null : sheet;
  const toggleMpm = () => { if (mpm) { MPM_MEM = null; setSheet(null); } else push({ type: "dist" }); };
  const escRef = useRef(null);
  escRef.current = () => {   /* Esc, solo nella plancia: chiude quello che sta sopra, un passo alla volta */
    if (!deck) return;
    if (help != null) setHelp(null);
    else if (topSheet) { if (topSheet.type === "search") SEARCH_MEM = null; close(); }
    else if (mpm) toggleMpm();
    else if (deck && focus) setFocus(null);
    else if (deck && pick) { setPick(null); if (P.gran === "m") P.setSel(null); }
  };
  useEffect(() => {
    const on = (e) => { if (e.key === "Escape" && !e.defaultPrevented) escRef.current(); };
    document.addEventListener("keydown", on);
    return () => document.removeEventListener("keydown", on);
  }, []);
  const syncBtn = loaded && dbx.ready() ? <button className="icobtn sincro" aria-label={"Sincronizzazione: " + syncStatus(syncInfo, syncRun)[1]} title={"Sincronizzazione: " + syncStatus(syncInfo, syncRun)[1]}
    onClick={() => act.syncTap()}><SyncIcon stato={syncStatus(syncInfo, syncRun)[0]} /></button> : null;
  const setBtn = <button className={"icobtn" + (bkDue ? " dot" : "")} aria-label="Impostazioni" onClick={() => push({ type: "settings" })}><Settings size={19} /></button>;
  const demoBtn = cfg.demo && loaded ? <button className="demob" onClick={exitDemo}><FlaskConical size={13} /> Dati di prova <X size={13} /></button> : null;
  const sheets = {
    add: () => <AddSheet cfg={cfg} E={E} txs={txs} freq={freq} fundId={sheet.fundId} onSave={onSaveTx} open={push} onClose={close} />,
    fund: () => <FundSheet id={sheet.id} cfg={cfg} E={E} F={F} txs={txs} act={act} open={push} onClose={close} />,
    move: () => <MoveSheet id={sheet.id} dir={sheet.dir} cfg={cfg} E={E} act={act} onClose={close} />,
    fundEdit: () => <FundEditSheet id={sheet.id} draft={sheet.draft} star={sheet.star} convert={sheet.convert} have={sheet.id ? E.bal[sheet.id] || 0 : 0} res={E.res} cfg={cfg} act={act} onClose={close} />,
    reserve: () => <ReserveSheet E={E} open={push} onClose={close} />,
    point: () => <PointSheet cfg={cfg} E={E} act={act} onPoint={onPoint} onClose={close} preset={sheet.preset} presetNote={sheet.presetNote} />,
    plan: () => <PlanSheet cfg={cfg} F={F} act={act} open={push} onClose={close} />,
    incomeEdit: () => <IncomeEditSheet id={sheet.id} cfg={cfg} act={act} onClose={close} />,
    fixedEdit: () => <FixedEditSheet id={sheet.id} cfg={cfg} act={act} onClose={close} />,
    export: () => <ExportSheet txs={txs} act={act} onClose={close} />,
    search: () => <SearchSheet cfg={cfg} txs={txs} test={sheet.test} long={sheet.long} voce={sheet.voce} open={push} onClose={close} />,
    dist: () => <DistSheet cfg={cfg} F={F} E={E} txs={txs} act={act} open={push} onClose={close} />,
    over: () => <OverSheet id={sheet.id} ym={sheet.ym} cfg={cfg} F={F} act={act} onClose={close} />,
    starNew: () => <StarNewSheet act={act} swap={swap} onClose={close} />,
    cometItem: () => <CometItemSheet id={sheet.id} cfg={cfg} E={E} act={act} onClose={close} />,
    incomeFix: () => <IncomeFixSheet txId={sheet.txId} cfg={cfg} txs={txs} act={act} onClose={close} />,
    incasso: () => <IncassoSheet id={sheet.id} cfg={cfg} txs={txs} act={act} onClose={close} />,
    settings: () => <SettingsSheet cfg={cfg} act={act} open={push} onHelp={setHelp} onClose={close} secHdr={secHdr} syncInfo={syncInfo && { ...syncInfo, run: syncRun }} syncFocus={sheet.sync} />,
    sec: () => <SecSheet mode={sheet.mode} hdr={secHdr} act={act} onClose={close} />,
    import: () => <ImportSheet data={sheet.data} info={sheet.info} app={{ cfg, txs, lastRefill }} act={act}
      onPoint={(preset, presetNote) => setSheet({ type: "point", preset, presetNote })} onClose={close} />,
    fundEnd: () => <EndFundSheet id={sheet.id} cfg={cfg} E={E} txs={txs} act={act} onClose={close}
      onDone={() => setSheet((sh) => { let x = sh ? sh.prev : null; if (x && x.type === "fund" && x.id === sh.id) x = x.prev || null; return x || null; })} />,
    cat: () => <CatSheet kind={sheet.kind} id={sheet.id} name={sheet.name} test={sheet.test} long={sheet.long} txs={txs} open={push} onClose={close} />,
    confirm: () => <ConfirmSheet title={sheet.title} text={sheet.text} a={sheet.a} b={sheet.b} bDanger={sheet.bDanger} onClose={close}
      onPick={(k) => { (k === "a" ? sheet.onA : sheet.onB)(); if (sheet.saved !== false) toast("Salvato");
        setSheet((sh) => { let x = sh; for (let i = 0; i < (sheet.pops || 1); i++) x = x ? x.prev : null; return x || null; }); }} />,
    tx: () => (selTx ? <TxSheet t={selTx} cfg={cfg} act={act} onDelete={onDeleteTx} onAlloc={(id) => push({ type: "alloc", txId: id })} onFix={(id) => swap({ type: "incomeFix", txId: id })} onClose={close} /> : null),
    alloc: () => <AllocSheet txId={sheet.txId} cfg={cfg} E={E} txs={txs} act={act} onClose={close} />,
  };

  return (
    <HelpCtx.Provider value={helpCtx}>
    <div className="shell">
      <style>{CSS}</style>
      <div className={"app" + (cfg.hide ? " hide" : "") + (deck ? " wide" : "")}>
        {splash && <Splash onSkip={() => setSplash(false)} ready={loaded || locked} />}
        {locked && !splash && secHdr && <LockScreen hdr={secHdr} onUnlock={unlock} onReset={resetFromLock} />}
        {first && start === "choose" && <StartScreen onGuided={() => setStart("guided")} onFile={importStart} onDemo={startDemo} syncRun={syncRun}
          onDropbox={dbx.ready() ? () => (syncInfo && syncInfo.refresh ? act.syncNow(false) : act.syncOn()) : null} />}
        {first && start === "point" && impInfo && <ImportPoint cfg={cfg} E={E} info={impInfo} onDone={finishImportStart} onBack={cancelImportStart} />}
        {showOb && <Onboarding cfg0={null} refillLabel={refillLabel} startMode={cfg.startMode} onDone={finishOnboarding}
          onBack={() => setStart("choose")} />}
        {deck ? (
          <main className="deckwrap" key="plancia">
            <Deck cfg={cfg} E={E} F={F} txs={txs} freq={freq} lastPoint={lastPoint} lastRefill={lastRefill} act={act} push={push} P={P} V={V}
              focus={focus} setFocus={setFocus} pick={pick} setPick={setPick} mpm={mpm} onMpm={toggleMpm} toast={toast}
              bar={{ sync: syncBtn, settings: setBtn, demo: demoBtn }} />
          </main>
        ) : (
          <React.Fragment key="colonna">
            <header className="topbar">
              <span className="wordmark">sestante</span>
              {demoBtn}
              <div className="grow" />
              {syncBtn}
              {setBtn}
            </header>
            <main className="content" ref={mainRef}>
              {!loaded ? null : tab === "past" ? <PastView P={P} cfg={cfg} act={act} open={push} />
                : tab === "present" ? <PresentView cfg={cfg} E={E} F={F} txs={txs} freq={freq} lastPoint={lastPoint} lastRefill={lastRefill} act={act} open={push} />
                : <FutureView V={V} cfg={cfg} E={E} F={F} act={act} open={push} />}
            </main>
            <nav className="bnav">
              <div className="nbwrap">
                {PANES.map(([k, l, I]) => (
                  <button key={k} className={"nb" + (tab === k ? " on" : "")} aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)}><I size={18} strokeWidth={1.9} /><span>{l}</span></button>
                ))}
              </div>
              <button className="addb" aria-label="Nuova spesa o entrata" onClick={() => push({ type: "add" })}><Plus size={26} /></button>
            </nav>
          </React.Fragment>
        )}
        {topSheet && sheets[topSheet.type] && sheets[topSheet.type]()}
        {help != null && <HelpSheet focus={help || "riserva"} onClose={() => setHelp(null)} />}
        {recap ? <Recap data={recap} /> : <Toasts items={toasts} onUndo={runUndo} />}
        <div className="hintlayer" ref={hintHost} />
      </div>
    </div>
    </HelpCtx.Provider>
  );
}
