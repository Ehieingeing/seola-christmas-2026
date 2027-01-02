/* 곰실 상점: 위쪽 탭(전체 · 씨앗 · 가구 …)을 누르면 진열대가 바뀌어요. 물건 목록은 goods.js, 씨앗과 도구는 data.js, 리미티드는 limited.js */
import { ITEMS, GROUPS, SHOP, SEEDS, CROPS, spanText, inSale, onSale, costOf, ISLAND } from './data.js';
import { kday } from './weather.js';
import { save, touch, addItem, countOf } from './save.js';
import { myHouse } from './net.js';
import { NOW, SEASON_NAME } from './season.js';
import { icon } from './icons.js';
import { onShelf, LIMITED, DAYS, special, leftText, caseKey, known, lotDay } from './limited.js';
import { LOTS } from './lots.js';
import { world } from './net.js';
import { el, btn, head, won, josa } from './panels.js';

const price = (n) => el('span', 'price', icon('coin', 22), won(n)), isSurface = (id) => ['paper', 'floor'].includes(ITEMS[id].kind);
/* 탭: [이름, 그림, 한마디] */
const TABS = {
  all: ['전체', 'bouquet', '상점 물건을 한눈에 모두 보여 줘요. 위의 탭을 누르면 한 가지만 골라 볼 수 있어요.'],
  seed: ['씨앗', 's-carrot', `오래 자라는 작물일수록 비싸게 팔려요. 금색 띠 봉투는 날마다 조금씩만 들어와요. 지금은 ${SEASON_NAME[NOW]} 씨앗도 팔아요!`],
  furn: [GROUPS.furn, 'sofa', '집에 놓을 큰 가구예요.'], prop: [GROUPS.prop, 'bearplush', '집 안을 아기자기하게 꾸며요.'], wall: [GROUPS.wall, 'wallclock', '벽 장식은 집 안 벽에 걸고, 깔개는 밟고 다녀요.'],
  paper: ['벽지', 'paper:3', '한 번 사면 언제든 다시 바를 수 있어요.'], floor: ['바닥재', 'floor:2', '한 번 사면 언제든 다시 깔 수 있어요.'], yard: [GROUPS.yard, 'parasol', '마당과 섬 어디에나 놓아요.'],
  lux: [GROUPS.lux, 'goldcone', '오래오래 모아서 사는 꿈의 물건이에요. 탈 수 있는 것도 있어요!'], wear: ['멋·간식', 'strawhat', '쓰고 들고 먹는 것들이에요.'], grocery: ['요리 재료', 'egg', '만들기의 요리에 써요. 식품관 부엌에서도 요리할 수 있어요.'], tool: ['도구', 'shovel', '섬살이에 도움이 되는 물건이에요.']
};
const forSale = Object.keys(ITEMS).filter((id) => ITEMS[id].cost && !ITEMS[id].limited);
/* 씨앗은 빨리 자라는 것부터, 묘목은 맨 뒤에 */
const secOf = (id) => (ITEMS[id].crop ? CROPS[ITEMS[id].crop].sec : 1e9);
/* 하루에 몇 개만 파는 씨앗: 오늘 산 개수를 met에 날짜와 함께 적어요 (20270103 뒤에 두 자리). 늘기만 하는 수라서 기록이 합쳐져도 더 살 수 없어요 */
const seedKey = (id) => `seed:${ITEMS[id].crop}`, dayNo = () => Number(kday().replaceAll('-', '')) * 100;
const boughtToday = (id) => { const v = save.met[seedKey(id)] || 0, d = dayNo(); return v > d && v < d + 100 ? v - d : 0; };
const seedLeft = (id) => { const c = CROPS[ITEMS[id].crop]; return c && c.day ? Math.max(0, c.day - boughtToday(id)) : Infinity; };
const shelf = (k) => (k === 'seed' ? Object.keys(SEEDS).filter((id) => inSale(id)).sort((a, b) => secOf(a) - secOf(b)) : k === 'tool' ? SHOP : forSale.filter((id) => { const it = ITEMS[id]; return k === 'lux' ? it.lux : it.lux ? false : k === 'wear' ? ['wear', 'food'].includes(it.kind) : isSurface(id) || it.kind === 'grocery' ? it.kind === k : it.group === k; }));

/* show, bodyEl: 창 · on: 소리와 할 일 · amount, many, reset: 개수 고르기 (panels.js) */
export function createShop({ show, bodyEl, purse, amount, many, reset, layOn, claim, onGot, onCoins, onLook, onDecor, close, audio, tip, is, wait }) {
  let tab = 'all', sure = null, line = null, sold = '', listing = false;      /* listing: 리미티드 도록을 펴 놓았는지 */
  const shown = () => `${onShelf().join()}|${caseKey()}`;
  /* 창을 내려서 보고 있으면 맨 위의 한마디가 안 보이니까 쪽지로도 알려 줘요 */
  const say = (t) => { draw(t); if (bodyEl.scrollTop > 40) tip(t, 4200); }, short = (n) => { audio.nibble(); say(`${ISLAND.coin}이 ${won(n - save.coins)}개 모자라요.`); };

  function card(id) {
    const it = ITEMS[id], cost = costOf(id), has = countOf(id), once = isSurface(id), mine = myHouse(), lay = it.kind === 'paper' ? '바르기' : '깔기', used = once && mine && mine.data[it.kind] === it.at;
    /* 이미 산 벽지와 바닥재는 여기서 바로 우리 집에 발라요 */
    const done = once && has && (used || !mine); if (once && has && !done) { const b = btn(lay, '', () => layOn(it)); b.setAttribute('aria-label', `${it.name} 우리 집에 ${lay}`); return el('div', 'good has', icon(id, 60), el('div', '', el('b', '', it.name), el('p', '', it.note), el('span', 'cost', '샀어요')), b); }
    const b = btn(done ? (used ? '쓰는 중' : '샀어요') : sure === id ? '정말 살래요' : '사기', done || save.coins < cost ? 'plain' : 'green', () => {
      if (save.coins < cost) { short(cost); return; }
      /* 명품은 비싸니까 한 번 더 물어봐요 */
      if (it.lux && sure !== id) { sure = id; audio.pop(); say(`${josa(it.name, '은', '는')} ${ISLAND.coin} ${won(cost)}개예요. 한 번 더 누르면 사요.`); return; } sure = null; const want = many(id); let n = 0; while (n < want && addItem(id)) { onGot(id); n++; } if (!n) { audio.nibble(); say('가방이 꽉 차서 담을 수 없어요. 먼저 물건을 팔아 주세요.'); return; }
      onCoins(-cost * n); audio.pick(); if (n > 1) { reset(id); say(`${josa(it.name, '을', '를')} ${n}개 샀어요!${n < want ? ' 가방이 꽉 차서 더 담지 못했어요.' : ''}`); return; } let more = it.ride ? '꾸미기에서 섬에 놓고 다가가면 탈 수 있어요!' : it.out ? '꾸미기에서 섬에 놓아 보세요.' : it.wall ? '집에 들어가 꾸미기에서 벽에 걸어 보세요.' : once ? (mine ? `${lay}를 누르면 우리 집에 바로 ${it.kind === 'paper' ? '발라요' : '깔아요'}.` : '집을 지으면 쓸 수 있어요.') : it.kind === 'food' ? '가방에서 먹을 수 있어요.' : it.kind === 'grocery' ? '만들기에서 요리해 보세요.' : '꾸미기에서 놓아 보세요.';
      if (it.kind === 'wear') more = tryOn(id); say(`${josa(it.name, '을', '를')} 샀어요! ${more}`);
    }); b.disabled = !!done; b.setAttribute('aria-label', `${it.name} ${done ? '샀어요' : '사기'}`);
    return el('div', `good${done ? ' has' : ''}`, icon(id, 60), el('div', '', el('b', '', it.name, has && !once ? el('small', '', ` ${has}개 있음`) : null), el('p', '', it.note), el('span', 'cost', price(cost), cost < it.cost ? el('s', '', won(it.cost)) : null, cost < it.cost ? el('em', '', '반값') : null)), ['grocery', 'food'].includes(it.kind) ? amount(id, Math.floor(save.coins / cost), b, (n) => { b.textContent = n > 1 ? `${n}개 사기` : '사기'; }) : b);
  }
  const tryOn = (id) => { const s = ITEMS[id].slot, more = ITEMS[id].limited ? ' 하고서 폴짝 뛰면 특별한 일이 생겨요!' : ''; if (save.wear[s]) return `가방의 꾸미개 탭에서 바꿔 쓸 수 있어요.${more}`; save.wear[s] = id; touch(); onLook(); return more ? `바로 해 봤어요! 폴짝 뛰면 특별한 일이 생겨요.` : '바로 써 봤어요!'; };
  function seed(id) {
    const cost = SEEDS[id], has = countOf(id), crop = ITEMS[id].crop, left = seedLeft(id), grow = crop && el('p', '', `${spanText(CROPS[crop].sec)} · 팔면 ${won(ITEMS[crop].price)}`);
    if (!left) { const b = btn('다 샀어요', 'plain', () => {}); b.disabled = true; return el('div', 'good', icon(id, 50), el('div', '', el('b', '', ITEMS[id].name, has ? el('small', '', ` ${has}개`) : null), grow, el('p', '', '내일 또 들어와요')), b); }
    const b = btn('사기', save.coins < cost ? 'plain' : 'green', () => { if (save.coins < cost) { short(cost); return; } const n = Math.min(many(id), Math.floor(save.coins / cost), seedLeft(id)); if (!n) { draw(); return; } onCoins(-cost * n); if (left < Infinity) { save.met[seedKey(id)] = dayNo() + boughtToday(id) + n; touch(); } for (let i = 0; i < n; i++) addItem(id); reset(id); audio.pick(); say(`${josa(ITEMS[id].name, '을', '를')}${n > 1 ? ` ${n}개` : ''} 샀어요! ${ITEMS[id].kind === 'seed' ? '밭 앞에서 심어 보세요.' : '꾸미기의 나무에서 심어 보세요.'}`); });
    b.setAttribute('aria-label', `${ITEMS[id].name} 사기`); return el('div', 'good', icon(id, 50), el('div', '', el('b', '', ITEMS[id].name, has ? el('small', '', ` ${has}개`) : null), grow, el('span', 'cost', price(cost), left < Infinity ? el('small', '', `오늘 ${left}개 남음`) : null)), amount(id, Math.min(left, Math.floor(save.coins / cost)), b, (n) => { b.textContent = n > 1 ? `${n}개 사기` : '사기'; }));
  }
  function tool(g) {
    const has = g.has(save), locked = !has && g.need && !g.need(save), b = btn(has ? '샀어요' : locked ? '아직' : '사기', has || locked || save.coins < g.price ? 'plain' : 'green', () => { if (save.coins < g.price) { short(g.price); return; } onCoins(-g.price); g.buy(save); touch(); audio.fanfare(); say(`${josa(g.name, '을', '를')} 샀어요!`); });
    b.disabled = !!(has || locked); return el('div', `good${has ? ' has' : ''}`, icon(g.id, 60), el('div', '', el('b', '', g.name), el('p', '', locked ? (g.id === 'rod2' ? '먼저 뒤뚱에게 낚싯대를 받아야 해요.' : '먼저 가방 주머니를 사야 해요.') : g.note), price(g.price)), b);
  }
  /* 온 섬에 하나뿐인 명품: 늘 있는 것은 팔리면 아예 안 보이고, 특별전에 나온 것은 그 차례가 끝날 때까지 누가 샀는지 보여요 */
  function only(id) {
    const it = ITEMS[id], gone = world.sold[id]; if (gone) return el('div', 'good only gone', icon(id, 84), el('div', '', el('b', '', it.name), el('p', '', gone.v === save.who ? '내가 주인이에요!' : `${gone.n}님이 주인이 됐어요.`)), el('span', 'sold-mark', '팔렸어요'));
    const b = btn(sure === id ? '정말 살래요' : '사기', save.coins < it.cost ? 'plain' : 'green', async () => {
      if (save.coins < it.cost) { short(it.cost); return; } if (sure !== id) { sure = id; audio.pop(); say(`${josa(it.name, '은', '는')} 온 섬에 하나뿐이에요. ${ISLAND.coin} ${won(it.cost)}개예요. 한 번 더 누르면 내 것이 돼요!`); return; }
      sure = null; const r = await wait(() => claim(id)); if (r === 'ok') audio.fanfare(); else audio.nibble(); const more = r === 'ok' && it.kind === 'wear' ? tryOn(id) : it.ride ? '꾸미기에서 섬에 놓고 다가가면 탈 수 있어요!' : it.out ? '꾸미기에서 섬에 놓아 보세요.' : '꾸미기에서 집이나 섬에 놓아 보세요.', text = r === 'ok' ? `축하해요! 온 섬에 하나뿐인 ${it.name}의 주인이 됐어요. ${more}` : r === 'taken' ? `앗, 한발 늦었어요! ${josa(it.name, '은', '는')} 방금 다른 친구가 샀어요.` : r === 'gone' ? '앗, 그사이 특별전이 바뀌었어요! 새로 들어온 물건을 구경해 보세요.' : r === 'poor' ? `${ISLAND.coin}이 모자라요.` : '지금은 연결이 안 돼요. 잠시 뒤에 다시 눌러 주세요.'; if (is()) say(text); else tip(text, 5000);
    }); b.setAttribute('aria-label', `${it.name} 사기`); return el('div', 'good only', icon(id, 84), el('div', '', el('b', '', it.name), el('p', '', it.note), el('span', 'cost', price(it.cost))), b);
  }
  const rare = () => { const left = onShelf(); return left.length ? el('section', 'limited', el('header', '', el('b', '', '리미티드 명품'), el('span', '', `섬에 딱 하나씩! 써 보면 저마다 특별한 공연이 펼쳐져요. ${left.length}개\u00a0남았어요.`)), tab === 'lux' ? el('div', 'shop-list two', left.map(only)) : el('div', 'rare-row', left.map(peek))) : null; };
  /* 전체 탭에서는 작게 보여 주고, 누르면 명품 탭에서 자세히 봐요 */
  const peek = (id) => { const gone = world.sold[id], b = el('button', `rare${gone ? ' gone' : ''}`, icon(id, 64), el('b', '', ITEMS[id].name), gone ? el('span', 'sold-mark', '팔렸어요') : price(ITEMS[id].cost)); b.type = 'button'; b.addEventListener('click', () => turn('lux')); return b; };
  /* ---------- 3일마다 바뀌는 특별전 ---------- */
  function event() {
    const s = special(); if (!s.list.length) return null; const big = tab === 'lux';
    return el('section', 'limited event', el('header', '', el('b', '', `${DAYS}일 특별전 · ${s.name}`), el('span', 'until', `${s.last}까지 · ${leftText(s.left)} 남음`), big ? el('span', '', `곰실: "${s.say}"`) : null), big ? el('div', 'shop-list two', s.list.map(only)) : el('div', 'rare-row', s.list.map(peek)),
      big ? el('div', 'coming', s.next.length ? el('div', 'shades', s.next.map((id) => icon(id, 48))) : null, el('p', '', s.next.length ? `다음 특별전: ${s.soon}. 안 팔린 물건은 한참 뒤에 다시 만날 수 있어요.` : '준비한 물건이 모두 주인을 만났어요!'), btn('리미티드 도록', 'mini', () => { listing = true; audio.paper(); draw(); bodyEl.scrollTop = 0; })) : null);
  }
  /* 리미티드 도록: 온 섬의 리미티드가 지금 누구에게 있는지 */
  function catalog() {
    const s = special(), have = LIMITED.filter((id) => world.sold[id]).length, cell = (id) => { const on = known(id), w = world.sold[id]; return el('div', `lot-cell${w ? ' own' : ''}${on ? '' : ' dark'}`, icon(id, 64), el('b', '', on ? ITEMS[id].name : '???'), el('small', '', w ? (w.v === save.who ? '내 것!' : `${w.n}님`) : !on ? '비밀' : s.list.includes(id) ? '지금 판매 중' : ITEMS[id].limited === 1 ? '판매 중' : '다시 올 거예요')); };
    const back = () => { const b = btn('상점으로 돌아가기', 'plain', () => { listing = false; audio.paper(); draw(); bodyEl.scrollTop = 0; }); return b; }, part = (name, note, ids) => el('section', 'lot', el('h3', '', name, el('small', '', note)), el('div', 'lot-row', ids.map(cell)));
    show(...head('리미티드 도록', '온 섬에 하나뿐인 물건과 그 주인을 적어 둔 책이에요.'), el('p', 'lot-sum', `주인을 만난 물건 ${have} / ${LIMITED.length}`), back(), part('늘 있는 명품', '팔릴 때까지 상점에 있어요', LIMITED.filter((id) => ITEMS[id].limited === 1)), LOTS.map((l, i) => (known(l.ids[0]) ? part(l.name, l.ids.some((id) => s.list.includes(id)) ? `지금 특별전 · ${s.last}까지` : '', l.ids) : part('비밀의 특별전', `${lotDay(i)} 공개`, l.ids))), back());
  }
  const turn = (k) => { tab = k; listing = false; sure = null; line = null; audio.paper(); draw(); bodyEl.scrollTop = 0; };

  /* ---------- 진열대 ---------- */
  function draw(said) {
    sold = shown(); if (listing) { catalog(); return; } const y = said ? bodyEl.scrollTop : 0, seen = said && line ? line.n : 0;
    const bar = el('div', 'aisles', el('div', 'aisle-tabs', Object.entries(TABS).map(([k, [name, pic]]) => { const b = el('button', `tab${tab === k ? ' on' : ''}`, icon(pic, 28), el('span', '', name)); b.type = 'button'; b.setAttribute('aria-pressed', String(tab === k)); b.addEventListener('click', () => turn(k)); return b; })));
    const sale = onSale(), mine = myHouse(), home = ['furn', 'prop', 'wall', 'paper', 'floor'], lists = el('div', 'shelf-list');
    const go = mine && home.includes(tab) && el('div', 'good go', icon(tab === 'paper' || tab === 'floor' ? `${tab}:${mine.data[tab]}` : 'tent', 48), el('div', '', el('b', '', '우리 집 인테리어'), el('p', '', '집에 가서 방에 입혀 보고 골라요.')), btn('바꾸러 가기', 'green', () => { const t = ['paper', 'floor'].includes(tab) ? tab : Object.keys(save.stash).some((id) => ITEMS[id] && ITEMS[id].kind === 'decor') ? 'decor' : 'paper'; close(); onDecor(t); }));
    const cheap = ['all', 'furn'].includes(tab) && el('section', 'sale', el('span', 'lbl', '오늘의 반값'), el('div', 'shop-list two', sale.map(card)));
    /* 전체는 물건이 많아서, 내려가는 만큼만 차례차례 펼쳐요 */
    const wait_ = (tab === 'all' ? Object.keys(TABS).slice(1) : [tab]).flatMap((k) => { const list = shelf(k).filter((q) => k === 'seed' || k === 'tool' || !sale.includes(q) || !cheap), make = k === 'seed' ? seed : k === 'tool' ? tool : card; return list.map((q, i) => ({ make, q, title: tab === 'all' && !i ? [TABS[k][0], list.length] : null, first: !i })); });
    let grid = null; const mine_ = line = { n: 0, more(n) { while (n-- > 0 && wait_.length) { const w = wait_.shift(); if (w.first) { grid = el('div', 'shop-list two'); lists.append(el('section', 'aisle', w.title ? el('h3', '', w.title[0], el('small', '', `${w.title[1]}가지`)) : null, grid)); } grid.append(w.make(w.q)); mine_.n++; } return wait_.length; } };
    line.more(Math.max(24, seen)); show(...head('곰실 상점', said || TABS[tab][2]), purse(), bar, go, ['all', 'lux'].includes(tab) ? event() : null, ['all', 'lux'].includes(tab) ? rare() : null, cheap, lists, el('p', 'hint', '여기에 없는 가구와 꾸미개는 만들기에서 직접 만들 수 있어요!')); if (said) bodyEl.scrollTop = y; fill();
  }
  function fill() { if (!is() || !line) return; while (bodyEl.scrollTop + bodyEl.clientHeight > bodyEl.scrollHeight - 700 && line.more(16)); }
  bodyEl.addEventListener('scroll', fill, { passive: true });
  return {
    draw(a) { listing = a === 'lots'; if (TABS[a]) { tab = a; line = null; } draw(); }, say,
    /* 보고 있는 동안 리미티드가 팔리거나 특별전이 바뀌면 바로 고쳐 그려요 */
    sync() { if (is() && (listing || ['all', 'lux'].includes(tab)) && sold !== shown()) { const y = bodyEl.scrollTop, n = line ? line.n : 0; sure = null; draw(); if (!listing) line.more(n); bodyEl.scrollTop = y; } }
  };
}
export const limitedCount = LIMITED.length;
