/* 도감 길잡이: 물건마다 어디서, 언제, 얼마나 귀하게 나오는지. 확률과 날씨 목록에서 바로 읽어서, 목록을 고치면 길잡이도 저절로 맞아요 */
import { planOf } from './weekend.js';
import { ITEMS, KINDS, RECIPES, CATCH, WATERS, WILD, MINERALS, FINDS, DIG_FOSSIL, RARITY, DINOS, BIRDS, SIGNS, MILL, CONTEST, CROPS, spanText, inSale, costOf, ISLAND } from './data.js';
import { BUGS } from './relics.js';
import { SEASON_NAME } from './season.js';
import { WHEN, LIKES, fits, skyNow, seenSky, clockNow, forecast, kday, sunNow, timeText } from './weather.js';
import { signsUp } from './stargaze.js';
import { awake } from './birds.js';
import { artDay } from './paintings.js';
import { TRIPS, tripToday, tripFinds, dayNo } from './trip.js';
import { world, isOpen, bridgeBuilt } from './net.js';
import { special } from './limited.js';
import { save, stockOf } from './save.js';

const won = (n) => n.toLocaleString('ko-KR');
/* 데려다줄 수 있는 곳의 이름 (자리는 game.js의 guide) */
export const PLACES = { river: '강가', pond: '연못', sea: '남쪽 바닷가', deep: '서쪽 끝 바닷가', reef: '산호 바닷가', beach: '바닷가', forest: '숲', meadow: '들판', bug: '풀밭', flake: '들판', east: '꽃들판', rock: '바위', fruit: '과일나무', pine: '소나무', field: '내 밭', shop: '곰실 상점', office: '마을사무소', mill: '풍차 방앗간', market: '장터', dock: '비행기', turtle: '거북이가 있는 바닷가', museum: '박물관', aquarium: '수족관', observatory: '천문대', ranch: '햇살 목장', winter: '겨울 섬' };
/* 첫소리 힌트: 잉어 → ㅇㅇ */
const FIRST = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
export const initials = (name) => [...name].map((c) => { const n = c.charCodeAt(0) - 0xAC00; return n >= 0 && n < 11172 ? FIRST[Math.floor(n / 588)] : c; }).join('');
/* 목록에서 가장 흔한 것과 견준 귀한 정도 */
const rank = (r) => (r >= .45 ? '흔해요' : r >= .18 ? '가끔 나와요' : r >= .06 ? '드물어요' : '아주 드물어요');
const inList = (list, id, pow = 1) => { const q = list.find((p) => p[0] === id); return q ? (q[1] / Math.max(...list.map((p) => p[1]))) ** pow : 0; };
const join = (list) => list.join(', ');
/* 비나 눈이 다음에 언제 오는지 (내일까지만 알 수 있어요) */
function next(sky) {
  const all = forecast().flatMap((day, i) => day.map((q) => ({ ...q, i }))), from = all.findIndex((q) => q.now), hit = all.slice(from + 1).find((q) => q.sky === sky);
  return hit ? `다음 ${WHEN[sky].slice(0, 1)} 소식은 ${['오늘', '내일'][hit.i]} ${hit.name}` : `내일까지는 ${WHEN[sky].slice(0, 1)} 소식이 없어요`;
}
/* 밤은 진짜 해가 지고 뜨는 때를 따라요 */
const night = () => { const s = sunNow(); return `밤 (해가 진 뒤부터 뜨기 전까지, 오늘은 ${timeText(s.set)}부터)`; }, daytime = () => { const s = sunNow(); return `낮 (오늘은 ${timeText(s.rise)}부터 ${timeText(s.set)}까지)`; };
const to = (w) => `${w}${(w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '을' : '를'}`;
const SEA = { river: '강', pond: '연못', sea: '남쪽 바다', deep: '서쪽 끝 깊은 바다', reef: '동쪽 다리 건너 산호 바다' };
const PRIZE = () => ({
  ...Object.fromEntries(MILL.medals.map((m) => [m.gift, [`${MILL.name} 대회에서 한 번에 ${won(m.at)}점을 넘으면 받아요`, '', 'mill']])), [MILL.cup]: [`${MILL.name} 대회에서 하루 1등을 하면 다음 날 집의 트로피 진열장에 놓여요`, '', 'mill'],
  ...Object.fromEntries(['fish', 'bug', 'hist', 'word', 'shade'].flatMap((k) => { const c = CONTEST[k], day = '주말 대회로 뽑힌 날'; return [[c.gift, [c.quiz ? `${c.name}에서 열 문제를 끝까지 풀면 받아요` : `${c.name}에서 서로 다른 ${c.best}가지를 기록하면 받아요`, day, '', k]], [c.cup, [`${c.name}에서 1등을 하면 집의 트로피 진열장에 놓여요`, day, '', k]]]; })),
  conchbread: ['바다 나라에 사는 빵빵이네 빵집에서 팔아요', '', 'turtle']
});

/* { how 어디서(여러 줄), when 언제, rare 얼마나 귀한지, now 지금 되는지, go 데려다줄 곳, craft 만들기에 있는지, open 이름을 미리 보여도 되는지, more 덧붙이는 말 } */
export function findHow(id) {
  const it = ITEMS[id], k = it.kind, sky = skyNow(), out = { how: [], when: [], rare: '', now: true, go: '', craft: false, open: false, more: '' };
  const say = (t, go) => { out.how.push(t); if (go && !out.go) out.go = go; };
  const time = () => { if (it.when) { out.when.push(it.when === 'night' ? night() : `${WHEN[it.when]}에만`); out.now = out.now && fits(it.when, sky); if (!out.now && (it.when === 'rain' || it.when === 'snow')) out.more = next(it.when); } else if (LIKES[id]) out.when.push(`언제나. ${WHEN[LIKES[id]]}에는 더 잘 나와요`); };
  if (RECIPES[id]) { out.craft = out.open = true; say(k === 'food' ? '만들기의 요리에서 직접 만들어요' : '만들기에서 직접 만들어요'); out.now = Object.entries(RECIPES[id]).every(([x, n]) => stockOf(x) >= n); return out; }
  if (it.limited === 2) { const s = world.sold[id], on = special().list.includes(id); out.open = true; say(s ? `온 섬에 하나뿐인 특별 리미티드예요. 벌써 ${s.n} 님이 주인이에요` : on ? `곰실 상점 특별전에서 ${special().last}까지 팔아요. ${ISLAND.coin} ${won(it.cost)}개예요` : '3일마다 바뀌는 곰실 상점 특별전에 나와요', s ? '' : 'shop'); out.now = !s && on && save.coins >= it.cost; return out; }
  if (it.limited) { const s = world.sold[id]; out.open = true; say(s ? `온 섬에 하나뿐인 리미티드예요. 벌써 ${s.n} 님이 주인이에요` : `곰실 상점의 리미티드예요. 온 섬에 하나뿐이고 ${ISLAND.coin} ${won(it.cost)}개예요`, s ? '' : 'shop'); out.now = !s && save.coins >= it.cost; return out; }
  if (it.cost) { const c = costOf(id); out.open = true; say(`곰실 상점에서 ${ISLAND.coin} ${won(c)}개에 팔아요`, 'shop'); if (c < it.cost) out.more = '오늘은 반값이에요!'; out.now = save.coins >= c; return out; }
  const won_ = PRIZE()[id]; if (won_) { say(won_[0], won_[2]); if (won_[1]) { out.when.push(won_[1]); out.now = planOf(kday()) === won_[3]; } if (won_[2] === 'mill') out.now = bridgeBuilt(); return out; }
  if (it.art) { const d = artDay(clockNow()); say('장터에 오는 그림 장수 족자비에게서 산 다음, 박물관의 느루가 진짜라고 감정하면 적혀요', d.open ? 'market' : ''); out.when.push('수요일'); out.now = d.open; if (!d.open) out.more = `${d.left}일 뒤에 와요`; return out; }

  /* 물고기: 여러 물에 사는 것도 있어요 */
  const waters = Object.keys(CATCH).filter((w) => CATCH[w].some((q) => q[0] === id));
  if (waters.length) {
    const near = waters.filter((w) => w !== 'reef' || bridgeBuilt()); say(id === 'boot' ? '어느 물에서나 물고기 대신 가끔 걸려 올라와요' : `${join(waters.map((w) => SEA[w]))}에서 낚아요`, near[0]); out.rare = rank(Math.max(...waters.map((w) => inList(CATCH[w], id))));
    if (waters.some((w) => CATCH[w].some((q) => q[0] === id && q[2]))) out.rare += save.rod < 2 ? ' · 좋은 낚싯대가 있으면 두 배쯤 잘 낚여요' : ' · 온천을 하고 나면 더 잘 낚여요'; time(); if (!near.length) out.now = false; if (!save.rod) { out.now = false; out.more = '강가의 뒤뚱에게 먼저 낚싯대를 받아야 해요'; } return out;
  }
  const wild = (zone) => inList(WILD[zone].pick, id, RARITY);
  if (k === 'fruit') { say(id === 'cherry' ? '벚나무를 흔들면 떨어져요. 처음에는 다리 건너 꽃들판에만 있어요' : `${it.name}나무를 흔들면 떨어져요`, id === 'cherry' ? 'east' : 'fruit'); out.more = '묘목은 곰실 상점에서 팔아요'; if (id === 'cherry') out.now = bridgeBuilt(); return out; }
  if (id === 'branch' || id === 'acorn') say('소나무를 흔들면 가끔 떨어져요', 'pine');
  if (wild('forest')) { say('숲에서 주워요', 'forest'); out.rare = rank(wild('forest')); time(); }
  if (wild('beach')) { say('바닷가 모래밭에서 주워요', 'beach'); out.rare = rank(wild('beach')); }
  if (k === 'flower') { const east = !wild('meadow'); say(east ? '다리 건너 꽃들판에 피어요' : '들판에 피어 있어요', east ? 'east' : 'meadow'); if (east) out.now = bridgeBuilt(); }
  if (k === 'mix') { const p = it.from.map((f) => (save.seen[f] ? ITEMS[f].name : '아직 못 찾은 꽃')); say(`${it.from[0] === it.from[1] ? `${p[0]} 두 송이를 나란히` : p[0] === p[1] ? '아직 못 찾은 꽃 두 가지를 나란히' : to(`${p[0]} 옆에 ${p[1]}`)} 심고 물을 주면 다음 날 피어요`); out.now = it.from.every((f) => save.seen[f]); out.more = '꽃은 꾸미기에서 심어요'; }
  if (k === 'rock') { say('바위를 두드리면 나와요', 'rock'); if (id === 'crystal') { out.rare = '아주 드물어요 · 다리 건너 바위에서 더 잘 나와요'; } else if (id !== 'stone') out.rare = rank(inList(MINERALS, id, RARITY) * .3); }
  if (k === 'crop') { const s = CROPS[id].season; say(`밭에 씨앗을 심으면 ${spanText(CROPS[id].sec)} 뒤에 거둬요. 씨앗은 곰실 상점에서 ${CROPS[id].day ? `하루에 ${CROPS[id].day}개씩 팔아요` : '팔아요'}`, 'shop'); if (s) { out.when.push(`씨앗은 ${SEASON_NAME[s]}에만 팔아요`); out.now = inSale(`s-${id}`); } }
  if (k === 'ranch') { say(id === 'goldegg' ? '햇살 목장에서 하트 세 개를 채운 닭이 아주 가끔 낳아요' : '햇살 목장에서 양을 키우면 얻어요', 'ranch'); out.now = isOpen('ranch'); if (!out.now) { out.go = ''; out.more = '햇살 목장은 마을사무소에서 다 함께 지어요'; } }
  if (k === 'fossil') { say('반짝이는 땅을 삽으로 파면 나와요'); out.rare = rank(inList(DIG_FOSSIL, id, RARITY)); }
  if (k === 'bone') { say(`반짝이는 땅을 삽으로 파면 나와요. ${DINOS[it.dino].name}의 뼈예요`); if (world.museum[it.dino] && !Object.keys(DINOS).every((d) => world.museum[d])) out.more = '이 공룡은 벌써 화석관에 서 있어서, 다른 공룡을 다 세운 다음에 다시 나와요'; }
  if (k === 'dino') { const m = world.museum[id]; say(m ? `${m.n} 님이 맞춰서 세웠어요. 박물관 화석관에 가서 살펴보면 도감에 적혀요` : '반짝이는 땅에서 뼈를 다 모아 박물관 화석관에서 맞춰요', isOpen('museum') ? 'museum' : ''); }
  if (k === 'relic') { say('흙무더기로 덮인 옛 터를 삽으로 파면 나와요'); out.rare = rank(inList(FINDS.mound, id, RARITY)); }
  if (k === 'modern') { say('낡은 궤짝을 열면 나와요'); out.rare = rank(inList(FINDS.oldbox, id, RARITY)); }
  if (k === 'plant' || k === 'arbor') { say('풀밭에 떨어진 모종 주머니를 열면 나와요'); out.rare = rank(inList(FINDS.pouch, id, RARITY)); }
  if (k === 'bug') { say('풀밭 둘레를 돌아다녀요. 살금살금 다가가세요', 'bug'); out.rare = rank(inList(BUGS, id, RARITY)); time(); }
  if (k === 'bird') {
    const b = BIRDS[id]; say({ tree: '나무에 앉아 있어요. 살금살금 다가가서 가만히 지켜보세요', grass: '풀밭을 콩콩 걸어 다녀요. 살금살금 다가가서 가만히 지켜보세요', pond: '연못에 떠 있어요. 물가로 살금살금 다가가세요', beach: '바닷가 모래밭에 있어요. 살금살금 다가가세요' }[b.at], { pond: 'pond', beach: 'beach', grass: 'meadow' }[b.at] || '');
    if (b.seasons) out.when.push(b.seasons.map((q) => SEASON_NAME[q]).join('·')); out.when.push(b.when === 'night' ? night() : b.when ? `${WHEN[b.when]} 낮` : b.at === 'pond' || b.at === 'beach' ? '낮에도 밤에도' : daytime());
    out.rare = rank(b.luck / 30); out.now = awake(b, sky); if (b.when === 'snow' && sky.sky !== 'snow') out.more = next('snow');
  }
  if (k === 'sign') {
    const s = SIGNS[id].season, all = Object.keys(SEASON_NAME), before = all[(all.indexOf(s) + 3) % 4], see = seenSky(); say('별빛 천문대의 망원경으로 별을 이어요', isOpen('observatory') ? 'observatory' : ''); out.when.push(`${SEASON_NAME[s]} 저녁, 또는 ${SEASON_NAME[before]} 자정부터 해가 뜨기 전까지. 맑은 밤에만`);
    const up = signsUp(see).includes(id) && see.night; out.now = up && see.sky === 'sunny' && isOpen('observatory'); if (!isOpen('observatory')) out.more = '천문대는 마을사무소에서 다 함께 지어요'; else if (up && see.sky !== 'sunny') out.more = '지금은 구름이 가렸어요. 폭죽을 쏘면 잠깐 하늘이 열려요';
  }
  if (k === 'flake') { say('들판에 떨어져 있어요', fits('snow', sky) ? 'flake' : ''); out.rare = rank(inList(WILD.flake.pick, id)); time(); }
  if (k === 'song') { say('날마다 음반 한 장이 섬 어딘가에 숨어요. 노랫소리가 들리는 쪽으로 가 보세요'); out.now = save.met.disc !== dayNo(); if (!out.now) out.more = '오늘 것은 벌써 찾았어요. 내일 또 숨어 있을 거예요'; }
  /* 탐험 섬에서 더 잘 나오는 것 */
  const isles = Object.keys(TRIPS).filter((t) => tripFinds(t).has(id)); if (isles.length) { const t = tripToday(); out.trip = isles.includes(t) ? `오늘 갈 수 있는 탐험 섬(${TRIPS[t].name})에서 더 잘 나와요` : `탐험 섬 가운데 ${join(isles.map((q) => TRIPS[q].name))}에서도 나와요`; }
  if (!out.how.length) say(it.note || KINDS[k]);
  return out;
}
/* 한 줄로: 재료를 눌렀을 때 */
export function howText(id) {
  const it = ITEMS[id]; if (['egg', 'milk'].includes(id)) return `${it.name}: 곰실 상점에서 팔아요. 햇살 목장의 닭과 젖소에게서도 얻어요`; if (it.kind === 'grocery') return `${it.name}: 곰실 상점의 요리 재료 코너에서 팔아요`; if (it.kind === 'mat') return `${it.name}: ${it.note}`;
  const h = findHow(id); return `${it.name}: ${h.how[0]}${h.when.length ? ` (${h.when.join(', ')})` : ''}`;
}
