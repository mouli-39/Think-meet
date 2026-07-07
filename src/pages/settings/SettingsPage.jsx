import { useState, useEffect } from "react"
import { MotionPage, PageHeader } from "../../components/ui/PageHeader"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card"
import { Button } from "../../components/ui/Button"
import { Badge } from "../../components/ui/Badge"
import { Field, Label, Select } from "../../components/ui/Input"
import { useProfile } from "../../hooks/useProfile"
import { Skeleton } from "../../components/feedback/Skeleton"
import { Bell, CreditCard, Globe, Lock, Palette, User } from "lucide-react"

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Lock },
  { id: "integrations", label: "Integrations", icon: Globe },
  { id: "billing", label: "Billing", icon: CreditCard },
]

export default function SettingsPage() {
  const [tab, setTab] = useState("profile")

  return (
    <MotionPage>
      <PageHeader
        title="Settings"
        description="Manage your account, workspace, and integrations."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr]">
        <Card>
          <CardContent className="p-2">
            <nav className="flex flex-col gap-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                    tab === t.id
                      ? "bg-primary/10 text-primary"
                      : "text-text-secondary hover:bg-surface-2 hover:text-text-primary"
                  }`}
                >
                  <t.icon className="h-4 w-4" /> {t.label}
                </button>
              ))}
            </nav>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {tab === "profile" && <ProfilePanel />}
          {tab === "appearance" && <AppearancePanel />}
          {tab === "notifications" && <NotificationsPanel />}
          {tab === "security" && <SecurityPanel />}
          {tab === "integrations" && <IntegrationsPanel />}
          {tab === "billing" && <BillingPanel />}
        </div>
      </div>
    </MotionPage>
  )
}

function Panel({ title, description, children, footer }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
      {footer && (
        <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3">
          {footer}
        </div>
      )}
    </Card>
  )
}

function ProfilePanel() {
  const { profile, loading, save, error } = useProfile()
  const [name, setName] = useState("")
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (profile?.name) setName(profile.name)
  }, [profile?.name])

  if (loading && !profile) {
    return <Panel title="Profile" description="Loading..."><Skeleton className="h-40" /></Panel>
  }

  const displayName = name || profile?.name || ""
  const displayEmail = profile?.email || ""
  const displayRole = profile?.role || ""

  async function handleSave() {
    if (!name) return
    setSaving(true)
    const ok = await save({ name })
    setSaving(false)
    if (ok) setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleCancel() {
    setName(profile?.name || "")
  }

  return (
    <Panel
      title="Profile"
      description="This information is visible to your team."
      footer={
        <>
          <Button variant="ghost" onClick={handleCancel}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : saved ? "Saved!" : "Save changes"}
          </Button>
        </>
      }
    >
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
          {displayName.charAt(0) || "U"}
        </div>
        <div>
          <Button variant="secondary" size="sm">Change photo</Button>
          <p className="mt-1 text-xs text-text-muted">PNG or JPG, max 2 MB.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" value={displayName} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        <Field label="Email" type="email" value={displayEmail} disabled />
        <Field label="Role" value={displayRole} disabled />
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
    </Panel>
  )
}

function AppearancePanel() {
  return (
    <Panel title="Appearance" description="Pick how Think Meet looks for you.">
      <div className="grid gap-3 sm:grid-cols-3">
        {["System", "Light", "Dark"].map((t) => (
          <label
            key={t}
            className="cursor-pointer rounded-xl border border-border bg-surface-2/40 p-4 text-center transition hover:border-primary"
          >
            <input type="radio" name="theme" defaultChecked={t === "Dark"} className="sr-only" />
            <p className="text-sm font-medium text-text-primary">{t}</p>
            <p className="mt-1 text-xs text-text-muted">{t} theme</p>
          </label>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Accent color</Label>
          <div className="mt-2 flex gap-2">
            {["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"].map((c) => (
              <button
                key={c}
                style={{ background: c }}
                className="h-8 w-8 rounded-full ring-2 ring-transparent transition hover:ring-border-strong"
                aria-label={c}
              />
            ))}
          </div>
        </div>
        <div>
          <Label htmlFor="density">Density</Label>
          <Select id="density" defaultValue="comfortable" className="mt-2">
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
            <option value="spacious">Spacious</option>
          </Select>
        </div>
      </div>
    </Panel>
  )
}

function NotificationsPanel() {
  const rows = [
    { label: "Meeting summaries", desc: "Email when a transcript is ready.", on: true },
    { label: "Action item reminders", desc: "Daily digest at 9 AM.", on: true },
    { label: "Mentions in transcripts", desc: "Push notification when you're mentioned.", on: true },
    { label: "Weekly insights", desc: "Stats and trends each Monday.", on: false },
  ]
  return (
    <Panel title="Notifications" description="Choose what we should ping you about.">
      <div className="divide-y divide-border">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
            <div>
              <p className="text-sm font-medium text-text-primary">{r.label}</p>
              <p className="text-xs text-text-muted">{r.desc}</p>
            </div>
            <input
              type="checkbox"
              defaultChecked={r.on}
              className="h-5 w-9 cursor-pointer appearance-none rounded-full bg-surface-2 transition checked:bg-primary"
            />
          </div>
        ))}
      </div>
    </Panel>
  )
}

function SecurityPanel() {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  function handleUpdatePassword() {
    if (!currentPassword || !newPassword) return
    if (newPassword !== confirmPassword) return
  }

  return (
    <Panel
      title="Security"
      description="Protect your workspace."
      footer={<Button onClick={handleUpdatePassword}>Update password</Button>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Current password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
        <div />
        <Field label="New password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        <Field label="Confirm new password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
      </div>
      <div className="rounded-lg border border-border bg-surface-2/40 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-text-primary">Two-factor authentication</p>
            <p className="text-xs text-text-muted">Add an extra layer of security to your account.</p>
          </div>
          <Badge variant="success">Enabled</Badge>
        </div>
      </div>
    </Panel>
  )
}

function IntegrationsPanel() {
  const items = [
    { name: "Slack", desc: "Post summaries to channels.", on: true },
    { name: "Google Calendar", desc: "Auto-import meetings.", on: true },
    { name: "Notion", desc: "Sync action items to a database.", on: false },
    { name: "Zoom", desc: "Join and record meetings.", on: true },
    { name: "Linear", desc: "Convert action items into issues.", on: false },
  ]
  return (
    <Panel title="Integrations" description="Connect your tools to Think Meet.">
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((i) => (
          <div key={i.name} className="rounded-lg border border-border bg-surface-2/40 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-text-primary">{i.name}</p>
                <p className="text-xs text-text-muted">{i.desc}</p>
              </div>
              {i.on ? <Badge variant="success">Connected</Badge> : <Button size="sm" variant="secondary">Connect</Button>}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function BillingPanel() {
  return (
    <Panel title="Billing" description="Plan, usage, and invoices.">
      <div className="rounded-xl border border-border bg-gradient-to-br from-primary/10 to-brand-purple/10 p-5">
        <div className="flex items-center justify-between">
          <div>
            <Badge variant="primary">Pro plan</Badge>
            <p className="mt-2 text-2xl font-semibold text-text-primary">$24 / month</p>
            <p className="text-xs text-text-muted">Active plan</p>
          </div>
          <Button variant="secondary">Manage plan</Button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Hours used" value="-" />
        <Stat label="Storage" value="-" />
        <Stat label="Seats" value="-" />
      </div>
    </Panel>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-border bg-surface-2/40 p-3">
      <p className="text-xs text-text-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold text-text-primary">{value}</p>
    </div>
  )
}
