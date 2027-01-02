/* 반려동물: 데려오기, 밥 주기, 쓰다듬기, 졸졸 따라다니기, 반짝이는 땅 찾아 주기. 친구들의 반려동물도 여기서 따라다녀요
   PET을 고치면 값과 시간을 바꿀 수 있어요. 그림은 petart.js */
import { Sticker } from '../../js/actors.js';
import { PAPER } from '../../js/config.js';
import { ITEMS, ISLAND, TEXT } from './data.js';
import { save, touch, countOf, spend } from './save.js';
import { line } from './net.js';
import { icon } from './icons.js';
import { kday } from './weather.js';
import { PETS, petArt, petPicture } from './petart.js';
import { el, btn, head, josa } from './panels.js';
import { tally } from './todo.js';

/* love: 하트가 하나씩 늘어나는 친한 정도 · pat, feed: 다시 친해질 수 있을 때까지 (초) · hungry: 배고파지는 때 (초) */
export const PET = { love: [0, 12, 40, 90, 160], pat: 600, feed: 3 * 3600, hungry: 14 * 3600, patLove: 2, feedLove: 6, treatLove: 10, food: 20 };
const FISH = ['river', 'pond', 'sea', 'reef', 'deep'], LIKES = { cat: FISH, dog: ['food', 'crop', 'fruit'] }, HEARTS = ['#F58FB0', '#E8485C', '#FFC2D1'];
export const petOf = (v) => (Array.isArray(v) && Object.hasOwn(PETS, v[0]) && Number.isInteger(v[1]) && v[1] >= 0 && v[1] < 4 ? { kind: v[0], look: v[1] } : null);

/* 앞사람이 걸은 자리를 그대로 밟아서, 벽이나 물에 걸리지 않아요 */
class Follower {
  constructor(spec, cast) { this.spec = spec; this.art = petArt(spec.kind, spec.look); this.s = new Sticker(`pet-${spec.kind}`, this.art); this.cast = cast; cast.push(this.s); this.x = this.z = 0; this.trail = []; this.fresh = true; this.still = 0; this.seat = null; this.turn = 1; this.napping = false; this.path = null; this.s.root.visible = false; }
  gone() { const r = this.s.root; r.removeFromParent(); r.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); this.s.face.dispose(); this.s.kraft.dispose(); const i = this.cast.indexOf(this.s); if (i >= 0) this.cast.splice(i, 1); }
  nap(on) { if (this.napping === on) return; this.napping = on; this.s.face.map = on ? this.art.nap : this.art.front; }
  go(x, z, speed, dt) { const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz), k = Math.min(d, speed * dt); if (d > .001) { this.x += dx / d * k; this.z += dz / d * k; if (Math.abs(dx) > .06) this.side = dx < 0 ? 1 : -1; } return d - k; }
  step(dt, clock, t, home, show, env) {
    const root = this.s.root; root.visible = show; if (!show) { this.fresh = true; return; }
    let d = Math.hypot(t.x - this.x, t.z - this.z); if (root.parent !== home) { home.add(root); this.fresh = true; }
    if (this.fresh || d > 14 && !this.path) { this.fresh = false; this.path = null; this.trail.length = 0; const p = this.beside(t, env) || t; this.x = p.x; this.z = p.z; root.position.y = env.floorY(this.x, this.z); d = 1; }
    this.still = Math.hypot(t.x - (this.tx || 0), t.z - (this.tz || 0)) < .015 ? this.still + dt : 0; this.tx = t.x; this.tz = t.z;
    const end = this.trail[this.trail.length - 1]; if (!end || Math.hypot(end.x - t.x, end.z - t.z) > .28) { this.trail.push({ x: t.x, z: t.z }); if (this.trail.length > 90) this.trail.shift(); }
    let speed = 0; const bx = this.x, bz = this.z;
    if (this.path) { speed = this.quick || 3.6; if (this.path.length && this.go(this.path[0].x, this.path[0].z, speed, dt) < .08) this.path.shift(); if (!this.path.length) { this.path = null; this.trail.length = 0; if (this.then) { const f = this.then; this.then = null; f(); } } }
    else if (this.wait) { this.side = t.x < this.x ? 1 : -1; }
    else if (d > 1.35 || d > 1 && this.still < .2 && this.speed > .3) { this.seat = null; speed = Math.min(9.5, 1.5 + (d - .9) * 3.4); let left = speed * dt; while (left > 0 && this.trail.length) { const p = this.trail[0], q = Math.hypot(p.x - this.x, p.z - this.z); this.go(p.x, p.z, left / dt, dt); left -= q; if (Math.hypot(p.x - this.x, p.z - this.z) < .05) this.trail.shift(); else break; } }
    else { this.trail.length = 0; if (this.still > .35) { if (!this.seat) this.seat = this.beside(t, env) || { x: this.x, z: this.z }; if (Math.hypot(this.seat.x - this.x, this.seat.z - this.z) > .05) { speed = 2.4; this.go(this.seat.x, this.seat.z, speed, dt); } else this.side = t.x < this.x ? 1 : -1; } }
    this.speed = Math.hypot(this.x - bx, this.z - bz) / Math.max(dt, .001); this.nap(this.still > 24 && this.speed < .1 && !this.wait && !this.path);
    /* 종이를 뒤집듯이 방향을 바꿔요 */
    this.turn += ((this.side || 1) - this.turn) * Math.min(1, dt * 11); root.scale.x = Math.abs(this.turn) < .08 ? .08 : this.turn;
    root.position.set(this.x, root.position.y + (env.floorY(this.x, this.z) - root.position.y) * Math.min(1, dt * 12), this.z); this.s.update(dt, this.speed > .3 ? Math.min(4, this.speed) : 0, 0, this.napping ? clock * .5 : clock);
    if (!this.napping && this.speed < .1 && Math.random() < dt * .09) this.s.hop(.35);
  }
  /* 옆자리: 앞사람에게 가려지지 않는 곳 */
  beside(t, env) { const q = this.x < t.x ? -1 : 1; return [[q * 1.1, .14], [-q * 1.1, .14], [q * 1, -.4], [-q * 1, -.4], [.3, 1.1], [q * .7, .5]].map(([a, b]) => ({ x: t.x + a, z: t.z + b })).find((p) => env.canWalk(p.x, p.z) && env.clear(t.x, t.z, p.x, p.z)) || null; }
}

export function createPets({ audio, bits, coins, tip, panels, cast, scene, getRoom, pos, env, free, dig, route, goalStep, onChange }) {
  let mine = null, clock = 0, huntAt = 70 + Math.random() * 40, said = '', swap = false, choice = { kind: 'dog', look: 0, name: '' };
  const p = () => save.pet, now = () => Date.now(), level = () => PET.love.filter((n) => p().love >= n).length, ago = (t) => (now() - t) / 1000, hungry = () => ago(p().fed) > PET.hungry, voice = (kind = p().kind) => audio[kind === 'dog' ? 'bark' : 'meow'](), cry = () => (p().kind === 'dog' ? '멍!' : '야옹!');
  const today = () => { const d = kday(); if (p().day !== d) { p().day = d; p().found = 0; } return p(); };
  function sync() { const s = p() && !p().home ? p() : null; if (mine && (!s || s.kind !== mine.spec.kind || s.look !== mine.spec.look)) { mine.gone(); mine = null; } if (s && !mine) mine = new Follower({ kind: s.kind, look: s.look }, cast); }
  const hearts = (n) => { if (mine && mine.s.root.visible) bits.burst([mine.x, 1.1, mine.z + .1], n, HEARTS, { speed: 1.7, up: 1.6, life: 1.2 }); };
  /* 친해지기 */
  function love(n) { const was = level(); p().love = Math.min(9999, p().love + n); touch(); if (level() > was) { audio.fanfare(); hearts(30); setTimeout(() => tip(`${josa(p().name, '과', '와')} 더 친해졌어요! ${'♥'.repeat(level())}${was === 1 ? ' 이제 반짝이는 땅을 찾아 줘요' : ''}`, 5200), 500); return true; } return false; }
  function pat() { const close = ago(p().pat) > PET.pat; voice(); hearts(close ? 14 : 6); if (mine) { mine.nap(false); mine.still = 1; mine.s.hop(.6); } if (close) { tally('pat'); p().pat = now(); if (!love(PET.patLove)) tip(`${josa(p().name, '이', '가')} 기분 좋아해요. ${cry()}`, 2600); } return close; }
  const treats = () => { const list = LIKES[p().kind], ids = [...new Set(save.bag.map((b) => b.id))]; return ids.filter((id) => list.includes(ITEMS[id].kind) && ITEMS[id].price <= 320).slice(0, 12); };
  function feed(id) {
    const full = ago(p().fed) < PET.feed; if (full) { audio.nibble(); page(`${josa(p().name, '은', '는')} 배가 불러요. ${left(PET.feed - ago(p().fed))} 뒤에 또 먹을 수 있어요.`); return; }
    if (id ? !spend(id) : save.coins < PET.food) { audio.nibble(); page(id ? '가방에 없어요.' : `${josa(ISLAND.coin, '이', '가')} 모자라요. 가방에 있는 먹이를 줘 보세요.`); return; } if (!id) coins(-PET.food);
    p().fed = now(); audio.pick(); voice(); hearts(18); if (mine) mine.s.hop(.8); love(id ? PET.treatLove : PET.feedLove); page(id ? `${josa(ITEMS[id].name, '을', '를')} 맛있게 먹었어요! 제일 좋아하는 먹이예요.` : '냠냠! 맛있게 먹었어요.');
  }
  const left = (s) => (s > 5400 ? `${Math.round(s / 3600)}시간` : `${Math.max(1, Math.ceil(s / 60))}분`);

  /* ---------- 반짝이는 땅 찾기: 하트 두 개부터, 하루에 하트 수만큼 ---------- */
  function hunt() {
    if (!mine || mine.path || mine.wait || getRoom() || !free() || !save.kit || level() < 2 || hungry() || today().found >= level()) return; const spot = dig.pick(mine.x, mine.z); if (!spot) { huntAt = clock + 25; return; }
    const way = route(mine.x, mine.z, spot.x, spot.z); if (!way || !way.length || way.length > 60) { huntAt = clock + 25; return; }
    huntAt = clock + 600 + Math.random() * 300; voice(); mine.nap(false); mine.s.hop(.6); tip(`${josa(p().name, '이', '가')} 킁킁... 무언가 찾았나 봐요!`, 3200); mine.quick = 3.4; mine.path = way.map((q) => ({ x: q.x, z: q.z }));
    mine.then = () => { today().found++; touch(); dig.place(spot.x + .75, spot.z); voice(); mine.s.hop(.9); bits.burst([spot.x + .75, .4, spot.z], 22, [PAPER.yellow, '#FFFDF6'], { speed: 2.4, up: 2.4, life: 1.1 }); mine.wait = clock + 40; tip(`${josa(p().name, '이', '가')} 반짝이는 땅을 찾았어요! 삽으로 파 보세요`, 4600); };
  }
  function back() { mine.wait = 0; const way = route(mine.x, mine.z, pos.x, pos.z); if (way && way.length && Math.hypot(mine.x - pos.x, mine.z - pos.z) > 1.4) { mine.quick = 5.5; mine.path = way.slice(0, 60).map((q) => ({ x: q.x, z: q.z })); } else mine.trail.length = 0; }

  /* ---------- 매 프레임 ---------- */
  function update(dt, time, show) {
    clock += dt; sync(); if (!mine) return; if (getRoom() && (mine.path || mine.wait)) { mine.path = null; mine.then = null; mine.wait = 0; mine.fresh = true; }
    if (mine.wait && (clock > mine.wait || Math.hypot(mine.x - pos.x, mine.z - pos.z) < 1.9 && mine.still > .8 || Math.hypot(mine.x - pos.x, mine.z - pos.z) > 13)) back(); if (clock > huntAt) hunt();
    mine.step(dt, time, pos, getRoom() ? getRoom().scene : scene, show, env);
  }
  /* 가만히 서 있을 때만 쓰다듬기가 떠서, 다른 일을 방해하지 않아요 */
  const spot = { get x() { return mine.x; }, get z() { return mine.z; }, h: 1.3, r: 1.5, weak: true, get label() { return `${p().name} 쓰다듬기`; }, on: () => !!(mine && mine.s.root.visible && mine.still > .7 && !mine.path && ago(p().pat) > PET.pat), run() { pat(); } };

  /* ---------- 친구들의 반려동물 ---------- */
  const others = new Map();
  const peer = {
    set(id, spec) { const f = others.get(id); if (f && spec && f.spec.kind === spec.kind && f.spec.look === spec.look) return; if (f) { f.gone(); others.delete(id); } if (spec) others.set(id, new Follower(spec, cast)); },
    step(id, dt, time, at, show) { const f = others.get(id); if (f) f.step(dt, time, at, getRoom() ? getRoom().scene : scene, show, env); }
  };
  const wire = () => (p() && !p().home ? [p().kind, p().look] : null);

  /* ---------- 창 ---------- */
  function choose(note) {
    const input = el('input'); input.type = 'text'; input.maxLength = TEXT.name; input.value = choice.name; input.placeholder = PETS[choice.kind].call; input.setAttribute('aria-label', '반려동물 이름'); input.addEventListener('input', () => { choice.name = input.value; });
    const take = () => { const name = line(input.value, TEXT.name) || PETS[choice.kind].call; save.pet = { kind: choice.kind, look: choice.look, name, love: 0, fed: 0, pat: 0, day: '', found: 0, home: 0, since: now() }; swap = false; choice = { ...choice, name: '' }; touch(); sync(); onChange(); audio.fanfare(); voice(); goalStep('pet'); panels.close(); tip(`${josa(name, '이', '가')} 가족이 됐어요! 밥을 주고 쓰다듬으면 친해져요`, 5600); setTimeout(() => { if (mine) { mine.s.hop(1); hearts(26); } }, 400); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); take(); } });
    panels.fill(...head(swap ? '다른 친구 데려오기' : '반려동물', note || (swap ? `${josa(p().name, '은', '는')} 다람네 숲속 집으로 가요. 새 친구와는 처음부터 친해져요.` : '함께 섬을 걸을 친구를 데려와요!')),
      el('div', 'tabs', Object.entries(PETS).map(([k, t]) => { const b = el('button', `tab${choice.kind === k ? ' on' : ''}`, t.name); b.type = 'button'; b.setAttribute('aria-pressed', String(choice.kind === k)); b.addEventListener('click', () => { choice.kind = k; voice(k); choose(); }); return b; })),
      el('div', 'pet-looks', PETS[choice.kind].looks.map(([name], i) => { const b = el('button', `pet-look${choice.look === i ? ' on' : ''}`, petPicture(choice.kind, i, 108), el('span', '', name)); b.type = 'button'; b.setAttribute('aria-pressed', String(choice.look === i)); b.addEventListener('click', () => { choice.look = i; audio.pop(); choose(); }); return b; })),
      el('div', 'rename pet-name', el('span', 'lbl', '이름'), input, btn('데려오기', 'green', take)), swap ? btn(`${josa(p().name, '과', '와')} 계속 지내기`, 'plain', () => { swap = false; page(); }) : el('p', 'hint', '하트가 두 개가 되면 섬을 걷다가 반짝이는 땅을 찾아 줘요. 화석과 공룡 뼈가 나오는 땅이에요!'));
  }
  function page(note) {
    said = typeof note === 'string' ? note : ''; if (!p() || swap) { choose(said); return; }
    const q = p(), lv = level(), next = PET.love[lv], full = ago(q.fed) < PET.feed, input = el('input'); input.type = 'text'; input.maxLength = TEXT.name; input.value = q.name; input.setAttribute('aria-label', '반려동물 이름'); const rename = () => { const n = line(input.value, TEXT.name); if (!n) { audio.nibble(); return; } q.name = n; touch(); audio.pop(); voice(); page(`이제 ${josa(n, '이라고', '라고')} 불러요!`); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); rename(); } });
    const mood = hungry() ? '배가 고파요. 밥을 주세요!' : ago(q.pat) > PET.pat ? '쓰다듬어 주면 좋아할 거예요.' : '기분이 아주 좋아요!';
    panels.fill(...head(q.name, said || mood),
      el('div', 'pet-card', petPicture(q.kind, q.look, 168, !!q.home), el('div', '', el('div', 'pet-hearts', Array.from({ length: PET.love.length }, (_, i) => el('i', i < lv ? 'on' : '', '♥'))), el('p', '', next ? `다음 하트까지 ${next - q.love}` : '세상에서 제일 친한 사이예요!'), el('p', '', lv < 2 ? '하트 두 개부터 보물을 찾아 줘요' : `오늘 찾은 반짝이는 땅 ${today().found} / ${lv}`), btn('쓰다듬기', 'green', () => { const c = pat(); page(c ? '' : `${josa(q.name, '이', '가')} ${q.kind === 'cat' ? '골골 소리를 내요' : '꼬리를 살랑살랑 흔들어요'}. 친한 정도는 조금 있다가 또 올라요.`); }))),
      el('span', 'lbl top', full ? `밥 주기 (${left(PET.feed - ago(q.fed))} 뒤에 또 먹어요)` : '밥 주기'), el('div', `row-wrap${full ? ' pet-full' : ''}`, [[null, `사료 (${ISLAND.coin} ${PET.food})`], ...treats().map((id) => [id, `${ITEMS[id].name} ×${countOf(id)}`])].map(([id, t]) => { const b = el('button', 'pill', icon(id || 'coin', 38), t); b.type = 'button'; b.addEventListener('click', () => feed(id)); return b; })), el('p', 'hint', q.kind === 'cat' ? '고양이는 물고기를 제일 좋아해요. 가방에 물고기가 있으면 여기에 나와요.' : '강아지는 요리와 과일, 채소를 제일 좋아해요. 가방에 있으면 여기에 나와요.'),
      el('div', 'rename pet-name', el('span', 'lbl', '이름'), input, btn('바꾸기', 'green', rename)),
      el('div', 'row-wrap', btn(q.home ? '같이 다니기' : '집에서 쉬게 하기', q.home ? 'green' : 'plain', () => { q.home = q.home ? 0 : 1; touch(); sync(); onChange(); audio.pop(); page(q.home ? '집에서 쿨쿨 쉬고 있어요.' : '같이 산책하러 나왔어요!'); }), btn('다른 친구 데려오기', 'plain', () => { swap = true; choice = { kind: q.kind === 'dog' ? 'cat' : 'dog', look: 0, name: '' }; audio.paper(); page(); })));
  }
  panels.add('pet', page);
  return { update, spot, peer, wire, pat, feed, get mine() { return mine; }, get level() { return p() ? level() : 0; }, huntNow() { huntAt = 0; } };
}
