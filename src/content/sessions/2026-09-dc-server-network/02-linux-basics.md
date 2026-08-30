---
course: 2026-09-dc-server-network
order: 2
title: 리눅스 기초 및 명령어
hours: 4
summary: 우분투 서버를 설치하고 SSH로 접속하는 것에서 시작해, 파일 시스템 구조와 필수 명령어, 권한 모델, 프로세스·서비스 관리까지 서버 운영에 매일 쓰는 것들을 손에 익힙니다.
objectives:
  - 리눅스를 설치하고 SSH로 원격 접속할 수 있다
  - FHS 디렉터리 구조를 이해하고 필요한 파일을 찾을 수 있다
  - 파일·디렉터리·텍스트 처리 명령어를 조합해 사용할 수 있다
  - 사용자·그룹·퍼미션·sudo로 접근 권한을 설계할 수 있다
  - 프로세스와 systemd 서비스를 조회하고 제어할 수 있다
outline:
  - title: 설치와 접속
    items:
      - 우분투 서버 설치 — 파티션과 네트워크 설정
      - SSH 접속과 키 기반 인증
      - 패키지 관리 — apt update / install / 저장소 개념
  - title: 파일 시스템과 기본 명령어
    items:
      - FHS 구조 — /etc, /var, /home, /proc가 담는 것
      - 탐색과 조작 — ls, cd, cp, mv, rm, find
      - 텍스트 처리 — cat, less, grep, head/tail, 파이프와 리다이렉션
      - 편집기 — vi 최소 사용법
      - 디스크 확인 — df, du, lsblk, mount
  - title: 계정과 권한 (실습)
    items:
      - 사용자·그룹 생성과 관리
      - 퍼미션 읽기 — rwx와 8진수 표기
      - chmod / chown / umask
      - sudo와 최소 권한 원칙
  - title: 프로세스와 서비스
    items:
      - ps, top, htop으로 상태 보기
      - 시그널과 kill
      - systemd — start / stop / enable / status
      - 로그 확인 — journalctl과 /var/log
materials:
  - label: 2일차 (9/4) — 리눅스 서버 설치·접속·명령어
    file: 2026-09-dc-server-network/260904_데이터센터-서버네트워크-기초_2일차.pptx
    preview: 2026-09-dc-server-network/260904_데이터센터-서버네트워크-기초_2일차.pdf
    kind: pptx
    size: 0.8 MB
    note: 전체 35장. 앞부분에 개념·용어를 설명하는 0부가 있습니다. 모든 도식은 편집 가능한 파워포인트 도형입니다.
---

> 이 모듈의 강의자료는 교육 진행에 맞춰 순차적으로 올라갑니다.

