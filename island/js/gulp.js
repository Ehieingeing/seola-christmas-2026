/* 고래 꿀꺽이의 두 장면. gulp: 입이 다물어지고 목구멍으로 꿀렁꿀렁 내려가요. spout: 재채기 물줄기를 타고 하늘까지 날아올라요 */
import { stage, clamp, smooth, mix, blend } from './dive.js';
import { blob } from '../../js/villagers.js';
import { iconCanvas } from './icons.js';

const SNOW = '#FFFDF6', TAU = Math.PI * 2;
const soft = (g, q, y = 6, a = .3) => { g.shadowColor = `rgba(40,10,40,${a})`; g.shadowBlur = 14 * q; g.shadowOffsetY = y * q; };
/* 모서리가 둥근 네모 (오래된 휴대폰에는 roundRect가 없어서 직접 그려요) */
const plate = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
/* 캐릭터 그림 가운데를 (x, y)에 */
const figure = (g, img, x, y, h, turn = 0, sx = 1) => { if (!img.naturalWidth) return; const w = h * img.naturalWidth / img.naturalHeight; g.save(); g.translate(x, y); g.rotate(turn); g.scale(sx, 2 - sx); g.drawImage(img, -w / 2, -h / 2, w, h); g.restore(); };

/* during: 입이 다물어진 다음에 불러요 (무거운 일은 여기서). things: 같이 빨려 드는 물건 */
export async function gulp({ rider, text, during, audio, still, things = [] }) {
  let W = 0, H = 0, q = 1; const st = await stage(rider, text, still, (w, h, r) => { W = w; H = h; q = r; }), { g, img, box, depth, go } = st, pics = things.map((id) => iconCanvas(id)); depth.textContent = '꿀렁... 꿀렁...';
  const reset = () => { g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); };
  /* 입천장(side -1)과 혀(side 1) */
  function jaws(k, t) {
    reset(); const y = (s, x) => { const u = x / W * 2 - 1, in_ = s < 0 ? mix(-90, H * .55, k) : mix(H + 90, H * .47, k); return in_ + s * (u * u * 60 - 26) + Math.sin(x * .02 + t * 3) * 4; };
    [1, -1].forEach((s) => {
      const p = new Path2D(), far = s < 0 ? -120 : H + 120; p.moveTo(-40, far); for (let x = -40; x <= W + 40; x += 20) p.lineTo(x, y(s, x)); p.lineTo(W + 40, far); p.closePath();
      if (s < 0) { const n = Math.ceil(W / 46); for (let i = 0; i <= n; i++) { const x = i * 46, h = 62 + (i % 3) * 12; g.save(); soft(g, q, 4, .25); g.fillStyle = i % 2 ? '#FFF3E0' : '#F2DDBE'; plate(g, x - 20, y(s, x) - 30, 40, h + 30, 18); g.fill(); g.restore(); } }
      g.save(); soft(g, q, s * -5); g.fillStyle = s < 0 ? '#B9465F' : '#EE6C82'; g.fill(p); g.restore(); g.strokeStyle = SNOW; g.lineWidth = 5; g.stroke(p); g.save(); g.translate(0, s * 20); g.setLineDash([14, 12]); g.lineWidth = 3; g.strokeStyle = 'rgba(255,253,246,.55)'; g.stroke(p); g.restore();
      if (s > 0) { g.fillStyle = 'rgba(185,70,95,.35)'; for (let i = 0; i < 26; i++) { const x = (i * 97) % W, d = 50 + (i * 61) % 260; g.beginPath(); g.ellipse(x, y(1, x) + d, 13, 8, 0, 0, 7); g.fill(); } }
    });
  }
  /* 겹겹이 이어진 목구멍. open: 가운데부터 동그랗게 열려서 배 속이 보여요 */
  const RINGS = 11, hue = ['#F08FA0', '#D9647C', '#E57A8F', '#C4506A'];
  function throat(scroll, t, open = 0) {
    reset(); const R = Math.hypot(W, H) * .62, cx = W / 2 + Math.sin(t * 1.7) * W * .03, cy = H / 2 + Math.cos(t * 1.3) * H * .03, off = scroll % 1, base = Math.floor(scroll);
    const ring = (r, i) => { const p = new Path2D(); for (let j = 0; j <= 44; j++) { const a = j / 44 * TAU, e = r * (1 + .045 * Math.sin(a * 5 + i * 1.9) + .03 * Math.sin(a * 3 - i + t)); p[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * e, cy + Math.sin(a) * e * .94); } p.closePath(); return p; };
    g.fillStyle = hue[0]; g.fillRect(0, 0, W, H); for (let i = RINGS; i >= 0; i--) { const u = (i + off) / RINGS, r = R * u ** 1.9 * 1.25 + 8, p = ring(r, i - base), id = (((i - base) % 4) + 4) % 4; g.save(); g.shadowColor = 'rgba(70,10,35,.45)'; g.shadowBlur = 20 * q; g.fillStyle = blend('#4A1830', hue[id], clamp(u * 1.5)); g.fill(p); g.restore(); g.strokeStyle = `rgba(255,236,232,${clamp(u * .9).toFixed(2)})`; g.lineWidth = 1 + u * 4; g.stroke(p); }
    pics.forEach((p, i) => { const a = i * 2.4 + t * 1.9, u = 1 - ((t * .36 + i / pics.length) % 1), r = Math.min(W, H) * (.12 + u * .46), s = 34 + u * 64; g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a * 1.4); g.drawImage(p, -s / 2, -s / 2, s, s); g.restore(); });
    const h = clamp(Math.min(W, H) * .34, 130, 250) * (1 - open * .5), sq = 1 + Math.sin(t * 7) * .09; figure(g, img, cx, cy + Math.sin(t * 7) * 12, h, Math.sin(t * 2.6) * .5, sq);
    if (open > 0) { const p = ring(R * 1.5 * open, 2); g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(p); g.restore(); g.strokeStyle = SNOW; g.lineWidth = 7; g.stroke(p); }
  }
  const IN = still ? .25 : .75, GO = still ? .9 : 3.1, OUT = still ? .3 : .8; let scroll = 0, beat = 0;
  audio.blow(); await go(IN, (u) => jaws(clamp(u * u * 1.08), st.time)); jaws(1.08, st.time); audio.boom(); await pause(still ? 60 : 260); box.classList.add('on'); await pause(40);
  try { await during(); } catch (e) { console.error(e); }
  await go(GO, (u, dt) => { if (!still) scroll += dt * 2.6; if (st.time > beat) { beat = st.time + .62; audio.bubble(); } throat(scroll, st.time); });
  box.classList.remove('on'); audio.pop(); const end = go(OUT, (u) => throat(scroll + u * .5, st.time, u * u)); end.then(st.close); return { done: end };
}

/* 높이마다 하늘에 걸린 이름표 */
const SIGNS = [[90, '갈매기 길'], [230, '구름 마을 입구'], [400, '풍선이 잃어버린 곳'], [560, '비행기 타는 곳'], [730, '별똥별 정류장'], [900, '달님네 앞마당']];
const SKY = { day: [['#CBEBF8', '#9AD2F2'], ['#9AD2F2', '#6FB4E6'], ['#6FA6E0', '#4B79C2'], ['#4E6DB5', '#2F4386']], dusk: [['#8E86C9', '#5F6DB8'], ['#6A74BE', '#4A5AA6'], ['#4A5AA6', '#35438A'], ['#35438A', '#1F2A60']] };
/* height: 날아오를 높이(미터). during: 물이 화면을 덮은 다음에 불러요 */
export async function spout({ rider, height, text, cheer, during, audio, still, dark }) {
  let W = 0, H = 0, q = 1; const st = await stage(rider, text, still, (w, h, r) => { W = w; H = h; q = r; }), { g, img, box, title, depth, go } = st, tone = SKY[dark ? 'dusk' : 'day'];
  const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), clouds = Array.from({ length: 34 }, (_, i) => ({ a: 55 + i * 31, x: rnd(), s: .6 + rnd() * .9, v: (rnd() - .5) * .03 })), stars = Array.from({ length: 70 }, () => ({ a: 480 + rnd() * 760, x: rnd(), r: 1.5 + rnd() * 3 })), drops = Array.from({ length: 46 }, () => ({ x: (rnd() - .5) * 2, v: .5 + rnd(), ph: rnd(), r: 3 + rnd() * 8 }));
  const PX = 7, cloud = (() => { const p = new Path2D(); [[0, 0, 74, 40], [-62, 12, 50, 30], [64, 10, 54, 32], [-22, -24, 48, 36], [30, -20, 44, 32]].forEach(([x, y, a, b], i) => p.addPath(blob(x, y, a, b, i + 2))); return p; })();
  const reset = () => { g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); }, K = () => clamp(Math.min(W / 760, H / 800), .5, 1);
  /* 아래에서 솟는 물 (k: 0~1 덮인 정도) */
  function burst(k, t) { reset(); ['#D9F5F4', '#9FE0E8', '#67C1DC', '#8FD3E8'].forEach((c, i) => { const y = mix(H + 120, -140, k * 1.35 - i * .1), p = new Path2D(); p.moveTo(-40, H + 80); for (let x = -40; x <= W + 40; x += 16) p.lineTo(x, y + Math.sin(x * .02 + t * 9 + i) * 26 - Math.cos((x / W - .5) * Math.PI) * 130); p.lineTo(W + 40, H + 80); p.closePath(); g.save(); soft(g, q); g.fillStyle = c; g.fill(p); g.restore(); g.strokeStyle = SNOW; g.lineWidth = 5; g.stroke(p); }); }
  /* a: 지금 높이, up: 물줄기 세기 0~1, falling: 우산을 펴고 내려오는 중 */
  function sky(a, t, up, falling = 0) {
    reset(); const k = K(), cx = W / 2, cy = H * .5, at = (m) => cy + (a - m) * PX, f = clamp(a / 1000, 0, .999) * 3, i = Math.floor(f), bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, blend(tone[i][1], tone[i + 1][1], f - i)); bg.addColorStop(1, blend(tone[i][0], tone[i + 1][0], f - i)); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    stars.forEach((s) => { const y = at(s.a); if (y < -20 || y > H + 20) return; g.fillStyle = `rgba(255,246,200,${(.5 + .4 * Math.sin(t * 3 + s.x * 20)).toFixed(2)})`; g.beginPath(); g.arc(s.x * W, y, s.r, 0, 7); g.fill(); });
    { const y = at(985), r = 100 * k; if (y > -r * 2 && y < H + r) { g.save(); g.shadowColor = 'rgba(255,240,180,.8)'; g.shadowBlur = 60 * q; g.fillStyle = '#FFE9A8'; g.fill(blob(W * .76, y, r, r, 4)); g.restore(); g.strokeStyle = SNOW; g.lineWidth = 6; g.stroke(blob(W * .76, y, r, r, 4)); g.fillStyle = 'rgba(224,180,90,.45)'; [[-.35, -.3, .16], [.3, .1, .22], [-.15, .4, .12]].forEach(([x, e, z]) => g.fill(blob(W * .76 + x * r, y + e * r, z * r, z * r, z * 90))); } }
    /* 실에 매단 종이 구름과 이름표 */
    const hang = (x, y) => { g.strokeStyle = 'rgba(255,253,246,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, -10); g.lineTo(x, y); g.stroke(); };
    clouds.forEach((c) => { const y = at(c.a), s = c.s * k; if (y < -90 || y > H + 90) return; const x = (((c.x + t * c.v) % 1) + 1) % 1 * (W + 200) - 100; if (Math.abs(x - cx) > 60) hang(x, y - 30 * s); g.save(); g.translate(x, y); g.scale(s, s); soft(g, q, 7, .18); g.fillStyle = dark ? '#C9CBEA' : SNOW; g.fill(cloud); g.restore(); });
    SIGNS.forEach(([m, word], j) => { const y = at(m); if (y < -60 || y > H + 60) return; const x = W * (j % 2 ? .77 : .23), s = clamp(k * 1.1, .62, 1); g.save(); g.translate(x, y); g.rotate((j % 2 ? 1 : -1) * .05 + Math.sin(t * 2 + j) * .03); g.scale(s, s); g.font = '400 27px "Single Day"'; const w = g.measureText(word).width + 40; g.strokeStyle = 'rgba(255,253,246,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w * .3, -24); g.lineTo(-w * .3, -2000); g.moveTo(w * .3, -24); g.lineTo(w * .3, -2000); g.stroke(); soft(g, q, 4, .25); g.fillStyle = '#FFF4DC'; plate(g, -w / 2, -26, w, 50, 10); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#5B4636'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 0, -4); g.font = '700 15px Gaegu'; g.fillStyle = '#9A8468'; g.fillText(`${m} m`, 0, 15); g.restore(); });
    /* 바다와 재채기한 고래 */
    { const y = at(-22); if (y < H + 260) { const s = k * 1.15, blow = 1 + Math.sin(t * 20) * .02; g.save(); g.translate(cx, y + 50); g.scale(s * blow, s / blow); soft(g, q); const body = new Path2D('M-300 190 Q-300 -20 -90 -52 Q0 -66 90 -52 Q300 -20 300 190Z'); g.fillStyle = '#4A7FB2'; g.fill(body); g.restore(); g.save(); g.translate(cx, y + 50); g.scale(s, s); g.strokeStyle = SNOW; g.lineWidth = 7; g.stroke(body); g.strokeStyle = '#2B2530'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; [-1, 1].forEach((e) => { g.stroke(new Path2D(`M${e * 190} 10 L${e * 148} 30 L${e * 190} 50`)); g.fillStyle = 'rgba(247,150,175,.8)'; g.fill(blob(e * 212, 84, 32, 18, 3)); }); g.fillStyle = '#7B2F4A'; g.fill(blob(0, 92, 46, 34, 6)); g.restore();
      ['#3F9CC8', '#67C1DC', '#9FE0E8'].forEach((c, j) => { const p = new Path2D(); p.moveTo(-40, H + 90); for (let x = -40; x <= W + 40; x += 18) p.lineTo(x, y + 112 * s + j * 34 + Math.sin(x * .018 + t * 3 + j * 2) * 13); p.lineTo(W + 40, H + 90); p.closePath(); g.save(); soft(g, q, -3, .2); g.fillStyle = c; g.fill(p); g.restore(); g.strokeStyle = SNOW; g.lineWidth = 4; g.stroke(p); }); } }
    const h = 205 * k, y0 = cy + Math.sin(t * (falling ? 2.4 : 16)) * (falling ? 10 : 3) + (1 - up) * (falling ? 0 : -18);
    if (up > .01) { const top = y0 + h * .4, base = Math.min(H + 60, at(-30)), wide = (66 + Math.sin(t * 13) * 5) * k * (.55 + .45 * up), drop = (1 - up) * H * .9, p = new Path2D(); p.moveTo(cx - wide * 1.5, base); for (let y = base; y > top + drop; y -= 22) { const u = clamp((base - y) / (base - top || 1)); p.lineTo(cx - wide * mix(1.35, .9, u) + Math.sin(y * .05 + t * 26) * 7, y); } p.lineTo(cx - wide, top + drop); p.lineTo(cx + wide, top + drop); for (let y = top + drop; y < base; y += 22) { const u = clamp((base - y) / (base - top || 1)); p.lineTo(cx + wide * mix(1.35, .9, u) + Math.sin(y * .05 - t * 24) * 7, y); } p.closePath(); g.save(); soft(g, q); g.fillStyle = '#A9E3EE'; g.fill(p); g.restore(); g.strokeStyle = SNOW; g.lineWidth = 6; g.stroke(p); g.save(); g.clip(p); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 7; g.lineCap = 'round'; for (let j = 0; j < 16; j++) { const y = H - ((t * 1500 * (.7 + j % 3 * .2) + j * 170) % (H + 300)) + 100, x = cx + ((j * 37) % 100 / 50 - 1) * wide * .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 90); g.stroke(); } g.restore();
      g.fillStyle = SNOW; for (let j = -3; j <= 3; j++) g.fill(blob(cx + j * wide * .42, top + drop + Math.abs(j) * 9 * k + Math.sin(t * 15 + j) * 6, 36 * k, 27 * k, j + 9)); drops.forEach((d) => { const u = (t * d.v * 1.5 + d.ph) % 1, x = cx + d.x * (70 + u * 190) * k, y = top + drop - Math.sin(u * 2.6) * 120 * k + u * u * 240 * k; g.beginPath(); g.arc(x, y, d.r * k, 0, 7); g.fillStyle = '#D9F5FA'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.stroke(); }); }
    if (falling) { const s = k * smooth(falling), sway = Math.sin(t * 2.4) * .14; g.save(); g.translate(cx, y0); g.rotate(sway); g.strokeStyle = '#8C5A3A'; g.lineWidth = 7 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(34 * k, 20 * k); g.lineTo(34 * k, -190 * s); g.stroke(); g.translate(34 * k, -128 * k); g.scale(s, s); [0, 1, 2, 3].forEach((j) => { const p = new Path2D(), x0 = -150 + j * 75; p.moveTo(x0, 0); p.quadraticCurveTo(x0 + 37, 26, x0 + 75, 0); p.quadraticCurveTo((x0 + 75) * .72, -84, 0, -104); p.quadraticCurveTo(x0 * .72, -84, x0, 0); p.closePath(); g.fillStyle = j % 2 ? SNOW : '#E8685C'; g.fill(p); g.strokeStyle = '#4A372B'; g.lineWidth = 5; g.stroke(p); }); g.restore(); figure(g, img, cx, y0, h, sway * 1.1); }
    else figure(g, img, cx, y0, h, Math.sin(t * 5) * .1, 1 - up * .07);
  }
  /* 구름이 화면을 덮었다가(k 1) 바깥으로 흩어져요(k 0) */
  const PUFF = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = Math.sqrt((i + .5) / 26); return [Math.cos(a) * r, Math.sin(a) * r, i]; });
  function puffs(k) { const R = Math.hypot(W, H) * .56, out = 1 + (1 - k) * 1.35; PUFF.forEach(([x, y, i]) => { const s = R * .36 * (k < .02 ? 0 : .35 + .65 * k); g.save(); soft(g, q, 5, .14); g.fillStyle = i % 2 ? '#F4F8FC' : SNOW; g.fill(blob(W / 2 + x * R * out, H / 2 + y * R * out, s * 1.25, s, i)); g.restore(); }); }
  const IN = still ? .2 : .55, UP = still ? .9 : 1.7 + height / 1000 * 2.5, FALL = still ? .5 : 1.7, OUT = still ? .3 : .9; let a = -30;
  audio.splash(); await go(IN, (u) => burst(u, st.time)); burst(1, st.time); box.classList.add('on'); await pause(40); try { await during(); } catch (e) { console.error(e); }
  let gurgle = 0; await go(UP, (u) => { a = mix(-30, height, 1 - (1 - u ** 2.3) ** 2.1); if (st.time > gurgle) { gurgle = st.time + .42; audio.puff(); } sky(a, st.time, 1); if (u < .07) { g.globalAlpha = 1 - u / .07; g.fillStyle = '#CDEFF4'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } depth.textContent = `하늘 ${Math.max(0, Math.round(a))} m`; });
  depth.textContent = `하늘 ${height} m`; title.textContent = cheer; audio.fanfare(); await go(still ? .8 : 1.5, (u) => sky(height + Math.sin(u * Math.PI) * 4, st.time, 1 - smooth(u * 1.5), smooth(u * 2.4 - 1)));
  audio.pop(); await go(FALL, (u) => { a = mix(height, Math.max(40, height - 330), u * u); sky(a, st.time, 0, 1); depth.textContent = `하늘 ${Math.round(mix(height, 20, u * u))} m`; if (u > .55) puffs(smooth((u - .55) / .45)); });
  box.classList.remove('on'); const end = go(OUT, (u) => { reset(); puffs(1 - smooth(u)); }); end.then(st.close); return { done: end };
}
