---
title: 5일차 (9/9) — 인프라를 빌려 쓰는 방식, 그리고 코드로 만드는 방식
summary: 클라우드 네이티브가 정확히 무엇을 뜻하는지 정리하고, IaaS·PaaS·SaaS를 "어디까지 내가 책임지는가"로 구분합니다. Terraform으로 인프라를 선언하고 plan → apply를 직접 돌려보며 IaC가 해결하는 문제를 확인합니다.
publishedAt: 2026-09-09
course: 2026-09-dc-server-network
session: 2026-09-dc-server-network/04-cloud-basics
tags:
  - 클라우드
  - IaaS
  - Terraform
  - IaC
draft: false
---

4일까지는 **서버 한 대와 그 사이의 선**을 다뤘습니다. 오늘부터는 층위가 올라갑니다.

"서버를 산다"가 아니라 "서버를 빌린다"로 바뀌면 무엇이 달라지는가.
그리고 빌리는 방식이 **API 호출**이 되면 무엇이 또 달라지는가.
오늘의 주제는 이 두 질문입니다.

## 1부 — 클라우드는 무엇을 바꿨는가

### 온프레미스가 부딪힌 벽

전통적인 방식은 이렇습니다.

```
서버가 필요하다
  → 사양 결정 → 견적 → 결재 → 발주 → 입고 (2~8주)
  → 랙 설치 → 전원·네트워크 연결 → OS 설치 → 설정
  → 드디어 사용
```

여기서 나오는 문제:

- **속도** — 아이디어를 검증하는 데 두 달이 걸립니다
- **예측** — 트래픽을 미리 맞춰 사야 하는데, 그걸 어떻게 압니까
- **낭비** — 피크에 맞춰 사면 평소엔 놀고, 평소에 맞춰 사면 피크에 죽습니다
- **활용률** — 서버 한 대에 서비스 하나를 올리는 관행 때문에 CPU 사용률이 한 자릿수인 서버가 즐비했습니다

마지막 문제를 푼 게 **가상화**입니다. 물리 서버 한 대 위에 하이퍼바이저를 얹고
VM 여러 개를 돌려 활용률을 끌어올렸습니다.

그런데 **가상화로도 안 풀린 게 남았습니다.**

- VM이 수백 대가 되니 관리 복잡성이 다시 올라감
- 물리 서버가 부족하면 결국 또 사야 함
- 초기 투자(CapEx)는 그대로

### 그래서 클라우드

여기서 가장 자주 하는 오해를 짚고 갑니다.

> **클라우드는 "가상 서버를 빌려주는 서비스"가 아닙니다.**
> **가상화된 인프라를 API로 관리할 수 있게 만든 서비스 모델입니다.**

핵심은 "빌린다"가 아니라 **"API로 요청한다"** 입니다.

사람이 콘솔에 앉아서 하던 일 — 서버 생성, 네트워크 구성, 디스크 연결 — 을
**코드가 호출로 대신**하게 된 것. 이게 클라우드가 바꾼 본질입니다.

| 구분 | 온프레미스 가상화 | 클라우드 |
| --- | --- | --- |
| 인프라 소유 | 직접 구매 | 제공자 소유 |
| 확장 방식 | 관리자가 수동으로 | API 호출 / 자동 스케일링 |
| 관리 주체 | 내부 IT팀 | 클라우드 제공자 |
| 비용 구조 | 초기 투자 (CapEx) | 사용량 기반 (OpEx) |
| 글로벌 확장 | 현지에 데이터센터 구축 | 리전 선택 |

**비용 구조가 바뀌면 의사결정이 바뀝니다.**
서버를 사려면 결재를 받아야 하지만, 한 시간 빌리는 데 몇 백 원이면 그냥 해 봅니다.
"싸게 실험하고 빨리 실패할 수 있는 인프라" — 이게 클라우드의 진짜 효과입니다.

### 클라우드 네이티브 — 쓰는 것과 맞게 설계하는 것

클라우드로 옮겼는데도 효과가 없는 경우가 많았습니다.
서버를 EC2로 바꿨을 뿐, 애플리케이션은 여전히 하나의 큰 덩어리고
장애가 나면 사람이 붙어서 고쳤으니까요.

그래서 나온 인식:

> 클라우드를 **사용하는 것(Use Cloud)** 과
> 클라우드에 맞게 **설계하는 것(Design for Cloud)** 은 다르다.

클라우드 네이티브는 기술 목록이 아니라 **설계 원칙**입니다.
그 원칙을 구현하는 다섯 축이 이것입니다.

| 축 | 설명 | 대표 기술 | 다루는 날 |
| --- | --- | --- | --- |
| 컨테이너 | 앱과 실행 환경을 함께 묶어 어디서나 실행 | Docker | 6일차 |
| 오케스트레이션 | 컨테이너를 자동 배포·확장·복구 | Kubernetes | 6일차 |
| CI/CD | 코드 변경이 자동으로 빌드·테스트·배포 | Jenkins, GitHub Actions | — |
| 마이크로서비스 | 기능을 작게 나누어 독립 배포 | — | — |
| 복원력 | 일부가 죽어도 전체는 유지 | Istio, Chaos Engineering | — |

**이 다섯이 따로 떨어진 도구가 아니라는 게 핵심입니다.**
컨테이너가 있어야 오케스트레이션이 가능하고, 오케스트레이션이 있어야
마이크로서비스를 감당할 수 있고, 그래야 복원력이 성립합니다. 순서가 있습니다.

## 2부 — IaaS, PaaS, SaaS

### 경계선을 긋는 문제

이 세 가지는 외우는 게 아니라 **경계선을 긋는 것**입니다.
인프라 스택 아홉 층 중에서 **어디까지를 제공자가 맡느냐**로 나뉩니다.

```
                온프레미스   IaaS      PaaS      SaaS
Application        나         나        나       제공자
Data               나         나        나       제공자
Runtime            나         나      제공자     제공자
Middleware         나         나      제공자     제공자
O/S                나         나      제공자     제공자
Virtualization     나       제공자    제공자     제공자
Servers            나       제공자    제공자     제공자
Storage            나       제공자    제공자     제공자
Networking         나       제공자    제공자     제공자
```

| 모델 | 내가 관리하는 것 | 예 | 비유 |
| --- | --- | --- | --- |
| **IaaS** | OS 위 전부 | EC2, Compute Engine | 빈 땅을 빌려 집을 짓는다 |
| **PaaS** | 코드와 데이터만 | App Engine, Heroku | 지어진 집에 들어가 산다 |
| **SaaS** | 데이터만 (설정 수준) | Gmail, Slack | 호텔에 묵는다 |

**트레이드오프는 항상 같습니다.**

> 제공자가 많이 맡을수록 편하지만, 통제권과 이식성은 줄어든다.

IaaS는 OS 버전, 커널 파라미터, 방화벽 규칙까지 내가 정할 수 있습니다.
대신 보안 패치도 내가 해야 합니다. PaaS는 그걸 안 해도 되지만,
그 플랫폼이 지원하지 않는 것은 할 수 없습니다.

**여기서 데이터센터 엔지니어에게 중요한 지점:**
IaaS를 쓴다는 건 **OS부터 위는 여전히 내 책임**이라는 뜻입니다.
2~4일차에 배운 리눅스와 네트워크 지식이 클라우드로 옮겨도 그대로 필요한 이유입니다.

### 배포 모델

| 모델 | 설명 | 언제 |
| --- | --- | --- |
| **퍼블릭** | 제공자 인프라를 여럿이 공유 | 대부분의 경우 |
| **프라이빗** | 우리만 쓰는 클라우드 (온프레미스 또는 전용) | 규제·보안 요구가 강할 때 |
| **하이브리드** | 둘을 연결해서 사용 | 민감 데이터는 안에, 나머지는 밖에 |
| **멀티 클라우드** | 여러 제공자를 동시에 | 종속 회피, 지역·가격 최적화 |

국내 공공·금융처럼 **데이터를 국외로 못 내보내는 규제**가 있는 경우
프라이빗이나 하이브리드가 선택됩니다. 데이터센터 사업이 여전히 성장하는 이유이기도 합니다.

### 리전과 가용 영역

클라우드 사업자의 인프라는 두 단계로 나뉩니다.

- **리전(Region)** — 지리적 위치 (서울, 도쿄, 버지니아)
- **가용 영역(AZ)** — 한 리전 안의 물리적으로 분리된 데이터센터

같은 리전 안의 AZ들은 **전력·냉각·네트워크가 독립**되어 있고,
저지연 회선으로 연결돼 있습니다.

> **"AZ 두 개 이상에 나눠 배치하라"** 는 클라우드 설계의 기본 원칙입니다.
> 1일차에 배운 **단일 장애점 제거**가 클라우드에서 표현된 형태입니다.
> 데이터센터 한 동이 통째로 정전돼도 서비스가 살아 있어야 하니까요.

## 3부 — Terraform: 인프라를 코드로

### IaC가 푸는 문제

클라우드가 API를 제공했으니, 이제 콘솔에서 클릭하는 대신 코드로 부를 수 있습니다.
그런데 **왜 굳이 코드로 해야 할까요.** 클릭이 더 쉬운데.

수작업 구성의 문제는 이것입니다.

- **재현 불가능** — 3개월 전에 만든 서버를 똑같이 다시 만들 수 있습니까?
- **기록 없음** — 누가 언제 무엇을 왜 바꿨는지 알 수 없습니다
- **환경 불일치** — 개발·스테이징·운영이 조금씩 다릅니다. 그 "조금"이 사고를 냅니다
- **검토 불가** — 인프라 변경을 동료가 리뷰할 방법이 없습니다

**IaC(Infrastructure as Code)** 는 인프라 구성을 코드로 적어 이 문제를 풉니다.
코드니까 Git에 넣고, 리뷰하고, 되돌릴 수 있습니다.

### 선언형이라는 것

Terraform은 **명령형이 아니라 선언형**입니다.

- **명령형** — "서버를 만들어라. 그 다음 디스크를 붙여라. 그 다음..."
- **선언형** — "서버 3대가 이런 사양으로 있어야 한다"

선언형이면 **현재 상태와 원하는 상태의 차이만큼만** 작업합니다.
이미 2대가 있으면 1대만 더 만듭니다. 같은 코드를 몇 번 실행해도 결과가 같습니다.
이 성질을 **멱등성(idempotency)** 이라고 합니다.

> 6일차에 다룰 쿠버네티스도 똑같은 선언형 모델입니다.
> **"어떻게 하라"가 아니라 "어떤 상태여야 한다"** 를 적는 방식이
> 요즘 인프라 도구의 공통된 사고방식입니다.

### 기본 문법 (HCL)

```hcl
# provider — 어떤 플랫폼을 다룰 것인가
terraform {
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.4"
    }
  }
}

provider "local" {}

# variable — 입력값
variable "student_name" {
  description = "수강생 이름"
  type        = string
  default     = "lecture"
}

# resource — 만들 대상
resource "local_file" "note" {
  filename = "${path.module}/hello-${var.student_name}.txt"
  content  = <<-EOT
    안녕하세요, ${var.student_name}님.
    이 파일은 Terraform이 만들었습니다.
  EOT
}

# output — 결과로 내보낼 값
output "created_path" {
  value = local_file.note.filename
}
```

> 실습에서는 클라우드 계정 없이도 돌려볼 수 있게 **`local` 프로바이더**를 씁니다.
> AWS든 GCP든 프로바이더만 바뀔 뿐 **워크플로우는 똑같습니다.**

주요 블록:

| 블록 | 역할 |
| --- | --- |
| `terraform` | Terraform 자체 설정, 프로바이더 버전 |
| `provider` | 어떤 플랫폼과 통신할지 |
| `resource` | 만들고 관리할 대상 |
| `data` | 이미 존재하는 것을 조회만 |
| `variable` | 입력값 |
| `output` | 출력값 |
| `module` | 재사용 단위 |

### 상태 파일(state)이 하는 일

Terraform을 이해할 때 가장 중요한 개념입니다.

`terraform.tfstate`는 **Terraform이 "내가 만든 것"을 기억하는 장부**입니다.

```
코드에 적힌 것 (원하는 상태)
        ↕  비교
상태 파일 (내가 만든 것에 대한 기억)
        ↕  비교
실제 인프라 (지금 있는 것)
```

이 세 가지를 대조해서 **무엇을 만들고, 바꾸고, 지울지** 결정합니다.

그래서 이런 규칙이 따라옵니다.

- **상태 파일을 손으로 고치지 마세요.** 장부가 틀어지면 Terraform이 판단을 못 합니다
- **팀으로 쓸 때는 원격 백엔드**(S3 등)에 두고 잠금(lock)을 겁니다.
  두 사람이 동시에 apply 하면 장부가 깨집니다
- **상태 파일에는 민감 정보가 평문으로 들어갈 수 있습니다.**
  절대 Git에 커밋하지 마세요. `.gitignore`에 `*.tfstate*`를 넣습니다

### 워크플로우 — init → plan → apply → destroy

```bash
terraform init      # 프로바이더 다운로드, 작업 디렉터리 초기화
terraform fmt       # 코드 포맷 정리
terraform validate  # 문법 검사
terraform plan      # ★ 무엇이 바뀔지 미리 보기
terraform apply     # 실제로 적용
terraform destroy   # 만든 것 전부 삭제
```

**`plan`이 Terraform의 핵심 가치입니다.**

```
Terraform will perform the following actions:

  # local_file.note will be created
  + resource "local_file" "note" {
      + content  = "안녕하세요, lecture님..."
      + filename = "./hello-lecture.txt"
      + id       = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
```

기호를 읽는 법:

| 기호 | 뜻 |
| --- | --- |
| `+` | 생성 |
| `~` | 수정 |
| `-` | 삭제 |
| `-/+` | **삭제 후 재생성** ← 주의! |

**`-/+`가 나오면 반드시 멈춰서 확인하세요.**
운영 데이터베이스가 이렇게 표시되면, apply 하는 순간 데이터가 날아갑니다.
"인스턴스 타입만 바꿨는데 재생성"되는 경우가 실제로 있습니다.

> 콘솔에서 클릭할 때는 "실행하기 전에 무엇이 바뀔지" 알 방법이 없습니다.
> `plan`은 그걸 보여줍니다. **이것만으로도 IaC를 쓸 이유가 됩니다.**

### 오늘 실습 순서

```bash
mkdir ~/tf-lab && cd ~/tf-lab
vi main.tf          # 위 예제 코드 입력

terraform init
terraform plan      # 무엇이 생길지 확인
terraform apply     # yes 입력
ls                  # hello-lecture.txt 확인
cat terraform.tfstate | head -30    # 장부 들여다보기

# content를 수정한 뒤
terraform plan      # ~ 표시 확인
terraform apply

# 파일을 손으로 지운 뒤
rm hello-lecture.txt
terraform plan      # Terraform이 "없어졌다"를 감지하는지 확인

terraform destroy   # 정리
```

**마지막에서 두 번째 단계가 오늘 실습의 핵심입니다.**
파일을 손으로 지우고 `plan`을 돌리면, Terraform이 **상태 파일과 실제를 비교해서
"다시 만들어야 한다"고 판단**하는 걸 볼 수 있습니다.
이게 "선언한 상태를 유지한다"는 말의 실제 동작입니다.

### 상태 조회 명령

```bash
terraform state list                 # 관리 중인 리소스 목록
terraform state show local_file.note # 특정 리소스 상세
terraform show                       # 전체 상태
terraform output                     # output 값만
```

## 오늘의 정리

> **클라우드는 가상 서버를 빌려주는 게 아니라, 인프라를 API로 다루게 만든 모델이다.**
> **IaaS·PaaS·SaaS는 "어디까지 내가 책임지는가"의 경계선이 다를 뿐이다.**
> **IaC는 그 API 호출을 코드로 적어 재현 가능하게 만든다.**
> **그리고 `plan`은 실행 전에 무엇이 바뀔지 보여준다 — 클릭으로는 얻을 수 없는 것이다.**

## 다음 시간 예고

6일차에는 클라우드 네이티브의 첫 번째 축 — **컨테이너** — 로 들어갑니다.
물리 서버에서 VM으로, 다시 컨테이너로 이어진 진화를 따라가며
격리 수준·자원 효율·부팅 속도를 비교하고, 컨테이너가 데이터센터의 기본 단위가 된 이유를 확인합니다.

## 복습 질문

1. "클라우드로 옮겼다"와 "클라우드 네이티브로 전환했다"는 어떻게 다른가?
2. IaaS를 쓸 때 여전히 내가 책임져야 하는 것은 무엇인가?
3. 서비스를 AZ 두 곳 이상에 나눠 배치하라고 하는 이유는?
4. 선언형과 명령형의 차이를 Terraform 예로 설명해 보자.
5. 상태 파일(tfstate)을 Git에 커밋하면 안 되는 이유는?
6. `terraform plan`에서 `-/+` 표시가 나오면 왜 멈춰야 하는가?

## 더 읽어볼 자료

**클라우드 개념**

- [IaaS vs. PaaS vs. SaaS (Red Hat)](https://www.redhat.com/en/topics/cloud-computing/iaas-vs-paas-vs-saas) —
  세 모델의 책임 경계를 그림으로 명확히 나눠 설명합니다. 오늘 2부의 원본에 가깝습니다.
- [What is IaaS? (Red Hat)](https://www.redhat.com/en/topics/cloud-computing/what-is-iaas)
- [What is PaaS? (Red Hat)](https://www.redhat.com/en/topics/cloud-computing/what-is-paas)
- [What is CaaS? (Red Hat)](https://www.redhat.com/en/topics/cloud-computing/what-is-caas) —
  컨테이너가 IaaS와 PaaS 사이 어디쯤인지. 6일차와 이어집니다.

**Terraform**

- [Terraform Tutorials (HashiCorp Developer)](https://developer.hashicorp.com/terraform/tutorials) —
  공식 튜토리얼 모음. 브라우저에서 바로 실습할 수 있는 것도 있습니다.
- [Create a Terraform plan](https://developer.hashicorp.com/terraform/tutorials/cli/plan) — `plan`을 제대로 읽는 법.
- [Apply Terraform configuration](https://developer.hashicorp.com/terraform/tutorials/cli/apply) — apply가 내부에서 무엇을 하는지.
- [Manage resources in Terraform state](https://developer.hashicorp.com/terraform/tutorials/state/state-cli) —
  상태 파일을 다루는 명령어들.
- [terraform plan command reference](https://developer.hashicorp.com/terraform/cli/commands/plan) — 옵션 레퍼런스.
