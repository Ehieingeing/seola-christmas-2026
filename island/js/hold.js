/* 길게 누르기: 놓여 있는 물건을 꾹 누르면 (마우스는 오른쪽 클릭도) 그 물건으로 할 수 있는 일이 바로 옆에 떠요.
   방금 한 일은 화면 아래 되돌리기로 제자리에 돌려놓아요 */
import { ITEMS, PATHS, FENCES, TOWN, BRIDGES, fixtureOf } from './data.js';
import { me, cropOf } from './net.js';
import { icon } from './icons.js';

const $ = (id) => document.getElementById(id), WAIT = 190, LONG = 330;

/* 놓여 있는 것의 이름과 그림 */
export function nameOf(h) {
  if (h.spot) return { icon: `t-${h.kind}`, name: ITEMS[`t-${h.kind}`].name.replace(' 묘목', '') };
  if (h.fix) return { icon: '', name: fixtureOf(h.id).name };
  const d = h.data, c = h.k === 'field' && cropOf(d);
  const said = { house: () => ({ icon: 'tent', name: h.o === me.id ? '우리 집' : `${h.n}네 집` }), site: () => ({ icon: d.f, name: TOWN[d.f].name }), bridge: () => ({ icon: `br${d.f}`, name: BRIDGES[d.f].name }), path: () => ({ icon: `path${d.s}`, name: PATHS[d.s].name }), fence: () => ({ icon: `fence${d.s}`, name: FENCES[d.s].name }),
    field: () => ({ icon: 'hoe', name: c ? `${ITEMS[d.c].name} 밭` : '빈 밭' }) }[h.k]; return said ? said() : { icon: d.i, name: ITEMS[d.i].name };
}

/* pick(x, y): 누른 곳의 물건 { p: 놓는 곳(places.js), h } 또는 null · acts(p, h): 더할 단추 [[이름, 하는 일]] · begin(p, h): 옮기기 시작 · mark(h): 고른 물건 밑에 동그라미 */
export function createHold({ audio, pick, acts, begin, ready, mark, onOpen }) {
  const box = $('holdMenu'), ring = $('holdRing'), toast = $('undo'); let on = false, timer = 0, late = 0, at = null, past = null;
  const button = (label, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = `btn ${cls}`; b.textContent = label; b.addEventListener('click', fn); return b; };
  function drop() { clearTimeout(timer); timer = 0; ring.hidden = true; at = null; }
  function close() { drop(); if (!on) return; on = false; box.hidden = true; }

  /* 누른 물건이 있으면 손가락 둘레에 동그라미가 차오르고, 다 차면 메뉴가 떠요 */
  function press(x, y, then) {
    drop(); at = { x, y };
    timer = setTimeout(() => { const t = pick(x, y); if (!t) { timer = 0; return; } ring.style.left = `${x}px`; ring.style.top = `${y}px`; ring.hidden = false; timer = setTimeout(() => { drop(); then(); open(t, x, y); }, LONG); }, WAIT);
  }
  function at_(x, y) { const t = pick(x, y); if (!t) return false; drop(); open(t, x, y); return true; }

  function open(t, x, y) {
    on = true; onOpen(); hideUndo(); audio.pop(); if (navigator.vibrate) { try { navigator.vibrate(14); } catch { /* 진동이 없는 기기 */ } } draw(t); box.hidden = false; mark(t.h, () => on);
    /* 누른 곳 위쪽에. 자리가 모자라면 아래쪽에 떠요 */
    const r = box.getBoundingClientRect(), w = innerWidth, top = y - r.height - 34; box.style.left = `${Math.max(10, Math.min(w - r.width - 10, x - r.width / 2))}px`; box.style.top = `${top > 64 ? top : Math.max(10, Math.min(innerHeight - r.height - 12, y + 40))}px`;
  }
  function draw({ p, h }) {
    const n = nameOf(h), list = [], own = h.spot || h.fix, by = h.spot ? h.thing : h.fix ? null : h, mine = p.inside || (h.spot ? h.own : h.fix ? true : h.o === me.id), sure = async (turn) => !p.sure || await p.sure.ask(h, turn), go = (fn) => () => { close(); if (ready()) fn(); };
    acts(p, h).forEach(([label, fn]) => list.push(button(label, 'plain', () => { close(); fn(); })));
    if (p.canMove(h)) list.unshift(button(h.k === 'house' ? '이사하기' : '옮기기', 'green', go(async () => { if (await sure()) begin(p, h); })));
    if (p.turns(h) && p.canMove(h)) list.splice(1, 0, button('돌리기', 'plain', async () => { if (!ready()) { close(); return; } if (!await sure(true)) return; box.classList.add('waiting'); const q = await p.spin(h); box.classList.remove('waiting'); if (q) offer(p, `${n.name} 방향을 돌렸어요`); if (on) { if (q) { draw({ p, h: q }); } else close(); } }));
    if (p.canErase(h)) list.push(button(p.keeps(h) ? '가방에 넣기' : '치우기', 'plain', go(async () => { audio.paper(); if (await p.erase(h)) offer(p, `${n.name}: ${p.keeps(h) ? '가방에 넣었어요' : '치웠어요'}`); })));
    const moved = h.fix || h.base ? h.thing : null, note = h.fix || h.base ? `처음부터 섬에 있던 거예요${moved && moved.o !== me.id ? `. ${moved.n}님이 옮겨 놓았어요` : ''}` : mine ? (h.k === 'house' ? '' : p.inside ? '' : list.length ? '내가 놓은 거예요' : p.whyNot(h)) : h.k === 'site' || h.k === 'bridge' ? `${by.n}님이 자리를 골랐어요` : h.k === 'house' ? '' : `${by ? by.n : '친구'}님이 ${h.spot || h.k === 'flower' ? '심었어요' : '놓았어요'}`;
    const art = n.icon ? icon(n.icon, 40) : null, text = document.createElement('div'), b = document.createElement('b'), s = document.createElement('p'), row = document.createElement('div'), head = document.createElement('div'); b.id = 'holdName'; b.textContent = n.name; s.textContent = note; text.append(b, ...(note ? [s] : [])); head.className = 'hold-top'; head.append(...(art ? [art] : []), text); row.className = 'btns'; row.append(...list); box.replaceChildren(head, ...(list.length ? [row] : []));
  }

  /* ---------- 되돌리기 쪽지: 잠깐 떠 있다가 사라져요 ---------- */
  let gone = 0;
  function hideUndo() { clearTimeout(gone); toast.hidden = true; toast.classList.remove('said'); past = null; }
  function offer(p, text) { hideUndo(); past = p; toast.firstElementChild.textContent = text; toast.hidden = false; gone = setTimeout(hideUndo, 7000); }
  toast.querySelector('button').addEventListener('click', async () => { const p = past; if (!p || !p.past.n) { hideUndo(); return; } clearTimeout(gone); close(); const said = await p.past.undo(); hideUndo(); if (said) { toast.firstElementChild.textContent = said; toast.hidden = false; toast.classList.add('said'); gone = setTimeout(hideUndo, 2600); } });
  document.addEventListener('pointerdown', (e) => { if (on && !box.contains(e.target) && e.target.id !== 'view' && !toast.contains(e.target)) close(); }, true);
  return { get on() { return on; }, press, openAt: at_, moved: (x, y) => { if (at && Math.hypot(x - at.x, y - at.y) >= 9) drop(); }, drop, close, offer, hideUndo, async undo() { if (!past) return false; toast.querySelector('button').click(); return true; } };
}
