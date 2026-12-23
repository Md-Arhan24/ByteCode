import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google';

import './index.css'
import App from './App.jsx'
const clientId = "980247306871-p1cdrqskun714e2d0e4oq51ia7cd4kld.apps.googleusercontent.com";
createRoot(document.getElementById('root')).render(
   <GoogleOAuthProvider clientId={clientId}>
      <App />
    </GoogleOAuthProvider>
)
