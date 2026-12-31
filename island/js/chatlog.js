/* 주고받은 말: 서버에 남아서, 누가 어느 기기로 들어와도 지난 이야기가 보여요.
   서버에 아직 없거나 연결이 끊기면 이 기기에 남은 것만 보여줘요 */
import { CAST } from '../../js/config.js';
import { save, chatKey } from './save.js';
import { me, readTalk, writeTalk } from './net.js';

const MAX = 200, COLOR = { seola: '#C2392E', puppy: '#2F6FB0', bird: '#2C7F41' };
const day = (t) => new Date(t).toDateString(), el = (cls, text) => { const e = document.createElement('span'); e.className = cls; e.textContent = text; return e; };
const good = (r) => r && Number.isFinite(r.t) && typeof r.n === 'string' && typeof r.v === 'string' && Object.hasOwn(CAST, r.w);
/* 말마다 붙는 번호: 실시간으로 들은 말과 서버에 남은 말이 같은 것인지 알아봐요 */
export const newMark = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join('');
const markOf = (k) => (typeof k === 'string' && /^[0-9a-f]{12}$/.test(k) ? k : '');

export function createChatLog(box) {
  let list = [], owner = '', askedAt = -1e9, asking = false;
  function rows(r, before) {
    const d = new Date(r.t), line = document.createElement('div'), out = []; line.className = `line${r.me ? ' me' : ''}`;
    if (before ? day(before.t) !== day(r.t) : day(r.t) !== day(Date.now())) { const s = document.createElement('div'); s.className = 'day'; s.textContent = day(r.t) === day(Date.now()) ? '오늘' : d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }); out.push(s); }
    const name = el('from', r.n), time = el('time', d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })); name.style.color = COLOR[r.w] || ''; line.append(name, el('text', r.v), time); out.push(line); return out;
  }
  const bottom = () => { box.scrollTop = box.scrollHeight; }, atEnd = () => box.hidden || box.scrollHeight - box.scrollTop - box.clientHeight < 30;
  const keep = () => { try { localStorage.setItem(chatKey(owner), JSON.stringify(list)); } catch { /* 저장이 막힌 브라우저 */ } };
  function draw() { const end = atEnd(), top = box.scrollTop; box.replaceChildren(); list.forEach((r, i) => box.append(...rows(r, list[i - 1]))); box.hidden = !list.length; if (end) bottom(); else box.scrollTop = top; }
  function open() {
    if (owner === save.who) return; owner = save.who; list = [];
    try { const d = JSON.parse(localStorage.getItem(chatKey(owner))); if (Array.isArray(d)) list = d.filter(good).slice(-MAX); } catch { /* 저장이 막힌 브라우저 */ } draw();
  }
  /* 서버에 남은 이야기 받아 오기. 방금 말해서 아직 서버에 없는 것은 그대로 둬요 */
  async function load(force) {
    open(); if (asking || !force && performance.now() - askedAt < 4000) return; asking = true; askedAt = performance.now(); const got = await readTalk(); asking = false; if (!got || owner !== save.who) return;
    const have = new Set(got.map((r) => r.k)), next = [...got.map((r) => ({ ...r, me: r.o === me.id ? 1 : 0 })), ...list.filter((r) => r.k && !have.has(r.k) && Date.now() - r.t < 15000)].slice(-MAX);
    if (next.map((r) => r.k).join() === list.map((r) => r.k).join()) return; list = next; draw(); keep();
  }
  return {
    load, bottom,
    /* mark: 말 번호. 내가 한 말은 서버에도 적어요 */
    add(who, name, text, mark, mine) {
      open(); const last = list[list.length - 1], k = markOf(mark), r = { k, t: Date.now(), w: who, n: name, v: text, me: mine ? 1 : 0 }, end = atEnd();
      if (k && list.some((q) => q.k === k) || last && last.v === text && last.n === name && last.w === who && r.t - last.t < 8000) return;      /* 같은 표정을 여러 번 눌러도 한 줄만 */
      list.push(r); box.append(...rows(r, last)); box.hidden = false; while (list.length > MAX) { list.shift(); box.querySelector('.line').remove(); } keep();
      if (mine || end) bottom();      /* 위로 올려 읽는 중에는 그대로 둬요 */
      if (mine) writeTalk(text, k);
    }
  };
}
