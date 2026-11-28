import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useSettings, resolveTheme } from './lib/settings'
import { TooltipProvider } from './components/ui/overlays'
import { Spinner } from './components/ui/core'
import AppShell from './layout/AppShell'

const Dashboard = lazy(() => import('./pages/app/Dashboard'))
const Chat = lazy(() => import('./pages/app/Chat'))
const Models = lazy(() => import('./pages/app/Models'))
const Agents = lazy(() => import('./pages/app/Agents'))
const Memory = lazy(() => import('./pages/app/Memory'))
const Tasks = lazy(() => import('./pages/app/Tasks'))
const Tritium = lazy(() => import('./pages/app/Tritium'))
const KitIndex = lazy(() => import('./pages/KitIndex'))
const KitPage = lazy(() => import('./pages/KitPage'))
const Settings = lazy(() => import('./pages/Settings'))
const Website = lazy(() => import('./pages/Website'))
const SignIn = lazy(() => import('./pages/SignIn'))
const NotFound = lazy(() => import('./pages/NotFound'))

const Loading = () => (
  <div className="center" style={{ minHeight: '50vh' }}><Spinner size="lg" /></div>
)

export default function App() {
  const { settings } = useSettings()
  return (
    <TooltipProvider>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Website />} />
          <Route path="/signin" element={<SignIn />} />
          <Route element={<AppShell />}>
            <Route path="/app" element={<Dashboard />} />
            <Route path="/app/chat" element={<Chat />} />
            <Route path="/app/models" element={<Models />} />
            <Route path="/app/agents" element={<Agents />} />
            <Route path="/app/memory" element={<Memory />} />
            <Route path="/app/tasks" element={<Tasks />} />
            <Route path="/app/tritium" element={<Tritium />} />
            <Route path="/kit" element={<KitIndex />} />
            <Route path="/kit/:slug" element={<KitPage />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/home" element={<Navigate to="/app" replace />} />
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
