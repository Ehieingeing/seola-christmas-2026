/* 리미티드 명품: 온 섬에 하나뿐이라 먼저 산 사람이 주인이에요. 팔리면 모두의 상점에서 사라져요.
   기증 장부(island_donate)에 먼저 이름을 적은 사람이 사는 것으로 해서, 둘이 동시에 눌러도 한 사람만 살 수 있어요 */
import { ITEMS } from './data.js';
import { save, touch, flush, addItem } from './save.js';
import { world, donate, myName, serverNow } from './net.js';

export const LIMITED = Object.keys(ITEMS).filter((id) => ITEMS[id].limited).sort((a, b) => ITEMS[a].cost - ITEMS[b].cost);
export const onShelf = () => LIMITED.filter((id) => !world.sold[id]);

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
  /* 'ok' 샀음 · 'taken' 한발 늦음 · 'offline' 연결이 안 됨 · 'poor' 솔방울이 모자람 */
  async function claim(id) {
    if (!LIMITED.includes(id) || world.sold[id]) return 'taken'; if (save.coins < ITEMS[id].cost) return 'poor';
    won.delete(id); if (!open(id)) save.met[`lim:${id}`] = Date.now(); touch(); flush();
    const r = await donate(id); if (r === 'ok' && !world.sold[id] && !won.has(id)) world.sold[id] = { n: myName(), v: save.who, at: serverNow(), w: 0 };
    settle(); return won.has(id) ? 'ok' : r === 'offline' ? 'offline' : 'taken';
  }
  /* 새로 팔린 것: 섬에 들어온 다음에 다른 친구가 산 것만 알려 줘요 */
  let known = null;
  function news() { const now = Object.keys(world.sold), fresh = known ? now.filter((id) => !known.has(id) && !won.has(id)) : []; known = new Set(now); return fresh.map((id) => ({ id, n: world.sold[id].n })); }
  return { claim, settle, news };
}
