import Glide from "@glidejs/glide";
import { updateCharityDonationAmounts } from './lib';

window.addEventListener('DOMContentLoaded', (event) => {
    new Glide('.glide').mount();
    initProductTabAction();
    initVariantSelector();
    initPurchaseOverlay();
    initProductInstallService();
});

function initProductInstallService() {
    const installServiceElement = document.querySelector('[data-product-install-service-item-id]')

    if (!installServiceElement) {
        return
    }

    const installServiceId = installServiceElement.getAttribute('data-product-install-service-item-id')

    installServiceElement.addEventListener('change', (event) => {
        if (event.currentTarget.checked) {
            document.querySelectorAll('[data-add-cart]').forEach(element => {
                const currentAddCartIds = element.getAttribute('data-add-cart').split(',')
                currentAddCartIds.push(installServiceId)
                currentAddCartIds.join(',')
                element.setAttribute('data-add-cart', currentAddCartIds)
            })
        } else {
            document.querySelectorAll('[data-add-cart]').forEach(element => {
                let currentAddCartIds = element.getAttribute('data-add-cart').split(',')
                currentAddCartIds = currentAddCartIds.filter((value, index, array) => value !== installServiceId)
                currentAddCartIds.join(',')
                element.setAttribute('data-add-cart', currentAddCartIds)
            })
        }
    })

}

function initPurchaseOverlay() {

    let observeElement = document.querySelector('[data-overlay-listen]')
    if(observeElement) {
        let options = {
            rootMargin: '0px',
            threshold: 1.0
        }
        let observer = new IntersectionObserver(handleIntersect, options);
        observer.observe(observeElement);

        function handleIntersect(entries) {
            let overlayElement = document.querySelector('[data-overlay-action]')

            if(!overlayElement) {
                return
            }

            entries.forEach((entry) => {
                // isIntersecting means we see the target element (add to cart button)
                if (entry.isIntersecting || entry.boundingClientRect.top > 0) {
                    overlayElement.classList.add('hidden')
                    // document.querySelector('footer').classList.remove('mb-24')
                } else {
                    overlayElement.classList.remove('hidden')
                    // document.querySelector('footer').classList.add('mb-24')
                }
            });
        }
    }

}

function initVariantSelector() {

    let selectionState = {}
    document.querySelectorAll('[data-selector-option-group-index]').forEach(element => {
        let targetOptionIndex = parseInt(element.dataset.selectorOptionGroupIndex)
        selectionState[targetOptionIndex] = {
            value: null
        }
    })

    document.querySelectorAll('[data-selector-element-type]').forEach(selectorElement => {
        let selectorType = selectorElement.dataset.selectorElementType
        if(selectorType === 'button') {
            document.querySelectorAll('[data-selector-element-type="button"] [data-selector-default]').forEach(element => handleSelection(element))
            let selectorActionElementList = document.querySelectorAll('[data-selector-action]');
            selectorActionElementList.forEach(element => {
                element.addEventListener('click', event => {
                    event.preventDefault();
                    handleSelection(event.currentTarget);
                })
            })
        } else if(selectorType === 'dropdown') {
            document.querySelectorAll('[data-selector-element-type="dropdown"] [data-selector-default]').forEach(element => handleSelection(element))
            selectorElement.addEventListener('change', event => {
                event.preventDefault();
                let selectedOption = event.target.options[event.target.options.selectedIndex]
                handleSelection(selectedOption);
            })
        }
    })

    function handleSelection(element) {
        let targetOptionIndex = parseInt(element.dataset.selectorAction)

        if(selectionState[targetOptionIndex]['value']) {
            document.querySelectorAll('[data-selector-option-group-index="'+targetOptionIndex+'"] [data-selector-option-value="'+selectionState[targetOptionIndex]['value']+'"]')
            .forEach((optionElement) => {
                optionElement.classList.remove('bg-content')
                optionElement.classList.remove('text-content-inverse')
                optionElement.classList.add('bg-surface-white')
                optionElement.classList.add('text-content')
            })
        }
        selectionState[targetOptionIndex]['value'] = element.dataset.selectorOptionValue
        document.querySelectorAll('[data-selector-option-group-index="'+targetOptionIndex+'"] [data-selector-option-value="'+selectionState[targetOptionIndex]['value']+'"]')
        .forEach((optionElement) => {
            let optionGroupElement = optionElement.closest('[data-selector-element-type]')
            if(optionGroupElement.dataset.selectorElementType === 'dropdown') {
                optionGroupElement.selectedIndex = parseInt(optionElement.dataset.selectorOptionIndex)
            }
            optionElement.classList.remove('bg-surface-white')
            optionElement.classList.remove('text-content')
            optionElement.classList.add('bg-content')
            optionElement.classList.add('text-content-inverse')
        })
        searchVariantList()
    }

    function searchVariantList() {
        let search = ''
        Object.keys(selectionState).forEach((key) => {
            search += '[data-selector-variant-option-'+key+'="'+selectionState[key]['value']+'"]'
        })
        let foundElement = document.querySelector(search)
        if(foundElement) {
            console.log('searchVariantList')
            const installServiceElement = document.querySelector('[data-product-install-service-item-id]')
            const installServiceId = installServiceElement?.getAttribute('data-product-install-service-item-id')

            document.querySelectorAll('[data-add-cart]').forEach(element => {

                let currentAddCartIds = element.getAttribute('data-add-cart').split(',')
                currentAddCartIds = currentAddCartIds.filter((value, index, array) => value === installServiceId)
                currentAddCartIds.push(foundElement.getAttribute('data-selector-variant-id'))
                currentAddCartIds.join(',')
                element.setAttribute('data-add-cart', currentAddCartIds)
                element.setAttribute('data-add-cart-selected-product-variant-id', foundElement.getAttribute('data-selector-variant-id'))
                element.disabled = false

            })
            document.querySelectorAll('[data-product-display-price]').forEach(element => {
                element.textContent = foundElement.getAttribute('data-selector-variant-price')
                element.setAttribute('data-product-display-price-cents', foundElement.getAttribute('data-selector-variant-price-cents') || '')
            })
            // Update charity donation amounts when variant price changes
            // Cents come from a data attribute, not the formatted text (which is locale-dependent)
            const priceCents = parseInt(foundElement.getAttribute('data-selector-variant-price-cents'), 10);
            // Product pages with "Your windows" set the amounts from the ticked windows (your-windows.js).
            if (priceCents > 0 && !document.querySelector('[data-your-windows]')) updateCharityDonationAmounts(priceCents);
            document.querySelectorAll('[data-product-display-availability="true"]').forEach(element => {
                element.classList.remove('hidden')
                element.classList.add('flex')
            })
            document.querySelectorAll('[data-product-display-availability="false"]').forEach(element => {
                element.classList.add('hidden')
                element.classList.remove('flex')
            })

            if (!foundElement.getAttribute('data-variant-available') || foundElement.getAttribute('data-variant-available') === 'false') {
                document.querySelectorAll('[data-add-cart]').forEach(element => {
                    element.dataset.addCart = null
                    element.disabled = true
                })
                document.querySelectorAll('[data-product-display-availability="false"]').forEach(element => {
                    element.classList.remove('hidden')
                    element.classList.add('flex')
                })
                document.querySelectorAll('[data-product-display-availability="true"]').forEach(element => {
                    element.classList.add('hidden')
                    element.classList.remove('flex')
                })
            }
        } else {
            document.querySelectorAll('[data-add-cart]').forEach(element => {
                element.dataset.addCart = null
                element.disabled = true
            })
            document.querySelectorAll('[data-product-display-availability="false"]').forEach(element => {
                element.classList.remove('hidden')
                element.classList.add('flex')
            })
            document.querySelectorAll('[data-product-display-availability="true"]').forEach(element => {
                element.classList.add('hidden')
                element.classList.remove('flex')
            })
        }
    }

}

function initProductTabAction() {

    let currentTabState = []
    let tabgroupElementList = document.querySelectorAll('[data-product-tab-group]')

    tabgroupElementList.forEach((tabgroupElement) => {
        let selectedTabId = 0
        let tabgroupId = parseInt(tabgroupElement.dataset.productTabGroup)
        let selectedTabActionElement = tabgroupElement.querySelector('[data-product-tab-action="'+ selectedTabId +'"]')
        let shownTabElement = tabgroupElement.querySelector('[data-product-tab="'+ selectedTabId +'"]')

        currentTabState[tabgroupId] = {
            selectedTabId: null,
            selectedTabActionElement: selectedTabActionElement,
            shownTabElement: shownTabElement,
            tabgroupElement: tabgroupElement
        }
        handleTabSelection(currentTabState, selectedTabActionElement)
    })

    let tabActionElementList = document.querySelectorAll('[data-product-tab-action]')

    tabActionElementList.forEach(element => {
        element.addEventListener('click', event => {
            let clickedTabActionElement = event.currentTarget
            handleTabSelection(currentTabState, clickedTabActionElement)
        })
    })

    function handleTabSelection(currentTabState, clickedTabActionElement) {

        let clickedTabgroupId = parseInt(clickedTabActionElement.closest('[data-product-tab-group]').dataset.productTabGroup)
        let clickedTabId = parseInt(clickedTabActionElement.dataset.productTabAction)

        if(clickedTabId === currentTabState[clickedTabgroupId].selectedTabId) {
            return
        }

        if(currentTabState[clickedTabgroupId].selectedTabId !== null) {
            let currentShownTabElement = currentTabState[clickedTabgroupId].shownTabElement
            // Current
            currentShownTabElement.classList.toggle('opacity-100');
            currentShownTabElement.classList.toggle('opacity-0');
            currentShownTabElement.addEventListener('transitionend', () => {
                currentShownTabElement.classList.toggle('hidden');
                showNextElement()
            }, {once: true})
            currentTabState[clickedTabgroupId].selectedTabActionElement.classList.toggle('font-semibold')
            currentTabState[clickedTabgroupId].selectedTabActionElement.classList.toggle('font-light')
            currentTabState[clickedTabgroupId].selectedTabActionElement.setAttribute('aria-selected', 'false')
        } else {
            showNextElement()
        }
        function showNextElement() {
            // Next
            let nextShownTabElement = currentTabState[clickedTabgroupId].tabgroupElement.querySelector('[data-product-tab="'+ clickedTabId +'"]')
            nextShownTabElement.classList.toggle('hidden');
            void nextShownTabElement.offsetWidth; // shown first, so the fade to opacity-100 runs
            nextShownTabElement.classList.toggle('opacity-0');
            nextShownTabElement.classList.toggle('opacity-100');
            clickedTabActionElement.classList.toggle('font-light')
            clickedTabActionElement.classList.toggle('font-semibold')
            clickedTabActionElement.setAttribute('aria-selected', 'true')
            currentTabState[clickedTabgroupId].shownTabElement = nextShownTabElement
            currentTabState[clickedTabgroupId].selectedTabId = clickedTabId
            currentTabState[clickedTabgroupId].selectedTabActionElement = clickedTabActionElement
        }


    }

}
