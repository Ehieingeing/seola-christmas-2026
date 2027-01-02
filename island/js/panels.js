/* 창: 가방, 상점, 도감, 지도, 이어하기 */
import { CAST, VILLAGERS } from '../../js/config.js';
import { plansOf, newPlan, ITEMS, WATERS, KINDS, GROUPS, SHOP, SEEDS, inSale, onSale, costOf, ISLAND, BRIDGE_COST, BRIDGES, SPANS, RECIPES, HOME, MEAL, NOTE_COLORS, TEXT, TOWN, HALLS, DONATE_REWARD, DINO_REWARD, BOOK, SETS, setOf, WINGS, DINOS, bonesOf, wingItems, takenBy, FISH_HALL, isKeepsake, RESIDENTS, KEEPERS, inStash, hot, priceOf, errands, today } from './data.js';
import { icon, photo } from './icons.js';
import { save, touch, addItem, countOf, spend, stockOf, useUp } from './save.js';
import { cloud, push, switchCharacter } from './sync.js';
import { SAND, GRASS, POND, PLACE, ROADS, riverX, riverHalf, spanAt } from './land.js';
import { world, me, houses, myHouse, myName, setHome, siteOf, isOpen, bridges, spanDone, canSpan, spansReady, donate as sendDonation, writePost, removePost, bridgeBuilt, live, line } from './net.js';
import { mail as post, MANY, WHO, inbox, outbox, unread, unreadOf, nameOfWho, readLetter, throwAway, takeGift, sendLetter, checkMail, paragraph } from './mail.js';
import { stars } from './town.js';
import { canFound, foundFixed } from './places.js';
import { WESTMAP, SNOWY } from './winter.js';
import { pick, TINT, NOW, SEASON_NAME } from './season.js';
import { SKY, WHEN, forecast, snowCover, clockNow, sunNow, timeText } from './weather.js';
import { PAINTINGS, WINGS_OF, givable, artDay } from './paintings.js';
import { LEAF } from './decor.js';
import { createStudy } from './study.js';
import { createBag } from './bag.js';
import { createShop } from './shop.js';
import { isBond } from './bonds.js';
import { titleOf } from './titles.js';
import { MARKET } from './market.js';
import { findHow, howText, initials, PLACES } from './where.js';
import { PAPERS, RIBBONS, wrapNo } from './wrap.js';
import { meaningOf } from './vases.js';
import { tally } from './todo.js';
import { surprise } from './surprise.js';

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

export function createPanels({ onEat, audio, onGot, onParty, onStamp, onGoEra, onGoRelics, onOpen, onClose, onCoins, onGoal, onCraft, onLook, onBuild, onSpots, onMove, onSite, onFound, onSpan, onGive, onRescue, onDecor, onAnnex, onFace, onShift, onClaim, onGuide, onNews, onBoo, hunt, tricks, treesOf, friends, faceOf, tip, where }) {
  const modal = $('modal'), bodyEl = $('modalBody'), letter = modal.querySelector('.letter');
  let lastFocus = null;
  function show(...kids) { bodyEl.replaceChildren(...kids.flat().filter(Boolean)); }
  let page = '';
  function open(render, name) {
    if (modal.hidden) { lastFocus = document.activeElement; onOpen(); } page = name; modal.dataset.page = name || '';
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
  const { bag, sell, box, chooser } = createBag({ show, bodyEl, on: {
    canGive: (id) => canGive(id, countOf(id)), gift(id) { audio.paper(); page = 'mail'; mailBox({ gift: id }); bodyEl.scrollTop = 0; },
    no: () => audio.nibble(), shift: () => onShift(), look(id) { audio.paper(); page = 'art'; pages.art({ look: id, from: 'bag' }); bodyEl.scrollTop = 0; },
    price: (id) => (isKeepsake(id) ? ITEMS[id].price : priceOf(id)), hot: () => hot(), purse: () => purse(), tools, eat, wear, spots: (id) => onSpots(id), place(id, to) { close(); onBuild(id, to); }, vase(id) { audio.pop(); page = 'vase'; pages.vase(id); bodyEl.scrollTop = 0; }, cook() { audio.pop(); tab = 'food'; page = 'craft'; craft('재료를 골라 요리해 보세요.'); bodyEl.scrollTop = 0; },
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

  /* ---------- 상점: 사기 (shop.js) ---------- */
  /* 서버 답을 기다리는 동안 다른 단추를 못 누르게 해요 */
  const wait = async (fn) => { if (working) return 'busy'; working = true; letter.classList.add('waiting'); try { return await fn(); } finally { working = false; letter.classList.remove('waiting'); } };
  async function layOn(it) {
    const h = myHouse(); if (!h || working) return; const r = await wait(() => setHome({ ...h.data, [it.kind]: it.at }));
    if (r === 'ok') audio.fanfare(); else audio.nibble(); if (page === 'buy') shop.say(r === 'ok' ? `우리 집에 ${josa(it.name, '을', '를')} ${it.kind === 'paper' ? '발랐어요' : '깔았어요'}!` : FAIL[r] || FAIL.offline);
  }
  const shop = createShop({ show, bodyEl, purse, amount, many, reset: (key) => { counts[key] = 1; }, layOn, claim: onClaim, onGot, onCoins, onLook, onDecor: (t) => onDecor(t), close, audio, tip, is: () => page === 'buy' && !modal.hidden, wait });

  /* ---------- 만들기 ---------- */
  let tab = 'wear', shelf = 'all', able_ = false, new_ = false;      /* able_: 지금 만들 수 있는 것만 · new_: 아직 안 만든 것만 */
  /* 재료를 누르면 어디서 구하는지 알려 줘요 (where.js) */
  const fromWhere = howText;
  /* 만들기의 탭. 꽃꽂이(vasepage.js)에서도 써요 */
  const craftTabs = (on) => el('div', 'tabs craft-tabs', ['wear', 'decor', 'food', 'vase'].map((k) => { const b = el('button', `tab${on === k ? ' on' : ''}`, { vase: '꽃꽂이' }[k] || KINDS[k]); b.type = 'button'; b.setAttribute('aria-pressed', String(on === k)); b.addEventListener('click', () => { audio.paper(); if (k === 'vase') { page = 'vase'; pages.vase(); } else { tab = k; page = 'craft'; craft(); } bodyEl.scrollTop = 0; }); return b; }));
  function craft(said) {
    let look = null; if (said && said.id) { look = said.id; tab = ITEMS[look].kind; shelf = 'all'; able_ = new_ = false; said = ''; } if (said === 'sets') { tab = 'decor'; shelf = 'sets'; able_ = new_ = false; said = ''; }
    if (['wear', 'decor', 'food'].includes(said)) { tab = said; said = ''; }
    const tabs = craftTabs(tab);
    const all = Object.keys(RECIPES).filter((id) => ITEMS[id].kind === tab), able = (id) => Object.entries(RECIPES[id]).every(([x, n]) => stockOf(x) >= n), made = (id) => !!save.seen[id];
    const bySet = tab === 'decor' && shelf === 'sets', h = myHouse(), rooms = h ? plansOf(h.data).map(([, , p]) => new Set(p.items.map((q) => q[0]))) : [];
    const want = (id) => (!able_ || able(id)) && (!new_ || !made(id)), here = all.filter((id) => tab !== 'decor' || shelf === 'all' || (shelf === 'sets' ? setOf(id) : ITEMS[id].group === shelf)), ids = here.filter(want), groups = ['all', 'sets', ...Object.keys(GROUPS).filter((g) => all.some((id) => ITEMS[id].group === g))];
    const shelves = tab !== 'decor' ? null : el('div', 'shelves', groups.map((g) => { const b = el('button', shelf === g ? 'on' : '', { all: '전체', sets: '세트' }[g] || GROUPS[g]); b.type = 'button'; b.setAttribute('aria-pressed', String(shelf === g)); b.addEventListener('click', () => { shelf = g; audio.paper(); craft(); bodyEl.scrollTop = 0; }); return b; }));
    /* 골라 보기: 둘 다 켜면 둘 다 맞는 것만 */
    const sift = el('div', 'sift', [['able', able_, '지금 만들 수 있는 것', (id) => able(id) && (!new_ || !made(id))], ['new', new_, '아직 안 만든 것', (id) => !made(id) && (!able_ || able(id))]].map(([k, on, name, test]) => { const b = el('button', on ? 'on' : '', el('i', '', on ? '✓' : ''), name, el('small', '', String(here.filter(test).length))); b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', () => { if (k === 'able') able_ = !able_; else new_ = !new_; audio.pop(); craft(); bodyEl.scrollTop = 0; }); return b; }));
    show(...head('만들기', said || { wear: '재료를 모아 쓰고 들 꾸미개를 만들어요.', decor: '마을과 집 안에 놓을 가구와 장식을 만들어요.', food: '팔거나 먹거나, 박물관 식품관에 전시해요. 쌀과 달걀 같은 재료는 상점에 있어요.' }[tab]), tabs, shelves, sift, el('p', 'hint', `모두 상점에서는 안 파는 것들이에요. ${all.length}가지 중 ${all.filter(made).length}가지를 만들어 봤어요. 재료를 누르면 어디서 구하는지 알려 줘요.`), ids.length ? null : el('p', 'empty', able_ ? '지금 가진 재료로 되는 것이 없어요. 섬을 한 바퀴 돌아보세요!' : '여기 있는 것은 모두 만들어 봤어요!'), bySet ? Object.values(SETS).filter((s) => s.items.some(want)).map((s) => { const n = Math.max(0, ...rooms.map((r) => s.items.filter((id) => r.has(id)).length)), all7 = s.items.length; return [el('div', `set-top${n === all7 ? ' done' : ''}`, el('b', '', s.name), el('span', '', n === all7 ? '세트 완성!' : `우리 집 한 방에 ${n} / ${all7}`), el('p', '', `${all7}가지를 한 방에 모두 놓으면: ${s.fx}`)), el('div', 'shop-list', s.items.filter(want).map(goods))]; }).flat() : el('div', 'shop-list', ids.sort((a, b) => able(b) - able(a) || made(a) - made(b)).map(goods)));
    if (look) { const q = bodyEl.querySelector(`[data-id="${look}"]`); if (q) { q.classList.add('found'); requestAnimationFrame(() => q.scrollIntoView({ block: 'center' })); } }
    function goods(id) {
      const ok = able(id), it = ITEMS[id], has = countOf(id);
      const b = btn('만들기', ok ? 'green' : 'plain', () => {
        if (!able(id)) return; const want = many(id); let n = 0;
        while (n < want && able(id)) { const was = [save.bag, save.box].map((l) => l.map((b) => ({ ...b }))); Object.entries(RECIPES[id]).forEach(([x, k]) => useUp(x, k)); if (!addItem(id)) { [save.bag, save.box] = was; break; } n++; }
        if (!n) { audio.nibble(); craft('가방이 꽉 차서 담을 곳이 없어요. 자리를 비우고 다시 해 주세요.'); return; } const first = onCraft(id, n); counts[id] = 1; if (n > 1) { craft(`${josa(it.name, '을', '를')} ${n}개 만들었어요!${n < want ? ' 가방이 꽉 차서 더 만들지 못했어요.' : first ? ' 도감에도 적었어요.' : ''}`); return; }
        if (it.kind === 'wear' && !save.wear[it.slot]) { save.wear[it.slot] = id; onLook(); craft(`${josa(it.name, '을', '를')} 만들어서 바로 써 봤어요!`); } else craft(`${josa(it.name, '을', '를')} 만들었어요!${first ? ' 도감에도 적었어요.' : ''}`);
      }); b.disabled = !ok;
      const need = Object.entries(RECIPES[id]), lots = it.kind === 'wear' ? 1 : Math.min(...need.map(([x, n]) => Math.floor(stockOf(x) / n))), chips = need.map(([x, n]) => { const s = el('button', stockOf(x) >= n ? 'ok' : '', icon(x, 24), el('span', '', `${ITEMS[x].name} ${Math.min(stockOf(x), n)}/${n}`)); s.type = 'button'; s.addEventListener('click', () => { audio.pop(); tip(fromWhere(x), 4200); }); return s; });
      const card = el('div', `good${ok ? ' has' : ''}`, icon(id, 60), el('div', '', el('b', '', it.name, setOf(id) && !bySet ? el('small', 'set', SETS[setOf(id)].name) : null, has ? el('small', '', ` ${has}개 있음`) : made(id) ? null : el('small', 'first', '처음')), el('div', 'needs', chips), it.price ? price(it.price) : null), amount(id, lots, b, (k) => { b.textContent = k > 1 ? `${k}개 만들기` : '만들기'; need.forEach(([x, n], i) => { chips[i].lastChild.textContent = `${ITEMS[x].name} ${n * k}/${n * k}`; }); })); card.dataset.id = id; return card;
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
  /* 이층집 다음에는 방을 하나씩 늘려요 */
  function annexes(c, set) {
    if (c.lv < 2) return [el('span', 'lbl top', '방 늘리기'), el('p', 'hint', `이층집이 되면 ${Object.values(HOME.rooms).map((r) => r.name).join(', ')}을 하나씩 늘릴 수 있어요.`)];
    return [el('span', 'lbl top', '방 늘리기'), ...Object.entries(HOME.rooms).map(([p, r]) => {
      const has = c[p], poor = save.coins < r.cost; if (has) return el('div', 'good go', icon(`annex:${p}`, 52), el('div', '', el('b', '', r.name), el('p', '', `${r.way} (가구 ${has.items.length} / ${HOME.annexItems}개)`)), btn('가 보기', 'green', () => { close(); onAnnex(p); }));
      return el('div', 'good', icon(`annex:${p}`, 52), el('div', '', el('b', '', r.name), el('p', '', r.note), price(r.cost)), btn(poor ? '모자라요' : '만들기', poor ? 'plain' : 'green', () => { if (save.coins < r.cost) { audio.nibble(); home(`${ISLAND.coin}이 ${won(r.cost - save.coins)}개 모자라요.`); return; } change(set({ [p]: newPlan(p) }), () => { save.met[`room:${p}`] = 1; touch(); audio.fanfare(); tip(`${josa(r.name, '이', '가')} 생겼어요! ${r.way}`, 5600); }, r.cost); }));
    })];
  }
  function home(said) {
    const h = myHouse(); if (!h) { show(...head('우리 집', '아직 집이 없어요. 꾸미기에서 텐트를 쳐 보세요!')); return; }
    const c = h.data, up = HOME.levels[c.lv + 1], poor = up && save.coins < up.cost, set = (o) => ({ ...c, ...o });

    show(...head(`${h.n}네 ${HOME.levels[c.lv].name}`, said || '바꾼 모습은 섬의 모든 친구에게 보여요.'), shareNote(),
      up ? el('div', 'good', icon('coin', 52), el('div', '', el('b', '', `${josa(up.name, '으로', '로')} 키우기`), el('p', '', up.note), price(up.cost)), btn(poor ? '모자라요' : '키우기', poor ? 'plain' : 'green', () => { if (save.coins < up.cost) { audio.nibble(); home(`${ISLAND.coin}이 ${won(up.cost - save.coins)}개 모자라요.`); return; } change(set({ lv: c.lv + 1 }), () => { audio.fanfare(); tip(`${josa(up.name, '이', '가')} 됐어요! ${up.done}`, 4600); }, up.cost); })) : null,
      el('span', 'lbl top', '집 밖'), el('div', 'good go', icon(c.lv ? `style:${c.style}` : 'tent', 48), el('div', '', el('b', '', '집 외관 바꾸기'), el('p', '', c.lv ? `${HOME.style[c.style].name}${save.met.hfree ? '' : ' · 첫 디자인은 무료로 바꿀 수 있어요!'}` : '텐트는 색만 바꿀 수 있어요. 종이집이 되면 디자인과 장식도 고를 수 있어요.')), btn('바꾸러 가기', 'green', () => { close(); onFace(); })),
      el('span', 'lbl top', '집 안'), el('div', 'good go', icon(`paper:${c.paper}`, 48), el('div', '', el('b', '', '인테리어 바꾸기'), el('p', '', `벽지, 바닥, 커튼, 조명과 가구 (${plansOf(c).reduce((n, [, , p]) => n + p.items.length, 0)} / ${plansOf(c).reduce((n, [p]) => n + (HOME.rooms[p] ? HOME.annexItems : HOME.items), 0)}개)`)), btn('바꾸러 가기', 'green', () => { close(); onDecor('paper'); })),
      ...annexes(c, set),
      el('div', 'foot', btn('이사하기', 'plain', () => { close(); onMove(); })));
  }
  const shareNote = () => (world.mode === 'shared' ? null : el('p', 'hint warn', world.mode === 'device' ? '지금은 이 기기에만 저장돼요. 마을 저장소를 켜면 모두에게 보여요.' : '마을에 연결하지 못했어요. 잠시 뒤에 다시 열어 주세요.'));

  /* ---------- 게시판 ---------- */
  let color = 0, draft = '';
  let corner = 'notes';
  function board(said) {
    if (said === 'hunt' || said === 'notes' || /^wanted/.test(said || '')) { corner = said.split(':')[0]; said = said.slice(corner.length + 1); } const n = hunt().count(), tabs = el('div', 'tabs', [['notes', '쪽지'], ['hunt', `보물찾기${n ? ` ${n}` : ''}`], ['wanted', `수배${tricks().wantedCount() ? ` ${tricks().wantedCount()}` : ''}`], ['news', '신문']].map(([k, name]) => { const b = el('button', `tab${corner === k ? ' on' : ''}`, name); b.type = 'button'; b.setAttribute('aria-pressed', String(corner === k)); b.addEventListener('click', () => { if (k === 'news') { onNews(); return; } if (corner === k) return; corner = k; audio.paper(); board(); bodyEl.scrollTop = 0; }); return b; }));
    if (corner === 'hunt') { show(...head('마을 게시판'), tabs, ...hunt().page()); return; } if (corner === 'wanted') { show(...head('마을 게시판'), tabs, ...tricks().wantedPage(said)); return; }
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
      el('p', 'hint', list.length ? '가까이 가면 하이파이브와 선물을 할 수 있어요. 말하기에서 "게임하자"라고 하면 근처 친구와 가위바위보를 해요.' : '같은 주소로 친구를 불러 보세요. 들어오면 섬에서 바로 보여요!'), el('p', 'hint', '섬에 없는 친구에게도 편지와 선물을 보낼 수 있어요. 우체통은 집 앞과 마을사무소 옆에 있어요.'), el('div', 'foot people-gift', btn('장난 수첩', 'plain', () => { audio.paper(); page = 'pranks'; pages.pranks(); bodyEl.scrollTop = 0; }), btn('선물 보내기', 'green', () => { audio.paper(); page = 'mail'; mailBox({ gift: true }); bodyEl.scrollTop = 0; })), record());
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
  const chapterOf = (id) => (!ITEMS[id].art && Object.keys(CHAPTER).find((c) => CHAPTER[c][1].includes(ITEMS[id].kind))) || 'museum'; let chapter = 'nature', only = '', kept = 0;      /* only: '' 전체 · 'left' 못 찾은 것 · 'now' 지금 찾을 수 있는 것 · kept: 길잡이를 보기 전에 보던 자리 */
  function book(said) {
    if (said && said.id) { clue(said.id); return; } if (CHAPTER[said]) { chapter = said; only = ''; } const all = BOOK, got = (l) => l.filter((id) => save.seen[id]).length, n = got(all), ids = all.filter((id) => chapterOf(id) === chapter);
    const tabs = el('div', 'shelves chapters', Object.entries(CHAPTER).map(([c, [name]]) => { const l = all.filter((id) => chapterOf(id) === c), b = el('button', c === chapter ? 'on' : '', name, el('small', '', `${got(l)}/${l.length}`)); b.type = 'button'; b.setAttribute('aria-pressed', String(c === chapter)); b.addEventListener('click', () => { chapter = c; audio.paper(); book(); bodyEl.scrollTop = 0; }); return b; }));
    const parts = Object.entries(KINDS).flatMap(([k, label]) => (k === 'decor' ? Object.entries(GROUPS).map(([g, t]) => [t, ids.filter((id) => ITEMS[id].kind === k && ITEMS[id].group === g)]) : [[label, ids.filter((id) => ITEMS[id].kind === k)]])).filter(([, list]) => list.length);
    const SEEN = { bird: (s) => `${s.n}번 만남`, sign: () => '이었어요', song: () => '모았어요' }, hint = (it) => [...(it.seasons && it.seasons.length < 4 ? [it.seasons.map((q) => SEASON_NAME[q]).join('·')] : []), ...(it.season ? [SEASON_NAME[it.season]] : []), ...(it.when ? [WHEN[it.when]] : [])].join(', ');
    const left = ids.filter((id) => !save.seen[id]), today_ = left.filter((id) => findHow(id).now), show_ = new Set(only === 'left' ? left : only === 'now' ? today_ : ids);
    const sift = el('div', 'sift', [['', '전체', ids.length], ['left', '못 찾은 것', left.length], ['now', chapter === 'made' ? '지금 만들거나 살 수 있는 것' : '지금 찾을 수 있는 것', today_.length]].map(([k, name, c]) => { const b = el('button', only === k ? 'on' : '', name, el('small', '', String(c))); b.type = 'button'; b.setAttribute('aria-pressed', String(only === k)); b.addEventListener('click', () => { only = k; audio.pop(); book(); bodyEl.scrollTop = 0; }); return b; }));
    const size = (id, s) => (SEEN[ITEMS[id].kind] ? SEEN[ITEMS[id].kind](s) : s.max ? `최고 ${s.max}${ITEMS[id].kind === 'bug' ? 'mm' : 'cm'}` : `${s.n}개`);
    const TIP = { nature: '나무를 흔들고, 바위를 두드리고, 반짝이는 땅을 파 보세요.', fish: '비 오는 날, 눈 오는 날, 밤(해가 진 뒤부터 뜨기 전까지)에만 나오는 물고기도 있어요.', life: '새는 살금살금 다가가서 가만히 지켜보면 적혀요. 가까이 뛰어가면 날아가 버려요.', sky: '별자리는 맑은 밤 천문대에서, 눈 결정은 눈 오는 날, 음반은 노랫소리를 따라가면 만나요.', museum: '화석과 수집품, 식물원 식구들, 느루가 감정한 진짜 그림이에요. 박물관에 기증할 수 있어요.', made: '만들기와 상점, 탐험에서 얻은 것들이에요.' };
    show(...head('도감', `${all.length}가지 중 ${n}가지를 찾았어요.`), tabs, sift, el('p', 'hint', `${TIP[chapter]} 칸을 누르면 어디서 나오는지 알려 줘요.`), show_.size ? null : el('p', 'empty', only === 'left' ? '여기는 모두 찾았어요!' : '지금은 새로 찾을 수 있는 것이 없어요. 날씨와 시간이 바뀌면 다시 보세요.'), parts.filter(([, list]) => list.some((id) => show_.has(id))).map(([label, list]) => el('section', 'book', el('h3', '', label, el('small', '', ` ${got(list)} / ${list.length}`)), el('div', 'book-grid', list.filter((id) => show_.has(id)).map((id) => {
      const s = save.seen[id], b = el('button', `page${s ? '' : ' unknown'}`, icon(id, 58), el('b', '', s ? ITEMS[id].name : '???'), el('span', hint(ITEMS[id]) ? 'when' : '', s ? size(id, s) : hint(ITEMS[id])));
      b.type = 'button'; if (!s) b.setAttribute('aria-label', `아직 못 찾은 ${label}. 길잡이 보기`); b.addEventListener('click', () => { kept = bodyEl.scrollTop; audio.paper(); clue(id); bodyEl.scrollTop = 0; }); return b;
    })))));
  }
  /* 길잡이 한 쪽: 어디서, 언제, 얼마나 귀한지 (where.js) */
  function clue(id) {
    const it = ITEMS[id], s = save.seen[id], h = findHow(id), name = s || h.open ? it.name : '???', m = world.museum[id], row = (t, ...v) => [el('dt', '', t), el('dd', '', ...v)], back = () => { audio.paper(); book(); bodyEl.scrollTop = kept; };
    const need = h.craft ? el('div', 'needs', Object.entries(RECIPES[id]).map(([x, n]) => { const b = el('button', stockOf(x) >= n ? 'ok' : '', icon(x, 24), el('span', '', `${ITEMS[x].name} ${Math.min(stockOf(x), n)}/${n}`)); b.type = 'button'; b.addEventListener('click', () => { audio.pop(); tip(howText(x), 4200); }); return b; })) : null;
    const now = h.now === true && !s ? el('span', 'clue-now', h.craft ? '재료가 다 있어요!' : h.open ? '지금 살 수 있어요!' : '지금 찾을 수 있어요!') : null;
    show(...head(name, `${KINDS[it.kind]}${s ? '' : ' · 아직 못 찾았어요'}`), el('div', `clue${s ? '' : ' unknown'}`, icon(id, 120), now),
      s ? el('p', 'clue-note', it.note) : h.open ? null : el('p', 'clue-note', `이름 힌트: ${initials(it.name)}`),
      el('dl', 'art-facts clue-facts', row('어디서', h.how.join('. ')), need ? row('재료', need) : null, h.when.length ? row('언제', h.when.join(', ')) : null, h.rare ? row('귀한 정도', h.rare) : null, h.trip ? row('탐험 섬', h.trip) : null, h.more ? row('알림', h.more) : null,
        s && s.max ? row('최고 기록', `${s.max}${it.kind === 'bug' ? 'mm' : 'cm'}`) : null, m ? row('박물관', `${m.n} 님이 기증했어요`) : null),
      el('div', 'foot', h.craft ? btn('만들기에서 보기', 'green', () => { audio.pop(); page = 'craft'; craft({ id }); }) : h.go ? btn(`${PLACES[h.go]}${josa(PLACES[h.go], '으로', '로').slice(PLACES[h.go].length)} 가기`, 'green', () => { audio.pop(); onGuide(h.go); }) : null, btn('도감으로', 'plain', back)));
  }

  /* ---------- 지도 ---------- */
  function map() {
    const c = document.createElement('canvas'), W = 1040, H = 760, q = 12, g = c.getContext('2d'); c.width = W; c.height = H; c.className = 'map'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '종이섬 지도');
    /* 겨울 섬에 있을 때는 지도도 왼쪽으로 옮겨서 보여요 */
    const west = where().x < -42, X = (x) => W / 2 + (x + (west ? 46 : 0)) * q, Z = (z) => H / 2 - 12 + z * q, path = (pts) => { g.beginPath(); pts.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Z(z))); };
    g.fillStyle = '#A9D4F2'; g.fillRect(0, 0, W, H);
    g.lineJoin = 'round'; path(SAND); g.closePath(); g.fillStyle = '#F6DFAE'; g.strokeStyle = '#FFFDF6'; g.lineWidth = 12; g.stroke(); g.fill(); path(GRASS); g.closePath(); g.fillStyle = pick(TINT.map, '#EAF2FB'); g.fill(); if (snowCover() > .4) { g.save(); g.globalAlpha = .75; g.fillStyle = '#F4F8FD'; g.fill(); g.restore(); }
    path(WESTMAP.shore); g.closePath(); g.fillStyle = '#D3E4F6'; g.strokeStyle = '#FFFDF6'; g.lineWidth = 12; g.stroke(); g.fill(); path(WESTMAP.field); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill();
    if (isOpen('winter')) { g.fillStyle = '#8FB2DC'; g.fillRect(X(-49.8), Z(3.9), 12.4 * q, 2.3 * q); } if (west) { const P = SNOWY.pond; g.beginPath(); g.ellipse(X(P.x), Z(P.z), P.rx * q, P.rz * q, 0, 0, 7); g.fillStyle = '#BFE3F5'; g.fill(); g.beginPath(); g.ellipse(X(SNOWY.hill.x), Z(SNOWY.hill.z), 5.2 * q, 3.3 * q, 0, 0, 7); g.fillStyle = '#DCE8F7'; g.fill(); g.strokeStyle = '#B9CDE8'; g.lineWidth = 4; g.stroke(); }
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
    houses().forEach((h) => cabin(h.x, h.z, HOME.wall[h.data.wall], HOME.roof[h.data.roof])); const sites = HALLS.map(siteOf).filter(Boolean); sites.forEach((s) => { if (isOpen(s.data.f)) cabin(s.x, s.z, '#E8EBF2', '#7E8FC4', 1.3); else { g.setLineDash([8, 7]); g.lineWidth = 4; g.strokeStyle = '#B98A55'; g.strokeRect(X(s.x) - 36, Z(s.z) - 24, 72, 48); g.setLineDash([]); } });
    if (bridgeBuilt()) { g.fillStyle = '#C97B3F'; g.fillRect(X(PLACE.bridge.x - 3.4), Z(1.8), 6.8 * q, 2.4 * q); }
    bridges().forEach((t) => { const s = spanAt(t.z), w = (s.r - s.l) * q; if (!spanDone(t)) { g.setLineDash([8, 7]); g.lineWidth = 4; g.strokeStyle = '#B98A55'; g.strokeRect(X(s.l), Z(t.z - 1.2), w, 2.4 * q); g.setLineDash([]); return; } const c = { log: ['#A9764A'], stone: ['#B8BDCD'], cloud: ['#D8453A'], rainbow: ['#F26B5E', '#FFD84D', '#7CCB6A', '#5FB3E4', '#A98BE0'] }[t.data.f]; c.forEach((p, i) => { g.fillStyle = p; g.fillRect(X(s.l), Z(t.z - 1.2 + i * 2.4 / c.length), w, 2.4 * q / c.length + 1); }); });
    /* 이름은 모아 두었다가 서로 겹치지 않게 써요. 자리가 없으면 조금 비켜 쓰고, 그래도 없으면 덜 중요한 이름(뒤에 적은 것)은 빼요 */
    const size = innerWidth < 600 ? 44 : 34, names = [], label = (t, x, z, color = '#5B4636', rank = 1) => names.push({ t, x: X(x), y: Z(z), color, rank });
    const write = () => {
      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      g.font = `400 ${size}px "Single Day", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.strokeStyle = '#FFFDF6'; const put = [], h = size * .92;
      names.filter((n) => n.x > -30 && n.x < W + 30).sort((a, b) => a.rank - b.rank).forEach((n) => {
        const w = g.measureText(n.t).width + 8, far = n.rank > 2 ? 1 : 2.2; let best = null;
        for (let dy = -far; dy <= far + .01; dy += .2) for (let dx = -1; dx <= 1; dx += .25) {
          const x = clamp(n.x + dx * w * .6, w / 2 + 8, W - w / 2 - 8), y = clamp(n.y + dy * h, h / 2 + 4, H - h / 2 - 4), cost = Math.hypot(x - n.x, y - n.y);
          if ((!best || cost < best.cost) && !put.some((p) => Math.abs(p.x - x) < (p.w + w) / 2 && Math.abs(p.y - y) < h)) best = { x, y, w, cost };
        }
        if (best) put.push({ ...best, t: n.t, color: n.color });
      });
      put.forEach((p) => { g.strokeText(p.t, p.x, p.y); g.fillStyle = p.color; g.fillText(p.t, p.x, p.y); });
    };
    if (west) { label('눈썰매', SNOWY.hill.x, SNOWY.hill.z, '#2F6FB0'); label('얼음낚시', SNOWY.pond.x, SNOWY.pond.z, '#2F6FB0'); label('눈사람 마당', SNOWY.yard.x, SNOWY.yard.z - 2, '#2F6FB0'); label('모닥불', SNOWY.fire.x, SNOWY.fire.z, '#B33429'); } else label(isOpen('winter') ? '겨울 섬' : siteOf('winter') ? '다리 공사 중' : '눈 덮인 섬', -42, 7.6, '#2F6FB0', 2);
    label('과수원', -26, 6, '#5B4636', 3); label('치즈네 숲', -13, -20, '#5B4636', 3); label('연못', POND.x, POND.z, '#5B4636', 2); label('상점', PLACE.shop.x, PLACE.shop.z, '#B33429'); if (bridgeBuilt()) label('풍차', PLACE.mill.x, PLACE.mill.z, '#B33429'); label('사무소', PLACE.office.x, PLACE.office.z, '#B33429'); label('광장', 0, 4, '#5B4636', 2); label('거북이', -26, 20, '#2F6FB0'); houses().forEach((h) => label(h.o === me.id ? '우리 집' : h.n, h.x, h.z + 3, h.o === me.id ? '#B33429' : '#5B4636', 0)); sites.forEach((s) => label(TOWN[s.data.f].name, s.x, s.z + 3.4, '#2F6FB0')); label(bridgeBuilt() ? '다리' : '공사 중', PLACE.bridge.x, 3, '#5B4636', 2); bridges().forEach((t) => label(spanDone(t) ? BRIDGES[t.data.f].name : '공사 중', t.x, t.z, '#2F6FB0', 2)); label('꽃들판', 29, -2, '#5B4636', 3); { const d = artDay(clockNow()); label(d.open ? '그림 장수' : d.left === 3 ? '순무 장수' : '장터', MARKET.x, MARKET.z, '#8E4F9E'); } label('바닷가', -20, 21.6, '#5B4636', 4); label('비행기', 5.6, 28); write();
    friends().filter((p) => !p.room).forEach((p) => { g.beginPath(); g.arc(X(p.x), Z(p.z), 12, 0, 7); g.fillStyle = '#3D8FD6'; g.strokeStyle = '#FFFDF6'; g.lineWidth = 6; g.stroke(); g.fill(); });
    const at = where(); g.beginPath(); g.arc(X(at.x), Z(at.z), 15, 0, 7); g.fillStyle = '#E8483C'; g.strokeStyle = '#FFFDF6'; g.lineWidth = 7; g.stroke(); g.fill();
    /* 한국 시간과 오늘 해가 뜨고 지는 때 */
    const sunline = () => { const s = sunNow(), now = clockNow(); return el('p', 'sunline', el('b', '', `지금 ${timeText(Math.floor(now / 6e4) * 6e4)}`), el('span', '', `해 뜨는 때 ${timeText(s.rise)}`), el('span', '', `해 지는 때 ${timeText(s.set)}`)); };
    /* 오늘과 내일의 날씨 */
    const sky = el('div', 'skies', forecast().map((day, i) => el('div', 'skyday', el('b', '', ['오늘', '내일'][i]), day.map((q) => el('div', q.now ? 'now' : '', icon(`sky-${q.sky === 'sunny' && q.name === '저녁' || q.sky === 'sunny' && q.name === '새벽' ? 'moon' : q.sky}`, 40), el('span', '', q.name), el('i', '', SKY[q.sky].name))))));
    show(...head('섬 지도', '빨간 점이 나, 파란 점이 친구예요.'), c, el('span', 'lbl top', `${SEASON_NAME[NOW]} 날씨`), sky, sunline(), el('p', 'hint', '주말마다 대회가 열려요! 무엇을 할지는 평일에 광장의 대회장에서 투표해요.'), el('div', 'row-wrap mapline', el('span', 'hint', '길이 막혔거나 갇혔나요?'), btn('사무소 앞으로 가기', 'plain', onRescue)));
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
    return el('div', 'shop-list', HALLS.map((f) => [f, TOWN[f]]).sort(([a], [b]) => orderOf(a) - orderOf(b)).map(([f, t]) => {
      const site = siteOf(f), open = isOpen(f), body = el('div', '', el('b', '', t.name, !open && t.later && !save.met[`plan:${f}`] ? el('small', 'first', '새 설계도') : null), el('p', '', t.note));
      if (!open && site) body.append(bar(site.data.paid, t.cost)); else if (!open && canFound(f)) body.append(price(t.cost)); else if (!open) body.append(el('p', 'hint', `섬 별점이 ${t.stars}개가 되면 지을 수 있어요.`));
      return el('div', `good${open ? ' has' : ''}`, icon(f, 60), body, open ? el('span', 'done-tag', '문 열었어요') : btn('설계도 보기', canFound(f) || site ? 'green' : 'plain', () => unfold(f)));
    }));
  }
  function blueprint(f, said) {
    const t = TOWN[f], site = siteOf(f), open = isOpen(f), can = canFound(f); if (!save.met[`plan:${f}`]) { save.met[`plan:${f}`] = 1; touch(); }
    show(...head(t.name, (!open && said) || (t.fixed ? (open ? '다 같이 놓은 다리예요. 섬 왼쪽 바닷가에서 건너가요!' : site ? `${site.n}님이 공사를 시작했어요. 다 같이 솔방울을 모아요!` : '놓을 자리는 정해져 있어요. 바로 공사를 시작할까요?') : open ? '다 같이 지은 건물이에요. 지금 바로 들어갈 수 있어요!' : site ? `${site.n}님이 자리를 정했어요. 이제 다 같이 솔방울을 모아요!` : can ? '아직 자리를 정하지 않았어요. 어디에 지을까요?' : `섬 별점이 ${t.stars}개가 되면 지을 수 있어요.`)),
      el('div', 'plan', el('figure', '', photo(`plan:${f}`, 220)), el('div', '', el('b', '', t.fixed ? '건너가면' : '문을 열면'), el('ul', '', t.does.map((q) => el('li', '', q))), open ? null : el('p', 'cost', price(t.cost), '개를 모으면 완성!'))),
      open ? null : site ? el('div', 'plan-do', bar(site.data.paid, t.cost), purse(), giveBtns(t.cost - site.data.paid, (n) => onGive(site, n), t.steps)) : can && t.fixed ? el('div', 'plan-do', btn('공사 시작하기', 'green', async () => { if (working) return; working = true; letter.classList.add('waiting'); const r = await foundFixed(f); working = false; letter.classList.remove('waiting'); if (r === 'ok') { audio.fanfare(); onFound(f); } else audio.nibble(); if (page === 'town') town(r === 'ok' ? '공사를 시작했어요! 섬 왼쪽 바닷가에 팻말이 섰어요.' : r); }), el('p', 'hint', '섬 왼쪽 바닷가에 놓여요. 공사를 시작하는 데는 솔방울이 들지 않아요.')) : can ? el('div', 'plan-do', btn('지을 자리 고르러 가기', 'green', () => { close(); onSite(f); }), el('p', 'hint', '자리만 정하는 데는 솔방울이 들지 않아요. 자리를 정한 친구는 꾸미기에서 다시 옮길 수 있어요.')) : null,
      el('div', 'foot', btn('다른 설계도 보기', 'plain', () => unfold(null))));
  }
  function crossings() {
    return el('div', '', el('div', 'shop-list', el('div', `good${bridgeBuilt() ? ' has' : ''}`, icon('path1', 60), (() => { const b = el('div', '', el('b', '', '동쪽 다리'), el('p', '', '체리와 코스모스가 피는 꽃들판으로 건너가요.')); if (!bridgeBuilt()) b.append(bar(world.bridge, BRIDGE_COST), giveBtns(BRIDGE_COST - world.bridge, (n) => onGive(null, n))); return b; })(), bridgeBuilt() ? el('span', 'done-tag', '놓였어요') : null), westCard()), spans());
  }
  /* 겨울 섬 다리 */
  function westCard() {
    const t = TOWN.winter, site = siteOf('winter'), open = isOpen('winter'), b = el('div', '', el('b', '', t.name, !open && !save.met['plan:winter'] ? el('small', 'first', '새 설계도') : null), el('p', '', t.note)); if (!open) b.append(site ? bar(site.data.paid, t.cost) : price(t.cost));
    return el('div', `good${open ? ' has' : ''}`, icon('winter', 60), b, open ? el('span', 'done-tag', '놓였어요') : btn('설계도 보기', 'green', () => unfold('winter')));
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
      const done = save.errand.done.includes(id), have = countOf(id), ok = have >= n, b = btn(done ? '들어줬어요' : '건네기', ok && !done ? 'green' : 'plain', () => { if (save.errand.done.includes(id) || !spend(id, n)) return; save.errand.done.push(id); tally('errand'); onCoins(pay); audio.fanfare(); errand(`${josa(nameOf(who), '이', '가')} 고맙대요! ${ISLAND.coin} ${won(pay)}개를 받았어요.`); }); b.disabled = done || !ok;
      return el('div', `good${done ? ' has' : ''}`, icon(id, 60), el('div', '', el('b', '', `${nameOf(who)}의 부탁`), el('div', 'needs', el('span', ok || done ? 'ok' : '', `${ITEMS[id].name} ${done ? n : Math.min(have, n)}/${n}`)), price(pay)), b);
    })), el('p', 'hint', `보통 가게에 파는 것보다 ${ISLAND.coin}을 더 많이 줘요.`));
  }

  /* ---------- 기증하기 ---------- */
  function donate(f, said) {
    const t = TOWN[f], all = takenBy(f), done = all.filter((id) => world.museum[id]).length, can = all.filter((id) => !world.museum[id] && countOf(id) && givable(save.met, ITEMS[id], id)), old = all.filter((id) => world.museum[id] && countOf(id));
    show(...head(`${t.name}에 기증하기`, said || `${all.length}가지 중 ${done}가지가 모였어요. 하나 기증하면 ${ISLAND.coin} ${DONATE_REWARD}개를 드려요.`), shareNote(), f === 'museum' ? bonesReady() : null, can.length ? givingList(can, (m) => { if (page === 'donate') donate(f, m); }) : el('p', 'hint', old.length ? '가방에 있는 건 벌써 모두 전시되어 있어요. 새로운 걸 찾아 와 주세요!' : f === 'museum' ? '기증할 것이 없어요. 반짝이는 땅과 옛 터를 파고, 낡은 궤짝과 모종 주머니를 열어 보세요!' : '기증할 물고기가 없어요. 낚시하고 다시 와 주세요!'));
  }

  /* 하나 기증하기. 'ok' 됨 · 'taken' 먼저 온 친구가 있음 */
  async function offer(id) {
    if (working || !spend(id)) return 'no'; working = true; letter.classList.add('waiting'); const r = await sendDonation(id); working = false; letter.classList.remove('waiting');
    if (r === 'ok') { onCoins(DONATE_REWARD); onGoal('donate'); if (ITEMS[id].kind === 'food') onGoal('kitchen'); } else addItem(id); return r;
  }
  function givingList(can, again) {
    const each = can.map((id) => el('div', 'good', icon(id, 56), el('div', '', el('b', '', ITEMS[id].name), el('p', '', ITEMS[id].note)), btn('기증하기', 'green', async () => { const r = await offer(id); if (r === 'no') return; if (r === 'ok') audio.fanfare(); else audio.nibble(); again(r === 'ok' ? `${josa(ITEMS[id].name, '을', '를')} 기증했어요! ${FISH_HALL[ITEMS[id].kind] ? `수족관 ${FISH_HALL[ITEMS[id].kind]}에서 헤엄치고, ` : ''}이름표에 내 이름이 적혀요.` : r === 'taken' ? '방금 다른 친구가 먼저 기증했어요.' : FAIL.offline); })));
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
    const v = WINGS[w], all = wingItems(w), here = all.filter((id) => world.museum[id]).length, can = all.filter((id) => !world.museum[id] && countOf(id) && givable(save.met, ITEMS[id], id));
    const card = (id) => { const m = world.museum[id], it = ITEMS[id], d = DINOS[id], c = el(d && !m || m && it.art ? 'button' : 'div', `page${m ? '' : ' unknown'}`, icon(id, 58), el('b', '', d ? d.short : m ? it.art ? PAINTINGS[it.art].name : it.name : '???'), el('span', '', m ? `${m.n}님` : d ? `뼈 ${boneCount(id)} / ${d.parts.length}` : it.era || '빈자리')); if (d && !m) { c.type = 'button'; c.addEventListener('click', () => { audio.paper(); dino(id); bodyEl.scrollTop = 0; }); } if (m && it.art) { c.type = 'button'; c.addEventListener('click', () => { audio.paper(); page = 'art'; pages.art({ look: id, from: 'museum' }); bodyEl.scrollTop = 0; }); } return c; };
    show(...head(v.name, said || `${all.length}가지 중 ${here}가지가 모였어요. ${v.note}`), shareNote(), w === 'fossil' ? bonesReady() : null, can.length ? givingList(can, (m) => { if (page === 'wing') wing(w, m); }) : null, (w === 'art' ? WINGS_OF.map((g) => [g, all.filter((id) => PAINTINGS[ITEMS[id].art].wing === g)]) : v.kinds.map((k) => [KINDS[k], all.filter((id) => ITEMS[id].kind === k)])).filter(([, l]) => l.length).map(([k, l]) => el('section', 'book', el('h3', '', k), el('div', 'book-grid', l.map(card)))), el('p', 'hint', v.hint));
  }

  /* 수조 앞에서 보는 이름표: 누가 데려온 물고기인지 */
  function tank(kind) {
    const all = Object.keys(ITEMS).filter((id) => ITEMS[id].kind === kind), here = all.filter((id) => world.museum[id]);
    show(...head(`${WATERS[kind]} 수조`, here.length ? `${all.length}가지 중 ${here.length}가지가 살고 있어요.` : '물만 찰랑찰랑. 아직 아무도 없어요.'), el('section', 'book', el('div', 'book-grid', all.map((id) => { const m = world.museum[id]; return el('div', `page${m ? '' : ' unknown'}`, icon(id, 58), el('b', '', m ? ITEMS[id].name : '???'), el('span', '', m ? `${m.n}님` : '빈자리')); }))), el('p', 'hint', '낚은 물고기를 안내대의 바루에게 기증하면 여기서 헤엄쳐요.'), el('div', 'foot', btn('수조 꾸미기', 'green', () => { audio.paper(); page = 'trims'; pages.trims({ tank: kind }); bodyEl.scrollTop = 0; })));
  }

  /* ---------- 우체통: 받은 편지 · 공지사항(섬 주민이 보낸 것) · 보낸 편지 · 편지 쓰기 ---------- */
  const note = { view: 'in', to: null, body: '', color: 0, gift: null, pick: false, give: null, say: '', shelf: 'all', bare: false }; let sending = false;
  const day = (t) => (Date.now() - t < 864e5 ? ago(t) : new Date(t).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }));
  const face = (w, size = 40) => Object.assign(new Image(size, size), { src: CAST[w].src, alt: '', className: 'face' });
  /* 선물 포장: 보낼 때는 늘 포장이 되어 있고, 포장지와 리본만 바꾸면 돼요. 고른 것은 다음에도 그대로 (met.wrap에 번호 + 2). 포장 빼기(note.bare)는 그 선물 하나에만 */
  const opened = new Set(), wrapNow = () => (note.bare ? -1 : Math.max(2, save.met.wrap || 2) - 2);
  function wrapRow(again) {
    const w = wrapNow(), off = w < 0, p = off ? 0 : Math.floor(w / RIBBONS.length), r = off ? 0 : w % RIBBONS.length, set = (n) => { note.bare = false; save.met.wrap = n + 2; touch(); audio.paper(); again(); };
    const dabs = (name, list, on, go) => el('div', 'paint', el('span', 'lbl', name), list.map(([t, c], i) => { const b = el('button', `dab${!off && i === on ? ' on' : ''}`); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', `${name} ${t}`); b.title = t; b.setAttribute('aria-pressed', String(!off && i === on)); b.addEventListener('click', () => set(go(i))); return b; }));
    const plain = btn(off ? '포장하기' : '포장 빼기', 'plain', () => { note.bare = !off; audio.paper(); again(); });
    return el('div', 'wrap-row', el('div', `wrap-now${off ? ' off' : ''}`, icon(`wrap-${off ? 0 : w}`, 84), plain), el('div', '', dabs('포장지', PAPERS, p, (i) => wrapNo(i, r)), dabs('리본', RIBBONS, r, (i) => wrapNo(p, i)), el('p', 'hint', off ? '포장하지 않고 보내요. 무엇인지 바로 보여요.' : '친구가 풀어 볼 때까지 무엇인지 비밀이에요.')));
  }
  function mailTabs() { return el('div', 'tabs mail-tabs', [['in', '받은 편지', unreadOf(false)], ['news', '공지사항', unreadOf(true)], ['out', '보낸 편지'], ['write', '편지 쓰기'], ['gift', '선물하기']].map(([k, t, n]) => { const b = el('button', `tab${note.view === k ? ' on' : ''}`, t, n ? el('i', 'badge', String(n)) : null); b.type = 'button'; b.setAttribute('aria-pressed', String(note.view === k)); b.addEventListener('click', () => { audio.paper(); note.view = k; mailBox(); bodyEl.scrollTop = 0; }); return b; })); }
  /* arg.to: 그 캐릭터에게 바로 쓰기 · arg.gift: 그 물건 선물하기 (true면 물건부터 골라요) */
  function mailBox(arg, said) {
    if (arg) { note.bare = false; note.view = arg.gift ? 'gift' : arg.to ? 'write' : !unreadOf(false) && unreadOf(true) ? 'news' : 'in'; if (arg.to) note.to = arg.to; if (arg.gift) note.give = arg.gift === true ? null : arg.gift; checkMail(); }
    if (note.view === 'gift') { giftPage(said); return; }
    if (note.view === 'write') { writeLetter(said); return; } if (typeof note.view === 'object') note.view = 'in';
    const out = note.view === 'out', news = note.view === 'news', list = out ? outbox() : inbox().filter((m) => !!m.pal === news), wait = !post.ready && !post.off;
    show(...head('우체통', said || (post.off && !post.ready ? '지금은 연결이 안 돼요. 잠시 뒤에 다시 열어 주세요.' : wait ? '편지를 가져오는 중이에요...' : out ? '내가 보낸 편지예요.' : news ? '섬 주민들이 알려 주는 소식이에요.' : list.length ? '편지를 누르면 펼쳐서 읽어요.' : '아직 친구에게서 온 편지가 없어요.')), mailTabs(),
      list.length ? el('div', 'shop-list', list.map((m) => {
        const b = el('button', `good mail${!out && !m.read ? ' new' : ''}`, m.pal ? faceOf(m.from, 52) : icon(out || m.read ? 'letteropen' : 'letter', 52), el('div', '', el('b', '', out ? `${nameOfWho(m.to)}에게` : `${m.n}에게서`), el('p', 'line', m.b)), el('span', 'when', day(m.at), m.g && (out || !m.took) ? icon('gift', 26) : null)); b.type = 'button';
        b.addEventListener('click', () => { audio.paper(); if (!out) readLetter(m); openLetter(m, out); }); return b;
      })) : wait || post.off || news ? null : el('div', 'foot', btn('친구에게 편지 쓰기', 'green', () => { audio.paper(); note.view = 'write'; mailBox(); })));
  }
  const manyOf = (id, n) => `${ITEMS[id].name}${n > 1 ? ` ${n}개` : ''}`, spare = (id) => countOf(id) - (save.wear[ITEMS[id].slot] === id ? 1 : 0);
  const matesRow = (again) => { const mates = WHO.filter((w) => w !== save.who); if (!mates.includes(note.to)) note.to = null; return el('div', 'row-wrap to', el('span', 'lbl', '받는 친구'), mates.map((w) => { const b = el('button', `pill${note.to === w ? ' on' : ''}`, face(w, 38), nameOfWho(w)); b.type = 'button'; b.setAttribute('aria-pressed', String(note.to === w)); b.addEventListener('click', () => { note.to = w; audio.pop(); again(); }); return b; })); };
  const mailWhy = (r, name) => (r === 'gift' ? '그 선물이 가방에 모자라요. 다시 골라 주세요.' : r === 'many' ? `${name}님이 아직 안 꺼낸 선물이 많아요. 꺼낸 다음에 또 보내 주세요.` : FAIL.offline);
  /* 선물하기: 물건과 개수, 친구만 고르면 짧은 편지와 함께 우체통으로 가요 */
  function giftPage(said) {
    const again = (text) => { const y = bodyEl.scrollTop; giftPage(text); bodyEl.scrollTop = y; }, id = note.give; if (id && !canGive(id, countOf(id))) { note.give = null; giftPage(said); return; }
    if (!id) { show(...head('선물하기', said || '무엇을 선물할까요? 물건을 골라 주세요.'), mailTabs(), ...chooser(note.shelf, (k) => { note.shelf = k; giftPage(); }, (i) => { note.give = i; note.bare = false; counts[`gift:${i}`] = 1; giftPage(); bodyEl.scrollTop = 0; })); return; }
    const key = `gift:${id}`, top = Math.min(MANY, spare(id)), t = el('input'); t.type = 'text'; t.maxLength = 40; t.placeholder = meaningOf(id) ? `안 쓰면 꽃말을 적어 보내요` : '한마디 (안 써도 돼요)'; t.value = note.say; t.setAttribute('aria-label', '한마디'); t.addEventListener('input', () => { note.say = t.value; });
    const send = btn('선물하기', 'green', async () => {
      if (sending) return; if (!note.to) { audio.nibble(); again('받는 친구를 골라 주세요!'); return; }
      const n = Math.min(many(key), spare(id)), name = nameOfWho(note.to); sending = true; letter.classList.add('waiting'); const r = await sendLetter(note.to, paragraph(note.say) || (meaningOf(id) ? `꽃을 보내요. 꽃말은 "${meaningOf(id)}"예요.` : '선물이에요! 마음에 들었으면 좋겠어요.'), 1, id, n, wrapNow()); sending = false; letter.classList.remove('waiting');
      const text = r === 'ok' ? `${name}님에게 ${josa(manyOf(id, n), '을', '를')} 선물했어요!` : mailWhy(r, name); if (r === 'ok') { note.say = ''; note.give = null; note.bare = false; counts[key] = 1; audio.fanfare(); } else audio.nibble(); if (page === 'mail' && note.view === 'gift') { giftPage(text); bodyEl.scrollTop = 0; } else tip(text);
    });
    show(...head('선물하기', said || '친구가 지금 섬에 없어도 우체통에 도착해요.'), mailTabs(), el('div', 'good gift-pick', icon(id, 64), el('div', '', el('b', '', ITEMS[id].name), el('p', '', `${won(spare(id))}개 가지고 있어요`)), btn('다른 물건', 'plain', () => { note.give = null; audio.paper(); giftPage(); })), matesRow(again), wrapRow(again), el('div', 'rename gift-say', t), el('div', 'gift-send', amount(key, top, send, (n) => { send.textContent = n > 1 ? `${n}개 선물하기` : '선물하기'; })), el('p', 'hint', `한 번에 ${MANY}개까지 보낼 수 있어요. 보낸 선물은 되돌릴 수 없어요.`));
  }
  let booing = false;
  function openLetter(m, out, said) {
    note.view = m; const w = out ? m.to : m.from, paper = el('article', 'post sheet', el('header', '', m.pal ? faceOf(w, 40) : face(w, 40), el('b', '', out ? `${nameOfWho(w)}에게` : `${nameOfWho(save.who)}에게`)), el('p', '', m.b), el('p', 'from', `${day(m.at)}, ${m.n}`)); paper.style.background = NOTE_COLORS[m.c];
    const back = () => { audio.paper(); note.view = out ? 'out' : m.pal ? 'news' : 'in'; mailBox(); };
    const take = async () => { if (ITEMS[m.g].boo && !m.pal && !out) { const at = m.id; if (booing) return; booing = true; await surprise(m.g, m.n, audio); booing = false; if (page !== 'mail' || note.view.id !== at) return; } const r = takeGift(m); if (r === 'ok' && ITEMS[m.g].boo && !m.pal) onBoo(m, w); if (r === 'ok') { audio.fanfare(); onGot(m.g, m.k); openLetter({ ...m, took: true }, false, `${josa(manyOf(m.g, m.k), '을', '를')} 받았어요!${ITEMS[m.g].keep || ITEMS[m.g].vase ? ' 이제 집에 놓아 보세요.' : ''}`); } else { audio.nibble(); openLetter(m, false, m.k > 1 ? `가방에 ${m.k}개를 넣을 자리가 모자라요. 자리를 비우고 다시 와 주세요.` : '가방이 꽉 찼어요. 자리를 비우고 다시 와 주세요.'); } };
    /* 친구가 포장해서 보낸 선물: 톡톡톡 세 번 두드리면 풀려요 */
    const shut = m.g && !out && !m.pal && !m.took && m.w >= 0 && !opened.has(m.id); let taps = 0;
    const box = shut && (() => { const say = el('b', '', '톡톡 두드려서 풀어 보세요!'), b = el('button', 'unwrap', icon(`wrap-${m.w}`, 128), say, el('span', '', `${m.n}님이 포장한 선물`)); b.type = 'button'; b.addEventListener('click', () => { taps++; if (taps > 2) { opened.add(m.id); take(); return; } audio.paper(); say.textContent = ['부스럭... 한 번 더!', '리본이 풀렸어요! 마지막으로 톡!'][taps - 1]; b.classList.remove('shake1', 'shake2'); b.classList.add(`shake${taps}`); }); return b; })();
    const present = shut ? box : m.g && el('div', `good${m.took && opened.has(m.id) ? ' popped' : ''}`, icon(m.g, 56), el('div', '', el('b', '', manyOf(m.g, m.k)), el('p', '', out ? (m.w >= 0 ? '포장해서 보낸 선물' : '편지와 함께 보낸 선물') : m.took ? '선물을 받았어요!' : '편지에 선물이 들어 있어요!')), !out && !m.took ? btn('선물 받기', 'green', take) : !out && (ITEMS[m.g].keep || ITEMS[m.g].vase) && countOf(m.g) ? btn('집에 놓기', 'green', () => { close(); onBuild(m.g); }) : null);
    show(...head(out ? '보낸 편지' : `${m.n}에게서 온 편지`, said), paper, present, el('div', 'foot', btn('목록으로', 'plain', back), !out && (!m.g || m.took) ? btn('버리기', 'plain', () => { throwAway(m); back(); }) : null, !out && !m.pal ? btn('답장하기', 'green', () => { audio.paper(); note.to = w; note.view = 'write'; mailBox(); }) : null));
    letter.focus({ preventScroll: true }); bodyEl.scrollTop = 0;
  }
  function writeLetter(said) {
    if (note.gift && !canGive(note.gift, countOf(note.gift))) note.gift = null;
    const t = el('textarea'); t.maxLength = TEXT.letter; t.rows = 5; t.placeholder = '하고 싶은 말을 적어 보세요'; t.value = note.body; t.style.background = NOTE_COLORS[note.color]; t.setAttribute('aria-label', '편지 내용'); const count = el('span', 'count', `${[...note.body].length} / ${TEXT.letter}`); t.addEventListener('input', () => { note.body = t.value; count.textContent = `${[...t.value].length} / ${TEXT.letter}`; });
    const again = (text) => { const y = bodyEl.scrollTop; writeLetter(text); bodyEl.scrollTop = y; };
    const to = matesRow(again);
    const dabs = el('div', 'paint to', el('span', 'lbl', '편지지'), NOTE_COLORS.map((c, i) => { const b = el('button', `dab${i === note.color ? ' on' : ''}`); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', `편지지 색 ${i + 1}`); b.setAttribute('aria-pressed', String(i === note.color)); b.addEventListener('click', () => { note.color = i; audio.pop(); again(); }); return b; }));
    const things = [...new Map([...save.bag.map((b) => [b.id, countOf(b.id)]), ...Object.entries(save.stash)]).entries()].filter(([id, n]) => canGive(id, n));
    const present = el('div', 'row-wrap to', el('span', 'lbl', '선물'), note.gift ? [el('span', 'pill on', icon(note.gift, 38), ITEMS[note.gift].name), btn('빼기', 'plain', () => { note.gift = null; audio.paper(); again(); })] : btn(note.pick ? '닫기' : '선물 넣기', 'plain', () => { note.pick = !note.pick; audio.paper(); again(); }));
    const shelf = note.pick && !note.gift ? (things.length ? el('div', 'row-wrap gifts', things.map(([id, n]) => { const b = el('button', 'pill', icon(id, 38), `${ITEMS[id].name} ×${n}`); b.type = 'button'; b.addEventListener('click', () => { note.gift = id; note.pick = false; note.bare = false; audio.pop(); again(); }); return b; })) : el('p', 'hint', '넣을 만한 것이 없어요.')) : null;
    const send = btn('편지 보내기', 'green', async () => {
      if (sending) return; if (!note.to) { audio.nibble(); again('받는 친구를 골라 주세요!'); return; } if (!paragraph(note.body)) { audio.nibble(); again('한 글자라도 적어 주세요!'); return; }
      sending = true; letter.classList.add('waiting'); const name = nameOfWho(note.to), r = await sendLetter(note.to, note.body, note.color, note.gift, 1, wrapNow()); sending = false; letter.classList.remove('waiting');
      if (r === 'ok') { Object.assign(note, { body: '', gift: null, pick: false, bare: false }); audio.fanfare(); if (page === 'mail') { note.view = 'out'; mailBox(null, `${name}에게 편지를 보냈어요!`); bodyEl.scrollTop = 0; } else tip(`${name}에게 편지를 보냈어요!`); }
      else { audio.nibble(); if (r === 'gift') note.gift = null; const why = mailWhy(r, name); if (page === 'mail') again(why); else tip(why); }
    });
    show(...head('편지 쓰기', said || '친구가 지금 섬에 없어도 우체통에 도착해요.'), mailTabs(), to, el('div', 'write', t, count), dabs, present, note.gift ? wrapRow(again) : null, shelf, el('div', 'foot', send));
  }

  /* ---------- 캐릭터 기록 ---------- */
  function record() {
    const name = CAST[save.who].name, note = el('p', 'hint'), say = () => { note.textContent = cloud.state === 'on' ? `${cloud.at ? `${ago(cloud.at)} 저장했어요. ` : ''}다른 폰이나 브라우저에서도 ${josa(name, '을', '를')} 고르면 여기서부터 이어져요.` : '지금은 이 기기에만 저장하고 있어요. 인터넷이 연결되면 저절로 올려요.'; };
    say(); push().then(say);
    return el('div', 'cloud', el('span', 'lbl', `${name}의 섬 기록`), note, el('div', 'btns', btn('다른 캐릭터로 바꾸기', 'plain', (e) => { e.currentTarget.disabled = true; note.textContent = '저장하고 있어요...'; switchCharacter(); })));
  }

  const pages = { mail: mailBox, bag, sell, box, buy: (a) => shop.draw(a), book, map, craft, home, board, people, gift, town, errand, donate, tank, dino, wing, lesson: study.lesson, timeline: study.timeline, exam: study.exam };
  /* 열려 있는 창의 내용이 서버에서 바뀌면 다시 그려요 (글을 쓰는 중이면 그대로 둬요) */
  function refresh() { shop.sync(); if ((page === 'mail' && ['in', 'news', 'out'].includes(note.view)) || (page === 'board' && !draft) || (['home', 'town'].includes(page) && !working)) { const y = bodyEl.scrollTop; pages[page](); bodyEl.scrollTop = y; } }
  return { offer, wait, fromWhere, canGive, craftTabs, get open() { return !modal.hidden; }, is: (name) => page === name && !modal.hidden, close, refresh, fill: show, add(name, fn) { pages[name] = fn; }, redraw(name, arg) { if (page === name) { const y = bodyEl.scrollTop; pages[name](arg); bodyEl.scrollTop = y; } }, show: (name, arg) => open(() => pages[name](arg), name) };
}
