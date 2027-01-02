/* 겨울 놀이터·신문·찻집·건물 놀이에서 얻는 물건들. 여기는 이름과 설명, 모양은 trinketart.js에 있어요.
   값(cost)이나 재료(make)가 없는 것은 설명(note)에 얻는 방법을 적어요. 도감에서 그대로 보여 줘요 */
import { FURNITURE, STYLE, G } from './goods.js';

/* 종이 인형: 곰실 상점의 캡슐 뽑기에서 나와요. [이름, 몸 색, 배 색, 나올 정도] */
export const FIGS = { bunny: ['토밍', '#FFF4EA', '#FFD9E2', 10], bear: ['곰실', '#C98A55', '#F3D9B4', 10], cat: ['치즈', '#F6B65C', '#FFF1D6', 10], penguin: ['뒤뚱', '#4A5A82', '#FFFDF6', 10], sheep: ['몽글', '#FFF8EC', '#F6DCC4', 10], squirrel: ['다람', '#C9773F', '#FBE3C2', 10], hedgehog: ['도치', '#8C6A52', '#F6DFC2', 10], turtle: ['느루', '#7DB86A', '#F2E6B4', 8], owl: ['부엉', '#8E7468', '#EADBC8', 8], capybara: ['둥실', '#B98A5E', '#DDB98E', 8], beaver: ['뚝딱', '#9A6844', '#E5C49C', 8], rooster: ['새벽', '#FFFDF6', '#F7D9A0', 8], fox: ['눈송', '#F7FBFF', '#DCEAF8', 3] };
/* 주민 찻잔: 찻집에서 그 친구가 단골이 되면 줘요 */
export const CUPS = { bear: ['꿀단지', '#F2B84B'], bunny: ['당근', '#F7944A'], cat: ['생선', '#F6C66A'], penguin: ['얼음', '#8FC7F2'], sheep: ['양털', '#F6DCE6'], squirrel: ['도토리', '#C98A55'], owl: ['별밤', '#5868B8'], capybara: ['귤', '#F9A13B'], beaver: ['나이테', '#B98050'], rooster: ['해돋이', '#EC5448'] };
Object.assign(FURNITURE,
  G('prop', {
    icelantern: { name: '얼음 등불', cost: 1600, note: '녹지 않는 얼음 속에 작은 불이 살아요.' },
    icefishstool: { name: '얼음낚시 의자', note: '겨울 놀이터 얼음낚시에서 250점을 넘으면 받아요.' },
    sledcup: { name: '황금 썰매 트로피', cased: 1, note: '겨울 놀이터 눈썰매에서 금메달을 따거나 그 주 1등을 하면 집의 트로피 진열장에 저절로 놓여요.' },
    /* 주말 퀴즈 대회 상품 (모양은 quizart.js) */
    histcup: { name: '황금 첨성대 트로피', cased: 1, note: '한국사 퀴즈에서 1등을 했어요. 집의 트로피 진열장에 저절로 놓여요.' },
    wordcup: { name: '황금 붓 트로피', cased: 1, note: '우리말 겨루기에서 1등을 했어요. 집의 트로피 진열장에 저절로 놓여요.' },
    shadecup: { name: '황금 전구 트로피', cased: 1, note: '그림자 맞히기에서 1등을 했어요. 집의 트로피 진열장에 저절로 놓여요.' },
    palacescreen: { name: '해와 달 병풍', w: 1.9, use: ['앞에 서 보기', '에헴! 임금님이 된 기분이에요', 'gold'], note: '한국사 퀴즈 참가 기념품이에요. 조선의 궁궐 병풍 일월오봉도를 본떠 접었어요.' },
    hangulblocks: { name: '한글 나무 블록', use: ['쌓아 보기', ['ㄱ, ㅏ, ㄴ... "간"이 됐어요!', '와르르... 다시 쌓아야겠어요', 'ㅁ, ㅏ, ㄴ... "만"이 됐어요!'], 'spark'], note: '우리말 겨루기 참가 기념품이에요.' },
    shadowlamp: { name: '그림자 극장', use: ['불 켜기', '토끼 그림자가 깡충 뛰었어요', 'spark'], note: '그림자 맞히기 참가 기념품이에요.' },
    snowglobe: { name: '종이섬 스노볼', use: ['흔들기', '사르르... 작은 종이섬에 눈이 내려요', 'cold'], note: '겨울 놀이터에서 눈사람 세 명을 만들면 그 눈사람이 편지로 보내 줘요.' },
    newsstack: { name: '묶은 신문 뭉치', note: '종이섬 신문의 낱말 퀴즈를 세 번 풀면 받아요.' },
    brushjar: { name: '유물 솔 통', note: '박물관 로비의 작업대에서 유물을 열 번 솔질하면 받아요.' },
    capsulebox: { name: '꼬마 캡슐 기계', use: ['돌려 보기', '데구루루... 안이 비었지만 소리가 좋아요', 'bell'], note: '곰실 상점의 종이 인형을 모두 모으면 받아요.' },
    stampset: { name: '출근 도장 세트', use: ['콩! 찍기', '콩! 참 잘했어요', 'spark'], note: '마을사무소에 스물여덟 번 출근하면 받아요.' },
    ...Object.fromEntries(Object.entries(FIGS).map(([id, [name]]) => [`fig${id}`, { name: `${name} 종이 인형`, fig: id, note: '곰실 상점의 캡슐 기계에서 나와요.' }])),
    ...Object.fromEntries(Object.entries(CUPS).map(([id, [name]]) => [`cup${id}`, { name: `${name} 찻잔`, cup: id, use: ['한 모금', '호로록... 따뜻해요', 'steam'], note: `솔방울 찻집에서 일손을 도와 ${FIGS[id][0]}의 입맛을 세 번 맞히면 줘요.` }]))
  }),
  /* 장난 상자(선물하면 열 때 튀어나와요)와 장난꾸러기 너구리(raccoon.js)에게서 얻는 것 */
  G('prop', {
    jackbox: { name: '깜짝 인형 상자', cost: 160, boo: 1, use: ['뚜껑 열기', '띠용! 용수철 인형이 튀어나왔어요', 'boing'], note: '포장해서 친구에게 선물해 보세요. 열자마자 인형이 튀어나와요!' },
    tootbox: { name: '방귀 방석', cost: 160, boo: 1, use: ['앉는 척하기', ['뿌우웅~ 제가 안 그랬어요', '뽀옹... 누구야!'], 'toot'], note: '포장해서 친구에게 선물해 보세요. 여는 순간 엄청난 소리가 나요!' },
    raccoondoll: { name: '밤톨이 인형', lucky: 1, use: ['볼 콕 누르기', ['"나 아니야!"라고 하는 것 같아요', '눈이 마주치자 슬쩍 피했어요'], 'love'], note: '장난꾸러기 너구리 밤톨이를 잡으면 받아요.' },
    raccoonsack: { name: '장난꾸러기 보따리', lucky: 1, use: ['뒤져 보기', ['단추, 조개, 병뚜껑... 보물이 가득해요', '어라, 내 양말이 왜 여기에?'], 'gold'], note: '장난꾸러기 너구리 밤톨이를 잡으면 받아요.' }
  }),
  /* 깜짝 만남(lucky.js)에서만 얻는 장식 */
  G('prop', {
    butterflydome: { name: '나비 유리 정원', lucky: 1, use: ['들여다보기', '나비가 꽃 위에서 쉬고 있어요', 'spark'], note: '황금 나비와 친구가 되면 받아요.' },
    butterflybox: { name: '황금 나비 오르골', lucky: 1, use: ['태엽 감기', '띠리링... 나비가 빙글빙글 춤춰요', 'bell'], note: '황금 나비와 친구가 되면 받아요.' },
    rainbowpot: { name: '무지개 항아리', lucky: 1, use: ['손 넣어 보기', ['반짝! 손끝에 무지개 가루가 묻었어요', '동전 초콜릿이었어요. 얌!'], 'gold'], note: '무지개 끝에서 찾은 항아리예요.' },
    cloudcushion: { name: '구름 방석', lucky: 1, use: ['폭 눌러 보기', '폭신... 구름이 간지럽다고 웃어요', 'love'], note: '무지개 끝의 항아리에서 나와요.' },
    moonpot: { name: '달빛 꽃 화분', lucky: 1, use: ['달빛 쐬기', '꽃잎이 사르르 열렸어요', 'spark'], note: '맑은 밤에 달빛 꽃을 만나면 받아요.' },
    dewlamp: { name: '달빛 이슬 등', lucky: 1, use: ['톡 건드리기', '또르르... 빛나는 이슬이 떨어질 듯 말 듯', 'click'], note: '맑은 밤에 달빛 꽃을 만나면 받아요.' },
    moonrabbit: { name: '달토끼 떡방아', lucky: 1, use: ['떡 찧기', '쿵덕! 쿵덕! 달나라 떡이 쫀득해요', 'knock'], note: '맑은 밤에 달빛 꽃을 만나면 받아요.' },
    babysquirrel: { name: '아기 다람쥐 인형', lucky: 1, use: ['안아 주기', '도토리 냄새가 솔솔 나요', 'love'], note: '길 잃은 아기 동물을 엄마에게 데려다주면 받아요.' },
    babyduck: { name: '아기 오리 인형', lucky: 1, use: ['안아 주기', '꽥! 누르면 소리가 나요', 'love'], note: '길 잃은 아기 동물을 엄마에게 데려다주면 받아요.' },
    babybunny: { name: '아기 토끼 인형', lucky: 1, use: ['안아 주기', '귀가 살랑! 움직인 것 같아요', 'love'], note: '길 잃은 아기 동물을 엄마에게 데려다주면 받아요.' }
  }),
  G('wall', {
    goldwing: { name: '황금 나비 액자', wall: 1, lucky: 1, note: '황금 나비와 친구가 되면 받아요.' },
    rainbowmobile: { name: '무지개 모빌', wall: 1, lucky: 1, note: '무지개 끝의 항아리에서 나와요.' }
  }),
  G('yard', {
    minisled: { name: '꼬마 눈썰매', d: 1.5, note: '겨울 놀이터 눈썰매에서 은메달을 따면 받아요.' },
    snowducks: { name: '눈오리 삼 형제', w: 1.5, note: '겨울 놀이터에서 만든 눈사람이 편지로 보내 줘요.' }
  }),
  G('wall', { apronhook: { name: '찻집 앞치마 걸이', wall: 1, note: '솔방울 찻집에서 일손을 일곱 번 도우면 받아요.' } })
);
Object.assign(STYLE, {
  skigoggles: { name: '스키 고글', kind: 'wear', slot: 'head', size: 1.2, dy: -.3, note: '겨울 놀이터에서 눈썰매를 끝까지 타면 받아요.' },
  snowhat: { name: '눈사람 실크햇', kind: 'wear', slot: 'head', size: 1.25, dy: .1, note: '별 세 개짜리 눈사람이 편지로 보내 줘요.' },
  raccoonmask: { name: '너구리 눈가면', kind: 'wear', slot: 'head', size: 1.15, dy: -.33, note: '장난꾸러기 너구리 밤톨이를 잡으면 받아요.' },
  postcap: { name: '배달부 모자', kind: 'wear', slot: 'head', size: 1.2, dy: .06, note: '주민들의 심부름 배달을 열 번 제시간에 해내면 받아요.' },
  presshat: { name: '기자 모자', kind: 'wear', slot: 'head', size: 1.2, dy: .06, note: '종이섬 신문의 낱말 퀴즈를 처음 풀면 받아요.' },
  teakerchief: { name: '찻집 머릿수건', kind: 'wear', slot: 'head', size: 1.25, dy: -.02, note: '솔방울 찻집에서 처음 일손을 도우면 받아요.' }
});
