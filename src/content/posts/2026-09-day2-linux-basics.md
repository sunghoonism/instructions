---
title: 2일차 (9/4) — 리눅스 서버에 처음 접속해서 길을 잃지 않는 법
summary: 우분투 서버 설치와 SSH 접속에서 시작해, 파일 시스템 구조(FHS)를 지도처럼 익히고, 탐색·텍스트 처리·파이프·리다이렉션까지 서버에서 매일 쓰는 명령어를 조합해서 쓰는 감각을 잡습니다.
publishedAt: 2026-09-04
course: 2026-09-dc-server-network
session: 2026-09-dc-server-network/02-linux-basics
tags:
  - 리눅스
  - SSH
  - 명령어
draft: false
---

어제는 개념이었고 오늘부터는 손입니다.

리눅스를 처음 만나면 대개 이런 순서로 당황합니다.

1. 검은 화면에 커서만 깜빡인다
2. 명령어를 몇 개 배우긴 했는데 뭘 쳐야 할지 모르겠다
3. 파일이 어디 있는지 모르겠다

세 번째가 사실 제일 큰 문제입니다. **명령어를 아는 것보다 지도를 아는 게 먼저**입니다.
그래서 오늘은 명령어를 나열하기 전에 **리눅스가 파일을 어디에 두는지**부터 봅니다.

## 1부 — 설치와 접속

### 우분투 서버 설치에서 짚을 것

GUI가 없는 서버판을 설치합니다. 대부분은 그냥 넘겨도 되지만 세 군데는 의미를 알고 넘어갑시다.

**① 네트워크 설정**

설치 중에 IP를 DHCP로 받을지 고정으로 줄지 묻습니다.
실습에서는 DHCP로 두지만, **실제 서버는 거의 항상 고정 IP**입니다.
서버 주소가 재부팅할 때마다 바뀌면 아무도 접속할 수 없으니까요.

**② 파티션**

기본값(전체 디스크 사용)으로 진행합니다. 다만 실무에서 파티션을 나누는 이유는 알아둡시다.

- `/var`를 분리 — 로그가 폭증해도 루트 파티션이 꽉 차지 않게
- `/home`을 분리 — OS를 재설치해도 사용자 데이터가 살아남게

루트 파티션이 100% 차면 **로그인조차 안 되는 상태**가 됩니다. 이건 실제로 자주 나는 사고입니다.

**③ OpenSSH 서버 설치 체크**

이걸 빼먹으면 설치 후 원격 접속이 안 됩니다. 반드시 체크하세요.

### VirtualBox 네트워크 — NAT + 호스트 전용 두 장

여기가 처음 하는 분들이 가장 많이 막히는 지점입니다. 어댑터를 **두 개** 답니다.

| 어댑터 | 역할 | 없으면 |
| --- | --- | --- |
| **어댑터 1: NAT** | VM → 인터넷 (패키지 설치용) | `apt` 가 안 됨 |
| **어댑터 2: 호스트 전용** | 내 PC ↔ VM (SSH 접속용) | 내 PC에서 VM에 접속 불가 |

NAT은 VM이 **밖으로 나가는** 길이고, 호스트 전용 어댑터는 내 PC가 **안으로 들어가는** 길입니다.
방향이 다릅니다. 그래서 둘 다 필요합니다.

VM 안에서 IP를 확인합니다.

```bash
ip a
# enp0s3 → 10.0.2.15 같은 NAT 주소
# enp0s8 → 192.168.56.x 같은 호스트 전용 주소  ← 이 주소로 SSH
```

### SSH 접속

```bash
ssh 사용자명@192.168.56.101
```

처음 접속하면 이런 메시지가 뜹니다.

```
The authenticity of host '192.168.56.101' can't be established.
ED25519 key fingerprint is SHA256:...
Are you sure you want to continue connecting (yes/no)?
```

이건 **"이 서버를 처음 보는데, 진짜 그 서버가 맞습니까?"** 라는 질문입니다.
`yes`를 치면 서버의 공개키 지문이 `~/.ssh/known_hosts`에 저장되고,
다음부터는 이 지문이 바뀌면 경고합니다. 중간자 공격을 막는 장치입니다.

### 키 기반 인증 — 비밀번호를 그만 쓰자

실무 서버에서 비밀번호 로그인은 거의 항상 꺼 둡니다. 무차별 대입 공격의 표적이 되기 때문입니다.

```bash
# 내 PC에서 키 쌍 생성 (한 번만)
ssh-keygen -t ed25519 -C "내메모"

# 공개키를 서버에 등록
ssh-copy-id 사용자명@192.168.56.101

# 이제 비밀번호 없이 접속됨
ssh 사용자명@192.168.56.101
```

원리는 간단합니다. **개인키는 내 PC에만 두고, 공개키를 서버에 등록**합니다.
서버가 공개키로 암호화한 문제를 던지면, 개인키를 가진 사람만 풀 수 있습니다.
개인키는 절대 서버로 보내지 않습니다.

접속이 편해지면 `~/.ssh/config`에 별칭을 두면 더 편합니다.

```
Host dc-lab
  HostName 192.168.56.101
  User sunghoon
  IdentityFile ~/.ssh/id_ed25519
```

```bash
ssh dc-lab      # 이걸로 끝
```

### 패키지 관리 — apt

```bash
sudo apt update           # 저장소의 패키지 목록을 갱신
sudo apt upgrade          # 설치된 패키지를 최신으로
sudo apt install tree htop net-tools
sudo apt remove tree      # 제거 (설정 파일은 남김)
sudo apt purge tree       # 설정 파일까지 제거
apt search wireshark      # 검색
apt show nginx            # 상세 정보
```

**`apt update`와 `apt upgrade`는 다릅니다.** update는 "목록만 갱신",
upgrade는 "실제로 업그레이드". 새 패키지를 설치하기 전에 update를 한 번 돌리는 게 습관입니다.
목록이 낡아 있으면 "패키지를 찾을 수 없습니다" 오류가 납니다.

## 2부 — 파일 시스템 구조 (FHS)

리눅스는 **모든 것이 파일**입니다. 디스크도, 프로세스 정보도, 심지어 장치도 파일로 보입니다.
그리고 그 파일들이 놓이는 위치에는 규칙이 있습니다. 이걸 **FHS(Filesystem Hierarchy Standard)** 라고 합니다.

```
/
├── bin      기본 실행 파일 (ls, cp, cat …)
├── sbin     관리자용 실행 파일 (fdisk, iptables …)
├── etc      ★ 설정 파일. 서버 운영의 대부분이 여기서 일어남
├── var      ★ 변하는 데이터 — 로그(/var/log), 캐시, 스풀
├── home     일반 사용자 홈 디렉터리
├── root     root 계정의 홈
├── tmp      임시 파일. 재부팅 시 삭제됨
├── usr      설치된 응용 프로그램과 라이브러리
├── opt      서드파티 소프트웨어
├── proc     ★ 커널·프로세스 정보 (실제 디스크에 없는 가상 파일 시스템)
├── sys      커널이 노출하는 장치·드라이버 정보
├── dev      장치 파일 (/dev/sda, /dev/null …)
└── mnt,media  마운트 지점
```

별표 친 세 곳만 확실히 알아도 서버 운영의 8할입니다.

### /etc — 설정이 사는 곳

```bash
ls /etc/ssh/sshd_config     # SSH 서버 설정
ls /etc/hosts               # 호스트명 ↔ IP 수동 매핑
ls /etc/fstab               # 부팅 시 마운트할 파일 시스템
ls /etc/netplan/            # 우분투 네트워크 설정
```

> **설정 파일을 고치기 전에 반드시 백업합니다.**
> `sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak`
> SSH 설정을 잘못 고치고 재시작하면 **접속 자체가 끊깁니다.**
> 원격 서버라면 되돌릴 방법이 없습니다. 이건 농담이 아니라 자주 나는 사고입니다.

### /var/log — 무슨 일이 있었는지 아는 곳

장애가 나면 제일 먼저 보는 곳입니다.

```bash
ls /var/log/
# syslog       시스템 전반
# auth.log     인증·로그인 시도
# dpkg.log     패키지 설치 이력
# nginx/       서비스별 로그
```

### /proc — 커널이 실시간으로 보여주는 창

`/proc`은 디스크에 실제로 존재하지 않습니다. 커널이 메모리 안의 정보를
파일처럼 보여주는 것입니다.

```bash
cat /proc/cpuinfo      # CPU 정보
cat /proc/meminfo      # 메모리 상태
cat /proc/uptime       # 부팅 후 경과 시간
ls /proc/1/            # PID 1번 프로세스의 모든 정보
cat /proc/loadavg      # 부하 평균
```

`htop` 같은 도구도 결국 이 파일들을 읽어서 예쁘게 보여주는 것입니다.
**1일차에 다룬 "모든 자원은 커널이 중재한다"가 여기서 눈에 보입니다.**

## 3부 — 매일 쓰는 명령어

### 탐색

```bash
pwd                    # 현재 위치
ls -alh                # 자세히(-l) 숨김파일 포함(-a) 사람이 읽기 좋게(-h)
cd /var/log            # 이동
cd -                   # 직전 디렉터리로 (토글)
tree -L 2 /etc         # 2단계까지 트리로 (apt install tree)
```

경로 표기에서 헷갈리는 것:

- `/` 로 시작 = **절대 경로** (루트부터)
- `.` = 현재 디렉터리, `..` = 상위 디렉터리
- `~` = 내 홈 디렉터리

### 파일 조작

```bash
cp file.txt backup.txt
cp -r dir/ backup/          # 디렉터리는 -r
mv old.txt new.txt          # 이름 변경 겸 이동
rm file.txt
rm -r dir/
mkdir -p a/b/c              # 중간 경로까지 한 번에
touch newfile.txt           # 빈 파일 생성 (또는 수정 시각 갱신)
ln -s /원본/경로 링크이름    # 심볼릭 링크
```

> `rm -rf` 는 **확인 없이 지웁니다.** 되돌릴 수 없습니다.
> 특히 변수를 쓸 때 조심하세요. `rm -rf $DIR/` 에서 `$DIR`이 비어 있으면 `rm -rf /` 가 됩니다.
> 지우기 전에 같은 경로로 `ls` 를 먼저 쳐보는 습관을 권합니다.

### 찾기

```bash
find /var/log -name "*.log"              # 이름으로
find / -type f -size +100M 2>/dev/null   # 100MB 넘는 파일
find /home -mtime -1                     # 하루 안에 수정된 것
which python3                            # 실행 파일 위치
```

`2>/dev/null`은 "오류 메시지는 버려라"는 뜻입니다. `find /`는 권한 없는 디렉터리에서
오류를 잔뜩 뱉으니 이렇게 걸러 봅니다.

### 텍스트 보기와 찾기

```bash
cat file.txt              # 전체 출력 (짧은 파일에만)
less file.txt             # 페이지 단위 (q로 종료, /로 검색)
head -n 20 file.txt       # 앞 20줄
tail -n 20 file.txt       # 뒤 20줄
tail -f /var/log/syslog   # ★ 실시간으로 따라가기
```

`tail -f`는 로그를 보면서 서비스를 재시작할 때 필수입니다.

```bash
grep "error" app.log            # 포함된 줄
grep -i "error" app.log         # 대소문자 무시
grep -n "error" app.log         # 줄 번호 표시
grep -r "TODO" /home/user/src   # 디렉터리 전체 재귀
grep -v "debug" app.log         # 제외 (반전)
grep -c "error" app.log         # 개수만
```

### 파이프와 리다이렉션 — 리눅스의 진짜 힘

명령어를 외우는 것보다 **조합하는 감각**이 훨씬 중요합니다.

```bash
명령A | 명령B      # A의 출력을 B의 입력으로 (파이프)
명령 > 파일        # 출력을 파일에 저장 (덮어쓰기)
명령 >> 파일       # 파일 끝에 추가
명령 2> 파일       # 오류만 파일로
명령 &> 파일       # 출력과 오류 모두
```

이 몇 개를 조합하면 이런 게 됩니다.

```bash
# 로그에서 error를 찾아 개수 세기
grep -i error /var/log/syslog | wc -l

# 가장 자주 나온 IP 상위 10개
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -10

# 메모리를 많이 쓰는 프로세스 5개
ps aux | sort -k4 -rn | head -5

# 디스크 사용량이 큰 디렉터리 순으로
du -h --max-depth=1 /var | sort -rh | head
```

세 번째 예시를 뜯어보면 파이프의 사고방식이 보입니다.

```
awk '{print $1}'   각 줄의 첫 번째 칸(IP)만 뽑고
sort               정렬해서 같은 것끼리 모으고
uniq -c            중복을 세고
sort -rn           숫자 기준 내림차순으로 다시 정렬하고
head -10           위에서 10개만
```

**작은 도구를 이어 붙여 원하는 답을 만든다** — 이게 유닉스 철학이고,
리눅스에서 일하는 방식입니다.

### 디스크 확인

```bash
df -h                  # 파일 시스템별 사용량 ★ 장애 시 1순위
du -sh /var/log        # 특정 디렉터리 크기
lsblk                  # 블록 장치 트리
mount | column -t      # 현재 마운트 상태
```

`df -h`에서 `Use%`가 90%를 넘으면 경고, 100%면 사고입니다.

### vi 최소 사용법

서버에는 vi밖에 없는 경우가 많습니다. 딱 이만큼만 알면 됩니다.

| 상황 | 키 |
| --- | --- |
| 입력 시작 | `i` |
| 입력 종료 | `Esc` |
| 저장하고 종료 | `Esc` → `:wq` |
| 저장 안 하고 종료 | `Esc` → `:q!` |
| 줄 삭제 | `Esc` → `dd` |
| 되돌리기 | `Esc` → `u` |
| 검색 | `Esc` → `/찾을말` → `n`(다음) |
| 줄 번호 보기 | `Esc` → `:set nu` |

**빠져나오지 못할 때는 `Esc`를 두 번 누르고 `:q!`** — 이것만 기억해도 됩니다.

## 오늘의 정리

> 명령어를 외우기보다 **어디에 무엇이 있는지(FHS)** 와
> **작은 도구를 어떻게 이어 붙이는지(파이프)** 를 먼저 익힌다.
> 나머지는 필요할 때 `man` 을 찾아보면 된다.

```bash
man ls          # 매뉴얼
ls --help       # 짧은 도움말
```

## 다음 시간 예고

3일차에는 리눅스의 나머지 절반 — **권한 관리와 서비스 관리** — 를 마치고,
바로 네트워크로 넘어갑니다. TCP/IP 계층 구조와 캡슐화, 그리고 이더넷과 ARP를 다룹니다.

오늘 만든 VM은 지우지 말고 그대로 두세요. 남은 5일 내내 씁니다.

## 복습 질문

1. VirtualBox에서 NAT과 호스트 전용 어댑터를 둘 다 다는 이유는?
2. SSH 첫 접속에서 지문(fingerprint)을 확인하라고 묻는 이유는?
3. `/etc`, `/var`, `/proc`은 각각 어떤 성격의 파일이 있는 곳인가?
4. `apt update`와 `apt upgrade`의 차이는?
5. `ps aux | sort -k4 -rn | head -5` 는 무엇을 하는 명령인가? 파이프 단계별로 설명해 보자.
6. 서버가 갑자기 로그인조차 안 될 때 가장 먼저 확인할 명령은?

## 더 읽어볼 자료

- [Getting Started with Linux (DigitalOcean)](https://www.digitalocean.com/community/tutorial-series/getting-started-with-linux) —
  리눅스 입문 시리즈. 커맨드라인이 처음인 사람을 대상으로 차근차근 설명합니다.
- [Linux Journey](https://labex.io/linuxjourney) —
  2015년부터 이어져 온 무료 리눅스 학습 사이트. 챕터가 짧게 쪼개져 있어 하루 10분씩 보기 좋습니다.
- [Linux Made Easy: Beginner's Guide to Real Skills (KodeKloud)](https://kodekloud.com/blog/linux-made-easy-for-devops-beginners/) —
  DevOps 관점에서 "실제로 쓰는 것"만 추린 안내.
- `man hier` — 서버에서 바로 칠 수 있는 FHS 매뉴얼. 인터넷 없이도 볼 수 있습니다.
