// The home page's collection rows: where a scrolled row stands, for its arrows and progress bar.

// fits: everything is in view (no controls). atStart/atEnd: grey the arrow that can't move. fill and offset: the
// progress bar's thumb, as fractions of the whole row (the part in view, and how far along it starts).
export function rowState({ scrollLeft, clientWidth, scrollWidth }) {
  const max = Math.max(0, scrollWidth - clientWidth);
  const fits = max <= 1;
  return {
    fits,
    atStart: scrollLeft <= 1,
    atEnd: scrollLeft >= max - 1,
    fill: fits ? 1 : clientWidth / scrollWidth,
    offset: fits ? 0 : Math.min(scrollLeft, max) / scrollWidth,
  };
}

// How far an arrow scrolls: the whole slides that are in view, never less than one.
export function pageStep({ clientWidth, slideWidth, gap }) {
  if (!slideWidth) return 0;
  const per = slideWidth + gap;
  return Math.max(1, Math.floor((clientWidth + gap) / per)) * per;
}
