/* 주말 대회 1등 사진: 1등 친구가 그날 잡은 가장 큰 것을 들고 찍어요. 대회장(contest.js)과 월요일 신문(news.js)에 걸려요.
   순위표는 지난 일주일만 알려 줘서, 본 적이 있는 1등은 내 기록(save.contest.wins)에 적어 두고 지난 신문에서도 보여줘요.
   캐릭터는 원래 손그림을 그대로 쓰고, 손만 물건 위에 한 번 더 올려서 쥔 것처럼 보이게 해요 */
import { CAST, PAPER } from '../../js/config.js';
import { CONTEST, ITEMS, WATERS } from './data.js';
import { save, touch } from './save.js';
import { KINDS, kindOf, winOf, days } from './champs.js';
import { bigCanvas } from './icons.js';

import { el, josa } from './panels.js';
export { kindOf };

const KEEP = 20, W = 520, H = 410, TAU = Math.PI * 2;
/* 낚시 대회의 물은 주마다 바뀌어요 */
export const waterOf = (day) => CONTEST.waters[Math.floor((Date.parse(day) / 864e5 + 3) / 7) % CONTEST.waters.length];
export const dayName = (d) => { const [, m, q] = d.split('-').map(Number); return `${m}월 ${q}일`; };

/* 순위표를 받을 때마다 끝난 대회의 1등을 적어 둬요 */
export function remember(ranks) {
  const mine = save.contest.wins || {}, next = { ...mine }; (ranks && ranks.last || []).forEach((l) => { const r = l.rows[0]; if (r && r.i && kindOf(l.d)) next[l.d] = { w: r.w, n: r.n, s: r.s, i: r.i }; });
  const kept = Object.fromEntries(Object.keys(next).sort().slice(-KEEP).map((d) => [d, next[d]])); if (JSON.stringify(kept) !== JSON.stringify(mine)) { save.contest.wins = kept; touch(); }
}
/* a일부터 b일까지의 1등 */
export const winsIn = (a, b) => days().filter((d) => d >= a && d <= b).map(winOf);
/* 대회마다 가장 최근 1등. 새 1등부터, 아직 1등이 없는 대회는 뒤에 */
export const champions = () => KINDS.map((k) => { const d = days().filter((q) => kindOf(q) === k).pop(); return d ? winOf(d) : { k }; }).sort((a, b) => ((a.d || '') < (b.d || '') ? 1 : (a.d || '') > (b.d || '') ? -1 : 0));

/* ---------- 사진 그리기 ---------- */
/* x, y 들고 있는 자리 · side 아주 큰 물고기는 얼굴을 가리지 않게 옆으로 · tilt 기울기 · hands 그 위에 다시 올릴 손 [x, y, 반지름] (모두 그림 크기에 대한 비율) */
const HOLD = {
  seola: { x: .8, y: .7, side: .92, tilt: -.2, hands: [[.893, .636, .085, .092]] },
  puppy: { x: .515, y: .725, side: 1, tilt: -.05, hands: [[.262, .679, .074, .06], [.762, .672, .074, .06]] },
  bird: { x: .44, y: .765, side: .9, lift: .07, tilt: -.1, hands: [] }
};
const WATER = { river: ['#BFE3F5', '#7CC0E6', '#4F9CD0', '#8FCB72'], pond: ['#CDE9E4', '#86C9BE', '#4FA396', '#7DB86A'], sea: ['#C5E6F8', '#63B1E4', '#3A86C8', '#F6DFAE'], deep: ['#B9CBEA', '#4E7FC4', '#2C5499', '#A9B6C8'] };
const pictures = {}, load = (src) => pictures[src] || (pictures[src] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete pictures[src]; no(new Error(src)); }; i.src = src; }));
/* 그림자가 살짝 지는 색종이 한 장 */
function sheet(g, color, draw, lift = 4) { g.save(); g.shadowColor = 'rgba(70,45,20,.3)'; g.shadowBlur = lift * 1.6; g.shadowOffsetY = lift * .7; g.fillStyle = color; g.beginPath(); draw(); g.closePath(); g.fill(); g.restore(); }
const wave = (g, y, a, n, p) => () => { g.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 8) g.lineTo(x, y + Math.sin(x / W * TAU * n + p) * a); g.lineTo(W + 20, H + 20); };
const ray = (g, x, y, r, n) => () => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = a + TAU / n / 2; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); g.lineTo(x, y); } };
/* 풍차와 눈썰매는 잡은 것이 없어서 그 대회의 기념품을 들고 찍어요 */
const PROP = { mill: 'minimill', sled: 'minisled' }, FIELD = { bug: ['#FFF0C4', '#CFE7A6', '#9CCF78', '#74B45F'], mill: ['#FFE9C9', '#F6D98C', '#EBC062', '#D9A544'], sled: ['#C9E2F4', '#E4F1FA', '#F3F9FD', '#FFFFFF'], hist: ['#F7E8CF', '#B9CFA4', '#8DB58A', '#6E9A78'], word: ['#EBDDF6', '#D6C2EC', '#BFA6E0', '#A68BD0'], shade: ['#FFE9A8', '#8A88C4', '#6B6AAB', '#4F5290'] };
const held = (win) => win.i || PROP[win.k];
function backdrop(g, win) {
  const fish = win.k === 'fish', c = fish ? WATER[waterOf(win.d)] : FIELD[win.k]; g.fillStyle = c[0]; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = .5; g.fillStyle = '#FFFDF6'; g.beginPath(); ray(g, W / 2, 210, 460, 14)(); g.fill(); g.restore();
  if (fish) { sheet(g, c[3], wave(g, 196, 9, 1.2, .6)); [0, 1, 2].forEach((i) => sheet(g, i === 1 ? c[2] : c[1], wave(g, 226 + i * 34, 7, 3.2 + i * .6, i * 2))); }
  else [0, 1, 2].forEach((i) => sheet(g, c[i + 1], wave(g, 206 + i * 44, 15 - i * 3, 1 + i * .5, i * 1.9 + .4)));
  /* 밀밭에는 밀 이삭, 눈 언덕에는 썰매 깃발과 눈송이 */
  if (win.k === 'mill') [[34, 316], [80, 346], [122, 322], [398, 320], [440, 346], [488, 314]].forEach(([x, y], n) => { g.save(); g.translate(x, y); g.rotate((n % 2 ? 1 : -1) * .09); sheet(g, '#B98332', () => g.rect(-2, -20, 4, 110), 1.5); for (let i = 0; i < 4; i++) [-1, 1].forEach((s) => sheet(g, i % 2 ? '#F2C14E' : '#E5A93A', () => g.ellipse(s * 8, -i * 15, 6, 11, s * .5, 0, TAU), 1.5)); sheet(g, '#F2C14E', () => g.ellipse(0, -62, 6, 12, 0, 0, TAU), 1.5); g.restore(); });
  if (win.k === 'sled') { [[60, 350, PAPER.red], [122, 306, PAPER.blue], [404, 306, PAPER.red], [466, 350, PAPER.blue]].forEach(([x, y, q]) => { sheet(g, '#9A6A42', () => g.rect(x - 3, y - 92, 6, 110), 2); sheet(g, q, () => { g.moveTo(x + 3, y - 92); g.lineTo(x + 46, y - 75); g.lineTo(x + 3, y - 58); }, 2.5); }); [[40, 92], [104, 148], [166, 84], [360, 88], [420, 156], [482, 96], [30, 190], [494, 204]].forEach(([x, y]) => sheet(g, '#FFFFFF', () => g.arc(x, y, 6, 0, TAU), 1.5)); }
  if (win.k === 'bug') { [[52, 300, PAPER.pink], [104, 352, PAPER.yellow], [434, 296, PAPER.purple], [478, 350, PAPER.red], [392, 372, PAPER.orange], [26, 378, PAPER.blue]].forEach(([x, y, q]) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; sheet(g, q, () => g.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7.5, 0, TAU), 1.5); } sheet(g, '#FFF3B8', () => g.arc(x, y, 6, 0, TAU), 1); }); }
  /* 한국사는 기와집, 우리말은 글자 종이, 그림자는 별과 달 */
  if (win.k === 'hist') [[62, 300, 1], [452, 300, 1], [118, 352, .8], [402, 354, .8]].forEach(([x, y, s]) => { sheet(g, '#F6ECD8', () => g.rect(x - 34 * s, y - 34 * s, 68 * s, 46 * s), 2); sheet(g, '#8C5E3C', () => g.rect(x - 10 * s, y - 22 * s, 20 * s, 34 * s), 1); sheet(g, '#56677A', () => { g.moveTo(x - 56 * s, y - 38 * s); g.quadraticCurveTo(x - 30 * s, y - 40 * s, x - 24 * s, y - 64 * s); g.lineTo(x + 24 * s, y - 64 * s); g.quadraticCurveTo(x + 30 * s, y - 40 * s, x + 56 * s, y - 38 * s); g.lineTo(x + 44 * s, y - 26 * s); g.lineTo(x - 44 * s, y - 26 * s); }, 2.5); });
  if (win.k === 'word') [['가', 46, 168, -.16, PAPER.red], ['나', 104, 262, .12, PAPER.blue], ['다', 44, 330, .1, PAPER.orange], ['말', 470, 160, .14, PAPER.purple], ['글', 420, 262, -.1, PAPER.red], ['꽃', 480, 330, -.14, PAPER.pink]].forEach(([t, x, y, a, q]) => { g.save(); g.translate(x, y); g.rotate(a); sheet(g, '#FFFDF6', () => g.rect(-27, -27, 54, 54), 3); g.fillStyle = q; g.font = '400 42px "Single Day", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 2); g.restore(); });
  if (win.k === 'shade') { sheet(g, '#FFF6D8', () => g.arc(70, 130, 32, 0, TAU), 3); [[140, 104], [392, 100], [452, 150], [486, 96], [36, 204], [428, 208]].forEach(([x, y], n) => sheet(g, '#FFFDF6', () => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = (i % 2 ? 5 : 11) * (n % 2 ? .8 : 1); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } }, 1.5)); }
  /* 가랜드와 1등 시상대 */
  for (let i = 0; i < 13; i++) { const x = i * 43 + 2, y = 14 + Math.sin(i / 12 * Math.PI) * 24; sheet(g, [PAPER.red, '#FFFDF6', PAPER.yellow, PAPER.blue][i % 4], () => { g.moveTo(x - 17, y); g.lineTo(x + 17, y); g.lineTo(x, y + 34); }, 2.5); }
  sheet(g, '#C98A4B', () => g.rect(W / 2 - 128, H - 50, 256, 70), 6); sheet(g, '#E3B982', () => g.rect(W / 2 - 138, H - 62, 276, 18), 4);
  sheet(g, '#FFE27A', () => { for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, r = i % 2 ? 19 : 16; g.lineTo(W / 2 + Math.cos(a) * r, H - 22 + Math.sin(a) * r); } }, 2); g.fillStyle = '#9A5A1E'; g.font = '400 27px "Single Day", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1', W / 2, H - 21);
}
async function develop(c, win) {
  const g = c.getContext('2d'); backdrop(g, win); const [img] = await Promise.all([load(CAST[win.w].src), document.fonts ? document.fonts.load('400 27px "Single Day"').catch(() => 0) : 0]), q = HOLD[win.w], id = held(win), size = (ITEMS[id].big || .72) / .72, large = size > 1.5;
  const h = 318, w = h * img.naturalWidth / img.naturalHeight, x = W / 2 - w / 2 - (win.w === 'seola' || large ? 26 : 0), y = H - 54 - h; g.clearRect(0, 0, W, H); backdrop(g, win);
  const body = () => g.drawImage(img, x, y, w, h); g.save(); g.shadowColor = 'rgba(70,45,20,.35)'; g.shadowBlur = 9; g.shadowOffsetY = 4; body(); g.restore();
  const s = win.k === 'bug' ? 148 : win.k === 'mill' || CONTEST[win.k] && CONTEST[win.k].quiz ? 150 : win.k === 'sled' ? 168 : large ? 226 : 186 * Math.min(win.w === 'puppy' ? 1.3 : 1.12, size); g.save(); g.translate(x + (large ? q.side : q.x) * w, y + (q.y - (large && q.lift || 0)) * h); g.rotate(q.tilt); g.shadowColor = 'rgba(60,40,20,.4)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.drawImage(bigCanvas(id), -s / 2, -s / 2, s, s); g.restore();
  q.hands.filter(([a]) => !large || a > .5).forEach(([a, b, rx, ry]) => { g.save(); g.beginPath(); g.ellipse(x + a * w, y + b * h, rx * w, ry * w, 0, 0, TAU); g.clip(); body(); g.restore(); });
}
const shots = {};
export function winnerPhoto(win) {
  const key = win.i ? `${win.d}:${win.w}:${win.i}` : `${win.k}:${win.w}`, c = el('canvas'); c.width = W; c.height = H; c.setAttribute('role', 'img'); c.setAttribute('aria-label', holding(win));
  const paste = (from) => c.getContext('2d').drawImage(from, 0, 0); if (shots[key]) { shots[key].then(paste); return c; }
  const first = document.createElement('canvas'); first.width = W; first.height = H; shots[key] = develop(first, win).then(() => first).catch((e) => { console.warn('island winner', e); delete shots[key]; return first; }); shots[key].then(paste); return c;
}
export const holding = (win) => `${josa(ITEMS[held(win)].name, '을', '를')} 든 ${win.n}님`;
/* 대회장에 거는 액자 */
export function winnerFrame(win) {
  const t = CONTEST[win.k]; if (!win.d) return el('figure', 'win-frame none', el('div', 'win-pic', el('i', '', '?')), el('figcaption', '', el('b', '', t.name), el('span', '', '첫 1등을 기다려요')));
  return el('figure', 'win-frame', el('div', 'win-pic', winnerPhoto(win)), el('figcaption', '', el('small', '', `${dayName(win.d)} ${win.k === 'fish' ? `${WATERS[waterOf(win.d)]} ` : ''}${t.name} 1등`), el('b', '', win.n), el('span', '', t.quiz ? t.text(win.s) : `${t.text(win.s)} · ${ITEMS[win.i].name}`)));
}
