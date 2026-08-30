/**
 * 4일차 (9/8) — IP·서브넷 / TCP·UDP / DHCP·DNS·NAT / 장비 / Wireshark 실습
 * 원본: src/content/posts/2026-09-day4-ip-tcp-dns-wireshark.md
 */
import {
  C, F, L,
  createDeck, titleSlide, agendaSlide, divider, content, callout, closing,
  bullets, table, code, note, box, arrow, connect, flow, speak,
} from './theme.mjs';
import { part0 } from './part0.mjs';

const COURSE = '데이터센터 서버·네트워크 엔지니어 기초 과정';
const FOOT = '4일차 · 네트워크 기초와 패킷 분석';

export const meta = {
  day: 4,
  date: '2026-09-08',
  file: '260908_데이터센터-서버네트워크-기초_4일차.pptx',
  title: 'IP 계산, TCP 핸드셰이크, 그리고 Wireshark로 직접 확인하기',
};

export function build() {
  const pres = createDeck({ title: `${COURSE} 4일차`, subject: meta.title });
  const f = { footerLabel: FOOT };

  titleSlide(pres, {
    course: COURSE,
    day: '4일차',
    title: 'IP 계산, TCP 핸드셰이크,\n그리고 Wireshark로 직접 확인하기',
    subtitle: '말로 배운 것을 눈으로 확인합니다. 이번 과정에서 가장 손이 많이 가는 날입니다.',
    date: '2026. 9. 8.(화) 19:00 – 22:00',
  });

  agendaSlide(pres, {
    ...f,
    chapters: [
      { title: 'IP 주소와 서브넷', desc: '서브넷 마스크 · CIDR · 손계산' },
      { title: 'TCP와 UDP', desc: '3-way handshake · 플래그 · 포트' },
      { title: 'DHCP · DNS · NAT', desc: '주소를 받고, 이름을 풀고, 밖으로 나가기' },
      { title: '네트워크 장비', desc: '스위치 · 라우터 · 방화벽 · 로드밸런서' },
      { title: 'Wireshark 실습', desc: '캡슐화 · 핸드셰이크 · DNS · ARP 직접 보기' },
    ],
  });

  /* ══ 0부 — 개념·용어 (기초 과정용) ═════════════ */
  part0(4, pres, f);

  /* ══ Ⅰ. IP와 서브넷 ══════════════════════════ */
  divider(pres, {
    no: 1, title: 'IP 주소와 서브넷',
    desc: '32비트를 어디서 자를 것인가',
    items: ['네트워크 부분과 호스트 부분', '서브넷 마스크와 CIDR', '손으로 계산하기', '사설 IP 대역'],
  });

  {
    const s = content(pres, {
      ...f, kicker: 'IP',
      title: '32비트가 두 부분으로 나뉜다',
      visual: 'IP 주소 비트 분해 도식 (네트워크 부분 / 호스트 부분 색 구분)',
    });
    code(s, { y: 2.2, lines: ['192.168.1.100', '= 11000000.10101000.00000001.01100100'] });
    const octets = [
      ['192', '11000000', true], ['168', '10101000', true],
      ['1', '00000001', true], ['100', '01100100', false],
    ];
    octets.forEach((o, i) => {
      const w = 2.7;
      const x = L.ml + i * (w + 0.25);
      s.addShape('rect', {
        x, y: 3.6, w, h: 0.95,
        fill: { color: o[2] ? C.navy : C.blue }, line: { color: C.white, width: 1 },
      });
      s.addText(o[0], {
        isTextBox: true, x, y: 3.68, w, h: 0.44,
        fontFace: F.head, fontSize: 21, color: C.white, align: 'center', margin: 0,
      });
      s.addText(o[1], {
        isTextBox: true, x, y: 4.1, w, h: 0.34,
        fontFace: F.mono, fontSize: 11.5, color: 'A6D4F2', align: 'center', margin: 0,
      });
    });
    s.addShape('rect', { x: L.ml, y: 4.62, w: 8.6, h: 0.06, fill: { color: C.navy }, line: { type: 'none' } });
    s.addShape('rect', { x: L.ml + 8.85, y: 4.62, w: 2.92, h: 0.06, fill: { color: C.blue }, line: { type: 'none' } });
    s.addText('네트워크 부분 — “어느 동네”', {
      isTextBox: true, x: L.ml, y: 4.75, w: 8.6, h: 0.36,
      fontFace: F.head, fontSize: 14, color: C.navy, align: 'center', margin: 0,
    });
    s.addText('호스트 — “그 동네의 몇 호”', {
      isTextBox: true, x: L.ml + 8.85, y: 4.75, w: 2.92, h: 0.36,
      fontFace: F.head, fontSize: 14, color: C.blue, align: 'center', margin: 0,
    });
    note(s, {
      y: 5.4,
      text: '어디까지가 네트워크 부분인지 알려주는 것이 서브넷 마스크입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'CIDR',
      title: '서브넷 마스크와 /24 표기',
      visual: '마스크 이진수 → 1의 개수 → CIDR 변환 도식',
    });
    code(s, {
      y: 2.2,
      lines: [
        '255.255.255.0',
        '= 11111111.11111111.11111111.00000000',
        '      1이 24개                0이 8개',
        '',
        '→  /24   →   192.168.1.100/24',
      ],
    });
    note(s, {
      y: 4.4,
      text: '과거에는 A/B/C 클래스로 크기가 고정돼 있었습니다. 200대가 필요한데 C클래스(254개)로는 모자라고 B클래스(65,534개)를 받으면 6만 개를 낭비하는 식이었죠. CIDR은 필요한 만큼만 나눌 수 있게 했습니다.',
      tone: 'blue', label: '배경',
    });
    table(s, {
      y: 5.4,
      head: ['CIDR', '서브넷 마스크', '총 주소', '사용 가능 호스트'],
      colW: [2.4, 3.8, 2.8, 2.77],
      rowH: 0.38,
      rows: [
        ['/24', '255.255.255.0', '256', '254'],
        ['/26', '255.255.255.192', '64', '62'],
        ['/30', '255.255.255.252', '4', '2'],
      ],
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'CIDR',
      title: '왜 항상 2개가 빠지는가',
      visual: '주소 블록 띠 도식 (첫/마지막 주소 색 구분)',
    });
    const total = 16;
    for (let i = 0; i < total; i += 1) {
      const w = 0.7;
      const x = L.ml + i * (w + 0.05);
      const isFirst = i === 0;
      const isLast = i === total - 1;
      s.addShape('rect', {
        x, y: 2.6, w, h: 0.85,
        fill: { color: isFirst ? C.navy : isLast ? C.amber : C.blueSoft },
        line: { color: C.white, width: 1 },
      });
      s.addText(String(i), {
        isTextBox: true, x, y: 2.6, w, h: 0.85,
        fontFace: F.head, fontSize: 13,
        color: isFirst || isLast ? C.white : C.navy,
        align: 'center', valign: 'middle', margin: 0,
      });
    }
    s.addText('네트워크 주소', {
      isTextBox: true, x: L.ml - 0.3, y: 3.55, w: 1.9, h: 0.34,
      fontFace: F.body, fontSize: 12, color: C.navy, align: 'center', margin: 0,
    });
    s.addText('브로드캐스트 주소', {
      isTextBox: true, x: L.ml + 15 * 0.75 - 0.7, y: 3.55, w: 2.4, h: 0.34,
      fontFace: F.body, fontSize: 12, color: C.amber, align: 'center', margin: 0,
    });
    s.addText('실제로 호스트에 줄 수 있는 주소 14개', {
      isTextBox: true, x: L.ml + 0.75, y: 4.0, w: 10.5, h: 0.36,
      fontFace: F.head, fontSize: 15, color: C.blueMid, align: 'center', margin: 0,
    });
    note(s, {
      y: 4.65,
      text: '/30이 딱 2개인 이유가 여기 있습니다. 라우터 간 연결(point-to-point)에 딱 맞아서 그 용도로 자주 씁니다.',
      tone: 'blue',
    });
    note(s, {
      y: 5.6,
      text: '첫 번째 주소 = 이 네트워크 자체를 가리킴 / 마지막 주소 = 이 네트워크의 모두에게 보내는 주소',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '실습',
      title: '손으로 계산해 보기 — 192.168.1.100/26',
      visual: '4단계 계산 과정 + 블록 분할 표',
    });
    const steps = [
      '/26 → 앞 26비트가 네트워크.  마스크 = 255.255.255.192',
      '마지막 옥텟의 호스트 비트 6개 → 블록 크기 = 2⁶ = 64',
      '0부터 64씩 끊는다',
      '100이 속한 블록을 찾는다',
    ];
    let y = 2.2;
    steps.forEach((t, i) => {
      s.addShape('roundRect', { x: L.ml, y, w: 0.42, h: 0.42, rectRadius: 0.09, fill: { color: C.blue }, line: { type: 'none' } });
      s.addText(String(i + 1), {
        isTextBox: true, x: L.ml, y, w: 0.42, h: 0.42,
        fontFace: F.head, fontSize: 12.5, color: C.white, align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(t, {
        isTextBox: true, x: L.ml + 0.6, y, w: 11.1, h: 0.42,
        fontFace: F.body, fontSize: 15.5, color: C.ink, valign: 'middle', margin: 0,
      });
      y += 0.5;
    });
    code(s, {
      y: 4.3,
      lines: [
        '192.168.1.0   ~ 192.168.1.63',
        '192.168.1.64  ~ 192.168.1.127   ← 100이 여기',
        '192.168.1.128 ~ 192.168.1.191',
        '192.168.1.192 ~ 192.168.1.255',
      ],
      caption: '네트워크 192.168.1.64  ·  사용 범위 .65 ~ .126  ·  브로드캐스트 .127',
    });
    note(s, {
      y: 6.3,
      text: '요령 — 256 − 마스크의 마지막 값 = 블록 크기 (256 − 192 = 64)',
      tone: 'amber', label: '요령',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'IP',
      title: '사설 IP 대역',
      visual: '3개 대역 카드 + 실습 환경 매핑',
    });
    table(s, {
      y: 2.3,
      head: ['대역', '범위', '흔한 용도'],
      colW: [3.2, 4.4, 4.17],
      rowH: 0.62,
      rows: [
        ['10.0.0.0/8', '10.0.0.0 ~ 10.255.255.255', '대규모 사내망, 클라우드 VPC'],
        ['172.16.0.0/12', '172.16.0.0 ~ 172.31.255.255', '도커 기본 브리지'],
        ['192.168.0.0/16', '192.168.0.0 ~ 192.168.255.255', '가정용 공유기, VirtualBox'],
      ],
    });
    note(s, {
      y: 4.85,
      text: '2일차에 VM에서 본 192.168.56.x 와 10.0.2.x 가 모두 여기 속합니다.',
      tone: 'green', label: '연결',
    });
    code(s, { y: 5.75, lines: ['ipcalc 192.168.1.100/26    # apt install ipcalc — 계산을 확인할 때'] });
  }

  /* ══ Ⅱ. TCP와 UDP ═══════════════════════════ */
  divider(pres, {
    no: 2, title: 'TCP와 UDP',
    desc: '무엇을 포기하고 무엇을 얻을 것인가',
    items: ['둘의 차이', '3-way handshake', '연결 종료와 TIME_WAIT', '플래그와 포트 번호'],
  });

  {
    const s = content(pres, {
      ...f, kicker: 'TCP · UDP',
      title: '“UDP는 신뢰성이 없으니 나쁘다”가 아니다',
      visual: '비교 표 + 화상통화 예시 강조',
    });
    table(s, {
      y: 2.2,
      head: ['항목', 'TCP', 'UDP'],
      colW: [2.8, 4.485, 4.485],
      rowH: 0.44,
      rows: [
        ['연결', '연결형 (핸드셰이크 필요)', '비연결형'],
        ['신뢰성', '재전송으로 보장', '보장 안 함'],
        ['순서', '보장', '보장 안 함'],
        ['헤더 크기', '20바이트 이상', '8바이트'],
        ['예', 'HTTP, SSH, 파일 전송', 'DNS, DHCP, 스트리밍, 게임'],
      ],
    });
    note(s, {
      y: 5.1,
      text: '화상통화에서 0.5초 전 프레임을 재전송받아 봐야 쓸모가 없습니다. 그럴 바엔 버리고 다음 프레임을 받는 게 낫습니다. 무엇을 포기할지가 다른 것이지 우열이 아닙니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'TCP',
      title: '3-way handshake',
      lead: '양쪽이 서로 “보낼 수 있고 받을 수 있다”를 확인해야 하기 때문에 3번입니다.',
      visual: '클라이언트/서버 시퀀스 다이어그램 (SYN → SYN-ACK → ACK)',
    });
    box(s, { x: 1.3, y: 2.45, w: 2.6, h: 0.7, fill: C.blueSoft, border: C.blueLine, text: '클라이언트', size: 15 });
    box(s, { x: 9.4, y: 2.45, w: 2.6, h: 0.7, fill: C.bg, border: C.line, text: '서버', size: 15 });
    connect(s, 2.6, 3.15, 2.6, 6.0, { color: C.line, width: 1 });
    connect(s, 10.7, 3.15, 10.7, 6.0, { color: C.line, width: 1 });

    const msgs = [
      ['SYN  (seq=x)', '연결하고 싶습니다. 제 시작 번호는 x', 'right', C.blue],
      ['SYN-ACK  (seq=y, ack=x+1)', '좋습니다. 제 시작 번호는 y. x는 잘 받았습니다', 'left', C.green],
      ['ACK  (ack=y+1)', 'y도 잘 받았습니다', 'right', C.blue],
    ];
    let y = 3.65;
    msgs.forEach((m) => {
      if (m[2] === 'right') connect(s, 2.6, y, 10.7, y, { color: m[3], width: 2, arrow: true });
      else connect(s, 10.7, y, 2.6, y, { color: m[3], width: 2, arrow: true });
      s.addText(m[0], {
        isTextBox: true, x: 3.0, y: y - 0.38, w: 7.3, h: 0.34,
        fontFace: F.head, fontSize: 13.5, color: m[3], align: 'center', margin: 0,
      });
      s.addText(m[1], {
        isTextBox: true, x: 3.0, y: y + 0.04, w: 7.3, h: 0.32,
        fontFace: F.body, fontSize: 11.5, color: C.gray, align: 'center', margin: 0,
      });
      y += 0.8;
    });
    connect(s, 2.6, 6.05, 10.7, 6.05, { color: C.navy, width: 3 });
    s.addText('데이터 전송', {
      isTextBox: true, x: 3.0, y: 6.1, w: 7.3, h: 0.32,
      fontFace: F.head, fontSize: 13, color: C.navy, align: 'center', margin: 0,
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'TCP',
      title: '핸드셰이크를 알면 설명되는 실무 문제',
      visual: '증상 → 원인 3행 매핑 카드',
    });
    const cases = [
      ['SYN은 갔는데 SYN-ACK가 안 온다', '방화벽이 막았거나 그 포트에 서비스가 없음'],
      ['연결이 자꾸 RST로 끊긴다', '포트는 닿았는데 서비스가 거부하거나 죽은 상태'],
      ['SYN 재전송이 반복된다', '경로 어딘가에서 패킷이 유실됨'],
    ];
    let y = 2.35;
    cases.forEach((cs) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: 5.3, h: 0.9, rectRadius: 0.06,
        fill: { color: C.amberSoft }, line: { type: 'none' },
      });
      s.addText(cs[0], {
        isTextBox: true, x: L.ml + 0.25, y, w: 4.8, h: 0.9,
        fontFace: F.body, fontSize: 14, color: C.navy, valign: 'middle', margin: 0,
      });
      arrow(s, { x: L.ml + 5.45, y: y + 0.45, len: 0.5, dir: 'right' });
      s.addShape('roundRect', {
        x: L.ml + 6.2, y, w: 5.57, h: 0.9, rectRadius: 0.06,
        fill: { color: C.blueSoft }, line: { type: 'none' },
      });
      s.addText(cs[1], {
        isTextBox: true, x: L.ml + 6.45, y, w: 5.1, h: 0.9,
        fontFace: F.body, fontSize: 14, color: C.navy, valign: 'middle', margin: 0,
      });
      y += 1.05;
    });
    table(s, {
      y: 5.6,
      head: ['플래그', '뜻'],
      colW: [2.4, 9.37],
      rowH: 0.36,
      rows: [
        ['SYN / ACK', '연결 시작 요청 / 잘 받았음'],
        ['FIN / RST', '정상 종료 요청 / 비정상 강제 종료 — Wireshark에서 빨간 줄'],
      ],
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'TCP',
      title: '연결 종료는 왜 4단계인가',
      lead: '한쪽이 끝나도 다른 쪽은 아직 보낼 게 있을 수 있기 때문입니다.',
      visual: '4-way 종료 시퀀스 + TIME_WAIT 설명',
    });
    const msgs = [
      ['FIN', 'right'], ['ACK', 'left'], ['FIN', 'left'], ['ACK', 'right'],
    ];
    connect(s, 2.6, 2.5, 2.6, 5.4, { color: C.line, width: 1 });
    connect(s, 10.7, 2.5, 10.7, 5.4, { color: C.line, width: 1 });
    let y = 2.75;
    msgs.forEach((m) => {
      if (m[1] === 'right') connect(s, 2.6, y, 10.7, y, { color: C.blue, width: 2, arrow: true });
      else connect(s, 10.7, y, 2.6, y, { color: C.green, width: 2, arrow: true });
      s.addText(m[0], {
        isTextBox: true, x: 3.0, y: y - 0.36, w: 7.3, h: 0.32,
        fontFace: F.head, fontSize: 13, color: m[1] === 'right' ? C.blue : C.green, align: 'center', margin: 0,
      });
      y += 0.62;
    });
    s.addText('TIME_WAIT 대기', {
      isTextBox: true, x: 3.0, y: 5.35, w: 7.3, h: 0.34,
      fontFace: F.body, fontSize: 13, color: C.gray, align: 'center', margin: 0,
    });
    note(s, {
      y: 5.9,
      text: 'TIME_WAIT 은 마지막 ACK가 유실됐을 경우를 대비해 잠시 기다리는 상태입니다. 서버에 수만 개 쌓이는 건 대개 정상입니다.  ss -s 로 상태별 개수를 봅니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '포트',
      title: '포트 번호 — 그 컴퓨터의 어느 프로그램',
      visual: '포트 범위 3구간 띠 + 자주 쓰는 포트 목록',
    });
    const ranges = [
      ['0 – 1023', 'Well-known', '표준 서비스. root 권한 필요', C.navy],
      ['1024 – 49151', 'Registered', '등록된 애플리케이션', C.blueMid],
      ['49152 – 65535', 'Dynamic', '클라이언트가 임시로 사용', C.blue],
    ];
    let y = 2.35;
    ranges.forEach((r) => {
      s.addShape('rect', { x: L.ml, y, w: 3.0, h: 0.75, fill: { color: r[3] }, line: { type: 'none' } });
      s.addText(r[0], {
        isTextBox: true, x: L.ml, y, w: 3.0, h: 0.75,
        fontFace: F.head, fontSize: 15, color: C.white, align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(r[1], {
        isTextBox: true, x: L.ml + 3.25, y, w: 2.4, h: 0.75,
        fontFace: F.head, fontSize: 14, color: C.navy, valign: 'middle', margin: 0,
      });
      s.addText(r[2], {
        isTextBox: true, x: L.ml + 5.8, y, w: 5.9, h: 0.75,
        fontFace: F.body, fontSize: 13.5, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.9;
    });
    const ports = [['22', 'SSH'], ['53', 'DNS'], ['80', 'HTTP'], ['443', 'HTTPS'], ['3306', 'MySQL'], ['5432', 'PostgreSQL']];
    ports.forEach((p, i) => {
      const w = (L.cw - 5 * 0.22) / 6;
      box(s, {
        x: L.ml + i * (w + 0.22), y: 5.3, w, h: 0.85,
        fill: C.blueSoft, border: C.blueLine, text: p[0], sub: p[1], size: 16,
      });
    });
    code(s, { y: 6.2, lines: ['ss -tulpn    # 열린 포트와 프로세스'] });
  }

  /* ══ Ⅲ. DHCP · DNS · NAT ════════════════════ */
  divider(pres, {
    no: 3, title: 'DHCP · DNS · NAT',
    desc: '주소를 받고, 이름을 풀고, 밖으로 나가기',
    items: ['DHCP — DORA 4단계', 'DNS — 재귀 질의와 반복 질의', 'NAT — 사설 주소가 인터넷에 나가는 법'],
  });

  {
    const s = content(pres, {
      ...f, kicker: 'DHCP',
      title: 'DORA — 주소를 자동으로 받는 4단계',
      visual: '4단계 흐름도 + 브로드캐스트/유니캐스트 구분',
    });
    flow(s, {
      x: L.ml, y: 2.4, w: L.cw, h: 1.15,
      items: [
        { text: 'DISCOVER', sub: '브로드캐스트' },
        { text: 'OFFER', sub: '서버 → 클라이언트' },
        { text: 'REQUEST', sub: '브로드캐스트' },
        { text: 'ACK', sub: '확정 · 임대기간' },
      ],
      size: 15,
    });
    note(s, {
      y: 3.85,
      text: '3번 REQUEST가 왜 또 브로드캐스트인가 — DHCP 서버가 여러 대일 수 있기 때문입니다. “저는 A 서버 것을 쓰겠습니다”를 모두에게 알려야 B 서버가 예약해 둔 주소를 풀어 줍니다.',
      tone: 'blue', label: '왜',
    });
    note(s, {
      y: 4.95,
      text: 'DHCP가 주는 건 IP만이 아닙니다. 게이트웨이 주소와 DNS 서버 주소도 함께 옵니다. “인터넷은 되는데 도메인이 안 풀린다”는 문제가 여기서 오기도 합니다.',
      tone: 'amber', label: '함정',
    });
    code(s, { y: 6.1, lines: ['sudo dhclient -v enp0s3    # 수동으로 다시 받기'] });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'DNS',
      title: '이름을 주소로 — 조회 과정',
      visual: '리졸버 중심 계층 질의 도식 (루트 → TLD → 권한 서버)',
    });
    box(s, { x: 1.0, y: 3.3, w: 2.5, h: 1.0, fill: C.blueSoft, border: C.blueLine, text: '클라이언트', size: 15 });
    box(s, { x: 4.3, y: 3.3, w: 2.7, h: 1.0, fill: C.navy, border: null, text: '리졸버', sub: '캐시 확인', color: C.white, size: 16 });
    const servers = [
      ['루트 서버', 'com은 저기로', 2.05],
      ['TLD 서버 (.com)', 'example.com은 저기로', 3.35],
      ['권한 서버', '93.184.x.x 입니다', 4.65],
    ];
    servers.forEach((sv) => {
      box(s, { x: 8.3, y: sv[2], w: 3.7, h: 1.0, fill: C.bg, border: C.line, text: sv[0], sub: sv[1], size: 14 });
      connect(s, 7.0, 3.8, 8.3, sv[2] + 0.5, { width: 1.5, arrow: true });
    });
    connect(s, 3.5, 3.8, 4.3, 3.8, { color: C.blue, width: 2, arrow: true });
    note(s, {
      y: 5.95,
      text: '리졸버가 대신 여러 번 물어보는 것을 재귀 질의, 각 서버가 “나는 모르고 저기 물어봐”라고 답하는 것을 반복 질의라고 합니다.',
      tone: 'green', label: '용어',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'DNS',
      title: '레코드 타입과 dig',
      visual: '레코드 표 + dig 명령 목록',
    });
    table(s, {
      y: 2.2,
      head: ['타입', '뜻'],
      colW: [2.4, 9.37],
      rowH: 0.36,
      rows: [
        ['A / AAAA', '도메인 → IPv4 / IPv6 주소'],
        ['CNAME', '도메인 → 다른 도메인 (별칭)'],
        ['MX', '메일 서버'],
        ['NS', '이 도메인을 관리하는 네임서버'],
        ['TXT', '임의 텍스트 (도메인 소유 증명 등)'],
      ],
    });
    code(s, {
      y: 4.5,
      lines: [
        'dig example.com +short      # 결과만',
        'dig example.com MX          # 특정 레코드',
        'dig @8.8.8.8 example.com    # 특정 DNS 서버에 질의',
        'dig example.com +trace      # 루트부터 추적 — 앞 장의 과정이 그대로 보임',
      ],
    });
    note(s, {
      y: 6.3,
      text: 'TTL은 이 응답을 얼마나 캐시해도 되는지입니다.',
      tone: 'blue',
    });
    speak(s, '도메인 IP를 바꿀 예정이라면 미리 TTL을 짧게 줄여 두는 게 실무 요령입니다.');
  }

  {
    const s = content(pres, {
      ...f, kicker: 'NAT',
      title: '사설 IP가 인터넷에 나가는 법',
      lead: '집에 기기가 10대인데 공인 IP는 하나뿐입니다.',
      visual: 'NAT 주소 변환 흐름도 + 변환 테이블',
    });
    box(s, { x: 0.9, y: 2.6, w: 3.0, h: 1.0, fill: C.blueSoft, border: C.blueLine, text: '내부 PC', sub: '192.168.1.10:51000', size: 14 });
    box(s, { x: 5.0, y: 2.6, w: 3.2, h: 1.0, fill: C.navy, border: null, text: '라우터 (NAT)', sub: '변환 표 관리', color: C.white, size: 15 });
    box(s, { x: 9.3, y: 2.6, w: 3.0, h: 1.0, fill: C.bg, border: C.line, text: '외부 서버', size: 15 });
    connect(s, 3.9, 2.95, 5.0, 2.95, { color: C.blue, width: 2, arrow: true });
    connect(s, 8.2, 2.95, 9.3, 2.95, { color: C.blue, width: 2, arrow: true });
    s.addText('203.0.113.5:51000 으로 바꿔 내보냄', {
      isTextBox: true, x: 5.0, y: 3.7, w: 3.2, h: 0.34,
      fontFace: F.body, fontSize: 11.5, color: C.blueMid, align: 'center', margin: 0,
    });
    connect(s, 9.3, 3.35, 8.2, 3.35, { color: C.green, width: 2, arrow: true });
    connect(s, 5.0, 3.35, 3.9, 3.35, { color: C.green, width: 2, arrow: true });
    note(s, {
      y: 4.3,
      text: 'NAT 뒤에서는 밖에서 안으로 먼저 연결할 수 없습니다. 변환 표에 기록이 없으니 누구에게 줘야 할지 모르기 때문입니다. 안에 서버를 두려면 포트 포워딩을 수동으로 설정합니다.',
      tone: 'amber', label: '성질',
    });
    note(s, {
      y: 5.5,
      text: '2일차에 VirtualBox에서 NAT과 호스트 전용 어댑터를 둘 다 단 이유가 정확히 이것입니다. NAT만으로는 내 PC에서 VM으로 SSH 접속을 할 수 없습니다.',
      tone: 'green', label: '연결',
    });
  }

  /* ══ Ⅳ. 네트워크 장비 ═══════════════════════ */
  divider(pres, {
    no: 4, title: '네트워크 장비',
    desc: '계층으로 구분하면 역할이 명확해진다',
    items: ['L2 스위치 — MAC 학습과 VLAN', 'L3 라우터 — longest prefix match', '방화벽 — 상태 추적', '로드밸런서 — L4와 L7'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '장비',
      title: 'L2 스위치 — MAC 학습',
      visual: 'MAC 학습 3단계 도식 + VLAN 설명',
    });
    flow(s, {
      x: L.ml, y: 2.4, w: L.cw, h: 1.15,
      items: [
        { text: '① 기록', sub: '출발지 MAC과 들어온 포트' },
        { text: '② 표에 있으면', sub: '그 포트로만 전달' },
        { text: '③ 표에 없으면', sub: '모든 포트로 (플러딩)' },
      ],
      size: 15,
    });
    box(s, {
      x: L.ml, y: 4.0, w: L.cw, h: 0.95, fill: C.blueSoft, border: C.blueLine,
      text: 'VLAN — 물리적으로 한 스위치를 논리적으로 여러 네트워크로 나눈다', size: 18,
    });
    bullets(s, [
      '같은 스위치에 꽂혀 있어도 VLAN이 다르면 서로 통신할 수 없다',
      '사무망과 서버망을 분리하는 데 쓴다',
    ], { y: 5.2, size: 16 });
  }

  {
    const s = content(pres, {
      ...f, kicker: '장비',
      title: 'L3 라우터 — 가장 길게 일치하는 경로를 고른다',
      visual: '라우팅 테이블 매칭 예시 (longest prefix match 강조)',
    });
    code(s, {
      y: 2.35,
      lines: [
        '목적지 10.1.2.3 을 보낼 때',
        '',
        '10.0.0.0/8      → 인터페이스 A       (일치하지만 덜 구체적)',
        '10.1.0.0/16     → 인터페이스 B       ← 선택 (더 구체적)',
        '0.0.0.0/0       → 기본 게이트웨이     (최후의 수단)',
      ],
    });
    note(s, {
      y: 4.7,
      text: '3일차에 본 ip route 출력이 바로 이 테이블입니다.',
      tone: 'green', label: '연결',
    });
    box(s, {
      x: L.ml, y: 5.5, w: L.cw, h: 0.95, fill: C.navy, border: null,
      text: 'Longest Prefix Match — 더 구체적인 경로가 이긴다', color: C.white, size: 20,
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '장비',
      title: '방화벽과 로드밸런서',
      visual: '상태 추적 개념 도식 + L4/L7 분배 비교',
    });
    box(s, {
      x: L.ml, y: 2.2, w: L.cw, h: 0.9, fill: C.blueSoft, border: C.blueLine,
      text: '상태 추적(stateful) — 내가 먼저 나간 연결의 응답은 규칙이 없어도 자동 허용', size: 18,
    });
    code(s, {
      y: 3.3,
      lines: [
        'sudo ufw allow 22/tcp',
        'sudo ufw allow from 192.168.56.0/24 to any port 3306',
        'sudo ufw enable',
      ],
    });
    note(s, {
      y: 4.95,
      text: '원격 서버에서 ufw enable 을 하기 전에 반드시 22번 포트를 먼저 허용하세요. 순서를 바꾸면 그 즉시 접속이 끊기고 되돌릴 방법이 없습니다.',
      tone: 'red', label: '경고',
    });
    box(s, { x: L.ml, y: 6.0, w: 5.6, h: 0.85, fill: C.bg, border: C.line, text: 'L4 로드밸런서', sub: 'IP·포트만 보고 분배 — 빠름', size: 15 });
    box(s, { x: L.ml + 6.17, y: 6.0, w: 5.6, h: 0.85, fill: C.bg, border: C.line, text: 'L7 로드밸런서', sub: 'HTTP 내용까지 보고 분배 — 유연', size: 15 });
  }

  /* ══ Ⅴ. Wireshark 실습 ══════════════════════ */
  divider(pres, {
    no: 5, title: 'Wireshark 실습',
    desc: '지금까지 말로 한 것을 눈으로 봅니다',
    items: ['표시 필터 익히기', '캡슐화 확인', '핸드셰이크 찾기', 'DNS · ARP 보기'],
  });

  {
    const s = content(pres, {
      ...f, kicker: 'Wireshark',
      title: '필터 — 덜 기록하고 덜 보기',
      lead: '처음 보면 수천 줄이 흘러가서 압도됩니다. 그래서 필터가 필요합니다.',
      visual: '표시 필터 치트시트 코드 블록',
    });
    code(s, {
      y: 2.4,
      lines: [
        'ip.addr == 192.168.1.100        특정 IP가 오가는 것',
        'tcp.port == 443                 특정 포트',
        'dns                             DNS만',
        'http                            HTTP만',
        'arp                             ARP만',
        '',
        'tcp.flags.syn == 1 && tcp.flags.ack == 0    SYN만 (연결 시작)',
        'tcp.flags.reset == 1                        RST (문제 신호)',
        'tcp.analysis.flags                          Wireshark가 이상하다고 본 것',
      ],
      fontSize: 13,
    });
    note(s, {
      y: 6.15,
      text: '&&(그리고), ||(또는), !(부정) 으로 조합합니다.  예: ip.addr == 8.8.8.8 && dns',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Wireshark',
      title: '실습 ① 캡슐화를 눈으로 확인하기',
      lead: '아무 HTTP 패킷을 클릭하고 아래 창을 봅니다.',
      visual: '패킷 상세창 계층 목록 + 3일차 캡슐화 도식과 대응',
    });
    const rows = [
      ['▶ Frame 42: 512 bytes on wire', '', C.bg, C.gray],
      ['▶ Ethernet II, Src: … Dst: …', 'MAC 주소 (L2)', C.blueSoft, C.navy],
      ['▶ Internet Protocol Version 4, Src: …', 'IP 주소 (L3)', 'CDE7F8', C.navy],
      ['▶ Transmission Control Protocol, Src Port…', '포트 번호 (L4)', 'A6D4F2', C.navy],
      ['▶ Hypertext Transfer Protocol', '실제 내용 (L7)', C.blue, C.white],
    ];
    let y = 2.55;
    rows.forEach((r) => {
      s.addShape('rect', {
        x: L.ml, y, w: 7.4, h: 0.6,
        fill: { color: r[2] }, line: { color: C.white, width: 1 },
      });
      s.addText(r[0], {
        isTextBox: true, x: L.ml + 0.2, y, w: 7.0, h: 0.6,
        fontFace: F.mono, fontSize: 12, color: r[3], valign: 'middle', margin: 0,
      });
      if (r[1]) {
        s.addText(r[1], {
          isTextBox: true, x: L.ml + 7.7, y, w: 4.0, h: 0.6,
          fontFace: F.head, fontSize: 13.5, color: C.blueMid, valign: 'middle', margin: 0,
        });
      }
      y += 0.68;
    });
    note(s, {
      y: 6.05,
      text: '3일차에 그림으로 그린 캡슐화가 그대로 있습니다. 각 줄을 펼쳐서 IP 헤더의 TTL, TCP 헤더의 시퀀스 번호와 플래그를 확인해 보세요.',
      tone: 'green', label: '연결',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Wireshark',
      title: '실습 ②③④ — 핸드셰이크 · DNS · ARP',
      visual: '실습 3개 카드 (필터 + 확인 포인트)',
    });
    const labs = [
      ['② 3-way handshake', 'tcp.flags.syn == 1', 'SYN / SYN-ACK 쌍을 찾고,\n우클릭 → Follow → TCP Stream'],
      ['③ DNS 질의와 응답', 'dns', '터미널에서 dig example.com 실행 후\n질의·응답 쌍과 A 레코드·TTL 확인'],
      ['④ ARP 대화', 'arp', 'ip neigh flush all 로 캐시를 비우고\nping 을 보내 질의·응답을 관찰'],
    ];
    let y = 2.25;
    labs.forEach((lb) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 1.15, rectRadius: 0.06,
        fill: { color: C.white }, line: { color: C.line, width: 1 },
      });
      s.addText(lb[0], {
        isTextBox: true, x: L.ml + 0.3, y: y + 0.2, w: 3.3, h: 0.4,
        fontFace: F.head, fontSize: 17, color: C.navy, margin: 0,
      });
      s.addShape('roundRect', {
        x: L.ml + 0.3, y: y + 0.68, w: 3.3, h: 0.42, rectRadius: 0.05,
        fill: { color: '10233C' }, line: { type: 'none' },
      });
      s.addText(lb[1], {
        isTextBox: true, x: L.ml + 0.3, y: y + 0.68, w: 3.3, h: 0.42,
        fontFace: F.mono, fontSize: 12, color: 'DCE8F5', align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(lb[2], {
        isTextBox: true, x: L.ml + 4.0, y, w: 7.5, h: 1.15,
        fontFace: F.body, fontSize: 14, color: C.gray, lineSpacingMultiple: 1.3, valign: 'middle', margin: 0,
      });
      y += 1.3;
    });
    note(s, {
      y: 6.15,
      text: 'Follow TCP Stream 은 흩어진 패킷을 하나의 대화로 재조립해 줍니다.',
      tone: 'blue', label: '요령',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'Wireshark',
      title: '캡처할 때 주의',
      visual: '주의사항 3개 강조 박스',
    });
    const cautions = [
      ['동의 없는 캡처', '다른 사람의 트래픽을 동의 없이 캡처하는 것은 법적 문제가 될 수 있습니다.', C.redSoft, C.red],
      ['실습 범위', '본인 PC와 본인 VM 사이의 트래픽으로만 하세요.', C.amberSoft, C.amber],
      ['캡처 파일 공유', 'pcap 파일에는 평문 비밀번호가 담길 수 있습니다. 함부로 공유하지 마세요.', C.blueSoft, C.blueMid],
    ];
    let y = 2.5;
    cautions.forEach((ct) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 1.1, rectRadius: 0.06,
        fill: { color: ct[2] }, line: { type: 'none' },
      });
      s.addText(ct[0], {
        isTextBox: true, x: L.ml + 0.35, y, w: 3.0, h: 1.1,
        fontFace: F.head, fontSize: 16, color: ct[3], valign: 'middle', margin: 0,
      });
      s.addText(ct[1], {
        isTextBox: true, x: L.ml + 3.6, y, w: 7.9, h: 1.1,
        fontFace: F.body, fontSize: 14, color: C.ink, valign: 'middle', margin: 0,
      });
      y += 1.3;
    });
  }

  /* ══ 마무리 ═══════════════════════════════════ */
  callout(pres, {
    ...f,
    kicker: '오늘의 정리',
    text: '말로 배운 걸 눈으로 확인하는 경험이 오늘의 핵심입니다.',
    sub: '앞으로 네트워크 문제를 만나면 “추측”이 아니라 “확인”할 수 있게 됩니다.',
  });

  {
    const s = content(pres, {
      ...f, kicker: '다음 시간',
      title: '5일차 (9/9) — 클라우드와 Terraform',
      lead: '지금까지가 한 대의 서버와 그 사이의 선이었다면, 이제 그것을 서비스처럼 빌려 쓰는 방식을 다룹니다.',
      visual: '층위 상승 도식 (물리 → 서비스 → 코드)',
    });
    flow(s, {
      x: L.ml, y: 2.9, w: L.cw, h: 1.3,
      items: [
        { text: '1~4일차', sub: '서버 한 대와 그 사이의 선' },
        { text: '5일차', sub: '인프라를 서비스로 빌리기' },
        { text: '5일차 후반', sub: '인프라를 코드로 선언하기' },
      ],
      size: 16,
    });
    bullets(s, [
      'IaaS · PaaS · SaaS — 어디까지 내가 책임지는가',
      'Terraform으로 plan → apply 직접 실행',
    ], { y: 4.7, size: 16.5 });
  }

  {
    const s = content(pres, { ...f, kicker: '복습', title: '스스로 답해 보기', visual: '번호 매긴 질문 목록' });
    const qs = [
      '192.168.10.200/27 의 네트워크 주소, 사용 가능 범위, 브로드캐스트 주소를 계산해 보자.',
      '/30 을 라우터 간 연결에 쓰는 이유는?',
      'TCP 핸드셰이크가 2번이 아니라 3번이어야 하는 이유는?',
      '화상통화가 TCP가 아니라 UDP를 쓰는 이유는?',
      'DHCP의 REQUEST가 브로드캐스트인 이유는?',
      'NAT 뒤에 있는 서버에 외부에서 접속하려면 무엇이 필요한가?',
      'Wireshark에서 “연결 시작 패킷만” 보려면 어떤 필터를 쓰는가?',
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

  closing(pres, { course: COURSE, sub: '4일차 · 네트워크 기초와 패킷 분석' });
  return pres;
}
