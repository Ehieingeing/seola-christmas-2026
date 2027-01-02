/* 종이섬 신문: 목장의 새벽이 월요일마다 펴내요. 기사는 섬에 남은 기록에서 그때그때 만들어요 (따로 저장하는 곳이 없어요).
   지난주에 있었던 일은 기증한 때, 대회 순위, 게시판 쪽지에서 알아내요. 글감은 newsdesk.js에 있어요 */
import { CAST, VILLAGERS } from '../../js/config.js';
import { ITEMS, ISLAND, TOWN, CONTEST, WATERS, NOTE_COLORS } from './data.js';
import { icon } from './icons.js';
import { save, touch } from './save.js';
import { world, siteOf, isOpen, readContest, houses } from './net.js';
import { bookOf, penName } from './share.js';
import { WHO } from './mail.js';
import { dayNo } from './trip.js';
import { skyOf, SKY } from './weather.js';
import { weekNo } from './sled.js';
import { START, choices } from './weekend.js';
import { kindOf, waterOf, dayName, remember, winsIn, winnerPhoto, holding } from './winners.js';
import { weekOf } from './turnip.js';
import { artDay, stockOf } from './paintings.js';
import { special } from './limited.js';
import { drawMan } from './winter.js';
import { WORDS, FACTS, CHATS, ADS, HELLO } from './newsdesk.js';
import { el, btn, head, won, josa } from './panels.js';

const DAY = 864e5, KST = 9 * 3600e3, FIRST = weekNo(Date.UTC(2026, 11, 28) / DAY), KEEP = 8, WEEK = ['일', '월', '화', '수', '목', '금', '토'];
export const NEWS = { pay: 150, hat: 'presshat', stack: 'newsstack', need: 3 };
const mondayOf = (w) => w * 7 - 3, iso = (d) => new Date(d * DAY).toISOString().slice(0, 10), say = (d) => { const [, m, q] = iso(d).split('-').map(Number); return `${m}월 ${q}일`; }, at = (list, n) => list[((n % list.length) + list.length) % list.length], dayOf = (sec) => Math.floor((sec * 1000 + KST) / DAY);
export const issueNow = () => weekNo(), numberOf = (w) => w - FIRST + 1;
const pal = (id) => VILLAGERS[id].name;

export function createNews({ panels, audio, coins, gain, note, face, photo }) {
  let week = 0, ranks = null, asked = false, tiles = null;
  const unread = () => (save.met.paper || 0) < issueNow();

  /* ---------- 기사 만들기 ---------- */
  function gather(w) {
    const mon = mondayOf(w), a = mon - 7, b = mon - 1, in_ = (d) => d >= a && d <= b;
    const gifts = Object.entries(world.museum).filter(([, m]) => m.at && in_(dayOf(m.at))).sort((p, q) => q[1].at - p[1].at), by = {}; gifts.forEach(([, m]) => { const k = m.v || m.n; (by[k] = by[k] || { n: m.n, c: 0 }).c++; }); const best = Object.values(by).sort((p, q) => q.c - p.c);
    const wins = ranks && ranks.last ? ranks.last.filter((l) => in_(Date.parse(l.d) / DAY) && l.rows.length).sort((p, q) => (p.d < q.d ? -1 : 1)) : [];
    const posts = world.posts.filter((p) => p.at && in_(Math.floor((p.at + KST) / DAY)));
    const build = Object.keys(TOWN).filter((f) => { const s = siteOf(f); return s && !isOpen(f); });
    const rare = Object.entries(world.sold).filter(([id, m]) => ITEMS[id] && m.at && in_(dayOf(m.at))).sort((p, q) => p[1].at - q[1].at);
    return { w, mon, a, b, gifts, best, wins, posts, build, rare };
  }
  /* 첫 기사: 지난주에 가장 눈에 띈 일 */
  function lead(q) {
    const star = q.gifts.map(([id]) => id).sort((x, y) => (ITEMS[y].price || 0) - (ITEMS[x].price || 0)).slice(0, 4), p = q.best[0];
    if (q.gifts.length) return { title: q.gifts.length > 19 ? `전시관에 새 식구 ${won(q.gifts.length)}점!` : q.gifts.length > 1 ? `새로 기증된 전시품 ${q.gifts.length}점` : `${josa(ITEMS[star[0]].name, '이', '가')} 전시관에 왔어요`, text: `${say(q.a)}부터 ${say(q.b)}까지 전시품 ${won(q.gifts.length)}점이 새로 들어왔습니다. ${q.best.length > 1 ? `가장 많이 기증한 친구는 ${p.n}님(${won(p.c)}점)입니다. ` : `모두 ${p.n}님이 기증했습니다. `}느루 관장은 "허허, 먼지 털 곳이 늘었구먼" 하고 웃었습니다.`, items: star };
    return { calm: true, title: '바람도 쉬어 간 한 주', text: `${say(q.a)}부터 ${say(q.b)}까지 종이섬은 조용했습니다. 냐옹 씨는 "이런 주가 제일 좋다냥"이라고 말했습니다.`, items: [] };
  }
  /* 주말 대회가 있었던 주에는 1등 사진이 첫 기사예요 */
  const CHEER = { fish: ['펭! 낚싯대 잡는 손부터 달랐어!', '펭! 그 큰 걸 보고 나도 모르게 박수를 쳤어!', '펭! 다음 주엔 더 큰 놈이 올지도 몰라!'], bug: ['깡충! 나보다 높이 뛰는 줄 알았어!', '잡았다는 소리에 귀가 쫑긋했다니까!', '깡충! 살금살금 걷는 법을 배워야겠어!'], hist: ['허허, 나보다 오래된 일도 척척 알더군.', '허허, 전시관 설명을 맡겨도 되겠어.', '허허, 공부는 느려도 괜찮다네. 빨라서 놀랐지만.'], word: ['이 몸의 기사도 고쳐 달라고 해야겠어!', '꼬끼오! 맞춤법 기자로 모셔 가고 싶어!', '속담까지 척척, 홰를 치며 박수했지!'], shade: ['내 낮잠 자는 그림자도 맞힐 기세다냥.', '눈이 나보다 좋다냥. 조금 분하다냥.', '불을 끄고도 다 맞힐 것 같다냥.'] };
  function cup(q) {
    const list = winsIn(iso(q.a), iso(q.b)); if (!list.length) return null; const [p, r] = list, name = (x) => `${CONTEST[x.k].name}`;
    const title = !r ? `${p.n}, ${name(p)} 우승!` : p.w === r.w ? `${p.n}, 주말 대회를 모두 휩쓸다!` : `${p.n} · ${r.n}, 주말 대회 우승!`;
    const text = list.map((x) => { const all = q.wins.find((l) => l.d === x.d), two = all && all.rows[1], t = CONTEST[x.k].text, gap = two && x.s - two.s, far = two && Math.floor(x.s / 1000) - Math.floor(two.s / 1000), say_ = ` ${josa(pal(CONTEST[x.k].host), '은', '는')} "${at(CHEER[x.k], q.w)}"라고 말했습니다.`; if (CONTEST[x.k].quiz) return `${dayName(x.d)} ${name(x)}에서는 ${x.n}님이 ${josa(t(x.s), '으로', '로')} 1등을 했습니다.${two ? far ? ` 2등 ${two.n}님과는 ${far}점 차이였습니다.` : ` 2등 ${two.n}님과 점수는 같았지만 더 빨리 풀었습니다.` : ''}${say_}`; return `${dayName(x.d)} ${x.k === 'fish' ? `${WATERS[waterOf(x.d)]}에서 열린 ` : ''}${name(x)}에서는 ${x.n}님이 합계 ${josa(t(x.s), '으로', '로')} 1등을 했습니다. 가장 큰 ${x.k === 'fish' ? '물고기는' : '곤충은'} ${josa(ITEMS[x.i].name, '이었', '였')}습니다.${two ? gap ? ` 2등 ${two.n}님과는 ${t(gap)} 차이였습니다.` : ` 2등 ${two.n}님과 기록이 똑같아서 먼저 올린 쪽이 이겼습니다.` : ''}${say_}`; });
    return { title, text, list };
  }
  const art = (title, ...body) => el('section', 'nw-art', el('h4', '', title), ...body), para = (t) => el('p', '', t);

  /* ---------- 낱말 퀴즈 ---------- */
  const wordsOf = (w) => [0, 1, 2].map((i) => at(WORDS, (w - FIRST) * 3 + i)), FILL = [...'가나다라마바사자차카타파하별꽃달눈숲섬봄콩'];
  const solved = (w) => save.met[`nq:${w}`] || 0;
  function quiz(w) {
    const done = solved(w), box = el('section', 'nw-quiz', el('h4', '', '낱말 퀴즈'), para(done > 2 ? '세 낱말을 모두 맞혔어요!' : '뜻을 읽고 글자를 차례대로 눌러 낱말을 만드세요.'));
    wordsOf(w).forEach(([word, hint], i) => {
      const ok = i < done, row = el('div', `nw-word${ok ? ' ok' : ''}`, el('p', '', `${i + 1}. ${hint}`)); box.append(row); if (ok) { row.append(el('b', 'nw-slots', word)); return; } if (i > done) { row.classList.add('far'); return; }
      const letters = [...word]; if (!tiles || tiles.key !== `${w}:${i}`) { const more = FILL.filter((c) => !letters.includes(c)).sort(() => Math.random() - .5).slice(0, Math.max(2, 6 - letters.length)); tiles = { key: `${w}:${i}`, all: [...letters, ...more].sort(() => Math.random() - .5), on: [] }; }
      const slots = el('div', 'nw-slots'), keys = el('div', 'nw-keys');
      const draw = () => {
        slots.replaceChildren(...letters.map((_, n) => el('i', tiles.on[n] === undefined ? '' : 'on', tiles.on[n] === undefined ? '' : tiles.all[tiles.on[n]])));
        keys.replaceChildren(...tiles.all.map((c, n) => { const k = el('button', 'nw-key', c); k.type = 'button'; k.disabled = tiles.on.includes(n); k.addEventListener('click', () => tap(n)); return k; }), Object.assign(btn('지우기', 'plain mini', () => { tiles.on = []; audio.pop(); draw(); }), { disabled: !tiles.on.length }));
      };
      const tap = (n) => { if (tiles.on.length >= letters.length) return; tiles.on.push(n); audio.pop(); draw(); if (tiles.on.length < letters.length) return; if (tiles.on.map((q) => tiles.all[q]).join('') === word) { tiles = null; audio.pick(); win(w, i + 1); } else { audio.nibble(); slots.classList.add('no'); setTimeout(() => { if (!tiles || !slots.isConnected) return; tiles.on = []; slots.classList.remove('no'); draw(); }, 620); } };
      draw(); row.append(slots, keys);
    });
    if (done > 2) box.append(el('p', 'nw-won', w === issueNow() ? '다음 월요일에 새 퀴즈가 실려요.' : '지난 신문의 퀴즈까지! 대단해요.')); else box.append(el('p', 'nw-won', w === issueNow() ? `다 맞히면 ${ISLAND.coin} ${NEWS.pay}개를 드려요.` : '지난 퀴즈는 상품 없이 풀어 볼 수 있어요.')); return box;
  }
  function win(w, n) {
    const m = save.met; m[`nq:${w}`] = n; let said = '딩동댕! 맞았어요!';
    if (n > 2 && w === issueNow() && (m.nqw || 0) < w) {
      m.nqw = w; m.nqn = (m.nqn || 0) + 1; coins(NEWS.pay); said = `모두 맞혔어요! ${ISLAND.coin} ${NEWS.pay}개를 받았어요`; audio.fanfare();
      if (m.nqn === 1) { gain(NEWS.hat); note(NEWS.hat, `${josa(ITEMS[NEWS.hat].name, '을', '를')} 받았어요!`); } if (m.nqn === NEWS.need) { gain(NEWS.stack); note(NEWS.stack, `${josa(ITEMS[NEWS.stack].name, '을', '를')} 받았어요!`); }
    }
    Object.keys(m).filter((k) => k.startsWith('nq:') && +k.slice(3) < issueNow() - KEEP).forEach((k) => { delete m[k]; }); touch(); page({ keep: true, said });
  }

  /* ---------- 신문 펼치기 ---------- */
  function page(arg = {}) {
    const now = issueNow(); if (arg.w) week = arg.w; if (!arg.keep && !arg.w) week = now; if (week > now || week < FIRST) week = now; const w = week, body = document.getElementById('modalBody'), y = arg.keep && body ? body.scrollTop : 0;
    if (!asked) { asked = true; readContest().then((r) => { if (r && typeof r === 'object') { ranks = r; remember(r); panels.redraw('news', { keep: true }); } }).catch(() => {}); }
    if (w === now && unread()) { save.met.paper = now; touch(); }
    const q = gather(w), top = lead(q), star = cup(q), scene = () => (pic ? el('figure', '', pic.canvas, el('figcaption', '', pic.text)) : null), goods = () => (top.items.length ? el('div', 'nw-items', top.items.map((id) => el('div', '', icon(id, 50), el('small', '', ITEMS[id].name)))) : null), live = w === now, pic = photo(w), fact = at(FACTS, w - FIRST), chat = at(CHATS, w - FIRST), ads = [at(ADS, (w - FIRST) * 2), at(ADS, (w - FIRST) * 2 + 1)];
    const sky = (d) => { const s = [1, 2].map((p) => skyOf(d * 4 + p)); return s.includes('snow') ? 'snow' : s.includes('rain') ? 'rain' : s[0]; }, sat = iso(q.mon + 5), old = weekOf(q.mon - 8), high = old.price.indexOf(Math.max(...old.price)), paint = artDay((q.mon + 2) * DAY + 36e5 * 3);
    const sleds = WHO.map((v) => [v, bookOf(v).sled]).filter(([, s]) => s).sort((m, n) => m[1].t - n[1].t), men = live ? WHO.map((v) => [v, bookOf(v).snow]).filter(([, s]) => s) : [];
    const cols = [
      star ? top.calm ? art(pic ? '섬의 풍경' : top.title, scene()) : art(top.title, scene(), para(top.text), goods()) : null,
      q.wins.some((l) => l.rows.length > 1) ? art('대회 순위', ...q.wins.map((l) => { const k = kindOf(l.d); return el('div', 'nw-rank', el('b', '', `${dayName(l.d)} ${CONTEST[k].name}`), ...l.rows.slice(0, 3).map((r, i) => el('p', '', `${i + 1}등 ${r.n}`, el('span', '', CONTEST[k].text(r.s))))); })) : null,
      q.rare.length || live && special().free.length ? art('곰실 상점 특별전', ...q.rare.slice(0, 4).map(([id, m]) => el('div', 'nw-win', icon(id, 42), el('p', '', `온 섬에 하나뿐인 ${josa(ITEMS[id].name, '이', '가')} ${m.n}님 품으로 갔습니다.`))), live && special().free.length ? para(`지금 특별전은 '${special().name}'. ${special().last}까지입니다. 곰실 씨는 "망설이면 늦어!"라고 말했습니다.`) : null) : null,
      art('이번 주 날씨', el('div', 'nw-sky', [0, 1, 2, 3, 4, 5, 6].map((i) => { const d = q.mon + i, s = sky(d); return el('div', live && d === dayNo() ? 'now' : '', el('span', '', WEEK[(d + 4) % 7]), icon(`sky-${s}`, 32), el('small', '', SKY[s].name)); }))),
      art('장터와 대회', para(`수요일에는 그림 장수 족자비가 옵니다.${paint.week >= 0 ? ` "「${ITEMS[stockOf(paint.week)[0]].name.replace(/[「」]/g, '')}」도 가져갑니다"라고 귀띔했습니다.` : ''}`), para(`${w < START ? `토요일 낚시 대회는 ${josa(WATERS[waterOf(sat)], '이', '가')} 대회장, 일요일은 곤충 대회입니다.` : `이번 주말 대회 후보는 ${choices(w).map((k) => CONTEST[k].name).join(', ')}입니다. 금요일까지 광장의 대회장에서 투표하면 두 가지가 열립니다.`} 순무 장수 두둑도 일요일에 옵니다.`), numberOf(w) > 1 ? para(`지난주 순무는 ${WEEK[Math.floor(high / 2) + 1]}요일 ${high % 2 ? '오후' : '오전'}에 ${old.price[high]}${ISLAND.coin}로 가장 비쌌습니다. (일요일 값은 ${old.buy})`) : null),
      q.build.length && live ? art('마을 사업', ...q.build.map((f) => { const p = siteOf(f).data.paid, c = TOWN[f].cost; return el('div', 'nw-bar', el('p', '', `${TOWN[f].name} ${won(p)} / ${won(c)}`), el('div', 'thinbar', Object.assign(el('i'), { style: `width:${Math.min(100, Math.round(p / c * 100))}%` }))); }), para('다람 씨는 "한 개도 큰 힘이 돼요, 콩콩!" 하고 말했습니다.')) : null,
      live && (sleds.length || men.length) ? art('겨울 놀이터', men.length ? el('div', 'nw-men', men.map(([v, s]) => { const c = el('canvas'); c.width = 150; c.height = 170; drawMan(c.getContext('2d'), s, 150, 170); return el('div', '', c, el('small', '', `${s.t} (${penName(v)})`)); })) : null, sleds.length ? para(`눈썰매에서 가장 빠른 친구는 ${penName(sleds[0][0])}님, 기록은 ${(sleds[0][1].t / 100).toFixed(2)}초입니다.`) : null) : null,
      q.posts.length ? art('게시판에서', ...q.posts.slice(0, 2).map((p) => { const b = el('blockquote', '', el('p', '', p.body), el('cite', '', p.name)); b.style.background = NOTE_COLORS[p.color]; return b; })) : null,
      art(`이 주의 인터뷰: ${pal(chat[0])}`, el('div', 'nw-chat', face(chat[0], 54), el('div', '', el('p', 'q', chat[1]), para(`"${chat[2]}"`)))),
      art(fact[0], para(fact[1])),
      el('section', 'nw-art ads', el('h4', '', '알림'), ...ads.map(([id, t]) => el('p', '', el('b', '', `${pal(id)} `), t)))
    ].filter(Boolean);
    const tabs = []; for (let i = now; i >= Math.max(FIRST, now - KEEP + 1); i--) tabs.push(i);
    panels.fill(...head('종이섬 신문', arg.said || (live ? HELLO[w % HELLO.length] : '지난 신문을 다시 펼쳤어요.')), tabs.length > 1 ? el('div', 'tabs nw-tabs', tabs.map((i) => { const t = el('button', `tab${i === w ? ' on' : ''}`, `제${numberOf(i)}호`); t.type = 'button'; t.setAttribute('aria-pressed', String(i === w)); t.addEventListener('click', () => { tiles = null; audio.paper(); page({ w: i }); body.scrollTop = 0; }); return t; })) : null,
      el('article', 'newspaper', el('header', '', el('small', '', `제${numberOf(w)}호${numberOf(w) === 1 ? ' (창간호)' : ''}`), el('h3', '', '종이섬 신문'), el('small', '', `${iso(q.mon).slice(0, 4)}년 ${say(q.mon)} 월요일`)),
        star ? el('section', 'nw-lead', el('h2', '', star.title), el('div', `nw-stars${star.list.length > 1 ? ' two' : ''}`, star.list.map((x) => el('figure', '', winnerPhoto(x), el('figcaption', '', holding(x))))), ...star.text.map(para)) : el('section', 'nw-lead', el('h2', '', top.title), scene(), para(top.text), goods()),
        el('div', 'nw-cols', cols), quiz(w), el('footer', '', `펴낸이 ${pal('rooster')} · 그림 종이섬 사진부`)));
    if (arg.keep) body.scrollTop = y;
  }
  panels.add('news', page);
  return { unread, open(w) { audio.paper(); tiles = null; panels.show('news', w ? { w } : {}); }, issueNow };
}
/* 신문 사진을 찍을 곳: 주마다 돌아가며 */
export function sightOf(w, places) { const own = houses().map((h) => [`${h.n}네 집`, h.x, h.z + .4, 2.1]), list = [...own, ...places]; const [name, x, z, y] = at(list, w * 2 + 1); return { name, x, z, y }; }
