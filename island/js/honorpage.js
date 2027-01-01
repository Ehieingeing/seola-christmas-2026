/* 명판을 눌렀을 때 뜨는 창과, 전시관을 다 채운 날의 축하 (세는 것과 명판 모양은 honor.js) */
import { CAST } from '../../js/config.js';
import { save, touch } from './save.js';
import { HONORS, honor, honors, names } from './honor.js';
import { FISH_HALL } from './data.js';
import { el, btn, head, josa } from './panels.js';

export function createHonors({ panels, audio, bits, tip, player, pos }) {
  const face = (who, size) => Object.assign(new Image(size, size), { src: CAST[who].src, alt: '', className: 'face' }), bar = (n, all) => el('div', 'thinbar', Object.assign(el('i'), { style: `width:${Math.round(n / Math.max(1, all) * 100)}%` }));
  const open = (h) => { audio.paper(); if (HONORS[h].fish) panels.show('tank', Object.keys(FISH_HALL).find((k) => FISH_HALL[k] === HONORS[h].fish)); else panels.show('wing', h); };
  function page(h) {
    const s = honor(Object.hasOwn(HONORS, h) ? h : 'fossil'), all = honors();
    panels.fill(...head(`${s.name} 명판`, s.full ? `${s.all}점을 모두 채웠어요!` : `${s.all}점 가운데 ${s.done}점이 모였어요. ${s.left}점을 더 모으면 으뜸 기증자의 이름을 새겨요.`),
      el('div', `honor-card${s.full ? ' gold' : ''}`, s.rank.length ? el('div', 'honor-faces', s.best.map((q) => face(q.who, 84))) : null, el('small', '', s.full ? '으뜸 기증자' : s.rank.length ? '지금 가장 많이 기증한 친구' : '아직 기증한 친구가 없어요'), s.rank.length ? el('b', '', names(s.best)) : null, s.rank.length ? el('span', '', `${s.best[0].n}점${s.best.length > 1 ? '씩' : ''} 기증`) : null),
      s.rank.length ? el('div', 'honor-rank', s.rank.map((q) => el('div', '', face(q.who, 34), el('b', '', q.name), bar(q.n, s.all), el('span', '', `${q.n}점`)))) : null,
      el('p', 'hint', `${s.full ? '다 채운 기념으로' : '다 채우면'} 섬 친구 모두 "${HONORS[s.id].title}" 칭호를 받아요. 가장 많이 기증한 친구는 "으뜸 기증자" 칭호도 받아요.`), el('div', 'foot', btn('전시 목록 보기', 'green', () => open(s.id))),
      el('section', 'book', el('h3', '', `전시관 열 곳 (완성 ${all.filter((q) => q.full).length}곳)`), el('div', 'honor-halls', all.map((q) => { const b = el('button', `${q.full ? 'full' : ''}${q.id === s.id ? ' on' : ''}`, el('b', '', q.name), bar(q.done, q.all), el('span', '', q.full ? `으뜸 ${names(q.best)}` : `${q.done} / ${q.all}`)); b.type = 'button'; b.addEventListener('click', () => { audio.pop(); page(q.id); document.getElementById('modalBody').scrollTop = 0; }); return b; }))));
  }
  panels.add('honor', page);

  /* 다 채운 전시관마다 한 번씩 축하해요. 축하하는 동안은 true (칭호 소식은 그다음에) */
  let look = 3, busy = 0;
  function tick(clock) {
    if (clock < busy) return true; if (clock < look) return false; look = clock + 3; const news = honors().filter((s) => s.full && !save.met[`hl:${s.id}`]); if (!news.length) return false;
    news.forEach((s) => { save.met[`hl:${s.id}`] = 1; }); touch(); audio.fanfare(); player().hop(.8, true); bits.burst([pos.x, 2.3, pos.z], 40, ['#F0CB5E', '#FFFDF6', '#E8685C', '#8FC7F2'], { speed: 2.6, up: 2.4 });
    const list = news.map((s) => s.name).join(', '); tip(news.length > 1 ? `${josa(list, '이', '가')} 모두 찼어요! 문 옆에 으뜸 기증자의 명판이 섰어요` : `${josa(list, '이', '가')} 모두 찼어요! 으뜸 기증자 ${names(news[0].best)}의 명판이 섰어요`, 6000); busy = clock + 6.4; return true;
  }
  return { tick };
}
