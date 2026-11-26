
window.addEventListener('DOMContentLoaded', (event) => {
    initPartnerScroll();
});

function initPartnerScroll() {
    const el = document.querySelector('[data-rz-partner-scroll]');
    if (!el) return;

    // Only active on mobile (below lg breakpoint)
    const mql = window.matchMedia('(max-width: 1023px)');
    if (!mql.matches) return;

    const scrollWidth = el.scrollWidth - el.clientWidth;
    if (scrollWidth <= 0) return;

    function onScroll() {
        const rect = el.getBoundingClientRect();
        const viewH = window.innerHeight;
        // Map from when the element enters the viewport to when it exits
        const start = viewH;        // element top hits viewport bottom
        const end = -rect.height;   // element bottom exits viewport top
        const progress = Math.min(Math.max((start - rect.top) / (start - end), 0), 1);
        el.scrollLeft = progress * scrollWidth;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}
