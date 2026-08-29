/**
 * 과정별 접근 코드 검증 공통 로직.
 *
 * - 접근 코드는 Cloudflare Pages 환경변수(Secret)에 `CODE_<과정슬러그>` 형태로 저장합니다.
 *   예) 과정 슬러그 `2026-08-dc-it-infra` → 환경변수 `CODE_2026_08_DC_IT_INFRA`
 * - 검증에 성공하면 HMAC 서명 쿠키를 발급하고, 자료 요청 때마다 이 쿠키를 검증합니다.
 * - 서명 키는 환경변수 `AUTH_SECRET` 하나를 사용합니다. (충분히 긴 임의 문자열)
 */

export interface Env {
  AUTH_SECRET?: string;
  /** 코드 없이 공개할 과정 슬러그 목록 (쉼표 구분) */
  PUBLIC_COURSES?: string;
  [key: string]: unknown;
}

/** 쿠키 유효기간 — 180일 */
export const MAX_AGE = 60 * 60 * 24 * 180;

const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/;

export function isValidSlug(slug: string): boolean {
  return SLUG.test(slug);
}

export function envKeyFor(slug: string): string {
  return 'CODE_' + slug.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
}

export function cookieName(slug: string): string {
  return `lec_${slug}`;
}

export function hintCookieName(slug: string): string {
  return `lecpub_${slug}`;
}

export function isPublicCourse(env: Env, slug: string): boolean {
  return (env.PUBLIC_COURSES ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .includes(slug);
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim();
  }
  return null;
}

export function cookieNames(request: Request): string[] {
  const header = request.headers.get('Cookie');
  if (!header) return [];
  return header
    .split(';')
    .map((part) => part.split('=')[0]?.trim() ?? '')
    .filter(Boolean);
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmac(secret: string, payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return toBase64Url(new Uint8Array(signature));
}

/** 길이가 같은 문자열끼리 상수 시간 비교 (타이밍 공격 완화) */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** `<만료시각>.<서명>` 형태의 토큰을 만든다. */
export async function issueToken(secret: string, slug: string, now = Date.now()): Promise<string> {
  const expires = Math.floor(now / 1000) + MAX_AGE;
  const signature = await hmac(secret, `${slug}.${expires}`);
  return `${expires}.${signature}`;
}

export async function verifyToken(
  secret: string,
  slug: string,
  token: string | null,
  now = Date.now(),
): Promise<boolean> {
  if (!token) return false;
  const dot = token.indexOf('.');
  if (dot === -1) return false;

  const expires = Number(token.slice(0, dot));
  const signature = token.slice(dot + 1);
  if (!Number.isFinite(expires) || expires * 1000 < now) return false;

  const expected = await hmac(secret, `${slug}.${expires}`);
  return safeEqual(signature, expected);
}

export function setCookieHeaders(slug: string, token: string): string[] {
  const attrs = `Path=/; Max-Age=${MAX_AGE}; Secure; SameSite=Lax`;
  return [
    // 실제 권한을 가진 쿠키 — JS에서 읽을 수 없다
    `${cookieName(slug)}=${token}; HttpOnly; ${attrs}`,
    // 화면 표시용 힌트 쿠키 — 권한은 없고, UI 토글에만 쓴다
    `${hintCookieName(slug)}=1; ${attrs}`,
  ];
}

export function clearCookieHeader(name: string): string {
  return `${name}=; Path=/; Max-Age=0; Secure; SameSite=Lax`;
}
