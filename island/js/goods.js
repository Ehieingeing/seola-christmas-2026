/* 가구 · 장식 · 벽지 · 바닥 · 상점 물건 목록. 여기에 한 줄 더하고 js/furniture.js에 모양을 그리면 새 가구가 생겨요.
   cost: 곰실 상점에서 파는 값 (없으면 만들기로만) · make: 만들기 재료 · w, d: 차지하는 칸 · flat: 밟고 다니는 깔개 · wall: 집 안 벽에 거는 것 · use: 집 안에서 써 보기
   명품(lux)은 모양과 움직임이 js/lux.js에 있어요. out: 커서 섬에만 놓아요 · tall: 키 · ride: 탈 수 있어요. 명품의 use는 섬에 놓아도 쓸 수 있고, 반값 행사를 하지 않아요 */
export const GROUPS = { furn: '가구', prop: '소품', wall: '벽·깔개', yard: '마당', lux: '명품', art: '그림' };
export const G = (group, list) => Object.fromEntries(Object.entries(list).map(([id, o]) => [id, { kind: 'decor', group, ...(group === 'lux' ? { lux: 1 } : {}), ...o }]));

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
    deskaqua: { name: '책상 수조', w: 1.5, cost: 1800, home: 1, note: '잡아 본 물고기를 네 가지까지 넣어요. 먹이 통도 드려요.' },
    grandaqua: { name: '거실 수조', w: 3, tall: 2.3, cost: 5200, home: 1, note: '잡아 본 물고기를 여덟 가지까지 넣어요. 앞에 의자를 놓아 보세요.' },
    wallaqua: { name: '벽 한쪽 수조', w: 6, d: 1.5, tall: 3.2, cost: 12000, home: 1, note: '벽이 통째로 바다가 돼요! 물고기를 열여섯 가지까지 넣어요.' },
    partition: { name: '꽃 병풍', w: 2, cost: 300, note: '뒤에 숨으면 아무도 몰라요. 아마도요.' },
    vanity: { name: '화장대', w: 1.5, cost: 380, use: ['거울 보기', '톡톡톡! 오늘은 반짝이가 어울리네요', 'spark'], note: '전구 아홉 개가 얼굴을 환하게 비춰요.' },
    kotatsu: { name: '귤 코타츠', w: 2, d: 2, cost: 620, use: ['들어가기', '따끈따끈... 귤 하나만 더 먹고 일어날게요', 'sleep'], note: '겨울에 한번 들어가면 봄에 나와요.' },
    washer: { name: '세탁기', cost: 390, use: ['빨래 돌리기', '웅~ 뽀글뽀글! 양말 한 짝이 사라졌어요', 'bubble'], note: '돌아가는 걸 보고 있으면 시간이 잘 가요.' },
    coffeebar: { name: '커피 바', cost: 430, use: ['커피 내리기', '칙~ 고소한 향이 온 집에 퍼져요', 'steam'], note: '단골손님은 언제나 나 하나.' },
    beanbag: { name: '빈백 의자', cost: 240, note: '앉은 게 아니라 빨려 들어간 거예요.' },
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
    /* cased: 트로피는 가방에 들어가지 않고 진열장(trophycase)에 저절로 놓여요 */
    millcup: { name: '황금 풍차 트로피', cased: 1, note: '하루 1등만 받는 트로피예요. 집의 트로피 진열장에 저절로 놓여요.' },
    fishcup: { name: '황금 물고기 트로피', cased: 1, note: '토요 낚시 대회에서 우승했어요. 집의 트로피 진열장에 저절로 놓여요.' },
    bugcup: { name: '황금 나비 트로피', cased: 1, note: '일요 곤충 대회에서 우승했어요. 집의 트로피 진열장에 저절로 놓여요.' },
    lavalamp: { name: '방울 램프', cost: 280, use: ['바라보기', '몽글... 몽글... 마음이 느긋해져요', 'love'], note: '방울이 올라갔다가 내려갔다가. 끝이 없어요.' },
    fossilstand: { name: '화석 진열대', make: { ammonite: 1, stone: 2 }, note: '우리 집이 곧 박물관이에요.' }
  }),
  ...G('wall', {
    pictureframe: { name: '들판 그림', wall: 1, cost: 110, note: '벽에 창문이 하나 더 생긴 것 같아요.' },
    seaframe: { name: '커다란 바다 그림', wall: 1, w: 2, cost: 240, note: '가만히 보면 파도 소리가 들려요.' },
    wallclock: { name: '뻐꾸기시계', wall: 1, cost: 200, note: '뻐꾹! 정각마다 인사해요.' },
    garland: { name: '삼각 깃발 장식', wall: 1, w: 2, cost: 90, note: '날마다 잔칫날 같아요.' },
    wallshelf: { name: '벽 선반', wall: 1, w: 1.5, cost: 150, note: '작은 화분과 책을 올려 뒀어요.' },
    starlights: { name: '별 전구', wall: 1, w: 2, cost: 180, note: '불을 끄면 더 예뻐요.' },
    neonsign: { name: '네온 간판', wall: 1, w: 1.5, cost: 340, note: '하트와 별이 밤새 반짝여요. 우리 집은 24시간 영업!' },
    seawindow: { name: '바다가 보이는 창', wall: 1, w: 2, cost: 480, note: '창문을 달았더니 바다가 따라왔어요.' },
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
    hammock: { name: '줄무늬 해먹', w: 3, d: 1, tall: 1.7, cost: 520, note: '흔들흔들 낮잠 명당. 치즈가 노리고 있어요.' },
    bbqgrill: { name: '바비큐 그릴', w: 1.5, cost: 460, use: ['고기 굽기', '치익~ 소시지가 노릇노릇!', 'fire'], note: '굽는 사람이 제일 많이 먹어요.' },
    trampoline: { name: '트램펄린', w: 2, d: 2, cost: 680, use: ['뛰기', '슝! 머리가 구름에 닿을 뻔했어요', 'party'], note: '아래층이 없어서 마음껏 뛰어도 돼요.' },
    lilypond: { name: '연꽃 연못', w: 3, d: 2, out: 1, cost: 1100, note: '개구리 한 마리가 이미 살고 있어요.' },
    pavilion: { name: '나무 정자', w: 3, d: 3, out: 1, tall: 3.3, cost: 2200, note: '차 한 잔 하면서 쉬어 가세요.' },
    greenhouse: { name: '유리 온실', w: 3, d: 2, out: 1, tall: 2.2, cost: 2600, note: '한겨울에도 꽃이 피어요. 10분마다 지은 사람은 꽃 세 송이, 놀러 온 친구는 한 송이를 받아요.' },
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
    airballoon: { name: '열기구', w: 2.5, d: 2.5, out: 1, tall: 4.6, ride: 1, cost: 6000, use: ['타기', '두둥실~ 구름이 손에 닿을 것 같았어요', 'ride'], note: '하늘 높이 두둥실 떠올라 종이섬 전체를 한눈에 내려다봐요.' },
    carousel: { name: '회전목마', w: 4, d: 4, out: 1, tall: 3.8, ride: 1, cost: 9000, use: ['타기', '빙글빙글~ 온 섬이 돌아갔어요!', 'ride'], note: '여섯 마리 말이 쉬지 않고 달려요.' },
    ferriswheel: { name: '대관람차', w: 5, d: 2.5, out: 1, tall: 5.9, ride: 1, cost: 15000, use: ['타기', '꼭대기에서 섬이 한눈에 보였어요!', 'ride'], note: '섬 어디서나 보이는 가장 큰 놀이 기구예요.' },
    goldcone: { name: '황금 솔방울 동상', w: 2, d: 2, tall: 2.9, cost: 20000, use: ['만져 보기', '번쩍번쩍! 부자가 될 것 같아요', 'gold'], note: '종이섬 최고 부자만 세울 수 있어요.' }
  }),
  /* ---------- 리미티드: 온 섬에 하나씩만 있어요. 먼저 산 사람이 주인이고, 팔리면 상점에서 사라져요 (limited.js, 모양은 lux2.js) ---------- */
  ...G('lux', {
    moonbed: { name: '초승달 침대', w: 2, d: 2.5, tall: 2.4, cost: 23000, limited: 1, use: ['눕기', '달님이 밤새 지켜 줬어요', 'sleep'], note: '달이 이불을 덮어 줘요. 꿈에서도 별이 보인대요.' },
    crystaltree: { name: '무지개 수정 나무', w: 2.5, d: 2.5, out: 1, tall: 3.5, cost: 26000, limited: 1, use: ['소원 빌기', '짤랑짤랑! 수정 잎이 소원을 들었어요', 'wish'], note: '천 년에 한 그루 자라요. 바람이 불면 종소리가 나요.' },
    galaxypiano: { name: '은하수 피아노', w: 2, d: 2.5, tall: 2.2, cost: 30000, limited: 1, use: ['연주하기', '반짝반짝~ 별들이 음악에 맞춰 춤췄어요!', 'concert'], note: '건반을 누르면 별이 하나씩 떠올라요.' },
    skywhale: { name: '밤하늘 고래', w: 3, d: 3, out: 1, tall: 3.4, ride: 1, cost: 38000, limited: 1, use: ['타기', '뿌우~ 밤하늘을 한 바퀴 헤엄쳤어요!', 'ride'], note: '몸에 별자리가 반짝이는 고래예요. 등에 타면 하늘을 날아요.' },
    golddragon: { name: '황금 용', w: 3, d: 3, out: 1, tall: 3.2, ride: 1, cost: 45000, limited: 1, use: ['타기', '크르릉! 용을 타고 구름까지 다녀왔어요!', 'ride'], note: '여의주를 지키는 전설의 용이에요. 마음에 든 사람만 태워 줘요.' }
  }),
  /* ---------- 섬 친구와 아주 친해지면(하트 다섯 개) 주는 가구. 팔지도 만들지도 않아요 (friends.js) ---------- */
  ...G('prop', {
    honeyhive: { name: '곰실네 꿀벌집', w: 1.5, event: 1, use: ['꿀 맛보기', '달콤해! 벌들도 인사했어요. 붕붕~', 'love'], note: '곰실이 하트를 가득 채운 친구에게만 줘요. 꿀은 셋이서 나눠 먹기!' },
    acornhouse: { name: '다람네 도토리 집', w: 2, d: 2, tall: 1.9, event: 1, note: '다람이 겨울에 쓰려고 아껴 둔 별장이에요.' },
    shellsofa: { name: '느루 등딱지 소파', w: 2.5, event: 1, use: ['앉아 보기', '천... 천... 히... 쉬어 가세요', 'sleep'], note: '앉으면 시간이 조금 느리게 가요.' },
    submarine: { name: '바루의 노란 잠수함', w: 3, d: 1.5, tall: 1.9, event: 1, use: ['잠수하기', '부글부글... 깊은 바다에 다녀왔어요!', 'bubble'], note: '바루가 0.1초 만에 만들었대요.' },
    teatable: { name: '도치의 찻상', w: 1.5, d: 1.5, event: 1, use: ['차 마시기', '...호로록. ...따뜻하다.', 'steam'], note: '...단골에게만 주는 거야. 쿠키도 있어.' },
    carrotrocket: { name: '토밍의 당근 로켓', w: 1.5, d: 1.5, tall: 2.2, event: 1, use: ['출발!', '셋, 둘, 하나... 깡충! 달까지 갈 뻔했어요', 'fire'], note: '달에 사는 토끼 친척을 만나러 갈 거래요.' },
    iceigloo: { name: '뒤뚱네 얼음집', w: 2.5, d: 2, event: 1, use: ['들어가 보기', '펭! 안은 생각보다 따뜻해요', 'cold'], note: '얼음낚시 구멍까지 있는 고급 얼음집이에요. 펭!' },
    cattower: { name: '치즈의 캣타워', w: 1.5, tall: 2.3, event: 1, use: ['쓰다듬기', '고롱고롱... 치즈가 기분 좋대요', 'love'], note: '맨 위 칸은 언제나 치즈 자리다냥.' },
    cloudbed: { name: '몽글의 구름 침대', w: 2.5, d: 2, tall: 2, event: 1, use: ['눕기', '몽글몽글... 양을 세기도 전에 잠들었어요', 'sleep'], note: '양털과 구름을 반반 섞어 만들었대요.' },
    owlclock: { name: '부엉 괘종시계', tall: 2.3, event: 1, use: ['시간 보기', '부엉부엉! 별 볼 시간이 다가와요', 'spark'], note: '부엉이 낮잠에서 깨려고 쓰던 시계예요. 그래도 못 깼대요.' },
    capytub: { name: '둥실 나무 욕조', w: 2, d: 1.5, event: 1, use: ['몸 담그기', '하아아... 아무 생각도 안 나요오', 'steam'], note: '둥실이 온천물을 조금 담아 줬어요오.' },
    beaverbench: { name: '뚝딱 작업대', w: 2, d: 1, tall: 1.6, event: 1, use: ['뚝딱거리기', '뚝딱뚝딱! 뭔가 근사한 게 될 것 같아요', 'party'], note: '뚝딱이 처음으로 만든 작업대예요. 이빨 자국이 그대로 있어요.' }
  }),
  /* ---------- 탐험 섬 보물 상자에서 나오는 기념품 (trip.js) ---------- */
  ...G('prop', {
    dinonest: { name: '공룡 알 둥지', w: 1.5, d: 1.5, event: 1, note: '화석 섬에서 가져왔어요. 하나는 벌써 깨어났어요!' },
    pandaplush: { name: '대나무 판다', event: 1, use: ['안아 주기', '대나무 한 입을 나눠 줬어요', 'love'], note: '대나무 섬에서 따라온 친구예요.' },
    fireflyjar: { name: '반딧불 유리병', event: 1, use: ['들여다보기', '반짝... 반짝... 여름밤이 들어 있어요', 'spark'], note: '반딧불 섬의 밤을 조금 담아 왔어요.' },
    crystalcave: { name: '수정 동굴 조각', w: 2, d: 1.5, event: 1, use: ['두드리기', '팅~ 맑은 소리가 울려요', 'wish'], note: '수정 섬에서 떼어 온 게 아니라 떨어져 있던 거예요.' },
    pearlchair: { name: '진주 조개 의자', w: 2, d: 1.5, event: 1, use: ['앉아 보기', '인어가 된 기분이에요!', 'royal'], note: '산호 섬의 파도가 밀어다 줬어요.' },
    giantsunflower: { name: '웃는 해바라기', tall: 2.4, event: 1, use: ['인사하기', '해바라기가 고개를 끄덕였어요', 'love'], note: '꽃 섬에서 제일 크게 웃던 꽃이에요.' }
  }),
  /* ---------- 고래 배 속의 난파선에서 나오는 기념품 (wreck.js의 SHIPS) ---------- */
  ...G('prop', {
    /* keep: 남에게 주거나 밖에 놓을 수 없는 것. 다람의 편지로 받아요 (mail.js) */
    storagebox: { name: '보관 상자', w: 1.1, d: .8, event: 1, keep: 1, note: '다람이 짜서 보내 준 튼튼한 상자예요. 집 안에 놓고 열면 물건을 넣어 둘 수 있어요.' },
    trophycase: { name: '트로피 진열장', w: 2.5, d: 1, tall: 2.5, event: 1, keep: 1, note: '대회에서 1등을 하면 트로피가 저절로 놓이고, 금별이 하나씩 붙어요. 가까이서 보면 1등 기록을 모두 볼 수 있어요.' },
    piratechest: { name: '해적 보물 상자', w: 1.5, d: 1.5, event: 1, use: ['금화 꺼내기', '바스락... 초콜릿 금화였어요! 냠', 'spark'], note: '꿀꺽이 배 속 해적선에서 나왔어요. 금화는 전부 초콜릿이에요.' },
    suitcasebed: { name: '여행 가방 침대', w: 2.5, d: 2, tall: 1.9, event: 1, use: ['눕기', '덜컹덜컹... 꿈속에서 세계 한 바퀴를 돌았어요', 'sleep'], note: '음악 유람선 손님이 두고 내린 가방이에요. 스티커가 늘어나는 것 같아요.' },
    bigduck: { name: '대왕 고무 오리', w: 2, d: 2.5, tall: 2.1, event: 1, use: ['꾹 누르기', '꽤애애액! 섬 끝까지 들렸어요', 'bubble'], note: '고래가 목욕물과 함께 삼킨 오리 선장님이에요.' },
    miniufo: { name: '불시착한 꼬마 우주선', w: 2.5, d: 2.5, tall: 1.9, event: 1, use: ['인사하기', '삐리삐리! 꼬마 외계인이 손을 흔들었어요', 'spark'], note: '운전면허를 어제 땄대요.' },
    kimbapsofa: { name: '대왕 김밥 의자', w: 2, d: 2, tall: 1.9, event: 1, use: ['앉아 보기', '폭신폭신, 참기름 냄새가 솔솔 나요', 'love'], note: '거인의 도시락에서 딱 두 알 남은 김밥이에요. 먹지는 마세요.' }
  }),
  /* ---------- 바다 나라에서 받는 보물 (seastory.js의 GIFTS) ---------- */
  ...G('prop', {
    corallamp: { name: '산호 가로등', tall: 2.8, event: 1, use: ['불 밝히기', '진주가 반짝! 바닷속처럼 은은해요', 'spark'], note: '용왕님의 첫 번째 선물이에요. 진주가 밤길을 밝혀 줘요.' },
    seaweedpot: { name: '춤추는 해초 화분', event: 1, use: ['같이 춤추기', '흔들흔들... 물 밖에서도 춤을 춰요', 'tune'], note: '물 대신 박수를 주면 잘 자라요.' },
    turtlecushion: { name: '별주부 방석', w: 1.5, d: 1.5, event: 1, use: ['업혀 보기', '"꽉 잡게나!" 하는 목소리가 들리는 것 같아요', 'bubble'], note: '등딱지인데 폭신해요. 별주부는 모르는 척해 줬어요.' },
    palacemini: { name: '용궁 모형', w: 2.5, d: 2, tall: 1.6, event: 1, use: ['들여다보기', '창문 안에서 누가 손을 흔들었어요', 'royal'], note: '기와 한 장까지 똑같아요. 안에서는 아직도 밥이 짜대요.' },
    dragonthrone: { name: '용왕님의 옥좌', w: 2.5, d: 2, tall: 2.4, event: 1, use: ['앉아 보기', '"여봐라! 오늘 간은 어떠하냐?"', 'royal'], note: '용왕님이 새 의자를 들이면서 물려주셨어요.' },
    kettlehouse: { name: '물컹이네 주전자 집', w: 2, d: 1.5, tall: 1.8, event: 1, use: ['똑똑 두드리기', '"가위, 바위..." 안에서 소리가 들려요', 'steam'], note: '바다 나라 구석에 사는 비밀 이웃이 준 선물이에요.' }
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

/* ---------- 만들기로만 얻는 가구 (모양은 furniture3.js). cost 가 없으면 상점에 안 나와요 ---------- */
Object.assign(FURNITURE,
  G('furn', {
    butterflychair: { name: '호랑나비 의자', make: { swallowtail: 1, whitebutterfly: 1, branch: 3 }, use: ['앉아 보기', '살랑살랑... 날아갈 것 같아요', 'spark'], note: '날개에 기대어 앉으면 몸이 가벼워져요.' },
    ladybugstool: { name: '무당벌레 의자', make: { ladybug: 2, branch: 2 }, note: '등에 앉아도 괜찮대요. 단단하거든요.' },
    whalebed: { name: '고래 침대', w: 2, d: 2.5, tall: 1.6, make: { mackerel: 2, seaglass: 3, branch: 5 }, use: ['눕기', '푸우~ 고래 등에 누워 바다를 떠다녔어요', 'sleep'], note: '꿈속에서 바다를 한 바퀴 돌아요.' },
    dinoshelf: { name: '아기 공룡 책장', w: 1.5, tall: 2.1, make: { fernfossil: 1, branch: 4, stone: 2 }, use: ['책 읽기', '공룡이 어깨너머로 같이 읽어요', 'paint'], note: '초식 공룡이라 책은 안 먹어요. 가끔 냄새만 맡아요.' },
    chestnutsofa: { name: '밤송이 소파', w: 2, make: { chestnut: 4, branch: 3 }, use: ['앉아 보기', '가시는 바깥에만! 안은 아주 포근해요', 'sleep'], note: '따끔할까 봐 걱정했다면 앉아 보세요.' },
    crystaltable: { name: '수정 탁자', w: 1.5, d: 1.5, make: { crystal: 1, seaglass: 2, stone: 3 }, note: '햇빛이 들면 온 방에 무지개가 떠요.' },
    berrytable: { name: '딸기 탁자', w: 1.5, d: 1.5, make: { strawberry: 4, branch: 2 }, note: '딸기 한 알을 싹둑 잘라 만들었어요. 핥지는 마세요.' }
  }),
  G('prop', {
    jellylamp: { name: '해파리 조명', make: { jellyfish: 1, seaglass: 2 }, use: ['불 켜기', '둥실둥실... 방이 바닷속이 됐어요', 'bubble'], note: '찌릿하지 않아요. 빛만 나요.' },
    conchphone: { name: '소라 축음기', make: { conch: 2, branch: 2 }, use: ['음악 틀기', '소라 안에서 바다 왈츠가 흘러나와요', 'waltz'], note: '바늘을 올리면 파도 소리로 시작해요.' },
    crabclock: { name: '꽃게 자명종', make: { crab: 1, shell: 2 }, use: ['울려 보기', '찰칵찰칵! 집게발로 박수를 쳐요', 'bell'], note: '아침마다 옆으로 걸어가며 울려요.' },
    cicadaradio: { name: '매미 라디오', make: { cicada: 1, branch: 2 }, use: ['라디오 켜기', '맴맴맴~ 여름 노래만 나와요', 'tune'], note: '주파수를 돌려도 매미 노래예요.' },
    pearlbox: { name: '진주 오르골', make: { pearl: 1, shell: 2 }, use: ['태엽 감기', '진주 위 발레리나가 빙그르르 돌아요', 'piano'], note: '조개를 열면 작은 무대가 나와요.' },
    stonefamily: { name: '돌멩이 가족', make: { stone: 3, daisy: 1 }, use: ['인사하기', '...아기 돌멩이가 웃은 것 같아요!', 'love'], note: '오래 보고 있으면 정이 들어요.' },
    featherpen: { name: '깃펜 책상', make: { feather: 2, branch: 1 }, use: ['글씨 쓰기', '사각사각... 오늘 일기를 다 썼어요', 'paint'], note: '새가 떨어뜨린 깃털로 쓰면 글씨가 날아갈 듯해요.' },
    carrotplush: { name: '당근 인형', make: { carrot: 3, cosmos: 1 }, use: ['안아 주기', '당근당근! 토밍이 부러워해요', 'love'], note: '안으면 흙냄새가 살짝 나요.' },
    sharkplush: { name: '귀상어 쿠션', w: 1.5, make: { hammerhead: 1, daisy: 2 }, use: ['안아 주기', '양쪽 눈으로 나를 봐 줬어요', 'love'], note: '무섭게 생겼지만 폭신폭신해요.' },
    meteorlamp: { name: '별똥별 조명', make: { meteorite: 1, stone: 2 }, use: ['소원 빌기', '반짝! 별똥별이 알아들은 것 같아요', 'wish'], note: '운석 속에 별이 하나 자고 있었어요.' },
    snailplanter: { name: '달팽이 화분', make: { snail: 1, tulip: 2, stone: 1 }, note: '물을 주면 아주 천천히 고마워해요.' },
    pufferbank: { name: '복어 저금통', make: { puffer: 1, stone: 1 }, use: ['동전 넣기', '땡그랑! 배가 조금 더 볼록해졌어요', 'gold'], note: '저금할수록 부풀어요.' }
  }),
  G('wall', {
    butterflymobile: { name: '나비 모빌', wall: 1, make: { whitebutterfly: 2, branch: 1 }, note: '바람이 없어도 살랑살랑 움직여요.' },
    starfishgarland: { name: '불가사리 장식줄', wall: 1, w: 2, make: { starfish: 2, seaglass: 2 }, note: '벽에 여름 바다를 걸었어요.' },
    agateclock: { name: '마노 벽시계', wall: 1, make: { agate: 1, branch: 2 }, note: '줄무늬 하나에 만 년씩 걸렸대요.' },
    dinoprint: { name: '공룡 발자국 액자', wall: 1, make: { footprint: 1, branch: 2 }, note: '누가 우리 집 벽을 밟고 지나갔을까요?' },
    flowercurtain: { name: '들꽃 발', wall: 1, w: 1.5, make: { tulip: 2, daisy: 2, cosmos: 2 }, note: '지나갈 때마다 꽃향기가 따라와요.' },
    ruglily: { name: '연잎 깔개', w: 2, d: 2, flat: 1, make: { frog: 1, tulip: 2, daisy: 2 }, note: '개구리가 두고 간 연잎이에요. 물은 안 고여요.' },
    rugberry: { name: '딸기 깔개', w: 2, d: 2, flat: 1, make: { strawberry: 5, daisy: 2 }, note: '밟아도 안 뭉개지는 왕딸기예요.' }
  }),
  G('yard', {
    mushhouse: { name: '버섯 요정집', w: 1.5, d: 1.5, tall: 1.8, make: { mushroom: 5, branch: 3, firefly: 1 }, use: ['똑똑 두드리기', '안에서 작은 목소리가 들렸어요!', 'spark'], note: '밤이 되면 안에서 누가 불을 켜요.' },
    tuskgate: { name: '매머드 상아 문', w: 3, d: 1, tall: 2.6, make: { mammothmolar: 1, sabertooth: 1, stone: 4 }, note: '지나갈 때는 발을 쿵쿵 굴러 주세요.' },
    stonetower: { name: '소원 돌탑', w: 1.5, d: 1.5, tall: 2, make: { stone: 8 }, use: ['소원 빌기', '돌 하나를 올리고 소원을 빌었어요', 'wish'], note: '여덟 개를 안 무너뜨리고 쌓다니 대단해요.' },
    pumpkincarriage: { name: '호박 마차', w: 3, d: 2, out: 1, tall: 2.3, make: { pumpkin: 6, branch: 5, swallowtail: 1 }, use: ['타 보기', '자정까지는 꼭 돌아와야 해요!', 'royal'], note: '밤 열두 시가 지나도 그대로예요. 종이거든요.' },
    frogfountain: { name: '개구리 분수', w: 1.5, d: 1.5, out: 1, make: { frog: 1, stone: 5, seaglass: 1 }, use: ['물장난하기', '개굴! 물총에 맞았어요', 'water'], note: '하루 종일 물을 뿜어도 안 지쳐요.' },
    coralarch: { name: '산호 아치', w: 2.5, d: 1, tall: 2.4, make: { coralpiece: 4, shell: 3, starfish: 1 }, note: '지나가면 귀에서 파도 소리가 나요.' },
    flowercart: { name: '꽃수레', w: 2, make: { tulip: 3, cosmos: 3, branch: 3 }, use: ['꽃향기 맡기', '흐음~ 온 섬의 꽃이 다 모였어요', 'love'], note: '꽃 사세요! 돈은 안 받아요.' },
    jadetoad: { name: '옥 두꺼비', make: { jade: 1, stone: 3 }, use: ['쓰다듬기', '복이 굴러올 것 같아요. 두껍!', 'gold'], note: '동전을 물고 있으면 복이 들어온대요.' },
    beetlestatue: { name: '장수풍뎅이 동상', w: 1.5, make: { rhinobeetle: 1, stone: 4 }, note: '숲의 천하장사를 기념해요.' },
    crystaldragon: { name: '수정 용', w: 2.5, d: 2, tall: 2.3, make: { crystal: 2, amethyst: 2, jade: 1, meteorite: 1 }, use: ['여의주 만지기', '우르릉! 여의주가 환하게 빛났어요', 'wish'], note: '만들기의 끝판왕! 귀한 돌을 다 모은 사람만 만들 수 있어요.' }
  })
);
/* 상점에서 파는 꾸미개와 간식. make 가 있으면 만들기로만 얻어요 */
export const STYLE = {
  butterflypin: { name: '나비 머리핀', kind: 'wear', slot: 'head', size: .7, dy: -.1, dx: .34, make: { whitebutterfly: 1, seaglass: 1 }, note: '머리에 앉아서 날아갈 생각을 안 해요.' },
  featherhat: { name: '깃털 모자', kind: 'wear', slot: 'head', size: 1.35, dy: .02, make: { feather: 3, branch: 1 }, note: '숲속 의적이 된 기분이에요.' },
  coralcrown: { name: '산호 왕관', kind: 'wear', slot: 'head', size: 1.3, dy: .1, make: { coralpiece: 2, pearl: 1 }, note: '용궁에서 대관식을 했어요.' },
  pumpkinhat: { name: '호박 모자', kind: 'wear', slot: 'head', size: 1.25, dy: .04, make: { pumpkin: 2, branch: 1 }, note: '속은 싹싹 긁어서 죽을 끓였어요.' },
  froghat: { name: '개구리 모자', kind: 'wear', slot: 'head', size: 1.3, dy: .1, make: { frog: 1, daisy: 1 }, note: '비 오는 날에 더 신나요. 개굴!' },
  beetlehelm: { name: '장수풍뎅이 투구', kind: 'wear', slot: 'head', size: 1.45, dy: .14, make: { rhinobeetle: 1, stone: 1 }, note: '천하장사의 뿔이 달렸어요.' },
  dinohat: { name: '아기 공룡 모자', kind: 'wear', slot: 'head', size: 1.35, dy: .04, make: { dinoegg: 1, fernfossil: 1 }, note: '크앙! 무섭죠? ...귀엽다고요?' },
  carrotsword: { name: '당근 검', kind: 'wear', slot: 'hand', size: 1.3, dx: .12, hy: .12, make: { carrot: 3, branch: 1 }, note: '배고프면 먹을 수 있는 전설의 검이에요.' },
  meteorstaff: { name: '별똥별 지팡이', kind: 'wear', slot: 'hand', size: 1.4, dx: .1, hy: .08, make: { meteorite: 1, branch: 2 }, note: '우주에서 온 돌을 박았어요. 살짝 따뜻해요.' },
  raykite: { name: '가오리연', kind: 'wear', slot: 'hand', size: 1.3, dx: .26, hy: .42, make: { ray: 1, branch: 2, feather: 1 }, note: '바다 대신 하늘을 헤엄쳐요.' },
  fireflylamp: { name: '반딧불 등', kind: 'wear', slot: 'hand', size: 1.05, dx: .16, make: { firefly: 1, seaglass: 1, branch: 1 }, note: '반딧불이가 산책을 같이 나와 줬어요.' },
  mushumbrella: { name: '버섯 우산', kind: 'wear', slot: 'hand', size: 1.3, dx: .2, hy: .34, make: { pinemushroom: 1, mushroom: 2, branch: 1 }, note: '비를 맞으면 조금씩 자란대요.' },
  strawhat: { name: '밀짚모자', kind: 'wear', slot: 'head', size: 1.45, dy: .02, cost: 130, note: '밭일할 때 꼭 써요.' },
  beret: { name: '빨간 베레모', kind: 'wear', slot: 'head', size: 1.15, dy: .0, cost: 160, note: '오늘부터 예술가예요.' },
  catears: { name: '고양이 귀', kind: 'wear', slot: 'head', size: 1.15, dy: .02, cost: 180, note: '치즈가 동생으로 받아 준대요.' },
  bigribbon: { name: '왕리본', kind: 'wear', slot: 'head', size: 1.1, dy: .02, cost: 140, note: '선물이 된 기분이에요.' },
  chefhat: { name: '요리사 모자', kind: 'wear', slot: 'head', size: 1.1, dy: .16, cost: 170, note: '쓰기만 해도 요리가 맛있어져요.' },
  wizardhat: { name: '마법사 모자', kind: 'wear', slot: 'head', size: 1.4, dy: .14, cost: 260, note: '수리수리 마수리!' },
  kingcrown: { name: '임금님 왕관', kind: 'wear', slot: 'head', size: 1.25, dy: .1, cost: 5000, lux: 1, note: '황금과 보석으로 만들었어요. 목에 힘이 들어가요.' },
  zodiaccrown: { name: '별자리 왕관', kind: 'wear', slot: 'head', size: 1.28, dy: .1, cost: 21000, lux: 1, limited: 1, note: '밤하늘을 오려서 만든 왕관이에요. 별자리 열두 개가 반짝여요.' },
  umbrella: { name: '노란 우산', kind: 'wear', slot: 'hand', size: 1.35, cost: 150, note: '맑은 날에도 들고 싶어요.' },
  /* 섬 친구와 친해지면(하트 세 개) 주는 꾸미개 (friends.js) */
  honeyhat: { name: '꿀단지 모자', kind: 'wear', slot: 'head', size: 1.2, dy: .06, event: 1, note: '곰실이 비운 꿀단지예요. 아직도 달콤한 냄새가 나요.' },
  bigstamp: { name: '왕도장', kind: 'wear', slot: 'hand', size: 1.15, event: 1, note: '다람이 아끼는 도장이에요. 콩! 참 잘했어요.' },
  explorerhat: { name: '관장님 탐험 모자', kind: 'wear', slot: 'head', size: 1.4, dy: -.02, event: 1, note: '느루가 젊었을 때(120년 전) 쓰던 모자예요.' },
  snorkel: { name: '바루의 물안경', kind: 'wear', slot: 'head', size: 1.2, dy: -.12, event: 1, note: '쓰면 바루처럼 0.1초 빨라지는 기분이에요.' },
  teacup: { name: '도치의 찻잔', kind: 'wear', slot: 'hand', size: 1.05, event: 1, note: '...식기 전에 마셔.' },
  bunnyears: { name: '토끼 귀', kind: 'wear', slot: 'head', size: 1.3, dy: .2, event: 1, note: '토밍이 한 쪽씩 정성껏 접었어요. 깡충!' },
  fishflag: { name: '만선 깃발', kind: 'wear', slot: 'hand', size: 1.35, event: 1, note: '뒤뚱이 월척을 낚은 날에만 흔드는 깃발이에요.' },
  cattoy: { name: '깃털 낚싯대', kind: 'wear', slot: 'hand', size: 1.3, event: 1, note: '흔들면 치즈가 어디서든 달려온다냥.' },
  woolcap: { name: '몽글몽글 털모자', kind: 'wear', slot: 'head', size: 1.3, dy: .06, event: 1, note: '몽글이 직접 깎은 털로 떴어요. 메에~' },
  starcap: { name: '별지기 고깔모자', kind: 'wear', slot: 'head', size: 1.35, dy: .2, event: 1, note: '부엉이 밤마다 쓰던 모자예요. 별이 조금 묻어 있어요.' },
  tangerinehat: { name: '머리 위 귤', kind: 'wear', slot: 'head', size: 1, dy: .1, event: 1, note: '천천히 걸으면 안 떨어져요오. 둥실이 비결을 알려 줬어요.' },
  toyhammer: { name: '뚝딱 망치', kind: 'wear', slot: 'hand', size: 1.2, event: 1, note: '뚝딱이 아기 때 쓰던 망치예요. 두드리면 뿅 소리가 나요.' },
  icecream: { name: '아이스크림', kind: 'wear', slot: 'hand', size: .95, cost: 90, note: '종이라서 안 녹아요.' },
  magicwand: { name: '별 요술봉', kind: 'wear', slot: 'hand', size: 1.05, cost: 200, note: '휘두르면 별가루가 날려요. 마음속에서요.' },
  dragonhorn: { name: '용뿔 머리띠', kind: 'wear', slot: 'head', size: 1.35, dy: .14, event: 1, note: '용왕님께 요리를 열두 번 드리고 받았어요. 간이 딱 맞는 사람의 표시예요.' },
  whalespout: { name: '고래 물줄기 모자', kind: 'wear', slot: 'head', size: 1.45, dy: .16, event: 1, note: '고래 재채기로 900미터 넘게 날아 본 사람의 표시예요. 쓰면 코가 간질간질해요.' }
};
export const SNACK = {
  hotteok: { name: '호떡', kind: 'food', price: 25, cost: 50, note: '꿀이 흘러요. 조심조심!' },
  cottoncandy: { name: '솜사탕', kind: 'food', price: 30, cost: 60, note: '구름을 한 입 먹는 맛이에요.' },
  tteokbokki: { name: '떡볶이', kind: 'food', price: 45, cost: 80, note: '매워요! 그런데 자꾸 손이 가요.' },
  conchbread: { name: '소라빵', kind: 'food', price: 40, note: '바다 나라 빵빵이네 빵집에서만 팔아요. 소라는 안 들어갔어요.' }
};
