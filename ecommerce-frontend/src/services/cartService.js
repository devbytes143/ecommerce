import api from './api'

export async function addToCart(productId, quantity) {
    await api.post('/api/cart/items', {productId, quantity,})
}

export async function getCart() {
    const response = await api.get('/api/cart')
    return response.data
}

export async function updateCartItem(productId, quantity) {
    await api.put(`/api/cart/items/${productId}`, {quantity,})
}

export async function removeCartItem(productId) {
    await api.delete(`/api/cart/items/${productId}`)
}

export async function clearCart() {
    await api.delete(('/api/cart'))
}