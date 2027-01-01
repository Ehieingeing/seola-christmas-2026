/* 햇살 목장: 동물을 데려오고, 먹이를 주고, 얼마 뒤에 달걀과 양털, 우유를 거둬요. 친구들 동물도 같은 들판에서 놀고 있어요.
   값과 시간은 farmlife.js의 ANIMALS와 RANCH, 그림은 farmart.js, 방 모양은 grand.js. 동물은 나눠 보는 공책(share.js)의 farm에 적어요 */
import * as THREE from 'three';
import { Sticker } from '../../js/actors.js';
import { textPlane } from '../../js/paper.js';
import { ITEMS, ISLAND, CROPS } from './data.js';
import { ANIMALS, RANCH } from './farmlife.js';
import { beastArt, beastPicture } from './farmart.js';
import { PENS } from './grand.js';
import { icon, iconMaterial } from './icons.js';
import { save, touch, addItem, spend, countOf } from './save.js';
import { line } from './net.js';
import { WHO } from './mail.js';
import { dayNo } from './trip.js';
import { LIMIT, mine, others, bookOf, penName, jot, loadShare } from './share.js';
import { el, btn, head, josa } from './panels.js';

const HEARTS = ['#F58FB0', '#E8485C', '#FFC2D1'], VOICE = { hen: 'cluck', sheep: 'baa', cow: 'moo' }, PAT = 3600, SIZE = { hen: [.55, 1.35], sheep: [.85, 1.6], cow: [1.05, 1.8] };
const now = () => Date.now(), spare = () => RANCH.max - mine().farm.length;
const level = (a) => RANCH.love.filter((n) => a.love >= n).length, left = (a) => Math.max(0, a.fed + ANIMALS[a.k].every * 1000 - now()), stateOf = (a) => (!a.fed ? 'hungry' : left(a) ? 'grow' : 'ready');
const clockText = (ms) => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`; };
const plain = (m) => { m.defines = { NO_FADE: '' }; return m; };

/* 들판을 어슬렁거리는 동물 하나 */
class Beast {
  constructor(a, who, cast, home) {
    this.key = `${a.k}${a.c}`; this.id = a.id; this.who = who; this.cast = cast; this.art = beastArt(a.k, a.c); this.s = new Sticker(`beast-${a.k}`, this.art); cast.push(this.s); home.add(this.s.root); this.h = this.art.info.height;
    this.sign = new THREE.Group(); const disc = new THREE.Mesh(new THREE.CircleGeometry(.36, 24), plain(new THREE.MeshBasicMaterial({ color: '#FFFDF6' }))), rim = new THREE.Mesh(new THREE.CircleGeometry(.4, 24), plain(new THREE.MeshBasicMaterial({ color: '#E9B65C' }))); rim.position.z = -.01; this.item = new THREE.Mesh(new THREE.PlaneGeometry(.52, .52), iconMaterial('hay')); this.item.position.z = .02; this.sign.add(disc, rim, this.item); home.add(this.sign); this.home = home;
    this.x = this.z = 0; this.to = null; this.wait = Math.random() * 3; this.turn = this.side = Math.random() < .5 ? 1 : -1; this.label = ''; this.tag = null;
  }
  name(t) { if (this.label === t) return; this.label = t; document.fonts.load('700 50px Gaegu', t).catch(() => {}).then(() => { if (this.label !== t || this.dead) return; this.untag(); this.tag = textPlane(t, 1.5, { w: 384, h: 84, size: 56, font: 'Gaegu', weight: 700, color: '#3B2A1E', outline: [['#FFFDF6', 14]] }); this.tag.renderOrder = 4; this.home.add(this.tag); }); }
  untag() { if (!this.tag) return; this.tag.removeFromParent(); this.tag.geometry.dispose(); this.tag.material.map.dispose(); this.tag.material.dispose(); this.tag = null; }
  gone() { this.dead = true; this.untag(); this.sign.removeFromParent(); this.sign.children.forEach((m) => { m.geometry.dispose(); if (m !== this.item) m.material.dispose(); }); const r = this.s.root; r.removeFromParent(); r.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); this.s.face.dispose(); this.s.kraft.dispose(); const i = this.cast.indexOf(this.s); if (i >= 0) this.cast.splice(i, 1); }
  dress(state, item) { this.s.face.map = state === 'ready' ? this.art.full : this.art.front; this.sign.visible = state !== 'grow'; this.item.material = iconMaterial(state === 'ready' ? item : 'hay'); }
  step(dt, clock, pos, free) {
    const near = Math.hypot(pos.x - this.x, pos.z - this.z) < 1.9; let speed = 0;
    if (near) { this.to = null; this.wait = Math.max(this.wait, 1.2); this.side = pos.x < this.x ? 1 : -1; } else if (this.to) { const dx = this.to.x - this.x, dz = this.to.z - this.z, d = Math.hypot(dx, dz), v = .75; if (d < .06) { this.to = null; this.wait = 2.5 + Math.random() * 6; } else { speed = v; this.x += dx / d * Math.min(d, v * dt); this.z += dz / d * Math.min(d, v * dt); if (Math.abs(dx) > .1) this.side = dx < 0 ? 1 : -1; } }
    else if ((this.wait -= dt) < 0) { this.to = free(this); this.wait = 1.5; }
    this.turn += (this.side - this.turn) * Math.min(1, dt * 9); const r = this.s.root; r.scale.x = Math.abs(this.turn) < .08 ? .08 : this.turn; r.position.set(this.x, 0, this.z); this.s.update(dt, speed, 0, clock); if (!speed && Math.random() < dt * .05) this.s.hop(.22);
    if (this.tag) this.tag.position.set(this.x, this.h + .2, this.z + .08); this.sign.position.set(this.x, this.h + .78 + Math.sin(clock * 2.4 + this.x) * .06, this.z + .05);
  }
}

/* env: { panels, audio, bits, tip, note, coins, pos, cast, room(), free(), open(), got(id), player() } */
export function createRanch(env) {
  const { panels, audio, bits, tip, coins, pos, cast } = env, beasts = new Map(), told = new Set(); let scene = null, spots = [], boards = [], names = '', shown = '', checkAt = 0, choice = { kind: 'hen', look: 0, name: '' }, leave = '';
  const inside = () => { const r = env.room(); return r && r.id === 'ranch' ? r : null; }, all = () => WHO.flatMap((who) => bookOf(who).farm.map((a) => ({ a, who }))), own = (id) => mine().farm.find((a) => a.id === id), voice = (k) => audio[VOICE[k]]();
  const edit = (id, fn) => jot((b) => { const q = b.farm.find((x) => x.id === id); if (q) fn(q); }, true), petted = (id) => mine().pats[id] === dayNo(), cheer = (id, n, colors = HEARTS) => { const b = beasts.get(id); if (!b) return; b.s.hop(.6); bits.burst([b.x, b.h + .1, b.z + .1], n, colors, { speed: 1.8, up: 1.7, life: 1.2 }); };
  const upTo = (a, n) => { const was = level(a), love = Math.min(9999, a.love + n); return { love, up: level({ ...a, love }) > was }; };
  const grew = (a) => { audio.fanfare(); setTimeout(() => tip(`${josa(a.n, '과', '와')} 더 친해졌어요! ${'♥'.repeat(level(own(a.id) || a))} 선물을 하나 더 줄 때가 많아져요`, 5200), 600); };

  /* ---------- 돌보기 ---------- */
  function feed(a, id, quiet) {
    if (!a || a.fed) return false; if (id ? !spend(id) : save.coins < RANCH.hay) { audio.nibble(); if (!quiet) tip(id ? '가방에 없어요' : `${josa(ISLAND.coin, '이', '가')} 모자라요. 가방에 있는 채소를 줘 보세요`); return false; }
    if (!id) coins(-RANCH.hay); const t = now(), { love, up } = upTo(a, id ? RANCH.cropLove : RANCH.hayLove); edit(a.id, (q) => { q.fed = t; q.love = Math.max(q.love, love); }); cheer(a.id, id ? 22 : 12); if (!quiet) { audio.munch(); setTimeout(() => voice(a.k), 260); } if (up) grew(a); return true;
  }
  function collect(a, quiet) {
    if (!a || stateOf(a) !== 'ready') return null; const t = ANIMALS[a.k], lv = level(a), want = t.n + (Math.random() * 100 < lv * RANCH.bonus ? 1 : 0); let n = 0; while (n < want && addItem(t.item)) n++;
    if (!n) { audio.nibble(); if (!quiet) tip('가방이 꽉 찼어요. 자리를 비우고 다시 와 주세요'); return null; } const gold = a.k === 'hen' && lv >= 3 && Math.random() * 100 < RANCH.gold && addItem('goldegg'), fed = a.fed;
    edit(a.id, (q) => { if (q.fed === fed) q.fed = 0; }); env.got(t.item, n); if (gold) { env.got('goldegg', 1); audio.fanfare(); } cheer(a.id, 22, ['#FFFDF6', '#FFE27A', '#F58FB0']); if (!quiet) { audio.pick(); setTimeout(() => voice(a.k), 260); } return { item: t.item, n, gold };
  }
  const gotText = (r) => `${ITEMS[r.item].name} ${r.n}개를 얻었어요!${r.gold ? ' 그리고... 황금알이에요!' : ''}`;
  function pat(a) {
    const key = `pa:${a.id}`, close = now() - (save.met[key] || 0) > PAT * 1000; voice(a.k); cheer(a.id, close ? 16 : 6); if (!close) return false; save.met[key] = now(); touch(); const { love, up } = upTo(a, RANCH.patLove); edit(a.id, (q) => { q.love = Math.max(q.love, love); }); if (up) grew(a); return true;
  }
  function patPal(a, who) { voice(a.k); cheer(a.id, petted(a.id) ? 6 : 18); if (petted(a.id)) { tip(`${josa(a.n, '은', '는')} 오늘 벌써 쓰다듬어 줬어요. 내일 또 만나요!`, 2800); return; } const d = dayNo(); jot((b) => { b.pats[a.id] = d; }, true); env.player().hop(.4); tip(`${penName(who)}네 ${josa(a.n, '을', '를')} 쓰다듬었어요. ${ANIMALS[a.k].cry}`, 3400); }
  function use(b) {
    const hit = all().find((q) => q.a.id === b.id); if (!hit) return; const { a, who } = hit; if (who !== save.who) { patPal(a, who); return; } const s = stateOf(a);
    if (s === 'ready') { const r = collect(a); if (r) { env.player().hop(.5); tip(`${gotText(r)} ${josa(a.n, '이', '가')} 이제 배가 고프대요`, 4200); } return; } if (s === 'hungry') { audio.paper(); panels.show('ranch', { id: a.id }); return; } const c = pat(a); tip(c ? `${josa(a.n, '이', '가')} 기분 좋아해요. ${ANIMALS[a.k].cry}` : `${josa(a.n, '이', '가')} 눈을 스르르 감아요. 선물은 ${clockText(left(a))} 뒤에 준비돼요`, 3200);
  }
  const labelOf = (b) => { const hit = all().find((q) => q.a.id === b.id); if (!hit) return ''; const { a, who } = hit, s = who === save.who ? stateOf(a) : ''; return s === 'ready' ? ANIMALS[a.k].verb : s === 'hungry' ? `${a.n}에게 먹이 주기` : `${a.n} 쓰다듬기`; };

  /* ---------- 들판 ---------- */
  /* 한 사람의 세 마리가 서로 가리지 않게, 뒤쪽·가운데·앞쪽을 지그재그로 나눠 써요 */
  const penOf = (b) => PENS.x[WHO.indexOf(b.who)], inPen = (b) => { const i = Math.max(0, bookOf(b.who).farm.findIndex((a) => a.id === b.id)), side = i === 1 ? 1 : -1, half = PENS.w / 2 - SIZE[b.key.slice(0, -1)][0] * .8, band = (PENS.z[1] - PENS.z[0]) / 3; return { x: penOf(b) + side * (.15 + Math.random() * (half - .15)), z: PENS.z[0] + band * (i + .15 + Math.random() * .7) }; };
  function spotFor(b) { let best = null, far = -1; for (let i = 0; i < 10; i++) { const p = inPen(b), d = Math.min(9, ...[...beasts.values()].filter((o) => o !== b).map((o) => Math.hypot(p.x - (o.to || o).x, (p.z - (o.to || o).z) * 1.5))); if (d > far) { far = d; best = p; } if (d > 2.3) break; } return best; }
  function gather() {
    const r = inside(); if (!r) return; if (scene !== r.scene) { beasts.forEach((b) => b.gone()); beasts.clear(); boards.forEach((m) => m.removeFromParent()); boards = []; names = ''; scene = r.scene; }
    const list = all(), ids = new Set(list.map((q) => q.a.id)); beasts.forEach((b, id) => { if (!ids.has(id)) { b.gone(); beasts.delete(id); } });
    list.forEach(({ a, who }) => { let b = beasts.get(a.id); if (!b) { b = new Beast(a, who, cast, scene); beasts.set(a.id, b); const p = spotFor(b); b.x = p.x; b.z = p.z; const [, h] = SIZE[a.k]; b.spot = { get x() { return b.x; }, get z() { return b.z; }, h, r: 1.5 + SIZE[a.k][0] * .4, get label() { return labelOf(b); }, run: () => use(b) }; } b.name(a.n); b.dress(stateOf(a), ANIMALS[a.k].item); });
    spots = [...beasts.values()].map((b) => b.spot);
    const text = WHO.map((w) => `${penName(w)}네`), key = text.join('|'); if (key !== names) { names = key; document.fonts.load('400 60px "Single Day"', key).catch(() => {}).then(() => { if (names !== key || scene !== r.scene) return; boards.forEach((m) => { m.removeFromParent(); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); }); boards = text.map((t, i) => { const m = textPlane(t, 1.7, { w: 448, h: 96, size: t.length > 6 ? 54 : 68, color: WHO[i] === save.who ? '#D9473F' : '#5B4636' }); m.position.set(PENS.x[i], 2.62, -r.d / 2 + .44); scene.add(m); return m; }); }); }
  }
  function update(dt, clock) {
    if (clock > checkAt) { checkAt = clock + 5; const key = all().map(({ a }) => a.id + a.n + stateOf(a)).join(); if (key !== shown) { shown = key; gather(); if (panels.is('ranch') && !at.pick && !(document.activeElement && document.activeElement.matches('input'))) panels.redraw('ranch', { ...at, said: now() - spoke.at < 8000 ? spoke.text : '' }); } remind(); }
    if (inside() && scene) beasts.forEach((b) => b.step(dt, clock, pos, spotFor));
  }
  /* 다 준비됐다고 한 번씩만 알려 줘요 */
  function remind() { if (inside() || !env.open() || !env.free()) return; const list = mine().farm.filter((a) => stateOf(a) === 'ready' && !told.has(a.id + a.fed)); if (!list.length) return; list.forEach((a) => told.add(a.id + a.fed)); tip(list.length > 1 ? `목장에서 동물 ${list.length}마리가 선물을 들고 기다려요!` : `${josa(list[0].n, '이', '가')} ${josa(ITEMS[ANIMALS[list[0].k].item].name, '을', '를')} 준비해 뒀어요. 목장에 들러 보세요!`, 4600); }
  /* 친구가 내 동물을 쓰다듬어 줬으면 하루에 한 번씩 더 친해져요 */
  function settle(late = 0) {
    const farm = mine().farm, ids = new Set(farm.map((a) => a.id)); let dirty = false; const said = []; Object.keys(save.met).forEach((k) => { const m = /^(?:pa|pt:[a-z]+):([a-z0-9]+)$/.exec(k); if (m && !ids.has(m[1])) { delete save.met[k]; dirty = true; } });
    farm.forEach((a) => { let n = 0; others().forEach((who) => { const d = bookOf(who).pats[a.id], key = `pt:${who}:${a.id}`; if (!d || save.met[key] === d) return; save.met[key] = d; dirty = true; n++; said.push([penName(who), a.n]); }); if (n) { const love = Math.min(9999, a.love + n * RANCH.palLove); edit(a.id, (q) => { q.love = Math.max(q.love, love); }); } });
    if (dirty) touch(); if (said.length) setTimeout(() => tip(said.length > 1 ? `친구들이 내 목장 동물을 ${said.length}번 쓰다듬어 줬어요! 더 친해졌어요` : `${said[0][0]}님이 ${josa(said[0][1], '을', '를')} 쓰다듬어 줬어요! 더 친해졌어요`, 4800), late);
  }

  /* ---------- 창 ---------- */
  const hearts = (a) => el('div', 'pet-hearts', RANCH.love.map((_, i) => el('i', i < level(a) ? 'on' : '', '♥')));
  const bar = (a) => { const q = el('i', ''), s = stateOf(a); q.style.width = `${s === 'hungry' ? 0 : s === 'ready' ? 100 : Math.round(100 - left(a) / ANIMALS[a.k].every / 10)}%`; return el('div', 'bar', q); };
  const sayState = (a) => { const t = ANIMALS[a.k], s = stateOf(a), item = ITEMS[t.item].name; return s === 'hungry' ? '배가 고파요' : s === 'ready' ? `${josa(item, '이', '가')} 준비됐어요!` : `${item}까지 ${clockText(left(a))}`; };
  function list(said) {
    const farm = mine().farm, pals = others().flatMap((who) => bookOf(who).farm.map((a) => ({ a, who }))), ready = farm.filter((a) => stateOf(a) === 'ready'), hungry = farm.filter((a) => !a.fed);
    const card = (a) => { const s = stateOf(a), open = btn('돌보기', 'plain', () => { audio.pop(); panels.show('ranch', { id: a.id }); }); return el('div', `good beast${s === 'ready' ? ' has' : ''}`, beastPicture(a.k, a.c, 78, s === 'ready'), el('div', '', el('b', '', a.n, el('small', 'love', ` ${'♥'.repeat(level(a))}`)), el('p', '', sayState(a)), bar(a)), el('div', 'work-go', s === 'ready' ? btn(ANIMALS[a.k].verb, 'green', () => { const r = collect(a); page({ said: r ? gotText(r) : '가방이 꽉 찼어요. 자리를 비우고 다시 와 주세요.' }); }) : null, open)); };
    panels.fill(...head('햇살 목장', said || (farm.length ? '먹이를 주면 얼마 뒤에 선물을 줘요. 친해지면 하나 더 줄 때가 많아요.' : `한 사람이 세 마리까지 키울 수 있어요. 어떤 동물을 데려올까요?`)),
      ready.length > 1 || hungry.length > 1 ? el('div', 'row-wrap', ready.length > 1 ? btn('모두 거두기', 'green', () => { const got = {}; let gold = 0; ready.forEach((a) => { const r = collect(a, true); if (r) { got[r.item] = (got[r.item] || 0) + r.n; gold += r.gold ? 1 : 0; } }); if (Object.keys(got).length) audio.pick(); page({ said: Object.keys(got).length ? `${Object.entries(got).map(([i, n]) => `${ITEMS[i].name} ${n}개`).join(', ')}를 얻었어요!${gold ? ' 황금알도 있어요!' : ''}` : '가방이 꽉 찼어요. 자리를 비우고 다시 와 주세요.' }); }) : null, hungry.length > 1 ? btn(`모두에게 건초 주기 (${ISLAND.coin} ${RANCH.hay * hungry.length})`, ready.length > 1 ? 'plain' : 'green', () => { const n = hungry.filter((a) => feed(a, null, true)).length; if (n) { audio.pick(); setTimeout(() => voice(hungry[0].k), 260); } page({ said: n === hungry.length ? '냠냠! 모두 맛있게 먹었어요.' : `${ISLAND.coin}이 모자라서 ${n}마리만 먹었어요.` }); }) : null) : null,
      el('div', 'shop-list', farm.map(card), spare() > 0 ? el('div', 'good beast new', icon('ranch', 64), el('div', '', el('b', '', farm.length ? '새 동물 데려오기' : '첫 동물 데려오기'), el('p', '', `${spare()}마리 더 키울 수 있어요`)), btn('고르기', 'green', () => { audio.paper(); choice.name = ''; panels.show('ranch', { pick: 1 }); })) : null),
      pals.length ? el('h3', 'part', '친구네 동물') : null, pals.length ? el('div', 'shop-list', pals.map(({ a, who }) => { const done = petted(a.id), b = btn(done ? '내일 또!' : '쓰다듬기', done ? 'plain' : 'green', () => { patPal(a, who); page({ said: `${josa(a.n, '을', '를')} 쓰다듬었어요. ${ANIMALS[a.k].cry}` }); }); b.disabled = done; return el('div', 'good beast', beastPicture(a.k, a.c, 78, stateOf(a) === 'ready'), el('div', '', el('b', '', a.n, el('small', 'love', ` ${'♥'.repeat(level(a))}`)), el('p', '', `${penName(who)}네 ${ANIMALS[a.k].name}`)), b); })) : null);
  }
  function pick(said) {
    if (spare() <= 0) { list(); return; } const t = ANIMALS[choice.kind], rich = save.coins >= t.cost, input = el('input'); input.type = 'text'; input.maxLength = LIMIT.pet; input.value = choice.name; const hintName = t.names[(mine().farm.length + choice.look) % t.names.length]; input.placeholder = hintName; input.setAttribute('aria-label', '동물 이름'); input.addEventListener('input', () => { choice.name = input.value; });
    const take = () => { if (spare() <= 0) return; if (save.coins < t.cost) { audio.nibble(); pick(`${josa(ISLAND.coin, '이', '가')} ${(t.cost - save.coins).toLocaleString()}개 모자라요.`); return; } const n = line(input.value, LIMIT.pet) || hintName, a = { id: now().toString(36) + Math.floor(Math.random() * 1296).toString(36), k: choice.kind, n, c: choice.look, fed: 0, love: 0 }; coins(-t.cost); jot((b) => { if (b.farm.length < RANCH.max && !b.farm.some((q) => q.id === a.id)) b.farm.push({ ...a }); }, true); choice = { kind: choice.kind, look: 0, name: '' }; audio.fanfare(); voice(a.k); gather(); panels.close(); setTimeout(() => cheer(a.id, 30), 300); tip(`${josa(n, '이', '가')} 목장에 왔어요! 먹이를 주면 ${clockText(t.every * 1000)} 뒤에 ${josa(ITEMS[t.item].name, '을', '를')} 줘요`, 6000); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); take(); } });
    panels.fill(...head('새 동물 데려오기', said || t.note), el('div', 'tabs', Object.entries(ANIMALS).map(([k, q]) => { const b = el('button', `tab${choice.kind === k ? ' on' : ''}`, q.name); b.type = 'button'; b.setAttribute('aria-pressed', String(choice.kind === k)); b.addEventListener('click', () => { choice.kind = k; choice.look = 0; voice(k); pick(); }); return b; })),
      el('div', 'pet-looks three', t.looks.map((name, i) => { const b = el('button', `pet-look${choice.look === i ? ' on' : ''}`, beastPicture(choice.kind, i, 108, true), el('span', '', name)); b.type = 'button'; b.setAttribute('aria-pressed', String(choice.look === i)); b.addEventListener('click', () => { choice.look = i; audio.pop(); pick(); }); return b; })),
      el('div', 'rename pet-name', el('span', 'lbl', '이름'), input, btn(`데려오기 (${t.cost.toLocaleString()}개)`, rich ? 'green' : 'plain', take)), el('p', 'hint', `지금 ${ISLAND.coin} ${save.coins.toLocaleString()}개를 가지고 있어요. 먹이로는 건초(${ISLAND.coin} ${RANCH.hay}개)나 밭에서 키운 작물을 먹어요.`), btn('목장으로 돌아가기', 'plain', () => { audio.paper(); panels.show('ranch'); }));
  }
  function card(a, said) {
    const s = stateOf(a), t = ANIMALS[a.k], lv = level(a), next = RANCH.love[lv], foods = Object.keys(CROPS).filter(countOf), input = el('input'); input.type = 'text'; input.maxLength = LIMIT.pet; input.value = a.n; input.setAttribute('aria-label', '동물 이름'); const again = (x) => page({ id: a.id, said: x });
    const rename = () => { const n = line(input.value, LIMIT.pet); if (!n) { audio.nibble(); return; } edit(a.id, (q) => { q.n = n; }); voice(a.k); gather(); again(`이제 ${josa(n, '이라고', '라고')} 불러요!`); }; input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); rename(); } });
    const go = s === 'ready' ? btn(t.verb, 'green', () => { const r = collect(a); again(r ? gotText(r) : '가방이 꽉 찼어요. 자리를 비우고 다시 와 주세요.'); }) : btn('쓰다듬기', s === 'hungry' ? 'plain' : 'green', () => { const c = pat(a); again(c ? `${josa(a.n, '이', '가')} 기분 좋아해요. ${t.cry}` : `${josa(a.n, '이', '가')} 눈을 스르르 감아요. 친한 정도는 조금 있다가 또 올라요.`); });
    panels.fill(...head(a.n, said || sayState(a)), el('div', 'pet-card', beastPicture(a.k, a.c, 168, s === 'ready'), el('div', '', hearts(a), el('p', '', next ? `다음 하트까지 ${next - a.love}` : '세상에서 제일 친한 사이예요!'), el('p', '', s === 'hungry' ? '먹이를 주면 선물을 준비해요' : sayState(a)), bar(a), go)),
      s === 'hungry' ? el('span', 'lbl top', '먹이 주기') : null, s === 'hungry' ? el('div', 'row-wrap', [[null, `건초 (${ISLAND.coin} ${RANCH.hay})`], ...foods.map((id) => [id, `${ITEMS[id].name} ×${countOf(id)}`])].map(([id, text]) => { const b = el('button', 'pill', icon(id || 'hay', 38), text); b.type = 'button'; b.addEventListener('click', () => { if (feed(a, id)) again(id ? `${josa(ITEMS[id].name, '을', '를')} 아삭아삭! 제일 좋아하는 먹이예요.` : '냠냠! 건초를 맛있게 먹었어요.'); else again(id ? '가방에 없어요.' : `${josa(ISLAND.coin, '이', '가')} 모자라요. 밭에서 키운 작물을 줘 보세요.`); }); return b; })) : null, el('p', 'hint', s === 'hungry' ? '밭에서 키운 작물을 주면 건초보다 더 빨리 친해져요.' : t.note),
      el('div', 'rename pet-name', el('span', 'lbl', '이름'), input, btn('바꾸기', 'green', rename)), el('div', 'row-wrap', btn('목장으로 돌아가기', 'plain', () => { leave = ''; audio.paper(); panels.show('ranch'); }), btn(leave === a.id ? '정말 떠나보낼게요' : '떠나보내기', 'plain', () => { if (leave !== a.id) { leave = a.id; audio.pop(); again(`${josa(a.n, '을', '를')} 새벽네 넓은 들판으로 보낼까요? 다시 데려올 수는 없어요.`); return; } leave = ''; const id = a.id; jot((b) => { b.farm = b.farm.filter((q) => q.id !== id); }, true); gather(); audio.paper(); page({ said: `${josa(a.n, '이', '가')} 넓은 들판으로 떠났어요. 잘 지내, ${a.n}!` }); })));
  }
  let at = {}, spoke = { text: '', at: 0 }; function page(arg) { const said = arg && arg.said; if (said && said !== spoke.text) spoke = { text: said, at: now() }; if (arg) at = { id: arg.id, pick: arg.pick }; const a = at.id && own(at.id); if (a) { card(a, said); return; } if (at.pick) { pick(said); return; } list(said); }
  panels.add('ranch', (arg) => { if (!arg) { at = {}; leave = ''; } page(arg); });
  return { update, settle, gather, get spots() { return inside() ? spots : []; }, enter() { if (!inside()) return; shown = ''; checkAt = 0; gather(); loadShare(); }, get count() { return mine().farm.length; }, get pals() { return others().some((w) => bookOf(w).farm.length); }, open: (o) => { at = {}; panels.show('ranch', o); }, beasts, feed, collect, own };
}
