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
/* 월요일에 바뀌는 주 번호 (눈썰매 코스, 신문) */
export const weekNo = (d = Math.floor(Date.parse(kday()) / 864e5)) => Math.floor((d + 3) / 7);
export const dowOf = (day) => new Date(`${day}T00:00:00Z`).getUTCDay();

export const PARTS = ['새벽', '오전', '오후', '저녁'];
export const SKY = {
  sunny: { name: '맑음', say: '날이 맑게 개었어요!' }, cloudy: { name: '흐림', say: '구름이 몰려와요.' },
  rain: { name: '비', say: '비가 오기 시작했어요!' }, snow: { name: '눈', say: '눈이 내리기 시작했어요!' }
};
/* 계절마다 비나 눈이 오는 날의 비율 (겨울은 다섯에 넷이 눈) */
const WET = { spring: .4, summer: .48, autumn: .34, winter: .52 };
export const roll = (n) => { let t = Math.imul(n ^ 0x51ED270B, 0x85EBCA6B); t ^= t >>> 13; t = Math.imul(t, 0xC2B2AE35); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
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
/* ---------- 해 뜨고 지는 때 ----------
   서울에서 그날 해가 뜨고 지는 진짜 시각을 계산해요 (1분쯤 차이가 날 수 있어요). 그래서 섬의 밤은 겨울에 길고 여름에 짧아요 */
const SEOUL = { lat: 37.5665, lon: 126.978 }, RAD = Math.PI / 180, suns = {};
export function sunOf(day) {
  if (suns[day]) return suns[day]; const sin = (d) => Math.sin(d * RAD), cos = (d) => Math.cos(d * RAD);
  const n = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.UTC(2000, 0, 1)) / 864e5), j = n - SEOUL.lon / 360, m = (357.5291 + .98560028 * j) % 360, l = m + 1.9148 * sin(m) + .02 * sin(2 * m) + .0003 * sin(3 * m) + 282.9372;
  const noon = j + .0053 * sin(m) - .0069 * sin(2 * l), tilt = Math.asin(sin(l) * sin(23.4397)) / RAD, half = Math.acos((sin(-.833) - sin(SEOUL.lat) * sin(tilt)) / (cos(SEOUL.lat) * cos(tilt))) / RAD / 360, at = (q) => Date.UTC(2000, 0, 1, 12) + q * 864e5;
  return (suns[day] = { rise: at(noon - half), set: at(noon + half) });
}
const dayAt = (ms) => new Date(ms + KST).toISOString().slice(0, 10);
export const sunNow = (ms = clockNow()) => sunOf(dayAt(ms));
/* '오후 5시 25분' */
export const timeText = (ms) => { const t = Math.round((ms + KST) / 6e4) % 1440, h = Math.floor(t / 60); return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시${t % 60 ? ` ${t % 60}분` : ''}`; };
/* 해가 뜨고 질 때 앞뒤로 25분 동안은 하늘빛이 천천히 바뀌어요. 0 밤 ~ 1 낮 */
const SOFT = 25 * 6e4, ramp = (q) => { const t = Math.min(1, Math.max(0, q)); return t * t * (3 - 2 * t); };
/* 지금: { sky, night, rainbow, season, light 햇빛 0~1, dawn 해 뜰 때까지 남은 시간(밤에만) } */
export function skyNow(ms = clockNow()) {
  const n = partNo(ms), h = Math.floor((ms + KST) / 3600e3) % 24, sky = FORCE || skyOf(n), { rise, set } = sunNow(ms), night = ms < rise || ms >= set;
  return { sky, night, hour: h, light: Math.min(ramp((ms - rise + SOFT) / SOFT / 2), 1 - ramp((ms - set + SOFT) / SOFT / 2)), dawn: !night ? 0 : ms < rise ? rise - ms : sunNow(ms + 864e5).rise - ms, season: seasonOf(dateOf(n)), rainbow: !night && !FORCE && sky !== 'rain' && sky !== 'snow' && skyOf(n - 1) === 'rain' || params.has('rainbow') && here, left: LONG - (ms + KST) % LONG };
}

/* 섬에서 보이는 하늘: 폭죽으로 구름을 걷은 동안(skyfire.js)에는 밤하늘이 맑게 보여요. real은 원래 날씨 */
let clearTill = 0;
export const openSky = (till) => { clearTill = till; };
export const clearLeft = (ms = clockNow()) => Math.max(0, clearTill - ms);
export const seenSky = (ms = clockNow()) => { const s = skyNow(ms); return s.night && s.sky !== 'sunny' && clearLeft(ms) ? { ...s, sky: 'sunny', real: s.sky } : { ...s, real: '' }; };

/* 별똥별이 쏟아지는 밤: 맑은 밤 셋에 하나쯤. 이름난 유성우가 오는 밤은 구름이 껴도 사이사이로 보여요. 내 컴퓨터에서는 ?meteor 로 미리 볼 수 있어요 */
const SHOWERS = { '01-03': '사분의자리 유성우', '01-04': '사분의자리 유성우', '08-12': '페르세우스자리 유성우', '08-13': '페르세우스자리 유성우', '12-13': '쌍둥이자리 유성우', '12-14': '쌍둥이자리 유성우' };
export function meteors(ms = clockNow()) {
  const s = skyNow(ms); if (!s.night) return null; const eve = new Date(ms + KST - 2 * LONG), name = SHOWERS[eve.toISOString().slice(5, 10)];      /* 자정이 지나도 어제저녁과 같은 밤이에요 */
  if (here && params.has('meteor')) return name || '별똥별'; if (name) return s.sky === 'sunny' || s.sky === 'cloudy' ? name : null; return s.sky === 'sunny' && roll(Math.floor(eve / 864e5) * 11 + 9) < .36 ? '별똥별' : null;
}

/* ---------- 날씨를 타는 친구들. ITEMS의 when이 맞을 때만 나와요 ---------- */
export const WHEN = { rain: '비 오는 날', snow: '눈 오는 날', night: '밤', meteor: '별똥별 밤' };
export const fits = (when, s = skyNow()) => !when || (when === 'night' ? s.night : when === 'meteor' ? !!meteors() : s.sky === when);
/* 언제나 나오지만 이런 때 더 자주 만나는 친구들 */
export const LIKES = { eel: 'rain', catfish: 'rain', frog: 'rain', loach: 'rain', coelacanth: 'rain', salmon: 'rain', squid: 'night', cutlassfish: 'night', lanternfish: 'night', anglerfish: 'night', jellyfish: 'night', moray: 'night', firefly: 'night', stagbeetle: 'night', rhinobeetle: 'night', mushroom: 'rain', pinemushroom: 'rain' };
export const liking = (id, s = skyNow()) => (LIKES[id] && fits(LIKES[id], s) ? 2.2 : 1);

/* ---------- 섬 친구들의 날씨 이야기 ---------- */
export const WEATHER_TALK = {
  bear: { rain: '비 오는 날엔 손님이 없어서 꿀차만 세 잔째야...', snow: '눈이다! 눈에 꿀 뿌려 먹으면 빙수일까? 해 봤는데 그냥 추웠어.', spring: '꽃이 피면 벌이 오고, 벌이 오면 꿀이 오지. 헤헤.', summer: '더워서 털을 벗고 싶어. 안 벗겨지더라.', autumn: '곧 겨울잠 잘 때인데... 가게는 누가 보지?', winter: '원래 자야 하는데 너희 때문에 재밌어서 못 자겠어.' },
  squirrel: { rain: '서류가 눅눅해졌어요! 도장이 번져서 얼룩 다람쥐가 됐어요.', snow: '눈 신고 접수합니다! 몇 송이 왔는지 세는 중이에요. 하나, 둘...', spring: '벚꽃 신고가 삼백 건이에요. 전부 "예쁨"으로 처리했어요. 콩!', summer: '선풍기에 서류가 다 날아갔어요. 여름은 위험해요.', autumn: '도토리의 계절! 저는 지금 매우 바쁩니다. 매우요.', winter: '숨겨 둔 도토리를 어디 뒀더라... 신고서를 써야 할까요?' },
  turtle: { rain: '비 오는 소리는 옛날이나 지금이나 똑같다네. 공룡도 들었을 게야.', snow: '눈길은 천천히. 나는 늘 천천히라 걱정이 없지.', spring: '봄이 온 줄 알았는데, 자네 왔다 간 게 벌써 봄이었나?', summer: '등딱지에 달걀을 깨면 익을 것 같구먼.', autumn: '낙엽 한 장도 백만 년 뒤엔 화석이 될 수 있다네.', winter: '등이 시려울 땐 집 안에 있으면 되지. 난 늘 집 안이라네.' },
  turtle2: { rain: '비 오는 날엔 물고기들이 신나! 이런 날만 나오는 녀석도 있대.', snow: '눈 오는 날 강에 가 봐! 투명한 물고기가 있을지도 몰라!', spring: '물고기들도 봄바람이 났어. 뻐끔뻐끔!', summer: '여름엔 수족관이 최고야! 제일 시원하거든!', autumn: '가을 물고기는 통통해! 물론 난 안 먹어!', winter: '물속은 겨울에도 안 추워. 형은 안 믿지만!' },
  hedgehog: { rain: '...빗소리 들으면서 마시는 차가 제일 맛있어.', snow: '...눈사람 만들었는데 안아 줬더니 구멍 났어.', spring: '...등에 꽃잎이 자꾸 꽂혀. 싫지는 않아.', summer: '...오늘은 얼음 띄운 차야. 특별히.', autumn: '...등에 낙엽이 열 장. 떼어 줄래? 조심해서.', winter: '...추우면 들어와. 난로 켜 뒀어.' },
  owl: { rain: '비 오는 밤에는 별 대신 빗방울을 센다네. 셋까지 세면 잠들지.', snow: '눈이 내리는구먼. 구름 위에서는 별이 그대로 빛나고 있다네.', spring: '봄밤에는 사자가 하늘을 걷는다네. 물리지는 않으니 안심하게.', summer: '은하수를 보려면 여름밤이 제일이지. 모기만 아니면 말일세.', autumn: '가을 하늘에는 커다란 네모가 뜬다네. 창문처럼 말이지.', winter: '겨울 별이 제일 또렷하다네. 추울수록 반짝이는 건 별도 마찬가지구먼.' },
  capybara: { rain: '비 오는 날 온천이요오? 위에서도 물, 아래에서도 물이에요오.', snow: '눈이에요오! 머리에 눈 쌓일 때까지 들어가 있어 보세요오.', spring: '꽃잎이 물에 떠요오. 건지지 마세요오. 예쁘잖아요오.', summer: '여름에는 미지근하게 데워 놨어요오. 식혜가 잘 팔려요오.', autumn: '단풍잎이 물에 떨어지면 편지 같아요오.', winter: '밖은 춥지요오? 자, 어서 들어오세요오.' },
  rooster: { rain: '비 오는 날엔 다들 헛간에 모여서 젖은 냄새가 나. 그래도 좋아!', snow: '눈이다! 양들이 안 보여! 하나, 둘... 아, 저기 까만 코!', spring: '봄이야! 병아리 소리가 나는 것 같지 않아? 삐약!', summer: '더울 땐 일찍 일어나는 게 최고야. 나는 늘 일찍 일어나지!', autumn: '건초를 말리기 제일 좋은 날씨야. 온 목장이 과자 냄새로 가득해!' },
  beaver: { rain: '비 오는 날은 나무가 부풀어서 톱질하기 힘들어. 그래도 뚝딱!', snow: '눈 무게도 견디는 지붕! 그게 내 자랑이지!', spring: '봄 나무는 물이 올라서 냄새가 최고야. 킁킁!', summer: '공방이 찜통이야. 둥실이네 온천이 더 시원할 지경이라니까!', autumn: '가을은 나뭇가지 줍기 제일 좋은 때야. 많이 가져와!', winter: '겨울엔 난로에 대패밥을 넣어. 활활 잘 타!' },
  bunny: { rain: '웅덩이 뛰기 대회 할래? 깡충! 첨벙!', snow: '눈 위에서 나 찾아봐라! ...귀 때문에 들켰지?', spring: '벚꽃 잎을 열 장 잡으면 소원이 이루어진대! 난 아홉 장!', summer: '더워서 깡충 말고 까앙추우웅...', autumn: '낙엽 더미로 뛰어들자! 하나, 둘, 깡충!', winter: '귀마개가 두 개나 필요해. 귀가 기니까!' },
  penguin: { rain: '비 오는 날이 낚시하기 제일 좋은 날이야! 펭!', snow: '펭! 이게 바로 우리 동네 날씨야! 최고야!', spring: '물이 따뜻해졌어. 물고기는 좋아하는데 나는 글쎄... 펭.', summer: '얼음... 얼음 가진 거 있어? 펭...', autumn: '해가 일찍 지네. 밤낚시 하기 딱 좋겠어. 펭!', winter: '나는 이 계절에 태어났어. 추울수록 기운이 나! 펭!' },
  cat: { rain: '젖는 건 질색이다냥. 처마 밑은 내 자리다냥.', snow: '발이 시리다냥. 하지만 첫 발자국은 내 거다냥.', spring: '나비 쫓다가 졸았다냥. 봄이다냥.', summer: '그늘을 따라 하루에 열두 번 이사한다냥.', autumn: '낙엽 위에서 자면 바스락 이불이다냥.', winter: '햇볕 한 줌이면 충분하다냥.' },
  sheep: { rain: '비를 맞으면 털이 두 배로 부풀어~ 멀리서 보면 구름이래.', snow: '메에~ 어디까지가 눈이고 어디부터가 나게?', spring: '메에~ 꽃들판이 제일 예쁜 때야. 하루 종일 있어도 돼.', summer: '털을 깎아야 하는데... 부끄러워서 미루는 중이야.', autumn: '하늘이 높아졌지? 구름이랑 나랑 더 멀어졌어.', winter: '추우면 옆에 와. 난 걸어 다니는 이불이거든.' }
};
