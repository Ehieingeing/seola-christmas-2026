/* 망원경으로 별자리 잇기. 그림 카드를 보고 별과 별을 이으면 별자리가 나타나요 (별자리는 signs.js)
   끌어서 이어도 되고, 별 하나를 누르고 다음 별을 눌러도 돼요. 저녁에는 지금 계절, 자정이 지나면 다음 계절의 별자리가 떠요 */
import { ITEMS } from './data.js';
import { SIGNS, NEXT_SEASON, chart } from './signs.js';
import { SEASON_NAME } from './season.js';
import { icon } from './icons.js';
import { el, btn } from './panels.js';
import { skyNow, clearLeft } from './weather.js';

/* 실제로 빛깔이 뚜렷한 별 */
const TINT = { 'z-ori:0': '#FFB48A', 'z-ori:7': '#CFE3FF', 'z-sco:4': '#FF9C86', 'z-tau:5': '#FFBE8A', 'z-boo:0': '#FFC78C', 'z-gem:4': '#FFDDAE', 'z-aur:0': '#FFEFAE', 'z-lyr:0': '#DCEBFF', 'z-cma:0': '#E4F0FF', 'z-vir:0': '#CFE0FF', 'z-aql:3': '#F2F6FF', 'z-cyg:0': '#EAF2FF', 'z-leo:0': '#DCE9FF' };
const clamp = (v, a, b) => Math.min(Math.max(v, a), b), TAU = Math.PI * 2, rand = Math.random;
export const seasonUp = (air) => (air.night && air.hour < 12 ? NEXT_SEASON[air.season] : air.season);
export const signsUp = (air) => Object.keys(SIGNS).filter((id) => SIGNS[id].season === seasonUp(air));

export function createStargaze({ audio, has, onDone, onOn }) {
  const box = el('section', 'gaze'), cv = el('canvas'), g = cv.getContext('2d'), title = el('b'), sub = el('span'), dots = el('div', 'gaze-dots'), open30 = el('em', 'gaze-left'), card = el('canvas', 'gaze-card'), done = el('div', 'gaze-done');
  const quit = btn('그만 보기', 'plain', () => stop()), help = btn('힌트', 'yellow', () => hint()); help.classList.add('gaze-help');
  box.hidden = true; box.setAttribute('aria-label', '별자리 잇기'); cv.setAttribute('aria-label', '별을 눌러서 그림 카드와 같은 모양으로 이어요'); done.hidden = true; done.setAttribute('aria-live', 'polite');
  box.append(cv, el('div', 'gaze-top', title, sub, open30, dots), card, quit, help, done); document.body.append(box);
  let G = null, W = 0, H = 0, R = 1, cx = 0, cy = 0, back = null;

  const starPath = (q, x, y, r, a = 0, n = 5, inner = .46) => { q.beginPath(); for (let i = 0; i < n * 2; i++) { const t = -Math.PI / 2 + a + i * Math.PI / n, k = i % 2 ? r * inner : r; q.lineTo(x + Math.cos(t) * k, y + Math.sin(t) * k); } q.closePath(); };
  /* 다 이으면 이야기 카드에 가리지 않게 별자리가 위로 작아지며 올라가요 */
  const lift = () => { const q = G && G.end ? Math.min(1, Math.max(0, (G.end - .35) / .6)) : 0; return q * q * (3 - 2 * q); };
  const at = (s) => { const q = lift(), r = R * (1 - q * G.small); return [cx + s.x * r, cy - q * (R - r) - s.y * r]; }, key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

  /* ---------- 하늘: 종이를 겹겹이 붙인 은하수와 소나무 숲 ---------- */
  function backdrop() {
    back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height; const q = back.getContext('2d'), r = cv.width / W; q.scale(r, r); const sky = q.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#161D4A'); sky.addColorStop(.62, '#2A3676'); sky.addColorStop(1, '#4E5BA4'); q.fillStyle = sky; q.fillRect(0, 0, W, H);
    [['rgba(120,136,214,.16)', .34, 0], ['rgba(150,164,232,.15)', .22, 2], ['rgba(190,200,250,.13)', .12, 4]].forEach(([c, w, p]) => { q.save(); q.translate(W / 2, H * .45); q.rotate(-.55); q.fillStyle = c; q.beginPath(); const L = Math.hypot(W, H), T = Math.min(W, H) * w; const N = 220, wave = (i, a, b) => 1 + .2 * Math.sin(i * a + p) + .09 * Math.sin(i * b + p * 2) + .03 * Math.sin(i * b * 2.7); for (let i = 0; i <= N; i++) q.lineTo(-L + i / N * 2 * L, -T * wave(i, .16, .41)); for (let i = N; i >= 0; i--) q.lineTo(-L + i / N * 2 * L, T * wave(i, .21, .37)); q.fill(); q.restore(); });
    for (let i = 0, n = Math.round(W * H / 5200); i < n; i++) { q.globalAlpha = .25 + rand() * .5; q.fillStyle = i % 7 ? '#E6ECFF' : '#FFE9B0'; q.beginPath(); q.arc(rand() * W, rand() * H, .5 + rand() * 1.1, 0, TAU); q.fill(); } q.globalAlpha = 1;
    const u = clamp(Math.min(W, H) / 9, 44, 90); [['#26356B', .62, 1.15], ['#1B274F', .3, 1]].forEach(([c, up, s], row) => { for (let x = -u; x < W + u; x += u * .74) { const k = .8 + Math.abs(Math.sin(x * 1.7 + row * 4)) * .6, h = u * 1.5 * k * s, b = H + u * (.5 - up); q.save(); q.shadowColor = 'rgba(8,12,40,.5)'; q.shadowBlur = 8; q.shadowOffsetY = 3; q.fillStyle = c; q.beginPath(); [[.5, 0], [.28, .36], [.38, .36], [.17, .68], [.25, .68], [0, 1]].forEach(([a, t]) => q.lineTo(x + a * u, b - t * h)); [[-.25, .68], [-.17, .68], [-.38, .36], [-.28, .36], [-.5, 0]].forEach(([a, t]) => q.lineTo(x + a * u, b - t * h)); q.closePath(); q.fill(); q.restore(); } });
  }
  function fit() { G.small = innerHeight < 480 ? .2 : innerHeight < 820 ? .42 : .34; W = innerWidth; H = innerHeight; const r = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * r); cv.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0); const top = H < 480 ? 40 : W < 620 ? 158 : 138, low = H < 480 ? 28 : 150; R = Math.min(W * (W < 620 ? .41 : .34), (H - top - low) / 2); cx = W / 2 + (H < 480 ? Math.min(0, W * .32 - 170) * -1 : 0); cy = top + (H - top - low) / 2; backdrop(); }
  addEventListener('resize', () => { if (G) fit(); });

  /* ---------- 별자리 한 장 ---------- */
  function deal(id) {
    const s = SIGNS[id], tilt = (rand() - .5) * .36, c = Math.cos(tilt), n = Math.sin(tilt), stars = chart(s.stars).map(([x, y], i) => ({ x: x * c - y * n, y: x * n + y * c, m: s.stars[i][2], c: TINT[`${id}:${i}`] || ['#FFF8E2', '#F1F5FF', '#FFF1CF'][i % 3], p: rand() * 6, real: true, hue: !!TINT[`${id}:${i}`] }));
    /* 헷갈리라고 섞어 둔 별 */
    for (let i = 0, t = 0; i < 11 && t < 400; t++) { const x = (rand() - .5) * 2.5, y = (rand() - .5) * 2.3; if (stars.some((q) => Math.hypot(q.x - x, q.y - y) < .26)) continue; stars.push({ x, y, m: 3.2 + rand() * 1.4, c: '#E9EEFF', p: rand() * 6 }); i++; }
    Object.assign(G, { id, stars, need: new Set(s.lines.map(([a, b]) => key(a, b))), got: new Map(), from: -1, to: null, bad: [], miss: 0, tip: null, end: 0, shown: false }); done.hidden = true; help.hidden = false; box.classList.remove('ok'); label(); picture();
  }
  /* 폭죽으로 연 하늘이면 몇 분 남았는지 */
  const openFor = () => { const n = skyNow(), ms = n.night && n.sky !== 'sunny' ? clearLeft() : 0, t = ms ? `폭죽으로 연 하늘 · ${Math.ceil(ms / 60e3)}분 남음` : ''; if (open30.textContent !== t) open30.textContent = t; open30.hidden = !t; };
  function label() { openFor(); const s = SIGNS[G.id]; title.textContent = s.name; sub.textContent = G.end ? s.note : `${SEASON_NAME[s.season]} 밤하늘 · ${G.got.size} / ${G.need.size}`; dots.replaceChildren(...G.list.map((id) => { const b = el('button', `${id === G.id ? 'on' : ''}${has(id) ? ' has' : ''}`, has(id) ? '★' : '☆'); b.type = 'button'; b.title = has(id) ? SIGNS[id].name : '아직 못 이은 별자리'; b.setAttribute('aria-label', SIGNS[id].name); b.addEventListener('click', () => { if (id === G.id && !G.end) return; audio.paper(); deal(id); }); return b; })); }
  /* 보고 이을 그림 카드 */
  function picture() {
    const r = 2, w = 118, q = card.getContext('2d'), p = chart(SIGNS[G.id].stars).map(([x, y]) => [w / 2 + x * 44, w / 2 - y * 44]); card.width = card.height = w * r; q.scale(r, r); q.lineCap = 'round'; q.strokeStyle = '#C98A1E'; q.lineWidth = 2.4; SIGNS[G.id].lines.forEach(([a, b]) => { q.beginPath(); q.moveTo(...p[a]); q.lineTo(...p[b]); q.stroke(); }); p.forEach(([x, y], i) => { q.fillStyle = '#4B5AA8'; starPath(q, x, y, 6.6 - SIGNS[G.id].stars[i][2] * .6); q.fill(); });
  }
  function hint() { if (!G || G.end || G.blast) return; const left = SIGNS[G.id].lines.filter(([a, b]) => !G.got.has(key(a, b))), l = left.find(([a, b]) => a === G.from || b === G.from) || left[0]; if (l) { G.tip = { l, t: 0 }; audio.blip(700); } }

  /* ---------- 잇기 ---------- */
  function pickStar(x, y, far) { let best = -1, near = 99; G.stars.forEach((s, i) => { const [a, b] = at(s); let d = Math.hypot(a - x, b - y); if (d > far) return; if (G.from >= 0 && i !== G.from && G.need.has(key(G.from, i)) && !G.got.has(key(G.from, i))) d -= 14; if (G.from < 0 && !s.real) d += 6; if (d < near) { near = d; best = i; } }); return best; }
  function link(a, b) {
    const k = key(a, b); if (G.got.has(k)) return true; if (!G.need.has(k)) { G.bad.push({ a, b, t: 0 }); G.miss++; audio.nibble(); if (G.miss % 3 === 0) hint(); return false; }
    G.got.set(k, { a, b, t: 0 }); if (G.tip && key(...G.tip.l) === k) G.tip = null; audio.melody(['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'][Math.min(7, Math.floor(G.got.size / G.need.size * 7.9))] + ':1', .18, 'triangle', .26); [a, b].forEach((i) => { G.stars[i].hit = 1; }); if (G.got.size === G.need.size) finish(); label(); return true;
  }
  const spot = (e) => [e.clientX, e.clientY], reach = () => clamp(R * .13, 24, 40);
  cv.addEventListener('pointerdown', (e) => { if (G && G.blast) { sweep(); return; } if (!G || G.end) return; e.preventDefault(); const [x, y] = spot(e), i = pickStar(x, y, reach()); cv.setPointerCapture(e.pointerId); G.drag = { x, y, moved: false }; G.to = [x, y]; if (i < 0) { G.from = -1; return; } if (G.from >= 0 && G.from !== i) { const ok = link(G.from, i); if (!G || G.end) return; G.from = ok ? i : -1; if (!ok) G.drag = null; return; } G.drag.again = G.from === i; G.from = i; G.stars[i].hit = 1; audio.blip(900); });
  cv.addEventListener('pointermove', (e) => { if (!G || G.end || G.blast) return; const [x, y] = spot(e); G.to = [x, y]; const d = G.drag; if (!d || G.from < 0) return; if (Math.hypot(x - d.x, y - d.y) > 9) d.moved = true; if (!d.moved) return; const i = pickStar(x, y, reach() * .72); if (i < 0) { d.last = -1; return; } if (i === G.from || i === d.last) return; if (!G.stars[i].real && G.need.size - G.got.size) { const [a, b] = at(G.stars[i]); if (Math.hypot(a - x, b - y) > 13) return; } const ok = link(G.from, i); if (!G || G.end) return; if (ok) { G.from = i; d.last = -1; } else { G.from = -1; G.drag = null; } });
  const up = () => { if (!G) return; const d = G.drag; G.drag = null; if (d && (d.moved || d.again)) G.from = -1; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', (e) => { if (!G) return; if (e.code === 'Escape') { e.preventDefault(); stop(); } if (e.code === 'KeyH') hint(); });

  function finish() { G.end = .001; G.from = -1; G.drag = null; help.hidden = true; box.classList.add('ok'); G.gift = onDone(G.id); setTimeout(() => audio.fanfare(), 260); }
  function result() {
    const s = SIGNS[G.id], left = G.list.filter((id) => !has(id)), next = left[0] || G.list[(G.list.indexOf(G.id) + 1) % G.list.length]; G.shown = true; label();
    done.replaceChildren(el('em', '', G.gift.first ? '새 별자리!' : '다시 만난 별자리'), el('b', '', s.name), el('p', '', s.story), G.gift.dust ? el('span', 'gaze-gift', icon('stardust', 30), `${ITEMS.stardust.name} ${G.gift.dust}개를 받았어요`) : el('span', 'gaze-gift', G.gift.first === false ? '오늘 밤의 별 조각은 이미 받았어요' : ''), el('div', 'btns', btn(left.length ? '다음 별자리' : '한 번 더 잇기', 'green', () => { audio.paper(); deal(next); }), btn('그만 보기', 'plain', () => stop()))); done.hidden = false;
  }

  /* ---------- 구름 걷기: 별을 덮은 종이구름이 폭죽에 놀라 달아나요 (skyfire.js) ---------- */
  const COVER = { cloudy: ['#8792C4', '#A5B0DA', '#C9D2EE'], rain: ['#5F6C9E', '#7986B6', '#9BA8D0'], snow: ['#98A6D2', '#BCC8E8', '#E3EAF8'] }, FIRE = [['#FFE27A', '#FFF6CC'], ['#F58FB0', '#FFD3DF'], ['#8ACBF1', '#DDF1FF'], ['#9BE0B0', '#E3F9E6'], ['#FFB48A', '#FFE6D2'], ['#D9C8FF', '#F4EEFF']];
  /* 색종이를 세 겹 붙인 구름 한 장 */
  function puff(cols, v) {
    const c = document.createElement('canvas'), q = c.getContext('2d'), w = c.width = 440, h = c.height = 250, B = [[[-120, 26, 62], [-58, -18, 74], [26, -34, 82], [104, 6, 66], [-20, 40, 62], [62, 42, 60], [142, 38, 46], [-160, 46, 38]], [[-132, 22, 54], [-76, -6, 66], [-6, -38, 80], [70, -22, 72], [132, 22, 54], [0, 40, 60], [-62, 42, 54], [66, 42, 58]], [[-104, 10, 70], [-22, -24, 84], [68, -16, 70], [122, 24, 58], [-150, 36, 44], [10, 42, 60], [-56, 44, 54]]][v % 3];
    const lay = (dx, dy, s, add, color, blur) => { q.save(); q.shadowColor = 'rgba(12,16,56,.42)'; q.shadowBlur = blur; q.shadowOffsetY = blur * .5; q.fillStyle = color; q.beginPath(); B.forEach(([x, y, r]) => { const a = w / 2 + x * s + dx, b = h / 2 + 8 + y * s + dy; q.moveTo(a + r * s + add, b); q.arc(a, b, r * s + add, 0, TAU); }); q.fill(); q.restore(); };
    lay(0, 0, 1, 4, '#F7F8FF', 10); lay(0, 0, 1, 0, cols[0], 0); lay(-4, -10, .86, 0, cols[1], 7); lay(-8, -20, .66, 0, cols[2], 7); return c;
  }
  function gather(sky) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, art = [0, 1, 2].map((v) => puff(COVER[sky] || COVER.cloudy, v)), w = clamp(Math.min(W, H) * .7, 250, 480), h = w * 250 / 440, low = H - clamp(Math.min(W, H) / 9, 44, 90) * 1.3, list = [];
    for (let y = -h * .2, row = 0; y < low; y += h * .52, row++) for (let x = (row % 2) * w * .28 - w * .1; x < W + w * .4; x += w * .56) list.push({ x: x + (rand() - .5) * w * .1, y: y + (rand() - .5) * h * .14, vx: 0, vy: 0, a: (rand() - .5) * .1, va: 0, s: .92 + rand() * .22, p: rand() * 6, v: art[Math.floor(rand() * 3)], go: 0, thread: rand() < .3 });
    list.sort((a, b) => a.y + rand() * h - b.y - rand() * h);
    const up = (t, x, y, last) => ({ t, x: W * x, y: H * y, last, c: FIRE[Math.floor(rand() * 6)], shot: false, done: false }), shots = calm ? [up(.1, .5, .38, true)] : [up(.55, .34, .4), up(1.25, .68, .3), up(1.9, .5, .52), up(2.5, .22, .26), up(2.62, .8, .44), up(2.78, .5, .32, true)];
    const drops = sky === 'cloudy' || calm ? [] : Array.from({ length: Math.round(clamp(W * H / 9000, 40, 130)) }, () => ({ x: rand() * W, y: rand() * H, v: sky === 'snow' ? 40 + rand() * 50 : 420 + rand() * 160, r: 2 + rand() * 3, p: rand() * 6 }));
    return { t: 0, end: calm ? 1.5 : 4.9, calm, w, h, list, shots, sparks: [], flash: [], drops, wet: sky === 'rain' };
  }
  function burst(b, s) {
    s.done = true; audio.boom(); b.flash.push({ x: s.x, y: s.y, t: 0, c: s.c[1] }); const n = b.calm ? 24 : s.last ? 84 : 54, far = Math.min(W, H) * (s.last ? .5 : .36);
    for (let i = 0; i < n; i++) { const a = i / n * TAU + rand() * .1, v = far * (i % 3 ? 1 : .62) * (1.5 + rand() * .25); b.sparks.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 1.1 + rand() * .6, c: s.c[i % 2], r: clamp(Math.min(W, H) / 90, 5, 9) * (.8 + rand() * .9), a: rand() * 6, star: i % 2 }); }
    b.list.forEach((c) => { const dx = c.x - s.x, dy = c.y - s.y, d = Math.hypot(dx, dy) || 1, near = Math.max(0, 1 - d / (far * 1.9)), push = s.last ? 520 + near * 700 : near * 520; if (!push) return; c.vx += dx / d * push * (1 + rand() * .2); c.vy += dy / d * push * .62; c.va += (dx > 0 ? 1 : -1) * near * 1.1; if (s.last) c.go = 1; });
  }
  const sweep = () => { const b = G.blast; if (b.t < b.end - .5) { b.shots.forEach((s) => { if (!s.done) { s.shot = s.done = true; } }); b.list.forEach((c) => { c.go = 1; c.vx += (c.x > W / 2 ? 1 : -1) * 900; }); b.t = b.end - .5; } };
  function blast(dt) {
    const b = G.blast; b.t += dt; const fade = clamp((b.end - b.t) / .45, 0, 1);
    b.flash = b.flash.filter((f) => (f.t += dt) < .5); b.flash.forEach((f) => { const r = Math.min(W, H) * (.25 + f.t), q = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); g.globalAlpha = 1 - f.t / .5; q.addColorStop(0, f.c); q.addColorStop(.35, `${f.c}66`); q.addColorStop(1, `${f.c}00`); g.fillStyle = q; g.beginPath(); g.arc(f.x, f.y, r, 0, TAU); g.fill(); g.globalAlpha = 1; });
    b.list.forEach((c) => {
      const slow = Math.exp(-dt * (c.go ? .5 : 2.2)); c.vx *= slow; c.vy *= slow; c.va *= Math.exp(-dt * 2); if (c.go) c.vx += (c.x > W / 2 ? 1 : -1) * dt * 620; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; if (c.x < -b.w || c.x > W + b.w || c.y < -b.h * 1.4 || c.y > H + b.h) return;
      const sway = Math.sin(G.t * 1.1 + c.p), w = b.w * c.s, h = b.h * c.s; g.save(); g.globalAlpha = b.calm ? fade : Math.min(1, fade * 1.6); g.translate(c.x + sway * 4, c.y); if (c.thread) { g.strokeStyle = 'rgba(255,253,246,.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-sway * 4, -c.y - 4); g.lineTo(0, -h * .3); g.stroke(); } g.rotate(c.a + sway * .012); g.drawImage(c.v, -w / 2, -h / 2, w, h); g.restore();
    });
    const wet = clamp(1 - b.t / 2.4, 0, 1); if (wet && b.drops.length) { g.globalAlpha = wet * .9; b.drops.forEach((d) => { d.y += d.v * dt; if (d.y > H + 10) { d.y = -10; d.x = rand() * W; } if (b.wet) { g.strokeStyle = '#A9D2F7'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - 3, d.y + 16); g.stroke(); } else { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(d.x + Math.sin(G.t + d.p) * 12, d.y, d.r, 0, TAU); g.fill(); } }); g.globalAlpha = 1; }
    b.shots.forEach((s) => {
      if (s.done || b.t < s.t) return; if (!s.shot) { s.shot = true; audio.puff(); } const q = clamp((b.t - s.t) / .55, 0, 1), up_ = 1 - (1 - q) * (1 - q), x = s.x + (W / 2 - s.x) * .25 * (1 - up_), y = H + (s.y - H) * up_; if (q >= 1) { burst(b, s); return; }
      const t = g.createLinearGradient(0, y, 0, y + 90); t.addColorStop(0, '#FFF3C4'); t.addColorStop(1, 'rgba(255,226,122,0)'); g.strokeStyle = t; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (W / 2 - s.x) * .03, y + 90); g.stroke(); g.fillStyle = s.c[0]; starPath(g, x, y, 12, b.t * 9); g.strokeStyle = '#FFFDF6'; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(); g.fill();
    });
    b.sparks = b.sparks.filter((k) => (k.t += dt) < k.life); b.sparks.forEach((k) => { const f = Math.exp(-dt * 2.6); k.vx *= f; k.vy = k.vy * f + 120 * dt; k.x += k.vx * dt; k.y += k.vy * dt; const q = 1 - k.t / k.life; g.globalAlpha = Math.min(1, q * 2); g.fillStyle = k.c; if (k.star) { starPath(g, k.x, k.y, k.r * (.6 + q * .6), k.a + k.t * 4); g.fill(); } else { g.save(); g.translate(k.x, k.y); g.rotate(k.a + k.t * 6); g.fillRect(-k.r * .7, -k.r * .3, k.r * 1.4, k.r * .6); g.restore(); } }); g.globalAlpha = 1;
    if (b.t > .4 && b.t < b.end - 1) { g.globalAlpha = .85; g.font = '400 19px "Single Day"'; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,26,70,.75)'; g.fillStyle = '#FFFDF6'; g.strokeText('누르면 넘어가요', W / 2, H - 24); g.fillText('누르면 넘어가요', W / 2, H - 24); g.globalAlpha = 1; }
    if (b.t >= b.end) { G.blast = null; box.classList.remove('boom'); deal(G.first); audio.melody('G5:1 C6:1 E6:2', .12, 'triangle', .26); }
  }

  /* ---------- 매 프레임 ---------- */
  function line(a, b, color, w, t = 1, sag = 0, alpha = 1) { const [x0, y0] = a, [x1, y1] = b, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; g.save(); g.globalAlpha = alpha; g.lineCap = 'round'; g.shadowColor = 'rgba(6,10,40,.6)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x) / 2, (y0 + y) / 2 + sag, x, y); g.stroke(); g.restore(); }
  function frame(dt) {
    if (!G) return; G.t += dt; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); g.restore();
    if (G.meteor) { G.fall -= dt; if (G.fall <= 0) { G.fall = .35 + rand() * 1.3; G.falls.push({ x: rand() * W * 1.2, y: -20 + rand() * H * .35, v: 420 + rand() * 340, l: 60 + rand() * 90, t: 0 }); } G.falls.forEach((f) => { f.t += dt; const q = Math.min(1, f.t / .9), x = f.x - f.v * f.t * .8, y = f.y + f.v * f.t * .5, a = Math.sin(q * Math.PI); const s = g.createLinearGradient(x, y, x + f.l * .85, y - f.l * .53); s.addColorStop(0, `rgba(255,243,200,${a})`); s.addColorStop(1, 'rgba(255,243,200,0)'); g.strokeStyle = s; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + f.l * .85, y - f.l * .53); g.stroke(); g.fillStyle = `rgba(255,250,230,${a})`; starPath(g, x, y, 6, f.t * 5); g.fill(); }); G.falls = G.falls.filter((f) => f.t < .9); }
    if (G.blast) { blast(dt); return; } if ((G.left = (G.left || 0) - dt) < 0) { G.left = 5; openFor(); }
    if (G.end) { G.end += dt; if (G.end > .95 && !G.shown) result(); } const win = G.end ? Math.min(1, G.end / .8) : 0;
    G.got.forEach((l) => { l.t = Math.min(1, l.t + dt * 5); const a = at(G.stars[l.a]), b = at(G.stars[l.b]); if (win) line(a, b, `rgba(255,226,122,${.34 * win})`, 13); line(a, b, '#FFE27A', 4.5, l.t); });
    G.bad = G.bad.filter((l) => (l.t += dt) < .6); G.bad.forEach((l) => line(at(G.stars[l.a]), at(G.stars[l.b]), '#F58FA0', 4, 1, l.t * l.t * 160, 1 - l.t / .6));
    if (G.tip) { G.tip.t += dt; if (G.tip.t > 3.2) G.tip = null; else { g.setLineDash([3, 11]); line(at(G.stars[G.tip.l[0]]), at(G.stars[G.tip.l[1]]), '#BFE3FF', 4, 1, 0, .5 + .5 * Math.sin(G.tip.t * 7)); g.setLineDash([]); } }
    if (G.from >= 0 && G.to && (G.drag || matchMedia('(hover: hover)').matches)) line(at(G.stars[G.from]), G.to, 'rgba(255,226,122,.7)', 3.5);
    G.stars.forEach((s, i) => {
      const [x, y] = at(s), on = [...G.got.values()].some((l) => l.a === i || l.b === i); s.hit = Math.max(0, (s.hit || 0) - dt * 2.5); const r = clamp(14.5 - s.m * 2.1, 5.5, 17) * clamp(R / 250, .72, 1.15) * (1 - lift() * .2) * (1 + Math.sin(G.t * 2.2 + s.p) * .07 + s.hit * .5 + (on ? .12 : 0)) * (G.end && !s.real ? 1 - win * .65 : 1);
      if (i === G.from || on && win) { const h = g.createRadialGradient(x, y, 0, x, y, r * 3); h.addColorStop(0, 'rgba(255,236,160,.6)'); h.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = h; g.beginPath(); g.arc(x, y, r * 3, 0, TAU); g.fill(); }
      g.save(); g.globalAlpha = G.end && !s.real ? 1 - win * .6 : 1; g.lineJoin = 'round'; g.shadowColor = 'rgba(6,10,40,.7)'; g.shadowBlur = 6; g.shadowOffsetY = 3; starPath(g, x, y, r, Math.sin(s.p) * .3, 5, .52); g.strokeStyle = '#FFFDF6'; g.lineWidth = r * .34; g.stroke(); g.shadowColor = 'transparent'; g.fillStyle = on && !s.hue ? '#FFE27A' : s.c; g.fill(); g.restore();
    });
  }
  /* meteor: 별똥별이 쏟아지는 밤이면 뒤로 별똥별이 지나가요 · cover: 이 구름(cloudy, rain, snow)을 폭죽으로 걷고 시작해요 */
  function start(list, meteor, cover) {
    if (G) return; G = { list, meteor, t: 0, fall: .2, falls: [], stars: [], first: list.find((id) => !has(id)) || list[Math.floor(rand() * list.length)] }; box.hidden = false; document.body.classList.add('milling'); onOn(true); fit(); done.hidden = true; box.classList.remove('ok');
    if (cover) { G.blast = gather(cover); box.classList.add('boom'); } else deal(G.first); audio.paper();
  }
  function stop() { if (!G) return; G = null; box.classList.remove('boom'); back = null; box.hidden = true; document.body.classList.remove('milling'); onOn(false); audio.paper(); }
  return { get on() { return !!G; }, open: start, stop, frame, get game() { return G; }, link: (a, b) => link(a, b) };
}
