/**
 * 각 일차 맨 앞에 붙는 0부 — 개념·용어 설명.
 *
 * 이 과정은 "기초 과정"입니다. 하드웨어·소프트웨어 배경이 전혀 없는 수강생을 전제로,
 * 그날 나올 단어들을 중학생도 이해할 수 있는 수준에서 먼저 설명합니다.
 * 원본: 각 수업 노트의 "## 0부 — 오늘 나올 말들" 절.
 */
import {
  C, F, L,
  divider, content, callout,
  bullets, table, code, note, box, arrow, connect, flow, layerStack, speak,
} from './theme.mjs';

/** "오늘 나올 나머지 말들" 표 슬라이드 */
function terms(pres, f, rows, title = '오늘 나올 나머지 낯선 말들') {
  const s = content(pres, {
    ...f, kicker: '용어',
    title,
    lead: '지금 다 외울 필요는 없습니다. 나올 때마다 다시 짚습니다.',
    visual: `용어 ${rows.length}개 정리 표`,
  });
  table(s, {
    y: 2.2,
    head: ['말', '한 줄 설명'],
    colW: [3.4, 8.37],
    rowH: Math.min(0.46, 4.5 / (rows.length + 1)),
    rows,
  });
  return s;
}

/** 0부 시작 구분 슬라이드 */
function open(pres, items) {
  return divider(pres, {
    no: 0,
    title: '시작하기 전에',
    desc: '오늘 계속 나올 단어들을 먼저 짚고 갑니다. 하나도 모르셔도 괜찮습니다.',
    items,
  });
}

/** 0부 마무리 — 질문 독려 */
function close(pres, f, text) {
  return callout(pres, {
    ...f,
    kicker: '준비 운동 끝',
    text,
    sub: '모르는 단어가 나오면 그때그때 멈추고 물어봐 주세요. 그게 이 시간에 가장 중요합니다.',
  });
}

/* ══════════════════════════════════════════════════
 * 1일차 — 컴퓨터·서버·데이터센터의 기본 말
 * ══════════════════════════════════════════════════ */
function day1(pres, f) {
  open(pres, ['컴퓨터는 무엇으로 이루어져 있나', '크기 단위와 시간 단위', '프로그램·프로세스·운영체제', '서버와 데이터센터']);

  {
    const s = content(pres, {
      ...f, kicker: '기본',
      title: '컴퓨터는 결국 네 가지 일만 합니다',
      visual: '4가지 역할 카드 (계산·기억·저장·통신) + 담당 부품',
    });
    const parts = [
      ['계산한다', 'CPU', '머리'],
      ['잠깐 기억한다', '메모리 (RAM)', '책상 위'],
      ['오래 저장한다', 'SSD / HDD', '책장'],
      ['주고받는다', '네트워크 카드', '전화기'],
    ];
    parts.forEach((p, i) => {
      const w = (L.cw - 3 * 0.3) / 4;
      const x = L.ml + i * (w + 0.3);
      s.addShape('roundRect', {
        x, y: 2.3, w, h: 1.9, rectRadius: 0.07,
        fill: { color: C.blueSoft }, line: { color: C.blueLine, width: 1 },
      });
      s.addText(p[0], {
        isTextBox: true, x: x + 0.15, y: 2.55, w: w - 0.3, h: 0.4,
        fontFace: F.head, fontSize: 17, color: C.navy, align: 'center', margin: 0,
      });
      s.addText(p[1], {
        isTextBox: true, x: x + 0.15, y: 3.05, w: w - 0.3, h: 0.36,
        fontFace: F.body, fontSize: 14, color: C.blueMid, align: 'center', margin: 0,
      });
      s.addText(`“${p[2]}”`, {
        isTextBox: true, x: x + 0.15, y: 3.55, w: w - 0.3, h: 0.4,
        fontFace: F.head, fontSize: 16, color: C.gray, align: 'center', margin: 0,
      });
    });
    box(s, {
      x: L.ml, y: 4.55, w: L.cw, h: 1.5, fill: C.bg, border: C.line,
      text: '책상 위(메모리)는 좁지만 손이 바로 닿고, 책장(저장장치)은 넓지만 일어나서 가야 합니다',
      sub: '컴퓨터가 느려지는 이유의 상당수가 “책상이 좁아 자꾸 책장을 오간다”입니다', size: 17,
    });
    speak(s, '오늘 하루 책상 비유가 계속 나옵니다. 여기서 확실히 잡아두면 뒤가 편합니다.');
  }

  {
    const s = content(pres, {
      ...f, kicker: '부품',
      title: 'CPU · 메모리 · 저장장치',
      visual: '3개 부품 설명 카드 (특징 + 전원 꺼지면 어떻게 되는지)',
    });
    const parts = [
      ['CPU', '계산 담당', '더하기·비교 같은 단순한 일을\n엄청나게 빠르게 반복합니다.\n“코어”는 일꾼의 수입니다.'],
      ['메모리 (RAM)', '지금 쓰는 것', '실행 중인 프로그램이 올라간 곳.\n빠르지만 전원이 꺼지면\n전부 사라집니다.'],
      ['저장장치', '오래 두는 것', '전원이 꺼져도 남습니다.\n느리지만 크고 쌉니다.'],
    ];
    parts.forEach((p, i) => {
      const w = (L.cw - 2 * 0.4) / 3;
      const x = L.ml + i * (w + 0.4);
      s.addShape('roundRect', {
        x, y: 2.3, w, h: 2.9, rectRadius: 0.07,
        fill: { color: C.white }, line: { color: C.line, width: 1 },
      });
      s.addText(p[0], {
        isTextBox: true, x: x + 0.3, y: 2.6, w: w - 0.6, h: 0.44,
        fontFace: F.head, fontSize: 20, color: C.blueMid, margin: 0,
      });
      s.addText(p[1], {
        isTextBox: true, x: x + 0.3, y: 3.1, w: w - 0.6, h: 0.34,
        fontFace: F.body, fontSize: 14, color: C.navy, margin: 0,
      });
      s.addText(p[2], {
        isTextBox: true, x: x + 0.3, y: 3.6, w: w - 0.6, h: 1.4,
        fontFace: F.body, fontSize: 13.5, color: C.gray, lineSpacingMultiple: 1.35, margin: 0,
      });
    });
    note(s, {
      y: 5.5,
      text: '작업하던 문서를 저장 안 하고 컴퓨터가 꺼지면 날아가는 이유 — 메모리에만 있었기 때문입니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '단위',
      title: '비트와 바이트 — 크기 단위',
      lead: '컴퓨터는 0과 1만 다룹니다. 이 0 또는 1 하나가 1비트입니다.',
      visual: '비트 → 바이트 도식 + 크기 단위 표',
    });
    for (let i = 0; i < 8; i += 1) {
      const x = L.ml + i * 0.62;
      s.addShape('rect', {
        x, y: 2.4, w: 0.54, h: 0.54,
        fill: { color: i % 3 === 0 ? C.blue : C.blueSoft }, line: { color: C.white, width: 1 },
      });
      s.addText(i % 3 === 0 ? '1' : '0', {
        isTextBox: true, x, y: 2.4, w: 0.54, h: 0.54,
        fontFace: F.mono, fontSize: 15, color: i % 3 === 0 ? C.white : C.navy,
        align: 'center', valign: 'middle', margin: 0,
      });
    }
    s.addText('← 비트 8개 = 1바이트 (글자 하나 정도)', {
      isTextBox: true, x: L.ml + 5.2, y: 2.4, w: 6.0, h: 0.54,
      fontFace: F.head, fontSize: 15, color: C.blueMid, valign: 'middle', margin: 0,
    });
    table(s, {
      y: 3.35,
      head: ['단위', '크기', '대략 이 정도'],
      colW: [3.0, 3.4, 5.37],
      rowH: 0.46,
      rows: [
        ['1 KB (킬로바이트)', '1,000 바이트', '짧은 문서 한 장'],
        ['1 MB (메가바이트)', '1,000 KB', '사진 한 장'],
        ['1 GB (기가바이트)', '1,000 MB', '영화 한 편 (저화질)'],
        ['1 TB (테라바이트)', '1,000 GB', '영화 수백 편'],
      ],
    });
    note(s, {
      y: 5.85,
      text: '“메모리 32GB, 디스크 1TB” = 책상이 32GB, 책장이 1TB라는 뜻입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '단위',
      title: '초보다 훨씬 짧은 시간',
      visual: '시간 단위 표 + 1나노초를 1초로 확대한 비교',
    });
    table(s, {
      y: 2.2,
      head: ['단위', '1초의 몇 분의 1'],
      colW: [4.5, 7.27],
      rowH: 0.5,
      rows: [
        ['1 밀리초 (ms)', '1,000분의 1'],
        ['1 마이크로초 (μs)', '100만분의 1'],
        ['1 나노초 (ns)', '10억분의 1'],
      ],
    });
    box(s, {
      x: L.ml, y: 4.1, w: L.cw, h: 0.8, fill: C.navy, border: null,
      text: '1나노초를 1초로 확대해 보면', color: C.white, size: 19,
    });
    const scaled = [
      ['메모리 접근', '100 ns', '1분 40초', C.blueSoft, C.navy],
      ['SSD 접근', '100 μs', '하루 조금 넘게', 'A6D4F2', C.navy],
      ['HDD 접근', '10 ms', '넉 달', C.amberSoft, C.amber],
    ];
    scaled.forEach((sc, i) => {
      const w = (L.cw - 2 * 0.35) / 3;
      box(s, {
        x: L.ml + i * (w + 0.35), y: 5.05, w, h: 1.15,
        fill: sc[3], border: null, text: `${sc[0]}  ${sc[1]}`, sub: `→ ${sc[2]}`,
        color: sc[4], size: 15,
      });
    });
    note(s, {
      y: 6.35,
      text: '“자릿수 차이가 중요하다”고 오늘 계속 말하는 이유입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '단위',
      title: 'Hz(헤르츠) — “1초에 몇 번”, 그게 전부입니다',
      visual: 'Hz 단위 사다리 + 클럭 설명',
    });
    const hz = [
      ['1 Hz', '1초에 1번'],
      ['1 KHz', '1초에 1,000번'],
      ['1 MHz', '1초에 100만 번'],
      ['1 GHz', '1초에 10억 번'],
    ];
    hz.forEach((h, i) => {
      const w = (L.cw - 3 * 0.3) / 4;
      box(s, {
        x: L.ml + i * (w + 0.3), y: 2.5, w, h: 1.3,
        fill: i === 3 ? C.blue : C.blueSoft, border: i === 3 ? null : C.blueLine,
        text: h[0], sub: h[1], color: i === 3 ? C.white : C.navy, size: 20,
      });
    });
    box(s, {
      x: L.ml, y: 4.2, w: L.cw, h: 1.0, fill: C.navy, border: null,
      text: '“3GHz CPU” = 1초에 30억 번 박자를 맞춘다', color: C.white, size: 21,
    });
    note(s, {
      y: 5.45,
      text: '이 박자를 클럭(clock)이라고 부릅니다. 심장 박동 같은 것이라고 생각하면 됩니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '소프트웨어',
      title: '프로그램 · 프로세스 · 운영체제',
      visual: '더블클릭 시 프로그램 → 프로세스 전환 흐름도',
    });
    flow(s, {
      x: L.ml, y: 2.35, w: L.cw, h: 1.15,
      items: [
        { text: '프로그램', sub: '디스크에 파일로 있음' },
        { text: '더블클릭', sub: '실행' },
        { text: '프로세스', sub: '메모리에 올라가 도는 중' },
      ],
      size: 16,
    });
    table(s, {
      y: 3.85,
      head: ['말', '뜻'],
      colW: [3.4, 8.37],
      rowH: 0.5,
      rows: [
        ['프로그램', '저장장치에 파일로 들어 있는 상태. 아직 실행 안 됨'],
        ['프로세스', '그 프로그램이 실행되어 메모리에 올라간 상태'],
        ['운영체제 (OS)', '프로그램들이 하드웨어를 나눠 쓰도록 중재하는 특별한 프로그램'],
      ],
    });
    note(s, {
      y: 5.8,
      text: '윈도우, macOS, 리눅스가 모두 운영체제입니다. 2일차부터 리눅스를 씁니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '서버',
      title: '서버는 특별한 컴퓨터가 아닙니다',
      lead: '다른 컴퓨터에게 무언가를 제공하는 “역할”을 맡은 컴퓨터입니다.',
      visual: '클라이언트-서버 요청·응답 도식 + 개인 PC와의 비교 표',
    });
    box(s, { x: 1.5, y: 2.4, w: 3.2, h: 0.95, fill: C.blueSoft, border: C.blueLine, text: '내 노트북', sub: '클라이언트', size: 16 });
    box(s, { x: 8.6, y: 2.4, w: 3.2, h: 0.95, fill: C.navy, border: null, text: '서버', sub: '영상을 보내주는 쪽', color: C.white, size: 16 });
    connect(s, 4.7, 2.7, 8.6, 2.7, { color: C.blue, width: 2, arrow: true });
    s.addText('“이거 주세요”', {
      isTextBox: true, x: 4.7, y: 2.35, w: 3.9, h: 0.32,
      fontFace: F.body, fontSize: 12.5, color: C.blueMid, align: 'center', margin: 0,
    });
    connect(s, 8.6, 3.05, 4.7, 3.05, { color: C.green, width: 2, arrow: true });
    s.addText('“여기 있습니다”', {
      isTextBox: true, x: 4.7, y: 3.1, w: 3.9, h: 0.32,
      fontFace: F.body, fontSize: 12.5, color: C.green, align: 'center', margin: 0,
    });
    table(s, {
      y: 3.85,
      head: ['항목', '개인 PC', '서버'],
      colW: [2.8, 4.485, 4.485],
      rowH: 0.44,
      rows: [
        ['켜는 시간', '필요할 때만', '24시간 365일'],
        ['사용자', '보통 한 명', '수십 ~ 수만 명 동시에'],
        ['화면·키보드', '있음', '없음 — 원격으로 접속'],
        ['부품 고장 대비', '거의 없음', '전원·디스크를 두 벌씩'],
      ],
    });
    note(s, {
      y: 6.05,
      text: '서버에 모니터가 없다는 점이 중요합니다. 2일차부터 검은 화면에 명령어를 치는 이유입니다.',
      tone: 'amber', label: '중요',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '데이터센터',
      title: '랙과 데이터센터',
      visual: '랙에 서버가 꽂힌 도식 + 데이터센터 4대 요소',
    });
    s.addShape('rect', {
      x: 1.4, y: 2.35, w: 2.6, h: 3.4,
      fill: { color: C.bg }, line: { color: C.navy, width: 2 },
    });
    for (let i = 0; i < 7; i += 1) {
      s.addShape('rect', {
        x: 1.6, y: 2.55 + i * 0.45, w: 2.2, h: 0.34,
        fill: { color: i % 2 ? C.blueSoft : C.blue }, line: { color: C.white, width: 1 },
      });
    }
    s.addText('랙 (rack)\n서버를 꽂는 철제 선반', {
      isTextBox: true, x: 1.1, y: 5.85, w: 3.2, h: 0.7,
      fontFace: F.body, fontSize: 13, color: C.gray, align: 'center', lineSpacingMultiple: 1.3, margin: 0,
    });
    const elems = [
      ['전기', '정전이 나도 안 꺼지게 — 배터리 + 발전기'],
      ['냉각', '서버가 내는 열을 계속 빼내야 함'],
      ['네트워크', '바깥 인터넷과 굵은 회선으로 연결'],
      ['보안', '아무나 못 들어가게'],
    ];
    let y = 2.45;
    elems.forEach((e, i) => {
      s.addShape('roundRect', {
        x: 4.7, y, w: 7.85, h: 0.72, rectRadius: 0.06,
        fill: { color: C.blueSoft }, line: { type: 'none' },
      });
      s.addText(e[0], {
        isTextBox: true, x: 4.95, y, w: 1.6, h: 0.72,
        fontFace: F.head, fontSize: 16, color: C.blueMid, valign: 'middle', margin: 0,
      });
      s.addText(e[1], {
        isTextBox: true, x: 6.6, y, w: 5.8, h: 0.72,
        fontFace: F.body, fontSize: 13.5, color: C.ink, valign: 'middle', margin: 0,
      });
      y += 0.84;
    });
    note(s, { y: 5.9, text: '여러분이 앞으로 일할 곳이 바로 여기입니다.', tone: 'green', label: '요점' });
  }

  terms(pres, f, [
    ['캐시 (cache)', '자주 쓰는 것을 가까운 곳에 복사해 둔 것'],
    ['버스 (bus)', '부품끼리 데이터가 오가는 통로'],
    ['PCIe', '요즘 컴퓨터에서 가장 많이 쓰는 그 통로의 이름'],
    ['커널 (kernel)', '운영체제의 핵심 부분. 하드웨어를 직접 다루는 층'],
    ['스케줄링', '여러 프로그램에게 CPU 사용 순서를 정해 주는 일'],
    ['가상 메모리', '실제 메모리보다 많은 것처럼 보이게 하는 기술'],
    ['이중화', '고장 날 것을 대비해 같은 것을 두 벌 두는 것'],
  ]);

  close(pres, f, '이제 본격적으로 들어갑니다.');
}

/* ══════════════════════════════════════════════════
 * 2일차 — 리눅스·터미널·가상머신의 기본 말
 * ══════════════════════════════════════════════════ */
function day2(pres, f) {
  open(pres, ['운영체제가 여러 종류인 이유', 'GUI와 CLI — 왜 검은 화면인가', '파일·폴더·경로', '가상머신과 SSH']);

  {
    const s = content(pres, {
      ...f, kicker: '운영체제',
      title: '전 세계 서버의 대부분이 리눅스입니다',
      visual: '운영체제 3종 비교 + 리눅스를 쓰는 이유 3가지',
    });
    table(s, {
      y: 2.2,
      head: ['운영체제', '주로 쓰는 곳', '만든 곳'],
      colW: [2.8, 5.0, 3.97],
      rowH: 0.5,
      rows: [
        ['윈도우', '개인 PC, 사무실', '마이크로소프트'],
        ['macOS', '애플 컴퓨터', '애플'],
        ['리눅스', '서버 대부분, 안드로이드폰 내부', '여러 사람이 함께 (오픈소스)'],
      ],
    });
    const why = [
      ['무료', '서버 수천 대에 깔아도 돈이 안 듭니다'],
      ['가볍다', '화면을 그리는 부분이 없어 자원을 덜 씁니다'],
      ['자동화가 쉽다', '명령어로 다 되니 스크립트로 묶을 수 있습니다'],
    ];
    why.forEach((w, i) => {
      const bw = (L.cw - 2 * 0.35) / 3;
      box(s, {
        x: L.ml + i * (bw + 0.35), y: 4.4, w: bw, h: 1.4,
        fill: C.blueSoft, border: C.blueLine, text: w[0], sub: w[1], size: 18,
      });
    });
    note(s, {
      y: 6.0,
      text: '리눅스는 한 회사 제품이 아니라 여러 단체가 각자 포장해 내놓습니다. 그 포장 하나하나를 “배포판”이라고 합니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '배포판',
      title: '배포판 — 알맹이는 같고 포장이 다르다',
      visual: '라면 비유 도식 + 주요 배포판 표',
    });
    box(s, {
      x: L.ml, y: 2.3, w: L.cw, h: 1.0, fill: C.navy, border: null,
      text: '라면으로 치면 — 커널이 면, 배포판이 신라면·진라면 같은 것', color: C.white, size: 19,
    });
    table(s, {
      y: 3.6,
      head: ['배포판', '성격'],
      colW: [3.6, 8.17],
      rowH: 0.56,
      rows: [
        ['우분투 (Ubuntu)', '가장 대중적. 자료가 많아 입문에 좋음 — 우리가 쓸 것'],
        ['데비안 (Debian)', '안정성 중시. 우분투의 뿌리'],
        ['RHEL / 로키 리눅스', '기업용. 국내 금융·공공에서 많이 씀'],
      ],
    });
    note(s, {
      y: 5.9,
      text: '면은 비슷한데 스프와 포장이 다릅니다. 명령어도 대부분 같고 일부만 다릅니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '인터페이스',
      title: 'GUI와 CLI — 왜 서버는 검은 화면인가',
      visual: 'GUI vs CLI 2단 카드 + 이유 4가지 표',
    });
    box(s, {
      x: L.ml, y: 2.2, w: 5.6, h: 1.3, fill: C.bg, border: C.line,
      text: 'GUI', sub: '아이콘을 마우스로 클릭 — 윈도우 바탕화면', size: 20,
    });
    box(s, {
      x: L.ml + 6.17, y: 2.2, w: 5.6, h: 1.3, fill: C.navy, border: null,
      text: 'CLI', sub: '글자로 명령을 쳐서 시킴 — 오늘부터 쓸 검은 화면', color: C.white, size: 20,
    });
    table(s, {
      y: 3.75,
      head: ['서버가 CLI를 쓰는 이유', '설명'],
      colW: [3.4, 8.37],
      rowH: 0.44,
      rows: [
        ['가볍다', '화면을 그리는 데 CPU와 메모리를 안 씁니다'],
        ['원격에 강하다', '글자만 오가니 느린 회선에서도 잘 됩니다'],
        ['반복이 쉽다', '명령어를 파일에 적어두면 100대에 똑같이 실행'],
        ['기록이 남는다', '무엇을 했는지 그대로 남습니다'],
      ],
    });
    note(s, {
      y: 5.95,
      text: '마우스로 서버 100대를 설정하려면 100번 클릭해야 합니다. 명령어면 한 줄을 100번 실행하면 끝입니다.',
      tone: 'green', label: '진짜 이유',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '용어',
      title: '터미널 · 셸 · 프롬프트 · 명령어',
      visual: '4개 용어 비유 표 + 프롬프트 분해 도식',
    });
    table(s, {
      y: 2.2,
      head: ['말', '뜻', '비유'],
      colW: [2.6, 6.0, 3.17],
      rowH: 0.44,
      rows: [
        ['터미널', '글자를 입력하고 결과를 보여주는 창', '전화기'],
        ['셸 (shell)', '그 글자를 해석해 실행해 주는 프로그램', '통역사'],
        ['프롬프트', '입력을 기다리는 표시 ($, #)', '“말씀하세요”'],
        ['명령어', '내가 치는 말', '주문'],
      ],
    });
    code(s, {
      y: 4.3,
      lines: [
        'sunghoon@dc-lab:~$',
        '   │        │     │ │',
        '   │        │     │ └── $ = 일반 사용자  (# 이면 관리자)',
        '   │        │     └──── 지금 있는 폴더 (~ 는 내 홈 폴더)',
        '   │        └────────── 컴퓨터 이름',
        '   └─────────────────── 로그인한 사람',
      ],
      fontSize: 12.5,
    });
    speak(s, '리눅스에서 가장 많이 쓰는 셸이 bash 입니다. “배시 스크립트”는 셸에게 시킬 명령어들을 파일에 미리 적어둔 것입니다.');
  }

  {
    const s = content(pres, {
      ...f, kicker: '파일 시스템',
      title: '파일 · 폴더 · 경로',
      lead: '리눅스에서는 폴더를 “디렉터리”라고 더 자주 부릅니다. 같은 말입니다.',
      visual: '경로 분해 도식 + 윈도우와의 차이 표',
    });
    code(s, {
      y: 2.4,
      lines: [
        '/home/sunghoon/문서/보고서.txt',
        '│    │        │    └── 파일 이름',
        '│    │        └─────── 폴더',
        '│    └──────────────── 폴더',
        '└───────────────────── 맨 처음의 / = 루트 (모든 것의 시작점)',
      ],
      fontSize: 13,
    });
    table(s, {
      y: 4.6,
      head: ['구분', '윈도우', '리눅스'],
      colW: [2.8, 4.485, 4.485],
      rowH: 0.5,
      rows: [
        ['구분 기호', '\\ (역슬래시)', '/ (슬래시)'],
        ['최상위', 'C:, D: 처럼 드라이브별', '/ 하나뿐 — 모든 게 그 아래'],
      ],
    });
    note(s, {
      y: 6.15,
      text: '리눅스에는 C드라이브가 없습니다. USB를 꽂아도 /media/usb 같은 폴더로 나타납니다.',
      tone: 'amber', label: '낯선 점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '실습 환경',
      title: '가상머신 — 내 PC 안에 컴퓨터를 하나 더',
      visual: '내 노트북 → VirtualBox → 가상머신 3층 스택',
    });
    layerStack(s, {
      x: 3.0, y: 2.4, w: 7.3,
      layers: [
        { label: '가상머신 = 우분투 리눅스 서버   ← 여기에 접속해 실습', fill: C.blue, color: C.white, h: 0.75, size: 15 },
        { label: 'VirtualBox (가상머신을 만들어 주는 무료 프로그램)', fill: C.blueSoft, border: C.blueLine, h: 0.7, size: 14 },
        { label: '내 노트북 (윈도우)', fill: C.bg, border: C.line, h: 0.7, size: 14 },
      ],
      gap: 0.1,
    });
    bullets(s, [
      { text: '망가뜨려도 됩니다 — 지우고 다시 만들면 그만입니다', bold: true },
      '내 윈도우에는 아무 영향이 없습니다',
      '실제 서버와 거의 똑같이 동작합니다',
    ], { y: 5.0, size: 16 });
    note(s, {
      y: 6.35,
      text: 'ISO 파일은 “설치 CD 한 장을 통째로 만든 파일”입니다. 가상머신에 CD를 넣듯 연결해 설치합니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '원격 접속',
      title: 'SSH — 안전하게 원격으로 셸을 쓰는 법',
      lead: '서버에는 모니터도 키보드도 없습니다. 네트워크로 명령을 보냅니다.',
      visual: '내 PC → 암호화된 통로 → 서버 도식',
    });
    box(s, { x: 1.3, y: 2.8, w: 3.2, h: 1.2, fill: C.bg, border: C.line, text: '내 PC', sub: '명령을 친다', size: 17 });
    box(s, { x: 8.8, y: 2.8, w: 3.2, h: 1.2, fill: C.navy, border: null, text: '서버', sub: '모니터 없음', color: C.white, size: 17 });
    s.addShape('roundRect', {
      x: 5.0, y: 3.05, w: 3.3, h: 0.7, rectRadius: 0.06,
      fill: { color: C.greenSoft }, line: { type: 'none' },
    });
    s.addText('암호화된 통로', {
      isTextBox: true, x: 5.0, y: 3.05, w: 3.3, h: 0.7,
      fontFace: F.head, fontSize: 14, color: C.green, align: 'center', valign: 'middle', margin: 0,
    });
    connect(s, 4.5, 3.4, 5.0, 3.4, { color: C.green, width: 2, arrow: true });
    connect(s, 8.3, 3.4, 8.8, 3.4, { color: C.green, width: 2, arrow: true });
    bullets(s, [
      { text: 'Secure = 안전한. 오가는 내용이 암호화되어 훔쳐봐도 알 수 없다', bold: true },
      { text: 'Shell = 아까 그 셸. 즉 “안전하게 셸을 원격으로 쓰는 방법”', bold: true },
    ], { y: 4.5, size: 16 });
    note(s, {
      y: 5.85,
      text: '옛날에는 텔넷(telnet)을 썼는데 암호화가 없어 비밀번호가 그대로 흘러갔습니다. 지금은 SSH만 씁니다.',
      tone: 'amber',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '설치',
      title: '패키지와 sudo',
      visual: '앱스토어 비유 흐름도 + sudo 설명 박스',
    });
    flow(s, {
      x: L.ml, y: 2.35, w: L.cw, h: 1.0,
      items: [
        { text: '저장소', sub: '패키지가 모인 인터넷 창고' },
        { text: 'apt', sub: '패키지 관리자' },
        { text: '내 서버', sub: '설치 완료' },
      ],
      size: 15,
    });
    code(s, { y: 3.65, lines: ['sudo apt install htop    # 명령어 한 줄로 설치가 끝납니다'] });
    box(s, {
      x: L.ml, y: 4.65, w: L.cw, h: 0.95, fill: C.navy, border: null,
      text: 'sudo = “이 명령만 관리자 권한으로 실행해줘”', color: C.white, size: 20,
    });
    note(s, {
      y: 5.85,
      text: '무엇이든 할 수 있는 root 계정으로 계속 일하면 오타 하나로 시스템을 날립니다. 평소엔 일반 사용자로 있다가 필요할 때만 sudo를 붙입니다.',
      tone: 'red', label: '왜',
    });
  }

  terms(pres, f, [
    ['루트 (/)', '리눅스 파일 시스템의 맨 꼭대기. 모든 폴더의 출발점'],
    ['홈 디렉터리 (~)', '내 개인 폴더. 윈도우의 “내 문서” 같은 것'],
    ['파티션', '디스크 하나를 여러 칸으로 나눈 것'],
    ['마운트', '디스크나 USB를 특정 폴더에 연결해 쓰게 만드는 것'],
    ['파이프 ( | )', '앞 명령의 결과를 뒤 명령에게 넘기는 것'],
    ['vi', '서버에 기본으로 있는 텍스트 편집기'],
  ]);

  close(pres, f, '명령어를 외우려 하지 마세요.\n오늘은 “어디에 뭐가 있는지” 지도를 그리는 게 목표입니다.');
}

/* ══════════════════════════════════════════════════
 * 3일차 — 계정·서비스·네트워크의 기본 말
 * ══════════════════════════════════════════════════ */
function day3(pres, f) {
  open(pres, ['왜 리눅스는 “누구냐”를 묻는가', '프로그램·프로세스·서비스', '네트워크와 프로토콜', '패킷과 주소']);

  {
    const s = content(pres, {
      ...f, kicker: '권한',
      title: '요즘 서버에서 “사용자”는 사람만이 아닙니다',
      lead: '리눅스는 비싼 컴퓨터 한 대를 여러 사람이 나눠 쓰던 시대에 만들어졌습니다.',
      visual: '계정 4종 표 + 사고를 가두는 원리',
    });
    table(s, {
      y: 2.4,
      head: ['계정', '정체'],
      colW: [3.4, 8.37],
      rowH: 0.5,
      rows: [
        ['sunghoon', '사람 (관리자)'],
        ['www-data', '웹 서버 프로그램이 쓰는 계정'],
        ['postgres', '데이터베이스 프로그램이 쓰는 계정'],
        ['root', '최고 관리자. 무엇이든 할 수 있음'],
      ],
    });
    note(s, {
      y: 5.0,
      text: '프로그램마다 계정을 따로 주는 이유는 사고를 가두기 위해서입니다. 웹 서버가 해킹당해도 그 계정은 자기 파일 말고는 손댈 수 없습니다.',
      tone: 'green', label: '요점',
    });
    box(s, {
      x: L.ml, y: 6.05, w: L.cw, h: 0.85, fill: C.navy, border: null,
      text: '“이 파일은 누구 것인가? 이 사람은 여기에 손댈 수 있는가?”', color: C.white, size: 19,
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '프로세스',
      title: '프로그램 · 프로세스 · 서비스(데몬)',
      visual: '세 상태 비교 표 + 식당 비유',
    });
    table(s, {
      y: 2.3,
      head: ['말', '상태', '예'],
      colW: [3.0, 4.385, 4.385],
      rowH: 0.6,
      rows: [
        ['프로그램', '디스크에 파일로 있음', '아직 실행 안 한 nginx'],
        ['프로세스', '실행되어 메모리에 올라감', '지금 도는 nginx'],
        ['서비스 (데몬)', '계속 켜져 있는 프로세스', '24시간 대기하는 nginx'],
      ],
    });
    box(s, {
      x: L.ml, y: 4.55, w: L.cw, h: 1.2, fill: C.blueSoft, border: C.blueLine,
      text: '식당으로 치면 — 손님이 없어도 주방에 불 켜놓고 대기하는 것이 데몬',
      sub: '웹 서버는 접속이 없어도 계속 켜져서 기다립니다. 안 그러면 손님이 왔을 때 못 받습니다.', size: 17,
    });
    note(s, {
      y: 6.0,
      text: '데몬(daemon)은 악마가 아니라 그리스 신화의 “보이지 않게 일을 돕는 정령”에서 온 말입니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'systemd',
      title: '서비스들의 관리인',
      lead: '서버에는 서비스가 수십 개 돕니다. 이걸 누가 켜고 끄고 감시할까요.',
      visual: '부팅 순서 흐름도 (커널 → systemd → 서비스들)',
    });
    flow(s, {
      x: L.ml, y: 2.6, w: L.cw, h: 1.2,
      items: [
        { text: '전원 켜짐', sub: '' },
        { text: '커널이 뜸', sub: '하드웨어 준비' },
        { text: 'systemd', sub: '프로세스 1번' },
        { text: '서비스들', sub: '순서대로 시작' },
      ],
      size: 16,
    });
    box(s, {
      x: L.ml, y: 4.2, w: L.cw, h: 0.95, fill: C.navy, border: null,
      text: 'systemctl — systemd에게 지시하는 명령', color: C.white, size: 20,
    });
    note(s, {
      y: 5.35,
      text: 'systemd는 프로세스 번호 1번입니다. 모든 프로세스의 부모라고 생각하면 됩니다.',
      tone: 'blue',
    });
    note(s, {
      y: 6.25,
      text: '로그(log)는 “무슨 일이 있었는지 적어둔 기록”입니다. 서버에 문제가 생겼을 때 가장 먼저 보는 것입니다.',
      tone: 'green', label: '로그',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '네트워크',
      title: '네트워크란 결국 무엇인가',
      visual: '통신에 정해야 할 것 4가지 + 프로토콜 정의',
    });
    box(s, {
      x: L.ml, y: 2.2, w: L.cw, h: 0.9, fill: C.navy, border: null,
      text: '네트워크 = 컴퓨터끼리 데이터를 주고받는 것. 그게 전부입니다.', color: C.white, size: 20,
    });
    const rules = [
      ['누구에게 보낼 것인가', '주소'],
      ['어떤 모양으로 포장할 것인가', '형식'],
      ['못 받았으면 어떻게 할 것인가', '재전송 규칙'],
      ['어느 순서로 보낼 것인가', '순서 규칙'],
    ];
    let y = 3.35;
    rules.forEach((r) => {
      s.addText(r[0], {
        isTextBox: true, x: L.ml + 0.3, y, w: 6.4, h: 0.44,
        fontFace: F.body, fontSize: 15.5, color: C.ink, valign: 'middle', margin: 0,
      });
      arrow(s, { x: L.ml + 6.9, y: y + 0.22, len: 0.5, dir: 'right' });
      s.addText(r[1], {
        isTextBox: true, x: L.ml + 7.6, y, w: 3.5, h: 0.44,
        fontFace: F.head, fontSize: 15.5, color: C.blueMid, valign: 'middle', margin: 0,
      });
      y += 0.54;
    });
    box(s, {
      x: L.ml, y: 5.65, w: L.cw, h: 1.0, fill: C.blueSoft, border: C.blueLine,
      text: '이 약속들을 통틀어 프로토콜(protocol)이라고 합니다 — 어려운 말이 아닙니다',
      sub: '전화를 걸면 “여보세요”라고 먼저 말하는 것도 사람 사이의 프로토콜입니다', size: 17,
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '패킷',
      title: '데이터를 조각내서 보낸다',
      lead: '큰 파일을 통째로 보내지 않습니다. 잘게 쪼개서 보냅니다.',
      visual: '큰 파일 → 패킷 여러 개 분할 도식 + 이삿짐 비유',
    });
    box(s, { x: 1.2, y: 2.6, w: 2.6, h: 1.1, fill: C.bg, border: C.line, text: '큰 파일', size: 17 });
    arrow(s, { x: 4.0, y: 3.15, len: 0.6, dir: 'right' });
    for (let i = 0; i < 5; i += 1) {
      s.addShape('roundRect', {
        x: 5.0 + i * 1.5, y: 2.75, w: 1.3, h: 0.8, rectRadius: 0.06,
        fill: { color: C.blue }, line: { type: 'none' },
      });
      s.addText(`패킷\n${i + 1}`, {
        isTextBox: true, x: 5.0 + i * 1.5, y: 2.75, w: 1.3, h: 0.8,
        fontFace: F.head, fontSize: 11.5, color: C.white,
        align: 'center', valign: 'middle', lineSpacingMultiple: 1.1, margin: 0,
      });
    }
    bullets(s, [
      { text: '한 사람이 회선을 독점하지 않게 — 큰 파일 하나가 길을 막으면 안 됩니다', bold: true },
      { text: '일부만 잃어버려도 그것만 다시 보내면 됩니다', bold: true },
    ], { y: 4.0, size: 16 });
    note(s, {
      y: 5.2,
      text: '이삿짐을 박스 여러 개로 나눠 담는 것과 같습니다. 하나가 없어지면 그것만 다시 보냅니다.',
      tone: 'blue',
    });
    note(s, {
      y: 6.15,
      text: '각 패킷에 붙는 “누가 보냈고 누구에게 가는지” 딱지를 헤더(header)라고 합니다 — 택배 송장입니다.',
      tone: 'green', label: '헤더',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '주소',
      title: '주소가 왜 세 종류인가',
      visual: '주소 3종 비교 표 + 한 줄 암기 문장',
    });
    table(s, {
      y: 2.4,
      head: ['주소', '무엇을 가리키나', '비유'],
      colW: [3.0, 5.4, 3.37],
      rowH: 0.66,
      rows: [
        ['MAC 주소', '랜카드 하나하나 (공장에서 새겨짐, 안 변함)', '주민등록번호'],
        ['IP 주소', '네트워크 상의 위치 (옮기면 바뀜)', '집 주소'],
        ['포트 번호', '그 컴퓨터 안의 어느 프로그램인지', '아파트 동·호수'],
      ],
    });
    box(s, {
      x: L.ml, y: 5.0, w: L.cw, h: 1.1, fill: C.navy, border: null,
      text: 'IP는 어느 컴퓨터, 포트는 그 안의 어느 프로그램, MAC은 바로 다음에 넘길 장비',
      color: C.white, size: 19,
    });
    note(s, {
      y: 6.3,
      text: '이 한 문장만 외워 두면 오늘과 4일차가 훨씬 쉬워집니다.',
      tone: 'green', label: '암기',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '계층',
      title: '왜 층으로 나누는가 — 편지 비유',
      visual: '편지 보내기 분업 흐름도',
    });
    flow(s, {
      x: L.ml, y: 2.6, w: L.cw, h: 1.3,
      items: [
        { text: '나', sub: '내용만 쓴다' },
        { text: '우체국', sub: '봉투에 넣고 우표를 붙인다' },
        { text: '배송기사', sub: '트럭으로 나른다' },
      ],
      size: 16,
    });
    box(s, {
      x: L.ml, y: 4.3, w: L.cw, h: 1.0, fill: C.navy, border: null,
      text: '각 층이 자기 일만 하고, 아래층이 어떻게 하는지 몰라도 되게 만들려고', color: C.white, size: 19,
    });
    bullets(s, [
      '내가 트럭 운전법을 알 필요는 없습니다',
      '이 분업 덕분에 유선을 무선으로 바꿔도 카카오톡을 고칠 필요가 없습니다',
    ], { y: 5.5, size: 16 });
  }

  terms(pres, f, [
    ['캡슐화', '데이터에 층마다 딱지(헤더)를 하나씩 덧붙이는 것'],
    ['프레임 / 패킷 / 세그먼트', '같은 데이터를 각 층에서 부르는 이름'],
    ['ARP', 'IP는 아는데 MAC을 모를 때 물어보는 방법'],
    ['브로드캐스트', '같은 네트워크의 모두에게 외치는 것'],
    ['유니캐스트', '한 명에게만 보내는 것'],
    ['라우팅 테이블', '“어디로 가려면 어느 길로”를 적어둔 표'],
    ['게이트웨이', '다른 네트워크로 나가는 문의 주소'],
  ]);

  close(pres, f, '앞 1시간은 권한과 서비스,\n뒤 2시간은 패킷이 만들어지는 과정입니다.');
}

/* ══════════════════════════════════════════════════
 * 4일차 — 이진수와 통신의 기본 말
 * ══════════════════════════════════════════════════ */
function day4(pres, f) {
  open(pres, ['컴퓨터가 0과 1만 쓰는 이유', '이진수 읽는 법', '요청과 응답', '패킷 캡처란 무엇인가']);

  {
    const s = content(pres, {
      ...f, kicker: '이진수',
      title: '컴퓨터가 0과 1만 쓰는 이유',
      visual: '스위치 켜짐/꺼짐 도식 + 십진수와의 대비',
    });
    box(s, { x: 2.6, y: 2.5, w: 3.4, h: 1.5, fill: C.bg, border: C.line, text: '꺼짐', sub: '0', size: 22 });
    box(s, { x: 7.3, y: 2.5, w: 3.4, h: 1.5, fill: C.blue, border: null, text: '켜짐', sub: '1', color: C.white, size: 22 });
    s.addText('컴퓨터 안에는 이런 스위치가 수십억 개 들어 있습니다', {
      isTextBox: true, x: L.ml, y: 4.25, w: L.cw, h: 0.4,
      fontFace: F.body, fontSize: 15, color: C.gray, align: 'center', margin: 0,
    });
    table(s, {
      y: 4.8,
      head: ['', '쓰는 숫자', '이름'],
      colW: [3.0, 4.385, 4.385],
      rowH: 0.44,
      rows: [
        ['사람', '0 ~ 9 (열 개)', '십진수'],
        ['컴퓨터', '0, 1 (두 개)', '이진수'],
      ],
    });
    note(s, {
      y: 6.25,
      text: '이진수는 어려운 게 아니라 “쓸 수 있는 숫자가 두 개뿐인 것”입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '이진수',
      title: '읽는 법 — 자리마다 두 배씩',
      lead: '십진수가 자리마다 10배씩 커지듯, 이진수는 2배씩 커집니다. 그게 전부입니다.',
      visual: '자리값 대비 도식 (십진수 375 vs 이진수 1011)',
    });
    code(s, {
      y: 2.45,
      lines: [
        '십진수      3     7     5',
        '자리값    100    10     1     →  300 + 70 + 5 = 375',
        '',
        '이진수      1     0     1     1',
        '자리값      8     4     2     1     →  8 + 0 + 2 + 1 = 11',
      ],
      fontSize: 13.5,
    });
    s.addText('8비트 자리값 — 이것만 외우면 오늘 계산이 쉬워집니다', {
      isTextBox: true, x: L.ml, y: 4.75, w: L.cw, h: 0.36,
      fontFace: F.head, fontSize: 15, color: C.navy, margin: 0,
    });
    const vals = [128, 64, 32, 16, 8, 4, 2, 1];
    vals.forEach((v, i) => {
      const w = (L.cw - 7 * 0.16) / 8;
      const x = L.ml + i * (w + 0.16);
      s.addShape('roundRect', {
        x, y: 5.2, w, h: 0.8, rectRadius: 0.06,
        fill: { color: C.blue }, line: { type: 'none' },
      });
      s.addText(String(v), {
        isTextBox: true, x, y: 5.2, w, h: 0.8,
        fontFace: F.head, fontSize: 18, color: C.white, align: 'center', valign: 'middle', margin: 0,
      });
    });
    note(s, {
      y: 6.15,
      text: '전부 1이면 128+64+32+16+8+4+2+1 = 255. 그래서 8비트 하나의 범위가 0~255입니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '이진수',
      title: 'IP 주소가 0~255인 이유',
      visual: '32비트 = 8비트 × 4 도식 + 변환 연습',
    });
    box(s, {
      x: L.ml, y: 2.3, w: L.cw, h: 1.0, fill: C.navy, border: null,
      text: '8비트 하나가 0~255  →  8비트 × 4 = 32비트  →  192.168.1.100', color: C.white, size: 20,
    });
    code(s, {
      y: 3.6,
      lines: [
        '11000000 = 128+64                    = 192',
        '11111111 = 128+64+32+16+8+4+2+1      = 255',
        '11111110 = 255 - 1                   = 254',
      ],
    });
    note(s, {
      y: 5.55,
      text: 'IP 주소가 왜 “점으로 구분된 네 개의 0~255 숫자”인지가 여기서 설명됩니다.',
      tone: 'green', label: '요점',
    });
    speak(s, '오늘 뒤에서 서브넷 계산을 할 때 이 자리값이 계속 쓰입니다. 여기서 확실히 익히고 갑니다.');
  }

  {
    const s = content(pres, {
      ...f, kicker: '통신',
      title: '통신은 결국 “요청과 응답”',
      visual: '클라이언트-서버 요청/응답 도식 + 세 가지 전달 방식',
    });
    box(s, { x: 1.5, y: 2.4, w: 3.2, h: 1.0, fill: C.blueSoft, border: C.blueLine, text: '클라이언트', sub: '요청하는 쪽', size: 16 });
    box(s, { x: 8.6, y: 2.4, w: 3.2, h: 1.0, fill: C.navy, border: null, text: '서버', sub: '응답하는 쪽', color: C.white, size: 16 });
    connect(s, 4.7, 2.7, 8.6, 2.7, { color: C.blue, width: 2, arrow: true });
    s.addText('“이거 주세요” (request)', {
      isTextBox: true, x: 4.7, y: 2.35, w: 3.9, h: 0.32,
      fontFace: F.body, fontSize: 12.5, color: C.blueMid, align: 'center', margin: 0,
    });
    connect(s, 8.6, 3.1, 4.7, 3.1, { color: C.green, width: 2, arrow: true });
    s.addText('“여기 있습니다” (response)', {
      isTextBox: true, x: 4.7, y: 3.15, w: 3.9, h: 0.32,
      fontFace: F.body, fontSize: 12.5, color: C.green, align: 'center', margin: 0,
    });
    table(s, {
      y: 3.95,
      head: ['방식', '뜻', '비유'],
      colW: [3.0, 5.4, 3.37],
      rowH: 0.5,
      rows: [
        ['유니캐스트', '한 명에게만', '특정인에게 전화'],
        ['브로드캐스트', '같은 네트워크의 모두에게', '교실에서 큰 소리로 외치기'],
        ['멀티캐스트', '정해진 여러 명에게', '단톡방에 말하기'],
      ],
    });
    note(s, {
      y: 6.1,
      text: 'DHCP를 배울 때 “아직 내 주소가 없으니 일단 모두에게 외친다”는 장면이 나옵니다. 그게 브로드캐스트입니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '이름과 번호',
      title: '도메인과 IP, 그리고 포트',
      visual: '이름↔번호 변환 도식 + 주소 표기 분해',
    });
    box(s, { x: 1.4, y: 2.5, w: 3.4, h: 1.1, fill: C.blueSoft, border: C.blueLine, text: 'example.com', sub: '사람이 쓰는 이름', size: 16 });
    box(s, { x: 5.4, y: 2.5, w: 2.5, h: 1.1, fill: C.navy, border: null, text: 'DNS', sub: '전화번호부', color: C.white, size: 16 });
    box(s, { x: 8.5, y: 2.5, w: 3.4, h: 1.1, fill: C.bg, border: C.line, text: '93.184.216.34', sub: '컴퓨터가 쓰는 번호', size: 16 });
    connect(s, 4.8, 3.05, 5.4, 3.05, { width: 2, arrow: true });
    connect(s, 7.9, 3.05, 8.5, 3.05, { width: 2, arrow: true });
    code(s, {
      y: 4.0,
      lines: [
        '203.0.113.5 : 443',
        '     │         └── 포트 — 이 컴퓨터의 웹 서버(HTTPS)에게',
        '     └──────────── IP — 이 컴퓨터로',
      ],
    });
    note(s, {
      y: 5.85,
      text: '자주 쓰는 포트 번호는 세계적으로 정해져 있습니다. 22는 SSH, 80은 웹, 443은 보안 웹. 약속이니까 브라우저가 알아서 찾아갑니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '라우팅',
      title: '라우팅 — 길 찾기',
      lead: '내 컴퓨터는 목적지 주소를 보고 딱 두 가지만 판단합니다.',
      visual: '판단 분기 도식 (같은 동네인가 / 아닌가)',
    });
    box(s, {
      x: 3.6, y: 2.5, w: 6.0, h: 0.95, fill: C.navy, border: null,
      text: '목적지가 우리 동네(같은 네트워크)인가?', color: C.white, size: 18,
    });
    connect(s, 5.2, 3.45, 3.6, 4.2, { width: 2, arrow: true });
    connect(s, 8.0, 3.45, 9.6, 4.2, { width: 2, arrow: true });
    box(s, { x: 1.9, y: 4.2, w: 3.6, h: 1.2, fill: C.greenSoft, border: null, text: '예', sub: '직접 전달한다', color: C.green, size: 20 });
    box(s, { x: 7.8, y: 4.2, w: 3.6, h: 1.2, fill: C.blueSoft, border: null, text: '아니오', sub: '게이트웨이에게 맡긴다', color: C.blueMid, size: 20 });
    note(s, {
      y: 5.7,
      text: '이 판단 기준이 적힌 표가 라우팅 테이블입니다. 3일차에 ip route 로 본 그 출력입니다.',
      tone: 'green', label: '연결',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Wireshark',
      title: '패킷 캡처 — 송장을 직접 뜯어본다',
      lead: '내 랜카드를 지나가는 패킷을 그대로 기록하는 것이 캡처입니다.',
      visual: '설명만 듣던 것 → 직접 보는 것 대비 + 필터 2종',
    });
    box(s, {
      x: L.ml, y: 2.5, w: 5.6, h: 1.3, fill: C.bg, border: C.line,
      text: '지금까지', sub: '택배가 어떻게 배송되는지 설명만 들은 상태', size: 18,
    });
    box(s, {
      x: L.ml + 6.17, y: 2.5, w: 5.6, h: 1.3, fill: C.blueSoft, border: C.blueLine,
      text: '오늘', sub: '송장을 직접 뜯어 봅니다', size: 18,
    });
    table(s, {
      y: 4.1,
      head: ['말', '뜻'],
      colW: [3.4, 8.37],
      rowH: 0.56,
      rows: [
        ['캡처 필터', '애초에 기록할 것만 골라서 담는 조건'],
        ['표시 필터', '이미 담은 것 중에 화면에 보여줄 것만 고르는 조건'],
      ],
    });
    note(s, {
      y: 6.0,
      text: '오늘은 표시 필터를 주로 씁니다. 수천 줄 중에서 볼 것만 골라내는 도구입니다.',
      tone: 'blue',
    });
  }

  terms(pres, f, [
    ['서브넷 (subnet)', '큰 네트워크를 나눈 작은 덩어리'],
    ['서브넷 마스크', '그 나눈 경계를 알려주는 값'],
    ['CIDR ( /24 )', '서브넷 마스크를 짧게 쓴 표기법'],
    ['DHCP', '컴퓨터에 IP 주소를 자동으로 나눠 주는 방법'],
    ['NAT', '여럿이 하나의 공인 IP를 나눠 쓰게 해주는 기술'],
    ['핸드셰이크', '연결 전에 서로 확인하는 인사 절차'],
    ['TTL', '이 정보를 얼마나 오래 기억해도 되는지 (유효기간)'],
    ['pcap', '캡처한 패킷을 저장하는 파일 형식'],
  ]);

  close(pres, f, '오늘은 손이 가장 많이 가는 날입니다.\n계산이 막히면 바로 손을 들어 주세요.');
}

/* ══════════════════════════════════════════════════
 * 5일차 — 인프라·API·코드의 기본 말
 * ══════════════════════════════════════════════════ */
function day5(pres, f) {
  open(pres, ['“인프라”라는 말부터', '사는 것과 빌리는 것', 'API가 뭔가', '코드로 만든다는 것']);

  {
    const s = content(pres, {
      ...f, kicker: '용어',
      title: '“인프라”라는 말부터',
      lead: '원래 도로·전기·수도처럼 밑에 깔려 있는 기반 시설을 뜻합니다.',
      visual: '인프라에 속하는 것 / 아닌 것 대비 + 카페 비유',
    });
    table(s, {
      y: 2.45,
      head: ['인프라에 속하는 것', '인프라가 아닌 것'],
      colW: [5.885, 5.885],
      rowH: 0.5,
      rows: [
        ['서버, 네트워크 장비, 스토리지', '그 위에서 도는 카카오톡'],
        ['전원, 냉각, 회선', '사용자가 올린 사진'],
        ['운영체제, 가상화', '회사의 업무 규칙'],
      ],
    });
    box(s, {
      x: L.ml, y: 4.55, w: L.cw, h: 1.2, fill: C.blueSoft, border: C.blueLine,
      text: '카페로 치면 — 건물·전기·수도·에스프레소 머신이 인프라',
      sub: '손님에게 파는 커피는 인프라가 아니라 서비스입니다', size: 18,
    });
    note(s, {
      y: 6.05,
      text: '데이터센터 엔지니어는 이 인프라를 다루는 사람입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '비교',
      title: '사는 것과 빌리는 것',
      visual: '집 구매 vs 월세 비유 표 + 온프레미스 용어 설명',
    });
    box(s, {
      x: L.ml, y: 2.2, w: L.cw, h: 0.85, fill: C.navy, border: null,
      text: '온프레미스(on-premise) = “우리 건물 안에 둔다”', color: C.white, size: 19,
    });
    table(s, {
      y: 3.25,
      head: ['', '온프레미스', '클라우드'],
      colW: [2.8, 4.485, 4.485],
      rowH: 0.46,
      rows: [
        ['비유', '집을 산다', '월세로 산다'],
        ['초기 비용', '큼 (한 번에 목돈)', '작음'],
        ['매달 비용', '작음', '쓴 만큼'],
        ['늘리기', '몇 주 ~ 몇 달', '몇 분'],
        ['고장 나면', '내가 고침', '제공자가 고침'],
      ],
    });
    box(s, { x: L.ml, y: 5.95, w: 5.6, h: 0.85, fill: C.bg, border: C.line, text: 'CapEx', sub: '사는 데 쓴 돈 (서버 구매비)', size: 16 });
    box(s, { x: L.ml + 6.17, y: 5.95, w: 5.6, h: 0.85, fill: C.blueSoft, border: C.blueLine, text: 'OpEx', sub: '쓰는 데 쓴 돈 (매달 사용료)', size: 16 });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'API',
      title: 'API — 프로그램끼리 주고받는 주문 창구',
      lead: '오늘 가장 중요한 단어입니다. 말은 길지만 뜻은 단순합니다.',
      visual: '식당 주문 흐름도 (손님 → 점원 → 주방 → 점원 → 손님)',
    });
    flow(s, {
      x: L.ml, y: 2.6, w: L.cw, h: 1.3,
      items: [
        { text: '손님', sub: '프로그램 A' },
        { text: '점원 = API', sub: '정해진 형식으로만 주문을 받음', fill: C.blue },
        { text: '주방', sub: '프로그램 B' },
      ],
      size: 16,
    });
    note(s, {
      y: 4.15,
      text: '손님은 주방에 직접 들어가지 않습니다. 정해진 창구로 정해진 형식으로만 주문합니다. 그 창구가 API입니다.',
      tone: 'blue',
    });
    box(s, { x: L.ml, y: 5.15, w: 5.6, h: 1.1, fill: C.bg, border: C.line, text: '예전', sub: '사람이 서버실에 가서 케이블을 꽂음', size: 17 });
    box(s, { x: L.ml + 6.17, y: 5.15, w: 5.6, h: 1.1, fill: C.blueSoft, border: C.blueLine, text: '지금', sub: '프로그램이 API를 호출하면 서버가 생김', size: 17 });
    speak(s, '사람이 하던 일을 코드가 대신할 수 있게 된 것 — 이게 오늘 이야기의 출발점입니다.');
  }

  {
    const s = content(pres, {
      ...f, kicker: 'IaC',
      title: '코드로 인프라를 만든다는 게 무슨 뜻인가',
      visual: '레시피 비유 + 반복 실행 도식',
    });
    box(s, {
      x: L.ml, y: 2.3, w: L.cw, h: 0.95, fill: C.navy, border: null,
      text: '“서버 3대를 이런 사양으로 만들어라” ← 이걸 파일에 적어둔다', color: C.white, size: 19,
    });
    flow(s, {
      x: L.ml, y: 3.5, w: L.cw, h: 1.05,
      items: [
        { text: '파일 실행', sub: '오늘' },
        { text: '서버 3대 생성', sub: '' },
        { text: '다음 달 다시 실행', sub: '' },
        { text: '똑같이 생성', sub: '' },
      ],
      size: 15,
    });
    box(s, {
      x: L.ml, y: 4.85, w: L.cw, h: 1.2, fill: C.blueSoft, border: C.blueLine,
      text: '요리로 치면 — 손맛으로 하던 것을 레시피로 적어둔 것',
      sub: '레시피가 있으면 누가 해도, 몇 번을 해도 같은 맛이 나옵니다', size: 18,
    });
    note(s, {
      y: 6.3,
      text: '이것을 IaC (Infrastructure as Code, 코드로서의 인프라)라고 부릅니다.',
      tone: 'green', label: '용어',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Git',
      title: '텍스트 파일이면 이력을 남길 수 있습니다',
      lead: '오늘 쓸 “코드”는 설정을 적은 텍스트 파일입니다. 프로그래밍을 배우는 게 아닙니다.',
      visual: 'Git이 해주는 3가지 + 클릭으로는 불가능한 이유',
    });
    table(s, {
      y: 2.6,
      head: ['Git이 해주는 것', '왜 좋은가'],
      colW: [4.0, 7.77],
      rowH: 0.6,
      rows: [
        ['변경 이력 저장', '누가 언제 무엇을 왜 바꿨는지 남음'],
        ['되돌리기', '잘못됐으면 이전 상태로 복구'],
        ['리뷰', '적용 전에 동료가 확인 가능'],
      ],
    });
    box(s, {
      x: L.ml, y: 4.9, w: L.cw, h: 1.0, fill: C.amberSoft, border: null,
      text: '인프라를 콘솔에서 클릭으로 바꾸면 이 셋이 전부 불가능합니다', color: C.amber, size: 19,
    });
    note(s, {
      y: 6.1,
      text: '“클릭 대신 코드”를 쓰는 진짜 이유가 여기 있습니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '사고방식',
      title: '선언형과 명령형 — 라면 비유',
      visual: '두 방식 대비 카드 + 멱등성 설명',
    });
    box(s, {
      x: L.ml, y: 2.35, w: 5.6, h: 1.9, fill: C.bg, border: C.line,
      text: '명령형 — 과정을 지시', size: 19,
    });
    s.addText('“냄비에 물을 붓고,\n끓으면 면을 넣고,\n3분 뒤 스프를 넣어라”', {
      isTextBox: true, x: L.ml + 0.35, y: 3.15, w: 5.0, h: 1.0,
      fontFace: F.body, fontSize: 14, color: C.gray, lineSpacingMultiple: 1.35, margin: 0,
    });
    box(s, {
      x: L.ml + 6.17, y: 2.35, w: 5.6, h: 1.9, fill: C.blueSoft, border: C.blueLine,
      text: '선언형 — 결과만 말함', size: 19,
    });
    s.addText('“라면 두 개가\n완성되어 있어야 한다”', {
      isTextBox: true, x: L.ml + 6.52, y: 3.15, w: 5.0, h: 1.0,
      fontFace: F.body, fontSize: 14, color: C.gray, lineSpacingMultiple: 1.35, margin: 0,
    });
    box(s, {
      x: L.ml, y: 4.55, w: L.cw, h: 1.15, fill: C.navy, border: null,
      text: '선언형은 몇 번 실행해도 결과가 같습니다',
      sub: '이미 두 개 있으면 아무것도 안 하고, 하나뿐이면 하나만 더 끓입니다', color: C.white, size: 18,
    });
    note(s, {
      y: 5.9,
      text: '이 성질을 멱등성(idempotency)이라고 부릅니다. 말은 어렵지만 뜻은 이게 전부입니다.',
      tone: 'blue',
    });
  }

  terms(pres, f, [
    ['클라우드 제공자', 'AWS, Azure, GCP, 네이버클라우드 등 서버를 빌려주는 회사'],
    ['인스턴스', '클라우드에서 빌린 가상 서버 한 대'],
    ['리전 (Region)', '클라우드 데이터센터가 있는 지역 (서울, 도쿄…)'],
    ['가용 영역 (AZ)', '한 지역 안에서 물리적으로 분리된 건물'],
    ['스케일링', '필요에 따라 서버 수나 성능을 늘리고 줄이는 것'],
    ['Terraform', '인프라를 코드로 관리하는 대표적인 도구'],
    ['상태 파일 (state)', 'Terraform이 “내가 뭘 만들었는지” 기억하는 장부'],
  ]);

  close(pres, f, '오늘은 개념 → 책임 경계 → 코드 실습 순으로 갑니다.\nTerraform 실습은 클라우드 계정 없이 내 컴퓨터에서 돌아갑니다.');
}

/* ══════════════════════════════════════════════════
 * 6일차 — 실행·의존성·격리의 기본 말
 * ══════════════════════════════════════════════════ */
function day6(pres, f) {
  open(pres, ['“실행된다”는 게 무슨 일인가', '라이브러리와 의존성', '격리 — 오늘의 핵심 단어', '이미지와 커널']);

  {
    const s = content(pres, {
      ...f, kicker: '기본',
      title: '“실행된다”는 게 정확히 무슨 일인가',
      visual: '실행 4단계 흐름도 (③번 강조)',
    });
    const steps = [
      ['①', '디스크에 있는 프로그램 파일을 읽는다', false],
      ['②', '메모리에 올린다', false],
      ['③', '필요로 하는 부품(라이브러리)들도 같이 찾아서 올린다', true],
      ['④', 'CPU가 첫 줄부터 실행하기 시작한다', false],
    ];
    let y = 2.5;
    steps.forEach((st) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: 0.5, h: 0.62, rectRadius: 0.08,
        fill: { color: st[2] ? C.amber : C.blueSoft }, line: { type: 'none' },
      });
      s.addText(st[0], {
        isTextBox: true, x: L.ml, y, w: 0.5, h: 0.62,
        fontFace: F.head, fontSize: 15, color: st[2] ? C.white : C.blueMid,
        align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(st[1], {
        isTextBox: true, x: L.ml + 0.7, y, w: 9.0, h: 0.62,
        fontFace: st[2] ? F.head : F.body, fontSize: 16.5,
        color: st[2] ? C.navy : C.ink, valign: 'middle', margin: 0,
      });
      if (st[2]) {
        s.addText('← 오늘의 핵심', {
          isTextBox: true, x: L.ml + 9.8, y, w: 2.0, h: 0.62,
          fontFace: F.head, fontSize: 13, color: C.amber, valign: 'middle', margin: 0,
        });
      }
      y += 0.76;
    });
    note(s, {
      y: 5.7,
      text: '③번에서 사고가 가장 많이 납니다. 오늘 컨테이너가 등장하는 이유가 여기서 시작됩니다.',
      tone: 'amber', label: '중요',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '의존성',
      title: '라이브러리와 의존성 충돌',
      lead: '프로그램은 남이 만들어 둔 부품을 가져다 씁니다. 그 부품이 라이브러리입니다.',
      visual: '레고 비유 + 버전 충돌 도식',
    });
    box(s, {
      x: L.ml, y: 2.5, w: L.cw, h: 0.95, fill: C.blueSoft, border: C.blueLine,
      text: '레고로 자동차를 만들 때 바퀴를 직접 깎지 않습니다 — 그 바퀴 조각이 라이브러리', size: 18,
    });
    box(s, { x: 1.6, y: 3.85, w: 3.6, h: 1.0, fill: C.bg, border: C.line, text: '프로그램 A', sub: '라이브러리 X 1.0 필요', size: 15 });
    box(s, { x: 8.1, y: 3.85, w: 3.6, h: 1.0, fill: C.bg, border: C.line, text: '프로그램 B', sub: '라이브러리 X 2.0 필요', size: 15 });
    box(s, { x: 5.4, y: 5.15, w: 2.5, h: 0.9, fill: C.redSoft, border: null, text: '충돌', color: C.red, size: 18 });
    connect(s, 3.4, 4.85, 6.0, 5.15, { color: C.red, width: 2, arrow: true });
    connect(s, 9.9, 4.85, 7.3, 5.15, { color: C.red, width: 2, arrow: true });
    note(s, {
      y: 6.25,
      text: '한 서버에 둘 다 올리면 하나는 반드시 깨집니다. 이것이 의존성 충돌입니다.',
      tone: 'red', label: '문제',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '문제',
      title: '“제 컴퓨터에서는 됐는데요”',
      lead: '개발자와 운영자 사이에서 가장 자주 나오는 말입니다.',
      visual: '개발 환경 vs 운영 환경 비교 표',
    });
    table(s, {
      y: 2.6,
      head: ['', '개발자 노트북', '운영 서버'],
      colW: [2.8, 4.485, 4.485],
      rowH: 0.5,
      rows: [
        ['운영체제', '최신 우분투', '3년 된 우분투'],
        ['파이썬', '3.12', '3.8'],
        ['라이브러리', '최신', '옛날 것'],
        ['설정 파일', '개발용', '운영용'],
      ],
    });
    box(s, {
      x: L.ml, y: 5.1, w: L.cw, h: 1.15, fill: C.navy, border: null,
      text: '프로그램은 같은데 주변 환경이 다르니 다르게 동작합니다',
      sub: '컨테이너는 이 문제를 “프로그램과 주변 환경을 통째로 묶어서 옮기자”로 풉니다',
      color: C.white, size: 18,
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '핵심',
      title: '격리 — 서로 간섭하지 못하게 벽을 세우는 것',
      visual: '문제 유형 → 필요한 격리 매핑 표',
    });
    table(s, {
      y: 2.4,
      head: ['한 서버에 여러 프로그램을 올렸을 때 생기는 문제', '필요한 격리'],
      colW: [7.8, 3.97],
      rowH: 0.56,
      rows: [
        ['A가 메모리를 다 먹어서 B가 죽음', '자원 격리'],
        ['A가 B의 파일을 지움', '파일 격리'],
        ['A와 B가 같은 포트를 쓰려고 함', '네트워크 격리'],
        ['A에서 B의 프로세스가 보임', '프로세스 격리'],
      ],
    });
    box(s, {
      x: L.ml, y: 5.15, w: L.cw, h: 1.0, fill: C.navy, border: null,
      text: '얼마나 두꺼운 벽을 세우느냐 — 그게 VM과 컨테이너의 차이입니다', color: C.white, size: 19,
    });
    note(s, {
      y: 6.3,
      text: '“배포(deploy)”는 만든 프로그램을 실제 서버에 올려 서비스하는 것을 말합니다.',
      tone: 'blue', label: '용어',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '가상화',
      title: '하나를 여러 개처럼 보이게 하는 기술',
      visual: '물리 서버 1대 → 가상 서버 3대 도식 + 아파트 비유',
    });
    layerStack(s, {
      x: 3.0, y: 2.4, w: 7.3,
      layers: [
        { label: '가상 서버 A     가상 서버 B     가상 서버 C', fill: C.blueSoft, border: C.blueLine, h: 0.7, size: 14 },
        { label: '가상화 소프트웨어 (하이퍼바이저)', fill: C.blue, color: C.white, h: 0.65, size: 14 },
        { label: '물리 서버 1대', fill: C.bg, border: C.line, h: 0.65, size: 14 },
      ],
      gap: 0.1,
    });
    box(s, {
      x: L.ml, y: 4.85, w: L.cw, h: 1.15, fill: C.blueSoft, border: C.blueLine,
      text: '아파트로 치면 — 땅 하나 위에 여러 세대가 사는 것',
      sub: '각 세대는 독립된 공간이라고 느끼지만 실제 건물은 하나입니다', size: 18,
    });
    note(s, {
      y: 6.15,
      text: 'VirtualBox, VMware, Hyper-V가 모두 하이퍼바이저입니다. 2일차부터 쓰던 것이 이것입니다.',
      tone: 'green', label: '연결',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '커널',
      title: '“커널을 공유한다”는 말의 뜻',
      lead: '여기가 컨테이너 이해의 갈림길입니다.',
      visual: '커널 위치 스택 도식 + 오늘의 핵심 문장',
    });
    layerStack(s, {
      x: 3.0, y: 2.5, w: 7.3,
      layers: [
        { label: '프로그램들 (카톡, 웹서버, 데이터베이스)', fill: C.blueSoft, border: C.blueLine, h: 0.65, size: 14 },
        { label: '커널 — CPU·메모리·디스크를 직접 다루는 유일한 층', fill: C.navy, color: C.white, h: 0.7, size: 14 },
        { label: '하드웨어', fill: C.bg, border: C.line, h: 0.65, size: 14 },
      ],
      gap: 0.1,
    });
    box(s, {
      x: L.ml, y: 4.85, w: L.cw, h: 1.15, fill: C.blue, border: null,
      text: 'VM은 커널을 각자 가진다. 컨테이너는 커널을 같이 쓴다.',
      sub: '이 한 줄 차이에서 오늘의 모든 내용이 나옵니다', color: C.white, size: 20,
    });
    note(s, {
      y: 6.15,
      text: '프로그램은 하드웨어를 직접 못 만집니다. 항상 커널에게 부탁합니다 — 3일차의 시스템 콜이 그 방법입니다.',
      tone: 'green', label: '연결',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '이미지',
      title: '“이미지”는 사진이 아닙니다',
      visual: '설계도/밀키트 비유 2단 카드 + 레지스트리 설명',
    });
    box(s, {
      x: L.ml, y: 2.3, w: L.cw, h: 0.9, fill: C.navy, border: null,
      text: '이미지 = 프로그램과 그 실행 환경을 통째로 담아 굳혀 놓은 것', color: C.white, size: 19,
    });
    table(s, {
      y: 3.35,
      head: ['비유', '이미지', '실행한 것 (컨테이너)'],
      colW: [2.8, 4.485, 4.485],
      rowH: 0.56,
      rows: [
        ['건축', '설계도', '그 설계도로 지은 집'],
        ['요리', '밀키트', '그걸 끓여 만든 한 그릇'],
      ],
    });
    note(s, {
      y: 5.1,
      text: '설계도 하나로 집을 열 채 짓듯, 이미지 하나로 컨테이너를 여러 개 띄웁니다. 설계도는 변하지 않습니다.',
      tone: 'blue',
    });
    note(s, {
      y: 6.05,
      text: '레지스트리 = 이미지를 보관하는 창고. Docker Hub가 그 공개 창고입니다.',
      tone: 'green', label: '용어',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '오케스트레이션',
      title: '이름의 유래 — 지휘자',
      visual: '연주자 다수 → 지휘자 도식',
    });
    for (let i = 0; i < 9; i += 1) {
      s.addShape('ellipse', {
        x: 2.0 + (i % 5) * 1.0, y: 3.5 + Math.floor(i / 5) * 0.9, w: 0.7, h: 0.7,
        fill: { color: C.blueSoft }, line: { color: C.blueLine, width: 1 },
      });
    }
    s.addText('연주자 백 명이 각자 알아서 연주하면 소음', {
      isTextBox: true, y: 5.4, x: 1.3, w: 5.6, h: 0.4,
      fontFace: F.body, fontSize: 14, color: C.gray, align: 'center', margin: 0,
    });
    box(s, { x: 8.3, y: 3.7, w: 3.4, h: 1.3, fill: C.navy, border: null, text: '지휘자', sub: '= 오케스트레이션', color: C.white, size: 19 });
    connect(s, 7.2, 4.35, 8.3, 4.35, { color: C.blue, width: 2, arrow: true });
    s.addText('지휘자가 있어야 음악이 됩니다', {
      isTextBox: true, y: 5.4, x: 8.0, w: 4.0, h: 0.4,
      fontFace: F.body, fontSize: 14, color: C.gray, align: 'center', margin: 0,
    });
    note(s, {
      y: 6.0,
      text: '컨테이너가 수백 개가 되면 사람이 관리할 수 없습니다. 그 지휘자 역할의 대표가 쿠버네티스(K8s)입니다. K와 s 사이 글자가 8개라 K8s로 씁니다.',
      tone: 'blue',
    });
  }

  terms(pres, f, [
    ['런타임 (runtime)', '프로그램을 실제로 실행시켜 주는 엔진'],
    ['Namespace', '리눅스가 “보이는 범위”를 나누는 기능'],
    ['Cgroups', '리눅스가 “쓸 수 있는 양”을 제한하는 기능'],
    ['레이어 (layer)', '이미지를 여러 겹으로 쌓아 만든 각 층'],
    ['볼륨 (volume)', '컨테이너가 사라져도 남는 저장 공간'],
    ['태그 (tag)', '이미지의 버전 이름 (nginx:1.21)'],
    ['OCI', '컨테이너 이미지·실행 방식의 국제 표준'],
    ['Pod', '쿠버네티스에서 컨테이너를 담는 최소 단위'],
  ]);

  close(pres, f, '오늘 딱 하나만 가져가신다면 이 문장입니다 —\n“컨테이너는 가벼운 VM이 아니다.”');
}

/* ══════════════════════════════════════════════════
 * 7일차 — GPU와 AI 연산의 기본 말
 * ══════════════════════════════════════════════════ */
function day7(pres, f) {
  open(pres, ['GPU는 원래 무엇이었나', 'AI 학습이 컴퓨터 안에서 무슨 일인가', '대역폭과 지연', '드라이버·펌웨어·전력 단위']);

  {
    const s = content(pres, {
      ...f, kicker: 'GPU',
      title: 'GPU는 원래 그림을 그리는 부품이었습니다',
      lead: '게임 화면 1920×1080이면 점이 약 200만 개. 이걸 초당 60번 계산해야 합니다.',
      visual: '픽셀 격자 도식 + 계산의 세 가지 성질',
    });
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 14; c += 1) {
        s.addShape('rect', {
          x: 1.5 + c * 0.38, y: 2.5 + r * 0.3, w: 0.32, h: 0.24,
          fill: { color: (r + c) % 3 === 0 ? C.blue : C.blueSoft }, line: { type: 'none' },
        });
      }
    }
    s.addText('점 200만 개 × 초당 60번 = 초당 1억 2천만 번', {
      isTextBox: true, x: 7.2, y: 2.9, w: 5.3, h: 0.9,
      fontFace: F.head, fontSize: 16, color: C.navy, valign: 'middle', lineSpacingMultiple: 1.3, margin: 0,
    });
    const traits = [
      ['계산 하나하나는 아주 단순', '이 점을 무슨 색으로 칠할까'],
      ['그런데 엄청나게 많다', '초당 1억 번 이상'],
      ['서로 상관이 없다', '1번 점과 2번 점은 따로 계산해도 됨'],
    ];
    let y = 4.2;
    traits.forEach((t) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 0.62, rectRadius: 0.05,
        fill: { color: C.blueSoft }, line: { type: 'none' },
      });
      s.addText(t[0], {
        isTextBox: true, x: L.ml + 0.3, y, w: 5.0, h: 0.62,
        fontFace: F.head, fontSize: 15.5, color: C.navy, valign: 'middle', margin: 0,
      });
      s.addText(t[1], {
        isTextBox: true, x: L.ml + 5.5, y, w: 6.0, h: 0.62,
        fontFace: F.body, fontSize: 14, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.72;
    });
    note(s, {
      y: 6.3,
      text: '이런 일에는 똑똑한 일꾼 몇 명보다 단순한 일꾼 수천 명이 낫습니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '비교',
      title: '박사 4명과 초등학생 5,000명',
      visual: '두 가지 문제를 던져 비교하는 대비 카드',
    });
    table(s, {
      y: 2.2,
      head: ['', 'CPU', 'GPU'],
      colW: [3.0, 4.385, 4.385],
      rowH: 0.46,
      rows: [
        ['코어 수', '수십 개', '수천 개'],
        ['코어 하나의 성능', '매우 강함', '단순함'],
        ['잘하는 일', '복잡한 일을 순서대로', '단순한 일을 동시에'],
        ['비유', '박사 4명', '초등학생 5,000명'],
      ],
    });
    box(s, {
      x: L.ml, y: 4.5, w: 5.6, h: 1.5, fill: C.blueSoft, border: C.blueLine,
      text: '“두 자리 곱셈 100만 개를 풀어라”', sub: '초등학생 5,000명이 훨씬 빠르다', size: 16,
    });
    box(s, {
      x: L.ml + 6.17, y: 4.5, w: 5.6, h: 1.5, fill: C.bg, border: C.line,
      text: '“이 논문을 읽고 요약해라”', sub: '박사가 한다. 초등학생은 못 한다', size: 16,
    });
    note(s, {
      y: 6.25,
      text: '일의 종류가 다르면 맞는 부품이 다릅니다. 우열이 아닙니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'AI',
      title: 'AI 학습이 컴퓨터 안에서 무슨 일인가',
      lead: '신비로운 일 같지만, 컴퓨터 안에서는 곱셈과 덧셈의 반복입니다.',
      visual: '학습 5단계 순환 도식',
    });
    const steps = [
      '데이터를 숫자로 바꾼다 (사진 → 픽셀 값들, 글 → 숫자 목록)',
      '그 숫자에 어떤 수를 곱한다  ← 이 “어떤 수”가 AI가 배우는 것',
      '결과가 정답과 얼마나 다른지 본다',
      '다르면 곱하는 수를 조금 고친다',
      '①~④를 수백만 번 반복한다',
    ];
    let y = 2.6;
    steps.forEach((t, i) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: 0.46, h: 0.56, rectRadius: 0.08,
        fill: { color: i === 1 ? C.amber : C.blue }, line: { type: 'none' },
      });
      s.addText(String(i + 1), {
        isTextBox: true, x: L.ml, y, w: 0.46, h: 0.56,
        fontFace: F.head, fontSize: 14, color: C.white, align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(t, {
        isTextBox: true, x: L.ml + 0.66, y, w: 11.0, h: 0.56,
        fontFace: i === 1 ? F.head : F.body, fontSize: 15.5,
        color: i === 1 ? C.navy : C.ink, valign: 'middle', margin: 0,
      });
      y += 0.68;
    });
    note(s, {
      y: 6.15,
      text: '②번의 곱셈이 한 번에 수백만 개씩, 서로 독립적으로 일어납니다. GPU에 딱 맞는 일입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '용어',
      title: '행렬 — 겁먹을 필요 없습니다',
      visual: '행렬 = 숫자 표 도식 + 병렬 처리 냄비 비유',
    });
    box(s, {
      x: L.ml, y: 2.3, w: L.cw, h: 0.85, fill: C.navy, border: null,
      text: '행렬 = 숫자를 표(엑셀 표)처럼 늘어놓은 것', color: C.white, size: 20,
    });
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        s.addShape('rect', {
          x: 4.9 + c * 1.2, y: 3.4 + r * 0.6, w: 1.1, h: 0.52,
          fill: { color: C.blueSoft }, line: { color: C.blueLine, width: 1 },
        });
        s.addText(String(r * 3 + c + 1), {
          isTextBox: true, x: 4.9 + c * 1.2, y: 3.4 + r * 0.6, w: 1.1, h: 0.52,
          fontFace: F.mono, fontSize: 15, color: C.navy, align: 'center', valign: 'middle', margin: 0,
        });
      }
    }
    s.addText('2행 3열짜리 행렬', {
      isTextBox: true, x: 8.7, y: 3.65, w: 3.5, h: 0.4,
      fontFace: F.body, fontSize: 14, color: C.gray, valign: 'middle', margin: 0,
    });
    note(s, {
      y: 4.85,
      text: '행렬 곱셈은 이 표와 저 표를 규칙대로 곱해 새 표를 만드는 것입니다. 계산 하나하나는 그냥 곱셈과 덧셈이고, 그게 수백만 번 반복될 뿐입니다.',
      tone: 'blue',
    });
    box(s, {
      x: L.ml, y: 5.95, w: L.cw, h: 0.95, fill: C.blueSoft, border: C.blueLine,
      text: '라면 100개를 끓일 때 — GPU는 냄비가 수천 개인 주방입니다', size: 18,
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '성능',
      title: '대역폭과 지연 — 수도관 비유',
      visual: '굵은 관 / 긴 관 대비 도식 + 구분 표',
    });
    table(s, {
      y: 2.3,
      head: ['말', '뜻', '수도관 비유'],
      colW: [3.2, 5.2, 3.37],
      rowH: 0.66,
      rows: [
        ['대역폭 (bandwidth)', '한 번에 얼마나 많이 보내는가', '관의 굵기'],
        ['지연 (latency)', '보내기 시작해서 도착까지 얼마나 걸리는가', '물이 나오기까지의 시간'],
      ],
    });
    note(s, {
      y: 4.2,
      text: '굵은 관은 물을 많이 보내지만, 관이 길면 첫 물이 나오는 데는 오래 걸립니다. 둘은 다른 이야기입니다.',
      tone: 'blue',
    });
    box(s, { x: L.ml, y: 5.1, w: 5.6, h: 0.95, fill: C.blueSoft, border: C.blueLine, text: 'GPU가 노는 문제', sub: '대개 대역폭 문제', size: 17 });
    box(s, { x: L.ml + 6.17, y: 5.1, w: 5.6, h: 0.95, fill: C.bg, border: C.line, text: '응답이 느린 문제', sub: '대개 지연 문제', size: 17 });
    note(s, {
      y: 6.2,
      text: '단위는 GB/s, TB/s를 씁니다. 1일차의 바이트 단위가 여기서 다시 나옵니다.',
      tone: 'green', label: '연결',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '소프트웨어',
      title: '드라이버와 펌웨어',
      lead: '오늘 “버전이 안 맞아서 안 된다”는 이야기가 계속 나옵니다. 그 주인공들입니다.',
      visual: '부탁이 내려가는 4층 스택 도식',
    });
    layerStack(s, {
      x: 3.2, y: 2.5, w: 6.9,
      layers: [
        { label: '애플리케이션 (AI 프로그램)', fill: C.blueSoft, border: C.blueLine, h: 0.6, size: 14 },
        { label: '드라이버 — 운영체제가 부품을 다루는 방법', fill: C.blue, color: C.white, h: 0.65, size: 14 },
        { label: '펌웨어 — 부품 자체에 들어 있는 작은 소프트웨어', fill: C.navy, color: C.white, h: 0.65, size: 14 },
        { label: 'GPU 하드웨어', fill: C.bg, border: C.line, h: 0.6, size: 14 },
      ],
      gap: 0.1,
    });
    note(s, {
      y: 5.4,
      text: '프린터를 사면 드라이버를 깔죠. 그것과 같습니다. 제조사가 “이렇게 다루세요”라고 알려주는 것입니다.',
      tone: 'blue',
    });
    note(s, {
      y: 6.35,
      text: '이 층들의 버전이 서로 맞아야 합니다. 오늘 사고의 대부분이 여기서 납니다.',
      tone: 'red', label: '핵심',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '전력',
      title: 'W와 kW — 밥솥으로 감 잡기',
      lead: 'W(와트)는 전기를 쓰는 속도입니다. 1kW = 1,000W.',
      visual: '기기별 소비 전력 표 (밥솥 몇 대분으로 환산)',
    });
    table(s, {
      y: 2.4,
      head: ['기기', '소비 전력', '전기밥솥으로 치면'],
      colW: [4.0, 3.5, 4.27],
      rowH: 0.5,
      rows: [
        ['LED 전구', '10 W', '0.01 대'],
        ['노트북', '60 W', '0.06 대'],
        ['전기밥솥', '1,000 W (1 kW)', '1 대'],
        ['일반 서버 1대', '500 W', '0.5 대'],
        [{ text: 'GPU 1장', options: { color: C.blue } }, { text: '300 ~ 700 W', options: { color: C.blue } }, { text: '약 0.5 대', options: { color: C.blue } }],
        [{ text: 'GPU 서버 1대', options: { color: C.blueMid } }, { text: '5,000 W 이상', options: { color: C.blueMid } }, { text: '5 대', options: { color: C.blueMid } }],
        [{ text: 'GPU 랙 1개', options: { color: C.red } }, { text: '40,000 ~ 120,000 W', options: { color: C.red } }, { text: '40 ~ 120 대', options: { color: C.red, bold: true } }],
      ],
    });
    note(s, {
      y: 6.35,
      text: 'GPU 랙 하나가 전기밥솥 100대를 동시에 켜 놓은 것과 비슷합니다. 그 전기가 전부 열로 나옵니다.',
      tone: 'red', label: '감각',
    });
    speak(s, '오늘 냉각 이야기가 왜 그렇게 중요한지 이 표 하나로 설명됩니다. 전기를 많이 먹는다는 건 열을 그만큼 낸다는 뜻입니다.');
  }

  terms(pres, f, [
    ['SM', 'GPU 안의 연산 블록. GPU 하나에 수십~백 개'],
    ['CUDA', '엔비디아 GPU에 계산을 시키는 프로그래밍 방식'],
    ['텐서 코어', '행렬 곱셈 전용 계산기'],
    ['HBM', 'GPU 옆에 붙은 아주 빠른 메모리'],
    ['NVLink', 'GPU끼리 직접 연결하는 고속 통로'],
    ['스로틀링', '너무 뜨거워서 성능을 스스로 낮추는 것'],
    ['ECC', '메모리 오류를 자동으로 잡아내고 고치는 기능'],
    ['Xid', '엔비디아 GPU가 문제를 알릴 때 남기는 오류 번호'],
    ['클러스터', '여러 대를 묶어 한 덩어리처럼 쓰는 것'],
  ]);

  close(pres, f, '오늘은 마지막 날입니다.\n뒤쪽에 7일 전체를 한 줄로 잇는 정리가 있습니다.');
}

const BUILDERS = { 1: day1, 2: day2, 3: day3, 4: day4, 5: day5, 6: day6, 7: day7 };

/** 해당 일차의 0부 슬라이드를 덱에 추가한다. */
export function part0(day, pres, f) {
  const fn = BUILDERS[day];
  if (!fn) throw new Error(`0부 정의 없음: ${day}일차`);
  fn(pres, f);
}
