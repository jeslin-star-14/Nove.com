import React, { useEffect } from 'react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { AppRouter } from '@/router'
import { useAuthStore } from '@/store/authStore'
import { authService } from '@/services/authService'

/**
 * Root application component.
 *
 * Responsibilities:
 * - Wrap the entire app in a top-level error boundary so a crash in one
 *   route doesn't take down the whole SPA.
 * - On initial mount, if a persisted access token exists, silently
 *   verify/refresh the session by calling /auth/me. This keeps the
 *   Zustand auth store in sync with the server on page reload.
 */
export default function App() {
  const { accessToken, isAuthenticated, updateUser, logout } = useAuthStore()

  useEffect(() => {
    // Skip /me call for now - endpoint not implemented yet
    // if (!accessToken || !isAuthenticated) return

    // authService
    //   .getMe()
    //   .then(({ data }) => updateUser(data.data))
    //   .catch(() => {
    //     // Token invalid/expired and refresh failed — clear local session
    //     logout()
    //   })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <ErrorBoundary>
      <AppRouter />
    </ErrorBoundary>
  )
}