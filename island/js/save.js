/* 저장: 캐릭터마다 이 기기에 바로 저장해요. 서버에 올리고 이어받는 일은 sync.js가 해요 */
import { CAST } from '../../js/config.js';
import { BAG, BOX, ITEMS, inStash } from './data.js';

const params = new URLSearchParams(location.search);
export const here = ['localhost', '127.0.0.1'].includes(location.hostname);
/* 내 컴퓨터에서는 실제 마을을 건드리지 않아요 (?live를 붙이면 진짜 서버). ?as=2 는 두 번째 사람으로 시험하기 */
export const local = here && !params.has('live');
export const SUFFIX = here && /^\d$/.test(params.get('as') || '') ? `-as${params.get('as')}` : '';
/* 2026-12-24에 섬을 새로 시작해서, 그 전 기록(seola-island-v1)은 지우지 않고 읽지만 않아요 */
/* 이름을 바꾸면 모두가 환영 카드와 캐릭터 고르기를 한 번 다시 봐요 (캐릭터 기록은 그대로예요) */
const WHO_KEY = `seola-island-visitor${SUFFIX}`, slotOf = (who) => `seola-island-v2${SUFFIX}-${who}`;
const newKey = () => [...crypto.getRandomValues(new Uint8Array(20))].map((b) => b.toString(16).padStart(2, '0')).join('');

/* 2027년 1월 값 조정: 그 전에 모은 솔방울은 캐릭터마다 한 번만 3분의 1로 줄여요. 줄였으면 줄이기 전 개수를 돌려줘요.
   했다는 표시는 met에 적어요. 옛 화면이 다시 저장해도 met은 그대로 남아서 두 번 줄지 않아요 */
const CUT = 'cut27';
/* 통장 (bank.js): 저금, 이번 이자 셈을 시작한 때, 어디까지 셌는지, 이자의 밑돈, 지금까지 받은 이자, 개설 기념 선물을 받았는지. 옛 화면이 저장해도 안 지워지게 met에 적어요 */
export const PASSBOOK = ['bank', 'bank:from', 'bank:till', 'bank:grown', 'bank:paid', 'bank:gift'];
export function trimCoins(s) { if (s.met[CUT]) return 0; const had = s.coins; s.met[CUT] = 1; s.coins = Math.floor(had / 3); return had; }

/* key: 내 집·내 글을 알아보는 열쇠 · stash: 꾸미개·가구·씨앗·묘목 보관함 · wear: 지금 쓴 것 · kit: 입주 신고를 하고 삽과 물뿌리개를 받았는지 · star: 선물을 받은 섬 별점 · errand: 오늘 들어준 부탁 · mail: 받은 편지마다 1 읽음, 2 선물 받음, 4 버림 */
export const fresh = () => ({ v: 1, key: newKey(), name: '', stash: {}, wear: { head: null, hand: null }, visit: {}, boost: 0, luck: 0, who: null, coins: 0, bag: [], cap: BAG.start, rod: 0, shoes: 0, seen: {}, next: {}, wild: {}, met: { [CUT]: 1 }, goals: {}, count: {}, kit: 0, star: 1, errand: {}, mail: {}, mill: { best: 0, medal: 0, cup: 0, day: '', n: 0, got: {} }, study: { done: {}, all: 0, day: '', best: 0 }, contest: { qz: {}, day: '', best: {}, sent: 0, done: 0, top: {}, gift: {}, cup: {}, got: {}, wins: {} }, pet: null, title: '', box: [], pos: null, at: 0 });
/* 저장한 내용이 깨졌거나 옛 버전이어도 안전하게 읽어요 */
export function clean(raw) {
  const s = fresh();
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return s;
  const num = (v, d, max = 1e7) => (Number.isFinite(v) && v >= 0 ? Math.min(Math.floor(v), max) : d);
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  s.who = ['seola', 'puppy', 'bird'].includes(raw.who) ? raw.who : null;
  s.coins = num(raw.coins, 0); s.cap = [BAG.start, 24, 36].includes(raw.cap) ? raw.cap : BAG.start;
  s.rod = num(raw.rod, 0, 2); s.shoes = num(raw.shoes, 0, 1);
  if (typeof raw.key === 'string' && /^[0-9a-f]{40}$/.test(raw.key)) s.key = raw.key;
  if (typeof raw.name === 'string') s.name = [...raw.name].slice(0, 8).join('');
  const own = (id) => typeof id === 'string' && Object.hasOwn(ITEMS, id) && inStash(id) && !ITEMS[id].cased;
  Object.entries(obj(raw.stash)).forEach(([id, n]) => { if (own(id) && num(n, 0)) s.stash[id] = num(n, 0, 999); });
  ['head', 'hand'].forEach((k) => { const id = obj(raw.wear)[k]; if (own(id) && ITEMS[id].slot === k) s.wear[k] = id; });
  Object.entries(obj(raw.visit)).slice(-30).forEach(([k, v]) => { if (typeof v === 'string') s.visit[k] = v.slice(0, 10); });
  s.boost = num(raw.boost, 0, 1e14); s.luck = num(raw.luck, 0, 1e14); s.kit = num(raw.kit, 0, 1); s.star = Math.max(1, num(raw.star, 1, 5)); if (typeof obj(raw.errand).day === 'string') s.errand = { day: raw.errand.day.slice(0, 8), done: (Array.isArray(raw.errand.done) ? raw.errand.done : []).filter((id) => typeof id === 'string').slice(0, 3) };
  const pack = (list, max) => (Array.isArray(list) ? list : []).filter((b) => b && Object.hasOwn(ITEMS, b.id) && !inStash(b.id) && num(b.n, 0) > 0).slice(0, max).map((b) => ({ id: b.id, n: num(b.n, 1, BAG.stack) }));
  s.bag = pack(raw.bag, BAG.size[s.cap]); s.box = pack(raw.box, Math.max(...BOX));
  Object.entries(obj(raw.seen)).forEach(([id, v]) => { if (Object.hasOwn(ITEMS, id)) s.seen[id] = { n: num(obj(v).n, 1), max: num(obj(v).max, 0, 999) }; });
  ['next', 'wild', 'met', 'goals', 'count'].forEach((k) => { s[k] = { ...obj(raw[k]) }; });
  if (Array.isArray(raw.pos) && raw.pos.length === 2 && raw.pos.every(Number.isFinite)) s.pos = raw.pos;
  Object.entries(obj(raw.mail)).slice(-160).forEach(([id, v]) => { if (id.length <= 32 && num(v, 0, 7)) s.mail[id] = num(v, 0, 7); });
  /* 풍차 방앗간 대회: 최고 점수, 받은 메달 수, 트로피, 오늘 솔방울을 받은 판 수, 순위 상품을 받은 날 */
  const w = obj(raw.mill); s.mill = { best: num(w.best, 0, 9999), medal: num(w.medal, 0, 3), cup: num(w.cup, 0, 1), day: typeof w.day === 'string' ? w.day.slice(0, 8) : '', n: num(w.n, 0, 99), got: Object.fromEntries(Object.keys(obj(w.got)).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).sort().slice(-20).map((d) => [d, 1])) };
  /* 역사관: 도장을 받은 시대, 열다섯 개를 다 모았는지, 오늘의 퀴즈 상품을 받은 날, 최고 점수 */
  const h = obj(raw.study); s.study = { done: Object.fromEntries(Object.keys(obj(h.done)).filter((e) => /^[a-z]{2,12}$/.test(e)).slice(0, 40).map((e) => [e, 1])), all: num(h.all, 0, 1), day: typeof h.day === 'string' ? h.day.slice(0, 10) : '', best: num(h.best, 0, 10) };
  /* 주말 대회: 그날의 기록(이름과 mm), 서버에 올린 점수, 참가상, 최고 기록, 받은 기념품과 트로피, 순위 상품을 받은 날 */
  const c = obj(raw.contest), two = (o, max) => Object.fromEntries(['fish', 'bug', 'hist', 'word', 'shade'].filter((k) => num(obj(o)[k], 0)).map((k) => [k, num(o[k], 0, max)]));
  s.contest = { day: typeof c.day === 'string' && /^\d{4}-\d\d-\d\d$/.test(c.day) ? c.day : '', best: Object.fromEntries(Object.entries(obj(c.best)).filter(([id, v]) => Object.hasOwn(ITEMS, id) && num(v, 0)).slice(0, 8).map(([id, v]) => [id, num(v, 0, 9999)])), sent: num(c.sent, 0, 99999), done: num(c.done, 0, 1), top: two(c.top, 99999), gift: two(c.gift, 1), cup: two(c.cup, 1), got: Object.fromEntries(Object.keys(obj(c.got)).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).sort().slice(-20).map((d) => [d, 1])),
    /* qz: 주말 퀴즈를 푼 기록 (quiz.js) */
    qz: Object.fromEntries(Object.entries(obj(c.qz)).filter(([d, q]) => /^\d{4}-\d\d-\d\d$/.test(d) && ['hist', 'word', 'shade'].includes(obj(q).k)).sort(([p], [q]) => (p < q ? -1 : 1)).slice(-6).map(([d, q]) => [d, { k: q.k, i: num(q.i, 0, 10), c: num(q.c, 0, 10), l: Math.min(999, Math.max(0, Number(q.l) || 0)), t: num(q.t, 0, 1e14), v: num(q.v, 0, 1), x: num(q.x, 0, 1) }])),
    /* wins: 본 적이 있는 대회 1등 (winners.js) */
    wins: Object.fromEntries(Object.entries(obj(c.wins)).filter(([d, q]) => /^\d{4}-\d\d-\d\d$/.test(d) && Object.hasOwn(CAST, obj(q).w) && Object.hasOwn(ITEMS, obj(q).i)).sort(([p], [q]) => (p < q ? -1 : 1)).slice(-20).map(([d, q]) => [d, { w: q.w, n: typeof q.n === 'string' && q.n.slice(0, 8) || CAST[q.w].name, s: num(q.s, 0, 99999), i: q.i }])) };
  /* 반려동물: 종류, 색, 이름, 친한 정도, 마지막으로 밥 먹은 때와 쓰다듬은 때, 오늘 찾아 준 보물 */
  const p = obj(raw.pet); if (['dog', 'cat'].includes(p.kind)) s.pet = { kind: p.kind, look: num(p.look, 0, 3), name: (typeof p.name === 'string' && [...p.name.trim()].slice(0, 8).join('')) || (p.kind === 'dog' ? '멍멍이' : '야옹이'), love: num(p.love, 0, 9999), fed: num(p.fed, 0, 1e14), pat: num(p.pat, 0, 1e14), day: typeof p.day === 'string' ? p.day.slice(0, 10) : '', found: num(p.found, 0, 99), home: num(p.home, 0, 1), since: num(p.since, 0, 1e14) };
  if (typeof raw.title === 'string' && /^[a-z]{2,12}$/.test(raw.title)) s.title = raw.title;      /* 이름 옆에 단 칭호 (titles.js) */
  s.at = num(raw.at, 0, 1e14);
  return s;
}
const parse = (key) => { try { const d = JSON.parse(localStorage.getItem(key)); return d && d.v === 1 ? clean(d) : null; } catch { return null; } };
/* 나눈 이야기는 섬 기록과 따로 적어요 (chatlog.js) */
export const chatKey = (who) => `seola-island-chat${SUFFIX}-${who}`;
/* 이 기기에 남아 있는 그 캐릭터의 기록 (없으면 null) */
export const readSlot = (who) => parse(slotOf(who));
function lastWho() { try { const w = localStorage.getItem(WHO_KEY); return ['seola', 'puppy', 'bird'].includes(w) ? w : null; } catch { return null; } }
/* 이 브라우저로 처음 왔는지 (캐릭터를 바꾸러 온 사람은 아니에요) */
export const firstVisit = () => { try { return localStorage.getItem(WHO_KEY) === null; } catch { return true; } };
/* 섬이 새로 시작됐을 때: 옛 기록은 한 벌만 따로 두고 비워요 */
export function retire(who) { try { const s = localStorage.getItem(slotOf(who)); if (s) localStorage.setItem(`${slotOf(who)}-old`, s); localStorage.removeItem(slotOf(who)); localStorage.removeItem(chatKey(who)); } catch { /* 저장이 막힌 브라우저 */ } }
/* 처음 온 사람으로 되돌려요: 환영 카드부터 다시 봐요 */
export function startOver() { Object.keys(save).forEach((k) => { delete save[k]; }); Object.assign(save, fresh()); try { localStorage.removeItem(WHO_KEY); } catch { /* 저장이 막힌 브라우저 */ } }
export function forgetWho() { try { localStorage.setItem(WHO_KEY, '-'); } catch { /* 저장이 막힌 브라우저 */ } }

const first = lastWho();
export const save = (first && readSlot(first)) || fresh();
if (first) save.who = first;
/* 다른 곳에서 save를 그대로 보고 있어서, 새로 만들지 않고 내용만 바꿔요 */
export function become(who, data) { Object.keys(save).forEach((k) => { delete save[k]; }); Object.assign(save, data, { who }); }
let timer = 0, blocked = false, touched = () => {};
export const locked = () => blocked;
export const onTouch = (fn) => { touched = fn; };
export const lock = () => { blocked = true; clearTimeout(timer); };
export function flush() {
  clearTimeout(timer); timer = 0;
  if (blocked || !save.who) return true;
  save.at = Date.now();
  try { localStorage.setItem(slotOf(save.who), JSON.stringify(save)); localStorage.setItem(WHO_KEY, save.who); return true; } catch { return false; }
}
export function touch() { if (!timer) timer = setTimeout(flush, 400); touched(); }
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

/* ---------- 가방 ---------- */
/* 가방 칸 수. cap은 주머니를 얼마나 샀는지 (16 · 24 · 36) */
export const slots = () => BAG.size[save.cap];
/* 같은 것 n개를 다 넣을 수 있는지 */
export const roomForAll = (id, n) => inStash(id) || save.bag.reduce((s, b) => s + (b.id === id ? Math.max(0, BAG.stack - b.n) : 0), 0) + (slots() - save.bag.length) * BAG.stack >= n;
export const roomFor = (id) => inStash(id) || save.bag.some((b) => b.id === id && b.n < BAG.stack) || save.bag.length < slots();
export function addItem(id) {
  if (ITEMS[id].cased) return true;      /* 트로피는 진열장에 있어요 (champs.js) */
  if (inStash(id)) { save.stash[id] = (save.stash[id] || 0) + 1; touch(); return true; }
  const slot = save.bag.find((b) => b.id === id && b.n < BAG.stack);
  if (slot) slot.n++;
  else if (save.bag.length < slots()) save.bag.push({ id, n: 1 });
  else return false;
  touch(); return true;
}
export function takeItems(index, n) {
  const slot = save.bag[index]; if (!slot) return 0;
  const k = Math.min(n, slot.n); slot.n -= k;
  if (!slot.n) save.bag.splice(index, 1);
  touch(); return k;
}

export const countOf = (id) => (inStash(id) ? save.stash[id] || 0 : save.bag.reduce((t, b) => t + (b.id === id ? b.n : 0), 0));
/* 종류로 빼기: 모자라면 하나도 빼지 않아요 */
export function spend(id, n = 1) {
  if (ITEMS[id].cased) return true;
  if (countOf(id) < n) return false;
  if (inStash(id)) { save.stash[id] -= n; if (!save.stash[id]) delete save.stash[id]; touch(); return true; }
  for (let i = save.bag.length - 1; i >= 0 && n > 0; i--) if (save.bag[i].id === id) n -= takeItems(i, n);
  return true;
}

/* ---------- 집 보관 상자. 가방에서 칸을 차지하는 물건만 넣어요. max는 집 크기에 따라 다른 칸 수 (data.js의 BOX) ---------- */
export const inBox = (id) => save.box.reduce((t, b) => t + (b.id === id ? b.n : 0), 0);
function fillUp(list, max, id, n) {
  let put = 0; list.forEach((b) => { if (b.id !== id || put >= n) return; const k = Math.min(BAG.stack - b.n, n - put); b.n += k; put += k; });
  while (put < n && list.length < max) { const k = Math.min(BAG.stack, n - put); list.push({ id, n: k }); put += k; } return put;
}
function takeOff(list, id, n) { for (let i = list.length - 1; i >= 0 && n > 0; i--) if (list[i].id === id) { const k = Math.min(n, list[i].n); list[i].n -= k; n -= k; if (!list[i].n) list.splice(i, 1); } }
/* 넣기와 꺼내기: 실제로 옮긴 개수를 돌려줘요 */
export function putIn(id, n, max) { if (inStash(id)) return 0; const k = fillUp(save.box, max, id, Math.min(n, countOf(id))); takeOff(save.bag, id, k); touch(); return k; }
export function takeOut(id, n) { const k = fillUp(save.bag, slots(), id, Math.min(n, inBox(id))); takeOff(save.box, id, k); touch(); return k; }
/* 만들기에서는 상자에 넣어 둔 재료도 함께 세고, 가방에 있는 것부터 써요 */
export const stockOf = (id) => countOf(id) + inBox(id);
export function useUp(id, n = 1) { if (stockOf(id) < n) return false; const k = Math.min(n, countOf(id)); if (k) spend(id, k); if (n > k) { takeOff(save.box, id, n - k); touch(); } return true; }

