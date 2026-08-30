#!/usr/bin/env node
/**
 * 과정별 접근 코드 환경변수 목록.
 *
 *   npm run codes              # 어떤 과정에 어떤 환경변수 이름이 쓰이는지 전부 보기
 *   npm run codes -- --new     # 아직 로컬에 없는 과정의 코드를 새로 만들어 함께 출력
 *
 * 환경변수 이름은 과정 슬러그(= 과정 파일명 = URL)에서 기계적으로 만들어집니다.
 * 외울 필요 없이 이 명령으로 확인하세요.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';

const COURSE_DIR = 'src/content/courses';
const SESSION_DIR = 'src/content/sessions';
const DEV_VARS = '.dev.vars';

const wantNew = process.argv.includes('--new');

const envKeyFor = (slug) => 'CODE_' + slug.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
const makeCode = (slug) => `${slug.slice(0, 7).replace(/-/g, '')}-${randomBytes(5).toString('hex')}`;

/** 프런트매터에서 한 줄짜리 값 뽑기 */
function field(text, name) {
  const m = new RegExp(`^${name}:\\s*(.+)$`, 'm').exec(text);
  return m ? m[1].trim().replace(/^['"]|['"]$/g, '') : undefined;
}

/** 로컬 .dev.vars 에 이미 있는 키 (값은 읽지 않는다) */
async function localKeys() {
  try {
    const text = await readFile(DEV_VARS, 'utf8');
    return new Set(
      text
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#'))
        .map((l) => l.split('=')[0].trim()),
    );
  } catch {
    return new Set();
  }
}

const files = (await readdir(COURSE_DIR)).filter((f) => f.endsWith('.md')).sort().reverse();
const known = await localKeys();

const rows = [];
for (const file of files) {
  const slug = file.replace(/\.md$/, '');
  const text = await readFile(join(COURSE_DIR, file), 'utf8');

  let materials = 0;
  try {
    const sessionFiles = await readdir(join(SESSION_DIR, slug));
    for (const sf of sessionFiles) {
      const st = await readFile(join(SESSION_DIR, slug, sf), 'utf8');
      materials += (st.match(/^ {2}- label: /gm) ?? []).length;
    }
  } catch {
    /* 회차 폴더가 없으면 자료 0건 */
  }

  rows.push({
    slug,
    title: field(text, 'title') ?? slug,
    status: field(text, 'status') ?? '?',
    gated: field(text, 'gated') !== 'false',
    envKey: envKeyFor(slug),
    materials,
    hasLocal: known.has(envKeyFor(slug)),
  });
}

const STATUS = { upcoming: '예정', ongoing: '진행 중', completed: '종료' };
const line = '─'.repeat(74);

console.log('');
console.log('과정별 접근 코드 환경변수');
console.log(line);

for (const r of rows) {
  console.log('');
  console.log(`  ${r.title}`);
  console.log(`    상태        ${STATUS[r.status] ?? r.status} · 자료 ${r.materials}건${r.gated ? '' : ' · 코드 없이 공개(gated: false)'}`);
  console.log(`    슬러그      ${r.slug}`);
  console.log(`    환경변수    ${r.envKey}`);
  console.log(`    로컬 테스트 ${r.hasLocal ? '.dev.vars 에 있음' : '.dev.vars 에 없음'}`);

  if (!r.gated) continue;

  if (wantNew && !r.hasLocal) {
    console.log(`    새 코드     ${makeCode(r.slug)}   ← Cloudflare 와 .dev.vars 에 넣으세요`);
  } else {
    console.log(`    코드 만들기 npm run gen:code -- ${r.slug}`);
  }
}

console.log('');
console.log(line);
console.log('  운영 코드는 Cloudflare 대시보드 > 이 Worker > Settings > Variables and Secrets');
console.log('  에서만 확인·변경할 수 있습니다. 이 명령은 "어떤 이름을 써야 하는지"만 알려줍니다.');
console.log(line);
console.log('');
