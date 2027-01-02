/* 함께 쓰는 마을: 섬에 놓은 것·기증품·게시판·다리(서버에 저장)와 접속한 친구들의 움직임(실시간 채널) */
import { SUPABASE, CAST } from '../../js/config.js';
import { tidyTank } from './tanks.js';
import { PAINT_LIST, HOME, ITEMS, NOTE_COLORS, TEXT, BRIDGE_COST, BRIDGES, SPANS, TOWN, TREES, CROPS, FARM, FLOWERS, GROW, SPRINKLE, PATHS, FENCES, footOf, fixtureOf, apart } from './data.js';
import { save, local } from './save.js';
import { kday, dowOf } from './weather.js';

const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
/* 내 열쇠로 만든 이름표: 집과 글이 내 것인지 알아봐요 (서버의 island_owner와 같은 계산) */
export const me = { id: '', tab: hex(5) };
export async function whoAmI() {
  try { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(save.key)); me.id = [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16); }
  catch { me.id = save.key.slice(-16); }
}
export const myName = () => save.name || CAST[save.who].name;

/* ---------- 받은 내용은 늘 한 번 걸러요 ---------- */
const int = (v, lo, hi, d = lo) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d);
export const line = (v, max) => (typeof v === 'string' ? [...v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim()].slice(0, max).join('') : '');
const who = (v) => (typeof v === 'string' && Object.hasOwn(CAST, v) ? v : 'seola');
const pick = (v, list) => (typeof v === 'string' && Object.hasOwn(list, v) ? v : null), num = (v, m) => (Number.isFinite(v) && Math.abs(v) <= m ? v : null);
const decor = (i) => { const id = pick(i, ITEMS); return id && ITEMS[id].kind === 'decor' ? id : null; };
export function tidyHome(h) {
  const o = h && typeof h === 'object' ? h : {}, c = (k) => int(o[k], 0, HOME[k].length - 1);
  /* items: 집 안 가구 [이름, x, z, 방향] · up: 이층집의 2층 (벽지, 바닥, 커튼, 조명, 가구가 1층과 따로예요) */
  const inside = (p, max = HOME.items) => { const n = (k) => int(p[k], 0, HOME[k].length - 1); return { paper: n('paper'), floor: n('floor'), curtain: n('curtain'), light: n('light'),
    items: (Array.isArray(p.items) ? p.items : []).filter((q) => Array.isArray(q) && decor(q[0]) && num(q[1], 8) !== null && num(q[2], 8) !== null).slice(0, max).map((q) => { const c = int(q[4], 0, PAINT_LIST.length), f = tidyTank(q[0], q[5]); return [q[0], q[1], q[2], int(q[3], 0, 7), ...(c || f ? [c] : []), ...(f ? [f] : [])]; }) }; };
  /* style: 집 디자인, tile: 지붕 무늬, ex: 바깥 장식 (하나마다 한 자리씩 켜고 꺼요) */
  return { lv: int(o.lv, 0, HOME.levels.length - 1), roof: c('roof'), wall: c('wall'), door: c('door'), style: c('style'), tile: c('tile'), ex: int(o.ex, 0, 2 ** HOME.ex.length - 1), song: int(o.song, 0, 99), ...inside(o), up: inside(o.up && typeof o.up === 'object' ? o.up : {}), ...Object.fromEntries(Object.keys(HOME.rooms).filter((p) => o[p]).map((p) => [p, inside(unpackPlan(o[p]), HOME.annexItems)])) };
}
/* 늘린 방(지하, 온실, 옥상)은 짧은 글로 적어서 보내요: '벽지,바닥,커튼,조명|이름,x,z,방향,색;...' */
export const packPlan = (p) => `${[p.paper, p.floor, p.curtain, p.light].join()}|${p.items.map((q) => q.join()).join(';')}`;
export const readPlan = (v) => (v ? tidyHome({ g: v }).g : null);
function unpackPlan(v) {
  if (typeof v !== 'string') return v && typeof v === 'object' ? v : {}; const [a, b = ''] = v.split('|'), [paper, floor, curtain, light] = a.split(',').map(Number);
  return { paper, floor, curtain, light, items: b.split(';').filter(Boolean).map((s) => s.split(',').map((x, i) => (i && i < 5 ? Number(x) : x))) };
}
const packHome = (d) => ({ ...d, ...Object.fromEntries(Object.keys(HOME.rooms).filter((p) => d[p]).map((p) => [p, packPlan(d[p])])) });
const TIDY = {
  house: tidyHome,
  site: (d) => (pick(d.f, TOWN) ? { f: d.f, paid: int(d.paid, 0, TOWN[d.f].cost) } : null),
  /* by: 솔방울을 보탠 친구들 { o, n: 이름, v: 캐릭터, s: 보탠 만큼 } */
  bridge: (d) => (pick(d.f, BRIDGES) ? { f: d.f, paid: Math.min(int(d.paid, 0, 1e6), BRIDGES[d.f].cost), by: (Array.isArray(d.by) ? d.by : []).filter((q) => q && typeof q === 'object').slice(0, 100).map((q) => ({ o: line(q.o, 16), n: line(q.n, TEXT.name) || '친구', v: who(q.v), s: int(q.s, 0, 1e6) })) } : null),
  tree: (d) => (TREES.includes(d.k) ? { k: d.k, at: num(d.at, 1e11) || 0 } : null),
  decor: (d) => (decor(d.i) || fixtureOf(d.i) ? { i: d.i } : null), flower: (d) => (FLOWERS.includes(d.i) ? { i: d.i } : null),
  path: (d) => ({ s: int(d.s, 0, PATHS.length - 1) }), fence: (d) => ({ s: int(d.s, 0, FENCES.length - 1) }),
  field: (d) => (pick(d.c, CROPS) ? { c: d.c, at: num(d.at, 1e11) || 0, w: num(d.w, 1e11), b: line(d.b, TEXT.name), g: int(d.g, 0, 99, 100), s: (Array.isArray(d.s) ? d.s : []).slice(0, 2).map((n) => line(n, TEXT.name) || '친구') } : {})
};
function tidyThing(t) {
  const k = pick(t.k, TIDY), d = k && TIDY[k](t.data && typeof t.data === 'object' ? t.data : {}), x = num(t.x, 45), z = num(t.z, 32);
  /* 옮긴 바위나 의자: 이름과 번호가 같을 때만 믿어요 */
  if (k === 'decor' && d && (t.ref || fixtureOf(d.i)) && t.ref !== d.i) return null;
  return d && x !== null && z !== null ? { id: t.id, k, ref: typeof t.ref === 'string' ? t.ref : null, o: line(t.o, 16), n: line(t.n, TEXT.name) || '친구', v: who(t.v), x, z, r: int(t.r, 0, 7), data: d } : null;
}
function takeWorld(w) {
  const o = w && typeof w === 'object' ? w : {}, list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
  world.bridge = int(o.bridge, 0, BRIDGE_COST); world.rev = num(o.rev, 1e15) || 0; if (num(o.now, 1e11)) world.skew = o.now - Date.now() / 1000;
  if (o.full) world.things = new Map([...world.things].filter(([, t]) => t.temp));
  list(o.things).forEach((t) => { const q = t.gone ? null : tidyThing(t); if (q) world.things.set(q.id, q); else world.things.delete(t.id); });
  /* 리미티드 명품은 같은 장부에 적히지만, 전시품이 아니라 팔린 표시예요 (limited.js) */
  world.museum = {}; world.sold = {}; list(o.museum).forEach((m) => { if (pick(m.i, ITEMS)) (ITEMS[m.i].limited ? world.sold : world.museum)[m.i] = { n: line(m.n, TEXT.name) || '친구', v: who(m.v), at: Number.isFinite(m.at) ? m.at : 0, w: Number.isFinite(m.w) ? m.w : 0 }; });
  world.posts = list(o.posts).map((p) => ({ id: p.id, owner: line(p.owner, 16), who: who(p.who), name: line(p.name, TEXT.name) || '친구', body: line(p.body, TEXT.post), color: int(p.color, 0, NOTE_COLORS.length - 1), at: Date.parse(p.at) || 0 }));
}

/* ---------- 서버 ---------- */
export async function rpc(name, body = {}, opts = {}) {
  const res = await fetch(`${SUPABASE.url}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: SUPABASE.anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body), ...opts });
  if (!res.ok) { const e = new Error(`${name} failed: HTTP ${res.status}`); e.status = res.status; throw e; }
  const text = await res.text(); return text ? JSON.parse(text) : null;
}
/* 서버 준비 전(또는 내 컴퓨터 미리보기)에는 같은 일을 이 브라우저 안에서만 해요 */
const BOX = 'seola-island-world';
const kst = (n) => new Date(Date.now() + 9 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const overlap = (a, b) => (a.l === b.l || a.l === 2 || b.l === 2) && Math.abs(a.x - b.x) < (a.w + b.w) / 2 - .05 && Math.abs(a.z - b.z) < (a.d + b.d) / 2 - .05;
const device = {
  read() { const zero = { bridge: 0, next: 1, things: [], museum: [], posts: [] }; try { const w = JSON.parse(localStorage.getItem(BOX)); return w && Array.isArray(w.things) ? { ...zero, ...w } : zero; } catch { return zero; } },
  write(w) { localStorage.setItem(BOX, JSON.stringify(w)); },
  island_world() { return { ...this.read(), full: true, now: Date.now() / 1000 }; },
  /* 서버의 island_edit와 같은 규칙이에요 */
  island_edit(b) {
    const w = this.read(), at = Math.floor(Date.now() / 1000), big = (k) => k === 'house' || k === 'site' || k === 'bridge', clash = (t, id) => w.things.some((q) => q.id !== id && !(q.k === 'tree' && big(t.k || t.kind)) && !apart(q.k, t.k || t.kind) && overlap(q, t));
    const uproot = (t) => { if (big(t.k || t.kind)) w.things = w.things.filter((q) => q.k !== 'tree' || !overlap(q, t)); };
    const out = b.p_ops.map((op) => {
      const t = w.things.find((q) => q.id === op.id), own = t && t.o === me.id;
      if (op.op === 'add') {
        if (clash(op, 0) || w.things.some((q) => (op.kind === 'house' && q.k === 'house' && q.o === me.id) || (op.kind === 'site' && q.k === 'site' && q.data.f === op.data.f) || (op.ref && q.ref === op.ref))) return 'taken';
        const spans = w.things.filter((q) => q.k === 'bridge'); if (op.kind === 'bridge' && spans.length >= SPANS.max) return 'full'; if (op.kind === 'bridge' && spans.filter((q) => q.data.paid < BRIDGES[q.data.f].cost).length >= SPANS.works) return 'busy';
        const data = op.kind === 'bridge' ? { f: op.data.f, paid: 0, by: [] } : op.kind === 'site' ? { f: op.data.f, paid: 0 } : op.kind === 'tree' && !op.ref ? { k: op.data.k, at } : op.kind === 'field' ? {} : op.data;
        uproot(op); w.things.push({ id: w.next++, k: op.kind, ref: op.ref, o: me.id, n: b.p_name, v: b.p_who, x: op.x, z: op.z, r: op.r, w: op.w, d: op.d, l: op.l, data }); return 'ok';
      }
      if (!t) return 'no';
      if (op.op === 'move' && (own || t.ref || t.k === 'tree') && !(t.k === 'bridge' && t.data.paid >= BRIDGES[t.data.f].cost)) { const n = { ...t, x: op.x, z: op.z, r: op.r, w: op.w, d: op.d }; if (clash(n, t.id)) return 'taken'; Object.assign(t, n, t.ref ? { o: me.id, n: b.p_name, v: b.p_who } : {}); uproot(t); return 'ok'; }
      if (op.op === 'set' && own && t.k === 'house') { t.data = op.data; t.n = b.p_name; t.v = b.p_who; return 'ok'; }
      if (op.op === 'del' && own && !t.ref && t.k !== 'house' && !(['site', 'bridge'].includes(t.k) && t.data.paid)) { w.things = w.things.filter((q) => q !== t); return 'ok'; }
      if (op.op === 'sow' && own && t.k === 'field' && !t.data.c) { t.data = { c: op.c, at, g: Math.floor(Math.random() * 100) }; return 'ok'; }
      if (op.op === 'steal' && !own && t.k === 'field' && t.data.c && cropOf(tidyThing(t).data).steal) { t.data.s = [...(t.data.s || []), b.p_name]; return 'ok'; }
      if (op.op === 'water' && t.k === 'field' && t.data.c && !t.data.w && !cropOf(tidyThing(t).data).ripe) { t.data.w = at; t.data.b = own ? '' : b.p_name; return 'ok'; }
      if (op.op === 'reap' && own && t.k === 'field' && t.data.c && cropOf(tidyThing(t).data).ripe) { t.data = {}; return 'ok'; }
      return 'no';
    });
    this.write(w); return out;
  },
  island_donate(b) { const w = this.read(); if (w.museum.some((m) => m.i === b.p_item)) return 'taken'; w.museum.push({ i: b.p_item, n: b.p_name, v: b.p_who, at: Date.now() / 1000 }); this.write(w); return 'ok'; },
  island_sprinkle(b) { const w = this.read(), m = w.museum.find((q) => q.i === b.p_item), t = Date.now() / 1000; if (!m) return 'no'; if (m.w && t - m.w < SPRINKLE) return 'wait'; m.w = t; m.at -= SPRINKLE; this.write(w); return 'ok'; },
  island_post(b) { const w = this.read(); w.posts = [{ id: Date.now(), owner: me.id, who: b.p_who, name: b.p_name, body: b.p_body, color: b.p_color, at: new Date().toISOString() }, ...w.posts].slice(0, 60); this.write(w); return 'ok'; },
  island_unpost(b) { const w = this.read(); w.posts = w.posts.filter((p) => p.id !== b.p_id || p.owner !== me.id); this.write(w); return 'ok'; },
  /* scores: 사람마다 하루에 한 줄 { o, w, n, d: 날짜, s: 점수, t: 때 } */
  island_score(b) { const w = this.read(), d = kst(0), l = (w.scores = w.scores || []), r = l.find((q) => q.o === me.id && q.d === d); if (!r) l.push({ o: me.id, w: b.p_who, n: b.p_name, d, s: b.p_score, t: Date.now() }); else { r.w = b.p_who; r.n = b.p_name; if (b.p_score > r.s) { r.s = b.p_score; r.t = Date.now(); } } this.write(w); return 'ok'; },
  island_ranks() {
    const all = this.read().scores || [], order = (l) => l.slice().sort((a, b) => b.s - a.s || a.t - b.t), top = new Map(); order(all).forEach((r) => { if (!top.has(r.o)) top.set(r.o, r); });
    const prizes = []; for (let i = 1; i <= 7; i++) { const d = kst(-i), r = order(all.filter((q) => q.d === d)).findIndex((q) => q.o === me.id) + 1; if (r && r < 4) prizes.push({ d, r }); }
    return { today: order(all.filter((q) => q.d === kst(0))).slice(0, 10), best: [...top.values()].slice(0, 10), prizes };
  },
  /* contests: 사람마다 대회 날에 한 줄 { o, w, n, d, s: mm, i: 가장 큰 것, t } */
  island_contest(b) { const d = kday(), dow = dowOf(d); if (b.p_day !== d || dow !== 6 && dow !== 0) return 'closed'; const w = this.read(), l = (w.contests = w.contests || []), r = l.find((q) => q.o === me.id && q.d === d); if (!r) l.push({ o: me.id, w: b.p_who, n: b.p_name, d, s: b.p_score, i: b.p_item, t: Date.now() }); else { r.w = b.p_who; r.n = b.p_name; if (b.p_score > r.s) Object.assign(r, { s: b.p_score, i: b.p_item, t: Date.now() }); } this.write(w); return 'ok'; },
  island_contest_ranks() {
    const all = this.read().contests || [], of = (d) => all.filter((q) => q.d === d).sort((a, b) => b.s - a.s || a.t - b.t).map((q) => ({ ...q, o: q.o.slice(0, 16) })), last = [], prizes = [];
    for (let i = 1; i <= 21; i++) { const d = kday(i), l = of(d), dow = dowOf(d); if (i <= 7 && (dow === 6 || dow === 0)) last.push({ d, rows: l.slice(0, 10) }); const r = l.findIndex((q) => q.o === me.id) + 1; if (r && r < 4) prizes.push({ d, r }); }
    return { today: of(kday()).slice(0, 10), last, prizes };
  },
  island_champions() {
    const w = this.read(), top = (l) => { const o = {}; (l || []).filter((q) => q.d < kday()).forEach((q) => { const p = o[q.d]; if (!p || q.s > p.s || q.s === p.s && q.t < p.t) o[q.d] = q; }); return Object.values(o).sort((a, b) => (a.d < b.d ? 1 : -1)); }; return { contests: top(w.contests), mill: top(w.scores) };
  },
  island_give(b) { const w = this.read(); let n; if (!b.p_id) n = w.bridge = Math.min(BRIDGE_COST, w.bridge + b.p_n); else { const t = w.things.find((q) => q.id === b.p_id && q.k === 'site'); if (!t) return null; n = t.data.paid = Math.min(TOWN[t.data.f].cost, t.data.paid + b.p_n); } this.write(w); return n; },
  island_fund(b) {
    const w = this.read(), t = w.things.find((q) => q.id === b.p_id && q.k === 'bridge'); if (!t) return null;
    const took = Math.max(0, Math.min(b.p_n, BRIDGES[t.data.f].cost - t.data.paid)), m = t.data.by.find((q) => q.o === me.id);
    if (took) { t.data.paid += took; if (m) Object.assign(m, { s: m.s + took, n: b.p_name, v: b.p_who }); else t.data.by.push({ o: me.id, n: b.p_name, v: b.p_who, s: took }); } this.write(w); return { paid: t.data.paid, took };
  }
};
/* mode: 'shared' 모두 함께 · 'device' 이 기기에서만 · 'offline' 연결이 끊김 */
export const world = { mode: local ? 'device' : 'offline', bridge: 0, rev: 0, skew: 0, things: new Map(), museum: {}, sold: {}, posts: [] };
/* 밭과 나무가 자란 시간은 서버 시계로 재요 */
export const serverNow = () => Date.now() / 1000 + world.skew;
/* 밭이 얼마나 자랐는지. 물을 주면 남은 시간이 절반이 돼요. 서버의 island_crop(design/supabase-farm.sql)과 같은 규칙이에요
   g: 심을 때 서버가 뽑은 운(0~99) · s: 서리해 간 친구들. 풍작인지는 다 익어야 알려줘요 */
export function cropOf(d) {
  if (!d.c) return null;
  const end = d.at + CROPS[d.c].sec, ready = d.w ? d.w + Math.max(0, end - d.w) / 2 : end, t = serverNow(), left = Math.max(0, ready - t);
  const ripe = left <= 0, rich = ripe && d.g < FARM.luck[d.w ? (d.b ? 2 : 1) : 0], gone = (d.s || []).length;
  return { left, ripe, rich, gone, n: (rich ? FARM.rich : FARM.n) - gone, steal: ripe ? Math.max(0, FARM.steal[rich ? 1 : 0] - gone) : 0, stage: ripe ? 2 : (t - d.at) / (ready - d.at) > .45 ? 1 : 0 };
}
let onWorld = () => {}, loading = null, again = false;
export const watchWorld = (fn) => { onWorld = fn; };
const ask = async (name, body) => (world.mode === 'device' ? device[name](body || {}) : rpc(name, body));
export function loadWorld() {
  if (loading) { again = true; return loading; }
  loading = (async () => {
    await null;
    try {
      let w;
      if (local) w = device.island_world();
      else { try { w = await rpc('island_world', { p_rev: world.mode === 'shared' ? world.rev : 0 }); world.mode = 'shared'; } catch (e) { if (e.status !== 404) throw e; world.mode = 'device'; w = device.island_world(); } }
      takeWorld(w); onWorld();
    } catch (e) { console.warn('island world', e); if (world.mode !== 'shared') world.mode = 'offline'; }
    loading = null;
    if (again) { again = false; await loadWorld(); }
  })();
  return loading;
}
const all = () => [...world.things.values()];
export const houses = () => all().filter((t) => t.k === 'house');
export const houseOf = (o) => all().find((t) => t.k === 'house' && t.o === o);
export const myHouse = () => houseOf(me.id);
export const siteOf = (f) => all().find((t) => t.k === 'site' && t.data.f === f);
export const isOpen = (f) => { const s = siteOf(f); return !!s && s.data.paid >= TOWN[f].cost; };
/* 다리 놓기 사업. 서버에 아직 없으면(design/supabase-bridge.sql) spansOn이 false라서 메뉴에 '준비 중'으로 나와요 */
export const bridges = () => all().filter((t) => t.k === 'bridge');
export const spanDone = (t) => t.data.paid >= BRIDGES[t.data.f].cost;
let spansOn = false;
export async function spansReady() {
  if (spansOn || world.mode === 'device') return (spansOn = true); if (world.mode !== 'shared') return false;
  try { await rpc('island_fund', { p_key: save.key, p_who: save.who || 'seola', p_name: save.who ? myName() : '종이섬', p_id: 0, p_n: 0 }); spansOn = true; } catch (e) { if (e.status !== 404) console.warn(e); } return spansOn;
}
export const canSpan = () => spansOn && bridgeBuilt() && bridges().length < SPANS.max && bridges().filter((t) => !spanDone(t)).length < SPANS.works;
export const bridgeBuilt = () => world.bridge >= BRIDGE_COST;
/* 바꾼 다음에는 다른 친구들 화면도 새로 고치게 알려요 */
async function change(name, body) {
  if (world.mode === 'offline') await loadWorld();
  if (world.mode === 'offline') return 'offline';
  let r; try { r = await ask(name, body); } catch (e) { console.warn(e); return 'offline'; }
  await loadWorld(); live.send('world'); return r;
}
/* ---------- 섬 고치기: 내 화면에는 바로 보여주고, 모아서 한꺼번에 보내요. 안 되면 되돌려요 ---------- */
const queue = []; let sending = false, temps = 0;
export function edit(op) {
  if (world.mode === 'offline') { loadWorld(); return Promise.resolve('offline'); }
  const t = world.things.get(op.id), job = { op, key: op.id, before: t ? { ...t } : null };
  if (op.op !== 'add' && (!t || t.temp)) return Promise.resolve('wait');
  if (op.op === 'add') { job.key = `t${++temps}`; world.things.set(job.key, { id: job.key, temp: true, k: op.kind, ref: op.ref || null, o: me.id, n: myName(), v: save.who, x: op.x, z: op.z, r: op.r, data: { ...op.data, ...(op.kind === 'tree' && !op.ref ? { at: serverNow() } : {}) } }); }
  if (op.op === 'move') Object.assign(t, { x: op.x, z: op.z, r: op.r });
  if (op.op === 'del') world.things.delete(op.id);
  if (op.op === 'set') t.data = tidyHome(op.data);
  if (op.op === 'sow') t.data = { c: op.c, at: serverNow(), w: null, b: '', g: 100, s: [] }; if (op.op === 'steal') t.data = { ...t.data, s: [...t.data.s, myName()] }; if (op.op === 'water') t.data = { ...t.data, w: serverNow(), b: t.o === me.id ? '' : myName() }; if (op.op === 'reap') t.data = {};
  onWorld(); queue.push(job); const done = new Promise((r) => { job.done = r; });
  if (!sending) { sending = true; setTimeout(send, 120); }
  return done;
}
async function send() {
  const jobs = queue.splice(0, 40); let r = null;
  try { r = await ask('island_edit', { p_key: save.key, p_who: save.who, p_name: myName(), p_ops: jobs.map((j) => j.op) }); } catch (e) { console.warn(e); }
  jobs.forEach((j, i) => { j.res = Array.isArray(r) ? r[i] : 'offline'; if (j.res !== 'ok' && j.before) world.things.set(j.key, j.before); });
  await loadWorld(); let left = false; jobs.forEach((j) => { if (j.op.op === 'add') { world.things.delete(j.key); left = true; } }); if (left || jobs.some((j) => j.res !== 'ok')) onWorld();
  live.send('world'); jobs.forEach((j) => j.done(j.res));
  if (queue.length) send(); else sending = false;
}
const spotOf = (kind, data, x, z, r) => { const [w, d, l] = footOf(kind, data, r); return { x, z, r, w, d, l }; };
export const addThing = (kind, data, x, z, r = 0, ref) => edit({ op: 'add', kind, data, ...(ref ? { ref } : {}), ...spotOf(kind, data, x, z, r) });
export const moveThing = (t, x, z, r = 0) => edit({ op: 'move', id: t.id, ...spotOf(t.k, t.data, x, z, r) });
export const setHome = (data) => { const h = myHouse(); return h ? edit({ op: 'set', id: h.id, data: packHome(data) }) : Promise.resolve('no'); };
export const donate = (id) => change('island_donate', { p_key: save.key, p_who: save.who, p_name: myName(), p_item: id });
/* 식물원: 심은 때(at, 물을 준 만큼 앞당겨져요)와 마지막으로 물 준 때(w)로 얼마나 자랐는지 재요. 서버가 아직 시간을 안 알려 주면 다 자란 모습 */
export function growth(id) {
  const m = world.museum[id], all = GROW[ITEMS[id].kind]; if (!m || !m.at || !all) return { stage: 2, left: 0, dry: false, wet: 0 };
  const t = serverNow(), q = (t - m.at) / all, wet = m.w ? Math.max(0, m.w + SPRINKLE - t) : 0; return { stage: q >= 1 ? 2 : q >= .4 ? 1 : 0, left: Math.max(0, m.at + all - t), dry: !wet, wet };
}
export const sprinkle = (id) => change('island_sprinkle', { p_key: save.key, p_item: id });
export const giveSite = (t, n) => change('island_give', { p_id: t.id, p_n: n });
/* 다리에 솔방울 보태기. 서버가 실제로 받은 만큼(took)을 돌려줘요 */
export const fundBridge = (t, n) => change('island_fund', { p_key: save.key, p_who: save.who, p_name: myName(), p_id: t.id, p_n: n });
export const writePost = (body, color) => change('island_post', { p_key: save.key, p_who: save.who, p_name: myName(), p_body: body, p_color: color });
export const removePost = (id) => change('island_unpost', { p_key: save.key, p_id: id });
/* 풍차 방앗간 대회 순위. 서버에 아직 없으면 'none' */
export async function sendScore(score) { if (world.mode === 'offline') await loadWorld(); if (world.mode === 'offline') return 'offline'; try { return await ask('island_score', { p_key: save.key, p_who: save.who, p_name: myName(), p_score: score }); } catch (e) { if (e.status === 404) return 'none'; console.warn(e); return 'offline'; } }
export async function readRanks() {
  if (world.mode === 'offline') return null;
  try {
    const w = await ask('island_ranks', { p_key: save.key }), list = (v) => (Array.isArray(v) ? v : []).filter((r) => r && typeof r === 'object').slice(0, 10), rows = (v) => list(v).map((r) => ({ o: line(r.o, 16), w: who(r.w), n: line(r.n, TEXT.name) || '친구', s: int(r.s, 0, 9999) }));
    return { today: rows(w && w.today), best: rows(w && w.best), prizes: list(w && w.prizes).filter((p) => /^\d{4}-\d\d-\d\d$/.test(p.d) && int(p.r, 1, 3, 0)).map((p) => ({ d: p.d, r: p.r })) };
  } catch (e) { if (e.status !== 404) console.warn(e); return null; }
}
/* 주말 대회 기록과 순위. 서버에 아직 없으면 'none' (design/supabase-contest.sql) */
export async function sendContest(day, score, item) { if (world.mode === 'offline') await loadWorld(); if (world.mode === 'offline') return 'offline'; try { return await ask('island_contest', { p_key: save.key, p_who: save.who, p_name: myName(), p_day: day, p_score: score, p_item: item }); } catch (e) { if (e.status === 404) return 'none'; console.warn(e); return 'offline'; } }
export async function readContest() {
  if (world.mode === 'offline') return 'offline'; const day = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d);
  try {
    const w = await ask('island_contest_ranks', { p_key: save.key }), list = (v, n) => (Array.isArray(v) ? v : []).filter((r) => r && typeof r === 'object').slice(0, n), rows = (v) => list(v, 10).map((r) => ({ o: line(r.o, 16), w: who(r.w), n: line(r.n, TEXT.name) || '친구', s: int(r.s, 0, 99999), i: typeof r.i === 'string' && Object.hasOwn(ITEMS, r.i) ? r.i : null }));
    return { today: rows(w && w.today), last: list(w && w.last, 2).filter((q) => day(q.d)).map((q) => ({ d: q.d, rows: rows(q.rows) })), prizes: list(w && w.prizes, 9).filter((p) => day(p.d) && int(p.r, 1, 3, 0)).map((p) => ({ d: p.d, r: p.r })) };
  } catch (e) { if (e.status === 404) return 'none'; console.warn(e); return 'offline'; }
}
/* 지금까지 끝난 대회의 1등 모두 (트로피 진열장과 역대 우승자). 서버에 아직 없으면 'none' (design/supabase-trophy.sql) */
export async function readChampions() {
  if (world.mode === 'offline') return 'offline';
  try {
    const w = await ask('island_champions'), list = (v, max) => (Array.isArray(v) ? v : []).filter((r) => r && typeof r === 'object' && typeof r.d === 'string' && /^\d{4}-\d\d-\d\d$/.test(r.d)).slice(0, 400).map((r) => ({ d: r.d, w: who(r.w), n: line(r.n, TEXT.name) || '친구', s: int(r.s, 0, max), i: r.i }));
    return { contests: list(w && w.contests, 99999).filter((r) => typeof r.i === 'string' && Object.hasOwn(ITEMS, r.i)), mill: list(w && w.mill, 9999) };
  } catch (e) { if (e.status === 404) return 'none'; console.warn(e); return 'offline'; }
}
/* 주고받은 말. 서버에 대화 저장소(design/supabase-talk-mill.sql)가 아직 없으면 null */
let talkOff = false;
export async function readTalk() {
  if (talkOff || world.mode !== 'shared') return null;
  try { const w = await rpc('island_talk'); return (Array.isArray(w) ? w : []).filter((r) => r && typeof r === 'object' && line(r.v, TEXT.chat)).map((r) => ({ k: line(r.k, 12), o: line(r.o, 16), w: who(r.w), n: line(r.n, TEXT.name) || '친구', v: line(r.v, TEXT.chat), t: (num(r.t, 1e11) || 0) * 1000 })); }
  catch (e) { if (e.status === 404) talkOff = true; else console.warn(e); return null; }
}
export async function writeTalk(text, k) { if (talkOff || world.mode !== 'shared') return; try { await rpc('island_say', { p_key: save.key, p_who: save.who, p_name: myName(), p_body: text, p_mark: k }); } catch (e) { if (e.status === 404) talkOff = true; else console.warn(e); } }
export const giveBridge = (n) => change('island_give', { p_id: 0, p_n: n });

/* ---------- 실시간 채널: 접속한 사람끼리만 주고받고, 어디에도 남지 않아요 ---------- */
export const live = { on: false, send() {}, listen() {} };
export function connect() {
  let hear = () => {};
  live.listen = (fn) => { hear = fn; };
  const got = (m) => { if (m && typeof m === 'object' && typeof m.id === 'string' && m.id.length <= 12 && m.id !== me.tab && (!m.to || m.to === me.tab)) hear(m); };
  if (local) {
    const c = new BroadcastChannel('seola-island'); c.onmessage = (e) => got(e.data); live.on = true;
    live.send = (t, data) => c.postMessage({ ...data, t, id: me.tab }); return;
  }
  const topic = `realtime:seola-island${['localhost', '127.0.0.1'].includes(location.hostname) ? '-test' : ''}`;
  let ws = null, ref = 1, retry = 0, beat = 0, asleep = false, heard = 0;
  const push = (event, payload, t = topic) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: t, event, payload, ref: String(++ref), join_ref: '1' })); };
  function open() {
    clearTimeout(retry); if (asleep || (ws && ws.readyState < 2)) return;
    const s = ws = new WebSocket(`${SUPABASE.url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(SUPABASE.anonKey)}&vsn=1.0.0`);
    s.onopen = () => { heard = Date.now(); s.send(JSON.stringify({ topic, event: 'phx_join', payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }, ref: '1', join_ref: '1' })); };
    s.onmessage = (e) => {
      heard = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.topic === topic && m.event === 'phx_reply' && m.ref === '1') { live.on = m.payload.status === 'ok'; if (live.on) { wait = 1500; hear({ t: 'joined' }); } else s.close(); }
      else if (m.topic === topic && m.event === 'broadcast' && m.payload.event === 'm') got(m.payload.payload);
      else if (m.topic === topic && (m.event === 'phx_error' || m.event === 'phx_close')) s.close();
    };
    s.onclose = () => { if (ws !== s) return; ws = null; if (live.on) { live.on = false; hear({ t: 'lost' }); } if (!asleep) { retry = setTimeout(open, wait); wait = Math.min(30000, wait * 1.8); } };
    s.onerror = () => {};
  }
  let wait = 1500;
  clearInterval(beat); beat = setInterval(() => { if (!ws) return; if (Date.now() - heard > 65000) { ws.close(); return; } push('heartbeat', {}, 'phoenix'); }, 25000);
  live.send = (t, data) => { if (live.on) push('broadcast', { type: 'broadcast', event: 'm', payload: { ...data, t, id: me.tab } }); };
  /* 화면을 끄면 조용히 나갔다가, 돌아오면 다시 들어와요 */
  document.addEventListener('visibilitychange', () => { asleep = document.hidden; if (asleep) { clearTimeout(retry); setTimeout(() => { if (asleep && ws) ws.close(); }, 300); } else { wait = 1500; open(); } });
  addEventListener('online', open);
  open();
}
