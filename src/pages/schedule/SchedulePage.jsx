import { useState, useEffect, useCallback } from "react"
import { toast } from "sonner"
import { Calendar, List, Plus, X } from "lucide-react"
import { HowItWorks } from "../../components/schedule/HowItWorks"
import { MotionPage, PageHeader } from "../../components/ui/PageHeader"
import { Button } from "../../components/ui/Button"
import { Modal } from "../../components/ui/Modal"
import { ScheduleForm } from "../../components/schedule/ScheduleForm"
import { MeetingCard, MeetingCardSkeleton } from "../../components/schedule/MeetingCard"
import { useSchedules, useScheduleForm } from "../../hooks/useSchedules"
import { useSocket } from "../../hooks/useSocket"
import * as scheduleApi from "../../services/scheduleApi"
import { cn } from "../../utils/cn"

export default function SchedulePage() {
  const [view, setView] = useState("all")
  const [showForm, setShowForm] = useState(false)
  const [editingMeeting, setEditingMeeting] = useState(null)
  const { schedules, loading, refetch } = useSchedules({ limit: 50 })
  const { create, update, submitting, error: formError } = useScheduleForm(refetch)

  const [liveStatuses, setLiveStatuses] = useState({})

  const onStatusUpdate = useCallback((data) => {
    setLiveStatuses((prev) => ({
      ...prev,
      [data.scheduleId]: { status: data.status, updatedAt: data.updatedAt },
    }))
    toast.info(`Meeting status updated: ${data.status}`)
  }, [])

  const onReminder = useCallback((data) => {
    toast(`"${data.title}" starts in ${data.startsInMin} minutes`, {
      icon: "⏰",
    })
  }, [])

  const { joinScheduleRoom, leaveScheduleRoom } = useSocket({ onStatusUpdate, onReminder })

  useEffect(() => {
    schedules.forEach((s) => {
      if (s.status === "scheduled" || s.status === "joining") {
        joinScheduleRoom(s.id)
      }
    })
    return () => {
      schedules.forEach((s) => leaveScheduleRoom(s.id))
    }
  }, [schedules, joinScheduleRoom, leaveScheduleRoom])

  const allMeetings = schedules.map((m) => ({
    ...m,
    status: liveStatuses[m.id]?.status || m.status,
  }))

  const upcomingMeetings = allMeetings.filter(
    (m) => ["scheduled", "joining", "recording", "processing", "generating_summary", "sending_email"].includes(m.status)
  )

  const pastMeetings = allMeetings.filter(
    (m) => ["completed", "failed", "cancelled"].includes(m.status)
  )

  const displayedMeetings = view === "upcoming" ? upcomingMeetings : allMeetings

  async function handleCreate(data) {
    const ok = await create(data)
    if (ok) {
      toast.success("Meeting scheduled")
      setShowForm(false)
    }
  }

  async function handleUpdate(data) {
    if (!editingMeeting) return
    const ok = await update(editingMeeting.id, data)
    if (ok) {
      toast.success("Meeting updated")
      setEditingMeeting(null)
      setShowForm(false)
    }
  }

  async function handleDelete(meeting) {
    try {
      await scheduleApi.deleteSchedule(meeting.id)
      toast.success("Meeting deleted")
      refetch()
    } catch {
      toast.error("Failed to delete meeting")
    }
  }

  async function handleDuplicate(meeting) {
    try {
      await scheduleApi.duplicateSchedule(meeting.id)
      toast.success("Meeting duplicated")
      refetch()
    } catch {
      toast.error("Failed to duplicate meeting")
    }
  }

  function handleEdit(meeting) {
    setEditingMeeting(meeting)
    setShowForm(true)
  }

  function handleView(meeting) {
    toast.message(meeting.title, {
      description: `Platform: ${meeting.platform}\nStatus: ${meeting.status}\nDuration: ${meeting.duration} min`,
    })
  }

  function handleClear() {
    setEditingMeeting(null)
  }

  const isFormOpen = showForm || editingMeeting

  return (
    <MotionPage>
      <PageHeader
        title="Schedule Meetings"
        description="Plan meetings and let ThinkMeet handle the rest."
        actions={
          <Button onClick={() => { setShowForm(!showForm); setEditingMeeting(null) }} className="gap-2">
            {isFormOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {isFormOpen ? "Close" : "New Meeting"}
          </Button>
        }
      />

      <HowItWorks />

      <Modal
        open={isFormOpen}
        onClose={() => { setShowForm(false); setEditingMeeting(null) }}
        title={editingMeeting ? "Edit Schedule" : "Schedule a Meeting"}
        size="lg"
      >
        <ScheduleForm
          key={editingMeeting?.id || "new"}
          onSubmit={editingMeeting ? handleUpdate : handleCreate}
          onClear={handleClear}
          submitting={submitting}
          error={formError}
          initialData={editingMeeting}
          isEditing={!!editingMeeting}
        />
      </Modal>

      <div className="grid grid-cols-1 gap-6">
        <div>
          <div className="mb-4 flex items-center gap-2">
            <div className="flex overflow-hidden rounded-lg border border-border-strong">
              <button
                onClick={() => setView("all")}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition-colors",
                  view === "all"
                    ? "bg-surface text-text-primary"
                    : "bg-transparent text-text-secondary hover:text-text-primary",
                )}
              >
                <List className="h-3.5 w-3.5" />
                All Meetings
              </button>
              <button
                onClick={() => setView("upcoming")}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition-colors",
                  view === "upcoming"
                    ? "bg-surface text-text-primary"
                    : "bg-transparent text-text-secondary hover:text-text-primary",
                )}
              >
                <Calendar className="h-3.5 w-3.5" />
                Upcoming
                {upcomingMeetings.length > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                    {upcomingMeetings.length}
                  </span>
                )}
              </button>
            </div>
            <p className="text-xs text-text-muted ml-auto">
              {displayedMeetings.length} meeting{displayedMeetings.length !== 1 ? "s" : ""}
            </p>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <MeetingCardSkeleton key={i} />)}
            </div>
          ) : displayedMeetings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong py-16">
              <Calendar className="mb-3 h-10 w-10 text-text-muted" />
              <p className="text-sm font-medium text-text-secondary">No meetings found</p>
              <p className="mt-1 text-xs text-text-muted">
                {view === "upcoming" ? "No upcoming meetings scheduled" : "Schedule your first meeting"}
              </p>
              <Button variant="outline" size="sm" className="mt-4 gap-2" onClick={() => setShowForm(true)}>
                <Plus className="h-3.5 w-3.5" /> Schedule Meeting
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {view === "all" && upcomingMeetings.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Upcoming
                  </p>
                  <div className="space-y-3">
                    {upcomingMeetings.map((m, i) => (
                      <MeetingCard
                        key={m.id}
                        meeting={m}
                        index={i}
                        onView={handleView}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onDuplicate={handleDuplicate}
                      />
                    ))}
                  </div>
                </div>
              )}
              {view === "all" && pastMeetings.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Past
                  </p>
                  <div className="space-y-3">
                    {pastMeetings.map((m, i) => (
                      <MeetingCard
                        key={m.id}
                        meeting={m}
                        index={i}
                        onView={handleView}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onDuplicate={handleDuplicate}
                      />
                    ))}
                  </div>
                </div>
              )}
              {view === "upcoming" && upcomingMeetings.length > 0 && (
                <div className="space-y-3">
                  {upcomingMeetings.map((m, i) => (
                    <MeetingCard
                      key={m.id}
                      meeting={m}
                      index={i}
                      onView={handleView}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onDuplicate={handleDuplicate}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </MotionPage>
  )
}
