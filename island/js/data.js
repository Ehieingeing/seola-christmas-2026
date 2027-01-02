/* 종이섬 내용: 아이템, 주민, 할 일. 여기만 고치면 섬 내용이 바뀌어요 (가구·벽지·바닥·상점 물건은 goods.js) */
import { FURNITURE, SURFACE, STYLE, SNACK, OLD_GROUP, PAPERS, FLOORS } from './goods.js';
import { ART_ITEMS } from './paintings.js';
import { FISH } from './fish.js';
import { COLLECTION, NEW_KINDS, KEEPSAKE, DISH_NEEDS, WINGS, BUGS } from './relics.js';
import { PLENTY, PLENTY_KINDS, FLAKES } from './plenty.js';
import { SIGNS } from './signs.js';
import './trinkets.js';
import { growVases } from './vases.js';
import './lots.js';
import { FARMLIFE, FARMLIFE_KINDS, MIXED, SEASON_CROPS, SEASON_SEEDS, LONG_CROPS, LONG_SEEDS, FARM_DISHES, WILD_FLOWERS } from './farmlife.js';
import { NOW } from './season.js';
export { MIXED, MIX, mixOf, isNewMix, ANIMALS, RANCH, SEASON_SEEDS, spanText } from './farmlife.js';
export { BIRDS, FLAKES, MATS, SONGS, WORKS, PAINTS, PAINT_LIST, PLAYERS, SETS, setOf, setsIn } from './plenty.js';
export { SIGNS, NEXT_SEASON, chart } from './signs.js';
export { GROUPS } from './goods.js';
export { CATCH, WATERS } from './fish.js';
export { WINGS, DINOS, GROW, SPRINKLE, DIG_FOSSIL, MINERALS, FINDS, bonesOf } from './relics.js';

export const ISLAND = { name: '종이섬', coin: '솔방울' };
export const EVENT_ISLAND = { url: '../?open&from=island', name: '설아네 생일 마을', note: '이벤트 섬' };

/* price: 얼마나 귀한지 (상점이 실제로 주는 값은 아래 PAY에서 정해요) · kind: 도감 묶음 */
export const KINDS = { fruit: '과일', forest: '숲', beach: '바닷가', flower: '꽃', rock: '바위', river: '강 물고기', pond: '연못', sea: '바다 물고기', reef: '산호 바다', deep: '깊은 바다', etc: '그 밖', fossil: '화석', crop: '농작물', food: '요리', wear: '꾸미개', decor: '가구·장식', seed: '씨앗', sapling: '묘목', paper: '벽지', floor: '바닥' };
export const ITEMS = {
  apple: { name: '사과', kind: 'fruit', price: 40, note: '과수원 나무를 흔들면 떨어져요.' },
  orange: { name: '귤', kind: 'fruit', price: 40, note: '까먹다 보면 손이 노래져요.' },
  peach: { name: '복숭아', kind: 'fruit', price: 60, note: '말랑말랑 달콤해요.' },
  cherry: { name: '체리', kind: 'fruit', price: 120, note: '다리 건너 꽃들판에서만 열려요.' },

  acorn: { name: '도토리', kind: 'forest', price: 30, note: '소나무 밑에 왜 도토리가 있을까요?' },
  branch: { name: '나뭇가지', kind: 'forest', price: 15, note: '소나무를 흔들면 가끔 떨어져요.' },
  mushroom: { name: '버섯', kind: 'forest', price: 60, note: '숲 그늘에서 자라요.' },

  shell: { name: '조개', kind: 'beach', price: 45, note: '귀에 대면 종이 넘기는 소리가 나요.' },
  conch: { name: '소라', kind: 'beach', price: 90, note: '파도가 놓고 간 선물이에요.' },
  starfish: { name: '불가사리', kind: 'beach', price: 140, note: '바다에 떨어진 별이래요.' },

  tulip: { name: '튤립', kind: 'flower', price: 35, note: '색종이로 접은 듯한 꽃잎이에요.' },
  daisy: { name: '데이지', kind: 'flower', price: 35, note: '좋아한다, 안 좋아한다, 좋아한다...' },
  cosmos: { name: '코스모스', kind: 'flower', price: 80, note: '다리 건너 꽃들판에 피어요.' },

  stone: { name: '돌멩이', kind: 'rock', price: 25, note: '바위를 두드리면 나와요.' },
  crystal: { name: '종이 수정', kind: 'rock', price: 400, note: '셀로판지처럼 반짝여요. 아주 드물어요.' },

  minnow: { name: '피라미', kind: 'river', price: 40, big: .56, crowd: 3, size: [6, 14], note: '강에서 가장 흔해요.' },
  crucian: { name: '붕어', kind: 'river', price: 80, size: [15, 35], note: '붕어빵은 아니에요.' },
  carp: { name: '잉어', kind: 'river', price: 180, big: .92, size: [40, 85], note: '힘이 아주 세요.' },
  salmon: { name: '연어', kind: 'river', price: 450, big: .95, size: [60, 100], note: '고향 강으로 돌아온 귀한 손님이에요.' },

  frog: { name: '개구리', kind: 'pond', price: 90, big: .62, size: [5, 11], note: '낚으려던 건 아니었는데...' },
  goldfish: { name: '금붕어', kind: 'pond', price: 160, size: [6, 18], note: '누가 연못에 놓아줬을까요?' },
  catfish: { name: '메기', kind: 'pond', price: 320, big: .95, size: [40, 90], note: '수염이 멋져요.' },

  mackerel: { name: '전갱이', kind: 'sea', price: 70, big: .66, crowd: 4, size: [18, 38], note: '바다에서 가장 자주 만나요.' },
  squid: { name: '오징어', kind: 'sea', price: 220, big: .8, size: [22, 48], note: '먹물 조심!' },
  puffer: { name: '복어', kind: 'sea', price: 260, big: .7, size: [15, 40], note: '화나면 동그래져요. 늘 화나 있어요.' },
  octopus: { name: '낙지', kind: 'sea', price: 380, big: .85, low: 1, size: [30, 70], note: '연포탕이 생각나도 참아요.' },
  seabream: { name: '참돔', kind: 'sea', price: 900, big: 1, size: [40, 90], note: '바다의 왕! 좋은 낚싯대면 더 잘 잡혀요.' },

  /* 나머지 물고기는 fish.js에 있어요 */
  ...FISH,

  /* 박물관 수집품과 새 요리, 재료는 relics.js에 있어요 */
  ...COLLECTION,

  boot: { name: '헌 장화', kind: 'etc', price: 10, note: '누가 잃어버린 걸까요? 한 짝뿐이에요.' },

  ammonite: { name: '암모나이트', kind: 'fossil', price: 180, note: '돌돌 말린 조개 친척이에요. 아주 옛날에 살았대요.' },
  trilobite: { name: '삼엽충', kind: 'fossil', price: 220, note: '세 줄 무늬 갑옷을 입었어요.' },
  footprint: { name: '공룡 발자국', kind: 'fossil', price: 260, note: '누가 이렇게 큰 발로 섬을 걸었을까요?' },
  amber: { name: '호박 화석', kind: 'fossil', price: 340, note: '먹는 호박 말고, 나무 진이 굳은 보석이에요.' },
  dinoskull: { name: '공룡 머리뼈', kind: 'fossil', price: 480, note: '크앙! 이빨이 아직도 뾰족해요.' },

  carrot: { name: '당근', kind: 'crop', price: 70, note: '토밍이 자꾸 쳐다봐요.' },
  strawberry: { name: '딸기', kind: 'crop', price: 90, note: '씨가 바깥에 콕콕 박혀 있어요.' },
  tomato: { name: '토마토', kind: 'crop', price: 110, note: '과일일까요, 채소일까요?' },
  pumpkin: { name: '호박', kind: 'crop', price: 200, note: '두 손으로 안아야 해요.' },

  /* 만들기로만 얻어요. 요리는 팔거나 먹고, 꾸미개는 쓰고, 가구와 장식은 마을이나 집 안에 놓아요 */
  juice: { name: '과일 주스', kind: 'food', note: '세 가지 과일을 꾹꾹 짰어요.' },
  jelly: { name: '도토리묵', kind: 'food', note: '탱글탱글해요.' },
  grill: { name: '생선구이', kind: 'food', note: '나뭇가지에 꿰어 노릇노릇 구웠어요.' },
  bungeo: { name: '붕어빵', kind: 'food', note: '이번엔 진짜 붕어가 들어갔...을 리가요!' },
  muchim: { name: '낙지초무침', kind: 'food', note: '새콤달콤! 16일에 먹은 그 맛이에요.' },
  yeonpo: { name: '연포탕', kind: 'food', note: '국물이 끝내줘요. 무교동이 생각나요.' },

  salad: { name: '텃밭 샐러드', kind: 'food', note: '아삭아삭! 직접 키워서 더 맛있어요.' },
  pumpkinsoup: { name: '호박죽', kind: 'food', note: '달콤하고 뜨끈해요. 새알심도 있어요.' },
  strawcake: { name: '딸기 케이크', kind: 'food', note: '누구 생일이었더라? 초는 31개!' },

  flowercrown: { name: '꽃 화관', kind: 'wear', slot: 'head', size: 1.35, dy: -.2, note: '들꽃을 엮어 만든 화관이에요.' },
  acornhat: { name: '도토리 모자', kind: 'wear', slot: 'head', size: 1.15, dy: .02, note: '깍정이를 쏙 뒤집어썼어요.' },
  mushcap: { name: '버섯 모자', kind: 'wear', slot: 'head', size: 1.4, dy: .02, note: '비가 와도 걱정 없어요.' },
  shellpin: { name: '조개 머리핀', kind: 'wear', slot: 'head', size: .62, dy: -.12, dx: .34, note: '바다 냄새가 살짝 나요.' },
  starpin: { name: '별 머리핀', kind: 'wear', slot: 'head', size: .66, dy: -.1, dx: .34, note: '불가사리는 별이 되고 싶었대요.' },
  cherryband: { name: '체리 머리띠', kind: 'wear', slot: 'head', size: 1.2, dy: .05, note: '걸을 때마다 체리가 달랑거려요.' },
  sheeptowel: { name: '양머리', kind: 'wear', slot: 'head', size: 1.3, dy: .12, event: true, note: '수건을 돌돌 말면 완성! 2027년은 양의 해예요.' },
  santahat: { name: '산타 모자', kind: 'wear', slot: 'head', size: 1.2, dy: .1, event: true, note: '크리스마스에 광장 트리 밑에서 받았어요.' },
  wheatcrown: { name: '밀 이삭 화관', kind: 'wear', slot: 'head', size: 1.35, dy: -.12, note: '풍차 방앗간 대회 은메달 상품이에요.' },
  crown: { name: '수정 왕관', kind: 'wear', slot: 'head', size: 1.15, dy: .08, note: '종이섬에서 제일 반짝이는 모자예요.' },
  pinwheel: { name: '바람개비', kind: 'wear', slot: 'hand', size: 1.1, note: '달리면 빙글빙글 돌 것 같아요.' },
  bouquet: { name: '꽃다발', kind: 'wear', slot: 'hand', size: 1.0, note: '누구에게 줄까요?' },
  lantern: { name: '소라 등불', kind: 'wear', slot: 'hand', size: 1.0, note: '저녁 산책에 딱이에요.' },
  balloon: { name: '복어 풍선', kind: 'wear', slot: 'hand', size: 1.35, note: '화가 난 게 아니라 부풀어 있는 거예요.' },

  flowerpot: { name: '꽃 화분', kind: 'decor', note: '물은 안 줘도 돼요. 종이거든요.' },
  logstool: { name: '통나무 의자', kind: 'decor', note: '앉으면 엉덩이가 따끔해요.' },
  campfire: { name: '모닥불', kind: 'decor', note: '종이라서 조금 조심스러워요.' },
  fruitbasket: { name: '과일 바구니', kind: 'decor', note: '손님이 오면 하나씩 나눠 줘요.' },
  mushstool: { name: '버섯 의자', kind: 'decor', note: '폭신폭신해요.' },
  shelllamp: { name: '조개 가로등', kind: 'decor', note: '밤이면 은은하게 빛나요.' },
  fishbowl: { name: '어항', kind: 'decor', note: '금붕어가 새집을 마음에 들어 해요. 집 안에서는 잡아 본 작은 물고기로 바꿀 수 있어요.' },
  crystaltower: { name: '수정 탑', kind: 'decor', note: '온 동네가 구경하러 와요.' },
  bed: { name: '포근 침대', kind: 'decor', w: 1.5, d: 2, note: '누우면 5초 만에 잠들어요.' },
  table: { name: '나무 식탁', kind: 'decor', w: 1.5, d: 1, note: '연포탕 올려놓기 딱 좋아요.' },
  chair: { name: '나무 의자', kind: 'decor', note: '삐걱거리는 건 기분 탓이에요.' },
  bookshelf: { name: '책장', kind: 'decor', w: 1.5, d: 1, note: '전부 그림책이에요.' },
  rug: { name: '꽃무늬 깔개', kind: 'decor', w: 2.5, d: 2, flat: 1, note: '밟고 다녀도 괜찮아요.' },
  bench: { name: '긴 의자', kind: 'decor', w: 2, d: 1, note: '둘이 앉으면 딱 맞아요.' },
  lamppost: { name: '골목 가로등', kind: 'decor', note: '밤길을 밝혀 줘요.' },
  scarecrow: { name: '허수아비', kind: 'decor', note: '참새랑 친해져 버렸어요.' },
  fountain: { name: '분수', kind: 'decor', w: 2.5, d: 2.5, note: '솔방울을 던지면 소원이 이루어질지도?' },
  pumpkinlamp: { name: '호박등', kind: 'decor', note: '씨익 웃고 있어요.' },

  's-carrot': { name: '당근 씨앗', kind: 'seed', crop: 'carrot', note: '밭에 심으면 10분 뒤에 자라요.' },
  's-strawberry': { name: '딸기 씨앗', kind: 'seed', crop: 'strawberry', note: '밭에 심으면 15분 뒤에 자라요.' },
  's-tomato': { name: '토마토 씨앗', kind: 'seed', crop: 'tomato', note: '밭에 심으면 20분 뒤에 자라요.' },
  's-pumpkin': { name: '호박 씨앗', kind: 'seed', crop: 'pumpkin', note: '밭에 심으면 30분 뒤에 자라요.' },
  't-apple': { name: '사과나무 묘목', kind: 'sapling', tree: 'apple', note: '심으면 3분 만에 쑥쑥 자라요.' },
  't-orange': { name: '귤나무 묘목', kind: 'sapling', tree: 'orange', note: '심으면 3분 만에 쑥쑥 자라요.' },
  't-peach': { name: '복숭아나무 묘목', kind: 'sapling', tree: 'peach', note: '심으면 3분 만에 쑥쑥 자라요.' },
  't-cherry': { name: '벚나무 묘목', kind: 'sapling', tree: 'cherry', note: '분홍 구름이 피어요. 체리도 열려요.' },
  't-pine': { name: '소나무 묘목', kind: 'sapling', tree: 'pine', note: '심으면 3분 만에 쑥쑥 자라요.' }
};
Object.entries(OLD_GROUP).forEach(([id, g]) => { ITEMS[id].group = g; });
Object.values(SIGNS).forEach((s) => { s.when = 'night'; });
Object.assign(ITEMS, FURNITURE, STYLE, SNACK, SURFACE, PLENTY, SIGNS, FARMLIFE, ART_ITEMS);
/* 도감에 올라가는 것 (씨앗과 묘목, 벽지와 바닥, 며칠 동안만 받는 물건은 빼요) */
growVases(ITEMS);      /* 꽃꽂이 (목록에는 안 나와요) */
Object.assign(KINDS, NEW_KINDS, PLENTY_KINDS);
/* 섞인 꽃은 꽃 다음에, 목장은 농작물 다음에 나오게 */
{ const all = { ...KINDS }; Object.keys(all).forEach((k) => { delete KINDS[k]; }); Object.entries(all).forEach(([k, v]) => { KINDS[k] = v; if (k === 'flower') KINDS.mix = FARMLIFE_KINDS.mix; if (k === 'crop') KINDS.ranch = FARMLIFE_KINDS.ranch; }); }
export const BOOK = Object.keys(ITEMS).filter((id) => !['seed', 'sapling', 'paper', 'floor', 'grocery', 'mat'].includes(ITEMS[id].kind) && !ITEMS[id].event && !ITEMS[id].fake && !ITEMS[id].limited);      /* 리미티드는 온 섬에 하나뿐이라 도감에 넣지 않아요 (상점의 리미티드 도록에서 봐요) */
/* 새와 별자리, 음반은 들고 다니지 않고 도감에만 적어요. 눈 결정과 재료는 가방 칸을 차지하지 않아요 */
export const SEEN_ONLY = ['bird', 'sign', 'song'];
export const isKeepsake = (id) => KEEPSAKE.includes(ITEMS[id].kind);
export const inStash = (id) => ['wear', 'decor', 'seed', 'sapling', 'paper', 'floor', 'grocery', 'flake', 'mat', ...SEEN_ONLY, ...KEEPSAKE].includes(ITEMS[id].kind);

/* ---------- 마을 꾸미기 ---------- */
/* 밭: 물을 한 번 주면 남은 시간이 절반이 돼요. sec는 심고 나서 다 자랄 때까지(초) */
/* 다 자라는 데 걸리는 시간(초). 물을 주면 남은 시간이 절반이 돼요. design/supabase-crops.sql의 값과 같아야 해요 */
export const CROPS = { carrot: { sec: 600 }, strawberry: { sec: 900 }, tomato: { sec: 1200 }, pumpkin: { sec: 1800 }, ...SEASON_CROPS, ...LONG_CROPS };
/* 수확: n 보통, rich 풍작 · steal: 친구들이 서리할 수 있는 개수 [보통, 풍작] · luck: 풍작이 될 확률(%) [물을 안 줌, 주인이 줌, 친구가 줌]. 서버와 같아야 해요 */
export const FARM = { n: 3, rich: 5, steal: [1, 2], luck: [15, 25, 40] };
export const TREE_GROW = 180;
export const TREES = ['apple', 'orange', 'peach', 'cherry', 'pine'];
export const PATHS = [{ name: '흙길', cost: 0 }, { name: '나무길', cost: 3 }, { name: '돌길', cost: 3 }, { name: '벽돌길', cost: 5 }];
export const FENCES = [{ name: '나무 울타리', cost: 5 }, { name: '하얀 울타리', cost: 5 }, { name: '덤불 울타리', cost: 8 }];
export const FIELD_COST = 10;
export const FLOWERS = [...WILD_FLOWERS, ...Object.keys(MIXED)];
/* 섬에 처음부터 있던 물건: 나무처럼 누구나 옮길 수 있고, 치울 수는 없어요. 번호까지 붙인 이름(rock0)으로 저장돼요. 처음 자리는 land.js */
export const FIXTURES = { rock: { name: '바위', n: 5, w: 2.4, d: 2 }, lamp: { name: '가로등', n: 6, w: .8, d: .8 }, bench: { name: '긴 의자', n: 3, w: 2, d: 1 }, parasol: { name: '파라솔', n: 1, w: 3, d: 2.6 }, castle: { name: '모래성', n: 1, w: 2, d: 1.6 } };
export const fixtureOf = (id) => { const m = /^([a-z]+)(\d)$/.exec(id); return m && Object.hasOwn(FIXTURES, m[1]) && +m[2] < FIXTURES[m[1]].n ? FIXTURES[m[1]] : null; };
/* 겹쳐도 서로 상관없는 짝: 길은 장판이라 길과 밭 말고는 무엇과도 겹쳐요. 울타리는 밭과도 겹쳐요. 서버의 island_apart(design/supabase-floor.sql)와 같아야 해요 */
const free = (a, b) => (a === 'path' ? b !== 'path' && b !== 'field' : a === 'fence' && b === 'field');
export const apart = (a, b) => free(a, b) || free(b, a);
/* 놓는 것의 크기 [가로, 세로, 층]. 층 0은 바닥(길), 1은 물건, 2는 바닥까지 차지하는 것. 앞마당(들어가는 자리)도 크기에 들어 있어요 */
/* 방향 r: 0~3은 90도씩, 4~7은 거기서 45도 더 돌린 것 (예전에 놓은 것의 번호가 그대로 맞게). 서버의 r 규칙은 design/supabase-turn45.sql */
export const angleOf = (r) => ((r % 4) + (r > 3 ? .5 : 0)) * Math.PI / 2;
export const nextTurn = (r) => (r > 3 ? (r - 3) % 4 : r + 4);
/* 비스듬한 울타리는 칸의 모서리에서 모서리까지 닿게 길게 늘여요 */
export const stretch = (kind, r) => (kind === 'fence' && r > 3 ? Math.SQRT2 : 1);
/* 돌려 놓았을 때 차지하는 칸 [가로, 세로, 층]. 비스듬하면 가로세로의 가운데 크기 네모로 재요 */
export function footOf(kind, data, r = 0) {
  if (kind === 'bridge') return [r ? 2 : 9, 3, 2];
  const [w, d, l] = sizeOf(kind, data); if (l === 3) return [w, d, l]; if (r > 3) { const s = kind === 'fence' ? .8 : (w + d) / 2; return [s, s, l]; } return r % 2 ? [d, w, l] : [w, d, l];
}
export function sizeOf(kind, data = {}) {
  if (kind === 'house') return [4.5, 4, 2];
  if (kind === 'site') return [TOWN[data.f].w, TOWN[data.f].d, 2];
  /* 다리는 바닥재처럼 다른 것과 겹쳐도 놓여서, 서버에는 강물 위의 자리만 알려요. r이 0이면 양쪽 앞자리까지 차지하던 예전 다리예요 (다리는 돌리지 않아서 r을 표시로 써요) */
  if (kind === 'bridge') return [2, 3, 2];
  if (kind === 'tree') return [1.5, 1.5, 1];
  if (kind === 'decor') { const i = ITEMS[data.i], f = i ? null : fixtureOf(data.i); if (f) return [f.w, f.d, 1]; return i.wall ? [i.w || 1, .5, 3] : [i.w || 1, i.d || 1, i.flat ? 0 : 1]; }      /* 층 3은 집 안의 벽 */
  if (kind === 'fence') return [.8, .2, 1];        /* 모서리에서 만날 수 있게 조금 작게 재요 */
  return [1, 1, kind === 'path' ? 0 : kind === 'field' ? 2 : 1];
}
/* 공동 건물: 마을사무소에서 다람과 상담하고 자리를 먼저 정하고, 다 같이 솔방울을 모으면 문을 열어요. cost는 design/supabase-island.sql의 값과 같아야 해요 */
export const TOWN = {
  museum: { name: '박물관', cost: 800, w: 7.5, d: 5.5, keeper: 'turtle', takes: Object.values(WINGS).flatMap((w) => w.kinds), note: '화석관, 역사 수집품관, 식물원, 식품관을 함께 채우고, 역사관에서 공부도 해요.', does: ['찾아낸 화석과 유물, 곤충을 기증해서 전시해요', '역사관에서 한국사와 근현대사를 배워요', '식물원에 꽃과 나무를 심고 키워요'] },
  aquarium: { name: '수족관', cost: 1000, stars: 2, w: 7.5, d: 5.5, keeper: 'turtle2', takes: ['river', 'pond', 'sea', 'reef', 'deep'], note: '벽 한쪽이 통째로 바다예요. 기증한 물고기가 그 안에서 헤엄쳐요.', does: ['낚은 물고기를 기증하면 벽을 가득 채운 바다 수조에서 헤엄쳐요', '아치문으로 들어가면 바닷속 유리 길을 걸을 수 있어요', '민물관, 산호관, 심해관에서 커다란 수조를 가까이 봐요', '긴 의자에 앉으면 수조가 화면 가득 펼쳐져요', '친구들이 기증한 물고기도 함께 구경해요'] },
  cafe: { name: '솔방울 찻집', cost: 600, stars: 3, w: 5.5, d: 5, keeper: 'hedgehog', note: '따뜻한 차를 마시면 오래오래 빨리 걸어요.', does: ['솔방울 차를 마시면 한동안 걸음이 빨라져요', '친구와 마주 앉아서 쿠키를 먹어요'] },
  /* 아래 셋은 design/supabase-plenty.sql을 실행한 다음부터 지을 수 있어요 */
  workshop: { name: '비버 공방', cost: 4000, steps: [100, 1000], later: 1, w: 6, d: 5, keeper: 'beaver', note: '나뭇가지로 판자를, 꽃으로 물감을 만들어요. 물감으로 집에 놓은 가구의 색을 바꿔요.', does: ['나뭇가지를 켜서 판자를 만들어요', '꽃과 조개로 물감을 만들어요', '우리 집 가구를 열 가지 색으로 칠해요'] },
  spa: { name: '종이섬 온천', cost: 6000, steps: [100, 1000], later: 1, w: 7.5, d: 5.5, keeper: 'capybara', note: '친구들과 따끈한 물에 몸을 담가요. 눈 오는 날에는 더 근사해요.', does: ['친구들과 나란히 따끈한 물에 몸을 담가요', '온천을 하고 나면 한동안 귀한 물고기가 잘 낚여요', '매점에서 바나나 우유와 살얼음 식혜를 사 먹어요'] },
  observatory: { name: '별빛 천문대', cost: 8000, steps: [100, 1000], later: 1, w: 6, d: 5.5, keeper: 'owl', note: '맑은 밤에 망원경으로 별자리 스무 가지를 이어요. 별 조각도 나와요.', does: ['맑은 밤에 망원경으로 별자리 스무 가지를 이어요', '새 별자리를 이으면 별 조각을 받아요', '별 조각으로 별빛 가구를 만들어요'] },
  /* 목장은 design/supabase-farmlife.sql을 실행한 다음부터 지을 수 있어요 */
  ranch: { name: '햇살 목장', cost: 8000, steps: [100, 1000], later: 1, w: 7.5, d: 5.5, keeper: 'rooster', note: '닭, 양, 젖소를 데려와서 돌봐요. 먹이를 주면 달걀과 양털, 우유를 얻어요.', does: ['닭과 양, 젖소를 데려와서 이름을 지어 줘요', '먹이를 주면 달걀, 양털, 우유를 얻어요', '친구들이 키우는 동물도 쓰다듬어 줄 수 있어요'] },
  /* 겨울 섬 다리는 design/supabase-winter.sql을 실행한 다음부터 놓을 수 있어요. 건물이 아니라 서쪽 바닷가의 정해진 자리에 놓여요 (fixed) */
  winter: { name: '겨울 섬 다리', cost: 8000, steps: [100, 1000], later: 1, w: 3, d: 3, fixed: { x: -43, z: 5 }, note: '섬 왼쪽 바다 건너, 일 년 내내 눈이 오는 겨울 놀이터로 가는 다리예요.', does: ['눈덩이 두 개를 굴려서 눈사람을 만들어요', '눈썰매를 타고 언덕을 내려가며 기록을 재요', '언 연못에 구멍을 뚫고 얼음낚시를 해요', '모닥불에서 코코아를 마셔요'] }
};
/* 지어서 들어가는 건물들 (정해진 자리의 다리는 빼고) */
export const HALLS = Object.keys(TOWN).filter((f) => !TOWN[f].fixed);
/* 다리 놓기 사업: 동쪽 다리가 놓인 다음, 강 어디에나 더 놓을 수 있어요. 아주 비싸서 다 같이 모아요. cost는 design/supabase-bridge.sql의 island_bridge와 같아야 해요. rise: 가운데가 솟은 높이 */
export const BRIDGES = {
  log: { name: '통나무 다리', cost: 6000, rise: .24, note: '통나무를 하나하나 엮어서 놓아요. 버섯이 자라요.' },
  stone: { name: '돌 아치 다리', cost: 7000, rise: .62, note: '돌을 둥글게 쌓아 올려요. 밤에는 돌등에 불이 켜져요.' },
  cloud: { name: '빨간 구름다리', cost: 8500, rise: .85, note: '금빛 구슬을 얹은 빨간 난간과 청사초롱이 예뻐요.' },
  rainbow: { name: '무지개 다리', cost: 10000, rise: .7, note: '일곱 빛깔 길 위로 커다란 무지개가 떠요.' }
};
/* 섬에 놓을 수 있는 다리 수(동쪽 다리는 빼고)와 한꺼번에 공사할 수 있는 수, 다리 사이의 거리 */
export const SPANS = { max: 4, works: 2, gap: 4 };
/* 온천 매점 값과, 몸을 담그면 물고기가 잘 따라오는 시간(분). more: 같이 담근 친구 한 명마다 늘어나는 시간 */
export const SPA = { menu: { 't-milk': 20, 't-egg': 20, 't-sikhye': 25 }, soak: 15, luck: 15, more: 5 };
export const TEA = { price: 30, sec: 240 };
/* 풍차 방앗간 대회. medals: 한 번에 at점을 넘으면 받는 상품(한 번씩) · rank: 하루 1·2·3등 솔방울 · cup: 첫 우승 상품 · paid: 하루에 솔방울을 받는 판 수 */
export const MILL = {
  name: '풍차 방앗간', sec: 45, paid: 3, payMax: 150, rank: [300, 200, 100], cup: 'millcup',
  medals: [{ name: '동메달', at: 400, coins: 100, gift: 'floursack' }, { name: '은메달', at: 800, coins: 200, gift: 'wheatcrown' }, { name: '금메달', at: 1200, coins: 400, gift: 'minimill' }],
  orders: [
    { dish: 'strawcake', need: { wheat: 1, strawberry: 2 } }, { dish: 'juice', need: { apple: 1, orange: 1, peach: 1 } }, { dish: 'jelly', need: { acorn: 3 } }, { dish: 'salad', need: { carrot: 2, tomato: 1 } }, { dish: 'hotteok', need: { wheat: 2, acorn: 1 } },
    { dish: 'pumpkinsoup', need: { pumpkin: 3, wheat: 1 } }, { dish: 'bungeo', need: { wheat: 3, pumpkin: 1 } }, { dish: 'fruitbasket', need: { apple: 2, peach: 1, cherry: 2 } }, { dish: 'birthdaycake', need: { wheat: 2, strawberry: 2, cherry: 1 } }
  ]
};
export const DONATE_REWARD = 60, DINO_REWARD = 600;
/* 섬 별점: 점수를 넘으면 별이 늘고, 사람마다 한 번씩 선물을 받아요 */
export const STARS = [0, 40, 110, 220, 380];
export const POINTS = { house: 15, site: 40, bridge: 40, tree: 3, decor: 3, fence: .5, path: .3, field: 2, flower: 1, museum: 4 };
/* 상점에서 파는 씨앗과 묘목 */
export const SEEDS = { 's-carrot': 15, 's-strawberry': 20, 's-tomato': 25, 's-pumpkin': 40, ...SEASON_SEEDS, ...LONG_SEEDS, 't-apple': 80, 't-orange': 80, 't-peach': 100, 't-pine': 60, 't-cherry': 160 };
/* 만들기: 재료는 가방에서 바로 빠져요 */
/* 계절 작물의 씨앗은 그 계절에만 팔아요 */
export const inSale = (id) => { const c = ITEMS[id].crop; return !c || !CROPS[c].season || CROPS[c].season === NOW; };
export const RECIPES = {
  flowercrown: { tulip: 2, daisy: 1 }, acornhat: { acorn: 2, branch: 1 }, mushcap: { mushroom: 2 }, shellpin: { shell: 2 }, starpin: { starfish: 1, shell: 1 }, cherryband: { cherry: 2, branch: 1 }, crown: { crystal: 1, stone: 2 },
  pinwheel: { branch: 1, tulip: 1, daisy: 1 }, bouquet: { tulip: 1, daisy: 1, cosmos: 1 }, lantern: { conch: 1, branch: 1 }, balloon: { puffer: 1, branch: 1 },
  flowerpot: { tulip: 1, stone: 1 }, logstool: { branch: 2 }, campfire: { branch: 2, stone: 2 }, fruitbasket: { apple: 1, orange: 1, peach: 1 }, mushstool: { mushroom: 2, branch: 1 }, shelllamp: { shell: 2, stone: 1 }, fishbowl: { goldfish: 1, stone: 1 }, crystaltower: { crystal: 1, stone: 3 },
  bed: { branch: 3, daisy: 2 }, table: { branch: 2, stone: 1 }, chair: { branch: 2 }, bookshelf: { branch: 3, acorn: 1 }, rug: { tulip: 2, daisy: 2 }, bench: { branch: 2, stone: 1 }, lamppost: { branch: 1, stone: 1, shell: 1 }, scarecrow: { branch: 2, pumpkin: 1 }, fountain: { stone: 5, conch: 1 }, pumpkinlamp: { pumpkin: 1, branch: 1 },
  salad: { carrot: 1, tomato: 1 }, pumpkinsoup: { pumpkin: 2 }, strawcake: { strawberry: 2, peach: 1 }, juice: { apple: 1, orange: 1, peach: 1 }, jelly: { acorn: 3 }, grill: { mackerel: 1, branch: 1 }, bungeo: { crucian: 1, acorn: 1 }, muchim: { octopus: 1, orange: 1 }, yeonpo: { octopus: 1, mushroom: 1 }
};
Object.entries({ ...FURNITURE, ...STYLE }).forEach(([id, f]) => { if (f.make) RECIPES[id] = f.make; });
/* ---------- 솔방울 벌이 조절 ----------
   상점에서 받는 값 = 위의 price × 여기 숫자 (5개 단위로 맞춰요). 돈이 너무 잘 벌리면 낮추고, 너무 안 벌리면 높여요.
   원래 price는 worth에 남아요 (귀한 정도) */
export const PAY = 1 / 4;
const five = (n) => Math.max(5, Math.round(n / 5) * 5);
Object.values(ITEMS).forEach((it) => { if (!it.price) return; it.worth = it.price; it.price = five(it.worth * PAY); });
/* 요리 값: 재료를 그냥 파는 것보다 조금 비싸게 */
Object.assign(RECIPES, DISH_NEEDS, FARM_DISHES);
Object.entries(RECIPES).forEach(([id, need]) => { if (ITEMS[id].kind === 'food') ITEMS[id].price = five(Object.entries(need).reduce((t, [x, n]) => t + (ITEMS[x].price || ITEMS[x].cost) * n, 0) * 1.15 + 5); });
/* 전시할 수 있는 것: 요리는 직접 만든 것만 받아요 */
export const wingItems = (w) => (w === 'art' ? Object.keys(ART_ITEMS).filter((id) => !ITEMS[id].fake) : Object.keys(ITEMS).filter((id) => WINGS[w].kinds.includes(ITEMS[id].kind) && (ITEMS[id].kind !== 'food' || RECIPES[id])));
/* 물고기가 사는 수족관의 관 (aquakit.js의 hall과 같아요) */
export const FISH_HALL = { sea: '바다관', river: '민물관', pond: '민물관', reef: '산호관', deep: '심해관' };
export const takenBy = (f) => (f === 'museum' ? Object.keys(WINGS).flatMap(wingItems) : Object.keys(ITEMS).filter((id) => TOWN[f].takes.includes(ITEMS[id].kind)));
export const MEAL = { sec: 90, speed: 1.3 };     /* 요리를 먹으면 잠깐 빨라져요 */

/* 집: 텐트는 공짜, 조금만 모으면 바로 큰 집이 돼요 */
export const HOME = {
  levels: [{ name: '텐트', cost: 0 }, { name: '종이집', cost: 200, note: '집도 방도 커지고 창문이 두 개 생겨요', done: '방이 더 넓어졌어요' }, { name: '이층집', cost: 600, note: '1층이 훨씬 넓어지고, 계단으로 올라가는 2층 방이 생겨요', done: '집 안에 2층으로 가는 계단이 생겼어요' }],
  roof: ['#4FB38A', '#E8685C', '#5E9FDB', '#F2A33C', '#A98BE0', '#F39BB8', '#F7D25C', '#8FD6C4', '#3E5C9A', '#8A5A3C', '#5B6070', '#F3EDE0'],
  wall: ['#FFF4E2', '#FBE1D3', '#DCEBF7', '#E3F1D6', '#F7E7A9', '#E9DDF6', '#FFFDF6', '#F9C7D5', '#BFE8DC', '#D9CBB8', '#A9C3E8', '#B9BDCB'],
  door: ['#C97B3F', '#E8483C', '#3D8FD6', '#3FAE5A', '#8E6BD0', '#F58FB0', '#FFFDF6', '#F2B632', '#2F4A7A', '#59B8A2', '#4A3B38', '#8C4A2F'],
  names: { roof: ['초록', '빨강', '파랑', '주황', '보라', '분홍', '노랑', '민트', '남색', '초콜릿', '먹색', '하양'], wall: ['크림', '살구', '하늘', '연두', '노랑', '연보라', '하양', '분홍', '민트', '모래', '파랑', '돌색'], door: ['나무', '빨강', '파랑', '초록', '보라', '분홍', '하양', '노랑', '남색', '민트', '먹색', '밤색'] },
  /* 외관: 순서가 저장되니까 새 것은 끝에만 더해요. 모양은 homes.js. style 과 tile, ex 는 한 번 사면 언제든 다시 쓸 수 있고, paint 는 색 한 곳을 칠할 때마다 내요.
     tile: 지붕 무늬를 붙일 수 있는 디자인(목록이면 그 무늬만) · look: 견본 사진에 쓰는 [지붕, 벽, 문] */
  paint: 100,
  style: [
    { name: '종이집', cost: 0, tile: 1, look: [0, 0, 0] }, { name: '벽돌집', cost: 1200, tile: 1, look: [10, 0, 8] }, { name: '통나무집', cost: 1500, tile: 1, look: [0, 9, 1] }, { name: '버섯집', cost: 2000, tile: [0, 4, 5], look: [1, 0, 0] },
    { name: '등대집', cost: 2500, tile: 1, look: [1, 6, 2] }, { name: '한옥', cost: 3500, tile: 0, look: [10, 6, 0] }, { name: '과자집', cost: 4000, tile: 1, look: [5, 0, 0] }, { name: '동화 성', cost: 7000, tile: 0, look: [2, 6, 0] }
  ],
  tile: [{ name: '무늬 없음', cost: 0 }, ...['물방울', '줄무늬', '비늘 기와', '별', '하트', '체크'].map((name) => ({ name, cost: 300 }))],
  ex: [{ name: '창가 꽃상자', cost: 400 }, { name: '문 앞 등불', cost: 400 }, { name: '줄무늬 차양', cost: 500 }, { name: '담쟁이', cost: 500 }, { name: '삼각 깃발', cost: 400 }, { name: '알전구', cost: 800 }, { name: '수탉 풍향계', cost: 800 }, { name: '앞뜰 꽃밭', cost: 600 }, { name: '꽃 리스', cost: 300 }, { name: '디딤돌 길', cost: 300 }],
  /* 집 안: 벽지와 바닥, 방 크기 [가로, 세로], 가구 수 */
  paper: PAPERS, floor: FLOORS,
  /* 커튼 색과 방 조명은 공짜. h, s 는 [색, 세기] (하늘빛과 햇빛), out 은 방 바깥 색 */
  curtain: [{ c: '#F9C7D5', name: '분홍 커튼' }, { c: '#F7D774', name: '노랑 커튼' }, { c: '#8FC4EE', name: '하늘 커튼' }, { c: '#A5D18C', name: '연두 커튼' }, { c: '#C3ABEA', name: '보라 커튼' }, { c: '#E8685C', name: '빨강 커튼' }, { c: '#FFFDF6', name: '하얀 커튼' }, { c: '#5B6FA8', name: '남색 커튼' }],
  light: [
    { c: '#FFF3C4', name: '환한 조명', h: ['#FFFFFF', 2.1], s: ['#FFE9CC', 1.7], out: '#4B3A4F' }, { c: '#FFB96B', name: '노을 조명', h: ['#FFDDB8', 1.75], s: ['#FFB070', 1.9], out: '#5A3A3A' }, { c: '#F9B7CF', name: '벚꽃 조명', h: ['#FFDDE8', 1.95], s: ['#FFC2D2', 1.5], out: '#553A50' },
    { c: '#A9DCC4', name: '숲속 조명', h: ['#DDF7E2', 1.85], s: ['#E8F5B8', 1.4], out: '#2F4A44' }, { c: '#9CC8F2', name: '물빛 조명', h: ['#CFE6FF', 1.8], s: ['#BFE0FF', 1.3], out: '#2E4468' }, { c: '#5C67A8', name: '달밤 조명', h: ['#A9B4F0', 1.2], s: ['#FFD9A0', .95], out: '#20233F' }
  ],
  /* 단계마다 방 크기 [가로, 세로]. upper: 이층집의 2층 방. items: 한 층에 놓는 가구 수 */
  room: [[6, 5], [9, 6.4], [13, 7.4]], upper: [10, 6.4], items: 60,
  /* 이층집 다음에 하나씩 늘리는 방 (모양은 annex.js). way: 가는 길 · look: 처음 모습 */
  annexItems: 40,
  rooms: {
    b: { name: '지하 비밀방', short: '지하', cost: 6000, size: [9.6, 6.4], note: '1층 계단 밑에 비밀 문이 생겨요. 불을 끄면 숨은 그림이 빛나요', way: '1층 계단 밑의 보라색 비밀 문으로 들어가요', look: { paper: 'brick', floor: 1, light: 1 } },
    g: { name: '유리 온실', short: '온실', cost: 8000, size: [10, 6.4], note: '유리 너머로 진짜 날씨가 보여요. 10분마다 꽃 다섯 송이를 꺾을 수 있어요', way: '1층 왼쪽 벽의 유리 문으로 들어가요', look: { floor: 'grass' } },
    r: { name: '옥상 정원', short: '옥상', cost: 10000, size: [11, 7], note: '마을이 내려다보이고 밤에는 별이 떠요. 정자나 연못 같은 큰 장식도 놓을 수 있어요', way: '2층 왼쪽 벽의 사다리로 올라가요', look: { floor: 3 } }
  }
};
/* 집의 층들. part: '' 1층, '2' 2층, 나머지는 HOME.rooms의 방 */
export const planOf = (d, part) => (!part ? d : part === '2' ? d.up : d[part] || null);
export const withPlan = (d, part, o) => (!part ? { ...d, ...o } : { ...d, [part === '2' ? 'up' : part]: { ...planOf(d, part), ...o } });
export const plansOf = (d) => [['', '1층', d], ...(d.lv > 1 ? [['2', '2층', d.up]] : []), ...Object.entries(HOME.rooms).filter(([p]) => d[p]).map(([p, r]) => [p, r.short, d[p]])];
export const homeItems = (d) => [...d.items, ...d.up.items, ...Object.keys(HOME.rooms).flatMap((p) => (d[p] ? d[p].items : []))];
/* 새로 만든 방의 첫 모습 */
export const newPlan = (p) => { const l = HOME.rooms[p].look, at = (list, v) => (typeof v === 'string' ? list.findIndex((q) => q.id === v) : v || 0); return { paper: at(PAPERS, l.paper), floor: at(FLOORS, l.floor), curtain: 0, light: l.light || 0, items: [] }; };
/* 주말 대회. 어느 날 무엇을 하는지는 투표로 정해요 (weekend.js) · best: 서로 다른 몇 가지의 크기를 더하는지 · rank: 1·2·3등 솔방울 · cup: 우승 트로피 · gift: 기록을 다 채우거나 문제를 다 풀면 받는 기념품(처음 한 번)
   잡는 대회의 점수는 mm로 세고, 퀴즈(quiz)는 점수 × 1000 + 빠르기예요 (quiz.js). 대회는 토요일과 일요일에만, 점수는 99999까지 올릴 수 있어요 (design/supabase-contest.sql) */
const quizText = (s) => `${Math.floor(s / 1000)}점`;
export const CONTEST = {
  rank: [500, 300, 200], join: 150, waters: ['river', 'sea', 'pond', 'deep'],
  fish: { name: '낚시 대회', short: '낚시', about: '정해진 물에서 큰 물고기 세 가지를 낚아요', best: 3, host: 'penguin', cup: 'fishcup', gift: 'rodrack', icon: 'carp', text: (s) => `${(s / 10).toFixed(1)}cm` },
  bug: { name: '곤충 대회', short: '곤충', about: '서로 다른 곤충 다섯 가지를 잡아요', best: 5, host: 'bunny', cup: 'bugcup', gift: 'bugcase', icon: 'swallowtail', text: (s) => `${s.toLocaleString('ko-KR')}mm` },
  hist: { name: '한국사 퀴즈', short: '한국사', about: '우리 역사 문제 열 개를 풀어요', quiz: 1, host: 'turtle', cup: 'histcup', gift: 'palacescreen', icon: 'histcup', text: quizText },
  word: { name: '우리말 겨루기', short: '우리말', about: '맞춤법, 예쁜 우리말, 속담 열 문제를 풀어요', quiz: 1, host: 'rooster', cup: 'wordcup', gift: 'hangulblocks', icon: 'hangulblocks', text: quizText },
  shade: { name: '그림자 맞히기', short: '그림자', about: '그림자만 보고 무엇인지 맞혀요', quiz: 1, host: 'cat', cup: 'shadecup', gift: 'shadowlamp', icon: 'shadowlamp', text: quizText }
};
export const NOTE_COLORS = ['#FFF3B8', '#FFD9DF', '#D8ECFA', '#DDF2D0', '#E9DDF6'];
export const TEXT = { name: 8, post: 100, chat: 40, letter: 200 };
export const EMOTES = [['hi', '안녕!'], ['like', '좋아!'], ['haha', '하하하!'], ['party', '축하해!'], ['dance', '둠칫둠칫']];

/* 귀한 정도: 나올 확률(아래 pick과 relics.js의 숫자)을 이만큼 거듭제곱해요. 1이면 적힌 그대로, 클수록 귀한 것이 더 드물어요 */
export const RARITY = 1.5;
/* 땅에서 돋아나는 것들: 구역마다 최대 개수와 다시 나는 시간(초). 섬 전체에 한꺼번에 많아야 24개예요 */
export const WILD = {
  beach: { max: 4, every: 200, pick: [['shell', 56], ['conch', 24], ['seaglass', 18], ['coralpiece', 12], ['starfish', 9], ['pearl', 2]] },
  forest: { max: 4, every: 200, pick: [['mushroom', 45], ['acorn', 50], ['chestnut', 20], ['feather', 18], ['pinemushroom', 4]] },
  meadow: { max: 4, every: 200, pick: [['tulip', 50], ['daisy', 50]] },
  east: { max: 4, every: 200, pick: [['cosmos', 60], ['tulip', 20], ['daisy', 20]] },
  dig: { max: 2, every: 600, pick: [['sparkle', 1]] },      /* 반짝이는 땅: 삽으로 파면 화석과 공룡 뼈가 나와요 */
  bug: { max: 3, every: 150, contest: { max: 5, every: 10 }, pick: BUGS },   /* contest: 곤충 대회 날 */
  ruin: { max: 1, every: 720, pick: [['mound', 1]] },       /* 옛 터: 삽으로 파면 한국사 유물 */
  chest: { max: 1, every: 720, pick: [['oldbox', 1]] },    /* 낡은 궤짝: 근현대사 */
  sprout: { max: 1, every: 720, pick: [['pouch', 1]] },     /* 모종 주머니: 식물원 꽃과 나무 */
  flake: { max: 3, every: 120, when: 'snow', pick: Object.entries(FLAKES).map(([id, f]) => [id, f.luck]) },    /* 눈 결정: 눈 오는 날에만 */
  stardust: { max: 3, every: 90, when: 'meteor', pick: [['stardust', 1]] }      /* 별 조각: 별똥별이 쏟아지는 밤에만 */
};
export const REGROW = { tree: 15 * 60, pine: 5 * 60, rock: 15 * 60 };   /* 초 */

/* size: 저장된 값(cap)마다 실제 칸 수. 전에 주머니를 산 사람도 그대로 늘어나요 */
export const BAG = { start: 16, stack: 10, size: { 16: 40, 24: 60, 36: 80 } };
/* 집 보관 상자의 칸 수: 텐트, 종이집, 이층집. 집에서 주인만 열 수 있어요 (bag.js의 box) */
export const BOX = [40, 80, 120];
/* 곰실 상점: 도구. 나머지 물건은 goods.js에서 cost가 있는 것들이에요 */
export const SHOP = [
  { id: 'bag1', name: '가방 주머니', price: 250, note: '가방이 40칸에서 60칸으로 늘어나요.', has: (s) => s.cap >= 24, buy: (s) => { s.cap = 24; } },
  { id: 'bag2', name: '큰 가방 주머니', price: 900, note: '가방이 80칸으로 늘어나요.', need: (s) => s.cap >= 24, has: (s) => s.cap >= 36, buy: (s) => { s.cap = 36; } },
  { id: 'shoes', name: '골판지 운동화', price: 350, note: '걸음이 더 빨라져요.', has: (s) => s.shoes, buy: (s) => { s.shoes = 1; } },
  { id: 'rod2', name: '좋은 낚싯대', price: 600, note: '당길 시간이 길어지고, 귀한 물고기가 더 잘 물어요.', need: (s) => s.rod >= 1, has: (s) => s.rod >= 2, buy: (s) => { s.rod = 2; } }
];
export const BRIDGE_COST = 600;      /* 섬 친구들이 다 같이 모아요. design/supabase-island.sql의 600과 같아야 해요 */

/* 차례로 하나씩 보여주는 할 일. need가 있으면 그만큼 세요 */
export const GOALS = [
  { id: 'office', text: '마을사무소에 들어가 입주 신고하기', reward: 50 },
  { id: 'home', text: '마음에 드는 곳에 텐트 치기', reward: 100 },
  { id: 'fruit', text: '나무를 흔들어 과일 3개 줍기', need: 3, reward: 100 },
  { id: 'sell', text: '곰실 상점에 들어가 물건 팔기', reward: 100 },
  { id: 'farm', text: '꾸미기에서 밭을 일구고 씨앗 심기', reward: 100 },
  { id: 'craft', text: '만들기로 아무거나 하나 만들기', reward: 100 },
  { id: 'pet', text: '메뉴에서 반려동물 데려오기', reward: 100 },
  { id: 'move', text: '꾸미기에서 나무 한 그루 옮겨 심기', reward: 100 },
  { id: 'post', text: '광장 게시판에 글 남기기', reward: 100 },
  { id: 'rod', text: '강가의 뒤뚱에게 낚싯대 받기', reward: 50 },
  { id: 'fish', text: '물고기 한 마리 낚기', reward: 150 },
  { id: 'town', text: '사무소에서 마을 사업에 솔방울 보태기', reward: 150 },
  { id: 'donate', text: '박물관이나 수족관에 하나 기증하기', reward: 200 },
  { id: 'bridge', text: '다 같이 동쪽 다리 놓기', reward: 200 },
  { id: 'sheep', text: '다리 건너 몽글 만나기', reward: 300 },
  { id: 'study', text: '박물관 역사관에서 도장 하나 받기', reward: 200 },
  { id: 'relic', text: '흙무더기 옛 터를 파서 유물 찾기', reward: 150 },
  { id: 'kitchen', text: '요리를 만들어 식품관에 전시하기', reward: 200 },
  { id: 'garden', text: '식물원에서 자라는 식물에 물 주기', reward: 150 },
  { id: 'dino', text: '공룡 뼈를 다 모아 화석관에 세우기', reward: 500 }
];

/* 건물을 지키는 친구들 (그림은 js/villagers.js) */
export const KEEPERS = {
  squirrel: { name: '다람', height: 1.75, pitch: 820 }, turtle: { name: '느루', height: 1.75, pitch: 260 }, turtle2: { name: '바루', height: 1.7, pitch: 480 }, hedgehog: { name: '도치', height: 1.6, pitch: 380 },
  weasel: { name: '족자비', height: 1.82, pitch: 560 }, owl: { name: '부엉', height: 1.75, pitch: 300 }, capybara: { name: '둥실', height: 1.7, pitch: 230 }, beaver: { name: '뚝딱', height: 1.65, pitch: 520 }, rooster: { name: '새벽', height: 1.8, pitch: 640 }, mole: { name: '두둑', height: 1.72, pitch: 360 }, fox: { name: '눈송', height: 1.75, pitch: 700 }
};
/* 마을사무소에서 처음 만났을 때 */
export const MOVE_IN = ['종이섬 마을사무소에 오신 걸 환영해요! 저는 다람이에요. 콩!', '입주 신고서에 도장 쾅! 텐트랑 삽, 물뿌리개를 드릴게요.', '텐트는 섬 어디든 마음에 드는 곳에 칠 수 있어요. 바닥이 초록색이면 되고, 빨간색이면 안 돼요!'];
export const MOVE_IN_LATE = ['종이섬 마을사무소에 오신 걸 환영해요! 저는 다람이에요. 콩!', '벌써 텐트를 치셨네요? 정말 빨라요!', '입주 신고서에 도장 쾅! 삽이랑 물뿌리개를 드릴게요.'];
/* 사무소에 날마다 세 가지씩 올라오는 부탁: [물건, 개수, 솔방울, 부탁한 친구]. 상점에 파는 것보다 두 배 넘게 줘요 */
export const ERRANDS = [
  ['apple', 3, 130, 'bunny'], ['orange', 3, 130, 'penguin'], ['peach', 2, 130, 'bunny'], ['shell', 3, 140, 'cat'], ['conch', 1, 110, 'hedgehog'], ['mushroom', 2, 130, 'cat'], ['acorn', 4, 130, 'squirrel'], ['branch', 3, 80, 'bear'], ['stone', 3, 100, 'turtle'],
  ['tulip', 3, 120, 'bunny'], ['daisy', 3, 120, 'cat'], ['carrot', 2, 160, 'bunny'], ['strawberry', 2, 180, 'hedgehog'], ['tomato', 2, 200, 'bear'], ['minnow', 1, 70, 'cat'], ['crucian', 1, 110, 'penguin'], ['mackerel', 1, 100, 'cat'], ['jelly', 1, 170, 'squirrel'], ['juice', 1, 220, 'turtle'], ['grill', 1, 170, 'penguin']
];
/* 날짜로 정해지는 것들: 모두에게 같은 날 같은 것이 나와요 */
const dayNumber = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
export const today = () => String(dayNumber());
const roll = (n) => { let t = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B); t ^= t >>> 13; t = Math.imul(t, 0xC2B2AE35); return (t ^ (t >>> 16)) >>> 0; };
export const errands = () => { const pool = ERRANDS.slice(), out = []; for (let i = 0; i < 3; i++) out.push(pool.splice(roll(dayNumber() * 7 + i) % pool.length, 1)[0]); return out; };
/* 오늘 곰실이 두 배로 사는 물건 */
const HOT = ['apple', 'orange', 'peach', 'acorn', 'mushroom', 'shell', 'conch', 'tulip', 'daisy', 'stone', 'crucian', 'mackerel', 'carrot', 'strawberry', 'tomato'];
export const hot = () => HOT[roll(dayNumber() * 3 + 1) % HOT.length];
export const priceOf = (id) => (ITEMS[id].price || 0) * (hot() === id ? 2 : 1);
/* 오늘의 반값: 가구 세 가지가 날마다 바뀌어요 */
const SALE = Object.keys(FURNITURE).filter((id) => FURNITURE[id].cost && !FURNITURE[id].lux && !FURNITURE[id].home);
export const onSale = () => { const pool = SALE.slice(), out = []; for (let i = 0; i < 3; i++) out.push(pool.splice(roll(dayNumber() * 11 + i) % pool.length, 1)[0]); return out; };
export const costOf = (id) => (onSale().includes(id) ? Math.ceil(ITEMS[id].cost / 20) * 10 : ITEMS[id].cost);

/* 주민: 이름과 목소리는 생일 마을 친구들과 같아요 (js/config.js의 VILLAGERS) */
export const RESIDENTS = {
  owl: { room: 'observatory', at: [-2.6, -1.9], first: ['부엉. 어서 오게. 별지기 부엉이라네.', '나는 낮에 졸리고 밤에 또렷하지. 자네는 어느 쪽인가?', '맑은 밤에 저 망원경을 들여다보게. 별과 별을 이으면 하늘에 그림이 나타난다네.'],
    chat: [['같은 밤이라도 자정이 지나면 다음 계절의 별이 떠오른다네. 부엉.'], ['별빛은 아주 오래전에 떠난 편지라네. 이제야 도착한 게지.'], ['별똥별이 쏟아지는 밤에는 섬에 별 조각이 떨어진다네. 서둘러 줍게나.'], ['북두칠성을 못 찾겠으면 국자를 떠올리게. 배고플 때 더 잘 보인다네.'], ['구름 낀 밤은 별이 이불을 덮은 거라네. 깨우지 말게.']] },
  capybara: { room: 'spa', at: [-4.55, -2], first: ['...어서 와요오. 온천지기 둥실이에요오.', '머리 위 귤이요오? 안 떨어져요오. 급하게 안 움직이거든요오.', '물이 딱 좋아요오. 들어가서 가만히 있으면 돼요오. 그게 다예요오.'],
    chat: [['급한 일이요오? 온천에는 그런 거 없어요오.'], ['눈 오는 날 온천이 제일이에요오. 머리는 시원하고 몸은 따끈하고오.'], ['친구랑 같이 들어가면 물이 더 따뜻해지는 것 같아요오.'], ['바나나우유는 목욕하고 나서 마셔야 해요오. 법은 아닌데 법이에요오.'], ['귤은... 계산이 끝나면 먹을 거예요오. 언제 끝날지는 몰라요오.']] },
  beaver: { room: 'workshop', at: [0, -1.9], first: ['뚝딱뚝딱! 어서 와! 목수 뚝딱이야!', '나뭇가지를 가져오면 판자로 켜 줄게. 꽃을 가져오면 물감으로 갈아 줄게.', '물감이 있으면 집에 있는 가구를 새로 칠할 수 있어. 붓질은 네가 하는 거야!'],
    chat: [['좋은 판자는 냄새부터 달라. 킁킁. 이건 소나무!'], ['이빨이 연장이라 잃어버릴 일이 없어. 뚝딱!'], ['검정 물감은 오징어 먹물이야. 세 통이나 나와!'], ['숲속 카페 가구 봤어? 판자만 있으면 다 만들 수 있어!'], ['다리 공사할 때 나도 부르지. 댐이라면 자신 있는데!']] },
  rooster: { room: 'ranch', at: [-5.6, -2.15], first: ['꼬끼오! 어서 와! 목장지기 새벽이야!', '여기서는 닭이랑 양이랑 젖소를 키울 수 있어. 한 사람이 세 마리까지!', '건초나 밭에서 키운 걸 먹이면 얼마 뒤에 달걀, 양털, 우유를 줘. 자주 쓰다듬어 주면 더 많이 준다니까!'],
    chat: [['해보다 먼저 일어나는 게 내 일이야. 꼬끼오!'], ['건초보다 네가 키운 채소를 더 좋아해. 표정이 달라져!'], ['양털은 깎아 줘야 양도 시원해. 미안해하지 마!'], ['친구네 동물도 쓰다듬어 줘. 걔네도 기다리거든.'], ['내가 달걀을 낳냐고? 난 수탉이야! 흠흠.'], ['친해진 닭은 아주 가끔 황금알을 낳아. 나도 딱 두 번 봤어!']] },
  bear: { room: 'shop', at: [0, -1.9], first: ['어서 와! 난 상점을 하는 곰실이라고 해.', '섬에서 주운 건 뭐든 가져와. 솔방울로 바꿔 줄게!', '씨앗이랑 묘목도 팔아. 밭을 일궈서 키워 봐!'],
    chat: [['꿀은 안 팔아. 내가 다 먹거든. 히히.'], ['날마다 두 배로 사는 물건이 달라. 매일 들러 봐!'], ['반값 가구는 날마다 세 가지씩 바뀌어. 오늘 건 봤어?'], ['리미티드는 온 섬에 딱 하나뿐이야. 망설이면 늦는다?'], ['황금 용을 진열대에 올리느라 허리 나갈 뻔했어. 얼른 누가 데려가 줘...'], ['벽지는 한 번 사면 계속 쓸 수 있어. 오늘은 별, 내일은 구름!'], ['친구 밭에 물을 주면 친구가 정말 좋아할걸? 풍작이 될 확률이 확 올라!'], ['풍작이면 다섯 개나 열린대. 금빛 별이 반짝이면 풍작이야!'], ['다 익은 밭은 얼른 거둬. 누가 서리해 갈지도 몰라. 난 아니야!'], ['다리가 놓이면 손님이 더 많아지겠지?']] },
  squirrel: { room: 'office', at: [0, -1.7], chat: [['섬은 다 같이 꾸미는 거예요. 길도 깔고 꽃도 심어 보세요!'], ['집 지을 자리에 나무가 있어도 괜찮아요. 저절로 뽑혀요!'], ['문 옆 빨간 우체통 보셨어요? 친구에게 편지랑 선물을 보낼 수 있어요!'], ['도장을 하도 찍었더니 손목이 튼튼해졌어요. 콩!']] },
  turtle: { room: 'museum', at: [0, -2.2], first: ['허허... 어서 오게나. 난 관장 느루일세.', '여긴 섬에서 찾은 귀한 것들을 모아 두는 곳이지.', '땅에서 반짝이는 곳을 삽으로 파면 화석이 나온다네. 기증해 주면 자네 이름을 적어 두겠네.'],
    chat: [['화석은 하루아침에 안 만들어진다네. 나도 그렇고.'], ['천천히 보게나. 서두르면 놓치는 게 많아.'], ['미술관에 가 봤는가? 로비 오른쪽 끝 문일세. 그림은 빈자리도 그림의 일부라네.'], ['족자비 그 친구, 그림 보는 눈은 좋은데 파는 입이 더 좋아서 탈일세.'], ['가짜를 사도 부끄러워 말게. 나도 이백 년 전에 한 번 속았다네.']] },
  turtle2: { room: 'aquarium', at: [0, -2.2], first: ['안녕! 난 느루 형 동생, 바루야. 형보다 0.1초 빨라!', '물고기를 데려오면 여기서 편하게 살게 해 줄게. 이름표에 네 이름도 적어 줄 거야.'],
    chat: [['낙지는 유리병 뚜껑도 연대. 그래서 뚜껑에 테이프 붙였어.'], ['개구리도 받아! 수영은 잘하니까.'], ['관을 넷으로 나눴어! 왼쪽 문은 민물관, 오른쪽 문은 산호관, 바닷속 길 끝은 심해관이야.'], ['가운데 아치문으로 들어가 봐! 바닷속을 걸을 수 있어. 유리 방 바닥의 둥근 문은 심해관으로 이어져!'], ['바다 수조는 고래상어랑 쥐가오리, 백상아리까지 같이 살 만큼 넓어. 아직 비었으면... 부탁해!'], ['불을 낮춰 놨어. 그래야 해파리 등이 예쁘거든.'], ['긴 의자에 앉아 봤어? 수조가 눈앞 가득 펼쳐져! 난 거기서 낮잠을... 아니, 근무를 해.'], ['민물관 연못 수조는 위가 안 보일 만큼 높지? 개구리들이 층마다 나눠 살아.'], ['심해관은 일부러 제일 어둡게 했어. 그래야 빛나는 물고기가 잘 보이거든. 난 안 무서워. 진짜야!'], ['요즘 처음 보는 물고기가 마흔 가지나 나타났대! 낚싯대 챙겼어?'], ['서쪽 끝 바다에는 깊은 바다 친구들이, 다리 건너 바다에는 산호 친구들이 살아.']] },
  hedgehog: { room: 'cafe', at: [0, -1.7], first: ['...어서 와. 도치야. 차 마실래?', '...솔방울 차. 마시면 몸이 가벼워져.'],
    chat: [['...오늘 바람 좋더라.'], ['...단골 되면 쿠키 줄게. 아마도.'], ['...혼자 조용히 있어도 괜찮아. 여긴 그런 곳이야.']] },
  bunny: { first: ['깡충! 난 과수원지기 토밍이야.', '나무 앞에 서서 흔들면 과일이 떨어져. 15분쯤 지나면 다시 열려!'],
    chat: [['복숭아가 사과보다 비싸게 팔려. 비밀이야!'], ['나무를 옮겨 심어도 열매는 그대로 열려. 신기하지?'], ['당근 심었어? 진짜? 언제 다 자라?'], ['다리 건너에는 체리가 열린대. 먹어 보고 싶다...'], ['설아 생일 잔치 때 뛰느라 다리가 아직도 아파. 깡충!']] },
  penguin: { first: ['펭! 새로 온 친구구나? 난 낚시꾼 뒤뚱이야.', '이 낚싯대 줄게. 물에 비친 그림자 가까이 가서 던져 봐.', '찌가 톡톡 할 땐 참고, 쑥 들어가면 그때 당기는 거야. 펭!'],
    chat: [['강, 연못, 바다마다 사는 물고기가 달라. 펭!'], ['서쪽 끝 바다는 아주 깊어. 이상하게 생긴 애들이 산대. 펭!'], ['다리 건너 동쪽 바다엔 산호가 있어. 알록달록해. 펭!'], ['그림자가 엄청 크면... 두근두근하지 않아? 펭!'], ['성급하게 당기면 다 도망가. 쑥! 할 때까지 기다려.'], ['참돔은 나도 딱 한 번 봤어. 펭...']] },
  cat: { first: ['냐옹. 난 숲에서 낮잠 자는 치즈야.', '바위를 두드리면 돌이 나와. 아주 가끔 반짝이는 것도 나온다냥.'],
    chat: [['버섯은 그늘에서 자란다냥.'], ['소나무를 흔들면 솔방울이 떨어질 때가 있어.'], ['생일 마을 트리가 여기 소나무보다 크더라. 냐옹.']] },
  sheep: { first: ['메에~ 다리가 놓였구나! 얼마 만의 손님이야!', '여긴 꽃들판이야. 체리도 따고 코스모스도 꺾어 가렴.'],
    chat: [['풍차 방앗간에서 대회를 해! 재료를 받아서 주문을 완성하면 돼. 메에~'], ['하루 1등은 다음 날 풍차에서 상품을 받아 가렴.'], ['풍차 옆이 제일 시원해. 메에~'], ['이쪽 바위에선 종이 수정이 더 잘 나온대.'], ['코스모스는 여기서만 피어. 몽글몽글하지?']] }
};

/* ---------- 처음 온 사람에게 하는 인사 (캐릭터를 고르기 전에 한 번) ---------- */
export const HELLO = {
  title: '종이섬에 온 걸 환영해요!', newyear: '새해 복 많이 받으세요! 종이섬에 온 걸 환영해요', xmas: '메리 크리스마스! 종이섬에 온 걸 환영해요',
  icons: ['tent', 'apple', 'rod', 'coin'],
  lines: ['여기는 친구들과 함께 가꾸는 작은 섬이에요.', '마음에 드는 자리에 집을 짓고, 과일을 줍고, 물고기도 낚아 보세요.', '캐릭터를 고르면 기록이 저절로 남아서, 다음에 와도 이어서 놀 수 있어요.']
};
