#!/usr/bin/env node
/**
 * 새 교육 과정 뼈대를 만듭니다.
 *
 *   npm run new:course -- --slug 2027-03-k8s-advanced --title "쿠버네티스 심화" --sessions 4
 *
 * 만들어지는 것
 *   src/content/courses/<slug>.md
 *   src/content/sessions/<slug>/01.md ... (개수만큼)
 *   public/dl/<slug>/            (자료를 넣을 폴더)
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};

const slug = opt('slug');
const title = opt('title', '새 교육 과정');
const sessionCount = Number(opt('sessions', '1'));
const unit = opt('unit', 'day'); // day | module

if (!slug || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error('사용법: npm run new:course -- --slug 2027-03-my-course --title "과정명" [--sessions 4] [--unit day|module]');
  console.error('  slug는 소문자·숫자·하이픈만 사용하세요. 연월로 시작하면 정렬이 깔끔합니다. (예: 2027-03-...)');
  process.exit(1);
}

const exists = async (p) => access(p).then(() => true, () => false);

const coursePath = join('src/content/courses', `${slug}.md`);
if (await exists(coursePath)) {
  console.error(`이미 존재하는 과정입니다: ${coursePath}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);

const courseFrontmatter = `---
title: ${title}
subtitle:
program:
client:
summary: 한 문단으로 과정을 소개합니다. 목록과 카드에 그대로 노출됩니다.
startDate: ${today}
endDate: ${today}
mode: online
venue: ZOOM 실시간 강의
timeRange: 19:00 ~ 22:00
totalHours: ${sessionCount * 3}
days: ${sessionCount}
audience:
status: upcoming
sessionUnit: ${unit}
tags: []
gated: true
---

## 이 과정에 대하여

과정의 배경과 목표를 씁니다.

## 다루는 범위

- 항목 1
- 항목 2

## 실습 환경 준비

- 준비물 1
`;

await writeFile(coursePath, courseFrontmatter, 'utf8');
console.log(`생성: ${coursePath}`);

await mkdir(join('src/content/sessions', slug), { recursive: true });

for (let i = 1; i <= sessionCount; i += 1) {
  const n = String(i).padStart(2, '0');
  const sessionPath = join('src/content/sessions', slug, `${n}.md`);
  const body = `---
course: ${slug}
order: ${i}
title: ${unit === 'module' ? `모듈 ${i}` : `${i}일차`} 제목
date:
timeRange: 19:00 ~ 22:00
hours: 3
summary: 이 회차에서 무엇을 다루는지 두세 문장으로 씁니다.
objectives:
  - 학습 목표 1
outline:
  - title: 대주제
    items:
      - 소주제 1
      - 소주제 2
materials: []
---

회차 소개 본문입니다.
`;
  await writeFile(sessionPath, body, 'utf8');
  console.log(`생성: ${sessionPath}`);
}

await mkdir(join('public/dl', slug), { recursive: true });
console.log(`생성: public/dl/${slug}/  ← 여기에 pptx를 넣고 npm run slides:pdf 를 실행하세요`);

const envKey = 'CODE_' + slug.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
const suggestion = `${slug.slice(0, 7).replace(/-/g, '')}-${randomBytes(4).toString('hex')}`;

console.log('');
console.log('─'.repeat(64));
console.log('Cloudflare 대시보드 > 이 Worker > Settings > Variables and Secrets 에 추가하세요:');
console.log(`  ${envKey} = ${suggestion}`);
console.log('');
console.log('이 값이 수강생에게 안내할 접근 코드입니다. 원하는 값으로 바꿔도 됩니다.');
console.log('─'.repeat(64));
