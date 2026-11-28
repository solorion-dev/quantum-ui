import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useSettings, resolveTheme } from './lib/settings'
import { RequireAuth, RequirePermission } from './lib/auth'
import { MODULES, FEATURES, APP } from './app.config'
import { TooltipProvider } from './components/ui/overlays'
import { Spinner } from './components/ui/core'
import AppShell from './layout/AppShell'

/* Routes are generated from MODULES in app.config.js. */
const ACTIVE = MODULES.filter((m) => !m.feature || FEATURES[m.feature])
const PAGES = Object.fromEntries(ACTIVE.map((m) => [m.id, lazy(m.load)]))

const KitIndex = lazy(() => import('./pages/KitIndex'))
const KitPage = lazy(() => import('./pages/KitPage'))
const Settings = lazy(() => import('./pages/Settings'))
const Website = lazy(() => import('./pages/Website'))
const SignIn = lazy(() => import('./pages/SignIn'))
const NotFound = lazy(() => import('./pages/NotFound'))
const CreatorPreview = lazy(() => import('./pages/CreatorPreview'))

const Loading = () => (
  <div className="center" style={{ minHeight: '50vh' }}><Spinner size="lg" /></div>
)

export default function App() {
  const { settings } = useSettings()
  return (
    <TooltipProvider>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={FEATURES.website ? <Website /> : <Navigate to={APP.home} replace />} />
          <Route path="/signin" element={<SignIn />} />
          {FEATURES.creator && <Route path="/preview/:id" element={<RequireAuth><CreatorPreview /></RequireAuth>} />}
          <Route element={<RequireAuth><AppShell /></RequireAuth>}>
            {ACTIVE.map((m) => {
              const Page = PAGES[m.id]
              return <Route key={m.id} path={m.path} element={m.permission ? <RequirePermission perm={m.permission}><Page /></RequirePermission> : <Page />} />
            })}
            {FEATURES.kit && <Route path="/kit" element={<KitIndex />} />}
            {FEATURES.kit && <Route path="/kit/:slug" element={<KitPage />} />}
            <Route path="/settings" element={<Settings />} />
            <Route path="/home" element={<Navigate to={APP.home} replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
      <Toaster
        position="bottom-right"
        theme={resolveTheme(settings.mode)}
        toastOptions={{ className: 'q-toast' }}
        closeButton
      />
    </TooltipProvider>
  )
}
