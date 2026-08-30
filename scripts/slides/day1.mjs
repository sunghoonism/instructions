/**
 * 1일차 (9/3) — 컴퓨터 시스템 및 OS 기초 + 데이터센터 아키텍처
 * 원본: src/content/posts/2026-09-day1-computer-system-and-os.md
 */
import {
  C, F, L,
  createDeck, titleSlide, agendaSlide, divider, content, callout, closing,
  bullets, table, code, note, box, arrow, connect, flow, layerStack, speak,
} from './theme.mjs';
import { part0 } from './part0.mjs';

const COURSE = '데이터센터 서버·네트워크 엔지니어 기초 과정';
const FOOT = '1일차 · 컴퓨터 시스템 및 OS 기초';

export const meta = {
  day: 1,
  date: '2026-09-03',
  file: '260903_데이터센터-서버네트워크-기초_1일차.pptx',
  title: '컴퓨터 시스템과 운영체제, 그리고 데이터센터',
};

export function build() {
  const pres = createDeck({ title: `${COURSE} 1일차`, subject: meta.title });
  const f = { footerLabel: FOOT };

  /* ══ 표지 · 목차 · 오프닝 ══════════════════════ */
  titleSlide(pres, {
    course: COURSE,
    day: '1일차',
    title: '컴퓨터 시스템과 운영체제,\n그리고 데이터센터',
    subtitle: '서버 한 대 안에서 벌어지는 일에서 시작해,\n그것을 수천 대 모아둔 곳까지',
    date: '2026. 9. 3.(목) 19:00 – 22:00',
  });

  agendaSlide(pres, {
    ...f,
    chapters: [
      { title: '컴퓨터 시스템의 이해', desc: 'CPU · 메모리 계층 · 저장장치 · PCIe' },
      { title: '운영체제 기본 원리', desc: '커널 · 프로세스 · 스케줄링 · 가상 메모리' },
      { title: '데이터센터 아키텍처', desc: '티어 · 전력 · 냉각 · 네트워크 토폴로지' },
    ],
  });

  /* ══ 0부 — 개념·용어 (기초 과정용) ═════════════ */
  part0(1, pres, f);

  callout(pres, {
    ...f,
    kicker: '이 과정이 답하려는 것',
    text: '“지금 이 서버가 왜 느린가?”\n“지금 이 서버가 왜 죽었는가?”',
    sub: '두 질문 모두 하드웨어 → 운영체제 → 애플리케이션으로 이어지는 층위 중\n어디에서 병목이나 고장이 났는지를 찾는 일입니다. 그래서 층위를 아래에서부터 훑고 시작합니다.',
    visual: '두 문장 강조',
  });

  /* ══ Ⅰ. 컴퓨터 시스템의 이해 ═══════════════════ */
  divider(pres, {
    no: 1,
    title: '컴퓨터 시스템의 이해',
    desc: '서버 한 대 안에서 명령 하나가 처리되는 과정',
    items: ['CPU 구조와 코어', '메모리 계층과 속도 차이', 'HDD · SSD · NVMe', 'PCIe 레인'],
  });

  // — 명령 처리 사이클
  {
    const s = content(pres, {
      ...f, kicker: 'CPU',
      title: '명령 하나가 처리되는 과정',
      lead: 'a = b + c 한 줄이 실행될 때 CPU 안에서는 네 단계가 반복됩니다.',
      visual: '4단계 가로 흐름도 (Fetch → Decode → Execute → Write-back)',
    });
    flow(s, {
      x: L.ml, y: 2.35, w: L.cw, h: 1.05,
      items: [
        { text: 'Fetch', sub: '명령 가져오기' },
        { text: 'Decode', sub: '명령 해석' },
        { text: 'Execute', sub: '연산 수행' },
        { text: 'Write-back', sub: '결과 저장' },
      ],
      size: 17,
    });
    note(s, {
      y: 3.95,
      text: '이 사이클이 초당 수십억 번 돕니다. 3GHz CPU라면 클럭이 초당 30억 번 뛴다는 뜻입니다.',
      tone: 'blue', label: '규모',
    });
    bullets(s, [
      { text: '클럭(GHz) — 초당 사이클 수', bold: true },
      { text: 'IPC — 한 사이클에 처리하는 명령 수', bold: true },
      '실제 성능 ≈ 클럭 × IPC × 코어 수',
    ], { y: 4.95, size: 16 });
    speak(s, '클럭만 보고 빠르다고 판단하면 안 된다는 점을 여기서 미리 깔아둡니다.');
  }

  // — 클럭 오해
  {
    const s = content(pres, {
      ...f, kicker: 'CPU',
      title: '“클럭이 높으면 빠르다”는 반만 맞습니다',
      visual: '데스크톱 CPU vs 서버 CPU 2단 비교 카드',
    });
    box(s, {
      x: L.ml, y: 2.15, w: 5.6, h: 2.5, fill: C.bg, border: C.line,
      text: '', color: C.navy,
    });
    box(s, {
      x: L.ml + 6.17, y: 2.15, w: 5.6, h: 2.5, fill: C.blueSoft, border: C.blueLine,
      text: '', color: C.navy,
    });
    s.addText('데스크톱 CPU', {
      isTextBox: true, x: L.ml + 0.3, y: 2.4, w: 5, h: 0.4,
      fontFace: F.head, fontSize: 18, color: C.navy, margin: 0,
    });
    s.addText('서버 CPU', {
      isTextBox: true, x: L.ml + 6.47, y: 2.4, w: 5, h: 0.4,
      fontFace: F.head, fontSize: 18, color: C.blueMid, margin: 0,
    });
    bullets(s, ['8 ~ 16 코어', '높은 클럭 (5GHz 대)', '한 작업을 빨리 끝내는 데 유리'],
      { x: L.ml + 0.3, y: 2.95, w: 5.0, h: 1.6, size: 15 });
    bullets(s, ['32 ~ 128 코어', '낮은 클럭 (2~3GHz 대)', '많은 요청을 동시에 받는 데 유리'],
      { x: L.ml + 6.47, y: 2.95, w: 5.0, h: 1.6, size: 15 });
    note(s, {
      y: 4.95,
      text: '웹 서버 한 대가 초당 수천 개 요청을 받는다면, 코어가 많은 쪽이 유리합니다. 서버는 처리량(throughput)이 응답 속도(latency)보다 중요한 경우가 많습니다.',
      tone: 'green', label: '요점',
    });
  }

  // — 메모리 계층 (도식)
  {
    const s = content(pres, {
      ...f, kicker: '메모리 계층',
      title: '컴퓨터에서 가장 중요한 숫자 (1/2)',
      lead: '저장 장치들의 접근 속도 차이. 정확한 값보다 자릿수 차이가 중요합니다.',
      visual: '역피라미드 계층 도식 (레지스터 → HDD), 폭이 넓어질수록 느리고 큼',
    });
    const rows = [
      ['레지스터', '1 사이클 미만', C.navy, C.white],
      ['L1 캐시', '~1 ns', '0B3D6B', C.white],
      ['L2 캐시', '~4 ns', C.blueMid, C.white],
      ['L3 캐시', '~10–30 ns', C.blue, C.white],
      ['DRAM (메인 메모리)', '~80–100 ns', '5FB3E4', C.navy],
      ['NVMe SSD', '~10–100 μs', 'A6D4F2', C.navy],
      ['SATA SSD', '~100 μs', 'CDE7F8', C.navy],
      ['HDD', '~5–10 ms', C.blueSoft, C.navy],
    ];
    let y = 2.2;
    rows.forEach((r, i) => {
      const w = 4.2 + i * 0.82;
      const x = L.ml + 0.3;
      s.addShape('rect', {
        x, y, w, h: 0.44,
        fill: { color: r[2] }, line: { color: C.white, width: 1 },
      });
      s.addText(r[0], {
        isTextBox: true, x: x + 0.16, y, w: w - 0.3, h: 0.44,
        fontFace: F.head, fontSize: 13, color: r[3], valign: 'middle', margin: 0,
      });
      s.addText(r[1], {
        isTextBox: true, x: x + w + 0.16, y, w: 2.4, h: 0.44,
        fontFace: F.body, fontSize: 13, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.5;
    });
    s.addText('빠 름', {
      isTextBox: true, x: 12.1, y: 2.2, w: 1.0, h: 0.4,
      fontFace: F.head, fontSize: 12, color: C.blueMid, align: 'center', margin: 0,
    });
    s.addText('느 림', {
      isTextBox: true, x: 12.1, y: 5.9, w: 1.0, h: 0.4,
      fontFace: F.head, fontSize: 12, color: C.gray, align: 'center', margin: 0,
    });
    arrow(s, { x: 12.6, y: 2.66, len: 3.2, dir: 'down', color: C.grayLt });
  }

  // — 메모리 계층 (해석)
  {
    const s = content(pres, {
      ...f, kicker: '메모리 계층',
      title: '이 표를 익혀 두면 성능 문제의 절반이 설명됩니다 (2/2)',
      visual: '두 개의 배수 비교 카드 + 결론 박스',
    });
    box(s, {
      x: L.ml, y: 2.2, w: 5.6, h: 1.75, fill: C.blueSoft, border: C.blueLine,
      text: 'DRAM ↔ NVMe', sub: '약 1,000배 차이', size: 20,
    });
    box(s, {
      x: L.ml + 6.17, y: 2.2, w: 5.6, h: 1.75, fill: C.amberSoft, border: 'EBD4A8',
      text: 'DRAM ↔ HDD', sub: '약 100,000배 차이', size: 20, color: C.amber,
    });
    bullets(s, [
      { text: '“메모리가 부족해 스왑을 쓰기 시작했다” = “서버가 죽은 것처럼 느려졌다”', bold: true },
      '데이터베이스가 인덱스를 메모리에 올리려 애쓰는 이유',
      'CPU가 DRAM을 기다리는 100ns = 3GHz 기준 약 300 사이클을 버리는 것',
    ], { y: 4.35, size: 16 });
    note(s, {
      y: 5.95,
      text: '그래서 최근에 쓴 데이터를 가까운 곳에 복사해 둡니다. 이게 캐시입니다.',
      tone: 'green', label: '요점',
    });
  }

  // — 지역성
  {
    const s = content(pres, {
      ...f, kicker: '메모리 계층',
      title: '캐시가 통하는 이유 — 지역성(Locality)',
      visual: '시간 지역성 / 공간 지역성 2단 카드',
    });
    box(s, { x: L.ml, y: 2.3, w: 5.6, h: 2.1, fill: C.white, border: C.blueLine, text: '' });
    box(s, { x: L.ml + 6.17, y: 2.3, w: 5.6, h: 2.1, fill: C.white, border: C.blueLine, text: '' });
    s.addText('시간 지역성', {
      isTextBox: true, x: L.ml + 0.35, y: 2.6, w: 5, h: 0.4,
      fontFace: F.head, fontSize: 19, color: C.navy, margin: 0,
    });
    s.addText('방금 쓴 데이터는\n곧 또 쓸 가능성이 높다', {
      isTextBox: true, x: L.ml + 0.35, y: 3.15, w: 5, h: 1.0,
      fontFace: F.body, fontSize: 15, color: C.gray, lineSpacingMultiple: 1.3, margin: 0,
    });
    s.addText('공간 지역성', {
      isTextBox: true, x: L.ml + 6.52, y: 2.6, w: 5, h: 0.4,
      fontFace: F.head, fontSize: 19, color: C.navy, margin: 0,
    });
    s.addText('방금 쓴 데이터 옆의 데이터도\n곧 쓸 가능성이 높다', {
      isTextBox: true, x: L.ml + 6.52, y: 3.15, w: 5, h: 1.0,
      fontFace: F.body, fontSize: 15, color: C.gray, lineSpacingMultiple: 1.3, margin: 0,
    });
    note(s, {
      y: 4.85,
      text: '이 두 가정이 맞기 때문에 작은 캐시로도 큰 효과가 납니다. 반대로 지역성이 없는 접근 패턴(예: 거대한 배열을 무작위로 읽기)은 캐시가 무력해져 성능이 급락합니다.',
      tone: 'blue',
    });
  }

  // — HDD
  {
    const s = content(pres, {
      ...f, kicker: '저장장치',
      title: 'HDD — 물리적으로 움직이는 부품이 있다',
      visual: '원판 + 헤드 개념도 (원 + 팔 도형)',
    });
    s.addShape('ellipse', {
      x: 1.6, y: 2.4, w: 3.2, h: 3.2,
      fill: { color: C.bg }, line: { color: C.line, width: 1.5 },
    });
    s.addShape('ellipse', {
      x: 2.85, y: 3.65, w: 0.7, h: 0.7,
      fill: { color: C.navy }, line: { type: 'none' },
    });
    connect(s, 4.55, 2.75, 3.15, 3.8, { color: C.blue, width: 5, arrow: true });
    s.addText('플래터 (자기 원판)', {
      isTextBox: true, x: 1.3, y: 5.75, w: 3.8, h: 0.3,
      fontFace: F.body, fontSize: 12, color: C.gray, align: 'center', margin: 0,
    });
    s.addText('헤드', {
      isTextBox: true, x: 4.6, y: 2.55, w: 1.0, h: 0.3,
      fontFace: F.head, fontSize: 12, color: C.blue, margin: 0,
    });
    bullets(s, [
      { text: '탐색 시간(seek time)이 발생한다', bold: true },
      '헤드를 원하는 위치로 물리적으로 움직여야 함',
      '순차 읽기는 그럭저럭, 랜덤 읽기는 형편없음',
      '용량당 단가가 낮아 대용량 아카이브에는 여전히 쓰임',
    ], { x: 5.9, y: 2.6, w: 5.9, size: 16 });
  }

  // — SSD와 SATA 병목
  {
    const s = content(pres, {
      ...f, kicker: '저장장치',
      title: 'SSD는 빨라졌는데, 통로가 좁았다',
      lead: '초기 SSD는 HDD용으로 만들어진 SATA 인터페이스를 그대로 썼습니다.',
      visual: '넓은 저장소 → 좁은 통로 → 호스트 병목 도식',
    });
    box(s, { x: L.ml, y: 2.7, w: 3.2, h: 1.6, fill: C.blueSoft, border: C.blueLine, text: 'SSD', sub: '매우 빠름', size: 18 });
    s.addShape('rect', {
      x: L.ml + 3.5, y: 3.28, w: 3.0, h: 0.44,
      fill: { color: C.amberSoft }, line: { color: 'EBD4A8', width: 1 },
    });
    s.addText('SATA 6Gbps · 큐 1개', {
      isTextBox: true, x: L.ml + 3.5, y: 3.28, w: 3.0, h: 0.44,
      fontFace: F.head, fontSize: 12.5, color: C.amber, align: 'center', valign: 'middle', margin: 0,
    });
    s.addText('병목', {
      isTextBox: true, x: L.ml + 3.5, y: 2.86, w: 3.0, h: 0.3,
      fontFace: F.head, fontSize: 12, color: C.amber, align: 'center', margin: 0,
    });
    box(s, { x: L.ml + 6.8, y: 2.7, w: 3.2, h: 1.6, fill: C.bg, border: C.line, text: '호스트', sub: '기다림', size: 18 });
    note(s, {
      y: 4.75,
      text: 'SATA는 회전 디스크를 전제로 설계된 프로토콜입니다. 명령 큐가 하나(깊이 32)뿐이고 대역폭도 6Gbps에서 막힙니다. 저장장치가 아무리 빨라도 통로가 좁으면 소용이 없습니다.',
      tone: 'amber', label: '핵심',
    });
  }

  // — NVMe 표
  {
    const s = content(pres, {
      ...f, kicker: '저장장치',
      title: 'NVMe — 통로 자체를 바꿨다',
      visual: 'SATA vs NVMe 비교 표 + 큐 개수 강조',
    });
    table(s, {
      y: 2.25,
      head: ['항목', 'SATA SSD', 'NVMe SSD'],
      colW: [3.0, 4.385, 4.385],
      rowH: 0.55,
      rows: [
        ['인터페이스', 'SATA 6Gbps', 'PCIe 레인 직결'],
        ['명령 큐', '1개 × 깊이 32', '최대 64K개 × 깊이 64K'],
        ['대역폭', '약 550 MB/s', '수 GB/s ~ 수십 GB/s'],
        ['프로토콜 설계', '회전 디스크 전제', '플래시 전제로 재설계'],
      ],
    });
    note(s, {
      y: 5.1,
      text: '큐가 많다는 건 여러 코어가 동시에 I/O를 밀어 넣을 수 있다는 뜻입니다. 멀티코어 서버에서 이 차이가 특히 크게 납니다.',
      tone: 'green', label: '요점',
    });
  }

  // — PCIe 개념
  {
    const s = content(pres, {
      ...f, kicker: 'PCIe',
      title: 'PCIe — CPU와 주변 장치를 잇는 고속 통로',
      lead: '레인(lane)이라는 단위로 묶어서 씁니다. x1, x4, x8, x16.',
      visual: 'CPU 중심 방사형 연결도 (GPU / NVMe / NIC)',
    });
    box(s, { x: 5.6, y: 3.5, w: 2.1, h: 0.95, fill: C.navy, border: null, text: 'CPU', color: C.white, size: 18 });
    const peers = [
      { x: 1.5, y: 2.2, t: 'GPU', sub: 'x16' },
      { x: 5.6, y: 2.0, t: 'NVMe SSD', sub: 'x4' },
      { x: 9.7, y: 2.2, t: '네트워크 카드', sub: 'x8 ~ x16' },
    ];
    peers.forEach((p) => {
      box(s, { x: p.x, y: p.y, w: 2.1, h: 0.95, fill: C.blueSoft, border: C.blueLine, text: p.t, sub: p.sub, size: 14 });
      connect(s, p.x + 1.05, p.y + 0.95, 6.65, 3.5, { width: 2 });
    });
    bullets(s, [
      '레인 수가 곧 대역폭 — x16은 x4의 네 배',
      '서버 CPU가 제공하는 레인은 유한하다 (모델에 따라 64~128)',
    ], { y: 5.0, size: 16 });
  }

  // — PCIe 대역폭 표
  {
    const s = content(pres, {
      ...f, kicker: 'PCIe',
      title: '세대별 대역폭 (한 방향 기준)',
      visual: '세대 × 레인 폭 표',
    });
    table(s, {
      y: 2.3,
      head: ['세대', 'x4', 'x16'],
      colW: [3.923, 3.923, 3.924],
      rowH: 0.6,
      rows: [
        ['PCIe 3.0', '약 4 GB/s', '약 16 GB/s'],
        ['PCIe 4.0', '약 8 GB/s', '약 32 GB/s'],
        ['PCIe 5.0', '약 16 GB/s', '약 64 GB/s'],
      ],
    });
    note(s, {
      y: 5.0,
      text: '세대가 올라갈 때마다 레인당 대역폭이 두 배가 됩니다. 같은 x16이라도 3.0과 5.0은 네 배 차이입니다.',
      tone: 'blue',
    });
  }

  // — 레인은 유한하다
  {
    const s = content(pres, {
      ...f, kicker: 'PCIe',
      title: '레인은 유한하고, 장치들이 나눠 쓴다',
      lead: 'GPU 8장을 꽂으면 그것만으로 128레인입니다.',
      visual: '레인 소모량 누적 막대 + 부족 경고',
    });
    const items = [
      ['GPU 8장', 128, C.blue],
      ['NVMe SSD 4개', 16, '5FB3E4'],
      ['100GbE NIC 2장', 32, 'A6D4F2'],
    ];
    let y = 2.5;
    items.forEach(([label, lanes, color]) => {
      s.addText(label, {
        isTextBox: true, x: L.ml, y, w: 3.0, h: 0.5,
        fontFace: F.head, fontSize: 15, color: C.navy, valign: 'middle', margin: 0,
      });
      s.addShape('rect', {
        x: L.ml + 3.1, y: y + 0.09, w: (lanes / 176) * 6.6, h: 0.32,
        fill: { color }, line: { type: 'none' },
      });
      s.addText(`${lanes} 레인`, {
        isTextBox: true, x: L.ml + 3.1 + (lanes / 176) * 6.6 + 0.12, y, w: 1.6, h: 0.5,
        fontFace: F.body, fontSize: 13, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.62;
    });
    s.addShape('line', { x: L.ml + 3.1, y: y + 0.05, w: 6.6, h: 0, line: { color: C.line, width: 1 } });
    s.addText('합계 176 레인 — CPU 하나로는 부족', {
      isTextBox: true, x: L.ml + 3.1, y: y + 0.15, w: 7.0, h: 0.4,
      fontFace: F.head, fontSize: 15, color: C.red, margin: 0,
    });
    bullets(s, [
      '2소켓 구성으로 레인을 두 배로',
      'PCIe 스위치로 레인을 분기',
      'GPU 직결 인터커넥트(NVLink)로 CPU를 우회',
    ], { y: 5.15, size: 16 });
    note(s, { y: 6.2, text: '7일차 GPU 인프라 시간에 이 이야기가 다시 나옵니다.', tone: 'blue', label: '예고' });
  }

  callout(pres, {
    ...f,
    kicker: 'Ⅰ장 정리',
    text: '빠른 것은 작고 비싸고, 큰 것은 느리고 싸다.',
    sub: '캐시도, NVMe도, PCIe 레인 배분도 결국 이 제약 안에서\n무엇을 어디에 둘 것인가를 정하는 문제입니다.',
  });

  /* ══ Ⅱ. 운영체제 기본 원리 ═════════════════════ */
  divider(pres, {
    no: 2,
    title: '운영체제 기본 원리',
    desc: '여러 프로그램이 하나의 하드웨어를 안전하게 나눠 쓰게 만드는 법',
    items: ['커널과 사용자 공간', '프로세스 · 스레드 · 컨텍스트 스위칭', '스케줄링', '가상 메모리와 파일 시스템'],
  });

  // — 커널
  {
    const s = content(pres, {
      ...f, kicker: '커널',
      title: '운영체제의 핵심은 커널이다',
      visual: '커널 공간 / 사용자 공간 2층 구조도',
    });
    layerStack(s, {
      x: 2.6, y: 2.4, w: 8.1,
      layers: [
        { label: '응용 프로그램 (nginx, python, bash …)', fill: C.white, border: C.line, h: 0.6 },
        { label: '사용자 공간 (User space)', fill: C.blueSoft, border: C.blueLine, h: 0.5, color: C.blueMid },
        { label: '시스템 콜 인터페이스', fill: C.blue, color: C.white, h: 0.5 },
        { label: '커널 (Kernel) — 프로세스 · 메모리 · 파일 · 네트워크 · 드라이버', fill: C.navy, color: C.white, h: 0.72 },
        { label: '하드웨어 (CPU · 메모리 · 디스크 · NIC)', fill: C.bg, border: C.line, h: 0.6 },
      ],
      gap: 0.08,
    });
    note(s, {
      y: 5.8,
      text: '커널이 하는 일을 한 문장으로 줄이면 — 여러 프로그램이 하나의 하드웨어를 안전하게 나눠 쓰게 만든다.',
      tone: 'green', label: '요점',
    });
  }

  // — 시스템 콜
  {
    const s = content(pres, {
      ...f, kicker: '커널',
      title: '사용자 프로그램이 파일을 읽는 과정',
      lead: '사용자 공간은 하드웨어에 직접 접근할 수 없습니다. 커널에게 부탁해야 합니다.',
      visual: '시스템 콜 왕복 흐름도 (4단계)',
    });
    flow(s, {
      x: L.ml, y: 2.5, w: L.cw, h: 1.1,
      items: [
        { text: '프로그램', sub: 'open("/etc/hosts")' },
        { text: '시스템 콜', sub: '커널로 전환' },
        { text: '커널', sub: '권한 확인 → 디스크 읽기' },
        { text: '프로그램', sub: '파일 내용 획득' },
      ],
      size: 15,
    });
    code(s, {
      y: 4.1,
      lines: [
        'strace -c ls                  # ls 가 어떤 시스템 콜을 몇 번 호출하는지 요약',
        'strace -e trace=openat ls     # 파일 열기만 추적',
      ],
      caption: '리눅스에서 시스템 콜을 실제로 관찰하는 방법',
    });
    note(s, {
      y: 5.65,
      text: '이 경계선이 왜 중요한가 — 6일차에 다룰 컨테이너가 정확히 이 구조 위에 만들어집니다. 커널을 공유하면서 사용자 공간만 분리한 것이 컨테이너입니다.',
      tone: 'blue', label: '예고',
    });
  }

  // — 프로세스 vs 스레드
  {
    const s = content(pres, {
      ...f, kicker: '프로세스',
      title: '프로세스와 스레드',
      visual: '주소공간 분리(프로세스) vs 공유(스레드) 도식',
    });
    // 프로세스
    s.addText('프로세스 — 주소 공간이 독립', {
      isTextBox: true, x: L.ml, y: 2.15, w: 5.6, h: 0.34,
      fontFace: F.head, fontSize: 15, color: C.navy, margin: 0,
    });
    [0, 1].forEach((i) => {
      s.addShape('roundRect', {
        x: L.ml + i * 2.9, y: 2.6, w: 2.6, h: 1.5, rectRadius: 0.06,
        fill: { color: C.blueSoft }, line: { color: C.blueLine, width: 1 },
      });
      s.addText(`프로세스 ${i + 1}\n독립 메모리`, {
        isTextBox: true, x: L.ml + i * 2.9, y: 2.6, w: 2.6, h: 1.5,
        fontFace: F.body, fontSize: 13, color: C.navy, align: 'center', valign: 'middle',
        lineSpacingMultiple: 1.3, margin: 0,
      });
    });
    // 스레드
    s.addText('스레드 — 주소 공간을 공유', {
      isTextBox: true, x: L.ml + 6.17, y: 2.15, w: 5.6, h: 0.34,
      fontFace: F.head, fontSize: 15, color: C.navy, margin: 0,
    });
    s.addShape('roundRect', {
      x: L.ml + 6.17, y: 2.6, w: 5.6, h: 1.5, rectRadius: 0.06,
      fill: { color: C.bg }, line: { color: C.line, width: 1 },
    });
    s.addText('하나의 프로세스 (공유 메모리)', {
      isTextBox: true, x: L.ml + 6.27, y: 3.62, w: 5.4, h: 0.36,
      fontFace: F.body, fontSize: 12, color: C.gray, align: 'center', margin: 0,
    });
    [0, 1, 2].forEach((i) => {
      s.addShape('roundRect', {
        x: L.ml + 6.4 + i * 1.78, y: 2.82, w: 1.55, h: 0.72, rectRadius: 0.05,
        fill: { color: C.blue }, line: { type: 'none' },
      });
      s.addText(`스레드 ${i + 1}`, {
        isTextBox: true, x: L.ml + 6.4 + i * 1.78, y: 2.82, w: 1.55, h: 0.72,
        fontFace: F.head, fontSize: 12, color: C.white, align: 'center', valign: 'middle', margin: 0,
      });
    });
    table(s, {
      y: 4.4,
      head: ['구분', '프로세스', '스레드'],
      colW: [2.6, 4.585, 4.585],
      rowH: 0.42,
      rows: [
        ['생성 비용', '큼', '작음'],
        ['통신 비용', '큼 (IPC 필요)', '작음 (메모리 공유)'],
        ['격리', '강함', '약함 — 하나가 죽으면 전체 위험'],
      ],
    });
  }

  // — 컨텍스트 스위칭
  {
    const s = content(pres, {
      ...f, kicker: '프로세스',
      title: '컨텍스트 스위칭은 공짜가 아니다',
      lead: 'CPU 코어 하나는 한 순간에 하나의 실행 흐름만 처리합니다.',
      visual: '전환 4단계 세로 목록 + 비용 강조',
    });
    const steps = [
      ['현재 프로세스의 레지스터 상태 저장', false],
      ['다음 프로세스의 레지스터 상태 복원', false],
      ['메모리 매핑(페이지 테이블) 교체', true],
      ['캐시와 TLB 무효화 → 성능이 잠시 떨어짐', true],
    ];
    let y = 2.5;
    steps.forEach(([t, costly], i) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: 0.44, h: 0.44, rectRadius: 0.09,
        fill: { color: costly ? C.amber : C.blueSoft }, line: { type: 'none' },
      });
      s.addText(String(i + 1), {
        isTextBox: true, x: L.ml, y, w: 0.44, h: 0.44,
        fontFace: F.head, fontSize: 13, color: costly ? C.white : C.blueMid,
        align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(t, {
        isTextBox: true, x: L.ml + 0.62, y, w: 8.6, h: 0.44,
        fontFace: costly ? F.head : F.body, fontSize: 16,
        color: costly ? C.navy : C.ink, valign: 'middle', margin: 0,
      });
      if (costly) {
        s.addText('← 진짜 비용', {
          isTextBox: true, x: L.ml + 9.3, y, w: 2.2, h: 0.44,
          fontFace: F.body, fontSize: 12.5, color: C.amber, valign: 'middle', margin: 0,
        });
      }
      y += 0.56;
    });
    note(s, {
      y: 4.95,
      text: '전환이 과도하면 CPU 사용률은 높은데 실제 일은 안 되는 상태가 됩니다.',
      tone: 'amber', label: '증상',
    });
    code(s, {
      y: 5.75,
      lines: ['vmstat 1        # cs 열이 초당 컨텍스트 스위칭 횟수', 'pidstat -w 1    # 프로세스별 전환 횟수'],
    });
  }

  // — 스케줄링
  {
    const s = content(pres, {
      ...f, kicker: '스케줄링',
      title: '한정된 CPU를 나누는 규칙',
      visual: '알고리즘 4종 카드 + 단점 병기',
    });
    const algos = [
      ['FCFS', '선착순', '앞에 긴 작업이 있으면 뒤가 다 밀림'],
      ['SJF', '짧은 작업 우선', '긴 작업이 영원히 밀릴 수 있음'],
      ['Round Robin', '정해진 시간씩 번갈아', '응답성이 좋음'],
      ['우선순위', '중요한 작업 먼저', '낮은 우선순위가 굶음(starvation)'],
    ];
    algos.forEach((a, i) => {
      const x = L.ml + (i % 2) * 6.17;
      const y = 2.3 + Math.floor(i / 2) * 1.45;
      s.addShape('roundRect', {
        x, y, w: 5.6, h: 1.2, rectRadius: 0.06,
        fill: { color: C.white }, line: { color: C.line, width: 1 },
      });
      s.addText(a[0], {
        isTextBox: true, x: x + 0.28, y: y + 0.16, w: 5.0, h: 0.34,
        fontFace: F.head, fontSize: 17, color: C.blueMid, margin: 0,
      });
      s.addText(a[1], {
        isTextBox: true, x: x + 0.28, y: y + 0.52, w: 5.0, h: 0.28,
        fontFace: F.body, fontSize: 14, color: C.navy, margin: 0,
      });
      s.addText(a[2], {
        isTextBox: true, x: x + 0.28, y: y + 0.8, w: 5.0, h: 0.3,
        fontFace: F.body, fontSize: 12.5, color: C.gray, margin: 0,
      });
    });
    bullets(s, [
      { text: '리눅스는 오랫동안 CFS를 썼고, 최근 커널은 EEVDF로 대체', bold: true },
      '이름 그대로 “공평하게” 나누는 것이 목표',
    ], { y: 5.4, size: 15.5 });
    code(s, {
      y: 6.15,
      lines: ['nice -n 10 ./batch-job.sh    # 우선순위를 낮춰 실행 (-20 ~ 19, 클수록 양보)'],
    });
  }

  // — 가상 메모리
  {
    const s = content(pres, {
      ...f, kicker: '가상 메모리',
      title: '모든 프로세스가 메모리를 독차지한다고 믿게 만들기',
      visual: '가상 주소 → MMU → 물리 메모리 매핑 도식',
    });
    box(s, { x: L.ml, y: 2.55, w: 3.1, h: 1.5, fill: C.blueSoft, border: C.blueLine, text: '프로세스 A', sub: '가상 주소 0x0000…', size: 15 });
    box(s, { x: L.ml, y: 4.25, w: 3.1, h: 1.5, fill: C.blueSoft, border: C.blueLine, text: '프로세스 B', sub: '가상 주소 0x0000…', size: 15 });
    box(s, { x: 5.2, y: 3.4, w: 2.4, h: 1.5, fill: C.navy, border: null, text: 'MMU', sub: '주소 변환', color: C.white, size: 17 });
    box(s, { x: 8.6, y: 2.9, w: 3.9, h: 2.5, fill: C.bg, border: C.line, text: '물리 메모리', sub: '실제 RAM', size: 16 });
    arrow(s, { x: 3.95, y: 3.3, len: 1.15, dir: 'right' });
    arrow(s, { x: 3.95, y: 5.0, len: 1.15, dir: 'right' });
    arrow(s, { x: 7.75, y: 4.15, len: 0.7, dir: 'right' });
    bullets(s, [
      { text: '격리 — 남의 메모리를 볼 수 없다', bold: true },
      { text: '과할당 — 물리 메모리보다 큰 주소 공간을 쓸 수 있다', bold: true },
      { text: '공유 — 같은 라이브러리를 물리적으로 한 벌만 두고 공유', bold: true },
    ], { y: 5.95, size: 15 });
  }

  // — 스와핑
  {
    const s = content(pres, {
      ...f, kicker: '가상 메모리',
      title: '페이지 폴트와 스와핑',
      lead: '메모리는 페이지(보통 4KB) 단위로 관리됩니다.',
      visual: '스왑 발생 시 속도 하락 대비 도식 + 확인 명령',
    });
    flow(s, {
      x: L.ml, y: 2.35, w: L.cw, h: 0.95,
      items: [
        { text: '페이지 요청', sub: '프로그램' },
        { text: '물리 메모리에 없음', sub: '페이지 폴트' },
        { text: '디스크에서 로드', sub: '스와핑' },
        { text: '100배 느려짐', sub: 'DRAM 100ns vs NVMe 10μs', fill: C.redSoft },
      ],
      size: 14,
    });
    note(s, {
      y: 3.75,
      text: '스왑이 시작되면 100배 느린 저장소를 메모리처럼 쓰는 것입니다. 서버에서 스왑 사용률이 올라가는 건 거의 항상 나쁜 신호입니다.',
      tone: 'red', label: '경고',
    });
    code(s, {
      y: 4.85,
      lines: [
        'free -h          # 메모리와 스왑 사용량',
        'vmstat 1         # si/so 열이 초당 스왑 in/out. 0이 아니면 주의',
      ],
    });
  }

  // — 페이지 캐시
  {
    const s = content(pres, {
      ...f, kicker: '파일 시스템',
      title: '`free -h` 를 잘못 읽는 흔한 실수',
      lead: '리눅스는 한 번 읽은 파일을 페이지 캐시에 담아 둡니다.',
      visual: 'free 출력 예시 + free / available 대비 강조',
    });
    code(s, {
      y: 2.3,
      lines: [
        '$ free -h',
        '               total        used        free      shared  buff/cache   available',
        'Mem:            31Gi        8.2Gi       1.1Gi       0.3Gi        22Gi        22Gi',
        '                                          ↑                                   ↑',
        '                                    작다고 놀랄 필요 없음            봐야 할 값',
      ],
      fontSize: 13,
    });
    bullets(s, [
      '캐시로 쓰던 메모리는 필요하면 즉시 회수된다',
      { text: '봐야 할 값은 free 가 아니라 available', bold: true },
    ], { y: 4.45, size: 17 });
    table(s, {
      y: 5.35,
      head: ['파일 시스템', '성격'],
      colW: [3.2, 8.57],
      rowH: 0.37,
      rows: [
        ['ext4', '오랜 기본값. 안정적'],
        ['XFS', '대용량·고병렬에 강함. RHEL 계열 기본값'],
        ['btrfs / ZFS', '스냅샷, 체크섬, 압축 등 고급 기능'],
      ],
    });
  }

  callout(pres, {
    ...f,
    kicker: 'Ⅱ장 정리',
    text: '운영체제는 “유한한 자원을 안전하게 나누는” 하나의 일을\n프로세스 · 메모리 · 파일 세 축에서 반복한다.',
    sub: '스케줄링은 CPU를, 가상 메모리는 RAM을, 파일 시스템은 디스크를 나눕니다.\n6일차 컨테이너는 이 나눔을 한 단계 더 세분화한 것입니다.',
  });

  /* ══ Ⅲ. 데이터센터 아키텍처 ═══════════════════ */
  divider(pres, {
    no: 3,
    title: '데이터센터 아키텍처와 하드웨어',
    desc: '그런 서버를 수천 대 모아둔 건물 이야기',
    items: ['티어(Tier) 등급', '전력 — UPS · 발전기 · PDU · PUE', '냉각 — 공랭에서 수랭으로', '네트워크 — 3-Tier에서 Leaf-Spine으로'],
  });

  // — 티어
  {
    const s = content(pres, {
      ...f, kicker: '가용성',
      title: '티어(Tier) — 얼마나 안 멈추는가',
      visual: '티어 4단계 표 (가용성 · 연간 다운타임 · 특징)',
    });
    table(s, {
      y: 2.2,
      head: ['티어', '가용성', '연간 다운타임', '특징'],
      colW: [1.7, 2.0, 2.5, 5.57],
      rowH: 0.62,
      rows: [
        ['Tier I', '99.671%', '약 28.8시간', '단일 전력·냉각 경로. 이중화 없음'],
        ['Tier II', '99.741%', '약 22시간', '핵심 부품 N+1 이중화, 경로는 단일'],
        ['Tier III', '99.982%', '약 1.6시간', '다중 독립 경로. 무중단 유지보수 가능'],
        ['Tier IV', '99.995%', '약 26분', '완전 내결함성. 장애가 나도 서비스 지속'],
      ],
    });
    note(s, {
      y: 5.35,
      text: 'Tier III의 핵심 단어는 “무중단 유지보수(Concurrently Maintainable)”입니다. UPS를 교체하는 동안에도 서비스가 돌아가야 한다는 뜻입니다. 경로가 하나뿐이면 유지보수를 하려면 반드시 멈춰야 합니다.',
      tone: 'green', label: '요점',
    });
  }

  // — 전력 계통
  {
    const s = content(pres, {
      ...f, kicker: '전력',
      title: '서버는 전기를 먹고 열을 뱉는다',
      lead: '전력 계통은 대개 이렇게 이어집니다.',
      visual: '전력 계통 흐름도 (수전 → 변압기 → UPS → PDU → 랙) + 발전기 분기',
    });
    flow(s, {
      x: L.ml, y: 2.5, w: L.cw, h: 0.9,
      items: ['한전 수전', '변압기', 'UPS', 'PDU', '랙 · 서버'],
      gap: 0.34, size: 14,
    });
    box(s, {
      x: 5.55, y: 4.25, w: 2.3, h: 0.8, fill: C.amberSoft, border: 'EBD4A8',
      text: '비상 발전기', color: C.amber, size: 14,
    });
    arrow(s, { x: 6.7, y: 3.45, len: 0.8, dir: 'up', color: C.amber });
    bullets(s, [
      { text: 'UPS — 정전 시 발전기가 기동할 때까지 몇십 초를 배터리로 버팀', bold: true },
      { text: '발전기 — 장시간 정전 대비. 연료가 있는 동안 가동', bold: true },
      { text: 'PDU — 랙 단위로 전력을 분배', bold: true },
    ], { y: 5.35, size: 15 });
  }

  // — PUE
  {
    const s = content(pres, {
      ...f, kicker: '전력',
      title: 'PUE — 데이터센터의 효율 지표',
      visual: 'PUE 수식 박스 + 값별 의미 비교 막대',
    });
    box(s, {
      x: 3.2, y: 2.3, w: 6.9, h: 1.0, fill: C.navy, border: null,
      text: 'PUE = 전체 시설 전력 ÷ IT 장비 전력', color: C.white, size: 20,
    });
    const cases = [
      ['PUE 2.0', '서버 1kW + 냉각·조명 1kW', 100, C.amber],
      ['PUE 1.5', '서버 1kW + 부대설비 0.5kW', 50, C.blue],
      ['PUE 1.1', '서버 1kW + 부대설비 0.1kW', 10, C.green],
    ];
    let y = 3.85;
    cases.forEach(([label, desc, pct, color]) => {
      s.addText(label, {
        isTextBox: true, x: L.ml, y, w: 1.6, h: 0.5,
        fontFace: F.head, fontSize: 15, color: C.navy, valign: 'middle', margin: 0,
      });
      s.addShape('rect', {
        x: L.ml + 1.7, y: y + 0.11, w: 1.6, h: 0.3,
        fill: { color: C.navy }, line: { type: 'none' },
      });
      s.addShape('rect', {
        x: L.ml + 3.3, y: y + 0.11, w: (pct / 100) * 1.6, h: 0.3,
        fill: { color }, line: { type: 'none' },
      });
      s.addText(desc, {
        isTextBox: true, x: L.ml + 5.2, y, w: 6.4, h: 0.5,
        fontFace: F.body, fontSize: 13.5, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.66;
    });
    note(s, {
      y: 6.0,
      text: '최신 대형 데이터센터는 1.1~1.2 수준을 목표로 합니다. 남색 막대가 IT 장비, 색 막대가 부대설비입니다.',
      tone: 'blue',
    });
  }

  // — 냉각 (핫아일/콜드아일)
  {
    const s = content(pres, {
      ...f, kicker: '냉각',
      title: '핫 아일 / 콜드 아일',
      lead: '뜨거운 공기와 찬 공기가 섞이지 않도록 랙의 방향을 맞춰 배치합니다.',
      visual: '랙 배열 평면도 — 콜드 아일(파랑) / 핫 아일(주황) 교대 배치',
    });
    const aisleY = 2.5;
    const lanes = [
      ['콜드 아일', C.blueSoft, C.blueMid],
      ['랙', C.bg, C.navy],
      ['핫 아일', C.amberSoft, C.amber],
      ['랙', C.bg, C.navy],
      ['콜드 아일', C.blueSoft, C.blueMid],
    ];
    lanes.forEach((ln, i) => {
      const y = aisleY + i * 0.66;
      s.addShape('rect', {
        x: L.ml, y, w: L.cw, h: 0.56,
        fill: { color: ln[1] }, line: { color: C.line, width: 1 },
      });
      s.addText(ln[0], {
        isTextBox: true, x: L.ml + 0.2, y, w: 4, h: 0.56,
        fontFace: F.head, fontSize: 13.5, color: ln[2], valign: 'middle', margin: 0,
      });
      if (ln[0] === '랙') {
        for (let k = 0; k < 9; k += 1) {
          s.addShape('rect', {
            x: L.ml + 3.0 + k * 0.95, y: y + 0.08, w: 0.8, h: 0.4,
            fill: { color: C.white }, line: { color: C.line, width: 1 },
          });
        }
      }
    });
    note(s, {
      y: 6.05,
      text: '랙 전면(흡기)은 콜드 아일을, 후면(배기)은 핫 아일을 향하게 둡니다. 섞이면 냉각 효율이 급격히 떨어집니다.',
      tone: 'green', label: '원칙',
    });
  }

  // — 랙 밀도
  {
    const s = content(pres, {
      ...f, kicker: '냉각',
      title: '랙당 밀도가 모든 것을 바꾼다',
      visual: '랙 밀도 막대 그래프 (일반 → 고밀도 → GPU) + 공랭 한계선',
    });
    const dens = [
      ['일반 서버 랙', 10, C.blue],
      ['고밀도 랙', 30, '5FB3E4'],
      ['GPU 랙', 120, C.amber],
    ];
    let y = 2.55;
    dens.forEach(([label, kw, color]) => {
      s.addText(label, {
        isTextBox: true, x: L.ml, y, w: 2.7, h: 0.62,
        fontFace: F.head, fontSize: 15.5, color: C.navy, valign: 'middle', margin: 0,
      });
      s.addShape('rect', {
        x: L.ml + 2.8, y: y + 0.14, w: (kw / 120) * 7.4, h: 0.34,
        fill: { color }, line: { type: 'none' },
      });
      s.addText(`${kw} kW`, {
        isTextBox: true, x: L.ml + 2.8 + (kw / 120) * 7.4 + 0.14, y, w: 1.6, h: 0.62,
        fontFace: F.body, fontSize: 13.5, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.78;
    });
    // 공랭 한계선
    const limitX = L.ml + 2.8 + (30 / 120) * 7.4;
    connect(s, limitX, 2.45, limitX, 4.95, { color: C.red, width: 1.5, dash: 'dash' });
    s.addText('공랭 한계 ≈ 30kW', {
      isTextBox: true, x: limitX - 1.0, y: 5.0, w: 2.6, h: 0.3,
      fontFace: F.head, fontSize: 12, color: C.red, align: 'center', margin: 0,
    });
    note(s, {
      y: 5.5,
      text: 'GPU 인프라가 늘면서 후면 도어 열교환, Direct-to-Chip, 액침 같은 액체 냉각이 빠르게 도입되고 있습니다. 7일차에 다시 다룹니다.',
      tone: 'blue', label: '예고',
    });
  }

  // — 3-Tier
  {
    const s = content(pres, {
      ...f, kicker: '네트워크',
      title: '전통적인 3계층 구조',
      lead: '트래픽이 주로 남북(외부 ↔ 서버) 방향으로 흐른다고 가정한 설계입니다.',
      visual: 'Core - Aggregation - Access 3계층 트리 도식',
    });
    box(s, { x: 5.4, y: 2.35, w: 2.5, h: 0.6, fill: C.navy, border: null, text: 'Core', color: C.white, size: 14 });
    [0, 1].forEach((i) => {
      const x = 3.6 + i * 4.1;
      box(s, { x, y: 3.5, w: 2.5, h: 0.6, fill: C.blueMid, border: null, text: 'Aggregation', color: C.white, size: 13 });
      connect(s, x + 1.25, 2.95, 6.65, 3.5, { width: 1.5 });
      [0, 1].forEach((k) => {
        const ax = x - 0.55 + k * 2.3;
        box(s, { x: ax, y: 4.65, w: 1.75, h: 0.55, fill: C.blueSoft, border: C.blueLine, text: 'Access', size: 12 });
        connect(s, ax + 0.87, 4.65, x + 1.25, 4.1, { width: 1.5 });
      });
    });
    bullets(s, [
      '서버 A → 서버 B로 가려면 위로 올라갔다 내려와야 한다',
      '경로에 따라 홉 수와 지연이 달라진다',
    ], { y: 5.6, size: 16 });
  }

  // — 동서 트래픽
  {
    const s = content(pres, {
      ...f, kicker: '네트워크',
      title: '트래픽 방향이 바뀌었다',
      visual: '남북 트래픽 vs 동서 트래픽 화살표 대비 도식',
    });
    box(s, { x: L.ml, y: 2.3, w: 5.6, h: 2.4, fill: C.white, border: C.line, text: '' });
    box(s, { x: L.ml + 6.17, y: 2.3, w: 5.6, h: 2.4, fill: C.blueSoft, border: C.blueLine, text: '' });
    s.addText('남북 (North-South)', {
      isTextBox: true, x: L.ml + 0.3, y: 2.55, w: 5, h: 0.36,
      fontFace: F.head, fontSize: 17, color: C.navy, margin: 0,
    });
    s.addText('외부 사용자 ↔ 서버', {
      isTextBox: true, x: L.ml + 0.3, y: 2.95, w: 5, h: 0.32,
      fontFace: F.body, fontSize: 14, color: C.gray, margin: 0,
    });
    arrow(s, { x: L.ml + 2.7, y: 3.45, len: 0.95, dir: 'down', color: C.grayLt, width: 3 });
    s.addText('동서 (East-West)', {
      isTextBox: true, x: L.ml + 6.47, y: 2.55, w: 5, h: 0.36,
      fontFace: F.head, fontSize: 17, color: C.blueMid, margin: 0,
    });
    s.addText('서버 ↔ 서버', {
      isTextBox: true, x: L.ml + 6.47, y: 2.95, w: 5, h: 0.32,
      fontFace: F.body, fontSize: 14, color: C.gray, margin: 0,
    });
    arrow(s, { x: L.ml + 7.0, y: 3.9, len: 3.4, dir: 'right', color: C.blue, width: 3 });
    bullets(s, [
      { text: '마이크로서비스 · 분산 스토리지 · AI 학습 워크로드는 동서 트래픽이 압도적', bold: true },
      '3계층 구조는 이 방향에 최적화되어 있지 않다',
    ], { y: 5.05, size: 16 });
  }

  // — Leaf-Spine
  {
    const s = content(pres, {
      ...f, kicker: '네트워크',
      title: 'Leaf-Spine — 평평한 2계층',
      lead: '모든 리프가 모든 스파인에 연결되어, 어느 서버에서 어느 서버로 가든 정확히 2홉입니다.',
      visual: 'Leaf-Spine 풀메시 연결 도식 (스파인 3 × 리프 4 전연결)',
    });
    const spineX = [2.6, 5.9, 9.2];
    const leafX = [1.5, 4.4, 7.3, 10.2];
    // 연결선 먼저 (도형 뒤로 가도록)
    spineX.forEach((sx) => {
      leafX.forEach((lx) => {
        connect(s, sx + 1.0, 3.0, lx + 0.9, 4.5, { width: 0.75 });
      });
    });
    spineX.forEach((x, i) => {
      box(s, { x, y: 2.4, w: 2.0, h: 0.6, fill: C.navy, border: null, text: `Spine ${i + 1}`, color: C.white, size: 13 });
    });
    leafX.forEach((x, i) => {
      box(s, { x, y: 4.5, w: 1.8, h: 0.55, fill: C.blue, border: null, text: `Leaf ${i + 1}`, color: C.white, size: 12.5 });
      for (let k = 0; k < 3; k += 1) {
        s.addShape('rect', {
          x: x + 0.1 + k * 0.56, y: 5.35, w: 0.44, h: 0.34,
          fill: { color: C.bg }, line: { color: C.line, width: 1 },
        });
      }
    });
    s.addText('서버', {
      isTextBox: true, x: 11.9, y: 5.35, w: 1.2, h: 0.34,
      fontFace: F.body, fontSize: 11.5, color: C.gray, valign: 'middle', margin: 0,
    });
    bullets(s, [
      '지연이 예측 가능해진다 — 항상 2홉',
      '스파인을 추가하면 대역폭이 선형으로 늘어난다',
    ], { y: 5.95, size: 15.5 });
  }

  // — 폼팩터와 SPOF
  {
    const s = content(pres, {
      ...f, kicker: '하드웨어',
      title: '서버 폼팩터와 이중화 원칙',
      visual: '폼팩터 3종 비교 + SPOF 제거 항목 카드',
    });
    table(s, {
      y: 2.2,
      head: ['폼팩터', '특징'],
      colW: [3.4, 8.37],
      rowH: 0.46,
      rows: [
        ['랙마운트 (1U/2U/4U)', '가장 일반적. U는 높이 단위 (1U ≈ 4.4cm)'],
        ['블레이드', '공용 섀시에 얇은 서버를 여러 장. 밀도가 높음'],
        ['GPU 서버', '보통 4U 이상. 전력과 냉각 요구가 다름'],
      ],
    });
    box(s, {
      x: L.ml, y: 4.2, w: L.cw, h: 0.85, fill: C.navy, border: null,
      text: '단일 장애점(SPOF, Single Point of Failure)을 없앤다', color: C.white, size: 20,
    });
    const spofs = ['파워서플라이 2개', '네트워크 카드 본딩', '디스크 RAID', '스위치 이중화', '전력 경로 이중화'];
    spofs.forEach((t, i) => {
      const w = (L.cw - 4 * 0.2) / 5;
      box(s, {
        x: L.ml + i * (w + 0.2), y: 5.35, w, h: 0.75,
        fill: C.blueSoft, border: C.blueLine, text: t, size: 12.5,
      });
    });
    note(s, { y: 6.3, text: '모두 같은 원칙의 다른 적용입니다. 어떤 부품 하나가 죽어도 서비스는 계속돼야 합니다.', tone: 'green', label: '원칙' });
  }

  /* ══ 마무리 ═══════════════════════════════════ */
  callout(pres, {
    ...f,
    kicker: '오늘의 정리',
    text: 'CPU는 빠르고 메모리는 그보다 느리고 디스크는 훨씬 느리다.',
    sub: '그 격차를 메우려고 캐시가 있고,\n하나의 하드웨어를 여러 프로그램이 나눠 쓰게 하려고 운영체제가 있고,\n그런 서버 수천 대가 안 멈추게 하려고 이중화된 전력·냉각·네트워크가 있다.',
  });

  {
    const s = content(pres, {
      ...f, kicker: '정리',
      title: '오늘 배운 것을 한 줄로 잇기',
      visual: '3개 층위 세로 스택 요약 도식',
    });
    layerStack(s, {
      x: 2.2, y: 2.35, w: 8.9,
      layers: [
        { label: '데이터센터 — 티어 · 전력 · 냉각 · Leaf-Spine', fill: C.navy, color: C.white, h: 0.9, size: 15 },
        { label: '운영체제 — 커널 · 프로세스 · 스케줄링 · 가상 메모리', fill: C.blueMid, color: C.white, h: 0.9, size: 15 },
        { label: '하드웨어 — CPU · 메모리 계층 · 저장장치 · PCIe', fill: C.blue, color: C.white, h: 0.9, size: 15 },
      ],
      gap: 0.12,
    });
    note(s, {
      y: 5.65,
      text: '문제가 생겼을 때 “어느 층인가”를 먼저 묻는 것이 진단의 시작입니다. 남은 6일 동안 이 층위를 하나씩 올라갑니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '다음 시간',
      title: '2일차 (9/4) — 리눅스 서버에 처음 접속하기',
      lead: '2일차부터는 손을 씁니다. 실습 준비물을 미리 챙겨 주세요.',
      visual: '준비물 체크리스트 카드 3개',
    });
    const prep = [
      ['VirtualBox', '최신 버전 설치'],
      ['Ubuntu Server LTS', 'ISO 파일 내려받기'],
      ['디스크 여유 공간', '30GB 이상'],
    ];
    prep.forEach((p, i) => {
      const w = (L.cw - 2 * 0.4) / 3;
      const x = L.ml + i * (w + 0.4);
      s.addShape('roundRect', {
        x, y: 2.6, w, h: 1.7, rectRadius: 0.07,
        fill: { color: C.blueSoft }, line: { color: C.blueLine, width: 1 },
      });
      s.addText('✓', {
        isTextBox: true, x: x + 0.3, y: 2.85, w: 0.6, h: 0.4,
        fontFace: F.head, fontSize: 22, color: C.blue, margin: 0,
      });
      s.addText(p[0], {
        isTextBox: true, x: x + 0.3, y: 3.35, w: w - 0.6, h: 0.36,
        fontFace: F.head, fontSize: 17, color: C.navy, margin: 0,
      });
      s.addText(p[1], {
        isTextBox: true, x: x + 0.3, y: 3.72, w: w - 0.6, h: 0.32,
        fontFace: F.body, fontSize: 13.5, color: C.gray, margin: 0,
      });
    });
    note(s, {
      y: 4.75,
      text: '설치가 막히면 2일차 첫 30분에 함께 진행하니 부담 갖지 않으셔도 됩니다.',
      tone: 'blue',
    });
    bullets(s, [
      '다룰 내용 — 우분투 설치와 SSH 접속, 파일 시스템 구조(FHS), 기본 명령어와 파이프',
    ], { y: 5.75, size: 16 });
  }

  {
    const s = content(pres, {
      ...f, kicker: '복습',
      title: '스스로 답해 보기',
      visual: '번호 매긴 질문 목록',
    });
    const qs = [
      'DRAM과 NVMe SSD의 접근 시간 차이는 대략 몇 배인가? 이 차이가 스와핑을 왜 위험하게 만드는가?',
      'NVMe가 SATA SSD보다 빠른 이유를 “인터페이스”와 “큐” 두 단어로 설명해 보자.',
      '커널 공간과 사용자 공간을 나누는 이유는 무엇인가?',
      '`free -h` 에서 free 가 작은데 문제가 아닐 수 있는 이유는?',
      'Tier III의 “무중단 유지보수”가 가능하려면 무엇이 필요한가?',
      'Leaf-Spine이 3-Tier보다 나은 이유를 트래픽 방향으로 설명해 보자.',
    ];
    let y = 2.25;
    qs.forEach((q, i) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: 0.42, h: 0.42, rectRadius: 0.09,
        fill: { color: C.blueSoft }, line: { type: 'none' },
      });
      s.addText(String(i + 1), {
        isTextBox: true, x: L.ml, y, w: 0.42, h: 0.42,
        fontFace: F.head, fontSize: 12.5, color: C.blueMid, align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(q, {
        isTextBox: true, x: L.ml + 0.6, y, w: L.cw - 0.6, h: 0.42,
        fontFace: F.body, fontSize: 15, color: C.ink, valign: 'middle', margin: 0,
      });
      y += 0.66;
    });
    note(s, {
      y: 6.35,
      text: '수업 노트와 더 읽을 자료는 강의 아카이브에 올려 두었습니다.',
      tone: 'blue', label: '자료',
    });
  }

  closing(pres, {
    course: COURSE,
    sub: '1일차 · 컴퓨터 시스템 및 OS 기초',
  });

  return pres;
}
