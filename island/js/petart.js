/* 반려동물 그림: 섬 친구들처럼 굵은 손그림 선과 흰 스티커 테두리로 캔버스에 그려요. 왼쪽을 보고 있고, 오른쪽으로 갈 때는 종이를 뒤집어요 */
import * as THREE from 'three';
import { canvas } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';

const W = 448, H = 404, INK = '#2E241E', CHEEK = 'rgba(247,150,175,.75)', MILK = '#FFFDF6';
export const PETS = {
  dog: { name: '강아지', call: '멍멍이', height: 1.12, looks: [['누렁이', '#E9B872', '#C98F4E'], ['흰둥이', MILK, '#EBD8BC'], ['검둥이', '#5F565C', '#463E44'], ['점박이', MILK, '#8A6A55']] },
  cat: { name: '고양이', call: '야옹이', height: 1.08, looks: [['치즈', '#F8C98A', '#E39A55'], ['고등어', '#BCC1CB', '#7E8590'], ['삼색이', MILK, '#F0A45C'], ['턱시도', '#544D58', '#3E3843']] }
};
function blob(cx, cy, rx, ry, seed = 1, rot = 0, wob = .025) {
  const p = new Path2D(), n = 44;
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = 1 + Math.sin(a * 3 + seed) * wob + Math.sin(a * 5 + seed * 2.3) * wob * .6, x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k, X = cx + x * Math.cos(rot) - y * Math.sin(rot), Y = cy + x * Math.sin(rot) + y * Math.cos(rot); if (i) p.lineTo(X, Y); else p.moveTo(X, Y); }
  p.closePath(); return p;
}
const P = (d) => new Path2D(d), fillInk = (g, path, fill, w = 6) => { g.fillStyle = fill; g.fill(path); g.strokeStyle = INK; g.lineWidth = w; g.stroke(path); }, stroke = (g, d, w, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(P(d)); };
/* 그 모양 안에만 무늬를 칠해요 */
const inside = (g, path, fn) => { g.save(); g.clip(path); fn(); g.restore(); };

function paint(kind, look, nap) {
  const [, base, dark] = PETS[kind].looks[look], dog = kind === 'dog', night = dog ? look === 2 : look === 3, body = blob(258, 262, 104, 74, 4), head = blob(160, 176, 112, 100, 2), white = night || kind === 'cat' && look === 0 || dog && look === 0;
  const legs = [[196, 330], [232, 336], [294, 332], [330, 324]].map(([x, y], i) => ({ path: blob(x, y, 21, 32, i + 2), fill: night && i % 2 === 0 ? MILK : base }));
  const tail = dog ? { path: P('M336 236 Q400 226 396 166 Q392 130 366 136 Q352 142 360 160 Q366 190 322 204Z'), fill: kind === 'dog' && look === 3 ? dark : base } : { path: P('M340 250 Q404 250 398 184 Q392 146 412 118 Q420 98 402 94 Q376 98 368 140 Q362 176 372 196 Q372 216 330 210Z'), fill: look === 2 ? '#5A4A42' : base };
  const ears = dog ? [{ path: P('M84 108 Q40 96 36 158 Q34 214 62 214 Q88 206 92 148Z'), fill: dark }, { path: P('M234 106 Q282 92 286 156 Q288 212 260 214 Q234 206 228 148Z'), fill: dark }]
    : [{ path: P('M66 128 L70 44 Q76 36 86 44 L136 86Z'), fill: base }, { path: P('M252 128 L250 44 Q244 36 234 44 L184 86Z'), fill: look === 2 ? '#5A4A42' : base }];
  const front = dog ? [] : ears, over = dog ? ears : [], parts = [legs[1], legs[3], tail, { path: body, fill: base, mark: 'body' }, legs[0], legs[2], ...front, { path: head, fill: base, mark: 'head' }];
  return canvas(W, H, (g) => {
    g.lineJoin = 'round'; g.lineCap = 'round';
    const pass = (dx, dy, color, lw) => { g.save(); g.translate(dx, dy); g.fillStyle = g.strokeStyle = color; g.lineWidth = lw; [...parts, ...over].forEach(({ path }) => { g.stroke(path); g.fill(path); }); g.restore(); };
    pass(5, 8, PAPER.kraft, 32); pass(0, 0, MILK, 28);
    parts.forEach((p) => {
      g.fillStyle = p.fill; g.fill(p.path);
      if (p.mark === 'body') inside(g, body, () => {
        if (white) { g.fillStyle = MILK; g.fill(blob(240, 330, 92, 44, 1)); }
        g.fillStyle = dark; if (dog && look === 3) { g.fill(blob(290, 222, 44, 34, 2)); g.fill(blob(352, 280, 26, 30, 5)); }
        if (kind === 'cat' && look === 2) { g.fill(blob(300, 218, 48, 36, 2)); g.fillStyle = '#5A4A42'; g.fill(blob(348, 286, 34, 32, 5)); }
        if (kind === 'cat' && look < 2) ['M262 186 Q268 208 262 228', 'M294 188 Q302 212 296 234', 'M326 200 Q336 220 330 242'].forEach((d) => stroke(g, d, 12, dark));
      });
      if (p.mark === 'head') inside(g, head, () => {
        g.fillStyle = dark; if (dog && look === 3) g.fill(blob(216, 140, 50, 48, 3)); if (kind === 'cat' && look === 2) { g.fill(blob(92, 116, 56, 46, 3)); g.fillStyle = '#5A4A42'; g.fill(blob(230, 112, 50, 44, 6)); }
        if (kind === 'cat' && look < 2) ['M136 78 L140 110', 'M160 72 V106', 'M184 78 L180 110', 'M50 176 L78 182', 'M54 202 L80 202', 'M272 176 L244 182', 'M268 202 L242 202'].forEach((d) => stroke(g, d, 10, dark));
        if (white) { g.fillStyle = MILK; g.fill(blob(160, 236, night ? 74 : 66, night ? 56 : 46, 4)); if (night) { g.beginPath(); g.moveTo(148, 200); g.lineTo(160, 110); g.lineTo(172, 200); g.fill(); } }
      });
      if (p.path === ears[0].path && !dog || p.path === ears[1].path && !dog) { const r = p.path === ears[1].path; g.fillStyle = '#F7A9BE'; g.fill(P(r ? 'M236 100 L238 66 L206 88Z' : 'M82 100 L82 66 L114 88Z')); }
      g.strokeStyle = INK; g.lineWidth = 7; g.stroke(p.path);
    });
    over.forEach((p) => fillInk(g, p.path, p.fill, 7));
    /* 목줄과 방울 */
    stroke(g, 'M118 264 Q168 290 222 262', 19); stroke(g, 'M118 264 Q168 290 222 262', 10, dog ? PAPER.red : '#4C8AC8'); fillInk(g, blob(168, 287, 14, 14, 2), '#FFCF33', 5); stroke(g, 'M168 290 V297', 4);
    /* 얼굴 */
    const ey = 180, gap = 46; [-1, 1].forEach((s) => {
      const x = 160 + s * gap; if (nap) stroke(g, `M${x - 14} ${ey} Q${x} ${ey + 13} ${x + 14} ${ey}`, 6, night ? MILK : INK);
      else { if (night) { g.fillStyle = MILK; g.fill(blob(x, ey, 16, 19, s + 3)); } g.fillStyle = INK; g.fill(blob(x, ey, 11, 14, s + 3, 0, .04)); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 3, ey - 5, 4, 0, 7); g.fill(); }
      g.fillStyle = CHEEK; g.fill(blob(160 + s * (gap + 26), ey + 31, 19, 11, s * 2, 0, .06));
    });
    if (dog) { if (look === 2) [-1, 1].forEach((s) => { g.fillStyle = '#E9B872'; g.fill(blob(160 + s * 44, 146, 11, 8, s)); }); g.fillStyle = INK; g.fill(blob(160, 207, 17, 12, 1)); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(blob(155, 203, 5, 3, 1)); if (!nap) fillInk(g, P('M150 230 Q160 236 170 230 Q172 254 160 256 Q148 254 150 230Z'), '#F58F9F', 4.5); stroke(g, 'M160 219 V228 M136 226 Q148 238 160 228 Q172 238 184 226', 5.5); }
    else { fillInk(g, P('M151 203 H169 L160 213Z'), '#F58F9F', 4); stroke(g, 'M160 213 V221 M140 222 Q150 233 160 222 Q170 233 180 222', 5.5); const c = night ? MILK : INK; ['M70 212 L28 206', 'M70 226 L32 232', 'M250 212 L292 206', 'M250 226 L288 232'].forEach((d) => stroke(g, d, 3.6, d.includes('M70') || d.includes('M250') ? (night ? '#8D8592' : c) : c)); }
    /* 발가락 */
    [[196, 344], [294, 346]].forEach(([x, y]) => stroke(g, `M${x - 6} ${y} V${y + 10} M${x + 6} ${y} V${y + 10}`, 4));
  });
}

const cache = new Map(), urls = {};
const tex = (src) => { const t = new THREE.CanvasTexture(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/* Sticker가 쓰는 앞면·뒷면 텍스처와 낮잠 자는 얼굴 */
export function petArt(kind, look) {
  const key = `${kind}${look}`; if (cache.has(key)) return cache.get(key);
  const front = paint(kind, look, false), nap = paint(kind, look, true), back = canvas(W, H, (g) => { g.drawImage(front, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = PAPER.kraft; g.fillRect(0, 0, W, H); });
  const a = { front: tex(front), nap: tex(nap), back: tex(back), ratio: W / H, info: { name: PETS[kind].name, height: PETS[kind].height, pitch: 700 } }; cache.set(key, a); return a;
}
export function petPicture(kind, look, size, nap = false) { const key = `${kind}${look}${nap ? 'z' : ''}`; urls[key] = urls[key] || paint(kind, look, nap).toDataURL(); const im = new Image(size, Math.round(size * H / W)); im.src = urls[key]; im.alt = ''; im.className = 'pet-pic'; return im; }
