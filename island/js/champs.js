/* 대회의 1등 기록. 토요 낚시(fish), 일요 곤충(bug), 풍차 방앗간(mill). 그림이나 화면은 없고 기록만 다뤄요
   서버(design/supabase-trophy.sql)가 알려 준 것이 있으면 그것을, 아직 없으면 내가 본 주말 대회 1등(save.contest.wins)만 써요 */
import { CONTEST } from './data.js';
import { save } from './save.js';
import { dowOf } from './weather.js';

export const KINDS = ['fish', 'bug'], CUPS = ['fish', 'bug', 'mill'];
export const kindOf = (day) => KINDS.find((k) => CONTEST[k].day === dowOf(day)) || null;
let known = {}, mill = [];
export const learn = (r) => { known = {}; r.contests.forEach(({ d, ...q }) => { known[d] = q; }); mill = r.mill; };
const book = () => ({ ...save.contest.wins, ...known });
export const winOf = (d) => ({ d, k: kindOf(d), ...book()[d] }), days = () => Object.keys(book()).filter(kindOf).sort();
/* 그 대회의 1등 기록 모두, 새것부터. who가 있으면 그 친구 것만 */
export const allWins = (k, who) => (k === 'mill' ? mill : days().filter((d) => kindOf(d) === k).reverse().map(winOf)).filter((r) => !who || r.w === who);
/* 그 친구가 대회마다 몇 번 1등 했는지 { fish, bug, mill } */
export const cupsOf = (who) => Object.fromEntries(CUPS.map((k) => [k, allWins(k, who).length]));
/* 대회마다 가장 최근 1등의 이름 (마을사무소의 명단 판) */
export const lastNames = () => CUPS.map((k) => { const r = allWins(k)[0]; return r ? r.n : ''; });
