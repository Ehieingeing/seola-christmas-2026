/* 마을 주민: 수첩의 '주민' 쪽. 함께 사는 세 사람의 소개(이름, 반려동물, 집, 수집 달성률, 한마디)와 섬 친구들의 소개.
   내 소개는 나눠 보는 공책(share.js)의 me에 적어서 친구들도 볼 수 있어요 */
import { ITEMS, BOOK } from './data.js';
import { CAST } from '../../js/config.js';
import { icon } from './icons.js';
import { save, touch } from './save.js';
import { world, houses } from './net.js';
import { share, bookOf, jot, penName } from './share.js';
import { WHO } from './mail.js';
import { PETS, petPicture } from './petart.js';
import { TITLES, titleOf, owned } from './titles.js';
import { BONDS, HEARTS } from './bonds.js';
import { el, btn, head, josa } from './panels.js';
import { SAY as MAX, sayOf as line } from './profile.js';

/* 수집 달성률을 나누는 갈래. 나머지(만든 것과 꾸미개)는 '가구·옷' */
export const SORTS = { fish: ['물고기', 'carp', ['river', 'pond', 'sea', 'reef', 'deep']], bug: ['곤충', 'ladybug', ['bug']], bird: ['새', 'sparrow', ['bird']], old: ['화석·유물·그림', 'ammonite', ['fossil', 'bone', 'relic', 'modern', 'art']], green: ['꽃·열매·농작물', 'tulip', ['flower', 'mix', 'fruit', 'crop', 'forest', 'arbor', 'ranch']], food: ['요리', 'bibimbap', ['food']], sky: ['별·눈·음악', 'f-star', ['sign', 'flake', 'song']], made: ['가구·옷', 'easel', ['decor', 'wear']] };
const KEYS = Object.keys(SORTS), sortOf = (id) => KEYS.find((k) => SORTS[k][2].includes(ITEMS[id].art ? 'art' : ITEMS[id].kind)) || '';
const TOTAL = {}; BOOK.forEach((id) => { const k = sortOf(id); if (k) TOTAL[k] = (TOTAL[k] || 0) + 1; });
const ALL = BOOK.length, pct = (n, t) => (t ? Math.min(100, Math.floor(n / t * 100)) : 0);
/* 이 캐릭터들의 소개. 한마디는 각자 적어요 */
const ABOUT = { seola: '12월 23일에 태어난 이 섬의 주인공이에요. 종이섬은 설아의 생일 선물로 시작됐어요.', puppy: '생일 마을에서 커다란 솥을 맡았던 강아지예요. 맛있는 냄새를 누구보다 먼저 맡아요.', bird: '생일 마을에서 우체통을 맡았던 안경 쓴 친구예요. 편지 읽는 걸 좋아해요.' };
/* 섬 친구: [동물, 하는 일, 소개] */
export const FOLK = {
  squirrel: ['다람쥐', '마을사무소 직원', '도장 찍는 걸 아주 좋아해요. 서류는 많아도 섬 소식은 누구보다 먼저 알려 줘요.'], bear: ['곰', '곰실 상점 주인', '꿀을 좋아하고 인심이 좋아요. 올해는 손님이 궁금해서 겨울잠을 미뤘어요.'], turtle: ['거북이', '박물관 관장', '말도 걸음도 느긋하지만 화석과 그림 이야기라면 끝이 없어요.'], turtle2: ['거북이', '수족관 지기', '느루의 동생이에요. 형보다 0.1초 빠른 게 자랑이에요.'],
  hedgehog: ['고슴도치', '솔방울 찻집 주인', '말수는 적지만 차 맛은 따뜻해요. 단골의 입맛을 다 기억해요.'], bunny: ['토끼', '과수원지기', '가만히 있는 게 제일 어려워요. 나무마다 이름을 붙여 줬어요.'], penguin: ['펭귄', '낚시꾼', '물그림자만 보고도 물고기를 맞혀요. 대회 날이면 심판도 봐요.'], cat: ['고양이', '숲의 낮잠꾼', '하루에 열여섯 시간을 자요. 바위 밑에 뭐가 있는지 다 알아요.'], sheep: ['양', '동쪽 섬의 재봉사', '다리 건너에서 포근한 것을 만들어요. 웃음소리도 몽글몽글해요.'],
  owl: ['부엉이', '천문대 별지기', '밤이 되면 또렷해져요. 별자리마다 옛이야기를 하나씩 알아요.'], capybara: ['카피바라', '온천지기', '머리 위 귤이 떨어진 적이 없어요. 세상에 급한 일은 없다고 믿어요.'], beaver: ['비버', '목수', '이빨이 연장이에요. 다리도 가구도 뚝딱 고쳐요.'], rooster: ['수탉', '목장지기', '해보다 먼저 일어나요. 월요일에는 종이섬 신문도 만들어요.'],
  weasel: ['족제비', '수요일의 그림 장수', '말솜씨가 좋아요. 그림 가운데 가짜가 섞여 있으니 잘 살펴보세요.'], mole: ['두더지', '일요일의 순무 장수', '땅속 길로 다녀서 비를 맞은 적이 없어요. 순무 값에 누구보다 밝아요.'], fox: ['북극여우', '겨울 놀이터 지기', '꼬리를 이불로 써요. 눈 오는 소리만 들어도 눈이 몇 센티미터 쌓일지 알아요.']
};
function mineNow(say) {
  const got = {}; KEYS.forEach((k) => { got[k] = 0; }); let all = 0; BOOK.forEach((id) => { if (!save.seen[id]) return; all++; const k = sortOf(id); if (k) got[k]++; });
  const p = save.pet, love = [0, 12, 40, 90, 160], best = Object.keys(BONDS).map((id) => [id, save.met[`fp:${id}`] || 0]).sort((a, b) => b[1] - a[1])[0];
  return { all: Math.max(1, all), got, pet: p ? { k: p.kind, l: p.look, n: p.name, h: love.filter((n) => p.love >= n).length } : null, tt: owned(save, save.title) ? save.title : '', say: line(say), pal: best && best[1] >= HEARTS[0] ? best[0] : '', cups: Object.keys(save.contest.got || {}).length, ti: Object.keys(TITLES).filter((id) => owned(save, id)).length };
}

export function createPeople({ panels, audio, tip, nameOf, face, onFriend }) {
  let next = 20, draft = null;
  const mine = () => { const b = bookOf(save.who).me; return mineNow(b ? b.say : ''); };
  /* 내 소개가 달라졌으면 가끔 올려요 */
  function tick(clock) { if (clock < next || !share.ready || share.off) return; next = clock + 240; const now = mine(); if (JSON.stringify(now) !== JSON.stringify(bookOf(save.who).me)) jot((q) => { q.me = now; }); }
  const gave = (w) => Object.values(world.museum).filter((m) => m.v === w).length, homeOf = (w) => houses().find((t) => t.v === w);
  const photo = (w, s) => Object.assign(new Image(s, s), { src: CAST[w].src, alt: '', className: 'face' });
  const meter = (n, t) => el('div', 'thinbar', Object.assign(el('i'), { style: `width:${pct(n, t)}%` }));
  const info = (w) => (w === save.who ? mine() : bookOf(w).me);
  const LV = ['텐트', '아담한 집', '2층집'];
  function card(w, go) {
    const m = info(w), c = el('div', 'good folk', photo(w, 58), el('div', '', el('b', '', m && m.tt ? el('i', 'ttl-in', titleOf(m.tt)) : null, penName(w), w === save.who ? el('small', 'set', '나') : null), el('p', '', m ? [m.pet ? `반려동물 ${m.pet.n}` : '반려동물 없음', `도감 ${pct(m.all, ALL)}%`].join(' · ') : '아직 소개를 적지 않았어요'), m ? meter(m.all, ALL) : null), btn('보기', 'green', () => go(w))); return c;
  }
  function list(tabs, go) {
    return [...head('수첩', '종이섬에 사는 친구들이에요.'), tabs, el('span', 'lbl top', '함께 사는 우리'), el('div', 'shop-list', WHO.map((w) => card(w, go))), el('span', 'lbl top', '섬 친구들'),
      el('div', 'shop-list', Object.entries(FOLK).map(([id, [kind, job, text]]) => { const seen = !!save.met[id] || !!save.met[`fp:${id}`], f = face(id, 50); return el('div', `good folk npc${seen ? '' : ' far'}`, f, el('div', '', el('b', '', seen ? nameOf(id) : '???', el('small', 'set', kind)), el('p', '', seen ? el('strong', '', `${job} · `) : null, seen ? text : `${job}. 아직 만나지 못했어요`)), seen && BONDS[id] ? btn('하트', 'plain', () => onFriend(id)) : null); }))];
  }
  function one(w, back, again) {
    const m = info(w), h = homeOf(w), self = w === save.who, rows = [];
    const fact = (k, v) => rows.push(el('div', 'fact', el('span', '', k), v)); if (m) fact('반려동물', m.pet ? el('b', 'pet-in', Object.assign(petPicture(m.pet.k, m.pet.l, 34), { alt: '' }), m.pet.n, el('small', '', `${PETS[m.pet.k].looks[m.pet.l][0]} ${PETS[m.pet.k].name} · 친한 정도 ${m.pet.h}/5`)) : el('b', '', '아직 없어요')); fact('집', el('b', '', h ? LV[h.data.lv] || '집' : '아직 없어요')); fact('박물관 기증', el('b', '', `${gave(w)}점`));
    if (m) { fact('제일 친한 섬 친구', el('b', '', BONDS[m.pal] ? nameOf(m.pal) : '아직 없어요')); fact('얻은 칭호', el('b', '', `${m.ti}개`)); } const snow = bookOf(w).snow, sled = bookOf(w).sled; if (snow) fact('겨울 놀이터 눈사람', el('b', '', snow.t)); if (sled) fact('눈썰매 최고 기록', el('b', '', `${(sled.t / 100).toFixed(2)}초`));
    let words = null; if (self) { const i = el('input', 'say-in'); i.type = 'text'; i.maxLength = MAX; i.placeholder = '친구들에게 보일 한마디'; i.value = draft ?? (m ? m.say : ''); i.setAttribute('aria-label', '한마디'); i.addEventListener('input', () => { draft = i.value; }); words = el('div', 'rename', el('span', 'lbl', '한마디'), i, btn('적기', 'green', () => { const now = mineNow(draft ?? i.value); draft = null; jot((q) => { q.me = now; }, true); audio.pick(); tip('수첩에 한마디를 적었어요. 친구들도 볼 수 있어요'); again(); })); }
    return [...head(penName(w), self ? '친구들에게 보이는 내 소개예요.' : m && m.tt ? titleOf(m.tt) : '함께 사는 주민'), el('div', 'folk-top', photo(w, 104), el('div', '', el('p', '', ABOUT[w]), m && m.say ? el('p', 'says', `“${m.say}”`) : null)), words, el('div', 'facts', rows),
      m ? el('section', 'rates', el('h3', '', '수집품 달성률', el('small', '', ` ${m.all} / ${ALL}가지 · ${pct(m.all, ALL)}%`)), meter(m.all, ALL), el('div', 'rate-grid', KEYS.map((k) => el('div', 'rate', icon(SORTS[k][1], 34), el('div', '', el('span', '', SORTS[k][0]), meter(m.got[k], TOTAL[k]), el('small', '', `${m.got[k]} / ${TOTAL[k]} · ${pct(m.got[k], TOTAL[k])}%`)))))) : el('p', 'hint', `${josa(penName(w), '이', '가')} 다음에 섬에 오면 반려동물과 수집품 달성률이 저절로 적혀요.`), el('div', 'foot', btn('주민 목록', 'plain', back))];
  }
  return { tick, list, one, now: mineNow };
}
