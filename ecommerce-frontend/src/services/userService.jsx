import api from './api'

export async function getCurrentUser() {
    const response = await api.get('/api/users/me')
    return response.data
}

export async function updateCurrentUser(userData) {
    const response = await api.put('/api/users/me', userData)
    return response.data
}

export async function changePassword(passwordData) {
    const response = await api.put('/api/users/me/password', passwordData)
    return response.data
}