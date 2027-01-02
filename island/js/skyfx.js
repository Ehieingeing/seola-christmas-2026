/* 하늘에서 내리는 것들: 종이띠 비, 눈, 봄 꽃잎, 가을 낙엽, 여름밤 반딧불, 비 갠 뒤의 무지개. 언제 내리는지는 weather.js가 정해요 */
import * as THREE from 'three';
import { Kit, MAT, SNOW } from '../../js/paper.js';
import { Snowfall } from '../../js/actors.js';

/* 하늘빛: 낮(day)과 저녁(dusk)에 비와 눈이 섞인 색 */
const WET = {
  'day-rain': { top: '#7B92AC', mid: '#A6B9C8', low: '#D3DBDF', fog: '#BAC8D2', sky: '#DCE6EE', ground: '#B2BBA6', hemi: 2.05, sunColor: '#E8EEF2', sun: .75, glow: .45, paper: '#DDE4EA' },
  'day-snow': { top: '#A3BFDC', mid: '#C9DBEB', low: '#F6F3EE', fog: '#DEE8F2', sky: '#F4F8FF', ground: '#C8D4EA', hemi: 2.05, sunColor: '#FFF9EE', sun: 1.2, glow: .35, paper: '#F4F6FA' },
  'dusk-rain': { top: '#46527F', mid: '#74759F', low: '#B7A5AE', fog: '#9C95AE', sky: '#C0C4E6', ground: '#8F8B8C', hemi: 1.9, sunColor: '#D9C7C4', sun: .7, glow: 1, paper: '#D8D5E3' },
  'dusk-snow': { top: '#5F6FA8', mid: '#9A9CC9', low: '#E8D0C8', fog: '#C4BEDA', sky: '#D9DCFA', ground: '#B4B6D6', hemi: 1.95, sunColor: '#FFE0C4', sun: 1.2, glow: 1, paper: '#ECEAF5' }
};
export function moodsOf(MOODS) {
  const out = { ...MOODS }, a = new THREE.Color(), b = new THREE.Color();
  ['day', 'dusk'].forEach((m) => { ['rain', 'snow'].forEach((s) => { out[`${m}-${s}`] = WET[`${m}-${s}`]; }); out[`${m}-cloudy`] = Object.fromEntries(Object.entries(MOODS[m]).map(([k, v]) => { const w = WET[`${m}-rain`][k]; return [k, typeof v === 'string' ? `#${a.set(v).lerp(b.set(w), .5).getHexString()}` : (v + w) / 2]; })); });
  return out;
}

/* 해가 뜨고 질 때: 낮빛과 밤빛 사이에 노을빛을 섞어요. light는 0 밤 ~ 1 낮 */
const GLOW = { top: '#7583C6', mid: '#E9A0A2', low: '#FFC27E', fog: '#F2BDA4', sky: '#FFE6D2', ground: '#D9B58E', hemi: 2.1, sunColor: '#FFB070', sun: 1.75, glow: .45, paper: '#FFEBD9' }; let last = null, lastKey = '';
export function twilight(day, dusk, sky, light) {
  const q = Math.round(light * 120) / 120, key = `${sky}:${q}`; if (key === lastKey) return last; const a = new THREE.Color(), b = new THREE.Color(), warm = 4 * q * (1 - q) * ({ sunny: .88, cloudy: .5 }[sky] || .15);
  lastKey = key; last = Object.fromEntries(Object.entries(day).map(([k, v]) => { const n = dusk[k], g = GLOW[k]; if (typeof v !== 'string') { const m = n + (v - n) * q; return [k, g === undefined ? m : m + (g - m) * warm]; } a.set(n).lerp(b.set(v), q); if (g) a.lerp(b.set(g), warm); return [k, `#${a.getHexString()}`]; })); return last;
}

const FALL = { spring: ['#F9BFD1', '#FCD6E1', '#FFF1F5'], autumn: ['#E2754A', '#F0B84A', '#C9463F', '#D99A3C'] }, BOX = [36, 13, 28];
const wrap = (v, c, w) => c + ((((v - c) / w + .5) % 1 + 1) % 1 - .5) * w;

export function createSky({ scene, land, few, still }) {
  const o = new THREE.Object3D(), white = new THREE.MeshBasicMaterial({ color: '#FFFFFF', side: THREE.DoubleSide, fog: false }), inst = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.visible = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
  const spray = (n) => Array.from({ length: n }, () => ({ x: Math.random() * BOX[0], y: Math.random() * BOX[1], z: Math.random() * BOX[2], v: .8 + Math.random() * .4, ph: Math.random() * 6.3 }));
  /* 비: 가늘게 자른 하늘색 종이띠와, 땅에 떨어져 생기는 동그라미 */
  const RAIN = few ? 170 : 320, drops = spray(RAIN), strip = new THREE.PlaneGeometry(.04, .62); strip.rotateZ(-.09);
  const rain = inst(strip, new THREE.MeshBasicMaterial({ color: '#CFE7F8', transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide, fog: false }), RAIN), RINGS = few ? 22 : 40;
  const ring = inst(new THREE.RingGeometry(.13, .19, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#E4F2FB', transparent: true, opacity: .75, depthWrite: false }), RINGS), plops = Array.from({ length: RINGS }, (_, i) => ({ x: 0, z: 0, t: i / RINGS }));
  /* 꽃잎과 낙엽 */
  const LEAVES = few ? 26 : 48, petals = spray(LEAVES), s = new THREE.Shape(); s.moveTo(0, -.12); s.quadraticCurveTo(.12, -.02, 0, .14); s.quadraticCurveTo(-.12, -.02, 0, -.12); const fall = inst(new THREE.ShapeGeometry(s, 5), white, LEAVES); let tinted = '';
  /* 여름밤 반딧불 */
  const FLIES = 26, flies = spray(FLIES), lights = Array.from({ length: FLIES }, () => { const m = new THREE.Sprite(land.heaven.halo.material.clone()); m.material.defines = {}; m.scale.setScalar(.55); m.visible = false; scene.add(m); return m; });
  /* 별똥별이 쏟아지는 밤: 종이 별이 금빛 꼬리를 달고 하늘을 가로질러요 */
  const tail = new THREE.PlaneGeometry(1, 1, 8, 1); { const p = tail.attributes.position, c = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const q = p.getX(i) + .5; p.setY(i, p.getY(i) * (1 - q * .92)); c.set([1, .93, .68, (1 - q) ** 1.6], i * 4); } tail.setAttribute('color', new THREE.BufferAttribute(c, 4)); }
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .5 : 1; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const comets = Array.from({ length: still ? 2 : 6 }, (_, i) => { const g = new THREE.Group(), a = new THREE.Mesh(tail, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide })), b = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#FFF3C4', transparent: true, fog: false })); [a, b].forEach((m) => { m.material.defines = { NO_BEND: '' }; m.frustumCulled = false; g.add(m); }); a.scale.set(6.5, .42, 1); a.position.x = 3.25; b.scale.setScalar(.5); b.position.z = .1; g.rotation.z = .33; g.visible = false; land.heaven.group.add(g); return { g, a, b, t: -i * .9 - Math.random() * 2, x: 0, y: 0, v: 1 }; });
  let snow = null, wet = 0, cover = -1, white_ = 0;
  /* 무지개: 색종이 일곱 겹을 실로 매달았어요 */
  const bow = new THREE.Group(); {
    const k = new Kit(), arc = (r, w) => { const p = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI; p.push([Math.cos(a) * r, Math.sin(a) * r]); } for (let i = 40; i >= 0; i--) { const a = i / 40 * Math.PI; p.push([Math.cos(a) * (r - w), Math.sin(a) * (r - w)]); } return p; };
    ['#F0746A', '#F9A95C', '#FFDD6B', '#8FD27A', '#6FBCEB', '#6E8FDB', '#B08BE0'].forEach((c, i) => k.sheet(arc(17 - i * .82, .95), c, { t: .3, p: [0, 0, i * .06], bucket: 'glow', wobble: .03 })); [-8, 0, 8].forEach((x) => k.box(.06, 26, .02, '#E8DFF5', { p: [x, Math.sqrt(289 - x * x) + 13, -.1] }));
    const g = k.build({ cast: false, receive: false }); g.children.forEach((m) => { m.material = land.heaven.mats[Object.keys(MAT).find((n) => MAT[n] === m.material)].clone(); m.material.defines = { NO_BEND: '' }; }); bow.add(g); bow.position.set(-13, -15, -69); bow.visible = false; land.heaven.group.add(bow);
  }
  return {
    get cover() { return Math.max(0, cover); },
    /* air: weather.js의 skyNow() · pile: 쌓인 눈 · out: 지금 바깥이 보이는지 */
    /* dry: 0이면 비를 그려 주지 않아요 (겨울 섬, 열기구) */
    update(dt, clock, look, air, pile, out, dry = 1) {
      cover = cover < 0 ? pile : cover + (pile - cover) * Math.min(1, dt * .25); SNOW.x = out ? cover : 0; bow.visible = air.rainbow; if (!out) return;
      wet += ((air.sky === 'rain' ? dry : 0) - wet) * Math.min(1, dt * .8); white_ += ((air.sky === 'snow' ? 1 : 0) - white_) * Math.min(1, dt * .8);
      rain.visible = ring.visible = wet > .02; land.heaven.moon.visible = land.heaven.halo.visible = wet + white_ < .5;
      if (rain.visible) {
        const m = rain.instanceMatrix.array, n = Math.ceil(RAIN * wet), fast = still ? 5 : 17; rain.count = n;
        for (let i = 0; i < n; i++) { const d = drops[i]; d.y -= d.v * fast * dt; if (d.y < 0) { d.y += BOX[1]; d.x += 7.3; } const x = wrap(d.x - (BOX[1] - d.y) * .09, look.x, BOX[0]), z = wrap(d.z, look.z - 2, BOX[2]), j = i * 16; m[j] = m[j + 5] = m[j + 10] = m[j + 15] = 1; m[j + 12] = x; m[j + 13] = d.y + .3; m[j + 14] = z; }
        rain.instanceMatrix.needsUpdate = true;
        plops.forEach((p, i) => { p.t += dt * 2.4; if (p.t >= 1) { p.t = 0; p.x = look.x + (Math.random() - .5) * 30; p.z = look.z + 2 + (Math.random() - .5) * 22; } o.position.set(p.x, .15, p.z); o.rotation.set(0, 0, 0); const q = p.t < 1 ? (.4 + p.t * 1.1) * (1 - p.t * p.t) * wet : 0; o.scale.set(q, 1, q); o.updateMatrix(); ring.setMatrixAt(i, o.matrix); }); ring.instanceMatrix.needsUpdate = true;
      }
      if (white_ > .02 && !snow) { snow = new Snowfall(scene, few ? 190 : 340); snow.mesh.material.size = .19; } if (snow) { snow.mesh.visible = white_ > .02; snow.mesh.material.opacity = .92 * white_; if (snow.mesh.visible) snow.update(dt, clock, { x: look.x, z: look.z + 3 }); }
      const kind = !still && FALL[air.season] && (air.sky === 'sunny' || air.sky === 'cloudy') ? air.season : ''; fall.visible = !!kind;
      if (kind) {
        if (kind !== tinted) { tinted = kind; const c = new THREE.Color(); petals.forEach((p, i) => fall.setColorAt(i, c.set(FALL[kind][i % FALL[kind].length]))); fall.instanceColor.needsUpdate = true; }
        petals.forEach((p, i) => { p.y -= p.v * dt * .95; p.x += dt * (.7 + Math.sin(clock * .8 + p.ph) * .9); if (p.y < .1) p.y += BOX[1] - 4; o.position.set(wrap(p.x, look.x, BOX[0]), p.y, wrap(p.z, look.z + 2, BOX[2])); o.rotation.set(Math.sin(clock * 1.6 + p.ph) * 1.2, clock * p.v + p.ph, Math.cos(clock * 1.3 + p.ph)); o.scale.setScalar(kind === 'autumn' ? 1.35 : 1); o.updateMatrix(); fall.setMatrixAt(i, o.matrix); }); fall.instanceMatrix.needsUpdate = true;
      }
      comets.forEach((c) => { if (!air.meteor) { c.g.visible = false; return; } c.t += dt; if (c.t < 0) { c.g.visible = false; return; } if (!c.g.visible) { c.g.visible = true; c.x = -10 + Math.random() * 42; c.y = 3.5 + Math.random() * 4.5; c.v = 12 + Math.random() * 7; } const q = c.t / 1.25, k = Math.sin(Math.min(1, q) * Math.PI); c.g.position.set(c.x - c.v * c.t, c.y - c.v * c.t * .34, -65); c.a.material.opacity = k; c.b.material.opacity = k; c.b.rotation.z = c.t * 6; if (q >= 1) { c.g.visible = false; c.t = -.3 - Math.random() * 3.4; } });
      const glow = air.season === 'summer' && air.night && air.sky !== 'rain'; lights.forEach((m, i) => { m.visible = glow; if (!glow) return; const f = flies[i]; m.position.set(wrap(f.x + Math.sin(clock * .3 + f.ph) * 2, look.x, 30), .7 + f.y * .16 + Math.sin(clock * .9 + f.ph) * .3, wrap(f.z + Math.cos(clock * .26 + f.ph) * 2, look.z + 1, 20)); m.material.opacity = .95 * Math.max(0, Math.sin(clock * 1.5 * f.v + f.ph * 3)); });
    }
  };
}
