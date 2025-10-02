import axios from 'axios'
import { refreshAccessToken } from './refreshToken'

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
    async (error) => {
        const originalRequest = error.config

        if (error.response?.status === 401 && !originalRequest._retry) {
            const requestUrl: string = originalRequest?.url || ''
            const isAuthRoute =
                requestUrl.includes('/auth/login') ||
                requestUrl.includes('/auth/signup') ||
                requestUrl.includes('/auth/forgot-password') ||
                requestUrl.includes('/auth/reset-password') ||
                requestUrl.includes('/auth/google') ||
                requestUrl.includes('/auth/verify-email') ||
                requestUrl.includes('/auth/refresh')

            const onAuthPage = typeof window !== 'undefined' && window.location.pathname === '/auth'
            const onVerifyPage = typeof window !== 'undefined' && window.location.pathname === '/verify-email'

            // Don't try to refresh if it's an auth-related request or page
            if (isAuthRoute || onAuthPage || onVerifyPage) {
                return Promise.reject(error)
            }

            originalRequest._retry = true

            try {
                const newAccessToken = await refreshAccessToken()

                if (newAccessToken) {
                    // Update the authorization header with the new token
                    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
                    // Retry the original request
                    return api(originalRequest)
                }
            } catch (refreshError) {
                // Refresh failed, the refreshAccessToken function will handle logout
                return Promise.reject(refreshError)
            }
        }

        return Promise.reject(error)
    }
)

export default api
