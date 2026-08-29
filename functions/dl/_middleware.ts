import {
  cookieName,
  envKeyFor,
  isPublicCourse,
  isValidSlug,
  readCookie,
  verifyToken,
  type Env,
} from '../../shared/auth';

interface Context {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}

/**
 * /dl/<과정슬러그>/... 로 오는 모든 자료 요청을 가로채 접근 코드 쿠키를 검사합니다.
 * 통과하면 next()가 dist/dl/... 의 정적 파일을 그대로 내보냅니다.
 */
export const onRequest = async ({ request, env, next }: Context): Promise<Response> => {
  const url = new URL(request.url);
  // pathname은 퍼센트 인코딩된 상태다. 한글 파일명을 다루려면 먼저 디코딩한다.
  const pathname = decodeURIComponent(url.pathname);
  const match = /^\/dl\/([^/]+)\/.+/.exec(pathname);

  // /dl/ 바로 아래 파일이나 디렉터리 목록 요청은 노출하지 않는다.
  if (!match) return new Response('Not Found', { status: 404 });

  const course = match[1].toLowerCase();
  if (!isValidSlug(course)) return new Response('Not Found', { status: 404 });

  if (isPublicCourse(env, course)) return next();

  if (!env.AUTH_SECRET) {
    return new Response('서버에 AUTH_SECRET이 설정되지 않아 자료를 제공할 수 없습니다.', {
      status: 500,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }

  if (typeof env[envKeyFor(course)] !== 'string') {
    return new Response(
      '이 과정의 접근 코드가 아직 설정되지 않았습니다. 강사에게 문의해 주세요.',
      { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8' } },
    );
  }

  const token = readCookie(request, cookieName(course));
  if (await verifyToken(env.AUTH_SECRET, course, token)) {
    const response = await next();
    const headers = new Headers(response.headers);
    // 수강생 전용 자료는 공용 캐시(CDN)에 남기지 않는다.
    headers.set('cache-control', 'private, max-age=0, must-revalidate');
    headers.set('x-robots-tag', 'noindex, nofollow');
    return new Response(response.body, { status: response.status, headers });
  }

  const target = new URL('/unlock/', url);
  target.searchParams.set('course', course);
  target.searchParams.set('next', pathname);
  return Response.redirect(target.toString(), 302);
};
