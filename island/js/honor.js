/* 전시관 열 곳의 으뜸 기증자: 누가 얼마나 기증했는지 세고, 다 채운 전시관 문 옆에 금빛 명판을 세워요.
   기증한 사람은 서버의 박물관 목록에 이미 적혀 있어서 새로 저장하는 것은 없어요. 물건을 새로 더해서 덜 찬 전시관이 되면 명판은 다시 기다리고, 받은 칭호는 남아요 */
import * as THREE from 'three';
import { CAST } from '../../js/config.js';
import { ITEMS, WINGS, FISH_HALL, wingItems } from './data.js';
import { world } from './net.js';

const fish = (name) => () => Object.keys(ITEMS).filter((id) => FISH_HALL[ITEMS[id].kind] === name);
/* room: 명판이 서는 방 · at: 자리 · title: 다 채우면 받는 칭호 (titles.js) */
export const HONORS = {
  fossil: { room: 'museum:fossil', at: [2.5, 5.5], title: '공룡 수호자', icon: 'trex' }, nature: { room: 'museum:nature', at: [2.5, 4.55], title: '자연 지킴이', icon: 'meteorite' },
  relic: { room: 'museum:relic', at: [-2.15, 5.5], title: '보물 지킴이', icon: 'goldcrown' }, plant: { room: 'museum:plant', at: [2.2, 6], title: '정원 지킴이', icon: 'sunflower' },
  food: { room: 'museum:food', at: [1.75, 7.35], title: '미식 대장', icon: 'tteokguk' }, art: { room: 'museum:art', at: [-2.5, 4], title: '명화 지킴이', icon: 'ptbyeolbam' },
  sea: { room: 'aquarium', at: [-4.6, 8.2], title: '바다 지킴이', icon: 'whaleshark', fish: '바다관' }, fresh: { room: 'aquarium:fresh', at: [-3, 7.9], title: '강물 지킴이', icon: 'koi', fish: '민물관' },
  reef: { room: 'aquarium:reef', at: [-3, 7.9], title: '산호 지킴이', icon: 'clownfish', fish: '산호관' }, deep: { room: 'aquarium:deep', at: [-3, 7.9], title: '심해 지킴이', icon: 'anglerfish', fish: '심해관' }
};
Object.entries(HONORS).forEach(([id, h]) => { h.name = h.fish || WINGS[id].name; h.list = h.fish ? fish(h.fish) : () => wingItems(id); });
export const honorIn = (room) => Object.keys(HONORS).find((h) => HONORS[h].room === room) || null;
export const sizeOfHall = (h) => HONORS[h].list().length;
const known = (v) => typeof v === 'string' && Object.hasOwn(CAST, v);

/* 전시관 하나: 모인 수, 기증한 친구를 많은 순서로, 으뜸(같으면 함께) */
export function honor(h) {
  const by = {}, list = HONORS[h].list(); let done = 0;
  list.forEach((id) => { const m = world.museum[id]; if (!m) return; done++; if (!known(m.v)) return; const q = by[m.v] = by[m.v] || { who: m.v, n: 0, at: -1, name: CAST[m.v].name }; q.n++; if ((m.at || 0) > q.at) { q.at = m.at || 0; if (m.n) q.name = m.n; } });
  const rank = Object.values(by).sort((a, b) => b.n - a.n || a.at - b.at); return { id: h, name: HONORS[h].name, all: list.length, done, left: list.length - done, full: list.length > 0 && done >= list.length, rank, best: rank.filter((q) => q.n === rank[0].n) };
}
export const honors = () => Object.keys(HONORS).map(honor);
export const fullHall = (h) => HONORS[h].list().every((id) => world.museum[id]);

export const names = (best) => best.map((q) => q.name).join(' · ');

/* ---------- 명판 ---------- */
const UP = 1.24, GOLD = '#C9982F', W = 1.72, H = 1.34, PW = 860, PH = 670, AU = { bucket: 'crayon' };
/* 받침과 금테. 뒤에 있는 것을 가리지 않게 안내판만 한 크기예요 */
export function standHonor(k, c, room, h) {
  const { full } = honor(h), [x, z] = HONORS[h].at, wood = full ? '#8A5A32' : '#A98C68', rim = full ? GOLD : '#C2B196';
  k.cyl(.34, .4, .12, wood, { p: [x, .06, z], n: 18 }).cyl(.07, .1, .8, wood, { p: [x, .4, z - .04], n: 10 }); k.push([x, UP, z], [-.18, 0, 0]).box(W + .16, H + .16, .1, wood).box(W + .06, H + .06, .12, rim, AU);
  if (full) { [-1, 1].forEach((a) => [-1, 1].forEach((b) => k.ball(.075, '#F0CB5E', { p: [a * (W / 2 + .05), b * (H / 2 + .05), .05], n: 10, m: 7, ...AU }))); [[-.11, .35], [.11, -.35]].forEach(([a, t]) => k.sheet([[-.07, 0], [.07, 0], [.08, -.24], [0, -.17], [-.08, -.24]], '#C2453A', { t: .03, p: [a * .7, H / 2 + .16, .09], r: [0, 0, -t], wobble: 0 })); k.ball(.15, '#F0CB5E', { p: [0, H / 2 + .2, .08], s: [1, 1, .45], n: 16, m: 10, ...AU }).ring(.15, .03, GOLD, { p: [0, H / 2 + .2, .08], n: 20 }); }
  k.pop(); c.round(x, z, .42); room.spots.push({ honor: h, x, z: z + .45, h: 2.35, r: 1.3, label: full ? `${HONORS[h].name} 명판 보기` : '명판 자리 보기' });
}
const pics = {}, pic = (who) => pics[who] || (pics[who] = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = CAST[who].src; }));
function draw(g, s, img) {
  const gold = s.full, ink = gold ? '#4A3210' : '#6E6250', t = (txt, x, y, size, color = ink, font = '"Single Day"', w = 400, max = PW - 90) => { g.font = `${w} ${size}px ${font}`; g.fillStyle = color; g.fillText(txt, x, y, max); }; g.clearRect(0, 0, PW, PH); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const sky = g.createLinearGradient(0, 0, PW, PH); (gold ? ['#F7DF95', '#EBC766', '#F9E7AE', '#E2B94F'] : ['#EDE4D2', '#E3D7C0', '#EFE7D8', '#DDCFB5']).forEach((c, i) => sky.addColorStop(i / 3, c)); g.fillStyle = sky; g.fillRect(0, 0, PW, PH);
  g.strokeStyle = gold ? '#B98A35' : '#BFAF93'; g.lineWidth = 6; g.strokeRect(24, 24, PW - 48, PH - 48); g.lineWidth = 2.5; g.setLineDash([12, 9]); g.strokeRect(40, 40, PW - 80, PH - 80); g.setLineDash([]);
  t(s.name, PW / 2, 142, 112, gold ? '#8C3B22' : '#7A6A50'); const n = Math.max(1, s.best.length), R = n > 2 ? 96 : gold ? 112 : 84, gap = n > 2 ? 220 : 290, y = gold ? 288 : 256;
  const disc = (x, who) => { g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = '#FFFDF6'; g.fill(); g.lineWidth = 9; g.strokeStyle = gold ? '#B98A35' : '#BFAF93'; g.stroke(); g.clip(); const i = who && img[who]; if (i) { const q = R * 1.95 / Math.max(i.width, i.height), w = i.width * q, h = i.height * q; g.drawImage(i, x - w / 2, y - h / 2, w, h); } else t('?', x, y + 42, 124, '#CDBE9F'); g.restore(); };
  if (!gold) {
    disc(PW / 2, null); t(`${s.left}점 더 모으면`, PW / 2, 432, 82); t('으뜸 기증자를 새겨요', PW / 2, 516, 82); t(s.rank.length ? `지금 1등 ${names(s.best)}` : '첫 기증을 기다려요', PW / 2, 602, 70, '#2F6FB0'); return;
  }
  /* 얼굴 둘레의 월계수 잎 */
  s.best.forEach((q, i) => { const x = PW / 2 + (i - (n - 1) / 2) * gap; if (n < 3) [-1, 1].forEach((d) => { for (let j = 0; j < 8; j++) { const a = Math.PI / 2 + d * (.32 + j * .3), px = x + Math.cos(a) * (R + 22), py = y + Math.sin(a) * (R + 22); g.save(); g.translate(px, py); g.rotate(a + d * .9); g.beginPath(); g.ellipse(0, 0, 9, 21, 0, 0, 7); g.fillStyle = j % 2 ? '#7E9A45' : '#94AF55'; g.fill(); g.restore(); } }); disc(x, q.who); });
  t(`으뜸 기증자 · ${s.best[0].n}점${n > 1 ? '씩' : ''}`, PW / 2, 482, 70, '#8A5A1D'); t(names(s.best), PW / 2, 602, n > 1 ? 100 : 128);
}
/* 명판의 글과 얼굴. dark: 불을 낮춘 수족관에서도 읽혀요 */
export function faceOfHonor(h, dark) {
  const s = honor(h), [x, z] = HONORS[h].at, c = document.createElement('canvas'); c.width = PW; c.height = PH; const map = new THREE.CanvasTexture(c), img = {}; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), dark ? new THREE.MeshBasicMaterial({ map, color: '#F4F4FA' }) : new THREE.MeshLambertMaterial({ map })); m.position.set(x, UP, z); m.rotation.x = -.18; m.translateZ(.065); m.userData.own = true; m.frustumCulled = false;
  const g = c.getContext('2d'), paint = () => { draw(g, s, img); map.needsUpdate = true; }; paint(); Promise.all([document.fonts.load('400 60px "Single Day"', `${s.name}${names(s.rank)}으뜸 기증자를 더 모으면 새겨요 지금 1등 첫 기증을 기다려요점씩0123456789·?`).catch(() => {}), ...s.best.map((q) => pic(q.who).then((i) => { img[q.who] = i; }))]).then(paint); return m;
}
