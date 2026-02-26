import { cart, removeFromCart, saveToStorage } from "../data/cart.js";
import { products } from "../data/products.js";
import { formatCurrency } from "./utils/money.js";

let cartHTML = ''

function updateCartCount() {
    let quantityProductsCart = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0)

    const quantityProductsCartHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16"
        aria-hidden="true">
            <path
                d="M0 1a1 1 0 0 1 1-1h1.11a.5.5 0 0 1 .485.379L2.89 2H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 11H4a.5.5 0 0 1-.491-.408L2.01 2.607 1.61 1H1a1 1 0 0 1-1-1z" />
            <path d="M4.5 13a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm7 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />
    </svg>
    <span class="cart-count" data-cart-count>${quantityProductsCart}</span> 
`;
    const cartElements = document.querySelectorAll('.js-cart-count');
    cartElements.forEach(element => {
        element.innerHTML = quantityProductsCartHTML;
    });
}

updateCartCount();

cart.forEach((cartItem) => {
    const productId = cartItem.productId

    let matchingProduct;

    products.forEach((product) => {
        if (product.id === productId) {
            matchingProduct = product
        }
    })

    cartHTML += `
        <article class="cart-page-item js-cart-item-${matchingProduct.id}">
            <div class="cart-page-item-main">
                <div class="cart-page-item-thumb">
                    <img src="${matchingProduct.image}" alt="Essential Black Hoodie">
                </div>
                <div class="cart-page-item-info">
                    <h2 class="cart-page-item-name">${matchingProduct.name}</h2>
                    <div class="cart-page-item-meta">
                        <span class="cart-page-item-price">$${formatCurrency(matchingProduct.priceCent)}</span>
                    </div>
                    <div class="cart-page-item-controls">
                        <div class="cart-page-qty">
                            <div class="cart-page-qty" data-product-id="${matchingProduct.id}">
                                <button class="qty-btn" data-qty-minus>-</button>
                                <span class="qty-value" data-qty-value>${cartItem.quantity}</span>
                                <button class="qty-btn" data-qty-plus>+</button>
                            </div>
                        </div>
                        <button class="
                                cart-page-remove 
                                js-remove-btn" 
                                data-product-id = ${matchingProduct.id}>
                            Remove
                        </button>
                    </div>
                </div>
            </div>
            <div class="cart-page-item-total">
                $${formatCurrency(matchingProduct.priceCent * cartItem.quantity)}
            </div>
        </article>
    `
})

document.querySelector('.js-cart-page-items').innerHTML = cartHTML

const cartItemsContainer = document.querySelector(".js-cart-page-items");

cartItemsContainer.addEventListener("click", (event) => {
    const plusBtn = event.target.closest("[data-qty-plus]");
    const minusBtn = event.target.closest("[data-qty-minus]");
    if (!plusBtn && !minusBtn) return;

    const qtyWrap = (plusBtn || minusBtn).closest("[data-product-id]");
    if (!qtyWrap) return;

    const productId = qtyWrap.dataset.productId;

    const cartItem = cart.find((item) => item.productId === productId);
    const product = products.find((p) => p.id === productId);
    if (!cartItem || !product) return;

    if (plusBtn) {
        cartItem.quantity = Number(cartItem.quantity || 0) + 1;
        saveToStorage();
    }

    if (minusBtn) {
        const currentQty = Number(cartItem.quantity || 0);
        if (currentQty > 1) {
            cartItem.quantity = currentQty - 1;
            saveToStorage();
        } else {
            return; 
        }
    }

    if (cartItem.quantity <= 0) {
        removeFromCart(productId);
        const article = document.querySelector(`.js-cart-item-${productId}`);
        if (article) article.remove();
        updateCartCount();
        return;
    }

    saveToStorage();

    const qtyValueEl = qtyWrap.querySelector("[data-qty-value]");
    if (qtyValueEl) qtyValueEl.textContent = cartItem.quantity;

    const rowTotalEl = document.querySelector(`.js-cart-item-${productId} .cart-page-item-total`);
    if (rowTotalEl) {
        rowTotalEl.textContent = `$${formatCurrency(product.priceCent * cartItem.quantity)}`;
    }

    updateCartCount();
    updateSummaryTotals();
});

document.querySelectorAll('.js-remove-btn').forEach((link) => {
    link.addEventListener('click', () => {
        const productId = link.dataset.productId;
        removeFromCart(productId)

        const container = document.querySelector(`.js-cart-item-${productId}`)

        container.remove()

        updateSummaryTotals();
        updateCartCount();
    })
})

const FREE_SHIPPING_THRESHOLD_CENTS = 10000;
const SHIPPING_FEE_CENTS = 999;

function updateSummaryTotals() {
    const subtotalEl = document.querySelector("[data-cart-subtotal]");
    const totalEl = document.querySelector("[data-cart-total]");
    const shippingEl = document.querySelector("[data-cart-shipping]");
    if (!subtotalEl || !totalEl) return;

    const subtotalCents = cart.reduce((sum, cartItem) => {
        const product = products.find((p) => p.id === cartItem.productId);
        if (!product) return sum;
        return sum + product.priceCent * Number(cartItem.quantity || 0);
    }, 0);

    const isFree = subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS;
    const shippingCents = isFree ? 0 : SHIPPING_FEE_CENTS;

    subtotalEl.textContent = `$${formatCurrency(subtotalCents)}`;
    if (shippingEl) {
        shippingEl.textContent = isFree ? "Free" : `$${formatCurrency(shippingCents)}`;
        shippingEl.classList.toggle("is-free", isFree);
    }
    totalEl.textContent = `$${formatCurrency(subtotalCents + shippingCents)}`;
}


const deliveryWindowEl = document.querySelector("[data-delivery-window]");
if (deliveryWindowEl && typeof dayjs !== "undefined") {
    const now = dayjs();
    const from = now.add(3, "day"); // earliest
    const to = now.add(7, "day");   // latest

    const sameMonth = from.month() === to.month();
    const fromStr = from.format("MMM D");
    const toStr = sameMonth ? to.format("D") : to.format("MMM D");

    deliveryWindowEl.textContent = `${fromStr} – ${toStr}`;
}

updateSummaryTotals();
saveToStorage()