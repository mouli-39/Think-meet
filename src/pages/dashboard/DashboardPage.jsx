import { MotionPage, PageHeader } from "../../components/ui/PageHeader"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card"
import { Button } from "../../components/ui/Button"
import { Badge } from "../../components/ui/Badge"
import {
  Activity,
  Calendar,
  Clock,
  FileAudio,
  Mic,
  Plus,
  TrendingUp,
  Users,
  Video,
  Zap,
} from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Link } from "react-router-dom"
import { useDashboard } from "../../hooks/useDashboard"
import { Skeleton } from "../../components/feedback/Skeleton"

export default function DashboardPage() {
  const { stats, loading } = useDashboard()

  if (loading || !stats) {
    return (
      <MotionPage>
        <PageHeader title="Welcome back" description="Loading your dashboard..." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-20" /></CardContent></Card>
          ))}
        </div>
      </MotionPage>
    )
  }

  const statCards = [
    { label: "Total meetings", value: String(stats.stats.totalMeetings), delta: null, icon: Video, tone: "primary" },
    { label: "This week", value: String(stats.stats.weekMeetings), delta: null, icon: Clock, tone: "purple" },
    { label: "Completed summaries", value: String(stats.stats.completedSummaries), delta: null, icon: Zap, tone: "cyan" },
    { label: "Upcoming", value: String(stats.stats.upcomingMeetings), delta: null, icon: Activity, tone: "blue" },
  ]

  return (
    <MotionPage>
      <PageHeader
        title="Welcome back"
        description="Here's what's happening across your meetings today."
        actions={
          <>
            <Button variant="ghost" as={Link} to="/schedule">
              <Calendar className="h-4 w-4" /> Schedule
            </Button>
            <Button as={Link} to="/live-meeting">
              <Plus className="h-4 w-4" /> New meeting
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-start justify-between p-5">
              <div>
                <p className="text-xs uppercase tracking-wide text-text-muted">{s.label}</p>
                <p className="mt-2 text-3xl font-semibold text-text-primary">{s.value}</p>
                {s.delta && (
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-success">
                    <TrendingUp className="h-3 w-3" /> {s.delta}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-surface-2 p-2.5">
                <s.icon className="h-5 w-5 text-primary" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Meeting activity</CardTitle>
            <CardDescription>Sessions processed this week.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-64 items-center justify-center text-text-muted">
              <p className="text-sm">{stats.weekActivity} meetings this week</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Jump back in.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <QuickAction to="/live-meeting" icon={Mic} label="Start live transcription" />
            <QuickAction to="/upload" icon={FileAudio} label="Upload recording" />
            <QuickAction to="/schedule" icon={Calendar} label="Schedule a meeting" />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming</CardTitle>
            <CardDescription>Next scheduled meetings.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {stats.upcomingMeetings.length === 0 && (
              <p className="py-4 text-sm text-text-muted">No upcoming meetings.</p>
            )}
            {stats.upcomingMeetings.map((m) => (
              <div key={m.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-text-primary">{m.title}</p>
                  <p className="text-xs text-text-muted">
                    {new Date(m.scheduledDate).toLocaleDateString()} · {m.duration} min
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="primary">{m.platform?.replace("_", " ")}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent meetings</CardTitle>
            <CardDescription>Open a transcript to revisit notes.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {stats.recentMeetings.length === 0 && (
              <p className="py-4 text-sm text-text-muted">No meetings yet.</p>
            )}
            {stats.recentMeetings.map((m) => (
              <Link
                key={m.id}
                to="/history"
                className="flex items-center justify-between py-3 first:pt-0 last:pb-0 hover:opacity-80"
              >
                <div>
                  <p className="text-sm font-medium text-text-primary">{m.title}</p>
                  <p className="text-xs text-text-muted">
                    {m.duration ? `${m.duration} min` : ""} · {new Date(m.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Badge>{m.status}</Badge>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </MotionPage>
  )
}

function QuickAction({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between rounded-lg border border-border bg-surface-2/40 px-3 py-2.5 text-sm text-text-primary transition hover:border-border-strong hover:bg-surface-2"
    >
      <span className="inline-flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" /> {label}
      </span>
      <span className="text-text-muted">→</span>
    </Link>
  )
}
