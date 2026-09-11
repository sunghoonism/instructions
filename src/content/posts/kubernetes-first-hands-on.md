---
title: 쿠버네티스 첫 실습 정리 — Pod에서 Deployment까지
summary: 2일차 실습에서 친 명령어들을 "무엇을 확인하려는 것이었는지" 중심으로 다시 정리했습니다. 컨테이너 생명주기와 볼륨, 명령형과 선언형의 차이, 그리고 Deployment의 자가 치유·스케일아웃·롤링 업데이트까지.
publishedAt: 2026-08-07
course: 2026-08-dc-it-infra
session: 2026-08-dc-it-infra/day2
tags:
  - Docker
  - Kubernetes
  - 실습
draft: false
---

2일차는 1일차에 말로 설명한 것들을 **직접 지워보고 다시 살아나는 걸 확인하는** 시간이었습니다.

복습할 때는 명령어를 그대로 따라 치기보다, 각 명령이 **무엇을 확인하려는 것이었는지**를
먼저 떠올려 보시길 권합니다. 그래서 이 글은 명령어마다 "이걸로 뭘 봤나"를 붙여 두었습니다.

## 1부 — Docker 실습

### 컨테이너 하나 띄우기

```bash
docker run -d -p 8080:80 --name my-web nginx
docker ps
# 브라우저에서 http://localhost:8080
```

**확인하려던 것**: 이미지 하나로 격리된 실행 환경이 몇 초 만에 뜬다는 것.

옵션 하나씩 뜯어보면,

- `-d` — 백그라운드 실행(detached). 이걸 빼면 터미널이 컨테이너에 붙습니다
- `-p 8080:80` — **호스트 8080 → 컨테이너 80**. 기본 브리지 네트워크에서는 이게 없으면
  브라우저로 접근할 수 없습니다
- `--name my-web` — 이름을 붙여야 이후 명령에서 ID를 외우지 않아도 됩니다

`docker ps`에서 `STATUS`가 `Up`인지 꼭 확인하세요. nginx는 요청을 계속 기다리는 프로세스라
종료되지 않습니다. 1일차에 다룬 **"컨테이너 수명 = 내부 프로세스 수명"** 이 여기서 확인됩니다.

### 컨테이너 내부에 들어가 보기

```bash
docker exec -it my-web bash
# 빠져나올 때는 exit
```

**확인하려던 것**: 컨테이너 안이 독립된 리눅스 환경처럼 보인다는 것 (Namespace의 효과).

안에서 `ps aux`를 쳐보면 호스트의 프로세스가 하나도 보이지 않습니다.
`ls /`를 쳐보면 nginx 이미지가 담고 있는 파일시스템만 보입니다.

- `-i` — 표준 입력을 열어둠(interactive)
- `-t` — 터미널 할당(tty)

두 개를 같이 써야 쉘이 제대로 동작합니다.

> `exit`으로 나와도 컨테이너는 계속 살아 있습니다.
> `docker exec`은 **이미 도는 컨테이너에 명령을 추가로 실행**하는 것이지,
> 컨테이너를 시작하는 게 아니기 때문입니다.

### 생명주기 관리와 정리

```bash
docker stop my-web     # 중지
docker rm my-web       # 삭제
docker images          # 로컬 이미지 목록
docker rmi nginx:latest  # 이미지 삭제
```

**확인하려던 것**: **컨테이너와 이미지는 별개**라는 것.

컨테이너를 지워도 이미지는 남습니다. 그래서 `docker rm` 후에 다시 `docker run`을 하면
Pull 없이 바로 뜹니다. 이미지까지 지워야 다음 실행에서 다시 내려받습니다.

### 볼륨 — 컨테이너가 사라져도 남는 데이터

```bash
docker run -v ${PWD}/data:/app/data --rm ubuntu \
  bash -c "echo 'Hello Docker' > /app/data/test.txt"
```

**확인하려던 것**: 1일차에 다룬 **Copy-on-Write 레이어는 컨테이너와 함께 사라진다**는 것,
그리고 볼륨이 그 예외라는 것.

이 명령은 세 가지를 동시에 보여줍니다.

- `-v ${PWD}/data:/app/data` — 호스트의 `./data`를 컨테이너의 `/app/data`에 연결
- `--rm` — 실행이 끝나면 컨테이너를 **자동 삭제**
- `bash -c "..."` — 컨테이너의 기본 CMD 대신 이 명령을 실행

컨테이너는 명령이 끝나자마자 사라졌는데, 호스트의 `./data/test.txt`는 남아 있습니다.
**쓰기 레이어에 쓰면 사라지고, 볼륨에 쓰면 남는다** — 이 차이가 실무에서 가장 중요합니다.

> DB 컨테이너를 볼륨 없이 띄웠다가 재생성해서 데이터를 통째로 날리는 사고가
> 실제로 흔합니다. 상태가 있는 컨테이너에는 반드시 볼륨을 붙이세요.

### Docker Compose 맛보기

```bash
docker compose up -d     # 정의된 모든 서비스를 백그라운드로 실행
docker compose down      # 전부 종료 및 정리
```

**확인하려던 것**: 명령어 여러 줄이 **파일 하나 + 명령 한 줄**로 줄어든다는 것.

`up`과 `down` 사이에 `docker compose ps`와 `docker compose logs`를 넣어 보세요.
전체 서비스의 상태와 로그를 한꺼번에 볼 수 있습니다.

## 2부 — 쿠버네티스 실습 (kind + kubectl)

### 왜 쿠버네티스인가

Compose는 한 대의 호스트 위에서 컨테이너를 묶습니다.
여러 대의 서버에 걸쳐 수백 개 컨테이너를 자동으로 배치·복구·확장하려면 오케스트레이터가 필요합니다.

쿠버네티스 클러스터는 두 종류의 노드로 이루어집니다.

**Master Node (Control Plane)** — 클러스터 전체를 관리하고 스케줄링을 담당

- **API Server** — 모든 요청이 들어오는 관문
- **etcd** — 클러스터의 상태를 저장하는 키-값 저장소
- **Scheduler** — 새 Pod를 어느 노드에 올릴지 결정
- **Controller** — 현재 상태를 원하는 상태에 맞추는 루프

**Worker Node** — 실제 애플리케이션 컨테이너가 도는 공간

- **Kubelet** — 노드에서 Pod를 실제로 띄우고 상태를 보고
- **Container Runtime** — containerd 등
- **Kube-proxy** — 네트워크 규칙을 관리

### 쿠버네티스 오브젝트

> 오브젝트는 클러스터의 상태를 나타내는 영구 객체로,
> 사용자가 바라는 **'원하는 상태(Desired State)'** 를 선언합니다.

이 문장이 쿠버네티스 전체를 관통하는 사고방식입니다.
우리는 "이렇게 해라"가 아니라 **"이런 상태였으면 좋겠다"** 를 적고, 쿠버네티스가 그 상태를 유지합니다.

| 오브젝트 | 역할 |
| --- | --- |
| **Pod** | 배포 가능한 가장 작은 단위 (1개 이상의 컨테이너 집합) |
| **Service** | Pod에 안정적으로 접근할 고정 IP/DNS 및 로드밸런싱 제공 |
| **Volume** | 컨테이너가 재시작·삭제되어도 데이터를 유지하는 저장소 |
| **Namespace** | 클러스터 자원을 논리적으로 격리하는 구역 |

### 클러스터 상태 확인

```bash
kubectl get nodes
kubectl describe node <노드이름>
```

**확인하려던 것**: kubectl이 Control Plane의 API Server와 통신해 클러스터를 조회한다는 것.

`kubectl`은 마법이 아니라 **API Server에 HTTP 요청을 보내는 CLI**입니다.
`describe`는 `get`보다 훨씬 자세한 정보와 **이벤트 목록**을 보여줍니다.
문제가 생겼을 때 가장 먼저 보는 게 이 이벤트입니다.

### 명령형(Imperative) — 빠른 테스트용

```bash
kubectl run my-pod --image=nginx:alpine
kubectl get pods -o wide
kubectl describe pod my-pod
```

**확인하려던 것**: YAML 없이 CLI만으로 Pod가 즉시 뜬다는 것.

- `-o wide` — 어느 **노드**에 배치됐는지, Pod IP가 무엇인지까지 보여줍니다
- `describe pod` — 문제 해결의 출발점. `Events` 섹션에 이미지 Pull 실패,
  스케줄링 실패 같은 원인이 그대로 적혀 있습니다

명령형은 빠르지만 **기록이 남지 않습니다**. 그래서 실무에서는 다음 방식을 씁니다.

### 선언형(Declarative) — 실무에서 쓰는 방식

```yaml
# pod.yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
  labels:
    app: web
spec:
  containers:
    - name: nginx-container
      image: nginx:alpine
      ports:
        - containerPort: 80
```

원하는 상태를 YAML 파일에 기록합니다. 코드 형태(IaC)라서 **버전 관리와 재사용**이 됩니다.

```bash
kubectl apply -f pod.yaml       # 생성 (또는 변경 반영)
kubectl logs nginx-pod          # 로그 확인
kubectl exec -it nginx-pod -- sh  # 내부 쉘 접속
kubectl delete -f pod.yaml      # 삭제
```

**`apply`가 `create`가 아닌 이유**: 같은 파일을 다시 apply 하면 오류가 아니라
**차이만 반영**됩니다. "이 상태로 맞춰줘"라고 말하는 것이기 때문입니다.

`kubectl exec` 문법에서 `--`를 빠뜨리는 실수가 잦습니다.
`--` 뒤가 **컨테이너 안에서 실행할 명령**이라는 구분자입니다.

### Pod만으로는 부족하다

여기가 2일차의 핵심입니다.

> **Pod를 단독으로 생성하면, 노드에 장애가 생겼을 때 자동으로 복구되지 않고 함께 중지됩니다.**

Pod는 "이 컨테이너를 띄운다"는 사실만 선언할 뿐, **"항상 몇 개가 떠 있어야 한다"** 는
말을 담지 못합니다. 그 말을 담는 것이 **Deployment**입니다.

Deployment는 지정한 Pod 개수(replicas)를 일정하게 유지하고,
장애가 나면 자동으로 재배포하는 **Self-Healing(자가 치유)** 을 제공합니다.

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: nginx
          image: nginx:1.21
          ports:
            - containerPort: 80
```

세 곳만 이해하면 됩니다.

- **`replicas: 2`** — Pod 복제본을 항상 2개 유지
- **`selector.matchLabels`** — 이 Deployment가 관리할 Pod를 **라벨로** 식별
- **`template`** — 만들어질 Pod의 명세. 이 안의 `labels`가 위 selector와 **일치해야** 합니다

> selector와 template의 라벨이 어긋나면 apply 자체가 거부됩니다.
> 처음 YAML을 쓸 때 가장 자주 만나는 오류입니다.

### 자가 치유를 직접 확인하기

```bash
kubectl apply -f deployment.yaml
kubectl get pods

kubectl delete pod <pod이름>     # 하나를 강제로 삭제
kubectl get pods -w              # -w = watch, 실시간 관찰
```

**확인하려던 것**: 지웠는데 **새 Pod가 저절로 생긴다**는 것.

`-w` 옵션을 붙이면 상태 변화가 실시간으로 흘러갑니다.
`Terminating` → `Pending` → `ContainerCreating` → `Running` 순서로 지나가는 걸 볼 수 있습니다.

이게 선언형 모델의 결과입니다. 우리는 "2개 유지"를 선언했고, 하나가 사라지자
컨트롤러가 **현재 상태(1개)와 원하는 상태(2개)의 차이**를 감지해 메웠습니다.
사람이 개입한 곳은 어디에도 없습니다.

### 스케일 아웃과 롤링 업데이트

```bash
# 트래픽 증가 대응 — Pod를 3개로
kubectl scale deployment nginx-deployment --replicas=3
kubectl get pods

# 무중단 배포 — 이미지 버전 교체
kubectl set image deployment/nginx-deployment nginx=nginx:1.22
kubectl rollout status deployment/nginx-deployment
```

**확인하려던 것**: 1일차에 표로만 봤던 **Scale-out**과 **Rolling Update**의 실제 동작.

`rollout status`를 보면 새 Pod를 하나 띄우고 → 준비되면 옛 Pod를 하나 내리고 →
다시 하나 띄우는 과정이 순차적으로 진행됩니다.
**서비스가 한 번도 0개가 되지 않기 때문에** 무중단이 됩니다.

### 정리

```bash
kubectl delete -f deployment.yaml
```

실습에서 만든 리소스를 한 번에 지웁니다.
`-f` 파일 기준으로 지우면 무엇을 지우는지 명확해서 안전합니다.

## 오늘 배운 것을 한 문장으로

> 쿠버네티스는 **"어떻게 하라"가 아니라 "어떤 상태여야 한다"** 를 받아서,
> 그 상태를 계속 유지해 주는 시스템입니다.

Pod를 지워도 다시 생기고, replicas를 바꾸면 알아서 맞추고,
이미지를 바꾸면 순차적으로 교체하는 것 — 전부 같은 원리의 다른 표현입니다.

## 다음에 해 볼 것

여기까지 왔다면 다음 단계는 자연스럽게 이어집니다.

1. **Service** — 지금은 Pod IP로만 접근할 수 있습니다.
   Pod가 재생성되면 IP가 바뀌므로 고정된 접근 지점이 필요합니다.
2. **ConfigMap / Secret** — 설정과 비밀 값을 이미지에서 분리하기
3. **Volume (PV/PVC)** — 쿠버네티스에서의 영구 저장소
4. **Ingress** — 클러스터 외부에서 도메인으로 접근하기

## 복습 질문

1. `docker exec`로 들어간 뒤 `exit`하면 컨테이너는 어떻게 되는가?
2. `--rm` 옵션을 붙였는데도 데이터가 남은 이유는 무엇인가?
3. 명령형과 선언형 중 실무에 적합한 쪽은 어디이고, 그 이유는?
4. Pod를 직접 만들지 않고 Deployment를 쓰는 이유는?
5. 롤링 업데이트가 무중단이 되는 원리는 무엇인가?
