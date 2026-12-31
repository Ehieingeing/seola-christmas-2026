/* 날씨와 계절, 하루의 때. 한국 시간으로 정해져서 모두에게 같은 날씨가 보여요 (서버가 필요 없어요)
   하루는 네 때로 나뉘고, 때마다 맑음·흐림·비·눈 가운데 하나예요. 겨울에는 눈이 쌓였다가 녹아요.
   내 컴퓨터에서는 ?date=2027-04-05&hour=20&sky=rain 처럼 붙여서 미리 볼 수 있어요 (sky: sunny, cloudy, rain, snow) */
import { DAY, SEASON, seasonOf } from './season.js';

const params = new URLSearchParams(location.search), here = ['localhost', '127.0.0.1'].includes(location.hostname);
const HOUR = here && params.has('hour') ? Number(params.get('hour')) : null, FORCE = here && ['sunny', 'cloudy', 'rain', 'snow'].includes(params.get('sky')) ? params.get('sky') : null;
const LONG = 6 * 3600e3, KST = 9 * 3600e3, start = Date.now(), base = here && (HOUR !== null || params.has('date')) ? Date.parse(`${DAY}T00:00:00+09:00`) + (HOUR === null ? (Date.now() + KST) % 864e5 : HOUR * 3600e3) : start;
export const clockNow = () => base + Date.now() - start;

/* 한국 날짜 (ago일 전, 음수면 뒤) 와 그날의 요일 (0 일요일 ~ 6 토요일) */
export const kday = (ago = 0) => new Date(clockNow() + KST - ago * 864e5).toISOString().slice(0, 10);
export const dowOf = (day) => new Date(`${day}T00:00:00Z`).getUTCDay();

export const PARTS = ['새벽', '오전', '오후', '저녁'];
export const SKY = {
  sunny: { name: '맑음', say: '날이 맑게 개었어요!' }, cloudy: { name: '흐림', say: '구름이 몰려와요.' },
  rain: { name: '비', say: '비가 오기 시작했어요!' }, snow: { name: '눈', say: '눈이 내리기 시작했어요!' }
};
/* 계절마다 비나 눈이 오는 날의 비율 (겨울은 다섯에 넷이 눈) */
const WET = { spring: .4, summer: .48, autumn: .34, winter: .52 };
const roll = (n) => { let t = Math.imul(n ^ 0x51ED270B, 0x85EBCA6B); t ^= t >>> 13; t = Math.imul(t, 0xC2B2AE35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
const partNo = (ms) => Math.floor((ms + KST) / LONG);
const dateOf = (n) => new Date(n * LONG).toISOString().slice(0, 10);
/* n번째 때의 날씨. 비 오는 날에도 때에 따라 그쳤다 와요 */
export function skyOf(n) {
  const day = dateOf(n); if (day >= SEASON.from && day <= SEASON.to) return 'snow';      /* 크리스마스에는 늘 눈 */
  const d = Math.floor(n / 4), part = n - d * 4, season = seasonOf(day), wet = roll(d * 5 + 1) < WET[season], r = roll(n * 7 + 3);
  if (!wet) return r < .74 ? 'sunny' : 'cloudy';
  if (part === 1 + Math.floor(roll(d * 5 + 2) * 3) || r < .5) return season === 'winter' && roll(d * 5 + 4) < .8 ? 'snow' : 'rain';
  return r < .78 ? 'cloudy' : 'sunny';
}
/* 오늘과 내일의 네 때 */
export const forecast = (ms = clockNow()) => { const d = Math.floor((ms + KST) / 864e5); return [0, 1].map((i) => PARTS.map((name, p) => ({ name, sky: skyOf((d + i) * 4 + p), now: partNo(ms) === (d + i) * 4 + p }))); };
/* 눈이 쌓인 정도 0~1: 눈이 오면 쌓이고, 해가 나거나 비가 오면 빨리 녹아요 */
const PILE = { snow: .85, cloudy: -.12, sunny: -.32, rain: -.8 };
export function snowCover(ms = clockNow()) {
  if (FORCE) return FORCE === 'snow' ? 1 : 0; const n = partNo(ms); let a = 0;
  for (let i = n - 12; i <= n; i++) { const part = i === n ? ((ms + KST) % LONG) / LONG : 1; a = Math.min(1, Math.max(0, a + PILE[skyOf(i)] * part)); } return a;
}
/* 지금: { sky, night, rainbow, season } */
export function skyNow(ms = clockNow()) {
  const n = partNo(ms), h = Math.floor((ms + KST) / 3600e3) % 24, sky = FORCE || skyOf(n), night = h >= 18 || h < 6;
  return { sky, night, hour: h, season: seasonOf(dateOf(n)), rainbow: !night && !FORCE && sky !== 'rain' && sky !== 'snow' && skyOf(n - 1) === 'rain' || params.has('rainbow') && here, left: LONG - (ms + KST) % LONG };
}

/* ---------- 날씨를 타는 친구들. ITEMS의 when이 맞을 때만 나와요 ---------- */
export const WHEN = { rain: '비 오는 날', snow: '눈 오는 날', night: '밤' };
export const fits = (when, s = skyNow()) => !when || (when === 'night' ? s.night : s.sky === when);
/* 언제나 나오지만 이런 때 더 자주 만나는 친구들 */
const MORE = { eel: 'rain', catfish: 'rain', frog: 'rain', loach: 'rain', coelacanth: 'rain', salmon: 'rain', squid: 'night', cutlassfish: 'night', lanternfish: 'night', anglerfish: 'night', jellyfish: 'night', moray: 'night', firefly: 'night', stagbeetle: 'night', rhinobeetle: 'night', mushroom: 'rain', pinemushroom: 'rain' };
export const liking = (id, s = skyNow()) => (MORE[id] && fits(MORE[id], s) ? 2.2 : 1);

/* ---------- 섬 친구들의 날씨 이야기 ---------- */
export const WEATHER_TALK = {
  bear: { rain: '비 오는 날엔 손님이 없어서 꿀차만 세 잔째야...', snow: '눈이다! 눈에 꿀 뿌려 먹으면 빙수일까? 해 봤는데 그냥 추웠어.', spring: '꽃이 피면 벌이 오고, 벌이 오면 꿀이 오지. 헤헤.', summer: '더워서 털을 벗고 싶어. 안 벗겨지더라.', autumn: '곧 겨울잠 잘 때인데... 가게는 누가 보지?', winter: '원래 자야 하는데 너희 때문에 재밌어서 못 자겠어.' },
  squirrel: { rain: '서류가 눅눅해졌어요! 도장이 번져서 얼룩 다람쥐가 됐어요.', snow: '눈 신고 접수합니다! 몇 송이 왔는지 세는 중이에요. 하나, 둘...', spring: '벚꽃 신고가 삼백 건이에요. 전부 "예쁨"으로 처리했어요. 콩!', summer: '선풍기에 서류가 다 날아갔어요. 여름은 위험해요.', autumn: '도토리의 계절! 저는 지금 매우 바쁩니다. 매우요.', winter: '숨겨 둔 도토리를 어디 뒀더라... 신고서를 써야 할까요?' },
  turtle: { rain: '비 오는 소리는 옛날이나 지금이나 똑같다네. 공룡도 들었을 게야.', snow: '눈길은 천천히. 나는 늘 천천히라 걱정이 없지.', spring: '봄이 온 줄 알았는데, 자네 왔다 간 게 벌써 봄이었나?', summer: '등딱지에 달걀을 깨면 익을 것 같구먼.', autumn: '낙엽 한 장도 백만 년 뒤엔 화석이 될 수 있다네.', winter: '등이 시려울 땐 집 안에 있으면 되지. 난 늘 집 안이라네.' },
  turtle2: { rain: '비 오는 날엔 물고기들이 신나! 이런 날만 나오는 녀석도 있대.', snow: '눈 오는 날 강에 가 봐! 투명한 물고기가 있을지도 몰라!', spring: '물고기들도 봄바람이 났어. 뻐끔뻐끔!', summer: '여름엔 수족관이 최고야! 제일 시원하거든!', autumn: '가을 물고기는 통통해! 물론 난 안 먹어!', winter: '물속은 겨울에도 안 추워. 형은 안 믿지만!' },
  hedgehog: { rain: '...빗소리 들으면서 마시는 차가 제일 맛있어.', snow: '...눈사람 만들었는데 안아 줬더니 구멍 났어.', spring: '...등에 꽃잎이 자꾸 꽂혀. 싫지는 않아.', summer: '...오늘은 얼음 띄운 차야. 특별히.', autumn: '...등에 낙엽이 열 장. 떼어 줄래? 조심해서.', winter: '...추우면 들어와. 난로 켜 뒀어.' },
  bunny: { rain: '웅덩이 뛰기 대회 할래? 깡충! 첨벙!', snow: '눈 위에서 나 찾아봐라! ...귀 때문에 들켰지?', spring: '벚꽃 잎을 열 장 잡으면 소원이 이루어진대! 난 아홉 장!', summer: '더워서 깡충 말고 까앙추우웅...', autumn: '낙엽 더미로 뛰어들자! 하나, 둘, 깡충!', winter: '귀마개가 두 개나 필요해. 귀가 기니까!' },
  penguin: { rain: '비 오는 날이 낚시하기 제일 좋은 날이야! 펭!', snow: '펭! 이게 바로 우리 동네 날씨야! 최고야!', spring: '물이 따뜻해졌어. 물고기는 좋아하는데 나는 글쎄... 펭.', summer: '얼음... 얼음 가진 거 있어? 펭...', autumn: '해가 일찍 지네. 밤낚시 하기 딱 좋겠어. 펭!', winter: '나는 이 계절에 태어났어. 추울수록 기운이 나! 펭!' },
  cat: { rain: '젖는 건 질색이다냥. 처마 밑은 내 자리다냥.', snow: '발이 시리다냥. 하지만 첫 발자국은 내 거다냥.', spring: '나비 쫓다가 졸았다냥. 봄이다냥.', summer: '그늘을 따라 하루에 열두 번 이사한다냥.', autumn: '낙엽 위에서 자면 바스락 이불이다냥.', winter: '햇볕 한 줌이면 충분하다냥.' },
  sheep: { rain: '비를 맞으면 털이 두 배로 부풀어~ 멀리서 보면 구름이래.', snow: '메에~ 어디까지가 눈이고 어디부터가 나게?', spring: '메에~ 꽃들판이 제일 예쁜 때야. 하루 종일 있어도 돼.', summer: '털을 깎아야 하는데... 부끄러워서 미루는 중이야.', autumn: '하늘이 높아졌지? 구름이랑 나랑 더 멀어졌어.', winter: '추우면 옆에 와. 난 걸어 다니는 이불이거든.' }
};
