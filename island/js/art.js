/* 수요일의 그림 장수 족자비와 미술관: 돋보기로 그림을 살펴보고, 진짜라고 생각하는 그림을 사서 느루에게 감정을 받아요.
   무엇을 파는지는 한국 날짜로 정해져서 모두에게 같아요 (서버가 필요 없어요). 산 그림은 기기마다 met에 따로 적어요 */
import { VILLAGERS } from '../../js/config.js';
import { ITEMS, ISLAND } from './data.js';
import { icon } from './icons.js';
import { save, touch, addItem, countOf } from './save.js';
import { world } from './net.js';
import { clockNow } from './weather.js';
import { Sticker } from '../../js/actors.js';
import { PICS } from './artworks.js';
import { PAINTINGS, ART, ART_ITEMS, real, known, rename, artDay, stockOf } from './paintings.js';
import { paintInto, artFonts } from './artpic.js';
import { AT, buildArtStall, weaselArt } from './artstall.js';
import { el, btn, head, won, josa } from './panels.js';

const any = (l) => l[Math.floor(Math.random() * l.length)], HAVE = () => Object.keys(ART_ITEMS).filter((id) => countOf(id) > 0);

/* ---------- 돋보기: 그림을 문지르거나 화살표로 움직이면 둥근 유리 안이 크게 보여요 ---------- */
const ZOOM = 2.3;
function loupe(id) {
  const p = PICS[ART_ITEMS[id].art], name = PAINTINGS[ART_ITEMS[id].art].name, c = el('canvas'), lens = el('canvas', 'lens'), box = el('div', 'pic', c, lens), wrap = el('div', 'pic-wrap', box); let at = [.84, .86], big = null, R = 0;
  box.tabIndex = 0; box.setAttribute('role', 'img'); box.setAttribute('aria-label', `${name} 그림. 화살표를 누르면 돋보기가 움직여요`); box.style.aspectRatio = `${p.w} / ${p.h}`; box.style.setProperty('--q', String(p.w / p.h)); lens.setAttribute('aria-hidden', 'true');
  const draw = () => {
    if (!big || !box.isConnected) return; const w = box.clientWidth, h = box.clientHeight, d = Math.min(2, devicePixelRatio || 1); R = Math.round(Math.max(62, Math.min(92, w * .24))); const S = R * 2; if (lens.width !== S * d) { lens.width = lens.height = S * d; lens.style.width = lens.style.height = `${S}px`; }
    lens.style.left = `${at[0] * w - R}px`; lens.style.top = `${at[1] * h - R}px`; const g = lens.getContext('2d'), k = big.width / w / ZOOM; g.fillStyle = '#6B4A32'; g.fillRect(0, 0, S * d, S * d); g.imageSmoothingQuality = 'high'; g.drawImage(big, (at[0] * w - R / ZOOM) * (big.width / w), (at[1] * h - R / ZOOM) * (big.width / w), S * k, S * k, 0, 0, S * d, S * d);
  };
  const move = (x, y) => { at = [Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y))]; draw(); };
  /* 손가락으로 볼 때는 유리가 손가락 위쪽에 떠서 가리지 않아요 */
  const follow = (e) => { const q = box.getBoundingClientRect(), up = e.pointerType === 'touch' ? R * .8 : 0; move((e.clientX - q.left) / q.width, (e.clientY - up - q.top) / q.height); };
  box.addEventListener('pointerdown', (e) => { box.setPointerCapture(e.pointerId); follow(e); }); box.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.pressure > 0 || box.hasPointerCapture(e.pointerId)) follow(e); });
  box.addEventListener('keydown', (e) => { const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!s) return; e.preventDefault(); e.stopPropagation(); move(at[0] + s[0] * .04, at[1] + s[1] * .04 * p.w / p.h); });
  /* 창이 먼저 뜨고 나서 그려요. 유리 안에 쓸 큰 그림은 따로 한 장 */
  artFonts().then(() => setTimeout(() => { if (!box.isConnected) return; const w = box.clientWidth, d = Math.min(2, devicePixelRatio || 1); paintInto(c, id, w * d); setTimeout(() => { if (!box.isConnected) return; big = paintInto(document.createElement('canvas'), id, Math.min(w * d * ZOOM * .85, 1900)); draw(); box.classList.add('ready'); }, 30); }, 20));
  new ResizeObserver(draw).observe(box); return wrap;
}

/* ---------- 섬에서 ---------- */
export function createArt({ scene, land, panels, audio, bits, coins, tip, talk, scene_, pos, cast, onDonate }) {
  const now = () => artDay(clockNow() + (world.mode === 'shared' ? world.skew * 1000 : 0)), M = () => save.met, C = ISLAND.coin, stall = buildArtStall(scene, land); let weasel = null, seen = '', look = 0;
  const key = (w, i) => `pt:${w}:${i}`, got = (w) => [0, 1, 2, 3].filter((i) => M()[key(w, i)]).length, title = (id) => PAINTINGS[ART_ITEMS[id].art].name, pending = () => HAVE().filter((id) => !known(M(), id));

  /* ---------- 창 ---------- */
  const row = (id, i, t) => { const v = PAINTINGS[ART_ITEMS[id].art], mine = !!M()[key(t.week, i)], b = el('button', `art-card${mine ? ' mine' : ''}`, icon(id, 104), el('b', '', v.name), el('span', '', v.by), mine ? el('em', '', '샀어요') : world.museum[real(ART_ITEMS[id].art)] ? el('em', 'hung', '미술관에 있음') : null); b.type = 'button'; b.addEventListener('click', () => { audio.paper(); panels.show('art', { look: id, from: 'stall', i }); }); return b; };
  function stallPage(said) {
    const t = now(); if (!t.open) { panels.fill(...head('그림 장수 족자비', '그림 장수는 수요일에만 와요.'), el('p', 'hint', t.left === 1 ? '내일이 수요일이에요!' : `${t.left}일 뒤에 만나요.`)); return; } const n = got(t.week);
    panels.fill(...head('그림 장수 족자비', said || '오늘의 그림 네 점이에요. 그림을 눌러서 돋보기로 살펴보세요.'), el('div', 'art-grid', stockOf(t.week).map((id, i) => row(id, i, t))), el('p', 'hint', `이 가운데 진짜도 있고 가짜도 있어요. 한 점에 ${won(ART.cost)}${C}, 한 주에 ${ART.max}점까지 살 수 있어요. (이번 주 ${n} / ${ART.max})`), el('p', 'hint', '산 그림은 박물관의 느루가 감정해 줘요. 진짜는 미술관에 걸고, 가짜는 집에 걸 수 있어요.'));
  }
  function facts(v) { return el('dl', 'art-facts', el('dt', '', '화가'), el('dd', '', v.by), el('dt', '', '때'), el('dd', '', v.when), el('dt', '', '있는 곳'), el('dd', '', v.at)); }
  /* from: stall 그림 장수 · museum 미술관 · home 집에 건 그림 · bag 가방 */
  function lookPage({ look: id, from, i }, said) {
    const it = ART_ITEMS[id], v = PAINTINGS[it.art], t = now(), ok = known(M(), id) || from === 'museum', m = from === 'museum' && world.museum[id], shop = from === 'stall', mine = shop && !!M()[key(t.week, i)], full = shop && got(t.week) >= ART.max, poor = save.coins < ART.cost;
    const buy = shop ? btn(mine ? '샀어요' : `이 그림 사기 (${won(ART.cost)})`, mine || full || poor ? 'plain' : 'green', () => purchase(id, i)) : null; if (buy) buy.disabled = mine || full || poor;
    panels.fill(...head(from === 'stall' || ok ? v.name : ITEMS[id].name, said || (m ? `${m.n}님이 기증했어요.` : shop ? '그림을 문질러 보세요. 진짜와 다른 곳이 있을까요?' : ok && it.fake ? v.slip : '그림을 문지르면 크게 보여요.')), loupe(id),
      ok && !shop && !it.fake ? el('p', 'art-story', v.text) : null, ok && !shop ? null : el('section', 'art-true', el('b', '', '진짜 그림은 이래요'), el('ol', '', v.true.map((s) => el('li', '', s)))), shop ? null : facts(v),
      shop ? el('div', 'foot', btn('다른 그림 보기', 'plain', () => { audio.paper(); panels.show('art'); }), buy) : null, shop && !mine && (full || poor) ? el('p', 'hint', full ? `이번 주에 살 수 있는 ${ART.max}점을 다 샀어요.` : `${C}이 ${won(ART.cost - save.coins)}개 모자라요.`) : null, shop ? facts(v) : null);
  }
  function purchase(id, i) {
    const t = now(); if (!t.open || stockOf(t.week)[i] !== id) { panels.show('art'); return; } if (M()[key(t.week, i)] || got(t.week) >= ART.max || save.coins < ART.cost) return;
    M()[key(t.week, i)] = 1; addItem(id); touch(); coins(-ART.cost); audio.pick(); audio.coin(); lookPage({ look: id, from: 'stall', i }, `${josa(`「${title(id)}」`, '을', '를')} 샀어요! 박물관의 느루에게 가져가면 진짜인지 알려 줘요.`);
  }
  panels.add('art', (arg) => (arg && arg.look ? lookPage(arg) : stallPage()));

  /* ---------- 족자비 ---------- */
  const sunday = () => now().left === 3, when = (n) => (n === 1 ? '내일' : n === 2 ? '모레' : `${n}일 뒤`);
  const FIRST = ['어서 옵쇼! 온 세상을 떠도는 그림 장수, 족자비입죠. 족제비라서 족자비, 족자를 팔아서 족자비!', '수요일마다 이름난 그림을 네 점씩 펼쳐 놓습죠. 그런데 에헴... 아주 잘 베낀 가짜도 슬쩍 섞여 있습죠.', '돋보기를 빌려드릴 테니 찬찬히 살펴보십쇼. 가짜는 딱 한 군데가 진짜와 다릅죠. 그걸 찾아내는 게 그림 보는 맛 아니겠습니까!', '산 그림은 박물관 느루 관장님께 가져가십쇼. 그 어르신 눈은 못 속입죠.'];
  const CHAT = [['가짜인 줄 알고 파느냐굽쇼? 저도 헷갈려서 그럽죠. 네네, 정말입죠!'], ['가짜도 베낀 이가 밤새워 그린 그림입죠. 벽에 걸면 벽이 좋아합죠.'], ['느루 어르신은 너무하십죠. 제 그림을 보실 때마다 한숨을 세 번씩 쉬십죠.'], ['이 모자에 달린 솜이요? 비 오는 날 그림 위로 물이 떨어지면 얼른 닦으려굽쇼.'], ['그림은 멀리서 한 번, 가까이서 한 번, 돋보기로 또 한 번 보는 겁죠.'], ['제가 파는 그림을 다 모으려면 여덟 주는 걸립죠. 오늘 가짜였던 그림도 언젠가는 진짜로 들고 옵죠.']];
  async function sellerTalk() {
    weasel.hop(.6); await scene_({ x: (AT.seller.x + pos.x) / 2, z: (AT.seller.z + pos.z) / 2 }, async () => {
      const first = !M().weasel; if (first) { await talk.say('weasel', FIRST); M().weasel = 1; touch(); } const n = got(now().week);
      const a = await talk.say('weasel', [first ? '자, 어느 그림부터 보시겠습니까?' : n >= ART.max ? '이번 주에 두 점이나 사셨습죠! 나머지는 다른 분들 몫으로 남겨 두십쇼.' : '어서 옵쇼! 오늘도 좋은 그림만 골라 왔습죠. 아마도요.'], [['see', '그림 볼래요'], ['how', '다시 설명해 줘요'], ['chat', '얘기하자'], ['bye', '다음에']]);
      if (a === 'see') panels.show('art'); if (a === 'how') await talk.say('weasel', FIRST.slice(1)); if (a === 'chat') await talk.say('weasel', any(CHAT));
    });
  }
  const spots = [...AT.pics.map((p, i) => ({ x: p.x, z: p.z + .95, h: 2.35, r: .95, get label() { const t = now(); return t.open ? `「${title(stockOf(t.week)[i])}」 살펴보기` : ''; }, on: () => now().open, run: () => panels.show('art', { look: stockOf(now().week)[i], from: 'stall', i }) })), { x: AT.seller.x, z: AT.seller.z, h: 2.2, r: 1.75, label: '족자비에게 말 걸기', on: () => now().open, run: sellerTalk },
    { x: AT.sign.x, z: AT.sign.z + .3, h: 2.5, r: 1.5, label: '장터 팻말 읽기', on: () => !now().open && !sunday(), run() { const n = now().left, turnips = (n + 4) % 7 || 7; audio.paper(); tip(turnips < n ? `${when(turnips)}에는 순무 장수 두둑이, ${when(n)}에는 그림 장수 족자비가 와요` : `${when(n)}에는 그림 장수 족자비가, ${when(turnips)}에는 순무 장수 두둑이 와요`, 5200); } }];

  /* ---------- 느루의 감정 ---------- */
  const HMM = [['어디 보자... 돋보기 좀 대 보겠네.', '흐음... 흐으음...'], ['가만히 들고 있게나. 늙은 눈이라 오래 걸린다네.', '오호... 흐음...'], ['족자비가 또 왔다 갔구먼. 어디...', '흐음... 여기를 좀 보게나.']];
  async function appraise() {
    for (const id of pending()) {
      const it = ART_ITEMS[id], v = PAINTINGS[it.art], t = `「${v.name}」`; await talk.say('turtle', [`${josa(t, '이로군', '로군')}!`, ...any(HMM)]); M()[`ap:${id}`] = 1; rename(M()); touch();
      if (it.fake) { audio.nibble(); await talk.say('turtle', ['아쉽지만 이건 가짜일세. 감정서를 읽어 줌세.', `「${v.slip}」`, '그래도 정성껏 베꼈구먼. 집에 걸어 두면 아주 멋질 걸세.']); continue; }
      save.seen[id] = save.seen[id] || { n: 1, max: 0 }; touch(); audio.fanfare(); bits.burst([pos.x, 2.2, pos.z - .6], 40, ['#FFE27A', '#FFFDF6', '#F58FB0', '#8ACBF1'], { speed: 3 });
      if (world.museum[id]) { await talk.say('turtle', ['이건... 진짜일세! 눈이 아주 밝구먼!', `그런데 ${josa(t, '은', '는')} 벌써 미술관에 걸려 있다네. 이건 자네 집에 걸어 두게나.`]); continue; }
      const a = await talk.say('turtle', ['이건... 진짜일세! 눈이 아주 밝구먼! 그림 이야기를 읽어 줌세.', `「${v.text}」`, '미술관에 걸면 온 섬 친구들이 함께 볼 수 있다네. 어찌하겠나?'], [['give', '미술관에 기증할래요'], ['keep', '내가 가질래요']]); if (a === 'give') await give(id, true);
    }
  }
  async function give(id, talking) {
    const t = `「${title(id)}」`, r = await panels.offer(id); if (r === 'ok') { onDonate(); audio.fanfare(); const s = `${josa(t, '을', '를')} 미술관에 걸었어요! 이름표에 내 이름이 적혀요`; if (talking) await talk.say('turtle', ['고맙네! 가장 좋은 자리에 걸어 두겠네. 이름표에 자네 이름도 적었다네.']); else tip(s, 3800); return; }
    audio.nibble(); const s = r === 'taken' ? '방금 다른 친구가 먼저 기증했어요' : '지금은 연결이 안 돼요. 잠시 뒤에 다시 해 주세요'; if (talking) await talk.say('turtle', [`저런, ${s}.`]); else tip(s, 3800);
  }
  /* 미술관의 액자 앞 */
  function frame(id) {
    if (world.museum[id]) { audio.paper(); panels.show('art', { look: id, from: 'museum' }); return; } const v = PAINTINGS[ART_ITEMS[id].art];
    scene_({ x: pos.x, z: pos.z - .5 }, async () => {
      if (countOf(id) && known(M(), id)) { if (await talk.say('빈 액자', [`${josa(`「${v.name}」`, '을', '를')} 여기에 걸까요?`], [['yes', '걸어 주세요'], ['no', '아직요']]) === 'yes') await give(id); return; }
      await talk.say('빈 액자', [`${v.by}의 그림이 들어올 자리예요.`, pending().length ? '감정을 안 받은 그림을 가지고 있네요! 로비의 느루에게 보여 주세요.' : '수요일마다 오는 그림 장수에게서 진짜 그림을 찾아보세요.']);
    });
  }

  /* 지난주에 산 표시는 지워요 */
  function sweep() { const t = now(), old = Object.keys(M()).filter((k) => /^pt:-?\d+:\d$/.test(k) && Number(k.split(':')[1]) < t.week - 1); if (old.length) { old.forEach((k) => { delete M()[k]; }); touch(); } }
  const news = () => (now().open ? '오늘은 수요일! 상점 앞 큰길 아래 장터에 그림 장수 족자비가 왔어요' : '');
  return {
    spots, pending, appraise, frame, news, now, tell() { sweep(); const t = news(); if (t) tip(t, 5600); },
    arrive() { rename(M()); weasel = new Sticker('weasel', weaselArt()); cast.push(weasel); scene.add(weasel.root); weasel.root.position.set(AT.seller.x, 0, AT.seller.z); weasel.root.visible = now().open; },
    update(dt, clock, free) {
      if (weasel && weasel.root.visible) { const d = Math.hypot(pos.x - AT.seller.x, pos.z - AT.seller.z); weasel.lookX = d < 3.4 ? Math.max(-1, Math.min(1, (pos.x - AT.seller.x) / 2.4)) * .4 : 0; if (talk.open && document.getElementById('talkName').textContent === VILLAGERS.weasel.name && document.getElementById('talkNext').hidden) weasel.talking = .12; weasel.update(dt, 0, 0, clock); }
      if (clock < look) return; look = clock + 2; const t = now(), k = t.open ? `w${t.week}` : sunday() ? 's' : '-'; if (k === seen) return; const first = !seen; seen = k; stall.set(t.open ? stockOf(t.week) : null, sunday()); if (weasel) weasel.root.visible = t.open; if (!first && free && t.open) tip(news(), 5600);
    }
  };
}
