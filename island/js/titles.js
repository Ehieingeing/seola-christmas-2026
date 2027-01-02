/* 칭호: 이름 옆에 달아요. need 만큼 채우면 얻고, 한 번 얻으면 없어지지 않아요 */
import { ITEMS, RECIPES } from './data.js';
import { HISTORY } from './history.js';
import { BONDS, HEARTS } from './bonds.js';
import { appraised } from './paintings.js';
import { LUCKY, times } from './lucky.js';
import { HONORS, honor, sizeOfHall, honors } from './honor.js';

const found = (s, ...kinds) => Object.keys(s.seen).filter((id) => ITEMS[id] && !ITEMS[id].vase && kinds.includes(ITEMS[id].kind)).length;
/* 전시관마다 하나: 다 채우면 섬 친구 모두 받아요 (다 찬 뒤에는 기증할 수 없으니까, 늦게 온 친구도 받을 수 있게) */
const HALLS = Object.fromEntries(Object.entries(HONORS).map(([h, o]) => [`hall${h}`, { name: o.title, icon: o.icon, need: sizeOfHall(h), text: `친구들과 ${o.name} 모두 채우기`, n: () => honor(h).done }]));
export const TITLES = {
  angler: { name: '낚시왕', icon: 'carp', need: 30, text: '물고기 30가지 낚기', n: (s) => found(s, 'river', 'pond', 'sea', 'reef', 'deep') },
  bug: { name: '곤충 대장', icon: 'stagbeetle', need: 12, text: '곤충 12가지 잡기', n: (s) => found(s, 'bug') },
  fossil: { name: '화석 박사', icon: 'ammonite', need: 12, text: '화석 12가지 모두 찾기', n: (s) => found(s, 'fossil') },
  relic: { name: '유물 사냥꾼', icon: 'smiletile', need: 20, text: '유물 20가지 찾기', n: (s) => found(s, 'relic', 'modern') },
  scholar: { name: '역사 박사', icon: 'hunmin', need: Object.keys(HISTORY).length, text: '역사관 도장 모두 받기', n: (s) => Object.keys(HISTORY).filter((e) => s.study.done[e]).length },
  chef: { name: '요리 명인', icon: 'bibimbap', need: 15, text: '요리 15가지 맛보기', n: (s) => found(s, 'food') },
  farmer: { name: '풍년 농부', icon: 'carrot', need: 80, text: '농작물 80개 모으기', n: (s) => Object.entries(s.seen).reduce((t, [id, v]) => t + (ITEMS[id] && ITEMS[id].kind === 'crop' ? v.n : 0), 0) },
  miller: { name: '풍차 챔피언', icon: 'millcup', need: 3, text: '풍차 대회에서 금메달까지 받기', n: (s) => s.mill.medal },
  decorator: { name: '꾸미기 장인', icon: 'easel', need: 40, text: '가구와 장식 40가지 모으기', n: (s) => found(s, 'decor') },
  maker: { name: '만들기 명장', icon: 'crystaldragon', need: 40, text: '만들기로 40가지 만들어 보기', n: (s) => Object.keys(RECIPES).filter((id) => s.seen[id]).length },
  lux: { name: '통 큰 손', icon: 'goldcone', need: 3, text: '명품 3가지 사기', n: (s) => Object.keys(s.seen).filter((id) => ITEMS[id] && ITEMS[id].lux).length },
  explorer: { name: '섬 탐험가', icon: 'explorerhat', need: 5, text: '탐험 섬에 5번 다녀오기', n: (s) => s.met.trips || 0 },
  flyer: { name: '재채기 비행사', icon: 'whalespout', need: 900, text: '고래 재채기로 900 m 넘게 날기', n: (s) => s.met.wb || 0 },
  seaguest: { name: '용궁 손님', icon: 'conchbread', need: 5, text: '용왕님께 요리 5번 드리기', n: (s) => s.met.sv || 0 },
  birder: { name: '새 박사', icon: 'whiteeye', need: 12, text: '새 12가지 관찰하기', n: (s) => found(s, 'bird') },
  stargazer: { name: '별지기', icon: 'observatory', need: 10, text: '별자리 10가지 잇기', n: (s) => found(s, 'sign') },
  snowman: { name: '눈 결정 수집가', icon: 'f-star', need: 12, text: '눈 결정 12가지 모두 모으기', n: (s) => found(s, 'flake') },
  dj: { name: '섬 디제이', icon: 'recordrack', need: 8, text: '음반 8장 찾기', n: (s) => found(s, 'song') },
  artist: { name: '그림 감정사', icon: 'ptmonarija', need: 5, text: '진짜 그림 5점 알아보기', n: (s) => appraised(s.met) },
  turnip: { name: '순무 부자', icon: 'turnip', need: 2000, text: '순무 장사로 한 주에 2,000솔방울 벌기', n: (s) => s.met['tn:top'] || 0 },
  friend: { name: '모두의 단짝', icon: 'heart', need: 3, text: '섬 친구 세 명과 하트 다섯 개 채우기', n: (s) => Object.keys(BONDS).filter((id) => (s.met[`fp:${id}`] || 0) >= HEARTS[4]).length },
  lucky: { name: '행운의 손님', icon: 'rainbowpot', need: Object.keys(LUCKY).length + 1, text: '깜짝 만남 다섯 가지 모두 겪기', n: (s) => Object.keys(LUCKY).filter((k) => times(k)).length + (s.met.goldn ? 1 : 0) },
  ...HALLS,
  topgiver: { name: '으뜸 기증자', icon: 'crown', need: 1, text: '다 채운 전시관에서 기증을 가장 많이 하기', n: (s) => honors().filter((h) => h.full && h.best.some((q) => q.who === s.who)).length },
  allhalls: { name: '박물관의 별', icon: 'museum', need: Object.keys(HONORS).length, text: '전시관 열 곳을 모두 채우기', n: () => honors().filter((h) => h.full).length }
};
export const titleOf = (id) => (typeof id === 'string' && Object.hasOwn(TITLES, id) ? TITLES[id].name : '');
export const owned = (s, id) => !!s.met[`tt:${id}`];
