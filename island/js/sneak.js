/* 살금살금 바: 움직이는 바늘이 초록 칸에 왔을 때 누르는 짧은 놀이. 솔방울 슬쩍하기와 너구리 잡기에 써요.
   다 맞히면 'ok', 한 번이라도 놓치면 'miss', 시작하기 전에 그만두면 'quit' */
import { icon } from './icons.js';
import { el, btn } from './panels.js';

/* rounds: [{ say: 할 일, zone: 초록 칸 너비(0~1), sec: 바늘이 한쪽 끝에서 다른 쪽 끝까지 가는 시간 }] · before(i): 그 판을 시작해도 되는지 (false면 거기서 'stop') */
export function sneak({ audio, title, pic, button = '지금!', rounds, before, onHit, quit = '그만두기' }) {
  return new Promise((done) => {
    const dots = rounds.map(() => el('i')), say = el('p', '', rounds[0].say), needle = el('i', 'sn-needle'), zone = el('i', 'sn-zone'), track = el('div', 'sn-track', zone, needle), go = btn(button, 'green', () => hit()), stop = btn(quit, 'plain', () => end('quit'));
    const box = el('section', 'sneak', el('div', 'sn-top', icon(pic, 46), el('div', '', el('b', '', title), say), el('span', 'sn-dots', dots)), track, el('div', 'btns', stop, go)); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title); document.body.append(box); document.body.classList.add('sneaking');
    let i = 0, t = Math.random(), last = performance.now(), from = 0, lock = 0, over = false, raf = 0;
    const place = () => { const z = rounds[i].zone; from = .12 + Math.random() * (.76 - z); zone.style.left = `${from * 100}%`; zone.style.width = `${z * 100}%`; say.textContent = rounds[i].say; }, at = () => { const q = t % 2; return q < 1 ? q : 2 - q; };
    function end(r) { if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); setTimeout(() => { box.remove(); document.body.classList.remove('sneaking'); done(r); }, r === 'quit' ? 0 : 420); }
    function hit() {
      if (over || lock > 0) return; const x = at(), z = rounds[i].zone, good = x >= from - .012 && x <= from + z + .012; stop.hidden = true;
      if (!good) { dots[i].className = 'no'; box.classList.add('miss'); audio.nibble(); end('miss'); return; }
      dots[i].className = 'on'; audio.pop(); if (onHit) onHit(i); i++; if (i >= rounds.length) { box.classList.add('win'); audio.pick(); end('ok'); return; } lock = .45; if (before && before(i) === false) { end('stop'); return; } place();
    }
    function key(e) { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) hit(); } else if (e.key === 'Escape' && !stop.hidden) { e.stopPropagation(); end('quit'); } }
    function frame(n) { raf = requestAnimationFrame(frame); const dt = Math.min(.05, (n - last) / 1000); last = n; lock = Math.max(0, lock - dt); t += dt / rounds[Math.min(i, rounds.length - 1)].sec; needle.style.left = `${at() * 100}%`; }
    addEventListener('keydown', key, true); track.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(); }); place(); audio.paper(); raf = requestAnimationFrame(frame); if (matchMedia('(pointer: fine)').matches) go.focus();
    box.test = { hit, aim() { t = from + rounds[Math.min(i, rounds.length - 1)].zone / 2; lock = 0; } };
  });
}
