import { spawn } from "child_process"
import path from "path"
import fs from "fs"
import { randomUUID } from "crypto"
import { logger } from "../config/logger.js"

const recordings = new Map()

function getStorageDir() {
  const dir = path.resolve(process.cwd(), "storage", "uploads")
  fs.mkdirSync(dir, { recursive: true })
  return dir
}

export function startRecording({ meetingId, scheduleId, platform }) {
  const outputFile = path.join(getStorageDir(), `${meetingId}.mp4`)

  const args = [
    "-y",
    "-f", "gdigrab",
    "-framerate", "10",
    "-offset_x", "0",
    "-offset_y", "0",
    "-video_size", "1280x720",
    "-i", "desktop",
    "-f", "dshow",
    "-i", "audio=CABLE Output",
    "-c:v", "libx264",
    "-preset", "ultrafast",
    "-crf", "28",
    "-c:a", "aac",
    "-b:a", "64k",
    "-t", "3600",
    outputFile,
  ]

  const ffmpeg = spawn("ffmpeg", args, { shell: true })

  ffmpeg.stderr.on("data", (data) => {
    const line = data.toString()
    if (line.includes("error") || line.includes("Error")) {
      logger.warn({ meetingId, line: line.trim() }, "[FFmpeg]")
    }
  })

  ffmpeg.on("error", (err) => {
    logger.error({ meetingId, err: err.message }, "[FFmpeg] process error")
  })

  ffmpeg.on("close", (code) => {
    logger.info({ meetingId, code, outputFile }, "[FFmpeg] process closed")
    recordings.delete(meetingId)
  })

  const entry = { process: ffmpeg, outputFile, platform, startedAt: new Date() }
  recordings.set(meetingId, entry)

  logger.info({ meetingId, outputFile }, "[Recorder] started")

  return entry
}

export function stopRecording(meetingId) {
  const entry = recordings.get(meetingId)
  if (!entry) {
    logger.warn({ meetingId }, "[Recorder] no active recording found")
    return null
  }

  try {
    entry.process.stdin.write("q")
  } catch {
    entry.process.kill("SIGTERM")
  }

  recordings.delete(meetingId)
  logger.info({ meetingId, outputFile: entry.outputFile }, "[Recorder] stopped")

  return entry
}

export function getActiveRecording(meetingId) {
  return recordings.get(meetingId) || null
}

export function listActiveRecordings() {
  return Array.from(recordings.entries()).map(([id, entry]) => ({
    meetingId: id,
    outputFile: entry.outputFile,
    platform: entry.platform,
    startedAt: entry.startedAt,
  }))
}

export function generateMeetingId() {
  return randomUUID()
}
