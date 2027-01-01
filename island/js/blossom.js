/* 꽃 섞어 피우기: 내가 심은 꽃 두 송이가 나란히 있으면 다음 날 옆자리에 새 꽃이 피어요. 전날 물을 주면 훨씬 잘 피어요.
   어떤 꽃이 나오는지는 farmlife.js의 MIXED, 여기는 하루에 한 번 피우는 일과 물 주기예요 */
import { ITEMS, FLOWERS } from './data.js';
import { MIX, mixOf, isNewMix } from './farmlife.js';
import { save, touch } from './save.js';
import { me, world, addThing } from './net.js';
import { dayNo } from './trip.js';
import { josa } from './panels.js';

const roll = (...n) => { let h = 2166136261; for (const c of n.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0); }, MOST = 80;
const AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];

/* env: { audio, bits, tip, note, town, pos, player(), ready(), pour(t, n) } */
export function createBlossom(env) {
  const { audio, bits, tip, note, town, pos } = env; let pairs = [], spots = [], shine = [], busy = false;
  const met = () => save.met, twin = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) <= MIX.near;
  const mine = () => [...world.things.values()].filter((t) => t.k === 'flower' && t.o === me.id && !t.temp && FLOWERS.includes(t.data.i)).sort((a, b) => a.id - b.id);
  /* 나란히 있는 두 송이씩 짝지어요. 한 송이는 짝이 하나예요. 새 꽃이 나오는 짝을 먼저 맺어요 */
  function match() {
    const list = mine(), all = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (twin(list[i], list[j])) all.push([list[i], list[j]]);
    const used = new Set(), pick = (two) => { if (used.has(two[0]) || used.has(two[1])) return false; used.add(two[0]); used.add(two[1]); return true; }, fresh = (q) => isNewMix(q[0].data.i, q[1].data.i);
    return [...all.filter(fresh).filter(pick), ...all.filter((q) => !fresh(q)).filter(pick)].slice(0, MOST / 2);
  }
  const thirsty = (t) => met()[`fw:${t.id}`] !== dayNo();
  function look() {
    const was = pairs.length; pairs = match();
    spots = pairs.flat().map((t) => ({ x: t.x, z: t.z, h: 1, r: 1.3, weak: true, label: '꽃에 물 주기', on: () => !!save.kit && thirsty(t), run: () => water(t) }));
    if (pairs.length > was && seen && (met().fh || 0) < 3 && pairs.some(([a, b]) => thirsty(a) && thirsty(b))) { met().fh = (met().fh || 0) + 1; touch(); setTimeout(() => tip('꽃 두 송이가 나란히 섰어요! 물을 주면 내일 옆에 새 꽃이 필지도 몰라요', 5200), 900); } seen = true;
  }
  let seen = false;
  function water(t) {
    const list = pairs.flat().filter((q) => thirsty(q) && Math.hypot(q.x - t.x, q.z - t.z) < 4); if (!list.length) return; const d = dayNo(); audio.splash(); env.player().hop(.3); list.forEach((q) => { met()[`fw:${q.id}`] = d; env.pour(q, list.length > 6 ? 8 : 16); }); touch();
    tip(list.length > 1 ? `꽃 ${list.length}송이가 촉촉해졌어요! 내일 옆에 새 꽃이 필지도 몰라요` : '꽃이 촉촉해졌어요! 내일 옆에 새 꽃이 필지도 몰라요', 3800);
  }
  /* 하루에 한 번, 어제부터 나란히 있던 짝들이 새 꽃을 피워요 */
  async function bloom() {
    if (busy || !env.ready()) return; const d = dayNo(), m = met(), last = m.fb || 0, all = pairs.flat(), ids = new Set(all.map((t) => `${t.id}`)); let dirty = false;
    Object.keys(m).forEach((k) => { if (/^f[sw]:/.test(k) && !ids.has(k.slice(3))) { delete m[k]; dirty = true; } }); all.forEach((t) => { if (!m[`fs:${t.id}`]) { m[`fs:${t.id}`] = d; dirty = true; } });
    if (last === d) { if (dirty) touch(); return; } m.fb = d; touch(); if (!last) return;
    busy = true; const grown = []; let full = 0;
    for (const [a, b] of pairs.slice()) {
      if (grown.length >= MIX.max) break; if (m[`fs:${a.id}`] >= d || m[`fs:${b.id}`] >= d) continue; const fresh = isNewMix(a.data.i, b.data.i), wet = [a, b].some((t) => (m[`fw:${t.id}`] || 0) >= last), n = roll(d, a.id, b.id); if (n % 100 >= (wet ? MIX.wet : MIX.dry) * (fresh ? 1 : .5)) continue;
      const i = mixOf(a.data.i, b.data.i, n >>> 8), place = [a, b].flatMap((t) => AROUND.map(([x, z]) => [t.x + x, t.z + z])).find(([x, z]) => Math.hypot(x - pos.x, z - pos.z) > .6 && town.test('flower', { i }, x, z, 0).ok); if (!place) { full++; continue; }
      if (await addThing('flower', { i }, place[0], place[1]) === 'ok') grown.push({ i, x: place[0], z: place[1] });
    }
    busy = false; if (!grown.length) { if (full) tip('꽃 둘레에 빈 자리가 있어야 새 꽃이 필 수 있어요', 4200); return; }
    const names = [...new Set(grown.map((g) => ITEMS[g.i].name))], first = grown.filter((g) => !save.seen[g.i]); grown.forEach((g) => { const s = save.seen[g.i] = save.seen[g.i] || { n: 0, max: 0 }; s.n++; }); touch(); shine = grown.map((g) => ({ ...g, t: 0 })); audio.fanfare();
    [...new Set(first.map((g) => g.i))].forEach((i) => note(i, `${ITEMS[i].name} 새로 발견!`)); tip(`밤사이 꽃밭에 ${josa(names.join(', '), '이', '가')} 피었어요! 반짝이는 곳에 가 보세요`, 5600);
  }
  let at = 0, next = 0;
  return {
    get spots() { return spots; }, look, bloom, get pairs() { return pairs; },
    update(dt, clock) {
      if (clock > at) { at = clock + 3; if (!pairs.length && !seen) look(); bloom(); }
      if (!shine.length || clock < next) return; next = clock + .22; shine = shine.filter((g) => { g.t += .22; if (Math.hypot(g.x - pos.x, g.z - pos.z) < 1.6 && g.t > 2) return false; return g.t < 300; });
      shine.forEach((g) => { if (Math.abs(g.x - pos.x) < 22) bits.add([g.x + (Math.random() - .5) * .8, .3 + Math.random() * .7, g.z + (Math.random() - .5) * .5], [0, .5, 0], ['#FFE27A', '#FFFDF6', '#F58FB0'][Math.floor(Math.random() * 3)], { life: 1, size: .8, gravity: -.2 }); });
    }
  };
}
