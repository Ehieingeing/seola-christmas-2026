/* 꾸미기에서 놓는 곳마다 다른 일: 섬 위(townPlace)와 우리 집 안(homePlace). 값 치르기와 되돌려 받기도 여기서 해요 */
import { ITEMS, TOWN, HOME, costOf } from './data.js';
import { save, addItem, spend, countOf } from './save.js';
import { me, world, myHouse, siteOf, isOpen, addThing, moveThing, edit, setHome } from './net.js';
import { stars } from './town.js';

const FAIL = { taken: '방금 다른 친구가 먼저 자리를 잡았어요!', limit: '한 사람이 놓을 수 있는 만큼 다 놓았어요', wait: '아직 놓는 중이에요. 잠깐만요!', offline: '지금은 연결이 안 돼요. 잠시 뒤에 다시 해 주세요', no: '지금은 할 수 없어요' };
export const failText = (r) => FAIL[r] || FAIL.offline;
export const newHome = () => ({ lv: 0, roof: Math.floor(Math.random() * HOME.roof.length), wall: 0, door: 0, paper: 0, floor: 0, curtain: 0, light: 0, items: [], up: { paper: 0, floor: 0, curtain: 0, light: 0, items: [] } });
/* 시설은 섬 별이 늘수록 하나씩 더 열 수 있어요 */
export const canFound = (f) => stars().stars >= (TOWN[f].stars || 1);

export function createPlaces({ scene, town, tip, coins, audio, goalStep, onHouse, onSite, onWork, getRoom }) {
  const pay = (t, sign) => { if (t.cost) coins(sign * t.cost); if (t.item) { if (sign < 0) spend(t.item); else addItem(t.item); } };
  const townPlace = {
    inside: false, scene, limit: [38, 25], tabs: ['move', 'tree', 'farm', 'path', 'fence', 'decor', 'home'], test: town.test, hold: (h) => town.hold(h), duck: (list) => town.duck(list), veil: (p, eye) => town.veil(p, eye),
    at(x, z) { const a = town.at(x, z); return a ? a.tree || a.t : null; },
    /* 눈에 보이는 키. 윗부분을 눌러도 고를 수 있게 (납작한 것은 0) */
    tall: (h) => (h.spot ? 2.9 * h.s : h.fix ? { rock: 1.1, lamp: 3.2, bench: 1.1, parasol: 2.5, castle: 1.1 }[h.fix] : { house: h.k === 'house' ? [2, 2.9, 4.4][h.data.lv] : 0, site: 2.6, decor: .9, fence: .7 }[h.k] || 0),
    /* h.spot 은 나무, h.fix 는 처음부터 있던 물건(바위, 긴 의자, 가로등...), 나머지는 친구들이 놓은 것 */
    canMove: (h) => (h.fix ? !h.still && !(h.thing && h.thing.temp) : h.spot ? h.own && !(h.thing && h.thing.temp) : h.o === me.id && !h.temp),
    canErase: (h) => (h.fix ? false : h.spot ? !h.base && h.own && !h.thing.temp : h.o === me.id && !h.temp && h.k !== 'house' && !(h.k === 'site' && h.data.paid)),
    whyNot(h) { if (h.fix) return h.still ? '크리스마스 전구가 걸려 있어서 지금은 옮길 수 없어요' : h.thing && h.thing.temp ? FAIL.wait : '처음부터 있던 물건은 치울 수 없고 옮길 수만 있어요'; const o = h.spot ? h.thing && h.thing.o : h.o, n = h.spot ? h.thing && h.thing.n : h.n; if (o && o !== me.id && !(h.spot && h.base)) return `${n}님이 놓은 거라 주인만 바꿀 수 있어요`; if ((h.spot ? h.thing : h).temp) return FAIL.wait; if (h.spot) return '처음부터 있던 나무는 치울 수 없고 옮길 수만 있어요'; if (h.k === 'house') return '집은 치울 수 없고 옮길 수만 있어요'; if (h.k === 'site') return '솔방울이 모인 시설은 치울 수 없어요'; return FAIL.no; },
    grab: (h) => (h.fix ? { kind: 'decor', data: { i: h.id }, from: h, start: { x: h.x, z: h.z }, r: h.r } : h.spot ? { kind: 'tree', data: { k: h.kind, small: h.stage === 0 }, from: h, start: { x: h.x, z: h.z } } : { kind: h.k, data: h.data, from: h, start: { x: h.x, z: h.z }, r: h.r }),
    houseTools() {
      const mine = myHouse(), out = []; if (save.kit || !mine) out.push({ kind: 'house', data: mine ? mine.data : { ...newHome(), roof: 3 }, from: mine || null, icon: 'tent', name: mine ? '우리 집 옮기기' : '텐트 치기', start: mine ? { x: mine.x, z: mine.z } : null });
      Object.keys(TOWN).forEach((f) => { const s = siteOf(f); if (save.kit && !s && canFound(f)) out.push({ kind: 'site', data: { f, paid: 0 }, icon: f, name: `${TOWN[f].name} 자리` }); else if (s && s.o === me.id) out.push({ kind: 'site', data: s.data, from: s, icon: f, name: `${TOWN[f].name} 옮기기`, start: { x: s.x, z: s.z } }); }); return out;
    },
    async put(t, x, z, r) {
      const h = t.from, pulled = ['house', 'site'].includes(t.kind) ? town.test(t.kind, t.data, x, z, r, h).trees : [];
      /* 뽑힌 나무 가운데 심은 나무는 묘목으로 돌려받아요 */
      const uproot = () => { pulled.filter((q) => !q.base).forEach((q) => addItem(`t-${q.kind}`)); };
      if (h) {
        /* 처음 옮길 때는 새로 적고, 다음부터는 그 기록을 고쳐요 */
        const own = h.spot || h.fix, thing = own ? h.thing && world.things.get(h.thing.id) : world.things.get(h.id); if (!own && !thing) { tip(failText('no')); return false; }
        const res = await (thing ? moveThing(thing, x, z, r) : h.fix ? addThing('decor', { i: h.id }, x, z, r, h.id) : addThing('tree', { k: h.kind }, x, z, 0, h.id));
        if (res !== 'ok') { tip(failText(res)); audio.nibble(); return false; } audio.pick(); if (h.spot) goalStep('move'); uproot(); if (t.kind === 'house') onHouse(false); return true;
      }
      pay(t, -1); const data = t.kind === 'tree' ? { k: t.data.k } : t.data, res = await addThing(t.kind, data, x, z, r);
      if (res !== 'ok') { pay(t, 1); tip(failText(res)); audio.nibble(); return false; }
      uproot(); if (t.kind === 'house') onHouse(true); else if (t.kind === 'site') onSite(t.data.f); else onWork(t.kind); return true;
    },
    erase(h) {
      const thing = h.spot ? h.thing : h, back = h.spot ? `t-${h.kind}` : h.k === 'decor' || h.k === 'flower' ? h.data.i : null; if (back && !addItem(back)) { tip('가방이 꽉 차서 치울 수 없어요'); return; }
      edit({ op: 'del', id: thing.id }).then((r) => { if (r !== 'ok') { if (back) spend(back); tip(failText(r)); } });
    }
  };
  /* 집 안: 가구 목록을 통째로 바꿔 저장해요 */
  const handle = (q) => ({ id: q.join(), k: 'decor', data: { i: q[0] }, x: q[1], z: q[2], r: q[3] });
  /* 지금 있는 층의 꾸밈. 이층집의 2층은 data.up에 따로 적어요 */
  const mine = () => { const h = myHouse(), r = getRoom(); return r && r.up ? h.data.up : h.data; };
  const write = (o) => { const d = myHouse().data, r = getRoom(); return setHome(r && r.up ? { ...d, up: { ...d.up, ...o } } : { ...d, ...o }); };
  const items = () => (myHouse() ? mine().items : []), store = (list) => write({ items: list });
  /* 인테리어 바꾸기: 고르면 방에 먼저 입혀 보고, 마음에 들면 한꺼번에 바꿔요. 없는 벽지와 바닥은 그때 사요 */
  const wrapId = (key, i) => { const p = HOME[key][i]; return p.id ? `${key === 'paper' ? 'wp' : 'fl'}-${p.id}` : null; };
  const interior = {
    now: (key) => ({ ...mine(), ...getRoom().look })[key],
    /* 아직 없으면 값, 있거나 공짜면 0 */
    cost(key, i) { const id = wrapId(key, i); return !id || countOf(id) || mine()[key] === i ? 0 : costOf(id); },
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
  const homePlace = {
    inside: true, get scene() { return getRoom().scene; }, get limit() { const r = getRoom(); return [r.w / 2, r.d / 2]; }, tabs: ['paper', 'floor', 'curtain', 'light', 'decor', 'move'], look: interior, test: (...a) => getRoom().test(...a), hold(h) { const r = getRoom(); if (r) { r.held = h ? h.id : ''; r.refresh(); } },
    at(x, z) {
      /* 벽을 눌렀으면 벽에 건 것부터 찾아요 */
      const wall = z < .3 - getRoom().d / 2, hung = items().map(handle).find((h) => ITEMS[h.data.i].wall && Math.abs(h.x - x) < (ITEMS[h.data.i].w || 1) / 2 + .1); if (wall && hung) return hung;
      const l = items().map(handle).filter((h) => { const i = ITEMS[h.data.i], w = (h.r % 2 ? i.d : i.w) || 1, d = (h.r % 2 ? i.w : i.d) || 1; return Math.abs(h.x - x) < w / 2 + .15 && Math.abs(h.z - z) < d / 2 + .25; }); return l.sort((a, b) => (ITEMS[a.data.i].flat || 0) - (ITEMS[b.data.i].flat || 0)).filter((h) => !ITEMS[h.data.i].wall)[0] || null;
    },
    canMove: () => true, canErase: () => true, whyNot: () => FAIL.no, houseTools: () => [],
    grab: (h) => ({ kind: 'decor', data: h.data, from: h, start: { x: h.x, z: h.z }, r: h.r }),
    async put(t, x, z, r) { const next = [t.data.i, x, z, r]; pay(t, -1); const res = await store([...items().filter((q) => !t.from || q.join() !== t.from.id), next]); if (res !== 'ok') { pay(t, 1); tip(failText(res)); return false; } audio.pick(); return true; },
    erase(h) { addItem(h.data.i); store(items().filter((q) => q.join() !== h.id)).then((r) => { if (r !== 'ok') { spend(h.data.i); tip(failText(r)); } }); }
  };
  /* 첫 집 짓기: 다른 메뉴 없이 집 자리만 골라요 */
  const firstPlace = { ...townPlace, tabs: ['home'], houseTools: () => townPlace.houseTools().filter((t) => t.kind === 'house') };
  return { townPlace, homePlace, firstPlace };
}
