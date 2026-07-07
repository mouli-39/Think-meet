import { create } from "zustand"

const STORAGE_KEY = "thinkmeet-ui"

function loadCollapsed() {
  if (typeof window === "undefined") return false
  return localStorage.getItem(STORAGE_KEY) === "collapsed"
}

export const useUIStore = create((set, get) => ({
  sidebarCollapsed: loadCollapsed(),
  mobileSidebarOpen: false,
  commandOpen: false,
  toggleSidebar: () => {
    const next = !get().sidebarCollapsed
    localStorage.setItem(STORAGE_KEY, next ? "collapsed" : "expanded")
    set({ sidebarCollapsed: next })
  },
  setMobileSidebar: (open) => set({ mobileSidebarOpen: open }),
  setCommandOpen: (open) => set({ commandOpen: open }),
}))
