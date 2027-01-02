/* 우체통: 캐릭터끼리 편지와 선물을 주고받아요.
   보낸 편지는 보낸 캐릭터의 "보낸 편지 묶음"에 쌓이고, 받는 쪽은 친구들의 묶음에서 자기 앞으로 온 것만 골라 읽어요.
   묶음마다 쓰는 사람이 하나뿐이라 편지가 서로 덮어써지지 않아요. 저장하는 곳은 캐릭터 기록과 같은 표(island_saves)예요 */
import { CAST } from '../../js/config.js';
import { homeItems, ITEMS, NOTE_COLORS, TEXT } from './data.js';
import { save, here, touch, addItem, spend, roomFor } from './save.js';
import { live, line, houses, myHouse, myName, isOpen } from './net.js';
import { call } from './sync.js';

export const WHO = ['bird', 'puppy', 'seola'];
const READ = 1, TOOK = 2, GONE = 4, KEEP = 40;
const codeOf = (who) => `${here ? 'TMAI' : 'MAIL'}${who.toUpperCase()}`.padEnd(12, '2');
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
/* 받은 내용은 늘 한 번 걸러요 */
const letters = (raw) => (raw && typeof raw === 'object' && Array.isArray(raw.list) ? raw.list : []).filter((m) => m && typeof m === 'object' && typeof m.id === 'string' && /^[a-z0-9-]{6,32}$/.test(m.id) && WHO.includes(m.to)).slice(-KEEP).map((m) => ({
  id: m.id, to: m.to, n: line(m.n, TEXT.name) || '친구', b: paragraph(m.b), c: Number.isInteger(m.c) && NOTE_COLORS[m.c] ? m.c : 0, g: typeof m.g === 'string' && Object.hasOwn(ITEMS, m.g) ? m.g : null, at: Number.isFinite(m.at) ? m.at : 0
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
const fromPals = () => Object.entries(PALS).filter(([id]) => save.met[`mail:${id}`]).map(([id, { from, n, c, g, b }]) => ({ id, to: save.who, from, n, c, g, b, pal: true, at: save.met[`mail:${id}`] }));
/* 옛 버전으로 열어 둔 화면이 새 물건을 모르고 지웠을 때: 받은 상자가 가방에도 집에도 없으면 들어올 때 다시 챙겨 줘요 */
function lostBox() { const h = myHouse(); if (!h || h.temp || !(save.mail['daram-box'] & TOOK) || save.stash.storagebox) return; if (!homeItems(h.data).some((q) => q[0] === 'storagebox')) addItem('storagebox'); }
function deliver() { Object.entries(PALS).forEach(([id, m]) => { if (!save.met[`mail:${id}`] && m.when()) { save.met[`mail:${id}`] = Date.now(); touch(); } }); }

const boxes = {};      /* 캐릭터마다 보낸 편지 묶음 */
export const mail = { ready: false, off: false };
const bits = (m) => save.mail[m.id] || 0;
const mark = (m, bit) => { if ((bits(m) & bit) === bit) return; save.mail[m.id] = bits(m) | bit; touch(); changed(); };
export const inbox = () => [...WHO.filter((w) => w !== save.who).flatMap((w) => (boxes[w] || []).filter((m) => m.to === save.who).map((m) => ({ ...m, from: w }))), ...fromPals()].filter((m) => !(bits(m) & GONE)).map((m) => ({ ...m, read: !!(bits(m) & READ), took: !!(bits(m) & TOOK) })).sort((a, b) => b.at - a.at);
export const outbox = () => (boxes[save.who] || []).slice().reverse();
export const unread = () => inbox().filter((m) => !m.read).length;
/* 집 문패에 적힌 이름을 먼저 불러요 */
export const nameOfWho = (w) => { if (w === save.who) return myName(); const h = houses().find((t) => t.v === w); return h ? h.n : CAST[w].name; };
export const readLetter = (m) => mark(m, READ);
export const throwAway = (m) => mark(m, READ | GONE);
/* 'ok' 받음 · 'full' 가방이 꽉 참 */
export function takeGift(m) { if (!m.g || bits(m) & TOOK) return 'no'; if (!roomFor(m.g) || !addItem(m.g)) return 'full'; mark(m, TOOK); return 'ok'; }

let changed = () => {}, arrived = () => {}, busy = null;
export const watchMail = (onChange, onArrive) => { changed = onChange; arrived = onArrive; };
export function checkMail() {
  if (busy || !save.who) return busy || Promise.resolve();
  busy = (async () => {
    const before = new Set(inbox().map((m) => m.id)), first = !mail.ready;
    try {
      const got = await Promise.all(WHO.map(load)); WHO.forEach((w, i) => { boxes[w] = got[i]; }); mail.ready = true; mail.off = false; deliver(); if (first) lostBox();
      /* 묶음에서 빠진 옛 편지의 표시는 지워요 */
      const alive = new Set([...Object.keys(PALS), ...got.flat().map((m) => m.id)]), old = Object.keys(save.mail).filter((id) => !alive.has(id)); if (old.length) { old.forEach((id) => { delete save.mail[id]; }); touch(); }
      const fresh = inbox().filter((m) => !m.read && (first || !before.has(m.id))); if (fresh.length) arrived(fresh, first);
    } catch (e) { console.warn('island mail', e); mail.off = true; }
    changed();
  })().finally(() => { busy = null; });
  return busy;
}
/* 'ok' 보냄 · 'offline' 연결이 안 됨 (선물은 돌려받아요) · 'gift' 선물이 없음 */
export async function sendLetter(to, body, color, gift) {
  const b = paragraph(body); if (!b || !WHO.includes(to) || to === save.who) return 'no';
  if (gift && !spend(gift)) return 'gift';
  const who = save.who, m = { id: `${who}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, to, n: myName(), b, c: color, ...(gift ? { g: gift } : {}), at: Date.now() };
  try {
    const list = [...await load(who), m].slice(-KEEP); await within(call('save_island', { p_code: codeOf(who), p_data: { v: 1, mail: 1, list } }), 9000);
    boxes[who] = letters({ list }); live.send('mail', { w: to }); changed(); return 'ok';
  } catch (e) {
    console.warn('island mail', e);
    /* 답이 늦었을 뿐 실제로는 갔을 수도 있어서, 한 번 확인하고 나서 선물을 돌려줘요 */
    try { const now = await load(who); if (now.some((q) => q.id === m.id)) { boxes[who] = now; live.send('mail', { w: to }); changed(); return 'ok'; } } catch { /* 연결이 끊겼어요 */ }
    if (gift) addItem(gift); return 'offline';
  }
}
