// Expanders (<details>) slide open and shut instead of snapping, so what sits below them glides rather than jumps.
// Browsers that can animate to height: auto do it in CSS (input.css, ::details-content); this covers the others
// (Safari, Firefox) by animating the <details> itself between its closed and open heights.
import { expanderDuration } from '../rz/expander.js';

const EASE = 'cubic-bezier(0.2, 0, 0, 1)';
const running = new WeakMap();

function slide(details, from, to, done) {
  running.get(details)?.cancel();
  details.style.overflow = 'clip';
  const anim = details.animate([{ height: `${from}px` }, { height: `${to}px` }], {
    duration: expanderDuration(Math.abs(to - from)),
    easing: EASE,
  });
  running.set(details, anim);
  const end = () => {
    running.delete(details);
    details.style.overflow = '';
  };
  anim.onfinish = () => { done?.(); end(); };
  anim.oncancel = end;
}

function closedHeight(details, summary) {
  const cs = getComputedStyle(details);
  return summary.getBoundingClientRect().height
    + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth)
    + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
}

function onClick(e) {
  const summary = e.target.closest('summary');
  const details = summary?.parentElement;
  if (!details || details.tagName !== 'DETAILS' || summary !== details.querySelector(':scope > summary')) return;
  if (e.target.closest('a, button, input, select, textarea, label') && summary.contains(e.target.closest('a, button, input, select, textarea, label'))) return;
  e.preventDefault();
  const from = details.getBoundingClientRect().height;
  if (details.open && !details.dataset.closing) {
    details.dataset.closing = '1';
    slide(details, from, closedHeight(details, summary), () => {
      details.open = false;
      delete details.dataset.closing;
    });
  } else {
    delete details.dataset.closing;
    details.open = true;
    running.get(details)?.cancel();
    slide(details, from, details.getBoundingClientRect().height);
  }
}

export function initExpanders() {
  if (window.CSS?.supports?.('interpolate-size', 'allow-keywords')) return;
  if (!('animate' in Element.prototype)) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('click', onClick);
}
