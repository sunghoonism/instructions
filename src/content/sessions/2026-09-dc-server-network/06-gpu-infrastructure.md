---
course: 2026-09-dc-server-network
order: 6
title: GPU 인프라 기초
hours: 4
summary: GPU 서버의 하드웨어 구조와 GPU 아키텍처를 살펴보고, 드라이버·펌웨어 관리와 열 관리 기준을 정리합니다. 마지막으로 GPU 클러스터 구성과 자원 모니터링의 기초를 다룹니다.
objectives:
  - GPU 서버의 물리 구성과 전력·냉각 요구사항을 설명할 수 있다
  - SM·CUDA 코어·Tensor 코어·HBM 등 GPU 아키텍처의 구성 요소를 이해한다
  - 드라이버와 펌웨어의 버전 정합성을 확인하고 관리할 수 있다
  - 온도·전력·ECC 지표로 장애 여부를 1차 판단할 수 있다
  - GPU 클러스터의 자원 할당과 모니터링 방법을 이해한다
outline:
  - title: GPU 서버 하드웨어 구조
    items:
      - GPU 서버가 일반 서버와 다른 점
      - PCIe와 NVLink — 대역폭이 성능을 가르는 지점
      - 전력 설계와 랙당 수용 한계
      - 냉각 방식 — 공랭과 수랭
  - title: GPU 아키텍처
    items:
      - CPU와 GPU의 연산 모델 차이
      - SM, CUDA 코어, Tensor 코어
      - 메모리 계층 — HBM과 대역폭
      - MIG 등 GPU 분할 개념
  - title: 드라이버·펌웨어·열 관리
    items:
      - 드라이버 / CUDA 툴킷 / 컨테이너 런타임의 버전 정합성
      - 펌웨어(VBIOS) 업데이트 시 주의점
      - nvidia-smi로 읽는 온도·전력·사용률
      - 장애 판단 기준 — 스로틀링, XID 오류, ECC 카운터
  - title: 클러스터 구성과 모니터링
    items:
      - 다중 GPU 노드 구성 개요
      - 스케줄러의 GPU 자원 할당 방식
      - DCGM Exporter + Prometheus + Grafana 구성 개요
      - 무엇을 알람으로 잡아야 하는가
materials:
  - label: 7일차 (9/11) — GPU 인프라와 과정 전체 정리
    file: 2026-09-dc-server-network/260911_데이터센터-서버네트워크-기초_7일차.pptx
    preview: 2026-09-dc-server-network/260911_데이터센터-서버네트워크-기초_7일차.pdf
    kind: pptx
    size: 1.0 MB
    note: 전체 41장. 앞부분에 개념·용어를 설명하는 0부가 있습니다. 모든 도식은 편집 가능한 파워포인트 도형입니다.
---

> 이 모듈의 강의자료는 교육 진행에 맞춰 순차적으로 올라갑니다.

