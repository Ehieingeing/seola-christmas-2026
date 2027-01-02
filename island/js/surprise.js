/* 장난 상자를 여는 순간: 용수철 인형이 튀어나오거나 방귀 구름이 피어올라요. 끝나면 그다음으로 넘어가요 */
import { icon } from './icons.js';
import { el } from './panels.js';

const KIND = { jackbox: { pic: 'jackpop', text: '띠용!', sub: (n) => `${n}님의 장난 상자였어요!`, sound: 'boing', cls: 'jack' }, tootbox: { pic: 'tootpop', text: '뿌우우웅~', sub: (n) => `${n}님의 방귀 방석이었어요!`, sound: 'toot', cls: 'toot' } };
export function surprise(id, name, audio) {
  const q = KIND[id]; if (!q) return Promise.resolve();
  return new Promise((done) => {
    const box = el('button', `surprise ${q.cls}`, el('div', 'sp-pop', icon(q.pic, 260)), ...(q.cls === 'toot' ? [1, 2, 3].map((i) => el('div', `sp-puff p${i}`, icon(q.pic, 110))) : []), el('b', '', q.text), el('span', '', q.sub(name))); box.type = 'button'; document.body.append(box); audio[q.sound](); if (navigator.vibrate) navigator.vibrate([60, 40, 120]); let over = false;
    const end = () => { if (over) return; over = true; box.classList.add('bye'); setTimeout(() => { box.remove(); done(); }, 260); }; const ready = performance.now() + 700; box.addEventListener('click', () => { if (performance.now() > ready) end(); }); setTimeout(end, 2900); box.focus();
  });
}
