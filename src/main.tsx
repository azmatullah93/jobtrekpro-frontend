import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById("root")!).render(
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || "276381320995-uph9r8t7qs7dnj9bu949h5lq5fao23ck.apps.googleusercontent.com"}>
    <App />
  </GoogleOAuthProvider>
);
