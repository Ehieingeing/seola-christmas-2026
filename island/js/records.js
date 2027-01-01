/* 음반: 날마다 한 장이 섬 어딘가에 숨어 있어요. 가까이 가면 노랫소리가 들리고 음표가 떠올라요 */
import * as THREE from 'three';
import { SONGS, ITEMS } from './data.js';
import { icon, iconMaterial } from './icons.js';
import { el, btn, head } from './panels.js';
import { markMesh } from './birds.js';
import { groundY, walkable } from './land.js';
import { roll } from './weather.js';
import { dayNo } from './trip.js';
import { save, touch } from './save.js';

const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, .3, 0);
export const LINES = Object.fromEntries(Object.keys(SONGS).map((id) => [id, SONGS[id].tune]));
/* 앞 소절만, 가장 높은 음(가락)만 */
const high = (n) => 'C D EF G A B'.indexOf(n[0]) + Number(n.match(/\d/)) * 12, HEAD = Object.fromEntries(Object.entries(LINES).map(([id, t]) => [id, t.trim().split(/\s+/).slice(0, 8).map((n) => { const [q, b] = n.split(':'); return `${q.split('+').sort((a, c) => high(c) - high(a))[0]}:${b}`; }).join(' ')]));
export const songsHad = () => Object.keys(SONGS).filter((id) => save.seen[id]);

export function createRecords({ scene, land, town, audio, pos, onFind }) {
  const m = new THREE.Mesh(geo, iconMaterial('r-island')); m.scale.setScalar(.82); m.castShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m);
  const notes = [0, 1, 2].map((i) => { const q = markMesh(i % 2 ? '♪' : '♫', ['#E8685C', '#3D8FD6', '#8E6BD0'][i], .4); q.material = q.material.clone(); q.material.defines = { NO_FADE: '' }; q.material.depthTest = false; q.material.transparent = true; q.renderOrder = 6; scene.add(q); return q; });      /* 나무 뒤에 있어도 음표는 비쳐 보여요 */
  let day = 0, song = null, x = 0, z = 0, at = 0, checked = -9, clock = 0;
  /* 오늘의 음반: 아직 없는 것 가운데 하나. 자리는 모두에게 같고, 집이나 물건에 가려지면 다음 자리로 가요 */
  function place() {
    day = dayNo(); if (save.met.disc === day) { song = null; return; }
    const left = Object.keys(SONGS).filter((id) => !save.seen[id]); if (!left.length) { song = null; return; }
    song = left[Math.floor(roll(day * 13 + 5) * left.length)]; const list = land.wild.disc, from = Math.floor(roll(day * 17 + 3) * list.length);
    for (let i = 0; i < list.length; i++) { const p = list[(from + i * 7) % list.length]; if (!town.covered(p.x, p.z) && walkable(p.x, p.z)) { x = p.x; z = p.z; break; } }
    m.material = iconMaterial(song);
  }
  const spot = { get x() { return x; }, get z() { return z; }, h: 1.2, r: 1.8, label: '음반 줍기', on: () => !!song, run() { if (!song) return; const id = song; song = null; save.met.disc = dayNo(); save.seen[id] = { n: 1, max: 0 }; touch(); onFind(id, x, z); } };
  return {
    spot, get song() { return song; }, get at() { return song && { x, z }; },
    update(dt, t, outside) {
      clock = t; if (t - checked > 5) { checked = t; if (day !== dayNo() || song && (save.seen[song] || town.covered(x, z)) || !song && save.met.disc !== day) place(); }
      const on = outside && !!song, d = on ? Math.hypot(x - pos.x, z - pos.z) : 99; m.visible = on && d < 40;
      if (m.visible) { m.position.set(x, groundY(x, z) - .1, z); m.rotation.set(-.3, 0, Math.sin(t * 1.4) * .07 + .16); }
      /* 음표는 조금 멀리서도 보여요. 소리를 꺼도 찾을 수 있게 */
      notes.forEach((q, i) => { const k = (t * .45 + i / 3) % 1; q.visible = d < 15; if (q.visible) { q.position.set(x + Math.sin(k * 5 + i * 2) * .5, .7 + k * 2.3, z + .1); q.scale.setScalar(.42 * Math.sin(Math.min(1, k * 1.1) * Math.PI) + .01); q.rotation.z = Math.sin(t * 2 + i) * .25; } });
      if (d < 15 && t > at) { at = t + 4.6; audio.melody(HEAD[song], .26, 'triangle', .035 + .17 * (1 - d / 15) ** 2); }
    }
  };
}

/* ---------- 집에서 틀기: 축음기나 음반장을 쓰면 목록이 나와요. 우리 집에서 고른 노래는 놀러 온 친구에게도 들려요 ---------- */
export const songOf = (n) => Object.keys(SONGS)[n - 1] || null;
/* now: 지금 흐르는 노래 · choose: 노래 고르기 (null은 끄기) */
export function createJukebox({ panels, audio, tip, now, choose }) {
  panels.add('records', (said) => {
    const ids = Object.keys(SONGS), had = songsHad(), on = now();
    panels.fill(...head('음반', typeof said === 'string' ? said : `${ids.length}장 중 ${had.length}장을 모았어요.`), el('p', 'hint', had.length < ids.length ? '날마다 한 장이 섬 어딘가에 숨어 있어요. 노랫소리와 음표를 따라가 보세요.' : '음반을 모두 모았어요! 이제 섬은 언제나 노래로 가득해요.'),
      el('div', 'shop-list two', ids.map((id) => {
        const has = !!save.seen[id], playing = on === id, b = has ? btn(playing ? '끄기' : '틀기', playing ? 'plain' : 'green', async () => { if (!playing && !audio.on) tip('소리가 꺼져 있어요. 왼쪽 위 음표를 누르면 들려요'); const r = await choose(playing ? null : id); panels.redraw('records', r); }) : null;
        return el('div', `good${has ? playing ? ' has' : '' : ' unknown'}`, icon(id, 56), el('div', '', el('b', '', has ? ITEMS[id].name : '???'), el('p', '', has ? playing ? '지금 흐르는 노래예요' : ITEMS[id].note : '아직 못 찾은 음반')), b);
      })));
  });
}
