/* 종이섬 진행: 조작, 채집, 낚시, 주민, 비행기 */
import '../../js/uiscale.js';
import * as THREE from 'three';
import { PAPER, CAST, VILLAGERS } from '../../js/config.js';
import { villagerArt } from '../../js/villagers.js';
import { Kit, bendDrop, SEE } from '../../js/paper.js';
import { loadCast, Sticker, Bits, Footprints } from '../../js/actors.js';
import { seaplane } from '../../js/props.js';
import { createAudio, CAROL } from '../../js/audio.js';
import { createTalk, touchDevice } from '../../js/ui.js';
import { createWalk } from './walk.js';
import { XMAS, DAY, XMAS_TALK, XMAS_TUNE, TREE_GIFT, NEWYEAR, NEWYEAR_GIFT } from './season.js';
import { decorateNewYear, createNewYear } from './newyear.js';
import { decorate } from './xmas.js';
import { skyNow, seenSky, snowCover, meteors, clockNow, fits, liking, SKY, WHEN, WEATHER_TALK, roll } from './weather.js';
import { createSky, moodsOf, twilight } from './skyfx.js';
import { LEAF } from './decor.js';
import { MOVE } from './lux.js';
import { SEATS, EATS, USES, TREATS } from './plays.js';
import { pose, startPose, endPose, slip, pickSeat, seatWire, serve, eating } from './pose.js';
import { WATER, takeOff, followPlane, openCurtain, liftCurtain, landingRoute, flyAlong, spray } from '../../js/travel.js';
import { CROPS, spanText, HOME, newPlan, homeItems, ISLAND, EVENT_ISLAND, ITEMS, BIRDS, SONGS, PLAYERS, SETS, CATCH, WATERS, WILD, RARITY, WINGS, DINOS, BAG, FLOWERS, DIG_FOSSIL, MINERALS, FINDS, bonesOf, REGROW, BRIDGE_COST, BRIDGES, GOALS, RESIDENTS, KEEPERS, MOVE_IN, MOVE_IN_LATE, MEAL, TEA, SPA, TOWN, HALLS, HELLO, today } from './data.js';
import { save, slots, touch, flush, addItem, roomFor, roomForAll, countOf, spend } from './save.js';
import { openCharacter, whenMoved, peek, firstVisit, push, cloud } from './sync.js';
import { packPlan, readPlan, world, watchWorld, loadWorld, whoAmI, connect, myHouse, siteOf, isOpen, bridgeBuilt, giveBridge, giveSite, fundBridge, spanDone, spansReady, edit, setHome, me, live, cropOf, growth, sprinkle } from './net.js';
import { minutes } from './museum.js';
import { HISTORY, eraOfRelic } from './history.js';
import { createTown, stars } from './town.js';
import { createRoom } from './rooms.js';
import { createShows, showy } from './lotshow.js';
import { createLimited, onShelf, special, caseKey, leftText } from './limited.js';
import { TRIP, TRIPS, createTrip, tripToday, tripOpen, dayNo } from './trip.js';
import { createSea, createPalace, turtleRest, seaDay, SEAT, SHORE } from './sea.js';
import { createSeaStory, SEA_TUNE, SEA_FINDS } from './seastory.js';
import { turtle as makeTurtle, makeGulper } from './seakit.js';
import { dive } from './dive.js';
import { createBelly } from './belly.js';
import { gulp, spout } from './gulp.js';
import { createBuild } from './build.js';
import { createHold, nameOf as nameOfThing } from './hold.js';
import { createPlaces, failText } from './places.js';
import { createSure } from './sure.js';
import { createMill } from './mill.js';
import { createContest, buildBooth } from './contest.js';
import { createTrophies } from './trophies.js';
import { createTurnip } from './turnip.js';
import { createArt } from './art.js';
import { createSkyfire } from './skyfire.js';
import { createGold, GOLD } from './gold.js';
import { createGlass } from './glasshouse.js';
import { createVasePage } from './vasepage.js';
import { createLucky, LUCKY, giftOf, times } from './lucky.js';
import { createTricks } from './tricks.js';
import { createRaccoon } from './raccoon.js';
import { createParcel } from './parcel.js';
import { createNotebook } from './notebook.js';
import { createTodo, tally } from './todo.js';
import { PLACES } from './where.js';
import { MARKET } from './market.js';
import { createHonors } from './honorpage.js';
import { createPets } from './pet.js';
import { createBirds } from './birds.js';
import { createRecords, createJukebox, songOf, LINES } from './records.js';
import { createWorkshop } from './workshop.js';
import { createRanch } from './ranch.js';
import { createStargaze, signsUp, seasonUp } from './stargaze.js';
import { createWatch } from './watch.js';
import { createTankPanel } from './hometank.js';
import { readTank } from './tanks.js';
import { TRIM, createTrims } from './tankdeco.js';
import { createSocial, dress } from './social.js';
import { createAngler, createTackle, PHASES } from './angler.js';
import { iconURL, iconMaterial, iconMats, icon, useCamera } from './icons.js';
import { createCamera } from './thumbs.js';
import { mail, watchMail, checkMail, unread, inbox } from './mail.js';
import { createPanels, won, josa, ago } from './panels.js';
import { share, loadShare, watchShare, flushShare } from './share.js';
import { createGuestRoom } from './guestroom.js';
import { createHunt } from './hunt.js';
import { createWinter, inWest, WEST, foxArt, snowFace } from './winter.js';
import { moleArt } from './turnipart.js';
import { weaselArt } from './artstall.js';
import { createAloft } from './aloft.js';
import { createSled } from './sled.js';
import { createIceFish } from './icefish.js';
import { createNews, sightOf } from './news.js';
import { createTearoom } from './tearoom.js';
import { createCorners } from './corners.js';
import { createAtm } from './atm.js';
import { checkBank } from './bank.js';
import { createBlossom } from './blossom.js';
import { buildIsland, walkable, firm, groundY, onSand, PLACE, DOORS, POND, SAND, riverX, riverHalf, inside, terrain, state as ground } from './land.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const smooth = (t) => { const q = clamp(t, 0, 1); return q * q * (3 - 2 * q); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const any = (list) => list[Math.floor(Math.random() * list.length)];
const weigh = (list) => { let r = Math.random() * list.reduce((t, x) => t + x[1], 0); for (const x of list) { r -= x[1]; if (r <= 0) return x[0]; } return list[0][0]; };
if (touchDevice) document.body.classList.add('touch');
Object.assign(VILLAGERS, KEEPERS);      /* 말풍선과 스티커가 이름과 목소리를 여기서 찾아요 */

/* 잔잔한 섬 노래 (직접 지은 가락) */
const TUNE = `E4+C3:1 G4:.5 A4:.5 C5+E3:1 A4:.5 G4:.5 A4+F3:1 G4:.5 E4:.5 D4+G3:2
  E4+C3:1 G4:.5 A4:.5 C5+E3:1 D5:.5 C5:.5 A4+F3:1 C5:.5 A4:.5 G4+G3:2
  A4+F3:1 A4:.5 C5:.5 B4+G3:1 G4:1 G4+E3:1 E4:.5 G4:.5 A4+A3:2
  F4+D3:1 A4:.5 F4:.5 E4+G3:1 D4:.5 E4:.5 C4+C3:2 R:2
  G4+E3:.5 E4:.5 G4:1 A4+F3:.5 F4:.5 A4:1 C5+A3:.5 B4:.5 A4:.5 G4:.5 E4+C3:2
  F4+D3:.5 A4:.5 D5:1 C5+G3:.5 B4:.5 G4:1 A4+F3:.5 G4:.5 D4+G3:1 C4+C3+E4:2 R:3`;

async function start() {
  /* 막은 닫힌 채로 시작해요 */
  const raise = openCurtain('종이섬으로 가는 중...');
  const fonts = [['400 60px "Single Day"', '곰실 상점 마을사무소 박물관 수족관 솔방울 찻집 별빛 천문대 온천 비버 공방 둥실 매점 종이섬 별점 설아호 광장 과수원 치즈네 숲 연못 내 집 터 다리 공사 중 꽃들판 바닷가 비행기 풍차 방앗간 대회 새해 복 많이 받으세요'], ['700 60px Gaegu', '← 과수원 사무소 · 다리 → 치즈네 숲 내 집 터 다리 공사 중'], ['400 60px Jua', '31']];
  await Promise.race([Promise.all(fonts.map(([f, t]) => document.fonts.load(f, t).catch(() => null))), wait(4000)]);
  Object.values(CAST).forEach((c) => { if (!c.src.startsWith('../')) c.src = `../${c.src}`; });
  const art = await loadCast(), asked = params.get('who'); let known = CAST[asked] ? asked : save.who, how = '', newcomer = firstVisit();
  /* 그 캐릭터의 기록을 서버에서 이어받은 다음에 섬을 만들어요 */
  await Promise.race([loadWorld(), wait(4000)]);
  if (known) how = await openCharacter(known, true);
  /* 섬이 새로 시작됐으면 처음 온 것처럼 환영 카드와 캐릭터 고르기부터 (생일 마을에서 온 사람은 이미 캐릭터를 골랐어요) */
  if (how === 'reset') { newcomer = true; known = CAST[asked] ? asked : null; if (known) how = await openCharacter(known); }
  await whoAmI(); connect();

  /* ---------- 화면 ---------- */
  const canvasEl = $('view');
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(devicePixelRatio || 1, touchDevice ? 1.75 : 2);
  renderer.setPixelRatio(pixelRatio);
  useCamera(createCamera(renderer));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#DDEBF5', 30, 78);
  const camera = new THREE.PerspectiveCamera(40, 1, .6, 460);
  const hemi = new THREE.HemisphereLight('#fff', '#ccc', 2), sun = new THREE.DirectionalLight('#fff', 1.8);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(touchDevice ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 24, bottom: -16, near: 1, far: 74 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 3;
  scene.add(hemi, sun, sun.target);

  const land = buildIsland(scene), xmas = XMAS ? decorate(scene, land, { lamps: land.lamps, few: touchDevice }) : null;
  document.body.classList.toggle('xmas', XMAS); if (NEWYEAR) decorateNewYear(scene, land); buildBooth(scene, land);
  /* 날씨: 모두에게 같은 하늘. 크리스마스에는 xmas.js가 눈을 내려요 */
  const air = { ...seenSky(), pile: snowCover(), at: 0 }, skyfx = XMAS ? null : createSky({ scene, land, few: touchDevice, still: reduceMotion });
  const HAT = XMAS ? TREE_GIFT.hat : NEWYEAR ? NEWYEAR_GIFT.hat : null;      /* 그날 주민들이 쓰는 것 */
  land.bridge.set(bridgeBuilt());
  const plane = seaplane(), DOCK = [PLACE.plane.x, WATER, PLACE.plane.z]; scene.add(plane.root);
  const bits = new Bits(scene, 400), prints = new Footprints(scene);
  const CONFETTI = [PAPER.red, PAPER.yellow, PAPER.blue, PAPER.green, PAPER.pink, PAPER.orange, '#FFFDF6'];

  /* ---------- 낮 / 저녁 ---------- */
  const MOODS = {
    dusk: { top: '#5F6CB4', mid: '#A592CB', low: '#F7C3A2', fog: '#D3B5C2', sky: '#D6D3FA', ground: '#B9A893', hemi: 2.0, sunColor: '#FFD2A6', sun: 1.5, glow: 1, paper: '#F2E8F0' },
    day: { top: '#6FB9EA', mid: '#B4DEF7', low: '#FFF6E0', fog: '#D8ECF6', sky: '#FFFFFF', ground: '#DDE3C2', hemi: 2.3, sunColor: '#FFF3DC', sun: 1.8, glow: .15, paper: '#FFFFFF' }
  };
  if (XMAS) { Object.assign(MOODS.day, { ground: '#C6D6F2', sky: '#F4F8FF', sunColor: '#FFF9EE', hemi: 2.1, sun: 1.75, low: '#FBF3EA', fog: '#DCE9F6' }); Object.assign(MOODS.dusk, { ground: '#A9A6CC', fog: '#C3B4D3' }); }
  /* 해가 지면 저절로 저녁이 돼요. 하늘 버튼으로 직접 바꾼 다음에는 그대로 둬요 */
  let ownSky = params.has('day') || params.has('dusk'), moodName = ownSky ? (params.has('day') ? 'day' : 'dusk') : air.night ? 'dusk' : 'day';
  let away = null;      /* 탐험 섬에 가 있으면 그 섬 (trip.js) */
  const TONES = moodsOf(MOODS), toneOf = (m) => TONES[XMAS || air.sky === 'sunny' ? m : `${m}-${air.sky}`], tone = () => away ? away.mood(moodName) : !ownSky && air.light > 0 && air.light < 1 ? twilight(toneOf('day'), toneOf('dusk'), XMAS ? 'sunny' : air.sky, air.light) : toneOf(moodName);
  const mood = {}; Object.entries(tone()).forEach(([k, v]) => { mood[k] = typeof v === 'string' ? new THREE.Color(v) : v; });
  const tmpColor = new THREE.Color(), cast = [];
  function applyMood(q) {
    Object.entries(tone()).forEach(([k, v]) => { if (typeof v === 'string') mood[k].lerp(tmpColor.set(v), q); else mood[k] += (v - mood[k]) * q; });
    const u = land.heaven.uniforms; u.top.value.copy(mood.top); u.mid.value.copy(mood.mid); u.low.value.copy(mood.low);
    scene.fog.color.copy(mood.fog); hemi.color.copy(mood.sky); hemi.groundColor.copy(mood.ground); hemi.intensity = mood.hemi; sun.color.copy(mood.sunColor); sun.intensity = mood.sun;
    land.glows.forEach(([m, base]) => { m.opacity = base * mood.glow; });
    land.heaven.halo.material.opacity = .15 + .4 * mood.glow; land.heaven.stars.visible = mood.glow > .5;
    Object.entries(land.heaven.mats).forEach(([n, m]) => { if (n !== 'glow') m.color.copy(mood.paper); });
    cast.forEach((s) => { s.face.color.copy(mood.paper); s.kraft.color.copy(mood.paper); });
    Object.values(iconMats).forEach((m) => m.color.copy(mood.paper));
  }
  function setMood(name) { moodName = name; document.body.classList.toggle('day', name === 'day'); $('skyBtn').setAttribute('aria-label', name === 'day' ? '저녁으로 바꾸기' : '낮으로 바꾸기'); }
  setMood(moodName);

  /* ---------- 상태 ---------- */
  const npcs = {}, pos = { ...PLACE.dock }, vel = { x: 0, z: 0 };
  let player = null, clock = 0, mode = 'pick', busy = false, focusOn = null, leaving = false;
  /* 건물 안에 있으면 room, 밖에서 서 있던 자리는 out */
  let room = null; const out = { x: 0, z: 0 }, here = () => (room ? out : pos), canWalk = (x, z) => (away ? away.canWalk(x, z) : room ? Math.abs(x) < room.w / 2 - .4 && Math.abs(z) < room.d / 2 - .22 : walkable(x, z)), floorY = (x, z) => (away ? away.floorY(x, z) : room ? room.floorY ? room.floorY(x, z) : 0 : groundY(x, z));
  const now = () => Date.now() / 1000;

  /* ---------- 소리 · 말풍선 · 창 ---------- */
  const audio = createAudio((on) => { const b = $('musicBtn'); b.classList.toggle('off', !on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기'); }, XMAS ? `${CAROL} ${XMAS_TUNE}` : TUNE);
  const talk = createTalk({ onBlip: (p) => audio.blip(p) });
  let tipTimer = 0;
  /* 창이 열려 있으면 창 위에 보여요 */
  function tip(text, ms = 3600) { const t = $('tip'); if (!$('modal').hidden) $('modal').append(t); t.textContent = text; t.classList.remove('hidden'); clearTimeout(tipTimer); tipTimer = setTimeout(() => t.classList.add('hidden'), ms); }
  async function scene_(at, fn) {
    if (busy) return;
    busy = true; focusOn = at; release();
    try { await fn(); } catch (e) { console.error(e); } finally { busy = false; focusOn = null; }
  }

  /* ---------- 솔방울(코인) · 할 일 ---------- */
  let shownCoins = save.coins;
  function coins(n) {
    save.coins = Math.max(0, save.coins + n); touch();
    const c = $('coinCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  }
  function drawCoins(dt) { if (shownCoins === save.coins) return; const d = save.coins - shownCoins; shownCoins = Math.abs(d) < 2 ? save.coins : shownCoins + d * Math.min(1, dt * 9); $('coinText').textContent = won(Math.round(shownCoins)); }
  $('coinText').textContent = won(save.coins); $('coinCount').prepend(icon('coin', 28));
  function drawGoal() {
    $('homeBtn').hidden = !player || !!away || inSea() || world.mode === 'offline' || !!myHouse(); if (away || inSea()) $('goal').firstElementChild.textContent = '할 일'; if (inSea()) { $('goal').lastElementChild.textContent = room.goal ? room.goal() : story.goal(away ? away.left() : 0); return; }
    if (away) { const n = away.left(); $('goal').lastElementChild.textContent = away.found() ? n ? `둘러볼 곳 ${n}군데 남음` : '섬을 다 둘러봤어요!' : `보물 상자 찾기 · 둘러볼 곳 ${n}군데`; return; }
    if (todo && save.who) { const [tag, text] = todo.line(); $('goal').firstElementChild.textContent = tag; $('goal').lastElementChild.textContent = text; }
  }
  let todo = null;
  function goalStep(id) {
    tally(id); const g = GOALS.find((x) => x.id === id);
    if (!g || save.goals[id]) return;
    save.count[id] = (save.count[id] || 0) + 1;
    if (save.count[id] >= (g.need || 1)) {
      save.goals[id] = 1; coins(g.reward); audio.pick();
      setTimeout(() => tip(`할 일 완료! ${ISLAND.coin} ${g.reward}개를 받았어요`, 3800), 700);
      const b = $('goal'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    }
    touch(); drawGoal();
  }
  let social = null;
  /* 온 섬에 하나뿐인 명품 (limited.js) */
  const limited = createLimited({ coins, got(id) { const s = save.seen[id] = save.seen[id] || { n: 0, max: 0 }; s.n++; touch(); note(id, `${ITEMS[id].name}의 주인이 됐어요!`); drawGoal(); } });
  const panels = createPanels({ onClaim: limited.claim, onGuide: guide, onEat: (id, text) => snack(id, text), audio, tip, where: here, onMove: startMove, onSite: startSite, onSpan: startSpan, onFound() { player.hop(1, true); }, onGive: giveTo, onRescue: rescue, onDecor: (tab) => interior(tab), onAnnex: (p) => goRoom(`home:${me.id}:${p}`, null, (r) => ({ x: 0, z: r.d / 2 - 2 })), onFace: () => exterior(), onNews: () => news.open(), onShift: shiftBox, hunt: () => hunt, tricks: () => tricks, onBoo: (m, by) => tricks.booed(m, by), faceOf: (id, size) => book.face(id, size), onBuild: placeItem, onSpots: spotsFor, treesOf: () => town.trees, onCoins: coins, onGoal: goalStep,
    onLook() { if (social) social.refresh(); },
    onStamp() { tidyRoom(); if (social) social.refresh(); }, onGoEra: goEra, onGoRelics: goRelics,
    onParty() { player.hop(1, true); bits.burst([pos.x, 2.4, pos.z], 70, CONFETTI, { speed: 3.8, life: 1.8 }); },
    onGot(id, n = 1) { if (ITEMS[id].vase) return; const s = save.seen[id] = save.seen[id] || { n: 0, max: 0 }; s.n += n; touch(); drawGoal(); },
    onCraft(id, n = 1) { const fresh = !save.seen[id], s = save.seen[id] = save.seen[id] || { n: 0, max: 0 }; s.n += n; touch(); audio.fanfare(); tally(ITEMS[id].kind === 'food' ? 'cook' : 'make', n); goalStep('craft'); drawGoal(); return fresh; },
    friends: () => (social ? social.list.map((p) => ({ ...p, near: p.room === (room ? room.id : ''), go() { goal = { x: p.x, z: p.z + 1.4 }; } })) : []), onOpen() { audio.paper(); release(); }, onClose() { canvasEl.focus({ preventScroll: true }); } });

  /* ---------- 날마다 할 일과 큰 목표 (todo.js), 길 안내 ---------- */
  todo = createTodo({ coins, audio, tip, guide, changed: drawGoal, open: (name, what) => panels.show(name, name === 'notebook' ? { tab: what } : what), cheer() { player.hop(.9, true); bits.burst([pos.x, 2.4, pos.z], 40, CONFETTI, { speed: 3, life: 1.6 }); } });
  /* 누른 곳까지 걸어가요. 건물 안이면 나가서 가요 */
  function guide(key) {
    panels.close(); if (away || inSea()) { audio.nibble(); tip('먼저 종이섬으로 돌아가 주세요'); return; }
    if (['reef', 'east', 'mill'].includes(key) && !bridgeBuilt()) { audio.nibble(); tip('먼저 강 동쪽으로 가는 다리를 놓아야 해요'); return; }
    const go = () => { const p = placeOf(key), q = p && walk.escape(p.x, p.z) || p; if (!p) { audio.nibble(); tip(key === 'field' ? '아직 내 밭이 없어요. 꾸미기에서 밭을 일궈 보세요' : '지금은 데려다줄 곳이 없어요'); return; } goal = { x: q.x, z: q.z }; spotMark.show(goal.x, goal.z, goal); tip(`${josa(PLACES[key], '으로', '로')} 가고 있어요`, 2400); };
    if (room) leaveRoom(go); else go();
  }
  function placeOf(key) {
    const nearest = (list) => list.reduce((a, b) => (!a || Math.hypot(b.x - pos.x, b.z - pos.z) < Math.hypot(a.x - pos.x, a.z - pos.z) ? b : a), null), front = (t, d) => t && { x: t.x, z: t.z + d };
    if (land.wild[key]) return nearest([...things].filter((t) => t.zone === key)) || nearest(land.wild[key]);
    if (key === 'river') { const z = clamp(pos.z, -14, 14); return { x: riverX(z) + (pos.x < riverX(z) ? -1 : 1) * (riverHalf(z) + .9), z }; }
    if (key === 'pond') return { x: POND.x, z: POND.z + POND.rz + .9 };
    const shore = { deep: [-33, -20], sea: [-13, -6], reef: [18, 33] }[key]; if (shore) return front(nearest(coast.filter(([x]) => x > shore[0] && x < shore[1]).map(([x, z]) => ({ x, z }))), -1.3);
    if (key === 'rock') return front(nearest(land.rocks.filter((r) => !r.hidden && (bridgeBuilt() || r.x < riverX(r.z)) && !((save.next[r.id] || 0) > now()))) || nearest(land.rocks.filter((r) => !r.hidden)), 1.5);
    if (key === 'fruit' || key === 'pine') { const list = town.trees.filter((t) => t.grown >= 1 && (key === 'pine') === (t.kind === 'pine') && (bridgeBuilt() || t.x < riverX(t.z))); return front(nearest(list.filter((t) => !((save.next[t.id] || 0) > now()))) || nearest(list), 1.3); }
    if (key === 'field') { const mine = [...world.things.values()].filter((t) => t.k === 'field' && t.o === me.id), ripe = mine.filter((t) => { const c = cropOf(t.data); return c && c.ripe; }); return front(nearest(ripe) || nearest(mine), .9); }
    if (DOORS[key]) return { x: DOORS[key].x, z: DOORS[key].z + .6 };
    if (key === 'winter') return winter.open ? { x: winter.span.l - 1.4, z: winter.span.z } : { x: winter.span.r + 1, z: winter.span.z };
    if (TOWN[key]) { const s = siteOf(key); return s && front(s, TOWN[key].d / 2 + .3); }
    return { mill: { x: PLACE.mill.x, z: PLACE.mill.z + 2.9 }, market: { x: MARKET.x, z: MARKET.z + 2.1 }, dock: { x: PLACE.dock.x + .6, z: PLACE.dock.z - .4 }, turtle: { x: SHORE.x + 1.5, z: SHORE.z } }[key] || null;
  }

  /* ---------- 아이템 얻기 ---------- */
  function gain(id, size = 0) {
    if (!addItem(id)) return null;
    const fresh = !save.seen[id], s = save.seen[id] = save.seen[id] || { n: 0, max: 0 }; s.n++; s.max = Math.max(s.max, size);
    if (ITEMS[id].kind === 'fruit' && !size) goalStep('fruit');
    drawGoal(); touch();
    return { fresh };
  }
  /* 주운 것을 화면 아래 쪽지로 알려줘요 */
  const notes = $('notes');
  const drop = (e) => { e.classList.add('bye'); setTimeout(() => e.remove(), 350); };
  function note(id, text) {
    const old = [...notes.children].find((n) => n.dataset.id === id && !n.classList.contains('bye'));
    if (old && !text) { old.n++; old.lastElementChild.textContent = `${ITEMS[id].name} ×${old.n}`; clearTimeout(old.t); old.t = setTimeout(() => drop(old), 2200); return; }
    const n = document.createElement('div'), b = document.createElement('span'); n.className = 'note'; n.dataset.id = id; n.n = 1; b.textContent = text || ITEMS[id].name; n.append(icon(id, 34), b); notes.append(n);
    n.t = setTimeout(() => drop(n), 2200); while (notes.children.length > 4) notes.firstChild.remove();
  }
  let fullAt = -9;
  function bagFull() { if (clock - fullAt > 4) { fullAt = clock; tip('가방이 꽉 찼어요! 상점에서 팔거나 집 보관 상자에 넣어 두세요'); audio.nibble(); } }
  /* 박물관에 아직 없고 나한테도 없는 것이 더 잘 나와요 */
  const rarer = (list) => list.map(([id, w]) => [id, w ** RARITY]);
  const scarce = (list) => weigh(rarer(list).map(([id, w]) => [id, w * (world.museum[id] ? .3 : countOf(id) ? .4 : 1)]));
  /* 탐험 섬에서는 귀한 것이 더 자주, 아직 못 모은 것이 훨씬 더 잘 나와요 */
  const lucky = (list) => weigh(list.map(([id, w]) => [id, w ** .45 * (world.museum[id] ? .35 : countOf(id) ? .5 : save.seen[id] ? 1 : 1.6)]));
  /* 반짝이는 땅: 절반쯤은 공룡 뼈. 모으던 공룡의 빠진 뼈가 더 잘 나와요 */
  function digUp() {
    if (Math.random() < .42) return away ? lucky(DIG_FOSSIL) : scarce(DIG_FOSSIL);
    const all = Object.keys(DINOS), left = all.filter((d) => !world.museum[d]), d = weigh((left.length ? left : all).map((q) => { const n = bonesOf(q).filter((b) => countOf(b)).length; return [q, n === bonesOf(q).length ? .4 : 1 + n * 1.3]; }));
    const bones = bonesOf(d), missing = bones.filter((b) => !countOf(b)); return any(missing.length && Math.random() < (away ? .95 : .8) ? missing : bones);
  }
  /* 파거나 열어서 나오는 것들: [삽이 필요한지, 꾸밈 색, 찾는 법] */
  const OPEN = { ore: [false, ['#B79CF2', '#D9C8FF', '#FFFDF6'], () => lucky([...MINERALS, ['crystal', 9]])], sparkle: [true, ['#B07B4F', '#D9B27A', '#8FCB6B'], digUp], mound: [true, ['#A8764E', '#C99A62', '#E8685C'], () => scarce(FINDS.mound)], oldbox: [false, ['#C98A4B', '#E9C15A', '#FFFDF6'], () => scarce(FINDS.oldbox)], pouch: [false, ['#8FCB6B', '#F58FB0', '#FFE27A'], () => scarce(FINDS.pouch)] };
  const OPEN_LABEL = { ore: '수정 바위 두드리기', sparkle: '반짝이는 땅 파기', mound: '옛 터 파기', oldbox: '낡은 궤짝 열기', pouch: '모종 주머니 열기' };
  function boneNews(id) {
    const d = ITEMS[id].dino, o = DINOS[d], n = bonesOf(d).filter((b) => countOf(b)).length; if (world.museum[d]) return;
    tip(n === o.parts.length ? `${o.name} 뼈를 다 모았어요! 화석관에서 맞춰 보세요` : `${o.name} 뼈 ${n} / ${o.parts.length}`, n === o.parts.length ? 5200 : 2600);
  }
  function collect(id) {
    const range = ITEMS[id].mm, mm = range ? Math.round(range[0] + (range[1] - range[0]) * Math.pow(Math.random(), 1.4)) : 0;
    const g = gain(id, mm); if (!g) { bagFull(); return false; }
    audio.pop(); note(id, g.fresh ? `${ITEMS[id].name} 새로 발견!` : mm ? `${ITEMS[id].name} ${mm}mm` : null);
    if (g.fresh) { audio.pick(); bits.burst([pos.x, 2.2, pos.z], 14, [PAPER.yellow, '#FFFDF6'], { speed: 2.5, life: 1 }); }
    if (mm) { const said = contest.record(id, mm); if (said) tip(said, 3600); }
    return true;
  }

  /* ---------- 풍차 방앗간 대회 ---------- */
  /* 천문대 망원경: 맑은 밤에만. 처음 이은 별자리는 별 조각 3개, 다시 이으면 하룻밤에 한 번 1개 */
  const gaze = createStargaze({ audio, has: (id) => !!save.seen[id], onOn(on) { busy = on; if (on) release(); else canvasEl.focus({ preventScroll: true }); }, onDone(id) {
    const s = save.seen[id], first = !s, dust = first ? 3 : save.met.gaze === dayNo() ? 0 : 1; save.seen[id] = s || { n: 0, max: 0 }; save.seen[id].n++; if (!first && dust) save.met.gaze = dayNo(); for (let i = 0; i < dust; i++) addItem('stardust'); if (dust) { const q = save.seen.stardust = save.seen.stardust || { n: 0, max: 0 }; q.n += dust; } touch(); return { first, dust };
  } });
  /* 구름 낀 밤에는 폭죽으로 하늘을 열어요 (skyfire.js) */
  const skyfire = createSkyfire({ audio, bits, coins, tip, talk, scene_, pos, look: (cover) => gaze.open(signsUp(air), !!meteors(), cover), outside: () => !room && mode === 'play' && !leaving && !inSea(), quiet: () => mode === 'play' && !busy && !panels.open && !inSea(), weather() { air.at = 0; weather(); } }), lookUp = skyfire.lookUp;
  const playing = (on) => { busy = on; if (on) release(); else canvasEl.focus({ preventScroll: true }); };
  const sled = createSled({ renderer, art: () => art[save.who], audio, coins, gain, panels, tip, dark: () => moodName === 'dusk', still: reduceMotion, few: touchDevice, onOn: playing }), icefish = createIceFish({ audio, coins, gain, note, panels, tip, onOn: playing });
  const mill = createMill({ played: () => tally('mill'), audio, coins, gain, panels, tip, onOn(on) { busy = on; if (on) release(); else canvasEl.focus({ preventScroll: true }); } });

  /* ---------- 주말 대회 (contest.js) ---------- */
  const trophies = createTrophies({ panels, audio, onNew: () => { if (room) room.refresh(); } }), contest = createContest({ audio, coins, gain, panels, tip, trophies: trophies.open, invite: (t) => social.ask(t, [[true, '참석하기'], [false, '다음에', 'plain']], 45000), canAsk: () => !!social && mode === 'play' && calmly(), scene,
    env: { renderer, art: (w) => art[w], guests: () => guestArt, still: reduceMotion, onOn: playing, onStand(i) { if (room || away || inSea()) return; pos.x = PLACE.plaza.x + .9 + (-1.5 + Math.max(0, i) * 1.72) * .62; pos.z = PLACE.plaza.z + .6; goal = null; } } });
  /* ---------- 수요일의 그림 장수와 미술관 (art.js) ---------- */
  const gallery = createArt({ scene, land, panels, audio, bits, coins, tip, talk, scene_, pos, cast, onDonate() { player.hop(.9, true); } });
  /* ---------- 순무 장사 (turnip.js) ---------- */
  const turnip = createTurnip({ scene, land, panels, audio, bits, coins, tip, note, talk, scene_, pos, cast, shopping: () => !!room && room.id === 'shop', toShop: (then) => goRoom('shop', then) });

  /* 파거나 열기. 가방이 꽉 찼거나 삽이 없으면 false */
  function openUp(id, x, z) {
    const [dig, colors, find] = OPEN[id]; if (dig && !save.kit) { tip('삽이 필요해요! 마을사무소에서 입주 신고를 하면 받을 수 있어요'); return false; } const f = find(); if (!roomFor(f)) { bagFull(); return false; }
    audio.knock(); bits.burst([x, .4, z], 26, colors, { speed: 3.2, up: 3, life: 1 }); collect(f); audio.fanfare(); player.hop(.9, true); if (ITEMS[f].dino) boneNews(f); if (id === 'mound') goalStep('relic'); return true;
  }

  /* ---------- 땅에 놓인 물건 ---------- */
  const things = new Set(), thingGeo = new THREE.PlaneGeometry(1, 1); thingGeo.translate(0, .42, 0);
  function placeThing(id, x, z, o = {}) {
    const m = new THREE.Mesh(thingGeo, iconMaterial(id)); m.castShadow = true; m.frustumCulled = false; m.scale.setScalar(o.size || .85); m.position.set(x, groundY(x, z), z); m.rotation.x = -.25; scene.add(m);
    const t = { id, x, z, h: 1.1, r: 1.7, mesh: m, born: clock, ph: Math.random() * 6, label: `${ITEMS[id] ? ITEMS[id].name : ''} 줍기`, ...o };
    if (OPEN[id]) t.label = OPEN_LABEL[id];
    t.run = () => {
      if (!things.has(t)) return;
      if (OPEN[id]) { if (!openUp(id, x, z)) return; } else { if (!collect(id)) return; player.hop(.35); }
      removeThing(t); if (t.zone) { took(t.zone); touch(); }
    };
    things.add(t); return t;
  }
  function removeThing(t) { things.delete(t); scene.remove(t.mesh); }
  /* 나무에서 떨어지는 열매는 가까이 가면 저절로 주워요 */
  function dropFrom(t, id, n) {
    for (let i = 0; i < n; i++) {
      let x = t.x, z = t.z;
      for (let k = 0; k < 12; k++) { const a = (i / n) * 2.4 + .35 + Math.random() * .6, r = 1.35 + Math.random() * .7; x = t.x + Math.cos(a) * r; z = t.z + Math.sin(a) * r; if (walkable(x, z)) break; }
      setTimeout(() => placeThing(id, x, z, { size: .72, auto: true, fall: 2.3, on: () => false }), i * 110);
    }
  }
  /* 날씨와 시간에 맞는 것만, 좋아하는 때에는 더 자주 */
  const inSeason = (list) => list.filter(([id]) => fits(ITEMS[id].when, air)).map(([id, w, rare]) => [id, w * liking(id, air), rare]);
  const zoneOf = (zone) => (save.wild[zone] && Number.isFinite(save.wild[zone].n) && Number.isFinite(save.wild[zone].at) ? save.wild[zone] : (save.wild[zone] = { n: WILD[zone].max, at: now() }));
  const paceOf = (zone) => (contest.kind() === zone && WILD[zone].contest) || WILD[zone];      /* 대회 날에는 벌레가 부지런해요 */
  /* 하나 없어짐: 꽉 차 있었을 때만 시간을 새로 재요. 여러 개를 이어서 주워도 기다린 시간은 그대로예요 */
  function took(zone) { const s = zoneOf(zone); if (s.n >= paceOf(zone).max) s.at = now(); s.n = Math.max(0, s.n - 1); }
  const pickOf = (zone) => { const list = zone === 'bug' || zone === 'forest' ? inSeason(WILD[zone].pick) : WILD[zone].pick; return paceOf(zone) === WILD[zone] ? rarer(list) : list; };
  function sprout(zone) {
    const used = [...things].filter((t) => t.zone === zone), free = land.wild[zone].filter((p) => used.every((t) => Math.hypot(t.x - p.x, t.z - p.z) > .5) && Math.hypot(p.x - here().x, p.z - here().z) > 3 && !town.covered(p.x, p.z));
    if (!free.length) return false;
    const p = any(free); placeThing(weigh(pickOf(zone)), p.x, p.z, { zone }); return true;
  }
  /* 눈 결정과 별 조각처럼 때를 가리는 것: 때가 지나면 사라지고, 때가 오면 다시 돋아나요 */
  const inTime = (zone) => !WILD[zone].when || fits(WILD[zone].when, air), shown = {};
  function timely(zone) {
    if (!WILD[zone].when) return true; const on = inTime(zone); if (on === !!shown[zone]) return on; shown[zone] = on;
    if (!on) [...things].forEach((t) => { if (t.zone === zone) removeThing(t); }); else { const s = zoneOf(zone); s.n = Math.min(WILD[zone].max, s.n + Math.floor(Math.max(0, now() - s.at) / WILD[zone].every)); s.at = now(); for (let i = 0; i < s.n; i++) sprout(zone); } return on;
  }
  const sproutAll = () => Object.keys(WILD).forEach((zone) => {
    if (WILD[zone].when) { timely(zone); return; } const s = zoneOf(zone), w = paceOf(zone), more = Math.max(0, Math.floor((now() - s.at) / w.every)); s.n = clamp(Math.floor(s.n) + more, 0, w.max); s.at = s.n >= w.max ? now() : Math.min(now(), s.at + more * w.every);
    for (let i = 0; i < s.n; i++) sprout(zone);
  });
  let growAt = 0;
  function grow() {
    if (clock < growAt) return; growAt = clock + 2;
    Object.keys(WILD).forEach((zone) => { if (!timely(zone)) return; const s = zoneOf(zone), w = paceOf(zone); if (s.n < w.max && now() - s.at > w.every && sprout(zone)) { s.n++; s.at = now(); touch(); } });
    town.tick();
  }

  /* ---------- 나무 · 바위 ---------- */
  let shaking = 0;
  function shakeTree(t) {
    if (t.grown < 1) { t.shake = .6; shaking = clock + 1; audio.rustle(); const left = Math.ceil((1 - t.grown) * 3); tip(`쑥쑥 자라는 중이에요. ${left}분쯤 뒤면 다 커요`); return; }
    t.shake = 1; shaking = clock + 1.2; audio.rustle(); player.hop(.3);
    const leaf = t.kind === 'pine' ? ['#3C9D6A', '#58B582'] : LEAF[t.kind] || LEAF.apple;
    for (let i = 0; i < 12; i++) bits.add([t.x + (Math.random() - .5) * 1.8, 1.6 + Math.random() * 1.4, t.z + Math.random() * .9], [(Math.random() - .5) * 1.5, .6, Math.random()], leaf[i % 2], { life: 1.7, size: 1, gravity: 2.4 });
    if ((save.next[t.id] || 0) > now()) { if (t.kind !== 'pine') tip(`아직 열매가 없어요. ${Math.ceil((save.next[t.id] - now()) / 60)}분쯤 뒤에 다시 열려요`); return; }
    save.next[t.id] = now() + (t.kind === 'pine' ? REGROW.pine : REGROW.tree); touch();
    if (t.kind !== 'pine') { t.fruit.hidden = true; viewDirty = true; dropFrom(t, t.kind, 3); return; }
    const luck = Math.random();
    if (luck < .4) dropFrom(t, 'branch', 1); else if (luck < .65) dropFrom(t, 'acorn', 2);
    else if (luck < .9) { const n = 5 + Math.floor(Math.random() * 3) * 5; setTimeout(() => { coins(n); audio.coin(); note('coin', `${ISLAND.coin} ${n}개`); bits.burst([t.x, 1.4, t.z + 1], 12, ['#B97B47', '#EFC48C'], { speed: 2, life: 1 }); }, 380); }
  }
  function hitRock(r) {
    if ((save.next[r.id] || 0) > now()) { audio.knock(); player.hop(.3); tip(`조금 쉬게 해 주세요. ${Math.ceil((save.next[r.id] - now()) / 60)}분쯤 뒤에 다시 나와요`); return; }
    r.hits = (r.hits || 0) + 1; r.bounce = 1; shaking = clock + .5; audio.knock(); player.hop(.4);
    bits.burst([r.x, .8, r.z + .7], 12, ['#C8CCDA', '#B4B9CB', '#FFFDF6'], { speed: 2.6, up: 2, life: .8 });
    const luck = Math.random(), rare = r.bx > 15 ? .05 : .02;      /* 옮겨도 처음 있던 곳의 바위예요 */
    if (luck < rare) dropFrom(r, 'crystal', 1); else if (luck < .3) { coins(10); audio.coin(); note('coin', `${ISLAND.coin} 10개`); } else dropFrom(r, luck > .88 ? scarce(MINERALS) : 'stone', 1);
    if (r.hits >= 4) { r.hits = 0; save.next[r.id] = now() + REGROW.rock; touch(); }
  }

  /* ---------- 낚시 ---------- */
  const fishShape = new THREE.ShapeGeometry(new THREE.Shape([[-.62, 0], [-.3, .17], [.1, .2], [.4, .06], [.66, .2], [.6, 0], [.66, -.2], [.4, -.06], [.1, -.2], [-.3, -.17]].map(([x, y]) => new THREE.Vector2(x, y)))); fishShape.rotateX(-Math.PI / 2);
  const schools = [];
  const coast = SAND.filter(([x, z]) => z > 19 && Math.abs(x - riverX(z)) > 5 && Math.abs(x) > 6 && Math.abs(x) < 33);
  function home(f) {
    if (f.water === 'river') { const z = f.lo + Math.random() * (f.hi - f.lo); return [riverX(z), z]; }
    if (f.water === 'pond') { const a = Math.random() * 6.28, r = Math.random() * .5; return [POND.x + Math.cos(a) * POND.rx * r, POND.z + Math.sin(a) * POND.rz * r]; }
    const mine = coast.filter(([x]) => x > f.lo && x < f.hi), [x, z] = any(mine.length ? mine : coast); return [x, z + 1.9];
  }
  function newFish(water, lo = 0, hi = 0) {
    const mesh = new THREE.Mesh(fishShape, new THREE.MeshBasicMaterial({ color: '#2F5F8E', transparent: true, opacity: 0, depthWrite: false })); mesh.renderOrder = 1; mesh.frustumCulled = false; scene.add(mesh);
    const f = { water, salt: water !== 'river' && water !== 'pond', lo, hi, mesh, alive: false, back: Math.random() * 3, h: 1, r: 4.9, label: `${WATERS[water]}에 낚싯대 던지기`, on: () => f.alive && !fishing };
    f.run = () => { if (save.rod) cast_(f); else tip('낚싯대가 필요해요! 강가의 뒤뚱을 찾아가 보세요'); };
    schools.push(f);
  }
  [[-22, -14], [-12, -4], [6, 14], [14, 23]].forEach(([a, b]) => newFish('river', a, b)); newFish('pond'); newFish('pond'); newFish('pond');
  /* 바다는 셋: 서쪽 끝은 깊은 바다, 다리 건너 동쪽은 산호 바다 */
  [['deep', -33, -27], ['deep', -27, -20], ['sea', -20, -13], ['sea', -13, -6], ['sea', 5, 12], ['reef', 18, 25], ['reef', 25, 33]].forEach(([w, a, b]) => newFish(w, a, b));
  /* 물 위 그림자는 물고기 크기만큼. 멸치는 콩알만 하고 고래상어는 아주 커요 */
  const bite_ = (f) => { f.got = weigh(inSeason(CATCH[f.water]).map(([id, w, rare]) => [id, rare ? w * (save.rod >= 2 ? 2.2 : 1) * (save.luck > Date.now() ? 1.7 : 1) : w])); f.size = shadow(f.got); };
  function shadow(id) { const s = ITEMS[id].size; return s ? .35 + .5 * Math.log10((s[0] + s[1]) / 2) + Math.random() * .12 : .95; }
  function updateFish(dt) {
    schools.forEach((f) => {
      const o = f.mesh.material;
      if (!f.alive) { o.opacity = Math.max(0, o.opacity - dt * 2); f.mesh.visible = o.opacity > 0; if (clock > f.back) { [f.hx, f.hz] = home(f); f.x = f.hx; f.z = f.hz; f.a = Math.random() * 6; bite_(f); f.alive = true; f.mesh.visible = true; } return; }
      o.opacity = Math.min(.55, o.opacity + dt * .6);
      const hooked = fishing && fishing.fish === f;
      if (hooked) { const dx = fishing.x - f.x, dz = fishing.z - f.z, d = Math.hypot(dx, dz); if (d > .75) { f.x += dx / d * dt * 1.1; f.z += dz / d * dt * 1.1; } f.a = Math.atan2(dz, -dx); }
      else { const w = f.water === 'river' ? .7 : 1.1; f.x = f.hx + Math.sin(clock * .5 + f.size * 9) * w; f.z = f.hz + Math.sin(clock * .37 + f.size * 5) * .7; f.a = Math.atan2(Math.cos(clock * .37 + f.size * 5) * .26, -Math.cos(clock * .5 + f.size * 9) * .5 * w); }
      f.mesh.position.set(f.x, f.salt ? -.98 : -.29, f.z); f.mesh.rotation.y = f.a + Math.sin(clock * 6 + f.size) * .12; f.mesh.scale.setScalar(f.size * 1.15);
    });
  }
  const tackle = createTackle(scene), { rod } = tackle, angler = createAngler({ scene, bits, audio, still: reduceMotion });
  let fishing = null;
  /* 친구에게 보여 줄 내 낚싯줄. 낚거나 놓친 뒤에는 보내지 않아요 */
  const lineWire = () => (fishing && PHASES.includes(fishing.phase) ? [+fishing.x.toFixed(1), +fishing.z.toFixed(1), fishing.y, PHASES.indexOf(fishing.phase)] : undefined), showLine = () => { if (social) social.refresh(); };
  /* 찌 던지기 → 톡톡(가짜 입질) → 쑥!(이때 당기기) */
  function cast_(f) {
    if (!f.gold && !roomFor('minnow') && save.bag.length >= slots()) { bagFull(); return; }
    scene_({ x: (pos.x * 2 + f.x) / 3, z: (pos.z * 2 + f.z) / 3, far: true }, async () => {
      const d = Math.hypot(f.x - pos.x, f.z - pos.z) || 1, k = (d - .7) / d, y0 = f.salt ? -1 : -.3;
      const it = fishing = { fish: f, x: pos.x + (f.x - pos.x) * k, z: pos.z + (f.z - pos.z) * k, y: y0, dip: 0, phase: 'cast', side: f.x < pos.x ? -1 : 1 };
      player.lookX = it.side * .5; tackle.show(true); actLabel('기다리기...', true); audio.paper(); showLine();
      const from = [pos.x, 2.6, pos.z];
      await tween(reduceMotion ? .1 : .6, (t) => { it.fly = [from[0] + (it.x - from[0]) * t, from[1] + (y0 - from[1]) * t + Math.sin(t * Math.PI) * 1.4, from[2] + (it.z - from[2]) * t]; });
      it.fly = null; audio.nibble(); bits.burst([it.x, y0 + .1, it.z], 8, ['#FFFFFF', '#DCEBFF'], { speed: 1.4, up: 1.6, life: .6, floor: y0 });
      it.phase = 'wait'; let pulled = false; it.pull = () => { pulled = true; if (it.wake) it.wake(); };
      const rest = (s) => new Promise((r) => { const t = setTimeout(r, s * 1000); it.wake = () => { clearTimeout(t); r(); }; });
      const nibbles = Math.floor(Math.random() * 4);
      await rest(1.1 + Math.random() * 1.3);
      for (let i = 0; i < nibbles && !pulled; i++) { it.dip = .55; audio.nibble(); await rest(.75 + Math.random() * 1.1); }
      let got = null;
      if (!pulled) {
        it.phase = 'bite'; it.sink = 1; showLine(); audio.bite(); actLabel('당기기!', false, true); $('bang').hidden = false; bits.burst([it.x, y0 + .1, it.z], 16, ['#FFFFFF', '#B2D0F7'], { speed: 2, up: 2.4, life: .7, floor: y0 });
        await rest(save.rod >= 2 ? 1.5 : 1.05);
        if (pulled) got = f.got;
        else it.late = true;
      }
      it.phase = 'done'; if (!got) showLine(); $('bang').hidden = true; if (!f.gold) { f.alive = false; f.back = clock + 7 + Math.random() * 12; }
      if (f.gold) await goldTurn(it, got, y0);
      else if (got) {
        audio.splash(); const info = ITEMS[got], size = info.size ? Math.round((info.size[0] + (info.size[1] - info.size[0]) * Math.pow(Math.random(), 1.4)) * 10) / 10 : 0, best = save.seen[got] ? save.seen[got].max : 0, top = best > 0 && Math.floor(size) > best;      /* 기록은 cm까지만 남아서, 견줄 때도 cm로 */
        live.send('reel', { i: got, s: size, r: top ? 1 : 0 });
        const fly = placeThing(got, it.x, it.z, { on: () => false, held: true, size: 1.15 * clamp((info.big || .72) / .72, .85, 2) });
        tackle.show(false);
        await tween(reduceMotion ? .1 : .65, (t) => { fly.mesh.position.set(it.x + (pos.x - it.x) * t, y0 + (2.15 - y0) * t + Math.sin(t * Math.PI) * 1.7, it.z + (pos.z + .1 - it.z) * t); fly.mesh.rotation.z = (1 - t) * 5; });
        const g = gain(got, Math.floor(size)); player.lookX = 0; player.hop(.9, true); if (!top) { audio[info.worth >= 300 ? 'fanfare' : 'pick'](); bits.burst([pos.x, 2.8, pos.z], info.worth >= 300 ? 60 : 24, CONFETTI, { speed: 3.4, life: 1.5 }); }
        /* 신기록: 종이 메달이 펼쳐져요 (angler.js) */
        const fold = top ? (fly.mesh.visible = false, angler.cheer({ id: got, text: `신기록 ${size}cm`, at: () => angler.over(player), water: [it.x, y0, it.z], sec: 11 })) : null; if (top) { focusOn = { x: pos.x, z: pos.z + .8, up: .35, far: true }; actLabel(null); await wait(1500); }      /* 카드가 나오기 전에 메달을 든 모습을 잠깐 보여 줘요 */
        goalStep('fish'); actLabel(null);
        const said = size ? contest.record(got, Math.round(size * 10)) : null;
        await showCatch(got, size, g && g.fresh, top && best); if (fold) fold(); removeThing(fly); if (said) tip(said, 4200);
      } else { audio.splash(); tip(it.late ? '앗, 놓쳤어요! 쑥 들어갈 때 바로 당겨 보세요' : '너무 빨랐어요! 찌가 쑥 들어갈 때까지 참아 보세요'); }
      fishing = null; tackle.show(false); player.lookX = 0; actLabel(null); near = null; drawPrompt();
    });
  }
  /* 금물고기: 솔방울을 주고 강으로 돌아가요. 가방에는 들어가지 않아요 (gold.js) */
  const golden = createGold({ scene, bits, audio, tip, pos, still: reduceMotion, hooked: (f) => (fishing && fishing.fish === f ? fishing : null), dry: (x, z) => canWalk(x, z), seen: () => !!player && mode === 'play' && !room && !away && !leaving });
  golden.fish.on = () => golden.fish.alive && !fishing; golden.fish.run = () => { if (save.rod) cast_(golden.fish); else tip('금물고기다! 낚싯대가 필요해요. 강가의 뒤뚱을 찾아가 보세요'); };
  async function goldTurn(it, got, y0) {
    audio.splash(); if (!got) { tip(golden.missed(), 3600); return; }
    live.send('reel', { i: 'goldenfish' }); const first = golden.caught(); coins(GOLD.coins); goalStep('fish'); tackle.show(false); bits.burst([it.x, .2, it.z], 30, ['#FFFFFF', '#DCEBFF', '#FFE27A'], { speed: 2.6, up: 3.2, life: 1 });
    await tween(reduceMotion ? .1 : .8, (t) => golden.hold([it.x + (pos.x - it.x) * t, y0 + (3 - y0) * t + Math.sin(t * Math.PI) * 1.6, it.z + (pos.z + .1 - it.z) * t], (1 - t) * 6.28));
    player.lookX = 0; player.hop(1, true); audio.fanfare(); audio.coin(); actLabel(null); [0, 260, 520].forEach((ms, i) => setTimeout(() => bits.burst([pos.x + (i - 1) * .9, 3, pos.z], i === 1 ? 60 : 30, ['#FFE27A', '#F7B93E', '#FFF3BF', '#FFFDF6'], { speed: 3.8, life: 1.8 }), reduceMotion ? 0 : ms));
    await showCatch('goldenfish', 0, first, false, { name: '금물고기', note: `반짝이는 비늘 사이에서 ${ISLAND.coin} ${won(GOLD.coins)}개가 쏟아졌어요! 금물고기는 인사하고 강으로 돌아갔어요.` }); golden.hold(null);
  }
  function updateRod(dt) { if (fishing && rod.visible) tackle.draw(fishing, player.root.position, clock, dt); }
  let endCatch = null;
  async function showCatch(id, size, fresh, record, info = ITEMS[id], text) {
    const box = $('catch'); box.replaceChildren();
    const img = new Image(); img.src = iconURL(id); img.alt = '';
    const add = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; box.append(e); return e; };
    box.classList.toggle('record', !!record && !fresh); if (fresh || record) add('em', '', fresh ? '새로 발견!' : '신기록!');
    box.append(img); add('b', '', `${josa(info.name, '을', '를')} ${text ? '받았다!' : '낚았다!'}`); if (record && !fresh) { const up = add('p', 'grew', ''), a = document.createElement('i'), b = document.createElement('strong'); a.textContent = `${record}cm`; b.textContent = `${size}cm`; up.append('지난 최고 ', a, ' → ', b); } add('span', '', text || `${size && !(record && !fresh) ? `${size}cm · ` : ''}${info.note}`);
    box.hidden = false; await wait(350);
    await Promise.race([new Promise((r) => { endCatch = r; }), wait(4200)]);
    endCatch = null; box.hidden = true;
  }
  $('catch').addEventListener('click', () => { if (endCatch) endCatch(); });

  /* ---------- 건물 드나들기 ---------- */
  const rooms = new Map(), keepers = {}; let guestArt = null;
  const shade = (on) => new Promise((r) => { const s = $('shade'); s.classList.toggle('on', on); setTimeout(r, reduceMotion ? 60 : 380); });
  function tidyRoom() { if (room) room.refresh(); }
  /* 화면이 동그랗게 닫혔다 열리는 동안 방을 바꿔요 */
  let mayLeave = true;
  async function goRoom(id, then, byStair) {
    if (busy || (id && room && room.id === id)) return; const wet = inSea(); if (wet ? !String(id).startsWith('sea:') : away) { audio.nibble(); tip(wet ? '먼저 거북이를 타고 육지로 올라가 주세요' : '먼저 비행기를 타고 종이섬으로 돌아가 주세요'); return; } busy = true; mayLeave = false; release(); near = null; audio.paper(); await shade(true);
    enterRoom(id, byStair); busy = false; await shade(false); if (then) then();
  }
  function enterRoom(id, byStair) {
    if (posing || watch.on) standUp(true); player.slip = null; if (room && room.rest) room.rest(); if (room && room.quit) room.quit(); places.homePlace.past.clear(); places.guestPlace.past.clear(); hold.close(); hold.hideUndo();
    if (id) trophies.load(); if (id && !room) { out.x = pos.x; out.z = pos.z; }
    const from = room && room.id; if (id) { if (!rooms.has(id)) { const r = id.startsWith('trip:') ? makeTrip(id) : id.startsWith('sea:') ? makeSea(id) : createRoom(id), again = r.refresh; if (r.wild || r.own) rooms.set(id, r); else { r.refresh = () => { again(); r.spots.forEach((s) => { s.run = () => roomSpot(s); }); }; rooms.set(id, r); } } room = rooms.get(id); tidyRoom(); const s = typeof byStair === 'function' ? byStair(room) : byStair && (room.doors ? room.doors[from] : room.stair); pos.x = s ? s.x : room.outX || 0; pos.z = s ? s.z + .5 : room.d / 2 - 1.1; const free_ = s && walk.escape(pos.x, pos.z); if (free_) { pos.x = free_.x; pos.z = free_.z; } } else { room = null; pos.x = out.x; pos.z = out.z; viewDirty = true; }
    /* 탐험 섬에는 하늘, 바다, 햇빛, 비행기를 그대로 가지고 가요 */
    const was = away; away = room && room.wild ? room : null; if (away) { if (!(away.doors && away.doors[from])) { pos.x = away.dock.x; pos.z = away.dock.z; } away.scene.fog = scene.fog; land.heaven.moon.visible = land.heaven.halo.visible = true; } if (away || was) { (away || { scene }).scene.add(...(away && away.sea ? LENT.slice(0, 4) : LENT)); applyMood(1); air.at = 0; } if (was && !away && !inSea()) { rooms.delete(was.id); was.dispose(); } if (away || was) drawGoal();
    if (!inSea()) [...rooms].forEach(([k, r]) => { if (r.sea) { rooms.delete(k); r.dispose(); } });
    vel.x = vel.z = 0; footY = floorY(pos.x, pos.z); (room ? room.scene : scene).add(player.root, bits.mesh); player.root.position.set(pos.x, footY, pos.z); document.body.classList.toggle('indoors', !!room); guestroom.draw(); $('roomBtn').hidden = !(room && (room.homeOwner === me.id || guestroom.own)); $('roomBtn').lastChild.textContent = guestroom.own ? '방 꾸미기' : '인테리어'; if (social) { social.moved(); social.refresh(); }
    if (room && room.keeper && !keepers[room.keeper]) { const key = room.keeper, s = keepers[key] = new Sticker(key, guestArt[key]), [x, z] = room.at || RESIDENTS[key].at; cast.push(s); room.scene.add(s.root); s.root.position.set(x, key === 'turtle' ? 0 : .5, z);     /* 계산대 뒤에서는 발판 위에 서요 */ if (HAT) dress(s, guestArt[key], { head: HAT }); s.spot = { x, z: z + 1.3, h: s.info.height + .5, r: 1.5, label: `${s.info.name}에게 말 걸기`, run: () => talkTo(key) }; }
    if (room && room.hello && !room.told) { const r = room; r.told = true; setTimeout(() => { if (room === r) tip(r.hello, 5600); }, 900); }
    if (room && room.id.startsWith('aquarium')) { const r = room; setTimeout(() => { if (room === r && free() && !posing) trims.news(r.id); }, 1600); }
    if (room && !save.met.watch && room.spots.some((s) => s.watch)) { const r = room; setTimeout(() => { if (room === r && !save.met.watch && free() && !posing) tip('긴 의자에 앉아 보세요. 수조가 화면 가득 펼쳐져요!', 5000); }, r.hello ? 7200 : 1100); }
    ranch.enter(); moveCamera(0); eye.copy(wantEye); look.copy(wantLook); moveCamera(0); renderer.render(room ? room.scene : scene, camera); radio = null; tuneIn();
  }
  const leaveRoom = (then) => goRoom(null, then);
  /* 역사관에서 그 시대 앞으로, 수집품관에서 그 시대 유물 앞으로 데려다줘요. 같은 방이면 걸어가요 */
  function walkTo(id, find) { if (room && room.id === id) { const p = find(room); if (p) goal = { x: p.x, z: p.z }; return; } setTimeout(() => goRoom(id, null, (r) => { const p = find(r); return p && { x: p.x, z: p.z - .5 }; }), 60); }
  function goEra(e) { walkTo(`museum:${HISTORY[e].hall}`, (r) => r.at_ && r.at_[e]); }
  function goRelics(e) { const list = HISTORY[e].relics, id = list.find((i) => world.museum[i]) || list[0]; walkTo('museum:relic', (r) => { const s = r.spots.find((q) => q.item === id); return s && { x: s.x, z: s.z + .35 }; }); }
  /* 세트 가구를 다 놓은 순간 축하해요. 친구 집에서는 무슨 방인지 알려 줘요 */
  let setWas = null;
  function watchSets() {
    if (!room || !room.homeOwner) { setWas = null; return; } const now = room.sets || [], known = setWas && setWas.id === room.id; if (known && setWas.list.join() === now.join()) return; const fresh = known ? now.filter((s) => !setWas.list.includes(s)) : [], id = room.id; setWas = { id, list: now };
    if (fresh.length && room.homeOwner === me.id) { const s = SETS[fresh[0]]; audio.fanfare(); bits.burst([pos.x, 2.4, pos.z], 34, ['#FFE27A', '#FFFDF6', '#CFE3FF', '#F9C6DE'], { speed: 2.4, up: 3, life: 1.6 }); player.hop(.9, true); tip(`${s.name} 완성! ${s.fx}`, 6000); }
    else if (!known && now.length && room.homeOwner !== me.id) setTimeout(() => { if (room && room.id === id) tip(`여기는 ${now.map((s) => SETS[s].name).join(' · ')}! ${SETS[now[0]].fx}`, 5200); }, 5200);
  }
  function enterHome(t) {
    goRoom(`home:${t.o}`, () => {
      if (t.o === me.id) { if (!t.data.items.length) tip('왼쪽 아래 인테리어를 누르면 방을 꾸밀 수 있어요', 4200); return; }
      const nap = tricks.naps.asleep(t.v), zz = nap === null ? '' : `. 쉿! ${nap === '' ? '' : nap === '2' ? '2층에서 ' : `${HOME.rooms[nap].name}에서 `}쿨쿨 자고 있어요`; if (nap !== null) tricks.naps.hurry();
      const day = today(); if (save.visit[t.o] === day) { tip(`${t.n}네 집이에요${zz}`); return; } save.visit[t.o] = day; coins(30); audio.coin(); note('coin', `${ISLAND.coin} 30개`); tip(`${t.n}네 집이에요. "놀러 와 줘서 고마워!" 쪽지와 ${ISLAND.coin} 30개가 있어요${zz}`, zz ? 6000 : 4600);
    });
  }
  /* 가구 써 보기: 짧은 소리와 종잇조각, 그리고 한마디 */
  const PLAY = {
    sleep: (s, p) => { audio.melody('E5:2 C5:2 G4:3', .3, 'sine', .22); p(10, ['#BFD8F5', '#FFFDF6'], { speed: .8, up: 1, gravity: -.4, life: 2.4 }); },
    water: (s, p) => { audio.splash(); p(24, ['#8ACBF1', '#CFE8F6'], { speed: 1.6 }); },
    steam: (s, p) => { audio.puff(); p(16, ['#FFFDF6', '#F3EBDA'], { speed: .7, up: 1.4, gravity: -.6, life: 1.8 }); },
    cold: (s, p) => { audio.blow(); p(20, ['#CFE8F6', '#FFFFFF'], { speed: 1.2, up: .5, gravity: .6, life: 1.8 }); },
    tune: () => audio.melody('G4:1 C5:1 E5:1 G5:2 E5:1 G5:3', .13, 'square', .1),
    piano: (s, p) => { audio.melody('C5+E5:1 D5+F5:1 E5+G5:2 C5+E5:1 A4+C5:1 G4+B4:2 C5:1 E5:1 G5:1 C6:3', .17); p(12, [PAPER.pink, PAPER.yellow, PAPER.sky], { speed: 1.2, up: 2, gravity: .5 }); },
    waltz: (s, p) => { audio.melody('C4:1 E5+G5:1 E5+G5:1 G3:1 D5+F5:1 D5+F5:1 C4:1 E5+G5:1 C5+E5:2', .25, 'triangle', .22); p(10, [PAPER.yellow, '#FFFDF6'], { speed: 1, up: 2, gravity: .4 }); },
    bubble: (s, p) => { audio.splash(); p(40, ['#FFFFFF', '#CFE8F6', '#FBDDE3'], { speed: 1.3, up: 1.6, gravity: -.2, life: 2.4 }); },
    fire: (s, p) => { audio.rustle(); p(18, ['#F9A13B', '#FFE27A', '#EC5448'], { speed: .8, up: 1.8, gravity: -.4, life: 1.4 }); },
    boing: (s, p) => { audio.boing(); p(24, CONFETTI, { speed: 2.4, up: 2.6 }); }, toot: (s, p) => { audio.toot(); p(18, ['#DCE9C4', '#C6DBA6'], { speed: 1, up: .6, gravity: -.5, life: 1.8 }); },
    spark: (s, p) => { audio.pick(); p(22, ['#FFE27A', '#FFFDF6'], { speed: 1.8, gravity: 1 }); },
    bell: () => audio.melody('E4:3 E4:4', .35, 'sine', .4),
    paint: (s, p) => { audio.rustle(); p(26, [PAPER.red, PAPER.yellow, PAPER.sky, PAPER.green], { speed: 2 }); },
    score: (s, p) => { const n = (3 + Math.floor(Math.random() * 97)) * 100; audio.melody('C5:1 E5:1 G5:1 C6:1 G5:1 C6:2', .09, 'square', .1); p(24, CONFETTI, { speed: 2.2 }); return n > 8000 ? `${won(n)}점! 우와, 최고 기록이에요!` : `${won(n)}점! 한 판 더 할까요?`; },
    love: (s, p) => { audio.melody('E5:1 G5:1 C6:2', .14, 'sine', .28); p(16, ['#F58FB0', '#F9C6DE'], { speed: 1.2, up: 2, gravity: .3 }); },
    party: (s, p) => { audio.fanfare(); p(50, CONFETTI, { speed: 3.2 }); },
    train: (s, p) => { audio.melody('C5+E5:2 C5+E5:1 G4:1 C5:1 E5:1 G5:3', .13, 'square', .09); p(16, ['#FFFDF6', '#DCEBF7'], { speed: .7, up: 1.8, gravity: -.4, life: 1.8 }); },
    concert: (s, p) => { audio.melody('C4+E5:1 G4:1 E5+C5:1 G4:1 F4+A5:1 C5:1 G5:1 F5:1 E4+G5:1 C5:1 E5:1 G5:1 D4+F5:1 G4:1 C4+E5+C6:4', .19, 'triangle', .26); p(40, CONFETTI, { speed: 2.4 }); },
    wish: (s, p) => { audio.splash(); audio.melody('E5:1 G5:1 C6:1 E6:2', .15, 'sine', .22); p(30, ['#CFEBFA', '#FFFDF6', '#FFE27A'], { speed: 1.8, up: 2.4 }); },
    royal: (s, p) => { audio.fanfare(); p(36, ['#FFE27A', '#F9C93C', '#FFFDF6'], { speed: 2.6 }); },
    gold: (s, p) => { audio.melody('C5:1 E5:1 G5:1 C6:1 E6:1 G6:2', .09, 'triangle', .22); p(46, ['#FFE27A', '#F9C93C', '#E3A21F'], { speed: 3 }); },
    page: (s, p) => { audio.paper(); setTimeout(() => audio.paper(), 260); p(8, ['#FFFDF6', '#F3E3C4'], { speed: 1, up: 1.4, gravity: .8 }); },
    click: (s, p) => { audio.knock(); p(14, ['#FFF3B0', '#FFE27A'], { speed: 1.4, up: 1.6, gravity: 0, life: 1.2 }); },
    knock: () => { audio.knock(); setTimeout(() => audio.knock(), 190); },
    coffee: (s, p) => { audio.puff(); p(14, ['#FFFDF6', '#E9D5BE'], { speed: .7, up: 1.4, gravity: -.6, life: 1.8 }); },
    cake: (s, p) => { audio.pick(); p(14, ['#FFFDF6', '#F9C6DE'], { speed: 1.2 }); },
    chess: (s, p) => { [0, 420, 800].forEach((t) => setTimeout(() => audio.knock(), t)); p(8, ['#FFFDF6', '#8C5E3C'], { speed: 1 }); return any(['외통수! 사슴벌레 장군이 이겼어요', '비겼어요. 무당벌레가 한 수 물러 달래요', '졌어요... 하늘소가 너무 세요', '따각! 한 수 놓고 차 한 모금']); }
  };
  let playedAt = -999;
  /* 리미티드는 소리와 종잇조각 대신 저마다의 공연이 열려요 (lotshow.js). 같은 곳에 있는 친구에게도 보여요 */
  const shows = createShows({ stage: () => (room ? room.scene : scene), audio, still: reduceMotion, few: touchDevice }), trails = new Map(), told = new Set();
  function wow(id, x, y, z, { at, sec, hush } = {}) { const wear = ITEMS[id].kind === 'wear'; if (!shows.play(id, 'me', at || [x, y, z], { sec, wear })) return false; live.send('wow', wear ? { i: id } : { i: id, x: +x.toFixed(2), y: +y.toFixed(2), z: +z.toFixed(2) }); if (!hush && !told.has(id)) { told.add(id); tip(shows.sayOf(id), 4200); } return true; }
  const wowWear = () => { const list = [save.wear.head, save.wear.hand].filter((id) => id && showy(id)); return list.length ? list[(wowWear.n = (wowWear.n || 0) + 1) % list.length] : null; };
  function showing(dt) {
    shows.update(dt); const o = (k) => { if (!trails.has(k)) trails.set(k, {}); return trails.get(k); }; if (!player || mode !== 'play' || ride || watch.on) return;
    shows.trail(save.wear, player.root.position.x, player.root.position.y, player.root.position.z, Math.hypot(vel.x, vel.z) > .4, dt, o('me')); if (social) social.list.forEach((p) => { if (p.room !== (room ? room.id : '') || !p.wear || p.wear === 'null|null') return; const [head, hand] = p.wear.split('|'); shows.trail({ head, hand }, p.at.x, p.at.y, p.at.z, p.go, dt, o(p.who)); });
  }
  function playWith(s) {
    if (performance.now() - playedAt < 700) return; if (s.use === 'greenhouse' && glass.pick(s.mine ? 'yard' : 'guest', s)) { playedAt = performance.now(); return; } if (showy(s.use) && !(SEATS[s.use] && !s.again)) { playedAt = performance.now(); player.hop(.9, true); if (!wow(s.use, s.x, s.y || 0, s.z)) audio.pop(); return; } if (PLAYERS.includes(s.use)) { playedAt = performance.now(); openRecords(); return; } if (SEATS[s.use] && !s.again) { sitOn(s); return; } if (posing && SEATS[posing.id].kind === 'lie') standUp(true); playedAt = performance.now(); const meal = EATS[s.use], [, text, effect] = ITEMS[s.use].use || USES[s.use] || [], p = (n, colors, o) => bits.burst([s.x, (s.y || 0) + 1.3, s.z + .2], n, colors, o), say = effect && PLAY[effect](s, p) || (Array.isArray(text) ? any(text) : text);
    if (meal) { snack(any(meal[1])); return; } player.hop(posing ? .25 : .8, !posing); tip(s.use === 'greenhouse' ? `${say}. 꽃은 ${glass.wait(s.mine ? 'yard' : 'guest')} 뒤에 또 받을 수 있어요` : say, 3200);
  }
  /* 먹기: 손에 들고 세 입. 같이 있는 친구에게도 보여요 */
  function snack(id, text) { const T = TREATS[id] || {}; if (player.meal && !text) return; live.send('eat', { i: id }); tip(text || (T.name ? `${T.name}! ${T.say}` : T.say || '냠냠!'), 3600); serve(player, id, (n, sip) => munch(player, n, sip, T.fill)); }
  function munch(who, n, sip, fill) { const p = who.root.position; if (sip) audio.nibble(); else { audio.bite(); } if (n < 3) bits.burst([p.x, p.y + 1, p.z + .3], 6, sip ? ['#FFFDF6'] : [fill || '#F3D9A8', '#D9A15E'], { speed: .9, up: 1, life: .7 }); else { audio.pick(); bits.burst([p.x, p.y + 1.7, p.z + .2], 10, ['#F58FB0', '#F9C6DE'], { speed: 1.1, up: 1.8, gravity: .2, life: 1.3 }); } }

  /* ---------- 가구에 앉기 (plays.js의 SEATS, 자세는 pose.js). 움직이면 일어나요 ---------- */
  let posing = null;
  /* 수족관 의자에서는 수조가 화면을 가득 채워요 (watch.js) */
  const watch = createWatch({
    still: reduceMotion, touch: touchDevice, onStand: () => standUp(), covered: () => panels.open, camera, tank: () => room, onPick: () => audio.pop(),
    onFeed(at, n) {
      audio.splash(); live.send('feed', at); if (!n) { tip('아직 먹이를 먹으러 올 물고기가 없어요'); return; } tally('feed');
      /* 하루에 한 번, 먹이를 준 마음에 바루가 고마워해요 */
      if (room && room.id.startsWith('aquarium') && save.met.fed !== dayNo()) { save.met.fed = dayNo(); coins(30); audio.coin(); note('coin', `${ISLAND.coin} 30개`); tip(`바루: "물고기들 밥 챙겨 줘서 고마워!" ${ISLAND.coin} 30개를 받았어요`, 4600); }
    }
  });
  function sitOn(s) {
    const d = SEATS[s.use], ry = s.ry || 0, n = pickSeat(s.use, s.x, s.z, ry, pos.x, pos.z); if (posing && posing.id === s.use && Math.hypot(posing.x - s.x, posing.z - s.z) < .1) return; if (n < 0) { audio.nibble(); tip('자리가 꽉 찼어요. 조금 있다가 다시 와 보세요'); return; }
    if (posing) standUp(true); release(); vel.x = vel.z = 0; posing = startPose(player, { id: s.use, n, x: s.x, z: s.z, y: s.y || 0, ry, said: clock }); posing.spot = s; posing.solid = room; audio.pop(); if (social) social.refresh(); const view = s.watch || s.view && s.view(); if (view) { watch.open(view, s.watch ? s : { x: 0 }, aspect); save.met.watch = 1; touch(); return; }
    const use = (ITEMS[s.use] || {}).use, say = { lie: '포근해요... 쿨쿨', soak: '뽀글뽀글! 온몸이 따끈해졌어요', swing: '슝~ 발을 쭉 뻗어요!', slide: '', bounce: '내려앉을 때 맞춰 누르면 더 높이 뛰어요!' }[d.kind];
    setTimeout(() => { if (!posing || posing.spot !== s) return; if (showy(s.use)) { wow(s.use, s.x, s.y || 0, s.z); return; } if (use && !d.again && PLAY[use[2]]) { const p = (k, c, o) => bits.burst([s.x, (s.y || 0) + 1.6, s.z + .2], k, c, o); PLAY[use[2]](s, p); } else if (d.kind === 'lie') audio.melody('E5:2 C5:2 G4:3', .3, 'sine', .22); else if (d.kind === 'soak') audio.splash(); const t = d.again ? '' : use ? use[1] : say; tip(t ? `${t}${save.met.sat ? '' : ' (움직이면 일어나요)'}` : d.kind === 'slide' ? '영차영차... 슝~!' : say || '편안해요. 움직이면 일어나요', 3600); save.met.sat = 1; }, 430);
  }
  /* 우리 집 어항: 의자 없이 바로 화면 가득 보기 */
  function peer(q) { const w = room && room.dive && room.dive(q); if (!w || !free()) return; if (posing) standUp(true); release(); goal = null; vel.x = vel.z = 0; audio.pop(); watch.open(w, { x: 0, stand: 1 }, aspect); }
  function standUp(quiet) { if (!posing) { if (watch.on) { watch.close(quiet); audio.pop(); canvasEl.focus({ preventScroll: true }); } return; } if (watch.on) { watch.close(quiet); canvasEl.focus({ preventScroll: true }); } const d = SEATS[posing.id]; if (d.kind === 'slide' && posing.done) { const [fx, fz] = [Math.sin(posing.ry), Math.cos(posing.ry)], x = posing.x + fx * 1.75, z = posing.z + fz * 1.75, out = walk.escape(x, z); if (canWalk(x, z) && (!out || Math.hypot(out.x - x, out.z - z) < 1)) { pos.x = out ? out.x : x; pos.z = out ? out.z : z; } } posing = null; endPose(player); footY = floorY(pos.x, pos.z); shownLabel = undefined; if (!quiet) { audio.pop(); if (social) social.refresh(); } }
  /* 앉은 채로 할 수 있는 일: 옆의 식탁에서 먹기, 친구에게 인사하기, 그 가구의 먹거리나 연주. 없으면 일어나기 */
  function seatSpot() {
    const q = posing, d = SEATS[q.id], at = player.root.position, h = d.kind === 'bounce' ? 3.1 : at.y + player.info.height + .35, pseudo = (label, run) => ({ x: at.x, z: at.z, h, r: 9, label, run });
    if (d.kind === 'slide') return null; if (d.kind === 'bounce') return pseudo(q.hops > 2 ? `더 높이! (${q.hops}번)` : '더 높이!', () => { q.push = q.b > .62; if (!q.push) audio.nibble(); });
    if (player.meal) return null; if (EATS[q.id]) return pseudo(EATS[q.id][0], () => playWith({ use: q.id, x: q.x, z: q.z, y: q.y, again: 1 })); if (d.again) return pseudo(ITEMS[q.id].use[0], () => playWith({ use: q.id, x: q.x, z: q.z, y: q.y, again: 1 }));
    let best = null, near_ = d.kind === 'lie' ? 0 : 2; allSpots().forEach((s) => { const k = Math.hypot(s.x - at.x, s.z - at.z); if (k < near_ && (s.peer || s.use && !SEATS[s.use] && EATS[s.use])) { near_ = k; best = s; } }); return best || pseudo('일어나기', () => standUp());
  }
  /* 매 순간: 움직이려고 하면 일어나고, 아니면 그대로 앉아 있어요 */
  /* 의자 없이 어항을 보는 동안 */
  function peering() { document.body.classList.toggle('pals', !!social && !!room && social.list.some((p) => p.room === room.id)); if (busy || talk.open || panels.open || build.on || !room || ride) standUp(); }
  function posed(dt) {
    /* 같은 관에 친구가 있으면 말하기 단추는 남겨 둬요 */
    if (watch.on) { document.body.classList.toggle('pals', !!social && social.list.some((p) => p.room === room.id)); if (busy || talk.open || panels.open) watch.close(); } const q = posing, g = goal && goal.spot; if (g && g.use === q.id && Math.hypot(g.x - q.x, g.z - q.z) < .1) goal = null; else if (g && near && g === near && !busy) { goal = null; g.run(); }
    const want = free() && q.t > .5 && (stick.on && Math.hypot(stick.x, stick.y) > .25 || keys.size > 0 || goal);
    if (q.done || want || q.solid !== room || build.on || ride || !allSpots().some((s) => s.use === q.id && Math.hypot(s.x - q.x, s.z - q.z) < .1)) { const end = q.done; standUp(); if (end) { player.hop(.5); bits.burst([pos.x, .6, pos.z], 16, CONFETTI, { speed: 2 }); tip(any(['한 번 더 탈래요!', '슝~! 엉덩이가 따끈해요', '다시 줄 서야죠!'])); } return false; }
    if (press && press.mouse && press.moved) lead(); player.update(dt, 0, 0, clock); pose(player, dt, clock); eating(player, dt);
    /* 온천: 조금 쉬고 있으면 따끈따끈한 기운이 생겨요. 친구와 같이 있으면 더 오래가요 */
    if (q.id === 'spapool' && !q.warm && q.t > SPA.soak) { q.warm = 1; const pals = social ? social.list.filter((p) => p.room === 'spa' && p.pose === 'spapool').length : 0, min = SPA.luck + pals * SPA.more; save.luck = Math.max(save.luck, Date.now() + min * 60e3); touch(); audio.pick(); bits.burst([player.root.position.x, 2, player.root.position.z], 18, ['#F9C6DE', '#FFFDF6'], { speed: 1.1, up: 1.6, gravity: .2, life: 1.6 }); tip(`${pals ? '같이 있으니 더 따끈따끈! ' : '온몸이 노곤노곤... '}${min}분 동안 귀한 물고기가 잘 따라와요`, 5200); }
    if (q.landed) { const hi = q.landed > 1; q.landed = 0; if (hi) { audio.melody(['C5:1 E5:1', 'E5:1 G5:1', 'G5:1 C6:1', 'C6:1 E6:1'][Math.min(3, Math.floor((q.h - .7) / .6))], .07, 'triangle', .22); bits.burst([q.x, q.y + .7, q.z], 14, CONFETTI, { speed: 1.8 }); } else audio.step(false); if (hi && q.h >= 3.4 && !q.top) { q.top = true; audio.fanfare(); tip('제일 높이 뛰었어요! 구름에 머리가 닿겠어요', 3600); } }
    return true;
  }
  /* 명품 타기 (lux.js의 seat). 폴짝 올라타서 한 바퀴 돌고, 타기 전 자리에 내려요. 점프를 누르면 먼저 내려요 */
  let ride = null;
  const RIDE_TUNE = 'C5:1 E5:1 G5:1 C6:1 G5:1 E5:1 D5:1 F5:1 A5:1 G5:3 C5:1 E5:1 G5:1 A5:1 G5:1 F5:1 E5:1 D5:1 E5:1 C5:3';
  /* 열기구 (aloft.js): 섬 전체가 화면에 들어올 때까지 올라가요 */
  const aloft = createAloft({ box: () => (winter.open ? { l: -87, r: 41, n: -33, s: 33 } : { l: -42, r: 41, n: -33, s: 33 }) }), airAt = new THREE.Vector3(), airFrom = new THREE.Vector3();
  function panoOn(dt) {
    const r = ride, { q, m } = r, on = smooth(r.t / .6); r.t += dt; if (r.t > .6 && !r.rose) { r.rose = true; aloft.start(); document.body.classList.add('aloft'); setTimeout(() => { if (ride === r) tip(touchDevice ? '끌면 둘러보고, 두 손가락을 벌리면 가까이 보여요' : '끌면 둘러보고, 마우스 바퀴를 굴리면 가까이 보여요', 5200); }, 5200); }
    if (r.rose && !aloft.falling && r.t > m.sec) aloft.down(); if (r.rose && aloft.falling && !aloft.on) { endRide(ITEMS[q.i].use[1]); return; }
    airFrom.set(q.x, q.y, q.z); aloft.spot(eye, airFrom, airAt); town.lift.y = airAt.y - q.y; town.lift.far = { x: airAt.x - q.x, z: airAt.z - q.z, rx: aloft.tilt, q: aloft.q };
    const bob = Math.sin(clock * .9) * .07, y = .26 + .04, z = .1, a = aloft.tilt, sy = airAt.y + .24 + bob + y * Math.cos(a) - z * Math.sin(a), sz = airAt.z + y * Math.sin(a) + z * Math.cos(a);
    player.update(dt, 0, 0, clock); player.root.position.set(r.from.x + (airAt.x - r.from.x) * on, r.from.y + (sy - r.from.y) * on + Math.sin(on * Math.PI) * 1.1 * (r.rose ? 0 : 1), r.from.z + (sz - r.from.z) * on); player.root.rotation.x = a; player.root.scale.setScalar(1 + (m.size - 1) * on); if (player.ghost) player.ghost.visible = false;
  }
  function useLux(q) {
    const m = MOVE[q.i]; if (!m || !m.seat) { playWith({ use: q.i, mine: q.mine, x: q.x, z: q.z, y: q.y, ry: q.ry }); return; } if (posing) standUp(true);
    if (busy || !player) return; busy = true; release(); ride = { q, m, t: 0, up: 0, no: m.pick ? m.pick(clock) : 0, from: { x: pos.x, y: footY, z: pos.z } }; focusOn = { x: q.x, z: q.z, up: 0, far: true };
    audio.pop(); if (!showy(q.i) || !wow(q.i, q.x, q.y || 0, q.z, { at: () => [q.x, (q.y || 0) + (ride && ride.q === q ? ride.up : 0), q.z], sec: m.sec + .6, hush: 1 })) audio.melody(RIDE_TUNE, .24, 'triangle', .16); actLabel('내리기'); near = null; drawPrompt(); town.lift.id = q.id; town.lift.y = 0;
  }
  /* 풍차 날개 타기: 발판에서 기다리면 제일 가까운 날개 끝에 매달려 한 바퀴 돌아요 */
  const WING = 1.95, wingAt = (t, n) => { const a = -t * .6 + n * Math.PI / 2; return [Math.cos(a) * WING, 3.75 + Math.sin(a) * WING - .9, .5]; };
  function windRide() { if (busy || !player) return; if (!save.met.wing) { save.met.wing = 1; touch(); } useSeat({ i: 'minimill', id: null, x: PLACE.mill.x, z: PLACE.mill.z + 1.8, y: 0, ry: 0, say: any(['슝~! 섬이 통째로 빙글 돌았어요', '꼭대기에서 바다가 보였어요!', '날개가 간질간질 웃은 것 같아요']) }, { sec: 10.6, size: .62, view: .9, pick: (t) => [0, 1, 2, 3].sort((a, b) => wingAt(t + .6, a)[1] - wingAt(t + .6, b)[1])[0], seat: (t, up, n) => wingAt(t, n) }); }
  function useSeat(q, m) { if (posing) standUp(true); busy = true; release(); ride = { q, m, t: 0, up: 0, no: m.pick(clock), from: { x: pos.x, y: footY, z: pos.z } }; focusOn = { x: q.x, z: q.z, up: 0, far: true }; audio.pop(); audio.melody(RIDE_TUNE, .24, 'triangle', .16); actLabel('내리기'); near = null; drawPrompt(); }
  function rideOn(dt) {
    if (ride.m.pano) { panoOn(dt); return; }      /* 섬 전체 둘러보기 */
    const r = ride, { q, m } = r, IN = .6, OUT = .7; r.t += dt;
    const live_ = clamp(r.t / IN, 0, 1), left = clamp((m.sec + IN - r.t) / OUT, 0, 1), on = smooth(Math.min(live_, left)); if (m.lift) { const g = clamp((r.t - IN) / m.sec, 0, 1); r.up = m.lift * Math.pow(Math.sin(g * Math.PI), .8); town.lift.y = r.up; }
    const [lx, ly, lz] = m.seat(clock, r.up, r.no), c = Math.cos(q.ry), s = Math.sin(q.ry), sx = q.x + lx * c + lz * s, sy = q.y + ly, sz = q.z - lx * s + lz * c, arc = Math.sin(on * Math.PI) * 1.1;
    player.update(dt, 0, 0, clock); player.root.position.set(r.from.x + (sx - r.from.x) * on, r.from.y + (sy - r.from.y) * on + arc, r.from.z + (sz - r.from.z) * on); player.root.scale.setScalar(1 + (m.size - 1) * on); focusOn.up = Math.max(0, sy - 1) * on * (m.view || .75);
    if (r.t >= m.sec + IN) endRide(q.say || ITEMS[q.i].use[1]);
  }
  function endRide(text) {
    const r = ride; if (showy(r.q.i)) shows.stop('me'); if (r.m.pano) { aloft.stop(); player.root.rotation.x = 0; town.lift.far = null; document.body.classList.remove('aloft'); viewDirty = true; viewX = 999; } ride = null; busy = false; focusOn = null; town.lift.id = null; town.lift.y = 0; actLabel(null); player.root.scale.setScalar(1); player.root.position.set(r.from.x, r.from.y, r.from.z);
    player.hop(.7, true); audio.pick(); if (text) { bits.burst([r.from.x, 1.6, r.from.z], 30, CONFETTI, { speed: 2.4 }); tip(text, 3200); }
  }

  /* 보관 상자 (다람이 편지로 보낸 가구): 집주인만 열어요. 자리 옮기기는 꾸미기에서 상자를 바로 집어요 */
  function openBox() { if (!room || room.homeOwner !== me.id) { audio.nibble(); tip('보관 상자는 집주인만 열 수 있어요'); return; } audio.knock(); panels.show('box'); }
  function shiftBox() { const t = room && places.homePlace.find('storagebox'); if (!t) return; panels.close(); build.start(places.homePlace, t.x, t.z, 'move'); build.grab(t); }

  /* 우리 집 어항: 주인은 물고기를 고르고, 놀러 온 친구는 바로 구경해요 */
  function aquaSpot(q) { if (room.homeOwner === me.id) { audio.splash(); panels.show('tankfish', { part: room.part, q }); return; } if (readTank(q[0], q[5]).fish.length) peer(q); else if (q[0] === 'fishbowl') playWith({ use: 'fishbowl', x: q[1], z: q[2], y: 0 }); else { audio.nibble(); tip('아직 비어 있는 수조예요. 어떤 친구가 이사 올까요?'); } }
  function roomSpot(s) {
    if (s.corner) { corners.run(s); return; } if (s.box) { openBox(); return; } if (s.cups) { trophies.open({ who: s.cups }); return; } if (s.aqua) { aquaSpot(s.aqua); return; } if (s.bloom) { pluck(s); return; }
    if (s.glow) { room.dark = !room.dark; audio.pop(); player.hop(.25); tidyRoom(); tip(room.dark ? '불을 껐더니 숨은 그림이 빛나요!' : '다시 환해졌어요', 3000); return; }
    if (s.exit) { leaveRoom(); return; } if (s.to) { goRoom(s.to, null, true); return; } if (s.use) { playWith(s); return; }
    if (s === room.board) { panels.show('town', { tab: 'build' }); return; } if (s.aisle) { panels.show('buy', s.aisle); return; }
    if (s.lesson) { panels.show('lesson', s.lesson); return; } if (s.exam) { panels.show('exam'); return; }
    if (s.cook) { panels.show('craft', 'food'); return; } if (s.wing) { panels.show('wing', s.wing); return; } if (s.honor) { audio.paper(); panels.show('honor', s.honor); return; }
    if (s.dino) { const m = world.museum[s.dino], o = DINOS[s.dino]; if (!m) { panels.show('dino', s.dino); return; } if (!save.seen[s.dino]) { save.seen[s.dino] = { n: 1, max: 0 }; touch(); drawGoal(); note(s.dino, `${o.name}, 도감에 적었어요!`); } scene_({ x: s.x, z: s.z }, () => talk.say(o.name, [o.note, `${m.n}님이 뼈를 모두 모아 맞췄어요.`])); return; }
    if (s.stars) { lookUp(); return; } if (s.works) { panels.show('works', s.works); return; } if (s.dye) { panels.show('dye'); return; }
    if (s.item) { showcase(s); return; } if (s.frame) { gallery.frame(s.frame); return; } if (s.picture) { audio.paper(); panels.show('art', { look: s.picture, from: 'home' }); return; }
    if (s.stroll) { goal = { ...s.stroll }; audio.pop(); return; } if (s.tank) { panels.show('tank', s.tank); return; }
  }

  /* 박물관 진열대: 비어 있고 내가 가지고 있으면 바로 전시하고, 자라는 식물에는 물을 줘요 */
  async function showcase(s) {
    const id = s.item, m = world.museum[id], it = ITEMS[id], wing = room.id.split(':')[1], g = m && s.plant ? growth(id) : null;
    if (g && g.stage < 2 && g.dry) {
      const r = await sprinkle(id); if (r === 'ok') { audio.splash(); player.hop(.4); bits.burst([s.x, 1.2, s.z - .5], 26, ['#8ACBF1', '#CFE8F6'], { speed: 1.6, up: 1.4 }); goalStep('garden'); const left = growth(id).left; tip(left ? `${it.name}에 물을 줬어요! ${minutes(left)} 뒤에 활짝 피어요` : `${josa(it.name, '이', '가')} 활짝 피었어요!`, 3600); } else { audio.nibble(); tip(r === 'wait' ? '방금 다른 친구가 물을 줬어요' : '지금은 연결이 안 돼요. 잠시 뒤에 다시 해 주세요'); } return;
    }
    scene_({ x: s.x, z: s.z }, async () => {
      const era = eraOfRelic(id), learn = async () => { if (era && await talk.say(it.name, [`${HISTORY[era].name} 이야기를 배워 볼까요?`], [['yes', '배울래요'], ['no', '다음에요']]) === 'yes') setTimeout(() => panels.show('lesson', era), 80); };
      if (m) { await talk.say(it.name, [it.era ? `[${it.era}] ${it.note}` : it.note, ...(g && g.stage < 2 ? [`촉촉해요. ${minutes(g.left)} 뒤면 다 자라요. 물은 ${minutes(g.wet)} 뒤에 또 줄 수 있어요.`] : []), `${m.n}님이 ${s.plant ? '심었어요' : it.kind === 'food' ? '요리했어요' : '기증했어요'}.`]); await learn(); return; }
      if (!countOf(id)) { await talk.say(s.plant ? '빈 밭' : it.kind === 'food' ? '빈 쟁반' : '빈 진열대', [it.era ? `${it.era} 자리예요. 아직 비어 있어요.` : '아직 비어 있어요. 어떤 것이 들어올까요?', s.plant ? WINGS[wing].hint : it.kind === 'relic' ? '흙무더기로 덮인 옛 터를 삽으로 파 보세요.' : it.kind === 'modern' ? '섬에 놓인 낡은 궤짝을 열어 보세요.' : WINGS[wing].hint]); await learn(); return; }
      const pick = await talk.say(it.name, [`${josa(it.name, '을', '를')} 가지고 있네요! 여기에 ${s.plant ? '심을까요' : '전시할까요'}?`], [['yes', s.plant ? '심을게요' : '전시할게요'], ['no', '아직요']]); if (pick !== 'yes') return;
      const r = await panels.offer(id); if (r === 'ok') { audio.fanfare(); player.hop(.9, true); bits.burst([s.x, 2, s.z - .3], 40, CONFETTI, { speed: 3 }); tip(`${josa(it.name, '을', '를')} ${s.plant ? '심었어요' : '전시했어요'}! 이름표에 내 이름이 적혀요`, 3600); } else { audio.nibble(); tip(r === 'taken' ? '방금 다른 친구가 먼저 채웠어요' : '지금은 연결이 안 돼요. 잠시 뒤에 다시 해 주세요'); }
    });
  }
  setInterval(tidyRoom, 60000);      /* 보고 있는 동안에도 식물이 자라게 */
  let caseWas = caseKey(); setInterval(() => { const q = caseKey(); if (q === caseWas) return; const turned = q.split(':')[0] !== caseWas.split(':')[0]; caseWas = q; tidyRoom(); panels.refresh(); if (turned && mode === 'play') tellLot(); }, 15000);      /* 밤 12시에 특별전이 바뀌면 바로 */

  /* ---------- 주민 ---------- */
  /* 크리스마스에는 크리스마스 얘기를 더 자주 해요 */
  const chatOf = (id) => { const c = contest.talk(id); if (c && Math.random() < .6) return c; if (XMAS && Math.random() < .7) return any(XMAS_TALK[id]); const t = WEATHER_TALK[id]; return t && Math.random() < (t[air.sky] ? .5 : .25) ? [t[air.sky] || t[air.season]] : any(RESIDENTS[id].chat); };
  /* 비가 오면 바깥 친구들이 우산을 들어요 */
  function rainwear() { if (guestArt) Object.entries(npcs).forEach(([k, s]) => dress(s, guestArt[k], { head: HAT, hand: air.sky === 'rain' ? 'umbrella' : null })); }
  /* 날씨가 바뀌면 알려 주고, 물고기와 곤충도 그 날씨에 맞는 친구들로 바뀌어요 */
  function weather() {
    if (clock < air.at) return; air.at = clock + 4; const was = air.sky, real = air.real || was, bow = air.rainbow, dark = air.night; Object.assign(air, seenSky(), { pile: snowCover(), meteor: meteors() });
    if (!air.meteor) air.told = ''; else if (air.told !== air.meteor && clock > 9 && mode === 'play' && !busy && !panels.open && !inSea()) { air.told = air.meteor; audio.melody('E6:1 B5:1 G#5:1 E5:2', .09, 'triangle', .2); tip(`${air.meteor === '별똥별' ? '별똥별이 쏟아지는 밤이에요!' : `오늘은 ${josa(air.meteor, '이', '가')} 오는 밤이에요!`} 섬에 떨어진 별 조각을 찾아보세요`, 6000); }
    if (!ownSky && dark !== air.night) setMood(air.night ? 'dusk' : 'day');
    audio.rain(air.sky === 'rain' && !away && !inSea() ? (room ? .4 : 1) : 0); if (was === air.sky && dark === air.night) return;
    /* 폭죽으로 연 하늘이 열리고 닫힐 때: 보이는 것만 바뀌어요 */
    if (dark === air.night && real === (air.real || air.sky)) { rainwear(); tidyRoom(); if (!air.real && clock > 9 && !busy && mode === 'play' && !inSea()) tip('폭죽에 놀라 달아났던 구름이 돌아왔어요', 4600); return; }
    schools.forEach((f) => { if (f.alive && !(fishing && fishing.fish === f)) bite_(f); }); tidyRoom();
    let n = 0; [...things].forEach((t) => { if (t.zone === 'bug' && Math.hypot(t.x - pos.x, t.z - pos.z) > 5) { removeThing(t); n++; } }); while (n-- > 0) if (!sprout('bug')) { zoneOf('bug').n -= n + 1; break; }
    if (was !== air.sky) { rainwear(); if (!busy && mode === 'play' && !inSea()) tip(air.rainbow && !bow ? '비가 그치고 무지개가 떴어요!' : `${SKY[air.sky].say}${WHEN[air.sky] ? ` ${WHEN[air.sky]}에만 만나는 친구를 찾아보세요` : ''}`, 5200); }
    else if (dark !== air.night && !busy && mode === 'play' && !inSea()) tip(air.night ? '해가 졌어요. 밤에만 나오는 물고기와 곤충이 있어요' : '아침이 밝았어요!', 4600);
  }
  const newyear = NEWYEAR ? createNewYear({ audio, bits, coins, note, tip, talk, scene_, player: () => player, pos, panels, where: () => room || build.on || mode !== 'play', look() { if (social) social.refresh(); } }) : null;
  /* 광장 트리 밑 선물: 하루에 한 번 */
  const giftKey = `xmas-${DAY}`;
  function treeGift() {
    const { coins: n, hat } = TREE_GIFT; player.hop(.6);
    if (save.met[giftKey]) { audio.pop(); bits.burst([pos.x, 2.6, pos.z], 18, [PAPER.yellow, '#FFFDF6'], { speed: 2, life: 1.2 }); tip(DAY < '2026-12-26' ? '메리 크리스마스! 오늘 선물은 열었어요. 내일 또 와 보세요' : '메리 크리스마스! 오늘 선물은 열었어요'); return; }
    const first = !save.stash[hat]; save.met[giftKey] = 1; if (first) { addItem(hat); save.seen[hat] = save.seen[hat] || { n: 1, max: 0 }; if (!save.wear.head) save.wear.head = hat; note(hat, '산타 모자를 받았어요!'); }
    coins(n); touch(); audio.fanfare(); player.hop(.9, true); bits.burst([pos.x, 2.6, pos.z], 50, CONFETTI, { speed: 3.6, life: 1.7 }); tip(`메리 크리스마스! 선물 상자에서 ${ISLAND.coin} ${n}개가 나왔어요`, 4600);
  }

  /* ---------- 섬 친구 친해지기 · 칭호 (notebook.js) ---------- */
  const plaques = createHonors({ panels, audio, bits, tip, pos, player: () => player });
  /* 수첩에만 얼굴이 나오는 친구들 (밖에서 만나는 장수와 북극여우) */
  const extraArt = {}; const faceOfAll = () => { if (!extraArt.fox) Object.assign(extraArt, { mole: moleArt(), weasel: weaselArt(), fox: foxArt(), snowman: snowFace() }); return { ...guestArt, ...extraArt }; };
  const book = createNotebook({ parcel: () => parcel, todo: () => todo, panels, audio, bits, note, tip, talk, faces: faceOfAll, nameOf: (id) => VILLAGERS[id].name, player: () => player, onLook: () => { if (social) social.refresh(); },
    spotOf: (id) => { const n = npcs[id] || keepers[id], s = n && n.spot; return s ? { x: s.x, z: s.z, hop: (h) => n.hop(h) } : null; }, meet: (id, fn) => { const s = (npcs[id] || keepers[id]).spot; return scene_({ x: (s.x + pos.x) / 2, z: (s.z + pos.z) / 2 }, fn); } });
  /* 수첩과 주민 방에서 하는 일은 어느 친구에게나 같아요 */
  const present = (id) => [...(parcel.jobOf(id) ? [['parcel', '배달 부탁 들어줄게']] : []), ...(book.canGift(id) ? [['pal', '선물하기']] : []), ...(id !== 'squirrel' && guestroom.can(id) ? [['room', save.met[`gi:${id}`] ? '방 마저 꾸며 줄게' : '방 꾸며 줄까?']] : [])];
  const extra = (pick, id) => { if (pick === 'parcel') setTimeout(() => parcel.offer(id), 90); if (pick === 'pal') book.gift(id); if (pick === 'room') setTimeout(() => guestroom.visit(id), 90); };

  /* 주민 부탁 배달 (parcel.js) */
  const parcel = createParcel({ panels, audio, tip: (...a) => tip(...a), note, coins: (...a) => coins(...a), talk, scene_: (...a) => scene_(...a), nameOf: (id) => VILLAGERS[id].name, face: (id, s) => book.face(id, s), player: () => player, spotOf: (id) => { const n = npcs[id] || keepers[id]; return n && n.spot ? { x: (n.spot.x + pos.x) / 2, z: (n.spot.z + pos.z) / 2 } : null; }, placeOf: (f) => siteOf(f), paused: () => mode !== 'play' || busy || talk.open || panels.open || leaving || document.hidden });
  /* 신문·찻집 일손·건물마다 하나씩 더 있는 즐길 거리 */
  const news = createNews({ panels, audio, coins, gain, note, face: (id, s) => book.face(id, s), photo: newsPhoto }), tearoom = createTearoom({ panels, audio, coins, gain, note, face: (id, s) => book.face(id, s) });
  const corners = createCorners({ panels, audio, bits, tip, note, coins, gain, snack, face: (id, s) => book.face(id, s), pos, hop: (h) => player.hop(h), still: reduceMotion, confetti: CONFETTI, news, tearoom }); corners.onBath(() => tidyRoom());
  const atm = createAtm({ panels, audio, coins, tip, note, busy: panels.wait }); atm.ready(() => mode === 'play' && !panels.open && !talk.open && !busy);
  /* 신문 사진: 섬의 한 곳을 비스듬히 내려다보고 찍어요 */
  const shots = new Map();
  function newsPhoto(w) {
    if (shots.has(w)) return shots.get(w); const places = [['박물관', 'museum'], ['수족관', 'aquarium'], ['솔방울 찻집', 'cafe'], ['별빛 천문대', 'observatory'], ['햇살 목장', 'ranch']].filter(([, f]) => isOpen(f)).map(([n, f]) => { const s = siteOf(f); return [n, s.x, s.z + .5, 2.2]; }), at = sightOf(w, [['풍차 언덕', PLACE.mill.x, PLACE.mill.z + 1, 2.6], ['바닷가 선착장', PLACE.plane.x, PLACE.plane.z - 4, 1.4], ...places]);
    const W = 560, H = 336, r = renderer.getPixelRatio(), cam = new THREE.PerspectiveCamera(36, W / H, .5, 220), out = document.createElement('canvas'), lit = player && player.root.visible; out.width = W; out.height = H; cam.position.set(at.x + 2.6, at.y + 4.4, at.z + 12.5); cam.lookAt(at.x, at.y - .5, at.z - .6); cam.updateMatrixWorld();
    const v = { x: at.x, half: 34, near: at.z + 15, far: at.z - 64 }, see = SEE.w, q = Math.min(1, innerWidth / W, innerHeight / H); SEE.w = 0; land.flocks.forEach((f) => f.update(v)); town.frame(0, v, clock); if (room && player) player.root.visible = false;
    renderer.setViewport(0, 0, W * q, H * q); renderer.setScissor(0, 0, W * q, H * q); renderer.setScissorTest(true); renderer.render(scene, cam); const g = out.getContext('2d'); g.filter = 'saturate(.82) contrast(1.04)'; g.drawImage(renderer.domElement, 0, renderer.domElement.height - H * q * r, W * q * r, H * q * r, 0, 0, W, H); g.filter = 'none';
    renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight); SEE.w = see; if (player) player.root.visible = lit; viewDirty = true;
    const shot = { canvas: out, text: `이 주의 풍경: ${at.name}` }; shots.set(w, shot); return shot;
  }

  const HELPERS = ['squirrel', 'bear', 'turtle', 'turtle2', 'hedgehog', 'owl', 'capybara', 'beaver', 'rooster'];
  async function talkTo(id) {
    const r = RESIDENTS[id], n = npcs[id] || keepers[id], first = !save.met[id];
    /* 일을 맡아 주는 친구는 새해 인사를 하고 나서 하던 이야기로 이어 가요 */
    if (newyear && newyear.canGreet(id)) { await newyear.hello(id, n); if (!HELPERS.includes(id)) return; await wait(250); }
    if (save.met[id] && await parcel.hand(id)) return;
    if (id === 'squirrel') { n.hop(.6); await officeTalk(n); return; }
    n.hop(.6); await scene_({ x: (n.spot.x + pos.x) / 2, z: (n.spot.z + pos.z) / 2 }, async () => {
      if (first) {
        await talk.say(id, r.first); save.met[id] = 1; touch();
        if (id === 'sheep') goalStep('sheep');
      }
      if (id === 'rooster') {
        const pick = await talk.say(id, [first ? '자, 첫 동물을 골라 볼까?' : '꼬끼오! 어서 와! 다들 기다리고 있었어!'], [...(ranch.count ? [['care', '동물 돌볼래']] : []), ...(ranch.count < 3 ? [['new', ranch.count ? '새 동물 데려올래' : '골라 볼래']] : []), ...(!ranch.count && ranch.pals ? [['care', '친구네 동물 볼래']] : []), ['news', '신문 볼래'], ['chat', '얘기하자'], ['bye', '다음에']]); if (pick === 'news') setTimeout(() => news.open(), 80); if (pick === 'care') ranch.open(); if (pick === 'new') ranch.open({ pick: 1 }); if (pick === 'chat') await talk.say(id, chatOf(id)); return;
      }
      if (await book.greet(id)) return;
      if (id === 'penguin' && !save.rod) { save.rod = 1; touch(); audio.fanfare(); player.hop(.9, true); note('rod', '낚싯대를 받았어요!'); goalStep('rod'); return; }
      if (id === 'bear') {
        const left = onShelf().length;
        /* 리미티드가 들어온 소식은 캐릭터마다 한 번, 먼저 알려 줘요 */
        if (left && !save.met['news:limited']) { save.met['news:limited'] = 1; touch(); audio.pick(); if (await talk.say('bear', ['마침 잘 왔어! 엄청난 물건이 들어왔거든!', `리미티드 명품이야. 온 섬에 딱 하나씩, 모두 ${left}개! 먼저 산 사람이 주인이고, 팔리면 다시는 안 들어와.`, '그리고 진열대도 새로 정리했어. 위쪽 탭을 누르면 씨앗, 가구, 벽지를 바로 골라 볼 수 있어!'], [['lux', '리미티드 볼래요'], ['later', '조금 이따가']]) === 'lux') { panels.show('buy', 'lux'); return; } }
        /* 3일 특별전: 처음에는 설명을, 그다음부터는 차례가 바뀔 때마다 무엇이 왔는지 알려 줘요 */
        const now_ = special(); if (save.kit && now_.free.length && save.met.lot !== now_.no + 1) {
          const new_ = !save.met.lot; save.met.lot = save.met.lotip = now_.no + 1; touch(); audio.pick(); const names_ = now_.free.map((q) => ITEMS[q].name);
          if (await talk.say('bear', [...(new_ ? ['큰 소식이야! 오늘부터 3일마다 바뀌는 특별전을 열어!', '세상에 하나뿐인 물건을 세 가지씩 들여올 거야. 3일이 지나면 다른 물건으로 바뀌고, 안 팔린 건 한 달쯤 뒤에나 다시 볼 수 있어.'] : ['왔구나! 특별전이 새로 바뀌었어!']), `이번 특별전은 '${now_.name}'! ${now_.say}`, `${josa(names_.join(', '), '이', '가')} 있어. ${now_.last}까지야. 앞으로 ${leftText(now_.left)} 남았어!`], [['lux', '보여 주세요!'], ['later', '조금 이따가']]) === 'lux') { panels.show('buy', 'lux'); return; }
        }
        /* 순무 장사 소식도 캐릭터마다 한 번 */
        if (!save.met['news:turnip'] && !save.met.mole) { save.met['news:turnip'] = 1; touch(); audio.pick(); if (await talk.say('bear', ['참, 소식 들었어? 일요일마다 순무 장수 두둑이 마을에 온대!', '순무를 사 두면 월요일부터 토요일까지 내가 사 줄게. 값은 날마다 오전 오후로 달라지니까, 비쌀 때 가져와!', '두둑은 상점 앞 큰길 아래 장터에 오고, 오늘 값은 상점 왼쪽 시세판에 적혀 있어. 여기서도 보여 줄까?'], [['turnip', '볼래요'], ['later', '조금 이따가']]) === 'turnip') { panels.show('turnip'); return; } }
        const mine = turnip.have(), pick = await talk.say('bear', [first ? '그래서, 뭘 도와줄까?' : '어서 와! 뭘 도와줄까?'], [['buy', '물건 살래요'], ['sell', '팔래요'], ...(mine ? [['turnip', `순무 팔래요 (${mine}개)`]] : []), ...(left || now_.list.length ? [['lux', '명품·특별전 볼래요']] : []), ...present(id), ['chat', '얘기하자'], ['bye', '다음에']]);
        if (pick === 'turnip') { panels.show('turnip'); return; } if (pick === 'sell') { panels.show('sell'); return; } if (pick === 'buy' || pick === 'lux') { panels.show('buy', pick === 'lux' ? 'lux' : 'all'); return; }
        extra(pick, id); if (pick === 'chat') await talk.say('bear', chatOf(id)); return;
      }
      if (id === 'turtle' || id === 'turtle2') {
        /* 새로 생긴 즐길 거리는 캐릭터마다 한 번, 바루가 먼저 알려 줘요 */
        if (id === 'turtle2' && !save.met['news:trims']) {
          save.met['news:trims'] = 1; touch(); audio.pick(); const go = await talk.say(id, ['마침 잘 왔어! 수족관이 새로워졌어!', '긴 의자에 앉아서 물고기를 누르면 누가 데려온 누구인지 알려 줘. 먹이도 줄 수 있는데, 다들 우르르 몰려와!', '그리고 셋이서 솔방울을 모으면 수조에 산호성이나 잠수정 같은 장식도 놓을 수 있어. 한번 볼래?'], [['trim', '장식 볼래요'], ['later', '조금 이따가요']]); if (go === 'trim') { panels.show('trims'); return; }
        }
        const fresh = id === 'turtle' ? gallery.pending().length : 0, pick = await talk.say(id, [first ? '자, 무엇을 할까?' : fresh ? '오호, 그림을 들고 왔구먼! 어디 한번 볼까?' : id === 'turtle' ? '어서 오게나. 천천히 둘러보게.' : '왔구나! 물고기들도 반가워해.'], [...(fresh ? [['art', `그림 감정해 주세요 (${fresh}점)`]] : []), ['give', '기증할래요'], ...(id === 'turtle2' ? [['trim', '수조 꾸미기']] : []), ...present(id), ['chat', '얘기하자'], ['bye', '둘러볼게요']]); if (pick === 'art') await gallery.appraise(); if (pick === 'give') panels.show('donate', r.room); if (pick === 'trim') panels.show('trims', {}); extra(pick, id); if (pick === 'chat') await talk.say(id, chatOf(id)); return;
      }
      if (id === 'hedgehog') {
        const pick = await talk.say(id, [`...솔방울 차 한 잔에 ${TEA.price}개야.`], [['tea', '차 주세요'], ...(tearoom.done() ? [] : [['help', '일손 도울래요']]), ...present(id), ['chat', '얘기하자'], ['bye', '다음에']]); extra(pick, id); if (pick === 'help') { setTimeout(() => tearoom.open(), 80); return; } if (pick === 'chat') await talk.say(id, chatOf(id)); if (pick !== 'tea') return;
        if (save.coins < TEA.price) { audio.nibble(); await talk.say(id, ['...솔방울이 모자라네. 다음에 외상 말고 와.']); return; }
        coins(-TEA.price); save.boost = Date.now() + TEA.sec * 1000; touch(); audio.fanfare(); player.hop(.8, true); bits.burst([pos.x, 2.3, pos.z], 20, ['#FFFDF6', PAPER.yellow], { speed: 2, life: 1.2 }); await talk.say(id, [`...호로록. ${TEA.sec / 60}분 동안 걸음이 빨라질 거야.`]); return;
      }
      if (id === 'owl') {
        const pick = await talk.say(id, [first ? '자, 무엇을 도와줄까?' : skyfire.line() ? `부엉. ${skyfire.line()}` : air.night ? '부엉. 별 보러 왔는가?' : '하암... 낮에는 졸리다네. 그래도 잘 왔네.'], [['look', '망원경 볼래요'], ...present(id), ['chat', '얘기하자'], ['bye', '다음에요']]); if (pick === 'look') setTimeout(lookUp, 90); extra(pick, id); if (pick === 'chat') await talk.say(id, chatOf(id)); return;
      }
      if (id === 'capybara') {
        const pick = await talk.say(id, ['매점이에요오. 목욕하고 나서 하나 어떠세요오?'], [...Object.keys(SPA.menu).map((q) => [q, `${TREATS[q].name} (${SPA.menu[q]}개)`]), ...present(id), ['chat', '얘기하자'], ['bye', '다음에요']]); extra(pick, id); if (pick === 'chat') await talk.say(id, chatOf(id)); if (!SPA.menu[pick]) return;
        if (save.coins < SPA.menu[pick]) { audio.nibble(); await talk.say(id, ['솔방울이 조금 모자라요오. 물은 공짜니까 몸이라도 담그고 가세요오.']); return; } coins(-SPA.menu[pick]); audio.coin(); setTimeout(() => snack(pick), 250); return;
      }
      if (id === 'beaver') {
        const pick = await talk.say(id, [first ? '자, 뭐부터 해 볼까?' : '뚝딱! 어서 와! 뭐 만들래?'], [['plank', '판자를 켤래'], ['paint', '물감을 만들래'], ['dye', '가구를 칠할래'], ...present(id), ['chat', '얘기하자'], ['bye', '다음에']]); if (pick === 'plank' || pick === 'paint') { panels.show('works', pick); return; } if (pick === 'dye') { panels.show('dye'); return; } extra(pick, id); if (pick === 'chat') await talk.say(id, chatOf(id)); return;
      }
      if (!first || XMAS) { const pick = await talk.say(id, first ? any(XMAS_TALK[id]) : chatOf(id), present(id).length ? [...present(id), ['bye', '또 봐!']] : null); extra(pick, id); }
    });
  }

  /* ---------- 마을사무소 ---------- */
  async function officeTalk(n) {
    let next = null;
    await scene_({ x: n.spot.x, z: n.spot.z - .8 }, async () => {
      if (!save.kit) {
        const housed = !!myHouse(); await talk.say('squirrel', housed ? MOVE_IN_LATE : MOVE_IN); save.kit = 1; save.met.squirrel = 1; touch(); audio.fanfare(); player.hop(.9, true); if (!housed) note('tent', '텐트를 받았어요!'); setTimeout(() => note('shovel', '삽을 받았어요!'), 350); setTimeout(() => note('can', '물뿌리개를 받았어요!'), 700); goalStep('office');
        if (housed) return;
        next = await talk.say('squirrel', ['바로 텐트 자리를 골라 볼까요?'], [['house', '지금 고를래요'], ['bye', '둘러보고 올게요']]); if (next === 'bye') await talk.say('squirrel', ['왼쪽 아래 집 짓기 버튼을 누르면 언제든 텐트를 칠 수 있어요!']); return;
      }
      /* 새로 생긴 마을 사업은 캐릭터마다 한 번, 다른 말보다 먼저 알려 줘요 */
      /* 겨울 놀이터 소식 */
      if (!isOpen('winter') && !save.met['news:winter']) {
        save.met['news:winter'] = 1; touch(); n.hop(.9, true); audio.pick(); next = await talk.say('squirrel', ['콩콩! 엄청난 소식이에요!', '섬 왼쪽 바다 건너에 눈 덮인 섬이 하나 있는 거 아세요? 거기에 겨울 놀이터를 만들기로 했어요!', `다리만 놓으면 눈사람도 만들고, 눈썰매도 타고, 얼음낚시도 할 수 있어요. ${ISLAND.coin} ${won(TOWN.winter.cost)}개를 다 같이 모아 볼까요?`], [['west', '설계도 볼래요'], ['later', '조금 이따가요']]); if (next === 'west') return;
      }
      const news = HALLS.filter((f) => TOWN[f].later && !isOpen(f) && !save.met[`news:${f}`]);
      if (news.length) {
        n.hop(.9, true); audio.pick(); const names = news.map((f) => TOWN[f].name).join(', ');
        next = await talk.say('squirrel', ['콩콩! 마침 잘 오셨어요. 새 소식이 있어요!', `새 마을 사업이 생겼어요! ${josa(names, '을', '를')} 지을 수 있게 됐어요.`, '자리를 정하고 다 같이 솔방울을 모으면 문을 열어요. 설계도를 같이 볼까요?'], [['town', '설계도 볼래요'], ['later', '조금 이따가요']]);
        news.forEach((f) => { save.met[`news:${f}`] = 1; }); touch(); if (next === 'town') return;
      }
      /* 은행 기계 소식 */
      if (!save.met['news:atm']) {
        save.met['news:atm'] = 1; touch(); n.hop(.9, true); audio.pick(); next = await talk.say('squirrel', ['콩콩! 사무소에 새 기계가 들어왔어요. 저기 오른쪽 초록색 기계 보이시죠?', `종이섬 은행이에요! ${ISLAND.coin}을 넣어 두면 5일마다 이자가 3%씩 붙어요.`, '친구에게 솔방울을 보낼 수도 있어요. 친구가 섬에 없어도 도착한답니다!', '문을 연 기념으로 통장에 500개를 넣어 두었으니까 꼭 확인해 보세요!'], [['atm', '써 볼래요'], ['later', '조금 이따가요']]); if (next === 'atm') return;
      }
      /* 방 늘리기 소식도 캐릭터마다 한 번. 집이 있는 친구에게만 */
      const own = myHouse(); if (own && !own.temp && !save.met['news:annex'] && !Object.keys(HOME.rooms).some((p) => own.data[p])) {
        save.met['news:annex'] = 1; touch(); n.hop(.9, true); audio.pick(); const two = own.data.lv > 1;
        next = await talk.say('squirrel', ['콩콩! 집을 더 넓힐 수 있게 됐어요!', `지하 비밀방, 유리 온실, 옥상 정원을 하나씩 늘릴 수 있어요.${two ? '' : ' 이층집이 되면 바로 시작할 수 있답니다.'}`, '집 안에 물고기가 사는 수조도 놓을 수 있어요. 곰실 상점의 가구 칸에 있어요!'], [['home', two ? '방 늘릴래요' : '집 키울래요'], ['later', '조금 이따가요']]); if (next === 'home') return;
      }
      if (await book.greet('squirrel')) { next = null; return; }
      const s = stars(); if (s.stars > save.star) { const got = s.stars * 150; await talk.say('squirrel', [`축하해요! 섬 별점이 ${s.stars}개가 됐어요! 콩콩!`, `섬을 가꿔 준 선물로 ${ISLAND.coin} ${got}개를 드릴게요.`]); save.star = s.stars; coins(got); audio.fanfare(); note('coin', `${ISLAND.coin} ${got}개`); player.hop(.9, true); }
      const saving = Object.keys(TOWN).filter((f) => siteOf(f) && !isOpen(f)), f = saving[0], move = ['house', myHouse() ? '이사할래요' : '텐트 칠래요'];
      next = await talk.say('squirrel', [f ? `어서 오세요! ${TOWN[f].name}에 ${ISLAND.coin}이 ${won(TOWN[f].cost - siteOf(f).data.paid)}개 더 필요해요. 무엇을 도와드릴까요?` : '어서 오세요! 무엇을 도와드릴까요?'], [...(myHouse() ? [] : [move]), ['town', '마을 사업 상담'], ['rooms', '주민 방 꾸며 주기'], ['errand', '오늘의 부탁'], ['atm', '저금과 이체'], ...(myHouse() ? [['home', '집과 방 늘리기'], move] : []), ...present('squirrel'), ['chat', '얘기하자'], ['bye', '다음에']]);
      if (next === 'pal' || next === 'parcel') extra(next, 'squirrel'); if (next === 'chat') await talk.say('squirrel', chatOf('squirrel'));
    });
    if (next === 'atm') panels.show('atm', { tab: 'in' }); if (next === 'west') panels.show('town', { tab: 'bridge', f: 'winter' }); if (next === 'house') startMove(); if (next === 'home') panels.show('home'); if (next === 'town') panels.show('town', { tab: 'build' }); if (next === 'errand') panels.show('errand'); if (next === 'rooms') guestroom.open();
  }
  /* 집 자리 고르기, 시설 자리 고르기: 밖으로 나가서 바로 시작해요 */
  const outdoors = (fn) => { panels.close(); if (!save.kit) { audio.nibble(); tip('먼저 다람에게 말을 걸어 입주 신고를 해 주세요'); return; } if (room) leaveRoom(fn); else fn(); };
  function startMove() { outdoors(() => { const h = myHouse(); build.start(places.townPlace, h ? h.x : pos.x, h ? h.z : pos.z + 2, 'home', (t) => t.kind === 'house'); }); }
  function startSite(f) { outdoors(() => { places.townPlace.ask(`site:${f}`); build.start(places.townPlace, pos.x, pos.z + 2, 'home', (t) => t.kind === 'site' && t.data.f === f); }); }
  /* 다리 자리는 강을 따라 골라요 */
  function startSpan(f) { outdoors(() => { places.townPlace.ask(`bridge:${f}`); build.start(places.townPlace, riverX(pos.z), pos.z, 'home', (t) => t.kind === 'bridge' && !t.from && t.data.f === f); }); }
  /* 첫 집은 왼쪽 버튼으로 바로 지어요 (입주 신고를 하기 전에도 돼요) */
  function firstHouse() { if (!free() || myHouse()) return; const go = () => { audio.paper(); build.start(places.firstPlace, pos.x, pos.z - 2, 'home', (t) => t.kind === 'house'); }; if (room) leaveRoom(go); else go(); }
  $('homeBtn').addEventListener('click', firstHouse);
  /* 갇히거나 길을 잃었을 때: 마을사무소 앞으로 */
  function rescue() { panels.close(); if (inSea() && !away) { goal = null; pos.x = 0; pos.z = room.d / 2 - 1.5; audio.pop(); player.hop(.6); return; } if (away) { goal = null; pos.x = away.dock.x; pos.z = away.dock.z; audio.pop(); player.hop(.6); return; } const go = () => { goal = null; pos.x = DOORS.office.x; pos.z = DOORS.office.z + .6; audio.pop(); player.hop(.6); }; if (room) { out.x = DOORS.office.x; out.z = DOORS.office.z + .6; leaveRoom(); } else go(); }

  /* ---------- 시설: 솔방울 보태기 · 들어가기 ---------- */
  async function giveTo(t, n) {
    if (t && t.k === 'bridge') { const r = await fundBridge(t, n); if (!r || r === 'offline') { tip(failText('offline')); return false; } if (r.took) { coins(-r.took); audio.coin(); goalStep('town'); } else tip('방금 다른 친구가 다 채웠어요!'); return true; }
    /* 서버가 실제로 받은 만큼만 내요 (한 번에 많이 내거나, 그사이 다른 친구가 채웠을 때) */
    const was = t ? t.data.paid : world.bridge, r = t ? await giveSite(t, n) : await giveBridge(n); if (r === 'offline' || r === null) { tip(failText('offline')); return false; } const took = Math.min(n, Math.max(0, r - was)); if (!took) { tip('방금 다른 친구가 다 채웠어요!'); return true; } coins(-took); audio.coin(); goalStep('town'); return true;
  }
  /* 다리 공사장과 다 놓은 다리의 이름판 */
  async function spanTalk(t) {
    const f = BRIDGES[t.data.f], names = [...t.data.by].sort((a, b) => b.s - a.s).slice(0, 10).map((q) => `${q.n} ${won(q.s)}개`).join(', ');
    if (spanDone(t)) { await scene_({ x: pos.x, z: t.z }, () => talk.say('다리 이름판', [`${f.name}. ${ISLAND.coin} ${won(f.cost)}개를 모아서 놓았어요.`, `함께 놓은 친구들: ${names}`])); return; }
    await scene_({ x: t.x - 3, z: t.z - .5 }, async () => {
      const left = f.cost - t.data.paid, give = Math.min(left, save.coins), lines = [`${f.name} 공사장이에요. ${ISLAND.coin} ${won(f.cost)}개 가운데 ${won(t.data.paid)}개를 모았어요.`, names ? `지금까지 보탠 친구들: ${names}` : '아직 보탠 친구가 없어요. 첫 번째가 되어 볼까요?'];
      if (!give) { await talk.say('다리 공사장', [...lines, `${ISLAND.coin}을 모아서 다시 와 주세요!`]); return; }
      const pick = await talk.say('다리 공사장', lines, [...[1000, 5000].filter((n) => n < give).map((n) => [String(n), `${won(n)}개 내기`]), ['all', give === left ? `남은 ${won(give)}개 다 내기` : `가진 ${won(give)}개 다 내기`], ['no', '다음에']]); if (pick === 'no') return;
      if (!await giveTo(t, pick === 'all' ? give : Number(pick))) return; const now = world.things.get(t.id); if (!now) return; if (!spanDone(now)) { tip(`고마워요! 이제 ${won(f.cost - now.data.paid)}개 남았어요`); return; }
      focusOn = { x: t.x, z: t.z + 1, far: true }; for (let i = 0; i < 4; i++) setTimeout(() => { audio.knock(); bits.burst([t.x - 2.6 + i * 1.7, 1, t.z], 26, CONFETTI, { speed: 4, life: 1.8 }); }, 300 + i * 180); player.hop(1, true); await wait(1500);
      await talk.say('다리 공사장', [`짜잔! ${josa(f.name, '이', '가')} 놓였어요!`, '이제 여기로도 강을 건널 수 있어요.']);
    });
  }
  async function siteTalk(t) {
    const f = TOWN[t.data.f]; if (f.fixed) { await westTalk(t, f); return; } if (t.data.paid >= f.cost) { goRoom(t.data.f); return; }
    await scene_({ x: t.x, z: t.z + 1 }, async () => {
      const left = f.cost - t.data.paid, give = Math.min(left, save.coins), lines = [`${josa(f.name, '이', '가')} 들어설 자리예요. ${f.note}`, `${ISLAND.coin} ${won(f.cost)}개 가운데 ${won(t.data.paid)}개를 모았어요.`]; if (!give) { await talk.say('공사장', [...lines, `${ISLAND.coin}을 모아서 다시 와 주세요!`]); return; }
      const pick = await talk.say('공사장', lines, [['all', `${won(give)}개 내기`], ...(f.steps || [100]).filter((n) => give >= n * 2).reverse().map((n) => [`n${n}`, `${won(n)}개만 내기`]), ['no', '다음에']]); if (pick === 'no') return; const n = pick === 'all' ? give : Number(pick.slice(1)); if (await giveTo(t, n) && !isOpen(t.data.f)) tip(`고마워요! 이제 ${won(left - n)}개 남았어요`);
    });
  }

  /* 겨울 섬 다리 공사장과 이름판 */
  async function westTalk(t, f) {
    if (t.data.paid >= f.cost) { await scene_({ x: pos.x, z: t.z }, () => talk.say('겨울 섬 다리', [`다 같이 ${ISLAND.coin} ${won(f.cost)}개를 모아서 놓았어요.`, '건너가면 일 년 내내 눈이 오는 겨울 놀이터예요!'])); return; }
    await scene_({ x: pos.x - 1, z: t.z - .5 }, async () => {
      const left = f.cost - t.data.paid, give = Math.min(left, save.coins), lines = [`${f.name} 공사장이에요. ${f.note}`, `${ISLAND.coin} ${won(f.cost)}개 가운데 ${won(t.data.paid)}개를 모았어요.`]; if (!give) { await talk.say('다리 공사장', [...lines, `${ISLAND.coin}을 모아서 다시 와 주세요!`]); return; }
      const pick = await talk.say('다리 공사장', lines, [...f.steps.filter((n) => n < give).map((n) => [String(n), `${won(n)}개 내기`]), ['all', give === left ? `남은 ${won(give)}개 다 내기` : `가진 ${won(give)}개 다 내기`], ['no', '다음에']]); if (pick === 'no') return;
      const n = pick === 'all' ? give : Number(pick); if (!await giveTo(t, n)) return; if (!isOpen('winter')) { tip(`고마워요! 이제 ${won(left - n)}개 남았어요`); return; }
      focusOn = { x: winter.span.r - 5, z: t.z + 1, far: true }; for (let i = 0; i < 5; i++) setTimeout(() => { audio.knock(); bits.burst([winter.span.r - 1 - i * 2.2, 1.2, t.z], 26, CONFETTI, { speed: 4, life: 1.8 }); }, 300 + i * 180); player.hop(1, true); await wait(1600); await talk.say('다리 공사장', ['짜잔! 겨울 섬 다리가 놓였어요!', '눈사람도 만들고, 눈썰매도 타고, 얼음낚시도 하러 가요!']);
    });
  }

  /* ---------- 밭 ---------- */
  let lastSeed = '';
  /* 서리: 다 익은 친구 밭에서 하나씩. 주인 몫은 늘 남아요 */
  async function steal(t, c) {
    const id = t.data.c, name = ITEMS[id].name, shy = tricks.quiet(t); if (shy) { audio.nibble(); tip(shy === 'me' ? '내가 "장난 안 받기"를 켜 두어서 서리도 할 수 없어요' : `${t.n}님은 "장난 안 받기"를 켜 두었어요. 서리는 참아요`, 4200); return; } if (!c.steal) { tip(`이미 서리한 자국이 있어요. 나머지는 ${t.n}님 몫이에요`); return; } if (!roomFor(id)) { bagFull(); return; }
    let pick = null; await scene_({ x: t.x, z: t.z }, async () => { pick = await talk.say(`${t.n}네 밭`, [`${c.rich ? '풍작이에요! ' : ''}${josa(name, '이', '가')} 잘 익었어요. 몰래 하나 서리할까요?`], [['yes', '하나만 서리하기'], ['no', '참기']]); }); if (pick !== 'yes') return;
    const now = world.things.get(t.id), k = now && now.data.c === id ? cropOf(now.data) : null; if (!k || !k.steal) { audio.nibble(); tip('한발 늦었어요! 벌써 없어졌어요'); return; }
    const r = await edit({ op: 'steal', id: t.id }); if (r !== 'ok') { audio.nibble(); tip(r === 'no' ? '한발 늦었어요! 벌써 없어졌어요' : failText(r)); return; }
    collect(id); player.hop(.7, true); bits.burst([t.x, .6, t.z], 14, ['#B07B4F', '#7CCB6A'], { speed: 2, life: .9 }); live.send('steal', { o: t.o, i: id }); tricks.crop(t, id); tip(`쉿! ${josa(name, '을', '를')} 하나 서리했어요${k.steal > 1 ? '. 풍작이라 하나 더 할 수 있어요' : ''}`);
  }
  /* 이어진 밭: 같은 친구의 밭이 옆으로 붙어 있는 만큼. 심기, 물 주기, 거두기를 한꺼번에 해요 (가까운 칸부터) */
  function patchOf(t) {
    const all = [...world.things.values()].filter((f) => f.k === 'field' && f.o === t.o && !f.temp), seen = new Set([t]), list = [t]; for (const a of list) all.forEach((b) => { if (!seen.has(b) && Math.abs(a.x - b.x) + Math.abs(a.z - b.z) < 1.1) { seen.add(b); list.push(b); } }); return list;
  }
  const sprinkleOn = (f, n = 18) => { for (let i = 0; i < n; i++) bits.add([f.x + (Math.random() - .5) * .9, 1.5, f.z + (Math.random() - .5) * .7], [(Math.random() - .5) * .6, 0, 0], ['#8ACBF1', '#DDF2FC'][i % 2], { life: .8, size: .9, gravity: 6 }); };
  const namesOf = (o) => Object.entries(o).map(([id, n]) => `${ITEMS[id].name} ${n}개`).join(', ');
  async function fieldWork(t) {
    if (!t) return; const c = cropOf(t.data), mine = t.o === me.id, at = [t.x, .6, t.z], patch = patchOf(t);
    if (!c) {
      if (!mine) { tip(`${t.n}님의 밭이에요`); return; } const bag = Object.keys(save.stash).filter((id) => ITEMS[id] && ITEMS[id].kind === 'seed'); if (!bag.length) { audio.nibble(); tip('씨앗이 없어요! 곰실 상점에서 사 오세요'); return; }
      const grow = (id) => CROPS[ITEMS[id].crop].sec, empty = patch.filter((f) => !cropOf(f.data)), max = (id) => Math.min(empty.length, countOf(id)); let seed = bag.length === 1 ? bag[0] : '', n = 1; bag.sort((a, b) => (b === lastSeed) - (a === lastSeed) || grow(a) - grow(b));
      if (!seed || max(seed) > 1) await scene_({ x: t.x, z: t.z }, async () => {
        if (!seed) seed = await talk.say('밭', ['어떤 씨앗을 심을까요?'], [...bag.map((id) => [id, `${ITEMS[id].name.replace(' 씨앗', '')} ${spanText(grow(id))} (${countOf(id)})`]), ['no', '다음에']]); if (!seed || seed === 'no' || max(seed) < 2) return;
        const many = await talk.say('밭', [`이어진 빈 밭이 ${empty.length}칸이에요. ${ITEMS[seed].name}은 ${countOf(seed)}개 있어요.`], [['all', `${max(seed)}칸에 모두 심기`], ['one', '이 한 칸만'], ['no', '다음에']]); if (many === 'all') n = max(seed); else if (many !== 'one') seed = 'no';
      }); if (!seed || seed === 'no') return;
      lastSeed = seed; const list = empty.slice(0, n); if (!spend(seed, list.length)) return; audio.pop(); player.hop(.35); list.forEach((f) => bits.burst([f.x, .6, f.z], list.length > 6 ? 5 : 10, ['#B07B4F', '#7CCB6A'], { speed: 1.6, life: .8 }));
      const res = await Promise.all(list.map((f) => edit({ op: 'sow', id: f.id, c: ITEMS[seed].crop }))), ok = res.filter((r) => r === 'ok').length; for (let i = ok; i < list.length; i++) addItem(seed); if (ok) goalStep('farm'); if (ok < list.length) tip(ok ? `${ok}칸에 심었어요. ${list.length - ok}칸은 심지 못해서 씨앗을 돌려받았어요` : failText(res.find((r) => r !== 'ok'))); else if (ok > 1) tip(`${ok}칸에 ${josa(ITEMS[ITEMS[seed].crop].name, '을', '를')} 심었어요! 물을 주면 더 빨리 자라요`); else if (ok && grow(seed) >= 3600) tip(`${josa(ITEMS[ITEMS[seed].crop].name, '을', '를')} 심었어요! ${spanText(grow(seed))} 뒤에 만나요. 물을 주면 절반만 기다리면 돼요`, 4600); return;
    }
    if (c.ripe) {
      if (!mine) { await steal(t, c); return; }
      /* 가방에 들어갈 만큼만 거둬요 */
      let empty = slots() - save.bag.length; const left = {}, fits = (id, n) => { if (!(id in left)) left[id] = save.bag.reduce((s, b) => s + (b.id === id ? Math.max(0, BAG.stack - b.n) : 0), 0); while (left[id] < n && empty > 0) { empty--; left[id] += BAG.stack; } if (left[id] < n) return false; left[id] -= n; return true; };
      const ripe = patch.map((f) => ({ f, c: cropOf(f.data), id: f.data.c, by: f.data.s })).filter((q) => q.c && q.c.ripe), list = ripe.filter((q) => fits(q.id, q.c.n)); if (!list.length) { bagFull(); return; }
      const res = await Promise.all(list.map((q) => edit({ op: 'reap', id: q.f.id }))), got = list.filter((q, i) => res[i] === 'ok'); if (!got.length) { tip(failText(res[0])); return; }
      const sum = {}, rich = got.filter((q) => q.c.rich).length, by = got.flatMap((q) => q.by); got.forEach((q) => { sum[q.id] = (sum[q.id] || 0) + q.c.n; bits.burst([q.f.x, .6, q.f.z], got.length > 6 ? 8 : 18, [PAPER.yellow, '#7CCB6A', '#FFFDF6'], { speed: 2.4, life: 1.1 }); });
      Object.entries(sum).forEach(([id, n]) => { let first = false; for (let i = 0; i < n; i++) { const g = gain(id); if (g && g.fresh) first = true; } note(id, first ? `${ITEMS[id].name} 새로 발견!` : `${ITEMS[id].name} ${n}개`); }); audio.pop(); player.hop(.6); if (rich) audio.fanfare(); else audio.pick();
      tip(`${rich ? (got.length > 1 ? `풍작이 ${rich}칸이에요! ` : '풍작이에요! ') : ''}${namesOf(sum)}를 거뒀어요${by.length ? `. ${josa([...new Set(by)].join(', '), '이', '가')} ${by.length}개 서리해 갔어요!` : ''}${list.length < ripe.length ? `. 가방이 꽉 차서 ${ripe.length - list.length}칸은 남겨 뒀어요` : ''}`, by.length || list.length < ripe.length ? 4600 : 3200); return;
    }
    if (!t.data.w) {
      if (!save.kit) { tip('물뿌리개가 필요해요! 마을사무소에서 입주 신고를 하면 받을 수 있어요'); return; } const dry = patch.filter((f) => { const q = cropOf(f.data); return q && !q.ripe && !f.data.w; }); audio.splash(); player.hop(.3); dry.forEach((f) => sprinkleOn(f, dry.length > 6 ? 8 : 18));
      const res = await Promise.all(dry.map((f) => edit({ op: 'water', id: f.id }))), ok = res.filter((r) => r === 'ok').length; if (!ok) { tip(failText(res[0])); return; } if (!mine) { coins(10 * ok); note('coin', `${ISLAND.coin} ${10 * ok}개`); tip(`${t.n}님의 밭${ok > 1 ? ` ${ok}칸` : ''}에 물을 줬어요. 풍작이 될 확률이 많이 올랐어요!`); return; }
      if (ok > 1) { tip(`이어진 밭 ${ok}칸에 물을 줬어요! 더 빨리 자라요`); return; }
    }
    const k = cropOf((world.things.get(t.id) || t).data); if (k) tip(`${ITEMS[t.data.c].name} 자라는 중! ${k.left > 60 ? spanText(k.left) : `${Math.ceil(k.left)}초`} 남았어요`);
  }

  /* ---------- 우리 집 · 놀러 가기 ---------- */
  async function homeTalk(t) {
    if (t.o !== me.id) { enterHome(t); return; } let pick = null;
    await scene_({ x: t.x, z: t.z + 1 }, async () => { pick = await talk.say('우리 집', ['무엇을 할까요?'], [['in', '들어가기'], ['deco', '인테리어 바꾸기'], ['face', '집 외관 바꾸기'], ['home', '집과 방 늘리기'], ['move', '이사하기'], ['no', '다음에']]); });
    if (pick === 'in') enterHome(t); if (pick === 'deco') interior('paper'); if (pick === 'face') exterior(); if (pick === 'home') panels.show('home'); if (pick === 'move') startMove();
  }
  /* 인테리어 바꾸기: 어디에 있든 우리 집 안으로 들어가서 바로 시작해요. 나올 때는 집 앞으로 나와요 */
  function interior(tab, first, once) {
    const h = myHouse(), id = h && `home:${me.id}`, go = () => { audio.paper(); build.start(places.homePlace, 0, 0, tab, first, once); }; if (!h) { audio.nibble(); tip('먼저 텐트를 쳐 주세요'); return; }
    if (room && room.homeOwner === me.id) { go(); return; } const far = !!room; goRoom(id, () => { if (far) { const p = homeFront(h); if (p) { out.x = p.x; out.z = p.z; } } go(); });
  }
  /* 외관 바꾸기: 밖으로 나가서 우리 집을 보면서 골라요 */
  function exterior(tab) {
    if (!myHouse()) { audio.nibble(); tip('먼저 텐트를 쳐 주세요'); return; }
    const go = () => { const c = places.facePlace.center; audio.paper(); build.start(places.facePlace, c.x, c.z, tab || places.facePlace.tabs[0]); }; if (room) leaveRoom(go); else go();
  }
  const homeFront = (h) => [[0, 2.5], [2.6, 1.8], [-2.6, 1.8], [0, 3.4], [0, -2.6]].map(([dx, dz]) => ({ x: h.x + dx, z: h.z + dz })).find((p) => walkable(p.x, p.z));
  $('roomBtn').addEventListener('click', () => { if (!free()) return; if (guestroom.own) guestroom.decorate(); else if (room && room.homeOwner === me.id) interior('paper'); });
  /* 집을 놓으면 그 앞에 서요 */
  function onHouse(first) {
    const h = myHouse(); if (!h) return; const p = homeFront(h); if (p) { pos.x = p.x; pos.z = p.z; }
    audio.fanfare(); player.hop(1, true); goalStep('home'); setTimeout(() => tip(first ? (save.kit ? '텐트를 쳤어요! 이제 안에 들어가고, 색도 바꿀 수 있어요' : '텐트를 쳤어요! 마을사무소에서 입주 신고를 하면 삽과 물뿌리개도 줘요') : '이사 완료! 새 자리가 마음에 드나요?', 4600), first ? 4600 : 300);
  }

  /* ---------- 다리 놓기 ---------- */
  let opening = false;
  const bridgeTalk = () => scene_({ x: PLACE.bridge.x - 2.5, z: 3 }, async () => {
    const left = BRIDGE_COST - world.bridge, give = Math.min(left, save.coins);
    const lines = [`섬 친구들이 다 같이 ${ISLAND.coin} ${won(BRIDGE_COST)}개를 모으면 다리가 놓여요. 지금까지 ${won(world.bridge)}개 모았어요.`];
    if (!give) { await talk.say('다리 공사장', [...lines, `${ISLAND.coin}을 모아서 다시 와 주세요!`]); return; }
    const pick = await talk.say('다리 공사장', lines, [['all', `${won(give)}개 내기`], ...(give > 200 ? [['some', '100개만 내기']] : []), ['no', '다음에']]);
    if (pick === 'no') return;
    const n = pick === 'all' ? give : 100; opening = true; const r = await giveBridge(n); if (r === 'offline') { opening = false; tip('지금은 연결이 안 돼요. 잠시 뒤에 다시 해 주세요'); return; }
    coins(-n); audio.coin(); goalStep('town'); drawGoal();
    if (!bridgeBuilt()) { opening = false; tip(`고마워요! 이제 ${won(BRIDGE_COST - world.bridge)}개 남았어요`); return; }
    focusOn = { x: PLACE.bridge.x, z: 4, far: true };
    await wait(500); land.bridge.set(true); opening = false; const b = land.bridge.built; audio.fanfare();
    for (let i = 0; i < 4; i++) setTimeout(() => { audio.knock(); bits.burst([PLACE.bridge.x - 2.5 + i * 1.7, 1, 3], 26, CONFETTI, { speed: 4, life: 1.8 }); }, i * 180);
    await tween(reduceMotion ? .05 : .9, (t) => { b.scale.y = Math.max(.02, 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2)); }); b.scale.y = 1; player.hop(1, true);
    await talk.say('다리 공사장', ['짜잔! 동쪽 다리가 놓였어요!', '이제 꽃들판으로 건너갈 수 있어요.']); goalStep('bridge');
  });

  /* ---------- 비행기: 이벤트 섬(생일 마을)으로 ---------- */
  const planeTalk = async () => {
    const T = TRIPS[tripToday()], on = tripOpen(); let to = null;
    await scene_({ x: 2.4, z: 28 }, async () => {
      const pick = await talk.say('설아호', [`어디로 날아갈까요? 오늘의 탐험 섬은 ${T.name}, ${josa(T.text, '이에요', '예요')}.`], [['trip', on ? '하던 탐험 이어 하기' : `탐험 섬 가기 (${won(TRIP.cost)}개)`], ['village', EVENT_ISLAND.name], ['no', '아직이요']]);
      if (pick === 'village') { to = pick; return; } if (pick !== 'trip') return; if (on) { to = pick; return; }
      if (!save.kit) { await talk.say('설아호', ['탐험하려면 삽이 있어야 해요. 마을사무소에서 다람에게 입주 신고를 먼저 해 주세요!']); return; }
      if (save.coins < TRIP.cost) { await talk.say('설아호', [`기름값으로 ${ISLAND.coin} ${won(TRIP.cost)}개가 들어요. 지금은 ${won(save.coins)}개라서 ${won(TRIP.cost - save.coins)}개가 모자라요.`]); return; }
      if (await talk.say('설아호', [`${T.name}에는 귀한 것이 많고, 어딘가에 보물 상자도 하나 숨어 있어요.`, `${ISLAND.coin} ${won(TRIP.cost)}개를 내고 떠날까요? 돌아올 때는 공짜예요.`], [['yes', '출발!'], ['no', '다음에요']]) === 'yes') to = pick;
    });
    if (to === 'trip') { if (!tripOpen()) { coins(-TRIP.cost); save.met.td = dayNo(); save.met.tm = 0; save.met.trips = (save.met.trips || 0) + 1; touch(); flush(); } sail(`trip:${tripToday()}`, `${T.name}으로 가는 중...`); } else if (to) toVillage();
  };
  /* 비행기를 타고 날아가서, 막이 닫힌 동안 섬을 바꾸고 물 위로 미끄러져 들어가요 */
  const LENT = [hemi, sun, sun.target, land.heaven.dome, land.heaven.group, ...land.water.parts, plane.root];
  async function sail(id, text) {
    if (busy || leaving) return; busy = leaving = true; release(); near = null; drawPrompt(); document.body.classList.add('on-cover'); focusOn = followPlane(plane, plane.root.position.z - 1.5);
    await takeOff({ plane, player, tween, audio, bits, text }); focusOn = null; enterRoom(id); camSpeed = 7;
    const [x, , z] = dockAt(), glide = tween(reduceMotion ? .1 : 2.6, (t) => { const q = 1 - (1 - t) ** 2.4; plane.root.position.set(x + (1 - q) * 17, WATER, z + (1 - q) * 1.6); plane.root.rotation.set(0, -Math.PI / 2 * (1 + smooth(q * 2 - 1)), 0); plane.prop.rotation.z += .4 * (1 - t); player.root.position.copy(seatAt()); player.body.rotation.set(0, 0, 0); });
    liftCurtain(); await glide; restPlane(); leaving = false; await hopOff(); busy = false; document.body.classList.remove('on-cover');
    if (away) tip(`${away.name}에 도착했어요! 귀한 것들과 보물 상자를 찾아보세요`, 4600); else tip('종이섬에 돌아왔어요! 탐험은 즐거웠나요?', 3600);
  }
  const goHome = async () => {
    let go = null; await scene_({ x: away.dock.x + 2.4, z: away.dock.z - 1 }, async () => { const n = away.left() + (away.found() ? 0 : 1); go = await talk.say('설아호', [...(away.found() ? [] : ['잠깐, 보물 상자를 아직 못 찾았어요!']), n ? `둘러볼 곳이 ${n}군데 남았어요. 종이섬으로 돌아갈까요?` : '이 섬을 샅샅이 뒤졌네요! 종이섬으로 돌아갈까요?'], [['go', '돌아갈래요'], ['no', '더 둘러볼래요']]); });
    if (go !== 'go') return; save.met.td = 0; touch(); sail(null, '종이섬으로 돌아가는 중...');
  };
  /* 보물 상자: 그 섬에 처음 갔을 때는 기념품, 그다음부터는 귀한 것 두 가지 */
  async function treasure(T, at) {
    const key = `tg:${T.gift}`, first = !save.met[key], got = first ? [T.gift] : [lucky(T.rare), lucky(T.rare)]; if (!first && !(roomFor(got[0]) && roomFor(got[1]))) { bagFull(); return false; }
    if (first) save.met[key] = 1; got.forEach((id) => { if (first) { gain(id); note(id, `${ITEMS[id].name} 새로 발견!`); } else collect(id); });
    audio.fanfare(); player.hop(1.1, true); bits.burst([at.x, 1.4, at.z], 60, CONFETTI, { speed: 4, up: 4, life: 1.8 }); tip(first ? `보물 상자에서 ${josa(ITEMS[got[0]].name, '이', '가')} 나왔어요! 집이나 마을에 꾸밀 수 있어요` : '보물 상자에서 귀한 것이 두 개나 나왔어요!', 5000); touch(); return true;
  }
  const makeTrip = (id) => createTrip(id, { bits, still: reduceMotion, moods: MOODS, labels: OPEN_LABEL, lucky, openUp, collect(item) { if (!collect(item)) return false; player.hop(.35); return true; }, treasure, goHome, onTake() { touch(); drawGoal(); } });
  /* ---------- 바다 나라: 바닷가의 거북이 등에 업혀 내려가요 (sea.js 마을과 용궁, seastory.js 이야기, dive.js 내려가는 장면) ---------- */
  const turtle = makeTurtle(), inSea = () => !!(room && room.sea); let gait = 'rest', riding = false, covered = false;
  const story = createSeaStory({ talk, scene_, audio, bits, coins, gain, note, tip, panels, pos, confetti: CONFETTI, player: () => player, onGoal: drawGoal });
  const seaEnv = { bits, still: reduceMotion, few: touchDevice, audio, cast, pos, turtle, time: () => clock, finds: SEA_FINDS, meet: story.meet, table: story.table, riding: () => riding, dark: () => moodName === 'dusk', speaker: () => (talk.open && $('talkNext').hidden ? $('talkName').textContent : ''), enter: () => goRoom('sea:palace'), ride: bubbleUp, onTake() { touch(); drawGoal(); },
    find(item) { if (!collect(item)) return false; player.hop(.35); return true; }, async board() { let go = false; await scene_({ x: SEAT.turtle.x + 1, z: SEAT.turtle.z }, async () => { go = await story.back(); }); if (go) voyage(false); } };
  const bellyEnv = { ...seaEnv, prize: story.prize, sneeze, giggle: () => audio.giggle(), hop: () => player.hop(.5), out: () => goRoom('sea:town', null, true), busy: () => busy || leaving || panels.open, friends: () => (social ? social.list.filter((p) => p.room === 'sea:whale').length : 0), dig(i, item, relic) { if (!collect(relic ? scarce(FINDS.oldbox) : item)) return false; player.hop(.35); return true; } };
  const makeSea = (id) => (id === 'sea:palace' ? createPalace(seaEnv) : id === 'sea:whale' ? createBelly(bellyEnv) : createSea(seaEnv));
  const turtleTalk = async () => { let go = false; await scene_({ x: SHORE.x + 1.6, z: SHORE.z }, async () => { go = await story.invite(); }); if (go) voyage(true); };
  const backAt = () => { turtle.root.updateMatrixWorld(true); return turtle.seat.getWorldPosition(new THREE.Vector3()); };
  /* 등에 폴짝 업히고, 폴짝 내려요 */
  async function climb(up) {
    const from = up ? player.root.position.clone() : backAt(); audio.pop(); hopping = true; if (!up) riding = false;
    await tween(.7, (t) => { const q = smooth(t), to = up ? backAt() : { x: pos.x, y: floorY(pos.x, pos.z), z: pos.z }; player.root.position.set(from.x + (to.x - from.x) * q, from.y + (to.y - from.y) * q + Math.sin(t * Math.PI) * 1.4, from.z + (to.z - from.z) * q); if (!up) player.body.rotation.y = t * 6.283; });
    hopping = false; riding = up; player.body.rotation.set(0, 0, 0); audio.step(false); footY = player.root.position.y;
  }
  /* 거북이를 여기서 저기로 (등에 탄 채로). a, b: [x, y, z, 보는 쪽] */
  const paddle = (sec, a, b, ease = smooth, leap = 0) => tween(reduceMotion ? .05 : sec, (t) => { const q = ease(t), m = (i) => a[i] + (b[i] - a[i]) * q; turtle.root.position.set(m(0), m(1) + Math.sin(t * Math.PI) * leap, m(2)); turtle.root.rotation.y = m(3); });
  async function voyage(down) {
    if (busy || leaving) return; busy = leaving = true; release(); near = null; drawPrompt(); document.body.classList.add('on-cover');
    const p = turtle.root.position, rest = [SHORE.x, groundY(SHORE.x, SHORE.z), SHORE.z, 0], brink = [SHORE.x - .5, rest[1], SHORE.z + 1.5, -1.9], deep = [SHORE.x - 2.6, WATER - .55, SHORE.z + 7.6, -1.9], ashore = (a) => [...a.slice(0, 3), 1.25], line = (t) => t, plop = () => { audio.splash(); bits.burst([deep[0], WATER + .6, deep[2]], 46, ['#FFFFFF', '#DCEBFF', '#B2D0F7'], { speed: 4, up: 4.4, life: 1.2 }); }, T = [SEAT.turtle.x, .38, SEAT.turtle.z, 0], follow = { far: true, get x() { return p.x; }, get z() { return p.z + 1; }, get up() { return Math.max(0, p.y * .85); } };
    focusOn = follow; await climb(true);
    if (down) { gait = 'walk'; await paddle(1.3, rest, brink); gait = 'swim'; audio.pop(); await paddle(.95, brink, deep, line, 1.9); plop(); save.met.sea = (save.met.sea || 0) + 1; touch(); }
    else { gait = 'swim'; audio.bubble(); await paddle(1.3, T, [T[0] + 3.4, 4.6, T[2], .2], (t) => t * t); }
    const arrive = await dive({ down, rider: CAST[save.who].src, audio, still: reduceMotion, text: down ? '바다 나라로 내려가는 중...' : '육지로 올라가는 중...', fish: ['clownfish', 'bluetang', 'butterflyfish', 'mackerel', 'seahorse'].filter((id) => ITEMS[id]),
      async during() {
        covered = true; if (!down) { out.x = SHORE.dock.x; out.z = SHORE.dock.z; } enterRoom(down ? 'sea:town' : null); (room ? room.scene : scene).add(turtle.root); audio.song(down ? SEA_TUNE : ''); drawGoal();
        if (down) { p.set(T[0] - 9, 8, T[2] - .6); turtle.root.rotation.y = 0; } else { p.set(deep[0], deep[1], deep[2]); turtle.root.rotation.y = 1.25; } focusOn = follow; cameraFor(focusOn, 1.1, true); eye.copy(wantEye); look.copy(wantLook); moveCamera(0); player.root.position.copy(backAt()); renderer.render(room ? room.scene : scene, camera);
      } });
    covered = false; if (down) await paddle(2.6, [T[0] - 9, 8, T[2] - .6, 0], T, (t) => 1 - (1 - t) ** 2.2); else { await wait(300); plop(); await paddle(1, ashore(deep), ashore(brink), line, 2.2); audio.step(false); gait = 'walk'; await paddle(1.1, ashore(brink), rest); }
    gait = 'rest'; await climb(false); await arrive.done; focusOn = null; busy = leaving = false; document.body.classList.remove('on-cover'); drawGoal(); canvasEl.focus({ preventScroll: true });
    tip(!down ? '육지에 돌아왔어요! 별주부는 늘 여기서 기다려요' : save.met.sk ? '바다 나라에 도착했어요!' : '바다 나라에 도착했어요! 길을 따라 올라가면 용궁이 있어요', 4600); flush();
  }
  /* 물방울 타기: 커다란 물방울 속에 들어가 둥실 떠올랐다가 내려와요 */
  async function bubbleUp(v) {
    if (busy) return; busy = true; release(); hopping = true; const from = player.root.position.clone(), ball = new THREE.Mesh(new THREE.SphereGeometry(1.45, 26, 18), new THREE.MeshBasicMaterial({ color: '#E8FBFF', transparent: true, opacity: .34, depthWrite: false })); ball.renderOrder = 7; ball.frustumCulled = false; (room ? room.scene : scene).add(ball);
    const f = focusOn = { x: v.x, z: v.z + 1, up: 0, far: true }; audio.bubble(); let next = .6;
    await tween(reduceMotion ? 1 : 4.2, (t) => { const q = smooth(t * 5), b = smooth((t - .8) * 5), y = Math.sin(Math.PI * Math.min(1, t * 1.02)) ** .7 * 4.4, x = v.x + (from.x - v.x) * (1 - q + b) + Math.sin(t * 9) * .5 * q * (1 - b), z = v.z + .5 + (from.z - v.z - .5) * (1 - q + b); player.root.position.set(x, from.y + y, z); player.body.rotation.z = Math.sin(t * 11) * .12 * (1 - b); ball.position.set(x, from.y + y + 1, z); ball.scale.set(q * (1 + Math.sin(t * 30) * .03), q * (1 - Math.sin(t * 30) * .03), q); f.up = y * .7; if (t > next) { next += .15; audio.bubble(); } });
    ball.removeFromParent(); ball.geometry.dispose(); ball.material.dispose(); hopping = false; busy = false; focusOn = null; player.body.rotation.set(0, 0, 0); audio.pop(); bits.burst([pos.x, 1.4, pos.z], 34, ['#FFFFFF', '#CFF3F8', '#A9E3EE'], { speed: 3, up: 2.4, gravity: -.1, life: 1.5 }); player.hop(.5);
  }
  /* ---------- 고래 꿀꺽이: 소라 나팔을 불면 삼켜지고(gulp.js), 배 속(belly.js)에서 간질이면 재채기로 본섬까지 날아가요 ---------- */
  seaEnv.horn = async () => { let go = false; await scene_({ x: SEAT.horn.x, z: SEAT.horn.z - 1.4 }, async () => { go = await story.horn(); }); if (go) swallow(); };
  const offstage = (on) => { busy = leaving = on; if (on) { release(); near = null; drawPrompt(); } document.body.classList.toggle('on-cover', on); };
  async function swallow() {
    if (busy || leaving || !away || !away.whale) return; offstage(true); const sea = away, whale = makeGulper(), S = 1.25, P = SEAT.horn, from = player.root.position.clone(), high = 4.3; let open = 0;
    focusOn = { x: P.x - .5, z: P.z + 1.5, up: 1.7, far: true, zoom: aspect < .8 ? 1.5 : 1.38 }; audio.horn(); player.hop(.5); const toot = () => bits.burst([P.x + 1.3, 1.7, P.z - 1.2], 16, ['#FFFFFF', '#CFF3F8', '#FFE27A'], { speed: 2.6, up: 1.6, gravity: -.3, life: 1.5 }); toot(); await wait(reduceMotion ? 200 : 1000); toot(); await wait(reduceMotion ? 100 : 700);
    sea.whale.visible = false; whale.root.scale.setScalar(S); sea.scene.add(whale.root); audio.bubble(); const swim = (x, y) => { whale.root.position.set(P.x + x, y, P.z); whale.update(clock, open); }, float = (q, t) => { player.root.position.set(from.x + (P.x - from.x) * q, from.y + (high - from.y) * q + Math.sin(t * 9) * .12 * q, from.z + (P.z - from.z) * q); player.body.rotation.z = Math.sin(t * 8) * .25 * q; };
    /* 빨려 드는 물방울 */
    const suck = () => { const a = Math.random() * 6.283, r = 2 + Math.random() * 4, m = [whale.root.position.x + 6.2, whale.root.position.y - .7, P.z]; bits.add([m[0] + 2 + Math.cos(a) * r, m[1] + Math.sin(a) * r * .8, m[2] + (Math.random() - .5) * 2], [-Math.cos(a) * r * 1.6 - 3, -Math.sin(a) * r * 1.4, 0], Math.random() < .5 ? '#FFFFFF' : '#CFF3F8', { life: .8, size: .9, gravity: 0, drag: .2 }); };
    await tween(reduceMotion ? .2 : 2.3, (t) => { const q = smooth(t); open = smooth((t - .5) * 2); swim(-36 + q * 23, 9 - q * 3.9); float(smooth((t - .45) * 1.8), t * 2.3); if (t > .55) suck(); }); audio.blow();
    await tween(reduceMotion ? .2 : .62, (t) => { const q = t * t; swim(-13 + q * 11.4, 5.1 - q * .1); float(1, 2.3 + t * .6); suck(); }); player.root.scale.setScalar(.001); audio.boom(); bits.burst([P.x + 7.2, high + .3, P.z + .8], 40, ['#FFFFFF', '#CFF3F8', '#A9E3EE'], { speed: 3.4, up: 1.4, gravity: -.3, life: 1.4 });
    await tween(reduceMotion ? .05 : .5, (t) => { open = 1 - smooth(t * 3); whale.root.scale.set(S * (1 + Math.sin(t * 9.4) * .04), S * (1 - Math.sin(t * 9.4) * .05), S); swim(-1.6 + t * .8, 5); }); const away_ = tween(1.2, (t) => swim(-.8 + t * t * 14, 5 + t * t * 2));
    const arrive = await gulp({ rider: CAST[save.who].src, text: '꿀꺽이가 꿀꺽!', audio, still: reduceMotion, things: ['boot', 'clownfish', 'conch', 'seaglass', 'starfish', 'apple'].filter((id) => ITEMS[id]), async during() { await away_; covered = true; whale.root.removeFromParent(); whale.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); sea.whale.visible = true; save.met.wh = (save.met.wh || 0) + 1; touch(); enterRoom('sea:whale'); pos.x = 0; pos.z = 3.4; focusOn = null; player.root.scale.setScalar(1); player.root.position.set(0, 3, 8.4); moveCamera(0); cameraFor(pos, zoom); eye.copy(wantEye); look.copy(wantLook); moveCamera(0); renderer.render(room.scene, camera); drawGoal(); } });
    covered = false; await tween(reduceMotion ? .1 : .9, (t) => { player.root.position.set(0, 3 * (1 - t) + floorY(0, pos.z) * t + Math.sin(t * Math.PI) * 1.5, 8.4 + (pos.z - 8.4) * t); player.body.rotation.z = (1 - t) * 9.4; }); footY = player.root.position.y; player.body.rotation.set(0, 0, 0); audio.step(false); bits.burst([0, .4, pos.z], 20, ['#FFC9D2', '#FFFDF6'], { speed: 2.4, life: 1 }); await arrive.done; offstage(false); drawGoal(); canvasEl.focus({ preventScroll: true }); flush();
    await story.swallowed(); if (room && room.ship && !room.left() && !save.met[`wg:${room.ship.id}`]) story.prize(room.ship); else if (save.met.wh < 3) tip(`꿈틀거리는 곳을 찾아가서 간질여 보세요!${room.left && room.left() ? ' 물건 더미도 뒤질 수 있어요' : ''}`, 5600);
  }
  /* 재채기! power(0~1)만큼 높이 날아서 본섬 광장에 내려와요. 솔방울은 하루에 한 번 */
  const LANDING = { x: 0, z: 10.5 };
  async function sneeze(belly) {
    if (busy || leaving) return; offstage(true); const hole = belly.hole, from = player.root.position.clone(); focusOn = { x: hole.x, z: hole.z - 3.4, zoom: .78 }; audio.blow();
    await tween(reduceMotion ? .2 : 1.1, (t) => { const q = smooth(t); player.root.position.set(from.x + (hole.x - from.x) * q, from.y + (1.7 - from.y) * q + Math.sin(t * Math.PI) * .9, from.z + (hole.z - from.z) * q); player.body.rotation.y = q * 6.283; }); player.body.rotation.set(0, 0, 0);
    const power = await belly.breathe((v) => { player.root.position.y = 1.7 - v * .75; player.body.rotation.z = Math.sin(clock * 22) * v * .1; }), height = Math.round(120 + 879 * power ** 1.5), best = save.met.wb || 0, record = height > best; audio.sneeze(); belly.jolt(); bits.burst([hole.x, 1, hole.z], 60, ['#FFFFFF', '#CFF3F8', '#A9E3EE'], { speed: 4, up: 7, gravity: 3, life: 1.3 });
    await tween(reduceMotion ? .1 : .45, (t) => { player.root.position.y = .95 + t * t * 13; player.body.rotation.y = t * 12; }); if (record) save.met.wb = height;
    const arrive = await spout({ rider: CAST[save.who].src, height, text: '에취! 물줄기를 타고 슝~', cheer: record && best ? `${height} m! 최고 기록이에요!` : `${height} m까지 날았어요!`, audio, still: reduceMotion, dark: moodName === 'dusk', async during() { covered = true; scene.add(turtle.root); turtle.root.position.set(SHORE.x, groundY(SHORE.x, SHORE.z), SHORE.z); turtle.root.rotation.y = 0; gait = 'rest'; out.x = LANDING.x; out.z = LANDING.z; enterRoom(null); const free_ = walk.escape(pos.x, pos.z); if (free_) { pos.x = free_.x; pos.z = free_.z; } audio.song(''); focusOn = null; drawGoal(); player.root.position.set(pos.x, 15, pos.z); player.body.rotation.set(0, 0, 0); cameraFor(pos, zoom); eye.copy(wantEye); look.copy(wantLook); moveCamera(0); renderer.render(scene, camera); } });
    covered = false; const k = new Kit(); k.cone(1.25, .62, '#E8685C', { p: [0, 2.3, 0], n: 10 }).stick([0, .9, 0], [0, 3, 0], .035, '#8C5A3A', { n: 6 }).ball(.07, '#FFFDF6', { p: [0, 3.02, 0], n: 8, m: 6 }); const shade_ = k.build({ receive: false }); shade_.position.set(.42, 0, .05); player.root.add(shade_); const y = groundY(pos.x, pos.z);
    await tween(reduceMotion ? .2 : 2.1, (t) => { const q = 1 - (1 - t) ** 1.5; player.root.position.set(pos.x + Math.sin(t * 7) * (1 - t) * 1.2, 15 + (y - 15) * q, pos.z); player.root.rotation.z = Math.cos(t * 7) * (1 - t) * .16; }); player.root.rotation.z = 0; shade_.removeFromParent(); shade_.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); footY = y;
    audio.splash(); bits.burst([pos.x, y + .4, pos.z], 50, ['#FFFFFF', '#DCEBFF', '#A9E3EE'], { speed: 3.6, up: 3.2, life: 1.3 }); await arrive.done; offstage(false); player.hop(.7); canvasEl.focus({ preventScroll: true });
    if (save.met.wf !== seaDay()) { const pay = Math.round(height / 10); save.met.wf = seaDay(); coins(pay); audio.coin(); note('coin', `${ISLAND.coin} ${pay}개`); }
    const hat = height >= 900 && !save.met.wx && gain('whalespout'); if (hat) { save.met.wx = 1; note('whalespout', `${ITEMS.whalespout.name} 새로 발견!`); audio.fanfare(); } tip(hat ? `${height} m! 900 m를 넘은 기념으로 ${josa(ITEMS.whalespout.name, '을', '를')} 받았어요!` : record ? `${height} m를 날아 종이섬에 내렸어요! 최고 기록이에요` : `${height} m를 날아 종이섬에 내렸어요! 최고 기록은 ${best} m예요`, 5600); touch(); drawGoal(); flush();
  }
  turtleRest(scene, land, turtle);

  const toVillage = () => scene_({ x: 2.4, z: 28 }, async () => {
    leaving = true; save.pos = null; flush(); document.body.classList.add('on-cover');
    focusOn = followPlane(plane, 27.5);
    await takeOff({ plane, player, tween, audio, bits, text: `${EVENT_ISLAND.name}로 가는 중...`, url: `${EVENT_ISLAND.url}&who=${save.who}` });
  });

  const town = createTown({ scene, land, onHome: homeTalk, onSite: siteTalk, onSpan: spanTalk, onField: fieldWork, onShake: shakeTree, onBoard: () => panels.show('board'), onMail: (t) => panels.show('mail', t.o === me.id ? {} : { to: t.v }), onUse: useLux, viewDirty() { viewDirty = true; } });
  const sure = createSure({ audio }), places = createPlaces({ sure, scene, town, tip, coins, audio, goalStep, onHouse, getRoom: () => room, onSite(f) { audio.fanfare(); tip(`${TOWN[f].name} 자리를 정했어요! 다 같이 ${ISLAND.coin}을 모으면 문을 열어요`, 5000); }, onSpan(f) { audio.fanfare(); tip(`${BRIDGES[f].name} 자리를 정했어요! 다 같이 ${ISLAND.coin} ${won(BRIDGES[f].cost)}개를 모으면 다리가 놓여요`, 5500); }, onWork() { drawGoal(); } });
  const build = createBuild({ audio, tip, groundAt, rayAt, project, eye: camera.position, mark: (x, z) => spotMark.show(x, z), onOpen() { release(); near = null; drawPrompt(); town.edit(true); guestroom.draw(); }, onClose() { places.townPlace.ask(''); drawPrompt(); town.edit(false); guestroom.draw(); canvasEl.focus({ preventScroll: true }); } });
  function openBuild(tab, first) {
    if (away) { audio.nibble(); tip('꾸미기는 종이섬에서 할 수 있어요'); return; }
    if (!save.kit) { audio.nibble(); tip('먼저 마을사무소에 들어가 입주 신고를 해 주세요'); return; }
    if (room) { if (guestroom.own) { guestroom.decorate(); return; } if (room.homeOwner !== me.id) { audio.nibble(); tip('꾸미기는 밖이나 우리 집 안에서 할 수 있어요'); return; } if (tab === 'tree') { audio.nibble(); tip('나무는 밖에서 심을 수 있어요'); return; } audio.paper(); build.start(places.homePlace, 0, 0, 'decor', first); return; }
    audio.paper(); build.start(places.townPlace, pos.x, pos.z, tab || (myHouse() ? 'move' : 'home'), first || (myHouse() ? null : (t) => t.kind === 'house'));
  }
  /* ---------- 가방에서 바로 놓기 ---------- */
  /* 집 안에만 놓는 것(벽 장식, 보관 상자)과 섬에만 놓는 것(탈것, 묘목, 꽃). 나머지는 둘 다 돼요 */
  const homeOnly = (id) => !!(ITEMS[id].wall || ITEMS[id].keep || ITEMS[id].home), outOnly = (id) => !!ITEMS[id].out || ITEMS[id].kind !== 'decor', atHome = () => !!room && room.homeOwner === me.id;
  function spotsFor(id) { return [...placesFor(id), ...(hunt.can(id) ? [['숨기기', 'hide']] : [])]; }
  function placesFor(id) {
    const k = ITEMS[id].kind; if (k === 'sapling' || FLOWERS.includes(id)) return [['섬에 심기', 'out']]; if (k !== 'decor') return [];
    const now = atHome() ? 'home' : 'out', here_ = ['배치하기', now]; if (homeOnly(id)) return [now === 'home' ? here_ : ['집에 배치하기', 'home']]; if (outOnly(id)) return [now === 'out' && !room ? here_ : ['섬에 배치하기', 'out']];
    return now === 'home' ? [here_, ['섬에 놓기', 'out']] : [room ? ['섬에 배치하기', 'out'] : here_, ...(myHouse() ? [['집에 놓기', 'home']] : [])];
  }
  function placeItem(id, to) {
    if (to === 'hide') { hunt.hide(id); return; } const it = ITEMS[id], first = (t) => t.item === id, tab = it.kind === 'sapling' ? 'tree' : it.kind === 'decor' ? 'decor' : 'farm'; if (!to || homeOnly(id) || outOnly(id)) to = homeOnly(id) ? 'home' : outOnly(id) || !atHome() ? 'out' : 'home';
    if (away || inSea()) { audio.nibble(); tip('물건 놓기는 종이섬에 돌아가서 할 수 있어요'); return; }
    if (!save.kit && !(to === 'home' && it.keep)) { audio.nibble(); tip('먼저 마을사무소에 들어가 입주 신고를 해 주세요'); return; }
    const p = to === 'home' ? places.homePlace : places.townPlace, once = { done: (how) => hold.offer(p, how === 'erase' ? '가방에 넣었어요' : `${josa(it.name, '을', '를')} 놓았어요`) };
    if (to === 'home') { const far = !atHome(); interior(tab, first, once); if (far && myHouse()) tip(it.wall ? '벽에 거는 물건이라 우리 집으로 왔어요' : it.keep || it.home ? '집 안에 놓는 물건이라 우리 집으로 왔어요' : '우리 집으로 왔어요! 놓을 자리를 골라 주세요', 3600); return; }
    const go = () => { audio.paper(); build.start(places.townPlace, pos.x, pos.z, tab, first, once); }; if (!room) { go(); return; } leaveRoom(go); tip(outOnly(id) && it.kind === 'decor' ? '섬에 놓는 물건이라 밖으로 나왔어요' : '밖으로 나왔어요! 놓을 자리를 골라 주세요', 3600);
  }

  /* ---------- 길게 누르기 (hold.js) ---------- */
  let peeking = false;
  function thingAt(x, y) {
    if (!free() || away || inSea() || room && !atHome() && !guestroom.own) return null;
    const s = spotAt(x, y); if (s && (Object.values(npcs).some((n) => n.spot === s) || s === pets.spot || guestroom.spots.includes(s) || social && social.spots.includes(s))) return null;
    const p = guestroom.own ? places.guestPlace : room ? places.homePlace : places.townPlace; peeking = true; const h = build.peek(p, x, y); peeking = false; return h && !h.temp && !(h.spot && h.thing && h.thing.temp) ? { p, h } : null;
  }
  const hold = createHold({
    audio, pick: thingAt, onOpen() { goal = null; openMenu(false); }, mark: (h, on) => spotMark.show(h.x, room && ITEMS[h.data.i].wall && !(h.r % 2) ? .5 - room.d / 2 : h.z, on, room && !guestroom.own ? places.homePlace.lift(h) : 0),
    ready() { if (save.kit || atHome() || guestroom.own) return true; audio.nibble(); tip('먼저 마을사무소에 들어가 입주 신고를 해 주세요'); return false; },
    begin(p, h) { if (h.k === 'house') { startMove(); return; } build.start(p, h.x, h.z, 'move', null, { move: true, done: (how) => hold.offer(p, `${nameOfThing(h).name}: ${how === 'erase' ? p.keeps(h) ? '가방에 넣었어요' : '치웠어요' : '옮겼어요'}`) }); build.grab(h); },
    acts: (p, h) => (h.k === 'house' ? [['들어가기', () => enterHome(h)], ...(h.o === me.id ? [['외관 바꾸기', () => exterior()]] : [])] : p.inside && h.data.i === 'storagebox' ? [['열기', openBox]] : p.inside && h.data.i === 'trophycase' ? [['가까이서 보기', () => trophies.open({ who: save.who })]] : [])
  });
  function toggleBuild() { if (build.on) build.close(); else if (free()) openBuild(); }
  /* 늘린 방은 내 기록에도 적어 둬요. 옛 버전으로 열어 둔 화면이 집을 고치면서 모르는 방을 지우면 여기서 다시 살려요 */
  let mending = false;
  function keepRooms() {
    const h = myHouse(); if (!h || h.temp || h.data.lv < 2 || !save.who || mode !== 'play' || mending) return; const all = Object.keys(HOME.rooms), lost = all.filter((p) => save.met[`room:${p}`] && !h.data[p]);
    if (lost.length) { mending = true; setHome({ ...h.data, ...Object.fromEntries(lost.map((p) => [p, readPlan(save.met[`plan:${p}`]) || newPlan(p)])) }).then(() => { mending = false; }); return; }
    all.forEach((p) => { if (!h.data[p]) return; const s = packPlan(h.data[p]); if (save.met[`room:${p}`] && save.met[`plan:${p}`] === s) return; save.met[`room:${p}`] = 1; save.met[`plan:${p}`] = s; touch(); });
  }
  createVasePage({ panels, audio, coins, place: (id) => { const [q] = placesFor(id); panels.close(); placeItem(id, q && q[1]); }, gift: (id) => panels.show('mail', { gift: id }), made(id) { player.hop(1, true); tally('make'); goalStep('craft'); note(id); } });
  /* 유리 온실의 꽃: 집의 온실 방은 집주인만, 밖에 놓은 온실은 누구나 (glasshouse.js) */
  const glass = createGlass({ audio, bits, tip, note, gain, pos, player: () => player, yards: () => (!room && !away && player && mode === 'play' ? town.spots.filter((s) => s.use === 'greenhouse') : []), bed: () => (room && room.homeOwner === me.id && room.spots.find((s) => s.bloom)) || null });
  function pluck(s) {
    if (room.homeOwner !== me.id) { audio.nibble(); tip('화단의 꽃은 집주인이 가꾸고 있어요. 구경만 할까요?'); return; }
    if (!glass.pick('bed', s)) { audio.nibble(); tip(`꽃봉오리가 자라고 있어요. ${glass.wait('bed')} 뒤에 또 활짝 펴요`); }
  }
  const worldChanged = () => {
    if (winter.set(isOpen('winter')) && mode === 'play' && !room) viewDirty = true;
    const fresh = town.sync(); tidyRoom(); keepRooms(); if (!firstWorld) tuneIn(); settleAt = Math.min(settleAt, clock + .4);
    things.forEach((t) => { if (t.zone && town.covered(t.x, t.z)) { removeThing(t); took(t.zone); } });
    if (!firstWorld) fresh.forEach((b) => { if (!room && Math.abs(b.x - pos.x) < 40) bits.burst([b.x, 2.2, b.z], 50, CONFETTI, { speed: 4.2, life: 1.8 }); if (b.t.k === 'bridge' && b.size === 2 && b.pop) { audio.fanfare(); setTimeout(() => tip(`짜잔! ${josa(BRIDGES[b.t.data.f].name, '이', '가')} 놓였어요!`, 5000), 1500); } if (b.t.k === 'site' && b.size === 2 && b.pop) { audio.fanfare(); setTimeout(() => tip(TOWN[b.t.data.f].fixed ? '짜잔! 겨울 섬 다리가 놓였어요! 섬 왼쪽 바닷가에서 건너가 보세요' : `짜잔! ${josa(TOWN[b.t.data.f].name, '이', '가')} 문을 열었어요!`, 5000), 1500); } });
    if (bridgeBuilt() && !opening) { if (!land.bridge.on) { land.bridge.set(true); if (!firstWorld) { audio.fanfare(); tip('짜잔! 다 같이 모은 솔방울로 동쪽 다리가 놓였어요!'); } } if (!save.goals.bridge && save.goals.office) { if (firstWorld) { save.goals.bridge = 1; touch(); } else goalStep('bridge'); } }
    limited.settle(); limited.news().forEach((q, i) => setTimeout(() => tip(`소식! ${q.n}님이 온 섬에 하나뿐인 ${josa(ITEMS[q.id].name, '을', '를')} 샀어요!`, 5200), 900 + i * 5400));
    if (firstWorld) spansReady(); else blossom.look(); firstWorld = false; drawGoal(); panels.refresh(); build.redraw();
  };
  watchWorld(worldChanged);
  let firstWorld = true;
  let shareTick = 0; const lookMail = () => { if (player && !leaving) { checkMail(); if (shareTick++ % 2) { loadShare(); checkBank(); } } };
  setInterval(() => { if (!document.hidden && world.mode !== 'device') { loadWorld(); lookMail(); } }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { loadWorld(); lookMail(); } });

  /* ---------- 주민 방 꾸며 주기 (guests.js, guestroom.js) · 나눠 보는 공책 (share.js) ---------- */
  const guestroom = createGuestRoom({ panels, audio, bits, tip, note, coins, talk, scene_, book, build, places, goRoom, pos, cast, confetti: CONFETTI, room: () => room, player: () => player, art: () => guestArt });
  /* 수조 꾸미기 (tankdeco.js): 다 모이면 바로 나타나요 */
  const trims = createTrims({ panels, audio, coins, tip, drawn(id) {
    const t = TRIM[id]; if (room && room.id.startsWith('aquarium')) tidyRoom(); player.hop(.9, true); bits.burst([pos.x, 2.4, pos.z], 50, CONFETTI, { speed: 2.8, life: 1.8 }); live.send('show', { w: save.who });
    tip(room && room.id === t.hall ? `${josa(t.name, '이', '가')} 완성됐어요! 물속을 보세요` : `${josa(t.name, '이', '가')} 완성됐어요! 수족관의 ${t.where}에서 볼 수 있어요`, 5600);
  } });
  watchShare(() => { if (!player) return; trims.mend(); skyfire.sync(); if (room && (room.guest || room.id.startsWith('aquarium'))) { room.refresh(); guestroom.draw(); } winter.men(); if (room && room.id === 'spa') room.refresh(); panels.redraw('trims'); panels.redraw('guests'); if (panels.is('board')) panels.refresh(); ranch.gather(); shareNews(); });
  const hunt = createHunt({ panels, audio, bits, tip, coins, pos, scene, groundY, player: () => player, shovel: () => !!save.kit, busy: () => busy || mode !== 'play' || build.on, outside: () => !room && !away && !riding, clearAt: (x, z) => firm(x, z) && !town.covered(x, z), canGive: panels.canGive,
    face: (who) => Object.assign(new Image(48, 48), { src: CAST[who].src, alt: '', className: 'face' }), got(id) { const s = save.seen[id] = save.seen[id] || { n: 0, max: 0 }, fresh = !s.n; s.n++; note(id, fresh ? `${ITEMS[id].name} 새로 발견!` : null); drawGoal(); }, talk: (x, z, [who, lines]) => scene_({ x, z }, () => talk.say(who, lines)) });
  const blossom = createBlossom({ audio, bits, tip, note, town, pos, player: () => player, ready: () => mode === 'play' && !busy && !room && !away && !build.on && !panels.open && !talk.open && world.mode !== 'offline' && clock - arrived > 6, pour: (t, n) => sprinkleOn(t, n) });
  /* 햇살 목장의 동물들 (ranch.js) */
  const ranch = createRanch({ panels, audio, bits, tip, coins, pos, cast, player: () => player, room: () => room, free: () => free() && !talk.open && !away && !inSea(), open: () => isOpen('ranch'), got(id, n) { const s = save.seen[id] = save.seen[id] || { n: 0, max: 0 }, fresh = !s.n; s.n += n; touch(); note(id, fresh && BOOK.includes(id) ? `${ITEMS[id].name} 새로 발견!` : n > 1 ? `${ITEMS[id].name} ${n}개` : null); if (fresh) drawGoal(); } });
  /* 친구들 공책에 새로 적힌 일: 하던 일이 끝나면 알려 줘요 */
  let newsAt = 0, arrived = 0;
  function shareNews() { clearTimeout(newsAt); if (!share.ready || !player) return; if (mode === 'play') arrived = arrived || clock; if (mode !== 'play' || clock - arrived < 5 || busy || panels.open || talk.open || leaving) { newsAt = setTimeout(shareNews, 1500); return; } guestroom.hearts(); ranch.settle((hunt.settle() || 0) * 5400); tricks.arrive(); }

  /* ---------- 우체통: 안 읽은 편지가 있으면 봉투가 둥둥 떠 있어요 ---------- */
  const POST = { x: 10.75, z: -1.65 }, flags = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), iconMaterial('letter')); m.scale.setScalar(.78); m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
  let waiting = 0;
  function flutter() { const h = waiting && !room ? myHouse() : null; flags[0].visible = waiting > 0 && !room; flags[1].visible = !!h; flags[0].position.set(POST.x, 2.05 + Math.sin(clock * 2.6) * .1, POST.z - .7); if (h) flags[1].position.set(h.x + 1.8, 1.95 + Math.sin(clock * 2.6 + 1) * .1, h.z + 1.5); flags.forEach((m) => { m.rotation.z = Math.sin(clock * 2) * .1; }); }
  watchMail(() => { waiting = unread(); panels.refresh(); }, (list, first) => {
    audio.pick(); note('letter', `새 편지 ${list.length}통`);
    /* 비행기를 타고 오는 중이거나 창이 열려 있으면 기다렸다가 말해요 */
    const say = () => { if (panels.open || mode !== 'play' || talk.open) { setTimeout(say, 1500); return; } if (unread()) tip(list.length > 1 ? `우체통에 새 편지가 ${list.length}통 있어요!` : `${list[0].n}에게서 ${list[0].g ? '선물이 든 ' : ''}편지가 왔어요! 우체통을 열어 보세요`, 5000); }; setTimeout(say, first ? 5200 : 300);
  });

  /* ---------- 겨울 놀이터 (winter.js): 섬 왼쪽, 겨울 섬 다리를 놓으면 갈 수 있어요 ---------- */
  const winter = createWinter({ still: reduceMotion, scene, land, panels, audio, bits, tip: (...a) => tip(...a), note, talk: { say: (...a) => talk.say(...a), get open() { return talk.open; } }, scene_: (...a) => scene_(...a), pos, vel, cast, tween: (...a) => tween(...a), hop: (...a) => player.hop(...a), snack: (...a) => snack(...a), touchDevice, free: () => free(), confetti: CONFETTI, founded: () => !!siteOf('winter'),
    onSled: () => sled.open(), onFish: () => icefish.open(), onPlan: () => { if (!save.kit) { tip('먼저 마을사무소의 다람에게 입주 신고를 해 주세요'); return; } panels.show('town', { tab: 'bridge', f: 'winter' }); } });
  /* 깜짝 만남 (lucky.js): 만나면 여기서만 얻는 장식 하나 */
  const chance = createLucky({ scene, bits, audio, tip: (...a) => tip(...a), pos, land, still: reduceMotion, fits: roomy, seen: () => !!player && mode === 'play' && !room && !away && !leaving && !inSea(), win: meetLuck });
  function roomy(x, z) { return canWalk(x, z) && !town.covered(x, z) && ![PLACE.shop, PLACE.office, PLACE.mill].some((b) => Math.abs(b.x - x) < 5 && b.z + 1 > z && b.z - 10 < z) && !town.areas.some((a) => a.w > 2 && Math.abs(a.x - x) < a.w / 2 + .6 && a.z > z && a.z - z < 6); }
  /* 친구끼리 치는 장난 (tricks.js)과 밤에 나타나는 너구리 (raccoon.js) */
  const outside = () => mode === 'play' && !room && !away && !leaving && !inSea(), calmly = () => free() && !talk.open && !fishing && !riding, grip_ = (on) => { busy = on; if (on) release(); };
  const tricks = createTricks({ scene, cast, art, panels, audio, bits, tip: (...a) => tip(...a), talk, scene_, coins, pos, land, fits: (x, z) => canWalk(x, z) && !town.covered(x, z) && ![PLACE.shop, PLACE.office, PLACE.mill].some((b) => Math.abs(b.x - x) < 4 && b.z + 1.5 > z && b.z - 6 < z), route: (...a) => walk.route(...a), roll, groundY, project, player: () => player, room: () => room, walkTo(x, z) { goal = { x, z }; }, ask: (...a) => social.ask(...a), peers: () => (social ? social.peers : new Map()), rain: () => air.sky === 'rain' || air.sky === 'snow', look: () => { if (social) social.refresh(); }, petLevel: () => pets.level, free: calmly, hold: grip_, board: PLACE.board });
  const raccoon = createRaccoon({ scene, cast, bits, audio, tip: (...a) => tip(...a), talk, scene_, pos, land, fits: roomy, route: (...a) => walk.route(...a), groundY, player: () => player, free: calmly, hold: grip_, coins, async give(id, at, text) { const g = gain(id); busy = true; release(); audio.fanfare(); try { await showCatch(id, 0, g && g.fresh, false, ITEMS[id], text); } finally { busy = false; } } });
  async function meetLuck(kind, at, text, first) {
    const id = giftOf(kind, first), g = gain(id), one = times(kind) === 1; busy = true; release(); audio.fanfare(); player.hop(1, true); bits.burst([at.x, 1.4, at.z], 46, CONFETTI, { speed: 2.8, up: 2.6, life: 1.8 });
    try { await showCatch(id, 0, g && g.fresh, false, ITEMS[id], `${text}`); } finally { busy = false; } tip(one ? `깜짝 만남 "${LUCKY[kind].name}"${josa(LUCKY[kind].name, '을', '를').slice(LUCKY[kind].name.length)} 수첩에 적었어요!` : `${josa(ITEMS[id].name, '은', '는')} 집에 놓을 수 있어요`, 4600);
  }
  const spots = [
    ...chance.spots, raccoon.spot, ...winter.spots, { x: PLACE.mill.x - 1.55, z: PLACE.mill.z + 2.75, h: 2.3, r: 1.35, label: '풍차 날개 타기', run: windRide }, { ...PLACE.plane, h: 3.2, r: 5, label: '비행기 타기', weak: true, run: planeTalk }, { x: SHORE.x + 1.5, z: SHORE.z, h: 2.9, r: 2.9, label: '별주부에게 말 걸기', run: turtleTalk },
    { x: PLACE.bridge.x - 3.3, z: 3, h: 2.6, r: 2.6, label: '다리 공사 돕기', on: () => !bridgeBuilt(), run: bridgeTalk },
    { ...DOORS.shop, h: 2.7, r: 1.7, label: '곰실 상점 들어가기', run: () => goRoom('shop') }, { ...DOORS.office, h: 3.1, r: 1.9, label: '마을사무소 들어가기', run: () => goRoom('office') },
    { ...POST, h: 1.5, r: 1.25, label: '우체통 열기', run: () => panels.show('mail', {}) },
    ...(newyear ? [newyear.spot] : []),
    { x: PLACE.mill.x, z: PLACE.mill.z + 2.5, h: 2.4, r: 2.1, label: '방앗간 대회 하기', on: bridgeBuilt, run: () => mill.open() },
    contest.spot, ...turnip.spots, ...gallery.spots,
    ...land.fixtures.filter((f) => f.id.startsWith('bench')).map((f) => ({ use: 'bench', get x() { return f.x; }, get z() { return f.z; }, get ry() { return f.ry; }, h: 2, r: 1.5, weak: true, label: '긴 의자 앉기', on: () => !f.hidden, run() { playWith(this); } })),
    ...land.rocks.map((r) => ({ get x() { return r.x; }, get z() { return r.z; }, h: 1.7, r: 2.2, label: '바위 두드리기', on: () => !r.hidden, run: () => hitRock(r) })),
    ...(xmas ? [{ ...xmas.tree, h: 3.4, r: 3.2, weak: true, get label() { return save.met[giftKey] ? '트리 구경하기' : '선물 열어 보기'; }, run: treeGift }] : []),
    ...schools, golden.fish
  ];

  /* ---------- 애니메이션 도우미 ---------- */
  const tweens = new Set();
  const tween = (sec, fn) => new Promise((done) => tweens.add({ t: 0, sec, fn, done }));

  /* ---------- 조작 (생일 마을과 같아요) ---------- */
  const keys = new Set();
  /* 방을 옮긴 뒤 방향키를 계속 누르고 있으면 다음 문까지 지나치지 않게, 새로 누를 때까지 걸어 나가지 않아요 */
  addEventListener('keydown', (e) => { if (!e.repeat) mayLeave = true; }, true); addEventListener('pointerdown', () => { mayLeave = true; }, true);
  const KEYMAP = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  let goal = null, near = null, press = null, zoom = 1, zoomGoal = 1, pinch = null;
  const stick = { on: false, x: 0, y: 0 }, touches = new Map(), ZOOM = { min: .58, max: 2.2 };
  const spread = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  function release() { hold.close(); keys.clear(); goal = null; press = null; stick.on = false; stick.x = stick.y = 0; $('stick').classList.remove('on'); }
  const free = () => mode === 'play' && !busy && !panels.open && !build.on && !sure.on;
  /* 낚시 중이거나 물고기를 보고 있을 때는 어디를 눌러도 돼요 */
  function reel() {
    if (endCatch) { endCatch(); return true; }
    if (fishing && (fishing.phase === 'wait' || fishing.phase === 'bite') && fishing.pull) { fishing.pull(); return true; }
    return !!fishing;
  }
  function act() {
    if (mode === 'fly') { skipFlight(); return; }
    if (ride) { if (ride.m.pano && aloft.on) { if (!aloft.falling) { aloft.down(); actLabel('내려가는 중', true); } return; } if (ride.t > .8) endRide(''); return; }
    if (reel()) return;
    if (room && room.press) { room.press(); return; }
    if (talk.open) { talk.next(); return; }
    if (!free()) return;
    if (near) { const s = near; goal = null; s.run(); return; } const id = wowWear(), high = id ? shows.high(id) : 1; if (player.hop(high > 1 ? high : id ? 1.2 : 1, !!id)) { if (!id || !wow(id, 0, 0, 0, { at: () => { const p = player.root.position; return [p.x, footY, p.z]; } })) audio.pop(); }
  }
  addEventListener('keydown', (e) => {
    if (hold.on) { if (e.code === 'Escape') { e.preventDefault(); hold.close(); return; } if (KEYMAP[e.code]) hold.close(); }
    if (free() && (e.ctrlKey || e.metaKey) && e.code === 'KeyZ' && !(e.target.closest && e.target.closest('input, textarea'))) { e.preventDefault(); hold.undo(); return; }
    if (build.on && !panels.open && !(e.target.closest && e.target.closest('input, textarea')) && !(['Space', 'Enter'].includes(e.code) && e.target.closest('button'))) { if (build.key(e.code, KEYMAP[e.code], e.ctrlKey || e.metaKey)) e.preventDefault(); return; }
    if (free() && !e.repeat && e.code === 'KeyT' && !e.target.closest('input, textarea')) { e.preventDefault(); social.toggle(true); return; }
    if (e.code === 'Escape' && menuOn) { e.preventDefault(); openMenu(false); return; }
    if (panels.open || (e.target.closest && e.target.closest(KEYMAP[e.code] ? 'input, textarea' : 'input, textarea, button'))) return;
    if (KEYMAP[e.code]) { if (free()) { keys.add(KEYMAP[e.code]); goal = null; } e.preventDefault(); }
    else if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); if (!e.repeat) act(); }
    else if (free() && !e.repeat && e.code === 'KeyB') panels.show('bag');
    else if (free() && !e.repeat && e.code === 'KeyC') panels.show('craft');
    else if (free() && !e.repeat && e.code === 'KeyM') panels.show('map');
    else if (free() && !e.repeat && e.code === 'KeyF') toggleBuild();
  });
  addEventListener('keyup', (e) => keys.delete(KEYMAP[e.code])); addEventListener('blur', release);

  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3();
  function rayAt(cx, cy) { v2.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2); ray.setFromCamera(v2, camera); return { o: ray.ray.origin, d: ray.ray.direction }; }
  /* high: 바닥 말고 이 높이에서 만나는 자리 (탁자 위에 놓인 물건을 밀 때) */
  function groundAt(cx, cy, high = 0) {
    const { o, d } = rayAt(cx, cy);
    /* 방에서 꾸밀 때 벽을 누르면 벽 자리를 골라요 */
    if (room && !high && (build.on || peeking) && d.z < 0) { const q = (-room.d / 2 - o.z) / d.z, y = o.y + d.y * q; if (y > 0) return { x: o.x + d.x * q, z: -room.d / 2 }; }
    if (d.y > -.02) return null;
    let y = high, t = 0; for (let i = 0; i < 6; i++) { t = (y - o.y) / d.y; y = high - bendDrop(o.z + d.z * t, camera.position.z); }
    return { x: o.x + d.x * t, z: o.z + d.z * t };
  }
  function project(x, y, z) { v3.set(x, y - bendDrop(z, camera.position.z), z).project(camera); return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight, ahead: v3.z < 1 }; }
  const allSpots = () => (room ? [...room.spots, ...tricks.spots, pets.spot, ...guestroom.spots, ...ranch.spots, ...(room.keeper && keepers[room.keeper] ? [keepers[room.keeper].spot] : []), ...(social ? social.spots : [])] : [...Object.values(npcs).map((n) => n.spot), ...spots, ...tricks.spots, pets.spot, ...town.spots, hunt.spot, ...blossom.spots, ...(social ? social.spots : []), ...things, ...birds.spots, records.spot]).filter((s) => (!s.on || s.on()) && Math.abs(s.x - pos.x) < 40);
  function spotAt(cx, cy) {
    let best = null, score = 1;
    allSpots().forEach((s) => {
      const low = project(s.x, 0, s.z), top = project(s.x, s.h * .8, s.z), tall = low.y - top.y; if (!low.ahead || tall < 8) return;
      const dy = cy < top.y ? top.y - cy : cy > low.y ? cy - low.y : 0, d = Math.hypot(Math.abs(cx - low.x) / (tall * .55), dy / (tall * .3)) + (s.weak ? .15 : 0) - (s.prior || 0);
      if (d < score) { score = d; best = s; }
    });
    return best;
  }
  /* 누른 자리에 뜨는 동그란 조이스틱. s: { x, y, dx, dy } 또는 null */
  function showStick(s) { const el = $('stick'); el.classList.toggle('on', !!s); if (s) { el.style.left = `${s.x}px`; el.style.top = `${s.y}px`; el.firstElementChild.style.transform = `translate(${s.dx * 40}px, ${s.dy * 40}px)`; } }
  /* 누른 자리 바닥에 뜨는 동그라미. 도착하면 사라져요 */
  const spotMark = (() => {
    const g = new THREE.Group(), ring = (a, b, c, y) => { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); m.position.y = y; m.renderOrder = 2; m.frustumCulled = false; g.add(m); return m; };
    const parts = [ring(.3, .47, '#FFFDF6', .07), ring(.34, .43, PAPER.red, .08), ring(0, .1, PAPER.red, .08)]; g.visible = false; let life = 0, age = 0, on = null;
    return {
      show(x, z, to, high = 0) { g.position.set(x, floorY(x, z) + high, z); (room ? room.scene : scene).add(g); g.visible = true; life = 1; age = 0; on = to || null; },
      hide() { on = null; },
      /* to: 걸어가는 자리, 또는 아직 보여 줄지 알려 주는 함수 */
      update(dt) { if (!g.visible) return; age += dt; if (!(typeof on === 'function' ? on() : on && goal === on) && age > .45) life -= dt * 3.2; if (life <= 0) { g.visible = false; return; } const s = 1 + .75 * Math.max(0, 1 - age * 4) + Math.sin(age * 6) * .06; g.scale.set(s, 1, s); parts.forEach((m) => { m.material.opacity = Math.min(1, life) * .95; }); }
    };
  })();
  const aim = (e) => { const s = spotAt(e.clientX, e.clientY); return s ? { spot: s, x: s.x, z: s.z } : groundAt(e.clientX, e.clientY); };
  canvasEl.addEventListener('pointerdown', (e) => {
    canvasEl.focus({ preventScroll: true });
    if (mode === 'fly') { skipFlight(); return; }
    if (e.pointerType === 'touch') {
      if (e.isPrimary) { touches.clear(); pinch = null; } touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2 && ride && aloft.on) { press = null; pinch = { d: spread(), z: aloft.near, sky: 1 }; return; }
      if (touches.size === 2 && (free() || build.on)) { build.cancel(); release(); pinch = { d: spread(), z: zoom }; zoomGoal = zoom; return; } if (touches.size > 1) return;
    }
    if (reel()) return;
    if (talk.open) { talk.next(); return; }
    if (build.on && !panels.open) { try { canvasEl.setPointerCapture(e.pointerId); } catch { /* 이미 떨어진 손가락 */ } if (e.button === 2) build.turn(); else build.down(e); return; }
    if (hold.on) { hold.close(); return; }
    if (ride && aloft.on && !press) { try { canvasEl.setPointerCapture(e.pointerId); } catch { /* 이미 떨어진 손가락 */ } press = { id: e.pointerId, sky: 1, cx: e.clientX, cy: e.clientY }; return; }
    if (!free() || press) return;
    if (e.button === 2 && hold.openAt(e.clientX, e.clientY)) return;
    try { canvasEl.setPointerCapture(e.pointerId); } catch { /* 이미 떨어진 손가락 */ }
    hold.press(e.clientX, e.clientY, () => { press = null; stick.on = false; stick.x = stick.y = 0; $('stick').classList.remove('on'); });
    /* 톡: 그 자리로 가기. 끌기: 손가락은 조이스틱처럼, 마우스는 캐릭터에서 커서 쪽으로 */
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY, mouse: e.pointerType === 'mouse', moved: false };
  });
  canvasEl.addEventListener('pointermove', (e) => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pinch.sky) { if (touches.size === 2) aloft.near = pinch.z * pinch.d / spread(); return; } if (press && press.sky) { if (e.pointerId === press.id) { aloft.pan(e.clientX - press.cx, e.clientY - press.cy, innerHeight); press.cx = e.clientX; press.cy = e.clientY; } return; }
    if (pinch) { if (touches.size === 2) zoomGoal = clamp(pinch.z * pinch.d / spread(), ZOOM.min, ZOOM.max); return; }
    if (build.on) { build.move(e); return; }
    if (!press || e.pointerId !== press.id) { if (free() && e.pointerType === 'mouse') canvasEl.style.cursor = spotAt(e.clientX, e.clientY) ? 'pointer' : ''; return; }
    hold.moved(e.clientX, e.clientY);
    const dx = e.clientX - press.x, dy = e.clientY - press.y, d = Math.hypot(dx, dy) || 1; if (!press.moved && d < 9) return;
    press.moved = true; goal = null; if (press.mouse) { press.cx = e.clientX; press.cy = e.clientY; return; } const k = Math.min(1, d / 48); stick.on = true; stick.x = dx / d * k; stick.y = dy / d * k; showStick({ x: press.x, y: press.y, dx: stick.x, dy: stick.y });
  });
  const lift = (e) => {
    touches.delete(e.pointerId); if (pinch) { if (!touches.size) pinch = null; return; }
    if (build.on) { build.up(e); return; }
    if (!press || e.pointerId !== press.id) return; if (press.sky) { press = null; return; } hold.drop();
    if (!press.moved && e.type === 'pointerup') { goal = aim(e); if (goal) spotMark.show(goal.x, goal.z, goal); }
    press = null; stick.on = false; stick.x = stick.y = 0; $('stick').classList.remove('on');
  };
  canvasEl.addEventListener('pointerup', lift); canvasEl.addEventListener('pointercancel', lift);
  canvasEl.addEventListener('wheel', (e) => { e.preventDefault(); if (ride && aloft.on) { aloft.near *= 1 + Math.sign(e.deltaY) * .12; return; } if (mode === 'play') zoomGoal = clamp(zoomGoal * (1 + Math.sign(e.deltaY) * .09), ZOOM.min, ZOOM.max); }, { passive: false });
  ['gesturestart', 'gesturechange'].forEach((n) => document.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
  $('actBtn').addEventListener('click', act); $('prompt').addEventListener('click', act);
  $('musicBtn').addEventListener('click', () => audio.toggle());
  $('skyBtn').addEventListener('click', () => { ownSky = true; setMood(moodName === 'day' ? 'dusk' : 'day'); });
  canvasEl.addEventListener('contextmenu', (e) => e.preventDefault());
  /* 오른쪽 위 메뉴: 누르면 종이 스프링이 아래로 늘어나며 펼쳐져요 */
  let menuOn = false;
  function openMenu(on) {
    if (on === menuOn) return; menuOn = on; const back = !on && $('menuList').contains(document.activeElement);
    $('dock').classList.toggle('open', on); document.body.classList.toggle('menu-on', on); $('menuBtn').setAttribute('aria-expanded', String(on)); $('menuList').inert = !on; if (on) audio.paper(); if (back) $('menuBtn').focus({ preventScroll: true });
  }
  $('menuBtn').addEventListener('click', () => { if (menuOn || free()) openMenu(!menuOn); });
  $('menuList').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; openMenu(false); if (b.id === 'buildBtn') toggleBuild(); else if (free()) { if (b.dataset.panel === 'notebook') book.open(); panels.show(b.dataset.panel); } });
  canvasEl.addEventListener('pointerdown', () => openMenu(false));
  $('goal').addEventListener('click', () => { if (free()) { book.open(); panels.show('notebook'); } });

  /* ---------- 움직임 ---------- */
  let stuck = 0, trapped = 0, routedAt = -9;
  /* 걸어 다닐 수 있는 곳과 부딪히는 것들. 걷기와 길 찾기는 walk.js에 있어요 */
  const walk = createWalk(() => {
    if (away) return { key: away.id, x0: -away.w / 2, x1: away.w / 2, z0: -away.d / 2, z1: away.d / 2, list: away.colliders, canWalk, home: [away.dock.x, away.dock.z] };
    if (room) { const k = room.keeper && keepers[room.keeper]; return { key: room.id + room.w, x0: -room.w / 2, x1: room.w / 2, z0: -room.d / 2, z1: room.d / 2, list: k ? [...room.colliders, { x: k.root.position.x, z: k.root.position.z, r: .4 }] : room.colliders, canWalk, home: [0, room.d / 2 - .8] }; }
    const far = winter.open; return { key: `out${land.bridge.on ? 1 : 0}${far ? 'w' : ''}${ground.spans.map((s) => `|${s.z}`).join('')}`, x0: far ? -86 : -41, x1: 41, z0: -28, z1: 32.4, list: [...(pos.x < -30 ? winter.solids() : []), ...land.colliders, ...town.colliders, ...Object.values(npcs).map((n) => ({ x: n.spot.x, z: n.spot.z, r: .36 }))], canWalk, home: [DOORS.office.x, DOORS.office.z + .6] };
  });
  /* ---------- 반려동물 (pet.js): 나를 졸졸 따라다니고, 가끔 반짝이는 땅을 찾아 줘요 ---------- */
  const pets = createPets({ audio, bits, coins, tip, panels, cast, scene, getRoom: () => room, pos, goalStep, route: (...a) => walk.route(...a), env: { floorY, canWalk, clear: walk.clear }, free: () => free() && !fishing && !talk.open, onChange() { if (social) social.refresh(); },
    dig: { pick(x, z) { const list = land.wild.dig.filter((p) => { const d = Math.hypot(p.x - x, p.z - z); return d > 3 && d < 12 && !town.covered(p.x, p.z) && walkable(p.x + .75, p.z) && [...things].every((t) => Math.hypot(t.x - p.x - .75, t.z - p.z) > 1); }); return list.length ? any(list) : null; }, place: (x, z) => placeThing('sparkle', x, z) } });

  /* ---------- 새 (birds.js)와 오늘의 음반 (records.js) ---------- */
  const birds = createBirds({ scene, land, town, things, bits, audio, pos, vel, air, free: () => free() && !ride && !fishing, seen: (id) => !!save.seen[id], few: touchDevice, onSee: meetBird,
    onFlee(b) { if (!save.met.shoo) { save.met.shoo = 1; touch(); tip('앗, 날아갔어요! 새가 고개를 들면 멈추고, 먹이를 쪼을 때 다가가 보세요', 5200); } else tip(any(['푸드덕! 놀라서 날아갔어요', '앗, 눈이 마주쳤어요...', '조금만 더 살금살금!']), 2600); } });
  /* 새마다 목소리 높이가 달라요: 작을수록 높아요 */
  const chirp = (id) => { const b = BIRDS[id], low = b.big > 1.15, mid = b.big > .85; audio.melody(b.when === 'night' ? 'E4:2 C4:3' : low ? 'A4:1 F4:2 A4:1 F4:2' : mid ? 'E6:1 C6:1 E6:1 G6:2' : 'G6:1 C7:1 G6:1 C7:1 E7:2', b.when === 'night' ? .22 : .09, 'sine', .22); };
  async function meetBird(b) {
    const id = b.id, it = ITEMS[id], first = !save.seen[id], s = save.seen[id] = save.seen[id] || { n: 0, max: 0 }; s.n++; touch(); drawGoal(); chirp(id); setTimeout(() => chirp(id), 620); note(id, first ? `${it.name} 새로 발견!` : null); bits.burst([b.x, b.y + b.size + .2, b.z], 12, [PAPER.yellow, '#FFFDF6', '#F58FB0'], { speed: 1.4, up: 1.4, gravity: .4, life: 1.5 });
    if (!b.tree && !b.float && Math.random() < .25) setTimeout(() => placeThing('feather', b.x, b.z + .3, { size: .72, auto: true, fall: 1.6, on: () => false }), 3600);
    if (!first) { tip(`${BIRDS[id].cry} ${josa(it.name, '을', '를')} ${s.n}번째 만났어요`, 3200); return; }
    audio.fanfare(); await scene_({ x: b.x, z: b.z, up: Math.min(1.6, b.y) }, () => talk.say(it.name, [BIRDS[id].cry, it.note, `새 도감에 적었어요! (${Object.keys(BIRDS).filter((q) => save.seen[q]).length} / ${Object.keys(BIRDS).length})`])); b.t = 2.6;
  }
  const records = createRecords({ scene, land, town, audio, pos, onFind(id, x, z) {
    drawGoal(); note(id, `${ITEMS[id].name} 음반 발견!`); audio.fanfare(); player.hop(.9, true); bits.burst([x, 1.2, z], 30, ['#E8685C', '#3D8FD6', '#FFE27A', '#FFFDF6'], { speed: 2.6, up: 2.6 }); setTimeout(() => audio.melody(LINES[id].trim().split(/\s+/).slice(0, 14).join(' '), .28, 'triangle', .24), 900);
    tip(`음반을 찾았어요! 「${ITEMS[id].name}」 축음기나 음반장이 있으면 집에서 들을 수 있어요`, 5600);
  } });
  /* 집에 틀어 둔 노래. 놀러 온 친구에게도 들려요. 밖에 놓인 축음기는 나에게만 잠깐 */
  let tuned = null, radio = null;
  const hasPlayer = (h) => homeItems(h.data).some((q) => PLAYERS.includes(q[0])), homeNow = () => room && room.homeOwner ? [...world.things.values()].find((t) => t.k === 'house' && t.o === room.homeOwner) : null;
  function tuneIn() { const h = homeNow(), want = inSea() ? null : h ? (hasPlayer(h) ? songOf(h.data.song) : null) : room ? null : radio; if (want === tuned) return; tuned = want; if (!inSea()) audio.song(want ? LINES[want] : ''); }
  createWorkshop({ panels, audio, tip, fromWhere: panels.fromWhere }); createTankPanel({ panels, audio, tip, look: (q) => setTimeout(() => peer(q), 60) });
  createJukebox({ panels, audio, tip, now: () => tuned, async choose(id) {
    const h = homeNow(); if (!h) { radio = id; tuneIn(); return id ? `${ITEMS[id].name} 노래를 틀었어요!` : '노래를 껐어요.'; }
    const r = await setHome({ ...h.data, song: id ? Object.keys(SONGS).indexOf(id) + 1 : 0 }); if (r !== 'ok') { audio.nibble(); return failText(r); } tuneIn(); return id ? '우리 집에 노래가 흘러요! 놀러 온 친구에게도 들려요.' : '노래를 껐어요.';
  } });
  const openRecords = () => { const h = homeNow(); if (h && h.o !== me.id) { tip(tuned ? `지금 흐르는 노래는 「${ITEMS[tuned].name}」이에요` : `${h.n}네 음반이에요. 지금은 꺼져 있어요`, 3600); return; } audio.pop(); panels.show('records'); };

  /* ---------- 섬 친구들: 자기 자리 둘레를 조금씩 돌아다녀요. 내가 다가가거나 말을 걸면 멈춰서 나를 봐요 ---------- */
  const ROAM = 1.8, STROLL = .95;
  /* 누가 앞에 집을 짓거나 나무를 심어서 안 보이게 되면, 원래 자리에서 가장 가까운 잘 보이는 자리로 옮겨 서요.
     늘 원래 자리부터 찾아서 모두의 화면에서 같은 곳에 서고, 앞이 트이면 원래 자리로 돌아와요 */
  let settleAt = 0;
  function standAt(n) {
    const h = PLACE[n.id], others = Object.values(npcs).filter((o) => o !== n).map((o) => o.roam || o.root.position), list = [...land.colliders, ...town.colliders], w = { list, canWalk: walkable };
    const fits = (x, z) => walkable(x, z) && !town.covered(x, z) && !town.hides(x, z) && walk.clear(x, z, x + .01, z, w) && others.every((o) => Math.hypot(o.x - x, o.z - z) > 2); if (fits(h.x, h.z)) return h;
    for (let r = 1.2; r < 15; r += .8) for (let i = 0; i < 20; i++) { const a = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .314, x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r; if (x > riverX(z) === h.x > riverX(h.z) && !terrain(x, z, 'tree') && fits(x, z)) return { x, z }; }
    return h;
  }
  function settle() {
    if (clock < settleAt) return; const first = !settleAt; settleAt = clock + 20;
    Object.values(npcs).forEach((n) => {
      const p = n.root.position, m = n.roam || (n.roam = { x: p.x, z: p.z, wait: 1 + Math.random() * 3, to: null }), h = standAt(n); if (Math.hypot(h.x - m.x, h.z - m.z) < .3) return; m.x = h.x; m.z = h.z; m.to = null;
      /* 보고 있을 때는 걸어서, 안 보일 때는 바로 */
      if (first || room || Math.abs(p.x - pos.x) > 24) { m.path = null; p.set(h.x, groundY(h.x, h.z), h.z); n.spot.x = h.x; n.spot.z = h.z; } else { m.path = walk.route(p.x, p.z, h.x, h.z); m.wait = Math.min(m.wait, .6); }
    });
  }
  function roam(n, dt) {
    const s = n.spot, p = n.root.position, inside_ = !npcs[n.id], m = n.roam || (n.roam = { x: p.x, z: p.z, wait: 1 + Math.random() * 3, to: null });
    if (inside_ ? !room || room.keeper !== n.id : room || Math.abs(p.x - pos.x) > 26) { n.update(dt, 0, 0, clock); return; }
    const d = Math.hypot(p.x - pos.x, p.z - pos.z), close = d < 2.8; n.lookX = close ? clamp((pos.x - p.x) / 2.4, -1, 1) * .4 : 0;
    if (close || busy || talk.open || (goal && goal.spot === s)) { m.to = null; m.wait = Math.max(m.wait, 1.2); n.update(dt, 0, 0, clock); return; }
    if (!m.to) {
      m.wait -= dt; n.update(dt, 0, 0, clock); if (m.wait > 0) return;
      if (m.path && m.path.length) { m.to = m.path.shift(); m.hurry = true; return; } m.hurry = false;
      if (inside_) { m.to = { x: m.x + (Math.random() - .5) * 1.1, z: m.z }; return; }      /* 가게 안에서는 계산대 뒤에서만 */
      const list = [...land.colliders, ...town.colliders, ...Object.values(npcs).filter((o) => o !== n).map((o) => ({ x: o.spot.x, z: o.spot.z, r: .36 }))], w = { list, canWalk };
      for (let i = 0; i < 6 && !m.to; i++) { const a = Math.random() * 6.283, r = .6 + Math.random() * (ROAM - .6), x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r; if (Math.hypot(x - p.x, z - p.z) > .5 && !town.hides(x, z) && walk.clear(p.x, p.z, x, z, w)) m.to = { x, z }; }
      if (!m.to) { if (Math.hypot(m.x - p.x, m.z - p.z) > .1) m.to = { x: m.x, z: m.z }; else m.wait = 3; }      /* 옆에 무언가 생겨서 막혔으면 제자리로 */
      return;
    }
    const dx = m.to.x - p.x, dz = m.to.z - p.z, left = Math.hypot(dx, dz), go = Math.min(left, STROLL * (m.hurry ? 2 : 1) * dt);
    if (left < .04) { m.to = null; m.wait = m.path && m.path.length ? 0 : 2 + Math.random() * 4.5; n.update(dt, 0, 0, clock); return; }
    p.x += dx / left * go; p.z += dz / left * go; if (!inside_) { p.y = groundY(p.x, p.z); s.z = p.z; } s.x = p.x; n.update(dt, STROLL, dx / left, clock);
  }
  /* 눌러서 가기: 곧장 갈 수 있으면 곧장, 막혔으면 돌아가는 길로 */
  function steer() {
    const moved = goal.to && Math.hypot(goal.to.x - goal.x, goal.to.z - goal.z) > .8;
    if (!goal.path || moved) {
      if (walk.clear(pos.x, pos.z, goal.x, goal.z)) { goal.path = [{ x: goal.x, z: goal.z }]; goal.to = { x: goal.x, z: goal.z }; }
      else if (clock - routedAt > .2) { routedAt = clock; goal.path = walk.route(pos.x, pos.z, goal.x, goal.z); goal.to = { x: goal.x, z: goal.z }; }
      else return goal.path && goal.path[0] || goal;
    }
    walk.pass(pos, goal.path);
    return goal.path[0] || null;
  }
  let footY = 0;
  /* 마우스로 끄는 동안: 캐릭터에서 커서 쪽으로 걸어요. 커서가 멀수록 빨라지고, 캐릭터 위에 있으면 멈춰요 */
  function lead() {
    const me_ = project(pos.x, .7, pos.z), dx = press.cx - me_.x, dy = press.cy - me_.y, d = Math.hypot(dx, dy), k = d < 26 ? 0 : Math.min(1, (d - 10) / 100); stick.on = true; stick.x = k ? dx / d * k : 0; stick.y = k ? dy / d * k : 0;
  }
  function movePlayer(dt) {
    if (posing && posed(dt)) return; if (watch.on && !posing) peering();
    let ix = 0, iz = 0;
    if (free()) {
      if (press && press.mouse && press.moved) lead();
      if (stick.on) { ix = stick.x; iz = stick.y; }
      else if (keys.size) { ix = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0); iz = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0); const l = Math.hypot(ix, iz) || 1; ix /= l; iz /= l; }
      else if (goal) {
        if (goal.spot && goal.spot.on && !goal.spot.on() && !goal.spot.auto) goal = null;
        else {
          if (goal.spot) { goal.x = goal.spot.x; goal.z = goal.spot.z; }
          const d = Math.hypot(goal.x - pos.x, goal.z - pos.z);
          if (goal.spot && d < goal.spot.r * .92) { const s = goal.spot; goal = null; vel.x *= .2; vel.z *= .2; s.run(); }
          else if (d < .25) goal = null;
          else { const t = steer(), dx = t ? t.x - pos.x : 0, dz = t ? t.z - pos.z : 0, q = Math.hypot(dx, dz); if (!t || goal.path && goal.path.length < 2 && q < .25) goal = null; else { const k = goal.path && goal.path.length > 1 ? 1 : Math.min(1, q / .9); ix = dx / q * k; iz = dz / q * k; } }
        }
      }
    }
    /* 언 연못 위에서는 미끌미끌 */
    const grip = 1 - Math.exp(-dt * (!room && winter.icy(pos.x, pos.z) ? 2.1 : 13)), top = (save.shoes ? 7.4 : 5.8) * (save.boost > Date.now() ? MEAL.speed : 1) * (room ? 1 : winter.slow());
    vel.x += (ix * top - vel.x) * grip; vel.z += (iz * top - vel.z) * grip;
    const power = Math.hypot(ix, iz), bx = pos.x, bz = pos.z, p = walk.step(pos, vel.x, vel.z, dt, power ? ix / power : 0, power ? iz / power : 0, power);
    pos.x = p.x; pos.z = p.z;
    const gone = Math.hypot(pos.x - bx, pos.z - bz) / Math.max(dt, .001), speed = Math.min(Math.hypot(vel.x, vel.z), gone * 1.2);
    /* 사방이 막혀 갇혔으면 밖으로 폴짝 */
    trapped = power > .3 && gone < .4 ? trapped + dt : 0;
    if (trapped > .9) { trapped = 0; const out = walk.escape(pos.x, pos.z); if (out) { pos.x = out.x; pos.z = out.z; goal = null; vel.x = vel.z = 0; player.hop(1); audio.pop(); tip('길이 막혀 있어서 폴짝 뛰어나왔어요'); } }
    if (goal && !press) { stuck = gone < 1 ? stuck + dt : 0; if (stuck > .5) { const s = goal.spot; if (s && Math.hypot(s.x - pos.x, s.z - pos.z) < s.r) { goal = null; s.run(); } goal = null; stuck = 0; } }
    /* 발판 위로 걸어 나가기. 전시실에서는 로비로, 나머지는 섬으로 */
    if (room && !away && !room.up && !busy && mayLeave && vel.z > 1.5 && Math.abs(pos.x - (room.outX || 0)) < .9 && pos.z > room.d / 2 - .42) { if (room.back) goRoom(room.back.to, null, true); else leaveRoom(); return; }
    const stepped = player.update(dt, speed, vel.x / 5, clock); footY += (floorY(pos.x, pos.z) - footY) * Math.min(1, dt * 14); player.root.position.set(pos.x, footY, pos.z); slip(player, dt); eating(player, dt);
    if (stepped && inSea()) { for (let i = 0; i < 2; i++) bits.add([pos.x + (Math.random() - .5) * .5, .25, pos.z + .1], [(Math.random() - .5) * .5, .7 + Math.random() * .5, 0], i ? '#FFFFFF' : '#CFF3F8', { life: 1.1, size: .55, gravity: -.2 }); if (Math.random() < .3) audio.bubble(); }
    else if (stepped) { audio.step(false); if (!room && (onSand(pos.x, pos.z) || (XMAS || skyfx && skyfx.cover > .45) && Math.abs(pos.x) > 1.4 && Math.hypot(pos.x / 7.2, (pos.z - 4) / 4.8) > 1) && pos.z < 26 && !(pos.x < -36 && (winter.icy(pos.x, pos.z) || !inWest(pos.x, pos.z) && pos.x < winter.span.r))) prints.add(pos.x, pos.z, vel.x, vel.z); }
  }
  function updateThings(dt) {
    things.forEach((t) => {
      if (t.held) return;
      const age = clock - t.born, m = t.mesh;
      if (t.fall && age < .75) { const q = age / .45; m.position.y = groundY(t.x, t.z) + (q < 1 ? t.fall * (1 - q * q) : Math.sin((q - 1) / .67 * Math.PI) * .3); m.rotation.z = (1 - Math.min(1, q)) * 2; return; }
      m.position.y = groundY(t.x, t.z); m.rotation.z = Math.sin(clock * 1.6 + t.ph) * .05; const s = (t.size || .85) * (t.zone && age < .5 ? smooth(age / .5) : 1); m.scale.setScalar(Math.max(.01, s)); m.visible = Math.abs(t.x - look.x) < view.half && t.z > view.far;
      if (t.auto && mode === 'play' && !room && Math.hypot(t.x - pos.x, t.z - pos.z) < 1.15) { if (roomFor(t.id)) { collect(t.id); removeThing(t); } else bagFull(); }
    });
  }

  function findNear() {
    near = null; if (!free()) return; if (winter.rolling) { near = winter.act; return; } if (posing) { near = posing.t > .5 ? seatSpot() : null; return; }
    let best = 9; allSpots().forEach((s) => { const far = Math.hypot(s.x - pos.x, s.z - pos.z) / s.r; if (far >= 1) return; const d = far + (s.weak ? .25 : 0) - (s.prior || 0); if (d < best) { best = d; near = s; } });
  }
  const promptEl = $('prompt'), actEl = $('actBtn');
  let shownLabel = null, forced = null;
  function actLabel(text, idle, hot) { forced = text; actEl.classList.toggle('hot', !!hot); if (text) { actEl.firstElementChild.textContent = text; actEl.classList.toggle('idle', !!idle); } else shownLabel = undefined; }
  function drawPrompt() {
    const label = near ? near.label : null;
    if (label !== shownLabel) {
      shownLabel = label; promptEl.hidden = !label; promptEl.replaceChildren(); if (label) { const k = document.createElement('kbd'); k.textContent = 'Space'; promptEl.append(k, label); }
      if (!forced) { actEl.firstElementChild.textContent = label ? (near.peer ? '인사하기' : label.length > 5 ? label.split(' ').slice(-2).join(' ') : label) : '점프'; actEl.classList.toggle('idle', !label); }
    }
    if (!$('bang').hidden) { const p = project(pos.x, 2.5, pos.z); $('bang').style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`; }
    promptEl.classList.toggle('under', !!(near && near.peer)); if (!label) return;
    /* 친구 머리 위에는 말풍선이 뜨니까, 친구에게는 발밑에 보여요 */
    if (near.peer) { const q = project(near.x, 0, near.z), v = promptEl.offsetWidth / 2 + 8; promptEl.style.transform = `translate(${clamp(q.x, v, innerWidth - v).toFixed(1)}px, ${Math.min(q.y + 16, innerHeight - 60).toFixed(1)}px) translate(-50%, 0)`; return; }
    const p = project(near.x, near.h, near.z), w = promptEl.offsetWidth / 2 + 8;
    promptEl.style.transform = `translate(${clamp(p.x, w, innerWidth - w).toFixed(1)}px, ${clamp(p.y - 14, innerHeight < 480 ? 84 : 128, innerHeight - 60).toFixed(1)}px) translate(-50%, -100%)`;
  }

  /* ---------- 카메라 ---------- */
  const look = new THREE.Vector3(0, 2, 26), eye = new THREE.Vector3(0, 7, 43), wantLook = new THREE.Vector3(), wantEye = new THREE.Vector3();
  let aspect = 1, camSpeed = 7, lifted = 0;
  const view = { x: 0, half: 30, near: 50, far: -50 }; let viewDirty = true, viewX = 999, viewZ = 999;
  const lens = () => (aspect < .8 ? 50 : 40);
  function resize() { aspect = innerWidth / innerHeight; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = aspect; camera.fov = watch.wet ? camera.fov : lens(); if (lifted) camera.setViewOffset(innerWidth, innerHeight, 0, lifted, innerWidth, innerHeight); else camera.clearViewOffset(); camera.updateProjectionMatrix(); viewDirty = true; }
  addEventListener('resize', resize);
  function cameraFor(t, z, far) {
    if (room && !away) { const q = clamp(z, .62, 1.35) * (aspect < .8 ? 1.12 : 1) * (room.roomy || 1), wide = Math.tan(camera.fov * Math.PI / 360) * 10.8 * q * aspect, lim = Math.max(0, room.w / 2 - wide + .5); wantLook.set(clamp(t.x, -lim, lim), build.on ? .2 : 1.2 + Math.max(0, (room.tall || 0) - 3.4) * .3, build.on ? .9 : -.5 + t.z * (.22 + clamp((room.d - 7.6) * .1, 0, .5)));      /* 넓은 전시관에서는 앞뒤로도 따라가요 */ wantEye.set(wantLook.x, wantLook.y + 4.4 * q, wantLook.z + 10 * q); if (room.gaze) room.gaze(t, q, wantLook, wantEye); return; }
    const tall = aspect < .8 ? 1.12 : 1, x = away ? clamp(t.x, -away.reach, away.reach) : clamp(t.x, winter.open ? WEST.x - 9 : -36, 33);
    wantLook.set(x, 1.75 + (far ? .2 : focusOn ? -.6 : 0) + (t.up || 0), t.z - 1); wantEye.set(x, 2.6 + 5.2 * z * tall + (z > 1.4 ? (z - 1.4) * 5 : 0), t.z + 14 * z * tall);
  }
  const airE = new THREE.Vector3(), airL = new THREE.Vector3(); let sunWide = 1;
  function moveCamera(dt) {
    if (mode === 'fly') {
      const p = plane.root.position, q = smooth((flyT - .5) / .5); cameraFor(PLACE.dock, 1);
      const hx = wantLook.x, hy = wantLook.y, hz = wantLook.z; wantLook.set(p.x * .75, 2 + (p.y + 1.3) * .55, clamp(p.z, 4, 34)).lerp(v3.set(hx, hy, hz), q * .8);
      wantEye.lerp(v3.set(p.x * .35, 10, 50), 1 - q); const k = 1 - Math.exp(-dt * 3.2); eye.lerp(wantEye, k); look.lerp(wantLook, k);
    } else {
      camSpeed += ((focusOn ? 4 : 7) - camSpeed) * Math.min(1, dt * .8); zoom += (zoomGoal - zoom) * Math.min(1, dt * 4);
      if (build.on) { const f = build.focus, q = Math.max(zoom, .95); cameraFor(room ? f : { x: f.x, z: f.z + 2.6 + clamp(build.cover - .25, 0, .2) * 30 }, room ? zoom : q, true); if (!room) wantEye.y += 4.2 * q; const e = 1 - Math.exp(-dt * 7); eye.lerp(wantEye, e); look.lerp(wantLook, e); }
      else if (watch.wet) { if (watch.on) watch.frame(dt, aspect, wantEye, wantLook); const q = watch.cut() ? 1 : 1 - Math.exp(-dt * 9); eye.lerp(wantEye, q); look.lerp(wantLook, q); }
      else { const sat = posing && player.root.position; cameraFor(focusOn || (sat ? { x: sat.x, z: sat.z + .9, up: Math.max(0, sat.y - 1) * .7 } : pos), focusOn ? focusOn.zoom || (focusOn.far ? Math.max(.95, Math.min(zoom, 1.25)) : .8) : zoom, focusOn && focusOn.far); const q = watch.cut() ? 1 : 1 - Math.exp(-dt * camSpeed); if (ride && aloft.on) { airE.lerp(wantEye, q); airL.lerp(wantLook, q); eye.copy(airE); look.copy(airL); aloft.frame(dt, aspect, lens(), eye, look); } else { eye.lerp(wantEye, q); look.lerp(wantLook, q); airE.copy(eye); airL.copy(look); if (ride && ride.rose) aloft.frame(dt, aspect, lens(), eye, look); } }
    }
    if (room) { room.watching = watch.wet; room.face = watch.wet ? watch.face : 0; } const f = watch.wet ? watch.fov : lens(); if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); }
    camera.position.copy(eye); camera.lookAt(look); camera.updateMatrixWorld(); if (room && !away) return;
    const H = land.heaven, pitch = Math.atan2(look.y - eye.y, eye.z - look.z); H.group.position.set(eye.x * .94, eye.y, eye.z); H.group.rotation.x = clamp(pitch + .285, -.5, .04);
    H.uniforms.shift.value = Math.max(0, pitch + .285 - .04) / (camera.fov * Math.PI / 180); H.uniforms.slide.value = eye.x * .012; H.uniforms.aspect.value = aspect;
    const narrow = clamp(aspect / 1.6, .3, 1.1); H.moon.position.x = H.halo.position.x = 15.5 * narrow; H.moon.position.y = H.halo.position.y = aspect < .8 ? -2.5 : 1.4;
    const dist = clamp(Math.abs(wantEye.z - wantLook.z) - 1, 7, 40); scene.fog.near += ((mode === 'fly' ? 44 : dist * 2.11) - scene.fog.near) * Math.min(1, dt * 5); scene.fog.far = scene.fog.near + 48;
    /* 높이 올라가면 안개를 걷고, 그림자와 바다를 넓게 */
    const air_ = ride && ride.m.pano ? aloft.q : 0, clear = smooth(air_ * 2.4); if (air_) { scene.fog.near += (16 - scene.fog.near) * clear; scene.fog.far = scene.fog.near + 48 + 6000 * clear * clear; } H.group.visible = air_ < .5; { const w = air_ > .25 ? aloft.span / 52 : 1; if (w !== sunWide) { sunWide = w; Object.assign(sun.shadow.camera, { left: -26 * w, right: 26 * w, top: 24 * w, bottom: -20 * w, far: 74 * w }); sun.shadow.camera.updateProjectionMatrix(); } }
    sun.target.position.set(look.x, 0, look.z - 3); sun.position.set(look.x - 11 * sunWide, 22 * sunWide, look.z + 13 * sunWide); if (sunWide > 1) { sun.target.position.set((WEST.x - 20 + 41) / 2 * (winter.open ? 1 : 0), 0, 0); sun.position.set(sun.target.position.x - 11 * sunWide, 22 * sunWide, 13 * sunWide); }
    /* 화면에 들어올 만한 나무와 꽃만 골라 그려요 */
    view.half = (eye.z - look.z + 34) * Math.tan(camera.fov * Math.PI / 360) * Math.max(aspect, .7) + 5; view.x = look.x; view.near = eye.z + 3; view.far = eye.z - 62;
    if (away) return; if (air_ > .05) { view.half = 999; view.near = 999; view.far = -999; }
    if (viewDirty || Math.abs(viewX - look.x) > 2 || Math.abs(viewZ - eye.z) > 2 || clock < shaking) { viewDirty = false; viewX = look.x; viewZ = eye.z; land.flocks.forEach((f) => f.update(view)); }
  }

  /* 캐릭터(꾸미는 중에는 옮기는 물건) 앞을 가린 집이나 나무는 그 둘레만 비쳐 보이게 (paper.js의 SEE) */
  function seeThrough() {
    const it = build.on ? !room && build.subject : null; if (!player || mode !== 'play' || build.on && !it || leaving || watch.wet || ride && (ride.m.pick || ride.m.pano)) { SEE.w = 0; return; }
    const at = it || (ride ? player.root.position : pos), front = it ? it.front : .2, wide = it ? it.wide : ride ? .75 : 1.75, mid = ride ? ride.m.size : 1;
    camera.updateMatrixWorld(); const y = it ? 0 : player.root.position.y, drop = room && !away ? 0 : bendDrop(at.z, camera.position.z), h = renderer.domElement.height, w = renderer.domElement.width;
    v3.set(at.x, y + mid - drop, at.z).applyMatrix4(camera.matrixWorldInverse); const far = -v3.z; if (far < 1) { SEE.w = 0; return; }
    v3.applyMatrix4(camera.projectionMatrix); SEE.set((v3.x + 1) / 2 * w, (v3.y + 1) / 2 * h, far + (y + 1) * camera.matrixWorldInverse.elements[6] - front, wide / far / Math.tan(camera.fov * Math.PI / 360) * h / 2);
  }

  /* ---------- 비행기로 도착 ---------- */
  const route = landingRoute(DOCK), fly = { yaw: 1.2, roll: 0 }, FLY = 6.2;
  let flyT = 0, splashed = false, landed = true, offing = false;
  const dockAt = () => (away && away.plane ? [away.plane[0], WATER, away.plane[1]] : DOCK);
  function restPlane() { const p = plane.root.position, D = dockAt(); p.set(D[0], WATER + Math.sin(clock * 1.5) * .07, D[2]); plane.root.rotation.set(Math.sin(clock * 1.1) * .015, Math.PI, Math.sin(clock * 1.3 + 1) * .025); }
  function updatePlane(dt) {
    if (leaving) return;
    if (landed) { restPlane(); return; }
    flyT = Math.min(1, flyT + dt / FLY); const w = flyAlong(plane, route, 1 - Math.pow(1 - flyT, 1.7), dt, fly); plane.prop.rotation.z += dt * (34 - 24 * flyT);
    if (w && !splashed) { splashed = true; audio.splash(); [-1.4, 1.4].forEach((q) => bits.burst([plane.root.position.x + q, WATER + .5, plane.root.position.z], 34, ['#FFFFFF', '#DCEBFF', '#B2D0F7'], { speed: 6, up: 5, life: 1.4 })); }
    if (w && flyT < .95) spray(bits, plane, fly.yaw, dt, (1 - flyT) * 3);
    if (flyT >= 1) { landed = true; stepOff(); }
  }
  const seatAt = () => { plane.root.updateMatrixWorld(); return v3.copy(plane.seat).applyMatrix4(plane.root.matrixWorld); };
  /* 비행기에서 폴짝 내리기 */
  async function hopOff() {
    const from = seatAt().clone(); audio.pop(); hopping = true;
    await tween(.75, (t) => { const q = smooth(t); player.root.position.set(from.x + (pos.x - from.x) * q, from.y * (1 - q) + .02 + Math.sin(t * Math.PI) * 1.9, from.z + (pos.z - from.z) * q); player.body.rotation.y = t * 6.283; });
    hopping = false; audio.step(false); bits.burst([pos.x, .3, pos.z], 24, ['#FFFDF6', PAPER.yellow, PAPER.pink], { speed: 2.6, life: 1 });
  }
  let hopping = false;
  async function stepOff() {
    if (offing) return; offing = true; $('skipBtn').hidden = true; restPlane(); await hopOff(); mode = 'play'; offing = false; camSpeed = 1.8; player.hop(.6); document.body.classList.remove('on-cover'); welcome();
  }
  function skipFlight() { if (mode !== 'fly' || landed) return; audio.planeStop(); landed = true; flyT = 1; cameraFor(PLACE.dock, 1); eye.copy(wantEye); look.copy(wantLook); stepOff(); }
  $('skipBtn').addEventListener('click', skipFlight);
  let greeted = false;
  /* 3일 특별전이 바뀌었다는 쪽지: 차례마다 한 번 */
  function tellLot() { const q = special(); if (!save.kit || !q.free.length || save.met.lotip === q.no + 1) return; save.met.lotip = q.no + 1; touch(); audio.paper(); tip(`곰실 상점 특별전이 바뀌었어요! 이번에는 '${q.name}', ${q.last}까지 세 가지를 만날 수 있어요`, 6500); }
  function welcome() {
    setTimeout(() => { if (mode === 'play' && !panels.open && !busy) tellLot(); }, 34000);
    if (Object.keys(save.goals).length > 1) setTimeout(() => { if (mode === 'play') contest.hello(); }, 6500); setTimeout(() => trophies.load(), 1500);
    /* 예전에 가방으로 받은 트로피가 진열장으로 옮겨진 것을 한 번 알려줘요 */
    if (!save.met.cased) { const had = Object.keys(save.seen).some((i) => ITEMS[i] && ITEMS[i].cased); if (!had) { save.met.cased = 1; touch(); } else setTimeout(() => { if (mode === 'play' && !panels.open && !busy && !save.met.cased) { save.met.cased = 1; touch(); tip('이제 트로피는 가방 대신 집의 트로피 진열장에 저절로 놓여요', 6000); } }, 15000); }
    if (save.kit && !XMAS) setTimeout(() => { if (mode === 'play' && !panels.open && !busy && news.unread() && save.met.papert !== news.issueNow()) { save.met.papert = news.issueNow(); touch(); audio.paper(); tip('꼬끼오! 새 종이섬 신문이 나왔어요. 게시판이나 마을사무소에서 읽어 보세요', 6500); } }, 27000);
    if (Object.keys(save.goals).length > 1) setTimeout(() => { if (mode !== 'play') return; const two = turnip.news() && gallery.news(); turnip.tell(); if (two) setTimeout(() => { if (mode === 'play') gallery.tell(); }, 7000); else gallery.tell(); }, 13500);
    if (cloud.cut) { tip(`섬의 물건 값이 새로 정해졌어요. 가진 솔방울도 3분의 1로 바뀌었어요 (${won(cloud.cut)}개 → ${won(save.coins)}개)`, 7000); cloud.cut = 0; return; }
    if (how === 'back' || how === 'merged') { tip(`${CAST[save.who].name}의 기록을 불러왔어요! ${how === 'merged' ? '따로 놀던 기록도 하나로 합쳤어요' : '하던 곳부터 이어서 해요'}`, 4600); return; }
    if (save.kit && tripOpen()) { tip('탐험을 하다가 나왔네요! 선착장의 비행기를 타면 공짜로 이어서 할 수 있어요', 6000); return; }
    if (!save.met.sea && Object.keys(save.goals).length && !XMAS) { tip('새 소식! 왼쪽 아래 바닷가에 거북이 한 마리가 찾아왔어요. 말을 걸어 보세요', 6500); return; }
    if (save.kit && !save.met.trips && !XMAS) { tip(`새 소식! 선착장의 비행기를 타면 탐험 섬에 갈 수 있어요. 오늘은 ${TRIPS[tripToday()].name}!`, 6500); return; }
    if (Object.keys(save.goals).length) { tip(XMAS ? '메리 크리스마스! 종이섬에 돌아왔어요' : NEWYEAR ? '새해맞이 이벤트 중! 광장에서 복주머니를 열어 보세요' : '종이섬에 돌아왔어요!', NEWYEAR ? 5200 : 3600); return; }
    if (!greeted) tip(`${XMAS ? '메리 크리스마스! ' : ''}${ISLAND.name}에 온 걸 환영해요!`, 3600);
    setTimeout(() => { if (free()) tip(touchDevice ? '화면을 밀어서 걷고, 궁금한 걸 톡 눌러 보세요' : '방향키나 마우스로 걷고, 스페이스로 말을 걸어 보세요', 5000); }, greeted ? 600 : 3900);
  }

  /* ---------- 매 프레임 ---------- */
  let last = performance.now(), slow = 0, frames = 0, posAt = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    const raw = (t - last) / 1000; last = t; const dt = Math.min(raw, mode === 'play' && !leaving ? .05 : .12); clock += dt;
    tweens.forEach((w) => { w.t = Math.min(1, w.t + dt / w.sec); w.fn(w.t); if (w.t >= 1) { tweens.delete(w); w.done(); } });
    applyMood(Math.min(1, dt * 2.5)); if (xmas && !room) xmas.update(dt, clock, look, mood.glow); weather(); if (away) away.update(dt, clock); if (skyfx) skyfx.update(dt, clock, look, air, air.pile, !room, winter.here() ? 0 : ride && aloft.q > .1 ? 0 : 1); land.water.update(clock, look, ride && aloft.q > .2 ? 2.4 : 1); land.sails.rotation.z = -clock * .6;
    town.trees.forEach((q) => { if (q.shake > 0) { q.shake = Math.max(0, q.shake - dt * 1.4); q.tilt = Math.sin(q.shake * 26) * .12 * q.shake; q.fruit.tilt = q.tilt; } });
    land.rocks.forEach((r) => { if (r.bounce > 0) { r.base = r.base || r.s; r.bounce = Math.max(0, r.bounce - dt * 4); r.s = r.base * (1 - Math.sin(r.bounce * Math.PI) * .12); } });
    land.heaven.clouds.forEach((c, i) => { c.position.x = c.userData.x + Math.sin(clock * .05 + i * 2) * 2.5; c.rotation.z = Math.sin(clock * .4 + i) * .015; });
    updatePlane(dt); updateFish(dt); angler.update(dt, clock); golden.update(dt, clock); chance.update(dt, clock); tricks.update(dt, clock, mode === 'play' && !leaving); raccoon.update(dt, clock, !!player && outside()); parcel.update(dt); glass.update(clock); town.frame(dt, view, clock); flutter(); spotMark.update(dt); build.frame(dt, aspect); if (player) player.root.visible = !(room && build.on); if (room && !away) { room.update(dt, clock); watchSets(); } if (social) social.update(dt, clock);
    if (player) {
      if (!room || away && away.sea) { if (!riding && !room) turtle.look = Math.hypot(pos.x - SHORE.x, pos.z - SHORE.z) < 6 ? clamp(Math.atan2(SHORE.z - pos.z, pos.x - SHORE.x - 1.4), -.9, 1.2) * .8 : 0; turtle.update(clock, room && gait === 'rest' ? 'float' : gait); }
      if (riding) { player.update(dt, 0, 0, clock); if (player.ghost) player.ghost.visible = false; player.root.position.copy(backAt()); } else if (leaving || hopping && mode === 'play') { /* 비행기가 데려가요 */ } else if (mode === 'fly') { if (!offing) { player.update(dt, 0, 0, clock); if (player.ghost) player.ghost.visible = false; player.root.position.copy(seatAt()); player.body.rotation.z += fly.roll * .5; } } else if (ride) rideOn(dt); else movePlayer(dt);
      [...Object.values(npcs), ...Object.values(keepers)].forEach((n) => { if (talk.open && !guestroom.here && $('talkName').textContent === n.info.name && $('talkNext').hidden) n.talking = .1; roam(n, dt); if (!busy && Math.random() < dt * .06) n.hop(.4); });
      skyfire.update(clock); turnip.update(dt, clock, mode === 'play' && free() && !room); gallery.update(dt, clock, mode === 'play' && free() && !room); winter.update(dt, clock, mode === 'play' && !room && !leaving, air.sky === 'snow', ride ? smooth(aloft.q * 1.5) : 0); land.far.position.y = ride ? -26 * smooth(aloft.q * 1.5) : 0; guestroom.update(dt, clock); ranch.update(dt, clock); hunt.update(dt, clock); if (mode === 'play' && !room) blossom.update(dt, clock); pets.update(dt, clock, mode === 'play' && !leaving && !(room && build.on)); settle(); if (mode === 'play' && !busy && !panels.open && !leaving && !plaques.tick(clock)) { book.tick(clock); if (!away && !inSea()) todo.tick(clock); } grow(); updateThings(dt); birds.update(dt, clock, view, !room && mode === 'play'); records.update(dt, clock, !room && mode === 'play'); findNear(); drawPrompt(); prints.update(dt); updateRod(dt); drawCoins(dt);
      if (mode === 'play' && !leaving && clock > posAt) { posAt = clock + 3; const p = here(); if (!save.pos || Math.hypot(save.pos[0] - p.x, save.pos[1] - p.z) > .5) { save.pos = [Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]; touch(); } }
    }
    moveCamera(dt); bits.update(dt); showing(dt); seeThrough(); if (mill.on) mill.frame(dt); else if (sled.on) sled.frame(dt); else if (icefish.on) icefish.frame(dt); else if (gaze.on) gaze.frame(dt); else if (contest.show.on) contest.show.frame(dt); else if (!covered) renderer.render(room ? room.scene : scene, camera);      /* 대회 중이나 바닷속으로 내려가는 동안에는 섬이 안 보여서 그리지 않아요 */
    if (mode === 'play' && !document.hidden) { if (raw > .2) return; slow += raw > .031 ? 1 : 0; if (++frames >= 90) { if (slow > 55 && pixelRatio <= 1) sun.castShadow = false; if (slow > 55 && pixelRatio > 1) { pixelRatio = Math.max(1, pixelRatio - .35); renderer.setPixelRatio(pixelRatio); resize(); } slow = frames = 0; } }
  }

  /* ---------- 시작 ---------- */
  function enter(id, arrive) {
    save.who = id; touch(); player = new Sticker(id, art[id], true); player.ghost.material.opacity = .85; cast.push(player); scene.add(player.root);
    const guests = guestArt = villagerArt(Object.keys(RESIDENTS), { hats: false });
    Object.keys(RESIDENTS).filter((key) => !RESIDENTS[key].room).forEach((key) => {
      const s = new Sticker(key, guests[key]), { x, z } = PLACE[key]; cast.push(s); scene.add(s.root); s.root.position.set(x, 0, z); npcs[key] = s;
      s.spot = { x, z, h: s.info.height + .5, r: 2.4, label: `${s.info.name}에게 말 걸기`, run: () => talkTo(key) };
    });
    rainwear(); turnip.arrive(); gallery.arrive(); winter.arrive();
    social = createSocial({ tricks, contest, onWow(p, id, m) { shows.play(id, p.name + p.who, ITEMS[id].kind === 'wear' ? () => { const q = p.sticker.root.position; return [q.x, Math.max(0, q.y), q.z]; } : [m.x, m.y, m.z], { wear: ITEMS[id].kind === 'wear', quiet: 1 }); }, getSeat: () => seatWire(posing), getLine: lineWire, angler, onFeed: (at) => { if (room && room.feed && (!room.dive || watch.wet)) room.feed(at); }, onEat: (p, id) => serve(p.sticker, id, (n, sip) => { if (!room || p.room === room.id) munch(p.sticker, n, sip, (TREATS[id] || {}).fill); }), pets, scene, art, cast, pos, vel, project, audio, bits, tip, talk, scene_, coins, note, panels, onLift(px) { if (px !== lifted) { lifted = px; resize(); } }, groundY: floorY, getRoom: () => room, getPlayer: () => player, isPlaying: () => mode === 'play' && !leaving, isBusy: () => busy || panels.open || build.on || mode !== 'play', onSky: (name, till) => skyfire.heard(name, till), onFire(name) { if (newyear) { tip(`${josa(name, '이', '가')} 불꽃을 쏘아 올렸어요!`); newyear.fireworks(); } }, onCount(n) { $('crowdText').textContent = `친구들 ${n + 1}명`; $('menuCount').textContent = n; $('menuCount').hidden = !n; } });
    $('picker').hidden = true; canvasEl.focus({ preventScroll: true }); drawGoal(); checkMail(); loadShare(); atm.arrive();
    if (arrive && !reduceMotion) { mode = 'fly'; landed = false; flyT = 0; eye.set(-6, 10, 52); look.set(-16, 9, 10); audio.plane(FLY); setTimeout(() => { if (mode === 'fly' && !landed) $('skipBtn').hidden = false; }, 1200); return; }
    if (!arrive && save.pos && walkable(...save.pos)) [pos.x, pos.z] = save.pos;
    mode = 'play'; document.body.classList.remove('on-cover'); cameraFor(pos, 1); eye.copy(wantEye); look.copy(wantLook); footY = groundY(pos.x, pos.z); welcome();
  }
  /* 같은 캐릭터가 다른 화면에서 들어오면 여기는 쉬어요. 두 곳에서 한꺼번에 저장하면 기록이 섞여요 */
  whenMoved((reset) => { leaving = true; live.send('bye', {}); panels.close(); if (build.on) build.close(); $('movedText').textContent = reset ? '종이섬이 새로 시작됐어요!' : `다른 화면에서 ${josa(CAST[save.who].name, '으로', '로')} 놀고 있어요`; $('movedNote').hidden = reset; $('movedBtn').textContent = reset ? '새 섬으로 가기' : '여기서 이어하기'; $('moved').hidden = false; $('movedBtn').focus(); });
  $('movedBtn').addEventListener('click', () => location.reload());
  /* 켜 둔 화면에 새 버전이 나온 걸 알려 줘요. 5분마다, 그리고 화면으로 돌아왔을 때 살펴봐요 */
  let versionAt = Date.now(), versionWait = 0;
  async function lookVersion() {
    if (!window.islandVersion || document.hidden || Date.now() < versionWait || Date.now() - versionAt < 60000) return; versionAt = Date.now();
    try { const r = await fetch('version.json', { cache: 'no-store' }), q = r.ok ? await r.json() : null; if (q && q.v && q.v !== window.islandVersion && $('update').hidden) { $('update').hidden = false; audio.paper(); } } catch { /* 연결이 끊겼으면 다음에 */ }
  }
  setInterval(lookVersion, 5 * 60000); document.addEventListener('visibilitychange', lookVersion);
  $('updateBtn').addEventListener('click', async () => { $('updateBtn').disabled = true; flush(); await Promise.race([push(), wait(4000)]).catch(() => {}); location.reload(); });
  $('updateLater').addEventListener('click', () => { $('update').hidden = true; versionWait = Date.now() + 15 * 60000; });
  resize(); restPlane(); applyMood(1); worldChanged(); if (known) sproutAll(); window.villageReady = true;
  requestAnimationFrame((t) => { last = t; frame(t); });
  /* 새로고침해도 비행기가 또 뜨지 않게 주소를 정리해요 */
  const fromVillage = params.get('from') === 'village';
  if (fromVillage) history.replaceState(null, '', location.pathname);
  await wait(250); raise();
  document.addEventListener('pointerdown', () => audio.autoStart(), { once: true }); document.addEventListener('keydown', () => audio.autoStart(), { once: true });
  if (newcomer) {
    $('helloTitle').textContent = XMAS ? HELLO.xmas : NEWYEAR ? HELLO.newyear : HELLO.title; $('helloArt').append(...HELLO.icons.map((id) => icon(id, 52))); $('helloText').append(...HELLO.lines.map((t) => Object.assign(document.createElement('p'), { textContent: t })));
    $('hello').hidden = false; $('helloBtn').focus({ preventScroll: true }); await new Promise((r) => $('helloBtn').addEventListener('click', r, { once: true })); audio.autoStart(); audio.paper(); greeted = true; $('hello').hidden = true;
  }
  if (known) enter(known, fromVillage || !save.goals.office && !save.pos);
  else {
    let picked = false;
    ['bird', 'puppy', 'seola'].forEach((id) => {
      const b = document.createElement('button'), img = new Image(), name = document.createElement('b'), n = document.createElement('span'); b.type = 'button'; b.className = 'pick'; img.src = CAST[id].src; img.alt = ''; name.textContent = CAST[id].name; n.textContent = '기록 보는 중...'; peek(id).then((s) => { n.textContent = s ? `솔방울 ${won(s.coins)}개 · ${ago(s.at)}` : '처음부터 시작하기'; });
      b.append(img, name, n); b.addEventListener('click', async () => { if (picked) return; picked = true; audio.autoStart(); n.textContent = '불러오는 중...'; how = await openCharacter(id); await whoAmI(); worldChanged(); sproutAll(); enter(id, !save.goals.office && !save.pos); }); $('picks').append(b);
    });
    $('picker').hidden = false;
  }
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.island = { tricks, raccoon, parcel, golden, angler, get fishing() { return fishing; }, schools, cast_, glass, chance, skyfire, gallery, turnip, watch, ranch, hunt, blossom, share, loadShare, flushShare, guestroom, aloft, winter, sled, icefish, news, tearoom, corners, windRide, gaze, birds, records, tuneIn, sail, voyage, story, turtle, enterRoom, swallow, sneeze, book, mill, contest, trophies, pets, air, weather, weigh, inSeason, get fishing() { return fishing; }, mail, checkMail, inbox, world, me, walk, canWalk, get goal() { return goal; }, set goal(g) { goal = g; }, town, build, places, goRoom, leaveRoom, get room() { return room; }, bits, talk, get social() { return social; }, pos, save, land, things, schools, npcs, scene, camera, renderer, panels, view, coins, get state() { return { mode, busy, near: shownLabel, fishing: fishing && fishing.phase, pixelRatio, zoom, goal }; }, go(x, z) { pos.x = x; pos.z = z; cameraFor(pos, zoom); eye.copy(wantEye); look.copy(wantLook); }, zoomTo(z) { zoom = zoomGoal = z; }, act };
}
start().catch((e) => { console.error(e); window.showFallback(); });
