/* 꾸미기: 게임에서 건물 짓듯 자리를 고르고 놓아요. 초록 칸이면 놓을 수 있고, 빨간 칸이면 안 돼요.
   섬(town)과 집 안(room)이 같은 화면을 써요. 놓는 곳마다 다른 일은 place 가 맡아요.
   손가락: 톡 누르면 그 자리로 오고, 밀면 지금 자리에서 민 만큼만 움직여요. 놓기 단추를 눌러야 놓여요.
   마우스: 물건은 커서를 따라오고 화면은 가만히 있어요. 톡 누르면 그 자리에 놓이고(먼 곳이면 화면도 가요), 누른 채 끌면 끄는 쪽으로 화면만 가요.
           Shift를 누르고 끌면 이어서 놓여요 */
import * as THREE from 'three';
import { MAT } from '../../js/paper.js';
import { touchDevice } from '../../js/ui.js';
import { ITEMS, HOME, PATHS, FENCES, FIELD_COST, FLOWERS, sizeOf, footOf, angleOf, nextTurn, stretch } from './data.js';
import { save, countOf } from './save.js';
import { preview } from './decor.js';
import { icon } from './icons.js';
import { TINY, hook, sideOf } from './perch.js';

const $ = (id) => document.getElementById(id);
const GHOST = {}, seeThrough = (n) => { if (!GHOST[n]) { GHOST[n] = MAT[n].clone(); Object.assign(GHOST[n], { transparent: true, opacity: .78, depthWrite: true }); } return GHOST[n]; }; Object.keys(MAT).forEach(seeThrough);      /* 벽에 거는 그림처럼 나중에 생기는 재료는 쓸 때 만들어요 */
const GOOD = new THREE.Color('#C8F7C0'), BAD = new THREE.Color('#FF9A92'), CELL = [new THREE.Color('#FF4B3E'), new THREE.Color('#4BD65C'), new THREE.Color('#FFD21F')];
const TRY = ['paper', 'floor', 'curtain', 'light'];     /* 방에 먼저 입혀 보는 것들 */
const TILE = ['path', 'field', 'flower', 'fence'];      /* 이어서 놓는 것들 */
/* 물건마다 칸에 맞추기: 짝수 칸은 선 위에, 홀수 칸은 칸 가운데에 */
const STEP = { path: 1, field: 1, flower: 1 };
const snap = (kind, v) => { const s = STEP[kind] || .5; return Math.round(v / s) * s; };

export function createBuild({ audio, tip, groundAt, rayAt, project, eye, mark, onOpen, onClose }) {
  const bar = $('build'), tabsEl = $('buildTabs'), listEl = $('buildList'), whyEl = $('buildWhy'), btns = $('buildBtns');
  const cells = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), 220);
  cells.frustumCulled = false; cells.renderOrder = 2; cells.setColorAt(0, CELL[0]); const o3 = new THREE.Object3D();
  let on = false, place = null, tab = '', tool = null, ghost = null, at = { x: 0, z: 0, r: 0 }, res = null, focus = { x: 0, z: 0, far: true }, pointer = null, painting = false, lastTile = '', busy = false;
  /* raw: 칸에 맞추기 전의 자리 · chase: 화면이 물건을 따라가요 (손가락, 화살표) · trail: 화살표로 이어 놓기 · pen: 이어 놓는 울타리의 끝 · laid: 방금 놓은 자리 */
  let raw = null, finger = touchDevice, chase = touchDevice, trail = false, pen = null, laid = '';
  /* 마우스로 화면 옮기기. pan: 끄는 방향(-1~1) · glide: 누른 자리 · speed: 지금 빠르기 · settle: 멈춘 뒤 카메라가 다 올 때까지 */
  let pan = null, glide = null, settle = 0; const speed = { x: 0, z: 0 };
  /* 메뉴를 누르고 있는 동안에는 단추를 새로 만들지 않아요. 누르는 사이에 단추가 바뀌면 안 눌려요 */
  let pressing = false, stale = false;
  /* 한 번만 하기: 길게 눌러 고른 물건을 옮기거나 가방에서 고른 것을 다 놓으면 꾸미기가 저절로 닫혀요. done: 끝나면 부르는 일 */
  let once = null;
  const spotKey = () => `${at.x}|${at.z}|${at.r}`, canTrail = () => !!(tool && TILE.includes(tool.kind) && !tool.from);

  /* ---------- 고를 수 있는 것 ---------- */
  const has = (kind) => Object.keys(save.stash).filter((id) => ITEMS[id] && ITEMS[id].kind === kind);
  const looks = (key) => () => HOME[key].map((p, i) => ({ look: key, i, name: p.name || HOME.names[key][i], c: ['curtain', 'light'].includes(key) ? p.c : typeof p === 'string' ? p : null, icon: `${key}:${i}`, cost: place.look.cost(key, i), tag: place.look.tag ? place.look.tag(key, i) : '' })).filter((t) => !place.look.fits || place.look.fits(key, t.i));
  const LISTS = {
    paper: looks('paper'), floor: looks('floor'), curtain: looks('curtain'), light: looks('light'), style: looks('style'), roof: looks('roof'), tile: looks('tile'), wall: looks('wall'), door: looks('door'), ex: looks('ex'),
    move: () => [{ mode: 'move', icon: 'hand', name: '집어서 옮기기' }, { mode: 'erase', icon: 'broom', name: '치우기' }],
    home: () => place.houseTools(),
    tree: () => has('sapling').map((id) => ({ kind: 'tree', data: { k: ITEMS[id].tree, small: 1 }, item: id, icon: id, name: ITEMS[id].name.replace(' 묘목', ''), n: countOf(id) })),
    farm: () => [{ kind: 'field', data: {}, cost: FIELD_COST, icon: 'hoe', name: '밭 일구기' }, ...FLOWERS.filter((id) => countOf(id)).map((id) => ({ kind: 'flower', data: { i: id }, item: id, icon: id, name: `${ITEMS[id].name} 심기`, n: countOf(id) }))],
    path: () => PATHS.map((p, s) => ({ kind: 'path', data: { s }, cost: p.cost, icon: `path${s}`, name: p.name })),
    fence: () => FENCES.map((p, s) => ({ kind: 'fence', data: { s }, cost: p.cost, icon: `fence${s}`, name: p.name })),
    decor: () => has('decor').filter((id) => (place.inside ? (place.allows ? place.allows(id) : !ITEMS[id].out) : !ITEMS[id].wall && !ITEMS[id].keep && !ITEMS[id].home)).map((id) => ({ kind: 'decor', data: { i: id }, item: id, icon: id, name: ITEMS[id].name, n: countOf(id) }))
  };
  const TABS = { want: '부탁 물건', furn: '가구', prop: '소품', hang: '벽·깔개', yard: '마당', style: '디자인', roof: '지붕 색', tile: '지붕 무늬', wall: '벽 색', door: '문 색', ex: '바깥 장식', paper: '벽지', floor: '바닥', curtain: '커튼', light: '조명', move: '옮기기', home: '집', tree: '나무', farm: '밭·꽃', path: '길', fence: '울타리', decor: '장식' };
  const EMPTY = { tree: '묘목이 없어요. 곰실 상점에서 살 수 있어요.', decor: '가진 가구와 장식이 없어요. 만들기에서 만들거나 곰실 상점에서 사 보세요!', home: '집을 놓으려면 먼저 마을사무소에 들러 주세요.' };
  function button(cls, ...kids) { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.append(...kids); return b; }
  function draw() {
    if (pressing) { stale = true; drawPad(); return; }
    tabsEl.replaceChildren(...place.tabs.map((t) => { const b = button(`tab${t === tab ? ' on' : ''}`, t === 'decor' && place.inside ? '가구' : TABS[t]); b.setAttribute('aria-pressed', String(t === tab)); b.addEventListener('click', () => { audio.paper(); open(t); }); return b; }));
    const list = ((place.lists && place.lists[tab]) || LISTS[tab])(), x = listEl.scrollLeft;
    listEl.replaceChildren(...(list.length ? list.map((t) => { if (t.look) return swatch(t); const act = tool && ((t.mode && t.mode === tool.mode) || (t.kind && t.kind === tool.kind && !tool.from && JSON.stringify(t.data) === JSON.stringify(tool.data)));
      const b = button(`pill${act ? ' on' : ''}`, icon(t.icon, 38), `${t.name}${t.n ? ` ×${t.n}` : ''}`); b.setAttribute('aria-pressed', String(!!act)); if (t.cost) { const c = document.createElement('span'); c.className = 'price'; c.append(icon('coin', 18), String(t.cost)); b.append(c); } b.addEventListener('click', () => { audio.pop(); pick(t); }); return b; }) : [Object.assign(document.createElement('p'), { className: 'hint', textContent: EMPTY[tab] || '' })]));
    if (tab === shown) listEl.scrollLeft = x; else { shown = tab; listEl.scrollLeft = 0; const now = listEl.querySelector('.on'); if (now) listEl.scrollLeft = now.offsetLeft - listEl.offsetLeft - 40; }
    drawButtons();
  }
  /* 벽지 · 바닥 · 커튼 · 조명 견본: 누르면 방에 입혀 봐요 */
  let shown = '';
  function swatch(t) {
    const act = place.look.on ? place.look.on(t.look, t.i) : place.look.now(t.look) === t.i, art = t.c ? document.createElement('span') : icon(t.icon, 50), label = document.createElement('span'); if (t.c) { art.className = t.look === 'light' ? 'chipc bulb' : 'chipc'; art.style.background = t.c; } label.textContent = t.name;
    if (t.tag) label.append(Object.assign(document.createElement('span'), { className: 'free', textContent: t.tag })); else if (t.cost) { const c = document.createElement('span'); c.className = 'price'; c.append(icon('coin', 18), String(t.cost)); label.append(c); }
    const b = button(`pill look${act ? ' on' : ''}`, art, label); b.setAttribute('aria-pressed', String(act)); b.addEventListener('click', () => { if (busy) return; audio.pop(); place.look.try(t.look, t.i); if (!place.tabs.includes(tab)) tab = place.tabs[0]; draw(); }); return b;
  }
  async function wearLook() {
    const L = place.look, sum = L.total; if (busy) return; if (sum > save.coins) { audio.nibble(); tip(`솔방울이 ${(sum - save.coins).toLocaleString('ko-KR')}개 모자라요`); return; }
    busy = true; drawButtons(); const ok = await L.apply(); busy = false; if (ok) { audio.fanfare(); tip(sum ? '새로 사서 바꿨어요! 친구들에게도 보여요' : '바꿨어요! 친구들에게도 보여요'); } else audio.nibble(); if (on) draw();
  }
  bar.addEventListener('pointerdown', (e) => { if (!e.target.closest('#buildPad')) pressing = true; });
  const released = () => { if (pressing) setTimeout(() => { pressing = false; if (stale) { stale = false; if (on) draw(); } }, 0); };
  ['pointerup', 'pointercancel', 'blur'].forEach((n) => addEventListener(n, released)); addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) released(); });
  function drawButtons() {
    drawPad(); if (pressing) { stale = true; return; } const act = (label, cls, fn, off) => { const b = button(`btn ${cls}`, label); b.disabled = !!off; b.addEventListener('click', fn); return b; }, out = [];
    if (tool && tool.kind) {
      if (!['house', 'site', 'bridge', 'tree', 'path', 'field', 'flower'].includes(tool.kind)) out.push(act(hangs() ? NEXT[at.r][1] : '돌리기', 'plain', turn));
      if (tool.from && place.canErase(tool.from)) out.push(act(place.keeps && place.keeps(tool.from) ? '가방에 넣기' : '치우기', 'plain', async () => { const t = tool && tool.from, o = once; if (!t) return; drop(); if (await erase(t) && o && o.done) o.done('erase'); }));
      if (tool.from) out.push(act('취소', 'plain', () => { audio.paper(); drop(); }));
      out.push(act(tool.from ? '여기로 옮기기' : '여기에 놓기', 'green', put, !res || !res.ok || busy));
    }
    const trial = place.look && place.look.changed && !(tool && tool.kind), sum = trial ? place.look.total : 0;
    if (trial) out.push(act('원래대로', 'plain', () => { audio.paper(); place.look.reset(); draw(); }, busy), act(sum ? `사서 바꾸기 (${sum.toLocaleString('ko-KR')})` : '이대로 바꾸기', 'green', wearLook, busy));
    else if (!(tool && tool.from)) out.push(act('끝내기', tool && tool.kind ? 'plain' : 'green', () => { if (place.look && place.look.changed) { audio.paper(); drop(); } else close(); }));      /* 옮기는 중에는 '취소'가 그 일을 해요 */
    btns.replaceChildren(...out); drawUndo();
    whyEl.textContent = trial ? (sum > save.coins ? `입혀 보는 중이에요. 솔방울이 ${(sum - save.coins).toLocaleString('ko-KR')}개 모자라요.` : place.look.said || '입혀 보는 중이에요. 마음에 드나요?') : place.look && place.look.hint ? place.look.hint(tab) : place.look && TRY.includes(tab) ? '눌러서 방에 먼저 입혀 보세요.' : !tool ? (tab === 'home' && place.homeHint) || '놓을 것을 골라 주세요.' : tool.mode === 'move' ? (place.inside ? '옮길 가구나 벽 장식을 눌러 주세요.' : `옮길 것을 눌러 주세요. 나무, 바위, 의자, 가로등은 누구나 옮길 수 있어요.${touchDevice ? ' 밀면 화면이 움직여요.' : ' 끌면 그쪽으로 화면이 가요.'}`) : tool.mode === 'erase' ? (touchDevice ? '치울 것을 톡 눌러 주세요. 밀면 화면이 움직여요.' : '치울 것을 눌러 주세요. 끌면 그쪽으로 화면이 가요.') : !res ? '' : trail && canTrail() ? '이어 놓기 중! 화살표를 누를 때마다 한 칸씩 놓아요.' : spotKey() === laid ? '놓았어요! 다음 자리로 옮겨 주세요.' : res.ok ? `${res.on ? `${res.on} 위에 올려놓아요! ` : '초록색이에요! '}${touchDevice ? (tool.from ? '여기로 옮기기를 눌러 주세요.' : '여기에 놓기를 눌러 주세요.') : canTrail() ? '눌러서 놓아 주세요. Shift를 누르고 끌면 이어서 놓여요.' : '눌러서 놓아 주세요. 끌면 화면이 가요.'}${tool.kind === 'bridge' ? ' 울타리, 장식, 길, 나무와 겹쳐도 괜찮아요.' : res.trees && res.trees.length ? ' 겹치는 나무는 저절로 뽑혀요.' : ''}` : `빨간색이에요. ${res.why}.`;
    whyEl.className = `why${trial && sum > save.coins ? ' bad' : tool && tool.kind && res ? (res.ok || spotKey() === laid || trail && canTrail() ? ' good' : ' bad') : ''}`;
  }

  /* ---------- 되돌리기: 놓거나 옮기거나 치운 것을 하나씩 거꾸로 (places.js의 past) ---------- */
  const undoEl = $('buildUndo');
  function drawUndo() { undoEl.hidden = !(on && place.past && place.past.n); }
  async function undo() { if (!on || busy || !place.past || !place.past.n) return; busy = true; const r = await place.past.undo(); busy = false; if (!on) return; laid = ''; if (r) tip(r, 2600); if (tool && tool.kind) check(); draw(); }
  undoEl.addEventListener('click', undo);

  /* ---------- 미리보기 ---------- */
  function clearGhost() { if (ghost) { place.scene.remove(ghost); ghost.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); ghost = null; } cells.count = 0; }
  function makeGhost() {
    clearGhost(); if (!tool || !tool.kind) return;
    ghost = preview(tool.kind, tool.data, tool.cargo).build({ receive: false }); ghost.traverse((m) => { if (m.isMesh) { const n = Object.keys(MAT).find((q) => MAT[q] === m.material); m.material = seeThrough(n); m.frustumCulled = false; m.renderOrder = 3; m.castShadow = false; } });
    place.scene.add(ghost, cells);
  }
  function check() {
    if (!tool || !tool.kind) { res = null; return; }
    res = place.test(tool.kind, tool.data, at.x, at.z, at.r, tool.from);
    if (place.duck) { place.duck(res.trees || []); if (tool.kind !== 'path') place.veil(null); }
    const done = spotKey() === laid && !res.ok;      /* 방금 놓은 자리에서는 미리보기를 숨겨서, 놓인 모습이 보이게 */
    /* 비스듬하게 놓을 때는 칸도 물건과 같이 돌려서 보여줘요 */
    const a = tilted() ? angleOf(at.r) : 0; let show = res.cells; if (a) { const [w0, d0] = sizeOf(tool.kind, tool.data), w = w0 * stretch(tool.kind, at.r), nx = Math.max(1, Math.round(w / .5)), nz = Math.max(1, Math.round(d0 / .5)); show = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const p = ((i + .5) / nx - .5) * w, q = ((j + .5) / nz - .5) * d0; show.push([at.x + p * Math.cos(a) - q * Math.sin(a), at.z + p * Math.sin(a) + q * Math.cos(a), w / nx, d0 / nz, res.ok]); } }
    o3.rotation.y = -a; show.slice(0, 220).forEach(([x, z, w, d, ok], i) => { o3.position.set(x, .075 + (res.y || 0), z); o3.scale.set(done ? Math.max(w, .5) : w * .92, 1, done ? Math.max(d, .5) : d * .92); o3.updateMatrix(); cells.setMatrixAt(i, o3.matrix); cells.setColorAt(i, CELL[done ? 2 : ok ? 1 : 0]); });      /* 이어 놓는 중에는 지금 있는 칸이 노란색 */
    ghost.visible = !done; cells.count = done && !trail ? 0 : Math.min(220, show.length); cells.instanceMatrix.needsUpdate = true; cells.instanceColor.needsUpdate = true;
    Object.values(GHOST).forEach((m) => m.color.copy(res.ok ? GOOD : BAD)); ghost.position.set(at.x, res.y || 0, at.z); ghost.rotation.y = -angleOf(at.r); ghost.scale.set(stretch(tool.kind, at.r), 1, 1); if (res.y) ghost.scale.setScalar(TINY);
    if (hangs()) { const [w, d] = place.limit, k = hook({ w: w * 2, d: d * 2 }, [tool.data.i, at.x, at.z, at.r]); ghost.position.set(...k.p); ghost.rotation.y = k.ry; }
    if (res.span) { ghost.position.set(res.span.x, res.span.y, at.z); ghost.scale.x = res.span.len / 6.4; } drawButtons();      /* 다리는 강의 폭에 맞춰 늘어나요 */
  }
  const tilted = () => at.r > 3 && !hangs();
  /* 비스듬한 울타리에서 화살표 쪽으로 이어지는 다음 자리까지 */
  const along = (dx, dz) => { const s = at.r % 2 ? -1 : 1; return dx ? [dx, dx * s] : [dz * s, dz]; };
  const hangs = () => !!(tool && tool.kind === 'decor' && (ITEMS[tool.data.i] || {}).wall);      /* 벽에 거는 것은 벽을 따라서만 움직여요 */
  /* r: 벽에 거는 것이 걸릴 벽 (0 뒷벽, 1 오른쪽, 3 왼쪽). 작은 물건은 탁자 위로 가면 탁자 위의 자리에 맞춰요 */
  function moveTo(x, z, force, r = at.r) {
    if (!tool || !tool.kind) return; const lim = place.limit, s = hangs() ? sideOf(r) : 0; let nx = s ? s * (lim[0] - .25) : snap(tool.kind, Math.max(-lim[0], Math.min(lim[0], x))), nz = hangs() && !s ? .25 - lim[1] : snap(tool.kind, Math.max(-lim[1], Math.min(lim[1], z)));
    if (place.snap) [nx, nz] = place.snap(tool.kind, nx, nz); const up = place.perch && tool.kind === 'decor' && place.perch(tool, x, z); if (up) [nx, nz] = up; if (hangs() && r !== at.r) { at.r = r; force = true; drawButtons(); } if (!force && nx === at.x && nz === at.z) return; at.x = nx; at.z = nz; check();
  }
  /* 벽 장식을 거는 벽 바꾸기: 지금 벽 → [다음 벽, 단추에 적는 말] */
  const NEXT = { 0: [3, '왼쪽 벽으로'], 3: [1, '오른쪽 벽으로'], 1: [0, '뒷벽으로'] };
  /* 가리킨 자리. 집 안에서는 벽과 탁자 위까지 봐요 (place.aim) */
  const pointed = (x, y) => (tool && tool.kind && place.aim && place.aim(tool, rayAt(x, y))) || groundAt(x, y);

  /* ---------- 고르기 · 놓기 · 치우기 ---------- */
  function pick(t) {
    drop(true); raw = null; tool = t.mode ? { mode: t.mode } : { kind: t.kind, data: t.data, item: t.item, cost: t.cost || 0, from: t.from || null, name: t.name, cargo: t.cargo }; lastTile = ''; if (tool.from && place.hold) place.hold(tool.from);
    if (tool.kind) { const s = t.start || focus; at = { x: 0, z: 0, r: t.r || 0 }; makeGhost(); moveTo(s.x, s.z, true); if (!t.start && !res.ok) findSpot(s); if (t.start || !place.inside && Math.hypot(at.x - focus.x, at.z - focus.z) > 4) { focus.x = at.x; focus.z = at.z; } } draw();
  }
  /* 처음에는 가까운 빈자리에서 시작해요 */
  function findSpot(s) {
    /* 벽 장식은 벽을 따라 옆으로만 */
    if (hangs()) { const side = sideOf(at.r), from = snap('decor', side ? s.z : s.x); for (let r = 0; r < 24; r++) for (const q of [1, -1]) { const v = from + q * r * .5, [x, z] = side ? [at.x, v] : [v, at.z]; if (Math.abs(v) <= place.limit[side ? 1 : 0] && place.test(tool.kind, tool.data, x, z, at.r, tool.from).ok) { moveTo(x, z, true); return; } } return; }
    /* 다리는 강을 따라 위아래로만 찾아요 */
    if (tool.kind === 'bridge') { for (let r = 0; r < 60; r++) for (const q of [1, -1]) { const [x, z] = place.snap('bridge', 0, snap('bridge', s.z) + q * r * .5); if (Math.abs(z) <= place.limit[1] && place.test('bridge', tool.data, x, z, 0, tool.from).ok) { moveTo(x, z, true); return; } } return; }
    for (let r = 1; r < 30; r++) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, x = snap(tool.kind, s.x + Math.cos(a) * r), z = snap(tool.kind, s.z + Math.sin(a) * r); if (Math.abs(x) <= place.limit[0] && Math.abs(z) <= place.limit[1] && place.test(tool.kind, tool.data, x, z, at.r, tool.from).ok) { moveTo(x, z, true); return; } } }
  function drop(quiet) { clearGhost(); raw = pen = null; trail = false; laid = ''; if (place.duck) { place.duck([]); place.veil(null); } if (tool && tool.from && place.hold) place.hold(null); const was = tool; tool = null; res = null; if (!quiet && once) { close(); return; } if (!quiet) { if (was && was.from) { tool = { mode: 'move' }; tab = 'move'; } draw(); } }
  function turn() { if (hangs()) { const r = NEXT[at.r][0]; audio.paper(); moveTo(0, 0, true, r); if (!res.ok) findSpot({ x: 0, z: 0 }); focus.z = 0; return; } if (!tool || !tool.kind || ['house', 'site', 'bridge', 'tree', 'path', 'field', 'flower'].includes(tool.kind)) return; at.r = nextTurn(at.r); pen = null; audio.paper(); check(); }
  async function put() {
    if (!tool || !tool.kind || busy || !res) return; if (!res.ok) { audio.nibble(); return; }
    const t = tool, spot = { ...at };
    if (t.cost > save.coins) { audio.nibble(); tip(`솔방울이 ${t.cost - save.coins}개 모자라요`); return; } if (t.item && !countOf(t.item)) { drop(); return; }
    const tile = TILE.includes(t.kind) && !t.from; busy = !tile; const wait = place.put(t, spot.x, spot.z, spot.r); audio.knock();
    if (tile) { laid = spotKey(); if (t.item && !countOf(t.item)) drop(); else { check(); draw(); } wait.then((ok) => { if (!ok && laid === `${spot.x}|${spot.z}|${spot.r}`) laid = ''; if (on && tool === t) check(); }); return; }
    const ok = await wait; busy = false; if (!on) return;
    if (!ok) { if (tool === t) check(); return; }
    if (t.from) { const o = once; drop(); if (o && o.done) o.done('move'); return; } if (['house', 'site', 'bridge'].includes(t.kind)) { drop(true); close(); return; }
    if (t.item && countOf(t.item)) { laid = `${spot.x}|${spot.z}|${spot.r}`; check(); draw(); } else { const o = once; drop(); if (o && o.done) o.done('put'); }
  }
  function erase(t) { if (!t) return null; if (!place.canErase(t)) { audio.nibble(); tip(place.whyNot(t)); return null; } audio.paper(); const r = place.erase(t); if (on) { draw(); r.then(() => { if (on) drawUndo(); }); } return r; }
  function grab(t) { if (!t) return; if (!place.canMove(t)) { audio.nibble(); tip(place.whyNot(t)); return; }
    /* 친구가 놓은 나무나 바위는 물어보고 집어요 */
    if (place.sure && place.sure.needs(t)) { const p = place; p.sure.ask(t).then((ok) => { if (ok && on && place === p && p.canMove(t)) grab(t); }); return; }
    audio.pop(); pick(place.grab(t)); }

  /* ---------- 손가락과 마우스 ---------- */
  const mouse = (e) => e.pointerType === 'mouse', within = (v, m) => Math.max(-m, Math.min(m, v));
  function down(e) {
    pointer = { id: e.pointerId, cx: e.clientX, cy: e.clientY, x0: e.clientX, y0: e.clientY, type: e.pointerType, down: true, moved: false, sweep: false }; chase = !mouse(e); pan = glide = null;
    if (chase) { raw = null; finger = true; if (pad.hidden) drawPad(); return; }      /* 손가락은 떼거나 밀 때까지 기다려요 */
    if (!e.shiftKey || !tool) return;      /* 마우스도 떼거나 끌 때까지 기다려요. Shift를 누르고 있으면 이어서 놓기, 문질러 치우기 */
    if (tool.mode === 'erase') { pointer.sweep = painting = true; erase(hit(e.clientX, e.clientY)); return; }
    const g = canTrail() && groundAt(e.clientX, e.clientY); if (g) { pointer.sweep = painting = true; moveTo(g.x, g.z); paint(); }
  }
  /* 마우스로 톡: 놓거나, 집거나, 치워요. 빈 땅이면 화면이 그 자리로 가요 */
  function click(x, y) {
    const g = pointed(x, y);
    if (tool && tool.kind) { if (!g) return; const [mx, mz] = place.inside ? [2, 9] : [4.5, 3]; moveTo(g.x, g.z, false, g.r); const far = Math.abs(at.x - focus.x) > mx || Math.abs(at.z - focus.z) > mz, spot = { x: at.x, z: at.z }; put(); if (far && on) glide = spot; return; }
    const t = tool && hit(x, y); if (t) { if (tool.mode === 'move') grab(t); else erase(t); return; }
    if (g) { glide = { x: within(g.x, place.limit[0]), z: within(g.z, place.limit[1]) }; mark(g.x, g.z); }
  }
  /* 마우스로 끌기: 누른 곳에서 멀리 끌수록 그쪽으로 빨리 가요. 커서가 메뉴 위에 있으면 멈춰요 */
  function steer(x, y) {
    const b = bar.getBoundingClientRect(), dx = x - pointer.x0, dy = y - pointer.y0, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 110);
    pan = x >= b.left && x <= b.right && y >= b.top && y <= b.bottom ? null : { x: dx / d * k, z: dy / d * k };
  }
  const placeNow = () => place;
  /* 누른 곳에 보이는 것: 나무 꼭대기나 가로등처럼 키가 큰 것은 윗부분을 눌러도 골라요. 앞에 있는 것부터 봐요 */
  function hit(x, y, place = placeNow()) {
    const top = place.over && place.over(x, y, project); if (top) return top; const g = groundAt(x, y), here = g && place.at(g.x, g.z); if (!place.tall) return here;
    const core = here && ['field', 'path'].includes(here.k) && Math.abs(here.x - g.x) < .3 && Math.abs(here.z - g.z) < .3;      /* 울타리 너머로 보이는 밭 한가운데 */
    for (let dy = 240; dy > 0; dy -= 8) { const q = y + dy < innerHeight && groundAt(x, y + dy), h = q && place.at(q.x, q.z); if (h && !(core && h.k === 'fence') && place.tall(h) && project(h.x, place.tall(h), h.z).y < y) return h; }
    return here;
  }
  /* 손가락으로 톡: 고른 물건이 그 자리로 와요. 옮기기와 치우기에서는 누른 것을 골라요 */
  function tap(x, y) {
    if (!tool) return; if (tool.mode === 'move') { grab(hit(x, y)); return; } if (tool.mode === 'erase') { erase(hit(x, y)); return; }
    const g = pointed(x, y); if (g) { pen = null; moveTo(g.x, g.z, false, g.r); }
  }
  /* 손가락으로 밀기: 물건은 손가락 밑으로 오지 않고, 있던 자리에서 민 만큼만 가요. 들고 있는 것이 없으면 화면을 밀어요 */
  function drag(x, y) {
    const dx = x - pointer.cx, dy = y - pointer.cy;
    if (!tool || !tool.kind) { const a = groundAt(pointer.cx, pointer.cy), b = groundAt(x, y); if (a && b) { focus.x = within(focus.x + a.x - b.x, place.limit[0]); focus.z = within(focus.z + a.z - b.z, place.limit[1]); } return; }
    /* 탁자 위에 있을 때는 그 높이에서 민 만큼 움직여요 */
    if (!raw) raw = { x: at.x, z: at.z }; const high = hangs() ? 1.6 : (res && res.y) || 0, p = project(raw.x, high, raw.z), g = p.ahead && (hangs() ? pointed(p.x + dx, p.y) : groundAt(p.x + dx, p.y + dy, high)); if (!g) return;
    raw.x = within(g.x, place.limit[0]); raw.z = within(g.z, place.limit[1]); pen = null; moveTo(raw.x, raw.z, false, g.r);
  }
  function paint() { const key = `${at.x}|${at.z}`; if (key === lastTile) return; lastTile = key; if (res && res.ok) put(); }
  function move(e) {
    if (!mouse(e)) {
      if (!pointer || pointer.id !== e.pointerId || !pointer.down) return;
      if (!pointer.moved) { if (Math.hypot(e.clientX - pointer.x0, e.clientY - pointer.y0) < 9) return; pointer.moved = true; } else drag(e.clientX, e.clientY);
      pointer.cx = e.clientX; pointer.cy = e.clientY; return;
    }
    if (!pointer || pointer.id !== e.pointerId) pointer = { id: e.pointerId, type: e.pointerType, down: false }; pointer.cx = e.clientX; pointer.cy = e.clientY; chase = false;
    if (pointer.down && !pointer.sweep) { if (!pointer.moved && Math.hypot(e.clientX - pointer.x0, e.clientY - pointer.y0) < 9) return; pointer.moved = true; steer(e.clientX, e.clientY); return; }
    follow();
  }
  function follow() {
    const g = pointed(pointer.cx, pointer.cy); if (!g || !tool) return;
    if (tool.mode === 'erase') { if (painting) { const t = place.at(g.x, g.z); if (t && place.canErase(t) && TILE.includes(t.k)) erase(t); } return; }
    moveTo(g.x, g.z, false, g.r); if (painting) paint();
  }
  function cancel() { painting = false; lastTile = ''; raw = null; if (pan) settle = .6; pan = null; if (pointer) { if (pointer.type === 'mouse') pointer.down = false; else pointer = null; } }
  function up(e) { const p = pointer; if (!p || p.id !== e.pointerId) return; const tapped = p.down && !p.moved && !p.sweep && e.type === 'pointerup'; cancel(); if (p.type === 'mouse') { if (tapped && e.button < 1) click(e.clientX, e.clientY); return; } if (p.type !== 'mouse' && p.down && !p.moved && e.type === 'pointerup') tap(e.clientX, e.clientY); }

  /* ---------- 화살표: 한 칸씩 옮겨요. 이어 놓기를 켜면 옮길 때마다 놓아요 ---------- */
  function step(dir) {
    const [dx, dz] = KEY[dir]; pointer = raw = pan = glide = null; chase = true; if (!tool || !tool.kind) { focus.x = within(focus.x + dx, place.limit[0]); focus.z = within(focus.z + dz, place.limit[1]); return; }
    if (trail && canTrail()) { lay(dx, dz); return; }
    if (hangs()) { slide(dx, dz); return; }
    /* 방금 놓은 울타리 옆으로 갈 때는 딱 이어지는 자리로 */
    if (tool.kind === 'fence' && at.r > 3 && spotKey() === laid) { const [ax, az] = along(dx, dz); pen = null; moveTo(at.x + ax, at.z + az); return; }
    const s = STEP[tool.kind] || (tool.kind === 'fence' && spotKey() === laid && (at.r % 2 ? dz : dx) ? 1 : .5), x = at.x, z = at.z; pen = null; if (res && res.y) { for (let n = 1; n < 12 && at.x === x && at.z === z; n++) moveTo(x + dx * n * .25, z + dz * n * .25); return; } moveTo(x + dx * s, z + dz * s);      /* 탁자 위에서는 한 자리씩, 끝에서는 바닥으로 */
  }
  /* 벽 장식은 벽을 따라 가다가, 모서리에서 옆벽으로 넘어가요 */
  function slide(dx, dz) {
    const s = sideOf(at.r), [lx, lz] = place.limit, w = ((ITEMS[tool.data.i] || {}).w || 1) / 2, mx = Math.floor((lx - w) * 2) / 2, mz = Math.floor((lz - w) * 2) / 2;
    if (!s) { const x = at.x + dx * .5; if (dx && Math.abs(x) > mx) moveTo(0, -mz, true, dx > 0 ? 1 : 3); else moveTo(x, at.z); return; }
    const z = at.z + (dz || dx * s) * .5; if (z < -mz) moveTo(s * mx, 0, true, 0); else moveTo(at.x, Math.min(mz, z));
  }
  function lay(dx, dz) {
    const t = tool, one = () => { const poor = tool.cost > save.coins; if (res.ok) put(); return !poor && tool === t; }; if (!one()) return;      /* 서 있던 칸이 비어 있으면 거기부터 */
    if (t.kind !== 'fence') { moveTo(at.x + dx, at.z + dz); one(); return; }
    /* 울타리는 끝에서 끝으로 이어 가고, 꺾으면 저절로 돌아가요 */
    if (at.r > 3) { const [ax, az] = along(dx, dz); moveTo(at.x + ax, at.z + az); one(); return; }
    if (!pen) pen = at.r % 2 ? { x: at.x, z: at.z + (dz || 1) * .5 } : { x: at.x + (dx || 1) * .5, z: at.z };
    at.r = dx ? 0 : 1; moveTo(pen.x + dx * .5, pen.z + dz * .5, true); pen = { x: pen.x + dx, z: pen.z + dz }; one();
  }
  const pad = $('buildPad'); let hold = 0, held = 0;
  function drawPad() { const show = finger && chase && on && !!(tool && tool.kind); pad.hidden = !show; if (!show) { letGo(); return; } const mid = pad.querySelector('.mid'); mid.hidden = !canTrail(); mid.setAttribute('aria-pressed', String(trail)); }
  function letGo() { clearTimeout(hold); clearInterval(held); hold = held = 0; }
  pad.querySelectorAll('[data-dir]').forEach((b) => {
    /* 꾹 누르면 계속 가요. 이어 놓기 중에는 한 번에 한 칸만 (원하지 않는 곳까지 놓이지 않게) */
    b.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); letGo(); step(b.dataset.dir); if (!trail) hold = setTimeout(() => { held = setInterval(() => step(b.dataset.dir), 110); }, 380); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => b.addEventListener(n, letGo)); b.addEventListener('click', (e) => { if (!e.detail) step(b.dataset.dir); });
  });
  pad.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('blur', () => { letGo(); if (on) cancel(); });
  pad.querySelector('.mid').addEventListener('click', () => { if (!canTrail()) return; trail = !trail; pen = null; audio.pop(); check(); });
  const KEY = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  function key(code, dir, ctrl) {
    if (ctrl) { if (code !== 'KeyZ') return false; undo(); return true; }
    if (code === 'Escape') { if (tool && tool.kind) { audio.paper(); drop(); } else if (place.look && place.look.changed) { if (!busy) { audio.paper(); place.look.reset(); draw(); } } else close(); return true; } if (code === 'KeyR') { turn(); return true; } if (['Space', 'Enter'].includes(code)) { put(); return true; }
    if (dir) { step(dir); return true; } return false;
  }

  /* 카메라: 손가락이나 화살표로 옮길 때는 물건을 화면 가운데에 두고 따라가요. 마우스는 누르거나 끌었을 때만 화면이 가요 */
  function cruise(dt) {
    const top = place.inside ? 4 : 11, k = 1 - Math.exp(-dt * 9), go = Math.abs(speed.x) + Math.abs(speed.z) > .04;
    speed.x += ((pan ? pan.x * top : 0) - speed.x) * k; speed.z += ((pan ? pan.z * top : 0) - speed.z) * k;
    if (pan || go) { focus.x = within(focus.x + speed.x * dt, place.limit[0]); focus.z = within(focus.z + speed.z * dt, place.limit[1]); } else if (glide) { const g = 1 - Math.exp(-dt * 4.5); focus.x += (glide.x - focus.x) * g; focus.z += (glide.z - focus.z) * g; if (Math.hypot(glide.x - focus.x, glide.z - focus.z) < .05) glide = null; }
    if (pan || settle > 0) { settle -= dt; if (tool && tool.kind && pointer && pointer.type === 'mouse') follow(); }      /* 들고 있는 물건은 커서 밑에 그대로 */
  }
  function frame(dt, aspect) {
    if (!on) return; if (ghost) ghost.position.y = hangs() ? 0 : ((res && res.y) || 0) + .02 + Math.abs(Math.sin(performance.now() / 420)) * .05;
    if (tool && tool.kind === 'path' && place.veil) place.veil(at, eye);      /* 길을 놓을 칸을 가리는 물건은 숨겨요 */
    if (tool && tool.kind && chase) { const k = 1 - Math.exp(-dt * 5), near = place.inside ? .4 : .7, toward = (d) => (Math.abs(d) > near ? (d - Math.sign(d) * near) * k : 0); focus.x += toward(at.x - focus.x); focus.z += toward(at.z - focus.z); return; }
    cruise(dt);
  }

  function open(t, first) { tab = t && (place.tabs.includes(t) || !place.inside) ? t : place.tabs[0]; drop(true); draw(); if (tab === 'move') pick({ mode: 'move' }); else if (first) { const g = LISTS[tab]().find(first); if (g) { pick(g); const b = listEl.querySelector('.on'); if (b) listEl.scrollLeft = b.offsetLeft - listEl.offsetLeft - 40; } } }
  function start(p, x, z, t, first, o) { place = p; once = o || null; document.body.classList.toggle('one-move', !!(o && o.move)); on = true; pan = glide = null; settle = speed.x = speed.z = 0; pressing = stale = false; focus = { x, z, far: true }; pointer = null; bar.hidden = false; document.body.classList.add('building'); onOpen(); open(t, first); }
  function close() { if (!on) return; drop(true); once = null; undoEl.hidden = true; document.body.classList.remove('one-move'); shown = ''; if (place.look) place.look.reset(); on = false; cancel(); drawPad(); bar.hidden = true; document.body.classList.remove('building'); if (cells.parent) cells.parent.remove(cells); onClose(); }
  /* 옮기는 물건의 자리와 크기: 앞을 가린 나무를 비쳐 보이게 할 때 써요 */
  const subject = () => { if (!tool || !tool.kind) return null; const s = footOf(tool.kind, tool.data, at.r); return { x: at.x, z: at.z, front: s[1] / 2 + .55, wide: Math.max(1.75, s[0] / 2 + .7) }; };
  return { get subject() { return subject(); }, get cover() { return bar.offsetHeight / innerHeight; }, get on() { return on; }, get focus() { return focus; }, get state() { return { tool, at, res, tab, trail, laid }; }, start, grab, close, down, peek: (p, x, y) => hit(x, y, p), move, up, cancel, key, step, frame, redraw() { if (on) { if (tool && tool.kind) check(); draw(); } }, moveTo, put, turn };
}
