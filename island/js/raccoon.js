/* 마을 장난꾸러기 너구리 밤톨이: 가끔 밤에 나타나 주민의 물건을 숨겨요. 발자국을 따라가면 만나고, 두 번 달아난 다음에 잡을 수 있어요.
   나오는 밤은 날짜로 정해져요 (새로고침해도 같아요). 잡은 밤은 met['rc:n'], 잡은 횟수는 met['rc:c']. 내 컴퓨터에서는 ?meet=raccoon 으로 미리 볼 수 있어요 */
import { Sticker } from '../../js/actors.js';
import { blob, poly, line, fillInk, face, stickerOf } from '../../js/villagers.js';
import { save, touch } from './save.js';
import { clockNow, skyNow, roll } from './weather.js';
import { PLACE, DOORS } from './land.js';
import { josa } from './panels.js';
import { createTracks, pickStops } from './tracks.js';
import { sneak } from './sneak.js';

/* odds: 며칠 밤에 한 번쯤 · pay: 잡으면 · gifts: 처음 세 번에 하나씩 */
export const RACCOON = { name: '밤톨이', odds: .42, pay: 120, gifts: ['raccoondoll', 'raccoonsack', 'raccoonmask'] };
const KST = 9 * 3600e3, FORCE = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('meet') === 'raccoon', nightNo = () => Math.floor((clockNow() + KST - 432e5) / 864e5);
const LOOT = [['cat', '치즈', '낮잠 방석', PLACE.cat, '냐옹... 내 방석! 이제 다시 잘 수 있겠다. 고마워.'], ['bunny', '토밍', '당근 바구니', PLACE.bunny, '깡충! 내 당근 바구니다! 하나도 안 먹었네? 고마워!'], ['penguin', '뒤뚱', '낚시 양동이', PLACE.penguin, '펭! 내 양동이! 안에 있던 미꾸라지도 그대로야. 고마워!'], ['bear', '곰실', '꿀단지', DOORS.shop, '내 꿀단지! 조금 가벼워진 것 같은데... 아무튼 고마워!'], ['squirrel', '다람', '도장', DOORS.office, '콩콩! 제 도장이에요! 내일 출근 못 할 뻔했어요. 고맙습니다!']];
export const caught = () => save.met['rc:c'] || 0;

/* 눈가면을 쓴 회갈색 몸, 줄무늬 꼬리, 초록 보따리 */
function art() {
  const fur = '#A39791', dark = '#4E4643', cream = '#FFF6E6', green = '#7FB56B', tail = new Path2D('M262 396 Q348 420 366 344 Q378 280 340 246 Q318 234 306 256 Q332 292 312 330 Q296 356 256 352Z'), sack = blob(86, 268, 62, 58, 3, 0, .03);
  const t = stickerOf({ parts: [{ path: tail, fill: fur }, { path: blob(162, 440, 30, 17, 2), fill: dark }, { path: blob(238, 440, 30, 17, 3), fill: dark }, { path: sack, fill: green }, { path: poly([[92, 222], [70, 184], [98, 196], [122, 178], [112, 224]]), fill: '#9DCB88' }, { path: blob(200, 356, 84, 86, 4, 0, .016), fill: fur }, { path: blob(122, 172, 29, 31, 2), fill: fur }, { path: blob(278, 172, 29, 31, 3), fill: fur }, { path: blob(200, 234, 114, 88, 5, 0, .012), fill: fur }], top: [], marks(g) {
    g.save(); g.clip(tail); g.fillStyle = dark; [[346, 262, 46, 18, .5], [350, 312, 44, 15, 0], [330, 362, 44, 15, -.6]].forEach(([x, y, a, b, r]) => g.fill(blob(x, y, a, b, 2, r))); g.restore(); g.fillStyle = '#F0B7BE'; g.fill(blob(122, 176, 14, 15, 2)); g.fill(blob(278, 176, 14, 15, 3));
    g.fillStyle = cream; g.fill(blob(200, 372, 52, 56, 2)); g.fill(blob(200, 270, 58, 42, 3)); [[132, 198], [268, 198]].forEach(([x, y], i) => g.fill(blob(x, y, 26, 12, 2, i ? .35 : -.35))); g.fillStyle = dark; g.fill(blob(144, 236, 42, 30, 3, -.35)); g.fill(blob(256, 236, 42, 30, 4, .35));
    g.fillStyle = cream; [[150, 232], [250, 232]].forEach(([x, y]) => g.fill(blob(x, y, 17, 18, 3))); face(g, 200, 234, 50, 'w'); g.fillStyle = '#2E241E'; g.fill(blob(200, 252, 12, 8, 1)); [[62, 250], [100, 246], [78, 284], [110, 284]].forEach(([x, y]) => { g.fillStyle = cream; g.fill(blob(x, y, 7, 7, 2)); });
    fillInk(g, blob(132, 322, 19, 25, 2, .5), fur, 6); line(g, [[120, 300], [104, 286]], 6); fillInk(g, blob(270, 350, 18, 26, 4, -.3), fur, 6); line(g, [[192, 164], [192, 186]], 6, dark); line(g, [[208, 164], [208, 186]], 6, dark);
  } }); t.info = { name: RACCOON.name, height: 1.5, pitch: 760 }; return t;
}

/* env: { scene, cast, bits, audio, tip, talk, scene_, note, pos, land, fits, route, groundY, player(), free(), outside(), give(아이디, 자리, 말), coins, coast() } */
export function createRaccoon(env) {
  const { scene, cast, bits, audio, tip, talk, pos } = env; let s = null, G = null, rest = 3, clock = 0; const tracks = createTracks(scene, { kind: 'paw', color: '#4E3A30', groundY: env.groundY });
  const due = () => { const n = nightNo(); return skyNow().night && n > (save.met['rc:n'] || 0) && (FORCE || roll(n * 53 + 17) < RACCOON.odds) ? n : 0; };
  function begin() {
    const n = due(); if (!n) return; const list = LOOT.slice(), first = Math.floor(roll(n * 19 + 3) * list.length);
    for (let i = 0; i < list.length; i++) { const L = list[(first + i) % list.length], from = { x: L[3].x + .8, z: L[3].z + 1.2 }, stops = pickStops({ land: env.land, fits: env.fits, route: env.route, roll, seed: n * 3 + i, from, n: 3 }); if (stops.length < 3) continue; G = { n, L, stops, i: 0, phase: 'track', runs: 0, miss: 0, t: 0, told: false, at: 0 }; break; }
    if (!G) { rest = 30; return; } if (!s) { s = new Sticker('raccoon', art()); cast.push(s); scene.add(s.root); } s.root.visible = false; tracks.lay(G.stops[0].way, true);
  }
  function end() { G = null; rest = 6; tracks.clear(); if (s) s.root.visible = false; }
  const here = () => G.stops[G.stops.length - 1], set = (x, z) => s.root.position.set(x, env.groundY(x, z), z);
  function flee(words) {
    const at = { x: s.root.position.x, z: s.root.position.z }, away = pickStops({ land: env.land, fits: (x, z) => env.fits(x, z) && Math.hypot(x - pos.x, z - pos.z) > 5, route: env.route, roll: Math.random, seed: 1, from: at, n: 1, min: 6, max: 12 })[0]; if (!away) { G.phase = 'tired'; return; }
    G.phase = 'run'; G.path = away.way.slice(1); G.stops.push(away); G.runs++; tracks.lay(away.way); audio.pop(); s.hop(.9); tip(words, 3200);
  }
  const spot = { get x() { return s ? s.root.position.x : 999; }, get z() { return s ? s.root.position.z : 999; }, h: 1.6, r: 2, prior: .35, label: '덥석! 너구리 잡기', on: () => !!G && G.phase === 'tired' && s.root.visible, run: grab };
  async function grab() {
    if (!G || G.phase !== 'tired') return; const g = G; g.phase = 'grab'; env.hold(true); let r = 'quit'; const easy = g.miss * .1;
    try { r = await sneak({ audio, title: '너구리 잡기', pic: 'raccoonface', button: '덥석!', quit: '놓아주기', rounds: [{ say: '보따리를 살짝 잡고', zone: .28 + easy, sec: 1.1 }, { say: '지금이에요, 덥석!', zone: .22 + easy, sec: .9 }] }); } finally { env.hold(false); } if (G !== g) return;
    if (r === 'quit') { g.phase = 'tired'; return; } if (r !== 'ok') { g.miss++; flee('아차! 쏙 빠져나갔어요. 많이 지쳤으니 한 번만 더!'); return; }
    g.phase = 'caught'; const first = !caught(), [id, who, thing, , thanks] = g.L, gift = RACCOON.gifts[caught()]; save.met['rc:n'] = g.n; save.met['rc:c'] = caught() + 1; if (save.met[id]) save.met[`fp:${id}`] = Math.min(999, (save.met[`fp:${id}`] || 0) + 2); touch();
    audio.fanfare(); env.player().hop(.9, true); bits.burst([spot.x, 1.6, spot.z], 40, ['#FFD23F', '#7FB56B', '#FFFDF6'], { speed: 2.8, up: 2.4, life: 1.5 }); const me = { name: RACCOON.name, pitch: 760 };
    await env.scene_({ x: (spot.x + pos.x) / 2, z: (spot.z + pos.z) / 2 }, async () => {
      await talk.say(me, first ? ['으앗! 잡혔다!', '난 밤톨이야. 훔, 훔친 거 아니야! 반짝이고 폭신해서 잠깐 빌린 거야...', `자, ${who}의 ${thing}. 돌려줄게.`, ...(gift ? ['대신 내 보물도 하나 줄 테니까... 너무 혼내지 마!'] : [])] : [['또 너야? 발이 왜 이렇게 빨라!', '아이참, 이번에는 완벽했는데!', '냄새를 안 남기려고 발도 씻었단 말이야.'][g.n % 3], `알았어, 알았어. ${who}의 ${thing}, 여기 있어.`, ...(gift ? ['이건... 내 보물인데, 너니까 줄게.'] : [])]);
      await talk.say('수첩', [`${who}에게 ${josa(thing, '을', '를')} 돌려줬어요.`, `"${thanks}"`]);
    });
    env.coins(RACCOON.pay); if (gift) await env.give(gift, { x: pos.x, z: pos.z }, '너구리 밤톨이가 아끼던 보물을 나눠 줬어요!'); else tip(`${josa(thing, '을', '를')} 되찾아 줬어요! 솔방울 ${RACCOON.pay}개를 받았어요`, 4600);
    if (G === g) { g.phase = 'leave'; g.t = 0; const way = env.route(spot.x, spot.z, spot.x + (spot.x > pos.x ? 7 : -7), spot.z - 4); g.path = way.slice(0, 8); }
  }
  function update(dt, time, on) {
    clock = time; if (!G) { rest -= dt; if (rest <= 0 && on) { rest = 5; begin(); } return; } if (!on) return;
    if (!['grab', 'caught', 'leave'].includes(G.phase) && !due()) { const shown = G.told; end(); if (shown) tip('날이 밝아서 너구리가 숲으로 돌아갔어요. 숨긴 물건은 제자리에 몰래 돌려놨대요', 5200); return; }
    tracks.update(dt); G.t += dt; const P = s.root.position, near = Math.hypot(here().x - pos.x, here().z - pos.z);
    if (!G.told && G.t > 7 && env.free()) { G.told = true; audio.melody('E4:.5 F4:.5 E4:.5 C4:1', .2, 'triangle', .2); tip(`밤사이 ${G.L[1]}의 ${josa(G.L[2], '이', '가')} 사라졌대요! ${G.L[1]} 근처에 수상한 발자국이 있어요`, 6500); }
    if (G.phase === 'track') {
      const at = G.stops[G.i], last = G.i === G.stops.length - 1; if (last && !s.root.visible) { s.root.visible = true; set(at.x, at.z); } if (last) { s.lookX = pos.x < at.x ? -.5 : .5; s.update(dt, 0, 0, time); if (near < 4.2 && env.free()) flee('너구리다! 보따리를 메고 달아나요. 쫓아가요!'); return; }
      if (env.free() && Math.hypot(at.x - pos.x, at.z - pos.z) < 2.4) { G.told = true; G.i++; tracks.lay(G.stops[G.i].way); audio.pick(); tip(G.i === 1 ? '조그만 발바닥 모양이에요. 저쪽으로 이어져요!' : '부스럭... 저 앞에 누가 있어요!', 3200); } return;
    }
    if (G.phase === 'run' || G.phase === 'leave') {
      const to = G.path && G.path[0]; if (!to) { if (G.phase === 'leave') { bits.burst([P.x, .8, P.z], 14, ['#8FCB6B', '#5DB56B'], { speed: 1.8, up: 1.6, life: .9 }); end(); return; } G.phase = G.runs >= 2 ? 'tired' : 'wait'; if (G.phase === 'tired') tip('너구리가 헉헉 숨을 골라요. 지금이에요!', 3400); return; }
      const dx = to.x - P.x, dz = to.z - P.z, d = Math.hypot(dx, dz), k = Math.min(d, 7.6 * dt); if (d < .08) G.path.shift(); else set(P.x + dx / d * k, P.z + dz / d * k); s.update(dt, 6, dx > 0 ? 1 : -1, time); return;
    }
    s.lookX = pos.x < P.x ? -.5 : .5; s.update(dt, 0, 0, time); if (G.phase === 'tired') s.body.scale.y *= 1 + Math.sin(time * 9) * .035; if (G.phase === 'wait' && near < 3.4 && env.free()) flee('또 달아나요! 이번에는 지친 것 같아요');
  }
  return { update, spot, get G() { return G; }, get s() { return s; }, hurry() { rest = 0; } };
}
