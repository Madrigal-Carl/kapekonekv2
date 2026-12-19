import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { sessionHint } from '@/api/axios'
import { PageSpinner } from '@/components/ui/Spinner'
import { homeFor } from '@/constants/roles'
import { useAuth } from '@/hooks/useAuth'
import { safeRedirect } from '@/lib/safeRedirect'
import { Forbidden } from '@/pages/errors/Forbidden'

/** Public pages wait for the session check only when this browser has signed in; guests see the page at once. */
const mayBeSignedIn = (isLoading) => isLoading && sessionHint.has()

/**
 * Storefront pages: guests and the given roles (buyers by default; farmers shop too, PHASE-2-SPEC §3.7); other roles go to their dashboard.
 * @param {{ roles?: string[] }} props
 */
export function StorefrontRoute({ roles: allowed = ['buyer'] }) {
  const { isLoading, isAuthenticated, roles, mustChangePassword } = useAuth()
  if (mayBeSignedIn(isLoading)) return <PageSpinner />
  if (mustChangePassword) return <Navigate to="/set-password" replace />
  if (isAuthenticated && !allowed.some((r) => roles.includes(r))) return <Navigate to="/dashboard/overview" replace />
  return <Outlet />
}

/** Login, register, forgot password: signed-in users leave (unverified buyers to verify first). */
export function GuestRoute() {
  const { isLoading, isAuthenticated, mustVerify, mustChangePassword, roles } = useAuth()
  const [params] = useSearchParams()
  if (mayBeSignedIn(isLoading)) return <PageSpinner />
  if (mustChangePassword) return <Navigate to="/set-password" replace />
  if (isAuthenticated) {
    return <Navigate to={mustVerify ? '/verify-email' : safeRedirect(params.get('redirect'), homeFor(roles))} replace />
  }
  return <Outlet />
}

/**
 * Signed-in pages. Guests go to login and come back; a temporary password is replaced first;
 * unverified buyers and farmers verify first when required.
 * @param {{ roles?: string[], permissions?: string[], requireVerified?: boolean }} props
 */
export function ProtectedRoute({ roles: allowedRoles, permissions: required, requireVerified = false }) {
  const { isLoading, isAuthenticated, mustVerify, mustChangePassword, roles, permissions } = useAuth()
  const location = useLocation()
  if (isLoading) return <PageSpinner />
  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />
  }
  if (mustChangePassword) return <Navigate to="/set-password" replace />
  if (requireVerified && mustVerify) return <Navigate to="/verify-email" replace />
  const roleOk = !allowedRoles || allowedRoles.some((r) => roles.includes(r))
  const permOk = !required || roles.includes('kaluppa') || required.every((p) => permissions.includes(p))
  if (!roleOk || !permOk) return <Forbidden />
  return <Outlet />
}
