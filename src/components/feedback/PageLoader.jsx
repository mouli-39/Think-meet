import { Logo } from "../ui/Logo"

export function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <Logo size={56} animated />
        <p className="text-sm font-medium text-text-secondary animate-pulse">
          Loading ThinkMeet…
        </p>
      </div>
    </div>
  )
}
