/* 그림을 3D 벽에 거는 액자와, 창에서 보는 아이콘. 그림은 필요할 때 한 장씩 그려서 한 번만 만들어요 */
import * as THREE from 'three';
import { MAT, rect } from '../../js/paper.js';
import { PICS } from './artworks.js';
import { PAINTINGS, ART_ITEMS, HANG, sizeOfPic } from './paintings.js';
import { ART } from './icons.js';

/* 글씨가 적힌 그림이 있어서 글꼴을 먼저 불러와요 */
let fonts = null; export const artFonts = () => (fonts = fonts || Promise.all([['700 20px "Gowun Batang"', '月'], ['400 20px "Single Day"', 'Vincent']].map(([f, t]) => document.fonts.load(f, t).catch(() => {}))));
export function paintInto(c, id, w) { const { art, fake } = ART_ITEMS[id], p = PICS[art], s = w / p.w; c.width = Math.round(w); c.height = Math.round(p.h * s); const g = c.getContext('2d'); g.scale(s, s); p.draw(g, s, !!fake); return c; }

/* 한꺼번에 그리면 화면이 멈칫해서 한 장씩 차례로 */
const jobs = []; let busy = false;
function next() { const j = jobs.shift(); if (!j) { busy = false; return; } j(); setTimeout(next, 24); }
function picMat(id) {
  const key = `pic:${id}`; if (MAT[key]) return key; const p = PICS[ART_ITEMS[id].art], side = 560, w = p.w > p.h ? side : side * p.w / p.h, c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(w * p.h / p.w); const g = c.getContext('2d'); g.fillStyle = '#CDB98F'; g.fillRect(0, 0, c.width, c.height);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; MAT[key] = new THREE.MeshLambertMaterial({ vertexColors: true, map });
  artFonts().then(() => { jobs.push(() => { paintInto(c, id, w); map.needsUpdate = true; }); if (!busy) { busy = true; setTimeout(next, 30); } }); return key;
}

/* 액자에 넣은 그림. 가운데가 [0, y], 앞은 +z. style: ko 나무 액자 · gold 금빛 액자 · silk 비단 족자 */
const SNOW = '#FFFDF6', GOLD = '#D9A83E', WOOD = '#8A5A38';
export function framed(k, id, y, { area = HANG.area, w: mw = HANG.w, h: mh = HANG.h, style } = {}) {
  const it = ART_ITEMS[id], [w, h] = sizeOfPic(it.art, area, mw, mh), ko = PAINTINGS[it.art].wing === '우리 옛 그림', kind = style || (ko ? 'ko' : 'gold'), C = { bucket: 'crayon' };
  if (kind === 'silk') { const t = Math.min(.24, h * .2); k.sheet(rect(w + .16, h + t * 2, 0, y - h / 2 - t), '#F3EAD6', { t: .03, wobble: 0 }).sheet(rect(w + .16, t * .55, 0, y + h / 2 + t * .45), '#3F6E7C', { t: .02, p: [0, 0, .022], wobble: 0 }).sheet(rect(w + .16, t * .55, 0, y - h / 2 - t), '#3F6E7C', { t: .02, p: [0, 0, .022], wobble: 0 }); }
  else {
    const b = kind === 'gold' ? .15 : .1, c = kind === 'gold' ? GOLD : WOOD; k.sheet(rect(w + b * 2, h + b * 2, 0, y - h / 2 - b), c, { t: .08, p: [0, 0, .05], ...C, edge: kind === 'gold' ? '#B5862C' : '#6E4526' });
    if (kind === 'gold') { k.sheet(rect(w + .17, h + .17, 0, y - h / 2 - .085), '#F2CF77', { t: .04, p: [0, 0, .1], wobble: 0 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, e]) => k.ball(.085, '#F2CF77', { p: [a * (w / 2 + .09), y + e * (h / 2 + .09), .1], s: [1, 1, .6], n: 9, m: 6 })); } else k.sheet(rect(w + .09, h + .09, 0, y - h / 2 - .045), SNOW, { t: .03, p: [0, 0, .1], wobble: 0 });
  }
  k.raw(picMat(id), new THREE.PlaneGeometry(w, h), '#FFFFFF', { p: [0, y, kind === 'silk' ? .022 : kind === 'gold' ? .126 : .12] }); return [w, h];
}
/* 집에 거는 모양 */
export const ART_DECOR = Object.fromEntries(Object.keys(ART_ITEMS).map((id) => [id, (k) => { framed(k, id, 1.72); }]));

/* 가방과 상점, 도감에서 보는 작은 그림 */
Object.keys(ART_ITEMS).forEach((id) => { ART[id] = (g) => {
  const it = ART_ITEMS[id], p = PICS[it.art], ko = PAINTINGS[it.art].wing === '우리 옛 그림', q = Math.min(84 / p.w, 84 / p.h), w = p.w * q, h = p.h * q, x = 50 - w / 2, y = 50 - h / 2, r = (d, c) => { g.fillStyle = c; g.fillRect(x - d, y - d, w + d * 2, h + d * 2); };
  r(8, '#4A3A30'); r(5.6, ko ? WOOD : GOLD); r(2.2, ko ? SNOW : '#F2CF77'); g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.scale(q, q); const m = g.getTransform(); p.draw(g, m.a, !!it.fake); g.restore();
}; ART[id].slow = 1; });      /* slow: 그리는 데 오래 걸려서 창이 뜬 다음에 한 장씩 그려요 (icons.js) */
