/* 선물 포장: 포장지 여섯 가지와 리본 여섯 가지. 편지에는 번호 하나(포장지 × 6 + 리본)로 적고, 그림 이름은 wrap-번호예요. -1은 포장 안 함 */
export const PAPERS = [['빨간 물방울', '#E8685C', '#FFF6E4'], ['크림 줄무늬', '#FFF1D2', '#F2B57C'], ['하늘 별', '#8FC4EE', '#FFF3B0'], ['분홍 하트', '#F9BFD1', '#EE7F9F'], ['초록 체크', '#8CC98A', '#5FA866'], ['갈색 꽃', '#D9AC73', '#FFFDF6']];
export const RIBBONS = [['빨강', '#DD4A45'], ['노랑', '#FFD04A'], ['하양', '#FFFDF6'], ['파랑', '#5A93D8'], ['분홍', '#F58FB0'], ['보라', '#9B7BD1']];
export const WRAPS = PAPERS.length * RIBBONS.length, wrapNo = (p, r) => p * RIBBONS.length + r;

export const wrapArt = ({ P, ink, dot, INK }) => Object.fromEntries(Array.from({ length: WRAPS }, (_, n) => [`wrap-${n}`, (g) => {
  const p = Math.floor(n / RIBBONS.length), [, base, mark] = PAPERS[p], rib = RIBBONS[n % RIBBONS.length][1], body = 'M15 46 L85 46 L82 92 Q50 96 18 92Z', lid = 'M9 33 L91 33 L90 50 L10 50Z';
  const star = (x, y, r) => { const q = new Path2D(); for (let i = 0; i < 10; i++) { const a = -1.571 + i * .6283, s = i % 2 ? r * .45 : r; q[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * s, y + Math.sin(a) * s); } q.closePath(); g.fillStyle = mark; g.fill(q); };
  const heart = (x, y, s) => { g.fillStyle = mark; g.fill(P(`M${x} ${y + s} Q${x - s * 1.6} ${y - s * .2} ${x - s * .6} ${y - s * .8} Q${x} ${y - s} ${x} ${y - s * .2} Q${x} ${y - s} ${x + s * .6} ${y - s * .8} Q${x + s * 1.6} ${y - s * .2} ${x} ${y + s}Z`)); };
  const paint = (path) => {
    ink(g, path, base); g.save(); g.clip(P(path));
    if (p === 1) { g.fillStyle = mark; for (let x = 12; x < 92; x += 12) g.fillRect(x, 30, 5, 66); }
    else if (p === 4) { g.fillStyle = mark; g.globalAlpha = .55; for (let x = 12; x < 92; x += 14) g.fillRect(x, 30, 7, 66); for (let y = 32; y < 96; y += 14) g.fillRect(8, y, 86, 7); g.globalAlpha = 1; }
    else for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const x = 10 + i * 14 + (j % 2) * 7, y = 38 + j * 13; if (p === 2) star(x, y, 5); else if (p === 3) heart(x, y, 3.6); else if (p === 5) { for (let q = 0; q < 5; q++) dot(g, x + Math.cos(q * 1.257) * 3, y + Math.sin(q * 1.257) * 3, 2.1, mark); dot(g, x, y, 1.7, '#F2B33C'); } else dot(g, x, y, 3.2, mark); }
    g.restore(); ink(g, path, null);
  };
  paint(body); ink(g, 'M43 50 L57 50 L57 94 L43 94Z', rib, 3); paint(lid); ink(g, 'M43 33 L57 33 L57 50 L43 50Z', rib, 3);
  ink(g, 'M46 30 Q34 42 24 42 L30 34 L24 28Z', rib, 3); ink(g, 'M54 30 Q66 42 76 42 L70 34 L76 28Z', rib, 3);
  ink(g, 'M50 26 Q22 30 20 16 Q20 4 34 8 Q46 12 50 26Z', rib); ink(g, 'M50 26 Q78 30 80 16 Q80 4 66 8 Q54 12 50 26Z', rib); ink(g, 'M42 20 Q50 14 58 20 Q62 32 50 33 Q38 32 42 20Z', rib); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(P('M30 15 Q36 17 41 21 M70 15 Q64 17 59 21'));
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.stroke(P('M21 56 L22 74'));
}]));
