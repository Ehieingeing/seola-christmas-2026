/* 주말 대회의 종목과 대결 시간을 정하는 투표. 월요일부터 금요일까지 후보 세 가지 가운데 두 가지를 고르고, 표가 많은 것이 토요일, 그다음이 일요일 대회가 돼요.
   표는 친구들 공책(share.js)의 votes에 적어서 서버를 바꾸지 않아도 돼요. { 주 번호: { k: [고른 종목], h: 대결 시간, at: 때 } }
   투표가 생기기 전의 주는 토요일이 낚시, 일요일이 곤충이에요 */
import { WHO } from './mail.js';
import { world } from './net.js';
import { START, MATCH, choices } from './votebook.js';
import { bookOf, jot } from './share.js';
import { clockNow, dowOf, kday, weekNo } from './weather.js';

export { START, MATCH, choices };

const DAY = 864e5, KST = 9 * 3600e3;
export const weekOf = (day) => weekNo(Date.parse(day) / DAY), thisWeek = () => weekOf(kday());
const closes = (w) => (w * 7 - 3 + 5) * DAY - KST;      /* 토요일 0시 */
export const voteOpen = () => { const d = dowOf(kday()); return d > 0 && d < 6 && thisWeek() >= START; };
export const votesOf = (w) => WHO.map((who) => ({ who, ...(bookOf(who).votes || {})[w] })).filter((v) => v.k && v.at < closes(w));
export const voteOf = (who, w = thisWeek()) => votesOf(w).find((v) => v.who === who) || null;
/* 지금까지의 결과 { order: 표 많은 순서, tally, hour, hours, n: 투표한 친구 수 } */
export function result(w) {
  const all = votesOf(w), list = choices(w), tally = Object.fromEntries(list.map((k) => [k, all.filter((v) => v.k.includes(k)).length])), hours = Object.fromEntries(MATCH.hours.map((h) => [h, all.filter((v) => v.h === h).length]));
  return { n: all.length, tally, hours, order: list.slice().sort((a, b) => tally[b] - tally[a] || list.indexOf(a) - list.indexOf(b)), hour: MATCH.hours.slice().sort((a, b) => hours[b] - hours[a] || MATCH.hours.indexOf(a) - MATCH.hours.indexOf(b))[0] };
}
export const castVote = (k, h) => { const w = thisWeek(), v = { k: k.slice(0, 2), h, at: clockNow() }; if (voteOpen()) jot((b) => { b.votes = { ...b.votes, [w]: v }; }, true); };
/* 그날의 종목 */
export function planOf(day) { const d = dowOf(day), w = weekOf(day); return d !== 6 && d !== 0 ? null : w < START ? (d === 6 ? 'fish' : 'bug') : result(w).order[d === 6 ? 0 : 1]; }
/* 서버 시계에 맞춘 지금. 모두가 같은 때에 같은 문제를 봐야 해서요 */
export const nowMs = () => clockNow() + (world.mode === 'shared' ? world.skew * 1000 : 0);
export const hourOf = (day) => result(weekOf(day)).hour;
export const opensAt = (day) => Date.parse(`${day}T00:00:00+09:00`) + hourOf(day) * 3600e3;
export const hourName = (h) => (h === 12 ? '낮 12시' : h < 12 ? `오전 ${h}시` : h < 18 ? `오후 ${h - 12}시` : h < 21 ? `저녁 ${h - 12}시` : `밤 ${h - 12}시`);
