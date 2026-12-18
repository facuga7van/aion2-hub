import {
$, $$, esc, ico, norm, bind, fmtLeft, leftNext, store, profile, setProfile, serverList, serverName, SERVERS, SCHEDULE, FACCION, viewFaccion,
PJ, TK, ROOT, toast, modal, announce, registerKey, lnaBlocked, LNA_MSG, setTitle, myChars, gname, galt, gclass, gameLang, on,
} from './core.js';
import { gateOf, LUDRA, ilvlOf, skillParts, skillGoal, kindGuess, plan, estilo, estOf, estSet, estPin, pinFirst, estEmpty, estMig, stations, useful, topLevels, specRecs, NODE_COST, STIG_CAP, LEVEL_CAP, isArcana, setLang } from './personaje-calc.js';
setLang(gameLang());   // nombres del juego en los textos de plan() (pasos, techo, piedras)
const DEF_API = 'https://mora-server.tail3b8ec1.ts.net:8443';
const API = (() => {
const v = String(new URLSearchParams(location.search).get('api') || store.get('hub-pj-api', '') || '').replace(/\/$/, '');
return /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(v) ? v : DEF_API;     // nunca un host ajeno desde un link
})();
const REC = 'hub-pj-recientes', FAV = 'hub-pj-favoritos', BLD = 'hub-pj-build', EST = 'hub-pj-estilo', PASO = 'hub-pj-paso';
const SK = (() => { try { return JSON.parse($('#page-data')?.textContent || '{}'); } catch { return {}; } })();   // {skillId: [nombre EN, ícono]}
const NAME = /^[\p{L}\p{N}]{2,16}$/u;
const REGS = Object.keys(SERVERS.regions);
const regName = r => SCHEDULE.regions[r]?.name || r.toUpperCase();
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-');
const fac = raceId => raceId === 1 ? 'elyos' : 'asmodian';
const facOk = f => f === 'elyos' ? 'elyos' : 'asmodian';   // la de un ref guardado va a una clase: lista cerrada
const keyOf = (r, s, n) => `${r}/${slug(serverName(s) || String(s))}/${n}`;
const hashOf = k => '#' + k.split('/').map(encodeURIComponent).join('/');
const nf = n => n == null ? '—' : new Intl.NumberFormat('es-AR').format(n);
const GRADE = { Common: 'Común', Rare: 'Raro', Legend: 'Legendario', Unique: 'Único', Epic: 'Épico', Special: 'Especial', Mythic: 'Mítico' };
const gcls = g => 'g-' + String(g || 'common').toLowerCase().replace(/[^a-z]/g, '');
const KINDS = [['pve', 'Estándar'], ['support', 'Healer'], ['pvp', 'PvP']];
const KIND_ES = Object.fromEntries(KINDS);
const HEALS = new Set(['Clérigo', 'Cantor']);
const kindsOf = c => HEALS.has(c.d.profile.class) ? KINDS : KINDS.filter(([v]) => v !== 'support');
const CLS_FILE = { Gladiador: 'Gladiator', Templario: 'Templar', Arquero: 'Ranger', Asesino: 'Assassin', Hechicero: 'Sorcerer', Espiritualista: 'Elementalist', Clérigo: 'Cleric', Cantor: 'Chanter', Luchador: 'Fighter' };
const CLS_KEY = Object.fromEntries(Object.entries(CLS_FILE).map(([es, en]) => [es, en.toLowerCase()]));
const IMG_OK = /^https:\/\/([a-z0-9-]+\.)*(playnccdn|plaync)\.com\//;
const IC = ROOT + 'assets/ic/';
const base = u => (String(u).split('/').pop() || '').replace(/\.png$/i, '');
function img(src, sz, cls = '', alt = '') {
if (!IMG_OK.test(src || '')) return `<span class="${cls} noimg" style="--sz:${sz}px" aria-hidden="true"></span>`;
const b = base(src), local = /^(ICON_|Icon_|UT_Class_)/.test(b) && !/^Icon_Wing/.test(b);
return `<img class="${cls}" src="${esc(local ? IC + b + '.webp' : src)}"${local ? ` data-fb="${esc(src)}"` : ''} width="${sz}" height="${sz}" loading="lazy" decoding="async" alt="${esc(alt)}" referrerpolicy="no-referrer">`;
}
const icoGame = (name, sz, cls = '') => `<img class="${cls}" src="${IC}${name}.webp" width="${sz}" height="${sz}" loading="lazy" decoding="async" alt="">`;
/* ---------- «¿Qué es?»: una línea por término del juego, en un popover (top layer: no mueve nada) ---------- */
const GL = {
il: ['Nivel de objeto', 'La suma de todo lo que llevás: el nivel de cada pieza y sus mejoras, las Arcanas y los nodos de Daevanion. Es lo que mira el juego para dejarte entrar a cada mazmorra.'],
cp: ['Poder de combate', 'Un número general de fuerza que calcula el juego con tus stats. Sirve para compararte con otros; para entrar a una mazmorra manda el nivel de objeto.'],
build: ['Build', 'Para qué armás el personaje. Estándar: mazmorras y contenido PvE; en Cantor y Clérigo es el punto medio entre daño y cura (ej. el Cantor con los dos mantras). Healer (Cantor y Clérigo): sos el único que cura, así que la supervivencia del grupo va antes que tu daño. PvP: contra jugadores; en general es tu equipo de siempre con piezas cambiadas (amuleto, arma) y otras mejoras. En el juego tenés presets para cada una: la ficha oficial muestra solo el que tenías puesto. Cambia los pasos, los nodos marcados y lo que te mostramos de los mejores.'],
equipo: ['Equipo', 'Qué tan buenas son tus piezas, por su nivel base. Desde Season 2 el mejor equipo llega a 126 (Épico resplandeciente, de fabricación); antes el techo era 102, por eso la barra bajó aunque tus piezas sean las mismas. Para subirlo hay que conseguir piezas mejores.'],
enc: ['Encantamiento', 'El «+» de cada pieza (+10, +15). Cada nivel suma nivel de objeto y stats a la pieza. Cada pieza tiene su tope.'],
amp: ['Amplificación', 'Una mejora extra de cada pieza, de +1 a +5, con piedras de amplificación. Cada nivel suma 5 de nivel de objeto; en el arma y los accesorios también suma daño, en la armadura solo defensa.'],
arc: ['Arcanas', 'Cinco cartas (Cáliz, Pergamino, Brújula, Campana y Espejo) que suben niveles de tus skills. Se encantan hasta +5 y cada nivel suma +1 a una de sus skills.'],
dae: ['Daevanion', 'Tableros de nodos que abrís con cristales de Daevanion: salen de subir de nivel y de las mazmorras selladas. Cada nodo da stats o +1 a una skill. Los 4 primeros son los tableros base.'],
spec: ['Especialización', 'Cada skill activa tiene 5 mejoras para elegir en la ventana de skills: 3 se abren en el nivel 8, una en el 12 y otra en el 16. Elegís 1 en el nivel 8, 2 en el 12 y 3 en el 20. Es el salto más grande que da subir una skill.'],
pts: ['Puntos de skill', 'Cada skill sube hasta 10 con puntos de skill. El juego da 383 en total (subir de nivel, misiones regionales y mazmorras selladas): alcanzan para unas 18 skills en 10. Los que te quedan salen de restar lo que ya pusiste.'],
skills: ['Nivel de skill', 'Se arma con puntos (hasta 10), nodos de Daevanion (hasta +4) y líneas de skill del equipo y de las Arcanas. 14 es el tope normal; de ahí para arriba, solo con líneas.'],
gs: ['Piedra sagrada', 'Va una en el arma y otra en la secundaria. Al atacar tiene chance de aplicar su efecto (sellado, parálisis, daño extra). Dos con el mismo efecto aplican uno solo.'],
ms: ['Piedras de maná', 'Van en las ranuras de cada pieza y suman un stat (Ataque, Crítico…). Las PvP solo suman contra jugadores. Se cambian por otras sin perder la pieza.'],
stig: ['Estigmas', 'Skills especiales que van en 5 espacios aparte (el quinto se abre cerca del nivel máximo). Suben solo con Fragmentos de Estigma, hasta 20.'],
ariel: ['Ariel', 'El quinto tablero de Daevanion: da daño contra jefes. Sus nodos se abren con Fragmentos de Ariel de Expedición difícil (100 fragmentos = 1 cristal, hasta 30 por cada Expedición difícil).'],
lineas: ['Líneas', 'Los stats extra de cada pieza, que salen al azar. Los mejores buscan ciertas líneas en cada pieza. En Equipo, tocá una pieza para ver qué tan alto te salió cada una.'],
};
const STEP_GL = { 'amp-arma': 'amp', 'amp-acc': 'amp', 'amp-arm': 'amp', 'amp-brac': 'amp', enc10: 'enc', enc15: 'enc', 'enc-x': 'enc', 'ms-fill': 'ms', cambio: 'il', arc: 'arc', 'arc-grade': 'arc', 'acc-grade': 'enc', 'ms-up': 'ms', dae: 'dae', pts: 'pts', ariel: 'ariel', gear: 'il', gs: 'gs', 'gs-up': 'gs', ms: 'ms' };
const gl = k => GL[k] ? `<button type="button" class="gl" data-que="${k}" aria-label="¿Qué es ${esc(GL[k][0].toLowerCase())}?" aria-expanded="false" aria-controls="pj-gl"></button>` : '';
const glTip = Object.assign(document.createElement('div'), { id: 'pj-gl', className: 'pj-gl' });
glTip.setAttribute('popover', 'auto');
document.body.append(glTip);
let glFrom = null, glClosed = 0;
glTip.addEventListener('toggle', e => { if (e.newState === 'closed') { glClosed = Date.now(); glFrom?.setAttribute('aria-expanded', 'false'); } });
function showGl(btn) {
if (glFrom === btn && Date.now() - glClosed < 300) return;          // el toque que lo cerró (light dismiss) no lo reabre
const [t, d] = GL[btn.dataset.que];
glFrom = btn;
glTip.innerHTML = `<b>${esc(t)}</b><p>${esc(d)}</p>`;
if (!glTip.matches(':popover-open')) glTip.showPopover();
const r = btn.getBoundingClientRect(), W = Math.min(320, innerWidth - 16), H = glTip.offsetHeight;
glTip.style.width = W + 'px';
glTip.style.left = Math.max(8, Math.min(r.left + r.width / 2 - W / 2, innerWidth - W - 8)) + 'px';
glTip.style.top = (r.bottom + 4 + H > innerHeight - 8 ? Math.max(8, r.top - H - 4) : r.bottom + 4) + 'px';
btn.setAttribute('aria-expanded', 'true');
announce(`${t}: ${d}`);
}
addEventListener('click', e => { const b = e.target.closest?.('[data-que]'); if (b) showGl(b); });
addEventListener('scroll', () => { if (glTip.matches(':popover-open')) glTip.hidePopover(); }, { passive: true });
addEventListener('error', e => { const i = e.target; if (i?.tagName === 'IMG' && i.dataset.fb) { const u = i.dataset.fb; delete i.dataset.fb; i.src = u; } }, true);
/* ---------- red ---------- */
class ApiError extends Error { constructor(kind, msg = '', extra = {}) { super(msg); Object.assign(this, { kind }, extra); } }
async function api(path, params, ms = 25000) {
const ctl = new AbortController(), slow = setTimeout(() => ctl.abort(), ms);
const main = fetch(API + path + '?' + new URLSearchParams(params), { signal: ctl.signal });
main.catch(() => {});
let net = false;                                       // TypeError = no hubo conexión (red, o Chrome bloqueó la red local)
const down = e => { net ||= e?.name === 'TypeError'; return false; };
try {
const up = await Promise.race([
main.then(() => true, down),
fetch(API + '/health', { signal: AbortSignal.timeout(3000), cache: 'no-store' }).then(r => r.ok, down),
]);
if (!up) { ctl.abort(); throw new ApiError('offline', '', { lna: net && await lnaBlocked() }); }
let r;
try { r = await main; } catch { throw new ApiError(ctl.signal.aborted ? 'slow' : 'offline'); }
if (r.ok) return await r.json();
const body = await r.json().catch(() => ({}));
if (r.status === 429) throw new ApiError('limit', body.error, { wait: +r.headers.get('Retry-After') || 60 });
if (r.status === 404) throw new ApiError('notfound', body.error);
throw new ApiError('server', body.error || `El servidor respondió ${r.status}.`);
} finally { clearTimeout(slow); }
}
const quick = (path, params) => fetch(API + path + '?' + new URLSearchParams(params), { cache: 'force-cache', signal: AbortSignal.timeout(300) })
.then(r => r.ok ? r.json() : null).catch(() => null);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function pool(tasks, onProg) {
const res = new Array(tasks.length);
let i = 0, done = 0;
const worker = async () => {
while (i < tasks.length) {
const k = i++;
for (;;) {
try { res[k] = await tasks[k](); break; } catch (e) {
if (e.kind !== 'limit') { res[k] = { error: e }; break; }
onProg?.(done, tasks.length, e.wait);
await sleep(e.wait * 1000);
}
}
onProg?.(++done, tasks.length);
}
};
await Promise.all([worker(), worker(), worker()]);
return res;
}
/* ---------- guardado: refs {k, r, s, n, id, c, l, f, i}; mis personajes = hub-personajes con `pj` (core: myChars) ---------- */
const refs = key => store.get(key, []).filter(x => x && x.k);
const same = (a, b) => a.k.toLowerCase() === b.k.toLowerCase();
const isFav = ref => refs(FAV).some(x => same(x, ref));
const mineOf = ref => myChars().find(c => same(c.pj, ref));
function remember(ref) {
store.set(REC, [ref, ...refs(REC).filter(x => !same(x, ref))].slice(0, 8));
if (isFav(ref)) store.set(FAV, refs(FAV).map(x => same(x, ref) ? ref : x));     // nivel y clase al día
const m = mineOf(ref);
if (m) { const p = PJ.get(); const c = p.list.find(x => x.id === m.id); c.pj = ref; c.clase = ref.c || c.clase; PJ.set(p); }
}
const ids = new Map();                                   // k (minúsculas) → characterId, para no buscar de nuevo
for (const x of [...refs(REC), ...refs(FAV), ...myChars().map(c => c.pj)]) if (x.id) ids.set(x.k.toLowerCase(), x.id);
function refOfResult(r, x) {
return { k: keyOf(r, x.serverId, x.name), r, s: x.serverId, n: x.name, id: x.characterId, c: x.class, l: x.level, f: fac(x.raceId), i: x.profileImage };
}
function addMine(ref) {
const p = PJ.get(), wasEmpty = !p.list.length;
let c = p.list.find(x => x.name.toLowerCase() === ref.n.toLowerCase() && (x.server ?? null) === ref.s);
if (!c) {
p.list.push(c = { id: 'c' + Math.random().toString(36).slice(2, 9), name: ref.n, server: ref.s, clase: ref.c || null });
if (wasEmpty) { const t = TK.get(); if (t.done.main) { t.done = { ...t.done, [c.id]: t.done.main }; delete t.done.main; TK.set(t); } }
}
c.pj = ref;
if (!p.list.some(x => x.id === p.principal && x.pj)) p.principal = c.id;
if (!p.activo || wasEmpty) p.activo = c.id;
PJ.set(p);
return p.principal === c.id;
}
function setMain(ref) {
const before = { prof: profile(), pj: PJ.get() };
const p = PJ.get(), c = p.list.find(x => x.pj && same(x.pj, ref));
if (c) { p.principal = c.id; PJ.set(p); }
setProfile({ region: ref.r, server: ref.s, faccion: ref.f });
return () => { setProfile(before.prof); PJ.set(before.pj); };
}
/* ---------- formulario ---------- */
const out = $('#pj-out'), form = $('#pj-q'), inp = $('#pj-n'), selR = $('#pj-reg'), selS = $('#pj-srv');
selR.innerHTML = REGS.map(r => `<option value="${r}">${esc(regName(r))}</option>`).join('');
function fillServers(r, s = '') {
const L = serverList(r);
selS.innerHTML = '<option value="">Todos los servers</option>' + ['elyos', 'asmodian'].map(f =>
`<optgroup label="${FACCION[f]}">${L.filter(x => x.faccion === f).map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</optgroup>`).join('');
selS.value = String(s);
}
const mySrv = r => r === profile().region ? profile().server || '' : '';
selR.value = profile().region;
fillServers(selR.value, mySrv(selR.value));
selR.addEventListener('change', () => fillServers(selR.value, mySrv(selR.value)));
let req = 0, last = null, retry = null, cur = null, again = false, TAB = document.documentElement.classList.contains('mini') ? 'pasos' : 'equipo';   // Equipo por defecto (pedido del dueño 06-12: los pasos son recomendaciones, van después); en mini, los pasos
form.addEventListener('submit', e => {
e.preventDefault();
const q = inp.value.trim();
if (!NAME.test(q)) {
inp.setAttribute('aria-invalid', 'true');
$('#pj-hint').innerHTML = '<b>El nombre va de 2 a 16 letras o números, sin espacios ni símbolos.</b>';
inp.focus();
return;
}
inp.removeAttribute('aria-invalid');
$('#pj-hint').innerHTML = 'De 2 a 16 letras o números.<span class="pj-k"> <kbd>F</kbd> para volver acá.</span>';
const s = +selS.value || null, h = qHash(q, selR.value, s);
if (location.hash === h) search(q, selR.value, s); else { again = true; location.hash = h; }
});
const qHash = (q, r, s) => `#buscar/${r}/${encodeURIComponent(q)}${s ? '/' + slug(serverName(s)) : ''}`;
function parseSearch() {
const m = location.hash.match(/^#buscar\/([a-z]+)\/([^/]+)(?:\/([^/]+))?$/);
if (!m || !REGS.includes(m[1])) return null;
let q;
try { q = decodeURIComponent(m[2]); } catch { return null; }
const s = m[3] ? serverList(m[1]).find(x => slug(x.name) === m[3])?.id : null;
return NAME.test(q) && s !== undefined ? { q, r: m[1], s } : null;
}
/* ---------- estados ---------- */
function busy(on, html = '', skel = false) {
out.setAttribute('aria-busy', String(on));
if (on) out.innerHTML = `<div class="pj-load" role="status"><span class="pj-spin" aria-hidden="true"></span>${html}</div>`
+ (skel ? '<div class="pj-skel" aria-hidden="true"><div class="sk-hd"><i class="sk-pt"></i><span><i></i><i></i></span></div><div class="sk-tabs"><i></i><i></i><i></i><i></i></div><div class="sk-card"><i></i><i></i><i></i></div><div class="sk-card"><i></i><i></i></div></div>' : '');
}
const MSG = {
offline: e => ['Sin conexión con el servidor', e.lna ? LNA_MSG : 'No pude hablar con el servidor de la Bitácora en 3 segundos. Los horarios, avisos y tareas siguen andando; los personajes necesitan conexión.'],
slow: () => ['El servidor tardó demasiado', 'La ficha oficial está lenta o saturada. Probá de nuevo en un rato.'],
limit: e => ['Muchas consultas seguidas', `El servidor limita las búsquedas para no saturar la ficha oficial. Probá de nuevo en ${e.wait} segundos.`],
server: e => ['La ficha oficial no respondió bien', e.message || 'Probá de nuevo en un rato.'],
};
function paintError(e, nfMsg) {
document.documentElement.classList.remove('pj-char');
out.setAttribute('aria-busy', 'false');
const [t, d] = e.kind === 'notfound' ? nfMsg : (MSG[e.kind] || MSG.server)(e);
out.innerHTML = `<div class="pj-msg${e.kind === 'notfound' ? '' : ' bad'}" role="alert" data-kind="${esc(e.kind || 'server')}"><h2>${esc(t)}</h2><p>${esc(d)}</p>
${e.kind === 'notfound' ? '' : `<button type="button" class="btn" id="pj-retry">${ico('i-reset')}Reintentar</button>`}</div>`;
announce(t);
}
/* ---------- búsqueda e inicio ---------- */
async function search(q, r, s) {
const seq = ++req;
retry = () => search(q, r, s);
cur = null;
busy(true, `Buscando «${esc(q)}» en ${esc(s ? serverName(s) : regName(r))}…`);
try {
const res = await api('/api/search', { q, region: r, ...(s && { server: s }) });
if (seq !== req) return;
const ql = q.toLowerCase(), pr = profile(), mf = viewFaccion();
const rank = x => (x.n.toLowerCase() === ql ? 0 : 4) + (x.s === pr.server ? 0 : 2) + (x.f === mf ? 0 : 1);
const list = res.results.map(x => refOfResult(r, x)).map((x, i) => [x, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([x]) => x);
for (const x of list) ids.set(x.k.toLowerCase(), x.id);
last = { q, r, s, list };
if (list.length === 1) { location.hash = hashOf(list[0].k); return; }
paintResults();
} catch (e) {
if (seq === req) paintError(e, [`No encontré «${q}» en ${s ? serverName(s) : regName(r)}`, 'Revisá cómo se escribe o probá con otra región o server.']);
}
}
const clsIco = (c, sz = 20) => CLS_FILE[c] ? icoGame('UT_Class_' + CLS_FILE[c] + '_Large', sz, 'pj-ci') : '';
const card = (x, tag = '') => `<li><a class="pj-card" href="${esc(hashOf(x.k))}">${img(x.i, 48, 'pj-pt')}
<span class="pj-cn"><b>${esc(x.n)}${tag}</b><small>${clsIco(x.c, 16)}${+x.l ? `Nv ${+x.l} · ` : ''}${esc(gclass(x.c || ''))}</small></span>
<span class="pj-cs">${esc(serverName(x.s) || '')}<em class="tag fac-${facOk(x.f)}">${FACCION[x.f] || ''}</em></span></a></li>`;
function paintResults() {
out.setAttribute('aria-busy', 'false');
if (!last.list.length) {
paintError(new ApiError('notfound'), [`No encontré «${last.q}» en ${last.s ? serverName(last.s) : regName(last.r)}`, 'Revisá cómo se escribe o probá con otra región o server.']);
return;
}
const n = last.list.length;
out.innerHTML = `<section class="pj-res" aria-labelledby="pj-res-h"><div class="pj-sh"><h2 id="pj-res-h">${n} personaje${n > 1 ? 's' : ''}</h2>
<span>con «${esc(last.q)}» en ${esc(last.s ? serverName(last.s) : regName(last.r))}${n > 1 ? '. Si hay homónimos, fijate el server.' : ''}</span></div>
<ul class="pj-list">${last.list.map(x => card(x)).join('')}</ul></section>`;
announce(`${n} resultado${n > 1 ? 's' : ''}`);
}
function paintHome() {
out.setAttribute('aria-busy', 'false');
const mine = myChars(), favs = refs(FAV).filter(x => !mine.some(m => same(m.pj, x))), rec = refs(REC).filter(x => !mine.some(m => same(m.pj, x)));
out.innerHTML = `<div class="pj-home">
<section aria-labelledby="pj-h-mio"><div class="pj-sh"><h2 id="pj-h-mio">Mis personajes</h2></div>
${mine.length ? `<ul class="pj-list pj-mios">${mine.map(c => card(c.pj, c.main ? '<em class="tag gold">principal</em>' : '')).join('')}</ul>`
: '<p class="pj-empty">Buscá tu personaje arriba y tocá <b>Es mi personaje</b>: queda acá y en Tareas. Podés sumar todos los que juegues.</p>'}</section>
${favs.length ? `<section aria-labelledby="pj-h-fav"><div class="pj-sh"><h2 id="pj-h-fav">Favoritos</h2></div><ul class="pj-list">${favs.map(x => card(x)).join('')}</ul></section>` : ''}
${rec.length ? `<section aria-labelledby="pj-h-rec"><div class="pj-sh"><h2 id="pj-h-rec">Recientes</h2><button type="button" class="linkbtn" id="pj-clear">Borrar recientes</button></div>
<ul class="pj-list">${rec.map(x => card(x)).join('')}</ul></section>` : ''}
<section class="pj-tobl" aria-labelledby="pj-h-top"><div class="pj-sh"><h2 id="pj-h-top">Qué usan los mejores</h2><span>equipo, estigmas y builds de cada clase</span></div>
<ul class="pj-cls">${Object.entries(CLS_FILE).map(([es, en]) => `<li><a href="#builds/${en.toLowerCase()}">${icoGame('UT_Class_' + en + '_Large', 32)}<span>${esc(gclass(es))}</span></a></li>`).join('')}</ul></section>
</div>`;
}
/* ---------- ruta ---------- */
function parseHash() {
let parts;
try { parts = location.hash.slice(1).split('/').map(decodeURIComponent); } catch { return null; }
if (parts.length !== 3) return null;
const r = parts[0].toLowerCase(), srv = REGS.includes(r) && serverList(r).find(x => slug(x.name) === parts[1].toLowerCase());
return srv && NAME.test(parts[2]) ? { r, s: srv.id, n: parts[2] } : null;
}
function route() {
if (tip.matches(':popover-open')) tip.hidePopover();
if (glTip.matches(':popover-open')) glTip.hidePopover();
document.documentElement.classList.toggle('pj-char', !!parseHash());   // en una ficha: sin título ni buscador (vuelve con «Personajes» o F)
setTitle();
if (!location.hash || location.hash === '#') { req++; cur = null; paintHome(); return; }
const sq = parseSearch();
if (sq) {
req++; cur = null;
inp.value = sq.q; selR.value = sq.r; fillServers(sq.r, sq.s || '');
if (!again && last && last.q === sq.q && last.r === sq.r && last.s === sq.s) paintResults(); else search(sq.q, sq.r, sq.s);
again = false;
return;
}
const bl = location.hash.match(/^#builds(?:\/([a-z]+))?$/);
if (bl) {                                              // lo que usan los top sin personaje: #builds[/<clase>]
req++; cur = null;
out.setAttribute('aria-busy', 'false');
out.innerHTML = '<div class="pj-x"></div>';
const main = myChars().find(c => c.main) || myChars()[0];
mod().then(m => { if (location.hash === bl[0]) m.view($('.pj-x', out), null, { cls: bl[1] || CLS_KEY[main?.pj?.c] }); });
return;
}
const p = parseHash();
if (!p) {
req++;
paintError(new ApiError('notfound'), ['Ese enlace no es válido', 'Tiene que ser región/server/nombre, como el que queda en la barra de direcciones al abrir una ficha. Buscá el personaje arriba.']);
return;
}
if (cur && same(cur.ref, { k: keyOf(p.r, p.s, p.n) })) return;      // ya está abierta (p. ej. se corrigió la mayúscula)
openChar(p);
}
addEventListener('hashchange', route);
async function openChar(p, fresh = false) {
const seq = ++req, k = keyOf(p.r, p.s, p.n), where = `${serverName(p.s)} (${regName(p.r)})`, known = ids.get(k.toLowerCase());
retry = () => openChar(p, fresh);
if (!fresh) busy(true, `Abriendo a <b>${esc(p.n)}</b> en ${esc(where)}…`, true);
else { const rb = $('#pj-ref'); rb.disabled = true; rb.textContent = 'Refrescando…'; }
const early = !fresh && known ? quick('/api/character', { id: known, server: p.s, region: p.r }) : null;
const net = (async () => {
let id = known, d;
for (let tries = 0; !d; tries++) {
if (!id) {
const res = await api('/api/search', { q: p.n, region: p.r, server: p.s });
const hit = res.results.find(x => x.serverId === p.s && x.name.toLowerCase() === p.n.toLowerCase());
if (!hit) throw new ApiError('notfound');
id = hit.characterId;
}
try { d = await api('/api/character', { id, server: p.s, region: p.r, ...(fresh && { fresh: 1 }) }); }
catch (e) { if (e.kind !== 'notfound' || tries) throw e; ids.delete(k.toLowerCase()); id = null; }   // id guardado viejo: buscar de nuevo
}
return [d, id];
})();
net.catch(() => {});
const prev = cur;
let shown = null;
const show = (d, id) => {
const pr = d.profile, ref = { k: keyOf(p.r, p.s, pr.name), r: p.r, s: p.s, n: pr.name, id, c: pr.class, l: pr.level, f: fac(pr.raceId), i: pr.image };
ids.set(ref.k.toLowerCase(), id);
const was = cur;
if (!was || !same(was.ref, ref)) BOARD = 0;          // el tablero elegido es de esa ficha: otro personaje arranca en el primero
cur = { ref, d, x: was && same(was.ref, ref) && was.d.cachedAt === d.cachedAt ? was.x : null };
if (hashOf(ref.k) !== location.hash) history.replaceState(null, '', hashOf(ref.k));
remember(ref);
paintChar();
loadDetail(cur);
loadCurated(cur);
if (!shown && !fresh) { scrollTo({ top: 0 }); announce(`Ficha de ${pr.name}`); }
shown = d;
};
try {
const hit = early && await early;
if (hit?.profile && seq === req) show(hit, known);
const [d, id] = await net;
if (seq !== req) return;
if (!shown || d.cachedAt !== shown.cachedAt) show(d, id);
if (fresh) toast(prev && prev.d.cachedAt === d.cachedAt ? 'La ficha oficial todavía no deja refrescar este personaje. Probá en unos minutos.' : `Ficha de <b>${esc(d.profile.name)}</b> actualizada.`);
} catch (e) {
if (seq !== req) return;
if ((fresh || shown) && cur) { toast(esc((MSG[e.kind] || MSG.server)(e)[0]) + '. La ficha que ves es la de antes.'); return; }
paintError(e, [`No encontré a ${p.n} en ${where}`, 'Puede que haya cambiado de nombre o de server, o que el enlace tenga un error. Buscalo arriba.']);
}
}
/* ---------- detalle: piezas y tableros (para nivel de objeto, skills por fuente, pasos y Daevanion) ---------- */
const detailCache = new Map();
async function loadDetail(c) {
const key = `${c.ref.k}|${c.d.cachedAt}`, q = { id: c.ref.id, server: c.ref.s, region: c.ref.r };
if (c.x) return;
let x = detailCache.get(key);
if (!x) {
c.prog = [0, 1];
const hit = await quick('/api/sheet', q);                // guardado y del mismo momento que la ficha: sirve tal cual
if (hit?.cachedAt === c.d.cachedAt) x = hit;
else try { x = await api('/api/sheet', q, 60000); } catch (e) {
if (e.kind !== 'notfound') { c.err = e; if (cur === c) paintPanel(); return; }
const eq = c.d.equipment || [], bd = c.d.daevanion || [];
const order = [...bd.slice(0, 4).map(b => ['b', b]), ...eq.filter(e => e.slot <= 14 || isArcana(e.slot)).map(e => ['i', e]),
...bd.slice(4).map(b => ['b', b]), ...eq.filter(e => !(e.slot <= 14 || isArcana(e.slot))).map(e => ['i', e])];
x = { items: {}, boards: {} };
const r = await pool(order.map(([t, o]) => () => t === 'b'
? api('/api/daevanion', { ...q, board: o.id }).then(v => { x.boards[o.id] = v; })
: api('/api/item', { ...q, itemId: o.id, enchantLevel: o.enchant || 0, exceedLevel: o.exceed || 0, slotPos: o.slot }).then(v => { x.items[o.slot] = v; })),
(n, of, wait) => { c.prog = [n, of, wait]; if (cur === c && TAB === 'pasos') paintPanel(); });
if (r.every(v => v?.error)) { c.err = r[0].error; if (cur === c) paintPanel(); return; }
}
detailCache.set(key, x);
}
c.x = x;
c.err = null;
if (cur === c) { paintBuild(); markIl(); paintPanel(); }
loadEn(c);
}
function loadEn(c) {
if (gameLang() !== 'en' || !c.x || c.xen || c.xenP) return;
c.xenP = api('/api/sheet', { id: c.ref.id, server: c.ref.s, region: c.ref.r, lang: 'en' }, 60000)
.then(v => { c.xen = v; if (cur === c && TAB === 'daevanion') paintPanel(); }, () => {});
}
const boardTxt = (c, id) => (gameLang() === 'en' && c.xen?.boards?.[id]) || c.x.boards[id];
const nodeTxt = (c, id, n) => { const e = gameLang() === 'en' && c.xen?.boards?.[id]?.nodeList?.find(x => x.nodeId === n.nodeId) || n; return (e.effectList || []).map(x => x.desc).join(', ') || e.name; };
let CUR = new Map();
async function loadCurated(c) {
const cls = CLS_KEY[c.d.profile.class];
if (!cls || CUR.has(cls)) return;
CUR.set(cls, null);
const paint = () => { if (cur === c) { paintBuild(); if (c.x && ['pasos', 'skills', 'daevanion', 'equipo'].includes(TAB)) paintPanel(); } };
const hit = quick('/api/curated', { class: cls }), net = api('/api/curated', { class: cls });   // lo guardado ya; la de ahora (ETag) si cambió
net.catch(() => {});
const h = await hit;
if (h) { CUR.set(cls, h); paint(); }
let v; try { v = await net; } catch { if (!h) { CUR.delete(cls); paint(); } return; }   // sin top: Equipo sale del esqueleto, sin marcas
if (h && JSON.stringify(v) === JSON.stringify(h)) return;
CUR.set(cls, v); paint();
}
const curated = c => CUR.get(CLS_KEY[c.d.profile.class]) || null;
const topSkills = (c, k) => topLevels(curated(c)?.top, k);
const estStored = ref => estMig({ si: [], no: [], ...store.get(EST, {})[ref.k.toLowerCase()] });
const styleOf = (c, k) => { const s = estOf(estStored(c.ref), k), no = new Set(s.no); return new Set([...estilo(c.d, c.x?.items || {}, topSkills(c, k)), ...s.si].filter(x => !no.has(x))); };
const setEst = (ref, key, v, k) => putEst(ref, estSet(estStored(ref), key, v, k));
function putEst(ref, e) {
const m = store.get(EST, {}), lk = ref.k.toLowerCase();
if (!estEmpty(e)) m[lk] = e; else delete m[lk];
store.set(EST, Object.fromEntries(Object.entries(m).slice(-60)));
}
function pinOf(c, k, steps) {
const id = estOf(estStored(c.ref), k).pin || '';
if (id && !steps.some(s => s.id === id && s.id !== 'gear')) { putEst(c.ref, estPin(estStored(c.ref), '', k)); return ''; }
return id;
}
function savePaso() {
if (!cur?.x || !own()) return;
const k = kindOf(cur), P = plan(cur.d, cur.x.items, cur.x.boards, k, topSkills(cur, k), styleOf(cur, k)), cp = +cur.d.profile.combatPower || 0, g = gateOf(cp);
const hid = new Set(estStored(cur.ref).no), on = pinFirst(P.steps.filter(s => !hid.has('paso:' + s.id)), pinOf(cur, k, P.steps)), s = on.find(x => x.id !== 'gear') || on[0];
const m = store.get(PASO, {}), lk = cur.ref.k.toLowerCase(), v = { t: s?.title || '', low: !!P.low, lv: +cur.d.profile.level || 0, il: P.path.il, cp, nx: g.next ? gname(g.next, 'short') || gname(g.next) : '', need: g.need, at: cur.d.cachedAt || 0 };
if (JSON.stringify(m[lk]) === JSON.stringify(v)) return;
delete m[lk];
store.set(PASO, Object.fromEntries([...Object.entries(m), [lk, v]].slice(-8)));
}
/* ---------- build que sigue (Estándar / Healer / PvP), guardada por personaje ---------- */
const kindStored = ref => store.get(BLD, {})[ref.k.toLowerCase()] || null;
const okKind = (c, k) => kindsOf(c).some(([v]) => v === k) ? k : null;
const kindOf = c => okKind(c, kindStored(c.ref)) || guess(c).kind;
const own = () => !!(cur && mineOf(cur.ref));
const guess = c => { const g = kindGuess(c.d, c.x?.items, curated(c)?.method?.kindSets); return okKind(c, g.kind) ? g : { kind: 'pve', sig: [] }; };
function paintBuild() {
const box = $('#pj-bld');
if (!box || !cur) return;
savePaso();
const g = guess(cur), k = kindOf(cur), st = okKind(cur, kindStored(cur.ref));
const why = (own() ? 'Sugerida por lo que tenés puesto' : 'Sugerida por lo que lleva puesto') + (g.sig.length ? `: ${g.sig.join(', ')}` : '');
for (const [b, id] of [[box, 'pj-bl-l'], [$('#pj-bld2'), 'pj-bl-l2']]) if (b) b.innerHTML = `<span class="sr" id="${id}">Build</span>
<div class="pj-kseg" role="group" aria-labelledby="${id}">${kindsOf(cur).map(([v, l]) => `<button type="button" data-kind="${v}" aria-pressed="${v === k}"${v === g.kind && !st ? ` title="${esc(why)}"` : ''}>${KGLYPH[v]}${l}${v === g.kind && !st ? ' <small>sugerida</small>' : ''}</button>`).join('')}</div>${gl('build')}`;
}
/* ---------- ficha ---------- */
function paintChar() {
const { ref, d } = cur, p = d.profile, fav = isFav(ref), mine = mineOf(ref), all = myChars();
out.setAttribute('aria-busy', 'false');
setTitle(`${p.name} · Personaje · Bitácora Daeva`);
out.innerHTML = `<article class="pj-f" aria-labelledby="pj-nm">
${all.length > 1 || (all.length && !mine) ? `<nav class="pj-mine" aria-label="Mis personajes"><span>Mis personajes</span><ul>${all.map(c => `<li><a href="${esc(hashOf(c.pj.k))}"${same(c.pj, ref) ? ' aria-current="page"' : ''}>${clsIco(c.pj.c, 18)}${esc(c.pj.n)}${c.main ? `<span class="sr"> (principal)</span>${ico('i-star-on', 'pj-mst')}` : ''}</a></li>`).join('')}</ul></nav>` : ''}
<header class="pj-hd">
${IMG_OK.test(p.image || '') ? `<span class="pj-atm" aria-hidden="true">${img(p.image, 96)}</span>` : ''}
<span class="pj-ptf">${img(p.image, 96, 'pj-pt pj-pt-l', '')}</span>
<div class="pj-hm">
<a class="pj-back" href="#" title="Volver al buscador (F)">${ico('i-r')}Personajes</a>
<h2 id="pj-nm" class="pj-nm">${esc(p.name)}</h2>
<p class="pj-meta">${clsIco(p.class)}<span>${esc(gclass(p.class))} · Nv ${+p.level || 0}</span><span>${esc(p.server || serverName(ref.s))}</span><span class="fac-${facOk(ref.f)}">${FACCION[ref.f]}</span>${p.legion ? `<span class="pj-leg">Legión ${esc(p.legion)}</span>` : ''}</p>
<p class="pj-upd"><span id="pj-ago" class="cd"></span> · <button type="button" class="linkbtn" id="pj-ref"></button>${mine && !mine.main ? ' · <button type="button" class="linkbtn" id="pj-main">Usar como principal</button>' : ''}</p>
</div>
<div class="pj-num">
<dl class="pj-big"><div><dt title="${esc(GL.il?.[1] || '')}">Nivel de objeto</dt><dd id="pj-il">${nf(p.itemLevel)}</dd></div><div><dt title="${esc(GL.cp?.[1] || '')}">Poder de combate</dt><dd>${nf(p.combatPower)}</dd></div></dl>
${gateHtml(+p.level || 0, +p.combatPower || 0)}
</div>
<div class="pj-acts">
<button type="button" class="iconbtn" id="pj-fav" aria-pressed="${fav}" aria-label="Favorito" title="Favorito (G)">${ico(fav ? 'i-star-on' : 'i-star')}</button>
<span id="pj-mio-slot">${mioBtn(ref)}</span>
</div>
</header>
<div class="pj-bld pj-bld2" id="pj-bld2"></div>
<div class="pj-bar">
<nav class="pj-tabs" aria-label="Vistas de la ficha">${[['equipo', 'Equipo'], ['skills', 'Skills'], ['daevanion', 'Daevanion'], ['builds', 'Builds'], ['genus', 'Genus'], ['pasos', 'Próximos pasos', 'Pasos'], ['logros', 'Logros']].map(([k, l, sh]) => `<button type="button" data-tab="${k}" aria-pressed="${k === TAB}">${sh ? `<span class="pj-tl">${l}</span><span class="pj-ts" aria-hidden="true">${sh}</span>` : l}</button>`).join('')}</nav>
<div class="pj-bld" id="pj-bld"></div>
</div>
<div class="pj-x" id="pj-x"></div>
<p class="pj-src">Datos públicos de la ficha oficial del juego, a través del servidor de la Bitácora (guarda cada ficha 30 min).</p>
</article>`;
paintBuild();
markIl();
paintPanel();
bind($('#pj-ago'), now => {
const m = Math.max(0, Math.floor((now - d.cachedAt) / 60e3));
return [`Actualizado ${m < 1 ? 'recién' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.floor(m / 60)} h` : `hace ${Math.floor(m / 1440)} d`}`, d.cachedAt + (m + 1) * 60e3];
});
const rb = $('#pj-ref');
bind(rb, now => {
const left = d.refreshAvailableAt - now;
rb.disabled = left > 0;
return left > 0 ? [`Refrescar en ${fmtLeft(left)}`, now + leftNext(left)] : ['Refrescar', Infinity];
});
}
function gateHtml(lv, cp) {
if (lv && lv < LEVEL_CAP) return `<p class="pj-gate"><span class="meter" aria-hidden="true"><i style="--p:${(lv / LEVEL_CAP).toFixed(3)}"></i></span><span>Nivel <b>${lv}</b> de ${LEVEL_CAP}</span></p>`;
if (!cp) return '<p class="pj-gate"><span class="meter" aria-hidden="true"><i style="--p:0"></i></span><span>Sin poder de combate en la ficha</span></p>';
const g = gateOf(cp), nx = g.next;
if (!nx) return '<p class="pj-gate"><span class="meter" aria-hidden="true"><i style="--p:1"></i></span><span>Todo abierto</span></p>';
const p = Math.max(0, Math.min(1, (cp - g.prev) / (nx.cp - g.prev)));
return `<p class="pj-gate" title="${esc(`${gname(nx)}: pide ${nf(nx.cp)} de poder de combate`)}"><span class="meter" aria-hidden="true"><i style="--p:${p.toFixed(3)}"></i></span><span>${esc(gname(nx, 'short') || gname(nx))} · faltan <b>${nf(g.need)}</b> de poder</span></p>`;
}
const KGLYPH = {
pve: '<svg class="kg" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.8 17.2 10 10 17.2 2.8 10z"/><circle cx="10" cy="10" r="1.6" fill="currentColor" stroke="none"/></svg>',
pvp: '<svg class="kg" viewBox="0 0 20 20" aria-hidden="true"><use href="#i-pvp"/></svg>',
support: '<svg class="kg" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16c0-7 4.5-11.5 12-12-.5 7.5-5 12-12 12z"/><path d="M4 16 11 9"/></svg>',
};
const mioBtn = ref => mineOf(ref)
? `<button type="button" class="btn ghost" id="pj-mio" aria-pressed="true" title="Sacarlo de Mis personajes (y de Tareas)">${ico('i-check')}Tuyo<span class="pj-quit">· Quitar</span></button>`
: `<button type="button" class="btn gold" id="pj-mio" aria-pressed="false" title="Lo suma a Mis personajes y a Tareas">${ico('i-plus')}Es mi personaje</button>`;
function markIl() {
const n = $('#pj-il');
if (!n || !cur?.x) return;
const t = ilvlOf(cur.d, cur.x.items, cur.x.boards).total, il = cur.d.profile.itemLevel || 0;
n.dataset.ilCalc = t;
n.title = t === il ? '' : `La cuenta pieza por pieza da ${nf(t)}: puede faltar una pieza o un tablero. Los pasos usan el oficial.`;
}
/* ---------- pestañas ---------- */
function paintPanel() {
const x = $('#pj-x');
if (!x || !cur) return;
if (document.documentElement.classList.contains('mini')) TAB = 'pasos';   // mini no tiene pestañas: siempre los pasos (puede prenderse después de cargar)
for (const b of $$('.pj-tabs button')) b.setAttribute('aria-pressed', String(b.dataset.tab === TAB));
const nav = $('.pj-tabs'), on = nav?.querySelector('[aria-pressed=true]');
if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, on.offsetLeft - nav.offsetLeft - 16);
if (TAB === 'builds') { x.innerHTML = '<p class="pj-load"><span class="pj-spin" aria-hidden="true"></span>Cargando…</p>'; const c = cur; mod().then(m => { if (cur === c && TAB === 'builds') m.view(x, c, { kind: kindOf(c) }); }, () => { x.innerHTML = '<p class="tip-err">No pude cargar esta vista. Revisá la conexión y recargá la página.</p>'; }); return; }
if (TAB === 'genus') { const c = cur; x.innerHTML = '<p class="pj-load"><span class="pj-spin" aria-hidden="true"></span>Cargando…</p>'; gnMod().then(m => m.load().then(() => { if (cur === c && TAB === 'genus') m.view(x, c, { kind: kindOf(c) }); })).catch(() => { if (cur === c && TAB === 'genus') x.innerHTML = '<p class="tip-err">No pude cargar esta vista. Revisá la conexión y recargá la página.</p>'; }); return; }
if (TAB === 'logros') { const c = cur; lgMod().then(m => { if (cur === c && TAB === 'logros') m.view(x, c); }, () => { x.innerHTML = '<p class="tip-err">No pude cargar esta vista. Revisá la conexión y recargá la página.</p>'; }); return; }
if (TAB === 'equipo') {
const c = cur, cls = CLS_KEY[c.d.profile.class], go = m => { if (cur === c && TAB === 'equipo') m.gear(x, c, kindOf(c)); };
if (!c.x || CUR.get(cls) === null) { x.innerHTML = equipHtml(); return; }
if (modM) return go(modM);
x.innerHTML = equipHtml();
mod().then(go, () => { x.innerHTML = '<p class="tip-err">No pude cargar esta vista. Revisá la conexión y recargá la página.</p>'; });
return;
}
if (!cur.x) { x.innerHTML = waitHtml(); return; }
x.innerHTML = TAB === 'pasos' ? stepsHtml() : TAB === 'skills' ? skillsHtml() : daeHtml();
if (TAB === 'daevanion') paintBoard();
}
function waitHtml() {
if (cur.err) return `<div class="pj-msg bad" role="alert"><h3>${esc((MSG[cur.err.kind] || MSG.server)(cur.err)[0])}</h3><p>Sin el detalle de las piezas y los tableros no puedo calcular esto. El resto de la ficha sigue andando.</p><button type="button" class="btn" id="pj-xretry">${ico('i-reset')}Reintentar</button></div>`;
const [n, of, wait] = cur.prog || [0, 1];
const t = wait ? `El servidor pide esperar ${wait} s para no saturar la ficha oficial (${n} de ${of})…` : of > 1 ? `Leyendo tus piezas y tableros: ${n} de ${of}…` : 'Leyendo tus piezas y tableros…';
return `<div class="pj-wait" role="status"><span class="pj-spin" aria-hidden="true"></span>${t}</div>${TAB === 'pasos' ? `<div class="st-w st-sk" aria-hidden="true"><section class="st-m"><h3 class="pj-h">Qué hacer ahora</h3><ol class="st-l">${'<li class="st"></li>'.repeat(5)}</ol></section><section class="rt-w pj-lam"><h3 class="pj-sh3">Cómo vas</h3><p class="rt-vd"></p><ol class="rt-l">${'<li class="rt"></li>'.repeat(5)}</ol></section></div>` : ''}`;
}
/* ---------- próximos pasos: el camino y cómo vas ---------- */
const WAY = { Amplificación: 'amp', Encantamiento: 'enc', Arcanas: 'arc' };
const ST_TXT = { equipo: 'Qué tan buenas son tus piezas', enc: 'El «+» de cada pieza', amp: 'La mejora extra, con piedras', arc: 'Las 5 cartas que suben skills', dae: 'Los 4 tableros base' };
function whereHtml(P) {
const cp = +cur?.d?.profile?.combatPower || 0, g = gateOf(cp), nx = g.next, y = own(), roof = P.path.roof, L = gateOf(P.path.il, LUDRA, 'il').next;
const name = x => esc(gname(x, 'short') || gname(x)), te = y ? 'te' : 'le';
const cpTxt = !cp ? '' : !nx ? (y ? 'Ya entrás a todo lo que pide poder de combate.' : 'Ya entra a todo lo que pide poder de combate.')
: `${g.cur?.in ? `Ya ${y ? 'entrás' : 'entra'} a <b>${esc(gname(g.cur, 'in'))}</b>. ` : ''}Para <b>${name(nx)}</b> ${te} falta${g.need > 1 ? 'n' : ''} <b>${nf(g.need)}</b> de poder de combate. Lo suben los pasos de «Qué hacer ahora»; cuánto cada uno, no lo sabemos.`;
const luTxt = L ? `<b>${name(L)}</b> sigue pidiendo nivel de objeto: ${te} falta${P.path.il - L.il < -1 ? 'n' : ''} <b>${nf(L.il - P.path.il)}</b>, ${roof >= L.il ? `${te} alcanza mejorando lo que ${y ? 'tenés' : 'tiene'}.` : `${y ? 'vas' : 'va'} a necesitar mejor equipo.`}` : '';
return [cpTxt, luTxt].filter(Boolean).join(' ');
}
function levelHtml(lv) {
const y = own();
return `Nivel <b>${+lv || 0}</b> de ${LEVEL_CAP}. Lo que más rinde ahora es subir de nivel con la historia; en el ${LEVEL_CAP}, acá ${y ? 'vas' : 'va'} a ver qué mejorar primero y cómo ${y ? 'estás' : 'está'} contra los mejores.`;
}
const heroOf = g => {
const i = g.findIndex(t => /^\+[\d.,]+ de nivel de objeto/.test(t)), j = i >= 0 ? i : g.findIndex(t => /^\+[\d.,]+ \S/.test(t));
const m = j >= 0 && g[j].match(/^(\+[\d.,]+) (?:de )?(nivel de objeto|niveles? de \S+|\S+)(.*)$/);
if (!m) return [null, g];
const rest = g.filter((_, k) => k !== j);
if (m[3].trim()) rest.unshift(m[3].trim().replace(/^./, c => c.toUpperCase()));
return [[m[1], m[2]], rest];
};
const ST_VIS = 5;
const estBtn = (key, v, t, cls = '', tt = '') => `<button type="button" class="linkbtn est${cls ? ' ' + cls : ''}" data-est="${esc(key)}" data-v="${v}"${tt ? ` title="${esc(tt)}"` : ''}>${t}</button>`;
function stepsHtml() {
const k = kindOf(cur), P = plan(cur.d, cur.x.items, cur.x.boards, k, topSkills(cur, k), styleOf(cur, k)), st = stations(cur.d, cur.x.items, cur.x.boards), y = own();
const C = curated(cur), noTop = !P.low && C?.top && !C.top[k]?.slots;
const cl = gclass(cur.d.profile.class), tot = C?.top?.all?.n || 0;
const ofN = C?.top?.[k]?.from?.pool ? C.method?.pool?.screened || 200 : tot;
const src = !P.low && C?.top && /^\d{4}-\d\d-\d\d/.test(C.v || '') ? `Los top: ${noTop ? `los ${tot} ${cl}` : `${C.top[k]?.n || 0} ${cl} ${KIND_ES[k]} de los ${ofN}`} con más poder de combate de Global · semana del ${C.v.slice(8, 10)}/${C.v.slice(5, 7)}` : '';
const note = !noTop ? '' : `Sin top ${KIND_ES[k]} esta semana: ${y ? 'te comparamos' : 'lo comparamos'} con los top de toda la clase${k === 'support' ? ', que pegan y no curan. Tomalo como orientación.' : '.'}`;
const by = new Map((cur.d.equipment || []).map(e => [e.slot, e]));
const hid = new Set(estStored(cur.ref).no.filter(x => x.startsWith('paso:')).map(x => x.slice(5))), off = P.steps.filter(s => hid.has(s.id));
const pin = pinOf(cur, k, P.steps), on = pinFirst(P.steps.filter(s => !hid.has(s.id)), pin);
const act = on.filter(s => s.id !== 'gear'), gear = on.find(s => s.id === 'gear'), nVis = gear ? ST_VIS - 1 : ST_VIS;
const more = act.slice(nVis), cheapN = more.filter(s => s.cheap).length;
const pinBtn = s => s.id === 'gear' ? '' : `<button type="button" class="linkbtn st-pn" data-pin="${s.id}" data-v="${s.id === pin ? '' : s.id}">${s.id === pin ? 'Soltar' : 'Fijar primero'}</button>`;
const ic = (s, z) => `<span class="ic${z === 64 ? ' s64' : ''}">${s.icon ? img(s.icon, z, 'st-ic') : s.board ? icoGame('board_icon_unique_open', z, 'st-ic') : s.id === 'lvl' && CLS_FILE[cur.d.profile.class] ? icoGame('UT_Class_' + CLS_FILE[cur.d.profile.class] + '_Large', z, 'st-ic') : ''}</span>`;
const body = s => {
const q = s.id.startsWith('stig') ? 'stig' : s.T ? 'spec' : STEP_GL[s.id];
return (GL[q] ? `<p class="st-q" data-gl="${q}"><b>${esc(GL[q][0])}.</b> ${esc(GL[q][1])}</p>` : '')
+ (s.skills ? `<ul class="st-sk2">${s.skills.map(x => `<li>${img(x.icon, 24)}<span>${esc(x.name)} <b>+${x.n}</b>${x.T ? ` <em>llega a ${x.T}</em>` : ''}</span></li>`).join('')}</ul>` : '')
+ (s.detail ? `<p class="st-dt">${esc(s.detail)}${s.own ? ' ' + estBtn(s.own, 'no', 'Sugerime lo de los top') : ''}</p>` : '')
+ (P.low ? '' : `<p class="st-x">${s.ch ? estBtn(s.ch, 'si', 'Es mi elección') : ''}${pinBtn(s)}${estBtn('paso:' + s.id, 'no', 'No me interesa', 'st-no')}</p>`);
};
const fold = (s, row) => { const b = body(s); return b ? `<details class="st-f"><summary class="st-row">${row}</summary><div class="st-o">${b}</div></details>` : `<div class="st-row">${row}</div>`; };
const li = (s, i) => {
const [h, rest] = heroOf(s.gain);
return `<li class="st${s.id === pin ? ' st-fx' : ''}" data-step="${s.id}">${fold(s, `<span class="st-n">${i + 1}</span>${ic(s, i ? 48 : 64)}
<span class="st-b"><span class="st-th"><b class="st-t">${esc(s.title)}</b>${s.id === pin ? '<em class="st-fj">fijado</em>' : ''}${s.cheap ? '<em class="st-ch">barato</em>' : ''}</span>${rest.length ? `<span class="st-g">${rest.map(t => `<span>${esc(t)}</span>`).join('')}</span>` : ''}${s.skills ? `<span class="st-ski" aria-hidden="true">${s.skills.map(x => `<span class="ic">${img(x.icon, 28)}<b>+${x.n}</b></span>`).join('')}</span>` : ''}${s.cost || s.sure !== 'seguro' ? `<span class="st-c">${esc(s.cost || '')}${s.sure === 'seguro' ? '' : ' <em class="st-s" title="Depende de cosas que la ficha no muestra o de promedios">aprox.</em>'}</span>` : ''}</span>
${h ? `<span class="st-v"><b>${esc(h[0])}</b><small>${esc(h[1])}</small></span>` : ''}`)}</li>`;
};
const roofLi = s => {
const il = P.path.il, roof = P.path.roof, top = +String(s.gain[0] || '').replace(/\D/g, '') || 0;
const hi = Math.max(il + 1, roof, top), lo = Math.max(0, il - (hi - il) / 4), at = x => ((x - lo) / (hi - lo)).toFixed(4);
const lb = (c, t, x) => `<span class="st-sl st-sl-${c}" style="--p:${at(x)}">${t} <b>${nf(x)}</b></span>`;
const sc = `<span class="st-sc" role="img" aria-label="${esc(`${y ? 'Tenés' : 'Tiene'} ${nf(il)} de nivel de objeto; mejorando lo que ${y ? 'tenés llegás' : 'tiene llega'} a ${nf(roof)}${top ? `; los top, ${nf(top)}` : ''}`)}" style="--a:${at(il)};--b:${at(roof)}${top ? `;--c:${at(top)}` : ''}">
<span class="st-sls" aria-hidden="true">${lb('me', y ? 'vos' : 'ahora', il)}${lb('roof', 'techo', roof)}${top ? lb('top', 'los top', top) : ''}</span>
<span class="st-tr" aria-hidden="true"><i class="st-ta"></i><i class="st-tb"></i><i class="st-mk st-mk-me"></i><i class="st-mk st-mk-roof"></i>${top ? '<i class="st-mk st-mk-top"></i>' : ''}</span></span>`;
return `<li class="st st-roof" data-step="gear">${fold(s, `<span class="st-n" aria-hidden="true"></span><span class="st-b"><span class="st-th"><b class="st-t">Hasta dónde llega este equipo</b></span>${sc}${s.gain.length > 1 ? `<span class="st-g">${s.gain.slice(1).map(t => `<span>${esc(t.replace(/^./, c => c.toUpperCase()))}</span>`).join('')}</span>` : ''}</span>`)}</li>`;
};
const steps = act.slice(0, nVis).map(li).join('')
+ (more.length ? `<li class="st-more"><details><summary><span class="st-n" aria-hidden="true"></span>Ver ${more.length} paso${more.length > 1 ? 's' : ''} más${cheapN ? ` <small>· ${cheapN} barato${cheapN > 1 ? 's' : ''}</small>` : ''}</summary><ol class="st-l">${more.map((s, i) => li(s, nVis + i)).join('')}</ol></details></li>` : '')
+ (gear ? roofLi(gear) : '');
const pic = { equipo: by.get(5)?.icon || by.get(1)?.icon, enc: by.get(1)?.icon, arc: by.get(41)?.icon };
const sIco = s => `<span class="ic s32">${s.k === 'amp' ? icoGame('Icon_Item_Enchant_Amplify_A_001', 32, 'rt-i') : s.k === 'dae' ? icoGame('board_icon_legend_open', 32, 'rt-i') : img(pic[s.k], 32, 'rt-i')}</span>`;
const way = Object.fromEntries(P.path.ways.map(w => [WAY[w[0]] || 'dae', w[1]]));
const route = st.map(s => {
const q = s.of ? Math.min(1, s.v / s.of) : 0, w = way[s.k], vs = s.k === 'equipo' ? `nivel ${nf(s.v)} de ${nf(s.of)}` : s.k === 'dae' ? `${nf(s.v)} de ${nf(s.of)} puntos` : `${nf(s.v)} de ${nf(s.of)}`;
return `<li class="rt rt-${s.k}"><button type="button" class="rt-a" data-tab="${s.k === 'dae' ? 'daevanion' : 'equipo'}" title="${esc(`${ST_TXT[s.k]}: ${vs}${w ? `. Al tope suma ${nf(w)} de nivel de objeto` : ''}${s.tip ? `. ${s.tip}` : ''}`)}">${sIco(s)}<b class="rt-t">${s.t}</b><span class="rt-v">${Math.round(q * 100)} %</span><span class="meter" aria-hidden="true"><i style="--p:${q.toFixed(3)}"></i></span><small class="rt-p">${w ? `+${nf(w)} posibles` : esc(vs)}</small></button></li>`;
}).join('');
return `<div class="st-w">
<section class="pj-sec st-m" aria-labelledby="st-h"><h3 id="st-h" class="pj-h">Qué hacer ahora <small>${P.low ? `hasta nivel ${LEVEL_CAP}` : 'primero lo que más rinde'}</small></h3>
${note ? `<p class="st-note" role="note">${esc(note)}</p>` : ''}
${on.length ? `<ol class="st-l">${steps}</ol>` : off.length ? '<p class="pj-empty">Apagaste todos los pasos. Si querés volver a ver alguno, está acá abajo.</p>' : '<p class="pj-empty">No veo pasos con lo que muestra la ficha: equipo, amplificación, Arcanas y Daevanion están al tope. Lo que sigue es cambiar de equipo.</p>'}
${off.length ? `<details class="st-off fold"><summary>Pasos que apagaste (${off.length})</summary><ul>${off.map(s => `<li data-step="${s.id}"><span>${esc(s.title)}</span>${estBtn('paso:' + s.id, '', 'Volver a mostrar')}</li>`).join('')}</ul></details>` : ''}
${src ? `<p class="st-src">${esc(src)}</p>` : ''}</section>
<section class="rt-w pj-lam" aria-labelledby="rt-h"><h3 class="pj-sh3" id="rt-h">Cómo vas${gl('il')}</h3>
<p class="rt-vd">${P.low ? levelHtml(cur.d.profile.level) : whereHtml(P)}</p>
${P.low ? '' : `<ol class="rt-l">${route}</ol>`}</section>
</div>`;
}
/* ---------- equipo ---------- */
const SLOTS = [
['Armas y armadura', [[1, 'Arma'], [2, 'Secundaria'], [3, 'Casco'], [4, 'Hombreras'], [5, 'Pechera'], [6, 'Piernas'], [7, 'Guantes'], [8, 'Botas'], [19, 'Capa']]],
['Accesorios', [[10, 'Collar'], [11, 'Aro'], [12, 'Aro'], [13, 'Anillo'], [14, 'Anillo'], [15, 'Brazalete'], [16, 'Brazalete'], [17, 'Cinturón'], [22, 'Amuleto']]],
['Runas y Arcanas', [[23, 'Runa'], [24, 'Runa'], [41, 'Cáliz'], [42, 'Pergamino'], [43, 'Brújula'], [44, 'Campana'], [45, 'Espejo'], [46, 'Balanza']]],
];
function equipHtml() {
const eq = cur.d.equipment || [], by = new Map(eq.map(e => [e.slot, e])), known = new Set(SLOTS.flatMap(g => g[1].map(s => s[0]))), it = cur.x?.items || {};
const groups = SLOTS.map(([t, l]) => [t, l.filter(([s]) => s !== 46 || by.has(s)).map(([s, lb]) => [s, lb, by.get(s)])]);
const extra = eq.filter(e => !known.has(e.slot)).map(e => [e.slot, e.slotName, e]);    // un slot nuevo de la ficha no se pierde
if (extra.length) groups[2][1].push(...extra);
return `<section class="pj-sec gv gvs" aria-labelledby="eq-h" aria-busy="true"><h2 id="eq-h" class="sr">Equipo</h2><div class="gv-sum"><p class="pj-vd">${cur.x ? 'Comparando tus piezas con los top…' : 'Leyendo tus piezas…'}</p><span class="meter gv-m" aria-hidden="true"><i style="--p:0"></i></span><p class="gv-src">&nbsp;</p></div>
<div class="gv-w2"><div class="gv-gs">${groups.map(([t, l]) => `<h3 class="pj-sh3">${t}</h3><ul class="gv-g">${l.map(([s, lb, e]) => `<li><span class="gv-t ${e ? gcls(e.grade) : 'empty'}"><span class="ic">${e ? img(e.icon, 48) : ''}${e?.enchant ? `<b>+${e.enchant}</b>` : ''}</span><span class="gv-tl">${esc(lb)}</span><span class="gv-tp">${e ? '' : 'Vacío'}</span></span></li>`).join('')}</ul>`).join('')}${petHtml()}</div><aside class="gv-d pj-lam" aria-hidden="true"></aside></div></section>`;
}
const petHtml = () => `<div class="pj-pw">${cur.d.pet ? `<span>${img(cur.d.pet.icon, 36)}<small>Pet</small> ${esc(gname(cur.d.pet))} · Nv ${+cur.d.pet.level || 0}</span>` : ''}${cur.d.wings ? `<span>${img(cur.d.wings.icon, 36)}<small>Alas</small> ${esc(gname(cur.d.wings))}${cur.d.wings.enchant ? ` +${cur.d.wings.enchant}` : ''}</span>` : ''}</div>`;
/* ---------- skills: ícono, nombre (con el juego en inglés, el español chico abajo: la interfaz es en español), tu nivel y la meta ---------- */
const skName = s => ({ name: s.name, nameEn: s.nameEn && s.nameEn !== s.name ? s.nameEn : SK[s.id]?.[0] || s.nameEn });
function skillsHtml() {
const parts = skillParts(cur.d, cur.x.items, cur.x.boards), sk = cur.d.skills || [], k = kindOf(cur);
const top = topSkills(cur, k), use = s => useful(s, parts.get(String(s.id))), SP = curated(cur)?.specs;
const goal = new Map(sk.map(s => [s.id, skillGoal(top, s)])), anyGoal = [...goal.values()].some(Boolean);
const sub = new Set(k === 'support' && top.cls ? [] : sk.filter(s => (s.category === 'Dp' ? s.equipped && s.level > 0 : use(s)) && s.level < goal.get(s.id)).map(s => s.id));
let spN = 0;
const row = s => {
const R = s.category === 'Active' && use(s) ? specRecs(SP, k, String(s.id), s.level) : null, sp = R?.list.length ? R : null;
if (sp) spN ||= sp.n;
const x = parts.get(String(s.id)) || { base: s.level, dae: 0, gear: 0, arc: 0 }, nm = skName(s);
const stig = s.category === 'Dp', max = stig ? STIG_CAP : Math.max(25, s.level), g = goal.get(s.id), done = g && s.level >= g;
const desc = `Nivel ${s.level || 0}${!g ? '' : done ? ` · ya llegaste a lo de los mejores (${g})` : ` · los mejores la tienen en ${g}`}`;
const pips = sp ? `<span class="pips sk-pp" role="img" aria-label="Mejoras: ${sp.on ? `${sp.on} de ${sp.list.length} disponibles` : `ninguna todavía (la primera, en Nv ${sp.list[0].at})`}">${sp.list.map(o => `<i${o.on ? ' class="on"' : ''}></i>`).join('')}</span>` : '';
const name = `<span class="sk-n"><b>${esc(gname(nm))}</b>${gameLang() === 'en' && galt(nm) ? `<small lang="es">${esc(galt(nm))}</small>` : ''}${!use(s) && !stig ? '<span class="sk-h">no la usás</span>' : ''}</span>`;
const inner = done
? `<span class="ic sk-ic">${img(s.icon, 28)}</span>${name}${pips}<b class="sk-lv">${'<span class="sk-ck" aria-hidden="true">✓</span>'}${s.level}</b><span class="sr sk-ds">${esc(desc)}</span>`
: `<span class="ic sk-ic">${img(s.icon, 44)}</span>${name}${pips}<b class="sk-lv">${s.level || '—'}${g ? `<span class="sk-to" aria-hidden="true">→ <b>${g}</b></span>` : ''}</b>
<span class="sk-bar" role="img" aria-label="${esc(desc)}"><i style="--w:${(s.level / max * 100).toFixed(2)}%"></i>${g ? `<b class="sk-tl" style="--p:${(Math.min(g, max) / max).toFixed(4)}" aria-hidden="true">${g}</b>` : ''}</span>`;
const list = sp ? `<ul>${sp.list.map(o => `<li${o.on ? '' : ' class="no"'}><span>${o.on ? '' : 'a '}Nv ${o.at}</span> <span>${esc(gname(o))}${o.cc ? ' <em class="sk-cc">control</em>' : ''}</span> <span>${o.free ? 'a gusto · ' : ''}${o.k}/${o.of}</span></li>`).join('')}</ul>${sp.few ? `<p class="sk-few">Poca muestra: ${sp.n} builds ${esc(KIND_ES[k])} de jugadores.</p>` : ''}` : '';
return `<li class="sk${use(s) || stig ? '' : ' off'}${done ? ' done' : ''}${sp ? ' has-sp' : ''}" data-sk="${s.id}" data-parts="${stig ? s.level : [x.base, x.dae, x.gear, x.arc].join(',')}"${sub.has(s.id) ? ' data-g="sub"' : ''}>${sp ? `<details class="sk-sp"><summary class="sk-r">${inner}</summary>${list}</details>` : `<div class="sk-r">${inner}</div>`}</li>`;
};
const rk = s => { const g = goal.get(s.id); return !g ? 1 : s.level < g ? 0 : 2; }, ord = l => l.map((s, i) => [s, i]).sort((a, b) => rk(a[0]) - rk(b[0]) || a[1] - b[1]).map(x => x[0]);
const act = ord(sk.filter(s => s.category === 'Active')), pas = ord(sk.filter(s => s.category === 'Passive')), sti = ord(sk.filter(s => s.category === 'Dp' && s.level > 0).sort((a, b) => b.level - a.level));
const off = act.filter(s => !use(s)), main = [act.filter(use), pas, sti];
const metN = l => l.filter(s => goal.get(s.id) && s.level >= goal.get(s.id)).length, gN = main.flat().filter(s => goal.get(s.id)).length, okN = metN(main.flat());
const gp = (t, l, cls = '', extra = '') => { const a = l.filter(s => sub.has(s.id)).length, b = metN(l); return l.length ? `<div class="sk-gp"><h4 class="pj-sh3">${t}${extra}${a || b ? `<small>${[a && `${a} por subir`, b && `${b} en la meta`].filter(Boolean).join(' · ')}</small>` : ''}</h4><ul class="sk-l${cls}">${l.map(row).join('')}</ul></div>` : ''; };
const groups = gp('Activas', main[0]) + gp('Pasivas', main[1]) + gp('Estigmas', main[2], ' sk-sti', gl('stig'));   // antes del «Cómo leer»: cuenta spN
return `<section class="pj-sec sk-w" aria-labelledby="sk-h"><h3 id="sk-h" class="pj-h">Skills${gl('skills')} <small${top.cls && anyGoal ? ' class="cls"' : ''}>${anyGoal ? `tu nivel y hasta dónde la suben los mejores ${top.cls ? 'de tu clase (no hay muestra de tu build)' : 'de tu build'}` : 'tu nivel'}</small></h3>
<div class="sk-top">${gN ? `<div class="sk-vd"><p class="pj-vd"><b>${okN}</b> de ${gN} en la meta</p><span class="meter" aria-hidden="true"><i style="--p:${(okN / gN).toFixed(3)}"></i></span></div>` : ''}
<p class="sk-can">${sub.size ? `<button type="button" class="sk-flt" data-skf="sub" aria-pressed="false">Solo las ${sub.size} por subir</button><button type="button" class="linkbtn sk-all" data-skx hidden>Ver todas</button>` : ''}</p></div>
${groups}
${off.length ? `<details class="sk-gp sk-off fold"><summary>${off.length} que no usás</summary><ul class="sk-l">${off.map(row).join('')}</ul></details>` : ''}
<details class="sk-how fold"><summary>Cómo leer</summary>
<ul class="sk-k"><li><i></i>Tu nivel</li>${anyGoal ? `<li class="s-tl"><i></i>El número: hasta dónde la suben los mejores ${top.cls ? 'de toda la clase (no hay muestra de tu build)' : 'de tu build'}</li><li class="s-ok"><i></i>Ya llegaste ✓</li>` : ''}${spN ? '<li class="s-sp"><span class="pips" aria-hidden="true"><i class="on"></i><i></i></span>Mejoras recomendadas: llena, la que tu nivel ya habilita</li>' : ''}</ul>
${spN ? `<p class="pj-note">Mejoras recomendadas = las que más eligen ${spN} builds de la comunidad, de tu tipo de build o de todas si hay pocas; la ficha oficial no dice cuáles elegiste.</p>` : ''}</details></section>`;
}
function skFilter(b) {
const g = b && b.getAttribute('aria-pressed') !== 'true' ? b.dataset.skf : '', all = $('#pj-x .sk-all');
if (all) { if (!g && document.activeElement === all) $('#pj-x [data-skf]')?.focus(); all.hidden = !g; }
for (const x of $$('#pj-x [data-skf]')) x.setAttribute('aria-pressed', String(x.dataset.skf === g));
for (const r of $$('#pj-x .sk[data-sk]')) r.hidden = !!g && r.dataset.g !== g;
for (const p of $$('#pj-x .sk-gp')) p.hidden = !!g && !p.querySelector('.sk:not([hidden])');
}
/* ---------- Daevanion: los tableros dibujados con los nodos del juego ---------- */
let BOARD = 0;
function recOf(b, parts = skillParts(cur.d, cur.x.items, cur.x.boards)) {
const byName = new Map((cur.d.skills || []).map(s => [s.name, s]));
const uses = n => { if (n.type !== 'SkillLevel') return true; const s = byName.get(String(n.effectList?.[0]?.desc || '').replace(/ \+\d+$/, '')); return !!s && useful(s, parts.get(String(s.id))); };
const want = new Set((curated(cur)?.top?.[kindOf(cur)]?.daevanion?.[b.name]?.nodes || []).map(String));
return { want, rec: n => n.type !== 'None' && !n.open && want.has(String(n.nodeId)) && uses(n) };
}
function daeHtml() {
const bd = cur.d.daevanion || [], parts = skillParts(cur.d, cur.x.items, cur.x.boards);
const recN = b => { const R = recOf(b, parts), l = (cur.x.boards[b.id]?.nodeList || []).filter(n => n.type !== 'None' && !n.open), n = l.filter(R.rec).length; return n > 30 && n > l.length / 2 ? 0 : n; };
const ring = p => `<span class="dae-rg${p ? '' : ' z'}" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" pathLength="100"/><circle class="on" cx="24" cy="24" r="21" pathLength="100" style="--p:${p}"/></svg><span>${p} %</span></span>`;
return `<section class="pj-sec dae-x" aria-labelledby="dae-h"><h3 id="dae-h" class="pj-h">Daevanion${gl('dae')}</h3>
<div class="dae-tabs" role="group" aria-label="Tableros">${bd.map((b, i) => { const n = recN(b), p = Math.round(Math.min(100, +b.percent || 0)); return `<button type="button" data-board="${i}" aria-pressed="${i === BOARD}"${p ? '' : ' class="z"'}>${ring(p)}<b>${esc(gname(b))}</b><small>${b.open} de ${b.total}</small><small class="dae-nl">${n ? `<b class="dae-n" aria-hidden="true" title="${n} nodos que abren los top y vos no">${n}</b><span class="sr">, ${n} nodos que abren los top y vos no</span>` : ''}</small></button>`; }).join('')}</div>
<div class="dae-w"><div class="dae-bd"><div class="dae-g" id="dae-g"></div>
<div class="dae-ft"><p class="dae-c" id="dae-c"></p><ul class="dae-k" aria-label="Cómo leer el tablero"><li>${icoGame('board_icon_legend_open', 14)}Skill activa +1</li><li>${icoGame('board_icon_rare_open', 14)}Skill pasiva o stat raro</li><li>${icoGame('board_icon_unique_open', 14)}Stat único</li><li><span class="dae-kc">${icoGame('board_icon_common', 14)}</span>Cerrado</li><li><span class="dae-kr"></span>De los top</li></ul></div></div>
<aside class="dae-s" id="dae-s"></aside></div></section>`;
}
function paintBoard() {
const b = cur.d.daevanion?.[BOARD], t = b && cur.x.boards[b.id], g = $('#dae-g');
if (!g) return;
if (!t) { g.innerHTML = '<p class="tip-err">No pude leer este tablero.</p>'; return; }
const nodes = (t.nodeList || []).filter(n => n.type !== 'None'), rows = nodes.map(n => n.row), cols = nodes.map(n => n.col);
const r0 = Math.min(...rows) - 1, c0 = Math.min(...cols) - 1, R = Math.max(...rows) - r0, C = Math.max(...cols) - c0;
const icons = new Map((cur.d.skills || []).map(s => [s.name, s.icon])), { rec: isRec } = recOf(b);
const skIco = n => n.type === 'SkillLevel' && icons.get(String(n.effectList?.[0]?.desc || '').replace(/ \+\d+$/, ''));
const cls = CLS_KEY[cur.d.profile.class] || 'chanter';
g.style.setProperty('--c', C);
g.style.setProperty('--r', R);
g.innerHTML = nodes.map(n => {
const eff = nodeTxt(cur, b.id, n), sk = skIco(n);
const file = n.type === 'Start' ? `board_icon_start_${cls}` : `board_icon_${String(n.grade).toLowerCase()}${n.open ? '_open' : ''}`, rec = isRec(n);
return `<button type="button" class="dn${n.open ? ' o' : ''}${rec ? ' rec' : ''}${n.type === 'SkillLevel' ? ' s' : ''}" data-node="${n.nodeId}" style="grid-area:${n.row - r0}/${n.col - c0};--bg:url(${IC}${file}.webp)" aria-label="${esc(eff)}${n.open ? ', abierto' : ', cerrado'}${rec ? ', lo abren los top' : ''}" title="${esc(eff)}">${sk ? img(sk, 24, 'dn-sk') : ''}</button>`;
}).join('');
const shut = nodes.filter(n => !n.open && n.type !== 'Start');
const pts = l => l.reduce((s, n) => s + (NODE_COST[n.grade] || 0), 0);
const cost = n => NODE_COST[n.grade] || 0, recL = shut.filter(isRec).sort((x, y) => (y.type === 'SkillLevel') - (x.type === 'SkillLevel') || cost(x) - cost(y)), recN = recL.length;
const dsc = n => nodeTxt(cur, b.id, n), recG = [];
for (const n of recL) { const g = recG.find(g => dsc(g[0]) === dsc(n) && cost(g[0]) === cost(n)); g ? g.push(n) : recG.push([n]); }
const rb = ([n, ...o]) => { const c = cost(n), sk = skIco(n);
return `<li><button type="button" data-node="${n.nodeId}"><span class="ic">${sk ? img(sk, 28) : icoGame(`board_icon_${String(n.grade).toLowerCase()}_open`, 28)}</span><b>${esc(dsc(n))}</b><small title="Costo de cada nodo, sin contar el camino hasta él">${o.length ? `<span aria-hidden="true">×${o.length + 1}</span>` : ''}<span class="pips" aria-hidden="true">${'<i class="on"></i>'.repeat(c)}</span><span class="sr">${o.length ? `×${o.length + 1} · ` : ''}${c} punto${c === 1 ? '' : 's'}</span></small></button></li>`; };
const left = pts(shut);
$('#dae-c').innerHTML = !left ? 'Todo abierto' : left === 1 ? 'Falta <b>1</b> punto para abrir todo' : `Faltan <b>${left}</b> puntos para abrir todo`;
$('#dae-s').innerHTML = `<div class="dae-node" id="dae-node" aria-live="polite"></div>
${recN ? `<div class="dae-rec"><h4 class="pj-sh3"><span class="dae-kr" aria-hidden="true"></span>Lo abren los top ${esc(KIND_ES[kindOf(cur)])} y vos no</h4><ul>${recG.slice(0, 6).map(rb).join('')}</ul></div>${recG.length > 6 ? `<details class="dae-recm fold"><summary>${recG.length - 6} más</summary><ul>${recG.slice(6).map(rb).join('')}</ul></details>` : ''}` : ''}
${t.openStatEffectList?.length ? `<details class="dae-sum fold"><summary>Lo que suma este tablero</summary><ul>${[...(boardTxt(cur, b.id).openSkillEffectList || []), ...(boardTxt(cur, b.id).openStatEffectList || [])].map(x => `<li>${esc(x.desc)}</li>`).join('')}</ul></details>` : ''}`;
const n0 = recL[0] || shut[0] || nodes[0];
if (n0) showNode(n0.nodeId, false);
}
function showNode(id, scroll = true) {
const b = cur.d.daevanion[BOARD], n = cur.x.boards[b.id].nodeList.find(x => String(x.nodeId) === String(id)), box = $('#dae-node');
if (!n || !box) return;
for (const el of $$('.dn.sel')) el.classList.remove('sel');
$(`.dn[data-node="${id}"]`)?.classList.add('sel');
box.innerHTML = `<b>${esc(nodeTxt(cur, b.id, n))}</b><small>${n.type === 'Start' ? 'Inicio del tablero' : `${n.open ? 'Abierto' : 'Cerrado'} · ${NODE_COST[n.grade] || 0} punto${NODE_COST[n.grade] === 1 ? '' : 's'} · ${GRADE[n.grade] || ''}`}</small>`;
if (!scroll) return;
const r = box.getBoundingClientRect();
if (matchMedia('(max-width:1100px)').matches && (r.top < 0 || r.bottom > innerHeight)) box.scrollIntoView({ block: 'nearest' });
}
/* ---------- acciones ---------- */
out.addEventListener('click', e => {
if (e.target.closest('#pj-retry') && retry) return retry();
if (e.target.closest('#pj-clear')) { store.set(REC, []); paintHome(); return; }
if (!cur) return;
const { ref } = cur, t = e.target;
if (t.closest('#pj-fav')) toggleFav();
else if (t.closest('#pj-mio')) toggleMine();
else if (t.closest('#pj-main')) { const undo = setMain(ref); paintChar(); toast(`<b>${esc(ref.n)}</b> es tu principal: la Bitácora quedó en <b>${esc(serverName(ref.s))} · ${FACCION[ref.f]}</b>.`, { ms: 8000, action: { label: 'Deshacer', run: () => { undo(); if (cur) paintChar(); } } }); }
else if (t.closest('#pj-ref')) openChar({ r: ref.r, s: ref.s, n: ref.n }, true);
else if (t.closest('#pj-xretry')) { cur.err = null; paintPanel(); loadDetail(cur); }
else if (t.closest('[data-est]')) est(t.closest('[data-est]'));
else if (t.closest('[data-pin]')) pinStep(t.closest('[data-pin]'));
else if (t.closest('[data-skf]')) skFilter(t.closest('[data-skf]'));
else if (t.closest('[data-skx]')) skFilter(null);
else if (t.closest('[data-kind]')) {
const k = t.closest('[data-kind]').dataset.kind, m = store.get(BLD, {});
m[ref.k.toLowerCase()] = k;
store.set(BLD, Object.fromEntries(Object.entries(m).slice(-60)));
paintBuild(); paintPanel();
$$(`.pj-bld [data-kind=${k}]`).find(b => b.offsetParent)?.focus();
announce(`Build ${KIND_ES[k]}`);
} else if (t.closest('[data-tab]')) {
const b = t.closest('[data-tab]');
if (b.matches('.rt-a') && document.documentElement.classList.contains('mini')) return;   // en mini, «Cómo vas» es solo la frase (no hay pestañas para volver)
TAB = b.dataset.tab; paintPanel();
if (!b.closest('.pj-tabs')) { $(`.pj-tabs [data-tab=${TAB}]`)?.focus(); scrollTo({ top: $('.pj-tabs').getBoundingClientRect().top + scrollY - 70 }); }   // desde Pasos o Builds
}
else if (t.closest('[data-slot]')) showItem(t.closest('[data-slot]'));
else if (t.closest('[data-board]')) { const sl = $('.dae-tabs')?.scrollLeft || 0; BOARD = +t.closest('[data-board]').dataset.board; paintPanel(); const d = $('.dae-tabs'); if (d) d.scrollLeft = sl; $(`[data-board="${BOARD}"]`)?.focus({ preventScroll: true }); }   // los medallones se deslizan en el celu: quedan donde estaban
else if (t.closest('[data-node]')) showNode(t.closest('[data-node]').dataset.node);
});
function toggleMine() {
const { ref } = cur, m = mineOf(ref);
if (m) {
const before = { pj: PJ.get(), tk: TK.get() }, p = PJ.get();
p.list = p.list.filter(x => x.id !== m.id);
if (p.activo === m.id) p.activo = p.list[0]?.id || null;
if (p.principal === m.id) p.principal = p.list.find(x => x.pj)?.id || null;
PJ.set(p);
const t = TK.get(); delete t.done[m.id]; delete t.hidePj[m.id]; TK.set(t);
paintChar();
toast(`Saqué a <b>${esc(ref.n)}</b> de tus personajes y de Tareas.`, { ms: 8000, action: { label: 'Deshacer', run: () => { PJ.set(before.pj); TK.set(before.tk); if (cur) paintChar(); } } });
$('#pj-mio')?.focus();
return;
}
const prof = profile(), pjBefore = PJ.get(), tkBefore = TK.get(), main = addMine(ref);
if (main) setProfile({ region: ref.r, server: ref.s, faccion: ref.f });
paintChar();
$('#pj-mio')?.focus();
const undo = () => { setProfile(prof); PJ.set(pjBefore); TK.set(tkBefore); if (cur) paintChar(); toast('Listo, como estaba antes.'); };
toast(main ? `<b>${esc(ref.n)}</b> es tu personaje principal: la Bitácora quedó en <b>${esc(regName(ref.r))} · ${esc(serverName(ref.s))} · ${FACCION[ref.f]}</b>. También está en Tareas.`
: `Sumé a <b>${esc(ref.n)}</b> a tus personajes y a Tareas.`, { ms: 8000, action: { label: 'Deshacer', run: undo } });
}
function est(b) {
const { ref } = cur, key = b.dataset.est, v = b.dataset.v, before = store.get(EST, {});
const repaint = () => { const x = $('#pj-x'); if (TAB === 'builds' && x?._paint) x._paint(); else paintPanel(); };
setEst(ref, key, v, (TAB === 'builds' && $('#cu-kd [aria-pressed="true"]')?.dataset.ck) || kindOf(cur));
repaint();
savePaso();
const f = $(`[data-est="${CSS.escape(key)}"]`);
f?.closest('details.st-f')?.setAttribute('open', '');   // Pasos: el botón vive en el paso abierto
f?.focus();
toast(v === 'si' ? 'Listo: queda como tu elección.' : !key.startsWith('paso:') ? 'Listo: te sugerimos lo de los top.' : v ? 'Paso apagado: queda abajo, en «Pasos que apagaste».' : 'El paso volvió a la lista.',
{ ms: 6000, action: { label: 'Deshacer', run: () => { store.set(EST, before); if (cur) { repaint(); savePaso(); } } } });
}
function pinStep(b) {
const { ref } = cur, id = b.dataset.v, before = store.get(EST, {}), redo = () => { paintPanel(); savePaso(); };
putEst(ref, estPin(estStored(ref), id, kindOf(cur)));
redo();
const f = $(`[data-pin="${CSS.escape(b.dataset.pin)}"]`);
f?.closest('details.st-f')?.setAttribute('open', '');
f?.focus();
toast(id ? 'Listo: ese paso va primero.' : 'Listo: el paso volvió a su lugar.', { ms: 6000, action: { label: 'Deshacer', run: () => { store.set(EST, before); if (cur) redo(); } } });
}
function toggleFav() {
if (!cur) return;
const { ref } = cur, on = !isFav(ref);
store.set(FAV, on ? [ref, ...refs(FAV)] : refs(FAV).filter(x => !same(x, ref)));
const b = $('#pj-fav');
b.setAttribute('aria-pressed', String(on));
b.innerHTML = ico(on ? 'i-star-on' : 'i-star');
toast(on ? `<b>${esc(ref.n)}</b> quedó en favoritos.` : `Saqué a <b>${esc(ref.n)}</b> de favoritos.`);
}
/* ---------- builds de los top (lazy: personaje-builds.js) ---------- */
let modP = null, modM = null;                  // modM: el módulo ya cargado (Equipo repinta en el lugar, sin esperar)
const mod = () => modP ||= import('./personaje-builds.js').then(m => { m.init({ api, MSG, img, gcls, GRADE, nf, curated: c => c && curated(c), CLS_KEY, gl, mine: styleOf, estBtn, SLOTS, petHtml }); return modM = m; }, e => { modP = null; throw e; });
let lgP = null;
const lgMod = () => lgP ||= import('./personaje-logros.js').then(m => { m.init({ nf, IC }); return m; }, e => { lgP = null; throw e; });
addEventListener('storage', e => { if (cur && TAB === 'logros' && String(e.key).startsWith('hub-logros-')) paintPanel(); });
let gnP = null;
const gnMod = () => gnP ||= import('./personaje-genus.js').then(m => { m.init({ nf, KIND_ES }); return m; }, e => { gnP = null; throw e; });
/* ---------- detalle de pieza (popover): líneas con su calidad y si la usan los top de tu build ---------- */
const tip = Object.assign(document.createElement('div'), { id: 'pj-tip', className: 'pj-tip', tabIndex: -1 });
tip.setAttribute('popover', 'auto');
tip.setAttribute('role', 'dialog');
tip.setAttribute('aria-label', 'Detalle de la pieza');
document.body.append(tip);
const itemCache = new Map();
let tipFrom = null, tipClosed = 0;
tip.addEventListener('toggle', e => { if (e.newState === 'closed') tipClosed = Date.now(); });
async function showItem(btn) {
const c = cur, { ref, d } = c, e = d.equipment.find(x => x.slot === +btn.dataset.slot);
if (!e) return;
if (tipFrom === btn && Date.now() - tipClosed < 300) return;          // el clic que lo cerró (light dismiss) no lo reabre
const q = { id: ref.id, server: ref.s, region: ref.r, itemId: e.id, enchantLevel: e.enchant || 0, exceedLevel: e.exceed || 0, slotPos: e.slot };
const key = new URLSearchParams(q).toString();
tipFrom = btn;
tip.dataset.k = key;
tip.className = 'pj-tip ' + gcls(e.grade);
tip.innerHTML = `<div class="tip-h">${img(e.icon, 48)}<div><b class="tip-n">${esc(gname(e))}${e.enchant ? ` +${e.enchant}` : ''}</b><small>${esc(GRADE[e.grade] || e.grade || '')}${e.exceed ? ` · amplificación +${e.exceed}` : ''}</small></div>
<button type="button" class="iconbtn tip-x" aria-label="Cerrar">${ico('i-x')}</button></div><div class="tip-b"><p class="pj-load"><span class="pj-spin" aria-hidden="true"></span>Cargando…</p></div>`;
$('.tip-x', tip).onclick = () => tip.hidePopover();
if (!matchMedia('(max-width:640px)').matches) {
const r = btn.getBoundingClientRect(), W = 360, H = Math.min(innerHeight * 0.75, 560);
tip.style.left = Math.max(8, Math.min(r.left, innerWidth - W - 8)) + 'px';
tip.style.top = Math.max(8, Math.min(r.bottom + 6, innerHeight - H - 8)) + 'px';
} else tip.style.left = tip.style.top = '';
if (!tip.matches(':popover-open')) tip.showPopover();
tip.focus();
try {
const it = c.x?.items[e.slot] || itemCache.get(key) || await api('/api/item', q);
itemCache.set(key, it);
if (tip.dataset.k !== key) return;
const m = await mod();
$('.tip-b', tip).innerHTML = await m.itemBody(it, e, c, kindOf(c));
} catch (err) {
if (tip.dataset.k !== key) return;
$('.tip-b', tip).innerHTML = `<p class="tip-err">${esc(err.kind === 'notfound' ? 'La ficha oficial no tiene el detalle de esta pieza.' : (MSG[err.kind] || MSG.server)(err)[0] + '.')}</p>`;
}
}
/* ---------- teclado y arranque ---------- */
addEventListener('keydown', e => {
if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && document.documentElement.classList.contains('pj-char') && !e.target.closest?.('input, textarea, select, [contenteditable]')) {
e.preventDefault(); e.stopImmediatePropagation(); document.documentElement.classList.remove('pj-char'); location.hash = ''; inp.focus();
}
}, true);
registerKey({ key: 'g', label: 'Favorito: la ficha abierta (en Personaje)', run: toggleFav });
on('gamelang', l => { setLang(l); if (cur) loadEn(cur); if (cur) { paintChar(); return; } if (last && parseSearch()) paintResults(); else if (!location.hash) paintHome(); });
route();   // sin autofoco: las teclas globales (1-5, /, M) tienen que andar al entrar; F lleva al buscador
