/* 새 물고기 목록과 낚일 확률, 그림. 여기에 한 줄 더하면 도감·상점·수족관에 저절로 올라가요.
   이름표(id)는 영어 소문자만 써야 해요 (서버의 기증 규칙이 그래요). kind: 사는 곳 = 수조
   size: 크기(cm) · big: 수조에서 보이는 크기 (없으면 .72) · low: 바닥에 붙어 살아요 · crowd: 떼 지어 다니는 수
   when: rain 비 오는 날 · snow 눈 오는 날 · night 밤에만 나와요 (weather.js) */
import { MORE, MORE_CATCH, moreArt } from './fish2.js';

const F = (kind, list) => Object.fromEntries(Object.entries({ ...list, ...MORE[kind] }).map(([id, o]) => [id, { kind, ...o }]));
export const FISH = {
  ...F('river', {
    sweetfish: { name: '은어', price: 90, size: [12, 26], note: '몸에서 수박 냄새가 난대요.' },
    loach: { name: '미꾸라지', price: 60, size: [8, 18], low: 1, note: '요리조리 미끌미끌!' },
    bitterling: { name: '각시붕어', price: 110, size: [4, 8], big: .56, crowd: 2, note: '조개 속에 알을 맡겨요.' },
    bass: { name: '배스', price: 120, size: [25, 55], big: .85, note: '입이 정말 커요.' },
    trout: { name: '산천어', price: 190, size: [18, 38], note: '차가운 물을 좋아해요.' },
    crayfish: { name: '가재', price: 170, size: [6, 13], big: .6, low: 1, note: '뒤로 걷는 게 특기예요.' },
    eel: { name: '뱀장어', price: 320, size: [45, 95], big: .95, low: 1, note: '여름에 힘이 나는 맛이래요.' },
    mandarinfish: { name: '쏘가리', price: 340, size: [25, 55], big: .85, note: '표범 무늬 멋쟁이예요.' },
    lenok: { name: '열목어', price: 520, size: [35, 75], big: .9, note: '눈에 열이 많아 찬물에만 살아요.' },
    sturgeon: { name: '철갑상어', price: 1300, size: [90, 180], big: 1.35, note: '이름은 상어인데 상어가 아니에요.' },
    rainbowtrout: { name: '무지개송어', price: 380, size: [30, 70], big: .88, when: 'rain', note: '비가 그치면 무지개는 하늘로, 송어는 집으로 가요.' },
    bagrid: { name: '동자개', price: 240, size: [12, 30], low: 1, when: 'night', note: '잡으면 "빠가빠가" 소리를 내서 빠가사리라고도 불러요.' },
    icefish: { name: '빙어', price: 160, size: [8, 15], big: .56, crowd: 4, when: 'snow', note: '투명해서 속이 다 보여요. 비밀이 없는 친구예요.' }
  }),
  ...F('pond', {
    medaka: { name: '송사리', price: 40, size: [2, 4], big: .46, crowd: 4, note: '작아도 있을 건 다 있어요.' },
    tadpole: { name: '올챙이', price: 45, size: [2, 5], big: .46, crowd: 3, note: '앞다리가 쏙! 아직 안 나왔어요.' },
    pondsnail: { name: '우렁이', price: 60, size: [3, 6], big: .5, low: 1, note: '밥 차려 주는 우렁각시일까요?' },
    guppy: { name: '구피', price: 130, size: [3, 6], big: .52, crowd: 3, note: '꼬리가 드레스 같아요.' },
    divingbeetle: { name: '물방개', price: 150, size: [3, 5], big: .5, note: '뒷다리로 노를 저어요.' },
    snakehead: { name: '가물치', price: 420, size: [40, 90], big: .95, note: '연못의 무서운 형님이에요.' },
    koi: { name: '비단잉어', price: 600, size: [40, 85], big: .95, note: '물속에 핀 꽃 같아요.' },
    axolotl: { name: '우파루파', price: 1100, size: [15, 30], big: .75, low: 1, note: '늘 웃고 있어요. 볼에 깃털이 났어요.' },
    salamander: { name: '도롱뇽', price: 280, size: [8, 16], big: .66, low: 1, when: 'rain', note: '비가 오면 촉촉해서 산책을 나와요.' },
    moonkoi: { name: '달빛 잉어', price: 880, size: [40, 80], big: .95, when: 'night', note: '비늘에 달빛이 묻었어요. 종이섬에만 살아요.' }
  }),
  ...F('sea', {
    anchovy: { name: '멸치', price: 40, size: [5, 14], big: .5, crowd: 7, note: '육수의 왕이에요.' },
    mullet: { name: '숭어', price: 100, size: [30, 65], big: .85, note: '펄쩍! 물 위로 잘 뛰어요.' },
    shrimp: { name: '새우', price: 90, size: [6, 16], big: .55, low: 1, note: '허리가 굽었지만 아직 젊어요.' },
    crab: { name: '꽃게', price: 160, size: [10, 22], big: .7, low: 1, note: '앞으로 걷고 싶은 날도 있대요.' },
    rockfish: { name: '우럭', price: 170, size: [20, 45], note: '무뚝뚝해 보여도 순해요.' },
    flounder: { name: '광어', price: 200, size: [30, 70], big: .85, low: 1, note: '두 눈이 왼쪽에 모여 있어요.' },
    jellyfish: { name: '해파리', price: 180, size: [15, 60], big: .85, note: '둥둥. 아무 생각이 없어요.' },
    cutlassfish: { name: '갈치', price: 280, size: [70, 140], big: 1.15, note: '은색 칼처럼 반짝여요.' },
    ray: { name: '가오리', price: 480, size: [50, 120], big: 1.25, note: '배 쪽에 웃는 얼굴이 있어요.' },
    flyingfish: { name: '날치', price: 300, size: [20, 35], big: .8, when: 'rain', note: '비 오는 날은 하늘도 물속 같아서 신이 나요.' },
    conger: { name: '붕장어', price: 330, size: [50, 100], big: 1, low: 1, when: 'night', note: '낮에는 모래 속에서 자고 밤에 나와요.' },
    cod: { name: '대구', price: 460, size: [50, 110], big: 1.05, when: 'snow', note: '입이 커서 대구(大口)예요. 겨울 바다의 주인공!' },
    tuna: { name: '참치', price: 1200, size: [100, 230], big: 1.6, note: '잘 때도 헤엄쳐요. 부지런해요.' },
    sunfish: { name: '개복치', price: 1500, size: [120, 280], big: 1.8, note: '몸 뒤쪽을 깜빡한 것 같아요.' },
    hammerhead: { name: '귀상어', price: 2000, size: [180, 360], big: 2, note: '망치를 쓰고 다녀요.' },
    whaleshark: { name: '고래상어', price: 3500, size: [450, 950], big: 2.8, note: '세상에서 제일 큰 물고기! 아주 순해요.' }
  }),
  ...F('reef', {
    damselfish: { name: '자리돔', price: 80, size: [8, 16], big: .56, crowd: 4, note: '산호 동네 토박이예요.' },
    clownfish: { name: '흰동가리', price: 220, size: [6, 13], big: .6, note: '말미잘 집에서 아빠를 기다려요.' },
    butterflyfish: { name: '나비고기', price: 210, size: [10, 20], big: .64, note: '바닷속을 팔랑팔랑.' },
    bluetang: { name: '블루탱', price: 260, size: [12, 28], big: .68, note: '방금 무슨 얘기 하고 있었죠?' },
    seahorse: { name: '해마', price: 380, size: [8, 20], big: .7, note: '아빠가 아기를 낳아요.' },
    parrotfish: { name: '파랑비늘돔', price: 420, size: [30, 65], big: .85, note: '산호를 먹고 고운 모래를 만들어요.' },
    moray: { name: '곰치', price: 560, size: [60, 130], big: 1, low: 1, note: '입을 뻐끔대지만 화난 건 아니에요.' },
    lionfish: { name: '쏠배감펭', price: 700, size: [15, 38], big: .82, note: '화려한 건 가시예요. 만지지 마세요!' },
    flashfish: { name: '불빛금눈돔', price: 620, size: [15, 30], big: .74, crowd: 2, when: 'night', note: '눈 밑에 손전등을 달고 밤 산책을 해요.' }
  }),
  ...F('deep', {
    lanternfish: { name: '샛비늘치', price: 110, size: [4, 12], big: .56, crowd: 5, note: '배에 작은 전등을 달았어요.' },
    nautilus: { name: '앵무조개', price: 520, size: [12, 24], big: .7, note: '암모나이트의 먼 친척이에요.' },
    blobfish: { name: '블롭피시', price: 480, size: [15, 32], big: .74, low: 1, note: '표정이 월요일 아침 같아요.' },
    anglerfish: { name: '초롱아귀', price: 850, size: [20, 60], big: .95, note: '이마의 불빛을 따라가면 안 돼요.' },
    coelacanth: { name: '실러캔스', price: 2400, size: [110, 190], big: 1.3, note: '공룡 시대부터 그대로예요.' },
    oarfish: { name: '산갈치', price: 2200, size: [300, 700], big: 2, note: '바다 밑에서 올라온 전설의 띠예요.' },
    vampiresquid: { name: '흡혈오징어', price: 1250, size: [15, 30], big: .85, when: 'night', note: '이름만 무서워요. 피는 한 방울도 안 먹어요.' },
    greenshark: { name: '그린란드상어', price: 3000, size: [300, 640], big: 2.2, low: 1, when: 'snow', note: '사백 살쯤 된 어르신도 있대요. 아주 천천히 헤엄쳐요.' }
  })
};
/* 낚일 확률 (무게). 1이 붙으면 좋은 낚싯대일 때 두 배쯤 잘 잡혀요 */
export const CATCH = {
  river: [['minnow', 26], ['crucian', 20], ['sweetfish', 16], ['loach', 14], ['bitterling', 12], ['bass', 10], ['carp', 10], ['trout', 8], ['crayfish', 8], ['eel', 5], ['mandarinfish', 5], ['lenok', 4, 1], ['salmon', 4, 1], ['sturgeon', 2, 1], ['rainbowtrout', 13], ['bagrid', 14], ['icefish', 18], ['boot', 5]],
  pond: [['frog', 20], ['medaka', 18], ['goldfish', 16], ['tadpole', 14], ['pondsnail', 12], ['guppy', 10], ['divingbeetle', 8], ['catfish', 7, 1], ['snakehead', 5, 1], ['koi', 4, 1], ['axolotl', 2, 1], ['salamander', 14], ['moonkoi', 5, 1], ['boot', 5]],
  sea: [['mackerel', 22], ['anchovy', 20], ['mullet', 14], ['shrimp', 13], ['squid', 11], ['rockfish', 10], ['crab', 10], ['puffer', 9], ['flounder', 8], ['jellyfish', 7], ['octopus', 7], ['cutlassfish', 6], ['ray', 4, 1], ['seabream', 3, 1], ['tuna', 3, 1], ['sunfish', 2, 1], ['hammerhead', 1.8, 1], ['whaleshark', 1.2, 1], ['flyingfish', 13], ['conger', 11], ['cod', 14], ['boot', 4]],
  reef: [['damselfish', 24], ['clownfish', 16], ['butterflyfish', 14], ['bluetang', 12], ['mackerel', 9], ['seahorse', 7], ['parrotfish', 7], ['crab', 6], ['moray', 4, 1], ['lionfish', 4, 1], ['flashfish', 9], ['boot', 3]],
  deep: [['lanternfish', 24], ['squid', 14], ['mackerel', 10], ['cutlassfish', 9], ['octopus', 8], ['nautilus', 6], ['blobfish', 6], ['anglerfish', 5, 1], ['coelacanth', 1.5, 1], ['oarfish', 1.5, 1], ['vampiresquid', 5, 1], ['greenshark', 2.5, 1], ['boot', 3]]
};
Object.entries(MORE_CATCH).forEach(([w, list]) => CATCH[w].splice(-1, 0, ...list));
export const WATERS = { river: '강', pond: '연못', sea: '바다', reef: '산호 바다', deep: '깊은 바다' };

/* 그림: icons.js의 붓을 빌려 써요. 모두 왼쪽을 보고 있어요 */
export function fishArt({ P, ink, dot, oval, shine, fish, INK }) {
  const lines = (c, w, ...d) => (g) => { g.strokeStyle = c; g.lineWidth = w; d.forEach((q) => g.stroke(P(q))); };
  const dots = (c, r, list) => (g) => list.forEach(([x, y, q = r]) => dot(g, x, y, q, c));
  const eye = (g, x, y, r = 4.6) => { dot(g, x, y, r, INK); dot(g, x - r * .3, y - r * .35, r * .34, '#fff'); };
  const both = (...f) => (g, h) => f.forEach((q) => q(g, h));
  /* 구불구불 긴 몸 */
  const long = (c, belly, { w = 17, d = 'M14 46 Q30 26 48 48 T88 58', fin } = {}) => (g) => {
    if (fin) { g.save(); g.translate(1, -6); g.strokeStyle = INK; g.lineWidth = w + 7; g.stroke(P(d)); g.strokeStyle = fin; g.lineWidth = w; g.stroke(P(d)); g.restore(); }
    g.strokeStyle = INK; g.lineWidth = w + 8; g.stroke(P(d)); g.strokeStyle = c; g.lineWidth = w; g.stroke(P(d)); g.save(); g.translate(0, w * .26); g.strokeStyle = belly; g.lineWidth = w * .3; g.stroke(P(d)); g.restore();
  };
  const spines = (c) => (g) => ink(g, 'M30 30 L32 12 L40 22 L46 8 L53 21 L61 12 L64 28 L72 24 L70 40 Z', c, 3.5);
  return {
    ...moreArt({ P, ink, dot, oval, shine, fish, INK, lines, dots, eye, both, long, spines }),
    /* 금물고기 (gold.js). 도감에 없는 특별한 손님이라 물건 목록에는 없어요 */
    goldenfish(g) { fish('#FFCB3D', '#FFF1B8', { fat: 1.08, fin: '#F29F2E', extra: lines('rgba(214,128,30,.55)', 3, 'M46 46 q5 5 0 10', 'M56 44 q5 6 0 12', 'M66 46 q4 5 0 10') })(g); ink(g, 'M18 34 L16 20 L24 27 L29 16 L34 27 L42 20 L40 34Z', '#FFE58A', 3.5); dot(g, 29, 29, 2.6, '#E8685C'); [[80, 24, 7], [90, 80, 5], [14, 82, 5]].forEach(([x, y, r]) => ink(g, `M${x} ${y - r} L${x + r * .35} ${y - r * .35} L${x + r} ${y} L${x + r * .35} ${y + r * .35} L${x} ${y + r} L${x - r * .35} ${y + r * .35} L${x - r} ${y} L${x - r * .35} ${y - r * .35}Z`, '#FFF3BF', 2.5)); },
    sweetfish: fish('#A9C78C', '#F8F4DC', { fat: .62, fin: '#EBCB62', extra: (g) => { g.fillStyle = '#F2D04E'; g.fill(oval(43, 50, 6, 4)); } }),
    loach(g) { long('#B0915F', '#EFDDB0', { w: 13 })(g); dots('#7E6238', 2, [[34, 36], [44, 43], [58, 55], [70, 60], [80, 58]])(g); eye(g, 14, 43, 3.4); ink(g, 'M8 50 l-6 7 M12 53 l-3 9 M17 54 l1 9', null, 3); },
    bitterling: fish('#F3A9BC', '#D6ECF8', { fat: 1.12, fin: '#E8685C', extra: lines('#5E9FDB', 5, 'M46 52 L78 52') }),
    bass: fish('#86A661', '#F3F2D8', { fat: 1, fin: '#6A8A4A', extra: both(lines('rgba(50,70,35,.6)', 6, 'M34 50 q6 -5 11 0 t11 0 t11 0 t11 0'), lines(INK, 3, 'M8 60 Q18 64 26 58')) }),
    trout: fish('#93ADA3', '#F9E9DC', { fat: .86, fin: '#E3A560', extra: both((g) => [38, 49, 60, 70].forEach((x) => { g.fillStyle = 'rgba(70,95,120,.45)'; g.fill(oval(x, 53, 4, 8)); }), dots(INK, 1.8, [[36, 39], [46, 38], [56, 41], [41, 45], [64, 45]])) }),
    crayfish(g) { ink(g, 'M34 62 L16 76 M38 68 L24 86 M66 62 L84 76 M62 68 L76 86', null, 4); [[-1, 24], [1, 76]].forEach(([q, x]) => { ink(g, `M${50 + q * 12} 44 Q${50 + q * 30} 44 ${x} 28`, null, 8); ink(g, `M${x} 32 Q${x - q * -14} 24 ${x + q * 8} 6 L${x + q * 1} 14 L${x - q * 6} 5 Q${x - q * 12} 22 ${x} 32Z`, '#D8574A', 3.5); }); ink(g, 'M36 36 Q50 20 64 36 L62 62 H38Z', '#D8574A'); [64, 73, 82].forEach((y, i) => ink(g, oval(50, y, 13 - i * 2, 6), '#E27264', 3)); ink(g, 'M36 94 Q50 80 64 94 Q50 99 36 94Z', '#D8574A', 3.5); dot(g, 43, 36, 3.4, INK); dot(g, 57, 36, 3.4, INK); ink(g, 'M46 28 Q40 12 32 10 M54 28 Q60 12 68 10', null, 2.5); },
    eel(g) { long('#626B58', '#E2DAB8', { w: 16, d: 'M14 36 Q34 18 46 44 Q56 72 74 66 Q92 58 86 38', fin: '#4A5243' })(g); eye(g, 14, 33, 3.6); ink(g, 'M4 40 Q10 44 18 42', null, 3); },
    mandarinfish(g) { spines('#B9892F')(g); fish('#D2A94F', '#F8EABB', { fat: 1.05, fin: '#B9892F', extra: dots('#7A5426', 4, [[34, 40, 5], [48, 38], [60, 46], [42, 52, 5], [54, 58], [66, 56, 3], [36, 62, 3]]) })(g); },
    lenok(g) { fish('#B98F5E', '#F5E2C0', { fat: .92, fin: '#C66A44', extra: dots('#5E3F24', 2.2, [[36, 40], [44, 37], [52, 40], [60, 44], [40, 47], [50, 48], [66, 50]]) })(g); dot(g, 21, 50, 6, '#E8483C'); eye(g, 21, 50, 3.6); },
    sturgeon(g) { ink(g, 'M78 50 L96 24 L90 50 L97 64Z', '#7C879B'); ink(g, 'M2 56 Q18 44 34 38 Q58 32 82 48 L82 56 Q58 72 34 66 Q18 62 2 56Z', '#8D99AE'); g.fillStyle = '#EDEFF5'; g.fill(P('M8 57 Q34 64 80 55 Q56 70 34 64Z')); [[36, 37], [47, 35], [58, 37], [69, 42]].forEach(([x, y]) => ink(g, `M${x - 5} ${y + 1} L${x} ${y - 9} L${x + 5} ${y + 2}Z`, '#C3CBDA', 3)); [38, 49, 60, 71].forEach((x) => ink(g, `M${x - 4} 51 L${x} 46 L${x + 4} 51 L${x} 56Z`, '#C3CBDA', 2.4)); eye(g, 24, 49, 3.4); ink(g, 'M12 60 v8 M17 61 v8', null, 2.6); },

    /* 날씨와 밤을 타는 친구들 */
    rainbowtrout: fish('#8FB7A4', '#FFF1EA', { fat: .9, fin: '#F2A35E', extra: both(lines('#F2788C', 6, 'M32 51 H78'), lines('#FFD95A', 3, 'M34 45 H76'), lines('#6FB7E8', 3, 'M36 57 H76'), dots(INK, 1.9, [[38, 38], [47, 35], [56, 38], [64, 43]])) }),
    bagrid(g) { ink(g, 'M36 34 L46 8 L54 32Z', '#C9A23C', 3.5); fish('#D9B24A', '#FBF0C4', { fat: .78, fin: '#B98C2E', extra: (h) => { h.fillStyle = 'rgba(92,70,30,.55)'; h.fill(oval(46, 42, 11, 6)); h.fill(oval(66, 50, 8, 6)); } })(g); ink(g, 'M6 54 Q-2 60 4 70 M10 58 Q6 68 14 76 M16 60 Q18 70 26 74', null, 2.8); },
    icefish: fish('rgba(214,238,250,.92)', '#FFFFFF', { fat: .5, fin: '#CBE6F5', extra: both(lines('#9CC6DD', 2.6, 'M30 50 H78', 'M38 46 V54', 'M46 46 V54', 'M54 46 V54', 'M62 47 V53'), dots('#F7B7C4', 3, [[33, 53]])) }),
    salamander(g) { ink(g, 'M60 62 Q84 60 88 40 Q90 26 98 22 Q100 52 84 68 Q74 78 58 76Z', '#6B5340'); [[30, 72, 20, 90], [40, 78, 40, 95], [60, 74, 68, 92], [66, 66, 84, 82]].forEach(([a, b, c, d]) => { g.strokeStyle = INK; g.lineWidth = 12; g.stroke(P(`M${a} ${b} L${c} ${d}`)); g.strokeStyle = '#6B5340'; g.lineWidth = 5.5; g.stroke(P(`M${a} ${b} L${c} ${d}`)); }); ink(g, 'M8 48 Q8 26 32 28 Q48 30 52 46 Q66 48 68 62 Q66 80 46 80 Q30 78 28 68 Q8 66 8 48Z', '#7C614A'); dots('#F4C95A', 3.6, [[36, 40], [44, 56], [54, 60], [42, 70], [58, 70], [80, 60, 3], [90, 42, 2.6]])(g); eye(g, 20, 42, 5); ink(g, 'M11 54 Q20 60 30 55', null, 3); dot(g, 30, 52, 3.6, '#F7A2AE'); },
    moonkoi(g) { const q = g.createRadialGradient(48, 50, 8, 48, 50, 48); q.addColorStop(0, 'rgba(255,240,170,.9)'); q.addColorStop(1, 'rgba(255,240,170,.15)'); g.fillStyle = q; g.fill(oval(50, 50, 48, 44)); fish('#5B6BB0', '#C9D4F7', { fat: 1, fin: '#8E9CE0', extra: (h) => { ink(h, 'M50 36 Q38 40 40 52 Q44 62 56 60 Q46 56 46 48 Q46 40 50 36Z', '#FFE27A', 2.6); dots('#FFF6D0', 2.4, [[60, 42], [68, 50], [62, 58], [34, 36], [34, 62]])(h); } })(g); },
    flyingfish(g) { ink(g, 'M40 44 Q52 10 88 4 Q82 34 56 50Z', '#CBE6F8'); lines('#7FB3D6', 2.6, 'M46 42 L80 10', 'M50 45 L78 24')(g); fish('#5E9FDB', '#F2FAFF', { fat: .62, fin: '#8ACBF1' })(g); ink(g, 'M42 56 Q46 80 70 84 Q66 64 54 54Z', '#DCF0FC', 3.5); },
    conger(g) { long('#A98B6A', '#F3E8D2', { w: 15, d: 'M12 60 Q26 30 44 46 Q62 64 74 46 Q84 30 94 34', fin: '#80664A' })(g); dots('#FFFDF6', 2, [[28, 42], [38, 40], [50, 50], [62, 54], [74, 46], [84, 36]])(g); eye(g, 13, 56, 3.8); ink(g, 'M3 62 Q9 66 17 63', null, 3); },
    cod(g) { spines('#9A8259')(g); fish('#B49A6B', '#F8F1DC', { fat: 1.02, fin: '#9A8259', extra: dots('#7F6A45', 3, [[36, 40], [46, 38, 4], [56, 42], [66, 46, 3.6], [48, 48], [60, 52]]) })(g); ink(g, 'M4 56 Q14 72 28 60', null, 3.4); ink(g, 'M14 66 L12 80', null, 3.4); },
    flashfish(g) { fish('#3E4668', '#5D678F', { fat: 1.05, fin: '#2F3552', extra: lines('#8FA6E0', 2.6, 'M40 50 H76') })(g); const q = g.createRadialGradient(24, 61, 1, 24, 61, 15); q.addColorStop(0, 'rgba(190,255,235,1)'); q.addColorStop(1, 'rgba(190,255,235,0)'); g.fillStyle = q; g.fill(oval(24, 61, 15, 13)); ink(g, oval(24, 61, 7, 4.4, -.2), '#D6FFF0', 2.6); eye(g, 21, 49, 5); },
    vampiresquid(g) { ink(g, 'M24 46 Q10 70 14 94 Q22 88 28 94 Q34 86 41 94 Q50 86 59 94 Q66 86 72 94 Q78 88 86 94 Q90 70 76 46Z', '#7E2A3E'); ink(g, 'M26 30 Q10 22 6 34 Q12 44 26 42Z M74 30 Q90 22 94 34 Q88 44 74 42Z', '#A83B52', 3.5); ink(g, 'M24 50 Q20 8 50 8 Q80 8 76 50 Q50 62 24 50Z', '#A83B52'); [38, 62].forEach((x) => { ink(g, oval(x, 40, 8, 8), '#BFE9FF', 3); dot(g, x, 41, 4, INK); }); lines('#5E1D2E', 2.6, 'M32 58 L26 88', 'M44 60 L41 88', 'M56 60 L59 88', 'M68 58 L74 88')(g); dots('#D9F7FF', 2.4, [[34, 20], [50, 14], [66, 20]])(g); },
    greenshark(g) { ink(g, 'M52 36 L62 22 L66 38Z', '#6E7F86'); ink(g, 'M80 50 L97 28 L92 52 L97 72Z', '#6E7F86'); ink(g, 'M2 52 Q10 32 40 34 Q68 34 84 50 Q72 68 40 68 Q12 68 2 52Z', '#84969C'); g.fillStyle = '#D5DEE0'; g.fill(P('M6 57 Q30 62 74 57 Q60 65 38 65 Q14 65 6 57Z')); ink(g, 'M40 60 L36 82 L54 64Z', '#6E7F86', 3.6); lines('rgba(60,75,82,.7)', 2.4, 'M30 44 V54', 'M35 44 V54', 'M40 44 V54')(g); dots('#A9B8BC', 2.6, [[50, 42], [60, 46], [68, 50], [56, 52]])(g); eye(g, 17, 48, 3.6); ink(g, 'M8 58 Q16 62 24 58', null, 2.8); },

    medaka: fish('#EBDCA9', '#FFFDF6', { fat: .55, fin: '#D9C78A' }),
    tadpole(g) { ink(g, 'M48 50 Q66 30 78 48 T97 46 Q92 66 78 62 Q64 66 48 62Z', '#6B7688'); ink(g, oval(32, 54, 26, 22), '#4F5A6E'); g.fillStyle = '#AEB8C9'; g.fill(oval(30, 66, 15, 7)); dot(g, 20, 48, 6, '#fff'); dot(g, 36, 46, 6, '#fff'); dot(g, 19, 48, 3.4, INK); dot(g, 35, 46, 3.4, INK); ink(g, 'M22 58 q5 4 10 0', null, 3); },
    pondsnail(g) { ink(g, 'M8 82 Q8 64 24 64 L74 70 Q92 78 92 88 H16 Q8 88 8 82Z', '#E9D3A6'); ink(g, 'M16 66 Q10 52 6 48 M24 64 Q24 52 20 44', null, 4); ink(g, oval(56, 50, 32, 31), '#8E7A4E'); ink(g, 'M58 50 Q64 42 55 40 Q43 42 47 55 Q55 67 70 58 Q82 44 68 32', null, 4.5); shine(g, 'M34 42 Q38 32 46 28'); },
    guppy(g) { ink(g, 'M50 50 Q66 14 96 16 Q88 36 96 50 Q88 66 96 86 Q66 86 50 56Z', '#8E6FD6'); [[72, 34, '#F58FB0'], [84, 28, '#FFCF33'], [76, 50, '#6FB7E8'], [86, 62, '#F58FB0'], [74, 68, '#FFCF33']].forEach(([x, y, c]) => dot(g, x, y, 4.5, c)); ink(g, 'M36 40 Q44 22 54 24 L52 44Z', '#F2A33C', 3.5); ink(g, 'M6 53 Q22 36 44 42 Q56 48 56 53 Q54 60 44 64 Q22 68 6 53Z', '#A9C9E8'); eye(g, 18, 50, 4); },
    divingbeetle(g) { ink(g, 'M30 40 L10 28 M70 40 L90 28 M28 58 L6 66 L4 82 M72 58 L94 66 L96 82', null, 5); ink(g, oval(50, 54, 28, 38), '#5A6B3E'); ink(g, 'M26 38 Q50 26 74 38', null, 3.5); ink(g, 'M50 34 V90', null, 3); ink(g, 'M24 46 Q18 66 34 84 M76 46 Q82 66 66 84', null, 7); lines('#E6C25C', 3.6, 'M24 46 Q18 66 34 84', 'M76 46 Q82 66 66 84')(g); dot(g, 40, 24, 3.6, '#FFE27A'); dot(g, 60, 24, 3.6, '#FFE27A'); shine(g, 'M38 46 V60'); },
    snakehead(g) { ink(g, 'M26 40 Q50 18 84 36 L82 48 H28Z M36 64 Q58 82 82 64Z', '#6A6F4B'); fish('#7E8358', '#E9E6C4', { fat: .72, fin: '#6A6F4B', extra: dots('#41452E', 5, [[36, 44, 6], [50, 43], [62, 48], [44, 56], [57, 57, 4]]) })(g); ink(g, 'M4 57 Q14 62 24 57', null, 3); },
    koi: fish('#FFFBF2', '#FFF1E2', { fat: 1, fin: '#FFF6EE', extra: (g) => { g.fillStyle = '#EE5A3F'; g.fill(P('M24 26 Q42 24 42 40 Q36 52 26 44Z')); g.fill(P('M50 26 Q72 34 66 50 Q54 58 48 44Z')); g.fillStyle = '#3E3A3A'; g.fill(oval(58, 60, 5, 4)); } }),
    axolotl(g) { [[-1, 20], [1, 80]].forEach(([q, x]) => [[-26, 24], [-14, 38], [-6, 54]].forEach(([, y], i) => { const a = `M${50 + q * 26} ${46 + i * 5} Q${50 + q * 38} ${y + 4} ${x + q * 14} ${y}`; g.strokeStyle = INK; g.lineWidth = 13; g.stroke(P(a)); g.strokeStyle = '#F06D8D'; g.lineWidth = 6.5; g.stroke(P(a)); })); ink(g, 'M34 74 Q50 98 66 74 L72 92 Q50 100 28 92Z', '#F9B9C8'); ink(g, 'M16 54 Q16 26 50 26 Q84 26 84 54 Q82 80 50 80 Q18 80 16 54Z', '#FBC9D5'); dot(g, 32, 50, 4.6, INK); dot(g, 68, 50, 4.6, INK); ink(g, 'M36 62 Q50 72 64 62', null, 4); dot(g, 25, 60, 4.6, '#F797AE'); dot(g, 75, 60, 4.6, '#F797AE'); },

    anchovy: fish('#7FA3C2', '#F4F8FB', { fat: .44, fin: '#9DB8CF', extra: lines('#DCE9F3', 4, 'M30 52 H76') }),
    mullet: fish('#93A0AE', '#F4F6F9', { fat: .74, fin: '#76838F', extra: lines('rgba(75,90,105,.55)', 2.4, 'M36 46 H72', 'M36 52 H76', 'M36 58 H72') }),
    shrimp(g) { ink(g, 'M20 30 Q4 18 6 4 M24 28 Q14 14 20 2', null, 3); ink(g, 'M40 52 l-9 15 M50 54 l-8 20 M58 60 l-5 20', null, 4); ink(g, 'M14 40 Q20 20 46 22 Q82 26 86 60 Q88 78 74 88 L64 78 Q70 68 62 56 Q50 46 34 54 Q18 56 14 40Z', '#F79A7E'); ink(g, 'M70 84 L62 97 L78 95 L92 98 L86 82Z', '#E8685C', 3.5); ink(g, 'M46 23 Q40 38 46 48 M62 28 Q52 42 58 53 M76 40 Q64 48 66 62 M85 58 Q74 62 70 72', null, 3); eye(g, 25, 36, 4); },
    crab(g) { ['M26 62 L6 66 M28 70 L10 80 M34 76 L20 92', 'M74 62 L94 66 M72 70 L90 80 M66 76 L80 92'].forEach((d) => ink(g, d, null, 5)); ink(g, 'M26 50 L14 36 M74 50 L86 36', null, 8); ink(g, 'M14 40 Q-2 26 10 6 L16 20 L26 10 Q30 32 14 40Z', '#EE6F4A', 3.6); ink(g, 'M86 40 Q102 26 90 6 L84 20 L74 10 Q70 32 86 40Z', '#EE6F4A', 3.6); ink(g, 'M14 58 Q24 38 50 38 Q76 38 86 58 Q76 82 50 82 Q24 82 14 58Z', '#F2805A'); ink(g, 'M42 40 V28 M58 40 V28', null, 4); dot(g, 42, 27, 5, INK); dot(g, 58, 27, 5, INK); ink(g, 'M42 64 Q50 70 58 64', null, 3); dots('#FFD0B8', 3, [[30, 56], [70, 56], [50, 50]])(g); },
    rockfish(g) { spines('#5E5A66')(g); fish('#7A7684', '#D5D1DA', { fat: 1.12, fin: '#5E5A66', extra: dots('#4B4753', 4, [[38, 38], [52, 40, 5], [64, 48], [44, 52], [58, 58, 3]]) })(g); },
    flounder(g) { ink(g, 'M80 52 L97 36 L95 70Z', '#A88555'); ink(g, 'M6 56 Q22 14 58 24 Q80 32 84 53 Q78 78 54 84 Q20 88 6 56Z', '#8E6F45'); ink(g, 'M10 56 Q26 28 56 34 Q74 40 78 53 Q72 70 52 75 Q24 77 10 56Z', '#C49E68', 3); dots('#8E6F45', 3.4, [[46, 46], [58, 54], [48, 64], [64, 45], [38, 56]])(g); [[22, 44], [32, 38]].forEach(([x, y]) => { dot(g, x, y, 6, '#fff'); eye(g, x, y, 3.6); }); ink(g, 'M8 60 Q16 66 22 60', null, 3); },
    jellyfish(g) { [[28, '#D79AE8'], [42, '#F4B8DA'], [56, '#D79AE8'], [70, '#F4B8DA']].forEach(([x, c], i) => { const d = `M${x} 48 q${i % 2 ? 9 : -9} 12 0 23 t0 23`; g.strokeStyle = INK; g.lineWidth = 11; g.stroke(P(d)); g.strokeStyle = c; g.lineWidth = 5; g.stroke(P(d)); }); ink(g, 'M10 50 Q8 8 50 8 Q92 8 90 50 Q82 58 74 50 Q66 58 58 50 Q50 58 42 50 Q34 58 26 50 Q18 58 10 50Z', '#EAC6F5'); dot(g, 38, 36, 4, INK); dot(g, 62, 36, 4, INK); ink(g, 'M45 41 q5 4 10 0', null, 3); shine(g, 'M22 32 Q26 20 38 16'); },
    cutlassfish(g) { long('#DCE6F0', '#FFFFFF', { w: 14, d: 'M16 30 Q30 18 44 42 Q56 66 74 66 Q88 66 96 84', fin: '#B4C6DA' })(g); ink(g, 'M2 34 L20 22 L22 36Z', '#DCE6F0', 3.5); eye(g, 18, 28, 3.4); },
    ray(g) { ink(g, 'M58 60 Q80 66 97 92', null, 6); ink(g, 'M4 56 Q30 44 42 16 Q50 6 58 16 Q70 44 96 48 Q82 74 56 74 Q24 78 4 56Z', '#8C98C6'); dots('#C9D1EE', 4, [[34, 50], [46, 38], [62, 44], [56, 58], [74, 54], [40, 62]])(g); eye(g, 43, 24, 3.6); eye(g, 56, 24, 3.6); },
    tuna(g) { ink(g, 'M80 52 L97 16 Q90 50 97 86Z', '#2F4B7C'); ink(g, 'M44 30 L58 10 L62 32Z', '#2F4B7C', 3.6); ink(g, 'M46 74 L58 92 L62 70Z', '#F2CF5B', 3.6); ink(g, 'M4 54 Q24 24 54 28 Q76 36 86 52 Q76 68 54 76 Q24 80 4 54Z', '#3F639E'); g.save(); g.clip(P('M4 54 Q24 24 54 28 Q76 36 86 52 Q76 68 54 76 Q24 80 4 54Z')); g.fillStyle = '#EDF3FA'; g.fill(oval(44, 78, 46, 20)); g.restore(); [66, 72, 78].forEach((x) => ink(g, `M${x} 41 l4 -5 M${x} 64 l4 5`, '#F2CF5B', 2.6)); ink(g, 'M34 40 Q42 54 34 68', null, 3); eye(g, 20, 49); },
    sunfish(g) { ink(g, 'M54 26 L70 2 L76 32Z', '#8FA0B8'); ink(g, 'M54 78 L70 98 L76 70Z', '#8FA0B8'); ink(g, 'M80 28 Q96 38 92 52 Q96 66 80 76Z', '#8FA0B8'); ink(g, 'M6 52 Q14 20 50 18 Q80 20 84 52 Q80 82 50 84 Q14 82 6 52Z', '#B5C3D6'); g.fillStyle = '#E6EDF5'; g.fill(oval(40, 70, 26, 10)); dots('#DCE6F1', 4, [[56, 34], [66, 48], [58, 62], [44, 32]])(g); eye(g, 24, 46, 5.4); ink(g, oval(9, 56, 4, 5), '#F2A3A3', 3); ink(g, 'M46 50 Q60 48 58 60 Q48 62 46 50Z', '#8FA0B8', 3); },
    hammerhead(g) { ink(g, 'M80 50 L97 18 L90 52 L97 72Z', '#76889E'); ink(g, 'M44 36 L58 10 L64 36Z', '#76889E'); ink(g, 'M40 62 L48 84 L58 62Z', '#76889E'); ink(g, 'M20 42 Q52 30 84 48 V55 Q52 72 20 62Z', '#8FA1B6'); g.fillStyle = '#EEF3F8'; g.fill(P('M22 58 Q54 64 80 54 Q54 70 22 60Z')); ink(g, 'M6 22 Q16 18 20 28 L24 52 L20 76 Q16 86 6 82 Q2 52 6 22Z', '#8FA1B6'); eye(g, 11, 28, 3.8); eye(g, 11, 76, 3.8); ink(g, 'M36 44 v12 M42 43 v13 M48 43 v13', null, 2.6); },
    whaleshark(g) { ink(g, 'M82 46 L98 14 L92 48 L98 74Z', '#4E7FA8'); ink(g, 'M54 30 L66 12 L68 34Z', '#4E7FA8'); ink(g, 'M36 66 L46 90 L56 66Z', '#4E7FA8'); ink(g, 'M4 40 Q10 28 40 28 Q70 30 86 46 V53 Q70 70 38 72 Q8 70 4 60Z', '#5F95C0'); g.save(); g.clip(P('M4 40 Q10 28 40 28 Q70 30 86 46 V53 Q70 70 38 72 Q8 70 4 60Z')); g.fillStyle = '#F2F7FB'; g.fill(oval(34, 74, 48, 13)); g.restore(); dots('#EAF4FB', 2.5, [[22, 34], [32, 36], [42, 34], [52, 38], [62, 40], [72, 45], [28, 43], [38, 44], [48, 46], [58, 48], [68, 52], [40, 53], [52, 55]])(g); ink(g, 'M4 54 Q14 58 24 55', null, 3.4); eye(g, 18, 46, 3.6); ink(g, 'M32 47 v11 M36 48 v11', null, 2.4); },

    damselfish: fish('#5B6E9E', '#C6D3EA', { fat: 1.08, fin: '#F2CF5B', extra: dots('#8FB3E0', 2.4, [[40, 44], [50, 42], [58, 50], [46, 54]]) }),
    clownfish: fish('#F78A33', '#FBA95A', { fat: 1.02, fin: '#F78A33', extra: both(lines(INK, 13, 'M32 20 Q38 54 32 88', 'M55 20 Q61 54 55 88'), lines('#FFFDF6', 7, 'M32 20 Q38 54 32 88', 'M55 20 Q61 54 55 88')) }),
    butterflyfish: fish('#FFD84D', '#FFF0A8', { fat: 1.35, fin: '#F5B82E', extra: both(lines('#3E3A3A', 9, 'M21 20 Q24 50 20 90'), lines('rgba(180,120,20,.6)', 2.6, 'M40 24 L62 70', 'M48 22 L70 64', 'M34 34 L54 78'), dots('#3E3A3A', 5, [[64, 40]])) }),
    bluetang: fish('#3D6FE0', '#5B8BF0', { fat: 1.22, fin: '#FFD23F', extra: (g) => { g.fillStyle = '#1F2F63'; g.fill(P('M34 30 Q60 22 74 46 Q62 44 58 54 Q48 60 46 46 Q42 38 34 42Z')); } }),
    seahorse(g) { ink(g, 'M64 40 Q82 42 80 60 L66 60Z', '#FBE08A', 3.5); const d = 'M46 26 Q66 30 60 54 Q54 72 60 82 Q68 94 54 94 Q44 92 48 84'; g.strokeStyle = INK; g.lineWidth = 27; g.stroke(P('M48 30 Q64 34 59 54')); g.lineWidth = 17; g.stroke(P(d)); g.strokeStyle = '#F7B23C'; g.lineWidth = 19; g.stroke(P('M48 30 Q64 34 59 54')); g.lineWidth = 9; g.stroke(P(d)); ink(g, 'M44 40 L12 40 Q8 34 12 30 L36 27 Q36 8 54 10 Q68 14 64 30 Q58 42 44 40Z', '#F7B23C'); ink(g, 'M46 11 L48 2 L54 9 L61 3 L62 14', '#F28A2E', 3); eye(g, 46, 24, 4); lines('#C97F1E', 3, 'M52 46 L66 44', 'M50 56 L64 56', 'M50 66 L58 67')(g); },
    parrotfish: fish('#39B5B0', '#A6E3D0', { fat: 1.12, fin: '#F58FB0', extra: (g) => { lines('#F58FB0', 4, 'M10 50 Q26 42 34 50', 'M10 60 Q22 60 32 64')(g); lines('rgba(30,110,120,.5)', 2.4, 'M42 38 q6 6 0 12 q6 6 0 12', 'M53 38 q6 6 0 12 q6 6 0 12', 'M63 42 q6 6 0 12')(g); g.fillStyle = '#FFF3C4'; g.fill(P('M2 48 L14 46 L14 62 L2 60Z')); } }),
    moray(g) { long('#E3C04B', '#F7E7A6', { w: 20, d: 'M18 34 Q40 18 48 46 Q54 74 74 70 Q92 64 88 46', fin: '#A98A2A' })(g); dots('#6B5418', 3.2, [[36, 30], [44, 40], [48, 54], [56, 66], [70, 71], [82, 64], [88, 52]])(g); ink(g, 'M2 36 L22 34 L8 46Z', '#B94F48', 3.2); eye(g, 20, 27, 3.8); },
    lionfish(g) { ['M34 40 L22 6', 'M42 36 L36 0', 'M50 34 L52 0', 'M58 36 L68 4', 'M36 66 L20 94', 'M46 70 L40 99', 'M56 68 L62 97'].forEach((d) => { g.strokeStyle = INK; g.lineWidth = 9; g.stroke(P(d)); g.strokeStyle = '#F5D9C0'; g.lineWidth = 3.6; g.stroke(P(d)); }); fish('#C8503C', '#F6DCC8', { fat: .95, fin: '#E88F6A', extra: both(lines('#FFF6E8', 4, 'M31 24 Q36 54 31 86', 'M41 24 Q46 54 41 86', 'M51 24 Q56 54 51 86', 'M61 30 Q66 54 61 80')) })(g); },

    lanternfish(g) { fish('#4A5578', '#7886B0', { fat: .74, fin: '#5E6B95' })(g); dots('#FFF0A0', 3.2, [[30, 63], [39, 66], [48, 66], [57, 63], [66, 58], [44, 50]])(g); dot(g, 21, 50, 7, '#FFFDF6'); eye(g, 21, 50, 4.4); },
    nautilus(g) { ['M26 58 Q10 56 4 66', 'M26 64 Q12 68 8 80', 'M30 70 Q20 78 20 92', 'M36 74 Q32 84 36 95'].forEach((d) => { g.strokeStyle = INK; g.lineWidth = 11; g.stroke(P(d)); g.strokeStyle = '#F4B99A'; g.lineWidth = 5; g.stroke(P(d)); }); ink(g, 'M24 66 Q14 24 52 14 Q92 14 94 52 Q90 88 56 84 Q34 82 24 66Z', '#FFF6E8'); lines('#D8694A', 7, 'M44 18 Q50 34 46 44', 'M62 14 Q62 32 58 42', 'M80 24 Q74 38 68 46', 'M92 44 Q80 50 72 52')(g); ink(g, 'M24 66 Q14 24 52 14 Q92 14 94 52 Q90 88 56 84 Q34 82 24 66Z', null); dot(g, 34, 60, 7, '#fff'); eye(g, 33, 60, 4); },
    blobfish(g) { ink(g, 'M8 62 Q6 26 46 22 Q84 24 94 58 Q98 82 74 86 H30 Q8 86 8 62Z', '#F3B7AE'); ink(g, 'M78 54 Q92 52 96 66 Q88 74 78 68Z', '#E79A92', 3.5); dot(g, 28, 46, 6, '#fff'); dot(g, 62, 46, 6, '#fff'); dot(g, 28, 47, 3.4, INK); dot(g, 62, 47, 3.4, INK); ink(g, 'M36 50 Q44 42 54 50 Q58 64 45 65 Q32 64 36 50Z', '#EFA79E', 3.4); ink(g, 'M20 76 Q45 62 70 76', null, 5); shine(g, 'M22 36 Q28 29 38 28'); },
    anglerfish(g) { ink(g, 'M44 24 Q36 2 14 10', null, 4.5); dot(g, 12, 13, 9, 'rgba(255,240,150,.95)'); ink(g, oval(12, 13, 6, 6), '#FFF3A0', 3); ink(g, 'M78 48 L96 32 L94 74 L78 62Z', '#5A4E6E'); ink(g, 'M8 52 Q18 20 54 22 Q84 28 86 54 Q82 88 48 90 Q18 88 8 70 L26 60Z', '#6E5F86'); ink(g, 'M8 52 L36 56 L8 72 Q4 62 8 52Z', '#3A2F45', 3.5); g.fillStyle = '#FFFDF6'; [['M12 53 l4 8 l3 -7Z'], ['M21 54 l3 7 l3 -6Z'], ['M12 71 l4 -8 l3 6Z'], ['M21 66 l3 -6 l2 4Z']].forEach(([d]) => g.fill(P(d))); eye(g, 38, 40, 5); ink(g, 'M54 60 Q68 58 66 70 Q56 74 54 60Z', '#8C7BA8', 3); },
    coelacanth(g) { ink(g, 'M38 28 L50 10 L56 30Z M62 32 L74 18 L76 38Z M36 72 L42 92 L52 72Z M62 70 L72 86 L76 64Z', '#4C6A8E', 3.8); ink(g, 'M78 36 Q98 34 96 52 Q98 70 78 66Z', '#4C6A8E'); ink(g, 'M4 54 Q12 32 40 26 Q70 28 84 46 V58 Q70 76 40 78 Q12 74 4 54Z', '#5F81A8'); dots('#E9F0F8', 3, [[36, 38, 4], [48, 36], [60, 40, 4], [44, 50], [56, 54, 4], [68, 52], [40, 64, 4], [54, 67], [66, 62]])(g); ink(g, 'M6 60 Q14 66 24 62 M30 36 Q38 52 30 68', null, 3); eye(g, 19, 47, 4.6); },
    oarfish(g) { long('#DCE4EE', '#FFFFFF', { w: 12, d: 'M14 28 Q28 14 40 34 Q50 54 62 44 Q74 34 82 56 Q86 72 96 78', fin: '#EE5A4F' })(g); ink(g, 'M14 22 L8 2 M18 20 L20 1 M23 20 L32 4', null, 6); lines('#EE5A4F', 3, 'M14 22 L8 2', 'M18 20 L20 1', 'M23 20 L32 4')(g); ink(g, 'M4 34 Q8 20 22 22 L22 36 Q12 40 4 34Z', '#DCE4EE', 3.5); eye(g, 15, 28, 3.4); }
  };
}
