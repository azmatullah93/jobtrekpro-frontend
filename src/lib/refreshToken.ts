import axios from './axios'

let isRefreshing = false
let failedQueue: Array<{
    resolve: (value?: any) => void
    reject: (error?: any) => void
}> = []

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(({ resolve, reject }) => {
        if (error) {
            reject(error)
        } else {
            resolve(token)
        }
    })

    failedQueue = []
}

export const refreshAccessToken = async (): Promise<string | null> => {
    if (isRefreshing) {
        return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject })
        })
    }

    const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken')

    if (!refreshToken) {
        // No refresh token, force logout
        localStorage.clear()
        sessionStorage.clear()
        window.location.replace('/auth')
        return null
    }

    isRefreshing = true

    try {
        const response = await axios.post('/auth/refresh', { refreshToken })
        const newAccessToken = response.data.data.token

        // Update access token in storage
        localStorage.setItem('token', newAccessToken)
        sessionStorage.setItem('token', newAccessToken)

        processQueue(null, newAccessToken)
        return newAccessToken
    } catch (error) {
        processQueue(error, null)

        // Refresh failed, force logout
        localStorage.clear()
        sessionStorage.clear()
        window.location.replace('/auth')
        return null
    } finally {
        isRefreshing = false
    }
}
