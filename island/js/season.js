/* 계절 꾸밈: 한국 날짜로 12월 24~26일에는 섬이 크리스마스가 돼요. 27일이 되면 저절로 원래 섬으로 돌아가요.
   내 컴퓨터에서는 ?date=2026-12-27 처럼 붙여서 다른 날을 미리 볼 수 있어요 */
export const SEASON = { from: '2026-12-24', to: '2026-12-26' };
const asked = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('date');
export const today = () => asked || new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
export const DAY = today();
export const XMAS = DAY >= SEASON.from && DAY <= SEASON.to;
/* 지붕에 쌓인 눈의 폭 (0이면 없음) */
export const ROOF_SNOW = XMAS ? .46 : 0;
export const pick = (plain, snowy) => (XMAS ? snowy : plain);

/* 계절: 3~5월 봄, 6~8월 여름, 9~11월 가을, 12~2월 겨울. 풀밭과 나무, 들꽃의 색이 바뀌어요 (날씨는 weather.js) */
export const seasonOf = (day) => { const m = Number(day.slice(5, 7)); return m < 3 || m > 11 ? 'winter' : m < 6 ? 'spring' : m < 9 ? 'summer' : 'autumn'; };
export const NOW = seasonOf(DAY);
export const SEASON_NAME = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
export const TINT = {
  spring: { grass: '#A2D877', rim: '#7DBB5C', spots: ['#93CC68', '#B2E38B', '#8AC761', '#BCE79A'], tuft: ['#7CC25E', '#8ACF6C', '#6FB553'], map: '#ABDD86', bloom: [['#FFFDF6', 40], ['#F9B7CF', 60], ['#FFD95A', 40]], ground: '#DDE7C0' },
  summer: { grass: '#8FCB6B', rim: '#6FAE52', spots: ['#83C261', '#9BD477', '#7DBD63', '#A5D981'], tuft: ['#6FB553', '#7CC25E', '#62A84A'], map: '#9BD477', bloom: [['#FFFDF6', 50], ['#F58FB0', 40], ['#B79AEF', 40]], ground: '#DDE3C2' },
  autumn: { grass: '#CFC673', rim: '#AE9A4E', spots: ['#C2B862', '#DDCF86', '#D3B566', '#BFC174'], tuft: ['#C9A24E', '#D9B55E', '#B98E40'], map: '#D6CB7C', bloom: [['#F2894F', 45], ['#C99AE6', 45], ['#FFFDF6', 30]], ground: '#E6D9B4' },
  winter: { grass: '#B3C48F', rim: '#8FA06C', spots: ['#A7BA82', '#C3D0A2', '#D3DCBB', '#B9C894'], tuft: ['#A9B57A', '#BFC78E', '#97A66A'], map: '#BCCB9A', bloom: [['#E8485C', 34], ['#FFFDF6', 26], ['#F2B7C6', 18]], ground: '#DCDDCB' }
}[NOW];

/* 새해 이벤트: 12월 31일부터 1월 7일까지. 광장의 2027 조형물과 복주머니, 양머리, 새해 인사, 불꽃놀이 (newyear.js) */
export const NEWYEAR = DAY >= '2026-12-31' && DAY <= '2027-01-07';
/* 내 컴퓨터에서 ?countdown 을 붙이면 20초 뒤에 0시가 돼요 */
export const NEWYEAR_AT = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('countdown') ? Date.now() + 20000 : Date.parse('2027-01-01T00:00:00+09:00');
/* coins: 복주머니에서 나오는 솔방울(하루 한 번) · greet: 인사 한 번에 받는 세뱃돈 · need: 몇 명에게 인사하면 상품을 받는지 */
export const NEWYEAR_GIFT = { hat: 'sheeptowel', coins: [100, 300], greet: 20, need: 6, prize: 'luckypouch', prizeCoins: 300 };
export const NEWYEAR_TALK = {
  bear: ['새해 복 많이 받아! 양머리 어때? 수건 두 번 돌돌 말면 돼.', '자, 세뱃돈! 꿀 사 먹지 말고... 아니, 사 먹어도 돼. 히히.'],
  squirrel: ['새해 복 많이 받으세요! 콩!', '2027년 첫 도장은 세뱃돈 봉투에 찍었어요. 받으세요!'],
  turtle: ['허허, 새해 복 많이 받게나.', '내가 새해를 몇 번 맞았는지는... 세다가 잠들었다네. 세뱃돈일세.'],
  turtle2: ['새해 복 많이 받아! 형보다 0.1초 먼저 한 살 먹었어!', '이건 세뱃돈! 젖었는데 괜찮지?'],
  hedgehog: ['...새해 복 많이 받아.', '...양머리, 가시에 자꾸 걸려. 그래도 따뜻해. 이건 세뱃돈.'],
  bunny: ['깡충! 새해 복 많이 받아!', '올해는 토끼해 아니고 양의 해래. 난 귀에 수건 감으면 양머리가 네 개야! 세뱃돈 받아!'],
  penguin: ['펭! 새해 복 많이 받아. 펭!', '올해 첫 물고기는 네가 낚을 것 같아. 세뱃돈이야!'],
  cat: ['새해 복 많이 받으라냥.', '올해 계획? 낮잠 더 자기다냥. 자, 세뱃돈.'],
  owl: ['부엉. 새해 복 많이 받게나.', '새해 첫 별을 보았는가? 자네에게 줄 세뱃돈이 그 밑에서 나왔다네.'],
  capybara: ['새해 복 많이 받으세요오.', '올해도 작년만큼만 느긋하게요오. 세뱃돈이에요오.'],
  rooster: ['꼬끼오! 2027년 첫 아침은 내가 깨웠어!', '새해 복 많이 받아! 세뱃돈은 막 낳은 것처럼 따끈해.'],
  beaver: ['새해 복 많이 받아! 뚝딱!', '올해 첫 작품은 복주머니야. 안에 세뱃돈 넣어 뒀어!'],
  sheep: ['메에~ 새해 복 많이 받아! 2027년은 양의 해, 바로 나의 해야!', '다들 양머리를 하고 있어서 가족이 늘어난 것 같아. 세뱃돈 받으렴!']
};

/* 하루에 한 번, 광장 트리 밑 선물 */
export const TREE_GIFT = { coins: 150, hat: 'santahat' };

/* 크리스마스 동안 친구들이 하는 말 */
export const XMAS_TALK = {
  bear: [['메리 크리스마스! 꿀단지에 리본을 묶었더니 못 열겠어...'], ['산타 할아버지가 두고 갈 솔방울도 사 줄까? 히히.']],
  squirrel: [['메리 크리스마스! 도장을 빨강이랑 초록으로 바꿨어요. 콩!'], ['광장 트리 밑에 선물이 있어요. 하루에 하나씩이에요!']],
  turtle: [['메리 크리스마스일세. 이 트리도 백 년 뒤엔 화석이 될 게야.'], ['허허, 눈길은 천천히 걸어야 한다네. 나처럼.']],
  turtle2: [['메리 크리스마스! 물고기들한테 트리를 보여 줬더니 뻐끔뻐끔하더라.'], ['난 벌써 선물 열어 봤어! 형보다 0.1초 빨리!']],
  hedgehog: [['...메리 크리스마스. 오늘 차는 계피 향이야.'], ['...트리 장식이 자꾸 등에 걸려. 그래도 예쁘지?']],
  bunny: [['메리 크리스마스! 깡충! 눈 위에 내 발자국 봤어?'], ['산타 모자에 귀가 안 들어가... 그래도 쓸 거야!']],
  penguin: [['펭! 드디어 눈이 왔어! 난 이런 날이 제일 좋아. 펭!'], ['메리 크리스마스! 뒤뚱뒤뚱 걷는 건 미끄러운 게 아니야. 펭.']],
  cat: [['메리 크리스마스다냥. 트리 방울은... 건드리면 안 되는 거지?'], ['눈 오는 날은 낮잠이 두 배로 맛있다냥.']],
  owl: [['메리 크리스마스라네. 썰매가 지나갈 때 망원경 앞을 가리더구먼. 부엉.'], ['오늘 밤 제일 밝은 별은 트리 꼭대기에 있다네.']],
  capybara: [['메리 크리스마스예요오. 산타 할아버지도 일 끝나고 온천에 들르신대요오.'], ['빨간 모자 위에 귤이요오? 올라가요오. 해 봤어요오.']],
  rooster: [['메리 크리스마스! 꼬끼오! 캐럴은 아침 여섯 시에 불러야 제맛이지!'], ['루돌프가 우리 목장에서 건초를 먹고 갔어. 코가 정말 반짝이더라!']],
  beaver: [['메리 크리스마스! 산타 썰매 수리를 내가 했다니까! 뚝딱!'], ['트리는 먹는 거 아니라고 몇 번이나 들었어. 참는 중이야.']],
  sheep: [['메리 크리스마스~ 난 눈이랑 색이 똑같아서 잘 안 보이지?'], ['몽글몽글 눈이 내리네~ 털옷 입고 와서 다행이야.']]
};

/* 징글벨 → 고요한 밤 거룩한 밤 (둘 다 저작권 만료곡). 앞에 '위 위시 유 어 메리 크리스마스'가 이어져요 */
export const XMAS_TUNE = `B4+G3:.5 B4:.5 B4+D4:1 B4+G3:.5 B4:.5 B4+D4:1 B4+G3:.5 D5:.5 G4:.75 A4:.25 B4+G3:2
C5+C4:.5 C5:.5 C5:.75 C5:.25 C5+G3:.5 B4:.5 B4:.5 B4:.25 B4:.25 B4+D4:.5 A4:.5 A4:.5 B4:.5 A4+D4:1 D5:1
B4+G3:.5 B4:.5 B4+D4:1 B4+G3:.5 B4:.5 B4+D4:1 B4+G3:.5 D5:.5 G4:.75 A4:.25 B4+G3:2
C5+C4:.5 C5:.5 C5:.75 C5:.25 C5+G3:.5 B4:.5 B4:.5 B4:.25 B4:.25 D5+D4:.5 D5:.5 C5:.5 A4:.5 G4+G3:2 R:2
D5+G3:.9 E5:.3 D5:.6 B4+D4:1.8 D5+G3:.9 E5:.3 D5:.6 B4+D4:1.8 A5+D4:1.2 A5:.6 F#5:1.8 G5+G3:1.2 G5:.6 D5:1.8
E5+C4:1.2 E5:.6 G5:.9 F#5:.3 E5:.6 D5+G3:.9 E5:.3 D5:.6 B4+D4:1.8 E5+C4:1.2 E5:.6 G5:.9 F#5:.3 E5:.6 D5+G3:.9 E5:.3 D5:.6 B4+D4:1.8
A5+D4:1.2 A5:.6 C6:.9 A5:.3 F#5:.6 G5+G3:1.8 B5:1.8 G5+G3:.6 D5:.6 B4:.6 D5+D4:.9 C5:.3 A4:.6 G4+G3:3 R:2`;
