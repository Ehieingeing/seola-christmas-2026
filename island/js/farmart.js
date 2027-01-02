/* 시골살이 묶음의 그림: 섞인 꽃, 계절 작물, 요리, 양털 물건, 목장 동물 (목록은 farmlife.js). 물건은 100×100 칸에 잉크 선으로 그려요 (icons.js가 불러요) */
import * as THREE from 'three';
import { canvas } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { MIXED, SEASON_CROPS, LONG_CROPS, ANIMALS } from './farmlife.js';
import { cropArt } from './cropart.js';

export function farmArt({ P, ink, dot, oval, shine, INK }) {
  const A = {}, MILK = '#FFFDF6';
  const line = (g, d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(P(d)); }, fill = (g, d, c) => { g.fillStyle = c; g.fill(typeof d === 'string' ? P(d) : d); };
  const inside = (g, d, fn) => { g.save(); g.clip(typeof d === 'string' ? P(d) : d); fn(); g.restore(); }, at = (g, x, y, a, s, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); f(); g.restore(); };
  const stem = (g, y) => { line(g, `M50 ${y} Q48 78 51 94`, INK, 8); line(g, `M50 ${y} Q48 78 51 94`, '#4FB866', 4); ink(g, 'M50 82 q-22 2 -24 -16 q20 -2 24 16Z', '#4FB866', 3); ink(g, 'M51 88 q20 0 24 -14 q-18 -3 -24 14Z', '#6FC97E', 3); };
  const star = (g, x, y, r, c) => { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); fill(g, p, c); };
  const petals = (g, n, x, y, r, len, w, c, lw = 3) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.57; ink(g, oval(x + Math.cos(a) * r, y + Math.sin(a) * r, len, w, a), Array.isArray(c) ? c[i % c.length] : c, lw); } };

  /* ---------- 섞인 꽃 ---------- */
  const TULIP = 'M26 18 Q36 30 40 26 Q46 10 50 10 Q54 10 60 26 Q64 30 74 18 Q82 58 50 58 Q18 58 26 18Z', RAIN = ['#F0697F', '#F7944A', '#FFD23F', '#6FC06A', '#4E8FE0', '#9B6FD6'];
  Object.entries(MIXED).forEach(([id, m]) => {
    A[id] = (g) => {
      stem(g, 48);
      if (m.shape === 'tulip') {
        fill(g, TULIP, m.c); inside(g, TULIP, () => {
          if (id === 'rainbowtulip') RAIN.forEach((c, i) => { g.fillStyle = c; g.fillRect(20 + i * 10, 0, 11, 64); });
          if (id === 'stripetulip') [30, 50, 70].forEach((x) => line(g, `M${x} 4 Q${x + (50 - x) * .2} 36 ${50 + (x - 50) * .6} 60`, MILK, 7));
          if (id === 'nighttulip') { fill(g, oval(50, 60, 26, 16), '#55559A'); [[36, 34, 3], [62, 30, 3.6], [50, 46, 3], [44, 20, 2], [66, 46, 2.4]].forEach(([x, y, r]) => star(g, x, y, r * 1.5, '#FFE27A')); }
          if (id === 'bluetulip') fill(g, oval(50, 62, 26, 18), '#A9D2F7'); if (id === 'purpletulip') fill(g, oval(50, 62, 26, 18), '#C9A6F0'); if (id === 'yellowtulip') fill(g, oval(50, 62, 26, 16), '#FFB95A');
        }); ink(g, TULIP, null); if (id !== 'rainbowtulip') line(g, 'M40 26 Q40 44 50 56 Q60 44 60 26', INK, 3); shine(g, 'M29 32 Q29 42 34 48');
      } else if (m.shape === 'daisy') { petals(g, 10, 50, 34, 19, 12, 7.5, m.c); if (id === 'stardaisy') for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; star(g, 50 + Math.cos(a) * 22, 34 + Math.sin(a) * 22, 4.4, '#FFE27A'); } ink(g, oval(50, 34, 11, 11), '#FFCF33', 3); [[46, 31], [54, 33], [49, 38]].forEach(([x, y]) => dot(g, x, y, 1.8, '#E3A52E')); }
      else { for (let i = 0; i < 8; i++) at(g, 50, 34, i / 8 * 6.283, 1, () => ink(g, 'M-4 -8 L-10 -24 Q-8 -31 -4 -28 L0 -32 L4 -28 Q8 -31 10 -24 L4 -8Z', id === 'sunsetcosmos' ? (i % 2 ? '#F7944A' : '#F0697F') : m.c, 2.8)); if (id === 'sunsetcosmos') for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; line(g, `M${50 + Math.sin(a) * 9} ${34 - Math.cos(a) * 9} L${50 + Math.sin(a) * 16} ${34 - Math.cos(a) * 16}`, '#FFD971', 3.4); } ink(g, oval(50, 34, 9, 9), '#FFCF33', 3); [[47, 32], [53, 33], [50, 37]].forEach(([x, y]) => dot(g, x, y, 1.6, '#B9792A')); }
    };
  });

  /* ---------- 계절 작물과 씨앗 봉투 ---------- */
  Object.assign(A, {
    /* 순무 장사의 순무 (turnip.js): 동글납작하고 어깨가 자줏빛이에요 */
    turnip(g) { ink(g, 'M42 36 Q20 30 16 8 Q38 8 46 32Z', '#4FAE55', 3.5); ink(g, 'M58 36 Q80 30 84 8 Q62 8 54 32Z', '#5DB56B', 3.5); ink(g, 'M46 36 Q36 16 50 2 Q64 16 54 36Z', '#7CCB6A', 3.5); const d = 'M14 56 Q14 34 50 33 Q86 34 86 56 Q84 78 60 86 Q53 89 51 98 Q48 89 40 86 Q16 78 14 56Z'; fill(g, d, MILK); inside(g, d, () => { fill(g, 'M8 26 H92 V54 Q78 66 64 57 Q50 68 36 57 Q22 66 8 54Z', '#CF86B8'); fill(g, 'M8 26 H92 V40 Q50 50 8 40Z', '#BE6BA6'); }); ink(g, d, null); line(g, 'M34 74 h9 M58 72 h9 M46 82 h8', '#C9BFA8', 3); shine(g, 'M22 52 Q23 44 32 41'); },
    /* 대파 */
    radish(g) {
      line(g, 'M44 90 q-5 4 -4 8 M50 91 v8 M56 90 q5 4 4 8', INK, 3); ink(g, 'M44 50 Q34 30 12 20 Q8 10 20 11 Q44 18 53 44Z', '#4FAE55', 3.5); ink(g, 'M56 50 Q66 30 88 22 Q94 12 82 11 Q58 18 47 44Z', '#3FA35E', 3.5); ink(g, 'M43 52 Q40 20 46 4 Q50 -1 54 4 Q60 20 57 52Z', '#6FC06A', 3.5);
      const d = 'M42 46 Q50 40 58 46 L59 84 Q62 92 50 93 Q38 92 41 84Z'; fill(g, d, MILK); inside(g, d, () => { fill(g, 'M30 38 H70 V56 Q50 64 30 56Z', '#B9DF8B'); }); ink(g, d, null); line(g, 'M50 62 V86', '#D8D2BE', 2.6); line(g, 'M49 12 V40', '#B5E3A4', 2.6);
    },
    spinach(g) { const l = (x, y, a, s, c) => at(g, x, y, a, s, () => { ink(g, 'M-4 0 Q-3 -18 -6 -26 Q-24 -32 -20 -52 Q-14 -68 0 -72 Q14 -68 20 -52 Q24 -32 6 -26 Q3 -18 4 0Z', c, 3.6); line(g, 'M0 -8 V-62 M0 -36 L-11 -46 M0 -36 L11 -46 M0 -50 L-8 -58 M0 -50 L8 -58', '#A9DB9A', 2.6); }); l(44, 88, -.62, .95, '#3FA35E'); l(56, 88, .62, .95, '#3FA35E'); l(50, 86, 0, 1.12, '#4FB866'); ink(g, 'M38 80 Q50 74 62 80 L58 97 Q50 100 42 97Z', '#F39BB8', 3.6); },
    potato(g) { ink(g, 'M30 30 Q52 12 74 28 Q92 46 76 66 Q56 80 36 66 Q16 52 30 30Z', '#D9B26A'); ink(g, 'M18 60 Q34 46 54 58 Q66 74 50 88 Q28 96 15 82 Q9 70 18 60Z', '#E6C583'); [[50, 34], [68, 46], [44, 50], [60, 58], [26, 72], [42, 78], [38, 66]].forEach(([x, y]) => line(g, `M${x - 3} ${y} q3 3 6 0`, '#8C6A34', 3)); shine(g, 'M34 40 Q40 30 50 27'); },
    pea(g) { ink(g, 'M76 18 Q84 8 92 10', null, 6); ink(g, 'M70 14 Q82 10 84 24 Q72 30 66 24Z', '#4FAE55', 3); const d = 'M76 20 Q92 50 62 76 Q36 96 10 86 Q8 58 32 38 Q54 20 76 20Z'; ink(g, d, '#7CCB6A'); ink(g, 'M72 28 Q78 48 56 68 Q36 84 17 80 Q20 60 38 46 Q56 30 72 28Z', '#4FAE55', 3); [[29, 71, 9], [42, 61, 10.5], [55, 49, 10], [65, 37, 8]].forEach(([x, y, r]) => { ink(g, oval(x, y, r, r), '#B5E37E', 3); dot(g, x - r * .3, y - r * .35, r * .22, '#fff'); }); },
    corn(g) { const d = 'M50 6 Q70 18 68 54 Q66 84 50 92 Q34 84 32 54 Q30 18 50 6Z'; fill(g, d, '#FFD23F'); inside(g, d, () => { for (let y = 12; y < 90; y += 11) for (let x = 30; x < 74; x += 10) ink(g, oval(x + (Math.round(y / 11) % 2) * 5, y, 5, 5.4), '#FFDE6B', 2); }); ink(g, d, null); ink(g, 'M50 96 Q18 88 16 44 Q34 54 44 92Z', '#7CCB6A'); ink(g, 'M50 96 Q82 88 84 44 Q66 54 56 92Z', '#5DB56B'); line(g, 'M44 8 Q36 -2 26 6 M50 6 Q50 -4 44 0 M56 8 Q64 -2 74 6', '#D9A95A', 3.4); },
    watermelon(g) { const d = 'M4 36 Q50 50 96 36 Q94 88 50 92 Q6 88 4 36Z'; fill(g, d, '#4FA84F'); inside(g, d, () => { ['M16 40 Q20 76 34 94', 'M84 40 Q80 76 66 94', 'M50 44 V94'].forEach((q) => line(g, q, '#2C6E3A', 6)); }); ink(g, d, null); ink(g, oval(50, 36, 46, 17), '#E4F2C9', 3.5); fill(g, oval(50, 36, 39, 13), '#F0596A'); [[30, 34], [44, 42], [56, 30], [68, 39], [42, 29], [56, 42], [74, 32]].forEach(([x, y]) => fill(g, oval(x, y, 2.2, 3.3, .3), INK)); shine(g, 'M18 58 Q22 70 30 78'); },
    sweetpotato(g) { ink(g, 'M8 66 Q20 34 52 26 Q82 18 94 30 Q88 54 62 68 Q32 84 8 66Z', '#B9476B'); line(g, 'M28 56 q6 4 12 2 M52 40 q7 4 13 1 M44 62 q5 2 9 0 M70 32 q5 3 9 1', '#8C2F50', 3); shine(g, 'M22 54 Q34 40 48 35'); ink(g, 'M30 74 Q44 62 62 68 Q82 74 84 86 Q62 96 42 90 Q30 84 30 74Z', '#C95A7E'); ink(g, oval(33, 79, 9, 11, .2), '#FFD971', 3); line(g, 'M58 78 q5 3 9 1', '#8C2F50', 3); },
    peanut(g) { const p = (x, y, a, s) => at(g, x, y, a, s, () => { ink(g, 'M0 -38 Q20 -38 20 -19 Q20 -7 13 -1 Q23 6 23 20 Q22 40 0 40 Q-22 40 -23 20 Q-23 6 -13 -1 Q-20 -7 -20 -19 Q-20 -38 0 -38Z', '#E0BC84'); line(g, 'M-8 -28 V-10 M6 -30 V-12 M-12 10 V28 M0 8 V32 M12 10 V28', '#B98A4E', 3); }); p(36, 46, -.45, .98); p(68, 60, .5, .86); }
  });
  Object.assign(A, cropArt({ ink, dot, oval, shine, INK, line, fill, inside, at }));
  /* 봉투 띠: 계절 작물은 계절 색, 하루에 몇 개만 파는 귀한 씨앗은 금색 */
  const grows = { ...SEASON_CROPS, ...LONG_CROPS }; Object.keys(grows).forEach((c) => { const own = { winter: '#8FC7F2', spring: '#F9A9BE', summer: '#6FC06A', autumn: '#F2A33C' }[grows[c].season], tint = grows[c].day ? '#F2C14B' : own || '#7CCB6A'; A[`s-${c}`] = (g) => { ink(g, 'M18 12 L26 18 L34 12 L42 18 L50 12 L58 18 L66 12 L74 18 L82 12 V94 H18Z', '#FFF3D0'); ink(g, 'M18 76 H82 V94 H18Z', tint); if (own && grows[c].day) ink(g, 'M18 86 H82 V94 H18Z', own); at(g, 26, 26, 0, .48, () => A[c](g)); }; });

  /* ---------- 요리 ---------- */
  const bowl = (g, c, soup) => { ink(g, 'M6 48 H94 Q92 84 68 92 H32 Q8 84 6 48Z', c); ink(g, oval(50, 48, 44, 16), MILK); ink(g, oval(50, 48, 37, 12), soup, 3); }, plate = (g) => { ink(g, oval(50, 72, 46, 19), MILK); ink(g, oval(50, 69, 35, 12), '#EFE8DA', 2.4); }, steam = (g) => ['M34 24 q-6 -8 0 -15', 'M52 20 q-6 -8 0 -15', 'M70 24 q-6 -8 0 -15'].forEach((d) => line(g, d, 'rgba(120,110,120,.55)', 4));
  const cube = (g, x, y, s, a, b) => { ink(g, `M${x} ${y} L${x + s} ${y - s * .4} L${x + s * 2} ${y} L${x + s * 2} ${y + s} L${x + s} ${y + s * 1.45} L${x} ${y + s}Z`, a, 2.8); line(g, `M${x} ${y} L${x + s} ${y + s * .42} L${x + s * 2} ${y} M${x + s} ${y + s * .42} V${y + s * 1.45}`, INK, 2.2); fill(g, `M${x + 2} ${y} L${x + s} ${y - s * .32} L${x + s * 2 - 2} ${y} L${x + s} ${y + s * .34}Z`, b); };
  Object.assign(A, {
    kkakdugi(g) { bowl(g, '#7FA9C9', '#D9482F'); ['M18 50 Q34 24 64 30', 'M24 54 Q48 34 82 46', 'M34 56 Q52 44 74 54'].forEach((d, i) => { line(g, d, INK, 13); line(g, d, ['#F7E3C0', '#E9785A', '#F0C79A'][i], 8); }); ['M54 30 Q68 28 78 36', 'M62 41 Q74 42 82 46', 'M60 49 Q68 50 74 54'].forEach((d) => line(g, d, '#4FAE55', 8)); ['M26 40 q5 -6 11 -8', 'M40 44 q8 -4 15 -4', 'M44 52 q6 -3 11 -3'].forEach((d) => line(g, d, '#D9482F', 3.6)); [[30, 46], [52, 42], [70, 50]].forEach(([x, y]) => dot(g, x, y, 2, '#B32E20')); },
    spinachnamul(g) { plate(g); ink(g, 'M20 66 Q14 42 34 38 Q40 22 56 30 Q78 28 80 50 Q88 64 72 70 Q46 78 20 66Z', '#3FA35E'); ['M28 60 Q36 46 50 52', 'M42 40 Q56 40 60 54', 'M58 64 Q68 52 76 54', 'M34 68 Q46 60 58 66'].forEach((d) => line(g, d, '#2C7F45', 4)); ['M30 50 q8 -6 16 -2', 'M56 42 q8 -2 12 6'].forEach((d) => line(g, d, '#8FD08F', 3.4)); [[38, 52], [52, 46], [64, 60], [46, 64], [60, 38], [30, 60]].forEach(([x, y]) => fill(g, oval(x, y, 2.8, 1.8, .6), '#FFF1C9')); },
    gamjajeon(g) { plate(g); ink(g, 'M14 58 Q18 42 50 40 Q84 42 87 58 Q84 74 50 76 Q16 74 14 58Z', '#E3A94E'); ink(g, oval(50, 57, 29, 12), '#F7DE9C', 2.2); [[36, 54], [60, 60], [50, 52], [44, 62], [66, 53]].forEach(([x, y]) => fill(g, oval(x, y, 4, 2), 'rgba(217,150,60,.6)')); ink(g, 'M42 50 L50 46 L58 50 L50 55Z', '#6FC06A', 2.4); ink(g, oval(62, 50, 4, 2.4), '#E8483C', 2); steam(g); },
    cornbutter(g) { ink(g, 'M6 58 Q50 46 94 58 Q90 86 50 88 Q10 86 6 58Z', '#4A4448'); ink(g, 'M92 62 L99 58 L99 68 L90 72Z', '#4A4448', 3); ink(g, oval(50, 58, 40, 15), '#FFE08A', 3); for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 5 + i * 1.75; ink(g, oval(50 + Math.cos(a) * r, 57 + Math.sin(a) * r * .34, 4.6, 3.6), i % 4 ? '#FFD23F' : '#FFF6D8', 1.8); } line(g, 'M22 66 Q24 78 20 84 M44 72 Q46 84 42 92 M70 70 Q72 80 69 86', '#FFF0B8', 6); [[36, 52], [58, 62], [66, 52]].forEach(([x, y]) => dot(g, x, y, 2.2, '#4FAE55')); steam(g); },
    gungoguma(g) { ink(g, 'M10 92 L18 56 H82 L90 92Z', '#D3A56C'); line(g, 'M20 68 H80 M17 80 H84', '#B98A55', 3); at(g, 36, 48, -.35, 1, () => { ink(g, oval(0, 0, 17, 34), '#9B3A5C'); ink(g, 'M-15 -14 Q0 -30 15 -14 Q10 -4 15 4 Q0 14 -15 4 Q-10 -4 -15 -14Z', '#FFD047', 3); line(g, 'M-6 -10 q6 4 12 0 M-5 0 q5 3 10 0', '#F2A93B', 2.6); }); at(g, 64, 50, .3, .92, () => { ink(g, oval(0, 0, 17, 34), '#A8446A'); line(g, 'M-8 -12 q5 4 10 1 M-4 6 q5 3 10 0', '#7E2B4A', 3); }); steam(g); },
    peasoup(g) { bowl(g, '#F2E2C2', '#A5D86E'); line(g, 'M28 48 Q40 40 52 48 T74 48', MILK, 5); [[38, 54], [62, 53], [50, 43]].forEach(([x, y]) => ink(g, oval(x, y, 4.6, 4), '#6FB84A', 2)); ink(g, 'M64 40 L72 37 L75 42 L67 45Z', '#E3A94E', 2.2); steam(g); },
    subakhwachae(g) { const d = 'M4 44 Q50 58 96 44 Q94 90 50 94 Q6 90 4 44Z'; fill(g, d, '#4FA84F'); inside(g, d, () => ['M18 48 Q22 80 36 96', 'M82 48 Q78 80 64 96', 'M50 52 V96'].forEach((q) => line(g, q, '#2C6E3A', 6))); ink(g, d, null); ink(g, oval(50, 44, 46, 15), '#F9C6D2', 3.5); [[26, 42, '#F0596A'], [42, 36, '#F0596A'], [58, 42, '#F0596A'], [74, 38, '#F0596A'], [36, 48, '#FFE27A'], [66, 50, '#FFE27A'], [50, 50, '#F0596A']].forEach(([x, y, c]) => ink(g, oval(x, y, 8, 7), c, 2.6)); [[30, 36], [70, 46]].forEach(([x, y]) => ink(g, oval(x, y, 5, 5), '#D93A4C', 2.4)); ink(g, 'M78 30 L92 4 L97 7 L84 34Z', '#C3CBD6', 3); shine(g, 'M16 62 Q20 76 28 82'); },
    peanutcandy(g) { plate(g); [[18, 62, '#E3A94E'], [44, 68, '#D9963C'], [31, 46, '#E9B65E'], [56, 46, '#E3A94E']].forEach(([x, y, c]) => { ink(g, `M${x} ${y} L${x + 8} ${y - 10} H${x + 32} L${x + 26} ${y} V${y + 12} H${x}Z`, c, 3); line(g, `M${x} ${y} H${x + 26} L${x + 32} ${y - 10}`, INK, 2); [[7, -5], [18, -6], [7, 6], [18, 6]].forEach(([a, b]) => ink(g, oval(x + a, y + b, 3.6, 2.8), '#FFE9B8', 1.6)); }); },
    omelet(g) { plate(g); ink(g, 'M12 62 Q14 38 48 34 Q84 34 90 58 Q84 74 50 74 Q18 74 12 62Z', '#FFD23F'); shine(g, 'M24 52 Q34 43 48 42'); line(g, 'M34 46 Q42 56 50 47 T66 48 T80 54', '#E8483C', 6); ink(g, 'M76 70 q12 -4 16 6 q-12 6 -16 -6Z', '#4FAE55', 2.6); ink(g, oval(20, 72, 6, 5.4), '#E8483C', 2.6); },
    custard(g) { plate(g); ink(g, 'M26 36 Q50 26 74 36 L82 66 Q50 82 18 66Z', '#FFE08A'); ink(g, 'M26 36 Q50 26 74 36 L76 44 Q70 52 64 45 Q58 58 50 46 Q44 56 38 46 Q30 52 24 44Z', '#A8602E', 3.4); ink(g, oval(50, 24, 7, 7), '#D93A4C', 3); line(g, 'M52 18 Q56 10 64 8', INK, 3); [[40, 58], [60, 58]].forEach(([x, y]) => dot(g, x, y, 2.8, INK)); line(g, 'M46 63 q4 4 8 0', INK, 2.6); shine(g, 'M26 56 Q27 50 29 46'); }
  });

  /* ---------- 목장과 양털 ---------- */
  const puff = (g, list, c = MILK, w = 3.4) => { list.forEach(([x, y, r]) => { g.fillStyle = INK; g.fill(oval(x, y, r + w / 1.6, r + w / 1.6)); }); list.forEach(([x, y, r]) => { g.fillStyle = c; g.fill(oval(x, y, r, r)); }); };
  Object.assign(A, {
    wool(g) { puff(g, [[28, 42, 16], [46, 30, 17], [68, 38, 17], [78, 58, 15], [64, 74, 16], [40, 76, 16], [22, 62, 15], [50, 54, 24]], '#FFF8EC'); ['M34 44 q8 -8 14 0 q-2 8 -8 5', 'M58 42 q8 -7 13 1 q-2 7 -8 4', 'M44 66 q8 -7 13 1 q-2 7 -8 4', 'M26 64 q6 -5 9 1'].forEach((d) => line(g, d, '#D9C6AA', 3)); },
    goldegg(g) { ink(g, 'M50 8 Q80 34 80 62 Q78 92 50 94 Q22 92 20 62 Q20 34 50 8Z', '#FFCF3F'); fill(g, 'M74 46 Q82 86 50 90 Q32 90 26 78 Q66 84 74 46Z', '#F2A93B'); shine(g, 'M32 56 Q34 36 46 24'); star(g, 84, 20, 10, '#FFE27A'); star(g, 14, 30, 7, '#FFE27A'); star(g, 90, 78, 6, '#FFE27A'); },
    woolhat(g) { ink(g, 'M16 68 Q16 24 50 22 Q84 24 84 68Z', '#5E9FDB'); inside(g, 'M16 68 Q16 24 50 22 Q84 24 84 68Z', () => { ['M12 46 L24 38 L36 46 L48 38 L60 46 L72 38 L88 46'].forEach((d) => line(g, d, MILK, 5)); [[24, 56], [42, 56], [60, 56], [78, 56]].forEach(([x, y]) => dot(g, x, y, 3, '#FFD971')); }); ink(g, 'M16 68 Q16 24 50 22 Q84 24 84 68Z', null); ink(g, 'M10 64 Q50 56 90 64 L88 84 Q50 78 12 84Z', '#FFF8EC'); ['M24 66 V80', 'M38 64 V78', 'M52 63 V78', 'M66 64 V78', 'M79 66 V80'].forEach((d) => line(g, d, '#D9C6AA', 3)); puff(g, [[42, 14, 8], [58, 14, 8], [50, 7, 8], [50, 18, 8]], '#FFF8EC', 3); },
    earmuffs(g) { line(g, 'M16 56 Q16 12 50 12 Q84 12 84 56', INK, 13); line(g, 'M16 56 Q16 12 50 12 Q84 12 84 56', '#F39BB8', 7); [18, 82].forEach((x) => puff(g, [[x - 7, 54, 9], [x + 7, 54, 9], [x - 7, 70, 9], [x + 7, 70, 9], [x, 48, 8], [x, 77, 8], [x, 62, 12]], '#FFF8EC', 3)); },
    mixcrown(g) { line(g, 'M8 64 Q50 34 92 64', INK, 13); line(g, 'M8 64 Q50 34 92 64', '#5DB56B', 7); [[13, 62, '#FFD23F'], [30, 51, '#9B6FD6'], [50, 45, 'star'], [70, 51, 'rain'], [87, 62, '#F79CC0']].forEach(([x, y, c]) => { petals(g, c === 'star' ? 8 : 6, x, y, c === 'star' ? 10 : 8, 7, 5.5, c === 'star' ? '#2F3B78' : c === 'rain' ? RAIN : c, 2.6); ink(g, oval(x, y, 5, 5), '#FFCF33', 2); }); star(g, 50, 30, 6, '#FFE27A'); },
    cowbell(g) { line(g, 'M34 22 Q34 6 50 6 Q66 6 66 22', INK, 11); line(g, 'M34 22 Q34 6 50 6 Q66 6 66 22', '#A8602E', 5); ink(g, oval(50, 86, 9, 9), '#D9963C'); ink(g, 'M32 22 H68 L82 80 Q50 90 18 80Z', '#F2C14B'); line(g, 'M21 70 Q50 79 79 70', '#C98F2E', 4); shine(g, 'M38 32 L31 62'); ink(g, oval(56, 50, 9, 8), MILK, 2.4); fill(g, oval(59, 48, 4, 3.4), '#4A4448'); }
  });
  A.hay = (g) => { ink(g, 'M14 44 L30 30 H90 L78 44Z', '#F2D583'); ink(g, 'M78 44 L90 30 V70 L78 86Z', '#D4A648'); ink(g, 'M14 44 H78 V86 H14Z', '#E9C56A'); ['M20 52 l14 3', 'M40 50 l16 2', 'M24 64 l18 -2', 'M50 62 l20 3', 'M20 76 l16 2', 'M44 76 l18 -3', 'M66 78 l8 1', 'M36 36 l16 1', 'M62 35 l14 1'].forEach((d) => line(g, d, '#B98A35', 3)); ['M30 44 V86', 'M62 44 V86'].forEach((d) => line(g, d, '#E8685C', 5)); ['M30 44 L46 30', 'M62 44 L76 30'].forEach((d) => line(g, d, '#E8685C', 5)); };
  /* 마을 사업 목록에 나오는 햇살 목장 */
  A.ranch = (g) => { ink(g, 'M74 40 H94 V92 H74Z', '#D8DCE6'); ink(g, 'M72 42 Q72 24 84 24 Q96 24 96 42Z', '#E8685C'); line(g, 'M75 56 H93 M75 70 H93', '#A9B0C2', 3); ink(g, 'M10 50 L18 30 L40 14 L62 30 L70 50 V92 H10Z', '#D9534A'); ink(g, 'M4 52 L14 28 L40 8 L66 28 L76 52 L68 54 L60 34 L40 19 L20 34 L12 54Z', '#FFFDF6', 3.5); ink(g, 'M26 92 V58 H54 V92Z', '#B33429', 3.5); line(g, 'M28 60 L52 90 M52 60 L28 90', '#FFFDF6', 4); ink(g, oval(40, 42, 8, 8), '#FFE9A8', 3); };
  return A;
}

/* ---------- 목장 동물: 반려동물 그림과 같은 방법으로 그린 종이 스티커. 왼쪽을 보고 있어요. full 은 털이나 우유가 가득 찬 모습 ---------- */
const W = 448, H = 404, INK = '#2E241E', CHEEK = 'rgba(247,150,175,.75)', MILK = '#FFFDF6', P = (d) => new Path2D(d);
function blob(cx, cy, rx, ry, seed = 1, rot = 0, wob = .025) {
  const p = new Path2D(), n = 44; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = 1 + Math.sin(a * 3 + seed) * wob + Math.sin(a * 5 + seed * 2.3) * wob * .6, x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k, X = cx + x * Math.cos(rot) - y * Math.sin(rot), Y = cy + x * Math.sin(rot) + y * Math.cos(rot); if (i) p.lineTo(X, Y); else p.moveTo(X, Y); } p.closePath(); return p;
}
const cloud = (cx, cy, rx, ry, n, r) => { const p = new Path2D(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; p.moveTo(x + r, y); p.arc(x, y, r, 0, 7); } p.addPath(blob(cx, cy, rx, ry)); return p; };
/* 조각: { d 모양, c 색, ink 테두리, in 안쪽 무늬 }. 몽실한 모양은 테두리를 먼저 굵게 그리고 그 위를 칠해요 */
const SHAPE = {
  hen(look, full) {
    const [base, dark, neck] = [[MILK, '#E6DCC8', MILK], ['#C98A56', '#A56A3C', '#B5733F'], [MILK, '#8A8490', MILK]][look], body = P('M110 208 Q128 300 224 316 Q330 322 356 236 Q392 196 402 128 Q372 118 344 152 Q312 186 262 184 Q222 184 214 150 Q214 84 158 76 Q104 82 104 146 Q104 180 110 208Z');
    return [
      { d: P('M198 306 V352 L176 364 M198 352 L214 366 M198 352 L190 368 M254 308 V352 L232 364 M254 352 L272 366 M254 352 L246 368'), line: '#F2A33C' }, { d: P('M352 168 Q404 88 428 112 Q430 146 396 172 Q436 152 436 184 Q420 214 366 216Z'), c: dark },
      { d: P('M122 86 Q110 52 134 54 Q138 30 158 46 Q172 24 184 50 Q208 48 198 88Z'), c: '#E8483C' }, { d: P('M106 130 L70 146 L108 162Z'), c: '#F2A33C' }, { d: body, c: base, in(g) { g.fillStyle = dark; if (look === 2) [[250, 214, 15], [300, 196, 13], [212, 262, 14], [270, 276, 16], [326, 226, 14], [170, 224, 12], [356, 162, 12], [236, 302, 11]].forEach(([x, y, r]) => g.fill(blob(x, y, r, r * .8, x))); if (look === 1) { g.fillStyle = '#E3B285'; g.fill(blob(190, 300, 80, 40, 2)); } } }, { d: P('M122 168 Q106 178 112 204 Q126 212 134 196 Q140 178 136 168Z'), c: '#E8483C' },
      { d: P('M222 214 Q280 190 342 212 Q336 262 284 274 Q236 268 222 214Z'), c: look === 2 ? MILK : look ? '#B5733F' : '#F6EEDD', in(g) { if (look === 2) { g.fillStyle = dark; [[262, 226, 11], [302, 232, 12], [278, 254, 10]].forEach(([x, y, r]) => g.fill(blob(x, y, r, r * .8, x))); } } }, { d: P('M250 244 Q276 250 300 240 M262 262 Q280 264 296 256'), line: INK, w: 5 }
    ].concat(full ? [{ d: blob(330, 342, 24, 20, 2), c: '#FFF1D8' }, { d: blob(364, 350, 22, 18, 3), c: '#FFE6BE' }] : []).concat([{ face: [140, 130, 30, 26] }]);
  },
  sheep(look, full) {
    const wool = [MILK, '#6A6470', '#F9CFDC'][look], curl = ['#DCCFBB', '#4B4650', '#EFA9BE'][look], skin = ['#F4D9BE', '#4A454E', '#FBE9DE'][look], r = full ? 36 : 17;
    return [
      ...[[186, 322], [232, 332], [296, 330], [336, 320]].map(([x, y], i) => ({ d: blob(x, y, 15, 36, i + 2), c: skin })), { d: cloud(262, 232, full ? 94 : 92, full ? 56 : 54, full ? 13 : 20, r), c: wool, puff: 1, in(g) { g.strokeStyle = curl; g.lineWidth = 6; (full ? [[214, 206], [272, 190], [326, 220], [244, 256], [306, 268], [200, 262], [356, 250]] : [[240, 220], [296, 212], [270, 258], [330, 246]]).forEach(([x, y]) => g.stroke(P(`M${x - 14} ${y} q4 -18 20 -12 q12 10 -2 18 q-10 2 -8 -7`))); } }, { d: cloud(366, 220, 12, 12, 6, full ? 15 : 10), c: wool, puff: 1 },
      { d: blob(66, 150, 30, 15, 2, -.35), c: skin }, { d: blob(214, 146, 30, 15, 4, .35), c: skin }, { d: blob(140, 176, 66, 74, 2), c: skin }, { d: cloud(140, 108, 44, 18, 9, full ? 24 : 18), c: wool, puff: 1 }, { face: [140, 176, 34, look === 1 ? 'light' : 0], nose: 1 }
    ];
  },
  cow(look, full) {
    const base = [MILK, '#C98A56', '#FFF0CF'][look], mark = ['#4A4448', '#9A6238', '#E9B872'][look], body = blob(270, 228, 124, 82, 3), head = blob(140, 158, 80, 82, 2);
    return [
      { d: P('M388 196 Q424 214 414 284'), line: base, w: 12 }, { d: blob(412, 296, 15, 22, 3), c: mark }, ...[[196, 318], [244, 328], [310, 326], [352, 314]].map(([x, y], i) => ({ d: blob(x, y, 22, 44, i + 1, 0, .015), c: base, in(g) { g.fillStyle = '#5B5054'; g.fillRect(x - 30, y + 24, 60, 30); } })), { d: P(`M262 ${full ? 296 : 290} Q${full ? 300 : 290} ${full ? 356 : 322} ${full ? 340 : 322} 292Z`), c: '#F9B7C6' }, { d: body, c: base, in(g) { g.fillStyle = mark; g.fill(blob(250, 178, 50, 34, 2)); g.fill(blob(352, 220, 42, 48, 5)); g.fill(blob(216, 278, 34, 24, 3)); } },
      { d: P('M80 102 Q58 78 74 52 Q96 62 106 88Z'), c: '#F2E2C2' }, { d: P('M200 102 Q222 78 206 52 Q184 62 174 88Z'), c: '#F2E2C2' }, { d: blob(50, 136, 32, 17, 2, .35), c: base }, { d: blob(230, 136, 32, 17, 4, -.35), c: mark }, { d: head, c: base, in(g) { g.fillStyle = mark; g.fill(blob(192, 110, 46, 54, 3)); if (look) { g.fillStyle = MILK; g.fill(P('M126 70 Q140 120 130 190 H152 Q146 120 156 70Z')); } } }, { d: blob(140, 204, 62, 38, 3), c: '#F9B7C6' }, { face: [140, 146, 40, 0], snout: 1 }
    ];
  }
};
function paint(kind, look, full) {
  return canvas(W, H, (g) => {
    g.lineJoin = 'round'; g.lineCap = 'round'; const parts = SHAPE[kind](look, full);
    const pass = (dx, dy, c, w) => { g.save(); g.translate(dx, dy); g.fillStyle = g.strokeStyle = c; parts.forEach((p) => { if (!p.d) return; g.lineWidth = p.line ? w + 6 : w; g.stroke(p.d); if (!p.line) g.fill(p.d); }); g.restore(); }; pass(5, 8, PAPER.kraft, 32); pass(0, 0, MILK, 28);
    parts.forEach((p) => {
      if (p.line) { if (p.line !== INK) { g.strokeStyle = INK; g.lineWidth = (p.w || 9) + 9; g.stroke(p.d); } g.strokeStyle = p.line; g.lineWidth = p.w || 7; g.stroke(p.d); return; }
      if (p.face) {
        const [x, y, gap, light] = p.face, ey = kind === 'hen' ? 4 : 0; [-1, 1].forEach((s) => { const X = x + s * gap * (kind === 'hen' ? .62 : 1), Y = y + ey; if (light === 'light') { g.fillStyle = MILK; g.fill(blob(X, Y, 14, 17, s + 3)); } g.fillStyle = INK; g.fill(blob(X, Y, 10, 13, s + 3, 0, .04)); g.fillStyle = '#fff'; g.beginPath(); g.arc(X + 3, Y - 5, 3.8, 0, 7); g.fill(); g.fillStyle = CHEEK; g.fill(blob(x + s * (gap + (kind === 'hen' ? 4 : 18)), Y + (p.snout ? 22 : 27), 15, 9, s * 2, 0, .06)); });
        if (p.nose) { const c = light === 'light' ? '#F4D9BE' : INK; g.fillStyle = '#E58FA5'; g.fill(blob(x, y + 26, 13, 9, 1)); g.strokeStyle = c; g.lineWidth = 5; g.stroke(P(`M${x} ${y + 34} V${y + 42} M${x - 16} ${y + 40} Q${x - 8} ${y + 50} ${x} ${y + 42} Q${x + 8} ${y + 50} ${x + 16} ${y + 40}`)); }
        if (p.snout) { g.fillStyle = '#B5626F'; [-1, 1].forEach((s) => g.fill(blob(x + s * 22, y + 50, 7, 9, s))); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(P(`M${x - 20} ${y + 72} Q${x} ${y + 84} ${x + 20} ${y + 72}`)); } return;
      }
      if (p.puff) { g.strokeStyle = INK; g.lineWidth = 14; g.stroke(p.d); g.fillStyle = p.c; g.fill(p.d); if (p.in) p.in(g); return; }
      g.fillStyle = p.c; g.fill(p.d); if (p.in) { g.save(); g.clip(p.d); p.in(g); g.restore(); } g.strokeStyle = INK; g.lineWidth = 7; g.stroke(p.d);
    });
  });
}
const SIZE = { hen: 1.05, sheep: 1.45, cow: 1.85 }, cache = new Map(), urls = {};
const tex = (src) => { const t = new THREE.CanvasTexture(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export function beastArt(kind, look) {
  const key = `${kind}${look}`; if (cache.has(key)) return cache.get(key); const front = paint(kind, look, false), full = paint(kind, look, true), back = canvas(W, H, (g) => { g.drawImage(front, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = PAPER.kraft; g.fillRect(0, 0, W, H); });
  const a = { front: tex(front), full: tex(full), back: tex(back), ratio: W / H, info: { name: ANIMALS[kind].name, height: SIZE[kind], pitch: 500 } }; cache.set(key, a); return a;
}
export function beastPicture(kind, look, size, full = false) { const key = `${kind}${look}${full ? 'f' : ''}`; urls[key] = urls[key] || paint(kind, look, full).toDataURL(); const im = new Image(size, Math.round(size * H / W)); im.src = urls[key]; im.alt = ''; im.className = 'pet-pic'; return im; }
