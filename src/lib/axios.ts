import axios from 'axios'

const resolvedBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

const api = axios.create({
  baseURL: `${resolvedBase}/api`,
  // withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl: string = error.config?.url || ''
      const isAuthRoute =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/signup') ||
        requestUrl.includes('/auth/forgot-password') ||
        requestUrl.includes('/auth/reset-password') ||
        requestUrl.includes('/auth/profile')

      const onAuthPage = typeof window !== 'undefined' && window.location.pathname === '/auth'
      if (isAuthRoute || onAuthPage) {
        return Promise.reject(error)
      }

      const token = localStorage.getItem('token')
      if (!token) {
        if (typeof window !== 'undefined') {
          window.location.href = '/auth'
        }
      } else {
        console.warn('401 response with valid token, letting component handle it')
        return Promise.reject(error)
      }
    }
    return Promise.reject(error)
  }
)

export default api
