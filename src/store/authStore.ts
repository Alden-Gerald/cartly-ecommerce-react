import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { loginWithDummyJson, registerWithDummyJson } from '@/api/auth'
import type { LocalAccount, User } from '@/types/user'

export interface RegisterInput {
  firstName: string
  lastName: string
  username: string
  email: string
  password: string
  phone?: string
  image?: string
}

export type ProfileUpdate = Pick<User, 'firstName' | 'lastName' | 'email' | 'phone' | 'image'>

interface AuthState {
  user: User | null
  /** Accounts created on this device through the Create Profile page. */
  accounts: LocalAccount[]
  /** Profile edits made to demo (DummyJSON) accounts, keyed by username. */
  demoOverrides: Record<string, ProfileUpdate>
  register: (input: RegisterInput) => Promise<User>
  login: (username: string, password: string) => Promise<User>
  /**
   * Path the user signed out from. That page (e.g. /profile) then sends them home
   * instead of to /login. Not persisted.
   */
  signedOutFrom: string | null
  logout: (fromPath?: string) => void
  updateProfile: (update: ProfileUpdate) => void
}

const toPublicUser = ({ password: _password, ...user }: LocalAccount): User => user

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accounts: [],
      demoOverrides: {},
      signedOutFrom: null,

      async register(input) {
        const username = input.username.trim().toLowerCase()
        if (get().accounts.some((a) => a.username === username)) {
          throw new Error('That username is already taken on this device.')
        }
        if (get().accounts.some((a) => a.email.toLowerCase() === input.email.toLowerCase())) {
          throw new Error('An account with this email already exists.')
        }

        // Simulated API call: DummyJSON returns an id but does not store the user.
        let id: LocalAccount['id'] = crypto.randomUUID()
        try {
          const res = await registerWithDummyJson({ ...input, username })
          id = `${res.id}-${id.slice(0, 8)}`
        } catch {
          // Offline or API down: keep the local id, registration still works on this device.
        }

        const account: LocalAccount = {
          id,
          firstName: input.firstName.trim(),
          lastName: input.lastName.trim(),
          username,
          email: input.email.trim(),
          phone: input.phone?.trim() || undefined,
          image: input.image?.trim() || undefined,
          password: input.password,
          source: 'local',
        }
        const user = toPublicUser(account)
        set((s) => ({ accounts: [...s.accounts, account], user, signedOutFrom: null }))
        return user
      },

      async login(username, password) {
        const name = username.trim().toLowerCase()
        const local = get().accounts.find((a) => a.username === name || a.email.toLowerCase() === name)
        if (local) {
          if (local.password !== password) throw new Error('Incorrect password.')
          const user = toPublicUser(local)
          set({ user, signedOutFrom: null })
          return user
        }

        const remote = await loginWithDummyJson(name, password).catch(() => {
          throw new Error('Account not found or password is incorrect.')
        })
        const user = { ...remote, ...get().demoOverrides[remote.username] }
        set({ user, signedOutFrom: null })
        return user
      },

      logout: (fromPath) => set({ user: null, signedOutFrom: fromPath ?? null }),

      updateProfile(update) {
        const current = get().user
        if (!current) return
        const user = { ...current, ...update }
        if (current.source === 'local') {
          set((s) => ({
            user,
            accounts: s.accounts.map((a) => (a.id === current.id ? { ...a, ...update } : a)),
          }))
        } else {
          set((s) => ({ user, demoOverrides: { ...s.demoOverrides, [current.username]: update } }))
        }
      },
    }),
    {
      name: 'cartly-auth',
      partialize: ({ signedOutFrom: _s, ...rest }) => rest,
      // v1: the separate "guest" user was removed; signed-out visitors are simply `user: null`.
      version: 1,
      migrate: (persisted) => {
        const state = persisted as Partial<AuthState>
        return { ...state, user: (state.user?.source as string) === 'guest' ? null : (state.user ?? null) } as AuthState
      },
    },
  ),
)
