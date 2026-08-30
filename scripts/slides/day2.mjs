/**
 * 2일차 (9/4) — 리눅스 서버 설치·접속·파일시스템·기본 명령어
 * 원본: src/content/posts/2026-09-day2-linux-basics.md
 */
import {
  C, F, L,
  createDeck, titleSlide, agendaSlide, divider, content, callout, closing,
  bullets, table, code, note, box, arrow, connect, flow, layerStack, speak,
} from './theme.mjs';
import { part0 } from './part0.mjs';

const COURSE = '데이터센터 서버·네트워크 엔지니어 기초 과정';
const FOOT = '2일차 · 리눅스 기초 및 명령어';

export const meta = {
  day: 2,
  date: '2026-09-04',
  file: '260904_데이터센터-서버네트워크-기초_2일차.pptx',
  title: '리눅스 서버에 처음 접속해서 길을 잃지 않는 법',
};

export function build() {
  const pres = createDeck({ title: `${COURSE} 2일차`, subject: meta.title });
  const f = { footerLabel: FOOT };

  titleSlide(pres, {
    course: COURSE,
    day: '2일차',
    title: '리눅스 서버에 처음 접속해서\n길을 잃지 않는 법',
    subtitle: '명령어를 외우기 전에 지도를 먼저 익힙니다',
    date: '2026. 9. 4.(금) 19:00 – 22:00',
  });

  agendaSlide(pres, {
    ...f,
    chapters: [
      { title: '설치와 접속', desc: '우분투 서버 · VirtualBox 네트워크 · SSH' },
      { title: '파일 시스템 구조 (FHS)', desc: '/etc · /var · /proc — 지도 익히기' },
      { title: '매일 쓰는 명령어', desc: '탐색 · 조작 · 검색 · 파이프' },
      { title: 'vi 최소 사용법', desc: '빠져나오는 법부터' },
    ],
  });

  /* ══ 0부 — 개념·용어 (기초 과정용) ═════════════ */
  part0(2, pres, f);

  callout(pres, {
    ...f,
    kicker: '오늘의 전제',
    text: '명령어를 아는 것보다\n지도를 아는 게 먼저입니다.',
    sub: '리눅스를 처음 만나면 대개 “파일이 어디 있는지 모르겠다”에서 막힙니다.\n그래서 명령어를 나열하기 전에 리눅스가 파일을 어디에 두는지부터 봅니다.',
  });

  /* ══ Ⅰ. 설치와 접속 ══════════════════════════ */
  divider(pres, {
    no: 1, title: '설치와 접속',
    desc: '우분투 서버를 올리고 SSH로 들어가기까지',
    items: ['설치 중 짚어야 할 세 가지', 'VirtualBox 네트워크 어댑터 2장', 'SSH와 키 기반 인증', 'apt 패키지 관리'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '설치',
      title: '설치 중 의미를 알고 넘어갈 세 곳',
      visual: '3개 항목 카드 (네트워크 · 파티션 · OpenSSH)',
    });
    const items = [
      ['① 네트워크 설정', 'DHCP vs 고정 IP', '실제 서버는 거의 항상 고정 IP.\n주소가 재부팅마다 바뀌면 아무도 접속할 수 없습니다.'],
      ['② 파티션', '기본값으로 진행', '실무에서는 /var 를 분리해 로그 폭증에 대비하고,\n/home 을 분리해 재설치에도 데이터를 지킵니다.'],
      ['③ OpenSSH 서버', '반드시 체크', '빼먹으면 설치 후 원격 접속이 안 됩니다.'],
    ];
    let y = 2.15;
    items.forEach((it) => {
      s.addShape('roundRect', {
        x: L.ml, y, w: L.cw, h: 1.2, rectRadius: 0.06,
        fill: { color: C.white }, line: { color: C.line, width: 1 },
      });
      s.addText(it[0], {
        isTextBox: true, x: L.ml + 0.32, y: y + 0.18, w: 3.2, h: 0.4,
        fontFace: F.head, fontSize: 18, color: C.navy, margin: 0,
      });
      s.addText(it[1], {
        isTextBox: true, x: L.ml + 0.32, y: y + 0.66, w: 3.2, h: 0.4,
        fontFace: F.body, fontSize: 14, color: C.blueMid, margin: 0,
      });
      s.addText(it[2], {
        isTextBox: true, x: L.ml + 3.8, y, w: L.cw - 4.2, h: 1.2,
        fontFace: F.body, fontSize: 14, color: C.gray, lineSpacingMultiple: 1.3, valign: 'middle', margin: 0,
      });
      y += 1.32;
    });
    note(s, {
      y: 6.15,
      text: '루트 파티션이 100% 차면 로그인조차 안 되는 상태가 됩니다. 실제로 자주 나는 사고입니다.',
      tone: 'red', label: '경고',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'VirtualBox',
      title: '어댑터를 두 개 다는 이유',
      lead: 'NAT은 VM이 밖으로 나가는 길, 호스트 전용은 내 PC가 안으로 들어가는 길입니다.',
      visual: '내 PC ↔ VM 양방향 도식 (NAT 위, Host-Only 아래)',
    });
    box(s, { x: 1.2, y: 3.1, w: 2.8, h: 1.3, fill: C.bg, border: C.line, text: '내 PC', sub: 'Host', size: 18 });
    box(s, { x: 9.3, y: 3.1, w: 2.8, h: 1.3, fill: C.blueSoft, border: C.blueLine, text: 'VM', sub: 'Ubuntu Server', size: 18 });
    box(s, { x: 5.2, y: 2.25, w: 3.0, h: 0.72, fill: C.blue, border: null, text: '인터넷', color: C.white, size: 15 });

    connect(s, 10.7, 3.1, 8.2, 2.61, { color: C.blue, width: 2, arrow: true });
    s.addText('어댑터 1 · NAT — 패키지 설치, 업데이트', {
      isTextBox: true, x: 7.5, y: 2.95, w: 4.6, h: 0.3,
      fontFace: F.body, fontSize: 12.5, color: C.blueMid, margin: 0,
    });
    connect(s, 4.0, 3.75, 9.3, 3.75, { color: C.green, width: 2.5, arrow: true });
    s.addText('어댑터 2 · 호스트 전용 — SSH 접속', {
      isTextBox: true, x: 4.9, y: 3.85, w: 4.4, h: 0.3,
      fontFace: F.body, fontSize: 12.5, color: C.green, align: 'center', margin: 0,
    });

    table(s, {
      y: 4.85,
      head: ['어댑터', '역할', '없으면'],
      colW: [3.2, 5.0, 3.57],
      rowH: 0.44,
      rows: [
        ['어댑터 1: NAT', 'VM → 인터넷', 'apt 가 동작하지 않음'],
        ['어댑터 2: 호스트 전용', '내 PC ↔ VM', '내 PC에서 VM에 접속 불가'],
      ],
    });
    code(s, { y: 6.1, lines: ['ip a    # enp0s3 → 10.0.2.15 (NAT) / enp0s8 → 192.168.56.x (호스트 전용, SSH 대상)'] });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'SSH',
      title: '첫 접속에서 지문을 묻는 이유',
      visual: '터미널 출력 예시 + known_hosts 설명',
    });
    code(s, {
      y: 2.2,
      lines: [
        '$ ssh 사용자명@192.168.56.101',
        '',
        "The authenticity of host '192.168.56.101' can't be established.",
        'ED25519 key fingerprint is SHA256:...',
        'Are you sure you want to continue connecting (yes/no)?',
      ],
    });
    bullets(s, [
      { text: '“이 서버를 처음 보는데, 진짜 그 서버가 맞습니까?”라는 질문', bold: true },
      'yes 를 치면 서버의 공개키 지문이 ~/.ssh/known_hosts 에 저장됨',
      '다음부터 이 지문이 바뀌면 경고 — 중간자 공격을 막는 장치',
    ], { y: 4.5, size: 16 });
    note(s, {
      y: 6.1,
      text: '지문 경고가 떴는데 서버를 재설치한 기억이 없다면, 접속을 멈추고 확인해야 합니다.',
      tone: 'amber',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'SSH',
      title: '키 기반 인증 — 비밀번호를 그만 쓰자',
      lead: '실무 서버에서 비밀번호 로그인은 거의 항상 꺼 둡니다. 무차별 대입 공격의 표적이 되기 때문입니다.',
      visual: '개인키(내 PC) / 공개키(서버) 분리 도식',
    });
    box(s, { x: 1.4, y: 2.45, w: 3.6, h: 1.4, fill: C.bg, border: C.line, text: '내 PC', sub: '개인키 (절대 밖으로 안 나감)', size: 16 });
    box(s, { x: 8.4, y: 2.45, w: 3.6, h: 1.4, fill: C.blueSoft, border: C.blueLine, text: '서버', sub: '공개키 등록', size: 16 });
    connect(s, 5.0, 3.15, 8.4, 3.15, { color: C.blue, width: 2, arrow: true });
    s.addText('공개키만 전달', {
      isTextBox: true, x: 5.0, y: 2.8, w: 3.4, h: 0.3,
      fontFace: F.body, fontSize: 12.5, color: C.blueMid, align: 'center', margin: 0,
    });
    code(s, {
      y: 4.15,
      lines: [
        'ssh-keygen -t ed25519 -C "내메모"        # 내 PC에서 키 쌍 생성 (한 번만)',
        'ssh-copy-id 사용자명@192.168.56.101      # 공개키를 서버에 등록',
        'ssh 사용자명@192.168.56.101              # 이제 비밀번호 없이 접속',
      ],
    });
    note(s, {
      y: 5.95,
      text: '~/.ssh/config 에 Host 별칭을 두면 ssh dc-lab 한 줄로 접속할 수 있습니다.',
      tone: 'blue', label: '요령',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '패키지',
      title: 'apt — update 와 upgrade 는 다르다',
      visual: '두 명령의 역할 대비 카드 + 명령 목록',
    });
    box(s, { x: L.ml, y: 2.2, w: 5.6, h: 1.25, fill: C.blueSoft, border: C.blueLine, text: 'apt update', sub: '저장소의 패키지 “목록”만 갱신', size: 19 });
    box(s, { x: L.ml + 6.17, y: 2.2, w: 5.6, h: 1.25, fill: C.bg, border: C.line, text: 'apt upgrade', sub: '실제로 패키지를 업그레이드', size: 19 });
    code(s, {
      y: 3.7,
      lines: [
        'sudo apt update           # 목록 갱신',
        'sudo apt upgrade          # 설치된 패키지를 최신으로',
        'sudo apt install tree htop net-tools',
        'sudo apt purge tree       # 설정 파일까지 제거',
        'apt search wireshark      # 검색',
      ],
    });
    note(s, {
      y: 6.1,
      text: '새 패키지를 설치하기 전에 update 를 한 번 돌리는 게 습관입니다.',
      tone: 'green', label: '요점',
    });
    speak(s, '목록이 낡아 있으면 “패키지를 찾을 수 없습니다” 오류가 납니다. 이 오류를 만나면 십중팔구 update 를 안 한 것입니다.');
  }

  /* ══ Ⅱ. 파일 시스템 구조 ═════════════════════ */
  divider(pres, {
    no: 2, title: '파일 시스템 구조 (FHS)',
    desc: '리눅스가 파일을 어디에 두는지 — 지도 익히기',
    items: ['/etc — 설정이 사는 곳', '/var — 변하는 데이터와 로그', '/proc — 커널이 보여주는 창'],
  });

  {
    const s = content(pres, {
      ...f, kicker: 'FHS',
      title: '루트 아래 무엇이 있는가',
      lead: '별표 친 세 곳만 확실히 알아도 서버 운영의 8할입니다.',
      visual: '디렉터리 트리 2열 목록 (★ 강조 3곳)',
    });
    const dirs = [
      ['bin', '기본 실행 파일 (ls, cp, cat …)', false],
      ['sbin', '관리자용 실행 파일 (fdisk …)', false],
      ['etc', '설정 파일 — 운영의 대부분이 여기서', true],
      ['var', '변하는 데이터 — 로그, 캐시, 스풀', true],
      ['home', '일반 사용자 홈 디렉터리', false],
      ['tmp', '임시 파일. 재부팅 시 삭제', false],
      ['usr', '설치된 응용 프로그램과 라이브러리', false],
      ['proc', '커널·프로세스 정보 (가상 파일시스템)', true],
      ['sys', '커널이 노출하는 장치·드라이버 정보', false],
      ['dev', '장치 파일 (/dev/sda, /dev/null …)', false],
    ];
    dirs.forEach((d, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = L.ml + col * 6.05;
      const y = 2.35 + row * 0.72;
      s.addShape('roundRect', {
        x, y, w: 1.5, h: 0.5, rectRadius: 0.05,
        fill: { color: d[2] ? C.blue : C.bg }, line: { type: 'none' },
      });
      s.addText(`/${d[0]}`, {
        isTextBox: true, x, y, w: 1.5, h: 0.5,
        fontFace: F.head, fontSize: 14, color: d[2] ? C.white : C.navy,
        align: 'center', valign: 'middle', margin: 0,
      });
      s.addText(d[1], {
        isTextBox: true, x: x + 1.65, y, w: 4.2, h: 0.5,
        fontFace: F.body, fontSize: 13, color: d[2] ? C.navy : C.gray,
        valign: 'middle', margin: 0,
      });
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '/etc',
      title: '설정이 사는 곳',
      visual: '주요 설정 파일 목록 + 백업 경고',
    });
    code(s, {
      y: 2.2,
      lines: [
        '/etc/ssh/sshd_config     # SSH 서버 설정',
        '/etc/hosts               # 호스트명 ↔ IP 수동 매핑',
        '/etc/fstab               # 부팅 시 마운트할 파일 시스템',
        '/etc/netplan/            # 우분투 네트워크 설정',
        '/etc/sudoers             # 누가 무엇을 sudo 할 수 있는가',
      ],
    });
    note(s, {
      y: 4.5,
      text: '설정 파일을 고치기 전에 반드시 백업합니다.  sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak',
      tone: 'amber', label: '습관',
    });
    note(s, {
      y: 5.5,
      text: 'SSH 설정을 잘못 고치고 재시작하면 접속 자체가 끊깁니다. 원격 서버라면 되돌릴 방법이 없습니다. 농담이 아니라 자주 나는 사고입니다.',
      tone: 'red', label: '경고',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '/var · /proc',
      title: '무슨 일이 있었는지 아는 곳, 지금 무슨 일이 벌어지는지 보는 곳',
      visual: '2열 대비 (로그 파일 목록 / proc 가상 파일 목록)',
    });
    s.addText('/var/log — 지나간 일', {
      isTextBox: true, x: L.ml, y: 2.2, w: 5.6, h: 0.38,
      fontFace: F.head, fontSize: 17, color: C.navy, margin: 0,
    });
    code(s, {
      x: L.ml, y: 2.7, w: 5.6, fontSize: 12.5,
      lines: ['syslog     시스템 전반', 'auth.log   인증·로그인 시도', 'dpkg.log   패키지 설치 이력', 'nginx/     서비스별 로그'],
    });
    s.addText('/proc — 지금 이 순간', {
      isTextBox: true, x: L.ml + 6.17, y: 2.2, w: 5.6, h: 0.38,
      fontFace: F.head, fontSize: 17, color: C.navy, margin: 0,
    });
    code(s, {
      x: L.ml + 6.17, y: 2.7, w: 5.6, fontSize: 12.5,
      lines: ['cat /proc/cpuinfo    CPU 정보', 'cat /proc/meminfo    메모리 상태', 'cat /proc/loadavg    부하 평균', 'ls  /proc/1/         PID 1 프로세스'],
    });
    note(s, {
      y: 4.85,
      text: '/proc 은 디스크에 실제로 존재하지 않습니다. 커널이 메모리 안의 정보를 파일처럼 보여주는 것입니다. htop 같은 도구도 결국 이 파일들을 읽어서 예쁘게 보여주는 것입니다.',
      tone: 'blue', label: '메모',
    });
    note(s, {
      y: 6.0,
      text: '1일차에 다룬 “모든 자원은 커널이 중재한다”가 여기서 눈에 보입니다.',
      tone: 'green', label: '연결',
    });
  }

  /* ══ Ⅲ. 매일 쓰는 명령어 ═════════════════════ */
  divider(pres, {
    no: 3, title: '매일 쓰는 명령어',
    desc: '외우는 것보다 조합하는 감각이 중요합니다',
    items: ['탐색과 파일 조작', '찾기 — find, grep', '파이프와 리다이렉션', '디스크 확인'],
  });

  {
    const s = content(pres, {
      ...f, kicker: '명령어',
      title: '탐색과 파일 조작',
      visual: '2열 코드 블록 (탐색 / 조작) + 경로 표기 설명',
    });
    code(s, {
      x: L.ml, y: 2.2, w: 5.6, fontSize: 12.5,
      lines: ['pwd            현재 위치', 'ls -alh        자세히·숨김·읽기좋게', 'cd /var/log    이동', 'cd -           직전 디렉터리로', 'tree -L 2 /etc 트리로 보기'],
      caption: '탐색',
    });
    code(s, {
      x: L.ml + 6.17, y: 2.2, w: 5.6, fontSize: 12.5,
      lines: ['cp file.txt backup.txt', 'cp -r dir/ backup/', 'mv old.txt new.txt', 'rm -r dir/', 'mkdir -p a/b/c'],
      caption: '조작',
    });
    bullets(s, [
      { text: '/ 로 시작 = 절대 경로 (루트부터)', bold: true },
      '. = 현재 디렉터리   ·   .. = 상위 디렉터리   ·   ~ = 내 홈',
    ], { y: 4.55, size: 16 });
    note(s, {
      y: 5.6,
      text: 'rm -rf 는 확인 없이 지웁니다. 변수를 쓸 때 특히 조심하세요. rm -rf $DIR/ 에서 $DIR 이 비어 있으면 rm -rf / 가 됩니다. 지우기 전에 같은 경로로 ls 를 먼저 쳐보는 습관을 권합니다.',
      tone: 'red', label: '위험',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '명령어',
      title: '찾기 — find 와 grep',
      visual: '2열 코드 블록 + 자주 쓰는 옵션 표',
    });
    code(s, {
      x: L.ml, y: 2.2, w: 5.6, fontSize: 12.5,
      lines: [
        'find /var/log -name "*.log"',
        'find / -type f -size +100M 2>/dev/null',
        'find /home -mtime -1',
        'which python3',
      ],
      caption: 'find — 파일을 조건으로 찾기',
    });
    code(s, {
      x: L.ml + 6.17, y: 2.2, w: 5.6, fontSize: 12.5,
      lines: [
        'grep -i "error" app.log    대소문자 무시',
        'grep -n "error" app.log    줄 번호',
        'grep -r "TODO" src/        재귀',
        'grep -v "debug" app.log    제외',
      ],
      caption: 'grep — 내용으로 찾기',
    });
    note(s, {
      y: 4.6,
      text: '2>/dev/null 은 “오류 메시지는 버려라”는 뜻입니다. find / 는 권한 없는 디렉터리에서 오류를 잔뜩 뱉으니 이렇게 걸러 봅니다.',
      tone: 'blue',
    });
    code(s, {
      y: 5.6,
      lines: ['tail -f /var/log/syslog    # 로그를 실시간으로 따라가기 — 서비스 재시작 시 필수'],
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '명령어',
      title: '파이프와 리다이렉션 — 리눅스의 진짜 힘',
      lead: '명령어를 외우는 것보다 조합하는 감각이 훨씬 중요합니다.',
      visual: '파이프 연결 흐름도 + 기호 표',
    });
    flow(s, {
      x: L.ml, y: 2.4, w: L.cw, h: 0.72,
      items: ['명령 A', '명령 B', '명령 C', '결과'],
      gap: 0.5, size: 15,
    });
    s.addText('|', {
      isTextBox: true, x: L.ml + 2.9, y: 2.42, w: 0.5, h: 0.4,
      fontFace: F.head, fontSize: 20, color: C.blue, align: 'center', margin: 0,
    });
    table(s, {
      y: 3.5,
      head: ['기호', '뜻'],
      colW: [2.6, 9.17],
      rowH: 0.4,
      rows: [
        ['명령A | 명령B', 'A의 출력을 B의 입력으로 (파이프)'],
        ['명령 > 파일', '출력을 파일에 저장 (덮어쓰기)'],
        ['명령 >> 파일', '파일 끝에 추가'],
        ['명령 2> 파일', '오류만 파일로'],
        ['명령 &> 파일', '출력과 오류 모두'],
      ],
    });
    note(s, {
      y: 6.1,
      text: '작은 도구를 이어 붙여 원하는 답을 만든다 — 이게 유닉스 철학이고, 리눅스에서 일하는 방식입니다.',
      tone: 'green', label: '요점',
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '명령어',
      title: '조합 예시 — 한 줄씩 뜯어보기',
      visual: '실전 조합 4개 + 단계별 해설',
    });
    code(s, {
      y: 2.2,
      lines: [
        '# 로그에서 error 개수 세기',
        'grep -i error /var/log/syslog | wc -l',
        '',
        '# 가장 자주 나온 IP 상위 10개',
        "awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -10",
        '',
        '# 메모리를 많이 쓰는 프로세스 5개',
        'ps aux | sort -k4 -rn | head -5',
      ],
      fontSize: 13,
    });
    const steps = [
      ["awk '{print $1}'", '각 줄의 첫 칸(IP)만 뽑고'],
      ['sort', '정렬해서 같은 것끼리 모으고'],
      ['uniq -c', '중복을 세고'],
      ['sort -rn', '숫자 기준 내림차순으로 다시 정렬하고'],
      ['head -10', '위에서 10개만'],
    ];
    let y = 5.05;
    steps.forEach((st) => {
      s.addText(st[0], {
        isTextBox: true, x: L.ml, y, w: 3.4, h: 0.34,
        fontFace: F.mono, fontSize: 12.5, color: C.blueMid, valign: 'middle', margin: 0,
      });
      s.addText(st[1], {
        isTextBox: true, x: L.ml + 3.6, y, w: 8.0, h: 0.34,
        fontFace: F.body, fontSize: 13, color: C.gray, valign: 'middle', margin: 0,
      });
      y += 0.38;
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: '디스크',
      title: '장애 시 1순위 — df -h',
      visual: 'df 출력 예시 + 사용률 신호등',
    });
    code(s, {
      y: 2.2,
      lines: [
        '$ df -h',
        'Filesystem      Size  Used Avail Use% Mounted on',
        '/dev/sda2        50G   46G  1.4G  98% /          ← 위험',
        '/dev/sda3       200G   62G  128G  33% /home',
      ],
    });
    const gauges = [
      ['~ 70%', '정상', C.green, C.greenSoft],
      ['70 ~ 90%', '주의', C.amber, C.amberSoft],
      ['90% 이상', '경고', C.red, C.redSoft],
      ['100%', '사고', C.white, C.red],
    ];
    gauges.forEach((g, i) => {
      const w = (L.cw - 3 * 0.3) / 4;
      box(s, {
        x: L.ml + i * (w + 0.3), y: 4.35, w, h: 1.0,
        fill: g[3], border: null, text: g[0], sub: g[1], color: g[2], size: 17,
      });
    });
    code(s, {
      y: 5.65,
      lines: ['du -sh /var/log        # 특정 디렉터리 크기', 'lsblk                  # 블록 장치 트리'],
    });
  }

  {
    const s = content(pres, {
      ...f, kicker: 'vi',
      title: '서버에는 vi밖에 없는 경우가 많습니다',
      lead: '딱 이만큼만 알면 됩니다.',
      visual: '상황별 키 매핑 표 + 탈출 강조 박스',
    });
    table(s, {
      y: 2.3,
      head: ['상황', '키'],
      colW: [6.5, 5.27],
      rowH: 0.42,
      rows: [
        ['입력 시작', 'i'],
        ['입력 종료', 'Esc'],
        ['저장하고 종료', 'Esc → :wq'],
        ['저장 안 하고 종료', 'Esc → :q!'],
        ['줄 삭제 / 되돌리기', 'dd / u'],
        ['검색', 'Esc → /찾을말 → n(다음)'],
      ],
    });
    box(s, {
      x: L.ml, y: 5.7, w: L.cw, h: 0.95, fill: C.navy, border: null,
      text: '빠져나오지 못할 때는 Esc 를 두 번 누르고  :q!', color: C.white, size: 20,
    });
  }

  /* ══ 마무리 ═══════════════════════════════════ */
  callout(pres, {
    ...f,
    kicker: '오늘의 정리',
    text: '명령어를 외우기보다 어디에 무엇이 있는지(FHS)와\n작은 도구를 어떻게 이어 붙이는지(파이프)를 먼저 익힌다.',
    sub: '나머지는 필요할 때 man 을 찾아보면 됩니다.  man ls  /  ls --help',
  });

  {
    const s = content(pres, {
      ...f, kicker: '다음 시간',
      title: '3일차 (9/7) — 권한과 서비스, 그리고 네트워크의 시작',
      visual: '3일차 구성 미리보기 카드 2개',
    });
    box(s, {
      x: L.ml, y: 2.5, w: 5.6, h: 2.2, fill: C.blueSoft, border: C.blueLine,
      text: '앞 1시간 — 리눅스 마무리', size: 17,
    });
    bullets(s, ['사용자·그룹·퍼미션·sudo', 'systemd 서비스 관리', 'journalctl 로그 확인'],
      { x: L.ml + 0.35, y: 3.25, w: 5.0, h: 1.4, size: 14.5 });
    box(s, {
      x: L.ml + 6.17, y: 2.5, w: 5.6, h: 2.2, fill: C.bg, border: C.line,
      text: '뒤 2시간 — 네트워크 시작', size: 17,
    });
    bullets(s, ['TCP/IP 4계층과 캡슐화', '이더넷 프레임과 MAC 주소', 'ARP — IP는 아는데 MAC을 모를 때'],
      { x: L.ml + 6.52, y: 3.25, w: 5.0, h: 1.4, size: 14.5 });
    note(s, {
      y: 5.1,
      text: '오늘 만든 VM은 지우지 말고 그대로 두세요. 남은 5일 내내 씁니다.',
      tone: 'amber', label: '준비',
    });
    note(s, {
      y: 6.0,
      text: '4일차 Wireshark 실습을 위해 wireshark.org 에서 Wireshark를 미리 설치해 오시면 좋습니다.',
      tone: 'blue', label: '예고',
    });
  }

  {
    const s = content(pres, { ...f, kicker: '복습', title: '스스로 답해 보기', visual: '번호 매긴 질문 목록' });
    const qs = [
      'VirtualBox에서 NAT과 호스트 전용 어댑터를 둘 다 다는 이유는?',
      'SSH 첫 접속에서 지문(fingerprint)을 확인하라고 묻는 이유는?',
      '/etc, /var, /proc 은 각각 어떤 성격의 파일이 있는 곳인가?',
      'apt update 와 apt upgrade 의 차이는?',
      'ps aux | sort -k4 -rn | head -5 는 무엇을 하는 명령인가?',
      '서버가 갑자기 로그인조차 안 될 때 가장 먼저 확인할 명령은?',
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

  closing(pres, { course: COURSE, sub: '2일차 · 리눅스 기초 및 명령어' });
  return pres;
}
