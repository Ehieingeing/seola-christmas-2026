/* 친구끼리 치는 장난의 규칙: 꿀밤, 이불, 낙서, 솔방울 슬쩍하기, 현상 수배, 사과.
   한 사람은 자기 공책에만 적고(내가 한 장난), 당한 쪽이 읽어 가요. 그래서 친구가 섬에 없어도 되고 서로 덮어쓰지 않아요. 저금한 솔방울은 건드리지 않아요
   읽은 번호는 내 기록의 met['pk:번호']에 남겨서, 솔방울이 두 번 오가지 않아요 */
import { ITEMS } from './data.js';
import { save, touch, flush } from './save.js';
import { share, bookOf, mine, others, jot } from './share.js';
import { WHO } from './mail.js';
import { newNo, trim } from './prankbook.js';
import { kday } from './weather.js';

/* bonk, draw: 자는 친구에게 하루에 몇 번 · swipe: 한 번에 가져오는 만큼 [적어도, 많아도] · fine: 들켰을 때 벌금 · guard: 반려동물 하트마다 도둑을 쫓아낼 확률
   score: 이만큼 모이면 수배 (잘못마다 crime 점) · days: 잘못을 세는 날 수 · trail: 발자국이 남는 날 수 · bounty: 수배된 친구에게 꿀밤을 때리면 */
export const RULE = { bonk: 3, draw: 3, swipe: [10, 30], fine: 20, guard: [0, .1, .2, .32, .45, .6], score: 3, days: 7, trail: 3, bounty: 30, boost: 5 };
export const CRIME = { swipe: 2, caught: 1, guard: 1, crop: 1 };
const DAY = 864e5, now = () => Date.now(), met = (k) => save.met[k] || 0, dayNo = () => Number(kday().replaceAll('-', ''));

export const calm = (who) => !!bookOf(who).calm;
export const setCalm = (on) => jot((d) => { d.calm = on ? 1 : 0; }, true);
/* 나에게 온 장난. 새것부터 */
export const incoming = () => others().flatMap((w) => bookOf(w).pr.filter((p) => p.to === save.who).map((p) => ({ ...p, by: w }))).sort((a, b) => b.at - a.at);
export const outgoing = () => mine().pr.slice().reverse();
/* 내가 한 장난 적기 */
export function prank(to, k, o = {}) { const p = { id: newNo(save.who), to, k, at: now(), ...o }; jot((d) => { if (!d.pr.some((q) => q.id === p.id)) { d.pr.push(p); d.pr = trim(d.pr); } }, true); return p; }

/* 자는 친구의 모습: 마지막으로 들어온 뒤에 친구들이 한 장난 */
export function looks(who) {
  const from = bookOf(who).on, list = WHO.flatMap((w) => bookOf(w).pr.filter((p) => p.to === who && p.at > from)).sort((a, b) => a.at - b.at), draw = list.filter((p) => p.k === 'draw').pop();
  return { bumps: Math.min(3, list.filter((p) => p.k === 'bonk').length), draw: draw ? draw.v : '', tuck: list.some((p) => p.k === 'tuck') };
}
/* 오늘 그 친구에게 이 장난을 몇 번 했는지 */
const today = (p) => new Date(p.at + 9 * 36e5).toISOString().slice(0, 10) === kday(), count = (who, k) => mine().pr.filter((p) => p.to === who && p.k === k && today(p)).length;
export const left = (who, k) => (k === 'tuck' ? (looks(who).tuck ? 0 : 1) : Math.max(0, RULE[k] - count(who, k)));
/* 슬쩍하기는 하루에 한 번뿐 */
export const swiped = () => met('sw:day') === dayNo();
export const useSwipe = () => { save.met['sw:day'] = dayNo(); touch(); flush(); };
export const guardOf = (who) => { const p = (bookOf(who).me || {}).pet; return p ? { ...p, odds: RULE.guard[p.h] || 0 } : null; };
/* 오늘 그 친구에게서 현상금을 이미 받았는지 보고, 안 받았으면 적어요 */
export function bounty(who) { if (!wanted(who) || met(`bt:${who}`) === dayNo()) return 0; save.met[`bt:${who}`] = dayNo(); touch(); return RULE.bounty; }

/* 새로 온 장난을 읽어요. 솔방울이 오가는 것은 여기서 한 번만 셈해요. coins: 가진 솔방울을 바꾸는 함수 */
export function settle(coins) {
  if (!share.ready || share.off) return { fresh: [], paid: [] };
  const fresh = incoming().filter((p) => !met(`pk:${p.id}`)).map((p) => { let c = 0; if (p.k === 'swipe') c = -Math.min(save.coins, p.n || 0); if (p.k === 'caught') c = p.n || 0; if (c) coins(c); save.met[`pk:${p.id}`] = 1 + (p.k === 'swipe' ? -c : 0); return { ...p, c }; });
  /* 내가 슬쩍한 것을 친구가 되찾아 갔으면 돌려줘요 */
  const paid = mine().pr.filter((p) => p.k === 'swipe' && !p.b && bookOf(p.to).got[p.id] && !met(`pb:${p.id}`)).map((p) => { const c = Math.min(save.coins, p.n || 0); if (c) coins(-c); save.met[`pb:${p.id}`] = 1; return { ...p, c }; });
  if (paid.length) { const ids = new Set(paid.map((p) => p.id)); jot((d) => { d.pr.forEach((p) => { if (ids.has(p.id)) p.b = 1; }); }); }
  /* 공책에서 지워진 옛 번호의 표시는 지워요 */
  const alive = new Set(WHO.flatMap((w) => bookOf(w).pr.map((p) => p.id))), old = Object.keys(save.met).filter((k) => /^p[kb]:/.test(k) && !alive.has(k.slice(3))); old.forEach((k) => { delete save.met[k]; });
  if (fresh.length || paid.length || old.length) { touch(); flush(); } return { fresh, paid };
}
/* 섬에 들어왔다고 적어요. 자는 동안의 낙서와 혹은 이때 지워져요 */
export const wake = () => { const t = now(); jot((d) => { d.on = Math.max(d.on, t); }); };

/* 범인을 쫓을 수 있는 발자국: 아직 못 되찾은 것 가운데 가장 새것 */
export const trail = () => incoming().find((p) => p.k === 'swipe' && p.n && now() - p.at < RULE.trail * DAY && met(`pk:${p.id}`) && !mine().got[p.id]) || null;
/* 그때 내 주머니에서 실제로 나간 만큼 */
export const lost = (p) => Math.max(0, met(`pk:${p.id}`) - 1);
export const recover = (p) => jot((d) => { d.got[p.id] = d.got[p.id] || now(); }, true);

/* ---------- 현상 수배 ---------- */
export function crimes(who) { const b = bookOf(who), from = Math.max(b.sorry, now() - RULE.days * DAY); return b.pr.filter((p) => CRIME[p.k] && p.at > from); }
export const wanted = (who) => crimes(who).reduce((t, p) => t + CRIME[p.k], 0) >= RULE.score;
export const posters = () => WHO.filter(wanted);
export const victims = (who) => [...new Set(crimes(who).map((p) => p.to))];
export const sorry = () => { const t = now(); jot((d) => { d.sorry = Math.max(d.sorry, t); }, true); };
export const cropName = (p) => (p.v && Object.hasOwn(ITEMS, p.v) ? ITEMS[p.v].name : '작물');
