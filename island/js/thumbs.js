/* 가구 사진관: 3D 모양을 작은 종이 스티커 그림으로 찍어요. 섬을 그리는 화면(renderer)을 잠깐 빌려 써요 */
import * as THREE from 'three';
import { Kit, SEE, rect } from '../../js/paper.js';
import { ITEMS, HOME, BRIDGES } from './data.js';
import { bridgeKit } from './bridges.js';
import { DECOR, house, facility } from './decor.js';
import { homeShape } from './homes.js';
import { still } from './lux.js';
import { tinted } from './dye.js';
import { paperArt, floorArt } from './surfaces.js';
import { trimShape } from './tankdeco.js';
import { annexShape } from './annex.js';

/* 벽지는 벽 한 조각, 바닥은 바닥 한 조각 */
function modelOf(id) {
  if (id.startsWith('br') && Object.hasOwn(BRIDGES, id.slice(2))) return { k: bridgeKit(id.slice(2), 4.6), view: [.35, .42, 1] };
  /* 칠한 가구는 이름 뒤에 물감 번호가 붙어요: chair~3 */
  if (id.includes('~')) { const [i, c] = id.split('~'), q = modelOf(i); q.k = tinted(new Kit(), DECOR[i], i, Number(c)); still(q.k, i); return q; }
  const k = new Kit(), it = ITEMS[id], [kind, n] = id.split(':'), at = it ? it.at : Number(n);
  if (kind === 'paper' || it && it.kind === 'paper') { const p = HOME.paper[at]; k.sheet(rect(2.2, 2.2), p.c, { t: .1, p: [0, 0, -.05], bucket: 'crayon', wobble: 0 }); paperArt(k, p, 2.2, 2.2); return { k, view: [0, 0, 1] }; }
  if (kind === 'annex') { annexShape(k, n); return { k, view: [.34, .3, 1] }; }
  if (kind === 'trim') { trimShape(k, n); return { k, view: [.34, .26, 1] }; }
  if (id === 'plan:winter' || id === 'winter') return { k: bridgeKit('winter', id === 'winter' ? 4.6 : 6.4), view: [.35, .42, 1] };
  if (kind === 'plan') { facility(k, { f: n, paid: 1e9 }); return { k, view: [.42, .36, 1] }; }
  if (kind === 'style') { const s = HOME.style[at].look; house(k, { lv: 1, style: at, roof: s[0], wall: s[1], door: s[2] }); return { k, view: [.42, .34, 1] }; }
  if (kind === 'tile') { homeShape(k, { lv: 1, tile: at }, HOME.roof[2], HOME.wall[0], HOME.door[0]); return { k, view: [0, .8, .7] }; }
  if (kind === 'ex') { homeShape(k, { lv: 1, ex: 1 << at }, at === 6 ? '#8FD6C4' : '#A5D8F0', HOME.wall[0], '#D9AC73'); return { k, view: [.1, .3, 1] }; }
  if (kind === 'floor' || it && it.kind === 'floor') { floorArt(k, HOME.floor[at], 2.4, 2.4); return { k, view: [0, 1, .001] }; }
  DECOR[id](k); if (DECOR[id].inside) DECOR[id].inside(k); still(k, id); return { k, view: it.flat ? [0, .95, .75] : it.wall ? [.25, .12, 1] : [.5, .5, 1] };
}
export function createCamera(renderer) {
  const N = 256, target = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 24), data = new Uint8Array(N * N * 4);
  const sun = new THREE.DirectionalLight('#FFE9CC', 1.7); sun.position.set(-4, 9, 7); scene.add(new THREE.HemisphereLight('#FFFFFF', '#E8D2B8', 2.1), sun);
  const curve = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) { const v = i / 255; curve[i] = (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055) * 255; }
  const was = new THREE.Color(), v = new THREE.Vector3(), box = new THREE.Box3(), mid = new THREE.Vector3();
  return function shoot(id, S) {
    const { k, view } = modelOf(id), g = k.build({ cast: false, receive: false }); scene.add(g); g.updateMatrixWorld(true); box.setFromObject(g); box.getCenter(mid);
    cam.position.copy(mid).add(v.set(...view).normalize().multiplyScalar(9)); cam.lookAt(mid); cam.updateMatrixWorld();
    /* 화면에 꽉 차게: 점들을 카메라에서 본 자리로 재요 */
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; g.children.forEach((m) => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(cam.matrixWorldInverse); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
    const r = Math.max(x1 - x0, y1 - y0) / 2 * 1.19, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; Object.assign(cam, { left: cx - r, right: cx + r, top: cy + r, bottom: cy - r }); cam.updateProjectionMatrix();
    const see = SEE.w, alpha = renderer.getClearAlpha(), back = renderer.getRenderTarget(); renderer.getClearColor(was); SEE.w = 0;
    renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(target, 0, 0, N, N, data);
    renderer.setRenderTarget(back); renderer.setClearColor(was, alpha); SEE.w = see; scene.remove(g); g.children.forEach((m) => m.geometry.dispose());
    const c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d'), img = q.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4, o = data[a + 3]; if (!o) continue; for (let i = 0; i < 3; i++) img.data[b + i] = curve[Math.min(255, Math.round(data[a + i] * 255 / o))]; img.data[b + 3] = o; }
    q.putImageData(img, 0, 0); const out = document.createElement('canvas'); out.width = out.height = S; const w = out.getContext('2d'); w.imageSmoothingQuality = 'high'; w.drawImage(c, 0, 0, S, S); return out;
  };
}
