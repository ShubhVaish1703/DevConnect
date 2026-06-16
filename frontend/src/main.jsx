import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { GOOGLE_CLIENT_ID } from './utils/constants.js';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
  <GoogleOAuthProvider
    clientId={GOOGLE_CLIENT_ID}
  >
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>
  </GoogleOAuthProvider>,
)
