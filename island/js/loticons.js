/* 특별 리미티드 꾸미개 열 가지의 그림 (이름과 값은 lots.js). 100×100 칸에 그려요 */
export const lotIcons = ({ P, ink, dot, oval, shine, INK }) => {
  /* 굵은 테두리가 있는 막대 */
  const rod = (g, d, c, w = 6) => { g.lineCap = 'round'; ink(g, d, null, w + 6); g.strokeStyle = c; g.lineWidth = w; g.stroke(P(d)); };
  const flake = (g, x, y, r, c, w = 3) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2, X = (q, b = 0) => `${x + Math.cos(a + b) * r * q} ${y + Math.sin(a + b) * r * q}`; g.stroke(P(`M${x} ${y} L${X(1)} M${X(.55)} L${X(.85, .34)} M${X(.55)} L${X(.85, -.34)}`)); } };
  const flower = (g, x, y, r, c, mid = '#FFE27A', w = 2.6) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; ink(g, oval(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .52, r * .52), c, w); } dot(g, x, y, r * .36, mid); };
  return {
    snowtiara(g) {
      ink(g, 'M6 82 Q6 62 14 52 L22 66 L28 36 L38 58 L50 12 L62 58 L72 36 L78 66 L86 52 Q94 62 94 82 Q50 96 6 82Z', '#CFE8F7'); ink(g, 'M6 78 Q50 92 94 78 L93 88 Q50 101 7 88Z', '#FFFDF6', 3.4); flake(g, 50, 46, 17, '#FFFFFF', 4.4); flake(g, 50, 46, 15, '#5E9FDB', 2.2);
      [[28, 34, 5], [72, 34, 5], [14, 50, 4.2], [86, 50, 4.2]].forEach(([x, y, r]) => ink(g, oval(x, y, r, r), '#FFFFFF', 2.6)); ink(g, 'M50 0 L57 11 L50 22 L43 11Z', '#9FDDF5', 3); [[22, 84, '#7FB6EC'], [36, 88, '#F5B5DC'], [50, 90, '#7FB6EC'], [64, 88, '#F5B5DC'], [78, 84, '#7FB6EC']].forEach(([x, y, c]) => dot(g, x, y, 3.2, c)); shine(g, 'M30 58 L33 50 M66 70 L70 56');
    },
    lollystaff(g) {
      rod(g, 'M50 52 V96', '#FFFDF6', 7); g.strokeStyle = '#E8485A'; g.lineWidth = 3; g.stroke(P('M47 62 L53 58 M47 72 L53 68 M47 82 L53 78 M47 92 L53 88')); ink(g, oval(50, 30, 29, 29), '#F9A9C6'); const C = ['#FFFDF6', '#E8485A', '#FFE27A', '#8FD6C4'];
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = a + .785, X = (q, r) => `${50 + Math.cos(q) * r} ${30 + Math.sin(q) * r}`; g.fillStyle = C[i % 4]; g.fill(P(`M50 30 Q${X(a - .5, 15)} ${X(a, 27)} A27 27 0 0 1 ${X(b, 27)} Q${X(b - .5, 15)} 50 30Z`)); } ink(g, oval(50, 30, 28, 28), null); dot(g, 50, 30, 4, '#FFFDF6'); shine(g, 'M29 20 Q34 11 43 8'); ink(g, 'M50 60 L30 52 Q24 62 30 72Z M50 60 L70 52 Q76 62 70 72Z', '#8E6BD0', 3.4); ink(g, oval(50, 61, 6, 6), '#B9A5F0', 3);
    },
    astrohelm(g) {
      ink(g, oval(5, 56, 5, 13), '#E8685C'); ink(g, oval(95, 56, 5, 13), '#E8685C'); ink(g, 'M88 42 V16', null, 4.4); ink(g, oval(88, 12, 6, 6), '#FFCF33', 3); ink(g, 'M4 60 Q2 6 50 5 Q98 6 96 60 Q94 84 78 89 H22 Q6 84 4 60Z', '#FFFDF6'); /* 앞창은 뚫려 있어서 얼굴이 그대로 보여요 */ g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(P('M14 58 Q12 20 50 17 Q88 20 86 58 Q84 82 50 82 Q16 82 14 58Z')); g.restore(); ink(g, 'M14 58 Q12 20 50 17 Q88 20 86 58 Q84 82 50 82 Q16 82 14 58Z', null); g.strokeStyle = '#F2C14B'; g.lineWidth = 4.4; g.stroke(P('M14 58 Q12 20 50 17 Q88 20 86 58 Q84 82 50 82 Q16 82 14 58Z'));
      shine(g, 'M24 42 Q28 30 38 26'); ink(g, 'M18 84 H82 L86 96 H14Z', '#B9BDCB', 3.6); ink(g, 'M50 86 L53 90 L50 94 L47 90Z', '#E8685C', 2.4); dot(g, 30, 90, 2.8, '#5E9FDB'); dot(g, 70, 90, 2.8, '#7CC25A'); ink(g, 'M50 2 L52 7 L58 7 L53 10 L55 15 L50 12 L45 15 L47 10 L42 7 L48 7Z', '#FFE27A', 2.2);
    },
    fairylantern(g) {
      rod(g, 'M18 12 Q46 0 60 20', '#8C5E3C', 5); const q = g.createRadialGradient(60, 60, 5, 60, 60, 40); q.addColorStop(0, 'rgba(255,246,170,.95)'); q.addColorStop(1, 'rgba(255,246,170,.05)'); g.fillStyle = q; g.fill(oval(60, 60, 40, 38)); ink(g, 'M32 44 Q34 24 60 22 Q86 24 88 44Z', '#F58FB0'); ink(g, 'M32 44 Q39 52 46 44 Q53 52 60 44 Q67 52 74 44 Q81 52 88 44', null, 3.4); ink(g, 'M38 48 H82 Q88 64 78 82 H42 Q32 64 38 48Z', 'rgba(255,250,214,.6)'); ink(g, 'M40 80 H80 L76 92 H44Z', '#6FA84A'); ink(g, 'M60 92 V98', null, 4);
      ink(g, 'M57 62 Q42 46 42 62 Q44 70 57 66Z M63 62 Q78 46 78 62 Q76 70 63 66Z', '#D6F0FF', 2.4); ink(g, 'M52 76 Q60 58 68 76Z', '#8FD6C4', 2.6); ink(g, oval(60, 60, 6.5, 6.5), '#FBDDC8', 2.4); ink(g, 'M53 59 Q60 48 67 59 Q60 55 53 59Z', '#F2A33C', 2.2); [[46, 54], [75, 73], [45, 74], [72, 50]].forEach(([x, y]) => dot(g, x, y, 2.4, '#FFFFFF')); ink(g, oval(60, 21, 4.6, 4.6), '#FFE27A', 2.6);
    },
    jokduri(g) {
      ink(g, 'M14 78 Q10 44 30 30 Q50 20 70 30 Q90 44 86 78 Q50 92 14 78Z', '#2F3146'); ink(g, 'M30 30 Q26 52 32 84 M70 30 Q74 52 68 84', null, 3); ink(g, 'M30 30 Q50 20 70 30 Q50 40 30 30Z', '#4A4D6B', 3.4); ink(g, 'M14 74 Q50 88 86 74 L86 84 Q50 99 14 84Z', '#F2C14B', 3.4); flower(g, 50, 56, 15, '#F58FB0'); flower(g, 21, 58, 8, '#FFFDF6', '#E8485A', 2.2); flower(g, 79, 58, 8, '#FFFDF6', '#E8485A', 2.2);
      [[38, 29, '#E8485A'], [50, 24, '#4FB59A'], [62, 29, '#FFCF33']].forEach(([x, y, c]) => { ink(g, `M${x} ${y} V${y - 9}`, null, 2.6); ink(g, oval(x, y - 12, 5, 5), c, 2.8); }); [18, 82].forEach((x) => { ink(g, `M${x} 84 V97`, null, 2.4); dot(g, x, 91, 3, '#E8485A'); dot(g, x, 98, 3, '#4FB59A'); }); [[34, 88], [50, 91], [66, 88]].forEach(([x, y]) => dot(g, x, y, 3, '#E8485A')); shine(g, 'M36 42 Q34 50 35 58');
    },
    pearltrident(g) {
      rod(g, 'M50 50 V97', '#4FB59A', 7); ink(g, 'M46 48 Q16 48 18 12 L10 20 L20 -1 L31 17 L26 15 Q26 36 45 36 L45 12 L37 16 L50 -4 L63 16 L55 12 L55 36 Q74 36 74 15 L69 17 L80 -1 L90 20 L82 12 Q84 48 54 48Z', '#F9C93C'); ink(g, oval(50, 48, 10, 10), '#FFFDF6', 3.6); dot(g, 47, 45, 3, '#F9C6DE'); dot(g, 53, 51, 2.4, '#CFF1EC'); ink(g, 'M43 62 Q50 67 57 62 M43 72 Q50 77 57 72', null, 2.8); ink(g, 'M40 58 Q30 62 31 74 Q38 68 41 68Z M60 58 Q70 62 69 74 Q62 68 59 68Z', '#F9A9BE', 2.8); shine(g, 'M22 20 Q23 30 30 37');
    },
    gearhat(g) {
      ink(g, 'M24 72 L28 20 Q50 10 72 20 L76 72Z', '#7A4F38'); ink(g, oval(50, 19, 22, 8), '#94644A', 3.4); ink(g, 'M25 56 Q50 66 75 56 L77 72 Q50 82 23 72Z', '#3F4A5E', 3.4); ink(g, 'M4 76 Q50 56 96 76 Q96 88 84 89 Q50 80 16 89 Q4 88 4 76Z', '#7A4F38');
      const gear = (x, y, r, n, c, m) => { let d = ''; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * 6.283, q = i % 4 < 2 ? r * 1.28 : r; d += `${i ? 'L' : 'M'}${x + Math.cos(a) * q} ${y + Math.sin(a) * q}`; } ink(g, `${d}Z`, c, 3); ink(g, oval(x, y, r * .5, r * .5), m, 2.6); }; gear(64, 54, 13, 8, '#F2C14B', '#7A4F38'); gear(44, 64, 8, 7, '#D98E4A', '#FFE27A'); gear(80, 70, 6.5, 6, '#D98E4A', '#FFE27A'); ink(g, 'M30 46 Q18 30 10 34 Q12 20 26 22 Q32 30 33 44Z', '#5E9FDB', 3); ink(g, oval(35, 36, 0, 0), null, 0); shine(g, 'M37 30 L35 48');
    },
    goldmic(g) {
      ink(g, 'M40 44 L60 44 L56 96 Q50 100 44 96Z', '#3B3F66'); ink(g, 'M38 40 H62 V50 H38Z', '#F2C14B', 3.4); ink(g, oval(50, 22, 21, 21), '#F9C93C'); g.save(); g.clip(oval(50, 22, 19, 19)); g.strokeStyle = 'rgba(140,94,30,.55)'; g.lineWidth = 2.2; for (let i = -4; i < 9; i++) g.stroke(P(`M${18 + i * 9} -4 L${44 + i * 9} 46 M${56 + i * 9} -4 L${30 + i * 9} 46`)); g.restore(); ink(g, 'M30 26 Q50 34 70 26', null, 3.4); shine(g, 'M36 14 Q40 7 47 6'); ink(g, 'M50 60 L53 66 L59 67 L55 71 L56 78 L50 74 L44 78 L45 71 L41 67 L47 66Z', '#FFE27A', 2.4);
      [[84, 14], [14, 46], [84, 50]].forEach(([x, y], i) => { ink(g, oval(x, y, 5, 4), i % 2 ? '#F58FB0' : '#5E9FDB', 2.4); ink(g, `M${x + 4.5} ${y} V${y - 15} L${x + 11} ${y - 11}`, null, 2.8); });
    },
    magichat(g) {
      ink(g, 'M33 34 Q22 6 30 -4 Q40 -4 44 32Z', '#FFF8F2'); ink(g, 'M67 34 Q78 6 70 -4 Q60 -4 56 32Z', '#FFF8F2'); g.fillStyle = '#F9BFD1'; g.fill(P('M36 28 Q28 8 33 2 Q38 6 40 28Z M64 28 Q72 8 67 2 Q62 6 60 28Z')); ink(g, oval(50, 40, 23, 18), '#FFF8F2'); dot(g, 42, 38, 3, INK); dot(g, 58, 38, 3, INK); ink(g, 'M47 43 H53 L50 46Z', '#F58FB0', 2); [36, 64].forEach((x) => { g.fillStyle = '#F9BFD1'; g.fill(oval(x, 43, 4, 2.6)); });
      ink(g, 'M20 52 Q50 64 80 52 L74 88 Q50 98 26 88Z', '#3B3F66'); ink(g, 'M24 74 Q50 84 77 74 L75 86 Q50 96 26 86Z', '#E8485A', 3.4); ink(g, 'M4 52 Q50 74 96 52 Q98 42 86 42 Q50 62 14 42 Q2 42 4 52Z', '#4A4E86'); [33, 67].forEach((x) => ink(g, oval(x, 53, 6.5, 5), '#FFF8F2', 2.8)); ink(g, 'M50 74 L53 79 L58 80 L54 84 L55 89 L50 87 L45 89 L46 84 L42 80 L47 79Z', '#FFE27A', 2); [[10, 26, '#FFE27A'], [90, 24, '#F58FB0'], [94, 70, '#8FD6C4'], [6, 72, '#FFE27A']].forEach(([x, y, c]) => dot(g, x, y, 3.4, c));
    },
    butterflyfan(g) {
      rod(g, 'M50 62 V96', '#8C5E3C', 6); [[1, 0], [-1, 100]].forEach(([q, o]) => { const X = (v) => o + q * v; ink(g, `M50 46 Q${X(28)} 52 ${X(14)} 66 Q${X(16)} 84 ${X(32)} 82 Q${X(46)} 76 50 58Z`, '#F9BFD1'); ink(g, `M50 48 Q${X(40)} 8 ${X(12)} 2 Q${X(-4)} 12 ${X(4)} 36 Q${X(16)} 58 50 52Z`, '#B9A5F0'); ink(g, `M${X(40)} 38 Q${X(30)} 16 ${X(15)} 12 Q${X(7)} 20 ${X(13)} 33 Q${X(24)} 46 ${X(40)} 42Z`, '#DDF2FC', 2.6); dot(g, X(20), 24, 4.6, '#FFE27A'); dot(g, X(27), 69, 4.4, '#E8577F'); dot(g, X(9), 15, 2.4, '#FFFDF6'); });
      ink(g, 'M45 30 Q50 22 55 30 L53 62 Q50 68 47 62Z', '#5B4636', 3); ink(g, 'M48 26 Q42 10 34 8 M52 26 Q58 10 66 8', null, 2.8); dot(g, 34, 8, 3, '#E8577F'); dot(g, 66, 8, 3, '#E8577F'); ink(g, 'M50 74 Q36 78 38 90 M50 74 Q60 82 56 94', null, 2.6); dot(g, 38, 91, 3.2, '#E8577F'); dot(g, 56, 95, 3.2, '#FFE27A');
    }
  };
};
