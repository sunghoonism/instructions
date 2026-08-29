import {
  clearCookieHeader,
  cookieNames,
  envKeyFor,
  isValidSlug,
  issueToken,
  safeEqual,
  setCookieHeaders,
  type Env,
} from '../../shared/auth';

interface Context {
  request: Request;
  env: Env;
}

const json = (body: unknown, status: number, extra?: Headers) => {
  const headers = extra ?? new Headers();
  headers.set('content-type', 'application/json; charset=utf-8');
  headers.set('cache-control', 'no-store');
  return new Response(JSON.stringify(body), { status, headers });
};

/** 무차별 대입을 조금이라도 늦추기 위한 실패 지연 */
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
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
};

/** 이 브라우저에서 잠금 다시 걸기 — 보유한 모든 과정 쿠키를 지운다. */
export const onRequestDelete = async ({ request }: Context): Promise<Response> => {
  const headers = new Headers();
  for (const name of cookieNames(request)) {
    if (name.startsWith('lec_') || name.startsWith('lecpub_')) {
      headers.append('Set-Cookie', clearCookieHeader(name));
    }
  }
  return json({ ok: true }, 200, headers);
};
