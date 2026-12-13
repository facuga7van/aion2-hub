import { $, esc, gameLang, announce } from './core.js';
await new Promise(r => { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./personaje-genus.css', import.meta.url).href, onload: r, onerror: r }), pj = document.querySelector('link[href$="personaje.css"]'); pj ? pj.after(l) : document.head.append(l); });
let X;                                         // {nf, KIND_ES} que pasa personaje.js
export const init = ctx => { X = ctx; };
/* ---------- datos ---------- */
let P = null, D = null;
export const load = () => P ||= fetch(new URL('./genus.json', import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
.then(d => D = d, e => { P = null; throw e; });
const PRI = {
pve: {
a: [['weapondamage', 17, 20], ['fixingdamage', 13, 16], ['pveadddamage', 17, 20], ['bossnpcadddamage', 17, 20]],
m: [['pveamplifydamage', 3.3, 4], ['amplifyalldamage', 2.5, 3], ['amplifyweapondamage', 2.5, 3], ['amplifycriticaldamage', 2.5, 3],
['additionalhitrate', 2.5, 3], ['perfect', 2.5, 3], ['amplifyfrontattack', 2.5, 3], ['amplifybackattack', 2.5, 3], ['hardhit', 2.5, 3]],
p: [['critical', 25, 30], ['accuracy', 33, 40], ['pveaccuracy', 42, 50]],
d: [['maxhpratio', 1.3, 1.6]],
x: [['pvedecreasedamage', 3.3, 4], ['decreasedamage', 2.5, 3], ['ironwall', 2.5, 3]],
},
pvp: {
a: [['fixingdamage', 13, 16], ['weapondamage', 17, 20]],
m: [['amplifyalldamage', 2.5, 3], ['ignoreironwall', 2.5, 3]],
p: [['accuracy', 33, 40], ['critical', 25, 30]],
d: [['maxhpratio', 1.3, 1.6]],
x: [['decreaseweapondamage', 2.5, 3], ['decreasedamage', 2.5, 3], ['ironwall', 2.5, 3]],
},
};
const FIRST = { trans: ['amplifyfrontattack', 'amplifybackattack'], special: ['hardhit'] };
export const LOCK_ORDER = [4, 1, 5, 7, 3, 6, 9, 2, 8];      // orden de las guías: lo que más pesa primero
const TYPE_ES = { a: 'ataque', d: 'defensa', p: 'precisión', m: 'daño', x: 'aguante' };
/* ---------- cuentas (exportadas para los tests) ---------- */
export function rules(D, g, kind) {
const k = kind === 'pvp' ? 'pvp' : 'pve', out = {};
for (const [t, l] of Object.entries(PRI[k])) {
let r = l.filter(([s]) => D.boards[g].pool[t][s]);
if (k === 'pve' && t === 'm' && FIRST[g]) r = [...r.filter(([s]) => FIRST[g].includes(s)), ...r.filter(([s]) => !FIRST[g].includes(s))];
out[t] = r;
}
return out;
}
const pct = (D, s) => D.stats[s][3] === 1;
export const toRaw = (D, s, v) => pct(D, s) ? Math.round(v * 100) : v;          // los % vienen ×100 en los datos
const ODDS = D => D.odds[10];                                                    // la lista es para el nivel 10 (donde se bloquea)
export function chance(D, g, t, s, from) {
let p = 0;
for (const [gr, mn, mx, q] of D.boards[g].pool[t][s] || []) if (from <= mx) p += ODDS(D)[gr - 1] / 100 * q * (mx - Math.max(mn, from) + 1) / (mx - mn + 1);
return p;
}
export function worth(D, g, t, s) {
const rows = D.boards[g].pool[t][s] || [], up = rows.filter(([gr]) => gr >= 4);
return { from: up.length ? Math.min(...up.map(r => r[1])) : null, p: up.reduce((p, [gr, , , q]) => p + ODDS(D)[gr - 1] / 100 * q, 0) };
}
export function cost(D, open, locks) {
const [c, k] = D.cost.slot, [lc, lk] = D.cost.lock[locks], n = open - locks;
return { c: c * n + lc, k: k * n + lk, exp: 100 * n };
}
/* ---------- formato ---------- */
const en = () => gameLang() === 'en';
const num = (v, d = 2) => new Intl.NumberFormat('es-AR', { maximumFractionDigits: d }).format(v);
const nm = (D, s) => esc(D.stats[s][en() ? 2 : 1]);
const bname = (D, g) => esc(D.boards[g][en() ? 'en' : 'es']);
const val = (D, s, raw) => pct(D, s) ? `${num(raw / 100)}%` : num(raw);
const shown = (D, s, v) => pct(D, s) ? `${num(v)}%` : num(v);
const oneIn = p => p > 0 ? `1 de cada ${num(Math.max(1, Math.round(1 / p)), 0)}` : 'no sale';
/* ---------- vista ---------- */
let BOARD = null;                              // tablero elegido (se recuerda mientras la página está abierta)
export function view(x, c, { kind }) { paint(x, D, kind); }
function paint(x, D, kind) {
const g = BOARD && D.boards[BOARD] ? BOARD : D.order[0], R = rules(D, g, kind);
const note = kind === 'support' ? '<p class="gn-note">No hay guía de genus para healer: va la de Estándar.</p>' : '';
x.innerHTML = `<section class="pj-sec gn" aria-labelledby="gn-h"><h2 id="gn-h" class="sr">Genus</h2>
<div class="gn-top"><p class="pj-vd">Qué buscar en cada casilla de <b>${bname(D, g)}</b></p>
<p class="gn-sub">Cuando una casilla saca algo de su lista en <b>Bloqueala</b> o más, bloqueala y seguí tirando las otras. Con <b>Ideal</b>, ya no la tocás más.
Antes del nivel 9 no bloquees: subir es la meta.</p>${note}</div>
<div class="gn-bds" role="group" aria-label="Tableros">${D.order.map(k => `<button type="button" class="gn-bd${k === g ? ' on' : ''}" data-gnb="${k}" aria-pressed="${k === g}"><b>${bname(D, k)}</b></button>`).join('')}</div>
<h3 class="pj-sh3">${bname(D, g)}: en el orden en que conviene bloquear<small>${X.KIND_ES[kind] || 'Estándar'}</small></h3>
<ol class="gn-l">${LOCK_ORDER.map(n => slot(D, g, n, R)).join('')}</ol>
<div class="gn-foot"><p>Las chances son por análisis, en nivel 10. Las de Ideal son estimadas: suponen que dentro de cada grado sale cualquier valor igual.</p>
<p>Cada bloqueo encarece la análisis: con 1, +${num(D.cost.lock[1][0])} cristales; con 3, +${num(D.cost.lock[3][0])}; con 5, +${num(D.cost.lock[5][0])}; con 8, +${num(D.cost.lock[8][0])}. Si te sale caro, soltá las del final de la lista.</p></div></section>`;
x.onclick = e => {
if (!x.querySelector('.gn')) return;                // el panel ya muestra otra pestaña
const bd = e.target.closest('[data-gnb]');
if (bd) { BOARD = bd.dataset.gnb; paint(x, D, kind); $(`[data-gnb="${BOARD}"]`, x)?.focus(); announce(`Tablero ${D.boards[BOARD][en() ? 'en' : 'es']}`); }
};
}
function slot(D, g, n, R) {
const t = D.types[n - 1], L = R[t];
const body = L.length ? `<div class="gn-t" role="table" aria-label="Casilla ${n}">
<div class="gn-tr gn-th" role="row"><span role="columnheader">Stat</span><span role="columnheader">Bloqueala</span><span role="columnheader">Ideal</span></div>
${L.map(([s, ideal, top]) => { const w = worth(D, g, t, s); return `<div class="gn-tr" role="row">
<span role="cell" class="gn-s">${nm(D, s)}</span>
<span role="cell" class="gn-w">${w.from == null ? '—' : `<span><b>${val(D, s, w.from)}</b> o más</span><small>Único o Heroico · ${oneIn(w.p)}</small>`}</span>
<span role="cell" class="gn-i"><span><b>${shown(D, s, ideal)}</b> o más</span><small>tope ${shown(D, s, top)} · ${oneIn(chance(D, g, t, s, toRaw(D, s, ideal)))}</small></span></div>`; }).join('')}</div>`
: '<p class="gn-note">Nada de esta casilla le suma a tu build: no la bloquees.</p>';
return `<li class="gn-r"><h4 class="gn-h"><span class="gn-n">${n}</span>Casilla ${n} · ${TYPE_ES[t]}</h4>${body}</li>`;
}
