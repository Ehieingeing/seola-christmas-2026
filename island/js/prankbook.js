/* 나눠 보는 공책(share.js)에 적힌 장난 기록을 살펴서 받아요. 쓰는 곳은 pranks.js. 다른 파일을 불러오지 않아서 어디서든 먼저 쓸 수 있어요
   pr: 내가 한 장난 { id, to: 누구에게, k: 무엇, n: 솔방울, v: 낙서나 물건, at, b: 훔친 솔방울을 돌려줬으면 1 } · got: 내가 발자국을 따라가 되찾은 번호
   calm: 장난 안 받기 · on: 마지막으로 섬에 들어온 때 (그 뒤의 장난만 자는 모습에 남아요) · sorry: 마지막으로 사과한 때 */
export const PRANKS = ['bonk', 'tuck', 'draw', 'swipe', 'caught', 'guard', 'crop', 'boo'], KEEP = 60;
const WHO = ['seola', 'puppy', 'bird'], NO = /^[spb][0-9a-z]{6,10}-[0-9a-z]{4}$/, obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), when = (v) => (Number.isFinite(v) && v > 0 && v < 1e14 ? v : 0);
export const newNo = (who) => `${who[0]}${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6).padEnd(4, '0')}`;
export function tidyPranks(d) {
  const seen = new Set();
  return {
    pr: trim((Array.isArray(d.pr) ? d.pr : []).map(obj).filter((p) => typeof p.id === 'string' && NO.test(p.id) && !seen.has(p.id) && seen.add(p.id) && WHO.includes(p.to) && PRANKS.includes(p.k) && when(p.at)).map((p) => ({ id: p.id, to: p.to, k: p.k, at: p.at, ...(Number.isInteger(p.n) && p.n > 0 && p.n <= 30 ? { n: p.n } : {}), ...(typeof p.v === 'string' && /^[a-z0-9]{1,20}$/.test(p.v) ? { v: p.v } : {}), ...(p.b === 1 ? { b: 1 } : {}) }))),
    got: Object.fromEntries(Object.entries(obj(d.got)).filter(([k, v]) => NO.test(k) && when(v)).slice(-40)), calm: d.calm === 1 ? 1 : 0, on: when(d.on), sorry: when(d.sorry)
  };
}
/* 너무 길어지면 솔방울이 오가지 않은 옛 장난부터 지워요 */
export function trim(list) {
  let over = list.length - KEEP; if (over <= 0) return list; const light = new Set(list.filter((p) => !['swipe', 'caught', 'crop'].includes(p.k)).slice(0, over).map((p) => p.id)); over -= light.size;
  return list.filter((p) => !light.has(p.id)).slice(Math.max(0, over));
}
