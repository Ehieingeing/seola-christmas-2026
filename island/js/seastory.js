/* 바다 나라 이야기: 별주부의 부탁, 용왕님의 간(?), 마을 사람들, 구석에 사는 두 이웃.
   옛이야기 '별주부전(토끼전)'을 뒤집었어요. 기록은 모두 save.met에 숫자로 적어요
   sea 다녀온 횟수 · sk 용왕님을 만났는지 · sv 드린 요리 수 · svd 마지막으로 드린 날 · sq 수수께끼를 푼 날 · rc, ru 물컹이·따끔이를 이겼는지 · rg 선물을 받았는지. 고래 배 속의 기록은 belly.js에 있어요 */
import { ITEMS, RECIPES, ISLAND } from './data.js';
import { save, countOf, spend, touch } from './save.js';
import { seaDay } from './sea.js';
import { TURTLE, FOLK } from './seafolk.js';
import { WHALE, shipToday } from './belly.js';
import { josa } from './panels.js';

export const SEA_TUNE = 'E4+A3:1.5 G4:.5 A4:1 C5+E3:1 A4:1 G4:1 E4+C4:2 G4:1 D4+G3:1.5 E4:.5 G4:1 A4+D3:1 G4:1 E4:1 D4+G3:3 E4+A3:1.5 G4:.5 A4:1 C5+E3:1 D5:1 C5:1 A4+C4:2 C5:1 D5+G3:1.5 C5:.5 A4:1 G4+E3:1 E4:1 D4:1 C4+A3:3 R:2';
/* 줍는 조개껍데기: [무엇, 얼마나 자주] */
export const SEA_FINDS = [['shell', 46], ['conch', 24], ['seaglass', 16], ['coralpiece', 12], ['starfish', 9], ['pearl', 2]];
/* 요리를 드린 횟수마다 받는 용궁의 보물. 다 받은 다음에는 솔방울만 받아요 */
export const GIFTS = { 1: 'corallamp', 2: 'seaweedpot', 4: 'turtlecushion', 6: 'palacemini', 9: 'dragonthrone', 12: 'dragonhorn' };
const THANKS = { any: 60, crave: 150 }, BREAD = 60, QUIZ = 50;

const DISHES = Object.keys(RECIPES).filter((id) => ITEMS[id].kind === 'food');
const any = (l) => l[Math.floor(Math.random() * l.length)], pickDay = (n, k = 0) => { let t = Math.imul(seaDay() * 7 + k ^ 0x9E3779B9, 0x85EBCA6B); t ^= t >>> 13; t = Math.imul(t, 0xC2B2AE35); return ((t ^ t >>> 16) >>> 0) % n; };
/* 오늘 용왕님이 드시고 싶은 요리 (모두에게 같아요) */
export const crave = () => DISHES[pickDay(DISHES.length)];

const RIDDLES = [
  ['세상에서 가장 뜨거운 바다는 어디인가?', ['열바다', '홍해', '밤바다'], '열받아서 열바다라네. 에헴.'], ['물고기의 반대말은 무엇인가?', ['불고기', '뭍고기', '안 물고기'], '물의 반대는 불! 그래서 불고기라네.'], ['새우가 나오는 드라마를 뭐라고 하는가?', ['대하드라마', '등 굽은 사극', '해물 연속극'], '대하가 나오니 대하드라마라네.'],
  ['해마는 누가 아기를 품고 다니는가?', ['아빠', '엄마', '할머니'], '아빠 해마의 배에 아기 주머니가 있다네. 참말일세.'], ['문어 다리는 모두 몇 개인가?', ['여덟 개', '열 개', '세다가 잊었다'], '나를 세어 보면 될 것을. 열 개는 오징어라네.'], ['조개는 어쩌다 진주를 만드는가?', ['몸에 들어온 것을 감싸다가', '달빛을 모아서', '보석상에 주문해서'], '몸에 들어온 까끌까끌한 것을 겹겹이 감싸면 진주가 된다네.'],
  ['거북이의 등딱지는 벗을 수 있는가?', ['뼈와 이어져서 못 벗는다', '여름에는 벗는다', '목욕할 때만 벗는다'], '등딱지는 등뼈, 갈비뼈와 한 몸이라네. 별주부가 안 씻는 게 아니야.'], ['왕이 넘어지면 무엇이 되는가?', ['킹콩', '용왕', '무릎 까진 왕'], '왕이 콩! 하고 넘어져서 킹콩이라네. 폐하께는 비밀일세.'], ['꽃게가 옆으로 걷는 까닭은?', ['다리 마디가 옆으로 굽어서', '눈치를 보느라', '바닷물에 떠밀려서'], '마디가 옆으로 굽으니 옆으로 걷는 게 제일 빠르다네.'], ['세상에서 가장 가난한 왕은?', ['최저임금', '빈털터리 대왕', '용왕'], '최저 임금이라네. 이것도 폐하께는 비밀일세.']
];

const CHAT = {
  octo: [['글씨를 쓰다 놀라면 먹물이 저절로 나온다네. 벼루가 필요 없지.'], ['제자가 물고기라 세 번을 가르쳐도 세 번을 잊는다네.'], ['나는 팔짱을 끼면 푸는 데 한나절이 걸린다네.']],
  seahorse: [['해마는 아빠가 아기를 품어요. 우리 집은 삼백 마리! 이름을 아직도 짓는 중이에요.'], ['제일 어려운 배달은 고래 씨 댁이에요. 초인종이 콧구멍이거든요.'], ['편지가 젖으면 어떡하냐고요? 여기는 종이 바다라 괜찮아요. 또각!']],
  puffer: [['나 안 화났어. 원래 이렇게 생겼어. 빵빵!'], ['반죽이 안 부풀면 내가 옆에서 시범을 보여 줘.'], ['소라빵에 소라는 안 들어가. 세들이가 들어가려고 한 적은 있어.']],
  crab: [['가게에서 제일 바쁜 날은 파도 센 날이에요. 다들 머리가 헝클어져서 오거든요.'], ['악수는 사양할게요. 손님을 위해서예요.'], ['복어 사장님은 머리숱이 없어서 늘 공짜로 해 드려요. 쉿!']],
  angler: [['내 등은 전기로 켜는 게 아니야. 성격이 밝아서 켜져.'], ['저기 오른쪽 위 구석에 해초가 빽빽하지? 맨 오른쪽 끝에 틈이 하나 있더라.'], ['밤마다 구석에서 "가위, 바위, 보!" 소리가 들려. 그런데 이긴 적 없는 한숨 소리도 같이 들려...'], ['이빨이 무섭다고? 치과 의사 선생님도 그러시더라.']],
  flounder: [['소인은 두 눈이 한쪽에 있어서 윙크가 어렵사옵니다.'], ['폐하께서는 싱거운 걸 드시면 농담도 싱거워지시옵니다.'], ['용궁 수라간의 비법은 소금을 안 넣는 것이옵니다. 그래도 짜옵니다.']],
  captain: [['여기는 늘 따뜻하고, 밥도 알아서 들어와. 아침이 좀 미끄러울 뿐이지.'], ['저기 두근거리는 건 꿀꺽이 심장이야. 자장가로는 최고라네.'], ['꿀꺽이는 뭘 삼켰는지 늘 까먹어. 그래서 날마다 배가 바뀌는 거야.'], ['나갈 수 있는데 왜 안 나가냐고? 밖에서는 멸치가 국물이 되거든...']],
  cucumber: [['우리 집은 물이 끓을 때가 제일 따뜻해. 그때는 나가 있어야 하지만.'], ['여기 사는 건 비밀이야. 아는 사람은 너랑, 초롱이랑, 온 마을뿐이야.'], ['급할 거 없어. 난 어제 하려던 말을 오늘 하고 있어.']],
  urchin: [['장화 집은 비가 안 와도 쓸모가 있어. 바다는 늘 젖어 있으니까!'], ['안아 달라는 말은 안 할게. 서로를 위해서.'], ['풍선 가게에서 일한 적이 있어. 하루 만에 그만뒀어.']]
};
const HOMES = [['오늘은 소라 집이야! 방이 빙글빙글 이어져서 화장실까지 삼 분 걸려.', '소라 집'], ['오늘은 찻잔 집이야! 손잡이가 있어서 이사할 때 편해.', '찻잔 집'], ['오늘은 화분 집이야! 지붕에서 상추가 자라. 셋방인데 텃밭도 있다니까.', '화분 집']];

/* env: { talk, scene_, audio, bits, coins, gain, note, tip, panels, player(), pos, confetti, nameOf } */
export function createSeaStory(env) {
  const { talk, audio, bits, coins, gain, note, tip, panels, pos } = env, met = save.met, say = (id, lines, choices) => talk.say(FOLK[id] || id, lines, choices), near = (s, fn) => env.scene_({ x: (s.spot.x + pos.x) / 2, z: (s.spot.z + pos.z) / 2 }, fn), cheer = (n = 30) => { env.player().hop(.9, true); bits.burst([pos.x, 2.2, pos.z], n, env.confetti, { speed: 3, life: 1.6, gravity: 1.2 }); };
  function present(id) { if (!gain(id)) return false; audio.fanfare(); cheer(46); note(id, `${ITEMS[id].name} 새로 발견!`); return true; }

  /* ---------- 바닷가의 별주부: 간을 드리러 가 볼래? ---------- */
  async function invite() {
    const first = !met.sea; let pick;
    if (first) {
      pick = await say(TURTLE, ['후유... 드디어 육지 친구를 만났구먼! 나는 용궁에서 온 별주부라네.', '우리 용왕님께서 통 기운이 없으셔서 걱정이 이만저만이 아니야. 그래서 말인데...', '용왕님에게 간을 드리러 가 볼래?'], [['go', '좋아요, 가 볼래요!'], ['liver', '가, 간이요...?'], ['no', '다음에 갈래요']]);
      if (pick === 'liver') pick = await say(TURTLE, ['아, 아니! 꼭 자네 간이라고는 안 했네. 크흠, 크흠.', '바다 구경도 시켜 주고, 올 때도 내가 꼭 데려다주겠네. 거북이 두 발 들고 맹세하네!'], [['go', '속는 셈 치고 갈래요'], ['home', '간을 집에 두고 왔어요']]);
      if (pick === 'home') { pick = await say(TURTLE, ['그 말은 옛날에 토끼한테 한 번 속았다네! 내가 그때 육지까지 다시 헤엄쳐 왔지 않은가.', '이번에는 안 속네. 그래도 억지로 데려가지는 않겠네. 어쩔 텐가?'], [['go', '하하, 가 볼게요'], ['no', '다음에 갈래요']]); }
    } else {
      pick = await say(TURTLE, [met.sk ? any(['어서 오게나! 용왕님께서 오늘도 육지 요리를 기다리신다네.', '왔구먼! 등딱지를 반질반질 닦아 두었네.', '바다는 오늘도 짜다네. 내려가 보겠나?']) : '다시 왔구먼! 용왕님에게 간을 드리러 가 볼래?'], [['go', '업힐게요!'], ...(met.sk ? [['ask', '오늘 드시고 싶은 건?']] : []), ['no', '다음에 갈래요']]);
      if (pick === 'ask') { const id = crave(); pick = await say(TURTLE, [met.svd === seaDay() ? '오늘은 벌써 배부르게 드셨다네. 구경하러 가도 좋고!' : `오늘은 ${josa(ITEMS[id].name, '이', '가')} 드시고 싶으시다네. 다른 요리도 잘 드시니 걱정 말게.`], [['go', '업힐게요!'], ['no', '챙겨서 다시 올게요']]); }
    }
    if (pick !== 'go') { await say(TURTLE, ['그래, 그래. 나는 늘 여기 있을 테니 마음이 바뀌면 오게나.']); return false; }
    await say(TURTLE, [first ? '좋아! 내 등에 업히게나. 숨은 안 참아도 된다네. 여기는 종이 바다거든!' : '꽉 잡게나!']); return true;
  }
  /* 바닷속의 별주부: 육지로 돌아가기 */
  const back = async () => (await say(TURTLE, [!met.sk ? '용왕님은 저 위쪽 용궁에 계신다네. 벌써 돌아가려는가?' : any(['구경은 다 했는가? 육지까지 금방이라네.', '돌아가려는가? 등은 늘 비워 두고 있네.'])], [['go', '육지로 갈래요'], ['no', '더 둘러볼래요']])) === 'go';

  /* ---------- 용왕님 ---------- */
  async function serve() {
    const want = crave(), all = Object.keys(ITEMS).filter((id) => ITEMS[id].kind === 'food' && countOf(id)).sort((a, b) => (b === want) - (a === want)); let at = 0;
    if (!all.length) { await say('king', ['빈손이로구나! 만들기에서 요리를 만들거나 가게에서 사 오너라.', '천천히 오너라. 삼백 년도 기다렸는데 하루쯤이야.']); return; }
    for (;;) {
      const page = all.slice(at, at + 4), id = await say('king', ['어디 보자, 무엇을 가져왔느냐?'], [...page.map((q) => [q, q === want ? `${ITEMS[q].name} (오늘의 입맛!)` : ITEMS[q].name]), ...(all.length > 4 ? [['more', '다른 요리']] : []), ['no', '아직 안 줄래요']]);
      if (id === 'no') return; if (id === 'more') { at = at + 4 < all.length ? at + 4 : 0; continue; }
      if (id === 'conchbread') { await say('king', ['이건 우리 마을 빵이 아니냐! 짐은 아침마다 먹는다. 육지 음식을 다오!']); continue; }
      if (!spend(id)) return; const hit = id === want, n = met.sv = (met.sv || 0) + 1, pay = hit ? THANKS.crave : THANKS.any, gift = GIFTS[n]; met.svd = seaDay(); touch(); audio.pop();
      await say('king', [`냠... ${josa(ITEMS[id].name, '이로', '로')}구나...`, hit ? '이것이다! 간이... 간이 딱 맞는구나! 짐이 오늘 아침부터 먹고 싶던 바로 그 맛이다!' : any(['오오! 간이 딱 맞는구나! 수염 끝까지 기운이 도는구나!', '허허, 짜지 않아! 짜지 않다니! 눈물이 나는데 눈물도 짜구나.', '간이 슴슴하니 좋구나. 육지 사람들은 날마다 이런 걸 먹느냐?'])]);
      coins(pay); audio.coin(); note('coin', `${ISLAND.coin} ${pay}개`); cheer();
      if (gift && present(gift)) { await say('king', [`이건 짐의 보물이니라. ${josa(ITEMS[gift].name, '을', '를')} 가져가거라!`]); tip(ITEMS[gift].kind === 'wear' ? `${josa(ITEMS[gift].name, '을', '를')} 받았어요! 가방에서 쓸 수 있어요` : `${josa(ITEMS[gift].name, '을', '를')} 받았어요! 집이나 마을에 꾸밀 수 있어요`, 4800); }
      else await say('king', [Object.keys(GIFTS).some((q) => q > n) ? '내일도 부탁하마. 몇 번 더 오면 더 좋은 보물을 내어 주겠다!' : '너는 이제 용궁의 가족이니라. 내일도 밥 먹으러... 아니, 밥 주러 오너라!']);
      env.onGoal(); return;
    }
  }
  async function king(s) {
    await near(s, async () => {
      if (!met.sk) {
        const a = await say('king', ['오오, 드디어 왔구나! 별주부가 삼백 년 만에 밥값을 했도다.', '그래, 간은 가져왔느냐?'], [['home', '간은 집에 두고 왔는데요'], ['bean', '무서워서 콩알만 해졌어요'], ['what', '무슨 간이요...?']]);
        await say('king', [{ home: '집에 두고 와? 허허, 간을 들고 다니는 이가 어디 있느냐. 간은 혀로 보는 것이지!', bean: '콩알만 하다고? 그러면 싱겁겠구나. 짐은 싱거운 게 좋다!', what: '무슨 간이긴. 음식 간 말이다, 음식 간!' }[a], '짐이 찾는 것은 "간이 딱 맞는 음식"이니라!', '바닷속에서는 무엇을 만들어도 짜기만 해서, 삼백 년째 기운이 나지 않는구나.']);
        await say({ name: '문밖의 별주부', pitch: TURTLE.pitch }, ['...예? 그 간이 그 간이 아니었습니까? 삼백 년 동안 토끼만 쫓아다녔는데요!']); met.sk = 1; touch(); env.onGoal();
        await say('king', ['하루에 한 번, 육지 요리를 하나씩 가져다 다오. 용궁의 보물로 답례하마.']);
      }
      if (met.svd === seaDay()) { await say('king', [any(['꺼억. 오늘은 배가 부르구나. 내일 또 부탁하마.', '아까 그 맛이 아직 수염에 남아 있느니라.', '짐의 수염은 만지면 안 된다. 눈으로만 보거라.', '별주부가 요즘 토끼 말고 요리책을 읽더구나.'])]); return; }
      const want = crave(), pick = await say('king', [`오늘은 ${josa(ITEMS[want].name, '이', '가')} 당기는구나. 물론 다른 육지 요리도 좋다!`], [['give', '요리 드릴게요'], ['how', '어떻게 만들어요?'], ['no', '다음에 올게요']]);
      if (pick === 'how') { await say('king', [`짐이 알기로는 ${Object.entries(RECIPES[want]).map(([id, n]) => `${ITEMS[id].name} ${n}개`).join(', ')}로 만든다더구나.`, '육지로 돌아가 만들기를 열어 보거라. 오늘이 아니어도 괜찮다.']); return; } if (pick === 'give') await serve();
    });
  }

  /* ---------- 마을 사람들 ---------- */
  const HELLO = {
    octo: ['에헴. 먹물 글방의 훈장일세. 다리가 여덟이라 붓도 여덟 자루를 쓰지.'], seahorse: ['또각또각! 바다 우체부 또각이예요.', '편지는 유리병에 넣어 파도에 띄워요. 육지까지 금방이에요!'], puffer: ['어서 와! 방금 부풀... 아니, 구운 소라빵이야. 빵빵!'], crab: ['어서 오세요! 자르는 건 자신 있는데 붙이는 건 못 하는 싹둑 미용실입니다.'],
    hermit: ['안녕! 나는 세들이. 날마다 이사하는 게 취미야.'], angler: ['반가워. 가로등지기 초롱이야. 어두우면 말해, 웃어 줄게.'], flounder: ['어서 오시옵소서. 수라간을 맡은 넙치 상궁이옵니다.', '용궁의 음식은 모두 짜옵니다. 물도 짜옵니다. 소인의 눈물도 짜옵니다.']
  };
  async function quiz() {
    if (met.sq === seaDay()) { await say('octo', ['오늘 수수께끼는 맞혔네. 내일 또 오게나. 그동안 먹을 갈아 두겠네.']); return; }
    const [q, list, why] = RIDDLES[pickDay(RIDDLES.length, 3)], right = list[0], turn = pickDay(3, 5), shown = list.map((_, i) => list[(i + turn) % 3]), a = await say('octo', ['오늘의 수수께끼일세.', q], shown.map((t) => [t, t]));
    if (a !== right) { audio.nibble(); await say('octo', ['땡! 먹물이 튀겠네. 다시 생각해 보고 오게나.']); return; }
    met.sq = seaDay(); touch(); audio.fanfare(); cheer(); coins(QUIZ); note('coin', `${ISLAND.coin} ${QUIZ}개`); await say('octo', ['딩동댕! 참 잘했네.', why]);
  }
  async function buyBread() {
    if (save.coins < BREAD) { await say('puffer', ['솔방울이 모자라네! 나처럼 배에 힘을 주고 다시 모아 와.']); return; }
    if (!gain('conchbread')) { await say('puffer', ['가방이 꽉 찼네? 나보다 빵빵하잖아!']); return; } coins(-BREAD); audio.coin(); note('conchbread'); await say('puffer', ['자, 소라빵! 뾰족한 쪽부터 먹을지, 넓은 쪽부터 먹을지 잘 생각해.']);
  }
  const CUTS = ['싹둑싹둑... 다 됐습니다! 그대로라고요? 종이 한 겹만 잘랐거든요.', '앞머리를 0.1밀리미터 잘랐습니다. 알아보는 사람이 진짜 친구예요.', '오늘의 머리 이름은 "어제랑 똑같은데 왠지 좋은 머리"입니다!', '다 됐습니다! 거울은 물결이 일어서 잘 안 보이니 제 말을 믿으세요.'];

  /* ---------- 구석의 두 이웃: 가위바위보 ---------- */
  const HANDS = [['scissors', '가위'], ['rock', '바위'], ['paper', '보']], BEATS = { scissors: 'paper', rock: 'scissors', paper: 'rock' }, NAME = Object.fromEntries(HANDS);
  async function duel(id) {
    const theirs = id === 'urchin' ? 'scissors' : 'paper', mine = await say(id, ['가위, 바위...'], HANDS); audio.pop(); await say(id, [`보! 나는 ${NAME[theirs]}, 너는 ${NAME[mine]}.`]);
    if (mine === theirs) { await say(id, [id === 'urchin' ? '비겼다! 너도 뾰족하구나?' : '비겼네... 처음으로 안 졌어. 오늘은 잔칫날이야.']); return; }
    if (BEATS[theirs] === mine) { audio.nibble(); await say(id, [id === 'urchin' ? '하하! 내가 1205번째로 이겼다!' : '내가... 이겼어? 진짜? 따끔아, 봤어? 나 이겼어!']); return; }
    met[id === 'urchin' ? 'ru' : 'rc'] = 1; touch(); audio.pick(); cheer(20); await say(id, [id === 'urchin' ? '졌다! 가시가 다 가위라서 나는 가위밖에 못 내는데, 그걸 눈치챘구나!' : '졌네... 손이 없어서 나는 늘 보야. 그래도 너는 친절하게 이겨서 좋다.']);
    if (met.rc && met.ru && !met.rg) { await say(id, ['우리 둘을 다 이긴 사람은 네가 처음이야!', '이건 우리 비밀 이웃이 된 기념이야. 물컹이네 집이랑 똑같이 생겼어.']); if (present('kettlehouse')) { met.rg = 1; touch(); tip(`${josa(ITEMS.kettlehouse.name, '을', '를')} 받았어요! 집이나 마을에 꾸밀 수 있어요`, 4800); } }
    else if (!met.rg) await say(id, [id === 'urchin' ? '물컹이도 한번 이겨 봐. 쟤는 뭘 내는지 뻔해.' : '따끔이도 이겨 봐... 나는 삼 년째 못 이겼어.']);
  }

  /* ---------- 고래 정류장과 배 속 ---------- */
  const horn = async () => (await say({ name: '고래 정류장', pitch: 330 }, [...(met.wh ? [] : ['"소라 나팔을 불면 고래 꿀꺽이가 와요. 늘 배가 고파서 보이는 대로 삼켜요. 씹지는 않아요!"', '그 밑에 작은 글씨로 "나가는 법: 간질이기"라고 적혀 있어요.']), `오늘 꿀꺽이가 삼킨 것: ${shipToday().name}. 나팔을 불어 볼까요?`], [['go', '뿌우~ 불어 볼래요!'], ['no', '다음에요']])) === 'go';
  const swallowed = () => env.scene_({ x: 0, z: 6.5, zoom: 1 }, () => say(WHALE, met.wh > 1 ? [any(['꿀꺽! ...어, 또 너야? 맛이 익숙하더라.', '꿀꺽! 오늘은 좀 바삭한데? 종이 맛이야.', '꿀꺽! 아이참, 씹을 걸 그랬나? 농담이야!'])] : ['꿀꺽! ...어? 방금 뭘 삼켰지?', '배 속이 꼬물꼬물해... 거기 누구 있어? 제발 간질이지만 말아 줘! 나 간지럼 진짜 많이 탄단 말이야!']));
  /* 더미를 다 뒤지면 그 배의 기념품을 처음 한 번 받아요. 가방이 꽉 차서 못 받았으면 다음에 다시 줘요 */
  function prize(ship) {
    const key = `wg:${ship.id}`; if (met[key]) { tip('오늘 삼킨 것은 다 뒤졌어요! 꿈틀거리는 곳을 간질여 볼까요?', 4200); return; }
    if (!present(ship.gift)) { tip('기념품을 찾았는데 가방이 꽉 찼어요! 자리를 비우고 다시 오면 받을 수 있어요', 4800); return; } met[key] = 1; touch(); tip(`${ship.name} 밑바닥에서 ${josa(ITEMS[ship.gift].name, '이', '가')} 나왔어요! 집이나 마을에 꾸밀 수 있어요`, 5200);
  }

  /* 누구에게 말을 걸었는지 */
  async function meet(id, s) {
    if (talk.open) return; s.hop(.6); if (id === 'king') { await king(s); return; }
    let then = null; await near(s, async () => {
      const key = `s:${id}`, first = !met[key]; if (first) { met[key] = 1; touch(); }
      if (id === 'shrimp' || id === 'shrimp2') {
        const a = await say(id, [id === 'shrimp' ? '멈춰라! 암호를 대라. 톡톡!' : '거기 서라! 암호는? 탁탁!'], [['salt', '소금!'], ['liver', '간!'], ['hi', '안녕하세요?']]);
        await say(id, [{ salt: '딩동... 아니, 통과! 사실 우리도 암호를 까먹었다.', liver: '헉, 어떻게 알았지? 통과! 용왕님이 목이 빠지게 기다리신다.', hi: '인사성이 바르구나! 통과! 암호보다 인사가 먼저지.' }[a], id === 'shrimp' ? '참고로 나는 톡톡, 쟤는 탁탁이다. 허리는 둘 다 원래 이렇다.' : '나는 탁탁이다. 톡톡이보다 0.3센티미터 크다. 허리를 펴면.']); return;
      }
      if (id === 'hermit') { const [line] = HOMES[seaDay() % 3]; const a = await say(id, [...(first ? HELLO.hermit : []), line], [['why', '왜 날마다 이사해?'], ['bye', '또 봐!']]); if (a === 'why') await say(id, [any(['이웃이 바뀌면 날마다 새 친구가 생기잖아!', '월세가 하루치라서. 비밀이야.', '나는 자라는데 집은 안 자라거든.'])]); return; }
      if (id === 'captain') {
        const a = await say(id, [...(first ? ['어이! 또 삼켜진 친구가 왔구먼!', '나는 멸치 선장 짭짤이. 삼 년 전에 꿀꺽 당하고 그대로 눌러앉았지. 월세가 없거든.'] : []), shipToday().hail], [['how', '어떻게 나가요?'], ['chat', '얘기하자'], ['bye', '또 봐요']]);
        if (a === 'how') await say(id, ['바닥에서 꿈틀거리는 혹을 간질여! 간지럼이 가득 차면 꿀꺽이가 재채기를 하지.', '숨이 금색까지 찼을 때 누르면 제일 높이 날아. 내 기록은 712 미터야. 모자만 날아갔지만.', '친구와 같이 간질이면 훨씬 빨리 차고, 얌전히 나가려면 앞쪽 입으로 걸어가면 돼.']); if (a === 'chat') await say(id, any(CHAT[id])); return;
      }
      if (id === 'cucumber' || id === 'urchin') {
        const a = await say(id, first ? id === 'cucumber' ? ['...어? 손님이네. 여기까지 오는 길을 어떻게 찾았어?', '나는 물컹이, 저쪽은 따끔이. 우리는 삼 년째 가위바위보를 하고 있어. 내가 1204번 다 졌어.'] : ['누구냐! 아, 손님이구나. 찌를 뻔했잖아.', '나는 따끔이! 가위바위보로는 바다에서 한 번도 져 본 적이 없지.'] : [id === 'cucumber' ? '왔어...? 나는 오늘도 지는 중이야.' : '또 왔구나! 오늘도 내가 이기고 있다!'], [['play', '가위바위보 하자!'], ['chat', '얘기하자'], ['bye', '또 올게']]);
        if (a === 'play') await duel(id); if (a === 'chat') await say(id, any(CHAT[id])); return;
      }
      const act = { octo: ['quiz', '수수께끼 풀래요'], seahorse: ['mail', '우체통 열기'], puffer: ['bread', `소라빵 주세요 (${BREAD}개)`], crab: ['cut', '머리 다듬어 주세요'], flounder: ['today', '오늘의 입맛은요?'] }[id];
      const a = await say(id, first ? HELLO[id] : [any({ octo: ['왔는가. 먹물 조심하게.', '에헴, 공부하러 왔는가?'], seahorse: ['또각! 오늘도 배달이 산더미예요.'], puffer: ['어서 와! 오늘 빵은 어제보다 더 빵빵해.'], crab: ['어서 오세요! 옆으로 들어오세요, 옆으로.'], angler: ['왔구나. 웃으니까 더 밝아졌지?'], flounder: ['어서 오시옵소서.'] }[id])], [...(act ? [act] : []), ['chat', '얘기하자'], ['bye', '다음에 봐요']]);
      if (a === 'chat') await say(id, any(CHAT[id])); if (a === 'quiz') await quiz(); if (a === 'bread') await buyBread(); if (a === 'mail') then = () => panels.show('mail', {}); if (a === 'today') await say(id, [met.svd === seaDay() ? '오늘은 벌써 드셨사옵니다. 내일 또 부탁드리옵니다.' : `오늘은 ${josa(ITEMS[crave()].name, '을', '를')} 찾으시옵니다. 간은 슴슴하게 부탁드리옵니다.`]);
      if (a === 'cut') { for (let i = 0; i < 3; i++) setTimeout(() => { audio.knock(); bits.burst([pos.x, 2.1, pos.z], 12, ['#FFFDF6', '#F9B7CF', '#CFF3F0'], { speed: 1.6, up: 1.6, gravity: .6, life: 1.6 }); }, i * 260); env.player().hop(.7, true); await say(id, [any(CUTS)]); }
    });
    if (then) then();
  }
  const table = () => env.scene_({ x: -4.6, z: 0 }, () => talk.say('수라상', [any(['미역국, 미역무침, 미역쌈, 미역 주스... 그리고 전부 짜요.', '김 한 장이 아주 곱게 놓여 있어요. 그것도 짜요.', '"오늘의 후식: 소금 사탕"이라고 적혀 있어요.'])]));
  /* 왼쪽 위 할 일 */
  const goal = (left) => (!met.sk ? '용궁에서 용왕님 만나기' : met.svd === seaDay() ? left ? `바닷속 조개 줍기 · ${left}개 남음` : met.wd === seaDay() ? '바다 나라 둘러보기' : '고래 정류장에서 나팔 불기' : `용왕님께 요리 드리기 · 오늘은 ${ITEMS[crave()].name}`);
  return { invite, back, meet, table, goal, horn, swallowed, prize };
}
