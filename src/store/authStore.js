import { create } from "zustand"

const STORAGE_KEY = "thinkmeet-auth"

function loadUser() {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useAuthStore = create((set) => ({
  user: loadUser(),
  isAuthenticated: !!loadUser(),
  login: (user, accessToken) => {
    const data = {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar || null,
      role: user.role || "user",
      company: user.company || null,
      accessToken: accessToken,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    set({ user: data, isAuthenticated: true })
  },
  updateUser: (patch) => {
    set((state) => {
      const data = { ...state.user, ...patch }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      return { user: data }
    })
  },
  logout: () => {
    localStorage.removeItem(STORAGE_KEY)
    set({ user: null, isAuthenticated: false })
  },
}))
