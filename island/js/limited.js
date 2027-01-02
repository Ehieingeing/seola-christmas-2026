/* 리미티드: 온 섬에 하나뿐이라 먼저 산 사람이 주인이에요. 팔리면 다시 안 나와요.
   limited: 1 은 팔릴 때까지 늘 있는 명품(goods.js), limited: 2 는 3일마다 세 가지씩 바뀌는 특별 리미티드(lots.js).
   기증 장부(island_donate)에 먼저 이름을 적은 사람이 사는 것으로 해서, 둘이 동시에 눌러도 한 사람만 살 수 있어요 */
import { ITEMS } from './data.js';
import { save, touch, flush, addItem } from './save.js';
import { world, donate, myName, serverNow } from './net.js';
import { LOTS } from './lots.js';
import { clockNow } from './weather.js';

export const LIMITED = Object.keys(ITEMS).filter((id) => ITEMS[id].limited).sort((a, b) => ITEMS[a].cost - ITEMS[b].cost);
const ALWAYS = LIMITED.filter((id) => ITEMS[id].limited === 1);
export const onShelf = () => ALWAYS.filter((id) => !world.sold[id]);

/* ---------- 3일마다 바뀌는 특별 리미티드 ----------
   한국 시간으로 FIRST 날 0시부터 3일씩 한 차례예요. 차례마다 줄 맨 앞의 셋을 내놓고, 안 팔린 것은 줄 맨 뒤로 가요.
   팔린 것은 줄에서 빠지니까, 한 바퀴(열 차례, 한 달)가 지나면 남은 것끼리 다시 나와요.
   차례 도중에 팔려도 그 차례에는 자리에 남아 '팔렸어요'로 보여요. 서버 시각과 팔린 시각만으로 정해져서 모두에게 똑같이 보여요 */
export const DAYS = 3;
const FIRST = Date.parse('2027-01-03T00:00:00+09:00') / 1000, LONG = DAYS * 86400, LINE = LOTS.flatMap((l) => l.ids);
const now = () => clockNow() / 1000 + world.skew;
export const turnNow = () => Math.max(0, Math.floor((now() - FIRST) / LONG));
const startOf = (p) => (p ? FIRST + p * LONG : -Infinity);
let kept = { key: '' };
function lineUp(p) {
  const key = `${p}|${LINE.map((id) => (world.sold[id] ? Math.round(world.sold[id].at) : '')).join()}`; if (kept.key === key) return kept;
  let line = LINE, list = []; for (let i = 0; i <= p; i++) { line = line.filter((id) => !(world.sold[id] && world.sold[id].at < startOf(i))); list = line.slice(0, 3); line = [...line.slice(3), ...list]; }
  const same = LOTS.find((l) => list.length === 3 && list.every((id) => l.ids.includes(id))), next = line.filter((id) => !world.sold[id]).slice(0, 3);
  const after = LOTS.find((l) => next.length && next.every((id) => l.ids.includes(id))), soon = !next.length ? '' : after ? `'${after.name}'` : '다시 만나는 친구들';
  return (kept = { key, list, next, soon, name: same ? same.name : '다시 만나요', say: same ? same.say : '아직 주인을 못 만난 친구들이 다시 왔어. 이번엔 꼭 데려가 줘!' });
}
/* 지금 차례: list 세 가지 · next 다음 차례 (그사이 팔리면 달라져요) · name, say 주제와 곰실의 한마디 · left 남은 시간(초) · last 마지막 날 · no 몇 번째 */
export function special() {
  const no = turnNow(), q = lineUp(no), end = FIRST + (no + 1) * LONG, d = new Date((end - 3600) * 1000 + 9 * 3600e3);
  return { no, ...q, left: Math.max(0, end - now()), last: `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`, free: q.list.filter((id) => !world.sold[id]) };
}
export const leftText = (s) => { const h = Math.floor(s / 3600), d = Math.floor(h / 24); return d ? `${d}일 ${h % 24}시간` : h ? `${h}시간 ${Math.floor(s % 3600 / 60)}분` : `${Math.max(1, Math.ceil(s / 60))}분`; };
/* 살 수 있는 것: 늘 있는 명품과 지금 차례의 셋 */
export const canBuy = (id) => !world.sold[id] && (ALWAYS.includes(id) || special().list.includes(id));
/* 도록에 이름을 보여도 되는 것: 늘 있는 것, 팔린 것, 한 번이라도 나온 것 */
export const known = (id) => ALWAYS.includes(id) || !!world.sold[id] || LINE.indexOf(id) < (turnNow() + 1) * 3;
/* 도록에 적는, 특별전이 처음 열리는 날 */
export const lotDay = (i) => { const d = new Date((FIRST + i * LONG + 9 * 3600) * 1000); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; };
/* 상점 안 진열대가 바뀌었는지 */
export const caseKey = () => { const s = special(); return `${s.no}:${s.list.map((id) => `${id}${world.sold[id] ? '*' : ''}`).join()}`; };

/* coins(n): 솔방울 더하고 빼기 · got(id): 가방에 들어왔을 때 */
export function createLimited({ coins, got }) {
  /* lim: 사겠다고 한 때 · limx: 그 일이 끝난 때. 기기끼리 기록을 합칠 때 큰 값이 남아서, 지우지 않고 나중 시각을 적어요 */
  const asked = (id) => save.met[`lim:${id}`] || 0, open = (id) => asked(id) > (save.met[`limx:${id}`] || 0), won = new Set();
  const end = (id) => { save.met[`limx:${id}`] = Math.max(Date.now(), asked(id)); touch(); };
  /* 사겠다고 한 것 가운데 장부에 내 이름이 적힌 것만 값을 치르고 받아요. 답이 오다가 끊겼어도 다음에 들어오면 이어져요 */
  function settle() {
    LIMITED.forEach((id) => {
      if (!open(id)) return; const s = world.sold[id];
      if (!s) { if (Date.now() - asked(id) > 6e5) end(id); return; }
      const mine = s.v === save.who && (s.at - world.skew) * 1000 >= asked(id) - 15e3; end(id); if (!mine) return;
      addItem(id); coins(-Math.min(save.coins, ITEMS[id].cost)); got(id); won.add(id); flush();
    });
  }
  /* 'ok' 샀음 · 'taken' 한발 늦음 · 'gone' 그사이 진열이 바뀜 · 'offline' 연결이 안 됨 · 'poor' 솔방울이 모자람 */
  async function claim(id) {
    if (!LIMITED.includes(id) || world.sold[id]) return 'taken'; if (!canBuy(id)) return 'gone'; if (save.coins < ITEMS[id].cost) return 'poor';
    won.delete(id); if (!open(id)) save.met[`lim:${id}`] = Date.now(); touch(); flush();
    const r = await donate(id); if (r === 'ok' && !world.sold[id] && !won.has(id)) world.sold[id] = { n: myName(), v: save.who, at: serverNow(), w: 0 };
    settle(); return won.has(id) ? 'ok' : r === 'offline' ? 'offline' : 'taken';
  }
  /* 새로 팔린 것: 섬에 들어온 다음에 다른 친구가 산 것만 알려 줘요 */
  let seen = null;
  function news() { const all = Object.keys(world.sold), fresh = seen ? all.filter((id) => !seen.has(id) && !won.has(id)) : []; seen = new Set(all); return fresh.map((id) => ({ id, n: world.sold[id].n })); }
  return { claim, settle, news };
}
