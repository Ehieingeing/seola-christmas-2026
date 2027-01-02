/* 특별 리미티드: 곰실 상점 '이번 특별전'에 3일마다 세 가지씩 바뀌어 들어오는 물건 서른 가지.
   여기는 이름, 값, 순서. 사는 법과 3일 계산은 limited.js, 모양은 lotart.js·lotart2.js, 꾸미개 그림은 loticons.js에 있어요.
   앞의 여섯 가지(goods.js의 limited: 1)는 팔릴 때까지 늘 있고, 여기 것(limited: 2)은 자기 차례에만 보여요.
   새로 더할 때는 LOTS 맨 끝에만 넣어요. 중간에 끼우면 지금 진열된 물건이 갑자기 바뀌어요 */
import { FURNITURE, STYLE, G } from './goods.js';

export const LOTS = [
  { name: '눈꽃 무도회', say: '눈의 여왕님이 창고를 정리했대!', ids: ['snowtiara', 'frostharp', 'icehearth'] },
  { name: '과자 나라', say: '절대 먹으면 안 돼. ...나는 안 먹었어. 진짜야.', ids: ['lollystaff', 'macaronsofa', 'chocofountain'] },
  { name: '우주 여행', say: '부엉이 망원경으로 보고 주문한 물건들이야!', ids: ['astrohelm', 'orrery', 'rocketship'] },
  { name: '숲속 요정', say: '버섯 밑에서 주웠는데, 밤마다 혼자 반짝여.', ids: ['fairylantern', 'mushbed', 'fairyswing'] },
  { name: '옛날 궁궐', say: '느루 할아버지가 눈이 휘둥그레졌어. 아주 천천히.', ids: ['jokduri', 'nacrecabinet', 'flowerpalan'] },
  { name: '바다 보물', say: '별주부가 용궁 창고에서 몰래... 아니, 정식으로 가져왔어!', ids: ['pearltrident', 'clambed', 'dolphinfountain'] },
  { name: '태엽 나라', say: '뚝딱이 사흘 밤을 새워 나사를 조였어. 째깍째깍!', ids: ['gearhat', 'cuckooclock', 'windupelephant'] },
  { name: '달밤 음악회', say: '가게 문을 닫아도 어디선가 노랫소리가 나.', ids: ['goldmic', 'musicbox', 'moongramophone'] },
  { name: '빙글빙글 서커스', say: '내 사촌이 서커스단에 있거든. 공을 아주 잘 타!', ids: ['magichat', 'ballbear', 'teacupride'] },
  { name: '봄맞이 꽃잔치', say: '토밍이 봄을 미리 조금 빌려 왔대.', ids: ['butterflyfan', 'tulipchair', 'cherrygarden'] }
];

const lot = (o) => Object.fromEntries(Object.entries(o).map(([id, q]) => [id, { limited: 2, ...q }]));
Object.assign(FURNITURE, G('lux', lot({
  frostharp: { name: '얼음 하프', w: 1.5, d: 1, tall: 2.1, cost: 7800, use: ['연주하기', '또로롱~ 손끝에서 눈꽃이 피었어요', 'concert'], note: '줄을 튕기면 눈송이가 하나씩 떨어져요.' },
  icehearth: { name: '푸른 불꽃 얼음 벽난로', w: 2, d: 1, tall: 2.6, cost: 14500, use: ['불 쬐기', '푸른 불꽃인데 이상하게 따뜻해요', 'cold'], note: '얼음 벽돌로 쌓았는데 불을 피워도 안 녹아요.' },
  macaronsofa: { name: '마카롱 소파', w: 2.5, d: 1.5, tall: 1.5, cost: 7000, note: '앉으면 바사삭 소리가 나지만 부서지지는 않아요.' },
  chocofountain: { name: '초콜릿 분수 식탁', w: 2, d: 2, tall: 2.3, cost: 14000, use: ['찍어 먹기', '딸기를 퐁당! 입가에 초콜릿이 묻었어요', 'cake'], note: '딸기, 마시멜로, 마카롱을 콕 찍어 먹어요. 리필은 끝이 없어요.' },
  orrery: { name: '빙글빙글 태양계', w: 2, d: 2, tall: 2.1, cost: 8400, use: ['돌려 보기', '행성 여덟 개가 나란히 인사했어요', 'spark'], note: '수성부터 해왕성까지 여덟 행성이 쉬지 않고 돌아요.' },
  rocketship: { name: '종이 로켓', w: 2.5, d: 2.5, out: 1, tall: 4, ride: 1, cost: 19000, use: ['타기', '5, 4, 3, 2, 1... 달님 옆까지 다녀왔어요!', 'ride'], note: '안전띠 대신 꼭 끌어안고 타요. 발사!' },
  mushbed: { name: '버섯 지붕 침대', w: 2, d: 2.5, tall: 2.4, cost: 8600, use: ['눕기', '요정들이 자장가를 불러 줬어요', 'sleep'], note: '버섯 갓이 지붕이라 꿈에 비가 와도 안 젖어요.' },
  fairyswing: { name: '요정 꽃그네', w: 2.5, d: 1.5, out: 1, tall: 2.9, cost: 15000, note: '나무 두 그루가 손을 맞잡아 만든 그네예요. 요정들이 둘레를 날아다녀요.' },
  nacrecabinet: { name: '학이 나는 자개장', w: 2, d: 1, tall: 2.1, cost: 8800, use: ['열어 보기', '색동 이불이 차곡차곡 들어 있어요', 'gold'], note: '조개껍데기를 하나하나 오려 붙였어요. 보는 자리마다 빛이 달라져요.' },
  flowerpalan: { name: '구름 꽃가마', w: 3, d: 2.5, out: 1, tall: 2.9, ride: 1, cost: 18000, use: ['타기', '두둥실~ 구름이 가마를 메고 마을을 한 바퀴 돌았어요', 'ride'], note: '가마꾼 대신 구름 넷이 메고 가요.' },
  clambed: { name: '진주조개 침대', w: 2, d: 2.5, tall: 1.9, cost: 9200, use: ['눕기', '쏴아... 파도 소리에 스르르 잠들었어요', 'sleep'], note: '아침마다 조개가 살짝 하품을 해요.' },
  dolphinfountain: { name: '돌고래 분수', w: 3, d: 3, out: 1, tall: 2.9, cost: 17000, use: ['물장구치기', '끼이익~ 돌고래들이 물을 튀기며 웃었어요', 'water'], note: '돌고래 세 마리가 차례차례 뛰어올라요.' },
  cuckooclock: { name: '뻐꾸기 대시계', w: 1.5, d: 1, tall: 2.6, cost: 8000, use: ['태엽 감기', '뻐꾹! 뻐꾹! 뻐꾸기가 신나서 두 번 더 울었어요', 'bell'], note: '진짜 지금 시각을 가리켜요. 뻐꾸기는 가끔 심심하면 나와요.' },
  windupelephant: { name: '태엽 코끼리', w: 3, d: 3, out: 1, tall: 2.4, ride: 1, cost: 18500, use: ['타기', '뚜벅뚜벅, 째깍째깍! 태엽이 다 풀릴 때까지 걸었어요', 'ride'], note: '등에 태엽을 감으면 코를 흔들며 걸어요.' },
  musicbox: { name: '발레리나 오르골', w: 1.5, d: 1.5, tall: 1.8, cost: 7600, use: ['태엽 감기', '딩딩동~ 발레리나가 한 바퀴 더 돌았어요', 'waltz'], note: '뚜껑을 열면 토끼 발레리나가 춤을 춰요.' },
  moongramophone: { name: '달빛 축음기', w: 1.5, d: 1.5, tall: 2.7, cost: 14000, use: ['음반 틀기', '지지직... 달나라 노래가 흘러나와요', 'concert'], note: '초승달이 나팔을 안고 있어요. 달 뜨는 밤에 들으면 더 좋아요.' },
  ballbear: { name: '공 타는 아기 곰', w: 1.5, d: 1.5, tall: 2.3, cost: 8700, use: ['박수 치기', '아기 곰이 공을 하나 더 던져 올렸어요!', 'party'], note: '하루 종일 공을 세 개나 던지는데 한 번도 안 떨어뜨렸어요.' },
  teacupride: { name: '빙글빙글 찻잔', w: 4, d: 4, out: 1, tall: 2.5, ride: 1, cost: 19000, use: ['타기', '어질어질~ 세상이 아직도 돌고 있어요', 'ride'], note: '찻잔 네 개가 찻주전자 둘레를 돌아요. 차 마시고 바로 타지 마세요.' },
  tulipchair: { name: '튤립 의자', w: 1.5, d: 1.5, tall: 1.6, cost: 7200, note: '꽃잎이 포근하게 안아 줘요. 꿀벌이 가끔 자리를 맡아요.' },
  cherrygarden: { name: '벚꽃 연못 정원', w: 3, d: 3, out: 1, tall: 2.8, cost: 17500, use: ['잉어 부르기', '첨벙! 잉어들이 꽃잎 사이로 모여들었어요', 'water'], note: '빨간 무지개다리 밑으로 비단잉어가 헤엄쳐요. 일 년 내내 꽃잎이 흩날려요.' }
})));
Object.assign(STYLE, lot({
  snowtiara: { name: '눈꽃 티아라', kind: 'wear', slot: 'head', size: 1.25, dy: .06, cost: 3600, lux: 1, note: '이마가 조금 시원해요. 무도회에 딱이에요.' },
  lollystaff: { name: '왕사탕 지팡이', kind: 'wear', slot: 'hand', size: 1.4, dx: .2, hy: .1, cost: 3200, lux: 1, note: '핥으면 안 돼요. 종이거든요. ...한 번만요?' },
  astrohelm: { name: '우주인 헬멧', kind: 'wear', slot: 'head', size: 2.02, dy: -.62, cost: 4200, lux: 1, note: '쓰고 말하면 목소리가 울려요. 여기는 종이섬, 응답하라!' },
  fairylantern: { name: '요정 등불', kind: 'wear', slot: 'hand', size: 1.2, dx: .16, cost: 3800, lux: 1, note: '요정이 안에서 낮잠을 자요. 살살 들어 주세요.' },
  jokduri: { name: '꽃 족두리', kind: 'wear', slot: 'head', size: 1.1, dy: .06, cost: 3900, lux: 1, note: '구슬이 찰랑찰랑! 저절로 사뿐사뿐 걷게 돼요.' },
  pearltrident: { name: '진주 삼지창', kind: 'wear', slot: 'hand', size: 1.45, dx: .25, hy: .14, cost: 4000, lux: 1, note: '들고 있으면 파도가 인사를 해요.' },
  gearhat: { name: '태엽 신사 모자', kind: 'wear', slot: 'head', size: 1.3, dy: .12, cost: 3800, lux: 1, note: '톱니가 돌아가면 좋은 생각이 떠올라요.' },
  goldmic: { name: '황금 마이크', kind: 'wear', slot: 'hand', size: 1.1, dx: .1, hy: .06, cost: 3500, lux: 1, note: '아아, 마이크 시험 중. 오늘의 가수는 나예요!' },
  magichat: { name: '토끼 나오는 마술 모자', kind: 'wear', slot: 'head', size: 1.35, dy: .16, cost: 3700, lux: 1, note: '토밍은 아니래요. 토밍의 팔촌이래요.' },
  butterflyfan: { name: '나비 부채', kind: 'wear', slot: 'hand', size: 1.25, dx: .28, hy: .12, cost: 3200, lux: 1, note: '부치면 꽃향기가 나는 바람이 불어요.' }
}));
