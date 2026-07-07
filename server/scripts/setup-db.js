import "dotenv/config"
import postgres from "postgres"
import bcrypt from "bcryptjs"

const sql = postgres(process.env.DATABASE_URL, { prepare: false })

async function setup() {
  console.log("Setting up database...")

  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`

  await sql`
    DO $$ BEGIN
      CREATE TYPE meeting_status AS ENUM (
        'scheduled', 'joining', 'recording', 'processing',
        'generating_summary', 'sending_email', 'completed', 'failed', 'cancelled'
      );
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `

  await sql`
    DO $$ BEGIN
      CREATE TYPE meeting_platform AS ENUM ('google_meet', 'zoom', 'teams', 'custom');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      avatar TEXT,
      role VARCHAR(50) NOT NULL DEFAULT 'user',
      company VARCHAR(255),
      email_verified TIMESTAMP,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS schedules (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      platform meeting_platform NOT NULL DEFAULT 'custom',
      meeting_link VARCHAR(500),
      scheduled_date TIMESTAMP NOT NULL,
      timezone VARCHAR(50) NOT NULL DEFAULT 'UTC',
      duration INTEGER NOT NULL DEFAULT 30,
      reminder INTEGER NOT NULL DEFAULT 5,
      email_notification BOOLEAN DEFAULT true,
      auto_recording BOOLEAN DEFAULT false,
      status meeting_status NOT NULL DEFAULT 'scheduled',
      meeting_provider_id VARCHAR(255),
      recording_url VARCHAR(500),
      summary_id UUID,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS meetings (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      schedule_id UUID,
      title VARCHAR(255) NOT NULL,
      platform VARCHAR(50),
      meeting_link VARCHAR(500),
      started_at TIMESTAMP,
      ended_at TIMESTAMP,
      duration INTEGER,
      status meeting_status NOT NULL DEFAULT 'scheduled',
      transcript_url TEXT,
      summary TEXT,
      action_items JSONB,
      recording_url VARCHAR(500),
      participants JSONB,
      attendee_count INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS notifications (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type VARCHAR(50) NOT NULL DEFAULT 'info',
      title VARCHAR(255) NOT NULL,
      body TEXT,
      read BOOLEAN DEFAULT false,
      metadata TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `

  const passwordHash = await bcrypt.hash("demo1234", 12)
  const [user] = await sql`
    INSERT INTO users (name, email, password_hash, role, company)
    VALUES ('Alex Morgan', 'alex@thinkmeet.com', ${passwordHash}, 'admin', 'Northwind Labs')
    ON CONFLICT (email) DO NOTHING
    RETURNING id, name, email
  `

  if (user) {
    console.log(`Created user: ${user.email} (password: demo1234)`)

    const now = new Date()
    const samples = [
      { title: "Q3 Roadmap Review", platform: "google_meet", scheduled_date: new Date(now.getTime() + 1 * 86400000), duration: 45, reminder: 10, email_notification: true, auto_recording: true },
      { title: "Design Critique", platform: "zoom", scheduled_date: new Date(now.getTime() + 2 * 86400000), duration: 30, reminder: 5, email_notification: true, auto_recording: false },
      { title: "Customer Advisory Board", platform: "teams", scheduled_date: new Date(now.getTime() + 3 * 86400000), duration: 60, reminder: 15, email_notification: true, auto_recording: true },
      { title: "Sprint 25 Retro", platform: "google_meet", scheduled_date: new Date(now.getTime() + 4 * 86400000), duration: 30, reminder: 5, email_notification: false, auto_recording: false },
      { title: "1:1 — Alex & Priya", platform: "zoom", scheduled_date: new Date(now.getTime() + 5 * 86400000), duration: 30, reminder: 5, email_notification: true, auto_recording: false },
      { title: "Q4 Planning Kickoff", platform: "google_meet", scheduled_date: new Date(now.getTime() - 2 * 86400000), duration: 90, reminder: 10, email_notification: true, auto_recording: true, status: "completed" },
      { title: "Weekly Standup", platform: "zoom", scheduled_date: new Date(now.getTime() - 1 * 86400000), duration: 15, reminder: 5, email_notification: false, auto_recording: false, status: "completed" },
    ]

    for (const s of samples) {
      await sql`
        INSERT INTO schedules (user_id, title, description, platform, scheduled_date, timezone, duration, reminder, email_notification, auto_recording, status)
        VALUES (${user.id}, ${s.title}, '', ${s.platform}, ${s.scheduled_date}, 'America/New_York', ${s.duration}, ${s.reminder}, ${s.email_notification}, ${s.auto_recording}, ${s.status || 'scheduled'})
      `
    }
    console.log(`Created ${samples.length} sample schedules`)
  } else {
    console.log("User already exists, skipping seed")
  }

  await sql.end()
  console.log("Setup complete!")
}

setup().catch((err) => {
  console.error("Setup failed:", err)
  process.exit(1)
})
