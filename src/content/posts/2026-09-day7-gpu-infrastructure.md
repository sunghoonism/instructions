---
title: 7일차 (9/11) — GPU 서버는 무엇이 다르고, 무엇을 봐야 하는가
summary: GPU 서버가 일반 서버와 다른 지점을 전력·냉각·PCIe·NVLink로 짚고, SM과 텐서 코어, HBM으로 이어지는 GPU 아키텍처를 살펴봅니다. 드라이버·펌웨어 버전 정합성과 nvidia-smi로 읽는 장애 판단 기준, DCGM 기반 클러스터 모니터링까지 다룹니다.
publishedAt: 2026-09-11
course: 2026-09-dc-server-network
session: 2026-09-dc-server-network/06-gpu-infrastructure
tags:
  - GPU
  - 데이터센터
  - 모니터링
draft: false
---

마지막 시간입니다.

1일차에 PCIe 레인 이야기를 하면서 "GPU 8장을 꽂으면 그것만으로 128레인"이라고 했습니다.
그리고 냉각 이야기를 하면서 "GPU 랙은 40~120kW"라고 했습니다.
그때 미뤄둔 이야기를 오늘 합니다.

AI 워크로드가 늘면서 데이터센터에 GPU 서버가 들어오고 있습니다.
그런데 GPU 서버는 **일반 서버와 운영 방식이 상당히 다릅니다.**
오늘은 그 차이를 정리합니다.

## 1부 — GPU 서버 하드웨어

### 일반 서버와 무엇이 다른가

| 항목 | 일반 랙 서버 | GPU 서버 |
| --- | --- | --- |
| 크기 | 1U~2U | 보통 4U~10U |
| 전력 | 300~800W | 3,000~10,000W 이상 |
| 랙당 밀도 | 5~15 kW | 40~120 kW |
| 냉각 | 공랭 | 공랭 한계 → 수랭 |
| PCIe 요구 | 적음 | **매우 많음** |
| 무게 | 20~30 kg | 100 kg 이상도 |

**모든 차이가 "전력을 많이 먹고 열을 많이 낸다"에서 파생됩니다.**

일반 서버 랙이 10kW라면, GPU 랙 하나가 그 랙 8개 몫의 전기를 먹습니다.
기존 데이터센터에 GPU 서버를 넣으려다 **전력 계통이 못 버텨서** 못 넣는 경우가 흔합니다.
랙에 공간이 있어도 전기가 없으면 못 넣습니다.

### PCIe — 1일차에 미뤄둔 이야기

서버 CPU가 제공하는 PCIe 레인은 유한합니다. 모델에 따라 대략 64~128레인입니다.
그런데 GPU 한 장이 x16을 씁니다.

```
GPU 8장           = 128 레인
NVMe SSD 4개      =  16 레인
100GbE NIC 2장    =  32 레인
                  ─────────
                    176 레인  ← CPU 하나로는 부족
```

그래서 GPU 서버는 이렇게 대응합니다.

- **2소켓 구성** — CPU를 두 개 넣어 레인을 두 배로
- **PCIe 스위치** — 레인을 분기해서 여러 장치가 나눠 쓰게
- **GPU 직결 인터커넥트** — CPU를 거치지 않고 GPU끼리 직접 통신

세 번째가 중요합니다.

### NVLink — GPU끼리 직접 연결하는 이유

AI 학습은 여러 GPU가 **중간 결과를 계속 주고받으며** 진행됩니다.
이 통신이 PCIe를 거치면 병목이 됩니다.

```
PCIe 5.0 x16     : 한 방향 약 64 GB/s
NVLink (최신 세대) : GPU당 수백 GB/s ~ 900 GB/s 급
```

한 자릿수 배 차이가 납니다. 그래서 다중 GPU 서버는
**NVLink**(또는 NVSwitch)로 GPU를 직접 묶습니다.

> **연결 방식이 성능을 가릅니다.**
> 같은 GPU 8장이라도 PCIe로만 연결된 서버와 NVSwitch로 묶인 서버는
> 대규모 학습에서 성능 차이가 큽니다.
> GPU 서버를 도입할 때 "GPU 몇 장인가"만큼 "어떻게 연결됐는가"가 중요합니다.

토폴로지는 이 명령으로 확인합니다.

```bash
nvidia-smi topo -m
```

출력에서 `NV#`는 NVLink 연결, `PIX`/`PXB`/`SYS`는 PCIe 경로를 뜻합니다.
`SYS`는 CPU 소켓을 건너간다는 뜻이라 가장 느립니다.

### 전력과 냉각

**전력**

- GPU 한 장이 300~700W (모델에 따라 1kW 이상)
- 서버 한 대에 8장이면 GPU만 5kW 내외
- 여기에 CPU, 메모리, 팬, 스토리지가 더해집니다
- 파워서플라이는 **이중화(2N 또는 N+1)** 로 구성합니다

**냉각**

공랭으로 감당할 수 있는 랙 밀도는 대략 **30kW 근처가 한계**로 봅니다.
GPU 랙이 그걸 넘어가면서 액체 냉각이 도입됩니다.

| 방식 | 설명 | 특징 |
| --- | --- | --- |
| 공랭 | 팬으로 공기 순환 | 단순, 랙당 ~30kW 한계 |
| 후면 도어 열교환 | 랙 뒷문에 냉각 코일 | 기존 시설 개조 부담 적음 |
| Direct-to-Chip (D2C) | 칩에 냉각판을 직접 접촉 | 고밀도 대응, 배관 필요 |
| 액침 (Immersion) | 서버를 절연 액체에 담금 | 최고 밀도, 시설 요구 큼 |

여기에 **핫 아일/콜드 아일** 배치는 기본이고,
GPU 서버는 흡배기 방향이 일반 서버와 다를 수 있어 랙 배치를 확인해야 합니다.

## 2부 — GPU 아키텍처

### CPU와 GPU는 무엇이 다른가

```
CPU:  적은 수의 강력한 코어  →  복잡한 작업을 빠르게, 순차적으로
GPU:  수천 개의 단순한 코어  →  단순한 작업을 동시에, 대량으로
```

비유하면 **CPU는 박사 몇 명, GPU는 초등학생 수천 명**입니다.
복잡한 문제 하나는 박사가 빠르지만, 단순한 덧셈 100만 개는 초등학생 수천 명이 빠릅니다.

딥러닝의 연산은 대부분 **행렬 곱셈**입니다.
같은 연산을 엄청나게 많이 반복하는 구조라 GPU에 딱 맞습니다.

### 구성 요소

**SM (Streaming Multiprocessor)**

GPU의 기본 연산 블록입니다. GPU 하나에 SM이 수십~100개 이상 들어갑니다.
각 SM은 자기 레지스터 파일, 스케줄러, 실행 유닛, L1 캐시/공유 메모리를 가집니다.

**CUDA 코어**

범용 병렬 연산을 담당합니다. 한 사이클에 곱셈-덧셈(FMA) 한 번을 처리합니다.

**Tensor 코어**

행렬 곱셈-누산(MMA)을 **한 사이클에 통째로** 처리하는 전용 유닛입니다.
CUDA 코어가 스칼라 단위로 처리하는 것을 행렬 단위로 처리하니
딥러닝 연산에서 훨씬 높은 처리량이 나옵니다.

혼합 정밀도(FP16, BF16, FP8 등)를 활용하는 것도 텐서 코어의 특징입니다.
정밀도를 낮추면 같은 시간에 더 많은 연산을 할 수 있고,
딥러닝은 대체로 그 정도 정밀도로 충분합니다.

**메모리 계층 — HBM이 핵심**

```
레지스터        (SM 내부, 가장 빠름)
L1 / 공유 메모리 (SM 내부)
L2 캐시         (GPU 전체 공유)
HBM             (GPU 메모리, 수십 GB ~ 수백 GB)
        ↕ PCIe / NVLink
시스템 메모리    (CPU 쪽 DRAM)
```

**HBM(High Bandwidth Memory)** 은 GPU 다이 옆에 적층해서 붙인 메모리입니다.
일반 DRAM이 수십~수백 GB/s인 데 비해 HBM은 **TB/s 급 대역폭**을 냅니다.

> **딥러닝에서 병목은 연산이 아니라 메모리 대역폭인 경우가 많습니다.**
> 텐서 코어가 아무리 빨라도 데이터를 못 가져오면 놀아야 합니다.
> 1일차에 본 "CPU가 DRAM을 기다리며 노는" 문제가 GPU에서도 똑같이 일어납니다.

**MIG (Multi-Instance GPU)**

GPU 한 장을 여러 개의 독립된 인스턴스로 분할하는 기능입니다.
큰 GPU를 작은 워크로드 여러 개가 나눠 쓸 때 유용합니다.

6일차에 배운 컨테이너 이야기와 겹칩니다.
**하드웨어를 논리적으로 쪼개서 활용률을 높인다** — 같은 발상입니다.

## 3부 — 드라이버·펌웨어 관리

### 버전 정합성이 전부입니다

GPU 인프라 운영에서 가장 흔한 사고 원인이 **버전 불일치**입니다.
관련된 층이 이만큼 있습니다.

```
애플리케이션 (PyTorch, TensorFlow)
        ↓ 요구
CUDA 런타임 / cuDNN
        ↓ 요구
NVIDIA 드라이버
        ↓ 통신
GPU 펌웨어 (VBIOS)
        ↓
하드웨어
```

여기에 컨테이너를 쓰면 한 층이 더 붙습니다.

```
컨테이너 이미지 안의 CUDA 런타임
        ↕ NVIDIA Container Toolkit
호스트의 드라이버
```

**규칙 하나만 기억하면 됩니다.**

> **드라이버는 자기보다 낮은 버전의 CUDA 런타임을 지원합니다(하위 호환).**
> **반대는 안 됩니다.**

즉 컨테이너 안의 CUDA가 호스트 드라이버보다 최신이면 동작하지 않습니다.
그래서 **호스트 드라이버를 충분히 최신으로 유지**하는 것이 운영 원칙입니다.

```bash
nvidia-smi                    # 드라이버 버전과 지원 CUDA 버전 확인
nvcc --version                # CUDA 툴킷 버전
cat /proc/driver/nvidia/version
```

`nvidia-smi` 출력 우측 상단의 `CUDA Version`은
**"이 드라이버가 지원하는 최대 CUDA 버전"** 이지, 설치된 툴킷 버전이 아닙니다.
이걸 헷갈리는 경우가 많습니다.

### 드라이버 업데이트 시 주의

- **커널 모듈이라 커널 업데이트와 함께 깨질 수 있습니다.** DKMS 설정을 확인하세요
- **업데이트 중에는 GPU를 쓸 수 없습니다.** 학습 작업을 미리 비워야 합니다
- **클러스터에서는 롤링으로** — 노드를 하나씩 드레인하고 업데이트합니다
- **펌웨어(VBIOS) 업데이트는 실패하면 카드가 벽돌이 됩니다.**
  제조사 절차를 그대로 따르고, 전원이 끊기지 않는 환경에서만 하세요

## 4부 — 상태 확인과 장애 판단

### nvidia-smi 읽기

가장 기본이자 가장 많이 쓰는 도구입니다.

```bash
nvidia-smi                         # 전체 상태
nvidia-smi -l 1                    # 1초마다 갱신
nvidia-smi -q                      # 상세 전체
nvidia-smi -q -d TEMPERATURE       # 온도만
nvidia-smi topo -m                 # GPU 간 연결 토폴로지
```

스크립트로 뽑아 쓸 때는 이 형식이 편합니다.

```bash
nvidia-smi --query-gpu=index,name,temperature.gpu,utilization.gpu,\
memory.used,memory.total,power.draw,power.limit \
--format=csv,noheader,nounits
```

### 무엇을 봐야 하는가

| 지표 | 정상 범위(대략) | 이상하면 |
| --- | --- | --- |
| **GPU 온도** | 학습 중 70~85°C | 90°C 이상 지속 → 냉각 점검 |
| **GPU 사용률** | 학습 중 90%+ | 낮으면 데이터 로딩 병목 의심 |
| **메모리 사용량** | 용량 내 | OOM 직전인지 확인 |
| **전력** | 제한값 근처 | 제한에 계속 붙어 있으면 전력 캡 확인 |
| **ECC 오류** | 0 | 증가 → 메모리 결함 신호 |
| **스로틀링 사유** | 없음 | HW Thermal/Power Slowdown 확인 |

**"GPU 사용률이 낮다"는 아주 흔한 문제**입니다.
GPU가 놀고 있다면 대개 원인은 GPU가 아니라 그 앞단입니다.

- 데이터 로더가 느림 (CPU 코어 부족, 디스크 I/O 병목)
- 배치 크기가 너무 작음
- GPU 간 통신 대기

1일차에 배운 **메모리 계층과 I/O 병목** 이야기가 여기서 다시 나옵니다.
NVMe 대신 네트워크 스토리지에서 학습 데이터를 읽으면 GPU가 굶습니다.

### 스로틀링 확인

```bash
nvidia-smi -q -d PERFORMANCE
```

`Clocks Event Reasons` 항목에서 감속 사유를 볼 수 있습니다.

- **SW Power Cap** — 전력 제한에 걸림
- **HW Thermal Slowdown** — 온도가 높아 클럭을 절반 이하로 강제 인하
- **HW Power Brake Slowdown** — 외부 전력 신호에 의한 감속

> **HW Thermal Slowdown이 켜지면 성능이 절반 이하로 떨어집니다.**
> "학습이 갑자기 느려졌다"는 문의의 상당수가 이것입니다.
> 랙 전면 온도, 팬 상태, 먼지 필터를 확인하세요.

### ECC 오류

GPU 메모리도 ECC로 오류를 정정합니다.

```bash
nvidia-smi -q -d ECC
```

- **정정 가능(Correctable)** 오류가 조금 있는 건 정상 범위입니다
- **정정 불가(Uncorrectable)** 오류는 즉시 조사 대상입니다
- 특정 GPU에서 오류가 **꾸준히 증가**하면 교체를 검토합니다

### Xid 오류 — GPU 장애의 진단 코드

**Xid**는 NVIDIA 드라이버가 커널 로그에 남기는 오류 코드입니다.
GPU 장애를 판단하는 가장 중요한 단서입니다.

```bash
dmesg | grep -i xid
journalctl -k | grep -i xid
```

```
NVRM: Xid (PCI:0000:1a:00): 79, GPU has fallen off the bus
```

자주 만나는 것들:

| Xid | 대략적인 의미 | 1차 조치 |
| --- | --- | --- |
| 13, 31 | 그래픽/메모리 예외 (대개 애플리케이션 오류) | 앱 코드 확인 |
| 48 | 정정 불가 ECC 오류 | GPU 메모리 결함 조사 |
| 63, 64 | 페이지 리타이어먼트 관련 | 메모리 상태 추적 |
| 74 | NVLink 오류 | 링크·연결 점검 |
| 79 | **GPU가 버스에서 사라짐** | 전원·장착·과열·하드웨어 점검 |

> **Xid 79("fallen off the bus")는 가장 심각한 축입니다.**
> GPU가 시스템에서 아예 안 보이게 된 상태로, 전원 문제·물리적 장착 불량·
> 과열·하드웨어 고장이 원인일 수 있습니다. 대개 재부팅이 필요합니다.

NVIDIA가 [Xid 오류 문서](https://docs.nvidia.com/deploy/xid-errors/latest/index.html)를
공개하고 있고, Ampere 이후 GPU는 코드별 원인과 조치를 정리한 카탈로그도 제공합니다.
**현장에서 이 문서를 북마크해 두면 진단 시간이 크게 줄어듭니다.**

### 1차 진단 순서

GPU 장애가 의심될 때 이 순서로 확인합니다.

```
1. nvidia-smi 가 GPU를 인식하는가?
   → 안 보이면: dmesg | grep -i xid, 물리 장착·전원 확인

2. 온도가 정상인가?
   → 높으면: 냉각 점검, 스로틀링 사유 확인

3. ECC 오류가 증가하는가?
   → 증가하면: 메모리 결함 추적, 교체 검토

4. Xid 오류가 있는가?
   → 코드를 문서에서 조회하고 해당 조치

5. 드라이버·CUDA 버전이 맞는가?
   → nvidia-smi, nvcc --version 대조
```

## 5부 — 클러스터 구성과 모니터링

### 다중 GPU 노드

여러 대의 GPU 서버를 묶어 쓸 때 고려할 것:

- **노드 간 네트워크** — 분산 학습은 노드 간 통신이 병목입니다.
  InfiniBand나 RoCE 같은 고속·저지연 네트워크를 씁니다
- **공유 스토리지** — 학습 데이터를 모든 노드가 읽어야 합니다.
  대역폭이 부족하면 GPU가 굶습니다
- **스케줄러** — 어느 작업을 어느 GPU에 배치할지 결정합니다
  (Slurm, Kubernetes + GPU Operator 등)

### 자원 할당

쿠버네티스에서는 GPU를 이렇게 요청합니다.

```yaml
resources:
  limits:
    nvidia.com/gpu: 2
```

6일차에 본 Cgroups 개념의 GPU 버전이라고 생각하면 됩니다.
다만 GPU는 기본적으로 **분할 없이 통째로 할당**됩니다.
쪼개려면 MIG나 타임 슬라이싱 설정이 필요합니다.

### 모니터링 스택

`nvidia-smi`는 사람이 한 대를 볼 때는 좋지만,
**수십·수백 대를 지속적으로 감시하기에는 맞지 않습니다.** 폴링 방식이라 확장되지 않습니다.

클러스터 규모에서는 **DCGM(Data Center GPU Manager)** 을 씁니다.

```
DCGM Exporter (각 노드)
      ↓ 메트릭 수집
Prometheus (시계열 저장)
      ↓ 질의
Grafana (대시보드)
      +
Alertmanager (알림)
```

DCGM으로 볼 수 있는 것 중 실무에서 중요한 것들:

- GPU 사용률, **텐서 코어 활용률**, SM 점유율
- 메모리 사용량과 **메모리 대역폭 활용률**
- 온도, 전력, 클럭, 스로틀링 사유
- ECC 오류 카운터, XID 이벤트
- NVLink 대역폭과 오류

> **`nvidia-smi`의 "GPU 사용률"은 생각보다 거친 지표입니다.**
> "SM이 하나라도 일하고 있으면 사용 중"으로 계산되기 때문에,
> 100%로 보여도 실제로는 연산 유닛이 놀고 있을 수 있습니다.
> 진짜 효율을 보려면 DCGM의 텐서 코어 활용률과 메모리 대역폭 지표를 봐야 합니다.

### 무엇을 알람으로 잡을 것인가

알람을 너무 많이 걸면 아무도 안 봅니다. 이 정도가 적당합니다.

| 알람 | 임계 |
| --- | --- |
| GPU 온도 | 90°C 이상 5분 지속 |
| GPU 미인식 | 노드의 GPU 개수가 기대값과 다름 |
| Xid 오류 | 심각 코드(48, 74, 79 등) 발생 즉시 |
| 정정 불가 ECC | 1건이라도 발생 시 |
| 열 스로틀링 | 10분 이상 지속 |
| GPU 사용률 저조 | 할당됐는데 30% 미만이 30분 지속 (자원 낭비) |

마지막 항목은 장애가 아니라 **비용** 알람입니다.
GPU는 비싸기 때문에, 할당해 놓고 안 쓰는 상태를 감지하는 것도 운영의 일입니다.

## 오늘의 정리

> **GPU 서버의 모든 차이는 "전력을 많이 먹고 열을 많이 낸다"에서 나온다.**
> **성능은 GPU 장 수만이 아니라 어떻게 연결됐는가(NVLink/PCIe)가 가른다.**
> **운영 사고의 대부분은 버전 정합성에서 나온다 — 드라이버는 항상 충분히 최신으로.**
> **장애 진단의 출발점은 `nvidia-smi`와 `dmesg | grep -i xid` 두 줄이다.**
> **한 대는 nvidia-smi, 클러스터는 DCGM.**

## 7일 전체 정리

이번 과정에서 우리는 아래에서 위로 한 번 올라왔습니다.

| 일차 | 다룬 것 | 한 줄 요약 |
| --- | --- | --- |
| 1일차 | 컴퓨터 시스템 · OS · 데이터센터 | 자원은 유한하고 계층마다 속도가 다르다 |
| 2일차 | 리눅스 기초 | 지도(FHS)를 알고 도구를 이어 붙인다 |
| 3일차 | 권한 · 서비스 · TCP/IP | 누가 무엇을 할 수 있는가, 데이터는 어떻게 포장되는가 |
| 4일차 | IP · TCP · DNS · Wireshark | 말로 배운 것을 눈으로 확인한다 |
| 5일차 | 클라우드 · Terraform | 인프라를 서비스로 빌리고 코드로 선언한다 |
| 6일차 | 컨테이너 · 오케스트레이션 | 격리 단위가 OS에서 프로세스로 내려왔다 |
| 7일차 | GPU 인프라 | 전력과 열, 그리고 연결이 성능을 가른다 |

이 일곱 개는 따로 떨어진 과목이 아닙니다.

> 커널이 자원을 중재한다(1일차) → 그 커널을 다루는 게 리눅스 명령어다(2·3일차) →
> 그 위를 오가는 게 패킷이다(3·4일차) → 그 전부를 API로 빌리는 게 클라우드다(5일차) →
> 커널을 공유하며 격리하는 게 컨테이너다(6일차) → 그 위에서 도는 최신 워크로드가 GPU다(7일차).

**모든 층이 아래층 위에 서 있습니다.**
그래서 문제가 생겼을 때 "어느 층인가"를 먼저 묻는 것이 진단의 시작입니다.

## 이 다음에 볼 것

7일로 다룰 수 있는 건 여기까지입니다. 각자 관심 방향으로 이어가시면 좋겠습니다.

- **리눅스를 더** — Bash 스크립팅, 로그 분석, 성능 튜닝(sar, perf)
- **네트워크를 더** — VLAN·라우팅 프로토콜 실습, 방화벽 정책 설계
- **클라우드를 더** — 실제 클라우드 계정으로 Terraform 실습, VPC 설계
- **컨테이너를 더** — Docker 실습 후 쿠버네티스.
  8월에 진행한 [도커·쿠버네티스 실습 노트](/posts/kubernetes-first-hands-on/)가 다음 단계로 적당합니다
- **GPU를 더** — CUDA 기초, 분산 학습 프레임워크, MIG 운영

## 복습 질문

1. 기존 데이터센터에 GPU 서버를 넣을 때 랙 공간보다 먼저 확인해야 할 것은?
2. GPU 8장을 꽂으려면 PCIe 레인이 왜 부족해지는가? 어떻게 해결하는가?
3. NVLink가 PCIe보다 중요한 이유를 분산 학습 관점에서 설명해 보자.
4. `nvidia-smi`의 `CUDA Version`은 무엇을 뜻하는가?
5. GPU 사용률이 낮을 때 GPU가 아니라 어디를 먼저 봐야 하는가?
6. Xid 79가 뜨면 무엇을 의심해야 하는가?
7. 한 대에는 nvidia-smi를 쓰는데 클러스터에는 DCGM을 쓰는 이유는?

## 더 읽어볼 자료

**NVIDIA 공식 문서 — 현장에서 북마크해 두세요**

- [Xid Errors](https://docs.nvidia.com/deploy/xid-errors/latest/index.html) —
  코드별 의미와 조치. GPU 장애 진단의 표준 참고서입니다.
- [Analyzing Xid Errors with the Xid Catalog](https://docs.nvidia.com/deploy/xid-errors/analyzing-xid-catalog.html) —
  Ampere 이후 GPU의 상세 카탈로그.
- [Working with Xid Errors](https://docs.nvidia.com/deploy/xid-errors/working-with-xid-errors.html) — 실제 대응 절차.
- [nvidia-smi Manual](https://docs.nvidia.com/deploy/nvidia-smi/index.html) — 모든 옵션과 출력 필드 설명.
- [NVIDIA GPU Debug Guidelines](https://docs.nvidia.com/deploy/gpu-debug-guidelines/) —
  GPU 문제를 순서대로 좁혀 가는 공식 가이드. 오늘 4부의 확장판입니다.
- [DCGM Field Identifiers](https://docs.nvidia.com/datacenter/dcgm/latest/dcgm-api/dcgm-api-field-ids.html) —
  DCGM으로 수집할 수 있는 지표 전체 목록.
- [NVML Clocks Throttle Reasons](https://docs.nvidia.com/deploy/nvml-api/group__nvmlClocksThrottleReasons.html) —
  스로틀링 사유 코드의 정확한 의미.

**아키텍처·모니터링**

- [Introduction to the Three Key Processing Cores Inside NVIDIA GPUs](https://naddod.medium.com/introduction-to-the-three-key-processing-cores-inside-nvidia-gpus-5cda28bd0e13) —
  CUDA 코어·텐서 코어·RT 코어의 역할 구분.
- [GPU Monitoring for ML: nvidia-smi, DCGM, and Production Observability](https://www.spheron.network/blog/gpu-monitoring-for-ml/) —
  왜 nvidia-smi로는 부족한지, DCGM 스택을 어떻게 구성하는지.
- [Beyond nvidia-smi: Tools for real GPU performance metrics (FOSDEM 2026)](https://fosdem.org/2026/events/attachments/BBYZLU-gpu-performance-monitoring/slides/267271/beyond_nv_fxjpcvs.pdf) —
  "사용률 100%인데 왜 느린가"를 다루는 발표 자료.
