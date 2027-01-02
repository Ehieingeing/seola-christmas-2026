/* 퀴즈 대결 방송: 대결 시간이 되면 광장이 퀴즈 무대로 바뀌어요. 사회자 새벽이 문제를 읽고, 답을 고르는 시간이 끝나면 모두 동시에 답을 말하고, 정답 발표 뒤에 책상 앞 전광판의 점수가 올라가요.
   모두가 같은 장면을 보도록 지금 몇 번 문제인지는 시계로만 정해요 (PLAN). 서버가 진행하지 않아서 혼자 와도, 누가 나가도 멈추지 않아요.
   친구가 안 온 자리에는 주민이 앉아요. 주민의 답도 주사위로 정해져서 모두에게 똑같이 보이고, 순위에는 오르지 않아요.
   문제와 점수, 기록은 quiz.js. 중간에 나가면 남은 문제는 혼자 이어서 풀 수 있어요 */
import * as THREE from 'three';
import { Kit, rect, circle, textPlane, SEE } from '../../js/paper.js';
import { PAPER, VILLAGERS } from '../../js/config.js';
import { Sticker } from '../../js/actors.js';
import { CONTEST } from './data.js';
import { icon } from './icons.js';
import { save, touch } from './save.js';
import { live, line, myName } from './net.js';
import { kday } from './weather.js';
import { MATCH, opensAt, nowMs } from './weekend.js';
import { quizOf, quizRec, mixBy, dice } from './quiz.js';
import { WHO } from './mail.js';
import { penName } from './share.js';
import { PLACE } from './land.js';
import { el, btn } from './panels.js';

/* 초: 인사, 그리고 문제마다 읽기 · 고르기 · 다 같이 말하기 · 정답 발표, 마지막 인사 */
export const PLAN = { intro: 11, read: 4, pick: 15, say: 3.5, tell: 7, outro: 14 };
const STEP = PLAN.read + PLAN.pick + PLAN.say + PLAN.tell, N = MATCH.count, ALL = PLAN.intro + STEP * N, MC = 'rooster';
export const airAt = (day) => opensAt(day) + MATCH.gather * 6e4, endAt = (day) => airAt(day) + (ALL + PLAN.outro) * 1000;
/* 지금 장면 { p: 'wait'|'intro'|'read'|'pick'|'say'|'tell'|'outro'|'end', q: 문제 번호, t: 장면이 시작된 뒤 몇 초, left: 남은 초 } */
export function sceneAt(s) {
  if (s < 0) return { p: 'wait', q: -1, t: 0, left: -s }; if (s < PLAN.intro) return { p: 'intro', q: -1, t: s, left: PLAN.intro - s }; if (s >= ALL + PLAN.outro) return { p: 'end', q: N, t: 0, left: 0 }; if (s >= ALL) return { p: 'outro', q: N, t: s - ALL, left: ALL + PLAN.outro - s };
  const q = Math.floor((s - PLAN.intro) / STEP); let r = (s - PLAN.intro) % STEP; for (const p of ['read', 'pick', 'say', 'tell']) { if (r < PLAN[p]) return { p, q, t: r, left: PLAN[p] - r }; r -= PLAN[p]; } return { p: 'tell', q, t: PLAN.tell, left: 0 };
}

const LOW = -60, HALF = Math.PI / 2, WINE = '#8F3B45', GOLD = '#F2B93B', CREAM = '#FFF3DC', WOOD = '#B3743C', DARK = '#6B3F2A', C = { bucket: 'crayon' }, K = { bucket: 'kraft' }, G = { bucket: 'glow' };
const SEATS = [-1.5, .22, 1.94, 3.66], TINT = ['#F2789F', '#F2A33C', '#4C9AD6', '#5FAE6E'], STAND_IN = ['bunny', 'bear', 'penguin', 'cat'], RIGHT = [.62, .5, .58, .7];
/* 무대의 종이 부품. 섬의 광장에 세워 두는 것과 방송 화면이 같이 써요 */
function setKit(k) {
  k.box(9.6, .28, 4.4, DARK, { p: [0, .14, -.6], ...K }).box(9.4, .04, 4.2, '#C9504F', { p: [0, .3, -.6], ...C }).box(9.6, .1, .06, GOLD, { p: [0, .25, 1.62], ...C });
  k.box(9.2, .5, 1.5, WINE, { p: [0, .55, -1.95], ...C }).box(9.2, .06, 1.56, GOLD, { p: [0, .82, -1.95], ...C });
  k.box(9.4, 4.7, .12, '#3B2F63', { p: [0, 3.1, -2.9], ...C }); for (let i = 0; i < 5; i++) [-1, 1].forEach((s) => k.cyl(.17, .21, 4.5, i % 2 ? '#B33E45' : '#D2555A', { p: [s * (4.62 - i * .27), 3.05, -2.72 + (i % 2) * .05], n: 9, ...C }));
  k.box(9.9, .5, .5, '#7A2B38', { p: [0, 5.55, -2.75], ...C }).box(9.9, .07, .56, GOLD, { p: [0, 5.27, -2.75], ...C }); for (let i = 0; i < 9; i++) k.sheet([[-.52, 0], [.52, 0], [.46, -.34], [0, -.5], [-.46, -.34]], i % 2 ? '#D2555A' : '#B33E45', { t: .05, p: [-4.2 + i * 1.05, 5.28, -2.5], wobble: 0, ...C });
  [-1, 1].forEach((s) => k.cyl(.13, .16, 5.6, GOLD, { p: [s * 4.88, 2.8, -2.6], n: 12, ...C }).ball(.26, '#FFE27A', { p: [s * 4.88, 5.95, -2.6], n: 12, m: 9, ...G })); for (let i = 0; i < 17; i++) k.ball(.075, i % 2 ? '#FFE27A' : '#FFFDF6', { p: [-4.6 + i * .575, 5.84, -2.5], n: 8, m: 6, ...G });
  k.box(6.1, 2.4, .1, GOLD, { p: [1.05, 3.72, -2.72], ...C }).box(5.9, 2.22, .12, '#1F2A4A', { p: [1.05, 3.72, -2.69] });
  /* 사회자 책상과 마이크 */
  k.box(1.9, .5, 1.9, WINE, { p: [-3.55, .57, .55], ...C }).box(1.96, .06, 1.96, GOLD, { p: [-3.55, .84, .55], ...C }).box(1.3, .95, .55, WOOD, { p: [-3.55, 1.33, 1], ...K }).box(1.46, .09, .7, CREAM, { p: [-3.55, 1.85, 1], ...C }).sheet(circle(.28, 20), GOLD, { t: .04, p: [-3.55, 1.36, 1.3], wobble: 0, ...C }).stick([-3.02, 1.88, 1.1], [-3.08, 2.24, 1.05], .025, '#5B5B6E').ball(.085, '#3B3A4A', { p: [-3.09, 2.29, 1.05], n: 10, m: 8 });
  /* 참가자 책상 */
  SEATS.forEach((x, i) => { k.box(1.48, 1.12, .62, CREAM, { p: [x, .88, 1.05], ...C }).box(1.62, .1, .8, TINT[i], { p: [x, 1.49, 1.05], ...C }).box(1.52, .1, .66, TINT[i], { p: [x, .37, 1.05], ...C }).box(1.34, .78, .06, '#2B2A3A', { p: [x, .93, 1.37] }).cyl(.15, .18, .07, '#5B5B6E', { p: [x + .62, 1.57, 1.05], n: 14 }); });
}
/* 섬의 광장에 세워 두는 무대. 대결 시간 앞뒤로만 보여요 */
export function buildPlazaStage(scene) {
  const k = new Kit(); setKit(k); const g = k.build(), t = textPlane('퀴즈 대회', 4, { w: 512, h: 128, size: 104, color: '#FFE27A', font: '"Single Day"', weight: 400 }); t.position.set(1.15, 3.5, -2.6); g.add(t); g.position.set(PLACE.plaza.x + .9, .02, PLACE.plaza.z - 1.2); g.scale.setScalar(.62); g.visible = false; g.traverse((o) => { o.frustumCulled = false; }); scene.add(g); return g;
}
const paint = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, g: c.getContext('2d'), t }; };
function screen(w, h, pw, ph, x, y, z) { const p = paint(pw, ph), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: p.t, fog: false })); m.position.set(x, y, z); p.m = m; return p; }
const FONT = (s) => `400 ${s}px "Single Day", sans-serif`;
/* 글을 칸에 맞춰 여러 줄로 */
function wrap(g, text, x, y, wide, size, tall, gap = 1.22) {
  let s = size, rows; for (;;) { g.font = FONT(s); rows = []; let now = ''; text.split(' ').forEach((w) => { const q = now ? `${now} ${w}` : w; if (g.measureText(q).width > wide && now) { rows.push(now); now = w; } else now = q; }); rows.push(now); if (rows.length * s * gap <= tall && rows.every((r) => g.measureText(r).width <= wide) || s < 24) break; s -= 4; }
  rows.forEach((r, i) => g.fillText(r, x, y + (i - (rows.length - 1) / 2) * s * gap));
}

/* env: renderer, art(who) 캐릭터 그림, guests() 주민 그림, audio, onOn(켜짐), onStand() 광장으로 옮기기, still, tip · quiz: quiz.js */
export function createQuizShow({ renderer, art, guests, audio, onOn, onStand, still, tip, kindOf, done, resume }) {
  const num = el('span', 'qs-num'), say = el('p', 'qs-say'), text = el('h3', 'qs-text'), pic = el('div', 'qz-shade qs-pic'), opts = el('div', 'qs-opts'), bar = el('i'), time = el('div', 'thinbar qz-time', bar), foot = el('div', 'qs-foot'), words = el('div', 'qs-words'), rain = el('div', 'qs-rain');
  const box = el('section', 'mill quizshow', words, rain, el('div', 'qs-top', num), btn('나가기', 'plain', () => leave()), el('div', 'qs-panel', say, time, pic, text, opts, foot)); box.hidden = true; box.tabIndex = -1; box.setAttribute('aria-label', '퀴즈 대결 무대'); say.setAttribute('aria-live', 'polite'); document.body.append(box);
  let S = null; const camera = new THREE.PerspectiveCamera(38, 1, .3, 120), v = new THREE.Vector3(), friends = new Map();

  /* ---------- 무대 세우기 ---------- */
  function sky() {
    const p = paint(512, 512), g = p.g, s = g.createLinearGradient(0, 0, 0, 512); ['#232858', '#5A4A8E', '#C9789A', '#F6B98C'].forEach((q, i) => s.addColorStop([0, .42, .72, 1][i], q)); g.fillStyle = s; g.fillRect(0, 0, 512, 512); const d = dice(11); g.fillStyle = '#FFF6D8'; for (let i = 0; i < 70; i++) { g.globalAlpha = .4 + d() * .6; g.beginPath(); g.arc(d() * 512, d() * 230, .8 + d() * 1.6, 0, 7); g.fill(); } g.globalAlpha = 1; return p.t;
  }
  function stage() {
    const scene = new THREE.Scene(), root = new THREE.Group(); scene.background = sky(); scene.fog = new THREE.Fog('#5A4A8E', 46, 112); scene.add(new THREE.HemisphereLight('#FFF3E4', '#8A6FA0', 2.1)); const sun = new THREE.DirectionalLight('#FFF0CF', 1.7); sun.position.set(3, 9, 8); scene.add(sun); root.position.y = LOW; scene.add(root);
    const k = new Kit(); k.cyl(60, 60, .1, '#C7A47C', { p: [0, -.06, 0], n: 60, ...K }); for (let r = 0; r < 5; r++) k.ring(6 + r * 2.4, .05, '#F3E2C4', { p: [0, .005, 0], r: [HALF, 0, 0], n: 60 }); setKit(k); SEATS.forEach((x) => k.box(1.3, .74, .8, WOOD, { p: [x, .68, .2], ...K }));
    for (let i = 0; i < 26; i++) { const q = i / 25, x = -7.4 + q * 14.8, y = 7.1 - Math.sin(q * Math.PI) * 1; k.ball(.1, ['#FFE27A', '#F7A9BE', '#9ADBE8', '#FFFDF6'][i % 4], { p: [x, y, -2.2], n: 8, m: 6, ...G }); }     /* 광장 둘레의 집과 나무 */
    [[-14, 4, 3.4, '#4B3D78'], [-8.6, 3, 2.6, '#5C4A8E'], [8.6, 3.2, 2.8, '#5C4A8E'], [14, 4.2, 3.6, '#4B3D78'], [-20, 4, 3, '#5C4A8E'], [20, 4, 3, '#5C4A8E']].forEach(([x, w, h, c]) => { k.sheet([[-w / 2, 0], [w / 2, 0], [w / 2, h], [w / 2 + .4, h], [0, h + 2], [-w / 2 - .4, h], [-w / 2, h]], c, { t: .1, p: [x, 0, -13], wobble: 0 }); [-.24, .24].forEach((s) => k.box(w * .2, h * .26, .06, '#FFD982', { p: [x + w * s, h * .55, -12.9], ...G })); }); [[-11.3, 1.5], [-5.9, 1.2], [6, 1.3], [11.3, 1.6], [-17, 1.5], [17, 1.5]].forEach(([x, r]) => { k.cyl(.14, .2, 1.4, DARK, { p: [x, .7, -12], n: 8 }); [[0, 1.9, 1], [-.7, 1.5, .7], [.7, 1.5, .7]].forEach(([a, b, c]) => k.sheet(circle(r * c, 18), '#3E6B62', { t: .1, p: [x + a * r, .8 + b * r * .8, -12 + c * .1], wobble: 0 })); });
    const solid = k.build({ cast: false }); solid.traverse((o) => { o.frustumCulled = false; }); root.add(solid);
    /* 관객석: 주민들의 뒷모습 */
    const a = new Kit(), dd = dice(23), FUR = ['#6E5A8C', '#7A4F6E', '#57628F', '#8A6350', '#4F7078']; for (let r = 0; r < 4; r++) for (let i = 0; i < 9 + r; i++) { const x = (i - (8 + r) / 2) * 1.22 + (dd() - .5) * .3, z = 6.9 + r * 1.9, c = FUR[Math.floor(dd() * 5)], e = dd(), h = .52 + dd() * .1; a.ball(h, c, { p: [x, .85, z], n: 14, m: 10 }).cyl(h * .8, h * 1.05, .8, c, { p: [x, .25, z], n: 14 }); [-1, 1].forEach((s) => { if (e < .3) a.ball(.13, c, { p: [x + s * .15, 1.55, z], s: [.8, 2.2, .7], n: 10, m: 8 }); else if (e < .65) a.ball(.17, c, { p: [x + s * .36, 1.28, z], n: 10, m: 8 }); else a.cone(.17, .36, c, { p: [x + s * .28, 1.36, z], n: 4 }); }); } const crowd = a.build({ cast: false }); crowd.traverse((o) => { o.frustumCulled = false; }); root.add(crowd);
    const sign = screen(5, .5, 1000, 100, 0, 5.53, -2.3); Object.assign(sign.g, { fillStyle: '#7A2B38' }); sign.g.fillRect(0, 0, 1000, 100); Object.assign(sign.g, { fillStyle: '#FFE9A8', font: FONT(84), textAlign: 'center', textBaseline: 'middle' }); sign.g.fillText('종이섬 퀴즈 대회', 500, 54); root.add(sign.m);
    const big = screen(5.7, 2.05, 1140, 410, 1.05, 3.72, -2.6); root.add(big.m); const beams = [-4, 4].map((x, i) => { const g = new THREE.ConeGeometry(1.9, 9, 24, 1, true); g.translate(0, -4.5, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: i ? '#FFE9B0' : '#FFD0DE', transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); m.position.set(x, 8, .6); root.add(m); return m; });
    const seats = SEATS.map((x, i) => { const led = screen(1.26, .7, 378, 210, x, .93, 1.41), lamp = new THREE.Mesh(new THREE.SphereGeometry(.14, 14, 10), new THREE.MeshBasicMaterial({ color: '#6B6475', fog: false })); lamp.position.set(x + .62, 1.66, 1.05); root.add(led.m, lamp); const bub = el('div', 'qs-word'); bub.hidden = true; words.append(bub); return { x, i, led, lamp, bub, who: '', key: '', name: '', score: -1, sticker: null, said: '' }; });
    const mc = new Sticker(MC, guests()[MC]); mc.root.position.set(-3.55, 1.3, .25); root.add(mc.root); return { scene, root, big, sign, crowd, beams, seats, mc };
  }
  /* 누가 어느 자리에 앉는지. 친구가 오면 주민이 자리를 비켜 줘요 */
  function seatUp() {
    S.v.seats.forEach((q, i) => {
      const who = WHO[i], f = who === save.who ? { me: 1, name: myName() } : [...friends.values()].find((r) => r.w === who && r.d === S.day), key = f ? who : STAND_IN[i]; if (q.key !== key) { const swap = q.key; if (q.sticker) q.sticker.root.removeFromParent(); q.key = key; q.who = f ? who : ''; q.sticker = new Sticker(key, f ? art(who) : guests()[key]); q.sticker.root.position.set(q.x, 1.05, .22); S.v.root.add(q.sticker.root); q.score = -1; if (swap) { q.sticker.hop(.9, true); audio.pick(); } }
      q.name = f ? f.name : VILLAGERS[key].name;
    });
  }
  /* 전광판: 점수와 이름 */
  function led(q, score, flash = 0) { const sig = `${score}|${q.name}|${flash}`; if (q.sig === sig) return; q.sig = sig; const { g, t } = q.led; g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.fillStyle = '#14131F'; g.fillRect(0, 0, 252, 140); g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 4; y < 140; y += 7) g.fillRect(0, y, 252, 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = flash === 2 ? '#7CF29A' : '#FFB53E'; g.shadowBlur = 14; g.fillStyle = flash === 2 ? '#A6FFBC' : flash === 1 ? '#FF9C8A' : '#FFD25E'; g.font = FONT(88); g.fillText(String(score), 126, 50); g.shadowBlur = 0; g.fillStyle = '#FFF3DC'; g.font = FONT(43); g.fillText(q.name, 126, 113, 238); t.needsUpdate = true; }
  function board(draw) { const { g, t } = S.v.big; g.fillStyle = '#18224A'; g.fillRect(0, 0, 1140, 410); const r = g.createRadialGradient(570, 190, 40, 570, 205, 620); r.addColorStop(0, 'rgba(120,150,255,.32)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 1140, 410); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g); t.needsUpdate = true; }

  /* ---------- 답과 점수 ---------- */
  /* 주민의 답: 주사위로 정해서 모두에게 똑같이 보여요 */
  const extra = (i, q) => { const d = dice(S.seed + i * 977 + q * 131), right = S.order[q].indexOf(S.list[q][1][0]), hit = d() < RIGHT[i], other = [0, 1, 2, 3].filter((n) => n !== right && n < S.order[q].length); return { a: hit ? right : other[Math.floor(d() * other.length)], at: 3 + d() * 10 }; };
  const answerOf = (seat, q) => { if (seat.who === save.who) return S.pick.q === q ? S.pick.a : -1; if (seat.who) { const f = [...friends.values()].find((r) => r.w === seat.who); return f && f.q === q ? f.a : -1; } return extra(seat.i, q).a; };
  const rightOf = (q) => S.order[q].indexOf(S.list[q][1][0]);
  /* told: 정답을 발표한 문제 수 */
  const scoreOf_ = (seat, told) => { if (seat.who === save.who) { const r = quizRec(S.day); return (r ? r.c : 0) + MATCH.bonus; } if (seat.who) { const f = [...friends.values()].find((r) => r.w === seat.who); return (f ? f.c : 0) + MATCH.bonus; } let n = MATCH.bonus; for (let q = 0; q < told; q++) if (extra(seat.i, q).a === rightOf(q)) n++; return n; };
  const shout = () => { S.beat = 0; const r = quizRec(S.day); live.send('quiz', { d: S.day, n: r ? r.i : -1, c: r ? r.c : 0, j: 1, q: S.pick.q, a: S.pick.a }); };
  function hear(p, m) { if (!m.j) return; friends.set(p.id, { w: p.who, name: line(p.name, 8), d: m.d, c: m.c, q: Number.isInteger(m.q) && m.q >= 0 && m.q < N ? m.q : -1, a: Number.isInteger(m.a) && m.a >= 0 && m.a < 4 ? m.a : -1, at: performance.now() }); if (S) seatUp(); }
  function choose(a) { const now = sceneAt(S.s); if (now.p !== 'pick') return; S.pick = { q: now.q, a, left: now.left }; audio.pop(); [...opts.children].forEach((b, i) => { b.classList.toggle('on', i === a); b.setAttribute('aria-pressed', String(i === a)); }); foot.textContent = '정했어요! 시간이 끝나기 전에는 바꿀 수 있어요.'; shout(); }

  /* ---------- 사회자 ---------- */
  function speak(t) { if (say.dataset.t === t) return; say.dataset.t = t; say.replaceChildren(el('b', '', VILLAGERS[MC].name), t); S.v.mc.talking = Math.min(2.4, t.length * .08); const n = S.tag = (S.tag || 0) + 1; for (let i = 0; i < Math.min(7, t.length / 3); i++) setTimeout(() => { if (S && S.tag === n) audio.blip(VILLAGERS[MC].pitch); }, i * 95); }
  const COUNT = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'], WAIT = ['꼬끼오! 어서 오세요, 자리에 앉아 주세요!', '친구가 안 온 자리에는 주민이 앉아요. 만만치 않답니다!', '답은 시간이 끝나면 다 같이 말해요. 그 전에는 비밀!', '일찍 온 여러분에게 2점을 미리 드렸어요. 전광판을 보세요!', '같은 점수면 빨리 고른 친구가 앞이에요.'];
  function words_(q, told) { const list = S.v.seats.map((s) => answerOf(s, q)), ok = list.filter((a) => a === rightOf(q)).length, text_ = S.list[q][1][0], head = `정답은 ${rightOf(q) + 1}번, "${text_}"! `; return head + (ok === 4 ? '와, 모두 맞혔어요!' : !ok ? '이런, 아무도 못 맞혔네요!' : ok === 1 ? `${S.v.seats[list.findIndex((a) => a === rightOf(q))].name}님 혼자 맞혔어요!` : told === 5 ? '벌써 절반이에요!' : ''); }
  /* 장면이 바뀔 때마다 한 번 */
  function turn(now) {
    const { p, q } = now, V = S.v, name = CONTEST[S.k].name; box.dataset.p = p; foot.textContent = ''; pic.hidden = text.hidden = opts.hidden = time.hidden = true; V.seats.forEach((s) => { s.bub.hidden = true; s.bub.className = 'qs-word'; }); num.textContent = q >= 0 && q < N ? `문제 ${q + 1} / ${N}` : name;
    if (p === 'wait') { S.hint = -1; board((g) => { g.fillStyle = '#FFE27A'; g.font = FONT(130); g.fillText(name, 570, 205, 1040); }); }
    if (p === 'intro') { audio.fanfare(); S.hint = -1; begin(); board((g) => { g.fillStyle = '#FFE27A'; g.font = FONT(130); g.fillText(name, 570, 160, 1040); g.fillStyle = '#FFF3DC'; g.font = FONT(58); g.fillText('열 문제, 한판 대결!', 570, 300); }); }
    if (p === 'read' || p === 'pick') {
      const [title, , , shade] = S.list[q]; text.textContent = title; text.hidden = false; if (shade) { pic.replaceChildren(icon(shade, 96)); pic.classList.remove('lit'); pic.hidden = false; }
      if (p === 'read') { speak(q === N - 1 ? '이제 마지막 문제입니다!' : `${COUNT[q]} 번째 문제입니다!`); audio.paper(); if (shade) shadow(shade, 0, title); else board((g) => { g.fillStyle = '#9FB4FF'; g.font = FONT(52); g.fillText(`문제 ${q + 1}`, 570, 56); g.fillStyle = '#FFFDF6'; wrap(g, title, 570, 235, 1030, 84, 290); }); }
      else { speak('자, 정답을 골라 주세요!'); const mine = S.pick.q === q ? S.pick.a : -1; opts.replaceChildren(...S.order[q].map((o, i) => { const b = btn('', `plain qs-opt${i === mine ? ' on' : ''}`, () => choose(i)); b.replaceChildren(el('i', '', String(i + 1)), el('span', '', o)); b.setAttribute('aria-pressed', String(i === mine)); return b; })); opts.hidden = time.hidden = false; }
    }
    if (p === 'say') { speak('시간 끝! 하나, 둘, 셋, 정답은?'); text.hidden = false; V.seats.forEach((s) => { const a = answerOf(s, q), o = S.order[q][a]; s.bub.replaceChildren(el('b', '', a < 0 ? '...' : `${a + 1}번!`), a < 0 || o.length > 7 ? '' : el('span', '', o)); s.at = a < 0 ? 1.2 : .8; }); S.pop = false; }
    if (p === 'tell') { settle(q); told(q, now); }
    if (p === 'outro') { done(S.day); const list = V.seats.map((s) => ({ s, n: scoreOf_(s, N) })), top = Math.max(...list.map((r) => r.n)), best = list.filter((r) => r.n === top); audio.fanfare(); speak(`오늘 무대의 1등은 ${best.map((r) => r.s.name).join(', ')}! ${top}점입니다. 모두 수고하셨어요!`); best.forEach((r) => { r.s.bub.replaceChildren(el('b', '', '1등!')); r.s.bub.classList.add('ok'); r.s.bub.hidden = false; }); S.best = best.map((r) => r.s);
      board((g) => { g.fillStyle = '#FFE27A'; g.font = FONT(54); g.fillText('오늘의 결과', 570, 46); list.slice().sort((a, b) => b.n - a.n).forEach((r, i) => { g.textAlign = 'left'; g.fillStyle = i ? '#FFF3DC' : '#FFE27A'; g.font = FONT(62); g.fillText(r.s.name, 250, 130 + i * 76, 480); g.textAlign = 'right'; g.fillText(`${r.n}점`, 890, 130 + i * 76); }); }); if (!still) confetti(); foot.replaceChildren(btn('내 결과 보기', 'green', () => close(true))); }
  }
  const shadow = (id, lit, title) => { const im = icon(id, 200), draw = () => { if (!S) return; board((g) => { g.fillStyle = '#9FB4FF'; g.font = FONT(50); g.fillText(title, 570, 42); g.fillStyle = '#FFF0B8'; g.beginPath(); g.ellipse(570, 240, 290, 160, 0, 0, 7); g.fill(); const p = paint(290, 290); p.t.dispose(); p.g.drawImage(im, 0, 0, 290, 290); if (!lit) { p.g.globalCompositeOperation = 'source-in'; p.g.fillStyle = '#2B2A3A'; p.g.fillRect(0, 0, 290, 290); } g.drawImage(p.c, 425, 95); }); }; if (im.complete && im.naturalWidth) draw(); else im.onload = draw; };
  /* 내 답을 기록에 적어요 */
  function begin() { if (!quizRec(S.day)) { save.contest.qz[S.day] = { k: S.k, i: 0, c: 0, l: 0, t: 0, v: 1, x: 0 }; touch(); shout(); } }
  function settle(q) { const r = quizRec(S.day); if (!r || r.i !== q) return; if (S.pick.q === q && S.pick.a === rightOf(q)) { r.c++; r.l = Math.min(999, r.l + S.pick.left / PLAN.pick * 99.9); } r.i++; touch(); shout(); }
  function told(q, now) {
    const V = S.v, ok = rightOf(q), [title, , why, shade] = S.list[q], mine = answerOf(V.seats.find((s) => s.who === save.who), q); speak(words_(q, q + 1)); text.hidden = false; text.textContent = title; foot.textContent = why; if (shade) { pic.hidden = false; pic.classList.add('lit'); shadow(shade, 1, S.list[q][1][0]); } else board((g) => { g.fillStyle = '#A6FFBC'; g.font = FONT(54); g.fillText('정답', 570, 50); g.fillStyle = '#FFE27A'; wrap(g, `${ok + 1}번 ${S.order[q][ok]}`, 570, 175, 1030, 130, 190); });
    V.seats.forEach((s) => { const a = answerOf(s, q), hit = a === ok; s.bub.replaceChildren(el('b', '', hit ? '딩동댕!' : '땡!')); s.bub.classList.add(hit ? 'ok' : 'no'); s.bub.hidden = false; if (hit) s.sticker.hop(.8); s.flash = hit ? 2 : 1; }); if (mine === ok) audio.coin(); else audio.nibble();
  }
  function confetti() { rain.replaceChildren(...Array.from({ length: 40 }, (_, i) => { const d = el('i'); d.style.cssText = `left:${(i * 37) % 100}%;background:${[PAPER.red, PAPER.yellow, PAPER.blue, PAPER.pink, PAPER.green][i % 5]};animation-delay:${(i * .13) % 2.6}s;animation-duration:${2.6 + (i % 5) * .35}s`; return d; })); }

  /* ---------- 그리기 ---------- */
  function frame(dt) {
    if (!S) return; const real = (nowMs() - airAt(S.day)) / 1000, jump = real - S.s; S.s = real; S.t += dt; S.beat += dt; const now = sceneAt(real), V = S.v, sig = `${now.p}${now.q}`;
    /* 화면을 오래 가려 두었다가 돌아오면 놓친 문제는 혼자 풀게 해요 */
    if (jump > 9 && S.sig && now.p !== 'wait' && now.p !== 'intro' && (quizRec(S.day) || { i: 0 }).i < Math.min(N, now.q)) { leave('자리를 비운 사이 문제가 지나갔어요. 남은 문제는 혼자 이어서 풀 수 있어요'); return; }
    if (now.p === 'end') { close(true); return; } if (S.sig !== sig) { S.sig = sig; seatUp(); turn(now); } if (S.beat > 4) { shout(); for (const [id, f] of friends) if (performance.now() - f.at > 6e4) friends.delete(id); }
    if (now.p === 'wait') { const n = Math.floor(S.t / 6) % WAIT.length; if (n !== S.hint) { S.hint = n; speak(WAIT[n]); } const t = `첫 문제까지 ${Math.floor(now.left / 60)}:${String(Math.floor(now.left % 60)).padStart(2, '0')}`; if (foot.textContent !== t) foot.textContent = t; }
    if (now.p === 'intro') { const n = now.t < 5.5 ? 0 : 1; if (S.hint !== n) { S.hint = n; speak(n ? `오늘의 종목은 ${CONTEST[S.k].name}! 열 문제를 냅니다. 준비되셨나요?` : '꼬끼오! 종이섬 퀴즈 대회, 사회를 맡은 기자 새벽입니다!'); } }
    if (now.p === 'pick') { bar.style.width = `${now.left / PLAN.pick * 100}%`; bar.classList.toggle('hot', now.left < 5); const n = Math.ceil(now.left); if (n !== S.tick) { S.tick = n; if (n < 4) audio.pop(); } }
    if (now.p === 'say' && !S.pop && now.t > .9) { S.pop = true; V.seats.forEach((s) => { s.bub.hidden = false; s.sticker.talking = .9; s.sticker.hop(.35); }); audio.pick(); }
    const told_ = now.q < 0 ? 0 : now.p === 'tell' ? now.q + 1 : Math.min(N, now.q);
    V.seats.forEach((s) => { const has = now.p === 'pick' && now.q >= 0 && (s.who ? answerOf(s, now.q) >= 0 : now.t > extra(s.i, now.q).at); s.lamp.material.color.set(has || now.p === 'say' && answerOf(s, now.q) >= 0 ? '#FFE27A' : now.p === 'tell' ? s.flash === 2 ? '#7CF29A' : '#F2786A' : '#6B6475'); led(s, scoreOf_(s, told_), now.p === 'tell' && now.t < 2.6 ? s.flash : 0); if (now.p === 'outro' && S.best && S.best.includes(s) && !still) s.sticker.hop(.6); s.sticker.update(dt, 0, 0, S.t); });
    V.crowd.position.y = still ? 0 : now.p === 'outro' || now.p === 'tell' && now.t < 2 ? Math.abs(Math.sin(S.t * 9)) * .13 : Math.sin(S.t * 1.6) * .02; V.mc.update(dt, 0, 0, S.t); V.beams.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (.42 + (still ? 0 : Math.sin(S.t * .7 + i * 2) * .16)); });
    /* 무대가 화면 위쪽에 꽉 차게: 좁은 화면일수록 뒤로 물러나고, 아래쪽은 문제 칸에 내줘요 */
    const W = innerWidth, H = innerHeight, a = W / H, panel = box.querySelector('.qs-panel').offsetHeight * (parseFloat(getComputedStyle(box.querySelector('.qs-panel')).zoom) || 1), free = Math.max(H * .34, H - Math.max(panel, H * .3) - 10), tan = Math.tan(camera.fov * Math.PI / 360), d = Math.max(4.75 / (tan * a), 3.45 / (tan * free / H)), shift = H / 2 - free / 2 - 14; S.shift = S.shift === undefined ? shift : S.shift + (shift - S.shift) * Math.min(1, dt * 5); S.d = S.d === undefined ? d : S.d + (d - S.d) * Math.min(1, dt * 5);
    V.crowd.position.z = Math.max(0, S.d - 16) * .42; camera.aspect = a; camera.setViewOffset(W, H, 0, S.shift, W, H); camera.position.set(0, LOW + 2.9 + S.d * .12, S.d); camera.lookAt(0, LOW + 2.95, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); SEE.w = 0; renderer.render(V.scene, camera);
    V.seats.forEach((s, i) => { if (s.bub.hidden) return; v.set(s.x, LOW + 2.84 + (S.sig[0] === 's' ? (i % 2) * .34 : 0), .2).project(camera); s.bub.style.left = `${Math.max(44, Math.min(W - 44, (v.x + 1) / 2 * W))}px`; s.bub.style.top = `${(1 - v.y) / 2 * H}px`; });
  }

  /* ---------- 들어가고 나가기 ---------- */
  const canJoin = (day) => !quizRec(day) && nowMs() < airAt(day) && nowMs() >= opensAt(day) - MATCH.lobby * 6e4;
  function open(day) {
    if (S || !canJoin(day)) return false; const k = kindOf(day), list = quizOf(k, day), seed = Math.floor(Date.parse(day) / 864e5) * 17 + k.length; words.replaceChildren(); rain.replaceChildren(); delete say.dataset.t;
    S = { day, k, list, seed, order: list.map((q, i) => mixBy(q[1], dice(seed + i * 53))), pick: { q: -1, a: -1, left: 0 }, s: (nowMs() - airAt(day)) / 1000, t: 0, beat: 0, sig: '', v: stage() }; box.hidden = false; document.body.classList.add('milling', 'quizzing'); onOn(true); onStand(WHO.indexOf(save.who)); seatUp(); audio.fanfare(); shout(); box.focus({ preventScroll: true }); return true;
  }
  function close(finished) {
    if (!S) return; const { day, v: V } = S; S = null; V.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { if (o instanceof THREE.Mesh && m.isMeshBasicMaterial && m.map && V.seats.some((s) => s.led.m === o) || m === V.big.m.material || m === V.sign.m.material) { m.map.dispose(); m.dispose(); } }); }); V.scene.background.dispose(); words.replaceChildren(); rain.replaceChildren(); camera.clearViewOffset(); box.hidden = true; document.body.classList.remove('milling', 'quizzing'); onOn(false); if (finished) resume(day);
  }
  function leave(t) { const r = S && quizRec(S.day); close(false); tip(t || (r ? '무대에서 내려왔어요. 남은 문제는 대회장에서 혼자 이어서 풀 수 있어요' : '무대에서 내려왔어요. 시작하기 전에 돌아오면 참석할 수 있어요'), 5000); }
  addEventListener('keydown', (e) => { if (!S) return; if (e.code === 'Escape') { e.preventDefault(); leave(); } else if (/^[1-4]$/.test(e.key)) { const q = sceneAt(S.s).q; if (S.order[q] && Number(e.key) <= S.order[q].length) choose(Number(e.key) - 1); e.preventDefault(); } });
  return { open, hear, frame, canJoin, close, get on() { return !!S; }, get state() { return S; } };
}
