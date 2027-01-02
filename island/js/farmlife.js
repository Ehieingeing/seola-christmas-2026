/* 시골살이 묶음: 섞인 꽃, 계절 작물, 그 작물로 만드는 요리, 목장 동물과 양털 물건, 주민 방 선물. 목록만 있고 모양과 움직임은 다른 파일에 있어요
   (모양 furniture5.js · 그림 farmart.js · 꽃 섞기 blossom.js · 목장 ranch.js · 주민 방 guests.js) */
import { FURNITURE, STYLE, G } from './goods.js';

/* ---------- 섞인 꽃 12가지 ----------
   내가 심은 꽃 두 송이가 나란히 있으면 다음 날 사이에 새 꽃이 피어요. c 꽃잎 색, mid 가운데 색, from 부모, 값은 귀한 정도 */
const mixed = (rows) => Object.fromEntries(Object.entries(rows).map(([id, [name, price, c, mid, from, note]]) => [id, { name, kind: 'mix', price, c, mid, from, shape: /tulip$/.test(id) ? 'tulip' : /daisy$/.test(id) ? 'daisy' : 'cosmos', note }]));
export const MIXED = mixed({
  yellowtulip: ['노란 튤립', 70, '#FFD23F', '#F2A93B', ['tulip', 'tulip'], '빨간 튤립 둘이 소곤소곤하더니 노란 꽃이 피었어요.'],
  bluedaisy: ['하늘 데이지', 70, '#8FC7F2', '#FFE27A', ['daisy', 'daisy'], '맑은 날 하늘을 한 조각 오려 붙인 것 같아요.'],
  orangecosmos: ['주황 코스모스', 110, '#F7944A', '#FFE27A', ['cosmos', 'cosmos'], '해 질 무렵 바람을 좋아해요.'],
  stripetulip: ['줄무늬 튤립', 90, '#FFB3C6', '#FFFDF6', ['daisy', 'tulip'], '분홍 바지에 하얀 줄무늬! 멋쟁이 꽃이에요.'],
  purpletulip: ['보라 튤립', 130, '#9B6FD6', '#C9A6F0', ['cosmos', 'tulip'], '임금님이 좋아하던 색이래요.'],
  pinkdaisy: ['분홍 데이지', 120, '#F79CC0', '#FFE27A', ['cosmos', 'daisy'], '좋아한다, 좋아한다, 좋아한다!'],
  nighttulip: ['밤하늘 튤립', 260, '#3B3B6B', '#8C86C9', ['purpletulip', 'purpletulip'], '까만 것 같지만 자세히 보면 깊은 밤 색이에요.'],
  violetdaisy: ['보라 데이지', 240, '#A98BE0', '#FFE27A', ['bluedaisy', 'pinkdaisy'], '하늘색과 분홍색이 만나면 무슨 색? 정답은 이 꽃!'],
  sunsetcosmos: ['노을 코스모스', 260, '#F0697F', '#FFC24D', ['orangecosmos', 'yellowtulip'], '꽃잎 끝으로 갈수록 노을이 번져요.'],
  bluetulip: ['파란 튤립', 300, '#4E8FE0', '#BFE0F5', ['bluedaisy', 'purpletulip'], '세상에 없던 색이 종이섬에 피었어요.'],
  rainbowtulip: ['무지개 튤립', 900, '#F58FB0', '#FFFDF6', ['bluetulip', 'sunsetcosmos'], '꽃잎마다 색이 달라요. 비 온 뒤보다 더 예뻐요!'],
  stardaisy: ['별밤 데이지', 900, '#2F3B78', '#FFE27A', ['nighttulip', 'violetdaisy'], '밤이 되면 꽃잎에서 별이 반짝여요. 진짜예요.']
});
export const WILD_FLOWERS = ['tulip', 'daisy', 'cosmos'];
const pairKey = (a, b) => [a, b].sort().join('+'), PAIRS = Object.fromEntries(Object.entries(MIXED).map(([id, m]) => [pairKey(...m.from), id]));
/* 두 꽃을 섞으면 나오는 꽃. 정해지지 않은 짝이면 둘 중 하나가 한 송이 더 피어요 (n은 아무 숫자) */
export const mixOf = (a, b, n) => PAIRS[pairKey(a, b)] || (n % 2 ? a : b);
export const isNewMix = (a, b) => !!PAIRS[pairKey(a, b)];
/* near 이만큼 가까이 심어야 짝 · wet, dry 전날 물을 줬을 때와 안 줬을 때 필 확률(%) · max 하루에 피는 수 */
export const MIX = { near: 1.6, wet: 85, dry: 30, max: 4 };

/* radish 칸에는 대파가 자라요. 처음에는 무였는데, 무는 순무 장수(turnip.js)에게서만 사기로 해서 바꿨어요. 이름표만 바꿔서 서버와 친구들 가방은 그대로예요 */
/* ---------- 계절 작물 8가지: 씨앗은 그 계절에만 팔아요. sec는 design/supabase-farmlife.sql의 값과 같아야 해요 ---------- */
export const SEASON_CROPS = { radish: { sec: 900, season: 'winter' }, spinach: { sec: 720, season: 'winter' }, potato: { sec: 1200, season: 'spring' }, pea: { sec: 900, season: 'spring' }, corn: { sec: 1500, season: 'summer' }, watermelon: { sec: 2400, season: 'summer' }, sweetpotato: { sec: 1500, season: 'autumn' }, peanut: { sec: 1200, season: 'autumn' } };
export const SEASON_SEEDS = { 's-radish': 20, 's-spinach': 15, 's-potato': 25, 's-pea': 20, 's-corn': 30, 's-watermelon': 50, 's-sweetpotato': 30, 's-peanut': 25 };
/* ---------- 천천히 자라는 작물 12가지: 오래 걸릴수록 비싸게 팔려요. day는 하루에 살 수 있는 씨앗 개수예요 (없으면 마음껏). sec는 design/supabase-crops.sql의 값과 같아야 해요 ---------- */
export const LONG_CROPS = {
  lettuce: { sec: 300 }, eggplant: { sec: 2400 }, onion: { sec: 3600 }, grape: { sec: 7200, day: 8 }, napa: { sec: 10800, day: 6, season: 'winter' }, asparagus: { sec: 10800, day: 6, season: 'spring' }, chamoe: { sec: 10800, day: 6, season: 'summer' }, beet: { sec: 10800, day: 6, season: 'autumn' },
  blueberry: { sec: 14400, day: 5 }, pineapple: { sec: 28800, day: 3 }, melon: { sec: 43200, day: 3 }, ginseng: { sec: 86400, day: 2 }
};
export const LONG_SEEDS = { 's-lettuce': 5, 's-eggplant': 55, 's-onion': 65, 's-grape': 100, 's-napa': 115, 's-asparagus': 115, 's-chamoe': 115, 's-beet': 115, 's-blueberry': 140, 's-pineapple': 200, 's-melon': 270, 's-ginseng': 450 };
const GROWS = { ...SEASON_CROPS, ...LONG_CROPS };
const VEG = {
  lettuce: ['상추', 40, '뜯고 나면 또 나고, 뜯고 나면 또 나요.'], eggplant: ['가지', 260, '보라색 옷에 초록 모자. 섬에서 제일 멋쟁이예요.'], onion: ['양파', 320, '까도 까도 또 나와요. 괜히 눈물도 나요.'], grape: ['포도', 480, '한 알만 먹어야지 하다가 한 송이를 다 먹어요.'],
  napa: ['배추', 560, '속이 꽉 찼어요. 김장하는 날이 기다려져요.'], asparagus: ['아스파라거스', 560, '땅에서 연필처럼 쏙쏙 올라와요.'], chamoe: ['참외', 560, '하얀 줄무늬가 또렷할수록 달아요.'], beet: ['비트', 560, '썰면 손까지 빨갛게 물들어요.'],
  blueberry: ['블루베리', 680, '알마다 작은 왕관을 썼어요.'], pineapple: ['파인애플', 960, '겉은 까칠까칠, 속은 새콤달콤!'], melon: ['멜론', 1280, '그물 옷을 촘촘히 입을수록 향이 좋아요.'], ginseng: ['인삼', 2000, '하루를 꼬박 기다려서 만난 귀한 뿌리예요.'],
  radish: ['대파', 90, '겨울 대파는 추울수록 달아져요. 국에도 송송, 김치로도 쏙!'], spinach: ['시금치', 75, '추위를 이겨 내서 힘이 세요. 불끈!'],
  potato: ['감자', 110, '흙을 파 보면 보물찾기처럼 줄줄이 나와요.'], pea: ['완두콩', 90, '한 집에 여섯 쌍둥이가 살아요.'],
  corn: ['옥수수', 140, '수염이 길수록 알이 많대요. 에헴.'], watermelon: ['수박', 240, '통통 두드려서 맑은 소리가 나면 잘 익은 거예요.'],
  sweetpotato: ['고구마', 140, '줄기를 당기면 식구가 모두 따라 나와요.'], peanut: ['땅콩', 115, '땅콩은 정말로 땅속에서 열려요.']
};
export const spanText = (sec) => { const m = Math.max(1, Math.ceil(sec / 60)), h = Math.floor(m / 60); return h ? `${h}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`; };
const CROP_ITEMS = Object.fromEntries(Object.entries(VEG).flatMap(([id, [name, price, note]]) => [[id, { name, kind: 'crop', price, season: GROWS[id].season, note }], [`s-${id}`, { name: `${name} 씨앗`, kind: 'seed', crop: id, note: `밭에 심으면 ${spanText(GROWS[id].sec)} 뒤에 자라요.` }]]));

/* ---------- 요리: [이름, 설명, 재료]. 값은 data.js에서 재료 값에 맞춰요 ---------- */
const DISH = {
  kkakdugi: ['대파김치', '알싸하고 달큰해요. 밥도둑이 들었어요!', { radish: 2, pepper: 1, shrimp: 1 }],
  spinachnamul: ['시금치나물', '조물조물 무쳐서 참기름 한 방울.', { spinach: 2, bean: 1 }],
  gamjajeon: ['감자전', '가장자리 바삭, 가운데는 쫀득!', { potato: 2, flour: 1 }],
  cornbutter: ['옥수수 치즈구이', '치즈가 지글지글. 숟가락으로 푹푹 떠먹어요.', { corn: 2, milk: 1 }],
  gungoguma: ['군고구마', '호호 불어서 반으로 나누면 노란 속이 짜잔!', { sweetpotato: 2, branch: 1 }],
  peasoup: ['완두콩 수프', '초록 호수에 우유 구름이 떴어요.', { pea: 2, milk: 1 }],
  subakhwachae: ['수박화채', '수박이 그릇이에요. 국물까지 후루룩!', { watermelon: 1, milk: 1, cherry: 1 }],
  peanutcandy: ['땅콩강정', '오도독오도독. 명절에는 이게 빠지면 섭섭해요.', { peanut: 2, rice: 1 }],
  omelet: ['오믈렛', '노란 이불 속에 시금치가 숨어 있어요.', { egg: 3, milk: 1, spinach: 1 }],
  custard: ['달걀 푸딩', '탱글! 숟가락을 대면 춤을 춰요.', { egg: 2, milk: 1 }]
};
export const FARM_DISHES = Object.fromEntries(Object.entries(DISH).map(([id, d]) => [id, d[2]]));

/* ---------- 목장 동물: cost 데려오는 값 · every 먹이를 먹고 나서 나올 때까지(초) · item, n 나오는 것과 개수 · looks 고를 수 있는 모습 ---------- */
export const ANIMALS = {
  hen: { name: '닭', cost: 800, every: 2 * 3600, item: 'egg', n: 2, cry: '꼬꼬댁!', verb: '달걀 줍기', looks: ['하얀 닭', '갈색 닭', '얼룩 닭'], names: ['꼬꼬', '콩이', '달걀이', '병아리'], note: '두 시간마다 달걀 두 개를 낳아요. 아주 가끔 황금알도 낳아요.' },
  sheep: { name: '양', cost: 1500, every: 5 * 3600, item: 'wool', n: 2, cry: '메에에~', verb: '양털 깎기', looks: ['하얀 양', '까만 양', '분홍 양'], names: ['뭉게', '솜이', '보들이', '구름이'], note: '다섯 시간마다 털이 폭신하게 자라요. 깎아 주면 시원해해요.' },
  cow: { name: '젖소', cost: 2500, every: 3 * 3600, item: 'milk', n: 2, cry: '음머어~', verb: '우유 짜기', looks: ['얼룩 젖소', '갈색 젖소', '크림 젖소'], names: ['얼룩이', '우유', '순이', '밀크'], note: '세 시간마다 고소한 우유 두 병이 나와요.' }
};
/* max 한 사람이 키울 수 있는 수 · hay 건초 값 · love: 하트가 하나씩 늘어나는 친한 정도 · bonus 하트 하나마다 하나 더 나올 확률(%) · gold 하트 셋부터 황금알 확률(%) */
export const RANCH = { max: 3, hay: 10, love: [0, 15, 45, 100, 180], hayLove: 2, cropLove: 5, patLove: 2, palLove: 3, bonus: 8, gold: 4 };
const PRODUCE = {
  wool: { name: '양털', kind: 'ranch', price: 120, note: '만지면 손이 쏙 들어가요. 털모자와 가구를 만들 수 있어요.' },
  goldegg: { name: '황금알', kind: 'ranch', price: 700, note: '거위 말고 닭이 낳았어요. 배를 가르면 안 돼요!' }
};

/* ---------- 만들기와 선물 가구 (모양은 furniture5.js) ---------- */
Object.assign(FURNITURE,
  G('prop', {
    mixpot: { name: '오색 꽃 화분', make: { stripetulip: 1, bluedaisy: 1, orangecosmos: 1, stone: 1 }, note: '섞어 피운 꽃을 한데 모았어요. 나비가 번호표를 뽑고 기다려요.' },
    yarnbasket: { name: '털실 바구니', make: { wool: 2, branch: 1 }, use: ['굴려 보기', '데굴데굴... 치즈가 어디서 나타났어요!', 'love'], note: '고양이가 보기 전에 숨겨야 해요.' },
    milkcan: { name: '우유통 꽃병', make: { milk: 2, stone: 2, daisy: 1 }, note: '우유는 맛있게 마시고 꽃을 꽂았어요.' },
    goldnest: { name: '황금알 둥지', make: { goldegg: 1, branch: 3 }, use: ['품어 보기', '따끈따끈... 병아리가 나올까요?', 'wish'], note: '반짝반짝! 밤에도 둥지가 환해요.' },
    drafttable: { name: '다람의 설계 책상', w: 1.5, event: 1, use: ['설계도 보기', '콩콩! 다음 방은 어떻게 꾸밀까요?', 'paint'], note: '주민 방 세 곳을 꾸며 주고 받았어요. 자와 연필이 줄 맞춰 있어요.' },
    paintladder: { name: '도배장이 사다리', w: 1.5, tall: 1.8, event: 1, use: ['올라가 보기', '흔들흔들... 벽지가 비뚤어졌어요!', 'paint'], note: '주민 방 여섯 곳을 꾸며 주고 받았어요. 풀 냄새가 솔솔 나요.' }
  }),
  G('furn', {
    woolsofa: { name: '양털 소파', w: 2, make: { wool: 5, branch: 3 }, use: ['앉기', '폭신... 메에~ 하고 대답할 뻔했어요', 'sleep'], note: '양 한 마리를 통째로 안고 있는 기분이에요.' },
    eggchair: { name: '달걀 의자', tall: 1.6, make: { egg: 6, wool: 1, branch: 2 }, use: ['쏙 들어가기', '껍데기 속이 아늑해요. 삐약!', 'love'], note: '반쯤 깨진 달걀 속에 쏙! 노른자 방석이 폭신해요.' }
  }),
  G('wall', {
    mixwreath: { name: '봄빛 꽃 리스', wall: 1, make: { yellowtulip: 2, pinkdaisy: 2, branch: 2 }, note: '문을 열 때마다 봄 냄새가 나요.' },
    woolrug: { name: '양털 깔개', w: 2.5, d: 2, flat: 1, make: { wool: 4 }, note: '맨발로 밟으면 구름 위를 걷는 것 같아요.' },
    goldkeys: { name: '황금 열쇠 걸이', wall: 1, w: 1.5, event: 1, note: '섬 친구 열두 명의 방 열쇠예요. 언제든 놀러 오라는 뜻이래요.' }
  }),
  G('yard', { haycart: { name: '건초 수레', w: 2, d: 1.5, make: { branch: 4, wool: 1, corn: 1 }, use: ['뛰어들기', '푹! 온몸에서 햇볕 냄새가 나요', 'love'], note: '숨바꼭질할 때 제일 먼저 들키는 곳이에요.' } })
);
Object.assign(STYLE, {
  woolhat: { name: '방울 털모자', kind: 'wear', slot: 'head', size: 1.25, dy: .08, make: { wool: 2 }, note: '걸을 때마다 방울이 통통 튀어요.' },
  earmuffs: { name: '양털 귀마개', kind: 'wear', slot: 'head', size: 1.3, dy: -.08, make: { wool: 1, branch: 1 }, note: '귀가 따뜻하면 겨울도 무섭지 않아요.' },
  mixcrown: { name: '무지개 화관', kind: 'wear', slot: 'head', size: 1.35, dy: -.16, make: { rainbowtulip: 1, stardaisy: 1, yellowtulip: 1, purpletulip: 1 }, note: '꽃 섞기 달인만 쓸 수 있는 화관이에요.' },
  cowbell: { name: '젖소 방울', kind: 'wear', slot: 'hand', size: 1, make: { milk: 3, agate: 1 }, note: '딸랑딸랑! 흔들면 젖소들이 쳐다봐요.' }
});
export const FARMLIFE = { ...MIXED, ...CROP_ITEMS, ...PRODUCE, ...Object.fromEntries(Object.entries(DISH).map(([id, [name, note]]) => [id, { name, kind: 'food', price: 0, note }])) };
export const FARMLIFE_KINDS = { mix: '섞인 꽃', ranch: '목장' };
