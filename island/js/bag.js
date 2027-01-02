/* 가방과 팔기, 집 보관 상자: 종류별 탭으로 묶어 보고, 여러 개를 골라서 한꺼번에 팔거나 옮겨요 */
import { ITEMS, ISLAND, TOWN, HOME, BOX, isKeepsake, wingItems } from './data.js';
import { save, slots, countOf, spend, inBox, putIn, takeOut } from './save.js';
import { world, myHouse } from './net.js';
import { tiny } from './perch.js';
import { isTank } from './tanks.js';
import { icon } from './icons.js';
import { el, btn, head, josa, won } from './panels.js';
import { givable } from './paintings.js';
import { MEANING } from './vases.js';

/* [탭, 이름, 담는 종류]. 벽지와 바닥은 인테리어에서만 보여요 */
const GROUPS = [
  ['food', '먹거리', ['fruit', 'crop', 'food', 'grocery']], ['fish', '물고기', ['river', 'pond', 'sea', 'reef', 'deep', 'etc']], ['nature', '자연', ['forest', 'beach', 'flower', 'mix', 'ranch']], ['bug', '곤충', ['bug']],
  ['fossil', '화석·돌', ['fossil', 'rock']], ['relic', '수집품', ['bone', 'relic', 'modern', 'plant', 'arbor']], ['wear', '꾸미개', ['wear']], ['decor', '가구', ['decor']], ['seed', '재료', ['mat', 'flake', 'seed', 'sapling'], '재료와 씨앗']
];
/* 보관 상자에 넣는 탭: 가방에서 칸을 차지하는 종류만 */
const PACKED = ['food', 'fish', 'nature', 'bug', 'fossil'];
/* 탭을 정하지 않은 새 종류는 자연 탭에 보여요 */
const groupOf = (id) => { const i = GROUPS.findIndex((g) => g[2].includes(ITEMS[id].kind)); return i < 0 ? 2 : i; }, kindNo = (id) => { const g = GROUPS[groupOf(id)]; return g[2].indexOf(ITEMS[id].kind); };
const SHOWN = [...TOWN.museum.takes, ...TOWN.aquarium.takes].filter((k) => k !== 'food' && k !== 'dino'), DISHES = new Set(wingItems('food'));
/* 박물관이나 수족관에 아직 없는 것. 공룡 뼈는 그 공룡이 아직 안 섰으면, 요리는 식품관에 없으면 */
const wanted = (id) => (ITEMS[id].art ? givable(save.met, ITEMS[id], id) : SHOWN.includes(ITEMS[id].kind) || !!ITEMS[id].dino || DISHES.has(id)) && !world.museum[ITEMS[id].dino || id];

/* 식물원에 심을 꽃과 나무 모종. 상점에서 모두 고르기를 눌러도 팔지 않게 남겨 둬요 */
const isSprout = (id) => ['plant', 'arbor', 'seed', 'sapling'].includes(ITEMS[id].kind);

/* on: { price(id), hot(), purse(), eat(id), wear(id), place(id), cook(), where(id), tools(), coins(n), goal(), pop(), coin(), paper() } */
export function createBag({ show, bodyEl, on }) {
  let tab = 'all', cur = null, said = ''; const chosen = new Map(); let sellTab = 'all';
  const mine = () => [...new Set([...save.bag.map((b) => b.id), ...Object.keys(save.stash)])].filter((id) => ITEMS[id] && !['paper', 'floor'].includes(ITEMS[id].kind) && countOf(id) > 0).map((id) => [id, countOf(id)]).sort(([a], [b]) => groupOf(a) - groupOf(b) || kindNo(a) - kindNo(b) || ITEMS[a].name.localeCompare(ITEMS[b].name, 'ko'));
  /* 다시 그려도 보던 자리에 그대로 */
  const draw = (...kids) => { const y = bodyEl.scrollTop; show(...kids); bodyEl.scrollTop = y; };
  const focus = (id) => { const c = id && bodyEl.querySelector(`.cell[data-id="${id}"]`); if (c) c.focus({ preventScroll: true }); };

  /* only: 이 탭들만 보여요 */
  function tabs(list, now, go, only) {
    const row = el('div', 'tabs bag-tabs'); if (only) row.classList.add('few');
    [['all', '전체'], ...GROUPS].forEach(([id, name]) => { if (only && id !== 'all' && !only.includes(id)) return; const has = id === 'all' || list.some(([i]) => GROUPS[groupOf(i)][0] === id), t = el('button', `tab${id === now ? ' on' : ''}${has ? '' : ' none'}`, name); t.type = 'button'; t.setAttribute('aria-pressed', String(id === now)); t.addEventListener('click', () => { on.pop(); go(id); bodyEl.scrollTop = 0; }); row.append(t); });
    return row;
  }
  function cells(list, make) {
    return GROUPS.filter((g, i) => list.some(([id]) => groupOf(id) === i)).map((g) => { const own = list.filter(([id]) => GROUPS[groupOf(id)] === g); return el('section', 'bag-part', el('h3', '', g[3] || g[1], el('small', '', `${own.length}가지`)), el('div', 'bag-grid', own.map(([id, n]) => make(id, n)))); });
  }
  function cell(id, n, cls, label, pick) {
    const c = el('button', `cell ${cls}`, icon(id, 52), n > 1 ? el('i', '', String(n)) : null); c.type = 'button'; c.dataset.id = id; c.title = ITEMS[id].name; c.setAttribute('aria-label', label); c.addEventListener('click', pick); return c;
  }

  /* ---------- 가방 ---------- */
  function bag() {
    const all = mine(), list = tab === 'all' ? all : all.filter(([id]) => GROUPS[groupOf(id)][0] === tab), used = save.bag.length, max = slots(); if (cur && !list.some(([id]) => id === cur)) cur = null;
    const bar = el('div', 'room', el('span', '', `가방 ${used} / ${max}칸`), el('div', 'gauge', (() => { const f = el('i', used >= max ? 'full' : ''); f.style.width = `${Math.min(100, used / max * 100)}%`; return f; })()));
    draw(...head('가방'), bar, tabs(all, tab, (id) => { tab = id; cur = null; bag(); }),
      ...cells(list, (id, n) => { const worn = ITEMS[id].kind === 'wear' && save.wear[ITEMS[id].slot] === id; return cell(id, n, `${id === cur ? 'on' : ''}${worn ? ' worn' : ''}`, `${ITEMS[id].name} ${n}개${worn ? ', 쓰고 있어요' : ''}`, () => { on.pop(); cur = cur === id ? null : id; bag(); focus(id); }); }),
      list.length ? null : el('p', 'hint', all.length ? '이 종류는 아직 없어요.' : '아직 비어 있어요. 나무를 흔들거나 바닷가를 걸어 보세요!'),
      tab === 'all' ? on.tools() : null, cur ? detail(cur) :  el('p', 'hint', '누르면 설명과 할 수 있는 일이 나와요. 수집품, 꾸미개, 가구, 재료와 씨앗은 가방 칸을 차지하지 않아요. 칸이 모자라면 집에 놓은 보관 상자에 넣어 두세요.'));
    if (cur) pop(cur, doings(cur));
  }
  /* 고른 물건 바로 옆에 뜨는 단추 */
  function pop(id, acts) {
    const c = bodyEl.querySelector(`.cell[data-id="${id}"]`), part = c && c.closest('.bag-part'); if (!part || !acts.length) return; const p = el('div', 'cell-pop', el('b', '', ITEMS[id].name), el('div', 'btns', acts)); part.append(p);
    const a = part.getBoundingClientRect(), q = c.getBoundingClientRect(), z = a.width / part.offsetWidth || 1, mid = (q.left - a.left + q.width / 2) / z, x = Math.max(0, Math.min(part.offsetWidth - p.offsetWidth, mid - p.offsetWidth / 2)); p.style.left = `${x}px`; p.style.setProperty('--tip', `${mid - x}px`); p.style.top = `${(q.bottom - a.top) / z + 10}px`;
    /* 아래쪽 설명에 가리면 그만큼 올려서 보여요. 더 올릴 수 없으면 물건 위쪽에 떠요 */
    const foot = bodyEl.querySelector('.bag-foot'), low = () => p.getBoundingClientRect().bottom + 10 - Math.min(innerHeight, foot ? foot.getBoundingClientRect().top + 8 : innerHeight); if (low() > 0) bodyEl.scrollTop += low() / z; if (low() > 2) { p.classList.add('up'); p.style.top = `${(q.top - a.top) / z - p.offsetHeight - 13}px`; }
  }
  const act = (name, fn, cls = 'green') => btn(name, cls, fn);
  /* 그 물건으로 할 수 있는 일. on.spots: 놓을 수 있는 곳 [[단추 이름, 어디]] */
  function doings(id) {
    const it = ITEMS[id], k = it.kind, worn = k === 'wear' && save.wear[it.slot] === id;
    return [it.art ? act('그림 보기', () => on.look(id)) : null, k === 'food' ? act('먹기', () => on.eat(id)) : null, k === 'wear' ? act(worn ? '벗기' : '쓰기', () => { on.wear(id); bag(); focus(id); }) : null, ...on.spots(id).map(([name, to], i) => act(name, () => on.place(id, to), i || to === 'hide' ? 'plain' : 'green')), k === 'seed' ? act('심는 법', () => on.where(id)) : null, k === 'grocery' ? act('요리하기', on.cook) : null, MEANING[id] ? act('꽃꽂이', () => on.vase(id)) : null, isKeepsake(id) ? act('전시 자리', () => on.where(id)) : null, on.canGive(id) ? act('선물하기', () => on.gift(id), 'plain') : null].filter(Boolean);
  }
  function detail(id) {
    const it = ITEMS[id], k = it.kind, acts = save.bag.some((b) => b.id === id) ? [act('하나 버리기', () => { spend(id); on.paper(); bag(); focus(id); }, 'plain')] : [];
    return el('div', 'bag-foot', el('div', 'detail', icon(id, 64), el('div', '', el('b', '', it.name), el('p', '', it.note), el('div', 'facts', it.price && !['wear', 'decor', 'seed', 'sapling', 'grocery'].includes(k) ? el('span', 'price', icon('coin', 22), won(it.price)) : null, tiny(id) ? el('em', '', '탁자 위에 올릴 수 있어요') : null, MEANING[id] ? el('em', '', `꽃말: ${MEANING[id]}`) : null, isTank(id) && id !== 'fishbowl' ? el('em', '', '집 안에 놓고 물고기를 골라요') : null, wanted(id) ? el('em', '', '아직 박물관에 없어요') : null)), acts.length ? el('div', 'btns', acts) : null));
  }

  /* ---------- 상점에서 팔기 ---------- */
  /* 팔 수 있는 것: 가방에 든 것 모두, 수집품은 전시된 것이거나 하나 남기고 남는 것 */
  const most = (id) => countOf(id) - (isKeepsake(id) && !ITEMS[id].dino && wanted(id) ? 1 : 0), forSale = () => mine().filter(([id]) => (isKeepsake(id) || save.bag.some((b) => b.id === id)) && most(id) > 0).map(([id]) => [id, most(id)]);
  function sell(fresh) {
    if (fresh) { chosen.clear(); cur = null; sellTab = 'all'; said = ''; }
    const all = forSale(); [...chosen].forEach(([id, n]) => { const m = all.find(([i]) => i === id); if (!m) chosen.delete(id); else if (n > m[1]) chosen.set(id, m[1]); }); if (!chosen.has(cur)) cur = null;
    const list = sellTab === 'all' ? all : all.filter(([id]) => GROUPS[groupOf(id)][0] === sellTab), hot = on.hot(), count = [...chosen.values()].reduce((a, b) => a + b, 0), sum = [...chosen].reduce((t, [id, n]) => t + on.price(id) * n, 0);
    /* 모두 고르기: 아직 박물관에 없는 것과 모종은 고르지 않아요. 팔고 싶으면 하나씩 눌러요 */
    const safe = ([id, n]) => (wanted(id) || isSprout(id) ? 0 : n), rest = list.filter((x) => safe(x) > 0 && !(chosen.get(x[0]) >= safe(x)));
    const parts = cells(list, (id, n) => { const k = chosen.get(id) || 0; return cell(id, n, `${k ? 'on pick' : ''}${id === hot ? ' hot2' : ''}${wanted(id) ? ' want' : ''}`, `${ITEMS[id].name} ${n}개, 하나에 ${on.price(id)}${k ? `, ${k}개 골랐어요` : ''}`, () => { on.pop(); said = ''; if (k) { chosen.delete(id); if (cur === id) cur = null; } else { chosen.set(id, n); cur = id; } sell(); focus(id); }); });
    const step = (d) => { const m = most(cur), n = Math.max(1, Math.min(m, chosen.get(cur) + d)); on.pop(); chosen.set(cur, n); sell(); }, pm = (t, label, d, off) => { const b = btn(t, 'plain pm', () => { step(d); const again = [...bodyEl.querySelectorAll('.pm')].find((x) => x.textContent === t); if (again) again.focus({ preventScroll: true }); }); b.disabled = off; b.setAttribute('aria-label', label); return b; };
    draw(...head('무엇을 팔까요?', said || '팔 것을 여러 개 고른 다음 한꺼번에 팔아요.'), on.purse(), el('div', 'hot', icon(hot, 34), el('span', '', `오늘은 ${josa(ITEMS[hot].name, '을', '를')} 두 배로 사요!`)),
      all.length ? tabs(all, sellTab, (id) => { sellTab = id; sell(); }, [...PACKED, 'relic']) : null, ...parts, all.length ? (list.length ? null : el('p', 'hint', '이 종류는 팔 것이 없어요.')) : el('p', 'hint', '팔 물건이 없어요. 섬을 돌며 모아 오세요!'),
      list.some(([id]) => wanted(id) || isSprout(id)) ? el('p', 'hint', `모두 고르기를 눌러도 ${[list.some(([id]) => wanted(id)) ? '별이 붙은 것(아직 박물관에 없어요)' : '', list.some(([id]) => isSprout(id)) ? '꽃과 나무 모종' : ''].filter(Boolean).join(', ')}은 고르지 않아요. 팔고 싶으면 하나씩 눌러 주세요.`) : null,
      all.length ? el('div', 'bag-foot', cur ? el('div', 'detail', icon(cur, 52), el('div', '', el('b', '', ITEMS[cur].name), el('div', 'facts', el('span', 'price', icon('coin', 22), won(on.price(cur))), wanted(cur) ? el('em', '', '아직 박물관에 없어요') : null)), most(cur) > 1 ? el('div', 'step', pm('−', '하나 덜 팔기', -1, chosen.get(cur) <= 1), el('b', '', `${chosen.get(cur)} / ${most(cur)}`), pm('+', '하나 더 팔기', 1, chosen.get(cur) >= most(cur))) : null) : null,
        el('div', 'sell-row', rest.length ? btn(sellTab === 'all' ? '모두 고르기' : `${GROUPS.find((g) => g[0] === sellTab)[1]} 모두 고르기`, 'plain', () => { on.pop(); said = ''; rest.forEach((x) => chosen.set(x[0], safe(x))); cur = null; sell(); }) : null, count ? btn('고르기 취소', 'plain', () => { on.pop(); chosen.clear(); cur = null; sell(); }) : null, (() => { const b = btn(count ? `고른 것 팔기 (${count}개 · ${won(sum)})` : '팔 것을 골라 주세요', 'green', trade); b.disabled = !count; return b; })())) : null);
  }
  function trade() {
    let sum = 0, n = 0; [...chosen].forEach(([id, k]) => { const p = on.price(id); if (spend(id, k)) { sum += p * k; n += k; } }); chosen.clear(); cur = null; if (!n) { sell(); return; }
    on.coins(sum); on.coin(); on.goal(); said = `${n}개를 팔고 ${ISLAND.coin} ${won(sum)}개를 받았어요!`; sell(); bodyEl.scrollTop = 0;
  }

  /* ---------- 집 보관 상자. way: 'in' 가방에서 넣기, 'out' 상자에서 꺼내기 ---------- */
  let way = 'out', boxTab = 'all';
  const gauge = (name, used, max) => el('div', 'room', el('span', '', `${name} ${used} / ${max}칸`), el('div', 'gauge', (() => { const f = el('i', used >= max ? 'full' : ''); f.style.width = `${Math.min(100, used / max * 100)}%`; return f; })()));
  function box(fresh) {
    const h = myHouse(), lv = h ? h.data.lv : 0, max = BOX[lv], into = way === 'in'; if (fresh) { chosen.clear(); cur = null; boxTab = 'all'; said = ''; if (fresh !== 'stay') way = save.box.length ? 'out' : 'in'; return box(); }
    const many = into ? countOf : inBox, all = [...new Set((into ? save.bag : save.box).map((b) => b.id))].map((id) => [id, many(id)]).sort(([a], [b]) => groupOf(a) - groupOf(b) || kindNo(a) - kindNo(b) || ITEMS[a].name.localeCompare(ITEMS[b].name, 'ko'));
    [...chosen].forEach(([id, n]) => { const m = many(id); if (!m) chosen.delete(id); else if (n > m) chosen.set(id, m); }); if (!chosen.has(cur)) cur = null;
    const list = boxTab === 'all' ? all : all.filter(([id]) => GROUPS[groupOf(id)][0] === boxTab), count = [...chosen.values()].reduce((a, b) => a + b, 0), same = [...new Set(save.bag.map((b) => b.id))].filter(inBox);
    const move = (pairs) => {
      let n = 0, left = 0; pairs.forEach(([id, k]) => { const got = into ? putIn(id, k, max) : takeOut(id, k); n += got; left += k - got; }); chosen.clear(); cur = null; if (n) on.paper(); else on.no();
      said = left ? `${n ? `${n}개를 옮겼어요. ` : ''}${into ? '상자' : '가방'}가 꽉 차서 ${left}개는 그대로 뒀어요.`.replace('가방가', '가방이') : into ? `${n}개를 상자에 넣었어요!` : `${n}개를 가방에 담았어요!`; box();
    };
    const turn = el('div', 'tabs box-way', [['out', '상자에서 꺼내기'], ['in', '가방에서 넣기']].map(([k, t]) => { const b = el('button', `tab${way === k ? ' on' : ''}`, t); b.type = 'button'; b.setAttribute('aria-pressed', String(way === k)); b.addEventListener('click', () => { if (way === k) return; way = k; on.pop(); box('stay'); bodyEl.scrollTop = 0; }); return b; }));
    const step = (d) => { const m = many(cur); on.pop(); chosen.set(cur, Math.max(1, Math.min(m, chosen.get(cur) + d))); box(); }, pm = (t, label, d, off) => { const b = btn(t, 'plain pm', () => { step(d); const again = [...bodyEl.querySelectorAll('.pm')].find((x) => x.textContent === t); if (again) again.focus({ preventScroll: true }); }); b.disabled = off; b.setAttribute('aria-label', label); return b; };
    const rest = list.filter(([id, n]) => chosen.get(id) !== n), go = btn(count ? `고른 것 ${into ? '넣기' : '꺼내기'} (${count}개)` : '옮길 것을 골라 주세요', 'green', () => move([...chosen])); go.disabled = !count;
    draw(...head('보관 상자', said || (into ? '가방에서 상자에 넣을 것을 골라 주세요.' : '상자에 넣은 재료는 꺼내지 않아도 만들기에 바로 쓸 수 있어요.')), gauge('상자', save.box.length, max), gauge('가방', save.bag.length, slots()), turn,
      into && same.length ? el('div', 'foot box-same', btn('상자에 있는 것과 같은 종류 한꺼번에 넣기', 'green', () => move(same.map((id) => [id, countOf(id)])))) : null,
      all.length ? tabs(all, boxTab, (id) => { boxTab = id; box(); }, PACKED) : null,
      ...cells(list, (id, n) => { const k = chosen.get(id) || 0; return cell(id, n, k ? 'on pick' : '', `${ITEMS[id].name} ${n}개${k ? `, ${k}개 골랐어요` : ''}`, () => { on.pop(); said = ''; if (k) { chosen.delete(id); if (cur === id) cur = null; } else { chosen.set(id, n); cur = id; } box(); focus(id); }); }),
      all.length ? (list.length ? null : el('p', 'hint', '이 종류는 없어요.')) : el('p', 'hint', into ? '가방이 비어 있어요. 섬을 돌며 모아 오세요!' : '상자가 비어 있어요. 가방에서 넣기를 눌러 보세요!'),
      el('p', 'hint', `${lv < 2 ? `집을 ${HOME.levels[lv + 1].name}으로 키우면 상자가 ${BOX[lv + 1]}칸이 돼요. ` : ''}수집품, 꾸미개, 가구, 재료와 씨앗은 가방 칸을 차지하지 않아서 넣지 않아도 돼요.`),
      el('div', 'foot', btn('상자 자리 옮기기', 'plain', () => on.shift())),
      all.length ? el('div', 'bag-foot', cur && many(cur) > 1 ? el('div', 'detail', icon(cur, 52), el('div', '', el('b', '', ITEMS[cur].name)), el('div', 'step', pm('−', '하나 덜 옮기기', -1, chosen.get(cur) <= 1), el('b', '', `${chosen.get(cur)} / ${many(cur)}`), pm('+', '하나 더 옮기기', 1, chosen.get(cur) >= many(cur)))) : null,
        el('div', 'sell-row', rest.length ? btn(boxTab === 'all' ? '모두 고르기' : `${GROUPS.find((g) => g[0] === boxTab)[1]} 모두 고르기`, 'plain', () => { on.pop(); said = ''; rest.forEach(([id, n]) => chosen.set(id, n)); cur = null; box(); }) : null, count ? btn('고르기 취소', 'plain', () => { on.pop(); chosen.clear(); cur = null; box(); }) : null, go)) : null);
  }
  /* 물건 고르기 (선물하기에서 써요): 탭과 칸. now: 보고 있는 탭 · go(탭) · pick(물건) */
  function chooser(now, go, pick) {
    const all = mine().filter(([id]) => on.canGive(id)), list = now === 'all' ? all : all.filter(([id]) => GROUPS[groupOf(id)][0] === now); if (!all.length) return [el('p', 'hint', '줄 만한 것이 없어요. 섬을 돌며 모아 오세요!')];
    return [tabs(all, now, go), ...cells(list, (id, n) => cell(id, n, '', `${ITEMS[id].name} ${n}개`, () => { on.pop(); pick(id); })), list.length ? null : el('p', 'hint', '이 종류는 아직 없어요.')];
  }
  return { chooser, bag: () => { cur = null; bag(); }, box: (x) => box(x || 'new'), sell: () => sell(true), look(id) { tab = GROUPS[groupOf(id)][0]; cur = id; } };
}
