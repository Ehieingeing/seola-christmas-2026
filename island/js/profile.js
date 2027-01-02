/* 나눠 보는 공책에 적힌 주민 소개를 살펴서 받아요 (share.js). 쓰는 곳은 people.js. 다른 파일을 불러오지 않아서 어디서든 먼저 쓸 수 있어요 */
export const SAY = 24, SORT_KEYS = ['fish', 'bug', 'bird', 'old', 'green', 'food', 'sky', 'made'];
export const sayOf = (t) => [...String(t || '').replace(/\s+/g, ' ').trim()].slice(0, SAY).join('');
export function tidyMe(v) {
  if (!v || typeof v !== 'object') return null; const n = (q, m) => (Number.isInteger(q) && q >= 0 && q <= m ? q : 0), id = (q) => (typeof q === 'string' && /^[a-z0-9]{2,12}$/.test(q) ? q : ''), got = {}; SORT_KEYS.forEach((k) => { got[k] = n(v.got && v.got[k], 999); });
  return n(v.all, 2000) ? { all: n(v.all, 2000), got, pet: v.pet && ['dog', 'cat'].includes(v.pet.k) ? { k: v.pet.k, l: n(v.pet.l, 3), n: [...String(v.pet.n || '')].slice(0, 8).join('').trim() || (v.pet.k === 'dog' ? '멍멍이' : '야옹이'), h: n(v.pet.h, 5) } : null, tt: id(v.tt), say: sayOf(v.say), pal: id(v.pal), cups: n(v.cups, 99), ti: n(v.ti, 99) } : null;
}
