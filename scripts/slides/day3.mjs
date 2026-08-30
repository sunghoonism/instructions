/**
 * 3일차 (9/7) — 권한 · systemd 로 리눅스 마무리 + TCP/IP 시작
 * 원본: src/content/posts/2026-09-day3-permissions-systemd-tcpip.md
 */
import {
  C, F, L,
  createDeck, titleSlide, agendaSlide, divider, content, callout, closing,
  bullets, table, code, note, box, arrow, connect, flow, layerStack,
} from './theme.mjs';
import { part0 } from './part0.mjs';

const COURSE = '데이터센터 서버·네트워크 엔지니어 기초 과정';
const FOOT = '3일차 · 권한 · 서비스 · TCP/IP';

export const meta = {
  day: 3,
  date: '2026-09-07',
  file: '260907_데이터센터-서버네트워크-기초_3일차.pptx',
  title: '권한과 서비스로 리눅스를 마무리하고, 패킷의 여정을 시작한다',
};

export function build() {
  const pres = createDeck({ title: `${COURSE} 3일차`, subject: meta.title });
  const f = { footerLabel: FOOT };

  titleSlide(pres, {
    course: COURSE,
    day: '3일차',
    title: '권한과 서비스로 리눅스를 마무리하고,\n패킷의 여정을 시작한다',
    subtitle: '앞 1시간은 리눅스 마무리, 뒤 2시간은 네트워크 시작입니다',
    date: '2026. 9. 7.(월) 19:00 – 22:00',
  });

  agendaSlide(pres, {
    ...f,
    chapters: [
      { title: '계정과 권한', desc: 'rwx 모델 · chmod · sudo' },
      { title: '프로세스와 서비스', desc: 'ps · kill · systemd · journalctl' },
      { title: '네트워크의 시작', desc: 'TCP/IP 4계층과 캡슐화' },
      { title: '이더넷과 ARP', desc: 'MAC 주소 · 주소 해석' },
    ],
  });

  /* ══ 0부 — 개념·용어 (기초 과정용) ═════════════ */
  part0(3, pres, f);

  /* ══ Ⅰ. 계정과 권한 ══════════════════════════ */
  divider(pres, {
    no: 1, title: '계정과 권한',
    desc: '누가 무엇을 할 수 있는가',
    items: ['사용자와 그룹', 'rwx 와 8진수 표기', 'chmod · chown · umask', 'sudo 와 최소 권한 원칙'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '권한',
      title: '요즘 서버에서 “사용자”는 사람만이 아니다',
      lead: '리눅스는 처음부터 여러 사람이 한 대를 나눠 쓰는 것을 전제로 설계됐습니다.',
      visual: '서비스 계정 3개 카드 (nginx / postgres / 사람)',
    });
    const accounts = [
      ['www-data', 'nginx 가 이 계정으로 동작'],
      ['postgres', '데이터베이스가 이 계정으로 동작'],
      ['사람 계정', '관리자가 sudo 로 작업'],
    ];
    accounts.forEach((a, i) => {
      const w = (L.cw - 2 * 0.4) / 3;
      box(s, {
        x: L.ml + i * (w + 0.4), y: 2.5, w, h: 1.5,
        fill: i === 2 ? C.bg : C.blueSoft, border: i === 2 ? C.line : C.blueLine,
        text: a[0], sub: a[1], size: 18,
      });
    });
    note(s, {
      y: 4.4,
      text: '웹 서버가 뚫려도 시스템 전체가 넘어가지 않는 이유가 여기 있습니다. www-data 계정은 자기 파일 말고는 건드릴 수 없기 때문입니다.',
      tone: 'green', label: '요점',
    });
    code(s, {
      y: 5.5,
      lines: ['whoami        # 나는 누구인가', 'id            # UID, GID, 소속 그룹', 'groups        # 내가 속한 그룹들'],
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '권한',
      title: 'rwx 읽는 법',
      visual: 'ls -l 출력 분해 도식 (10글자를 4구간으로 쪼갬)',
    });
    code(s, { y: 2.15, lines: ['-rw-r--r--  1 sunghoon devteam  4096 Sep  7 10:00 note.txt'] });

    const segs = [
      ['-', '파일 종류', 0.9],
      ['rw-', 'user (소유자)', 1.5],
      ['r--', 'group (소유 그룹)', 1.5],
      ['r--', 'others (그 외 모두)', 1.7],
    ];
    let x = L.ml + 0.3;
    segs.forEach((sg) => {
      s.addShape('roundRect', {
        x, y: 3.1, w: sg[2], h: 0.6, rectRadius: 0.05,
        fill: { color: C.blueSoft }, line: { color: C.blueLine, width: 1 },
      });
      s.addText(sg[0], {
        isTextBox: true, x, y: 3.1, w: sg[2], h: 0.6,
        fontFace: F.mono, fontSize: 17, color: C.navy, align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(sg[1], {
        isTextBox: true, x: x - 0.3, y: 3.78, w: sg[2] + 0.6, h: 0.32,
        fontFace: F.body, fontSize: 12, color: C.gray, align: 'center', margin: 0,
      });
      x += sg[2] + 0.3;
    });

    table(s, {
      x: 7.6, y: 3.05, w: 4.95,
      head: ['권한', '값'],
      colW: [3.3, 1.65],
      rowH: 0.4,
      rows: [['r (읽기)', '4'], ['w (쓰기)', '2'], ['x (실행)', '1']],
    });
    code(s, {
      y: 4.5,
      lines: [
        '644 = rw-r--r--   소유자만 수정, 나머지는 읽기       ← 일반 파일 기본값',
        '755 = rwxr-xr-x   소유자만 수정, 나머지는 읽기+실행  ← 디렉터리 기본값',
        '600 = rw-------   소유자만.  SSH 개인키가 이 권한',
      ],
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '권한',
      title: '디렉터리에서는 의미가 다르다',
      visual: '파일 vs 디렉터리 권한 의미 비교 표 + 삭제 권한 함정',
    });
    table(s, {
      y: 2.25,
      head: ['권한', '파일에서', '디렉터리에서'],
      colW: [2.2, 4.785, 4.785],
      rowH: 0.58,
      rows: [
        ['r', '내용 읽기', '목록 보기 (ls)'],
        ['w', '내용 수정', '파일 생성·삭제'],
        ['x', '실행', '들어가기 (cd), 내부 파일 접근'],
      ],
    });
    note(s, {
      y: 4.55,
      text: '디렉터리에 x 가 없으면 안에 있는 파일에 접근할 수 없습니다. 그래서 디렉터리는 보통 755, 파일은 644 입니다.',
      tone: 'blue',
    });
    note(s, {
      y: 5.55,
      text: '파일 삭제 권한은 그 파일이 아니라 그 파일이 든 디렉터리의 w 가 결정합니다. 읽기 전용 파일도 디렉터리에 쓰기 권한이 있으면 지울 수 있습니다.',
      tone: 'amber', label: '함정',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '권한',
      title: 'chmod · chown · umask',
      visual: '명령 코드 블록 + umask 계산 도식',
    });
    code(s, {
      x: L.ml, y: 2.2, w: 5.6, fontSize: 12.5,
      lines: [
        'chmod 644 note.txt',
        'chmod u+x script.sh    소유자 실행 추가',
        'chmod g-w note.txt     그룹 쓰기 제거',
        'chmod -R 755 /var/www  재귀',
      ],
      caption: 'chmod — 권한 바꾸기',
    });
    code(s, {
      x: L.ml + 6.17, y: 2.2, w: 5.6, fontSize: 12.5,
      lines: [
        'sudo chown sunghoon file.txt',
        'sudo chown sunghoon:devteam file.txt',
        'sudo chown -R www-data:www-data /var/www',
      ],
      caption: 'chown — 소유자 바꾸기',
    });
    box(s, {
      x: L.ml, y: 4.5, w: L.cw, h: 1.1, fill: C.bg, border: C.line,
      text: 'umask 0022  →  파일 666 − 022 = 644     디렉터리 777 − 022 = 755', size: 17,
    });
    note(s, {
      y: 5.85,
      text: '새로 만든 텍스트 파일에 실행 권한이 기본으로 안 붙는 이유가 이것입니다. 실행 가능하면 위험하니까요.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '권한',
      title: 'sudo 와 최소 권한 원칙',
      visual: 'root 상시 사용 vs sudo 사용 대비 + visudo 경고',
    });
    box(s, {
      x: L.ml, y: 2.25, w: 5.6, h: 1.5, fill: C.redSoft, border: null,
      text: 'root 로 계속 작업', sub: '오타 하나가 시스템을 날린다', color: C.red, size: 18,
    });
    box(s, {
      x: L.ml + 6.17, y: 2.25, w: 5.6, h: 1.5, fill: C.greenSoft, border: null,
      text: '필요할 때만 sudo', sub: '한 단계의 안전장치', color: C.green, size: 18,
    });
    code(s, {
      y: 4.05,
      lines: [
        'sudo apt update           # 이 명령만 관리자 권한으로',
        'sudo -u postgres psql     # 특정 사용자로 실행',
        'sudo visudo               # sudoers 편집 — 반드시 visudo 로',
      ],
    });
    note(s, {
      y: 5.95,
      text: '/etc/sudoers 를 직접 편집하지 마세요. 문법 오류가 있는 상태로 저장하면 아무도 sudo 를 쓸 수 없게 됩니다. visudo 는 저장 전에 문법을 검사합니다.',
      tone: 'red', label: '경고',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '실습',
      title: '팀 공유 디렉터리 만들기',
      lead: '“내가 만든 파일을 동료가 못 고친다”는 문제를 setgid 로 해결합니다.',
      visual: '실습 명령 + setgid 동작 설명 도식',
    });
    code(s, {
      y: 2.35,
      lines: [
        'sudo groupadd devteam',
        'sudo usermod -aG devteam $USER',
        'sudo mkdir -p /srv/shared',
        'sudo chown root:devteam /srv/shared',
        'sudo chmod 2775 /srv/shared        # 앞자리 2 = setgid',
      ],
    });
    box(s, {
      x: L.ml, y: 4.85, w: L.cw, h: 0.9, fill: C.blueSoft, border: C.blueLine,
      text: 'setgid — 이 디렉터리 안에 만들어지는 파일이 자동으로 devteam 그룹 소유가 된다', size: 16,
    });
    note(s, {
      y: 5.95,
      text: 'usermod -G 에서 -a 를 빠뜨리면 기존 보조 그룹이 전부 교체됩니다. 관리자 계정에서 이걸 하면 sudo 그룹이 빠져 관리자 권한을 잃습니다. 항상 -aG 로 씁니다.',
      tone: 'red', label: '경고',
    });
  }

  /* ══ Ⅱ. 프로세스와 서비스 ════════════════════ */
  divider(pres, {
    no: 2, title: '프로세스와 서비스',
    desc: '무엇이 계속 돌고 있는가',
    items: ['ps · top · load average', '시그널과 kill', 'systemd — start 와 enable', 'journalctl 로 원인 찾기'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '프로세스',
      title: 'top 화면에서 볼 것',
      visual: 'top 출력 예시 + 세 지표 해설 카드',
    });
    code(s, {
      y: 2.15,
      lines: [
        'top - 21:04:11 up 42 days,  load average: 3.85, 4.02, 3.77',
        '%Cpu(s): 62.1 us,  8.4 sy,  0.0 ni, 24.5 id,  4.9 wa',
      ],
    });
    const metrics = [
      ['load average', '1 / 5 / 15분 평균 부하', '코어 수와 비교. 4코어에서 4.0이면 포화'],
      ['%CPU / %MEM', '프로세스별 사용률', '무엇이 자원을 먹는지'],
      ['wa (iowait)', 'CPU가 디스크를 기다리는 비율', '높으면 디스크가 병목'],
    ];
    let y = 3.35;
    metrics.forEach((m) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 0.82, rectRadius: 0.05,
        fill: { color: C.white }, line: { color: C.line, width: 1 },
      });
      s.addText(m[0], {
        isTextBox: true, x: L.ml + 0.28, y, w: 2.6, h: 0.82,
        fontFace: F.head, fontSize: 15.5, color: C.blueMid, valign: 'middle', margin: 0,
      });
      s.addText(m[1], {
        isTextBox: true, x: L.ml + 3.0, y, w: 4.0, h: 0.82,
        fontFace: F.body, fontSize: 14, color: C.navy, valign: 'middle', margin: 0,
      });
      s.addText(m[2], {
        isTextBox: true, x: L.ml + 7.2, y, w: 4.4, h: 0.82,
        fontFace: F.body, fontSize: 13, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.95;
    });
    note(s, { y: 6.25, text: '1일차에 다룬 “iowait 가 높으면 디스크 병목”이 여기서 실제 지표로 나타납니다.', tone: 'green', label: '연결' });
  }

  {
    const s = content(pres, {
      ...f, kicker: '프로세스',
      title: 'kill 은 죽이는 명령이 아니라 시그널을 보내는 명령',
      visual: '시그널 3종 비교 카드 + 올바른 순서',
    });
    const sigs = [
      ['SIGTERM (15)', 'kill 1234', '정리하고 종료해줘 — 기본값', C.greenSoft, C.green],
      ['SIGKILL (9)', 'kill -9 1234', '즉시 강제 종료 — 정리 기회 없음', C.redSoft, C.red],
      ['SIGHUP (1)', 'kill -HUP 1234', '많은 데몬이 “설정 다시 읽기”로 해석', C.blueSoft, C.blueMid],
    ];
    let y = 2.3;
    sigs.forEach((sg) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 0.95, rectRadius: 0.06,
        fill: { color: sg[3] }, line: { type: 'none' },
      });
      s.addText(sg[0], {
        isTextBox: true, x: L.ml + 0.3, y, w: 2.8, h: 0.95,
        fontFace: F.head, fontSize: 16, color: sg[4], valign: 'middle', margin: 0,
      });
      s.addText(sg[1], {
        isTextBox: true, x: L.ml + 3.2, y, w: 3.0, h: 0.95,
        fontFace: F.mono, fontSize: 14, color: C.navy, valign: 'middle', margin: 0,
      });
      s.addText(sg[2], {
        isTextBox: true, x: L.ml + 6.4, y, w: 5.2, h: 0.95,
        fontFace: F.body, fontSize: 13.5, color: C.ink, valign: 'middle', margin: 0,
      });
      y += 1.1;
    });
    note(s, {
      y: 5.7,
      text: '-9 부터 쓰지 마세요. SIGKILL 은 정리할 기회를 주지 않습니다. 데이터베이스라면 쓰다 만 파일이 남습니다. 먼저 kill(SIGTERM)을 보내고, 몇 초 기다려도 안 죽으면 그때 -9 입니다.',
      tone: 'red', label: '순서',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'systemd',
      title: 'start 와 enable 은 다르다',
      visual: '지금 / 다음 부팅 2축 대비 도식',
    });
    box(s, {
      x: L.ml, y: 2.3, w: 5.6, h: 1.6, fill: C.blueSoft, border: C.blueLine,
      text: 'systemctl start', sub: '지금 시작', size: 20,
    });
    box(s, {
      x: L.ml + 6.17, y: 2.3, w: 5.6, h: 1.6, fill: C.bg, border: C.line,
      text: 'systemctl enable', sub: '다음 부팅부터 자동 시작', size: 20,
    });
    box(s, {
      x: L.ml, y: 4.05, w: L.cw, h: 0.85, fill: C.navy, border: null,
      text: 'sudo systemctl enable --now nginx     ← 둘을 한 번에', color: C.white, size: 18,
    });
    note(s, {
      y: 5.05,
      text: 'start 만 하고 enable 을 안 하면 재부팅했을 때 서비스가 안 뜹니다. 정말 자주 나는 사고입니다.',
      tone: 'red', label: '사고',
    });
    code(s, {
      y: 5.9,
      lines: ['systemctl status nginx    # 가장 많이 쓰는 명령', 'systemctl reload nginx    # 설정만 다시 읽기 (무중단)'],
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'systemd',
      title: 'status 출력을 읽는 법',
      visual: 'status 출력에 주석을 단 코드 블록',
    });
    code(s, {
      y: 2.25,
      lines: [
        '● nginx.service - A high performance web server',
        '     Loaded: loaded (/lib/systemd/system/nginx.service; enabled; ...)',
        '                                                     ↑ 자동시작 여부',
        '     Active: active (running) since Mon 2026-09-07 10:00:00 KST; 5min ago',
        '             ↑ 현재 상태',
      ],
    });
    bullets(s, [
      { text: 'Active: failed 라면 그 아래 로그 몇 줄에 원인이 나와 있다', bold: true },
      'Loaded 줄의 enabled / disabled 로 자동 시작 여부를 확인',
    ], { y: 4.5, size: 16 });
    code(s, {
      y: 5.5,
      lines: [
        'journalctl -u nginx -f           # 실시간 로그',
        'journalctl -p err -b             # 이번 부팅의 오류 이상만',
        'journalctl -b -1                 # 직전 부팅의 로그 — 갑자기 죽었을 때',
      ],
    });
  }

  callout(pres, {
    ...f,
    kicker: 'Ⅰ·Ⅱ장 정리',
    text: '권한은 “누가(user/group/other) 무엇을(rwx)”의 조합이고,\n서비스는 status 로 확인하고 journalctl 로 원인을 찾는다.',
    sub: '디렉터리에서 x 는 “들어가기”, enable 과 start 는 다르다 — 이 둘만 따로 기억하세요.',
  });

  /* ══ Ⅲ. 네트워크의 시작 ══════════════════════ */
  divider(pres, {
    no: 3, title: '네트워크의 시작',
    desc: '패킷은 어떻게 만들어지는가',
    items: ['왜 계층으로 나누는가', 'TCP/IP 4계층', '캡슐화 — 봉투에 봉투를 넣기', '이더넷과 ARP'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '계층',
      title: '왜 계층으로 나누는가',
      visual: '분업 개념 도식 (브라우저는 HTTP만, 랜카드는 전기신호만)',
    });
    box(s, {
      x: L.ml, y: 2.3, w: L.cw, h: 0.95, fill: C.navy, border: null,
      text: '각 층이 자기 일만 하고, 아래층이 어떻게 하는지는 신경 쓰지 않게 하려고', color: C.white, size: 19,
    });
    bullets(s, [
      { text: '웹 브라우저는 HTTP만 알면 된다 — 와이파이인지 광케이블인지 알 필요가 없다', bold: true },
      { text: '랜카드는 자기가 나르는 게 웹페이지인지 이메일인지 모른다', bold: true },
      '이 분업 덕분에 한 층을 통째로 바꿔도 나머지가 그대로 돈다',
      '유선에서 무선으로 바꿔도 웹 브라우저를 고칠 필요가 없는 이유',
    ], { y: 3.65, size: 16.5 });
    note(s, {
      y: 6.0,
      text: '계층 모델은 외워야 할 목록이 아니라, 문제를 어느 층에서 찾을지 알려주는 지도입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '계층',
      title: 'OSI 7계층과 TCP/IP 4계층',
      visual: '두 모델 대응 표 (실무 L2/L3/L4/L7 호칭 병기)',
    });
    table(s, {
      y: 2.25,
      head: ['TCP/IP 4계층', 'OSI 7계층', '하는 일', '예'],
      colW: [3.0, 2.6, 3.6, 2.57],
      rowH: 0.62,
      rows: [
        ['애플리케이션', '응용/표현/세션 (5–7)', '실제 서비스', 'HTTP, DNS, SSH'],
        ['전송', '전송 (4)', '프로세스 간 전달, 신뢰성', 'TCP, UDP'],
        ['인터넷', '네트워크 (3)', '네트워크 간 경로 찾기', 'IP, ICMP'],
        ['네트워크 접근', '데이터링크/물리 (1–2)', '같은 네트워크 안 전달', 'Ethernet, Wi-Fi'],
      ],
    });
    note(s, {
      y: 5.35,
      text: '실무에서는 “L2 스위치, L3 라우터, L4 로드밸런서, L7 방화벽”처럼 OSI 번호로 부르는 일이 많으니 번호도 익혀 두면 좋습니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '캡슐화',
      title: '편지를 봉투에 넣고, 또 봉투에 넣는다',
      lead: '데이터가 아래로 내려갈 때마다 그 층의 헤더가 앞에 붙습니다.',
      visual: '중첩 헤더 도식 4단 (아래로 갈수록 헤더가 하나씩 추가)',
    });
    const layers = [
      [['HTTP 데이터'], '애플리케이션'],
      [['TCP 헤더', 'HTTP 데이터'], '전송 — 세그먼트'],
      [['IP 헤더', 'TCP 헤더', 'HTTP 데이터'], '인터넷 — 패킷'],
      [['이더넷 헤더', 'IP 헤더', 'TCP 헤더', 'HTTP 데이터', 'FCS'], '네트워크 접근 — 프레임'],
    ];
    let y = 2.5;
    layers.forEach((ly) => {
      const parts = ly[0];
      const totalW = 8.6;
      let x = L.ml;
      parts.forEach((pt, k) => {
        const isData = pt.includes('데이터');
        const w = isData ? totalW - (parts.length - 1) * 1.55 : 1.5;
        s.addShape('rect', {
          x, y, w: Math.max(w, 0.9), h: 0.62,
          fill: { color: isData ? C.bg : [C.navy, C.blueMid, C.blue, 'A6D4F2'][Math.min(k, 3)] },
          line: { color: C.white, width: 1 },
        });
        s.addText(pt, {
          isTextBox: true, x, y, w: Math.max(w, 0.9), h: 0.62,
          fontFace: F.head, fontSize: 11.5,
          color: isData ? C.navy : C.white,
          align: 'center', valign: 'middle', margin: 0,
        });
        x += Math.max(w, 0.9) + 0.05;
      });
      s.addText(ly[1], {
        isTextBox: true, x: L.ml + 8.9, y, w: 2.9, h: 0.62,
        fontFace: F.body, fontSize: 12.5, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.78;
    });
    note(s, {
      y: 5.8,
      text: 'IP는 “어느 컴퓨터”, 포트는 “그 컴퓨터의 어느 프로그램”, MAC은 “바로 다음에 누구에게 넘길지”. 이 셋의 역할 분담이 네트워크 이해의 절반입니다.',
      tone: 'green', label: '핵심',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '이더넷',
      title: 'IP 주소와 MAC 주소가 둘 다 필요한 이유',
      visual: 'MAC 주소 구조 분해 + 택배 비유 2단 카드',
    });
    code(s, { y: 2.15, lines: ['00:1B:44 : 11:3A:B7', '└ 제조사 식별(OUI)   └ 제조사가 부여한 일련번호'] });
    box(s, {
      x: L.ml, y: 3.4, w: 5.6, h: 1.7, fill: C.bg, border: C.line,
      text: 'MAC 주소', sub: '변하지 않지만 위치 정보가 없다', size: 19,
    });
    box(s, {
      x: L.ml + 6.17, y: 3.4, w: 5.6, h: 1.7, fill: C.blueSoft, border: C.blueLine,
      text: 'IP 주소', sub: '위치를 나타낸다 (어느 네트워크의 몇 번)', size: 19,
    });
    box(s, {
      x: L.ml, y: 5.4, w: L.cw, h: 1.0, fill: C.navy, border: null,
      text: '택배로 치면 — IP는 주소지, MAC은 지금 이 물건을 넘겨받을 사람 이름', color: C.white, size: 18,
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'ARP',
      title: 'IP는 아는데 MAC을 모를 때',
      visual: 'ARP 질의/응답 대화 도식 (브로드캐스트 → 유니캐스트)',
    });
    box(s, { x: 1.1, y: 2.55, w: 3.0, h: 1.0, fill: C.blueSoft, border: C.blueLine, text: '호스트 A', sub: '192.168.1.10', size: 16 });
    box(s, { x: 9.2, y: 2.55, w: 3.0, h: 1.0, fill: C.bg, border: C.line, text: '라우터', sub: '192.168.1.1', size: 16 });

    connect(s, 4.1, 2.9, 9.2, 2.9, { color: C.blue, width: 2, arrow: true });
    s.addText('“192.168.1.1 쓰는 분, MAC 좀 알려주세요”  (브로드캐스트)', {
      isTextBox: true, x: 4.2, y: 2.52, w: 5.0, h: 0.36,
      fontFace: F.body, fontSize: 12, color: C.blueMid, align: 'center', margin: 0,
    });
    connect(s, 9.2, 3.3, 4.1, 3.3, { color: C.green, width: 2, arrow: true });
    s.addText('“저요. aa:bb:cc:dd:ee:ff 입니다”  (유니캐스트 응답)', {
      isTextBox: true, x: 4.2, y: 3.35, w: 5.0, h: 0.36,
      fontFace: F.body, fontSize: 12, color: C.green, align: 'center', margin: 0,
    });
    code(s, {
      y: 4.2,
      lines: ['ip neigh              # ARP 캐시 확인', 'ip neigh flush all    # 캐시 비우기'],
    });
    note(s, {
      y: 5.5,
      text: '4일차 Wireshark 실습에서 arp 필터를 걸고 이 대화를 직접 보게 됩니다.',
      tone: 'blue', label: '예고',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '실습',
      title: '지금 내 VM의 네트워크 상태 읽기',
      visual: 'ip route 출력 해설 + 명령 목록',
    });
    code(s, {
      y: 2.2,
      lines: [
        '$ ip route',
        'default via 10.0.2.2 dev enp0s3',
        '10.0.2.0/24 dev enp0s3 proto kernel scope link src 10.0.2.15',
        '192.168.56.0/24 dev enp0s8 proto kernel scope link src 192.168.56.101',
      ],
    });
    bullets(s, [
      { text: '2·3번째 줄 — 같은 네트워크에 있는 주소는 직접 보낸다', bold: true },
      { text: '1번째 줄(default) — 그 외 모든 곳은 게이트웨이에게 맡긴다', bold: true },
      '목적지 IP가 어느 줄에 해당하는지 위에서부터 확인하고, 아무 데도 안 맞으면 default',
    ], { y: 4.15, size: 16 });
    code(s, {
      y: 5.85,
      lines: ['ss -tulpn    # 열린 포트와 그 포트를 쓰는 프로세스 — 보안 점검의 출발점'],
    });
  }

  /* ══ 마무리 ═══════════════════════════════════ */
  callout(pres, {
    ...f,
    kicker: '오늘의 정리',
    text: '데이터는 내려가며 헤더를 입고, 올라가며 벗는다.',
    sub: 'IP는 어느 컴퓨터, 포트는 어느 프로그램, MAC은 바로 다음 장비.',
  });

  {
    const s = content(pres, {
      ...f, kicker: '다음 시간',
      title: '4일차 (9/8) — IP 계산, TCP 핸드셰이크, Wireshark',
      lead: '이번 과정에서 가장 손이 많이 가는 날입니다.',
      visual: '4개 주제 카드 + 준비물',
    });
    const topics = ['서브넷과 CIDR 손계산', 'TCP 3-way handshake', 'DHCP · DNS · NAT', 'Wireshark 패킷 분석'];
    topics.forEach((t, i) => {
      const w = (L.cw - 3 * 0.3) / 4;
      box(s, {
        x: L.ml + i * (w + 0.3), y: 2.6, w, h: 1.5,
        fill: C.blueSoft, border: C.blueLine, text: t, size: 14,
      });
    });
    note(s, {
      y: 4.5,
      text: 'Wireshark를 미리 설치해 오세요.  wireshark.org/download.html',
      tone: 'amber', label: '준비',
    });
    note(s, {
      y: 5.45,
      text: '오늘 배운 캡슐화 도식(이더넷 → IP → TCP → HTTP)을 4일차에 Wireshark에서 그대로 열어 봅니다. 말로 배운 걸 눈으로 확인하는 시간입니다.',
      tone: 'blue',
    });
  }

  {
    const s = content(pres, { ...f, kicker: '복습', title: '스스로 답해 보기', visual: '번호 매긴 질문 목록' });
    const qs = [
      '755와 644를 rwx 표기로 바꾸고, 각각 왜 그 값이 기본인지 설명해 보자.',
      '디렉터리에 x 권한이 없으면 어떤 일이 안 되는가?',
      '읽기 전용 파일을 삭제할 수 있는 경우가 있다. 언제인가?',
      'systemctl start 만 하고 enable 을 안 하면 무슨 일이 생기는가?',
      'kill -9 를 먼저 쓰면 안 되는 이유는?',
      'IP 주소와 MAC 주소가 둘 다 필요한 이유를 택배에 비유해 설명해 보자.',
      'ip route 의 default via ... 줄은 무슨 뜻인가?',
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

  closing(pres, { course: COURSE, sub: '3일차 · 권한 · 서비스 · TCP/IP' });
  return pres;
}
