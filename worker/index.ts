/**
 * Cloudflare Workers 진입점 (정적 자산 + 접근 코드 게이트).
 *
 * wrangler.jsonc 의 `assets.run_worker_first` 에 지정한 경로만 이 Worker로 들어옵니다.
 * 나머지 요청(HTML/CSS/JS 등)은 Cloudflare의 자산 서버가 직접 처리하므로
 * Worker 호출 비용도, 지연도 없습니다.
 *
 * Cloudflare Pages에 배포하는 경우에는 이 파일 대신 functions/ 디렉터리가 쓰입니다.
 * 두 어댑터 모두 shared/auth.ts 의 같은 로직을 사용합니다.
 */
import {
  clearCookieHeader,
  cookieName,
  cookieNames,
  envKeyFor,
  isPublicCourse,
  isValidSlug,
  issueToken,
  readCookie,
  safeEqual,
  setCookieHeaders,
  verifyToken,
  type Env as AuthEnv,
} from '../shared/auth';

interface Env extends AuthEnv {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

const json = (body: unknown, status: number, extra?: Headers) => {
  const headers = extra ?? new Headers();
  headers.set('content-type', 'application/json; charset=utf-8');
  headers.set('cache-control', 'no-store');
  return new Response(JSON.stringify(body), { status, headers });
};

const text = (body: string, status: number) =>
  new Response(body, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** POST /api/unlock — 접근 코드 검증 후 서명 쿠키 발급 */
async function unlock(request: Request, env: Env): Promise<Response> {
  if (!env.AUTH_SECRET) {
    return json({ ok: false, error: 'AUTH_SECRET 환경변수가 설정되지 않았습니다.' }, 500);
  }

  let course = '';
  let code = '';
  try {
    const body = (await request.json()) as { course?: unknown; code?: unknown };
    course = String(body.course ?? '').trim().toLowerCase();
    code = String(body.code ?? '').trim();
  } catch {
    return json({ ok: false, error: '요청 형식이 올바르지 않습니다.' }, 400);
  }

  if (!isValidSlug(course) || !code) {
    return json({ ok: false, error: '과정 또는 코드가 올바르지 않습니다.' }, 400);
  }

  const expected = env[envKeyFor(course)];
  if (typeof expected !== 'string' || expected.length === 0) {
    return json(
      { ok: false, error: '이 과정의 접근 코드가 아직 설정되지 않았습니다. 강사에게 문의해 주세요.' },
      403,
    );
  }

  if (!safeEqual(code, expected)) {
    await delay(400);
    return json({ ok: false, error: '접근 코드가 올바르지 않습니다.' }, 401);
  }

  const token = await issueToken(env.AUTH_SECRET, course);
  const headers = new Headers();
  for (const cookie of setCookieHeaders(course, token)) headers.append('Set-Cookie', cookie);
  return json({ ok: true, course }, 200, headers);
}

/** DELETE /api/unlock — 이 브라우저의 모든 과정 쿠키 제거 */
function relock(request: Request): Response {
  const headers = new Headers();
  for (const name of cookieNames(request)) {
    if (name.startsWith('lec_') || name.startsWith('lecpub_')) {
      headers.append('Set-Cookie', clearCookieHeader(name));
    }
  }
  return json({ ok: true }, 200, headers);
}

/** GET /dl/<과정>/... — 쿠키를 검증한 뒤에만 정적 자산을 내보낸다 */
async function serveMaterial(request: Request, env: Env, pathname: string): Promise<Response> {
  const match = /^\/dl\/([^/]+)\/.+/.exec(pathname);
  // /dl/ 바로 아래나 디렉터리 목록 요청은 노출하지 않는다.
  if (!match) return text('Not Found', 404);

  const course = match[1].toLowerCase();
  if (!isValidSlug(course)) return text('Not Found', 404);

  const pass = async () => {
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    headers.set('cache-control', 'private, max-age=0, must-revalidate');
    headers.set('x-robots-tag', 'noindex, nofollow');
    return new Response(response.body, { status: response.status, headers });
  };

  if (isPublicCourse(env, course)) return pass();

  if (!env.AUTH_SECRET) {
    return text('서버에 AUTH_SECRET이 설정되지 않아 자료를 제공할 수 없습니다.', 500);
  }
  if (typeof env[envKeyFor(course)] !== 'string') {
    return text('이 과정의 접근 코드가 아직 설정되지 않았습니다. 강사에게 문의해 주세요.', 403);
  }

  const token = readCookie(request, cookieName(course));
  if (await verifyToken(env.AUTH_SECRET, course, token)) return pass();

  const target = new URL('/unlock/', request.url);
  target.searchParams.set('course', course);
  target.searchParams.set('next', pathname);
  return Response.redirect(target.toString(), 302);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // pathname은 퍼센트 인코딩된 상태다. 한글 파일명을 다루려면 먼저 디코딩한다.
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === '/api/unlock') {
      if (request.method === 'POST') return unlock(request, env);
      if (request.method === 'DELETE') return relock(request);
      return json({ ok: false, error: 'POST 또는 DELETE만 허용됩니다.' }, 405);
    }

    if (pathname.startsWith('/dl/')) {
      return serveMaterial(request, env, pathname);
    }

    // run_worker_first 설정상 여기까지 오는 경로는 없지만, 안전망으로 자산에 위임한다.
    return env.ASSETS.fetch(request);
  },
};
