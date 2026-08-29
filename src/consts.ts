export const SITE_TITLE = '강의 아카이브';
export const SITE_DESCRIPTION =
  '데이터센터 · 클라우드 인프라 강의의 과정 개요, 커리큘럼, 강의자료와 수업 내용을 정리한 아카이브입니다.';
// TODO: 실제 이름으로 바꿔주세요. 헤더·푸터·글 작성자·소개 페이지에 노출됩니다.
export const AUTHOR = '강사 이름';
export const AUTHOR_ROLE = '데이터센터 · 클라우드 인프라 강사';
export const AUTHOR_EMAIL = 'sh.cho@llsollu.com';

export const NAV = [
  { href: '/courses/', label: '교육 과정' },
  { href: '/posts/', label: '수업 노트' },
  { href: '/materials/', label: '자료실' },
  { href: '/about/', label: '소개' },
] as const;

export const STATUS_LABEL = {
  upcoming: '예정',
  ongoing: '진행 중',
  completed: '종료',
} as const;

export const MODE_LABEL = {
  online: '온라인',
  offline: '오프라인',
  hybrid: '온·오프라인 병행',
} as const;

export const KIND_LABEL = {
  pptx: 'PPTX',
  pdf: 'PDF',
  zip: 'ZIP',
  code: 'CODE',
  link: 'LINK',
} as const;
