import { initAddCartAction, initCharityDonation, formatMoney, syncCartUI, setBtnState } from "./lib";
import { updateCartCount } from "./lib";
import { initAnalytics, trackViewCart } from "./analytics";
import { initMeasuring } from "./rz-ui/measure-drawer";
import { initYourWindows } from "./rz-ui/your-windows";
import { initCartWindows } from "./rz-ui/cart-windows";
import { initCardPrices } from "./rz-ui/card-prices";
import { initUnitSwitches } from "./rz-ui/unit-switch";
import { initInstallOptin } from "./rz-ui/install-optin";
import { initMeasurePage } from "./rz-ui/measure-page";
import { initInstallPage } from "./rz-ui/install-page";
import { initCatalogue } from "./rz-ui/catalogue";
import { initBuyBar } from "./rz-ui/buy-bar";
import { initItemPage } from "./rz-ui/item-page";
import { initCollectionRows } from "./rz-ui/collection-rows";
import { initExpanders } from "./rz-ui/expanders";
import { initShopMenu } from "./rz-ui/shop-menu";
import { store } from "./rz-ui/measure-drawer";
import { busy, ICON_SPIN } from "./rz-ui/busy";

// Forms that leave the page (newsletter, contact, the cart's update and checkout) and the drawer's checkout link: the
// button turns into a ring while the next page loads. Coming back with the Back button puts it right again.
document.addEventListener('submit', (e) => {
    const btn = e.submitter;
    if (!btn || btn.tagName !== 'BUTTON') return;
    setTimeout(() => { if (!e.defaultPrevented) busy(btn, true); }, 0);
});
document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-checkout-button]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.hasAttribute('aria-busy')) return;
    a.setAttribute('aria-busy', 'true');
    a.insertAdjacentHTML('afterbegin', `<span class="inline-flex align-[-2px] mr-2" data-busy-ring>${ICON_SPIN}</span>`);
});
window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    document.querySelectorAll('button[aria-busy="true"]').forEach((b) => busy(b, false));
    document.querySelectorAll('a[data-checkout-button][aria-busy]').forEach((a) => {
        a.removeAttribute('aria-busy');
        a.querySelectorAll('[data-busy-ring]').forEach((r) => r.remove());
    });
});

function safely(init) {
    try { init(); } catch (e) { console.error(e); }
}

window.addEventListener('DOMContentLoaded', (event) => {
    initHeaderHeight();
    initSecurePopover();
    initCharityInfoPopover();
    // The windows features start one by one, so a failure in one never stops the cart or Add to cart.
    safely(initCartWindows); // before initCart, which renders the cart
    initCart();
    initProductHover();
    initDrawers();
    safely(initMeasuring);
    safely(initYourWindows);
    safely(initCardPrices);
    safely(initUnitSwitches);
    safely(() => initInstallOptin(document.querySelector('[data-install-optin]'), store));
    safely(initMeasurePage);
    safely(initInstallPage);
    safely(initCatalogue);
    safely(initCollectionRows);
    safely(initExpanders);
    safely(initShopMenu);
    safely(initBuyBar); // after initYourWindows: it reads RZYourWindows' first state
    safely(initItemPage); // after initBuyBar: its first state reaches the bar (sold out, the variant's price)
    initAddCartAction();
    initCharityDonation();
    initAnalytics();
});

// Keeps the CSS variable --rz-header-h equal to the sticky header's real height
// (announcement bar + nav), so sticky offsets and full-height bands use one value. Unrounded: a rounded-down
// value leaves a sliver of the page showing between the header and whatever sits under it.
function initHeaderHeight() {
    const header = document.getElementById('main-header')
    if (!header) return
    const root = document.documentElement
    const update = () => root.style.setProperty('--rz-header-h', header.getBoundingClientRect().height + 'px')
    update()
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(header)
}

function initProductHover() {
    const hoverElements = document.querySelectorAll('[data-rz-product-hover]')
    if (!hoverElements.length) return

    // A card's second photo is hidden until hovered, so "lazy" would never fetch it and the first hover shows
    // nothing: once the card is near the screen, the photo loads in the background.
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => entries.forEach((en) => {
            if (!en.isIntersecting) return
            io.unobserve(en.target)
            const img = en.target.querySelector('[data-rz-product-hover-action] img')
            if (img) img.loading = 'eager'
        }), { rootMargin: '200px' })
        hoverElements.forEach((el) => io.observe(el))
    }

    hoverElements.forEach((element) => {
        element.addEventListener('mouseenter', (e) => {
            const containerEl = e.currentTarget.querySelector('[data-rz-product-container]') // this card's own photos: a product can show twice on a page
            const primaryEl = e.currentTarget.querySelector('[data-rz-product-primary]')
            const hoverEl = e.currentTarget.querySelector('[data-rz-product-hover-action]')
            if (!primaryEl || !hoverEl || !containerEl) return
            const startH = containerEl.offsetHeight
            containerEl.style.height = startH + 'px'
            primaryEl.classList.add('hidden')
            hoverEl.classList.remove('hidden')
            hoverEl.classList.add('rz-fade-in')
            containerEl.style.height = 'auto'
            const endH = containerEl.offsetHeight
            containerEl.style.height = startH + 'px'
            requestAnimationFrame(() => { containerEl.style.height = endH + 'px' })
            const onEnd = () => { containerEl.style.height = ''; containerEl.removeEventListener('transitionend', onEnd) }
            containerEl.addEventListener('transitionend', onEnd)
        })
        element.addEventListener('mouseleave', (e) => {
            const containerEl = e.currentTarget.querySelector('[data-rz-product-container]') // this card's own photos: a product can show twice on a page
            const primaryEl = e.currentTarget.querySelector('[data-rz-product-primary]')
            const hoverEl = e.currentTarget.querySelector('[data-rz-product-hover-action]')
            if (!primaryEl || !hoverEl || !containerEl) return
            const startH = containerEl.offsetHeight
            containerEl.style.height = startH + 'px'
            hoverEl.classList.add('hidden')
            hoverEl.classList.remove('rz-fade-in')
            primaryEl.classList.remove('hidden')
            primaryEl.classList.add('rz-fade-in')
            containerEl.style.height = 'auto'
            const endH = containerEl.offsetHeight
            containerEl.style.height = startH + 'px'
            requestAnimationFrame(() => { containerEl.style.height = endH + 'px' })
            const onEnd = () => { containerEl.style.height = ''; containerEl.removeEventListener('transitionend', onEnd) }
            containerEl.addEventListener('transitionend', onEnd)
        })
    })
}

function initSecurePopover() {
    var popover = document.getElementById('secure-popover');
    var triggers = document.querySelectorAll('[data-secure-action]');
    if (!popover || !triggers.length) return;

    var popperInstance = null;
    var activeTrigger = null;
    var showTimer = null;
    var hideTimer = null;

    function show(trigger) {
        clearTimeout(hideTimer);
        clearTimeout(showTimer);
        if (activeTrigger === trigger) return;
        activeTrigger = trigger;
        showTimer = setTimeout(function() {
            popover.classList.remove('hidden');
            // Force reflow so browser registers opacity:0 before transitioning
            popover.offsetHeight;
            popover.style.opacity = '1';
            if (!popperInstance) {
                popperInstance = Popper.createPopper(trigger, popover, {
                    placement: 'top',
                    strategy: 'fixed',
                    modifiers: [{ name: 'offset', options: { offset: [0, 12] } }]
                });
            } else {
                popperInstance.state.elements.reference = trigger;
                popperInstance.update();
            }
        }, 200);
    }

    function hide() {
        clearTimeout(showTimer);
        hideTimer = setTimeout(function() {
            popover.style.opacity = '0';
            setTimeout(function() {
                popover.classList.add('hidden');
                activeTrigger = null;
            }, 200);
        }, 250);
    }

    function cancelHide() {
        clearTimeout(hideTimer);
    }

    triggers.forEach(function(trigger) {
        trigger.addEventListener('mouseenter', function() { show(trigger); });
        trigger.addEventListener('mouseleave', function() { hide(); });
    });

    popover.addEventListener('mouseenter', function() { cancelHide(); });
    popover.addEventListener('mouseleave', function() { hide(); });
}

/**
 * Charity consent info popover.
 * Shows exactly which order information is shared with Orbis Canada when the
 * tax-receipt consent box is ticked (first name, last name, email, phone, address).
 * Works on hover (desktop) and tap/click (touch), plus keyboard (Enter/Space/Escape).
 * Mirrors the secure-popover pattern: single shared popover positioned via Popper.js.
 */
function initCharityInfoPopover() {
    var popover = document.getElementById('charity-info-popover');
    var triggers = document.querySelectorAll('[data-charity-info-action]');
    if (!popover || !triggers.length) return;

    var popperInstance = null;
    var activeTrigger = null;
    var showTimer = null;
    var hideTimer = null;
    var openByClick = false;
    var isTouch = window.matchMedia('(hover: none)').matches;

    function position(trigger) {
        if (!popperInstance) {
            popperInstance = Popper.createPopper(trigger, popover, {
                placement: 'top',
                strategy: 'fixed',
                modifiers: [{ name: 'offset', options: { offset: [0, 10] } }]
            });
        } else {
            popperInstance.state.elements.reference = trigger;
            popperInstance.update();
        }
    }

    function reveal(trigger) {
        popover.classList.remove('hidden');
        // Force reflow so the browser registers opacity:0 before transitioning
        popover.offsetHeight;
        popover.style.opacity = '1';
        position(trigger);
    }

    function show(trigger) {
        clearTimeout(hideTimer);
        clearTimeout(showTimer);
        if (activeTrigger === trigger) return;
        activeTrigger = trigger;
        showTimer = setTimeout(function() { reveal(trigger); }, 200);
    }

    function showNow(trigger) {
        clearTimeout(hideTimer);
        clearTimeout(showTimer);
        activeTrigger = trigger;
        reveal(trigger);
    }

    function hide() {
        clearTimeout(showTimer);
        hideTimer = setTimeout(function() {
            popover.style.opacity = '0';
            setTimeout(function() {
                popover.classList.add('hidden');
                activeTrigger = null;
                openByClick = false;
            }, 200);
        }, 250);
    }

    function cancelHide() {
        clearTimeout(hideTimer);
    }

    function toggle(trigger) {
        if (activeTrigger === trigger && !popover.classList.contains('hidden')) {
            hide();
            return;
        }
        openByClick = true;
        showNow(trigger);
    }

    triggers.forEach(function(trigger) {
        trigger.addEventListener('mouseenter', function() {
            if (!openByClick) show(trigger);
        });
        trigger.addEventListener('mouseleave', function() {
            if (!openByClick) hide();
        });
        trigger.addEventListener('click', function(e) {
            // Only handle real pointer clicks; keyboard activation is handled in keydown
            if (e.detail === 0) return;
            e.preventDefault();
            e.stopPropagation();
            toggle(trigger);
        });
        trigger.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                // Close only the popover, not the drawer it may sit in
                e.stopPropagation();
                hide();
                return;
            }
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle(trigger);
            }
        });
        trigger.addEventListener('focus', function() {
            if (isTouch) return;
            if (!openByClick) show(trigger);
        });
        trigger.addEventListener('blur', function() {
            if (!openByClick) hide();
        });
    });

    // Keep the popover open while the pointer is over it
    popover.addEventListener('mouseenter', cancelHide);
    popover.addEventListener('mouseleave', function() { if (!openByClick) hide(); });

    // Close on outside click (tap-away) and Escape
    document.addEventListener('click', function(e) {
        if (!openByClick) return;
        if (popover.contains(e.target)) return;
        if (e.target.closest('[data-charity-info-action]')) return;
        hide();
    });
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') hide();
    });
}

// The one drawer behaviour (snippets/component.drawer.liquid): cart, guides, mobile menu.
// Opens from [data-drawer-action="<id>"], closes from [data-drawer-close], the backdrop or Esc.
// Focus moves in, Tab stays inside, focus returns to the opener; the page stops scrolling.
function initDrawers() {
    const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
    const CLOSED = { right: 'translate-x-full', left: '-translate-x-full' }
    let current = null        // id of the open drawer
    let opener = null         // element that opened it, to give focus back
    let lockedScrollY = 0

    const panel = (id) => document.getElementById(id)
    const overlay = (id) => document.getElementById(id + '-overlay')
    const openers = (id) => document.querySelectorAll(`[data-drawer-action="${id}"]`)

    document.querySelectorAll('[data-drawer]').forEach((drawer) => {
        openers(drawer.id).forEach((el) => {
            el.setAttribute('aria-controls', drawer.id)
            el.setAttribute('aria-expanded', 'false')
        })
    })

    function lockScroll() {
        lockedScrollY = window.scrollY
        const scrollbarW = window.innerWidth - document.documentElement.clientWidth
        Object.assign(document.body.style, {
            top: '-' + lockedScrollY + 'px', paddingRight: scrollbarW + 'px',
            overflow: 'hidden', position: 'fixed', width: '100%',
        })
        document.documentElement.setAttribute('data-rz-drawer-open', '') // input.css moves the chat bubble aside
    }

    function unlockScroll() {
        Object.assign(document.body.style, { position: '', top: '', width: '', overflow: '', paddingRight: '' })
        document.documentElement.removeAttribute('data-rz-drawer-open')
        window.scrollTo({ top: lockedScrollY, behavior: 'instant' })
    }

    function open(id, trigger) {
        const drawer = panel(id)
        const backdrop = overlay(id)
        if (!drawer || !backdrop) return
        if (current && current !== id) close(current, { restoreFocus: false, keepScrollLock: true })
        if (current !== id && !document.body.style.position) lockScroll()
        current = id
        opener = trigger || document.activeElement
        const side = drawer.getAttribute('data-drawer-side') || 'right'
        backdrop.classList.remove('invisible', 'pointer-events-none')
        drawer.classList.remove('invisible', 'pointer-events-none')
        void drawer.offsetWidth // commit the closed position so the slide transition runs
        backdrop.classList.replace('opacity-0', 'opacity-40')
        drawer.classList.remove(CLOSED[side])
        drawer.classList.add('translate-x-0')
        drawer.setAttribute('data-drawer-state', 'open')
        openers(id).forEach((el) => el.setAttribute('aria-expanded', 'true'))
        const first = drawer.querySelector('[data-drawer-close]') || drawer.querySelector(FOCUSABLE)
        ;(first || drawer).focus({ preventScroll: true }) // visible already, so focus right away
        if (id === 'cart-drawer') trackViewCart()
        drawer.dispatchEvent(new CustomEvent('rz:drawer-open', { bubbles: true }))
    }

    function close(id, options) {
        const opts = options || {}
        const drawer = panel(id)
        const backdrop = overlay(id)
        if (!drawer || !backdrop) return
        const side = drawer.getAttribute('data-drawer-side') || 'right'
        backdrop.classList.replace('opacity-40', 'opacity-0')
        drawer.classList.remove('translate-x-0')
        drawer.classList.add(CLOSED[side])
        drawer.setAttribute('data-drawer-state', 'closed')
        openers(id).forEach((el) => el.setAttribute('aria-expanded', 'false'))
        const finish = () => {
            if (drawer.getAttribute('data-drawer-state') !== 'closed') return
            backdrop.classList.add('invisible', 'pointer-events-none')
            drawer.classList.add('invisible', 'pointer-events-none')
        }
        setTimeout(finish, 460) // after the exit transition (.rz-drawer, 420ms)
        if (current === id) current = null
        drawer.dispatchEvent(new CustomEvent('rz:drawer-close', { bubbles: true }))
        if (!opts.keepScrollLock) unlockScroll()
        if (opts.restoreFocus !== false && opener && document.contains(opener)) opener.focus({ preventScroll: true })
    }

    // For scripts that open a drawer themselves (the measuring drawer)
    window.RZDrawer = { open: (id, trigger) => open(id, trigger), close: (id) => close(id) }

    // Openers and closers, delegated so markup added later (cart lines) works too
    document.addEventListener('click', (event) => {
        const trigger = event.target.closest('[data-drawer-action]')
        if (trigger) {
            event.preventDefault()
            const id = trigger.getAttribute('data-drawer-action')
            if (current === id) close(id)
            else open(id, trigger)
            return
        }
        const closer = event.target.closest('[data-drawer-close]')
        if (closer && current) {
            event.preventDefault()
            close(current)
            return
        }
        if (current && event.target === overlay(current)) close(current)
    })

    document.addEventListener('keydown', (event) => {
        if (!current) return
        if (event.key === 'Escape') {
            event.preventDefault()
            close(current)
            return
        }
        if (event.key !== 'Tab') return
        const items = [...panel(current).querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement)
        if (!items.length) { event.preventDefault(); return }
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && (document.activeElement === first || !panel(current).contains(document.activeElement))) {
            event.preventDefault(); last.focus()
        } else if (!event.shiftKey && (document.activeElement === last || !panel(current).contains(document.activeElement))) {
            event.preventDefault(); first.focus()
        }
    })
}

function initCart() {

    updateCartCount();
    initCartAction();

    function initCartAction() {

        const cartDrawerElement = document.getElementById('cart-drawer')

        // Event delegation: one listener on persistent parent, no re-binding needed
        if (!cartDrawerElement.dataset.cartActionsDelegated) {
            cartDrawerElement.dataset.cartActionsDelegated = 'true';
            cartDrawerElement.addEventListener('click', function(event) {
                const btn = event.target.closest('[data-cart-action]');
                if (!btn) return;
                event.preventDefault();
                handleCartAction(btn);
            });
        }

        var _cartRequests = {}; // per-line request IDs — prevents stale updates

        function handleCartAction(btn) {
            if (btn.disabled) return;
            btn.disabled = true;

            const line = parseInt(btn.dataset.cartItemId);
            let qty = parseInt(btn.dataset.cartItemQuantity);
            if (isNaN(qty) || qty < 0) qty = 1;

            const action = btn.dataset.cartAction;
            if (action === 'minus') qty = Math.max(0, qty - 1);
            else if (action === 'plus') qty = Math.max(1, qty + 1);
            else if (action === 'remove') qty = 0;

            var reqId = Date.now() + '_' + line;
            _cartRequests[line] = reqId;

            const payload = { line: line, quantity: qty };

            var lineEl = document.querySelector('[data-cart-line="' + line + '"]');
            var qtyEl = lineEl ? lineEl.querySelector('[data-cart-line-qty]') : null;
            if (lineEl) {
                lineEl.style.transition = 'opacity 200ms';
                lineEl.style.opacity = '0.6';
            }
            if (qtyEl) {
                qtyEl.style.transition = 'transform 300ms ease-in-out';
                qtyEl.style.transform = 'scale(0.85)';
            }
            btn.classList.add('rz-cart-btn-loading');
            // Ring animation on the clicked button
            btn.classList.add('rz-cart-btn-loading');

            if (action === 'remove') {
                var charityArea = document.getElementById('cart-drawer-charity');
                if (charityArea) { charityArea.style.transition = 'opacity 200ms'; charityArea.style.opacity = '0.6'; }
            }

            fetch(window.Shopify.routes.root + 'cart/change.js', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            .then((res) => {
                if (!res.ok) throw new Error();
                return res.json();
            })
            .then((data) => {
                // Guard: skip if a newer request for this line has superseded us
                if (_cartRequests[line] !== reqId) return;

                syncCartUI(data, undefined, true);

                // Re-query lineEl — syncCartUI may have rebuilt the DOM
                var currentLineEl = document.querySelector('[data-cart-line="' + line + '"]');

                if (qty === 0) {
                    // The line folds away (fade, then its height and the gap under it), then the list is drawn again so
                    // every other line carries its new number for the next change
                    var redraw = function() { syncCartUI(data); };
                    if (currentLineEl && currentLineEl.parentNode && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                        currentLineEl.style.overflow = 'hidden';
                        currentLineEl.style.height = currentLineEl.offsetHeight + 'px';
                        void currentLineEl.offsetHeight;
                        currentLineEl.style.transition = 'opacity 150ms ease, height 220ms cubic-bezier(0.2, 0, 0, 1) 100ms, margin 220ms cubic-bezier(0.2, 0, 0, 1) 100ms';
                        currentLineEl.style.opacity = '0';
                        currentLineEl.style.height = '0px';
                        currentLineEl.style.marginBottom = '-2rem';
                        setTimeout(redraw, 340);
                    } else {
                        redraw();
                    }
                } else {
                    var updatedItem = data.items[line - 1];
                    if (currentLineEl && currentLineEl.parentNode && updatedItem) {
                        var newQty = updatedItem.quantity;
                        var priceEl = currentLineEl.querySelector('[data-cart-line-price]');
                        var qtyElUpdate = currentLineEl.querySelector('[data-cart-line-qty]');
                        if (priceEl) priceEl.textContent = formatMoney(updatedItem.final_line_price, { full: true });
                        if (qtyElUpdate) {
                            qtyElUpdate.textContent = newQty;
                            qtyElUpdate.style.transform = 'scale(1.15)';
                            setTimeout(function() { qtyElUpdate.style.transform = 'scale(1)'; }, 150);
                        }
                        currentLineEl.querySelectorAll('[data-cart-action]').forEach(function(b) {
                            b.dataset.cartItemQuantity = newQty;
                        });
                    }
                    if (currentLineEl && currentLineEl.parentNode) {
                        currentLineEl.style.opacity = '1';
                        setTimeout(function() { currentLineEl.style.transition = ''; }, 250);
                    }
                }

                var charityArea = document.getElementById('cart-drawer-charity');
                if (charityArea) { charityArea.style.opacity = '1'; charityArea.style.transition = ''; }

                // Ring completion on the button
                btn.classList.remove('rz-cart-btn-loading');
                btn.classList.add('rz-cart-btn-success');
                btn.disabled = false;
                setTimeout(function() { btn.classList.remove('rz-cart-btn-success'); }, 600);
            })
            .catch((error) => {
                console.error('[cart] cart/change.js FAILED:', error);
                btn.classList.remove('rz-cart-btn-loading');
                btn.classList.add('rz-cart-btn-error');
                btn.disabled = false;
                setTimeout(function() { btn.classList.remove('rz-cart-btn-error'); }, 600);
                // Re-query — DOM may have changed
                var currentLineEl = document.querySelector('[data-cart-line="' + line + '"]');
                if (currentLineEl && currentLineEl.parentNode) {
                    currentLineEl.style.opacity = '1';
                    currentLineEl.style.transition = '';
                }
                var currentQtyEl = currentLineEl ? currentLineEl.querySelector('[data-cart-line-qty]') : null;
                if (currentQtyEl) { currentQtyEl.style.transform = 'scale(1)'; currentQtyEl.style.transition = ''; }
            });

        }

    }
}
