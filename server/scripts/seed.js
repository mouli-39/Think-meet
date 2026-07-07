import "dotenv/config"
import postgres from "postgres"
import { drizzle } from "drizzle-orm/postgres-js"
import bcrypt from "bcryptjs"
import { eq } from "drizzle-orm"
import { users, schedules, meetings, notifications } from "../db/schema/index.js"

const client = postgres(process.env.DATABASE_URL, { prepare: false })
const db = drizzle(client)

async function seed() {
  console.log("Seeding database...")

  const passwordHash = await bcrypt.hash("demo1234", 12)
  let [user] = await db.insert(users).values({
    name: "Alex Morgan",
    email: "alex@thinkmeet.com",
    passwordHash,
    role: "admin",
    company: "Northwind Labs",
  }).onConflictDoNothing().returning()

  const now = new Date()

  if (!user) {
    const [existing] = await db.select().from(users).where(eq(users.email, "alex@thinkmeet.com")).limit(1)
    if (existing) {
      user = existing
      console.log(`Found existing user: ${user.email}`)
    }
  }

  const userId = user.id

  const existingSchedules = await db.select().from(schedules).where(eq(schedules.userId, userId)).limit(1)
  if (existingSchedules.length === 0) {
    const sampleSchedules = [
      { title: "Q3 Roadmap Review", platform: "google_meet", scheduledDate: new Date(now.getTime() + 24 * 60 * 60 * 1000), duration: 45, timezone: "America/New_York", reminder: 10, emailNotification: true, autoRecording: true, status: "scheduled" },
      { title: "Design Critique", platform: "zoom", scheduledDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), duration: 30, timezone: "America/New_York", reminder: 5, emailNotification: true, autoRecording: false, status: "scheduled" },
      { title: "Customer Advisory Board", platform: "teams", scheduledDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), duration: 60, timezone: "America/New_York", reminder: 15, emailNotification: true, autoRecording: true, status: "scheduled" },
      { title: "Sprint 25 Retro", platform: "google_meet", scheduledDate: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000), duration: 30, timezone: "UTC", reminder: 5, emailNotification: false, autoRecording: false, status: "scheduled" },
      { title: "1:1 — Alex & Priya", platform: "zoom", scheduledDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), duration: 30, timezone: "America/New_York", reminder: 5, emailNotification: true, autoRecording: false, status: "scheduled" },
    ]
    for (const s of sampleSchedules) {
      await db.insert(schedules).values({ userId, ...s })
    }
    console.log(`Seeded ${sampleSchedules.length} sample schedules`)
  } else {
    console.log("Schedules already exist, skipping")
  }

  const existingMeetings = await db.select().from(meetings).where(eq(meetings.userId, userId)).limit(1)
  if (existingMeetings.length === 0) {
    const sampleMeetings = [
      { title: "Q3 Roadmap Review", platform: "google_meet", duration: 48, status: "completed", startedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), endedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 + 48 * 60 * 1000), summary: "Aligned on Q3 roadmap, prioritizing AI summarization engine.", actionItems: [{ text: "Finalize model evaluation", owner: "Sofia" }, { text: "Repurpose mobile mocks", owner: "Marcus" }], participants: [{ name: "Alex Morgan" }, { name: "Priya Nair" }, { name: "Marcus Lee" }] },
      { title: "Weekly Engineering Standup", platform: "zoom", duration: 18, status: "completed", startedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000), endedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 + 2.3 * 60 * 60 * 1000), summary: "Sprint 24 is on track. Transcription latency reduced 40%.", actionItems: [{ text: "Fix speaker diarization blocker", owner: "Priya" }], participants: [{ name: "Priya Nair" }, { name: "Marcus Lee" }, { name: "Sofia Reyes" }] },
      { title: "Design Critique — Onboarding Flow", platform: "google_meet", duration: 38, status: "completed", startedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), endedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000 + 38 * 60 * 1000), summary: "Progressive-disclosure onboarding chosen. High-fidelity mocks due Thursday.", actionItems: [{ text: "Produce high-fidelity onboarding mocks", owner: "Marcus Lee" }], participants: [{ name: "Alex Morgan" }, { name: "Marcus Lee" }, { name: "Hana Kim" }] },
      { title: "Customer Success — Churn Deep Dive", platform: "teams", duration: 41, status: "completed", startedAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000), endedAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000 + 41 * 60 * 1000), summary: "Analyzed May churn cohorts. Activation rate is the leading indicator.", actionItems: [{ text: "Set up day-3 nudge campaign", owner: "Hana Kim" }], participants: [{ name: "Alex Morgan" }, { name: "Sofia Reyes" }, { name: "Hana Kim" }] },
    ]
    for (const m of sampleMeetings) {
      await db.insert(meetings).values({ userId, ...m })
    }
    console.log(`Seeded ${sampleMeetings.length} sample meetings`)
  } else {
    console.log("Meetings already exist, skipping")
  }

  const existingNotifications = await db.select().from(notifications).where(eq(notifications.userId, userId)).limit(1)
  if (existingNotifications.length === 0) {
    const sampleNotifications = [
      { userId, type: "summary", title: "Summary ready", body: "AI summary for 'Q3 Roadmap Review' is ready.", read: false },
      { userId, type: "action", title: "Action item assigned", body: "Priya assigned you a task in 'Engineering Standup'.", read: false },
      { userId, type: "reminder", title: "Meeting starting soon", body: "'Q4 Planning Kickoff' starts in 30 minutes.", read: false },
      { userId, type: "comment", title: "New comment", body: "Marcus commented on the Onboarding summary.", read: true },
      { userId, type: "digest", title: "Weekly digest", body: "You had 14 meetings this week.", read: true },
    ]
    for (const n of sampleNotifications) {
      await db.insert(notifications).values(n)
    }
    console.log(`Seeded ${sampleNotifications.length} sample notifications`)
  } else {
    console.log("Notifications already exist, skipping")
  }

  await client.end()
  console.log("Seed complete")
}

seed().catch((err) => {
  console.error("Seed failed:", err)
  process.exit(1)
})
