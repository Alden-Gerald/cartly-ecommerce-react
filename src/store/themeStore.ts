import { create } from 'zustand'

type Theme = 'light' | 'dark'
const STORAGE_KEY = 'cartly-theme'

const initialTheme = (): Theme =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light'

interface ThemeState {
  theme: Theme
  toggle: () => void
}

export const useThemeStore = create<ThemeState>()((set, get) => ({
  theme: initialTheme(),
  toggle() {
    const theme: Theme = get().theme === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // storage unavailable (private mode): theme still applies for this visit
    }
    set({ theme })
  },
}))
