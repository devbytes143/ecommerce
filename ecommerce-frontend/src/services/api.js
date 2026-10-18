import axios from 'axios'

const api = axios.create({ baseURL: 'https://editing-nov-actions-jets.trycloudflare.com',})

api.interceptors.request.use((config) => {
      const token = localStorage.getItem('shopx-token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    }, (error) => {
      return Promise.reject(error)
    }
)

export default api