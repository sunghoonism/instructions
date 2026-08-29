#!/usr/bin/env node
/**
 * 일자별 강의 슬라이드 생성기.
 *
 *   node scripts/slides/build.mjs          # 전체
 *   node scripts/slides/build.mjs 1 2      # 특정 일차만
 *
 * 만들어지는 것
 *   public/dl/2026-09-dc-server-network/<파일명>.pptx
 *   docs/slides/2026-09-day<N>-목차.md      ← 장별 제목 + 도식 목록
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { outline, resetOutline, overflows, resetOverflows } from './theme.mjs';

const OUT_DIR = 'public/dl/2026-09-dc-server-network';
const DOC_DIR = 'docs/slides';

const DAYS = [1, 2, 3, 4, 5, 6, 7];

const wanted = process.argv.slice(2).map(Number).filter((n) => DAYS.includes(n));
const targets = wanted.length ? wanted : DAYS;

await mkdir(OUT_DIR, { recursive: true });
await mkdir(DOC_DIR, { recursive: true });

const KIND_ORDER = { 표지: 0, 목차: 1, '장 구분': 2, 본문: 3, 강조: 4, 마무리: 5 };

function toMarkdown(day, meta, rows) {
  const counts = rows.reduce((acc, r) => {
    acc[r.kind] = (acc[r.kind] ?? 0) + 1;
    return acc;
  }, {});
  const summary = Object.entries(counts)
    .sort((a, b) => (KIND_ORDER[a[0]] ?? 9) - (KIND_ORDER[b[0]] ?? 9))
    .map(([k, v]) => `${k} ${v}`)
    .join(' · ');

  const lines = [
    `# ${day}일차 슬라이드 목차`,
    '',
    `- **과정** 데이터센터 서버·네트워크 엔지니어 기초 과정`,
    `- **일자** ${meta.date}`,
    `- **주제** ${meta.title}`,
    `- **분량** 총 ${rows.length}장 (${summary})`,
    `- **원본 노트** \`src/content/posts/2026-09-day${day}-*.md\``,
    '',
    '> 이 문서는 `scripts/slides/day' + day + '.mjs` 에서 자동으로 생성됩니다.',
    '> 슬라이드를 고치면 이 목차도 함께 갱신됩니다.',
    '',
    '| # | 유형 | 제목 | 도식 · 시각 요소 |',
    '| ---: | --- | --- | --- |',
    ...rows.map(
      (r) => `| ${r.no} | ${r.kind} | ${r.title.replace(/\n/g, ' ')} | ${r.visual.replace(/\n/g, ' ')} |`,
    ),
    '',
  ];
  return lines.join('\n');
}

const results = [];

const allOverflows = [];

for (const day of targets) {
  resetOutline();
  resetOverflows();
  const mod = await import(`./day${day}.mjs`);
  const pres = mod.build();
  const rows = outline.map((r) => ({ ...r }));

  const path = join(OUT_DIR, mod.meta.file);
  await pres.writeFile({ fileName: path });
  await writeFile(join(DOC_DIR, `2026-09-day${day}-목차.md`), toMarkdown(day, mod.meta, rows), 'utf8');

  allOverflows.push(...overflows.map((o) => ({ day, ...o })));
  results.push({ day, slides: rows.length, file: mod.meta.file });
  console.log(`${day}일차  ${String(rows.length).padStart(3)}장  →  ${path}`);
}

if (allOverflows.length) {
  console.log('');
  console.log('아래 여백을 넘는 요소:');
  for (const o of allOverflows) {
    console.log(`  ${o.day}일차 ${String(o.slide).padStart(3)}p  ${o.what.padEnd(6)} 하단 ${o.bottom}"  — ${o.title}`);
  }
}

const total = results.reduce((n, r) => n + r.slides, 0);
console.log('─'.repeat(64));
console.log(`총 ${results.length}개 덱 / ${total}장 (평균 ${(total / results.length).toFixed(1)}장)`);
