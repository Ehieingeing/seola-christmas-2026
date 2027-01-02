/* 가구 위에 올려놓기와 옆벽에 걸기 (집 안에서만).
   저장은 예전과 똑같이 [이름, x, z, 방향, 색] 한 줄이에요. 작은 물건의 자리가 탁자 안쪽이면 그 탁자 위에 있는 것으로 봐요.
   벽에 거는 것은 방향이 0이면 뒷벽, 1이면 오른쪽 벽, 3이면 왼쪽 벽이에요 */
import { ITEMS, sizeOf, angleOf } from './data.js';

/* 탁자마다 [윗면 높이, 올려놓는 자리의 반폭, 반깊이, 가운데 z]. 반깊이가 'o'면 동그란 탁자 (반폭이 반지름) */
export const TOPS = {
  table: [.73, .5, .25], lowtable: [.405, .5, .25], desk: [.76, .5, .25], roundtable: [.68, .25, .25], drawer: [1.015, .25, 0, -.11], bookshelf: [1.76, .5, 0, -.16], wardrobe: [2, .5, 0, -.18], kotatsu: [.495, .5, .5], beaverbench: [.8, .75, 0, .08], beanshelf: [1.695, .5, 0, -.08], storagebox: [.8, .25, 0, -.06],
  teatable: [.695, .36, 'o'], crystaltable: [.766, .5, 'o'], icetable: [.737, .5, 'o'], berrytable: [.746, .5, 'o'], startable: [.704, .36, 'o'], sunfishtable: [.686, .36, 'o'], cafecounter: [1, 1, .25]
};
/* 올려놓을 수 있는 작은 물건. 탁자 위에서는 작아져요 */
const SMALL = new Set([...Object.keys(ITEMS).filter((i) => ITEMS[i].fig || ITEMS[i].cup || ITEMS[i].lucky), 'snowglobe', 'icelantern', 'sledcup', 'jackbox', 'tootbox', 'hangulblocks', 'shadowlamp', 'brushjar', 'capsulebox', 'stampset', 'flowerpot', 'fruitbasket', 'fishbowl', 'crystaltower', 'pumpkinlamp', 'cactus', 'bearplush', 'globe', 'octoplush', 'berrycushion', 'mushlamp', 'birthdaycake', 'luckypouch', 'minimill', 'millcup', 'fishcup', 'bugcup', 'lavalamp', 'pandaplush', 'fireflyjar', 'jellylamp', 'conchphone', 'crabclock', 'cicadaradio', 'pearlbox', 'stonefamily', 'carrotplush', 'meteorlamp', 'snailplanter', 'pufferbank', 'anglerlamp', 'dragonflyfan', 'snowflyglobe', 'guppyjar', 'planetlamp', 'starprojector', 'icelamp', 'coffeemaker', 'mixpot', 'yarnbasket', 'milkcan', 'goldnest', 'jadetoad']);
export const TINY = .68, tiny = (i) => SMALL.has(i) || !!(ITEMS[i] && ITEMS[i].vase), surface = (i) => !!TOPS[i];
const GAP = .44, near2 = (v) => Math.round(v * 100) / 100;

/* 탁자를 돌리기 전의 자리로 바꾸기 (local)와 되돌리기 (away) */
const local = (q, x, z) => { const a = angleOf(q[3]), dx = x - q[1], dz = z - q[2]; return [dx * Math.cos(a) + dz * Math.sin(a), dz * Math.cos(a) - dx * Math.sin(a)]; };
const away = (q, lx, lz) => { const a = angleOf(q[3]); return [near2(q[1] + lx * Math.cos(a) - lz * Math.sin(a)), near2(q[2] + lx * Math.sin(a) + lz * Math.cos(a))]; };
/* 이 자리를 차지하고 있는 탁자 */
function under(list, x, z, more = 0) { return list.find((q) => { if (!TOPS[q[0]]) return false; const [w, d] = sizeOf('decor', { i: q[0] }), [lx, lz] = local(q, x, z); return Math.abs(lx) < w / 2 - .04 + more && Math.abs(lz) < d / 2 - .04 + more; }) || null; }
/* 탁자 위의 물건들: 물건 한 줄 → { base: 탁자, y: 높이 } */
export function perched(list) { const out = new Map(), tops = list.filter((q) => TOPS[q[0]]); if (tops.length) list.forEach((q) => { const base = tiny(q[0]) && under(tops, q[1], q[2]); if (base) out.set(q, { base, y: TOPS[base[0]][0] }); }); return out; }
/* 탁자 위의 자리들 (탁자를 돌리기 전) */
function seats(i) { const [, w, d, oz = 0] = TOPS[i], out = [], n = 4; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const x = a * .25, z = b * .25; if (d === 'o' ? Math.hypot(x, z) <= w + .01 : Math.abs(x) <= w && Math.abs(z) <= d) out.push([x, z + oz]); } return out; }
const room4 = (others, x, z) => others.every((q) => Math.hypot(q[1] - x, q[2] - z) > GAP);

/* 물건을 든 채 가리킨 곳(x, z)에 탁자가 있으면, 그 위의 가장 가까운 빈자리. 없으면 null */
export function settle(list, x, z) {
  const base = under(list, x, z); if (!base) return null; const on = perched(list), others = list.filter((q) => on.has(q) && on.get(q).base === base), [lx, lz] = local(base, x, z);
  const best = (all) => all.map(([a, b]) => ({ d: Math.hypot(a - lx, b - lz), p: away(base, a, b) })).sort((a, b) => a.d - b.d); const all = best(seats(base[0]));
  return (all.find((s) => s.d < .55 && room4(others, ...s.p)) || all[0]).p;
}
/* 탁자 위에 놓아도 되는지. 탁자 위가 아니면 null */
export function testTop(list, x, z) {
  const base = under(list, x, z); if (!base) return null; const on = perched(list), others = list.filter((q) => on.has(q) && on.get(q).base === base), ok = room4(others, x, z);
  return { ok, why: ok ? '' : '위에 놓인 물건과 겹쳐요', cells: [[x, z, .5, .5, ok]], y: TOPS[base[0]][0], on: ITEMS[base[0]].name };
}
/* 탁자를 옮기거나 돌리면 위의 물건도 같이 가요: [예전 줄, 새 줄] 짝 */
const turnOf = (r) => (r % 4) * 2 + (r > 3 ? 1 : 0), fromTurn = (n) => ((n % 8 + 8) % 8 >> 1) + ((n % 8 + 8) % 8 & 1 ? 4 : 0);
const riders = (list, base) => { const on = perched(list), id = base.join(); return list.filter((q) => on.has(q) && on.get(q).base.join() === id); };
export function carry(list, base, x, z, r) {
  const to = [base[0], x, z, r];
  return riders(list, base).map((q) => { const [lx, lz] = local(base, q[1], q[2]), [nx, nz] = away(to, lx, lz); return [q, [q[0], nx, nz, fromTurn(turnOf(q[3]) + turnOf(r) - turnOf(base[3])), ...q.slice(4)]]; });
}
/* 위에 무엇이 놓이면 원래 있던 접시와 찻잔은 치워요 (Kit의 bare) */
export const laden = (list) => new Set([...perched(list).values()].map((v) => v.base));
/* 미리보기에 같이 그릴, 탁자 위의 물건들 [이름, x, 높이, z, 각도, 색] */
export function load(list, base) { return riders(list, base).map((q) => { const [lx, lz] = local(base, q[1], q[2]); return [q[0], lx, TOPS[base[0]][0], lz, angleOf(q[3]) - angleOf(base[3]), q[4], q[5]]; }); }

/* ---------- 벽 ---------- */
export const sideOf = (r) => (r === 1 ? 1 : r === 3 ? -1 : 0);
/* 벽 장식을 그리는 자리. 옆벽에서는 책장을 펼치듯 살짝 앞을 봐요 */
const LEAN = .3;
export function hook(room, q) { const s = sideOf(q[3]), w = ITEMS[q[0]].w || 1; return s ? { p: [s * (room.w / 2 - .05 - Math.sin(LEAN) * w / 2), 0, q[2]], ry: -s * (Math.PI / 2 - LEAN) } : { p: [q[1], 0, -room.d / 2 + .03], ry: 0 }; }
/* 벽에 걸어도 되는지. stair: 계단이 시작되는 x (없으면 0), front: 계단이 끝나는 z */
export function testWall(room, list, i, x, z, r, { stair = 0, front = 0, up = false, gates = [] } = {}) {
  const s = sideOf(r), w = ITEMS[i].w || 1, at = s ? z : x, half = (s ? room.d : room.w) / 2, n = Math.max(1, Math.round(w / .5)), size = w / n, cells = []; let why = '';
  const rest = list.filter((q) => ITEMS[q[0]].wall && sideOf(q[3]) === s).map((q) => ({ at: s ? q[2] : q[1], w: ITEMS[q[0]].w || 1 }));
  for (let j = 0; j < n; j++) {
    const c = at - w / 2 + (j + .5) * size, bad = Math.abs(c) > half - .2 ? '벽에 닿아요' : stair && (s ? s > 0 && !up && c < front + 1 : c > stair) ? '계단 자리예요' : s < 0 && gates.some((g) => g.side < 0 && Math.abs(g.z - c) < g.w / 2 + .2) ? '문 자리예요' : rest.some((q) => Math.abs(q.at - c) < (q.w + size) / 2 - .06) ? '다른 벽 장식과 겹쳐요' : '';
    if (bad && !why) why = bad; cells.push(s ? [s * (room.w / 2 - .25), c, .5, size, !bad] : [c, z, size, .5, !bad]);
  }
  return { ok: !why, why, cells };
}

/* ---------- 가리키기 ---------- */
/* o, d: 눈에서 가리킨 쪽으로 뻗은 선. 벽 장식은 세 벽 가운데 닿는 곳, 작은 물건은 눈에 보이는 탁자 위 */
export function reach(room, list, i, { o, d }) {
  const W = room.w / 2, D = room.d / 2, when = (v, at) => (v ? at / v : -1);
  if (ITEMS[i].wall) {
    const hits = [['back', d.z < 0 ? when(d.z, -D - o.z) : -1], ['left', d.x < 0 ? when(d.x, -W - o.x) : -1], ['right', d.x > 0 ? when(d.x, W - o.x) : -1], ['floor', d.y < 0 ? when(d.y, -o.y) : -1]].filter((h) => h[1] > 0 && (h[0] === 'back' || h[0] === 'floor' || o.z + d.z * h[1] < D + 1)).sort((a, b) => a[1] - b[1])[0];
    if (!hits) return null; let [name, t] = hits; const x = o.x + d.x * t, z = o.z + d.z * t; if (name === 'floor') name = x < .8 - W ? 'left' : x > W - .8 ? 'right' : 'back';
    return { x, z, r: { back: 0, right: 1, left: 3 }[name] };
  }
  if (!tiny(i) || d.y > -.02) return null;
  const tops = list.filter((q) => TOPS[q[0]]).sort((a, b) => b[2] - a[2]);
  for (const q of tops) { const t = (TOPS[q[0]][0] - o.y) / d.y, x = o.x + d.x * t, z = o.z + d.z * t; if (under([q], x, z, .06)) { const p = settle(list, ...clampTo(q, x, z)); if (p) return { x: p[0], z: p[1] }; } }
  return null;
}
const clampTo = (q, x, z) => { const [w, d] = sizeOf('decor', { i: q[0] }), [lx, lz] = local(q, x, z), c = (v, m) => Math.max(-m, Math.min(m, v)); return away(q, c(lx, w / 2 - .08), c(lz, d / 2 - .08)); };
/* 화면에서 누른 것: 탁자 위의 물건과 옆벽에 건 것은 바닥 자리로는 알 수 없어서 눈에 보이는 네모로 찾아요 */
export function overAt(room, list, px, py, project) {
  const on = perched(list), found = [];
  const box = (pts, pad) => { const ps = pts.map((p) => project(...p)); if (ps.some((p) => !p.ahead)) return false; const xs = ps.map((p) => p.x), ys = ps.map((p) => p.y); return px > Math.min(...xs) - pad && px < Math.max(...xs) + pad && py > Math.min(...ys) - pad && py < Math.max(...ys) + pad; };
  list.forEach((q) => {
    const it = ITEMS[q[0]], up = on.get(q); if (up) { const h = Math.min(it.tall || 1, 1.5) * TINY; if (box([[q[1] - .22, up.y, q[2]], [q[1] + .22, up.y, q[2]], [q[1], up.y + h, q[2]]], 2)) found.push([q[2], q]); return; }
    if (it.wall && sideOf(q[3])) { const k = hook(room, q), w = (it.w || 1) / 2, c = Math.cos(k.ry) * w, s = Math.sin(k.ry) * w; if (box([[k.p[0] - c, 1.2, k.p[2] + s], [k.p[0] + c, 2.6, k.p[2] - s]], 5)) found.push([q[2], q]); }
  });
  return found.sort((a, b) => b[0] - a[0]).map((f) => f[1])[0] || null;
}
