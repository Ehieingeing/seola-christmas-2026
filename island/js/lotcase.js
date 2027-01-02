/* 곰실 상점 안의 3일 특별전 진열대: 지금 차례의 세 가지를 작게 줄여 올려놓아요. 팔린 자리에는 '팔렸어요' 팻말이 서요 */
import { rect } from '../../js/paper.js';
import { ITEMS, sizeOf } from './data.js';
import { DECOR } from './decor.js';
import { MOVE } from './lux.js';
import { world } from './net.js';
import { special } from './limited.js';

const GOLD = '#F2C14B', C = { bucket: 'crayon' }, FONT = { font: '"Single Day"', weight: 400 }, X = 1.55, Z = .78;
/* 자리: [x, z, 받침 높이] 뒤가 높고 앞이 낮아요 */
const SPOT = [[-.42, .2, .5], [0, -.34, .78], [.42, .2, .5]];

export function specialCase({ k, c, names, icons, moving, room }) {
  const s = special(); if (!s.list.length) return;
  k.cyl(.9, .96, .3, '#8E3350', { p: [X, .15, Z], n: 30, ...C }).cyl(.84, .84, .03, '#F9D3DE', { p: [X, .31, Z], n: 30, ...C }); [.1, .27].forEach((y) => k.ring(.93 - y * .08, .025, GOLD, { p: [X, y, Z], r: [Math.PI / 2, 0, 0], n: 34, ...C }));
  /* 물건이 둘이면 앞에 둘, 하나면 가운데에 */
  const spots = s.list.length === 3 ? SPOT : s.list.length === 2 ? [SPOT[0], SPOT[2]] : [SPOT[1]];
  s.list.forEach((id, i) => {
    const [dx, dz, y] = spots[i], x = X + dx, z = Z + dz; k.cyl(.27, .3, y - .32, '#FFF4E2', { p: [x, (y + .32) / 2, z], n: 18, ...C }).cyl(.3, .3, .03, GOLD, { p: [x, y, z], n: 20, ...C });
    if (world.sold[id]) { k.stick([x, y, z], [x, y + .2, z], .015, '#8C5E3C', { n: 5 }).sheet(rect(.46, .22), '#FFF8E6', { t: .03, p: [x, y + .18, z + .01], r: [0, 0, .07], wobble: 0 }); names.push(['팔렸어요', .4, x, y + .29, z + .05, { size: 84, color: '#D9434F', ...FONT }]); return; }
    if (ITEMS[id].kind !== 'decor') { icons.push([id, x, y + .03, z, .5]); return; }
    const [w, d] = sizeOf('decor', { i: id }), q = Math.min(.56 / Math.max(w, d), .62 / (ITEMS[id].tall || 1)); k.push([x, y + .015, z], [0, 0, 0], q); DECOR[id](k); k.pop(); if (MOVE[id]) moving.push({ m: MOVE[id], x, y: y + .015, z, s: q, ry: 0 });
  });
  k.stick([X, .3, Z - .74], [X, 1.72, Z - .74], .035, '#8C5E3C', { n: 7 }).sheet(rect(1.5, .44), '#8E3350', { t: .07, p: [X, 1.5, Z - .72], wobble: 0, ...C }).sheet(rect(1.38, .33), '#FFF8E6', { t: .05, p: [X, 1.555, Z - .67], wobble: 0 });
  names.push([`3일 특별전`, 1.28, X, 1.725, Z - .63, { size: 76, color: '#8E3350', ...FONT }]); c.round(X, Z, .9);
  room.spots.push({ aisle: 'lux', x: X, z: Z + .55, h: 1.9, r: 1.35, label: '3일 특별전 보기' });
}
