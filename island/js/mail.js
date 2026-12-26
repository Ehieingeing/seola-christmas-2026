/* 우체통: 캐릭터끼리 편지와 선물을 주고받아요.
   보낸 편지는 보낸 캐릭터의 "보낸 편지 묶음"에 쌓이고, 받는 쪽은 친구들의 묶음에서 자기 앞으로 온 것만 골라 읽어요.
   묶음마다 쓰는 사람이 하나뿐이라 편지가 서로 덮어써지지 않아요. 저장하는 곳은 캐릭터 기록과 같은 표(island_saves)예요 */
import { CAST } from '../../js/config.js';
import { ITEMS, NOTE_COLORS, TEXT } from './data.js';
import { save, here, touch, addItem, spend, roomFor } from './save.js';
import { live, line, houses, myName } from './net.js';
import { call } from './sync.js';

export const WHO = ['bird', 'puppy', 'seola'];
const READ = 1, TOOK = 2, GONE = 4, KEEP = 40;
const codeOf = (who) => `${here ? 'TMAI' : 'MAIL'}${who.toUpperCase()}`.padEnd(12, '2');
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
/* 받은 내용은 늘 한 번 걸러요 */
const letters = (raw) => (raw && typeof raw === 'object' && Array.isArray(raw.list) ? raw.list : []).filter((m) => m && typeof m === 'object' && typeof m.id === 'string' && /^[a-z0-9-]{6,32}$/.test(m.id) && WHO.includes(m.to)).slice(-KEEP).map((m) => ({
  id: m.id, to: m.to, n: line(m.n, TEXT.name) || '친구', b: paragraph(m.b), c: Number.isInteger(m.c) && NOTE_COLORS[m.c] ? m.c : 0, g: typeof m.g === 'string' && Object.hasOwn(ITEMS, m.g) ? m.g : null, at: Number.isFinite(m.at) ? m.at : 0
})).filter((m) => m.b);
/* 편지에는 줄바꿈을 남겨요 */
export const paragraph = (v) => (typeof v === 'string' ? [...v.replace(/\r/g, '').split('\n').slice(0, 12).map((s) => line(s, TEXT.letter)).join('\n').trim()].slice(0, TEXT.letter).join('') : '');
const load = async (who) => letters(await within(call('load_island', { p_code: codeOf(who) }), 7000));

const boxes = {};      /* 캐릭터마다 보낸 편지 묶음 */
export const mail = { ready: false, off: false };
const bits = (m) => save.mail[m.id] || 0;
const mark = (m, bit) => { if ((bits(m) & bit) === bit) return; save.mail[m.id] = bits(m) | bit; touch(); changed(); };
export const inbox = () => WHO.filter((w) => w !== save.who).flatMap((w) => (boxes[w] || []).filter((m) => m.to === save.who && !(bits(m) & GONE)).map((m) => ({ ...m, from: w, read: !!(bits(m) & READ), took: !!(bits(m) & TOOK) }))).sort((a, b) => b.at - a.at);
export const outbox = () => (boxes[save.who] || []).slice().reverse();
export const unread = () => inbox().filter((m) => !m.read).length;
/* 집 문패에 적힌 이름을 먼저 불러요 */
export const nameOfWho = (w) => { if (w === save.who) return myName(); const h = houses().find((t) => t.v === w); return h ? h.n : CAST[w].name; };
export const readLetter = (m) => mark(m, READ);
export const throwAway = (m) => mark(m, READ | GONE);
/* 'ok' 받음 · 'full' 가방이 꽉 참 */
export function takeGift(m) { if (!m.g || bits(m) & TOOK) return 'no'; if (!roomFor(m.g) || !addItem(m.g)) return 'full'; mark(m, TOOK); return 'ok'; }

let changed = () => {}, arrived = () => {}, busy = null;
export const watchMail = (onChange, onArrive) => { changed = onChange; arrived = onArrive; };
export function checkMail() {
  if (busy || !save.who) return busy || Promise.resolve();
  busy = (async () => {
    const before = new Set(inbox().map((m) => m.id)), first = !mail.ready;
    try {
      const got = await Promise.all(WHO.map(load)); WHO.forEach((w, i) => { boxes[w] = got[i]; }); mail.ready = true; mail.off = false;
      /* 묶음에서 빠진 옛 편지의 표시는 지워요 */
      const alive = new Set(got.flat().map((m) => m.id)), old = Object.keys(save.mail).filter((id) => !alive.has(id)); if (old.length) { old.forEach((id) => { delete save.mail[id]; }); touch(); }
      const fresh = inbox().filter((m) => !m.read && (first || !before.has(m.id))); if (fresh.length) arrived(fresh, first);
    } catch (e) { console.warn('island mail', e); mail.off = true; }
    changed();
  })().finally(() => { busy = null; });
  return busy;
}
/* 'ok' 보냄 · 'offline' 연결이 안 됨 (선물은 돌려받아요) · 'gift' 선물이 없음 */
export async function sendLetter(to, body, color, gift) {
  const b = paragraph(body); if (!b || !WHO.includes(to) || to === save.who) return 'no';
  if (gift && !spend(gift)) return 'gift';
  const who = save.who, m = { id: `${who}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, to, n: myName(), b, c: color, ...(gift ? { g: gift } : {}), at: Date.now() };
  try {
    const list = [...await load(who), m].slice(-KEEP); await within(call('save_island', { p_code: codeOf(who), p_data: { v: 1, mail: 1, list } }), 9000);
    boxes[who] = letters({ list }); live.send('mail', { w: to }); changed(); return 'ok';
  } catch (e) {
    console.warn('island mail', e);
    /* 답이 늦었을 뿐 실제로는 갔을 수도 있어서, 한 번 확인하고 나서 선물을 돌려줘요 */
    try { const now = await load(who); if (now.some((q) => q.id === m.id)) { boxes[who] = now; live.send('mail', { w: to }); changed(); return 'ok'; } } catch { /* 연결이 끊겼어요 */ }
    if (gift) addItem(gift); return 'offline';
  }
}
