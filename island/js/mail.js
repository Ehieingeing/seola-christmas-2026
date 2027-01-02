/* 우체통: 캐릭터끼리 편지와 선물을 주고받아요.
   보낸 편지는 보낸 캐릭터의 "보낸 편지 묶음"에 쌓이고, 받는 쪽은 친구들의 묶음에서 자기 앞으로 온 것만 골라 읽어요.
   묶음마다 쓰는 사람이 하나뿐이라 편지가 서로 덮어써지지 않아요. 저장하는 곳은 캐릭터 기록과 같은 표(island_saves)예요 */
import { CAST } from '../../js/config.js';
import { homeItems, ITEMS, NOTE_COLORS, TEXT } from './data.js';
import { save, here, touch, flush, addItem, spend, roomForAll } from './save.js';
import { world, live, line, houses, myHouse, myName, isOpen } from './net.js';
import { call } from './sync.js';
import { kday } from './weather.js';
import { WRAPS } from './wrap.js';

export const WHO = ['bird', 'puppy', 'seola'];
/* KEEP: 묶음에 남기는 편지 수 · FULL: 친구가 아직 안 꺼낸 선물이 많아도 여기까지만 · MANY: 편지 한 통에 넣는 같은 선물 */
const READ = 1, TOOK = 2, GONE = 4, KEEP = 40, FULL = 60;
export const MANY = 30;
/* 선물이 여러 개면 편지 번호 끝에 -x5처럼 적어요. 옛 화면이 묶음을 다시 적어도 번호는 그대로 남아요 */
const countIn = (id) => { const n = Number((id.match(/-x(\d{1,2})$/) || [])[1]); return n > 1 && n <= MANY ? n : 1; };
const codeOf = (who) => `${here ? 'TMAI' : 'MAIL'}${who.toUpperCase()}`.padEnd(12, '2');
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
/* 받은 내용은 늘 한 번 걸러요 */
const letters = (raw) => (raw && typeof raw === 'object' && Array.isArray(raw.list) ? raw.list : []).filter((m) => m && typeof m === 'object' && typeof m.id === 'string' && /^[a-z0-9-]{6,32}$/.test(m.id) && WHO.includes(m.to)).slice(-FULL).map((m) => ({
  id: m.id, to: m.to, n: line(m.n, TEXT.name) || '친구', b: paragraph(m.b), c: Number.isInteger(m.c) && NOTE_COLORS[m.c] ? m.c : 0, g: typeof m.g === 'string' && Object.hasOwn(ITEMS, m.g) ? m.g : null, k: countIn(m.id), w: Number.isInteger(m.w) && m.w >= -1 && m.w < WRAPS ? m.w : 0, at: Number.isFinite(m.at) ? m.at : 0
})).filter((m) => m.b);
/* 편지에는 줄바꿈을 남겨요 */
export const paragraph = (v) => (typeof v === 'string' ? [...v.replace(/\r/g, '').split('\n').slice(0, 12).map((s) => line(s, TEXT.letter)).join('\n').trim()].slice(0, TEXT.letter).join('') : '');
const load = async (who) => letters(await within(call('load_island', { p_code: codeOf(who) }), 7000));

/* ---------- 섬 친구가 보내는 편지: 서버에는 쓰지 않고, 캐릭터 기록(save.met)에 받은 때만 적어요. when: 보내도 되는 때 ---------- */
const PALS = {
  'daram-box': { from: 'squirrel', n: '다람', c: 0, g: 'storagebox', when: () => { const h = myHouse(); return !!(save.kit && h && !h.temp); }, b: '콩콩! 마을사무소 다람이에요.\n짐이 많아서 가방이 늘 꽉 찬다면서요? 그래서 튼튼한 보관 상자를 짜 봤어요. 집 안에 놓고 열면 물건을 넉넉히 넣어 둘 수 있어요.\n그리고 새 마을 사업이 생겼어요! 비버 공방, 종이섬 온천, 별빛 천문대예요. 사무소에 놀러 오시면 설계도를 보여 드릴게요!' },
  'daram-farm': { from: 'squirrel', n: '다람', c: 1, g: null, when: () => !!save.kit, b: '콩콩! 다람이에요. 섬에 새로운 일이 네 가지나 생겼어요!\n\n하나, 주민 방 꾸며 주기. 사무소에서 저한테 말을 걸면 주민들 방을 꾸며 줄 수 있어요. 가구는 공짜로 빌려 드려요.\n\n둘, 보물찾기. 가방에서 물건을 골라 땅에 숨기고, 게시판에서 친구가 숨긴 보물을 찾아보세요.\n\n셋, 섞인 꽃. 꽃 두 송이를 나란히 심고 물을 주면 다음 날 처음 보는 꽃이 필지도 몰라요.\n\n넷, 햇살 목장! 다 같이 지으면 닭과 양, 젖소를 키울 수 있어요. 사무소에 놀러 오시면 설계도를 보여 드릴게요!' }
};
Object.assign(PALS, {
  'bear-limited': { from: 'bear', n: '곰실', c: 3, g: null, when: () => !!save.kit, b: '안녕, 곰실이야!\n상점을 새로 정리했어. 위쪽 탭을 누르면 씨앗, 가구, 벽지, 명품을 바로 골라 볼 수 있어.\n\n그리고 비밀인데... 온 섬에 딱 하나뿐인 리미티드 명품이 들어왔어! 타고 하늘을 나는 황금 용이랑 밤하늘 고래도 있어. 누가 먼저 사 가면 다시는 안 들어와.\n구경이라도 하러 와!' },
  'bear-lots': { from: 'bear', n: '곰실', c: 1, g: null, when: () => !!save.kit, b: '곰실이야! 큰일을 벌였어.\n\n3일마다 바뀌는 특별전을 열기로 했거든! 세상에 하나뿐인 물건을 세 가지씩, 모두 서른 가지나 구해 왔어. 얼음 성, 종이 로켓, 태엽 코끼리, 빙글빙글 찻잔...\n\n먼저 산 사람이 주인이고, 3일이 지나면 다음 물건으로 바뀌어. 놓치면 한 달쯤 기다려야 해.\n상점 명품 탭에 리미티드 도록도 있으니까 누가 뭘 가졌는지 구경해 봐!' },
  'baru-aqua': { from: 'turtle2', n: '바루', c: 1, g: null, when: () => isOpen('aquarium'), b: '나 바루야! 수족관을 싹 고쳤어!\n\n벽 한쪽이 통째로 바다야. 가운데 아치문으로 들어가면 바닷속 유리 길을 걸을 수 있어.\n\n그리고 섬 물가에 처음 보는 물고기가 마흔 가지나 나타났대. 낚으면 꼭 데려와 줘. 형보다 0.1초 빨리 기다릴게!' },
  'baru-halls': { from: 'turtle2', n: '바루', c: 3, g: null, when: () => isOpen('aquarium') && !!save.met['mail:baru-aqua'] && Date.now() - save.met['mail:baru-aqua'] > 6e4, b: '또 나야, 바루!\n\n수조끼리 가려서 뒤에 있는 친구들이 안 보인다길래, 관을 넷으로 나눴어!\n\n· 바다관: 들어오자마자 보이는 바다 벽\n· 민물관: 왼쪽 빛의 문. 폭포가 떨어지는 강이랑 키 큰 연못 수조\n· 산호관: 오른쪽 빛의 문. 커다란 유리 돔\n· 심해관: 바닷속 길 끝, 유리 방 바닥의 둥근 문\n\n이제 아무도 안 가려. 구경하러 와!' },
  'baru-bench': { from: 'turtle2', n: '바루', c: 1, g: null, when: () => isOpen('aquarium') && !save.met.watch && !!save.met['mail:baru-halls'] && Date.now() - save.met['mail:baru-halls'] > 6e4, b: '바루야! 좋은 걸 알아냈어!\n\n수족관 긴 의자에 앉으면 수조가 눈앞 가득 펼쳐져. 진짜 물속에 들어간 것 같아!\n\n밀어서 옆으로 둘러보고, 가까이 당겨 볼 수도 있어. 가만히 있으면 물이 너를 데리고 천천히 흘러가.\n\n네 관에 다 의자가 있으니까 하나씩 앉아 봐. 명당은 형보다 0.1초 먼저 맡아야 해!' },
  'daram-rooms': { from: 'squirrel', n: '다람', c: 0, g: null, when: () => { const h = myHouse(); return !!(save.kit && h && !h.temp && save.met['mail:daram-box']); }, b: '콩콩! 다람이에요. 집 꾸미기 소식이 세 가지나 있어요!\n\n하나, 방 늘리기. 집 앞에서 우리 집에 말을 걸고 "집과 방 늘리기"를 고르면 지하 비밀방, 유리 온실, 옥상 정원을 하나씩 늘릴 수 있어요. 이층집부터예요.\n\n둘, 올려놓기. 어항이나 인형 같은 작은 물건은 탁자 위에 올릴 수 있어요. 탁자를 옮기면 같이 따라가요.\n\n셋, 옆벽에 걸기. 그림이랑 시계를 이제 왼쪽 벽, 오른쪽 벽에도 걸 수 있어요!' },
  'bear-turnip': { from: 'bear', n: '곰실', c: 2, g: null, when: () => !!save.kit, b: '안녕, 곰실이야!\n\n게시판에서 순무 이야기를 읽었어. 그래서 내가 아는 순무 장수를 불렀지!\n\n일요일마다 두더지 두둑이 상점 앞 큰길 아래 장터에 와서 순무를 팔아. 하루 종일 있을 거야.\n\n산 순무는 월요일부터 토요일까지 내가 사 줄게. 값은 날마다 오전과 오후에 바뀌니까 시세판을 잘 봐. 두 배 넘게 뛰는 주도 있고, 주르륵 내려가는 주도 있어.\n\n다음 일요일이 되면 시들어 버리니까 그 전에 꼭 팔아야 해! 나도 꿀 살 돈으로 사 봤다가... 아니야, 아무것도.' },
  'baru-tank': { from: 'turtle2', n: '바루', c: 1, g: 'fishbowl', when: () => { const h = myHouse(), at = save.met['mail:daram-rooms']; return !!(save.kit && h && !h.temp && at && Date.now() - at > 6e4); }, b: '바루야! 너희 집에도 수족관을 만들 수 있게 됐어!\n\n선물로 작은 어항을 보낼게. 집 안에 놓고 "어항 보기"를 누르면 네가 잡아 본 물고기 중에서 골라 넣을 수 있어. 도감은 그대로니까 걱정 마!\n\n상점에는 더 큰 수조도 있어. 벽 한쪽을 다 채우는 것도 있대! 의자를 수조 쪽으로 돌려 놓고 앉으면 화면 가득 바다가 펼쳐져.\n\n다 꾸미면 형보다 나를 0.1초 먼저 불러 줘!' }
});
Object.assign(PALS, {
  'neuru-art': { from: 'turtle', n: '느루', c: 3, g: null, when: () => isOpen('museum'), b: '허허, 박물관의 느루일세.\n\n로비 오른쪽 끝에 새 문을 하나 냈네. 미술관이라네! 우리 옛 그림 여덟 점과 세계의 명화 여덟 점을 걸 자리를 만들었는데... 아직 텅 비었구먼.\n\n마침 수요일마다 족자비라는 떠돌이 그림 장수가 마을 장터에 온다네. 곰실 상점 앞 큰길 바로 아래일세. 이름난 그림을 네 점씩 파는데, 가짜가 섞여 있으니 조심하게. 가짜는 꼭 한 군데가 진짜와 다르다네.\n\n돋보기로 잘 살펴보고 한 점 사 오게나. 내가 감정해 주겠네. 진짜는 미술관에 걸고 자네 이름을 적어 두지. 가짜라도 집에 걸면 꽤 멋지다네.\n\n천천히, 아주 천천히 보게나.' },
  'neuru-honor': { from: 'turtle', n: '느루', c: 2, g: null, when: () => isOpen('museum') && (!save.met['mail:neuru-art'] || Date.now() - save.met['mail:neuru-art'] > 6e4), b: '허허, 느루일세.\n\n박물관과 수족관의 전시관 열 곳마다 명판 자리를 마련했다네. 문 옆을 보게나.\n\n전시관 하나를 다 채우면, 그 전시관에 가장 많이 기증한 친구의 이름과 얼굴을 금빛 명판에 새긴다네! 둘이 똑같이 기증했으면 둘 다 새기지.\n\n그리고 섬 친구 모두 전시관마다 다른 칭호를 받는다네. 수첩의 칭호 칸에서 이름 옆에 달아 보게.\n\n벌써 다 찬 전시관도 있다네. 어디인지 한번 둘러보게나. 허허.' },
  'daram-market': { from: 'squirrel', n: '다람', c: 0, g: null, when: () => !!save.kit, b: '콩콩! 마을사무소 다람이에요.\n\n장수들 자리가 두 군데라 섬이 좁다는 이야기를 듣고, 장터를 한곳으로 모았어요! 곰실 상점 앞 큰길 바로 아래예요.\n\n· 일요일: 순무 장수 두둑\n· 수요일: 그림 장수 족자비\n\n순무 시세판은 상점 왼쪽에 날마다 있어요.\n\n참, 이제 밭에는 무 대신 대파를 심어요. 무는 두둑의 순무가 제일이잖아요! 가지고 있던 무와 무 씨앗은 대파로 바꿔 뒀어요. 콩콩!' },
  'daram-trees': { from: 'squirrel', n: '다람', c: 1, g: null, when: () => !!save.kit && (!save.met['mail:daram-market'] || Date.now() - save.met['mail:daram-market'] > 6e4), b: '콩콩! 마을사무소 다람이에요.\n\n이제 친구가 심은 나무도 옮길 수 있어요! 바위, 가로등, 긴 의자처럼 섬에 처음부터 있던 것도 그대로 누구나 옮기고요.\n\n친구가 놓은 것을 옮길 때는 누가 놓았는지 먼저 알려 드리고, 정말 옮길지 한 번 여쭤볼게요.\n\n옮겨도 나무 주인은 그대로예요. 가방에 넣는 건 심은 친구만 할 수 있답니다. 콩콩!' },
  'owl-sky': { from: 'owl', n: '부엉', c: 2, g: null, when: () => isOpen('observatory'), b: '부엉. 별지기 부엉이라네.\n\n게시판에서 날씨가 안 좋으면 별을 못 본다는 글을 읽었네. 듣고 보니 미안하더구먼.\n\n그래서 구름 걷는 폭죽을 만들었네! 밤에 구름이 끼었거든 천문대 망원경 앞으로 오게. 솔방울 300개면 폭죽을 쏘아 30분 동안 하늘을 열어 주겠네.\n\n한 사람이 쏘면 온 섬의 하늘이 함께 열리니, 친구들도 불러서 같이 보게나. 부엉.' }
});
Object.assign(PALS, {
  'daram-winter': { from: 'squirrel', n: '다람', c: 1, g: null, when: () => !!save.kit, b: '콩콩! 마을사무소 다람이에요. 큰 소식이에요!\n\n섬 왼쪽 바다 건너에 겨울 놀이터를 만들어요. 다 같이 솔방울 8,000개를 모아 다리를 놓으면 열려요. 눈사람도 만들고, 눈썰매도 타고, 얼음낚시도 할 수 있어요!\n\n모으는 곳은 마을사무소의 "다리 놓기"예요. 백 개씩 보태도 큰 힘이 된답니다.\n\n참, 열기구를 타면 이제 섬 전체가 한눈에 보여요. 수첩에는 주민 소개도 생겼어요. 콩콩!' },
  'daram-lucky': { from: 'squirrel', n: '다람', c: 2, g: null, when: () => !!save.kit && (!save.met['mail:daram-gift'] || Date.now() - save.met['mail:daram-gift'] > 12e4), b: '콩콩! 새 소식 세 가지를 알려 드려요.\n\n하나, 섬에 깜짝 손님들이 나타나요. 황금 나비, 무지개 항아리, 달빛 꽃, 길 잃은 아기 동물! 만나면 수첩의 만남에 도장을 찍어 줘요.\n둘, 만들기에 꽃꽂이가 생겼어요. 꽃 세 송이로 나만의 꽃병을 만들어 보세요.\n셋, 이제 선물은 포장해서 보내요. 톡톡 두드려서 풀어 보세요!' },
  'rooster-trophy': { from: 'rooster', n: '새벽', c: 1, g: 'trophycase', when: () => !!save.kit && !!save.met['mail:rooster-photo'] && Date.now() - save.met['mail:rooster-photo'] > 6e4 && !!myHouse() && !myHouse().temp, b: '꼬끼오! 종이섬 신문 기자 새벽이야.\n\n대회에서 1등 한 친구들을 위해 트로피 진열장을 준비했어. 집 안에 놓아 봐! 낚시, 곤충, 풍차 대회에서 1등을 하면 트로피가 저절로 놓이고, 이길 때마다 금별이 하나씩 붙어. 지금까지 1등 한 것도 모두 들어 있으니 가까이서 봐!\n\n누가 언제 1등을 했는지는 마을사무소의 "역대 우승자" 명단에서 볼 수 있어. 다음 이름은 누구일까? 꼬끼오!' },
  'rooster-photo': { from: 'rooster', n: '새벽', c: 0, g: null, when: () => !!save.kit && (!save.met['mail:daram-gift'] || Date.now() - save.met['mail:daram-gift'] > 15e4), b: '꼬끼오! 종이섬 신문 기자 새벽이야.\n\n이제 주말 대회 1등은 사진을 찍어 줘! 가장 큰 물고기나 곤충을 들고 찰칵! 광장 대회장에 액자로 걸리고, 월요일 신문 첫 기사에도 실려.\n\n그리고 섬의 해가 진짜 해를 따라 뜨고 져. 몇 시에 지는지는 지도 아래에 적어 뒀어. 해 질 녘 하늘이 제일 예쁘니까 꼭 보러 와!' },
  'penguin-medal': { from: 'penguin', n: '뒤뚱', c: 1, g: null, when: () => save.rod > 0 && (!save.met['mail:daram-gift'] || Date.now() - save.met['mail:daram-gift'] > 9e4), b: '펭! 낚시꾼 뒤뚱이야.\n\n이제 같은 종류로 지난번보다 더 큰 물고기를 낚으면 신기록 메달이 머리 위에 활짝 펼쳐져! 옆에 있는 친구도 볼 수 있고, 멀리 있는 친구에게는 소식이 가.\n\n친구가 낚시하는 모습도 서로 보여. 같이 낚시하러 와, 펭!' },
  'daram-glass': { from: 'squirrel', n: '다람', c: 3, g: null, when: () => { const h = myHouse(); return !!(save.kit && (h && h.data.g || [...world.things.values()].some((t) => t.data && t.data.i === 'greenhouse'))) && (!save.met['mail:daram-gift'] || Date.now() - save.met['mail:daram-gift'] > 6e4); }, b: '콩콩! 다람이에요. 유리 온실에 꽃이 잔뜩 피었어요!\n\n내가 지은 유리 온실은 10분마다 꽃을 세 송이 줘요. 친구네 온실에서도 한 송이 받을 수 있어요. 어떤 꽃이 나올지는 열어 봐야 알아요!\n\n집에 늘린 온실 방에서는 10분마다 다섯 송이씩 꺾을 수 있어요. 반짝반짝 빛나면 꽃이 준비된 거예요!' },
  'penguin-gold': { from: 'penguin', n: '뒤뚱', c: 2, g: null, when: () => !!save.rod && !!save.met['mail:daram-gift'] && Date.now() - save.met['mail:daram-gift'] > 6e4, b: '펭! 낚시꾼 뒤뚱이야.\n\n어제 새벽에 강에서 온몸이 금빛인 물고기를 봤어! 왕관까지 쓰고 있었다니까. 진짜야, 졸았던 거 아니야!\n\n할아버지 말씀으로는 아주아주 가끔, 잠깐만 나타났다 사라진대. 낚으면 솔방울을 한 아름 쏟아 준다던데...\n\n강가를 지나가다 반짝이는 게 보이면 얼른 낚싯대부터 던져! 펭!' },
  'bunny-crops': { from: 'bunny', n: '토밍', c: 2, g: 's-grape', when: () => !!save.kit && (!save.met['mail:daram-vote'] || Date.now() - save.met['mail:daram-vote'] > 6e4), b: '깡충! 과수원 토밍이야.\n\n곰실 상점에 새 씨앗이 잔뜩 들어왔어! 5분이면 자라는 상추부터, 하루를 꼬박 기다리는 인삼까지 있어.\n\n오래 기다린 작물일수록 비싸게 팔려. 자기 전에 멜론을 심어 두면 아침에 다 자라 있을 거야. 물을 주면 절반만 기다리면 돼!\n\n금색 띠를 두른 봉투는 날마다 몇 개씩만 들어오니까 서두르는 게 좋아.\n\n포도 씨앗 하나 같이 넣었어. 잘 키워 봐!' },
  'daram-vote': { from: 'squirrel', n: '다람', c: 2, g: null, when: () => !!save.kit && (!save.met['mail:daram-prank'] || Date.now() - save.met['mail:daram-prank'] > 15e4), b: '콩콩! 다람이에요.\n\n주말 대회가 낚시와 곤충뿐이라 심심하다는 이야기를 듣고 새로 준비했어요!\n\n한국사 퀴즈, 우리말 겨루기, 그림자 맞히기가 생겼어요. 월요일부터 금요일까지 광장의 대회장에서 하고 싶은 대회 두 가지와 퀴즈 대결 시간을 골라 주세요. 표가 많은 것이 그 주말의 대회가 돼요.\n\n퀴즈 대결 시간이 되면 광장이 방송 무대로 바뀌어요! 새벽 기자가 사회를 보고, 책상 앞 전광판에 점수가 나와요. 참석하면 2점을 더 받고, 못 오면 그날 밤 12시까지 혼자 풀어도 괜찮아요!' },
  'daram-prank': { from: 'squirrel', n: '다람', c: 1, g: 'jackbox', when: () => !!save.kit, b: '콩콩! 다람이에요. 요즘 섬에 장난이 유행이래요!\n\n친구가 섬에 없으면 자기 집 침대에서 쿨쿨 자고 있어요. 지붕 위에 Z가 떠 있으면 살금살금 들어가 보세요. 꿀밤을 때리거나, 얼굴에 낙서하거나, 이불을 덮어 줄 수 있어요. 솔방울을 슬쩍할 수도 있는데... 발자국이 남으니까 조심하세요!\n\n장난이 너무 심하면 게시판 옆에 수배 벽보가 걸려요. 사과 편지를 보내면 제가 내려 드릴게요.\n\n장난이 싫으면 친구들 창의 장난 수첩에서 "장난 안 받기"를 켜세요.\n\n같이 보낸 깜짝 인형 상자는 포장해서 친구에게 선물해 보세요. 열면... 후후!' },
  'cat-raccoon': { from: 'cat', n: '치즈', c: 3, g: null, when: () => !!save.kit && !!save.met.cat, b: '냐옹. 치즈야.\n요즘 밤에 부스럭거리는 소리가 나. 아침에 보면 내 낮잠 방석이 없어져 있고.\n\n땅에 조그만 발바닥 자국이 있더라. 난 졸려서 못 쫓아가니까, 밤에 발자국을 보면 네가 좀 따라가 봐.\n\n아, 그리고 요즘 다들 물건 전해 줄 사람을 찾아. 말을 걸어 보면 배달을 부탁할 거야. 배달해 주면 재미있는 소문도 들려준대. 냐옹.' },
  'daram-gift': { from: 'squirrel', n: '다람', c: 1, g: null, when: () => !!save.met['mail:daram-atm'] && Date.now() - save.met['mail:daram-atm'] > 6e4, b: '다람이에요, 콩!\n\n이제 친구에게 물건을 한꺼번에 여러 개 선물할 수 있어요.\n\n가방에서 물건을 누르고 "선물하기"를 고르면 돼요. 우체통에도 선물 칸이 생겼고요. 친구가 섬에 없어도 우체통에 도착해요!\n\n남는 공룡 뼈가 있으면 서로 나눠 보세요. 도토리는 저한테요!' },
  'daram-atm': { from: 'squirrel', n: '다람', c: 2, g: null, when: () => !!save.kit && !!save.met['mail:daram-rooms2'] && Date.now() - save.met['mail:daram-rooms2'] > 6e4, b: '콩콩! 마을사무소 다람이에요.\n\n사무소에 종이섬 은행 기계를 들여놓았어요! 문을 연 기념으로 통장마다 솔방울 500개를 넣어 두었답니다.\n\n· 저금: 5일마다 이자 3%\n· 이체: 친구에게 솔방울 보내기\n\n언제든 찾을 수 있고, 친구가 섬에 없어도 도착해요. 도토리는 안 받아요. 그건 제가 먹어요!' },
  'daram-rooms2': { from: 'squirrel', n: '다람', c: 0, g: null, when: () => !!save.met['mail:daram-winter'] && Date.now() - save.met['mail:daram-winter'] > 6e4, b: '또 다람이에요! 건물마다 즐길 거리가 늘었어요.\n\n· 마을사무소: 출근 도장 찍기\n· 상점: 종이 인형 캡슐, 오늘의 시식\n· 박물관: 유물 솔질, 그림 조각 맞추기\n· 수족관: 바루의 물고기 퀴즈\n· 찻집: 일손 돕기\n· 천문대: 별점과 행성 이야기\n· 풍차: 날개 타기!\n\n비버 공방, 온천, 햇살 목장에도 하나씩 준비해 두었어요. 아직 안 지은 곳은 문을 열면 만날 수 있어요!\n\n하나씩 찾아다니면 하루가 금방 가요. 콩콩!' },
  'dochi-help': { from: 'hedgehog', n: '도치', c: 3, g: null, when: () => isOpen('cafe') && !!save.met['mail:daram-rooms2'] && Date.now() - save.met['mail:daram-rooms2'] > 6e4, b: '...도치야.\n\n손님이 늘었어. 하루에 다섯 분씩. 혼자서는 조금 바빠.\n\n시간 나면 찻집 일손을 도와줘. 찻잎을 고르고, 꿀을 넣고, 잘 우려서, 고명을 올리면 돼.\n\n친구마다 좋아하는 차가 늘 똑같아. 외워 두면... 단골이 되고, 그 친구 찻잔도 받을 거야.\n\n...기다릴게.' },
  'rooster-paper': { from: 'rooster', n: '새벽', c: 2, g: null, when: () => !!save.kit && (!save.met['mail:daram-rooms2'] || Date.now() - save.met['mail:daram-rooms2'] > 12e4) && !!save.met['mail:daram-winter'], b: '꼬끼오! 햇살 목장의 새벽이다!\n\n월요일마다 종이섬 신문을 펴내기로 했다. 지난주에 누가 무엇을 기증했는지, 대회에서 누가 이겼는지, 이번 주 날씨는 어떤지 다 실린다!\n\n낱말 퀴즈도 있다. 처음 다 맞히면 기자 모자를 주마!\n\n게시판의 "신문"이나 마을사무소 신문대에서 읽을 수 있다. 꼬끼오!' }
});

/* 겨울 놀이터에서 만든 눈사람이 다음 날 보내는 편지. 만든 날은 met의 'snow:날'에 별과 함께 적혀 있어요 (winter.js)
   선물은 정해진 차례로 하나씩이고, 어느 것을 보냈는지는 'sg:날'에 적어요. 보름이 지난 편지는 저절로 없어져요 */
const SNOW_GIFT = ['', 'snowducks', 'stardust', 'snowglobe', 'wool', 'icelantern', 'snowhat'], SNOW_DAYS = 14, today_ = () => Math.floor(Date.parse(kday()) / 864e5);
const SNOW_SAY = [(s) => `안녕! 어제 네가 만들어 준 눈사람이야.\n\n밤새 별을 세다가 아침이 됐어. ${s > 2 ? '몸이 어찌나 반듯한지 여우가 세 번이나 보고 갔어!' : s > 1 ? '꽤 귀엽다고 여우가 칭찬해 줬어!' : '조금 기우뚱하지만 덕분에 하늘이 잘 보여!'}\n\n고마워서 선물을 보내. 차갑지 않게 잘 쌌어!`, () => '뽀득뽀득. 눈사람이야.\n\n어젯밤에 펭귄이 와서 모자를 고쳐 줬어. 눈이 또 내려서 조금 살이 쪘지만, 기분은 아주 좋아!\n\n선물을 넣었으니 꼭 열어 봐.', () => '여기는 겨울 놀이터! 눈사람이 편지를 쓰고 있어.\n\n나뭇가지 손으로 쓰니까 글씨가 좀 삐뚤빼뚤하지? 그래도 네 이름은 반듯하게 썼어.\n\n또 놀러 와. 기다리는 건 내가 제일 잘하거든!', () => '안녕, 나야!\n\n눈썰매 타는 친구들을 밤새 구경했어. 너도 오면 내 앞을 지날 때 손 흔들어 줘. 나도 흔들게. 아주 천천히!\n\n선물은 눈밭에서 찾은 거야.'];
function snowMail() {
  const m = save.met, now = today_(), key = (k) => Number(k.slice(k.lastIndexOf(':') + 1)); let hit = false;
  Object.keys(m).filter((k) => /^snow:\d+$/.test(k) && key(k) < now && !m[`mail:snow-${key(k)}`] && now - key(k) < SNOW_DAYS).forEach((k) => { const d = key(k), n = m.snowmail = (m.snowmail || 0) + 1; let g = m[k] > 2 && !m.snowtop ? 6 : n < 6 ? n : n % 2 ? 2 : 4; if (g === 6) { m.snowtop = 1; m.snowmail--; } m[`sg:${d}`] = g; m[`mail:snow-${d}`] = Date.now(); hit = true; });
  Object.keys(m).filter((k) => /^(mail:snow-|sg:)\d+$/.test(k) && now - Number(k.match(/\d+$/)[0]) >= SNOW_DAYS).forEach((k) => { delete m[k]; hit = true; }); if (hit) touch();
}
const fromSnow = () => Object.keys(save.met).filter((k) => /^mail:snow-\d+$/.test(k)).map((k) => { const d = Number(k.slice(10)), g = SNOW_GIFT[save.met[`sg:${d}`]] || null; return { id: `snow-${d}`, to: save.who, from: 'snowman', n: '눈사람', c: 2, g: g && Object.hasOwn(ITEMS, g) ? g : null, b: SNOW_SAY[d % SNOW_SAY.length](save.met[`snow:${d}`] || 2), pal: true, at: save.met[k] }; });
const fromPals = () => Object.entries(PALS).filter(([id]) => save.met[`mail:${id}`]).map(([id, { from, n, c, g, b }]) => ({ id, to: save.who, from, n, c, g, b, pal: true, at: save.met[`mail:${id}`] }));
/* 옛 버전으로 열어 둔 화면이 새 물건을 모르고 지웠을 때: 받은 상자와 트로피 진열장이 가방에도 집에도 없으면 들어올 때 다시 챙겨 줘요 */
function lostBox() { const h = myHouse(); if (!h || h.temp) return; [['daram-box', 'storagebox'], ['rooster-trophy', 'trophycase']].forEach(([m, i]) => { if (save.mail[m] & TOOK && !save.stash[i] && !homeItems(h.data).some((q) => q[0] === i)) addItem(i); }); }
function deliver() { Object.entries(PALS).forEach(([id, m]) => { if (!save.met[`mail:${id}`] && m.when()) { save.met[`mail:${id}`] = Date.now(); touch(); } }); snowMail(); }

const boxes = {};      /* 캐릭터마다 보낸 편지 묶음 */
export const mail = { ready: false, off: false };
const bits = (m) => save.mail[m.id] || 0;
const mark = (m, bit) => { if ((bits(m) & bit) === bit) return; save.mail[m.id] = bits(m) | bit; touch(); changed(); };
export const inbox = () => [...WHO.filter((w) => w !== save.who).flatMap((w) => (boxes[w] || []).filter((m) => m.to === save.who).map((m) => ({ ...m, from: w }))), ...fromPals(), ...fromSnow()].filter((m) => !(bits(m) & GONE)).map((m) => ({ ...m, read: !!(bits(m) & READ), took: !!(bits(m) & TOOK) })).sort((a, b) => b.at - a.at);
export const outbox = () => (boxes[save.who] || []).slice().reverse();
export const unread = () => inbox().filter((m) => !m.read).length;
/* 아직 안 읽은 편지 수: 친구 편지와 공지사항(섬 주민이 보낸 것)을 따로 세요 */
export const unreadOf = (pal) => inbox().filter((m) => !m.read && !!m.pal === pal).length;
/* 집 문패에 적힌 이름을 먼저 불러요 */
export const nameOfWho = (w) => { if (w === save.who) return myName(); const h = houses().find((t) => t.v === w); return h ? h.n : CAST[w].name; };
export const readLetter = (m) => mark(m, READ);
export const throwAway = (m) => mark(m, READ | GONE);
/* 'ok' 받음 · 'full' 가방이 꽉 참 */
export function takeGift(m) { const n = m.k || 1; if (!m.g || bits(m) & TOOK) return 'no'; if (!roomForAll(m.g, n)) return 'full'; for (let i = 0; i < n; i++) addItem(m.g); mark(m, TOOK); return 'ok'; }

let changed = () => {}, arrived = () => {}, busy = null;
export const watchMail = (onChange, onArrive) => { changed = onChange; arrived = onArrive; };
export function checkMail() {
  if (busy || !save.who) return busy || Promise.resolve();
  busy = (async () => {
    const before = new Set(inbox().map((m) => m.id)), first = !mail.ready;
    try {
      const got = await Promise.all(WHO.map(load)); WHO.forEach((w, i) => { boxes[w] = got[i]; }); mail.ready = true; mail.off = false; deliver(); if (first) lostBox();
      /* 묶음에서 빠진 옛 편지의 표시는 지워요 */
      const alive = new Set([...Object.keys(PALS), ...fromSnow().map((m) => m.id), ...got.flat().map((m) => m.id)]), old = Object.keys(save.mail).filter((id) => !alive.has(id)); if (old.length) { old.forEach((id) => { delete save.mail[id]; }); touch(); }
      const fresh = inbox().filter((m) => !m.read && (first || !before.has(m.id))); if (fresh.length) arrived(fresh, first);
    } catch (e) { console.warn('island mail', e); mail.off = true; }
    changed();
  })().finally(() => { busy = null; });
  return busy;
}
/* 묶음이 길어지면 옛 편지부터 지워요. 아직 안 꺼낸 선물이 든 편지는 남겨요 (받는 친구의 기록에서 꺼냈는지 봐요) */
async function trim(list) {
  let over = list.length - KEEP; if (over <= 0) return list; const marks = {};
  await Promise.all(WHO.filter((w) => w !== save.who).map(async (w) => { const d = await within(call('load_island', { p_code: `${here ? 'TEST' : 'CHAR'}${w.toUpperCase()}`.padEnd(12, '2') }), 7000); marks[w] = d && d.mail && typeof d.mail === 'object' ? d.mail : {}; }));
  return list.filter((m) => !(over > 0 && (!m.g || (marks[m.to] || {})[m.id] & (TOOK | GONE)) && over--));
}
/* wrap: 포장 번호 (wrap.js, -1은 포장 안 함) · n: 같은 선물 몇 개 · 'ok' 보냄 · 'offline' 연결이 안 됨 (선물은 그대로예요) · 'gift' 선물이 모자람 · 'many' 친구가 아직 안 꺼낸 선물이 너무 많음 */
export async function sendLetter(to, body, color, gift, n = 1, wrap = 0) {
  const b = paragraph(body); if (!b || !WHO.includes(to) || to === save.who || !(Number.isInteger(n) && n >= 1 && n <= MANY)) return 'no';
  const who = save.who; let old; try { old = await trim(await load(who)); } catch (e) { console.warn('island mail', e); return 'offline'; }
  if (save.who !== who) return 'offline'; if (old.length >= FULL) return 'many'; if (gift && !spend(gift, n)) return 'gift'; if (gift) flush();
  const m = { id: `${who}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6).padEnd(4, '0')}${gift && n > 1 ? `-x${n}` : ''}`, to, n: myName(), b, c: color, ...(gift ? { g: gift, w: wrap } : {}), at: Date.now() };
  try {
    const list = [...old, m]; await within(call('save_island', { p_code: codeOf(who), p_data: { v: 1, mail: 1, list } }), 9000);
    boxes[who] = letters({ list }); live.send('mail', { w: to }); changed(); return 'ok';
  } catch (e) {
    console.warn('island mail', e);
    /* 답이 늦었을 뿐 실제로는 갔을 수도 있어서, 한 번 확인하고 나서 선물을 돌려줘요 */
    try { const now = await load(who); if (now.some((q) => q.id === m.id)) { boxes[who] = now; live.send('mail', { w: to }); changed(); return 'ok'; } } catch { /* 연결이 끊겼어요 */ }
    if (gift) for (let i = 0; i < n; i++) addItem(gift); return 'offline';
  }
}
