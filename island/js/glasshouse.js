/* 유리 온실이 주는 꽃: 밖에 놓는 온실(greenhouse)은 10분마다 지은 사람이 세 송이, 놀러 온 친구가 한 송이. 집에 늘린 온실 방의 화단은 10분마다 다섯 송이.
   어떤 꽃이 나올지는 그때그때 달라요. 시간은 사람마다 따로 재서 met에 적고, 온실이 여러 채여도 한 번에 한 채 몫만 줘요
   (그래서 친구네 온실에서 받아도 친구 몫이 줄지 않아요) */
import { ITEMS, MIXED } from './data.js';
import { WILD_FLOWERS } from './farmlife.js';
import { save, touch, roomFor } from './save.js';
import { josa } from './panels.js';

/* min 몇 분마다 · yard 밖의 온실이 지은 사람에게 주는 수 · guest 친구에게 주는 수 · bed 온실 방이 주는 수 · mix 섞인 꽃이 나올 확률 (귀할수록 드물어요) */
export const GLASS = { min: 10, yard: 3, guest: 1, bed: 5, mix: .25 };
const KEY = { yard: 'ghy', guest: 'ghf', bed: 'ghb' }, now = () => Math.floor(Date.now() / 1000), any = (a) => a[Math.floor(Math.random() * a.length)];
const left = (k) => Math.min(GLASS.min * 60, Math.max(0, (save.met[KEY[k]] || 0) + GLASS.min * 60 - now())), ready = (k) => !left(k);
function flower() {
  if (Math.random() >= GLASS.mix) return any(WILD_FLOWERS);
  const list = Object.keys(MIXED), w = list.map((id) => 1 / ITEMS[id].price ** 1.3); let r = Math.random() * w.reduce((a, b) => a + b, 0); return list.find((id, i) => (r -= w[i]) < 0) || list[0];
}

/* gain(물건) 가방에 넣고 도감에 적기 · yards() 밖에 있는 온실 자리들 · bed() 내 온실 방의 화단 자리 또는 null */
export function createGlass({ audio, bits, tip, note, gain, player, pos, yards, bed }) {
  const wait = (k) => `${Math.max(1, Math.ceil(left(k) / 60))}분`; let next = 0;
  function pick(k, s) {
    if (!ready(k)) return false; const got = [];
    for (let i = 0; i < GLASS[k]; i++) { const id = flower(); if (roomFor(id) && gain(id)) got.push(id); }
    if (!got.length) { audio.nibble(); tip('꽃이 활짝 피었는데 가방이 꽉 찼어요. 자리를 비우고 다시 와 주세요'); return true; }
    save.met[KEY[k]] = now(); touch(); audio.pick(); player().hop(.7, true); bits.burst([s.x, 1.5, s.z + .2], 34, ['#F9BFD1', '#FFE27A', '#FFFDF6', '#C9A6F0'], { speed: 2, up: 2.2, life: 1.5 }); got.forEach((id) => note(id));
    const name = [...new Set(got)].map((id) => { const n = got.filter((q) => q === id).length; return `${ITEMS[id].name}${n > 1 ? ` ${n}송이` : ''}`; }).join(', '); tip(`온실에서 ${josa(name, '을', '를')} 받았어요! ${GLASS.min}분 뒤에 또 피어요`, 4200); return true;
  }
  return {
    left, ready, wait, pick,
    /* 꽃이 준비된 온실은 반짝여요 */
    update(clock) {
      if (clock < next) return; next = clock + .7; const shine = (x, y, z, w) => bits.burst([x + (Math.random() - .5) * w, y, z], 3, ['#FFE27A', '#FFFDF6', '#F9BFD1'], { speed: .5, up: 1.3, gravity: .5, life: 1.3 });
      const b = bed(); if (b) { if (ready('bed')) shine(b.x, 1.3, b.z - .4, 7); return; } yards().forEach((s) => { if (ready(s.mine ? 'yard' : 'guest') && Math.hypot(s.x - pos.x, s.z - pos.z) < 16) shine(s.x, 1.7, s.z + .5, 2.2); });
    }
  };
}
