/* 주말 대회 투표의 규칙과 공책에 적힌 표 거르기 (투표와 결과는 weekend.js). 공책(share.js)이 읽어서 따로 떼어 뒀어요 */
import { weekNo } from './weather.js';

export const START = weekNo(Date.UTC(2027, 0, 4) / 864e5);      /* 첫 투표를 하는 주 */
/* hours: 고를 수 있는 대결 시간 (표가 같으면 앞의 것) · gather: 시간이 되고 첫 문제까지 몇 분 (이때까지 들어오면 참석) · lobby: 몇 분 전부터 기다릴 수 있는지 */
export const MATCH = { hours: [20, 21, 22, 15], gather: 2, lobby: 5, bonus: 2, sec: 20, count: 10 };
/* 잡는 대회 하나와 퀴즈 둘이 주마다 돌아가며 나와요. 앞에 있을수록 표가 같을 때 먼저예요 */
const CATCHES = ['fish', 'bug'], PAIRS = [['hist', 'word'], ['shade', 'hist'], ['word', 'shade']];
const at = (list, n) => list[((n % list.length) + list.length) % list.length];
export const choices = (w) => { const [a, b] = at(PAIRS, w - START), c = at(CATCHES, w - START); return [a, b, c]; };
export const tidyVotes = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([w, v]) => /^\d{4,5}$/.test(w) && v && Array.isArray(v.k) && MATCH.hours.includes(v.h) && Number.isFinite(v.at)).sort(([a], [b]) => a - b).slice(-4).map(([w, v]) => [w, { k: choices(Number(w)).filter((k) => v.k.includes(k)).slice(0, 2), h: v.h, at: v.at }]).filter(([, v]) => v.k.length === 2));
