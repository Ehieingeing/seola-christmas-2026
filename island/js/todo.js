/* 할 일 이어 가기: 날마다 바뀌는 할 일 세 가지와, 하나씩 이뤄 가는 큰 목표. 수첩의 '할 일' 탭과 화면 왼쪽 위 쪽지에 나와요.
   세는 법: 모은 수(save.seen)나 한 일의 횟수(save.count의 t:이름, tally로 세요)를 아침에 적어 두고, 그보다 늘어난 만큼이 오늘 한 것이에요.
   적는 곳(save.met): dt 날짜와 고른 세 가지 · db:이름 아침의 수 · dk:이름 해낸 날 · bg:이름 이룬 큰 목표(1 상을 받음, 2 이 기능이 생기기 전에 이미 이룸) · bgn 살펴본 목표 수 */
import { ITEMS, BOOK, GOALS, RECIPES, TOWN, ISLAND, BRIDGE_COST, setsIn, plansOf } from './data.js';
import { icon } from './icons.js';
import { save, touch } from './save.js';
import { world, me, myHouse, isOpen, bridgeBuilt } from './net.js';
import { BONDS, HEARTS } from './bonds.js';
import { dayNo } from './trip.js';
import { roll } from './weather.js';
import { PLACES } from './where.js';
import { el, btn, head, won } from './panels.js';

export const TODO = { pay: 50, all: 100, from: 10 };      /* 하나에 50, 셋을 다 하면 100 더. from: 처음 할 일을 이만큼 하면 날마다 할 일이 시작돼요 */
const T = (k) => save.count[`t:${k}`] || 0, M = (k) => save.met[k] || 0;
export const tally = (k, n = 1) => { save.count[`t:${k}`] = T(k) + n; touch(); };
const sum = (...k) => Object.entries(save.seen).reduce((t, [id, s]) => t + (ITEMS[id] && k.includes(ITEMS[id].kind) ? s.n : 0), 0), found = (test) => Object.keys(save.seen).filter((id) => ITEMS[id] && test(ITEMS[id], id)).length, kind = (k) => found((i) => i.kind === k);
const level = (id) => HEARTS.filter((n) => M(`fp:${id}`) >= n).length, hearts = () => Object.keys(BONDS).reduce((t, id) => t + level(id), 0);

/* ---------- 오늘의 할 일: 순서가 저장되니까 새 것은 끝에만 더해요. on: 지금 할 수 있는지 · go: 데려다줄 곳이나 열 창 ---------- */
const DAILY = [
  { id: 'fish', text: '물고기 3마리 낚기', need: 3, pic: 'carp', n: () => T('fish'), on: () => save.rod, go: 'river' },
  { id: 'fruit', text: '나무를 흔들어 과일 6개 줍기', need: 6, pic: 'apple', n: () => T('fruit'), go: 'fruit' },
  { id: 'bug', text: '곤충 2마리 잡기', need: 2, pic: 'swallowtail', n: () => sum('bug'), go: 'bug' },
  { id: 'crop', text: '밭에서 농작물 6개 거두기', need: 6, pic: 'carrot', n: () => sum('crop'), on: () => [...world.things.values()].some((t) => t.k === 'field' && t.o === me.id), go: 'field' },
  { id: 'cook', text: '요리 하나 만들기', need: 1, pic: 'bibimbap', n: () => T('cook'), go: 'craft:food' },
  { id: 'make', text: '가구나 꾸미개 하나 만들기', need: 1, pic: 'chair', n: () => T('make'), go: 'craft:decor' },
  { id: 'errand', text: '마을사무소에서 오늘의 부탁 하나 들어주기', need: 1, pic: 'featherpen', n: () => T('errand'), on: () => save.kit, go: 'office' },
  { id: 'talk', text: '섬 친구 3명과 이야기하기', need: 3, pic: 'heart', n: () => T('talk') },
  { id: 'gift', text: '섬 친구에게 선물 하나 하기', need: 1, pic: 'bouquet', n: () => T('gift'), go: 'notebook:friends' },
  { id: 'bird', text: '살금살금 다가가 새 한 마리 만나기', need: 1, pic: 'whiteeye', n: () => sum('bird') },
  { id: 'rock', text: '바위를 두드려 돌 3개 얻기', need: 3, pic: 'stone', n: () => sum('rock'), go: 'rock' },
  { id: 'beach', text: '바닷가에서 4개 줍기', need: 4, pic: 'shell', n: () => sum('beach'), go: 'beach' },
  { id: 'forest', text: '숲에서 4개 줍기', need: 4, pic: 'mushroom', n: () => sum('forest'), go: 'forest' },
  { id: 'flower', text: '꽃 4송이 꺾기', need: 4, pic: 'tulip', n: () => sum('flower'), go: 'meadow' },
  { id: 'dig', text: '땅이나 궤짝, 주머니에서 보물 하나 찾기', need: 1, pic: 'ammonite', n: () => sum('fossil', 'bone', 'relic', 'modern', 'plant', 'arbor'), on: () => save.kit },
  { id: 'sell', text: '곰실 상점에 물건 팔기', need: 1, pic: 'coin', n: () => T('sell'), go: 'shop' },
  { id: 'mill', text: '풍차 방앗간 대회 한 판 하기', need: 1, pic: 'millcup', n: () => T('mill'), on: bridgeBuilt, go: 'mill' },
  { id: 'pat', text: '반려동물 쓰다듬기', need: 1, pic: 'catears', n: () => T('pat'), on: () => save.pet, go: 'pet' },
  { id: 'feed', text: '수족관 의자에 앉아 먹이 주기', need: 1, pic: 'goldfish', n: () => T('feed'), on: () => isOpen('aquarium'), go: 'aquarium' }
];

/* ---------- 큰 목표. after: 앞의 것을 이뤄야 나와요 ---------- */
const BIG = [
  { id: 'friend', text: '섬 친구 한 명과 하트 하나 채우기', need: 1, pay: 200, pic: 'heart', n: () => Object.keys(BONDS).filter((id) => level(id) > 0).length, go: 'notebook:friends' },
  { id: 'errand', text: '오늘의 부탁 5번 들어주기', need: 5, pay: 200, pic: 'featherpen', n: () => T('errand'), go: 'office' },
  { id: 'room', text: '주민 방 하나 꾸며 주기', need: 1, pay: 200, pic: 'bed', n: () => Object.keys(BONDS).filter((id) => M(`gr:${id}`)).length, tip: '섬 친구에게 말을 걸어 "방 꾸며 줄까?"를 골라 보세요' },
  { id: 'bird', text: '새 8가지 만나기', need: 8, pay: 200, pic: 'whiteeye', n: () => kind('bird'), go: 'book:life' },
  { id: 'mix', text: '섞인 꽃 3가지 피우기', need: 3, pay: 300, pic: 'yellowtulip', n: () => kind('mix'), go: 'book:nature' },
  { id: 'cook', text: '요리 10가지 만들어 보기', need: 10, pay: 200, pic: 'bibimbap', n: () => found((i, id) => i.kind === 'food' && RECIPES[id]), go: 'craft:food' },
  { id: 'sign', text: '별자리 5가지 잇기', need: 5, pay: 200, pic: 'telescope', n: () => kind('sign'), on: () => isOpen('observatory'), go: 'observatory' },
  { id: 'song', text: '음반 5장 찾기', need: 5, pay: 200, pic: 'r-island', n: () => kind('song'), go: 'book:sky' },
  { id: 'trip', text: '탐험 섬에 3번 다녀오기', need: 3, pay: 300, pic: 'globe', n: () => M('trips'), go: 'dock' },
  { id: 'palace', text: '용왕님께 요리 3번 드리기', need: 3, pay: 200, pic: 'conchbread', n: () => M('sv'), go: 'turtle' },
  { id: 'mill', text: '풍차 방앗간 대회에서 동메달 받기', need: 1, pay: 200, pic: 'floursack', n: () => save.mill.medal, on: bridgeBuilt, go: 'mill' },
  { id: 'book300', text: '도감 300가지 채우기', need: 300, pay: 300, pic: 'bookshelf', n: () => inBook(), go: 'book' },
  { id: 'make30', text: '만들기로 30가지 만들어 보기', need: 30, pay: 300, pic: 'chair', n: () => found((i, id) => RECIPES[id]), go: 'craft:decor' },
  { id: 'set', text: '세트 가구를 우리 집 한 방에 모두 놓기', need: 1, pay: 300, pic: 'table', n: () => { const h = myHouse(); return h ? new Set(plansOf(h.data).flatMap(([, , p]) => setsIn(p.items))).size : 0; }, go: 'craft:sets' },
  { id: 'annex', text: '우리 집에 방 하나 늘리기', need: 1, pay: 300, pic: 'annex:g', n: () => { const h = myHouse(); return h ? ['b', 'g', 'r'].filter((p) => h.data[p]).length : 0; }, go: 'home' },
  { id: 'turnip', text: '순무 장사로 한 주에 500솔방울 벌기', need: 500, pay: 200, pic: 'turnip', n: () => M('tn:top'), tip: '일요일에 장터에서 사서, 평일에 곰실 상점에서 비쌀 때 팔아요' },
  { id: 'wool', text: '햇살 목장에서 양털 얻기', need: 1, pay: 200, pic: 'wool', n: () => sum('ranch'), on: () => isOpen('ranch'), go: 'ranch' },
  { id: 'heart10', text: '섬 친구들과 하트 10개 채우기', need: 10, pay: 400, pic: 'heart', after: 'friend', n: hearts, go: 'notebook:friends' },
  { id: 'room3', text: '주민 방 3곳 꾸며 주기', need: 3, pay: 400, pic: 'bed', after: 'room', n: () => Object.keys(BONDS).filter((id) => M(`gr:${id}`)).length, tip: '방을 셋 꾸며 주면 가구 선물도 받아요' },
  { id: 'book400', text: '도감 400가지 채우기', need: 400, pay: 400, pic: 'bookshelf', after: 'book300', n: () => inBook(), go: 'book' },
  { id: 'make80', text: '만들기로 80가지 만들어 보기', need: 80, pay: 400, pic: 'chair', after: 'make30', n: () => found((i, id) => RECIPES[id]), go: 'craft:decor' },
  { id: 'book500', text: '도감 500가지 채우기', need: 500, pay: 500, pic: 'bookshelf', after: 'book400', n: () => inBook(), go: 'book' },
  { id: 'book600', text: '도감 600가지 채우기', need: 600, pay: 700, pic: 'bookshelf', after: 'book500', n: () => inBook(), go: 'book' }
];
export const inBook = () => BOOK.filter((id) => save.seen[id]).length;
const won_ = (g) => M(`bg:${g.id}`) > 0, ready = (g) => !won_(g) && (!g.on || g.on()) && (!g.after || M(`bg:${g.after}`)), part = (g) => Math.min(g.need, g.n());

/* ---------- 오늘의 세 가지 ---------- */
const picks = () => { const v = M('dt'); return Math.floor(v / 1e6) === dayNo() ? [Math.floor(v / 1e4) % 100, Math.floor(v / 100) % 100, v % 100].map((i) => DAILY[i]).filter(Boolean) : []; };
/* 날짜와 캐릭터로 골라요. 어제 나온 것과 지금 할 수 없는 것은 빼요 */
function choose() {
  const day = dayNo(), v = M('dt'), old = Math.floor(v / 1e6) === day - 1 ? [Math.floor(v / 1e4) % 100, Math.floor(v / 100) % 100, v % 100] : [], pool = DAILY.map((_, i) => i).filter((i) => !old.includes(i) && (!DAILY[i].on || DAILY[i].on())), who = { seola: 1, puppy: 2, bird: 3 }[save.who] || 0, out = [];
  for (let i = 0; i < 3; i++) out.push(pool.splice(Math.floor(roll(day * 31 + who * 7 + i) * pool.length), 1)[0]);
  save.met.dt = day * 1e6 + out[0] * 1e4 + out[1] * 100 + out[2]; out.forEach((i) => { save.met[`db:${DAILY[i].id}`] = DAILY[i].n(); }); touch();
}
const did = (d) => M(`dk:${d.id}`) === dayNo(), today = (d) => (did(d) ? d.need : Math.max(0, Math.min(d.need, d.n() - M(`db:${d.id}`))));
const firsts = () => GOALS.filter((g) => save.goals[g.id]).length;
const started = () => firsts() >= TODO.from && save.who;

/* ---------- 창과 살피기 ---------- */
/* env: { coins, audio, tip, cheer(), guide(곳), open(창, 무엇), changed() } */
export function createTodo(env) {
  let at = 0, shown = '', who = null, since = 0;
  /* 가끔 살펴서, 다 했으면 상을 줘요. 말이 겹치지 않게 한 번에 하나씩 */
  /* 오늘 것을 고르고, 이 기능이 생기기 전에 이미 이룬 큰 목표를 표시해요. 준비가 됐으면 true */
  function ready_() {
    if (!started() || world.mode === 'offline') return false;
    if (M('bgn') < BIG.length) { BIG.slice(M('bgn')).forEach((g) => { if (!won_(g) && part(g) >= g.need) save.met[`bg:${g.id}`] = 2; }); save.met.bgn = BIG.length; touch(); }
    if (!picks().length) choose(); return true;
  }
  function tick(clock) {
    if (clock < at) return; at = clock + 1.6; if (who !== save.who) { who = save.who; since = clock; } if (!ready_()) return;
    const d = picks().find((q) => !did(q) && today(q) >= q.need);
    if (d) {
      save.met[`dk:${d.id}`] = dayNo(); const left = picks().filter((q) => !did(q)).length, all = !left; env.coins(TODO.pay + (all ? TODO.all : 0)); env.audio[all ? 'fanfare' : 'pick'](); if (all) env.cheer();
      env.tip(all ? `오늘의 할 일을 모두 해냈어요! ${ISLAND.coin} ${TODO.pay + TODO.all}개를 받았어요` : `오늘의 할 일 완료! ${ISLAND.coin} ${TODO.pay}개를 받았어요. ${left}개 남았어요`, 4200); at = clock + 5; env.changed(); return;
    }
    const g = BIG.find((q) => ready(q) && part(q) >= q.need);
    if (g) { save.met[`bg:${g.id}`] = 1; env.coins(g.pay); env.audio.fanfare(); env.cheer(); env.tip(`큰 목표 달성! "${g.text}" ${ISLAND.coin} ${won(g.pay)}개를 받았어요`, 5200); at = clock + 6; env.changed(); return; }
    if (!M('news:todo') && clock - since > 32) { save.met['news:todo'] = 1; touch(); env.audio.paper(); env.tip('새 소식! 날마다 할 일 세 가지가 새로 나와요. 왼쪽 위 쪽지를 눌러 보세요', 6500); }
    const s = JSON.stringify(line()); if (s !== shown) { shown = s; env.changed(); }
  }
  /* 화면 왼쪽 위 쪽지: [꼬리표, 글]. 처음 할 일 → 오늘의 할 일 → 남은 처음 할 일 → 거의 다 된 큰 목표 → 도감 */
  function line() {
    const first = GOALS.find((x) => !save.goals[x.id]), d = started() ? picks().find((q) => !did(q)) : null;
    if (d) return ['오늘', d.need > 1 ? `${d.text} ${today(d)} / ${d.need}` : d.text];
    if (first) return ['할 일', first.id === 'bridge' && world.bridge ? `${first.text} ${won(world.bridge)} / ${won(BRIDGE_COST)}` : first.need ? `${first.text} ${Math.min(save.count[first.id] || 0, first.need)} / ${first.need}` : first.text];
    const g = BIG.filter((q) => ready(q) && part(q) < q.need).sort((a, b) => part(b) / b.need - part(a) / a.need)[0]; if (g) return ['목표', g.need > 1 ? `${g.text} ${won(part(g))} / ${won(g.need)}` : g.text];
    const n = inBook(); return ['할 일', n < BOOK.length ? `도감 채우기 ${n} / ${BOOK.length}` : '도감을 다 채웠어요!'];
  }
  const LABEL = { craft: '만들기', book: '도감 보기', notebook: '친구 보기', pet: '보러 가기', home: '우리 집' };
  function goBtn(g) {
    if (!g.go) return null; const [a, b] = g.go.split(':'); return btn(LABEL[a] || '가기', 'plain mini', () => { env.audio.pop(); if (LABEL[a]) env.open(a, b); else env.guide(a); });
  }
  function row(g, have, done, pay) {
    const coin = el('span', 'todo-pay', icon('coin', 18), won(pay)), k = el('i'); k.style.width = `${Math.round(have / g.need * 100)}%`;
    return el('div', `good todo${done ? ' has' : ''}`, icon(g.pic, 44), el('div', '', el('b', '', g.text), done ? el('p', '', '해냈어요!') : g.need > 1 ? el('div', 'todo-n', el('div', 'thinbar', k), el('small', '', `${won(have)} / ${won(g.need)}`), coin) : coin, !done && g.tip ? el('p', '', g.tip) : null), done ? el('span', 'todo-ok', '✓') : goBtn(g));
  }
  function page(tabs) {
    ready_(); const mine = picks(), left = mine.filter((d) => !did(d)).length, big = BIG.filter((g) => ready(g)), over = BIG.filter(won_), rest = GOALS.filter((g) => !save.goals[g.id]);
    return [...head('수첩', !started() ? `처음 할 일을 ${TODO.from}개 하면 날마다 새로운 할 일이 나와요.` : left ? `오늘의 할 일이 ${left}개 남았어요.` : '오늘의 할 일을 모두 해냈어요!'), tabs,
      ...(started() ? [el('div', 'todo-top', el('span', 'lbl', '오늘의 할 일'), el('small', '', left ? `셋을 다 하면 ${TODO.all}개를 더 받아요` : '자정이 지나면 새로 나와요')), el('div', 'shop-list', mine.map((d) => row(d, today(d), did(d), TODO.pay)))] : []),
      rest.length ? [el('div', 'todo-top', el('span', 'lbl', '처음 할 일'), el('small', '', `${firsts()} / ${GOALS.length}`)), el('div', 'goals', rest.map((g) => el('div', '', el('i'), g.id === 'bridge' && world.bridge ? `${g.text} (${won(world.bridge)} / ${won(BRIDGE_COST)})` : g.text)))] : null,
      ...(started() ? [el('div', 'todo-top', el('span', 'lbl', '큰 목표'), el('small', '', `${over.length} / ${BIG.length}`)), big.length ? el('div', 'shop-list', big.map((g) => row(g, part(g), false, g.pay))) : el('p', 'hint', '큰 목표를 모두 이뤘어요!'), over.length ? el('p', 'hint todo-over', `이룬 목표: ${over.map((g) => g.text).join(' · ')}`) : null] : [])].flat();
  }
  return { tick, line, page };
}
