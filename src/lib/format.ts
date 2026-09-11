const KST = 'ko-KR';

export function fmtDate(d: Date, opts: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat(KST, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
    ...opts,
  }).format(d);
}

export function fmtShort(d: Date) {
  return new Intl.DateTimeFormat(KST, {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'UTC',
  }).format(d);
}

export function fmtRange(a: Date, b: Date) {
  const sameYear = a.getUTCFullYear() === b.getUTCFullYear();
  const left = fmtDate(a);
  const right = sameYear
    ? new Intl.DateTimeFormat(KST, { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(b)
    : fmtDate(b);
  return a.getTime() === b.getTime() ? left : `${left} ~ ${right}`;
}

export function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

/**
 * 수업 노트 정렬 (오래된 글이 먼저). 날짜가 같으면 프런트매터 `order` 로 가릅니다.
 * 최신순으로 쓸 때는 인자를 뒤집어 넣으세요 — comparePosts(b.data, a.data)
 */
export function comparePosts(
  a: { publishedAt: Date; order?: number },
  b: { publishedAt: Date; order?: number },
) {
  return a.publishedAt.getTime() - b.publishedAt.getTime() || (a.order ?? 0) - (b.order ?? 0);
}

export type CourseStatus = 'upcoming' | 'ongoing' | 'completed';

/** 한국 기준 오늘 날짜 (YYYY-MM-DD). 빌드 서버가 어느 시간대든 같은 값이 나옵니다. */
export function todaySeoul(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(now);
}

/**
 * 교육 기간으로 진행 상태를 계산합니다. 프런트매터에 `status` 를 적으면 그 값이 우선합니다.
 * (연기·취소처럼 날짜만으로 판단할 수 없을 때만 쓰세요.)
 */
export function courseStatus(d: {
  startDate: Date;
  endDate: Date;
  status?: CourseStatus;
}): CourseStatus {
  if (d.status) return d.status;
  const today = todaySeoul();
  if (today < isoDate(d.startDate)) return 'upcoming';
  if (today > isoDate(d.endDate)) return 'completed';
  return 'ongoing';
}

/** 과정 slug → Cloudflare 환경변수 키 (예: 2026-08-dc-it-infra → CODE_2026_08_DC_IT_INFRA) */
export function envKeyFor(slug: string) {
  return 'CODE_' + slug.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
}

/** 자료 파일의 공개 경로. /dl/* 는 Cloudflare Function이 접근 코드를 검사합니다. */
export function dlPath(file: string) {
  return '/dl/' + file.replace(/^\/+/, '');
}

/**
 * 태그를 URL에 넣을 수 있는 형태로 바꿉니다.
 * "TCP/IP" 처럼 슬래시가 든 태그가 경로를 쪼개지 않도록 치환합니다.
 * 한글은 그대로 두고 브라우저/빌드 단계의 인코딩에 맡깁니다.
 */
export function tagSlug(tag: string) {
  return tag
    .trim()
    .replace(/[\\/?#%]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '');
}
