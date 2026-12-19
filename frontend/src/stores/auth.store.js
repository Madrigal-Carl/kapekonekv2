import { create } from 'zustand'
import { sessionHint } from '@/api/axios'
import { getMe } from '@/services/auth.service'

/** The signed-in session (`/auth/me`). `status` is 'loading' until the first check finishes. */
export const useAuthStore = create((set) => ({
  session: null,
  status: 'loading',
  setSession: (session) => {
    sessionHint.set(true)
    set({ session, status: 'ready' })
  },
  /** Signed out: the refresh failed (the axios handler) or the password was reset. */
  clear: () => {
    sessionHint.set(false)
    set({ session: null, status: 'ready' })
  },
  /** Swap in the updated user after a profile change (roles and permissions stay). */
  setUser: (user) => set((s) => (s.session ? { session: { ...s.session, user } } : {})),
  /** Re-read the session from the server (boot, after verifying the email). */
  load: async () => {
    try {
      const session = await getMe()
      sessionHint.set(true) // also adopts a session from before the hint existed
      set({ session, status: 'ready' })
    } catch {
      // A dead session already cleared the hint (refresh failed); a network error keeps it for the next visit.
      set({ session: null, status: 'ready' })
    }
  },
}))
