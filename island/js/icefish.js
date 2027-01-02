/* 얼음낚시: 누르고 있으면 낚싯바늘이 내려가고, 떼면 올라와요. 얼음 아래를 지나가는 물고기에 바늘을 맞추는 40초 놀이 */
import { CAST } from '../../js/config.js';
import { ITEMS, ISLAND } from './data.js';
import { iconCanvas, icon } from './icons.js';
import { save, touch } from './save.js';
import { dayNo } from './trip.js';
import { el, btn, head, won, josa } from './panels.js';

/* 물고기: [아이디, 점수, 얕은 쪽, 깊은 쪽, 빠르기, 크기, 나오는 정도]. 깊이는 얼음 밑 0에서 바닥 8.4까지 */
const FISH = [['icefish', 10, .9, 3.2, 1.7, .95, 30], ['minnow', 10, .9, 4, 2, .9, 14], ['trout', 30, 2.6, 5.4, 2.3, 1.25, 16], ['rainbowtrout', 40, 3.4, 6.2, 2.7, 1.35, 12], ['lenok', 60, 4.6, 7.2, 3, 1.45, 9], ['salmon', 70, 5, 7.6, 3.5, 1.7, 7], ['catfish', 50, 6.8, 7.9, 1.3, 1.6, 6], ['sturgeon', 150, 6.4, 7.6, 2.4, 2.5, 2.2]], CRAB = 'mittencrab', DEEP = 8.4;
export const ICE = { sec: 40, paid: 2, prize: 250, gift: 'icefishstool' };
const clamp = (v, a, b) => Math.min(Math.max(v, a), b), SNOW = '#FFFDF6', TAU = Math.PI * 2;
const pickFish = () => { let r = Math.random() * FISH.reduce((t, f) => t + f[6], 0); return FISH.find((f) => (r -= f[6]) <= 0) || FISH[0]; };

export function createIceFish({ audio, coins, gain, note, panels, tip, onOn }) {
  const box = el('section', 'mill ice'), cv = el('canvas'), g = cv.getContext('2d'), scoreEl = el('b', '', '0'), bar = el('i'), clockEl = el('span', 'mill-sec', ''), shout = el('div', 'mill-shout'); box.hidden = true; cv.tabIndex = 0; cv.setAttribute('aria-label', '누르고 있으면 바늘이 내려가요. 스페이스 키도 돼요'); shout.setAttribute('aria-live', 'polite');
  box.append(cv, el('div', 'mill-hud', el('div', 'mill-top', el('div', 'mill-score', scoreEl, el('span', '', '점')), el('div', 'mill-time', bar), clockEl)), btn('그만하기', 'plain', () => stop()), shout); document.body.append(box);
  let G = null, last = null, W = 0, H = 0, u = 1, top = 0, back = null; const hero = new Image(), held = new Set(); const X = (x) => W / 2 + x * u, Y = (d) => top + d * u;      /* d: 얼음 윗면에서 아래로 */

  function sheet(q, color, draw, edge = .05) { q.save(); q.beginPath(); draw(q); q.shadowColor = 'rgba(40,60,110,.25)'; q.shadowBlur = u * .14; q.shadowOffsetY = u * .07; q.lineJoin = 'round'; q.lineWidth = u * edge * 2; q.strokeStyle = SNOW; q.stroke(); q.shadowColor = 'transparent'; q.fillStyle = color; q.fill(); q.restore(); }
  function fit() {
    W = innerWidth; H = innerHeight; const r = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * r); cv.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0); u = Math.min(H / 13.4, W / 6.4); top = H - (DEEP + 1.2) * u; box.classList.toggle('wide', W > 900);
    back = document.createElement('canvas'); back.width = cv.width; back.height = cv.height; const q = back.getContext('2d'); q.scale(r, r); const wide = W / u / 2 + 1;
    const sky = q.createLinearGradient(0, 0, 0, top); sky.addColorStop(0, '#9CCBEE'); sky.addColorStop(1, '#F1F8FE'); q.fillStyle = sky; q.fillRect(0, 0, W, top + u);
    [['#C6DAF1', 2.4, .42, 1], ['#DCE9F8', 1.5, .6, 3]].forEach(([c, h, f, p]) => sheet(q, c, (k) => { k.moveTo(-20, top + 9); for (let x = -wide - 1; x <= wide + 1; x += .25) k.lineTo(X(x), Y(-h - Math.abs(Math.sin(x * f + p)) * 1.1)); k.lineTo(W + 20, top + 9); }));
    for (let x = -wide; x < wide; x += 1.5) { const a = Math.sin(x * 7.3) * .5 + .5; if (Math.abs(x) < 2) continue; [0, 1, 2].forEach((i) => sheet(q, ['#3E8E74', '#4BA183', '#62B798'][i], (k) => { const w = (.75 - i * .17) * (.8 + a * .4), y = -.2 - i * .55; k.moveTo(X(x - w), Y(y)); k.lineTo(X(x), Y(y - 1)); k.lineTo(X(x + w), Y(y)); k.closePath(); }, .035)); }
    const sea = q.createLinearGradient(0, top, 0, H); sea.addColorStop(0, '#5FB0DE'); sea.addColorStop(.45, '#3577B8'); sea.addColorStop(1, '#1E3F79'); q.fillStyle = sea; q.fillRect(0, top, W, H - top);
    /* 구멍으로 드는 빛 */
    const ray = q.createLinearGradient(0, top, 0, Y(7)); ray.addColorStop(0, 'rgba(235,250,255,.5)'); ray.addColorStop(1, 'rgba(235,250,255,0)'); q.fillStyle = ray; q.beginPath(); q.moveTo(X(-.7), top); q.lineTo(X(.7), top); q.lineTo(X(2.3), Y(7)); q.lineTo(X(-2.3), Y(7)); q.fill();
    /* 색연필 결 */
    q.lineCap = 'round'; for (let i = 0; i < 900; i++) { const a = Math.random() * W, b = top + Math.random() * (H - top), l = u * (.3 + Math.random() * .7); q.strokeStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(10,30,80,.07)'; q.lineWidth = u * .05; q.beginPath(); q.moveTo(a, b); q.lineTo(a + l, b - l * .3); q.stroke(); }
    /* 바닥: 자갈과 물풀 */
    sheet(q, '#2F4C86', (k) => { k.moveTo(-20, H + 20); for (let x = -wide - 1; x <= wide + 1; x += .3) k.lineTo(X(x), Y(DEEP + .25 + Math.sin(x * 1.1) * .16)); k.lineTo(W + 20, H + 20); }); for (let x = -wide; x < wide; x += .72) { const a = Math.sin(x * 12.9); sheet(q, ['#5D7BB4', '#7C97C9', '#46659F'][Math.floor((a + 1) * 1.49)], (k) => k.ellipse(X(x), Y(DEEP + .5 + a * .12), (.28 + a * .1) * u, .2 * u, 0, 0, 7), .025); if (a > .25) for (let i = -1; i < 2; i++) { q.strokeStyle = ['#3F9C86', '#56B79A', '#2F7F74'][i + 1]; q.lineWidth = u * .13; q.beginPath(); q.moveTo(X(x + i * .18), Y(DEEP + .4)); q.quadraticCurveTo(X(x + i * .18 + .3), Y(DEEP - .5), X(x + i * .22 - .1), Y(DEEP - 1.1 - a * .6)); q.stroke(); } }
    /* 얼음판과 구멍 */
    sheet(q, '#DDF1FB', (k) => { k.moveTo(-20, top); k.lineTo(X(-.72), top); k.lineTo(X(-.6), Y(.62)); for (let x = -.9; x > -wide - 1; x -= .5) k.lineTo(X(x), Y(.58 + Math.abs(Math.sin(x * 2.1)) * .2)); k.closePath(); k.moveTo(W + 20, top); k.lineTo(X(.72), top); k.lineTo(X(.6), Y(.62)); for (let x = .9; x < wide + 1; x += .5) k.lineTo(X(x), Y(.58 + Math.abs(Math.sin(x * 2.1)) * .2)); k.closePath(); }, .04);
    sheet(q, SNOW, (k) => { k.moveTo(-20, top + .08 * u); k.lineTo(X(-.75), top + .08 * u); k.lineTo(X(-.85), Y(-.16)); for (let x = -1.1; x > -wide - 1; x -= .5) k.lineTo(X(x), Y(-.1 - Math.sin(x * 1.7) * .05)); k.closePath(); k.moveTo(W + 20, top + .08 * u); k.lineTo(X(.75), top + .08 * u); k.lineTo(X(.85), Y(-.16)); for (let x = 1.1; x < wide + 1; x += .5) k.lineTo(X(x), Y(-.1 - Math.sin(x * 1.7) * .05)); k.closePath(); }, .02);
    /* 의자와 양동이 */
    q.strokeStyle = '#8E94A8'; q.lineWidth = u * .08; [[-2.15, -1.35], [-1.35, -2.15]].forEach(([a, b]) => { q.beginPath(); q.moveTo(X(a), Y(-.12)); q.lineTo(X(b), Y(-.6)); q.stroke(); }); sheet(q, '#EC5448', (k) => k.roundRect(X(-2.3), Y(-.72), 1.1 * u, .17 * u, .06 * u), .03); sheet(q, '#8FB2DC', (k) => { k.moveTo(X(1.55), Y(-.8)); k.lineTo(X(2.35), Y(-.8)); k.lineTo(X(2.24), Y(-.1)); k.lineTo(X(1.66), Y(-.1)); k.closePath(); }, .035);
  }
  addEventListener('resize', () => { if (G) fit(); });

  function spawn() {
    const crab = Math.random() < .12, f = crab ? [CRAB, 0, 2, 6.6, 1.5, 1, 0] : pickFish(), dir = Math.random() < .5 ? -1 : 1, n = f[0] === 'icefish' && Math.random() < .6 ? 3 : 1, d = f[2] + Math.random() * (f[3] - f[2]), edge = Math.min(W / u / 2 + 1.5, 7);
    for (let i = 0; i < n; i++) G.fish.push({ id: f[0], pts: f[1], s: f[5], x: -dir * (edge + i * .9), d: clamp(d + (i % 2 ? .35 : 0), .9, 7.9), v: dir * f[4] * (.85 + Math.random() * .35), ph: Math.random() * 6, crab });
  }
  const pop = (x, d, text, color) => G.pops.push({ x, d, text, color, t: 0 });
  function frame(dt) {
    if (!G) return; G.t += dt;
    if (G.phase === 'ready') { const n = 3 - Math.floor(G.t / .8), text = n > 0 ? String(n) : '시작!'; if (shout.textContent !== text) { shout.textContent = text; audio[n > 0 ? 'pop' : 'pick'](); } if (G.t > 2.9) { G.phase = 'run'; shout.textContent = ''; } }
    if (G.phase === 'run') {
      G.left -= dt; bar.style.transform = `scaleX(${clamp(G.left / ICE.sec, 0, 1)})`; const s = Math.max(0, Math.ceil(G.left)); if (s !== G.sec) { G.sec = s; clockEl.textContent = `${s}초`; box.classList.toggle('hurry', s <= 8); if (s <= 5 && s) audio.blip(520); }
      if ((G.next -= dt) <= 0) { spawn(); G.next = .55 + Math.random() * .5; }
      const down = held.size > 0 && !G.hook; G.v += ((G.hook ? -7.5 : down ? 5.6 : -3.4) - G.v) * Math.min(1, dt * 7); G.d = clamp(G.d + G.v * dt, 0, 7.9); if (G.d <= 0 && G.v < 0) G.v = 0; if (down && !G.splash && G.d > .4) { G.splash = true; audio.bubble(); } if (G.d < .2) G.splash = false;
      if (!G.hook) { const f = G.fish.find((q) => G.d > .75 && Math.abs(q.x) < .22 + q.s * .28 && Math.abs(q.d - G.d) < .2 + q.s * .17); if (f) { if (f.crab) { if (!f.hit) { f.hit = 1; G.v = -6; G.score = Math.max(0, G.score - 10); scoreEl.textContent = won(G.score); audio.nibble(); pop(0, G.d, '싹둑! -10', '#C2392E'); } } else { G.fish.splice(G.fish.indexOf(f), 1); G.hook = f; audio.pick(); } } }
      else { const c = G.fish.find((q) => q.crab && !q.hit && Math.abs(q.x) < .6 && Math.abs(q.d - G.d) < .45); if (c) { c.hit = 1; pop(0, G.d, '참게가 줄을 끊었어요!', '#C2392E'); audio.knock(); G.hook.v = (G.hook.v || 1) * 1.6; G.hook.x = .3 * Math.sign(G.hook.v); G.hook.d = Math.max(.9, G.d); G.fish.push(G.hook); G.hook = null; }
        else if (G.d <= .05) { const f = G.hook, it = ITEMS[f.id], [a, b] = it.size, size = Math.round(a + (b - a) * Math.pow(Math.random(), 1.6)); G.hook = null; G.combo++; const pts = f.pts + Math.min(5, G.combo - 1) * 2; G.score += pts; scoreEl.textContent = won(G.score); G.got.push({ id: f.id, pts: f.pts, size }); audio.coin(); pop(1.9, -1.6, `${it.name} +${pts}`, '#2C7F41'); G.jump = .5; } }
      if (G.left <= 0) { G.phase = 'end'; G.t = 0; G.hook = null; shout.textContent = '끝!'; audio.fanfare(); }
    }
    if (G.phase === 'end' && G.t > 1.3) { finish(); return; }
    const edge = Math.min(W / u / 2 + 1.5, 7) + 3; G.fish.forEach((f) => { f.x += f.v * dt; }); G.fish = G.fish.filter((f) => Math.abs(f.x) < edge); G.pops.forEach((p) => { p.t += dt; }); G.pops = G.pops.filter((p) => p.t < 1.1); G.jump = Math.max(0, G.jump - dt); draw();
  }
  const swim = (f, x, y, turn = 0) => { const s = f.s * 1.15 * u; g.save(); g.translate(x, y); if (f.v > 0) g.scale(-1, 1); g.rotate(turn + Math.sin(G.t * 7 + f.ph) * .07); if (f.hit) g.globalAlpha = .5; g.drawImage(iconCanvas(f.id), -s / 2, -s / 2, s, s); g.restore(); };
  function draw() {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); g.restore();
    /* 물방울 */ g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = u * .035; for (let i = 0; i < 9; i++) { const q = (G.t * .12 + i * .137) % 1, x = Math.sin(i * 5.1) * Math.min(W / u / 2, 5) + Math.sin(G.t + i) * .12; g.beginPath(); g.arc(X(x), Y(DEEP - q * (DEEP - .9)), u * (.05 + (i % 3) * .035), 0, 7); g.stroke(); }
    G.fish.forEach((f) => swim(f, X(f.x), Y(f.d + Math.sin(G.t * 2 + f.ph) * .08)));
    /* 캐릭터와 낚싯대 */
    const h = 2, w = hero.naturalWidth ? h * hero.naturalWidth / hero.naturalHeight : h, j = Math.sin(G.jump / .5 * Math.PI) * .35; g.save(); g.translate(X(-1.75), Y(-.62 - j)); g.rotate(G.hook ? .1 + Math.sin(G.t * 30) * .03 : 0); if (hero.naturalWidth) g.drawImage(hero, -w / 2 * u, -h * u, w * u, h * u); g.restore();
    const tipY = -1.7 - (G.hook ? -.28 : 0) + Math.sin(G.t * 3) * .03; g.lineCap = 'round'; g.strokeStyle = '#A8632E'; g.lineWidth = u * .1; g.beginPath(); g.moveTo(X(-1.25), Y(-1.05 - j)); g.quadraticCurveTo(X(-.5), Y(tipY - .25), X(0), Y(tipY)); g.stroke(); g.strokeStyle = 'rgba(255,253,246,.95)'; g.lineWidth = Math.max(1.4, u * .03); g.beginPath(); g.moveTo(X(0), Y(tipY)); g.lineTo(X(0), Y(G.d)); g.stroke();
    if (G.hook) swim({ ...G.hook, v: -1 }, X(0), Y(G.d + .35), 1.25); g.strokeStyle = '#F2C552'; g.lineWidth = u * .07; g.beginPath(); g.arc(X(-.11), Y(G.d + .1), .11 * u, -.2, Math.PI * .95); g.stroke(); sheet(g, '#EC5448', (k) => k.arc(X(0), Y(Math.max(.02, G.d - .18)), .11 * u, 0, TAU), .025);
    /* 양동이에 담긴 물고기 */
    G.got.slice(-4).forEach((f, i) => { g.save(); g.translate(X(1.7 + i * .17), Y(-.95 - (i % 2) * .1)); g.rotate(-1.2 + i * .25); g.drawImage(iconCanvas(f.id), -.42 * u, -.42 * u, .84 * u, .84 * u); g.restore(); }); sheet(g, '#8FB2DC', (k) => { k.moveTo(X(1.55), Y(-.78)); k.lineTo(X(2.35), Y(-.78)); k.lineTo(X(2.24), Y(-.1)); k.lineTo(X(1.66), Y(-.1)); k.closePath(); }, .035);
    g.textAlign = 'center'; g.lineJoin = 'round'; G.pops.forEach((p) => { const s = Math.max(17, .5 * u); g.font = `400 ${s}px "Single Day"`; const half = g.measureText(p.text).width / 2 + 8, x = clamp(X(p.x), half, W - half); g.globalAlpha = Math.min(1, (1.1 - p.t) * 3); g.lineWidth = s * .3; g.strokeStyle = SNOW; g.strokeText(p.text, x, Y(p.d - p.t)); g.fillStyle = p.color; g.fillText(p.text, x, Y(p.d - p.t)); g.globalAlpha = 1; });
    /* 눈 */ g.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 34; i++) { const y = (G.t * (.05 + (i % 5) * .012) + i * .283) % 1, x = (i * .618 + Math.sin(G.t * .6 + i) * .01) % 1; g.beginPath(); g.arc(x * W, y * (top - 4), u * (.03 + (i % 3) * .015), 0, 7); g.fill(); }
  }

  function start() {
    panels.close(); held.clear(); hero.src = CAST[save.who].src; [...FISH.map((f) => f[0]), CRAB].forEach(iconCanvas); G = { phase: 'ready', t: 0, left: ICE.sec, sec: -1, score: 0, combo: 0, got: [], fish: [], pops: [], d: 0, v: 0, hook: null, next: .1, jump: 0 };
    box.hidden = false; box.classList.remove('hurry'); scoreEl.textContent = '0'; clockEl.textContent = `${ICE.sec}초`; bar.style.transform = ''; shout.textContent = ''; document.body.classList.add('milling'); onOn(true); fit(); cv.focus({ preventScroll: true });
  }
  function stop() { if (!G) return; G = null; back = null; held.clear(); box.hidden = true; document.body.classList.remove('milling'); onOn(false); }
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); held.add('p'); try { cv.setPointerCapture(e.pointerId); } catch { /* 이미 떨어진 손가락 */ } }); ['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, () => held.delete('p')));
  addEventListener('keydown', (e) => { if (!G) return; if (['Space', 'ArrowDown', 'KeyS'].includes(e.code)) { held.add(e.code); e.preventDefault(); } else if (e.code === 'Escape') { e.preventDefault(); stop(); } }); addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear());

  function finish() {
    const { score, got } = G; stop(); const m = save.met, day = dayNo(); if (m['ice:d'] !== day) { m['ice:d'] = day; m['ice:n'] = 0; } const best = score > (m['ice:best'] || 0); if (best) m['ice:best'] = score; last = { score, n: got.length, best: best && score > 0, take: null, gift: false, full: false };
    /* 제일 좋은 한 마리를 가져와요 (하루 두 번까지) */
    const top_ = [...got].sort((a, b) => b.pts - a.pts || b.size - a.size)[0]; if (top_ && m['ice:n'] < ICE.paid) { if (gain(top_.id, top_.size)) { m['ice:n']++; last.take = top_; } else last.full = true; }
    if (score >= ICE.prize && !m['ice:gift']) { m['ice:gift'] = 1; gain(ICE.gift); last.gift = true; } touch(); if (last.gift || last.best) audio.fanfare(); panels.show('icefish');
  }
  function page() {
    const m = save.met, used = m['ice:d'] === dayNo() ? m['ice:n'] || 0 : 0, res = last ? el('div', 'mill-result', last.best ? el('em', '', '최고 기록!') : null, el('strong', '', `${won(last.score)}점`), el('p', '', last.n ? `${last.n}마리를 낚았어요` : '아쉬워요! 물고기가 가운데로 올 때 바늘을 내려 보세요'), last.take ? el('p', 'won', icon(last.take.id, 44), `${ITEMS[last.take.id].name} ${last.take.size}cm를 가방에 넣었어요`) : last.full ? el('p', '', '가방이 꽉 차서 물고기를 가져오지 못했어요') : null, last.gift ? el('p', 'won', icon(ICE.gift, 44), `상품: ${ITEMS[ICE.gift].name}`) : null) : null; last = null;
    panels.fill(...head('얼음낚시', m['ice:best'] ? `내 최고 기록은 ${won(m['ice:best'])}점이에요.` : '언 연못 아래에는 누가 살까요?'), res, el('div', 'foot', btn(res ? '한 번 더!' : '시작!', 'green', start)), el('p', 'hint', '화면이나 스페이스 키를 누르고 있으면 바늘이 내려가고, 떼면 올라와요. 깊은 곳에 사는 물고기일수록 점수가 높아요. 참게는 줄을 끊으니 조심하세요!'),
      el('div', 'row-wrap', [...FISH.filter((f) => f[0] !== 'minnow').map(([id, p]) => el('span', 'pill flat', icon(id, 34), `${ITEMS[id].name} ${p}점`))]), el('div', `good${m['ice:gift'] ? ' has' : ''}`, icon(ICE.gift, 46), el('div', '', el('b', '', ITEMS[ICE.gift].name), el('p', '', `${ICE.prize}점을 넘으면 한 번 받아요`)), m['ice:gift'] ? el('span', 'done-tag', '받았어요') : null), el('p', 'hint', `가장 좋은 물고기 한 마리는 가져갈 수 있어요. 오늘 ${ICE.paid - used}번 남았어요. 빙어도 여기서는 날마다 만나요!`));
  }
  panels.add('icefish', page);
  return { get on() { return !!G; }, frame, start, stop, open() { last = null; panels.show('icefish'); }, get game() { return G; } };
}
