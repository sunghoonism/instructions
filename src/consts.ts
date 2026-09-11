export const SITE_TITLE = '조성훈의 강의 아카이브';
export const SITE_DESCRIPTION =
  'AI 엔지니어 조성훈이 진행한 강의의 과정 개요, 커리큘럼, 강의자료와 수업 내용을 정리한 아카이브입니다.';
export const AUTHOR = '조성훈';
export const AUTHOR_ROLE = 'AI 엔지니어';
export const AUTHOR_EMAIL = 'sunghoonism@gmail.com';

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
