---
course: 2026-08-dc-it-infra
order: 1
title: 인프라 진화와 컨테이너 이해
date: 2026-08-06
timeRange: 19:00 ~ 22:00
hours: 3
summary: 온프레미스의 한계에서 출발해 가상화·클라우드·클라우드 네이티브를 거쳐 컨테이너와 Docker에 이르는 흐름을 한 줄기로 설명하고, Docker의 구조와 네트워크, Compose와 오케스트레이션 개요까지 다룹니다.
objectives:
  - 온프레미스 → 가상화 → 클라우드 → 클라우드 네이티브의 전환이 각각 어떤 문제에서 출발했는지 설명할 수 있다
  - 하이퍼바이저가 CPU·메모리·디스크·네트워크를 어떻게 중재하는지 이해한다
  - VM과 컨테이너의 구조적 차이를 격리 수준·부팅 속도·이미지 크기 관점에서 비교할 수 있다
  - Namespace·Cgroups·UnionFS·보안 모듈이 컨테이너를 어떻게 만들어내는지 설명할 수 있다
  - Docker의 Client/Daemon/Image/Container/Registry 구조와 이미지 레이어·COW 원리를 이해한다
  - 브리지·호스트·사용자 정의 브리지 네트워크의 차이와 사용 시점을 판단할 수 있다
outline:
  - title: Ⅰ. 인프라 진화와 클라우드의 탄생
    items:
      - 온프레미스의 한계 — 비용·확장성·장애 대응·복잡성
      - 가상화의 등장과 하이퍼바이저 Type 1 / Type 2
      - 기술 효율화는 이뤘지만 남은 과제, 운영 효율화
      - 클라우드의 등장 — 가상화된 인프라를 API로 관리하는 서비스 모델
      - 넷플릭스 사례로 보는 클라우드 네이티브 전환
      - IaaS·PaaS·SaaS, 배포 모델, CapEx → OpEx 전환
  - title: Ⅱ. 가상화 기술과 클라우드 컴퓨팅 원리
    items:
      - 하이퍼바이저의 자원 중재 — CPU / Memory / Disk / Network
      - VirtualBox 실습 — Ubuntu VM 생성
      - 네트워크 구성 — NAT + Host-Only 어댑터의 역할 분담
      - VM의 구조와 특징, 스냅샷의 원리 (Base Disk + Differencing Disk)
      - 가상화의 한계와 클라우드의 필요성
  - title: Ⅲ. 컨테이너의 등장과 기술적 전환
    items:
      - 클라우드 이후에도 남은 문제 — 환경 불일치, 의존성 충돌, 배포 복잡성
      - 컨테이너란 무엇인가 — 경량 가상화
      - VM vs 컨테이너 구조 비교
      - 컨테이너를 만드는 리눅스 4대 축 — Namespace, Cgroups, UnionFS/OverlayFS, 보안 모듈
  - title: Ⅳ. Docker 핵심 개념
    items:
      - 컨테이너 런타임이란 무엇인가
      - Docker의 등장(2013) → 호환성 문제 → OCI 표준화(2015) → runC·containerd
      - Docker 구조 — Client, Daemon, Image, Container, Registry
      - docker run의 내부 3단계와 이미지 Pull 주소 규칙
  - title: Ⅴ. Docker와 네트워크
    items:
      - 도커 이미지 — 불변성과 레이어 구조
      - Copy-on-Write — 컨테이너 = 이미지(RO) + 쓰기 가능 레이어
      - Dockerfile 문법과 레이어 캐싱
      - 네트워크 드라이버 — 브리지 / 호스트 / 사용자 정의 브리지
  - title: Ⅵ. Docker Compose와 오케스트레이션 개요
    items:
      - docker run에서 docker compose로
      - Compose 파일 구조와 실행 흐름
      - 오케스트레이션이 필요한 이유 — 자가 치유, 부하 분산, 무중단 배포
      - Kubernetes 예고
materials:
  - label: 인프라 진화와 컨테이너 이해 (1일차 강의자료)
    file: 2026-08-dc-it-infra/260806_데이터센터-IT인프라_1.pptx
    preview: 2026-08-dc-it-infra/260806_데이터센터-IT인프라_1.pdf
    kind: pptx
    size: 9.1 MB
    note: 전체 93장. 슬라이드 순서는 위 목차와 동일합니다.
---

1일차는 **개념을 순서대로 잇는 것**이 목표였습니다.

기술을 각각 따로 외우면 금방 잊히지만, "앞 기술이 못 푼 문제를 뒤 기술이 푼다"는
인과관계로 엮어두면 오래 남습니다. 이 수업의 여섯 장(章)은 그 인과의 마디마디입니다.

수업에서 다룬 내용을 글로 다시 정리해 두었으니, 슬라이드와 함께 보시면 좋습니다.
