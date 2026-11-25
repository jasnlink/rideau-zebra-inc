/**
 * GA4 ecommerce events and the Google Ads checkout conversion.
 *
 * Page data comes from snippets/analytics-data.liquid (#rz-analytics).
 * add_to_cart is sent by src/js/lib.js; this module adds view_item_list,
 * view_item, view_cart and begin_checkout, so the funnel can be read from
 * product view to checkout. purchase is sent by Shopify's checkout
 * (Google & YouTube channel or a customer-events pixel), not by the theme.
 *
 * The latest cart is kept on window because several webpack bundles
 * (main, product) each carry their own copy of lib.js.
 */

const ADS_CHECKOUT_CONVERSION = 'AW-11037111949/wDVKCKXjxoQYEI3t844p';
const DONATION_VARIANT_ID = 45690314653749;
const NAVIGATION_FALLBACK_MS = 1000;

function pageData() {
    if (window.rzAnalyticsPage !== undefined) return window.rzAnalyticsPage;
    let data = null;
    const element = document.getElementById('rz-analytics');
    if (element) {
        try { data = JSON.parse(element.textContent); } catch (error) { data = null; }
    }
    window.rzAnalyticsPage = data;
    return data;
}

function currency() {
    const data = pageData();
    return (data && data.currency) || 'CAD';
}

function normalise(item) {
    const result = {
        item_id: String(item.item_id),
        item_name: item.item_name,
        item_brand: item.item_brand,
        item_variant: item.item_variant != null ? String(item.item_variant) : undefined,
        price: Number(item.price) || 0,
        quantity: item.quantity || 1,
    };
    if (item.item_category) result.item_category = item.item_category;
    if (item.index != null) result.index = item.index;
    return result;
}

function valueOf(items) {
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return Math.round(total * 100) / 100;
}

function send(name, params) {
    if (typeof window.gtag !== 'function') return false;
    window.gtag('event', name, Object.assign({ transport_type: 'beacon' }, params));
    return true;
}

function cartItems() {
    if (Array.isArray(window.rzAnalyticsCart)) return window.rzAnalyticsCart;
    const data = pageData();
    const items = data && data.cart && Array.isArray(data.cart.items) ? data.cart.items.map(normalise) : [];
    window.rzAnalyticsCart = items;
    return items;
}

/** Keep the cart current after any AJAX cart change (/cart.js shape, prices in cents). */
export function rememberCart(cart) {
    if (!cart || !Array.isArray(cart.items)) return;
    window.rzAnalyticsCart = cart.items
        .filter((item) => item.variant_id !== DONATION_VARIANT_ID)
        .map((item) => normalise({
            item_id: item.product_id,
            item_name: item.product_title,
            item_brand: item.vendor,
            item_variant: item.variant_id,
            price: item.final_price / 100,
            quantity: item.quantity,
        }));
}

export function trackViewCart() {
    const items = cartItems();
    if (!items.length) return;
    send('view_cart', { currency: currency(), value: valueOf(items), items });
}

/** Sends begin_checkout and the Ads conversion, then calls proceed once (callback or timeout). */
function beginCheckout(proceed) {
    let done = false;
    const finish = () => {
        if (done) return;
        done = true;
        proceed();
    };
    const items = cartItems();
    const params = { currency: currency(), value: valueOf(items) };
    if (!send('begin_checkout', Object.assign({ items }, params))) {
        finish();
        return;
    }
    window.gtag('event', 'conversion', Object.assign({
        send_to: ADS_CHECKOUT_CONVERSION,
        transport_type: 'beacon',
        event_callback: finish,
    }, params));
    setTimeout(finish, NAVIGATION_FALLBACK_MS);
}

function onCheckoutClick(event) {
    const link = event.target.closest('a[data-checkout-button]');
    if (!link) return;
    // Let new-tab and modified clicks behave normally; still record the intent.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        beginCheckout(() => {});
        return;
    }
    event.preventDefault();
    beginCheckout(() => { window.location.href = link.href; });
}

function onCartSubmit(event) {
    const form = event.target;
    const submitter = event.submitter;
    if (!submitter || submitter.name !== 'checkout' || !form.matches('form[action$="/cart"]')) return;
    event.preventDefault();
    beginCheckout(() => {
        const field = document.createElement('input');
        field.type = 'hidden';
        field.name = 'checkout';
        field.value = '';
        form.appendChild(field);
        form.submit(); // Does not fire submit again, so no loop.
    });
}

export function initAnalytics() {
    const data = pageData();
    document.addEventListener('click', onCheckoutClick);
    document.addEventListener('submit', onCartSubmit);
    if (!data) return;

    if (data.item) {
        const item = normalise(data.item);
        send('view_item', { currency: currency(), value: item.price, items: [item] });
    }
    if (data.list && Array.isArray(data.list.items) && data.list.items.length) {
        const items = data.list.items.map((item) => Object.assign(normalise(item), {
            item_list_id: data.list.item_list_id,
            item_list_name: data.list.item_list_name,
        }));
        send('view_item_list', {
            item_list_id: data.list.item_list_id,
            item_list_name: data.list.item_list_name,
            items,
        });
    }
    if (data.page === 'cart') trackViewCart();
}
