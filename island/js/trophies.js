/* 1등 기록 화면 두 가지: 집에 놓은 트로피 진열장을 가까이서 보는 화면(그 집 주인의 트로피만, 화면 가득)과 마을사무소의 역대 우승자 명단(모두).
   진열장 모양은 furniture5.js의 trophycase, 명단 판은 rooms.js의 office, 기록은 champs.js, 사진은 winners.js */
import { CAST } from '../../js/config.js';
import { CONTEST, MILL } from './data.js';
import { icon } from './icons.js';
import { readChampions } from './net.js';
import { winnerPhoto, holding, dayName } from './winners.js';
import { learn, allWins, CUPS } from './champs.js';
import { penName, bookOf } from './share.js';
import { SLED } from './sled.js';
import { WHO } from './mail.js';
import { el, btn, head, won } from './panels.js';

/* low: 작을수록 좋은 기록 */
const SHELF = {
  fish: { tab: '낚시', name: CONTEST.fish.name, cup: CONTEST.fish.cup, text: CONTEST.fish.text, none: '주말 낚시 대회 날, 정해진 물에서 낚시하면 저절로 참가해요.' },
  bug: { tab: '곤충', name: CONTEST.bug.name, cup: CONTEST.bug.cup, text: CONTEST.bug.text, none: '주말 곤충 대회 날, 곤충을 잡으면 저절로 참가해요.' },
  ...Object.fromEntries(['hist', 'word', 'shade'].map((k) => [k, { tab: CONTEST[k].short, name: CONTEST[k].name, cup: CONTEST[k].cup, text: CONTEST[k].text, none: '주말 대회로 뽑힌 날, 광장의 대회장에서 열 문제를 풀어요.' }])),
  mill: { tab: '풍차', name: `${MILL.name} 대회`, cup: MILL.cup, text: (s) => `${won(s)}점`, none: '다리 건너 풍차에서 날마다 열려요.' },
  sled: { tab: '썰매', name: '겨울 놀이터 눈썰매', cup: 'sledcup', low: 1, text: (s) => `${(s / 100).toFixed(2)}초`, none: '겨울 놀이터에서 그 주에 가장 빨리 내려오면 월요일에 정해져요.' }
}, ALL = [...CUPS, 'sled'], GOLD = SLED.medals.find((m) => m.gift === 'sledcup'), STEP = 12;

/* onNew: 기록을 새로 받았을 때 (방 안의 진열장과 명단 판을 다시 그려요) */
export function createTrophies({ panels, audio, onNew }) {
  let tab = 'fish', who = null, more = 1, got = '', at = -1e9, busy = false, big = null; const most = {};
  async function load() {
    if (busy || performance.now() - at < 6e4) return; busy = true; at = performance.now(); const r = await readChampions();
    if (r && typeof r === 'object') { learn(r); got = 'ok'; onNew(); } else if (got !== 'ok') got = r; busy = false; ['trophies', 'trophycase'].forEach((p) => panels.redraw(p, { keep: true }));
  }
  const face = (w, s) => Object.assign(new Image(s, s), { src: CAST[w].src, alt: '' });
  const wait = () => (got === '' ? '기록을 가져오는 중이에요...' : got === 'offline' ? '지금은 기록을 가져오지 못했어요. 잠시 뒤에 다시 열어 주세요.' : got === 'none' ? '예전 1등 기록은 아직 준비하고 있어요. 조금만 기다려 주세요!' : '');
  const stay = (again) => { const body = document.getElementById('modalBody'), y = body.scrollTop; again({ keep: true }); body.scrollTop = y; };

  /* ---------- 진열장 가까이서 보기: 종류마다 한 칸, 트로피마다 몇 회인지와 1등 사진 ---------- */
  /* 눈썰매 금메달은 대회가 아니라 기록으로 받는 트로피라서 회차 대신 '금메달'이라고 적어요 */
  const cupsIn = (k) => { const s = k === 'sled' && bookOf(who).sled, b = s && (s.b || s.t); return [...(b && b <= GOLD.at ? [{ k, w: who, n: penName(who), s: b, medal: 1 }] : []), ...allWins(k, who)]; };
  const plate = (r) => (r.medal ? '금메달' : `제${won(r.no)}회`), when = (r) => (r.medal ? '최고 기록' : dayName(r.d));
  function enlarge(r, from) {
    const s = SHELF[r.k], shut = () => { if (!big) return; big.remove(); big = null; audio.pop(); if (from.isConnected) from.focus({ preventScroll: true }); }, ok = btn('진열장으로', 'plain', shut);
    big = el('div', 'tc-big', el('figure', '', el('div', 'win-pic', winnerPhoto(r)), el('figcaption', '', icon(s.cup, 76), el('div', '', el('small', '', `${when(r)}${r.medal ? '' : ' 1등'}`), el('b', '', `${s.name} ${plate(r)}`), el('span', '', `${s.text(r.s)}${r.i && r.i !== s.cup ? ` · ${holding(r)}` : ''}`)))), ok);
    big.addEventListener('click', (e) => { if (e.target === big) shut(); }); document.getElementById('modalBody').append(big); ok.focus({ preventScroll: true }); audio.paper();
  }
  function cell(r) {
    const s = SHELF[r.k], b = el('button', 'tc-cup', el('span', 'tc-top', icon(s.cup, 84)), el('b', 'tc-no', plate(r)), el('span', 'tc-pic', winnerPhoto(r)), el('small', '', when(r)), el('em', '', s.text(r.s)));
    b.type = 'button'; b.setAttribute('aria-label', `${s.name} ${plate(r)}, ${when(r)}, ${s.text(r.s)}. 크게 보기`); b.addEventListener('click', () => enlarge(r, b)); return b;
  }
  function bay(k) {
    const s = SHELF[k], list = cupsIn(k), shown = list.slice(0, STEP * (most[k] || 1)), left = list.length - shown.length;
    return el('section', `tc-bay${list.length ? '' : ' none'}`, el('h3', '', s.name, list.length ? el('i', '', `${won(list.length)}개`) : null),
      el('div', 'tc-row', shown.length ? shown.map(cell) : el('div', 'tc-cup', el('span', 'tc-top', icon(s.cup, 84)), el('b', 'tc-no', '빈자리'))),
      shown.length ? null : el('p', '', k !== 'sled' && wait() || s.none), left ? btn(`더 보기 (${won(left)}개 남음)`, 'plain', () => { most[k] = (most[k] || 1) + 1; audio.paper(); stay(showcase); }) : null);
  }
  function showcase(arg = {}) {
    if (!arg.keep) { who = arg.who; big = null; ALL.forEach((k) => { most[k] = 1; }); load(); }
    const sum = ALL.reduce((n, k) => n + cupsIn(k).length, 0), title = el('h2', '', `${penName(who)}의 트로피 진열장`); title.id = 'modalTitle';
    panels.fill(title, el('p', 'sub', sum ? `트로피 ${won(sum)}개가 놓여 있어요. 트로피를 누르면 사진을 크게 볼 수 있어요.` : '1등을 하면 트로피가 여기에 놓여요.'), el('div', 'tc-bays', ALL.map(bay)), big);
  }

  /* ---------- 마을사무소의 역대 우승자 ---------- */
  const rows = (list, s) => el('ol', 'ranks tp-list', list.map((r) => el('li', '', el('em', '', dayName(r.d)), face(r.w, 36), el('b', '', r.n), r.i && r.i !== s.cup ? icon(r.i, 34) : null, el('span', '', s.text(r.s)))));
  function page(arg = {}) {
    if (!arg.keep) { more = 1; load(); tab = arg.tab || 'fish'; }
    const s = SHELF[tab], all = allWins(tab), best = all.reduce((a, b) => (!a || (s.low ? b.s < a.s : b.s > a.s) ? b : a), null), shown = all.slice(0, 10 * more), count = Object.fromEntries(WHO.map((w) => [w, all.filter((r) => r.w === w).length]));
    const rest = all.length > shown.length ? el('div', 'btns', btn(`더 보기 (${won(all.length - shown.length)}개 남음)`, 'plain', () => { more++; audio.paper(); stay(page); })) : null;
    const note = got === 'none' && all.length && tab !== 'sled' ? el('p', 'hint', '예전 기록은 준비하고 있어요. 지금은 최근에 본 기록만 보여요.') : null;
    panels.fill(...head('역대 우승자', '종이섬 대회에서 지금까지 1등을 한 친구들이에요.'), el('div', 'tabs seven', ALL.map((k) => { const b = el('button', `tab${k === tab ? ' on' : ''}`, SHELF[k].tab); b.type = 'button'; b.setAttribute('aria-pressed', String(k === tab)); b.addEventListener('click', () => { audio.pop(); page({ tab: k }); }); return b; })),
      el('div', 'tp-stage', icon(s.cup, 92), el('div', '', el('b', '', s.name), best ? el('p', '', `최고 기록 ${s.text(best.s)}`) : null, best ? el('p', 'tp-best', `${best.n} (${dayName(best.d)})`) : null)),
      all.length ? el('div', 'tp-tally', [...WHO].sort((a, b) => count[b] - count[a]).map((w) => el('div', count[w] ? 'on' : '', face(w, 46), el('b', '', penName(w)), el('span', '', `${won(count[w])}번`)))) : el('p', 'hint', tab !== 'sled' && wait() || `첫 주인공이 돼 보세요! ${s.none}`), note, shown.length ? el('span', 'lbl top', '우승자 명단') : null, shown.length ? rows(shown, s) : null, rest);
  }
  panels.add('trophies', page); panels.add('trophycase', showcase);
  return { load, open(arg = {}) { audio.paper(); panels.show(arg.who ? 'trophycase' : 'trophies', arg); } };
}
