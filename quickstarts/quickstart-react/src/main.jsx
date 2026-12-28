import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { applyDevtoolsOverrides } from '@thunderid/devtools'
import { ThunderIDDevtools } from '@thunderid/devtools/react'
import { ThunderIDProvider } from '@thunderid/react'
import App from './App.jsx'
import ConfigNotice from './components/ConfigNotice.jsx'
import './index.css'

const REQUIRED_ENV_VARS = ['VITE_THUNDERID_CLIENT_ID', 'VITE_THUNDERID_BASE_URL']
const missingEnvVars = REQUIRED_ENV_VARS.filter((key) => !import.meta.env[key])

const config = {
  clientId: import.meta.env.VITE_THUNDERID_CLIENT_ID,
  baseUrl: import.meta.env.VITE_THUNDERID_BASE_URL,
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {missingEnvVars.length > 0 ? (
      <ConfigNotice missing={missingEnvVars} />
    ) : (
      <ThunderIDProvider {...(import.meta.env.DEV ? applyDevtoolsOverrides(config) : config)}>
        <App />
        {/* ThunderID DevTools: view and change the SDK's configuration during development. */}
        {import.meta.env.DEV && <ThunderIDDevtools />}
      </ThunderIDProvider>
    )}
  </StrictMode>
)
