/* 바다로 내려가고 올라오는 장면: 물결이 화면을 덮고, 거북이 등에 업혀 깊은 바다를 지나가는 동안 다음 방을 만들어요 */
import { blob, fillInk, INK } from '../../js/villagers.js';
import { iconCanvas } from './icons.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (t) => { const q = clamp(t); return q * q * (3 - 2 * q); }, mix = (a, b, t) => a + (b - a) * t;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const blend = (a, b, t) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], t))).join()})`; };
const DEEP = [['#BDF1EE', '#6CCBE0'], ['#5DB8D8', '#3B8FC2'], ['#2F74AC', '#235A93'], ['#1F4E86', '#143766']];
const tone = (p, k) => { const q = clamp(p, 0, .999) * (DEEP.length - 1), i = Math.floor(q); return blend(DEEP[i][k], DEEP[i + 1][k], q - i); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* 옆모습 별주부: 몸통과 지느러미를 따로 그려 두고 저어요 */
let parts = null;
function paintTurtle() {
  if (parts) return parts; const body = canvas(520, 380), g = body.getContext('2d'), skin = '#8FC77E', fill = (d, c, w = 7) => fillInk(g, new Path2D(d), c, w); g.lineJoin = g.lineCap = 'round';
  fill('M70 250 L24 268 L66 282Z', skin); fill('M352 214 Q392 196 404 150 L446 176 Q428 244 372 262Z', skin); fill('M56 262 Q60 236 220 232 Q372 236 378 262 Q360 306 218 308 Q80 306 56 262Z', '#F3E1AE'); fill('M60 250 Q66 110 218 104 Q368 110 376 250 Q218 280 60 250Z', '#4E8F6E');
  [['M178 130 L258 130 L282 180 L254 226 L182 226 L154 180Z'], ['M150 138 L168 134 L142 180 L168 228 L112 222 L94 190Z'], ['M268 134 L288 140 L342 190 L324 222 L268 228 L294 180Z']].forEach(([d]) => fill(d, '#6DB387', 5));
  fillInk(g, blob(436, 142, 62, 58, 3), skin, 7); g.fillStyle = '#A8D890'; g.fill(blob(470, 164, 30, 24, 2)); fill('M380 96 Q384 46 428 44 Q470 48 474 92 Q426 76 380 96Z', '#2B2530', 6); fill('M380 76 L330 58 L322 78 L376 92Z', '#2B2530', 5); g.fillStyle = INK; g.fill(blob(450, 132, 10, 13, 2)); g.fillStyle = '#fff'; g.beginPath(); g.arc(453, 127, 4, 0, 7); g.fill(); g.fillStyle = 'rgba(247,150,175,.8)'; g.fill(blob(430, 164, 17, 10, 3)); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(new Path2D('M462 170 Q476 182 488 166')); g.strokeStyle = '#FFFDF6'; g.lineWidth = 6; g.stroke(new Path2D('M438 108 Q450 100 464 108 M466 186 Q468 206 456 220')); g.lineWidth = 7; g.stroke(new Path2D('M98 246 Q218 268 344 246'));
  const fin = canvas(150, 220), f = fin.getContext('2d'); f.lineJoin = 'round'; fillInk(f, new Path2D('M50 20 Q92 14 106 56 Q130 130 96 200 Q50 186 34 120 Q24 50 50 20Z'), skin, 7); f.fillStyle = '#A8D890'; [[72, 70, 11], [78, 110, 13], [78, 150, 10]].forEach(([x, y, r]) => f.fill(blob(x, y, r, r, x)));
  /* 스티커처럼 크림색 테두리: 그림을 둘레로 조금씩 밀어 찍고 색을 덮어요 */
  const rim = (src) => { const P = 16, c = canvas(src.width + P * 2, src.height + P * 2), q = c.getContext('2d'); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; q.drawImage(src, P + Math.cos(a) * 10, P + Math.sin(a) * 10); } q.globalCompositeOperation = 'source-in'; q.fillStyle = '#FFFDF6'; q.fillRect(0, 0, c.width, c.height); c.pad = P; return c; };
  return (parts = { body, fin, bodyRim: rim(body), finRim: rim(fin) });
}

/* 화면을 덮는 그림판: 위아래에 글 쪽지가 있고, 누르면 빨리 지나가요. rider: 캐릭터 그림 주소, onSize(너비, 높이, 화소 비율) */
export async function stage(rider, text, still, onSize) {
  const box = document.createElement('div'), c = document.createElement('canvas'), title = document.createElement('b'), depth = document.createElement('b'); box.className = 'dive'; box.setAttribute('role', 'status'); title.textContent = text; depth.setAttribute('aria-hidden', 'true'); box.append(c, title, depth); document.body.append(box);
  const img = new Image(); img.src = rider; await Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 400))]);
  const size = () => { const q = Math.min(devicePixelRatio || 1, 1.5); c.width = innerWidth * q; c.height = innerHeight * q; onSize(innerWidth, innerHeight, q); }; size(); addEventListener('resize', size);
  let hurry = 1; box.addEventListener('pointerdown', () => { hurry = 3; });
  const st = { box, g: c.getContext('2d'), img, title, depth, time: 0, close() { box.remove(); removeEventListener('resize', size); } };
  const play = (sec, fn) => new Promise((done) => { let t = 0, last = performance.now(); const step = (now) => { const dt = Math.min(.05, (now - last) / 1000) * hurry; last = now; t += dt; if (!still) st.time += dt; fn(clamp(t / sec), dt); if (t < sec) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
  /* 화면이 가려져 있으면 그리기가 멈추니까, 그때는 기다리지 않고 지나가요 */
  st.go = (sec, fn) => Promise.race([play(sec, fn), new Promise((r) => setTimeout(r, sec * 1000 + 2500))]); return st;
}

/* during: 물결이 화면을 다 덮은 다음에 불러요 (무거운 일은 여기서). rider: 등에 탄 캐릭터 그림 */
export async function dive({ down = true, rider, text, during, audio, still, fish = [] }) {
  let W = 0, H = 0, q = 1; const st = await stage(rider, text, still, (w, h, r) => { W = w; H = h; q = r; }), { box, g, img, depth, go } = st, { body, fin, bodyRim, finRim } = paintTurtle(), pics = fish.map((id) => iconCanvas(id));
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), bubbles = Array.from({ length: 46 }, () => ({ x: rnd(), y: rnd(), r: 3 + rnd() * 13, v: .25 + rnd() * .5, ph: rnd() * 6 })), school = pics.length ? Array.from({ length: 13 }, (_, i) => ({ p: pics[i % pics.length], x: rnd(), y: rnd() * 1.3, s: 44 + rnd() * 46, v: (.03 + rnd() * .06) * (i % 2 ? 1 : -1), z: .55 + rnd() * .6 })) : [];
  const edgeY = (L, x, t, i) => L + Math.sin(x * .012 + t * 2.4 + i * 1.7) * 16 + Math.sin(x * .031 - t * 1.6 + i) * 7;
  /* 한쪽이 물결 모양인 종이: side 1이면 아래쪽, -1이면 위쪽을 채워요 */
  const region = (L, t, i, side) => { const p = new Path2D(); p.moveTo(-40, side > 0 ? H + 60 : -60); for (let x = -40; x <= W + 40; x += 16) p.lineTo(x, edgeY(L, x, t, i)); p.lineTo(W + 40, side > 0 ? H + 60 : -60); p.closePath(); return p; };
  const cliff = (side, layer, scroll) => { const p = new Path2D(), base = Math.min(W * .3, 300) * (1 - layer * .27), x0 = side < 0 ? -30 : W + 30; p.moveTo(x0, -30); for (let y = -30; y <= H + 30; y += 18) { const u = (y + scroll * (1.5 - layer * .35)) * .008 + layer * 9 + side * 3, e = base * (.62 + .3 * Math.sin(u) + .17 * Math.sin(u * 2.3 + 1) + .07 * Math.sin(u * 6.1)); p.lineTo(side < 0 ? e : W - e, y); } p.lineTo(x0, H + 30); p.closePath(); return p; };
  function water(p, t, scroll) {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, tone(p, 0)); bg.addColorStop(1, tone(p, 1)); g.fillStyle = bg; g.fillRect(-40, -60, W + 80, H + 120);
    const light = clamp(1 - p * 1.25); if (light > 0) for (let i = 0; i < 6; i++) { const x = W * (.1 + i * .17) + Math.sin(t * .6 + i) * 26, w = 46 + i % 3 * 30; g.fillStyle = `rgba(255,255,255,${(.16 * light * (.6 + .4 * Math.sin(t + i * 2))).toFixed(3)})`; g.beginPath(); g.moveTo(x, -20); g.lineTo(x + w, -20); g.lineTo(x + w * 2.4 - 130, H + 20); g.lineTo(x - 190, H + 20); g.fill(); }
    for (let l = 2; l >= 0; l--) [-1, 1].forEach((s) => { const e = cliff(s, l, scroll); g.save(); g.shadowColor = 'rgba(10,30,60,.35)'; g.shadowBlur = 14 * q; g.shadowOffsetX = -s * 5 * q; g.fillStyle = blend(['#7FB7C9', '#5D9DBB', '#8FC9D6'][l], ['#1B3C69', '#22497A', '#2B598C'][l], clamp(p * 1.05)); g.fill(e); g.restore(); g.strokeStyle = `rgba(255,253,246,${.85 - p * .3})`; g.lineWidth = 3.4; g.stroke(e); g.save(); g.translate(s * 17, 0); g.setLineDash([13, 11]); g.lineWidth = 2.2; g.strokeStyle = `rgba(255,253,246,${.5 - p * .2})`; g.stroke(e); g.restore(); });
    school.forEach((f) => { const x = ((f.x + t * f.v) % 1.3 + 1.3) % 1.3 * W * 1.1 - W * .18, y = (((f.y * H * 1.3 - scroll * f.z) % (H * 1.35)) + H * 1.35) % (H * 1.35) - H * .16; g.save(); g.translate(x, y); if (f.v > 0) g.scale(-1, 1); g.rotate(Math.sin(t * 2 + f.x * 9) * .07); g.drawImage(f.p, -f.s / 2, -f.s / 2, f.s, f.s); g.restore(); });
    const k = clamp(Math.min(W / 800, H / 860), .42, .92), bob = Math.sin(t * 2.3), cx = W / 2, cy = H * .55 + bob * 10;
    g.save(); g.translate(cx, cy); g.scale(k, k); g.rotate((down ? .13 : -.15) + bob * .035); g.translate(-218, -190);
    const flap = (x, y, s, a, pic = fin) => { const d = pic.pad || 0; g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.drawImage(pic, -68 - d, -24 - d); g.restore(); }, beat = Math.sin(t * 4.2), FINS = [[320, 250, .8, .5 + beat * .5], [118, 252, .62, .75 + beat * .35], [296, 262, 1, .25 - beat * .62], [104, 262, .78, .55 - beat * .42]];
    g.save(); g.shadowColor = 'rgba(15,45,80,.35)'; g.shadowBlur = 10 * q; g.shadowOffsetY = 7 * q; FINS.forEach((f) => flap(...f, finRim)); g.drawImage(bodyRim, -bodyRim.pad, -bodyRim.pad); g.restore(); flap(...FINS[0]); flap(...FINS[1]);
    if (img.naturalWidth) { const h = 232, w = h * img.naturalWidth / img.naturalHeight; g.save(); g.translate(206, 138); g.rotate(-.05 + bob * .04); g.drawImage(img, -w / 2, -h, w, h); g.restore(); }
    g.drawImage(body, 0, 0); flap(...FINS[2]); flap(...FINS[3]); g.restore();
    bubbles.forEach((b) => { const y = (((b.y * H * 1.2 - t * b.v * 130 - scroll * b.v * (down ? 1.1 : .3)) % (H * 1.2)) + H * 1.2) % (H * 1.2) - H * .1, x = b.x * W + Math.sin(t * 1.6 + b.ph) * 14; g.beginPath(); g.arc(x, y, b.r, 0, 7); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); g.beginPath(); g.arc(x - b.r * .32, y - b.r * .34, b.r * .22, 0, 7); g.fillStyle = '#fff'; g.fill(); });
  }
  const WAVES = ['#D9F5F4', '#9FE0E8', '#67C1DC', '#3F9CC8'];
  /* k: 0~1 덮인 정도 · side: 물이 아래쪽(1)에 있는지 위쪽(-1)에 있는지 */
  function draw(k, side, p, t, scroll) {
    g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); if (k >= 1) { water(p, t, scroll); return; }
    const at = (i) => { const u = k * 1.3 - i * .075; return side > 0 ? mix(H + 70, -90, u) : mix(-70, H + 90, u); }; WAVES.forEach((col, i) => { const e = region(at(i), t, i, side); g.save(); g.shadowColor = 'rgba(20,50,80,.3)'; g.shadowBlur = 12 * q; g.fillStyle = col; g.fill(e); g.restore(); g.strokeStyle = '#FFFDF6'; g.lineWidth = 5; g.stroke(e); }); const e = region(at(4), t, 4, side); g.save(); g.clip(e); water(p, t, scroll); g.restore(); g.strokeStyle = '#FFFDF6'; g.lineWidth = 5; g.stroke(e);
  }
  const from = down ? 0 : 1, to = down ? 1 : 0, IN = still ? .25 : 1.05, GO = still ? .9 : 4.3, OUT = still ? .3 : 1.15; let scroll = 0;
  audio.splash(); await go(IN, (u) => draw(smooth(u) * .999, down ? 1 : -1, from, st.time, 0)); draw(1, 1, from, st.time, 0); box.classList.add('on'); await new Promise((r) => setTimeout(r, 40));
  try { await during(); } catch (e) { console.error(e); }
  let gurgle = 0; await go(GO, (u, dt) => { const s = smooth(u), v = (down ? 1 : -1) * Math.sin(Math.PI * clamp(.12 + u * .8)) * 560; if (!still) scroll += v * dt; if (st.time > gurgle) { gurgle = st.time + .5 + Math.random() * .5; audio.bubble(); } const p = mix(from, to, s); draw(1, 1, p, st.time, scroll); depth.textContent = `바닷속 ${Math.round(p * 1000)} m`; });
  box.classList.remove('on'); audio.splash(); const end = go(OUT, (u) => draw((1 - smooth(u)) * .999, down ? -1 : 1, to, st.time, scroll)); end.then(st.close);
  return { done: end };
}
