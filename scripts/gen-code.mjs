#!/usr/bin/env node
/**
 * 접근 코드와 AUTH_SECRET 값을 생성합니다.
 *
 *   npm run gen:code                          # AUTH_SECRET 용 임의 문자열
 *   npm run gen:code -- 2026-09-dc-server-network   # 해당 과정의 환경변수 이름 + 코드
 */
import { randomBytes } from 'node:crypto';

const slug = process.argv[2];

if (!slug) {
  console.log('AUTH_SECRET 용 임의 문자열 (Cloudflare 환경변수에 한 번만 등록):');
  console.log('');
  console.log(`  AUTH_SECRET = ${randomBytes(32).toString('base64url')}`);
  console.log('');
  console.log('과정별 코드가 필요하면: npm run gen:code -- <과정슬러그>');
  console.log('어떤 과정에 어떤 환경변수 이름을 쓰는지 모르겠으면: npm run codes');
  process.exit(0);
}

if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error('과정 슬러그는 소문자·숫자·하이픈만 사용합니다.');
  process.exit(1);
}

const envKey = 'CODE_' + slug.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
// 사람이 받아 적기 쉬우면서도 추측하기 어려운 길이
const code = `${slug.slice(0, 7).replace(/-/g, '')}-${randomBytes(5).toString('hex')}`;

console.log('Cloudflare 대시보드 > 이 Worker > Settings > Variables and Secrets:');
console.log('');
console.log(`  ${envKey} = ${code}`);
console.log('');
console.log('수강생에게 안내할 접근 코드:');
console.log('');
console.log(`  ${code}`);
