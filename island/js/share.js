/* 나눠 보는 공책: 주민 방을 꾸민 모습, 숨긴 보물, 목장 동물처럼 친구들에게도 보이는 내 기록.
   캐릭터마다 한 권씩이고 그 캐릭터만 적어요. 그래서 친구끼리 덮어쓸 일이 없어요. 저장하는 곳은 캐릭터 기록과 같은 표(island_saves)예요 */
import { CAST } from '../../js/config.js';
import { ITEMS, TEXT } from './data.js';
import { save, here, SUFFIX } from './save.js';
import { live, line, tidyHome, myName } from './net.js';
import { call } from './sync.js';
import { WHO } from './mail.js';
import { tidyMe } from './profile.js';
import { tidyPranks } from './prankbook.js';
import { tidyVotes } from './votebook.js';

const codeOf = (who) => `${here ? 'TSHO' : 'SHOW'}${who.toUpperCase()}`.padEnd(12, '2'), backupKey = (who) => `seola-island-show${SUFFIX}-${who}`;
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), num = (v, lo, hi, d = lo) => (Number.isFinite(v) && v >= lo && v <= hi ? v : d), whole = (v, lo, hi, d = lo) => Math.round(num(v, lo, hi, d));
const KIND = ['hen', 'sheep', 'cow'], own = (o, k) => Object.hasOwn(o, k);
export const LIMIT = { hides: 3, hint: 40, animals: 3, pet: 8 };

/* 받은 내용은 늘 한 번 걸러요.
   rooms: 주민 → 꾸민 방 · likes: 내가 좋아한 방 { '캐릭터:주민': 1 } · hides: 내가 숨긴 보물 · found: 내가 찾은 보물 { 번호: 때 } · farm: 내 동물 · pats: 쓰다듬은 친구 동물 { 번호: 날 } */
function tidy(raw) {
  const d = obj(raw), rooms = {}, mark = (o, n) => Object.fromEntries(Object.entries(obj(o)).filter(([k, v]) => /^[a-z0-9:-]{3,40}$/.test(k) && Number.isFinite(v)).slice(-n));
  Object.entries(obj(d.rooms)).forEach(([id, r]) => { if (/^[a-z0-9]{2,12}$/.test(id)) { const h = tidyHome({ ...obj(r), lv: 1 }); rooms[id] = { paper: h.paper, floor: h.floor, curtain: h.curtain, light: h.light, items: h.items, ok: whole(obj(r).ok, 0, 1), at: num(obj(r).at, 0, 1e14) }; } });
  return {
    /* deco: 수족관 장식에 보탠 솔방울 (tankdeco.js) */
    deco: Object.fromEntries(Object.entries(obj(d.deco)).filter(([k, v]) => /^[a-z]{2,16}$/.test(k) && num(v, 1, 1e5, 0)).slice(0, 40).map(([k, v]) => [k, Math.floor(v)])),
    /* sky: 내가 쏜 폭죽으로 하늘이 열려 있는 때 (skyfire.js) */
    sky: num(d.sky, 0, 1e14),
    /* snow: 겨울 놀이터에 세운 내 눈사람 (winter.js) · sled: 눈썰매 최고 기록(0.01초)과 그날, h는 주마다의 최고 기록 (champs.js) · bath: 온천에 푼 입욕제와 그때 (corners.js) */
    snow: obj(d.snow).b ? { b: num(d.snow.b, .3, 1.3, .8), h: num(d.snow.h, .15, 1.1, .55), hat: whole(d.snow.hat, 0, 3), nose: whole(d.snow.nose, 0, 2), scarf: whole(d.snow.scarf, 0, 5), arms: whole(d.snow.arms, 0, 2), t: line(d.snow.t, 6) || '눈송송', d: whole(d.snow.d, 0, 1e6) } : null,
    sled: obj(d.sled).t ? { t: whole(d.sled.t, 500, 99999), d: whole(d.sled.d, 0, 1e6), w: whole(d.sled.w, 0, 1e6), b: whole(d.sled.b, 0, 99999), h: Object.fromEntries(Object.entries(obj(d.sled.h)).filter(([k, v]) => /^\d{4,5}$/.test(k) && num(v, 500, 99999, 0)).slice(-120).map(([k, v]) => [k, Math.round(v)])) } : null, bath: obj(d.bath).at ? { c: whole(d.bath.c, 0, 9), at: num(d.bath.at, 0, 1e14) } : null,
    /* me: 수첩에 보이는 내 소개 (people.js) */
    me: tidyMe(d.me),
    /* 친구끼리 친 장난 (pranks.js) */
    ...tidyPranks(d),
    /* votes: 주말 대회 투표 (weekend.js) */
    votes: tidyVotes(d.votes),
    rev: whole(d.rev, 0, 1e9), n: line(d.n, TEXT.name), rooms, likes: mark(d.likes, 60), found: mark(d.found, 80), pats: mark(d.pats, 30),
    hides: (Array.isArray(d.hides) ? d.hides : []).map(obj).filter((h) => typeof h.id === 'string' && /^[a-z0-9-]{6,32}$/.test(h.id) && typeof h.i === 'string' && own(ITEMS, h.i) && num(h.x, -45, 45, 99) !== 99 && num(h.z, -32, 32, 99) !== 99).slice(-LIMIT.hides).map((h) => ({ id: h.id, i: h.i, x: h.x, z: h.z, t: line(h.t, LIMIT.hint), at: num(h.at, 0, 1e14) })),
    farm: (Array.isArray(d.farm) ? d.farm : []).map(obj).filter((a) => KIND.includes(a.k) && typeof a.id === 'string' && /^[a-z0-9]{3,16}$/.test(a.id)).slice(0, LIMIT.animals).map((a) => ({ id: a.id, k: a.k, n: line(a.n, LIMIT.pet) || '몽실이', c: whole(a.c, 0, 3), fed: num(a.fed, 0, 1e14), love: whole(a.love, 0, 9999) }))
  };
}
const empty = () => tidy({});
const load = async (who) => tidy(await within(call('load_island', { p_code: codeOf(who) }), 7000));

const books = Object.fromEntries(WHO.map((w) => [w, empty()]));
export const share = { ready: false, off: false };
export const bookOf = (who) => books[who] || empty();
export const mine = () => bookOf(save.who);
export const others = () => WHO.filter((w) => w !== save.who);
/* 공책에 적힌 이름. 아직 아무것도 안 적었으면 캐릭터 이름 */
export const penName = (who) => (who === save.who ? myName() : bookOf(who).n || CAST[who].name);

let changed = () => {}, busy = null, timer = 0, saving = null; const todo = [];
export const watchShare = (fn) => { changed = fn; };
/* 올리기 전에 창이 닫혀도 잃어버리지 않게 이 기기에도 적어 둬요 */
const backup = () => { try { if (todo.length) localStorage.setItem(backupKey(save.who), JSON.stringify({ book: mine(), base: base })); else localStorage.removeItem(backupKey(save.who)); } catch { /* 저장이 막힌 브라우저 */ } };
let base = 0;
export function loadShare() {
  if (busy || !save.who) return busy || Promise.resolve();
  busy = (async () => {
    try {
      const got = await Promise.all(WHO.map(load)), first = !share.ready;
      WHO.forEach((w, i) => { if (w !== save.who) { books[w] = got[i]; return; } if (saving) return; let d = got[i]; base = d.rev; if (first) { try { const b = JSON.parse(localStorage.getItem(backupKey(w)) || 'null'); if (b && b.base === d.rev) { const kept = tidy(b.book); d = { ...kept, rev: d.rev }; todo.push((q) => Object.assign(q, kept, { rev: q.rev })); later(); } } catch { /* 깨진 기록은 버려요 */ } } todo.forEach((fn) => fn(d)); books[w] = d; });
      share.ready = true; share.off = false;
    } catch (e) { console.warn('island share', e); share.off = true; }
    changed();
  })().finally(() => { busy = null; });
  return busy;
}
/* 내 공책 고치기: 화면에는 바로 보이고, 잠깐 모았다가 올려요. fn은 공책을 받아서 고치는 함수예요 (다시 불려도 같은 결과가 되게) */
export function jot(fn, soon) { fn(mine()); todo.push(fn); backup(); changed(); later(soon ? 60 : 2200); }
function later(ms = 2200) { clearTimeout(timer); timer = setTimeout(flushShare, ms); }
export function flushShare() {
  clearTimeout(timer); timer = 0; if (saving) return saving.then(flushShare); if (!todo.length || !save.who) return Promise.resolve(true);
  const who = save.who;
  saving = (async () => {
    const jobs = todo.slice();
    try {
      const d = await load(who); jobs.forEach((fn) => fn(d)); d.rev++; d.n = myName();
      await within(call('save_island', { p_code: codeOf(who), p_data: { v: 1, show: 1, ...d } }), 9000);
      todo.splice(0, jobs.length); base = d.rev; const now = d; todo.forEach((fn) => fn(now)); books[who] = now; backup(); live.send('show', { w: who }); return true;
    } catch (e) { console.warn('island share', e); share.off = true; later(20000); return false; }
  })().finally(() => { saving = null; });
  return saving;
}
/* 화면이 닫힐 때는 확인할 틈이 없어서, 남은 것을 한 번에 보내요 */
addEventListener('pagehide', () => { if (!todo.length || !save.who || saving) return; const d = { ...mine(), rev: base + 1, n: myName() }; call('save_island', { p_code: codeOf(save.who), p_data: { v: 1, show: 1, ...d } }, { keepalive: true }).then(() => { try { localStorage.removeItem(backupKey(save.who)); } catch { /* 괜찮아요 */ } }).catch(() => {}); });
addEventListener('online', () => later(500));
