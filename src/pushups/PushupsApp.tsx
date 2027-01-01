import { Navigate, Route, Routes } from 'react-router-dom'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './useAuth'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import UserOverviewPage from './pages/UserOverviewPage'
import ProfilePage from './pages/ProfilePage'
import AdminPasswordResetPage from './pages/AdminPasswordResetPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import '../styles/pushups/pushups-app.css'

function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  return user ? <>{children}</> : <Navigate to="/pushups" replace />
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  return user?.role === 'ADMIN' ? <>{children}</> : <Navigate to="/pushups" replace />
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
      <Route
        path="/profile"
        element={
          <RequireAuth>
            <ProfilePage />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/password-reset"
        element={
          <RequireAdmin>
            <AdminPasswordResetPage />
          </RequireAdmin>
        }
      />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="*" element={<Navigate to="/pushups" replace />} />
    </Routes>
  )
}

function PushupsApp() {
  // The portfolio's body background is blue; override it to match the
  // Pushups dark theme so mobile overscroll/rubber-band areas (top and
  // bottom of the screen) don't flash blue while on this page.
  useEffect(() => {
    const previousBackground = document.body.style.backgroundColor
    document.body.style.backgroundColor = '#0f1115'
    return () => {
      document.body.style.backgroundColor = previousBackground
    }
  }, [])

  return (
    <div className="pushups-app">
      <AuthProvider>
        <PushupsRoutes />
      </AuthProvider>
    </div>
  )
}

export default PushupsApp
