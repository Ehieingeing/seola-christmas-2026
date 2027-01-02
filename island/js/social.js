/* 접속한 친구들: 움직임, 이름표, 말풍선, 인사·하이파이브·가위바위보·선물 */
import * as THREE from 'three';
import { CAST, PAPER } from '../../js/config.js';
import { Sticker } from '../../js/actors.js';
import { ITEMS, EMOTES, TEXT, WATERS } from './data.js';
import { fishName } from './angler.js';
import { icon, iconMaterial } from './icons.js';
import { checkMail } from './mail.js';
import { checkBank } from './bank.js';
import { save, addItem, spend, roomFor, touch } from './save.js';
import { live, me, myName, line, loadWorld } from './net.js';
import { check } from './sync.js';
import { josa } from './panels.js';
import { createChatLog, newMark } from './chatlog.js';
import { FEELINGS, LAST } from './emotes.js';
import { petOf } from './pet.js';
import { titleOf } from './titles.js';
import { SEATS, TREATS } from './plays.js';
import { pose, startPose, endPose, freePose, slip, seatWire, readSeat, eating } from './pose.js';

const $ = (id) => document.getElementById(id);
/* 그림마다 머리 꼭대기와 손 자리가 달라요 (그림 크기에 대한 비율) */
const ANCHOR = { seola: { head: [.5, .15], hand: [.93, .62] }, puppy: { head: [.5, .18], hand: [.84, .66] }, bird: { head: [.4, .11], hand: [.78, .6] },
  /* 섬 친구들 (크리스마스에 산타 모자를 써요) */
  owl: { head: [.5, .38] }, capybara: { head: [.5, .36] }, beaver: { head: [.5, .39] },
  bunny: { head: [.5, .4] }, bear: { head: [.5, .37] }, cat: { head: [.5, .39] }, penguin: { head: [.5, .35] }, sheep: { head: [.5, .33] }, squirrel: { head: [.5, .39] }, turtle: { head: [.5, .36] }, turtle2: { head: [.5, .37] }, hedgehog: { head: [.5, .4] } };
const wearGeo = new THREE.PlaneGeometry(1, 1);
/* .068: 그림(.05)보다 앞, 건물 뒤 실루엣(.08)보다 뒤. 더 앞에 두면 실루엣이 모자 위에 비쳐요 */
/* 꾸미개는 원래 그림 위에 스티커처럼 덧붙여요 (그림은 고치지 않아요) */
export function dress(sticker, art, wear) {
  const key = `${wear.head}|${wear.hand}`; if (sticker.dressed === key) return; sticker.dressed = key;
  (sticker.wearing || []).forEach((m) => sticker.body.remove(m)); sticker.wearing = [];
  const h = sticker.info.height, w = h * art.ratio;
  ['head', 'hand'].forEach((slot) => {
    const id = wear[slot], it = id && ITEMS[id]; if (!it) return;
    const [ax, ay] = (ANCHOR[sticker.id] || {})[slot] || (slot === 'head' ? [.5, .15] : [.87, .72]), m = new THREE.Mesh(wearGeo, iconMaterial(id)), s = it.size * h / 1.9;
    m.scale.setScalar(s); m.position.set((ax - .5) * w + (it.dx || 0) * h / 1.9, h * (1 - ay) - h * .025 + (slot === 'head' ? (it.dy || 0) * h / 1.9 + s * .12 : s * .18 + (it.hy || 0) * h / 1.9), .068); m.renderOrder = 2; m.frustumCulled = false; m.castShadow = slot === 'hand';
    sticker.body.add(m); sticker.wearing.push(m);
  });
}

export function createSocial({ tricks, contest, getSeat, getLine, angler, onEat, onFeed, onWow, pets, scene, art, cast, pos, vel, project, audio, bits, tip, talk, scene_, coins, note, panels, onLift, getPlayer, getRoom, isPlaying, isBusy, groundY, onCount, onFire, onSky }) {
  const peers = new Map(), layer = $('people'), MAX = 24;
  let clock = 0, sentAt = -9, lastSent = '', helloAt = -9, chatAt = -9, mine = null, deal = null, game = null, call = null;
  const div = (cls, text) => { const e = document.createElement('div'); e.className = cls; if (text) e.textContent = text; layer.append(e); return e; };
  /* 건물마다 방이 따로 있어서, 같은 곳에 있는 친구만 보여요 ('' 은 바깥) */
  const roomId = () => { const r = getRoom(); return r ? r.id : ''; }, near = (p) => p.room === roomId();
  const num = (v, d = 0, m = 95) => (Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : d);

  /* ---------- 내 소식 보내기: 움직일 때는 1초에 네 번, 서 있으면 가끔 ---------- */
  function tell(force) {
    if (!isPlaying() || document.hidden) return;
    const s = { o: me.id, w: save.who, n: myName(), r: roomId(), x: +pos.x.toFixed(2), z: +pos.z.toFixed(2), vx: +vel.x.toFixed(1), vz: +vel.z.toFixed(1), h: save.wear.head, g: save.wear.hand, a: pets.wire(), ti: save.title, p: getSeat(), f: getLine(), k: tricks.wire() }, key = JSON.stringify(s);
    const moved = key !== lastSent, gap = !peers.size ? 5 : moved ? .25 : 4;
    if (!force && clock - sentAt < gap) return;
    sentAt = clock; lastSent = key; live.send('s', s);
  }

  /* ---------- 말풍선 ---------- */
  function bubble(p, text, ms = 4200) {
    if (p.bubble) p.bubble.remove(); clearTimeout(p.bubbleTimer);
    p.bubble = div('say', text); p.bubbleTimer = setTimeout(() => { if (p.bubble) p.bubble.remove(); p.bubble = null; }, ms);
  }
  const self = { bubble: null }, log = createChatLog($('chatLog')), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* 감정표현: 머리 위에 표정 스티커를 띄우고 몸짓을 해요 (emotes.js). 앉아 있을 때는 몸짓 없이 */
  function feel(p, sticker, at, id) {
    const f = FEELINGS[id], e = icon(`feel-${id}`, 74); bubble(p, '', LAST * 1000); p.bubble.classList.add('feel', `feel-${id}`); p.bubble.append(e); p.bubble.setAttribute('aria-label', f.name); audio.melody(f.tune, .13, 'triangle', .15);
    if (f.bits && !still) { const [c, n, speed, up] = f.bits; bits.burst([at.x, 2.4, at.z], n, c, { speed, up, life: 1.4, gravity: 3 }); } if (sticker.pose || still) return;
    (f.hop || []).forEach(([ms, h, spin]) => setTimeout(() => { if (!sticker.pose) sticker.hop(h, spin); }, ms)); sticker.feel = f.move ? { move: f.move, t: 0, sec: LAST } : null;
  }
  function emote(p, sticker, at, id, mark) {
    if (Object.hasOwn(FEELINGS, id)) { const v = FEELINGS[id].say; if (p === self) log.add(save.who, myName(), v, mark, true); else { log.add(p.who, p.name, v, mark); if (!near(p)) return; } feel(p, sticker, at, id); return; }
    const e = EMOTES.find((x) => x[0] === id); if (!e) return; if (p === self) log.add(save.who, myName(), e[1], mark, true); else log.add(p.who, p.name, e[1], mark); if (p !== self && !near(p)) return;
    bubble(p, id === 'dance' ? `♪ ${e[1]} ♪` : e[1], 2600);

    if (id === 'like') bits.burst([at.x, 2.3, at.z], 16, [PAPER.pink, PAPER.red], { speed: 2, life: 1.2 });
    if (id === 'party') { bits.burst([at.x, 2.6, at.z], 44, [PAPER.red, PAPER.yellow, PAPER.blue, PAPER.green, PAPER.pink], { speed: 3.8, life: 1.7 }); audio.pick(); } else audio.pop();
    if (id === 'dance') [0, 620, 1240].forEach((t) => setTimeout(() => sticker.hop(.5, true), t)); else if (id === 'haha') [0, 580].forEach((t) => setTimeout(() => sticker.hop(.45), t)); else sticker.hop(.7);
  }

  /* 친구의 낚싯줄: [찌 x, 찌 z, 물 높이, 모습 0~2] (angler.js) */
  const readLine = (f, x, z) => (Array.isArray(f) && f.length === 4 && f.every(Number.isFinite) && Math.hypot(f[0] - x, f[1] - z) < 9 && f[2] >= -2 && f[2] <= 1 && [0, 1, 2].includes(f[3]) ? f : null);
  /* 친구가 낚았어요. 신기록과 금물고기는 다른 곳에 있어도 소식이 와요 */
  function landed(p, m) {
    const gold = m.i === 'goldenfish', id = gold || typeof m.i === 'string' && Object.hasOwn(ITEMS, m.i) && Object.hasOwn(WATERS, ITEMS[m.i].kind) ? m.i : null; if (!id || clock - (p.reeled || -9) < 2) return; p.reeled = clock;
    const range = gold ? null : ITEMS[id].size, size = range && Number.isFinite(m.s) && m.s >= range[0] - 1 && m.s <= range[1] + 1 ? `${Math.round(m.s * 10) / 10}cm` : '', top = !gold && m.r === 1 && !!size, close = () => near(p) && Math.hypot(p.x - pos.x, p.z - pos.z) < 15;
    const news = () => { if (gold) tip(`${josa(p.name, '이', '가')} 금물고기를 낚았어요!`, 4200); else if (top) tip(`${josa(p.name, '이', '가')} ${fishName(id)} ${size} 신기록을 세웠어요!`, 4200); };
    if (!near(p) || p.sticker.pose) { news(); return; }
    angler.reel(p, { id, text: gold ? '금물고기!' : `신기록 ${size}`, big: gold || top, near: close, done() { if (close()) audio.pick(); if (gold || top) news(); else if (peers.has(p.id)) bubble(p, `${fishName(id)}${size && ` ${size}`}!`, 2400); } });
  }

  /* ---------- 친구 나타나기 · 사라지기 ---------- */
  function arrive(m) {
    if (peers.size >= MAX) return null;
    const who = Object.hasOwn(CAST, m.w) ? m.w : 'seola', s = new Sticker(who, art[who]); cast.push(s);
    const p = { id: m.id, who, sticker: s, x: num(m.x), z: num(m.z), tx: num(m.x), tz: num(m.z), vx: 0, vz: 0, y: 0, room: line(m.r, 24), heard: clock, name: '', tag: div('tag'), bubble: null, said: -9, gave: -9 };
    p.spot = { x: p.x, z: p.z, h: s.info.height + .75, r: 2.1, peer: true, get label() { return `${p.name}에게 인사하기`; }, run: () => meet(p) };
    p.sticker.root.visible = near(p); (getRoom() ? getRoom().scene : scene).add(s.root); peers.set(m.id, p); if (near(p)) bits.burst([p.x, 1.2, p.z], 18, ['#FFFDF6', PAPER.yellow, PAPER.sky], { speed: 2.6, life: 1.1 }); onCount(peers.size); return p;
  }
  function leave(id, quiet) {
    const p = peers.get(id); if (!p) return; peers.delete(id); angler.drop(id); pets.peer.set(id, null); freePose(p.sticker); p.sticker.root.removeFromParent(); p.sticker.root.traverse((o) => { if (o.geometry && o.geometry !== wearGeo) o.geometry.dispose(); }); p.sticker.face.dispose(); p.sticker.kraft.dispose();
    const i = cast.indexOf(p.sticker); if (i >= 0) cast.splice(i, 1); p.tag.remove(); if (p.bubble) p.bubble.remove(); onCount(peers.size);
    if (!quiet) tip(`${josa(p.name, '이', '가')} 섬을 떠났어요`, 2400);
    if (asker === p) reply(null); refused(p); if (game && game.p === p) endGame(`${josa(p.name, '이', '가')} 섬을 떠나서 가위바위보가 끝났어요`);
  }

  /* ---------- 카드로 물어보기: 걷거나 말하는 중에도 답할 수 있게 화면을 막지 않아요. 대화창이 열려 있으면 그 안에 붙어요 ---------- */
  let askTimer = 0, answer = null, asker = null;
  function dockCard() { const c = $('ask'); if ($('chat').hidden) document.body.append(c); else $('chat').prepend(c); document.body.classList.toggle('asking', !c.hidden); }
  function askCard(text, choices, ms, from = null) {
    if (answer) return Promise.resolve(null);
    $('askText').textContent = text; $('askBtns').replaceChildren(...choices.map(([v, t, cls = 'green']) => { const b = document.createElement('button'); b.type = 'button'; b.className = `btn ${cls}`; b.textContent = t; b.addEventListener('click', () => reply(v)); return b; }));
    $('ask').hidden = false; dockCard(); audio.paper(); asker = from;
    return new Promise((r) => { answer = r; askTimer = setTimeout(() => reply(null), ms); });
  }
  function reply(v) { if (!answer) return; clearTimeout(askTimer); $('ask').hidden = true; dockCard(); const r = answer; answer = null; asker = null; r(v); }

  /* ---------- 하이파이브 ---------- */
  function five(p) {
    const me_ = getPlayer(), x = (pos.x + p.x) / 2, z = (pos.z + p.z) / 2; me_.hop(.9); p.sticker.hop(.9);
    setTimeout(() => { audio.knock(); audio.pick(); bits.burst([x, 2.4, z + .3], 30, [PAPER.yellow, PAPER.pink, '#FFFDF6'], { speed: 3.4, life: 1.2 }); }, 230);
  }

  /* ---------- 게임 신청: 대화창에서 "게임하자"라고 하면 근처 친구에게 물어보고, 먼저 수락한 친구와 시작해요 ---------- */
  const PLAY = /(게임|가위\s*바위\s*보)\s*(한\s*판\s*)?(하자(?![고면는])|할래|할까|하실래|ㄱㄱ|고고)/, EARSHOT = 9;
  function invite() {
    if (asker) { reply(true); return; }      /* 이미 신청을 받았다면 "게임하자"가 곧 수락이에요 */
    if (game) { tip('지금 하는 게임부터 끝내요!'); return; } if (call) { tip('친구의 답을 기다리는 중이에요'); return; }
    const list = [...peers.values()].filter((p) => near(p) && Math.hypot(p.x - pos.x, p.z - pos.z) < EARSHOT);
    if (!list.length) { tip('근처에 친구가 없어요. 가까이 가서 다시 말해 보세요'); return; }
    call = { to: new Set(list.map((p) => p.id)), timer: setTimeout(() => hangUp('친구에게서 답이 없어요. 다음에 다시 해요'), 15000) };
    list.forEach((p) => live.send('rps-ask', { to: p.id })); tip(list.length > 1 ? `근처 친구 ${list.length}명에게 게임을 신청했어요!` : `${p1(list)}에게 게임을 신청했어요!`, 5000);
  }
  const p1 = (list) => list[0].name;
  /* 신청을 거두어요. 아직 답하지 않은 친구들의 카드도 닫혀요 */
  function hangUp(text, except) { if (!call) return; const c = call; call = null; clearTimeout(c.timer); c.to.forEach((id) => { if (id !== except) live.send('rps-off', { to: id }); }); if (text) tip(text); }
  function refused(p) { if (!call || !call.to.delete(p.id) || call.to.size) return; hangUp(`${josa(p.name, '은', '는')} 다음에 하재요!`); }
  function begin(p) { hangUp('', p.id); game = { p }; playGame(p); }

  /* ---------- 가위바위보: 둘 다 고른 다음에 한꺼번에 보여요 ---------- */
  const HAND = { s: '가위', r: '바위', p: '보' }, BEATS = { s: 'p', r: 's', p: 'r' };
  function endGame(text) { if (!game) return; clearTimeout(game.timer); game = null; reply(null); if (text) tip(text); }
  async function playGame(p) {
    const g = game; if (!g) return; clearTimeout(g.timer); g.timer = setTimeout(() => { if (game === g) endGame(`${p.name}에게서 답이 없어요. 다음에 다시 해요`); }, 30000);
    const picked = await askCard(`${josa(p.name, '과', '와')} 가위바위보! 안 내면 진다~`, [['s', '가위'], ['r', '바위'], ['p', '보'], [null, '그만', 'plain']], 30000);
    if (game !== g) return;
    if (!picked) { live.send('rps-no', { to: p.id }); endGame(); return; }
    g.mine = picked; live.send('rps-pick', { to: p.id, v: picked }); if (!g.theirs) tip(`${josa(p.name, '이', '가')} 고르는 중...`, 6000); settle();
  }
  function settle() {
    const g = game; if (!g || !g.mine || !g.theirs) return; const { p, mine: a, theirs: b } = g; endGame();
    bubble(self, HAND[a], 3600); bubble(p, HAND[b], 3600);
    if (a === b) { audio.nibble(); getPlayer().hop(.4); p.sticker.hop(.4); tip('비겼어요! 또 하려면 "게임하자"라고 말해요'); }
    else if (BEATS[a] === b) { audio.fanfare(); getPlayer().hop(1, true); bits.burst([pos.x, 2.6, pos.z], 40, [PAPER.red, PAPER.yellow, PAPER.blue, PAPER.pink], { speed: 3.6, life: 1.6 }); coins(20); tip('이겼어요! 솔방울 20개를 받았어요'); }
    else { audio.bite(); p.sticker.hop(1, true); tip(`${josa(p.name, '이', '가')} 이겼어요. 다음엔 꼭!`); }
  }

  /* ---------- 선물: 상대가 받았다고 답할 때만 진짜로 건너가요 ---------- */
  function give(p, id) {
    if (deal) { tip('아직 다른 선물을 건네는 중이에요'); return; }
    if (!peers.has(p.id) || !spend(id)) return;
    const key = Math.random().toString(36).slice(2, 10), back = (text) => { if (!deal || deal.key !== key) return; clearTimeout(deal.timer); deal = null; if (!addItem(id)) tip('선물이 돌아왔는데 가방이 꽉 찼어요'); else tip(text); };
    deal = { key, id, p, back, timer: setTimeout(() => back('선물이 전해지지 않아서 되돌려 받았어요'), 7000) };
    audio.paper(); live.send('gift', { to: p.id, k: key, i: id });
  }

  /* ---------- 친구에게 말 걸기 ---------- */
  async function meet(p) {
    let pick = null; p.sticker.hop(.5);
    await scene_({ x: (pos.x + p.x) / 2, z: (pos.z + p.z) / 2 }, async () => { pick = await talk.say(p.name, [`${josa(p.name, '과', '와')} 무엇을 할까요?`], [['hi', '인사하기'], ['five', '하이파이브'], ['gift', '선물하기'], ...(tricks.can(p) ? [['trick', '장난치기']] : []), ['bye', '다음에']]); });
    if (!pick || pick === 'bye') return; if (!peers.has(p.id)) { tip(`${josa(p.name, '이', '가')} 방금 섬을 떠났어요`); return; }
    if (pick === 'trick') { tricks.meet(p); return; } if (pick === 'hi') say(null, 'hi'); if (pick === 'five') { five(p); live.send('five', { to: p.id }); }
    if (pick === 'gift') panels.show('gift', { name: p.name, send: (id) => give(p, id) });

  }

  /* ---------- 받은 소식 ---------- */
  function hear(m) {
    if (m.t === 's' && m.o === me.id) check();      /* 내 캐릭터가 다른 화면에서도 움직여요 */
    if (m.t === 'joined') { sentAt = -9; tell(true); loadWorld(); if (!$('chat').hidden) log.load(true); onCount(peers.size); return; }
    if (m.t === 'lost') { [...peers.keys()].forEach((id) => leave(id, true)); onCount(0); return; }
    if (m.t === 'world') { clearTimeout(hear.timer); hear.timer = setTimeout(loadWorld, 250); return; }
    if (m.t === 'mail') { if (m.w === save.who) { clearTimeout(hear.post); hear.post = setTimeout(() => { checkMail(); checkBank(); }, 300); } return; }
    if (m.t === 'show') { if (m.w !== save.who) { clearTimeout(hear.show); hear.show = setTimeout(loadShare, 300); } return; }
    if (m.t === 'bye') { leave(m.id); return; }
    let p = peers.get(m.id);
    if (m.t === 's') {
      const isNew = !p; if (!p) { p = arrive(m); if (!p) return; }
      const x = num(m.x), z = num(m.z), r = line(m.r, 24); if (r !== p.room || Math.hypot(x - p.tx, z - p.tz) > 9) { p.x = x; p.z = z; p.room = r; }
      const seat = readSeat(m.p), now_ = p.sticker.pose; if (!seat) endPose(p.sticker); else if (!now_ || seatWire(now_).join() !== seatWire(seat).join()) { endPose(p.sticker); startPose(p.sticker, seat, isNew ? { x: seat.x, y: 0, z: seat.z } : null); }
      Object.assign(p, { tx: x, tz: z, vx: num(m.vx, 0, 12), vz: num(m.vz, 0, 12), at: clock, heard: clock, owner: line(m.o, 16), line: readLine(m.f, x, z) });
      const name = line(m.n, TEXT.name) || CAST[p.who].name, title = titleOf(m.ti); if (name !== p.name || title !== p.titled) { p.name = name; p.titled = title; p.title = title ? m.ti : ''; p.tag.replaceChildren(...(title ? [Object.assign(document.createElement('i'), { textContent: title })] : []), name); }
      const own = (id, slot) => (typeof id === 'string' && Object.hasOwn(ITEMS, id) && ITEMS[id].slot === slot ? id : null); dress(p.sticker, art[p.who], { head: own(m.h, 'head'), hand: own(m.g, 'hand') }); pets.peer.set(p.id, petOf(m.a)); tricks.wore(p, m.k);
      if (isNew) { if (clock > 3) tip(`${josa(p.name, '이', '가')} 섬에 왔어요!`, 3000); audio.pick(); if (clock - helloAt > .4) { helloAt = clock; tell(true); } }
      return;
    }
    if (!p) return; p.heard = clock; if (tricks.hear(p, m) || contest.hear(p, m)) return;
    if (m.t === 'say') { if (clock - p.said < .6) return; p.said = clock; if (typeof m.e === 'string') { emote(p, p.sticker, p, m.e, m.k); return; } const text = line(m.v, TEXT.chat); if (text) { log.add(p.who, p.name, text, m.k); if (!near(p)) return;      /* 다른 곳에 있는 친구의 말은 기록에만 남아요 */
      bubble(p, text, 3200 + text.length * 110); p.sticker.talking = Math.min(2, text.length * .09); for (let i = 0; i < Math.min(5, text.length); i++) setTimeout(() => audio.blip(CAST[p.who].pitch), i * 90); } return; }
    if (m.t === 'steal') { const id = typeof m.i === 'string' && Object.hasOwn(ITEMS, m.i) && ITEMS[m.i].kind === 'crop' ? m.i : null; if (id && line(m.o, 16) === me.id && clock - (p.stole || -99) > 1) { p.stole = clock; audio.nibble(); tip(`앗! ${josa(p.name, '이', '가')} 우리 밭에서 ${josa(ITEMS[id].name, '을', '를')} 서리해 갔어요!`, 4200); } return; }
    /* 같은 관에서 친구가 물고기에게 먹이를 줬어요 */
    if (m.t === 'feed') { const ok = (v, a, b) => Number.isFinite(v) && v >= a && v <= b; if (near(p) && ok(m.x, -25, 25) && ok(m.y, 0, 12) && ok(m.z, -40, 16) && ok(m.lo, 0, 12) && ok(m.hi, 0, 12) && clock - (p.fed || -9) > 1) { p.fed = clock; onFeed({ x: m.x, y: m.y, z: m.z, lo: m.lo, hi: m.hi, kind: typeof m.kind === 'string' ? m.kind : undefined, round: m.round ? 1 : 0 }); } return; }
    /* 친구가 리미티드로 공연을 열었어요 (lotshow.js) */
    if (m.t === 'wow') { const id = typeof m.i === 'string' && Object.hasOwn(ITEMS, m.i) && ITEMS[m.i].limited ? m.i : null, ok = (v, a, b) => Number.isFinite(v) && v >= a && v <= b; if (id && near(p) && clock - (p.wowed || -9) > 3 && (ITEMS[id].kind === 'wear' || ok(m.x, -95, 95) && ok(m.y, 0, 12) && ok(m.z, -95, 95))) { p.wowed = clock; onWow(p, id, m); } return; }
    if (m.t === 'eat') { const id = typeof m.i === 'string' && (Object.hasOwn(TREATS, m.i) || Object.hasOwn(ITEMS, m.i) && ITEMS[m.i].kind === 'food') ? m.i : null; if (id && near(p) && !p.sticker.meal) onEat(p, id); return; }
    if (m.t === 'fire') { if (clock - (p.fired || -99) > 8) { p.fired = clock; onFire(p.name); } return; }
    if (m.t === 'reel') { landed(p, m); return; }
    if (m.t === 'sky') { onSky(p.name, m.u); return; }
    if (m.to !== me.tab) return;
    if (m.t === 'five') { five(p); tip(`${josa(p.name, '이', '가')} 하이파이브!`, 2200); }
    if (m.t === 'gift') {
      const id = typeof m.i === 'string' && Object.hasOwn(ITEMS, m.i) ? m.i : null, k = line(m.k, 12);
      if (!id || clock - p.gave < 1 || !roomFor(id) || !addItem(id)) { live.send('gift-no', { to: p.id, k }); if (id && !roomFor(id)) tip(`${josa(p.name, '이', '가')} 선물을 주려는데 가방이 꽉 찼어요!`); return; }
      p.gave = clock; const seen = save.seen[id] = save.seen[id] || { n: 0, max: 0 }; seen.n++; touch(); live.send('gift-ok', { to: p.id, k }); audio.fanfare(); getPlayer().hop(.8, true); note(id, `${josa(p.name, '이', '가')} ${josa(ITEMS[id].name, '을', '를')} 줬어요!`);
      bits.burst([pos.x, 2.4, pos.z], 30, [PAPER.pink, PAPER.yellow, '#FFFDF6'], { speed: 3, life: 1.4 });
    }
    if (m.t === 'gift-ok' && deal && deal.key === m.k && deal.p === p) { clearTimeout(deal.timer); const id = deal.id; deal = null; audio.pick(); p.sticker.hop(.8, true); tip(`${p.name}에게 ${josa(ITEMS[id].name, '을', '를')} 선물했어요!`); }
    if (m.t === 'gift-no' && deal && deal.key === m.k && deal.p === p) deal.back(`${josa(p.name, '이', '가')} 지금은 받을 수 없대요. 가방이 꽉 찼나 봐요`);
    if (m.t === 'rps-ask') {
      if (call && call.to.has(p.id)) { live.send('rps-ok', { to: p.id }); begin(p); return; }      /* 둘이 동시에 말했으면 바로 시작 */
      if (game || call || isBusy() || answer) { live.send('rps-no', { to: p.id }); return; }
      askCard(`${josa(p.name, '이', '가')} 게임하재요! 가위바위보 할까요?`, [[true, '좋아!'], [false, '다음에', 'plain']], 12000, p).then((ok) => { if (ok === 'off') return; if (!ok || game || isBusy() || !peers.has(p.id)) { live.send('rps-no', { to: p.id }); return; } live.send('rps-ok', { to: p.id }); begin(p); });
    }
    if (m.t === 'rps-ok' && !(game && game.p === p)) { if (!call || !call.to.has(p.id) || isBusy()) { refused(p); live.send('rps-off', { to: p.id }); } else begin(p); }
    if (m.t === 'rps-off') { if (asker === p) { reply('off'); tip('게임 신청이 끝났어요'); } else if (game && game.p === p) endGame('이번 게임은 시작하지 못했어요. 다음에 해요!'); }
    if (m.t === 'rps-no') refused(p);
    if (m.t === 'rps-no' && game && game.p === p) endGame(`${josa(p.name, '이', '가')} 게임을 그만뒀어요. 다음에 해요!`);
    if (m.t === 'rps-pick' && game && game.p === p && Object.hasOwn(HAND, m.v) && !game.theirs) { game.theirs = m.v; settle(); }
  }
  live.listen(hear);

  /* ---------- 말하기 ---------- */
  function say(text, id) {
    if (clock - chatAt < .7) return false; chatAt = clock;
    const k = newMark(); if (id) { emote(self, getPlayer(), pos, id, k); live.send('say', { e: id, k }); return true; }
    const v = line(text, TEXT.chat); if (!v) return false;
    bubble(self, v, 3200 + v.length * 110); log.add(save.who, myName(), v, k, true); getPlayer().talking = Math.min(2, v.length * .09); live.send('say', { v, k }); if (PLAY.test(v)) invite(); return true;
  }
  const bar = $('chat'), input = $('chatInput');
  const gameBtn = document.createElement('button'); gameBtn.type = 'button'; gameBtn.className = 'emote play'; gameBtn.textContent = '게임하자!'; gameBtn.addEventListener('click', () => { if (!isBusy()) say('게임하자!'); });
  $('emotes').append(gameBtn, ...EMOTES.map(([id, t]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'emote'; b.textContent = t; b.addEventListener('click', () => { if (!isBusy()) say(null, id); }); return b; }));
  /* 표정 단추: 누르면 말 단추 자리에 감정표현 열두 가지가 펼쳐져요 */
  const faceBtn = document.createElement('button'), faces = document.createElement('div'); Object.assign(faceBtn, { type: 'button', className: 'face-btn', ariaLabel: '감정표현', ariaExpanded: 'false' }); Object.assign(faces, { className: 'faces', hidden: true, ariaLabel: '감정표현' }); faces.setAttribute('role', 'group'); input.before(faceBtn); $('emotes').after(faces); faceBtn.append(icon('feel-joy', 34));
  function showFaces(on) { if (on && !faces.children.length) faces.append(...Object.entries(FEELINGS).map(([id, f]) => { const b = document.createElement('button'); b.type = 'button'; b.append(icon(`feel-${id}`, 44), f.name); b.addEventListener('click', () => { if (!isBusy()) say(null, id); }); return b; })); faces.hidden = !on; $('emotes').hidden = on; faceBtn.setAttribute('aria-expanded', String(on)); faceBtn.classList.toggle('on', on); bar.classList.toggle('facing', on); lift(); }
  faceBtn.addEventListener('click', () => { const on = faces.hidden; audio.pop(); if (on) input.blur(); showFaces(on); });
  input.addEventListener('focus', () => { if (!faces.hidden && matchMedia('(pointer: coarse)').matches) showFaces(false); });
  input.maxLength = TEXT.chat;
  /* 글자판이 올라오면 대화창도 올라가고, 친구들과 말풍선이 그 위에 보이게 화면도 함께 올려요 */
  const lift = () => { const v = window.visualViewport, kb = v && v.scale < 1.05 ? Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) : 0; bar.style.setProperty('--kb', `${kb}px`); bar.classList.toggle('typing', kb > 60); log.follow(); if (!bar.hidden) document.body.style.setProperty('--chat-h', `${bar.offsetHeight}px`); onLift(!bar.hidden && (kb > 60 || bar.classList.contains('facing')) ? (kb + bar.offsetHeight) / 2 : 0); };
  if (window.visualViewport) { visualViewport.addEventListener('resize', lift); visualViewport.addEventListener('scroll', lift); }
  if (window.ResizeObserver) new ResizeObserver(lift).observe(bar);
  function toggle(on = bar.hidden) { bar.hidden = !on; if (on) { showFaces(false); log.latest(); log.load(); } $('chatBtn').setAttribute('aria-expanded', String(on)); document.body.classList.toggle('chatting', on); dockCard(); lift(); if (on && matchMedia('(pointer: fine)').matches) input.focus(); if (!on) $('view').focus({ preventScroll: true }); }
  $('chatBtn').addEventListener('click', () => toggle());
  $('chatClose').addEventListener('click', () => toggle(false));
  bar.addEventListener('submit', (e) => { e.preventDefault(); if (say(input.value)) input.value = ''; });
  bar.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });

  const bye = () => live.send('bye', {});
  addEventListener('pagehide', bye);
  document.addEventListener('visibilitychange', () => { if (document.hidden) bye(); else { lastSent = ''; sentAt = -9; if (!$('chat').hidden) log.load(true); } });

  /* ---------- 매 프레임 ---------- */
  /* 말풍선은 이름표 위에 두고, 서로 겹치면 위로 비켜요 */
  const taken = [];
  function float(e, x, y, z, up) {
    const q = project(x, y, z), w = e.w || (e.w = e.offsetWidth), h = e.h || (e.h = e.offsetHeight), half = w / 2 + 6; if (!q.ahead || q.x < -60 || q.x > innerWidth + 60) { e.style.visibility = 'hidden'; return; } e.style.visibility = '';
    const cx = Math.max(half, Math.min(innerWidth - half, q.x)); let bottom = q.y - up;
    for (let i = 0; i < 4; i++) { const hit = taken.find((t) => Math.abs(t.x - cx) < t.half + w / 2 + 4 && bottom > t.top - 5 && bottom - h < t.bottom + 5); if (!hit) break; bottom = hit.top - 6; }
    taken.push({ x: cx, half: w / 2, top: bottom - h, bottom }); e.style.transform = `translate(${cx.toFixed(1)}px, ${bottom.toFixed(1)}px) translate(-50%, -100%)`;
  }
  function place(e, x, y, z) { const q = project(x, y, z), show = q.ahead && q.x > -80 && q.x < innerWidth + 80 && q.y > -40 && q.y < innerHeight + 60; e.style.visibility = show ? '' : 'hidden'; if (show) e.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) translate(-50%, -100%)`; }
  function update(dt, time) {
    clock += dt; if (mine !== getPlayer()) mine = getPlayer(); if (mine) dress(mine, art[save.who], save.wear);
    tell(false); taken.length = 0;
    if (self.bubble && mine) { const at = mine.root.position; float(self.bubble, at.x, (mine.pose ? at.y : 0) + mine.info.height + (save.wear.head ? .85 : .4), at.z, 0); }
    peers.forEach((p) => {
      if (clock - p.heard > 14) { leave(p.id); return; }
      const r = getRoom(), home = r ? r.scene : scene; pets.peer.step(p.id, dt, time, p, near(p)); if (!near(p)) { angler.step(p, dt, time, false); p.sticker.root.visible = false; p.tag.style.visibility = 'hidden'; if (p.bubble) { p.bubble.remove(); p.bubble = null; } p.x = p.tx; p.z = p.tz; return; }
      if (p.sticker.root.parent !== home) home.add(p.sticker.root); p.sticker.root.visible = true;
      const lead = Math.min(.3, clock - p.at), gx = p.tx + p.vx * lead, gz = p.tz + p.vz * lead, k = 1 - Math.exp(-dt * 9), bx = p.x, bz = p.z;
      p.x += (gx - p.x) * k; p.z += (gz - p.z) * k; const dx = (p.x - bx) / Math.max(dt, .001), sp = Math.hypot(dx, (p.z - bz) / Math.max(dt, .001));
      const s = p.sticker, sat = s.pose; p.y += (groundY(p.x, p.z) - p.y) * Math.min(1, dt * 14); s.update(dt, sp > .5 && !sat ? sp : 0, dx / 5, time); if (sat) { sat.y = groundY(sat.x, sat.z); pose(s, dt, time); sat.landed = 0; } else { s.root.position.set(p.x, p.y, p.z); slip(s, dt); } eating(s, dt); angler.step(p, dt, time, true); const at = s.root.position; p.spot.x = at.x; p.spot.z = at.z;
      const top = (sat ? at.y : 0) + s.info.height * (sat ? SEATS[sat.id].kind === 'lie' ? .55 : .9 : 1) + (s.wearing && s.wearing.length ? .75 : .35); place(p.tag, at.x, top, at.z); if (p.bubble) float(p.bubble, at.x, top, at.z, 30);
    });

  }
  return { update, peers, toggle, say, ask: askCard, get spots() { return [...peers.values()].filter(near).map((p) => p.spot); }, get list() { return [...peers.values()].map((p) => ({ name: p.name, who: p.who, x: p.x, z: p.z, room: p.room, title: p.title, pose: p.sticker.pose ? p.sticker.pose.id : '', at: p.sticker.root.position, go: Math.hypot(p.vx || 0, p.vz || 0) > .4, wear: p.sticker.dressed || '' })); }, moved() { sentAt = -9; hangUp(); if (game) { live.send('rps-no', { to: game.p.id }); endGame(); } reply(null); }, refresh() { lastSent = ''; tell(true); } };
}
