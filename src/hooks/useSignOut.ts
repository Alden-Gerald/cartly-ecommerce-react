import { useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/authStore'

/** Signs out and returns to the home page (not the login page), wherever the user was. */
export function useSignOut() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const logout = useAuthStore((s) => s.logout)
  return () => {
    // Passing the current path lets a protected page send the user home instead of to /login.
    logout(pathname)
    void navigate('/')
    toast('Signed out', { description: 'You can keep browsing as a guest.' })
  }
}
