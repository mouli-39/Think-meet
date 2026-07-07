import {
  LayoutDashboard,
  Radio,
  Upload,
  History,
  Calendar,
  Settings,
} from "lucide-react"

export const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Live Meeting", icon: Radio, path: "/live-meeting" },
  { label: "Upload", icon: Upload, path: "/upload" },
  { label: "History", icon: History, path: "/history" },
  { label: "Schedule", icon: Calendar, path: "/schedule" },
  { label: "Settings", icon: Settings, path: "/settings" },
]
