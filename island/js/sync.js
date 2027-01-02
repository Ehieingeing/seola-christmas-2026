/* 캐릭터별 이어하기: 고른 캐릭터의 기록을 서버에 두고, 어느 폰이나 브라우저에서 들어와도 이어서 해요 */
import { CAST } from '../../js/config.js';
import { BAG } from './data.js';
import { save, here, local, SUFFIX, clean, fresh, become, readSlot, retire, flush, lock, forgetWho, startOver, onTouch, trimCoins, PASSBOOK } from './save.js';
import { rpc, world } from './net.js';
export { firstVisit } from './save.js';

/* 서버의 이어하기 칸(12글자)을 캐릭터마다 하나씩 써요. 내 컴퓨터에서 ?live로 시험할 때는 다른 칸이에요 */
const codeOf = (who) => `${here ? 'TEST' : 'CHAR'}${who.toUpperCase()}`.padEnd(12, '2');
const run = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join('');
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
const MOCK = `seola-island-mock${SUFFIX && '-as'}`;
export async function call(name, body, opts) {
  if (!local) return rpc(name, body, opts);
  const box = JSON.parse(localStorage.getItem(MOCK) || '{}');      /* 내 컴퓨터에서 미리 볼 때는 실제 서버를 건드리지 않아요 */
  if (name === 'load_island') return box[body.p_code] || null;
  box[body.p_code] = body.p_data; localStorage.setItem(MOCK, JSON.stringify(box)); return null;
}
const load = async (code) => { const d = await within(call('load_island', { p_code: code }), 7000); return d && d.v === 1 ? d : null; };
const revOf = (d) => (d && Number.isInteger(d.rev) && d.rev > 0 ? d.rev : 0);

/* ---------- 무엇이 바뀌었는지: 서 있는 자리와 저절로 돋는 풀은 빼고 견줘요 ---------- */
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
function sigOf(s) {
  const t = JSON.stringify(sorted({ ...s, pos: 0, at: 0, wild: 0 })); let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return `${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}${t.length}`;
}
/* link: 이 브라우저가 마지막으로 서버와 맞춘 때 {rev 몇 번째, by 누가, sig 내용, ok 서버에 있는 걸 확인했는지} */
const linkKey = (who) => `seola-island-link${SUFFIX}-${who}`;
const readLink = (who) => { try { const l = JSON.parse(localStorage.getItem(linkKey(who))); return l && Number.isInteger(l.rev) ? l : null; } catch { return null; } };
let link = { rev: 0, by: '', sig: '' };
function keepLink(l) { link = l; try { localStorage.setItem(linkKey(save.who), JSON.stringify(l)); } catch { /* 저장이 막힌 브라우저 */ } }
/* 분명히 올려 둔 기록이 서버에 없으면, 섬을 새로 시작한 거예요 */
const wiped = (d, l) => !d && !!(l && l.ok);
const same = (d, l) => !wiped(d, l) && (revOf(d) < l.rev || (revOf(d) === l.rev && (!d || d.by === l.by)));

/* ---------- 따로 놀던 기록 합치기: 잃는 것이 없게 둘 중 많은 쪽을 남겨요 ---------- */
const most = (a, b) => { const o = { ...a }; Object.entries(b).forEach(([k, v]) => { if (Number.isFinite(v) && !(o[k] >= v)) o[k] = v; }); return o; };
function merge(p, q) {
  const [a, b] = p.at >= q.at ? [p, q] : [q, p], m = clean(a);
  ['coins', 'cap', 'rod', 'shoes', 'boost', 'luck', 'kit', 'star'].forEach((k) => { m[k] = Math.max(a[k], b[k]); });
  ['stash', 'next', 'met', 'goals', 'count'].forEach((k) => { m[k] = most(a[k], b[k]); });
  /* 통장을 쓰는 사람: 저금하기 전과 뒤의 기록이 만나도 솔방울이 두 배가 되지 않게, 둘을 더한 것이 많은 쪽을 통째로 써요 */
  if (PASSBOOK.some((k) => a.met[k] || b.met[k])) { const worth = (s) => s.coins + (s.met.bank || 0), r = worth(b) > worth(a) ? b : a; m.coins = r.coins; PASSBOOK.forEach((k) => { if (k in r.met) m.met[k] = r.met[k]; else delete m.met[k]; }); }
  Object.entries(b.mail).forEach(([id, v]) => { m.mail[id] = (m.mail[id] || 0) | v; });
  m.name = a.name || b.name; m.title = a.title || b.title; m.wear = { head: a.wear.head || b.wear.head, hand: a.wear.hand || b.wear.hand };
  Object.entries(b.visit).forEach(([k, v]) => { if (!(Number(m.visit[k]) >= Number(v))) m.visit[k] = v; });
  Object.entries(b.seen).forEach(([id, s]) => { const t = m.seen[id] || { n: 0, max: 0 }; m.seen[id] = { n: Math.max(t.n, s.n), max: Math.max(t.max, s.max) }; });
  if (b.errand.day && (!a.errand.day || Number(b.errand.day) > Number(a.errand.day))) m.errand = b.errand; else if (b.errand.day && b.errand.day === a.errand.day) m.errand = { day: a.errand.day, done: [...new Set([...a.errand.done, ...b.errand.done])] };
  /* 주말 대회: 나중 날의 기록을 쓰고, 같은 날이면 큰 것끼리 모아 다시 올려요 */
  const u = a.contest, v = b.contest, day = u.day >= v.day ? u : v;
  m.contest = { ...day, ...(u.day === v.day ? { best: most(u.best, v.best), sent: Math.min(u.sent, v.sent), done: Math.max(u.done, v.done) } : {}), top: most(u.top, v.top), gift: most(u.gift, v.gift), cup: most(u.cup, v.cup), got: { ...u.got, ...v.got }, qz: Object.fromEntries([...new Set([...Object.keys(u.qz || {}), ...Object.keys(v.qz || {})])].map((d) => { const p = (u.qz || {})[d], q = (v.qz || {})[d]; return [d, !q || p && (p.x - q.x || p.i - q.i) >= 0 ? p : q]; })), wins: { ...u.wins, ...v.wins } };
  /* 반려동물: 같은 친구면 더 친한 쪽, 다르면 요즘 기록 쪽 */
  if (a.pet && b.pet && a.pet.since === b.pet.since) m.pet = { ...a.pet, love: Math.max(a.pet.love, b.pet.love), fed: Math.max(a.pet.fed, b.pet.fed), pat: Math.max(a.pet.pat, b.pet.pat) }; else m.pet = a.pet || b.pet;
  const sum = (list) => list.reduce((o, x) => ({ ...o, [x.id]: (o[x.id] || 0) + x.n }), {});
  /* 가방과 상자를 합쳐서 모자란 만큼만 더해요. 그래야 상자로 옮긴 물건이 두 배가 되지 않아요 */
  const had = sum([...a.bag, ...a.box]); Object.entries(sum([...b.bag, ...b.box])).forEach(([id, n]) => { for (let left = n - (had[id] || 0); left > 0; left -= BAG.stack) (m.bag.length < BAG.size[m.cap] ? m.bag : m.box).push({ id, n: Math.min(BAG.stack, left) }); });
  return clean({ ...m, who: a.who });
}
/* 열쇠는 섬에 집이 있는 쪽 것을 써요. 그래야 내 집을 계속 고칠 수 있어요 */
async function ownerOf(key) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16); }
async function keyOf(remote, mine) {
  if (remote.key === mine.key) return remote.key;
  try { const has = async (s) => { const o = await ownerOf(s.key); return [...world.things.values()].some((t) => t.k === 'house' && t.o === o); }; return !(await has(remote)) && await has(mine) ? mine.key : remote.key; }
  catch { return remote.key; }
}

/* ---------- 들어오기: 'back' 서버 기록으로 이어하기 · 'merged' 합침 · 'mine' 이 기기 기록 · 'new' 처음 · 'reset' 섬이 새로 시작돼서 환영 카드부터 ---------- */
export const cloud = { state: 'wait', at: 0, cut: 0 };      /* cut: 이번에 솔방울을 줄였으면 줄이기 전 개수 (save.js의 trimCoins) */
export async function openCharacter(who, atStart = false) {
  if (save.who && save.who !== who) flush();
  let mine = readSlot(who), last = readLink(who), d = null;
  try { d = await load(codeOf(who)); cloud.state = 'on'; if (wiped(d, last)) { retire(who); mine = last = null; if (atStart) { startOver(); return 'reset'; } } } catch (e) { console.warn('island load', e); cloud.state = 'off'; }
  let how = mine ? 'mine' : 'new'; cloud.cut = 0; const cut = (s) => { cloud.cut = Math.max(cloud.cut, trimCoins(s)); return s; };
  if (!d) become(who, cut(mine || fresh()));
  else {
    const remote = clean(d);
    if (mine && last && same(d, last)) become(who, cut(mine));
    else if (!mine || (last && sigOf(mine) === last.sig)) { become(who, cut(remote)); how = 'back'; }
    else { const m = merge(cut(remote), cut(mine)); m.key = await keyOf(remote, mine); become(who, m); how = 'merged'; }
    cloud.at = Number(d.at) || 0;
  }
  link = cloud.state === 'off' ? last || link : { rev: Math.max(revOf(d), last && d ? last.rev : 0), by: d ? d.by : '', ok: !!d, sig: d ? '' : sigOf({ ...fresh(), who, key: save.key }) };
  flush(); if (cloud.state === 'on') keepLink(link);
  if (d) push(); else later();      /* 이어받았다고 바로 알려서, 켜 둔 다른 화면이 옛 기록으로 덮지 않게 해요 */
  return how;
}

/* ---------- 저장하기: 바뀌면 몇 초 안에, 화면을 끌 때는 바로 ---------- */
let timer = 0, busy = null, stopped = false, onMoved = () => {};
export const whenMoved = (fn) => { onMoved = fn; };
const later = (ms = 4000) => { if (!timer && !stopped && save.who) timer = setTimeout(() => { timer = 0; push(); }, ms); };
onTouch(() => later());
function moved(reset) { if (stopped) return; stopped = true; clearTimeout(timer); lock(); onMoved(reset); }
async function write(opts) {
  const who = save.who, sig = sigOf(save), next = { rev: link.rev + 1, by: run, sig, ok: !!link.ok }, before = link;
  flush(); keepLink(next);
  /* 서버는 한 사람에 40,000글자까지 받아요. 잰 크기가 없는 도감 칸은 max를 빼서 짧게 보내요 (읽을 때 0이 돼요) */
  const seen = Object.fromEntries(Object.entries(save.seen).map(([id, v]) => [id, v.max ? v : { n: v.n }]));
  try { await call('save_island', { p_code: codeOf(who), p_data: { ...save, seen, rev: next.rev, by: run } }, opts); if (link === next) keepLink({ ...next, ok: true }); cloud.state = 'on'; cloud.at = Date.now(); }
  catch (e) { if (link === next) keepLink(before); throw e; }
}
export function push() {
  if (busy) return busy.then(() => push());
  if (stopped || !save.who || sigOf(save) === link.sig) return Promise.resolve(true);
  busy = (async () => {
    try { const d = await load(codeOf(save.who)); if (!same(d, link)) { moved(wiped(d, link)); return false; } if (stopped) return false; await write(); return true; }
    catch (e) { console.warn('island save', e); cloud.state = 'off'; later(20000); return false; }
    finally { busy = null; }
  })();
  return busy;
}
/* 화면이 닫히는 중에는 확인할 틈이 없어서 한 번에 보내요 */
function leave() { if (stopped || busy || !save.who || cloud.state !== 'on' || sigOf(save) === link.sig) return; write({ keepalive: true }).catch(() => { cloud.state = 'off'; }); }
/* 같은 캐릭터가 다른 화면에서 이어받았는지 확인해요 */
let checkedAt = 0;
export async function check() {
  if (stopped || busy || !save.who || Date.now() - checkedAt < 8000) return; checkedAt = Date.now();
  try { const d = await load(codeOf(save.who)); if (!busy && !same(d, link)) moved(wiped(d, link)); } catch { /* 다음에 다시 */ }
}
addEventListener('pagehide', leave);
document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); else check(); });
addEventListener('online', () => later(500));

/* ---------- 캐릭터 고르는 화면에 보여줄 기록 ---------- */
export async function peek(who) {
  let mine = readSlot(who), d = null; try { d = await load(codeOf(who)); if (wiped(d, readLink(who))) mine = null; } catch { /* 이 기기 기록만 보여요 */ }
  const s = d ? clean(d) : mine; if (s) trimCoins(s); return s && { name: s.name || CAST[who].name, coins: s.coins, at: s.at };
}
export async function switchCharacter() { await within(push(), 6000).catch(() => {}); flush(); lock(); forgetWho(); location.replace(location.pathname + location.search.replace(/([?&])who=[^&]*/, '$1')); }

