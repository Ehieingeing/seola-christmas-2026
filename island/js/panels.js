/* 창: 가방, 상점, 도감, 지도, 이어하기 */
import { CAST, VILLAGERS } from '../../js/config.js';
import { ITEMS, WATERS, KINDS, GROUPS, SHOP, SEEDS, inSale, GOALS, onSale, costOf, ISLAND, BRIDGE_COST, BRIDGES, SPANS, RECIPES, HOME, MEAL, NOTE_COLORS, TEXT, TOWN, DONATE_REWARD, DINO_REWARD, BOOK, SETS, setOf, WINGS, DINOS, bonesOf, wingItems, takenBy, isKeepsake, RESIDENTS, KEEPERS, inStash, hot, priceOf, errands, today } from './data.js';
import { icon, photo } from './icons.js';
import { save, touch, addItem, countOf, spend, stockOf, useUp } from './save.js';
import { cloud, push, switchCharacter } from './sync.js';
import { SAND, GRASS, POND, PLACE, ROADS, riverX, riverHalf, spanAt } from './land.js';
import { world, me, houses, myHouse, myName, setHome, siteOf, isOpen, bridges, spanDone, canSpan, spansReady, donate as sendDonation, writePost, removePost, bridgeBuilt, live, line } from './net.js';
import { mail as post, WHO, inbox, outbox, unread, nameOfWho, readLetter, throwAway, takeGift, sendLetter, checkMail, paragraph } from './mail.js';
import { stars } from './town.js';
import { canFound } from './places.js';
import { pick, TINT, NOW, SEASON_NAME } from './season.js';
import { SKY, WHEN, forecast, snowCover } from './weather.js';
import { LEAF } from './decor.js';
import { createStudy } from './study.js';
import { createBag } from './bag.js';
import { isBond } from './bonds.js';
import { titleOf } from './titles.js';

const $ = (id) => document.getElementById(id);
export const won = (n) => n.toLocaleString('ko-KR');
export const ago = (t) => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : new Date(t).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }); };
export function el(tag, cls, ...kids) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  kids.flat().forEach((k) => { if (k !== null && k !== undefined && k !== false) e.append(k); });
  return e;
}
export const btn = (label, cls, fn) => { const b = el('button', `btn ${cls || ''}`, label); b.type = 'button'; b.addEventListener('click', fn); return b; };
const price = (n) => el('span', 'price', icon('coin', 22), won(n));
export const head = (title, sub) => { const h = el('h2', '', title); h.id = 'modalTitle'; return [h, sub ? el('p', 'sub', sub) : null]; };
/* 받침 있는 말 뒤에는 '을', 없으면 '를' */
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c % 28 ? a : b); };

const nameOf = (key) => (KEEPERS[key] || VILLAGERS[key]).name;

export function createPanels({ onEat, audio, onGot, onParty, onStamp, onGoEra, onGoRelics, onOpen, onClose, onCoins, onGoal, onCraft, onLook, onBuild, onSpots, onMove, onSite, onSpan, onGive, onRescue, onDecor, onFace, onShift, hunt, treesOf, friends, faceOf, tip, where }) {
  const modal = $('modal'), bodyEl = $('modalBody'), letter = modal.querySelector('.letter');
  let lastFocus = null;
  function show(...kids) { bodyEl.replaceChildren(...kids.flat().filter(Boolean)); }
  let page = '';
  function open(render, name) {
    if (modal.hidden) { lastFocus = document.activeElement; onOpen(); } page = name;
    modal.hidden = false; render(); bodyEl.scrollTop = 0; letter.focus({ preventScroll: true });
  }
  function close() { if (modal.hidden) return; if ($('tip').parentNode === modal) $('notes').before($('tip')); modal.hidden = true; page = ''; bodyEl.replaceChildren(); onClose(); if (lastFocus && lastFocus.isConnected && lastFocus.closest('.dock')) $('menuBtn').focus({ preventScroll: true }); }
  $('modalClose').addEventListener('click', close);
  let downOnBack = false;
  modal.addEventListener('pointerdown', (e) => { downOnBack = e.target === modal; });
  modal.addEventListener('click', (e) => { if (e.target === modal && downOnBack) close(); });
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...letter.querySelectorAll('button, input, textarea')].filter((x) => !x.disabled && x.offsetParent); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === letter)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- 가방 ---------- */
  function eat(id) { if (!spend(id)) return; save.boost = Date.now() + MEAL.sec * 1000; touch(); audio.pick(); close(); onEat(id, `${josa(ITEMS[id].name, '을', '를')} 냠냠! ${MEAL.sec}초 동안 걸음이 빨라져요`); }
  const isSurface = (id) => ['paper', 'floor'].includes(ITEMS[id].kind);
  const wingFor = (id) => Object.keys(WINGS).find((w) => WINGS[w].kinds.includes(ITEMS[id].kind));
  function wear(id) { const s = ITEMS[id].slot; save.wear[s] = save.wear[s] === id ? null : id; touch(); audio.paper(); onLook(); }
  function tools() {
    const own = [save.kit && ['shovel', '삽'], save.kit && ['can', '물뿌리개'], save.rod === 1 && ['rod', '낚싯대'], save.rod === 2 && ['rod2', '좋은 낚싯대'], save.shoes && ['shoes', '골판지 운동화']].filter(Boolean);
    return own.length ? el('div', 'tools', el('span', 'lbl', '내 도구'), own.map(([id, n]) => el('span', 'tool', icon(id, 30), n))) : null;
  }

  /* 가방과 팔기는 bag.js에 있어요 */
  const { bag, sell, box } = createBag({ show, bodyEl, on: {
    no: () => audio.nibble(), shift: () => onShift(),
    price: (id) => (isKeepsake(id) ? ITEMS[id].price : priceOf(id)), hot: () => hot(), purse: () => purse(), tools, eat, wear, spots: (id) => onSpots(id), place(id, to) { close(); onBuild(id, to); }, cook() { audio.pop(); tab = 'food'; page = 'craft'; craft('재료를 골라 요리해 보세요.'); bodyEl.scrollTop = 0; },
    where(id) {
      const it = ITEMS[id]; audio.pop(); if (it.kind === 'seed') { close(); tip('꾸미기에서 밭을 일군 다음, 밭 앞에서 심어 보세요'); return; }
      if (it.dino) { dino(it.dino); return; } tip(world.museum[id] ? '벌써 박물관에 전시되어 있어요. 남는 것은 곰실 상점에서 팔 수 있어요' : `박물관 ${WINGS[wingFor(id)].name}에 전시할 수 있어요`, 4600);
    },
    coins: (n) => onCoins(n), goal: () => onGoal('sell'), pop: () => audio.pop(), coin: () => audio.coin(), paper: () => audio.paper()
  } });
  const purse = () => el('div', 'purse', '내 솔방울', price(save.coins));
  /* 개수 고르기: 단추 밑에 − 3 + 와 최대. top: 지금 한꺼번에 할 수 있는 가장 많은 개수 · paint(n): 개수가 바뀔 때마다 */
  const counts = {}, MOST = 30;
  function amount(key, top, b, paint) {
    top = Math.min(MOST, top); if (top < 2) { counts[key] = 1; return b; }
    const num = el('b'), pm = (t, label, d) => { const q = btn(t, 'plain pm', () => { audio.pop(); set(counts[key] + d); }); q.setAttribute('aria-label', label); return q; }, minus = pm('−', '하나 덜', -1), plus = pm('+', '하나 더', 1), all = el('button', 'most', `최대 ${top}개`); all.type = 'button'; all.addEventListener('click', () => { audio.pop(); set(counts[key] === top ? 1 : top); });
    const set = (n) => { const k = counts[key] = Math.max(1, Math.min(top, n)); num.textContent = String(k); minus.disabled = k <= 1; plus.disabled = k >= top; paint(k); }; set(counts[key] || 1); return el('div', 'amount', b, el('div', 'step', minus, num, plus), all);
  }
  const many = (key) => counts[key] || 1;

  /* ---------- 상점: 사기 ---------- */
  const AISLES = { furn: GROUPS.furn, prop: GROUPS.prop, wall: GROUPS.wall, paper: '벽지', floor: '바닥재', yard: GROUPS.yard, lux: GROUPS.lux, wear: '멋·간식', grocery: '요리 재료', seed: '씨앗', tool: '도구' }, forSale = Object.keys(ITEMS).filter((id) => ITEMS[id].cost); let aisle = 'furn', sure = null;
  const SIGN = { furn: '집에 놓을 큰 가구예요.', prop: '집 안을 아기자기하게 꾸며요.', wall: '벽 장식은 집 안 벽에 걸고, 깔개는 밟고 다녀요.', yard: '마당과 섬 어디에나 놓아요.', lux: '오래오래 모아서 사는 꿈의 물건이에요. 탈 수 있는 것도 있어요!', paper: '한 번 사면 언제든 다시 바를 수 있어요.', floor: '한 번 사면 언제든 다시 깔 수 있어요.', wear: '쓰고 들고 먹는 것들이에요.', grocery: '만들기의 요리에 써요. 식품관 부엌에서도 요리할 수 있어요.', seed: `밭과 마당에 심어요. 봄, 여름, 가을, 겨울마다 다른 씨앗이 두 가지씩 들어와요. 지금은 ${SEASON_NAME[NOW]} 씨앗이에요!`, tool: '섬살이에 도움이 되는 물건이에요.' };
  function buy(said) {
    const y = said ? bodyEl.scrollTop : 0, tabs = el('div', 'tabs many', Object.entries(AISLES).map(([k, t]) => { const b = el('button', `tab${aisle === k ? ' on' : ''}`, t); b.type = 'button'; b.setAttribute('aria-pressed', String(aisle === k)); b.addEventListener('click', () => { aisle = k; sure = null; audio.paper(); buy(); bodyEl.scrollTop = 0; }); return b; }));
    const top = [...head('곰실 상점', said || SIGN[aisle]), purse(), tabs], short = (n) => { audio.nibble(); buy(`${ISLAND.coin}이 ${won(n - save.coins)}개 모자라요.`); };
    if (aisle === 'tool') show(top, tools_()); else if (aisle === 'seed') show(top, seeds()); else {
      const list = forSale.filter((id) => { const it = ITEMS[id]; return aisle === 'lux' ? it.lux : aisle === 'wear' ? ['wear', 'food'].includes(it.kind) : isSurface(id) || it.kind === 'grocery' ? it.kind === aisle : it.group === aisle; }), sale = onSale(), mine = myHouse();
      const card = (id) => {
        const it = ITEMS[id], cost = costOf(id), has = countOf(id), once = isSurface(id), lay = it.kind === 'paper' ? '바르기' : '깔기', used = once && mine && mine.data[it.kind] === it.at;
        /* 이미 산 벽지와 바닥재는 여기서 바로 우리 집에 발라요 */
        const done = once && has && (used || !mine); if (once && has && !done) { const b = btn(lay, '', () => layOn(it)); b.setAttribute('aria-label', `${it.name} 우리 집에 ${lay}`); return el('div', 'good has', icon(id, 60), el('div', '', el('b', '', it.name), el('p', '', it.note), el('span', 'cost', '샀어요')), b); }
        const b = btn(done ? (used ? '쓰는 중' : '샀어요') : sure === id ? '정말 살래요' : '사기', done || save.coins < cost ? 'plain' : 'green', () => {
          if (save.coins < cost) { short(cost); return; }
          /* 명품은 비싸니까 한 번 더 물어봐요 */
          if (it.lux && sure !== id) { sure = id; audio.pop(); buy(`${josa(it.name, '은', '는')} ${ISLAND.coin} ${won(cost)}개예요. 한 번 더 누르면 사요.`); return; } sure = null; const want = many(id); let n = 0; while (n < want && addItem(id)) { onGot(id); n++; } if (!n) { audio.nibble(); buy('가방이 꽉 차서 담을 수 없어요. 먼저 물건을 팔아 주세요.'); return; }
          onCoins(-cost * n); audio.pick(); if (n > 1) { counts[id] = 1; buy(`${josa(it.name, '을', '를')} ${n}개 샀어요!${n < want ? ' 가방이 꽉 차서 더 담지 못했어요.' : ''}`); return; } let more = it.ride ? '꾸미기에서 섬에 놓고 다가가면 탈 수 있어요!' : it.out ? '꾸미기에서 섬에 놓아 보세요.' : it.wall ? '집에 들어가 꾸미기에서 벽에 걸어 보세요.' : once ? (mine ? `${lay}를 누르면 우리 집에 바로 ${it.kind === 'paper' ? '발라요' : '깔아요'}.` : '집을 지으면 쓸 수 있어요.') : it.kind === 'food' ? '가방에서 먹을 수 있어요.' : it.kind === 'grocery' ? '만들기에서 요리해 보세요.' : '꾸미기에서 놓아 보세요.';
          if (it.kind === 'wear') { if (!save.wear[it.slot]) { save.wear[it.slot] = id; touch(); onLook(); more = '바로 써 봤어요!'; } else more = '가방의 꾸미개 탭에서 바꿔 쓸 수 있어요.'; } buy(`${josa(it.name, '을', '를')} 샀어요! ${more}`);
        }); b.disabled = !!done; b.setAttribute('aria-label', `${it.name} ${done ? '샀어요' : '사기'}`);
        return el('div', `good${done ? ' has' : ''}`, icon(id, 60), el('div', '', el('b', '', it.name, has && !once ? el('small', '', ` ${has}개 있음`) : null), el('p', '', it.note), el('span', 'cost', price(cost), cost < it.cost ? el('s', '', won(it.cost)) : null, cost < it.cost ? el('em', '', '반값') : null)), ['grocery', 'food'].includes(it.kind) ? amount(id, Math.floor(save.coins / cost), b, (n) => { b.textContent = n > 1 ? `${n}개 사기` : '사기'; }) : b);
      };
      const cheap = aisle === 'furn' && el('section', 'sale', el('span', 'lbl', '오늘의 반값'), el('div', 'shop-list two', sale.map(card)));
      const rest = list.filter((id) => !(aisle === 'furn' && sale.includes(id)));
      const go = mine && ['furn', 'prop', 'wall', 'paper', 'floor'].includes(aisle) && el('div', 'good go', icon(aisle === 'paper' || aisle === 'floor' ? `${aisle}:${mine.data[aisle]}` : 'tent', 48), el('div', '', el('b', '', '우리 집 인테리어'), el('p', '', '집에 가서 방에 입혀 보고 골라요.')), btn('바꾸러 가기', 'green', () => { const t = ['paper', 'floor'].includes(aisle) ? aisle : Object.keys(save.stash).some((id) => ITEMS[id] && ITEMS[id].kind === 'decor') ? 'decor' : 'paper'; close(); onDecor(t); }));
      show(top, go, cheap, el('div', 'shop-list two', rest.map(card)), el('p', 'hint', '여기에 없는 가구와 꾸미개는 만들기에서 직접 만들 수 있어요!'));
    }
    if (said) bodyEl.scrollTop = y;
  }
  async function layOn(it) {
    const h = myHouse(); if (!h || working) return; working = true; letter.classList.add('waiting'); const r = await setHome({ ...h.data, [it.kind]: it.at }); working = false; letter.classList.remove('waiting');
    if (r === 'ok') audio.fanfare(); else audio.nibble(); if (page === 'buy') buy(r === 'ok' ? `우리 집에 ${josa(it.name, '을', '를')} ${it.kind === 'paper' ? '발랐어요' : '깔았어요'}!` : FAIL[r] || FAIL.offline);
  }
  const tools_ = () => el('div', 'shop-list', SHOP.map((g) => {
      const has = g.has(save), locked = !has && g.need && !g.need(save), poor = save.coins < g.price;
      const b = btn(has ? '샀어요' : locked ? '아직' : '사기', has || locked || poor ? 'plain' : 'green', () => { if (save.coins < g.price) { audio.nibble(); buy(`${ISLAND.coin}이 ${won(g.price - save.coins)}개 모자라요.`); return; } onCoins(-g.price); g.buy(save); touch(); audio.fanfare(); buy(`${josa(g.name, '을', '를')} 샀어요!`); });
      b.disabled = !!(has || locked);
      return el('div', `good${has ? ' has' : ''}`, icon(g.id, 60), el('div', '', el('b', '', g.name), el('p', '', locked ? (g.id === 'rod2' ? '먼저 뒤뚱에게 낚싯대를 받아야 해요.' : '먼저 가방 주머니를 사야 해요.') : g.note), price(g.price)), b);
    }));
  const seeds = () => el('div', 'shop-list two', Object.entries(SEEDS).filter(([id]) => inSale(id)).map(([id, cost]) => {
      const has = countOf(id), b = btn('사기', save.coins < cost ? 'plain' : 'green', () => { if (save.coins < cost) { audio.nibble(); buy(`${ISLAND.coin}이 ${won(cost - save.coins)}개 모자라요.`); return; } const n = Math.min(many(id), Math.floor(save.coins / cost)); onCoins(-cost * n); for (let i = 0; i < n; i++) addItem(id); counts[id] = 1; audio.pick(); buy(`${josa(ITEMS[id].name, '을', '를')}${n > 1 ? ` ${n}개` : ''} 샀어요! ${ITEMS[id].kind === 'seed' ? '밭 앞에서 심어 보세요.' : '꾸미기의 나무에서 심어 보세요.'}`); });
      b.setAttribute('aria-label', `${ITEMS[id].name} 사기`); return el('div', 'good', icon(id, 50), el('div', '', el('b', '', ITEMS[id].name, has ? el('small', '', ` ${has}개`) : null), price(cost)), amount(id, Math.floor(save.coins / cost), b, (n) => { b.textContent = n > 1 ? `${n}개 사기` : '사기'; }));
    }));

  /* ---------- 만들기 ---------- */
  let tab = 'wear', shelf = 'all';
  /* 재료를 누르면 어디서 구하는지 알려 줘요 */
  const FROM = { fruit: '과일나무를 흔들면 떨어져요', forest: '숲과 소나무 둘레에서 주워요', beach: '바닷가 모래밭에서 주워요', flower: '들판에 피어 있어요', rock: '바위를 두드리면 나와요', bug: '풀밭 둘레를 돌아다녀요. 살금살금 다가가세요', crop: '밭에 씨앗을 심어서 길러요', fossil: '반짝이는 땅을 파면 나와요', mix: '꽃 두 송이를 나란히 심고 물을 주면 다음 날 피어요', ranch: '햇살 목장의 동물에게 먹이를 주면 얻어요', grocery: '곰실 상점의 요리 재료 코너에서 팔아요', food: '만들기의 요리에서 만들어요', plant: '박물관 식물원에서 자라는 꽃이에요', flake: '눈 오는 날 섬에 떨어져 있어요' };
  const fromWhere = (id) => { const it = ITEMS[id]; return `${it.name}: ${WATERS[it.kind] ? `${KINDS[it.kind].replace(' 물고기', '')}에서 낚아요` : id === 'goldegg' ? '햇살 목장에서 아주 친해진 닭이 가끔 낳아요' : ['egg', 'milk'].includes(id) ? '곰실 상점에서 팔아요. 햇살 목장의 닭과 젖소에게서도 얻어요' : FROM[it.kind] || it.note}${it.season ? ` (씨앗은 ${SEASON_NAME[it.season]}에 팔아요)` : ''}${it.from ? ` (${it.from.map((f) => (save.seen[f] ? ITEMS[f].name : '???')).join(' + ')})` : ''}${it.when ? ` (${WHEN[it.when]}에만)` : ''}`; };
  function craft(said) {
    if (['wear', 'decor', 'food'].includes(said)) { tab = said; said = ''; }
    const tabs = el('div', 'tabs', ['wear', 'decor', 'food'].map((k) => { const b = el('button', `tab${tab === k ? ' on' : ''}`, KINDS[k]); b.type = 'button'; b.setAttribute('aria-pressed', String(tab === k)); b.addEventListener('click', () => { tab = k; audio.paper(); craft(); bodyEl.scrollTop = 0; }); return b; }));
    const all = Object.keys(RECIPES).filter((id) => ITEMS[id].kind === tab), able = (id) => Object.entries(RECIPES[id]).every(([x, n]) => stockOf(x) >= n), made = (id) => !!save.seen[id];
    const bySet = tab === 'decor' && shelf === 'sets', h = myHouse(), rooms = h ? [h.data.items, ...(h.data.lv > 1 ? [h.data.up.items] : [])].map((l) => new Set(l.map((q) => q[0]))) : [];
    const ids = all.filter((id) => tab !== 'decor' || shelf === 'all' || (shelf === 'able' ? able(id) : ITEMS[id].group === shelf)), groups = ['all', 'able', 'sets', ...Object.keys(GROUPS).filter((g) => all.some((id) => ITEMS[id].group === g))];
    const shelves = tab !== 'decor' ? null : el('div', 'shelves', groups.map((g) => { const b = el('button', shelf === g ? 'on' : '', { all: '전체', able: '지금 되는 것', sets: '세트' }[g] || GROUPS[g]); b.type = 'button'; b.setAttribute('aria-pressed', String(shelf === g)); b.addEventListener('click', () => { shelf = g; audio.paper(); craft(); bodyEl.scrollTop = 0; }); return b; }));
    show(...head('만들기', said || { wear: '재료를 모아 쓰고 들 꾸미개를 만들어요.', decor: '마을과 집 안에 놓을 가구와 장식을 만들어요.', food: '팔거나 먹거나, 박물관 식품관에 전시해요. 쌀과 달걀 같은 재료는 상점에 있어요.' }[tab]), tabs, shelves, el('p', 'hint', `모두 상점에서는 안 파는 것들이에요. ${all.length}가지 중 ${all.filter(made).length}가지를 만들어 봤어요. 재료를 누르면 어디서 구하는지 알려 줘요.`), ids.length || bySet ? null : el('p', 'empty', '아직 재료가 모자라요. 섬을 한 바퀴 돌아보세요!'), bySet ? Object.values(SETS).map((s) => { const n = Math.max(0, ...rooms.map((r) => s.items.filter((id) => r.has(id)).length)), all7 = s.items.length; return [el('div', `set-top${n === all7 ? ' done' : ''}`, el('b', '', s.name), el('span', '', n === all7 ? '세트 완성!' : `우리 집 한 방에 ${n} / ${all7}`), el('p', '', `${all7}가지를 한 방에 모두 놓으면: ${s.fx}`)), el('div', 'shop-list', s.items.map(goods))]; }).flat() : el('div', 'shop-list', ids.sort((a, b) => able(b) - able(a) || made(a) - made(b)).map(goods)));
    function goods(id) {
      const ok = able(id), it = ITEMS[id], has = countOf(id);
      const b = btn('만들기', ok ? 'green' : 'plain', () => {
        if (!able(id)) return; const want = many(id); let n = 0;
        while (n < want && able(id)) { const was = [save.bag, save.box].map((l) => l.map((b) => ({ ...b }))); Object.entries(RECIPES[id]).forEach(([x, k]) => useUp(x, k)); if (!addItem(id)) { [save.bag, save.box] = was; break; } n++; }
        if (!n) { audio.nibble(); craft('가방이 꽉 차서 담을 곳이 없어요. 자리를 비우고 다시 해 주세요.'); return; } const first = onCraft(id, n); counts[id] = 1; if (n > 1) { craft(`${josa(it.name, '을', '를')} ${n}개 만들었어요!${n < want ? ' 가방이 꽉 차서 더 만들지 못했어요.' : first ? ' 도감에도 적었어요.' : ''}`); return; }
        if (it.kind === 'wear' && !save.wear[it.slot]) { save.wear[it.slot] = id; onLook(); craft(`${josa(it.name, '을', '를')} 만들어서 바로 써 봤어요!`); } else craft(`${josa(it.name, '을', '를')} 만들었어요!${first ? ' 도감에도 적었어요.' : ''}`);
      }); b.disabled = !ok;
      const need = Object.entries(RECIPES[id]), lots = it.kind === 'wear' ? 1 : Math.min(...need.map(([x, n]) => Math.floor(stockOf(x) / n))), chips = need.map(([x, n]) => { const s = el('button', stockOf(x) >= n ? 'ok' : '', icon(x, 24), el('span', '', `${ITEMS[x].name} ${Math.min(stockOf(x), n)}/${n}`)); s.type = 'button'; s.addEventListener('click', () => { audio.pop(); tip(fromWhere(x), 4200); }); return s; });
      return el('div', `good${ok ? ' has' : ''}`, icon(id, 60), el('div', '', el('b', '', it.name, setOf(id) && !bySet ? el('small', 'set', SETS[setOf(id)].name) : null, has ? el('small', '', ` ${has}개 있음`) : made(id) ? null : el('small', 'first', '처음')), el('div', 'needs', chips), it.price ? price(it.price) : null), amount(id, lots, b, (k) => { b.textContent = k > 1 ? `${k}개 만들기` : '만들기'; need.forEach(([x, n], i) => { chips[i].lastChild.textContent = `${ITEMS[x].name} ${n * k}/${n * k}`; }); }));
    }
  }

  /* ---------- 우리 집 꾸미기 ---------- */
  let working = false;
  const FAIL = { taken: '아쉽게도 다른 친구가 먼저 자리를 잡았어요.', offline: '지금은 연결이 안 돼요. 잠시 뒤에 다시 해 주세요.' };
  async function change(next, done, pay = 0) {
    const h = myHouse(); if (!h || working) return; working = true; letter.classList.add('waiting');
    const r = await setHome(next); working = false; letter.classList.remove('waiting');
    if (r === 'ok') { if (pay) onCoins(-pay); if (done) done(); } else audio.nibble();
    if (page === 'home') home(r === 'ok' ? '' : FAIL[r] || FAIL.offline); else if (r !== 'ok') tip(FAIL[r] || FAIL.offline);
  }
  function home(said) {
    const h = myHouse(); if (!h) { show(...head('우리 집', '아직 집이 없어요. 꾸미기에서 텐트를 쳐 보세요!')); return; }
    const c = h.data, up = HOME.levels[c.lv + 1], poor = up && save.coins < up.cost, set = (o) => ({ ...c, ...o });

    show(...head(`${h.n}네 ${HOME.levels[c.lv].name}`, said || '바꾼 모습은 섬의 모든 친구에게 보여요.'), shareNote(),
      up ? el('div', 'good', icon('coin', 52), el('div', '', el('b', '', `${josa(up.name, '으로', '로')} 키우기`), el('p', '', up.note), price(up.cost)), btn(poor ? '모자라요' : '키우기', poor ? 'plain' : 'green', () => { if (save.coins < up.cost) { audio.nibble(); home(`${ISLAND.coin}이 ${won(up.cost - save.coins)}개 모자라요.`); return; } change(set({ lv: c.lv + 1 }), () => { audio.fanfare(); tip(`${josa(up.name, '이', '가')} 됐어요! ${up.done}`, 4600); }, up.cost); })) : null,
      el('span', 'lbl top', '집 밖'), el('div', 'good go', icon(c.lv ? `style:${c.style}` : 'tent', 48), el('div', '', el('b', '', '집 외관 바꾸기'), el('p', '', c.lv ? `${HOME.style[c.style].name}${save.met.hfree ? '' : ' · 첫 디자인은 무료로 바꿀 수 있어요!'}` : '텐트는 색만 바꿀 수 있어요. 종이집이 되면 디자인과 장식도 고를 수 있어요.')), btn('바꾸러 가기', 'green', () => { close(); onFace(); })),
      el('span', 'lbl top', '집 안'), el('div', 'good go', icon(`paper:${c.paper}`, 48), el('div', '', el('b', '', '인테리어 바꾸기'), el('p', '', `벽지, 바닥, 커튼, 조명과 가구 (${c.items.length + (c.lv > 1 ? c.up.items.length : 0)} / ${HOME.items * (c.lv > 1 ? 2 : 1)}개)`)), btn('바꾸러 가기', 'green', () => { close(); onDecor('paper'); })),
      el('div', 'foot', btn('이사하기', 'plain', () => { close(); onMove(); })));
  }
  const shareNote = () => (world.mode === 'shared' ? null : el('p', 'hint warn', world.mode === 'device' ? '지금은 이 기기에만 저장돼요. 마을 저장소를 켜면 모두에게 보여요.' : '마을에 연결하지 못했어요. 잠시 뒤에 다시 열어 주세요.'));

  /* ---------- 게시판 ---------- */
  let color = 0, draft = '';
  let corner = 'notes';
  function board(said) {
    if (said === 'hunt' || said === 'notes') { corner = said; said = ''; } const n = hunt().count(), tabs = el('div', 'tabs', [['notes', '쪽지'], ['hunt', `보물찾기${n ? ` ${n}` : ''}`]].map(([k, name]) => { const b = el('button', `tab${corner === k ? ' on' : ''}`, name); b.type = 'button'; b.setAttribute('aria-pressed', String(corner === k)); b.addEventListener('click', () => { if (corner === k) return; corner = k; audio.paper(); board(); bodyEl.scrollTop = 0; }); return b; }));
    if (corner === 'hunt') { show(...head('마을 게시판'), tabs, ...hunt().page()); return; }
    const t = el('textarea'); t.maxLength = TEXT.post; t.rows = 2; t.placeholder = '오늘 섬에서 있었던 일을 적어 보세요'; t.value = draft; t.setAttribute('aria-label', '게시판에 남길 글'); t.addEventListener('input', () => { draft = t.value; });
    const dabs = el('div', 'paint', NOTE_COLORS.map((c, i) => { const b = el('button', `dab${i === color ? ' on' : ''}`); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', `쪽지 색 ${i + 1}`); b.addEventListener('click', () => { color = i; board(); }); return b; }));
    const send = btn('붙이기', 'green', async () => {
      const text = line(draft, TEXT.post); if (!text) { audio.nibble(); board('한 글자라도 적어 주세요!'); return; }
      send.disabled = true; const r = await writePost(text, color); if (r === 'ok') { draft = ''; audio.pick(); onGoal('post'); } else audio.nibble();
      if (page === 'board') board(r === 'ok' ? '쪽지를 붙였어요!' : r === 'slow' ? '조금만 쉬었다가 다시 써 주세요.' : FAIL.offline);
    });
    show(...head('마을 게시판'), tabs, el('p', 'sub', said || '누구나 볼 수 있어요. 전화번호 같은 개인 정보는 적지 마세요.'), shareNote(), el('div', 'write', t, el('div', 'btns', dabs, send)),
      world.posts.length ? el('div', 'posts', world.posts.map((p) => { const n = el('article', 'post', el('header', '', Object.assign(new Image(34, 34), { src: CAST[p.who].src, alt: '' }), el('b', '', p.name), el('span', '', ago(p.at)), p.owner === me.id ? btn('떼기', 'plain mini', async (e) => { e.currentTarget.disabled = true; const r = await removePost(p.id); audio.paper(); if (page === 'board') board(r === 'ok' ? '쪽지를 뗐어요.' : FAIL.offline); }) : null), el('p', '', p.body)); n.style.background = NOTE_COLORS[p.color]; return n; })) : el('p', 'hint', '아직 쪽지가 없어요. 첫 번째로 남겨 보세요!'));
  }

  /* ---------- 친구들 ---------- */
  function people(said) {
    const list = friends(), input = el('input'); input.type = 'text'; input.maxLength = TEXT.name; input.value = myName(); input.autocomplete = 'nickname'; input.setAttribute('aria-label', '내 이름');
    const rename = async () => { const n = line(input.value, TEXT.name); if (!n) { audio.nibble(); return; } save.name = n; touch(); onLook(); audio.pop(); const h = myHouse(); if (h && h.n !== n) await setHome(h.data); if (page === 'people') people(`이제 ${josa(n, '이라고', '라고')} 불러요!`); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); rename(); } });
    show(...head('친구들', said || (live.on ? `지금 섬에 ${list.length + 1}명이 있어요.` : '다른 친구들과 연결하는 중이에요...')), el('div', 'rename', el('span', 'lbl', '내 이름'), input, btn('바꾸기', 'green', rename)),
      el('div', 'shop-list', list.map((p) => el('div', 'good', Object.assign(new Image(48, 48), { src: CAST[p.who].src, alt: '', className: 'face' }), el('div', '', el('b', '', p.title ? el('i', 'ttl-in', titleOf(p.title)) : null, p.name), p.near ? null : el('p', '', p.room.startsWith('trip:') ? '탐험 섬에 가 있어요' : p.room ? '건물 안에 있어요' : '바깥에 있어요')), p.near ? btn('만나러 가기', 'green', () => { close(); p.go(); }) : null))),
      el('p', 'hint', list.length ? '가까이 가면 하이파이브와 선물을 할 수 있어요. 말하기에서 "게임하자"라고 하면 근처 친구와 가위바위보를 해요.' : '같은 주소로 친구를 불러 보세요. 들어오면 섬에서 바로 보여요!'), el('p', 'hint', '섬에 없는 친구에게는 우체통에서 편지를 보내요. 우체통은 집 앞과 마을사무소 옆에 있어요.'), record());
  }
  /* 줄 수 있는 것: 지금 쓰고 있는 꾸미개와 벽지·바닥, 섬 친구가 준 물건은 빼요 */
  const canGive = (id, n) => ITEMS[id] && !ITEMS[id].keep && !isSurface(id) && !isBond(id) && (!inStash(id) || n > (save.wear[ITEMS[id].slot] === id ? 1 : 0));
  /* only: 받을 수 있는 것만 · mark: 좋아하는 물건 표시 · hint: 아래에 적는 말 (섬 친구에게 줄 때, notebook.js) */
  function gift({ name, send, only, mark, hint }) {
    const all = [...save.bag.map((b) => [b.id, b.n]), ...Object.entries(save.stash)].filter(([id, n]) => canGive(id, n) && (!only || only(id)));
    if (mark) all.sort((a, b) => mark(b[0]).length - mark(a[0]).length);
    show(...head(`${name}에게 선물하기`, '고르면 하나를 바로 건네요.'), hint ? el('p', 'hint warn', hint) : null, all.length ? el('div', 'row-wrap', all.map(([id, n]) => { const b = el('button', 'pill', icon(id, 38), `${ITEMS[id].name} ×${n}`, mark && mark(id) ? el('i', 'likes', mark(id)) : null); b.type = 'button'; b.addEventListener('click', () => { close(); send(id); }); return b; })) : el('p', 'hint', '줄 만한 것이 없어요. 섬을 돌며 모아 오세요!'));
  }

  /* ---------- 도감 ---------- */
  /* 쪽 나누기: 종류가 많아서 탭으로 골라 봐요. 어디에도 없는 종류는 '박물관'으로 */
  const CHAPTER = { nature: ['자연', ['fruit', 'forest', 'beach', 'flower', 'mix', 'rock', 'crop', 'ranch', 'fossil']], fish: ['물고기', ['river', 'pond', 'sea', 'reef', 'deep', 'etc']], life: ['곤충·새', ['bug', 'bird']], sky: ['별·눈·음악', ['sign', 'flake', 'song']], museum: ['박물관', []], made: ['만든 것', ['food', 'wear', 'decor']] };
  const chapterOf = (kind) => Object.keys(CHAPTER).find((c) => CHAPTER[c][1].includes(kind)) || 'museum'; let chapter = 'nature';
  function book(said) {
    if (CHAPTER[said]) chapter = said; const all = BOOK, got = (l) => l.filter((id) => save.seen[id]).length, n = got(all), ids = all.filter((id) => chapterOf(ITEMS[id].kind) === chapter);
    const tabs = el('div', 'shelves chapters', Object.entries(CHAPTER).map(([c, [name]]) => { const l = all.filter((id) => chapterOf(ITEMS[id].kind) === c), b = el('button', c === chapter ? 'on' : '', name, el('small', '', `${got(l)}/${l.length}`)); b.type = 'button'; b.setAttribute('aria-pressed', String(c === chapter)); b.addEventListener('click', () => { chapter = c; audio.paper(); book(); bodyEl.scrollTop = 0; }); return b; }));
    const parts = Object.entries(KINDS).flatMap(([k, label]) => (k === 'decor' ? Object.entries(GROUPS).map(([g, t]) => [t, ids.filter((id) => ITEMS[id].kind === k && ITEMS[id].group === g)]) : [[label, ids.filter((id) => ITEMS[id].kind === k)]])).filter(([, list]) => list.length);
    const SEEN = { bird: (s) => `${s.n}번 만남`, sign: () => '이었어요', song: () => '모았어요' }, hint = (it) => [...(it.seasons && it.seasons.length < 4 ? [it.seasons.map((q) => SEASON_NAME[q]).join('·')] : []), ...(it.season ? [SEASON_NAME[it.season]] : []), ...(it.when ? [WHEN[it.when]] : [])].join(', ');
    const size = (id, s) => (SEEN[ITEMS[id].kind] ? SEEN[ITEMS[id].kind](s) : s.max ? `최고 ${s.max}${ITEMS[id].kind === 'bug' ? 'mm' : 'cm'}` : `${s.n}개`);
    const TIP = { nature: '나무를 흔들고, 바위를 두드리고, 반짝이는 땅을 파 보세요.', fish: '비 오는 날, 눈 오는 날, 밤(저녁 6시~아침 6시)에만 나오는 물고기도 있어요.', life: '새는 살금살금 다가가서 가만히 지켜보면 적혀요. 가까이 뛰어가면 날아가 버려요.', sky: '별자리는 맑은 밤 천문대에서, 눈 결정은 눈 오는 날, 음반은 노랫소리를 따라가면 만나요.', museum: '화석과 수집품, 식물원 식구들이에요. 박물관에 기증할 수 있어요.', made: '만들기와 상점, 탐험에서 얻은 것들이에요.' };
    show(...head('도감', `${all.length}가지 중 ${n}가지를 찾았어요.`), tabs, el('p', 'hint', TIP[chapter]), parts.map(([label, list]) => el('section', 'book', el('h3', '', label, el('small', '', ` ${got(list)} / ${list.length}`)), el('div', 'book-grid', list.map((id) => {
      const s = save.seen[id];
      return el('div', `page${s ? '' : ' unknown'}`, icon(id, 58), el('b', '', s ? ITEMS[id].name : '???'), el('span', hint(ITEMS[id]) ? 'when' : '', s ? size(id, s) : hint(ITEMS[id])));
    })))));
  }

  /* ---------- 지도 ---------- */
  function map() {
    const c = document.createElement('canvas'), W = 1040, H = 760, q = 12, g = c.getContext('2d'); c.width = W; c.height = H; c.className = 'map'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '종이섬 지도');
    const X = (x) => W / 2 + x * q, Z = (z) => H / 2 - 12 + z * q, path = (pts) => { g.beginPath(); pts.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Z(z))); };
    g.fillStyle = '#A9D4F2'; g.fillRect(0, 0, W, H);
    g.lineJoin = 'round'; path(SAND); g.closePath(); g.fillStyle = '#F6DFAE'; g.strokeStyle = '#FFFDF6'; g.lineWidth = 12; g.stroke(); g.fill(); path(GRASS); g.closePath(); g.fillStyle = pick(TINT.map, '#EAF2FB'); g.fill(); if (snowCover() > .4) { g.save(); g.globalAlpha = .75; g.fillStyle = '#F4F8FD'; g.fill(); g.restore(); }
    ROADS.forEach((r) => { path(r); g.strokeStyle = '#F0D9A8'; g.lineWidth = 24; g.lineCap = 'round'; g.stroke(); });
    g.save(); path(SAND); g.closePath(); g.clip(); g.beginPath(); for (let z = -30; z <= 30; z++) g[z > -30 ? 'lineTo' : 'moveTo'](X(riverX(z) - riverHalf(z)), Z(z)); for (let z = 30; z >= -30; z--) g.lineTo(X(riverX(z) + riverHalf(z)), Z(z)); g.closePath(); g.fillStyle = '#6FB9E8'; g.fill(); g.restore();
    g.beginPath(); g.ellipse(X(POND.x), Z(POND.z), POND.rx * q, POND.rz * q, 0, 0, 7); g.fillStyle = '#6FB9E8'; g.fill();
    g.beginPath(); g.ellipse(X(PLACE.plaza.x), Z(PLACE.plaza.z), PLACE.plaza.rx * q, PLACE.plaza.rz * q, 0, 0, 7); g.fillStyle = '#FFF6E4'; g.fill();
    g.fillStyle = '#D9AC73'; g.fillRect(X(-1.2), Z(24), 2.4 * q, 8 * q); g.strokeStyle = '#B33429';
    const PATHC = ['#E9CE9A', '#C99A62', '#C9CED9', '#E0A585'];
    world.things.forEach((t) => { if (t.k === 'path' || t.k === 'field') { g.fillStyle = t.k === 'field' ? '#A8764E' : PATHC[t.data.s]; g.fillRect(X(t.x - .5), Z(t.z - .5), q, q); } });
    treesOf().forEach((t) => { g.beginPath(); g.arc(X(t.x), Z(t.z), 8, 0, 7); g.fillStyle = t.kind === 'pine' ? '#3C9D6A' : LEAF[t.kind] ? LEAF[t.kind][0] : '#5DB56B'; g.fill(); });
    const cabin = (px, pz, wall, roof, s = 1) => { const x = X(px), y = Z(pz); g.fillStyle = wall; g.strokeStyle = '#5B4636'; g.lineWidth = 4; g.beginPath(); g.rect(x - 20 * s, y - 8 * s, 40 * s, 30 * s); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 29 * s, y - 6 * s); g.lineTo(x, y - 32 * s); g.lineTo(x + 29 * s, y - 6 * s); g.closePath(); g.fillStyle = roof; g.fill(); g.stroke(); };
    cabin(PLACE.shop.x, PLACE.shop.z, '#FFF4E2', '#4FB38A', 1.25); cabin(PLACE.office.x, PLACE.office.z, '#FFF4E2', '#E8685C', 1.25);
    houses().forEach((h) => cabin(h.x, h.z, HOME.wall[h.data.wall], HOME.roof[h.data.roof])); const sites = Object.keys(TOWN).map(siteOf).filter(Boolean); sites.forEach((s) => { if (isOpen(s.data.f)) cabin(s.x, s.z, '#E8EBF2', '#7E8FC4', 1.3); else { g.setLineDash([8, 7]); g.lineWidth = 4; g.strokeStyle = '#B98A55'; g.strokeRect(X(s.x) - 36, Z(s.z) - 24, 72, 48); g.setLineDash([]); } });
    if (bridgeBuilt()) { g.fillStyle = '#C97B3F'; g.fillRect(X(PLACE.bridge.x - 3.4), Z(1.8), 6.8 * q, 2.4 * q); }
    bridges().forEach((t) => { const s = spanAt(t.z), w = (s.r - s.l) * q; if (!spanDone(t)) { g.setLineDash([8, 7]); g.lineWidth = 4; g.strokeStyle = '#B98A55'; g.strokeRect(X(s.l), Z(t.z - 1.2), w, 2.4 * q); g.setLineDash([]); return; } const c = { log: ['#A9764A'], stone: ['#B8BDCD'], cloud: ['#D8453A'], rainbow: ['#F26B5E', '#FFD84D', '#7CCB6A', '#5FB3E4', '#A98BE0'] }[t.data.f]; c.forEach((p, i) => { g.fillStyle = p; g.fillRect(X(s.l), Z(t.z - 1.2 + i * 2.4 / c.length), w, 2.4 * q / c.length + 1); }); });
    const small = innerWidth < 600, label = (t, x, z, color = '#5B4636') => { g.font = `400 ${small ? 50 : 36}px "Single Day", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.strokeStyle = '#FFFDF6'; g.strokeText(t, X(x), Z(z)); g.fillStyle = color; g.fillText(t, X(x), Z(z)); };
    label('과수원', -26, 6); label('치즈네 숲', -13, -20); label('연못', POND.x, POND.z); label('상점', PLACE.shop.x, PLACE.shop.z, '#B33429'); if (bridgeBuilt()) label('풍차', PLACE.mill.x, PLACE.mill.z, '#B33429'); label('사무소', PLACE.office.x, PLACE.office.z, '#B33429'); label('광장', 0, 4); label('거북이', -26, 20, '#2F6FB0'); houses().forEach((h) => label(h.o === me.id ? '우리 집' : h.n, h.x, h.z + 3, h.o === me.id ? '#B33429' : '#5B4636')); sites.forEach((s) => label(TOWN[s.data.f].name, s.x, s.z + 3.4, '#2F6FB0')); label(bridgeBuilt() ? '다리' : '공사 중', PLACE.bridge.x, 3); bridges().forEach((t) => label(spanDone(t) ? BRIDGES[t.data.f].name : '공사 중', t.x, t.z, '#2F6FB0')); label('꽃들판', 29, -2); label('바닷가', -20, 21.6); label('비행기', 5.6, 28);
    friends().filter((p) => !p.room).forEach((p) => { g.beginPath(); g.arc(X(p.x), Z(p.z), 12, 0, 7); g.fillStyle = '#3D8FD6'; g.strokeStyle = '#FFFDF6'; g.lineWidth = 6; g.stroke(); g.fill(); });
    const at = where(); g.beginPath(); g.arc(X(at.x), Z(at.z), 15, 0, 7); g.fillStyle = '#E8483C'; g.strokeStyle = '#FFFDF6'; g.lineWidth = 7; g.stroke(); g.fill();
    /* 오늘과 내일의 날씨 */
    const sky = el('div', 'skies', forecast().map((day, i) => el('div', 'skyday', el('b', '', ['오늘', '내일'][i]), day.map((q) => el('div', q.now ? 'now' : '', icon(`sky-${q.sky === 'sunny' && q.name === '저녁' || q.sky === 'sunny' && q.name === '새벽' ? 'moon' : q.sky}`, 40), el('span', '', q.name), el('i', '', SKY[q.sky].name))))));
    show(...head('섬 지도', '빨간 점이 나, 파란 점이 친구예요.'), c, el('span', 'lbl top', `${SEASON_NAME[NOW]} 날씨`), sky, el('p', 'hint', '토요일은 낚시 대회, 일요일은 곤충 대회! 광장의 대회장에서 순위를 볼 수 있어요.'), el('div', 'row-wrap mapline', el('span', 'hint', '길이 막혔거나 갇혔나요?'), btn('사무소 앞으로 가기', 'plain', onRescue)), goalList());
  }
  function goalList() {
    return el('div', 'goals', el('span', 'lbl', '할 일'), GOALS.map((g) => el('div', save.goals[g.id] ? 'done' : '', el('i', '', save.goals[g.id] ? '✓' : ''), g.id === 'bridge' && !save.goals.bridge && world.bridge ? `${g.text} (${won(world.bridge)} / ${won(BRIDGE_COST)})` : g.text)));
  }

  /* ---------- 마을사무소: 마을 사업 ---------- */
  const bar = (n, all) => { const i = el('i'); i.style.width = `${Math.min(100, n / all * 100)}%`; const b = el('div', 'bar', i, el('span', '', `${won(n)} / ${won(all)}`)); return b; };
  const giveBtns = (left, fn, steps = [100]) => { steps = steps || [100]; const max = Math.min(left, save.coins); return el('div', 'btns', [...steps, max].filter((n, i, a) => n > 0 && n <= max && a.indexOf(n) === i).map((n) => btn(`${won(n)}개 보태기`, 'green', async () => { if (working) return; working = true; letter.classList.add('waiting'); const ok = await fn(n); working = false; letter.classList.remove('waiting'); if (page === 'town') town(ok ? '고마워요! 섬이 조금씩 자라고 있어요.' : FAIL.offline); })), max <= 0 ? el('span', 'hint', `${ISLAND.coin}이 없어요`) : null); };
  /* 다람과 상담하는 화면. plan.tab: 건물 · 다리, plan.f: 펼쳐 놓은 설계도. arg가 글이면 맨 위에 보여줄 말 */
  const plan = { tab: 'build', f: null };
  function town(arg) {
    if (arg && typeof arg === 'object') { plan.tab = arg.tab || 'build'; plan.f = arg.f || null; } const said = typeof arg === 'string' ? arg : ''; if (plan.f) { blueprint(plan.f, said); return; }
    const s = stars(), line_ = s.next ? `섬 점수 ${s.n}점. ${s.next}점이 되면 별이 하나 늘어요.` : `섬 점수 ${s.n}점. 별 다섯 개, 최고의 섬이에요!`, build = plan.tab === 'build';
    const tabs = el('div', 'tabs', [['build', '건물 짓기'], ['bridge', '다리 놓기']].map(([k, t]) => { const b = el('button', `tab${plan.tab === k ? ' on' : ''}`, t); b.type = 'button'; b.setAttribute('aria-pressed', String(plan.tab === k)); b.addEventListener('click', () => { if (plan.tab === k) return; plan.tab = k; audio.pop(); town(); bodyEl.scrollTop = 0; }); return b; }));
    show(...head('마을 사업', said || '자리를 정하고 다 같이 솔방울을 모으면 완성돼요.'), shareNote(), purse(), tabs, build ? buildings() : crossings(),
      el('div', 'rank', el('b', '', '★'.repeat(s.stars) + '☆'.repeat(5 - s.stars)), el('p', '', line_), el('p', 'hint', '집을 키우고, 나무와 꽃을 심고, 길을 깔고, 기증하면 점수가 올라요.')));
  }
  const unfold = (f) => { plan.f = f; audio.paper(); town(); bodyEl.scrollTop = 0; };
  /* 모으는 중인 것, 지을 수 있는 것, 아직 못 짓는 것, 다 지은 것 차례 */
  const orderOf = (f) => (isOpen(f) ? 3 : siteOf(f) ? 0 : canFound(f) ? 1 : 2);
  function buildings() {
    return el('div', 'shop-list', Object.entries(TOWN).sort(([a], [b]) => orderOf(a) - orderOf(b)).map(([f, t]) => {
      const site = siteOf(f), open = isOpen(f), body = el('div', '', el('b', '', t.name, !open && t.later && !save.met[`plan:${f}`] ? el('small', 'first', '새 설계도') : null), el('p', '', t.note));
      if (!open && site) body.append(bar(site.data.paid, t.cost)); else if (!open && canFound(f)) body.append(price(t.cost)); else if (!open) body.append(el('p', 'hint', `섬 별점이 ${t.stars}개가 되면 지을 수 있어요.`));
      return el('div', `good${open ? ' has' : ''}`, icon(f, 60), body, open ? el('span', 'done-tag', '문 열었어요') : btn('설계도 보기', canFound(f) || site ? 'green' : 'plain', () => unfold(f)));
    }));
  }
  function blueprint(f, said) {
    const t = TOWN[f], site = siteOf(f), open = isOpen(f), can = canFound(f); if (!save.met[`plan:${f}`]) { save.met[`plan:${f}`] = 1; touch(); }
    show(...head(t.name, (!open && said) || (open ? '다 같이 지은 건물이에요. 지금 바로 들어갈 수 있어요!' : site ? `${site.n}님이 자리를 정했어요. 이제 다 같이 솔방울을 모아요!` : can ? '아직 자리를 정하지 않았어요. 어디에 지을까요?' : `섬 별점이 ${t.stars}개가 되면 지을 수 있어요.`)),
      el('div', 'plan', el('figure', '', photo(`plan:${f}`, 220)), el('div', '', el('b', '', '문을 열면'), el('ul', '', t.does.map((q) => el('li', '', q))), open ? null : el('p', 'cost', price(t.cost), '개를 모으면 완성!'))),
      open ? null : site ? el('div', 'plan-do', bar(site.data.paid, t.cost), purse(), giveBtns(t.cost - site.data.paid, (n) => onGive(site, n), t.steps)) : can ? el('div', 'plan-do', btn('지을 자리 고르러 가기', 'green', () => { close(); onSite(f); }), el('p', 'hint', '자리만 정하는 데는 솔방울이 들지 않아요. 자리를 정한 친구는 꾸미기에서 다시 옮길 수 있어요.')) : null,
      el('div', 'foot', btn('다른 설계도 보기', 'plain', () => unfold(null))));
  }
  function crossings() {
    return el('div', '', el('div', 'shop-list', el('div', `good${bridgeBuilt() ? ' has' : ''}`, icon('path1', 60), (() => { const b = el('div', '', el('b', '', '동쪽 다리'), el('p', '', '체리와 코스모스가 피는 꽃들판으로 건너가요.')); if (!bridgeBuilt()) b.append(bar(world.bridge, BRIDGE_COST), giveBtns(BRIDGE_COST - world.bridge, (n) => onGive(null, n))); return b; })(), bridgeBuilt() ? el('span', 'done-tag', '놓였어요') : null)), spans());
  }
  /* 다리 놓기 사업: 강에 다리를 더 놓아요. 아주 비싸서 여럿이 모아요 */
  let spanOk = false;
  const givers = (t) => [...t.data.by].sort((a, b) => b.s - a.s).slice(0, 8).map((q) => `${q.n} ${won(q.s)}`).join(' · ');
  function spans() {
    if (!spanOk) spansReady().then((ok) => { if (!ok || spanOk) return; spanOk = true; if (page === 'town' && !working) { const y = bodyEl.scrollTop; town(); bodyEl.scrollTop = y; } });
    const list = bridges().filter((t) => !t.temp).sort((a, b) => spanDone(a) - spanDone(b) || a.z - b.z), why = !spanOk ? '다리 놓기 사업은 준비 중이에요. 조금만 기다려 주세요!' : !bridgeBuilt() ? '동쪽 다리를 놓은 다음에 시작할 수 있어요.' : list.length >= SPANS.max ? '섬에 놓을 수 있는 다리를 모두 놓았어요!' : canSpan() ? '' : '지금 공사 중인 다리부터 완성하면 새로 시작할 수 있어요.';
    return el('div', 'spans', el('span', 'lbl top', '다리 놓기 사업'), el('p', 'hint', `강 위 마음에 드는 자리에 다리를 더 놓아요. 아주 비싸니까 다 같이 모아 보세요. (${list.length} / ${SPANS.max})`), el('div', 'shop-list',
      list.map((t) => { const f = BRIDGES[t.data.f], done = spanDone(t), by = givers(t), body = el('div', '', el('b', '', f.name), done ? null : bar(t.data.paid, f.cost), by ? el('p', '', `보탠 친구: ${by}`) : el('p', '', '아직 보탠 친구가 없어요.'), done ? null : giveBtns(f.cost - t.data.paid, (n) => onGive(t, n), [1000, 5000])); return el('div', `good${done ? ' has' : ''}`, icon(`br${t.data.f}`, 60), body, done ? el('span', 'done-tag', '놓였어요') : null); }),
      why ? el('p', 'hint', why) : Object.entries(BRIDGES).map(([f, b]) => el('div', 'good', icon(`br${f}`, 60), el('div', '', el('b', '', b.name), el('p', '', b.note), price(b.cost)), btn('자리 고르기', 'green', () => { close(); onSpan(f); })))));
  }

  /* ---------- 마을사무소: 오늘의 부탁 (날마다 세 가지) ---------- */
  function errand(said) {
    if (save.errand.day !== today()) { save.errand = { day: today(), done: [] }; touch(); }
    show(...head('오늘의 부탁', said || '날마다 세 가지 부탁이 새로 올라와요.'), el('div', 'shop-list', errands().map(([id, n, pay, who]) => {
      const done = save.errand.done.includes(id), have = countOf(id), ok = have >= n, b = btn(done ? '들어줬어요' : '건네기', ok && !done ? 'green' : 'plain', () => { if (save.errand.done.includes(id) || !spend(id, n)) return; save.errand.done.push(id); touch(); onCoins(pay); audio.fanfare(); errand(`${josa(nameOf(who), '이', '가')} 고맙대요! ${ISLAND.coin} ${won(pay)}개를 받았어요.`); }); b.disabled = done || !ok;
      return el('div', `good${done ? ' has' : ''}`, icon(id, 60), el('div', '', el('b', '', `${nameOf(who)}의 부탁`), el('div', 'needs', el('span', ok || done ? 'ok' : '', `${ITEMS[id].name} ${done ? n : Math.min(have, n)}/${n}`)), price(pay)), b);
    })), el('p', 'hint', `보통 가게에 파는 것보다 ${ISLAND.coin}을 더 많이 줘요.`));
  }

  /* ---------- 기증하기 ---------- */
  function donate(f, said) {
    const t = TOWN[f], all = takenBy(f), done = all.filter((id) => world.museum[id]).length, can = all.filter((id) => !world.museum[id] && countOf(id)), old = all.filter((id) => world.museum[id] && countOf(id));
    show(...head(`${t.name}에 기증하기`, said || `${all.length}가지 중 ${done}가지가 모였어요. 하나 기증하면 ${ISLAND.coin} ${DONATE_REWARD}개를 드려요.`), shareNote(), f === 'museum' ? bonesReady() : null, can.length ? givingList(can, (m) => { if (page === 'donate') donate(f, m); }) : el('p', 'hint', old.length ? '가방에 있는 건 벌써 모두 전시되어 있어요. 새로운 걸 찾아 와 주세요!' : f === 'museum' ? '기증할 것이 없어요. 반짝이는 땅과 옛 터를 파고, 낡은 궤짝과 모종 주머니를 열어 보세요!' : '기증할 물고기가 없어요. 낚시하고 다시 와 주세요!'));
  }

  /* 하나 기증하기. 'ok' 됨 · 'taken' 먼저 온 친구가 있음 */
  async function offer(id) {
    if (working || !spend(id)) return 'no'; working = true; letter.classList.add('waiting'); const r = await sendDonation(id); working = false; letter.classList.remove('waiting');
    if (r === 'ok') { onCoins(DONATE_REWARD); onGoal('donate'); if (ITEMS[id].kind === 'food') onGoal('kitchen'); } else addItem(id); return r;
  }
  function givingList(can, again) {
    const each = can.map((id) => el('div', 'good', icon(id, 56), el('div', '', el('b', '', ITEMS[id].name), el('p', '', ITEMS[id].note)), btn('기증하기', 'green', async () => { const r = await offer(id); if (r === 'no') return; if (r === 'ok') audio.fanfare(); else audio.nibble(); again(r === 'ok' ? `${josa(ITEMS[id].name, '을', '를')} 기증했어요! 이름표에 내 이름이 적혀요.` : r === 'taken' ? '방금 다른 친구가 먼저 기증했어요.' : FAIL.offline); })));
    const many = can.length > 1 && el('div', 'foot', btn(`${can.length}가지 모두 기증하기`, '', async (e) => {
      const b = e.currentTarget; if (working) return; b.disabled = true; let n = 0, r = 'ok'; for (const id of can) { b.textContent = `기증하는 중 ${n + 1} / ${can.length}`; r = await offer(id); if (r === 'ok') n++; else if (r !== 'taken') break; }
      if (n) audio.fanfare(); else audio.nibble(); again(n ? `${n}가지를 기증하고 ${ISLAND.coin} ${won(n * DONATE_REWARD)}개를 받았어요!` : r === 'taken' ? '방금 다른 친구가 먼저 기증했어요.' : FAIL.offline);
    })); return [many, el('div', 'shop-list', each)];
  }

  /* ---------- 공룡 뼈 맞추기: 한 마리 몫을 한 사람이 다 모아야 해요 ---------- */
  const boneCount = (d) => bonesOf(d).filter((b) => countOf(b)).length;
  const ready = (d) => !world.museum[d] && boneCount(d) === bonesOf(d).length;
  function bonesReady() { const ids = Object.keys(DINOS).filter(ready); return ids.length ? el('div', 'shop-list', ids.map((d) => el('div', 'good has', icon(d, 56), el('div', '', el('b', '', `${DINOS[d].name} 뼈를 다 모았어요!`), el('p', '', '지금 맞춰서 화석관에 세울 수 있어요.')), btn('맞추기', 'green', () => dino(d))))) : null; }
  function dino(d, said) {
    page = 'dino'; const o = DINOS[d], n = boneCount(d), all = bonesOf(d), m = world.museum[d];
    const go = btn(m ? '전시 중이에요' : ready(d) ? '뼈 맞춰서 세우기' : `${all.length - n}개 더 필요해요`, ready(d) ? 'green' : 'plain', async () => {
      if (working || !ready(d)) return; working = true; all.forEach((b) => spend(b)); letter.classList.add('waiting'); const r = await sendDonation(d); working = false; letter.classList.remove('waiting');
      if (r !== 'ok') { all.forEach((b) => addItem(b)); audio.nibble(); if (page === 'dino') dino(d, r === 'taken' ? '방금 다른 친구가 먼저 세웠어요. 뼈는 그대로 돌려받았어요.' : FAIL.offline); return; }
      save.seen[d] = save.seen[d] || { n: 1, max: 0 }; touch(); onCoins(DINO_REWARD); onGoal('donate'); onGoal('dino'); audio.fanfare(); close(); onParty(); tip(`${josa(o.name, '을', '를')} 세웠어요! ${ISLAND.coin} ${DINO_REWARD}개를 받았어요`, 5200);
    }); go.disabled = !ready(d);
    show(...head(o.name, said || o.note), el('section', 'book', el('div', 'book-grid', all.map((b, i) => { const have = countOf(b); return el('div', `page${have ? '' : ' unknown'}`, icon(b, 58), el('b', '', o.parts[i][1]), el('span', '', have ? `${have}개` : '아직')); }))), el('div', 'foot', go), el('p', 'hint', m ? `${m.n}님이 맞췄어요.` : `모은 뼈 ${n} / ${all.length}. 반짝이는 땅을 파면 나와요. 친구에게 뼈를 선물받아도 돼요!`));
  }

  /* ---------- 역사관 ---------- */
  const study = createStudy({ el, btn, head, show, audio, tip, close, coins: onCoins, goal: onGoal, top() { bodyEl.scrollTop = 0; }, setPage(p) { page = p; }, onStamp(e) { onStamp(e); onParty(); }, onGoEra, onGoRelics });

  /* ---------- 전시실 안내판 ---------- */
  function wing(w, said) {
    if (WINGS[w].study) { study.timeline(w); return; }
    const v = WINGS[w], all = wingItems(w), here = all.filter((id) => world.museum[id]).length, can = all.filter((id) => !world.museum[id] && countOf(id));
    const card = (id) => { const m = world.museum[id], it = ITEMS[id], d = DINOS[id], c = el(d && !m ? 'button' : 'div', `page${m ? '' : ' unknown'}`, icon(id, 58), el('b', '', d ? d.short : m ? it.name : '???'), el('span', '', m ? `${m.n}님` : d ? `뼈 ${boneCount(id)} / ${d.parts.length}` : it.era || '빈자리')); if (d && !m) { c.type = 'button'; c.addEventListener('click', () => { audio.paper(); dino(id); bodyEl.scrollTop = 0; }); } return c; };
    show(...head(v.name, said || `${all.length}가지 중 ${here}가지가 모였어요. ${v.note}`), shareNote(), w === 'fossil' ? bonesReady() : null, can.length ? givingList(can, (m) => { if (page === 'wing') wing(w, m); }) : null, v.kinds.map((k) => [k, all.filter((id) => ITEMS[id].kind === k)]).filter(([, l]) => l.length).map(([k, l]) => el('section', 'book', el('h3', '', KINDS[k]), el('div', 'book-grid', l.map(card)))), el('p', 'hint', v.hint));
  }

  /* 수조 앞에서 보는 이름표: 누가 데려온 물고기인지 */
  function tank(kind) {
    const all = Object.keys(ITEMS).filter((id) => ITEMS[id].kind === kind), here = all.filter((id) => world.museum[id]);
    show(...head(`${WATERS[kind]} 수조`, here.length ? `${all.length}가지 중 ${here.length}가지가 살고 있어요.` : '물만 찰랑찰랑. 아직 아무도 없어요.'), el('section', 'book', el('div', 'book-grid', all.map((id) => { const m = world.museum[id]; return el('div', `page${m ? '' : ' unknown'}`, icon(id, 58), el('b', '', m ? ITEMS[id].name : '???'), el('span', '', m ? `${m.n}님` : '빈자리')); }))), el('p', 'hint', '낚은 물고기를 안내대의 바루에게 기증하면 여기서 헤엄쳐요.'));
  }

  /* ---------- 우체통: 받은 편지 · 보낸 편지 · 편지 쓰기 ---------- */
  const note = { view: 'in', to: null, body: '', color: 0, gift: null, pick: false }; let sending = false;
  const day = (t) => (Date.now() - t < 864e5 ? ago(t) : new Date(t).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }));
  const face = (w, size = 40) => Object.assign(new Image(size, size), { src: CAST[w].src, alt: '', className: 'face' });
  function mailTabs() { const n = unread(); return el('div', 'tabs', [['in', `받은 편지${n ? ` ${n}` : ''}`], ['out', '보낸 편지'], ['write', '편지 쓰기']].map(([k, t]) => { const b = el('button', `tab${note.view === k ? ' on' : ''}`, t); b.type = 'button'; b.setAttribute('aria-pressed', String(note.view === k)); b.addEventListener('click', () => { audio.paper(); note.view = k; mailBox(); bodyEl.scrollTop = 0; }); return b; })); }
  /* arg.to: 그 캐릭터에게 바로 쓰기 */
  function mailBox(arg, said) {
    if (arg) { note.view = arg.to ? 'write' : 'in'; if (arg.to) note.to = arg.to; checkMail(); }
    if (note.view === 'write') { writeLetter(said); return; } if (typeof note.view === 'object') note.view = 'in';
    const out = note.view === 'out', list = out ? outbox() : inbox(), wait = !post.ready && !post.off;
    show(...head('우체통', said || (post.off && !post.ready ? '지금은 연결이 안 돼요. 잠시 뒤에 다시 열어 주세요.' : wait ? '편지를 가져오는 중이에요...' : out ? '내가 보낸 편지예요.' : list.length ? '편지를 누르면 펼쳐서 읽어요.' : '아직 온 편지가 없어요.')), mailTabs(),
      list.length ? el('div', 'shop-list', list.map((m) => {
        const b = el('button', `good mail${!out && !m.read ? ' new' : ''}`, m.pal ? faceOf(m.from, 52) : icon(out || m.read ? 'letteropen' : 'letter', 52), el('div', '', el('b', '', out ? `${nameOfWho(m.to)}에게` : `${m.n}에게서`), el('p', 'line', m.b)), el('span', 'when', day(m.at), m.g && (out || !m.took) ? icon('gift', 26) : null)); b.type = 'button';
        b.addEventListener('click', () => { audio.paper(); if (!out) readLetter(m); openLetter(m, out); }); return b;
      })) : wait || post.off ? null : el('div', 'foot', btn('친구에게 편지 쓰기', 'green', () => { audio.paper(); note.view = 'write'; mailBox(); })));
  }
  function openLetter(m, out, said) {
    note.view = m; const w = out ? m.to : m.from, paper = el('article', 'post sheet', el('header', '', m.pal ? faceOf(w, 40) : face(w, 40), el('b', '', out ? `${nameOfWho(w)}에게` : `${nameOfWho(save.who)}에게`)), el('p', '', m.b), el('p', 'from', `${day(m.at)}, ${m.n}`)); paper.style.background = NOTE_COLORS[m.c];
    const back = () => { audio.paper(); note.view = out ? 'out' : 'in'; mailBox(); };
    const present = m.g && el('div', 'good', icon(m.g, 56), el('div', '', el('b', '', ITEMS[m.g].name), el('p', '', out ? '편지와 함께 보낸 선물' : m.took ? '선물을 받았어요!' : '편지에 선물이 들어 있어요!')), !out && !m.took ? btn('선물 받기', 'green', () => { const r = takeGift(m); if (r === 'ok') { audio.fanfare(); onGot(m.g); openLetter({ ...m, took: true }, false, `${josa(ITEMS[m.g].name, '을', '를')} 받았어요!${ITEMS[m.g].keep ? ' 이제 집에 놓아 보세요.' : ''}`); } else { audio.nibble(); openLetter(m, false, '가방이 꽉 찼어요. 자리를 비우고 다시 와 주세요.'); } }) : !out && ITEMS[m.g].keep && countOf(m.g) ? btn('집에 놓기', 'green', () => { close(); onBuild(m.g); }) : null);
    show(...head(out ? '보낸 편지' : `${m.n}에게서 온 편지`, said), paper, present, el('div', 'foot', btn('목록으로', 'plain', back), !out && (!m.g || m.took) ? btn('버리기', 'plain', () => { throwAway(m); back(); }) : null, !out && !m.pal ? btn('답장하기', 'green', () => { audio.paper(); note.to = w; note.view = 'write'; mailBox(); }) : null));
    letter.focus({ preventScroll: true }); bodyEl.scrollTop = 0;
  }
  function writeLetter(said) {
    const mates = WHO.filter((w) => w !== save.who); if (!mates.includes(note.to)) note.to = null; if (note.gift && !canGive(note.gift, countOf(note.gift))) note.gift = null;
    const t = el('textarea'); t.maxLength = TEXT.letter; t.rows = 5; t.placeholder = '하고 싶은 말을 적어 보세요'; t.value = note.body; t.style.background = NOTE_COLORS[note.color]; t.setAttribute('aria-label', '편지 내용'); const count = el('span', 'count', `${[...note.body].length} / ${TEXT.letter}`); t.addEventListener('input', () => { note.body = t.value; count.textContent = `${[...t.value].length} / ${TEXT.letter}`; });
    const again = (text) => { const y = bodyEl.scrollTop; writeLetter(text); bodyEl.scrollTop = y; };
    const to = el('div', 'row-wrap to', el('span', 'lbl', '받는 친구'), mates.map((w) => { const b = el('button', `pill${note.to === w ? ' on' : ''}`, face(w, 38), nameOfWho(w)); b.type = 'button'; b.setAttribute('aria-pressed', String(note.to === w)); b.addEventListener('click', () => { note.to = w; audio.pop(); again(); }); return b; }));
    const dabs = el('div', 'paint to', el('span', 'lbl', '편지지'), NOTE_COLORS.map((c, i) => { const b = el('button', `dab${i === note.color ? ' on' : ''}`); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', `편지지 색 ${i + 1}`); b.setAttribute('aria-pressed', String(i === note.color)); b.addEventListener('click', () => { note.color = i; audio.pop(); again(); }); return b; }));
    const things = [...new Map([...save.bag.map((b) => [b.id, countOf(b.id)]), ...Object.entries(save.stash)]).entries()].filter(([id, n]) => canGive(id, n));
    const present = el('div', 'row-wrap to', el('span', 'lbl', '선물'), note.gift ? [el('span', 'pill on', icon(note.gift, 38), ITEMS[note.gift].name), btn('빼기', 'plain', () => { note.gift = null; audio.paper(); again(); })] : btn(note.pick ? '닫기' : '선물 넣기', 'plain', () => { note.pick = !note.pick; audio.paper(); again(); }));
    const shelf = note.pick && !note.gift ? (things.length ? el('div', 'row-wrap gifts', things.map(([id, n]) => { const b = el('button', 'pill', icon(id, 38), `${ITEMS[id].name} ×${n}`); b.type = 'button'; b.addEventListener('click', () => { note.gift = id; note.pick = false; audio.pop(); again(); }); return b; })) : el('p', 'hint', '넣을 만한 것이 없어요.')) : null;
    const send = btn('편지 보내기', 'green', async () => {
      if (sending) return; if (!note.to) { audio.nibble(); again('받는 친구를 골라 주세요!'); return; } if (!paragraph(note.body)) { audio.nibble(); again('한 글자라도 적어 주세요!'); return; }
      sending = true; letter.classList.add('waiting'); const name = nameOfWho(note.to), r = await sendLetter(note.to, note.body, note.color, note.gift); sending = false; letter.classList.remove('waiting');
      if (r === 'ok') { Object.assign(note, { body: '', gift: null, pick: false }); audio.fanfare(); if (page === 'mail') { note.view = 'out'; mailBox(null, `${name}에게 편지를 보냈어요!`); bodyEl.scrollTop = 0; } else tip(`${name}에게 편지를 보냈어요!`); }
      else { audio.nibble(); if (r === 'gift') note.gift = null; const why = r === 'gift' ? '그 선물이 가방에 없어요. 다시 골라 주세요.' : FAIL.offline; if (page === 'mail') again(why); else tip(why); }
    });
    show(...head('편지 쓰기', said || '친구가 지금 섬에 없어도 우체통에 도착해요.'), mailTabs(), to, el('div', 'write', t, count), dabs, present, shelf, el('div', 'foot', send));
  }

  /* ---------- 캐릭터 기록 ---------- */
  function record() {
    const name = CAST[save.who].name, note = el('p', 'hint'), say = () => { note.textContent = cloud.state === 'on' ? `${cloud.at ? `${ago(cloud.at)} 저장했어요. ` : ''}다른 폰이나 브라우저에서도 ${josa(name, '을', '를')} 고르면 여기서부터 이어져요.` : '지금은 이 기기에만 저장하고 있어요. 인터넷이 연결되면 저절로 올려요.'; };
    say(); push().then(say);
    return el('div', 'cloud', el('span', 'lbl', `${name}의 섬 기록`), note, el('div', 'btns', btn('다른 캐릭터로 바꾸기', 'plain', (e) => { e.currentTarget.disabled = true; note.textContent = '저장하고 있어요...'; switchCharacter(); })));
  }

  const pages = { mail: mailBox, bag, sell, box, buy: (a) => { if (AISLES[a]) aisle = a; buy(); }, book, map, craft, home, board, people, gift, town, errand, donate, tank, dino, wing, lesson: study.lesson, timeline: study.timeline, exam: study.exam };
  /* 열려 있는 창의 내용이 서버에서 바뀌면 다시 그려요 (글을 쓰는 중이면 그대로 둬요) */
  function refresh() { if ((page === 'mail' && ['in', 'out'].includes(note.view)) || (page === 'board' && !draft) || (['home', 'town'].includes(page) && !working)) { const y = bodyEl.scrollTop; pages[page](); bodyEl.scrollTop = y; } }
  return { offer, fromWhere, canGive, get open() { return !modal.hidden; }, is: (name) => page === name && !modal.hidden, close, refresh, fill: show, add(name, fn) { pages[name] = fn; }, redraw(name, arg) { if (page === name) { const y = bodyEl.scrollTop; pages[name](arg); bodyEl.scrollTop = y; } }, show: (name, arg) => open(() => pages[name](arg), name) };
}
