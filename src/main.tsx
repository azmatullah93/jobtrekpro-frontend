import EventProvider from '@/providers/event-provider'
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

createRoot(document.getElementById('root')!).render(
  <EventProvider>
    <App />
  </EventProvider>
)
