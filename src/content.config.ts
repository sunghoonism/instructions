import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** 자료 1건 (pptx 원본 · PDF 미리보기 · 외부 링크) */
const material = z.object({
  label: z.string(),
  /** public/dl/ 아래 경로. 예: "2026-08-dc-it-infra/day1.pptx" */
  file: z.string().optional(),
  /** 웹 미리보기용 PDF. public/dl/ 아래 경로. */
  preview: z.string().optional(),
  /** kind: "link" 일 때 사용할 외부 주소 */
  href: z.string().optional(),
  kind: z.enum(['pptx', 'pdf', 'zip', 'code', 'link']).default('pptx'),
  size: z.string().optional(),
  note: z.string().optional(),
});

const courses = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/courses' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    /** 사업명 (예: 광주·전남 데이터센터 전문인력 양성) */
    program: z.string().optional(),
    /** 발주처 / 주관기관 */
    client: z.string().optional(),
    summary: z.string(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    mode: z.enum(['online', 'offline', 'hybrid']),
    /** ZOOM, 강의장명 등 */
    venue: z.string().optional(),
    timeRange: z.string().optional(),
    totalHours: z.number(),
    days: z.number(),
    audience: z.string().optional(),
    /** 보통은 비워 둡니다. 교육 기간으로 자동 계산돼요. 연기·취소 때만 직접 적습니다. */
    status: z.enum(['upcoming', 'ongoing', 'completed']).optional(),
    /** 회차를 '1일차'로 부를지 '모듈 1'로 부를지 */
    sessionUnit: z.enum(['day', 'module']).default('day'),
    tags: z.array(z.string()).default([]),
    /** 자료 다운로드에 접근 코드가 필요한지 */
    gated: z.boolean().default(true),
    draft: z.boolean().default(false),
  }),
});

const sessions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sessions' }),
  schema: z.object({
    course: reference('courses'),
    /** 회차 순서 (1일차 = 1, 모듈 1 = 1) */
    order: z.number(),
    title: z.string(),
    date: z.coerce.date().optional(),
    timeRange: z.string().optional(),
    hours: z.number(),
    summary: z.string().optional(),
    objectives: z.array(z.string()).default([]),
    outline: z
      .array(
        z.object({
          title: z.string(),
          items: z.array(z.string()).default([]),
        }),
      )
      .default([]),
    materials: z.array(material).default([]),
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    /** 같은 날 올린 글이 여럿일 때 읽는 순서 (작을수록 먼저). 하루 한 편이면 생략합니다. */
    order: z.number().optional(),
    course: reference('courses').optional(),
    session: reference('sessions').optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { courses, sessions, posts };
