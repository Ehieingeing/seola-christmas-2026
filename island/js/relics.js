/* 박물관 수집품: 공룡 뼈, 화석, 자연, 한국사 유물, 근현대사, 식물원 식물, 식품관 요리.
   전시하는 것의 이름표(id)는 영어 소문자만 써요 (서버 기증 규칙). 그림은 relicart.js, 전시실은 museum.js */

/* ---------- 전시관: 로비에서 문으로 들어가요 ---------- */
export const WINGS = {
  fossil: { name: '화석관', sign: 'trex', kinds: ['dino', 'fossil'], note: '공룡 뼈를 한 마리 몫씩 다 모으면 맞춰서 세울 수 있어요.', hint: '반짝이는 땅을 삽으로 파면 화석과 공룡 뼈가 나와요.' },
  nature: { name: '자연사관', sign: 'swallowtail', kinds: ['rock', 'beach', 'forest', 'bug'], note: '섬의 돌과 바다, 숲, 곤충을 모아 둔 자연사 전시실이에요.', hint: '바위를 두드리고, 바닷가와 숲을 돌아보고, 풀밭의 곤충을 찾아보세요.' },
  korea: { name: '한국사관', sign: 'hunmin', kinds: [], study: 1, note: '구석기부터 조선까지, 시대를 따라 걸으며 배우는 곳이에요.' },
  relic: { name: '한국사 수집품관', sign: 'goldcrown', kinds: ['relic', 'modern'], note: '우리가 찾아낸 유물을 시대 순서로 모아요. 역사관에서 배운 것을 눈으로 볼 수 있어요.', hint: '한국사 유물은 흙무더기로 덮인 옛 터를 삽으로 파면 나오고, 근현대사 물건은 낡은 궤짝 속에 있어요.' },
  modern: { name: '근현대사관', sign: 'taegukgi', kinds: [], study: 1, note: '개항부터 오늘까지, 이어지는 우리 이야기를 배우는 곳이에요.' },
  plant: { name: '식물원', sign: 'mugunghwa', kinds: ['flower', 'plant', 'arbor'], note: '심은 다음 시간이 지나면 새싹에서 활짝 핀 모습까지 자라요.', hint: '풀밭의 모종 주머니를 열면 꽃과 나무가 나와요. 들꽃도 심을 수 있어요.' },
  art: { name: '미술관', sign: 'ptbyeolbam', kinds: [], label: '그림', note: '느루가 진짜라고 감정한 그림만 걸어요. 액자 앞에서 돋보기로 자세히 볼 수 있어요.', hint: '수요일마다 상점 앞 큰길 아래 장터에 그림 장수 족자비가 와요. 진짜 그림을 골라서 사고, 로비의 느루에게 감정을 받아 기증해 보세요.' },
  food: { name: '식품관', sign: 'bibimbap', kinds: ['food'], note: '직접 만든 요리만 전시할 수 있어요. 부엌에서 바로 요리해요.', hint: '부엌에서 요리해 보세요. 쌀과 달걀 같은 재료는 재료 선반에 있어요.' }
};

/* ---------- 공룡: 뼈를 다 모아서 한 번에 맞춰야 전시돼요 ---------- */
export const DINOS = {
  trex: { name: '티라노사우루스', short: '티라노', color: '#E8685C', parts: [['skull', '머리뼈'], ['spine', '등뼈'], ['ribs', '갈비뼈'], ['leg', '다리뼈'], ['tail', '꼬리뼈']], note: '백악기 끝 무렵의 사냥꾼이에요. 이빨 하나가 바나나만 했대요.' },
  tricera: { name: '트리케라톱스', short: '트리케라', color: '#F2A33C', parts: [['skull', '뿔 머리뼈'], ['spine', '등뼈'], ['ribs', '갈비뼈'], ['leg', '다리뼈'], ['tail', '꼬리뼈']], note: '이름이 "뿔 셋 달린 얼굴"이라는 뜻이에요. 풀을 먹었어요.' },
  brachio: { name: '브라키오사우루스', short: '브라키오', color: '#5E9FDB', parts: [['skull', '머리뼈'], ['neck', '목뼈'], ['ribs', '갈비뼈'], ['leg', '다리뼈'], ['tail', '꼬리뼈']], note: '앞다리가 뒷다리보다 길어서 높은 나뭇잎도 냠냠 먹었어요.' },
  stego: { name: '스테고사우루스', short: '스테고', color: '#4FB38A', parts: [['skull', '머리뼈'], ['plate', '등 골판'], ['ribs', '갈비뼈'], ['leg', '다리뼈'], ['spike', '꼬리 가시']], note: '몸은 버스만 한데 뇌는 아주 작았대요.' },
  raptor: { name: '벨로키랍토르', short: '랩터', color: '#A98BE0', parts: [['skull', '머리뼈'], ['ribs', '갈비뼈'], ['claw', '갈고리 발톱'], ['tail', '꼬리뼈']], note: '영화와 달리 칠면조만 하고 깃털이 있었어요.' },
  koreacera: { name: '코리아케라톱스', short: '코리아케라', color: '#F39BB8', parts: [['skull', '머리뼈'], ['ribs', '갈비뼈'], ['leg', '다리뼈'], ['tail', '꼬리뼈']], note: '경기도 화성에서 발견된 우리나라 뿔공룡이에요.' },
  ptera: { name: '프테라노돈', short: '프테라', color: '#F2CF5B', parts: [['skull', '볏 머리뼈'], ['wing', '날개뼈'], ['ribs', '갈비뼈'], ['leg', '다리뼈']], note: '사실은 공룡이 아니라 하늘을 난 익룡이에요.' },
  plesio: { name: '플레시오사우루스', short: '플레시오', color: '#6FB7E8', parts: [['skull', '머리뼈'], ['neck', '목뼈'], ['ribs', '갈비뼈'], ['fin', '지느러미뼈']], note: '공룡 시대 바다를 헤엄친 목이 긴 파충류예요.' }
};
export const boneId = (dino, part) => `bone-${dino}-${part}`;
export const bonesOf = (dino) => DINOS[dino].parts.map(([p]) => boneId(dino, p));

/* 표를 짧게 쓰려고: [이름, 값, 설명]. 곤충은 그 뒤에 크기(mm)와 나오는 때(비 rain, 눈 snow, 밤 night) */
const table = (kind, rows, more = () => ({})) => Object.fromEntries(Object.entries(rows).map(([id, [name, price, note, ...x]]) => [id, { name, kind, price, note, ...more(...x) }]));
const FOSSILS = table('fossil', {
  dinoegg: ['공룡 알', 380, '아직도 안 깨어났어요. 7천만 년째 늦잠 중.'],
  fernfossil: ['고사리 화석', 160, '공룡도 고사리 나물을 먹었을까요?'],
  fishfossil: ['물고기 화석', 200, '가시까지 또렷하게 남았어요.'],
  archaeo: ['시조새 화석', 620, '깃털 자국이 있는 아주 귀한 화석이에요.'],
  mammothmolar: ['매머드 어금니', 420, '신발만 한 어금니예요. 양치질이 힘들었겠어요.'],
  sabertooth: ['검치호 송곳니', 460, '칼처럼 길어요. 웃을 때 조심했을 거예요.'],
  stromatolite: ['스트로마톨라이트', 300, '아주 작은 생물이 겹겹이 쌓은 돌이에요. 소청도에도 있어요.']
});
const NATURE = {
  ...table('rock', {
    amethyst: ['자수정', 320, '보랏빛 수정이에요. 울산 언양이 유명해요.'],
    agate: ['마노', 180, '나이테 같은 줄무늬가 겹겹이 있어요.'],
    pyrite: ['황철석', 200, '금인 줄 알았죠? 그래서 바보의 금이래요.'],
    jade: ['옥', 360, '만지면 시원하고 매끈해요.'],
    meteorite: ['운석', 900, '하늘에서 뚝! 우주에서 온 돌이에요.']
  }),
  ...table('beach', {
    seaglass: ['바다 유리', 70, '파도가 유리 조각을 동글동글 갈아 놓았어요.'],
    coralpiece: ['산호 조각', 110, '산호 바다에서 떠내려왔어요.'],
    pearl: ['진주', 600, '조개가 오래오래 품은 보물이에요.']
  }),
  ...table('forest', {
    chestnut: ['밤송이', 55, '따가워요! 하지만 속은 달콤해요.'],
    feather: ['새 깃털', 40, '누가 떨어뜨리고 갔을까요? 간지러워요.'],
    pinemushroom: ['송이버섯', 420, '솔향기가 솔솔. 숲에서 제일 귀한 버섯이에요.']
  }),
  ...table('bug', {
    ladybug: ['무당벌레', 60, '등에 점이 일곱 개. 진딧물을 잡아먹어요.', [5, 9]],
    whitebutterfly: ['배추흰나비', 50, '애벌레 때는 배춧잎을 야금야금.', [22, 32]],
    swallowtail: ['호랑나비', 160, '호랑이 무늬 날개로 팔랑팔랑.', [65, 95]],
    dragonfly: ['고추잠자리', 90, '빨갛게 익었어요. 맵지는 않아요.', [38, 50]],
    grasshopper: ['방아깨비', 70, '뒷다리를 잡으면 방아를 찧어요.', [45, 80]],
    cicada: ['매미', 110, '땅속에서 몇 년을 기다렸다가 맴맴 울어요.', [28, 42]],
    mantis: ['사마귀', 150, '앞발을 모으고 있지만 기도하는 건 아니에요.', [65, 95]],
    firefly: ['반딧불이', 240, '꽁무니에 작은 등을 켰어요.', [8, 16]],
    stagbeetle: ['사슴벌레', 380, '멋진 집게 뿔! 사실은 큰 턱이에요.', [30, 72]],
    rhinobeetle: ['장수풍뎅이', 450, '숲의 천하장사예요.', [32, 82]],
    snail: ['달팽이', 80, '사실은 곤충이 아니라 조개의 친척이에요. 집을 업고 산책해요.', [20, 45], 'rain'],
    waterstrider: ['소금쟁이', 130, '빗물 웅덩이 위를 스케이트처럼 미끄러져요.', [11, 18], 'rain'],
    cricket: ['귀뚜라미', 100, '날개를 비벼서 귀뚤귀뚤 노래해요.', [14, 24], 'night'],
    longhorn: ['하늘소', 260, '제 몸보다 긴 더듬이를 자랑해요.', [30, 58], 'night'],
    lunamoth: ['긴꼬리산누에나방', 420, '달빛 색 드레스를 입고 밤에만 나와요.', [85, 125], 'night'],
    snowfly: ['눈꽃나비', 520, '눈송이인 줄 알았는데 팔랑! 종이섬에만 살아요.', [40, 75], 'snow']
  }, (mm, when) => ({ mm, when }))
};
/* 한국사: 넷째 칸은 시대. 이 순서대로 전시해요 */
const RELICS = table('relic', {
  handaxe: ['주먹도끼', 220, '연천 전곡리에서 나온 것이 유명해요. 구석기 시대 만능 도구!', '구석기'],
  combpot: ['빗살무늬 토기', 260, '빗으로 그은 듯한 무늬예요. 뾰족한 바닥을 모래에 꽂아 썼어요.', '신석기'],
  dolmen: ['고인돌', 300, '커다란 돌로 만든 무덤이에요. 우리나라에 아주 많아요.', '청동기'],
  lutedagger: ['비파형 동검', 420, '비파라는 악기를 닮은 청동 칼이에요. 고조선을 알려 주는 유물이지요.', '고조선'],
  finemirror: ['잔무늬 거울', 460, '청동 거울 뒤에 가느다란 선이 만 개도 넘게 새겨져 있어요.', '고조선'],
  huntmural: ['무용총 수렵도', 480, '말을 달리며 활을 쏘는 고구려 무덤 벽화예요.', '고구려'],
  incense: ['금동대향로', 700, '부여의 옛 절터에서 나왔어요. 봉황 아래로 신선의 산이 펼쳐져요.', '백제'],
  ironarmor: ['가야 철갑옷', 520, '철의 나라 가야! 철판을 이어 붙여 만들었어요.', '가야'],
  goldcrown: ['신라 금관', 900, '나뭇가지와 사슴뿔 모양에 굽은 옥이 달랑달랑.', '신라'],
  smiletile: ['얼굴무늬 수막새', 380, '천년을 웃어 온 기와예요. "신라의 미소"라고 불러요.', '신라'],
  cheomseong: ['첨성대', 440, '선덕여왕 때 경주에 세웠어요. 하늘의 별을 살폈대요.', '신라'],
  dabotap: ['다보탑', 480, '불국사에 있어요. 십 원짜리 동전에서도 볼 수 있지요.', '통일신라'],
  sillabell: ['성덕대왕신종', 560, '771년에 완성된 커다란 종이에요. 에밀레종이라고도 불러요.', '통일신라'],
  stonelion: ['발해 돌사자', 460, '정혜 공주의 무덤을 지키던 씩씩한 사자예요.', '발해'],
  celadon: ['상감 청자', 720, '비취색 하늘에 구름과 학이 날아요.', '고려'],
  tripitaka: ['팔만대장경판', 540, '팔만 장이 넘는 나무판에 부처님 말씀을 새겼어요. 해인사에 있어요.', '고려'],
  hahoetal: ['하회탈', 340, '안동 하회마을의 웃는 탈이에요. 고개를 숙이면 표정이 바뀌어요.', '고려'],
  jikji: ['직지', 800, '1377년에 찍은, 지금 남아 있는 가장 오래된 금속활자 책이에요.', '고려'],
  sundial: ['앙부일구', 420, '세종 임금 때 만든 해시계예요. 솥처럼 오목해요.', '조선'],
  raingauge: ['측우기', 420, '1441년, 비가 얼마나 왔는지 재려고 만들었어요.', '조선'],
  hunmin: ['훈민정음 해례본', 1000, '1446년, 한글을 왜 어떻게 만들었는지 풀어 쓴 책이에요.', '조선'],
  turtleship: ['거북선', 760, '이순신 장군과 함께 임진왜란에서 바다를 지켰어요.', '조선'],
  moonjar: ['달항아리', 560, '보름달처럼 둥글고 하얀 백자예요.', '조선'],
  mapae: ['마패', 300, '나랏일로 말을 빌리던 표예요. "암행어사 출두요!"', '조선'],
  daedong: ['대동여지도', 620, '1861년 김정호가 만든 지도예요. 모두 펼치면 건물 3층 높이래요.', '조선']
}, (era) => ({ era }));
const MODERN = table('modern', {
  taegukgi: ['태극기', 300, '1883년에 나라의 깃발로 정해졌어요.', '1883'],
  indnews: ['독립신문', 280, '1896년에 나온 신문이에요. 누구나 읽게 한글로 썼어요.', '1896'],
  palacephone: ['궁궐 전화기', 320, '1890년대 궁궐에 전화가 놓였어요. 여보세요, 전하?', '1890년대'],
  tram: ['전차', 420, '1899년 서울에서 땡땡 달리기 시작했어요.', '1899'],
  malmoi: ['말모이 원고', 460, '주시경 선생과 제자들이 1911년 무렵부터 쓴 첫 우리말 사전 원고예요.', '1911'],
  declaration: ['독립선언서', 520, '1919년 3월 1일, 온 나라가 대한 독립 만세를 외쳤어요.', '1919'],
  patriotwatch: ['윤봉길의 회중시계', 560, '1932년, 윤봉길 의사는 김구 선생과 시계를 바꿔 차고 길을 떠났어요.', '1932'],
  freedomflag: ['광복의 깃발', 440, '1945년 8월 15일, 나라를 되찾은 날 거리마다 만세 소리가 가득했어요.', '1945'],
  ballotbox: ['투표함', 340, '1948년에 첫 국회의원 선거를 했어요. 1987년에는 시민들이 대통령을 직접 뽑는 권리를 되찾았지요.', '1948'],
  soldierhelmet: ['낡은 철모', 300, '1950년에 한국 전쟁이 일어났어요. 다시는 전쟁이 없기를.', '1950'],
  firstradio: ['첫 국산 라디오', 360, '1959년, 우리 손으로 처음 만든 라디오예요.', '1959'],
  firsttv: ['흑백 텔레비전', 380, '1966년 첫 국산 텔레비전. 온 동네가 한집에 모였어요.', '1966'],
  briquette: ['연탄', 90, '구멍이 숭숭! 추운 겨울 방을 데워 줬어요.', '1960년대'],
  lunchtin: ['양은 도시락', 160, '난로 위에 층층이 쌓아 데웠어요. 달걀은 밥 밑에 숨기기!', '1970년대'],
  ponycar: ['포니 자동차', 520, '1975년에 나온 우리나라 첫 고유 모델 자동차예요.', '1975'],
  olympichoop: ['88 올림픽 굴렁쇠', 380, '1988년 서울 올림픽 개막식, 조용한 운동장을 한 아이가 굴렁쇠를 굴리며 달렸어요.', '1988'],
  uribyeol: ['우리별 1호', 540, '1992년에 쏘아 올린 우리나라 첫 인공위성이에요.', '1992'],
  pager: ['삐삐', 180, '8282는 "빨리빨리", 1004는 "천사"!', '1990년대'],
  goldring: ['금 모으기 반지', 420, '1998년, 나라가 어려울 때 온 국민이 장롱 속 금반지를 꺼내 왔어요.', '1998'],
  redshirt: ['붉은 악마 티셔츠', 260, '2002년 월드컵 4강! 대~한민국, 짝짝짝 짝짝.', '2002'],
  nuriho: ['누리호', 880, '2022년, 우리 힘으로 만든 로켓이 우주에 위성을 올려놓았어요.', '2022']
}, (era) => ({ era }));

/* 식물원: 꽃은 세 시간, 나무는 여덟 시간이면 다 자라요. 물을 주면 30분 빨라지고, 30분 뒤에 또 줄 수 있어요 (design/supabase-museum.sql과 같게) */
export const GROW = { flower: 3 * 3600, plant: 3 * 3600, arbor: 8 * 3600 };
export const SPRINKLE = 1800;
const PLANTS = {
  ...table('plant', {
    mugunghwa: ['무궁화', 120, '피고 지고 또 피는 우리나라 꽃이에요.'],
    gaenari: ['개나리', 60, '노란 종이 줄줄이 봄이 왔다고 알려요.'],
    jindallae: ['진달래', 70, '꽃잎으로 화전을 부쳐 먹어요.'],
    dandelion: ['민들레', 40, '후 불면 씨앗이 멀리멀리 여행을 떠나요.'],
    sunflower: ['해바라기', 90, '해님만 바라보느라 목이 아파요.'],
    rose: ['장미', 110, '예쁘지만 가시 조심!'],
    hydrangea: ['수국', 130, '흙에 따라 색이 바뀌는 변덕쟁이예요.'],
    lotus: ['연꽃', 150, '진흙에서 피어도 티 하나 없어요.'],
    lily: ['백합', 120, '향기가 방 안 가득 퍼져요.'],
    lavender: ['라벤더', 90, '냄새를 맡으면 잠이 솔솔 와요.'],
    camellia: ['동백꽃', 120, '눈 속에서도 빨갛게 피어요.'],
    snowdrop: ['은방울꽃', 100, '바람이 불면 딸랑딸랑 소리가 날 것 같아요.']
  }),
  ...table('arbor', {
    ginkgo: ['은행나무', 160, '가을이면 노란 부채가 우수수. 열매 냄새는 비밀이에요.'],
    maple: ['단풍나무', 160, '아기 손바닥 같은 빨간 잎이에요.'],
    redpine: ['금강소나무', 200, '곧고 붉은 줄기. 궁궐 기둥이 되던 나무예요.'],
    plumtree: ['매화나무', 180, '눈이 녹기도 전에 제일 먼저 꽃을 피워요.'],
    bamboo: ['대나무', 120, '하루에도 쑥쑥 자라요. 판다가 부러워해요.'],
    willow: ['버드나무', 150, '긴 머리를 물가에 늘어뜨렸어요.'],
    palmtree: ['야자나무', 170, '밑에 서 있을 땐 머리 조심!'],
    saguaro: ['선인장', 110, '안아 주고 싶어도 참아요.'],
    baobab: ['바오밥나무', 260, '줄기에 물을 가득 저장하는 뚱뚱이 나무예요.']
  })
};

/* 요리: [이름, 설명, 재료]. 값은 재료 값에 맞춰 data.js에서 정해요 */
const DISHES = {
  gimbap: ['김밥', '소풍날 아침 냄새가 나요. 꽁다리가 제일 맛있어요.', { rice: 1, egg: 1, carrot: 1 }],
  bibimbap: ['비빔밥', '쓱쓱 싹싹! 섞을수록 맛있어요.', { rice: 1, egg: 1, carrot: 1, mushroom: 1, pepper: 1 }],
  tteokguk: ['떡국', '새해 아침 한 그릇이면 한 살 더 먹어요.', { rice: 2, egg: 1, anchovy: 1 }],
  miyeokguk: ['미역국', '생일이면 역시 미역국! 조개를 넣어 시원해요.', { seaweed: 2, shell: 1 }],
  songpyeon: ['송편', '예쁘게 빚으면 예쁜 일이 생긴대요.', { rice: 1, bean: 1, branch: 1 }],
  hwajeon: ['진달래 화전', '봄을 부쳐 먹는 맛이에요.', { flour: 1, jindallae: 1 }],
  kimchi: ['김치', '새우젓을 넣고 버무렸어요. 한 달 뒤가 더 맛있어요.', { cabbage: 2, pepper: 1, shrimp: 1 }],
  kimchistew: ['김치찌개', '전갱이를 넣고 보글보글. 밥 두 공기 뚝딱!', { cabbage: 1, pepper: 1, mackerel: 1 }],
  pajeon: ['해물파전', '비 오는 날엔 지글지글 소리가 나요.', { flour: 1, egg: 1, squid: 1 }],
  maeuntang: ['메기 매운탕', '얼큰하고 시원해요. 어른의 맛!', { catfish: 1, cabbage: 1, pepper: 1 }],
  jangeo: ['장어구이', '힘이 불끈! 꼬리는 누가 먹을까요?', { eel: 1, pepper: 1 }],
  gejang: ['간장게장', '밥도둑이 나타났다!', { crab: 1, bean: 2 }],
  saewoo: ['새우튀김', '바삭! 꼬리까지 먹는 사람?', { shrimp: 2, flour: 1, egg: 1 }],
  sashimi: ['모둠회', '갓 잡은 참돔과 광어를 얇게 떴어요.', { seabream: 1, flounder: 1 }],
  patbingsu: ['팥빙수', '머리가 띵! 딸기도 올렸어요.', { bean: 1, milk: 1, strawberry: 1 }],
  hwachae: ['과일 화채', '여름에 다 같이 떠먹어요.', { apple: 1, peach: 1, cherry: 1, milk: 1 }],
  pizza: ['버섯 피자', '치즈가 쭈욱 늘어나요.', { flour: 1, tomato: 1, mushroom: 1, milk: 1 }],
  curryrice: ['카레라이스', '노란 냄새에 온 섬이 모여들어요.', { rice: 1, carrot: 1, tomato: 1, pepper: 1 }],
  ramyeon: ['해물라면', '후루룩! 밤에 끓이면 두 배로 맛있어요.', { flour: 1, egg: 1, shrimp: 1, squid: 1 }],
  tunabowl: ['참치회덮밥', '큰맘 먹고 참치를 썰었어요. 한 그릇의 사치!', { tuna: 1, rice: 1, seaweed: 1 }],
  pumpkinjeon: ['호박전', '노릇노릇, 가장자리가 제일 맛있어요.', { pumpkin: 1, flour: 1, egg: 1 }],
  pinegrill: ['송이버섯 구이', '솔잎 위에 구웠어요. 소금만 살짝!', { pinemushroom: 1, branch: 1 }],
  tomatoegg: ['토마토 달걀볶음', '새콤하고 보들보들해요. 5분이면 뚝딱!', { tomato: 1, egg: 2 }],
  tanghulu: ['탕후루', '바사삭! 이가 시려도 못 끊어요.', { strawberry: 3, cherry: 1, branch: 1 }],
  applepie: ['사과 파이', '창가에 식혀 두면 누가 한 조각 가져가요.', { apple: 3, flour: 1, egg: 1 }]
};
export const DISH_NEEDS = Object.fromEntries(Object.entries(DISHES).map(([id, d]) => [id, d[2]]));
/* 상점과 식품관 재료 선반에서 사요 */
const GROCERY = Object.fromEntries(Object.entries({
  rice: ['쌀', 30, '밥도 짓고 떡도 만들어요.'], flour: ['밀가루', 25, '부침개와 튀김에 꼭 필요해요.'], egg: ['달걀', 20, '깨지지 않게 살살!'], cabbage: ['배추', 30, '김치의 주인공이에요.'], pepper: ['고춧가루', 20, '조금만 넣어도 화끈해요.'], bean: ['콩과 팥', 25, '송편 속도 되고 간장도 되고 빙수에도 올라가요.'], milk: ['우유', 30, '치즈도 되고 얼음도 돼요.'], seaweed: ['미역', 25, '물에 넣으면 열 배로 불어나요!']
}).map(([id, [name, cost, note]]) => [id, { name, kind: 'grocery', cost, note }]));

const BONES = Object.fromEntries(Object.entries(DINOS).flatMap(([d, o]) => o.parts.map(([p, n]) => [boneId(d, p), { name: `${o.short} ${n}`, kind: 'bone', dino: d, price: 110, note: `${o.name}의 뼈예요. ${o.parts.length}개를 다 모으면 화석관에 세울 수 있어요.` }])));
const SKELETONS = Object.fromEntries(Object.entries(DINOS).map(([id, o]) => [id, { name: o.name, kind: 'dino', note: o.note }]));

export const COLLECTION = { ...SKELETONS, ...BONES, ...FOSSILS, ...NATURE, ...RELICS, ...MODERN, ...PLANTS, ...Object.fromEntries(Object.entries(DISHES).map(([id, [name, note]]) => [id, { name, kind: 'food', price: 0, note }])), ...GROCERY };
export const NEW_KINDS = { bug: '곤충', dino: '맞춘 공룡', bone: '공룡 뼈', relic: '한국사 유물', modern: '근현대사', plant: '식물원 꽃', arbor: '식물원 나무' };
/* 가방 대신 보관함의 수집품 칸에 모이는 것 */
export const KEEPSAKE = ['bone', 'relic', 'modern', 'plant', 'arbor'];

/* ---------- 어디서 얼마나 나오는지 ---------- */
export const DIG_FOSSIL = [['ammonite', 24], ['trilobite', 21], ['footprint', 16], ['fernfossil', 18], ['fishfossil', 15], ['stromatolite', 10], ['amber', 11], ['dinoegg', 8], ['mammothmolar', 7], ['sabertooth', 6], ['dinoskull', 7], ['archaeo', 4]];
export const MINERALS = [['agate', 30], ['pyrite', 27], ['amethyst', 20], ['jade', 16], ['meteorite', 5]];
const common = (table_, kind) => Object.entries(table_).filter(([, t]) => t.kind === kind).map(([id, t]) => [id, Math.max(3, 30 - t.price / 40)]);
export const FINDS = { mound: common(RELICS, 'relic'), oldbox: common(MODERN, 'modern'), pouch: [...common(PLANTS, 'plant'), ...common(PLANTS, 'arbor').map(([id, w]) => [id, w * .7])] };
export const BUGS = [['whitebutterfly', 24], ['ladybug', 22], ['grasshopper', 20], ['dragonfly', 17], ['cicada', 14], ['mantis', 11], ['swallowtail', 10], ['firefly', 7], ['stagbeetle', 5], ['rhinobeetle', 4], ['snail', 34], ['waterstrider', 26], ['cricket', 28], ['longhorn', 12], ['lunamoth', 7], ['snowfly', 14]];
