/**
 * 마크다운 표를 가로 스크롤 컨테이너로 감쌉니다.
 *
 * 한글 본문은 `word-break: keep-all` 때문에 셀이 잘 줄바꿈되지 않아,
 * 열이 많은 표가 그대로 두면 페이지 전체를 가로로 넘치게 만듭니다.
 * 표만 자기 영역 안에서 스크롤되도록 감싸 두면 본문 레이아웃이 유지됩니다.
 */
export default function rehypeTableScroll() {
  return (tree) => {
    const walk = (node) => {
      if (!Array.isArray(node.children)) return;

      node.children = node.children.map((child) => {
        walk(child);
        if (child.type === 'element' && child.tagName === 'table') {
          return {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-scroll'] },
            children: [child],
          };
        }
        return child;
      });
    };

    walk(tree);
  };
}
