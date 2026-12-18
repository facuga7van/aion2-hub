export const GATES = [
{ cp: 40000, short: 'Krao y Draupnir normal', shortEn: 'Krao and Draupnir (Normal)', name: 'Cueva de Krao y Draupnir normal', nameEn: 'Krao Cave and Draupnir (Normal)' },
{ cp: 60000, short: 'Urugugu y Vakron normal', shortEn: 'Urugugu and Vakron (Normal)', name: 'Cañón de Urugugu e Isla Aérea de Vakron normal · Trascendencia fase 1', nameEn: 'Urugugu Canyon and Vakron Sky Island (Normal) · Transcendence stage 1' },
{ cp: 80000, short: 'Templo de Fuego y Cuerno Feroz normal', shortEn: 'Fire Temple and Horn Den (Normal)', name: 'Templo de Fuego y Caverna del Cuerno Feroz normal', nameEn: 'Fire Temple and Ferocious Horn Den (Normal)' },
{ cp: 100000, short: 'Trascendencia fase 2', shortEn: 'Transcendence stage 2', name: 'Trascendencia fase 2 (Base de Investigación Deus y Arkanis Fragmentado)', nameEn: 'Transcendence stage 2 (Deus Research Base and Shattered Arkanis)' },
{ cp: 120000, short: 'Expediciones en difícil', shortEn: 'Expeditions (Hard)', name: 'Expediciones en difícil (Krao, Draupnir, Urugugu, Vakron, Templo de Fuego y Cuerno Feroz)', nameEn: 'Expeditions (Hard): Krao, Draupnir, Urugugu, Vakron, Fire Temple and Horn Den' },
{ cp: 180000, short: 'Cuna de la Nada', shortEn: 'Cradle of Nihility', name: 'Cuna de la Nada · Templo Divino de Vida Hundido fase 1', nameEn: 'Cradle of Nihility · Submerged Life Temple stage 1', in: 'Cuna de la Nada', inEn: 'Cradle of Nihility' },
{ cp: 210000, short: 'Templo Hundido fase 2', shortEn: 'Submerged Temple stage 2', name: 'Templo Divino de Vida Hundido fase 2', nameEn: 'Submerged Life Temple stage 2', in: 'Templo Hundido fase 2', inEn: 'Submerged Temple stage 2' },
{ cp: 220000, short: 'Cuna de la Nada difícil', shortEn: 'Cradle of Nihility (Hard)', name: 'Cuna de la Nada difícil', nameEn: 'Cradle of Nihility (Hard)', in: 'Cuna de la Nada difícil', inEn: 'Cradle of Nihility (Hard)' },
{ cp: 240000, short: 'Templo Hundido fase 3', shortEn: 'Submerged Temple stage 3', name: 'Templo Divino de Vida Hundido fase 3', nameEn: 'Submerged Life Temple stage 3', in: 'Templo Hundido fase 3', inEn: 'Submerged Temple stage 3' },
];
export const LUDRA = [
{ il: 2800, short: 'Ludra fácil', shortEn: 'Ludra (Easy)', name: 'Forja Abismal: Ludra (fácil y normal)', nameEn: 'Abyssal Forge: Ludra (Easy and Normal)' },
{ il: 3000, short: 'Ludra difícil', shortEn: 'Ludra (Hard)', name: 'Forja Abismal: Ludra difícil', nameEn: 'Abyssal Forge: Ludra (Hard)' },
];
export function gateOf(v, list = GATES, key = 'cp') {
const met = list.filter(g => v >= g[key]), next = list.find(g => v < g[key]) || null;
return { cur: met.at(-1) || null, next, need: next ? next[key] - v : 0, prev: met.at(-1)?.[key] ?? 0 };
}
const LOW_IL = 1600;
const MS = { Common: 1, Rare: 2, Epic: 2, Legend: 3, Mythic: 3, Unique: 4, Special: 6 };
const GS = { Common: 1, Rare: 3, Epic: 5, Legend: 5, Mythic: 9, Unique: 10, Special: 13 };
export const NODE_COST = { Common: 1, Rare: 2, Legend: 3, Unique: 4 };
export const isArcana = slot => slot >= 41 && slot <= 46;
export const ARC_SETS = {
V: { name: 'Vitalidad', nameEn: 'Vigor', ico: 'PveSet2' }, M: { name: 'Magia', nameEn: 'Magic', ico: 'DefenceSet2' },
C: { name: 'Castigo', nameEn: 'Punishment', ico: 'PveSet1' }, P: { name: 'Protección', nameEn: 'Protection', ico: 'CureSet1' },
I: { name: 'Indomabilidad', nameEn: 'Indomitability', ico: 'PvpSet1' },
};
export const arcCode = ic => Object.keys(ARC_SETS).find(k => new RegExp(`_${ARC_SETS[k].ico}(\\.|$)`).test(ic || '')) || null;
export const setCode = set => Object.keys(ARC_SETS).find(k => ARC_SETS[k].nameEn === set) || null;
export const LEVEL_CAP = 45;
export const STIG_SLOTS = 5;
export const stigSlots = lv => lv && lv < LEVEL_CAP ? STIG_SLOTS - 1 : STIG_SLOTS;
export const godFam = icon => String(icon || '').match(/Godstone\w*_(\d{3})(?:\.png)?$/)?.[1] || null;
export const GOD = {
'001': ['Ceguera', 'Blind'], '003': ['Sellado', 'Seal'], '004': ['Atadura', 'Root'], '005': ['Aturdimiento', 'Stun'], '006': ['Parálisis', 'Paralyze'],
'007': ['−50 % vel. de movimiento', '−50% Move Speed'], '008': ['−50 % vel. de combate', '−50% Combat Speed'], '009': ['Envenenamiento', 'Poison'], '010': ['Sangrado', 'Bleed'],
'011': ['Fuego a un objetivo', 'Fire, single target'], '012': ['Agua a un objetivo', 'Water, single target'], '013': ['Tierra a un objetivo', 'Earth, single target'], '014': ['Viento a un objetivo', 'Wind, single target'],
'015': ['Fuego de área', 'Fire AoE'], '016': ['Agua de área', 'Water AoE'], '017': ['Tierra de área', 'Earth AoE'], '018': ['Viento de área', 'Wind AoE'],
};
export const GR_F = { Common: 'Común', Rare: 'Rara', Epic: 'Épica', Legend: 'Legendaria', Unique: 'Única', Mythic: 'Mítica', Special: 'Especial' };
export const GR_N = { Common: 1, Rare: 2, Legend: 3, Unique: 4, Epic: 5, Mythic: 6, Special: 7 };
let EN = false;
export const setLang = l => { EN = l === 'en'; };
export const nm = o => String((EN && o?.nameEn) || o?.name || '');
const godN = f => GOD[f]?.[EN ? 1 : 0];
const nodesOf = b => (b?.nodeList || []).filter(n => n.type !== 'None');
export function ilvlOf(d, items, boards) {
const eq = d.equipment || [], p = { equipo: 0, amplif: 0, piedras: 0, arcana: 0, daevanion: 0 };
for (const e of eq) {
const it = items[e.slot];
if (!it) return null;
p[isArcana(e.slot) ? 'arcana' : 'equipo'] += (it.level || 0) + (it.enchantLevel ?? e.enchant ?? 0);
p.amplif += 5 * (e.exceed || 0);
p.piedras += (it.magicStoneStat || []).reduce((a, m) => a + (MS[m.grade] || 0), 0) + (it.godStoneStat || []).reduce((a, g) => a + (GS[g.grade] || 0), 0);
}
for (const b of d.daevanion || []) {
if (!boards[b.id]) return null;
for (const n of nodesOf(boards[b.id])) if (n.open) p.daevanion += NODE_COST[n.grade] || 0;
}
return { total: Object.values(p).reduce((a, b) => a + b, 0), parts: p };
}
export const OFFBAR = new Set(['11260000', '12260000', '13260000', '14260000', '15240000', '16200000', '17240000', '18200000']);
const inBar = s => !!s?.acquired && (s.category === 'Passive' || !!s.equipped || OFFBAR.has(String(s.id)));
export const useful = (s, x) => inBar(s) && (s.category === 'Passive' ? s.level : x?.base ?? s.level) > 1;
export const BASE_CAP = 10, DAE_CAP = 4, STIG_CAP = 20;
export const FRAG_NOW = 343;
export const PTS_CUM = [0, 0, 1, 2, 3, 5, 7, 9, 13, 17, 21], PTS_NOW = 383;
export const DAE_NOW = 416;
export const ARIEL_NOW = 180;
export const SPEC = { Active: [8, 12, 16], Dp: [5, 10, 15, 20] };
export const SPEC_PICK = [8, 12, 20], SPEC_MIN = 10, SPEC_FEW = 3, SPEC_FREE = 0.5;
const CC_RE = /\b(stun|seal|silenc\w*|root|knock\s?(?:down|back)|airborne|fear|sleep|paraly\w*|snare|slow|immobil\w*|stagger|petrif\w*|blind)\b/i;
export const isCC = o => CC_RE.test(o?.nameEn || '') && !/cooldown/i.test(o?.nameEn || '');
export function specRecs(specs, kind, id, level) {
const K = specs?.[kind]?.n >= SPEC_FEW ? specs[kind] : null, S = K?.skills?.[id], opts = specs?.opts?.[id];
if (!S?.n || !opts?.length) return null;
const sc = o => o.k / S.n - (kind === 'pve' && isCC(o) ? 0.1 : 0);
const list = opts.map(o => ({ ...o, k: S.picks[o.id] || 0, cc: isCC(o) })).filter(o => o.k).sort((a, b) => sc(b) - sc(a)).slice(0, 3)
.sort((a, b) => a.lvl - b.lvl || b.k - a.k)
.map((o, i) => { const at = Math.max(o.lvl, SPEC_PICK[i]); return { ...o, of: S.n, at, on: level >= at, free: o.k / S.n < SPEC_FREE }; });
return { n: K.n, few: K.n < SPEC_MIN, list, on: list.filter(o => o.on).length };
}
export function skillParts(d, items, boards) {
const byName = new Map((d.skills || []).map(s => [s.name, s])), out = new Map();
const get = id => { let x = out.get(String(id)); if (!x) out.set(String(id), x = { dae: 0, daeMax: 0, daeMiss: [], gear: 0, arc: 0, src: [] }); return x; };
for (const b of d.daevanion || []) for (const n of nodesOf(boards[b.id])) {
if (n.type !== 'SkillLevel') continue;
for (const e of n.effectList || []) {
const m = String(e.desc || '').match(/^(.+) \+(\d+)$/), s = m && byName.get(m[1]);
if (!s) continue;
const x = get(s.id);
x.daeMax += +m[2];
if (n.open) x.dae += +m[2]; else x.daeMiss.push(b.name);
}
}
for (const [slot, it] of Object.entries(items)) for (const k of it?.subSkills || []) {
const x = get(k.id), a = isArcana(+slot);
x[a ? 'arc' : 'gear'] += k.level || 0;
x.src.push({ name: it.name, n: k.level || 0, arc: a });
}
for (const s of d.skills || []) { const x = get(s.id); x.base = Math.max(0, (s.level || 0) - x.dae - x.gear - x.arc); }
return out;
}
export const skillGoal = (top, s) => {
const t = s.category !== 'Dp' ? top?.get(String(s.id)) : top?.stig?.length && [...top.stig, ...(top.stigAlt || [])].find(x => String(x.id) === String(s.id))?.lvl;
return t ? Math.round(t) : undefined;
};
export const topLevels = (T, k) => {
const own = T?.[k]?.skills?.length, src = own ? T[k] : T?.all;
const m = new Map((src?.skills || []).map(s => [String(s.id), s.lvl]));
m.amp = Object.fromEntries(Object.entries(CSLOT).map(([p, s]) => [p, src?.slots?.[s]?.exceed]).filter(x => x[1] != null));
const st = own || k !== 'support' ? src?.stigmas || [] : [];
m.stig = src?.stigmaAlt ? st : st.slice(0, STIG_SLOTS); m.stigAlt = src?.stigmaAlt || st.slice(STIG_SLOTS);
m.items = Object.fromEntries(Object.entries(CSLOT).map(([p, s]) => [p, src?.slots?.[s]?.items]).filter(x => x[1]?.length));
m.il = src?.ilvlMedian || 0;
m.cls = !own;   // sin muestra de este tipo: lo de arriba es de toda la clase (Healer: pegan, no curan)
m.gods = src?.theostones?.list || []; m.godPair = src?.theostones?.pairs?.[0] || null;
m.ms = Object.fromEntries(Object.entries(CSLOT).map(([p, s]) => [p, src?.slots?.[s]?.stones]).filter(x => x[1]?.length));
m.dae = src?.daevanion || null;
m.arc = src?.arcana || null;   // el set de cada carta en los top (estilo: tu carta del otro set)
return m;
};
export const CSLOT = { 1: 'weapon', 2: 'offhand', 3: 'helmet', 4: 'shoulder', 5: 'torso', 6: 'pants', 7: 'gloves', 8: 'boots', 19: 'cape', 10: 'necklace', 11: 'earring', 12: 'earring', 13: 'ring', 14: 'ring', 15: 'bracelet', 16: 'bracelet', 17: 'belt', 22: 'amulet', 23: 'rune', 24: 'rune' };
export const SK_MIN = 0.2;
export function rollOf(line, pool) {
const r = (pool || []).find(p => p[0] === line.id);
const v = parseFloat(String(line.value ?? '').replace(',', '.'));
if (!r || !isFinite(v)) return null;
const [, min, max] = r, dist = x => x < min ? min - x : x > max ? x - max : 0;
const s = dist(v * 100) < dist(v) ? 100 : 1, x = v * s;
const out = dist(x) > Math.max(6, 0.15 * (max - min));
return { q: max > min ? Math.max(0, Math.min(1, (x - min) / (max - min))) : 1, min, max, s, out, pctv: /%/.test(String(line.value)) };
}
export const GV_MIN = 0.9;
export const gvIdeal = (x, thin, uses = () => true) => [
...(x?.lines || []).filter(l => l.tier === 'Best' || l.tier === 'Good'),
...(x?.skillLines || []).filter(l => l.share >= SK_MIN && uses(l.id)).map(l => ({ ...l, id: String(l.id), sk: true })),
].filter(l => l.share >= (thin ? GV_MIN : 0)).sort((a, b) => b.share - a.share);
export function gearView(d, items = {}, boards = {}, T = null, mine = new Set()) {
const S = T?.slots || null, thin = !!S && (T.confidence === 'baja' || T.n < 8);
const parts = skillParts(d, items, boards), sks = new Map((d.skills || []).map(s => [String(s.id), s])), uses = id => useful(sks.get(String(id)), parts.get(String(id)));
const out = [];
let bien = 0, no = 0;
for (const e of d.equipment || []) {
const it = items[e.slot], cs = CSLOT[e.slot] || ARC_C[e.slot - 41];
if (!it || !cs) continue;
const x = S?.[cs], fixed = it.subStatRandom === false && !!(it.subStats || []).length;
const marks = !!S && !fixed && !!(x?.lines?.length || x?.skillLines?.length), ideal = marks ? gvIdeal(x, thin, uses) : [];
const st = id => !marks ? null : mine.has(`ln:${cs}:${id}`) ? 'mine' : ideal.some(l => l.id === id) ? 'ok' : 'no';
const lines = (it.subStats || []).map(s => { const id = String(s.id).toLowerCase(); return { id, value: s.value, st: st(id) }; });
const sk = (it.subSkills || []).map(s => ({ id: String(s.id), name: s.name, level: s.level, dead: !uses(s.id), st: st(String(s.id)) }));
for (const l of [...lines, ...sk]) if (l.st === 'no') no++; else if (l.st) bien++;
out.push({ slot: e.slot, cs, lines, sk, fixed, marks, ideal });
}
return { pieces: out, bien: S ? bien : null, no: S ? no : null, thin, none: !S };
}
export const FIERCE = new Set(['311030002', '311040002', '311050002']);
export function kindGuess(d, items, sets = {}) {
const sup = new Set((sets.support || []).map(x => String(x.id))), pvpS = new Set((sets.pvp || []).map(x => String(x.id)));
const core = (d.skills || []).filter(s => s.category === 'Dp' && s.equipped && s.level > 0).map(s => String(s.id)); // como coreOf del server: subidas y puestas
const its = Object.values(items || {});
const stones = pvpStones(items);
const lines = its.flatMap(it => [...(it.subStats || []), ...(it.surpassStats || [])].map(m => String(m.id))).filter(id => /^pvp/i.test(id)).length;
const sig = [];
let pvp = 0;
if ((d.equipment || []).some(e => FIERCE.has(String(e.id)))) { pvp += 2; sig.push('Amuleto de batalla feroz'); }
if (stones >= 8) { pvp++; sig.push(`${stones} piedras de maná de PvP`); }
if (lines >= 2) { pvp += lines >= 10 ? 2 : 1; sig.push(`${lines} líneas de PvP en el equipo`); }
const ps = core.filter(id => pvpS.has(id)).length, ss = core.filter(id => sup.has(id)).length;
if (ps) { pvp++; sig.push('una estigma de PvP subida'); }
if (pvp >= 2) return { kind: 'pvp', sig };
if (sup.size && ss >= Math.min(2, sup.size)) return { kind: 'support', sig: [`${ss} estigmas de curación subidas`] };
return { kind: 'pve', sig: sig.length ? [...sig, 'no alcanzan para PvP'] : [] };
}
export const pvpStones = items => Object.values(items || {}).flatMap(it => (it?.magicStoneStat || []).map(m => String(m.id))).filter(id => /^pvp/i.test(id)).length;
export const hybrid = (d, items) => { const g = kindGuess(d, items); return g.kind === 'pve' && (g.sig.length > 0 || pvpStones(items) >= 3); };
const ARC_C = ['chalice', 'parchment', 'compass', 'bell', 'mirror', 'libra'];
export function estilo(d, items = {}, top = new Map()) {
const out = new Set(), st = top.stig || [], tieK = st.length === STIG_SLOTS ? st.at(-1).k : undefined;
const main = new Set([...st, ...(top.stigAlt || []).filter(x => tieK != null && x.k === tieK)].map(x => String(x.id)));
if (main.size || top.size) for (const s of d.skills || []) if (s.category === 'Dp' && s.equipped && s.level >= 10 && !main.has(String(s.id))) out.add('stig:' + s.id);
const G = top.gods || [];
if (G.length) for (const sl of [1, 2]) for (const g of items[sl]?.godStoneStat || []) { const f = godFam(g.icon); if (f && !G.some(x => x.f === f)) out.add('gs:' + f); }
const g = pvpStones(items) && kindGuess(d, items);
if (g && g.kind === 'pve' && g.sig.length) out.add('ms');
return out;
}
const isPaso = x => String(x).startsWith('paso:'), EK = ['pve', 'pvp', 'support'];
export const estOf = (e, k) => e[k] || { si: e.si.filter(x => !isPaso(x)), no: e.no.filter(x => !isPaso(x)) };
const split = e => { for (const x of EK) e[x] = estOf(e, x); for (const l of ['si', 'no']) e[l] = e[l].filter(isPaso); };
const tidy = e => { for (const x of EK) if (e[x] && !e[x].si.length && !e[x].no.length && !e[x].pin) delete e[x]; return e; };
export function estSet(e, key, v, k) {
if (!isPaso(key)) split(e);
const b = isPaso(key) ? e : e[k];
for (const l of ['si', 'no']) b[l] = b[l].filter(x => x !== key);
if (v) b[v].push(key);
if (isPaso(key) && v === 'no') for (const x of EK) if (e[x]?.pin === key.slice(5)) delete e[x].pin;
return tidy(e);
}
export function estPin(e, id, k) {
split(e);
if (id) e[k].pin = id; else delete e[k].pin;
return tidy(e);
}
export const pinFirst = (steps, id) => { const i = id ? steps.findIndex(s => s.id === id) : -1; return i < 0 ? steps : [steps[i], ...steps.filter((_, j) => j !== i)]; };
export const estEmpty = e => !e.si.length && !e.no.length && !EK.some(x => e[x]);
export function estMig(e) {
if (e.no?.includes('paso:enc')) e.no = [...e.no.filter(x => x !== 'paso:enc'), 'paso:enc10', 'paso:enc15', 'paso:enc-x'];
for (const k of EK) if (e[k]?.pin === 'enc') e[k] = { ...e[k], pin: 'enc10' };
return e;
}
const AMP = [[8.8, 0.88], [16.9, 1.69], [32.1, 3.75], [51.4, 6.86], [87.1, 13.07]];
const WPN = [1, 2], ACC = [10, 11, 12, 13, 14], BRAC = [15, 16], ARMOR = [3, 4, 5, 6, 7, 8, 19];
const LBL = { 1: 'arma', 2: 'secundaria', 3: 'casco', 4: 'hombreras', 5: 'pechera', 6: 'piernas', 7: 'guantes', 8: 'botas', 19: 'capa', 10: 'collar', 11: 'aro', 12: 'aro', 13: 'anillo', 14: 'anillo', 15: 'brazalete', 16: 'brazalete', 17: 'cinturón', 22: 'amuleto', 23: 'runa', 24: 'runa' };
const fmt = n => new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 }).format(n);
const pl = (n, w, p = w + 's') => `${n} ${n === 1 ? w : p}`;   // "1 nivel", "2 niveles"
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a.at(-1) : a[0] || '';
const PL = { aro: 'aros', anillo: 'anillos', brazalete: 'brazaletes', runa: 'runas' };
const names = slots => { const c = {}; for (const s of slots) c[LBL[s]] = (c[LBL[s]] || 0) + 1; return list(Object.entries(c).map(([k, n]) => n > 1 ? PL[k] || k : k)); };
const pvpId = id => /^pvp/i.test(String(id));
const tails = n => { const t = []; for (let i = n.indexOf(' de '); i >= 0; i = n.indexOf(' de ', i + 1)) t.push(n.slice(i + 4)); return t; };
export function bySet(L) {
if (EN) return list(L.map(x => `${nm(x)} (${Math.round(x.share * 100)} %)`));
const cnt = {}, left = [...L], out = [];
for (const x of L) if (!x.or) for (const t of new Set(tails(x.name))) cnt[t] = (cnt[t] || 0) + 1;
for (const [t] of Object.entries(cnt).filter(e => e[1] >= 2).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)) {
const g = left.filter(x => !x.or && tails(x.name).includes(t));
if (g.length < 2) continue;
const p = g.map(x => Math.round(x.share * 100)), lo = Math.min(...p), hi = Math.max(...p);
out.push(`Set de ${t} (${lo === hi ? lo : `${lo}–${hi}`} %)`);
for (const x of g) left.splice(left.indexOf(x), 1);
}
return list([...out, ...left.map(x => `${x.name} (${Math.round(x.share * 100)} %)`)]);
}
export function plan(d, items, boards, kind = 'pve', top = new Map(), mine = new Set()) {
const eq = d.equipment || [], by = new Map(eq.map(e => [e.slot, e])), il = d.profile.itemLevel || 0, cand = [];
const lv = d.profile.level;
if (lv && lv < LEVEL_CAP) return { low: 1, path: { il, ways: [], roof: il }, steps: [{ id: 'lvl', icon: null, title: `Subí a nivel ${LEVEL_CAP}: seguí la historia`,
gain: ['la historia da equipo y experiencia', 'cada nivel suma puntos de Daevanion'], cost: `Amplificar, encantar y compararte con los top sirve recién en nivel ${LEVEL_CAP}`, il: 0, dmg: 0, sure: 'seguro' }] };
const TI = kind === 'pvp' ? Object.fromEntries(Object.entries(top.items || {}).filter(([s]) => +s !== 22)) : top.items || {};
const has = (e, i) => !!e && [i.id, ...(i.ids || [])].map(String).includes(String(e.id)), isTop = (e, L) => L.some(i => i.share >= 0.25 && has(e, i));
const morph = e => (e.slot === 17 || e.slot === 22) && !!e.name && !!TI[e.slot]?.some(i => i.name === e.name);
const repl = e => !!TI[e.slot] && !isTop(e, TI[e.slot]) && !morph(e);
const myT = new Set(eq.flatMap(x => tails(String(x.name || '')))), topT = {};
for (const L of new Set(Object.values(TI))) if (!(L[1]?.share === L[0].share)) for (const t of new Set(tails(L[0].name))) topT[t] = (topT[t] || 0) + 1;
const pick = L => {
const T = L.filter(i => i.share === L[0].share), sc = T.map(i => Math.max(0, ...tails(i.name).map(t => (myT.has(t) ? 100 : 0) + (topT[t] || 0)))), mx = Math.max(...sc);
return T.length < 2 ? L[0] : mx > 0 && sc.filter(x => x === mx).length === 1 ? T[sc.indexOf(mx)] : { ...T[0], name: T.map(i => i.name).join(' o '), nameEn: T.map(nm).join(' or '), or: 1 };
};
const amp = slots => {
const A = slots.map(s => by.get(s)).filter(e => e && items[e.slot]?.maxExceedEnchantLevel && (e.exceed || 0) < items[e.slot].maxExceedEnchantLevel);
const keep = A.filter(e => !repl(e)), rep = !keep.length, L = rep ? A : keep;
if (!L.length) return;
const lv = Math.min(...L.map(e => e.exceed || 0)), at = L.filter(e => (e.exceed || 0) === lv), n = at.length, [st, kn] = AMP[lv] || AMP.at(-1);
const tv = at.map(e => top.amp?.[e.slot]).filter(v => v != null), tl = tv.length ? tv.reduce((x, y) => x + y, 0) / tv.length : null;
const tg = rep ? [`${n > 1 ? 'las' : 'la'} vas a cambiar: los top usan ${nm(pick(TI[at[0].slot]))}`] : tl == null ? [] : [lv >= Math.round(tl) ? `ya estás donde los top (+${fmt(tl)})` : `los top: +${fmt(tl)}`];
return { at, lv, n, st: st * n, kn: kn * n, tl, past: rep || (tl != null && lv >= Math.round(tl)), tg };
};
const ampCost = x => `~${Math.round(x.st)} piedras de amplificación y ~${fmt(x.kn)} M de kinah`;
const lvOf = e => items[e.slot]?.level ?? 86, wAtk = l => l >= 102 ? 14 : l >= 86 ? 12 : l >= 70 ? 10 : 8, aAtk = l => l >= 86 ? 6 : 5;
const atk = (x, f) => x.at.reduce((t, e) => t + f(lvOf(e)), 0);
const w = amp(WPN), a = amp(ACC), br = amp(BRAC), r = amp(ARMOR);
if (w) cand.push({ id: 'amp-arma', icon: w.at[0].icon, title: `Amplificá ${w.n > 1 ? 'el arma y la secundaria' : w.at[0].slot === 1 ? 'el arma' : 'la secundaria'} a +${w.lv + 1}`, gain: [`+${w.n} % de daño`, `+${atk(w, wAtk)} de Ataque`, `+${5 * w.n} de nivel de objeto`, ...w.tg],
cost: ampCost(w), il: 5 * w.n, dmg: w.n / w.st, sure: 'seguro', past: w.past });
if (a) cand.push({ id: 'amp-acc', icon: a.at[0].icon, title: `Amplificá ${names(a.at.map(e => e.slot))} a +${a.lv + 1}`, gain: [`+${fmt(0.5 * a.n)} % de daño`, `+${atk(a, aAtk)} de Ataque`, `+${5 * a.n} de nivel de objeto`, ...a.tg],
cost: ampCost(a), il: 5 * a.n, dmg: (0.5 * a.n) / a.st, sure: 'seguro', past: a.past });
if (br) cand.push({ id: 'amp-brac', icon: br.at[0].icon, title: `Amplificá ${names(br.at.map(e => e.slot))} a +${br.lv + 1}`,
gain: [`+${br.at.reduce((t, e) => t + aAtk(items[e.slot]?.level || 0), 0)} de Ataque`, `+${fmt(0.5 * br.n)} % de tolerancia a daño`, `+${5 * br.n} de nivel de objeto`, ...br.tg],
cost: ampCost(br), il: 5 * br.n, dmg: 0, sure: 'seguro', past: br.past });
if (r) cand.push({ id: 'amp-arm', icon: r.at[0].icon, title: `Amplificá ${r.n > 4 ? 'la armadura' : names(r.at.map(e => e.slot))} a +${r.lv + 1}`, gain: [`+${fmt(0.5 * r.n)} % de tolerancia a daño y de vida`, `+${5 * r.n} de nivel de objeto`, ...r.tg],
cost: ampCost(r), il: 5 * r.n, dmg: 0, sure: 'seguro', past: r.past });
const GEAR = [...WPN, ...ARMOR, ...ACC, ...BRAC], XTRA = [17, 22, 23, 24], mxE = e => items[e.slot]?.maxEnchantLevel || 0, en = e => e.enchant || 0;
const encD = (L, from, to) => L.map(e => `${LBL[e.slot]} +${from(e)} → +${to(e)}`).join(' · ');
const encN = L => new Set(L.map(e => LBL[e.slot])).size > 3 ? `${L.length} piezas` : names(L.map(e => e.slot));
const to10 = e => Math.min(10, mxE(e)), e10 = eq.filter(e => GEAR.includes(e.slot) && en(e) < to10(e)), e10Il = e10.reduce((s, e) => s + to10(e) - en(e), 0);
if (e10.length) cand.push({ id: 'enc10', icon: e10[0].icon, title: `Encantá ${encN(e10)} a +10`, gain: [`+${e10Il} de nivel de objeto`, 'más stats de la pieza'],
cost: 'Hasta +10 no falla: piedras de encantamiento y kinah (~775 mil por pieza de 86)', detail: encD(e10, en, to10), il: e10Il, dmg: 0.2 / Math.max(1, e10Il), sure: 'seguro', cheap: 1 });
const e15A = eq.filter(e => GEAR.includes(e.slot) && mxE(e) > 10 && en(e) < mxE(e)), e15 = e15A.filter(e => !repl(e)), repN = e15A.length - e15.length;
const e15Il = e15.reduce((s, e) => s + mxE(e) - Math.max(10, en(e)), 0), e15To = new Set(e15.map(mxE));
if (e15.length) cand.push({ id: 'enc15', icon: e15[0].icon, title: `Llevá ${encN(e15)} ${e15To.size === 1 ? `a +${[...e15To][0]}` : 'a su tope'}`, gain: [`+${e15Il} de nivel de objeto`, ...(repN ? [`sin ${repN > 1 ? `las ${repN} piezas` : 'la pieza'} que vas a cambiar`] : [])],
cost: 'Puede fallar: ~12 M de kinah y ~130 mil piedras por pieza de 86, en promedio', detail: encD(e15, e => Math.max(10, en(e)), mxE), il: e15Il, dmg: 0.1 / Math.max(1, e15Il), sure: 'estimado' });
const AUP = ['Rare', 'Legend', 'Unique'], AUV = { Rare: [13, 232000, 9280], Legend: [36, 1579000, 63060], Unique: [65, 5026000, 200980] }, GR_M = { Rare: 'Raro', Legend: 'Épico', Epic: 'Épico' };
const aT = e => AUP.slice(AUP.indexOf(items[e.slot].grade === 'Epic' ? 'Legend' : items[e.slot].grade));
const accG = eq.filter(e => (e.slot === 17 || e.slot === 22) && GR_M[items[e.slot]?.grade] && TI[e.slot] && (morph(e) || isTop(e, TI[e.slot])));
if (accG.length) {
const aIl = accG.reduce((t, e) => t + 75 - (items[e.slot].level ?? AUV[aT(e)[0]][0]) - en(e), 0), sum = j => accG.reduce((t, e) => t + aT(e).reduce((s, g) => s + AUV[g][j], 0), 0);
const where = [...(accG.some(e => e.slot === 17) ? ['cinturón: fortalezas de tu región'] : []), ...(accG.some(e => e.slot === 22) ? ['amuleto: resonancia del Monolito'] : [])];
cand.push({ id: 'acc-grade', icon: accG[0].icon, title: `Subí ${list(accG.map(e => 'el ' + LBL[e.slot]))} a Único${accG.length > 1 ? 's' : ''}`,
gain: [`+${aIl} de nivel de objeto en Único +10`, accG.map(e => `${nm(items[e.slot]) || LBL[e.slot]} ${GR_M[items[e.slot].grade]} +${en(e)}`).join(' · ')],
cost: `No falla: cada grado a +10 y Conversión al siguiente (vuelve a +0). De +0 de tu grado a Único +10, ~${fmt(sum(1) / 1e6)} M de kinah, ~${Math.round(sum(2) / 1000)} mil piedras de encantamiento y 10 pergaminos por grado (${where.join('; ')})`,
il: aIl, dmg: 0.1, sure: 'estimado' });
}
const ex = eq.filter(e => XTRA.includes(e.slot) && en(e) < mxE(e) && !accG.includes(e)), exIl = ex.reduce((s, e) => s + mxE(e) - en(e), 0), fierce = e => e.slot === 22 && FIERCE.has(String(e.id));
if (ex.length) {
const rn = ex.filter(e => e.slot >= 23), sc = ex.filter(e => e.slot < 23 && !fierce(e));
const why = [...(rn.length ? [rn.length > 1 ? 'las runas bajan un nivel si fallan' : 'la runa baja un nivel si falla'] : []), ...(sc.length ? [`${names(sc.map(e => e.slot))}: un pergamino por intento`] : []), ...(ex.some(fierce) ? ['amuleto feroz: pergaminos de la tienda del Abismo (10 mil a 150 mil PA cada uno)'] : [])];
cand.push({ id: 'enc-x', icon: ex[0].icon, title: `Encantá ${names(ex.map(e => e.slot))}`, gain: [`+${exIl} de nivel de objeto`], cost: why.join(' · ').replace(/^./, c => c.toUpperCase()),
detail: encD(ex, en, mxE), il: exIl, dmg: 0.05, sure: 'estimado' });
}
const arc = eq.filter(e => isArcana(e.slot) && items[e.slot]?.grade === 'Unique' && items[e.slot]?.maxEnchantLevel > (e.enchant || 0));
const arcIl = arc.reduce((s, e) => s + items[e.slot].maxEnchantLevel - (e.enchant || 0), 0);
if (arc.length) cand.push({ id: 'arc', icon: arc[0].icon, title: `Subí ${arc.length > 1 ? `tus ${arc.length} Arcanas` : 'la Arcana'} a +${items[arc[0].slot].maxEnchantLevel}`, gain: [`+${arcIl} de nivel de objeto`, `hasta +${pl(arcIl, 'nivel', 'niveles')} de skill`],
cost: 'Arcanas de entrenamiento, sin fallo: una Única de +0 a +5 son ~93.000 de experiencia', il: arcIl, dmg: 0.1, sure: 'estimado' });
const ARC_N = [['Cáliz', 'Chalice'], ['Pergamino', 'Parchment'], ['Brújula', 'Compass'], ['Campana', 'Bell'], ['Espejo', 'Mirror']];
const anyArc = eq.some(e => isArcana(e.slot)), aUp = ARC_C.slice(0, 5).map((c, i) => {
const e = by.get(41 + i), it = e && items[e.slot];
if (e ? !it?.level || it.grade === 'Unique' : !anyArc) return null;
const my = arcCode(e?.icon), s = mine.has('arc:' + c) ? my : setCode(top.arc?.[c]?.[0]?.set) || my, S = ARC_SETS[s];
return { i, e, it, n: 80 - (e ? it.level + en(e) : 0), to: nm(S ? { name: `${ARC_N[i][0]} de ${S.name.toLowerCase()}`, nameEn: `${ARC_N[i][1]} of ${S.nameEn}` } : { name: ARC_N[i][0], nameEn: ARC_N[i][1] }) };
}).filter(Boolean).sort((a, b) => b.n - a.n);
if (aUp.length) {
const aIl = aUp.reduce((t, x) => t + x.n, 0), fst = aUp.slice(0, Math.min(3, aUp.length - 1)), lowT = il < LOW_IL;
cand.push({ id: 'arc-grade', icon: aUp.find(x => x.e)?.e.icon || null, title: `Conseguí ${aUp.length > 1 ? `${aUp.length} Arcanas Únicas` : 'una Arcana Única'}`,
gain: [`+${aIl} de nivel de objeto`, ...(fst.length ? [`empezá por ${list(fst.map(x => x.to))}`] : []), ...(lowT ? ['las Únicas salen de la Trascendencia (en qué fase, sin confirmar en Season 2)'] : [])],
cost: 'Mazmorras de Trascendencia (fase de la Única sin confirmar en Season 2) o Transmutación con Cristales misteriosos (de extraer cartas que sobran; una guía: 2 M de kinah y 5 cristales la Única)',
detail: aUp.map(x => `${x.e ? `${nm(x.it)} ${GR_F[x.it.grade] || x.it.grade} +${en(x.e)}` : `${nm({ name: ARC_N[x.i][0], nameEn: ARC_N[x.i][1] })} vacía`} → ${x.to} Única (+${x.n})`).join(' · '),
il: aIl, dmg: 0.1, sure: 'estimado', ...(lowT ? { adj: -20 } : {}) });
}
const msE = eq.map(e => [e, (items[e.slot]?.magicStoneSlotCount || 0) - (items[e.slot]?.magicStoneStat || []).length]).filter(x => x[1] > 0), msF = msE.reduce((t, x) => t + x[1], 0);
if (msF) cand.push({ id: 'ms-fill', icon: msE[0][0].icon, title: `Llená ${msF > 1 ? `${msF} ranuras` : 'una ranura'} de piedras de maná`, gain: [`+${msF} de nivel de objeto`, encN(msE.map(x => x[0])).replace(/^./, c => c.toUpperCase()), 'el doble si la línea sale rara'],
cost: 'Piedras de maná Menores: se comercian (drop en Verteron y Altgard)', ...(msE.some(x => repl(x[0])) ? { detail: 'En lo que vas a cambiar, solo Menores: la Transferencia borra las piedras de maná' } : {}), il: msF, dmg: 0.3, sure: 'seguro', cheap: 1 });
const msC = kind === 'pvp' && pvpStones(items) < 8 ? [] : eq.filter(e => !repl(e)).map(e => [e, (items[e.slot]?.magicStoneStat || []).filter(m => m.grade === 'Common' && !pvpId(m.id)).length]).filter(x => x[1]);
const msCN = msC.reduce((t, x) => t + x[1], 0), msRich = msC.some(([e]) => items[e.slot].magicStoneStat.some(m => m.grade === 'Legend' || m.grade === 'Unique'));
if (msCN) cand.push({ id: 'ms-up', icon: msC[0][0].icon, title: `Cambiá ${msCN > 1 ? `${msCN} líneas comunes` : 'una línea común'} de piedras de maná`, gain: [`+${msCN} de nivel de objeto si salen raras`, encN(msC.map(x => x[0])).replace(/^./, c => c.toUpperCase())],
cost: 'Re-grabar con Menores (30 % de que salga Rara) o Intermedias (35 % Rara, 15 % Épica). Marcá solo las comunes: el juego dice que cambian solo las marcadas; otras guías, que se tiran todas', il: msCN, dmg: 0.1, sure: 'estimado', ...(msRich ? {} : { cheap: 1 }) });
const hands = [1, 2].map(s => ({ s, e: by.get(s), it: items[s] })).filter(x => x.e && x.it?.godStoneSlotCount);
const gEmpty = hands.filter(x => x.it.godStoneSlotCount > (x.it.godStoneStat || []).length), myF = hands.flatMap(x => (x.it.godStoneStat || []).map(g => godFam(g.icon)).filter(Boolean));
if (gEmpty.length || myF.length > new Set(myF).size) {
const G = top.gods || [], g0 = G.find(x => !myF.includes(x.f)), tgr = G[0]?.grade, gil = gEmpty.length * GS.Rare, two = gEmpty.length > 1;
cand.push({ id: 'gs', icon: (gEmpty[0] || hands.at(-1)).e.icon, title: gEmpty.length ? `Poné una piedra sagrada en ${two ? 'el arma y la secundaria' : gEmpty[0].s === 1 ? 'el arma' : 'la secundaria'}` : 'Dos piedras sagradas iguales: cambiá una',
gain: [gEmpty.length ? `+${gil} de nivel de objeto con ${two ? 'dos raras' : 'una rara'}` : 'dos iguales aplican un solo efecto', ...(!g0 ? [] : (g0.share ?? g0.k / g0.of) < 0.25 ? ['los top no coinciden'] : [`los top: ${godN(g0.f) || g0.stoneEn} (${g0.k} de ${g0.of})${tgr && tgr !== 'Rare' ? `, ${(GR_F[tgr] || tgr).toLowerCase()}: cara` : ''}`])],
cost: two ? 'Dos piedras sagradas raras de efectos distintos' : 'Una piedra sagrada rara', il: gil, dmg: 0.3, sure: 'seguro', cheap: 1 });
}
const GSV = ['Rare', 'Legend', 'Unique'], TG = top.gods || [];
const gUp = hands.flatMap(x => (x.it.godStoneStat || []).map(g => ({ g, f: godFam(g.icon) }))).map(o => ({ ...o, to: (TG.find(t => t.f === o.f) || TG[0])?.grade }))
.filter(o => o.f && GSV.includes(o.g.grade) && GSV.includes(o.to) && GR_N[o.g.grade] < GR_N[o.to]);
if (gUp.length) {
const upIl = gUp.reduce((t, o) => t + GS[o.to] - GS[o.g.grade], 0), toS = new Set(gUp.map(o => o.to)), toF = gr => (GR_F[gr] || gr).toLowerCase();
cand.push({ id: 'gs-up', icon: hands[0].e.icon, title: gUp.length > 1 ? `Subí tus ${gUp.length} piedras sagradas${toS.size === 1 ? ` a ${toF(gUp[0].to)}` : ' de grado'}` : `Subí tu piedra sagrada (${godN(gUp[0].f) || 'la tuya'}) a ${toF(gUp[0].to)}`,
gain: [`+${upIl} de nivel de objeto`, 'el mismo efecto, más fuerte'], cost: `Una piedra sagrada ${toS.size === 1 ? toF(gUp[0].to) : 'de más grado'} del mismo efecto: cara`, il: upIl, dmg: 0.2, sure: 'seguro' });
}
const pvMs = kind === 'pvp' ? [] : eq.map(e => [e, (items[e.slot]?.magicStoneStat || []).filter(m => pvpId(m.id)).length]).filter(x => x[1]);
const msN = pvMs.reduce((t, x) => t + x[1], 0);
if (msN && !mine.has('ms')) {
const c = {}, hyb = hybrid(d, items);
if (!(kind === 'support' && top.cls)) for (const [e, n] of pvMs) { const st = (top.ms?.[e.slot] || []).find(x => !pvpId(x.id)); if (st) c[nm(st)] = (c[nm(st)] || 0) + n; }
const best = Object.entries(c).sort((x, y) => y[1] - x[1])[0]?.[0];
const rich = pvMs.some(([e]) => (items[e.slot]?.magicStoneStat || []).some(m => m.grade === 'Legend' || m.grade === 'Unique'));
cand.push({ id: 'ms', icon: pvMs[0][0].icon, title: hyb ? (msN > 1 ? `Tenés ${msN} piedras de maná PvP` : 'Tenés una piedra de maná PvP') : msN > 1 ? `Cambiá tus ${msN} piedras de maná PvP` : 'Cambiá tu piedra de maná PvP', gain: ['solo suman contra jugadores', ...(hyb ? ['Si también hacés PvP, dejalas'] : []), ...(best ? [`los top ponen ${best}`] : [])],
cost: `${names(pvMs.map(x => x[0].slot)).replace(/^./, ch => ch.toUpperCase())}: re-grabar puede cambiar las otras líneas de la pieza`, il: 0, dmg: 0.3, sure: 'estimado', ...(rich ? {} : { cheap: 1 }), past: hyb, ch: 'ms' });
}
const parts = skillParts(d, items, boards), daeN = [], tD = top.dae && Object.values(top.dae).some(x => x?.nodes?.length) ? top.dae : null;
for (const b of tD ? (d.daevanion || []).slice(0, 4) : d.daevanion || []) {
const W = tD ? new Set((tD[b.name]?.nodes || []).map(String)) : null;
for (const n of nodesOf(boards[b.id])) {
if (n.open || n.type === 'Start' || (W ? !W.has(String(n.nodeId)) : n.type !== 'SkillLevel')) continue;
const m = n.type === 'SkillLevel' && String(n.effectList?.[0]?.desc || '').match(/^(.+) \+(\d+)$/), s = m ? (d.skills || []).find(x => x.name === m[1]) : null;
if (n.type === 'SkillLevel' ? s && useful(s, parts.get(String(s.id))) : W) daeN.push({ s, board: b.name, cost: NODE_COST[n.grade] || 0 });
}
}
const daeL = DAE_NOW - (d.daevanion || []).slice(0, 4).reduce((t, b) => t + nodesOf(boards[b.id]).filter(n => n.open && n.type !== 'Start').reduce((u, n) => u + (NODE_COST[n.grade] || 0), 0), 0);
if (daeN.length && daeL > 0 && !(kind === 'support' && top.cls)) {
const per = new Map(), skN = daeN.filter(x => x.s).length;
for (const x of daeN.filter(x => x.s)) { const k = String(x.s.id); per.set(k, [...(per.get(k) || []), x]); }
const spec = [...per.values()].map(l => { const s = l[0].s, tl = top.get(String(s.id)) ?? 0, core = !top.size || tl >= s.level;
return { s, l, tl, core, T: core ? (SPEC[s.category] || []).find(t => s.level < t && s.level + l.length >= t && (!top.size || tl >= t)) : undefined }; })
.sort((x, y) => (!!y.T - !!x.T) || (OFFBAR.has(String(x.s.id)) - OFFBAR.has(String(y.s.id))) || (y.core - x.core) || (y.tl - x.tl) || y.l.length - x.l.length);
const pts = daeN.reduce((t, x) => t + x.cost, 0), hd = spec[0], key = spec.filter(x => x.core).slice(0, 4);
const kN = key.reduce((t, x) => t + x.l.length, 0), restN = skN - kN, nv = n => `+${n} nivel${n > 1 ? 'es' : ''} de skill`;
cand.push({ id: 'dae', icon: (key[0] || hd)?.s.icon || null, board: 1, T: hd?.T, title: hd?.T ? `${nm(hd.s)} a ${hd.T}: nueva especialización` : tD ? (daeN.length > 1 ? `Abrí los ${daeN.length} nodos que abren los top` : 'Abrí el nodo que abren los top') : daeN.length > 1 ? `Abrí los ${daeN.length} nodos de skill que te faltan` : 'Abrí el nodo de skill que te falta',
gain: [...(skN ? [kN ? nv(kN) + (restN ? ` (y ${restN} en otras skills)` : '') : nv(skN)] : []), `+${pts} de nivel de objeto`], skills: key.length ? key.map(x => ({ icon: x.s.icon, name: nm(x.s), n: x.l.length, T: x.T })) : undefined,
cost: daeL < pts ? `Te quedan hasta ${pl(daeL, 'cristal', 'cristales')} de Daevanion de los ${DAE_NOW} que dio el juego, y esto pide ${pts}: empezá por las skills de arriba` : `${pts} cristales de Daevanion (te quedan hasta ${daeL} de los ${DAE_NOW} que dio el juego): mazmorras selladas, misiones regionales, Grietas y la tienda (Crecimiento)`, il: pts, dmg: hd?.T ? 0.9 : 0.05, sure: 'seguro', heal: 1 });
}
const goal = s => {
const x = parts.get(String(s.id));
if (!top.size) return useful(s, x) ? BASE_CAP : 0;
const t = top.get(String(s.id));
return t == null ? 0 : Math.max(1, Math.min(BASE_CAP, Math.round(t - Math.max(x?.dae || 0, x?.daeMax || 0) - (x?.gear || 0) - (x?.arc || 0))));
};
const baseOf = s => Math.min(BASE_CAP, parts.get(String(s.id))?.base ?? BASE_CAP);
let spL = PTS_NOW - (d.skills || []).filter(s => s.category !== 'Dp' && s.level > 0).reduce((t, s) => t + PTS_CUM[baseOf(s)], 0);
const spF = Math.max(0, spL), low = [];
if (!(kind === 'support' && top.cls)) for (const s of (d.skills || []).filter(s => s.category !== 'Dp' && inBar(s) && baseOf(s) < goal(s))) {
const b = baseOf(s); let n = 0;
while (b + n < goal(s) && PTS_CUM[b + n + 1] - PTS_CUM[b] <= spL) n++;
if (n) { low.push({ s, n }); spL -= PTS_CUM[b + n] - PTS_CUM[b]; }
}
if (low.length) cand.push({ id: 'pts', icon: low[0].s.icon, title: `Subí ${low.length > 1 ? `${low.length} skills` : nm(low[0].s)} con puntos de skill`, gain: [`+${pl(low.reduce((t, x) => t + x.n, 0), 'nivel', 'niveles')} de skill`, ...(top.size ? ['hasta el nivel de los top'] : [])],
skills: low.slice(0, 4).map(({ s, n }) => ({ icon: s.icon, name: nm(s), n })), ids: low.map(x => String(x.s.id)),
cost: `${pl(spF - Math.max(0, spL), 'punto', 'puntos')} de skill: te quedan hasta ${spF} de los ${PTS_NOW} que da el juego (subir de nivel, misiones regionales y mazmorras selladas)`, il: 0, dmg: 0.3, sure: 'seguro', heal: 1 });
const ar = (d.daevanion || [])[4];
const arL = ar ? ARIEL_NOW - nodesOf(boards[ar.id]).filter(n => n.open && n.type !== 'Start').reduce((t, n) => t + (NODE_COST[n.grade] || 0), 0) : 0;
if (ar && ar.open < ar.total && arL > 0 && il >= 2600 && kind !== 'pvp') cand.push({ id: 'ariel', icon: null, board: 1, title: 'Juntá Fragmentos de Ariel en Expedición difícil', gain: ['daño a jefes y amplificación PvE', `${pl(ar.total - ar.open, 'nodo')} por abrir`],
cost: `100 fragmentos = 1 cristal de Ariel, hasta 30 por cada Expedición difícil: te faltan hasta ${arL} de los ${ARIEL_NOW}`, il: 0, dmg: 0.02, sure: 'estimado' });
const sMain = new Map((top.stig || []).map(x => [String(x.id), x])), myOwn = s => mine.has('stig:' + s.id);
const myStg = (d.skills || []).filter(s => s.category === 'Dp' && s.equipped && s.level > 0), myIds = new Set(myStg.map(s => String(s.id)));
const main = top.stig || [], last = main.length === STIG_SLOTS ? main.at(-1) : null, tie = last ? (top.stigAlt || []).filter(x => x.k === last.k) : [];
const miss = main.find(x => x.share >= 0.5 && !myIds.has(String(x.id)) && !(x === last && tie.some(t => myIds.has(String(t.id)))));
const altOf = new Map((top.stigAlt || []).map(x => [String(x.id), x])), sh = s => altOf.get(String(s?.id))?.share || 0;
const others = myStg.filter(s => !sMain.has(String(s.id))).sort((a, b) => sh(a) - sh(b)), out = others.find(s => !myOwn(s)), kept = others.find(myOwn);
const outA = out ? altOf.get(String(out.id)) : null, outS = outA?.share || 0, missS = (d.skills || []).find(s => String(s.id) === String(miss?.id)), free = myStg.length < stigSlots(lv);
const of = miss?.of ? ` de ${miss.of} top` : ' % de los top', cnt = x => miss.of ? x?.k ?? 0 : Math.round((x?.share || 0) * 100), swap = !free && out;
const keep = miss && missS && !free && !out && kept && !(sh(kept) >= miss.share - 0.25) ? `Tu elección: ${nm(kept)}. Los top usan ${nm(missS)} (${cnt(miss)}${miss.of ? ` de ${miss.of}` : ' %'})` : '';
const frag = (a, b) => { let t = 0; for (let l = a + 1; l <= b; l++) t += l <= 5 ? 1 : l <= 10 ? 2 : l <= 15 ? 4 : 8; return t; };
const left = FRAG_NOW - (d.skills || []).filter(s => s.category === 'Dp' && s.level > 0).reduce((t, s) => t + frag(0, Math.min(STIG_CAP, s.level)), 0);
const fragTxt = n => `${pl(n, 'Fragmento', 'Fragmentos')} de Estigma (te quedan ~${Math.max(0, left)} de los ~${FRAG_NOW} que dio el juego hasta ahora; la mayoría, en la tienda del Abismo por PA)`;
const stg = (d.skills || []).filter(s => s.category === 'Dp' && s.equipped && s.level > 0 && (sMain.has(String(s.id)) || myOwn(s))).map(s => {
const own = !sMain.has(String(s.id)), tl = own ? STIG_CAP : Math.min(STIG_CAP, Math.round(sMain.get(String(s.id)).lvl || 0)), T = SPEC.Dp.find(t => t > s.level && t <= tl);
return { s, tl, T, to: T || tl, own };
}).filter(x => x.s.level < x.tl).sort((a, b) => a.own - b.own);
if (stg.length && left > 0) {
const fN = stg.reduce((t, x) => t + frag(x.s.level, x.to), 0), allT = stg.every(x => x.T), oneT = allT && new Set(stg.map(x => x.T)).size === 1, tls = new Set(stg.filter(x => !x.own).map(x => x.tl)), [s0] = stg;
cand.push({ id: 'stig', icon: s0.s.icon, T: s0.T, title: stg.length > 1 ? `Subí ${stg.length} estigmas ${oneT ? `a ${s0.T}` : allT ? 'a su próxima especialización' : 'al nivel de los top'}` : s0.T ? `${nm(s0.s)} a ${s0.T}: nueva especialización` : `Subí ${nm(s0.s)} a ${s0.tl}`,
gain: [`+${pl(stg.reduce((t, x) => t + x.to - x.s.level, 0), 'nivel', 'niveles')} de estigma`, ...(tls.size === 1 ? [`los top: ${[...tls][0]}`] : [])], skills: stg.slice(0, STIG_SLOTS).map(x => ({ icon: x.s.icon, name: nm(x.s), n: x.to - x.s.level, T: x.T })),
cost: fragTxt(fN), il: 0, dmg: 0.5, sure: 'seguro', heal: 1, ...(fN > 40 && !s0.T ? { adj: -15 } : {}), ...(keep ? { detail: keep, own: 'stig:' + kept.id } : {}) });
}
if (miss && missS && (free || (out && !(outS >= miss.share - 0.25)))) cand.push({ id: 'stig-swap', icon: missS.icon, ...(swap ? { ch: 'stig:' + out.id } : {}),
title: swap ? `Probá ${nm(missS)} en vez de ${nm(out)}` : free && missS.equipped ? `Subí ${nm(missS)} (la tenés en ${missS.level || 0})` : `Poné ${nm(missS)} en tus estigmas`,
gain: [`${nm(missS)}: la suben ${cnt(miss)}${of}`, ...(swap ? [`${nm(out)} (la tenés en ${out.level}): ${cnt(outA)}${miss.of ? ` de ${miss.of}` : ' %'}`] : [])],
cost: `${frag(missS.level || 0, Math.round(miss.lvl || STIG_CAP))} Fragmentos de Estigma para llevarla a ${Math.round(miss.lvl || STIG_CAP)} (la tenés en ${missS.level || 0}; te quedan ~${Math.max(0, left)})`, il: 0, dmg: 0.4, sure: 'seguro', heal: 1 });
const ampAll = eq.reduce((s, e) => s + 5 * Math.max(0, (items[e.slot]?.maxExceedEnchantLevel || 0) - (e.exceed || 0)), 0);
const encIl = eq.filter(e => !isArcana(e.slot)).reduce((s, e) => s + Math.max(0, mxE(e) - en(e)), 0);
const daeAll = (d.daevanion || []).slice(0, 4).reduce((s, b) => s + nodesOf(boards[b.id]).filter(n => !n.open).reduce((t, n) => t + (NODE_COST[n.grade] || 0), 0), 0);
const ways = [['Amplificación', ampAll], ['Encantamiento', encIl], ['Arcanas', arcIl], ['Daevanion (tableros base)', daeAll]].filter(x => x[1] > 0);
const roof = il + ways.reduce((s, x) => s + x[1], 0);
const swapG = [], swapCs = new Set(), swapN = eq.filter(repl).length;
for (const e of eq) {
const L = TI[e.slot], cs = CSLOT[e.slot];
if (!L || swapCs.has(cs) || isTop(e, L) || morph(e)) continue;
const twin = eq.find(x => x !== e && CSLOT[x.slot] === cs);
const it = pick(L), same = !!e.name && e.name === it.name;
swapCs.add(cs); swapG.push({ e, it: has(twin, it) ? { ...it, name: 'un segundo ' + it.name, nameEn: 'un segundo ' + nm(it) } : same ? { ...it, name: it.name + ' de otro grado', nameEn: nm(it) + ' (other grade)' } : it });
}
const swapW = swapG.length > 4 ? `los top usan otro set en ${swapN} piezas` : `${list(swapG.map(x => PL[LBL[x.e.slot]] || LBL[x.e.slot])).replace(/^./, c => c.toUpperCase())}: los top usan otras piezas`, swapD = `Los top usan ${bySet(swapG.map(x => x.it))}`;
const far = !!swapG.length && !!top.il && il < top.il - 300;
if (far) {
const low = [...swapG].sort((x, y) => (items[x.e.slot]?.level || 0) - (items[y.e.slot]?.level || 0)), lv0 = items[low[0].e.slot]?.level;
cand.push({ id: 'cambio', icon: low[0].e.icon, title: swapG.length > 4 ? `Cambiá de equipo: ${swapW}` : `Cambiá ${list(swapG.map(x => PL[LBL[x.e.slot]] || LBL[x.e.slot]))}: los top usan otras`,
gain: [`los top: ${fmt(top.il)} de nivel de objeto`, ...(lv0 ? [`empezá por ${names(low.slice(0, 3).map(x => x.e.slot))} (nivel ${lv0})`] : [])],
cost: 'Equipo de mazmorra o crafteo. Una Transferencia pasa el encantamiento; las piedras de maná y la sagrada se pierden', detail: swapD, il: 0, dmg: 0, sure: 'estimado' });
}
if (swapG.length && top.il) cand.push({ id: 'gear', icon: swapG[0].e.icon, title: `Tu techo con este equipo: ${fmt(roof)} de nivel de objeto`,
gain: [`los top: ${fmt(top.il)}`, swapW], cost: 'Antes de llevar a +15 o amplificar lo que tenés, mirá si lo vas a cambiar', detail: swapD, il: 0, dmg: 0, sure: 'seguro' });
if (kind === 'pvp') {
const amu = by.get(22), amuC = 'Se consigue Raro y se sube: +10 → Épico → +10 → Único, con pergaminos de la tienda del Abismo (PA, el precio sube)';
if (amu && !FIERCE.has(String(amu.id))) cand.push({ id: 'pvp-amu', icon: amu.icon, title: 'Poné el Amuleto de batalla feroz para PvP',
gain: ['el único amuleto con Amplificación de daño PvP', 'cambialo por el tuyo antes de pelear contra jugadores'], cost: amuC, il: 0, dmg: 0.5, sure: 'seguro', ...(il < 2000 ? { adj: -26 } : {}) });
else if (amu && items[22]?.grade && items[22].grade !== 'Unique') cand.push({ id: 'pvp-amu', icon: amu.icon, title: 'Subí el Amuleto de batalla feroz a Único',
gain: ['de 10 % (Raro) a 20 % (Único) de Amplificación de daño PvP'], cost: amuC, il: 0, dmg: 0.5, sure: 'seguro' });
const pvN = pvpStones(items), msSl = eq.filter(e => items[e.slot]?.magicStoneSlotCount);
if (pvN < 8 && msSl.length) cand.push({ id: 'pvp-ms', icon: msSl[0].icon, title: pvN ? `Sumá piedras de maná PvP (tenés ${pvN})` : 'Poné piedras de maná PvP',
gain: ['solo suman contra jugadores'], cost: 'Piedras de maná abismales (tienda del Abismo, 1.000 PA la Menor); re-grabar pisa tus líneas JcE', il: 0, dmg: 0.3, sure: 'estimado' });
const az = (d.daevanion || [])[5], azN = az ? nodesOf(boards[az.id]).filter(n => !n.open && n.grade === 'Unique' && /JcJ|PvP/i.test((n.effectList || []).map(x => x.desc).join(' '))) : [];
const azP = azN.reduce((t, n) => t + (NODE_COST[n.grade] || 0), 0);
if (azN.length) cand.push({ id: 'pvp-az', icon: null, board: 1, title: azN.length > 1 ? `Abrí los ${azN.length} nodos únicos PvP de Azphel` : 'Abrí el nodo único PvP de Azphel',
gain: ['amplificación y tolerancia a daño PvP', `${pl(azP, 'punto', 'puntos')} de Daevanion`], cost: `${pl(azP, 'cristal', 'cristales')} de Azphel (10.000 PA cada uno en la tienda del Abismo, o el Monolito)`, il: azP, dmg: 0.2, sure: 'seguro' });
}
const P = kind === 'support'
? { dae: 100, 'ms-fill': 95, pts: 90, cambio: 89, gs: top.cls ? 60 : 88, enc10: 87, 'gs-up': 35, ms: 86, stig: 85, 'acc-grade': 84, 'arc-grade': 82, arc: 80, 'ms-up': 65, 'stig-swap': 75, enc15: 45, 'enc-x': 30, 'amp-acc': 60, 'amp-arma': 55, ariel: 40, 'amp-brac': 25, 'amp-arm': 20 }
: { 'pvp-amu': 96, 'pvp-ms': 89, 'pvp-az': 84, 'ms-fill': 97, cambio: 95, enc10: 93, gs: 92, 'gs-up': 35, ms: 90, 'arc-grade': 87, 'acc-grade': 86, 'amp-arma': 76, stig: 85, 'ms-up': 65, dae: 80, 'stig-swap': 75, arc: 70, enc15: 45, pts: 44, ariel: 40, 'amp-acc': 30, 'enc-x': 25, 'amp-brac': kind === 'pvp' ? 45 : 30, 'amp-arm': kind === 'pvp' ? 35 : 10 };
const score = c => P[c.id] + (c.adj || 0) + (c.id.startsWith('amp') ? c.dmg * 100 : 0) - (c.id === 'dae' && !c.T ? 40 : 0) - (c.past ? 70 : 0);
const ord = cand.filter(c => c.id !== 'gear').sort((x, y) => score(y) - score(x)), gear = cand.find(c => c.id === 'gear');
return { steps: gear ? [...ord, gear] : ord, path: { il, ways, roof } };
}
export function stations(d, items, boards) {
const eq = (d.equipment || []).filter(e => items[e.slot]), sum = f => eq.reduce((s, e) => s + f(e), 0);
const nonArc = eq.filter(e => !isArcana(e.slot)), arc = eq.filter(e => isArcana(e.slot));
const base = (d.daevanion || []).slice(0, 4).flatMap(b => nodesOf(boards[b.id]).filter(n => n.type !== 'Start'));
const lv = nonArc.filter(e => e.slot <= 19 && items[e.slot].maxExceedEnchantLevel);
const avg = lv.length ? Math.round(lv.reduce((s, e) => s + items[e.slot].level, 0) / lv.length) : 0;
return [
{ k: 'equipo', t: 'Equipo', v: avg, of: 126, txt: `nivel base promedio ${avg}`, tip: 'El mejor equipo de hoy llega a 126 (Season 2: Épico resplandeciente, por fabricación). Si tu barra bajó, es porque subió el techo, no porque tus piezas empeoraron.' },
{ k: 'enc', t: 'Encantamiento', v: nonArc.reduce((s, e) => s + (e.enchant || 0), 0), of: nonArc.reduce((s, e) => s + (items[e.slot].maxEnchantLevel || 0), 0) },
{ k: 'amp', t: 'Amplificación', v: sum(e => items[e.slot].maxExceedEnchantLevel ? e.exceed || 0 : 0), of: sum(e => items[e.slot].maxExceedEnchantLevel || 0) },
{ k: 'arc', t: 'Arcanas', v: arc.reduce((s, e) => s + (e.enchant || 0), 0), of: arc.reduce((s, e) => s + (items[e.slot].maxEnchantLevel || 0), 0) },
{ k: 'dae', t: 'Daevanion', v: base.filter(n => n.open).reduce((s, n) => s + (NODE_COST[n.grade] || 0), 0), of: base.reduce((s, n) => s + (NODE_COST[n.grade] || 0), 0), txt: 'tableros base, en puntos' },
];
}
