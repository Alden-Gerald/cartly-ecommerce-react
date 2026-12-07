import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuthStore } from '@/store/authStore'

/** Checkout, profile and orders need an account; others go to /login and come back afterwards. */
export function ProtectedRoute() {
  const user = useAuthStore((s) => s.user)
  const signedOutFrom = useAuthStore((s) => s.signedOutFrom)
  const location = useLocation()
  if (!user) {
    // Signing out on this page goes home, like most stores; otherwise ask to sign in.
    if (signedOutFrom === location.pathname) return <Navigate to="/" replace />
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}

/** Login / register pages: signed-in users are sent back to the store. */
export function GuestRoute() {
  const user = useAuthStore((s) => s.user)
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
