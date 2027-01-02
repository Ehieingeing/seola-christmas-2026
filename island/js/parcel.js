/* 주민 부탁 배달: 하루에 세 명이 물건을 맡겨요. 시간 안에 다른 주민에게 전하면 솔방울과 함께 주민의 비밀 이야기를 하나 들려줘요.
   오늘 마친 부탁은 met['pd:주민']=날짜, 들은 이야기는 met['gs:주민번호'], 제시간에 해낸 횟수는 met.pcn */
import { save, touch, addItem } from './save.js';
import { isOpen, bridgeBuilt } from './net.js';
import { RESIDENTS, today } from './data.js';
import { PLACE, DOORS } from './land.js';
import { BONDS } from './bonds.js';
import { roll } from './weather.js';
import { icon } from './icons.js';
import { el, btn, head, josa } from './panels.js';

/* each: 하루에 부탁하는 주민 수 · pay: 제시간에 · late: 늦었을 때 · cap: 이만큼 제시간에 해내면 배달부 모자 */
export const PARCEL = { each: 3, pay: 60, late: 20, cap: 10 };
/* 맡기는 물건과 부탁하는 말 */
const ASK = {
  bear: ['꿀 한 병', '마침 잘 왔어! 꿀을 따로 챙겨 뒀는데 가게를 비울 수가 없네.'], squirrel: ['도장 찍힌 서류', '콩콩! 급한 서류인데 제가 자리를 못 비워요.'], turtle: ['돋보기', '허허, 빌려준다고 약속했는데 내가 가면 내일이나 도착할 걸세.'], turtle2: ['물고기 밥 봉투', '형보다 빠른 내가 가야 하는데, 지금 먹이 시간이거든!'], hedgehog: ['솔방울 차 꾸러미', '...이거. 식기 전에 부탁해도 될까.'],
  bunny: ['과일 바구니', '깡충! 방금 딴 과일이야. 물러지기 전에 전해 줘!'], penguin: ['생선 꾸러미', '펭! 갓 잡은 생선이야. 싱싱할 때 가야 해!'], cat: ['털실 뭉치', '냐옹... 돌려줘야 하는데 너무 졸려.'], sheep: ['뜨개 목도리', '메에~ 밤새 떴어. 추워지기 전에 둘러 줬으면 좋겠어.'], owl: ['별자리 지도', '부엉. 낮에는 졸려서 날 수가 없다네.'], capybara: ['따끈한 수건', '식기 전에 가면 좋은데요오... 저는 뛰는 걸 못해요오.'], beaver: ['새로 깎은 숟가락', '뚝딱! 방금 다 됐어. 지금 손이 톱밥투성이라 부탁할게!'], rooster: ['갓 낳은 달걀', '꼬끼오! 깨지지 않게, 그래도 빠르게!']
};
const THANKS = { bear: '우와, 나한테? 고마워! 잘 쓸게.', squirrel: '콩! 잘 받았어요. 접수했습니다!', turtle: '허허, 고맙네. 빠르기도 하지.', turtle2: '우와, 벌써 왔어? 나보다 빠른데?', hedgehog: '...고마워. 거기 앉아. 숨 좀 돌려.', bunny: '깡충! 기다리고 있었어!', penguin: '펭! 딱 맞춰 왔네!', cat: '냐옹. 발소리만 듣고 너인 줄 알았어.', sheep: '메에~ 고마워. 포근해라.', owl: '부엉. 수고했네. 이리 가까이 오게.', capybara: '어서 와요오. 땀 좀 봐요오.', beaver: '오! 잘 왔어. 마침 필요했거든!', rooster: '꼬끼오! 아주 정확하군!' };
/* 보낸 주민의 비밀. 받은 주민이 살짝 귀띔해 줘요: [제목, 이야기, ...] */
export const STORY = {
  bear: [['장부 속 그림', '곰실은 손님이 없을 때 장부 귀퉁이에 그림을 그린대요.', '그런데 죄다 꿀단지 그림이라, 다람이 검사하다가 배가 고파졌대요.'], ['겨울잠 연습', '곰실이 상점 뒤에서 눈을 감고 서 있는 걸 본 주민이 있어요.', '겨울잠을 까먹지 않으려고 하루에 1분씩 연습하는 거래요.']],
  squirrel: [['서랍 세 번째 칸', '다람의 세 번째 서랍에는 서류가 하나도 없어요.', '도토리가 가득한데, 이름표에는 "중요 서류"라고 적혀 있대요.'], ['도장 연습', '다람은 밤마다 빈 종이에 도장을 찍어요. 비뚤어지면 다시, 또 다시.', '사무소 벽지 무늬가 도장 모양인 이유를 이제 알겠죠?']],
  turtle: [['달리기 기록', '느루도 전력으로 달린 적이 있어요. 비 오는 날 화석 상자가 젖을 뻔했거든요.', '문에서 상자까지 세 걸음에 4분. 본인은 아직도 그날을 자랑스러워해요.'], ['돋보기 세 개', '느루는 돋보기를 세 개 가지고 있어요.', '하나는 화석용, 하나는 편지용, 하나는 다른 돋보기를 찾는 용이래요.']],
  turtle2: [['물고기 이름', '바루는 물고기마다 이름을 지어 줘요. 그런데 전부 "빠름이"래요.', '빠름이 1호부터 108호까지 있고, 놀랍게도 다 구별해요.'], ['형의 도시락', '바루는 날마다 형의 도시락까지 싸요.', '형이 집에 도착하면 저녁이라, 이름은 도시락이지만 사실 저녁밥이에요.']],
  hedgehog: [['혼잣말', '도치는 손님 앞에서는 말이 없지만 찻잔한테는 말을 많이 해요.', '"너는 오늘 기분이 좋아 보이네." 찻잔이 반짝이는 건 그래서예요.'], ['가시 청소', '도치의 가시 사이에는 가끔 찻잎이 끼어 있어요.', '도치가 지나가면 은은한 차 향기가 나는 비밀이 바로 그거예요.']],
  bunny: [['나무 이름', '토밍의 사과나무 이름은 "사과 아님"이에요.', '이름을 부를 때마다 나무가 억울해할까 봐, 생일에는 "사과 맞음"이라고 불러 준대요.'], ['가만히 있기 대회', '토밍이 혼자서 가만히 있기 대회를 열었어요. 기록은 7초.', '심판도 토밍, 선수도 토밍, 응원도 토밍이라 너무 바빴대요.']],
  penguin: [['헤엄 비밀', '뒤뚱은 낚시꾼이지만, 사실 물에 들어가면 맨손으로 더 잘 잡아요.', '그래도 낚싯대를 쓰는 건 "기다리는 시간이 제일 재미있어서"래요.'], ['넘어진 횟수', '뒤뚱은 하루에 몇 번 넘어졌는지 적어 둬요.', '어제는 세 번. 한 번도 안 넘어진 날은 심심해서 일부러 한 번 넘어졌대요.']],
  cat: [['낮잠 지도', '치즈는 시간마다 햇볕이 드는 자리를 적은 낮잠 지도를 가지고 있어요.', '제일 좋은 자리에는 별이 세 개. 어디인지는 죽어도 안 알려 줘요.'], ['꾹꾹이 손님', '몽글의 털이 늘 폭신한 건 치즈가 밤마다 꾹꾹이를 해 줘서예요.', '둘 다 모르는 척하고 있으니까, 우리도 모르는 척해 줘요.']],
  sheep: [['세지 못하는 밤', '몽글은 잠이 안 올 때 양을 세면 자꾸 자기를 빼먹어요.', '그래서 요즘은 펭귄을 센대요. 뒤뚱은 귀가 간지럽다고 해요.'], ['목도리 길이', '몽글이 뜬 첫 목도리는 섬을 한 바퀴 돌 만큼 길었어요.', '멈추는 법을 안 배우고 시작해서 그랬대요.']],
  owl: [['밤의 안경', '부엉은 밤눈이 밝지만 글씨를 읽을 때는 안경을 써요.', '별은 멀어서 잘 보이는데 글씨는 가까워서 안 보인대요.'], ['이름 없는 별', '부엉의 지도 한쪽에는 이름 없는 별이 하나 있어요.', '아직 아무에게도 말하지 않은 별이래요. 누구 이름을 붙일지 오래 고민 중이에요.']],
  capybara: [['귤의 나이', '둥실의 머리 위 귤은 아침마다 새 귤로 바뀌어요.', '전날 귤은 밤에 먹는대요. "오래 같이 있었으니까 더 달아요오."'], ['화난 날', '둥실도 딱 한 번 화를 낸 적이 있어요.', '"조금 속상해요오." 아무도 화난 줄 몰라서, 그대로 풀렸대요.']],
  beaver: [['첫 작품', '뚝딱의 첫 작품은 다리가 네 개인 의자였어요. 문제는 다 길이가 달랐다는 것.', '지금은 수평 재는 도구를 받치는 데 써요. 아주 정확하게 기울어져 있거든요.'], ['간식 걱정', '뚝딱은 일하다 배가 고프면 재료를 갉아먹어요.', '그래서 뚝딱의 설계도에는 늘 "여유분 세 개"라고 적혀 있어요.']],
  rooster: [['늦잠', '새벽이도 늦잠을 잔 적이 있어요. 그날 해가 먼저 뜨고는 민망해했대요.', '그 뒤로 머리맡에 자명종을 일곱 개 두고 자요.'], ['노래 연습', '새벽이의 꿈은 가수예요. 연습은 아무도 없는 헛간에서 해요.', '젖소들은 다 들었어요. 셋째 곡이 제일 좋대요.']]
};
const KEYS = Object.keys(STORY), key = (id, i) => `gs:${id}${i}`, total = KEYS.reduce((t, id) => t + STORY[id].length, 0);
export const heard = () => KEYS.reduce((t, id) => t + STORY[id].filter((_, i) => save.met[key(id, i)]).length, 0);

/* env: { panels, audio, tip, note, coins, talk, scene_, nameOf, face, player(), paused(), gain } */
export function createParcel(env) {
  const { audio, tip, talk, nameOf } = env, day = () => Number(today()); let J = null; const hud = el('section', 'parcel'); hud.hidden = true; document.body.append(hud); let shown = '';
  const open = (id) => { const r = RESIDENTS[id].room; return !r ? id !== 'sheep' || bridgeBuilt() : r === 'shop' || r === 'office' || isOpen(r); }, folk = () => KEYS.filter(open), placeOf = (id) => PLACE[id] || DOORS[RESIDENTS[id].room] || env.placeOf(RESIDENTS[id].room) || PLACE.plaza;
  /* 오늘 부탁하는 주민 세 명과 받을 주민. 날짜로 정해져요 */
  function jobs() { const list = folk().filter((id) => save.met[id]), d = day(), out = []; if (list.length < 2) return out; for (let i = 0; out.length < PARCEL.each && i < 40; i++) { const from = list[Math.floor(roll(d * 11 + i * 7) * list.length)]; if (out.some((q) => q.from === from)) continue; const rest = list.filter((id) => id !== from), to = rest[Math.floor(roll(d * 5 + i * 17) * rest.length)]; out.push({ from, to }); } return out; }
  const done = (id) => save.met[`pd:${id}`] === day(), jobOf = (id) => (!J && save.kit && !done(id) ? jobs().find((q) => q.from === id) : null) || null;
  async function offer(id) {
    const q = jobOf(id); if (!q) return; const a = placeOf(id), b = placeOf(q.to), sec = Math.round((20 + Math.hypot(a.x - b.x, a.z - b.z) * .6) / 5) * 5, [thing, say] = ASK[id], who = env.spotOf(id), at = who || { x: 0, z: 0 }; let yes = null;
    await env.scene_(at, async () => { await talk.say(id, [say]); yes = await talk.say('배달 부탁', [`${josa(thing, '을', '를')} ${BONDS[q.to].at}에 있는 ${nameOf(q.to)}에게 ${sec}초 안에 전해 주세요!`], [['yes', '맡겨 주세요!'], ['no', '다음에']]); }); if (yes !== 'yes') return;
    J = { ...q, thing, sec, left: sec, tick: 99 }; audio.fanfare(); env.player().hop(.7); tip(`${BONDS[q.to].at}의 ${nameOf(q.to)}에게 달려가요!`, 3600); draw();
  }
  /* 받을 주민에게 말을 걸면 먼저 불려요. 배달을 했으면 true */
  async function hand(id) {
    if (!J || J.to !== id) return false; const q = J, late = q.left <= 0; J = null; draw(); save.met[`pd:${q.from}`] = day(); const list = STORY[q.from], i = [0, 1].find((n) => list[n] && !save.met[key(q.from, n)]), [title, ...lines] = list[i === undefined ? day() % list.length : i]; if (!late) { save.met[key(q.from, i === undefined ? day() % list.length : i)] = 1; save.met.pcn = (save.met.pcn || 0) + 1; } touch();
    const at = env.spotOf(id) || { x: 0, z: 0 }; await env.scene_(at, async () => {
      audio.pick(); env.coins(late ? PARCEL.late : PARCEL.pay); await talk.say(id, [THANKS[id]]); if (!late) await talk.say('비밀 이야기', [`${josa(nameOf(id), '이', '가')} 귓속말로 ${nameOf(q.from)} 이야기를 들려줬어요. "${title}"`, ...lines]);
    });
    if (!late && save.met.pcn === PARCEL.cap && addItem('postcap')) { const s = save.seen.postcap = save.seen.postcap || { n: 0, max: 0 }; s.n++; touch(); audio.fanfare(); env.player().hop(.9, true); env.note('postcap', '배달부 모자를 받았어요!'); tip('배달을 열 번 해냈어요! 배달부 모자는 가방의 보관함에 있어요', 5200); } else tip(late ? `심부름값 솔방울 ${PARCEL.late}개를 받았어요` : `솔방울 ${PARCEL.pay}개를 받았어요! 이야기는 수첩의 소문에 적어 뒀어요`, 4600); return true;
  }
  function draw() {
    hud.hidden = !J; document.body.classList.toggle('parceling', !!J); if (!J) { shown = ''; return; } const t = J.left > 0 ? `${Math.ceil(J.left)}초` : '늦었어요', k = J.to + t; if (k === shown) return; const made = shown.startsWith(J.to); shown = k; hud.classList.toggle('hurry', J.left <= 12);
    if (made) { hud.querySelector('.pc-time').textContent = t; return; } const off = btn('×', 'plain mini', () => { const q = J; J = null; draw(); audio.paper(); tip(`${josa(q.thing, '을', '를')} ${nameOf(q.from)}에게 돌려줬어요`, 3000); }); off.setAttribute('aria-label', '배달 그만하기'); hud.replaceChildren(icon('parcelbox', 42), el('div', '', el('b', '', `${nameOf(J.to)}에게 배달`), el('p', '', `${J.thing} · ${BONDS[J.to].at}`)), el('span', 'pc-time', t), off);
  }
  function update(dt) { if (!J || env.paused()) return; const was = J.left; J.left -= dt; if (was > 0 && J.left <= 0) { audio.nibble(); tip('시간이 지났어요! 그래도 전해 주면 좋아할 거예요', 3600); } else if (J.left < 10 && Math.ceil(was) !== Math.ceil(J.left) && J.left > 0) audio.blip(560); draw(); }
  /* 수첩의 소문 칸 */
  function page(tabs) {
    const n = heard(), list = save.kit ? jobs() : [];
    return [...head('수첩', n ? `비밀 이야기 ${total}가지 가운데 ${n}가지를 들었어요.` : '주민의 물건을 배달하면 비밀 이야기를 들려줘요.'), tabs,
      el('span', 'lbl top', '오늘의 배달 부탁'), list.length ? el('div', 'shop-list', list.map((q) => { const ok = done(q.from), on = J && J.from === q.from; return el('div', `good${ok ? ' far' : ''}`, env.face(q.from, 48), el('div', '', el('b', '', `${nameOf(q.from)}의 ${ASK[q.from][0]}`), el('p', '', ok ? '오늘 전해 줬어요' : on ? `${nameOf(q.to)}에게 가는 중이에요` : `${BONDS[q.from].at}에서 말을 걸고 "배달 부탁 들어줄게"를 골라요`)), ok ? el('span', 'met-stamp', '완료') : null); })) : el('p', 'hint', '주민을 두 명 이상 만나면 부탁이 들어와요.'),
      n ? el('span', 'lbl top', '들은 이야기') : null, el('div', 'shop-list', KEYS.filter((id) => STORY[id].some((_, i) => save.met[key(id, i)])).flatMap((id) => STORY[id].map((s, i) => (save.met[key(id, i)] ? el('div', 'good rumor', env.face(id, 48), el('div', '', el('b', '', s[0]), ...s.slice(1).map((t) => el('p', '', t)))) : null))).filter(Boolean)), n < total ? el('p', 'hint', `아직 ${total - n}가지가 남았어요. 하루에 세 번까지 배달할 수 있고, 열 번을 제시간에 해내면 배달부 모자를 받아요.`) : el('p', 'hint warn', '섬의 소문을 모두 들었어요!')];
  }
  return { jobOf, offer, hand, update, page, get job() { return J; }, set left(v) { if (J) J.left = v; } };
}
