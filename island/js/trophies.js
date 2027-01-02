/* 1등 기록 화면 두 가지: 집에 놓은 트로피 진열장(그 집 주인의 1등만)과 마을사무소의 역대 우승자 명단(모두).
   진열장 모양은 furniture5.js의 trophycase, 명단 판은 rooms.js의 office, 기록은 champs.js */
import { CAST } from '../../js/config.js';
import { CONTEST, MILL } from './data.js';
import { icon } from './icons.js';
import { readChampions } from './net.js';
import { winnerFrame, dayName } from './winners.js';
import { learn, allWins, CUPS } from './champs.js';
import { penName } from './share.js';
import { WHO } from './mail.js';
import { el, btn, head, won } from './panels.js';

const SHELF = {
  fish: { tab: '낚시', name: CONTEST.fish.name, cup: CONTEST.fish.cup, text: CONTEST.fish.text, none: '토요일에 정해진 물에서 낚시하면 저절로 참가해요.' },
  bug: { tab: '곤충', name: CONTEST.bug.name, cup: CONTEST.bug.cup, text: CONTEST.bug.text, none: '일요일에 곤충을 잡으면 저절로 참가해요.' },
  mill: { tab: '풍차', name: `${MILL.name} 대회`, cup: MILL.cup, text: (s) => `${won(s)}점`, none: '다리 건너 풍차에서 날마다 열려요.' }
};

/* onNew: 기록을 새로 받았을 때 (방 안의 진열장과 명단 판을 다시 그려요) */
export function createTrophies({ panels, audio, onNew }) {
  let tab = 'fish', who = null, more = 1, got = '', at = -1e9, busy = false;
  async function load() {
    if (busy || performance.now() - at < 6e4) return; busy = true; at = performance.now(); const r = await readChampions();
    if (r && typeof r === 'object') { learn(r); got = 'ok'; onNew(); } else if (got !== 'ok') got = r; busy = false; panels.redraw('trophies', { keep: true });
  }
  const face = (w, s) => Object.assign(new Image(s, s), { src: CAST[w].src, alt: '' }), turn = (key) => { audio.pop(); page({ tab: key, who }); };
  const nothing = (s) => el('p', 'hint', got === '' ? '기록을 가져오는 중이에요...' : got === 'offline' ? '지금은 기록을 가져오지 못했어요. 잠시 뒤에 다시 열어 주세요.' : got === 'none' ? '예전 1등 기록은 아직 준비하고 있어요. 조금만 기다려 주세요!' : who ? `아직 비어 있어요. 1등을 하면 트로피가 여기에 놓여요. ${s.none}` : `첫 주인공이 돼 보세요! ${s.none}`);
  const rows = (list, s, named) => el('ol', 'ranks tp-list', list.map((r) => el('li', '', el('em', '', dayName(r.d)), named ? face(r.w, 36) : icon(s.cup, 36), el('b', '', named ? r.n : '1등'), r.i ? icon(r.i, 34) : null, el('span', '', s.text(r.s)))));
  function page(arg = {}) {
    if (!arg.keep) { who = arg.who || null; more = 1; load(); if (arg.tab) tab = arg.tab; else if (who) tab = CUPS.find((k) => allWins(k, who).length) || 'fish'; else tab = 'fish'; }
    const s = SHELF[tab], all = allWins(tab, who), best = all.reduce((a, b) => (!a || b.s > a.s ? b : a), null), photo = !!who && tab !== 'mill', step = photo ? 6 : 10, shown = all.slice(0, step * more);
    const rest = all.length > shown.length ? el('div', 'btns', btn(`더 보기 (${won(all.length - shown.length)}개 남음)`, 'plain', () => { more++; audio.paper(); const body = document.getElementById('modalBody'), y = body.scrollTop; page({ keep: true }); body.scrollTop = y; })) : null;
    const note = got === 'none' && all.length ? el('p', 'hint', '예전 기록은 준비하고 있어요. 지금은 최근에 본 기록만 보여요.') : null;
    if (who) {
      const sum = CUPS.reduce((n, k) => n + allWins(k, who).length, 0);
      panels.fill(...head(`${penName(who)}의 트로피 진열장`, sum ? `지금까지 모두 ${won(sum)}번 1등을 했어요!` : '1등을 하면 트로피가 여기에 놓여요.'),
        el('div', 'tp-cups', CUPS.map((k) => { const n = allWins(k, who).length, b = el('button', `${k === tab ? 'on' : ''}${n ? '' : ' none'}`, icon(SHELF[k].cup, 84), el('b', '', SHELF[k].tab), el('span', '', `${won(n)}번`)); b.type = 'button'; b.setAttribute('aria-pressed', String(k === tab)); b.addEventListener('click', () => turn(k)); return b; })),
        el('span', 'lbl top', s.name), best ? el('p', 'tp-best', `최고 기록 ${s.text(best.s)} (${dayName(best.d)})`) : nothing(s), note, !shown.length ? null : photo ? el('div', 'win-wall', shown.map(winnerFrame)) : rows(shown, s, false), rest);
      return;
    }
    const count = Object.fromEntries(WHO.map((w) => [w, all.filter((r) => r.w === w).length]));
    panels.fill(...head('역대 우승자', '종이섬 대회에서 지금까지 1등을 한 친구들이에요.'), el('div', 'tabs', CUPS.map((k) => { const b = el('button', `tab${k === tab ? ' on' : ''}`, SHELF[k].tab); b.type = 'button'; b.setAttribute('aria-pressed', String(k === tab)); b.addEventListener('click', () => turn(k)); return b; })),
      el('div', 'tp-stage', icon(s.cup, 92), el('div', '', el('b', '', s.name), best ? el('p', '', `최고 기록 ${s.text(best.s)}`) : null, best ? el('p', 'tp-best', `${best.n} (${dayName(best.d)})`) : null)),
      all.length ? el('div', 'tp-tally', [...WHO].sort((a, b) => count[b] - count[a]).map((w) => el('div', count[w] ? 'on' : '', face(w, 46), el('b', '', penName(w)), el('span', '', `${won(count[w])}번`)))) : nothing(s), note, shown.length ? el('span', 'lbl top', '우승자 명단') : null, shown.length ? rows(shown, s, true) : null, rest);
  }
  panels.add('trophies', page);
  return { load, open(arg) { audio.paper(); panels.show('trophies', arg || {}); } };
}
