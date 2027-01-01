/* 미술관의 그림 열여섯 점: 이야기, 진짜를 알아보는 세 가지, 가짜의 틀린 곳, 그리고 수요일마다 바뀌는 그림 장수의 물건.
   true: 진짜 그림에 모두 맞는 말 세 가지 · odd: 그 가운데 가짜가 어긴 것의 번호 · slip: 가짜가 틀린 곳. 그림은 artworks.js와 artworks2.js */
import { PICS } from './artworks.js';
import './artworks2.js';

const KO = '우리 옛 그림', WORLD = '세계의 명화';
export const PAINTINGS = {
  ssireum: { name: '씨름', by: '김홍도', when: '조선 18세기', at: '국립중앙박물관 · 보물 『단원풍속도첩』', wing: KO, true: ['엿장수가 씨름판을 등지고 딴 데를 봐요.', '구경꾼들이 둥글게 둘러앉았어요.', '바닥에 벗어 둔 신발이 있어요.'], odd: 0, slip: '이 그림은 엿장수가 씨름판을 보고 있어요. 진짜 그림에서는 혼자만 딴 데를 봐요.', text: '구경꾼이 둥글게 둘러앉고, 한가운데에서 두 씨름꾼이 힘을 겨뤄요. 배경을 하나도 그리지 않아서 사람들의 표정과 몸짓이 더 잘 보여요.' },
  seodang: { name: '서당', by: '김홍도', when: '조선 18세기', at: '국립중앙박물관 · 보물 『단원풍속도첩』', wing: KO, true: ['아이들이 모두 아홉 명이에요.', '가운데 아이가 훌쩍훌쩍 울어요.', '훈장님 앞에 작은 책상이 있어요.'], odd: 1, slip: '이 그림은 가운데 아이가 웃고 있어요. 진짜 그림에서는 훌쩍훌쩍 울어요.', text: '훈장님 앞에서 한 아이가 훌쩍이고, 둘러앉은 친구들은 웃음을 참지 못해요. 조선 시대 서당의 모습을 정답게 담았어요.' },
  inwang: { name: '인왕제색도', by: '정선', when: '1751년', at: '국립중앙박물관 · 국보', wing: KO, true: ['산허리에 하얀 물안개가 깔렸어요.', '커다란 바위산을 짙은 먹으로 칠했어요.', '기와집이 오른쪽 아래에 있어요.'], odd: 2, slip: '이 그림은 기와집이 왼쪽 아래에 있어요. 진짜 그림에서는 오른쪽 아래에 있어요.', text: '비가 갠 뒤 물안개가 피어오르는 서울 인왕산이에요. 상상 속의 산이 아니라 우리 땅의 진짜 산을 보고 그렸어요. 정선이 일흔 살이 훌쩍 넘어서 그린 그림이에요.' },
  sehando: { name: '세한도', by: '김정희', when: '1844년', at: '국립중앙박물관 · 국보', wing: KO, true: ['집 한 채와 나무 네 그루가 있어요.', '집에 난 창이 동그래요.', '오른쪽 늙은 소나무가 구불구불해요.'], odd: 1, slip: '이 그림은 창이 네모나요. 진짜 그림에서는 창이 동그래요.', text: '제주도에서 귀양살이하던 김정희가, 잊지 않고 귀한 책을 보내 준 제자 이상적에게 고마운 마음으로 그려 준 그림이에요. 추워진 뒤에야 소나무와 잣나무가 늘 푸른 줄 안다는 논어 구절이 함께 적혀 있어요.' },
  wolha: { name: '월하정인', by: '신윤복', when: '조선 후기', at: '간송미술관 · 국보 『혜원전신첩』', wing: KO, true: ['달의 볼록한 쪽이 위를 보고 있어요.', '선비가 초롱불을 들고 있어요.', '여인이 쓰개치마를 둘렀어요.'], odd: 0, slip: '이 그림은 달이 옆으로 볼록한 초승달이에요. 진짜 그림에서는 볼록한 쪽이 위를 봐요.', text: '달빛 아래 담장 모퉁이에서 두 사람이 만났어요. 두 사람의 마음은 두 사람만 안다고 적혀 있지요. 위가 볼록한 달은 보통 밤에는 볼 수 없어서, 1793년의 부분 월식을 그렸다고 보는 학자도 있어요.' },
  miindo: { name: '미인도', by: '신윤복', when: '조선 후기', at: '간송미술관 · 보물', wing: KO, true: ['머리에 커다란 가체를 올렸어요.', '저고리의 깃과 고름이 자줏빛이에요.', '치마가 옅은 쪽빛이에요.'], odd: 2, slip: '이 그림은 치마가 붉은 다홍빛이에요. 진짜 그림에서는 옅은 쪽빛이에요.', text: '커다란 가체에 짧은 저고리, 풍성한 치마를 입은 조선 여인이에요. 가슴에 서린 봄기운을 붓끝으로 옮겼다는 뜻의 글을 화가가 직접 적어 두었어요.' },
  irwol: { name: '일월오봉도', by: '궁중 화가들', when: '조선', at: '국립고궁박물관 등', wing: KO, true: ['봉우리가 다섯이고 가운데가 가장 커요.', '붉은 해는 오른쪽, 하얀 달은 왼쪽에 떴어요.', '폭포 두 줄기가 쏟아져요.'], odd: 1, slip: '이 그림은 해와 달의 자리가 바뀌었어요. 진짜 그림에서는 해가 오른쪽, 달이 왼쪽이에요.', text: '임금님의 자리 뒤에 펼쳐 두던 병풍 그림이에요. 해와 달, 다섯 봉우리, 소나무와 물결이 담겨 있어요. 궁궐의 화가들이 여러 벌을 그렸지만 이름은 남아 있지 않아요.' },
  kkachi: { name: '까치와 호랑이', by: '이름 모를 화가', when: '조선 후기', at: '여러 박물관에 남은 민화', wing: KO, true: ['호랑이 눈이 동그랗고 노래요.', '소나무 가지에 새가 앉았어요.', '새의 배가 하얀 까치예요.'], odd: 2, slip: '이 그림은 새가 온통 까만 까마귀예요. 진짜 그림에서는 배가 하얀 까치예요.', text: '까치는 좋은 소식을 가져오고 호랑이는 나쁜 기운을 막아 준다고 믿어서, 새해에 집에 붙이던 그림이에요. 무서운 호랑이를 일부러 익살스럽게 그렸어요.' },
  monarija: { name: '모나리자', by: '레오나르도 다빈치', when: '1503년 무렵부터', at: '프랑스 루브르 박물관', wing: WORLD, true: ['오른손을 왼손 위에 포갰어요.', '목걸이나 귀고리를 하지 않았어요.', '뒤쪽에 굽은 길과 다리가 보여요.'], odd: 1, slip: '이 그림은 진주 목걸이를 했어요. 진짜 그림에서는 장신구를 하나도 하지 않았어요.', text: '포플러 나무판에 그린 초상화예요. 윤곽선을 안개처럼 부드럽게 번지게 칠해서, 웃는 것 같기도 하고 아닌 것 같기도 해요.' },
  jinju: { name: '진주 귀고리를 한 소녀', by: '요하네스 페르메이르', when: '1665년 무렵', at: '네덜란드 마우리츠하위스', wing: WORLD, true: ['머리띠는 파랗고 늘어뜨린 천은 노래요.', '커다란 진주 귀고리를 했어요.', '어깨 너머로 이쪽을 돌아봐요.'], odd: 0, slip: '이 그림은 머리에 두른 천의 색이 바뀌었어요. 진짜 그림에서는 머리띠가 파랗고 늘어뜨린 천이 노래요.', text: '누구를 그린 초상화가 아니라, 표정과 차림새를 그려 본 얼굴 그림이에요. 네덜란드에서는 이런 그림을 트로니라고 불렀어요.' },
  keunpado: { name: '가나가와 해변의 큰 파도', by: '가쓰시카 호쿠사이', when: '1831년 무렵', at: '여러 박물관에 남은 목판화', wing: WORLD, true: ['파도 아래로 눈 덮인 산이 보여요.', '파도 끝이 갈고리처럼 갈라졌어요.', '배가 모두 세 척이에요.'], odd: 2, slip: '이 그림은 배가 두 척뿐이에요. 진짜 그림에는 세 척이 있어요.', text: '후지산을 여러 곳에서 바라본 판화 묶음 가운데 하나예요. 파도가 어찌나 큰지 후지산이 조그맣게 보여요. 판화라서 여러 장을 찍었고, 세계 여러 박물관에 남아 있어요.' },
  byeolbam: { name: '별이 빛나는 밤', by: '빈센트 반 고흐', when: '1889년', at: '미국 뉴욕 현대미술관', wing: WORLD, true: ['왼쪽에 사이프러스 나무가 우뚝해요.', '오른쪽 위의 달이 이지러졌어요.', '마을에 뾰족한 교회 탑이 있어요.'], odd: 1, slip: '이 그림은 달이 둥근 보름달이에요. 진짜 그림에서는 한쪽이 이지러진 달이에요.', text: '프랑스 생레미의 병원 창밖으로 본 새벽하늘에 상상을 더해서 그렸어요. 나무 옆에서 하얗게 빛나는 큰 별은 금성이라고 해요.' },
  haebaragi: { name: '해바라기', by: '빈센트 반 고흐', when: '1888년', at: '영국 런던 내셔널 갤러리', wing: WORLD, true: ['해바라기가 모두 열다섯 송이예요.', '꽃병에 푸른 줄이 그어져 있어요.', '꽃병에 Vincent라고 적혀 있어요.'], odd: 2, slip: '이 그림은 꽃병의 글자가 Vinsent예요. 진짜 그림에는 Vincent라고 적혀 있어요.', text: '친구 고갱이 지낼 방을 꾸미려고 그린 해바라기 그림 가운데 하나예요. 벽도 꽃도 탁자도 거의 노란색인데 저마다 다르게 빛나요.' },
  jeolgyu: { name: '절규', by: '에드바르 뭉크', when: '1893년', at: '노르웨이 국립미술관', wing: WORLD, true: ['다리 뒤쪽에 걸어가는 사람이 두 명이에요.', '하늘이 붉은 물결처럼 일렁여요.', '두 손으로 얼굴을 감쌌어요.'], odd: 0, slip: '이 그림은 뒤에 걸어가는 사람이 세 명이에요. 진짜 그림에서는 두 명이에요.', text: '해 질 녘에 친구 둘과 걷던 뭉크가, 붉게 물든 하늘 아래에서 커다란 비명이 자연을 꿰뚫는 것 같았던 느낌을 그렸어요.' },
  isak: { name: '이삭 줍는 사람들', by: '장프랑수아 밀레', when: '1857년', at: '프랑스 오르세 미술관', wing: WORLD, true: ['앞쪽에 여인이 세 명 있어요.', '멀리 커다란 짚가리가 쌓여 있어요.', '멀리 오른쪽에 말을 탄 사람이 있어요.'], odd: 2, slip: '이 그림은 멀리 말을 탄 사람이 없어요. 진짜 그림에는 오른쪽 멀리에 일을 지켜보는 사람이 말을 타고 있어요.', text: '추수가 끝난 밭에서 남은 이삭을 줍는 세 여인이에요. 멀리 쌓인 넉넉한 짚가리와 견주어 보면 세 사람의 굽은 등이 더 크게 느껴져요.' },
  suryeon: { name: '수련 연못', by: '클로드 모네', when: '1899년', at: '영국 런던 내셔널 갤러리', wing: WORLD, true: ['연못에 수련이 가득 피었어요.', '다리가 푸른빛 도는 초록색이에요.', '다리가 무지개처럼 둥글게 휘었어요.'], odd: 1, slip: '이 그림은 다리가 빨간색이에요. 진짜 그림에서는 푸른빛이 도는 초록색이에요.', text: '모네는 지베르니 집에 연못을 만들고 일본식 다리를 놓았어요. 그리고 같은 연못을 몇 번이고 다시 그리며 빛이 바뀌는 모습을 담았어요.' }
};
export const ART = { cost: 1500, max: 2 };
export const WINGS_OF = [KO, WORLD];

/* ---------- 물건 이름: pt + 그림은 진짜, pf + 그림은 가짜 ---------- */
export const real = (p) => `pt${p}`, fake = (p) => `pf${p}`;
/* 벽에 걸 때의 그림 크기 [폭, 높이]: 그림마다 넓이는 비슷하게, 너무 길거나 높지 않게 */
export function sizeOfPic(p, area, maxW, maxH) { const q = PICS[p].w / PICS[p].h; let w = Math.sqrt(area * q); w = Math.min(w, maxW, maxH * q); return [w, w / q]; }
export const HANG = { area: 1.45, w: 2.2, h: 1.6 };
const wide = (p) => Math.round((sizeOfPic(p, HANG.area, HANG.w, HANG.h)[0] + .22) * 10) / 10;
export const ART_ITEMS = Object.fromEntries(Object.keys(PAINTINGS).flatMap((p) => [0, 1].map((f) => [f ? fake(p) : real(p), { name: '', kind: 'decor', group: 'art', wall: 1, w: wide(p), art: p, fake: f, note: '' }])));

/* ---------- 감정: 느루가 보기 전에는 진짜인지 가짜인지 이름에 드러나지 않아요 ---------- */
export const known = (met, id) => !!met[`ap:${id}`];
export function rename(met) {
  Object.entries(ART_ITEMS).forEach(([id, it]) => { const v = PAINTINGS[it.art], k = known(met, id); it.name = `「${v.name}」 ${k ? (it.fake ? '가짜' : '진품') : '그림'}`; it.note = k ? it.fake ? `${v.by}의 그림을 베낀 가짜예요. 그래도 집에 걸면 멋져요.` : `${v.by}의 그림이에요. 미술관에 기증할 수 있어요.` : `${v.by}의 그림... 같아요. 진짜인지는 박물관의 느루가 감정해 줘요.`; });
}
rename({});
export const appraised = (met) => Object.keys(PAINTINGS).filter((p) => known(met, real(p))).length;
/* 기증할 수 있는지: 감정을 받은 진짜만 */
export const givable = (met, it, id) => !it.art || !it.fake && known(met, id);

/* ---------- 그림 장수가 오는 날 (한국 날짜로 수요일) ---------- */
const DAY = 864e5, KST = 9 * 3600e3, FIRST = Date.UTC(2027, 0, 6) / DAY;
export function artDay(ms) { const day = Math.floor((ms + KST) / DAY), week = Math.floor((day - FIRST) / 7); return { day, week, open: (day - FIRST) % 7 === 0, left: (week + 1) * 7 + FIRST - day }; }
/* 여덟 주에 한 바퀴: 앞의 네 주와 뒤의 네 주에 열여섯 점이 한 번씩 나오고, 앞에서 가짜였던 그림은 뒤에서 진짜로 나와요. 한 주에 가짜는 한 점에서 세 점 */
function plan(round) {
  let s = (Math.abs(round) * 7919 + 4127) % 2147483647; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }, mix = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, all = Object.keys(PAINTINGS), four = (l) => [0, 4, 8, 12].map((i) => l.slice(i, i + 4));
  for (let i = 0; i < 5; i++) rnd(); const bad = new Set(), a = four(mix(all)), many = mix([1, 2, 2, 3]); a.forEach((g, i) => mix(g).slice(0, many[i]).forEach((p) => bad.add(p))); let b; do b = four(mix(all)); while (b.some((g) => { const n = g.filter((p) => !bad.has(p)).length; return n < 1 || n > 3; }));
  return [...a.map((g) => g.map((p) => (bad.has(p) ? fake(p) : real(p)))), ...b.map((g) => g.map((p) => (bad.has(p) ? real(p) : fake(p))))];
}
const plans = {};
export function stockOf(week) { const r = Math.floor(week / 8); plans[r] = plans[r] || plan(r); return plans[r][week - r * 8]; }
