import api from './api'

export async function getProducts(page = 0, size = 40) {
  const response = await api.get('/api/products', {
    params: { page, size },
  })

  return response.data
}

export async function getProductsByCategory(categoryName) {
  const response = await api.get( '/api/products/search/pcname',
      {params: { productCategoryName: categoryName, },}
  )
  return response.data
}

export async function getProductById(id) {
  const response = await api.get(`/api/products/${id}`)
  return response.data
}

export async function deleteProduct(productId) {
  await api.delete(`/api/products/${productId}`)
}


export async function createProduct(productData) {
  const response = await api.post('/api/products', productData)
  return response.data
}

export async function updateProduct(productId, productData) {
  const response = await api.put(
      `/api/products/${productId}`,
      productData
  )

  return response.data
}