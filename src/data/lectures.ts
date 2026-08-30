/**
 * 강의 및 멘토 이력.
 *
 * 사이트에 과정 페이지가 있는 것만 아카이브에 올라가 있고, 그 외 이력은 여기에만 있습니다.
 * 홈의 통계와 소개 페이지의 이력표가 모두 이 목록을 씁니다.
 */
export interface Lecture {
  /** 표시용 기간 */
  period: string;
  title: string;
  /** 누구를 대상으로 한 교육인가 */
  audience: string;
  /** 표시용 시수 문구 */
  hoursLabel: string;
  /** 합산용 실제 교육 시간. 시수가 기록되지 않은 멘토링은 null */
  hours: number | null;
  /** 합산용 총 회차 */
  sessions: number;
  client: string;
  /** 진행 형식 */
  format: string;
  /** 이 사이트에 과정 페이지가 있으면 슬러그 */
  course?: string;
}

export const LECTURES: Lecture[] = [
  {
    period: '2026.09',
    title: '데이터센터 서버·네트워크 엔지니어 기초 과정',
    audience: '데이터센터 직무 입문자·전환 희망자',
    hoursLabel: '7회 · 21시간',
    hours: 21,
    sessions: 7,
    client: '광주·전남 데이터센터 전문인력 양성 사업',
    format: '온라인',
    course: '2026-09-dc-server-network',
  },
  {
    period: '2026.08',
    title: 'IT서버 인프라 — 인프라 진화와 컨테이너 이해',
    audience: '데이터센터 재직자 및 유관 종사자',
    hoursLabel: '2회 · 6시간',
    hours: 6,
    sessions: 2,
    client: '광주·전남 데이터센터 전문인력 양성 사업',
    format: '온라인',
    course: '2026-08-dc-it-infra',
  },
  {
    period: '2025.11',
    title: '클라우드 네이티브·컴퓨팅 이해 (서버인프라 과목)',
    audience: '데이터센터 종사자',
    hoursLabel: '1회 · 4시간',
    hours: 4,
    sessions: 1,
    client: '한국IT서비스산업협회',
    format: '온라인',
  },
  {
    period: '2024.06 ~ 07',
    title: '날씨 빅데이터 적용 애플리케이션 개발',
    audience: '교육원 수강생',
    hoursLabel: '12회 · 26시간',
    hours: 26,
    sessions: 12,
    client: '스마트인재개발원',
    format: '멘토링 · 온/오프라인',
  },
  {
    period: '2024.04 ~ 05',
    title: 'IoT 및 AI 실습 과정',
    audience: '고등학생',
    hoursLabel: '16회 · 64시간 × 2개 반',
    hours: 128,
    sessions: 32,
    client: '한국IT서비스산업협회',
    format: '방과 후 · 오프라인',
  },
  {
    period: '2023.08 ~ 11',
    title: '파이썬 및 데이터 분석 기본 과정',
    audience: '고등학생',
    hoursLabel: '20회 · 80시간',
    hours: 80,
    sessions: 20,
    client: '한국IT서비스산업협회',
    format: '온라인',
  },
  {
    period: '2021.12',
    title: '인공지능의 현재와 미래',
    audience: '대학 교수',
    hoursLabel: '1회 · 2시간',
    hours: 2,
    sessions: 1,
    client: '동신대학교 4차산업추진단',
    format: '초청강연 · 오프라인',
  },
  {
    period: '2021.10 ~ 11',
    title: 'AI 사운드 애플리케이션 개발',
    audience: '교육생 팀',
    hoursLabel: '8회 × 2개 팀',
    hours: null,
    sessions: 16,
    client: '광주인공지능사관학교',
    format: '멘토링 · 온/오프라인',
  },
  {
    period: '2020.09 ~ 10',
    title: 'AI 객체 인식 애플리케이션 개발',
    audience: '교육생 팀',
    hoursLabel: '8회 × 2개 팀',
    hours: null,
    sessions: 16,
    client: '광주인공지능사관학교',
    format: '멘토링 · 온라인',
  },
  {
    period: '2017.07',
    title: '마이크로의료로봇',
    audience: '일반 대중',
    hoursLabel: '1회 · 2시간',
    hours: 2,
    sessions: 1,
    client: '광주국제로봇산업전',
    format: '대중강연 · 오프라인',
  },
];

/** 시수가 기록된 교육의 합계 (멘토링 일부는 시수 미기록) */
export const TOTAL_HOURS = LECTURES.reduce((sum, l) => sum + (l.hours ?? 0), 0);
export const TOTAL_SESSIONS = LECTURES.reduce((sum, l) => sum + l.sessions, 0);
/** 시수가 기록되지 않은 항목이 있는지 — 있으면 "이상"으로 표기 */
export const HAS_UNCOUNTED = LECTURES.some((l) => l.hours === null);

/** 강의 및 멘토링 가능 분야 */
export const TOPICS = [
  {
    area: '인공지능',
    detail: 'AI의 수학적 기초 / 이미지·사운드·텍스트 데이터 처리와 모델 다루기 / RAG와 AI Agent 기초',
  },
  { area: '프로그래밍', detail: '파이썬 — 기초부터 고급까지' },
  { area: '데이터 분석', detail: '탐색적 데이터 분석과 시각화 (파이썬)' },
  { area: '서버 · 인프라', detail: 'VM, 도커, 쿠버네티스' },
  { area: '임베디드 AI', detail: '실시간 이미지 프로세싱을 위한 임베디드 프로그래밍 (DeepStream)' },
];
