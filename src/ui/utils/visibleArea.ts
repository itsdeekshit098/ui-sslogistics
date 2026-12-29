/**
 * The part of the screen the on-screen keyboard leaves, and where fixed things
 * are placed from, both on the scale of `getBoundingClientRect()`.
 *
 * With its keyboard up an iPhone may push the page up to show a field. Safari
 * does that by scrolling the window, so every rectangle moves, and an element
 * at `top: 0` is then above the screen. Chrome moves only what is seen and
 * leaves the rectangles alone. `offsetTop` alone cannot tell the two apart.
 */
export function visibleArea() {
  const layoutHeight = document.documentElement.clientHeight;
  const vv = window.visualViewport;
  if (!vv) return { top: 0, bottom: window.innerHeight, fixedTop: 0, fixedBottom: layoutHeight };
  const top = (vv.pageTop ?? window.scrollY + vv.offsetTop) - window.scrollY;
  const fixedTop = top - (vv.offsetTop ?? 0);
  return { top, bottom: top + vv.height, fixedTop, fixedBottom: fixedTop + layoutHeight };
}
