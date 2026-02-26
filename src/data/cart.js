export let cart = JSON.parse(localStorage.getItem('cart'))

if (!cart) {
    cart = [{
        ctId: '0000-0000-0001',
        quantity: 2
    }, {
        productId: '0000-0000-0002',
        quantity: 1
    }]
}

export function saveToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart))
}

export function addToCart(productId) {
    let matchingItem;

    cart.forEach((Cartitem) => {
        if (productId === Cartitem.productId) {
            matchingItem = Cartitem
        }
    })

    if (matchingItem) {
        matchingItem.quantity += 1
    } else {
        cart.push({
            productId: productId,
            quantity: 1
        });
    }

    saveToStorage()
}

export function removeFromCart(productId) {
    const newCart = []

    cart.forEach((cartItem) => {
        if (cartItem.productId !== productId) {
            newCart.push(cartItem)
        }
    })

    cart = newCart

    saveToStorage()
}