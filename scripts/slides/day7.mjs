/**
 * 7일차 (9/11) — GPU 인프라 기초 + 과정 전체 정리
 * 원본: src/content/posts/2026-09-day7-gpu-infrastructure.md
 */
import {
  C, F, L,
  createDeck, titleSlide, agendaSlide, divider, content, callout, closing,
  bullets, table, code, note, box, arrow, connect, flow, layerStack, speak,
} from './theme.mjs';
import { part0 } from './part0.mjs';

const COURSE = '데이터센터 서버·네트워크 엔지니어 기초 과정';
const FOOT = '7일차 · GPU 인프라 기초';

export const meta = {
  day: 7,
  date: '2026-09-11',
  file: '260911_데이터센터-서버네트워크-기초_7일차.pptx',
  title: 'GPU 서버는 무엇이 다르고, 무엇을 봐야 하는가',
};

export function build() {
  const pres = createDeck({ title: `${COURSE} 7일차`, subject: meta.title });
  const f = { footerLabel: FOOT };

  titleSlide(pres, {
    course: COURSE,
    day: '7일차 · 마지막 시간',
    title: 'GPU 서버는 무엇이 다르고,\n무엇을 봐야 하는가',
    subtitle: '1일차에 미뤄둔 PCIe 레인과 랙 밀도 이야기를 오늘 회수합니다',
    date: '2026. 9. 11.(금) 19:00 – 22:00',
  });

  agendaSlide(pres, {
    ...f,
    chapters: [
      { title: 'GPU 서버 하드웨어', desc: '전력 · 냉각 · PCIe · NVLink' },
      { title: 'GPU 아키텍처', desc: 'SM · CUDA/텐서 코어 · HBM · MIG' },
      { title: '드라이버·펌웨어 관리', desc: '버전 정합성이 전부입니다' },
      { title: '상태 확인과 장애 판단', desc: 'nvidia-smi · 스로틀링 · ECC · Xid' },
      { title: '클러스터 구성과 모니터링', desc: 'DCGM · Prometheus · 알람 설계' },
    ],
  });

  /* ══ 0부 — 개념·용어 (기초 과정용) ═════════════ */
  part0(7, pres, f);

  /* ══ Ⅰ. GPU 서버 하드웨어 ═══════════════════ */
  divider(pres, {
    no: 1, title: 'GPU 서버 하드웨어',
    desc: '모든 차이는 “전기를 많이 먹고 열을 많이 낸다”에서 파생됩니다',
    items: ['일반 서버와의 차이', 'PCIe 레인 부족 — 1일차의 그 문제', 'NVLink — 연결이 성능을 가른다', '전력과 냉각'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '비교',
      title: '일반 서버와 무엇이 다른가',
      visual: '6개 축 비교 표 + 전력 배수 강조',
    });
    table(s, {
      y: 2.2,
      head: ['항목', '일반 랙 서버', 'GPU 서버'],
      colW: [3.0, 4.385, 4.385],
      rowH: 0.5,
      rows: [
        ['크기', '1U ~ 2U', '보통 4U ~ 10U'],
        ['전력', '300 ~ 800 W', '3,000 ~ 10,000 W 이상'],
        ['랙당 밀도', '5 ~ 15 kW', '40 ~ 120 kW'],
        ['냉각', '공랭', '공랭 한계 → 수랭'],
        ['PCIe 요구', '적음', '매우 많음'],
        ['무게', '20 ~ 30 kg', '100 kg 이상도'],
      ],
    });
    note(s, {
      y: 5.55,
      text: '일반 서버 랙이 10kW라면, GPU 랙 하나가 그 랙 8개 몫의 전기를 먹습니다. 기존 데이터센터에 GPU 서버를 넣으려다 전력 계통이 못 버텨서 못 넣는 경우가 흔합니다. 랙에 공간이 있어도 전기가 없으면 못 넣습니다.',
      tone: 'red', label: '현실',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'PCIe',
      title: '1일차에 미뤄둔 이야기 — 레인이 모자란다',
      visual: '레인 소모 누적 계산 + 대응 방법 3가지',
    });
    const items = [
      ['GPU 8장', 128, C.blue],
      ['NVMe SSD 4개', 16, '5FB3E4'],
      ['100GbE NIC 2장', 32, 'A6D4F2'],
    ];
    let y = 2.4;
    items.forEach(([label, lanes, color]) => {
      s.addText(label, {
        isTextBox: true, x: L.ml, y, w: 3.0, h: 0.5,
        fontFace: F.head, fontSize: 15, color: C.navy, valign: 'middle', margin: 0,
      });
      s.addShape('rect', {
        x: L.ml + 3.1, y: y + 0.09, w: (lanes / 176) * 6.4, h: 0.32,
        fill: { color }, line: { type: 'none' },
      });
      s.addText(`${lanes} 레인`, {
        isTextBox: true, x: L.ml + 3.1 + (lanes / 176) * 6.4 + 0.12, y, w: 1.8, h: 0.5,
        fontFace: F.body, fontSize: 13, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.58;
    });
    s.addShape('line', { x: L.ml + 3.1, y: y + 0.02, w: 6.4, h: 0, line: { color: C.line, width: 1 } });
    s.addText('합계 176 레인  —  CPU 하나가 제공하는 64~128 레인으로는 부족', {
      isTextBox: true, x: L.ml + 3.1, y: y + 0.12, w: 8.0, h: 0.4,
      fontFace: F.head, fontSize: 15, color: C.red, margin: 0,
    });
    const fixes = ['2소켓 구성', 'PCIe 스위치', 'GPU 직결 인터커넥트'];
    fixes.forEach((fx, i) => {
      const w = (L.cw - 2 * 0.35) / 3;
      box(s, {
        x: L.ml + i * (w + 0.35), y: 5.0, w, h: 0.9,
        fill: C.blueSoft, border: C.blueLine, text: fx, size: 16,
      });
    });
    note(s, {
      y: 6.1,
      text: '세 번째가 중요합니다 — CPU를 거치지 않고 GPU끼리 직접 통신하는 방식입니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'NVLink',
      title: '연결 방식이 성능을 가른다',
      lead: 'AI 학습은 여러 GPU가 중간 결과를 계속 주고받으며 진행됩니다.',
      visual: 'PCIe 경유 vs NVLink 직결 대비 도식 + 대역폭 막대',
    });
    // PCIe 경유
    s.addText('PCIe 경유', {
      isTextBox: true, x: 1.3, y: 2.4, w: 4.6, h: 0.34,
      fontFace: F.head, fontSize: 16, color: C.navy, align: 'center', margin: 0,
    });
    box(s, { x: 1.3, y: 2.8, w: 1.9, h: 0.7, fill: C.blueSoft, border: C.blueLine, text: 'GPU', size: 13 });
    box(s, { x: 4.0, y: 2.8, w: 1.9, h: 0.7, fill: C.blueSoft, border: C.blueLine, text: 'GPU', size: 13 });
    box(s, { x: 2.65, y: 4.0, w: 1.9, h: 0.7, fill: C.navy, border: null, text: 'CPU', color: C.white, size: 13 });
    connect(s, 2.25, 3.5, 3.6, 4.0, { width: 1.75 });
    connect(s, 4.95, 3.5, 3.6, 4.0, { width: 1.75 });
    s.addText('한 방향 약 64 GB/s (PCIe 5.0 x16)', {
      isTextBox: true, x: 1.3, y: 4.85, w: 4.6, h: 0.34,
      fontFace: F.body, fontSize: 12.5, color: C.gray, align: 'center', margin: 0,
    });
    // NVLink
    s.addText('NVLink 직결', {
      isTextBox: true, x: 7.4, y: 2.4, w: 4.6, h: 0.34,
      fontFace: F.head, fontSize: 16, color: C.blueMid, align: 'center', margin: 0,
    });
    box(s, { x: 7.4, y: 2.8, w: 1.9, h: 0.7, fill: C.blue, border: null, text: 'GPU', color: C.white, size: 13 });
    box(s, { x: 10.1, y: 2.8, w: 1.9, h: 0.7, fill: C.blue, border: null, text: 'GPU', color: C.white, size: 13 });
    connect(s, 9.3, 3.15, 10.1, 3.15, { color: C.blue, width: 4 });
    s.addText('GPU당 수백 GB/s ~ 900 GB/s 급', {
      isTextBox: true, x: 7.4, y: 4.85, w: 4.6, h: 0.34,
      fontFace: F.body, fontSize: 12.5, color: C.blueMid, align: 'center', margin: 0,
    });
    note(s, {
      y: 5.25,
      text: '“몇 장인가”만큼 “어떻게 연결됐는가”가 중요합니다.',
      tone: 'green', label: '요점',
    });
    code(s, { y: 6.1, lines: ['nvidia-smi topo -m    # NV# = NVLink, PIX/PXB/SYS = PCIe 경로 (SYS가 가장 느림)'] });
    speak(s, '같은 GPU 8장이라도 PCIe로만 연결된 서버와 NVSwitch로 묶인 서버는 대규모 분산 학습에서 성능 차이가 큽니다.');
  }

  {
    const s = content(pres, {
      ...f, kicker: '냉각',
      title: '공랭의 한계를 넘어서',
      visual: '냉각 방식 4단계 표 + 밀도 축',
    });
    table(s, {
      y: 2.25,
      head: ['방식', '설명', '특징'],
      colW: [3.4, 4.185, 4.185],
      rowH: 0.6,
      rows: [
        ['공랭', '팬으로 공기 순환', '단순, 랙당 약 30kW 한계'],
        ['후면 도어 열교환', '랙 뒷문에 냉각 코일', '기존 시설 개조 부담이 적음'],
        ['Direct-to-Chip', '칩에 냉각판을 직접 접촉', '고밀도 대응, 배관 필요'],
        ['액침 (Immersion)', '서버를 절연 액체에 담금', '최고 밀도, 시설 요구 큼'],
      ],
    });
    note(s, {
      y: 5.35,
      text: 'GPU 서버는 흡배기 방향이 일반 서버와 다를 수 있어 랙 배치를 확인해야 합니다. 1일차에 다룬 핫 아일/콜드 아일 원칙은 여기서도 그대로 적용됩니다.',
      tone: 'green', label: '연결',
    });
    note(s, {
      y: 6.3,
      text: 'GPU 한 장이 300~700W. 8장이면 GPU만 5kW 내외입니다.',
      tone: 'blue',
    });
  }

  /* ══ Ⅱ. GPU 아키텍처 ════════════════════════ */
  divider(pres, {
    no: 2, title: 'GPU 아키텍처',
    desc: '왜 딥러닝에 GPU를 쓰는가',
    items: ['CPU와 GPU의 연산 모델 차이', 'SM · CUDA 코어 · 텐서 코어', '메모리 계층과 HBM', 'MIG — GPU 쪼개 쓰기'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '아키텍처',
      title: 'CPU는 박사 몇 명, GPU는 초등학생 수천 명',
      visual: '코어 수 대비 시각화 (큰 사각 4개 vs 작은 사각 다수)',
    });
    s.addText('CPU', {
      isTextBox: true, x: 1.4, y: 2.3, w: 4.6, h: 0.36,
      fontFace: F.head, fontSize: 18, color: C.navy, align: 'center', margin: 0,
    });
    [0, 1, 2, 3].forEach((i) => {
      const x = 1.4 + (i % 2) * 2.4;
      const y = 2.8 + Math.floor(i / 2) * 1.4;
      s.addShape('roundRect', {
        x, y, w: 2.1, h: 1.15, rectRadius: 0.06,
        fill: { color: C.navy }, line: { type: 'none' },
      });
      s.addText('Core', {
        isTextBox: true, x, y, w: 2.1, h: 1.15,
        fontFace: F.head, fontSize: 14, color: C.white, align: 'center', valign: 'middle', margin: 0,
      });
    });
    s.addText('적은 수의 강력한 코어\n복잡한 작업을 빠르게, 순차적으로', {
      isTextBox: true, x: 1.4, y: 5.45, w: 4.6, h: 0.7,
      fontFace: F.body, fontSize: 13.5, color: C.gray, align: 'center', lineSpacingMultiple: 1.3, margin: 0,
    });

    s.addText('GPU', {
      isTextBox: true, x: 7.3, y: 2.3, w: 4.7, h: 0.36,
      fontFace: F.head, fontSize: 18, color: C.blueMid, align: 'center', margin: 0,
    });
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 12; c += 1) {
        s.addShape('rect', {
          x: 7.3 + c * 0.39, y: 2.8 + r * 0.32, w: 0.32, h: 0.25,
          fill: { color: C.blue }, line: { type: 'none' },
        });
      }
    }
    s.addText('수천 개의 단순한 코어\n단순한 작업을 동시에, 대량으로', {
      isTextBox: true, x: 7.3, y: 5.45, w: 4.7, h: 0.7,
      fontFace: F.body, fontSize: 13.5, color: C.gray, align: 'center', lineSpacingMultiple: 1.3, margin: 0,
    });
    note(s, {
      y: 6.3,
      text: '딥러닝 연산은 대부분 행렬 곱셈 — 같은 연산의 대량 반복이라 GPU에 맞습니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '아키텍처',
      title: '구성 요소 — SM · CUDA 코어 · 텐서 코어',
      visual: '구성 요소 3종 카드 + 처리 단위 대비',
    });
    const parts = [
      ['SM', 'Streaming Multiprocessor', 'GPU의 기본 연산 블록. GPU 하나에 수십~100개 이상.\n각자 레지스터·스케줄러·L1 캐시를 가짐'],
      ['CUDA 코어', '범용 병렬 연산', '한 사이클에 곱셈-덧셈(FMA) 한 번 — 스칼라 단위'],
      ['Tensor 코어', '행렬 연산 전용', '행렬 곱셈-누산(MMA)을 한 사이클에 통째로 — 행렬 단위'],
    ];
    let y = 2.3;
    parts.forEach((p) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 1.15, rectRadius: 0.06,
        fill: { color: C.white }, line: { color: C.line, width: 1 },
      });
      s.addText(p[0], {
        isTextBox: true, x: L.ml + 0.32, y: y + 0.16, w: 2.6, h: 0.42,
        fontFace: F.head, fontSize: 19, color: C.blueMid, margin: 0,
      });
      s.addText(p[1], {
        isTextBox: true, x: L.ml + 0.32, y: y + 0.62, w: 2.6, h: 0.4,
        fontFace: F.body, fontSize: 12.5, color: C.gray, margin: 0,
      });
      s.addText(p[2], {
        isTextBox: true, x: L.ml + 3.3, y, w: 8.2, h: 1.15,
        fontFace: F.body, fontSize: 14, color: C.ink, lineSpacingMultiple: 1.3, valign: 'middle', margin: 0,
      });
      y += 1.3;
    });
    note(s, {
      y: 6.25,
      text: '혼합 정밀도(FP16, BF16, FP8)를 쓰는 것도 텐서 코어의 특징입니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '메모리',
      title: 'HBM — 병목은 연산이 아니라 대역폭인 경우가 많다',
      visual: 'GPU 메모리 계층 스택 + 1일차 메모리 계층과 대응',
    });
    layerStack(s, {
      x: 3.0, y: 2.35, w: 7.3,
      layers: [
        { label: '레지스터 (SM 내부, 가장 빠름)', fill: C.navy, color: C.white, h: 0.5 },
        { label: 'L1 / 공유 메모리 (SM 내부)', fill: C.blueMid, color: C.white, h: 0.5 },
        { label: 'L2 캐시 (GPU 전체 공유)', fill: C.blue, color: C.white, h: 0.5 },
        { label: 'HBM — GPU 메모리, TB/s 급 대역폭', fill: '5FB3E4', color: C.navy, h: 0.62 },
        { label: '시스템 메모리 (CPU 쪽 DRAM) — PCIe / NVLink 건너', fill: C.bg, border: C.line, h: 0.55 },
      ],
      gap: 0.08,
    });
    note(s, {
      y: 5.5,
      text: '텐서 코어가 아무리 빨라도 데이터를 못 가져오면 놀아야 합니다. 1일차에 본 “CPU가 DRAM을 기다리며 노는” 문제가 GPU에서도 똑같이 일어납니다.',
      tone: 'green', label: '연결',
    });
    box(s, {
      x: L.ml, y: 6.4, w: L.cw, h: 0.85, fill: C.blueSoft, border: C.blueLine,
      text: 'MIG (Multi-Instance GPU) — GPU 한 장을 여러 독립 인스턴스로 분할', size: 17,
    });
  }

  /* ══ Ⅲ. 드라이버·펌웨어 ═════════════════════ */
  divider(pres, {
    no: 3, title: '드라이버·펌웨어 관리',
    desc: 'GPU 운영에서 가장 흔한 사고 원인은 버전 불일치입니다',
    items: ['층층이 쌓인 버전 의존', '하위 호환 규칙 한 줄', '업데이트 시 주의'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '버전',
      title: '층층이 쌓인 의존 관계',
      visual: '버전 스택 도식 + 컨테이너 분기',
    });
    layerStack(s, {
      x: 2.2, y: 2.25, w: 5.4,
      layers: [
        { label: '애플리케이션 (PyTorch, TensorFlow)', fill: C.blueSoft, border: C.blueLine, h: 0.5 },
        { label: 'CUDA 런타임 / cuDNN', fill: C.blue, color: C.white, h: 0.5 },
        { label: 'NVIDIA 드라이버', fill: C.blueMid, color: C.white, h: 0.5 },
        { label: 'GPU 펌웨어 (VBIOS)', fill: C.navy, color: C.white, h: 0.5 },
        { label: '하드웨어', fill: C.bg, border: C.line, h: 0.5 },
      ],
      gap: 0.08,
    });
    box(s, {
      x: 8.2, y: 2.6, w: 3.9, h: 1.3, fill: C.amberSoft, border: null,
      text: '컨테이너 안의 CUDA', sub: 'NVIDIA Container Toolkit', color: C.amber, size: 15,
    });
    connect(s, 8.2, 3.25, 7.6, 3.55, { color: C.amber, width: 2, arrow: true });
    box(s, {
      x: L.ml, y: 5.35, w: L.cw, h: 0.85, fill: C.navy, border: null,
      text: '드라이버는 자기보다 낮은 버전의 CUDA 런타임을 지원한다 (하위 호환). 반대는 안 된다.',
      color: C.white, size: 18,
    });
    note(s, {
      y: 6.35,
      text: '그래서 호스트 드라이버를 충분히 최신으로 유지하는 것이 운영 원칙입니다.',
      tone: 'green', label: '원칙',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '버전',
      title: 'nvidia-smi 의 CUDA Version 을 헷갈리지 말 것',
      visual: 'nvidia-smi 출력 예시 + 오해 지점 표시',
    });
    code(s, {
      y: 2.3,
      lines: [
        '+---------------------------------------------------------------+',
        '| NVIDIA-SMI 550.54.15    Driver Version: 550.54.15   CUDA Version: 12.4 |',
        '+---------------------------------------------------------------+',
        '                                                        ↑',
        '                              “이 드라이버가 지원하는 최대 CUDA 버전”',
        '                                  설치된 툴킷 버전이 아닙니다',
      ],
      fontSize: 12,
    });
    code(s, {
      y: 4.6,
      lines: [
        'nvcc --version                      # 실제 설치된 CUDA 툴킷 버전',
        'cat /proc/driver/nvidia/version     # 드라이버 버전',
      ],
    });
    bullets(s, [
      { text: '커널 모듈이라 커널 업데이트와 함께 깨질 수 있다 — DKMS 설정 확인', bold: true },
      { text: '업데이트 중에는 GPU를 쓸 수 없다 — 학습 작업을 미리 비울 것', bold: true },
      { text: '클러스터에서는 노드를 하나씩 드레인하고 롤링으로', bold: true },
    ], { y: 5.7, size: 15 });
  }

  callout(pres, {
    ...f,
    kicker: '펌웨어',
    text: '펌웨어(VBIOS) 업데이트는 실패하면 카드가 벽돌이 됩니다.',
    sub: '제조사 절차를 그대로 따르고, 전원이 끊기지 않는 환경에서만 진행하세요.',
  });

  /* ══ Ⅳ. 상태 확인과 장애 판단 ═══════════════ */
  divider(pres, {
    no: 4, title: '상태 확인과 장애 판단',
    desc: '진단의 출발점은 두 줄입니다',
    items: ['nvidia-smi 로 읽는 지표', '스로틀링 사유', 'ECC 오류', 'Xid — GPU 장애의 진단 코드'],
  });

  {
    const s = content(pres, {
      ...f, kicker: 'nvidia-smi',
      title: '무엇을 봐야 하는가',
      visual: '지표별 정상 범위 / 이상 신호 표',
    });
    table(s, {
      y: 2.2,
      head: ['지표', '정상 범위(대략)', '이상하면'],
      colW: [3.0, 4.385, 4.385],
      rowH: 0.5,
      rows: [
        ['GPU 온도', '학습 중 70 ~ 85 °C', '90°C 이상 지속 → 냉각 점검'],
        ['GPU 사용률', '학습 중 90% 이상', '낮으면 데이터 로딩 병목 의심'],
        ['메모리 사용량', '용량 내', 'OOM 직전인지 확인'],
        ['전력', '제한값 근처', '계속 붙어 있으면 전력 캡 확인'],
        ['ECC 오류', '0', '증가 → 메모리 결함 신호'],
        ['스로틀링 사유', '없음', 'HW Thermal / Power Slowdown 확인'],
      ],
    });
    code(s, {
      y: 5.6,
      lines: [
        'nvidia-smi --query-gpu=index,name,temperature.gpu,utilization.gpu,\\',
        '  memory.used,memory.total,power.draw --format=csv,noheader,nounits',
      ],
      fontSize: 12.5,
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '진단',
      title: '“GPU 사용률이 낮다”는 아주 흔한 문제',
      lead: 'GPU가 놀고 있다면 대개 원인은 GPU가 아니라 그 앞단입니다.',
      visual: '데이터 공급 파이프라인 병목 도식',
    });
    flow(s, {
      x: L.ml, y: 2.6, w: L.cw, h: 1.15,
      items: [
        { text: '스토리지', sub: '학습 데이터 읽기' },
        { text: 'CPU', sub: '데이터 로더 · 전처리' },
        { text: 'PCIe', sub: 'GPU로 전송' },
        { text: 'GPU', sub: '연산' },
      ],
      size: 15,
    });
    s.addText('← 여기 어딘가가 느리면 GPU는 굶는다', {
      isTextBox: true, x: L.ml, y: 3.9, w: 8.8, h: 0.36,
      fontFace: F.head, fontSize: 14, color: C.amber, margin: 0,
    });
    bullets(s, [
      '데이터 로더가 느림 — CPU 코어 부족, 디스크 I/O 병목',
      '배치 크기가 너무 작음',
      'GPU 간 통신 대기',
    ], { y: 4.45, size: 16 });
    note(s, {
      y: 5.95,
      text: '1일차에 배운 메모리 계층과 I/O 병목 이야기가 여기서 다시 나옵니다. NVMe 대신 네트워크 스토리지에서 학습 데이터를 읽으면 GPU가 굶습니다.',
      tone: 'green', label: '연결',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '진단',
      title: '스로틀링과 ECC 오류',
      visual: '스로틀링 사유 3종 + ECC 판단 기준',
    });
    code(s, { y: 2.2, lines: ['nvidia-smi -q -d PERFORMANCE    # Clocks Event Reasons 항목'] });
    const reasons = [
      ['SW Power Cap', '전력 제한에 걸림', C.blueSoft, C.blueMid],
      ['HW Thermal Slowdown', '온도가 높아 클럭을 절반 이하로 강제 인하', C.redSoft, C.red],
      ['HW Power Brake', '외부 전력 신호에 의한 감속', C.amberSoft, C.amber],
    ];
    let y = 2.95;
    reasons.forEach((r) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 0.7, rectRadius: 0.05,
        fill: { color: r[2] }, line: { type: 'none' },
      });
      s.addText(r[0], {
        isTextBox: true, x: L.ml + 0.3, y, w: 4.0, h: 0.7,
        fontFace: F.head, fontSize: 15, color: r[3], valign: 'middle', margin: 0,
      });
      s.addText(r[1], {
        isTextBox: true, x: L.ml + 4.5, y, w: 7.0, h: 0.7,
        fontFace: F.body, fontSize: 14, color: C.ink, valign: 'middle', margin: 0,
      });
      y += 0.8;
    });
    note(s, {
      y: 5.3,
      text: 'HW Thermal Slowdown 이 켜지면 성능이 절반 이하로 떨어집니다. “학습이 갑자기 느려졌다”는 문의의 상당수가 이것입니다.',
      tone: 'red', label: '경고',
    });
    note(s, {
      y: 6.3,
      text: 'ECC — 정정 가능 오류는 정상 범위. 정정 불가 오류는 즉시 조사.',
      tone: 'blue',
    });
    speak(s, '열 스로틀링이 의심되면 랙 전면 온도, 팬 상태, 먼지 필터를 순서대로 확인하세요.');
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Xid',
      title: 'GPU 장애의 진단 코드',
      lead: 'NVIDIA 드라이버가 커널 로그에 남기는 오류 코드입니다.',
      visual: '자주 만나는 Xid 코드 표 + 조회 명령',
    });
    code(s, { y: 2.4, lines: ['dmesg | grep -i xid', 'NVRM: Xid (PCI:0000:1a:00): 79, GPU has fallen off the bus'] });
    table(s, {
      y: 3.55,
      head: ['Xid', '대략적인 의미', '1차 조치'],
      colW: [1.6, 5.585, 4.585],
      rowH: 0.42,
      rows: [
        ['13, 31', '그래픽/메모리 예외 (대개 애플리케이션 오류)', '앱 코드 확인'],
        ['48', '정정 불가 ECC 오류', 'GPU 메모리 결함 조사'],
        ['63, 64', '페이지 리타이어먼트 관련', '메모리 상태 추적'],
        ['74', 'NVLink 오류', '링크·연결 점검'],
        [{ text: '79', options: { color: C.red } }, { text: 'GPU가 버스에서 사라짐', options: { color: C.red, bold: true } }, '전원·장착·과열·하드웨어 점검'],
      ],
    });
    note(s, {
      y: 6.25,
      text: 'NVIDIA Xid 오류 문서 — docs.nvidia.com/deploy/xid-errors (북마크 권장)',
      tone: 'blue', label: '자료',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '진단',
      title: '1차 진단 순서',
      visual: '5단계 진단 플로우 (세로 흐름 + 분기 조치)',
    });
    const steps = [
      ['nvidia-smi 가 GPU를 인식하는가?', '안 보이면 → dmesg | grep -i xid, 물리 장착·전원 확인'],
      ['온도가 정상인가?', '높으면 → 냉각 점검, 스로틀링 사유 확인'],
      ['ECC 오류가 증가하는가?', '증가하면 → 메모리 결함 추적, 교체 검토'],
      ['Xid 오류가 있는가?', '코드를 문서에서 조회하고 해당 조치'],
      ['드라이버·CUDA 버전이 맞는가?', 'nvidia-smi, nvcc --version 대조'],
    ];
    let y = 2.3;
    steps.forEach((st, i) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: 0.44, h: 0.44, rectRadius: 0.09,
        fill: { color: C.blue }, line: { type: 'none' },
      });
      s.addText(String(i + 1), {
        isTextBox: true, x: L.ml, y, w: 0.44, h: 0.44,
        fontFace: F.head, fontSize: 13, color: C.white, align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(st[0], {
        isTextBox: true, x: L.ml + 0.62, y, w: 5.0, h: 0.44,
        fontFace: F.head, fontSize: 15, color: C.navy, valign: 'middle', margin: 0,
      });
      s.addText(st[1], {
        isTextBox: true, x: L.ml + 5.8, y, w: 5.9, h: 0.44,
        fontFace: F.body, fontSize: 13, color: C.gray, valign: 'middle', margin: 0,
      });
      if (i < steps.length - 1) arrow(s, { x: L.ml + 0.22, y: y + 0.48, len: 0.36, dir: 'down', color: C.blueLine });
      y += 0.92;
    });
    box(s, {
      x: L.ml, y: 6.35, w: L.cw, h: 0.85, fill: C.navy, border: null,
      text: '진단의 출발점은 nvidia-smi 와 dmesg | grep -i xid 두 줄', color: C.white, size: 19,
    });
  }

  /* ══ Ⅴ. 클러스터와 모니터링 ═════════════════ */
  divider(pres, {
    no: 5, title: '클러스터 구성과 모니터링',
    desc: '한 대는 nvidia-smi, 클러스터는 DCGM',
    items: ['다중 GPU 노드 구성', '자원 할당', 'DCGM 모니터링 스택', '무엇을 알람으로 잡을 것인가'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '클러스터',
      title: '여러 대를 묶을 때 고려할 것',
      visual: '3개 고려사항 카드 + 쿠버네티스 자원 요청 예시',
    });
    const cons = [
      ['노드 간 네트워크', '분산 학습은 노드 간 통신이 병목.\nInfiniBand · RoCE 같은 고속·저지연 네트워크'],
      ['공유 스토리지', '학습 데이터를 모든 노드가 읽어야 함.\n대역폭이 부족하면 GPU가 굶음'],
      ['스케줄러', '어느 작업을 어느 GPU에 배치할지.\nSlurm, Kubernetes + GPU Operator'],
    ];
    cons.forEach((cn, i) => {
      const w = (L.cw - 2 * 0.4) / 3;
      s.addShape('roundRect', {
        x: L.ml + i * (w + 0.4), y: 2.35, w, h: 2.1, rectRadius: 0.07,
        fill: { color: C.white }, line: { color: C.line, width: 1 },
      });
      s.addText(cn[0], {
        isTextBox: true, x: L.ml + i * (w + 0.4) + 0.3, y: 2.6, w: w - 0.6, h: 0.42,
        fontFace: F.head, fontSize: 17, color: C.blueMid, margin: 0,
      });
      s.addText(cn[1], {
        isTextBox: true, x: L.ml + i * (w + 0.4) + 0.3, y: 3.15, w: w - 0.6, h: 1.1,
        fontFace: F.body, fontSize: 13.5, color: C.gray, lineSpacingMultiple: 1.3, margin: 0,
      });
    });
    code(s, {
      y: 4.75,
      lines: ['resources:', '  limits:', '    nvidia.com/gpu: 2'],
      caption: '쿠버네티스에서 GPU 요청 — 6일차에 본 Cgroups 개념의 GPU 버전',
    });
    note(s, {
      y: 6.35,
      text: 'GPU는 기본적으로 분할 없이 통째로 할당됩니다. 쪼개려면 MIG나 타임 슬라이싱 설정이 필요합니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '모니터링',
      title: 'nvidia-smi 로는 부족한 이유',
      visual: 'DCGM → Prometheus → Grafana 스택 흐름도',
    });
    flow(s, {
      x: L.ml, y: 2.5, w: L.cw, h: 1.15,
      items: [
        { text: 'DCGM Exporter', sub: '각 노드에서 수집' },
        { text: 'Prometheus', sub: '시계열 저장' },
        { text: 'Grafana', sub: '대시보드' },
        { text: 'Alertmanager', sub: '알림' },
      ],
      size: 15,
    });
    note(s, {
      y: 3.95,
      text: 'nvidia-smi 는 사람이 한 대를 볼 때는 좋지만, 폴링 방식이라 수십·수백 대를 지속 감시하기에는 맞지 않습니다.',
      tone: 'amber',
    });
    bullets(s, [
      'GPU 사용률, 텐서 코어 활용률, SM 점유율',
      '메모리 사용량과 메모리 대역폭 활용률',
      '온도, 전력, 클럭, 스로틀링 사유',
      'ECC 오류 카운터, Xid 이벤트, NVLink 대역폭',
    ], { y: 4.9, size: 15.5 });
    note(s, {
      y: 6.3,
      text: 'nvidia-smi 의 “GPU 사용률”은 거친 지표입니다. 100%여도 연산 유닛이 놀고 있을 수 있습니다.',
      tone: 'red', label: '주의',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '모니터링',
      title: '무엇을 알람으로 잡을 것인가',
      lead: '알람을 너무 많이 걸면 아무도 안 봅니다.',
      visual: '알람 기준 표 (마지막 행은 비용 알람)',
    });
    table(s, {
      y: 2.4,
      head: ['알람', '임계'],
      colW: [5.0, 6.77],
      rowH: 0.5,
      rows: [
        ['GPU 온도', '90°C 이상 5분 지속'],
        ['GPU 미인식', '노드의 GPU 개수가 기대값과 다름'],
        ['Xid 오류', '심각 코드(48, 74, 79 등) 발생 즉시'],
        ['정정 불가 ECC', '1건이라도 발생 시'],
        ['열 스로틀링', '10분 이상 지속'],
        [{ text: 'GPU 사용률 저조', options: { color: C.amber } }, { text: '할당됐는데 30% 미만이 30분 지속 — 비용 알람', options: { color: C.amber } }],
      ],
    });
    note(s, {
      y: 6.0,
      text: '마지막 항목은 장애가 아니라 비용 알람입니다. GPU는 비싸기 때문에, 할당해 놓고 안 쓰는 상태를 감지하는 것도 운영의 일입니다.',
      tone: 'green', label: '요점',
    });
  }

  /* ══ 마무리 — 7일 전체 정리 ══════════════════ */
  callout(pres, {
    ...f,
    kicker: '오늘의 정리',
    text: '성능은 GPU 장 수만이 아니라 어떻게 연결됐는가가 가르고,\n사고의 대부분은 버전 정합성에서 나온다.',
    sub: '한 대는 nvidia-smi, 클러스터는 DCGM.\n진단의 출발점은 nvidia-smi 와 dmesg | grep -i xid 두 줄입니다.',
  });

  {
    const s = content(pres, {
      ...f, kicker: '과정 정리',
      title: '7일 동안 아래에서 위로 한 번 올라왔습니다',
      visual: '7일 요약 표',
    });
    table(s, {
      y: 2.2,
      head: ['일차', '다룬 것', '한 줄 요약'],
      colW: [1.6, 4.585, 5.585],
      rowH: 0.5,
      rows: [
        ['1일차', '컴퓨터 시스템 · OS · 데이터센터', '자원은 유한하고 계층마다 속도가 다르다'],
        ['2일차', '리눅스 기초', '지도(FHS)를 알고 도구를 이어 붙인다'],
        ['3일차', '권한 · 서비스 · TCP/IP', '누가 무엇을 할 수 있고, 데이터는 어떻게 포장되는가'],
        ['4일차', 'IP · TCP · DNS · Wireshark', '말로 배운 것을 눈으로 확인한다'],
        ['5일차', '클라우드 · Terraform', '인프라를 서비스로 빌리고 코드로 선언한다'],
        ['6일차', '컨테이너 · 오케스트레이션', '격리 단위가 OS에서 프로세스로 내려왔다'],
        ['7일차', 'GPU 인프라', '전력과 열, 그리고 연결이 성능을 가른다'],
      ],
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '과정 정리',
      title: '이 일곱 개는 따로 떨어진 과목이 아닙니다',
      visual: '층위 연결 스택 도식 (아래에서 위로)',
    });
    layerStack(s, {
      x: 2.4, y: 2.25, w: 8.5,
      layers: [
        { label: 'GPU 워크로드 — 그 위에서 도는 최신 작업', fill: '5FB3E4', color: C.navy, h: 0.55, size: 14 },
        { label: '컨테이너 — 커널을 공유하며 격리', fill: C.blue, color: C.white, h: 0.55, size: 14 },
        { label: '클라우드 — 그 전부를 API로 빌리기', fill: C.blueMid, color: C.white, h: 0.55, size: 14 },
        { label: '네트워크 — 그 위를 오가는 패킷', fill: '0B3D6B', color: C.white, h: 0.55, size: 14 },
        { label: '리눅스 — 커널을 다루는 명령어', fill: C.navy, color: C.white, h: 0.55, size: 14 },
        { label: '하드웨어와 커널 — 자원을 중재한다', fill: C.navyDeep, color: C.white, h: 0.55, size: 14 },
      ],
      gap: 0.08,
    });
    note(s, {
      y: 6.15,
      text: '문제가 생겼을 때 “어느 층인가”를 먼저 묻는 것이 진단의 시작입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '다음 단계',
      title: '각자 관심 방향으로 이어가기',
      visual: '5개 방향 카드',
    });
    const nexts = [
      ['리눅스를 더', 'Bash 스크립팅, 로그 분석, 성능 튜닝 (sar, perf)'],
      ['네트워크를 더', 'VLAN·라우팅 프로토콜 실습, 방화벽 정책 설계'],
      ['클라우드를 더', '실제 계정으로 Terraform 실습, VPC 설계'],
      ['컨테이너를 더', 'Docker 실습 후 쿠버네티스'],
      ['GPU를 더', 'CUDA 기초, 분산 학습 프레임워크, MIG 운영'],
    ];
    let y = 2.25;
    nexts.forEach((n) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 0.7, rectRadius: 0.06,
        fill: { color: C.blueSoft }, line: { type: 'none' },
      });
      s.addText(n[0], {
        isTextBox: true, x: L.ml + 0.32, y, w: 3.0, h: 0.7,
        fontFace: F.head, fontSize: 16, color: C.blueMid, valign: 'middle', margin: 0,
      });
      s.addText(n[1], {
        isTextBox: true, x: L.ml + 3.5, y, w: 8.0, h: 0.7,
        fontFace: F.body, fontSize: 14.5, color: C.ink, valign: 'middle', margin: 0,
      });
      y += 0.82;
    });
    note(s, {
      y: 6.35,
      text: '수업 노트와 더 읽을 자료는 강의 아카이브에 정리해 두었습니다.',
      tone: 'blue', label: '자료',
    });
  }

  {
    const s = content(pres, { ...f, kicker: '복습', title: '스스로 답해 보기', visual: '번호 매긴 질문 목록' });
    const qs = [
      '기존 데이터센터에 GPU 서버를 넣을 때 랙 공간보다 먼저 확인해야 할 것은?',
      'GPU 8장을 꽂으려면 PCIe 레인이 왜 부족해지는가? 어떻게 해결하는가?',
      'NVLink가 PCIe보다 중요한 이유를 분산 학습 관점에서 설명해 보자.',
      'nvidia-smi 의 CUDA Version 은 무엇을 뜻하는가?',
      'GPU 사용률이 낮을 때 GPU가 아니라 어디를 먼저 봐야 하는가?',
      'Xid 79가 뜨면 무엇을 의심해야 하는가?',
      '한 대에는 nvidia-smi를 쓰는데 클러스터에는 DCGM을 쓰는 이유는?',
    ];
    let y = 2.2;
    qs.forEach((q, i) => {
      s.addShape('roundRect', { x: L.ml, y, w: 0.42, h: 0.42, rectRadius: 0.09, fill: { color: C.blueSoft }, line: { type: 'none' } });
      s.addText(String(i + 1), {
        isTextBox: true, x: L.ml, y, w: 0.42, h: 0.42,
        fontFace: F.head, fontSize: 12.5, color: C.blueMid, align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(q, {
        isTextBox: true, x: L.ml + 0.6, y, w: L.cw - 0.6, h: 0.42,
        fontFace: F.body, fontSize: 15, color: C.ink, valign: 'middle', margin: 0,
      });
      y += 0.62;
    });
  }

  closing(pres, {
    course: COURSE,
    message: '7일 동안 고생하셨습니다',
    sub: '수업 노트와 강의자료는 강의 아카이브에서 계속 보실 수 있습니다',
  });
  return pres;
}
