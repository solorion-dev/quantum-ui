import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

// Self-hosted, open-source fonts (Fontsource · OFL)
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/playfair-display'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'

import 'react-day-picker/style.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/components.css'
import './styles/layout.css'
import './styles/system.css'
import './styles/creator.css'
import './motion'

import { QueryClientProvider } from '@tanstack/react-query'
import { SettingsProvider } from './lib/settings'
import { I18nProvider } from './lib/i18n'
import { AuthProvider } from './lib/auth'
import { queryClient } from './lib/query'
import { installGlobalErrorHandlers } from './lib/errors'
import { ErrorBoundary } from './components/system/ErrorBoundary'
import App from './App'

installGlobalErrorHandlers()

/* Provider order: settings → i18n → auth → data → router → app. */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SettingsProvider>
      <I18nProvider>
        <AuthProvider>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter>
              <ErrorBoundary name="root">
                <App />
              </ErrorBoundary>
            </BrowserRouter>
          </QueryClientProvider>
        </AuthProvider>
      </I18nProvider>
    </SettingsProvider>
  </StrictMode>
)
