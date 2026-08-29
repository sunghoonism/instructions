---
course: 2026-08-dc-it-infra
order: 2
title: 도커 및 쿠버네티스 실습
date: 2026-08-07
timeRange: 19:00 ~ 22:00
hours: 3
summary: 1일차에 개념으로 다룬 내용을 직접 실행해 봅니다. 컨테이너 실행·접속·삭제, 볼륨, Compose를 거쳐 kind로 만든 쿠버네티스 클러스터에서 Pod와 Deployment를 다루고 자가 치유·스케일아웃·롤링 업데이트를 눈으로 확인합니다.
objectives:
  - docker run의 포트 포워딩과 컨테이너 생명주기를 명령으로 다룰 수 있다
  - 볼륨을 이용해 컨테이너가 사라져도 남는 데이터를 만들 수 있다
  - Docker Compose로 여러 컨테이너를 한 번에 올리고 내릴 수 있다
  - 쿠버네티스의 Control Plane / Worker Node 구조와 주요 오브젝트를 설명할 수 있다
  - 명령형(kubectl run)과 선언형(YAML apply) 방식의 차이를 이해하고 둘 다 사용할 수 있다
  - Deployment의 자가 치유·스케일아웃·롤링 업데이트를 직접 확인할 수 있다
outline:
  - title: Docker 실습
    items:
      - 컨테이너 띄워보기 — nginx 실행과 포트 포워딩 (8080:80)
      - 컨테이너 내부 접속 — docker exec -it
      - 생명주기 관리 — stop / rm
      - 이미지 확인 및 삭제 — images / rmi
      - 볼륨과 CMD로 영구 데이터 만들기
      - Docker Compose 맛보기 — up -d / down
  - title: kind와 kubectl로 쿠버네티스 실습
    items:
      - 왜 쿠버네티스인가 — Master Node(Control Plane)와 Worker Node 구조
      - 쿠버네티스 오브젝트 — Pod, Service, Volume, Namespace
      - 클러스터 상태 확인 — kubectl get nodes / describe node
      - 명령형 Pod 생성 — kubectl run
      - 선언형 Pod 생성 — pod.yaml과 kubectl apply
      - 로그·접속·삭제 — logs / exec / delete
  - title: Deployment와 운영 기능 체감
    items:
      - Pod 단독 사용의 위험성과 Deployment의 역할
      - deployment.yaml — replicas, selector, template
      - 자가 치유 실습 — Pod를 강제로 지워보기
      - 스케일 아웃 — kubectl scale
      - 롤링 업데이트 — kubectl set image / rollout status
      - 실습 자원 정리
materials:
  - label: 도커 및 쿠버네티스 실습 (2일차 강의자료)
    file: 2026-08-dc-it-infra/260807_데이터센터-IT인프라_2.pptx
    preview: 2026-08-dc-it-infra/260807_데이터센터-IT인프라_2.pdf
    kind: pptx
    size: 4.0 MB
    note: 전체 18장. 실습 명령어가 슬라이드마다 그대로 적혀 있습니다.
---

2일차는 손으로 확인하는 시간이었습니다.

1일차에서 "컨테이너는 프로세스 단위로 동작한다", "Deployment는 자가 치유를 제공한다"고
말로 설명한 것들을 **실제로 지워보고, 다시 살아나는 걸 보는** 데 초점을 맞췄습니다.

복습할 때는 슬라이드의 명령어를 그대로 따라 치기보다, 각 명령이 **무엇을 확인하려는
것인지**를 먼저 떠올려 보시길 권합니다.
