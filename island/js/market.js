/* 섬 장터: 일요일에는 순무 장수 두둑(turnipart.js), 수요일에는 그림 장수 족자비(artstall.js)가 같은 자리를 번갈아 써요.
   곰실 상점에서 큰길을 건너 바로 아래예요. 자리를 옮기려면 여기만 고치면 돼요 */
export const MARKET = { x: -7, z: 10.4 };
/* 순무 시세판은 순무를 사 주는 곰실 상점 옆에 날마다 서 있어요 */
export const BOARD = { x: -10.2, z: -.9 };
/* 비워 두는 네모 [가운데 x, 가운데 z, 반 너비, 반 깊이, 이유] (land.js) */
export const SPOTS = [[MARKET.x - .25, MARKET.z + .35, 3.25, 1.3, '장수들이 오는 장터예요'], [BOARD.x, BOARD.z + .2, .95, .7, '순무 시세판 자리예요']];
/* 풀도, 줍는 것도 돋지 않는 곳 */
export const inMarket = (x, z) => SPOTS.some(([a, b, w, d], i) => Math.abs(x - a) < w + (i ? 0 : .3) && z > b - d - (i ? 0 : .5) && z < b + d + .3);
/* 오늘 안 쓰는 것은 막는 자리도 치워요 */
export const far = (c, on) => { c.home = c.home || c.x; c.x = on ? c.home : 9999; };
