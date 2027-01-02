/* 풍차 방앗간 대회: 바람에 날려 오는 재료를 바구니로 받아 주문을 완성하는 45초 게임. 순위표와 상품 창도 여기 있어요.
   점수, 상품, 주문은 data.js의 MILL을 고치면 돼요 */
import { CAST } from '../../js/config.js';
import { MILL, ITEMS, ISLAND, today } from './data.js';
import { iconCanvas, icon } from './icons.js';
import { save, touch } from './save.js';
import { me, sendScore, readRanks } from './net.js';
import { el, btn, head, won } from './panels.js';

const FW = 10, FH = 13, CATCH = 2.75, HALF = 1.12;      /* 마당의 가로·세로, 바구니 높이와 반폭. 화면 크기와 상관없이 모두 똑같아요 */
const FOOD = [...new Set(MILL.orders.flatMap((o) => Object.keys(o.need)))], BAD = ['stone', 'boot'];
const clamp = (v, a, b) => Math.min(Math.max(v, a), b), any = (l) => l[Math.floor(Math.random() * l.length)], sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

export function createMill({ played, audio, coins, gain, panels, tip, onOn }) {
  /* ---------- 게임 화면 ---------- */
  const box = el('section', 'mill'), cv = el('canvas'), g = cv.getContext('2d'), scoreEl = el('b', '', '0'), bar = el('i'), clockEl = el('span', 'mill-sec', ''), card = el('div', 'mill-order'), shout = el('div', 'mill-shout');
  const quitBtn = btn('그만하기', 'plain', () => stop());
  box.hidden = true; box.setAttribute('aria-label', MILL.name); cv.setAttribute('aria-label', '왼쪽 오른쪽 방향키나 마우스, 손가락으로 바구니를 움직여요'); cv.tabIndex = 0; shout.setAttribute('aria-live', 'polite');
  box.append(cv, el('div', 'mill-hud', el('div', 'mill-top', el('div', 'mill-score', scoreEl, el('span', '', '점')), el('div', 'mill-time', bar), clockEl), card), quitBtn, shout); document.body.append(box);
  let G = null, W = 0, H = 0, u = 1, ox = 0, ground = 0, back = null, cloud = null, sails = null, glow = null; const held = new Set(), hero = new Image();

  /* 색종이 한 장: 그림자, 흰 테두리, 색 */
  function sheet(q, color, draw, edge = .09, area = null) { q.save(); q.beginPath(); draw(q); q.shadowColor = 'rgba(70,50,60,.28)'; q.shadowBlur = u * .16; q.shadowOffsetY = u * .09; q.lineJoin = 'round'; q.lineWidth = u * edge * 2; q.strokeStyle = '#FFFDF6'; q.stroke(); q.shadowColor = 'transparent'; q.fillStyle = color; q.fill(); if (area) crayon(q, area); q.restore(); }
  /* 색연필로 칠한 결. area = [x, y, 너비, 높이] */
  function crayon(q, [x, y, w, h]) { q.clip(); q.lineCap = 'round'; const n = Math.min(2600, w * h / (u * u) * 26); for (let i = 0; i < n; i++) { const a = x + Math.random() * w, b = y + Math.random() * h, l = u * (.3 + Math.random() * .8); q.strokeStyle = i % 3 ? 'rgba(255,255,255,.16)' : 'rgba(110,70,40,.11)'; q.lineWidth = u * (.02 + Math.random() * .045); q.beginPath(); q.moveTo(a, b); q.lineTo(a + l * .75, b - l * .62); q.stroke(); } }
  /* 구김이 살짝 있는 종이 결을 덮어요 */
  function grain(q, w, h) {
    const n = document.createElement('canvas'), m = n.getContext('2d'), S = 180; n.width = n.height = S; const d = m.createImageData(S, S); for (let i = 0; i < d.data.length; i += 4) { const v = 120 + Math.random() * 135; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 26; } m.putImageData(d, 0, 0);
    q.save(); q.globalCompositeOperation = 'multiply'; for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = Math.random() * h, r = u * (2 + Math.random() * 4), a = Math.random() * 6, f = q.createLinearGradient(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r); f.addColorStop(0, 'rgba(120,130,170,.1)'); f.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = f; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a - .5) * r, y + Math.sin(a - .5) * r); q.lineTo(x + Math.cos(a + .6) * r, y + Math.sin(a + .6) * r); q.fill(); } q.fillStyle = q.createPattern(n, 'repeat'); q.fillRect(0, 0, w, h); q.restore();
  }
  /* 움직이는 조각은 한 번만 그려 두고 옮겨요 */
  function piece(w, h, fn) { const c = document.createElement('canvas'), r = cv.width / W; c.width = Math.ceil(w * r); c.height = Math.ceil(h * r); const q = c.getContext('2d'); q.scale(r, r); fn(q); return { c, w, h }; }
  const X = (x) => ox + x * u, Y = (y) => ground - y * u;
  const hill = (y, a, f, p) => (q) => { q.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 12) q.lineTo(x, Y(y + Math.sin((x - ox) / u * f + p) * a)); q.lineTo(W + 20, H + 20); };
  function backdrop() {
    back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height; const q = back.getContext('2d'), r = cv.width / W; q.scale(r, r);
    const sky = q.createLinearGradient(0, 0, 0, ground); sky.addColorStop(0, '#6FB9EA'); sky.addColorStop(.6, '#B4DEF7'); sky.addColorStop(1, '#FFF6E0'); q.fillStyle = sky; q.fillRect(0, 0, W, H); const all = [0, Y(5), W, H - Y(5)];
    sheet(q, '#BFE3A8', hill(4.2, .5, .5, 1), .09, all); sheet(q, '#A6D98A', hill(2.7, .4, .62, 4), .09, all);
    /* 풍차 몸통 */
    const cx = X(FW / 2), t = (x, y) => [cx + x * u, Y(y)];
    sheet(q, '#FFF4E2', (p) => { p.moveTo(...t(-1.9, .6)); p.lineTo(...t(-1.15, 7.2)); p.lineTo(...t(1.15, 7.2)); p.lineTo(...t(1.9, .6)); p.closePath(); }, .09, [cx - 2 * u, Y(7.2), 4 * u, 6.6 * u]); sheet(q, '#D9603F', (p) => { p.moveTo(...t(-1.6, 7)); p.lineTo(...t(0, 9)); p.lineTo(...t(1.6, 7)); p.closePath(); }, .09, [cx - 1.6 * u, Y(9), 3.2 * u, 2 * u]);
    sheet(q, '#5E9FDB', (p) => { p.moveTo(...t(-.6, .6)); p.lineTo(...t(-.6, 1.9)); p.arc(cx, Y(1.9), .6 * u, Math.PI, 0); p.lineTo(...t(.6, .6)); p.closePath(); }); sheet(q, '#FFE27A', (p) => { p.arc(cx, Y(4.2), .55 * u, 0, 7); });
    q.save(); q.strokeStyle = '#A8632E'; q.lineWidth = u * .09; q.beginPath(); q.moveTo(...t(-.55, 4.2)); q.lineTo(...t(.55, 4.2)); q.moveTo(...t(0, 3.65)); q.lineTo(...t(0, 4.75)); q.stroke(); q.restore();
    sheet(q, '#8CCF6B', hill(1.15, .16, .8, 2), .09, all); sheet(q, '#7CC25C', hill(.25, .05, 1.1, 0), .09, all);
    /* 마당 양쪽 끝의 밀밭 */
    for (let x = ox - .35 * u; x > -u; x -= .42 * u) wheat(q, x); for (let x = ox + (FW + .35) * u; x < W + u; x += .42 * u) wheat(q, x); grain(q, W, H);
    cloud = piece(3.4 * u, 2 * u, (p) => { sheet(p, '#FFFDF6', (k) => { [[.9, 1.2, .5], [1.7, .92, .72], [2.55, 1.2, .52]].forEach(([a, b, r]) => { k.moveTo((a + r) * u, b * u); k.arc(a * u, b * u, r * u, 0, 7); }); }, .02); p.globalCompositeOperation = 'source-atop'; p.strokeStyle = 'rgba(150,140,170,.2)'; p.lineWidth = u * .035; for (let i = 0; i < 70; i++) { const a = Math.random() * 3.2 * u, b = Math.random() * 2 * u; p.beginPath(); p.moveTo(a, b); p.lineTo(a + .4 * u, b - .3 * u); p.stroke(); } });
    sails = piece(7.4 * u, 7.4 * u, (p) => { p.translate(3.7 * u, 3.7 * u); for (let i = 0; i < 4; i++) { p.rotate(Math.PI / 2); sheet(p, i % 2 ? '#F7A8C4' : '#FFF4E2', (k) => { k.moveTo(.06 * u, -.6 * u); k.lineTo(1.05 * u, -.7 * u); k.lineTo(.95 * u, -3.3 * u); k.lineTo(.06 * u, -3.2 * u); k.closePath(); }, .05, [0, -3.4 * u, 1.1 * u, 2.9 * u]); p.fillStyle = '#A8764E'; p.fillRect(-.06 * u, -3.4 * u, .12 * u, 3.4 * u); } });
    glow = piece(1.9 * u, 1.9 * u, (p) => { const c = .95 * u, f = p.createRadialGradient(c, c, 0, c, c, c); f.addColorStop(0, 'rgba(255,240,150,1)'); f.addColorStop(.6, 'rgba(255,230,130,.75)'); f.addColorStop(1, 'rgba(255,230,130,0)'); p.fillStyle = f; p.fillRect(0, 0, 2 * c, 2 * c); });
  }
  function wheat(q, x) { const k = Math.sin(x * 12.9) * .5, h = 1.9 + k * .5, y0 = Y(-.1); q.strokeStyle = '#C99A3E'; q.lineWidth = u * .07; q.beginPath(); q.moveTo(x, y0); q.quadraticCurveTo(x, y0 - h * u * .6, x + k * .3 * u, y0 - h * u); q.stroke(); for (let i = 0; i < 4; i++) [-1, 1].forEach((s) => { q.fillStyle = i % 2 ? '#F2C552' : '#E9B53C'; q.beginPath(); q.ellipse(x + k * .3 * u + s * .1 * u, y0 - (h - i * .19) * u, .08 * u, .16 * u, s * .5, 0, 7); q.fill(); }); }
  function fit() { W = innerWidth; H = innerHeight; const r = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * r); cv.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0); u = Math.min(W / FW, H / (FH + .6)); ox = (W - FW * u) / 2; ground = H - Math.max(.6 * u, 26); box.classList.toggle('wide', ox > 210); backdrop(); }
  addEventListener('resize', () => { if (G) fit(); });

  /* ---------- 주문 ---------- */
  function nextOrder() { const pool = MILL.orders.filter((o) => (G.done < 2 ? sum(o.need) <= 3 : G.done < 5 ? sum(o.need) <= 4 : true) && o !== G.order); G.order = any(pool); G.got = {}; drawOrder(); }
  function drawOrder() {
    card.replaceChildren(el('span', 'lbl', `주문 ${G.done + 1}`), el('div', 'mill-dish', icon(G.order.dish, 44), el('b', '', ITEMS[G.order.dish].name)), el('div', 'mill-need', Object.entries(G.order.need).map(([id, n]) => { const have = G.got[id] || 0, s = el('span', have >= n ? 'ok' : '', icon(id, 34), have >= n ? '✓' : `${have}/${n}`); return s; })));
  }
  const wants = (id) => (G.order.need[id] || 0) > (G.got[id] || 0);
  const pop = (x, y, text, color) => G.pops.push({ x, y, text, color, t: 0 }), burst = (x, y, n, colors) => { for (let i = 0; i < n; i++) G.bits.push({ x, y, vx: (Math.random() - .5) * 7, vy: 2 + Math.random() * 5, r: Math.random() * 6, c: colors[i % colors.length], t: 0 }); };
  function add(n) { G.score = Math.max(0, G.score + n); scoreEl.textContent = won(G.score); }
  function caught(f) {
    const x = f.x, y = CATCH + .5;
    if (f.id === 'coin') { add(30); audio.coin(); pop(x, y, '+30', '#C98A1E'); burst(x, y, 8, ['#FFE27A', '#FFFDF6']); return; }
    if (BAD.includes(f.id)) { G.combo = 0; add(-20); G.shake = .4; audio.knock(); pop(x, y, '아야! -20', '#C2392E'); return; }
    if (!wants(f.id)) { G.combo = 0; audio.nibble(); pop(x, y, '이건 아니에요', '#7A6A5E'); return; }
    G.combo++; G.got[f.id] = (G.got[f.id] || 0) + 1; const n = 10 + 2 * Math.min(G.combo - 1, 10); add(n); audio.pop(); pop(x, y, G.combo > 2 ? `+${n} ${G.combo}번 연속!` : `+${n}`, '#2C7F41'); burst(x, y, 6, ['#7CCB6A', '#FFE27A']);
    if (Object.keys(G.order.need).some(wants)) { drawOrder(); return; }
    const prize = 40 + 10 * sum(G.order.need); G.done++; add(prize); audio.pick(); pop(FW / 2, 6.2, `${ITEMS[G.order.dish].name} 완성! +${prize}`, '#C2392E'); burst(x, y, 26, ['#E8685C', '#FFCF33', '#6FB7E8', '#7CCB6A', '#F58FB0']); nextOrder();
  }
  /* 필요한 재료가 절반 넘게 날아오게 해요 */
  function drop() {
    const r = Math.random(), late = 1 - G.left / MILL.sec, need = Object.keys(G.order.need).filter(wants); let id = any(need); if (r > .56) id = any(FOOD); if (r > .8) id = any(BAD); if (r > .94) id = 'coin';
    G.falls.push({ id, x: .8 + Math.random() * (FW - 1.6), y: Math.max(FH, (ground + u) / u), v: 3.6 + 2.6 * late + Math.random() * 1.1, ph: Math.random() * 6, spin: (Math.random() - .5) * 2.4, a: 0 });
  }

  /* ---------- 매 프레임 ---------- */
  function frame(dt) {
    if (!G) return; G.t += dt; const run = G.phase === 'run';
    if (G.phase === 'ready') { const n = 3 - Math.floor(G.t / .8), text = n > 0 ? String(n) : '시작!'; if (shout.textContent !== text) { shout.textContent = text; audio[n > 0 ? 'pop' : 'pick'](); } if (G.t > 2.9) { G.phase = 'run'; shout.textContent = ''; } }
    if (run) {
      G.left -= dt; bar.style.transform = `scaleX(${clamp(G.left / MILL.sec, 0, 1)})`; const s = Math.max(0, Math.ceil(G.left)); if (s !== G.sec) { G.sec = s; clockEl.textContent = `${s}초`; box.classList.toggle('hurry', s <= 10); if (s <= 5 && s) audio.blip(520); }
      if ((G.drop -= dt) <= 0) { drop(); G.drop = .62 - .26 * (1 - G.left / MILL.sec); }
      if ((G.gust -= dt) <= 0) { G.gust = 5 + Math.random() * 4; G.blow = (Math.random() < .5 ? -1 : 1) * (.7 + Math.random() * 1.5); audio.blow(); }
      if (G.left <= 0) { G.phase = 'end'; G.t = 0; G.falls = []; shout.textContent = '끝!'; audio.fanfare(); }
    }
    if (G.phase === 'end' && G.t > 1.3) { finish(); return; }
    G.wind += (G.blow - G.wind) * Math.min(1, dt * 1.5); G.turn += dt * (.7 + Math.abs(G.wind) * 1.6) * (G.wind < 0 ? -1 : 1);
    if (held.size) G.goal = clamp(G.goal + ((held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0)) * 11 * dt, HALF * .8, FW - HALF * .8);
    const was = G.x; G.x += clamp(G.goal - G.x, -15 * dt, 15 * dt); G.lean += (clamp((G.x - was) / Math.max(dt, .001) * .02, -.22, .22) - G.lean) * Math.min(1, dt * 12); G.walk += Math.abs(G.x - was) * 3.4; G.shake = Math.max(0, G.shake - dt);
    G.falls = G.falls.filter((f) => {
      const y0 = f.y; f.y -= f.v * dt; f.x += (G.wind * .8 + Math.sin(G.t * 2 + f.ph) * .7) * dt; f.a += f.spin * dt; if (f.x < .5) { f.x = .5; f.ph += 3; } if (f.x > FW - .5) { f.x = FW - .5; f.ph += 3; }
      if (run && y0 >= CATCH && f.y < CATCH && Math.abs(f.x - G.x) < HALF) { caught(f); return false; } return f.y > -.3;
    });
    G.pops.forEach((p) => { p.t += dt; }); G.pops = G.pops.filter((p) => p.t < 1.1); G.bits.forEach((b) => { b.t += dt; b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }); G.bits = G.bits.filter((b) => b.t < 1);
    draw();
  }
  function draw() {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); g.restore();
    /* 구름과 바람 */
    [[.12, .16, 1], [.62, .1, 1.25], [.9, .27, .8]].forEach(([a, b, s], i) => { const x = ((a * W + G.turn * 14 * (i + 1) * .5) % (W + 6 * u) + W + 6 * u) % (W + 6 * u) - 3 * u, y = b * H; g.drawImage(cloud.c, x - cloud.w * s / 2, y - cloud.h * s / 2, cloud.w * s, cloud.h * s); });
    if (Math.abs(G.wind) > .6) { g.strokeStyle = 'rgba(255,253,246,.8)'; g.lineWidth = u * .07; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const q = (G.t * .55 + i * .37) % 1, d = Math.sign(G.wind), x = X(d > 0 ? q * (FW + 3) - 2 : FW + 2 - q * (FW + 3)), y = Y(4.6 + i * 1.35), l = u * 1.3 * d * Math.sin(q * Math.PI); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y - u * .18, x + l, y); g.stroke(); } }
    g.save(); g.translate(X(FW / 2), Y(7.5)); g.rotate(G.turn); g.drawImage(sails.c, -sails.w / 2, -sails.h / 2, sails.w, sails.h); g.restore(); sheet(g, '#FFCF33', (p) => p.arc(X(FW / 2), Y(7.5), .32 * u, 0, 7), .05);
    /* 바구니를 인 내 캐릭터 (그림은 원본 그대로) */
    const h = 2.15, w = hero.naturalWidth ? h * hero.naturalWidth / hero.naturalHeight : h, sh = G.shake ? Math.sin(G.shake * 60) * .08 : 0; g.fillStyle = 'rgba(60,60,40,.18)'; g.beginPath(); g.ellipse(X(G.x), Y(0), .85 * u, .16 * u, 0, 0, 7); g.fill();
    g.save(); g.translate(X(G.x + sh), Y(Math.abs(Math.sin(G.walk)) * .1)); g.rotate(G.lean); if (hero.naturalWidth) g.drawImage(hero, -w / 2 * u, -h * u, w * u, h * u);
    const top = -(CATCH + .12) * u, low = -(CATCH - .85) * u; if (G.combo > 2) { g.globalAlpha = .5; sheet(g, '#FFE27A', (p) => p.ellipse(0, top, HALF * 1.25 * u, .5 * u, 0, 0, 7), .02); g.globalAlpha = 1; }
    g.fillStyle = '#8C5E3C'; g.beginPath(); g.ellipse(0, top, HALF * u, .24 * u, 0, 0, 7); g.fill(); sheet(g, '#D9AC73', (p) => { p.moveTo(-HALF * u, top); p.quadraticCurveTo(0, top + .42 * u, HALF * u, top); p.lineTo(HALF * .72 * u, low); p.quadraticCurveTo(0, low + .22 * u, -HALF * .72 * u, low); p.closePath(); }, .05);
    g.strokeStyle = '#B98A55'; g.lineWidth = u * .07; [.36, .62].forEach((q) => { const r = HALF * (1 - .28 * q); g.beginPath(); g.moveTo(-r * u, top + (low - top) * q); g.quadraticCurveTo(0, top + (low - top) * q + .34 * u, r * u, top + (low - top) * q); g.stroke(); }); g.restore();
    G.falls.forEach((f) => { const s = 1.3 * u; g.save(); g.translate(X(f.x), Y(f.y)); g.rotate(Math.sin(f.a) * .5); if (G.order && wants(f.id)) g.drawImage(glow.c, -glow.w / 2, -glow.h / 2, glow.w, glow.h); g.drawImage(iconCanvas(f.id), -s / 2, -s / 2, s, s); g.restore(); });
    G.bits.forEach((b) => { g.save(); g.translate(X(b.x), Y(b.y)); g.rotate(b.r + b.t * 6); g.fillStyle = b.c; g.globalAlpha = 1 - b.t; g.fillRect(-.09 * u, -.06 * u, .18 * u, .12 * u); g.restore(); });
    g.textAlign = 'center'; g.lineJoin = 'round'; G.pops.forEach((p) => { const s = Math.max(17, .62 * u); g.font = `400 ${s}px "Single Day"`; const half = g.measureText(p.text).width / 2 + 8, x = clamp(X(p.x), half, W - half), y = Y(p.y + p.t * 1.3); g.globalAlpha = Math.min(1, (1.1 - p.t) * 3); g.lineWidth = s * .3; g.strokeStyle = '#FFFDF6'; g.strokeText(p.text, x, y); g.fillStyle = p.color; g.fillText(p.text, x, y); g.globalAlpha = 1; });
  }

  /* ---------- 시작과 끝 ---------- */
  function start() {
    panels.close(); held.clear(); hero.src = CAST[save.who].src; [...FOOD, ...BAD, 'coin'].forEach(iconCanvas);
    G = { phase: 'ready', t: 0, left: MILL.sec, sec: -1, score: 0, combo: 0, done: 0, order: null, got: {}, falls: [], pops: [], bits: [], x: FW / 2, goal: FW / 2, lean: 0, walk: 0, shake: 0, drop: .1, gust: 7, wind: .3, blow: .3, turn: 0 };
    box.hidden = false; box.classList.remove('hurry'); scoreEl.textContent = '0'; clockEl.textContent = `${MILL.sec}초`; bar.style.transform = ''; shout.textContent = ''; document.body.classList.add('milling'); onOn(true); fit(); nextOrder(); cv.focus({ preventScroll: true });
  }
  function stop() { if (!G) return; G = null; back = null; held.clear(); box.hidden = true; document.body.classList.remove('milling'); onOn(false); }
  const aim = (e) => { if (G) G.goal = clamp((e.clientX - ox) / u, HALF * .8, FW - HALF * .8); };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); aim(e); }); cv.addEventListener('pointermove', aim);
  const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  addEventListener('keydown', (e) => { if (!G) return; if (KEY[e.code]) { held.add(KEY[e.code]); e.preventDefault(); } else if (e.code === 'Escape') { e.preventDefault(); stop(); } }); addEventListener('keyup', (e) => held.delete(KEY[e.code])); addEventListener('blur', () => held.clear());

  /* ---------- 상품과 순위표 ---------- */
  let last = null, ranks = null, tab = 'today', loading = false;
  const M = () => save.mill;
  function finish() {
    const score = G.score, done = G.done, m = M(), day = today(); stop(); if (m.day !== day) { m.day = day; m.n = 0; }
    if (score) played(); last = { score, done, best: score > m.best, pay: 0, won: [], state: score ? 'send' : 'zero' }; if (last.best) m.best = score;
    if (score && m.n < MILL.paid) { m.n++; last.pay = Math.min(MILL.payMax, Math.ceil(score / 10)); coins(last.pay); }
    /* 메달 상품은 한 번씩만 받아요 */
    while (m.medal < MILL.medals.length && score >= MILL.medals[m.medal].at) { const p = MILL.medals[m.medal++]; coins(p.coins); gain(p.gift); last.won.push(p); }
    touch(); if (last.won.length) audio.fanfare(); panels.show('mill'); if (score) send();
  }
  async function send() {
    last.state = 'send'; const l = last, r = await sendScore(l.score); l.state = r === 'ok' ? 'ok' : r || 'offline'; tab = 'today'; await load();
  }
  async function load() { loading = true; const r = await readRanks(); loading = false; if (r) ranks = r; panels.redraw('mill'); }
  /* 지난 순위 상품: 하루에 하나씩, 이레 안에 와서 받아요 */
  const waiting = () => (ranks ? ranks.prizes.filter((p) => !M().got[p.d]) : []);
  function claim(p) { M().got[p.d] = 1; const keep = Object.keys(M().got).sort().slice(-20); M().got = Object.fromEntries(keep.map((k) => [k, 1])); coins(MILL.rank[p.r - 1]); audio.fanfare(); let text = `${ISLAND.coin} ${MILL.rank[p.r - 1]}개를 받았어요!`; if (p.r === 1 && !M().cup) { M().cup = 1; gain(MILL.cup); text = `${ITEMS[MILL.cup].name}와 ${text}`; } touch(); page(text); }
  const dayName = (d) => { const [, m, q] = d.split('-').map(Number); return `${m}월 ${q}일`; };
  function table() {
    const list = ranks ? ranks[tab] : null, tabs = el('div', 'tabs', [['today', '오늘 순위'], ['best', '최고 기록']].map(([k, t]) => { const b = el('button', `tab${tab === k ? ' on' : ''}`, t); b.type = 'button'; b.setAttribute('aria-pressed', String(tab === k)); b.addEventListener('click', () => { tab = k; audio.pop(); page(); }); return b; }));
    if (!list) return [tabs, el('p', 'hint', loading ? '순위표를 가져오는 중이에요...' : '순위표를 아직 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.')];
    return [tabs, list.length ? el('ol', 'ranks', list.map((r, i) => el('li', r.o === me.id ? 'mine' : '', el('i', `no n${i + 1}`, String(i + 1)), Object.assign(new Image(36, 36), { src: CAST[r.w].src, alt: '' }), el('b', '', r.n), el('span', '', `${won(r.s)}점`)))) : el('p', 'hint', '아직 아무도 없어요. 첫 번째 주인공이 돼 보세요!')];
  }
  function result() {
    if (!last) return null; const mine = ranks && last.state === 'ok' ? ranks.today.findIndex((r) => r.o === me.id) + 1 : 0;
    return el('div', 'mill-result', last.best && last.score ? el('em', '', '내 최고 기록!') : null, el('strong', '', `${won(last.score)}점`), el('p', '', last.score ? `주문 ${last.done}개를 완성했어요.${last.pay ? ` ${ISLAND.coin} ${last.pay}개를 받았어요!` : ''}` : '다음엔 주문에 맞는 재료를 받아 보세요!'),
      last.won.map((p) => el('p', 'won', icon(p.gift, 40), `${p.name}! ${ITEMS[p.gift].name}${ITEMS[p.gift].kind === 'wear' ? '(꾸미개)' : ''}, ${ISLAND.coin} ${p.coins}개`)),
      last.state === 'send' ? el('p', 'hint', '순위표에 올리는 중...') : last.state === 'ok' ? el('p', 'hint', mine ? `지금 오늘 ${mine}등이에요!` : '순위표에 올렸어요!') : last.state === 'zero' ? null : el('p', 'hint warn', last.state === 'none' ? '순위표를 준비하고 있어요. 상품은 그대로 받을 수 있어요.' : '순위표에 올리지 못했어요. ', last.state === 'none' ? null : btn('다시 올리기', 'plain mini', () => { send(); page(); })));
  }
  function page(said) {
    const m = M(), left = m.day === today() ? Math.max(0, MILL.paid - m.n) : MILL.paid;
    panels.fill(...head(`${MILL.name} 대회`, said || '바람에 날려 온 재료를 바구니로 받아 주문을 완성해요!'), result(),
      waiting().map((p) => el('div', 'good', icon(p.r === 1 ? MILL.cup : 'coin', 52), el('div', '', el('b', '', `${dayName(p.d)} ${p.r}등 상품`), el('p', '', p.r === 1 && !m.cup ? `${ISLAND.coin} ${MILL.rank[0]}개 + ${ITEMS[MILL.cup].name}` : `${ISLAND.coin} ${MILL.rank[p.r - 1]}개`)), btn('받기', 'green', () => claim(p)))),
      el('div', 'good go', icon('minimill', 56), el('div', '', el('b', '', last ? '한 번 더!' : `${MILL.sec}초 도전`), el('p', '', left ? `오늘 ${left}번 더 하면 점수만큼 ${ISLAND.coin}도 받아요` : `오늘 ${ISLAND.coin}은 다 받았어요. 순위 도전은 계속!`)), btn('시작', 'green', start)),
      el('p', 'hint', '빛나는 재료가 지금 필요한 재료예요. 연달아 받을수록 점수가 커지고, 돌멩이와 장화는 피하세요!'), table(),
      el('span', 'lbl top', `메달 상품 (내 최고 ${won(m.best)}점)`), el('div', 'medals', MILL.medals.map((p, i) => el('div', i < m.medal ? 'got' : '', icon(p.gift, 46), el('b', '', `${p.name} ${won(p.at)}점`), el('span', '', i < m.medal ? '받았어요 ✓' : `${ITEMS[p.gift].name} + ${p.coins}`)))),
      el('p', 'hint', `날마다 밤 12시에 순위를 정해요. 다음 날 풍차에 오면 1등 ${MILL.rank[0]}개(첫 우승은 ${ITEMS[MILL.cup].name}도!), 2등 ${MILL.rank[1]}개, 3등 ${MILL.rank[2]}개를 받아요.`));
  }
  panels.add('mill', page);
  return { get on() { return !!G; }, frame, open() { last = null; panels.show('mill'); load(); }, start, get game() { return G; } };
}
