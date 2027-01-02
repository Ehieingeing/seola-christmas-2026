/* 친구가 심은 나무나 친구가 옮겨 놓은 바위를 옮기기 전에 한 번 묻는 창: 누가 놓았는지, 정말 옮길지.
   같은 물건은 이번에 접속한 동안 한 번만 물어요 (그사이 다른 친구가 또 옮겼으면 다시 물어요) */
import { CAST } from '../../js/config.js';
import { me } from './net.js';
import { nameOf } from './hold.js';
import { josa } from './panels.js';

export function createSure({ audio }) {
  const yes = new Set(), back = document.createElement('div'); let answer = null, before = null; back.className = 'sure'; back.hidden = true; document.body.append(back);
  /* 나무와 처음부터 있던 물건만. 아무도 건드리지 않았거나 내가 놓은 것이면 묻지 않아요 */
  const by = (h) => { const t = h.spot || h.fix ? h.thing : null; return t && !t.temp && t.o !== me.id ? t : null; }, keyOf = (t) => `${t.id}|${t.o}`;
  const needs = (h) => { const t = by(h); return !!t && !yes.has(keyOf(t)); };
  function done(ok) { if (!answer) return; const f = answer; answer = null; back.hidden = true; if (before && before.isConnected) before.focus({ preventScroll: true }); audio[ok ? 'pop' : 'paper'](); f(ok); }
  const button = (label, cls, ok) => { const b = document.createElement('button'); b.type = 'button'; b.className = `btn ${cls}`; b.textContent = label; b.addEventListener('click', () => done(ok)); return b; };
  function ask(h, turn) {
    if (!needs(h)) return Promise.resolve(true); if (answer) return Promise.resolve(false);
    const t = by(h), planted = h.spot && !h.base, name = nameOf(h).name, card = document.createElement('div'), top = document.createElement('div'), text = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'), row = document.createElement('div');
    b.id = 'sureName'; b.textContent = `${t.n}님이 ${planted ? '심은' : '옮겨 놓은'} ${josa(name, '이에요', '예요')}`; p.id = 'sureText'; p.textContent = turn ? '정말 돌릴까요?' : planted ? `정말 옮길까요? 옮겨도 ${t.n}님 나무예요.` : '정말 옮길까요?';
    text.append(b, p); top.className = 'hold-top'; top.append(Object.assign(new Image(52, 52), { src: CAST[t.v].src, alt: '', className: 'sure-face' }), text); row.className = 'btns'; row.append(button(turn ? '돌리기' : '옮기기', 'green', true), button('그대로 두기', 'plain', false));
    card.className = 'hold-menu sure-card'; card.setAttribute('role', 'alertdialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'sureName'); card.setAttribute('aria-describedby', 'sureText'); card.append(top, row);
    before = document.activeElement; back.replaceChildren(card); back.hidden = false; audio.pop(); row.firstElementChild.focus({ preventScroll: true });
    return new Promise((f) => { answer = (ok) => { if (ok) yes.add(keyOf(t)); f(ok); }; });
  }
  /* 창이 떠 있는 동안에는 섬이 글쇠를 받지 않아요. Tab과 Enter, Space는 단추가 받아요 */
  addEventListener('keydown', (e) => { if (!answer) return; e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); done(false); } else if (e.code === 'Tab') { e.preventDefault(); const l = [...back.querySelectorAll('button')]; l[(l.indexOf(document.activeElement) + 1) % l.length].focus(); } else if (e.repeat) e.preventDefault(); }, true);
  back.addEventListener('click', (e) => { if (e.target === back) done(false); });
  return { needs, ask, get on() { return !!answer; } };
}
