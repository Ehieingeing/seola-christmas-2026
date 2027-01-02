/* 꽃꽂이 창: 꽃병을 고르고, 가진 꽃에서 세 송이를 꽂아요. 만들기의 네 번째 탭이에요 */
import { ITEMS, ISLAND } from './data.js';
import { save, stockOf, useUp, addItem } from './save.js';
import { VASES, STEMS, MEANING, vaseId, meaningOf } from './vases.js';
import { icon } from './icons.js';
import { el, btn, head, josa, won } from './panels.js';

/* coins(n) 솔방울 더하고 빼기 · made(id) 만든 다음 · place(id) 집에 놓기 · gift(id) 선물하기 */
export function createVasePage({ panels, audio, coins, made, place, gift }) {
  let v = 0, picks = [], done = null; const left = (id) => stockOf(id) - picks.filter((q) => q === id).length;
  const again = (said) => { const y = document.getElementById('modalBody').scrollTop; page(said); document.getElementById('modalBody').scrollTop = y; };
  function page(said) {
    picks = picks.filter((id, i) => picks.slice(0, i + 1).filter((q) => q === id).length <= stockOf(id)); const have = STEMS.filter((id) => stockOf(id) > 0), full = picks.length === 3, id = full ? vaseId(v, picks) : null, cost = VASES[v][1], poor = save.coins < cost;
    const pots = el('div', 'vase-pots', VASES.map(([name, c], i) => { const b = el('button', i === v ? 'on' : '', icon(`vs${i}`, 50), el('b', '', name), el('small', '', icon('coin', 15), won(c))); b.type = 'button'; b.setAttribute('aria-pressed', String(i === v)); b.addEventListener('click', () => { v = i; done = null; audio.pop(); again(); }); return b; }));
    const slot = (i) => { const f = picks[i], b = el('button', `vase-slot${f ? ' on' : ''}`, f ? icon(f, 46) : el('span', '', String(i + 1))); b.type = 'button'; b.disabled = !f; b.setAttribute('aria-label', f ? `${ITEMS[f].name} 빼기` : `${i + 1}번째 꽃 자리`); b.addEventListener('click', () => { picks.splice(i, 1); audio.paper(); again(); }); return b; };
    const view = done ? el('div', 'vase-view done', icon(done, 132), el('div', '', el('b', '', ITEMS[done].name), el('p', '', ITEMS[done].note), el('div', 'btns', btn('집에 놓기', 'green', () => place(done)), btn('선물하기', 'plain', () => gift(done)))))
      : el('div', 'vase-view', icon(id || `vs${v}`, 132), el('div', '', el('div', 'vase-slots', [0, 1, 2].map(slot)), el('p', '', full ? `꽃말: ${meaningOf(id)}` : `꽃을 ${3 - picks.length}송이 더 골라 주세요`), btn(poor ? '솔방울이 모자라요' : full ? '꽃병에 꽂기' : '꽃을 골라요', full && !poor ? 'green' : 'plain', () => {
        if (!full) { audio.nibble(); again('꽃 세 송이를 골라 주세요!'); return; } if (save.coins < cost) { audio.nibble(); again(`꽃병 값 ${ISLAND.coin} ${won(cost)}개가 모자라요.`); return; }
        picks.forEach((f) => useUp(f)); coins(-cost); addItem(id); picks = []; done = id; audio.fanfare(); made(id); page(`${josa(ITEMS[id].name, '을', '를')} 만들었어요!`); document.getElementById('modalBody').scrollTop = 0;
      })));
    const grid = have.length ? el('div', 'bag-grid vase-flowers', have.map((f) => { const n = left(f), b = el('button', `cell${picks.includes(f) ? ' on' : ''}`, icon(f, 50), el('i', '', String(n))); b.type = 'button'; b.title = `${ITEMS[f].name}: ${MEANING[f]}`; b.setAttribute('aria-label', `${ITEMS[f].name} ${n}송이, 꽃말 ${MEANING[f]}`); b.addEventListener('click', () => { done = null; if (picks.length > 2 || n < 1) { audio.nibble(); again(picks.length > 2 ? '꽃병이 꽉 찼어요. 꽂은 꽃을 누르면 빠져요.' : `${josa(ITEMS[f].name, '이', '가')} 더 없어요.`); return; } picks.push(f); audio.pick(); again(`${ITEMS[f].name}의 꽃말은 "${MEANING[f]}"`); }); return b; }))
      : el('p', 'empty', '가진 꽃이 없어요. 들판에서 줍거나 유리 온실에서 받아 오세요!');
    panels.fill(...head('만들기', said || '꽃 세 송이를 꽃병에 꽂아요. 집에 놓거나 친구에게 선물해 보세요.'), panels.craftTabs('vase'), view, el('p', 'vase-step', '꽃병 고르기'), pots, el('p', 'vase-step', '가진 꽃'), grid);
  }
  panels.add('vase', (flower) => { done = null; if (STEMS.includes(flower) && stockOf(flower)) picks = [flower]; page(); });
}
