// The home page's collection rows (snippets/component.collection-rows.liquid): a scroll-snap track that swipes and
// scrolls on its own; this adds the two arrows and the progress bar, and hides both when the row fits.
import { rowState, pageStep } from '../rz/rows.js';

function setUp(row) {
  const track = row.querySelector('[data-rz-row-track]');
  const controls = row.querySelector('[data-rz-row-controls]');
  const thumb = row.querySelector('[data-rz-row-thumb]');
  const prev = row.querySelector('[data-rz-row-prev]');
  const next = row.querySelector('[data-rz-row-next]');
  if (!track || !controls) return;

  let frame = 0;
  const update = () => {
    frame = 0;
    const s = rowState(track);
    controls.hidden = s.fits;
    if (s.fits) return;
    thumb.style.width = s.fill * 100 + '%';
    thumb.style.transform = `translateX(${(s.offset / s.fill) * 100}%)`;
    prev.disabled = s.atStart;
    next.disabled = s.atEnd;
  };
  const soon = () => { if (!frame) frame = requestAnimationFrame(update); };

  const move = (dir) => {
    const slide = track.querySelector('[data-rz-row-slide]');
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: dir * pageStep({ clientWidth: track.clientWidth, slideWidth: slide ? slide.getBoundingClientRect().width : 0, gap }), behavior: 'smooth' });
  };
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', soon, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(soon).observe(track);
  else window.addEventListener('resize', soon);
  update();
}

export function initCollectionRows() {
  document.querySelectorAll('[data-rz-row]').forEach(setUp);
}
