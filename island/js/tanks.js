/* 우리 집 어항: 크기와 물, 넣은 물고기를 적는 법. 물고기는 잡아 본 친구(도감)에서 골라요. 하나도 없어지지 않아요.
   모양은 tankart.js, 헤엄과 화면 가득 보기는 hometank.js.
   집에 적어 둔 가구 한 줄의 여섯째 칸: '물.물고기.물고기...' (예: '0.clownfish.seahorse') */
import { ITEMS } from './data.js';

/* cap: 넣을 수 있는 가짓수 · max: 들어갈 수 있는 크기(물고기의 big) · x, y0, y1, z: 물이 담긴 자리(반폭, 아래, 위, 반깊이) · s: 물고기 크기 · rows: 헤엄치는 층 */
export const TANKS = {
  fishbowl: { cap: 1, max: .8, x: .2, y0: .36, y1: .8, z: .3, s: .46, rows: 1 },
  deskaqua: { cap: 4, max: 1, x: .64, y0: .7, y1: 1.5, z: .26, s: .46, rows: 2 },
  grandaqua: { cap: 8, max: 1.5, x: 1.36, y0: .82, y1: 2.12, z: .36, s: .56, rows: 3 },
  wallaqua: { cap: 16, max: 99, x: 2.82, y0: .5, y1: 2.92, z: .58, s: .64, rows: 4 }
};
export const isTank = (i) => Object.hasOwn(TANKS, i);
export const WATERS3 = [
  { name: '산호 바다', kinds: ['sea', 'reef'], where: '바다와 산호초', dip: '#4FB0DC' },
  { name: '맑은 강', kinds: ['river', 'pond'], where: '강과 연못', dip: '#4FB6A6' },
  { name: '깊은 바다', kinds: ['deep'], where: '깊은 바다', dip: '#22417F' }
];
const bigOf = (id) => ITEMS[id].big || .72;
export const fits = (i, look, id) => Object.hasOwn(ITEMS, id) && WATERS3[look].kinds.includes(ITEMS[id].kind) && bigOf(id) <= TANKS[i].max;
/* 적어 둔 글 → { look, fish } */
export function readTank(i, s) { const [a, ...l] = typeof s === 'string' ? s.split('.') : [], look = Math.min(2, Math.max(0, Math.round(Number(a)) || 0)); return { look, fish: isTank(i) ? [...new Set(l)].filter((id) => fits(i, look, id)).slice(0, TANKS[i].cap) : [] }; }
/* 처음 그대로(산호 바다, 빈 어항)면 아무것도 안 적어요 */
export const noteTank = (look, fish) => (look || fish.length ? [look, ...fish].join('.') : '');
export const tidyTank = (i, s) => { if (!s || !isTank(i)) return ''; const t = readTank(i, s); return noteTank(t.look, t.fish); };
