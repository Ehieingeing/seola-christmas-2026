/* 상자·천문대·온천·공방과 함께 들어온 것들: 새, 별자리, 눈 결정, 음반, 재료, 만들기 가구, 세트. 목록만 있고 그림과 움직임은 다른 파일에 있어요
   (모양 furniture4.js · 그림 plentyart.js · 새 birds.js · 별자리 stargaze.js · 온천과 공방 houses.js · 세트 효과 setfx.js) */
import { FURNITURE, G } from './goods.js';

const list = (kind, rows, more = () => ({})) => Object.fromEntries(Object.entries(rows).map(([id, [name, note, ...rest]]) => [id, { name, kind, note, ...more(...rest) }]));
export const PLENTY_KINDS = { bird: '새', sign: '별자리', flake: '눈 결정', song: '음반', mat: '재료' };

/* ---------- 새 20가지: 잡지 않고 살금살금 다가가서 봐요 ----------
   셋째 칸 사는 곳(tree 나무 둘레, grass 풀밭, pond 물가, beach 바닷가), 넷째 흔한 정도, 다섯째 크기, 여섯째 만나는 계절(없으면 일 년 내내), 일곱째 날씨나 때, 여덟째 울음소리 */
export const BIRDS = list('bird', {
  sparrow: ['참새', '마을 어디에나 있어요. 통통 튀면서 걸어요.', 'grass', 30, .72, null, null, '짹짹!'],
  magpie: ['까치', '아침에 울면 반가운 손님이 온대요. 혹시 손님이 나일까요?', 'tree', 26, 1, null, null, '깍깍!'],
  bulbul: ['직박구리', '머리 깃이 부스스해요. 목소리가 아주 커요.', 'tree', 24, .9, null, null, '삐이익!'],
  greattit: ['박새', '가슴에 까만 넥타이를 맸어요.', 'tree', 22, .72, null, null, '쯔쯔삐!'],
  parrotbill: ['붉은머리오목눈이', '뱁새라고도 불러요. 다리는 짧지만 아주 부지런해요.', 'grass', 18, .64, null, null, '비비비비!'],
  whiteeye: ['동박새', '동백꽃 꿀을 좋아하는 연둣빛 새예요. 눈에 하얀 안경을 썼어요.', 'tree', 14, .66, null, null, '찌이찌이~'],
  woodpecker: ['오색딱따구리', '나무를 콕콕콕! 머리가 어지럽지 않을까요?', 'tree', 12, .9, null, null, '딱딱딱딱!'],
  gull: ['괭이갈매기', '고양이처럼 "야옹" 하고 울어서 괭이갈매기예요.', 'beach', 28, 1.05, null, null, '꽈아~ 야옹!'],
  pheasant: ['꿩', '긴 꼬리가 멋진 수컷은 장끼, 암컷은 까투리라고 불러요.', 'grass', 11, 1.2, null, null, '꿩! 꿩!'],
  mandarinduck: ['원앙', '깃털 옷이 알록달록해요. 천연기념물이에요.', 'pond', 10, .95, null, null, '휘이~'],
  mallard: ['청둥오리', '초록 머리가 반짝! 겨울이면 놀러 와요.', 'pond', 18, 1, ['winter', 'autumn'], null, '꽥꽥!'],
  swan: ['큰고니', '백조라고도 불러요. 물 밑에서는 발을 바쁘게 저어요. 천연기념물이에요.', 'pond', 8, 1.4, ['winter'], null, '고니고니!'],
  crane: ['두루미', '정수리가 빨간 겨울 손님이에요. 춤을 아주 잘 춰요. 천연기념물이에요.', 'grass', 5, 1.55, ['winter'], null, '뚜루루루~'],
  longtailtit: ['흰머리오목눈이', '동그란 눈송이에 꼬리를 붙인 것 같아요. 눈 오는 날에만 만나요.', 'tree', 20, .66, null, 'snow', '찌리리~'],
  tawnyowl: ['올빼미', '밤에만 일어나요. 소리 없이 날아요. 천연기념물이에요.', 'tree', 26, 1.1, null, 'night', '우후후~'],
  scopsowl: ['소쩍새', '여름밤에 "소쩍, 소쩍" 하고 울어요. 천연기념물이에요.', 'tree', 26, .8, ['summer', 'spring'], 'night', '소쩍~ 소쩍~'],
  swallow: ['제비', '처마 밑에 집을 지어요. 혹시 박씨를 물고 왔을까요?', 'grass', 24, .85, ['spring', 'summer'], null, '지지배배!'],
  oriole: ['꾀꼬리', '노란 깃털에 고운 목소리를 가졌어요.', 'tree', 12, .9, ['spring', 'summer'], null, '꾀꼴~ 꾀꼴~'],
  hoopoe: ['후투티', '머리에 부채를 달았어요. 놀라면 활짝 펴요.', 'grass', 10, .95, ['spring', 'summer'], null, '뽀뽀뽀~'],
  kingfisher: ['물총새', '물속으로 쏜살같이 뛰어드는 푸른 낚시꾼이에요.', 'pond', 12, .75, ['spring', 'summer', 'autumn'], null, '찌잇!']
}, (at, luck, size, seasons, when, cry) => ({ at, luck, big: size, seasons, when: when || undefined, cry }));

/* ---------- 눈 결정 12가지: 눈 오는 날에만. 셋째 칸은 흔한 정도 ---------- */
export const FLAKES = list('flake', {
  'f-plate': ['육각판 결정', '얇고 납작한 여섯 모 유리창이에요.', 30],
  'f-star': ['별 모양 결정', '가지 여섯 개를 쭉 뻗은 별이에요.', 28],
  'f-branch': ['나뭇가지 결정', '눈 하면 떠오르는 바로 그 모양이에요.', 26],
  'f-column': ['기둥 결정', '연필처럼 길쭉한 육각기둥이에요.', 22],
  'f-needle': ['바늘 결정', '가느다란 얼음 바늘이에요. 찔리지는 않아요.', 20],
  'f-graupel': ['싸라기눈', '동글동글 뭉친 눈 알갱이예요. 톡톡 튀어요.', 18],
  'f-fan': ['부채꼴 결정', '여섯 사람이 부채를 펴 든 것 같아요.', 15],
  'f-fern': ['고사리 결정', '고사리 잎을 여섯 장 붙여 놓은 모양이에요.', 13],
  'f-capped': ['장구 결정', '기둥 양쪽에 판이 붙어서 장구를 닮았어요.', 10],
  'f-rosette': ['총알 다발 결정', '육각기둥 여러 개가 한곳에서 피어났어요.', 8],
  'f-triangle': ['세모 결정', '눈 결정은 거의 여섯 모인데, 드물게 세모도 있어요.', 5],
  'f-twelve': ['열두 가지 결정', '결정 두 개가 겹쳐서 가지가 열둘이에요. 아주 귀해요!', 4]
}, (luck) => ({ luck, when: 'snow' }));

/* ---------- 재료: 공방과 밤하늘에서 나요. 가방 칸을 차지하지 않아요 ---------- */
export const PAINTS = { red: ['빨강', '#E8483C'], orange: ['주황', '#F2913C'], yellow: ['노랑', '#FFCF33'], green: ['초록', '#4FAE6A'], blue: ['파랑', '#3D8FD6'], purple: ['보라', '#8E6BD0'], pink: ['분홍', '#F58FB0'], brown: ['갈색', '#8C5E3C'], white: ['하양', '#FFFDF6'], black: ['검정', '#4A4655'] };
/* 가구에 저장하는 색 번호는 이 순서 + 1. 새 색은 끝에만 더해요 */
export const PAINT_LIST = Object.keys(PAINTS);
export const MATS = {
  stardust: { name: '별 조각', kind: 'mat', note: '별똥별이 지나간 자리에 떨어져 있어요. 천문대에서 별자리를 이어도 받아요.' },
  plank: { name: '판자', kind: 'mat', note: '공방에서 나뭇가지를 켜서 만들어요.' },
  ...Object.fromEntries(Object.entries(PAINTS).map(([c, [name]]) => [`p-${c}`, { name: `${name} 물감`, kind: 'mat', paint: c, note: '공방에서 만든 물감이에요. 집에 놓은 가구 하나를 이 색으로 칠할 수 있어요.' }]))
};
/* 공방에서 만드는 것 [재료, 한 번에 나오는 개수] */
export const WORKS = {
  plank: [{ branch: 2 }, 1],
  'p-red': [{ tulip: 2 }, 1], 'p-orange': [{ tulip: 1, daisy: 1 }, 1], 'p-yellow': [{ daisy: 2 }, 1], 'p-green': [{ daisy: 1, seaglass: 1 }, 1], 'p-blue': [{ cosmos: 1, seaglass: 1 }, 1], 'p-purple': [{ cosmos: 2 }, 1],
  'p-pink': [{ tulip: 1, shell: 1 }, 1], 'p-brown': [{ acorn: 2 }, 1], 'p-white': [{ shell: 2 }, 1], 'p-black': [{ squid: 1 }, 3]
};

/* ---------- 음반 12장: 날마다 섬 어딘가에 한 장. 직접 지은 가락과 저작권이 끝난 옛 노래예요 ---------- */
export const SONGS = list('song', {
  'r-island': ['종이섬 산책', '걸음에 맞춰 흥얼거리기 좋은 노래예요.', '#4FB38A', 'C4+E5:1 G4:.5 E5:.5 D5+G3:1 B4:.5 D5:.5 C5+A3:1 E5:.5 C5:.5 B4+E3:2 A4+F3:1 C5:.5 A4:.5 G4+C4:1 E4:.5 G4:.5 F4+D4:1 A4:.5 F4:.5 G4+G3:2 C4+E5:1 G5:.5 E5:.5 D5+G3:1 G5:.5 D5:.5 C5+A3:1 E5:.5 C5:.5 B4+E3:2 A4+F3:1 C5:1 D5+G3:1 B4:1 C5+C4:3 R:1'],
  'r-rain': ['빗방울 왈츠', '처마 끝에서 똑, 똑, 똑.', '#5E9FDB', 'A3:1 E5:.5 C5:.5 E5:1 G3:1 D5:.5 B4:.5 D5:1 F3:1 C5:.5 A4:.5 C5:1 E3:1 B4:2 A3:1 A4:.5 C5:.5 E5:1 D4:1 F5:.5 D5:.5 A4:1 E4:1 G#4:.5 B4:.5 D5:1 C5+A3:3 F3:1 A4:.5 C5:.5 F5:1 G3:1 B4:.5 D5:.5 G5:1 C4:1 E5:.5 G5:.5 C5:1 A3+E5:3 D4:1 F4:.5 A4:.5 D5:1 E4:1 G#4:.5 B4:.5 E5:1 A4+A3:3 R:1'],
  'r-star': ['작은 별', '누구나 아는 그 노래. 밤에 틀면 더 좋아요.', '#5C67A8', 'C5+C4:1 C5:1 G5+E4:1 G5:1 A5+F4:1 A5:1 G5+E4:2 F5+D4:1 F5:1 E5+C4:1 E5:1 D5+G3:1 D5:1 C5+C4:2 G5+E4:1 G5:1 F5+D4:1 F5:1 E5+C4:1 E5:1 D5+G3:2 G5+E4:1 G5:1 F5+D4:1 F5:1 E5+C4:1 E5:1 D5+G3:2 C5+C4:1 C5:1 G5+E4:1 G5:1 A5+F4:1 A5:1 G5+E4:2 F5+D4:1 F5:1 E5+C4:1 E5:1 D5+G3:1 D5:1 C5+C4:3 R:1'],
  'r-arirang': ['아리랑', '아리랑 고개를 넘어가요. 오래오래 불러 온 우리 민요예요.', '#E8685C', 'D4+G3:1.5 E4:.5 D4:.5 E4:.5 G4+C4:1.5 A4:.5 G4:.5 A4:.5 B4+G3:1 A4:.5 G4:.5 E4:.5 D4:.5 E4+C4:1.5 G4:1.5 D4+G3:1.5 E4:.5 D4:.5 E4:.5 G4+C4:1.5 A4:.5 G4:.5 A4:.5 B4+G3:.75 A4:.25 G4:.5 E4:.5 D4:.5 E4:.5 G4+G3:3 D5+G3:1.5 D5:1.5 D5:.75 B4:.75 A4+D4:1.5 B4+G3:1 A4:.5 G4:.5 E4:.5 D4:.5 E4+C4:1.5 G4:1.5 D4+G3:1.5 E4:.5 D4:.5 E4:.5 G4+C4:1.5 A4:.5 G4:.5 A4:.5 B4+G3:.75 A4:.25 G4:.5 E4:.5 D4:.5 E4:.5 G4+G3:3 R:1'],
  'r-cafe': ['솔방울 찻집', '도치가 아무도 없을 때만 콧노래로 부른대요.', '#A8764E', 'F4+D4:1.5 A4:.5 C5:1 A4:1 E4+G3:1.5 B4:.5 D5:1 B4:1 E5+C4:1.5 D5:.5 B4:1 G4:1 A4+A3:3 R:1 F4+D4:1 A4:1 C5:.5 D5:.5 C5:1 B4+G3:1.5 A4:.5 G4:1 F4:1 E4+C4:1 G4:1 B4:.5 C5:.5 B4:1 C5+C4:3 R:1'],
  'r-frog': ['개구리 연못 행진곡', '개굴개굴 발맞춰 가요. 점프는 네 박자마다!', '#6FBF6A', 'C4+G4:.5 E4:.5 G4:.5 E4:.5 F4+A4:1 G4:1 C4+E5:.5 C5:.5 G4:.5 E4:.5 D4+G4:2 C4+G4:.5 E4:.5 G4:.5 E4:.5 F4+A4:1 C5:1 G3+B4:.5 A4:.5 G4:.5 B4:.5 C5+C4:2 F4+A4:.5 A4:.5 C5:1 E4+G4:.5 G4:.5 C5:1 D4+F4:.5 F4:.5 A4:1 G3+D5:2 C4+E5:.5 C5:.5 G4:.5 E4:.5 F4+A4:.5 C5:.5 D5:1 G3+B4:.5 D5:.5 B4:.5 G4:.5 C5+C4:2'],
  'r-sheep': ['양 백 마리 자장가', '끝까지 들은 사람이 아무도 없어요. 다 잠들었거든요.', '#F39BB8', 'E5+C4:2 D5:1 C5+A3:2 G4:1 A4+F3:2 C5:1 G4+C4:3 E5+C4:2 D5:1 C5+A3:2 E5:1 D5+G3:3 R:3 F5+F3:2 E5:1 D5+G3:2 C5:1 B4+E3:2 D5:1 C5+A3:3 A4+F3:2 B4:1 C5+G3:2 D5:1 C5+C4:3 R:3'],
  'r-sea': ['파도가 두고 간 노래', '소라 속에 들어 있던 가락을 옮겨 적었어요.', '#59B8C2', 'D4+A3:1 F4:1 A4:1 D5+D4:2 C5:1 A4+F3:1 C5:1 F5:1 E5+C4:3 D5+G3:1 B4:1 G4:1 C5+A3:2 A4:1 F4+D4:1 G4:1 A4:1 E4+A3:3 D4+A3:1 F4:1 A4:1 D5+D4:2 E5:1 F5+F3:1 E5:1 D5:1 C5+C4:3 A4+G3:1 B4:1 C5:1 D5+A3:2 E4:1 D4+D5:3 R:1'],
  'r-snow': ['첫눈', '창문을 열었더니 온 세상이 하얘요.', '#A8C8EE', 'B4+E4:1 G5:.5 F#5:.5 E5:1 B4:1 C5+A3:1 E5:.5 D5:.5 C5:1 A4:1 B4+G3:1 D5:.5 C5:.5 B4:1 G4:1 A4+D4:3 R:1 B4+E4:1 G5:.5 F#5:.5 E5:1 B5:1 A5+C4:1 G5:.5 E5:.5 C5:1 E5:1 D5+G3:1 B4:.5 D5:.5 A4+D4:1 F#4:1 G4+G3:3 R:1'],
  'r-train': ['칙칙폭폭 은하수', '종이 기차를 타고 별 사이를 달려요.', '#3E5C9A', 'C4+E4:.5 G4:.5 C5:.5 G4:.5 C4+E4:.5 G4:.5 D5:.5 G4:.5 A3+E5:.5 C5:.5 A4:.5 C5:.5 A3+G5:1 E5:1 F3+F5:.5 C5:.5 A4:.5 C5:.5 G3+D5:.5 B4:.5 G4:.5 B4:.5 C4+E5:.5 D5:.5 C5:.5 G4:.5 C5+E4:2 F3+A4:.5 C5:.5 F5:.5 C5:.5 E3+G4:.5 C5:.5 E5:.5 C5:.5 D4+F4:.5 A4:.5 D5:.5 A4:.5 G3+G5:2 C4+E5:.5 G5:.5 E5:.5 C5:.5 F3+A4:.5 C5:.5 A4:.5 F4:.5 G3+B4:.5 D5:.5 G5:.5 B4:.5 C5+C4:2'],
  'r-festival': ['섬마을 잔치', '어깨춤이 절로 나요. 얼쑤!', '#F2A33C', 'G4+G3:.75 A4:.25 B4:.5 D5:1 E5+C4:.75 D5:.25 B4:.5 A4:1 G4+G3:.75 A4:.25 B4:.5 G4:.5 E4:.5 D4+D5:2 E5+C4:.75 E5:.25 G5:.5 E5:1 D5+G3:.75 B4:.25 A4:.5 B4:1 G4+C4:.75 A4:.25 B4:.5 A4:.5 E4:.5 G4+G3:2 D5+G3:.5 D5:.5 E5:.5 D5:.5 B4:.5 A4+D4:1.5 B4+G3:.5 B4:.5 D5:.5 B4:.5 A4:.5 E4+C4:1.5 G4+G3:.75 A4:.25 B4:.5 D5:.5 E5+C4:.5 D5:.5 B4+D4:.5 A4:.5 G4+G3:2'],
  'r-birthday': ['서른한 개의 촛불', '설아의 생일날 다 같이 부른 노래래요.', '#F7D25C', 'G4+C4:.75 G4:.25 A4:1 G4:1 C5+E4:1 B4+G3:2 G4:.75 G4:.25 A4+G3:1 G4:1 D5:1 C5+C4:2 G4+C4:.75 G4:.25 G5:1 E5:1 C5+F4:1 B4:1 A4+F3:1 F5+F4:.75 F5:.25 E5+C4:1 C5:1 D5+G3:1 C5+C4:3 E5+C4:.5 G5:.5 C5:1 D5+G3:.5 F5:.5 B4:1 C5+A3:.5 E5:.5 A4:1 G4+E3:2 A4+F3:.5 C5:.5 F5:1 E5+C4:.5 D5:.5 C5:1 D5+G3:1 B4:1 C5+C4:3']
}, (color, tune) => ({ color, tune }));

/* ---------- 만들기 가구 45가지 (모양은 furniture4.js) ----------
   sit: 앉는 자리 [가로, 높이, 앞뒤, 몇 명] · lie: 눕는 자리 (pose.js) */
Object.assign(FURNITURE,
  /* 물고기와 곤충으로 만드는 가구 */
  G('furn', {
    clownsofa: { name: '흰동가리 말미잘 소파', w: 2, make: { clownfish: 1, coralpiece: 2, branch: 2 }, use: ['앉기', '말랑말랑! 말미잘이 꼬옥 안아 줘요', 'love'], note: '이 집 주인은 아빠 흰동가리예요.' },
    axolotlbed: { name: '우파루파 침대', w: 1.5, d: 2.5, make: { axolotl: 1, branch: 4, cosmos: 2 }, use: ['눕기', '우파루파가 밤새 웃는 얼굴로 지켜 줬어요', 'sleep'], note: '볼에 난 깃털이 커튼이 됐어요.' },
    nautiluschair: { name: '앵무조개 의자', w: 1.5, make: { nautilus: 1, shell: 3, branch: 1 }, use: ['앉기', '껍데기 안쪽에서 먼 바다 소리가 나요', 'bubble'], note: '오억 년 전부터 유행한 디자인이에요.' },
    sunfishtable: { name: '개복치 탁자', w: 1.5, d: 1.5, make: { sunfish: 1, branch: 3 }, note: '납작해서 물건을 올려놓기 좋아요. 작은 일에 잘 놀라니 살살 놓아요.' },
    tunastool: { name: '참치 캔 의자', make: { tuna: 1, stone: 1 }, use: ['앉기', '뚜껑은 잘 닫혀 있어요. 안심!', 'spark'], note: '유통기한은 아주 많이 남았어요.' },
    blobbag: { name: '블롭피시 빈백', make: { blobfish: 1, cosmos: 2 }, use: ['털썩 앉기', '축... 처지는 게 아주 편해요', 'sleep'], note: '월요일 아침에 앉으면 못 일어나요.' },
    lionfishmirror: { name: '쏠배감펭 화장대', w: 1.5, make: { lionfish: 1, seaglass: 2, branch: 2 }, use: ['거울 보기', '화려하다, 화려해! 오늘의 주인공이에요', 'spark'], note: '가시처럼 뻗은 지느러미가 거울을 꾸며 줘요.' },
    stagrack: { name: '사슴벌레 옷걸이', tall: 1.9, make: { stagbeetle: 1, branch: 3 }, use: ['옷 걸기', '집게 뿔에 모자를 착! 걸었어요', 'spark'], note: '뿔 하나에 외투 세 벌까지 거뜬해요.' }
  }),
  G('prop', {
    anglerlamp: { name: '초롱아귀 스탠드', make: { anglerfish: 1, stone: 2 }, use: ['불 켜기', '이마에 불이 반짝! 따라가면 안 돼요', 'wish'], note: '책 읽기에 딱 좋은 불빛이에요. 이빨은 무시하세요.' },
    cricketband: { name: '풀벌레 악단', w: 1.5, make: { cricket: 1, grasshopper: 1, mantis: 1, branch: 1 }, use: ['연주 듣기', '귀뚤귀뚤, 찌르르! 박수가 터졌어요', 'concert'], note: '귀뚜라미는 바이올린, 방아깨비는 북, 사마귀는 지휘를 맡았어요.' },
    dragonflyfan: { name: '고추잠자리 선풍기', make: { dragonfly: 2, branch: 1, stone: 1 }, use: ['바람 쐬기', '파르르르~ 가을바람이 불어와요', 'cold'], note: '날개 네 장이 쉬지 않고 돌아요.' },
    bugchess: { name: '곤충 장기판', w: 1.5, make: { longhorn: 1, waterstrider: 1, stone: 2, branch: 2 }, use: ['한 판 두기', '', 'chess'], note: '하늘소가 장군, 소금쟁이가 졸이에요.' },
    snowflyglobe: { name: '눈꽃나비 스노볼', make: { snowfly: 1, seaglass: 1, stone: 1 }, use: ['흔들기', '펄펄~ 유리알 속에 눈이 내려요', 'cold'], note: '흔들 때마다 나비가 날아올라요.' },
    squidstand: { name: '흡혈오징어 우산꽂이', make: { vampiresquid: 1, branch: 2 }, use: ['우산 꽂기', '망토를 펼쳐 우산을 받아 줬어요', 'water'], note: '비 오는 날 현관을 지키는 백작님이에요.' },
    catfishstove: { name: '메기 난로', make: { catfish: 1, stone: 4 }, use: ['불 쬐기', '메기 입속에서 장작이 타닥타닥', 'fire'], note: '수염 끝까지 따뜻해졌어요.' },
    guppyjar: { name: '구피 유리병', make: { guppy: 1, medaka: 1, seaglass: 1 }, use: ['먹이 주기', '뻐끔뻐끔! 꼬리 드레스를 흔들어요', 'bubble'], note: '작은 병 속에서 날마다 무도회가 열려요.' }
  }),
  G('wall', {
    seahorseclock: { name: '해마 시계', wall: 1, make: { seahorse: 1, seaglass: 1, branch: 1 }, note: '꼬리로 추를 감아 째깍째깍 흔들어요.' },
    mothlamp: { name: '산누에나방 벽등', wall: 1, make: { lunamoth: 1, branch: 1, stone: 1 }, note: '달빛 색 날개가 은은하게 빛나요.' },
    coelaprint: { name: '실러캔스 탁본', wall: 1, w: 1.5, make: { coelacanth: 1, branch: 2 }, note: '공룡 시대에서 온 물고기를 먹물로 콩 찍었어요. 실러캔스는 바다로 돌려보냈대요.' },
    oarfishshelf: { name: '산갈치 선반', wall: 1, w: 3, make: { oarfish: 1, branch: 2 }, note: '너무 길어서 벽 한 면이 다 필요해요.' },
    tangrug: { name: '블루탱 깔개', w: 2.5, d: 2, flat: 1, make: { bluetang: 1, butterflyfish: 1, daisy: 2 }, note: '밟는 순간 왜 왔는지 잊어버릴지도 몰라요.' }
  }),
  G('yard', {
    koipond: { name: '비단잉어 연못', w: 2.5, d: 2.5, make: { koi: 2, stone: 5 }, use: ['먹이 주기', '첨벙첨벙! 잉어들이 모여들어요', 'water'], note: '물속에 핀 꽃을 마당으로 옮겨 왔어요.' },
    sturgeonbench: { name: '철갑상어 긴 의자', w: 2.5, d: 1, make: { sturgeon: 1, stone: 2, branch: 3 }, use: ['앉기', '등에 난 비늘이 지압판처럼 시원해요', 'spark'], note: '천 년을 산다는 소문이 있어요. 아주 튼튼해요.' }
  }),
  /* 별빛 세트: 별 조각 */
  G('furn', {
    starbed: { name: '별빛 침대', w: 1.5, d: 2.5, tall: 1.9, make: { stardust: 6, branch: 4 }, use: ['눕기', '이불을 덮자 천장에 은하수가 흘러요', 'sleep'], note: '자고 일어나면 머리카락에 별가루가 묻어 있어요.' },
    moonswing: { name: '달 그네', w: 2, d: 1.5, tall: 2.4, make: { stardust: 8, branch: 3 }, use: ['타기', '흔들흔들... 달에 기대어 졸았어요', 'wish'], note: '초승달에 걸터앉아 발을 흔들어요.' },
    startable: { name: '별 탁자', w: 1.5, d: 1.5, make: { stardust: 4, stone: 2 }, note: '모서리가 다섯 개라 다섯이 둘러앉으면 딱이에요.' }
  }),
  G('prop', {
    planetlamp: { name: '고리 행성 조명', make: { stardust: 3, agate: 1 }, use: ['불 켜기', '고리가 반짝! 방이 우주가 됐어요', 'spark'], note: '고리는 돌아가지만 어지럽지 않아요.' },
    starprojector: { name: '별자리 영사기', make: { stardust: 5, seaglass: 2 }, use: ['켜기', '천장 가득 별자리가 그려졌어요', 'wish'], note: '흐린 날에도 별을 볼 수 있어요.' }
  }),
  G('wall', {
    signframe: { name: '별자리 액자', wall: 1, w: 1.5, make: { stardust: 3, branch: 2 }, note: '액자 속 별도 밤이 되면 반짝여요.' },
    galaxyrug: { name: '은하수 깔개', w: 3, d: 2, flat: 1, make: { stardust: 4, cosmos: 2 }, note: '누워서 내려다보는 은하수예요.' }
  }),
  /* 얼음 세트: 눈 결정 */
  G('furn', {
    icebed: { name: '얼음 침대', w: 1.5, d: 2.5, tall: 1.8, make: { 'f-branch': 2, 'f-plate': 2, 'f-fern': 1 }, use: ['눕기', '차갑지 않아요. 눈 이불이 포근해요', 'sleep'], note: '겨울 나라 임금님이 쓰던 침대래요.' },
    icethrone: { name: '얼음 의자', make: { 'f-star': 2, 'f-column': 1, 'f-triangle': 1 }, use: ['앉기', '엉덩이가 시원! 정신이 번쩍 들어요', 'cold'], note: '오래 앉아도 안 녹아요.' },
    icetable: { name: '얼음 탁자', w: 1.5, d: 1.5, make: { 'f-plate': 2, 'f-capped': 1, stone: 1 }, note: '빙수를 올려놓으면 끝까지 안 녹아요.' }
  }),
  G('prop', {
    icelamp: { name: '얼음 등불', make: { 'f-needle': 2, 'f-graupel': 1, 'f-rosette': 1 }, use: ['불 켜기', '얼음 속에서 푸른빛이 번져요', 'spark'], note: '불빛은 따뜻한데 등은 차가워요.' },
    iceswan: { name: '얼음 고니', w: 1.5, tall: 1.6, make: { 'f-twelve': 1, 'f-fan': 1, 'f-graupel': 2 }, use: ['만져 보기', '손끝이 짜릿! 고니가 고개를 숙였어요', 'cold'], note: '눈 깜짝할 사이에 날아오를 것 같아요.' }
  }),
  G('wall', {
    flakewall: { name: '눈꽃 벽장식', wall: 1, w: 1.5, make: { 'f-star': 1, 'f-branch': 1, 'f-fan': 1 }, note: '같은 모양은 하나도 없어요.' },
    icerug: { name: '꽁꽁 언 깔개', w: 2.5, d: 2, flat: 1, make: { 'f-plate': 1, 'f-needle': 1, 'f-fern': 1 }, note: '빙판 같지만 미끄럽지 않아요.' }
  }),
  G('yard', { snowfort: { name: '눈 성벽', w: 3, d: 1.5, out: 1, tall: 1.9, make: { 'f-graupel': 4, 'f-column': 2, 'f-capped': 1, stone: 2 }, use: ['눈 뭉치기', '얍! 눈싸움 준비 끝!', 'cold'], note: '이 뒤에 숨으면 눈싸움은 무조건 이겨요.' } }),
  /* 숲속 카페 세트: 판자와 물감 */
  G('furn', {
    cafecounter: { name: '통나무 카운터', w: 2.5, make: { plank: 4, stone: 1 }, use: ['주문받기', '"숲 향기 커피 한 잔 주세요!" 주문을 받았어요', 'coffee'], note: '나이테가 그대로 보이는 카운터예요.' },
    cafestool: { name: '그루터기 의자', make: { plank: 1, mushroom: 1 }, use: ['앉기', '다람쥐가 앉던 자리라 따끈해요', 'love'], note: '옆구리에 작은 버섯이 자라요.' },
    beanshelf: { name: '원두 선반', w: 1.5, tall: 1.9, make: { plank: 3, acorn: 3 }, use: ['향기 맡기', '고소한 냄새... 도토리 커피래요', 'steam'], note: '유리병마다 다른 숲의 냄새가 들어 있어요.' }
  }),
  G('prop', {
    coffeemaker: { name: '숲속 커피 기계', make: { plank: 1, stone: 2, agate: 1 }, use: ['커피 내리기', '치익~ 숲 향기 커피가 나왔어요', 'coffee'], note: '단추가 세 개인데 다 커피가 나와요.' },
    cakecase: { name: '케이크 진열장', w: 1.5, make: { plank: 2, seaglass: 2, strawberry: 1 }, use: ['케이크 먹기', '딸기 케이크 한 조각! 냠냠', 'cake'], note: '먹어도 먹어도 줄지 않는 마법의 진열장이에요.' },
    menuboard: { name: '칠판 메뉴판', tall: 1.3, make: { plank: 2, 'p-white': 1 }, use: ['메뉴 쓰기', '오늘의 추천: 솔방울 라떼!', 'paint'], note: '가격은 비밀이에요. 물어보면 알려 줘요.' }
  }),
  G('wall', { leafawning: { name: '나뭇잎 차양', wall: 1, w: 2.5, make: { plank: 2, 'p-green': 1 }, note: '벽에 달면 그 아래가 숲이 돼요.' } }),
  /* 음반을 꽂아 두는 장 */
  G('furn', { recordrack: { name: '음반장', w: 1.5, make: { branch: 4, stone: 1 }, use: ['음반 고르기', '음반을 모으면 여기에서 틀 수 있어요', 'waltz'], note: '모은 음반을 꽂아 두고 골라 들어요.' } })
);
/* 음반을 고를 수 있는 가구 */
export const PLAYERS = ['recordplayer', 'conchphone', 'cicadaradio', 'recordrack'];

/* ---------- 세트 가구: 한 방에 모두 놓으면 방에 특별한 효과가 생겨요 (setfx.js) ---------- */
export const SETS = {
  star: { name: '별빛 방', fx: '방 안에 별이 떠다니고 별똥별이 지나가요', items: ['starbed', 'moonswing', 'startable', 'planetlamp', 'starprojector', 'signframe', 'galaxyrug'] },
  ice: { name: '얼음 궁전', fx: '방 안에 눈이 내리고 오로라가 일렁여요', items: ['icebed', 'icethrone', 'icetable', 'icelamp', 'iceswan', 'flakewall', 'icerug'] },
  cafe: { name: '숲속 카페', fx: '햇살 사이로 나뭇잎이 흩날려요', items: ['cafecounter', 'cafestool', 'beanshelf', 'coffeemaker', 'cakecase', 'menuboard', 'leafawning'] },
  sea: { name: '바닷속 방', fx: '바닥에서 물방울이 보글보글 올라와요', items: ['clownsofa', 'nautiluschair', 'sunfishtable', 'lionfishmirror', 'anglerlamp', 'seahorseclock', 'tangrug'] },
  bug: { name: '여름밤 숲', fx: '반딧불이가 방 안을 날아다녀요', items: ['butterflychair', 'ladybugstool', 'stagrack', 'cricketband', 'dragonflyfan', 'bugchess', 'mothlamp'] }
};
export const setOf = (id) => Object.keys(SETS).find((s) => SETS[s].items.includes(id));
/* 한 방의 가구 목록에서 다 갖춘 세트 */
export const setsIn = (items) => { const have = new Set(items.map((q) => q[0])); return Object.keys(SETS).filter((s) => SETS[s].items.every((id) => have.has(id))); };
export const PLENTY = { ...BIRDS, ...FLAKES, ...MATS, ...SONGS };
