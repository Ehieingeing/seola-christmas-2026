/* 대회의 1등 기록. 주말 대회(낚시 fish, 곤충 bug, 한국사 hist, 우리말 word, 그림자 shade), 풍차 방앗간(mill), 겨울 놀이터 눈썰매(sled). 그림이나 화면은 없고 기록만 다뤄요
   끝난 대회의 종목은 올린 물건으로 알아요: 물고기면 낚시, 곤충이면 곤충, 퀴즈는 그 대회의 트로피를 올려요. 아직 기록이 없는 날은 투표 결과(weekend.js)예요
   서버(design/supabase-trophy.sql)가 알려 준 것이 있으면 그것을, 아직 없으면 내가 본 주말 대회 1등(save.contest.wins)만 써요.
   눈썰매는 주마다 1등을 정해요. 친구들 공책(share.js)에 적힌 주마다의 최고 기록을 견줘서 찾아요 */
import { CONTEST, ITEMS, homeItems } from './data.js';
import { myHouse } from './net.js';
import { save } from './save.js';
import { kday, weekNo } from './weather.js';
import { planOf } from './weekend.js';
import { bookOf } from './share.js';
import { WHO } from './mail.js';

export const KINDS = ['fish', 'bug', 'hist', 'word', 'shade'], CUPS = [...KINDS, 'mill'];
const byItem = (i) => (!i || !ITEMS[i] ? null : ITEMS[i].kind === 'bug' ? 'bug' : ITEMS[i].kind === 'decor' ? KINDS.find((k) => CONTEST[k].quiz && CONTEST[k].cup === i) || null : 'fish');
export const kindOf = (day) => { const plan = planOf(day); if (!plan || day >= kday()) return plan; const r = book()[day]; return r && byItem(r.i) || plan; };
let known = {}, mill = [];
export const learn = (r) => { known = {}; r.contests.forEach(({ d, ...q }) => { known[d] = q; }); mill = r.mill; };
const book = () => ({ ...save.contest.wins, ...known });
export const winOf = (d) => ({ d, k: kindOf(d), ...book()[d] }), days = () => Object.keys(book()).filter(kindOf).sort();
/* 눈썰매: 끝난 주의 1등. 겨울 놀이터가 문을 연 주가 1회이고, 날짜는 그 주의 일요일 */
const SLED1 = 2974;
function sleds() {
  const top = {}; WHO.forEach((w) => { const b = bookOf(w), s = b.sled; if (s) Object.entries({ ...s.h, [s.w]: s.t }).forEach(([q, t]) => { if (q >= SLED1 && q < weekNo() && (!top[q] || t < top[q].s)) top[q] = { k: 'sled', no: q - SLED1 + 1, d: new Date((q * 7 + 3) * 864e5).toISOString().slice(0, 10), w, n: b.n, s: t }; }); });
  return Object.values(top).sort((a, b) => b.no - a.no);
}
/* 그 대회의 1등 기록 모두, 새것부터. who가 있으면 그 친구 것만. no는 몇 회인지 */
export const allWins = (k, who) => (k === 'sled' ? sleds() : (k === 'mill' ? mill : days().filter((d) => kindOf(d) === k).reverse().map(winOf)).map((r, i, a) => ({ ...r, k, no: a.length - i }))).filter((r) => !who || r.w === who);
/* 그 친구가 대회마다 몇 번 1등 했는지 { fish, bug, mill, ... } */
export const cupsOf = (who) => Object.fromEntries(CUPS.map((k) => [k, allWins(k, who).length]));
/* 트로피를 받았을 때 하는 말. 물건으로 주지 않고 진열장에 저절로 놓여요 */
export const inCase = () => { const h = myHouse(); return h && !h.temp && homeItems(h.data).some((q) => q[0] === 'trophycase') ? '트로피는 집의 진열장에 놓여 있어요!' : '트로피는 진열장에 들어갔어요. 집에 트로피 진열장을 놓으면 볼 수 있어요!'; };
/* 가장 최근에 1등이 나온 대회 셋 [[종목, 이름]] (마을사무소의 명단 판). 모자라면 빈 자리 */
export const lastNames = () => { const list = ['fish', 'bug', 'mill', 'hist', 'word', 'shade'].map((k) => { const r = allWins(k)[0]; return [k, r ? r.n : '', r ? r.d : '']; }); return list.sort((a, b) => (a[2] < b[2] ? 1 : a[2] > b[2] ? -1 : 0)).slice(0, 3).map(([k, n]) => [k === 'mill' ? '풍차' : CONTEST[k].short, n]); };
