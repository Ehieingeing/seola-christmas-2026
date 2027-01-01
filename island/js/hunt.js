/* 보물찾기: 가방에서 물건을 골라 섬에 묻고 힌트를 적으면, 친구가 힌트와 "따뜻해요"를 따라가 파내요.
   숨긴 보물은 숨긴 친구의 공책에, 찾은 표시는 찾은 친구의 공책에 적혀요 (share.js) */
import * as THREE from 'three';
import { ITEMS } from './data.js';
import { save, touch, countOf, spend, addItem, roomFor } from './save.js';
import { line } from './net.js';
import { LIMIT, share, bookOf, mine, others, penName, loadShare, jot, flushShare } from './share.js';
import { icon } from './icons.js';
import { el, btn, josa, ago } from './panels.js';

const $ = (id) => document.getElementById(id), DAY = 864e5, WEEK = 7 * DAY;
export const HUNT = { near: 1.5, reward: 100, daily: 3 };
/* 얼마나 가까운지: [이만큼 안쪽이면, 말, 색, 켜지는 칸] */
const HEAT = [[HUNT.near, '바로 여기예요!', '#E8483C', 5], [3.4, '뜨거워요!', '#F0693C', 4], [6.5, '따뜻해요', '#F7A24A', 3], [11, '미지근해요', '#F2C14B', 2], [19, '서늘해요', '#8FC7E8', 1], [999, '차가워요', '#6C9FE0', 0]];

/* env: { panels, audio, bits, tip, note, coins, pos, player(), outside(), shovel(), talk, scene, groundY, clearAt(x, z), canGive(id, n), got(id) } */
export function createHunt(env) {
  const { panels, audio, bits, tip, coins, pos } = env, hud = $('heat'); let target = null, draft = '', item = null, level = -1, digging = false, sweep = null;
  const finder = (id) => others().concat(save.who).find((w) => bookOf(w).found[id]);
  /* 친구들이 숨겨 둔 보물 중 아직 아무도 못 찾은 것 */
  const hidden = () => others().flatMap((w) => bookOf(w).hides.filter((h) => !finder(h.id) && Date.now() - h.at < WEEK).map((h) => ({ ...h, who: w })));
  const left = (h) => Math.max(1, Math.ceil((WEEK - (Date.now() - h.at)) / DAY));

  /* ---------- 숨기기 ---------- */
  function hide(id) {
    if (!env.outside()) { audio.nibble(); tip('보물은 종이섬 땅에 숨길 수 있어요. 밖으로 나가서 숨겨 보세요'); return; }
    if (!env.shovel()) { audio.nibble(); tip('삽이 필요해요! 마을사무소에서 입주 신고를 하면 받을 수 있어요'); return; }
    if (!share.ready) { audio.nibble(); loadShare(); tip('친구들 소식을 아직 불러오는 중이에요. 잠시 뒤에 다시 해 주세요'); return; }
    if (mine().hides.length >= LIMIT.hides) { audio.nibble(); tip(`보물은 한 번에 ${LIMIT.hides}개까지 숨길 수 있어요. 친구가 찾으면 또 숨길 수 있어요`, 4200); return; }
    if (!env.clearAt(pos.x, pos.z)) { audio.nibble(); tip('여기는 땅을 팔 수 없어요. 풀밭이나 모래밭에서 해 보세요'); return; }
    item = id; draft = ''; panels.show('bury');
  }
  function bury(said) {
    const id = item; if (!id || !env.canGive(id, countOf(id))) { panels.close(); return; } const it = ITEMS[id], t = el('input'); t.type = 'text'; t.maxLength = LIMIT.hint; t.value = draft; t.placeholder = '예: 사과나무 뒤, 파란 지붕이 보이는 곳'; t.setAttribute('aria-label', '보물 힌트'); t.addEventListener('input', () => { draft = t.value; });
    const go = () => {
      const hint = line(draft, LIMIT.hint); if (!hint) { audio.nibble(); bury('힌트를 한 글자라도 적어 주세요!'); return; } if (!env.outside() || !spend(id)) { audio.nibble(); panels.close(); return; }
      const h = { id: `h${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, i: id, x: Math.round(pos.x * 100) / 100, z: Math.round(pos.z * 100) / 100, t: hint, at: Date.now() };
      jot((d) => { if (!d.hides.some((q) => q.id === h.id)) d.hides.push(h); }, true); touch(); panels.close(); item = null; puff(h.x, h.z); audio.knock(); setTimeout(() => audio.pick(), 260); env.player().hop(.6, true); tip(`${josa(it.name, '을', '를')} 숨겼어요! 친구들에게 힌트가 보여요`, 4200); flags();
    };
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(); } });
    panels.fill(el('h2', '', '여기에 숨길까요?'), el('p', 'sub', said || '지금 서 있는 자리에 묻어요. 친구들은 힌트만 보고 찾아와요.'),
      el('div', 'bury', icon(id, 84), el('div', '', el('b', '', it.name), el('p', '', `7일 동안 아무도 못 찾으면 돌아와요. 친구가 찾으면 나도 솔방울 ${HUNT.reward}개를 받아요.`))),
      el('div', 'rename', el('span', 'lbl', '힌트'), t), el('div', 'btns', btn('다음에', 'plain', () => { audio.paper(); panels.close(); }), btn('묻기', 'green', go))); document.querySelector('#modal h2').id = 'modalTitle'; if (matchMedia('(pointer: fine)').matches) t.focus();
  }
  panels.add('bury', bury);
  const puff = (x, z) => bits.burst([x, env.groundY(x, z) + .35, z], 24, ['#A8764E', '#C99A62', '#8FCB6B'], { speed: 2.6, up: 2.4, life: .9 });

  /* ---------- 찾기 ---------- */
  function pick(h) { target = h; level = -1; audio.pick(); panels.close(); if (!env.outside()) tip('밖으로 나가면 얼마나 가까운지 알려 줘요', 3600); draw(); }
  function stop() { target = null; draw(); }
  function dist() { return Math.hypot(pos.x - target.x, pos.z - target.z); }
  function draw() {
    const on = !!target && env.outside() && !env.busy(); hud.hidden = !on; document.body.classList.toggle('hunting', on); if (!on) { level = -1; return; } const d = dist(), n = HEAT.findIndex((q) => d <= q[0]); if (n === level) return;
    if (level >= 0 && n < level) { audio.pop(); hud.classList.remove('bump'); void hud.offsetWidth; hud.classList.add('bump'); } level = n; const [, word, color, bars] = HEAT[n];
    const off = btn('×', 'plain mini', stop); off.setAttribute('aria-label', '그만 찾기'); hud.style.setProperty('--heat', color);
    hud.replaceChildren(el('div', 'heat-top', el('b', '', word), el('span', 'bars', [0, 1, 2, 3, 4].map((i) => el('i', i < bars ? 'on' : ''))), off), el('p', '', `${penName(target.who)}: "${target.t}"`));
  }
  const spot = { get x() { return target ? target.x : 999; }, get z() { return target ? target.z : 999; }, h: 1.2, r: HUNT.near, label: '보물 파내기', on: () => !!target && env.outside(), run: dig };
  async function dig() {
    const h = target; if (!h || digging) return; if (!env.shovel()) { audio.nibble(); tip('삽이 필요해요! 마을사무소에서 입주 신고를 하면 받을 수 있어요'); return; } if (!roomFor(h.i)) { audio.nibble(); tip('가방이 꽉 찼어요! 자리를 비우고 다시 와 주세요'); return; }
    digging = true; puff(h.x, h.z); audio.knock(); env.player().hop(.5, true); await loadShare(); const open = share.off ? null : hidden().some((q) => q.id === h.id); digging = false;
    if (open === null) { audio.nibble(); tip('지금은 섬 소식에 닿지 못했어요. 잠시 뒤에 다시 파 보세요'); return; }
    if (!open) { stop(); audio.nibble(); tip('앗, 벌써 누가 파 갔어요!'); return; }
    stop(); jot((d) => { d.found[h.id] = d.found[h.id] || Date.now(); }, true); addItem(h.i); env.got(h.i); save.met.hunts = (save.met.hunts || 0) + 1; touch(); audio.fanfare(); env.player().hop(.9, true); puff(h.x, h.z); bits.burst([h.x, 1.6, h.z], 46, ['#FFD23F', '#F58FB0', '#6FB7E8', '#FFFDF6'], { speed: 3.4, life: 1.7 });
    env.talk(h.x, h.z, ['수첩', [`보물을 찾았어요! ${penName(h.who)}님이 숨긴 ${josa(ITEMS[h.i].name, '이에요', '예요')}.`, `힌트: "${h.t}"`]]);
  }

  /* ---------- 게시판의 보물찾기 칸 ---------- */
  function page() {
    const list = hidden(), my = mine().hides;
    return [el('p', 'hint', share.ready ? '친구가 섬 어딘가에 숨긴 선물이에요. 힌트를 보고 찾아가 파내면 내 것이 돼요.' : '친구들 소식을 불러오고 있어요.'),
      list.length ? el('div', 'shop-list hunts', list.map((h) => el('div', 'good', env.face(h.who), el('div', '', el('b', '', `"${h.t}"`), el('p', '', `${penName(h.who)}님이 숨겼어요 · ${left(h)}일 남았어요`)), btn(target && target.id === h.id ? '찾는 중' : '찾아보기', target && target.id === h.id ? 'plain' : 'green', () => pick(h))))) : share.ready ? el('p', 'hint warn', '지금은 숨겨진 보물이 없어요. 내가 먼저 숨겨 볼까요?') : null,
      el('h3', 'part', `내가 숨긴 보물 ${my.length} / ${LIMIT.hides}`),
      my.length ? el('div', 'shop-list hunts', my.map((h) => el('div', 'good', icon(h.i, 52), el('div', '', el('b', '', ITEMS[h.i].name), el('p', '', `"${h.t}" · ${ago(h.at)}`)), btn('도로 꺼내기', 'plain', () => back(h, true))))) : el('p', 'hint', '밖에서 가방을 열고 물건을 누르면 "숨기기"가 있어요. 그 자리에 묻고 힌트를 적어 주세요.')];
  }
  /* 숨긴 것을 다시 가방으로 */
  function back(h, asked) {
    if (finder(h.id)) { settle(); return false; } if (!roomFor(h.i)) { if (asked) { audio.nibble(); tip('가방이 꽉 찼어요! 자리를 비우고 다시 눌러 주세요'); } return false; }
    jot((d) => { d.hides = d.hides.filter((q) => q.id !== h.id); }, true); addItem(h.i); touch(); if (asked) { audio.paper(); panels.redraw('board', 'hunt'); } flags(); return true;
  }

  /* ---------- 소식: 친구가 찾았거나, 7일이 지났거나, 새로 숨겼을 때 ---------- */
  function settle() {
    if (!share.ready || share.off || !save.who) return; const my = mine().hides, said = [];
    my.forEach((h) => {
      const w = others().find((v) => bookOf(v).found[h.id]);
      if (w) { const day = Math.floor(Date.now() / DAY), key = `ht:${day}`, paid = save.met[key] || 0, first = !save.met[`hf:${h.id}`]; jot((d) => { d.hides = d.hides.filter((q) => q.id !== h.id); }); if (!first) return; save.met[`hf:${h.id}`] = 1; if (paid < HUNT.daily) { Object.keys(save.met).forEach((k) => { if (k.startsWith('ht:') && k !== key) delete save.met[k]; }); save.met[key] = paid + 1; coins(HUNT.reward); } touch(); said.push(`${penName(w)}님이 내가 숨긴 ${josa(ITEMS[h.i].name, '을', '를')} 찾았어요!${paid < HUNT.daily ? ` 솔방울 ${HUNT.reward}개를 받았어요` : ''}`); }
      else if (Date.now() - h.at > WEEK && back(h)) said.push(`7일 동안 아무도 못 찾은 ${josa(ITEMS[h.i].name, '이', '가')} 가방으로 돌아왔어요`);
    });
    if (target && !hidden().some((h) => h.id === target.id)) { const w = finder(target.id); stop(); if (!digging) said.push(w ? `${penName(w)}님이 그 보물을 먼저 찾았어요!` : '찾던 보물을 친구가 도로 꺼내 갔어요'); }
    const fresh = hidden().filter((h) => !save.met[`hn:${h.id}`]); if (fresh.length) { fresh.forEach((h) => { save.met[`hn:${h.id}`] = 1; }); touch(); said.push(`${penName(fresh[0].who)}님이 보물을 숨겼어요! 게시판의 "보물찾기"에서 힌트를 볼 수 있어요`); }
    Object.keys(save.met).filter((k) => /^h[nf]:/.test(k)).slice(0, -40).forEach((k) => delete save.met[k]);
    said.slice(0, 2).forEach((t, i) => setTimeout(() => { audio.pick(); tip(t, 5200); }, i * 5400)); flags(); return Math.min(2, said.length);
  }

  /* ---------- 내가 묻은 자리의 작은 깃발: 나에게만 보여요 ---------- */
  const marks = new Map(), red = new THREE.MeshStandardMaterial({ color: '#E8685C', roughness: 1, side: THREE.DoubleSide }), wood = new THREE.MeshStandardMaterial({ color: '#C98A4B', roughness: 1 }), soil = new THREE.MeshStandardMaterial({ color: '#A8764E', roughness: 1 });
  const cloth = new THREE.BufferGeometry(); cloth.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .34, .1, 0, 0, .22, 0], 3)); cloth.computeVertexNormals(); const pole = new THREE.CylinderGeometry(.022, .022, .62, 6).translate(0, .31, 0), heap = new THREE.SphereGeometry(.26, 12, 8).scale(1, .32, .8);
  function flags() {
    const my = share.ready ? mine().hides : []; marks.forEach((g, id) => { if (!my.some((h) => h.id === id)) { env.scene.remove(g); marks.delete(id); } });
    my.forEach((h) => { if (marks.has(h.id)) return; const g = new THREE.Group(), f = new THREE.Mesh(cloth, red); f.position.y = .38; g.add(new THREE.Mesh(heap, soil), new THREE.Mesh(pole, wood), f); g.children.forEach((m) => { m.castShadow = true; m.receiveShadow = true; }); g.position.set(h.x, env.groundY(h.x, h.z), h.z); g.rotation.y = -.3; env.scene.add(g); marks.set(h.id, g); });
  }

  return {
    hide, page, settle, spot, stop, flush: flushShare, count: () => hidden().length, get target() { return target; }, pick: (id) => { const h = hidden().find((q) => q.id === id); if (h) pick(h); },
    /* 가방에서 숨길 수 있는 물건인지 */
    can: (id) => env.outside() && env.canGive(id, countOf(id)),
    update(dt, clock) { if (sweep === null || clock - sweep > .25) { sweep = clock; draw(); } marks.forEach((g) => { g.children[2].rotation.y = Math.sin(clock * 3 + g.position.x) * .25; }); }
  };
}
