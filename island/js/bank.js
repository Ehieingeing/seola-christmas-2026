/* 종이섬 은행: 저금과 이자, 친구에게 이체하기의 규칙. 화면과 기계 모양은 atm.js
   저금: 캐릭터 기록(save.met)의 PASSBOOK 다섯 칸에 적어요. 5일마다 이자가 3% 붙고, 그 사이에 넣거나 찾은 돈은 통장에 있던 시간만큼만 쳐요.
   이체: 캐릭터마다 한 권씩인 이체 장부(island_saves의 BANK…)에 보낸 사람만 적고, 받는 쪽이 읽어 가요. 그래서 친구끼리 덮어쓸 일이 없어요.
   - 보낼 때: 솔방울을 빼면서 'wo:받는이:번호'를 내 기록에 남기고, 장부에 적힌 걸 확인하면 지워요. 중간에 끊겨도 같은 번호로 다시 적어서 두 번 가지 않아요
   - 받을 때: 받은 번호를 'wi:번호'로 남겨서 두 번 받지 않아요. 받았다고 내 장부에도 적어 주면, 보낸 쪽이 그 줄을 정리해요 */
import { TEXT } from './data.js';
import { save, here, touch, flush, locked, PASSBOOK } from './save.js';
import { live, line, myName, serverNow, world } from './net.js';
import { call } from './sync.js';
import { WHO } from './mail.js';
import { clockNow } from './weather.js';

/* rate: 한 번에 붙는 이자 · days: 며칠마다 · min, max: 한 번에 이체할 수 있는 만큼 · wait: 친구가 아직 안 받은 이체를 몇 건까지 · gift: 은행 개설 기념으로 캐릭터마다 한 번 넣어 주는 솔방울 */
export const BANK = { rate: .03, days: 5, min: 10, max: 20000, wait: 20, memo: 20, gift: 500 };
const SPAN = BANK.days * 864e5, FULL = 9999999, KEEP = 30, OLD = 40 * 864e5;
const M = () => save.met, [SUM, FROM, TILL, GROWN, PAID, GIFT] = PASSBOOK;
/* 이자는 서버 시계로 재요. 기기 시계를 돌려도 그대로예요 */
const now = () => (world.mode === 'shared' ? serverNow() * 1000 : clockNow());
export const bankOpen = () => world.mode !== 'offline';

/* ---------- 저금 ---------- */
/* 시간이 t까지 흐른 통장. grown: 5일을 꽉 채운 것으로 쳤을 때의 저금 (이자의 밑돈) */
export function ripen(q, t) {
  const r = { ...q, got: 0 }; if (!r.from || t <= r.till) return r;
  while (t >= r.from + SPAN) { const end = r.from + SPAN; r.grown += r.sum * (end - r.till) / SPAN; const i = Math.min(Math.floor(r.grown * BANK.rate + 1e-9), FULL - r.sum); r.grown = Math.max(0, r.grown - i / BANK.rate); r.sum += i; r.got += i; r.from = r.till = end; if (!r.sum) { r.from = r.till = r.grown = 0; return r; } }
  r.grown += r.sum * (t - r.till) / SPAN; r.till = t; return r;
}
const read = () => ({ sum: Math.floor(M()[SUM] || 0), from: M()[FROM] || 0, till: M()[TILL] || 0, grown: M()[GROWN] || 0, paid: M()[PAID] || 0 });
function write(r) { const empty = !r.sum && r.grown * BANK.rate < 1; M()[SUM] = r.sum; M()[FROM] = empty ? 0 : r.from; M()[TILL] = empty ? 0 : r.till; M()[GROWN] = empty ? 0 : Math.round(r.grown * 1e4) / 1e4; M()[PAID] = r.paid + r.got; touch(); }
/* 5일이 찼으면 이자를 넣어요. 넣은 만큼 돌려줘요 */
export function settle() { if (!bankOpen()) return 0; const r = ripen(read(), now()); if (r.got) write(r); return r.got; }
/* 통장 보기. left: 다음 이자까지 남은 때(ms), next: 이대로 두면 그때 붙는 이자 */
export function passbook() { const r = bankOpen() ? ripen(read(), now()) : { ...read(), got: 0 }, left = r.from ? Math.max(0, r.from + SPAN - Math.max(r.till, now())) : 0; return { sum: r.sum, paid: r.paid + r.got, left, next: r.from ? Math.floor((r.grown + r.sum * left / SPAN) * BANK.rate + 1e-9) : 0 }; }
const shift = (n) => { const t = now(), r = ripen(read(), t); if (!r.from) r.from = r.till = t; r.sum += n; write(r); };
/* 개설 기념 선물: 캐릭터마다 한 번만 통장에 넣어요. 넣은 만큼 돌려줘요 */
export function openGift() { if (!bankOpen() || locked() || M()[GIFT]) return 0; M()[GIFT] = 1; shift(BANK.gift); flush(); return BANK.gift; }
/* 넣기와 찾기: 'ok' · 'short' 모자람 · 'offline' 시계를 못 맞춤. coins는 가진 솔방울을 바꾸는 함수 */
export function putMoney(n, coins) { if (!bankOpen()) return 'offline'; n = Math.floor(n); if (!(n > 0) || n > save.coins || passbook().sum + n > FULL) return 'short'; coins(-n); shift(n); flush(); return 'ok'; }
export function takeMoney(n, coins) { if (!bankOpen()) return 'offline'; n = Math.floor(n); if (!(n > 0) || n > passbook().sum) return 'short'; shift(-n); coins(n); flush(); return 'ok'; }

/* ---------- 이체 장부 ---------- */
const codeOf = (who) => `${here ? 'TBNK' : 'BANK'}${who.toUpperCase()}`.padEnd(12, '2');
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
const NO = /^(seola|puppy|bird)-[0-9a-z]{6,10}-[0-9a-z]{4}$/, atOf = (id) => parseInt(id.split('-')[1], 36) || 0;
/* 받은 내용은 늘 한 번 걸러요. out: 보낸 이체 { id, to, n: 보낸 이름, c: 솔방울, m: 한마디 } · got: 내가 받은 이체 번호 */
function tidy(raw, who) {
  const d = raw && typeof raw === 'object' ? raw : {}, seen = new Set();
  return { out: (Array.isArray(d.out) ? d.out : []).filter((q) => q && typeof q === 'object' && typeof q.id === 'string' && NO.test(q.id) && q.id.startsWith(`${who}-`) && !seen.has(q.id) && seen.add(q.id) && WHO.includes(q.to) && q.to !== who && Number.isInteger(q.c) && q.c >= BANK.min && q.c <= BANK.max).map((q) => ({ id: q.id, to: q.to, n: line(q.n, TEXT.name) || '친구', c: q.c, m: line(q.m, BANK.memo) })), got: (Array.isArray(d.got) ? d.got : []).filter((id) => typeof id === 'string' && NO.test(id)).slice(-200) };
}
const load = async (who) => tidy(await within(call('load_island', { p_code: codeOf(who) }), 7000), who);
const books = Object.fromEntries(WHO.map((w) => [w, { out: [], got: [] }])), memos = new Map(); let ready = false, run = Promise.resolve(), busy = null;
const others = () => WHO.filter((w) => w !== save.who), took = (id) => !!M()[`wi:${id}`];
/* 장부에 아직 못 적은 이체 */
const pending = () => Object.keys(M()).filter((k) => k.startsWith('wo:')).map((key) => { const [, to, id] = key.split(':'); return { key, to, id, c: M()[key] }; }).filter((q) => NO.test(q.id) && q.id.startsWith(`${save.who}-`) && others().includes(q.to));
const arrivedAt = (q) => books[q.to].got.includes(q.id);
/* 나에게 온 이체와 내가 보낸 이체. 새것부터 */
export function dealings() {
  const mine = books[save.who].out, wait = pending().filter((q) => !mine.some((o) => o.id === q.id)).map((q) => ({ ...q, m: memos.get(q.id) || '' }));
  return [...mine.map((q) => ({ ...q, way: 'out', done: arrivedAt(q) })), ...wait.map((q) => ({ ...q, way: 'out', wait: true })), ...others().flatMap((w) => books[w].out.filter((q) => q.to === save.who && took(q.id)).map((q) => ({ ...q, way: 'in', by: w })))].map((q) => ({ ...q, at: atOf(q.id) })).sort((a, b) => b.at - a.at);
}

/* 내 장부 고쳐 적기: 못 적은 이체를 적고, 받았다는 표시를 남겨요. 한 번에 하나씩, 여러 번 해도 결과가 같아요 */
function post() {
  const job = async () => {
    const who = save.who; if (!who || locked()) return false; const jobs = pending(), b = await load(who); if (save.who !== who || locked()) return false;
    const sent = jobs.filter((q) => !b.out.some((o) => o.id === q.id)); sent.forEach((q) => b.out.push({ id: q.id, to: q.to, n: myName(), c: q.c, m: memos.get(q.id) || '' }));
    /* 친구가 받은 옛 이체는 서른 줄만 남겨요. 아직 안 받은 것은 지우지 않아요 */
    const size = b.out.length, old = b.out.filter(arrivedAt).sort((p, q) => atOf(q.id) - atOf(p.id)).slice(KEEP).map((q) => q.id); b.out = b.out.filter((q) => !old.includes(q.id));
    const got = ready ? others().flatMap((w) => books[w].out.filter((q) => q.to === who && took(q.id)).map((q) => q.id)) : b.got, news = got.join() !== b.got.join(); b.got = got;
    if (sent.length || news || size !== b.out.length) await within(call('save_island', { p_code: codeOf(who), p_data: { v: 1, bank: 1, out: b.out, got: b.got } }), 9000);
    if (save.who !== who) return false; books[who] = b; jobs.forEach((q) => { delete M()[q.key]; }); if (jobs.length) { touch(); flush(); [...new Set(jobs.map((q) => q.to))].forEach((w) => live.send('mail', { w })); } return true;
  };
  const p = run.then(job).catch((e) => { console.warn('island bank', e); return false; }); run = p; return p;
}

let arrived = () => {}, changed = () => {};
export const watchBank = (onArrive, onChange) => { arrived = onArrive; changed = onChange; };
/* 친구들 장부를 보고 나에게 온 것을 받아요 */
export function checkBank() {
  if (busy || !save.who || locked()) return busy || Promise.resolve();
  busy = (async () => {
    const who = save.who;
    try {
      const list = others(), got = await Promise.all(list.map(load)); if (save.who !== who || locked()) return; list.forEach((w, i) => { books[w] = got[i]; }); const first = !ready; ready = true;
      const fresh = list.flatMap((w) => books[w].out.filter((q) => q.to === who && !took(q.id)).map((q) => ({ ...q, by: w })));
      if (fresh.length) { const t = Date.now(); fresh.forEach((q) => { M()[`wi:${q.id}`] = t; }); arrived(fresh, first); touch(); flush(); }
      /* 장부에서 사라진 지 오래된 표시는 지워요 */
      const alive = new Set(list.flatMap((w) => books[w].out.map((q) => q.id))); Object.keys(M()).filter((k) => k.startsWith('wi:') && !alive.has(k.slice(3)) && Date.now() - M()[k] > OLD).forEach((k) => { delete M()[k]; touch(); });
      if (first || fresh.length || pending().length) await post();
    } catch (e) { console.warn('island bank', e); }
    changed();
  })().finally(() => { busy = null; });
  return busy;
}
/* 이체하기. from: 'hand' 가진 솔방울 · 'bank' 통장
   'ok' 보냄 · 'later' 연결이 끊겨서, 이어지면 저절로 보냄 · 'offline' 시작도 못 함(그대로예요) · 'short' 모자람 · 'many' 친구가 아직 안 받은 게 많음 */
export async function wire(to, n, memo, from, coins) {
  if (!others().includes(to) || !Number.isInteger(n) || n < BANK.min || n > BANK.max) return 'no'; const who = save.who;
  if (!bankOpen()) return 'offline'; try { const [b, q] = await Promise.all([load(who), load(to)]); if (save.who !== who || locked()) return 'offline'; books[who] = b; books[to] = q; } catch (e) { console.warn('island bank', e); return 'offline'; }
  if (books[who].out.filter((q) => q.to === to && !arrivedAt(q)).length + pending().length >= BANK.wait) return 'many';
  if (n > (from === 'bank' ? passbook().sum : save.coins)) return 'short';
  const id = `${who}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6).padEnd(4, '0')}`; memos.set(id, line(memo, BANK.memo));
  if (from === 'bank') shift(-n); else coins(-n); M()[`wo:${to}:${id}`] = n; touch(); flush();
  const ok = await post(); changed(); return ok && books[who].out.some((q) => q.id === id) ? 'ok' : 'later';
}
addEventListener('online', () => setTimeout(() => { if (pending().length) post().then(changed); }, 1500));
