/* 구름 걷는 폭죽 (천문대): 밤인데 구름이 꼈으면, 솔방울을 내고 폭죽을 쏘아 30분 동안 하늘을 열어요.
   누가 쏘든 온 섬의 하늘이 함께 맑아져서, 그동안은 친구들도 공짜로 별을 봐요. 쏜 시각은 나눠 보는 공책(share.js)에 적어요.
   보이는 하늘만 바뀌고, 날씨를 타는 물고기와 곤충은 원래 날씨를 따라요 (weather.js의 seenSky) */
import { ISLAND } from './data.js';
import { save, touch } from './save.js';
import { world, live } from './net.js';
import { jot, others, bookOf, penName } from './share.js';
import { skyNow, clockNow, clearLeft, openSky, sunNow, timeText } from './weather.js';
import { won, josa } from './panels.js';

export const SKYFIRE = { cost: 300, min: 30 };
const H = 3600e3, KST = 9 * H, LONG = SKYFIRE.min * 60e3, COLORS = ['#FFE27A', '#F58FB0', '#8ACBF1', '#9BE0B0', '#FFB48A', '#D9C8FF'];

/* look(cover): 망원경을 들여다봐요. cover가 있으면 폭죽으로 그 구름을 걷는 장면부터 · outside(): 지금 바깥에서 하늘이 보이는지 */
export function createSkyfire({ audio, bits, coins, tip, talk, scene_, pos, look, outside, quiet, weather }) {
  const skew = () => (world.mode === 'shared' ? world.skew * 1000 : 0), now = () => clockNow() + skew(); let told = 0, teller = '', at = 0;
  /* 가장 늦게까지 열린 하늘과 그걸 연 친구 */
  const best = () => [[save.met.sky || 0, save.who], [told, '', teller], ...others().map((w) => [bookOf(w).sky || 0, w])].filter(([t]) => t <= now() + LONG + 60e3).sort((a, b) => b[0] - a[0])[0] || [0, save.who];
  const sync = (till = 0) => openSky(Math.max(till, best()[0]) - skew());
  const minutes = () => Math.max(1, Math.ceil(clearLeft() / 60e3));

  /* 다음에 저절로 맑아지는 밤 */
  function nextClear() {
    for (let i = 1; i < 169; i++) { const ms = clockNow() + i * H, s = skyNow(ms); if (!s.night || s.sky !== 'sunny') continue; const t = new Date(ms + KST), day = Math.floor(t / 864e5) - Math.floor((clockNow() + KST) / 864e5); return `${day === 0 ? '오늘' : day === 1 ? '내일' : `${day}일 뒤`} ${t.getUTCHours() < 12 ? '새벽' : '저녁'}`; } return '';
  }
  const WHY = { cloudy: '구름이 별을 덮고 있구먼. 망원경으로도 이불 속은 못 본다네.', rain: '비구름이 별을 덮고 있구먼. 망원경으로도 이불 속은 못 본다네.', snow: '눈구름이 별을 덮고 있구먼. 망원경으로도 이불 속은 못 본다네.' };
  function lookUp() {
    const s = skyNow(), when = nextClear();
    if (!s.night) { scene_({ x: 0, z: -.5 }, () => talk.say('owl', [`낮에는 별이 햇빛 이불을 덮고 있다네. 해가 지고 다시 뜰 때까지가 별의 시간이지. 오늘은 ${timeText(sunNow().set)}에 해가 진다네.`, when ? `내 수첩에는 ${when}에 하늘이 맑다고 적혀 있네. 구름이 끼면 내가 구름 걷는 폭죽을 쏘아 줄 수도 있지. 부엉.` : '이번 주는 구름이 많구먼. 그래도 밤에 오면 내가 구름 걷는 폭죽을 쏘아 줄 수 있다네. 부엉.'])); return; }
    if (s.sky === 'sunny') { look(); return; }
    if (clearLeft()) { look(); return; }      /* 남은 시간은 별 화면 위쪽에 나와요 (stargaze.js) */
    const dawn = Math.ceil(s.dawn / 60e3), C = ISLAND.coin;
    scene_({ x: 0, z: -.5 }, async () => {
      const a = await talk.say('owl', [WHY[s.sky], when ? `내 수첩에는 ${when}에 하늘이 맑다고 적혀 있네.` : '이번 주에는 맑은 밤이 없구먼.', `기다리기 어려우면 구름 걷는 폭죽을 쏘아 주겠네. 구름이 깜짝 놀라 ${SKYFIRE.min}분쯤 달아나지. 화약값은 ${C} ${SKYFIRE.cost}개일세.${dawn < SKYFIRE.min ? ` 다만 곧 아침이라 오늘은 ${dawn}분밖에 못 본다네.` : ''}`], [['fire', `폭죽 쏘기 (${SKYFIRE.cost}개)`], ['no', '다음에 볼게요']]);
      if (a !== 'fire') return; if (save.coins < SKYFIRE.cost) { audio.nibble(); await talk.say('owl', [`이런, ${C}이 ${won(SKYFIRE.cost - save.coins)}개 모자라는구먼. 화약은 외상이 안 된다네. 부엉.`]); return; }
      await talk.say('owl', ['좋네! 귀를 막고 하늘을 보게나. 하나, 둘... 부엉!']); setTimeout(() => fire(s.sky), 60);
    });
  }
  function fire(cover) {
    if (!clearLeft()) { if (save.coins < SKYFIRE.cost) return; const till = Math.round(now() + LONG); coins(-SKYFIRE.cost); save.met.sky = till; touch(); jot((d) => { d.sky = Math.max(d.sky || 0, till); }, true); live.send('sky', { u: till }); sync(); weather(); }
    look(cover);
  }
  /* 친구가 폭죽을 쏘았어요 */
  function heard(name, till) {
    if (!Number.isFinite(till) || till < now() || till > now() + LONG + 60e3 || Math.abs(till - told) < 1000) return; told = till; teller = name; const was = clearLeft(); sync(till); weather(); if (was) return;
    if (outside()) show(); if (quiet()) tip(`${josa(name, '이', '가')} 폭죽으로 구름을 걷어 냈어요! ${minutes()}분 동안 천문대에서 별을 볼 수 있어요`, 6500);
  }
  /* 밖에 있을 때 머리 위로 터지는 종이 폭죽 */
  function show() { for (let i = 0; i < 6; i++) setTimeout(() => { if (!outside()) return; const x = pos.x + (Math.random() - .5) * 11, z = pos.z - 2 - Math.random() * 4, y = 4.2 + Math.random() * 1.6; audio.puff(); for (let j = 0; j < 5; j++) bits.add([x, .6 + j * .25, z], [0, y * 1.5, 0], '#FFE27A', { life: .62, size: .9, gravity: 2 }); setTimeout(() => { if (!outside()) return; audio.boom(); const c = COLORS[Math.floor(Math.random() * 6)]; bits.burst([x, y, z], 40, [c, COLORS[i], '#FFFDF6'], { speed: 3.6, up: .5, gravity: 1.3, life: 1.8, size: 1.9 }); }, 620); }, i * 480); }
  /* 천문대에서 부엉이와 얘기할 때 덧붙이는 말 */
  const line = () => { const s = skyNow(), [, who, name] = best(); if (!clearLeft() || !s.night || s.sky === 'sunny') return ''; return who === save.who ? `자네가 연 하늘이 아직 ${minutes()}분 남았다네. 어서 망원경으로 가 보게!` : `${josa(name || penName(who), '이', '가')} 구름을 걷어 놓았다네. 앞으로 ${minutes()}분은 그냥 봐도 되네!`; };
  return { lookUp, heard, line, sync, update(clock) { if (clock < at) return; at = clock + 3; sync(); } };
}
