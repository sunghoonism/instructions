/**
 * 강의 슬라이드 공용 테마 · 레이아웃 헬퍼.
 *
 * 2026년 8월 자료(13.33 × 7.5 인치, 네이비/블루, KoPub돋움체)와 톤을 맞췄습니다.
 * 모든 도식은 이미지가 아니라 파워포인트 네이티브 도형으로 그리므로
 * 열어서 색·글자·위치를 그대로 편집할 수 있습니다.
 */
import PptxGenJS from 'pptxgenjs';

/* ── 색 ───────────────────────────────────────────── */
export const C = {
  navy: '07254D',
  navyDeep: '041A38',
  blue: '0082D2',
  blueMid: '006FB4',
  blueSoft: 'E6F2FB',
  blueLine: 'AED6EF',
  ink: '1B1C1D',
  gray: '5B6673',
  grayLt: '939DAA',
  bg: 'F4F7FA',
  line: 'D8E1EA',
  white: 'FFFFFF',
  amber: 'B57415',
  amberSoft: 'FBF0DC',
  red: 'B03A2E',
  redSoft: 'FBEAE7',
  green: '1E7A55',
  greenSoft: 'E3F3EC',
};

/* ── 글꼴 ─────────────────────────────────────────── */
export const F = {
  head: 'KoPub돋움체 Bold',
  body: 'KoPub돋움체 Medium',
  light: 'KoPub돋움체 Light',
  mono: 'Consolas',
};

/* ── 판형 기준 좌표 (inch) ────────────────────────── */
export const L = {
  W: 13.333,
  H: 7.5,
  ml: 0.78, // 좌측 여백
  mr: 0.78,
  get cw() {
    return this.W - this.ml - this.mr;
  }, // 본문 너비 11.77
  kickerY: 0.52,
  titleY: 0.84,
  bodyY: 1.78, // 본문 시작
  bodyBottom: 6.95,
  get bodyH() {
    return this.bodyBottom - this.bodyY;
  },
};

/* ── 슬라이드 목차 기록 ───────────────────────────
 * 덱을 만드는 코드가 곧 목차의 원본이 되도록, 슬라이드를 만들 때마다
 * 제목과 시각 요소를 기록해 둡니다. build.mjs 가 이걸 마크다운으로 뽑습니다. */
export const outline = [];
export function resetOutline() {
  outline.length = 0;
}
function record(kind, title, visual) {
  outline.push({ no: outline.length + 1, kind, title, visual: visual ?? '—' });
}

/* 아래 여백(푸터·쪽번호 자리)을 침범하는 요소를 잡아냅니다. */
export const overflows = [];
export function resetOverflows() {
  overflows.length = 0;
}
/** 요소의 아래 끝이 안전선을 넘으면 기록 */
function checkBottom(what, bottom) {
  const SAFE = 6.98; // 푸터는 y=7.0 부터
  if (bottom > SAFE) {
    overflows.push({
      slide: outline.length,
      title: outline[outline.length - 1]?.title ?? '?',
      what,
      bottom: Number(bottom.toFixed(2)),
    });
  }
  return bottom;
}

/* ── 덱 생성 ──────────────────────────────────────── */
export function createDeck({ title, subject, author = '조성훈' }) {
  const pres = new PptxGenJS();
  pres.layout = 'LAYOUT_WIDE';
  pres.title = title;
  pres.subject = subject ?? title;
  pres.author = author;
  pres.company = '';

  pres.defineSlideMaster({
    title: 'LIGHT',
    background: { color: C.white },
    slideNumber: {
      x: L.W - L.mr - 0.5,
      y: L.H - 0.5,
      w: 0.5,
      h: 0.3,
      align: 'right',
      fontFace: F.body,
      fontSize: 10,
      color: C.grayLt,
    },
  });

  pres.defineSlideMaster({
    title: 'DARK',
    background: { color: C.navy },
  });

  return pres;
}

/* ── 내부 유틸 ────────────────────────────────────── */
const txt = (slide, text, opts) =>
  slide.addText(text, { isTextBox: true, margin: 0, fontFace: F.body, color: C.ink, ...opts });

/** 하단 러닝 푸터 (과정명) */
function footer(slide, label) {
  if (!label) return;
  txt(slide, label, {
    x: L.ml,
    y: L.H - 0.5,
    w: 6,
    h: 0.3,
    fontSize: 10,
    color: C.grayLt,
    valign: 'middle',
  });
}

/* ── 슬라이드 유형 ────────────────────────────────── */

/** 표지 */
export function titleSlide(pres, { course, title, subtitle, date, day }) {
  record('표지', title, '네이비 배경, 배경 원 도형');
  const s = pres.addSlide({ masterName: 'DARK' });

  // 배경 장식 — 큰 원 두 개 (은은한 톤차)
  s.addShape(pres.ShapeType.ellipse, {
    x: 9.6, y: -1.9, w: 6.2, h: 6.2,
    fill: { color: C.navyDeep }, line: { color: C.navyDeep },
  });
  s.addShape(pres.ShapeType.ellipse, {
    x: 11.2, y: 3.6, w: 4.4, h: 4.4,
    fill: { color: C.blueMid, transparency: 82 }, line: { type: 'none' },
  });

  txt(s, course, {
    x: L.ml, y: 1.42, w: 9.6, h: 0.4,
    fontSize: 15, color: C.blue, fontFace: F.body, charSpacing: 1,
  });
  if (day) {
    txt(s, day, {
      x: L.ml, y: 1.95, w: 9.6, h: 0.5,
      fontSize: 20, color: C.white, fontFace: F.head,
    });
  }
  txt(s, title, {
    x: L.ml, y: day ? 2.5 : 2.2, w: 10.2, h: 1.5,
    fontSize: 40, color: C.white, fontFace: F.head, lineSpacingMultiple: 1.2,
  });
  if (subtitle) {
    txt(s, subtitle, {
      x: L.ml, y: day ? 4.05 : 3.8, w: 9.8, h: 0.9,
      fontSize: 17, color: 'BFD4E8', fontFace: F.light, lineSpacingMultiple: 1.35,
    });
  }

  s.addShape(pres.ShapeType.line, {
    x: L.ml, y: 5.35, w: 1.6, h: 0,
    line: { color: C.blue, width: 3 },
  });
  txt(s, date, {
    x: L.ml, y: 5.55, w: 8, h: 0.4,
    fontSize: 14, color: '9FB6CE',
  });
  return s;
}

/** 목차 */
export function agendaSlide(pres, { chapters, footerLabel }) {
  record('목차', '오늘 다루는 것', `번호 배지 ${chapters.length}개 목록`);
  const s = pres.addSlide({ masterName: 'LIGHT' });
  txt(s, 'CONTENTS', {
    x: L.ml, y: L.kickerY, w: 6, h: 0.35,
    fontSize: 13, color: C.blue, fontFace: F.head, charSpacing: 2,
  });
  txt(s, '오늘 다루는 것', {
    x: L.ml, y: L.titleY, w: 9, h: 0.6,
    fontSize: 30, color: C.navy, fontFace: F.head,
  });

  const cols = chapters.length > 5 ? 2 : 1;
  const perCol = Math.ceil(chapters.length / cols);
  const colW = cols === 2 ? (L.cw - 0.6) / 2 : L.cw * 0.78;
  const rowH = Math.min(0.86, (L.bodyH - 0.2) / perCol);

  chapters.forEach((ch, i) => {
    const col = Math.floor(i / perCol);
    const row = i % perCol;
    const x = L.ml + col * (colW + 0.6);
    const y = L.bodyY + row * rowH;

    s.addShape(pres.ShapeType.roundRect, {
      x, y: y + 0.04, w: 0.46, h: 0.46, rectRadius: 0.1,
      fill: { color: C.blueSoft }, line: { type: 'none' },
    });
    txt(s, String(i + 1).padStart(2, '0'), {
      x, y: y + 0.04, w: 0.46, h: 0.46,
      fontSize: 13, color: C.blueMid, fontFace: F.head, align: 'center', valign: 'middle',
    });
    txt(s, ch.title, {
      x: x + 0.62, y: y + 0.02, w: colW - 0.62, h: 0.32,
      fontSize: 17, color: C.navy, fontFace: F.head, valign: 'middle',
    });
    if (ch.desc) {
      txt(s, ch.desc, {
        x: x + 0.62, y: y + 0.33, w: colW - 0.62, h: 0.3,
        fontSize: 12.5, color: C.gray, valign: 'middle',
      });
    }
  });

  footer(s, footerLabel);
  return s;
}

/** 장(章) 구분 */
export function divider(pres, { no, title, desc, items }) {
  record('장 구분', `${String(no).padStart(2, '0')}. ${title}`, '큰 숫자 + 네이비 배경');
  const s = pres.addSlide({ masterName: 'DARK' });

  s.addShape(pres.ShapeType.ellipse, {
    x: 10.3, y: 4.1, w: 5.0, h: 5.0,
    fill: { color: C.blueMid, transparency: 84 }, line: { type: 'none' },
  });

  txt(s, String(no).padStart(2, '0'), {
    x: L.ml, y: 1.9, w: 3, h: 1.5,
    fontSize: 84, color: '1B4E80', fontFace: F.head,
  });
  txt(s, title, {
    x: L.ml, y: 3.28, w: 10, h: 0.8,
    fontSize: 34, color: C.white, fontFace: F.head,
  });
  if (desc) {
    txt(s, desc, {
      x: L.ml, y: 4.12, w: 9.4, h: 0.6,
      fontSize: 16, color: '9FB6CE', fontFace: F.light,
    });
  }
  if (items?.length) {
    txt(
      s,
      items.map((t, i) => ({
        text: t,
        options: { bullet: { code: '2022' }, breakLine: i !== items.length - 1 },
      })),
      {
        x: L.ml + 0.08, y: 4.85, w: 9.4, h: 1.4,
        fontSize: 14, color: 'C4D6E8', paraSpaceAfter: 6,
      },
    );
  }
  return s;
}

/**
 * 본문 슬라이드 껍데기.
 * 반환된 slide 에 도형·표·글을 얹으면 됩니다.
 */
export function content(pres, { kicker, title, footerLabel, lead, visual }) {
  record('본문', title, visual);
  const s = pres.addSlide({ masterName: 'LIGHT' });
  if (kicker) {
    txt(s, kicker, {
      x: L.ml, y: L.kickerY, w: 9, h: 0.32,
      fontSize: 12.5, color: C.blue, fontFace: F.head, charSpacing: 1.4, valign: 'middle',
    });
  }
  txt(s, title, {
    x: L.ml, y: L.titleY, w: L.cw, h: 0.66,
    fontSize: 26, color: C.navy, fontFace: F.head, valign: 'middle',
  });
  if (lead) {
    txt(s, lead, {
      x: L.ml, y: 1.5, w: L.cw, h: 0.44,
      fontSize: 14.5, color: C.gray, lineSpacingMultiple: 1.25,
    });
  }
  footer(s, footerLabel);
  s._top = lead ? 2.08 : L.bodyY;
  return s;
}

/** 불릿 목록 */
export function bullets(slide, items, opts = {}) {
  const {
    x = L.ml, y = L.bodyY, w = L.cw, h = 4.6,
    size = 17, color = C.ink, gap = 10, indentSize = 15,
  } = opts;

  const runs = items.map((it, i) => {
    const isSub = typeof it === 'object' && it.sub;
    const text = typeof it === 'string' ? it : it.text;
    const bold = typeof it === 'object' && it.bold;
    return {
      text,
      options: {
        bullet: { code: isSub ? '25E6' : '2022', indent: isSub ? 32 : 16 },
        indentLevel: isSub ? 1 : 0,
        fontSize: isSub ? indentSize : size,
        color: isSub ? C.gray : color,
        bold: !!bold,
        fontFace: bold ? F.head : F.body,
        breakLine: i !== items.length - 1,
        paraSpaceAfter: gap,
      },
    };
  });

  slide.addText(runs, {
    isTextBox: true, x, y, w, h,
    margin: 0, fontFace: F.body, lineSpacingMultiple: 1.28, valign: 'top',
  });
  return slide;
}

/** 표 */
export function table(slide, { head, rows, x = L.ml, y = L.bodyY, w = L.cw, colW, fontSize = 14.5, rowH }) {
  const header = head.map((t) => ({
    text: t,
    options: {
      bold: true, color: C.white, fill: { color: C.navy },
      fontFace: F.head, fontSize: fontSize + 0.5, align: 'left', valign: 'middle',
    },
  }));

  const body = rows.map((r, ri) =>
    r.map((cell, ci) => {
      const isObj = cell && typeof cell === 'object';
      const text = isObj ? cell.text : String(cell);
      return {
        text,
        options: {
          color: ci === 0 ? C.navy : C.ink,
          bold: ci === 0,
          fontFace: ci === 0 ? F.head : F.body,
          fill: { color: ri % 2 ? C.bg : C.white },
          fontSize,
          valign: 'middle',
          ...(isObj ? cell.options : {}),
        },
      };
    }),
  );

  slide.addTable([header, ...body], {
    x, y, w,
    colW,
    rowH: rowH ?? 0.42,
    border: { type: 'solid', color: C.line, pt: 0.75 },
    fontFace: F.body,
    autoPage: false,
  });
  checkBottom('table', y + (rowH ?? 0.42) * (rows.length + 1));
  return slide;
}

/** 코드 블록 */
export function code(slide, { lines, x = L.ml, y = L.bodyY, w = L.cw, h, fontSize = 14, caption }) {
  const body = Array.isArray(lines) ? lines.join('\n') : lines;
  const height = h ?? Math.max(0.6, body.split('\n').length * (fontSize / 72) * 1.62 + 0.42);

  slide.addShape('roundRect', {
    x, y, w, h: height, rectRadius: 0.06,
    fill: { color: '10233C' }, line: { type: 'none' },
  });
  slide.addText(body, {
    isTextBox: true,
    x: x + 0.22, y: y + 0.16, w: w - 0.44, h: height - 0.32,
    fontFace: F.mono, fontSize, color: 'DCE8F5',
    lineSpacingMultiple: 1.3, valign: 'top', margin: 0,
  });
  if (caption) {
    slide.addText(caption, {
      isTextBox: true,
      x, y: y + height + 0.08, w, h: 0.28,
      fontFace: F.body, fontSize: 12, color: C.gray, margin: 0,
    });
  }
  return checkBottom('code', y + height + (caption ? 0.36 : 0));
}

/** 강조 문장 슬라이드 (한 문장만) */
export function callout(pres, { kicker, text, sub, footerLabel, visual }) {
  record('강조', text.split('\n').join(' '), visual ?? '한 문장 강조, 연회색 배경');
  const s = pres.addSlide({ masterName: 'LIGHT' });
  s.addShape(pres.ShapeType.rect, {
    x: 0, y: 0, w: L.W, h: L.H,
    fill: { color: C.bg }, line: { type: 'none' },
  });
  if (kicker) {
    txt(s, kicker, {
      x: L.ml, y: 2.05, w: 10, h: 0.34,
      fontSize: 13, color: C.blue, fontFace: F.head, charSpacing: 1.4,
    });
  }
  s.addShape(pres.ShapeType.line, {
    x: L.ml, y: 2.62, w: 1.3, h: 0,
    line: { color: C.blue, width: 3 },
  });
  txt(s, text, {
    x: L.ml, y: 2.85, w: 11.2, h: 1.7,
    fontSize: 30, color: C.navy, fontFace: F.head, lineSpacingMultiple: 1.28,
  });
  if (sub) {
    txt(s, sub, {
      x: L.ml, y: 4.62, w: 10.6, h: 1.0,
      fontSize: 16, color: C.gray, lineSpacingMultiple: 1.35,
    });
  }
  footer(s, footerLabel);
  return s;
}

/** 주의/메모 박스 */
export function note(slide, { x = L.ml, y, w = L.cw, text, tone = 'amber', label }) {
  const map = {
    amber: [C.amberSoft, C.amber, label ?? '주의'],
    blue: [C.blueSoft, C.blueMid, label ?? '메모'],
    red: [C.redSoft, C.red, label ?? '위험'],
    green: [C.greenSoft, C.green, label ?? '요점'],
  };
  const [bg, fg, tag] = map[tone];
  const lines = Math.ceil(text.length / 62);
  const h = Math.max(0.62, 0.34 + lines * 0.27);

  slide.addShape('roundRect', {
    x, y, w, h, rectRadius: 0.05,
    fill: { color: bg }, line: { type: 'none' },
  });
  slide.addText(tag, {
    isTextBox: true, x: x + 0.22, y, w: 0.9, h,
    fontFace: F.head, fontSize: 11.5, color: fg, valign: 'middle', margin: 0,
  });
  slide.addText(text, {
    isTextBox: true, x: x + 1.12, y, w: w - 1.34, h,
    fontFace: F.body, fontSize: 13.5, color: C.ink,
    lineSpacingMultiple: 1.28, valign: 'middle', margin: 0,
  });
  return checkBottom('note', y + h);
}

/* ── 도식 헬퍼 ────────────────────────────────────── */

/** 사각 박스 하나 */
export function box(slide, { x, y, w, h, text, sub, fill = C.white, border = C.line, color = C.navy, size = 14, bold = true, round = true, align = 'center' }) {
  slide.addShape(round ? 'roundRect' : 'rect', {
    x, y, w, h,
    ...(round ? { rectRadius: 0.06 } : {}),
    fill: { color: fill },
    line: border ? { color: border, width: 1 } : { type: 'none' },
  });
  if (sub) {
    slide.addText(text, {
      isTextBox: true, x: x + 0.08, y: y + h / 2 - 0.32, w: w - 0.16, h: 0.3,
      fontFace: bold ? F.head : F.body, fontSize: size, color, align, valign: 'middle', margin: 0,
    });
    slide.addText(sub, {
      isTextBox: true, x: x + 0.08, y: y + h / 2 - 0.02, w: w - 0.16, h: 0.32,
      fontFace: F.body, fontSize: size - 3, color: C.gray, align, valign: 'middle', margin: 0,
    });
  } else {
    slide.addText(text, {
      isTextBox: true, x: x + 0.08, y, w: w - 0.16, h,
      fontFace: bold ? F.head : F.body, fontSize: size, color, align, valign: 'middle', margin: 0,
    });
  }
}

/**
 * 두 점을 잇는 선. pptxgenjs 는 음수 w/h 를 그대로 EMU 로 쓰기 때문에
 * PowerPoint 가 파일을 거부합니다. 항상 좌상단 기준으로 정규화하고
 * 방향은 flipH/flipV 로 표현합니다.
 */
export function connect(slide, x1, y1, x2, y2, opts = {}) {
  const { color = C.blueLine, width = 1.25, dash, arrow: withArrow = false } = opts;
  slide.addShape('line', {
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    w: Math.abs(x2 - x1),
    h: Math.abs(y2 - y1),
    flipH: x2 < x1,
    flipV: y2 < y1,
    line: {
      color,
      width,
      ...(dash ? { dashType: dash } : {}),
      ...(withArrow ? { endArrowType: 'triangle' } : {}),
    },
  });
}

/** 화살표 (오른쪽/아래) */
export function arrow(slide, { x, y, len = 0.5, dir = 'right', color = C.blueMid, width = 1.75, label }) {
  const isH = dir === 'right' || dir === 'left';
  slide.addShape('line', {
    x, y,
    w: isH ? len : 0,
    h: isH ? 0 : len,
    line: {
      color, width,
      endArrowType: dir === 'right' || dir === 'down' ? 'triangle' : 'none',
      beginArrowType: dir === 'left' || dir === 'up' ? 'triangle' : 'none',
    },
  });
  if (label) {
    slide.addText(label, {
      isTextBox: true,
      x: isH ? x - 0.1 : x + 0.12,
      y: isH ? y - 0.36 : y + len / 2 - 0.16,
      w: isH ? len + 0.2 : 1.9,
      h: 0.3,
      fontFace: F.body, fontSize: 11.5, color: C.gray,
      align: isH ? 'center' : 'left', valign: 'middle', margin: 0,
    });
  }
}

/**
 * 계층 스택 도식 (아래에서 위로 쌓인 구조).
 * layers: [{ label, fill, color, h }] — 배열 첫 항목이 맨 위
 */
export function layerStack(slide, { x, y, w, layers, hEach = 0.44, gap = 0.06, title }) {
  let cy = y;
  if (title) {
    slide.addText(title, {
      isTextBox: true, x, y: cy, w, h: 0.3,
      fontFace: F.head, fontSize: 13, color: C.navy, align: 'center', margin: 0,
    });
    cy += 0.38;
  }
  layers.forEach((ly) => {
    const h = ly.h ?? hEach;
    slide.addShape('rect', {
      x, y: cy, w, h,
      fill: { color: ly.fill ?? C.white },
      line: { color: ly.border ?? C.line, width: 1 },
    });
    slide.addText(ly.label, {
      isTextBox: true, x: x + 0.08, y: cy, w: w - 0.16, h,
      fontFace: ly.bold === false ? F.body : F.head,
      fontSize: ly.size ?? 12.5,
      color: ly.color ?? C.navy,
      align: 'center', valign: 'middle', margin: 0,
    });
    cy += h + gap;
  });
  return cy;
}

/** 가로 흐름도 (박스 → 박스 → 박스) */
export function flow(slide, { x, y, w, h = 0.66, items, gap = 0.42, fill = C.blueSoft, color = C.navy, size = 13 }) {
  const bw = (w - gap * (items.length - 1)) / items.length;
  items.forEach((it, i) => {
    const bx = x + i * (bw + gap);
    const label = typeof it === 'string' ? it : it.text;
    const sub = typeof it === 'object' ? it.sub : undefined;
    box(slide, {
      x: bx, y, w: bw, h,
      text: label, sub,
      fill: (typeof it === 'object' && it.fill) || fill,
      border: C.blueLine, color, size,
    });
    if (i < items.length - 1) {
      arrow(slide, { x: bx + bw + 0.08, y: y + h / 2, len: gap - 0.16, dir: 'right' });
    }
  });
  return y + h;
}

/** 마무리 */
export function closing(pres, { course, message = '감사합니다', sub }) {
  record('마무리', message, '네이비 배경');
  const s = pres.addSlide({ masterName: 'DARK' });
  s.addShape(pres.ShapeType.ellipse, {
    x: 9.9, y: -1.6, w: 5.6, h: 5.6,
    fill: { color: C.navyDeep }, line: { type: 'none' },
  });
  txt(s, course, {
    x: L.ml, y: 2.85, w: 9.6, h: 0.4,
    fontSize: 15, color: C.blue,
  });
  txt(s, message, {
    x: L.ml, y: 3.3, w: 9.6, h: 0.9,
    fontSize: 40, color: C.white, fontFace: F.head,
  });
  if (sub) {
    txt(s, sub, {
      x: L.ml, y: 4.35, w: 9.6, h: 0.5,
      fontSize: 15, color: '9FB6CE', fontFace: F.light,
    });
  }
  return s;
}

/** 발표자 노트 */
export function speak(slide, text) {
  slide.addNotes(text);
  return slide;
}
