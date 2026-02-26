import { cart, addToCart, saveToStorage } from '../data/cart.js';
import { products } from '../data/products.js';

saveToStorage()

let productsHTML = '';

products.forEach((product) => {
    productsHTML += `
    <article class="product-card">
        <div class="product-image-wrapper">
            <img src="${product.image}" alt="Minimal logo cap" />
        </div>
        <div class="product-body">
            <h3 class="product-name">${product.name}</h3>
            <div class="product-meta">
                <span class="product-price">$${(product.priceCent / 100).toFixed(2)}</span>
                <button class="BuyBtn 
                        js-add-to-cart" 
                        data-product-id="${product.id}"> 
                    Add to cart
                </button>
            </div>
        </div>
    </article>
    `
})

document.querySelector('.js-product-grid').innerHTML = productsHTML

function updateCartCount() {
    const totalQty = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const badge = document.querySelector('[data-cart-count]') || document.querySelector('.js-cart-count');
    if (!badge) return;
    badge.textContent = totalQty;
}

document.querySelectorAll('.js-add-to-cart')
    .forEach((button) => {
        button.addEventListener("click", () => {
            const productId = button.dataset.productId;

            addToCart(productId);
            saveToStorage();
            updateCartCount();   
        });
    });

updateCartCount();