import { NavLink, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { PanelLeftClose, PanelLeft, LogOut, X } from "lucide-react"
import { navItems } from "../../constants/navigation"
import { useUIStore } from "../../store/uiStore"
import { useAuthStore } from "../../store/authStore"
import { LogoWordmark, Logo } from "../ui/Logo"
import { Tooltip } from "../ui/Tooltip"
import { Avatar } from "../ui/Avatar"
import { cn } from "../../utils/cn"

function NavLinks({ collapsed, onNavigate }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {navItems.map((item) => (
        <Tooltip key={item.path} content={item.label} position="right" disabled={!collapsed}>
          <NavLink
            to={item.path}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors w-full",
                isActive
                  ? "text-text-primary"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-2",
                collapsed && "justify-center px-0",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-surface-2 border border-border"
                    transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
                  />
                )}
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full gradient-brand" />
                )}
                <item.icon
                  size={19}
                  className={cn("relative z-10 shrink-0", isActive && "text-primary")}
                />
                {!collapsed && <span className="relative z-10">{item.label}</span>}
              </>
            )}
          </NavLink>
        </Tooltip>
      ))}
    </nav>
  )
}

function SidebarContent({ collapsed, onNavigate }) {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  function handleLogout() {
    logout()
    navigate("/login")
  }

  return (
    <>
      <div className={cn("flex h-16 items-center px-5", collapsed && "justify-center px-0")}>
        {collapsed ? <Logo size={32} /> : <LogoWordmark size={32} />}
      </div>

      <NavLinks collapsed={collapsed} onNavigate={onNavigate} />

      <div className="mt-auto p-3">
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg border border-border bg-surface-2/50 p-2.5",
            collapsed && "justify-center",
          )}
        >
          <Avatar name={user?.name} size="sm" color="linear-gradient(135deg,#8b5cf6,#06b6d4)" />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-text-primary">{user?.name}</p>
              <p className="truncate text-xs text-text-secondary">{user?.email}</p>
            </div>
          )}
          {!collapsed && (
            <Tooltip content="Logout" position="top">
              <button
                onClick={handleLogout}
                aria-label="Logout"
                className="rounded-md p-1.5 text-text-secondary hover:bg-surface hover:text-danger transition-colors"
              >
                <LogOut size={16} />
              </button>
            </Tooltip>
          )}
        </div>
        {collapsed && (
          <Tooltip content="Logout" position="right">
            <button
              onClick={handleLogout}
              aria-label="Logout"
              className="mt-2 flex w-full items-center justify-center rounded-lg py-2 text-text-secondary hover:bg-surface-2 hover:text-danger transition-colors"
            >
              <LogOut size={18} />
            </button>
          </Tooltip>
        )}
      </div>
    </>
  )
}

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, mobileSidebarOpen, setMobileSidebar } = useUIStore()

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: sidebarCollapsed ? 76 : 264 }}
        transition={{ type: "spring", duration: 0.4, bounce: 0 }}
        className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-secondary-bg lg:flex"
      >
        <SidebarContent collapsed={sidebarCollapsed} />
        <button
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
          className="absolute -right-3 top-20 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-border-strong bg-surface text-text-secondary shadow-md hover:text-text-primary transition-colors"
        >
          {sidebarCollapsed ? <PanelLeft size={13} /> : <PanelLeftClose size={13} />}
        </button>
      </motion.aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-[90] lg:hidden">
            <motion.div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebar(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", duration: 0.4, bounce: 0 }}
              className="absolute left-0 top-0 flex h-full w-72 flex-col border-r border-border bg-secondary-bg"
            >
              <button
                onClick={() => setMobileSidebar(false)}
                aria-label="Close menu"
                className="absolute right-3 top-5 z-20 rounded-md p-1.5 text-text-secondary hover:bg-surface-2"
              >
                <X size={18} />
              </button>
              <SidebarContent collapsed={false} onNavigate={() => setMobileSidebar(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
