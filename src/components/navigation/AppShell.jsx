import { useState } from "react"
import { Outlet } from "react-router-dom"
import { Sidebar } from "./Sidebar"
import { TopNavbar } from "./TopNavbar"
import { CommandPalette } from "./CommandPalette"
import { useUIStore } from "../../store/uiStore"

export function AppShell() {
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed)

  return (
    <div className="flex min-h-screen bg-background theme-transition">
      <Sidebar />
      <div
        className="flex min-h-screen flex-1 flex-col transition-[margin] duration-300"
        style={{ marginLeft: 0 }}
      >
        <TopNavbar />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
      <CommandPalette />
    </div>
  )
}
