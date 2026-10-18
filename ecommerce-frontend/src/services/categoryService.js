import api from './api'

export async function getCategories(page = 0, size = 100) {
    const response = await api.get('/api/categories', {
        params: { page, size },
    })

    return response.data
}

export async function createCategory(categoryData) {
    const response = await api.post('/api/categories', categoryData)
    return response.data
}

export async function updateCategory(categoryId, categoryData) {
    const response = await api.put(
        `/api/categories/${categoryId}`,
        categoryData
    )

    return response.data
}

export async function deleteCategory(categoryId) {
    await api.delete(`/api/categories/${categoryId}`)
}