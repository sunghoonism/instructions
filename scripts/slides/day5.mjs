/**
 * 5일차 (9/9) — 클라우드 서비스 기초 + Terraform IaC 입문
 * 원본: src/content/posts/2026-09-day5-cloud-and-terraform.md
 */
import {
  C, F, L,
  createDeck, titleSlide, agendaSlide, divider, content, callout, closing,
  bullets, table, code, note, box, arrow, connect, flow, layerStack, speak,
} from './theme.mjs';
import { part0 } from './part0.mjs';

const COURSE = '데이터센터 서버·네트워크 엔지니어 기초 과정';
const FOOT = '5일차 · 클라우드 서비스 기초';

export const meta = {
  day: 5,
  date: '2026-09-09',
  file: '260909_데이터센터-서버네트워크-기초_5일차.pptx',
  title: '인프라를 빌려 쓰는 방식, 그리고 코드로 만드는 방식',
};

export function build() {
  const pres = createDeck({ title: `${COURSE} 5일차`, subject: meta.title });
  const f = { footerLabel: FOOT };

  titleSlide(pres, {
    course: COURSE,
    day: '5일차',
    title: '인프라를 빌려 쓰는 방식,\n그리고 코드로 만드는 방식',
    subtitle: '“서버를 산다”가 “서버를 빌린다”로 바뀌면 무엇이 달라지는가',
    date: '2026. 9. 9.(수) 19:00 – 22:00',
  });

  agendaSlide(pres, {
    ...f,
    chapters: [
      { title: '클라우드는 무엇을 바꿨는가', desc: '온프레미스의 한계에서 클라우드 네이티브까지' },
      { title: 'IaaS · PaaS · SaaS', desc: '어디까지 내가 책임지는가' },
      { title: '배포 모델과 가용 영역', desc: '퍼블릭 · 프라이빗 · 하이브리드 · 멀티' },
      { title: 'Terraform IaC 입문', desc: '선언 · 상태 파일 · plan → apply' },
    ],
  });

  /* ══ 0부 — 개념·용어 (기초 과정용) ═════════════ */
  part0(5, pres, f);

  /* ══ Ⅰ. 클라우드는 무엇을 바꿨는가 ═══════════ */
  divider(pres, {
    no: 1, title: '클라우드는 무엇을 바꿨는가',
    desc: '온프레미스가 부딪힌 벽에서 출발합니다',
    items: ['서버 하나 들이는 데 두 달', '가상화로도 안 풀린 것', 'API로 인프라를 다루기', '클라우드 네이티브'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '온프레미스',
      title: '서버 한 대를 들이는 데 걸리는 시간',
      visual: '조달 절차 흐름도 (2~8주) + 문제 4가지',
    });
    flow(s, {
      x: L.ml, y: 2.35, w: L.cw, h: 0.9,
      items: ['사양 결정', '견적 · 결재', '발주 · 입고', '랙 설치', 'OS 설치'],
      gap: 0.32, size: 14,
    });
    s.addText('2 ~ 8주', {
      isTextBox: true, x: L.ml, y: 3.35, w: L.cw, h: 0.4,
      fontFace: F.head, fontSize: 18, color: C.red, align: 'center', margin: 0,
    });
    const probs = [
      ['속도', '아이디어 검증에 두 달'],
      ['예측', '트래픽을 미리 맞춰 사야 하는데'],
      ['낭비', '피크에 맞추면 평소에 놀고'],
      ['활용률', 'CPU 사용률 한 자릿수 서버들'],
    ];
    probs.forEach((p, i) => {
      const w = (L.cw - 3 * 0.3) / 4;
      box(s, {
        x: L.ml + i * (w + 0.3), y: 4.05, w, h: 1.25,
        fill: C.amberSoft, border: null, text: p[0], sub: p[1], color: C.amber, size: 18,
      });
    });
    note(s, {
      y: 5.6,
      text: '마지막 문제를 푼 게 가상화입니다. 그런데 가상화로도 관리 복잡성, 물리 서버 한계, 초기 투자는 그대로 남았습니다.',
      tone: 'blue',
    });
  }

  callout(pres, {
    ...f,
    kicker: '가장 자주 하는 오해',
    text: '클라우드는 “가상 서버를 빌려주는 서비스”가 아닙니다.\n가상화된 인프라를 API로 관리할 수 있게 만든 서비스 모델입니다.',
    sub: '핵심은 “빌린다”가 아니라 “API로 요청한다”입니다.\n사람이 콘솔에 앉아 하던 일을 코드가 호출로 대신하게 된 것 — 이게 클라우드가 바꾼 본질입니다.',
  });

  {
    const s = content(pres, {
      ...f, kicker: '비교',
      title: '온프레미스 가상화와 클라우드',
      visual: '5개 축 비교 표',
    });
    table(s, {
      y: 2.3,
      head: ['구분', '온프레미스 가상화', '클라우드'],
      colW: [2.8, 4.485, 4.485],
      rowH: 0.6,
      rows: [
        ['인프라 소유', '직접 구매', '제공자 소유'],
        ['확장 방식', '관리자가 수동으로', 'API 호출 / 자동 스케일링'],
        ['관리 주체', '내부 IT팀', '클라우드 제공자'],
        ['비용 구조', '초기 투자 (CapEx)', '사용량 기반 (OpEx)'],
        ['글로벌 확장', '현지에 데이터센터 구축', '리전 선택'],
      ],
    });
    note(s, {
      y: 5.7,
      text: '비용 구조가 바뀌면 의사결정이 바뀝니다. 서버를 사려면 결재를 받아야 하지만, 한 시간 빌리는 데 몇 백 원이면 그냥 해 봅니다. “싸게 실험하고 빨리 실패할 수 있는 인프라” — 이게 클라우드의 진짜 효과입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '클라우드 네이티브',
      title: '쓰는 것과 맞게 설계하는 것은 다르다',
      visual: '다섯 축 카드 + 다루는 날 표시',
    });
    box(s, {
      x: L.ml, y: 2.2, w: L.cw, h: 0.9, fill: C.navy, border: null,
      text: '클라우드를 사용하는 것(Use Cloud)  ≠  클라우드에 맞게 설계하는 것(Design for Cloud)',
      color: C.white, size: 17,
    });
    table(s, {
      y: 3.25,
      head: ['축', '설명', '대표 기술', '다루는 날'],
      colW: [2.4, 5.2, 2.6, 1.57],
      rowH: 0.45,
      rows: [
        ['컨테이너', '앱과 실행 환경을 묶어 어디서나 실행', 'Docker', '6일차'],
        ['오케스트레이션', '자동 배포·확장·복구', 'Kubernetes', '6일차'],
        ['CI/CD', '변경이 자동으로 빌드·테스트·배포', 'GitHub Actions', '—'],
        ['마이크로서비스', '기능을 작게 나누어 독립 배포', '—', '—'],
        ['복원력', '일부가 죽어도 전체는 유지', 'Istio', '—'],
      ],
    });
    note(s, {
      y: 6.1,
      text: '이 다섯은 따로 떨어진 도구가 아닙니다. 순서가 있습니다.',
      tone: 'green', label: '요점',
    });
    speak(s, '컨테이너가 있어야 오케스트레이션이 가능하고, 오케스트레이션이 있어야 마이크로서비스를 감당할 수 있고, 그래야 복원력이 성립합니다.');
  }

  /* ══ Ⅱ. IaaS · PaaS · SaaS ══════════════════ */
  divider(pres, {
    no: 2, title: 'IaaS · PaaS · SaaS',
    desc: '외우는 게 아니라 경계선을 긋는 것',
    items: ['인프라 스택 아홉 층', '어디까지를 제공자가 맡는가', '트레이드오프', '데이터센터 엔지니어에게 주는 의미'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '책임 경계',
      title: '스택 아홉 층 중 어디까지를 제공자가 맡는가',
      visual: '4열 스택 비교 도식 (온프레미스 / IaaS / PaaS / SaaS)',
    });
    const stack = ['Application', 'Data', 'Runtime', 'Middleware', 'O/S', 'Virtualization', 'Servers', 'Storage', 'Networking'];
    const models = [
      ['온프레미스', 0],
      ['IaaS', 4],
      ['PaaS', 2],
      ['SaaS', 0],
    ];
    // provider 가 맡는 층수: 온프레미스 0, IaaS 4(아래 4개), PaaS 7, SaaS 9
    const providerLayers = { '온프레미스': 0, IaaS: 4, PaaS: 7, SaaS: 9 };
    const colW = 2.45;
    models.forEach((m, mi) => {
      const x = L.ml + mi * (colW + 0.36);
      s.addText(m[0], {
        isTextBox: true, x, y: 2.1, w: colW, h: 0.36,
        fontFace: F.head, fontSize: 15, color: C.navy, align: 'center', margin: 0,
      });
      stack.forEach((layer, li) => {
        const fromBottom = stack.length - 1 - li;
        const isProvider = fromBottom < providerLayers[m[0]];
        s.addShape('rect', {
          x, y: 2.55 + li * 0.47, w: colW, h: 0.42,
          fill: { color: isProvider ? C.blue : C.bg },
          line: { color: C.white, width: 1 },
        });
        s.addText(layer, {
          isTextBox: true, x, y: 2.55 + li * 0.47, w: colW, h: 0.42,
          fontFace: F.body, fontSize: 10.5,
          color: isProvider ? C.white : C.gray,
          align: 'center', valign: 'middle', margin: 0,
        });
      });
    });
    // 범례 — 열 오른쪽 여백에
    s.addShape('rect', { x: 12.02, y: 2.55, w: 0.26, h: 0.4, fill: { color: C.blue }, line: { type: 'none' } });
    s.addText('제공자', {
      isTextBox: true, x: 12.34, y: 2.55, w: 0.95, h: 0.4,
      fontFace: F.body, fontSize: 10.5, color: C.gray, valign: 'middle', margin: 0,
    });
    s.addShape('rect', { x: 12.02, y: 3.05, w: 0.26, h: 0.4, fill: { color: C.bg }, line: { color: C.line, width: 1 } });
    s.addText('나', {
      isTextBox: true, x: 12.34, y: 3.05, w: 0.95, h: 0.4,
      fontFace: F.body, fontSize: 10.5, color: C.gray, valign: 'middle', margin: 0,
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '책임 경계',
      title: '트레이드오프는 항상 같다',
      visual: '비유 3단 카드 + 트레이드오프 문장',
    });
    const models = [
      ['IaaS', 'OS 위 전부', 'EC2, Compute Engine', '빈 땅을 빌려 집을 짓는다'],
      ['PaaS', '코드와 데이터만', 'App Engine, Heroku', '지어진 집에 들어가 산다'],
      ['SaaS', '데이터만 (설정 수준)', 'Gmail, Slack', '호텔에 묵는다'],
    ];
    models.forEach((m, i) => {
      const w = (L.cw - 2 * 0.4) / 3;
      const x = L.ml + i * (w + 0.4);
      s.addShape('roundRect', {
        x, y: 2.3, w, h: 2.3, rectRadius: 0.07,
        fill: { color: C.white }, line: { color: C.line, width: 1 },
      });
      s.addText(m[0], {
        isTextBox: true, x: x + 0.3, y: 2.55, w: w - 0.6, h: 0.44,
        fontFace: F.head, fontSize: 22, color: C.blueMid, margin: 0,
      });
      s.addText(`내가 관리 — ${m[1]}`, {
        isTextBox: true, x: x + 0.3, y: 3.1, w: w - 0.6, h: 0.34,
        fontFace: F.body, fontSize: 13.5, color: C.navy, margin: 0,
      });
      s.addText(m[2], {
        isTextBox: true, x: x + 0.3, y: 3.5, w: w - 0.6, h: 0.34,
        fontFace: F.body, fontSize: 12.5, color: C.gray, margin: 0,
      });
      s.addText(`“${m[3]}”`, {
        isTextBox: true, x: x + 0.3, y: 3.95, w: w - 0.6, h: 0.4,
        fontFace: F.head, fontSize: 13.5, color: C.blue, margin: 0,
      });
    });
    box(s, {
      x: L.ml, y: 4.95, w: L.cw, h: 0.9, fill: C.navy, border: null,
      text: '제공자가 많이 맡을수록 편하지만, 통제권과 이식성은 줄어든다', color: C.white, size: 19,
    });
    note(s, {
      y: 6.05,
      text: 'IaaS를 쓴다는 건 OS부터 위는 여전히 내 책임이라는 뜻입니다. 2~4일차에 배운 리눅스와 네트워크 지식이 클라우드로 옮겨도 그대로 필요한 이유입니다.',
      tone: 'green', label: '연결',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '배포 모델',
      title: '누가 소유하고 누가 접근하는가',
      visual: '4개 배포 모델 카드 + 리전/AZ 도식',
    });
    table(s, {
      y: 2.2,
      head: ['모델', '설명', '언제'],
      colW: [2.6, 5.0, 4.17],
      rowH: 0.46,
      rows: [
        ['퍼블릭', '제공자 인프라를 여럿이 공유', '대부분의 경우'],
        ['프라이빗', '우리만 쓰는 클라우드', '규제·보안 요구가 강할 때'],
        ['하이브리드', '둘을 연결해서 사용', '민감 데이터는 안에, 나머지는 밖에'],
        ['멀티 클라우드', '여러 제공자를 동시에', '종속 회피, 지역·가격 최적화'],
      ],
    });
    box(s, { x: L.ml, y: 4.55, w: 5.6, h: 1.3, fill: C.blueSoft, border: C.blueLine, text: '리전 (Region)', sub: '지리적 위치 — 서울, 도쿄, 버지니아', size: 17 });
    box(s, { x: L.ml + 6.17, y: 4.55, w: 5.6, h: 1.3, fill: C.bg, border: C.line, text: '가용 영역 (AZ)', sub: '한 리전 안의 분리된 데이터센터', size: 17 });
    note(s, {
      y: 6.05,
      text: '“AZ 두 곳 이상에 나눠 배치하라” — 1일차의 단일 장애점 제거가 클라우드에서 표현된 형태입니다.',
      tone: 'green', label: '연결',
    });
  }

  /* ══ Ⅲ. Terraform ═══════════════════════════ */
  divider(pres, {
    no: 3, title: 'Terraform IaC 입문',
    desc: '클라우드가 API를 제공했으니, 이제 코드로 부를 수 있다',
    items: ['수작업 구성의 문제', '선언형과 멱등성', '상태 파일이 하는 일', 'init → plan → apply → destroy'],
  });

  {
    const s = content(pres, {
      ...f, kicker: 'IaC',
      title: '왜 굳이 코드로 해야 할까 — 클릭이 더 쉬운데',
      visual: '수작업의 문제 4가지 카드',
    });
    const probs = [
      ['재현 불가능', '3개월 전에 만든 서버를 똑같이 다시 만들 수 있습니까?'],
      ['기록 없음', '누가 언제 무엇을 왜 바꿨는지 알 수 없습니다'],
      ['환경 불일치', '개발·스테이징·운영이 조금씩 다릅니다. 그 “조금”이 사고를 냅니다'],
      ['검토 불가', '인프라 변경을 동료가 리뷰할 방법이 없습니다'],
    ];
    let y = 2.35;
    probs.forEach((p) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 0.85, rectRadius: 0.06,
        fill: { color: C.amberSoft }, line: { type: 'none' },
      });
      s.addText(p[0], {
        isTextBox: true, x: L.ml + 0.3, y, w: 2.8, h: 0.85,
        fontFace: F.head, fontSize: 17, color: C.amber, valign: 'middle', margin: 0,
      });
      s.addText(p[1], {
        isTextBox: true, x: L.ml + 3.3, y, w: 8.2, h: 0.85,
        fontFace: F.body, fontSize: 14.5, color: C.ink, valign: 'middle', margin: 0,
      });
      y += 1.0;
    });
    note(s, {
      y: 6.3,
      text: 'IaC는 인프라 구성을 코드로 적어 이 문제를 풉니다. 코드니까 Git에 넣고, 리뷰하고, 되돌릴 수 있습니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Terraform',
      title: '명령형이 아니라 선언형',
      visual: '명령형/선언형 대비 카드 + 멱등성 설명',
    });
    box(s, {
      x: L.ml, y: 2.3, w: 5.6, h: 1.9, fill: C.bg, border: C.line,
      text: '명령형', sub: '“서버를 만들어라. 그 다음 디스크를 붙여라…”', size: 20,
    });
    box(s, {
      x: L.ml + 6.17, y: 2.3, w: 5.6, h: 1.9, fill: C.blueSoft, border: C.blueLine,
      text: '선언형', sub: '“서버 3대가 이런 사양으로 있어야 한다”', size: 20,
    });
    bullets(s, [
      { text: '현재 상태와 원하는 상태의 차이만큼만 작업한다', bold: true },
      '이미 2대가 있으면 1대만 더 만든다',
      '같은 코드를 몇 번 실행해도 결과가 같다 — 멱등성(idempotency)',
    ], { y: 4.5, size: 16.5 });
    note(s, {
      y: 6.05,
      text: '6일차에 다룰 쿠버네티스도 똑같은 선언형 모델입니다.',
      tone: 'blue', label: '예고',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Terraform',
      title: '기본 문법 (HCL)',
      lead: '실습에서는 클라우드 계정 없이도 돌려볼 수 있게 local 프로바이더를 씁니다.',
      visual: '주석 달린 HCL 코드 블록',
    });
    code(s, {
      y: 2.4,
      lines: [
        'provider "local" {}                       # 어떤 플랫폼을 다룰 것인가',
        '',
        'variable "student_name" {                 # 입력값',
        '  type    = string',
        '  default = "lecture"',
        '}',
        '',
        'resource "local_file" "note" {            # 만들 대상',
        '  filename = "${path.module}/hello-${var.student_name}.txt"',
        '  content  = "안녕하세요, ${var.student_name}님."',
        '}',
      ],
      fontSize: 12.5,
    });
    note(s, {
      y: 6.05,
      text: 'AWS든 GCP든 프로바이더만 바뀔 뿐 워크플로우는 똑같습니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Terraform',
      title: '상태 파일(state)이 하는 일',
      lead: 'Terraform을 이해할 때 가장 중요한 개념입니다.',
      visual: '3자 대조 도식 (코드 ↔ 상태 파일 ↔ 실제 인프라)',
    });
    box(s, { x: 1.0, y: 2.75, w: 3.2, h: 1.3, fill: C.blueSoft, border: C.blueLine, text: '코드', sub: '원하는 상태', size: 18 });
    box(s, { x: 5.1, y: 2.75, w: 3.2, h: 1.3, fill: C.navy, border: null, text: '상태 파일', sub: '내가 만든 것에 대한 기억', color: C.white, size: 18 });
    box(s, { x: 9.2, y: 2.75, w: 3.2, h: 1.3, fill: C.bg, border: C.line, text: '실제 인프라', sub: '지금 있는 것', size: 18 });
    connect(s, 4.2, 3.4, 5.1, 3.4, { color: C.blue, width: 2, arrow: true });
    connect(s, 8.3, 3.4, 9.2, 3.4, { color: C.blue, width: 2, arrow: true });
    s.addText('이 셋을 대조해서 무엇을 만들고, 바꾸고, 지울지 결정합니다', {
      isTextBox: true, x: L.ml, y: 4.3, w: L.cw, h: 0.4,
      fontFace: F.head, fontSize: 16, color: C.navy, align: 'center', margin: 0,
    });
    bullets(s, [
      { text: '상태 파일을 손으로 고치지 마세요 — 장부가 틀어지면 판단을 못 합니다', bold: true },
      { text: '팀으로 쓸 때는 원격 백엔드(S3 등)에 두고 잠금을 겁니다', bold: true },
      { text: '민감 정보가 평문으로 들어갈 수 있습니다 — .gitignore 에 *.tfstate*', bold: true },
    ], { y: 4.95, size: 15.5 });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Terraform',
      title: 'plan 이 Terraform의 핵심 가치',
      visual: 'plan 출력 예시 + 기호 해설 표',
    });
    code(s, {
      y: 2.25,
      lines: [
        'Terraform will perform the following actions:',
        '',
        '  # local_file.note will be created',
        '  + resource "local_file" "note" {',
        '      + content  = "안녕하세요, lecture님..."',
        '      + filename = "./hello-lecture.txt"',
        '    }',
        '',
        'Plan: 1 to add, 0 to change, 0 to destroy.',
      ],
      fontSize: 13,
    });
    table(s, {
      y: 4.95,
      head: ['기호', '뜻'],
      colW: [2.0, 9.77],
      rowH: 0.34,
      rows: [
        ['+', '생성'],
        ['~', '수정'],
        ['-', '삭제'],
        [{ text: '-/+', options: { color: C.red } }, { text: '삭제 후 재생성 — 반드시 멈춰서 확인', options: { color: C.red, bold: true } }],
      ],
    });
    speak(s, '운영 데이터베이스가 -/+ 로 표시되면 apply 하는 순간 데이터가 날아갑니다. “인스턴스 타입만 바꿨는데 재생성”되는 경우가 실제로 있으니 반드시 멈춰서 확인하세요.');
  }

  {
    const s = content(pres, {
      ...f, kicker: '실습',
      title: '오늘 실습 순서',
      visual: '실습 명령 시퀀스 + 핵심 단계 강조',
    });
    code(s, {
      y: 2.25,
      lines: [
        'mkdir ~/tf-lab && cd ~/tf-lab',
        'vi main.tf                  # 앞 장의 예제 코드 입력',
        '',
        'terraform init              # 프로바이더 다운로드',
        'terraform plan              # 무엇이 생길지 확인',
        'terraform apply             # yes 입력',
        'cat terraform.tfstate       # 장부 들여다보기',
        '',
        'rm hello-lecture.txt        # 파일을 손으로 지운 뒤',
        'terraform plan              # ★ Terraform이 “없어졌다”를 감지하는지 확인',
        '',
        'terraform destroy           # 정리',
      ],
      fontSize: 12.5,
    });
    note(s, {
      y: 6.2,
      text: '★ 표시한 단계가 핵심입니다 — “선언한 상태를 유지한다”의 실제 동작.',
      tone: 'green', label: '핵심',
    });
  }

  /* ══ 마무리 ═══════════════════════════════════ */
  callout(pres, {
    ...f,
    kicker: '오늘의 정리',
    text: '클라우드는 인프라를 API로 다루게 만든 모델이고,\nIaC는 그 API 호출을 코드로 적어 재현 가능하게 만든다.',
    sub: '그리고 plan 은 실행 전에 무엇이 바뀔지 보여줍니다 — 클릭으로는 얻을 수 없는 것입니다.',
  });

  {
    const s = content(pres, {
      ...f, kicker: '다음 시간',
      title: '6일차 (9/10) — 컨테이너는 왜 데이터센터의 기본 단위가 되었나',
      visual: '가상화 진화 4단계 미리보기 흐름도',
    });
    flow(s, {
      x: L.ml, y: 2.9, w: L.cw, h: 1.4,
      items: [
        { text: '물리 서버', sub: '한 대에 하나' },
        { text: 'VM', sub: '하이퍼바이저' },
        { text: '컨테이너', sub: 'OS 수준 가상화' },
        { text: '오케스트레이션', sub: '자동 관리' },
      ],
      size: 16,
    });
    bullets(s, [
      '격리 수준 · 자원 효율 · 부팅 속도로 VM과 컨테이너를 비교',
      '리눅스 4대 기능(Namespace · Cgroups · UnionFS · 보안 모듈)이 격리를 만드는 법',
      '이미지 · 런타임 · 레지스트리의 역할 분담',
    ], { y: 4.75, size: 16 });
  }

  {
    const s = content(pres, { ...f, kicker: '복습', title: '스스로 답해 보기', visual: '번호 매긴 질문 목록' });
    const qs = [
      '“클라우드로 옮겼다”와 “클라우드 네이티브로 전환했다”는 어떻게 다른가?',
      'IaaS를 쓸 때 여전히 내가 책임져야 하는 것은 무엇인가?',
      '서비스를 AZ 두 곳 이상에 나눠 배치하라고 하는 이유는?',
      '선언형과 명령형의 차이를 Terraform 예로 설명해 보자.',
      '상태 파일(tfstate)을 Git에 커밋하면 안 되는 이유는?',
      'terraform plan 에서 -/+ 표시가 나오면 왜 멈춰야 하는가?',
    ];
    let y = 2.35;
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
      y += 0.7;
    });
  }

  closing(pres, { course: COURSE, sub: '5일차 · 클라우드 서비스 기초' });
  return pres;
}
