import api from './api'

export async function registerUser(userData) {
  const response = await api.post('/api/users/register', userData)
  return response.data
}
export async function loginUser(email, password) {
  const response = await api.post('/api/users/login', {email, password,})
  return response.data
}