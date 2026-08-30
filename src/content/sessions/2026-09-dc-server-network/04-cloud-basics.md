---
course: 2026-09-dc-server-network
order: 4
title: 클라우드 서비스 기초
hours: 3
summary: 클라우드 네이티브가 무엇을 뜻하는지 정리하고, IaaS·PaaS·SaaS의 책임 경계를 그림으로 구분합니다. 마지막으로 Terraform을 이용해 인프라를 코드로 선언하고 적용하는 흐름을 경험합니다.
objectives:
  - 클라우드 네이티브를 기술 목록이 아니라 설계 원칙으로 설명할 수 있다
  - IaaS·PaaS·SaaS에서 사용자와 제공자의 책임 경계를 구분할 수 있다
  - 공용·사설·하이브리드·멀티 클라우드의 선택 기준을 이해한다
  - Terraform의 선언형 모델과 plan → apply 흐름을 이해하고 실행할 수 있다
outline:
  - title: 클라우드 네이티브 개요
    items:
      - 온프레미스에서 클라우드까지의 흐름 되짚기
      - 클라우드 네이티브의 다섯 축 — 컨테이너, 오케스트레이션, CI/CD, MSA, 복원력
      - CapEx에서 OpEx로 — 비용 구조의 전환
  - title: 서비스 모델과 배포 모델
    items:
      - IaaS / PaaS / SaaS — 어디까지 내가 책임지는가
      - 대표 서비스로 보는 각 모델의 실제
      - Public / Private / Hybrid / Multi Cloud
      - 가용 영역(AZ)과 리전 개념
  - title: Terraform IaC 입문 (실습)
    items:
      - IaC가 해결하는 문제 — 수작업 구성의 재현 불가능성
      - HCL 기본 문법 — provider, resource, variable, output
      - 상태 파일(state)이 하는 일
      - init → plan → apply → destroy 사이클
      - 간단한 리소스 하나를 코드로 만들고 지우기
materials:
  - label: 5일차 (9/9) — 클라우드 서비스와 Terraform
    file: 2026-09-dc-server-network/260909_데이터센터-서버네트워크-기초_5일차.pptx
    preview: 2026-09-dc-server-network/260909_데이터센터-서버네트워크-기초_5일차.pdf
    kind: pptx
    size: 0.7 MB
    note: 전체 31장. 앞부분에 개념·용어를 설명하는 0부가 있습니다. 모든 도식은 편집 가능한 파워포인트 도형입니다.
---

> 이 모듈의 강의자료는 교육 진행에 맞춰 순차적으로 올라갑니다.

