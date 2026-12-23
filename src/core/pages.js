/** Indexes of the pages within one screen above or below the visible area. */
export function pagesNear(pages, scrollTop, viewHeight) {
  const from = scrollTop - viewHeight;
  const to = scrollTop + 2 * viewHeight;
  return pages.reduce(
    (near, { top, height }, index) => (top < to && top + height > from ? near.concat(index) : near),
    [],
  );
}
