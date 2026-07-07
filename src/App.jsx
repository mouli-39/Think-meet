import { Suspense, lazy } from "react"
import { Routes, Route, Navigate, useLocation } from "react-router-dom"
import { AnimatePresence } from "framer-motion"
import { useAuthStore } from "./store/authStore"
import { AppShell } from "./components/navigation/AppShell"
import { PageLoader } from "./components/feedback/PageLoader"

const LandingPage = lazy(() => import("./pages/LandingPage"))
const LoginPage = lazy(() => import("./pages/auth/LoginPage"))
const SignupPage = lazy(() => import("./pages/auth/SignupPage"))
const OtpPage = lazy(() => import("./pages/auth/OtpPage"))
const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"))
const LiveMeetingPage = lazy(() => import("./pages/live-meeting/LiveMeetingPage"))
const UploadPage = lazy(() => import("./pages/upload/UploadPage"))
const HistoryPage = lazy(() => import("./pages/history/HistoryPage"))
const SchedulePage = lazy(() => import("./pages/schedule/SchedulePage"))
const SettingsPage = lazy(() => import("./pages/settings/SettingsPage"))

function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const location = useLocation()
  return (
    <Suspense fallback={<PageLoader />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/verify" element={<OtpPage />} />

          <Route
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/live-meeting" element={<LiveMeetingPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  )
}
