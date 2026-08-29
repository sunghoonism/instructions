---
title: 3일차 (9/7) — 권한과 서비스로 리눅스를 마무리하고, 패킷의 여정을 시작한다
summary: rwx 권한 모델과 sudo, systemd 서비스 관리와 journalctl로 리눅스를 마무리합니다. 이어서 네트워크로 넘어가 TCP/IP 4계층과 캡슐화, 이더넷 프레임과 ARP까지 — 패킷이 랜선을 타기 직전까지의 이야기를 다룹니다.
publishedAt: 2026-09-07
course: 2026-09-dc-server-network
tags:
  - 리눅스
  - 권한
  - systemd
  - 네트워크
  - TCP/IP
draft: false
---

오늘은 두 과목이 이어집니다. 앞 1시간은 리눅스 마무리, 뒤 2시간은 네트워크 시작입니다.

리눅스에서 마지막으로 다룰 두 가지는 **"누가 무엇을 할 수 있는가(권한)"** 와
**"무엇이 계속 돌고 있는가(서비스)"** 입니다. 서버 운영에서 실제로 사고가 나는 지점이
거의 이 둘입니다.

## 1부 — 계정과 권한

### 왜 권한이 있는가

리눅스는 처음부터 **여러 사람이 한 대를 나눠 쓰는 것**을 전제로 설계됐습니다.
그래서 파일마다 "누구 것인지"와 "누가 무엇을 할 수 있는지"가 붙어 있습니다.

서버가 한 사람만 쓰는 것이라도 이 모델은 여전히 중요합니다.
요즘 서버에서 사용자는 사람만이 아니라 **서비스**이기 때문입니다.
nginx는 `www-data`로, 데이터베이스는 `postgres`로 돕니다.
웹 서버가 뚫려도 시스템 전체가 넘어가지 않는 이유가 여기 있습니다.

### 사용자와 그룹

```bash
whoami                        # 나는 누구인가
id                            # UID, GID, 소속 그룹
groups                        # 내가 속한 그룹들

sudo adduser lecture          # 사용자 생성 (홈 디렉터리까지)
sudo groupadd devteam         # 그룹 생성
sudo usermod -aG devteam lecture   # 그룹에 추가 (-a 빠뜨리면 기존 그룹이 날아감)
sudo deluser lecture          # 삭제
```

> `usermod -G` 에서 **`-a`를 빠뜨리면 기존 보조 그룹이 전부 교체됩니다.**
> 관리자 계정에서 이걸 하면 `sudo` 그룹이 빠져 관리자 권한을 잃습니다.
> 항상 `-aG`로 씁니다.

계정 정보는 이 파일들에 있습니다.

```bash
cat /etc/passwd    # 사용자 목록 (비밀번호는 여기 없음)
sudo cat /etc/shadow   # 해시된 비밀번호. root만 읽을 수 있음
cat /etc/group     # 그룹 목록
```

### rwx 읽는 법

```bash
ls -l
-rw-r--r--  1 sunghoon devteam  4096 Sep  7 10:00 note.txt
drwxr-xr-x  2 sunghoon devteam  4096 Sep  7 10:00 logs/
```

맨 앞 10글자를 이렇게 끊어 읽습니다.

```
-  rw-  r--  r--
│   │    │    └── others (그 외 모두)
│   │    └─────── group  (소유 그룹)
│   └──────────── user   (소유자)
└──────────────── 파일 종류 (- 일반파일, d 디렉터리, l 링크)
```

각 자리는 **읽기(r) / 쓰기(w) / 실행(x)** 입니다.

숫자 표기는 각 권한에 값을 매겨 더한 것입니다.

| 권한 | 값 |
| --- | --- |
| r (읽기) | 4 |
| w (쓰기) | 2 |
| x (실행) | 1 |

```
rw- = 4+2   = 6
r-x = 4+1   = 5
rwx = 4+2+1 = 7

644 = rw-r--r--   (소유자만 수정, 나머지는 읽기)
755 = rwxr-xr-x   (소유자만 수정, 나머지는 읽기+실행)
600 = rw-------   (소유자만. SSH 개인키가 이 권한)
```

**디렉터리에서는 의미가 다릅니다.** 이게 처음에 헷갈리는 지점입니다.

| 권한 | 파일에서 | 디렉터리에서 |
| --- | --- | --- |
| r | 내용 읽기 | 목록 보기 (`ls`) |
| w | 내용 수정 | 파일 생성·삭제 |
| x | 실행 | **들어가기** (`cd`), 내부 파일 접근 |

디렉터리에 `x`가 없으면 안에 있는 파일에 접근할 수 없습니다.
그래서 디렉터리는 보통 `755`, 파일은 `644`입니다.

> **파일 삭제 권한은 그 파일이 아니라 그 파일이 든 디렉터리의 `w`가 결정합니다.**
> 읽기 전용 파일도 디렉터리에 쓰기 권한이 있으면 지울 수 있습니다.

### chmod / chown / umask

```bash
chmod 644 note.txt
chmod u+x script.sh        # 소유자에게 실행 권한 추가
chmod g-w note.txt         # 그룹에서 쓰기 권한 제거
chmod -R 755 /var/www      # 재귀

sudo chown sunghoon file.txt          # 소유자 변경
sudo chown sunghoon:devteam file.txt  # 소유자:그룹 변경
sudo chown -R www-data:www-data /var/www
```

`umask`는 **새로 만드는 파일의 기본 권한**을 정합니다.

```bash
umask          # 보통 0022
# 파일 기본값 666 - 022 = 644
# 디렉터리 기본값 777 - 022 = 755
```

파일에 실행 권한이 기본으로 안 붙는 이유가 이것입니다.
새로 만든 텍스트 파일이 실행 가능하면 위험하니까요.

### sudo와 최소 권한 원칙

```bash
sudo apt update           # 이 명령만 관리자 권한으로
sudo -i                   # root 셸로 전환 (권장하지 않음)
sudo -u postgres psql     # 특정 사용자로 실행
```

**root로 계속 작업하지 마세요.** 오타 하나가 시스템을 날립니다.
필요할 때만 `sudo`를 붙이는 습관이 안전장치입니다.

누가 무엇을 할 수 있는지는 `/etc/sudoers`에 있습니다.
직접 편집하지 말고 반드시 `visudo`를 씁니다. 문법 오류를 검사해 주기 때문입니다.

```bash
sudo visudo
```

문법 오류가 있는 sudoers 파일을 저장하면 **아무도 sudo를 쓸 수 없게 됩니다.**

### 실습 — 팀 공유 디렉터리 만들기

오늘 실습으로 해 볼 시나리오입니다.

```bash
sudo groupadd devteam
sudo usermod -aG devteam $USER
sudo mkdir -p /srv/shared
sudo chown root:devteam /srv/shared
sudo chmod 2775 /srv/shared     # 앞의 2 = setgid
```

`2775`의 앞자리 `2`는 **setgid** 입니다.
이걸 붙이면 이 디렉터리 안에 만들어지는 파일이 **자동으로 devteam 그룹 소유**가 됩니다.
팀 공유 폴더에서 "내가 만든 파일을 동료가 못 고친다"는 문제를 없애 줍니다.

변경한 그룹을 적용하려면 로그아웃 후 다시 접속해야 합니다.

## 2부 — 프로세스와 서비스

### 프로세스 보기

```bash
ps aux                     # 전체 프로세스 스냅샷
ps aux | grep nginx        # 특정 프로세스 찾기
ps -ef --forest            # 부모-자식 관계를 트리로
top                        # 실시간
htop                       # top의 개선판 (apt install htop)
```

`top` 화면에서 볼 것:

- **load average** — 1분/5분/15분 평균 부하. **코어 수와 비교**해서 봅니다.
  4코어 서버에서 load 4.0이면 딱 포화, 8.0이면 과부하입니다.
- **%CPU / %MEM** — 프로세스별 사용률
- **wa (iowait)** — CPU가 디스크를 기다리며 노는 비율. 높으면 디스크가 병목입니다

### 시그널과 kill

`kill`은 이름과 달리 "죽이는" 명령이 아니라 **시그널을 보내는** 명령입니다.

```bash
kill 1234           # SIGTERM(15) — "정리하고 종료해줘" (기본값)
kill -9 1234        # SIGKILL(9)  — "즉시 강제 종료"
kill -HUP 1234      # SIGHUP(1)   — 많은 데몬이 "설정 다시 읽기"로 해석
pkill -f "python app.py"   # 이름/인자로 찾아서
```

> **`-9`부터 쓰지 마세요.** SIGKILL은 프로세스가 정리할 기회를 주지 않습니다.
> 데이터베이스라면 쓰다 만 파일이 남고, 파일을 쓰던 중이면 손상될 수 있습니다.
> 먼저 `kill`(SIGTERM)을 보내고, 몇 초 기다려도 안 죽으면 그때 `-9`입니다.

### systemd — 요즘 서버의 서비스 관리자

우분투를 포함한 대부분의 리눅스는 **systemd**로 서비스를 관리합니다.

```bash
sudo systemctl status nginx     # ★ 상태 확인 — 가장 많이 씀
sudo systemctl start nginx      # 시작
sudo systemctl stop nginx       # 중지
sudo systemctl restart nginx    # 재시작
sudo systemctl reload nginx     # 설정만 다시 읽기 (무중단)
sudo systemctl enable nginx     # 부팅 시 자동 시작 등록
sudo systemctl disable nginx    # 자동 시작 해제
systemctl list-units --type=service --state=running
```

**`enable`과 `start`는 다릅니다.**

- `start` — **지금** 시작
- `enable` — **다음 부팅부터** 자동 시작

둘 다 필요합니다. `start`만 하고 `enable`을 안 하면 서버를 재부팅했을 때
서비스가 안 뜹니다. 이건 정말 자주 나는 사고입니다.
`sudo systemctl enable --now nginx` 로 한 번에 할 수 있습니다.

`status` 출력을 읽는 법:

```
● nginx.service - A high performance web server
     Loaded: loaded (/lib/systemd/system/nginx.service; enabled; ...)
                                                        ↑ 자동시작 여부
     Active: active (running) since Mon 2026-09-07 10:00:00 KST; 5min ago
             ↑ 현재 상태
```

`Active: failed`라면 그 아래 로그 몇 줄에 원인이 나와 있습니다.

### 로그 — journalctl

```bash
journalctl -u nginx              # 특정 서비스 로그
journalctl -u nginx -f           # ★ 실시간 (tail -f 처럼)
journalctl -u nginx --since "10 min ago"
journalctl -p err -b             # 이번 부팅의 오류 이상만
journalctl -b -1                 # 직전 부팅의 로그 (갑자기 죽었을 때)
journalctl --disk-usage          # 로그가 차지하는 용량
```

`journalctl -b -1`은 **서버가 갑자기 죽었을 때** 쓰는 카드입니다.
재부팅 직전 로그를 볼 수 있습니다.

전통적인 텍스트 로그도 여전히 남아 있습니다.

```bash
sudo tail -f /var/log/syslog
sudo tail -f /var/log/auth.log     # 로그인 시도 — 보안 점검 시 필수
```

## 3부 — 네트워크의 시작: 패킷은 어떻게 만들어지는가

여기서부터 과목이 바뀝니다.

### 왜 계층으로 나누는가

네트워크를 배울 때 제일 먼저 만나는 게 계층 모델인데, 대부분 "외워야 할 것"으로 느낍니다.
그런데 계층이 존재하는 이유는 단순합니다.

> **각 층이 자기 일만 하고, 아래층이 어떻게 하는지는 신경 쓰지 않게 하려고.**

웹 브라우저는 HTTP만 알면 됩니다. 그 데이터가 와이파이로 가는지 광케이블로 가는지
알 필요가 없습니다. 반대로 랜카드는 자기가 나르는 게 웹페이지인지 이메일인지 모릅니다.

이 분업 덕분에 한 층을 통째로 바꿔도 나머지가 그대로 돕니다.
유선에서 무선으로 바꿔도 웹 브라우저를 고칠 필요가 없는 이유입니다.

### OSI 7계층과 TCP/IP 4계층

교과서는 OSI 7계층을 가르치지만, 실제 인터넷은 TCP/IP 4계층으로 동작합니다.

| TCP/IP 4계층 | OSI 7계층 | 하는 일 | 예 |
| --- | --- | --- | --- |
| 애플리케이션 | 응용/표현/세션 (5–7) | 실제 서비스 | HTTP, DNS, SSH |
| 전송 | 전송 (4) | 프로세스 간 전달, 신뢰성 | TCP, UDP |
| 인터넷 | 네트워크 (3) | 네트워크 간 경로 찾기 | IP, ICMP |
| 네트워크 접근 | 데이터링크/물리 (1–2) | 같은 네트워크 안에서 전달 | Ethernet, Wi-Fi |

실무에서는 **"L2 스위치", "L3 라우터", "L4 로드밸런서", "L7 방화벽"** 처럼
OSI 번호로 부르는 일이 많으니 번호도 익혀 두면 좋습니다.

### 캡슐화 — 편지를 봉투에 넣고, 또 봉투에 넣는다

데이터가 아래로 내려갈 때마다 그 층의 **헤더**가 앞에 붙습니다.

```
[ HTTP 데이터                                        ]   ← 애플리케이션
[ TCP 헤더 | HTTP 데이터                             ]   ← 전송 (세그먼트)
[ IP 헤더 | TCP 헤더 | HTTP 데이터                   ]   ← 인터넷 (패킷)
[ 이더넷 헤더 | IP 헤더 | TCP 헤더 | HTTP 데이터 | FCS ] ← 네트워크 접근 (프레임)
```

받는 쪽에서는 반대로 위로 올라가며 헤더를 하나씩 벗깁니다(**역캡슐화**).

각 헤더에 뭐가 들었는지가 핵심입니다.

- **이더넷 헤더** — 출발지/목적지 **MAC 주소** (같은 네트워크 안에서 누구에게)
- **IP 헤더** — 출발지/목적지 **IP 주소** (최종 목적지가 어디인지)
- **TCP 헤더** — 출발지/목적지 **포트 번호** (그 컴퓨터의 어느 프로그램에게)

> **이 셋의 역할 분담이 네트워크 이해의 절반입니다.**
> IP는 "어느 컴퓨터", 포트는 "그 컴퓨터의 어느 프로그램", MAC은 "바로 다음에 누구에게 넘길지".

4일차 Wireshark 실습에서 이 헤더들을 실제로 하나씩 열어 볼 겁니다.

### 이더넷과 MAC 주소

**MAC 주소**는 네트워크 카드에 새겨진 48비트 고유 번호입니다.

```
00:1B:44:11:3A:B7
└─ 앞 24비트: 제조사 식별(OUI)
              └─ 뒤 24비트: 제조사가 부여한 일련번호
```

```bash
ip link show          # MAC 주소 확인
```

**IP 주소와 MAC 주소는 왜 둘 다 필요한가.**

- MAC은 **변하지 않지만 위치 정보가 없습니다.** 전 세계에서 특정 MAC을 찾아갈 방법이 없습니다.
- IP는 **위치를 나타냅니다.** 어느 네트워크에 속한 몇 번인지가 주소에 담겨 있습니다.

그래서 IP로 "어디로 갈지"를 정하고, MAC으로 "바로 옆 장비에게 넘기는" 일을 합니다.
택배로 치면 IP는 주소지, MAC은 지금 이 물건을 넘겨받을 사람 이름입니다.

### ARP — IP는 아는데 MAC을 모를 때

같은 네트워크 안의 상대에게 프레임을 보내려면 MAC 주소가 필요합니다.
IP만 알고 MAC을 모를 때 쓰는 게 **ARP(Address Resolution Protocol)** 입니다.

```
호스트 A: "192.168.1.1을 쓰는 분, MAC 주소 좀 알려주세요"  (브로드캐스트)
        → 네트워크의 모든 장비가 이 질문을 받음
라우터:  "저요. 제 MAC은 aa:bb:cc:dd:ee:ff입니다"          (유니캐스트 응답)
호스트 A: ARP 캐시에 저장 → 이제 프레임을 보낼 수 있음
```

```bash
ip neigh              # ARP 캐시 확인
ip neigh flush all    # 캐시 비우기
```

4일차 Wireshark 실습에서 `arp` 필터를 걸고 이 대화를 직접 볼 겁니다.

### 실습 — 지금 내 VM의 네트워크 상태 읽기

```bash
ip a                  # IP 주소와 인터페이스
ip link               # 인터페이스와 MAC
ip route              # ★ 라우팅 테이블
ip neigh              # ARP 캐시
ss -tulpn             # 열린 포트와 그 포트를 쓰는 프로세스
```

`ip route` 출력을 읽어 봅시다.

```
default via 10.0.2.2 dev enp0s3
10.0.2.0/24 dev enp0s3 proto kernel scope link src 10.0.2.15
192.168.56.0/24 dev enp0s8 proto kernel scope link src 192.168.56.101
```

- 2·3번째 줄: **같은 네트워크**에 있는 주소는 직접 보냅니다
- 1번째 줄(`default`): **그 외 모든 곳**은 10.0.2.2(게이트웨이)에게 맡깁니다

이 세 줄이 "패킷을 어디로 보낼지" 결정하는 전부입니다.
목적지 IP가 어느 줄에 해당하는지 위에서부터 확인하고, 아무 데도 안 맞으면 default로 갑니다.

`ss -tulpn`은 **"이 서버에서 무슨 서비스가 어느 포트로 열려 있는가"** 를 보여줍니다.
보안 점검의 출발점이자, "포트가 안 열렸는데요" 문의에 대한 첫 확인 명령입니다.

## 오늘의 정리

**리눅스 쪽**

> 권한은 **누가(user/group/other) 무엇을(rwx)** 의 조합이고,
> 디렉터리에서는 `x`가 "들어가기"라는 것만 따로 기억한다.
> 서비스는 `systemctl status`로 확인하고 `journalctl -u`로 원인을 찾는다.
> `enable`과 `start`는 다르다.

**네트워크 쪽**

> 데이터는 내려가며 헤더를 입고(캡슐화) 올라가며 벗는다.
> **IP는 어느 컴퓨터, 포트는 어느 프로그램, MAC은 바로 다음 장비.**

## 다음 시간 예고

4일차에는 IP 주소를 실제로 계산해 보고(서브넷/CIDR), TCP 3-way handshake를 뜯어보고,
DHCP·DNS·NAT이 실제로 주고받는 대화를 확인합니다.
그리고 **Wireshark로 오늘 배운 헤더들을 직접 열어 봅니다.**

**Wireshark를 미리 설치해 오세요.** ([wireshark.org](https://www.wireshark.org/download.html))

## 복습 질문

1. `755`와 `644`를 rwx 표기로 바꾸고, 각각 왜 그 값이 기본인지 설명해 보자.
2. 디렉터리에 `x` 권한이 없으면 어떤 일이 안 되는가?
3. 읽기 전용 파일을 삭제할 수 있는 경우가 있다. 언제인가?
4. `systemctl start`만 하고 `enable`을 안 하면 무슨 일이 생기는가?
5. `kill -9`를 먼저 쓰면 안 되는 이유는?
6. IP 주소와 MAC 주소가 둘 다 필요한 이유를 택배에 비유해 설명해 보자.
7. `ip route`의 `default via ...` 줄은 무슨 뜻인가?

## 더 읽어볼 자료

- [An Introduction to Linux Permissions (DigitalOcean)](https://www.digitalocean.com/community/tutorials/an-introduction-to-linux-permissions) —
  rwx와 8진수 표기를 예제로 차근차근. 오늘 1부의 확장판입니다.
- [Systemd Essentials: Working with Services, Units, and the Journal (DigitalOcean)](https://www.digitalocean.com/community/tutorials/systemd-essentials-working-with-services-units-and-the-journal) —
  systemd의 유닛 개념과 journal을 함께 설명합니다.
- [How To Use systemctl to Manage systemd Services and Units (DigitalOcean)](https://www.digitalocean.com/community/tutorials/how-to-use-systemctl-to-manage-systemd-services-and-units) —
  명령어 레퍼런스로 곁에 두기 좋습니다.
- [What Is The OSI Model? (Cloudflare)](https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/) —
  7계층을 한 장으로. 그림이 명확합니다.
- [What is the network layer? (Cloudflare)](https://www.cloudflare.com/learning/network-layer/what-is-the-network-layer/) —
  L3가 하는 일을 패킷 단위로 설명합니다.
- [What is a protocol? (Cloudflare)](https://www.cloudflare.com/learning/network-layer/what-is-a-protocol/) —
  "프로토콜"이라는 말이 정확히 무엇을 뜻하는지.
