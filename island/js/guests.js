/* 주민 방 꾸며 주기: 섬 친구 열두 명의 부탁, 부탁대로 됐는지 세는 법, 부탁 창.
   꾸민 방은 내 공책(share.js)에 적혀서 친구들도 들어와 구경할 수 있어요. 방에 놓는 가구는 다람네 창고에서 모두 빌려 써요 */
import { ITEMS, RECIPES, HOME, RESIDENTS } from './data.js';
import { save, touch, addItem } from './save.js';
import { SEATS } from './plays.js';
import { icon } from './icons.js';
import { bookOf, mine, others, penName, jot, share } from './share.js';
import { el, btn, head, josa } from './panels.js';

const list = (t) => t.split(' '), seats = (...k) => Object.keys(SEATS).filter((id) => k.includes(SEATS[id].kind));
/* 꼬리표: 어떤 가구가 무엇으로 세어지는지 */
const TAG = {
  seat: ['앉을 자리', seats('sit', 'swing')], bed: ['누울 자리', seats('lie')], table: ['탁자', list('table roundtable lowtable desk kotatsu teatable crystaltable berrytable startable icetable sunfishtable beaverbench bugchess featherpen')],
  plant: ['식물', list('flowerpot bigplant cactus flowerarch windspinner seaweedpot giantsunflower snailplanter flowercart wallwreath flowercurtain partition mixpot mixwreath')],
  light: ['불빛', list('shelllamp campfire lamppost pumpkinlamp fireplace floorlamp mushlamp lavalamp starlights neonsign moonlamp stonelantern fireflyjar corallamp jellylamp meteorlamp anglerlamp mothlamp planetlamp starprojector icelamp')],
  cook: ['부엌 가구', list('sink stove fridge coffeebar coffeemaker catfishstove bbqgrill cafecounter snackcart')], food: ['먹을 것', list('fruitbasket birthdaycake snackcart cakecase barrel bbqgrill coffeebar coffeemaker beanshelf kotatsu picnic')],
  book: ['책과 공부', list('bookshelf dinoshelf desk featherpen globe')], old: ['옛 물건', list('fossilstand dinoprint fishprint coelaprint tuskgate stonefamily jadetoad harubang stonelantern agateclock crystaltower dinoshelf stonetower beetlestatue grandclock')],
  clock: ['시계', list('wallclock grandclock owlclock crabclock agateclock seahorseclock')], wet: ['물이 있는 것', list('fishbowl bathtub fountain well koipond guppyjar sink capytub')],
  sea: ['바다 느낌', list('fishbowl seaframe seawindow shelllamp shellframe corallamp seaweedpot jellylamp conchphone starfishgarland seahorseclock anglerlamp coelaprint oarfishshelf sharkplush octoplush nautiluschair guppyjar coralarch parasol whalebed lionfishmirror sunfishtable axolotlbed blobbag tangrug koipond fishprint tunastool pearlbox pufferbank crabclock clownsofa squidstand')],
  cool: ['시원한 것', list('snowman fridge icebed icethrone icetable icelamp iceswan flakewall icerug snowflyglobe dragonflyfan bathtub')], star: ['별과 하늘', list('telescope moonlamp starlights rugstar meteorlamp starbed moonswing startable planetlamp starprojector signframe galaxyrug globe')],
  music: ['음악', list('piano recordplayer conchphone cicadaradio pearlbox cricketband recordrack')], soft: ['포근한 것', list('bed sofa armchair beanbag bearplush cushion berrycushion rugbear octoplush sharkplush carrotplush kotatsu bunkbed hammock whalebed axolotlbed clownsofa chestnutsofa blobbag')],
  wood: ['나무로 만든 것', list('logstool table chair bookshelf bench cafestool cafecounter chestnutsofa barrel easel birdhouse drawer wardrobe desk signpost menuboard swing beanshelf')],
  fun: ['놀거리', list('arcade toybox slide swing trampoline teepee easel tv globe moonswing bugchess bearplush carrotplush trainset')],
  rug: ['깔개', Object.keys(ITEMS).filter((id) => ITEMS[id].kind === 'decor' && ITEMS[id].flat)], wall: ['벽 장식', Object.keys(ITEMS).filter((id) => ITEMS[id].kind === 'decor' && ITEMS[id].wall)]
};
Object.values(TAG).forEach((t) => { t[1] = t[1].filter((id) => ITEMS[id]); });
const P = (id) => HOME.paper.findIndex((p) => p.id === id), F = (id) => HOME.floor.findIndex((p) => p.id === id);

/* name 방 이름 · ask 부탁하는 말 · need [꼬리표, 개수] 또는 { text, ok(방) } · own 그 친구가 미리 가져다 둔 물건 · look 처음 벽지와 바닥 · thanks 다 됐을 때 · guest 구경 온 친구에게 */
const few = { text: '가구 8개 이상 놓기', n: 8, count: (r) => r.items.length };
const light = (i, text) => ({ text, n: 1, count: (r) => (r.light === i ? 1 : 0), tab: 'light' });
export const GUESTS = {
  bear: { name: '배부른 부엌', ask: ['나 사실 요리하는 거 좋아해! 먹는 건 더 좋아하고. 히히.', '친구들 불러서 꿀떡 파티를 할 수 있는 부엌을 갖고 싶어!'], need: [['cook', 3], ['food', 2], ['table', 1], ['seat', 2]], own: [['snackcart', -3.25, -2, 0]], look: [P('gingham'), F('check')], thanks: ['우와아! 여기서 먹으면 세 그릇은 먹겠다!', '첫 손님은 너야. 꿀 바른 도토리묵 해 줄게!'], guest: '어서 와! 배고프지? 뭐 좀 먹고 가!' },
  squirrel: { name: '작은 도서관', ask: ['콩콩! 서류만 보다 보면 그림책이 그리워져요.', '조용히 앉아서 책 읽는 방이 있으면 좋겠어요!'], need: [['book', 3], ['seat', 2], ['light', 2], ['rug', 1]], own: [['desk', 0, -2.25, 0]], look: [0, F('parquet')], thanks: ['세상에, 도장 찍을 일이 하나도 없는 방이에요!', '오늘은 여기서 그림책 열 권을 읽을래요. 콩!'], guest: '쉿, 도서관에서는 작은 목소리로 부탁드려요!' },
  turtle: { name: '세월의 방', ask: ['허허, 나도 이제 내 방을 좀 꾸며 볼까 하네.', '째깍째깍 시계 소리를 들으며 옛 물건을 바라보는 방이면 좋겠구먼.'], need: [['clock', 2], ['old', 2], ['wall', 3], ['seat', 1]], own: [['grandclock', 3.5, -2.25, 0]], look: [P('hanji'), F('ondol')], thanks: ['허허... 백 년은 산 것 같은 방이로구먼. 마음에 쏙 드네.', '여기 앉아 있으면 시간이 천천히 갈 것 같아.'], guest: '허허, 천천히 둘러보게나. 시간은 많다네.' },
  turtle2: { name: '바닷속 방', ask: ['수족관 문을 닫고 나면 물고기들이 보고 싶어!', '바닷속에 들어온 것 같은 방을 만들어 줘! 형보다 0.1초 먼저 갖고 싶어!'], need: [['sea', 5], ['wet', 1], { text: '바닷속 벽지나 물빛 바닥', n: 1, count: (r) => (r.paper === P('sea') || [F('pool'), F('sand')].includes(r.floor) ? 1 : 0), tab: 'paper' }, light(4, '물빛 조명 켜기')], own: [['fishbowl', -3.5, -2.5, 0]], look: [1, 2], thanks: ['뽀글뽀글! 숨 참을 뻔했어! 진짜 바다 같아!', '형한테 자랑하러 가야지. 0.1초 만에!'], guest: '어서 와! 숨은 쉬어도 돼. 진짜 바다 아니야!' },
  hedgehog: { name: '혼자만의 다락', ask: ['...혼자 쉬는 방이 있으면 좋겠어.', '...의자는 하나면 돼. 시끄러운 것도 빼 줘.'], need: [{ text: '의자는 딱 하나만', n: 1, count: (r) => (tally(r, 'seat') === 1 ? 1 : 0), tags: ['seat'] }, ['table', 1], ['plant', 2], ['light', 2], { text: '시끄러운 것 없이', n: 1, count: (r) => (r.items.some((q) => [...TAG.music[1], 'arcade', 'tv', 'trampoline', 'stagrack'].includes(q[0])) ? 0 : 1) }], own: [['logstool', 0, 0, 0]], look: [P('log'), 1], thanks: ['......', '...좋다. 아주 좋아. 고마워.'], guest: '...조용히 있다 가도 돼.' },
  owl: { name: '별을 보는 방', ask: ['부엉. 늙은이는 낮에 잠이 안 온다네.', '누워서 별을 보는 방이 있다면 낮잠도 잘 올 텐데 말이야.'], need: [['star', 4], ['bed', 1], light(5, '달밤 조명 켜기'), ['rug', 1]], own: [['telescope', 3.25, -2, 0]], look: [P('night'), 1], thanks: ['부엉... 밤하늘이 방 안에 들어왔구먼.', '이제 낮에도 별을 세며 잠들 수 있겠어. 하나, 둘... 쿨.'], guest: '부엉. 불은 켜지 말아 주게. 별이 부끄러워하거든.' },
  capybara: { name: '물가의 쉼터', ask: ['방이요오? 있으면 좋고, 없어도 괜찮아요오.', '그래도 있으면... 물이 있고, 풀이 있고, 누울 데가 있으면 좋겠어요오.'], need: [['wet', 2], ['plant', 3], ['bed', 1], { text: '잔디나 물빛 바닥', n: 1, count: (r) => ([F('grass'), F('pool')].includes(r.floor) ? 1 : 0), tab: 'floor' }], own: [['well', 3.25, -1.75, 0]], look: [3, 3], thanks: ['아아... 좋네요오...', '오늘은 아무것도 안 할래요오. 내일도요오.'], guest: '들어와서 좀 누워요오. 급한 일 없잖아요오.' },
  beaver: { name: '목수의 집', ask: ['뚝딱! 남의 집만 짓다 보니 정작 내 방이 엉망이야!', '나무 냄새가 솔솔 나는 방으로 부탁해! 일할 탁자도 있어야 해!'], need: [['wood', 6], ['table', 2], ['light', 1], { text: '통나무 벽지 바르기', n: 1, count: (r) => (r.paper === P('log') ? 1 : 0), tab: 'paper' }], own: [['table', -3, -2, 0]], look: [0, 0], thanks: ['킁킁... 이 냄새! 소나무, 참나무, 합격!', '목수가 봐도 잘 지었어. 조수로 쓰고 싶은걸? 뚝딱!'], guest: '뚝딱! 못은 내가 박을 테니 구경만 해!' },
  bunny: { name: '깡충 놀이방', ask: ['깡충! 비 오는 날에는 밖에서 못 뛰잖아.', '방 안에서 실컷 놀 수 있는 놀이방이 갖고 싶어! 당근도 있으면 좋고!'], need: [['fun', 3], ['rug', 2], ['plant', 2], ['soft', 1]], own: [['toybox', -3.5, -2.5, 0]], look: [P('lemon'), F('pinkcheck')], thanks: ['깡충깡충깡충! 천장에 귀가 닿을 뻔했어!', '비 오는 날이 기다려지는 건 처음이야!'], guest: '같이 놀자! 한 판만! 딱 한 판만 더!' },
  penguin: { name: '시원한 얼음 방', ask: ['펭! 다들 따뜻한 방이 좋다는데, 난 좀 더워.', '발바닥이 시원~한 방을 만들어 줄 수 있어? 펭!'], need: [['cool', 3], ['sea', 2], ['seat', 2], { text: '눈송이 벽지 바르기', n: 1, count: (r) => (r.paper === P('snow') ? 1 : 0), tab: 'paper' }], own: [['snowman', 3.5, -2.5, 0]], look: [1, 2], thanks: ['펭! 시원하다! 여기서는 겉옷 꼭 입어!', '고향에 온 것 같아. 낚시 얘기 하러 자주 놀러 와. 펭!'], guest: '펭! 춥지? 그게 이 방의 매력이야!' },
  cat: { name: '햇살 낮잠 방', ask: ['냐옹. 숲은 좋은데 가끔 솔방울이 머리에 떨어져.', '푹신한 게 아주아주 많은 낮잠 방이 필요하다냥.'], need: [['soft', 5], ['bed', 1], ['rug', 2], ['light', 1]], own: [['cushion', 0, 0, 0]], look: [P('forest'), F('ondol')], thanks: ['고롱고롱고롱...', '...아, 미안. 벌써 잠들 뻔했다냥. 최고야.'], guest: '냐... 구경은 해도 되는데, 깨우지는 마라냥.' },
  sheep: { name: '꽃구름 음악실', ask: ['메에~ 꽃들판에서 노래를 부르면 벌들만 들어 줘.', '꽃이 가득한 음악실에서 친구들에게 노래를 들려주고 싶어!'], need: [['music', 2], ['plant', 3], ['seat', 3], ['wall', 2]], own: [['recordplayer', -3.5, -2.5, 0]], look: [P('cloud'), F('grass')], thanks: ['메에에~♪ 소리가 몽글몽글 울려!', '첫 공연은 널 위해 부를게. 메에~'], guest: '메에~ 마침 잘 왔어! 이제 막 노래하려던 참이야.' }
};
Object.values(GUESTS).forEach((g) => { g.need.push(few); });
export const GUEST_PAY = 300;
/* 다 꾸며 준 방의 수에 따라 받는 가구 */
export const GUEST_GIFTS = [[3, 'drafttable'], [6, 'paintladder'], [12, 'goldkeys']];

/* ---------- 방 ---------- */
const start = (id) => { const g = GUESTS[id]; return { paper: g.look[0], floor: g.look[1], curtain: 0, light: 0, items: g.own.map((q) => q.slice()), ok: 0, at: 0 }; };
export const roomIdOf = (id, who = save.who) => `guest:${id}:${who}`;
/* 그 캐릭터가 꾸민 방 (내 방은 아직 안 꾸몄어도 처음 모습이 있어요) */
export const designOf = (id, who) => bookOf(who).rooms[id] || (who === save.who && GUESTS[id] ? start(id) : null);
/* 방을 그리는 쪽(rooms.js)이 집처럼 읽는 모양 */
export const guestHouse = (id, who) => { const r = designOf(id, who) || start(id); return { n: penName(who), v: who, data: { lv: 1, roof: 0, ...r, up: { items: [] } } }; };
export function redo(id, patch) { jot((d) => { d.rooms[id] = { ...(d.rooms[id] || start(id)), ...patch, at: Date.now() }; }); return Promise.resolve('ok'); }
export const startOver = (id) => redo(id, { ...start(id), ok: designOf(id, save.who).ok });

/* ---------- 부탁 세기 ---------- */
const tally = (r, tag) => r.items.filter((q) => TAG[tag][1].includes(q[0])).length;
const wish = (n) => (Array.isArray(n) ? { text: `${TAG[n[0]][0]} ${n[1]}개`, n: n[1], count: (r) => tally(r, n[0]), tags: [n[0]] } : n);
/* 부탁마다 { text, n 필요한 만큼, have 지금, ok } */
export const wishes = (id, r) => GUESTS[id].need.map(wish).map((w) => { const have = Math.min(w.n, w.count(r)); return { text: w.text, n: w.n, have, ok: have >= w.n, tags: w.tags, tab: w.tab }; });
/* 부탁 탭에 보여 줄 가구: 아직 모자란 것부터 */
export function wanted(id, r) { const w = wishes(id, r), left = w.filter((q) => !q.ok && q.tags), from = left.length ? left : w.filter((q) => q.tags); return [...new Set(from.flatMap((q) => TAG[q.tags[0]][1]))].filter(loanable); }
/* 다람네 창고에서 빌려주는 것: 상점에서 팔거나 만들 수 있는 집 안 가구 모두, 그리고 가져 본 적이 있는 물건 */
export const loanable = (id) => { const i = ITEMS[id]; return !!i && i.kind === 'decor' && !i.art && !i.out && !i.keep && !i.home && !i.limited && (!!save.seen[id] || !i.lux && !i.event && !!(i.cost || RECIPES[id])); };

export const doneCount = () => Object.keys(GUESTS).filter((id) => save.met[`gr:${id}`]).length;
export const likesOf = (id, who) => others().concat(save.who).filter((w) => w !== who && bookOf(w).likes[`${who}:${id}`]).length;
export const iLike = (id, who) => !!mine().likes[`${who}:${id}`];
export const like = (id, who) => jot((d) => { d.likes[`${who}:${id}`] = 1; }, true);

/* ---------- 부탁 창 ---------- */
/* go(방 번호): 그 방으로 가기 · face(주민, 크기): 얼굴 그림 */
export function createGuests({ panels, audio, note, tip, coins, go, face, fanfare }) {
  const met = (id) => id === 'squirrel' || !!save.met[id];
  function page(said) {
    const n = doneCount(), next = GUEST_GIFTS.find(([k]) => n < k), all = Object.entries(GUESTS).sort((a, b) => met(b[0]) - met(a[0]));
    panels.fill(...head('주민 방 꾸며 주기', said || '부탁을 들어주면 솔방울을 주고, 친구들도 구경하러 와요. 가구는 다람네 창고에서 모두 빌려 줘요.'),
      el('p', 'hint warn', next ? `${n ? `지금까지 ${n}곳을 꾸며 줬어요. ` : ''}${next[0]}곳을 꾸미면 ${josa(ITEMS[next[1]].name, '을', '를')} 받아요!` : '섬 친구 열두 명의 방을 모두 꾸며 줬어요! 정말 대단해요.'),
      share.off && !share.ready ? el('p', 'hint warn', '친구들의 방을 아직 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.') : null,
      el('div', 'shop-list guests', all.map(([id, g]) => {
        const pals = others().filter((v) => bookOf(v).rooms[id] && bookOf(v).rooms[id].ok).map((v) => btn(`${penName(v)}의 방${likesOf(id, v) ? ` ♥${likesOf(id, v)}` : ''}`, 'plain mini', () => { panels.close(); go(roomIdOf(id, v)); }));
        if (!met(id) && !pals.length) return el('div', 'good dim', face(id, 52), el('div', '', el('b', '', '???'), el('p', '', '아직 만나지 못한 친구예요. 먼저 인사해 보세요!')));
        if (!met(id)) return el('div', 'good', face(id, 52), el('div', '', el('b', '', g.name), el('p', '', '친구가 먼저 꾸며 줬어요. 구경하러 가 볼까요?'), el('div', 'pals', pals)));
        const r = bookOf(save.who).rooms[id], ok = save.met[`gr:${id}`], w = r ? wishes(id, r) : null, hearts = likesOf(id, save.who);
        return el('div', `good${ok ? ' has' : ''}`, face(id, 52), el('div', '', el('b', '', `${RESIDENTS[id] ? nameOf(id) : ''} · ${g.name}`), el('p', '', ok ? `꾸며 줬어요!${hearts ? ` 좋아요 ♥${hearts}` : ''}` : w ? `부탁 ${w.filter((q) => q.ok).length} / ${w.length}` : g.ask[1]), pals.length ? el('div', 'pals', pals) : null), btn(ok ? '다시 꾸미기' : r ? '이어서 꾸미기' : '꾸며 주기', ok ? 'plain' : 'green', () => { panels.close(); go(roomIdOf(id)); }));
      })));
  }
  let nameOf = (id) => id;
  panels.add('guests', page);
  return {
    names(fn) { nameOf = fn; },
    /* 다 꾸몄을 때: 처음이면 솔방울과 선물. 받은 가구 이름들을 돌려줘요 */
    finish(id) {
      const first = !save.met[`gr:${id}`]; redo(id, { ok: 1 }); if (!first) return { first, gifts: [] };
      save.met[`gr:${id}`] = 1; coins(GUEST_PAY); note('coin', `솔방울 ${GUEST_PAY}개`); const gifts = GUEST_GIFTS.filter(([k, g]) => doneCount() >= k && !save.met[`gg:${g}`]).map(([, g]) => g);
      gifts.forEach((g) => { save.met[`gg:${g}`] = 1; addItem(g); const s = save.seen[g] = save.seen[g] || { n: 0, max: 0 }; s.n++; note(g, `${josa(ITEMS[g].name, '을', '를')} 받았어요!`); }); touch(); fanfare(); return { first, gifts };
    },
    /* 친구가 내 방을 좋아해 주면 알려 줘요 (방마다 친구마다 한 번) */
    hearts() {
      const fresh = others().flatMap((w) => Object.keys(bookOf(w).likes).filter((k) => k.startsWith(`${save.who}:`) && !save.met[`gl:${w}:${k}`]).map((k) => [w, k])); if (!fresh.length) return;
      fresh.forEach(([w, k]) => { save.met[`gl:${w}:${k}`] = 1; }); coins(fresh.length * 30); touch(); audio.pick(); const [w, k] = fresh[0], g = GUESTS[k.split(':')[1]]; note('heart', `좋아요 ${fresh.length}개`); tip(`${penName(w)}님이 내가 꾸민 "${g ? g.name : '주민 방'}"${fresh.length > 1 ? ` 말고도 ${fresh.length - 1}곳을` : '을'} 좋아해요! 솔방울 ${fresh.length * 30}개를 받았어요`, 5600);
    }
  };
}
