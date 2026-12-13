import { $, $$, esc, ico, norm, isTyping, store, toast as hubToast, hideToast, on, profile, registerKey, nextOcc, currentOcc, isLive, statusText, fmtLeft, leftNext, fmtClock, bind, bellButton, gname, galt, gameLang } from './core.js';
const D = JSON.parse($('#pets-data').textContent);
const ALL = D.pets, BY = new Map(ALL.map(p => [p.id, p]));
document.addEventListener('contentvisibilityautostatechange', e => { if (e.skipped) for (const a of e.target.getAnimations({ subtree: true })) a.finish(); }, true);
const G = D.genus;
const PLE = Object.fromEntries(Object.entries(D.dungeons).map(([k, d]) => [k, d.en]));  // lugar ES -> EN
for (const p of ALL) for (const r of p.routes) if (r.placeEn) PLE[r.place] = r.placeEn;
const PN = p => gname({ name: p.name, nameEn: p.en });
const ALT = o => gameLang() === 'en' ? galt(o) : '';
const MOB = r => gname(r, 'mob');
const PLACE = k => gname({ name: k, nameEn: PLE[k] });
const GSLUG = { feral: 'fera', intellect: 'cogni', nature: 'natura', trans: 'varian', special: 'especial' };
const mq = q => matchMedia(q).matches;
const RM = mq('(prefers-reduced-motion: reduce)');
const nv = l => l[0] === l[1] ? `${l[0]}` : `${l[0]}-${l[1]}`;
const num = n => n.toLocaleString('es-AR');
const pct = x => num(+x.toPrecision(2));
const fecha = iso => iso.split('-').reverse().join('/');
const ls = { get: store.get, set: store.set };  // core.store: si no se puede guardar, aparece el aviso rojo del hub
const idle = f => (window.requestIdleCallback || setTimeout)(f, { timeout: 2500 });
const album = $('#album'), dlg = $('#ficha'), fBody = $('#fBody');
const CARD = new Map($$('.pcard', album).map(c => [c.dataset.id, c]));
const imgUrl = (id, s = 256) => `assets/p/${id}-${s}.webp`;
const toast = (html, ms = 3600, fn, label = 'Deshacer') => hubToast(html, { ms, action: fn ? { label, run: fn } : null });
/* ---------- facción: Elyos (default, como el Bestiario) o Asmodian ---------- */
const facOf = () => profile().faccion === 'asmodian' ? 'asmodian' : 'elyos';
let FAC = facOf();
const inF = p => p.f.includes(D.fac[FAC].k);  // esquiva para tu facción (la lista del Bestiario)
const SK = 'hub-pets-sin-especiales';
let SIN = !!ls.get(SK, false);
if (SIN && new URLSearchParams(location.search).get('genus') === 'especial') { SIN = false; ls.set(SK, false); }
const isSp = p => SIN && p.genusKey === 'special';
const vis = p => !isSp(p);
const PETS = ALL.filter(vis);  // se reemplaza en el lugar con el toggle (coleccion.js guarda la referencia)
let N = PETS.length;
const catLabel = c => c.label[D.fac[FAC].k];
const FNAME = { elyos: 'Elyos', asmodian: 'Asmodian', abismo: 'Abismo' };
const zoneTxt = z => z !== 'abismo' && z !== FAC ? ` (zona ${FNAME[z]})` : '';
const far = r => !!r.zone && r.zone !== FAC && r.zone !== 'abismo';  // ruta fuera de tu mapa (Grieta o territorio enemigo)
const cico = k => /^(alt|ver)/.test(k) ? (k.startsWith(D.fac[FAC].rc) ? 'c-grieta' : 'c-mapa') + (k.endsWith('_dg') ? '_dg' : '') : 'c-' + k;
const ftxt = el => { const c = el.cloneNode(true); c.querySelectorAll((FAC === 'asmodian' ? '.fe' : '.fa') + (gameLang() === 'en' ? ',.n-es' : ',.n-en')).forEach(x => x.remove()); return c.textContent; };
const RID = { verteron: '1010', altgard: '1110' };
const inReg = (p, r) => r === 'abismo' ? p.routes.some(x => x.zone === 'abismo') : r === 'grieta' ? inF(p) && p.cat.startsWith(D.fac[FAC].rc)
: r === 'dungeon' ? p.routes.some(x => x.kind === 'dungeon') : r === 'cofre' ? p.cat === 'cofre' : p.routes.some(x => x.regionId === RID[r]);
/* ---------- colección (mismo formato del Bestiario en pets-owned / pets-level) ---------- */
const owned = new Set((ls.get('pets-owned', []) || []).map(String));
const level = ls.get('pets-level', {}) || {};
function save() {
if (!(ls.set('pets-owned', [...owned]) & ls.set('pets-level', level))) { toast('Tu colección no se está guardando en este navegador.', 15000, () => col().then(m => m.act('exCopy')), 'Copiar link de respaldo'); return; }
ls.set('pets-dirty', Date.now()); dirtyUI();
if (!document.querySelector('dialog.rq[open]')) nudge();  // en la Carga rápida, el aviso del respaldo espera a "Listo"
}
const isMax = id => owned.has(id) && level[id] === 3;
const ownN = () => PETS.filter(p => owned.has(p.id)).length;
for (const p of ALL) {
const cat = D.cats.find(c => c.key === p.cat);
p.hay = norm([p.name, p.en, p.genus, ...Object.values(cat.label), $('.ch', CARD.get(p.id)).textContent,
...p.routes.flatMap(r => [r.mob, r.mobEn, r.place, r.placeEn, r.note, r.shop, r.kind === 'fboss' && 'jefe boss de campo']),
...p.chests.flatMap(c => [c.name, c.en])].filter(Boolean).join(' '));
p.words = [...new Set(p.hay.split(/[^a-z0-9]+/).filter(w => w.length > 2))];
p.nm = norm(p.name + ' ' + p.en);
}
const STOP = new Set('nv nivel niv lvl level de del la el en los las y con'.split(' '));
function osa(a, b) {
const d = [];
for (let i = 0; i <= a.length; i++) {
d[i] = [i];
for (let j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]),
i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 99) : j;
}
return d[a.length][b.length];
}
let TOK = [], fuzzy = false;
const setQ = raw => { F.qRaw = raw; F.q = norm(raw.trim()); TOK = F.q.split(/\s+/).filter(t => t && !STOP.has(t)); fuzzy = false; };
const hit = (p, t) => /^\d+$/.test(t) ? p.routes.some(r => r.lvl && +t >= r.lvl[0] && +t <= r.lvl[1]) : p.hay.includes(t) ||
(fuzzy && t.length > 3 && p.words.some(w => osa(t, w) < 2 || osa(t, w.slice(0, t.length)) < 2));
const rank = p => p.nm.startsWith(F.q) ? 0 : TOK.every(t => p.nm.includes(t)) ? 1 : 2;
const today = (() => { const t = new Date(); return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()); })();
const daysTo = iso => { const [y, m, d] = iso.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - today) / 864e5); };
$$('.fu .shop[data-until],.pcard[data-until]').forEach(li => li.classList.toggle('exp', daysTo(li.dataset.until) < 0));
const dead = p => !p.routes.some(r => r.kind !== 'shop');
/* ---------- filtros ---------- */
const U = new URLSearchParams(location.search);
const F = { q: '', qRaw: U.get('q') || '', ver: U.get('ver') || '', genus: U.get('genus') || '', reg: U.get('reg') || '', esq: U.get('esq') === '1', group: U.get('agrupar') || '', vista: U.get('vista') || '' };
if (!['', 'faltan', 'subir', 'completas'].includes(F.ver)) F.ver = '';
const qIn = $('#q'), selG = $('#fGenus'), selR = $('#fReg'), selGr = $('#fGroup');
setQ(F.qRaw);
qIn.value = F.qRaw; selG.value = F.genus; selR.value = F.reg; selGr.value = F.group;
F.genus = selG.value; F.reg = selR.value; F.group = selGr.value;
function match(p) {
if (isSp(p)) return false;
if (F.esq && !inF(p)) return false;
if (F.reg && !inReg(p, F.reg)) return false;
if (F.genus && GSLUG[p.genusKey] !== F.genus) return false;
const o = owned.has(p.id), m = isMax(p.id);
if (F.ver === 'faltan' && o) return false;
if (F.ver === 'subir' && (!o || m)) return false;
if (F.ver === 'completas' && !m) return false;
return TOK.every(t => hit(p, t));
}
const EMPTY = { faltan: 'Las tenés todas. Daeva completo.', subir: 'Todas las que tenés están al máximo.', completas: 'Todavía ninguna al máximo. Subí la primera.' };
function apply() {
let n = 0;
for (const [id, c] of CARD) { const ok = match(BY.get(id)); c.hidden = !ok; n += ok; }
if (!n && TOK.length && !fuzzy) { fuzzy = true; return apply(); }  // un error de tipeo por palabra ("dudka" -> Duduka)
album.classList.toggle('flat', !!TOK.length);
for (const [id, c] of CARD) c.style.order = TOK.length && !c.hidden ? rank(BY.get(id)) : '';
const sug = $('#sug');
sug.hidden = n || !TOK.length;
if (!sug.hidden) sug.innerHTML = '¿Quisiste decir ' + PETS.map(p => [TOK.reduce((a, t) => a + Math.min(9, ...p.nm.split(' ').map(w => osa(t, w))), 0), p])
.sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, p]) => `<a href="#pet-${p.id}">${esc(PN(p))}</a>`).join(', ') + '?';
const free = !TOK.length && !F.genus && !F.reg && !F.esq && !F.ver;
for (const s of $$('.cap', album)) s.hidden = !s.querySelector('.pcard:not([hidden])') && !(free && s.querySelector('.also'));
album.dataset.ver = F.ver;
album.dataset.view = F.vista === 'lista' ? 'lista' : 'album';
album.dataset.grp = F.group || 'genus';   // agrupado por genus, el capítulo ya dice el genus: la carta no lo repite (CSS)
const onlySeg = !TOK.length && !F.genus && !F.reg && !F.esq;
$('#vacio').hidden = n > 0;
$('#vacioT').textContent = onlySeg && EMPTY[F.ver] ? (F.ver === 'subir' && !owned.size ? 'Todavía ninguna. Marcá la primera.' : EMPTY[F.ver]) : 'Nada con esos filtros.';
$('#limpiar').hidden = onlySeg && !!EMPTY[F.ver];
const cu = $('#cuenta'); cu.hidden = n === N;
if (!cu.hidden) cu.innerHTML = `Mostrando <b>${n}</b> de ${N}` + (fuzzy && n ? ' (parecidas)' : '');
for (const b of $$('#ver button')) b.setAttribute('aria-pressed', b.dataset.v === F.ver);
for (const b of $$('#vista button')) b.setAttribute('aria-pressed', b.dataset.vista === F.vista);
$('#esq').setAttribute('aria-pressed', F.esq);
$('#faltan').setAttribute('aria-pressed', F.ver === 'faltan');
album.toggleAttribute('data-esq', F.esq);
const nf = [F.ver && F.ver !== 'faltan', F.genus, F.group, F.esq, SIN].filter(Boolean).length;
$('#filN').hidden = !nf; $('#filN').textContent = nf;
selG.classList.toggle('on', !!F.genus); selR.classList.toggle('on', !!F.reg); selGr.classList.toggle('on', !!F.group);
const u = new URLSearchParams();
if (F.qRaw.trim()) u.set('q', F.qRaw.trim());
for (const [k, v] of [['ver', F.ver], ['genus', F.genus], ['reg', F.reg], ['esq', F.esq ? '1' : ''], ['agrupar', F.group], ['vista', F.vista]]) if (v) u.set(k, v);
const s = u.toString();
history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash);
}
/* ---------- agrupar: mueve los nodos, nunca re-renderiza las cards ---------- */
const SECTIONS = new Map([...$$('.cap', album), ...$$('.cap', $('#capsFuente').content)].map(s => { s._ids = $$('.pcard', s).map(c => c.dataset.id); return [s.dataset.key, s]; }));
const ROMAN = 'I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII'.split(' ');
function fieldReg() {
const out = {}, n = {}, rift = D.fac[FAC].riftName;
for (const p of PETS) for (const r of p.routes) if (r.kind === 'field' || r.kind === 'fboss') { out[r.place] ||= r; n[r.place] = (n[r.place] || 0) + 1; }
const rk = r => (r.zone === FAC ? 0 : r.zone === 'abismo' ? 1 : r.place === rift ? 2 : 3) * 1e4 - n[r.place];  // dentro de cada grupo, la que más pets tiene
const info = r => r.zone === FAC ? ['mapa', `Tu mapa (${FNAME[FAC]}).`] : r.zone === 'abismo' ? ['comun', 'Abismo: de las dos facciones.']
: r.place === rift ? ['grieta', `Zona ${FNAME[r.zone]}: entrás por la Grieta.`] : ['worldboss', `Zona ${FNAME[r.zone]}: territorio enemigo, solo jefe de campo.`];
return Object.fromEntries(Object.values(out).sort((a, b) => rk(a) - rk(b)).map(r => [r.place, info(r)]));
}
const SHOP = 'Tienda, pase o evento', CHESTS = 'Solo cofres', UNID = 'Instancia sin identificar';
function places(p) {
const out = p.routes.filter(r => r.kind === 'field' || r.kind === 'fboss').sort((a, b) => far(a) - far(b) || b.spawns - a.spawns).map(r => r.place);
for (const r of p.routes) if (r.kind === 'dungeon') out.push(r.unidentified ? UNID : r.place);
if (p.routes.some(r => r.kind === 'shop')) out.push(SHOP);
return [...new Set(out.length ? out : [CHESTS])];
}
function groups(mode) {
if (mode === 'lugar') {
const FR = fieldReg(), m = new Map(), also = new Map();
for (const p of PETS) {
const [first, ...rest] = places(p);
(m.get(first) || m.set(first, []).get(first)).push(p.id);
for (const r of rest) (also.get(r) || also.set(r, []).get(r)).push(p.id);
}
const rk = k => FR[k] ? Object.keys(FR).indexOf(k) : k === UNID ? 900 : k === SHOP ? 901 : k === CHESTS ? 902 : 10;
return [...new Set([...m.keys(), ...also.keys()])].sort((a, b) => rk(a) - rk(b) || (m.get(b)?.length || 0) - (m.get(a)?.length || 0) || a.localeCompare(b)).map(k => {
const dg = D.dungeons[k];
const kind = FR[k] ? FR[k][0] : dg ? 'dungeon' : k === CHESTS || k === SHOP ? 'cofre' : '';
let line = FR[k]?.[1] || (dg ? `${dg.type === 'raid' ? 'Raid' : 'Mazmorra de grupo'} · ${dg.modes.length} dificultad${dg.modes.length > 1 ? 'es' : ''} en los datos.` :
k === SHOP ? 'Atelier, Daeva Pass, mercaderes y eventos.' : k === CHESTS ? 'Sin ruta fija: solo cofres de mascota.' : 'Los datos no dicen en qué mazmorra aparecen.');
const a = also.get(k);
if (a) line += `<span class="also"><br>También acá: ${a.map(id => `<a href="#pet-${id}">${esc(PN(BY.get(id)))}</a>`).join('')}</span>`;
return { key: 'lugar:' + FAC + ':' + k, title: PLACE(k), icon: k === SHOP ? 'i-shop' : k === UNID ? 'i-help' : 'c-' + kind, color: kind ? `var(--c-${kind})` : 'var(--niebla)', line, ids: m.get(k) || [] };
});
}
if (mode === 'fuente') return D.cats.map(c => ({ key: 'cat:' + c.key, ids: ALL.filter(p => p.cat === c.key).map(p => p.id) }));
const az = (a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' });  // dentro del genus, por nombre (igual que el build)
return D.genusOrder.map(g => ({ key: 'genus:' + g, ids: ALL.filter(p => p.genusKey === g).sort(az).map(p => p.id) }));  // la de arranque: las secciones las arma el build
}
function regroup() {
const frag = document.createDocumentFragment();
groups(F.group).forEach((g, i) => {
let s = SECTIONS.get(g.key);
if (!s) {
s = document.createElement('section');
s.className = 'cap'; s.dataset.key = g.key; s.style.setProperty('--c', g.color);
s.innerHTML = `<header class="cap-h"><span class="cap-n">${ROMAN[i] || ''}</span>${ico(g.icon, 'cap-i')}<div class="cap-t"><h2>${esc(g.title)}</h2><p>${g.line}</p></div>` +
`<div class="cap-p"><span class="cap-x"><b>0</b>/${g.ids.length}</span><span class="bar"><i></i></span></div></header><div class="grid"></div>`;
SECTIONS.set(g.key, s);
}
s._ids = g.ids;
if (g.key.startsWith('lugar:')) $('.cap-n', s).textContent = ROMAN[i] || '';  // los capítulos traen del build su número por facción
const grid = $('.grid', s);
for (const id of g.ids) grid.append(CARD.get(id));
frag.append(s);
});
$$('.cap', album).forEach(s => s.remove());
album.insertBefore(frag, $('#vacio'));
counts();
}
/* ---------- estado visual de la colección ---------- */
const plumas = new Map($$('#plumaje a').map(a => [a.dataset.id, a]));
function paint(id) {
const c = CARD.get(id), o = owned.has(id), lv = level[id] || 0;
if (!c) return;
c.classList.toggle('own', o); c.classList.toggle('max', o && lv === 3);
lv && o ? c.dataset.lv = lv : delete c.dataset.lv;
$('.sello input', c).checked = o;
const a = plumas.get(id);
a.classList.toggle('o', o && lv !== 3); a.classList.toggle('m', o && lv === 3);
}
function counts() {
const own = ownN(), mx = PETS.filter(p => isMax(p.id)).length;
$('#hOwn').textContent = own; $('#hMax').textContent = mx;
for (const s of SECTIONS.values()) {
const ids = s._ids.filter(id => vis(BY.get(id))), o = ids.filter(id => owned.has(id)).length;
$('.cap-x', s).innerHTML = `<b>${o}</b>/${ids.length}`;
$('.bar i', s).style.setProperty('--w', (ids.length ? o / ids.length * 100 : 0) + '%');
$('.cap-p', s).hidden = !ids.length;
}
const opt = (sel, key, label, ids) => { const o = sel.querySelector(`option[value="${key}"]`); if (o) o.textContent = `${label} ${ids.filter(id => owned.has(id)).length}/${ids.length}`; };
for (const g of D.genusOrder) opt(selG, GSLUG[g], G[g].label, ALL.filter(p => p.genusKey === g).map(p => p.id));  // Especial cuenta aunque esté oculta
for (const o of selR.options) if (o.value) opt(selR, o.value, o.value === 'grieta' ? `Grieta (${D.fac[FAC].riftName})` : o.textContent.replace(/ \d+\/\d+$/, ''), PETS.filter(p => inReg(p, o.value)).map(p => p.id));
for (const c of $$('#genus .gcard')) {  // guía: "Tenés X de Y" por genus (Especial cuenta aunque esté oculta, como el selector)
const ids = ALL.filter(p => p.genusKey === c.dataset.g).map(p => p.id), o = ids.filter(id => owned.has(id)).length;
$('.gcount', c).textContent = owned.size ? `Tenés ${o} de ${ids.length} · ${ids.filter(isMax).length} al máximo` : `${ids.length} pets`;
}
colM?.syncExport();
document.documentElement.toggleAttribute('data-pnew', !owned.size);  // primer paso (el HTML lo pone antes de pintar, sin saltos)
dirtyUI();
if (plan) plan.refresh(); else planTabs();  // sin el mapa montado, las pestañas igual llevan la cuenta (y la facción)
shop();   // la Tienda, si está a la vista (si no, se arma al abrirla)
}
function refresh(id) { paint(id); counts(); if (id === presaId) presaLabel(); }
function refreshAll() { for (const id of CARD.keys()) paint(id); counts(); presaLabel(); if (dlg.open && cur) renderFicha(BY.get(cur), true); }
function setOwned(id, on, lv) {
if (on) { owned.add(id); if (lv) level[id] = lv; } else owned.delete(id);
save(); refresh(id);
}
/* ---------- sello en la grilla: no re-renderiza (no se pierde el foco) ---------- */
album.addEventListener('change', e => {
const cb = e.target.closest('.sello input'); if (!cb) return;
const id = cb.dataset.id, c = CARD.get(id);
setOwned(id, cb.checked);
if (cb.checked && !RM) { c.classList.remove('stamp'); void c.offsetWidth; c.classList.add('stamp'); }
if (!match(BY.get(id))) setTimeout(() => {
if (match(BY.get(id))) return;
const vis = $$('.pcard:not([hidden])', album), i = vis.indexOf(c);
const next = vis[i + 1] || vis[i - 1];
const had = document.activeElement === cb;
apply();
if (had && next) $('.sello input', next).focus();
}, 650);
else apply();
});
/* ---------- barra ---------- */
let qT;
const first = () => $$('.pcard:not([hidden])', album).sort((a, b) => (a.style.order || 0) - (b.style.order || 0))[0];
function reveal() {
const r = first()?.getBoundingClientRect(), top = $('#barra').getBoundingClientRect().bottom;
if (r && (r.top > innerHeight - 80 || r.top < top)) album.scrollIntoView({ block: 'start' });
}
qIn.addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => { setQ(qIn.value); apply(); if (TOK.length) reveal(); }, 120); });
qIn.addEventListener('keydown', e => {
if (e.key === 'Enter') {
clearTimeout(qT); setQ(qIn.value); apply(); qIn.blur(); reveal();
const v = $$('.pcard:not([hidden])', album);
if (v.length === 1 && TOK.length) openPet(v[0].dataset.id);
} else if (e.key === 'ArrowDown' && first()) { e.preventDefault(); $('h3 a', first()).focus(); }
});
selG.addEventListener('change', () => { F.genus = selG.value; if (F.genus === 'especial' && SIN) setSin(false); else apply(); });
selR.addEventListener('change', () => { F.reg = selR.value; apply(); });
$('#esq').addEventListener('click', () => { F.esq = !F.esq; apply(); });
selGr.addEventListener('change', () => { F.group = selGr.value; regroup(); apply(); });
$('#ver').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { F.ver = b.dataset.v; apply(); } });
$('#vista').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { F.vista = b.dataset.vista; apply(); } });
$('#faltan').addEventListener('click', () => { F.ver = F.ver === 'faltan' ? '' : 'faltan'; apply(); });
const filUI = () => $('#fil').setAttribute('aria-expanded', document.documentElement.hasAttribute('data-pfil'));
$('#fil').addEventListener('click', () => { ls.set('hub-pets-filtros', +document.documentElement.toggleAttribute('data-pfil')); filUI(); });
filUI();
$('#limpiar').addEventListener('click', () => {
Object.assign(F, { ver: '', genus: '', reg: '', esq: false }); setQ(''); qIn.value = ''; selG.value = ''; selR.value = ''; apply();
});
registerKey({ key: 'f', label: 'Pets: buscar en el álbum (en la Tienda y el Mapa, ahí)', run: () => { const b = H.dataset.ptab === 'tienda' ? tq : H.dataset.ptab === 'mapa' ? $('#grQ') : (go('#album'), qIn); b.focus(); b.select(); } });
/* ---------- tilt holográfico (solo puntero fino) ---------- */
if (mq('(hover:hover) and (pointer:fine)') && !RM) {
let tc = null, raf = 0, ev;
const off = () => { if (tc) { tc.classList.remove('tilt'); tc = null; } };
const tilt = () => {
raf = 0;
const c = ev.target.closest?.('.pcard');
if (c !== tc) off();
if (!c || album.dataset.view === 'lista') return;
tc = c;
const r = c.getBoundingClientRect();
const px = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), py = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
c.classList.add('tilt');
c.style.setProperty('--ry', ((px - .5) * 12).toFixed(2) + 'deg');
c.style.setProperty('--rx', ((.5 - py) * 12).toFixed(2) + 'deg');
c.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
c.style.setProperty('--my', (py * 100).toFixed(1) + '%');
};
album.addEventListener('pointermove', e => { ev = e; raf ||= requestAnimationFrame(tilt); });
album.addEventListener('pointerleave', off);
}
/* ---------- portapapeles ---------- */
const copy = (text, msg, field) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
.then(() => (msg && toast(msg), true), () => { field?.select?.(); toast(`No pude copiar. Copialo a mano: <code>${esc(text)}</code>`, 12000); return false; });
/* ---------- próxima presa + plumaje ---------- */
const presaVit = $('#presaVit'), presaImg = $('#presaImg');
let presaId = null, bag = [];
const meta = p => !dead(p) && (!owned.has(p.id) || !isMax(p.id));
function pickPresa() {
for (let i = 0; i < 2; i++) {
while (bag.length) { const p = bag.pop(); if (p.id !== presaId && vis(p) && meta(p)) return p; }
bag = PETS.filter(meta);
for (let j = bag.length - 1; j > 0; j--) { const k = Math.random() * (j + 1) | 0; [bag[j], bag[k]] = [bag[k], bag[j]]; }
}
const all = PETS.filter(p => !dead(p) && p.id !== presaId);
return all[Math.random() * all.length | 0] || BY.get(presaId) || PETS[0];
}
function presaLabel() {
if (!presaId) return;
$('#presaLbl').textContent = !owned.has(presaId) ? 'Tu próxima presa' : !isMax(presaId) ? 'Para subir a nivel 3' : 'Daeva completo · de tu colección';
const rift = D.fac[FAC].riftName, rt = ftxt($('.rt', CARD.get(presaId)));
$('#presaRt').textContent = BY.get(presaId).cat.startsWith(D.fac[FAC].rc) && rt.startsWith(rift) ? rt.replace(rift, rift + ' (Grieta)') : rt;
$('#presaName').textContent = presaImg.alt = PN(BY.get(presaId));
}
function showPresa(p, anim) {
presaId = p.id;
presaVit.dataset.g = p.genusKey;
presaVit.classList.toggle('dk', $('.pl', CARD.get(p.id)).classList.contains('dk'));
const url = imgUrl(p.id);
if (anim && almaOn(presaVit)) A.morph(url);
else if (anim) { presaVit.classList.remove('swap'); void presaVit.offsetWidth; presaVit.classList.add('swap'); }
presaImg.src = url;
$('#presaName').href = $('#presaGo').href = '#pet-' + p.id;
presaLabel();
}
$('#otra').addEventListener('click', () => showPresa(pickPresa(), true));
const tip = $('#plumaTip');
$('#plumaje').addEventListener('pointerover', e => {
const a = e.target.closest('a'); if (!a) return;
tip.textContent = PN(BY.get(a.dataset.id)); tip.style.left = (a.offsetLeft + 1.5) + 'px'; tip.classList.add('on');
});
$('#plumaje').addEventListener('pointerleave', () => tip.classList.remove('on'));
/* ---------- ficha (dialog) ---------- */
let cur = null, mapa = null;
function sorted(p) { return p.routes.filter(r => r.kind !== 'shop').sort((a, b) => far(a) - far(b) || (b.spawns || 0) - (a.spawns || 0)); }
const SUBL = { normal: 'normal', elite: 'élite', boss: 'jefe' };
const TIP_INF = 'La mazmorra la deduje por el nivel y el número del monstruo, porque los datos no dicen en cuál aparece.';
const TIP_UNID = 'Los datos tienen el monstruo pero no dicen en qué instancia aparece.';
const MERC = { name: 'Mercader de la Nube Negra', nameEn: 'Black Cloud Merchant' };
const duda = t => `<button type="button" class="duda" data-tip="${esc(t)}" aria-label="${esc(t)}">${ico('i-help')}</button>`;
function secRutas(p) {
const o = owned.has(p.id), lv = level[p.id] || 0, s = G[p.genusKey].souls, [l2, l3] = s.levels.map(x => x.souls);
const rs = sorted(p), many = rs.filter(r => r.spawns).length > 1, top = rs.reduce((a, r) => (r.spawns || 0) > (a?.spawns || 0) ? r : a, null);
let lead;
if (!o) lead = `Necesitás <b>${s.unlock} almas</b> para desbloquearla.`;
else if (lv === 3) lead = 'Está al máximo. Si sale otra alma, no la necesitás.';
else lead = (lv === 2 ? `Para nivel 3 te faltan <b>${l3} almas</b>` : `${lv ? 'Para' : 'Si está en nivel 1, para'} nivel 3 te faltan <b>${l2 + l3} almas</b> (${l2} + ${l3})`) + '.';
const rows = rs.map((r, i) => {
const k = r.kind === 'field' ? (far(r) ? ['c-grieta', 'var(--c-grieta)'] : ['c-mapa', 'var(--c-mapa)']) : r.kind === 'fboss' ? ['c-worldboss', 'var(--c-worldboss)'] : [r.sub === 'boss' ? 'c-dboss' : 'c-dungeon', r.sub === 'boss' ? 'var(--c-dboss)' : 'var(--c-dungeon)'];
const sub = r.kind === 'fboss' ? '<span class="tag boss">jefe de campo</span>' : r.sub !== 'normal' ? `<span class="tag ${r.sub}">${SUBL[r.sub]}</span>` : '';
const where = r.kind === 'dungeon' ? (r.unidentified ? 'Instancia sin identificar' + duda(TIP_UNID) : esc(PLACE(r.place)) + (r.inferred ? ' (inferido)' + duda(TIP_INF) : ''))
: esc(PLACE(r.place)) + zoneTxt(r.zone);
const n = r.spawns ? `<span class="n">${r.spawns}<small>${r.spawns > 1 ? 'apariciones' : 'aparición'}</small></span>` : '<span></span>';
return `<li style="--rc:${k[1]}">${ico(k[0], 'ri')}<div><b>${esc(MOB(r))}</b>${sub}${many && r === top ? '<span class="tag top">Donde más aparece</span>' : ''}<small>nv ${nv(r.lvl)} · ${where}</small></div>${n}</li>`;
}).join('');
const how = rows ? '' : p.routes.length ? `mirá la tienda${p.chests.length ? ' y los cofres' : ''}, acá abajo.`
: `sale de cofres${p.genusKey === 'special' ? '' : ` o del <a href="#tienda" data-go>${esc(gname(MERC))}</a>`}.`;
return `<section class="f-sec" id="fRutas"><h3>${rows && o && lv !== 3 ? 'Dónde farmear almas' : 'Cómo conseguirla'}</h3><p class="souls">${lead}</p>` +
(rows ? `<ol class="rutas">${rows}</ol>` : `<p class="souls">Ningún monstruo la suelta: ${how}</p>`) + '</section>';
}
function secFicha(p) {
const out = [], seen = new Set();
for (const r of p.routes) {
if (r.kind === 'dungeon') {
const key = r.unidentified ? '?' + r.mob : r.place; if (seen.has(key)) continue; seen.add(key);
if (r.unidentified) { out.push(`<div class="fr"><h4>Instancia sin identificar${duda(TIP_UNID)}</h4><p>Los datos no dicen en qué mazmorra aparece <b>${esc(MOB(r))}</b> (nv ${nv(r.lvl)}).</p></div>`); continue; }
const dg = D.dungeons[r.place], mobs = p.routes.filter(x => x.kind === 'dungeon' && x.place === r.place);
const on = new Set(mobs.flatMap(x => x.modes || dg.modes.map(m => m.id)));
const g = dg.modes[0].group, en = dg.modes.find(m => m.energy)?.energy;
const heur = mobs.some(x => x.modesFrom === 'idPrefix');
const dn = { name: dg.name, nameEn: dg.en }, alt = ALT(dn);
out.push(`<div class="fr"><h4>${esc(gname(dn))}${r.inferred ? ' (inferido)' + duda(TIP_INF) : ''}</h4>` +
`<p>${alt ? `<span>${esc(alt)}</span> · ` : ''}${dg.type === 'raid' ? 'raid' : 'mazmorra de grupo'} · ${g[0] === g[1] ? g[0] : g[0] + '-' + g[1]} jugadores${en ? ` · ${en} de energía Odyle` : ''}</p>` +
`<p>La suelta: ${mobs.map(x => `<b>${esc(MOB(x))}</b> (${SUBL[x.sub]}, nv ${nv(x.lvl)})`).join(', ')}</p>` +
`<div class="modos">${dg.modes.map((m, i) => `<span class="${on.has(m.id) ? '' : 'no'}">${m.diff ? D.diffs[m.diff] : 'Modo ' + (i + 1)}<small>${m.energy ? m.energy + ' E' : ''}</small></span>`).join('')}</div>` +
(heur ? '<p class="q" style="margin-top:8px">Dificultades estimadas: pueden sobrar.</p>' : '') + '</div>');
} else if (r.kind === 'shop') {
if (r.unconfirmed) { out.push('<div class="fr two"><h4>Sin fuente confirmada</h4><p>Nadie confirmó de dónde sale en global. Si sabés, avisá.</p></div>'); continue; }
const bits = [r.price, r.limit, r.paid ? 'pago' : '', r.event ? 'evento' : ''].filter(Boolean).map(esc).join(' · ');
let cd = '';
if (r.until) {
const d = daysTo(r.until);
cd = d < 0 ? `<p class="big">Ya no disponible</p><p>Se retiró en el mantenimiento del ${fecha(r.until)}.</p>`
: `<p class="big">${d === 0 ? 'Se va hoy' : d === 1 ? 'Se va mañana' : `Se va en ${d} días`}</p><p>Hasta el mantenimiento del ${fecha(r.until)}.</p>`;
}
out.push(`<div class="fr${r.until ? ' ucd' : ''}${r.until && daysTo(r.until) < 0 ? ' gone' : ''}"><h4>${esc(r.shop)}</h4>${bits ? `<p>${bits}</p>` : ''}${cd}</div>`);
}
}
if (!out.length) return '';
const dg = p.routes.some(r => r.kind === 'dungeon'), sh = p.routes.some(r => r.kind === 'shop');
return `<section class="f-sec"><h3>${!p.hasMap ? 'Ficha de ruta' : dg && sh ? 'Mazmorra y tienda' : dg ? (seen.size > 1 ? 'Mazmorras' : 'Mazmorra') : 'Tienda'}</h3><div class="fruta">${out.join('')}</div></section>`;
}
function secCofres(p) {
if (!p.chests.length) return '';
return `<section class="f-sec"><h3>Cofres que la pueden dar</h3><ul class="cofres">${p.chests.map(c => c.pct
? `<li><span style="text-align:left;color:var(--hueso)">${esc(gname({ name: c.name, nameEn: c.en }))}</span><span><b>${pct(c.pct)}%</b> · 1 de cada ${num(c.oneIn)} cofres</span><i style="--w:${Math.min(100, c.pct / 2.5 * 100)}%"></i></li>`
: `<li><span style="text-align:left;color:var(--hueso)">${esc(gname({ name: c.name, nameEn: c.en }))}</span><span>sin chance publicada</span></li>`).join('')}</ul></section>`;
}
function secDale(p) {
const x = G[p.genusKey];
const lines = x.equip.length ? x.equip.map(l => `<p><b>Nv ${l.level}:</b> ${l.stats.map(s => `${esc(s.label)} +${s.value}`).join(' · ')}</p>`).join('') : '<p>Sin bonus de equipar en los datos.</p>';
const raw = x.equip.some(l => l.stats.some(s => s.id === 'vehiclesprintcost')) ? '<p class="q">Costo de sprint: valor crudo de los datos.</p>' : '';
return `<details class="f-sec"><summary>Qué te da</summary><div class="dale">${lines}${raw}<p><a href="#genus-${GSLUG[p.genusKey]}" data-go>Ver la guía de ${x.plural}</a></p></div></details>`;
}
function navList() { const v = $$('.pcard:not([hidden])', album).map(c => c.dataset.id); return v.includes(cur) ? v : PETS.map(p => p.id); }
function renderFicha(p, keepScroll) {
const o = owned.has(p.id), lv = level[p.id] || 0, card = CARD.get(p.id);
const list = navList(), i = Math.max(0, list.indexOf(p.id)), prev = BY.get(list[(i - 1 + list.length) % list.length]), next = BY.get(list[(i + 1) % list.length]);
const top = fBody.scrollTop;
mapa?.destroy(); mapa = null;
dlg.dataset.g = p.genusKey; dlg.dataset.cat = p.cat;
const pn = PN(p), pa = ALT({ name: p.name, nameEn: p.en });
fBody.innerHTML = `<div class="f-top" aria-hidden="true"><span>${esc(pn)}</span></div><div class="f-vit"><div class="vitrina pl${$('.pl', card).classList.contains('dk') ? ' dk' : ''}" id="fVit" data-g="${p.genusKey}"><img src="${imgUrl(p.id)}" width="256" height="256" alt="${esc(pn)}"><span class="flash" aria-hidden="true"></span></div>` +
`<h2 id="fN">${esc(pn)}</h2>${pa ? `<p class="en">${esc(pa)}</p>` : ''}` +
`<p class="tg"><span class="gn">${ico('g-' + p.genusKey)}${p.genus}</span>${$('.ch', card).outerHTML}${p.isNew && !card.classList.contains('exp') ? `<span class="nueva">Nueva · ${fecha(p.createdAt)}</span>` : ''}</p></div>` +
`<div class="f-act"><button type="button" class="btn tengo" id="fTengo" aria-pressed="${o}"><span class="wax"></span><span>${o ? 'La tengo' : 'Marcar: la tengo'}</span></button>` +
`<div class="nivel" role="group" aria-label="Nivel"><span>Nv</span>${[1, 2, 3].map(n => `<button type="button" data-lv="${n}" aria-pressed="${o && lv === n}" aria-label="Nivel ${n}">${n}</button>`).join('')}</div>` +
`<button type="button" class="iconbtn" id="fShare" aria-label="Compartir">${ico('i-share')}</button></div>` +
secRutas(p) +
(p.hasMap ? `<section class="f-sec" aria-labelledby="fMapT"><h3 id="fMapT">Dónde aparece</h3><div id="fMapa"><div class="mesa-skel"><span>Desplegando el mapa…</span></div></div></section>` : '') +
secFicha(p) + secCofres(p) + secDale(p) +
`<footer class="f-pie"><button type="button" data-nav="-1" aria-label="Anterior: ${esc(PN(prev))}">${ico('i-l')}<span>${esc(PN(prev))}</span></button>` +
`<button type="button" data-hub="credits">Fuentes${ico('i-ext')}</button>` +
`<button type="button" data-nav="1" aria-label="Siguiente: ${esc(PN(next))}"><span>${esc(PN(next))}</span>${ico('i-r')}</button></footer>`;
fBody.scrollTop = keepScroll ? top : 0;
if (p.hasMap) mesa().then(m => { if (cur === p.id && $('#fMapa')) mapa = m.petMap($('#fMapa'), p, { mode, saveData, fac: () => FAC, rift: () => D.fac[FAC].rift, pn: PN, gn: gname }); }).catch(() => { const el = $('#fMapa'); if (el) el.innerHTML = '<p class="souls">No pude cargar el mapa.</p>'; });
alma().then(a => { if (a && cur === p.id && dlg.open) a.mount($('#fVit'), imgUrl(p.id)); });
}
function openPet(id, { push = true, vt = true } = {}) {
const p = BY.get(id); if (!p) return;
const was = dlg.open, card = CARD.get(id);
cur = id;
const go = () => { renderFicha(p); if (!dlg.open) dlg.showModal(); };
if (vt && !was && !RM && document.startViewTransition && card && !card.hidden && card.checkVisibility?.()) {
const pl = $('.pl', card); pl.style.viewTransitionName = 'petpl';
dlg.style.transition = 'none';
const t = document.startViewTransition(() => { pl.style.viewTransitionName = ''; go(); $('#fVit').style.viewTransitionName = 'petpl'; });
t.finished.finally(() => { dlg.style.transition = ''; const v = $('#fVit'); if (v) v.style.viewTransitionName = ''; });
} else go();
const h = '#pet-' + id;
if (location.hash !== h) {
if (push && !was) history.pushState({ ficha: 1 }, '', h);
else history.replaceState(history.state, '', h);
}
}
fBody.addEventListener('scroll', () => dlg.classList.toggle('scrolled', fBody.scrollTop > 250), { passive: true });
dlg.addEventListener('close', () => {
cur = null; mapa?.destroy(); mapa = null;
dlg.style.transform = '';
if (A) heroAlma();
if (location.hash.startsWith('#pet-')) {
if (history.state?.ficha) history.back();
else history.replaceState(null, '', location.pathname + location.search);
}
});
dlg.addEventListener('click', e => {
if (e.target === dlg || e.target.closest('[data-close]')) return dlg.close();
const p = BY.get(cur); if (!p) return;
const lvB = e.target.closest('[data-lv]'), nav = e.target.closest('[data-nav]');
if (e.target.closest('#fTengo')) toggleFicha(p, !owned.has(p.id));
else if (lvB) toggleFicha(p, true, +lvB.dataset.lv);
else if (e.target.closest('#fShare')) share(p);
else if (nav) step(+nav.dataset.nav);
else if (e.target.closest('[data-go]')) {  // a otra pestaña (la guía de su genus, la Tienda): cierra la ficha y cambia
e.preventDefault();
const h = e.target.closest('a').hash, t = tabOf(h), el = h.startsWith('#genus-') && document.getElementById(h.slice(1));
history.replaceState({ tab: t }, '', h);  // si no, el history.back() del cierre pisa el scroll
tab(t); dlg.close();
setTimeout(() => el ? el.scrollIntoView({ block: 'start' }) : ptabs.getBoundingClientRect().top < 0 && ptabs.scrollIntoView({ block: 'start' }), 60);
}
});
function toggleFicha(p, on, lv) {
const was = owned.has(p.id);
if (!on) setOwned(p.id, false);
else setOwned(p.id, true, lv || level[p.id]);
const o = owned.has(p.id), l = level[p.id] || 0;
const b = $('#fTengo'); b.setAttribute('aria-pressed', o); b.lastElementChild.textContent = o ? 'La tengo' : 'Marcar: la tengo';
for (const x of $$('[data-lv]', fBody)) x.setAttribute('aria-pressed', o && l === +x.dataset.lv);
$('#fRutas').outerHTML = secRutas(p);
const v = $('#fVit');
if (o && !was) {
if (almaOn(v)) A.capture(); else if (!RM) { v.classList.remove('flashing'); void v.offsetWidth; v.classList.add('flashing'); }
const c = CARD.get(p.id); if (!RM) { c.classList.remove('stamp'); void c.offsetWidth; c.classList.add('stamp'); }
} else if (!o && was && almaOn(v)) A.release();
apply();
}
function step(d) { const l = navList(), i = l.indexOf(cur); openPet(l[(i + d + l.length) % l.length], { push: false, vt: false }); }
dlg.addEventListener('keydown', e => {
if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !isTyping(e.target) && !e.target.closest('.mesa,.nivel')) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
});
window.addEventListener('popstate', () => {
const m = location.hash.match(/^#pet-(\d+)$/);
if (m && BY.has(m[1])) openPet(m[1], { push: false, vt: false });
else if (dlg.open) dlg.close();
});
document.addEventListener('click', e => {
const a = e.target.closest('a[href^="#pet-"]');
if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
const id = a.getAttribute('href').slice(5);
if (!BY.has(id)) return;
e.preventDefault(); openPet(id);
});
async function share(p) {
const url = location.origin + location.pathname + '#pet-' + p.id;
if (navigator.share && mq('(pointer:coarse)')) {
try { await navigator.share({ title: `${PN(p)} · Bitácora Daeva`, text: `¿Quién viene a farmear ${PN(p)}?`, url }); } catch { /* cancelado */ }
return;
}
copy(url, `Link copiado: <b>${esc(PN(p))}</b>`);
}
{
let y0 = null, dy = 0;
const grip = $('#fGrip');
grip.addEventListener('pointerdown', e => { y0 = e.clientY; dy = 0; grip.setPointerCapture(e.pointerId); dlg.style.transition = 'none'; });
grip.addEventListener('pointermove', e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); dlg.style.transform = `translateY(${dy}px)`; });
const end = () => { if (y0 == null) return; y0 = null; dlg.style.transition = ''; if (dy > 110) dlg.close(); else dlg.style.transform = ''; };
grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
}
/* ---------- Tienda: qué comprar en el Mercader de la Nube Negra (stock nuevo cada hora; puede traer cualquier pet que no sea Especial) ---------- */
const TD = [
{ k: 'si', t: 'Comprala sí o sí', ic: () => 'c-cofre', c: () => 'var(--c-cofre)', line: () => 'Ningún monstruo la suelta: solo cofres o tienda.' },
{ k: 'jefe', t: 'Conviene', ic: () => 'c-dboss', c: () => 'var(--c-dboss)', line: () => 'Solo jefes o mazmorras.' },
{ k: 'grieta', t: 'Si te sobra kinah', ic: () => 'c-grieta', c: () => `var(--c-${D.fac[FAC].rc})`, line: () => `Sale en la Grieta (${PLACE(D.fac[FAC].riftName)}); algunas, también en mazmorra.`, fold: 1 },
{ k: 'mapa', t: 'No hace falta', ic: () => 'c-mapa', c: () => 'var(--niebla)', line: () => 'Sale en tu mapa: farmeala.', q: 1 },
{ k: 'esp', t: 'No sale en este mercader', ic: () => 'g-special', c: () => 'var(--niebla)', line: () => 'Es Especial (paga o de evento): no la trae.', q: 1 },
];
const LAST = [D.meta.dataDate, ...ALL.map(p => p.createdAt)].filter(Boolean).sort().at(-1);   // lo más nuevo que conocen los datos
const tdOf = p => p.genusKey === 'special' ? 'esp' : !inF(p) ? 'mapa' : p.cat === 'cofre' ? 'si' : /^(worldboss|dboss|dungeon)$/.test(p.cat) ? 'jefe' : 'grieta';
const byName = (t, fz) => p => t.every(w => p.nm.includes(w) || (fz && w.length > 3 && p.nm.split(' ').some(x => osa(w, x) < 2 || osa(w, x.slice(0, w.length)) < 2)));
const findPets = raw => { const t = norm(raw.trim()).split(/\s+/).filter(Boolean); if (!t.length) return null; let r = ALL.filter(byName(t, false)); if (!r.length) r = ALL.filter(byName(t, true)); return new Set(r.map(p => p.id)); };
const tq = $('#tq'), tdL = $('#tdL');
let TN = null;   // id -> <a> de la pet: se arman una vez y se mueven entre grupos (no se re-piden los retratos)
function shop() {
if (document.documentElement.dataset.ptab !== 'tienda') return;   // H se declara más abajo (pestañas) y counts() llama acá
if (!TN) {
TN = new Map(ALL.map(p => { const a = document.createElement('a'); a.className = 'tn'; a.href = '#pet-' + p.id; a.dataset.id = p.id;
a.innerHTML = `<span class="pl tn-i" data-g="${p.genusKey}"><img src="${imgUrl(p.id, 128)}" alt="" width="64" height="64" loading="lazy" decoding="async"></span><span class="tn-n"></span><small class="tn-o"></small>`;
return [p.id, a]; }));
tdL.innerHTML = TD.map(g => g.fold ? `<details class="td-s" data-td="${g.k}"><summary class="td-sh"><svg aria-hidden="true"><use href=""/></svg><h3 id="td-${g.k}">${g.t} <span></span></h3><i class="td-ver" aria-hidden="true"></i><span class="td-d"></span></summary><div class="td-g"></div></details>`
: `<section class="td-s" data-td="${g.k}" aria-labelledby="td-${g.k}"><div class="td-sh"><svg aria-hidden="true"><use href=""/></svg><h3 id="td-${g.k}">${g.t} <span></span></h3><span class="td-d"></span></div><div class="td-g"></div></section>`).join('') +
'<p class="td-none" id="tdNone" hidden></p>';
}
const t = norm(tq.value.trim()).split(/\s+/).filter(Boolean);
let pick = t.length ? ALL.filter(byName(t, false)) : ALL.filter(p => !isMax(p.id) && !TD.find(g => g.k === tdOf(p)).q);
if (t.length && !pick.length) pick = ALL.filter(byName(t, true));
const coll = new Intl.Collator('es', { sensitivity: 'base' });
for (const g of TD) {
const s = $(`[data-td="${g.k}"]`, tdL), l = pick.filter(p => tdOf(p) === g.k).sort((a, b) => coll.compare(PN(a), PN(b)));
s.style.setProperty('--c', g.c()); $('use', s).setAttribute('href', '#' + g.ic()); $('.td-d', s).textContent = g.line();
$('h3 span', s).textContent = t.length ? '' : l.length;
$('.td-g', s).replaceChildren(...l.map(p => {
const a = TN.get(p.id), o = owned.has(p.id), m = isMax(p.id), txt = m ? 'Al máximo' : o ? `Tenés nv ${level[p.id] || 1}` : '';
$('.tn-n', a).textContent = PN(p); $('.tn-o', a).textContent = txt;
a.classList.toggle('own', o); a.classList.toggle('max', m);   // own = lleva etiqueta; max = ya no sirve comprarla: se apaga
a.setAttribute('aria-label', PN(p) + (txt ? ', ' + txt.toLowerCase() : '')); return a;
}));
s.hidden = !l.length;
if (g.fold) s.open = t.length > 0 || s.dataset.o === '1';   // buscando se abre solo; si no, como lo dejaste
}
const none = $('#tdNone');
none.hidden = !!pick.length;
none.textContent = t.length ? `No está en la lista. Si es nueva (de después del ${fecha(LAST)}), comprala; si no, probá con el nombre en el otro idioma.` : 'Ya las tenés todas al máximo.';
$('#tdC').innerHTML = owned.size ? '' : '<button type="button" class="linkbtn" data-col="quick">Marcá las que tenés</button> y se van de la lista.';
}
tq.addEventListener('input', shop);
tdL.addEventListener('toggle', e => { if (!tq.value.trim()) e.target.dataset.o = e.target.open ? '1' : ''; }, true);
tq.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); tq.blur(); $('.td-s:not([hidden]) .tn', tdL)?.focus(); } });
/* ---------- pestañas: Álbum, Mapa, Colección, Guía (una a la vez; el hash elige, el script inline la pone antes de pintar) ---------- */
const ptabs = $('#ptabs'), TABS = $$('[role=tab]', ptabs), H = document.documentElement;
const DEF = H.classList.contains('mini') ? 'mapa' : 'album';   // la ventanita abre en el Mapa: lo que se usa mientras jugás
const tabOf = h => { const m = /^#(album|mapa|tienda|coleccion|bak|genus)/.exec(h); return m && (m[1] === 'bak' ? 'coleccion' : m[1]); };
function tab(t) {
H.dataset.ptab = t;
for (const b of TABS) { const on = b.dataset.tab === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }
shop();
}
function go(h, replace) {
const t = tabOf(h); if (!t) return;
const url = location.pathname + location.search + (t === 'album' ? '' : h);
if (url !== location.pathname + location.search + location.hash) history[replace ? 'replaceState' : 'pushState']({ tab: t }, '', url);
tab(t);
}
tab(H.dataset.ptab || DEF);
const sync = () => { const t = history.state?.tab || tabOf(location.hash) || (/^#(pet-|c=)/.test(location.hash) ? '' : DEF); if (t) tab(t); };
addEventListener('hashchange', sync);   // ponytail: cada pestaña tiene su hash (el Álbum, ninguno): atrás/adelante siempre cambian el hash
document.addEventListener('click', e => {
const a = e.target.closest('a[href*="#"]');
if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.button || a.pathname !== location.pathname || (a.search && a.search !== location.search) || !tabOf(a.hash)) return;
e.preventDefault(); go(a.hash);
const el = /^#(bak|genus-)/.test(a.hash) && $(a.hash);
if (el) el.scrollIntoView({ block: 'start' }); else if (ptabs.getBoundingClientRect().top < 0) ptabs.scrollIntoView({ block: 'start' });
});
ptabs.addEventListener('keydown', e => {  // flechas, Inicio y Fin: mueven el foco y eligen (sin llenar el historial)
const i = TABS.indexOf(e.target), k = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: TABS.length - 1 }[e.key];
if (i < 0 || k === undefined) return;
e.preventDefault(); const b = TABS[(k + TABS.length) % TABS.length]; go(b.hash, true); b.focus();
});
/* ---------- "↑ Menú" en el celu: con las pestañas de Pets arriba, fuera de la pantalla, aparece al scrollear hacia ARRIBA
(al bajar se esconde, así no tapa lo que leés) y vuelve a él. Mientras hay un aviso abajo (toast) no está: nunca lo tapa ---------- */
{
const btn = $('#toMenu'), nav = ptabs, tst = $('#hub-toast');
const sy = () => Math.min(Math.max(scrollY, 0), document.documentElement.scrollHeight - innerHeight);
let far = false, up = false, y = sy();
const set = () => btn.classList.toggle('on', far && (up || btn.matches(':focus-visible')) && !tst?.classList.contains('on'));  // con el foco de teclado encima no se va (el foco no cae a body)
new IntersectionObserver(([e]) => { far = !e.isIntersecting && e.boundingClientRect.top < 0; set(); }).observe(nav);
addEventListener('scroll', () => { const c = sy(), d = c - y; if (Math.abs(d) > 8) { up = d < 0; y = c; set(); } }, { passive: true });
if (tst) new MutationObserver(set).observe(tst, { attributes: true, attributeFilter: ['class'] });
btn.onclick = () => { nav.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); $('[aria-selected=true]', nav).focus({ preventScroll: true }); };
}
/* ---------- colección: pets-coleccion.js se carga al primer gesto que lo necesita ---------- */
const QL_DIR = '%APPDATA%\\Questlog\\aion-2';
const MOBILE = /Android|iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IOS = MOBILE && !/Android/.test(navigator.userAgent) && !navigator.standalone;
const WIN = !MOBILE && /win/i.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent);
let colM = null, colP = null, qlAuto = false;
const col = () => colP ||= import('./pets-coleccion.js').then(m => {
m.init({ D, PETS, BY, get N() { return N; }, owned, level, save, paint, counts, refreshAll, apply, toast, copy, esc, ico, norm, ls, isMax, imgUrl, RM, WIN, QL_DIR, dirtyUI,
catLabel, cico, inF, PN, nudge, fac: () => FAC, base: () => location.origin + location.pathname });
return colM = m;
});
function goBackup() { go('#bak'); $('#bak').scrollIntoView({ block: 'center' }); $('#exCopy').focus({ preventScroll: true }); }
document.addEventListener('click', e => {
const b = e.target.closest('[data-col]'); if (!b) return;
const k = b.dataset.col;
if (k === 'pick' || k === 'repick') {
qlAuto = k === 'repick' && !!ls.get('pets-questlog-char', null);
if (WIN) { copy(QL_DIR); toast('Pegá con Ctrl+V (en Nombre o en la barra de arriba) y Enter; después doble clic en <b>characters.json</b>.', 20000); }
$('#qlFile').click(); col();
} else if (k === 'backup') goBackup();
else col().then(m => m.act(k));
});
{
const fi = $('#qlFile');
fi.addEventListener('change', () => { const f = fi.files[0]; fi.value = ''; hideToast(); if (f) col().then(m => m.file(f, qlAuto)); });
fi.addEventListener('cancel', hideToast);
}
{
const ov = $('#dropOv'), isF = e => e.dataTransfer?.types?.includes('Files');
let n = 0;
const off = () => { n = 0; ov.hidden = true; };
addEventListener('dragenter', e => { if (!isF(e)) return; e.preventDefault(); if (!n++) { ov.hidden = false; col(); } });
addEventListener('dragover', e => { if (isF(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
addEventListener('dragleave', e => { if (isF(e) && --n <= 0) off(); });
addEventListener('drop', e => { if (!isF(e)) return; e.preventDefault(); off(); const f = e.dataTransfer.files[0]; if (f) col().then(m => m.file(f)); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) off(); });
}
new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); col(); } }, { rootMargin: '600px 0px' }).observe($('#coleccion'));
if (!WIN) {
$('#qlLead').textContent = MOBILE ? 'Elegí el respaldo (.json) que descargaste o abrí tu link.' : 'La app de DPS (el medidor de daño de PC) es solo para Windows.';  // qué es se dice acá (la bajada de Colección se fue)
if (MOBILE) $('#qlCard h3').lastChild.textContent = 'Restaurar un respaldo';  // en el celu la app de DPS no corre: la tarjeta sirve para el respaldo
for (const x of ['#qlHelp', '#qlDrop']) $(x).hidden = true;
$('#qlLoad').classList.remove('gold'); $('#qlLoad').lastChild.textContent = MOBILE ? 'Restaurar un respaldo (.json)' : 'Tengo el archivo igual';
}
function dirtyUI() {
const d = owned.size > 0 && ls.get('pets-bak-t', 0) < ls.get('pets-dirty', 1);
$('#hBak').classList.toggle('dirty', d); $('#bakDirty').hidden = !d;
$('#hBak').setAttribute('aria-label', d ? 'Respaldo: hay cambios sin guardar' : 'Respaldo');
}
let pers = 0;
function nudge() {
if (!owned.size) return;
if (!pers++) navigator.storage?.persist?.().catch(() => {});
if (ls.get('pets-nudge', 0)) return;
ls.set('pets-nudge', 1);
toast(IOS ? 'En iPhone, Safari puede borrar tu colección tras 7 días sin entrar: agregá el sitio a inicio o guardá un respaldo.'
: 'Tu colección se guarda solo en este navegador. Guardá un respaldo.', 10000, goBackup, 'Respaldo');
}
document.addEventListener('click', e => {
if (!e.target.closest('#hub-toast [data-faltan]')) return;
hideToast(); F.ver = 'faltan'; go('#album'); apply(); album.scrollIntoView({ block: 'start' });
});
/* ---------- guía de genus: detalle del slot ---------- */
$('#genus').addEventListener('click', e => {
const b = e.target.closest('.s'); if (!b) return;
const x = G[b.dataset.g], s = x.slots[b.dataset.n - 1], t = x.slotTypes.find(t => t.key === s.type);
$$('#genus .s').forEach(o => o.setAttribute('aria-pressed', o === b));
const top = Math.max(...t.top.map(o => o.pct));
const box = $('#gslot'); box.style.setProperty('--sc', `var(--s-${t.key})`);
box.innerHTML = `<div class="gs-h"><h3><i></i>${x.plural} · casilla ${s.n}</h3><span>${esc(t.label)} · nivel de desbloqueo ${s.openLevel}</span></div>` +
`<ul class="gs-top">${t.top.map(o => `<li style="--w:${o.pct / top * 100}%"><b>${esc(gname(o, 'label'))}</b><span>hasta +${num(o.max)} · ${pct(o.pct)}%</span><i></i></li>`).join('')}</ul>` +
`<p class="gs-meta">Puede tirar <b>${t.nStats}</b> stats distintos · <b>${pct(t.fillerPct || 0)}%</b> de las tiradas son HP/MP máx. (en nivel 10) · ` +
(s.lock.crystals ? `Bloquearla: <b>${num(s.lock.crystals)}</b> cristales + <b>${num(s.lock.gold)}</b> de oro.` : 'Esta casilla no se bloquea.') + '</p>';
const gg = $('#genus .gg'), one = getComputedStyle(gg).gridTemplateColumns.split(' ').length === 1;
(one ? b.closest('.gcard') : gg).after(box);
const r = box.getBoundingClientRect();
if (r.bottom > innerHeight || r.top < 0) box.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
});
$$('#genus .s').forEach(b => b.setAttribute('aria-pressed', 'false'));
/* ---------- mapas (lazy) ---------- */
const saveData = !!navigator.connection?.saveData;
const mode = { get: () => ls.get('pets-mapa', RM ? 'plano' : 'mesa'), set: v => ls.set('pets-mapa', v) };
let mesaP = null, plan = null, planOn = false;
const mesa = () => mesaP ||= import('./pets-mesa.js');
const onlyIn = (id, rid) => { const p = BY.get(id); return !!p?.routes.length && p.routes.every(r => r.regionId === rid); };
const solo = { get: () => ls.get('pets-mapa-solo', false), set: v => ls.set('pets-mapa-solo', v) };
const missingIn = rid => PETS.filter(p => !owned.has(p.id) && p.routes.some(r => r.regionId === rid) && (!solo.get() || onlyIn(p.id, rid))).length;
const planStart = () => D.regions.some(r => r.id === U.get('mapa')) ? U.get('mapa') : D.fac[FAC].main;
const regTabs = rid => D.regions.map(r => {
const n = missingIn(r.id), l = esc(gname(r) + (r.id === D.fac[FAC].rift ? ' · Grieta' : ''));
return `<button type="button" data-reg="${r.id}" aria-pressed="${r.id === rid}"${n ? ` aria-label="${l}: te faltan ${n}"` : ''}>${l}${n ? ` <b>${n}</b>` : ''}</button>`;
}).join('');
function planTabs() { $('#grReg').innerHTML = regTabs(planStart()); $('#grNote').hidden = planStart() !== D.fac[FAC].rift; }
function mountPlan() {
plan?.destroy(); plan = null;
const f = D.fac[FAC];
mesa().then(m => {
plan = m.plan($('#grMap'), $('#grList'), { BY, owned, isMax, mode, saveData, ver: $('#grVer'), tabs: $('#grReg'), tabsHtml: regTabs, cap: $('#grCap'), fac: FAC, ex: $('#grEx'), onlyIn, solo, q: $('#grQ'), find: findPets,
regions: D.regions, pn: PN, gn: gname, start: planStart(),
onRegion: rid => { $('#grNote').hidden = rid !== f.rift; } });
}).catch(() => { $('#grMap').innerHTML = '<p class="gr-empty">No pude cargar el mapa.</p>'; });
}
{
const io = new IntersectionObserver(es => {
if (!es.some(e => e.isIntersecting)) return;
io.disconnect(); planOn = true; mountPlan();
}, { rootMargin: '700px 0px' });
io.observe($('#mapa'));
}
{
const el = $('#grNext');
bind(el, now => {
const c = currentOcc('grieta', now);
if (c && isLive(c, now)) { const [t, nx] = statusText(c, now); return [`Ahora: ${t}.`, nx]; }
const o = nextOcc('grieta', now);
return o ? [`Próxima: ${fmtClock(o.start, { now })}, en ${fmtLeft(o.start - now)}.`, now + Math.min(leftNext(o.start - now), 60e3)] : '';
});
$('#grBell').append(bellButton('grieta', 'Grieta'));
}
/* ---------- alma (WebGL, lazy, con fallbacks) ---------- */
let A = null, almaP = null;
const fxPref = () => ls.get('pets-fx', 1) !== 0;
const fxOK = () => fxPref() && !RM && !saveData && !(navigator.deviceMemory <= 2) && 'WebGL2RenderingContext' in window;
function alma() {
if (!fxOK()) return Promise.resolve(null);
return almaP ||= import('./pets-alma.js').then(m => m.init({ onFail: () => { A = null; } }) ? (A = m) : null).catch(() => null);
}
const almaOn = slot => A?.mountedIn?.() === slot;
let heroSeen = false;
function heroAlma() {
if (!heroSeen || dlg.open || !presaId) { A?.unmount(); return; }
alma().then(a => { if (a && !dlg.open) a.mount(presaVit, imgUrl(presaId)); });
}
new IntersectionObserver(es => { heroSeen = es[0].isIntersecting; if (heroSeen && !A && !almaP) idle(heroAlma); else if (heroSeen && A && !dlg.open && !almaOn(presaVit)) heroAlma(); else if (!heroSeen && almaOn(presaVit)) A.unmount(); }, { threshold: .25 }).observe(presaVit);
function fxUI() { $('#fxOn').setAttribute('aria-pressed', fxPref()); $('#fxOff').setAttribute('aria-pressed', !fxPref()); }
$('#fxOn').addEventListener('click', () => { ls.set('pets-fx', 1); fxUI(); heroAlma(); });
$('#fxOff').addEventListener('click', () => { ls.set('pets-fx', 0); fxUI(); A?.destroy(); A = null; almaP = null; });
/* ---------- retratos de las cards: carga propia con margen chico ---------- */
{
const SIZES = '(min-width:640px) 190px, 46vw';
const io = new IntersectionObserver(es => {
for (const e of es) if (e.isIntersecting) {
const im = e.target, id = im.closest('.pcard').dataset.id;
io.unobserve(im); im.removeAttribute('data-lazy');
im.addEventListener('load', () => im.classList.add('in'), { once: true });
im.sizes = SIZES; im.srcset = `${imgUrl(id, 128)} 128w, ${imgUrl(id)} 256w`; im.src = imgUrl(id, 128);
}
}, { rootMargin: '200px 0px' });
$$('.pl img[data-lazy]', album).forEach(im => { im.classList.add('lz'); io.observe(im); });
}
/* ---------- facción: selector de la página = perfil del hub ---------- */
function facUI() {
document.documentElement.dataset.pf = FAC;
}
function relist() {
PETS.splice(0, PETS.length, ...ALL.filter(vis)); N = PETS.length;
if (F.group) regroup();
refreshAll(); apply();
if (!presaId || !vis(BY.get(presaId))) showPresa(pickPresa(), true);
colM?.facChanged?.();
}
function setFac(f) {
if (f === FAC) return;
FAC = f;
facUI(); relist();
if (planOn) mountPlan();
}
function sinUI() { document.documentElement.toggleAttribute('data-sinesp', SIN); $('#sinEsp').setAttribute('aria-pressed', SIN); }
function setSin(on) {
SIN = on; ls.set(SK, on);
if (on && F.genus === 'especial') { F.genus = ''; selG.value = ''; }
sinUI(); relist();
}
$('#sinEsp').addEventListener('click', () => setSin(!SIN));
$('#espShow').addEventListener('click', () => setSin(false));
on('profile', () => setFac(facOf()));
on('gamelang', () => {
for (const k of [...SECTIONS.keys()]) if (k.startsWith('lugar:')) SECTIONS.delete(k);
if (F.group === 'lugar') regroup();
refreshAll(); apply(); colM?.facChanged?.();
});
/* ---------- arranque ---------- */
new ResizeObserver(([e]) => document.documentElement.style.setProperty('--barh', Math.round(e.borderBoxSize?.[0]?.blockSize ?? e.target.offsetHeight) + 'px')).observe($('#barra'));
facUI(); sinUI();
document.documentElement.toggleAttribute('data-pwin', WIN);  // la app de DPS es solo para Windows (el HTML ya lo puso; acá con la misma regla que la colección)
if (F.group) regroup();
refreshAll();
apply();
{ const ip = BY.get(presaImg.dataset.id); showPresa(ip && vis(ip) && !dead(ip) ? ip : pickPresa(), false); }
fxUI();
$('#hSync').hidden = !ls.get('pets-questlog-sync', 0);
if (owned.size) nudge();
new IntersectionObserver(([e]) => document.body.classList.toggle('scr', !e.isIntersecting)).observe($('.pt-hero'));
{
const m = location.hash.match(/^#pet-(\d+)$/);
if (m && BY.has(m[1])) openPet(m[1], { push: false, vt: false });
}
const linkIn = () => /^#c=/.test(location.hash) && col().then(m => m.fromHash());
linkIn();
addEventListener('hashchange', linkIn);
