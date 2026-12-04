// The catalogue page (snippets/rz-catalogue.liquid): rooms and needs pick in place, and the Browse panel.
// The server already rendered the address's pick; this keeps every control in step when the shopper picks another.
// The picked look comes from aria-current alone, so this only flips attributes, counts and text.
import { parseCatalogue, pickFromSearch, visibleFor, headFor, urlFor, countText } from '../rz/catalogue.js';
import { initCatalogueScroll } from './catalogue-scroll.js';

const PHONE = '(max-width: 1023px)';

function readJSON(id) {
  const el = document.getElementById(id);
  try { return el ? JSON.parse(el.textContent) : {}; } catch (e) { return {}; }
}

export function initCatalogue() {
  const root = document.querySelector('[data-rz-catalogue]');
  if (!root) return;
  const catEl = document.getElementById('rz-catalogue');
  const cat = parseCatalogue(catEl ? catEl.textContent : '');
  const S = readJSON('rz-catalogue-strings');
  const focus = root.getAttribute('data-rz-focus') || '';
  const baseUrl = root.getAttribute('data-rz-base-url') || location.pathname;
  // On a collection's or room's address "‹ All" is always there; on /collections only once a pick is on
  const offMain = !!(focus || root.getAttribute('data-rz-pick-initial'));
  const all = (sel) => Array.from(document.querySelectorAll(sel));

  let current = null;
  let applied = false;

  function apply(pickId) {
    const v = visibleFor(cat, pickId);
    current = v.pick;
    // Cards and sections
    // A card or section that comes back with a new pick fades in (not on the first draw)
    const reveal = (el, hide) => {
      const was = el.hidden;
      el.hidden = hide;
      if (applied && was && !hide) { el.classList.remove('rz-fade-in'); void el.offsetWidth; el.classList.add('rz-fade-in'); }
    };
    all('[data-rz-card]').forEach((li) => { reveal(li, !!v.handles && !v.handles.has(li.getAttribute('data-rz-card'))); });
    const shownBy = {};
    v.groups.forEach((g) => { shownBy[g.id] = g.shown; });
    all('[data-rz-group]').forEach((sec) => {
      const id = sec.getAttribute('data-rz-group');
      // "Other products" holds what no group does: it shows while any of its cards does
      reveal(sec, id === 'other' ? !sec.querySelector('[data-rz-card]:not([hidden])') : shownBy[id] === 0);
    });
    // Counts: numbers in the panel, chips and Browse; "4 colors" under each section title
    all('[data-rz-group-count]').forEach((el) => {
      const id = el.getAttribute('data-rz-group-count');
      if (!(id in shownBy)) return;
      const unit = el.getAttribute('data-rz-count-unit');
      el.textContent = unit ? countText(S, shownBy[id], unit) : String(shownBy[id]);
    });
    all('[data-rz-jump], [data-rz-group-link]').forEach((el) => {
      const id = el.getAttribute('data-rz-jump') || el.getAttribute('data-rz-group-link');
      if (shownBy[id] === 0) el.setAttribute('data-rz-empty', ''); else el.removeAttribute('data-rz-empty');
    });
    // Every control for the pick, wherever it is
    all('[data-rz-pick]').forEach((el) => {
      const id = el.getAttribute('data-rz-pick');
      const on = id === 'all' ? !v.pick : id === v.pick;
      if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
    });
    // The head, the result line and "nothing fits"
    const head = headFor(cat, S, v.pick, focus);
    const set = (sel, text) => all(sel).forEach((el) => { el.textContent = text; });
    set('[data-rz-head-title]', head.title);
    set('[data-rz-head-sub]', head.sub);
    all('[data-rz-head-count]').forEach((el) => { el.textContent = head.count; el.classList.toggle('hidden', !head.count); });
    all('[data-rz-show-all]').forEach((el) => el.classList.toggle('hidden', !v.pick));
    all('[data-rz-all-wrap]').forEach((el) => { el.hidden = !(offMain || v.pick); });
    const anyCard = all('[data-rz-card]').some((li) => !li.hidden);
    all('[data-rz-none]').forEach((el) => { el.hidden = !(v.pick && !anyCard); });
    applied = true;
  }

  function scrollToFirstGroup() {
    if (!window.matchMedia(PHONE).matches) return;
    const first = all('[data-rz-group]').find((s) => !s.hidden);
    if (!first) return;
    const header = document.getElementById('main-header');
    const bar = document.querySelector('[data-rz-bar]');
    let over = header ? header.getBoundingClientRect().height : 0;
    if (bar && !bar.hidden) over += bar.getBoundingClientRect().height;
    window.scrollTo({ top: first.getBoundingClientRect().top + window.scrollY - over - 8, behavior: 'smooth' });
  }

  function pick(id) {
    const next = !id || id === 'all' || id === current ? null : id;
    apply(next);
    try { history.replaceState(history.state, '', urlFor(cat, next, baseUrl)); } catch (e) { /* file:// or sandboxed */ }
    closeBrowse(false);
    scrollToFirstGroup();
  }

  const later = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn)); // after the drawer lets go of the page
  const closeMenu = () => { if (window.RZDrawer) window.RZDrawer.close('mobile-menu'); if (window.RZShopMenu) window.RZShopMenu.close(); };

  document.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return; // a new tab keeps its own address
    const allTile = e.target.closest && e.target.closest('[data-rz-all]');
    if (allTile && root.contains(allTile) && !offMain && current) { e.preventDefault(); pick(null); return; }
    const el = e.target.closest && e.target.closest('[data-rz-pick], [data-rz-menu-jump]');
    if (!el) return;
    const inMenu = !!el.closest('[data-rz-menu-picks]');
    if (!inMenu && !root.contains(el)) return;
    // The phone menu's collections jump to their section here, when it shows
    const jump = el.getAttribute('data-rz-menu-jump');
    if (jump) {
      const sec = document.getElementById(jump);
      if (!sec || sec.hidden) return; // let the link open the collection's page
      e.preventDefault();
      closeMenu();
      later(() => sec.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      return;
    }
    e.preventDefault();
    const id = el.getAttribute('data-rz-pick');
    if (inMenu) { closeMenu(); later(() => pick(id)); } else pick(id);
  });

  // ── Browse: hangs from whatever is above it (the bar while it shows, else the header), over a dim backdrop
  const panel = document.getElementById('rz-browse-panel');
  const backdrop = document.querySelector('[data-rz-browse-backdrop]');
  let opener = null;

  function place() {
    const bar = document.querySelector('[data-rz-bar]');
    const header = document.getElementById('main-header');
    const barRect = bar && !bar.hidden ? bar.getBoundingClientRect() : null;
    const anchor = barRect && barRect.bottom > 0 ? barRect.bottom : (header ? header.getBoundingClientRect().bottom : 0);
    const top = Math.max(0, anchor);
    panel.style.top = top + 'px';
    panel.style.maxHeight = Math.max(240, Math.min(window.innerHeight * 0.72, window.innerHeight - top - 16)) + 'px';
    if (backdrop) backdrop.style.top = top + 'px';
  }

  function openBrowse(btn) {
    if (!panel) return;
    opener = btn;
    place();
    panel.hidden = false;
    if (backdrop) backdrop.hidden = false;
    all('[data-rz-browse]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
    const close = panel.querySelector('[data-rz-browse-close]');
    if (close) close.focus();
  }

  function closeBrowse(returnFocus) {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    if (backdrop) backdrop.hidden = true;
    all('[data-rz-browse]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (returnFocus && opener) opener.focus();
  }

  all('[data-rz-browse]').forEach((btn) => btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (panel && !panel.hidden) closeBrowse(true); else openBrowse(btn);
  }));
  all('[data-rz-browse-close]').forEach((btn) => btn.addEventListener('click', () => closeBrowse(true)));
  if (backdrop) backdrop.addEventListener('click', () => closeBrowse(true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeBrowse(true); });
  document.addEventListener('click', (e) => {
    if (!panel || panel.hidden) return;
    if (panel.contains(e.target) || (e.target.closest && e.target.closest('[data-rz-browse]'))) return;
    closeBrowse(false);
  });
  // A collection link in Browse jumps to its section: close first so the page can scroll
  if (panel) panel.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-rz-jump]')) closeBrowse(false); });
  window.addEventListener('resize', () => { if (panel && !panel.hidden) place(); });

  // ── On load: ?pick= wins over the address's own pick; the address becomes the pick's own
  const fromSearch = pickFromSearch(location.search, cat);
  const initial = fromSearch || root.getAttribute('data-rz-pick-initial') || null;
  apply(initial);
  if (fromSearch) {
    try { history.replaceState(history.state, '', urlFor(cat, fromSearch, baseUrl) + location.hash); } catch (e) { /* ignore */ }
  }

  window.RZCatalogue = { pick: (id) => pick(id), current: () => current };
  initCatalogueScroll(root);
}
