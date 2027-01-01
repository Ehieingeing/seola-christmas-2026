/* 비버 공방: 나뭇가지를 켜서 판자를, 꽃과 조개로 물감을 만들고, 우리 집 가구를 새 색으로 칠해요 */
import { plansOf, planOf, withPlan, ITEMS, WORKS, PAINTS, PAINT_LIST } from './data.js';
import { save, touch, addItem, spend, countOf, stockOf, useUp } from './save.js';
import { myHouse, setHome } from './net.js';
import { failText } from './places.js';
import { icon } from './icons.js';
import { row, tintId } from './dye.js';
import { el, btn, head, josa } from './panels.js';

export function createWorkshop({ panels, audio, tip, fromWhere }) {
  let view = 'plank', picked = null, tone = 0, working = false;
  const TABS = { plank: '판자', paint: '물감', dye: '가구 칠하기' };
  const tabs = () => el('div', 'tabs', Object.entries(TABS).map(([k, name]) => { const b = el('button', `tab${view === k ? ' on' : ''}`, name); b.type = 'button'; b.setAttribute('aria-pressed', String(view === k)); b.addEventListener('click', () => { view = k; audio.paper(); panels.show(k === 'dye' ? 'dye' : 'works', k); }); return b; }));

  /* ---------- 판자와 물감 ---------- */
  const most = (id) => Math.min(...Object.entries(WORKS[id][0]).map(([x, n]) => Math.floor(stockOf(x) / n)));
  function make(id, times) {
    const [need, out] = WORKS[id]; times = Math.min(times, most(id)); if (times < 1) { audio.nibble(); return; }
    Object.entries(need).forEach(([x, n]) => useUp(x, n * times)); for (let i = 0; i < times * out; i++) addItem(id);
    const s = save.seen[id] = save.seen[id] || { n: 0, max: 0 }; s.n += times * out; touch(); audio[id === 'plank' ? 'rustle' : 'splash'](); setTimeout(() => audio.pick(), 180);
    panels.redraw('works', { said: `${ITEMS[id].name} ${times * out}${id === 'plank' ? '장을 켰어요!' : '통을 만들었어요!'}` });
  }
  panels.add('works', (arg) => {
    const said = arg && arg.said; if (typeof arg === 'string') view = arg; if (view === 'dye') view = 'plank';
    const ids = Object.keys(WORKS).filter((id) => (id === 'plank') === (view === 'plank'));
    panels.fill(...head('비버 공방', said || (view === 'plank' ? '나뭇가지를 켜서 판자를 만들어요. 판자는 가구를 만들 때 써요.' : '꽃과 조개, 도토리로 물감을 만들어요. 한 통으로 가구 하나를 칠해요.')), tabs(), el('p', 'hint', '집 보관 상자에 넣어 둔 재료도 쓸 수 있어요. 재료를 누르면 어디서 구하는지 알려 줘요.'),
      el('div', 'shop-list', ids.map((id) => {
        const [need, out] = WORKS[id], max = most(id), has = countOf(id), many = Math.min(10, max), one = btn('만들기', max ? 'green' : 'plain', () => make(id, 1)); one.disabled = !max;
        return el('div', `good work${max ? ' has' : ''}`, icon(id, 60), el('div', '', el('b', '', ITEMS[id].name, out > 1 ? el('small', '', ` 한 번에 ${out}통`) : null, has ? el('small', '', ` ${has}개 있음`) : null), el('div', 'needs', Object.entries(need).map(([x, n]) => { const s = el('button', stockOf(x) >= n ? 'ok' : '', icon(x, 24), `${ITEMS[x].name} ${Math.min(stockOf(x), n)}/${n}`); s.type = 'button'; s.addEventListener('click', () => { audio.pop(); tip(fromWhere(x), 4200); }); return s; }))),
          el('div', 'work-go', one, max > 1 ? btn(`${many * out}${id === 'plank' ? '장' : '통'}`, 'plain', () => make(id, many)) : null));
      })));
  });

  /* ---------- 가구 칠하기 ---------- */
  const rows = (h) => plansOf(h.data).flatMap(([up, label, p]) => p.items.filter((q) => !ITEMS[q[0]].art).map((q) => ({ q, up, label })));      /* 그림은 칠하지 않아요 */
  const same = (a, b) => a && b && a.up === b.up && a.q.join() === b.q.join(), colorName = (c) => (c ? PAINTS[PAINT_LIST[c - 1]][0] : '원래 색');
  async function brush(c) {
    const h = myHouse(); if (working || !h || !picked) return; const list = (planOf(h.data, picked.up) || h.data).items, at = list.findIndex((q) => q.join() === picked.q.join()), id = c ? `p-${PAINT_LIST[c - 1]}` : null; if (at < 0) return;
    if (id && !spend(id)) { audio.nibble(); return; } working = true;
    const q = row(...picked.q.slice(0, 4), c, picked.q[5]), items = list.map((x, i) => (i === at ? q : x)), r = await setHome(withPlan(h.data, picked.up, { items })); working = false;
    if (r !== 'ok') { if (id) addItem(id); audio.nibble(); panels.redraw('dye', { said: failText(r) }); return; }
    picked = { q, up: picked.up }; tone = 0; audio.splash(); setTimeout(() => audio.pick(), 200); panels.redraw('dye', { said: c ? `${josa(ITEMS[q[0]].name, '을', '를')} ${josa(colorName(c), '으로', '로')} 칠했어요! 집에 가서 구경해 보세요.` : `${josa(ITEMS[q[0]].name, '을', '를')} 원래 색으로 되돌렸어요.` });
  }
  panels.add('dye', (arg) => {
    view = 'dye'; const h = myHouse(), said = arg && arg.said, all = h ? rows(h) : [], i = all.findIndex((x) => same(x, picked)); if (i < 0) { picked = null; tone = 0; }
    const top = [...head('비버 공방', said || '물감 한 통으로 우리 집 가구 하나를 새로 칠해요.'), tabs()];
    if (!all.length) { panels.fill(...top, el('p', 'empty', h ? '아직 집에 놓은 가구가 없어요. 인테리어에서 가구를 먼저 놓아 보세요!' : '아직 집이 없어요. 집을 짓고 가구를 놓은 다음 다시 오세요!')); return; }
    const now = picked ? picked.q[4] || 0 : 0, show = tone || now, paints = PAINT_LIST.map((key, n) => { const c = n + 1, has = countOf(`p-${key}`), b = el('button', `pot${tone === c ? ' on' : ''}${has ? '' : ' none'}`, el('span', ''), el('small', '', PAINTS[key][0]), el('i', '', String(has))); b.type = 'button'; b.firstChild.style.background = PAINTS[key][1]; b.setAttribute('aria-label', `${PAINTS[key][0]} 물감, ${has}통 있음`); b.setAttribute('aria-pressed', String(tone === c)); b.addEventListener('click', () => { tone = tone === c ? 0 : c; audio.pop(); panels.redraw('dye'); }); return b; });
    const has = tone ? countOf(`p-${PAINT_LIST[tone - 1]}`) : 0, go = btn('칠하기', has && tone !== now ? 'green' : 'plain', () => brush(tone)); go.disabled = !has || tone === now;
    panels.fill(...top,
      picked ? el('div', 'dye-now', icon(tintId(picked.q[0], show), 116), el('div', '', el('b', '', ITEMS[picked.q[0]].name), el('p', '', tone && tone !== now ? has ? `${josa(colorName(tone), '으로', '로')} 칠하면 이런 모습이에요` : `${colorName(tone)} 물감이 없어요. 물감 칸에서 만들 수 있어요` : now ? `지금은 ${colorName(now)}이에요` : '아래에서 색을 골라 보세요'), el('div', 'dye-go', go, now ? btn('원래 색으로', 'plain', () => brush(0)) : null))) : el('p', 'hint', '먼저 칠할 가구를 골라 주세요. 칠한 가구를 가방에 다시 넣으면 원래 색으로 돌아가요.'),
      picked ? el('div', 'pots', paints) : null,
      el('div', 'bag-grid dye-list', all.map((x) => { const b = el('button', `cell${same(x, picked) ? ' on' : ''}`, icon(tintId(x.q[0], x.q[4]), 64), h.data.lv > 1 ? el('i', '', x.label) : null); b.type = 'button'; b.title = ITEMS[x.q[0]].name; b.setAttribute('aria-label', ITEMS[x.q[0]].name); b.setAttribute('aria-pressed', String(same(x, picked))); b.addEventListener('click', () => { picked = x; tone = 0; audio.paper(); panels.redraw('dye'); }); return b; })));
  });
}
