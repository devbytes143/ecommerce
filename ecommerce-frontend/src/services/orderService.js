import api from './api'

export async function checkoutOrder(checkoutData) {
    const response = await api.post('/api/orders/checkout', checkoutData)
    return response.data
}

export async function getOrders(page = 0, size = 10) {
    const response = await api.get('/api/orders', {params: { page, size },})
    return response.data
}

export async function getOrderById(orderId) {
    const response = await api.get(`/api/orders/${orderId}`)
    return response.data
}

export async function cancelOrder(orderId) {
    const response = await api.patch(`/api/orders/${orderId}/cancel`)
    return response.data
}

export const verifyPayment = async (paymentData) => {

    const response = await api.post(
        '/api/payments/verify',
        paymentData
    )

    return response.data
}


export async function getAdminOrders(page = 0, size = 5, filters = {}) {
    const response = await api.get('/api/orders/admin', {
        params: {
            page,
            size,
            ...filters,
        },
    })

    return response.data
}


export async function updateAdminOrderStatus(orderId, status) {
    const response = await api.patch(
        `/api/orders/${orderId}/status`,
        { status }
    )

    return response.data
}

export async function getAdminOrderById(orderId) {
    const response = await api.get(
        `/api/orders/admin/${orderId}`
    )

    return response.data
}