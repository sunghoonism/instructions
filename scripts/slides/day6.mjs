/**
 * 6일차 (9/10) — 컨테이너·가상화 기초 + 오케스트레이션 맛보기
 * 원본: src/content/posts/2026-09-day6-containers-and-orchestration.md
 */
import {
  C, F, L,
  createDeck, titleSlide, agendaSlide, divider, content, callout, closing,
  bullets, table, code, note, box, arrow, connect, flow, layerStack, speak,
} from './theme.mjs';
import { part0 } from './part0.mjs';

const COURSE = '데이터센터 서버·네트워크 엔지니어 기초 과정';
const FOOT = '6일차 · 컨테이너·가상화 기초';

export const meta = {
  day: 6,
  date: '2026-09-10',
  file: '260910_데이터센터-서버네트워크-기초_6일차.pptx',
  title: '컨테이너는 왜 데이터센터의 기본 단위가 되었나',
};

export function build() {
  const pres = createDeck({ title: `${COURSE} 6일차`, subject: meta.title });
  const f = { footerLabel: FOOT };

  titleSlide(pres, {
    course: COURSE,
    day: '6일차',
    title: '컨테이너는 왜\n데이터센터의 기본 단위가 되었나',
    subtitle: '컨테이너는 “가벼운 VM”이 아닙니다. 가상화하는 대상 자체가 다릅니다.',
    date: '2026. 9. 10.(목) 19:00 – 22:00',
  });

  agendaSlide(pres, {
    ...f,
    chapters: [
      { title: '가상화의 진화', desc: '물리 서버 → VM → 컨테이너' },
      { title: 'VM과 컨테이너 비교', desc: '격리 수준 · 자원 효율 · 부팅 속도' },
      { title: '컨테이너를 만드는 리눅스 4대 축', desc: 'Namespace · Cgroups · UnionFS · 보안' },
      { title: '이미지 · 런타임 · 레지스트리', desc: 'OCI 표준까지의 역사' },
      { title: '오케스트레이션이 필요해지는 지점', desc: 'Compose의 한계와 쿠버네티스' },
    ],
  });

  /* ══ 0부 — 개념·용어 (기초 과정용) ═════════════ */
  part0(6, pres, f);

  /* ══ Ⅰ. 가상화의 진화 ═══════════════════════ */
  divider(pres, {
    no: 1, title: '가상화의 진화',
    desc: '각 단계가 앞 단계의 무엇을 풀었는가',
    items: ['물리 서버 한 대에 서비스 하나', '하이퍼바이저와 VM', 'VM의 한계', '컨테이너 — OS 수준 가상화'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '1단계',
      title: '왜 “한 대에 하나”로 갔는가',
      lead: '한 서버에 여러 애플리케이션을 올리면 서로 간섭하기 때문입니다.',
      visual: '간섭 문제 3가지 카드 + 낮은 활용률 결과',
    });
    const probs = [
      ['자원 간섭', 'A가 메모리를 다 먹으면 B가 죽는다'],
      ['재시작 영향', 'A를 재부팅하면 B도 멈춘다'],
      ['의존성 충돌', 'A와 B가 요구하는 라이브러리 버전이 다르다'],
    ];
    probs.forEach((p, i) => {
      const w = (L.cw - 2 * 0.4) / 3;
      box(s, {
        x: L.ml + i * (w + 0.4), y: 2.45, w, h: 1.5,
        fill: C.amberSoft, border: null, text: p[0], sub: p[1], color: C.amber, size: 17,
      });
    });
    arrow(s, { x: 6.65, y: 4.1, len: 0.5, dir: 'down', color: C.gray });
    box(s, {
      x: L.ml, y: 4.75, w: L.cw, h: 1.0, fill: C.navy, border: null,
      text: '그 결과 — CPU 사용률이 한 자릿수인 서버들이 나란히 전기를 먹는 상태', color: C.white, size: 18,
    });
    note(s, {
      y: 5.95,
      text: '1일차에 본 그림 — 활용률 6%, 24%짜리 서버가 나란히 랙에 꽂혀 있는 상태 — 가 이겁니다.',
      tone: 'green', label: '연결',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '2단계',
      title: '하이퍼바이저 — Type 1과 Type 2',
      visual: 'Type 1 / Type 2 스택 도식 2단 비교',
    });
    layerStack(s, {
      x: 1.3, y: 2.35, w: 4.7, title: 'Type 1 (베어메탈)',
      layers: [
        { label: 'VM   VM   VM', fill: C.blueSoft, border: C.blueLine, h: 0.5 },
        { label: '하이퍼바이저', fill: C.blue, color: C.white, h: 0.5 },
        { label: '하드웨어', fill: C.bg, border: C.line, h: 0.5 },
      ],
      gap: 0.08,
    });
    layerStack(s, {
      x: 7.3, y: 2.35, w: 4.7, title: 'Type 2 (호스트형)',
      layers: [
        { label: 'VM   VM', fill: C.blueSoft, border: C.blueLine, h: 0.5 },
        { label: '하이퍼바이저', fill: C.blue, color: C.white, h: 0.5 },
        { label: '호스트 OS', fill: C.navy, color: C.white, h: 0.5 },
        { label: '하드웨어', fill: C.bg, border: C.line, h: 0.5 },
      ],
      gap: 0.08,
    });
    table(s, {
      y: 4.85,
      head: ['구분', 'Type 1', 'Type 2'],
      colW: [2.4, 4.685, 4.685],
      rowH: 0.42,
      rows: [
        ['용도', '서버·데이터센터', '개인 PC·테스트'],
        ['대표', 'VMware ESXi, Hyper-V, KVM, Xen', 'VirtualBox, VMware Workstation'],
      ],
    });
    note(s, {
      y: 6.25,
      text: '2일차부터 쓰고 있는 VirtualBox가 Type 2입니다. 층이 하나 더 있습니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '3단계',
      title: 'VM의 한계 — 게스트 OS를 통째로 복제한다',
      visual: 'VM 3대에 중복되는 OS 스택 도식 + 비용 목록',
    });
    [0, 1, 2].forEach((i) => {
      const x = 1.4 + i * 3.6;
      layerStack(s, {
        x, y: 2.3, w: 3.1,
        layers: [
          { label: 'App', fill: C.blueSoft, border: C.blueLine, h: 0.42 },
          { label: 'Bin / Library', fill: C.blueSoft, border: C.blueLine, h: 0.42 },
          { label: 'Guest OS', fill: C.amber, color: C.white, h: 0.55 },
        ],
        gap: 0.06,
      });
    });
    s.addText('← 실제로 필요한 건 애플리케이션 3개뿐인데, 커널·라이브러리·데몬이 3벌', {
      isTextBox: true, x: L.ml, y: 4.05, w: L.cw, h: 0.4,
      fontFace: F.head, fontSize: 15, color: C.amber, align: 'center', margin: 0,
    });
    const costs = [
      ['이미지 크기', '수 GB — 복사·전송이 느림'],
      ['부팅 시간', '수십 초 ~ 수 분'],
      ['메모리 오버헤드', '각 VM이 자기 OS용 메모리를 따로'],
      ['집적도', '서버 한 대에 올릴 수 있는 수가 제한'],
    ];
    let y = 4.5;
    costs.forEach((cst) => {
      s.addText(cst[0], {
        isTextBox: true, x: L.ml, y, w: 3.0, h: 0.4,
        fontFace: F.head, fontSize: 15, color: C.navy, valign: 'middle', margin: 0,
      });
      s.addText(cst[1], {
        isTextBox: true, x: L.ml + 3.2, y, w: 8.4, h: 0.4,
        fontFace: F.body, fontSize: 14.5, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.44;
    });
    note(s, {
      y: 6.35,
      text: '몇 분 안에 서버를 늘려야 하는 시대에 부팅 시간 3분은 너무 깁니다.',
      tone: 'amber',
    });
  }

  callout(pres, {
    ...f,
    kicker: '4단계',
    text: '하드웨어를 나눌 게 아니라, 운영체제를 나누자.',
    sub: '호스트의 커널을 공유하고, 애플리케이션마다 격리된 사용자 공간만 따로 줍니다.\n3일차에 본 “커널 공간 / 사용자 공간” 경계가 여기서 쓰입니다.',
  });

  /* ══ Ⅱ. VM과 컨테이너 비교 ═══════════════════ */
  divider(pres, {
    no: 2, title: 'VM과 컨테이너 비교',
    desc: '“컨테이너가 좋다”가 아니라 “목적이 다르다”',
    items: ['구조 비교 — Guest OS 세 줄이 사라진다', '격리 수준 · 자원 효율 · 부팅 속도', '언제 무엇을 쓸 것인가'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '구조',
      title: 'Guest OS 세 줄이 사라진 것 — 그게 전부입니다',
      visual: 'VM 스택 vs 컨테이너 스택 나란히 비교 도식',
    });
    // VM 쪽
    s.addText('VM', {
      isTextBox: true, x: 1.3, y: 2.1, w: 4.8, h: 0.34,
      fontFace: F.head, fontSize: 17, color: C.navy, align: 'center', margin: 0,
    });
    [0, 1, 2].forEach((i) => {
      const x = 1.3 + i * 1.62;
      s.addShape('rect', { x, y: 2.5, w: 1.5, h: 0.38, fill: { color: C.blueSoft }, line: { color: C.white, width: 1 } });
      s.addText('App', { isTextBox: true, x, y: 2.5, w: 1.5, h: 0.38, fontFace: F.body, fontSize: 11, color: C.navy, align: 'center', valign: 'middle', margin: 0 });
      s.addShape('rect', { x, y: 2.9, w: 1.5, h: 0.38, fill: { color: C.blueSoft }, line: { color: C.white, width: 1 } });
      s.addText('Bin/lib', { isTextBox: true, x, y: 2.9, w: 1.5, h: 0.38, fontFace: F.body, fontSize: 10.5, color: C.navy, align: 'center', valign: 'middle', margin: 0 });
      s.addShape('rect', { x, y: 3.3, w: 1.5, h: 0.5, fill: { color: C.amber }, line: { color: C.white, width: 1 } });
      s.addText('Guest OS', { isTextBox: true, x, y: 3.3, w: 1.5, h: 0.5, fontFace: F.head, fontSize: 10.5, color: C.white, align: 'center', valign: 'middle', margin: 0 });
    });
    ['Hypervisor', 'Host OS', 'Physical Hardware'].forEach((lb, i) => {
      s.addShape('rect', { x: 1.3, y: 3.9 + i * 0.5, w: 4.74, h: 0.44, fill: { color: i === 0 ? C.blue : C.bg }, line: { color: C.white, width: 1 } });
      s.addText(lb, { isTextBox: true, x: 1.3, y: 3.9 + i * 0.5, w: 4.74, h: 0.44, fontFace: F.head, fontSize: 12, color: i === 0 ? C.white : C.navy, align: 'center', valign: 'middle', margin: 0 });
    });
    // 컨테이너 쪽
    s.addText('컨테이너', {
      isTextBox: true, x: 7.3, y: 2.1, w: 4.8, h: 0.34,
      fontFace: F.head, fontSize: 17, color: C.blueMid, align: 'center', margin: 0,
    });
    [0, 1, 2].forEach((i) => {
      const x = 7.3 + i * 1.62;
      s.addShape('rect', { x, y: 2.9, w: 1.5, h: 0.38, fill: { color: C.blueSoft }, line: { color: C.white, width: 1 } });
      s.addText('App', { isTextBox: true, x, y: 2.9, w: 1.5, h: 0.38, fontFace: F.body, fontSize: 11, color: C.navy, align: 'center', valign: 'middle', margin: 0 });
      s.addShape('rect', { x, y: 3.3, w: 1.5, h: 0.5, fill: { color: C.blueSoft }, line: { color: C.white, width: 1 } });
      s.addText('Bin/lib', { isTextBox: true, x, y: 3.3, w: 1.5, h: 0.5, fontFace: F.body, fontSize: 10.5, color: C.navy, align: 'center', valign: 'middle', margin: 0 });
    });
    ['Container Runtime', 'Host OS  (커널 하나를 공유)', 'Physical Hardware'].forEach((lb, i) => {
      s.addShape('rect', { x: 7.3, y: 3.9 + i * 0.5, w: 4.74, h: 0.44, fill: { color: i === 0 ? C.blue : i === 1 ? C.navy : C.bg }, line: { color: C.white, width: 1 } });
      s.addText(lb, { isTextBox: true, x: 7.3, y: 3.9 + i * 0.5, w: 4.74, h: 0.44, fontFace: F.head, fontSize: 12, color: i === 2 ? C.navy : C.white, align: 'center', valign: 'middle', margin: 0 });
    });
    note(s, {
      y: 5.65,
      text: '왼쪽에만 있는 주황색 Guest OS 세 칸 — 컨테이너가 가벼운 이유는 이게 전부입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '비교',
      title: '표로 정리',
      visual: '8개 축 비교 표',
    });
    table(s, {
      y: 2.15,
      head: ['항목', '가상머신(VM)', '컨테이너'],
      colW: [3.0, 4.385, 4.385],
      rowH: 0.5,
      rows: [
        ['가상화 대상', '하드웨어', '운영체제'],
        ['커널', 'VM마다 독립', '호스트 커널 공유'],
        ['실행 단위', 'OS 단위', '프로세스 단위'],
        ['부팅 속도', '수십 초 ~ 수 분', '수 초 이내'],
        ['이미지 크기', '수 GB', '수백 MB 이하'],
        ['격리 수준', '완전한 OS 수준', '프로세스 수준'],
        ['집적도', '서버당 수십 대', '서버당 수백 개'],
        ['다른 OS 실행', '가능', '불가 (커널 공유)'],
      ],
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '비교',
      title: '격리는 컨테이너가 더 약하다 — 분명히 해야 할 것',
      visual: 'VM을 써야 하는 경우 목록 + 실무 조합 도식',
    });
    bullets(s, [
      { text: '컨테이너는 커널을 공유하므로 커널 취약점이 모든 컨테이너에 함께 노출된다', bold: true },
      '신뢰할 수 없는 코드를 실행할 때 (멀티테넌트 환경)',
      '규제상 강한 격리가 요구될 때',
      '다른 OS 커널이 필요할 때',
    ], { y: 2.3, size: 16.5 });
    layerStack(s, {
      x: 3.3, y: 4.1, w: 6.7,
      layers: [
        { label: '컨테이너   컨테이너   컨테이너', fill: C.blueSoft, border: C.blueLine, h: 0.5 },
        { label: 'VM (테넌트 격리)', fill: C.blue, color: C.white, h: 0.5 },
        { label: '물리 서버', fill: C.bg, border: C.line, h: 0.5 },
      ],
      gap: 0.08,
    });
    note(s, {
      y: 6.05,
      text: '실제로 클라우드에서는 VM 위에 컨테이너를 올리는 조합을 가장 많이 씁니다. VM으로 테넌트를 격리하고, 그 안에서 컨테이너로 밀도를 얻는 것입니다.',
      tone: 'green', label: '실무',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '비교',
      title: '부팅 속도가 운영 방식을 바꾼다',
      visual: '수 초 부팅이 가능하게 하는 3가지 운영 방식 카드',
    });
    const ways = [
      ['오토스케일링', '트래픽이 튀면 30초 안에 인스턴스를 늘린다'],
      ['롤링 업데이트', '하나씩 교체하며 무중단 배포'],
      ['불변 인프라', '고쳐 쓰지 않고 버리고 새로 만든다'],
    ];
    let y = 2.45;
    ways.forEach((w) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 1.0, rectRadius: 0.06,
        fill: { color: C.blueSoft }, line: { type: 'none' },
      });
      s.addText(w[0], {
        isTextBox: true, x: L.ml + 0.35, y, w: 3.2, h: 1.0,
        fontFace: F.head, fontSize: 18, color: C.blueMid, valign: 'middle', margin: 0,
      });
      s.addText(w[1], {
        isTextBox: true, x: L.ml + 3.8, y, w: 7.7, h: 1.0,
        fontFace: F.body, fontSize: 15, color: C.ink, valign: 'middle', margin: 0,
      });
      y += 1.2;
    });
    note(s, {
      y: 6.0,
      text: '고쳐 쓰지 않고 버리고 새로 만들면 “이 서버만 이상하다”는 문제가 사라집니다.',
      tone: 'green', label: '요점',
    });
  }

  /* ══ Ⅲ. 리눅스 4대 축 ═══════════════════════ */
  divider(pres, {
    no: 3, title: '컨테이너를 만드는 리눅스 4대 축',
    desc: '컨테이너는 새로 발명된 기술이 아니라 리눅스 기능들의 조합입니다',
    items: ['Namespace — 보이는 범위', 'Cgroups — 쓸 수 있는 양', 'UnionFS — 레이어', '보안 모듈 — 침범 차단'],
  });

  {
    const s = content(pres, {
      ...f, kicker: 'Namespace',
      title: '보이는 범위를 나눈다',
      visual: '네임스페이스 6종 표 + 직접 확인 명령',
    });
    table(s, {
      y: 2.2,
      head: ['네임스페이스', '격리 대상'],
      colW: [3.4, 8.37],
      rowH: 0.4,
      rows: [
        ['PID', '프로세스 ID'],
        ['NET', '네트워크 인터페이스, 라우팅 테이블, 포트'],
        ['MNT', '마운트 지점 (파일시스템)'],
        ['UTS', '호스트명'],
        ['IPC', '프로세스 간 통신'],
        ['USER', '사용자·그룹 ID'],
      ],
    });
    code(s, {
      y: 4.95,
      lines: [
        'ls -l /proc/self/ns/                          # 현재 셸이 속한 네임스페이스들',
        'sudo unshare --pid --fork --mount-proc bash   # 새 PID 네임스페이스에서 셸 실행',
        'ps aux                                        # 프로세스가 몇 개 안 보임',
      ],
    });
    note(s, {
      y: 6.3,
      text: '같은 커널을 쓰면서도 서로 다른 세상처럼 보이게 만드는 기술입니다.',
      tone: 'green', label: '연결',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Cgroups · UnionFS',
      title: '쓸 수 있는 양을 나누고, 레이어를 겹친다',
      visual: 'Cgroups 제한 도식 + 이미지 레이어 스택 도식',
    });
    s.addText('Cgroups — 자원 제한', {
      isTextBox: true, x: L.ml, y: 2.15, w: 5.6, h: 0.36,
      fontFace: F.head, fontSize: 17, color: C.navy, margin: 0,
    });
    code(s, {
      x: L.ml, y: 2.6, w: 5.6, fontSize: 12,
      lines: ['docker run \\', '  --memory=512m \\', '  --cpus=1.5 nginx'],
    });
    s.addText('없으면 컨테이너 하나가 메모리를 다 먹어\n같은 호스트의 다른 컨테이너를 전부 죽입니다.', {
      isTextBox: true, x: L.ml, y: 4.2, w: 5.6, h: 0.8,
      fontFace: F.body, fontSize: 13.5, color: C.gray, lineSpacingMultiple: 1.3, margin: 0,
    });

    s.addText('UnionFS / OverlayFS — 레이어', {
      isTextBox: true, x: L.ml + 6.17, y: 2.15, w: 5.6, h: 0.36,
      fontFace: F.head, fontSize: 17, color: C.navy, margin: 0,
    });
    layerStack(s, {
      x: L.ml + 6.17, y: 2.6, w: 5.6,
      layers: [
        { label: '쓰기 가능 레이어 (컨테이너)', fill: C.blue, color: C.white, h: 0.48 },
        { label: '레이어 3 — 애플리케이션 코드', fill: C.blueSoft, border: C.blueLine, h: 0.44 },
        { label: '레이어 2 — 파이썬 패키지', fill: C.blueSoft, border: C.blueLine, h: 0.44 },
        { label: '레이어 1 — 우분투 베이스', fill: C.bg, border: C.line, h: 0.44 },
      ],
      gap: 0.06,
    });
    s.addText('공통 레이어는 여러 이미지가 공유 — 디스크와 다운로드 시간을 아낍니다.', {
      isTextBox: true, x: L.ml + 6.17, y: 4.75, w: 5.6, h: 0.6,
      fontFace: F.body, fontSize: 13, color: C.gray, lineSpacingMultiple: 1.3, margin: 0,
    });
    note(s, {
      y: 5.6,
      text: 'Copy-on-Write — 컨테이너가 이미지 안의 파일을 수정하면 그 파일이 쓰기 레이어로 복사된 뒤 수정됩니다. 원본은 그대로 남습니다.',
      tone: 'blue',
    });
    note(s, {
      y: 6.3,
      text: '컨테이너를 삭제하면 쓰기 레이어도 사라집니다. 남길 데이터는 볼륨을 붙이세요.',
      tone: 'red', label: '경고',
    });
  }

  /* ══ Ⅳ. 이미지 · 런타임 · 레지스트리 ════════ */
  divider(pres, {
    no: 4, title: '이미지 · 런타임 · 레지스트리',
    desc: '역할 분담과 OCI 표준까지의 역사',
    items: ['세 가지의 역할', '이미지 주소 규칙', '2013 → 2015, 표준화까지', '런타임의 계층'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '개념',
      title: '네 가지의 역할 분담',
      visual: '개념 4종 비유 카드',
    });
    const concepts = [
      ['이미지', '앱과 실행 환경을 담은 읽기 전용 템플릿', '설계도'],
      ['컨테이너', '이미지를 실행한 프로세스', '그 설계도로 지은 집'],
      ['레지스트리', '이미지를 저장·공유하는 저장소', '설계도 보관소'],
      ['런타임', '이미지로 컨테이너를 만들어 실행하는 엔진', '시공사'],
    ];
    let y = 2.3;
    concepts.forEach((c) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 0.85, rectRadius: 0.06,
        fill: { color: C.white }, line: { color: C.line, width: 1 },
      });
      s.addText(c[0], {
        isTextBox: true, x: L.ml + 0.3, y, w: 2.4, h: 0.85,
        fontFace: F.head, fontSize: 18, color: C.blueMid, valign: 'middle', margin: 0,
      });
      s.addText(c[1], {
        isTextBox: true, x: L.ml + 2.9, y, w: 5.6, h: 0.85,
        fontFace: F.body, fontSize: 14.5, color: C.ink, valign: 'middle', margin: 0,
      });
      s.addText(`“${c[2]}”`, {
        isTextBox: true, x: L.ml + 8.7, y, w: 2.8, h: 0.85,
        fontFace: F.head, fontSize: 15, color: C.blue, valign: 'middle', margin: 0,
      });
      y += 1.0;
    });
    note(s, {
      y: 6.3,
      text: '이미지는 한 번 만들어지면 변하지 않습니다 — 어디서 실행하든 똑같이 동작합니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '이미지',
      title: '이미지 주소는 생략된 것이 채워진 것',
      visual: '주소 4구간 분해 도식 + latest 경고',
    });
    code(s, { y: 2.25, lines: ['nginx', '↓ 생략된 부분이 자동으로 채워짐', 'docker.io / library / nginx : latest'] });
    const segs = [['docker.io', '레지스트리'], ['library', '네임스페이스'], ['nginx', '이미지명'], ['latest', '태그']];
    segs.forEach((sg, i) => {
      const w = (L.cw - 3 * 0.3) / 4;
      box(s, {
        x: L.ml + i * (w + 0.3), y: 3.9, w, h: 1.0,
        fill: i === 3 ? C.amberSoft : C.blueSoft, border: i === 3 ? null : C.blueLine,
        text: sg[0], sub: sg[1], size: 16, color: i === 3 ? C.amber : C.navy,
      });
    });
    note(s, {
      y: 5.1,
      text: 'latest 는 “최신”이 아니라 그냥 기본 태그 이름입니다. 운영에서는 구체적인 버전 태그를 쓰세요.',
      tone: 'red', label: '경고',
    });
    code(s, { y: 6.1, lines: ['docker pull registry.company.com/team/myapp:v1.2.3    # 사설 레지스트리는 전부 적는다'] });
  }

  {
    const s = content(pres, {
      ...f, kicker: '역사',
      title: '2013 → 2015, 표준화까지의 3년',
      visual: '연표 흐름도 4단계',
    });
    const timeline = [
      ['2013', 'Docker 등장', 'LXC를 기반으로 빌드→실행→배포를 통합'],
      ['2014–15', '호환성 문제', '모두가 Docker 독자 사양을 따라야 하는 상황'],
      ['2015.6', 'OCI 설립', '이미지·런타임 표준화 — Image Spec, Runtime Spec'],
      ['이후', '오픈소스 분리', 'runC(저수준) · containerd(고수준)'],
    ];
    let y = 2.35;
    timeline.forEach((t, i) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: 1.8, h: 0.85, rectRadius: 0.06,
        fill: { color: C.navy }, line: { type: 'none' },
      });
      s.addText(t[0], {
        isTextBox: true, x: L.ml, y, w: 1.8, h: 0.85,
        fontFace: F.head, fontSize: 15, color: C.white, align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(t[1], {
        isTextBox: true, x: L.ml + 2.1, y, w: 3.0, h: 0.85,
        fontFace: F.head, fontSize: 16, color: C.blueMid, valign: 'middle', margin: 0,
      });
      s.addText(t[2], {
        isTextBox: true, x: L.ml + 5.3, y, w: 6.4, h: 0.85,
        fontFace: F.body, fontSize: 14, color: C.gray, valign: 'middle', margin: 0,
      });
      if (i < timeline.length - 1) {
        arrow(s, { x: L.ml + 0.9, y: y + 0.9, len: 0.24, dir: 'down', color: C.blueLine });
      }
      y += 1.14;
    });
    box(s, {
      x: L.ml, y: 6.15, w: L.cw, h: 0.85, fill: C.blue, border: null,
      text: 'Docker가 만들었고, OCI가 표준화했다', color: C.white, size: 20,
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '런타임',
      title: '런타임의 계층 — “쿠버네티스는 Docker를 안 쓴다”의 진짜 뜻',
      visual: '런타임 4층 스택 도식',
    });
    layerStack(s, {
      x: 2.6, y: 2.4, w: 8.1,
      layers: [
        { label: 'Docker CLI  /  Kubernetes', fill: C.blueSoft, border: C.blueLine, h: 0.62 },
        { label: '고수준 런타임 — containerd, CRI-O  (이미지·네트워크·생명주기)', fill: C.blue, color: C.white, h: 0.7 },
        { label: '저수준 런타임 — runC  (namespace·cgroup 설정)', fill: C.blueMid, color: C.white, h: 0.7 },
        { label: '리눅스 커널', fill: C.navy, color: C.white, h: 0.62 },
      ],
      gap: 0.1,
    });
    note(s, {
      y: 5.6,
      text: '쿠버네티스는 Docker Engine 대신 containerd를 직접 씁니다. 그런데 그 containerd는 원래 Docker가 만들어 기부한 것이고, 이미지는 OCI 표준을 따르니 우리가 만든 이미지는 그대로 돌아갑니다.',
      tone: 'green', label: '요점',
    });
  }

  /* ══ Ⅴ. 오케스트레이션 ═══════════════════════ */
  divider(pres, {
    no: 5, title: '오케스트레이션이 필요해지는 지점',
    desc: '컨테이너가 수백 개가 되면 사람 손으로 감당할 수 없다',
    items: ['Compose의 한계', '사람이 하면 vs 오케스트레이터가 하면', '쿠버네티스의 사고방식', '데이터센터 엔지니어에게 주는 의미'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '한계',
      title: '사람 손으로 풀 수 없는 문제들',
      visual: '운영 문제 → 오케스트레이터 역할 매핑 표',
    });
    table(s, {
      y: 2.2,
      head: ['운영 문제', '사람이 하면', '오케스트레이터가 하면'],
      colW: [3.2, 4.285, 4.285],
      rowH: 0.62,
      rows: [
        ['컨테이너가 죽음', '알림 받고 새벽에 재시작', '감지하고 자동 재시작'],
        ['트래픽 급증', '수동으로 서버 추가', '자동으로 개수 증설'],
        ['새 버전 배포', '하나씩 내리고 올리며 조마조마', '롤링 업데이트로 무중단'],
        ['어느 서버에 배치할까', '엑셀로 관리', '자원 상황 보고 자동 배치'],
        ['서비스 주소가 계속 바뀜', '설정 파일 수정', '서비스 디스커버리로 자동'],
      ],
    });
    note(s, {
      y: 5.9,
      text: 'Compose는 한 대의 호스트 위에서만 동작합니다. 서버가 여러 대가 되는 순간 다른 도구가 필요합니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '쿠버네티스',
      title: '“어떻게 하라”가 아니라 “어떤 상태여야 한다”',
      visual: '선언 → 감지 → 조정 루프 도식',
    });
    box(s, { x: 1.3, y: 2.6, w: 3.0, h: 1.1, fill: C.blueSoft, border: C.blueLine, text: '선언', sub: 'Pod 2개 유지', size: 17 });
    box(s, { x: 5.15, y: 2.6, w: 3.0, h: 1.1, fill: C.amberSoft, border: null, text: '감지', sub: '현재 1개 (하나 죽음)', color: C.amber, size: 17 });
    box(s, { x: 9.0, y: 2.6, w: 3.0, h: 1.1, fill: C.greenSoft, border: null, text: '조정', sub: '새로 하나 생성', color: C.green, size: 17 });
    connect(s, 4.3, 3.15, 5.15, 3.15, { width: 2, arrow: true });
    connect(s, 8.15, 3.15, 9.0, 3.15, { width: 2, arrow: true });
    connect(s, 10.5, 3.7, 10.5, 4.15, { width: 2 });
    connect(s, 10.5, 4.15, 2.8, 4.15, { width: 2 });
    connect(s, 2.8, 4.15, 2.8, 3.7, { width: 2, arrow: true });
    s.addText('사람이 개입하는 곳이 없다', {
      isTextBox: true, x: 4.0, y: 4.2, w: 5.3, h: 0.34,
      fontFace: F.body, fontSize: 13, color: C.gray, align: 'center', margin: 0,
    });
    note(s, {
      y: 4.85,
      text: '5일차 Terraform에서 본 것과 정확히 같은 모델입니다. 선언형 + 현재 상태와의 차이 조정 — 요즘 인프라 도구의 공통된 사고방식입니다.',
      tone: 'green', label: '연결',
    });
    box(s, { x: L.ml, y: 5.9, w: 5.6, h: 0.95, fill: C.navy, border: null, text: 'Control Plane', sub: 'API Server · etcd · Scheduler · Controller', color: C.white, size: 16 });
    box(s, { x: L.ml + 6.17, y: 5.9, w: 5.6, h: 0.95, fill: C.blue, border: null, text: 'Worker Node', sub: 'Kubelet · 런타임 · Kube-proxy', color: C.white, size: 16 });
  }

  {
    const s = content(pres, {
      ...f, kicker: '실무',
      title: '데이터센터 엔지니어에게 이게 무슨 의미인가',
      visual: '앞으로 일이 되는 항목 5개 목록',
    });
    const duties = [
      ['노드 관리', '클러스터에 서버를 넣고 빼기, 커널·런타임 버전 맞추기'],
      ['자원 계획', '노드당 몇 개의 Pod가 뜨는가, 메모리·CPU 여유는 충분한가'],
      ['네트워크', '컨테이너 네트워크(CNI)가 물리 네트워크와 어떻게 연결되는가'],
      ['스토리지', '상태가 있는 워크로드에 어떤 스토리지를 붙일 것인가'],
      ['장애 대응', 'Pod가 안 뜨는 게 이미지 문제인가, 자원 부족인가, 노드 문제인가'],
    ];
    let y = 2.3;
    duties.forEach((d) => {
      s.addText(d[0], {
        isTextBox: true, x: L.ml, y, w: 2.6, h: 0.58,
        fontFace: F.head, fontSize: 16, color: C.blueMid, valign: 'middle', margin: 0,
      });
      s.addText(d[1], {
        isTextBox: true, x: L.ml + 2.8, y, w: 8.9, h: 0.58,
        fontFace: F.body, fontSize: 14.5, color: C.ink, valign: 'middle', margin: 0,
      });
      s.addShape('line', { x: L.ml, y: y + 0.62, w: L.cw, h: 0, line: { color: C.line, width: 0.75 } });
      y += 0.72;
    });
    note(s, {
      y: 6.05,
      text: '컨테이너는 결국 리눅스 프로세스이고, 그 사이의 통신은 결국 IP 패킷입니다.',
      tone: 'green', label: '연결',
    });
  }

  /* ══ 마무리 ═══════════════════════════════════ */
  callout(pres, {
    ...f,
    kicker: '오늘의 정리',
    text: '서비스끼리 간섭해서 “한 대에 하나”로 갔고, 그게 낭비라서 가상화가 나왔고,\nOS를 통째로 복제하는 게 무거워서 컨테이너가 나왔고,\n컨테이너가 수백 개가 되니 오케스트레이션이 필요해졌다.',
    sub: '컨테이너의 정체 — Namespace로 보이는 범위를 나누고, Cgroups로 쓸 수 있는 양을 나누고,\nUnionFS로 레이어를 겹친 격리된 리눅스 프로세스.',
  });

  {
    const s = content(pres, {
      ...f, kicker: '다음 시간',
      title: '7일차 (9/11) — GPU 인프라 기초',
      lead: '1일차에 PCIe 레인 이야기를 하며 미뤄둔 내용을 마지막 날 다룹니다.',
      visual: '7일차 주제 4개 카드',
    });
    const topics = [
      ['GPU 서버 하드웨어', '전력 · 냉각 · PCIe · NVLink'],
      ['GPU 아키텍처', 'SM · 텐서 코어 · HBM'],
      ['드라이버·펌웨어', '버전 정합성과 열 관리'],
      ['클러스터 모니터링', 'nvidia-smi · Xid · DCGM'],
    ];
    topics.forEach((t, i) => {
      const w = (L.cw - 3 * 0.3) / 4;
      box(s, {
        x: L.ml + i * (w + 0.3), y: 2.9, w, h: 1.6,
        fill: C.blueSoft, border: C.blueLine, text: t[0], sub: t[1], size: 15,
      });
    });
    note(s, {
      y: 5.0,
      text: '“GPU 8장을 꽂으면 그것만으로 128레인”, “GPU 랙은 40~120kW” — 1일차에 던져둔 두 문장을 회수합니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, { ...f, kicker: '복습', title: '스스로 답해 보기', visual: '번호 매긴 질문 목록' });
    const qs = [
      '“컨테이너는 가벼운 VM이다”가 왜 틀린 표현인가?',
      '격리가 더 강한 쪽은 VM인가 컨테이너인가? 그 이유는?',
      'VM 위에 컨테이너를 올리는 조합을 쓰는 이유는?',
      'Namespace와 Cgroups는 각각 무엇을 나누는가?',
      '컨테이너를 삭제하면 그 안에서 만든 파일은 어떻게 되는가? 남기려면?',
      '운영 환경에서 latest 태그를 쓰면 안 되는 이유는?',
      '쿠버네티스가 “Docker를 쓰지 않는다”는 말은 정확히 무슨 뜻인가?',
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

  closing(pres, { course: COURSE, sub: '6일차 · 컨테이너·가상화 기초' });
  return pres;
}
