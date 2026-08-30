---
course: 2026-09-dc-server-network
order: 3
title: 네트워크 기초
hours: 4
summary: TCP/IP 4계층을 기준으로 패킷이 오가는 과정을 따라가고, DHCP·DNS가 실제로 어떤 대화를 주고받는지 확인합니다. 스위치·라우터·방화벽의 역할을 구분한 뒤 Wireshark로 직접 패킷을 열어 봅니다.
objectives:
  - TCP/IP 계층별로 어떤 헤더가 붙고 벗겨지는지 설명할 수 있다
  - IP 주소와 서브넷 마스크를 계산하고 대역을 설계할 수 있다
  - TCP 3-way handshake와 주요 플래그를 읽을 수 있다
  - DHCP와 DNS의 질의·응답 과정을 순서대로 설명할 수 있다
  - 스위치·라우터·방화벽이 각각 어느 계층에서 무엇을 하는지 구분한다
  - Wireshark로 캡처한 패킷에서 필요한 흐름을 필터링해 읽을 수 있다
outline:
  - title: TCP/IP 기초
    items:
      - OSI 7계층과 TCP/IP 4계층의 대응
      - 캡슐화와 역캡슐화
      - 이더넷 프레임과 MAC 주소, ARP
      - IP 주소·서브넷 마스크·CIDR 계산
      - TCP와 UDP — 연결, 재전송, 순서 보장
      - 3-way handshake와 4-way termination
  - title: 핵심 프로토콜
    items:
      - DHCP — DISCOVER / OFFER / REQUEST / ACK
      - DNS — 재귀 질의와 반복 질의, 레코드 종류
      - NAT와 포트 포워딩
      - HTTP/HTTPS 요청 흐름
  - title: 네트워크 장비와 구성
    items:
      - L2 스위치 — MAC 학습과 VLAN
      - L3 라우터 — 라우팅 테이블과 경로 선택
      - 방화벽 — 정책과 상태 추적(stateful)
      - 로드밸런서 개요
      - 데이터센터 토폴로지와 이중화
  - title: Wireshark 패킷 분석 (실습)
    items:
      - 캡처 시작과 인터페이스 선택
      - 디스플레이 필터 — ip.addr, tcp.port, http
      - TCP 스트림 따라가기
      - 핸드셰이크·재전송·RST 실제로 찾아보기
      - DNS 질의와 응답 대조하기
materials:
  - label: 3일차 (9/7) — 권한·서비스 마무리 + TCP/IP 시작
    file: 2026-09-dc-server-network/260907_데이터센터-서버네트워크-기초_3일차.pptx
    preview: 2026-09-dc-server-network/260907_데이터센터-서버네트워크-기초_3일차.pdf
    kind: pptx
    size: 0.7 MB
    note: 전체 36장. 앞부분에 개념·용어를 설명하는 0부가 있습니다. 모든 도식은 편집 가능한 파워포인트 도형입니다.
  - label: 4일차 (9/8) — IP·TCP·DNS와 Wireshark 실습
    file: 2026-09-dc-server-network/260908_데이터센터-서버네트워크-기초_4일차.pptx
    preview: 2026-09-dc-server-network/260908_데이터센터-서버네트워크-기초_4일차.pdf
    kind: pptx
    size: 0.9 MB
    note: 전체 42장. 앞부분에 개념·용어를 설명하는 0부가 있습니다. 모든 도식은 편집 가능한 파워포인트 도형입니다.
---

> 이 모듈의 강의자료는 교육 진행에 맞춰 순차적으로 올라갑니다.

