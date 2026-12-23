/* 화면 크기에 맞춰 버튼과 글씨 크기를 저절로 바꿔요. 짧은 쪽이 760px 이상이면 원래 크기, 휴대폰(375px)이면 약 76%.
   --ui: 메뉴와 버튼 · --ui2: 오래 읽는 창과 말풍선 (덜 줄여요) */
export function uiScale() {
  const short = Math.min(innerWidth, innerHeight), ui = Math.max(.7, Math.min(1, .76 + (short - 375) / 385 * .24)), s = document.documentElement.style;
  s.setProperty('--ui', ui.toFixed(3)); s.setProperty('--ui2', (1 - (1 - ui) * .55).toFixed(3)); return ui;
}
/* 주소창과 키보드를 뺀, 실제로 보이는 높이. 창(.modal)이 이 안에서만 열려요 */
export function viewport() {
  const v = window.visualViewport, h = v ? v.height : innerHeight, s = document.documentElement.style;
  s.setProperty('--vv-h', `${Math.round(h)}px`); s.setProperty('--vv-top', `${Math.round(v ? v.offsetTop : 0)}px`); return h;
}
const fit = () => { uiScale(); viewport(); };
fit(); addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 300)); addEventListener('pageshow', fit);
if (window.visualViewport) { visualViewport.addEventListener('resize', viewport); visualViewport.addEventListener('scroll', viewport); }
/* 창을 아래로 내렸을 때만 제목 뒤에 종이를 깔아요 */
document.addEventListener('scroll', (e) => { if (e.target.id === 'modalBody') e.target.classList.toggle('scrolled', e.target.scrollTop > 4); }, true);
