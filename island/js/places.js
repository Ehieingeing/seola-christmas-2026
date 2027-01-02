/* 꾸미기에서 놓는 곳마다 다른 일: 섬 위(townPlace)와 우리 집 안(homePlace). 값 치르기와 되돌려 받기도 여기서 해요 */
import { ITEMS, TOWN, HALLS, BRIDGES, HOME, planOf, withPlan, costOf, footOf, nextTurn } from './data.js';
import { save, addItem as addItem_, spend as spend_, countOf, touch } from './save.js';
import { designOf, redo, loanable, wanted } from './guests.js';
import { me, world, myHouse, siteOf, isOpen, bridges, spanDone, canSpan, addThing, moveThing, edit, setHome } from './net.js';
import { stars } from './town.js';
import { riverX } from './land.js';
import { row } from './dye.js';
import { tiny, surface, settle, perched, carry, load, reach, overAt, sideOf } from './perch.js';

const FAIL = { taken: '방금 다른 친구가 먼저 자리를 잡았어요!', limit: '한 사람이 놓을 수 있는 만큼 다 놓았어요', wait: '아직 놓는 중이에요. 잠깐만요!', offline: '지금은 연결이 안 돼요. 잠시 뒤에 다시 해 주세요', no: '지금은 할 수 없어요', full: '섬에 놓을 수 있는 다리를 다 놓았어요', busy: '지금 공사 중인 다리부터 완성해 주세요' };
export const failText = (r) => FAIL[r] || FAIL.offline;
/* 되돌리기 기록. run은 거꾸로 한 결과('ok' 또는 안 되는 까닭)를 돌려주고, undo는 알려 줄 말을 돌려줘요 */
const LATE = { taken: '그 자리에 다른 것이 생겨서 되돌릴 수 없어요', gone: '그사이 달라져서 되돌릴 수 없어요', crop: '작물이 자라고 있어서 되돌리지 않았어요' };
function history(onBad) {
  const list = []; let busy = false;
  return {
    get n() { return list.length; }, clear() { list.length = 0; }, add(said, run) { list.push({ said, run }); if (list.length > 40) list.shift(); },
    async undo() { if (busy || !list.length) return ''; busy = true; const h = list.pop(); let r = 'gone'; try { r = await h.run(); } catch (e) { console.warn(e); } busy = false; if (r === 'ok') return h.said; onBad(); return LATE[r] || failText(r); }
  };
}
export const newHome = () => ({ lv: 0, roof: Math.floor(Math.random() * 6), wall: 0, door: 0, paper: 0, floor: 0, curtain: 0, light: 0, items: [], up: { paper: 0, floor: 0, curtain: 0, light: 0, items: [] } });
/* 시설은 섬 별이 늘수록 하나씩 더 열 수 있어요 */
export const canFound = (f) => stars().stars >= (TOWN[f].stars || 1);

/* 정해진 자리에 놓는 사업(겨울 섬 다리): 자리를 고르지 않고 바로 시작해요. 'ok' 또는 안 되는 까닭 */
export async function foundFixed(f) { const p = TOWN[f].fixed, r = siteOf(f) ? 'taken' : await addThing('site', { f, paid: 0 }, p.x, p.z, 0); return r === 'ok' ? 'ok' : r === 'no' ? '아직 섬에 다리를 놓을 준비가 안 됐어요. 조금만 기다려 주세요!' : failText(r); }

export function createPlaces({ scene, town, tip, coins, audio, goalStep, onHouse, onSite, onSpan, onWork, getRoom, sure }) {
  const addItem = addItem_, spend = spend_, pay = (t, sign) => { if (t.cost) coins(sign * t.cost); if (t.item) { if (sign < 0) spend(t.item); else addItem(t.item); } }, pay_ = pay;
  /* 공동 건물과 다리는 마을사무소에서 상담한 것만 새로 지어요 (ask에 적어 둔 것). 내가 잡은 자리를 옮기는 건 꾸미기에서도 돼요 */
  let asked = ''; const past = history(() => audio.nibble());
  /* 제자리에서 돌리기: 다음 각도부터 놓을 수 있는 쪽을 찾아요. 돌린 뒤의 모습을 돌려줘요 */
  const spin = (place, again) => async (h) => { const t = place.grab(h); for (let i = 0, r = h.r || 0; i < 7; i++) { r = nextTurn(r); if (place.test(t.kind, t.data, h.x, h.z, r, h).ok) return await place.put(t, h.x, h.z, r) ? again(h, r) : null; } audio.nibble(); tip('자리가 좁아서 돌릴 수 없어요. 조금 옮긴 다음 돌려 주세요'); return null; };
  const townPlace = {
    sure, past, turns: (h) => !h.spot && (!!h.fix || ['fence', 'decor'].includes(h.k)), keeps: (h) => !!h.spot || ['decor', 'flower'].includes(h.k), spin: (h) => spin(townPlace, (q) => (q.fix ? q : world.things.get(q.id)))(h),
    ask(v) { asked = v || ''; }, homeHint: '공동 건물과 다리는 마을사무소 다람에게 상담하고 지어요.',
    inside: false, scene, limit: [38, 25], tabs: ['move', 'tree', 'farm', 'path', 'fence', 'decor', 'home'], test: town.test, snap: (kind, x, z) => (kind === 'bridge' ? [Math.round(riverX(z) * 100) / 100, z] : [x, z]), hold: (h) => town.hold(h), duck: (list) => town.duck(list), veil: (p, eye) => town.veil(p, eye),
    at(x, z) { const a = town.at(x, z); return a ? a.tree || a.t : null; },
    /* 눈에 보이는 키. 윗부분을 눌러도 고를 수 있게 (납작한 것은 0) */
    tall: (h) => (h.spot ? 2.9 * h.s : h.fix ? { rock: 1.1, lamp: 3.2, bench: 1.1, parasol: 2.5, castle: 1.1 }[h.fix] : { house: h.k === 'house' ? [2, 2.9, 4.4][h.data.lv] : 0, site: 2.6, decor: .9, fence: .7 }[h.k] || 0),
    /* h.spot 은 나무, h.fix 는 처음부터 있던 물건(바위, 긴 의자, 가로등...), 나머지는 친구들이 놓은 것.
       나무와 처음부터 있던 물건은 누구나 옮겨요. 친구가 놓은 것이면 먼저 물어봐요 (sure.js) */
    canMove: (h) => (h.fix ? !h.still && !(h.thing && h.thing.temp) : h.spot ? !(h.thing && h.thing.temp) : h.o === me.id && !h.temp && !(h.k === 'bridge' && spanDone(h))),
    canErase: (h) => (h.fix ? false : h.spot ? !h.base && h.own && !h.thing.temp : h.o === me.id && !h.temp && h.k !== 'house' && !(['site', 'bridge'].includes(h.k) && h.data.paid)),
    whyNot(h) { if (h.fix) return h.still ? '크리스마스 전구가 걸려 있어서 지금은 옮길 수 없어요' : h.thing && h.thing.temp ? FAIL.wait : '처음부터 있던 물건은 치울 수 없고 옮길 수만 있어요'; const o = h.spot ? h.thing && h.thing.o : h.o, n = h.spot ? h.thing && h.thing.n : h.n; if (o && o !== me.id && !(h.spot && h.base)) return h.spot ? `${n}님이 심은 나무라 주인만 치울 수 있어요. 옮기는 건 괜찮아요` : `${n}님이 놓은 거라 주인만 바꿀 수 있어요`; if ((h.spot ? h.thing : h).temp) return FAIL.wait; if (h.spot) return '처음부터 있던 나무는 치울 수 없고 옮길 수만 있어요'; if (h.k === 'bridge') return spanDone(h) ? '다 놓은 다리는 옮기거나 치울 수 없어요' : '솔방울이 모인 다리는 치울 수 없어요'; if (h.k === 'house') return '집은 치울 수 없고 옮길 수만 있어요'; if (h.k === 'site') return '솔방울이 모인 시설은 치울 수 없어요'; return FAIL.no; },
    grab: (h) => (h.fix ? { kind: 'decor', data: { i: h.id }, from: h, start: { x: h.x, z: h.z }, r: h.r } : h.spot ? { kind: 'tree', data: { k: h.kind, small: h.stage === 0 }, from: h, start: { x: h.x, z: h.z } } : { kind: h.k, data: h.data, from: h, start: { x: h.x, z: h.z }, r: h.k === 'bridge' ? 0 : h.r }),
    houseTools() {
      const mine = myHouse(), out = []; if (save.kit || !mine) out.push({ kind: 'house', data: mine ? mine.data : { ...newHome(), roof: 3 }, from: mine || null, icon: 'tent', name: mine ? '우리 집 옮기기' : '텐트 치기', start: mine ? { x: mine.x, z: mine.z } : null });
      HALLS.forEach((f) => { const s = siteOf(f); if (save.kit && !s && canFound(f) && asked === `site:${f}`) out.push({ kind: 'site', data: { f, paid: 0 }, icon: f, name: `${TOWN[f].name} 자리` }); else if (s && s.o === me.id) out.push({ kind: 'site', data: s.data, from: s, icon: f, name: `${TOWN[f].name} 옮기기`, start: { x: s.x, z: s.z } }); });
      if (save.kit && canSpan()) Object.entries(BRIDGES).filter(([f]) => asked === `bridge:${f}`).forEach(([f, b]) => out.push({ kind: 'bridge', data: { f, paid: 0, by: [] }, icon: `br${f}`, name: `${b.name} 자리` }));
      bridges().filter((t) => t.o === me.id && !t.temp && !spanDone(t)).forEach((t) => out.push({ kind: 'bridge', data: t.data, from: t, icon: `br${t.data.f}`, name: '다리 자리 옮기기', start: { x: t.x, z: t.z } })); return out;
    },
    async put(t, x, z, r) {
      const h = t.from, pulled = ['house', 'site', 'bridge'].includes(t.kind) ? town.test(t.kind, t.data, x, z, r, h).trees : [];
      if (t.kind === 'bridge') r = 1;      /* 자리를 좁게 차지하는 다리라는 표시 (data.js의 footOf) */
      /* 뽑힌 나무 가운데 심은 나무는 묘목으로 돌려받아요. 다리에 깔린 나무는 내가 심은 것만 뽑고, 나머지는 잠깐 비켜나 있어요 */
      const uproot = () => { if (t.kind === 'bridge') { pulled.filter((q) => townPlace.canErase(q)).forEach((q) => townPlace.erase(q)); return; } pulled.filter((q) => !q.base).forEach((q) => addItem(`t-${q.kind}`)); };
      if (h) {
        /* 처음 옮길 때는 새로 적고, 다음부터는 그 기록을 고쳐요 */
        const own = h.spot || h.fix, thing = own ? h.thing && world.things.get(h.thing.id) : world.things.get(h.id), was = { x: h.x, z: h.z, r: h.r || 0 }; if (!thing && !h.base && !h.fix) { tip(own ? '그사이 나무가 없어졌어요' : failText('no')); audio.nibble(); return false; }
        const res = await (thing ? moveThing(thing, x, z, r) : h.fix ? addThing('decor', { i: h.id }, x, z, r, h.id) : addThing('tree', { k: h.kind }, x, z, 0, h.id));
        if (res !== 'ok') { tip(failText(res)); audio.nibble(); return false; } audio.pick();
        if (!['house', 'site', 'bridge'].includes(t.kind)) past.add('있던 자리로 되돌렸어요', () => { const q = own ? [...world.things.values()].find((v) => (thing ? v.id === thing.id : v.ref === h.id)) : world.things.get(h.id); return q ? moveThing(q, was.x, was.z, was.r) : 'gone'; }); if (h.spot) goalStep('move'); uproot(); if (t.kind === 'house') onHouse(false); return true;
      }
      pay(t, -1); const data = t.kind === 'tree' ? { k: t.data.k } : t.data, res = await addThing(t.kind, data, x, z, r);
      if (res !== 'ok') { pay(t, 1); tip(res === 'no' && t.kind === 'site' && TOWN[t.data.f].later ? '아직 섬에 지을 준비가 안 됐어요. 조금만 기다려 주세요!' : failText(res)); audio.nibble(); return false; }
      if (!['house', 'site', 'bridge'].includes(t.kind)) past.add(t.item ? '놓은 것을 가방에 도로 넣었어요' : '놓은 것을 치웠어요', async () => {
        const q = [...world.things.values()].filter((v) => v.k === t.kind && !v.ref && v.o === me.id && !v.temp && v.x === x && v.z === z).sort((a, b) => b.id - a.id)[0]; if (!q) return 'gone'; if (q.k === 'field' && q.data.c) return 'crop';
        const r2 = await edit({ op: 'del', id: q.id }); if (r2 === 'ok') pay(t, 1); return r2;
      });
      uproot(); if (t.kind === 'house') onHouse(true); else if (t.kind === 'site') onSite(t.data.f); else if (t.kind === 'bridge') onSpan(t.data.f); else onWork(t.kind); return true;
    },
    erase(h) {
      const thing = h.spot ? h.thing : h, back = h.spot ? `t-${h.kind}` : h.k === 'decor' || h.k === 'flower' ? h.data.i : null; if (back && !addItem(back)) { tip('가방이 꽉 차서 치울 수 없어요'); return Promise.resolve(false); }
      const old = { k: thing.k, data: thing.k === 'tree' ? { k: thing.data.k } : thing.k === 'field' ? {} : { ...thing.data }, x: thing.x, z: thing.z, r: thing.r, crop: thing.k === 'field' && thing.data.c };
      return edit({ op: 'del', id: thing.id }).then((r) => {
        if (r !== 'ok') { if (back) spend(back); tip(failText(r)); return false; }
        past.add(old.k === 'tree' ? '나무를 되돌렸어요. 묘목부터 다시 자라요' : old.crop ? '밭을 되돌렸어요. 작물은 돌아오지 않아요' : '치운 것을 제자리에 되돌렸어요', async () => { if (back && !spend(back)) return 'gone'; const q = await addThing(old.k, old.data, old.x, old.z, old.r); if (q !== 'ok' && back) addItem(back); return q; }); return true;
      });
    }
  };
  /* 집 안: 가구 목록을 통째로 바꿔 저장해요 */
  const handle = (q) => ({ id: q.join(), k: 'decor', data: { i: q[0], ...(q[4] ? { c: q[4] } : {}), ...(q[5] ? { f: q[5] } : {}) }, x: q[1], z: q[2], r: q[3] });
  /* 우리 집과 주민 방이 같이 써요. mine: 지금 꾸밈 · write(바뀐 것): 저장 · lent: 빌려 쓰는 가구라 가방과 솔방울을 건드리지 않아요 (주민 방) */
  function indoor({ past: pastHome, mine, write, lent }) {
  const pay = lent ? () => {} : pay_, addItem = lent ? () => true : addItem_, spend = lent ? () => true : spend_;
  const items = () => (mine() ? mine().items : []), store = (list) => write({ items: list });
  /* 가구 몇 줄을 빼고(out) 몇 줄을 더해요(add). 되돌리기에 써요 */
  const swap = (out, add) => { const gone = out.map((q) => q.join()), list = items(); if (gone.some((o) => !list.some((q) => q.join() === o)) || add.length > out.length && list.length + add.length - out.length > (getRoom() && getRoom().max || HOME.items)) return 'gone'; return store([...list.filter((q) => !gone.includes(q.join())), ...add]); };
  /* 들고 있는 것을 뺀 나머지 · 탁자 위에 올라가 있는 것들 */
  const rest = (t) => (t.from ? items().filter((q) => q.join() !== t.from.id) : items()), ridersOf = (id) => { const list = items(), on = perched(list); return list.filter((q) => on.has(q) && on.get(q).base.join() === id); };
  const rowOf = (h) => row(h.data.i, h.x, h.z, h.r, h.data.c, h.data.f);
  /* 인테리어 바꾸기: 고르면 방에 먼저 입혀 보고, 마음에 들면 한꺼번에 바꿔요. 없는 벽지와 바닥은 그때 사요 */
  const wrapId = (key, i) => { const p = HOME[key][i]; return p.id ? `${key === 'paper' ? 'wp' : 'fl'}-${p.id}` : null; };
  const interior = {
    now: (key) => ({ ...mine(), ...getRoom().look })[key],
    /* 아직 없으면 값, 있거나 공짜면 0 */
    cost(key, i) { const id = wrapId(key, i); return lent || !id || countOf(id) || mine()[key] === i ? 0 : costOf(id); },
    try(key, i) { const r = getRoom(), look = { ...r.look, [key]: i }; Object.keys(look).forEach((k) => { if (mine()[k] === look[k]) delete look[k]; }); r.look = Object.keys(look).length ? look : null; r.refresh(); },
    get changed() { const r = getRoom(); return !!(r && r.look); },
    get total() { const look = getRoom().look || {}; return Object.entries(look).reduce((n, [k, i]) => n + interior.cost(k, i), 0); },
    reset() { const r = getRoom(); if (r && r.look) { r.look = null; r.refresh(); } },
    async apply() {
      const look = { ...getRoom().look }, sum = interior.total, bought = Object.entries(look).filter(([k, i]) => interior.cost(k, i)).map(([k, i]) => wrapId(k, i));
      const res = await write(look); if (res !== 'ok') { tip(failText(res)); return false; }
      if (sum) coins(-sum); bought.forEach((id) => addItem(id)); interior.reset(); return true;
    }
  };
  const roomPlace = {
    past: pastHome, turns: (h) => !ITEMS[h.data.i].wall, keeps: () => !lent, spin: (h) => spin(roomPlace, (q, r) => items().map(handle).find((v) => v.data.i === q.data.i && v.x === q.x && v.z === q.z && v.r === r) || null)(h),
    inside: true, get scene() { return getRoom().scene; }, get limit() { const r = getRoom(); return [r.w / 2, r.d / 2]; }, get tabs() { const p = getRoom() && getRoom().part; return lent ? ['want', 'furn', 'prop', 'hang', 'yard', 'paper', 'floor', 'curtain', 'light', 'move'] : p === 'r' || p === 'g' ? ['floor', 'decor', 'move'] : p === 'b' ? ['paper', 'floor', 'light', 'decor', 'move'] : ['paper', 'floor', 'curtain', 'light', 'decor', 'move']; }, look: interior,
    /* 옥상에는 섬에만 놓는 큰 장식도 놓을 수 있어요 (타는 것만 빼고). 벽에 거는 것은 못 놓아요 */
    allows: (id) => (getRoom().part === 'r' ? !ITEMS[id].wall && !ITEMS[id].ride : !ITEMS[id].out), test: (...a) => getRoom().test(...a), hold(h) { const r = getRoom(); if (r) { r.held = h ? h.id : ''; r.refresh(); } },
    /* 가구도 윗부분을 눌러서 고를 수 있게 (깔개와 벽 장식은 0) */
    tall: (h) => { const i = ITEMS[h.data.i]; return i.wall || i.flat ? 0 : Math.min(i.tall || .95, 2.2); },
    /* 탁자 위와 옆벽 (perch.js). aim: 가리킨 자리 · perch: 탁자 위의 빈자리로 맞추기 · over: 화면에서 눌린 것 · lift: 놓인 높이 */
    aim: (t, ray) => reach(getRoom(), rest(t), t.data.i, ray), perch: (t, x, z) => (tiny(t.data.i) ? settle(rest(t), x, z) : null),
    over(px, py, project) { const q = overAt(getRoom(), items(), px, py, project); return q ? handle(q) : null; }, lift(h) { const q = [...perched(items())].find(([a]) => a.join() === h.id); return q ? q[1].y : 0; },
    /* 지금 있는 층에 놓인 이 가구 (보관 상자 옮기기) */
    find: (i) => items().map(handle).find((h) => h.data.i === i) || null,
    at(x, z) {
      /* 벽을 눌렀으면 벽에 건 것부터 찾아요 */
      const wall = z < .3 - getRoom().d / 2, on = perched(items()), hung = items().map(handle).find((h) => ITEMS[h.data.i].wall && !sideOf(h.r) && Math.abs(h.x - x) < (ITEMS[h.data.i].w || 1) / 2 + .1); if (wall && hung) return hung;
      const l = items().filter((q) => !on.has(q)).map(handle).filter((h) => { const [w, d] = footOf('decor', h.data, h.r); return Math.abs(h.x - x) < w / 2 + .15 && Math.abs(h.z - z) < d / 2 + .25; }); return l.sort((a, b) => (ITEMS[a.data.i].flat || 0) - (ITEMS[b.data.i].flat || 0)).filter((h) => !ITEMS[h.data.i].wall)[0] || null;
    },
    canMove: () => true, canErase: () => true, whyNot: () => FAIL.no, houseTools: () => [],
    grab: (h) => ({ kind: 'decor', data: h.data, from: h, start: { x: h.x, z: h.z }, r: h.r, cargo: surface(h.data.i) ? load(items(), rowOf(h)) : null }),
    async put(t, x, z, r) { const next = row(t.data.i, x, z, r, t.data.c, t.data.f), old = t.from && rowOf(t.from), trip = old && surface(t.data.i) ? carry(items(), old, x, z, r) : [], outs = old ? [old, ...trip.map((q) => q[0])] : [], gone = outs.map((q) => q.join()), adds = [next, ...trip.map((q) => q[1])]; pay(t, -1); const res = await store([...items().filter((q) => !gone.includes(q.join())), ...adds]); if (res !== 'ok') { pay(t, 1); tip(failText(res)); return false; } audio.pick();
      if (t.from) { if (old.join() !== next.join()) pastHome.add('있던 자리로 되돌렸어요', () => swap(adds, outs)); } else pastHome.add(lent ? '놓은 것을 창고로 돌려보냈어요' : '놓은 것을 가방에 도로 넣었어요', async () => { const q = await swap([next], []); if (q === 'ok') pay(t, 1); return q; }); return true; },
    erase(h) { const old = [rowOf(h), ...(surface(h.data.i) ? ridersOf(h.id) : [])], gone = old.map((q) => q.join()); old.forEach((q) => addItem(q[0])); if (old.length > 1) tip('위에 올려 둔 것도 같이 가방에 넣었어요'); else if (ITEMS[h.data.i].cased) tip('트로피는 가방 대신 진열장에 넣어 두었어요'); else if (h.data.i === 'storagebox') tip('보관 상자를 가방에 넣었어요. 안에 든 물건은 그대로 있어요'); else if ((h.data.f || '').includes('.') && !lent) tip('물고기들은 물가로 돌아갔어요. 어항을 다시 놓으면 또 고를 수 있어요'); else if (h.data.c && !lent) tip('가방에 넣으면 칠한 색이 지워져서 원래 색으로 돌아가요'); return store(items().filter((q) => !gone.includes(q.join()))).then((r) => { if (r !== 'ok') { old.forEach((q) => spend(q[0])); tip(failText(r)); return false; } pastHome.add('치운 것을 제자리에 되돌렸어요', async () => { const got = []; for (const q of old) { if (!spend(q[0])) { got.forEach((i) => addItem(i)); return 'gone'; } got.push(q[0]); } const r2 = await swap([], old); if (r2 !== 'ok') got.forEach((i) => addItem(i)); return r2; }); return true; }); }
  };
  return roomPlace;
  }
  /* 지금 있는 층의 꾸밈. 이층집의 2층은 data.up에 따로 적어요 */
  const homePlace = indoor({ past: history(() => audio.nibble()),
    mine: () => { const h = myHouse(), r = getRoom(); return h ? planOf(h.data, r ? r.part : '') : null; },
    write: (o) => { const r = getRoom(); return setHome(withPlan(myHouse().data, r ? r.part : '', o)); } });
  /* 꾸며 주고 있는 주민 방. 탭은 상점처럼 가구, 소품, 벽, 마당으로 나누고, 맨 앞에는 부탁에 맞는 물건을 모아 둬요 */
  const guestId = () => getRoom().guest.id, guestPlace = indoor({ past: history(() => audio.nibble()), lent: true, mine: () => designOf(guestId(), save.who), write: (o) => redo(guestId(), o) });
  const lend = (ids) => ids.map((i) => ({ kind: 'decor', data: { i }, icon: i, name: ITEMS[i].name })), groupOf = (g) => () => lend(Object.keys(ITEMS).filter((i) => loanable(i) && (ITEMS[i].group === g || g === 'prop' && !['furn', 'wall', 'yard'].includes(ITEMS[i].group))));
  Object.assign(guestPlace, { lists: { want: () => lend(wanted(guestId(), designOf(guestId(), save.who))), furn: groupOf('furn'), prop: groupOf('prop'), hang: groupOf('wall'), yard: groupOf('yard') } });
  /* 집 외관 바꾸기: 밖에서 우리 집에 먼저 입혀 보고, 마음에 들면 값을 내고 바꿔요. 가진 디자인과 장식, 첫 무료 이용권은 save.met에 적어요 */
  let face = null; const FACE = { style: 'hs', tile: 'ht', ex: 'hx' }, COLORS = ['roof', 'wall', 'door'];
  const saved = () => myHouse().data, got = (key, i) => !!save.met[`${FACE[key]}${i}`], bit = (n, i) => n >> i & 1;
  const wearFace = (o) => { face = o; if (face) { Object.keys(face).forEach((k) => { if (face[k] === saved()[k]) delete face[k]; }); if (!Object.keys(face).length) face = null; } town.wear(face); };
  const facade = {
    /* 디자인을 처음 바꿀 때 한 번은 공짜예요. 그때 같이 고른 지붕 무늬와 색도 공짜 (바깥 장식은 빼고) */
    get free() { return !save.met.hfree; }, get gift() { return facade.free && !!face && face.style !== undefined; },
    now: (key) => ({ ...saved(), ...face })[key], on: (key, i) => (key === 'ex' ? !!bit(facade.now('ex'), i) : facade.now(key) === i),
    cost(key, i) {
      if (COLORS.includes(key)) return saved()[key] === i ? 0 : HOME.paint; if (got(key, i)) return 0;
      return key === 'ex' ? (bit(saved().ex, i) ? 0 : HOME.ex[i].cost) : saved()[key] === i ? 0 : HOME[key][i].cost;
    },
    /* 견본에 적는 말: 공짜로 바꿀 수 있으면 "첫 1번 무료" */
    tag: (key, i) => (key === 'style' && facade.free && facade.cost(key, i) ? '첫 번은 무료' : ''),
    try(key, i) { const o = { ...face }; if (key === 'ex') o.ex = facade.now('ex') ^ (1 << i); else o[key] = i; if (key === 'style' && !facade.fits('tile', facade.now('tile'), i)) o.tile = 0; wearFace(o); },
    /* 디자인마다 붙일 수 있는 지붕 무늬가 달라요 */
    fits(key, i, style = facade.now('style')) { const t = HOME.style[style].tile; return key !== 'tile' || (Array.isArray(t) ? t.includes(i) : !!t || !i); },
    get changed() { return !!face; },
    get total() { if (!face) return 0; const gift = facade.gift; return Object.entries(face).reduce((n, [k, v]) => n + (k === 'ex' ? HOME.ex.reduce((m, e, i) => m + (bit(v, i) ? facade.cost('ex', i) : 0), 0) : gift ? 0 : facade.cost(k, v)), 0); },
    get said() { return facade.gift ? '첫 디자인은 무료예요! 무늬와 색도 같이 골라 보세요.' : ''; },
    hint: (tab) => ({ style: facade.free ? '눌러서 우리 집에 입혀 보세요. 첫 디자인은 무료예요!' : '눌러서 우리 집에 먼저 입혀 보세요. 한 번 산 디자인은 언제든 다시 쓸 수 있어요.', ex: '여러 개를 같이 달 수 있어요. 한 번 산 장식은 언제든 다시 달 수 있어요.', tile: '한 번 산 무늬는 언제든 다시 쓸 수 있어요.' })[tab] || `색 한 곳을 칠할 때마다 솔방울 ${HOME.paint}개가 들어요.`,
    reset() { wearFace(null); },
    async apply() {
      const next = { ...face }, sum = facade.total, gift = facade.gift && facade.cost('style', next.style) > 0, res = await setHome({ ...saved(), ...next }); if (res !== 'ok') { tip(failText(res)); return false; }
      if (sum) coins(-sum); if (gift) save.met.hfree = 1; if (next.style) save.met[`hs${next.style}`] = 1; if (next.tile) save.met[`ht${next.tile}`] = 1; HOME.ex.forEach((e, i) => { if (next.ex !== undefined && bit(next.ex, i)) save.met[`hx${i}`] = 1; }); wearFace(null); touch(); return true;
    }
  };
  const facePlace = {
    inside: false, scene, limit: [38, 25], look: facade, tall: () => 0, at: () => null, canMove: () => false, canErase: () => false, whyNot: () => FAIL.no, houseTools: () => [],
    get tabs() { const lv = saved().lv; return lv ? ['style', 'roof', ...(HOME.style[facade.now('style')].tile ? ['tile'] : []), 'wall', 'door', 'ex'] : ['roof']; }, get center() { const h = myHouse(); return { x: h.x, z: h.z }; }
  };
  /* 첫 집 짓기: 다른 메뉴 없이 집 자리만 골라요 */
  const firstPlace = { ...townPlace, tabs: ['home'], houseTools: () => townPlace.houseTools().filter((t) => t.kind === 'house') };
  return { townPlace, homePlace, firstPlace, facePlace, guestPlace };
}
