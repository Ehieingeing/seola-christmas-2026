/* 수첩: 섬 친구와 친해지기(이야기·선물·하트마다 받는 것)와 칭호 (내용은 bonds.js, titles.js) */
import { ITEMS, today, isKeepsake } from './data.js';
import { icon } from './icons.js';
import { save, touch, addItem, spend, countOf } from './save.js';
import { world, myName } from './net.js';
import { BONDS, HEARTS, taste, treat } from './bonds.js';
import { TITLES, owned, titleOf } from './titles.js';
import { el, btn, head, josa } from './panels.js';
import { tally } from './todo.js';
import { createPeople, FOLK } from './people.js';
import { LUCKY, times } from './lucky.js';
import { RACCOON, caught } from './raccoon.js';

/* faces: 섬 친구 그림 (villagers.js) · nameOf: 이름 · meet(id, fn): 그 친구와 마주 보는 장면 · open(id): 아직 못 가는 곳이면 까닭 */
export function createNotebook({ panels, audio, bits, note, tip, talk, meet, faces, nameOf, spotOf, player, onLook, todo, parcel }) {
  const met = (k) => save.met[k] || 0, set = (k, v) => { save.met[k] = v; touch(); }, day = () => Number(today());
  const points = (id) => met(`fp:${id}`), level = (id) => HEARTS.filter((n) => points(id) >= n).length, talked = (id) => met(`ft:${id}`) === day(), gifted = (id) => met(`fg:${id}`) === day();
  const known = (id) => level(id) > 0 && met(`fr:${id}`) > 0;

  /* ---------- 하트 ---------- */
  function warm(id, n) {
    const p = spotOf(id); set(`fp:${id}`, Math.min(999, points(id) + n)); note('heart', `${josa(nameOf(id), '과', '와')} 친해졌어요 +${n}`);
    if (p) bits.burst([p.x, 2.2, p.z], 8 + n * 6, ['#F58FB0', '#E8483C', '#FFFDF6'], { speed: 1.8, up: 1.6, life: 1.2 });
  }
  /* 만날 때마다: 오늘 처음이면 조금 친해지고, 하트가 찼으면 그 이야기부터 해요. 창을 열었으면 true */
  async function greet(id) { if (!talked(id)) { set(`ft:${id}`, day()); tally('talk'); warm(id, 1); } return rewards(id); }
  async function rewards(id) {
    const b = BONDS[id];
    for (let r = met(`fr:${id}`); r < level(id); r++) {
      const [thing, ...lines] = [b.story, b.letter, b.wear, b.secret, b.furn][r]; audio.pick(); set(`fr:${id}`, r + 1);
      if (r === 1) { audio.paper(); const pick = await talk.say('수첩', [`${nameOf(id)}에게서 편지를 받았어요! 수첩에 끼워 뒀어요.`], [['read', '지금 읽기'], ['later', '나중에']]); if (pick === 'read') { panels.show('notebook', { who: id, read: 1 }); return true; } continue; }
      await talk.say(id, lines);
      if (r === 2 || r === 4) { addItem(thing); const s = save.seen[thing] = save.seen[thing] || { n: 0, max: 0 }; s.n++; touch(); audio.fanfare(); player().hop(.9, true); note(thing, `${josa(ITEMS[thing].name, '을', '를')} 받았어요!`); await talk.say('수첩', [r === 2 ? `${josa(ITEMS[thing].name, '은', '는')} 가방의 보관함에서 써 볼 수 있어요.` : `${josa(ITEMS[thing].name, '은', '는')} 꾸미기에서 놓을 수 있어요. ${nameOf(id)}만 주는 물건이에요!`]); }
    }
    return false;
  }

  /* ---------- 선물하기: 하루에 한 친구에게 하나 ---------- */
  const spare = (id) => treat(id) && (!isKeepsake(id) || !!world.museum[id] || countOf(id) > 1);      /* 박물관에 아직 없는 수집품은 하나 남겨요 */
  function gift(id) { panels.show('gift', { name: nameOf(id), only: spare, mark: (i) => (known(id) && taste(id, i) < 2 ? ['♥♥', '♥'][taste(id, i)] : ''), hint: known(id) ? BONDS[id].hint : '무엇을 좋아하는지는 조금 더 친해지면 알 수 있어요.', send: (i) => present(id, i) }); }
  async function present(id, item) {
    if (gifted(id) || !spend(item)) return; const t = taste(id, item); set(`fg:${id}`, day()); tally('gift');
    await meet(id, async () => { audio[t ? 'pick' : 'fanfare'](); warm(id, 3 - t); const s = spotOf(id); if (s && s.hop) s.hop(t ? .7 : 1.1); await talk.say(id, [BONDS[id].talk[t]]); await rewards(id); });
  }

  /* ---------- 칭호: 채웠는지 가끔 살펴봐요 ---------- */
  let look = 4;
  function tick(clock) {
    people.tick(clock); if (clock < look) return; look = clock + 3; const got = Object.keys(TITLES).filter((id) => !owned(save, id) && TITLES[id].n(save) >= TITLES[id].need); if (!got.length) return;
    got.forEach((id) => { save.met[`tt:${id}`] = 1; }); touch(); audio.fanfare(); player().hop(.8, true); tip(got.length > 1 ? `칭호를 ${got.length}개 얻었어요! 메뉴의 수첩에서 골라 이름 옆에 달아 보세요` : `칭호 "${TITLES[got[0]].name}"${josa(TITLES[got[0]].name, '을', '를').slice(TITLES[got[0]].name.length)} 얻었어요! 메뉴의 수첩에서 이름 옆에 달 수 있어요`, 6000); panels.redraw('notebook');
  }

  /* ---------- 수첩 ---------- */
  let tab = 'todo', who = null, read = -1, whom = null;
  const people = createPeople({ panels, audio, tip, nameOf, face: (id, s) => face(id, s), onFriend: (id) => { tab = 'friends'; who = id; read = -1; audio.paper(); again(); } });
  const pics = {}; function face(id, size) { if (!pics[id]) { const c = document.createElement('canvas'), src = faces()[id].src; c.width = c.height = 160; c.getContext('2d').drawImage(src, 45, 105, 310, 310, 0, 0, 160, 160); pics[id] = c.toDataURL(); } return Object.assign(new Image(size, size), { src: pics[id], alt: '', className: 'face pal' }); }
  const hearts = (n) => el('span', 'hearts', HEARTS.map((_, i) => el('i', i < n ? 'on' : '', '♥')));
  const tabs = () => el('div', 'tabs six', [['todo', '할 일'], ['people', '주민'], ['friends', '하트'], ['rumor', '소문'], ['lucky', '만남'], ['titles', '칭호']].map(([k, t]) => { const b = el('button', `tab${tab === k ? ' on' : ''}`, t); b.type = 'button'; b.setAttribute('aria-pressed', String(tab === k)); b.addEventListener('click', () => { tab = k; who = whom = null; read = -1; audio.pop(); page(); }); return b; }));
  const again = () => { page(); document.getElementById('modalBody').scrollTop = 0; };
  function friends() {
    const all = Object.keys(BONDS), n = all.reduce((t, id) => t + level(id), 0);
    panels.fill(...head('수첩', `섬 친구들과 하트 ${n}개를 채웠어요.`), tabs(), el('div', 'shop-list', all.map((id) => {
      const seen = !!save.met[id], c = el('div', `good pal${seen ? '' : ' far'}`, face(id, 54), el('div', '', el('b', '', nameOf(id)), hearts(level(id)), el('p', '', !seen ? `${BONDS[id].at}에서 만나 보세요` : level(id) === 5 ? `${BONDS[id].at} · 단짝이에요!` : [BONDS[id].at, talked(id) ? null : '이야기하러 가 보세요', gifted(id) ? null : '오늘 선물 전'].filter(Boolean).join(' · '))), seen ? btn('보기', 'green', () => { who = id; audio.paper(); again(); }) : null); return c;
    })), el('p', 'hint', '날마다 이야기하고 선물을 하나씩 주면 하트가 차요. 하트가 찰 때마다 이야기와 편지, 그 친구만 주는 물건을 받아요.'));
  }
  /* 깜짝 만남: 만난 것마다 도장 */
  function meetings() {
    const all = [['gold', { name: '금물고기', icon: 'goldenfish', hint: '강에 아주 드물게 나타나요. 낚싯대를 챙겨 가세요.', gifts: [] }, save.met.goldn || 0], ['raccoon', { name: `너구리 ${RACCOON.name}`, icon: 'raccoonface', hint: '가끔 밤에 마을 물건을 숨겨요. 발자국을 따라가 보세요.', gifts: RACCOON.gifts }, caught()], ...Object.entries(LUCKY).map(([k, o]) => [k, o, times(k)])], n = all.filter((q) => q[2]).length;
    panels.fill(...head('수첩', n ? `깜짝 만남 여섯 가지 가운데 ${n}가지를 만났어요.` : '섬을 걷다 보면 뜻밖의 친구를 만날지도 몰라요.'), tabs(), el('div', 'shop-list', all.map(([, o, c]) => el('div', `good chanced${c ? '' : ' far'}`, icon(o.icon, 56), el('div', '', el('b', '', c ? o.name : '아직 못 만났어요'), el('p', '', o.hint), o.gifts.length ? el('div', 'luck-gifts', o.gifts.map((id) => { const i = icon(id, 34); i.title = save.seen[id] ? ITEMS[id].name : '아직 못 받은 장식'; if (!save.seen[id]) i.className = 'no'; return i; })) : null), c ? el('span', 'met-stamp', '만남', el('small', '', `${c}번`)) : null))), el('p', 'hint', '때가 되면 저절로 나타나요. 금물고기 말고는 여기서만 얻는 장식을 줘요.'));
  }
  const STEP = ['이야기', '편지', '꾸미개', '비밀 이야기', '가구'];
  function friend(id) {
    const b = BONDS[id], n = level(id), at = points(id), from = n ? HEARTS[n - 1] : 0, to = HEARTS[n], got = met(`fr:${id}`);
    if (read >= 0 && read < got && [0, 1, 3].includes(read)) {
      const [title, ...lines] = [b.story, b.letter, null, b.secret][read]; panels.fill(...head(title, `${nameOf(id)}의 ${STEP[read]}`), el('div', 'pal-page', lines.map((t) => el('p', '', t))), el('div', 'foot', btn('돌아가기', 'plain', () => { read = -1; audio.paper(); again(); }))); return;
    }
    panels.fill(...head(nameOf(id), b.at), el('div', 'pal-top', face(id, 92), el('div', '', hearts(n), el('div', 'thinbar', Object.assign(el('i'), { style: `width:${n === 5 ? 100 : Math.round((at - from) / (to - from) * 100)}%` })), el('p', '', n === 5 ? '하트를 다 채운 단짝이에요!' : `다음 하트까지 ${to - at}`), el('p', '', `오늘 ${talked(id) ? '이야기했어요' : '아직 이야기 전'} · ${gifted(id) ? '선물했어요' : '아직 선물 전'}`))),
      FOLK[id] ? el('p', 'pal-about', el('b', '', `${FOLK[id][0]} · ${FOLK[id][1]}`), ` ${FOLK[id][2]}`) : null, el('p', 'hint warn', known(id) ? b.hint : '하트를 하나 채우면 무엇을 좋아하는지 알 수 있어요.'),
      el('div', 'shop-list', STEP.map((t, i) => {
        const done = i < got, thing = i === 2 ? b.wear[0] : i === 4 ? b.furn[0] : null, title = thing ? ITEMS[thing].name : [b.story, b.letter, null, b.secret][i][0];
        return el('div', `good step${done ? '' : ' far'}`, el('span', 'nth', '♥', el('small', '', String(i + 1))), thing ? Object.assign(icon(thing, 46), { className: done ? '' : 'dark' }) : null, el('div', '', el('b', '', done ? title : '???'), el('p', '', done ? (thing ? ITEMS[thing].note : t) : `하트 ${i + 1}개를 채우면 ${josa(t, '을', '를')} ${thing || i === 1 ? '받아요' : '들려줘요'}`)), done && !thing ? btn('읽기', 'green', () => { read = i; audio.paper(); again(); }) : null);
      })), el('div', 'foot', btn('친구 목록', 'plain', () => { who = null; audio.paper(); again(); })));
  }
  function titles() {
    const all = Object.entries(TITLES), n = all.filter(([id]) => owned(save, id)).length, mine = owned(save, save.title) ? titleOf(save.title) : '';
    panels.fill(...head('수첩', `칭호 ${all.length}개 가운데 ${n}개를 얻었어요.`), tabs(), el('div', 'name-try', el('span', 'lbl', '친구들에게 보이는 이름'), el('span', 'tag', mine ? el('i', '', mine) : null, myName())),
      el('div', 'shop-list two', all.map(([id, t]) => { const has = owned(save, id), on = has && save.title === id, k = Math.min(t.need, t.n(save)); return el('div', `good ttl${has ? '' : ' far'}${on ? ' on' : ''}`, Object.assign(icon(t.icon, 44), { className: has ? '' : 'dark' }), el('div', '', el('b', '', t.name), el('p', '', t.text), has ? null : el('div', 'thinbar', Object.assign(el('i'), { style: `width:${Math.round(k / t.need * 100)}%` })), has ? null : el('small', '', `${k} / ${t.need}`)), has ? btn(on ? '떼기' : '달기', on ? 'plain' : 'green', () => { save.title = on ? '' : id; touch(); audio.pop(); onLook(); page(); }) : null); })));
  }
  function neighbours() { const go = (w) => { whom = w; audio.paper(); again(); }; panels.fill(...(whom ? people.one(whom, () => go(null), again) : people.list(tabs(), go))); }
  function page(o) { if (o && o.tab) { tab = o.tab; who = null; whom = o.whom || null; read = -1; } if (tab === 'people') { neighbours(); return; } if (o && o.who) { tab = 'friends'; who = o.who; read = o.read ?? -1; } if (tab === 'todo') panels.fill(...todo().page(tabs())); else if (tab === 'rumor') panels.fill(...parcel().page(tabs())); else if (tab === 'lucky') meetings(); else if (tab === 'titles') titles(); else if (who && save.met[who]) friend(who); else friends(); }
  panels.add('notebook', page);
  return { face, warm, greet, gift, present, tick, gifted, level, talked, canGift: (id) => !gifted(id) && [...save.bag.map((b) => b.id), ...Object.keys(save.stash)].some((i) => ITEMS[i] && spare(i)), open() { tab = 'todo'; who = whom = null; read = -1; } };
}
