import { Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './useAuth'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import UserOverviewPage from './pages/UserOverviewPage'
import '../styles/pushups/pushups-app.css'

function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  return user ? <>{children}</> : <Navigate to="/pushups" replace />
}

function RedirectIfAuthed({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  return user ? <Navigate to="/pushups" replace /> : <>{children}</>
}

function PushupsRoutes() {
  const { isLoading, user } = useAuth()

  if (isLoading) {
    return (
      <div className="pushups-app__loading" role="status" aria-live="polite">
        Loading…
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={user ? <DashboardPage /> : <LoginPage />} />
      <Route
        path="/register"
        element={
          <RedirectIfAuthed>
            <RegisterPage />
          </RedirectIfAuthed>
        }
      />
      <Route
        path="/users/:username"
        element={
          <RequireAuth>
            <UserOverviewPage />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/pushups" replace />} />
    </Routes>
  )
}

function PushupsApp() {
  return (
    <div className="pushups-app">
      <AuthProvider>
        <PushupsRoutes />
      </AuthProvider>
    </div>
  )
}

export default PushupsApp
