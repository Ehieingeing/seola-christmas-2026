/* 가구 · 장식 · 벽지 · 바닥 · 상점 물건 목록. 여기에 한 줄 더하고 js/furniture.js에 모양을 그리면 새 가구가 생겨요.
   cost: 곰실 상점에서 파는 값 (없으면 만들기로만) · make: 만들기 재료 · w, d: 차지하는 칸 · flat: 밟고 다니는 깔개 · wall: 집 안 벽에 거는 것 · use: 집 안에서 써 보기
   명품(lux)은 모양과 움직임이 js/lux.js에 있어요. out: 커서 섬에만 놓아요 · tall: 키 · ride: 탈 수 있어요. 명품의 use는 섬에 놓아도 쓸 수 있고, 반값 행사를 하지 않아요 */
export const GROUPS = { furn: '가구', prop: '소품', wall: '벽·깔개', yard: '마당', lux: '명품' };
const G = (group, list) => Object.fromEntries(Object.entries(list).map(([id, o]) => [id, { kind: 'decor', group, ...(group === 'lux' ? { lux: 1 } : {}), ...o }]));

export const FURNITURE = {
  ...G('furn', {
    sofa: { name: '푹신 소파', w: 2, cost: 320, note: '한번 앉으면 못 일어나요.' },
    armchair: { name: '1인 소파', cost: 200, note: '혼자만의 시간이 필요할 때.' },
    roundtable: { name: '동그란 탁자', cost: 150, note: '모서리가 없어서 아무도 안 다쳐요.' },
    lowtable: { name: '좌식 밥상', w: 1.5, cost: 180, note: '김이 모락모락. 밥 먹자!' },
    desk: { name: '공부 책상', w: 1.5, cost: 260, note: '앉기만 하면 청소가 하고 싶어져요.' },
    drawer: { name: '서랍장', cost: 190, note: '맨 아래 칸에는 비밀 일기가 있어요.' },
    wardrobe: { name: '옷장', w: 1.5, cost: 340, note: '열어도 다른 나라로 가지는 않아요.' },
    bunkbed: { name: '이층 침대', w: 1.5, d: 2, cost: 480, use: ['눕기', '2층은 먼저 온 사람 차지! 쿨쿨...', 'sleep'], note: '2층은 가위바위보로 정해요.' },
    sink: { name: '싱크대', w: 1.5, cost: 280, use: ['손 씻기', '뽀득뽀득! 손이 깨끗해졌어요', 'water'], note: '설거지는 내일의 나에게.' },
    stove: { name: '가스레인지', cost: 260, use: ['요리하기', '보글보글... 맛있는 냄새가 나요', 'steam'], note: '냄비에서 연포탕 냄새가 나요.' },
    fridge: { name: '냉장고', cost: 350, use: ['열어 보기', '시원하다! 분명히 푸딩이 있었는데...', 'cold'], note: '10분마다 열어 보게 돼요.' },
    tv: { name: '텔레비전', w: 1.5, cost: 420, use: ['보기', '오늘의 날씨: 종이섬은 하루 종일 맑음!', 'tune'], note: '채널은 하나뿐이지만 재미있어요.' },
    piano: { name: '피아노', w: 2, cost: 600, use: ['연주하기', '딩동댕~ 멋진 연주예요!', 'piano'], note: '젓가락 행진곡부터 시작해요.' },
    recordplayer: { name: '축음기', cost: 380, use: ['음악 틀기', '지지직... 옛날 노래가 흘러나와요', 'waltz'], note: '바늘이 지나가면 옛날 소리가 나요.' },
    bathtub: { name: '거품 욕조', w: 2, cost: 460, use: ['거품 목욕', '뽀글뽀글! 온몸이 따끈해졌어요', 'bubble'], note: '고무 오리도 같이 드려요.' },
    fireplace: { name: '벽난로', w: 1.5, cost: 520, use: ['불 쬐기', '타닥타닥... 손끝까지 따뜻해요', 'fire'], note: '귤을 구워 먹으면 맛있대요.' },
    partition: { name: '꽃 병풍', w: 2, cost: 300, note: '뒤에 숨으면 아무도 몰라요. 아마도요.' },
    mirror: { name: '전신 거울', cost: 210, use: ['비춰 보기', '오늘도 멋진걸요!', 'spark'], note: '새 모자를 쓰면 꼭 들러요.' }
  }),
  ...G('prop', {
    floorlamp: { name: '스탠드 조명', cost: 140, note: '분위기는 조명이 다 해요.' },
    bigplant: { name: '키다리 화분', cost: 120, note: '천장까지 자랄 거래요.' },
    cactus: { name: '선인장', cost: 90, note: '안아 주고 싶지만 참아요.' },
    grandclock: { name: '괘종시계', cost: 290, use: ['태엽 감기', '뎅~ 뎅~ 시계가 울렸어요', 'bell'], note: '밤 열두 시에는 조금 무서워요.' },
    easel: { name: '그림 이젤', cost: 170, use: ['그림 그리기', '쓱쓱! 오늘의 종이섬을 그렸어요', 'paint'], note: '오늘은 내가 화가예요.' },
    arcade: { name: '오락기', cost: 550, use: ['한 판 하기', '', 'score'], note: '동전 대신 솔방울이 들어가요.' },
    telescope: { name: '망원경', cost: 390, use: ['별 보기', '저 별은 설아 별, 저 별은 내 별!', 'spark'], note: '달에 토끼가 진짜 있는지 볼까요?' },
    teepee: { name: '아지트 텐트', w: 1.5, d: 1.5, cost: 310, note: '어른 출입 금지!' },
    bearplush: { name: '곰 인형', cost: 160, use: ['안아 주기', '포근해요. 마음이 말랑말랑해졌어요', 'love'], note: '곰실을 닮았다는 말이 있어요.' },
    globe: { name: '지구본', cost: 180, use: ['돌려 보기', '빙글빙글... 여기는 어디일까요?', 'spark'], note: '종이섬은 너무 작아서 안 나와요.' },
    toybox: { name: '장난감 상자', cost: 130, note: '밟으면 정말 아픈 블록이 들어 있어요.' },
    snackcart: { name: '붕어빵 수레', w: 1.5, cost: 440, use: ['하나 굽기', '앗 뜨거! 팥이 꽉 찼어요', 'steam'], note: '세 마리에 솔방울 하나!' },
    cushion: { name: '꽃방석', flat: 1, cost: 60, note: '바닥이 따뜻할 때 딱이에요.' },
    berrycushion: { name: '딸기 쿠션', make: { strawberry: 3, daisy: 1 }, note: '진짜 딸기 향이 솔솔 나요.' },
    octoplush: { name: '낙지 인형', make: { octopus: 1, daisy: 2 }, use: ['안아 주기', '여덟 개의 다리로 꼬옥 안아 줬어요', 'love'], note: '무교동에서 데려온 친구예요.' },
    mushlamp: { name: '버섯 조명', make: { mushroom: 3, stone: 1 }, note: '은은하게 숲 냄새가 나요.' },
    birthdaycake: { name: '삼단 생일 케이크', make: { strawcake: 1, cherry: 2 }, use: ['촛불 불기', '후~ 소원이 이루어질 거예요!', 'party'], note: '먹기 아까워서 장식해 뒀어요.' },
    luckypouch: { name: '2027 복주머니', event: true, note: '새해 인사를 여섯 번 하고 받았어요. 올해도 복이 가득!' },
    floursack: { name: '밀가루 포대', note: '풍차 방앗간 대회 동메달 상품이에요. 폴폴~' },
    minimill: { name: '꼬마 풍차', note: '풍차 방앗간 대회 금메달 상품이에요. 진짜 풍차랑 똑 닮았죠?' },
    millcup: { name: '황금 풍차 트로피', note: '하루 1등만 받는 트로피예요. 반짝반짝!' },
    fishcup: { name: '황금 물고기 트로피', note: '토요 낚시 대회에서 우승했어요. 월척의 증거!' },
    bugcup: { name: '황금 나비 트로피', note: '일요 곤충 대회에서 우승했어요. 팔랑팔랑 반짝반짝!' },
    fossilstand: { name: '화석 진열대', make: { ammonite: 1, stone: 2 }, note: '우리 집이 곧 박물관이에요.' }
  }),
  ...G('wall', {
    pictureframe: { name: '들판 그림', wall: 1, cost: 110, note: '벽에 창문이 하나 더 생긴 것 같아요.' },
    seaframe: { name: '커다란 바다 그림', wall: 1, w: 2, cost: 240, note: '가만히 보면 파도 소리가 들려요.' },
    wallclock: { name: '뻐꾸기시계', wall: 1, cost: 200, note: '뻐꾹! 정각마다 인사해요.' },
    garland: { name: '삼각 깃발 장식', wall: 1, w: 2, cost: 90, note: '날마다 잔칫날 같아요.' },
    wallshelf: { name: '벽 선반', wall: 1, w: 1.5, cost: 150, note: '작은 화분과 책을 올려 뒀어요.' },
    starlights: { name: '별 전구', wall: 1, w: 2, cost: 180, note: '불을 끄면 더 예뻐요.' },
    moonlamp: { name: '달 조명', wall: 1, cost: 220, note: '우리 집에만 뜨는 달이에요.' },
    wallwreath: { name: '솔잎 리스', wall: 1, make: { branch: 2, acorn: 2 }, note: '문을 열 때마다 숲 냄새가 나요.' },
    dreamcatcher: { name: '드림캐처', wall: 1, make: { branch: 1, shell: 2 }, note: '무서운 꿈은 여기서 걸러져요.' },
    rodrack: { name: '낚싯대 걸이', wall: 1, w: 1.5, note: '토요 낚시 대회 참가 기념품이에요. 다음 토요일이 기다려져요.' },
    bugcase: { name: '곤충 표본 액자', wall: 1, note: '일요 곤충 대회 참가 기념품이에요. 모두 종이로 접은 거예요.' },
    fishprint: { name: '월척 어탁', wall: 1, make: { carp: 1, branch: 1 }, note: '낚시꾼의 자랑! 뒤뚱이 부러워해요.' },
    shellframe: { name: '조개 액자', wall: 1, make: { shell: 3, starfish: 1 }, note: '여름을 액자에 넣어 뒀어요.' },
    rugcheck: { name: '체크 카펫', w: 3, d: 2, flat: 1, cost: 160, note: '넓어서 뒹굴기 좋아요.' },
    rugrainbow: { name: '무지개 깔개', w: 2.5, d: 1.5, flat: 1, cost: 170, note: '비가 와도 우리 집엔 무지개가 있어요.' },
    rugstar: { name: '별 깔개', w: 2, d: 2, flat: 1, cost: 130, note: '별을 밟고 다니는 기분.' },
    rugheart: { name: '하트 깔개', w: 2, d: 2, flat: 1, cost: 130, note: '손님을 사랑으로 맞이해요.' },
    rugbear: { name: '곰돌이 깔개', w: 2, d: 2, flat: 1, cost: 190, note: '걱정 마세요, 종이 곰이에요.' }
  }),
  ...G('yard', {
    parasol: { name: '파라솔 자리', w: 2, d: 2, cost: 260, note: '겨울에도 여름 기분을 낼 수 있어요.' },
    swing: { name: '그네', w: 2, d: 1, cost: 300, note: '높이높이! 하늘까지 닿을 것 같아요.' },
    slide: { name: '미끄럼틀', w: 1.5, d: 2.5, cost: 340, note: '거꾸로 올라가는 게 더 재미있어요.' },
    snowman: { name: '눈사람', cost: 100, note: '종이로 만들어서 안 녹아요.' },
    well: { name: '우물', w: 1.5, d: 1.5, cost: 280, note: '안에 대고 말하면 대답해 줘요. 해 줘요...' },
    windspinner: { name: '바람개비 화단', cost: 80, note: '바람이 부는 날을 기다려요.' },
    signpost: { name: '이정표', cost: 70, note: '어디로 가든 재미있는 곳이에요.' },
    flowerarch: { name: '꽃 아치', w: 2, d: 1, make: { tulip: 3, daisy: 3, branch: 2 }, note: '지나가면 주인공이 된 기분이에요.' },
    birdhouse: { name: '새집', make: { branch: 2, acorn: 1 }, note: '참새 가족이 이사 왔어요.' },
    stonelantern: { name: '석등', make: { stone: 4 }, note: '밤에 보면 분위기가 그윽해요.' },
    picnic: { name: '소풍 돗자리', w: 2.5, d: 2, flat: 1, make: { orange: 1, apple: 1, daisy: 2 }, note: '김밥은 각자 싸 오기!' },
    barrel: { name: '사과 나무통', make: { branch: 2, apple: 2 }, note: '하나쯤 집어 먹어도 몰라요.' },
    harubang: { name: '돌하르방', make: { stone: 5, orange: 1 }, note: '혼저옵서예! 귤을 좋아해요.' }
  }),
  ...G('lux', {
    trainset: { name: '장난감 기차', w: 2.5, d: 2, cost: 2400, use: ['운전하기', '칙칙폭폭! 종이역에 도착했어요', 'train'], note: '기차가 산을 돌아 쉬지 않고 달려요.' },
    canopybed: { name: '공주님 침대', w: 2, d: 2.5, tall: 2.9, cost: 2800, use: ['눕기', '폭신폭신... 꿈나라 특급 침대예요', 'sleep'], note: '커튼을 치면 나만의 성이 돼요.' },
    grandpiano: { name: '그랜드 피아노', w: 2, d: 2.5, tall: 2, cost: 3200, use: ['연주하기', '짝짝짝! 섬에서 제일 멋진 연주회예요', 'concert'], note: '뚜껑을 열면 소리가 온 집에 퍼져요.' },
    grandfountain: { name: '물고기 대분수', w: 3, d: 3, out: 1, tall: 2.5, cost: 3600, use: ['소원 빌기', '퐁당! 소원이 이루어질 거예요', 'wish'], note: '황금 물고기 네 마리가 물을 뿜어요.' },
    throne: { name: '황금 의자', w: 1.5, d: 1.5, tall: 2.3, cost: 4500, use: ['앉아 보기', '에헴! 오늘은 내가 이 섬의 임금님이에요', 'royal'], note: '앉으면 저절로 허리가 펴져요.' },
    airballoon: { name: '열기구', w: 2.5, d: 2.5, out: 1, tall: 4.6, ride: 1, cost: 6000, use: ['타기', '두둥실~ 구름이 손에 닿을 것 같았어요', 'ride'], note: '하늘로 두둥실 떠올라 섬을 내려다봐요.' },
    carousel: { name: '회전목마', w: 4, d: 4, out: 1, tall: 3.8, ride: 1, cost: 9000, use: ['타기', '빙글빙글~ 온 섬이 돌아갔어요!', 'ride'], note: '여섯 마리 말이 쉬지 않고 달려요.' },
    ferriswheel: { name: '대관람차', w: 5, d: 2.5, out: 1, tall: 5.9, ride: 1, cost: 15000, use: ['타기', '꼭대기에서 섬이 한눈에 보였어요!', 'ride'], note: '섬 어디서나 보이는 가장 큰 놀이 기구예요.' },
    goldcone: { name: '황금 솔방울 동상', w: 2, d: 2, tall: 2.9, cost: 20000, use: ['만져 보기', '번쩍번쩍! 부자가 될 것 같아요', 'gold'], note: '종이섬 최고 부자만 세울 수 있어요.' }
  })
};
/* 처음부터 있던 가구가 도감과 상점에서 들어갈 묶음 */
export const OLD_GROUP = { flowerpot: 'prop', logstool: 'furn', campfire: 'yard', fruitbasket: 'prop', mushstool: 'furn', shelllamp: 'yard', fishbowl: 'prop', crystaltower: 'prop', bed: 'furn', table: 'furn', chair: 'furn', bookshelf: 'furn', rug: 'wall', bench: 'yard', lamppost: 'yard', scarecrow: 'yard', fountain: 'yard', pumpkinlamp: 'yard' };

/* 벽지와 바닥: 앞의 여섯 가지는 처음부터 쓸 수 있어요. 순서를 바꾸면 이미 바른 집의 무늬가 바뀌니까 새것은 맨 뒤에 더해요.
   c 바탕색 · e, f 무늬 색 · pat 무늬 (js/surfaces.js에서 그려요) */
export const PAPERS = [
  { c: '#FBE9D2', name: '살구 줄무늬' }, { c: '#DCEBF7', name: '하늘 줄무늬' }, { c: '#FBDDE3', name: '분홍 줄무늬' }, { c: '#E3F1D6', name: '연두 줄무늬' }, { c: '#E9DDF6', name: '보라 줄무늬' }, { c: '#F7E7A9', name: '노랑 줄무늬' },
  { id: 'dots', c: '#FFE3E3', e: '#FFFDF6', f: '#F39BB8', pat: 'dots', name: '물방울 벽지', cost: 120, note: '동글동글 기분이 좋아져요.' },
  { id: 'gingham', c: '#FFF6E4', e: '#F9C98B', pat: 'gingham', name: '체크 벽지', cost: 120, note: '소풍 도시락 보자기 같아요.' },
  { id: 'brick', c: '#E9C8B0', e: '#D98A74', f: '#C9705C', pat: 'brick', name: '벽돌 벽지', cost: 180, note: '아기 돼지도 안심하는 벽이에요.' },
  { id: 'heart', c: '#FFF1F1', e: '#F58FB0', f: '#E8685C', pat: 'heart', name: '하트 벽지', cost: 150, note: '사랑이 넘치는 집이에요.' },
  { id: 'night', c: '#3E4A86', e: '#FFE27A', f: '#FFFDF6', pat: 'night', name: '밤하늘 벽지', cost: 260, note: '별이 진짜로 반짝여요.' },
  { id: 'cloud', c: '#BFE0F5', e: '#FFFDF6', pat: 'cloud', name: '뭉게구름 벽지', cost: 180, note: '집 안에서 하늘을 봐요.' },
  { id: 'flower', c: '#FFF8E6', e: '#F0697F', f: '#7FB6EC', pat: 'flower', name: '들꽃 벽지', cost: 180, note: '봄이 벽에 붙었어요.' },
  { id: 'log', c: '#D9AC73', e: '#C99558', f: '#E3B982', pat: 'log', name: '통나무 벽지', cost: 220, note: '산속 오두막에 온 것 같아요.' },
  { id: 'lemon', c: '#E8F5DF', e: '#FFD84D', f: '#5DB56B', pat: 'lemon', name: '레몬 벽지', cost: 180, note: '보기만 해도 침이 고여요.' },
  { id: 'sea', c: '#CFEAF7', e: '#6FB9E8', f: '#3D8FD6', pat: 'sea', name: '바닷속 벽지', cost: 240, note: '물고기가 벽을 헤엄쳐요.' },
  { id: 'forest', c: '#E6F2D8', e: '#62BC62', f: '#3C9D6A', pat: 'forest', name: '숲속 벽지', cost: 240, note: '치즈가 낮잠 자러 올지도 몰라요.' },
  { id: 'snow', c: '#8FB8E6', e: '#FFFDF6', pat: 'snow', name: '눈송이 벽지', cost: 200, note: '같은 모양은 하나도 없대요. 사실 있어요.' },
  { id: 'hanji', c: '#FFF8E6', e: '#A8764E', pat: 'hanji', name: '한옥 문살 벽지', cost: 260, note: '구멍 뚫으면 혼나요.' },
  { id: 'tile', c: '#DCEFF2', e: '#FFFDF6', f: '#BFE3E8', pat: 'tile', name: '하얀 타일 벽', cost: 160, note: '욕조와 잘 어울려요.' },
  { id: 'candy', c: '#FFF1F4', e: '#F9A9BE', f: '#A5DCC8', pat: 'candy', name: '사탕 줄무늬 벽지', cost: 160, note: '핥아 봐도 안 달아요.' },
  { id: 'royal', c: '#8E3F55', e: '#F2C552', f: '#A85068', pat: 'royal', name: '황금 무늬 벽지', cost: 1800, lux: 1, note: '궁전에서 떼어 온 게 아니에요. 정말이에요.' }
];
export const FLOORS = [
  { c: '#D9AC73', name: '참나무 마루' }, { c: '#B98A55', name: '밤나무 마루' }, { c: '#A9C7DF', name: '하늘 마루' }, { c: '#F0D9A8', name: '밝은 마루' }, { c: '#D79A8A', name: '벽돌색 마루' }, { c: '#A5C987', name: '풀색 마루' },
  { id: 'check', c: '#FFFDF6', e: '#5B6070', pat: 'check', name: '바둑판 타일', cost: 160, note: '검은 칸만 밟기 놀이!' },
  { id: 'pinkcheck', c: '#FFF6F0', e: '#F9B7C6', pat: 'check', name: '분홍 체크 타일', cost: 160, note: '아이스크림 가게 바닥 같아요.' },
  { id: 'parquet', c: '#E0B983', e: '#C99558', pat: 'parquet', name: '쪽마루', cost: 180, note: '조각조각 이어 붙였어요.' },
  { id: 'brick', c: '#E3C2A8', e: '#D98A74', f: '#C9705C', pat: 'brick', name: '벽돌 바닥', cost: 170, note: '골목길을 집으로 들여왔어요.' },
  { id: 'ondol', c: '#F2CF74', e: '#E3B95A', pat: 'mat', name: '노란 장판', cost: 140, note: '아랫목이 제일 따뜻해요.' },
  { id: 'flowertile', c: '#FFFDF6', e: '#5E9FDB', f: '#F2A33C', pat: 'flower', name: '꽃무늬 타일', cost: 220, note: '타일마다 꽃이 피었어요.' },
  { id: 'grass', c: '#9BD477', e: '#6FBF5C', f: '#FFFDF6', pat: 'grass', name: '잔디 바닥', cost: 200, note: '집 안에서 맨발로 풀밭을 걸어요.' },
  { id: 'sand', c: '#F6DFAE', e: '#E9CE9A', f: '#FBC4CF', pat: 'sand', name: '모래사장 바닥', cost: 200, note: '신발에 모래는 안 들어가요.' },
  { id: 'stone', c: '#B9C3A0', e: '#D5D9E3', f: '#C3C8D6', pat: 'stone', name: '징검돌 바닥', cost: 190, note: '폴짝폴짝 건너 보세요.' },
  { id: 'carpet', c: '#B5525C', e: '#C96A72', f: '#F2CF74', pat: 'carpet', name: '붉은 카펫', cost: 260, note: '걸을 때마다 시상식이에요.' },
  { id: 'pool', c: '#8ACBF1', e: '#A8DCF7', f: '#6FB9E8', pat: 'tile', name: '물빛 타일', cost: 180, note: '찰랑찰랑 물 위를 걷는 기분.' },
  { id: 'cloud', c: '#BFE0F5', e: '#FFFDF6', pat: 'cloud', name: '구름 바닥', cost: 240, note: '떨어지지 않으니 안심하세요.' },
  { id: 'night', c: '#3E4A86', e: '#FFE27A', f: '#FFFDF6', pat: 'night', name: '별밤 바닥', cost: 260, note: '은하수를 걸어 다녀요.' },
  { id: 'marble', c: '#F4F1EE', e: '#C9C6D2', f: '#F2C552', pat: 'marble', name: '대리석 바닥', cost: 1800, lux: 1, note: '걸을 때마다 또각또각 소리가 날 것 같아요.' }
];
const surface = (list, pre, kind) => Object.fromEntries(list.map((s, i) => [s, i]).filter(([s]) => s.id).map(([s, i]) => [`${pre}-${s.id}`, { name: s.name, kind, at: i, cost: s.cost, note: s.note, ...(s.lux ? { lux: 1 } : {}) }]));
export const SURFACE = { ...surface(PAPERS, 'wp', 'paper'), ...surface(FLOORS, 'fl', 'floor') };

/* 상점에서만 파는 꾸미개와 간식 */
export const STYLE = {
  strawhat: { name: '밀짚모자', kind: 'wear', slot: 'head', size: 1.45, dy: .02, cost: 130, note: '밭일할 때 꼭 써요.' },
  beret: { name: '빨간 베레모', kind: 'wear', slot: 'head', size: 1.15, dy: .0, cost: 160, note: '오늘부터 예술가예요.' },
  catears: { name: '고양이 귀', kind: 'wear', slot: 'head', size: 1.15, dy: .02, cost: 180, note: '치즈가 동생으로 받아 준대요.' },
  bigribbon: { name: '왕리본', kind: 'wear', slot: 'head', size: 1.1, dy: .02, cost: 140, note: '선물이 된 기분이에요.' },
  chefhat: { name: '요리사 모자', kind: 'wear', slot: 'head', size: 1.1, dy: .16, cost: 170, note: '쓰기만 해도 요리가 맛있어져요.' },
  wizardhat: { name: '마법사 모자', kind: 'wear', slot: 'head', size: 1.4, dy: .14, cost: 260, note: '수리수리 마수리!' },
  kingcrown: { name: '임금님 왕관', kind: 'wear', slot: 'head', size: 1.25, dy: .1, cost: 5000, lux: 1, note: '황금과 보석으로 만들었어요. 목에 힘이 들어가요.' },
  umbrella: { name: '노란 우산', kind: 'wear', slot: 'hand', size: 1.35, cost: 150, note: '맑은 날에도 들고 싶어요.' },
  icecream: { name: '아이스크림', kind: 'wear', slot: 'hand', size: .95, cost: 90, note: '종이라서 안 녹아요.' },
  magicwand: { name: '별 요술봉', kind: 'wear', slot: 'hand', size: 1.05, cost: 200, note: '휘두르면 별가루가 날려요. 마음속에서요.' }
};
export const SNACK = {
  hotteok: { name: '호떡', kind: 'food', price: 25, cost: 50, note: '꿀이 흘러요. 조심조심!' },
  cottoncandy: { name: '솜사탕', kind: 'food', price: 30, cost: 60, note: '구름을 한 입 먹는 맛이에요.' },
  tteokbokki: { name: '떡볶이', kind: 'food', price: 45, cost: 80, note: '매워요! 그런데 자꾸 손이 가요.' }
};
