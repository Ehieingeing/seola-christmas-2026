/* 꽃꽂이: 꽃병 하나에 꽃 세 송이. 꽃병과 꽃의 모든 짝이 저마다 물건 하나예요 (이름은 vs + 꽃병 번호 + 꽃 세 글자, 예: vs0abc).
   4천 가지가 넘어서 도감이나 목록에는 안 나오게 숨겨 두고(enumerable: false), 처음 부를 때 만들어요.
   그래서 가방, 선물, 집 안에 놓기는 다른 가구와 똑같이 돼요. 모양은 vaseart.js, 고르는 창은 vasepage.js */
import { MIXED, WILD_FLOWERS } from './farmlife.js';

/* [이름, 값(솔방울), 꽂는 높이] */
export const VASES = [['유리병', 50, .5], ['하얀 항아리', 100, .48], ['물뿌리개', 150, .44], ['빨간 장화', 150, .5], ['꽃바구니', 200, .34], ['보름달 항아리', 400, .56]];
/* 꽃말은 종이섬에서 쓰는 말이에요. 순서를 바꾸면 이미 만든 꽃병의 꽃이 바뀌니까, 새 꽃은 맨 뒤에 붙여요 */
export const MEANING = {
  tulip: '사랑을 고백해요', daisy: '희망과 평화', cosmos: '순수한 마음', yellowtulip: '너의 미소가 좋아', bluedaisy: '맑은 하루가 되길', orangecosmos: '따뜻한 위로', stripetulip: '함께라서 즐거워', purpletulip: '변하지 않는 마음', pinkdaisy: '정말 좋아해',
  nighttulip: '좋은 꿈 꿔', violetdaisy: '늘 생각하고 있어', sunsetcosmos: '오늘도 수고했어', bluetulip: '기적 같은 만남', rainbowtulip: '모든 소원이 이루어지길', stardaisy: '너는 나의 별'
};
export const STEMS = Object.keys(MEANING), letter = (i) => String.fromCharCode(97 + i);
export const vaseId = (v, flowers) => `vs${v}${flowers.map((id) => letter(STEMS.indexOf(id))).sort().join('')}`;
/* 이름에서 꽃병과 꽃을 읽어요. 꽃꽂이가 아니면 null */
export const readVase = (id) => { const m = /^vs(\d)([a-o]{3})$/.exec(id || ''); return m && VASES[m[1]] ? { v: Number(m[1]), flowers: [...m[2]].map((c) => STEMS[c.charCodeAt(0) - 97]) } : null; };
/* 꽃이나 꽃꽂이에 담긴 꽃말 */
export const meaningOf = (id) => { const q = readVase(id); return q ? [...new Set(q.flowers)].map((f) => MEANING[f]).join(', ') : MEANING[id] || ''; };

const lazy = (o, id, make) => Object.defineProperty(o, id, { configurable: true, enumerable: false, get() { const v = make(); Object.defineProperty(o, id, { value: v, configurable: true, enumerable: false }); return v; } });
/* 모든 짝을 o에 숨겨 두기: full(번호, 꽃 셋), empty(번호) */
export function hideAll(o, full, empty) {
  const n = STEMS.length; VASES.forEach((_, v) => { lazy(o, `vs${v}`, () => empty(v)); for (let a = 0; a < n; a++) for (let b = a; b < n; b++) for (let c = b; c < n; c++) lazy(o, `vs${v}${letter(a)}${letter(b)}${letter(c)}`, () => full(v, [STEMS[a], STEMS[b], STEMS[c]])); });
}
export function growVases(ITEMS) {
  const rare = (f) => (WILD_FLOWERS.includes(f) ? 0 : MIXED[f] ? ITEMS[f].price : 0), base = { kind: 'decor', group: 'prop', home: 1, vase: 1 };
  hideAll(ITEMS, (v, flowers) => {
    const top = [...flowers].sort((a, b) => rare(b) - rare(a))[0], kinds = [...new Set(flowers)], list = kinds.map((f) => { const n = flowers.filter((q) => q === f).length; return `${ITEMS[f].name}${n > 1 ? ` ${n}송이` : ''}`; }).join(', ');
    return { ...base, name: `${ITEMS[top].name} ${VASES[v][0]}`, use: ['향기 맡기', kinds.map((f) => `킁킁... ${ITEMS[f].name}의 꽃말은 "${MEANING[f]}"`), 'love'], note: `${list}. 꽃말은 "${kinds.map((f) => MEANING[f]).join(', ')}"` };
  }, (v) => ({ ...base, name: VASES[v][0], note: '꽃을 기다리는 꽃병이에요.' }));
}
