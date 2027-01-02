/* 말하기 창의 감정표현: 머리 위에 종이 표정 스티커가 뜨고, 몸짓과 색종이가 따라와요.
   원래 캐릭터 그림은 그대로 두고 기울기·폴짝·흔들기만 해요 */
import { PAPER } from '../../js/config.js';

const wave = (t, n) => Math.sin(t * n), ease = (t, a = .25) => Math.min(1, t / a);
/* move(body, t): 이미 자리 잡은 몸에 더하는 움직임 · hop: [몇 초 뒤, 높이, 한 바퀴] · bits: [색, 개수, 속도, 위로] · say: 대화에 남는 말 */
export const FEELINGS = {
  joy: { name: '신나요', say: '신난다!', hop: [[0, .8], [620, .8, true]], bits: [[PAPER.yellow, PAPER.green, PAPER.blue, PAPER.pink], 34, 3.4, 3], tune: 'C5:1 E5:1 G5:2' },
  love: { name: '사랑해요', say: '사랑해요!', move: (b, t) => { b.rotation.z += wave(t, 5) * .1; }, bits: [[PAPER.pink, PAPER.red, '#FFD0DE'], 30, 1.7, 3], tune: 'E5:1 G5:1 C6:2' },
  laugh: { name: '깔깔', say: '깔깔깔!', hop: [[0, .3], [560, .3], [1120, .3]], move: (b, t) => { b.rotation.z += wave(t, 26) * .05; }, tune: 'G5:.5 E5:.5 G5:.5 E5:.5 G5:1' },
  cry: { name: '엉엉', say: '엉엉엉...', move: (b, t) => { b.rotation.z += wave(t, 15) * .04; b.scale.y *= 1 - .1 * ease(t); }, bits: [['#8ACBF1', '#B9E1FA', '#FFFFFF'], 26, 1.9, 2], tune: 'E5:1 D5:1 C5:2' },
  angry: { name: '화났어요', say: '흥! 화났어요!', move: (b, t) => { b.position.x += wave(t, 42) * .05; b.scale.multiplyScalar(1 + .07 * ease(t)); }, bits: [[PAPER.red, '#FF9E6B'], 18, 2.6, 2], tune: 'C4:.5 C4:.5 F#4:1' },
  wow: { name: '깜짝', say: '깜짝이야!', hop: [[0, 1.25]], bits: [['#FFFDF6', PAPER.yellow], 18, 3.2, 1], tune: 'C5:.5 C6:2' },
  shy: { name: '부끄부끄', say: '부끄러워요...', move: (b, t) => { b.rotation.y += wave(t, 4) * .5; b.rotation.z += wave(t, 4) * .07; }, bits: [['#FFC9D2', '#FF9DB2'], 12, 1.2, 1.6], tune: 'E5:1 F5:1 E5:1' },
  sleepy: { name: '졸려요', say: '졸려요... 쿨쿨', move: (b, t) => { b.rotation.z += .16 * ease(t, .8) + wave(t, 1.8) * .05; b.scale.y *= 1 - .05 * ease(t, .8); }, tune: 'G4:2 E4:2' },
  think: { name: '음...', say: '음... 글쎄요?', move: (b, t) => { b.rotation.z -= .13 * ease(t) + wave(t, 2.4) * .03; }, tune: 'D5:1 G5:1' },
  hungry: { name: '배고파요', say: '배고파요... 꼬르륵', move: (b, t) => { b.scale.y *= 1 - .06 * ease(t) + wave(t, 11) * .03; }, tune: 'C4:1 B3:1 C4:1' },
  cheer: { name: '힘내요', say: '힘내요! 아자!', hop: [[0, .5], [580, 1, true]], bits: [[PAPER.red, PAPER.yellow, '#FFFDF6'], 26, 3, 3], tune: 'G4:1 C5:1 E5:1 G5:2' },
  sorry: { name: '미안해요', say: '미안해요...', move: (b, t) => { const q = Math.sin(Math.min(1, t / 1.9) * Math.PI); b.rotation.x += .5 * q; b.scale.y *= 1 - .08 * q; }, tune: 'E5:1 C5:2' }
};
export const LAST = 2.6;      /* 몸짓이 이어지는 시간(초) */

/* 표정 그림 (icons.js의 붓을 빌려 써요). 물건 이름과 겹치지 않게 'feel-'을 붙여요 */
export function feelArt({ P, ink, dot, oval, INK }) {
  const face = (c, cheek = '#FF9E8A') => (g) => { ink(g, oval(50, 52, 37, 35), c); if (cheek) { g.fillStyle = cheek; g.globalAlpha = .7; g.fill(oval(26, 61, 7, 4.5)); g.fill(oval(74, 61, 7, 4.5)); g.globalAlpha = 1; } };
  const eyes = (g, y = 47) => [36, 64].forEach((x) => { dot(g, x, y, 5, INK); dot(g, x - 1.6, y - 1.8, 1.7, '#fff'); });
  const line = (g, d, w = 4.5, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(P(d)); };
  const arcs = (g) => line(g, 'M29 49 Q36 39 43 49 M57 49 Q64 39 71 49');
  const heart = (g, x, y, s, c = '#F0697F') => ink(g, `M${x} ${y + s} C${x - s * 1.7} ${y - s * .1} ${x - s * .9} ${y - s * 1.2} ${x} ${y - s * .35} C${x + s * .9} ${y - s * 1.2} ${x + s * 1.7} ${y - s * .1} ${x} ${y + s}Z`, c, 3);
  const tear = (g, x, y, s = 1) => ink(g, `M${x} ${y} q${8 * s} ${11 * s} 0 ${16 * s} q${-8 * s} ${-5 * s} 0 ${-16 * s}Z`, '#8ACBF1', 2.6);
  const grin = (g, c = '#C2392E') => { ink(g, 'M33 60 Q50 64 67 60 Q65 80 50 80 Q35 80 33 60Z', c, 3.5); g.fillStyle = '#FFB0A8'; g.fill(oval(50, 75, 8, 3.5)); };
  const Y = '#FFD65C', art = {
    joy(g) { face(Y)(g); arcs(g); grin(g); [[14, 18], [86, 18]].forEach(([x, y]) => line(g, `M${x} ${y - 7} V${y + 7} M${x - 7} ${y} H${x + 7}`, 4, '#F2A93B')); },
    love(g) { face('#FFC6CF', '#F58FB0')(g); heart(g, 35, 46, 10, '#E8405C'); heart(g, 65, 46, 10, '#E8405C'); line(g, 'M36 64 Q50 78 64 64'); heart(g, 86, 18, 8); },
    laugh(g) { face(Y)(g); line(g, 'M28 41 L42 48 L28 54 M72 41 L58 48 L72 54'); grin(g); tear(g, 17, 44, .8); tear(g, 83, 44, .8); },
    cry(g) { face('#BFE0F5', '#8ACBF1')(g); line(g, 'M28 46 Q36 53 43 46 M57 46 Q64 53 72 46'); ink(g, 'M31 50 Q28 66 31 84 L40 86 Q37 66 39 50Z', '#6DB6EA', 2.6); ink(g, 'M69 50 Q72 66 69 84 L60 86 Q63 66 61 50Z', '#6DB6EA', 2.6); ink(g, 'M42 72 Q50 60 58 72 Q50 76 42 72Z', '#C2392E', 3); },
    angry(g) { face('#FF9A7A', '#E8483C')(g); eyes(g, 50); line(g, 'M25 35 L43 43 M75 35 L57 43', 5.5); line(g, 'M38 71 Q50 61 62 71'); line(g, 'M78 10 Q80 18 88 18 M92 10 Q91 16 97 20 M79 25 Q86 24 88 31', 4, '#D93A2E'); },
    wow(g) { face(Y)(g); [35, 65].forEach((x) => { ink(g, oval(x, 44, 9, 10), '#FFFDF6', 3.5); dot(g, x, 44, 3.6, INK); }); ink(g, oval(50, 70, 7.5, 9.5), '#C2392E', 3.5); line(g, 'M50 2 V10 M30 4 L34 12 M70 4 L66 12', 4, '#F2A93B'); },
    shy(g) { face('#FFC9B8', null)(g); line(g, 'M29 47 Q36 52 43 47 M57 47 Q64 52 71 47'); line(g, 'M44 67 Q50 72 56 67'); line(g, 'M20 64 L24 57 M27 65 L31 58 M69 65 L73 58 M76 65 L80 58', 3.2, '#E8546A'); },
    sleepy(g) { face('#CFC6F2', '#B79CF2')(g); line(g, 'M28 49 Q36 55 44 49 M56 49 Q64 55 72 49'); ink(g, oval(50, 69, 5.5, 6.5), '#8E6FC7', 3); line(g, 'M72 20 H84 L72 32 H84 M88 4 H97 L88 13 H97', 4); },
    think(g) { face(Y)(g); eyes(g, 44); line(g, 'M28 34 Q36 30 42 35 M58 31 Q66 26 74 32', 4); line(g, 'M40 68 Q52 62 62 69'); [[78, 20, 4], [87, 11, 6]].forEach(([x, y, r]) => ink(g, oval(x, y, r, r), '#FFFDF6', 3)); },
    hungry(g) { face(Y)(g); eyes(g, 44); ink(g, 'M34 62 Q50 56 66 62 Q62 76 50 76 Q38 76 34 62Z', '#C2392E', 3.5); tear(g, 63, 68, 1.05); ink(g, oval(50, 64, 8, 2.5), '#FFFDF6', 0); },
    cheer(g) { face('#FFB48A', '#F0697F')(g); line(g, 'M27 42 L42 46 M73 42 L58 46', 5); eyes(g, 52); line(g, 'M37 67 Q50 78 63 67'); ink(g, 'M15 33 Q50 14 85 33 L84 24 Q50 5 16 24Z', '#E8483C', 3.5); dot(g, 50, 20, 4, '#FFFDF6'); ink(g, 'M84 27 L98 18 L95 29 L99 39Z', '#E8483C', 3); },
    sorry(g) { face('#D7E6C8', '#A9C78C')(g); line(g, 'M28 40 L41 36 M72 40 L59 36', 4); eyes(g, 50); line(g, 'M41 72 Q50 65 59 72'); tear(g, 82, 22, 1.1); }
  };
  return Object.fromEntries(Object.entries(art).map(([k, f]) => [`feel-${k}`, f]));
}
