/* 가구 칠하기: 가구에서 가장 넓은 색을 찾아서, 그 색과 닮은 종이만 물감 색으로 바꿔요. 밝고 어두운 차이는 그대로 둬요 */
import * as THREE from 'three';
import { PAINTS, PAINT_LIST } from './plenty.js';

const RGB = THREE.SRGBColorSpace, tmp = new THREE.Color(), SKIP = ['edge', 'snow'], family = {};
const hsl = (c) => c.getHSL({}, RGB), chroma = (q) => q.s * (1 - Math.abs(2 * q.l - 1));
const keyOf = (g) => { const a = g.attributes.color.array; return tmp.setRGB(a[0], a[1], a[2]).getHexString(RGB); };
function area(g) {
  const p = g.attributes.position.array; let sum = 0;
  for (let i = 0; i < p.length; i += 9) { const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2]; sum += Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) / 2; }
  return sum;
}
/* 칠할 종이 색들: { 색: 가장 넓은 색보다 얼마나 밝은지 } */
function familyOf(id, parts) {
  if (family[id]) return family[id]; const sum = {};
  parts.forEach((g) => { const key = keyOf(g); sum[key] = (sum[key] || 0) + area(g); });
  const l = Object.entries(sum).map(([key, a]) => { const q = hsl(tmp.set(`#${key}`)); q.key = key; q.c = chroma(q); q.a = a * (q.l > .93 || q.c < .06 ? .42 : q.l < .2 ? .5 : 1); return q; }).sort((a, b) => b.a - a.a), m = l[0]; if (!m) return {};
  const near = (q) => { const d = Math.abs(q.h - m.h), h = Math.min(d, 1 - d); return m.c > .1 ? q.c > .07 && h < .07 : q.c < .14 && Math.abs(q.l - m.l) < .3; };
  return (family[id] = Object.fromEntries(l.filter((q) => q === m || near(q)).map((q) => [q.key, q.l - m.l])));
}
/* 가구 하나를 그려요. c가 있으면 그 번호의 물감으로 칠해요 */
export function tinted(k, draw, id, c) {
  const name = PAINT_LIST[c - 1]; if (!name) { draw(k); if (draw.inside) draw.inside(k); return k; }
  const was = Object.fromEntries(Object.entries(k.buckets).map(([b, l]) => [b, l.length])); draw(k);
  const parts = Object.entries(k.buckets).filter(([b]) => !SKIP.includes(b)).flatMap(([b, l]) => l.slice(was[b] || 0)), fam = familyOf(id, parts), to = hsl(new THREE.Color(PAINTS[name][1]));
  parts.forEach((g) => { const d = fam[keyOf(g)]; if (d === undefined) return; const a = g.attributes.color.array; tmp.setHSL(to.h, to.s, Math.min(.975, Math.max(.1, to.l + d * .75)), RGB); for (let i = 0; i < a.length; i += 3) { a[i] = tmp.r; a[i + 1] = tmp.g; a[i + 2] = tmp.b; } });
  if (draw.inside) draw.inside(k); return k;
}
/* 집에 적어 둔 가구 한 줄 [이름, x, z, 방향, 색, 어항에 넣은 것(tanks.js)]. 칠하지 않았으면 색은 빼요 */
export const row = (i, x, z, r, c, f) => (f ? [i, x, z, r, c || 0, f] : c ? [i, x, z, r, c] : [i, x, z, r]);
export const tintId = (i, c) => (c ? `${i}~${c}` : i);
