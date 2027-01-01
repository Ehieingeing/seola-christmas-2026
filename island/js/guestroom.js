/* 주민 방에 들어갔을 때: 방 주인이 서 있는 자리, 부탁 쪽지, 다 꾸몄을 때와 친구 방 구경 (부탁 내용은 guests.js) */
import { VILLAGERS } from '../../js/config.js';
import { Sticker } from '../../js/actors.js';
import { ITEMS } from './data.js';
import { save, touch } from './save.js';
import { GUESTS, GUEST_PAY, createGuests, designOf, wishes, startOver, roomIdOf, like, iLike, likesOf } from './guests.js';
import { penName } from './share.js';
import { el, btn, josa } from './panels.js';

const $ = (id) => document.getElementById(id);
export function createGuestRoom(env) {
  const { panels, audio, bits, tip, note, coins, talk, scene_, book, build, places, goRoom, pos, cast, confetti } = env, owners = new Map(), card = $('roomWish');
  const here = () => { const r = env.room(); return r && r.guest ? r : null; }, own = () => { const r = here(); return !!r && r.guest.who === save.who; }, name = (id) => VILLAGERS[id].name;
  const desk = createGuests({ panels, audio, note, tip, coins, face: (id, s) => book.face(id, s), go: (id) => goRoom(id, entered), fanfare() { audio.fanfare(); } }); desk.names(name);

  /* 방 주인은 가구를 피해서 문 쪽에 서요 */
  const SPOTS = [[1.75, 2.2], [-1.75, 2.2], [2.7, 1.5], [-2.7, 1.5], [3.6, 2.3], [-3.6, 2.3], [1.3, .9], [-1.3, .9], [0, .6], [0, -1]];
  const blocked = (r, x, z) => r.colliders.some((c) => { if (c.r) return Math.hypot(c.x - x, c.z - z) < c.r + .45; const a = c.a || 0, dx = x - c.x, dz = z - c.z, u = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)), v = Math.abs(dx * Math.sin(a) + dz * Math.cos(a)); return u < c.hx + .45 && v < c.hz + .45; });
  function stand(r, n) { const [x, z] = SPOTS.find(([a, b]) => !blocked(r, a, b)) || SPOTS[0]; n.root.position.set(x, 0, z); n.spot.x = x; n.spot.z = z; }
  function owner() {
    const r = here(); if (!r) return null; let n = owners.get(r.id); if (n) return n; const id = r.guest.id, art = env.art(); if (!art) return null;
    n = new Sticker(id, art[id]); cast.push(n); r.scene.add(n.root); n.spot = { x: 0, z: 0, h: n.info.height + .5, r: 1.7, label: `${name(id)}에게 말 걸기`, run: () => chat(r) }; stand(r, n); owners.set(r.id, n); return n;
  }

  /* ---------- 부탁 쪽지 ---------- */
  let shown = '';
  function draw() {
    const r = here(); card.hidden = !r; document.body.classList.toggle('guesting', !!r); if (!r) { shown = ''; return; } const { id, who } = r.guest, d = designOf(id, who), n = owner(); if (!d) return; if (n && !build.on) stand(r, n);
    const w = own() ? wishes(id, d) : null, key = JSON.stringify([r.id, w, d.ok, likesOf(id, who), iLike(id, who), build.on]); if (key === shown) return; const grew = shown && shown.startsWith(`["${r.id}"`) && w && w.every((q) => q.ok) && !shown.includes('"all"'); shown = key;
    const kids = [el('b', '', w ? GUESTS[id].name : `${penName(who)}의 ${GUESTS[id].name}`)];
    if (w) { kids.push(el('ul', '', w.map((q) => el('li', q.ok ? 'ok' : '', q.text, q.n > 1 && !q.ok ? el('small', '', `${q.have}/${q.n}`) : null)))); const all = w.every((q) => q.ok); if (all && !d.ok) { kids.push(btn('다 됐어요!', 'green', finish)); if (grew && !told.has(r.id)) { told.add(r.id); audio.pick(); tip('부탁을 모두 들어줬어요! 더 꾸며도 되고, "다 됐어요!"를 누르면 보여 줘요', 5200); } } else if (d.ok) kids.push(el('p', '', `좋아요 ♥${likesOf(id, who)}`)); }
    else { const hearts = likesOf(id, who); kids.push(iLike(id, who) ? el('p', '', `좋아요 ♥${hearts}`) : btn(`좋아요 누르기${hearts ? ` ♥${hearts}` : ''}`, 'green', praise)); }
    card.replaceChildren(...kids);
  }
  const told = new Set();
  function praise() { const r = here(); if (!r || iLike(r.guest.id, r.guest.who)) return; like(r.guest.id, r.guest.who); audio.fanfare(); env.player().hop(.8, true); bits.burst([pos.x, 2.2, pos.z], 24, ['#F58FB0', '#E8483C', '#FFFDF6'], { speed: 2, up: 1.8, life: 1.4 }); tip(`${penName(r.guest.who)}님에게 좋아요를 보냈어요!`); draw(); }

  /* ---------- 들어왔을 때 · 말 걸기 · 다 됐을 때 ---------- */
  const decorate = (tab = 'want') => { if (!own()) return; audio.paper(); build.start(places.guestPlace, 0, 0, tab); };
  function entered() {
    const r = here(); if (!r) return; const { id, who } = r.guest, n = owner(); draw();
    if (!own()) { if (n) n.hop(.5); setTimeout(() => { if (here() === r) tip(`${name(id)}: "${GUESTS[id].guest}"`, 4600); }, 500); return; }
    if (save.met[`gi:${id}`]) { tip('왼쪽 아래 꾸미기를 누르면 이어서 꾸밀 수 있어요', 3600); return; }
    setTimeout(() => scene_({ x: n.spot.x / 2, z: n.spot.z - 1 }, async () => {
      n.hop(.6); await talk.say(id, [...GUESTS[id].ask, `방에 있는 ${josa(ITEMS[GUESTS[id].own[0][0]].name, '은', '는')} 내가 먼저 가져다 놨어. 옮기거나 치워도 괜찮아.`.replace(/^.*$/, (t) => (['squirrel'].includes(id) ? t.replace('내가', '제가').replace('놨어', '놨어요').replace('괜찮아', '괜찮아요') : id === 'capybara' ? t.replace('놨어', '놨어요오').replace('괜찮아', '괜찮아요오') : ['owl', 'turtle'].includes(id) ? t.replace('놨어', '놨네').replace('괜찮아', '괜찮다네') : id === 'hedgehog' ? `...${t}` : t))]);
      save.met[`gi:${id}`] = 1; touch(); await talk.say('다람네 창고', ['가구는 얼마든지 공짜로 빌려 써요. 화면에 붙은 쪽지의 부탁을 모두 채우면 돼요.', '"부탁 물건" 칸에는 부탁에 맞는 물건만 모아 뒀어요.']);
    }).then(() => { if (own() && !build.on) decorate(); }), 250);
  }
  async function chat(r) {
    const { id, who } = r.guest, n = owners.get(r.id), d = designOf(id, who); n.hop(.5); let pick = '';
    await scene_({ x: (n.spot.x + pos.x) / 2, z: (n.spot.z + pos.z) / 2 }, async () => {
      if (!own()) { await talk.say(id, [`${josa(penName(who), '이', '가')} 꾸며 준 방이야.`.replace('방이야', ['squirrel', 'capybara'].includes(id) ? '방이에요' : ['owl', 'turtle'].includes(id) ? '방이라네' : '방이야'), GUESTS[id].guest]); return; }
      const all = wishes(id, d).every((q) => q.ok); pick = await talk.say(id, d.ok ? [GUESTS[id].thanks[0]] : GUESTS[id].ask, [['deco', d.ok ? '더 꾸며 줄게' : '꾸며 줄게'], ...(all && !d.ok ? [['done', '다 됐어!']] : []), ['empty', '처음처럼 비우기'], ['bye', '다음에']]);
      if (pick === 'empty' && await talk.say('다람네 창고', ['놓은 가구를 모두 돌려놓고 처음부터 할까요?'], [['no', '아니요'], ['yes', '네, 비울게요']]) === 'yes') { startOver(id); places.guestPlace.past.clear(); audio.paper(); }
    });
    if (pick === 'deco') decorate(); if (pick === 'done') finish();
  }
  function finish() {
    const r = here(); if (!own()) return; const { id } = r.guest, n = owner(); if (!wishes(id, designOf(id, save.who)).every((q) => q.ok)) { audio.nibble(); return; } if (build.on) build.close(); stand(r, n);
    scene_({ x: (n.spot.x + pos.x) / 2, z: (n.spot.z + pos.z) / 2 }, async () => {
      const got = desk.finish(id); for (let i = 0; i < 3; i++) setTimeout(() => { n.hop(.9, true); bits.burst([n.spot.x - 1 + i, 2.3, n.spot.z], 30, confetti, { speed: 3, life: 1.7 }); }, i * 260); env.player().hop(.9, true);
      await talk.say(id, GUESTS[id].thanks); if (got.first) { book.warm(id, 3); await talk.say('수첩', [`${josa(name(id), '과', '와')} 더 친해졌어요. 솔방울 ${GUEST_PAY}개를 받았어요!`, ...got.gifts.map((g) => `선물로 ${josa(ITEMS[g].name, '도', '도')} 받았어요. 꾸미기에서 놓을 수 있어요.`), '이제 친구들도 이 방에 놀러 올 수 있어요.']); } draw();
    });
  }
  card.addEventListener('pointerdown', (e) => e.stopPropagation());
  return {
    get here() { return !!here(); }, get own() { return own(); }, get spots() { const n = here() && !build.on && owners.get(here().id); return n ? [n.spot] : []; }, draw, decorate, entered,
    open: () => panels.show('guests'), visit: (id) => goRoom(roomIdOf(id), entered), hearts: desk.hearts,
    /* 아직 방이 없는 친구가 스스로 말을 꺼내요 */
    can: (id) => !!GUESTS[id] && !save.met[`gr:${id}`],
    update(dt, clock) { owners.forEach((n, k) => { const r = here(); if (!r || r.id !== k) return; n.root.visible = !build.on; n.lookX = Math.max(-1, Math.min(1, (pos.x - n.root.position.x) / 2.4)) * .4; if (talk.open && $('talkName').textContent === n.info.name && $('talkNext').hidden) n.talking = .1; n.update(dt, 0, 0, clock); if (!build.on && Math.random() < dt * .05) n.hop(.35); }); }
  };
}
