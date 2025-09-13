import EventProvider from '@/providers/event-provider'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Debug environment variables
console.log('Environment variables:', {
  NODE_ENV: import.meta.env.MODE,
  VITE_GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID,
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME
})

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '27638132099-uph9r8t7qs7dnj9bu949h5lq5fao23ck.apps.googleusercontent.com'

console.log('Using Google Client ID:', googleClientId)

createRoot(document.getElementById('root')!).render(
  <EventProvider>
    <GoogleOAuthProvider
      clientId={googleClientId}
    >
      <App />
    </GoogleOAuthProvider>
  </EventProvider>
)
