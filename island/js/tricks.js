/* 장난치기: 자는 친구와 섬에 있는 친구에게 하는 꿀밤·낙서·이불·슬쩍하기, 받은 장난 읽기, 발자국 쫓기, 현상 수배 벽보와 사과 편지.
   규칙은 pranks.js, 자는 모습은 nap.js, 얼굴에 붙는 자국은 marks.js */
import * as THREE from 'three';
import { Sticker } from '../../js/actors.js';
import { Kit, rect, circle } from '../../js/paper.js';
import { CAST } from '../../js/config.js';
import { ITEMS, TEXT } from './data.js';
import { save, touch } from './save.js';
import { live, me, houses, myHouse } from './net.js';
import { share, bookOf, penName, loadShare } from './share.js';
import { sendLetter, paragraph } from './mail.js';
import { petArt, petPicture } from './petart.js';
import { icon } from './icons.js';
import { el, btn, head, josa, ago, won } from './panels.js';
import { RULE, CRIME, calm, setCalm, incoming, outgoing, prank, left, looks, swiped, useSwipe, guardOf, bounty, settle, wake, trail, lost, recover, crimes, wanted, posters, victims, sorry, cropName } from './pranks.js';
import { createMarks, facePicture, DOODLES } from './marks.js';
import { createNaps } from './nap.js';
import { createTracks, pickStops } from './tracks.js';
import { sneak } from './sneak.js';

const DREAM = {
  seola: ['음냐... 케이크는 한 조각만 더...', '쿨쿨... 눈사람아, 모자는 두고 가...', '으음... 오늘은 31살 아니고 13살...'],
  puppy: ['쿨... 솥에서 맛있는 냄새가 나...', '음냐... 그 뼈다귀는 화석이라 못 먹어...', '드르렁... 멍...'],
  bird: ['쿨쿨... 편지가... 편지가 너무 많아...', '음냐... 안경은 안대 밑에 있어...', '푸우... 답장은 내일 쓸게...']
};
const num = (s) => [...s].reduce((t, c) => (t * 33 + c.charCodeAt(0)) >>> 0, 7), pick = (list) => list[Math.floor(Math.random() * list.length)], SHARE_WAIT = '친구들 소식을 아직 불러오는 중이에요. 잠시 뒤에 다시 해 주세요';

export function createTricks(env) {
  const { scene, cast, art, panels, audio, bits, tip, talk, scene_, coins, pos, land, fits, route, roll, groundY, project, player, room, walkTo, ask, peers } = env;
  let clock = 0, ready = false, hitAt = -9, washAt = 0, fresh = []; const marks = new WeakMap(), timed = new Map();
  const marksOf = (s) => { if (!marks.has(s)) marks.set(s, createMarks(s)); return marks.get(s); }, mine = () => marksOf(player());
  const online = (who) => [...peers().values()].some((p) => p.who === who);
  const naps = createNaps({ scene, cast, art, fits, groundY, online, project, room, rain: env.rain, talkTo: napTalk });
  /* 혹은 잠깐 있다가 가라앉아요 */
  function lump(s, n = 1, sec = 30) { const m = marksOf(s); m.set({ bumps: Math.min(3, (m.state.bumps || 0) + n) }); m.whack(6); timed.set(s, { m, till: clock + sec }); }
  const thump = (x, z, big) => { audio.bonk(); bits.burst([x, 2.3, z], big ? 26 : 14, ['#FFD23F', '#FFF3BF', '#FFFDF6'], { speed: 2.8, up: 2.2, life: .9 }); };
  const reward = (who) => { const n = bounty(who); if (n) { coins(n); setTimeout(() => { audio.coin(); tip(`수배 중인 ${josa(penName(who), '을', '를')} 혼내 줬어요! 현상금 솔방울 ${n}개를 받았어요`, 4600); }, 1100); } };
  const peace = () => { if (calm(save.who)) { audio.nibble(); tip('내가 "장난 안 받기"를 켜 두어서 장난도 칠 수 없어요. 친구들 창에서 바꿀 수 있어요', 5000); return true; } return false; };

  /* ---------- 섬에 있는 친구에게 ---------- */
  const can = (p) => share.ready && p.who !== save.who;
  async function meet(p) {
    if (peace()) return; if (calm(p.who)) { audio.nibble(); tip(`${josa(p.name, '은', '는')} "장난 안 받기"를 켜 두었어요`); return; } let go = null;
    await scene_({ x: (pos.x + p.x) / 2, z: (pos.z + p.z) / 2 }, async () => { go = await talk.say(p.name, [`${p.name}에게 무슨 장난을 칠까요?`], [['bonk', '꿀밤 콩!'], ...(swiped() ? [] : [['swipe', '솔방울 슬쩍하기']]), ['bye', '참기']]); });
    if (go === 'bye' || !go) return; if (!peers().has(p.id)) { tip(`${josa(p.name, '이', '가')} 방금 섬을 떠났어요`); return; } if (go === 'bonk') bonk(p); else swipe({ who: p.who, name: p.name, sticker: p.sticker, x: () => p.sticker.root.position.x, z: () => p.sticker.root.position.z });
  }
  function bonk(p, back) {
    if (clock - hitAt < 4) { audio.nibble(); tip('손이 아직 얼얼해요. 조금 있다가 해요'); return; } hitAt = clock; player().hop(back ? 1.1 : .9, !!back); live.send('bonk', { w: p.id, r: back ? 1 : 0 });
    setTimeout(() => { const at = p.sticker.root.position; thump(at.x, at.z, back); lump(p.sticker, back ? 2 : 1); if (!p.sticker.pose) p.sticker.hop(.35); tip(back ? '왕꿀밤으로 되갚았어요!' : `${p.name}에게 꿀밤을 콩!`, 2400); reward(p.who); }, 280);
  }
  /* 꿀밤 소식: 맞은 사람이 나면 10초 안에 되갚을 수 있어요 */
  function hear(p, m) {
    if (m.t !== 'bonk') return false; if (clock - (p.bonked || -9) < 1.5) return true; p.bonked = clock; const back = m.r === 1;
    if (m.w === me.tab) {
      if (calm(save.who)) return true; setTimeout(() => { thump(pos.x, pos.z, back); lump(player(), back ? 2 : 1); if (!player().pose) player().hop(.35); }, 280); if (back) { tip(`${josa(p.name, '이', '가')} 왕꿀밤으로 되갚았어요!`, 3600); return true; }
      setTimeout(() => ask(`아야! ${josa(p.name, '이', '가')} 꿀밤을 때렸어요`, [['back', '되갚기!'], ['no', '봐주기', 'plain']], 10000, p).then((v) => { if (v !== 'back') { if (v === 'no') tip('너그러운 마음! 이번만 봐줄게요', 2600); return; } const here = room() ? room().id : ''; if (!peers().has(p.id) || p.room !== here || Math.hypot(p.x - pos.x, p.z - pos.z) > 11) { audio.nibble(); tip('벌써 멀리 도망갔어요! 쫓아가서 직접 때려 주세요', 3600); return; } hitAt = -9; bonk(p, true); }), 420);
      return true;
    }
    const q = peers().get(m.w); if (q && q.room === (room() ? room().id : '')) setTimeout(() => { const at = q.sticker.root.position; thump(at.x, at.z, back); lump(q.sticker, back ? 2 : 1); }, 280); return true;
  }

  /* ---------- 자는 친구에게 ---------- */
  async function napTalk(n) {
    const who = n.who, name = penName(who), quiet = calm(who) || calm(save.who), q = looks(who); let go = null;
    if (!share.ready || share.off) { audio.nibble(); loadShare(); tip(SHARE_WAIT); return; }
    await scene_({ x: (n.x + pos.x) / 2, z: n.z + .4 }, async () => {
      go = await talk.say(name, [pick(DREAM[who]), ...(quiet ? [calm(who) ? '(머리맡에 "장난 금지" 쪽지가 있어요)' : '(나도 "장난 안 받기" 중이에요)'] : [])], [...(quiet ? [] : [...(left(who, 'bonk') ? [['bonk', '꿀밤 콩!']] : []), ...(left(who, 'draw') ? [['draw', '얼굴에 낙서하기']] : [])]), ...(q.tuck ? [] : [['tuck', '이불 덮어 주기']]), ...(quiet || swiped() ? [] : [['swipe', '솔방울 슬쩍하기']]), ['bye', '그냥 자게 두기']]);
    });
    if (go === 'bonk') { player().hop(.8); setTimeout(() => { thump(n.x, n.z); n.poke = 1; prank(who, 'bonk'); naps.redress(); n.marks.whack(5); tip(pick([`콩! ${josa(name, '이', '가')} 꿈속에서 "아야"래요`, `콩! 혹이 볼록 났어요. ${josa(name, '이', '가')} 일어나면 알게 될 거예요`, '콩! ...그래도 안 일어나요']), 4200); reward(who); }, 260); }
    if (go === 'tuck') { prank(who, 'tuck'); naps.redress(); audio.paper(); player().hop(.5); bits.burst([n.x, 1.2, n.z], 16, ['#F58FB0', '#F9C6DE', '#FFFDF6'], { speed: 1.4, up: 1.6, gravity: .6, life: 1.6 }); tip(`이불을 덮어 줬어요. ${josa(name, '이', '가')} 일어나면 몸이 가뿐할 거예요`, 4600); }
    if (go === 'draw') panels.show('doodle', n);
    if (go === 'swipe') swipe({ who, name, sticker: n.s, nap: n, x: () => n.x, z: () => n.z });
  }
  panels.add('doodle', (n) => {
    if (!n || !n.who) return; const name = penName(n.who);
    panels.fill(...head('얼굴에 낙서하기', `${josa(name, '이', '가')} 다시 들어올 때까지 남아 있어요. 오늘 ${left(n.who, 'draw')}번 더 그릴 수 있어요.`), el('div', 'doodles', Object.entries(DOODLES).map(([id, t]) => { const b = el('button', 'doodle', facePicture(n.who, CAST[n.who].src, id, 118), el('span', '', t)); b.type = 'button'; b.addEventListener('click', () => { if (!left(n.who, 'draw') || online(n.who)) { panels.close(); return; } prank(n.who, 'draw', { v: id }); naps.redress(); panels.close(); n.poke = .5; audio.rustle(); player().hop(.4); tip(`쓱쓱... ${josa(t, '을', '를')} 그렸어요! 아직 아무도 몰라요`, 3800); }); return b; })));
  });

  /* ---------- 솔방울 슬쩍하기 ---------- */
  let busy = false;
  async function swipe(t) {
    if (busy || swiped()) return; if (!share.ready || share.off) { audio.nibble(); tip(SHARE_WAIT); return; } busy = true; env.hold(true);
    const g = guardOf(t.who), sprung = !!g && Math.random() < g.odds;
    try {
      const r = await sneak({ audio, title: '솔방울 슬쩍하기', pic: 'coin', button: '살금!', before: (i) => !(sprung && i === 2), onHit: (i) => { if (!i) useSwipe(); if (t.nap && i < 2) t.nap.poke = .15; },
        rounds: [{ say: `${t.name} 옆으로 살금살금`, zone: .27, sec: 1.15 }, { say: '주머니 단추를 톡', zone: .22, sec: .95 }, { say: '솔방울을 쏙!', zone: .18, sec: .8 }] });
      if (r === 'quit') { tip('역시 착하게 살기로 했어요', 2600); return; } useSwipe(); const x = t.x(), z = t.z();
      if (r === 'ok') { const n = RULE.swipe[0] + Math.floor(Math.random() * (RULE.swipe[1] - RULE.swipe[0] + 1)); prank(t.who, 'swipe', { n }); coins(n); audio.coin(); player().hop(.8, true); tip(`쉿! 솔방울 ${n}개를 슬쩍했어요. 그런데... 발자국이 남았네요?`, 5200); }
      else if (r === 'stop') { prank(t.who, 'guard'); chase(g, x, z); tip(`${josa(g.n, '이', '가')} 지키고 있었어요! 아무것도 못 가져왔어요`, 5000); }
      else { const n = Math.min(RULE.fine, save.coins); prank(t.who, 'caught', n ? { n } : {}); if (n) coins(-n); thump(x, z); if (t.nap) t.nap.poke = 1; else if (!t.sticker.pose) t.sticker.hop(.6); player().hop(.6); lump(player()); tip(n ? `딱 걸렸어요! 벌금으로 솔방울 ${n}개를 물어 줬어요` : '딱 걸렸어요! 주머니가 텅 비어서 벌금은 봐줬어요', 5000); }
    } finally { busy = false; env.hold(false); }
  }
  /* 도둑을 쫓는 반려동물: 잠깐 나타나서 짖고 들어가요 */
  let guard = null;
  function chase(g, x, z) {
    if (guard) return; const s = new Sticker(`pet-${g.k}`, petArt(g.k, g.l)), side = x < pos.x ? 1 : -1; cast.push(s); (room() ? room().scene : scene).add(s.root); guard = { s, t: 0, x, z: z + .5, tx: pos.x - side * .9, tz: pos.z + .1, k: g.k }; audio[g.k === 'dog' ? 'bark' : 'meow'](); setTimeout(() => { audio[g.k === 'dog' ? 'bark' : 'meow'](); player().hop(1.1, true); lump(player()); }, 620);
  }
  function runGuard(dt) {
    if (!guard) return; const q = guard; q.t += dt; const a = Math.min(1, q.t / .6), out = Math.max(0, Math.min(1, (q.t - 3) / .7)), k = a * (1 - out), x = q.x + (q.tx - q.x) * k, z = q.z + (q.tz - q.z) * k; q.s.root.position.set(x, room() ? 0 : groundY(x, z), z); q.s.root.scale.x = q.tx > q.x ? -1 : 1; q.s.update(dt, a < 1 || out ? 4 : 0, 0, clock); if (a === 1 && !out && q.s.jump === 0) q.s.hop(.5);
    if (q.t > 3.7) { q.s.root.removeFromParent(); const i = cast.indexOf(q.s); if (i >= 0) cast.splice(i, 1); q.s.face.dispose(); q.s.kraft.dispose(); guard = null; }
  }

  /* ---------- 받은 장난 ---------- */
  const petName = () => (save.pet ? save.pet.name : '반려동물');
  function line(p) {
    const n = penName(p.by), i = josa(n, '이', '가'), back = bookOf(save.who).got[p.id];
    return { bonk: ['bump', `${i} 꿀밤을 콩 때리고 갔어요`], tuck: ['quiltpic', `${i} 이불을 덮어 주고 갔어요`], draw: ['penpic', `${i} 얼굴에 ${josa(DOODLES[p.v] || '낙서', '을', '를')} 그리고 갔어요`], swipe: ['coin', back ? `${i} 슬쩍한 솔방울 ${p.n}개를 되찾았어요` : `누군가 솔방울 ${p.n}개를 슬쩍했어요`], caught: ['coin', p.n ? `${i} 주머니를 노리다가 딱 걸렸어요. 벌금 ${p.n}개를 받았어요` : `${i} 주머니를 노리다가 딱 걸렸어요`], guard: ['collar', `${josa(petName(), '이', '가')} ${josa(n, '을', '를')} 쫓아냈어요!`], crop: [p.v && ITEMS[p.v] ? p.v : 'carrot', `${i} 밭에서 ${josa(cropName(p), '을', '를')} 서리해 갔어요`], boo: [ITEMS[p.v] ? p.v : 'jackbox', `${i} 장난 상자를 열고 깜짝 놀랐어요!`] }[p.k];
  }
  const mineLine = (p) => { const n = penName(p.to); return { bonk: ['bump', `${n}에게 꿀밤을 때렸어요`], tuck: ['quiltpic', `${n}에게 이불을 덮어 줬어요`], draw: ['penpic', `${n} 얼굴에 ${josa(DOODLES[p.v] || '낙서', '을', '를')} 그렸어요`], swipe: ['coin', p.b || bookOf(p.to).got[p.id] ? `${josa(n, '이', '가')} 솔방울 ${p.n}개를 되찾아 갔어요` : `${n}에게서 솔방울 ${p.n}개를 슬쩍했어요`], caught: ['coin', `${n}에게 딱 걸렸어요`], guard: ['collar', `${n}네 반려동물에게 쫓겨났어요`], crop: [p.v && ITEMS[p.v] ? p.v : 'carrot', `${n}네 밭에서 ${josa(cropName(p), '을', '를')} 서리했어요`], boo: null }[p.k]; };
  const rowOf = (p, [pic, text], extra) => el('div', 'good', icon(pic, 46), el('div', '', el('b', '', text), el('p', '', ago(p.at))), extra);
  function wash() { if (!player()) return; mine().set({ bumps: 0, draw: '' }); washAt = 0; env.look(); }
  function page(o) {
    const now = o && o.fresh ? o.fresh : null, T = trail();
    if (now) {
      const q = o.looks, f = facePicture(save.who, CAST[save.who].src, q.draw, 150);
      panels.fill(...head('자는 동안 있었던 일', `친구들이 ${now.length}번 다녀갔어요.`), el('div', 'woke', f, el('p', '', q.draw ? `거울을 보니... 얼굴에 ${josa(DOODLES[q.draw], '이', '가')}!` : q.bumps ? '어쩐지 머리가 욱신욱신해요.' : q.tuck ? '따뜻하게 잘 잤어요!' : '잘 잤어요?')), el('div', 'shop-list', now.slice(0, 12).map((p) => rowOf(p, line(p)))), q.tuck ? el('p', 'hint warn', `이불 덕분에 푹 잤어요! ${RULE.boost}분 동안 걸음이 빨라요.`) : null,
        el('div', 'foot', q.draw || q.bumps ? btn('이대로 다니기', 'plain', () => { audio.paper(); panels.close(); }) : null, btn(q.draw || q.bumps ? '세수하기' : '알겠어요', 'green', () => { if (q.draw || q.bumps) { wash(); audio.splash(); } panels.close(); if (T) hint(T); }))); return;
    }
    const list = incoming().filter((p) => save.met[`pk:${p.id}`]).slice(0, 14), my = outgoing().filter((p) => p.k !== 'boo').slice(0, 8), off = calm(save.who), lv = save.pet ? env.petLevel() : 0;
    panels.fill(...head('장난 수첩', off ? '지금은 장난을 안 받고 있어요.' : '친구가 섬에 없을 때도 장난을 칠 수 있어요.'),
      el('div', 'good go', icon(off ? 'quiltpic' : 'bump', 48), el('div', '', el('b', '', '장난 안 받기'), el('p', '', off ? '켜 두었어요. 꿀밤, 낙서, 슬쩍하기, 밭 서리를 받지 않고 나도 할 수 없어요.' : '켜면 꿀밤, 낙서, 슬쩍하기, 밭 서리를 받지 않아요. 대신 나도 할 수 없어요.')), btn(off ? '끄기' : '켜기', off ? 'green' : 'plain', () => { if (!share.ready) { audio.nibble(); page(); return; } setCalm(!off); audio.pop(); page(); })),
      el('div', 'good go', save.pet ? petPicture(save.pet.kind, save.pet.look, 54) : icon('collar', 48), el('div', '', el('b', '', save.pet ? `${josa(save.pet.name, '이', '가')} 집을 지켜요` : '집 지키는 반려동물'), el('p', '', save.pet ? `도둑을 쫓아낼 확률 ${Math.round((RULE.guard[lv] || 0) * 100)}%. 밥을 주고 쓰다듬어서 하트가 늘면 더 잘 지켜요.` : '반려동물을 데려오면 솔방울을 노리는 도둑을 쫓아내요.')), btn(save.pet ? '돌보기' : '데려오기', 'green', () => { audio.paper(); panels.show('pet'); })),
      T ? el('div', 'good go', icon('coin', 48), el('div', '', el('b', '', '도둑의 발자국이 있어요!'), el('p', '', '발자국을 끝까지 따라가면 솔방울을 되찾고 누구인지 알 수 있어요.')), btn('쫓기', 'green', () => { panels.close(); hint(T); })) : null,
      el('span', 'lbl top', '받은 장난'), list.length ? el('div', 'shop-list', list.map((p) => rowOf(p, line(p)))) : el('p', 'hint', '아직 받은 장난이 없어요.'), my.length ? el('span', 'lbl top', '내가 한 장난') : null, my.length ? el('div', 'shop-list', my.map((p) => rowOf(p, mineLine(p)))) : null, el('p', 'hint', `솔방울 슬쩍하기는 하루에 한 번, ${RULE.swipe[0]}~${RULE.swipe[1]}개까지예요. 은행에 저금한 솔방울은 안전해요.`));
  }
  panels.add('pranks', page);

  /* 공책이 새로 올 때마다, 화면이 비었을 때 불려요 (game.js의 shareNews) */
  function arrive() {
    if (!share.ready || share.off) return; const first = !ready, q = first ? looks(save.who) : null, { fresh: list, paid } = settle(coins);
    if (first) { ready = true; wake(); if (q.draw || q.bumps) { mine().set({ draw: q.draw, bumps: q.bumps }); washAt = clock + 600; env.look(); } if (q.tuck) { save.boost = Math.max(save.boost, Date.now() + RULE.boost * 60e3); touch(); } }
    if (paid.length) { const p = paid[0]; audio.nibble(); setTimeout(() => tip(`${josa(penName(p.to), '이', '가')} 발자국을 따라와서 솔방울 ${p.c}개를 되찾아 갔어요!`, 5200), list.length ? 5200 : 0); }
    hang(); if (!list.length) return; if (first) { audio.paper(); panels.show('pranks', { fresh: list, looks: q }); return; }
    const p = list[0]; audio[p.k === 'guard' || p.k === 'caught' ? 'pick' : 'nibble'](); tip(`${line(p)[1]}${p.k === 'swipe' ? '. 땅에 발자국이 남아 있어요!' : ''}`, 5400);
  }

  /* ---------- 발자국 쫓기: 집 앞에서 시작해서 세 번 이어지고, 끝에 주머니가 떨어져 있어요 ---------- */
  const tracks = createTracks(scene, { groundY }), pouch = (() => { const k = new Kit(); k.ball(.3, '#8C5E3C', { p: [0, .26, 0], s: [1.1, .9, .95], n: 14, m: 10, bucket: 'kraft' }).cyl(.1, .16, .14, '#8C5E3C', { p: [0, .54, 0], n: 12, bucket: 'kraft' }).ring(.12, .03, '#E9C15A', { p: [0, .5, 0], r: [Math.PI / 2, 0, 0], n: 14 }).cone(.17, .14, '#A9764A', { p: [0, .66, 0], r: [Math.PI, 0, 0], n: 10 }).sheet(circle(.11, 16), '#F2C14B', { t: .03, p: [0, .28, .28], wobble: 0 }); [[.34, .07, .16], [-.3, .07, .24], [.1, .07, .4]].forEach(([x, y, z]) => k.ball(.08, '#B07B4F', { p: [x, y, z], n: 8, m: 6, bucket: 'kraft' })); const g = k.build(); g.visible = false; g.traverse((o) => { o.frustumCulled = false; }); scene.add(g); return g; })();
  let hot = null, seek = 0;
  const startAt = () => { const h = myHouse(); return h ? { x: h.x + .2, z: h.z + 2.9 } : { x: 0, z: 7.4 }; };
  function hint(p) { lead(p); const s = hot && hot.stops.length ? startAt() : null; if (!s) { tip('발자국이 눈에 덮여서 안 보여요. 조금 있다가 다시 찾아봐요'); return; } tip('발자국은 우리 집 앞에서 시작돼요. 따라가 볼까요?', 4600); if (!room()) walkTo(s.x, s.z + .6); }
  function lead(p) { if (hot && hot.p.id === p.id) return; const stops = pickStops({ land, fits, route, roll, seed: num(p.id) % 99991, from: startAt(), n: 3 }); hot = { p, stops, i: 0 }; pouch.visible = false; if (stops.length) tracks.lay(stops[0].way, true); }
  function drop() { hot = null; tracks.clear(); pouch.visible = false; }
  function runTrail(dt) {
    if (room()) return; if (clock > seek) { seek = clock + 2; const T = ready ? trail() : null; if (!T) { if (hot) drop(); } else lead(T); } if (!hot || !hot.stops.length) return; tracks.update(dt); const at = hot.stops[hot.i], end = hot.i === hot.stops.length - 1; pouch.visible = end;
    if (end) { pouch.position.set(at.x, groundY(at.x, at.z), at.z); return; }
    if (Math.hypot(at.x - pos.x, at.z - pos.z) < 2.3 && env.free()) { hot.i++; tracks.lay(hot.stops[hot.i].way); audio.pick(); tip(hot.i === 1 ? '킁킁... 발자국이 저쪽으로 이어져요!' : '거의 다 왔어요! 발자국이 점점 급해져요', 3200); }
  }
  const pouchSpot = { get x() { return pouch.position.x; }, get z() { return pouch.position.z; }, h: 1.3, r: 1.7, prior: .25, label: '떨어진 주머니 주워 보기', on: () => pouch.visible && !!hot, async run() {
    const p = hot.p, n = lost(p), who = penName(p.by); recover(p); if (n) coins(n); drop(); audio.fanfare(); player().hop(.9, true); bits.burst([pos.x, 1.8, pos.z], 34, ['#FFD23F', '#B07B4F', '#FFFDF6'], { speed: 2.8, life: 1.4 });
    await scene_({ x: pos.x, z: pos.z }, () => talk.say('수첩', [`솔방울 ${n}개를 되찾았어요!`, `주머니 안에 쪽지가 있어요. "들켰네... 미안! 다음엔 더 살금살금 걸을게. ${who}"`, `범인은 ${josa(who, '이었어요', '였어요')}!`]));
  } };

  /* ---------- 현상 수배 벽보: 광장 게시판 옆에 걸려요 ---------- */
  const faces = {}; let hung = [], hungKey = '';
  function posterCanvas(who) {
    const c = document.createElement('canvas'); c.width = 300; c.height = 400; const g = c.getContext('2d'), t = (s, y, size, color = '#4A372B') => { g.font = `${size}px "Single Day", sans-serif`; g.fillStyle = color; g.textAlign = 'center'; g.fillText(s, 150, y); };
    const paint = (img) => { g.fillStyle = '#F3DFB2'; g.fillRect(0, 0, 300, 400); g.strokeStyle = 'rgba(150,105,55,.25)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); const x = (i * 73) % 300, y = (i * 127) % 400; g.moveTo(x, y); g.lineTo(x + 18, y - 5); g.stroke(); } g.strokeStyle = '#8A5A33'; g.lineWidth = 6; g.strokeRect(12, 12, 276, 376); t('현상 수배', 70, 58, '#B33429'); g.fillStyle = '#FFF8E6'; g.fillRect(52, 88, 196, 196); if (img) { const s = Math.min(176 / img.width, 176 / img.height); g.drawImage(img, 150 - img.width * s / 2, 186 - img.height * s / 2, img.width * s, img.height * s); } g.strokeRect(52, 88, 196, 196); t([...penName(who)].slice(0, 8).join(''), 324, 38); t(`꿀밤 현상금 ${RULE.bounty}개`, 366, 30, '#B33429'); };
    paint(); if (!faces[who]) { faces[who] = new Image(); faces[who].src = CAST[who].src; } const f = faces[who], done = () => { paint(f); if (c.onready) c.onready(); }; if (f.complete && f.naturalWidth) done(); else f.addEventListener('load', done, { once: true }); return c;
  }
  function hang() {
    const list = posters(), key = list.map((w) => w + penName(w)).join(); if (key === hungKey) return; hungKey = key; hung.forEach((g) => { scene.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }); hung = list.map((who, i) => {
      const k = new Kit(); k.cyl(.06, .075, 1.9, '#8A5A38', { p: [0, .95, -.05], n: 8, bucket: 'kraft' }).sheet(rect(1.02, 1.34), '#B98A55', { t: .06, p: [0, .78, 0], bucket: 'kraft' }); [-.4, .4].forEach((x) => k.ball(.04, '#D9603F', { p: [x, 2.02, .07], n: 8, m: 6 })); const g = k.build(), c = posterCanvas(who), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; c.onready = () => { t.needsUpdate = true; };
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.93, 1.24), new THREE.MeshLambertMaterial({ map: t })); m.position.set(0, 1.45, .055); g.add(m); g.traverse((o) => { o.frustumCulled = false; }); g.position.set(env.board.x + [2.05, -2.05, 3.15][i], 0, env.board.z + .1); g.rotation.z = [-.03, .03, .02][i]; scene.add(g); return g;
    });
  }
  const posterSpots = [0, 1, 2].map((i) => ({ get x() { return hung[i] ? hung[i].position.x : 999; }, get z() { return hung[i] ? hung[i].position.z + .7 : 999; }, h: 2.2, r: 1.3, label: '수배 벽보 보기', on: () => !!hung[i], run: () => panels.show('board', 'wanted') }));
  let draft = '미안해! 장난이 너무 지나쳤어.\n다음에는 내 밭에서 같이 거두자.', sending = false;
  async function apologize() {
    if (sending) return; const body = paragraph(draft); if (!body) { audio.nibble(); panels.redraw('board', 'wanted:한 글자라도 적어 주세요!'); return; } sending = true; panels.redraw('board', 'wanted');
    const to = victims(save.who); let ok = true; for (const w of to) if (await sendLetter(w, body, 1, null) !== 'ok') { ok = false; break; } sending = false; if (!ok) { audio.nibble(); panels.redraw('board', 'wanted:편지를 보내지 못했어요. 잠시 뒤에 다시 해 주세요.'); return; }
    sorry(); hang(); audio.fanfare(); if (player()) player().hop(.7); if (panels.is('board')) panels.redraw('board', `wanted:${to.map(penName).join(', ')}에게 사과 편지를 보냈어요. 벽보를 내렸어요!`); else tip('사과 편지를 보냈어요. 수배 벽보를 내렸어요!', 4200);
  }
  /* 게시판의 수배 칸 (panels.js의 board) */
  function wantedPage(said) {
    const list = posters(); hang();
    return [el('p', 'hint', said || (list.length ? '장난이 심한 친구예요. 꿀밤을 때리면 하루에 한 번 현상금을 줘요.' : '지금은 수배된 친구가 없어요. 평화로운 섬이에요!')), ...list.map((who) => {
      const bad = crimes(who), n = (k) => bad.filter((p) => p.k === k).length, what = [[n('swipe'), '솔방울 슬쩍'], [n('caught') + n('guard'), '슬쩍하다 들킴'], [n('crop'), '밭 서리']].filter((q) => q[0]).map(([c, t]) => `${t} ${c}번`).join(', '), me_ = who === save.who, pic = posterCanvas(who); pic.className = 'poster';
      const t = me_ ? el('textarea') : null; if (t) { t.maxLength = TEXT.letter; t.rows = 3; t.value = draft; t.disabled = sending; t.setAttribute('aria-label', '사과 편지'); t.addEventListener('input', () => { draft = t.value; }); } const b = me_ ? btn(sending ? '보내는 중...' : '사과 편지 보내기', 'green', apologize) : null; if (b) b.disabled = sending;
      return el('div', 'wanted', pic, el('div', '', el('b', '', me_ ? '앗, 나잖아요!' : penName(who)), el('p', '', `요즘 일주일 동안: ${what}`), me_ ? el('p', 'hint', `${victims(who).map(penName).join(', ')}에게 사과하면 벽보가 내려가요.`) : el('p', 'hint', `꿀밤 현상금 솔방울 ${RULE.bounty}개`), t, b));
    }), el('p', 'hint', `일주일 동안 슬쩍하기는 ${CRIME.swipe}점, 들키거나 밭을 서리하면 1점이에요. ${RULE.score}점이 모이면 벽보가 걸려요.`)];
  }

  /* ---------- 매 프레임 ---------- */
  function update(dt, time, playing) {
    clock = time; if (!player()) return; naps.update(dt, time, playing); runTrail(dt); runGuard(dt); if (washAt && clock > washAt) wash();
    marksOf(player()).update(dt, time); peers().forEach((p) => { const m = marks.get(p.sticker); if (m) m.update(dt, time); }); timed.forEach((q, s) => { if (clock > q.till) { timed.delete(s); q.m.set({ bumps: 0 }); } });
  }
  /* 낙서한 얼굴은 친구들에게도 보여요 */
  const wire = () => { const q = player() && marks.get(player()) ? mine().state : {}; return q.draw || undefined; };
  const wore = (p, v) => { const id = typeof v === 'string' && Object.hasOwn(DOODLES, v) ? v : ''; if (id || marks.get(p.sticker)) marksOf(p.sticker).set({ draw: id }); };
  return { update, meet, can, hear, wire, wore, arrive, wash, wantedPage, naps, wantedCount: () => posters().length, get spots() { return room() ? naps.spots : [...naps.spots, pouchSpot, ...posterSpots]; },
    /* 밭 서리를 적어요 · 주인이 장난을 안 받으면 서리도 못 해요 */
    crop(t, id) { const h = houses().find((q) => q.o === t.o), who = h ? h.v : t.v; if (who && who !== save.who && Object.hasOwn(CAST, who)) prank(who, 'crop', { v: id }); }, quiet(t) { const h = houses().find((q) => q.o === t.o), who = h ? h.v : t.v; return calm(save.who) ? 'me' : who && calm(who) ? 'you' : ''; },
    booed(m, by) { prank(by, 'boo', { v: m.g }); }, test: { swipe, chase, lead, get hot() { return hot; }, mine, marksOf, bonk } };
}
