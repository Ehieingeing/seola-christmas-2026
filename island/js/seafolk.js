/* 바다 나라 사람들: 그림(섬 주민과 같은 손그림 스티커), 이름, 이야기. 자리는 sea.js에 있어요 */
import { blob, poly, line, fillInk, face, stickerOf, INK } from '../../js/villagers.js';
import { PAPER } from '../../js/config.js';

const SNOW = '#FFFDF6', GOLD = '#F2C14B', CHEEK = 'rgba(247,150,175,.75)', TAU = Math.PI * 2;
const part = (path, fill) => ({ path, fill });
const eye = (g, x, y, r = 11) => { g.fillStyle = INK; g.fill(blob(x, y, r, r * 1.25, x, 0, .04)); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + r * .3, y - r * .5, r * .36, 0, 7); g.fill(); };
const cheek = (g, x, y, r = 19) => { g.fillStyle = CHEEK; g.fill(blob(x, y, r, r * .56, x, 0, .06)); };
const curve = (g, d, w = 5, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(new Path2D(d)); };
const shape = (g, d, fill, w = 5) => fillInk(g, new Path2D(d), fill, w);

const ART = {
  /* 문어 훈장님: 정자관을 쓰고 붓을 들었어요 */
  octo() {
    const c = '#C48AD0', arms = [[84, 378, .5], [128, 390, .24], [176, 396, .06], [226, 396, -.06], [274, 390, -.24], [318, 378, -.5]];
    return {
      parts: [part(poly([[330, 330], [344, 322], [376, 196], [362, 190]]), '#D9AC73'), part(new Path2D('M354 196 Q350 160 378 134 Q392 168 380 200Z'), '#3B2A1E'), ...arms.map(([x, y, r], i) => part(blob(x, y, 30, 58, i, r), c)), part(blob(200, 274, 128, 124, 3), c), part(new Path2D('M112 190 L126 96 L160 132 L200 62 L240 132 L274 96 L288 190Z'), '#3F3A48')],
      top: [],
      marks(g) {
        curve(g, 'M120 178 Q200 156 280 178', 6, '#6B6478'); curve(g, 'M148 150 L200 100 L252 150', 5, '#6B6478');
        arms.forEach(([x, y], i) => [0, 1].forEach((j) => { g.fillStyle = '#E9C2EF'; g.beginPath(); g.arc(x + (i < 3 ? -4 : 4), y + 10 + j * 24, 8 - j * 2, 0, 7); g.fill(); }));
        face(g, 200, 268, 46, 'none'); [-1, 1].forEach((s) => { g.strokeStyle = INK; g.lineWidth = 5; g.stroke(blob(200 + s * 46, 268, 31, 30, s + 2)); line(g, [[200 + s * 24, 222], [200 + s * 48, 214], [200 + s * 70, 224]], 8, SNOW); }); line(g, [[185, 266], [215, 266]], 5);
        shape(g, 'M176 300 Q200 318 224 300 Q222 340 200 366 Q178 340 176 300Z', SNOW, 5); curve(g, 'M188 302 Q200 310 212 302', 5);
      }
    };
  },
  /* 해마 우체부: 파란 모자와 빨간 가방 */
  seahorse() {
    const c = '#F7C24E', belly = '#FFE9B0';
    return {
      parts: [part(new Path2D('M122 268 Q70 276 62 322 Q92 322 104 346 Q112 372 140 366Z'), '#F59C62'), part(new Path2D('M176 380 Q210 452 268 424 Q304 400 282 372 Q262 356 248 378 Q262 384 252 396 Q226 406 216 352Z'), c), part(blob(186, 318, 74, 98, 2, -.06), c), part(blob(304, 226, 58, 26, 3, .1), c), part(blob(190, 200, 96, 88, 5), c), part(new Path2D('M92 150 Q104 72 196 72 Q282 74 288 148 Q190 120 92 150Z'), '#3D8FD6'), part(new Path2D('M206 138 Q300 126 338 158 Q290 176 214 160Z'), '#2F6FB0')],
      top: [],
      marks(g) {
        g.fillStyle = belly; g.fill(blob(214, 328, 42, 72, 4, -.08)); [286, 314, 342, 370].forEach((y) => curve(g, `M176 ${y} Q214 ${y + 12} 250 ${y - 4}`, 4, '#D99A2E'));
        fillInk(g, blob(188, 104, 16, 15, 2), GOLD, 4); eye(g, 222, 196, 14); cheek(g, 196, 236, 22); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(blob(354, 232, 7, 12, 1));
        curve(g, 'M112 278 Q170 322 254 300', 9, '#B33429'); shape(g, 'M108 312 L176 322 L168 384 L100 372Z', '#E8685C', 6); shape(g, 'M112 316 L172 326 L138 352Z', '#F58A7E', 4); shape(g, 'M116 304 L166 310 L164 326 L114 318Z', SNOW, 4);
      }
    };
  },
  /* 복어 빵집 주인: 빵처럼 부푼 몸과 하얀 모자 */
  puffer() {
    const c = '#F9D06B', spikes = []; for (let i = 0; i < 15; i++) { const a = Math.PI * (.88 + i / 14 * 1.24), x = Math.cos(a), y = Math.sin(a); spikes.push(part(poly([[200 + x * 128 - y * 15, 306 + y * 120 + x * 15], [200 + x * 168, 306 + y * 158], [200 + x * 128 + y * 15, 306 + y * 120 - x * 15]]), '#E8A83C')); }
    return {
      parts: [...spikes, part(blob(60, 318, 34, 46, 1, .5), '#F5B04A'), part(blob(340, 318, 34, 46, 2, -.5), '#F5B04A'), part(blob(168, 430, 30, 16, 3), '#F5B04A'), part(blob(232, 430, 30, 16, 4), '#F5B04A'), part(blob(200, 308, 138, 124, 3), c), part(new Path2D('M130 196 Q96 176 112 138 Q132 110 160 124 Q174 84 212 92 Q248 84 262 122 Q296 116 300 148 Q302 180 270 196 L264 222 Q200 206 136 222Z'), SNOW)],
      top: [],
      marks(g) {
        g.fillStyle = '#FFF6DF'; g.fill(blob(200, 372, 104, 54, 2)); curve(g, 'M134 198 Q200 182 268 198', 5); curve(g, 'M164 130 Q166 152 176 164 M240 126 Q238 150 230 164', 4, '#D9CDB8');
        face(g, 200, 290, 56, 'o'); [[110, 268], [292, 272], [132, 250], [270, 250]].forEach(([x, y], i) => { g.fillStyle = '#E8A83C'; g.fill(blob(x, y, 8, 6, i)); });
        shape(g, 'M150 396 Q160 372 200 370 Q240 372 250 396 Q244 418 200 418 Q156 418 150 396Z', '#D99A4E', 5); curve(g, 'M176 376 L170 410 M200 372 V416 M224 376 L230 410', 4, '#8C5A2A');
      }
    };
  },
  /* 꽃게 미용사: 집게가 가위예요 */
  crab() {
    const c = '#EF7B5A', claw = (q) => [part(blob(200 + q * 138, 268, 22, 46, 2, q * .5), c), part(new Path2D(q < 0 ? 'M78 228 Q20 214 24 150 Q32 118 52 104 L66 172 L92 112 Q116 142 108 184 Q100 220 78 228Z' : 'M322 228 Q380 214 376 150 Q368 118 348 104 L334 172 L308 112 Q284 142 292 184 Q300 220 322 228Z'), c)], legs = [-1, 1].flatMap((q) => [[112, 394, .9], [84, 372, 1.15], [70, 344, 1.35]].map(([x, y, r], i) => part(blob(200 + q * (200 - x), y, 15, 46, i, q * -r), '#D9603F')));
    return {
      parts: [...legs, ...claw(-1), ...claw(1), part(poly([[160, 244], [176, 244], [170, 184], [154, 184]]), c), part(poly([[224, 244], [240, 244], [246, 184], [230, 184]]), c), part(blob(160, 176, 27, 29, 2), SNOW), part(blob(240, 176, 27, 29, 3), SNOW), part(blob(200, 316, 128, 88, 6), c)],
      top: [],
      marks(g) {
        eye(g, 164, 178, 12); eye(g, 236, 178, 12); cheek(g, 126, 312, 24); cheek(g, 274, 312, 24); curve(g, 'M174 300 Q200 330 226 300', 6); g.fillStyle = '#F9A488'; g.fill(blob(160, 268, 26, 9, 1, -.2)); g.fill(blob(216, 262, 12, 6, 2));
        fillInk(g, poly([[200, 372], [154, 350], [154, 396]]), '#3D8FD6', 5); fillInk(g, poly([[200, 372], [246, 350], [246, 396]]), SNOW, 5); fillInk(g, blob(200, 372, 13, 13, 1), PAPER.red, 5);
        [-1, 1].forEach((q) => { g.fillStyle = '#F9A488'; g.fill(blob(200 + q * 148, 186, 9, 16, q)); });
      }
    };
  },
  /* 소라게: 날마다 다른 집을 지고 다녀요 (소라, 찻잔, 화분) */
  hermit(day = 0) {
    const c = '#F2935C', homes = [
      { parts: [part(new Path2D('M120 330 Q96 196 196 132 Q232 112 262 74 Q288 128 334 168 Q392 252 340 342 Q240 392 120 330Z'), '#F4C6D4')], marks(g) { curve(g, 'M132 296 Q236 330 352 282 M140 242 Q240 268 354 222 M176 176 Q244 198 322 160 M228 124 Q254 136 290 124', 7, '#D98AA6'); curve(g, 'M196 352 Q300 352 344 316', 5, '#FBE3EA'); } },
      { parts: [part(blob(356, 250, 36, 46, 2), '#8FC4EA'), part(new Path2D('M108 160 L346 160 Q344 320 290 354 L166 354 Q112 320 108 160Z'), '#8FC4EA'), part(blob(227, 162, 120, 22, 2), '#DFF1FB')], marks(g) { fillInk(g, blob(356, 250, 16, 24, 3), SNOW, 5); [[168, 236], [238, 262], [300, 226]].forEach(([x, y], i) => { for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; g.fillStyle = i % 2 ? '#FFE27A' : SNOW; g.beginPath(); g.arc(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 8, 0, 7); g.fill(); } g.fillStyle = '#F2913C'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }); } },
      { parts: [part(new Path2D('M206 150 Q170 90 196 50 Q226 84 222 148Z'), '#5DB56B'), part(new Path2D('M238 150 Q262 82 310 76 Q302 124 258 156Z'), '#7CCB6A'), part(new Path2D('M128 200 L330 200 L306 354 L152 354Z'), '#D9764A'), part(new Path2D('M112 150 H346 V206 H112Z'), '#E8895C')], marks(g) { curve(g, 'M150 260 L172 236 L194 260 L216 236 L238 260 L260 236 L282 260 L304 236', 6, '#FBD3B8'); } }
    ], h = homes[day % 3];
    return {
      parts: [...h.parts, ...[[104, 424, .3], [156, 430, .1], [214, 430, -.1], [264, 424, -.3]].map(([x, y, r], i) => part(blob(x, y, 15, 26, i, r), '#D9743F')), part(blob(66, 352, 42, 30, 3, .5), c), part(blob(314, 388, 40, 28, 4, -.3), c), part(poly([[138, 320], [152, 320], [146, 258], [132, 258]]), c), part(poly([[196, 318], [210, 318], [214, 256], [200, 256]]), c), part(blob(140, 250, 23, 25, 2), SNOW), part(blob(208, 248, 23, 25, 3), SNOW), part(blob(178, 366, 100, 62, 5), c)],
      top: [],
      marks(g) { h.marks(g); [[138, 258, 146, 320], [206, 256, 204, 318]].forEach(([a, b, d, e]) => { line(g, [[a, b], [d, e]], 20); line(g, [[a, b], [d, e + 6]], 9, c); }); fillInk(g, blob(140, 250, 23, 25, 2), SNOW, 6); fillInk(g, blob(208, 248, 23, 25, 3), SNOW, 6); fillInk(g, blob(178, 366, 100, 62, 5), c, 7); eye(g, 143, 252, 10); eye(g, 207, 250, 10); cheek(g, 116, 368); cheek(g, 238, 368); curve(g, 'M158 366 Q176 386 196 366', 5); curve(g, 'M44 344 L70 352 M334 382 L310 390', 4); }
    };
  },
  /* 아귀 가로등지기: 이마에 등을 달았어요 */
  angler() {
    const c = '#56789E';
    return {
      parts: [part(new Path2D('M186 190 Q184 60 300 66 L304 80 Q204 82 204 190Z'), '#3F5C7E'), part(blob(318, 92, 36, 36, 2), '#FFE27A'), part(blob(48, 330, 30, 48, 1, .6), '#3F5C7E'), part(blob(352, 330, 30, 48, 2, -.6), '#3F5C7E'), part(blob(166, 436, 32, 15, 3), '#3F5C7E'), part(blob(234, 436, 32, 15, 4), '#3F5C7E'), part(blob(200, 308, 146, 126, 4), c)],
      top: [],
      marks(g) {
        g.fillStyle = '#FFF6C9'; g.beginPath(); g.arc(308, 82, 11, 0, 7); g.fill(); [[104, 250], [292, 244], [88, 290]].forEach(([x, y], i) => { g.fillStyle = '#6F92B8'; g.fill(blob(x, y, 13, 9, i)); });
        [-1, 1].forEach((s) => { fillInk(g, blob(200 + s * 48, 256, 32, 32, s + 2), SNOW, 5); eye(g, 200 + s * 44, 260, 12); }); cheek(g, 104, 312, 20); cheek(g, 296, 312, 20);
        shape(g, 'M104 330 Q200 300 296 330 Q292 408 200 412 Q108 408 104 330Z', '#3A2C3E', 6); [[130, 328], [168, 318], [208, 316], [248, 322]].forEach(([x, y]) => shape(g, `M${x} ${y} L${x + 24} ${y - 2} L${x + 12} ${y + 26}Z`, SNOW, 3.5)); [[150, 404], [200, 410], [244, 400]].forEach(([x, y]) => shape(g, `M${x - 11} ${y} L${x + 11} ${y} L${x} ${y - 22}Z`, SNOW, 3.5)); g.fillStyle = '#E8696F'; g.fill(blob(200, 384, 36, 12, 2));
      }
    };
  },
  /* 새우 병사: 투구와 삼지창 */
  shrimp(twin = 0) {
    const c = twin ? '#F7A58C' : '#F58F7A', d = twin ? '#E27F66' : '#DE6C58';
    return {
      parts: [part(new Path2D('M306 452 L318 452 L318 120 L306 120Z'), '#D9AC73'), part(new Path2D('M276 128 Q276 54 284 34 L296 76 L312 22 L328 76 L340 34 Q348 54 348 128Z'), '#C8CCDA'), part(new Path2D('M90 424 Q60 400 52 436 Q84 452 120 440 Q92 462 128 458 Q160 446 156 412Z'), d), part(blob(172, 398, 56, 34, 3, -.3), c), part(blob(196, 348, 72, 42, 4), c), part(blob(200, 304, 84, 50, 5), c), part(blob(276, 322, 46, 18, 2, .2), d), part(blob(200, 228, 104, 90, 6), c), part(new Path2D('M92 200 Q96 104 200 100 Q304 104 308 200 Q200 168 92 200Z'), twin ? '#6E8FD0' : '#5B7BB8'), part(new Path2D('M196 104 Q176 66 200 30 Q226 66 206 104Z'), PAPER.red)],
      top: [],
      marks(g) {
        curve(g, 'M96 190 Q200 156 304 190', 5, '#DCE6F7'); fillInk(g, blob(200, 146, 15, 15, 2), GOLD, 4); curve(g, 'M130 322 Q200 346 268 322 M142 364 Q198 386 250 360', 5, d); face(g, 200, 230, 44, twin ? 'v' : 'w');
        curve(g, 'M120 196 Q50 170 34 232 M284 196 Q260 176 262 176', 5, d); [-1, 1].forEach((s) => line(g, [[200 + s * 26, 204], [200 + s * 62, 196 + (twin ? 0 : 10)]], 6)); fillInk(g, blob(312, 326, 17, 17, 3), c, 5);
      }
    };
  },
  /* 용왕님: 금빛 관과 붉은 곤룡포, 구름 같은 수염 */
  king() {
    const c = '#63BE95', horn = '#E0B070';
    return {
      parts: [part(new Path2D('M126 150 Q76 118 86 40 Q100 62 112 70 Q116 40 134 22 Q138 76 160 126Z'), horn), part(new Path2D('M274 150 Q324 118 314 40 Q300 62 288 70 Q284 40 266 22 Q262 76 240 126Z'), horn), part(new Path2D('M88 454 Q58 360 128 322 L272 322 Q342 360 312 454Z'), '#D2453A'), part(blob(66, 392, 34, 48, 2, .5), '#D2453A'), part(blob(334, 392, 34, 48, 3, -.5), '#D2453A'), part(new Path2D('M64 220 Q22 250 46 300 Q28 340 84 348 Q104 386 150 362 L250 362 Q296 386 316 348 Q372 340 354 300 Q378 250 336 220Z'), SNOW), part(blob(200, 232, 118, 96, 4), c), part(new Path2D('M116 168 L104 96 L142 126 L168 76 L200 116 L232 76 L258 126 L296 96 L284 168 Q200 142 116 168Z'), GOLD)],
      top: [],
      marks(g) {
        curve(g, 'M118 158 Q200 132 282 158', 5, '#C98F22'); [[200, 138, PAPER.red], [158, 142, '#6FC8EA'], [242, 142, '#6FC8EA']].forEach(([x, y, q]) => fillInk(g, blob(x, y, 11, 11, x), q, 4)); [[168, 72], [232, 72], [104, 92], [296, 92]].forEach(([x, y]) => fillInk(g, blob(x, y, 9, 9, x), SNOW, 4));
        fillInk(g, blob(200, 272, 72, 44, 3), '#8FDDB6', 5); [-1, 1].forEach((s) => { g.fillStyle = INK; g.fill(blob(200 + s * 20, 258, 6, 8, s)); shape(g, `M${200 + s * 24} 196 Q${200 + s * 54} 170 ${200 + s * 88} 186 Q${200 + s * 62} 194 ${200 + s * 30} 210Z`, SNOW, 4); eye(g, 200 + s * 52, 222, 12); cheek(g, 200 + s * 88, 254, 19); });
        curve(g, 'M172 288 Q200 308 228 288', 6); curve(g, 'M140 282 Q70 262 40 292 Q22 318 46 328 M260 282 Q330 262 360 292 Q378 318 354 328', 7, '#F2C14B');
        shape(g, 'M168 308 Q200 322 232 308 Q240 360 200 400 Q160 360 168 308Z', SNOW, 5); curve(g, 'M190 326 Q196 356 198 380 M212 326 Q210 348 206 364', 4, '#CFC6B4'); [-1, 1].forEach((s) => { g.fillStyle = GOLD; g.beginPath(); g.arc(200 + s * 84, 412, 22, 0, 7); g.fill(); g.strokeStyle = '#B8821E'; g.lineWidth = 4; g.stroke(); curve(g, `M${200 + s * 84 - 9} 414 Q${200 + s * 84} 398 ${200 + s * 84 + 9} 412 Q${200 + s * 84} 426 ${200 + s * 84 - 4} 418`, 4, '#B8821E'); });
      }
    };
  },
  /* 넙치 상궁: 두 눈이 한쪽에 모여 있어요 */
  flounder() {
    const c = '#C9A272', fin = []; for (let i = 0; i < 12; i++) { const a = Math.PI * (.86 + i / 11 * 1.28); fin.push(part(blob(200 + Math.cos(a) * 138, 298 + Math.sin(a) * 104, 22, 26, i, a + 1.57), '#A98150')); }
    return {
      parts: [part(new Path2D('M150 452 Q120 390 142 352 L258 352 Q280 390 250 452Z'), '#4FA88C'), ...fin, part(blob(200, 300, 146, 102, 5), c), part(new Path2D('M134 214 Q116 160 164 148 Q200 128 236 148 Q284 160 266 214 Q200 186 134 214Z'), '#33292E'), part(new Path2D('M270 168 L356 148 L360 162 L274 184Z'), GOLD), part(blob(366, 152, 15, 15, 2), '#E8485A')],
      top: [],
      marks(g) {
        curve(g, 'M200 142 V196', 4, '#5B4A50'); curve(g, 'M150 170 Q176 156 196 172 M250 170 Q224 156 204 172', 4, '#5B4A50'); [[280, 262], [300, 306], [262, 344], [90, 320], [118, 352]].forEach(([x, y], i) => { g.fillStyle = '#B58B59'; g.fill(blob(x, y, 15, 11, i)); });
        eye(g, 138, 282, 13); eye(g, 190, 268, 13); cheek(g, 116, 318, 20); cheek(g, 222, 306, 20); curve(g, 'M150 322 Q168 336 186 318', 5); curve(g, 'M122 258 Q134 248 146 256 M178 244 Q190 236 204 244', 5);
        fillInk(g, poly([[200, 394], [166, 378], [166, 412]]), PAPER.pink, 5); fillInk(g, poly([[200, 394], [234, 378], [234, 412]]), PAPER.pink, 5); curve(g, 'M194 404 L184 442 M206 404 L216 442', 7, '#F58FB0');
      }
    };
  },
  /* 구석에 사는 해삼: 주전자 뚜껑을 모자로 써요 */
  cucumber() {
    const c = '#9A86C4', bump = [[92, 250], [84, 312], [96, 372], [308, 250], [316, 312], [304, 372], [120, 200], [280, 200]];
    return {
      parts: [...bump.map(([x, y], i) => part(blob(x, y, 22, 20, i), '#B7A6DC')), part(blob(168, 438, 34, 14, 2), '#7F6BAA'), part(blob(232, 438, 34, 14, 3), '#7F6BAA'), part(new Path2D('M100 260 Q100 152 200 152 Q300 152 300 260 L304 372 Q300 440 200 440 Q100 440 96 372Z'), c), part(new Path2D('M112 168 Q122 104 200 102 Q278 104 288 168 Q200 148 112 168Z'), '#5FB8A8'), part(blob(200, 92, 17, 15, 2), '#3B2A1E')],
      top: [],
      marks(g) {
        curve(g, 'M140 138 Q166 120 196 120', 6, '#A9E3D6'); g.fillStyle = '#C6B8E6'; g.fill(blob(200, 372, 66, 50, 2)); [[150, 340], [246, 334], [170, 408], [238, 404]].forEach(([x, y], i) => { g.fillStyle = '#8672B2'; g.fill(blob(x, y, 9, 7, i)); });
        [-1, 1].forEach((s) => { eye(g, 200 + s * 44, 258, 12); shape(g, `M${200 + s * 44 - 22} 246 Q${200 + s * 44} 226 ${200 + s * 44 + 22} 246 Z`, c, 5); cheek(g, 200 + s * 72, 286, 20); }); curve(g, 'M180 288 Q200 300 220 288', 6);
      }
    };
  },
  /* 구석에 사는 성게: 온몸이 가위처럼 뾰족해요 */
  urchin() {
    const c = '#4D4470', sp = []; for (let i = 0; i < 25; i++) { const a = Math.PI * (.74 + i / 24 * 1.52), l = i % 2 ? 176 : 158, x = Math.cos(a), y = Math.sin(a); sp.push(part(poly([[200 + x * 108 - y * 12, 292 + y * 108 + x * 12], [200 + x * l, 292 + y * l], [200 + x * 108 + y * 12, 292 + y * 108 - x * 12]]), i % 2 ? '#3B3458' : '#5D5386')); }
    return {
      parts: [...sp, part(new Path2D('M142 380 H186 V426 Q196 434 196 448 H134 Q138 420 142 380Z'), '#F2C14B'), part(new Path2D('M214 380 H258 Q262 420 266 448 H204 Q204 434 214 426Z'), '#F2C14B'), part(blob(200, 292, 118, 112, 4), c)],
      top: [],
      marks(g) {
        fillInk(g, blob(200, 312, 86, 72, 3), '#EFD9C6', 5); face(g, 200, 304, 38, 'v'); [-1, 1].forEach((s) => line(g, [[200 + s * 22, 272], [200 + s * 54, 264]], 7)); [[132, 236], [170, 216], [226, 214], [266, 238]].forEach(([x, y], i) => { g.fillStyle = '#7A6EA8'; g.fill(blob(x, y, 9, 7, i)); });
      }
    };
  }
};

/* 고래 배 속에 눌러사는 멸치 선장님 */
ART.captain = () => {
  const c = '#A9C6DE', d = '#5F84AE';
  return {
    parts: [part(new Path2D('M170 384 Q112 414 92 462 Q152 466 200 430 Q248 466 308 462 Q288 414 230 384Z'), d), part(blob(98, 296, 52, 22, 2, .7), d), part(new Path2D('M292 282 Q350 236 372 196 L388 210 Q366 274 306 316Z'), d), part(new Path2D('M200 92 Q306 104 304 236 Q300 348 226 410 L174 410 Q100 348 96 236 Q94 104 200 92Z'), c), part(new Path2D('M98 116 Q82 40 200 34 Q318 40 302 116 Q200 90 98 116Z'), SNOW), part(new Path2D('M92 126 Q200 82 308 126 L306 158 Q200 118 94 158Z'), '#2F4A78')],
    top: [],
    marks(g) {
      g.fillStyle = '#F4F9FC'; g.fill(new Path2D('M138 300 Q200 268 262 300 Q252 360 214 400 L186 400 Q148 360 138 300Z')); [322, 350, 378].forEach((y, i) => curve(g, `M${146 + i * 12} ${y} Q200 ${y + 12} ${254 - i * 12} ${y}`, 7, '#6E9CC8')); fillInk(g, blob(200, 76, 22, 22, 2), GOLD, 5); curve(g, 'M200 62 V90 M188 72 H212 M186 82 Q200 98 214 82', 5);
      face(g, 200, 218, 48, 'none'); [-1, 1].forEach((s) => line(g, [[200 + s * 28, 186], [200 + s * 66, 178 + (s > 0 ? -8 : 4)]], 8)); shape(g, 'M200 252 Q178 236 156 252 Q140 262 128 250 Q134 284 168 282 Q190 280 200 266 Q210 280 232 282 Q266 284 272 250 Q260 262 244 252 Q222 236 200 252Z', SNOW, 5); curve(g, 'M188 288 Q200 298 212 288'); shape(g, 'M352 176 L404 112 L428 132 L376 196Z', '#C98A4B', 6); shape(g, 'M402 114 L426 84 L452 106 L428 134Z', GOLD, 6);
    }
  };
};

/* height: 섬 주민은 1.7쯤이에요. pitch: 말소리 높이 */
export const FOLK = {
  octo: { name: '먹물 훈장님', height: 2, pitch: 260 }, seahorse: { name: '또각이', height: 1.85, pitch: 700 }, puffer: { name: '빵빵이', height: 1.8, pitch: 420 }, crab: { name: '싹둑이', height: 1.75, pitch: 620 },
  hermit: { name: '세들이', height: 1.7, pitch: 820 }, angler: { name: '초롱이', height: 2, pitch: 220 }, shrimp: { name: '톡톡', height: 1.85, pitch: 540 }, shrimp2: { name: '탁탁', height: 1.85, pitch: 480 },
  king: { name: '용왕님', height: 2.7, pitch: 170 }, flounder: { name: '넙치 상궁', height: 1.85, pitch: 380 }, cucumber: { name: '물컹이', height: 1.85, pitch: 240 }, urchin: { name: '따끔이', height: 1.7, pitch: 900 }, captain: { name: '짭짤 선장', height: 1.8, pitch: 560 }
};
export const TURTLE = { name: '별주부', pitch: 300 };
const made = {};
export function folkArt(id, day = 0) {
  const key = id === 'hermit' ? `${id}${day % 3}` : id;
  return (made[key] = made[key] || { ...stickerOf(id === 'shrimp2' ? ART.shrimp(1) : ART[id](id === 'hermit' ? day : 0)), info: FOLK[id] });
}
/* 그림이 깨지지 않게 필요한 것만 미리 그려 둬요 */
export const allFolk = Object.keys(FOLK);
